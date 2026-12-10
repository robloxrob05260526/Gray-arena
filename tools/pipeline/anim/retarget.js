// Retarget Quaternius UAL (CC0) clips onto the game's Mixamo skeleton (soldier.glb).
const fs=require('fs');const {load,pose,worlds,THREE}=require('./glb');
const [,,SRC,TGT,OUT]=process.argv;
const U=load(SRC),S=load(TGT);
const M='mixamorig:';
const map={pelvis:'Hips',spine_01:'Spine',spine_02:'Spine1',spine_03:'Spine2',neck_01:'Neck',Head:'Head'};
for(const [s,t] of [['l','Left'],['r','Right']]){
  Object.assign(map,{['clavicle_'+s]:t+'Shoulder',['upperarm_'+s]:t+'Arm',['lowerarm_'+s]:t+'ForeArm',['hand_'+s]:t+'Hand',
    ['thigh_'+s]:t+'UpLeg',['calf_'+s]:t+'Leg',['foot_'+s]:t+'Foot',['ball_'+s]:t+'ToeBase'});
  for(const f of ['index','middle','ring','pinky','thumb'])for(let k=1;k<=3;k++)map[`${f}_0${k}_${s}`]=t+'Hand'+f[0].toUpperCase()+f.slice(1)+k;
}
const CLIPS={Idle:'Idle_Loop',Walk:'Walk_Loop',Jog:'Jog_Fwd_Loop',Sprint:'Sprint_Loop',CrIdle:'Crouch_Idle_Loop',CrWalk:'Crouch_Fwd_Loop',Air:'Jump_Loop',Death:'Death01',Grip:'Pistol_Idle_Loop'};
const FPS=30;
const rotOf=m=>{const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.decompose(p,q,s);return q};
const posOf=m=>new THREE.Vector3().setFromMatrixPosition(m);
const Ur=worlds(U,pose(U,null,0)),Sr=worlds(S,pose(S,null,0));
const Rfix=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI),RfixI=Rfix.clone().invert();
const hipsT=S.byName[M+'Hips'],pelU=U.byName.pelvis;
const k=posOf(Sr[hipsT.i]).y/posOf(Ur[pelU.i]).y;
// target bones in hierarchy order
const order=[];(function walk(i){order.push(i);S.nodes[i].children.forEach(walk)})(hipsT.i);
const inv={};for(const s in map)inv[M+map[s]]=s;
const out={k,clips:{}};
for(const [name,src] of Object.entries(CLIPS)){
  const a=U.anims.find(x=>x.name===src);if(!a)throw src;
  const n=Math.max(2,Math.round(a.dur*FPS)+1);const tracks={};const hp=[];let best=-1e9,bo=0;
  for(let f=0;f<n;f++){const t=Math.min(a.dur,f/FPS);
    const W=worlds(U,pose(U,a,t));const TW={};
    for(const i of order){const nd=S.nodes[i];const par=nd.parent;
      const parW=TW[par]||rotOf(Sr[par]);
      let w;const s=inv[nd.name];
      if(s){const si=U.byName[s].i;w=Rfix.clone().multiply(rotOf(W[si])).multiply(rotOf(Ur[si]).invert()).multiply(RfixI).multiply(rotOf(Sr[i]))}
      else w=parW.clone().multiply(nd.r);
      TW[i]=w;
      if(s){const loc=parW.clone().invert().multiply(w);(tracks[nd.name.slice(M.length)]||(tracks[nd.name.slice(M.length)]=[])).push(...loc.toArray())}
    }
    {const lf=posOf(W[U.byName.foot_l.i]),rf=posOf(W[U.byName.foot_r.i]);const df=lf.z-rf.z;if(df>best){best=df;bo=t/a.dur}}
    const d=posOf(W[pelU.i]).sub(posOf(Ur[pelU.i])).applyQuaternion(Rfix).multiplyScalar(k);
    const wp=posOf(Sr[hipsT.i]).add(d);const loc=wp.applyMatrix4(Sr[hipsT.parent].clone().invert());hp.push(...loc.toArray());
  }
  // ensure quaternion continuity
  for(const b in tracks){const q=tracks[b];for(let f=1;f<n;f++){let d=0;for(let c=0;c<4;c++)d+=q[f*4+c]*q[f*4-4+c];if(d<0)for(let c=0;c<4;c++)q[f*4+c]*=-1}}
  const enc=(arr,sc)=>Buffer.from(new Int16Array(arr.map(x=>Math.max(-32767,Math.min(32767,Math.round(x*sc))))).buffer).toString('base64');
  const isF=b=>/Hand(Index|Middle|Ring|Pinky|Thumb)/.test(b);
  if(name==='Grip'){out.grip=Object.fromEntries(Object.entries(tracks).filter(([b])=>isF(b)&&b.startsWith('Right')).map(([b,q])=>[b,q.slice(0,4).map(x=>+x.toFixed(4))]));continue}
  out.clips[name]={d:+a.dur.toFixed(4),n,o:+bo.toFixed(3),q:Object.fromEntries(Object.entries(tracks).filter(([b])=>!isF(b)).map(([b,q])=>[b,enc(q,32767)])),f:Object.fromEntries(Object.entries(tracks).filter(([b])=>isF(b)).map(([b,q])=>[b,q.slice(0,4).map(x=>+x.toFixed(4))])),p:enc(hp,100)};
}
fs.writeFileSync(OUT,JSON.stringify(out));console.log('k',k.toFixed(3),'bytes',fs.statSync(OUT).size);
