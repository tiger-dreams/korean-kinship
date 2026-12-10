import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

// Tier-2: the 16 path-keyed entries in src/data/fallback-terms.js. Each mirrors
// a naming pattern already established by a golden entry for the parallel
// relation — see the comments in fallback-terms.js for the rationale.

const COUSIN_SPOUSES = [
  // [path, M label, F label] — cousin prefix is 고종사촌 / 외종사촌 / 이종사촌.
  ['father.olderSis.son.spouse', '고종사촌 형수님', '고종사촌 새언니'],
  ['father.olderSis.daughter.spouse', '고종사촌 매형', '고종사촌 형부'],
  ['father.youngerSis.son.spouse', '고종사촌 제수씨', '고종사촌 올케'],
  ['father.youngerSis.daughter.spouse', '고종사촌 매제', '고종사촌 제부'],
  ['mother.olderBro.son.spouse', '외종사촌 형수님', '외종사촌 새언니'],
  ['mother.olderBro.daughter.spouse', '외종사촌 매형', '외종사촌 형부'],
  ['mother.youngerBro.son.spouse', '외종사촌 제수씨', '외종사촌 올케'],
  ['mother.youngerBro.daughter.spouse', '외종사촌 매제', '외종사촌 제부'],
  ['mother.olderSis.son.spouse', '이종사촌 형수님', '이종사촌 새언니'],
  ['mother.olderSis.daughter.spouse', '이종사촌 매형', '이종사촌 형부'],
  ['mother.youngerSis.son.spouse', '이종사촌 제수씨', '이종사촌 올케'],
  ['mother.youngerSis.daughter.spouse', '이종사촌 매제', '이종사촌 제부'],
];

test('Tier-2 cousin spouses resolve with source fallback-table and chon 4', () => {
  for (const [pathKey, mLabel, fLabel] of COUSIN_SPOUSES) {
    assert.equal(GOLDEN_TERMS[pathKey], undefined, `${pathKey}: expected outside golden`);
    const path = pathKey.split('.');
    const m = resolve(path, { selfGender: 'M' });
    const f = resolve(path, { selfGender: 'F' });
    assert.equal(m.source, 'fallback-table', `${pathKey}: wrong source`);
    assert.equal(m.label, mLabel, `${pathKey} (M)`);
    assert.equal(f.label, fLabel, `${pathKey} (F)`);
    // A cousin is 4촌; the spouse hop costs nothing, so the spouse is 4촌 too —
    // the same chon as the golden 사촌-spouse analogs.
    assert.equal(m.chon, 4, `${pathKey}: chon`);
    assert.equal(f.chon, 4, `${pathKey}: chon`);
    assert.equal(m.relationClass, 'inlaw', `${pathKey}: relationClass`);
    assert.equal(typeof m.note, 'string', `${pathKey}: note missing`);
  }
});

test('Tier-2 cousin-spouse reverse labels follow the golden analogs', () => {
  const r = resolve(['father', 'olderSis', 'son', 'spouse'], { selfGender: 'M' });
  assert.equal(r.reverseLabel, '고종사촌 시동생');
  const rF = resolve(['father', 'olderSis', 'son', 'spouse'], { selfGender: 'F' });
  assert.equal(rF.reverseLabel, '고종사촌 시누이');
  const r2 = resolve(['mother', 'youngerSis', 'daughter', 'spouse'], { selfGender: 'F' });
  assert.equal(r2.reverseLabel, '이종사촌 처형');
});

test("Tier-2 sister's-child spouses resolve as 조카며느리/조카사위 with chon 3", () => {
  for (const [pathKey, label] of [
    ['olderSis.son.spouse', '조카며느리'],
    ['youngerSis.son.spouse', '조카며느리'],
    ['olderSis.daughter.spouse', '조카사위'],
    ['youngerSis.daughter.spouse', '조카사위'],
  ]) {
    assert.equal(GOLDEN_TERMS[pathKey], undefined, `${pathKey}: expected outside golden`);
    const result = resolve(pathKey.split('.'));
    assert.equal(result.source, 'fallback-table', `${pathKey}: wrong source`);
    assert.equal(result.label, label, `${pathKey}`);
    assert.equal(result.chon, 3, `${pathKey}: chon`);
    assert.equal(result.relationClass, 'inlaw', `${pathKey}: relationClass`);
    // No reverse label: the golden reverse is specific to the paternal line.
    assert.equal(result.reverseLabel, undefined, `${pathKey}: reverse should be omitted`);
  }
});

test('Tier-2 results carry the address/reference split too', () => {
  const r = resolve(['father', 'olderSis', 'son', 'spouse'], { selfGender: 'M' });
  assert.equal(r.addressLabel, '고종사촌 형수님');
  assert.equal(r.referenceLabel, '고종사촌형수');
  assert.equal(r.side, 'paternal');
});
