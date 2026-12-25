// Seven chrome ellipses turning loose behind the photo on a lit white platform. Scrolling locks them into the album emblem.
import * as THREE from 'three';
import type { Piece } from '../index';
import { chrome, glow, group, halo, lerp, mesh, smoothstep, sun, tube, TAU } from '../kit';

const piece: Piece = ({ scene, photo: p, colors, view, lite }) => {
  sun(scene, 2, 8, 6, 2); const under = new THREE.PointLight('#fff', 160, 14); under.position.set(p.x, p.y - p.h / 2 + .4, 2.5); scene.add(under);
  const floor = p.y - p.h / 2 - .12, pad = group(scene, [p.x, floor, -.4]), R = Math.min(view.w * .4, 5.6);
  mesh(pad, new THREE.CylinderGeometry(R, R, .16, 90), chrome('#cfd6d6', .3)); mesh(pad, new THREE.CylinderGeometry(R * .985, R * .985, .02, 90), glow('#f4fff9', 1.25), [0, .09, 0]); mesh(pad, new THREE.CylinderGeometry(R * 1.12, R * 1.2, .1, 90), chrome('#5b6464', .35), [0, -.14, 0]);
  pad.rotation.x = .06; const haze = halo('#dffcf0', R * 3, .42); haze.position.set(p.x, floor, -1.5); haze.scale.y = 5; scene.add(haze);
  const emblem = group(scene, [p.x, p.y + .15, 0]), A = Math.max(p.w * .62 + 1, 3.5), t0 = tube(lite ? 90 : 160, 10); t0.write((u, o) => { const a = u * TAU; o.set(Math.cos(a) * A, Math.sin(a) * A * .42, 0); }, u => .045 + .03 * Math.abs(Math.sin(u * TAU)));
  const metal = chrome('#f2f7f5', .05), rings = Array.from({ length: 7 }, (_, i) => { const g = group(emblem); mesh(g, t0.geo, metal); return { g, a: i / 7 * Math.PI, k: i * 1.7 }; });
  const bead = glow(colors.b, 2), runners = rings.map(q => { const m = mesh(q.g, new THREE.SphereGeometry(.1, 14, 10), bead); m.add(halo(colors.b, 1, .8)); return m; });
  return ({ t, scroll, x, y }) => {
    const lock = smoothstep(scroll, .02, .55), loose = 1 - lock;
    rings.forEach(({ g, a, k }, i) => { g.rotation.set((Math.sin(t * .31 + k) * .5) * loose, (Math.cos(t * .27 + k * 1.3) * .6) * loose, a + t * .06); const u = t * (.5 + i * .06) + k; runners[i].position.set(Math.cos(u) * A, Math.sin(u) * A * .42, 0); });
    emblem.rotation.set(-y * .015, x * .012, 0); emblem.scale.setScalar(lerp(1.15, 1.3, lock) * (1 - Math.exp(-t * 2))); emblem.position.z = -.4 - 2.6 * loose; // far enough back that no ring swings in front of the photo
    haze.material.opacity = .36 + Math.sin(t * 1.4) * .06;
  };
};
export default piece;
