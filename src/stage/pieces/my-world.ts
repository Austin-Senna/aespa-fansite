// A wall of school lockers in the sun. Doors swing open as the pointer passes; scrolling flings them all.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece } from '../index';
import { chrome, gloss, lerp, many, mesh, paint, rng, smoothstep, sun } from '../kit';

const piece: Piece = ({ scene, view, colors, lite }) => {
  const Z = -2.6, over = 1.2, W = 1.42, H = 3.05, cols = Math.ceil(view.w * over / W) + 1, rows = 4, n = cols * rows, r = rng(4);
  const key = sun(scene, -7, 8, 11, 3, '#fff0cc'); key.castShadow = !lite; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, far: 40 }); key.shadow.bias = -.0006; key.shadow.radius = 5;
  scene.add(new THREE.HemisphereLight('#cfe4ff', '#ffb84a', .55));
  const front = paint(256, 512, c => { c.fillStyle = '#ffb400'; c.fillRect(0, 0, 256, 512); c.fillStyle = 'rgba(70,34,0,.8)'; for (let i = 0; i < 5; i++) { c.fillRect(70, 56 + i * 16, 116, 6); c.fillRect(70, 410 + i * 16, 116, 6); } c.fillStyle = colors.b; c.fillRect(0, 232, 256, 24); c.fillRect(0, 266, 256, 11); });
  const doorGeo = new RoundedBoxGeometry(W * .93, H * .95, .1, 2, .035); doorGeo.translate(W * .465, 0, 0);
  const doors = many(scene, doorGeo, gloss('#fff', { map: front, roughness: .42, clearcoat: .5 }), n); doors.mesh.castShadow = doors.mesh.receiveShadow = true;
  const handles = many(scene, new RoundedBoxGeometry(.1, .42, .12, 2, .03).translate(W * .82, .42, .1), chrome('#e8e8ee', .15), n);
  const inside = paint(64, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#0f2a5e'); g.addColorStop(1, '#2f6bd0'); c.fillStyle = g; c.fillRect(0, 0, 64, 128); });
  const back = many(scene, new THREE.PlaneGeometry(W * .93, H * .95), new THREE.MeshStandardMaterial({ map: inside, roughness: .9 }), n); back.mesh.receiveShadow = true;
  const wall = mesh(scene, new THREE.PlaneGeometry(view.w * 2, 30), new THREE.MeshStandardMaterial({ color: '#b97a00', roughness: .9 }), [0, 0, Z - .62]); wall.receiveShadow = true;
  // Something in every locker: a ball, books or a rolled jacket.
  const props = [[new THREE.SphereGeometry(.36, 24, 16), gloss('#f2742c')], [new RoundedBoxGeometry(.6, .5, .4, 2, .04), gloss('#e8447a')], [new THREE.CapsuleGeometry(.2, .5, 6, 14).rotateZ(Math.PI / 2), gloss('#f7f4ec')]] as const;
  const stuff = props.map(([g, m]) => { const s = many(scene, g, m, Math.ceil(n / 3)); s.mesh.castShadow = true; return s; });
  const angle = new Float32Array(n), kick = Array.from({ length: n }, () => r()), cell = (i: number) => ({ x: ((i % cols) - cols / 2) * W, y: (Math.floor(i / cols) - rows / 2 + .5) * H });
  if (!lite) queueMicrotask(() => { key.shadow.needsUpdate = true; });
  return ({ t, dt, scroll, x, y, speed }) => {
    const k = 1.17, open = smoothstep(scroll, .02, .55); // k: parallax between the pointer plane and the wall
    for (let i = 0; i < n; i++) { const c = cell(i), dx = c.x + W / 2 - x * k, dy = c.y - y * k, near = Math.exp(-(dx * dx * .32 + dy * dy * .16)) * (.55 + speed * 1.6), wave = Math.max(0, 1 - Math.abs(t * 11 - 6 - c.x - kick[i] * 2 - view.w / 2 + 2) * .3) * 1.6, own = Math.max(0, Math.sin(t * .35 + kick[i] * 40) - .7) * 3.4;
      const goal = Math.min(2.15, near * 2 + wave + own + open * (1.2 + kick[i])); angle[i] = lerp(angle[i], goal, 1 - Math.exp(-dt * (goal > angle[i] ? 9 : 2.6))); if (!dt) angle[i] = goal || kick[i] > .8 ? Math.max(goal, .9 * (kick[i] > .8 ? 1 : 0)) : 0; }
    const place = (o: THREE.Object3D, i: number) => { const c = cell(i); o.position.set(c.x + W * .035, c.y, Z); o.rotation.set(0, -angle[i], 0); o.scale.setScalar(1); };
    doors.each(place); handles.each(place);
    back.each((o, i) => { const c = cell(i); o.position.set(c.x + W / 2, c.y, Z - .56); });
    stuff.forEach((s, j) => s.each((o, i) => { const q = i * 3 + j, c = cell(q); o.position.set(c.x + W / 2, c.y - H * .28, Z - .3); o.scale.setScalar(q < n && angle[q] > .02 ? 1 : 0); }));
  };
};
export default piece;
