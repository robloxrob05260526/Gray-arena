#!/bin/sh
# 組合 tdm.js（header + 地圖 + 規則）
cd "$(dirname "$0")"
{ echo '<script>// ================= 5v5 槍戰（M9.0）：全新地圖「舊城後巷」、自帶裝備、三種門檻、擊殺搜真實裝備、陣亡觀戰 ================='
  echo '(function(){'
  echo "const TDM=window.TDM={on:false,next:null};"
  echo "const TIERS=TDM.TIERS=[{n:'普通',min:0,c:'#b9c1a8',bonus:3000},{n:'菁英',min:15000,c:'#e2b24a',bonus:8000},{n:'瘋狂',min:50000,c:'#ff6a4d',bonus:20000}];"
  echo "const MATCH=480,LOOTT=45;"
  cat tdm_map.js; cat tdm_core.js
  echo '})();'
  echo '</script>'; } > tdm.js
