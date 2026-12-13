// Poly Haven glTF -> game prop glb: pick nodes, bake transforms, origin bottom-centre (or wall-back), simplify, webp, quantize
import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {join,flatten,clearNodeTransform,prune,dedup,weld,simplify,textureCompress,quantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const T={
 car:{src:'covered_car',ratio:.5},
 trash:{src:'metal_trash_can',keep:'^metal_trash_can_rust',ratio:.35},
 aircon:{src:'exterior_aircon_unit',keep:'rusted',ratio:.22,back:1},
 hydrant:{src:'fire_hydrant',keep:'aged',drop:'chain',ratio:.12},
 shutter:{src:'rollershutter_door',keep:'graffiti',back:1},
 shutter2:{src:'rollershutter_door',keep:'^rollershutter_door$',back:1},
 shutwin:{src:'rollershutter_window_01',keep:'graffiti',back:1},
 crate:{src:'wooden_crate_01',ratio:.3},
 lamp:{src:'street_lamp_01',ratio:.08},
 slight:{src:'security_light',ratio:.3,back:1},
 barrel:{src:'Barrel_01',ratio:.5},
 stove:{src:'barrel_stove',ratio:.2},
 barrier:{src:'concrete_road_barrier',ratio:.03},
 tyre:{src:'old_tyre',ratio:.5},
 pcrate:{src:'plastic_crate_03',ratio:.05,err:.05},
 bag:{src:'trashbag',ratio:.4},
 ubox:{src:'utility_box_01',ratio:.5,back:1},
 cement:{src:'cement_bag'},
 fesc:{src:'modular_fire_escape',ratio:.6,back:1,ds:1,bottom:1},
};
const only=process.argv.slice(2);const OUT='/home/user/ga/art/m5';fs.mkdirSync(OUT,{recursive:true});
for(const k in T){if(only.length&&!only.includes(k))continue;const t=T[k];const d=await io.read(`dl/${t.src}/${t.src}.gltf`);const r=d.getRoot();
 for(const n of r.listNodes()){if(!n.getMesh())continue;const nm=n.getName();if((t.keep&&!new RegExp(t.keep).test(nm))||(t.drop&&new RegExp(t.drop).test(nm)))n.setMesh(null)}
 await d.transform(prune(),flatten());for(const n of r.listNodes())if(n.getMesh())clearNodeTransform(n);
 // after flatten, nodes keep world transform; bake it into vertices
 let b=getBounds(r.listScenes()[0]);
 const cx=(b.min[0]+b.max[0])/2,cz=t.back?b.min[2]:(b.min[2]+b.max[2])/2,by=b.min[1];const seen=new Set();
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){const at=p.getAttribute('POSITION');if(seen.has(at))continue;seen.add(at);const e=[];for(let i=0;i<at.getCount();i++){at.getElement(i,e);at.setElement(i,[e[0]-cx,e[1]-by,e[2]-cz])}}
 for(const mt of r.listMaterials()){mt.setDoubleSided(!!t.ds);mt.setOcclusionTexture(null);if(mt.getAlphaMode()==='BLEND'&&!/glass/i.test(mt.getName()))mt.setAlphaMode('MASK')}
 await d.transform(dedup(),join(),weld({tolerance:0.0001}),simplify({simplifier:MeshoptSimplifier,ratio:t.ratio||1,error:t.err||0.003}),prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:78}),quantize());
 b=getBounds(r.listScenes()[0]);let tris=0,dr=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){tris+=p.getIndices().getCount()/3;dr++}
 await io.write(`${OUT}/${k}.glb`,d);console.log(k.padEnd(9),'tris',tris,'draws',dr,'size',b.max.map((v,i)=>(v-b.min[i]).toFixed(2)).join('x'),(fs.statSync(`${OUT}/${k}.glb`).size/1024|0)+'KB')}
