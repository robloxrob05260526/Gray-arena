// ================= 寫實音效 v2（CC0 實錄：Free Firearm Sound Library、Freesound；來源見 CREDITS.md，切片腳本 tools/pipeline/audio） =================
// 每把槍專屬近距離實錄＋中距離實錄＋室外回音尾巴；距離越遠越晚到（音速）、越悶；室內走房間殘響、建築區加回音；
// 腳步依地面材質；子彈呼嘯、命中、環境音。所有聲音走固定的「聲道池」，同時發聲數有上限（手機較少）。
const SB={},SBO={};
function sbDecode(path,n){return fetch(path).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((res,rej)=>AC.decodeAudioData(b,res,rej))).then(buf=>{
 // mp3 編碼前置靜音：找第一個有聲樣本，播放時跳過，開槍零延遲
 const d=buf.getChannelData(0),lim=Math.min(d.length,Math.floor(buf.sampleRate*.06));let i=0;while(i<lim&&Math.abs(d[i])<.003)i++;SBO[n]=i<lim?Math.max(0,i-8)/buf.sampleRate:0;SB[n]=buf}).catch(()=>{})}
const GSPEC={p9:['p9',1,.8,'pistol'],m45:['m45',1,.9,'pistol'],r50:['r50',.9,1.05,'pistol'],smg:['smg',1,.8,'smg'],vk9:['smg',1.07,.78,'smg'],pdw:['pdw',1.04,.78,'smg'],
 ar:['ar',1,.9,'rifle'],k47:['k47',1,.95,'rifle'],k74:['k74',1.03,.9,'rifle'],l46:['l46',.97,.95,'rifle'],br17:['br17',1,1,'heavy'],dmr:['dmr',1,1,'heavy'],sv:['sv',1,1.05,'heavy'],
 s98:['s98',1,1.05,'heavy'],l338:['l338',.93,1.15,'heavy'],sg:['sg',1,1.05,'sg'],sa12:['sa12',1,1,'sg']};// [樣本, 音高, 音量, 尾音類別]
const GCAT={pistol:'p9',smg:'smg',rifle:'k47',erifle:'ar',dmr:'sv',sg:'sg',enemy:'k47'};
const STN={conc:6,grav:6,grass:6,wood:6,metal:4};
function loadSounds(){ensureAudio();if(!AC)return;
 const L=[];['m_magout','m_magin','m_bolt','m_pmagout','m_pmagin','m_slide','m_shell','m_pump'].forEach(n=>L.push(['snd/'+n+'.mp3',n]));
 const R=n=>L.push(['snd/r/'+n+'.mp3',n]);
 [...new Set(Object.values(GSPEC).map(s=>s[0]))].forEach(b=>{R(b+'_n0');R(b+'_n1');R(b+'_m')});
 ['pistol','smg','rifle','heavy','sg'].forEach(f=>R('tail_'+f));['sup_pistol','sup_rifle','whiz0','whiz1','whiz2','ric0','ric1','ric2','imp_flesh0','imp_flesh1','imp_metal0','imp_metal1','imp_metal2','imp_wood0','imp_dirt0','imp_dirt1','imp_conc0','imp_conc1','imp_conc2','imp_conc3','bodyfall'].forEach(R);
 for(const s in STN)for(let i=0;i<STN[s];i++)R('st_'+s+i);
 const L2=[];['amb_wind','amb_forest','amb_indoor','bird0','bird1','bird2','bird3','firefight','dist0','dist1','dist2'].forEach(n=>L2.push(['snd/r/'+n+'.mp3',n]));
 // 先載槍聲／腳步，環境音之後再載，避免開場同時解碼太多
 let k=0;const next=()=>{if(k>=L.length){L2.reduce((p,[a,n])=>p.then(()=>sbDecode(a,n)),Promise.resolve()).then(()=>{if(typeof SCREEN!=='undefined'&&SCREEN==='raid')ambStart()});return}const B=L.slice(k,k+6);k+=6;Promise.all(B.map(([a,n])=>sbDecode(a,n))).then(next)};next()}
