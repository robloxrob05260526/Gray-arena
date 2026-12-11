# 核心區（M7）re-runnable patch: python3 patch.py index.html
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
p=sys.argv[1];s=open(p,encoding='utf-8').read()
if 'COREC=' in s: sys.exit('already patched')
rd=lambda n:open(os.path.join(D,n),encoding='utf-8').read().rstrip('\n')
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: sys.exit(f'anchor count {n}!={cnt}: {a[:80]}')
    s=s.replace(a,b)
rep("// ---- 海岸與地圖邊界 ----",rd('core_map.js')+"\n// ---- 海岸與地圖邊界 ----")
rep("OUTC.forEach(p=>mkCont(p[2],p[0],p[1],p[3],p[4],p[5]));","OUTC.forEach(p=>mkCont(p[2],p[0],p[1],p[3],p[4],p[5]));\n"+rd('core_cont.js'))
rep("(function build(){\n",rd('core_logic.js')+"\n(function build(){\n")
rep("OUTE.forEach(([x,z,o],i)=>{const oo=Object.assign({zone:'out'},o);if(sec&&i%3===0)oo.armored=true;spawnEnemy(x,z,oo)});",
    "OUTE.forEach(([x,z,o],i)=>{const oo=Object.assign({zone:'out'},o);if(sec&&i%3===0)oo.armored=true;spawnEnemy(x,z,oo)});if(typeof coreSpawn==='function')coreSpawn();")
rep("autoPlace(g,it)});crates.push({kind:'body',e,x:e.g.position.x","autoPlace(g,it)});if(e.core)coreDrop(e,g);crates.push({kind:'body',e,x:e.g.position.x",2)
rep("autoPlace(g,it)});crates.push({kind:'body',e:n,x:n.g.position.x","autoPlace(g,it)});if(n.core)coreDrop(n,g);crates.push({kind:'body',e:n,x:n.g.position.x")
rep("const it=c.grid.items;it.splice(0,Math.ceil(it.length*.6))","const it=c.grid.items,kc=it.filter(x=>x.k==='kcard');it.splice(0,Math.ceil(it.length*.6));kc.forEach(x=>{if(!it.includes(x))it.push(x)})")
rep("for(const c of fc){if(Math.hypot(c.x-z[1],c.z-z[2])<55)","for(const c of fc){if(c.lock)continue;if(Math.hypot(c.x-z[1],c.z-z[2])<55)")
rep("const L=FC();for(const c of L){if(c.looted||","const L=FC();for(const c of L){if(c.lock||c.looted||")
rep("btn('useB',()=>{const c=nearestCont();if(c)openCont(c)});","btn('useB',()=>{if(typeof coreDoorUse==='function'&&coreDoorUse())return;const c=nearestCont();if(c)openCont(c)});")
rep("else if(a==='use'){const c=nearestCont();if(c)openCont(c)}","else if(a==='use'){if(!(typeof coreDoorUse==='function'&&coreDoorUse())){const c=nearestCont();if(c)openCont(c)}}")
rep("const showUse=!!nc&&!invOpen&&!busy();$('useB').classList.toggle('hidden',!showUse);if(showUse)$('useB').lastChild.textContent=nc.kind==='body'?'搜屍':'搜索';",
    "const cdN=!nc&&typeof coreDoorNear==='function'?coreDoorNear():null;const showUse=(!!nc||!!cdN)&&!invOpen&&!busy();$('useB').classList.toggle('hidden',!showUse);if(showUse)$('useB').lastChild.textContent=cdN?'刷卡':nc.kind==='body'?'搜屍':'搜索';")
rep("if(showUse){pm.textContent=nc.kind==='body'?'F 搜索屍體':'F 搜索'+nc.name;","if(showUse){pm.textContent=cdN?cdN:nc.kind==='body'?'F 搜索屍體':'F 搜索'+nc.name;")
rep("if(typeof worldTick==='function'){worldTick(dt);vaultDecoTick()}","if(typeof worldTick==='function'){worldTick(dt);vaultDecoTick();if(typeof coreTick==='function')coreTick(dt)}")
rep("function ceilLamps(){INDOOR.forEach(b=>{","function ceilLamps(){INDOOR.forEach(b=>{if(b.noLamp)return;")
rep("INY.push(b.two?6.6:b.house?3.2:3.4)","INY.push(b.iy||(b.two?6.6:b.house?3.2:3.4))")
rep("INY[i]=b.two?6.6:b.house?3.2:3.4","INY[i]=b.iy||(b.two?6.6:b.house?3.2:3.4)")
rep("return r>40&&r<300&&b.x1-b.x0>=5&&b.z1-b.z0>=5}","return !b.core&&r>40&&r<300&&b.x1-b.x0>=5&&b.z1-b.z0>=5}")
rep(" if(c.type==='vault')zw=[0,0,35,40,17,8];"," if(c.type==='vault')zw=[0,0,35,40,17,8];\n if(c.type==='core')zw=[0,0,18,40,28,14];// 核心保險箱：藍18 紫40 金28 紅14")
open(p,'w',encoding='utf-8').write(s);print('patched')
