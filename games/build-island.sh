#!/bin/sh
# Rebuilds the playable demo in games/island/ from the game's own (private) source folder.
# Usage: ESBUILD=<path to node_modules/esbuild/bin/esbuild> sh games/build-island.sh <game folder>
set -e
out="$(cd "$(dirname "$0")" && pwd)/island"
cd "$1"
node "$ESBUILD" src/main.js --bundle --minify --format=esm --target=es2022 --charset=utf8 --legal-comments=none --outfile="$out/game.js"
cp lib/phaser.min.js "$out/phaser.min.js"
mkdir -p "$out/art/ui"
cp art/ui/*.png "$out/art/ui/"
