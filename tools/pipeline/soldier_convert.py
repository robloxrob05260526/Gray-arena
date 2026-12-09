import bpy,sys,math
from mathutils import Vector,Matrix
args=sys.argv[sys.argv.index('--')+1:]
VAN,G3D,OUT,RATIO=args[0],args[1],args[2],float(args[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(f):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);return [o for o in bpy.data.objects if o not in before]
va=imp(VAN);V=[o for o in va if o.type=='ARMATURE'][0];V.data.pose_position='REST'
for o in va:
    if o.type=='MESH': bpy.data.objects.remove(o,do_unlink=True)
ga=imp(G3D);GA=[o for o in ga if o.type=='ARMATURE'][0];GA.animation_data_clear() if GA.animation_data else None;GM=[o for o in ga if o.type=='MESH' and o.parent==GA][0]
for o in ga:
    if o.type=='MESH' and o!=GM: bpy.data.objects.remove(o,do_unlink=True)
MAP={'Hips':'Hips','Spine02':'Spine','Spine01':'Spine1','Spine':'Spine2','neck':'Neck','Head':'Head',
 'LeftShoulder':'LeftShoulder','LeftArm':'LeftArm','LeftForeArm':'LeftForeArm','LeftHand':'LeftHand',
 'RightShoulder':'RightShoulder','RightArm':'RightArm','RightForeArm':'RightForeArm','RightHand':'RightHand',
 'LeftUpLeg':'LeftUpLeg','LeftLeg':'LeftLeg','LeftFoot':'LeftFoot','LeftToeBase':'LeftToeBase',
 'RightUpLeg':'RightUpLeg','RightLeg':'RightLeg','RightFoot':'RightFoot','RightToeBase':'RightToeBase'}
# grab3d faces -Y with left at +X; vanguard faces +Y with its left at -X -> rotate 180 about Z
GA.matrix_world=Matrix.Rotation(math.pi,4,'Z')@GA.matrix_world;bpy.context.view_layer.update()
vb=lambda n:V.pose.bones['mixamorig:'+n]
def wdir(arm,pb):
    m=arm.matrix_world;return ((m@pb.tail)-(m@pb.head)).normalized()
# pose grab3d bones so each mapped bone points like its vanguard counterpart (root to leaves)
bpy.context.view_layer.objects.active=GA;bpy.ops.object.mode_set(mode='POSE')
for b in GA.pose.bones: b.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
order=[b for b in GA.pose.bones]
order.sort(key=lambda b:len(b.parent_recursive))
for pb in order:
    if pb.name not in MAP or pb.name in ('Hips','Head','neck'):continue
    # direction of vanguard bone: from its head to child's head (tail for leaves)
    t=wdir(V,vb(MAP[pb.name]));c=wdir(GA,pb)
    q=c.rotation_difference(t)
    mw=GA.matrix_world@pb.matrix
    loc=mw.to_translation();R=q.to_matrix().to_4x4()
    nm=Matrix.Translation(loc)@R@Matrix.Translation(-loc)@mw
    pb.matrix=GA.matrix_world.inverted()@nm
    bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode='OBJECT')
# bake pose into mesh
bpy.context.view_layer.objects.active=GM;GM.select_set(True)
for m in GM.modifiers:
    if m.type=='ARMATURE': bpy.ops.object.modifier_apply(modifier=m.name)
mw=GM.matrix_world.copy();GM.parent=None;GM.matrix_world=mw
bpy.ops.object.select_all(action='DESELECT');GM.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# report joint mismatch after posing
for g,v in MAP.items():
    gp=GA.matrix_world@GA.pose.bones[g].head;vp=V.matrix_world@vb(v).head
    print('J',v,'d=%.3f'%(gp-vp).length,tuple(round(x,3) for x in gp),tuple(round(x,3) for x in vp))
# move vanguard rest joints to grab3d posed joints (arms/legs/spine) so skinning pivots match
GJ={v:GA.matrix_world@GA.pose.bones[g].head for g,v in MAP.items()}
bpy.data.objects.remove(GA,do_unlink=True)
bpy.context.view_layer.objects.active=V;bpy.ops.object.mode_set(mode='EDIT')
inv=V.matrix_world.inverted();eb=V.data.edit_bones
for v,p in GJ.items():
    b=eb['mixamorig:'+v];d=b.tail-b.head;b.head=inv@p;b.tail=b.head+d  # keep direction & length; connected children follow via own head below
bpy.ops.object.mode_set(mode='OBJECT')
# rename vertex groups and bind to vanguard armature
for vg in GM.vertex_groups:
    if vg.name in MAP: vg.name='mixamorig:'+MAP[vg.name]
    else: print('unmapped group',vg.name)
for vg in list(GM.vertex_groups):
    if not vg.name.startswith('mixamorig:'):
        # merge leftover (head_end/headfront) into Head
        GM.vertex_groups.remove(vg)
# decimate
d=GM.modifiers.new('dec','DECIMATE');d.ratio=RATIO;d.use_collapse_triangulate=True
bpy.context.view_layer.objects.active=GM;bpy.ops.object.modifier_apply(modifier='dec')
for me in list(bpy.data.meshes):
    if me.users==0: bpy.data.meshes.remove(me)
for ob in list(bpy.data.objects):
    if ob.name.startswith('vanguard') and ob!=GM: bpy.data.objects.remove(ob,do_unlink=True)
GM.name='vanguard_Mesh';GM.data.name='vanguard_Mesh';print('meshname',GM.name)
GM.parent=V;GM.matrix_parent_inverse=V.matrix_world.inverted()
am=GM.modifiers.new('Armature','ARMATURE');am.object=V
V.data.pose_position='POSE'
print('tris',sum(len(p.vertices)-2 for p in GM.data.polygons),'verts',len(GM.data.vertices))
for a in list(bpy.data.actions):
    if a.name.lower() in ('run','walk') and a.name not in ('Run','Walk'): bpy.data.actions.remove(a)
    elif a.name.startswith(('run','walk')): bpy.data.actions.remove(a)
for o in list(bpy.data.objects):
    if o.type=='MESH' and o!=GM: bpy.data.objects.remove(o,do_unlink=True)
print('actions',[a.name for a in bpy.data.actions])
# downscale textures
for im in bpy.data.images:
    if im.size[0]>1024: im.scale(1024,1024)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_animations=True,export_skins=True,export_image_format='JPEG',export_jpeg_quality=85,export_apply=False,export_yup=True,use_selection=False)
