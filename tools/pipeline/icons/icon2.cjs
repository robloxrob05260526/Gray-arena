const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1024,height:1024}});
p.on('console',m=>{if(m.type()==='error')console.log('C',m.text().slice(0,150))});
await p.goto('http://127.0.0.1:8766/view/icon2.html');await p.waitForFunction(()=>window.ready);
const cfg=JSON.parse(fs.readFileSync('/home/user/icons/cfg.json','utf8'));const only=process.argv.slice(2);
for(const k in cfg){if(only.length&&!only.includes(k))continue;const o=cfg[k];const f=fs.existsSync(`/home/user/icons/dl/${k}/model.glb`)?'model.glb':'model.gltf';
 try{const d=await p.evaluate(([u,o])=>show(u,o),[`../ic/dl/${k}/${f}`,o]);fs.writeFileSync(`/home/user/icons/r/${k}.png`,Buffer.from(d.img.split(',')[1],'base64'));console.log(k,d.n,JSON.stringify(d.size),o.v?d.names:'')}catch(e){console.log(k,'ERR',e.message.slice(0,200))}}
await b.close()})();
