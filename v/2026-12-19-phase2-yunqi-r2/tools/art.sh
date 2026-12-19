#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p app/art
for x in hero traveler pillar dawn wordmark; do
  max=1700; q=90
  case "$x" in traveler|pillar) max=850;; wordmark) max=1200;; hero) max=1280;; esac
  magick "masters/$x.png" -resize "${max}x${max}>" -strip -quality "$q" "app/art/$x.webp"
done
for pair in assembly:blessing lookout:cloud columnwalk:march grapes:valley; do
  src=${pair%:*}; dest=${pair#*:}
  magick "masters/$src.png" -strip -quality 87 "app/art/$dest.webp"
  magick "masters/$src.png" -resize 360x -strip -quality 86 "app/art/icon-$dest.webp"
done
for pair in strides:1200 families:960; do
  src=${pair%:*}; width=${pair#*:}
  magick "masters/$src.png" -channel A -level 4%,96% +channel -resize "${width}x" -strip -quality 90 "app/art/$src.webp"
done
for tag in 6:0:0 9:627:0 10:0:627 13:627:627; do
 n=${tag%%:*}; off=${tag#*:}
 magick masters/relics.png -crop "627x627+${off%:*}+${off#*:}" +repage -resize 390x390 -strip -quality 94 "app/art/pin$n.webp"
done
