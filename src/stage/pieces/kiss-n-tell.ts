// A red salon chair and a pink hair dryer that follows the pointer and blows hearts. Scrolling spins the chair.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece } from '../index';
import { V, chrome, fit, gloss, group, heart, horn, lerp, many, mesh, rng, sun, smoothstep } from '../kit';

const piece: Piece = ({ scene, room, view, lite }) => {
  sun(scene, 4, 8, 8, 3, '#fff3f6'); scene.add(new THREE.HemisphereLight('#fff', '#ffb7d5', 1));
  const S = Math.min(1.45, fit(room, 5.4, 3.5)), root = group(scene, [room.x, room.y, 0], S), red = gloss('#d3122e', { roughness: .28 }), c = chrome('#fff', .06), pink = gloss('#ff8fc0', { roughness: .2 });
  const base = group(root, [1.35, -2.05, 0]), chair = group(base, [0, 1.15, 0]), box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 6, r);
  mesh(base, new THREE.CylinderGeometry(.95, 1.02, .1, 60), c); mesh(base, new THREE.CylinderGeometry(.13, .2, 1.1, 24), c, [0, .55, 0]);
  mesh(chair, box(1.75, .42, 1.6, .19), red); mesh(chair, box(1.72, 1.75, .4, .19), red, [0, 1.05, -.72], [-.13, 0, 0]); mesh(chair, box(1, .42, .34, .16), red, [0, 2.15, -.88], [-.13, 0, 0]);
  for (let i = 0; i < 6; i++) mesh(chair, new THREE.SphereGeometry(.05, 12, 8), c, [(i % 3 - 1) * .48, .82 + Math.floor(i / 3) * .55, -.49 - Math.floor(i / 3) * .07]);
  for (const s of [-1, 1]) { mesh(chair, horn([V(s * .9, 0, -.5), V(s * 1.05, .55, -.45), V(s * 1.05, .62, .5), V(s * .95, .1, .72)], .05, .05, 24, 10), c); mesh(chair, box(.24, .16, 1.05, .07), red, [s * 1.05, .68, .02]); }
  mesh(chair, box(.95, .07, .42, .03), c, [0, -.75, 1.05], [.25, 0, 0]); mesh(chair, new THREE.CylinderGeometry(.04, .04, .85, 10), c, [0, -.42, .85], [.35, 0, 0]);
  const dryer = group(root, [-2, .4, .6]); mesh(dryer, new THREE.LatheGeometry([[0, -.75], [.36, -.72], [.5, -.45], [.52, -.1], [.42, .3], [.3, .7], [.28, 1.05], [.33, 1.1], [.33, 1.4], [.25, 1.4]].map(q => new THREE.Vector2(...q)), 44).rotateZ(-Math.PI / 2), pink); mesh(dryer, new THREE.TorusGeometry(.37, .04, 12, 40), c, [-.72, 0, 0], [0, Math.PI / 2, 0]); mesh(dryer, new THREE.TorusGeometry(.32, .035, 12, 40), c, [1.08, 0, 0], [0, Math.PI / 2, 0]);
  mesh(dryer, box(.34, 1.25, .3, .13), pink, [-.18, -.95, 0], [0, 0, -.16]); mesh(dryer, box(.08, .3, .14, .03), c, [.0, -.72, 0], [0, 0, -.16]); const cord = mesh(root, horn([V(-2.3, -1.2, .5), V(-2.6, -2, .4), V(-3.4, -2.2, 0), V(-6, -2.9, -1)], .05, .05, 30, 8), pink); cord.visible = !lite;
  const n = lite ? 26 : 64, hearts = many(scene, heart(.16, .04, .05), gloss('#ff3d6e', { roughness: .15 }), n), r = rng(12), H = Array.from({ length: n }, () => ({ k: r(), a: r() * 2 - 1, b: r() * 2 - 1, s: .55 + r() * 1.1, c: r() })), pal = ['#ff2f55', '#ff9ccb', '#ffffff'].map(q => new THREE.Color(q));
  H.forEach((h, i) => hearts.mesh.setColorAt(i, pal[Math.floor(h.c * 3)])); (hearts.mesh.material as THREE.MeshPhysicalMaterial).color.set('#fff');
  const dir = V(), from = V(), aim = { a: 0 };
  return ({ t, scroll, x, y, speed }) => {
    const turn = smoothstep(scroll, 0, .9) * Math.PI * 4, inn = 1 - Math.exp(-t * 1.8);
    chair.rotation.y = -.55 + Math.sin(t * .4) * .3 + turn + (1 - inn) * 9; chair.position.y = 1.15 + Math.sin(t * .8) * .03 + scroll * .5; base.scale.setScalar(inn);
    const wx = room.x - 2 * S, wy = room.y + .4 * S, want = Math.max(-.6, Math.min(.8, x || y ? Math.atan2(y - wy, Math.max(1, x - wx)) : .12)); aim.a = lerp(aim.a, want, .07);
    dryer.rotation.set(0, -.25, aim.a + Math.sin(t * 40) * .006); dryer.position.y = .4 + Math.sin(t * 1.1) * .08; dir.set(Math.cos(aim.a), Math.sin(aim.a), 0); from.set(wx, wy, .6 * S).addScaledVector(dir, 1.4 * S);
    hearts.each((o, i) => { const h = H[i], k = (t * (.16 + speed * .02) + h.k) % 1, d = k * view.w * .62, w = .15 + k * 1.7; o.position.set(from.x + dir.x * d - dir.y * h.a * w, from.y + dir.y * d + dir.x * h.a * w + Math.sin(t * 2 + h.k * 9) * .12 * k + k * k * 1.2, .5 + h.b * w * .6); o.rotation.set(Math.sin(t + h.k * 20) * .5, t * 1.5 + h.k * 30, h.a * .6); o.scale.setScalar(h.s * Math.min(1, k * 8) * (1 - k ** 5) * inn + .0001); });
  };
};
export default piece;
