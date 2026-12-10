import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_TERMS, genericFallback } from '../src/data/fallback-terms.js';

test('FALLBACK_TERMS holds 16 path-keyed Tier-2 entries (cousin and nephew/niece spouses)', () => {
  // Every entry is keyed by its full dot-joined path, carries both M and F
  // labels, and none of them collides with a golden-table key.
  const keys = Object.keys(FALLBACK_TERMS);
  assert.equal(keys.length, 16);
  for (const key of keys) {
    const entry = FALLBACK_TERMS[key];
    assert.equal(typeof entry.M, 'string', `${key}: missing M label`);
    assert.equal(typeof entry.F, 'string', `${key}: missing F label`);
    assert.ok(!key.split('.').includes('undefined'), `${key}: malformed path key`);
  }
  assert.deepEqual(
    keys.filter((k) => k.includes('spouse') && k.split('.').length === 4).length,
    12,
    'expected 12 four-hop cousin-spouse entries'
  );
  assert.deepEqual(
    keys.filter((k) => k.split('.').length === 3).length,
    4,
    'expected 4 three-hop nephew/niece-spouse entries'
  );
});

test('genericFallback picks the ascending base term by generation distance, not sign', () => {
  const asc = (generationDelta) =>
    genericFallback({ chon: 5, generationDelta, relationClass: 'blood', terminalGender: 'M' });

  assert.equal(asc(1), '5촌 아저씨');
  assert.equal(asc(2), '5촌 할아버지');
  assert.equal(asc(3), '5촌 증조할아버지');
  assert.equal(asc(4), '5촌 고조할아버지');
});

test('genericFallback picks the descending base term by generation distance, not sign', () => {
  const desc = (generationDelta) =>
    genericFallback({ chon: 5, generationDelta, relationClass: 'blood', terminalGender: 'M' });

  assert.equal(desc(-1), '5촌 조카');
  assert.equal(desc(-2), '5촌 손자');
  assert.equal(desc(-3), '5촌 증손자');
  assert.equal(desc(-4), '5촌 고손자');
});

test('genericFallback renders an ascending blood path with a male terminal hop', () => {
  assert.equal(
    genericFallback({ chon: 4, generationDelta: 2, relationClass: 'blood', terminalGender: 'M' }),
    '4촌 할아버지'
  );
});

test('genericFallback renders an ascending blood path with a female terminal hop', () => {
  assert.equal(
    genericFallback({ chon: 4, generationDelta: 2, relationClass: 'blood', terminalGender: 'F' }),
    '4촌 할머니'
  );
});

test('genericFallback renders a descending blood path with a male terminal hop', () => {
  assert.equal(
    genericFallback({ chon: 4, generationDelta: -2, relationClass: 'blood', terminalGender: 'M' }),
    '4촌 손자'
  );
});

test('genericFallback renders a descending blood path with a female terminal hop', () => {
  assert.equal(
    genericFallback({ chon: 4, generationDelta: -2, relationClass: 'blood', terminalGender: 'F' }),
    '4촌 손녀'
  );
});

test('genericFallback renders a same-generation blood relative by terminal gender', () => {
  assert.equal(
    genericFallback({ chon: 8, generationDelta: 0, relationClass: 'blood', terminalGender: 'M' }),
    '8촌 형제'
  );
  assert.equal(
    genericFallback({ chon: 8, generationDelta: 0, relationClass: 'blood', terminalGender: 'F' }),
    '8촌 자매'
  );
});

test('genericFallback uses the counted 대조/대손 forms past 4 generations', () => {
  assert.equal(
    genericFallback({ chon: 7, generationDelta: 7, relationClass: 'blood', terminalGender: 'M' }),
    '7촌 7대조부'
  );
  assert.equal(
    genericFallback({ chon: 7, generationDelta: 7, relationClass: 'blood', terminalGender: 'F' }),
    '7촌 7대조모'
  );
  assert.equal(
    genericFallback({ chon: 5, generationDelta: -5, relationClass: 'blood', terminalGender: 'M' }),
    '5촌 5대손'
  );
});

test('genericFallback prefixes in-law relations that carry a real 촌수', () => {
  assert.equal(
    genericFallback({ chon: 5, generationDelta: 2, relationClass: 'inlaw', terminalGender: 'M' }),
    '인척 5촌 할아버지'
  );
});

test('genericFallback never renders "0촌" — chon 0 in-laws drop the numeral', () => {
  const closeInlaw = (generationDelta, terminalGender) =>
    genericFallback({ chon: 0, generationDelta, relationClass: 'inlaw', terminalGender });

  assert.equal(closeInlaw(1, 'M'), '인척 아저씨');
  assert.equal(closeInlaw(1, 'F'), '인척 아주머니');
  assert.equal(closeInlaw(0, 'F'), '인척 자매');
  assert.equal(closeInlaw(-1, 'M'), '인척 조카');

  for (const generationDelta of [-3, -1, 0, 1, 3]) {
    for (const terminalGender of ['M', 'F', null]) {
      const label = genericFallback({
        chon: 0, generationDelta, relationClass: 'inlaw', terminalGender,
      });
      assert.ok(!label.includes('0촌'), `unexpected "0촌" in "${label}"`);
      assert.ok(!label.includes('undefined'), `unexpected "undefined" in "${label}"`);
    }
  }
});

test('genericFallback falls back to gender-neutral forms when no gendered hop anchors the path', () => {
  assert.equal(
    genericFallback({ chon: 0, generationDelta: 0, relationClass: 'inlaw', terminalGender: null }),
    '인척 형제자매'
  );
  assert.equal(
    genericFallback({ chon: 4, generationDelta: 2, relationClass: 'blood', terminalGender: null }),
    '4촌 조부모'
  );
});
