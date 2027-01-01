"""Static Sketchfab props -> centred, merged GLB (base at y=0) + 2K textures named <model>_<material>_{a,n,r}"""
import bpy,sys,os,numpy as np
from mathutils import Matrix
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src,out,name,drop,ratio,ts,rot=sys.argv[1:8];drop=[d for d in drop.split(',') if d];ts=int(ts)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{src}/scene.gltf');S=bpy.context.scene;bpy.context.view_layer.update()
O=[]
for o in list(S.objects):
    if o.type=='MESH' and not o.name.startswith('Icosphere') and not any(d in o.name for d in drop):
        me=o.data.copy();me.transform(o.matrix_world);n=bpy.data.objects.new('p',me);S.collection.objects.link(n);O.append(n)
for o in list(S.objects):
    if o not in O:bpy.data.objects.remove(o,do_unlink=True)
for o in O:
    while len(o.data.uv_layers)>1:o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.data.uv_layers[0].name='UVMap';o.select_set(True)
bpy.context.view_layer.objects.active=O[0];bpy.ops.object.join() if len(O)>1 else None;o=O[0];o.name=name;o.data.name=name
o.data.transform(Matrix.Rotation(np.radians(float(rot)),4,'Z'))
V=np.array([v.co[:] for v in o.data.vertices]);lo,hi=V.min(0),V.max(0);o.data.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
if float(ratio)<1:
    m=o.modifiers.new('d','DECIMATE');m.ratio=float(ratio);bpy.ops.object.modifier_apply(modifier='d')
for m in o.data.materials:
    b=m.name
    for s,t in(('baseColor','a'),('normal','n'),('metallicRoughness','r')):
        for e in('png','jpeg','jpg'):
            f=f'{src}/textures/{b}_{s}.{e}'
            if os.path.exists(f):
                im=Image.open(f).convert('RGB');z=ts if t=='a' else ts//2 if ts>1024 else ts;im=im.resize((z,z),Image.LANCZOS);im.save(f'{out}/{name}_{b}_{t}.jpg',quality=93)
bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb',export_format='GLB',use_selection=True,export_animations=False,export_tangents=True,export_image_format='NONE')
print(name,'size',(hi-lo).round(2),'tris',sum(len(p.vertices)-2 for p in o.data.polygons))
