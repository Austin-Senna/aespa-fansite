import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStop } from '../src/lib/steps.ts';

const tops = [0, 880, 1700, 2900, 3600, 3600, 4400], max = 3900; // two sections side by side, and a last one the page cannot scroll all the way to

test('down goes to the next section, up to the one before', () => {
  assert.equal(nextStop(tops, 0, 1, max), 880);
  assert.equal(nextStop(tops, 880, 1, max), 1700);
  assert.equal(nextStop(tops, 1700, -1, max), 880);
});
test('from the middle of a section, up returns to its own top first', () => {
  assert.equal(nextStop(tops, 1200, -1, max), 880);
  assert.equal(nextStop(tops, 1200, 1, max), 1700);
});
test('a position a few pixels off counts as arrived', () => {
  assert.equal(nextStop(tops, 878, 1, max), 1700);
  assert.equal(nextStop(tops, 883, -1, max), 0);
});
test('sections side by side are one stop, and the last is as far as the page scrolls', () => {
  assert.equal(nextStop(tops, 2900, 1, max), 3600);
  assert.equal(nextStop(tops, 3600, 1, max), 3900);
});
test('there is nothing below the last section or above the first', () => {
  assert.equal(nextStop(tops, max, 1, max), null);
  assert.equal(nextStop(tops, 0, -1, max), null);
  assert.equal(nextStop([], 100, 1, max), null);
});
