import bpy,bmesh,json,math,sys
from mathutils import Vector,Matrix,Quaternion
TARGET=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 16000
import os;FAT=float(os.environ.get('FAT','0.016'))
cells=json.load(open('/tmp/ns/cells.json'));S=2048.
bpy.ops.wm.read_factory_settings(use_empty=True)
# --- old soldier (armature + weighted mesh)
OLD_GLB='/tmp/mainwt/soldier.glb'  # 一定要用 main 上原本的舊模型（不是已被覆蓋的新檔）
bpy.ops.import_scene.gltf(filepath=OLD_GLB)
old=[o for o in bpy.context.scene.objects]
arm=[o for o in old if o.type=='ARMATURE'][0];omesh=[o for o in old if o.type=='MESH'][0]
print('arm',arm.name,'mesh',omesh.name,[m.type for m in omesh.modifiers])
# stop any action
if arm.animation_data:arm.animation_data.action=None
for pb in arm.pose.bones:pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
def wb(o):
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();vs=[e.matrix_world@v.co for v in me.vertices];e.to_mesh_clear();
    mn=Vector((min(v.x for v in vs),min(v.y for v in vs),min(v.z for v in vs)));mx=Vector((max(v.x for v in vs),max(v.y for v in vs),max(v.z for v in vs)));return mn,mx
omn,omx=wb(omesh);print('old bbox',omn,omx)
# --- new model
before=set(bpy.context.scene.objects)
bpy.ops.import_scene.gltf(filepath='/tmp/sk/ms/scene.gltf')
new=[o for o in bpy.context.scene.objects if o not in before and o.type=='MESH']
print('new meshes',len(new))
# remap UVs into atlas cells per material, then join
for o in new:
    me=o.data;uv=me.uv_layers.active
    if uv is None: uv=me.uv_layers.new()
    for poly in me.polygons:
        mat=me.materials[poly.material_index] if me.materials else None
        n=mat.name.split('.0')[0] if mat else 'Material.002'
        if mat and mat.name in cells:n=mat.name
        if n not in cells:
            for k in cells:
                if mat and mat.name.startswith(k):n=k
        x,y,w=cells.get(n,cells['Material.002']);m=2.0/S
        for li in poly.loop_indices:
            u,v=uv.data[li].uv
            u=min(max(u,0),1);v=min(max(v,0),1)
            # glTF v is flipped in Blender (v_bl = 1 - v_gl); atlas cell y is top-down in image space
            vg=1-v
            U=(x+ m*S + u*(w-2*m*S))/S;VG=(y+ m*S + vg*(w-2*m*S))/S
            uv.data[li].uv=(U,1-VG)
bpy.ops.object.select_all(action='DESELECT')
for o in new:o.select_set(True)
bpy.context.view_layer.objects.active=new[0]
bpy.ops.object.join()
nm=bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# single material
mat=bpy.data.materials.new('Soldier');mat.use_nodes=True;nt=mat.node_tree;bsdf=nt.nodes['Principled BSDF']
def img(p,col):
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p);
    if not col:t.image.colorspace_settings.name='Non-Color'
    return t
tc=img('/tmp/ns/atlas_col.jpg',True);nt.links.new(tc.outputs['Color'],bsdf.inputs['Base Color'])
tn=img('/tmp/ns/atlas_nrm.jpg',False);nm_=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs['Color'],nm_.inputs['Color']);nt.links.new(nm_.outputs['Normal'],bsdf.inputs['Normal'])
tm=img('/tmp/ns/atlas_mr.jpg',False);sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tm.outputs['Color'],sp.inputs['Color']);nt.links.new(sp.outputs['Green'],bsdf.inputs['Roughness']);nt.links.new(sp.outputs['Blue'],bsdf.inputs['Metallic'])
# merge by distance lightly, decimate
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.0005);bpy.ops.object.mode_set(mode='OBJECT')
# orient: new faces +Z(gltf)= -Y blender; old faces -Z(gltf)=+Y blender -> rotate 180 about Z
# 朝向：舊模型在 Blender 面向 +Y（glTF -Z）。用胸前彈匣/子彈（Bullet 格）判斷新模型前方，必要時繞 Z 轉 180°
def front_y():
    uvl_=nm.data.uv_layers.active.data;bx,by,bw=cells['Bullet'];ys=[];
    for p in nm.data.polygons:
        u,v=uvl_[p.loop_indices[0]].uv
        if bx<=u*S<bx+bw and by<=(1-v)*S<by+bw:ys.append((nm.matrix_world@p.center).y)
    al=[(nm.matrix_world@v.co).y for v in nm.data.vertices];return sum(ys)/len(ys)-sum(al)/len(al)
