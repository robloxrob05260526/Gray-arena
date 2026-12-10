#!/bin/bash
# usage: dl.sh name uid
n=$1;u=$2
info=$(curl -s https://api.sketchfab.com/v3/models/$u)
echo "$n $(echo "$info"|python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["license"]["slug"],"|",d["name"],"|",d["user"]["username"],"|",d["viewerUrl"],"|",d.get("faceCount"))')"
url=$(curl -s https://api.sketchfab.com/v3/models/$u/download | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["glb"]["url"])')
curl -s -o dl/$n.glb "$url"; ls -la dl/$n.glb | awk '{print $5}'
