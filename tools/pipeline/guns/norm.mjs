// Stage 1: bake transforms, orient (table), scale to real length, origin at grip -> out/<k>.glb + meta
import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {join,compactPrimitive,flatten,clearNodeTransform,prune,dedup,weld,simplify,textureCompress,resample} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const T=JSON.parse(fs.readFileSync('table.json','utf8'));
const only=process.argv.slice(2);fs.mkdirSync('out',{recursive:true});
function mul(a,v){return [a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]]}
const AX={'+x':[1,0,0],'-x':[-1,0,0],'+y':[0,1,0],'-y':[0,-1,0],'+z':[0,0,1],'-z':[0,0,-1]};
for(const k in T){if(only.length&&!only.includes(k))continue;const t=T[k];const d=await io.read(`dl/${k}.glb`);const r=d.getRoot();
 // remove unwanted meshes by regex
 if(t.drop){const re=new RegExp(t.drop,'i');for(const n of r.listNodes()){if(n.getMesh()&&re.test(n.getName()+' '+n.getMesh().getName())){n.setMesh(null)}}}
 await d.transform(prune());
 await d.transform(flatten());for(const n of r.listNodes())if(n.getMesh())clearNodeTransform(n);
 // rows of rotation: new X = src axis t.x, new Y = t.y, new Z = t.z (muzzle toward -Z)
 const R=[...AX[t.x],...AX[t.y],...AX[t.z]];
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){for(const sem of ['POSITION','NORMAL']){const a=p.getAttribute(sem);if(!a)continue;const e=[];for(let i=0;i<a.getCount();i++){a.getElement(i,e);a.setElement(i,mul(R,e))}}
  const tg=p.getAttribute('TANGENT');if(tg){const e=[];for(let i=0;i<tg.getCount();i++){tg.getElement(i,e);const v=mul(R,e);tg.setElement(i,[v[0],v[1],v[2],e[3]*(det(R))])}}
  const det3=det(R);if(det3<0){const ix=p.getIndices();if(ix){const e=[];for(let i=0;i<ix.getCount();i+=3){const a0=ix.getScalar(i+1),a1=ix.getScalar(i+2);ix.setScalar(i+1,a1);ix.setScalar(i+2,a0)}}}}
 for(const n of r.listNodes()){n.setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1])}
 let b=getBounds(r.listScenes()[0]);let s=t.len/(b.max[2]-b.min[2]);

 // stray-part removal: components far from the gun's centre plane (x)
 {const comps=[];for(const m of r.listMeshes())for(const p of m.listPrimitives()){const pos=p.getAttribute('POSITION'),ix=p.getIndices(),N=pos.getCount();const P=new Int32Array(N).map((_,i)=>i);const f=i=>{while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i};
   for(let i=0;i<ix.getCount();i+=3){const a=f(ix.getScalar(i)),b=f(ix.getScalar(i+1)),c=f(ix.getScalar(i+2));P[b]=a;P[f(c)]=a}
   const C=new Map(),e=[];for(let i=0;i<N;i++){const rt=f(i);pos.getElement(i,e);let c=C.get(rt);if(!c){c={n:0,x0:1e9,x1:-1e9,p,rt};C.set(rt,c);comps.push(c)}c.n++;c.x0=Math.min(c.x0,e[0]);c.x1=Math.max(c.x1,e[0])}p._f=f;p._C=C}
  const W=comps.map(c=>[(c.x0+c.x1)/2,c.n]).sort((a,b)=>a[0]-b[0]);const tot=W.reduce((a,b)=>a+b[1],0);let acc=0,med=0;for(const [x,n] of W){acc+=n;if(acc>=tot/2){med=x;break}}
  const tol=(t.tol||0.05)/s;let dropped=0;
  for(const m of r.listMeshes())for(const p of m.listPrimitives()){const ix=p.getIndices(),keep=[];for(let i=0;i<ix.getCount();i+=3){const c=p._C.get(p._f(ix.getScalar(i)));if(Math.abs((c.x0+c.x1)/2-med)>tol){dropped++;continue}keep.push(ix.getScalar(i),ix.getScalar(i+1),ix.getScalar(i+2))}
   ix.setArray(new Uint32Array(keep));compactPrimitive(p)}
  if(dropped)console.log(k,'dropped stray tris',dropped);b=getBounds(r.listScenes()[0]);b.min[0]=b.max[0]=med}
 const L=b.max[2]-b.min[2];s=t.len/L;
 // origin = muzzle bore point (min z, mean y of the muzzle tip); +Z toward stock
 let sy=0,sn=0;{const e=[];for(const m of r.listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION'),ix=p.getIndices();for(let i=0;i<ix.getCount();i++){a.getElement(ix.getScalar(i),e);if(e[2]<b.min[2]+L*.012){sy+=e[1];sn++}}}}const gz=b.min[2],gy=sn?sy/sn:0,cx=b.min[0];
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION');const e=[];for(let i=0;i<a.getCount();i++){a.getElement(i,e);a.setElement(i,[(e[0]-cx)*s,(e[1]-gy)*s,(e[2]-gz)*s])}}
 // mag node naming
 if(t.mag){const re=new RegExp(t.mag,'i');for(const n of r.listNodes())if(n.getMesh()&&re.test(n.getName()+' '+n.getMesh().getName()))n.setName('MAG_'+n.getName())}
 // merge everything except mag / sight parts to cut draw calls
 {const keep=/^MAG_|Sights_0|Ironsight|IronSight|RearSight|FrontSight|FS_low|Sight1|Sight2|SightBlock|SightYoke/;for(const n of r.listNodes()){if(n.getMesh()&&!keep.test(n.getName())){n.setName('');n.getMesh().setName('')}}
  const sc0=r.listScenes()[0],G=d.createNode('G');for(const n of [...sc0.listChildren()]){sc0.removeChild(n);G.addChild(n)}sc0.addChild(G);
  await d.transform(join({keepNamed:true}))}
 // double-sided off, simplify, textures
 for(const mt of r.listMaterials())mt.setDoubleSided(false);
 await d.transform(dedup(),weld({tolerance:0.0001}),simplify({simplifier:MeshoptSimplifier,ratio:t.ratio||1,error:0.0004}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[t.tex||1024,t.tex||1024],quality:82}));
 b=getBounds(r.listScenes()[0]);let tris=0;for(const m of r.listMeshes())for(const p of m.listPrimitives())tris+=p.getIndices().getCount()/3;
 await io.write(`out/${k}.glb`,d);console.log(k,'tris',tris,'bounds',b.min.map(v=>v.toFixed(3)).join(','),'..',b.max.map(v=>v.toFixed(3)).join(','),(fs.statSync(`out/${k}.glb`).size/1024|0)+'KB')}
function det(R){return R[0]*(R[4]*R[8]-R[5]*R[7])-R[1]*(R[3]*R[8]-R[5]*R[6])+R[2]*(R[3]*R[7]-R[4]*R[6])}
