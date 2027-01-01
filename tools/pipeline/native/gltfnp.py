"""Tiny numpy glTF helper: accessors, node world matrices, animation sampling, skinning."""
import json,os,struct,base64
import numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def quat2m(q):
    x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
class G:
    def __init__(s,path):
        if path.endswith('.glb'):
            b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.bin=[b[20+n+8:]]
        else:
            s.j=json.load(open(path));s.bin=[open(os.path.join(os.path.dirname(path),b['uri']),'rb').read() for b in s.j['buffers']]
        s.par={c:i for i,n in enumerate(s.j['nodes']) for c in n.get('children',[])}
        s.name={n.get('name'):i for i,n in enumerate(s.j['nodes'])}
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);nc=NC[a['type']]
        off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or dt.itemsize*nc
        raw=np.frombuffer(s.bin[v['buffer']],np.uint8,count=st*(a['count']-1)+dt.itemsize*nc,offset=off)
        o=np.lib.stride_tricks.as_strided(raw,(a['count'],dt.itemsize*nc),(st,1)).copy().view(dt).reshape(a['count'],nc)
        if a.get('normalized'):o=o.astype(np.float32)/np.iinfo(dt).max
        return o
    def trs(s,i):
        n=s.j['nodes'][i]
        if 'matrix' in n:
            m=np.array(n['matrix'],float).reshape(4,4).T;sc=np.linalg.norm(m[:3,:3],axis=0);return m[:3,3],None,sc,m[:3,:3]/sc
        return np.array(n.get('translation',[0,0,0]),float),np.array(n.get('rotation',[0,0,0,1]),float),np.array(n.get('scale',[1,1,1]),float),None
    def sample(s,ai,t):
        o={}
        for c in s.j['animations'][ai]['channels']:
            sm=s.j['animations'][ai]['samplers'][c['sampler']];T=s.acc(sm['input'])[:,0];V=s.acc(sm['output']).astype(float)
            if sm.get('interpolation')=='CUBICSPLINE':V=V[1::3]
            k=int(np.clip(np.searchsorted(T,t)-1,0,max(0,len(T)-2)));
            if len(T)==1:v=V[0]
            else:
                f=np.clip((t-T[k])/max(1e-9,T[k+1]-T[k]),0,1);a,b=V[k],V[k+1]
                if c['target']['path']=='rotation' and a@b<0:b=-b
                v=a*(1-f)+b*f
            o.setdefault(c['target']['node'],{})[c['target']['path']]=v
        return o
    def worlds(s,pose=None):
        pose=pose or {};W={}
        def w(i):
            if i in W:return W[i]
            t,q,sc,R=s.trs(i);p=pose.get(i,{})
            t=p.get('translation',t);sc=p.get('scale',sc)
            if 'rotation' in p:R=quat2m(p['rotation'])
            elif R is None:R=quat2m(q)
            m=np.eye(4);m[:3,:3]=R*sc;m[:3,3]=t
            W[i]=w(s.par[i])@m if i in s.par else m;return W[i]
        for i in range(len(s.j['nodes'])):w(i)
        return W
    def skinned(s,ni,W):
        """posed vertex positions of every primitive of node ni"""
        n=s.j['nodes'][ni];sk=s.j['skins'][n['skin']];ib=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
        M=np.stack([W[j]@ib[k] for k,j in enumerate(sk['joints'])]);out=[]
        for p in s.j['meshes'][n['mesh']]['primitives']:
            A=p['attributes'];P=s.acc(A['POSITION']);P=np.c_[P,np.ones(len(P))];J=s.acc(A['JOINTS_0']);w=s.acc(A['WEIGHTS_0'])
            out.append(np.einsum('nk,nkij,nj->ni',w,M[J],P)[:,:3])
        return out
