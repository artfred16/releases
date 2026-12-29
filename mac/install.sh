#!/bin/bash
# Installs one of Artfred's Mac apps, the same file as the Download button on its page.
#
#   curl -fsSL https://artfred16.github.io/releases/mac/install.sh | bash -s pawnorama
#
# Apps: pawnorama, satchel, chatabby.
#
# Why it exists: the apps aren't notarized by Apple, so a copy downloaded in a web browser is
# blocked the first time it opens ("Apple could not verify ..."). Files that curl downloads
# aren't marked as downloaded, so the app installed this way opens straight away.
#
# What it does: reads the Mac download link from the app's page, downloads that .dmg, checks it
# against the SHA-256 that GitHub records for the file, copies the app into /Applications
# (asking for your password only if your account can't write there), checks the app's
# signature, and opens it. A copy that's already installed is replaced; if it's running,
# it's asked to quit first.
#
# For testing: INSTALL_DIR=/some/folder installs there instead, NO_OPEN=1 doesn't open the app.
set -euo pipefail

site="https://artfred16.github.io/releases"
say() { printf '\033[1m%s\033[0m\n' "$*"; }
die() { printf '\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

app="${1:-}"
case "$app" in
  pawnorama) name=Pawnorama ;;
  satchel) name=Satchel ;;
  chatabby) name=Chatabby ;;
  *) die "Which app? Run: curl -fsSL $site/mac/install.sh | bash -s pawnorama   (or satchel, or chatabby)" ;;
esac
[ "$(uname -s)" = Darwin ] || die "This installs the Mac version. For other devices see $site/$app/"
dest="${INSTALL_DIR:-/Applications}"
[ -d "$dest" ] || die "$dest doesn't exist"

say "Finding the latest $name for Mac..."
url="$(curl -fsSL "$site/$app/" | grep -o "https://github.com/artfred16/releases/releases/download/[^\"' ]*\.dmg" | head -1 || true)"
[ -n "$url" ] || die "Couldn't find the Mac download on $site/$app/"
tag="$(printf '%s' "$url" | cut -d/ -f8)"
file="$(basename "$url")"

tmp="$(mktemp -d)"
cleanup() { hdiutil detach -quiet "$tmp/disk" 2>/dev/null || true; rm -rf "$tmp"; }
trap cleanup EXIT

say "Downloading $file..."
curl -fL --progress-bar -o "$tmp/$file" "$url"

# GitHub's API lists each file's SHA-256. If it can't be reached (it allows 60 requests an hour
# from one address), the download is still from GitHub over HTTPS, so go on and say so.
want="$(curl -fsSL "https://api.github.com/repos/artfred16/releases/releases/tags/$tag" 2>/dev/null \
  | awk -v f="\"$file\"" '$0 ~ "\"name\": " f {found=1} found && /"digest"/ {gsub(/.*sha256:|".*/, ""); print; exit}' || true)"
got="$(shasum -a 256 "$tmp/$file" | cut -d' ' -f1)"
if [ -n "$want" ]; then
  [ "$want" = "$got" ] || die "The download doesn't match GitHub's checksum for $file. Nothing was installed. Try again later."
  echo "Checksum matches GitHub's: $got"
else
  echo "Couldn't get GitHub's checksum just now, so it wasn't compared. SHA-256: $got"
fi

mkdir "$tmp/disk"
hdiutil attach -quiet -nobrowse -readonly -mountpoint "$tmp/disk" "$tmp/$file"
[ -d "$tmp/disk/$name.app" ] || die "$name.app isn't on the disk image"

target="$dest/$name.app"
if pgrep -f "$target/Contents/MacOS/" >/dev/null 2>&1; then
  say "Quitting the $name that's running..."
  osascript -e "tell application \"$target\" to quit" >/dev/null 2>&1 || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do pgrep -f "$target/Contents/MacOS/" >/dev/null 2>&1 || break; sleep 1; done
  pgrep -f "$target/Contents/MacOS/" >/dev/null 2>&1 && die "$name is still running. Quit it, then run this again."
fi

as=""
if [ ! -w "$dest" ] || { [ -e "$target" ] && [ ! -w "$target" ]; }; then
  say "Your Mac password is needed to put $name in $dest."
  as="sudo"
fi
say "Installing $name in $dest..."
$as rm -rf "$target"
$as ditto "$tmp/disk/$name.app" "$target"
$as xattr -dr com.apple.quarantine "$target" 2>/dev/null || true
codesign --verify --deep --strict "$target" 2>/dev/null || die "The installed $name failed its signature check. Delete it from $dest and try again."
hdiutil detach -quiet "$tmp/disk" || true

if [ -n "${NO_OPEN:-}" ]; then
  say "Done: $name is in $dest."
else
  open "$target"
  say "Done: $name is in $dest and opening now."
fi
