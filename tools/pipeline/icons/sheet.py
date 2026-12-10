import sys,glob
from PIL import Image,ImageDraw
ks=sys.argv[2].split(',') if len(sys.argv)>2 else [f.split('/')[-1][:-4] for f in sorted(glob.glob('r/*.png'))]
C=6;W=200
im=Image.new('RGB',(C*W,((len(ks)+C-1)//C)*W),(38,42,48))
for i,k in enumerate(ks):
  t=Image.open(f'r/{k}.png');bb=t.getbbox()
  if bb:t=t.crop(bb)
  t.thumbnail((W-10,W-24));im.paste(t,((i%C)*W+5,(i//C)*W+4),t);ImageDraw.Draw(im).text(((i%C)*W+4,(i//C)*W+W-16),k,fill=(255,255,0))
im.save(sys.argv[1])
