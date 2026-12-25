// Chrome bullets through the page. Three land on arrival; each click on the hero, and scrolling, fires another.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, chrome, glow, group, halo, horn, lerp, mesh, rng, shape, sun } from '../kit';

const MAX = 14;
const piece: Piece = ({ scene, camera, room, view, lite }) => {
  sun(scene, 4, 6, 9, 3); const r = rng(31), metal = chrome('#eef0f8', .12), dark = glow('#0a0914'), line = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75, toneMapped: false });
  const hole = (x: number, y: number, s: number) => { const g = group(scene, [x, y, -.6], s);
    mesh(g, shape(q => { for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, d = .4 + r() * .12; if (i) q.lineTo(Math.cos(a) * d, Math.sin(a) * d); else q.moveTo(Math.cos(a) * d, Math.sin(a) * d); } }, .01, 0), dark, [0, 0, .02]);
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .3, l = .35 + r() * .35, c = Math.cos(a), k = Math.sin(a); const p = mesh(g, horn([V(c * .38, k * .38, 0), V(c * .5, k * .5, .22), V(c * (.5 + l), k * (.5 + l), .3 + r() * .12)], .13, .004, 8, 5), metal); p.scale.z = .8; }
    for (let i = 0; i < (lite ? 6 : 11); i++) { let a = r() * TAU, x0 = Math.cos(a) * .5, y0 = Math.sin(a) * .5; for (let j = 0; j < 3; j++) { a += (r() - .5) * .7; const l = .35 + r() * .8, x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; mesh(g, new THREE.PlaneGeometry(l, .035 - j * .01), line, [(x0 + x1) / 2, (y0 + y1) / 2, .01], [0, 0, a]); x0 = x1; y0 = y1; } }
    g.visible = false; return g; };
  const holes = Array.from({ length: MAX }, () => hole(0, 0, 1)), slug = group(scene); mesh(slug, new THREE.LatheGeometry([[0, .5], [.07, .42], [.13, .22], [.15, 0], [.15, -.4], [0, -.4]].map(q => new THREE.Vector2(...q)), 24).rotateX(-Math.PI / 2), metal);
  const flash = halo('#fff', 3, 0), wave = mesh(scene, new THREE.TorusGeometry(1, .03, 8, 60), glow('#fff', 1.5)); scene.add(flash); wave.visible = slug.visible = false;
  const queue: { x: number; y: number; s: number }[] = [], shot = { on: false, k: 0, x: 0, y: 0, s: 1 }; const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let used = 0, next = .5, lastScroll = 0, last = 0, ready = false;
  const place = (x: number, y: number, s: number) => { const g = holes[used++ % MAX]; g.position.set(x, y, -.6); g.scale.setScalar(s); g.rotation.z = r() * TAU; g.visible = true; return g; };
  const first = [[-.24, .12, .95], [.27, -.18, .72], [.05, .25, .5]].map(([a, b, s]) => ({ x: room.x + a * room.w, y: room.y + b * room.h, s: s * Math.min(1, room.h / 4) }));
  const click = (e: MouseEvent) => { if ((e.target as Element).closest('a,button,[data-keep],.photo')) return; const b = hero.getBoundingClientRect(); queue.push({ x: ((e.clientX - b.left) / b.width - .5) * view.w, y: (.5 - (e.clientY - b.top) / b.height) * view.h, s: .5 + r() * .5 }); };
  const hero = document.querySelector<HTMLElement>('.hero')!; if (!still) hero.onclick = click; // one handler, replaced when a resize rebuilds the piece 
  return ({ t, dt, scroll, x, y }) => {
    if (!ready) { ready = true; if (still) first.forEach(f => place(f.x, f.y, f.s)); else queue.push(...first); }
    if (still) return;
    if (Math.floor(scroll * 9) > Math.floor(lastScroll * 9)) queue.push({ x: (r() - .5) * view.w * .9, y: (r() - .5) * 7 - 1, s: .4 + r() * .5 }); lastScroll = Math.max(scroll, lastScroll * (scroll < .02 ? 0 : 1));
    if (!shot.on && t > next && queue.length) { Object.assign(shot, queue.shift(), { on: true, k: 0 }); slug.visible = true; }
    if (shot.on) { shot.k += dt / .2; slug.position.set(lerp(view.w * .3, shot.x, shot.k), lerp(-5, shot.y, shot.k), lerp(15, -.5, shot.k)); slug.lookAt(shot.x, shot.y, -.6); if (shot.k >= 1) { shot.on = slug.visible = false; place(shot.x, shot.y, shot.s); last = t; next = t + .16; flash.position.set(shot.x, shot.y, .2); wave.position.set(shot.x, shot.y, 0); } }
    const since = t - last, kick = last ? Math.exp(-since * 9) : 0; flash.material.opacity = kick; wave.visible = kick > .02; wave.scale.setScalar(.5 + since * 9); camera.position.x = Math.sin(t * 90) * kick * .09; camera.position.y = Math.cos(t * 77) * kick * .09; scene.rotation.set(y * -.004, x * .006, 0);
  };
};
export default piece;
