// Shared materials, shapes and small helpers for the set pieces. Everything is generated here; no model or texture files.
import * as THREE from 'three';

export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

// Studio reflections: a dim room in the era colour with white strip lights and one light in the accent colour.
export function studio(renderer: THREE.WebGLRenderer, c: { a: string; b: string }): THREE.Texture {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20), new THREE.MeshBasicMaterial({ color: new THREE.Color(c.a).lerp(new THREE.Color('#8a8f99'), .45).multiplyScalar(.55), side: THREE.BackSide })));
  const strip = (color: THREE.ColorRepresentation, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  strip('#fff', 9, 9, 3, 0, 12, 3); strip('#fff', 7, 2, 12, -11, 2, 5); strip('#fff', 5, 2, 9, 9, 3, 9); strip(c.b, 6, 6, 6, 11, -3, -6); strip('#fff', 3, 10, 1.4, 0, -8, 9);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, .03).texture;
  pm.dispose(); s.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose(); });
  return tex;
}

export const chrome = (color: THREE.ColorRepresentation = '#e8ecf2', roughness = .1) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
export const gloss = (color: THREE.ColorRepresentation, extra: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: 1, clearcoatRoughness: .12, ...extra });
export const matte = (color: THREE.ColorRepresentation) => new THREE.MeshStandardMaterial({ color, roughness: .8 });
export const glow = (color: THREE.ColorRepresentation, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false });

export function sun(scene: THREE.Scene, x: number, y: number, z: number, power = 2.5, color: THREE.ColorRepresentation = '#fff') { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); return l; }

export function mesh<M extends THREE.Material | THREE.Material[]>(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: M, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); parent.add(m); return m;
}
export function group(parent: THREE.Object3D, pos: [number, number, number] = [0, 0, 0], scale = 1) { const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(scale); parent.add(g); return g; }

// A texture drawn with canvas 2D.
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export function halo(color: string, size: number, opacity = 1) {
  const tex = paint(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, color); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s;
}

// A tube whose radius follows `radius(u)`. `write` can be called again to move it.
export function tube(rings: number, sides: number) {
  const geo = new THREE.BufferGeometry(), n = (rings + 1) * (sides + 1);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) {
    const k = i * (sides + 1) + j; uv[k * 2] = i / rings; uv[k * 2 + 1] = j / sides;
    if (i < rings && j < sides) idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const p = V(), q = V(), tan = V(), side = V(), up = V(), ref = V(0, 1, .2).normalize();
  const write = (at: (u: number, out: THREE.Vector3) => void, radius: (u: number) => number) => {
    side.set(1, 0, 0);
    for (let i = 0; i <= rings; i++) {
      const u = i / rings; at(u, p); at(Math.min(1, u + .004), q); if (u > .995) { at(u - .004, q); tan.subVectors(p, q); } else tan.subVectors(q, p); tan.normalize();
      side.addScaledVector(tan, -side.dot(tan)); if (side.lengthSq() < 1e-6) side.crossVectors(tan, ref); side.normalize(); up.crossVectors(tan, side);
      const r = radius(u);
      for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (sides + 1) + j) * 3;
        const nx = side.x * c + up.x * s, ny = side.y * c + up.y * s, nz = side.z * c + up.z * s;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; pos[k] = p.x + nx * r; pos[k + 1] = p.y + ny * r; pos[k + 2] = p.z + nz * r; }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  };
  return { geo, write };
}
export function horn(points: THREE.Vector3[], r0: number, r1 = 0, rings = 14, sides = 7) {
  const curve = new THREE.CatmullRomCurve3(points), t = tube(rings, sides); t.write((u, o) => curve.getPoint(u, o), u => lerp(r0, r1, u ** .8)); return t.geo;
}

export function shape(draw: (s: THREE.Shape) => void, depth: number, bevel = .05, steps = 4) {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: steps, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g;
}
export const heart = (size: number, depth: number, bevel: number) => shape(s => { const k = size; s.moveTo(0, -.9 * k); s.bezierCurveTo(-.3 * k, -.55 * k, -1 * k, -.15 * k, -1 * k, .35 * k); s.bezierCurveTo(-1 * k, .95 * k, -.2 * k, 1 * k, 0, .45 * k); s.bezierCurveTo(.2 * k, 1 * k, 1 * k, .95 * k, 1 * k, .35 * k); s.bezierCurveTo(1 * k, -.15 * k, .3 * k, -.55 * k, 0, -.9 * k); }, depth, bevel, 6);

// Many copies of one mesh, moved through a scratch object.
export function many(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, n: number) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; parent.add(m);
  const o = new THREE.Object3D();
  return { mesh: m, each(fn: (o: THREE.Object3D, i: number) => void) { for (let i = 0; i < n; i++) { fn(o, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
export const fit = (r: { w: number; h: number }, w: number, h: number) => Math.min(r.w / w, r.h / h);
/** An unseen pane in front of the photo: whatever leans or drifts across the picture, up to 6 units nearer, is hidden there and so never covers a face. */
export const shield = (scene: THREE.Object3D, camera: THREE.Camera, photo: { x: number; y: number; w: number; h: number }, near = 6) => { const k = (camera.position.z - near) / camera.position.z, pane = mesh(scene, new THREE.PlaneGeometry(photo.w * k, photo.h * k), new THREE.MeshBasicMaterial({ colorWrite: false }), [photo.x * k, photo.y * k, near]); pane.renderOrder = -9; return pane; };
