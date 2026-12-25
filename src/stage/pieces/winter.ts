// Winter, Armamenter: ice blades that fly in and lock into a star, turn in steps, and fan out on scroll.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, fit, group, mesh, rng, shape, smoothstep, sun, lerp } from '../kit';
const piece: Piece = ({ scene, room, lite }) => {
  sun(scene, 4, 8, 8, 3); sun(scene, -6, -2, 6, 2, '#7fbfff'); const S = Math.min(1.5, fit(room, 4.6, 4)), star = group(scene, [room.x, room.y, 0], S), r = rng(7);
  const ice = new THREE.MeshPhysicalMaterial({ color: '#3f8fe0', metalness: .85, roughness: .08, clearcoat: 1, iridescence: .6, flatShading: true }), n = lite ? 12 : 16;
  const blades = Array.from({ length: n }, (_, i) => { const big = i % 4 === 0, l = big ? 2.1 : i % 2 ? .95 : 1.45, w = big ? .24 : .16, g = group(star); const m = mesh(g, shape(s => { s.moveTo(-w * .4, .2); s.lineTo(-w, .55); s.lineTo(-w * .3, l * .85); s.lineTo(0, l); s.lineTo(w * .3, l * .85); s.lineTo(w, .55); s.lineTo(w * .4, .2); }, .05, .08, 1), ice); g.rotation.z = i / n * TAU; return { m, from: 5 + r() * 5, k: r() * .7, i }; });
  mesh(star, new THREE.OctahedronGeometry(.42, 0), ice).name = 'core'; const core = star.getObjectByName('core')!;
  return ({ t, scroll, x, y }) => { const step = Math.floor(t / 1.6), k = smoothstep((t / 1.6) % 1, 0, .16), turn = (step + k) * TAU / 16, snap = Math.exp(-((t / 1.6) % 1) * 14);
    star.rotation.set(-y * .05, x * .05, -turn); core.rotation.set(t * .7, t * .9, 0);
    for (const b of blades) { const lock = smoothstep(t * 1.5 - b.k, 0, .55); b.m.position.y = lerp(b.from, 0, lock) + snap * .12 * (b.i % 2 ? 1 : -.4) + scroll * (b.i % 2 ? 2.4 : 1.1); b.m.rotation.y = (1 - lock) * 7 + scroll * 5; } };
};
export default piece;
