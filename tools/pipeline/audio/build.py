"""Build snd/r/*.mp3 from CC0 source recordings.
usage: python3 -I build.py <FFSL 'Prepared SFX Library' dir> <freesound dir (id.mp3)> <out dir>
Sources and licenses: see CREDITS.md (Free Firearm Sound Library CC0; Freesound CC0)."""
import sys,os,subprocess,json,numpy as np
LIB,FS,OUT=sys.argv[1],sys.argv[2],sys.argv[3];os.makedirs(OUT,exist_ok=True)
SR=44100
def load(p,ch=2,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,dtype=np.float32).reshape(-1,ch).copy()
def save(name,x,kbps):
    x=np.clip(x,-1,1).astype(np.float32);ch=x.shape[1]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac',str(ch),'-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',f'{kbps}k',f'{OUT}/{name}.mp3'],input=x.tobytes(),check=True)
    return os.path.getsize(f'{OUT}/{name}.mp3')
def env(x,win=.004):
    m=np.abs(x).max(1);h=int(SR*win);n=len(m)//h
    return m[:n*h].reshape(n,h).max(1),h
def shots(x,gap=1.0,thr=.3):
    """true shot onsets (sample idx), echoes within `gap` s ignored"""
    e,h=env(x);pk=e.max();on=[];last=-1e9
    for i in range(1,len(e)):
        if e[i]>thr*pk and e[i-1]<=thr*pk and (i-last)*h/SR>gap:
            on.append(i*h);last=i
    out=[]
    for o in on:  # refine: first sample above 8% of local peak
        seg=np.abs(x[max(0,o-h*30):o+h*4]).max(1);lp=seg.max();k=np.argmax(seg>lp*.08)
        out.append(max(0,o-h*30+k-int(SR*.002)))
    return out
def cut(x,s,dur,fin=.0,fout=.2,curve=2.):
    y=x[s:s+int(dur*SR)].copy();n=len(y)
    if fin>0:
        k=int(fin*SR);y[:k]*=np.linspace(0,1,k)[:,None]
    k=int(fout*SR);
    if k: y[n-k:]*=(np.linspace(1,0,k)**curve)[:,None]
    return y
def anchor(x,c,win=.05,back=.04):
    """start sample for a transient near c: local peak, then back to where |x| < 15% of it"""
    a=max(0,c-int(win*SR/3));b=min(len(x),c+int(win*SR));m=np.abs(x[a:b]).max(1);p=a+int(np.argmax(m));pk=m.max()
    e,h=env(x[max(0,p-int(back*SR)):p+1],.001);k=len(e)-1
    while k>0 and e[k-1]>pk*.15:k-=1
    return max(0,p-(len(e)-1-k)*h-int(.002*SR))
def norm(y,peak=.89):
    p=np.abs(y).max();return y*(peak/p) if p>0 else y
def mono(y): return y.mean(1,keepdims=True)
F=lambda d,f:os.path.join(LIB,d,f)
# gun: (folder, near file, mid file)
GUNS={'p9':('Walther PPQ','X_39P','X_31P'),'m45':('1911','A_42P','A_34P'),'r50':('Smith & Wesson 642','V_27P','V_22P'),
 'smg':('Carl Gustav M45','G_31P','G_20P'),'pdw':('PPSh','P_30P','P_16P'),
 'ar':('AR-15','D_32P','D_24P'),'k47':('AK-47','C_28P','C_31P'),'k74':('Savage 10 .300 Blackout','T_27P','T_17P'),'l46':('SKS','U_14P','U_19P'),
 'br17':('Arisaka','E_25P','E_18P'),'dmr':('Marlin 336','I_22P','I_17P'),'sv':('Mosin Nagant','M_21P','M_26P'),'s98':('Tikka','W_29P','W_24P'),'l338':('1917','B_24P','B_16P'),
 'sg':('Nova','O_21P','O_17P'),'sa12':('CD','H_21P','H_16P')}
TAILSRC={'pistol':'m45','smg':'smg','rifle':'k47','heavy':'s98','sg':'sg'}
rep={};tot=0
for g,(d,nf,mf) in GUNS.items():
    x=load(F(d,nf+'.wav'),af='highpass=f=70');on=shots(x);rep[g]={'near':len(on)}
    for i,s in enumerate(on[:2]):
        tot+=save(f'{g}_n{i}',norm(cut(x,s,.55,fout=.3)),96)
    if g in TAILSRC.values():
        fam=[k for k,v in TAILSRC.items() if v==g][0]
        t=cut(x,on[-1]+int(.22*SR),2.4,fin=.06,fout=1.4,curve=1.5);p=np.abs(x[on[0]:on[0]+int(.55*SR)]).max()
        tot+=save(f'tail_{fam}',norm(t,.7),64)
    y=load(F(d,mf+'.wav'),af='highpass=f=60');mo=shots(y);rep[g]['mid']=len(mo)
    tot+=save(f'{g}_m',norm(mono(cut(y,mo[0],1.7,fout=.9,curve=1.5))),56)
