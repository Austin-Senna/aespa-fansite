// A walk through a lavender greenhouse: scrolling moves the camera forward under the arches.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, gloss, group, horn, lerp, many, mesh, rng, sun, tube, halo } from '../kit';

const piece: Piece = ({ scene, view, lite }) => {
  sun(scene, 3, 9, 4, 3, '#fff4fb'); sun(scene, -6, 2, 5, 1.6, '#cdb6ff');
  const house = group(scene), white = gloss('#e9defc', { roughness: .3 }), half = view.w * .44, gap = 4.2, n = lite ? 5 : 8;
  scene.fog = new THREE.Fog('#d9c8f3', 13, 46);
  const outline = (u: number, o: THREE.Vector3) => { const a = u * Math.PI, c = Math.cos(a), s = Math.sin(a); o.set(-half * Math.sign(c) * Math.abs(c) ** .62, -5.4 + s ** .72 * 10.1, 0); };
  const arch = tube(70, 8); arch.write(outline, () => .13); const slim = tube(70, 6); slim.write((u, o) => { outline(u, o); o.x *= .95; o.y = -5.4 + (o.y + 5.4) * .95; }, () => .05);
  for (let i = 0; i < n; i++) { const g = group(house, [0, 0, 1.4 - i * gap]); mesh(g, arch.geo, white); mesh(g, slim.geo, white); }
  const o = V(); for (let i = 1; i < 10; i++) { outline(i / 10, o); mesh(house, new THREE.CylinderGeometry(.04, .04, n * gap, 6), white, [o.x, o.y, 1.4 - (n - 1) * gap / 2], [Math.PI / 2, 0, 0]); }
  // Ferns down both sides
  const r = rng(21), leaf = horn([V(), V(0, .5, .12), V(0, 1, -.1)], .1, .004, 8, 4); leaf.scale(1, 1, .3);
  const greens = many(house, leaf, new THREE.MeshStandardMaterial({ color: '#8f86d8', roughness: .6, side: THREE.DoubleSide }), lite ? 160 : 520), L = Array.from({ length: 520 }, (_, i) => { const plant = Math.floor(i / 13), rp = rng(plant * 37 + 5); rp(); const side = plant % 2 ? 1 : -1; return { x: side * (half - .2 - rp() * 1.6), z: 2 - rp() * n * gap * .8, a: (i % 13) / 13 * TAU, s: .9 + rp() * 1.4, k: r() * 9 }; });
  // Beads hung on threads, and loose ones in the air
  const bead = new THREE.MeshPhysicalMaterial({ color: '#fff', metalness: .1, roughness: .04, iridescence: 1, iridescenceIOR: 2, clearcoat: 1, flatShading: true, envMapIntensity: 2 });
  const N = lite ? 70 : 200, beads = many(house, new THREE.OctahedronGeometry(.1, 0), bead, N), B = Array.from({ length: N }, (_, i) => { const st = Math.floor(i / 10), rs = rng(st * 91 + 3); rs(); return { x: (rs() - .5) * half * 1.9, z: 1.5 - rs() * 12, y: 4.9 - (i % 10) * .34 * (.6 + rs() * .5), k: st, s: i % 10 === 9 ? 2.2 : .7 + r() * .7 }; });
  const flare = halo('#ffd6f4', 9, .5); flare.position.set(view.w * .28, 4, -6); scene.add(flare);
  return ({ t, scroll, x, y }) => {
    house.position.z = lerp(0, 13, scroll) + Math.sin(t * .2) * .3; house.rotation.set(y * -.006, x * .008, 0);
    greens.each((q, i) => { const l = L[i]; q.position.set(l.x, -5.5, l.z); q.rotation.set(0, 0, 0); q.rotateY(l.a); q.rotateX(.75 + Math.sin(t * .8 + l.k) * .06); q.scale.set(l.s, l.s * 1.9, l.s); });
    beads.each((q, i) => { const b = B[i], sway = Math.sin(t * .7 + b.k) * .05 * (5 - b.y); q.position.set(b.x + sway, b.y, b.z); q.rotation.set(t * .5 + i, t * .7 + i, 0); q.scale.setScalar(b.s); });
    flare.material.opacity = .4 + Math.sin(t * .5) * .12;
  };
};
export default piece;
