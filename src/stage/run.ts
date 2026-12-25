import * as THREE from 'three';
import { HEIGHT, type Frame, type Piece, type Rect, type Stage } from './index';
import { studio } from './kit';

const FOV = 32;

export function run(canvas: HTMLCanvasElement, piece: Piece, behind: boolean): () => void {
  const hero = canvas.parentElement!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return () => {}; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const css = getComputedStyle(document.documentElement), v = (n: string) => css.getPropertyValue(n).trim();
  const colors = { a: v('--era-a'), b: v('--era-b'), glow: v('--era-glow'), ink: v('--ink') };
  const env = studio(renderer, colors);

  let stage: Stage, update: (f: Frame) => void = () => {}, box = hero.getBoundingClientRect();
  const start = performance.now(); let last = start, raf = 0, visible = true;
  let quality = 1, slow = 0, seenFrames = 0; // resolution steps down while frames run late
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, speed: 0, at: -Infinity, down: false, pressed: false, drag: 0, lastX: 0 };

  const pixels = () => Math.min(devicePixelRatio, lite ? 1.25 : 1.5) * quality;
  function pace(dt: number) {
    slow = slow * .97 + (dt > .021 ? .03 : 0);
    if (++seenFrames > 90 && slow > .4 && quality > .5) { quality -= .2; slow = 0; seenFrames = 0; renderer.setPixelRatio(pixels()); }
  }

  function build() {
    if (stage) dispose(stage.scene);
    box = hero.getBoundingClientRect();
    const unit = HEIGHT / box.height, w = box.width * unit;
    const world = (r: { left: number; top: number; width: number; height: number }): Rect => ({ x: (r.left - box.left + r.width / 2) * unit - w / 2, y: HEIGHT / 2 - (r.top - box.top + r.height / 2) * unit, w: r.width * unit, h: r.height * unit });
    renderer.setPixelRatio(pixels()); renderer.setSize(box.width, box.height, false);
    const scene = new THREE.Scene(); scene.environment = env;
    const depth = HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const camera = new THREE.PerspectiveCamera(FOV, box.width / box.height, .5, 90); camera.position.z = depth;
    const frame = hero.querySelector('.photo .frame'), p = frame?.getBoundingClientRect();
    const photo = p ? world(p) : { x: 0, y: 0, w: 0, h: 0 };
    if (p && !behind) { // writes depth but no colour, so objects behind the photo are hidden by it
      const mask = new THREE.Mesh(new THREE.PlaneGeometry(photo.w * .985, photo.h * .985), new THREE.MeshBasicMaterial({ colorWrite: false }));
      mask.position.set(photo.x, photo.y, 0); mask.renderOrder = -10; scene.add(mask);
    }
    stage = { scene, camera, view: { w, h: HEIGHT }, photo, room: world(freeRoom(p)), colors, lite, px: unit, hud: (document.querySelector('.hud')?.getBoundingClientRect().height ?? 0) * unit, renderer };
    update = piece(stage);
    if (still) for (let i = 0; i < 60; i++) update({ t: 6, dt: .05, scroll: .25, x: 0, y: 0, speed: 0, idle: true, down: false, pressed: false, pressX: 0, drag: 0 }); // let eased values settle
    frameAt(performance.now());
  }

  // The tallest gap in the column beside the photo, between the bar, the title and the facts. On phones, the strip above them.
  function freeRoom(p?: DOMRect) {
    const hud = document.querySelector('.hud')?.getBoundingClientRect().height ?? 0;
    const texts = [...hero.querySelectorAll('[data-keep]')].map(e => e.getBoundingClientRect());
    const stacked = innerWidth <= 900;
    if (stacked && p) {
      const ends = Math.min(p.top, ...texts.map(r => r.top)), clear = ends - box.top - hud;
      if (clear > 90) return { left: box.left, top: box.top + hud, width: box.width, height: clear };
      const s = box.width * .42; return { left: p.left > box.left + box.width - p.right ? p.left - s * .25 : p.right - s * .7, top: p.top + p.height * .45, width: s, height: s };
    }
    let left = 0, right = box.width;
    if (p) { if (p.left - box.left > box.width - (p.right - box.left)) right = p.left - box.left; else left = p.right - box.left; }
    const marks = [hud, ...texts.filter(r => r.left < box.left + right && r.right > box.left + left).flatMap(r => [r.top - box.top, r.bottom - box.top]), box.height].sort((a, b) => a - b);
    let top = hud, height = 0;
    for (let i = 0; i < marks.length - 1; i++) {
      const gap = marks[i + 1] - marks[i], mid = box.top + (marks[i] + marks[i + 1]) / 2;
      if (gap > height && !texts.some(r => r.top < mid && r.bottom > mid)) { top = marks[i]; height = gap; }
    }
    return { left: box.left + left, top: box.top + top, width: right - left, height };
  }

  function frameAt(now: number) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    pace(dt);
    const k = 1 - Math.exp(-dt * 7), dx = (pointer.tx - pointer.x) * k, dy = (pointer.ty - pointer.y) * k;
    pointer.x += dx; pointer.y += dy;
    pointer.speed += (Math.min(1, Math.hypot(dx, dy) / Math.max(dt, .001) / 14) - pointer.speed) * .12;
    const scroll = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / box.height));
    update({ t: still ? 6 : (now - start) / 1000, dt, scroll: still ? .25 : scroll, x: pointer.x, y: pointer.y, speed: pointer.speed, idle: still || now - pointer.at > 4000, down: pointer.down, pressed: pointer.pressed, pressX: pointer.tx, drag: pointer.drag });
    pointer.pressed = false; pointer.drag = 0;
    renderer.render(stage.scene, stage.camera);
  }
  const loop = (now: number) => { frameAt(now); raf = requestAnimationFrame(loop); };
  const wake = () => { cancelAnimationFrame(raf); if (!still && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const move = (e: PointerEvent) => { if (pointer.down) pointer.drag += e.clientX - pointer.lastX; pointer.lastX = e.clientX; pointer.at = performance.now(); const top = hero.getBoundingClientRect().top; pointer.tx = (e.clientX / box.width - .5) * stage.view.w; pointer.ty = (.5 - (e.clientY - top) / box.height) * HEIGHT; };
  const press = (e: PointerEvent) => { if (e.button || (e.target as Element).closest('a,button,figure,.facts')) return; pointer.down = pointer.pressed = true; move(e); pointer.drag = 0; };
  const release = () => { pointer.down = false; };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  let timer = 0; const sized = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => { const r = hero.getBoundingClientRect(); if (Math.abs(r.width - box.width) > 1 || Math.abs(r.height - box.height) > 1) build(); }, 150); });

  build(); canvas.classList.add('on');
  seen.observe(hero); sized.observe(hero);
  addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', wake);
  hero.addEventListener('pointerdown', press); addEventListener('pointerup', release); addEventListener('pointercancel', release);
  return () => {
    cancelAnimationFrame(raf); clearTimeout(timer); seen.disconnect(); sized.disconnect();
    removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', wake);
    hero.removeEventListener('pointerdown', press); removeEventListener('pointerup', release); removeEventListener('pointercancel', release);
    dispose(stage.scene); env.dispose(); renderer.dispose(); renderer.forceContextLoss();
  };
}

function dispose(scene: THREE.Scene) {
  scene.traverse(o => {
    const m = o as THREE.Mesh; m.geometry?.dispose();
    for (const mat of [m.material].flat().filter(Boolean)) { for (const val of Object.values(mat)) if (val instanceof THREE.Texture) val.dispose(); mat.dispose(); }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}
