#!/bin/sh
set -e
cd "$(dirname "$0")/.."
mkdir -p app/godot
GODOT="${GODOT:-/Applications/Godot.app/Contents/MacOS/Godot}"
"$GODOT" --headless --path godot --import --log-file "$PWD/checks/godot-import.log" > checks/import.txt 2>&1
"$GODOT" --headless --path godot --export-release Web ../app/godot/desk.html --log-file "$PWD/checks/godot-export.log" > checks/export.txt 2>&1

