#!/usr/bin/env python3
# 5v5 槍戰（M9.0）：可重跑的套用腳本。用法：python3 patch.py index.html（套在乾淨的 main 上）
import sys,os,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
if '5v5 槍戰（M9.0）' in s: print('already patched');sys.exit(0)
D=os.path.dirname(os.path.abspath(__file__))
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    if n!=cnt: raise SystemExit('pattern count %d != %d: %s'%(n,cnt,old[:90]))
    s=s.replace(old,new)

# ===== 大廳（M4.0）=====
rep("RMD=(()=>{try{return localStorage.getItem('hq_md')==='crowd'?'crowd':'std'}catch(e){return 'std'}})();",
    "RMD=(()=>{try{const v=localStorage.getItem('hq_md');return v==='crowd'||v==='tdm'?v:'std'}catch(e){return 'std'}})();")
rep("[['std','標準行動','正常搜刮撤離'],['crowd','人群偽裝','人人長一樣・誤殺路人會暴露・撤離最多 +¥20,000']].map(",
    "[['std','標準行動','正常搜刮撤離'],['crowd','人群偽裝','人人長一樣・誤殺路人會暴露・撤離最多 +¥20,000'],['tdm','5v5 槍戰','新地圖・不搜物資・自帶裝備・打倒可搜裝']].map(")
rep("""${QR||!lead?'disabled':''}><b>${n}</b><small>${d}</small></button>`).join('')}</div>""",
    """${QR||!lead?'disabled':''}><b>${n}</b><small>${d}</small></button>`).join('')}</div>${RMD==='tdm'&&window.TDM?TDM.tierHTML(QR||!lead):''}""")
rep("<label class=\"chk\"><input type=\"checkbox\" data-a=\"nofill\" ${NOFILL?'checked':''} ${QR?'disabled':''}> 不補齊隊友（單人進入）</label>",
    "${RMD==='tdm'?'':`<label class=\"chk\"><input type=\"checkbox\" data-a=\"nofill\" ${NOFILL?'checked':''} ${QR?'disabled':''}> 不補齊隊友（單人進入）</label>`}")
rep("<small>每局六支隊伍（出生點彼此分散），每隊最多 3 人，缺的位置由 AI 補滿。可以和好友組隊（右邊按「組隊」）。</small>",
    "<small>${RMD==='tdm'?'5v5：兩隊各 5 人（可和好友組隊），缺的位置由 AI 補滿，AI 強度看段位。不能搜物資、只用自己帶的裝備；只有一條命，打倒的敵人戰鬥中隨時可以搜他身上的裝備，消滅對方全隊獲勝。三種場只差進場要帶多少錢的總配置。':'每局六支隊伍（出生點彼此分散），每隊最多 3 人，缺的位置由 AI 補滿。可以和好友組隊（右邊按「組隊」）。'}</small>")
rep("const reqs=Object.keys(REQ),invs=Object.keys(INV);",
    "if(PARTY&&window.TDM)TDM.pubVal(PARTY,db,AU);const reqs=Object.keys(REQ),invs=Object.keys(INV);")
rep("async function joinRaidQ(){if(!hasWeapon()||QR||inQueue)return;if(!myPartyLeader()){toastN('只有隊長能開始配對');return}",
    "async function joinRaidQ(){if(!hasWeapon()||QR||inQueue)return;if(!myPartyLeader()){toastN('只有隊長能開始配對');return}\n if(RMD==='tdm'&&window.TDM&&!TDM.canEnter(PARTY,AU))return;")
rep("const ent={k:'raid',lid:AU.uid,uids:mem.map(m=>m[0]),names:mem.map(m=>m[1]),fill:!NOFILL,md:RMD,j:SV,t:SV};const md0=RMD;",
    "const ent={k:'raid',lid:AU.uid,uids:mem.map(m=>m[0]),names:mem.map(m=>m[1]),fill:RMD==='tdm'?true:!NOFILL,md:RMD,tr:RMD==='tdm'&&window.TDM?TDM.tier:0,j:SV,t:SV};const md0=RMD,tr0=ent.tr;")
