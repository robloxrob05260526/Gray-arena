# 核心區搬到地圖中心（取代實驗室）＋地圖標示。套在已含 PR #15 的 main index.html 上
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
p=sys.argv[1];s=open(p,encoding='utf-8').read()
if 'const COREC={x:0' in s: sys.exit('already patched')
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: sys.exit(f'anchor count {n}!={cnt}: {a[:90]}')
    s=s.replace(a,b)
# 1) 地圖區塊整段換掉
a=s.index("// ---- 東北：核心區（M7）");b=s.index("// ---- 海岸與地圖邊界 ----")
s=s[:a]+open(os.path.join(D,'core_map.js'),encoding='utf-8').read()+s[b:]
# 2) 移除實驗室建築、室內擺設、容器、NPC
rep("bld(-12,-12,12,12,{s:[0],n:[0]},'lab','labwall','labLamp');\nsbox(-5,1,-4,1.6,2,1.6,'labwall');sbox(5,1,4,1.6,2,1.6,'labwall');sbox(0,.55,0,3.2,1.1,1.1,'labwall');sbox(-8.5,.5,0,1,1,3,'pole');sbox(8.5,.5,-2,1,1,3,'pole');\nsbox(-10.5,1.1,-6,1,2.2,4,'dark');sbox(10.5,1.1,6,1,2.2,4,'dark');sbox(-10.4,1.4,-6,.05,1.2,3.4,'labLamp',false);\n","")
rep("sbox(-4,.45,-10.5,3,.9,.7,'dark');sbox(4,.45,10.5,3,.9,.7,'dark');sbox(-4,.92,-10.5,2.8,.04,.6,'labLamp',false);","")
rep("[[-8,8,'safe'],[8,-8,'pc'],[8,8,'med'],[-8,-8,'safe']].forEach(p=>mkCont(p[2],p[0],p[1],'lab'));\n","")
rep("spawnEnemy(-4,6,{zone:'lab',elite:true});spawnEnemy(5,-6,{zone:'lab',elite:true});spawnEnemy(8,0,{zone:'lab',armored:sec});if(sec){spawnEnemy(-8,-4,{zone:'lab',elite:true});spawnEnemy(30,40,{zone:'out',armored:true})}",
    "if(sec){spawnEnemy(30,40,{zone:'out',armored:true})}")
# 3) 保險箱位置
rep("COREC.safes=[[120.5,'safe_heavy'],[126,'vault_a'],[131.5,'safe_kp']].map(([x,vk])=>{const c=mkCont('safe',x,-305.75,'up',.31,0,vk);",
    "COREC.safes=[[-5.5,'safe_heavy'],[0,'vault_a'],[5.5,'safe_kp']].map(([x,vk])=>{const c=mkCont('safe',COREC.x+x,COREC.z-5.75,'up',.31,0,vk);")
# 4) 區域名稱：實驗室 → 核心區
rep("const ZONES=[['實驗室',0,0],","const ZONES=[")
rep("{n:'實驗室',e:'RESEARCH LAB',x0:-14,x1:14,z0:-14,z1:14}","{n:'核心區',e:'THE CORE',x0:-24,x1:24,z0:-22,z1:32}")
rep("'實驗室':[0xa9b0b2,1]","'核心區':[0xb0aca0,1.05]")
rep("ZONES.push(['核心區',COREC.x,COREC.z]);REGIONS.splice(REGIONS.length-1,0,{n:'核心區',e:'THE CORE',x0:82,x1:170,z0:-346,z1:-254});FOGT['核心區']=[0xb0aca0,1.05];",
    "ZONES.push(['核心區',COREC.x,COREC.z]);")
# 5) 門、燈、招牌位置改成相對 COREC.x / COREC.z
L0=s.index("// ---------- 核心區（M7）：8 名傭兵");L1=s.index("(function build(){\n",L0)
lg=s[L0:L1]
for a,b in [("g.position.set(126+s*.65,0,z)","g.position.set(COREC.x+s*.65,0,z)"),("128.25","COREC.x+2.25"),("CORE.bea.position.set(126,","CORE.bea.position.set(COREC.x,"),
            ("s1.position.set(126,","s1.position.set(COREC.x,"),("s2.position.set(126,","s2.position.set(COREC.x,"),
            ("for(const x of [121.5,126,130.5])for(const zz of [-304,-299])","for(const x of [COREC.x-4.5,COREC.x,COREC.x+4.5])for(const zz of [COREC.z-4,COREC.z+1])"),
            ("CORE.light.position.set(126,4.3,-303.5)","CORE.light.position.set(COREC.x,4.3,COREC.z-3.5)"),
            ("Math.abs(P.pos.x-126)<2.3","Math.abs(P.pos.x-COREC.x)<2.3"),("g.position.x=126+g.userData.s*.65","g.position.x=COREC.x+g.userData.s*.65"),
            ("g.position.x=126+g.userData.s*(.65+e*1.3)","g.position.x=COREC.x+g.userData.s*(.65+e*1.3)"),("!CORE.seen&&d<62&&running","!CORE.seen&&d<36&&running")]:
    n=lg.count(a)
    if n<1: sys.exit('logic anchor missing: '+a)
    lg=lg.replace(a,b)
