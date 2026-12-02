#!/bin/sh
# Renders the article's charts to the PNGs it uses, at the same 2640px width
# as the Smallcap charts. Run from anywhere.
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/../../src/assets/writing"
render() { # name, window height
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=2.64 --window-size=1000,"$2" \
    --screenshot="$OUT/$1.png" "file://$DIR/$1.html"
}
render terror-richter-scale 1095
render terror-deaths-per-year 790
