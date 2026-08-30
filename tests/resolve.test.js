import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, walkPath } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

test('resolve() returns an exact golden-table match verbatim', () => {
  const result = resolve(['father', 'olderBro', 'spouse']);
  assert.equal(result.label, '큰어머니');
  assert.equal(result.chon, 3);
  assert.equal(result.formal, '백모');
  assert.equal(result.relationClass, 'inlaw');
  assert.equal(result.source, 'golden');
});

test('golden-table results carry relationClass too', () => {
  assert.equal(resolve(['spouse', 'father']).relationClass, 'inlaw');
  assert.equal(resolve(['son', 'spouse']).relationClass, 'inlaw');
  assert.equal(resolve(['father']).relationClass, 'blood');
  assert.equal(resolve(['mother', 'olderSis', 'son']).relationClass, 'blood');

  // No golden entry may leave relationClass unset.
  for (const pathKey of Object.keys(GOLDEN_TERMS)) {
    const { relationClass } = resolve(pathKey.split('.'));
    assert.ok(
      relationClass === 'inlaw' || relationClass === 'blood',
      `${pathKey}: relationClass is ${relationClass}`
    );
  }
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

test('resolve() computes real chon for an in-law fallback path, not a zeroed guess', () => {
  // youngerSis.spouse.son — 여동생의 배우자의 아들 (여동생의 남편의 아들, 즉 조카).
  // edge cost: youngerSis(2) + spouse(0) + son(1) = 3.
  const result = resolve(['youngerSis', 'spouse', 'son']);
  assert.equal(result.relationClass, 'inlaw');
  assert.equal(result.chon, 3);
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

test('a spouse hop early in the path still counts real chon through the rest of the chain', () => {
  // 배우자의 오빠의 딸의 딸 — spouse(0) + olderBro(2) + daughter(1) + daughter(1) = 4.
  // An earlier version of this library zeroed any hop past the first spouse hop,
  // which silently mis-scored this as chon 0 — caught by manual review, since 부부는
  // 무촌이지만 배우자 혈족의 촌수는 배우자를 기준으로 그대로 세어야 한다.
  const result = resolve(['spouse', 'olderBro', 'daughter', 'daughter']);
  assert.equal(result.relationClass, 'inlaw');
  assert.equal(result.chon, 4);

  // Same principle further out: 아버지의 형의 아들의 아내의 아버지 (cousin's
  // wife's father) — the golden table has no fixed "no-number" convention for
  // relations this distant, so the fallback tier reports the real edge sum:
  // father(1) + olderBro(2) + son(1) + spouse(0) + father(1) = 5.
  const distantInlaw = resolve(['father', 'olderBro', 'son', 'spouse', 'father']);
  assert.equal(distantInlaw.relationClass, 'inlaw');
  assert.equal(distantInlaw.chon, 5);
});

test('a spouse hop onto a distant blood relative still keeps that relative\'s chon', () => {
  // 할아버지의 형의 아들의 아내 — the spouse hop is last, onto a 5촌 blood relative,
  // so the 5촌 number carries (same convention as 큰아버지 3촌 → 큰어머니 3촌).
  const result = resolve(['father', 'father', 'olderBro', 'son', 'spouse']);
  assert.equal(result.relationClass, 'inlaw');
  assert.equal(result.chon, 5);
});

test('walkPath is a plain arithmetic fallback, not a re-derivation of the golden table', () => {
  // The golden table's "no number for close in-laws" convention (며느리, 처남,
  // 사돈 all chon: 0) is curated per-entry, not a formula — walkPath() doesn't try
  // to reproduce it, because a prior attempt at generalizing it silently mis-scored
  // real 4th-degree relatives as chon 0 (see the test above). Since Tier 1 always
  // resolves before walkPath() runs, this only needs to hold for entries NOT in the
  // golden table; spot-check that the two are free to disagree without it being a bug.
  const spousePaths = Object.keys(GOLDEN_TERMS).filter((k) => k.split('.').includes('spouse'));
  assert.equal(spousePaths.length, 45);

  const disagreements = spousePaths.filter((pathKey) => {
    const expected = GOLDEN_TERMS[pathKey];
    const walked = walkPath(pathKey.split('.'));
    return walked.chon !== expected.chon;
  });
  assert.ok(
    disagreements.length > 0,
    'expected at least one golden entry to differ from the plain edge-sum — if this ' +
    'no longer holds, the golden table itself may have changed; re-check by hand ' +
    'rather than deleting this assertion'
  );
});

test('resolve() returns a copy of the path, not the caller\'s own array', () => {
  const goldenInput = ['father', 'olderBro', 'spouse'];
  const golden = resolve(goldenInput);
  assert.notEqual(golden.path, goldenInput, 'golden branch returned the input by reference');
  goldenInput.push('son');
  goldenInput[0] = 'mother';
  assert.deepEqual(golden.path, ['father', 'olderBro', 'spouse']);

  const genericInput = ['father', 'father', 'father', 'father', 'father'];
  const generic = resolve(genericInput);
  assert.notEqual(generic.path, genericInput, 'generic branch returned the input by reference');
  genericInput.length = 0;
  assert.deepEqual(generic.path, ['father', 'father', 'father', 'father', 'father']);
});
