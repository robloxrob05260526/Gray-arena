import numpy as np,sys
from PIL import Image,ImageFilter
src,dst,th,st,dil=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float64)/255
mx=a.max(2);mn=a.min(2);sat=(mx-mn)/(mx+1e-4)
mask=((mx>th)&(sat<st)).astype(np.uint8)*255
M=np.asarray(Image.fromarray(mask).filter(ImageFilter.MaxFilter(dil)))/255.
def box(x,r):
  for ax in (0,1):
    c=np.cumsum(np.pad(x,[(r+1,r) if i==ax else (0,0) for i in range(x.ndim)],mode='edge'),axis=ax)
    n=x.shape[ax]
    x=(np.take(c,range(2*r+1,2*r+1+n),axis=ax)-np.take(c,range(0,n),axis=ax))/(2*r+1)
  return x
def gb(x,r):
  for _ in range(3):x=box(x,r)
  return x
w=(1-M)[...,None]
fill=gb(a*w,20)/np.maximum(gb(np.repeat(w,3,2),20),1e-2)
rng=np.random.default_rng(1);n=gb(rng.standard_normal(a.shape[:2])[...,None],1)*0.06
Ms=gb(M[...,None],2)
out=a*(1-Ms)+np.clip(fill+n,0,1)*Ms
Image.fromarray((out*255).astype(np.uint8)).save(dst)
Image.fromarray((out*255).astype(np.uint8)).resize((512,512)).save(dst+'_s.jpg')
print(M.mean())
