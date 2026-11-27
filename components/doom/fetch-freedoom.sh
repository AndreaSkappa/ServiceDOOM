#!/usr/bin/env bash
# Downloads Freedoom (BSD-licensed IWADs, https://freedoom.github.io) and
# verifies it, then packs freedoom1.wad into app data with pack-wad.sh.
set -euo pipefail

VERSION=0.13.0
SHA256=3f9b264f3e3ce503b4fb7f6bdcb1f419d93c7b546f4df3e874dd878db9688f59

HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

curl -fsSL -o "$WORK/freedoom.zip" \
    "https://github.com/freedoom/freedoom/releases/download/v$VERSION/freedoom-$VERSION.zip"
echo "$SHA256  $WORK/freedoom.zip" | sha256sum -c -
unzip -q "$WORK/freedoom.zip" -d "$WORK"

cp "$WORK/freedoom-$VERSION/COPYING.txt" "$HERE/FREEDOOM-COPYING.txt"
"$HERE/pack-wad.sh" "$WORK/freedoom-$VERSION/freedoom1.wad" freedoom1
