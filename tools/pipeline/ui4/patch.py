#!/usr/bin/env python3
"""介面 v4（戰地風格）：重跑安全。用法：python3 patch.py <repo>  （需要同資料夾的 ui4.css、icons.json）"""
import sys,os,re,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
p=os.path.join(root,'index.html');s=open(p,encoding='utf-8').read()
# 1) 移除 v3 照片材質主題（被 v4 取代）
a=s.find('/* ===== 真實感軍事介面（v3）')
if a>=0:
  b=s.find('</style></head>',a);s=s[:a]+s[b:]
# 2) 字型：Barlow（數字）＋ Noto Sans TC 900（標題），拿掉 v5 的 Oswald/Orbitron
s=s.replace('family=Oswald:wght@500;600;700&family=Orbitron:wght@600;700;800&','',1)
if 'family=Barlow:' not in s:
  s=s.replace('family=Barlow+Condensed:wght@500;600;700&','family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@500;600;700&',1)
s=s.replace('family=Noto+Sans+TC:wght@400;500;700&','family=Noto+Sans+TC:wght@400;500;700;900&',1)
# 2b) 拿掉 v5 套件署名（素材已不使用）
s=s.replace('介面素材：Lynda Mc Donald（LoudEyes Games）。','')
# 3) v4 區塊放在檔案最後（蓋過所有動態加入的樣式）
css=open(os.path.join(here,'ui4.css'),encoding='utf-8').read()
ic=json.load(open(os.path.join(here,'icons.json')))
js=open(os.path.join(here,'ui4.js'),encoding='utf-8').read()
blk='<script>// ================= 介面 v4（戰地風格）=================\n'+js.replace('__ICONS__',json.dumps(ic,separators=(',',':'))).replace('__CSS__',css.replace('\\','\\\\').replace('`','\\`').replace('${','\\${'))+'\n</script>\n'
s=re.sub(r'<script>// ================= 介面 v4（戰地風格）=================\n.*?\n</script>\n','',s,flags=re.S)
i=s.rfind('</body>')
s=s[:i]+blk+s[i:]
open(p,'w',encoding='utf-8').write(s);print('ok',len(s))
