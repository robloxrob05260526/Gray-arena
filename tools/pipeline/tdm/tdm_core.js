// ---------- 對戰規則 ----------
TDM.MATCH=MATCH;TDM.REG={n:'舊城後巷',e:'OLD TOWN BACKSTREETS',x0:-1e4,x1:1e4,z0:-1e4,z1:1e4};
TDM.tier=(()=>{try{const v=+localStorage.getItem('hq_tt');return v>=0&&v<=2?v:0}catch(e){return 0}})();
TDM.setTier=k=>{TDM.tier=clamp(k|0,0,2);try{localStorage.setItem('hq_tt',TDM.tier)}catch(e){}};
// 出生點：A 隊在西側庭院、B 隊在東側（點對稱）
const SPA=[[-61,0],[-61,-8],[-61,8],[-58,-15],[-58,15]];
TDM.spawn=(team,idx)=>{const p=SPA[idx%5],s=team===0?1:-1;return [p[0]*s,p[1]*s]};
TDM.yaw=team=>team===0?-Math.PI/2:Math.PI/2;
// AI 路線：0、3 走北巷，1、4 走中路，2 走南街（B 隊用點對稱的同一條路線）
const LANES=[[[-56,-20],[-46,-33],[-30,-33],[-12,-31],[0,-31],[12,-31],[30,-33],[46,-33],[56,-20],[58,0]],
 [[-46,0],[-30,-4],[-19,4],[-8,-9],[8,9],[19,-4],[30,4],[46,0],[58,0]],
 [[-56,20],[-46,33],[-30,33],[-12,31],[0,31],[12,31],[30,33],[46,33],[56,20],[58,0]],
 [[-48,-4],[-26,-10],[-26,-24],[-26,-33],[-3,-22],[3,-8],[18,-8],[26,-20],[44,-6],[58,0]],
 [[-48,4],[-26,10],[-26,24],[-26,33],[3,22],[-3,8],[-18,8],[-26,20],[0,31],[44,6],[58,0]]];
TDM.lanePath=(team,slot)=>{const L=LANES[slot%5],s=team===0?1:-1,j=()=>(Math.random()-.5)*3;return L.map(([x,z])=>({x:x*s+j(),z:z*s+j()}))};
// AI 玩家裝備：依段位（與標準模式相同的算法），不因門檻變強
TDM.botGear=(sk,ri)=>{const cap=RKCAP[Math.min(ri,7)],m=.9+ri*.62+((sk||.7)-.7)*1.6,roll=(s,lo)=>Math.round(clamp(m+(Math.random()*2-1)*s,lo,Math.min(6,cap)));return {al:roll(1.3,0),hl:roll(1.5,0),am:roll(1,1),md:Math.random()<.5?'ifak':'band'}};
TDM.applyGear=(e,g)=>{if(!g)return;e.al=g.al|0;e.hl=g.hl|0;e.amL=Math.max(1,g.am|0);e.apMax=e.al?DEF['a'+e.al].dur:0;e.ap=e.apMax;e.hdMax=e.hl?DEF['h'+e.hl].dur:0;e.hd=e.hdMax;if(e.bot&&e.bot.W)e.cal=GUNCAL[e.bot.W.k]||e.cal};
// ---------- 大廳：門檻 ----------
TDM.loadout=()=>{try{return eqValue()}catch(e){return 0}};
// ---------- 5v5 排位：和撤離共用同一個段位（S.rk），5v5 只另外記勝敗場數 ----------
function wl(){if(!S.tdmWL)S.tdmWL={w:0,l:0,d:0};if(S.rk5){S.tdmWL.w=S.tdmWL.w||S.rk5.w|0;S.tdmWL.l=S.tdmWL.l||S.rk5.l|0;S.tdmWL.d=S.tdmWL.d||S.rk5.d|0;delete S.rk5}return S.tdmWL}
function rk5Delta(res,k,alive){const i=rkIdx(S.rk.p),kk=Math.min(k|0,6);if(res==='win')return Math.round(28+kk*5+(alive?6:0)-i*1.5);if(res==='lose')return Math.round(kk*4-20-i*4);return Math.round(kk*3-3)}
function rk5Apply(res,d){const w=wl();if(res==='win')w.w++;else if(res==='lose')w.l++;else w.d++;return rkApply(d)}
TDM.rkHTML=()=>{const p=S.rk.p,w=wl(),i=rkIdx(p),R0=RANKS[i],nx=RANKS[i+1],pc=nx?Math.round((p-R0.p)/(nx.p-R0.p)*100):100,ls=S.rk.last;
 return `<div class="tdmRk"><span>段位</span><b style="color:${R0.c}">${R0.n}</b><em>${fmt(p)} 分${nx?'・下一段 '+fmt(nx.p):''}</em><i>5v5 ${w.w|0} 勝 ${w.l|0} 敗${w.d?' '+w.d+' 平':''}${ls?`・上場 ${ls>0?'+':''}${ls}`:''}</i><u style="--p:${pc}%"></u></div>`};
