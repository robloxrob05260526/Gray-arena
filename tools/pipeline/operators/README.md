# 幹員模型流程

把任何 Sketchfab 角色（靜態或有骨架都可以）綁到 soldier.glb 的 Mixamo 骨架，動畫（art/anim/soldier_anim.json）直接共用。

1. 從 Sketchfab 下載 glTF 版並解壓到 `$SK/<uid 前 8 碼>/`。
2. `pip install bpy pillow`；在一個有 `@gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp` 的資料夾（`$GT`）裡跑。
3. `git show HEAD:soldier.glb > soldier_src.glb`，放在 build_op.py 寫死的路徑（/home/user/op/soldier_src.glb，可改）。
4. `bash build_all.sh [幹員...]`：每個材質拼成一張貼圖集（有 AO 就乘進顏色）→ 轉向、縮放到士兵身高、臀部/頭部對位 →
   自動找兩手位置把骨架手臂擺成同樣姿勢 → 關節附近保留的減面（約 9–10k 三角形）→ 從士兵網格轉移權重（軀幹上的點去掉手臂權重）→
   反向蒙皮回 T 姿勢 → 匯出；post.mjs 轉 WebP 1024、單面、輸出遠距 LOD 索引（<幹員>_lod.json）。
5. 參數（build_all.sh 的 CFG）：`tris` 三角形預算、`hz` 找手的高度範圍（手上拿東西舉高時用，例如獵隼 [0.3,0.7]）、`noem` 不用發光貼圖、`rot` 轉向角。

遊戲裡 applyOp(士兵, 幹員) 只把身體的蒙皮網格換成幹員網格（同一副骨架），所以模型晚載入也能隨時換上。
