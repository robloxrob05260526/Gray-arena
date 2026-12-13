import json,sys,os,urllib.request
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
for name in sys.argv[2:]:
    kind=sys.argv[1]
    d=json.loads(get('https://api.polyhaven.com/files/'+name))
    out='dl/'+name;os.makedirs(out,exist_ok=True)
    if kind=='m':
        g=d['gltf'].get('1k') or d['gltf'].get('2k');g=g['gltf']
        open(out+'/'+name+'.gltf','wb').write(get(g['url']))
        for p,v in g.get('include',{}).items():
            fp=out+'/'+p;os.makedirs(os.path.dirname(fp),exist_ok=True);open(fp,'wb').write(get(v['url']))
    else:
        for mp in ['Diffuse','nor_gl','Rough','arm']:
            if mp in d and '1k' in d[mp]:
                v=d[mp]['1k'].get('jpg') or d[mp]['1k'].get('png');open(out+'/'+mp+'.jpg','wb').write(get(v['url']))
    print('ok',name)