TDM.tierHTML=dis=>{const v=TDM.loadout();return TDM.rkHTML()+`<div class="tdmT">${TIERS.map((t,i)=>{const ok=v>=t.min;return `<button data-a="tier" data-id="${i}" class="${TDM.tier===i?'on':''}${ok?'':' lock'}" ${dis?'disabled':''} style="--tc:${t.c}"><b>${t.n}</b><small>${t.min?'配置 ≥ ¥'+fmt(t.min):'不限配置'}</small></button>`}).join('')}</div>
 <div class="tdmV">目前配置總價值 <b style="color:${v>=TIERS[TDM.tier].min?'#9fdc8a':'#ff8a6a'}">¥${fmt(v)}</b>（身上武器、防具、背包與背包內物品）</div>`};
TDM.pubVal=(PARTY,db,AU)=>{try{if(!PARTY||!PARTY.lid)return;const v=TDM.loadout();if(TDM._pv===v&&TDM._pl===PARTY.lid)return;TDM._pv=v;TDM._pl=PARTY.lid;db.patch('rooms/p_'+PARTY.lid+'/v',{[AU.uid]:v}).catch(()=>{})}catch(e){}};
TDM.canEnter=(PARTY,AU)=>{const t=TIERS[TDM.tier],v=TDM.loadout();if(v<t.min){htoast(`${t.n}場需要配置總價值 ¥${fmt(t.min)} 以上（你目前 ¥${fmt(v)}）：到交易行買裝、到配裝穿上`);return false}
 if(PARTY&&PARTY.m){const vs=PARTY.v||{};for(const u in PARTY.m){if(u===AU.uid)continue;const x=vs[u];if(typeof x==='number'&&x<t.min){htoast(`隊友 ${PARTY.m[u]} 的配置只有 ¥${fmt(x)}，未達${t.n}場門檻`);return false}}}return true};
TDM.prebuild=()=>{if(!AR.g)try{buildArena()}catch(e){console.warn('tdm build',e)}};

// ---------- 換地圖：大世界整個收進隱藏群組，換上 5v5 地圖的碰撞／導航／視線 ----------
const W={g:new THREE.Group(),list:[],on:false};W.g.name='tdmWorldOff';W.g.visible=false;
function keep(o){if(o===cam||o===W.g||o===AR.g||o.isLight||o.isPoints||o===sky||o.name==='skyline')return true;if(window.MTN&&MTN.includes(o))return true;
 if(o.isSprite)return PART.some(p=>p.s===o)||BFX.includes(o)||BFXP.a.includes(o)||BFXP.n.includes(o);
 return DEC.includes(o)||TRC.some(t=>t.m===o)}
function swapIn(){if(W.on)return;W.on=true;
 W.list=scene.children.filter(o=>!keep(o));W.list.forEach(o=>{scene.remove(o);W.g.add(o)});scene.add(W.g);scene.add(AR.g);
 W.walls=walls.splice(0,walls.length,...AR.walls);W.aabbs=aabbs.splice(0,aabbs.length,...AR.aabbs);W.indoor=INDOOR.splice(0,INDOOR.length,...AR.indoor);
 W.blk=blocked.slice();blocked.set(AR.blk);W.glows=GLOWS.splice(0);W.ex=EX.splice(0);
 W.cr=[];for(let i=0;i<fixedCrates&&i<crates.length;i++){const c=crates[i];W.cr.push([c.x,c.z]);c.x+=1e5;c.z+=1e5}
 W.los=Object.assign({},LOSG);if(AR.los)Object.assign(LOSG,AR.los);else{LOSG.built=false;LOSG.dynN=-1}
 if(window.RN&&RN.navGet){W.cg=RN.navGet();RN.navSet(AR.cg||null)}
 try{if(typeof INT!=='undefined')INT.n=-1;indoorPick()}catch(e){}
 if(window.foliageCull)foliageCull.dirty=1;mapIn();rebuildTargets()}
