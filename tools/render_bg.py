#!/usr/bin/env python3
"""
Procedural high-tech background renderer — TEDx BIT Jaipur Outreach Engine.
Six unique, seamlessly-looping, robotic / multi-part-assembly scenes to mp4.
002 PLAYBOOK 003 SHORTLIST 004 INSIGHTS 005 ABOUT 006 FAQ 007 TERMS
Pure maths. No stock footage, no image models, no CDN.
"""
import math, os, subprocess, argparse, time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import imageio_ffmpeg

W, H, S, FPS = 1600, 900, 2, 24
TAU = math.pi * 2
FF = imageio_ffmpeg.get_ffmpeg_exe()

def L(d,p0,p1,c,w=1.0): d.line([p0[0]*S,p0[1]*S,p1[0]*S,p1[1]*S],fill=c,width=max(1,int(w*S)))
def PL(d,pts,c,w=1.0,closed=False):
    q=[(x*S,y*S) for x,y in pts]
    if closed and len(q)>2: q=q+[q[0]]
    d.line(q,fill=c,width=max(1,int(w*S)),joint="curve")
def CIRC(d,c0,r,c,w=1.0,fill=None):
    d.ellipse([(c0[0]-r)*S,(c0[1]-r)*S,(c0[0]+r)*S,(c0[1]+r)*S],outline=c if w>0 else None,width=max(1,int(w*S)),fill=fill)
def DOT(d,c0,r,c): d.ellipse([(c0[0]-r)*S,(c0[1]-r)*S,(c0[0]+r)*S,(c0[1]+r)*S],fill=c)
def RECT(d,x0,y0,x1,y1,c,w=1.0,fill=None):
    d.rectangle([x0*S,y0*S,x1*S,y1*S],outline=c if w>0 else None,width=max(1,int(w*S)),fill=fill)
def POLYF(d,pts,c): d.polygon([(x*S,y*S) for x,y in pts],fill=c)
def mix(c,k): return (int(max(0,min(255,c[0]*k))),int(max(0,min(255,c[1]*k))),int(max(0,min(255,c[2]*k))))
def rot(px,py,cx,cy,a):
    s,co=math.sin(a),math.cos(a); dx,dy=px-cx,py-cy
    return (cx+dx*co-dy*s, cy+dx*s+dy*co)
def ring_pts(cx,cy,rx,ry,tilt,n=96):
    out=[]
    for i in range(n):
        a=TAU*i/n; x,y=rx*math.cos(a),ry*math.sin(a)
        c,s2=math.cos(tilt),math.sin(tilt)
        out.append((cx+x*c-y*s2, cy+x*s2+y*c))
    return out
def hashf(i,j=0):
    x=math.sin(i*127.1+j*311.7)*43758.5453
    return x-math.floor(x)

_vig=_grain=None
def prep():
    global _vig,_grain
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    nx=(xx/W-.5)*2; ny=(yy/H-.5)*2
    r=np.sqrt(nx*nx+ny*ny*.9)
    _vig=np.clip(1.0-0.62*np.clip(r-0.25,0,3)**1.6,0.12,1.0)[...,None]
    rng=np.random.default_rng(7)
    _grain=[(rng.random((H,W,1)).astype(np.float32)-.5) for _ in range(12)]

