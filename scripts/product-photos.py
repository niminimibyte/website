import re, math, random, glob, sys
import numpy as np, cairosvg, io
from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(7)
R='/home/user/work/r'; OUT='/home/user/work/shots'
BL='/mnt/user-data/uploads/Word Modifiers/output/blurt-final-set-2026-11-23/svgs-equal-gaps'
MM=9.0  # px per mm at 2000px canvas
CW,CH=int(57*MM),int(90*MM)
SS=2    # supersample

def face_blurt(name):
    p=glob.glob(f'{BL}/*/{name}.svg')[0]
    b=cairosvg.svg2png(url=p, output_width=CW*SS, output_height=CH*SS)
    return Image.open(io.BytesIO(b)).convert('RGB')

SH=['BABY','MIST','SKY','FROST','AQUA','TOPAZ','BEACH','RAIN','CYAN','REEF','OCEAN','STORM','NAVY','FRESH','POOL','CALM','BERRY','JAY','ROYAL','FADED','DENIM','DEEP','COBALT','INK','NIGHT']
def face_fsb(i, back=False):
    im=Image.open(f'{R}/fsb-{(2*i+ (2 if back else 1)):02d}.png').convert('RGB')
    w,h=im.size; bx=round(w*3/63); by=round(h*3/96)
    return im.crop((bx,by,w-bx,h-by)).resize((CW*SS,CH*SS),Image.LANCZOS)

def finish(face, radius_mm=3.2):
    """rounded corners + gentle photographic light falloff + paper grain"""
    w,h=face.size
    a=np.asarray(face).astype(np.float32)
    yy,xx=np.mgrid[0:h,0:w]
    light=1.03-0.06*((xx/w)*0.4+(yy/h)*0.6)          # light from top-left
    a*=light[...,None]
    a+=np.random.normal(0,1.6,a.shape)               # grain
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    m=Image.new('L',(w,h),0); r=int(radius_mm*MM*SS)
    ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255)
    im.putalpha(m)
    # faint edge line, like a cut paper edge catching light
    e=Image.new('RGBA',(w,h),(0,0,0,0)); ImageDraw.Draw(e).rounded_rectangle((0,0,w-1,h-1),r,outline=(0,0,0,26),width=2)
    return Image.alpha_composite(im,e)

