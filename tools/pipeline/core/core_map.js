// ---- 東北：核心區（M7）：圍欄營地＋中央核心金庫（門禁卡開門，內有 3 個保險箱），8 名傭兵守衛 ----
const COREC={x:126,z:-300,bx0:117,bx1:135,bz0:-308,bz1:-294,H:5,posts:[[118,-282],[134,-282],[152,-292],[148,-322],[126,-326],[104,-322],[100,-292],[126,-262]]};
MAT.coreLed=new THREE.MeshBasicMaterial({color:0xe08a2e,toneMapped:false});MAT.coreLed.userData.ts=1;NOSHADOW.coreLed=1;NOHIT.coreLed=1;DETM.coreLed=1;
MAT.coreGold=new THREE.MeshStandardMaterial({color:lin(0xb8913f),roughness:.28,metalness:.95,envMapIntensity:1.3});MAT.coreGold.userData.ts=1;DETM.coreGold=1;
MAT.coreSteel=new THREE.MeshStandardMaterial({map:TX.metal,normalMap:NM.metal,color:lin(0x4a4f55),roughness:.42,metalness:.8,envMapIntensity:1.1});MAT.coreSteel.userData.ts=2;
MAT.coreWall=new THREE.MeshStandardMaterial({map:TX.labwall,color:lin(0x4c5058),roughness:.4,metalness:.55,envMapIntensity:1});MAT.coreWall.userData.ts=4.2;
MAT.coreOut=new THREE.MeshStandardMaterial({map:TX.concrete,normalMap:NM.concrete,color:lin(0x6b6a66),roughness:.9,envMapIntensity:.7});MAT.coreOut.userData.ts=4;
zoneR(82,-346,170,-254);road(126,-256,126,-244,6);
{const {x:cx,bx0,bx1,bz0,bz1,H}=COREC,cz=(bz0+bz1)/2,W=bx1-bx0,Dd=bz1-bz0,T=.6;
 pl(cx,-300,84,88,'pad',.016);pl(cx,-288,30,22,'pad',.018);
 // 圍欄（南大門、北後門、東西側門）
 chain(84,-344,120,-344,3);chain(132,-344,168,-344,3);chain(84,-256,116,-256,3);chain(136,-256,168,-256,3);
 chain(84,-344,84,-306,3);chain(84,-294,84,-256,3);chain(168,-344,168,-306,3);chain(168,-294,168,-256,3);
 [[116,-256],[136,-256]].forEach(([x,z])=>{sbox(x,1.8,z,.5,3.6,.5,'concrete');sbox(x,3.7,z,.7,.2,.7,'trim',false)});
 jersey(121,-252,1);jersey(131,-249,1);
 // 金庫外殼：深色水泥＋金屬護板、基座斑馬警示帶、壁柱、女兒牆
 sbox(cx,H/2,bz0,W+T,H,T,'coreOut');sbox(bx0,H/2,cz,T,H,Dd,'coreOut');sbox(bx1,H/2,cz,T,H,Dd,'coreOut');
 sbox((bx0-T/2+124.7)/2,H/2,bz1,124.7-(bx0-T/2),H,T,'coreOut');sbox((127.3+bx1+T/2)/2,H/2,bz1,bx1+T/2-127.3,H,T,'coreOut');sbox(cx,3.2+(H-3.2)/2,bz1,2.6,H-3.2,T,'coreOut');
 for(const [s,f] of [[-1,bz0],[1,bz1]])sbox(cx,.22,f+s*.33,W+T+.12,.44,.06,'stripe',false);
 for(const [s,f] of [[-1,bx0],[1,bx1]])sbox(f+s*.33,.22,cz,.06,.44,Dd+T,'stripe',false);
 for(let x=bx0;x<=bx1+.01;x+=4.5){if(Math.abs(x-cx)<2)continue;sbox(x,H/2,bz1+.42,.5,H,.25,'coreSteel',false);sbox(x,H/2,bz0-.42,.5,H,.25,'coreSteel',false)}
 for(let z=bz0;z<=bz1+.01;z+=4.66){sbox(bx0-.42,H/2,z,.25,H,.5,'coreSteel',false);sbox(bx1+.42,H/2,z,.25,H,.5,'coreSteel',false)}
 for(const [s,f] of [[-1,bz0],[1,bz1]]){sbox(cx,H-.55,f+s*.36,W+T+.3,1.1,.12,'coreSteel',false);sbox(cx,H-1.14,f+s*.43,W+T+.3,.05,.03,'coreLed',false)}
 for(const [s,f] of [[-1,bx0],[1,bx1]]){sbox(f+s*.36,H-.55,cz,.12,1.1,Dd+T+.3,'coreSteel',false);sbox(f+s*.43,H-1.14,cz,.03,.05,Dd+T+.3,'coreLed',false)}
 sbox(cx,H+.35,cz,W+1.2,.7,Dd+1.2,'coreOut',false);sbox(cx,H+.74,cz,W+1.3,.08,Dd+1.3,'coreSteel',false);
 sbox(cx,H+.05,cz,W-.6,.1,Dd-.6,'roof',false);
 // 屋頂：冷卻機組、天線
 [[121,-304],[129,-304]].forEach(([x,z])=>{sbox(x,H+1.15,z,2.4,1.4,1.6,'shed',false);sbox(x,H+1.9,z,1.6,.1,1.1,'dark',false)});sbox(133,H+4,-298,.12,8,.12,'pole',false);sbox(133,H+7.9,-298,.6,.06,.06,'pole',false);
 // 大門外框：金屬門框＋上方燈箱＋地面警示
 sbox(124.45,1.65,bz1+.45,.5,3.3,.35,'coreSteel',false);sbox(127.55,1.65,bz1+.45,.5,3.3,.35,'coreSteel',false);sbox(cx,3.45,bz1+.45,3.6,.4,.35,'coreSteel',false);
 sbox(cx,3.25,bz1+.63,3.1,.05,.02,'coreLed',false);
 sbox(cx,.025,bz1+1.6,3.2,.02,2.2,'stripe',false);sbox(cx,.03,bz1+2.9,4.4,.02,.18,'coreLed',false);
 sbox(cx,4.6,bz1+1.3,4.6,.14,2.4,'coreSteel',false);[[124,-292.1],[128,-292.1]].forEach(([x,z])=>sbox(x,4.52,z,.8,.03,.2,'lamp',false));
 // 室內：拋光地板、內牆、吊頂、燈條
 sbox(cx,.03,cz,W-T,.06,Dd-T,'lab',false);
 sbox(cx,H/2,bz0+.33,W-T,H,.06,'coreWall',false);sbox(bx0+.33,H/2,cz,.06,H,Dd-T,'coreWall',false);sbox(bx1-.33,H/2,cz,.06,H,Dd-T,'coreWall',false);
 sbox((bx0+T/2+124.7)/2,H/2,bz1-.33,124.7-(bx0+T/2),H,.06,'coreWall',false);sbox((127.3+bx1-T/2)/2,H/2,bz1-.33,bx1-T/2-127.3,H,.06,'coreWall',false);
 sbox(cx,H-.06,cz,W-T,.12,Dd-T,'dark',false);
 for(const x of [121.5,126,130.5])sbox(x,H-.14,cz,.3,.05,Dd-2.4,'labLamp',false);
 // 地板金色飾條＋牆腳燈帶
 sbox(cx,.065,bz0+.62,W-1.4,.01,.06,'coreGold',false);sbox(cx,.065,bz1-.62,W-1.4,.01,.06,'coreGold',false);sbox(bx0+.62,.065,cz,.06,.01,Dd-1.4,'coreGold',false);sbox(bx1-.62,.065,cz,.06,.01,Dd-1.4,'coreGold',false);
 sbox(cx,.12,bz0+.37,W-T,.04,.03,'coreLed',false);sbox(bx0+.37,.12,cz,.03,.04,Dd-T,'coreLed',false);sbox(bx1-.37,.12,cz,.03,.04,Dd-T,'coreLed',false);
 for(const z of [-305,-301,-297]){sbox(bx0+.37,2.6,z,.03,4.2,.07,'coreLed',false);sbox(bx1-.37,2.6,z,.03,4.2,.07,'coreLed',false)}
 // 立柱（金屬包覆）
 [[120,-297.2],[132,-297.2]].forEach(([x,z])=>{sbox(x,H/2,z,.7,H,.7,'coreSteel');sbox(x,.2,z,.86,.4,.86,'dark',false);sbox(x,H-.4,z,.86,.12,.86,'coreGold',false)});
 // 三座保險箱展台（台面＋燈帶＋上方投射燈）
 for(const x of [120.5,126,131.5]){sbox(x,.15,-305.75,1.6,.3,1.45,'dark');sbox(x,.305,-305.75,1.64,.03,1.49,'coreGold',false);sbox(x,.06,-305.0,1.6,.04,.03,'coreLed',false);sbox(x,H-.2,-305.4,1.4,.04,.5,'labLamp',false)}
 // 中央戰情台
 sbox(cx,.45,-300.4,1.9,.9,.9,'coreSteel');sbox(cx,.905,-300.4,1.8,.01,.8,'coreLed',false);sbox(cx,.915,-300.4,1.66,.01,.66,'dark',false);
 // 門內側警示線
 sbox(cx,.07,bz1-1.2,2.6,.01,.12,'stripe',false);
 ao(cx,bz0-.8,W+3,2.4);ao(cx,bz1+.8,W+3,2.4);ao(bx0-.8,cz,2.4,Dd+3);ao(bx1+.8,cz,2.4,Dd+3);
 INDOOR.push({x0:bx0,x1:bx1,z0:bz0,z1:bz1,iy:H-.1,core:1,noLamp:1});
 // 門：碰撞先放進 aabbs（導航格網會把門當牆），開門後移除
 COREC.doorBB={x0:124.7,x1:127.3,z0:bz1-.3,z1:bz1+.3,y0:0,y1:3.2};aabbs.push(COREC.doorBB);
 // 營地：探照燈塔、貨櫃掩體、拒馬
 [[96,-334],[156,-334],[96,-266],[156,-266]].forEach(([x,z])=>{sbox(x,4.5,z,.22,9,.22,'pole');sbox(x,9,z,1.2,.35,.6,'coreSteel',false);sbox(x,8.8,z+(z>-300?-.32:.32),1,.12,.05,'lamp',false)});
 contP(106,1.3,-270,1,0);contP(146,1.3,-334,1,2);contP(158,1.3,-306,0,3);contP(92,1.3,-310,0,1);contP(92,3.9,-310,0,2);
 [[110,-292,0],[142,-292,0],[118,-318,1],[134,-318,1]].forEach(([x,z,r])=>jersey(x,z,r));
 OUTT.push(['tower',90,-338],['tower',162,-338],['truck',142,-264,1]);
 COREC.posts.forEach(([x,z])=>{const dx=x-cx,dz=z+300,ax=Math.abs(dx)>Math.abs(dz);OUTT.push(['sand',x+(ax?Math.sign(dx)*1.6:0),z+(ax?0:Math.sign(dz)*1.6),3.6,ax?1:0])});
 loot(110,-302,'weapon','off',0,1.57);loot(143,-298,'med','off');loot(112,-336,'tool','off');loot(150,-268,'weapon','off');loot(100,-268,'tool','out')}
