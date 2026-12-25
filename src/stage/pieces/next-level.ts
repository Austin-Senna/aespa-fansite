// The gold ring from the jacket as a portal into KWANGYA. It turns to the pointer; scrolling flies through it.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, chrome, group, mesh } from '../kit';
import { dots, instanced, lit, onPage, place, rnd } from '../page';

const VERT = 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FRAG = `uniform float t; varying vec2 v; void main(){ float r=length(v)*2., a=atan(v.y,v.x);
  float s=.5+.5*sin(a*3.+r*11.-t*2.4)*sin(a*5.-r*7.+t*1.3);
  vec3 c=mix(vec3(.45,.1,.55),vec3(1.,.55,.3),s)+vec3(.8,.7,.4)*pow(r,6.);
  gl_FragColor=vec4(c,(.45+.5*s*r)*smoothstep(1.,.93,r)); }`;

export const behind = true;
const piece: Piece = stage => {
  const { slot, open, aim } = onPage(stage), { lite } = stage, g = group(slot), gold = chrome('#e9b449', .16), to = V();
  const rings = [[.95, .09], [.76, .022], [1.16, .014]].map(([r, tube]) => mesh(g, new THREE.TorusGeometry(r, tube, 20, 120), gold));
  mesh(g, new THREE.TorusGeometry(.86, .012, 8, 120), lit('#fff1b8'));
  const veil = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG }); mesh(g, new THREE.CircleGeometry(.84, 64), veil);
  const S = lite ? 40 : 110, shards = instanced(g, new THREE.OctahedronGeometry(1), gold, S), dust = dots(g, lite ? 200 : 500, '#ffd98a', 4, true);
  // The open area is wider than tall: the shards spread sideways and stay clear of the title above and the text below.
  const wide = Math.min(1.5, Math.max(1, open.w / open.h));
  return f => {
    const { t, scroll } = f; aim(f, slot, to); veil.uniforms.t.value = t;
    g.rotation.set(-to.y * .15, to.x * .2, 0); g.scale.setScalar(.83 + scroll * scroll * 5);
    rings.forEach((r, i) => r.rotation.set(Math.sin(t * .6 + i * 2) * .08 * i, Math.cos(t * .5 + i) * .1 * i, 0));
    for (let i = 0; i < S; i++) { const a = rnd(i) * TAU + t * (.12 + rnd(i, 1) * .25), r = 1.25 + rnd(i, 2) * .5; place(shards, i, Math.cos(a) * r * wide, Math.sin(a) * r * .66, (rnd(i, 3) - .5) * .8 - .5, .012 + rnd(i, 4) * .03, .03 + rnd(i, 5) * .09, .012, t + i, t * .7, a); }
    shards.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < dust.n; i++) { const s = (rnd(i) + t * (.08 + rnd(i, 1) * .1)) % 1, a = rnd(i, 2) * TAU + s * 4, r = .1 + (1 - s) * 1.1; dust.set(i, Math.cos(a) * r, Math.sin(a) * r, .1); }
    dust.flush();
  };
};
export default piece;