rep("const ents=Object.entries(q).filter(([k,v])=>v&&v.k==='raid'&&(v.md||'std')===md0&&now-(v.t||0)<15000)",
    "const ents=Object.entries(q).filter(([k,v])=>v&&v.k==='raid'&&(v.md||'std')===md0&&(md0!=='tdm'||(v.tr|0)===tr0)&&now-(v.t||0)<15000)")
rep("if(ents.length>=6||waited>=10000){CREATING=true;try{await RN.createRoom(ents.slice(0,6))}finally{CREATING=false}}",
    "let pick=ents.slice(0,6),full=ents.length>=6;if(md0==='tdm'){pick=[];let n=0;for(const e of ents){const k=(e[1].uids||[]).length||1;if(n+k<=10){pick.push(e);n+=k}}full=n>=10}\n   if(full||waited>=10000){CREATING=true;try{await RN.createRoom(pick)}finally{CREATING=false}}")
rep("if(a==='md'){if(QR)return;RMD=id==='crowd'?'crowd':'std';try{localStorage.setItem('hq_md',RMD)}catch(e){}renderLobby();return}",
    "if(a==='md'){if(QR)return;RMD=id==='crowd'||id==='tdm'?id:'std';try{localStorage.setItem('hq_md',RMD)}catch(e){}if(RMD==='tdm'&&window.TDM)setTimeout(()=>TDM.prebuild(),50);renderLobby();return}\n if(a==='tier'){if(QR||!window.TDM)return;TDM.setTier(+id);renderLobby();return}")

# ===== 配對出擊／AI 玩家（RN）=====
rep(""" const botSpec=()=>({id:'b'+(++bn),n:botName(),b:1,w:pick(BWK),sk:rkSkill(rp,'bot')});
 const teams=[];""",""" const botSpec=()=>({id:'b'+(++bn),n:botName(),b:1,w:pick(BWK),sk:rkSkill(rp,'bot')});
 const teams=[];const md=(ents[0]&&ents[0][1].md)||'std';
 // 5v5：兩隊各 5 人，同一隊伍的真人一定同隊，空位由 AI 補滿（裝備依段位，開局就決定，所有裝置一致）
 if(md==='tdm'&&window.TDM){ents.forEach(([k,v])=>{(v.names||[]).forEach(n=>used.add(n))});const A=[],B=[];
  ents.forEach(([k,v])=>{const m=(v.uids||[]).map((u,i)=>({id:u,u,n:v.names[i]}));const to=(A.length<=B.length?(A.length+m.length<=5?A:B):(B.length+m.length<=5?B:A));to.push(...m)});
  const ri=rkIdx(rp),tb=()=>{const b=botSpec();b.g=TDM.botGear(b.sk,ri);return b};while(A.length<5)A.push(tb());while(B.length<5)B.push(tb());
  const rid='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),tms=[{m:A.slice(0,5),sp:0},{m:B.slice(0,5),sp:1}];
  await db.put('rooms/'+rid,{k:'raid',host:me,teams:tms,md:'tdm',tr:(ents[0][1].tr|0),t:N.SV});
  const hs=[];tms.forEach(t=>t.m.forEach(m=>{if(m.u)hs.push(m.u)}));await Promise.all(hs.map(u=>db.put('box/'+u+'/match',{rid,t:N.SV,k:'raid'})));
  await Promise.all(ents.map(([k])=>db.del('queue/duel/'+k)));return rid}""")
rep("""  const sk=e.bot.sk;e.hp=100;aiGear(e,'player');e.speed*=.92+.1*sk;e.remote=0;e.dummy=0}""",
    """  const sk=e.bot.sk;e.hp=100;aiGear(e,'player');if(m.g&&window.TDM)TDM.applyGear(e,m.g);e.speed*=.92+.1*sk;e.remote=0;e.dummy=0}""")
