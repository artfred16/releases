#!/bin/bash
# Installs one of Artfred's Linux apps, the same file as the Download button on its page.
#
#   curl -fsSL https://artfred16.github.io/releases/linux/install.sh | bash -s pawnorama
#
# Apps: pawnorama, satchel, chatabby. Intel or AMD, 64-bit.
#
# What it does: reads the Linux download links from the app's page and picks one:
#   - Debian, Ubuntu, Linux Mint and others with apt: the .deb, installed with apt, which also
#     gets anything it needs. Asks for your password (sudo).
#   - Other distros: the AppImage, put in ~/Applications and added to your app menu with its icon.
#     Pawnorama has no AppImage. For Fedora and Arch Linux its page has a package to download.
# The file is checked against the SHA-256 that GitHub records for it before anything is installed.
#
# For testing: PREFER=appimage takes the AppImage even where apt is available.
set -euo pipefail

site="https://artfred16.github.io/releases"
say() { printf '\033[1m%s\033[0m\n' "$*"; }
die() { printf '\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

app="${1:-}"
case "$app" in
  pawnorama) name=Pawnorama ;;
  satchel) name=Satchel ;;
  chatabby) name=Chatabby ;;
  *) die "Which app? Run: curl -fsSL $site/linux/install.sh | bash -s pawnorama   (or satchel, or chatabby)" ;;
esac
[ "$(uname -s)" = Linux ] || die "This installs the Linux version. For other devices see $site/$app/"
case "$(uname -m)" in x86_64|amd64) ;; *) die "$name for Linux is made for Intel or AMD 64-bit computers, and this one is $(uname -m)." ;; esac
command -v curl >/dev/null || die "curl is needed: install it with your package manager, then run this again."

say "Finding the latest $name for Linux..."
page="$(curl -fsSL "$site/$app/")" || die "Couldn't open $site/$app/"
links="$(printf '%s' "$page" | grep -o "https://github.com/artfred16/releases/releases/download/[^\"' <>]*" | sort -u || true)"
deb="$(printf '%s\n' "$links" | grep '\.deb$' | head -1 || true)"
appimage="$(printf '%s\n' "$links" | grep '\.AppImage$' | head -1 || true)"

if command -v apt-get >/dev/null && [ -n "$deb" ] && [ "${PREFER:-}" != appimage ]; then
  kind=deb; url="$deb"
elif [ -n "$appimage" ]; then
  kind=appimage; url="$appimage"
elif [ -n "$deb" ]; then
  die "$name for Linux comes as a .deb, for Debian, Ubuntu, Linux Mint and others with apt. This computer doesn't have apt."
else
  die "Couldn't find the Linux download on $site/$app/"
fi
tag="$(printf '%s' "$url" | cut -d/ -f8)"
file="$(basename "$url")"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
say "Downloading $file..."
curl -fL --progress-bar -o "$tmp/$file" "$url"

# GitHub's API lists each file's SHA-256. If it can't be reached (it allows 60 requests an hour
# from one address), the download is still from GitHub over HTTPS, so go on and say so.
want="$(curl -fsSL "https://api.github.com/repos/artfred16/releases/releases/tags/$tag" 2>/dev/null \
  | awk -v f="\"$file\"" '$0 ~ "\"name\": " f {found=1} found && /"digest"/ {gsub(/.*sha256:|".*/, ""); print; exit}' || true)"
got="$(sha256sum "$tmp/$file" | cut -d' ' -f1)"
if [ -n "$want" ]; then
  [ "$want" = "$got" ] || die "The download doesn't match GitHub's checksum for $file. Nothing was installed. Try again later."
  echo "Checksum matches GitHub's: $got"
else
  echo "Couldn't get GitHub's checksum just now, so it wasn't compared. SHA-256: $got"
fi

if [ "$kind" = deb ]; then
  as=""; [ "$(id -u)" -eq 0 ] || as="sudo"
  [ -z "$as" ] || command -v sudo >/dev/null || die "sudo is needed to install the .deb. Run this as root, or install sudo."
  [ -z "$as" ] || say "Your password is needed to install $name with apt."
  # apt reads the file as its own user, so let it into the folder.
  chmod 755 "$tmp"; chmod 644 "$tmp/$file"
  # Fresh package lists, so apt can find what the app needs (old lists make it fail with "held broken packages").
  $as apt-get update -qq || echo "apt-get update had problems; trying the install anyway."
  $as apt-get install -y "$tmp/$file"
  say "Done: $name is installed. Open it from your app menu."
else
  dir="$HOME/Applications"; mkdir -p "$dir"
  target="$dir/$file"
  mv "$tmp/$file" "$target"; chmod +x "$target"
  # The app menu entry, with the icon from the app's page.
  icons="${XDG_DATA_HOME:-$HOME/.local/share}/icons"; menu="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
  mkdir -p "$icons" "$menu"
  curl -fsSL -o "$icons/artfred-$app.png" "$site/assets/img/$app/icon.png" || true
  cat > "$menu/artfred-$app.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$name
Exec="$target"
Icon=$icons/artfred-$app.png
Terminal=false
Categories=Utility;
EOF
  command -v update-desktop-database >/dev/null && update-desktop-database "$menu" >/dev/null 2>&1 || true
  say "Done: $name is in $dir and in your app menu."
  older="$(ls "$dir"/"$name"[-_]*.AppImage 2>/dev/null | grep -vxF "$target" || true)"
  [ -z "$older" ] || echo "Older copies you can delete: $(printf '%s ' $older)"
  # AppImages need FUSE 2 to start.
  if ! { ldconfig -p 2>/dev/null | grep -q 'libfuse\.so\.2'; } && [ ! -e /usr/lib/libfuse.so.2 ] && [ ! -e /usr/lib64/libfuse.so.2 ] && [ ! -e /lib/x86_64-linux-gnu/libfuse.so.2 ]; then
    echo "If $name doesn't start, install FUSE 2: sudo apt install libfuse2 (Ubuntu 24.04: libfuse2t64), sudo dnf install fuse-libs on Fedora, or sudo pacman -S fuse2 on Arch."
  fi
fi
