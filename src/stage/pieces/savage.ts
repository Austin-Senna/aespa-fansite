// A thorned chrome headpiece worn by the photo. Its spikes grow as the page scrolls and it turns with the pointer.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, chrome, group, horn, lerp, mesh, rng, sun, smoothstep, tube } from '../kit';

const piece: Piece = ({ scene, photo: p, lite }) => {
  sun(scene, 5, 8, 8, 2);
  const metal = chrome('#eef3fa', .06), crown = group(scene, [p.x, p.y + p.h / 2 - .1, 0]), r = rng(5);
  const rx = p.w / 2 + .32, rz = 1.35, at = (a: number, k = 1) => V(Math.cos(a) * rx * k, 0, Math.sin(a) * rz * k);
  for (const [dy, rad, amp] of [[0, .17, .08], [-.3, .085, .2], [.26, .07, .17]]) { const band = tube(150, 10); band.write((u, o) => { const a = u * TAU; o.copy(at(a)); o.y = dy + Math.sin(a * 9 + dy * 20) * amp; }, () => rad); mesh(crown, band.geo, metal); }
  const n = lite ? 18 : 24, spikes: { g: THREE.Group; k: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + .1, tall = i % 4 === 0 ? 1.75 : i % 2 ? .75 : 1.15, h = tall * (.85 + r() * .4), base = at(a), out = at(a).normalize(), curl = (r() - .5) * .9, g = group(crown, [base.x, 0, base.z]);
    const tip = V(out.x * h * .55 + curl * .5, h, out.z * h * .5), mid = V(out.x * h * .5, h * .4, out.z * h * .5);
    mesh(g, horn([V(0, -.1, 0), mid, tip], .17 + tall * .05, .002), metal);
    mesh(g, horn([mid, V(mid.x + curl, mid.y + .15, mid.z), V(mid.x + curl * 1.5, mid.y + .55, mid.z + .1)], .1, .002, 10, 6), metal);
    if (i % 2 === 0) mesh(g, horn([V(0, 0, 0), V(out.x * .22, -.35, out.z * .2), V(curl * .3, -.7 - r() * .7, out.z * .1)], .12, .002, 10, 6), metal);
    spikes.push({ g, k: r() });
  }
  return ({ t, scroll, x, y }) => {
    const grow = lerp(.95, 1.7, smoothstep(scroll, 0, .6));
    for (const { g, k } of spikes) { const s = smoothstep(t * 1.1 - k * .9, 0, 1), over = 1 + Math.sin(Math.min(1, s) * Math.PI) * .25; g.scale.set(lerp(.4, 1, s), grow * s * over + .001, lerp(.4, 1, s)); g.rotation.z = Math.sin(t * 1.2 + k * 9) * .025; }
    crown.rotation.set(.2 + y * -.012, Math.sin(t * .25) * .22 + x * .045, Math.sin(t * .6) * .02); crown.position.y = p.y + p.h / 2 - .1 + Math.sin(t * .8) * .05;
  };
};
export default piece;
