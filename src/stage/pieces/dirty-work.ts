// Burnt orange fur grown around the photo. It moves in the draught and parts under the pointer.
import * as THREE from 'three';
import type { Piece } from '../index';
import { chrome, many, sun, tube, TAU } from '../kit';

const piece: Piece = ({ scene, photo: p, lite }) => {
  sun(scene, 3, 6, 8, 2.5, '#ffe0bf');
  const hw = p.w / 2 - .02, hh = p.h / 2 - .02, rc = .5, per = 4 * (hw + hh) - (8 - TAU) * rc;
  const loop = (u: number, o: THREE.Vector3) => { // rounded rectangle, by length
    let d = (u % 1) * per; const sides = [[2 * (hh - rc), 0], [2 * (hw - rc), 1], [2 * (hh - rc), 2], [2 * (hw - rc), 3]], arc = rc * Math.PI / 2, corner = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (const [len, i] of sides) {
      if (d < len) { const k = d - len / 2; o.set(...([[hw, k], [-k, hh], [-hw, -k], [k, -hh]][i] as [number, number]), 0); break; } d -= len;
      if (d < arc) { const a = i * Math.PI / 2 + d / rc; o.set(corner[i][0] * (hw - rc) + Math.cos(a) * rc, corner[i][1] * (hh - rc) + Math.sin(a) * rc, 0); break; } d -= arc;
    }
    o.x += p.x; o.y += p.y; o.z = .12;
  };
  const core = tube(lite ? 120 : 220, 12); core.write(loop, () => .2);
  const N = lite ? 16 : 34, fur = new THREE.InstancedMesh(core.geo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { t: { value: 0 }, hand: { value: new THREE.Vector3(99, 0, 0) }, puff: { value: 0 }, n: { value: N } },
    vertexShader: `uniform float t,puff,n; uniform vec3 hand; varying vec2 vUv; varying float vH; varying vec3 vN;
      void main(){ vH=float(gl_InstanceID)/n; vUv=uv; vec3 q=position; float len=(.62+.16*sin(uv.x*47.)+.12*sin(uv.x*91.+uv.y*9.))*(1.+puff);
        vec3 comb=vec3(sin(q.y*1.7+t*1.1)*.16,-.3+sin(q.x*1.3+t*.9)*.12,.12); vec2 d=q.xy-hand.xy; comb.xy+=normalize(d+.001)*exp(-dot(d,d)*.9)*(.55+hand.z*1.4);
        q+=normal*len*vH+comb*len*vH*vH*1.5; vN=normalize(normal+comb*vH); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
    fragmentShader: `varying vec2 vUv; varying float vH; varying vec3 vN;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){ vec2 g=vUv*vec2(1250.,58.); vec2 c=floor(g),f=fract(g)-.5; float r=h(c); if(length(f)>(.62)*(1.-vH/max(r,.05))&&vH>.02||r<vH) discard;
        float tuft=.5+.5*sin(vUv.x*130.+sin(vUv.y*12.)*2.); vec3 col=mix(vec3(.10,.025,.008),mix(vec3(.80,.27,.05),vec3(1.,.66,.34),tuft*.55+r*.3),pow(vH,.75)); float l=.55+.6*max(0.,dot(normalize(vN),normalize(vec3(.3,.7,.6)))); gl_FragColor=vec4(pow(col*l,vec3(1./2.2)),1.); }`,
  }), N);
  for (let i = 0; i < N; i++) fur.setMatrixAt(i, new THREE.Matrix4()); fur.frustumCulled = false; scene.add(fur);
  // Studs along the inner edge, half buried
  const studs = many(scene, new THREE.ConeGeometry(.1, .2, 4), chrome('#f1e3d2', .15), 28), q = new THREE.Vector3(), u = (fur.material as THREE.ShaderMaterial).uniforms;
  studs.each((o, i) => { loop(i / 28, q); o.position.set(p.x + (q.x - p.x) * .87, p.y + (q.y - p.y) * .905, .16); o.rotation.set(Math.PI / 2, Math.PI / 4, 0); });
  return ({ t, scroll, x, y, speed }) => { u.t.value = t; u.hand.value.set(x, y, speed); u.puff.value = scroll * 1.5 + Math.max(0, 1 - t) * -.7; };
};
export default piece;
