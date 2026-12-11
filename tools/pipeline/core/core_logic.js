// ---------- 核心區（M7）：8 名傭兵守衛 → 最後倒下的傭兵身上有門禁卡 → 刷卡開金庫門 → 3 個保險箱 ----------
ZONES.push(['核心區',COREC.x,COREC.z]);REGIONS.splice(REGIONS.length-1,0,{n:'核心區',e:'THE CORE',x0:82,x1:170,z0:-346,z1:-254});FOGT['核心區']=[0xb0aca0,1.05];
const CORE={open:0,openT:0,mercs:[],dropped:0,seen:0,callT:0,beat:0,leaves:[],led:null,bea:null};
(function(){const z=COREC.bz1,steel=new THREE.MeshStandardMaterial({map:TX.metal,normalMap:NM.metal,color:lin(0x55595e),roughness:.4,metalness:.85,envMapIntensity:1.1}),
  rib=new THREE.MeshStandardMaterial({color:lin(0x2a2c2f),roughness:.5,metalness:.8});
 for(const s of [-1,1]){const g=new THREE.Group();g.position.set(126+s*.65,0,z);
  const m=new THREE.Mesh(G,steel);m.scale.set(1.3,3.2,.24);m.position.y=1.6;m.castShadow=m.receiveShadow=true;g.add(m);
  for(let k=0;k<5;k++){const r=new THREE.Mesh(G,rib);r.scale.set(1.18,.08,.3);r.position.y=.35+k*.62;g.add(r)}
  const st=new THREE.Mesh(G,MAT.stripe);st.scale.set(.07,3.2,.27);st.position.set(-s*.615,1.6,0);g.add(st);
  scene.add(g);g.userData.s=s;CORE.leaves.push(g);m.userData.coreDoor=1;walls.push(m);g.userData.col=m}
 // 讀卡機（門右側外牆）
 const rd=new THREE.Mesh(G,rib);rd.scale.set(.26,.4,.08);rd.position.set(128.25,1.35,z+.36);scene.add(rd);
 CORE.led=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xff3a2a}));CORE.led.scale.set(.16,.05,.02);CORE.led.position.set(128.25,1.48,z+.41);scene.add(CORE.led);
 const pad=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0x1a2a30}));pad.scale.set(.18,.16,.02);pad.position.set(128.25,1.3,z+.41);scene.add(pad);
 // 門上警示燈
 CORE.bea=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.2,12),new THREE.MeshBasicMaterial({color:0xff3a2a}));CORE.bea.position.set(126,3.95,z+.5);scene.add(CORE.bea);
 // 燈箱招牌（門外）＋ 牆上標誌（室內）：畫在 canvas 上
 const sign=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
 const t1=sign(1024,256,(x,w,h)=>{x.fillStyle='#16181a';x.fillRect(0,0,w,h);x.strokeStyle='#8a7444';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);
   for(let i=-h;i<w;i+=40){x.fillStyle='rgba(255,255,255,.025)';x.fillRect(i,0,14,h)}
   x.fillStyle='#ffb35a';x.font='bold 112px "Saira Stencil One","Share Tech Mono",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('核心金庫',w/2-150,h/2-10);
   x.font='bold 64px "Share Tech Mono",monospace';x.fillStyle='#d8c59a';x.fillText('CORE',w/2+300,h/2-34);x.font='28px "Share Tech Mono",monospace';x.fillText('AUTHORIZED ONLY',w/2+300,h/2+28);
   x.fillStyle='#c22a20';x.fillRect(30,h-46,w-60,10)});
 const s1=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:t1,color:0xbbbbbb}));s1.position.set(126,4.05,z+.64);scene.add(s1);
 const t2=sign(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.translate(w/2,h/2-30);x.strokeStyle='#c9a14a';x.lineWidth=14;x.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;x.lineTo(Math.cos(a)*170,Math.sin(a)*170)}x.closePath();x.stroke();
   x.lineWidth=5;x.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;x.lineTo(Math.cos(a)*140,Math.sin(a)*140)}x.closePath();x.stroke();
   x.fillStyle='#c9a14a';x.beginPath();x.arc(0,0,46,0,6.283);x.fill();x.fillStyle='#16181a';x.beginPath();x.arc(0,0,24,0,6.283);x.fill();
   for(let i=0;i<3;i++){const a=i*2.094-1.571;x.save();x.rotate(a);x.fillStyle='#c9a14a';x.fillRect(56,-9,70,18);x.restore()}
   x.font='bold 64px "Share Tech Mono",monospace';x.textAlign='center';x.fillStyle='#c9a14a';x.fillText('C O R E',0,250)});
 const s2=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.8),new THREE.MeshBasicMaterial({map:t2,transparent:true,depthWrite:false,color:0xd0c0a0}));s2.position.set(126,2.75,COREC.bz0+.37);scene.add(s2);
 for(const x of [121.5,126,130.5])for(const zz of [-304,-299])GLOWS.push([x,COREC.H-.2,zz]);
 // 室內燈：只在玩家靠近時開（固定 1 盞，不投影）
 CORE.light=new THREE.PointLight(lin(0xffe0b0),0,20,1.6);CORE.light.position.set(126,4.3,-303.5);scene.add(CORE.light)})();
