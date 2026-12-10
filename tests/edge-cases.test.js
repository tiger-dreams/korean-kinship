import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, normalizePath } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

// Path normalization and the self case (spouse-only paths).

test('normalizePath cancels adjacent spouse pairs', () => {
  assert.deepEqual(normalizePath(['spouse', 'spouse']), []);
  assert.deepEqual(normalizePath(['spouse', 'spouse', 'spouse']), ['spouse']);
  assert.deepEqual(normalizePath(['father', 'spouse', 'spouse']), ['father']);
  assert.deepEqual(normalizePath(['spouse', 'spouse', 'father']), ['father']);
  assert.deepEqual(normalizePath(['spouse', 'father', 'spouse', 'spouse']), ['spouse', 'father']);
});

test('normalizePath drops a sibling hop before a parent hop', () => {
  // Your sibling's parent is your parent.
  assert.deepEqual(normalizePath(['olderBro', 'father']), ['father']);
  assert.deepEqual(normalizePath(['youngerSis', 'mother']), ['mother']);
  assert.deepEqual(normalizePath(['spouse', 'olderBro', 'father']), ['spouse', 'father']);
  assert.deepEqual(normalizePath(['father', 'olderBro', 'father']), ['father', 'father']);
});

test('normalizePath drops a child hop before a sibling hop, keeping the sibling gender', () => {
  // Your child's sibling is your child.
  assert.deepEqual(normalizePath(['son', 'olderBro']), ['son']);
  assert.deepEqual(normalizePath(['son', 'olderSis']), ['daughter']);
  assert.deepEqual(normalizePath(['daughter', 'youngerBro']), ['son']);
  assert.deepEqual(normalizePath(['daughter', 'youngerSis']), ['daughter']);
});

test('normalizePath leaves every golden key unchanged', () => {
  // If this ever fails, a normalization rule is shadowing a golden entry —
  // stop and re-check by hand rather than deleting the assertion.
  for (const pathKey of Object.keys(GOLDEN_TERMS)) {
    assert.deepEqual(
      normalizePath(pathKey.split('.')),
      pathKey.split('.'),
      `${pathKey}: normalization changed a golden path`
    );
  }
});

test("spouse.spouse resolves to the speaker themself, not a generic in-law label", () => {
  const result = resolve(['spouse', 'spouse']);
  assert.equal(result.label, '본인');
  assert.equal(result.addressLabel, '본인');
  assert.equal(result.referenceLabel, '본인');
  assert.equal(result.reverseLabel, '본인');
  assert.equal(result.chon, 0);
  assert.equal(result.relationClass, 'blood');
  assert.equal(result.side, undefined);
  assert.equal(result.source, 'self');
  // The result still echoes the caller's original path.
  assert.deepEqual(result.path, ['spouse', 'spouse']);
});

test('an odd run of spouse hops resolves as a single spouse', () => {
  assert.equal(resolve(['spouse', 'spouse', 'spouse'], { selfGender: 'F' }).label, '남편');
  assert.equal(resolve(['spouse', 'spouse', 'spouse'], { selfGender: 'M' }).label, '아내');
  assert.equal(resolve(['spouse', 'spouse', 'spouse']).source, 'golden');
});

test('redundant paths collapse to the relation they mean', () => {
  // Your older brother's father is your father.
  const father = resolve(['olderBro', 'father']);
  assert.equal(father.label, '아버지');
  assert.equal(father.source, 'golden');
  assert.equal(father.chon, 1);
  assert.equal(father.side, 'paternal');

  // Your son's older sister is your daughter.
  const daughter = resolve(['son', 'olderSis']);
  assert.equal(daughter.label, '딸');
  assert.equal(daughter.source, 'golden');

  // Your wife's older brother's father is your father-in-law.
  const fil = resolve(['spouse', 'olderBro', 'father'], { selfGender: 'M' });
  assert.equal(fil.label, '장인어른');
  assert.equal(fil.source, 'golden');
});

test('spouse-only paths keep a usable terminalGender through normalization', () => {
  // A single spouse hop on its own is golden; a pair is self; a triple is a
  // spouse again — and none of them may leak "형제자매" or "undefined".
  for (const path of [['spouse'], ['spouse', 'spouse'], ['spouse', 'spouse', 'spouse']]) {
    const result = resolve(path, { selfGender: 'F' });
    assert.ok(result.label.length > 0);
    assert.ok(!/undefined|형제자매/.test(result.label), `${path.join('.')}: bad label "${result.label}"`);
  }
});

test('selfGender omitted still defaults to the M-keyed label (unchanged behavior)', () => {
  assert.equal(resolve(['spouse']).label, '아내');
  assert.equal(resolve(['spouse']).formal, '부인');
});
