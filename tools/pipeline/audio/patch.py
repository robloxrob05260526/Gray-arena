"""Re-runnable: apply realistic audio v2 to index.html. usage: python3 -I patch.py index.html"""
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__));p=sys.argv[1];s=open(p,encoding='utf-8').read()
if '寫實音效 v2' in s: sys.exit('already patched')
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: sys.exit(f'expected {cnt} got {n}: {a[:80]}')
    s=s.replace(a,b)
i0=s.index('// ================= 實錄音效（Free Firearms SFX Library，CC0） =================')
end_marker="synthMech(kind,delay)};";i1=s.index(end_marker,i0)+len(end_marker)
s=s[:i0]+open(os.path.join(D,'snd2.js'),encoding='utf-8').read().rstrip()+s[i1:]
rep("gunSnd(w.snd,1,0,0,w.sup)","gunSnd(w.snd,1,0,0,w.sup,null,{own:1,k:gn.k})")
rep("gunSnd(e.W.snd,clamp(1.05-dist/60,.1,1),Math.sin(rel),clamp(dist/70,0,1),false,rel)","gunSnd(e.W.snd,clamp(1.05-dist/60,.1,1),Math.sin(rel),clamp(dist/70,0,1),false,rel,{k:GCAT[e.wpn]||'k47',d:dist,x:e.g.position.x,z:e.g.position.z})")
rep("if(dist<35&&Math.random()<.6)sfx.whiz(Math.sin(rel))","if(dist>4&&dist<160&&Math.random()<.75)sfx.whiz(Math.sin(rel),(GSPEC[GCAT[e.wpn]]||GSPEC.k47)[3],clamp(1.1-dist/160,.35,1),rel)")
rep("gunSnd(sn,clamp(1.05-dist/90,.08,1),Math.sin(rel),clamp(dist/90,0,1),false,rel);","gunSnd(sn,clamp(1.05-dist/90,.08,1),Math.sin(rel),clamp(dist/90,0,1),false,rel,{k:ev.k,d:dist,x:ev.x,z:ev.z});flyby(ev.x,ev.y,ev.z,d.x,d.y,d.z,ev.len||300,(GSPEC[ev.k]||GSPEC.ar)[3]);",2)
rep("gunSnd(e.W.snd,clamp(1.05-pd/90,.06,1),Math.sin(rel),clamp(pd/90,0,1),false,rel)","gunSnd(e.W.snd,clamp(1.05-pd/90,.06,1),Math.sin(rel),clamp(pd/90,0,1),false,rel,{k:GCAT[e.wpn]||'k47',d:pd,x:gp.x,z:gp.z})")
rep("sfx.estep(clamp(.03+k*k*.3,.03,.33),Math.sin(rel),rel)","sfx.estep(clamp(.03+k*k*.3,.03,.33),Math.sin(rel),rel,x,z,y)")
a=s.index("let ambT=25;function ambient(dt){");b=s.index("\n",a)
s=s[:a]+"let ambT=25;"+open(os.path.join(D,'ambient.js'),encoding='utf-8').read().strip()+s[b:]
rep("function impSnd(kd,pt){if(!AC)return;","function impSnd(kd,pt){if(!AC)return;if(typeof impReal==='function'&&impReal(kd,pt))return;")
rep("REVMUL=inside(P.pos.x,P.pos.z)?2.4:1}","REVMUL=inside(P.pos.x,P.pos.z)?2.4:1;sndEnv()}")
rep("MODE='normal';startWind();","MODE='normal';startWind();ambStart();")
open(p,'w',encoding='utf-8').write(s);print('ok')
