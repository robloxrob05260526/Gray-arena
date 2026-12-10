import json,subprocess,sys,re,os
from PIL import Image,ImageDraw
BAD=re.compile(r'cs2|cs:go|csgo|counter|cod|call of duty|halo|battlefield|tarkov|sandstorm|pubg|valorant|fortnite|apex|rainbow|r6|payday|stalker|half life|roblox|pixel|psx|ps1|stylized|toon|cartoon|arms|animation|animated|hands',re.I)
Q=json.loads(sys.argv[1]);out={}
for k,qs in Q.items():
  seen=[]
  for q in qs:
   for lic in ['by','cc0']:
     d=json.loads(subprocess.run(['curl','-d','license='+lic,'-s','-G','https://api.sketchfab.com/v3/search','--data-urlencode','q='+q,'-d','type=models','-d','downloadable=true','-d','count=24','-d','max_face_count='+os.environ.get('MAXF','45000'),'-d','min_face_count='+os.environ.get('MINF','3000'),'-d','sort_by=-likeCount'],capture_output=True,text=True).stdout)
     for r in d.get('results',[]):
       if BAD.search(r['name']) or any(s['uid']==r['uid'] for s in seen):continue
       t=sorted(r['thumbnails']['images'],key=lambda i:abs(i['width']-400))[0]['url']
       seen.append(dict(uid=r['uid'],f=r['faceCount'],n=r['name'],u=r['user']['username'],l=r['likeCount'],t=t))
  out[k]=sorted(seen,key=lambda s:-s['l'])[:6]
json.dump(out,open('cand.json','w'),indent=1)
os.makedirs('ct',exist_ok=True)
for k,L in out.items():
  W,H=320,180;im=Image.new('RGB',(W*3,H*2))
  for i,s in enumerate(L):
    p=f"ct/{s['uid']}.jpg"
    if not os.path.exists(p):subprocess.run(['curl','-s','-o',p,s['t']])
    try:t=Image.open(p).convert('RGB').resize((W,H))
    except Exception:continue
    dr=ImageDraw.Draw(t);dr.rectangle((0,0,W,14),fill=(0,0,0));dr.text((3,2),f"{i} {s['n'][:30]} {s['f']//1000}k",fill=(255,255,0));im.paste(t,((i%3)*W,(i//3)*H))
  im.save(f'ct/{k}.jpg')
  for i,s in enumerate(L):print(k,i,s['uid'],s['f'],s['l'],s['n'][:40],'|',s['u'])
