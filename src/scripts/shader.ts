// Liquid chrome background: one WebGL2 quad rendered to a texture, then a glitch/scanline post pass.
// The pattern picks the field that is drawn (order in src/data/looks.ts), the mode picks how it is lit. No dependencies.
declare global { interface Window { __shader?: ReturnType<typeof mountShader> } }
export interface Palette { a: string; b: string; glow: string; mode: 0 | 1 | 2 | 3; pattern: number }

const VS = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

const SCENE = `#version 300 es
precision highp float; out vec4 o; in vec2 vUv;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uMouseV; uniform float uOct;
uniform vec3 uA0,uB0,uG0,uA1,uB1,uG1; uniform float uMode0,uMode1,uPat0,uPat1,uPortal;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);
  for(int i=0;i<4;i++){ if(float(i)>=uOct) break; v+=a*noise(p); p=r*p*2.03; a*=.5; } return v;}
float liquid(vec2 uv,float t){
  vec2 q=vec2(fbm(uv+t*.05),fbm(uv+vec2(5.2,1.3)-t*.04));
  vec2 r=vec2(fbm(uv+2.2*q+vec2(1.7,9.2)+t*.06),fbm(uv+2.2*q+vec2(8.3,2.8)-t*.045));
  return fbm(uv+2.0*r);}
vec2 heart(vec2 p){ p.y-=.2; p.x=abs(p.x); float a=atan(p.x,p.y)/3.1416; return vec2(length(p),(13.*a-22.*a*a+10.*a*a*a)/(6.-5.*a)*.62); }
// Every pattern returns x: tone (palette a at .28, b at .72), y: height (lit by its slope), z: brightness.
vec3 field(float pat,vec2 uv,float t){
  if(pat<.5){ float h=liquid(uv,t); return vec3(h,h,1.); }
  if(pat<1.5){ // stars: night sky with a band of coloured haze
    float h=fbm(uv*1.4+vec2(t*.015,0.)); float band=smoothstep(.75,.0,abs(uv.y+.12+(h-.5)*.9)); vec3 o=vec3(.18+band*.5*h,0.,.35+band*1.1*h);
    for(int i=0;i<2;i++){ vec2 p=uv*(14.+float(i)*16.); vec2 c=floor(p); float k=hash(c+float(i)*9.); vec2 f=fract(p)-.5-(vec2(hash(c+1.3),hash(c+7.7))-.5)*.7;
      if(k>.72){ float s=smoothstep(.09*k,.0,length(f))*(.55+.45*sin(t*1.3+k*60.)); o.x=mix(o.x,.95,s); o.z+=s*2.4; } }
    return o; }
  if(pat<2.5){ // pixels: mosaic with rows that slip sideways
    float row=floor(uv.y*26.); float slip=step(.86,hash(vec2(row,floor(t*1.5))));
    vec2 c=floor(vec2(uv.x+slip*.12,uv.y)*vec2(13.,26.)); float n=fbm(c*vec2(.16,.1)+t*.07);
    float q=floor(n*7.)/6.; float k=hash(c+floor(t*.8));
    return vec3(q,0.,.28+1.15*q*q+step(.965,k)*.6); }
  if(pat<3.5){ // dunes: ridges receding under an open sky
    vec3 o=vec3(.9,0.,1.25-uv.y*.7);
    for(int i=0;i<6;i++){ float k=float(i); float y=.3-k*.15+(noise(vec2(uv.x*(1.1+k*.12)+k*7.3+t*.02*(k+1.),k))-.5)*.34;
      float d=y-uv.y; if(d>0.){ float rip=sin(d*(170.-k*16.)+noise(uv*vec2(5.,2.)+k)*7.); o=vec3(.5-k*.09,0.,(1.35-k*.12)*mix(1.,.45,smoothstep(0.,.2,d))+rip*.05); } }
    return o; }
  if(pat<4.5){ // beams: searchlights over a low red glow
    vec3 o=vec3(smoothstep(.1,-.6,uv.y)*.62,0.,.5+smoothstep(.2,-.6,uv.y)*.5);
    for(int i=0;i<4;i++){ float k=float(i); vec2 p=uv-vec2(-.9+k*.6,-.65); float a=(k-1.5)*-.18+sin(t*.22+k*2.1)*.38; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
      float w=.012+q.y*.075; o.z+=step(0.,q.y)*smoothstep(w,w*.55,abs(q.x))*exp(-q.y*.9)*1.5; }
    return o; }
  if(pat<5.5){ // orbits: turning ellipses around one centre, over a dark field
    vec2 p=uv-vec2(0.,.06); float r=length(p); float l=0.;
    for(int i=0;i<7;i++){ float a=float(i)*.449+t*.025; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p; l+=smoothstep(.007,.001,abs(length(q*vec2(1.,2.5))-.66)*.55); }
    for(int i=1;i<4;i++) l+=smoothstep(.006,.001,abs(r-.28*float(i)-.02));
    float glow=exp(-r*3.2);
    return vec3(clamp(l,0.,1.)*.45+glow*.3,0.,.35+glow*.7+min(l,1.)*.35); }
  if(pat<6.5){ // cyc: white studio sweep, one soft wall of light passing
    float floorY=smoothstep(-.16,-.34,uv.y); float key=exp(-pow(uv.x-sin(t*.18)*.7,2.)*2.2);
    return vec3(.28+floorY*.05,0.,.84+.2*key-floorY*.12*(1.-key)); }
  if(pat<7.5){ // tread: raised lozenges on worn plate
    vec2 p=uv*9.; vec2 c=floor(p),f=fract(p)-.5; float s=mod(c.x+c.y,2.)*2.-1.; vec2 q=vec2(f.x+f.y*s,f.y-f.x*s)*.7071;
    float d=length(q*vec2(1.,3.6)); float l=smoothstep(.5,.34,d); float rust=fbm(uv*2.2+vec2(3.,t*.02)); float grit=noise(uv*vec2(160.,40.));
    return vec3(1.05-rust*1.25,l*.028,.45+.55*l+grit*.16-rust*.15); }
  if(pat<8.5){ // stripes: paired jacket stripes sweeping round a bend
    vec2 p=uv-vec2(-1.3,-1.5); float r=length(p)*3.1-t*.03; float f=fract(r); float s=smoothstep(.02,.03,f)*smoothstep(.19,.18,f)+smoothstep(.25,.26,f)*smoothstep(.33,.32,f);
    return vec3(s,0.,1.02); }
  if(pat<9.5){ // bubbles: three sizes, rising
    vec3 o=vec3(.12+.35*fbm(uv*1.2+t*.04),0.,1.);
    for(int i=0;i<3;i++){ float k=float(i); vec2 p=uv*(2.1+k*1.9)+vec2(k*3.1,-t*(.05+.03*k)); vec2 c=floor(p),f=fract(p)-.5; float h=hash(c+k*17.);
      float R=.16+.26*h; vec2 g=f-(vec2(hash(c+3.),hash(c+9.))-.5)*(1.-2.*R)*.9; float d=length(g)/R;
      if(d<1.&&h>.3){ float rim=smoothstep(.72,1.,d); float hi=smoothstep(.3,.12,length(g/R-vec2(-.38,.42))); o=vec3(mix(.45+.5*h,.2,rim),0.,1.02+rim*.18+hi*.5-.16*(1.-d)); } }
    return o; }
  if(pat<10.5){ // hearts: quilted satin
    vec2 p=uv*4.6+vec2(t*.03,t*.02); float r=floor(p.y); p.x+=mod(r,2.)*.5; vec2 f=fract(p)-.5; vec2 hr=heart(f*1.3);
    float in_=smoothstep(0.,.3,hr.y-hr.x); float seam=smoothstep(0.,.03,abs(hr.y-hr.x));
    return vec3(.2-.2*in_,in_*.04,(.94+.2*in_)*mix(.82,1.,seam)); }
  if(pat<11.5){
  // ice: cracked facets
  vec2 p=uv*3.4+vec2(t*.015,0.); vec2 c=floor(p); float a=9.,b=9.; vec2 id=c;
  for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=c+vec2(x,y); vec2 q=g+.15+.7*vec2(hash(g),hash(g+31.7))-p; float d=dot(q,q); if(d<a){ b=a; a=d; id=g; } else if(d<b) b=d; }
  float e=sqrt(b)-sqrt(a); float k=hash(id+5.); vec2 dir=vec2(hash(id+2.)-.5,hash(id+8.)-.5);
  return vec3(.16+.26*k*step(.7,k),0.,.74+.3*k+dot(p-id,dir)*.3+smoothstep(.05,.01,e)*.35); }
  if(pat<12.5){ // haze: soft light through a glass roof
    float h=fbm(uv*1.3+t*.03); float ray=noise(vec2(uv.x*3.+uv.y*1.4,t*.08))*smoothstep(-.6,.6,uv.y);
    return vec3(.3+h*.45,0.,.94+ray*.18); }
  if(pat<13.5){ // panes: flat colour, hard edges
    float x=uv.x+uv.y*.16; float k=floor((x+1.)*2.); return vec3(step(.5,fract(k*.5)),0.,1.02); }
  if(pat<14.5) return vec3(.5-uv.y*.62+(fbm(uv*1.1+t*.05)-.5)*.3,0.,1.03); // fade: one colour into the other
  if(pat<15.5){ // sky: flat blue with drifting cloud
    float c=fbm(uv*vec2(1.5,2.6)+vec2(t*.03,0.)); float m=smoothstep(.5,.66,c);
    return vec3(0.,0.,1.05+m*4.); }
  float h; // the rest are lit by their own tone
  if(pat<16.5){ // arena: a night floor of lit lines running to a glowing horizon, stars above
    float y=.12-uv.y; if(y<=0.) h=.16+.5*exp(y*14.)+.18*step(.985,hash(floor(uv*90.)));
    else { vec2 g=vec2(uv.x/y,.6/y+t*.5); vec2 l=abs(fract(g*vec2(2.,1.6))-.5); float line=max(smoothstep(.44,.5,l.x),smoothstep(.42,.5,l.y)); h=mix(.16,.95,line*smoothstep(0.,.14,y))+.5*exp(-y*14.); } }
  else if(pat<17.5){ // steel: brushed plate with seams and falling sparks
    float brush=noise(vec2(uv.x*2.,uv.y*190.))*.45+noise(vec2(uv.x*7.,uv.y*46.))*.3; vec2 cell=fract(uv*vec2(1.7,2.3))-.5;
    float seam=smoothstep(.488,.5,max(abs(cell.x),abs(cell.y))); float spark=step(.996,hash(floor(vec2(uv.x*120.+uv.y*60.,uv.y*30.+t*9.))))*step(uv.y,-.1);
    h=clamp(brush*.6+fbm(uv*3.5)*.45-seam*.5,0.,1.)*(1.-spark); return vec3(h,h,1.+spark*2.); }
  else if(pat<18.5){ // blocks: two flat colours in a shifting mosaic
    vec2 p=uv; p.x+=(hash(vec2(floor(p.y*14.),floor(t*1.5)))-.5)*.14; vec2 c=floor(p*14.);
    h=clamp(floor(noise(c*.23+t*.12)*5.)/4.+step(.965,hash(c+floor(t*2.)))*.6,0.,1.); }
  else if(pat<19.5) h=liquid(uv*vec2(1.,.62),t); // syrup: the liquid field, stretched as if it were being poured
  else { // waves: wide wavy stripes round a far corner
    vec2 d=uv-vec2(.62,.55); float r=length(d)+.045*sin(atan(d.y,d.x)*14.+t*.4); h=smoothstep(-.18,.18,sin(r*30.-t*.6))*.85+.08; }
  return vec3(h,h,1.); }
vec3 shade(float h,vec3 n,vec3 A,vec3 B,vec3 G,float mode){
  vec3 L=normalize(vec3(.45,.6,.65)); vec3 V=vec3(0.,0.,1.);
  float diff=clamp(dot(n,L),0.,1.);
  vec3 H=normalize(L+V); float spec=pow(clamp(dot(n,H),0.,1.),70.);
  float fres=pow(1.-clamp(dot(n,V),0.,1.),3.);
  vec3 base=mix(A,B,smoothstep(.28,.72,h));
  vec3 irid=.5+.5*cos(6.2831*(fres*1.6+h*.8)+vec3(0.,2.1,4.2));
  if(mode<.5) return base*(.38+.62*diff)+G*spec*1.2+irid*fres*.32;            // chrome
  if(mode<1.5) return base*(.55+.45*diff)+G*spec*.3+irid*fres*.12;            // matte
  if(mode<2.5){ float l=dot(base,vec3(.299,.587,.114)); return vec3(l)*(.3+.7*diff)+vec3(spec)*1.5+vec3(fres*.12);} // mono
  return base*(.82+.18*diff)+G*spec*.45+irid*fres*.18;                            // candy
}
vec3 scene(float pat,vec2 p,float t,vec3 A,vec3 B,vec3 G,float mode){
  vec3 f=field(pat,p,t);
  vec2 g=vec2(dFdx(f.y),dFdy(f.y))*uRes.y*.55; if(pat>15.5) g=clamp(g,-2.,2.); // so a hard edge reads as a bevel, not a blowout
  vec3 c=shade(f.x,normalize(vec3(-g,1.)),A,B,G,mode)*f.z;
  if(pat>18.5) c=mix(c,vec3(1.),.42); else if(pat>15.5) c*=.62; // the busiest patterns are held back so the set piece and lettering stand off them
  return c; }
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float t=uTime;
  vec2 m=(uMouse-.5*uRes)/uRes.y; vec2 d=uv-m; float dd=dot(d,d);
  uv+= d*exp(-dd*14.)*uMouseV*.5;
  vec2 p=uv*1.05;
  vec3 col=scene(uPat0,p,t,uA0,uB0,uG0,uMode0);
  if(uPortal>.001){
    vec3 c1=scene(uPat1,p,t,uA1,uB1,uG1,uMode1);
    float edge=length(uv)+fbm(uv*3.+t)*.3;
    float r=uPortal*2.4;
    float mask=smoothstep(r-.35,r,edge);
    col=mix(c1,col,mask);
    col+=vec3(1.)*(1.-smoothstep(0.,.06,abs(edge-r+.17)))*.35*(1.-uPortal);
  }
  o=vec4(col,1.);
}`;

