// ---- 地圖正中央：核心區（M7.2）：室內核心設施大廳（伺服器機櫃、天車、控制台），8 名傭兵守在室內，大廳後方是門禁卡金庫（3 個保險箱）----
// 道具：Poly Haven（CC0）＋ Sketchfab（CC BY，見 CREDITS.md），tools/pipeline/core/props 產生 art/m/c_*.glb
const COREC={x:0,z:0,H:7.5,hx0:-21,hx1:21,hz0:-17,hz1:15,posts:[[-5.5,-3],[5.5,-3],[0,6],[-14,9],[14,9],[-16,-9],[16,-9],[0,12.5]]};
COREC.bx0=-7;COREC.bx1=7;COREC.bz0=-16.1;COREC.bz1=-6;COREC.Hv=4.6;
MAT.coreLed=new THREE.MeshBasicMaterial({color:0xe08a2e,toneMapped:false});MAT.coreLed.userData.ts=1;NOSHADOW.coreLed=1;NOHIT.coreLed=1;DETM.coreLed=1;
MAT.coreCyan=new THREE.MeshBasicMaterial({color:0x58c8e0,toneMapped:false});MAT.coreCyan.userData.ts=1;NOSHADOW.coreCyan=1;NOHIT.coreCyan=1;DETM.coreCyan=1;
MAT.coreGold=new THREE.MeshStandardMaterial({color:lin(0xb8913f),roughness:.28,metalness:.95,envMapIntensity:1.3});MAT.coreGold.userData.ts=1;DETM.coreGold=1;
MAT.coreSteel=new THREE.MeshStandardMaterial({map:TX.metal,normalMap:NM.metal,color:lin(0x4a4f55),roughness:.42,metalness:.8,envMapIntensity:1.1});MAT.coreSteel.userData.ts=2;
MAT.coreWall=new THREE.MeshStandardMaterial({map:TX.labwall,color:lin(0x4c5058),roughness:.4,metalness:.55,envMapIntensity:1});MAT.coreWall.userData.ts=4.2;
MAT.coreOut=new THREE.MeshStandardMaterial({map:TX.concrete,normalMap:NM.concrete,color:lin(0x6b6a66),roughness:.9,envMapIntensity:.7});MAT.coreOut.userData.ts=4;
MAT.coreFloor=new THREE.MeshStandardMaterial({map:TX.concrete,normalMap:NM.concrete,color:lin(0x77797a),roughness:.55,metalness:.1,envMapIntensity:1});MAT.coreFloor.userData.ts=5;
MAT.coreLine=new THREE.MeshStandardMaterial({color:lin(0xd2a72a),roughness:.7});MAT.coreLine.userData.ts=1;NOSHADOW.coreLine=1;NOHIT.coreLine=1;DETM.coreLine=1;
{const C=COREC,{hx0,hx1,hz0,hz1,H,bx0,bx1,bz0,bz1,Hv}=C,T=.6,hcx=(hx0+hx1)/2,hcz=(hz0+hz1)/2,HW=hx1-hx0,HD=hz1-hz0,vcx=(bx0+bx1)/2,vcz=(bz0+bz1)/2,VW=bx1-bx0,VD=bz1-bz0,dl=vcx-1.3,dr=vcx+1.3;
 // 牆段：沿 x 或 z 的一道牆，gaps=[[中心,寬,高]]，門洞上方補牆
 const wl=(a0,a1,f,ax,gaps,h,mk,th)=>{th=th||T;let s=a0;const seg=(p,q,y0,y1)=>ax==='x'?sbox((p+q)/2,(y0+y1)/2,f,q-p,y1-y0,th,mk):sbox(f,(y0+y1)/2,(p+q)/2,th,y1-y0,q-p,mk);
  gaps.slice().sort((a,b)=>a[0]-b[0]).forEach(([c,w,gh])=>{if(c-w/2>s)seg(s,c-w/2,0,h);seg(c-w/2,c+w/2,gh,h);s=c+w/2});if(a1>s)seg(s,a1,0,h)};
 const G_S=[[hcx,6,4.2]],G_N=[[13.5,3,3.2]],G_E=[[-1,3.2,3.2]],G_W=[[6,3.2,3.2]];
 wl(hx0-T/2,hx1+T/2,hz1,'x',G_S,H,'coreOut');wl(hx0-T/2,hx1+T/2,hz0,'x',G_N,H,'coreOut');wl(hz0,hz1,hx1,'z',G_E,H,'coreOut');wl(hz0,hz1,hx0,'z',G_W,H,'coreOut');
 // 外觀：底部警示帶、金屬壁柱、上緣金屬飾板＋燈帶、屋頂
 for(const [s,f] of [[-1,hz0],[1,hz1]]){sbox(hcx,.22,f+s*.33,HW+T+.12,.44,.06,'stripe',false);sbox(hcx,H-.6,f+s*.36,HW+T+.3,1.2,.12,'coreSteel',false);sbox(hcx,H-1.24,f+s*.43,HW+T+.3,.05,.03,'coreLed',false)}
 for(const [s,f] of [[-1,hx0],[1,hx1]]){sbox(f+s*.33,.22,hcz,.06,.44,HD+T,'stripe',false);sbox(f+s*.36,H-.6,hcz,.12,1.2,HD+T+.3,'coreSteel',false);sbox(f+s*.43,H-1.24,hcz,.03,.05,HD+T+.3,'coreLed',false)}
 for(let x=hx0;x<=hx1+.01;x+=4.2){if(Math.abs(x-hcx)<3.6)continue;sbox(x,(H-1.2)/2,hz1+.42,.5,H-1.2,.25,'coreSteel',false);sbox(x,(H-1.2)/2,hz0-.42,.5,H-1.2,.25,'coreSteel',false)}
 for(let z=hz0;z<=hz1+.01;z+=4){sbox(hx0-.42,(H-1.2)/2,z,.25,H-1.2,.5,'coreSteel',false);sbox(hx1+.42,(H-1.2)/2,z,.25,H-1.2,.5,'coreSteel',false)}
 sbox(hcx,H+.3,hcz,HW+1.2,.6,HD+1.2,'coreOut',false);sbox(hcx,H+.64,hcz,HW+1.3,.08,HD+1.3,'coreSteel',false);
 [[-12,-9],[-4,-12],[10,-11],[12,4]].forEach(([x,z])=>{sbox(x,H+1.25,z,2.4,1.4,1.6,'shed',false);sbox(x,H+2,z,1.6,.1,1.1,'dark',false)});sbox(17,H+4.5,-12,.14,8,.14,'pole',false);
 // 正門：雨遮＋燈箱位置＋地面警示，門洞上方捲門（捲起）
 sbox(hcx,4.9,hz1+1.6,8,.16,3.2,'coreSteel',false);sbox(hcx,4.8,hz1+3.1,8,.05,.05,'coreLed',false);[[-2.5,hz1+2],[2.5,hz1+2]].forEach(([x,z])=>sbox(x,4.78,z,1,.03,.25,'lamp',false));
 for(const s of [-1,1])sbox(hcx+s*3.25,2.1,hz1+.45,.5,4.2,.4,'coreSteel',false);sbox(hcx,.025,hz1+1.8,6,.02,2.4,'stripe',false);
 // 牆上封閉的捲門（裝飾）
 for(const [x,z,ry] of [[hx1-.5,-9,0],[hx0+.5,-8,0],[-12,hz0+.5,Math.PI/2]])prop('c_shutter',x,z,ry,1);
 // 室內：混凝土地坪＋黃色走道線、內牆、天花板鋼梁、燈
 sbox(hcx,.03,hcz,HW-T,.06,HD-T,'coreFloor',false);
 for(const z of [hz1-2.2,1.2])sbox(hcx,.065,z,HW-3,.01,.12,'coreLine',false);for(const x of [-9.6,9.6])sbox(x,.065,(hz1-2.2+bz1)/2+1,.12,.01,hz1-2.2-bz1+2,'coreLine',false);
 for(const x of [-9.6,9.6])sbox(x,.065,(hz0+1)/2+.6,.12,.01,1.2-hz0-1,'coreLine',false);
 sbox(hcx,H/2,hz0+.33,HW-T,H,.06,'coreWall',false);sbox(hcx,H/2,hz1-.33,HW-T,H,.06,'coreWall',false);sbox(hx0+.33,H/2,hcz,.06,H,HD-T,'coreWall',false);sbox(hx1-.33,H/2,hcz,.06,H,HD-T,'coreWall',false);
 sbox(hcx,H-.05,hcz,HW-T,.1,HD-T,'dark',false);
 for(let z=hz0+3;z<hz1-1;z+=5){sbox(hcx,H-.45,z,HW-T,.7,.3,'coreSteel',false);sbox(hcx,H-.82,z,HW-T,.05,.12,'coreSteel',false)}
 for(const x of [-15,-5,5,15])for(let z=hz0+2.5;z<hz1-1.5;z+=4)sbox(x,H-.95,z,.22,.05,2.6,'labLamp',false);
 for(const x of [-15,15])for(const z of [-12,-2,8])sbox(x,H/2,z,.5,H,.5,'coreSteel');
 // 牆面燈帶（青色，科技感）
 for(const z of [-12,-6,0,6,12]){sbox(hx0+.37,2.8,z,.03,3.6,.06,'coreCyan',false);sbox(hx1-.37,2.8,z,.03,3.6,.06,'coreCyan',false)}
 sbox(hcx,.12,hz0+.37,HW-T,.04,.03,'coreCyan',false);sbox(hx0+.37,.12,hcz,.03,.04,HD-T,'coreCyan',false);sbox(hx1-.37,.12,hcz,.03,.04,HD-T,'coreCyan',false);
 // 金庫（大廳後方，獨立的厚牆房間）
 sbox(vcx,Hv/2,bz0,VW+T,Hv,T,'coreSteel');sbox(bx0,Hv/2,vcz,T,Hv,VD,'coreSteel');sbox(bx1,Hv/2,vcz,T,Hv,VD,'coreSteel');
 sbox((bx0-T/2+dl)/2,Hv/2,bz1,dl-(bx0-T/2),Hv,T,'coreSteel');sbox((dr+bx1+T/2)/2,Hv/2,bz1,bx1+T/2-dr,Hv,T,'coreSteel');sbox(vcx,3.2+(Hv-3.2)/2,bz1,2.6,Hv-3.2,T,'coreSteel');
 sbox(vcx,Hv+.12,vcz,VW+T+.2,.24,VD+T+.2,'dark');sbox(vcx,Hv+.26,vcz,VW+T+.3,.04,VD+T+.3,'coreGold',false);
 sbox(vcx,.22,bz1+.33,VW+T,.44,.06,'stripe',false);for(const s of [-1,1]){sbox(vcx+s*(VW/2+T/2+.03),.22,vcz,.06,.44,VD+T,'stripe',false);sbox(vcx+s*(VW/2+T/2+.04),Hv-.3,vcz,.03,.05,VD+T,'coreLed',false)}
 sbox(vcx,Hv-.3,bz1+.34,VW+T,.05,.03,'coreLed',false);
 sbox(vcx-1.55,1.65,bz1+.45,.5,3.3,.35,'coreGold',false);sbox(vcx+1.55,1.65,bz1+.45,.5,3.3,.35,'coreGold',false);sbox(vcx,3.45,bz1+.45,3.6,.4,.35,'coreGold',false);
 sbox(vcx,.025,bz1+1.6,3.2,.02,2.2,'stripe',false);sbox(vcx,.03,bz1+2.9,4.4,.02,.18,'coreLed',false);
 // 金庫內部
 sbox(vcx,.03,vcz,VW-T,.06,VD-T,'lab',false);
 sbox(vcx,Hv/2,bz0+.33,VW-T,Hv,.06,'coreWall',false);sbox(bx0+.33,Hv/2,vcz,.06,Hv,VD-T,'coreWall',false);sbox(bx1-.33,Hv/2,vcz,.06,Hv,VD-T,'coreWall',false);
 sbox((bx0+T/2+dl)/2,Hv/2,bz1-.33,dl-(bx0+T/2),Hv,.06,'coreWall',false);sbox((dr+bx1-T/2)/2,Hv/2,bz1-.33,bx1-T/2-dr,Hv,.06,'coreWall',false);
 sbox(vcx,Hv-.06,vcz,VW-T,.12,VD-T,'dark',false);for(const x of [vcx-3.6,vcx+3.6])sbox(x,Hv-.14,vcz,.3,.05,VD-2,'labLamp',false);
 sbox(vcx,.065,bz0+.62,VW-1.4,.01,.06,'coreGold',false);sbox(vcx,.065,bz1-.62,VW-1.4,.01,.06,'coreGold',false);sbox(bx0+.62,.065,vcz,.06,.01,VD-1.4,'coreGold',false);sbox(bx1-.62,.065,vcz,.06,.01,VD-1.4,'coreGold',false);
 sbox(vcx,.12,bz0+.37,VW-T,.04,.03,'coreLed',false);for(const z of [vcz-2.5,vcz+1.5]){sbox(bx0+.37,2.2,z,.03,3.6,.07,'coreLed',false);sbox(bx1-.37,2.2,z,.03,3.6,.07,'coreLed',false)}
 for(const x of [vcx-4.5,vcx,vcx+4.5]){const z=bz0+2.25;sbox(x,.15,z,1.6,.3,1.45,'dark');sbox(x,.305,z,1.64,.03,1.49,'coreGold',false);sbox(x,.06,z+.75,1.6,.04,.03,'coreLed',false);sbox(x,Hv-.2,z+.35,1.4,.04,.5,'labLamp',false)}
 sbox(vcx,.07,bz1-1.2,2.6,.01,.12,'stripe',false);
 // 大廳設備：機櫃列（掩體）、控制台、貨架、天車、燈
 const rack=(x,z,rot)=>{prop('c_rack',x,z,rot?Math.PI/2:0,1);rot?colBox(x-1.2,x+1.2,z-.64,z+.64,0,2.1):colBox(x-.64,x+.64,z-1.2,z+1.2,0,2.1)};
 for(const s of [-1,1]){rack(s*12.2,-12.2,0);rack(s*12.2,-9.4,0);rack(s*12.2,-3.6,0);rack(s*12.2,-.8,0);rack(s*17.6,2.6,1);rack(s*17.6,-5.4,1)}
 for(const s of [-1,1]){rack(s*6.2,9.4,0);rack(s*4.4,4.6,1)}
 for(const s of [-1,1])prop('c_wallcon',s*4.4,bz1+.98,Math.PI/2*(s<0?1:1),1,.6);colBox(-5.4,-3.4,bz1+.3,bz1+1.6,0,2.6);colBox(3.4,5.4,bz1+.3,bz1+1.6,0,2.6);
 for(const [x,z] of [[-19.9,-14.6],[-19.9,-12.8],[19.9,10.5],[19.9,12.3]]){prop('c_shelf',x,z,Math.PI/2,1);colBox(x-.3,x+.3,z-.6,z+.6,0,2.1)}
 for(const [x,z] of [[-19.95,12],[19.95,-14.5]]){prop('c_mrack',x,z,Math.PI/2,1);colBox(x-.32,x+.32,z-.48,z+.48,0,1.9)}
 for(const [x,z,r] of [[-17.5,13.6,0],[17.6,-15.8,1]]){prop('c_desk',x,z,r?0:Math.PI/2,1);r?colBox(x-.48,x+.48,z-1,z+1,0,.8):colBox(x-1,x+1,z-.48,z+.48,0,.8)}
 prop('c_comp',-19.7,-6,0,1);colBox(-20.1,-19.3,-6.7,-5.3,0,1.2);prop('c_comp',19.7,-12.5,Math.PI,1);colBox(19.3,20.1,-13.2,-11.8,0,1.2);
 prop('c_cart',-9,-14.6,Math.PI/2,1);colBox(-9.65,-8.35,-15,-14.2,0,1);prop('c_cart',10,12.8,0,1);colBox(9.6,10.4,12.15,13.45,0,1);
 for(const [x,z] of [[-14,-13],[14,-13],[-8,13],[8,13.6],[-3,-14.5]]){prop('wooden_military_crate',x,z,hsh(x,z)*3,1.05);colBox(x-.62,x+.62,z-.62,z+.62,0,.8)}
 for(const [x,z] of [[-12,6.5],[12,6.5],[-1.8,10.8]]){prop('old_military_crate',x,z,hsh(z,x)*3,1.2);colBox(x-.75,x+.75,z-.75,z+.75,0,1);prop('old_military_crate',x+.1,z,hsh(z,x)*3+.3,1.1,1)}
 [[hx0+.3,-9,Math.PI/2],[hx1-.3,9,-Math.PI/2],[-11,hz1-.3,Math.PI],[11,hz1-.3,Math.PI],[-4,hz0+.3,0]].forEach(([x,z,r])=>prop('c_pbox',x+Math.sin(r)*.18,z+Math.cos(r)*.18,r,1,1.3));
 [[hx0+.45,4,Math.PI/2],[hx1-.45,-3,-Math.PI/2],[-3.6,hz1-.45,Math.PI],[12,hz0+.45,0]].forEach(([x,z,r])=>prop('c_ext',x,z,r,1));
 [[hx0+.35,hz0+.35,Math.PI*.25],[hx1-.35,hz0+.35,-Math.PI*.25],[hx0+.35,hz1-.35,Math.PI*.75],[hx1-.35,hz1-.35,-Math.PI*.75],[-3,bz1+.4,Math.PI]].forEach(([x,z,r])=>prop('c_cam',x,z,r,1.3,H-1.6));
 [[-10,hz1-.4,Math.PI],[10,hz1-.4,Math.PI],[hx0+.4,-4,Math.PI/2],[hx1-.4,4,-Math.PI/2],[-16.5,hz0+.4,0],[6,hz0+.4,0]].forEach(([x,z,r])=>prop('c_wlamp',x,z,r,1.6,3.3));
 for(const x of [-10,10])prop('c_crane',x,-1,0,1,H-5.3);
 for(const [x,z] of [[-10,8],[10,8],[-10,-8],[10,-8],[0,-2],[0,10]])prop('c_hlamp',x,z,0,1.2,H-1.65);
 // 大廳中央：原型核心機組展示台（金色圓台＋青色燈圈）
 {const ux=0,uz=1.4;sbox(ux,.12,uz,2.8,.24,2.2,'dark');sbox(ux,.25,uz,2.9,.02,2.3,'coreGold',false);sbox(ux,.03,uz,3.4,.02,2.8,'coreCyan',false);prop('c_unit',ux,uz,0,1,.26);colBox(ux-1.45,ux+1.45,uz-1.15,uz+1.15,0,3)}
 for(const x of [-8.4,8.4]){prop('c_cab',x,hz0+.62,0,1);colBox(x-.57,x+.57,hz0+.33,hz0+.91,0,2)}
 ao(hcx,hz0-.8,HW+3,2.4);ao(hcx,hz1+.8,HW+3,2.4);ao(hx0-.8,hcz,2.4,HD+3);ao(hx1+.8,hcz,2.4,HD+3);
 INDOOR.push({x0:hx0,x1:hx1,z0:hz0,z1:hz1,iy:-1,core:1,noLamp:1},{x0:bx0,x1:bx1,z0:bz0,z1:bz1,iy:Hv-.1,core:1,noLamp:1});
 C.doorBB={x0:dl,x1:dr,z0:bz1-.3,z1:bz1+.3,y0:0,y1:3.2};aabbs.push(C.doorBB);
 // 正門外：探照燈、護欄
 [[-7,hz1+6],[7,hz1+6]].forEach(([x,z])=>{sbox(x,4.5,z,.22,9,.22,'pole');sbox(x,9,z,1.2,.35,.6,'coreSteel',false);sbox(x,8.8,z-.32,1,.12,.05,'lamp',false)})}
