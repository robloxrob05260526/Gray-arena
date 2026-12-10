// node shot.cjs out.png file.glb[:az:el[:hl]] ...  -> contact sheet + info json on stdout
const {chromium}=require('playwright');const sharp=require('sharp');
(async()=>{const out=process.argv[2];const items=process.argv.slice(3);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:512,height:512}});
await p.goto('http://localhost:8790/cxw/view.html');await p.waitForFunction('window.ready');
const tiles=[];for(const it of items){const [f,az,el,hl]=it.split(':');try{const r=await p.evaluate(([u,a,e,h])=>show(u,a===undefined||a===''?undefined:+a,e===undefined||e===''?undefined:+e,h),['/'+f,az,el,hl]);
 console.log(JSON.stringify({f,...r}));const png=await p.locator('canvas').screenshot();
 const lbl=Buffer.from(`<svg width="512" height="40"><rect width="512" height="40" fill="#000a"/><text x="8" y="28" font-size="24" fill="#fff" font-family="sans-serif">${f.split('/').pop()} ${r.tris|0}t ${r.size.join('x')}</text></svg>`);
 tiles.push(await sharp(png).composite([{input:lbl,top:0,left:0}]).png().toBuffer())}catch(e){console.log(f,'ERR',e.message.slice(0,200))}}
const cols=Math.min(4,tiles.length),rows=Math.ceil(tiles.length/cols);
await sharp({create:{width:cols*512,height:rows*512,channels:3,background:'#222'}}).composite(tiles.map((t,i)=>({input:t,left:(i%cols)*512,top:(i/cols|0)*512}))).jpeg({quality:80}).toFile(out);await b.close()})();