function swapOut(){if(!W.on)return;W.on=false;
 if(LOSG.built&&!AR.los)AR.los=Object.assign({},LOSG);if(window.RN&&RN.navGet){const c=RN.navGet();if(c)AR.cg=c;RN.navSet(W.cg||null)}
 walls.splice(0,walls.length,...W.walls);aabbs.splice(0,aabbs.length,...W.aabbs);INDOOR.splice(0,INDOOR.length,...W.indoor);blocked.set(W.blk);W.blk=null;
 GLOWS.push(...W.glows);EX.push(...W.ex);Object.assign(LOSG,W.los);crates.splice(fixedCrates);W.cr.forEach((p,i)=>{crates[i].x=p[0];crates[i].z=p[1]});
 scene.remove(AR.g);W.list.forEach(o=>{W.g.remove(o);scene.add(o)});scene.remove(W.g);W.list=[];
 try{if(typeof INT!=='undefined')INT.n=-1}catch(e){}if(window.foliageCull)foliageCull.dirty=1;mapOut();rebuildTargets();
 // 大世界的烘焙光照換回來（在結算畫面時做，看不到卡頓）
 try{if(window.BK&&BK.on)BK.bake()}catch(e){console.warn(e)}}
TDM.swapIn=swapIn;TDM.swapOut=swapOut;
// 小地圖：只覆蓋地圖中央 ±130 m，原圖先備份
const MB={r:130,bak:null};
function mapIn(){const c=mapBase.getContext('2d'),x0=MX(-MB.r),w=MB.r*2*MKp;MB.bak=document.createElement('canvas');MB.bak.width=MB.bak.height=w;MB.bak.getContext('2d').drawImage(mapBase,x0,x0,w,w,0,0,w,w);
 const R=(a,b,cc,d,f)=>{c.fillStyle=f;c.fillRect(MX(a),MX(b),(cc-a)*MKp,(d-b)*MKp)};
 R(-MB.r,-MB.r,MB.r,MB.r,'#1d1f1b');R(-64,-40,64,40,'#4a4b46');R(-64,-40,-50,40,'#5b5850');R(50,-40,64,40,'#5b5850');R(-16,-13,16,13,'#67635a');R(-6,-28,6,-13,'#605d55');R(-6,13,6,28,'#605d55');R(-50,-40,50,-37.6,'#56534c');R(-50,37.6,50,40,'#56534c');
 for(const b of AR.aabbs){if((b.y0||0)>=1.5||b.y1-(b.y0||0)<.5||b.x1-b.x0>60)continue;const tall=b.y1>3;R(b.x0,b.z0,b.x1,b.z1,tall?'#b9b7aa':'#8d8b80')}
 for(const b of AR.indoor)R(b.x0,b.z0,b.x1,b.z1,'#7d6450');
 for(const b of AR.aabbs){if((b.y0||0)>=1.5||b.x1-b.x0>60||b.y1<3)continue;if(AR.indoor.some(q=>b.x0>=q.x0-.5&&b.x1<=q.x1+.5&&b.z0>=q.z0-.5&&b.z1<=q.z1+.5))R(b.x0,b.z0,b.x1,b.z1,'#cfcdbf')}
 R(-64,-40.5,64,-40,'#0000');
 c.fillStyle='#57d38c66';c.fillRect(MX(-64),MX(-40),14*MKp,80*MKp);c.fillStyle='#ff5a4d55';c.fillRect(MX(50),MX(-40),14*MKp,80*MKp)}
function mapOut(){if(!MB.bak)return;const c=mapBase.getContext('2d'),x0=MX(-MB.r),w=MB.r*2*MKp;c.clearRect(x0,x0,w,w);c.drawImage(MB.bak,x0,x0);MB.bak=null}

// ---------- 屍體：身上真正的裝備 ----------
const nid=()=>uid++;
function bodyGrid(items){let h=5;const tryFill=hh=>{const g=gridNew(7,hh);for(const it of items){if(!autoPlace(g,it))return null}return g};let g=null;while(!(g=tryFill(h))&&h<16)h++;
 if(!g){g=gridNew(7,16);items.forEach(it=>autoPlace(g,it))}g.items.forEach(it=>{it.rev=true});return g}
