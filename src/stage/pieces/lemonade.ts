// LEMONADE: the photo shoot's table. An iced lemonade under a domed lid with a pink straw stands on the right, slime cans on the left, one tipped and leaking,
// with lemon wheels and ice between them and slime running off the top bar. Press near the cup or the cans to nudge them, drag to turn the cup;
// scrolling tips the cup while the lemonade inside stays level.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece } from '../index';
import { TAU, chrome, clamp, group, horn, matte, mesh, paint, V } from '../kit';
import { drips, instanced, lit, onPage, place, rnd, wet } from '../page';

// The cup is a straight cone: BASE wide at its foot, wider by FLARE per unit of height. FILL is the height of the lemonade, WALL the gap between it and the outside.
const BASE = .35, FLARE = .125, TALL = 1.2, FILL = .93, WALL = .018, SEG = 56;

// Clear plastic without a refraction pass: see-through face on, denser at the edges, opaque where it catches a light. The edge darkens to `shade`, so it reads on pale pages too.
function clear(color: number, shade: number, body: number, edge: number, extra: THREE.MeshPhysicalMaterialParameters = {}, streak = 0) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: .07, transparent: true, depthWrite: false, ...extra }), s = new THREE.Color(shade).toArray().map(n => n.toFixed(4)).join();
  const code = `float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
    float streak=${streak.toFixed(3)}*(smoothstep(.07,.03,abs(normal.x+.6))+.6*smoothstep(.03,.01,abs(normal.x+.76))+.5*smoothstep(.035,.015,abs(normal.x-.7)));
    float shine=min(1.,dot(totalSpecular,vec3(.4)));
    gl_FragColor=vec4(mix(outgoingLight,vec3(${s}),smoothstep(.35,1.,rim)*.7)+streak,clamp(${body.toFixed(3)}+${edge.toFixed(3)}*rim+shine+streak,0.,1.));`;
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', code); }; m.customProgramCacheKey = () => code;
  return m;
}
// A sheet of quads wrapped round the cup's axis, `rows` rings deep. Its points are set every frame.
function sheet(rows: number) {
  const g = new THREE.BufferGeometry(), index: number[] = [], normal: number[] = [], W = SEG + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i <= SEG; i++) { const a = i / SEG * TAU; normal.push(Math.sin(a), 0, Math.cos(a)); if (i < SEG && j < rows - 1) { const q = j * W + i; index.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); } }
  g.setIndex(index); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rows * W * 3), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  return { g, set(j: number, i: number, r: number, y: number) { const a = i / SEG * TAU; g.attributes.position.setXYZ(j * W + i, Math.sin(a) * r, y, Math.cos(a) * r); } };
}

