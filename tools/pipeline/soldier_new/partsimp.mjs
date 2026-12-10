// 鞋子、腰帶扣是一堆細碎小零件，Blender 塌縮減不下來：這裡只對這兩區的三角形用 meshoptimizer 再簡化（只改索引，權重/UV 不變），最後清掉沒用到的頂點
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup} from '@gltf-transform/functions';
import {MeshoptSimplifier as M} from 'meshoptimizer';import fs from 'fs';
await M.ready;const [,,inp,out]=process.argv;const cells=JSON.parse(fs.readFileSync('/tmp/ns/cells.json'));
const BUD={Shoes:1000,Belt_Lock:300};const S=2048;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
const p=doc.getRoot().listMeshes()[0].listPrimitives()[0];const pos=new Float32Array(p.getAttribute('POSITION').getArray()),uv=p.getAttribute('TEXCOORD_0').getArray();const idx=p.getIndices().getArray();
const cellOf=i=>{const X=uv[i*2]*S,Y=uv[i*2+1]*S;for(const k in cells){const [x,y,w]=cells[k];if(X>=x&&X<x+w&&Y>=y&&Y<y+w)return k}return null};
const groups={};const rest=[];for(let t=0;t<idx.length;t+=3){const c=cellOf(idx[t]);if(BUD[c]){(groups[c]=groups[c]||[]).push(idx[t],idx[t+1],idx[t+2])}else rest.push(idx[t],idx[t+1],idx[t+2])}
let all=rest.slice();for(const k in groups){const g=new Uint32Array(groups[k]),tc=BUD[k]*3;let [ni]=M.simplify(g,pos,3,tc,0.02,['Permissive']);if(ni.length>tc*1.3)[ni]=M.simplifySloppy(g,pos,3,null,tc,0.02);console.log(k,g.length/3,'->',ni.length/3);all=all.concat(Array.from(ni))}
// 重新編號、移除未用頂點
const used=new Int32Array(pos.length/3).fill(-1);let n=0;for(const i of all)if(used[i]<0)used[i]=n++;
for(const a of p.listSemantics()){const acc=p.getAttribute(a),sz=acc.getElementSize(),src=acc.getArray(),dst=new src.constructor(n*sz);for(let i=0;i<used.length;i++)if(used[i]>=0)for(let c=0;c<sz;c++)dst[used[i]*sz+c]=src[i*sz+c];acc.setArray(dst)}
p.getIndices().setArray(new Uint32Array(all.map(i=>used[i])));console.log('tris',all.length/3,'verts',n);
await io.write(out,doc);
