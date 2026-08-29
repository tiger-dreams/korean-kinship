// tests/golden-import.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

test('golden terms table has exactly 145 entries', () => {
  assert.equal(Object.keys(GOLDEN_TERMS).length, 145);
});

test('spot-check a few known entries', () => {
  assert.equal(GOLDEN_TERMS.father.M, '아버지');
  assert.equal(GOLDEN_TERMS.father.chon, 1);
  assert.equal(GOLDEN_TERMS['father.olderBro.spouse'].M, '큰어머니');
  assert.equal(GOLDEN_TERMS['father.olderBro.spouse'].chon, 3);
  assert.equal(GOLDEN_TERMS['spouse.father'].chon, 0);
  assert.equal(GOLDEN_TERMS['son.spouse.father'].M, '사돈어른');
});
