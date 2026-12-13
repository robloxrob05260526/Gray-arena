# 幹員模型：任意 Sketchfab 角色（靜態或有骨架）→ 綁到 soldier.glb 的 Mixamo 骨架（同綁定矩陣，動畫不用重做）
# 用法：python build_op.py <scene.gltf> <out.glb> <key> [json 參數]
import bpy,bmesh,json,math,sys,os
from mathutils import Vector,Matrix
from PIL import Image
src,out,key=sys.argv[1:4];CFG=json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
BUDGET=CFG.get('tris',9000);TS=CFG.get('ts',1024);ROT=CFG.get('rot',180);HS=CFG.get('hs',1.0)
WD=os.path.dirname(out)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/user/op/soldier_src.glb')
arm=[o for o in bpy.context.scene.objects if o.type=='ARMATURE'][0];omesh=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
if arm.animation_data:arm.animation_data.action=None
for pb in arm.pose.bones:pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
def wverts(o):
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();vs=[e.matrix_world@v.co for v in me.vertices];e.to_mesh_clear();return vs
def bbox(vs):return Vector([min(v[i] for v in vs) for i in range(3)]),Vector([max(v[i] for v in vs) for i in range(3)])
OV=wverts(omesh);omn,omx=bbox(OV)
P=lambda n:[b for b in arm.pose.bones if b.name.endswith(n)][0]
BW=lambda n:arm.matrix_world@P(n).head
before=set(bpy.context.scene.objects)
bpy.ops.import_scene.gltf(filepath=src)
newo=[o for o in bpy.context.scene.objects if o not in before]
for o in newo:
    if o.type=='MESH':
        for m in list(o.modifiers):o.modifiers.remove(m)
        if o.data.shape_keys:o.shape_key_clear()
for o in newo:
    if o.type=='ARMATURE':bpy.data.objects.remove(o,do_unlink=True)
new=[o for o in bpy.context.scene.objects if o not in before and o.type=='MESH']
skip=CFG.get('skip',[])
for o in list(new):
    if any(s in o.name or any(s in (m.name if m else '') for m in o.data.materials) for s in skip):new.remove(o);bpy.data.objects.remove(o,do_unlink=True)
# ---- 貼圖集：每個材質一格（cols×rows），UV 搬進格子
mats=[];
for o in new:
    for m in o.data.materials:
        if m and m not in mats:mats.append(m)
n=len(mats);cols=math.ceil(math.sqrt(n));rows=math.ceil(n/cols)
def texof(m,inp):
    if not m.use_nodes:return None
    b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']
    if not b:
        t=[x for x in m.node_tree.nodes if x.type=='TEX_IMAGE' and x.image]
        return t[0].image if (t and inp=='Base Color') else None
    s=b[0].inputs[inp]
    def walk(sock,d=0):
        for l in sock.links:
            nd=l.from_node
            if nd.type=='TEX_IMAGE' and nd.image:return nd.image
            if d<4:
                for i in nd.inputs:
                    r=walk(i,d+1)
                    if r:return r
        return None
    return walk(s)
def pil(img,fallback,mode='RGB'):
    if img is None:return Image.new(mode,(64,64),fallback)
    p=bpy.path.abspath(img.filepath_raw or img.filepath)
    if os.path.exists(p):return Image.open(p).convert(mode)
    img.filepath_raw=WD+'/_t.png';img.file_format='PNG';img.save();return Image.open(WD+'/_t.png').convert(mode)
cw,ch=TS*2//cols,TS*2//rows
GJ=json.load(open(src)) if src.endswith('.gltf') else {'materials':[]}
GM={m.get('name'):m for m in GJ.get('materials',[])}
def gimg(ti):
    try:
        t=GJ['textures'][ti['index']];return os.path.join(os.path.dirname(src),GJ['images'][t['source']]['uri'])
    except Exception:return None
def gmat(m):
    n=m.name
    if n in GM:return GM[n]
    b=n.rsplit('.',1)[0]
    return GM.get(b,{})
