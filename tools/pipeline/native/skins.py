"""Original procedural weapon finishes (tileable 1024, RGB colour, A = special mask: metal or glow)."""
import numpy as np,sys
from PIL import Image
N=1024;out=sys.argv[1];rng=np.random.default_rng(7);y,x=np.mgrid[0:N,0:N]/N
def noise(f,o=4,seed=0):
    r=np.random.default_rng(seed);a=np.zeros((N,N));amp=1;t=0
    for k in range(o):
        n=f*2**k;g=r.random((n,n));u=x*n;v=y*n;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv);G=lambda a_,b_:g[b_%n,a_%n]
        a+=amp*((G(i,j)*(1-fu)+G(i+1,j)*fu)*(1-fv)+(G(i,j+1)*(1-fu)+G(i+1,j+1)*fu)*fv);t+=amp;amp*=.5
    return a/t
def vor(n,seed,wx=0,wy=0):
    r=np.random.default_rng(seed);p=r.random((n,2));d1=np.full((N,N),9.);d2=d1.copy();idx=np.zeros((N,N),int);X=(x+wx)%1;Y=(y+wy)%1
    for k,(a,b) in enumerate(p):
        dx=np.abs(X-a);dx=np.minimum(dx,1-dx);dy=np.abs(Y-b);dy=np.minimum(dy,1-dy);d=np.hypot(dx,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,k,idx);d1=np.where(m,d,d1)
    return d1,d2,idx,r
def ss(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):return np.asarray(a,float)*(1-t[...,None])+np.asarray(b,float)*t[...,None]
def hexc(h):return np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
def flat(h):return np.broadcast_to(hexc(h),(N,N,3)).astype(float)
def save(n,rgb,a):Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype(np.uint8)).save(f'{out}/{n}.png');Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).resize((256,256)).save(f'/home/user/w/sk_{n}.jpg')
# 荒漠碎形: pixel camo
q=64;blk=lambda s,f:np.kron(noise(f,3,s)[::N//q,::N//q],np.ones((N//q,N//q)))
c=flat('b59a6e');c=mix(c,hexc('7d6a4a'),(blk(1,5)>.53)*1.);c=mix(c,hexc('4d4535'),(blk(2,6)>.58)*1.);c=mix(c,hexc('d6c49b'),(blk(3,7)>.62)*1.);save('dune',c,np.zeros((N,N)))
# 等高線
h=noise(3,4,11);l=np.abs((h*22)%1-.5)*2;ln=ss(.84,.97,l);thick=ss(.9,.99,np.abs((h*4.4)%1-.5)*2);c=mix(flat('1b2226'),hexc('2d3a3f'),h);c=mix(c,hexc('35c9a5'),np.clip(ln*.75+thick,0,1));save('contour',c,np.clip(ln*.5+thick,0,1)*.8)
# 霜刃
wx,wy=(noise(6,3,21)-.5)*.06,(noise(6,3,22)-.5)*.06;d1,d2,ix,r=vor(46,5,wx,wy);e=1-ss(.002,.016,d2-d1);f1,f2,_,_=vor(170,6,wx,wy);e2=1-ss(.001,.006,f2-f1);sh=r.random(46)[ix]
c=mix(mix(flat('dfeaf0'),hexc('8fb6cc'),sh*.8),hexc('f6fbff'),noise(8,4,23)*.5);c=mix(c,hexc('3d7ea6'),np.clip(e*.9+e2*.28,0,1));save('frost',c,e*.0)
# 金繕
d1,d2,ix,r=vor(16,9,(noise(5,4,31)-.5)*.12,(noise(5,4,32)-.5)*.12);w=.004+.012*noise(6,2,33);e=1-ss(w*.6,w*1.25,d2-d1);c=mix(flat('efe9df'),hexc('d9d2c6'),noise(4,4,34));cr=noise(40,2,35);c=mix(c,hexc('f0b43c'),e);save('kintsugi',c,e)
# 熔核
d1,d2,ix,r=vor(38,14,(noise(6,4,41)-.5)*.1,(noise(6,4,42)-.5)*.1);g=d2-d1;e=(1-ss(.0,.02,g));hal=(1-ss(.0,.07,g))**2;roc=noise(24,4,43);c=mix(flat('17130f'),hexc('3a3029'),roc);c=mix(c,hexc('b01c02'),hal*.7*noise(5,2,44)*1.6);c=mix(c,hexc('ff8a1e'),e*ss(.25,.5,noise(5,2,44)));save('magma',c,np.clip(e*ss(.25,.5,noise(5,2,44))+hal*.25,0,1))
# 霓虹電路
c=flat('10131c');m=np.zeros((N,N));col=np.zeros((N,N,3));r=np.random.default_rng(3);g=32
def dot(px,py,rad,cc):
    dx=np.abs(x*N-px);dx=np.minimum(dx,N-dx);dy=np.abs(y*N-py);dy=np.minimum(dy,N-dy);k=np.maximum(dx,dy)<rad;m[k]=1;col[k]=cc
for t in range(64):
    a,b=r.integers(0,g,2)*N//g;cc=hexc(['23e5ff','ff3fa4','23e5ff','8a5cff'][t%4]);dot(a,b,9,cc);dx,dy=[(1,0),(0,1),(-1,0),(0,-1)][r.integers(4)]
    for s in range(r.integers(2,6)):
        Ln=r.integers(1,5)*N//g;ii=(a+dx*np.arange(Ln+1)).astype(int);jj=(b+dy*np.arange(Ln+1)).astype(int)
        for w_ in range(-2,3):
            A,B=((ii)%N,(jj+w_)%N) if dx else((ii+w_)%N,jj%N);m[B,A]=1;col[B,A]=cc
        a+=dx*Ln;b+=dy*Ln;dx,dy=(dy,dx) if r.random()<.5 else(-dy,-dx)
    dot(a,b,7,cc)
pan=(np.abs((x*16)%1-.5)>.48)|(np.abs((y*16)%1-.5)>.48);c=mix(c,hexc('232a3a'),pan*1.);c=np.where(m[...,None]>0,col,c);save('circuit',c,m)
# 浪紋 (seigaiha)
c=flat('12233f');m=np.zeros((N,N));K=8;done=np.zeros((N,N),bool)
for row in range(2*K+2,-3,-1):
    cy=row/(2*K);off=(row%2)*.5/K
    u=((x-off)*K)%1-.5;rr=np.hypot(u/K,(y-cy))*K
    for sh in(0,):
        k=(rr<.5)&(y<=cy+1e-9)&~done if False else (rr<.5)
        ring=ss(.86,.97,np.abs((rr*8)%1-.5)*2);k2=k&(y<=cy);m=np.where(k2,ring,m)
m=np.zeros((N,N))
for row in range(-1,2*K+3):
    cy=row/(2*K);off=(row%2)*.5/K;u=((x-off)*K)%1-.5;rr=np.hypot(u,(y-cy)*K);k=rr<.5;m=np.where(k,ss(.55,.9,np.abs((rr*8+.5)%1-.5)*2),m)
c=mix(mix(flat('0f1e38'),hexc('1f3f6e'),noise(4,3,51)),hexc('d8a94a'),m);save('wave',c,m)
# 虎煞
v=y+(noise(4,4,61)-.5)*.32;s=np.abs((v*9+noise(5,3,62)*1.2)%1-.5)*2;w=.35+.5*noise(7,3,63);st=ss(w,w+.06,s);c=mix(mix(flat('e07a1f'),hexc('f2b04a'),noise(5,3,64)),hexc('15110e'),1-st);save('tiger',c,np.zeros((N,N)))
