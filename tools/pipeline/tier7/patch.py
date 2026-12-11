# 第 7 稀有度「神話」（紅色之上）。可重跑：python3 patch.py index.html（用在乾淨的 main 上）
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
def R(a,b,cnt=1):
  global s
  n=s.count(a)
  assert n==cnt,(n,a[:80]);s=s.replace(a,b)
V='#1fc8bb';M='#4aa9a1'  # 鮮豔版 / 寫實 UI 版
# --- CSS ---
R(';--r5:#ff4d4d;',f';--r5:#ff4d4d;--r6:{V};')
R(';--r5:#b9544b;',f';--r5:#b9544b;--r6:{M};')
R('.rb5{box-shadow:inset 3px 0 0 var(--r5);background:linear-gradient(90deg,#ff4d4d2a,transparent)}','.rb5{box-shadow:inset 3px 0 0 var(--r5);background:linear-gradient(90deg,#ff4d4d2a,transparent)}.rb6{box-shadow:inset 3px 0 0 var(--r6);background:linear-gradient(90deg,#1fc8bb30,transparent)}')
R('.tile.pop.g5{box-shadow:0 0 26px #ff4d4d}','.tile.pop.g5{box-shadow:0 0 26px #ff4d4d}.tile.pop.g6{box-shadow:0 0 30px #1fc8bb,0 0 8px #e6fffc}')
R('.cxi.t5{--rc:#ff4d4d}','.cxi.t5{--rc:#ff4d4d}.cxi.t6{--rc:#1fc8bb}')
R('.rb4,.rb5{background:#15171a!important}','.rb4,.rb5,.rb6{background:#15171a!important}')
R('.rb5{box-shadow:inset 2px 0 0 var(--r5)}','.rb5{box-shadow:inset 2px 0 0 var(--r5)}.rb6{box-shadow:inset 2px 0 0 var(--r6),inset -1px 0 0 #4aa9a155}')
R('.t4,.t5{animation:none!important;box-shadow:none}','.t4,.t5,.t6{animation:none!important;box-shadow:none}')
R('.tile.pop.g4,.tile.pop.g5{box-shadow:none}','.tile.pop.g4,.tile.pop.g5{box-shadow:none}.tile.pop.g6{box-shadow:0 0 10px #4aa9a188!important}')
R('.mrow .ic.t5{--rc:var(--r5)}','.mrow .ic.t5{--rc:var(--r5)}.mrow .ic.t6{--rc:var(--r6)}')
R('.rb4,.rb5{background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.5)),url(art/ui/canvas.jpg) 0 0/160px!important}','.rb4,.rb5,.rb6{background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.5)),url(art/ui/canvas.jpg) 0 0/160px!important}')
R('.t4,.t5{background-color:rgba(0,0,0,.35)}','.t4,.t5,.t6{background-color:rgba(0,0,0,.35)}')
# 鮮豔版 .t6（動態流光）放在原 .t5 後；寫實版 .t6（平面深青底＋雙框）放在寫實 .t5 後
R('animation:shine 1.4s linear infinite;box-shadow:0 0 10px #ff4d4d88}','animation:shine 1.4s linear infinite;box-shadow:0 0 10px #ff4d4d88}\n.t6{background:linear-gradient(120deg,#1fc8bb44,#e6fffc70,#1fc8bb44);background-size:220% 100%;border-color:#1fc8bb;color:#e2fffb;animation:shine 1.2s linear infinite;box-shadow:0 0 12px #1fc8bb99}')
R('.t5{background:linear-gradient(180deg,#24181a,#2e1c1d);border-color:#b9544b88;color:#f0d4d0}','.t5{background:linear-gradient(180deg,#24181a,#2e1c1d);border-color:#b9544b88;color:#f0d4d0}\n.t6{background:linear-gradient(180deg,#14211f,#182b29);border-color:#4aa9a1aa;color:#d2f0ec;box-shadow:inset 0 0 0 1px #4aa9a133,inset 0 -2px 0 #4aa9a1!important}')
# --- 稀有度表 ---
R("RCOL=['#b9bcb1','#5fc265','#3f95f0','#a55cf2','#f5b52e','#ff4d4d'],RNAME=['普通','優良','精良','稀有','史詩','傳說'],REVT=[.45,.7,1.05,1.5,2.2,3];",
  f"RCOL=['#b9bcb1','#5fc265','#3f95f0','#a55cf2','#f5b52e','#ff4d4d','{V}'],RNAME=['普通','優良','精良','稀有','史詩','傳說','神話'],REVT=[.45,.7,1.05,1.5,2.2,3,4];")
