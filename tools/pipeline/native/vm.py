"""First-person weapon packs (arms+gun+animations) -> native/assets/vm/<k>/
Textures resized, materials stripped to names (assigned in-engine), UV2 = object-space skin projection."""
import sys,os,json,shutil,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from gltfnp import G
Image.MAX_IMAGE_PIXELS=None
SRC,OUT,only=sys.argv[1],sys.argv[2],sys.argv[3:]
IDLE={'ak':'AK_Idle','rifle':'Anim_Idle','sniper':'SRifle_Idle','smg':'DPose_Idle','pistol':'Pistol_Idle','saiga':'Saiga_Idle'}
def load(p,mode,size):
    im=Image.open(p);im=im.convert(mode);return im.resize((size,size),Image.LANCZOS) if im.size[0]>size else im
for k in only or IDLE:
    g=G(f'{SRC}/{k}/scene.gltf');j=g.j;o=f'{OUT}/{k}';os.makedirs(o,exist_ok=True)
    ai=[i for i,a in enumerate(j['animations']) if IDLE[k] in a['name']][0];W=g.worlds(g.sample(ai,0.0))
    # repair vertices whose weights are garbage (one source file has 6): use the mesh's most common joint
    fx=bytearray(g.bin[0])
    for m in j['meshes']:
        for p in m['primitives']:
            A=p['attributes'];w=g.acc(A['WEIGHTS_0']);bad=np.where(~(np.abs(w.sum(1)-1)<.05)|(np.abs(w).max(1)>1.01))[0]
            if len(bad):
                J=g.acc(A['JOINTS_0']);good=np.setdiff1d(np.arange(len(w)),bad);top=np.bincount(J[good,0]).argmax();print(k,'fixed weights',len(bad))
                for nm,val in(('WEIGHTS_0',np.array([1,0,0,0],np.float32)),('JOINTS_0',np.array([top,0,0,0],J.dtype))):
                    a=j['accessors'][A[nm]];v=j['bufferViews'][a['bufferView']];st=v.get('byteStride',0) or val.nbytes;o0=v.get('byteOffset',0)+a.get('byteOffset',0)
                    for b_ in bad:fx[o0+b_*st:o0+b_*st+val.nbytes]=val.tobytes()
    g.bin[0]=bytes(fx)
    guns=[i for i,n in enumerate(j['nodes']) if 'mesh' in n and not j['meshes'][n['mesh']]['name'].startswith('arms')]
    pos={i:g.skinned(i,W) for i in guns};allp=np.concatenate([p for v in pos.values() for p in v])
    c=allp.mean(0);ev,E=np.linalg.eigh(np.cov((allp-c).T));ax=E[:,2];up=E[:,1];
    cam=[i for i,n in enumerate(j['nodes']) if n.get('name','').startswith('Head_Cam')];camp=W[cam[0]][:3,3] if cam else np.zeros(3)
    if up[1]<0:up=-up
    side=np.cross(ax,up);a=(allp-c)@ax;L=a.max()-a.min()
    extra=b'';bv=j['bufferViews'];base=len(g.bin[0]);assert len(g.bin)==1
    while (base+len(extra))%4:extra+=b'\0'
    for i in guns:
        for p,P in zip(j['meshes'][j['nodes'][i]['mesh']]['primitives'],pos[i]):
            q=P-c;uv=np.c_[(q@ax-a.min())/L,.5-(q@up)/L+np.abs(q@side)/L*.9].astype(np.float32)
            bv.append({'buffer':0,'byteOffset':base+len(extra),'byteLength':uv.nbytes});extra+=uv.tobytes()
            j['accessors'].append({'bufferView':len(bv)-1,'componentType':5126,'count':len(uv),'type':'VEC2'});p['attributes']['TEXCOORD_1']=len(j['accessors'])-1
    # textures
    T=f'{SRC}/{k}/textures'
    def find(m,*s):
        for x in s:
            for e in ('png','jpeg','jpg'):
                if os.path.exists(f'{T}/{m}_{x}.{e}'):return f'{T}/{m}_{x}.{e}'
    for m in j['materials']:
        n=m['name'].replace(' #','_');arms=n=='arms'
        if arms and k!='ak':continue
        d=f'{OUT}/arms' if arms else o;os.makedirs(d,exist_ok=True);S=2048
        load(find(n,'baseColor','diffuse'),'RGB',S).save(f'{d}/{n}_a.jpg',quality=93)
        al=np.asarray(Image.open(find(n,'baseColor','diffuse')).convert('RGBA'))[...,3]
        if k=='rifle' and n=='Scope':Image.fromarray(((al>200)*255).astype('uint8')).resize((1024,1024),Image.NEAREST).save(f'{d}/{n}_g.png')  # holo window
        load(find(n,'normal'),'RGB',S).save(f'{d}/{n}_n.png')
        mr=find(n,'metallicRoughness')
        if mr:load(mr,'RGB',S).save(f'{d}/{n}_r.png')
        else: # spec/gloss -> rough/metal
            sg=np.asarray(load(find(n,'specularGlossiness'),'RGBA',S)).astype(float)/255;sp=sg[...,:3].max(-1);me=np.clip((sp-.08)/.25,0,1)
            Image.fromarray((np.stack([np.ones_like(sp),1-sg[...,3],me],-1)*255).astype(np.uint8)).save(f'{d}/{n}_r.png')
            dif=np.asarray(load(find(n,'diffuse'),'RGB',S)).astype(float)/255;al=dif*(1-me[...,None])+np.maximum(dif,sg[...,:3])*me[...,None]
            Image.fromarray((al*255).astype(np.uint8)).save(f'{d}/{n}_a.jpg',quality=93)
    j['materials']=[{'name':m['name'].replace(' #','_')} for m in j['materials']]
    for x in ('images','textures','samplers','extensionsUsed','extensionsRequired'):j.pop(x,None)
    for a2 in j['animations']:a2['name']=a2['name'].split('|')[-1]
    b=g.bin[0]+extra;j['buffers']=[{'uri':'scene.bin','byteLength':len(b)}];open(f'{o}/scene.bin','wb').write(b);json.dump(j,open(f'{o}/scene.gltf','w'))
    fwd=ax if ax@(c-camp)>0 else -ax
    top=allp[(allp-c)@up>((allp-c)@up).max()-L*.01]
    print(k,'cam',camp.round(3),'len',L.round(3),'fwd',fwd.round(3),'up',up.round(3),'cen',(c-camp).round(3),'muzzle',(allp[np.argmax(allp@fwd)]-camp).round(3),[a2['name'] for a2 in j['animations']],[round(float(max(g.acc(s['input']).max() for s in a2['samplers'])),2) for a2 in j['animations']])
