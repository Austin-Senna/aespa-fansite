// Six strings across four flat colours and one giant pick. Crossing a string with the pointer plucks it.
import * as THREE from 'three';
import type { Piece } from '../index';
import { chrome, fit, glow, gloss, group, lerp, mesh, paint, shape, shield, sun, tube, smoothstep } from '../kit';

const COLORS = ['#1d4fc4', '#d6261f', '#1f9a4d', '#f0be1b']; // the four teaser backdrops: Karina, Giselle, Winter, Ningning
const piece: Piece = ({ scene, camera, view, room, photo, lite }) => {
  shield(scene, camera, photo); // the pick passes behind the photo, never over a face
  sun(scene, 3, 7, 9, 3);
  const w = view.w * 1.32 / 4, panels = COLORS.map((c, i) => { const m = mesh(scene, new THREE.PlaneGeometry(w * 1.002, 17), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), [(i - 1.5) * w, 0, -5]); return m; });
  const steel = chrome('#e6e2d8', .22), n = 6, segs = lite ? 60 : 120, X = view.w * .56;
  const strings = Array.from({ length: n }, (_, i) => { const s = tube(segs, 6), y = (i - 2.5) * 1.12 * Math.min(1, room.h / 5) + room.y; const m = mesh(scene, s.geo, steel, [0, 0, -.7]); m.frustumCulled = false; return { s, y, r: .022 + (5 - i) * .009, amp: 0, at: 0, since: 0, below: false }; });
  const S = Math.min(1.5, fit(room, 3, 3.4)), pick = group(scene, [room.x, room.y, .6], S), tip = (k: number) => shape(s => { s.moveTo(0, -1.35 * k); s.bezierCurveTo(.4 * k, -1.2 * k, 1.35 * k, .35 * k, 1.15 * k, .85 * k); s.bezierCurveTo(1 * k, 1.2 * k, -1 * k, 1.2 * k, -1.15 * k, .85 * k); s.bezierCurveTo(-1.35 * k, .35 * k, -.4 * k, -1.2 * k, 0, -1.35 * k); }, .06, .06, 5);
  const shell = paint(256, 256, c => { c.fillStyle = '#c46a17'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.fillStyle = i % 3 ? 'rgba(40,12,2,.42)' : 'rgba(255,190,80,.4)'; c.beginPath(); c.ellipse((i * 71) % 256, (i * 113) % 256, 12 + i % 23, 8 + i % 15, i, 0, 7); c.fill(); } }, [.42, .42]); shell.offset.set(.5, .5);
  mesh(pick, tip(1), gloss('#fff', { map: shell, roughness: .16 }));
  const face = mesh(pick, new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ transparent: true, map: paint(256, 256, c => { c.fillStyle = '#fff3d8'; c.font = 'italic 190px Georgia'; c.textAlign = 'center'; c.fillText('æ', 128, 180); }) }), [0, .22, .1]); const rear = face.clone(); rear.rotation.y = Math.PI; rear.position.z = -.1; pick.add(rear);
  mesh(scene, new THREE.CircleGeometry(.01, 3), glow('#fff'));
  const pos = { x: room.x, y: room.y, spin: 0 }; let strum = 1.2;
  const pluck = (s: typeof strings[number], power: number, at: number) => { s.amp = Math.min(.34, s.amp * .4 + power); s.since = 0; s.at = at; };
  return ({ t, dt, scroll, x, y, speed }) => {
    const idle = speed < .02 && x === 0 && y === 0, lo = room.y - room.h / 2, hi = room.y + room.h / 2; if (t > strum) strum = t + 3.4;
    const sweep = (3.4 - (strum - t)) / 3.4, gy = idle ? lerp(hi, lo, smoothstep(sweep, 0, .22)) + smoothstep(sweep, .4, .9) * (hi - lo) : Math.max(lo - 1, Math.min(hi + 1, y)), gx = idle ? room.x : Math.max(room.x - room.w * .42, Math.min(room.x + room.w * .42, x));
    const old = pos.y; pos.x = lerp(pos.x, gx, .1); pos.y = lerp(pos.y, gy, .16); const v = pos.y - old; pos.spin = lerp(pos.spin, v * -4, .1);
    pick.position.set(pos.x, pos.y, .6 + scroll * 4); pick.rotation.set(pos.spin, Math.sin(t * .7) * .5 + scroll * 6.5, Math.sin(t * .9) * .08);
    for (const s of strings) {
      const below = pos.y - .9 * S < s.y; if (below !== s.below && dt) pluck(s, .07 + Math.min(.25, Math.abs(v) * 1.2), pos.x); s.below = below; if (scroll > .02) s.amp = Math.max(s.amp, scroll * .12);
      s.since += dt; s.amp *= Math.exp(-dt * 1.5); const peak = (s.at / X + 1) / 2, a = s.amp * Math.sin(s.since * 58 + s.y * 3);
      s.s.write((u, o) => { const env = u < peak ? u / Math.max(.05, peak) : (1 - u) / Math.max(.05, 1 - peak), soft = lerp(env, Math.sin(u * Math.PI), Math.min(1, s.since * 2.5)); o.set((u * 2 - 1) * X * 1.1, s.y + a * soft + Math.sin(u * 40 - s.since * 50) * s.amp * .12, 0); }, () => s.r);
    }
    panels.forEach((m, i) => { m.position.y = (1 - smoothstep(t * 1.7 - i * .16, 0, 1)) * (i % 2 ? 18 : -18) + (i % 2 ? 1 : -1) * scroll * 9; });
  };
};
export default piece;
