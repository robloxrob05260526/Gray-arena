#!/usr/bin/env python3
"""Re-runnable: install natural soldier animations (M5.1) into index.html. Usage: patch.py index.html"""
import sys,os
p=sys.argv[1];s=open(p,encoding='utf8').read()
if 'function animSoldier2(' in s: sys.exit('already patched')
code=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'anim.js'),encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'expected {n} got {c}: {a[:80]}')
    s=s.replace(a,b)
# 1) load retargeted clips before resolving
rep("new THREE.GLTFLoader().parse(t,'',g=>{SOLDIER=g;onP&&onP(1);res(true)}","new THREE.GLTFLoader().parse(t,'',g=>{loadSoldierAnims(g).then(()=>{SOLDIER=g;onP&&onP(1);res(true)})}")
# 2) action setup + standing chest reference in makeSoldier
rep(" mixer.update(Math.random()*2);\n const gunG=new THREE.Group();g.add(gunG);",
    " if(window.SOLDIER_ANIM)setupSoldierActions(mixer,A);mixer.update(Math.random()*2);let sp0=null;if(B.Spine2){g.updateMatrixWorld(true);sp0=new THREE.Vector3();B.Spine2.getWorldPosition(sp0);g.worldToLocal(sp0)}\n const gunG=new THREE.Group();g.add(gunG);")
rep("wt:{Idle:1,Walk:0,Run:0},aimP:0,","wt:{Idle:1,Walk:0,Run:0},sp0,aimP:0,")
# soldier.glb mesh faces -Z but movement, gun and remote yaw all treat +Z as forward: turn the model around
rep("const root=THREE.SkeletonUtils.clone(SOLDIER.scene),g=new THREE.Group();g.add(root);","const root=THREE.SkeletonUtils.clone(SOLDIER.scene),g=new THREE.Group();g.add(root);if(window.SOLDIER_ANIM)root.rotation.y=Math.PI;")
# 3) dispatch + new code before animSoldier
rep("function animSoldier(s,dt,spd,combat,aimPitch,crouch,full){\n",code+"\nfunction animSoldier(s,dt,spd,combat,aimPitch,crouch,full){if(s.A&&s.A.Jog)return animSoldier2(s,dt,spd,combat,aimPitch,crouch,full);\n")
# 4) death clip
rep("function startDeath(e){e.fallAx=new THREE.Vector3().crossVectors(UPV,e.hitDir||_A.set(0,0,1)).normalize();e.baseQ=e.g.quaternion.clone();",
    "function startDeath(e){e.fallAx=new THREE.Vector3().crossVectors(UPV,e.hitDir||_A.set(0,0,1)).normalize();e.baseQ=e.g.quaternion.clone();try{if(deathAnimStart(e))e.fallAx=null}catch(err){console.warn('death',err)}")
rep("function updDeath(e,dt){const k=Math.min(1,e.deadT*1.8),es=k<1?k*k*(3-2*k):1;if(e.fallAx){_Q1.setFromAxisAngle(e.fallAx,es*1.5);e.g.quaternion.copy(_Q1).multiply(e.baseQ)}e.g.position.y=e.y0+.12*es;\n if(e.B){",
    "function updDeath(e,dt){const k=Math.min(1,e.deadT*1.8),es=k<1?k*k*(3-2*k):1;if(e.dA){if(e.dYaw&&e.deadT<.35){e.g.rotation.y+=e.dYaw*dt/.35}e.mixer.update(dt)}else{if(e.fallAx){_Q1.setFromAxisAngle(e.fallAx,es*1.5);e.g.quaternion.copy(_Q1).multiply(e.baseQ)}e.g.position.y=e.y0+.12*es}\n if(e.B&&!e.dA){")
rep("if(e.deadT<1.6){e.deadT+=dt;updDeath(e,dt)}","if(e.deadT<2.1){e.deadT+=dt;updDeath(e,dt)}")
rep("if(e.deadT<1.6){e.deadT+=dt;try{updDeath(e,dt)}catch(_){}}","if(e.deadT<2.1){e.deadT+=dt;try{updDeath(e,dt)}catch(_){}}")
# 5) world guns built from silhouettes use [face, edge] material arrays; merging dropped the groups so 3rd-person guns rendered invisible
rep("  if(!byMat.has(o.material))byMat.set(o.material,[]);byMat.get(o.material).push(g);rm.push(o)});",
    "  if(Array.isArray(o.material)){(g.groups.length?g.groups:[{start:0,count:g.index.count,materialIndex:0}]).forEach(gr=>{const mt=o.material[gr.materialIndex||0];if(!mt||!gr.count)return;const sub=g.clone();sub.setIndex(Array.from(g.index.array.slice(gr.start,gr.start+gr.count)));sub.clearGroups();if(!byMat.has(mt))byMat.set(mt,[]);byMat.get(mt).push(sub)});g.dispose();rm.push(o);return}\n  if(!byMat.has(o.material))byMat.set(o.material,[]);byMat.get(o.material).push(g);rm.push(o)});")
rep(" dead.forEach(o=>o.parent.remove(o));if(rm.length<2)return;rm.forEach(o=>o.parent.remove(o));"," dead.forEach(o=>o.parent.remove(o));if(rm.length<2&&!(rm[0]&&Array.isArray(rm[0].material)))return;rm.forEach(o=>o.parent.remove(o));")
# 6) gear that read as unnatural: boonie hat floating over the helmet, box over the face, neck donut
rep("  put(N,GTOR,M.scarf,0,.03,.01,.095,.095,.08,Math.PI/2);put(H,GBOX,M.scarf,0,.04,.1,.16,.1,.05);\n  put(H,GCYL,M.scarf,0,.155,.0,.2,.012,.2);put(H,GCYL,M.scarf,0,.2,.0,.135,.08,.135)}",
    "  put(N,GTOR,M.scarf,0,.0,.0,.075,.075,.05,Math.PI/2)}")
rep("  put(H,GBOX,M.mask,0,.035,.105,.15,.12,.04);put(C,GBOX,M.mask,0,-.12,-.29,.18,.24,.09);","  put(C,GBOX,M.mask,0,-.12,-.29,.18,.24,.09);")
open(p,'w',encoding='utf8').write(s);print('patched')
