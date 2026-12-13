#!/bin/bash
# 用法：bash build_all.sh [幹員...]；SK=Sketchfab 下載解壓目錄，OUT=遊戲 repo
SK=${SK:-/tmp/sk};TMP=${TMP:-/tmp/ob};OUT=${OUT:-/home/user/ga};GT=${GT:-/home/user/gt};D=$(dirname "$0")
declare -A SRC=([anvil]=de876bfd [bastion]=efc4288d [falcon]=36e8a8aa [egret]=01da2468 [dove]=4d722398 [wrench]=daeecbd4)
declare -A CFG=([anvil]='{"tris":10000}' [bastion]='{"tris":10000}' [falcon]='{"tris":10000,"hz":[0.3,0.7]}' [egret]='{"tris":9000}' [dove]='{"tris":9000}' [wrench]='{"tris":9000}')
mkdir -p $TMP $OUT/art/op
for k in ${@:-anvil bastion falcon egret dove wrench}; do
  python3 $D/build_op.py $SK/${SRC[$k]}/scene.gltf $TMP/$k.glb $k "${CFG[$k]}" 2>&1 | grep -E "^(atlas|ao|hip|Left|Right|tris|torso|done)|Error"
  (cd $GT && cp $D/post.mjs $GT/post.mjs && node post.mjs $TMP/$k.glb $OUT/art/op/$k.glb $OUT/art/op/${k}_lod.json | tail -1)
done