function coreHasCard(){for(const g of [P.bag,P.safe])if(g&&g.items)for(const it of g.items)if(it.k==='kcard')return {g,it};return null}
function coreNearDoor(){return !CORE.open&&!P.dead&&P.y<1&&Math.abs(P.pos.x-126)<2.3&&P.pos.z>COREC.bz1&&P.pos.z<COREC.bz1+2.8}
function coreDoorNear(){if(!coreNearDoor())return null;return coreHasCard()?'F 刷門禁卡開啟核心金庫':'核心金庫：需要門禁卡'}
function coreDoorUse(){if(!coreNearDoor()||busy())return false;const h=coreHasCard();
 if(!h){toast('需要「核心區門禁卡」：最後倒下的傭兵身上有卡');try{sfx.empty()}catch(_){}return true}
 h.g.items.splice(h.g.items.indexOf(h.it),1);CORE.open=1;CORE.openT=0;CORE.led.material.color.setHex(0x41ff7a);CORE.bea.material.color.setHex(0x41ff7a);toast('門禁卡驗證通過，金庫門開啟');
 try{sfx.click(2400);setTimeout(()=>sfx.click(3000),120);if(AC){const o=outNode(.55),t=AC.currentTime;nz(o,t+.2,'lowpass',180,1,2.2,1);osc(o,t+.2,'sawtooth',55,42,2.2,.25)}}catch(_){}
 if(typeof renderInv==='function'&&invOpen)renderInv();return true}
function coreReset(){CORE.open=0;CORE.openT=0;CORE.leaves.forEach(g=>{g.position.x=126+g.userData.s*.65;if(!walls.includes(g.userData.col))walls.push(g.userData.col)});
 if(!aabbs.includes(COREC.doorBB))aabbs.push(COREC.doorBB);CORE.led.material.color.setHex(0xff3a2a);CORE.bea.material.color.setHex(0xff3a2a)}
function coreSpawn(){coreReset();CORE.mercs.length=0;CORE.dropped=0;CORE.seen=0;CORE.callT=0;
 COREC.posts.forEach(([x,z])=>{const f=Math.atan2(x-COREC.x,z-COREC.z);spawnEnemy(x,z,{zone:'off',elite:true,face:f});const e=EN[EN.length-1];if(!e)return;
  e.core=1;e.name='核心傭兵';e.hp=e.hp0=260;CORE.mercs.push(e)})}
// 傭兵倒下：最後一名的屍體裡放門禁卡（玩家擊殺與 AI 玩家擊殺兩條路都會呼叫）
function coreDrop(e,g){if(!e||!e.core)return;const left=CORE.mercs.filter(m=>!m.dead).length;const near=Math.hypot(P.pos.x-COREC.x,P.pos.z-COREC.z)<160;
 if(left>0){if(near)toast(`核心傭兵剩 ${left} 名`);return}
 if(CORE.dropped)return;CORE.dropped=1;const it=mkIt('kcard');if(!autoPlace(g,it)){g.h+=2;autoPlace(g,it)}e.kc=1;
 if(near){toast('最後一名傭兵倒下：門禁卡在他的屍體上');setWP({x:e.g.position.x,z:e.g.position.z,name:'門禁卡'})}}
function coreTick(dt){if(!CORE.leaves.length)return;
 if(CORE.open===1){CORE.openT+=dt;const k=Math.min(1,CORE.openT/2.4),e=k*k*(3-2*k);CORE.leaves.forEach(g=>g.position.x=126+g.userData.s*(.65+e*1.3));
  if(k>.45&&aabbs.includes(COREC.doorBB)){aabbs.splice(aabbs.indexOf(COREC.doorBB),1);CORE.leaves.forEach(g=>{const i=walls.indexOf(g.userData.col);if(i>=0)walls.splice(i,1)});rebuildTargets()}
  if(k>=1)CORE.open=2}
 CORE.beat+=dt;if(!CORE.open)CORE.bea.material.color.setHex(Math.sin(CORE.beat*5)>0?0xff3a2a:0x3a0a08);
 const d=Math.hypot(P.pos.x-COREC.x,P.pos.z-COREC.z);
 CORE.light.intensity=d<30?(CORE.open?2.6:1.2):0;
 if(!CORE.seen&&d<62&&running){CORE.seen=1;const n=CORE.mercs.filter(m=>!m.dead).length;toast(n?`進入核心區：${n} 名傭兵守衛金庫，最後倒下的傭兵身上有門禁卡`:'進入核心區')}
 // 協同防守：有一名傭兵交戰，最近的 3 名同伴過來支援
 CORE.callT-=dt;if(CORE.callT<=0){CORE.callT=1.5;const fight=CORE.mercs.find(m=>!m.dead&&(m.st==='combat'||m.st==='chase')&&m.lastSeen);
  if(fight){CORE.mercs.filter(m=>!m.dead&&m!==fight&&(m.st==='patrol'||m.st==='search')).map(m=>[m,Math.hypot(m.g.position.x-fight.g.position.x,m.g.position.z-fight.g.position.z)]).sort((a,b)=>a[1]-b[1]).slice(0,3).forEach(([m])=>{
   m.st='alert';m.lookT=0;m.srch=null;m.sus=Math.max(m.sus||0,.8);m.lastSeen={x:fight.lastSeen.x+rnd(-4,4),z:fight.lastSeen.z+rnd(-4,4)}})}}}
