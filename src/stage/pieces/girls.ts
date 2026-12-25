// Black volcanic rock with a lit sword driven into it. Shards lift off and scatter from the pointer.
// On phones the rock rises behind the photo's upper edge, with the sword in the strip above it.
import * as THREE from 'three';
import type { Piece } from '../index';
import { V, chrome, glow, group, halo, many, mesh, rng, shape, shield, sun, lerp, smoothstep, TAU } from '../kit';

const piece: Piece = ({ scene, camera, view, room, photo, colors, lite }) => {
  shield(scene, camera, photo);
  sun(scene, -5, 7, 3, 3.4, '#cfd8e4'); const rim = new THREE.PointLight(colors.b, 90, 16), rim2 = new THREE.PointLight(colors.glow, 60, 14); scene.add(rim, rim2);
  const r = rng(8), rough = (seed: number) => { const g = new THREE.IcosahedronGeometry(1, 1), a = g.attributes.position, q = V(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); const n = Math.sin(q.x * 5.1 + seed) * Math.sin(q.y * 4.3 + seed * 2) * Math.sin(q.z * 4.7 - seed); q.multiplyScalar(1 + n * .42); a.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
  const stone = new THREE.MeshStandardMaterial({ color: '#23252c', roughness: .55, metalness: .25, flatShading: true });
  // The sword is fitted between the lettering above and the ground: pommel to point is 5.2 long, and its point is buried in the rock.
  const N = lite ? 72 : 150, X = room.x, S = Math.min(1.25, (room.h - .2) / (lite ? 5.2 : 5.5)), REST = room.y + room.h / 2 - .1 - 3.15 * S, foot = REST - 2.1 * S;
  const beds = [1, 2.4, 4.1].map((seed, b) => ({ m: many(scene, rough(seed), stone, N / 3), d: Array.from({ length: N / 3 }, (_, i) => { if (lite && i % 3 === 1) { const x = X + (r() - .5) * 3.4, near = Math.exp(-((x - X) ** 2) / 1.2); return { low: true, p: V(x, foot + near * .35 - .15, -1.6 - r() * 1.2), s: .28 + r() * .2 + near * .16, k: r() * TAU, o: V(), sq: .7 + r() * .5 }; } const low = i % 5 !== 0, x = (r() - .5) * view.w * 1.15, near = Math.exp(-((x - X) ** 2) / 14); return { low, p: low ? V(x, -5.2 + near * 1.1 + r() * .5, lite || Math.abs(x - photo.x) < photo.w / 2 + .9 ? -2.6 + r() * 1.2 : -2.5 + r() * 3) : V(X + (r() - .5) * 8, room.y + (r() - .5) * 5, lite ? -2 + r() : -2 + r() * 3), s: low ? .5 + r() * .9 + near * .5 : .1 + r() * .34, k: r() * TAU, o: V(), sq: .7 + r() * 1.1 }; }) , b }));
  const sword = group(scene, [X, REST, lite ? -1.4 : .4], S);
  mesh(sword, shape(s => { s.moveTo(-.2, 1.9); s.lineTo(.26, 2.5); s.lineTo(.26, -1.5); s.lineTo(0, -2.1); s.lineTo(-.2, -1.5); }, .05, .03, 1), glow(colors.b, 2.1)); mesh(sword, shape(s => { s.moveTo(.3, 2.2); s.lineTo(.42, 1.9); s.lineTo(.42, -1.4); s.lineTo(.3, -1.6); }, .1, .02, 1), chrome('#59616e', .3));
  const blade = halo(colors.b, 4.6, .6); blade.scale.set(2.6, 6.6, 1); sword.add(blade);
  const hilt = group(sword, [0, 2.55, 0]); mesh(hilt, new THREE.BoxGeometry(1.15, .16, .28), chrome('#6b7280', .25)); mesh(hilt, new THREE.CylinderGeometry(.09, .11, .95, 10), chrome('#1c1f26', .4), [.03, .52, 0]); mesh(hilt, new THREE.BoxGeometry(.3, .16, .3), glow(colors.glow, 1.7), [.03, 1.02, 0]);
  sword.rotation.z = .16;
  const cracks = many(scene, new THREE.BoxGeometry(1, .035, .035), glow(colors.b, 1.7), 22), C = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22 - .5) * 2.8 + Math.PI / 2 + r() * .1, d: .5 + r() * 2.4, l: .4 + r() * .9 })), q = V(), tight = lite ? .34 : 1; // on phones the light stays at the foot of the blade
  return ({ t, scroll, x, y, speed }) => {
    const burst = smoothstep(scroll, .02, .6), pulse = .75 + .25 * Math.sin(t * 3.1), land = smoothstep(t, .1, .45), shock = Math.exp(-((t - .5) ** 2) * 14);
    sword.position.y = lerp(12, REST, land) + Math.sin(t * .9) * .05; blade.material.opacity = .5 * pulse + shock * .5; rim.position.set(X, room.y - 1.6, 2.4); rim.intensity = 70 * pulse + shock * 300; rim2.position.set(X - 5 + Math.sin(t * .4) * 2, -3, 2);
    for (const { m, d } of beds) m.each((o, i) => { const s = d[i]; if (!s) return;
      q.set(s.p.x - x, s.p.y - y, 0); const near = Math.exp(-q.lengthSq() * .4) * (.5 + speed * 2); s.o.lerp(q.normalize().multiplyScalar(near), .08);
      const lift = s.low ? burst * (1.2 + 3.6 * Math.abs(Math.sin(s.k * 3))) + shock * .35 : Math.sin(t * .5 + s.k) * .16 + burst * 2;
      o.position.copy(s.p).add(s.o); o.position.y += lift; o.position.x += (s.p.x - X) * burst * .35; o.rotation.set(s.k + t * (s.low ? burst * .4 : .22), s.k * 2 + t * (s.low ? burst * .3 : .15), s.k * 3); o.scale.set(s.s, s.s * (s.low ? s.sq * 1.4 : 1.3), s.s); });
    cracks.each((o, i) => { const c = C[i], g = land * (1 + burst); o.position.set(X + Math.cos(c.a) * c.d * g * 1.7 * tight, (lite ? foot + .3 : -4.35) + (i % 3) * .1, (lite ? -1 : .9) + Math.sin(c.a) * .3); o.rotation.set(0, 0, Math.sin(i * 7) * .7); o.scale.set(c.l * g * pulse * tight + .001, 1, 1); });
  };
};
export default piece;