// ---- 聲道池 ----
const VO={st:[],hr:[],init:false,maxS:touchDev?20:30,maxH:touchDev?6:10},ENVS={k:'open',bus:null,gOut:null,gRoom:null,gEcho:null,inn:false};
function sndInit(){if(VO.init||!AC)return;VO.init=true;
 // 環境匯流排：室外大空間殘響（既有 REVS）／室內房間殘響／建築區回音，依玩家所在位置淡入淡出
 const bus=AC.createGain();ENVS.bus=bus;const gO=AC.createGain(),gR=AC.createGain(),gE=AC.createGain();bus.connect(gO);bus.connect(gR);bus.connect(gE);gO.connect(REVS);gO.gain.value=1;gR.gain.value=0;gE.gain.value=0;
 const room=AC.createConvolver(),len=Math.floor(AC.sampleRate*.75),ir=AC.createBuffer(2,len,AC.sampleRate);
 for(let c=0;c<2;c++){const a=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/AC.sampleRate;lp+=((Math.random()*2-1)-lp)*(.25+.6*Math.exp(-t/.05));a[i]=lp*Math.exp(-t/.13)}
  [.007,.013,.019,.026,.034,.043].forEach((tt,j)=>{const ix=Math.floor((tt+c*.0017)*AC.sampleRate);if(ix<len)a[ix]+=(j%2?-.6:.7)*(1-j*.1)})}
 room.buffer=ir;const rG=AC.createGain();rG.gain.value=.55;gR.connect(room);room.connect(rG);rG.connect(MASTER);
 const d1=AC.createDelay(1),d2=AC.createDelay(1),eL=AC.createBiquadFilter(),fb=AC.createGain(),eG=AC.createGain();d1.delayTime.value=.16;d2.delayTime.value=.37;eL.type='lowpass';eL.frequency.value=2400;fb.gain.value=.28;eG.gain.value=.5;
 gE.connect(eL);eL.connect(d1);eL.connect(d2);d1.connect(fb);fb.connect(eL);d1.connect(eG);d2.connect(eG);eG.connect(MASTER);
 ENVS.gOut=gO;ENVS.gRoom=gR;ENVS.gEcho=gE;
 const mk=h=>{const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=22000;lp.Q.value=.7;const g=AC.createGain();lp.connect(g);let pn=null;
  if(h){pn=AC.createPanner();pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=1;pn.rolloffFactor=0}else if(AC.createStereoPanner)pn=AC.createStereoPanner();
  if(pn){g.connect(pn);pn.connect(MASTER)}else g.connect(MASTER);const sd=AC.createGain();sd.gain.value=0;g.connect(sd);sd.connect(bus);return {lp,g,pn,sd,h,src:null,end:0,pri:0,t0:0}};
 for(let i=0;i<VO.maxS;i++)VO.st.push(mk(false));if(AC.createPanner)for(let i=0;i<VO.maxH;i++)VO.hr.push(mk(true))}
function vGet(list,pri,now){let best=null;for(const s of list){if(s.end<now)return s;if(s.pri<=pri&&(!best||s.pri<best.pri||(s.pri===best.pri&&s.t0<best.t0)))best=s}
 if(best&&best.src){try{best.src.onended=null;best.src.stop();best.src.disconnect()}catch(e){}best.src=null}return best}
// o: v 音量, pan, rel(相對方位，給 HRTF), rate, lp 低通, send 殘響量, delay, pri 優先(1 腳步/尾音 2 敵槍 3 自己), off, dur
function vPlay(n,o){const b=SB[n];if(!AC||!b)return null;sndInit();try{const now=AC.currentTime,t=now+(o.delay||0);let lp=o.lp||22000;
 let st=o.rel!=null&&VO.hr.length?vGet(VO.hr,o.pri||1,now):null;if(!st)st=vGet(VO.st,o.pri||1,now);if(!st)return null;
 const s=AC.createBufferSource();s.buffer=b;const r=o.rate||1;s.playbackRate.value=r;
 st.g.gain.cancelScheduledValues(now);st.g.gain.setValueAtTime(o.v,now);st.sd.gain.setValueAtTime(o.send||0,now);
 if(st.h){const c=Math.cos(o.rel),sn=Math.sin(o.rel);if(c<-.15)lp=Math.min(lp,9000-5200*Math.min(1,-c));if(st.pn.positionX){st.pn.positionX.setValueAtTime(sn,now);st.pn.positionY.setValueAtTime(0,now);st.pn.positionZ.setValueAtTime(-c,now)}else st.pn.setPosition(sn,0,-c)}
 else if(st.pn)st.pn.pan.setValueAtTime(clamp(o.rel!=null?Math.sin(o.rel):(o.pan||0),-1,1),now);
 st.lp.frequency.setValueAtTime(Math.min(22000,lp),now);s.connect(st.lp);const off=(SBO[n]||0)+(o.off||0),dur=o.dur||Math.max(.01,b.duration-off);s.start(t,off,dur);
 st.src=s;st.end=t+dur/r+.03;st.pri=o.pri||1;st.t0=now;s.onended=()=>{if(st.src===s){st.src=null;st.end=0}try{s.disconnect()}catch(e){}};return st}catch(e){return null}}