class Scene:
    def __init__(s,w=2000,h=2000):
        s.w,s.h=w,h
        s.base=Image.new('RGBA',(w*SS,h*SS),(255,255,255,255))
    def put(s,obj,cx,cy,ang=0,lift=1.0):
        o=obj.rotate(ang,resample=Image.BICUBIC,expand=True)
        x=int(cx*SS-o.width/2); y=int(cy*SS-o.height/2)
        al=o.split()[3]
        # contact shadow (tight) + ambient shadow (wide, offset down-right)
        for blur,off,op in ((3*SS,(1*SS,2*SS),0.35),(int(16*SS*lift),(int(6*SS*lift),int(14*SS*lift)),0.22)):
            sh=Image.new('L',s.base.size,0); sh.paste(al,(x+off[0],y+off[1]))
            sh=sh.filter(ImageFilter.GaussianBlur(blur)).point(lambda v:int(v*op))
            dark=Image.new('RGBA',s.base.size,(20,24,30,0)); dark.putalpha(sh)
            s.base=Image.alpha_composite(s.base,dark)
        layer=Image.new('RGBA',s.base.size,(0,0,0,0)); layer.paste(o,(x,y),o)
        s.base=Image.alpha_composite(s.base,layer)
    def save(s,name,crop=None):
        im=s.base.resize((s.w,s.h),Image.LANCZOS).convert('RGB')
        if crop: im=im.crop(crop)
        im.save(f'{OUT}/{name}.jpg',quality=88,optimize=True,progressive=True)
        im.resize((im.width//2,im.height//2),Image.LANCZOS).save(f'{OUT}/{name}-sm.jpg',quality=84,optimize=True)

def deck(face, n=14, dx=0.0, dy=1.1):
    """stack of cards seen from above: edges peek out below"""
    w,h=face.size; pad=int(n*dy*SS)+4
    im=Image.new('RGBA',(w+int(n*abs(dx)*SS)+4,h+pad),(0,0,0,0))
    edge=Image.new('RGBA',(w,h),(0,0,0,0)); r=int(3.2*MM*SS)
    for k in range(n,0,-1):
        shade=236-((k*7)%14)
        ImageDraw.Draw(edge).rounded_rectangle((0,0,w-1,h-1),r,fill=(shade,shade,shade-4,255),outline=(200,200,196,255),width=1)
        im.alpha_composite(edge,(int(k*dx*SS),int(k*dy*SS)))
    im.alpha_composite(face,(0,0))
    return im

def blurt_lid():
    s=open(f'{BL}/light/light--9-back.svg').read()
    i=s.find('<g transform'); j=s.find('</g>',i)+4
    g=s[i:j]
    W,H=1001,671
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
         f'<rect width="{W}" height="{H}" fill="#E95323"/>'
         f'<g transform="translate({W/2} {H/2}) scale(1.55) translate(-285 -450)">{g}</g></svg>')
    b=cairosvg.svg2png(bytestring=svg.encode(), output_width=int(100.1*MM*SS), output_height=int(67.1*MM*SS))
    im=Image.open(io.BytesIO(b)).convert('RGB')
    lid=finish(im,radius_mm=1.2)
    # thin darker rim = wrapped board edge
    w,h=lid.size; rim=Image.new('RGBA',(w,h),(0,0,0,0))
    ImageDraw.Draw(rim).rounded_rectangle((0,0,w-1,h-1),int(1.2*MM*SS),outline=(150,45,15,90),width=int(0.6*MM*SS))
    lid=Image.alpha_composite(lid,rim)
    # box depth: the lid wall seen just below the top face, a little darker, with the thumb notch
    d=int(5.5*MM*SS); w,h=lid.size
    box=Image.new('RGBA',(w,h+d),(0,0,0,0))
    wall=Image.new('RGBA',(w,h+d),(0,0,0,0)); dw=ImageDraw.Draw(wall)
    dw.rounded_rectangle((0,d//2,w-1,h+d-1),int(1.2*MM*SS),fill=(196,62,22,255))
    nr=int(13*MM*SS)
    dw.ellipse((w//2-nr,h+d-nr//2,w//2+nr,h+d+nr*2),fill=(214,74,32,255))   # base peeking through the notch
    box.alpha_composite(wall); box.alpha_composite(lid,(0,0))
    return box

def fan(scene, faces, cx, cy, radius, a0, a1, lift=1.0):
    n=len(faces)
    for k,f in enumerate(faces):
        t=a0+(a1-a0)*(k/(n-1) if n>1 else .5)
        rad=math.radians(t)
        x=cx+radius*math.sin(rad); y=cy-radius*math.cos(rad)
        scene.put(f,x,y,-t+random.uniform(-0.6,0.6),lift)

if __name__=='__main__':
    which=sys.argv[1:] or ['blurt','fsb','bundle']
    BF={n:finish(face_blurt(n)) for n in ['light--1-rhyme','light--2-first-letter','dark--3-last-letter','light--4-connect','dark--5-disconnect','light--6-longer','light--7-shorter','dark--8-achoo','light--9-back']}
    FF=[finish(face_fsb(i)) for i in range(25)]
    FB=finish(face_fsb(22,back=True))
    lid=blurt_lid()
    if 'blurt' in which:
        s=Scene(); s.put(deck(BF['light--9-back'],12),540,1330,7)
        fan(s,[BF[k] for k in ['light--4-connect','light--1-rhyme','dark--8-achoo','light--2-first-letter']],1330,2050,760,-17,19)
        s.put(lid,800,640,-5,1.5); s.save('blurt-1')
        s=Scene(); keys=['light--1-rhyme','light--2-first-letter','dark--3-last-letter','light--4-connect','dark--5-disconnect','light--6-longer','light--7-shorter','dark--8-achoo']
        for k,key in enumerate(keys):
            col=k%4; row=k//4
            s.put(BF[key],330+col*450+random.uniform(-12,12),560+row*900+random.uniform(-12,12),random.uniform(-3,3))
        s.save('blurt-2')
        s=Scene(); big=lambda f: f.resize((int(f.width*1.45),int(f.height*1.45)),Image.LANCZOS)
        s.put(big(BF['light--9-back']),760,1000,-7); s.put(big(BF['dark--8-achoo']),1260,1040,6,1.3); s.save('blurt-3')
    if 'fsb' in which:
        s=Scene(); s.put(deck(FB,16),560,1000,-6)
        picks=[0,4,8,10,16,18,22,24]
        fan(s,[FF[i] for i in picks],1310,2000,900,-15,15)
        s.save('fsb-1')
        s=Scene()
        for k in range(25):
            col=k%5; row=k//5
            s.put(FF[k].resize((int(CW*SS*0.4),int(CH*SS*0.4)),Image.LANCZOS),340+col*330+random.uniform(-8,8),280+row*360+random.uniform(-8,8),random.uniform(-2.5,2.5),0.5)
        s.save('fsb-2')
        s=Scene(); big=lambda f: f.resize((int(f.width*1.45),int(f.height*1.45)),Image.LANCZOS)
        s.put(big(FB),760,1000,-6); s.put(big(FF[13]),1260,1040,7,1.3); s.save('fsb-3')
    if 'bundle' in which:
        s=Scene()
        s.put(deck(FB,14),1400,720,9)
        s.put(deck(BF['light--9-back'],12),560,1380,-7)
        s.put(FF[10],1170,1420,-14); s.put(FF[2],1340,1460,-3); s.put(FF[22],1500,1440,10)
        s.put(BF['dark--8-achoo'],830,1430,12,1.2)
        s.put(lid,640,560,4,1.4)
        s.save('bundle-1')
