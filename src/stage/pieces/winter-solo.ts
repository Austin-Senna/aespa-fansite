// A lasso thrown round the photo, and the black hat hung on its corner. Scrolling pulls the loop tight.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, gloss, group, horn, lerp, mesh, paint, smoothstep, sun, tube } from '../kit';

const piece: Piece = ({ scene, photo: p, view, lite }) => {
  sun(scene, -4, 8, 8, 3); const twist = paint(64, 64, c => { c.fillStyle = '#d9b98a'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#7d5b34'; c.lineWidth = 9; for (let i = -1; i < 3; i++) { c.beginPath(); c.moveTo(i * 32, 64); c.lineTo(i * 32 + 32, 0); c.stroke(); } }, [150, 2]);
  const rope = tube(lite ? 160 : 320, 9); mesh(scene, rope.geo, new THREE.MeshStandardMaterial({ map: twist, bumpMap: twist, bumpScale: 3, roughness: .85 })).frustumCulled = false; 
  const out = p.x < 0 ? 1 : -1, hat = group(scene, [p.x + out * (p.w / 2 - .25), p.y + p.h / 2 + .05, .5], Math.min(1.05, p.w / 4.6)), felt = new THREE.MeshPhysicalMaterial({ color: '#0d0d11', roughness: .75, sheen: 1, sheenColor: new THREE.Color('#5a6478'), side: THREE.DoubleSide });
  const brim = new THREE.CircleGeometry(1.75, 80, 0, TAU), ring = new THREE.RingGeometry(.7, 1.75, 90, 14), a = ring.attributes.position; brim.dispose();
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getY(i), d = (Math.hypot(x, z) - .7) / 1.05; a.setXYZ(i, x * (1 - d * .12), (x / 1.75) ** 2 * 1.05 * d - (z / 1.75) ** 2 * .3 * d, z * 1.12); } ring.computeVertexNormals(); mesh(hat, ring, felt);
  const crown = new THREE.SphereGeometry(.8, 60, 40, 0, TAU, 0, Math.PI / 2), b = crown.attributes.position; for (let i = 0; i < b.count; i++) { const x = b.getX(i), y = b.getY(i), z = b.getZ(i); const top = smoothstep(y, .25, .75); b.setXYZ(i, x * (1 - .12 * top) * .95, Math.min(1, y ** .55 * 1.12) * 1.05 - Math.exp(-(x * x) * 26) * .3 * top, z * 1.1); } crown.computeVertexNormals(); mesh(hat, crown, felt);
  mesh(hat, new THREE.TorusGeometry(.76, .06, 10, 60), gloss('#f4f1ea'), [0, .1, 0], [Math.PI / 2, 0, 0]).scale.set(1, 1.1, 1);
  const bow = group(hat, [-.15, .16, .86], .5), silk = gloss('#fffdf8', { roughness: .4 }); for (const s of [-1, 1]) { const w = mesh(bow, new THREE.SphereGeometry(.45, 24, 16), silk, [s * .45, .05, 0], [0, 0, s * .35]); w.scale.set(1.1, .7, .35); mesh(bow, horn([V(0, 0, 0), V(s * .25, -.5, .1), V(s * .45, -1.15, 0)], .1, .15, 12, 8), silk).scale.z = .4; } mesh(bow, new THREE.SphereGeometry(.16, 16, 12), silk);
  return ({ t, scroll, x, y }) => {
    const thrown = 1 - Math.exp(-t * 1.6), pull = smoothstep(scroll, 0, .6), cut = .8, loose = lerp(1.25, .2, pull), rx = p.w / 2 + loose, tilt = .32 * (1 - pull);
    rope.write((u, o) => { if (u < cut) { const q = u / cut * TAU + t * .0 + Math.PI * (out > 0 ? .1 : .9), w = Math.sin(q * 3 - t * 5) * .16 * (1 - pull * .8); o.set(p.x + Math.cos(q) * (rx + w) * thrown, p.y - p.h * .27 + Math.sin(q) * tilt * out + w + (1 - thrown) * 4, Math.sin(q) * (1.6 + loose * .5) * thrown); }
      else { const k = (u - cut) / (1 - cut), q = Math.PI * (out > 0 ? .1 : .9) + TAU; const sx = p.x + Math.cos(q) * rx, sy = p.y - p.h * .27 + Math.sin(q) * tilt * out, sz = Math.sin(q) * (1.6 + loose * .5); o.set(sx + out * k * view.w * .75, sy + Math.sin(k * 7 - t * 4) * .5 * k * (1 - pull) + k * 2.2 * (1 - pull), sz + k * 1.5); } }, () => .075);
    twist.offset.x = -t * .12; hat.rotation.set(.32 - y * .015, -.25 * out + x * .03, -out * (.3 + Math.sin(t * .8) * .03) + pull * out * .2); hat.position.y = p.y + p.h / 2 + .05 + Math.sin(t * .8) * .04 + pull * .6;
  };
};
export default piece;