function vFade(st,tc){if(!st||!st.src)return;try{const now=AC.currentTime;st.g.gain.cancelScheduledValues(now);st.g.gain.setTargetAtTime(0,now,tc||.05);const s=st.src;s.stop(now+(tc||.05)*5)}catch(e){}}
const sbPick=(b,n)=>{const k=b+((Math.random()*n)|0);return SB[k]?k:b+'0'};
// ---- 環境判斷：室內／建築區／空曠／森林 ----
function sndEnvAt(x,z){if(typeof inside==='function'&&inside(x,z))return 'in';if(Math.abs(x)<106&&Math.abs(z)<106)return 'urb';const r=typeof regionAt==='function'&&regionAt(x,z);return r&&/林|森|農/.test(r.n)?'forest':'open'}
function sndEnv(){if(!AC||!VO.init||typeof P==='undefined')return;const k=sndEnvAt(P.pos.x,P.pos.z),now=AC.currentTime;ENVS.k=k;ENVS.inn=k==='in';
 ENVS.gOut.gain.setTargetAtTime(k==='in'?.15:k==='forest'?.8:k==='urb'?.55:.45,now,.3);ENVS.gRoom.gain.setTargetAtTime(k==='in'?1:0,now,.3);ENVS.gEcho.gain.setTargetAtTime(k==='urb'?.9:k==='forest'?.25:0,now,.3);
 ambEnv(k);if(!window._sdWrap&&typeof startDeath==='function'){window._sdWrap=1;const sd0=startDeath;startDeath=function(e){try{const g=e.g.position,d=Math.hypot(g.x-P.pos.x,g.z-P.pos.z);if(d<35)setTimeout(()=>vPlay('bodyfall',{v:clamp(.9-d/40,.08,.8),rel:angD(heading(),Math.atan2(g.x-P.pos.x,-(g.z-P.pos.z))),rate:rnd(.9,1.1),send:.15,pri:1,lp:d>15?3500:0}),rnd(450,700))}catch(_){}return sd0.apply(this,arguments)}}}
// ---- 槍聲 ----
const synthGun=gunSnd,synthMech=mech,TAILV={};let tailLast={};
function gkOf(key,o){return o&&o.k&&GSPEC[o.k]?o.k:GCAT[key]||'k47'}
function playTail(fam,v,o){if(ENVS.inn&&!o.remote)return;const now=AC.currentTime;if(o.own){if(TAILV.own&&TAILV.own.src)vFade(TAILV.own,.06)}else{if(now-(tailLast[fam]||0)<.3)return;tailLast[fam]=now}
 const st=vPlay('tail_'+fam,{v:v*(ENVS.k==='forest'?.7:ENVS.k==='urb'?.85:.75),rel:o.rel,pan:o.pan,rate:o.rate||1,lp:o.lp,delay:(o.delay||0)+.2,pri:1,send:.1});if(o.own)TAILV.own=st}
