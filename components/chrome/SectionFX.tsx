"use client";

// Live interactive WebGL layer that sits ON TOP of the section's video loop.
// Hand-written GLSL, one visual identity per scene, all pointer-reactive.
// No external 3D library, no CDN, no external asset. Falls back silently if WebGL is absent.

import { useEffect, useRef } from "react";
import type { SectionDef } from "@/lib/sections";

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.,1.);}`;

const HEAD = `
precision highp float;
varying vec2 v;
uniform vec2 res;
uniform float time;
uniform vec2 mouse;
uniform float press;
uniform vec3 acc;
uniform float dens;
uniform float reach;
uniform float spd;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n21(p);p*=2.03;a*=.5;}return s;}
float hexd(vec2 p,float r){p=abs(p);return max(p.x*.866+p.y*.5,p.y)-r;}
float lineseg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t);}
`;

const SCENES: Record<string, string> = {
  assembly: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    vec2 g=uv;
    float d=length(g-m);
    g -= (g-m)*0.16/(d*d*6.+1.);
    vec2 cell=fract(g*7.)-0.5;
    float gl=smoothstep(0.5,0.0,length(cell))*0.09;
    float lines=(1.-smoothstep(0.,0.012,abs(cell.x)))+(1.-smoothstep(0.,0.012,abs(cell.y)));
    col += acc*lines*0.05*(1.-smoothstep(0.2,1.3,d));
    col += acc*gl*0.5;
    for(int i=0;i<26;i++){
      float fi=float(i);
      float sp=0.35+h21(vec2(fi,3.))*0.9;
      float ang=h21(vec2(fi,7.))*6.2831+time*spd*sp*0.5;
      float rad=0.18+h21(vec2(fi,11.))*0.95;
      vec2 base=vec2(cos(ang),sin(ang))*rad;
      float pull=0.35+press*0.5;
      vec2 pos=mix(base,m,pull*(0.35+0.4*sin(time*spd+fi)));
      float dd=length(uv-pos);
      col += acc*(0.0016/(dd+0.004))*(0.6+0.6*sin(time*3.+fi));
      col += vec3(1.,.85,.5)*0.0004/(dd*dd+0.0009)*press;
    }
    float sh=fbm(vec2(uv.x*3.,uv.y*2.-time*0.35*spd));
    col += acc*sh*0.035*smoothstep(0.6,-0.4,uv.y);
    gl_FragColor=vec4(col,1.);
  }`,

  reactor: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    vec2 q=uv-m*0.35;
    float r=length(q), a=atan(q.y,q.x);
    float sw=a+ (0.7+press)/(r+0.25) - time*spd*0.5;
    float fil=sin(sw*7.)*0.5+0.5;
    fil=pow(fil,3.5);
    float ring=exp(-abs(r-0.42-0.05*sin(time*spd))*7.);
    col += acc*fil*ring*(0.85+press);
    float core=0.02/(r*r+0.006);
    col += mix(acc,vec3(1.),0.55)*core*(0.5+0.5*sin(time*2.))*0.5;
    vec2 hp=uv*5.2;
    float hx=hexd(fract(hp)-0.5,0.42);
    float pulse=0.5+0.5*sin(time*2.*spd - length(uv-m)*6.);
    col += acc*smoothstep(0.03,0.0,abs(hx))*0.10*pulse;
    float spokes=pow(abs(sin(a*12.+time*spd)),18.)*exp(-r*2.2);
    col += mix(acc,vec3(1.),0.4)*spokes*press*0.9;
    gl_FragColor=vec4(col,1.);
  }`,

  telemetry: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    float horizon=0.06;
    float yy=uv.y-horizon;
    if(yy<0.){
      float z=1.0/(-yy*7.+0.12);
      vec2 gp=vec2(uv.x*z*1.6, z*1.1 - time*spd*0.9);
      vec2 gf=abs(fract(gp)-0.5);
      float g=(1.-smoothstep(0.,0.05,gf.x))+(1.-smoothstep(0.,0.05,gf.y));
      col += acc*g*0.075*exp(-z*0.06);
    }
    float sweep=fract(time*0.18*spd);
    float sy=mix(-0.55,0.55,sweep);
    col += acc*exp(-abs(uv.y-sy)*90.)*0.5;
    for(int i=0;i<22;i++){
      float fi=float(i);
      float x=(h21(vec2(fi,1.))-0.5)*1.7;
      float y=fract(h21(vec2(fi,2.))+time*spd*0.10*(0.4+h21(vec2(fi,5.))))*1.1-0.55;
      vec2 pp=vec2(x,y);
      float dd=length(uv-pp);
      float near=1.-smoothstep(0.,reach/900.,length(pp-m));
      col += acc*(0.0009/(dd+0.004))*(0.5+near*1.6);
      if(near>0.02){ col += acc*(1.-smoothstep(0.,0.0016,lineseg(uv,pp,m)))*near*0.28; }
    }
    float ch=(1.-smoothstep(0.,0.0012,abs(uv.y-m.y)))*smoothstep(0.5,0.,abs(uv.x-m.x));
    ch += (1.-smoothstep(0.,0.0012,abs(uv.x-m.x)))*smoothstep(0.35,0.,abs(uv.y-m.y));
    col += acc*ch*0.30;
    float rr=abs(length(uv-m)-0.085-press*0.03);
    col += acc*(1.-smoothstep(0.,0.003,rr))*0.5;
    gl_FragColor=vec4(col,1.);
  }`,

  orbital: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    float nb=fbm(uv*1.6+vec2(time*0.02*spd,time*0.013));
    nb=pow(nb,2.4);
    col += acc*nb*0.10;
    col += vec3(0.35,0.2,0.6)*nb*0.05;
    for(int L=0;L<3;L++){
      float fl=float(L);
      float depth=0.35+fl*0.45;
      vec2 off=-m*0.035*depth;
      vec2 sp=uv*(2.4+fl*2.6)+off+vec2(time*spd*0.012*(fl+1.),0.);
      vec2 idc=floor(sp);
      vec2 fr=fract(sp)-0.5;
      float rnd=h21(idc+fl*31.);
      if(rnd>0.80){
        vec2 jit=(vec2(h21(idc+1.),h21(idc+2.))-0.5)*0.6;
        float dd=length(fr-jit);
        float tw=0.6+0.4*sin(time*2.+rnd*30.);
        col += mix(vec3(1.),acc,0.35)*(0.0011/(dd+0.006))*tw*(1.-fl*0.22);
      }
    }
    for(int i=0;i<14;i++){
      float fi=float(i);
      float ang=h21(vec2(fi,4.))*6.2831+time*spd*0.06;
      float rad=0.22+h21(vec2(fi,9.))*0.8;
      vec2 pp=vec2(cos(ang),sin(ang))*rad;
      float near=1.-smoothstep(0.,reach/820.,length(pp-m));
      if(near>0.01){
        col += acc*(1.-smoothstep(0.,0.0014,lineseg(uv,pp,m)))*near*0.34;
        col += mix(vec3(1.),acc,0.4)*(0.0008/(length(uv-pp)+0.005))*near*1.4;
      }
    }
    col += acc*exp(-length(uv-m)*5.5)*0.10*(1.+press);
    gl_FragColor=vec4(col,1.);
  }`,

  circuit: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    vec2 g=uv*6.0;
    vec2 id=floor(g);
    vec2 f=fract(g)-0.5;
    float rnd=h21(id);
    float seg;
    if(rnd<0.5) seg=min(abs(f.y),abs(f.x));
    else seg=min(abs(f.x),abs(f.y));
    float trace=1.-smoothstep(0.,0.035,abs(seg)-0.002);
    float prox=1.-smoothstep(0.,reach/620.,length(uv-m));
    col += acc*trace*(0.045+prox*0.30);
    float via=1.-smoothstep(0.03,0.,length(f));
    col += acc*via*(0.10+prox*0.55);
    for(int i=0;i<20;i++){
      float fi=float(i);
      float lane=floor(h21(vec2(fi,2.))*9.)-4.;
      float dir=h21(vec2(fi,6.))>0.5?1.:-1.;
      float sp=(0.25+h21(vec2(fi,8.))*0.5)*spd*(1.+press*1.6);
      float x=fract(h21(vec2(fi,3.))+time*sp*dir*0.25)*2.4-1.2;
      vec2 pp=vec2(x,lane*0.16);
      float dd=length(uv-pp);
      col += mix(acc,vec3(1.),0.5)*(0.0010/(dd+0.0035));
      col += acc*(0.0022/(dd+0.02))*0.6;
    }
    float ck=fract(time*0.5*spd);
    col += acc*exp(-abs(uv.x-(ck*2.4-1.2))*40.)*0.16;
    gl_FragColor=vec4(col,1.);
  }`,

  vault: `
  void main(){
    vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;
    vec2 m=(mouse*res-0.5*res)/res.y;
    vec3 col=vec3(0.);
    float r=length(uv), a=atan(uv.y,uv.x);
    float br=fbm(vec2(uv.x*60.,uv.y*3.))*0.05;
    col += acc*br*0.35;
    for(int i=0;i<3;i++){
      float fi=float(i);
      float rad=0.20+fi*0.13+press*0.02;
      float rot=time*spd*(0.25+fi*0.16)*(mod(fi,2.)<1.?1.:-1.);
      float teeth=pow(abs(sin(a*(10.+fi*8.)+rot)),12.);
      float band=exp(-abs(r-rad)*46.);
      col += acc*band*(0.16+teeth*0.7);
    }
    for(int i=0;i<8;i++){
      float fi=float(i);
      float ang=fi/8.*6.2831+time*spd*0.05;
      vec2 bp=vec2(cos(ang),sin(ang))*(0.56-press*0.05);
      float dd=length(uv-bp);
      col += acc*(0.0013/(dd+0.006));
      col += vec3(1.,.82,.45)*(0.0004/(dd+0.004))*(0.5+0.5*sin(time*2.+fi));
    }
    float scan=1.-smoothstep(0.,0.0022,abs(uv.y-m.y));
    col += mix(acc,vec3(1.),0.5)*scan*(0.35+press*0.5);
    col += acc*exp(-abs(uv.y-m.y)*24.)*0.10;
    float hg=hexd(uv,0.075+press*0.01);
    col += acc*(1.-smoothstep(0.,0.004,abs(hg)))*0.55;
    gl_FragColor=vec4(col,1.);
  }`,
};

function hexToRgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  return [
    parseInt(s.slice(0, 2), 16) / 255,
    parseInt(s.slice(2, 4), 16) / 255,
    parseInt(s.slice(4, 6), 16) / 255,
  ];
}

export default function SectionFX({ section }: { section: SectionDef }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = (cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false }) ||
      cv.getContext("experimental-webgl", { alpha: true })) as WebGLRenderingContext | null;
    if (!gl) return;

    const frag = HEAD + (SCENES[section.scene] ?? SCENES.assembly);
    const mk = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("SectionFX shader", gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = mk(gl.VERTEX_SHADER, VERT);
    const fs = mk(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return;
    const pr = gl.createProgram()!;
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(pr, "res"),
      time: gl.getUniformLocation(pr, "time"),
      mouse: gl.getUniformLocation(pr, "mouse"),
      press: gl.getUniformLocation(pr, "press"),
      acc: gl.getUniformLocation(pr, "acc"),
      dens: gl.getUniformLocation(pr, "dens"),
      reach: gl.getUniformLocation(pr, "reach"),
      spd: gl.getUniformLocation(pr, "spd"),
    };
    const rgb = hexToRgb(section.accent);
    gl.uniform3f(U.acc, rgb[0], rgb[1], rgb[2]);
    gl.uniform1f(U.dens, section.fx.density);
    gl.uniform1f(U.reach, section.fx.reach);
    gl.uniform1f(U.spd, section.fx.speed);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w; cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(U.res, cv.width, cv.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let tx = 0.5, ty = 0.5, mx = 0.5, my = 0.5, tp = 0, pp = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth;
      ty = 1 - e.clientY / window.innerHeight;
    };
    const onDown = () => { tp = 1; };
    const onUp = () => { tp = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    let raf = 0;
    const t0 = performance.now();
    let last = 0;
    let visible = true;
    const onVis = () => { visible = !document.hidden; };
    document.addEventListener("visibilitychange", onVis);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (now - last < 1000 / 60) return;
      last = now;
      mx += (tx - mx) * 0.075;
      my += (ty - my) * 0.075;
      pp += (tp - pp) * 0.10;
      gl.uniform1f(U.time, (now - t0) / 1000);
      gl.uniform2f(U.mouse, mx, my);
      gl.uniform1f(U.press, pp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteProgram(pr); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteBuffer(buf);
    };
  }, [section]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      style={{ mixBlendMode: "screen", opacity: 0.92 }}
    />
  );
}
