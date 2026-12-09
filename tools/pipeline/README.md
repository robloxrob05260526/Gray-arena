# 素材轉換腳本

- `soldier_convert.py`：Blender（`pip install bpy`）腳本，把 Grab3D 士兵網格綁到 Mixamo 骨架。
  `python soldier_convert.py -- 原soldier.glb soldier-rigged.glb 輸出.glb 0.045`
- `soldier_lod.mjs`：用 meshoptimizer 產生 soldier_lod.json（需要 `@gltf-transform/core`、`meshoptimizer`）。
- 道具：`gltf-transform optimize in.gltf out.glb --compress quantize --texture-compress webp --texture-size 512 --simplify true --simplify-error 0.002 --join true`