gunSnd=function(key,vol,pan,far,sup,rel,o){if(!AC)return;o=o||{};const gk=gkOf(key,o),sp=GSPEC[gk],fam=sp[3],nN=sp[0]+'_n'+(Math.random()<.5?0:1),nM=sp[0]+'_m';
 if(!SB[sp[0]+'_n0']||!SB[nM])return synthGun(GSND[key]?key:'enemy',vol,pan,far,sup,rel);try{
 if(o.own){const r=sp[1]*rnd(.975,1.025);
  if(sup){const sn=fam==='pistol'||fam==='smg'?'sup_pistol':'sup_rifle';vPlay(sn,{v:.75*sp[2],rate:r*(fam==='smg'?1.06:fam==='heavy'?.9:1),send:.18,pri:3});if(fam==='heavy'||fam==='rifle')playTail(fam,.12,{own:1,rate:1.1});return}
  vPlay(SB[nN]?nN:sp[0]+'_n0',{v:sp[2],rate:r,send:ENVS.inn?.55:.22,pri:3});
  const t=AC.currentTime,th=outNode(.32,0);osc(th,t,'sine',fam==='pistol'?95:fam==='smg'?85:60,28,.16,1,true);// 低頻胸口震感（錄音已切掉 70Hz 以下的風噪）
  playTail(fam,sp[2]*.9,{own:1,rate:r});return}
 const d=o.d!=null?o.d:far*80,rl=d<150?rel:null,del=Math.min(d/343,1.5),inS=o.x!=null?sndEnvAt(o.x,o.z)==='in':false,muf=inS!==ENVS.inn&&d>3?1500:22000;
 const v0=clamp(14/(d+9),.025,1.1)*sp[2]*(o.amb?.55:1)*(o.v||1),r=sp[1]*rnd(.98,1.02);
 if(sup){vPlay(fam==='pistol'||fam==='smg'?'sup_pistol':'sup_rifle',{v:v0*.4,rel:rl,pan,rate:r,lp:Math.min(muf,d>25?3000:9000),delay:del,send:.2,pri:2});return}
 const wN=clamp(1-(d-12)/28,0,1),lpD=d>130?clamp(5200-(d-130)*9,650,5200):d>45?9000:22000;
 if(wN>0)vPlay(SB[nN]?nN:sp[0]+'_n0',{v:v0*wN,rel:rl,pan,rate:r,lp:Math.min(muf,d>20?12000:22000),delay:del,send:.18,pri:2});
 if(wN<1)vPlay(nM,{v:v0*(1-wN*.7)*1.25,rel:rl,pan,rate:r,lp:Math.min(muf,lpD),delay:del,send:inS?.5:.3,pri:2});
 if(d<160&&!inS)playTail(fam,v0*(d<40?.7:.5),{rel:rl,pan,rate:r,lp:Math.min(muf,d>60?4000:22000),delay:del,remote:1})}catch(e){}};
mech=function(kind,delay){const pis=typeof P!=='undefined'&&P.guns&&P.guns[P.cur]&&P.guns[P.cur].def.model==='pistol';
 const map={magout:pis?['m_pmagout',0]:['m_magout',.02],magin:pis?['m_pmagin',0]:['m_magin',.4],bolt:['m_bolt',.12],slide:['m_slide',.05],shell:['m_shell',0],pump:['m_pump',.02]}[kind];
 if(map&&SB[map[0]]&&vPlay(map[0],{v:.75,pan:.2,rate:rnd(.97,1.03),delay:delay||0,off:map[1],send:ENVS.inn?.25:.06,pri:3}))return;synthMech(kind,delay)};
// 子彈飛掠：計算彈道離玩家最近的距離，近身才有呼嘯／超音速爆裂聲
function flyby(ox,oy,oz,dx,dy,dz,len,fam){if(!AC||typeof P==='undefined'||P.dead)return;const px=P.pos.x-ox,py=(P.y+1.5)-oy,pz=P.pos.z-oz,t=px*dx+py*dy+pz*dz;if(t<6||t>(len||300))return;
 const cx=px-dx*t,cy=py-dy*t,cz=pz-dz*t,m=Math.hypot(cx,cy,cz);if(m>3.2)return;const rel=angD(heading(),Math.atan2(-cx,cz));sfx.whiz(Math.sin(rel),fam,clamp(1.2-m/3.2,.2,1),rel)}
// ---- 腳步：依地面材質 ----
function surfAt(x,z,y){const ins=typeof inside==='function'&&inside(x,z);if(ins){const r=typeof regionAt==='function'&&regionAt(x,z);return r&&/小屋|農|村/.test(r.n)?'wood':'conc'}
 if(y>.35)return 'metal';if(typeof onRoad==='function'&&onRoad(x,z,0))return 'conc';if(Math.abs(x)<106&&Math.abs(z)<106)return hsh(Math.floor(x/9),Math.floor(z/9))<.25?'conc':'grav';
 const r=typeof regionAt==='function'&&regionAt(x,z);if(r&&/林|森|農/.test(r.n))return 'grass';return hsh(Math.floor(x/14),Math.floor(z/14))<.45?'grass':'grav'}
