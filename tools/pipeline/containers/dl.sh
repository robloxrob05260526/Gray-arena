#!/bin/bash
n=$1;u=$2
[ -s dl/$n.glb ] && exit 0
curl -s https://api.sketchfab.com/v3/models/$u > dl/$n.json
url=$(curl -s https://api.sketchfab.com/v3/models/$u/download | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["glb"]["url"])' 2>/dev/null)
[ -n "$url" ] && curl -s -o dl/$n.glb "$url"
echo "$n $(stat -c%s dl/$n.glb 2>/dev/null)"