fy=front_y();print('front y',fy)
if fy<0:
    nm.data.transform(Matrix.Rotation(math.pi,4,'Z'));nm.data.update();print('rotated, front y',front_y())
nmn,nmx=wb(nm);print('new bbox',nmn,nmx)
sc=(omx.z-omn.z)/(nmx.z-nmn.z);nm.scale=(sc,sc,sc);bpy.ops.object.transform_apply(scale=True)
nmn,nmx=wb(nm);nm.location=Vector(((omn.x+omx.x)/2-(nmn.x+nmx.x)/2,(omn.y+omx.y)/2-(nmn.y+nmx.y)/2,omn.z-nmn.z));bpy.ops.object.transform_apply(location=True)
nmn,nmx=wb(nm);print('fitted bbox',nmn,nmx,'scale',sc)
# 前後（Blender Y）對位：用頭部（Face 格）與臀部高度的軀幹剖面，對到 Head / Hips 骨頭，而不是用外框（新模型胸前有背心彈袋，外框中心會偏）
def cell_centroid(name,zr=None):
    x0,y0,w0=cells[name];uvl_=nm.data.uv_layers.active.data;pts=[]
    for p in nm.data.polygons:
        u,v=uvl_[p.loop_indices[0]].uv
        if x0<=u*S<x0+w0 and y0<=(1-v)*S<y0+w0:
            c=nm.matrix_world@p.center
            if zr is None or zr[0]<=c.z<=zr[1]:pts.append(c)
    return sum(pts,Vector())/max(1,len(pts)),len(pts)
PB=lambda n:[b for b in arm.pose.bones if b.name.endswith(n)][0]
hb=arm.matrix_world@PB('Head').head;hip=arm.matrix_world@PB('Hips').head
fc,_=cell_centroid('Face');tc_,n_=cell_centroid('Uniform',(hip.z-.05,hip.z+.05))
print('head bone',hb,'face c',fc,'hips bone',hip,'hip slice',tc_,n_)
dy=((hb.y-fc.y)+(hip.y-tc_.y))/2;print('shift y',dy,'(head',hb.y-fc.y,'hip',hip.y-tc_.y,')')
# 新模型頭比較前傾：臀部以下用臀部位移，往上線性過渡到頭部位移（輕微剪切，把上身對回骨架）
dh=hb.y-fc.y;dp=hip.y-tc_.y;MW_=nm.matrix_world;MWi_=MW_.inverted()
for v in nm.data.vertices:
    w=MW_@v.co;k=min(1,max(0,(w.z-hip.z)/(hb.z-hip.z)));w.y+=dp+(dh-dp)*k;v.co=MWi_@w
nm.data.update()
# --- pose old armature arms to match new A-pose (glove centroids)
glv={'L':[],'R':[]}
gx,gy,gw=cells['Gloves'];
uvl=nm.data.uv_layers.active.data
for p in nm.data.polygons:
    u,v=uvl[p.loop_indices[0]].uv;X=u*S;Y=(1-v)*S
    if gx<=X<gx+gw and gy<=Y<gy+gw:
        c=nm.matrix_world@p.center
        glv['L' if c.x<0 else 'R'].append(c)
# which side is character-left? old mesh LeftHand bone world x
def bone_w(n):return arm.matrix_world@arm.pose.bones['mixamorig:'+n].head if ('mixamorig:'+n) in arm.pose.bones else arm.matrix_world@arm.pose.bones[n].head
names=[b.name for b in arm.pose.bones][:5];print('bones',names)
P=lambda n:[b for b in arm.pose.bones if b.name.endswith(n)][0]
lh=arm.matrix_world@P('LeftHand').head;print('old left hand',lh)
for side,key in (('Left','L' if lh.x<0 else 'R'),('Right','R' if lh.x<0 else 'L')):
    pts=glv[key];c=sum(pts,Vector())/len(pts);print(side,'glove centroid',c,len(pts))
    up=P(side+'Arm');sh=arm.matrix_world@up.head;ha=arm.matrix_world@P(side+'Hand').head
    cur=(ha-sh).normalized();tgt=(c-sh).normalized();q=cur.rotation_difference(tgt)
    # apply in armature space
    Mw=arm.matrix_world;R=(Mw.inverted().to_3x3()@q.to_matrix()@Mw.to_3x3()).to_4x4()
    m=up.matrix.copy();t=m.translation.copy();m2=R@m;m2.translation=t;up.matrix=m2
    bpy.context.view_layer.update()
    print(side,'new hand',arm.matrix_world@P(side+'Hand').head)
