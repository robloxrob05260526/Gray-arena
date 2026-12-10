// Map-prop normalizer: bake transforms, optional per-material split, orient (long axis -> Z), scale to real size, origin bottom-centre, merge, simplify, webp.
import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {join,flatten,clearNodeTransform,prune,dedup,weld,simplify,textureCompress,quantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const T=JSON.parse(fs.readFileSync('mtable.json','utf8'));const only=process.argv.slice(2);fs.mkdirSync('../out',{recursive:true});
for(const k in T){if(only.length&&!only.includes(k))continue;const t=T[k];const d=await io.read(`../dl/${t.src}.glb`);const r=d.getRoot();
 if(t.keepMat){const re=new RegExp(t.keepMat);for(const n of r.listNodes()){const m=n.getMesh();if(!m)continue;for(const p of m.listPrimitives())if(!re.test(p.getMaterial()?.getName()||''))m.removePrimitive(p)}}
 if(t.drop){const re=new RegExp(t.drop,'i');for(const n of r.listNodes())if(n.getMesh()&&re.test(n.getName()+' '+n.getMesh().getName()))n.setMesh(null)}
 for(const n of r.listNodes())n.setSkin(null);for(const m of r.listMeshes())for(const p of m.listPrimitives()){for(const sm of p.listSemantics())if(/JOINTS|WEIGHTS/.test(sm))p.setAttribute(sm,null);p.listTargets().forEach(x=>p.removeTarget(x))}
 await d.transform(prune());
 // bake world transforms
 await d.transform(flatten());for(const n of r.listNodes())if(n.getMesh())clearNodeTransform(n);
 // rotation: up axis + yaw (deg) ; R maps src->dst
 const ups={'+y':[1,0,0,0,1,0,0,0,1],'+z':[1,0,0,0,0,1,0,-1,0],'-z':[1,0,0,0,0,-1,0,1,0],'+x':[0,-1,0,1,0,0,0,0,1],'-x':[0,1,0,-1,0,0,0,0,1],'-y':[1,0,0,0,-1,0,0,0,-1]};
 const U=ups[t.up||'+y'];const a=(t.yaw||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const Y=[c,0,s,0,1,0,-s,0,c];const R=mm(Y,U);
 const seen=new Set();
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){for(const sem of ['POSITION','NORMAL','TANGENT']){const at=p.getAttribute(sem);if(!at||seen.has(at))continue;seen.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);const v=mv(R,e);at.setElement(i,sem==='TANGENT'?[v[0],v[1],v[2],e[3]]:v)}}}
 let b=getBounds(r.listScenes()[0]);const L=b.max[2]-b.min[2],Wd=b.max[0]-b.min[0],H=b.max[1]-b.min[1];
 // target dims: t.len (Z) uniform unless t.dims [x,y,z]
 const S=t.dims?[t.dims[0]/Wd,t.dims[1]/H,t.dims[2]/L]:[t.len/L,t.len/L,t.len/L];
 const cx=(b.min[0]+b.max[0])/2,cz=(b.min[2]+b.max[2])/2,by=b.min[1]+(t.sink||0)*H;seen.clear();
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){const at=p.getAttribute('POSITION');if(!seen.has(at)){seen.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);at.setElement(i,[(e[0]-cx)*S[0],(e[1]-by)*S[1],(e[2]-cz)*S[2]])}}
  const nm=p.getAttribute('NORMAL');if(nm&&t.dims&&!seen.has(nm)){seen.add(nm);const e=[];for(let i=0;i<nm.getCount();i++){nm.getElement(i,e);const v=[e[0]/S[0],e[1]/S[1],e[2]/S[2]],l=Math.hypot(...v)||1;nm.setElement(i,v.map(x=>x/l))}}}
 for(const n of r.listNodes()){n.setName('');n.getMesh()?.setName('')}
 const sc0=r.listScenes()[0],G=d.createNode('G');for(const n of [...sc0.listChildren()]){sc0.removeChild(n);G.addChild(n)}sc0.addChild(G);
 for(const mt of r.listMaterials()){mt.setDoubleSided(!!t.ds);mt.setRoughnessFactor(t.rough??.8);mt.setMetallicFactor(t.metal??.15);mt.setMetallicRoughnessTexture(null);mt.setOcclusionTexture(null);if(!t.emis)mt.setEmissiveTexture(null),mt.setEmissiveFactor([0,0,0]);if(t.noNormal)mt.setNormalTexture(null)}
 if(t.texrep)for(const m of r.listMaterials())for(const [re,f] of Object.entries(t.texrep))if(new RegExp(re).test(m.getName()))m.getBaseColorTexture().setImage(new Uint8Array(fs.readFileSync(f))).setMimeType('image/png');
 if(t.mod){for(const tx of r.listTextures()){if(!r.listMaterials().some(m=>m.getBaseColorTexture()===tx))continue;const im=await sharp(Buffer.from(tx.getImage())).modulate(t.mod).png().toBuffer();tx.setImage(new Uint8Array(im)).setMimeType('image/png')}}
 await d.transform(dedup());{const by=new Map();for(const m of r.listMeshes())for(const p of m.listPrimitives()){const mt=p.getMaterial(),tx=mt?.getBaseColorTexture();if(!tx)continue;const k0=tx;if(!by.has(k0))by.set(k0,mt);else p.setMaterial(by.get(k0))}}
 await d.transform(join(),weld({tolerance:0.0001}),simplify({simplifier:MeshoptSimplifier,ratio:t.ratio||1,error:t.err||0.002}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[t.tex||1024,t.tex||1024],quality:80}),quantize());
 b=getBounds(r.listScenes()[0]);let tris=0,dr=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){tris+=p.getIndices().getCount()/3;dr++}
 await io.write(`../out/${k}.glb`,d);console.log(k,'tris',tris,'draws',dr,'size',b.max.map((v,i)=>(v-b.min[i]).toFixed(2)).join('x'),(fs.statSync(`../out/${k}.glb`).size/1024|0)+'KB')}
function mm(A,B){const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C}
function mv(A,v){return [A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]]}
