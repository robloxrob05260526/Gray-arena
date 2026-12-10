import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;
const [,,inp,out,target]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
const prims=[];for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives())prims.push(p);
const tot=prims.reduce((a,p)=>a+p.getIndices().getCount()/3,0);const r=Math.min(1,(+target)/tot);
for(const p of prims){const idx=new Uint32Array(p.getIndices().getArray());const pos=new Float32Array(p.getAttribute('POSITION').getArray());
 const tc=Math.max(12,Math.floor(idx.length*r/3)*3);if(tc>=idx.length)continue;
 let [ni]=MeshoptSimplifier.simplify(idx,pos,3,tc,0.05,[]);
 if(ni.length>tc*1.5){ni=MeshoptSimplifier.simplifySloppy(idx,pos,3,null,tc,0.03)[0]}
 p.getIndices().setArray(new Uint32Array(ni))}
await io.write(out,doc);console.log(inp,Math.round(tot),'->',prims.reduce((a,p)=>a+p.getIndices().getCount()/3,0))
