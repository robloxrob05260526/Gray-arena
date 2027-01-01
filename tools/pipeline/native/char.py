"""Rigged soldier (Sketchfab gltf) -> atlas-textured soldier + separate rifle, for the native build.
Current pose (standing, rifle in hands) becomes the rest pose, so finger grip is baked in."""
import bpy,sys,os,json,math,numpy as np
from mathutils import Matrix,Vector
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src,out,name=sys.argv[1:4];CFG=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'chars.json')))[name]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{src}/scene.gltf')
S=bpy.context.scene;S.frame_set(1);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
arm=[o for o in S.objects if o.type=='ARMATURE'][0]
TEX=f'{src}/textures'
def tex(m,s):
    for e in('png','jpeg','jpg'):
        if os.path.exists(f'{TEX}/{m}_{s}.{e}'):return f'{TEX}/{m}_{s}.{e}'
def chain(o):
    while o:yield o;o=o.parent
def bone_of(o):
    for p in chain(o):
        if p.parent_type=='BONE':return p.parent_bone
body=[];gun=[]
for o in list(S.objects):
    if o.type!='MESH' or o.name.startswith('Icosphere'):continue
    m=o.data.materials[0].name
    if m in CFG['drop']:continue
    up=' '.join(p.name for p in chain(o))
    (gun if any(g in up for g in CFG['gun']) else body).append(o)
def bake(o,skinned):
    """world-space posed copy, keeping weights / bone parent as a group"""
    ev=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(ev,preserve_all_data_layers=True,depsgraph=dg)
    me.transform(ev.matrix_world);n=bpy.data.objects.new(o.name+'_b',me);S.collection.objects.link(n)
    if skinned:
        if o.vertex_groups and len(o.vertex_groups)>1:
            for g in o.vertex_groups:n.vertex_groups.new(name=g.name)
        else:
            b=bone_of(o) or next(x.name for x in arm.data.bones if ':Spine1_' in x.name);print('rigid',o.name,b);n.vertex_groups.new(name=b).add(range(len(me.vertices)),1,'REPLACE')
    return n