let lastStep='';function stepName(s){let n=sbPick('st_'+s,STN[s]);if(n===lastStep)n=sbPick('st_'+s,STN[s]);lastStep=n;return n}
{const st0=sfx.step,es0=sfx.estep,wz0=sfx.whiz,ric0=sfx.ric,hit0=sfx.hit;
 sfx.step=(v)=>{if(typeof P==='undefined'||!SB.st_conc0)return st0(v);const s=surfAt(P.pos.x,P.pos.z,P.y),k=(v||.14);vPlay(stepName(s),{v:clamp(k*3.6*(s==='metal'?.8:s==='grass'?1.15:1),.05,1),pan:rnd(-.08,.08),rate:rnd(.92,1.08)*(P.sprint?1.06:1),lp:P.crouch?4500:0,send:ENVS.inn?.2:.03,pri:1})};
 sfx.estep=(vol,pan,rel,x,z,y)=>{if(x==null||!SB.st_conc0)return es0(vol,pan,rel);const s=surfAt(x,z,y||0);vPlay(stepName(s),{v:clamp(vol*2.6,.03,.9),rel,pan,rate:rnd(.9,1.08),lp:vol<.1?3500:vol<.2?7000:0,send:ENVS.inn?.25:.05,pri:1})};
 sfx.whiz=(pan,fam,k,rel)=>{const n=fam==='pistol'||fam==='smg'?'whiz'+(1+((Math.random()*2)|0)):fam?'whiz0':'whiz1';if(!SB[n])return wz0(pan);vPlay(n,{v:(k||.8)*(n==='whiz0'?1:.7),rel,pan,rate:rnd(.92,1.1),pri:2,send:.05})};
 sfx.ric=(pan,v,rel)=>{const n=sbPick('ric',3);if(!SB[n])return ric0(pan);vPlay(n,{v:(v||.5)*.55,rel,pan,rate:rnd(.9,1.15),pri:1,send:.15})};
 sfx.hit=()=>{const n=sbPick('imp_flesh',2);if(SB[n]){vPlay(n,{v:.7,rate:rnd(.9,1.1),pri:2});tone(1900,.02,'square',.025)}else hit0()}}
// 子彈命中材質（金屬／木頭／地面／水泥），玻璃仍用合成
const impSynth=typeof impSnd==='function'?impSnd:null;
function impReal(kd,pt){if(!AC||kd==='g'||!SB.imp_conc0)return false;const d=Math.hypot(pt.x-cam.position.x,pt.z-cam.position.z);if(d>55)return true;const v=clamp(1.05-d/55,0,1),rel=angD(heading(),Math.atan2(pt.x-P.pos.x,-(pt.z-P.pos.z)));
 const n=kd==='m'?sbPick('imp_metal',3):kd==='w'?(Math.random()<.5?'imp_wood0':sbPick('imp_conc',4)):pt.y<.2?sbPick('imp_dirt',2):sbPick('imp_conc',4);
 vPlay(n,{v:v*(kd==='m'?.5:.6),rel:d>2?rel:null,rate:rnd(.88,1.12)*(kd==='w'&&n!=='imp_wood0'?.8:1),lp:d>25?5000:0,send:.12,pri:1});if(kd==='m'&&Math.random()<.3)sfx.ric(0,v,rel);return true}
// ---- 環境音：風（室外）、森林鳥叫、室內機房低鳴、遠方交火 ----
const AMB={on:false,L:{},birdT:8};
function ambStart(){if(!AC||AMB.on||!SB.amb_wind)return;sndInit();AMB.on=true;for(const n of ['amb_wind','amb_forest','amb_indoor']){if(!SB[n])continue;const s=AC.createBufferSource();s.buffer=SB[n];s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(MASTER);s.start(AC.currentTime,Math.random()*SB[n].duration);AMB.L[n]=g}
 if(WIND)WIND.g.gain.value=0;ambEnv(ENVS.k)}
function ambEnv(k){if(!AMB.on)return;const raid=typeof SCREEN!=='undefined'&&SCREEN==='raid',now=AC.currentTime,set=(n,v)=>{if(AMB.L[n])AMB.L[n].gain.setTargetAtTime(raid?v:0,now,1.2)};
 set('amb_wind',k==='in'?.03:k==='forest'?.12:.2);set('amb_forest',k==='forest'?.3:k==='open'?.12:k==='urb'?.04:0);set('amb_indoor',k==='in'?.22:0);if(WIND)WIND.g.gain.value=0}
const setWind0=setWind;setWind=function(on){if(AMB.on)ambEnv(ENVS.k);else setWind0(on)};
