// Two chrome DJ decks around a mixer. Drag sideways on the page to scratch the records; scrolling tips the decks up.
import * as THREE from 'three';
import type { Piece } from '../index';
import { V, chrome, group, mesh, paint } from '../kit';
import { lit, onPage, wet } from '../page';

export const behind = true;
const piece: Piece = stage => {
  const { slot, open, unit, aim } = onPage(stage), metal = chrome('#f2f4f8', .08), black = wet('#101014'), to = V();
  const vinyl = paint(512, 512, g => {
    g.fillStyle = '#0b0b0d'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
    for (let r = 102; r < 246; r += 4) { g.strokeStyle = r % 24 < 4 ? '#3a3a40' : '#1c1c20'; g.lineWidth = 1.4; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
    g.fillStyle = '#e9e9ec'; g.beginPath(); g.arc(256, 256, 87, 0, 7); g.fill(); g.fillStyle = '#0b0b0d'; g.fillRect(184, 248, 143, 15); g.fillRect(248, 189, 15, 41);
  });
  // The pair is 2.9 units wide and about 1.6 tall as tilted: sized to fill the open area either way.
  const table = group(slot, [0, 0, 0], Math.min(open.w * .84 / 3.05, open.h / 1.75) / unit);
  const decks = [-1, 1].map(side => {
    const d = group(table, [side * .78, 0, 0]); mesh(d, new THREE.BoxGeometry(1.3, .14, 1.3), metal, [0, -.12, 0]); mesh(d, new THREE.CylinderGeometry(.58, .6, .08, 64), metal);
    const record = group(d, [0, .045, 0]); mesh(record, new THREE.CircleGeometry(.53, 64), new THREE.MeshStandardMaterial({ map: vinyl, roughness: .28, metalness: .5 }), [0, .004, 0], [-Math.PI / 2, 0, 0]); mesh(record, new THREE.CylinderGeometry(.02, .02, .09, 12), metal, [0, .04, 0]);
    const arm = group(d, [side * .52, .14, -.5]); mesh(arm, new THREE.CylinderGeometry(.08, .08, .13, 24), metal); mesh(arm, new THREE.CylinderGeometry(.018, .018, .7, 8), metal, [0, .08, .34], [Math.PI / 2, 0, 0]); mesh(arm, new THREE.BoxGeometry(.08, .05, .13), black, [0, .06, .7]);
    return { record, arm, side };
  });
  mesh(table, new THREE.BoxGeometry(.24, .12, 1.3), black, [0, -.1, 0]);
  const faders = [-.06, .06].map(x => mesh(table, new THREE.BoxGeometry(.08, .07, .07), metal, [x, 0, 0])), on = new THREE.Color('#ff2d55'), off = new THREE.Color('#2a2a30');
  const meters = Array.from({ length: 8 }, (_, i) => { const m = lit(off); mesh(table, new THREE.BoxGeometry(.035, .02, .035), m, [i % 2 ? .045 : -.045, -.03, -.55 + Math.floor(i / 2) * .09]); return m; });
  let spin = 1, angle = 0;
  return f => {
    const { t, dt, scroll, down, drag } = f; aim(f, slot, to);
    spin = down ? spin * .7 + drag * .5 : spin + (1 - spin) * .03; angle -= dt * 3.4 * spin;
    decks.forEach(({ record, arm, side }) => { record.rotation.y = angle * (side < 0 ? 1 : 1.04); arm.rotation.y = -side * (.42 + Math.sin(t * .3) * .06) + Math.sin(angle * 8) * .004; });
    faders.forEach((q, i) => { q.position.z = .2 + Math.sin(t * 2.2 + i * 2) * .22; }); meters.forEach((m, i) => m.color.copy(Math.abs(Math.sin(t * 7 + i)) * Math.min(2, Math.abs(spin)) > .5 ? on : off));
    table.rotation.set(.78 - to.y * .1 + scroll * .9, to.x * .12, 0);
  };
};
export default piece;
