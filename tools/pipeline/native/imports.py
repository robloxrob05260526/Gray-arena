"""Set texture import options: VRAM compression + mipmaps for 3D textures (ASTC 4x4 on guns/soldiers/finishes, ETC2 on the map)."""
import glob,re,sys,os
R=sys.argv[1] if len(sys.argv)>1 else 'native'
n=0
for f in glob.glob(f'{R}/assets/**/*.import',recursive=True):
    s=open(f).read()
    if 'importer="texture"' not in s:continue
    src=f[:-7];d=os.path.relpath(src,f'{R}/assets').split('/')[0]
    if d=='ui' or src.endswith(('mask.png','_g.png')):continue
    hq=d in('vm','chars','skins') and not re.search(r'_n\.\w+$',src) and not src.endswith('_r.png')
    nm=bool(re.search(r'(_n|_nor\w*|normal\w*)\.\w+$',src))
    t=s
    for k,v in(('compress/mode','2'),('compress/high_quality',str(hq).lower()),('mipmaps/generate','true'),('compress/normal_map','1' if nm else '2'),('detect_3d/compress_to','0')):
        t=re.sub(rf'^{re.escape(k)}=.*$',f'{k}={v}',t,flags=re.M)
    if t!=s:open(f,'w').write(t);n+=1
print('changed',n)