# --- 分部位減面：預算按材質分（褲子袖子給多一點），關節附近（膝、肘、髖、肩、腰、脖子）加權保留，
#     不然直的褲管會被簡化成從腳踝直接連到大腿的長三角形，一彎膝就變斗篷
BUD={'Uniform':4800,'Face':800,'Shoes':900,'Belt':1300,'Helmet':1100,'Holster':800,'Gloves':1200,'Bullet':200,'Belt_Lock':250,'Vest':1100,'Pouch':450,'magazine':120,'Eyes':60,'material':80,'Material.002':80,'Material.004':80,'Blade':80,'Scabbared':60,'Glasses':40}
CN=list(cells.keys())
J=[arm.matrix_world@P(n).head for n in ('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','Hips','Spine','Spine1','Spine2','Neck','Head')]
for side in ('Left','Right'):J+=[arm.matrix_world@P(side+n).head for n in ('Shoulder','Arm','ForeArm','Hand')]
kg=nm.vertex_groups.new(name='keep');MW_=nm.matrix_world
for v in nm.data.vertices:
    w=MW_@v.co;d=min((w-j).length for j in J);kg.add([v.index],math.exp(-(d/.07)**2),'REPLACE')
nm.data.materials.clear()
for k in CN:nm.data.materials.append(bpy.data.materials.new('cell_'+k))
uvl=nm.data.uv_layers.active.data
def cell_name(u,v):
    X=u*S;Y=(1-v)*S
    for k,(x,y,w) in cells.items():
        if x<=X<x+w and y<=Y<y+w:return k
    return 'Material.002'
for p in nm.data.polygons:
    u,v=uvl[p.loop_indices[0]].uv;p.material_index=CN.index(cell_name(u,v))
bpy.ops.object.select_all(action='DESELECT');nm.select_set(True);bpy.context.view_layer.objects.active=nm
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
parts=[o for o in bpy.context.scene.objects if o.type=='MESH' and o is not omesh]
tot=0
import bmesh as _bm
def drop_tiny(o,lim=.012):
    bm=_bm.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();seen=set();kill=[]
    for v in bm.verts:
        if v.index in seen:continue
        st=[v];comp=[]
        while st:
            x=st.pop()
            if x.index in seen:continue
            seen.add(x.index);comp.append(x)
            for e in x.link_edges:
                y=e.other_vert(x)
                if y.index not in seen:st.append(y)
        cs=[o.matrix_world@x.co for x in comp];mn=Vector((min(c.x for c in cs),min(c.y for c in cs),min(c.z for c in cs)));mx=Vector((max(c.x for c in cs),max(c.y for c in cs),max(c.z for c in cs)))
        if (mx-mn).length<lim:kill+=comp
    _bm.ops.delete(bm,geom=kill,context='VERTS');bm.to_mesh(o.data);bm.free();o.data.update();return len(kill)
for o in list(parts):
    if not o.data.materials or not o.data.polygons:print('skip part',o.name,len(o.data.polygons));parts.remove(o);bpy.data.objects.remove(o,do_unlink=True);continue
    cn=[k for k in CN if o.data.polygons and o.data.materials[o.data.polygons[0].material_index].name.startswith('cell_'+k)]
    cn=max(cn,key=len) if cn else 'Material.002'
    if cn in ('Shoes','Belt_Lock','Holster','Belt','Helmet'):
        print('tiny pieces removed',cn,drop_tiny(o))
    t=sum(len(p.vertices)-2 for p in o.data.polygons);b=BUD.get(cn,80)
    if t>b:
        d=o.modifiers.new('dec','DECIMATE');d.ratio=b/t;d.use_collapse_triangulate=True;
        if cn=='Uniform':d.vertex_group='keep';d.vertex_group_factor=8
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='dec')
    t2=sum(len(p.vertices)-2 for p in o.data.polygons)
    if t2>b*1.2:# 很多小零件時一次減不到預算：改用 unsubdiv 以外的第二次塌縮
        d=o.modifiers.new('dec2','DECIMATE');d.ratio=b/t2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='dec2');t2=sum(len(p.vertices)-2 for p in o.data.polygons)
    tot+=t2;print('dec',cn,t,'->',t2)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();nm=bpy.context.view_layer.objects.active
