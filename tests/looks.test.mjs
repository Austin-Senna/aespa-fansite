import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ERAS, MAIN_ERAS } from '../src/data/eras.ts';
import { MEMBERS } from '../src/data/members.ts';
import { FACES, FILLS, FRAMES, HEROES, PATTERNS } from '../src/data/looks.ts';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('every era names a known entry for each part of its look', () => {
  for (const { slug, look } of ERAS) {
    assert.ok(look.face in FACES, slug);
    for (const [list, key] of [[FILLS, 'fill'], [PATTERNS, 'pattern'], [FRAMES, 'frame'], [HEROES, 'hero']]) assert.ok(list.includes(look[key]), `${slug} ${key}`);
  }
});
test('main eras differ without colour: no shared typeface or background pattern', () => {
  for (const key of ['face', 'pattern']) { const used = MAIN_ERAS().map(e => e.look[key]); assert.equal(new Set(used).size, used.length, key); }
});
test('every era has a set piece and every member an emblem', () => {
  for (const name of [...ERAS.map(e => e.slug), ...MEMBERS.map(m => m.slug)]) assert.ok(fs.existsSync(new URL(`../src/stage/pieces/${name}.ts`, import.meta.url)), name);
});
test('the shader draws every pattern and the stylesheet every frame', () => {
  const shader = read('src/scripts/shader.ts'), css = read('src/styles/looks.css');
  for (let i = 0; i < PATTERNS.length - 1; i++) assert.ok(shader.includes(`if(pat<${i || ''}.5)`), PATTERNS[i]);
  for (const f of FRAMES.filter(f => f !== 'plain')) assert.ok(css.includes(`[data-frame=${f}]`), f);
});
