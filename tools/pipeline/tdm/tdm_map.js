// ---------- 地圖「舊城後巷」：約 128×80 公尺的老城區街巷，三條路線（北巷、中央廣場、南街）＋ 4 棟可進入的建築 ----------
// 座標：x 往東、z 往南。A 隊在西（x<-50），B 隊在東（x>50）；整張圖以中心點對稱，兩邊完全公平。
const AR=TDM.AR={g:null,walls:[],aabbs:[],indoor:[],blk:null,los:null,props:0,ready:false};
const BG={};let AM=null;
function amats(){if(AM)return AM;
 const T=(k,ts,col,o)=>{const m=new THREE.MeshStandardMaterial(Object.assign({map:ltex('art/m5/t/'+k+'.jpg'),normalMap:ltex('art/m5/t/'+k+'_n.jpg'),roughness:.93,metalness:0,color:lin(col||0xffffff)},o||{}));
  [m.map,m.normalMap].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping});m.normalScale.set(.85,.85);m.userData.ts=ts;return m};
 const C=(c,r,mt)=>{const m=new THREE.MeshStandardMaterial({color:lin(c),roughness:r,metalness:mt||0});m.userData.ts=1;return m};
 AM={brick:T('brick',2.6,0xf0e8dc),rbrick:T('rbrick',2.2,0xe8ddd4),plaster:T('plaster',3.2,0xf2ece2),cwall:T('cwall',3.4,0xf4efe6),
  asph:T('asph',6,0xe2e0dc),pavers:T('pavers',2.2,0xf4efe8),cobble:T('cobble',2.4,0xeee8de),shutter:T('shutter',2.2,0xe2ded6,{metalness:.1,roughness:.65}),corr:T('corr',2.4,0xe6e2da,{metalness:.08,roughness:.7}),
  trim:C(0x8d887d,.9),dark:C(0x111518,.22,.55),frame:C(0x3a3936,.7,.3),roof:C(0x55524c,.95),curb:C(0x9a968c,.9),paint:C(0xd8c890,.8),wood:C(0x6e5136,.85),door:C(0x3d4a40,.6,.2),ceil:C(0xb9b5aa,.95),lamp:new THREE.MeshBasicMaterial({color:0xfff3d8}),shelf:C(0x5a5f63,.6,.3)};AM.lamp.userData.ts=1;
 return AM}
// 方塊（貼圖依實際尺寸重複）；solid＝加入碰撞
function bx(x,y,z,sx,sy,sz,mk,solid){const g=bgeo(sx,sy,sz,AM[mk].userData.ts);g.translate(x,y,z);(BG[mk]||(BG[mk]=[])).push(g);if(solid!==false)AR.aabbs.push({x0:x-sx/2,x1:x+sx/2,z0:z-sz/2,z1:z+sz/2,y0:y-sy/2,y1:y+sy/2})}
function fl(x0,z0,x1,z1,mk,y){const w=x1-x0,d=z1-z0,g=new THREE.PlaneGeometry(w,d),uv=g.attributes.uv,ts=AM[mk].userData.ts;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)*w+x0)/ts,(uv.getY(i)*d-z1)/ts);
 g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y||0,(z0+z1)/2);(BG[mk]||(BG[mk]=[])).push(g)}
// 牆：ax='x' 沿 x 方向（z 固定為 f）；ops=[[中心, 寬, 開口底, 開口頂]]，開口四周自動加門框／窗框
function wall(a0,a1,f,ax,h,t,mk,ops,y0){y0=y0||0;ops=(ops||[]).slice().sort((p,q)=>p[0]-q[0]);
 const pc=(p,q,b,tp,m)=>{if(q-p<.02||tp-b<.02)return;const c=(p+q)/2,l=q-p,hh=tp-b,cy=b+hh/2;ax==='x'?bx(c,cy,f,l,hh,t,m||mk):bx(f,cy,c,t,hh,l,m||mk)};
 let s=a0;for(const [c,w,b,tp] of ops){const p=c-w/2,q=c+w/2;pc(s,p,y0,y0+h);if(b>0)pc(p,q,y0,y0+b);pc(p,q,y0+tp,y0+h);s=q;
  const fr=(p2,q2,b2,t2)=>{const c2=(p2+q2)/2,l=q2-p2,hh=t2-b2;ax==='x'?bx(c2,y0+b2+hh/2,f,l,hh,t+.12,'frame',false):bx(f,y0+b2+hh/2,c2,t+.12,hh,l,'frame',false)};
  fr(p-.1,p,b,tp);fr(q,q+.1,b,tp);fr(p-.1,q+.1,tp,tp+.1);if(b>0)fr(p-.15,q+.15,b-.08,b)}
 pc(s,a1,y0,y0+h)}
