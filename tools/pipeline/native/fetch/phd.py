import json,urllib.request as u,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image;import io,numpy as np
H={'User-Agent':'asset-tool/1.0'};raw=lambda x:u.urlopen(u.Request(x,headers=H),timeout=90).read();g=lambda x:json.loads(raw(x))
O='/home/user/Gray-arena/native/assets/world';os.makedirs(O+'/t',exist_ok=True);os.makedirs(O+'/m',exist_ok=True)
def tex(a):
    a,n=a;f=g(f'https://api.polyhaven.com/files/{a}')
    d=Image.open(io.BytesIO(raw(f['Diffuse']['2k']['jpg']['url']))).convert('RGB');d.save(f'{O}/t/{n}_a.jpg',quality=92)
    nn=Image.open(io.BytesIO(raw(f['nor_gl']['2k']['jpg']['url']))).convert('RGB').resize((1024,1024),Image.LANCZOS);nn.save(f'{O}/t/{n}_n.jpg',quality=95)
    if 'arm' in f:r=Image.open(io.BytesIO(raw(f['arm']['2k']['jpg']['url']))).convert('RGB').resize((1024,1024),Image.LANCZOS)
    else:
        ro=Image.open(io.BytesIO(raw(f['Rough']['2k']['jpg']['url']))).convert('L').resize((1024,1024));r=Image.merge('RGB',(Image.new('L',ro.size,255),ro,Image.new('L',ro.size,0)))
    r.save(f'{O}/t/{n}_r.jpg',quality=92);return n
def mod(a):
    f=g(f'https://api.polyhaven.com/files/{a}')['gltf']['1k']['gltf'];d=f'{O}/m/{a}';os.makedirs(d,exist_ok=True)
    open(f'{d}/{a}.gltf','wb').write(raw(f['url']))
    for p,i in f['include'].items():
        q=os.path.normpath(os.path.join(d,p));assert q.startswith(d+'/');os.makedirs(os.path.dirname(q),exist_ok=True);open(q,'wb').write(raw(i['url']))
    return a
TX=[('concrete_floor_worn_001','floor'),('asphalt_02','asphalt'),('gravel_concrete_03','gravel'),('factory_wall','fwall'),('concrete_wall_003','cwall'),('box_profile_metal_sheet','sheet'),('corrugated_iron_02','iron'),('metal_plate','plate'),('rusty_metal_02','rust'),('brick_wall_001','brick'),('brown_mud_leaves_01','mud')]
MD='barrel_03 concrete_road_barrier_02 metal_trash_can old_tyre portable_generator wooden_military_crate old_military_crate propane_tank utility_box_02 industrial_wall_lamp modular_industrial_pipes_01 cardboard_box_01 plastic_crate_02 small_lpg_tank ammo_box metal_toolbox medical_box'.split()
def s(fn):
    def w(a):
        try:return fn(a)
        except Exception as e:return f'FAIL {a} {e!r}'
    return w
with ThreadPoolExecutor(8) as p:print(list(p.map(s(tex),TX)));print(list(p.map(s(mod),MD)))
f=g('https://api.polyhaven.com/files/kloofendal_48d_partly_cloudy_puresky');open(O+'/sky.hdr','wb').write(raw(f['hdri']['4k']['hdr']['url']))
