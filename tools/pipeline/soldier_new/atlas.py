from PIL import Image
import json,os
T='/tmp/sk/ms/textures/'
S=2048
cells={'Uniform':(0,0,1024),'Vest':(1024,0,512),'Helmet':(1536,0,512),'Shoes':(1024,512,512),'Gloves':(1536,512,512),
'Belt':(0,1024,512),'Holster':(512,1024,512),'Pouch':(1024,1024,512),'Face':(1536,1024,512),
'Belt_Lock':(0,1536,256),'Bullet':(256,1536,256),'Scabbared':(512,1536,256),'Eyes':(768,1536,256),'Blade':(1024,1536,256),'magazine':(1280,1536,256),'material':(1536,1536,256),
'Material.002':(1792,1536,64),'Material.004':(1856,1536,64),'Glasses':(1920,1536,64)}
solid={'Material.002':(40,40,42),'Material.004':(150,60,25),'Glasses':(30,24,22)}
json.dump(cells,open('/tmp/ns/cells.json','w'))
def build(kind,size,default):
    k=size/S;A=Image.new('RGB',(size,size),default)
    for n,(x,y,w) in cells.items():
        f=T+n+'_'+kind+'.png'
        if os.path.exists(f):im=Image.open(f).convert('RGB').resize((max(1,int(w*k)),max(1,int(w*k))),Image.LANCZOS)
        else:
            c=solid.get(n,default) if kind=='baseColor' else default
            im=Image.new('RGB',(max(1,int(w*k)),max(1,int(w*k))),c)
        A.paste(im,(int(x*k),int(y*k)))
    return A
build('baseColor',2048,(60,60,60)).save('/tmp/ns/atlas_col.jpg',quality=90)
build('normal',1024,(128,128,255)).save('/tmp/ns/atlas_nrm.jpg',quality=92)
build('metallicRoughness',512,(255,200,0)).save('/tmp/ns/atlas_mr.jpg',quality=90)
print('ok')
