import test from 'node:test';
import assert from 'node:assert/strict';
import { GALLERY_CAP, capFor, isWide, columnsFor } from '../src/lib/gallery.ts';

const img = (width, height) => ({ width, height });
test('member tabs show at most 8 photos and the group tab at most 6', () => {
  assert.deepEqual(GALLERY_CAP, { member: 8, group: 6 });
  for (const m of ['karina', 'giselle', 'winter', 'ningning']) assert.equal(capFor(m), 8);
  assert.equal(capFor('group'), 6);
});
test('landscape photos are wide, portrait, square and unsized ones are not', () => {
  assert.equal(isWide(img(3000, 2000)), true);
  assert.equal(isWide(img(2000, 3000)), false);
  assert.equal(isWide(img(1000, 1000)), false);
  assert.equal(isWide(img(null, null)), false);
});
test('a mostly landscape tab gets six columns, anything else four', () => {
  assert.equal(columnsFor([img(3, 2), img(3, 2), img(2, 3)]), 6);
  assert.equal(columnsFor([img(3, 2), img(2, 3), img(2, 3)]), 4);
  assert.equal(columnsFor([]), 4);
});
