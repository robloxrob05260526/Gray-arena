# 素材轉換腳本

- `soldier_convert.py`：Blender（`pip install bpy`）腳本，把 Grab3D 士兵網格綁到 Mixamo 骨架。
  `python soldier_convert.py -- 原soldier.glb soldier-rigged.glb 輸出.glb 0.045`
- `soldier_new/`：目前的士兵模型（Modern Soldier，CC BY）製作流程，見該資料夾 README。
- `soldier_lod.mjs`：用 meshoptimizer 產生 soldier_lod.json（需要 `@gltf-transform/core`、`meshoptimizer`）。
- 道具：`gltf-transform optimize in.gltf out.glb --compress quantize --texture-compress webp --texture-size 512 --simplify true --simplify-error 0.002 --join true`
- `anim/`：士兵動作。`retarget.js` 把 Quaternius Universal Animation Library（CC0，`UAL1_Standard.glb`）重定向到 soldier.glb 的 Mixamo 骨架，輸出 `art/anim/soldier_anim.json`：
  `cd tools/pipeline/anim && npm i three@0.128.0 && node retarget.js UAL1_Standard.glb ../../../soldier.glb ../../../art/anim/soldier_anim.json`
  `patch.py` + `anim.js` 是把動作系統套進 index.html 的可重跑腳本（`python3 patch.py index.html`，用在乾淨的 main 上）。
