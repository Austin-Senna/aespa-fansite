import test from 'node:test';
import assert from 'node:assert/strict';
import { rowLengths } from '../src/lib/rows.ts';

test('eight portraits make two rows of four', () => assert.deepEqual(rowLengths(Array(8).fill(.7), 3.1), [4, 4]));
test('wide photos take rows with fewer items', () => assert.deepEqual(rowLengths([1.5, 1.5, .75, .75, .75, .75], 3.1), [2, 4]));
test('few or no photos', () => { assert.deepEqual(rowLengths([], 3.1), []); assert.deepEqual(rowLengths([.7], 3.1), [1]); assert.deepEqual(rowLengths([.7, .7], 3.1), [2]); });
test('every photo is placed once', () => { const r = [.6, 1.9, .8, 1.2, .7, 1.5]; assert.equal(rowLengths(r, 3.1).reduce((a, b) => a + b), r.length); });