# ---- freesound one-shots: name -> (id, start s, dur, fadeout, mono, peak) ; start None = auto onset
def fs(i,ch=2):return load(os.path.join(FS,f'{i}.mp3'),ch)
def auto(x,thr=.3):
    o=shots(x,gap=.2,thr=thr);return anchor(x,o[0],.15) if o else anchor(x,int(np.argmax(np.abs(x).max(1))))
ONE={
 'sup_pistol':(828790,None,.5,.3),
 'sup_rifle':(182815,None,.7,.4),
 'whiz0':(855248,0,.14,.04),'whiz1':(789222,None,.6,.3),'whiz2':(505238,None,.7,.35),
 'imp_metal0':(351371,None,.4,.25),'imp_metal1':(182263,None,.5,.3),'imp_metal2':(399550,None,.5,.3),
 'imp_dirt0':(789388,'peak',.4,.25),'imp_dirt1':(319222,None,.45,.3),'imp_wood0':(319228,None,.3,.15),
 'imp_flesh0':(138480,'peak',.12,.06),'imp_flesh1':(423301,'peak',.3,.18),
 'ric0':(30932,None,.5,.3),'ric1':(392975,0,.6,.3),'ric2':(148840,None,.42,.25),
 'bodyfall':(417994,None,1.2,.5),'charge':(263513,None,.5,.2),
 'dist0':(384717,None,3.,1.5),'dist1':(384715,None,3.,1.5),'dist2':(855244,None,1.2,.6)}
for n,(i,s,dur,fo) in ONE.items():
    x=fs(i);st=auto(x) if s is None else max(0,int(np.argmax(np.abs(x).max(1)))-int(.012*SR)) if s=='peak' else int(s*SR)
    tot+=save(n,norm(mono(cut(x,st,dur,fout=fo)),.85),64)
# concrete impacts from pushkin 'bullet impacts' (many hits)
x=fs(144444);on=shots(x,gap=.25,thr=.35)
for k,s in enumerate(on[:4]): tot+=save(f'imp_conc{k}',norm(mono(cut(x,anchor(x,s,.15),.3,fout=.18)),.85),64)
# ---- footsteps: pick strongest separated steps
def steps(i,n,dur=.3,gap=.3):
    x=mono(fs(i));e,h=env(x,.005);sm=np.convolve(e,np.ones(3)/3,'same')
    cand=[];order=np.argsort(-sm)
    for j in order[:4000]:
        if sm[j]<sm[order[0]]*.25:break
        if all(abs(j-k)*h/SR>gap for k in cand):cand.append(j)
    res=[]
    for j in cand:
        c=j*h;st=anchor(x,c,.03,.06);y=x[st:st+int(dur*SR)]
        if len(y)<int(dur*SR):continue
        a=np.abs(y[:,0]);pk=a[:int(.08*SR)].max();tail=np.median(a[int(.18*SR):])+1e-6;pre=np.abs(x[max(0,st-int(.1*SR)):st]).mean()+1e-6
        res.append((pk/tail*min(1,pk/(pre*8)),st))
    res.sort(reverse=True);out=[]
    for sc,st in res[:n]:out.append(cut(x,st,dur,fout=.12,curve=1.5))
    return out
STEP={'conc':[(459964,3),(813622,3)],'grav':[(530589,3),(521588,3)],'grass':[(521587,3),(331167,3)],'wood':[(543685,3),(459970,3)],'metal':[(696374,3),(556715,1)]}
for surf,lst in STEP.items():
    k=0
    for i,n in lst:
        for y in steps(i,n):tot+=save(f'st_{surf}{k}',norm(y,.8),48);k+=1
    rep['st_'+surf]=k
# ---- ambience loops (mono, crossfaded loop)
def loop(i,s,dur,name,kbps=48,xf=1.5):
    x=mono(fs(i));a=x[int(s*SR):int((s+dur+xf)*SR)].copy();n=int(xf*SR)
    body=a[:len(a)-n].copy();w=np.linspace(0,1,n)[:,None];body[:n]=body[:n]*np.sqrt(w)+a[len(a)-n:]*np.sqrt(1-w)
    return save(name,norm(body,.7),kbps)
tot+=loop(523374,1,20,'amb_wind');tot+=loop(523373,5,24,'amb_forest');tot+=loop(883872,1,16,'amb_indoor')
x=mono(fs(466073))
for k,s in enumerate([1.5,11,19.6,34.8]):tot+=save(f'bird{k}',norm(cut(x,int(s*SR),2.6,fin=.05,fout=.9),.6),48)
x=mono(fs(404334));tot+=save('firefight',norm(cut(x,0,9,fout=2),.8),48)
json.dump(rep,open(os.path.join(OUT,'_report.json'),'w'))
print(rep);print('total KB',tot//1024)
