#!/usr/bin/env node
// Copies finished cut-outs into public/cutouts and regenerates src/data/cutouts.json.
// Usage: node scripts/sync-cutouts.mjs <folder holding index.json and <era>/<member>.webp>
// Head positions come from macOS Vision (swiftc). Without it, or where it finds no face, crops fall back to the top of the photo.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { ERAS } from '../src/data/eras.ts';
import { MEMBER_SLUGS } from '../src/lib/era-select.ts';
import { pinVariant } from '../src/lib/pin.ts';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUBLIC = path.join(ROOT, 'public', 'cutouts');
const DATA = path.join(ROOT, 'src', 'data', 'cutouts.json');
const GENERATED = path.join(ROOT, 'src', 'content', 'eras', '_generated');
const source = process.argv[2] && path.resolve(process.argv[2]);
if (!source || !existsSync(path.join(source, 'index.json'))) { console.error('usage: node scripts/sync-cutouts.mjs <folder with index.json>'); process.exit(1); }

const index = JSON.parse(readFileSync(path.join(source, 'index.json'), 'utf8'));
const previous = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : { cutouts: {}, heads: {} };
// Whose photo each cut-out was made from, for the credit the select view shows. The raw manifest is local only; without it, or for a photo
// it no longer lists, the credit already recorded is kept, and a pin's own page is known from its file name.
const RAW = path.join(ROOT, 'media', 'raw', 'manifest.json');
const manifest = existsSync(RAW) ? new Map(JSON.parse(readFileSync(RAW, 'utf8')).eras.flatMap(e => e.images.map(i => [i.file, i]))) : new Map();
const recorded = new Map(Object.values(previous.cutouts).flatMap(e => Object.values(e).map(c => [c.from, c])));
// press/ holds SM's own promotional photos and standee/ crops of them: those are credited to SM, with the page from the audit's `wantedStandee`.
// A crop is named after its original, so where the audit lists several originals for a member the closest name is the one.
const shared = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
function officialPage(from) {
  const [slug, member, folder, name] = from.split('/'), file = path.join(ROOT, 'media', 'audit', `${slug}.json`);
  const listed = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).wantedStandee ?? [] : [], exact = listed.find(w => w.file === from);
  if (exact || folder !== 'standee') return exact?.page ?? null;
  const originals = listed.filter(w => w.member === member), likeness = w => shared(path.basename(w.file), name);
  return originals.length > 1 ? originals.reduce((best, w) => likeness(w) > likeness(best) ? w : best).page : originals[0]?.page ?? null;
}
function creditFor(from) {
  const { credit, pageUrl } = manifest.get(from) ?? recorded.get(from) ?? {}, pin = from.match(/pinterest\/(\d+)\./)?.[1], official = /\/(press|standee)\//.test(from);
  if (!credit && !pin && !official) console.warn(`no credit known for ${from}`);
  return { credit: credit ?? (pin ? 'Pinterest' : official ? 'SM Entertainment' : null), pageUrl: pageUrl ?? (pin ? `https://www.pinterest.com/pin/${pin}/` : official ? officialPage(from) : null) };
}
const work = mkdtempSync(path.join(os.tmpdir(), 'cutouts-'));

let detector; // compiled once, on first use
function faceBoxes(files) {
  if (!files.length) return [];
  try {
    if (!detector) { const bin = path.join(work, 'face-box'); execFileSync('swiftc', ['-O', path.join(ROOT, 'scripts/lib/face-box.swift'), '-o', bin], { stdio: ['ignore', 'ignore', 'pipe'] }); detector = bin; }
    return execFileSync(detector, files, { encoding: 'utf8' }).trim().split('\n').map(l => l === 'none' ? null : l.split(' ').map(Number));
  } catch (e) { console.warn('face detection unavailable, using fallback crops:', String(e.message).split('\n')[0]); return files.map(() => null); }
}
// A square around the head, in fractions of the width. The detected box runs brow to chin, so it is widened to take in the hair.
function headSquare(box, width, height) {
  if (!box) return null;
  const tall = height / width, [x, y, w, h] = [box[0], box[1] * tall, box[2], box[3] * tall];
  const side = Math.min(Math.max(w, h) * 1.9, 1, tall), clamp = (v, max) => +Math.max(0, Math.min(v, max)).toFixed(4);
  return { x: clamp(x + w / 2 - side / 2, 1 - side), y: clamp(y + h / 2 - side * .54, tall - side), side: +side.toFixed(4) };
}

