#!/usr/bin/env python3
"""
Six distinct seamless ambient loops (numpy -> mp3). Loud and clearly audible,
soft-clipped so they never distort. One per section, matching its visual scene.
"""
import numpy as np, math, os, subprocess, argparse
import imageio_ffmpeg
from scipy.signal import lfilter

SR=44100; FF=imageio_ffmpeg.get_ffmpeg_exe(); TAU=2*math.pi

def T(d): return np.arange(int(SR*d),dtype=np.float32)/SR
def wrap_add(buf,pos,seg):
    n=len(buf); m=len(seg)
    if m==0: return
    i=int(pos)%n; end=i+m
    if end<=n: buf[i:end]+=seg
    else:
        k=n-i; buf[i:]+=seg[:k]; buf[:end-n]+=seg[k:]
def env_exp(n,a=0.002,d=0.2):
    e=np.ones(n,dtype=np.float32); ai=max(1,int(SR*a))
    e[:ai]=np.linspace(0,1,ai,dtype=np.float32)
    di=max(1,min(int(SR*d),max(1,n-ai)))
    e[ai:ai+di]=np.exp(-np.linspace(0,5,di,dtype=np.float32)); e[ai+di:]=0.0
    return e
def noise(n,seed): return np.random.default_rng(seed).standard_normal(n).astype(np.float32)
def fast_lp(x,c): return lfilter([c],[1,-(1-c)],x).astype(np.float32)
def fast_hp(x,c): return (x-fast_lp(x,c)).astype(np.float32)
def loop_sine(cycles,dur,phase=0.0):
    return np.sin(TAU*(cycles/dur)*T(dur)+phase).astype(np.float32)
def norm(x,peak=0.89):
    m=np.max(np.abs(x))
    return x if m<1e-9 else (x/m*peak).astype(np.float32)
def softclip(x,d=1.35): return np.tanh(x*d).astype(np.float32)

def a_assembly(dur=20.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32)
    for c,a in ((int(52*dur),.30),(int(78*dur),.16),(int(104*dur),.09),(int(26*dur),.22)):
        out+=loop_sine(c,dur)*a
    out*=(1.0+0.16*loop_sine(int(0.5*dur),dur))
    h=fast_hp(noise(n,11),0.06)*0.055; h*=(1.0+0.5*loop_sine(int(2*dur),dur)); out+=h
    for k in range(int(dur*1.6)):
        m=int(SR*0.45)
        sw=320+260*np.sin(np.linspace(0,math.pi,m,dtype=np.float32))
        ph=np.cumsum(TAU*sw/SR).astype(np.float32)
        seg=(np.sin(ph)*0.5+np.sin(2*ph)*0.18).astype(np.float32)
        seg+=fast_hp(noise(m,30+k),.2)*0.10
        wrap_add(out,(k/(dur*1.6))*n+900,seg*env_exp(m,.05,.38)*0.42)
    for k in range(int(dur)):
        m=int(SR*0.5); cl=np.zeros(m,dtype=np.float32)
        for f,a in ((196,.8),(413,.55),(735,.35),(1290,.2),(2050,.12)):
            cl+=np.sin(TAU*f*T(0.5)+k).astype(np.float32)*a*np.exp(-np.linspace(0,16,m,dtype=np.float32))
        cl+=fast_hp(noise(m,70+k),.5)*np.exp(-np.linspace(0,40,m,dtype=np.float32))*0.5
        wrap_add(out,k*n/dur+int(SR*0.31),cl*0.40)
    for k in range(int(dur*0.5)):
        m=int(SR*0.55); hs=fast_hp(noise(m,200+k),.12)
        hs*=np.concatenate([np.linspace(0,1,int(m*0.06),dtype=np.float32),
                            np.exp(-np.linspace(0,6,m-int(m*0.06),dtype=np.float32))])
        wrap_add(out,(k/(dur*0.5))*n+int(SR*1.1),hs*0.30)
    return out