AT={'col':Image.new('RGB',(TS*2,TS*2),(128,128,128)),'nrm':Image.new('RGB',(TS*2,TS*2),(128,128,255)),'mr':Image.new('RGB',(TS*2,TS*2),(0,200,0))}
emis=Image.new('RGB',(TS*2,TS*2),(0,0,0));hasE=False;hasMR=False
for i,m in enumerate(mats):
    x,y=(i%cols)*cw,(i//cols)*ch
    b=([nd for nd in m.node_tree.nodes if nd.type=='BSDF_PRINCIPLED'] or [None])[0] if m.use_nodes else None
    bc=tuple(int(255*min(1,max(0,c))**(1/2.2)) for c in b.inputs['Base Color'].default_value[:3]) if b else (180,180,180)
    ci=texof(m,'Base Color');im=pil(ci,bc).resize((cw,ch),Image.LANCZOS)
    if ci is not None and b:
        # 有些材質有 base color factor（乘色）
        pass
    gm=gmat(m)
    if 'occlusionTexture' in gm and CFG.get('ao',True):
        op_=gimg(gm['occlusionTexture'])
        if op_ and os.path.exists(op_):
            from PIL import ImageChops
            ao=Image.open(op_).convert('RGB').split()[0].resize((cw,ch),Image.LANCZOS).point(lambda v:int(90+165*v/255))
            im=ImageChops.multiply(im,Image.merge('RGB',(ao,ao,ao)));print('ao',m.name)
    AT['col'].paste(im,(x,y))
    ni=texof(m,'Normal')
    if ni:AT['nrm'].paste(pil(ni,(128,128,255)).resize((cw,ch),Image.LANCZOS),(x,y))
    mi=texof(m,'Roughness') or texof(m,'Metallic')
    if mi:hasMR=True;AT['mr'].paste(pil(mi,(0,200,0)).resize((cw,ch),Image.LANCZOS),(x,y))
    else:
        r=int(255*(b.inputs['Roughness'].default_value if b else .7));mt=int(255*(b.inputs['Metallic'].default_value if b else 0))
        AT['mr'].paste(Image.new('RGB',(cw,ch),(0,r,mt)),(x,y))
    ei=texof(m,'Emission Color') if b and 'Emission Color' in b.inputs else None
    ef=gmat(m).get('emissiveFactor',[0,0,0]) if GJ.get('materials') else [1,1,1]
    if ei and max(ef)>0 and not CFG.get('noem'):hasE=True;emis.paste(pil(ei,(0,0,0)).resize((cw,ch),Image.LANCZOS),(x,y))
for k,im in AT.items():im.resize((TS,TS) if k!='mr' else (TS//2,TS//2),Image.LANCZOS).save(f'{WD}/{key}_{k}.png')
if hasE:emis.resize((TS//2,TS//2),Image.LANCZOS).save(f'{WD}/{key}_em.png')
print('atlas',n,cols,rows,'mr',hasMR,'em',hasE)
mg=2.0/(TS*2)
for o in new:
    me=o.data;uv=me.uv_layers.active
    if uv is None:uv=me.uv_layers.new()
    for poly in me.polygons:
        m=me.materials[poly.material_index] if me.materials else None;i=mats.index(m) if m in mats else 0
        cx,cy=(i%cols)/cols,(i//cols)/rows
        us=[uv.data[li].uv.copy() for li in poly.loop_indices];fu=math.floor(min(u.x for u in us)+1e-4);fv=math.floor(min(u.y for u in us)+1e-4)
        for li in poly.loop_indices:
            u,v=uv.data[li].uv;u=min(max(u-fu,0),1);v=min(max(v-fv,0),1);vg=1-v
            U=cx+mg+u*(1/cols-2*mg);VG=cy+mg+vg*(1/rows-2*mg);uv.data[li].uv=(U,1-VG)
bpy.ops.object.select_all(action='DESELECT')
for o in new:o.select_set(True)
bpy.context.view_layer.objects.active=new[0];bpy.ops.object.join();nm=bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in list(bpy.context.scene.objects):
    if o not in (arm,omesh,nm) and o.parent!=arm and o!=omesh.parent:
        try:bpy.data.objects.remove(o,do_unlink=True)
        except Exception:pass
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.0003);bpy.ops.object.mode_set(mode='OBJECT')
if ROT:nm.data.transform(Matrix.Rotation(math.radians(ROT),4,'Z'));nm.data.update()
vs=[nm.matrix_world@v.co for v in nm.data.vertices];nmn,nmx=bbox(vs)
sc=(omx.z-omn.z)/(nmx.z-nmn.z)*HS;nm.data.transform(Matrix.Scale(sc,4));nm.data.update()
vs=[nm.matrix_world@v.co for v in nm.data.vertices];nmn,nmx=bbox(vs)
hip=BW('Hips');hb=BW('Head');H=nmx.z-nmn.z
def slice_c(z0,z1,xr=None):
    p=[v for v in vs if z0<=v.z<=z1 and (xr is None or abs(v.x-(nmn.x+nmx.x)/2)<xr)]
    return Vector((sum(v.x for v in p)/len(p),sum(v.y for v in p)/len(p),0)) if p else Vector()
nm.data.transform(Matrix.Translation((0,0,omn.z-nmn.z)));nm.data.update();vs=[nm.matrix_world@v.co for v in nm.data.vertices];nmn,nmx=bbox(vs)
hc=slice_c(hip.z-.06,hip.z+.06,.22);tc=slice_c(hb.z+.02,hb.z+.12,.14)
dp=Vector((hip.x-hc.x,hip.y-hc.y,0));dh=Vector((hb.x-tc.x,hb.y-tc.y,0))+Vector(CFG.get('dhead',(0,0,0)))
print('hip off',dp,'head off',dh)
for v in nm.data.vertices:
    k=min(1,max(0,(v.co.z-hip.z)/(hb.z-hip.z)));v.co+=dp+(dh-dp)*k
nm.data.update();vs=[nm.matrix_world@v.co for v in nm.data.vertices]
# ---- 手臂對位：兩側手部（指定或自動：0.3–0.95 身高中最外側 0.5% 頂點）
HZ=CFG.get('hz',[.3,.95])
def hand_pts(V,side,lo=None,hi=None):
    lo=HZ[0] if lo is None else lo;hi=HZ[1] if hi is None else hi
    p=[v for v in V if lo*H<=v.z-omn.z<=hi*H and (v.x<0)==(side<0)]
    p.sort(key=lambda v:-abs(v.x));q=p[:max(8,len(p)//200)];return sum(q,Vector())/len(q)
lh=BW('LeftHand');sl=-1 if lh.x<0 else 1
OVr=wverts(omesh)
for side,sg in (('Left',sl),('Right',-sl)):
    tgt=Vector(CFG['hand'+side[0]]) if 'hand'+side[0] in CFG else hand_pts(vs,sg)
    ref=hand_pts(OVr,sg,.3,.95)
    sh=BW(side+'Arm');cur=(ref-sh).normalized();tg=(tgt-sh).normalized();q=cur.rotation_difference(tg)
    up=P(side+'Arm');Mw=arm.matrix_world;R=(Mw.inverted().to_3x3()@q.to_matrix()@Mw.to_3x3()).to_4x4()
    m=up.matrix.copy();t=m.translation.copy();m2=R@m;m2.translation=t;up.matrix=m2;bpy.context.view_layer.update()
    print(side,'target',tgt,'ref',ref,'angle',math.degrees(cur.angle(tg)))
# ---- 減面（關節附近保留）
tris=sum(len(p.vertices)-2 for p in nm.data.polygons)
if tris>BUDGET:
    J=[BW(n) for n in ('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','Hips','Spine','Spine1','Spine2','Neck','Head')]
    for s_ in ('Left','Right'):J+=[BW(s_+n) for n in ('Shoulder','Arm','ForeArm','Hand')]
    kg=nm.vertex_groups.new(name='keep')
    for v in nm.data.vertices:
        d=min((v.co-j).length for j in J);kg.add([v.index],math.exp(-(d/.08)**2),'REPLACE')
    d=nm.modifiers.new('dec','DECIMATE');d.ratio=BUDGET/tris;d.use_collapse_triangulate=True;d.vertex_group='keep';d.vertex_group_factor=4
    bpy.context.view_layer.objects.active=nm;bpy.ops.object.modifier_apply(modifier='dec');nm.vertex_groups.remove(nm.vertex_groups['keep'])
print('tris',tris,'->',sum(len(p.vertices)-2 for p in nm.data.polygons))
bpy.ops.object.select_all(action='DESELECT');nm.select_set(True);bpy.context.view_layer.objects.active=nm
try:bpy.ops.mesh.customdata_custom_splitnormals_clear()
except Exception as e:pass
try:bpy.ops.object.shade_smooth_by_angle(angle=math.radians(CFG.get('smooth',50)))
except Exception as e:bpy.ops.object.shade_smooth()
# ---- 權重：從擺好姿勢的舊士兵轉移
for g in omesh.vertex_groups:
    if g.name not in nm.vertex_groups:nm.vertex_groups.new(name=g.name)
dt=nm.modifiers.new('dt','DATA_TRANSFER');dt.object=omesh;dt.use_vert_data=True;dt.data_types_verts={'VGROUP_WEIGHTS'};dt.vert_mapping=CFG.get('map','POLYINTERP_NEAREST');dt.layers_vgroup_select_src='ALL';dt.layers_vgroup_select_dst='NAME'
bpy.ops.object.modifier_apply(modifier='dt')
# 軀幹上的點（離手臂骨頭線段遠、離脊椎近）不吃手臂權重
def segd(p,a,b):
    ab=b-a;t=max(0,min(1,(p-a).dot(ab)/ab.length_squared));return (p-(a+ab*t)).length
ARMB=[g.index for g in nm.vertex_groups if any(t in g.name for t in ('Arm','Hand','ForeArm','Shoulder'))];gi={g.index:g.name for g in nm.vertex_groups}
segs=[]
for s_ in ('Left','Right'):
    a=arm.matrix_world@P(s_+'Arm').head;b=arm.matrix_world@P(s_+'ForeArm').head;c=arm.matrix_world@P(s_+'Hand').head
    segs+=[(a,b),(b,c)]
spine=[(BW('Hips'),BW('Spine2')),(BW('Spine2'),BW('Neck'))];fixed=0
sp2=nm.vertex_groups['mixamorig:Spine2'].index
for v in nm.data.vertices:
    da=min(segd(v.co,a,b) for a,b in segs);ds=min(segd(v.co,a,b) for a,b in spine)
    if ds<da*.9 and v.co.z<BW('Neck').z:
        bad=[g.group for g in v.groups if g.group in ARMB and g.weight>0 and 'Shoulder' not in gi[g.group]]
        if bad:
            fixed+=1
            for b_ in bad:nm.vertex_groups[b_].remove([v.index])
            if sum(g.weight for g in v.groups)<1e-4:nm.vertex_groups[sp2].add([v.index],1.0,'REPLACE')
print('torso arm weights removed',fixed)
bpy.ops.object.mode_set(mode='WEIGHT_PAINT');bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL',limit=4);bpy.ops.object.vertex_group_normalize_all(lock_active=False);bpy.ops.object.mode_set(mode='OBJECT')
# ---- 反向蒙皮回 T 姿勢
bpy.context.view_layer.update()
D={pb.name:(pb.matrix@arm.data.bones[pb.name].matrix_local.inverted()) for pb in arm.pose.bones}
gi={g.index:g.name for g in nm.vertex_groups}
AW=arm.matrix_world;AWi=AW.inverted();MW=nm.matrix_world;MWi=MW.inverted()
for v in nm.data.vertices:
    M=Matrix(((0,0,0,0),(0,0,0,0),(0,0,0,0),(0,0,0,0)));ws=0
    for g in v.groups:
        nn=gi[g.group]
        if nn in D and g.weight>0:M=M+D[nn]*g.weight;ws+=g.weight
    if ws<1e-6:continue
    try:Mi=(M*(1/ws)).inverted()
    except ValueError:continue
    v.co=MWi@(AW@(Mi@(AWi@(MW@v.co))))
for pb in arm.pose.bones:pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
OMW=omesh.matrix_world.copy();OPAR=omesh.parent
nm.data.transform(OMW.inverted()@nm.matrix_world);nm.data.update()
bpy.data.objects.remove(omesh,do_unlink=True)
nm.name='op_'+key;nm.data.name='op_'+key;nm.parent=OPAR;nm.matrix_world=OMW
am=nm.modifiers.new('Armature','ARMATURE');am.object=arm
# 單一材質
mat=bpy.data.materials.new('op_'+key);mat.use_nodes=True;nt=mat.node_tree;bsdf=nt.nodes['Principled BSDF']
def img(p,col):
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p)
    if not col:t.image.colorspace_settings.name='Non-Color'
    return t
tc_=img(f'{WD}/{key}_col.png',True);nt.links.new(tc_.outputs['Color'],bsdf.inputs['Base Color'])
tn=img(f'{WD}/{key}_nrm.png',False);nmn_=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs['Color'],nmn_.inputs['Color']);nt.links.new(nmn_.outputs['Normal'],bsdf.inputs['Normal'])
tm=img(f'{WD}/{key}_mr.png',False);sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tm.outputs['Color'],sp.inputs['Color']);nt.links.new(sp.outputs['Green'],bsdf.inputs['Roughness']);nt.links.new(sp.outputs['Blue'],bsdf.inputs['Metallic'])
if hasE:
    te=img(f'{WD}/{key}_em.png',True);nt.links.new(te.outputs['Color'],bsdf.inputs['Emission Color']);bsdf.inputs['Emission Strength'].default_value=1.0
nm.data.materials.clear();nm.data.materials.append(mat)
print('objs',[(o.name,o.type) for o in bpy.context.scene.objects])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False,export_image_format='JPEG',export_jpeg_quality=90,export_skins=True,export_morph=False,export_apply=False)
print('done')
