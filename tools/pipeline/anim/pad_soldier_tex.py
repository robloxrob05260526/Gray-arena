"""Edge-pad the soldier texture atlas so mip levels stop sampling the black gaps between UV islands."""
import json,sys,io,struct
import numpy as np
from PIL import Image,ImageDraw
src,dst=sys.argv[1],sys.argv[2]
b=open(src,'rb').read();jl=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+jl]);bin0=20+jl+8;BIN=b[bin0:bin0+struct.unpack('<I',b[20+jl:24+jl])[0]]
uvd=json.load(open('/tmp/anim/uv.json'));uv=np.array(uvd['uv']).reshape(-1,2);ix=np.array(uvd['ix'],dtype=int).reshape(-1,3)
S=1024;m=Image.new('L',(S,S),0);d=ImageDraw.Draw(m)
for t in ix:
    pts=[(uv[k,0]*S,uv[k,1]*S) for k in t];d.polygon(pts,fill=255,outline=255)
mask=np.array(m)>0
print('coverage',mask.mean())
def pushpull(img,mask):
    # img float HxWxC, mask bool
    if img.shape[0]<=1: 
        return img
    w=mask.astype(np.float32)[...,None];a=img*w
    H,W=mask.shape;h2,w2=(H+1)//2,(W+1)//2
    def down(x):
        x=np.pad(x,((0,H%2),(0,W%2),(0,0)));return x.reshape(h2,2,w2,2,-1).sum((1,3))
    sa,sw=down(a),down(w);sm=sw[...,0]>0;si=np.where(sw>0,sa/np.maximum(sw,1e-6),0)
    filled=pushpull(si,sm)
    up=np.repeat(np.repeat(filled,2,0),2,1)[:H,:W]
    return np.where(mask[...,None],img,up)
out=dict()
order=[1,0,2]
for i in order:
    im=J['images'][i]
    v=J['bufferViews'][im['bufferView']];raw=BIN[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    I=np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float32)
    # grow mask by 2px so seam texels themselves aren't replaced but the dark rim is
    mk=mask.copy()
    if i==1:
        lum=I.mean(2);edge=mask.copy()
        er=mask.copy()
        for _ in range(3):
            er=er&np.roll(er,1,0)&np.roll(er,-1,0)&np.roll(er,1,1)&np.roll(er,-1,1)
        rim=mask&~er
        bad=rim&(lum<28)
        print('dark rim px',bad.sum())
        badmask=bad
    mk=mask&~badmask if 'badmask' in dir() else mask.copy()
    P=pushpull(I,mk)
    o=io.BytesIO();Image.fromarray(np.clip(P,0,255).astype(np.uint8)).save(o,'JPEG',quality=88);out[im['bufferView']]=o.getvalue()
    Image.fromarray(np.clip(P,0,255).astype(np.uint8)).save('/tmp/anim/tex/pad%d.jpg'%i)
# rebuild BIN
nb=bytearray();
for k,v in enumerate(J['bufferViews']):
    data=out.get(k) or BIN[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    while len(nb)%4:nb.append(0)
    v['byteOffset']=len(nb);v['byteLength']=len(data);nb+=data
while len(nb)%4:nb.append(0)
J['buffers'][0]['byteLength']=len(nb)
js=json.dumps(J,separators=(',',':')).encode()
while len(js)%4:js+=b' '
tot=12+8+len(js)+8+len(nb)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,tot)+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(nb),0x004E4942)+bytes(nb))
print('wrote',dst,tot)
