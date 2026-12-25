import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AREA_AT_900, cropStyle, fitTitle, MAX_ENLARGE, MEMBER_SLUGS, parseSelect, selectUrl, standTogether } from '../src/lib/era-select.ts';
import { writtenDate } from '../src/lib/date.ts';
import { contrast, selectColours, selectVars } from '../src/lib/era-theme.ts';
import { SHOWN_ERAS } from '../src/data/eras.ts';

const slugs = SHOWN_ERAS.map(e => e.slug);

test('a select link reads back to the same state', () => {
  assert.equal(selectUrl('/', 'winter', 'savage'), '/?member=winter&era=savage');
  assert.equal(selectUrl('/winter-fansite/', 'karina'), '/winter-fansite/?member=karina');
  assert.deepEqual(parseSelect('?member=winter&era=savage', slugs), { member: 'winter', era: 'savage' });
});
test('unknown members and eras in the URL are ignored', () => {
  assert.deepEqual(parseSelect('?member=nobody&era=nothing', slugs), {});
  assert.deepEqual(parseSelect('?member=giselle&era=<b>', slugs), { member: 'giselle' });
  assert.deepEqual(parseSelect('?member=winter&era=winter-solo', slugs), { member: 'winter' }); // kept in the data, not shown
});
test('dates are written out', () => {
  assert.equal(writtenDate('2021-05-17'), '17 May 2021');
  assert.equal(writtenDate('2026-03-06'), '6 March 2026');
  assert.equal(writtenDate('2001-01-01'), '1 January 2001'); // no time zone shift into the year before
});
test('a title stays on one line in a wide box and stacks in a tall one', () => {
  const words = [2.5, 2.8];
  assert.deepEqual(fitTitle(words, .2, { width: 1300, height: 200 }, .8).lines, [[0, 1]]);
  assert.deepEqual(fitTitle(words, .2, { width: 360, height: 200 }, .8).lines, [[0], [1]]);
});
test('a fitted title never exceeds its box', () => {
  for (const box of [{ width: 360, height: 170 }, { width: 1300, height: 216 }, { width: 800, height: 90 }]) {
    const words = [2.9, 2.1, 1.9], { size, lines } = fitTitle(words, .2, box, .8);
    assert.deepEqual(lines.flat(), [0, 1, 2]);
    assert.ok(lines.length * .8 * size <= box.height + 1e-6);
    for (const l of lines) assert.ok((l.reduce((w, i) => w + words[i], 0) + .2 * (l.length - 1)) * size <= box.width + 1e-6);
  }
});
test('a head square is scaled up to fill its box', () => {
  assert.equal(cropStyle({ x: .25, y: .1, side: .5 }, 1000, 1500), 'width:200.0%;margin:-20.0% 0 0 -50.0%');
  assert.match(cropStyle(null, 1000, 1500), /^width:100\.0%/);
});
test('the select view is readable in every era', () => {
  for (const { slug, theme } of SHOWN_ERAS) {
    const { bg, surface, text, muted, accent, onAccent, symbol } = selectColours(theme);
    for (const [a, b] of [[text, bg], [text, surface], [muted, bg], [muted, surface], [accent, bg], [accent, symbol], [onAccent, accent]])
      assert.ok(contrast(a, b) >= 4.5, `${slug}: ${a} on ${b} is ${contrast(a, b).toFixed(2)}`);
  }
});
test('the select view takes its colours from the era data', () => {
  const savage = SHOWN_ERAS.find(e => e.slug === 'savage').theme;
  assert.equal(selectColours(savage).bg, savage.a.toLowerCase()); // readable as it is, so left alone
  assert.match(selectVars(selectColours(savage)), /^--es-bg:#28425f;.*--es-title:#bfd6ea;--es-symbol:#[0-9a-f]{6}$/);
});
// A figure taken from `side` px of face, its brow `above` faces from the top of the file and its lower edge `below` faces under the brow.
const shot = (side, above, below, cutBottom) => ({ width: 1000, height: (above + below) * side, cutBottom, head: { x: .3, y: above * side / 1000, side: side / 1000 } });
const faceOf = (s, stand) => stand.height * s.head.side * s.width / s.height;
const browOf = (s, stand) => 1 + stand.drop - stand.height * (1 - s.head.y * s.width / s.height);

test('photos taken at different distances stand with one face size, and those cut at the body run off the bottom edge', () => {
  const shots = [shot(400, .8, 3.2, true), shot(200, .5, 7, true), shot(120, .6, 10, false)], stands = standTogether(shots);
  const faces = stands.map((s, i) => faceOf(shots[i], s)), brows = stands.map((s, i) => browOf(shots[i], s));
  for (const f of faces) assert.ok(Math.abs(f - faces[0]) < 1e-9);
  for (const b of brows) assert.ok(Math.abs(b - brows[0]) < 1e-9);
  for (const s of stands) assert.ok(s.drop > 0);
  assert.ok(brows[0] - faces[0] * .8 > -1e-9, 'hair starts inside the area');
});
test('full-length figures stand on the same floor line, whatever their height', () => {
  const stands = standTogether([shot(100, .6, 9.6, false), shot(100, .6, 10, false), shot(100, .6, 10.8, true)]);
  assert.equal(stands[0].drop, stands[1].drop);
  assert.ok(stands[0].drop < 0 && stands[0].drop > -.03);
});
test('no cut-out is enlarged past its limit, and a photo with no face found is shown whole', () => {
  const small = standTogether([shot(60, .8, 3.2, true), shot(300, .8, 3.2, true)]);
  assert.ok(Math.abs(small[0].magnified - MAX_ENLARGE) < 1e-9);
  assert.deepEqual(standTogether([{ width: 500, height: 1000, cutBottom: false, head: null }]).map(s => [s.height, s.drop]), [[1, 0]]);
});
test('in every shown era the four real cut-outs share a face size, reach the floor and stay sharp', () => {
  const { cutouts } = JSON.parse(fs.readFileSync(new URL('../src/data/cutouts.json', import.meta.url), 'utf8'));
  for (const slug of slugs) {
    const shots = MEMBER_SLUGS.map(m => cutouts[slug][m]), stands = standTogether(shots);
    assert.ok(shots.every(s => s.head), `${slug}: every head located`);
    stands.forEach((s, i) => {
      assert.ok(Math.abs(faceOf(shots[i], s) - faceOf(shots[0], stands[0])) < 1e-9, `${slug} ${i} face`);
      assert.ok(shots[i].cutBottom ? s.drop > 0 : s.drop > -.03, `${slug} ${i} floats`);
      assert.ok(s.magnified <= MAX_ENLARGE + 1e-9 && Math.abs(s.magnified - s.height * AREA_AT_900 / shots[i].height) < 1e-9, `${slug} ${i} enlarged ${s.magnified}`);
    });
  }
});
test('every shown cut-out has a credit', () => {
  const { cutouts } = JSON.parse(fs.readFileSync(new URL('../src/data/cutouts.json', import.meta.url), 'utf8'));
  for (const slug of slugs) for (const m of MEMBER_SLUGS) assert.ok(cutouts[slug][m].credit, `${slug} ${m}`);
});
test('figures get a lit edge only on near-black grounds', () => {
  const lit = SHOWN_ERAS.filter(e => { const c = selectColours(e.theme); return c.rim === c.accent; }).map(e => e.slug);
  assert.deepEqual(lit, ['black-mamba', 'next-level', 'girls', 'drama', 'armageddon']);
});
test('figures get an edge in the ground colour only in front of a near-black title', () => {
  const cut = SHOWN_ERAS.filter(e => { const c = selectColours(e.theme); return c.rim === c.bg; }).map(e => e.slug);
  assert.deepEqual(cut, ['whiplash', 'rich-man', 'lemonade']);
});