// The detected box itself, as a square in fractions of the width: what the select view sizes figures by.
function faceSquare(box, width, height) {
  if (!box) return null;
  const tall = height / width, side = Math.max(box[2], box[3] * tall), n = v => +v.toFixed(4);
  return { x: n(box[0] + (box[2] - side) / 2), y: n(box[1] * tall), side: n(side) };
}

// 1. Cut-outs: only complete files for known eras and members.
const found = [];
for (const { slug } of ERAS) for (const member of MEMBER_SLUGS) {
  const entry = index[slug]?.[member];
  if (!entry) continue;
  const file = path.join(source, entry.src);
  const meta = existsSync(file) ? await sharp(file).metadata().catch(() => null) : null;
  if (!meta) { console.warn(`skipped ${slug}/${member}: ${entry.src} is missing or unreadable`); continue; }
  found.push({ slug, member, file, width: meta.width, height: meta.height, entry });
}
const flat = await Promise.all(found.map(async (f, i) => { const p = path.join(work, `cut-${i}.jpg`); await sharp(f.file).flatten({ background: '#808080' }).jpeg().toFile(p); return p; }));
const boxes = faceBoxes(flat);

rmSync(PUBLIC, { recursive: true, force: true });
const cutouts = {};
for (const [i, f] of found.entries()) {
  const dir = path.join(PUBLIC, f.slug), src = `cutouts/${f.slug}/${f.member}.webp`, face = `cutouts/${f.slug}/${f.member}-face.webp`;
  await fs.mkdir(dir, { recursive: true });
  await fs.copyFile(f.file, path.join(ROOT, 'public', src));
  const s = headSquare(boxes[i], f.width, f.height) ?? { x: .2, y: 0, side: Math.min(.6, f.height / f.width) };
  const px = n => Math.floor(n * f.width), side = Math.min(px(s.side), f.height - px(s.y));
  await sharp(f.file).extract({ left: px(s.x), top: px(s.y), width: side, height: side }).resize(288, 288).webp({ quality: 82 }).toFile(path.join(ROOT, 'public', face));
  if (!boxes[i]) console.warn(`no face found in ${f.slug}/${f.member}; check ${face}`);
  (cutouts[f.slug] ??= {})[f.member] = { src, face, width: f.width, height: f.height, cutBottom: !!f.entry.cutBottom, head: faceSquare(boxes[i], f.width, f.height), from: f.entry.from, ...creditFor(f.entry.from) };
}

// 2. Heads in the featured portraits, which stand in where there is no cut-out. Known photos are not fetched again.
const portraits = readdirSync(GENERATED).flatMap(f => { const { featured } = JSON.parse(readFileSync(path.join(GENERATED, f), 'utf8')); return MEMBER_SLUGS.map(m => featured?.[m]).filter(Boolean); });
const keyOf = p => p.remote ?? p.src;
const heads = Object.fromEntries(portraits.map(keyOf).filter(k => k in previous.heads).map(k => [k, previous.heads[k]]));
const fresh = [];
for (const p of portraits.filter(p => !(keyOf(p) in heads))) {
  try {
    const out = path.join(work, `portrait-${fresh.length}.jpg`);
    if (p.src) await fs.copyFile(path.join(ROOT, 'public', p.src), out);
    else { const r = await fetch(pinVariant(p.remote, 736), { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); await fs.writeFile(out, Buffer.from(await r.arrayBuffer())); }
    const { width, height } = await sharp(out).metadata();
    fresh.push({ key: keyOf(p), out, width, height });
  } catch (e) { console.warn(`could not read ${keyOf(p)}: ${e.message}`); }
}
const freshBoxes = faceBoxes(fresh.map(f => f.out));
fresh.forEach((f, i) => { const s = headSquare(freshBoxes[i], f.width, f.height); if (s) heads[f.key] = s; else console.warn(`no face found in ${f.key}`); });

await fs.writeFile(DATA, JSON.stringify({ cutouts, heads }, null, 1) + '\n');
rmSync(work, { recursive: true, force: true });
console.log(`${found.length} cut-outs across ${Object.keys(cutouts).length} eras; ${Object.keys(heads).length} of ${portraits.length} portrait heads located`);