const POST = `#version 300 es
precision highp float; out vec4 o; in vec2 vUv;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uGlitch,uTime;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 uv=vUv; float t=uTime;
  if(uGlitch>.001){
    float row=floor(uv.y*42.); float seed=floor(t*22.);
    float on=step(1.-uGlitch*.55,hash(vec2(row*3.1,seed+7.)));
    uv.x+=(hash(vec2(row,seed))-.5)*.22*uGlitch*on;
    float block=step(1.-uGlitch*.08,hash(vec2(floor(uv.x*6.),floor(uv.y*6.)+seed)));
    uv.y+=block*.08*uGlitch;
  }
  float off=uGlitch*.014;
  vec3 c; c.r=texture(uTex,uv+vec2(off,0.)).r; c.g=texture(uTex,uv).g; c.b=texture(uTex,uv-vec2(off,0.)).b;
  c*=1.-uGlitch*.3*(.5+.5*sin(uv.y*uRes.y*1.3));
  float vig=smoothstep(1.5,.35,length(vUv-.5)*1.6);
  c*=mix(.82,1.,vig);
  c+=(hash(gl_FragCoord.xy+fract(t))-.5)*.018;
  o=vec4(c,1.);
}`;

const hex = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const inOut = (x: number) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function mountShader(canvas: HTMLCanvasElement, initial: Palette, opts: { reduced: boolean; coarse: boolean }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  let dpr = Math.min(window.devicePixelRatio || 1, opts.coarse ? 1 : 1.5);
  const OCT = opts.coarse ? 2 : 4;
  const compile = (type: number, s: string) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader'); return sh; };
  const program = (fs: string) => { const p = gl.createProgram()!; gl.attachShader(p, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link'); return p; };
  const progScene = program(SCENE), progPost = program(POST);
  const loc = (p: WebGLProgram, names: string[]) => Object.fromEntries(names.map(n => [n, gl.getUniformLocation(p, n)])) as Record<string, WebGLUniformLocation | null>;
  const locS = loc(progScene, ['uRes','uTime','uMouse','uMouseV','uOct','uA0','uB0','uG0','uA1','uB1','uG1','uMode0','uMode1','uPat0','uPat1','uPortal']);
  const locP = loc(progPost, ['uTex','uRes','uGlitch','uTime']);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  for (const p of [progScene, progPost]) { const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); }
  const tex = gl.createTexture()!, fbo = gl.createFramebuffer()!;
  let W = 0, H = 0, running = false, raf = 0;
  const u = { glitch: 0, portal: 0, mouseV: 0 };
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  let pal0 = initial, pal1 = initial;
  const t0 = performance.now();

  function resize() {
    W = Math.floor(innerWidth * dpr); H = Math.floor(innerHeight * dpr); canvas.width = W; canvas.height = H;
    gl!.bindTexture(gl!.TEXTURE_2D, tex); gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, W, H, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR); gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.MIRRORED_REPEAT); gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.MIRRORED_REPEAT);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo); gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, tex, 0); gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    if (opts.reduced) frame();
  }
  function frame() {
    const g = gl!;
    const t = (performance.now() - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * .08; mouse.y += (mouse.ty - mouse.y) * .08; u.mouseV *= .94;
    g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.viewport(0, 0, W, H); g.useProgram(progScene);
    g.uniform2f(locS.uRes, W, H); g.uniform1f(locS.uTime, opts.reduced ? 12 : t);
    g.uniform2f(locS.uMouse, mouse.x * dpr, (innerHeight - mouse.y) * dpr); g.uniform1f(locS.uMouseV, u.mouseV); g.uniform1f(locS.uOct, OCT);
    g.uniform3fv(locS.uA0, hex(pal0.a)); g.uniform3fv(locS.uB0, hex(pal0.b)); g.uniform3fv(locS.uG0, hex(pal0.glow)); g.uniform1f(locS.uMode0, pal0.mode); g.uniform1f(locS.uPat0, pal0.pattern);
    g.uniform3fv(locS.uA1, hex(pal1.a)); g.uniform3fv(locS.uB1, hex(pal1.b)); g.uniform3fv(locS.uG1, hex(pal1.glow)); g.uniform1f(locS.uMode1, pal1.mode); g.uniform1f(locS.uPat1, pal1.pattern);
    g.uniform1f(locS.uPortal, u.portal); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.useProgram(progPost);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(locP.uTex, 0);
    g.uniform2f(locP.uRes, W, H); g.uniform1f(locP.uGlitch, u.glitch); g.uniform1f(locP.uTime, t); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  let before = 0, slow = 0, count = 0; // drop resolution while frames run late; the patterns are soft enough to take it
  function pace(now: number) { slow = slow * .97 + (now - before > 21 ? .03 : 0); before = now; if (++count > 90 && slow > .4 && dpr > .5) { dpr *= .75; slow = 0; count = 0; resize(); } }
  function loop(now: number) { if (!running) return; pace(now); frame(); raf = requestAnimationFrame(loop); }
  function start() { if (running || opts.reduced) return; running = true; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  const onMove = (ev: PointerEvent) => { const dx = ev.clientX - mouse.tx, dy = ev.clientY - mouse.ty; mouse.tx = ev.clientX; mouse.ty = ev.clientY; u.mouseV = Math.min(1, u.mouseV + Math.hypot(dx, dy) / 60); };
  const onVis = () => document.hidden ? stop() : start();
  addEventListener('resize', resize); addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', onVis);
  resize(); start(); if (opts.reduced) frame();

  function tween(key: 'glitch' | 'portal', to: number, ms: number, ease: (x: number) => number, done?: () => void) {
    const from = u[key], s = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - s) / ms); u[key] = from + (to - from) * ease(k); if (opts.reduced) frame(); if (k < 1) requestAnimationFrame(step); else done?.(); };
    requestAnimationFrame(step);
  }
  return {
    setPalette(p: Palette, animate = true) {
      if (!animate || opts.reduced) { pal0 = pal1 = p; u.portal = 0; if (opts.reduced) frame(); return; }
      pal1 = p; tween('portal', 1, 1000, inOut, () => { pal0 = p; u.portal = 0; });
    },
    glitch(amount: number, ms: number) { tween('glitch', amount, ms * .35, x => x * x, () => tween('glitch', 0, ms * .65, x => 1 - (1 - x) * (1 - x))); },
    destroy() { stop(); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); },
  };
}
