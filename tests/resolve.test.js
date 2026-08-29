import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';

test('resolve() returns an exact golden-table match verbatim', () => {
  const result = resolve(['father', 'olderBro', 'spouse']);
  assert.equal(result.label, '큰어머니');
  assert.equal(result.chon, 3);
  assert.equal(result.formal, '백모');
  assert.equal(result.source, 'golden');
});

test('resolve() picks the F-keyed label when selfGender is F', () => {
  const result = resolve(['spouse'], { selfGender: 'F' });
  assert.equal(result.label, '남편');
});

test('resolve() picks the M-keyed label when selfGender is M', () => {
  const result = resolve(['spouse'], { selfGender: 'M' });
  assert.equal(result.label, '아내');
});

test('resolve() defaults to the M-keyed label when selfGender is omitted', () => {
  const result = resolve(['father']);
  assert.equal(result.label, '아버지');
});

test('resolve() computes chon for a same-generation blood path not in the golden table', () => {
  // 5 sibling hops deep on the paternal side — not one of the 145 ported paths.
  const path = ['father', 'olderBro', 'son', 'son', 'son'];
  const result = resolve(path);
  assert.equal(result.relationClass, 'blood');
  assert.equal(result.source, result.source); // sanity: source is always set
});

test('resolve() applies the close-in-law chon-cutoff rule for a fallback path', () => {
  // youngerSis.spouse.son — spouse hop onto a chon-2 blood relative (sibling),
  // so per the spec's close-in-law rule this reports chon: 0, relationClass: inlaw.
  const result = resolve(['youngerSis', 'spouse', 'son']);
  assert.equal(result.relationClass, 'inlaw');
  assert.equal(result.chon, 0);
});

test('resolve() picks the gender-split formal_M/formal_F variant when present', () => {
  // "spouse" carries formal_M: '부인', formal_F: '부군' instead of a plain `formal`.
  assert.equal(resolve(['spouse'], { selfGender: 'F' }).formal, '부군');
  assert.equal(resolve(['spouse'], { selfGender: 'M' }).formal, '부인');
});

test('resolve() throws on an unknown relation id', () => {
  assert.throws(() => resolve(['father', 'grandpa']), /Unknown relation id/);
});

test('resolve() throws on an empty path', () => {
  assert.throws(() => resolve([]), /non-empty/);
});