function specOf(R,pid){for(const t of R.teams)for(const m of t.m)if(m.id===pid)return m;return null}
function botItems(R,e){const m=specOf(R,e.pid)||{},g=m.g||{al:1,hl:0,am:2},rr=seedRng(R.rid+':'+e.pid),rn=(a,b)=>a+rr()*(b-a),out=[];
 const wk={smg:'smg',ar:'ar',k74:'k74',dmr:'dmr',sg:'sg'}[m.w]||'ar';const gun=mkIt(wk);gun.lm=Math.round(rn(.2,.8)*(DEF[wk].mag||20));out.push(gun);
 if(g.al){const a=mkIt('a'+g.al);a.dur=Math.max(2,Math.round(DEF[a.k].dur*rn(.25,.75)));out.push(a)}if(g.hl){const h=mkIt('h'+g.hl);h.dur=Math.max(2,Math.round(DEF[h.k].dur*rn(.3,.8)));out.push(h)}
 const cal=GUNCAL[wk];if(cal){const k=amK(cal,Math.max(1,g.am|0));out.push(mkAmmo(k,DEF[k].st*rn(.4,.9)))}if(rr()<.7)out.push(mkIt(g.md||'band'));if(rr()<.25)out.push(mkIt('p9'));return out}
TDM.dg={};TDM.tkq={};
// 建立屍體（e 已經死亡）：AI＝依開局決定的裝備；真人＝等他傳來身上的裝備清單
TDM.body=(e,R)=>{if(!e||!R)return;if(crates.some(c=>c.tdmPid===e.pid))return;let items=[];
 if(e.isBot||e.bot)items=botItems(R,e);else if(TDM.dg[e.pid])items=TDM.dg[e.pid].map(o=>Object.assign({},o,{id:nid()}));
 items.forEach((it,i)=>{if(it.tk==null)it.tk=String(i)});const c={kind:'body',e,x:e.g.position.x,z:e.g.position.z,y:e.y0||0,grid:bodyGrid(items),searchQ:null,sT:0,zone:'body',tdmPid:e.pid,open:0};
 c.tkSeen=new Set(c.grid.items.map(i=>i.tk));(TDM.tkq[e.pid]||[]).forEach(t=>dropTk(c,t));crates.push(c);if(e.tag){try{e.g.remove(e.tag)}catch(_){}}return c};
function dropTk(c,tok){const i=c.grid.items.findIndex(it=>it.tk===tok);if(i>=0){c.grid.items.splice(i,1);c.tkSeen.delete(tok);if(P.cont===c&&invOpen)try{renderInv()}catch(_){}}}
TDM.onDG=(pid,list)=>{if(!list||TDM.dg[pid])return;const arr=(Array.isArray(list)?list:Object.values(list)).filter(o=>o&&o.k&&DEF[o.k]);TDM.dg[pid]=arr;
 const c=crates.find(q=>q.tdmPid===pid);if(c&&!c.grid.items.length&&!c.dgIn){c.dgIn=1;const items=arr.map((o,i)=>Object.assign({},o,{id:nid(),tk:o.tk!=null?o.tk:String(i)}));c.grid=bodyGrid(items);c.tkSeen=new Set(items.map(i=>i.tk));(TDM.tkq[pid]||[]).forEach(t=>dropTk(c,t));if(P.cont===c&&invOpen)try{renderInv()}catch(_){}}};
TDM.onTK=(pid,toks)=>{if(!toks)return;const q=TDM.tkq[pid]||(TDM.tkq[pid]=[]);const c=crates.find(x=>x.tdmPid===pid);for(const t in toks){if(q.includes(t))continue;q.push(t);if(c)dropTk(c,t)}};
// 自己拿走屍體上的東西：告訴其他人（避免兩個人拿到同一件）
function tkScan(R){for(const c of crates){if(!c.tdmPid||!c.tkSeen)continue;const now=new Set(c.grid.items.map(i=>i.tk).filter(t=>t!=null));
  for(const t of c.tkSeen)if(!now.has(t)){const q=TDM.tkq[c.tdmPid]||(TDM.tkq[c.tdmPid]=[]);if(!q.includes(t)){q.push(t);try{NET.db.put('rooms/'+R.rid+'/tk/'+c.tdmPid+'/'+t,1).catch(()=>{})}catch(_){}}}
  c.tkSeen=now}}
function sendDG(R){const its=[];for(const k in S.eq)if(S.eq[k])its.push(S.eq[k]);(P.bag&&P.bag.items||[]).forEach(i=>its.push(i));
 const list=its.map((it,i)=>{const o=JSON.parse(JSON.stringify(it));delete o.id;delete o.pop;delete o.x;delete o.y;delete o.rot;o.tk=String(i);return o});
 try{NET.db.put('rooms/'+R.rid+'/dg/'+R.me,list).catch(()=>{})}catch(e){}}

