// A neon garden under stars, and a black snake that patrols the page above the title and coils round the pointer.
import * as THREE from 'three';
import type { Piece } from '../index';
import { group, mesh, V } from '../kit';
import { dots, instanced, lit, onPage, place, rnd, wet } from '../page';

export const behind = true;
const piece: Piece = stage => {
  const { page, w, h, open, at } = onPage(stage), { lite } = stage;
  const N = lite ? 80 : 140, thick = Math.max(lite ? 13 : 16, Math.min(w, h) * .034), gap = thick * .42;
  // The snake keeps to the band between the top bar and the title, across the whole page. It starts stretched in an S, so even a still frame reads as a snake.
  const reach = Math.max(10, open.h / 2 - thick * 2.2), high = (y: number) => THREE.MathUtils.clamp(y, open.y - reach, open.y + reach);
  const spine = Array.from({ length: N }, (_, i) => V(w * .44 - i * gap * .8, high(open.y + Math.sin(i * .075) * reach), 0));
  const skin = wet('#1b0f2e', { metalness: .7, iridescence: 1, iridescenceIOR: 1.7, roughness: .18 });
  const body = instanced(page, new THREE.SphereGeometry(1, 20, 14), skin, N), bands = instanced(page, new THREE.TorusGeometry(1, .09, 6, 28), lit('#c35bff'), Math.floor(N / 6));
  const head = group(page, [0, 0, 0], thick / .15), skull = group(head); skull.rotation.x = 1; /* seen half from above, so both eyes show */ mesh(skull, new THREE.SphereGeometry(1, 24, 18), skin).scale.set(.3, .17, .2);
  for (const s of [-1, 1]) mesh(skull, new THREE.SphereGeometry(.045, 10, 8), lit('#b6ff3b'), [.14, .1, s * .12]);
  const tongue = group(skull); for (const s of [-1, 1]) mesh(tongue, new THREE.BoxGeometry(.22, .022, .022), lit('#ff4fb0'), [.38, -.03, s * .035], [0, s * -.35, 0]);
  // The garden grows along the foot of the hero: thin stems with lit bulbs.
  const G = lite ? 30 : 80, stems = instanced(page, new THREE.CylinderGeometry(1, 1.6, 1, 6), wet('#3b1a66'), G), bulbs = instanced(page, new THREE.IcosahedronGeometry(1, 2), lit('#fff'), G), tints = ['#c35bff', '#ff4fb0', '#7cffb0', '#7a6bff'].map(c => new THREE.Color(c));
  for (let i = 0; i < G; i++) bulbs.setColorAt(i, tints[i % 4]);
  const stars = dots(page, lite ? 90 : 240, '#e8dcff', 4, true); for (let i = 0; i < stars.n; i++) stars.set(i, (rnd(i) - .5) * w * 1.2, (rnd(i, 1) - .35) * h * 1.1, -200); stars.flush();
  const aim = V(), d = V();
  return f => {
    const { t, dt, scroll } = f, p = at(f);
    // Left alone it patrols; otherwise the head circles the pointer so the body keeps coiling.
    if (f.idle) aim.set(Math.sin(t * .55 + 1) * w * .43, high(open.y + Math.sin(t * 1.1) * reach), 0); else aim.set(p.x + Math.cos(t * 2.2) * thick * 3, high(p.y + Math.sin(t * 2.2) * thick * 3), 0);
    spine[0].addScaledVector(d.copy(aim).sub(spine[0]), Math.min(1, dt * 2.2));
    for (let i = 1; i < N; i++) { d.copy(spine[i]).sub(spine[i - 1]); const len = d.length() || 1; spine[i].copy(spine[i - 1]).addScaledVector(d, Math.min(gap, len) / len); }
    for (let i = 0; i < N; i++) {
      const s = i / N, r = thick * (1 - s) ** .55 * (1 + .06 * Math.sin(i * .9 - t * 6)) + 2, wave = Math.sin(t * 3 - i * .16) * thick * .5 * Math.min(1, s * 4);
      place(body, i, spine[i].x, spine[i].y + wave, 0, r * 1.15, r, r);
      if (i % 6 === 3 && i / 6 < bands.count) { const a = spine[i - 1]; place(bands, Math.floor(i / 6), spine[i].x, spine[i].y + wave, 0, r * 1.02, r * .92, r, 0, Math.PI / 2, Math.atan2(a.y - spine[i].y, a.x - spine[i].x)); }
    }
    head.position.copy(spine[0]); head.rotation.z = Math.atan2(spine[0].y - spine[5].y, spine[0].x - spine[5].x); tongue.scale.x = Math.max(0, Math.sin(t * 5)) ** 4 + .15;
    for (let i = 0; i < G; i++) {
      const x = (i / (G - 1) - .5) * w * 1.05, tall = (40 + rnd(i) * rnd(i, 2) * h * .3) * (1 + scroll * .5), sway = Math.sin(t * .9 + i) * 10, z = -60 - rnd(i, 3) * 200;
      place(stems, i, x + sway / 2, -h / 2 + tall / 2, z, 2, tall, 2, 0, 0, -sway / tall); place(bulbs, i, x + sway, -h / 2 + tall, z, (3 + rnd(i, 4) * 9) * (1 + .2 * Math.sin(t * 2 + i)));
    }
    for (const m of [body, bands, stems, bulbs]) m.instanceMatrix.needsUpdate = true;
  };
};
export default piece;
