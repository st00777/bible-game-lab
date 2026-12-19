#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p app/art
for x in hero blessing cloud march traveler shade pillar cloudfree dawn valley wordmark; do
  max=1800; q=91
  case "$x" in traveler|pillar) max=850;; wordmark) max=1200;; hero) max=1280;; esac
  magick "masters/$x.png" -resize "${max}x${max}>" -strip -quality "$q" "app/art/$x.webp"
done
for x in blessing cloud march valley; do magick "masters/$x.png" -resize 360x -strip -quality 85 "app/art/icon-$x.webp"; done
for tag in 6:0:0 9:627:0 10:0:627 13:627:627; do
 n=${tag%%:*}; off=${tag#*:}
 magick masters/relics.png -crop "627x627+${off%:*}+${off#*:}" +repage -resize 390x390 -strip -quality 94 "app/art/pin$n.webp"
done
magick masters/dawn.png -crop 335x335+1010+111 +repage -resize 196x196 -strip -quality 91 app/art/avatar.webp

