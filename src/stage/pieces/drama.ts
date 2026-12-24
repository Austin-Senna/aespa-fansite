// The Giant: the photo stands over a night city. Cars run through the streets and a helicopter circles its head.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, chrome, glow, gloss, group, halo, lerp, many, mesh, paint, rng, smoothstep, sun } from '../kit';

const piece: Piece = ({ scene, view, photo: p, colors, lite }) => {
  sun(scene, -6, 6, 6, 1.1, '#6f8fce'); const street = new THREE.PointLight(colors.b, 140, 22); street.position.set(p.x, -3.5, 4); scene.add(street);
  const r = rng(17), windows = (seed: number) => paint(128, 256, c => { const q = rng(seed); c.fillStyle = '#000'; c.fillRect(0, 0, 128, 256); for (let y = 6; y < 252; y += 12) for (let x = 6; x < 124; x += 12) { const v = q(); if (v > .68) { c.fillStyle = v > .95 ? '#ff5a4a' : v > .8 ? '#ffe2a0' : '#c98f4a'; c.fillRect(x, y, 7, 7); } } });
  const city = group(scene, [0, -5.1, 0]), kinds = 4, each = lite ? 22 : 62;
  const blocks = Array.from({ length: kinds }, (_, k) => {
    const lit = windows(k * 77 + 9), geo = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
    const m = many(city, geo, new THREE.MeshStandardMaterial({ color: '#141b2b', roughness: .5, metalness: .4, emissive: '#fff', emissiveMap: lit, emissiveIntensity: 1.05 }), each);
    return { m, d: Array.from({ length: each }, (_, i) => { const front = i % 3 === 0, z = front ? .9 + r() * 1.6 : -1.2 - r() * 8, x = (r() - .5) * view.w * (front ? .95 : 1.7), tall = front ? .5 + r() * .85 : 1.2 + r() * 3.4 * (r() > .8 ? 1.5 : 1); return { x, z, w: .5 + r() * .55, h: tall, k: r() }; }) };
  });
  mesh(city, new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#0a0d16', roughness: .35, metalness: .5 }), [0, 0, -8], [-Math.PI / 2, 0, 0]);
  const cars = Array.from({ length: lite ? 4 : 9 }, (_, i) => { const g = group(city, [0, .13, 0], .34); const red = i % 3 === 0; const m = gloss(red ? '#e01b22' : '#20242e'); mesh(g, new THREE.BoxGeometry(1.7, .3, .75), m); mesh(g, new THREE.BoxGeometry(.85, .28, .66), m, [-.1, .28, 0]); for (const z of [-.25, .25]) { mesh(g, new THREE.SphereGeometry(.09), glow('#fff3c8', 3), [.86, 0, z]); mesh(g, new THREE.SphereGeometry(.08), glow('#ff2222', 2.4), [-.86, 0, z]); } const h = halo('#ffe3a0', 1.6, .8); h.position.set(1, 0, .2); g.add(h); return { g, z: [.55, 2.75, 3.15][i % 3], v: (1.1 + r() * 1.2) * (i % 2 ? -1 : 1), o: r() * 30 }; });
  const heli = group(scene, [0, 0, 0], .62), body = gloss('#11141c'); mesh(heli, new THREE.SphereGeometry(.42, 24, 16), body).scale.set(1.35, .9, .85); mesh(heli, new THREE.CylinderGeometry(.09, .04, 1.4, 10), body, [-1.1, .08, 0], [0, 0, Math.PI / 2]); mesh(heli, new THREE.BoxGeometry(.05, .5, .05), body, [-1.75, .2, 0]); for (const z of [-.3, .3]) mesh(heli, new THREE.CylinderGeometry(.025, .025, 1.2, 6), chrome('#888'), [0, -.5, z], [0, 0, Math.PI / 2]);
  const rotor = group(heli, [0, .48, 0]); mesh(rotor, new THREE.BoxGeometry(2.7, .02, .1), chrome('#aab')); mesh(rotor, new THREE.BoxGeometry(.1, .02, 2.7), chrome('#aab')); const blink = halo('#ff3030', .9, 1); blink.position.set(-1.8, .4, 0); heli.add(blink);
  const coneGeo = new THREE.ConeGeometry(.75, 4.2, 40, 1, true).translate(0, -2.1, 0), cone = mesh(scene, coneGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;void main(){d=-position.y/4.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(1.,.93,.75,(1.-d)*.38);}' }));
  const down = new THREE.Vector3(0, -1, 0), to = new THREE.Vector3();
  return ({ t, scroll, x, y }) => {
    const rise = 1 - Math.exp(-t * 1.5), up = smoothstep(scroll, 0, .8);
    blocks.forEach(({ m, d }) => m.each((o, i) => { const b = d[i], g = smoothstep(rise * 1.5 - b.k * .5, 0, 1); o.position.set(b.x, 0, b.z); o.scale.set(b.w, Math.max(.01, b.h * g * (1 + up * .8)), b.w); }));
    cars.forEach(c => { const s = view.w * .62; c.g.position.set(((c.o + t * c.v) % (s * 2) + s * 2) % (s * 2) - s, .13, c.z); c.g.rotation.y = c.v < 0 ? Math.PI : 0; });
    const a = t * .55; heli.position.set(p.x + Math.cos(a) * (p.w / 2 + 1.3), p.y + p.h * .3 + Math.sin(t * .9) * .25 + up * 1.5, Math.sin(a) * 2.2); heli.rotation.set(.12 * Math.cos(a), -a - Math.PI / 2 + Math.PI, .1); rotor.rotation.y = t * 38; blink.material.opacity = Math.sin(t * 7) > .4 ? 1 : 0;
    cone.position.copy(heli.position); to.set(lerp(p.x, x, .6), Math.min(y, p.y), 1).sub(heli.position).normalize(); cone.quaternion.setFromUnitVectors(down, to);
    city.rotation.y = x * .004; city.position.y = -5.1 + up * .5; street.intensity = 120 + Math.sin(t * TAU * .2) * 30;
  };
};
export default piece;
