# 新士兵模型（Sketchfab「Modern Soldier」by Blue Spirit，CC BY 4.0）

這些腳本寫死了 /tmp 路徑，使用前先改成自己的路徑。流程：

1. 從 Sketchfab 下載 glTF 版到 `/tmp/sk/ms/`（scene.gltf + textures/）。
2. `python atlas.py`：19 個材質的貼圖拼成貼圖集（atlas_col 2048、atlas_nrm 1024、atlas_mr 512），格子位置寫進 cells.json（遊戲裡 soldierLook 依這個 UV 分區上色，改格子位置要一起改 index.html）。
3. `python build.py`（`pip install bpy`；`OLD_GLB` 要指向 **舊的** Grab3D soldier.glb，用它的骨架和權重）：
   UV 搬進貼圖集 → 依胸前子彈判斷前後並轉向 → 依身高、Head/Hips 骨頭對位 → 手臂擺成 A 姿勢對齊手套 →
   分部位減面（作戰服在膝、肘等關節附近加權保留）→ 作戰服加厚（環境變數 FAT，預設 1.6 公分）→
   從舊網格轉移權重（背心、腰帶等去掉手臂權重）→ 反向蒙皮回 T 姿勢 → 匯出 soldier_new.glb。
4. `bash post.sh`：鞋子與腰帶扣用 meshoptimizer 再簡化（partsimp.mjs）、貼圖轉 WebP、關掉雙面、重做 soldier_lod.json。

骨架和綁定矩陣跟舊模型完全一樣，所以 art/anim/soldier_anim.json 不用重做。
