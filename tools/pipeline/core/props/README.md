核心設施道具（art/m/c_*.glb）
1. python3 phdl.py <polyhaven ids...>  → ph/（Poly Haven 1k glTF）；node togl.mjs → dl/*.glb
2. bash dl.sh <name> <sketchfab uid>  → dl/<name>.glb（需要 Sketchfab token）
3. 把 tools/pipeline/map/mnorm.mjs 和這裡的 mtable.json 放同一資料夾，node mnorm.mjs → ../out/<key>.glb，複製成 art/m/c_<key>.glb
