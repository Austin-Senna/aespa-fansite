// Black volcanic rock round two lit blades. The pointer carries the light that shows the rock's faces.
import * as THREE from 'three';
import type { Piece } from '../index';
import { V, chrome, group, mesh } from '../kit';
import { dots, ease, instanced, lit, onPage, place, rnd } from '../page';

function rock(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 1), pos = g.attributes.position, v = V();
  // Displaced by position, not index, so shared corners stay joined.
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); v.multiplyScalar(.62 + rnd(Math.round(v.x * 9) + Math.round(v.y * 9) * 31 + Math.round(v.z * 9) * 977, seed) * .75); pos.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export const behind = true;
const piece: Piece = stage => {
  const { page, w, h, open, at } = onPage(stage), { lite, colors } = stage, left = open.x - open.w / 2;
  const stone = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: .42, metalness: .55, flatShading: true }), R = lite ? 24 : 56, fields = [1, 2, 3].map(s => instanced(page, rock(s), stone, R));
  const lamp = new THREE.PointLight(colors.b, 6, 0, 0), rim = new THREE.DirectionalLight(colors.glow, 3); rim.position.set(-1, .4, -.3); page.add(lamp); stage.scene.add(rim);
  // Built one unit long and scaled to the height of the open area. One blade in each of the era's two colours.
  const blades = [-1, 1].map(side => {
    const g = group(page), c = side < 0 ? colors.b : colors.glow;
    mesh(g, new THREE.OctahedronGeometry(1), lit(c)).scale.set(.018, .5, .01); mesh(g, new THREE.OctahedronGeometry(1), lit(c, .28)).scale.set(.05, .54, .02);
    mesh(g, new THREE.BoxGeometry(.125, .022, .03), chrome('#8a8d90', .3), [0, -.36, 0]); mesh(g, new THREE.CylinderGeometry(.013, .013, .19, 10), chrome('#4a4a50', .4), [0, -.46, 0]);
    return { g, side };
  });
  const embers = dots(page, lite ? 70 : 200, colors.b, 4, true);
  return f => {
    const { t, scroll } = f, p = at(f); lamp.position.set(p.x, p.y, 140);
    fields.forEach((m, s) => {
      for (let i = 0; i < R; i++) {
        const n = i + s * R, up = ease(t * .7 - rnd(n, 1) * .8);
        if (i < R * .65) { // the ground, heaped higher toward the edges
          const x = (rnd(n) - .5) * w * 1.1, z = 14 + rnd(n, 2) ** 2 * 60 * (.5 + Math.abs(x) / w * 1.6);
          place(m, i, x, -h / 2 + z * .25 - (1 - up) * 220 - scroll * 80 * rnd(n, 7), -40 - rnd(n, 3) * 160, z, z * (.8 + rnd(n, 4) * 1.6), z, rnd(n, 5), rnd(n, 6) * 6, rnd(n, 8) - .5);
        } else { // adrift in the open area, pushed apart by the scroll
          const u = rnd(n), z = (6 + rnd(n, 2) * 24) * (lite ? .7 : 1);
          place(m, i, left + (.04 + u * .92) * open.w + Math.sin(t * .3 + n) * 12 + (u - .5) * scroll * 400, open.y + (rnd(n, 4) - .5) * open.h * .8 * up + Math.sin(t * .7 + n) * 10, -40 - rnd(n, 3) * 160, z, z * 1.5, z, t * .2 * rnd(n, 5) + n, t * .25 + n, n);
        }
      }
      m.instanceMatrix.needsUpdate = true;
    });
    for (const { g, side } of blades) { g.scale.setScalar(open.h * .84); g.position.set(open.x + side * open.w * .22 + (p.x - open.x) * .03, open.y + Math.sin(t + side) * open.h * .02, 0); g.rotation.set(0, t * 1.2, side * -(.28 + scroll * 1.4) + (p.x - open.x) / w * .15); }
    for (let i = 0; i < embers.n; i++) embers.set(i, (rnd(i) - .5) * w + Math.sin(t + i) * 20, ((rnd(i, 1) + t * (.03 + rnd(i, 2) * .08)) % 1 - .5) * h); embers.flush();
  };
};
export default piece;
