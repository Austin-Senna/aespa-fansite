// The Giant: the photo stands over a night city. Cars run through the streets and a helicopter circles its head.
import * as THREE from 'three';
import type { Piece } from '../index';
import { TAU, chrome, glow, gloss, group, halo, lerp, many, mesh, paint, rng, smoothstep, sun } from '../kit';
import { dots } from '../page';

const piece: Piece = ({ scene, camera, view, photo: p, colors, lite, px }) => {
  sun(scene, -6, 6, 6, 1.6, '#6f8fce'); scene.add(new THREE.HemisphereLight('#33466e', '#140a12', .9)); const street = new THREE.PointLight(colors.b, 140, 22); street.position.set(p.x, -3.5, 4); scene.add(street);
  const r = rng(17), city = group(scene, [0, -5.1, 0]);

  // One street grid in rows, nearest first so hidden walls are never shaded. Each row reaches just past the edges of the view; a block the photo would hide is left out.
  const eye = camera.position.z, blocks: { x: number; z: number; w: number; h: number; k: number }[] = [];
  for (const [z, step, low, high] of lite ? [[2.1, 1.15, .4, .8], [1.1, 1.15, .6, 1.3], [-2, 1.2, 1.3, 3.4], [-6, 1.45, 2.8, 5.6]] : [[2.1, 1.15, .4, .8], [1.1, 1.15, .6, 1.3], [-1.7, 1.2, 1.2, 3], [-4, 1.35, 2, 4.2], [-7, 1.6, 3, 6.4]]) {
    const depth = (eye - z) / eye, n = Math.ceil(view.w * depth / step) + 1;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * step + (r() - .5) * step * .3, w = step * (.66 + r() * .3), h = lerp(low, high, r() ** 1.6), k = r();
      const hidden = z < 0 && Math.abs(x / depth - p.x) + w / 2 / depth < p.w / 2 - .15 && (h * 1.8 - 5.1) / depth < p.y + p.h / 2; // 1.8: how far scrolling stretches it
      if (!hidden) blocks.push({ x, z: z + (r() - .5) * .5, w, h, k });
    }
  }
  // Every lit window on every wall comes from one small tile of twenty by twenty, which each block enters at its own place.
  const TILE = 20, windows = paint(TILE * 12, TILE * 12, c => { const q = rng(86); c.fillStyle = '#000'; c.fillRect(0, 0, TILE * 12, TILE * 12); for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const v = q(); if (v > .66) { c.fillStyle = v > .95 ? '#ff5a4a' : v > .8 ? '#ffe2a0' : '#c98f4a'; c.fillRect(x * 12 + 3, y * 12 + 3, 6, 7); } } }, [1, 1]);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), uv = box.attributes.uv; for (let i = 8; i < 16; i++) uv.setXY(i, 0, 0); // roofs and floors are dark
  const panes = new Float32Array(blocks.length * 4); blocks.forEach((b, i) => panes.set([Math.round(b.w * 10) / TILE, Math.max(4, Math.round(b.h * 7)) / TILE, Math.floor(r() * TILE) / TILE, Math.floor(r() * TILE) / TILE], i * 4));
  box.setAttribute('panes', new THREE.InstancedBufferAttribute(panes, 4));
  const wall = new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#fff', emissiveMap: windows, emissiveIntensity: 1.05 });
  wall.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 panes;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvEmissiveMapUv=uv*panes.xy+panes.zw;'); };
  const towers = many(city, box, wall, blocks.length), tint = new THREE.Color(); blocks.forEach((b, i) => towers.mesh.setColorAt(i, tint.set('#141b2b').lerp(new THREE.Color('#2a2440'), b.k)));
  let shownRise = -1, shownUp = -1; // the city is written again only while it grows or the page scrolls

  mesh(city, new THREE.PlaneGeometry(60, 40), new THREE.MeshLambertMaterial({ color: '#0a0d16' }), [0, 0, -8], [-Math.PI / 2, 0, 0]);
  // Cars: all bodies in one mesh, all lamps in another, all headlight glows in a third.
  const cars = Array.from({ length: lite ? 4 : 9 }, (_, i) => ({ z: [.35, 2.85, 3.2][i % 3], v: (1.1 + r() * 1.2) * (i % 2 ? -1 : 1), o: r() * 30, x: 0 })), S = .34;
  const bodies = many(city, new THREE.BoxGeometry(1, 1, 1), gloss('#fff'), cars.length * 2), lamps = many(city, new THREE.SphereGeometry(.09 * S, 8, 6), glow('#fff'), cars.length * 4), beams = dots(city, cars.length, '#ffd98a', .5 / px, true);
  cars.forEach((_, i) => { tint.set(i % 3 ? '#20242e' : '#e01b22'); bodies.mesh.setColorAt(i * 2, tint); bodies.mesh.setColorAt(i * 2 + 1, tint); for (let j = 0; j < 4; j++) lamps.mesh.setColorAt(i * 4 + j, j < 2 ? tint.set('#fff3c8').multiplyScalar(3) : tint.set('#ff2222').multiplyScalar(2.4)); });
  const heli = group(scene, [0, 0, 0], .62), body = gloss('#11141c'); mesh(heli, new THREE.SphereGeometry(.42, 24, 16), body).scale.set(1.35, .9, .85); mesh(heli, new THREE.CylinderGeometry(.09, .04, 1.4, 10), body, [-1.1, .08, 0], [0, 0, Math.PI / 2]); mesh(heli, new THREE.BoxGeometry(.05, .5, .05), body, [-1.75, .2, 0]); for (const z of [-.3, .3]) mesh(heli, new THREE.CylinderGeometry(.025, .025, 1.2, 6), chrome('#888'), [0, -.5, z], [0, 0, Math.PI / 2]);
  const rotor = group(heli, [0, .48, 0]); mesh(rotor, new THREE.BoxGeometry(2.7, .02, .1), chrome('#aab')); mesh(rotor, new THREE.BoxGeometry(.1, .02, 2.7), chrome('#aab')); const blink = halo('#ff3030', .9, 1); blink.position.set(-1.8, .4, 0); heli.add(blink);
  const coneGeo = new THREE.ConeGeometry(.75, 4.2, 40, 1, true).translate(0, -2.1, 0), cone = mesh(scene, coneGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;void main(){d=-position.y/4.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(1.,.93,.75,(1.-d)*.38);}' }));
  const down = new THREE.Vector3(0, -1, 0), to = new THREE.Vector3();
  return ({ t, scroll, x, y }) => {
    const rise = 1 - Math.exp(-t * 1.5), up = smoothstep(scroll, 0, .8);
    if (up !== shownUp || (rise > shownRise && shownRise < .999)) {
      towers.each((o, i) => { const b = blocks[i], g = smoothstep(rise * 1.5 - b.k * .5, 0, 1); o.position.set(b.x, 0, b.z); o.scale.set(b.w, Math.max(.01, b.h * g * (1 + up * .8)), b.w); }); shownRise = rise; shownUp = up;
    }
    const s = view.w * .62; for (const c of cars) c.x = ((c.o + t * c.v) % (s * 2) + s * 2) % (s * 2) - s;
    bodies.each((o, i) => { const c = cars[i >> 1], roof = i & 1, way = Math.sign(c.v); o.position.set(c.x - way * roof * .1 * S, .13 + roof * .28 * S, c.z); o.scale.set((roof ? .85 : 1.7) * S, (roof ? .28 : .3) * S, (roof ? .66 : .75) * S); });
    lamps.each((o, i) => { const c = cars[i >> 2], way = Math.sign(c.v); o.position.set(c.x + (i & 2 ? -way : way) * .86 * S, .13, c.z + (i & 1 ? .25 : -.25) * S); });
    cars.forEach((c, i) => beams.set(i, c.x + Math.sign(c.v) * S, .13, c.z + .07)); beams.flush();
    const a = t * .55; // the whole circle lies behind the photo, so neither the helicopter nor its light crosses a face
    heli.position.set(p.x + Math.cos(a) * (p.w / 2 + 1.3), p.y + p.h * .3 + Math.sin(t * .9) * .25 + up * 1.5, Math.sin(a) * 2 - 2.6); heli.rotation.set(.12 * Math.cos(a), -a - Math.PI / 2 + Math.PI, .1); rotor.rotation.y = t * 38; blink.material.opacity = Math.sin(t * 7) > .4 ? 1 : 0;
    cone.position.copy(heli.position); to.set(lerp(p.x, x, .6), Math.min(y, p.y), -1.8).sub(heli.position).normalize(); cone.quaternion.setFromUnitVectors(down, to);
    city.rotation.y = x * .004; city.position.y = -5.1 + up * .5; street.intensity = 120 + Math.sin(t * TAU * .2) * 30;
  };
};
export default piece;
