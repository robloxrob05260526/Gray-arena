# usage: get.py key src   (src = ph:<id> or sf:<uid>)  -> dl/<key>/model.(gltf|glb)
import json,subprocess,sys,os
k,src=sys.argv[1],sys.argv[2];d=f'dl/{k}';os.makedirs(d,exist_ok=True)
def get(u,p):subprocess.run(['curl','-s','-L','-o',p,u],check=True)
if src.startswith('ph:'):
  i=src[3:];j=json.loads(subprocess.run(['curl','-s',f'https://api.polyhaven.com/files/{i}'],capture_output=True,text=True).stdout)
  g=j['gltf']['2k']['gltf'];get(g['url'],f'{d}/model.gltf')
  for p,v in g['include'].items():os.makedirs(os.path.dirname(f'{d}/{p}'),exist_ok=True);get(v['url'],f'{d}/{p}')
  print(k,'ph',i,'CC0')
else:
  u=src[3:];info=json.loads(subprocess.run(['curl','-s',f'https://api.sketchfab.com/v3/models/{u}'],capture_output=True,text=True).stdout)
  dl=json.loads(subprocess.run(['curl','-s',f'https://api.sketchfab.com/v3/models/{u}/download'],capture_output=True,text=True).stdout)
  get(dl['glb']['url'],f'{d}/model.glb')
  print(k,'sf',info['license']['slug'],'|',info['name'],'|',info['user']['username'],'|',info['viewerUrl'])
