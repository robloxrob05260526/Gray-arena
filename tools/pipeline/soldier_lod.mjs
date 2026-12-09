import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier} from 'meshoptimizer';import fs from 'fs';
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(process.argv[2]);const out={};
for(const m of doc.getRoot().listMeshes()){const p=m.listPrimitives()[0];const pos=p.getAttribute('POSITION').getArray();const idx=new Uint32Array(p.getIndices().getArray());
 const L=[];for(const r of [.45,.2,.08]){const [ni,err]=MeshoptSimplifier.simplify(idx,new Float32Array(pos),3,Math.floor(idx.length*r/3)*3,0.05);const u=new Uint16Array(ni);L.push(Buffer.from(u.buffer).toString('base64'));console.log(m.getName(),r,ni.length/3,'err',err.toFixed(4))}
 out[m.getName()]=L}
fs.writeFileSync(process.argv[3],JSON.stringify(out));
