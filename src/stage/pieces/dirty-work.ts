// A burnt-orange fur collar with a gold chain. The pointer combs the fur and swings the chain; scrolling rolls the collar.
import * as THREE from 'three';
import type { Piece } from '../index';
import { V, chrome, group, mesh } from '../kit';
import { instanced, onPage, place, wet } from '../page';

const VERT = `attribute float shell; uniform float t; uniform vec3 brush; uniform float force;
  varying float vShell; varying vec2 vUv; varying float vLight;
  void main(){ vShell=shell; vUv=uv;
    vec3 p=position+normal*shell*.24;
    float near=exp(-dot(p.xy-brush.xy,p.xy-brush.xy)*14.);
    vec2 away=normalize(p.xy-brush.xy+vec2(1e-4));
    p.xy+=away*near*force*shell*.3;
    p.y-=shell*shell*.11;
    p.xy+=vec2(sin(t*2.+position.y*7.),cos(t*1.7+position.x*6.))*.018*shell*shell;
    vLight=.55+.45*max(0.,dot(normalize(normalMatrix*normal),normalize(vec3(.4,.7,.6))));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const FRAG = `varying float vShell; varying vec2 vUv; varying float vLight;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  void main(){ vec2 cell=vUv*vec2(520.,150.); vec2 id=floor(cell); float len=hash(id);
    if(vShell>0. && (len<vShell || length(fract(cell)-.5)>.62*(1.-vShell*.7))) discard;
    vec3 c=mix(vec3(.16,.04,.01),vec3(.93,.36,.07),pow(vShell,.7));
    c=mix(c,vec3(1.,.82,.55),smoothstep(.55,1.,vShell)*step(.8,hash(id+7.)));
    gl_FragColor=vec4(c*vLight,1.); }`;

export const behind = true;
const piece: Piece = stage => {
  const { slot, open, column, side, unit, aim } = onPage(stage), { lite } = stage, S = lite ? 14 : 26, all = group(slot, [0, -.02, 0], .84), to = V(); // fur and tag together stand 2.4 units tall
  if (column) { slot.position.x -= side * open.w / 2; slot.scale.setScalar(unit * 2.4); } // half of it shows from behind the photo's edge
  // The fur is one torus drawn S times, each copy pushed further out and with fewer hairs left on it.
  const base = new THREE.TorusGeometry(.72, .2, 24, 120), geo = new THREE.InstancedBufferGeometry().copy(base as unknown as THREE.InstancedBufferGeometry); base.dispose();
  geo.instanceCount = S; geo.setAttribute('shell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: S }, (_, i) => i / (S - 1)), 1));
  const uniforms = { t: { value: 0 }, brush: { value: V(9, 9, 0) }, force: { value: 0 } }, collar = group(all);
  mesh(collar, geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG })).frustumCulled = false; mesh(collar, new THREE.TorusGeometry(.72, .17, 24, 120), wet('#2a1006', { roughness: .5 }));
  const L = 58, links = instanced(all, new THREE.TorusGeometry(.055, .017, 8, 18), chrome('#e8b45a', .18), L), tag = group(all);
  mesh(tag, new THREE.CylinderGeometry(.16, .16, .04, 6), chrome('#e8b45a', .12), [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(tag, new THREE.TorusGeometry(.09, .016, 8, 6), chrome('#8a5a20', .3), [0, 0, .03]);
  let force = 0, swing = 0, vel = 0;
  return f => {
    const { t, dt, scroll, speed } = f; aim(f, all, to);
    force = Math.max(force * .93, Math.min(1.2, .35 + speed * 2)); uniforms.t.value = t; uniforms.force.value = force; uniforms.brush.value.set(to.x, to.y, 0);
    collar.rotation.set(-.12 + scroll * 1.1, Math.sin(t * .4) * .18, t * .05 + scroll * 2);
    vel += (-swing * 9 - to.x * .9) * dt; vel *= .97; swing += vel * dt;
    for (let i = 0; i < L; i++) { const s = i / (L - 1) * 2 - 1, sag = 1 - s * s; place(links, i, s * 1.02 + swing * sag * .5, .25 - sag * 1.02, .3 + sag * .12, 1, 1, 1, i % 2 ? Math.PI / 2 : 0, 0, s * -1.1); }
    links.instanceMatrix.needsUpdate = true; tag.position.set(swing * .5, -.96, .45); tag.rotation.set(0, Math.sin(t * 1.4) * .5 + swing, swing * .6);
  };
};
export default piece;
