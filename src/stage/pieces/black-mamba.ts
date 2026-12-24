// A black snake coiled round the photo in a garden of neon stalks. It watches the pointer; scrolling tightens the coil.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, V, glow, halo, horn, lerp, mesh, paint, group, rng, sun, tube, many, smoothstep } from '../kit';

const piece: Piece = ({ scene, photo: p, view, lite, colors }) => {
  sun(scene, -4, 6, 8, 3, '#e9d4ff'); sun(scene, 6, -4, 5, 4, colors.b);
  const scales = paint(128, 128, c => {
    c.fillStyle = '#17131f'; c.fillRect(0, 0, 128, 128);
    for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) { const cx = x * 32 + (y % 2 ? 16 : 0) + 16, cy = y * 32 + 16; const g = c.createRadialGradient(cx - 5, cy, 1, cx, cy, 24); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#777'); g.addColorStop(1, '#000'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - 20, cy); c.lineTo(cx, cy - 17); c.lineTo(cx + 20, cy); c.lineTo(cx, cy + 17); c.fill(); }
  }, [34, 3]);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#1b1622', metalness: .55, roughness: .32, bumpMap: scales, bumpScale: 5, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, clearcoat: .6 });
  const body = tube(lite ? 130 : 240, 16); mesh(scene, body.geo, skin).frustumCulled = false;
  const turns = 1.62, R = Math.min(.4, p.h * .055), thick = R / .4;
  const path = (phase: number, squeeze: number, t: number) => (u: number, o: THREE.Vector3) => {
    const a = phase + u * turns * TAU, rx = p.w / 2 + .75 * squeeze, wave = Math.sin(u * 26 - t * 1.6) * .07;
    o.set(p.x + Math.cos(a) * (rx + wave), p.y - p.h / 2 - .35 + u * (p.h + .15) + wave, Math.sin(a) * 1.5 * squeeze);
  };
  const radius = (u: number) => R * smoothstep(u, -.02, .38) * lerp(1, .62, smoothstep(u, .88, 1));

  const head = group(scene), skull = new THREE.SphereGeometry(1, 40, 28), at = skull.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), snout = smoothstep(z, -.2, 1);
    at.setXYZ(i, x * lerp(.62, .34, snout) * (1 + .18 * Math.exp(-((z + .25) ** 2) * 8)), y * lerp(.36, .22, snout) + (y > 0 ? .05 * Math.exp(-((Math.abs(x) - .5) ** 2) * 14) : 0), z * .95); }
  skull.computeVertexNormals(); mesh(head, skull, skin);
  for (const s of [-1, 1]) { mesh(head, new THREE.SphereGeometry(.13, 20, 14), glow(colors.glow, 1.5), [s * .36, .16, .42]); mesh(head, new THREE.SphereGeometry(.07, 10, 8), glow('#000'), [s * .42, .17, .49]).scale.set(.5, 1.7, 1); }
  const tongue = group(head, [0, -.08, .85]); const red = glow('#ff2f6d', 1.4);
  mesh(tongue, horn([V(0, 0, 0), V(0, .02, .3), V(-.07, .05, .55)], .025, .008), red); mesh(tongue, horn([V(0, .02, .3), V(.02, .03, .4), V(.08, .05, .55)], .02, .008), red);

  // The garden: stalks with lit bulbs along the lower edge.
  const r = rng(11), stalks: { g: THREE.Group; k: number }[] = [], tones = [colors.b, '#ff3fb4', '#6d5bff', colors.glow];
  for (let i = 0; i < (lite ? 12 : 26); i++) {
    const x = (r() - .5) * view.w * 1.05, z = -3 - r() * 4, h = 2 + r() * 3.4, c = tones[i % 4], g = group(scene, [x * (1 - z * .05), -5.6, z]), bend = (r() - .5) * 2;
    mesh(g, horn([V(), V(bend * .2, h * .5, 0), V(bend, h, .2), V(bend * 1.5, h * .9, .5)], .07, .03), glow(c, .55)); mesh(g, new THREE.SphereGeometry(.16 + r() * .16, 18, 12), glow(c, 1.6), [bend * 1.5, h * .9, .5]);
    const s = halo(c, 1.9, .55); s.position.set(bend * 1.5, h * .9, .5); g.add(s); stalks.push({ g, k: r() * 9 });
  }
  const motes = many(scene, new THREE.SphereGeometry(.035, 6, 5), glow(colors.glow, 1.5), lite ? 30 : 90), seeds = Array.from({ length: 90 }, () => [r() - .5, r(), r() * 6 - 4, r() * TAU]);
  head.scale.setScalar(thick);
  const end = V(), look = V(), aim = V(p.x, p.y, 9);

  return ({ t, scroll, x, y }) => {
    const squeeze = lerp(1, .72, smoothstep(scroll, 0, .7)), f = path(-1.05 + Math.sin(t * .35) * .1 + scroll * .9, squeeze, t);
    body.write(f, radius); scales.offset.x = -t * .02;
    f(1, end); head.position.copy(end); head.position.z += .3;
    look.set(x, y, 7); aim.lerp(look, .06); head.lookAt(aim); head.rotateZ(Math.sin(t * .9) * .07);
    const flick = Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 13)); tongue.scale.set(1, 1, .15 + flick * 1.2);
    for (const s of stalks) s.g.rotation.z = Math.sin(t * .7 + s.k) * .07 + (x - s.g.position.x) * -.004;
    motes.each((o, i) => { const s = seeds[i]; o.position.set(s[0] * view.w * 1.1 + Math.sin(t * .4 + s[3]) * .5, ((s[1] * 11 + t * .22) % 11) - 5.5, s[2]); o.scale.setScalar(.6 + .6 * Math.sin(t * 2 + s[3])); });
  };
};
export default piece;
