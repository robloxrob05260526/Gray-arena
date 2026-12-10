// ================= 自然動作 M5.1：Quaternius UAL（CC0）動作重定向到 Mixamo 骨架 =================
// art/anim/soldier_anim.json：Idle/Walk/Jog/Sprint/CrIdle/CrWalk/Air/Death，由 tools/pipeline/anim/retarget.js 產生。
// 依「實際移動方向」選動作：前進/後退（倒放）、側移時下半身轉向移動方向、上半身仍朝槍口；步頻跟速度同步，減少滑步。
let SGRIP=null;
function decI16(b,sc){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/sc;return o}
function soldierClips(J){const out=[];for(const n in J.clips){const c=J.clips[n],T=[],tm=new Float32Array(c.n);for(let i=0;i<c.n;i++)tm[i]=Math.min(c.d,i/30);
  for(const b in c.q)T.push(new THREE.QuaternionKeyframeTrack('mixamorig'+b+'.quaternion',tm,decI16(c.q[b],32767)));
  for(const b in (c.f||{}))T.push(new THREE.QuaternionKeyframeTrack('mixamorig'+b+'.quaternion',[0],c.f[b]));
  T.push(new THREE.VectorKeyframeTrack('mixamorigHips.position',tm,decI16(c.p,100)));const clip=new THREE.AnimationClip(n,c.d,T);clip.userData={o:c.o||0};out.push(clip)}
 if(J.grip){SGRIP=[];for(const b in J.grip){const q=J.grip[b];SGRIP.push(['Right'+b.slice(5),new THREE.Quaternion(q[0],q[1],q[2],q[3])],['Left'+b.slice(5),new THREE.Quaternion(q[0],-q[1],-q[2],q[3])])}}
 return out}
