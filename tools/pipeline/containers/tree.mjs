import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(2)){const d=await io.read(f);const r=d.getRoot();console.log('##',f);
 const sb=getBounds(r.listScenes()[0]);console.log(' scene',sb.min.map(v=>v.toFixed(2)),sb.max.map(v=>v.toFixed(2)));
 for(const n of r.listNodes()){const m=n.getMesh();if(!m)continue;let t=0;for(const p of m.listPrimitives())t+=(p.getIndices()?.getCount()||p.getAttribute('POSITION').getCount())/3;
  const b=getBounds(n);console.log(' ',n.getName().slice(0,40),'|',m.listPrimitives().map(p=>p.getMaterial()?.getName()).join(',').slice(0,40),'|',t,'|',b.min.map(v=>v.toFixed(2)).join(','),'..',b.max.map(v=>v.toFixed(2)).join(','))}}
