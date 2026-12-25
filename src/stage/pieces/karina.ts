// Karina, Rocket Puncher: a blue chrome heart that beats hard enough to throw shock rings. It hits towards the pointer.
import * as THREE from 'three';
import type { Piece } from '../index';
import { chrome, fit, glow, group, halo, heart, mesh, sun, lerp } from '../kit';
const piece: Piece = ({ scene, room, colors }) => {
  sun(scene, 3, 7, 8, 3); const S = Math.min(1.5, fit(room, 4.2, 3.8)), root = group(scene, [room.x, room.y, 0], S), h = mesh(root, heart(1.25, .35, .34), chrome('#5f9dff', .05)), back = halo(colors.b, 6, .4); back.position.z = -2; root.add(back);
  const rings = Array.from({ length: 4 }, () => mesh(root, new THREE.TorusGeometry(1.4, .035, 10, 90), glow(colors.b, 1.8))); let ax = 0, ay = 0;
  return ({ t, scroll, x, y }) => { const beat = t % 1.25, hit = Math.exp(-beat * 5) + .55 * Math.exp(-Math.abs(beat - .24) * 9); ax = lerp(ax, (x - room.x) * .06, .1); ay = lerp(ay, (y - room.y) * .06, .1);
    h.scale.setScalar(.9 + hit * .24); h.position.set(ax * 2, ay * 2, hit * 1.1 + scroll * 5); h.rotation.set(-ay, ax + Math.sin(t * .5) * .3 + Math.max(0, scroll - .3) * 8, 0);
    rings.forEach((r, i) => { const k = ((t - i * 1.25) % 5 + 5) % 5 / 5; r.scale.setScalar(.8 + k * 3.4); r.position.z = -k * 2; (r.material as THREE.MeshBasicMaterial).color.set(colors.b).multiplyScalar(1.8 * (1 - k)); r.material.transparent = true; r.material.opacity = (1 - k) ** 1.5; }); };
};
export default piece;