rep("""window.RSEED=rid;if(window.CROWD)CROWD.next=room.md==='crowd';try{startRaid()}finally{window.RSEED=null;if(window.CROWD)CROWD.next=false}if(!running)return false;""",
    """window.RSEED=rid;if(window.CROWD)CROWD.next=room.md==='crowd';const tdm=room.md==='tdm'&&!!window.TDM;if(window.TDM)TDM.next=tdm?{tr:room.tr|0,rid}:null;try{startRaid()}finally{window.RSEED=null;if(window.CROWD)CROWD.next=false;if(window.TDM)TDM.next=null}if(!running)return false;""")
rep("""bots:[],lastHit:{},kc:{},w:[],extractT:{}};""","""bots:[],lastHit:{},kc:{},w:[],extractT:{},tdm};""")
rep(""" const sp=spOf(room.teams[ti].sp);P.pos.set(sp[0]+(idx-1)*2.4,0,sp[1]+1.5);P.yaw=Math.PI;P.pitch=0;P.vel.set(0,0,0);P.team=ti;""",
    """ if(tdm){const q=TDM.spawn(ti,idx);P.pos.set(q[0],0,q[1]);P.yaw=TDM.yaw(ti)}else{const sp=spOf(room.teams[ti].sp);P.pos.set(sp[0]+(idx-1)*2.4,0,sp[1]+1.5);P.yaw=Math.PI}P.pitch=0;P.vel.set(0,0,0);P.team=ti;""")
rep("""room.teams.forEach((t,i)=>{const s=spOf(t.sp);t.m.forEach((m,j)=>{if(m.u===me)return;const pos=[s[0]+(j-1)*2.4,s[1]+1.5];""",
    """room.teams.forEach((t,i)=>{const s=tdm?null:spOf(t.sp);t.m.forEach((m,j)=>{if(m.u===me)return;const pos=tdm?TDM.spawn(i,j):[s[0]+(j-1)*2.4,s[1]+1.5];""")
rep("""elapsed=(rs.el||0)+away;raidT=Math.max(1,1500-elapsed);""","""elapsed=(rs.el||0)+away;raidT=Math.max(1,(R.tdm&&window.TDM?TDM.MATCH:1500)-elapsed);""")
# 連線：收資料（屍體裝備 dg、被拿走的物品 tk、房主交接 host）
rep("""   if(window.CROWD&&CROWD.net){if(data.cwk)CROWD.net(['cwk'],data.cwk);if(data.cw)CROWD.net(['cw'],data.cw)}}return}""",
    """   if(window.CROWD&&CROWD.net){if(data.cwk)CROWD.net(['cwk'],data.cwk);if(data.cw)CROWD.net(['cw'],data.cw)}
   if(R.tdm&&window.TDM){if(data.dg)for(const u in data.dg)TDM.onDG(u,data.dg[u]);if(data.tk)for(const u in data.tk)TDM.onTK(u,data.tk[u]);if(data.host)onHost(data.host)}}return}""")
