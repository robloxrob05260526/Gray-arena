"""Bake soldier clips: legs/hips from the CC0 locomotion set (soldier.glb + soldier_anim.json), rifle hold by IK.
Output: <name>_anim.json {fps,clips:{n:{n,bones:{b:[x,y,z,w...]},hip:[...]}},gun:[16]}"""
import sys,os,json,base64,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from gltfnp import G,quat2m
root,name=sys.argv[1:3]
def R(m):m=np.asarray(m)[:3,:3];return m/np.linalg.norm(m,axis=0)
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def unit(v):return v/np.linalg.norm(v)
def align(a,b):
    a,b=unit(a),unit(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def m2q(m):
    t=np.trace(m);
    if t>0:s=np.sqrt(t+1)*2;q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2;q=[0]*4;q[i]=s/4;q[3]=(m[k,j]-m[j,k])/s;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s
    q=np.array(q);return q/np.linalg.norm(q)
def slerpm(a,b,t): # rotation matrices
    q0,q1=m2q(a),m2q(b);q1=q1 if q0@q1>0 else -q1;return quat2m(q0*(1-t)+q1*t)
S=G(f'{root}/soldier.glb');A=json.load(open(f'{root}/art/anim/soldier_anim.json'));Ws=S.worlds()
sn={n.get('name','').split(':')[-1]:i for i,n in enumerate(S.j['nodes'])}
T=G(f'{root}/native/assets/chars/{name}.glb');Wt=T.worlds();tn={n.get('name',''):i for i,n in enumerate(T.j['nodes'])}
meta=json.load(open(f'/home/user/w/{name}_meta.json'));O=G(f'/home/user/w/dl/{name}/scene.gltf')
# original bind (upright, standard axes) in the same node naming
sk=O.j['skins'][0];ib=O.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
bind={O.j['nodes'][j]['name'].split(':')[-1].rsplit('_',1)[0]:np.linalg.inv(ib[k]) for k,j in enumerate(sk['joints'])}
bones=[b for b in bind if b in tn and b!='GLTF_created_0']
# conversion: exported rest axes vs original node axes in the same pose
conv={b:R(np.array(meta['pose'][b])).T@R(Wt[tn[b]]) for b in bones if b in meta['pose']}
order=[];par={}
def walk(i,p):
    n=T.j['nodes'][i].get('name')
    if n in conv:order.append(n);par[n]=p;p=n
    for c in T.j['nodes'][i].get('children',[]):walk(c,p)
for r in T.j['scenes'][0]['nodes']:walk(r,None)
ofs={b:(np.linalg.inv(Wt[tn[par[b]]])@Wt[tn[b]])[:3,3] if par[b] else None for b in order}
P0={b:Wt[tn[b]][:3,3] for b in order};F=ry(np.pi)
hipT=bind['Hips'];hs=np.linalg.norm(P0['Hips']-P0['LeftUpLeg']);
legT=sum(np.linalg.norm(P0[a]-P0[b]) for a,b in(('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot')));legS=sum(np.linalg.norm(Ws[sn[a]][:3,3]-Ws[sn[b]][:3,3]) for a,b in(('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot')));k=legT/legS
def srcw(clip,f):
    c=A['clips'][clip];pose={}
    for b,s in c['q'].items():
        q=np.frombuffer(base64.b64decode(s),np.int16).reshape(-1,4)[f]/32767.;pose[sn[b]]={'rotation':q}
    p=np.frombuffer(base64.b64decode(c['p']),np.int16).reshape(-1,3)[f]/100.;pose.setdefault(sn['Hips'],{})['translation']=p
    return S.worlds(pose)
bd={b:R(bind[b]) for b in order if b in bind}
corr={}
for b in order:
    c=np.eye(3)
    if b.endswith(('UpLeg','Leg','Arm','ForeArm')) and b in sn:c=align(bd[b][:,1],F@R(Ws[sn[b]])[:,1])
    corr[b]=c@bd[b]
def copyrot(b,W):return F@R(W[sn[b]])@R(Ws[sn[b]]).T@F.T@corr[b]
GUN=np.array(meta['gun']);rel={h:np.linalg.inv(np.array(meta['pose'][h]))@GUN for h in('RightHand','LeftHand')}
for h in rel:
    sc=np.linalg.norm(np.array(meta['pose'][h])[:3,0]);rel[h][:3,3]*=sc;rel[h][:3,:3]/=np.linalg.norm(rel[h][:3,:3],axis=0)
def ik(W,sd,hand,pole):
    a,b,c=sd+'Arm',sd+'ForeArm',sd+'Hand';pa=W[a][:3,3];l1=np.linalg.norm(P0[a]-P0[b]);l2=np.linalg.norm(P0[b]-P0[c]);t=hand[:3,3];d=t-pa;L=np.linalg.norm(d)
    if L>(l1+l2)*.998:ik.over=max(ik.over,L-(l1+l2));L=(l1+l2)*.998;t=pa+unit(d)*L
    u=unit(d);x=(l1*l1-l2*l2+L*L)/(2*L);h=np.sqrt(max(0,l1*l1-x*x));pl=unit(pole-u*(pole@u));el=pa+u*x+pl*h
    for bn_,p,q in((a,pa,el),(b,el,t)):
        r0=W[bn_][:3,:3];r1=align(r0[:,1],q-p)@r0;W[bn_]=np.eye(4);W[bn_][:3,:3]=r1;W[bn_][:3,3]=p
    # share the wrist roll with the forearm so the cuff does not candy-wrap
    W[c]=hand.copy();W[c][:3,3]=t
    fa=W[b][:3,:3];hr=align(hand[:3,1],fa[:,1])@hand[:3,:3];W[b][:3,:3]=slerpm(fa,hr,.5)
ik.over=0
FPS=30
def bake(src,mode,rev=False,leg=0.):
    c=A['clips'][src];n=c['n'];tr={b:[] for b in order};hip=[];gunw=None
    for f in range(n):
        Wc=srcw(src,n-1-f if rev else f);W={};
        aimed=mode in('aim','low','run')
        yaw={'aim':-.55,'low':-.25,'run':-.15}.get(mode,0);pit={'aim':.1,'low':.06,'run':.16}.get(mode,0)
        hp=F@(Wc[sn['Hips']][:3,3]-Ws[sn['Hips']][:3,3])*k+np.array([0,P0['Hips'][1]*0+(Ws[sn['Hips']][1,3]*k),0]);hp[1]+=0
        for b in order:
            M=np.eye(4)
            if b in sn:r=copyrot(b,Wc)
            else:r=None
            lowerb=b=='Hips' or 'Leg' in b or 'Foot' in b or 'Toe' in b
            if r is not None and lowerb and leg:r=ry(leg)@r
            if aimed and b in('Spine','Spine1','Spine2','Neck','Head'):
                w={'Spine':.4,'Spine1':.75,'Spine2':1,'Neck':.45,'Head':0}[b]
                tgt=ry(yaw*w)@rx(pit*w if b[0]=='S' else (.05 if mode!='aim' else .1))@(rz(-.16) if b=='Head' and mode=='aim' else np.eye(3))@bd[b];r=slerpm(r,tgt,.8 if b!='Head' else .9)
            if par[b] is None:M[:3,3]=hp
            else:M[:3,3]=(W[par[b]]@np.r_[ofs_o[b],1])[:3]
            if r is None or (aimed and b.endswith('Shoulder')):
                r=W[par[b]][:3,:3]@lrest[b]
            M[:3,:3]=r;W[b]=M
        if aimed:
            sh=W['RightArm'][:3,3];ch=W['Spine2'][:3,:3]@bd['Spine2'].T
            # gun axes (glTF local: -Z fwd, Y up) ; world forward = +Z
            if mode=='aim':D=ry(np.pi);stock=sh+np.array([.085,.06,.05])
            elif mode=='low':D=ch@ry(.55)@rx(.55)@ry(np.pi);stock=sh+ch@np.array([.1,-.06,.06])
            else:D=ch@ry(1.0)@rx(.35)@ry(np.pi);stock=sh+ch@np.array([.08,-.13,.1])
            Gw=np.eye(4);Gw[:3,:3]=D;Gw[:3,3]=stock-D@np.array([0,0,-meta['zmin']])
            for sd,pole in(('Right',[-.7,-.8,-.1]),('Left',[.35,-1,0])):
                h=Gw@np.linalg.inv(rel[sd+'Hand']);h[:3,3]=(Gw@np.r_[np.linalg.inv(rel[sd+'Hand'])[:3,3],1])[:3]
                if sd=='Left': # slide the support hand back along the handguard until the arm can reach
                    mx=sum(np.linalg.norm(P0[a]-P0[b]) for a,b in(('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand')))*.985;z=0
                    while np.linalg.norm(h[:3,3]-W['LeftArm'][:3,3])>mx and z<.22:h[:3,3]+=D@np.array([0,0,.005]);z+=.005
                ik(W,sd,h,np.array(pole,float))
            for b in order: # fingers follow the hands
                if 'Hand' in b and not b.endswith('Hand'):
                    M=np.eye(4);M[:3,:3]=W[par[b]][:3,:3]@lrest[b];M[:3,3]=(W[par[b]]@np.r_[ofs_o[b],1])[:3];W[b]=M
        for b in order:
            r=W[b][:3,:3]@conv[b]
            l=r if par[b] is None else (W[par[b]][:3,:3]@conv[par[b]]).T@r
            q=m2q(l)
            if tr[b] and np.dot(tr[b][-1],q)<0:q=-q
            tr[b].append(q)
        hip.append(W['Hips'][:3,3])
    if par['Hips'] is None:
        pr=Wt[T.par[tn['Hips']]] if tn['Hips'] in T.par else np.eye(4)
        hip=[(np.linalg.inv(pr)@np.r_[h,1])[:3] for h in hip];Rp=R(pr)
        for b in order:
            if par[b] is None:tr[b]=[m2q(Rp.T@quat2m(q)) for q in tr[b]]
    return {'n':n,'rev':rev,'bones':{b:np.round(np.array(v),4).ravel().tolist() for b,v in tr.items() if not(b.endswith('_End') or b.endswith('4'))},'hip':np.round(np.array(hip),4).ravel().tolist()}
# local offsets / rest rotations expressed in original axes of the standing pose
pw={b:R(np.array(meta['pose'][b])) for b in order}
ofs_o={b:pw[par[b]].T@(P0[b]-P0[par[b]]) if par[b] else None for b in order}
lrest={b:pw[par[b]].T@pw[b] if par[b] else pw[b] for b in order}
C={}
for nm,a in {'aim_idle':('Idle','aim'),'aim_walk':('Walk','aim'),'aim_back':('Walk','aim',True),'aim_jog':('Jog','aim'),'aim_l':('Jog','aim',False,1.1),'aim_r':('Jog','aim',False,-1.1),'aim_crouch':('CrIdle','aim'),'low_idle':('Idle','low'),'low_walk':('Walk','low'),'run':('Sprint','run'),'death':('Death','none')}.items():
    ik.over=0;C[nm]=bake(*a);print(name,nm,C[nm]['n'],'overreach %.3f'%ik.over)
g=conv['RightHand'].T@rel['RightHand'][:3,:3];go=np.eye(4);go[:3,:3]=g;go[:3,3]=conv['RightHand'].T@rel['RightHand'][:3,3]
json.dump({'fps':FPS,'clips':C,'gun':np.round(go,5).tolist(),'muzzle':-meta['zmax']},open(f'{root}/native/assets/chars/{name}_anim.json','w'),separators=(',',':'))
