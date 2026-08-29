import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRIMITIVES, isValidRelationId } from '../src/primitives.js';

test('PRIMITIVES has exactly the 9 base relations with correct shape', () => {
  const ids = Object.keys(PRIMITIVES).sort();
  assert.deepEqual(ids, [
    'daughter', 'father', 'mother', 'olderBro', 'olderSis',
    'son', 'spouse', 'youngerBro', 'youngerSis',
  ]);

  assert.deepEqual(PRIMITIVES.father, { generationDelta: 1, edgeCost: 1, gender: 'M', category: 'parent' });
  assert.deepEqual(PRIMITIVES.mother, { generationDelta: 1, edgeCost: 1, gender: 'F', category: 'parent' });
  assert.deepEqual(PRIMITIVES.son, { generationDelta: -1, edgeCost: 1, gender: 'M', category: 'child' });
  assert.deepEqual(PRIMITIVES.daughter, { generationDelta: -1, edgeCost: 1, gender: 'F', category: 'child' });
  assert.deepEqual(PRIMITIVES.olderBro, { generationDelta: 0, edgeCost: 2, gender: 'M', category: 'sibling', order: 'older' });
  assert.deepEqual(PRIMITIVES.youngerSis, { generationDelta: 0, edgeCost: 2, gender: 'F', category: 'sibling', order: 'younger' });
  assert.deepEqual(PRIMITIVES.spouse, { generationDelta: 0, edgeCost: 0, gender: null, category: 'spouse' });
});

test('isValidRelationId', () => {
  assert.equal(isValidRelationId('father'), true);
  assert.equal(isValidRelationId('grandpa'), false);
});
