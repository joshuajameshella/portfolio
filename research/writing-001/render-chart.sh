#!/bin/sh
# Renders the article's charts to PNGs at the same 2640px width as the
# Smallcap charts, with transparent backgrounds. Each is made twice: for the
# site (src/assets/writing, haloes in the page's cream) and for the PDF
# (print/ beside this script, haloes in white; scripts/writing-pdf.mjs swaps
# them in when it prints). Run from anywhere.
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/../../src/assets/writing"
PRINT="$DIR/print"
mkdir -p "$PRINT"
shot() { # output file, address, window width, window height
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --default-background-color=00000000 \
    --force-device-scale-factor=2.64 --window-size="$3","$4" \
    --screenshot="$1" "$2"
}
render() { # name, window height
  shot "$OUT/$1.png" "file://$DIR/$1.html" 1000 "$2"
  # For the PDF: next to no margins of its own (see the charts' scripts), so
  # narrower and shorter.
  shot "$PRINT/$1.png" "file://$DIR/$1.html?paper=ffffff" 908 "$(($2 - 56))"
}
render terror-richter-scale 1095
render terror-deaths-per-year 790
render terror-weapons 640
render terror-groups-end 640
render road-deaths-after-911 800
render terror-response-scale 620
render jordan-bin-laden 700
render genome-cost 690
