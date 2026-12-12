import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const k of fs.readdirSync('ph')){const d=await io.read(`ph/${k}/${k}.gltf`);await io.write(`dl/${k}.glb`,d)}
