// Liquid chrome bubbles that merge and part in a pale blue studio, and gather under the pointer.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import type { Piece } from '../index';
import { chrome, many, rng, sun, TAU, lerp } from '../kit';

const piece: Piece = ({ scene, view, photo, lite }) => {
  sun(scene, 4, 8, 6, 2);
  const metal = chrome('#dfe6ff', .03), side = 9.6, cx = photo.x + photo.w / 2 + Math.max(1.6, (view.w / 2 - photo.x - photo.w / 2) * .42);
  const blob = new MarchingCubes(lite ? 34 : 60, metal, false, false, lite ? 14000 : 40000); blob.position.set(cx, .2, lite ? -4.4 : -1.2); blob.scale.setScalar(side / 2); blob.isolation = 70; blob.frustumCulled = false; scene.add(blob);
  const r = rng(6), B = Array.from({ length: 11 }, () => ({ a: r() * TAU, b: r() * TAU, s: .5 + r() * .7, k: .25 + r() * .6 }));
  const n = lite ? 26 : 60, drops = many(scene, new THREE.SphereGeometry(1, 28, 20), metal, n), D = Array.from({ length: n }, (_, i) => ({ x: (r() - .5) * view.w * 1.05, y: r() * 12, z: i % 6 || lite ? -3 + r() * 2 : .8 + r(), s: (i % 7 ? .06 + r() * .16 : .3 + r() * .22), k: r() * TAU }));
  let px = .5, py = .5;
  return ({ t, scroll, x, y, speed }) => {
    px = lerp(px, (x - cx) / side + .5, .08); py = lerp(py, y / side + .5, .08);
    blob.reset(); const spread = .27 + scroll * .16;
    for (const b of B) blob.addBall(.5 + Math.sin(t * .23 * b.s + b.a) * spread, .56 + Math.sin(t * .31 * b.s + b.b) * spread * .8, .5 + Math.cos(t * .27 * b.s + b.a) * .11, b.k, 11);
    if (px > .06 && px < .94 && py > .06 && py < .94) blob.addBall(px, py, .55, .5 + speed * .5, 11);
    blob.update(); 
    drops.each((o, i) => { const d = D[i], w = 1 + Math.sin(t * 2 + d.k) * .06; o.position.set(d.x + Math.sin(t * .4 + d.k) * .3, ((d.y + t * (.12 + d.s * .5) + scroll * 5) % 12) - 6, d.z); o.scale.set(d.s * w, d.s / w, d.s); });
  };
};
export default piece;
