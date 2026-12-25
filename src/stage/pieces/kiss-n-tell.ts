// The salon's red chair and a pink hair dryer that turns to the pointer and blows ribbons. Hold for more air; scrolling spins the chair.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece } from '../index';
import { V, chrome, group, matte, mesh } from '../kit';
import { instanced, onPage, place, rnd, wet } from '../page';

export const behind = true;
const piece: Piece = stage => {
  const { slot, aim } = onPage(stage), to = V(), box = (w: number, h: number, d: number, n: number, r: number) => new RoundedBoxGeometry(w, h, d, n, r);
  const red = wet('#b30d18', { roughness: .36, clearcoat: .6, envMapIntensity: .5 }), metal = chrome('#f4f4f8', .1), button = matte('#7a0a10'), pink = wet('#ff9ec4', { metalness: .35 });
  const chair = group(slot, [.3, -.24, -.3], .92); mesh(chair, box(.95, .24, .85, 5, .1), red); mesh(chair, box(.92, 1.05, .22, 5, .1), red, [0, .66, -.36], [-.1, 0, 0]);
  for (let i = 0; i < 9; i++) mesh(chair, new THREE.SphereGeometry(.028, 8, 6), button, [(i % 3 - 1) * .22, .45 + Math.floor(i / 3) * .23, -.235 - Math.floor(i / 3) * .023]);
  for (const s of [-1, 1]) { mesh(chair, box(.16, .14, .72, 4, .06), red, [s * .56, .33, 0]); mesh(chair, new THREE.CylinderGeometry(.03, .03, .32, 10), metal, [s * .56, .13, .2]); }
  mesh(chair, new THREE.CylinderGeometry(.09, .09, .55, 20), metal, [0, -.38, 0]); mesh(chair, new THREE.CylinderGeometry(.42, .48, .08, 40), metal, [0, -.68, 0]);
  const dryer = group(slot); mesh(dryer, new THREE.CapsuleGeometry(.2, .34, 8, 28), pink, [-.06, 0, 0], [0, 0, Math.PI / 2]); mesh(dryer, new THREE.CylinderGeometry(.11, .17, .26, 28), metal, [.36, 0, 0], [0, 0, -Math.PI / 2]);
  mesh(dryer, new THREE.TorusGeometry(.17, .025, 10, 32), metal, [-.44, 0, 0], [0, Math.PI / 2, 0]); mesh(dryer, new THREE.CapsuleGeometry(.075, .36, 6, 16), pink, [-.14, -.34, 0], [0, 0, -.22]);
  const N = stage.lite ? 60 : 170, ribbons = instanced(slot, new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .4, metalness: .2 }), N), tints = ['#ff5fa2', '#ffffff', '#c8151f', '#b7a3e3', '#ffd1e3'].map(c => new THREE.Color(c));
  for (let i = 0; i < N; i++) ribbons.setColorAt(i, tints[i % 5]);
  let turn = 0;
  return f => {
    const { t, scroll, down } = f; aim(f, slot, to); dryer.position.set(-1.05, .42 + Math.sin(t * 1.3) * .04, .35);
    const goal = Math.atan2(to.y - dryer.position.y, to.x - dryer.position.x); turn += Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn)) * .12;
    dryer.rotation.z = turn + Math.sin(t * 40) * .006; dryer.scale.set(1, Math.cos(turn) < 0 ? -1 : 1, 1); chair.rotation.y = Math.sin(t * .35) * .35 - .25 + scroll * 4;
    const c = Math.cos(turn), s = Math.sin(turn), power = down ? 1.7 : 1;
    for (let i = 0; i < N; i++) {
      const k = (rnd(i) + t * (.22 + rnd(i, 1) * .25) * power) % 1, along = .5 + k * 2.6 * power, side = (rnd(i, 2) - .5) * k * 1.3 + Math.sin(t * 4 + i + k * 9) * .08 * k, size = Math.min(1, k * 6) * (1 - k * k);
      place(ribbons, i, dryer.position.x + c * along - s * side, dryer.position.y + s * along + c * side - k * k * .5, .3 + (rnd(i, 3) - .5) * k, .14 * size, .03 * size, 1, t * 5 + i, t * 3 + i, turn + Math.sin(t * 6 + i));
    }
    ribbons.instanceMatrix.needsUpdate = true;
  };
};
export default piece;
