import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ERAS } from '../src/data/eras.ts';
import { capFor } from '../src/lib/gallery.ts';
import { objectPosition, withFocus } from '../src/lib/photo.ts';

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const generated = ERAS.map(e => read(`../src/content/eras/_generated/${e.slug}.json`));

test('a photo sits at its own focus, or at the default', () => {
  assert.equal(objectPosition({ focus: '50% 15%' }), 'object-position:50% 15%');
  assert.equal(objectPosition({}), 'object-position:50% 22%');
});
test('a gallery card of a featured portrait takes over its focus', () => {
  const out = withFocus({ winter: [{ remote: 'a' }, { remote: 'b' }], group: [{ src: 'c' }] }, { winter: { remote: 'a', focus: '50% 10%' }, group: { src: 'c' }, hero: null, matched: true });
  assert.deepEqual(out, { winter: [{ remote: 'a', focus: '50% 10%' }, { remote: 'b' }], group: [{ src: 'c' }] });
});
test('the committed content is the audited set', () => {
  for (const e of generated) {
    const kept = read(`../src/content/eras/${e.slug}.json`);
    assert.equal(kept.audited, true, e.slug);
    for (const [m, list] of Object.entries(e.images)) { assert.equal(list.length, kept.images.filter(i => i.state === 'keep' && i.member === m).length, `${e.slug} ${m}`); assert.ok(list.length <= capFor(m), `${e.slug} ${m}`); }
  }
});
test('every era states whether its four portraits are a set, and a set has all four', () => {
  const picks = read('../docs/copy/featured.json');
  for (const { slug, featured: f } of generated) assert.equal(f.matched, picks[slug].matched, slug);
  for (const { slug, featured: f } of generated) if (f.matched) assert.ok(f.karina && f.giselle && f.winter && f.ningning, slug);
});