nm.vertex_groups.remove(nm.vertex_groups['keep'])
nm.data.materials.clear();nm.data.materials.append(mat)
for p in nm.data.polygons:p.material_index=0
print('tris after',tot)
bpy.ops.object.select_all(action='DESELECT');nm.select_set(True);bpy.context.view_layer.objects.active=nm
try:bpy.ops.mesh.customdata_custom_splitnormals_clear()
except Exception as e:print('clear normals',e)
try:bpy.ops.object.shade_smooth_by_angle(angle=math.radians(60))
except Exception as e:print('smooth',e);bpy.ops.object.shade_smooth()
# 新模型是貼身作戰服，跟舊模型比起來太瘦：制服區往外撐 1.6 公分（貼圖集 Uniform 格的面）
uvl=nm.data.uv_layers.active.data;ux,uy,uw=cells['Uniform']
# 只撐脖子以下；背心、腰帶、槍套、彈袋多撐一點，才不會被撐胖的衣服蓋住
nz=(arm.matrix_world@P('Neck').head).z;GEAR=('Vest','Belt','Holster','Pouch','Belt_Lock','Bullet','magazine','Scabbared','Blade','material')
off={}
for p in nm.data.polygons:
    u,v=uvl[p.loop_indices[0]].uv;X=u*S;Y=(1-v)*S
    k=next((k for k,(x,y,w) in cells.items() if x<=X<x+w and y<=Y<y+w),None)
    f=FAT if k=='Uniform' else FAT+.005 if k in GEAR else 0
    if f:
        for i in p.vertices:off[i]=max(off.get(i,0),f)
nm.data.update();NR=[v.normal.copy() for v in nm.data.vertices];MWf=nm.matrix_world;n_=0
for i,f in off.items():
    v=nm.data.vertices[i];z=(MWf@v.co).z
    if z<nz:v.co+=NR[i]*f*min(1,(nz-z)/.06);n_+=1
nm.data.update();print('fattened',n_)
# --- transfer weights from posed old mesh
for g in omesh.vertex_groups:
    if g.name not in nm.vertex_groups:nm.vertex_groups.new(name=g.name)
dt=nm.modifiers.new('dt','DATA_TRANSFER');dt.object=omesh;dt.use_vert_data=True;dt.data_types_verts={'VGROUP_WEIGHTS'};dt.vert_mapping='POLYINTERP_NEAREST';dt.layers_vgroup_select_src='ALL';dt.layers_vgroup_select_dst='NAME'
bpy.context.view_layer.objects.active=nm;bpy.ops.object.modifier_apply(modifier='dt')
# limit 4 weights & normalize
# 背心／腰帶／槍套等掛在軀幹上的東西不可吃到手臂權重（A 姿勢時手臂貼著身體側面，最近面常常是手臂 → 舉手時拉出尖刺）
TORSO_CELLS=['Vest','Belt','Pouch','Holster','Belt_Lock','Bullet','Scabbared','Blade','magazine','material']
def cell_of(X,Y):
    for k in TORSO_CELLS:
        x,y,w=cells[k]
        if x<=X<x+w and y<=Y<y+w:return k
    return None
tv=set();uvl=nm.data.uv_layers.active.data
for p in nm.data.polygons:
    u,v=uvl[p.loop_indices[0]].uv
    if cell_of(u*S,(1-v)*S):tv.update(p.vertices)
