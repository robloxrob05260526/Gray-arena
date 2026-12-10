// Loot container builder: normalize (orient front->+Z, real size, origin bottom-centre), split moving part (lid/door/drawer) into node "P" with pivot at hinge, rest into "B"; simplify; webp.
import {NodeIO,getBounds,Primitive} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {join,flatten,clearNodeTransform,prune,dedup,weld,simplify,textureCompress,quantize,unweld} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const T=JSON.parse(fs.readFileSync('ctable.json','utf8'));const only=process.argv.slice(2);fs.mkdirSync('out',{recursive:true});const META={};
if(fs.existsSync('out/meta.json'))Object.assign(META,JSON.parse(fs.readFileSync('out/meta.json','utf8')));
for(const k in T){if(only.length&&!only.includes(k))continue;const t=T[k];const d=await io.read(`../cx/dl/${t.src}.glb`);const r=d.getRoot();
 for(const n of r.listNodes())n.setSkin(null);for(const m of r.listMeshes())for(const p of m.listPrimitives()){for(const sm of p.listSemantics())if(/JOINTS|WEIGHTS|TEXCOORD_[1-9]|COLOR_|TANGENT/.test(sm))p.setAttribute(sm,null);p.listTargets().forEach(x=>p.removeTarget(x))}
 for(const a of r.listAnimations())a.dispose();
 if(t.drop){const re=new RegExp(t.drop);for(const n of r.listNodes())if(n.getMesh()&&re.test(n.getName()+'|'+n.getMesh().listPrimitives().map(p=>p.getMaterial()?.getName()).join(',')))n.setMesh(null)}
 // keep only nodes inside a source-space box (multi-object scenes)
 if(t.keepBox){for(const n of r.listNodes()){if(!n.getMesh())continue;const b=getBounds(n),c=b.min.map((v,i)=>(v+b.max[i])/2);if(!c.every((v,i)=>v>=t.keepBox[0][i]&&v<=t.keepBox[1][i]))n.setMesh(null)}}
 await d.transform(prune());await d.transform(flatten());for(const n of r.listNodes())if(n.getMesh())clearNodeTransform(n);
 if(t.nshift){for(const [re,dv] of Object.entries(t.nshift)){const R0=new RegExp(re);for(const n of r.listNodes()){const m=n.getMesh();if(!m||!R0.test(n.getName()))continue;const sn=new Set();for(const p of m.listPrimitives()){const at=p.getAttribute('POSITION');if(sn.has(at))continue;sn.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);at.setElement(i,[e[0]+dv[0],e[1]+dv[1],e[2]+dv[2]])}}}}}
 // tag primitives of part nodes (by name / material regex) before transforms
 const partPrims=new Set();if(t.pnodes){const re=new RegExp(t.pnodes);for(const n of r.listNodes()){const m=n.getMesh();if(!m)continue;if(re.test(n.getName()+'|'+m.getName()))m.listPrimitives().forEach(p=>partPrims.add(p))}}
 if(t.pmat){const re=new RegExp(t.pmat);for(const m of r.listMeshes())for(const p of m.listPrimitives())if(re.test(p.getMaterial()?.getName()||''))partPrims.add(p)}
 const ups={'+y':[1,0,0,0,1,0,0,0,1],'+z':[1,0,0,0,0,1,0,-1,0],'-z':[1,0,0,0,0,-1,0,1,0],'+x':[0,-1,0,1,0,0,0,0,1],'-x':[0,1,0,-1,0,0,0,0,1],'-y':[1,0,0,0,-1,0,0,0,-1]};
 const U=ups[t.up||'+y'];const a=(t.yaw||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const Y=[c,0,s,0,1,0,-s,0,c];const R=mm(Y,U);const seen=new Set();
 for(const m of r.listMeshes())for(const p of m.listPrimitives())for(const sem of ['POSITION','NORMAL','TANGENT']){const at=p.getAttribute(sem);if(!at||seen.has(at))continue;seen.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);const v=mv(R,e);at.setElement(i,sem==='TANGENT'?[v[0],v[1],v[2],e[3]]:v)}}
 let b=getBounds(r.listScenes()[0]);const W=b.max[0]-b.min[0],H=b.max[1]-b.min[1],L=b.max[2]-b.min[2];
 const S=t.dims?[t.dims[0]/W,t.dims[1]/H,t.dims[2]/L]:t.w?[t.w/W,t.w/W,t.w/W]:t.h?[t.h/H,t.h/H,t.h/H]:[t.len/L,t.len/L,t.len/L];
 const cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2,by=b.min[1];seen.clear();
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){const at=p.getAttribute('POSITION');if(!seen.has(at)){seen.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);at.setElement(i,[(e[0]-cx)*S[0],(e[1]-by)*S[1],(e[2]-cz)*S[2]])}}
  const nm=p.getAttribute('NORMAL');if(nm&&t.dims&&!seen.has(nm)){seen.add(nm);const e=[];for(let i=0;i<nm.getCount();i++){nm.getElement(i,e);const v=[e[0]/S[0],e[1]/S[1],e[2]/S[2]],l=Math.hypot(...v)||1;nm.setElement(i,v.map(x=>x/l))}}}
 b=getBounds(r.listScenes()[0]);const sz=b.max.map((v,i)=>v-b.min[i]);
 // normalized box helpers: boxes given as fractions of size: x,z in [-.5,.5], y in [0,1]
 const fr=([x,y,z])=>[x/sz[0],y/sz[1],z/sz[2]];const inB=(q,B)=>q.every((v,i)=>v>=B[0][i]&&v<=B[1][i]);
 // triangle split by box (t.tbox, fractions) or by whole primitive tags
 const scene=r.listScenes()[0];const nB=d.createNode('B'),nP=d.createNode('P'),mB=d.createMesh('B'),mP=d.createMesh('P');nB.setMesh(mB);nP.setMesh(mP);
 for(const n of r.listNodes()){const m=n.getMesh();if(!m||n===nB||n===nP)continue;for(const p of m.listPrimitives()){
   if(partPrims.has(p)){mP.addPrimitive(p);continue}
   if(t.tbox||t.nbox){const pos=p.getAttribute('POSITION');let idx=p.getIndices();const N=idx?idx.getCount():pos.getCount();const I=i=>idx?idx.getScalar(i):i;const A=[],Bv=[];const e=[0,0,0],f=[0,0,0],g=[0,0,0];
     let whole=null;if(t.nbox){const bb=[[1e9,1e9,1e9],[-1e9,-1e9,-1e9]];for(let i=0;i<pos.getCount();i++){pos.getElement(i,e);for(let j=0;j<3;j++){bb[0][j]=Math.min(bb[0][j],e[j]);bb[1][j]=Math.max(bb[1][j],e[j])}}whole=inB(fr(bb[0].map((v,j)=>(v+bb[1][j])/2)),t.nbox)}
     if(whole!==null&&!t.tbox){(whole?mP:mB).addPrimitive(p);continue}
     for(let i=0;i<N;i+=3){pos.getElement(I(i),e);pos.getElement(I(i+1),f);pos.getElement(I(i+2),g);const inn=t.tany?[e,f,g].some(v=>inB(fr(v),t.tbox)):t.tcen?inB(fr([0,1,2].map(j=>(e[j]+f[j]+g[j])/3)),t.tbox):[e,f,g].every(v=>inB(fr(v),t.tbox));(inn?A:Bv).push(I(i),I(i+1),I(i+2))}
     const mk=(arr,mesh)=>{if(!arr.length)return;const q=p.clone();q.setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(arr)).setBuffer(idx?idx.getBuffer():pos.getBuffer()));mesh.addPrimitive(q)};mk(A,mP);mk(Bv,mB);continue}
   mB.addPrimitive(p)}}
 for(const n of [...scene.listChildren()])scene.removeChild(n);for(const n of r.listNodes())if(n!==nB&&n!==nP)n.dispose();scene.addChild(nB);
 // pivot (fractions -> metres); part mesh vertices shifted so node origin = pivot
 const pv=(t.pivot||[0,1,-.5]).map((v,i)=>v*sz[i]+(i==1?0:0));
 if(mP.listPrimitives().length){seen.clear();for(const p of mP.listPrimitives()){const at=p.getAttribute('POSITION');if(seen.has(at)){continue}
   // positions may be shared with body prims: clone accessor
   const na=at.clone();p.setAttribute('POSITION',na);seen.add(na);const e=[];for(let i=0;i<na.getCount();i++){na.getElement(i,e);na.setElement(i,[e[0]-pv[0],e[1]-pv[1],e[2]-pv[2]])}}
  if(t.pclose){const [ax]=t.pclose;const c=Math.cos(ax),s=Math.sin(ax);const sn=new Set();for(const p of mP.listPrimitives())for(const sem of ['POSITION','NORMAL']){const at=p.getAttribute(sem);if(!at||sn.has(at))continue;sn.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);at.setElement(i,[e[0],e[1]*c-e[2]*s,e[1]*s+e[2]*c])}}}
  nP.setTranslation(pv);scene.addChild(nP)}
 for(const mt of r.listMaterials()){mt.setDoubleSided(!!t.ds);if(t.rough!==undefined)mt.setRoughnessFactor(t.rough);if(t.metal!==undefined)mt.setMetallicFactor(t.metal);
   if(!t.keepMR){mt.setMetallicRoughnessTexture(null);mt.setRoughnessFactor(t.rough??.7);mt.setMetallicFactor(t.metal??.2)}mt.setOcclusionTexture(null);if(!t.emis){mt.setEmissiveTexture(null);mt.setEmissiveFactor([0,0,0])}if(t.noNormal!==false)mt.setNormalTexture(null);if(mt.getAlphaMode()==='BLEND')mt.setAlphaMode('OPAQUE')}
 if(t.mod||t.lin){for(const tx of r.listTextures()){if(!r.listMaterials().some(m=>m.getBaseColorTexture()===tx))continue;let sp=sharp(Buffer.from(tx.getImage()));if(t.lin)sp=sharp(await sp.linear(t.lin[0],t.lin[1]).png().toBuffer());if(t.tint)sp=sp.tint(t.tint);const im=await sp.modulate(t.mod||{}).png().toBuffer();tx.setImage(new Uint8Array(im)).setMimeType('image/png')}}
 await d.transform(dedup());{const by=new Map();for(const m of r.listMeshes())for(const p of m.listPrimitives()){const mt=p.getMaterial(),tx=mt?.getBaseColorTexture();const k0=tx||('c'+mt?.getBaseColorFactor().join());if(!by.has(k0))by.set(k0,mt);else p.setMaterial(by.get(k0))}}
 let t0=0;for(const m of r.listMeshes())for(const p of m.listPrimitives())t0+=(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3;const RT=t.target?Math.min(1,t.target/t0):(t.ratio||1);
 await d.transform(prune(),join({keepNamed:true,keepMeshes:true}),weld({tolerance:0.0001}),simplify({simplifier:MeshoptSimplifier,ratio:RT,error:t.err||0.02}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[t.tex||512,t.tex||512],quality:78}),quantize());
 const fb=getBounds(r.listScenes()[0]);const fsz=fb.max.map((v,i)=>v-fb.min[i]);let tris=0,dr=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){tris+=p.getIndices().getCount()/3;dr++}
 await io.write(`out/${k}.glb`,d);const kb=fs.statSync(`out/${k}.glb`).size/1024|0;
 META[k]={src:t.src,min:fb.min.map(v=>+v.toFixed(3)),size:fsz.map(v=>+v.toFixed(3)),pivot:pv.map(v=>+v.toFixed(3)),kind:t.kind||'lid',tris,dr,kb,open:t.open};
 console.log(k,'tris',tris,'draws',dr,'size',fsz.map(v=>v.toFixed(2)).join('x'),'part',mP.listPrimitives().length,kb+'KB')}
fs.writeFileSync('out/meta.json',JSON.stringify(META,null,1));
function mm(A,B){const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C}
function mv(A,v){return [A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]]}
