#!/usr/bin/env bash
# Publish one app's build files as a GitHub release in this repo.
#
#   scripts/publish.sh <app> <version> <file>... [--notes notes.md] [--prerelease]
#
#   scripts/publish.sh whisker 1.0.1 ~/Downloads/Whisker-Shutter-1.0.1.apk
#   scripts/publish.sh monieover 1.0.0-preview.1 Monieover-1.0.0-preview.1.apk --prerelease
#   scripts/publish.sh satchel 0.1.0 Satchel_0.1.0_universal.dmg Satchel_0.1.0_x64-setup.exe ...
#   scripts/publish.sh meowdo 1.1.0 ~/code/todos/dist/meowdo-v1.1.0.zip --notes notes.md
#
# The tag is <app>-v<version>, which is what the download links on the site point to.
# Running it again for an existing tag uploads the files into that release (--clobber replaces same-named files).
set -euo pipefail

REPO="artfred16/releases"
app="${1:?app: whisker | monieover | scratchpawd | satchel | chatabby | pawnorama | meowdo | catsnip | tabbyshot}"; shift
version="${1:?version, e.g. 1.0.1}"; shift

case "$app" in
  whisker)   name="Whisker Shutter" ;;
  monieover) name="Monieover" ;;
  scratchpawd) name="Scratchpawd" ;;
  satchel)   name="Satchel" ;;
  chatabby)  name="Chatabby" ;;
  pawnorama) name="Pawnorama" ;;
  meowdo)    name="Meowdo" ;;
  catsnip)   name="Catsnip" ;;
  tabbyshot) name="Tabbyshot" ;;
  *) echo "unknown app: $app" >&2; exit 1 ;;
esac

files=(); notes=""; pre=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --notes) notes="$2"; shift 2 ;;
    --prerelease) pre=(--prerelease); shift ;;
    *) [[ -f "$1" ]] || { echo "not a file: $1" >&2; exit 1; }; files+=("$1"); shift ;;
  esac
done
[[ ${#files[@]} -gt 0 ]] || { echo "give at least one file to upload" >&2; exit 1; }

tag="$app-v$version"
page="https://artfred16.github.io/releases/$app/"

if gh release view "$tag" -R "$REPO" >/dev/null 2>&1; then
  echo "Release $tag exists: uploading files into it"
  gh release upload "$tag" "${files[@]}" -R "$REPO" --clobber
else
  args=(--title "$name $version" ${pre[@]+"${pre[@]}"} --latest=false)
  if [[ -n "$notes" ]]; then args+=(--notes-file "$notes"); else args+=(--notes "Install guide and what's new: $page"); fi
  gh release create "$tag" "${files[@]}" -R "$REPO" "${args[@]}"
fi

echo
echo "Download links:"
for f in "${files[@]}"; do echo "  https://github.com/$REPO/releases/download/$tag/$(basename "$f")"; done
echo "If the version changed, update the links in $app/index.html."