// ---------- 對局流程 ----------
const ST={iv:0,spec:null,res:null,fin:false,dgSent:false,endT:0};
function alive(R){let a=0,b=0;const add=(team,ok)=>{if(!ok)return;if(team===R.team)a++;else b++};add(R.team,running&&!P.dead);for(const k in R.av){const e=R.av[k];add(e.team,!e.dead&&!e.gone)}return [a,b]}
function hud(R,c){let el=document.getElementById('tdmHud');if(!el){el=document.createElement('div');el.id='tdmHud';document.body.appendChild(el)}el.style.display=(typeof invOpen!=='undefined'&&invOpen)?'none':'';
 const n=[0,0];R.teams.forEach((t,i)=>{n[i===R.team?0:1]=t.m.length});const dots=(k,tot,cl)=>Array.from({length:tot},(_,i)=>`<i class="${i<k?cl:''}"></i>`).join('');
 const h=`<span class="tA">我方</span>${dots(c[0],n[0],'a')}<b>${TIERS[TDM.tr].n}</b>${dots(c[1],n[1],'b')}<span class="tB">敵方</span>`;if(el._h!==h){el._h=h;el.innerHTML=h}}
// 勝方搜索時間：畫面下方常駐倒數（開背包時也看得到），最後 10 秒變紅並嗶聲
function lootUi(){let el=document.getElementById('tdmLoot');const on=TDM.on&&ST.res==='win'&&!P.dead&&running;
 if(!on){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='tdmLoot';el.innerHTML='<b>搜索時間</b><span></span><i><u></u></i>';document.body.appendChild(el)}
 const t=Math.max(0,Math.ceil(raidT));el.querySelector('span').textContent=t+' 秒';el.querySelector('u').style.width=Math.min(100,raidT/LOOTT*100)+'%';el.classList.toggle('hot',t<=10);
 if(t!==ST.lastT){ST.lastT=t;if(t<=10&&t>0)try{tone(t<=3?1040:880,.08,'square',.05)}catch(e){}}}
function mon(){const R=window.RAID;if(!TDM.on||!R||ST.fin)return;for(let i=crates.length-1;i>=fixedCrates;i--)if(!crates[i].tdmPid)crates.splice(i,1);if(W.on){if(walls.length>AR.walls.length)W.walls.push(...walls.splice(AR.walls.length));if(aabbs.length>AR.aabbs.length)W.aabbs.push(...aabbs.splice(AR.aabbs.length))}if(W.on)for(let i=scene.children.length-1;i>=0;i--){const o=scene.children[i];if(o.userData&&o.userData.fs&&o!==W.g&&o!==AR.g){scene.remove(o);W.g.add(o);W.list.push(o)}}const c=alive(R);hud(R,c);
 if(P.dead&&!ST.dgSent){ST.dgSent=true;sendDG(R)}tkScan(R);
 if(!ST.res){if(c[1]===0&&c[0]>0){ST.res='win';tone(660,.25,'sine',.1);tone(990,.35,'sine',.08,.15);
   if(P.dead)setTimeout(()=>finalEnd(false,'陣亡'),2600);else{raidT=Math.min(raidT,LOOTT);banner(`勝利！搜索時間 ${LOOTT} 秒`,'敵方全滅・快去搜屍體，時間到自動結算')}}
  else if(c[0]===0){ST.res='lose';banner('我方全滅・落敗',`敵方獲得 ${LOOTT} 秒搜索時間`);setTimeout(()=>finalEnd(false,'陣亡'),2600)}}
 lootUi()
 if(ST.spec)specUi(R)}
