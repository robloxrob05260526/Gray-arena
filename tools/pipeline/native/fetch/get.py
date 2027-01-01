import json,sys,urllib.request,os,time,zipfile
for a in sys.argv[1:]:
    n,u=a.split('=');o=f'dl/{n}'
    if os.path.exists(o): continue
    for t in range(6):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.sketchfab.com/v3/models/{u}/download',headers={'User-Agent':'asset-tool'})));break
        except Exception as e: print(n,e,flush=True); time.sleep(45)
    else: continue
    urllib.request.urlretrieve(r['gltf']['url'],f'dl/{n}.zip'); os.makedirs(o)
    zipfile.ZipFile(f'dl/{n}.zip').extractall(o); os.remove(f'dl/{n}.zip'); print(n,r['gltf']['size']>>20,'MB',flush=True)
