// ===== 第三人稱真實槍模（art/g3w：第一人稱模型減面到約 1.3k 三角形、256px 貼圖）=====
const G3W={},G3WL={},G3WQ={},G3WLEN={p9:.21,m45:.22,smg:.6,vk9:.62,pdw:.6,ar:.9,k74:.94,k47:.9,br17:.92,sa12:.98,sg:1.0,l46:1.02,dmr:1.05,sv:1.1,s98:1.15,r50:1.2,l338:1.22};
function g3wLoad(k,cb){if(G3W[k])return cb(G3W[k]);(G3WQ[k]||(G3WQ[k]=[])).push(cb);if(G3WL[k])return;G3WL[k]=1;
 new THREE.GLTFLoader().load('art/g3w/'+k+'.glb',gl=>{const sc=gl.scene;sc.traverse(o=>{if(o.isMesh){[].concat(o.material).forEach(m=>{m.envMapIntensity=.9})}});sc.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(sc);G3W[k]={sc,bb};(G3WQ[k]||[]).forEach(f=>{try{f(G3W[k])}catch(e){console.warn('g3w',e)}});G3WQ[k]=null},undefined,e=>{console.warn('g3w load',k,e)})}
function worldGunReal(s,wg,k){if(!k||k==='p9'||k==='m45'||!G3K.has(k)||typeof G3H==='undefined'||!G3H[k])return;g3wLoad(k,W=>{if(s.dead&&!s.gunG.parent)return;
 const bb=W.bb,len=bb.max.z-bb.min.z,L=G3WLEN[k]||.9,sc=L/len,[gf,hf]=G3H[k],h=(bb.max.y-bb.min.y)*sc;
 // 原模型槍口在 -Z（第一人稱朝前）：轉 180° 讓槍口朝 +Z；握把對齊右手、護木對齊左手
 const r=W.sc.clone(true);r.rotation.y=Math.PI;r.scale.setScalar(sc);
 const muzZ=-bb.min.z*sc;// 轉向後槍口所在 z（相對原點）
 const gripZ=muzZ-gf*L,cy=(bb.min.y+bb.max.y)/2*sc;r.position.set((bb.min.x+bb.max.x)/2*sc,.02-(cy+h*.28),-.03-gripZ);
 r.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.gun=1;o.userData.noOL=1;o.frustumCulled=false}});
 wg.g.children.forEach(c=>{if(c.isMesh)c.visible=false});wg.g.add(r);
 s.lhZ=Math.max(.03,(gf-hf)*L-.03);if(s.muz){s.muz.position.set(0,.02,L*gf+.0)}})}