// 假窗（外牆裝飾）：深色玻璃＋窗框＋窗台；out=牆面朝向（+1/-1）
function fwin(c,y,f,ax,out,w,h,shut){const o=f+out*.03,t=.06;
 if(ax==='x'){bx(c,y,o,w,h,t,shut?'shutter':'dark',false);bx(c,y+h/2+.06,o+out*.04,w+.24,.12,.14,'frame',false);bx(c,y-h/2-.07,o+out*.08,w+.3,.1,.24,'trim',false);bx(c-w/2-.05,y,o+out*.04,.1,h,.12,'frame',false);bx(c+w/2+.05,y,o+out*.04,.1,h,.12,'frame',false);if(!shut)bx(c,y,o+out*.04,.06,h,.06,'frame',false)}
 else{bx(o,y,c,t,h,w,shut?'shutter':'dark',false);bx(o+out*.04,y+h/2+.06,c,.14,.12,w+.24,'frame',false);bx(o+out*.08,y-h/2-.07,c,.24,.1,w+.3,'trim',false);bx(o+out*.04,y,c-w/2-.05,.12,h,.1,'frame',false);bx(o+out*.04,y,c+w/2+.05,.12,h,.1,'frame',false);if(!shut)bx(o+out*.04,y,c,.06,h,.06,'frame',false)}}
// 實心建築（不可進入）：外牆＋屋頂女兒牆＋朝向場內的牆面整排假窗、一樓鐵捲門或門
function block(x0,z0,x1,z1,h,mk,faces,seed){bx((x0+x1)/2,h/2,(z0+z1)/2,x1-x0,h,z1-z0,mk);
 bx((x0+x1)/2,h+.4,z0+.15,x1-x0,.8,.3,'trim',false);bx((x0+x1)/2,h+.4,z1-.15,x1-x0,.8,.3,'trim',false);bx(x0+.15,h+.4,(z0+z1)/2,.3,.8,z1-z0,'trim',false);bx(x1-.15,h+.4,(z0+z1)/2,.3,.8,z1-z0,'trim',false);
 bx((x0+x1)/2,h+.02,(z0+z1)/2,x1-x0-.4,.04,z1-z0-.4,'roof',false);
 const fl2=Math.floor((h-1)/3.3);
 for(const fc of faces){const ax=fc==='n'||fc==='s'?'x':'z',f=fc==='n'?z0:fc==='s'?z1:fc==='w'?x0:x1,out=fc==='n'||fc==='w'?-1:1,a0=ax==='x'?x0:z0,a1=ax==='x'?x1:z1,L=a1-a0,n=Math.max(1,Math.floor((L-1.5)/3.4)),sp=L/n;
  // 樓層線
  for(let k=1;k<=fl2;k++){const y=k*3.3+.05;ax==='x'?bx((a0+a1)/2,y,f+out*.06,L,.14,.12,'trim',false):bx(f+out*.06,y,(a0+a1)/2,.12,.14,L,'trim',false)}
  for(let i=0;i<n;i++){const c=a0+sp*(i+.5),r=hsh(c*1.7+seed,f*.9+i);
   for(let k=1;k<=fl2;k++)if(r>.12||k>1)fwin(c,k*3.3+1.75,f,ax,out,1.25,1.55,hsh(c+k*3.1,seed+f)<.22);
   // 一樓：鐵捲門／門／窗
   if(r<.3)AR.dec.push(['shutter2',c,f,ax,out]);else if(r<.5)AR.dec.push(['shutter',c,f,ax,out]);else if(r<.62)AR.dec.push(['shutwin',c,f,ax,out,.7]);else if(r<.78){ax==='x'?bx(c,1.15,f+out*.04,1.1,2.3,.08,'door',false):bx(f+out*.04,1.15,c,.08,2.3,1.1,'door',false)}else fwin(c,1.6,f,ax,out,1.2,1.3)}
  // 牆腳
  ax==='x'?bx((a0+a1)/2,.25,f+out*.05,L,.5,.1,'trim',false):bx(f+out*.05,.25,(a0+a1)/2,.1,.5,L,'trim',false)}}