rep(""" else if((a==='cw'||a==='cwk')&&window.CROWD&&CROWD.net)CROWD.net(ps,data)}""",
    """ else if((a==='cw'||a==='cwk')&&window.CROWD&&CROWD.net)CROWD.net(ps,data)
 else if(R.tdm&&window.TDM){if(a==='dg'){if(ps.length===2)TDM.onDG(ps[1],data);else if(data)for(const u in data)TDM.onDG(u,data[u])}
  else if(a==='tk'){if(ps.length===3)TDM.onTK(ps[1],{[ps[2]]:1});else if(ps.length===2)TDM.onTK(ps[1],data);else if(data)for(const u in data)TDM.onTK(u,data[u])}
  else if(a==='host'&&data)onHost(data)}}
// 5v5：房主離開時把 AI 交給另一位還在場上的真人
function onHost(h){const R=RAID;if(!R||!h||h===R.host)return;R.host=h;if(h===R.me&&!R.isHost)takeHost()}
function takeHost(){const R=RAID;if(!R||R.isHost)return;R.isHost=true;R.host=R.me;
 R.teams.forEach((t,ti)=>t.m.forEach(m=>{if(!m.b)return;const old=R.av[m.id];if(!old||old.dead||old.gone)return;const r=old.rp||{},pos=[old.g.position.x,old.g.position.z];
  scene.remove(old.g);if(old.parts)old.parts.forEach(q=>scene.remove(q));const i=EN.indexOf(old);if(i>=0)EN.splice(i,1);
  const e=mkEntity(m,ti,pos,true);e.hp=Math.max(1,Math.min(100,r.hp||100));R.av[m.id]=e;R.bots.push(e)}));
 rebuildTargets();if(!R.ivb&&R.bots.length)R.ivb=setInterval(botTick,170);toast('房主離開，由你接手運算 AI')}
function nextHost(R){let best=null;const now=performance.now();for(const k in R.av){const e=R.av[k];if(e.isBot||e.bot||e.gone||!e.rp||!e.rp.got||e.rp.st===1||now-(e.rp.t||0)>8000)continue;if(!best||k<best)best=k}return best}""")
rep("""function avatarDie(e,byMe){if(e.dead||e.gone)return;e.dead=true;e.deadT=0;try{startDeath(e)}catch(_){}rebuildTargets();""",
    """function avatarDie(e,byMe){if(e.dead||e.gone)return;e.dead=true;e.deadT=0;try{startDeath(e)}catch(_){}rebuildTargets();
 if(RAID&&RAID.tdm&&window.TDM){TDM.body(e,RAID);const R=RAID;if(R.lastHit[e.pid]&&performance.now()-R.lastHit[e.pid]<4500&&e.team!==R.team&&!e.isBot){const hd=!!R.lastHead;setTimeout(()=>{if(RAID===R&&!R.dead)creditKill(e,hd)},3000)}return}""")
rep("""rebuildTargets();if(typeof from==='string')sendKC(from,e.pid,head);
  const g=gridNew(6,4)""","""rebuildTargets();if(typeof from==='string')sendKC(from,e.pid,head);
  if(RAID&&RAID.tdm&&window.TDM){TDM.body(e,RAID);return}
  const g=gridNew(6,4)""")
rep("""function hear(b0,x,z,team,force){const e=b0,b=e.bot;if(!b||e.dead||e.gone)return;if(team!==undefined&&team===e.team)return;if(b.tgt)return;""",
    """function hear(b0,x,z,team,force){const e=b0,b=e.bot;if(!b||e.dead||e.gone)return;if(team!==undefined&&team===e.team)return;if(b.tgt)return;
 if(RAID&&RAID.tdm){const d=Math.hypot(e.g.position.x-x,e.g.position.z-z);if(d<(force?200:95)&&(!b.invest||force||Math.random()<.5)){b.invest={x:x+rnd(-4,4),z:z+rnd(-4,4),exp:performance.now()+12000};b.mode='invest';b.act=null;b.dest2=null}return}""")
rep("""if(s&&isL&&!s.hum)sqTick(s,e,dt);""","""if(s&&isL&&!s.hum&&!R.tdm)sqTick(s,e,dt);""")
rep("""  else if(b.act==='look'){b.wait-=dt;lookAround(e,dt);if(b.wait<=0)b.act=null}""",
    """  else if(b.act==='look'){b.wait-=dt;lookAround(e,dt);if(b.wait<=0)b.act=null}
  else if(R.tdm)tdmMove(e,dt)""")