R('const LOOTBY=[0,1,2,3,4,5].map(','const LOOTBY=[0,1,2,3,4,5,6].map(')
R("reveal:(r)=>{const f=[440,523,659,784,988,1175][r];",
  "reveal:(r)=>{const f=[440,523,659,784,988,1175,1319][r];")
R("if(r===5)tone(f*2.5,.6,'sine',.06,.3)}","if(r>=5)tone(f*2.5,.6,'sine',.06,.3);if(r>=6){tone(f*3,.8,'triangle',.05,.45);tone(f*2,1,'sine',.04,.6)}}")
# --- 新收藏品（第 7 級）---
NEW="""
// 第 7 稀有度「神話」收藏品：只在保險箱 2%／高級保險箱 2%／核心保險箱 4% 出現（每件）
[['crown','皇室王冠',6,2,2,620000,900000],['fegg','珠寶彩蛋',6,1,2,520000,780000],['gmaya','黃金神面',6,2,2,560000,840000],['buddha','鎏金佛像',6,2,2,540000,820000],['opaint','古典油畫',6,2,2,480000,720000]]
 .forEach(([k,n,r,w,h,a,b])=>DEF[k]={n,t:'loot',r,w,h,min:a,max:b,ic:'statue',price:Math.round((a+b)/2)});"""
R(" .forEach(([k,n,r,w,h,a,b])=>DEF[k]={n,t:'loot',r,w,h,min:a,max:b,ic:k==='antib'?'pill':k,price:Math.round((a+b)/2)});",
  " .forEach(([k,n,r,w,h,a,b])=>DEF[k]={n,t:'loot',r,w,h,min:a,max:b,ic:k==='antib'?'pill':k,price:Math.round((a+b)/2)});"+NEW)
R("const IMGSET=new Set('","const IMGSET=new Set('crown,fegg,gmaya,buddha,opaint,")
T6="'crown','fegg','gmaya','buddha','opaint'"
R("safe:{n:'保險箱',ic:'safebox',gw:4,gh:2,n0:2,n1:4,pool:['gold',",f"safe:{{n:'保險箱',ic:'safebox',gw:4,gh:2,n0:2,n1:4,pool:[{T6},'gold',")
R("CT.core={n:'核心保險箱',ic:'safebox',gw:5,gh:3,n0:4,n1:6,pool:['gold',",f"CT.core={{n:'核心保險箱',ic:'safebox',gw:5,gh:3,n0:4,n1:6,pool:[{T6},'gold',")
R("CT.vault={n:'高級保險箱',ic:'safebox',gw:4,gh:3,n0:3,n1:5,pool:['gold',",f"CT.vault={{n:'高級保險箱',ic:'safebox',gw:4,gh:3,n0:3,n1:5,pool:[{T6},'gold',")
# --- 機率（每件）---
R("if(c.type==='safe'){zw=[0,40,30,20,10];","if(c.type==='safe'){zw=[0,38,30,20,10,0,2];// 保險箱：綠38 藍30 紫20 金10 神話2\n ")
R("if(c.type==='vault')zw=[0,0,35,40,17,8];","if(c.type==='vault')zw=[0,0,33,40,17,8,2];// 高級保險箱：藍33 紫40 金17 紅8 神話2")
R("if(c.type==='core')zw=[0,0,18,40,28,14];// 核心保險箱：藍18 紫40 金28 紅14// 高級保險箱：藍35 紫40 金17 紅8（每件）","if(c.type==='core')zw=[0,0,14,40,28,14,4];// 核心保險箱：藍14 紫40 金28 紅14 神話4（每件）")
R('灰 → 綠 → 藍 → 紫 → 金 → 紅。','灰 → 綠 → 藍 → 紫 → 金 → 紅 → <b style="color:#1fc8bb">青（神話，只有保險箱才開得到）</b>。')
open(p,'w',encoding='utf8').write(s);print('ok')
