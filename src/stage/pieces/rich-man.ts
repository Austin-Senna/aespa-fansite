// A giant guitar pick in the four teaser colours, one per member. Click to flick it, drag to spin it.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, chrome, group, mesh } from '../kit';
import { instanced, lit, onPage, place, rnd, wet } from '../page';

const FLAT = ['#1e6bff', '#e3262f', '#19a75a', '#ffc61a']; // Karina, Giselle, Winter, Ningning

export const behind = true;
const piece: Piece = stage => {
  const { slot, open, column, aim } = onPage(stage), to = V(), s = new THREE.Shape();
  s.moveTo(0, -1); s.bezierCurveTo(-.3, -.72, -.95, .02, -.9, .5); s.bezierCurveTo(-.84, .98, -.4, 1, 0, 1); s.bezierCurveTo(.4, 1, .84, .98, .9, .5); s.bezierCurveTo(.95, .02, .3, -.72, 0, -1);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .08, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 40 }); geo.translate(0, 0, -.04);
  const face = wet(FLAT[0], { roughness: .18 }), edge = chrome('#f4f1ea', .15), pick = group(slot, [0, -.02, 0], column ? 1.05 : .8); pick.add(new THREE.Mesh(geo, [face, edge]));
  for (const z of [-.11, .11]) { mesh(pick, new THREE.TorusGeometry(.3, .022, 10, 60), edge, [0, .3, z]); for (const a of [0, 1, 2]) mesh(pick, new THREE.BoxGeometry(.04, .56, .02), edge, [0, .3, z], [0, 0, a * Math.PI / 3]); }
  const flat = lit('#fff'); flat.side = THREE.DoubleSide;
  const C = stage.lite ? 24 : 56, chips = instanced(slot, new THREE.ShapeGeometry(s, 12), flat, C); for (let i = 0; i < C; i++) chips.setColorAt(i, new THREE.Color(FLAT[i % 4]));
  const wide = Math.min(1.5, Math.max(1, open.w / open.h)); // the ring of small picks widens with the open area and stays between the title and the text
  let angle = 0, vel = 1.1, index = 0;
  return f => {
    const { t, dt, scroll, pressed, drag } = f; aim(f, slot, to);
    if (pressed) vel = 16; vel += (1.1 - vel) * dt * 1.6 + drag * .06; angle += vel * dt;
    // The colour changes while the pick is edge on, so it is never seen to switch.
    const next = ((Math.floor((angle + Math.PI / 2) / Math.PI) % 4) + 4) % 4; if (next !== index) { index = next; face.color.set(FLAT[index]); }
    pick.rotation.set(-to.y * .3, angle + to.x * .2, Math.sin(t * .7) * .12 + scroll * 1.6);
    for (let i = 0; i < C; i++) { const a = i / C * TAU + t * .12 + angle * .08, r = 1.22 + rnd(i) * .55 + Math.min(1, vel / 16) * .5; place(chips, i, Math.cos(a) * r * wide, Math.sin(a) * r * .56, rnd(i, 1) - .9, .04 + rnd(i, 2) * .08, undefined, 1, t * rnd(i, 3), t + i, a); }
    chips.instanceMatrix.needsUpdate = true;
  };
};
export default piece;
