import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_TERMS, genericFallback } from '../src/data/fallback-terms.js';

test('FALLBACK_TERMS starts empty — v1 ships with no hand-authored Tier-2 entries', () => {
  assert.deepEqual(FALLBACK_TERMS, {});
});

test('genericFallback renders an ascending blood relative', () => {
  assert.equal(
    genericFallback({ chon: 7, generationDelta: 7, relationClass: 'blood' }),
    '7촌 할아버지'
  );
});

test('genericFallback renders a descending blood relative', () => {
  assert.equal(
    genericFallback({ chon: 5, generationDelta: -5, relationClass: 'blood' }),
    '5촌 손주'
  );
});

test('genericFallback renders a same-generation blood relative', () => {
  assert.equal(
    genericFallback({ chon: 6, generationDelta: 0, relationClass: 'blood' }),
    '6촌 형제'
  );
});

test('genericFallback prefixes in-law relations', () => {
  assert.equal(
    genericFallback({ chon: 5, generationDelta: 5, relationClass: 'inlaw' }),
    '인척 5촌 할아버지'
  );
});
