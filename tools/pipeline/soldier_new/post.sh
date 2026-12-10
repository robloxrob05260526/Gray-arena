set -e
cd /tmp/gt && node partsimp.mjs /tmp/ns/soldier_new.glb /tmp/ns/s0.glb && cd /tmp/ns && /tmp/gt/node_modules/.bin/gltf-transform webp s0.glb s1.glb --quality 88 >/dev/null 2>&1
node -e "
const fs=require('fs');const b=fs.readFileSync('s1.glb');const jl=b.readUInt32LE(12);const j=JSON.parse(b.slice(20,20+jl));j.materials.forEach(m=>m.doubleSided=false);let s=Buffer.from(JSON.stringify(j));while(s.length%4)s=Buffer.concat([s,Buffer.from(' ')]);const bin=b.slice(20+jl);const h=Buffer.alloc(20);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(20+s.length+bin.length,8);h.writeUInt32LE(s.length,12);h.writeUInt32LE(0x4E4F534A,16);fs.writeFileSync('s2.glb',Buffer.concat([h,s,bin]))"
cp s2.glb /home/user/Gray-arena/soldier.glb
cd /tmp/gt && node slod.mjs /home/user/Gray-arena/soldier.glb /home/user/Gray-arena/soldier_lod.json
ls -la /home/user/Gray-arena/soldier.glb
