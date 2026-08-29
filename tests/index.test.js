import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, termTable, relationIds } from '../src/index.js';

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
