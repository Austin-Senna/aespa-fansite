// A yellow car nose-down in the page, and slime running off the top bar and the photo. Scrolling lets more of it go.
import * as THREE from 'three';
import type { Piece } from '../index';
import { chrome, glow, gloss, group, many, mesh, rng, shape, smoothstep, sun } from '../kit';

const piece: Piece = ({ scene, view, photo: p, room, colors, lite }) => {
  sun(scene, -4, 9, 9, 3.4); scene.add(new THREE.HemisphereLight('#cfe8ff', '#fff3a0', 1.1));
  const gapX = (view.w / 2 - p.w / 2 + p.x), S = lite ? .5 : Math.min(1.12, gapX / 5.6), cx = lite ? room.x : -view.w / 2 + gapX * .5, cy = lite ? room.y : -1.5, car = group(scene, [cx, cy, -1], S), tilt = group(car);
  const yellow = gloss('#ffd80f', { roughness: .2 }), glass = gloss('#14304a', { roughness: .05, metalness: .5 }), rubber = new THREE.MeshStandardMaterial({ color: '#111', roughness: .8 }), c = chrome('#eee', .12);
  mesh(tilt, shape(s => { s.moveTo(-2.3, .1); s.lineTo(-2.35, .75); s.quadraticCurveTo(-2.3, 1, -1.9, 1.02); s.lineTo(-1.35, 1.08); s.quadraticCurveTo(-.9, 1.8, -.4, 1.82); s.lineTo(.45, 1.8); s.quadraticCurveTo(.85, 1.75, 1.2, 1.08); s.quadraticCurveTo(2.1, 1, 2.35, .78); s.lineTo(2.4, .1); s.absarc(1.45, .1, .52, 0, Math.PI, false); s.lineTo(-.93, .1); s.absarc(-1.45, .1, .52, 0, Math.PI, false); }, 1.5, .16, 5), yellow);
  for (const z of [-.93, .93]) for (const [a, b] of [[-1.05, -.12], [.02, .92]]) mesh(tilt, shape(s => { const l = a < -.5 ? .42 : 0, r = a < -.5 ? 0 : .42; s.moveTo(a, 1.14); s.lineTo(a + l, 1.66); s.lineTo(b - r, 1.66); s.lineTo(b, 1.14); }, .02, .015, 1), glass, [0, 0, z]);
  mesh(tilt, new THREE.PlaneGeometry(.95, 1.35), glass, [1.09, 1.44, 0], [0, Math.PI / 2, 0]).rotateX(-.55);
  for (const x of [-1.45, 1.45]) for (const z of [-.72, .72]) { const w = group(tilt, [x, .08, z]); w.name = 'wheel'; mesh(w, new THREE.CylinderGeometry(.44, .44, .3, 32), rubber, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(w, new THREE.CylinderGeometry(.24, .24, .33, 24), c, [0, 0, 0], [Math.PI / 2, 0, 0]); }
  const lamps = [-.55, .55].map(z => { mesh(tilt, new THREE.CylinderGeometry(.2, .2, .1, 24), c, [2.46, .68, z], [0, 0, Math.PI / 2]); return mesh(tilt, new THREE.SphereGeometry(.16, 20, 14), glow('#fffbe0', 1.6), [2.5, .68, z]); });
  mesh(tilt, new THREE.CapsuleGeometry(.09, 1.7, 6, 14), c, [2.55, .22, 0], [Math.PI / 2, 0, 0]); mesh(tilt, new THREE.CapsuleGeometry(.09, 1.7, 6, 14), c, [-2.5, .22, 0], [Math.PI / 2, 0, 0]);
  const r = rng(9), puffs = many(scene, new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: .8 }), lite ? 8 : 16), P = Array.from({ length: 16 }, () => [r(), r(), r()]);

  // Slime: one distance field of drips, shaded as if it had depth.
  const slime = (w: number, h: number, x: number, top: number, z: number, count: number, u0: number) => {
    const u = { t: { value: 0 }, run: { value: 0 }, size: { value: new THREE.Vector2(w, h) }, n: { value: count }, s0: { value: u0 }, body: { value: new THREE.Color(colors.glow) } };
    mesh(scene, new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v; uniform vec2 size; uniform float t,run,n,s0; uniform vec3 body;
        float h(float x){return fract(sin(x*91.7+s0)*4371.3);} float smin(float a,float b,float k){float d=max(k-abs(a-b),0.)/k;return min(a,b)-d*d*k*.25;}
        float field(vec2 p){ float y=-p.y; float d=y-(.2+.07*sin(p.x*2.3+s0)); float w=size.x/n; float c=floor(p.x/w);
          for(float i=-1.;i<=1.;i++){ float k=c+i,a=h(k),b=h(k+17.); float x=(k+.5+(b-.5)*.5)*w; float cyc=fract(t*(.05+.04*b)+a); float len=(.25+a*a*1.5)*(1.+run*2.4)*(.72+.28*sin(t*(.5+a)+b*6.)); float r=.075+.1*b;
            vec2 q=vec2(p.x-x,y); float s=length(vec2(q.x,q.y-clamp(q.y,0.,len)))-mix(r*.72,r*.5,clamp(q.y/len,0.,1.)); float bulb=length(q-vec2(0.,len))-r*1.12; d=smin(d,smin(s,bulb,.16),.24);
            float fall=len+cyc*cyc*7.; d=smin(d,length((q-vec2(0.,fall))*vec2(1.,.8))-r*.75*step(.55,a),.12); }
          return d; }
        void main(){ vec2 p=vec2(v.x*size.x,(v.y-1.)*size.y); float d=field(p); float a=smoothstep(.012,-.012,d); if(a<.01) discard;
          vec2 e=vec2(.012,0.); float k=.13; vec2 g=vec2(field(p+e.xy)-field(p-e.xy),field(p+e.yx)-field(p-e.yx))/(2.*e.x); float z=clamp(-d/k,0.,1.); vec3 N=normalize(vec3(g*(1.-z)*1.15,.35+z)); vec3 L=normalize(vec3(-.4,.7,.6));
          float spec=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),60.); float rim=pow(1.-N.z,2.); vec3 c=mix(body*.62,body,.35+.65*max(0.,dot(N,L)))+vec3(1.,1.,.7)*spec*1.1+vec3(.9,1.,.3)*rim*.18; gl_FragColor=vec4(c,a*.96); }` }), [x, top - h / 2, z]);
    return u;
  };
  const bar = slime(view.w, 7, 0, 5 - .55, 1.2, Math.round(view.w * 1.25), 3), onPhoto = slime(p.w + .3, 5, p.x, p.y + p.h / 2 + .12, .4, 7, 8), wheels = tilt.children.filter(o => o.name === 'wheel');
  return ({ t, dt, scroll, x }) => {
    const drop = smoothstep(t, .1, .55), hit = Math.exp(-Math.max(0, t - .5) * 5) * Math.sin(Math.max(0, t - .5) * 34), run = smoothstep(scroll, 0, .8);
    car.position.y = cy + (1 - drop) * 11; tilt.rotation.set(0, .55 + x * .02, 0); car.rotation.z = -.78 + hit * .12 + Math.sin(t * 1.3) * .012 - run * .25;
    wheels.forEach((w, i) => { w.rotation.z -= dt * (i < 2 ? 5 : .4); }); lamps.forEach((l, i) => { l.scale.setScalar(Math.sin(t * 13 + i) * Math.sin(t * 3.1) > -.2 ? 1 : .6); });
    puffs.each((o, i) => { const s = P[i], k = (t * .22 + s[0]) % 1; o.position.set(car.position.x + 1.35 * S + (s[1] - .5) * 1 + k * 1.1, cy - 2.1 * S + k * 4.2 * S, -.2 + s[2]); o.scale.setScalar(drop * Math.sin(k * Math.PI) * (.16 + s[1] * .26) * S + .0001); });
    for (const u of [bar, onPhoto]) { u.t.value = t; u.run.value = run + Math.max(0, 1 - t / 1.4) * -.38; } 
  };
};
export default piece;
