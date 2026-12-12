import json,sys,os,urllib.request
import urllib.request as U
op=U.build_opener();op.addheaders=[('User-Agent','asset-fetch/1.0')];U.install_opener(op)
for k in sys.argv[1:]:
    d=json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{k}'))
    g=d['gltf'].get('1k') or d['gltf'][min(d['gltf'])]
    g=g['gltf'];os.makedirs(f'ph/{k}',exist_ok=True)
    urllib.request.urlretrieve(g['url'],f'ph/{k}/{k}.gltf')
    for p,f in g.get('include',{}).items():
        os.makedirs(os.path.dirname(f'ph/{k}/{p}') or '.',exist_ok=True);urllib.request.urlretrieve(f['url'],f'ph/{k}/{p}')
    print(k,'ok')