rep("""// 在某地點附近搜箱子；沒得搜就在附近警戒走動""",
    """// 5v5：沿著分配到的路線推進（北巷／中路／南街），每隔一段時間直接摸向某個敵人的大概位置；後期人少時更積極
function foeNear(e){const R=RAID,p=e.g.position;let best=null,bd=1e9;const add=(x,z)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<bd){bd=d;best={x,z}}};
 if(running&&!P.dead&&P.team!==e.team)add(P.pos.x,P.pos.z);for(const k in R.av){const o=R.av[k];if(o===e||o.dead||o.gone||o.team===e.team)continue;add(o.g.position.x,o.g.position.z)}return best}
function tdmMove(e,dt){const b=e.bot;if(!b.lane){b.lane=TDM.lanePath(e.team,b.slot!=null?b.slot:(parseInt(String(e.pid).replace(/\\D/g,''))||0));b.li=0;b.huntT=rnd(35,55)}
 b.huntT-=dt;if(b.huntT<=0||(b.li>=b.lane.length&&!b.dest2)){const R=RAID;let n=0;for(const k in R.av){const o=R.av[k];if(o.team!==e.team&&!o.dead&&!o.gone)n++}if(running&&!P.dead&&P.team!==e.team)n++;
  b.huntT=n<=2?rnd(8,14):rnd(20,32);const t=foeNear(e);if(t){const k=n<=2?6:12;b.dest2={x:t.x+rnd(-k,k),z:t.z+rnd(-k,k)}}}
 const tg=b.dest2||b.lane[Math.min(b.li,b.lane.length-1)];if(!tg)return;const d=travel(e,tg.x,tg.z,e.speed*(b.dest2?1.05:.95),dt);b.cr=0;
 if(d<3){if(b.dest2){b.dest2=null;b.act='look';b.wait=rnd(1.2,2.5);b.lookA=e.face||0}else{b.li++;if(Math.random()<.45){b.act='look';b.wait=rnd(.6,1.6);b.lookA=e.face||0}}}}
// 在某地點附近搜箱子；沒得搜就在附近警戒走動""")
rep("""R.bots.forEach(e=>{const t=room.teams[e.team];const hum=t.m.find(m=>m.u);if(hum)e.bot.leaderId=hum.u});""",
    """R.bots.forEach(e=>{const t=room.teams[e.team];const hum=t.m.find(m=>m.u);if(hum&&!tdm)e.bot.leaderId=hum.u;if(tdm){e.bot.slot=t.m.findIndex(m=>m.id===e.pid);e.face=e.g.rotation.y=e.team===0?Math.PI/2:-Math.PI/2}});""")
rep("""  if(R.isHost){const o={};R.bots.forEach(e=>{o[e.pid]={x:+e.g.position.x.toFixed(2),y:0,z:+e.g.position.z.toFixed(2),yaw:0,pit:0,mv:0,cr:0,hp:e.dead?0:1,st:e.dead?2:1}});db.put('rooms/'+R.rid+'/bots',o);setTimeout(()=>{try{db.del('rooms/'+R.rid)}catch(e){}},15000)}}catch(e){}""",
    """  const nh=R.tdm&&R.isHost?nextHost(R):null;if(nh)db.put('rooms/'+R.rid+'/host',nh);
  else if(R.isHost){const o={};R.bots.forEach(e=>{o[e.pid]={x:+e.g.position.x.toFixed(2),y:0,z:+e.g.position.z.toFixed(2),yaw:0,pit:0,mv:0,cr:0,hp:e.dead?0:1,st:e.dead?2:1}});db.put('rooms/'+R.rid+'/bots',o);setTimeout(()=>{try{db.del('rooms/'+R.rid)}catch(e){}},R.tdm?60000:15000)}}catch(e){}""")
rep("""window.RN={start,createRoom,onResume,tryResume,get raid(){return RAID},BW,NAMES};""",
    """window.RN={start,createRoom,onResume,tryResume,get raid(){return RAID},BW,NAMES,navGet:()=>CG,navSet:c=>{CG=c}};""")

# ===== 新區塊 =====
blk=open(os.path.join(D,'tdm.js'),encoding='utf8').read()
i=s.rindex('</body>')
s=s[:i]+blk+'\n'+s[i:]
open(p,'w',encoding='utf8').write(s);print('patched ok')
