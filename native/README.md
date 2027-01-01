# 灰區 原生版（Godot 4.7.1，Android）

- 開啟：Godot 4.7.1 匯入 `native/project.godot`，第一次匯入素材約 7 分鐘（ASTC/ETC2 壓縮）。
- 打包：`tools/pipeline/native/build_apk.sh out.apk`（需要 Android SDK build-tools、Godot 匯出範本、簽章金鑰；金鑰不放進版本庫，`KEYDIR` 指定位置）。更新版本時把 `export_presets.cfg` 的 `version/code` 加一。
- 自動試玩：`godot --headless --path native --fixed-fps 60 -- autotest hitlog`。
- 新貼圖：執行 `python3 tools/pipeline/native/imports.py native` 套用手機壓縮設定。
- 改了介面文字要重新裁切 `assets/fonts` 的字型，不然新字會缺。
- 改了地圖碰撞要重新烘焙導航：`godot --path native res://test/shot.tscn -- world out.png 0 2 0 1 2 0 nav`。
- 目前是單機 AI 對戰；網頁版的帳號與連線還沒接上。