ARMB=[g.index for g in nm.vertex_groups if any(t in g.name for t in ('Arm','Hand','ForeArm'))]
sp2=nm.vertex_groups['mixamorig:Spine2'].index;fixed=0
for vi in tv:
    v=nm.data.vertices[vi];bad=[(g.group,g.weight) for g in v.groups if g.group in ARMB and g.weight>0]
    if not bad:continue
    fixed+=1
    for gi_,w in bad:nm.vertex_groups[gi_].remove([vi])
    if sum(g.weight for g in v.groups)<1e-4:nm.vertex_groups[sp2].add([vi],1.0,'REPLACE')
print('torso verts',len(tv),'arm weights removed',fixed)
bpy.ops.object.mode_set(mode='WEIGHT_PAINT');bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL',limit=4);bpy.ops.object.vertex_group_normalize_all(lock_active=False);bpy.ops.object.mode_set(mode='OBJECT')
# inverse-skin: move mesh from posed (A) to rest (T) space
bpy.context.view_layer.update()
D={pb.name:(pb.matrix@arm.data.bones[pb.name].matrix_local.inverted()) for pb in arm.pose.bones}
gi={g.index:g.name for g in nm.vertex_groups}
from collections import Counter
for lo,hi in ((0,.3),(.3,.6),(.6,.9),(1.5,1.9)):
    c=Counter()
    for v in nm.data.vertices:
        w=nm.matrix_world@v.co
        if lo<=w.z<hi and v.groups:
            g=max(v.groups,key=lambda g:g.weight);c[gi[g.group].replace('mixamorig:','')]+=1
    print('DBG',lo,hi,c.most_common(5))
for n in ('mixamorig:LeftLeg','mixamorig:LeftUpLeg','mixamorig:Hips'):print('DBG D',n,[round(x,3) for r in D[n] for x in r])
AW=arm.matrix_world;AWi=AW.inverted();MW=nm.matrix_world;MWi=MW.inverted()
cnt=0
for v in nm.data.vertices:
    M=Matrix(((0,0,0,0),(0,0,0,0),(0,0,0,0),(0,0,0,0)));ws=0
    for g in v.groups:
        n=gi[g.group]
        if n in D and g.weight>0:
            M=M+D[n]*g.weight;ws+=g.weight
    if ws<1e-6:continue
    M=M*(1/ws)
    try:Mi=M.inverted()
    except ValueError:continue
    v.co=MWi@(AW@(Mi@(AWi@(MW@v.co))));cnt+=1
print('unposed',cnt,len(nm.data.vertices))
for pb in arm.pose.bones:pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
# remove old mesh, parent new mesh
OMW=omesh.matrix_world.copy();OPAR=omesh.parent;OPI=omesh.matrix_parent_inverse.copy();print('omesh mw',OMW,OPAR and OPAR.name)
# Blender 匯入後的靜止姿勢跟 glTF 綁定姿勢差一點（舊網格算出來低了約 7 公分）：以舊網格原始頂點（綁定空間）的腳底為準整體上移
import struct
def glb_miny(f):
    b=open(f,'rb').read();jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);return j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']]['min'][1]
rawmin=min((OMW@v.co).z for v in omesh.data.vertices);newmin=min((nm.matrix_world@v.co).z for v in nm.data.vertices);print('raw old min',rawmin,'new min',newmin)
nm.data.transform(Matrix.Translation((0,0,rawmin-newmin)));nm.data.update()
nm.data.transform(OMW.inverted()@nm.matrix_world);nm.data.update()
bpy.data.objects.remove(omesh,do_unlink=True)
nm.name='vanguard_Mesh';nm.data.name='vanguard_Mesh'
nm.parent=OPAR;nm.matrix_world=OMW
am=nm.modifiers.new('Armature','ARMATURE');am.object=arm
for o in list(bpy.context.scene.objects):
    if o not in (arm,nm) and o.type!='ARMATURE' and o.parent not in (arm,):
        if o.type!='EMPTY' or o.name in ('Sketchfab_model',) or True:
            if o is not arm and o is not nm and not (o.type=='EMPTY' and any(c in (arm,) for c in o.children)):
                bpy.data.objects.remove(o,do_unlink=True)
print('objs',[(o.name,o.type,o.parent and o.parent.name) for o in bpy.context.scene.objects])
bpy.ops.export_scene.gltf(filepath='/tmp/ns/soldier_new.glb',export_format='GLB',export_animations=False,export_image_format='JPEG',export_jpeg_quality=90,export_skins=True,export_morph=False,export_apply=False)
print('done')