def atlas(objs,tiles,size,fn):
    big=[np.zeros((size,size,3),np.uint8) for _ in range(3)];big[1][:]=(128,128,255);big[2][:]=(255,200,0)
    for m,(cx,cy,s) in tiles.items():
        for k,sf in enumerate(('baseColor','normal','metallicRoughness')):
            p=tex(m,sf)
            if p:big[k][cy:cy+s,cx:cx+s]=np.asarray(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS))
    Image.fromarray(big[0]).save(fn+'_a.jpg',quality=93)
    Image.fromarray(big[1]).resize((size//2,)*2,Image.LANCZOS).save(fn+'_n.png');Image.fromarray(big[2]).resize((size//2,)*2,Image.LANCZOS).save(fn+'_r.png')
    for o in objs:
        m=o.data.materials[0].name;cx,cy,s=tiles[m];uv=o.data.uv_layers[0].data
        for p in o.data.polygons:
            U=np.array([uv[i].uv[:] for i in p.loop_indices]);U-=np.floor(U.mean(0))
            U=np.clip(U,.002,.998)
            for i,(u,v) in zip(p.loop_indices,U):uv[i].uv=((cx+u*s)/size,1-(cy+(1-v)*s)/size)
def join(objs,nm,mat):
    M=bpy.data.materials.new(mat)
    for o in objs:
        while len(o.data.uv_layers)>1:o.data.uv_layers.remove(o.data.uv_layers[-1])
        o.data.uv_layers[0].name='UVMap'
        for c in list(o.data.color_attributes):o.data.color_attributes.remove(c)
        o.data.materials.clear();o.data.materials.append(M)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();objs[0].name=nm;objs[0].data.name=nm;return objs[0]
def deci(o,r):
    if r>=1:return
    md=o.modifiers.new('d','DECIMATE');md.ratio=r;md.use_collapse_triangulate=True
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=md.name)
B=[bake(o,True) for o in body];Gm=[bake(o,False) for o in gun]
# --- rifle frame: snap principal axes to node axes
gr=next(p for p in chain(gun[0]) if any(g in p.name for g in CFG['gun']));R=np.array(gun[0].matrix_world.to_3x3());R/=np.linalg.norm(R,axis=0)
V=np.concatenate([np.array([v.co[:] for v in o.data.vertices]) for o in Gm]);c=(V.min(0)+V.max(0))/2
ev,E=np.linalg.eigh(np.cov((V-V.mean(0)).T));pose=lambda b:np.array(arm.matrix_world@arm.pose.bones[b].head)
bn=lambda s:next(b.name for b in arm.data.bones if b.name.split(':')[-1].rsplit('_',1)[0]==s)
RH,LH=pose(bn('RightHand')),pose(bn('LeftHand'))
snap=lambda a:max((R[:,i]*s for i in range(3) for s in(1,-1)),key=lambda x:x@a)
fwd=snap(E[:,2]);fwd=fwd if fwd@(LH-RH)>0 else -fwd
up=snap(E[:,1]);up=up if up[2]>0 else -up
if abs(up@fwd)>.5:up=[x for x in(R[:,i] for i in range(3)) if abs(x@fwd)<.5][0]
side=np.cross(fwd,up);q=(V-V.mean(0));L=q@fwd;org=V.mean(0)
F=np.eye(4);F[:3,0]=side;F[:3,1]=fwd;F[:3,2]=up;F[:3,3]=org # blender local: x right, y fwd, z up -> glTF -Z forward
print('GUN fwd',fwd.round(2),'up',up.round(2),'len',(L.max()-L.min()).round(3))
Fi=Matrix(np.linalg.inv(F).tolist())
for o in Gm:o.data.transform(Fi)
for o in B:
    m=o.data.materials[0].name;deci(o,CFG['ratio'].get(m,CFG['ratio']['*']))
for o in Gm:deci(o,CFG['gunratio'])
os.makedirs(out,exist_ok=True)
atlas(B,{k:v for k,v in CFG['tiles'].items()},4096,f'{out}/{name}');atlas(Gm,CFG['guntiles'],2048,f'{out}/{name}_gun')
b=join(B,name,'soldier');g=join(Gm,name+'_gun','rifle')
Y=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],float) # blender->glTF
pb={x.name.split(':')[-1].rsplit('_',1)[0]:(Y@np.array(arm.matrix_world@x.matrix)).tolist() for x in arm.pose.bones}
print('tris',len(b.data.polygons),len(g.data.polygons))
# pose -> rest
for o in list(S.objects):
    if o not in(b,g,arm):bpy.data.objects.remove(o,do_unlink=True)
mw=arm.matrix_world.copy();bpy.context.view_layer.objects.active=arm;arm.select_set(True)
bpy.ops.object.mode_set(mode='POSE');bpy.ops.pose.armature_apply(selected=False);bpy.ops.object.mode_set(mode='OBJECT')
arm.animation_data_clear();arm.parent=None;arm.matrix_world=mw
for x in arm.pose.bones:x.matrix_basis=Matrix()
bpy.ops.object.select_all(action='DESELECT');arm.select_set(True);bpy.context.view_layer.objects.active=arm;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for x in arm.data.bones:x.name=x.name.split(':')[-1].rsplit('_',1)[0]
for v in b.vertex_groups:v.name=v.name.split(':')[-1].rsplit('_',1)[0]
b.parent=arm;b.modifiers.new('a','ARMATURE').object=arm
def exp(objs,fn):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=fn,export_format='GLB',use_selection=True,export_animations=False,export_tangents=True,export_image_format='NONE',export_yup=True,export_all_influences=False)
exp([b,arm],f'{out}/{name}.glb');exp([g],f'{out}/{name}_gun.glb')
json.dump({'gun':(Y@F@np.linalg.inv(Y)).tolist(),'pose':pb,'len':float(L.max()-L.min()),'zmin':float(L.min()),'zmax':float(L.max())},open(f'/home/user/w/{name}_meta.json','w'))