export const behind = true;
const piece: Piece = stage => {
  const { page, w, h, bar, open, at: pointer } = onPage(stage), { colors, lite } = stage;
  // On wide screens the photo splits the open space: cans in the left column, cup in the right one. On phones both share the strip above the photo.
  const strip = open.w > w * .9, S = Math.min(open.w / 1.75, open.h / 2.35), half = stage.photo.w / stage.px / 2, floor = open.y - S, s = S * .8; // S: pixels per unit of the cup
  // [side, distance out from the photo's edge as a share of the open area, height above the table, depth, size, 1 = ice, tilt]
  const scatter = strip ? [[-1, .02, .3, -60, .16, 0, .4], [1, -.62, .1, 40, .16, 1, .2], [-1, -.05, 1.5, -90, .13, 0, 1], [1, -.5, 1.3, -120, .12, 1, 2]]
    : [[-1, .02, .19, -90, .21, 0, .2], [-1, .13, .1, 30, .16, 1, .5], [-1, .17, 1.02, -200, .14, 0, .9], [-1, .34, 1.72, -120, .15, 1, .4], [-1, .6, 1.42, -160, .16, 0, 2.2], [-1, .95, 1.25, -240, .12, 1, 1.1],
      [1, .03, .19, -90, .21, 0, 1.4], [1, .14, .08, 50, .16, 1, .9], [1, .08, 1.3, -200, .13, 1, .3], [1, .18, .82, -160, .15, 0, .7]];
  const at = { floor, cup: { x: strip ? open.x + w * .24 : open.x, y: floor }, cans: { x: (strip ? open.x - w * .24 : -open.x) - .46 * s, y: floor + .16 * s, s },
    loose: scatter.map(([side, u, y, z, size, kind, tilt]) => [side * (half + u * open.w), y * S, z, size * S, kind, tilt]) };
  const table = group(page, [at.cup.x, at.cup.y, 0], S), cup = group(table), turn = group(cup); table.rotation.x = .24; // table: seen a little from above. cup: tips. turn: spins.
  const over = (m: THREE.Mesh, order: number) => { m.renderOrder = order; m.frustumCulled = false; return m; };

  // Cup, lid and straw.
  const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 72);
  const wall = lathe([[0, .015], [BASE - .03, .015], [BASE - .01, 0], [BASE, .02], [BASE + FLARE * TALL, TALL]]);
  const dome = lathe([[.5, TALL + .06], ...Array.from({ length: 22 }, (_, i): [number, number] => { const a = i / 21 * 1.36; return [Math.cos(a) * .49, TALL + .07 + Math.sin(a) * .37]; })]);
  const plastic = clear(0xffffff, 0x4d6f86, .05, .62, {}, .75), inside = clear(0xffffff, 0x6d8a9c, .05, .4, { side: THREE.BackSide }), brim = clear(0xffffff, 0x7f9cb0, .5, .4);
  over(mesh(turn, wall, inside), 1); over(mesh(turn, dome, inside), 1); over(mesh(turn, wall, plastic), 6); over(mesh(turn, dome, plastic), 7);
  over(mesh(turn, lathe([[.505, TALL - .035], [.535, TALL - .035], [.545, TALL], [.55, TALL + .04], [.535, TALL + .06], [.5, TALL + .065]]), brim), 8);
  over(mesh(turn, new THREE.TorusGeometry(.105, .012, 8, 40), brim, [0, TALL + .432, 0], [Math.PI / 2, 0, 0]), 8);
  const path = new THREE.CurvePath<THREE.Vector3>(), tip = V(.45, 2.02);
  path.add(new THREE.LineCurve3(V(-.17, .08), V(.035, 1.8))); path.add(new THREE.QuadraticBezierCurve3(V(.035, 1.8), V(.05, 1.92), V(.16, 1.95))); path.add(new THREE.LineCurve3(V(.16, 1.95), tip));
  const pink = wet(0xff1f8a, { roughness: .2, emissive: 0xff1f8a, emissiveIntensity: .18 }); mesh(turn, new THREE.TubeGeometry(path, 90, .047, 16), pink);
  const bend = path.curves[1]; for (let i = 0; i < 6; i++) { const q = bend.getPoint(i / 5), d = bend.getTangent(i / 5); mesh(turn, new THREE.TorusGeometry(.046, .011, 8, 24), pink, [q.x, q.y, 0]).quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); }
  mesh(turn, new THREE.CircleGeometry(.036, 20), lit(0x8f0a48), [tip.x + .002, tip.y, 0], [0, Math.PI / 2, 0]).rotation.set(0, Math.PI / 2, .24, 'ZYX');

  // Lemonade: the far half of its side is solid, the near half is see-through, so ice and lemon show between the two.
  const side = sheet(2), top = sheet(7), line = sheet(2);
  const juice = new THREE.MeshStandardMaterial({ color: 0xdcea14, emissive: 0xc4d800, emissiveIntensity: .3, roughness: .6, side: THREE.DoubleSide }), back = juice.clone(); back.side = THREE.BackSide;
  mesh(turn, side.g, back).frustumCulled = false; mesh(turn, new THREE.CircleGeometry(BASE - WALL, SEG), juice, [0, .03, 0], [-Math.PI / 2, 0, 0]);
  over(mesh(turn, side.g, clear(0xe9f22a, 0x93b400, .3, .6, { roughness: .3 })), 3);
  over(mesh(turn, top.g, new THREE.MeshPhysicalMaterial({ color: 0xeef65a, roughness: .12, transparent: true, opacity: .72, depthWrite: false, side: THREE.DoubleSide })), 4);
  const rimLine = lit(0xfbffc4, .85); rimLine.side = THREE.DoubleSide; rimLine.depthWrite = false; over(mesh(turn, line.g, rimLine), 5);

  const slice = paint(256, 256, c => {
    const disc = (r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill(); };
    disc(128, '#ffe100'); disc(116, '#ffffff'); c.fillStyle = '#ffe81f'; c.strokeStyle = '#ffe81f'; c.lineJoin = 'round'; c.lineWidth = 10;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.beginPath(); c.moveTo(128 + Math.cos(a) * 26, 128 + Math.sin(a) * 26); c.arc(128, 128, 94, a - .24, a + .24); c.closePath(); c.fill(); c.stroke(); }
  });
  const flesh = new THREE.MeshStandardMaterial({ map: slice, roughness: .35, emissive: 0xffffff, emissiveMap: slice, emissiveIntensity: .25 }), rind = matte('#ffe100');
  const lemons = [[-.45, .4, .27], [.75, .62, .25], [2.6, .5, .27]].map(([a, y, r]) => {
    const g = new THREE.Group(); turn.add(g); g.rotation.y = a; const d = Math.sqrt((BASE + FLARE * (y - r * .6) - .04) ** 2 - r * r * .75) - .02;
    return { y, wheel: mesh(g, new THREE.CylinderGeometry(r, r, .045, 48), [rind, flesh, flesh], [0, y, d], [Math.PI / 2 - .12, 0, 0]) };
  });

  // Ice: the first six float at the surface, the rest hang below it.
  const frost = clear(0xffffff, 0xc3d978, .5, .5, { depthWrite: true, roughness: .12 }), cube = new RoundedBoxGeometry(1, 1, 1, 3, .16);
  const ice = Array.from({ length: 11 }, (_, i) => { const low = i > 5, a = i * 2.4 + .5, r = low ? .2 : i ? .27 : .06; return { m: over(mesh(turn, cube, frost, [0, 0, 0], [rnd(i, 1) * .9 - .3, rnd(i, 2) * 3, rnd(i, 3) * .9 - .4]), 2), x: Math.sin(a) * r, z: Math.cos(a) * r, d: low ? -.17 - (i - 6) * .03 : .015 + rnd(i) * .03, s: .17 + rnd(i, 4) * .05 }; });
  ice.forEach(c => c.m.scale.setScalar(c.s));

  const B = lite ? 36 : 90, beads = instanced(turn, new THREE.SphereGeometry(1, 10, 8), clear(0xffffff, 0x7d9a10, .28, .5), B); beads.renderOrder = 9; // condensation
  for (let i = 0; i < B; i++) { const y = .06 + rnd(i, 1) * .84, a = rnd(i) * TAU, r = BASE + FLARE * y + .002, s = .006 + rnd(i, 2) ** 3 * .016; place(beads, i, Math.sin(a) * r, y, Math.cos(a) * r, s, s * (1.1 + rnd(i, 3) * .5), s * .6, 0, a); }

  // Slime: pools with an uneven edge, a few loose blobs, and the drips from the top bar.
  const goo = wet(colors.glow, { emissive: colors.glow, emissiveIntensity: .16, roughness: .08, clearcoat: .35 }), drop = new THREE.SphereGeometry(1, 20, 14);
  const pool = (parent: THREE.Object3D, seed: number, wide: number, x: number, z: number) => {
    const g = new THREE.SphereGeometry(1, 96, 20), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const px = P.getX(i), pz = P.getZ(i), a = Math.atan2(pz, px), r = .66 + .07 * Math.sin(a * 3 + seed) + .05 * Math.sin(a * 5 + seed * 2.6) + .025 * Math.sin(a * 9); P.setXYZ(i, px * r * wide, P.getY(i) * .055, pz * r); }
    g.computeVertexNormals(); return mesh(parent, g, goo, [x, -.02, z]);
  };
  const blobs = (parent: THREE.Object3D, at: number[][]) => { const m = instanced(parent, drop, goo, at.length); at.forEach(([x, z, s], i) => place(m, i, x, -.03, z, s, s * .5, s)); };
  pool(table, 1, 1, .02, 0); mesh(table, new THREE.TorusGeometry(BASE + .02, .045, 12, 64), goo, [0, .01, 0], [Math.PI / 2, 0, 0]); blobs(table, [[-.76, .1, .07], [.72, .34, .06], [.8, .12, .035], [-.6, .46, .045]]);
  const run = drips(page, goo, lite ? 14 : 34, w, h, bar, { x: at.cup.x, half: S * .72 }); // short above the cup, so none hangs behind the straw

  // Droplets thrown from the straw by a press.
  const N = 9, spray = instanced(table, drop, wet('#e6f022', { emissive: '#c4d800', emissiveIntensity: .3, roughness: .1 }), N), shots = Array.from({ length: N }, () => ({ at: V(), v: V(), life: 0 }));

  // The cans: two stacked, a third on its side in front with slime running out of it. Smaller than the cup and set a little further back.
  const stack = group(page, [at.cans.x, at.cans.y, -70], at.cans.s); stack.rotation.x = .24;
  const label = paint(1024, 512, c => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#e6f81e'); g.addColorStop(1, '#a6e012'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = '#123f1c'; c.fillRect(0, 170, 1024, 190); c.fillStyle = '#ff1f8a'; c.fillRect(0, 150, 1024, 12); c.fillRect(0, 368, 1024, 12);
    for (const x of [256, 768]) { c.save(); c.translate(x, 265); c.scale(.62, .62); c.drawImage(slice.image as HTMLCanvasElement, -128, -128); c.restore(); }
  });
  const skin = wet('#fff', { map: label, roughness: .22, metalness: .25 }), paintwork = wet('#c4ec17', { roughness: .22, metalness: .35 }), tin = chrome('#dfe5e8', .22), dark = matte('#16210c');
  const parts: [THREE.BufferGeometry, THREE.Material, [number, number, number], [number, number, number]][] = [
    [new THREE.CylinderGeometry(.27, .27, .72, 56, 1, true), skin, [0, .42, 0], [0, 0, 0]],
    [lathe([[0, .03], [.17, .02], [.2, 0], [.215, .005], [.27, .06]]), tin, [0, 0, 0], [0, 0, 0]], [lathe([[.27, .78], [.262, .81], [.222, .87]]), paintwork, [0, 0, 0], [0, 0, 0]],
    [lathe([[.222, .87], [.232, .885], [.222, .9], [.21, .885], [.205, .868], [0, .868]]), tin, [0, 0, 0], [0, 0, 0]],
    [new THREE.CircleGeometry(.075, 28), dark, [0, .871, .1], [-Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(.045, .013, 8, 24), tin, [0, .882, -.03], [Math.PI / 2, 0, 0]] ];
  const can = (parent: THREE.Object3D, x: number, y: number, z: number, turned: number) => { const g = group(parent, [x, y, z]); g.rotation.y = turned; for (const q of parts) mesh(g, ...q); return g; };
  can(stack, -.3, 0, -.12, -.35); const upper = can(stack, -.27, .9, -.13, .5);
  const roll = group(stack, [-.1, .27, .42]); roll.rotation.y = -.3; const tipped = can(roll, 0, 0, 0, 0); tipped.rotation.set(0, 1.1, -Math.PI / 2 + .04, 'ZYX'); // lying down, its mouth to the right
  pool(stack, 2.3, 1.2, .52, .42); pool(stack, 4, .9, -.35, 0); blobs(stack, [[1.5, .6, .06], [1.62, .4, .035], [-1.02, .35, .05]]);
  mesh(stack, horn([V(.73, .22, .67), V(.85, .17, .7), V(.93, .06, .72), V(.98, -.05, .73)], .085, .12, 20, 12), goo); mesh(stack, drop, goo, [.99, 0, .73]).scale.set(.2, .045, .12); const lip = mesh(stack, drop, goo, [.755, .19, .675]); lip.scale.set(.07, .1, .1);

  // Lemon wheels and ice across the whole table at different depths; the ones by the photo pass behind it. [x, height above the table, depth, size, kind, tilt]
  const loose = group(page, [0, at.floor, 0]), wheelGeo = new THREE.CylinderGeometry(1, 1, .17, 48), skins = [rind, flesh, flesh];
  const things = at.loose.map(([x, y, z, s, kind, tilt], i) => {
    const g = group(loose, [x, y, z], s); if (kind) over(mesh(g, cube, frost, [0, 0, 0], [.5, i * 1.3, .3]), 2); else g.add(new THREE.Mesh(wheelGeo, skins)); g.rotation.set(Math.PI / 2 - .25, 0, tilt); return { g, y, tilt, air: y > s * 1.3 };
  });

  // Springs: `rock` is the cup's wobble, `slosh` the lean of the surface against level. Both x (sideways) and z (toward the viewer).
  const rock = { x: 0, z: 0, vx: 0, vz: 0 }, slosh = { x: 0, z: 0, vx: 0, vz: 0 }, up = V(), q = new THREE.Quaternion(), from = V();
  let lean = 0, nod = 0, spin = 0, turned = 0, stir = 0, presses = 0, first = true;
  let can1 = 0, can1v = 0; // how far the tipped can has rolled from rest, and its speed
  return f => {
    const { t, dt, scroll: p, down, drag } = f, near = f.pressed ? (f.pressX < 0 ? 'cans' : 'cup') : '';
    if (near === 'cans') can1v += 5.5;
    can1v += (-46 * can1 - 2.6 * can1v) * dt; can1 += can1v * dt; roll.rotation.x = can1 + Math.sin(t * .9) * .015; roll.position.z = .42 + can1 * .27; upper.rotation.z = can1 * .05; lip.scale.y = .1 + Math.abs(can1) * .06;
    if (near === 'cup') {
      const way = presses++ % 2 ? -1 : 1; rock.vx += way * 1.5; rock.vz += .7; stir = 1; from.copy(tip).applyMatrix4(turn.matrix).applyMatrix4(cup.matrix);
      shots.forEach((d, i) => { d.at.copy(from); d.v.set((rnd(i, presses) - .25) * 1.2, .15 + rnd(i, presses + 9) * .8, (rnd(i, presses + 5) - .3) * .8); d.life = 1; });
    }
    // Held, the cup turns with the drag; let go, it runs on and slows.
    spin = down ? spin + (drag * .009 / Math.max(dt, .008) - spin) * .5 : spin * Math.exp(-2.5 * dt); turned += spin * dt; stir *= Math.exp(-1.3 * dt);
    for (const a of ['x', 'z'] as const) { const s = a === 'x' ? 'vx' : 'vz'; rock[s] += (-70 * rock[a] - 3.4 * rock[s]) * dt; rock[a] += rock[s] * dt; }
    // Cup: a slow sway, tipped to the side by scrolling, plus the wobble.
    const lean1 = .05 + Math.min(.38, p) + rock.x + Math.sin(t * .8) * .012, nod1 = rock.z + Math.sin(t * .6 + 1) * .01;
    if (first) { lean = lean1; nod = nod1; first = false; }
    slosh.vx += (-60 * slosh.x - 2.2 * slosh.vx) * dt + (lean1 - lean) * 7; slosh.vz += (-60 * slosh.z - 2.2 * slosh.vz) * dt + (nod1 - nod) * 7 + drag * .002; lean = lean1; nod = nod1;
    slosh.x = clamp(slosh.x + slosh.vx * dt, -.3, .3); slosh.z = clamp(slosh.z + slosh.vz * dt, -.3, .3);
    cup.position.y = .012 + Math.sin(t * 1.1) * .012; cup.rotation.set(nod, 0, -lean); turn.rotation.y = Math.sin(t * .32) * .5 + turned; cup.updateMatrix(); turn.updateMatrix();

    // The surface is a plane in the cup's own frame, y = FILL + gx*x + gz*z: level in the room, plus the slosh.
    up.set(slosh.x, 1, slosh.z).applyQuaternion(q.multiplyQuaternions(cup.quaternion, turn.quaternion).invert()); const gx = -up.x / up.y, gz = -up.z / up.y;
    for (let i = 0; i <= SEG; i++) {
      const a = i / SEG * TAU, g = Math.sin(a) * gx + Math.cos(a) * gz, y = Math.min(TALL - .02, (FILL + g * (BASE - WALL)) / (1 - g * FLARE)), r = BASE - WALL + FLARE * y;
      side.set(0, i, r, y); side.set(1, i, BASE - WALL, .03); line.set(0, i, r + .004, y + .013); line.set(1, i, r + .004, y - .007);
      for (let j = 0; j < 7; j++) { const f = 1 - j / 6; top.set(j, i, r * f, FILL + (y - FILL) * f + Math.sin(f * 13 - t * 7) * .012 * stir); }
    }
    for (const s of [side, top, line]) s.g.attributes.position.needsUpdate = true; top.g.computeVertexNormals();
    ice.forEach((c, i) => { const w = t * (1.1 + rnd(i, 5) * .5) + i; c.m.position.set(c.x, FILL + c.d + c.x * gx + c.z * gz + Math.sin(w) * .006 + Math.sin(t * 9 + i * 2) * .045 * stir, c.z); c.m.rotation.z = rnd(i, 3) * .9 - .4 + Math.sin(w * .7) * .05 + Math.sin(t * 7 + i) * .2 * stir; });
    lemons.forEach(({ y, wheel }, i) => { wheel.rotation.y = i * 1.3 + Math.sin(t * .4 + i) * .15 + slosh.x * .6; wheel.position.y = y + Math.sin(t * .7 + i * 2) * .008 + Math.sin(t * 6 + i) * .02 * stir; });
    shots.forEach((d, i) => { d.life = Math.max(0, d.life - dt * .9); d.v.y -= 4.6 * dt; d.at.addScaledVector(d.v, dt); const s = d.life && d.at.y > 0 ? .018 + rnd(i, 7) * .02 : .0001; place(spray, i, d.at.x, d.at.y, d.at.z, s, s * 1.25, s); });
    things.forEach(({ g, y, tilt, air }, i) => { if (air) { g.position.y = y + Math.sin(t * .6 + i * 2.1) * 7; g.rotation.y = Math.sin(t * .35 + i) * .5; } g.rotation.z = tilt + Math.sin(t * .4 + i) * (air ? .25 : .02); });
    spray.instanceMatrix.needsUpdate = true; run(t, p);
  };
};
export default piece;
