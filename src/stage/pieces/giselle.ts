// Giselle, Xenoglossy: a black moon crossing a white one while letters from ten scripts orbit it.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, fit, glow, group, halo, matte, mesh, paint, sun } from '../kit';
const GLYPHS = [...'あ가Жñ文ΩאगßØイ한ЯçΨ語θऋŁ月'];
const piece: Piece = ({ scene, room, colors, lite }) => {
  sun(scene, -7, 4, 5, 3.4); const S = Math.min(1.5, fit(room, 5, 3.9)), root = group(scene, [room.x, room.y, 0], S);
  const moon = mesh(root, new THREE.SphereGeometry(1.3, 60, 40), new THREE.MeshStandardMaterial({ color: '#f1f1ee', roughness: .9, bumpScale: 5, bumpMap: paint(512, 256, c => { c.fillStyle = '#888'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 170; i++) { const x = (i * 197) % 512, y = (i * 83) % 256, r = 2 + (i * 7) % 15; c.fillStyle = `rgba(${i % 2 ? 40 : 230},${i % 2 ? 40 : 230},${i % 2 ? 40 : 230},.35)`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }) }));
  const dark = mesh(root, new THREE.SphereGeometry(1.32, 60, 40), matte('#050506')), rim = halo('#ffffff', 5.4, .5); rim.position.z = -1.5; root.add(rim);
  const n = lite ? 14 : 30, letters = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, map: paint(96, 96, c => { c.fillStyle = '#fff'; c.font = '500 66px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(GLYPHS[i % GLYPHS.length], 48, 52); }) })); s.scale.setScalar(.3 + (i % 3) * .08); root.add(s); return s; });
  mesh(root, new THREE.TorusGeometry(2.25, .008, 6, 120), glow(colors.b), [0, 0, 0], [Math.PI / 2 - .32, 0, 0]);
  return ({ t, scroll, x }) => { const sweep = Math.sin(t * .28) * 1.9 + (x - room.x) * .05; dark.position.set(sweep, .16, 1.1); moon.rotation.y = t * .06; rim.material.opacity = .25 + Math.exp(-(sweep ** 2) * 6) * .75; root.rotation.z = scroll * .9;
    letters.forEach((s, i) => { const lane = i % 3, a = i / n * TAU * 3 + t * (.24 - lane * .06), r = 1.95 + lane * .34 + scroll * 1.6; s.position.set(Math.cos(a) * r, Math.sin(a) * r * .32 + (lane - 1) * .28, Math.sin(a) * -r); s.material.opacity = .3 + .7 * (Math.sin(a) < 0 ? 1 : .35); }); };
};
export default piece;
