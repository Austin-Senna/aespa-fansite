// A chrome DJ deck. The records turn, the meters jump, and dragging the pointer across scratches them.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece } from '../index';
import { chrome, fit, glow, gloss, group, horn, lerp, many, mesh, paint, sun, V, smoothstep } from '../kit';

const piece: Piece = ({ scene, room }) => {
  sun(scene, 3, 9, 7, 3); sun(scene, -7, 3, 4, 1.5);
  const S = Math.min(1.35, fit(room, 7.4, 3.9)), deck = group(scene, [room.x, room.y, .2], S), c = chrome('#e9edf3', .12), black = gloss('#0c0c10', { roughness: .25 }), dark = chrome('#3c4049', .28);
  const box = (w: number, h: number, d: number, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r);
  mesh(deck, box(7.2, .42, 3.4, .2), c); mesh(deck, box(6.9, .1, 3.1, .05), dark, [0, .2, 0]); mesh(deck, box(1.5, .14, 2.9, .05), c, [0, .25, 0]);
  const vinyl = paint(512, 512, g => { g.fillStyle = '#08080a'; g.fillRect(0, 0, 512, 512); for (let r = 90; r < 250; r += 3) { g.strokeStyle = `rgba(255,255,255,${.05 + (r % 9 ? 0 : .12)})`; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } const sh = g.createConicGradient(0, 256, 256); for (let i = 0; i <= 8; i++) sh.addColorStop(i / 8, i % 4 === 1 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,0)'); g.fillStyle = sh; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.arc(256, 256, 88, 0, 7, true); g.fill(); g.fillStyle = '#f4f4f2'; g.beginPath(); g.arc(256, 256, 84, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = 'italic 90px Georgia'; g.textAlign = 'center'; g.fillText('æ', 256, 282); g.fillRect(250, 178, 12, 24); });
  const discs = [-2.2, 2.2].map((x, i) => { const g = group(deck, [x, .3, 0]); mesh(g, new THREE.CylinderGeometry(1.36, 1.42, .12, 80), c); for (let k = 0; k < 60; k++) mesh(g, new THREE.BoxGeometry(.03, .04, .03), black, [Math.cos(k / 60 * 6.283) * 1.4, .02, Math.sin(k / 60 * 6.283) * 1.4]); mesh(g, new THREE.CylinderGeometry(1.3, 1.3, .03, 80), [black, new THREE.MeshPhysicalMaterial({ map: vinyl, roughness: .22, clearcoat: 1 }), black] as unknown as THREE.Material, [0, .08, 0]); mesh(g, new THREE.CylinderGeometry(.045, .05, .2, 14), c, [0, .16, 0]);
    const arm = group(deck, [x + 1.08, .5, -1.18]); mesh(arm, new THREE.CylinderGeometry(.2, .24, .22, 28), c); mesh(arm, horn([V(0, .14, 0), V(.06, .2, .7), V(-.1, .15, 1.35), V(-.28, .03, 1.72)], .045, .04, 24, 10), c); mesh(arm, box(.16, .1, .3, .03), black, [-.32, .02, 1.78], [0, .5, 0]); return { g, arm, dir: i ? -1 : 1, spin: 0 }; });
  const faders = [-.42, 0, .42].map(x => { mesh(deck, box(.05, .03, 1.05, .01), black, [x, .325, .55]); return mesh(deck, box(.2, .14, .13, .03), c, [x, .39, .6]); });
  for (let i = 0; i < 9; i++) mesh(deck, new THREE.CylinderGeometry(.095, .11, .16, 20), i % 3 === 1 ? dark : black, [(i % 3 - 1) * .42, .38, -1.15 + Math.floor(i / 3) * .36]);
  const led = many(deck, new THREE.BoxGeometry(.13, .03, .05), glow('#fff', 1.4), 24), tone = [new THREE.Color('#ff2b2b'), new THREE.Color('#111')];
  let hand = 0;
  return ({ t, dt, scroll, x, speed }) => {
    const beat = Math.exp(-((t * 2) % 1) * 5), px = (x - room.x) / S, land = 1 - Math.exp(-t * 3.2), tip = smoothstep(scroll, 0, .7); // 120 beats a minute
    discs.forEach((d, i) => { const over = Math.abs(px - (i ? 2.2 : -2.2)) < 1.8 ? speed : 0; d.spin -= dt * lerp(3.5, Math.sin(t * 19) * 26, Math.min(1, over * 2.2)); d.g.rotation.y = d.spin; d.arm.rotation.y = -.12 - Math.sin(t * .1 + i) * .08; });
    hand = lerp(hand, x * .03, .06); deck.rotation.set(lerp(1.35, .82, land) + tip * .7, hand - .1, .05 + Math.sin(t * .5) * .015); deck.position.y = room.y + (1 - land) * 4 + beat * .05; deck.position.z = .2 + tip * 2.5;
    faders.forEach((f, i) => { f.position.z = .55 + Math.sin(t * (.8 + i * .5) + i * 2) * .38; });
    led.each((o, i) => { const col = i % 2, row = Math.floor(i / 2), level = 5 + 7 * Math.abs(Math.sin(t * 7 + col * 2)) * (.4 + beat); o.position.set((col - .5) * .24, .335, .05 - row * .075 - .3); o.scale.setScalar(1); led.mesh.setColorAt(i, tone[row < level ? 0 : 1]); }); led.mesh.instanceColor!.needsUpdate = true;
  };
};
export default piece;