// 天花板燈（不發光源、只是亮面，省效能）
function lamps(x0,z0,x1,z1,y){for(let x=x0+3;x<x1-1.5;x+=4.5)for(let z=z0+3;z<z1-1.5;z+=4.5)bx(x,y-.02,z,1.4,.05,.28,'lamp',false)}
// 可進入建築：外殼（含門窗開口）＋室內地板＋天花板；回傳後可在內部加隔間
function shell(x0,z0,x1,z1,mk,ops,H,top){const t=.4;H=H||4.4;top=top||8;
 wall(x0,x1,z0+t/2,'x',H,t,mk,ops.n);wall(x0,x1,z1-t/2,'x',H,t,mk,ops.s);wall(z0+t,z1-t,x0+t/2,'z',H,t,mk,ops.w);wall(z0+t,z1-t,x1-t/2,'z',H,t,mk,ops.e);
 fl(x0+t,z0+t,x1-t,z1-t,'pavers',.02);bx((x0+x1)/2,H+.15,(z0+z1)/2,x1-x0-2*t,.3,z1-z0-2*t,'ceil');lamps(x0,z0,x1,z1,H);
 AR.indoor.push({x0:x0+t,x1:x1-t,z0:z0+t,z1:z1-t,iy:H})}

function buildArena(){amats();AR.dec=[];
 // ===== 地面 =====
 fl(-90,-60,90,60,'asph',0);
 fl(-16,-13,16,13,'cobble',.012);                         // 中央廣場石板
 for(const s of [-1,1]){fl(-50,s<0?-40:37.6,50,s<0?-37.6:40,'pavers',.03);       // 外圈人行道
  fl(-6,s<0?-28:13,6,s<0?-13:28,'cobble',.012);}           // 南北大道
 fl(-64,-40,-50,40,'pavers',.03);fl(50,-40,64,40,'pavers',.03);                 // 出生庭院
 // 路緣石、標線
 for(const s of [-1,1]){bx(0,.07,s*37.5,100,.14,.22,'curb',false);for(let x=-46;x<=46;x+=6)fl(x-1.4,s*32-.08,x+1.4,s*32+.08,'paint',.015);for(let x=-46;x<=-20;x+=6){fl(x-1.4,-.08,x+1.4,.08,'paint',.015);fl(-x-1.4,-.08,-x+1.4,.08,'paint',.015)}}
 // ===== 外圈高樓（圍住整張地圖）=====
 const OUT=[['n',-72,-34,10.5,'brick'],['n',-34,-6,13,'plaster'],['n',6,30,9.5,'rbrick'],['n',30,72,12,'cwall'],['s',-72,-30,12,'cwall'],['s',-30,-6,9.5,'rbrick'],['s',6,34,13,'plaster'],['s',34,72,10.5,'brick']];
 for(const [f,a,b,h,m] of OUT){const z0=f==='n'?-49:40,z1=f==='n'?-40:49;block(a,z0,b,z1,h,m,[f==='n'?'s':'n'],a*3.1)}
 block(-6,-49,6,-40,7,'cwall',['s'],7);block(-6,40,6,49,7,'cwall',['n'],8);
 block(-74,-40,-64,40,13,'brick',['e'],11);block(64,-40,74,40,13,'brick',['w'],12);
 // 北巷／南街中段的突出建築（擋住整條巷子的長視線）
 block(-6,-40,6,-34.5,5.2,'corr',['s','e','w'],21);block(-6,34.5,6,40,5.2,'corr',['n','e','w'],21);
 // ===== 街區（北排 z∈[-28,-13]、南排 z∈[13,28]）=====
 block(-50,-28,-29,-13,11,'brick',['n','s','e'],31);block(29,13,50,28,11,'brick',['n','s','w'],31);       // 西北／東南：實心
 block(-50,13,-29,28,12,'plaster',['n','s','e'],41);block(29,-28,50,-13,12,'plaster',['n','s','w'],41);    // 西南／東北：實心
 // 店舖（西北二／東南二）：前後門、側門、大窗，內有隔間
 const shop=(sg)=>{const T=(x,z)=>sg>0?[x,z]:[-x,-z];const [ax0,az0]=T(-23,-28),[ax1,az1]=T(-6,-13),x0=Math.min(ax0,ax1),x1=Math.max(ax0,ax1),z0=Math.min(az0,az1),z1=Math.max(az0,az1);
  const D=(c,w)=>[c,w||2.2,0,2.5],Wn=(c,w)=>[c,w||2.6,1,2.3];
  if(sg>0)shell(x0,z0,x1,z1,'rbrick',{n:[D(-15)],s:[D(-10.5),Wn(-18,3.2)],w:[Wn(-20.5,2.4)],e:[D(-20.5,2.4)]});
  else shell(x0,z0,x1,z1,'rbrick',{s:[D(15)],n:[D(10.5),Wn(18,3.2)],e:[Wn(20.5,2.4)],w:[D(20.5,2.4)]});
  // 上半部外牆（4.4～8 m）＋假窗
  const H=8,hz=(z0+z1)/2;bx((x0+x1)/2,(4.6+H)/2,hz,x1-x0,H-4.6,z1-z0,'rbrick');bx((x0+x1)/2,H+.4,z0+.15,x1-x0,.8,.3,'trim',false);bx((x0+x1)/2,H+.4,z1-.15,x1-x0,.8,.3,'trim',false);
  for(const c of [x0+3,x0+7.5,x0+12,x1-2.5]){fwin(c,6.3,z0,'x',-1,1.3,1.5);fwin(c,6.3,z1,'x',1,1.3,1.5)}for(const c of [z0+4,z1-4]){fwin(c,6.3,x0,'z',-1,1.3,1.5);fwin(c,6.3,x1,'z',1,1.3,1.5)}
  // 隔間：與門錯開，室內有櫃台
  const pz=sg>0?-20.5:20.5,pa=sg>0?[-22.6,-15]:[15,22.6];wall(pa[0],pa[1],pz,'x',4.4,.25,'plaster',[[sg>0?-19:19,1.6,0,2.4]]);
  const [cx,cz]=T(-11,-16.5);bx(cx,.55,cz,4,1.1,.8,'wood');const [sx2,sz2]=T(-21.8,-25);bx(sx2,1,sz2,.6,2,3,'shelf');const [sx3,sz3]=T(-8,-26.8);bx(sx3,1,sz3,3,2,.6,'shelf');
  AR.pp.push(['crate',...T(-19,-24),0],['crate',...T(-19.6,-23.2),1.2],['barrel',...T(-7.4,-14.4),0],['bag',...T(-12.6,-27),0])};
 AR.pp=[];shop(1);shop(-1);
 // 兩層樓車庫（東北二／西南二）：一樓大鐵捲門口、樓梯上二樓，二樓窗戶俯瞰廣場與大道
 const gar=(sg)=>{const T=(x,z)=>sg>0?[x,z]:[-x,-z];const [ax0,az0]=T(6,-28),[ax1,az1]=T(23,-13),x0=Math.min(ax0,ax1),x1=Math.max(ax0,ax1),z0=Math.min(az0,az1),z1=Math.max(az0,az1),t=.4,F=4.5,TOP=8.6;
  const ops=sg>0?{n:[[14.5,5,0,3.3]],w:[[-17,2.2,0,2.5]],s:[[19.5,2.2,0,2.5]],e:[]}:{s:[[-14.5,5,0,3.3]],e:[[17,2.2,0,2.5]],n:[[-19.5,2.2,0,2.5]],w:[]};
  wall(x0,x1,z0+t/2,'x',F,t,'cwall',ops.n);wall(x0,x1,z1-t/2,'x',F,t,'cwall',ops.s);wall(z0+t,z1-t,x0+t/2,'z',F,t,'cwall',ops.w);wall(z0+t,z1-t,x1-t/2,'z',F,t,'cwall',ops.e);
  fl(x0+t,z0+t,x1-t,z1-t,'pavers',.02);
  // 二樓地板（留樓梯口）＋樓梯：沿東牆（對稱側為西牆）往 +z（對稱側 -z）上升
  const N=15,[s0x,s0z]=T(20.6,-26.4),[s1x,s1z]=T(22.6,-17.4),sx0=Math.min(s0x,s1x),sx1=Math.max(s0x,s1x),hz0=Math.min(s0z,s1z),hz1=Math.max(s0z,s1z),L=(hz1-hz0)/N;
  for(let i=0;i<N;i++){const top=(i+1)*F/N,zc=sg>0?hz0+i*L+L/2:hz1-i*L-L/2;bx((sx0+sx1)/2,top/2,zc,sx1-sx0,top,L,i%2?'trim':'cwall')}
  const slab=(a0,a1,b0,b1)=>{if(a1-a0>.05&&b1-b0>.05){bx((a0+a1)/2,F-.15,(b0+b1)/2,a1-a0,.3,b1-b0,'ceil');fl(a0,b0,a1,b1,'pavers',F+.01)}};
  slab(x0+t,sx0,z0+t,z1-t);slab(sx1,x1-t,z0+t,z1-t);slab(sx0,sx1,z0+t,hz0);slab(sx0,sx1,hz1,z1-t);
  // 樓梯口欄杆
  const rx=sg>0?sx0:sx1;bx(rx,F+.55,(hz0+hz1)/2,.08,1.1,hz1-hz0,'frame');
  // 二樓外牆：窗戶（sill 1 m、上緣 2.3 m）
  const up=sg>0?{s:[[9,1.8,1,2.3],[13.5,1.8,1,2.3],[18,1.8,1,2.3]],w:[[-24.5,1.8,1,2.3],[-19,1.8,1,2.3]],n:[[10,1.8,1,2.3],[17,1.8,1,2.3]],e:[[-15,1.8,1,2.3]]}:{n:[[-9,1.8,1,2.3],[-13.5,1.8,1,2.3],[-18,1.8,1,2.3]],e:[[24.5,1.8,1,2.3],[19,1.8,1,2.3]],s:[[-10,1.8,1,2.3],[-17,1.8,1,2.3]],w:[[15,1.8,1,2.3]]};
  const UH=TOP-F;wall(x0,x1,z0+t/2,'x',UH,t,'cwall',up.n,F);wall(x0,x1,z1-t/2,'x',UH,t,'cwall',up.s,F);wall(z0+t,z1-t,x0+t/2,'z',UH,t,'cwall',up.w,F);wall(z0+t,z1-t,x1-t/2,'z',UH,t,'cwall',up.e,F);
  bx((x0+x1)/2,TOP+.15,(z0+z1)/2,x1-x0,.3,z1-z0,'ceil');lamps(x0,z0,x1,z1,TOP);lamps(x0,z0,sx0,z1,F-.3);bx((x0+x1)/2,TOP+.6,z0+.15,x1-x0,.6,.3,'trim',false);bx((x0+x1)/2,TOP+.6,z1-.15,x1-x0,.6,.3,'trim',false);
  // 二樓掩體：沙發大小的箱子、桌子
  const [d1x,d1z]=T(10,-15.6);bx(d1x,F+.45,d1z,2.2,.9,.8,'wood');const [d2x,d2z]=T(15,-22);bx(d2x,F+.45,d2z,1,.9,2,'wood');
  // 一樓：車輛與工具架
  AR.pp.push(['car',...T(11,-21),sg>0?0:Math.PI],['tyre',...T(8,-26.5),0],['tyre',...T(8.7,-26.2),0,.17],['stove',...T(19.5,-15),0]);
  const [r1x,r1z]=T(17.2,-27.1);bx(r1x,1,r1z,3,2,.6,'shelf');
  AR.indoor.push({x0:x0+t,x1:x1-t,z0:z0+t,z1:z1-t,iy:TOP})};
 gar(1);gar(-1);
 // ===== 出生庭院（A 在西、B 在東）=====
 for(const s of [-1,1]){const X=x=>s*x;
  // 庭院出口：中路收窄到 14 m；擋視線的警衛室
  bx(X(-50),3,-10.5,1,6,5,'cwall');bx(X(-50),3,10.5,1,6,5,'cwall');
  block(Math.min(X(-58),X(-53)),-5,Math.max(X(-58),X(-53)),5,3.6,'cwall',[s<0?'e':'w','n','s'],51);
  bx(X(-54.5),.5,-9,3,1,1,'trim');bx(X(-54.5),.5,9,3,1,1,'trim');
  AR.pp.push(['barrier',X(-52),-22,Math.PI/2],['barrier',X(-52),22,Math.PI/2],['crate',X(-62),-30,.3],['crate',X(-62.3),-29.2,0,1,.35],['barrel',X(-62.5),31,0],['barrel',X(-61.9),31.6,0],['ubox',X(-63.6),-16,s<0?Math.PI/2:-Math.PI/2],['lamp',X(-60),-37,0],['lamp',X(-60),37,Math.PI]);
 }
 // ===== 中央廣場 =====
 bx(0,.3,0,7,.6,7,'cwall');bx(0,.9,0,5.6,.6,5.6,'trim');bx(0,3,0,1.8,4.2,1.8,'cwall');bx(0,5.4,0,2.4,.5,2.4,'trim');   // 紀念碑
 for(const s of [-1,1]){const P=(x,z)=>[s*x,s*z];
  // 攤位（頂棚＋櫃台）
  {const [x,z]=P(-10,-7.5);bx(x,.55,z,3.2,1.1,1.6,'wood');bx(x,2.6,z,3.8,.12,2.4,'corr',false);for(const [dx,dz] of [[-1.7,-1],[1.7,-1],[-1.7,1],[1.7,1]])bx(x+dx,1.3,z+dz,.1,2.6,.1,'frame',false)}
  {const [x,z]=P(9,-7);bx(x,.55,z,4,1.1,.6,'cwall')}                                                            // 花台矮牆
  {const [x,z]=P(-13.5,6);bx(x,.55,z,.6,1.1,4,'cwall')}
  // 中路街道：車、路障、垃圾桶
  AR.pp.push(['car',...P(-38,-8.5),Math.PI/2],['car',...P(-26,8.2),Math.PI/2+.08],['barrier',...P(-44,2.5),0],['barrier',...P(-43.2,1.2),.4],['barrier',...P(-20,-2),Math.PI/2],
   ['trash',...P(-31,-12.2),0],['trash',...P(-30.1,-12.2),0],['bag',...P(-32,-11.8),0],['hydrant',...P(-35,12.5),Math.PI],['lamp',...P(-18,-12.4),0],['lamp',...P(-40,12.6),Math.PI],['lamp',...P(-8,12.6),Math.PI],
   ['crate',...P(-15.5,10),0],['crate',...P(-15.5,10.9),.2],['crate',...P(-15.3,10.4),0,1,.35],['cement',...P(-10,9),.3],['cement',...P(-10.2,9.2),1.1,1,.18]);
  // 北巷（對稱側＝南街）：車、路障、木箱堆、垃圾、冷氣
  AR.pp.push(['car',...P(-36,-31),Math.PI/2],['barrier',...P(-16,-36.6),0],['barrier',...P(-14.4,-36.6),0],['barrier',...P(-22,-29.4),0],['trash',...P(-44.5,-38.6),0],['trash',...P(-43.6,-38.6),0],['bag',...P(-42.8,-38.3),.5],['bag',...P(-45.3,-38.2),1],
   ['crate',...P(20,-37.6),0],['crate',...P(20.9,-37.6),.1],['crate',...P(20.4,-37.6),0,1,.35],['stove',...P(26,-38.4),0],['tyre',...P(-28,-38.8),0],['lamp',...P(-30,-38.6),0],['lamp',...P(12,-38.6),0],['lamp',...P(40,-38.6),0],['hydrant',...P(8,-29.2),0],
   ['ubox',...P(-48,-37.8),0],['ubox',...P(34,-37.8),0]);
  // 大垃圾箱（鐵皮）
  {const [x,z]=P(25,-30.5);bx(x,.75,z,2.6,1.5,1.4,'corr');bx(x,1.55,z,2.7,.1,1.5,'frame',false)}
  {const [x,z]=P(-3.2,-24);bx(x,.6,z,1.2,1.2,1.2,'wood')}{const [x,z]=P(3.4,-17);bx(x,.45,z,1.6,.9,.8,'cwall')}
  {const [x,z]=P(-26,-20);bx(x,.6,z,1.8,1.2,.8,'cwall')}{const [x,z]=P(26,-21);AR.pp.push(['barrier',x,z,Math.PI/2])}
 }
 // 牆上裝飾：冷氣、照明、消防梯
 for(const s of [-1,1]){const P=(x,z)=>[s*x,s*z];
  AR.dec.push(['aircon',...P(-40,-28),'x',s<0?-1:1,2.6],['aircon',...P(-33,-13),'x',s<0?1:-1,3.1],['aircon',...P(40,-13),'x',s<0?1:-1,2.4],['slight',...P(-46,-28),'x',s<0?-1:1,3.4],['slight',...P(-12,-13),'x',s<0?1:-1,3.6],
   ['fesc',...P(-42,-40),'x',s<0?1:-1,1.4],['fesc',...P(20,-40),'x',s<0?1:-1,1.4],['aircon',...P(-20,-40),'x',s<0?1:-1,3],['aircon',...P(48,-40),'x',s<0?1:-1,6.5]);
 }
 // 地圖外的阻擋（不可見）：防止走出去
 AR.aabbs.push({x0:-90,x1:-64,z0:-60,z1:60,y0:0,y1:30},{x0:64,x1:90,z0:-60,z1:60,y0:0,y1:30},{x0:-90,x1:90,z0:-60,z1:-40,y0:0,y1:30},{x0:-90,x1:90,z0:40,z1:60,y0:0,y1:30});
 // ===== 合併網格 =====
 const g=AR.g=new THREE.Group();g.name='tdmArena';
 for(const k in BG){for(const geo of chunkMerge(BG[k],48)){const m=new THREE.Mesh(geo,AM[k]);m.castShadow=!(k==='asph'||k==='cobble'||k==='pavers'||k==='paint'||k==='dark'||k==='lamp');m.receiveShadow=true;if(k==='paint')m.renderOrder=1;
  m.userData.fs=geo.boundingSphere;g.add(m);AR.walls.push(m)}delete BG[k]}
 // 導航格：場外與實心障礙都不能走
 const blk=new Uint8Array(GN*GN);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=i-GO+.5,z=j-GO+.5;if(x<-63.4||x>63.4||z<-39.4||z>39.4)blk[j*GN+i]=1}
 for(const b of AR.aabbs){if((b.y0||0)>=1.5)continue;const i0=Math.max(0,Math.ceil(b.x0-.5+GO-.5)),i1=Math.min(GN-1,Math.floor(b.x1+.5+GO-.5)),j0=Math.max(0,Math.ceil(b.z0-.5+GO-.5)),j1=Math.min(GN-1,Math.floor(b.z1+.5+GO-.5));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)blk[j*GN+i]=1}
 AR.blk=blk;loadArenaProps()}
