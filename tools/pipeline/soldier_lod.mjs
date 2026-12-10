import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier as M} from 'meshoptimizer';import fs from 'fs';
await M.ready;
// 遠距 LOD：只換索引、共用原頂點。UV 接縫處頂點分開，用 Permissive 讓簡化可跨接縫，否則會卡在 ~80%
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(process.argv[2]);const out={};
for(const node of doc.getRoot().listNodes()){const m=node.getMesh();if(!m)continue;const p=m.listPrimitives()[0];const pos=new Float32Array(p.getAttribute('POSITION').getArray());const idx=new Uint32Array(p.getIndices().getArray());
 const uv=new Float32Array(p.getAttribute('TEXCOORD_0').getArray());const L=[];
 for(const r of [.45,.2,.08]){const tc=Math.floor(idx.length*r/3)*3;let ni,err;
  try{[ni,err]=M.simplifyWithAttributes(idx,pos,3,uv,2,[.5,.5],null,tc,0.05,['Permissive'])}catch(e){[ni,err]=M.simplify(idx,pos,3,tc,0.05)}
  if(ni.length>tc*1.4){[ni,err]=M.simplifySloppy(idx,pos,3,null,tc,0.03)}
  L.push(Buffer.from(new Uint16Array(ni).buffer).toString('base64'));console.log(node.getName(),r,ni.length/3,'err',(+err).toFixed(4))}
 out[node.getName()]=L}
fs.writeFileSync(process.argv[3],JSON.stringify(out));
