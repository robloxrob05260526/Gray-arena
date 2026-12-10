import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(2)){const d=await io.read(f);const r=d.getRoot();console.log('==',f,'mats',r.listMaterials().map(m=>m.getName()+(m.getBaseColorTexture()?'[T'+m.getBaseColorTexture().getSize()+']':'')+(m.getNormalTexture()?'N':'')).join(' '));
 for(const n of r.listNodes()){if(!n.getMesh())continue;const b=getBounds(n);let t=0;for(const p of n.getMesh().listPrimitives())t+=(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3;console.log(' ',n.getName(),'|',n.getMesh().getName(),t,b.min.map(v=>v.toFixed(2)).join(','),'..',b.max.map(v=>v.toFixed(2)).join(','))}}
