// A chrome motorcycle held in front of a burning gold ring. Scrolling opens the throttle: it rides out at the reader.
import * as THREE from 'three';
import type { Piece } from '../index';
import { V, chrome, fit, glow, gloss, group, halo, horn, lerp, many, mesh, rng, smoothstep, sun, TAU } from '../kit';

const piece: Piece = ({ scene, room, colors, lite }) => {
  sun(scene, -3, 6, 6, 3, '#ffd9a0'); sun(scene, 5, 2, -4, 5, '#c77bff');
  const S = Math.min(1.5, fit(room, 6.4, 4.4)), root = group(scene, [room.x, room.y, 0], S);
  const ring = group(root, [.2, .35, -1.6]); mesh(ring, new THREE.TorusGeometry(2.35, .085, 20, 120), glow(colors.glow, 2.2)); mesh(ring, new THREE.TorusGeometry(2.6, .03, 10, 120), glow('#ff8a2a', 1.6));
  const h = halo('#ffb23d', 7.4, .5); h.position.z = -.4; ring.add(h);
  const bike = group(root, [0, -1.1, 0]), c = chrome('#dfe4ee', .08), dark = chrome('#33363f', .3), rubber = new THREE.MeshStandardMaterial({ color: '#0c0c10', roughness: .7 }), paint = gloss('#5a24a8', { metalness: .7, iridescence: 1, iridescenceIOR: 1.8 });
  const wheels = [-1.5, 1.5].map(x => { const w = group(bike, [x, 0, 0]); mesh(w, new THREE.TorusGeometry(.62, .19, 18, 60), rubber); mesh(w, new THREE.TorusGeometry(.47, .05, 12, 50), c); mesh(w, new THREE.CylinderGeometry(.13, .13, .34, 20), c, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(w, new THREE.CylinderGeometry(.018, .018, .45, 6), c, [Math.cos(a) * .26, Math.sin(a) * .26, 0], [0, 0, a - Math.PI / 2]); } return w; });
  const part = (pts: [number, number, number][], r0: number, r1: number, m: THREE.Material) => mesh(bike, horn(pts.map(q => V(...q)), r0, r1, 20, 12), m);
  part([[-.95, .75, 0], [-.35, 1.05, 0], [.35, 1.05, 0], [.85, .72, 0]], .2, .3, paint).scale.z = 1.15; // tank
  part([[-2, 1.12, 0], [-1.5, .9, 0], [-.9, .78, 0], [-.4, .86, 0]], .05, .21, new THREE.MeshStandardMaterial({ color: '#15121c', roughness: .5 })); // seat
  for (const z of [-.24, .24]) { part([[1.5, 0, z], [1.2, .7, z], [.95, 1.25, z]], .055, .055, c); part([[-1.5, 0, z], [-.8, .25, z], [-.2, .3, z]], .07, .07, dark); part([[.45, -.05, z], [-.2, -.3, z * 1.5], [-1.2, -.22, z * 1.7], [-2.3, .1, z * 1.8]], .07, .13, c); part([[.95, 1.25, z * .4], [.85, 1.42, z * 1.6], [.62, 1.38, z * 2.6]], .035, .035, c); }
  mesh(bike, new THREE.SphereGeometry(.42, 24, 16), dark, [.1, .28, 0]).scale.set(1.2, .95, .8);
  for (let i = 0; i < 6; i++) mesh(bike, new THREE.CylinderGeometry(.27, .27, .045, 24), c, [.22 + i * .035, .5 + i * .07, 0], [0, 0, -.45]);
  part([[.6, .98, 0], [1.1, 1.15, 0], [1.55, .78, 0]], .3, .12, paint); part([[.95, .68, 0], [1.5, .86, 0], [2.05, .52, 0]], .05, .13, paint);
  mesh(bike, new THREE.SphereGeometry(.17, 20, 14), glow('#fff4d0', 3), [1.5, .98, 0]); const beam = halo('#ffe9b0', 2, .9); beam.position.set(1.6, .98, .1); bike.add(beam);
  const r = rng(3), dust = many(root, new THREE.BoxGeometry(1, .012, .012), glow(colors.glow, 1.3), lite ? 24 : 70), d = Array.from({ length: 70 }, () => [r(), r() * 3.8 - 1.7, r() * 3 - 2, .5 + r()]);
  let spin = 0;
  return ({ t, dt, scroll, x, y, speed }) => {
    const go = smoothstep(scroll, .05, .75), arrive = 1 - Math.exp(-t * 2.2), v = 3 + go * 22 + speed * 8; spin -= dt * v; wheels.forEach(w => { w.rotation.z = spin; });
    bike.position.set(lerp(-7, 0, arrive) + go * 1.5, -1.1 + Math.sin(t * 17) * .008 * (1 + go * 3), go * 7); bike.rotation.set(0, -.42 + x * .03 - go * .75, go * .22 + (1 - arrive) * .25); 
    ring.rotation.set(y * .02, x * .02, t * .1); ring.scale.setScalar(1 + Math.sin(t * 2.4) * .012 + go * .5); h.material.opacity = .42 + Math.sin(t * 5) * .05 + go * .3;
    dust.each((o, i) => { const s = d[i]; o.position.set(5 - ((s[0] * 10 + t * s[3] * v * .5) % 10), s[1], s[2]); o.scale.set(.15 + v * .035, 1, 1); });
  };
};
export default piece;
