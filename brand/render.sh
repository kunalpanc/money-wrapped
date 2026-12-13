#!/bin/sh
# Renders the brand images with Chrome. Run: sh brand/render.sh
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot() { # file width height scale output
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 \
    --force-device-scale-factor="$4" --window-size="$2,$3" --screenshot="$PWD/$5" "file://$PWD/src/$1" >/dev/null 2>&1
  echo "made $5"
}
shot mark.html 512 512 1 logo-icon-512.png
shot logo-square.html 400 400 1 linkedin-logo-400.png
shot wordmark.html 960 220 2 wordmark.png
shot banner-company.html 1128 191 2 linkedin-banner-company.png
shot banner-profile.html 1584 396 2 linkedin-banner-profile.png