function loadSoldierAnims(g){return fetch('art/anim/soldier_anim.json').then(r=>r.ok?r.json():null).then(J=>{if(J&&J.clips&&J.clips.Jog){g.animations=soldierClips(J);window.SOLDIER_ANIM=1}}).catch(e=>{console.warn('anim',e)})}
const LOCO=['Walk','Jog','Sprint','CrWalk'],LOCOC={Walk:.75,Jog:1.07,Sprint:1.5,CrWalk:.5},LOCOV={Walk:1.03,Jog:5.67,Sprint:8.7,CrWalk:.79};
function setupSoldierActions(mixer,A){for(const k in A){const a=A[k];if(k==='Death'){a.stop();a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}else if(LOCO.includes(k))a.timeScale=0}}
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const _YQ=new THREE.Quaternion(),_YQ2=new THREE.Quaternion(),_YQ3=new THREE.Quaternion(),_YV=new THREE.Vector3(),_YR=new THREE.Vector3();
function wRot(b,axis,a){if(!b||!a)return;_YQ.setFromAxisAngle(axis,a);b.getWorldQuaternion(_YQ2);_YQ.multiply(_YQ2);b.parent.getWorldQuaternion(_YQ3);b.quaternion.copy(_YQ3.invert().multiply(_YQ));b.updateMatrixWorld(true)}
function animSoldier2(s,dt,spd,combat,aimPitch,crouch,full){
 const A=s.A,g=s.g,p=g.position;if(s.dA&&!s.dead){s.dA.stop();s.dA=null}
 if(!s.lp){s.lp=p.clone();s.vx=s.vz=s.vy=0;s.ph=Math.random();s.hy=0;s.cw=crouch?1:0;s.air=0;s.mv=0;s.bk=0;s.lw={}}
 // 實際速度（位置差分），瞬移時歸零
 let vx=0,vz=0,vy=0;if(dt>1e-4){vx=(p.x-s.lp.x)/dt;vz=(p.z-s.lp.z)/dt;vy=(p.y-s.lp.y)/dt}s.lp.copy(p);
 if(dt>.6||vx*vx+vz*vz>196){vx=vz=vy=0}
 const kv=Math.min(1,dt*9);s.vx+=(vx-s.vx)*kv;s.vz+=(vz-s.vz)*kv;s.vy+=(vy-s.vy)*Math.min(1,dt*6);
 const mvd=Math.hypot(s.vx,s.vz);let v=spd>.25?(mvd>.2?clamp(mvd,spd*.45,spd*1.15):spd*.45):(mvd>.7?mvd:0);
 s.mv+=(v-s.mv)*Math.min(1,dt*7);v=s.mv;
 s.cw+=((crouch?1:0)-s.cw)*Math.min(1,dt*7);const cw=s.cw;
 s.air+=((Math.abs(s.vy)>2.2&&!crouch?1:0)-s.air)*Math.min(1,dt*6);const air=A.Air?s.air:0;
 // 移動方向（角色本地座標，+Z 為正前方）
 const yaw=g.rotation.y,sy=Math.sin(yaw),cy=Math.cos(yaw);let th=0;
 if(mvd>.25){const lx=s.vx*cy-s.vz*sy,lz=s.vx*sy+s.vz*cy;th=Math.atan2(lx,lz)}
 const at=Math.abs(th);if(s.bk){if(at<1.75)s.bk=0}else if(at>2.0&&mvd>.25)s.bk=1;
 const dirS=s.bk?-1:1;let hy=s.bk?th-Math.sign(th)*Math.PI:th;hy=clamp(hy,-1.05,1.05);
 const m=sstep(.15,.7,v);s.hy+=(hy*m-s.hy)*Math.min(1,dt*8);
 // 權重
 const wj=sstep(1.7,3.8,v),ws=sstep(5.2,6.4,v),st=1-cw,W={Idle:st*(1-m),Walk:st*m*(1-wj),Jog:st*m*wj*(1-ws),Sprint:st*m*wj*ws,CrIdle:cw*(1-m),CrWalk:cw*m,Air:0};
 if(air>0){for(const k in W)W[k]*=1-air;W.Air=air}
 const cW=LOCOC.Walk*clamp(v/LOCOV.Walk,.7,1.9),cJ=LOCOC.Jog*clamp(v/LOCOV.Jog,.72,1.2),cS=LOCOC.Sprint*clamp(v/LOCOV.Sprint,.75,1.1),cC=LOCOC.CrWalk*clamp(v/LOCOV.CrWalk,.8,2.6);
 const cad=lerp(lerp(lerp(cW,cJ,wj),cS,ws),cC,cw)*(s.bk?.9:1);if(m>0)s.ph+=cad*dt*dirS;s.ph-=Math.floor(s.ph);
 for(const k in A){if(k==='Death')continue;const a=A[k],w=W[k]||0;a.setEffectiveWeight(w);if(LOCO.includes(k)){const c=a.getClip();let t=s.ph+(c.userData?c.userData.o:0);t-=Math.floor(t);a.time=t*c.duration}}
 s.mixer.update(dt);
 s.ready=lerp(s.ready,combat?1:0,Math.min(1,dt*6));s.aimP=lerp(s.aimP,aimPitch,Math.min(1,dt*8));
 const r=s.ready,B=s.B,vis=g.visible&&s.gunG.visible;
 // 下半身轉向移動方向，脊椎反向扭回來，上半身朝前／朝槍口
 if(vis&&B.Hips&&Math.abs(s.hy)>.02){g.updateMatrixWorld(true);wRot(B.Hips,UPV,s.hy);wRot(B.Spine,UPV,-s.hy*.4);wRot(B.Spine1,UPV,-s.hy*.3);wRot(B.Spine2,UPV,-s.hy*.3)}
 // 蹲姿舉槍時把駝背的上身拉直，視線才對得上準星
 if(vis&&B.Neck&&r*cw>.02){g.updateMatrixWorld(true);B.Hips.getWorldPosition(_A);B.Neck.getWorldPosition(_B);_B.sub(_A);_YR.set(1,0,0).applyQuaternion(g.quaternion);_YV.set(0,0,1).applyQuaternion(g.quaternion);const fix=(Math.atan2(_B.dot(_YV),_B.y)-.22)*r*cw;if(fix>0){wRot(B.Spine,_YR,-fix*.5);wRot(B.Spine1,_YR,-fix*.5)}}
 if(vis&&B.Spine1&&full&&r>.05){g.updateMatrixWorld(true);_YR.set(1,0,0).applyQuaternion(g.quaternion);const pa=-s.aimP*r;wRot(B.Spine1,_YR,pa*.3);wRot(B.Spine2,_YR,pa*.3)}
 // 槍跟著胸口走（蹲下、衝刺前傾、步伐起伏），不再固定在腰間高度
 g.updateMatrixWorld(true);let ox=0,oy=0,oz=0;
 if(B.Spine2&&s.sp0){B.Spine2.getWorldPosition(_YV);g.worldToLocal(_YV);ox=(_YV.x-s.sp0.x)*.8;oy=_YV.y-s.sp0.y;oz=_YV.z-s.sp0.z}else oy=-(cw*.35);
 // 模型正面是 +Z、右手在 -X：低姿警戒時槍斜放胸前，戰鬥時槍托抵右肩、槍身與視線同高
 const pis=s.lhZ<.05,gy=lerp(1.13,pis?1.38:1.42,r),gz=lerp(.24,pis?.42:.34,r),gx=lerp(-.1,pis?-.03:-.11,r);s.gunG.position.set(gx+ox,gy+oy,gz+oz);
 const spr=W.Sprint*(1-r);s.gunG.rotation.set(lerp(.6,-s.aimP,r)+spr*.25,lerp(.55,0,r)+spr*.25,lerp(-.15,0,r));
 if(!vis){g.updateMatrixWorld(true);return}
 g.updateMatrixWorld(true);
 _GRIP.set(0,-.07,-.03);s.gunG.localToWorld(_GRIP);_HG.set(0,-.03,s.lhZ);s.gunG.localToWorld(_HG);
 if(B.RightArm){_POLE.set(-.7,.75,-.25);g.localToWorld(_POLE);ik2(B.RightArm,B.RightForeArm,B.RightHand,_GRIP,_POLE);_POLE.set(.55,.7,.15);g.localToWorld(_POLE);ik2(B.LeftArm,B.LeftForeArm,B.LeftHand,_HG,_POLE)}
 if(full&&SGRIP){for(const [n,q] of SGRIP){const b=B[n];if(b){b.quaternion.copy(q);b.updateMatrixWorld(true)}}}
 if(s.flinch>0&&typeof applyFlinch==='function')applyFlinch(s);if(!full)return;const H=s.H;if(!H)return;B.Head.getWorldPosition(_A);_A.y+=.08;H.head.position.copy(_A);H.head.quaternion.copy(g.quaternion);H.head.updateMatrix();H.head.updateMatrixWorld(true);
 B.Spine1.getWorldPosition(_A);B.Neck.getWorldPosition(_B);segBox(H.torso,_A,_B,.32);B.Hips.getWorldPosition(_A);H.pelvis.position.copy(_A);H.pelvis.quaternion.copy(g.quaternion);H.pelvis.updateMatrix();H.pelvis.updateMatrixWorld(true);
 B.LeftUpLeg.getWorldPosition(_A);B.LeftLeg.getWorldPosition(_B);segBox(H.lt,_A,_B,.05);B.LeftFoot.getWorldPosition(_C);segBox(H.ls,_B,_C,.05);
 B.RightUpLeg.getWorldPosition(_A);B.RightLeg.getWorldPosition(_B);segBox(H.rt,_A,_B,.05);B.RightFoot.getWorldPosition(_C);segBox(H.rs,_B,_C,.05);
 B.LeftArm.getWorldPosition(_A);B.LeftForeArm.getWorldPosition(_B);segBox(H.la,_A,_B,.02);B.RightArm.getWorldPosition(_A);B.RightForeArm.getWorldPosition(_B);segBox(H.ra,_A,_B,.02)}
// 倒地：播放倒地動作（往後倒），槍照舊脫手掉地
function deathAnimStart(e){const a=e.A&&e.A.Death;if(!a)return false;for(const k in e.A)if(k!=='Death')e.A[k].fadeOut(.15);a.reset();a.setEffectiveWeight(1);a.timeScale=1.25;a.fadeIn(.12);a.play();e.dA=a;
 if(e.hitDir){const want=Math.atan2(-e.hitDir.x,-e.hitDir.z);let d=want-e.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));e.dYaw=clamp(d,-1,1)}return true}
