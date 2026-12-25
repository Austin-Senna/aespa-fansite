// For pieces laid out on the page: CSS pixels instead of world units, plus the lighting and small helpers they share.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Frame, Stage } from './index';
import { clamp, paint } from './kit';

// Soft white room reflections, made once per renderer. They go with it when the page closes and its context is dropped.
const rooms = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
function whiteRoom(renderer: THREE.WebGLRenderer) {
  let tex = rooms.get(renderer);
  if (!tex) { const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); tex = pm.fromScene(room, .04).texture; room.dispose(); pm.dispose(); rooms.set(renderer, tex); }
  return tex;
}

export function onPage({ scene, renderer, view, room, photo, px, hud }: Stage) {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; // keeps flat colours saturated
  scene.environment = whiteRoom(renderer); scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight('#fff', 1.6); key.position.set(.4, .8, 1); scene.add(new THREE.HemisphereLight('#fff', '#2a2438', .9), key);
  const page = new THREE.Group(); page.scale.setScalar(px); scene.add(page); // 1 unit = 1 CSS pixel, origin at the hero's centre, y up
  const w = view.w / px, open = { x: room.x / px, y: room.y / px, w: room.w / px, h: room.h / px }, column = w <= 900 && open.w < w * .9; // a phone with no strip above the photo:
  const left = (photo.x - photo.w / 2) / px + w / 2, right = w / 2 - (photo.x + photo.w / 2) / px, side = left > right ? -1 : 1; // the open area is then the wider margin beside it
  if (column) Object.assign(open, { w: Math.max(left, right), h: photo.h / px, x: side * (w - Math.max(left, right)) / 2, y: photo.y / px });
  const unit = Math.min(open.w, open.h) / 2;
  const slot = new THREE.Group(); slot.position.set(open.x, open.y, 0); slot.scale.setScalar(unit); page.add(slot); // the open area; 1 unit = half its shorter side
  // The pointer in page pixels. Left alone it drifts around the open area by itself.
  const at = (f: Frame) => f.idle ? { x: open.x + Math.sin(f.t * .7) * unit * .75, y: open.y + Math.sin(f.t * 1.13) * unit * .45 } : { x: f.x / px, y: f.y / px };
  return { page, slot, open, unit, column, side, w, h: view.h / px, bar: hud / px, at,
    // The same point as `group` sees it, kept within `reach` so far corners do not over-turn a piece.
    aim(f: Frame, group: THREE.Object3D, out: THREE.Vector3, reach = 2) { const p = at(f); group.worldToLocal(out.set(p.x * px, p.y * px, 0)); out.x = clamp(out.x, -reach, reach); out.y = clamp(out.y, -reach, reach); return out; } };
}

// Repeatable randomness by index, so a piece looks the same on every visit.
export const rnd = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
export const ease = (k: number) => 1 - (1 - clamp(k, 0, 1)) ** 3;
export const wet = (color: THREE.ColorRepresentation, extra: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, clearcoatRoughness: .1, ...extra });
export const lit = (color: THREE.ColorRepresentation, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false });

export function instanced(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, n: number) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; parent.add(m); return m; }
const scratch = new THREE.Object3D();
export function place(m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  scratch.position.set(x, y, z); scratch.rotation.set(rx, ry, rz); scratch.scale.set(sx, sy, sz); scratch.updateMatrix(); m.setMatrixAt(i, scratch.matrix);
}
// Soft round dots sized in screen pixels.
export function dots(parent: THREE.Object3D, n: number, color: THREE.ColorRepresentation, size: number, additive = false) {
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const map = paint(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map, transparent: true, depthWrite: false, sizeAttenuation: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); m.frustumCulled = false; parent.add(m);
  return { n, set(i: number, x: number, y: number, z = 0) { pos.set([x, y, z], i * 3); }, flush() { geo.attributes.position.needsUpdate = true; } };
}

// Slime running off the top bar. `quiet` marks a stretch, in page pixels, where it stays short because something stands under it.
export function drips(page: THREE.Object3D, mat: THREE.Material, n: number, w: number, h: number, bar: number, quiet = { x: 0, half: 0 }) {
  const necks = instanced(page, new THREE.CylinderGeometry(1, .55, 1, 14), mat, n), beads = instanced(page, new THREE.SphereGeometry(1, 20, 14), mat, n * 3), top = h / 2 - bar;
  return (t: number, scroll: number) => {
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - .5) * w + (rnd(i) - .5) * 30, short = Math.abs(x - quiet.x) < quiet.half, r = 6 + rnd(i, 1) * 15, s = (t * (.09 + rnd(i, 2) * .1) + rnd(i, 3)) % 1;
      const len = (20 + (short ? 0 : rnd(i, 4) ** 2 * h * .24)) * Math.min(1, s * 1.5) * (1 + scroll), fell = short ? 0 : Math.max(0, s - .66) * 3;
      place(necks, i, x, top - len / 2, -30, r * .7, len, r * .7); place(beads, i, x, top, -30, r * 2.4, r * 1.1, r); place(beads, n + i, x, top - len, -30, r * .72, r * (.9 + s * .4), r * .72);
      place(beads, n * 2 + i, x, top - len - fell * fell * h, -30, fell ? r * .5 : .001, fell ? r * .75 : .001, r * .5);
    }
    necks.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true;
  };
}