def a_reactor(dur=20.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32)
    for c,a in ((int(36*dur),.42),(int(48*dur),.22),(int(72*dur),.13),(int(18*dur),.30)):
        out+=loop_sine(c,dur)*a
    out*=(1.0+0.22*loop_sine(int(0.25*dur),dur))
    sh=np.zeros(n,dtype=np.float32)
    for c,a in ((int(880*dur),.05),(int(1320*dur),.04),(int(1770*dur),.03),(int(2640*dur),.02)):
        sh+=loop_sine(c,dur)*a
    out+=sh*(0.5+0.5*loop_sine(int(1*dur),dur))*2.2
    out+=fast_lp(fast_hp(noise(n,5),.04),.35)*0.10*(0.6+0.6*loop_sine(int(2*dur),dur))
    rng=np.random.default_rng(99); pos=0.0; k=0
    while pos<n:
        pos+=(0.035+rng.random()*0.16)*SR
        if pos>=n: break
        m=int(SR*0.02)
        wrap_add(out,pos,fast_hp(noise(m,300+k),.6)*np.exp(-np.linspace(0,22,m,dtype=np.float32))*0.34); k+=1
    for k in range(int(dur/2.5)):
        for rep in range(2):
            m=int(SR*0.10)
            wrap_add(out,(k/(dur/2.5))*n+rep*int(SR*0.15),
                     np.sin(TAU*1180*T(0.10)).astype(np.float32)*env_exp(m,.004,.085)*0.20)
    return out

def a_telemetry(dur=20.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32)
    for c,a in ((int(120*dur),.12),(int(180*dur),.07),(int(60*dur),.20),(int(240*dur),.05)):
        out+=loop_sine(c,dur)*a
    out+=fast_lp(noise(n,21),.12)*0.09
    rng=np.random.default_rng(4); pos=0.0; k=0
    while pos<n:
        pos+=(0.045+rng.random()*0.10)*SR
        if pos>=n: break
        m=int(SR*0.014)
        wrap_add(out,pos,fast_hp(noise(m,400+k),.55)*np.exp(-np.linspace(0,26,m,dtype=np.float32))*0.30); k+=1
    for k in range(int(dur/2)):
        m=int(SR*1.5)
        pg=(np.sin(TAU*1400*T(1.5))*0.6+np.sin(TAU*2100*T(1.5))*0.25).astype(np.float32)
        wrap_add(out,k*2*SR,pg*np.exp(-np.linspace(0,9,m,dtype=np.float32))*0.34)
    for k in range(int(dur/3.3)):
        m=int(SR*0.32); f=np.linspace(620,2600,m,dtype=np.float32)
        cp=np.sin(np.cumsum(TAU*f/SR).astype(np.float32)).astype(np.float32)
        wrap_add(out,(k/(dur/3.3))*n+int(SR*0.7),cp*env_exp(m,.01,.27)*0.24)
    for k in range(int(dur*2)):
        m=int(SR*0.2)
        wrap_add(out,(k/(dur*2))*n,np.sin(TAU*70*T(0.2)).astype(np.float32)*env_exp(m,.008,.17)*0.22)
    return out

