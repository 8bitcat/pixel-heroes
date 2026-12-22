# Kontaktkarta av bilderna: python tools/omritning-ark.py <fas|par> <ut.jpg> <regexp> [bredd per bild]
import sys,re,glob,os
from PIL import Image,ImageDraw
fas,ut,rx=sys.argv[1:4];w=int(sys.argv[4]) if len(sys.argv)>4 else 390
D='tools/out/omritning/';L=[]
for f in sorted(glob.glob(D+'*-'+('efter' if fas=='par' else fas)+'.png')):
    n=os.path.basename(f).rsplit('-',1)[0]
    if re.search(rx,n):
        for x in (['fore','efter'] if fas=='par' else [fas]):
            im=Image.open(D+n+'-'+x+'.png').convert('RGB');L.append((n+' '+x,im.resize((w,round(im.height*w/im.width)),Image.NEAREST if w>=im.width else Image.LANCZOS)))
per=max(1,1960//(w+6));rows=[L[i:i+per] for i in range(0,len(L),per)]
W=max(sum(i.width+6 for _,i in r) for r in rows);H=sum(max(i.height for _,i in r)+16 for r in rows)
o=Image.new('RGB',(W,H),'#222');d=ImageDraw.Draw(o);y=0
for r in rows:
    x=0
    for n,i in r: d.text((x+2,y+2),n,fill='#fff');o.paste(i,(x,y+14));x+=i.width+6
    y+=max(i.height for _,i in r)+16
o.save(ut,quality=90)
