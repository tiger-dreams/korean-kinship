import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolve,
  termTable,
  relationIds,
  relationLabels,
  sideLabels,
  addressLabelFor,
  referenceLabelFor,
} from '../src/index.js';

test('index.js re-exports resolve', () => {
  assert.equal(resolve(['father']).label, '아버지');
});

test('index.js exports termTable as the raw golden data', () => {
  assert.equal(termTable['father'].M, '아버지');
});

test('index.js exports relationIds listing all 9 primitives', () => {
  assert.equal(relationIds.length, 9);
  assert.ok(relationIds.includes('spouse'));
});

test('index.js exports relationLabels for all 9 relation ids', () => {
  assert.deepEqual(Object.keys(relationLabels).sort(), [...relationIds].sort());
  assert.equal(relationLabels.father, '아버지');
  assert.equal(relationLabels.mother, '어머니');
  assert.equal(relationLabels.olderBro, '형/오빠');
  assert.equal(relationLabels.olderSis, '누나/언니');
  assert.equal(relationLabels.youngerBro, '남동생');
  assert.equal(relationLabels.youngerSis, '여동생');
  assert.equal(relationLabels.son, '아들');
  assert.equal(relationLabels.daughter, '딸');
  assert.equal(relationLabels.spouse, '배우자');
});

test('index.js exports sideLabels for the four family sides', () => {
  assert.deepEqual(sideLabels, {
    paternal: '친가',
    maternal: '외가',
    wife: '처가',
    husband: '시가',
  });
});

test('index.js exports the address/reference helpers', () => {
  assert.equal(addressLabelFor('시어머니'), '어머니');
  assert.equal(referenceLabelFor('시어머니'), '시어머니');
});
