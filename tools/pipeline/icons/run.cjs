const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const b=await chromium.launch({args:['--use-gl=swiftshader','--allow-file-access-from-files','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});
await p.goto('file:///tmp/rend/r.html');
for(const j of jobs){try{const d=await p.evaluate(j=>j.ammo?renderAmmo(j.ammo,j.o):renderGLTF(j.url,j.o),j);fs.writeFileSync('/tmp/rend/out/'+j.k+'.png',Buffer.from(d.split(',')[1],'base64'));console.log('ok',j.k)}catch(e){console.log('FAIL',j.k,String(e).slice(0,200))}}
await b.close()})();