if re.search(r'\b126\b|-30\d\b|-29\d\b',lg): sys.exit('leftover absolute coord in logic')
s=s[:L0]+lg+s[L1:]
open(p,'w',encoding='utf-8').write(s);print('patched')
s=open(p,encoding='utf-8').read()
def rep2(a,b):
    global s
    n=s.count(a)
    if n!=1: sys.exit(f'map anchor count {n}: {a[:80]}')
    s=s.replace(a,b)
# 6) 地圖標示：羅盤、小地圖、全圖
rep2("if(typeof VAULTS!=='undefined')VAULTS.forEach(v=>{if(vaultLeft(v))cmAdd(v.x,v.z,'#e8b84a','','background:#e8b84a;border-radius:1px')});",
     "if(typeof VAULTS!=='undefined')VAULTS.forEach(v=>{if(vaultLeft(v))cmAdd(v.x,v.z,'#e8b84a','','background:#e8b84a;border-radius:1px')});if(typeof COREC!=='undefined'&&Math.hypot(P.pos.x-COREC.x,P.pos.z-COREC.z)>16)cmAdd(COREC.x,COREC.z,'#ff5a45','','background:#ff5a45;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)');")
rep2("function drawVaultsMini(c,toM){","function coreHex(c,x,y,r,a){c.beginPath();for(let i=0;i<6;i++){const t=i*Math.PI/3;c.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}c.closePath();c.fillStyle=a?'#ff5a45':'#7a5a52';c.strokeStyle='#000';c.lineWidth=2;c.stroke();c.fill();c.fillStyle='#1a0d0a';c.beginPath();c.arc(x,y,r*.38,0,6.283);c.fill()}\nconst coreLive=()=>typeof CORE!=='undefined'&&CORE.open!==2;\nfunction drawVaultsMini(c,toM){if(typeof COREC!=='undefined'){let [x,y]=toM(COREC.x,COREC.z);const dx=x-128,dy=y-128,q=Math.max(Math.abs(dx)/106,dy>0?dy/72:-dy/106);if(q>1){x=128+dx/q;y=128+dy/q}coreHex(c,x,y,6.5,coreLive())}\n ")
rep2(" const sws=EX.filter(e=>e.sw&&!e.sw.on)"," const cor=typeof COREC!=='undefined'?{x:X(COREC.x),y:Y(COREC.z)}:null;if(cor){occ(cor.x,cor.y,11);coreHex(c,cor.x,cor.y,Math.max(8,Math.min(16,s*9)),coreLive())}\n const sws=EX.filter(e=>e.sw&&!e.sw.on)")
rep2(" if(!inner)zl('零號工業區',0,0,1);"," if(cor){const n=typeof CORE!=='undefined'?CORE.mercs.filter(m=>!m.dead).length:8,st=typeof CORE!=='undefined'&&CORE.open?'金庫已開啟':n?`傭兵 ${n} 名 · 需門禁卡`:'門禁卡已掉落';label([['核心區',F1,'#ff7a63'],[st,F2,'#f0c2b8']],cor.x,cor.y,12,{pill:'#ff5a4599',force:true})}\n if(!inner)zl('零號工業區',0,0,1);")
open(p,'w',encoding='utf-8').write(s);print('map patched')
s=open(p,encoding='utf-8').read();rep2(" if(inner)ZONES.filter(z=>!ZMAJ.has(z[0])).forEach"," if(inner)ZONES.filter(z=>!ZMAJ.has(z[0])&&z[0]!=='核心區').forEach");open(p,'w',encoding='utf-8').write(s)
s=open(p,encoding='utf-8').read()
rep2("drawImage(im,MX(-104),MX(-104),208*MKp,208*MKp);drawThumb()","drawImage(im,MX(-104),MX(-104),208*MKp,208*MKp);if(typeof COREC!=='undefined'){const x=mapBase.getContext('2d'),R=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(MX(a),MX(b),(c-a)*MKp,(d-b)*MKp)};R(-13,-13,13,13,'#77756d');R(COREC.bx0-.6,COREC.bz0-.6,COREC.bx1+.6,COREC.bz1+.6,'#1d1f22');R(COREC.bx0+.4,COREC.bz0+.4,COREC.bx1-.4,COREC.bz1-.4,'#34373b');R(COREC.x-1.5,COREC.bz1,COREC.x+1.5,COREC.bz1+2.5,'#b8412f')}drawThumb()")
open(p,'w',encoding='utf-8').write(s)
