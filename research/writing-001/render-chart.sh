#!/bin/sh
# Renders terror-richter-scale.html to the PNG the article uses, at the same
# 2640px width as the Smallcap charts. Run from the repo root.
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DIR="$(cd "$(dirname "$0")" && pwd)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=2.64 --window-size=1000,1235 \
  --screenshot="$DIR/../../src/assets/writing/terror-richter-scale.png" \
  "file://$DIR/terror-richter-scale.html"
