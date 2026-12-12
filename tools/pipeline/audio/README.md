# 寫實音效 v2

- `build.py`：從 CC0 原始錄音切出 `snd/r/*.mp3`。
  `python3 -I build.py "<Prepared SFX Library 資料夾>" <freesound 資料夾(以 id.mp3 命名)> <輸出資料夾>`
  原始素材：OpenGameArt「The Free Firearm Sound Library」(Prepared SFX Library.7z)，Freesound CC0 音檔（ID 見 CREDITS.md，用 hq 預覽 mp3）。
- `snd2.js` + `ambient.js` + `patch.py`：把音效引擎套到原版 index.html（`python3 -I patch.py index.html`，只能套一次）。
- 引擎重點：GSPEC 槍種→樣本/音高/音量/尾音類別；vPlay 聲道池（手機 20 立體聲 + 6 HRTF，滿了就搶最舊的低優先聲音）；
  距離層：<40 m 近距離實錄、之後中距離實錄、>130 m 逐漸低通，聲音延遲 = 距離/343；環境匯流排（室外殘響／室內房間殘響／建築區回音）由 sndEnv() 每 0.4 秒依位置切換；
  surfAt() 決定腳步材質；impReal() 子彈命中；ambStart()/ambEnv() 環境音。
