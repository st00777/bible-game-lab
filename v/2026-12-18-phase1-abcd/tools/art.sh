#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p app/art
for x in hero blessing cloud march room traveler shade pillar cloudfree; do
  max=1800; if [ "$x" = traveler ] || [ "$x" = pillar ]; then max=820; fi
  magick "masters/$x.png" -resize "${max}x${max}>" -strip -quality 92 "app/art/$x.webp"
done
magick masters/portrait.png -crop 412x410+0+0 +repage -resize 300x300 -quality 94 app/art/portrait.webp

