# 核心區 M7.2：室內核心設施大廳（套在已含 PR #18 的 main 上）
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
p=sys.argv[1];s=open(p,encoding='utf-8').read()
if 'hx0:-21' in s: sys.exit('already patched')
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: sys.exit(f'anchor count {n}!={cnt}: {a[:90]}')
    s=s.replace(a,b)
a=s.index("// ---- 地圖正中央：核心區");b=s.index("// ---- 海岸與地圖邊界 ----")
s=s[:a]+open(os.path.join(D,'core_map.js'),encoding='utf-8').read()+s[b:]
# 大廳範圍內原有的雜物移走
rep("[[-15,-25],[18,-12],[-25,5],","[[-15,-25],[-25,5],")
rep("[[-18,-8],[24,-8],","[[24,-8],")
rep("[[-6,-20,3,1],[6,-18,1,3],[-18,14,3,1],","[[-6,-20,3,1],")
rep("jersey(14,14,1);jersey(-14,-14,1);","")
rep("[-13.3,-23.4],[20,-10],","[-13.3,-23.4],")
# 保險箱：金庫後牆
rep("COREC.safes=[[-5.5,'safe_heavy'],[0,'vault_a'],[5.5,'safe_kp']].map(([x,vk])=>{const c=mkCont('safe',COREC.x+x,COREC.z-5.75,'up',.31,0,vk);",
    "COREC.safes=[[-4.5,'safe_heavy'],[0,'vault_a'],[4.5,'safe_kp']].map(([x,vk])=>{const c=mkCont('safe',(COREC.bx0+COREC.bx1)/2+x,COREC.bz0+2.25,'up',.31,0,vk);")
# 燈光
rep("for(const x of [COREC.x-4.5,COREC.x,COREC.x+4.5])for(const zz of [COREC.z-4,COREC.z+1])GLOWS.push([x,COREC.H-.2,zz]);",
    "for(const x of [-3.6,3.6])for(const zz of [COREC.bz0+3,COREC.bz1-2.5])GLOWS.push([x,COREC.Hv-.2,zz]);for(const x of [-15,-5,5,15])for(const zz of [-11,-2,7])if(Math.abs(x)>8||zz>-5)GLOWS.push([x,COREC.H-1,zz]);")
rep("CORE.light.position.set(COREC.x,4.3,COREC.z-3.5)","CORE.light.position.set(COREC.x,3.9,(COREC.bz0+COREC.bz1)/2)")
rep("CORE.light.intensity=d<30?(CORE.open?2.6:1.2):0;","CORE.light.intensity=Math.hypot(P.pos.x-COREC.x,P.pos.z-(COREC.bz0+COREC.bz1)/2)<16?(CORE.open?2.6:1.2):0;")
rep("const f=Math.atan2(x-COREC.x,z-COREC.z);spawnEnemy(","const f=Math.atan2(x*.4,1);spawnEnemy(")
rep("!CORE.seen&&d<36&&running","!CORE.seen&&d<30&&running")
rep("toast(n?`進入核心區：${n} 名傭兵守衛金庫","toast(n?`進入核心設施：${n} 名傭兵守在大廳")
# 全圖底圖：畫上大廳屋頂與金庫
a=s.index("if(typeof COREC!=='undefined'){const x=mapBase.getContext('2d')");b=s.index("drawThumb()",a)
s=s[:a]+"if(typeof COREC!=='undefined'){const C=COREC,x=mapBase.getContext('2d'),R=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(MX(a),MX(b),(c-a)*MKp,(d-b)*MKp)};R(-16,-16,16,16,'#77756d');R(C.hx0-.6,C.hz0-.6,C.hx1+.6,C.hz1+.6,'#1d1f22');R(C.hx0+.5,C.hz0+.5,C.hx1-.5,C.hz1-.5,'#3a3d41');R(C.bx0,C.bz0,C.bx1,C.bz1,'#24211c');R(-3,C.hz1,3,C.hz1+2.6,'#b8412f');for(const [a,b,c,d] of [[-12,-6,-11,-5],[10,-14,13,-12],[-5,-15,-3,-13],[11,2,14,5]])R(a,b,c,d,'#55585c')}"+s[b:]
open(p,'w',encoding='utf-8').write(s);print('patched')
s=open(p,encoding='utf-8').read()
# 核心設施室內道具：不投影（屋頂已遮住陽光）、60 公尺外不畫
rep("im.castShadow=true;im.receiveShadow=true;scene.add(im);const before=FOLI.length;splitInst(im,48,touchDev?140:220,true);",
    "const cz_=n.startsWith('c_');im.castShadow=!cz_;im.receiveShadow=true;scene.add(im);const before=FOLI.length;splitInst(im,48,cz_?60:touchDev?140:220,true);")
open(p,'w',encoding='utf-8').write(s);print('props patched')
