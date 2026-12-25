import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ERAS, SHOWN_ERAS } from '../src/data/eras.ts';
import { MEMBERS } from '../src/data/members.ts';
import { contrast, isDark, mix, over, paperOf } from '../src/lib/era-theme.ts';
import { FACES, FILLS, FRAMES, HEROES, PATTERNS } from '../src/data/looks.ts';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('every era names a known entry for each part of its look', () => {
  for (const { slug, look } of ERAS) {
    assert.ok(look.face in FACES, slug);
    for (const [list, key] of [[FILLS, 'fill'], [PATTERNS, 'pattern'], [FRAMES, 'frame'], [HEROES, 'hero']]) assert.ok(list.includes(look[key]), `${slug} ${key}`);
  }
});
test('main eras differ without colour: no shared typeface or background pattern', () => {
  for (const key of ['face', 'pattern']) { const used = SHOWN_ERAS.map(e => e.look[key]); assert.equal(new Set(used).size, used.length, key); }
});
test('every era has a set piece and every member an emblem', () => {
  for (const name of [...ERAS.map(e => e.slug), ...MEMBERS.map(m => m.slug)]) assert.ok(fs.existsSync(new URL(`../src/stage/pieces/${name}.ts`, import.meta.url)), name);
});
test('the shader draws every pattern and the stylesheet every frame', () => {
  const shader = read('src/scripts/shader.ts'), css = read('src/styles/looks.css');
  for (let i = 0; i < PATTERNS.length - 1; i++) assert.ok(shader.includes(`if(pat<${i || ''}.5)`), PATTERNS[i]);
  for (const f of FRAMES.filter(f => f !== 'plain')) assert.ok(css.includes(`[data-frame=${f}]`), f);
});
test('running text reads on every surface of every page, whatever the moving background does behind it', () => {
  // Numbers from the stylesheets: the reading sheet is 91% paper, dimmed text is 72% ink.
  assert.match(read('src/styles/global.css'), /\.sheet\{background:color-mix\(in oklab,var\(--paper\) 91%,transparent\)/);
  assert.match(read('src/styles/tokens.css'), /--ink-dim:color-mix\(in oklab,var\(--ink\) 72%,transparent\)/);
  for (const { slug, theme } of [...SHOWN_ERAS, ...MEMBERS]) {
    const paper = paperOf(theme);
    for (const under of [paper, over(paper, .91, '#000000'), over(paper, .91, '#ffffff')]) for (const [name, ink] of [['ink', theme.ink], ['dim', over(theme.ink, .72, under)]])
      assert.ok(contrast(ink, under) >= 4.5, `${slug}: ${name} on ${under} is ${contrast(ink, under).toFixed(2)}`);
  }
});
test('metal lettering is only used on dark pages, where it can be seen', () => {
  for (const { slug, theme, look } of ERAS) if (['chrome', 'silver', 'foil'].includes(look.fill)) assert.ok(!isDark(theme.ink), slug);
});
test('colour mixing matches the browser', () => { // expected values read from Chrome's own color-mix(in oklab, ...)
  assert.equal(mix('#28425F', '#0B0B10', .26), '#131823');
  assert.equal(mix('#F6B8D8', '#ffffff', .2), '#fef1f7');
  assert.equal(mix('#1D4FC4', '#ffffff', .2), '#cfddf6');
  assert.equal(over('#000000', .5, '#ffffff'), '#808080');
});
