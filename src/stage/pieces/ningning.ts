// Ningning, e.D hacker: a swarm of holographic butterflies that keeps landing on the photo and lifts off at the pointer.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, many, matte, rng, shape, sun, lerp, smoothstep } from '../kit';
const piece: Piece = ({ scene, view, photo: p, room, lite }) => {
  sun(scene, 2, 6, 9, 3); const n = lite ? 16 : 44, wing = shape(s => { s.moveTo(0, -.1); s.bezierCurveTo(.2, .5, .75, .95, .98, .72); s.bezierCurveTo(1.1, .45, .8, .05, .45, -.02); s.bezierCurveTo(.85, -.15, .75, -.75, .5, -.78); s.bezierCurveTo(.25, -.75, .1, -.4, 0, -.1); }, .012, .012, 1);
  const holo = new THREE.MeshPhysicalMaterial({ color: '#b070ff', metalness: .75, roughness: .18, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessMinimum: 120, iridescenceThicknessMaximum: 620, side: THREE.DoubleSide, emissive: '#5a1aa8', emissiveIntensity: .5 });
  const L = many(scene, wing, holo, n), R = many(scene, wing.clone().scale(-1, 1, 1), holo, n), body = many(scene, new THREE.CapsuleGeometry(.035, .5, 4, 8), matte('#1a0b2c'), n), r = rng(14), root = new THREE.Object3D(), hinge = new THREE.Object3D(); root.add(hinge);
  const B = Array.from({ length: n }, (_, i) => { const land = i % 3 === 0, e = r() * 4; return { land, home: land ? V(p.x + (e < 2 ? (e < 1 ? -1 : 1) * p.w / 2 : (r() - .5) * p.w), p.y + (e < 2 ? (r() - .5) * p.h : (e < 3 ? 1 : -1) * p.h / 2), .2) : V(room.x + (r() - .5) * room.w * .9, room.y + (r() - .5) * Math.max(room.h, 3), -1 + r() * 2.4), k: r() * TAU, s: i === 1 ? 1.5 : .22 + r() * .42, away: 0, pos: V((r() - .5) * view.w, -7, 0) }; });
  if (B[1]) { B[1].home.set(room.x, room.y, .5); B[1].s = Math.min(1.7, room.h * .32); } const q = V();
  return ({ t, dt, scroll, x, y, speed }) => {
    const pose = (o: THREE.Object3D, i: number, side: number) => { const b = B[i], fly = b.land ? b.away : 1, flap = Math.sin(t * lerp(2, 13, fly) * (i === 1 ? .35 : 1) + b.k); root.position.copy(b.pos); root.rotation.set(-.5 + Math.sin(t + b.k) * .15, Math.sin(b.k) * .6, Math.sin(b.k * 3) * .5); root.scale.setScalar(b.s); hinge.rotation.y = side * (-.55 + flap * -.55); root.updateMatrixWorld(true); hinge.matrixWorld.decompose(o.position, o.quaternion, o.scale); };
    for (const b of B) { q.set(b.home.x - x, b.home.y - y, 0); const near = Math.exp(-q.lengthSq() * .35) * (speed > .02 ? 1 : 0); b.away = Math.max(near, scroll * 2, b.away * Math.exp(-dt * .7)); b.away = Math.min(1, b.away); q.copy(b.home); const d = b.land ? b.away : .35; q.x += Math.sin(t * .7 + b.k) * d * 1.6; q.y += Math.cos(t * .9 + b.k * 2) * d * 1.1 + smoothstep(scroll, 0, 1) * 6; q.z += b.away * 1.5; b.pos.lerp(q, dt ? 1 - Math.exp(-dt * 1.9) : 1); }
    L.each((o, i) => pose(o, i, 1)); R.each((o, i) => pose(o, i, -1)); body.each((o, i) => { const b = B[i]; o.position.copy(b.pos); o.rotation.set(-.5 + Math.sin(t + b.k) * .15, Math.sin(b.k) * .6, Math.sin(b.k * 3) * .5); o.scale.setScalar(b.s); });
  };
};
export default piece;