function banner(t,s){let el=document.getElementById('tdmBn');if(!el){el=document.createElement('div');el.id='tdmBn';document.body.appendChild(el)}el.innerHTML=`<b>${t}</b><small>${s||''}</small>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
// 陣亡：留在場上觀戰隊友，直到對局結束（房主陣亡也能繼續替 AI 運算）
function startSpec(){ST.spec={i:0,yaw:P.yaw,pit:0,p:new THREE.Vector3().copy(cam.position)};let el=document.getElementById('tdmSpec');if(!el){el=document.createElement('div');el.id='tdmSpec';document.body.appendChild(el);
  el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;ev.stopPropagation();if(b.dataset.a==='nx'){ST.spec.i++;ST.spec.snap=1}else if(b.dataset.a==='pv'){ST.spec.i--;ST.spec.snap=1}else if(b.dataset.a==='lv')finalEnd(false,'陣亡')});
  ['pointerdown','touchstart'].forEach(t=>el.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}))}el.style.display='';specUi(window.RAID)}
function mates(R){const L=[];for(const k in R.av){const e=R.av[k];if(e.team===R.team&&!e.dead&&!e.gone)L.push(e)}return L}
function specUi(R){const el=document.getElementById('tdmSpec');if(!el||!R)return;const L=mates(R),t=L.length?L[((ST.spec.i%L.length)+L.length)%L.length]:null;ST.spec.t=t;
 const h=`<div class="sh">你已陣亡</div><div class="sn">${t?'觀戰：<b>'+esc(t.name)+'</b>':'隊友全部倒下'}</div><div class="sb">${L.length>1?'<button data-a="pv">◀</button><button data-a="nx">▶</button>':''}<button data-a="lv" class="lv">離開對局</button></div><small>身上裝備已經掉落，對手可以搜走</small>`;if(el._h!==h){el._h=h;el.innerHTML=h}}
function specCam(dt){const s=ST.spec,t=s&&s.t;if(!t)return;const r=t.rp||{},p=t.g.position;let yaw=t.bot?(t.face||0)+Math.PI:(t.isBot?(r.yaw||0)+Math.PI:(r.yaw||0));const pit=t.bot?(t.aimPitch||0):(r.pit||0)*(t.isBot?1:1);
 s.yaw+=angD(s.yaw,yaw)*Math.min(1,dt*6);s.pit=lerp(s.pit,clamp(t.isBot||t.bot?0:pit,-.6,.6),Math.min(1,dt*6));
 const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),eye=(t.y0||r.y||0)+1.75;_V.set(p.x-fx*3.1+Math.cos(s.yaw)*.6,eye+.55,p.z-fz*3.1-Math.sin(s.yaw)*.6);
 // 鏡頭不穿牆：往目標方向縮短
 _V2.set(p.x,eye,p.z);_D.copy(_V).sub(_V2);const L=_D.length();_D.normalize();RC.set(_V2,_D);RC.far=L;const hit=RC.intersectObjects(walls,false)[0];if(hit)_V.copy(_V2).addScaledVector(_D,Math.max(.3,hit.distance-.25));
 if(s.snap){s.p.copy(_V);s.snap=0}else s.p.lerp(_V,Math.min(1,dt*8));cam.position.copy(s.p);cam.rotation.set(s.pit-.12,s.yaw,0);VM.root.visible=false;HANDS.visible=false;
 for(const e of EN){e.g.visible=Math.hypot(e.g.position.x-cam.position.x,e.g.position.z-cam.position.z)<140}$('vig').style.opacity=.25}
const _V=new THREE.Vector3(),_V2=new THREE.Vector3(),_D=new THREE.Vector3();
function finalEnd(ok,why){if(ST.fin||!TDM.on)return;ST.fin=true;clearInterval(ST.iv);const R=window.RAID,res=ST.res||(why==='時間到'?'draw':ok?'draw':'lose'),bonus=res==='win'?TIERS[TDM.tr].bonus:0;
 if(bonus){S.money+=bonus}
 const sp=document.getElementById('tdmSpec');if(sp)sp.style.display='none';ST.spec=null;['tdmHud','tdmBn','tdmLoot'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});
 const ord=window.rkDelta,kills=P.kills|0;window.rkDelta=()=>0;try{_er.call(window,ok,why==='時間到'||why==='勝利'?undefined:why)}finally{window.rkDelta=ord}
 const d5=rk5Delta(res,kills,ok),up5=rk5Apply(res,d5);try{save()}catch(e){}
 try{$('rTitle').innerHTML=res==='win'?'<span class="ok">5v5 勝利</span>':res==='lose'?'<span class="no">5v5 落敗</span>':'<span class="ok">5v5 平手</span>';
  $('rSub').textContent=(ok?'你活到了最後，身上與背包的裝備全部帶回（含搜到的）。':'你在這場倒下了，身上裝備與背包遺失'+(S.safe.items.length?'，安全箱保留。':'。'))+(bonus?` 勝利獎金 ¥${fmt(bonus)}（${TIERS[TDM.tr].n}場）。`:'')+` 段位分 ${d5>0?'+':''}${d5}（${fmt(S.rk.p)} 分）。`+(up5>0?` 段位晉升為「${rkOf(S.rk.p).n}」！`:up5<0?` 段位降為「${rkOf(S.rk.p).n}」。`:'')}catch(e){}
 TDM.on=false;document.body.classList.remove('tdm');setTimeout(()=>{try{swapOut()}catch(e){console.warn('tdm swapOut',e)}},60)}
TDM.finalEnd=finalEnd;TDM.st=ST;

// ---------- 掛勾 ----------
const _er=window.endRaid;window.endRaid=function(ok,why){if(!TDM.on)return _er.apply(this,arguments);if(ST.fin)return;
 if(why==='失蹤'){if(P.dead)return finalEnd(false,'陣亡');return finalEnd(true,ST.res==='win'?'勝利':'時間到')}
 if(!ok&&why==='陣亡'){if(!ST.spec)startSpec();return}
 return finalEnd(ok,why)};
const _sr=window.startRaid;window.startRaid=function(){const nx=TDM.next;TDM.next=null;if(TDM.on){TDM.on=false;ST.fin=true;clearInterval(ST.iv);document.body.classList.remove('tdm')}if(!nx){if(W.on)try{swapOut()}catch(e){}return _sr.apply(this,arguments)}
 TDM.prebuild();if(W.on)swapOut();const r=_sr.apply(this,arguments);if(!running)return r;
 clearEnemies();crates.splice(fixedCrates);try{clearVaults();clearExtracts();if(typeof coreReset==='function')coreReset();if(typeof CORE!=='undefined'&&CORE.mercs)CORE.mercs.length=0}catch(e){}
 swapIn();TDM.on=true;document.body.classList.add('tdm');TDM.tr=nx.tr|0;TDM.dg={};TDM.tkq={};Object.assign(ST,{res:null,fin:false,dgSent:false,spec:null});raidT=MATCH;elapsed=0;
 try{if(window.BK&&BK.bake)BK.bake()}catch(e){console.warn('tdm bake',e)}
 try{R.compile(scene,cam)}catch(e){}
 clearInterval(ST.iv);ST.iv=setInterval(mon,250);
 setTimeout(()=>{if(TDM.on)banner('5v5・'+TIERS[TDM.tr].n+'場',`舊城後巷：消滅對方全隊。只有一條命，打倒的敵人隨時可以搜（按 F／搜索）`)},400);
 return r};
// 自己（房主）親手打倒 AI：原版會生成隨機物資屍體，換成 5v5 的真實裝備屍體（戰鬥中隨時可搜）
const _he=window.hitEnemy;window.hitEnemy=function(e){const was=e&&e.dead,r=_he.apply(this,arguments);
 if(TDM.on&&e&&!was&&e.dead&&e.pid&&window.RAID){for(let i=crates.length-1;i>=fixedCrates;i--){const c=crates[i];if(c.e===e&&!c.tdmPid)crates.splice(i,1)}TDM.body(e,window.RAID)}return r};
// 5v5 局內不能有任何 NPC：只允許真人／AI 玩家（kind:'player'）
const _se=window.spawnEnemy;window.spawnEnemy=function(x,z,o){if(TDM.on&&!(o&&o.kind==='player'))return;return _se.apply(this,arguments)};
const _up=window.update;window.update=function(dt){const r=_up.apply(this,arguments);if(TDM.on&&ST.spec&&P.dead)specCam(dt);return r};
const _ra=window.regionAt;window.regionAt=function(x,z){return TDM.on?TDM.REG:_ra.apply(this,arguments)};
if(typeof window.coreDoorNear==='function'){const _cd=window.coreDoorNear;window.coreDoorNear=function(){return TDM.on?null:_cd.apply(this,arguments)}}
if(typeof window.updSmoke==='function'){const _us=window.updSmoke;window.updSmoke=function(dt){if(TDM.on){for(const u of SMK)SPS.hide(u.i);return}return _us.apply(this,arguments)}}
const _sm=window.setMap;window.setMap=function(v){if(v&&TDM.on){toast('5v5 地圖很小，看左上小地圖就好');return}return _sm.apply(this,arguments)};
const _dh=window.drawHUD;window.drawHUD=function(){if(!TDM.on||typeof COREC==='undefined')return _dh.apply(this,arguments);const cx=COREC.x,cz=COREC.z;COREC.x=P.pos.x;COREC.z=P.pos.z;try{return _dh.apply(this,arguments)}finally{COREC.x=cx;COREC.z=cz}};
// 回到大廳時保險：一定換回大世界
const _ss=window.showScreen;window.showScreen=function(s){const r=_ss.apply(this,arguments);if(s==='hub'&&W.on&&!TDM.on)try{swapOut()}catch(e){}return r};
// 樣式
{const st=document.createElement('style');st.textContent=`
.lb .mdSel{flex-wrap:wrap}.lb .mdSel button{min-width:30%}
.lb .tdmRk{position:relative;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;padding:6px 8px 8px;margin:2px 0 6px;border:1px solid #3a3a32;background:rgba(255,255,255,.03);font-size:12px}.lb .tdmRk span{color:#9a9d8c;letter-spacing:.1em}.lb .tdmRk b{font-size:15px}.lb .tdmRk em{font-style:normal;color:#c9ccd2}.lb .tdmRk i{font-style:normal;color:#9a9d8c;margin-left:auto}.lb .tdmRk u{position:absolute;left:0;bottom:0;height:2px;width:var(--p);background:#8fbf6a;text-decoration:none}
.lb .tdmT{display:flex;gap:6px;margin:2px 0 4px}.lb .tdmT button{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 4px;border:1px solid #3a3a32;background:rgba(255,255,255,.04)}
.lb .tdmT button b{color:var(--tc);font-size:14px}.lb .tdmT button small{font-size:10px;color:#9a9a8c}.lb .tdmT button.on{border-color:var(--tc);background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px var(--tc)}
.lb .tdmT button.lock{opacity:.55}.lb .tdmT button.lock small:after{content:' 🔒'}.lb .tdmV{font-size:11px;color:#b5b3a6;margin:0 0 6px}
#tdmLoot{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px 9px;background:rgba(10,12,9,.82);border:1px solid #e2b24a88;border-radius:4px;color:#f3f1e6;font-size:15px;min-width:200px}#tdmLoot b{color:#e2b24a;letter-spacing:2px}#tdmLoot span{font-size:20px;font-weight:700;margin-left:auto;font-variant-numeric:tabular-nums}#tdmLoot i{position:absolute;left:0;right:0;bottom:0;height:3px;background:#ffffff18}#tdmLoot u{display:block;height:100%;background:#e2b24a}#tdmLoot.hot{border-color:#ff6a4d}#tdmLoot.hot span,#tdmLoot.hot b{color:#ff6a4d;animation:tdmhot .5s ease infinite alternate}#tdmLoot.hot u{background:#ff6a4d}@keyframes tdmhot{to{opacity:.55}}
#tdmHud{position:fixed;left:50%;top:78px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(10,12,9,.72);border:1px solid #ffffff22;border-radius:4px;pointer-events:none;font-size:12px;color:#e8e6da}
#tdmHud i{width:9px;height:9px;border-radius:50%;background:#ffffff26;display:inline-block}#tdmHud i.a{background:#57d38c}#tdmHud i.b{background:#ff5a4d}#tdmHud b{margin:0 8px;font-size:11px;color:#c2a86b;letter-spacing:1px}#tdmHud .tA{color:#7be08a;margin-right:3px}#tdmHud .tB{color:#ff8a7a;margin-left:3px}
body.touch #tdmHud{top:70px}
body.tdm #exinfo{display:none!important}
#tdmBn{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%);z-index:31;text-align:center;pointer-events:none;opacity:0;color:#f3f1e6;text-shadow:0 2px 8px #000}#tdmBn b{display:block;font-size:30px;letter-spacing:2px}#tdmBn small{font-size:14px;color:#d8d4c2}
#tdmBn.on{animation:tdmbn 4.2s ease forwards}@keyframes tdmbn{0%{opacity:0;transform:translate(-50%,-40%)}10%{opacity:1;transform:translate(-50%,-50%)}80%{opacity:1}100%{opacity:0}}
#tdmSpec{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100000;background:rgba(12,14,11,.86);border:1px solid #ffffff2a;border-radius:6px;padding:10px 16px;text-align:center;color:#eae8dc;min-width:260px}
#tdmSpec .sh{font-size:12px;color:#ff8a7a;letter-spacing:2px}#tdmSpec .sn{font-size:16px;margin:2px 0 8px}#tdmSpec .sb{display:flex;gap:8px;justify-content:center}#tdmSpec button{min-height:40px;min-width:48px;padding:0 14px;border:1px solid #ffffff33;background:#2a2c27;color:#eee;border-radius:4px;font-weight:700}
#tdmSpec button.lv{background:#5a2a22;border-color:#a3473a}#tdmSpec small{display:block;margin-top:6px;color:#9a9a8c;font-size:11px}`;document.head.appendChild(st)}