// 3D 道具（Poly Haven CC0）：同款合併成 InstancedMesh；可擋子彈的加隱形碰撞盒
const PSZ={car:[1.8,1.4,4.4],trash:[.8,.9,.56],hydrant:[.3,.8,.3],crate:[.82,.35,.41],barrel:[.56,.88,.56],stove:[.6,.86,.6],barrier:[1.55,.83,.64],tyre:[.6,.6,.17],bag:[.5,.55,.45],ubox:[.52,1.12,.43],cement:[.46,.18,.7],lamp:[.18,3.9,.18]};
function loadArenaProps(){const Q={},col=[],M4=new THREE.Matrix4(),Qt=new THREE.Quaternion(),E=new THREE.Euler(),Pv=new THREE.Vector3(),Sv=new THREE.Vector3();
 for(const [n,x,z,ry,sc,y] of AR.pp){(Q[n]||(Q[n]=[])).push([x,y||0,z,ry||0,sc||1]);const s=PSZ[n];if(s){const sz=s,k=sc||1,c=Math.abs(Math.cos(ry||0)),si=Math.abs(Math.sin(ry||0)),hx=(sz[0]*c+sz[2]*si)/2*k,hz=(sz[0]*si+sz[2]*c)/2*k;
   if(n==='bag'||n==='cement'||n==='tyre')continue;const y0=y||0,b={x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz,y0,y1:y0+sz[1]*k};AR.aabbs.push(b);col.push(b)}}
 // 牆面裝飾（貼牆）
 for(const d of AR.dec){const [n,c,f,ax,out,y]=d;const yy=y!==undefined?y:0,pos=ax==='x'?[c,f+out*.02]:[f+out*.02,c],ry=ax==='x'?(out>0?0:Math.PI):(out>0?Math.PI/2:-Math.PI/2);(Q[n]||(Q[n]=[])).push([pos[0],yy,pos[1],ry,1])}
 // 隱形碰撞盒（子彈、視線）
 if(col.length){const gs=col.map(b=>{const g=new THREE.BoxGeometry(b.x1-b.x0,b.y1-b.y0,b.z1-b.z0);g.translate((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2);return g});for(const geo of chunkMerge(gs,48)){const m=new THREE.Mesh(geo,COLMAT);m.visible=false;AR.g.add(m);AR.walls.push(m)}}
 // 導航格補上道具
 for(const b of col){const i0=Math.max(0,Math.ceil(b.x0-.5+GO-.5)),i1=Math.min(GN-1,Math.floor(b.x1+.5+GO-.5)),j0=Math.max(0,Math.ceil(b.z0-.5+GO-.5)),j1=Math.min(GN-1,Math.floor(b.z1+.5+GO-.5));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)AR.blk[j*GN+i]=1}
 const L=new THREE.GLTFLoader();let left=Object.keys(Q).length;
 Object.keys(Q).forEach(n=>{const list=Q[n];L.load('art/m5/'+n+'.glb',g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.clone();
   for(const k in geo.attributes){const a=geo.attributes[k];if(!(a.array instanceof Float32Array)){const il=a.isInterleavedBufferAttribute,A=il?a.data.array:a.array,st=il?a.data.stride:a.itemSize,of=il?a.offset:0,dv=!a.normalized?1:A instanceof Int8Array?127:A instanceof Uint8Array?255:A instanceof Int16Array?32767:A instanceof Uint16Array?65535:1,f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++){const v=A[i*st+of+j]/dv;f[i*a.itemSize+j]=a.normalized?Math.max(-1,v):v}geo.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}}
   geo.applyMatrix4(o.matrixWorld);geo.computeBoundingSphere();const m=o.material;m.envMapIntensity=.8;if(m.map)m.map.anisotropy=ANI;
   const im=new THREE.InstancedMesh(geo,m,list.length);const bs=new THREE.Box3();list.forEach(([x,y,z,ry,sc],i)=>{E.set(0,ry,0);Qt.setFromEuler(E);Pv.set(x,y,z);Sv.set(sc,sc,sc);M4.compose(Pv,Qt,Sv);im.setMatrixAt(i,M4);bs.expandByPoint(Pv)});
   const sp=new THREE.Sphere();bs.getBoundingSphere(sp);sp.radius+=geo.boundingSphere.radius+geo.boundingSphere.center.length();geo.boundingSphere=sp;im.frustumCulled=true;im.castShadow=n!=='slight';im.receiveShadow=true;AR.g.add(im)});
   if(--left===0)propsDone()},undefined,e=>{console.warn('tdm prop',n,e);if(--left===0)propsDone()})})}
function propsDone(){AR.props=1;if(TDM.on){try{if(window.BK&&BK.on){BK.bake()}if(window.BK)BK.apply(AR.g,0)}catch(e){}}}