def a_orbital(dur=24.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32); base=110.0
    for mult,a in ((1,.34),(1.5,.22),(2,.18),(2.997,.12),(4,.09),(5.04,.06)):
        c=int(round(base*mult*dur)); out+=loop_sine(c,dur)*a+loop_sine(c,dur,1.1)*a*0.5
    out*=(1.0+0.25*loop_sine(int(0.375*dur),dur))
    out+=fast_lp(noise(n,33),.05)*0.16*(0.7+0.5*loop_sine(int(0.5*dur),dur))
    for k in range(int(dur/4)):
        m=int(SR*2.4)
        bp=(np.sin(TAU*880*T(2.4))*0.55+np.sin(TAU*1320*T(2.4))*0.3).astype(np.float32)
        wrap_add(out,k*4*SR,bp*np.exp(-np.linspace(0,6,m,dtype=np.float32))*0.30)
    for k in range(int(dur/8)):
        m=int(SR*3.0); sw=fast_hp(noise(m,500+k),.3)
        sw*=(0.5+0.5*np.sin(np.linspace(0,TAU*3,m,dtype=np.float32)))
        sw*=np.concatenate([np.linspace(0,1,m//4,dtype=np.float32),np.linspace(1,0,m-m//4,dtype=np.float32)])
        wrap_add(out,k*8*SR+SR*2,sw*0.15)
    return out

def a_circuit(dur=16.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32)
    for c,a in ((int(100*dur),.16),(int(200*dur),.09),(int(50*dur),.18)): out+=loop_sine(c,dur)*a
    scale=[329.63,392.0,493.88,587.33,659.25,783.99,987.77,1174.66]; steps=128
    for s in range(steps):
        f=scale[(s*3)%len(scale)]; m=int(SR*0.09)
        sq=np.sign(np.sin(TAU*f*T(0.09))).astype(np.float32)*0.35
        sq+=np.sin(TAU*f*2*T(0.09)).astype(np.float32)*0.18
        wrap_add(out,(s/steps)*n,sq*env_exp(m,.002,.075)*(0.20 if s%4==0 else 0.11))
    rng=np.random.default_rng(8)
    for k in range(int(dur*5)):
        m=int(SR*0.012)
        bp=np.sign(np.sin(TAU*(1500+rng.random()*2600)*T(0.012))).astype(np.float32)
        wrap_add(out,rng.random()*n,bp*np.exp(-np.linspace(0,20,m,dtype=np.float32))*0.13)
    for s in range(8):
        m=int(SR*0.3)
        wrap_add(out,(s/8)*n,np.sin(TAU*65.4*T(0.3)).astype(np.float32)*env_exp(m,.004,.26)*0.42)
    return out

def a_vault(dur=20.0):
    n=int(SR*dur); out=np.zeros(n,dtype=np.float32)
    for c,a in ((int(41*dur),.38),(int(61.5*dur),.20),(int(82*dur),.12),(int(123*dur),.07)):
        out+=loop_sine(c,dur)*a
    out*=(1.0+0.18*loop_sine(int(0.5*dur),dur))
    for k in range(int(dur/2.5)):
        m=int(SR*1.1); th=np.zeros(m,dtype=np.float32)
        for f,a in ((48,1.0),(96,.5),(150,.28),(290,.14)):
            th+=np.sin(TAU*f*T(1.1)).astype(np.float32)*a*np.exp(-np.linspace(0,11,m,dtype=np.float32))
        th+=fast_lp(noise(m,600+k),.3)*np.exp(-np.linspace(0,26,m,dtype=np.float32))*0.55
        wrap_add(out,k*2.5*SR,th*0.50)
    for k in range(int(dur/2.5)):
        m=int(SR*0.6); sl=fast_hp(noise(m,700+k),.35)*np.exp(-np.linspace(0,18,m,dtype=np.float32))
        for f,a in ((320,.5),(540,.3),(880,.18)):
            sl+=np.sin(TAU*f*T(0.6)).astype(np.float32)*a*np.exp(-np.linspace(0,20,m,dtype=np.float32))
        wrap_add(out,k*2.5*SR+int(SR*1.25),sl*0.34)
    for k in range(max(1,int(dur/10))):
        m=int(SR*6.0); bl=np.zeros(m,dtype=np.float32)
        for f,a in ((110,.6),(219,.3),(330,.18),(447,.1)):
            bl+=np.sin(TAU*f*T(6.0)).astype(np.float32)*a*np.exp(-np.linspace(0,7,m,dtype=np.float32))
        wrap_add(out,k*10*SR,bl*0.30)
    for k in range(int(dur*3)):
        m=int(SR*0.02)
        wrap_add(out,(k/(dur*3))*n,fast_hp(noise(m,800+k),.55)*np.exp(-np.linspace(0,24,m,dtype=np.float32))*0.16)
    return out

SCENES={"playbook":(a_assembly,20.0),"shortlist":(a_reactor,20.0),"insights":(a_telemetry,20.0),
        "about":(a_orbital,24.0),"faq":(a_circuit,16.0),"terms":(a_vault,20.0)}

def stereo(mono,amount=0.16):
    d=int(SR*0.012)
    return np.stack([mono, np.roll(mono,d)*(1-amount)+mono*amount],axis=1)

def render(name,outdir,bitrate="256k"):
    fn,dur=SCENES[name]
    x=norm(softclip(norm(fn(dur),0.82),1.25),0.94)
    st=stereo(x)
    pcm=(np.clip(st,-1,1)*32767).astype(np.int16).tobytes()
    out=os.path.join(outdir,f"{name}.mp3")
    p=subprocess.Popen([FF,"-y","-loglevel","error","-f","s16le","-ar",str(SR),"-ac","2","-i","-",
                        "-c:a","libmp3lame","-b:a",bitrate,out],stdin=subprocess.PIPE)
    p.stdin.write(pcm); p.stdin.close(); p.wait()
    print(f"OK {name}.mp3  {dur:.0f}s  {os.path.getsize(out)/1024:.0f} KB  peak={np.max(np.abs(st)):.2f}",flush=True)

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--out",default="/tmp/media/audio"); ap.add_argument("--bitrate",default="256k")
    a=ap.parse_args(); os.makedirs(a.out,exist_ok=True)
    for nm in SCENES: render(nm,a.out,a.bitrate)
