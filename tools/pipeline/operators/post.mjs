// 幹員 glb 後處理：貼圖轉 WebP（顏色/法線 1024、mr/em 512）、單面、輸出遠距 LOD 索引
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {textureCompress,dedup,prune,quantize} from '@gltf-transform/functions';
import {MeshoptSimplifier as M} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await M.ready;const [,,inp,outp,lodp]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
doc.getRoot().listMaterials().forEach(m=>m.setDoubleSided(false));
await doc.transform(dedup(),prune(),textureCompress({encoder:sharp,targetFormat:'webp',quality:86,resize:[1024,1024]}));
fs.writeFileSync(outp,await io.writeBinary(doc));
const out={};
for(const node of doc.getRoot().listNodes()){const m=node.getMesh();if(!m)continue;const p=m.listPrimitives()[0];const pos=new Float32Array(p.getAttribute('POSITION').getArray());const idx=new Uint32Array(p.getIndices().getArray());
 const uv=new Float32Array(p.getAttribute('TEXCOORD_0').getArray());const L=[];
 for(const r of [.45,.2,.08]){const tc=Math.floor(idx.length*r/3)*3;let ni,err;
  try{[ni,err]=M.simplifyWithAttributes(idx,pos,3,uv,2,[.5,.5],null,tc,0.05,['Permissive'])}catch(e){[ni,err]=M.simplify(idx,pos,3,tc,0.05)}
  if(ni.length>tc*1.4){[ni,err]=M.simplifySloppy(idx,pos,3,null,tc,0.03)}
  L.push(Buffer.from(new Uint16Array(ni).buffer).toString('base64'))}
 out[node.getName()]=L;console.log(node.getName(),idx.length/3,L.map(b=>b.length))}
fs.writeFileSync(lodp,JSON.stringify(out));
