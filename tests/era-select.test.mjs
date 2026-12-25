import test from 'node:test';
import assert from 'node:assert/strict';
import { cropStyle, fitTitle, parseSelect, selectUrl } from '../src/lib/era-select.ts';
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
