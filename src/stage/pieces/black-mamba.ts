// A black snake coiled round the photo, in a neon garden under stars. It watches the pointer; scrolling tightens the coil.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, glow, horn, lerp, mesh, paint, group, sun, tube, smoothstep } from '../kit';
import { dots, instanced, lit, place, rnd, wet } from '../page';

const LIGHT = '#C24BFF', EYES = '#D8FF4A'; // the snake keeps its own colours, whatever the page's are
// Height of the coil over the photo, 0 at its foot and 1 at its top, by half turn. Half turns 0 to 1 and 2 to 3 cross in front, close to the lower
// and upper edge; the climb between them happens behind the photo, so the middle of the picture, where faces are, stays clear.
const HEIGHTS = [-.02, .07, .25, .85, .97, .99];
const climb = (half: number) => {
  const s = Math.min(3.999, Math.max(0, half + 1)), i = Math.min(3, Math.floor(s)), k = s - i, at = (n: number) => HEIGHTS[Math.max(0, n)], m0 = (at(i + 1) - at(i - 1)) / 2, m1 = (at(i + 2) - at(i)) / 2;
  return at(i) * (2 * k ** 3 - 3 * k * k + 1) + m0 * (k ** 3 - 2 * k * k + k) + at(i + 1) * (3 * k * k - 2 * k ** 3) + m1 * (k ** 3 - k * k);
};

const piece: Piece = ({ scene, camera, photo: p, view, lite, px }) => {
  sun(scene, -4, 6, 8, 3, '#e9d4ff'); sun(scene, 6, -4, 5, 4, LIGHT);
  const scales = paint(128, 128, c => {
    c.fillStyle = '#17131f'; c.fillRect(0, 0, 128, 128);
    for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) { const cx = x * 32 + (y % 2 ? 16 : 0) + 16, cy = y * 32 + 16; const g = c.createRadialGradient(cx - 5, cy, 1, cx, cy, 24); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#777'); g.addColorStop(1, '#000'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 20, cy); c.lineTo(cx, cy - 17); c.lineTo(cx + 20, cy); c.lineTo(cx, cy + 17); c.fill(); }
  }, [34, 3]);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#1b1622', metalness: .55, roughness: .32, bumpMap: scales, bumpScale: 5, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, clearcoat: .6 });
  const body = tube(lite ? 130 : 240, 16); mesh(scene, body.geo, skin).frustumCulled = false;
  const turns = 1.62, R = Math.min(.4, p.h * .055), thick = R / .4, out = Math.max(.15, Math.min(.75, view.w / 2 - Math.abs(p.x) - p.w / 2 - R * 1.3)); // how far the coil swings out past the photo; less on a phone, so the head stays on the page
  const path = (phase: number, squeeze: number, t: number) => (u: number, o: THREE.Vector3) => {
    const a = phase + u * turns * TAU, rx = p.w / 2 + out * squeeze, wave = Math.sin(u * 26 - t * 1.6) * .07, z = Math.sin(a) * 1.5 * squeeze;
    o.set(p.x + Math.cos(a) * (rx + wave), (p.y + p.h * (climb(a / Math.PI) - .5)) * (1 - z / camera.position.z) + wave, z); // the height is the one seen, so undo what perspective adds
  };
  const radius = (u: number) => R * smoothstep(u, -.02, .38) * lerp(1, .62, smoothstep(u, .88, 1));

  const head = group(scene), skull = new THREE.SphereGeometry(1, 40, 28), at = skull.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), snout = smoothstep(z, -.2, 1);
    at.setXYZ(i, x * lerp(.62, .34, snout) * (1 + .18 * Math.exp(-((z + .25) ** 2) * 8)), y * lerp(.36, .22, snout) + (y > 0 ? .05 * Math.exp(-((Math.abs(x) - .5) ** 2) * 14) : 0), z * .95); }
  skull.computeVertexNormals(); mesh(head, skull, skin);
  for (const s of [-1, 1]) { mesh(head, new THREE.SphereGeometry(.13, 20, 14), glow(EYES, 1.5), [s * .36, .16, .42]); mesh(head, new THREE.SphereGeometry(.07, 10, 8), glow('#000'), [s * .42, .17, .49]).scale.set(.5, 1.7, 1); }
  const tongue = group(head, [0, -.08, .85]); const red = glow('#ff2f6d', 1.4);
  mesh(tongue, horn([V(0, 0, 0), V(0, .02, .3), V(-.07, .05, .55)], .025, .008), red); mesh(tongue, horn([V(0, .02, .3), V(.02, .03, .4), V(.08, .05, .55)], .02, .008), red);

  // The garden grows along the foot of the hero, in CSS pixels: thin stems with lit bulbs.
  const page = group(scene, [0, 0, 0], px), w = view.w / px, h = view.h / px;
  const G = lite ? 30 : 80, stems = instanced(page, new THREE.CylinderGeometry(1, 1.6, 1, 6), wet('#3b1a66'), G), bulbs = instanced(page, new THREE.IcosahedronGeometry(1, 2), lit('#fff'), G), tints = ['#c35bff', '#ff4fb0', '#7cffb0', '#7a6bff'].map(c => new THREE.Color(c));
  for (let i = 0; i < G; i++) bulbs.setColorAt(i, tints[i % 4]);
  const stars = dots(page, lite ? 90 : 240, '#e8dcff', 4, true); for (let i = 0; i < stars.n; i++) stars.set(i, (rnd(i) - .5) * w * 1.2, (rnd(i, 1) - .35) * h * 1.1, -200); stars.flush();
  head.scale.setScalar(thick);
  const end = V(), look = V(), aim = V(p.x, p.y, 9);

  return ({ t, scroll, x, y }) => {
    const squeeze = lerp(1, .72, smoothstep(scroll, 0, .7)), f = path(-1.05 + Math.sin(t * .35) * .1 + scroll * .9, squeeze, t);
    body.write(f, radius); scales.offset.x = -t * .02;
    f(1, end); head.position.copy(end); head.position.z += .3;
    look.set(x, y, 7); aim.lerp(look, .06); head.lookAt(aim); head.rotateZ(Math.sin(t * .9) * .07);
    const flick = Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 13)); tongue.scale.set(1, 1, .15 + flick * 1.2);
    for (let i = 0; i < G; i++) {
      const x = (i / (G - 1) - .5) * w * 1.05, tall = (40 + rnd(i) * rnd(i, 2) * h * .3) * (1 + scroll * .5), sway = Math.sin(t * .9 + i) * 10, z = -60 - rnd(i, 3) * 200;
      place(stems, i, x + sway / 2, -h / 2 + tall / 2, z, 2, tall, 2, 0, 0, -sway / tall); place(bulbs, i, x + sway, -h / 2 + tall, z, (3 + rnd(i, 4) * 9) * (1 + .2 * Math.sin(t * 2 + i)));
    }
    stems.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = true;
  };
};
export default piece;
