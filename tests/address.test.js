import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { addressLabelFor, referenceLabelFor } from '../src/address.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

// 부름말 (address) vs 지칭 (reference): what you say to the person's face vs
// what you call them when talking about them to someone else.

test('시부모 and 장인·장모: the 시/장인 prefix is reference-only', () => {
  // spouse.father, selfGender F → 시아버지; M → 장인어른.
  const fil = resolve(['spouse', 'father'], { selfGender: 'F' });
  assert.equal(fil.label, '시아버지');
  assert.equal(fil.addressLabel, '아버지');
  assert.equal(fil.referenceLabel, '시아버지');

  const filM = resolve(['spouse', 'father'], { selfGender: 'M' });
  assert.equal(filM.label, '장인어른');
  assert.equal(filM.addressLabel, '아버님');
  assert.equal(filM.referenceLabel, '장인어른');

  const mil = resolve(['spouse', 'mother'], { selfGender: 'F' });
  assert.equal(mil.label, '시어머니');
  assert.equal(mil.addressLabel, '어머니');
  assert.equal(mil.referenceLabel, '시어머니');

  const milM = resolve(['spouse', 'mother'], { selfGender: 'M' });
  assert.equal(milM.label, '장모님');
  assert.equal(milM.addressLabel, '어머님');
  assert.equal(milM.referenceLabel, '장모님');
});

test('외가: the 외 prefix is reference-only', () => {
  assert.equal(resolve(['mother', 'father']).addressLabel, '할아버지');
  assert.equal(resolve(['mother', 'father']).referenceLabel, '외할아버지');
  assert.equal(resolve(['mother', 'mother']).addressLabel, '할머니');
  assert.equal(resolve(['mother', 'mother']).referenceLabel, '외할머니');
  assert.equal(resolve(['mother', 'olderBro']).addressLabel, '삼촌');
  assert.equal(resolve(['mother', 'olderBro']).referenceLabel, '외삼촌');
  assert.equal(resolve(['mother', 'olderBro', 'spouse']).addressLabel, '숙모');
  assert.equal(resolve(['mother', 'olderBro', 'spouse']).referenceLabel, '외숙모');
});

test('parenthesised golden labels split into their two recorded forms', () => {
  // '도련님(시동생)' is address-first; '처남(형님)' is reference-first —
  // each is split per-entry, not by a blanket parenthesis rule.
  assert.equal(addressLabelFor('도련님(시동생)'), '도련님');
  assert.equal(referenceLabelFor('도련님(시동생)'), '시동생');
  assert.equal(addressLabelFor('처남(형님)'), '형님');
  assert.equal(referenceLabelFor('처남(형님)'), '처남');
  assert.equal(addressLabelFor('새언니(올케)'), '새언니');
  assert.equal(referenceLabelFor('새언니(올케)'), '올케');

  const r = resolve(['spouse', 'youngerBro'], { selfGender: 'F' });
  assert.equal(r.label, '도련님(시동생)');
  assert.equal(r.addressLabel, '도련님');
  assert.equal(r.referenceLabel, '시동생');
});

test('님/씨 honorifics belong to the address form', () => {
  assert.equal(addressLabelFor('형수님'), '형수님');
  assert.equal(referenceLabelFor('형수님'), '형수');
  assert.equal(addressLabelFor('아주버님'), '아주버님');
  assert.equal(referenceLabelFor('아주버님'), '아주버니');
  assert.equal(addressLabelFor('제수씨'), '제수씨');
  assert.equal(referenceLabelFor('제수씨'), '제수');
});

test('most labels are their own address and reference form', () => {
  for (const label of ['아버지', '어머니', '큰아버지', '고모', '이모', '며느리', '사위', '남편', '아내', '손자', '사돈어른']) {
    assert.equal(addressLabelFor(label), label, `${label}: unexpected address form`);
    assert.equal(referenceLabelFor(label), label, `${label}: unexpected reference form`);
  }
});

test('every golden label has an address and reference label (no undefined)', () => {
  // The no-silent-undefined sweep covers label/chon; this one covers the two
  // new fields across the whole golden table, both genders.
  for (const pathKey of Object.keys(GOLDEN_TERMS)) {
    for (const selfGender of ['M', 'F']) {
      const r = resolve(pathKey.split('.'), { selfGender });
      assert.equal(typeof r.addressLabel, 'string', `${pathKey}: addressLabel missing`);
      assert.equal(typeof r.referenceLabel, 'string', `${pathKey}: referenceLabel missing`);
      assert.ok(r.addressLabel.length > 0, `${pathKey}: empty addressLabel`);
      assert.ok(r.referenceLabel.length > 0, `${pathKey}: empty referenceLabel`);
    }
  }
});