def compose(base,em_img,i,ga=0.95,gb=0.85,scan=0.035,grain=7.0):
    em=em_img.resize((W,H),Image.LANCZOS)
    small=em.resize((W//3,H//3),Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
    wide=em.resize((W//9,H//9),Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))
    e=np.asarray(em,dtype=np.float32)
    g1=np.asarray(small.resize((W,H),Image.BILINEAR),dtype=np.float32)
    g2=np.asarray(wide.resize((W,H),Image.BILINEAR),dtype=np.float32)
    out=base+e+g1*ga+g2*gb
    out*=_vig
    if scan:
        ph=(np.arange(H,dtype=np.float32)*math.pi)+i*0.6
        out*=(1.0-scan*(0.5+0.5*np.sin(ph))).reshape(H,1,1)
    out+=_grain[i%len(_grain)]*grain
    return np.clip(out,0,255).astype(np.uint8)

def grad_base(top,bot):
    t=np.linspace(0,1,H,dtype=np.float32)[:,None,None]
    a=np.array(top,dtype=np.float32).reshape(1,1,3); b=np.array(bot,dtype=np.float32).reshape(1,1,3)
    return np.repeat(a*(1-t)+b*t,W,axis=1)

# ---------------------------------------------------------------- 002 assembly
AMB=(255,168,46); RED=(235,0,40)
def sc_assembly(d,t,i):
    ph=TAU*t
    for gy,br in ((96,.55),(116,.35)): L(d,(0,gy),(W,gy),mix(AMB,br),1.2)
    for k in range(33):
        x=(k*50+(t*50))%(W+50)-25; L(d,(x,96),(x,116),mix(AMB,.30),1)
    gx=W*0.5+math.sin(ph)*W*0.34
    RECT(d,gx-46,88,gx+46,126,mix(AMB,.85),1.6)
    hy=126+70+math.sin(ph*2)*26
    L(d,(gx,126),(gx,hy),mix(AMB,.7),1.4)
    RECT(d,gx-20,hy,gx+20,hy+16,mix(AMB,.95),1.6)
    cy=700
    L(d,(0,cy),(W,cy),mix(AMB,.75),2.0); L(d,(0,cy+26),(W,cy+26),mix(AMB,.45),1.4)
    for k in range(41):
        x=(k*40-(t*80))%(W+40)-20; L(d,(x,cy),(x-14,cy+26),mix(AMB,.30),1)
    for k in range(21):
        x=(k*80-(t*80))%(W+80)-40
        CIRC(d,(x,cy+38),12,mix(AMB,.30),1)
        a=-ph*3
        L(d,rot(x+12,cy+38,x,cy+38,a),rot(x-12,cy+38,x,cy+38,a),mix(AMB,.22),1)
    for k in range(6):
        x=(k*300-t*300)%(W+300)-150
        RECT(d,x-37,cy-52,x+37,cy,mix(RED,.55),1.6)
        L(d,(x-37,cy-28.6),(x+37,cy-28.6),mix(AMB,.40),1)
        DOT(d,(x,cy-40.5),4,mix(AMB,.9))
    for n,bx in enumerate((330,800,1270)):
        pp=ph+n*TAU/3; by=cy-6
        RECT(d,bx-42,by-26,bx+42,by,mix(AMB,.55),1.8)
        for r in range(4): DOT(d,(bx-30+r*20,by-13),3,mix(AMB,.5))
        a1=-1.15+math.sin(pp)*0.42; a2=1.5+math.cos(pp)*0.62
        j1=(bx,by-26)
        j2=(j1[0]+math.cos(a1)*168, j1[1]+math.sin(a1)*168)
        j3=(j2[0]+math.cos(a1+a2)*132, j2[1]+math.sin(a1+a2)*132)
        L(d,j1,j2,mix(AMB,.95),9); L(d,j1,j2,mix((255,255,255),.55),3)
        L(d,j2,j3,mix(AMB,.90),7); L(d,j2,j3,mix((255,255,255),.45),2.4)
        CIRC(d,j1,15,mix(AMB,1.0),2.6); DOT(d,j1,6,mix(AMB,.8))
        CIRC(d,j2,12,mix(AMB,1.0),2.4); DOT(d,j2,5,mix(AMB,.8))
        ga=a1+a2; gw=15+math.sin(pp*2)*9
        for sgn in (-1,1):
            mid=(j3[0]+math.cos(ga+math.pi/2)*gw*sgn, j3[1]+math.sin(ga+math.pi/2)*gw*sgn)
            tip=(mid[0]+math.cos(ga)*26, mid[1]+math.sin(ga)*26)
            L(d,j3,mid,mix(AMB,.9),4); L(d,mid,tip,mix(AMB,.9),4)
        DOT(d,j3,7,mix((255,255,255),.95))
        if math.sin(pp*2)>0.55:
            for k in range(11):
                sa=hashf(k,n)*TAU; sr=8+hashf(k,n+50)*30*abs(math.sin(ph*6+k))
                DOT(d,(j3[0]+math.cos(sa)*sr,j3[1]+math.sin(sa)*sr),1.8,(255,240,190))
    mx,my=W*0.5,400; conv=0.5+0.5*math.sin(ph*2)
    for k in range(6):
        a=TAU*k/6+ph*0.35; dist=30+(1-conv)*185
        px,py=mx+math.cos(a)*dist,my+math.sin(a)*dist*0.72
        pts=[rot(px+22,py,px,py,a),rot(px,py+16,px,py,a),rot(px-22,py,px,py,a),rot(px,py-16,px,py,a)]
        PL(d,pts,mix(AMB,.5+.5*conv),2.2,closed=True)
        L(d,(mx,my),(px,py),mix(RED,.16+.4*conv),1)
    CIRC(d,(mx,my),26+conv*10,mix((255,255,255),.5+.5*conv),2.6)
    DOT(d,(mx,my),12*conv+4,mix(AMB,1.0))
    CIRC(d,(mx,my),58+conv*20,mix(RED,.35),1.4)
    for cx2,cy2 in ((mx-250,my-150),(mx+250,my-150),(mx-250,my+150),(mx+250,my+150)):
        sx=1 if cx2>mx else -1; sy=1 if cy2>my else -1
        L(d,(cx2,cy2),(cx2-28*sx,cy2),mix(AMB,.5),1.4)
        L(d,(cx2,cy2),(cx2,cy2-24*sy),mix(AMB,.5),1.4)
def bg_assembly(t): return grad_base((12,7,4),(26,12,5))

# ---------------------------------------------------------------- 003 reactor
MAG=(255,45,85); HOT=(255,120,150)
def sc_reactor(d,t,i):
    ph=TAU*t; cx,cy=W*0.5,H*0.5; pulse=0.5+0.5*math.sin(ph*2)
    hr=52
    for row in range(-1,13):
        for col in range(-1,17):
            hx=col*hr*1.5; hy=row*hr*1.732+(col%2)*hr*0.866
            dd=math.hypot(hx-cx,hy-cy); wv=0.5+0.5*math.sin(dd*0.016-ph*2.2)
            br=max(0.0,(1-dd/980))*(0.10+0.30*wv)
            if br<=0.02: continue
            PL(d,[(hx+math.cos(TAU*k/6)*hr*0.94,hy+math.sin(TAU*k/6)*hr*0.94) for k in range(6)],mix(MAG,br),1.0,closed=True)
    for px in (150,W-150):
        RECT(d,px-30,180,px+30,720,mix(MAG,.30),1.6)
        for k in range(14):
            yy=200+k*36; lit=0.16+0.72*max(0,math.sin(ph*2-k*0.42))
            RECT(d,px-19,yy,px+19,yy+18,mix(HOT,lit),0,fill=mix(HOT,lit*0.85))
        L(d,(px,180),(px,130),mix(MAG,.4),1.4)
    for rx,ry,tl,sp,wd in [(330,132,0.34,ph*0.9,3.0),(262,250,-0.72,-ph*1.25,2.6),
                           (392,96,1.32,ph*0.62,2.2),(196,190,2.35,-ph*1.7,2.0)]:
        PL(d,ring_pts(cx,cy,rx,ry,tl+sp*0.15,108),mix(MAG,.78),wd,closed=True)
        for k in range(26):
            a=TAU*k/26+sp; x,y=rx*math.cos(a),ry*math.sin(a)
            c,s2=math.cos(tl+sp*0.15),math.sin(tl+sp*0.15)
            DOT(d,(cx+x*c-y*s2,cy+x*s2+y*c),3.2,mix(HOT,.55+.45*math.sin(a*3+ph*3)))
    for k in range(16):
        a=TAU*k/16+ph*0.5; fl=abs(math.sin(ph*3+k*1.7))
        if fl<0.35: continue
        pts=[]
        for s3 in range(9):
            u=s3/8.0; rr=44+(300-44)*u; jit=math.sin(u*9+ph*7+k)*16*u
            pts.append((cx+math.cos(a)*rr-math.sin(a)*jit, cy+math.sin(a)*rr*0.8+math.cos(a)*jit))
        PL(d,pts,mix(HOT,fl*0.85),1.6)
    CIRC(d,(cx,cy),96+pulse*10,mix(MAG,.55),2.0)
    CIRC(d,(cx,cy),62+pulse*8,mix(HOT,.8),2.6)
    DOT(d,(cx,cy),34+pulse*12,(255,220,232)); DOT(d,(cx,cy),20+pulse*8,(255,255,255))
    for k in range(24):
        a=TAU*k/24+ph*1.5; rr=100+44*abs(math.sin(ph*4+k*0.9))
        L(d,(cx+math.cos(a)*70,cy+math.sin(a)*70),(cx+math.cos(a)*rr,cy+math.sin(a)*rr),mix(HOT,.5),1.4)
def bg_reactor(t): return grad_base((14,3,8),(6,2,5))

# ---------------------------------------------------------------- 004 telemetry
CYA=(34,224,255); CY2=(120,245,255)
def sc_telemetry(d,t,i):
    ph=TAU*t; hz=420
    for k in range(26):
        u=((k/26.0)+t*(1/26.0))%1.0; y=hz+(H-hz)*(u*u)
        L(d,(0,y),(W,y),mix(CYA,.10+.30*u),1.0+u*1.4)
    for k in range(-14,15):
        x=W/2+k*130; L(d,(W/2+(x-W/2)*0.13,hz),(x,H),mix(CYA,.16),1.0)
    for k in range(12):
        u=k/12.0; y=hz-hz*(u*u); L(d,(0,y),(W,y),mix(CYA,.07+.12*(1-u)),1.0)
    for n in range(6):
        bx=140+n*262
        RECT(d,bx-56,150,bx+56,660,mix(CYA,.22),1.2)
        for r in range(22):
            yy=158+((r*23+t*23*22)%494); v=0.5+0.5*math.sin(ph*2+r*0.7+n*1.3)
            wdt=16+v*80
            RECT(d,bx-wdt/2,yy,bx+wdt/2,yy+7,mix(CY2,.25+.6*v),0,fill=mix(CY2,.25+.6*v))
        RECT(d,bx-56,128,bx+56,148,mix(CYA,.5),1.4)
        DOT(d,(bx-42,138),4,mix(CY2,.5+.5*math.sin(ph*3+n)))
    oy=452
    for lane,amp,spd,br in ((0,46,1.0,.9),(1,26,-1.6,.5),(2,14,2.4,.35)):
        pts=[]
        for x in range(0,W+1,8):
            u=x/W
            y=oy+math.sin(u*TAU*3+ph*spd)*amp*math.sin(u*math.pi)+math.sin(u*TAU*11+ph*spd*2.1)*amp*0.28
            pts.append((x,y))
        PL(d,pts,mix(CY2 if lane==0 else CYA,br),2.2 if lane==0 else 1.4)
    rx2,ry2,rr=W-215,235,128
    for k in (1,2,3): CIRC(d,(rx2,ry2),rr*k/3,mix(CYA,.30),1.2)
    L(d,(rx2-rr,ry2),(rx2+rr,ry2),mix(CYA,.22),1); L(d,(rx2,ry2-rr),(rx2,ry2+rr),mix(CYA,.22),1)
    sa=ph*1.4
    for k in range(30):
        aa=sa-k*0.035
        POLYF(d,[(rx2,ry2),(rx2+math.cos(aa)*rr,ry2+math.sin(aa)*rr),
                 (rx2+math.cos(aa-0.035)*rr,ry2+math.sin(aa-0.035)*rr)],mix(CYA,.34*(1-k/30)))
    L(d,(rx2,ry2),(rx2+math.cos(sa)*rr,ry2+math.sin(sa)*rr),mix(CY2,1.0),2.2)
    for k in range(7):
        ba=hashf(k)*TAU; br2=22+hashf(k,3)*(rr-30)
        fade=max(0.0,1.0-((sa-ba)%TAU)/1.6)
        DOT(d,(rx2+math.cos(ba)*br2,ry2+math.sin(ba)*br2),4.5,mix(CY2,.25+.75*fade))
    for k in range(15):
        bx=120+k*44; v=0.5+0.5*math.sin(ph*2+k*0.55); hgt=22+v*110
        RECT(d,bx,800-hgt,bx+26,800,mix(CYA,.35+.45*v),0,fill=mix(CYA,(.35+.45*v)*0.75))
        RECT(d,bx,800-hgt,bx+26,800-hgt+4,mix(CY2,1.0),0,fill=CY2)
    L(d,(110,802),(790,802),mix(CYA,.55),1.6)
def bg_telemetry(t): return grad_base((2,10,14),(1,5,9))

# ---------------------------------------------------------------- 005 orbital
BLU=(140,185,255); WHT=(235,245,255)
def sc_orbital(d,t,i):
    ph=TAU*t
    for k in range(260):
        sx=hashf(k,1)*W; sy=hashf(k,2)*H
        tw=0.35+0.65*abs(math.sin(ph*1.5+hashf(k,3)*TAU))
        DOT(d,(sx,sy),0.9+hashf(k,4)*1.3,mix(WHT,tw*0.85))
    pcx,pcy,pr=W*0.5,H+590,780
    for k in range(9): CIRC(d,(pcx,pcy),pr+k*7,mix(BLU,.30-(k*0.03)),2.0)
    CIRC(d,(pcx,pcy),pr,mix((90,150,235),.55),3.0)
    for k in range(26):
        aa=math.pi+0.28+(k/26.0)*(math.pi-0.56)
        L(d,(pcx+math.cos(aa)*pr,pcy+math.sin(aa)*pr),(pcx+math.cos(aa)*(pr-26),pcy+math.sin(aa)*(pr-26)),mix(BLU,.18),1.2)
    cx,cy=W*0.5,H*0.46
    for rx,ry,tl,sp in ((520,150,0.16,ph*0.4),(400,108,-0.42,-ph*0.55)):
        PL(d,ring_pts(cx,cy,rx,ry,tl),mix(BLU,.30),1.4,closed=True)
        for k in range(3):
            a=sp+k*TAU/3; x,y=rx*math.cos(a),ry*math.sin(a)
            c,s2=math.cos(tl),math.sin(tl)
            DOT(d,(cx+x*c-y*s2,cy+x*s2+y*c),4.5,mix(WHT,.9))
    unf=0.5+0.5*math.sin(ph); yaw=math.sin(ph*0.5)*0.22
    RECT(d,cx-52,cy-64,cx+52,cy+64,mix(BLU,.9),2.6)
    RECT(d,cx-36,cy-46,cx+36,cy+46,mix(BLU,.45),1.4)
    for k in range(4): L(d,(cx-52,cy-40+k*27),(cx+52,cy-40+k*27),mix(BLU,.28),1)
    DOT(d,(cx,cy),11,mix(WHT,1.0)); CIRC(d,(cx,cy),22,mix(WHT,.55),1.6)
    for sgn in (-1,1):
        ax,ay=cx+52*sgn,cy
        for seg in range(3):
            ang=yaw+sgn*(1-unf)*(0.55+seg*0.30)
            nx2=ax+sgn*math.cos(ang)*118; ny2=ay+math.sin(ang)*118; hh=46
            PL(d,[(ax,ay-hh),(nx2,ny2-hh),(nx2,ny2+hh),(ax,ay+hh)],mix(BLU,.75),2.0,closed=True)
            for c2 in range(4):
                u=(c2+1)/5.0
                L(d,(ax+(nx2-ax)*u,ay+(ny2-ay)*u-hh),(ax+(nx2-ax)*u,ay+(ny2-ay)*u+hh),mix(BLU,.34),1)
            L(d,(ax,ay),(nx2,ny2),mix(WHT,.30),1); DOT(d,(ax,ay),5,mix(WHT,.8))
            ax,ay=nx2,ny2
    da=ph*0.8; dx2,dy2=cx,cy-104; drx=54*abs(math.cos(da))+10
    PL(d,ring_pts(dx2,dy2,drx,34,0),mix(WHT,.8),2.0,closed=True)
    L(d,(dx2,dy2),(dx2,dy2+40),mix(BLU,.7),2.0)
    L(d,(dx2,dy2),(dx2+math.cos(da)*40,dy2-26),mix(WHT,.6),1.4)
    DOT(d,(dx2+math.cos(da)*40,dy2-26),4,mix(WHT,.95))
    for sgn in (-1,1):
        L(d,(cx,cy+64),(cx+sgn*70,cy+150),mix(BLU,.55),1.6)
        DOT(d,(cx+sgn*70,cy+150),3.6,mix(WHT,.8))
    for k in range(4):
        rr=((t*1.0+k*0.25)%1.0); CIRC(d,(dx2,dy2),30+rr*430,mix(BLU,.34*(1-rr)),1.6)
def bg_orbital(t): return grad_base((3,5,14),(7,12,26))

# ---------------------------------------------------------------- 006 circuit
LIM=(124,255,79); LI2=(200,255,170)
_traces=None
def build_traces():
    global _traces
    if _traces is not None: return _traces
    tr=[]
    for k in range(26):
        y=60+(k*33)%(H-90); x=-40; pts=[(x,y)]; cy2=y
        while x<W+40:
            x+=80+hashf(k,x)*170; pts.append((x,cy2))
            if hashf(k,x*2)>0.42:
                dy=(60+hashf(k,x*3)*120)*(1 if hashf(k,x*5)>.5 else -1)
                cy2=max(30,min(H-30,cy2+dy)); pts.append((x,cy2))
        tr.append(pts)
    _traces=tr; return tr
def path_pt(pts,u):
    segs=[]; tot=0
    for a,b in zip(pts,pts[1:]):
        dd=math.hypot(b[0]-a[0],b[1]-a[1]); segs.append(dd); tot+=dd
    tgt=u*tot; acc=0
    for (a,b),dd in zip(zip(pts,pts[1:]),segs):
        if acc+dd>=tgt:
            v=(tgt-acc)/max(dd,1e-6); return (a[0]+(b[0]-a[0])*v, a[1]+(b[1]-a[1])*v)
        acc+=dd
    return pts[-1]
def sc_circuit(d,t,i):
    ph=TAU*t; tr=build_traces()
    for k,pts in enumerate(tr):
        PL(d,pts,mix(LIM,.17),1.4)
        for p in pts[1:-1]: DOT(d,p,2.6,mix(LIM,.30))
    for k,pts in enumerate(tr):
        for m in range(2):
            u=((t*(0.5+hashf(k,9)*0.9)+m*0.5+hashf(k,4))%1.0)
            p=path_pt(pts,u); DOT(d,p,4.6,LI2)
            for tail in range(1,7):
                DOT(d,path_pt(pts,max(0.0,u-tail*0.008)),4.0-tail*0.5,mix(LIM,.8-tail*0.12))
    for n,(cx,cy,cw,chh) in enumerate([(300,220,190,118),(900,170,240,140),(1290,470,200,150),
                                        (250,620,220,130),(760,560,170,110)]):
        lit=0.35+0.65*max(0,math.sin(ph*1.6+n*1.25))
        RECT(d,cx-cw/2,cy-chh/2,cx+cw/2,cy+chh/2,mix(LIM,.35+.5*lit),2.2)
        RECT(d,cx-cw/2+13,cy-chh/2+13,cx+cw/2-13,cy+chh/2-13,mix(LIM,.22+.34*lit),1.2)
        for e in range(9):
            u=(e+1)/10.0
            L(d,(cx-cw/2+cw*u,cy-chh/2),(cx-cw/2+cw*u,cy-chh/2-15),mix(LIM,.35+.4*lit),1.4)
            L(d,(cx-cw/2+cw*u,cy+chh/2),(cx-cw/2+cw*u,cy+chh/2+15),mix(LIM,.35+.4*lit),1.4)
        for e in range(5):
            u=(e+1)/6.0
            L(d,(cx-cw/2,cy-chh/2+chh*u),(cx-cw/2-15,cy-chh/2+chh*u),mix(LIM,.3+.4*lit),1.4)
            L(d,(cx+cw/2,cy-chh/2+chh*u),(cx+cw/2+15,cy-chh/2+chh*u),mix(LIM,.3+.4*lit),1.4)
        RECT(d,cx-26,cy-20,cx+26,cy+20,mix(LI2,lit),0,fill=mix(LI2,lit*0.55))
        for r in range(3): L(d,(cx-20,cy-10+r*10),(cx+20,cy-10+r*10),mix((10,30,10),1),1)
        DOT(d,(cx-cw/2+18,cy-chh/2+18),3.4,mix(LI2,lit))
    for k in range(60):
        x=k*28; v=0.5+0.5*math.sin(ph*4-k*0.3)
        L(d,(x,H-40),(x,H-40-6-v*16),mix(LI2,.2+.6*v),1.6)
def bg_circuit(t): return grad_base((3,10,4),(2,6,3))

# ---------------------------------------------------------------- 007 vault
VIO=(168,112,255); GLD=(255,205,120)
def sc_vault(d,t,i):
    ph=TAU*t; cx,cy=W*0.5,H*0.5; engage=0.5+0.5*math.sin(ph)
    for r in range(7):
        for c in range(12): DOT(d,(70+c*133,70+r*128),2.6,mix(VIO,.13))
    for ox,oy in ((60,60),(W-60,60),(60,H-60),(W-60,H-60)):
        sx=1 if ox<W/2 else -1; sy=1 if oy<H/2 else -1
        L(d,(ox,oy),(ox+70*sx,oy),mix(GLD,.45),2.0); L(d,(ox,oy),(ox,oy+70*sy),mix(GLD,.45),2.0)
    for rad,teeth,spd,col in ((330,48,1.0,VIO),(256,36,-1.5,GLD),(184,24,2.1,VIO)):
        a0=ph*spd*0.5
        CIRC(d,(cx,cy),rad,mix(col,.65),2.6); CIRC(d,(cx,cy),rad-26,mix(col,.40),1.6)
        for k in range(teeth):
            a=TAU*k/teeth+a0
            L(d,(cx+math.cos(a)*rad,cy+math.sin(a)*rad),
                (cx+math.cos(a)*(rad+16+engage*10),cy+math.sin(a)*(rad+16+engage*10)),mix(col,.5+.5*engage),4.0)
        for k in range(teeth//3):
            a=TAU*k/(teeth//3)+a0
            DOT(d,(cx+math.cos(a)*(rad-13),cy+math.sin(a)*(rad-13)),3.4,mix(col,.8))
    for k in range(8):
        a=TAU*k/8+math.pi/8; r0=336; r1=r0+96*(1-engage)
        p0=(cx+math.cos(a)*r0,cy+math.sin(a)*r0); p1=(cx+math.cos(a)*r1,cy+math.sin(a)*r1)
        L(d,p0,p1,mix(GLD,.85),10); L(d,p0,p1,mix((255,255,255),.35),3); DOT(d,p1,8,mix(GLD,.95))
        L(d,(cx+math.cos(a)*(r1+16),cy+math.sin(a)*(r1+16)),(cx+math.cos(a)*(r1+52),cy+math.sin(a)*(r1+52)),mix(VIO,.3),2.0)
    hexr=92+engage*8
    PL(d,[(cx+math.cos(TAU*k/6-ph*0.3)*hexr,cy+math.sin(TAU*k/6-ph*0.3)*hexr) for k in range(6)],mix(GLD,.9),3.0,closed=True)
    PL(d,[(cx+math.cos(TAU*k/6+ph*0.3)*hexr*0.62,cy+math.sin(TAU*k/6+ph*0.3)*hexr*0.62) for k in range(6)],mix(VIO,.85),2.2,closed=True)
    DOT(d,(cx,cy),16+engage*10,mix((255,255,255),.9))
    for k in range(6):
        a=TAU*k/6-ph*0.3; L(d,(cx,cy),(cx+math.cos(a)*hexr,cy+math.sin(a)*hexr),mix(GLD,.28),1.4)
    sy=(t*2%1.0)*H
    L(d,(0,sy),(W,sy),mix(VIO,.85),2.4); L(d,(0,sy),(W,sy),mix((255,255,255),.35),1.0)
    for k in range(3): L(d,(0,sy-8-k*9),(W,sy-8-k*9),mix(VIO,.18-k*0.05),1.2)
    for px in (96,W-96):
        for k in range(16):
            yy=150+k*38; lit=0.15+0.8*max(0,math.sin(ph*2-k*0.35))
            RECT(d,px-14,yy,px+14,yy+16,mix(GLD,lit),0,fill=mix(GLD,lit*0.8))
def bg_vault(t): return grad_base((9,5,16),(5,3,10))

SCENES={"playbook":("002",sc_assembly,bg_assembly,20),"shortlist":("003",sc_reactor,bg_reactor,20),
        "insights":("004",sc_telemetry,bg_telemetry,20),"about":("005",sc_orbital,bg_orbital,20),
        "faq":("006",sc_circuit,bg_circuit,20),"terms":("007",sc_vault,bg_vault,20)}

def render(name,outdir,bitrate,frames=None):
    code,drawfn,bgfn,dur=SCENES[name]
    N=frames or int(FPS*dur)
    out=os.path.join(outdir,f"{name}.mp4")
    cmd=[FF,"-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
         "-c:v","libx264","-preset","medium","-profile:v","high","-b:v",bitrate,"-maxrate",bitrate,
         "-bufsize","12M","-pix_fmt","yuv420p","-g",str(FPS*2),"-movflags","+faststart",out]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    t0=time.time()
    for i in range(N):
        em=Image.new("RGB",(W*S,H*S),(0,0,0)); d=ImageDraw.Draw(em)
        drawfn(d,i/N,i)
        p.stdin.write(compose(bgfn(i/N),em,i).tobytes())
    p.stdin.close(); p.wait()
    print(f"OK {code}_{name}.mp4  {os.path.getsize(out)/1048576:.2f} MB  ({time.time()-t0:.0f}s)",flush=True)

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--out",default="/tmp/media/video"); ap.add_argument("--scenes",default="all")
    ap.add_argument("--frames",type=int,default=0); ap.add_argument("--bitrate",default="3500k")
    a=ap.parse_args()
    os.makedirs(a.out,exist_ok=True); prep()
    for nm in (list(SCENES) if a.scenes=="all" else a.scenes.split(",")):
        render(nm,a.out,a.bitrate,a.frames or None)
