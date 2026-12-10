import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { detectSide } from '../src/side.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

// side: 'paternal' (친가) | 'maternal' (외가) | 'wife' (처가) | 'husband' (시가)
// — or undefined when the side cannot be determined.

test('a single parent hop fixes the side', () => {
  assert.equal(resolve(['father']).side, 'paternal');
  assert.equal(resolve(['mother']).side, 'maternal');
  assert.equal(resolve(['father', 'father']).side, 'paternal');
  assert.equal(resolve(['mother', 'mother']).side, 'maternal');
});

test('the first ascent fixes the side; later parent hops inside the line do not overwrite it', () => {
  // father's mother is still the paternal line; mother's father is maternal.
  assert.equal(resolve(['father', 'mother']).side, 'paternal');
  assert.equal(resolve(['mother', 'father']).side, 'maternal');
  // Branching inside the line keeps the side.
  assert.equal(resolve(['father', 'mother', 'olderBro', 'son']).side, 'paternal');
  assert.equal(resolve(['mother', 'father', 'youngerSis']).side, 'maternal');
});

test("the speaker's own spouse: 처가 vs 시가 follows selfGender", () => {
  assert.equal(resolve(['spouse'], { selfGender: 'M' }).side, 'wife');
  assert.equal(resolve(['spouse'], { selfGender: 'F' }).side, 'husband');
  assert.equal(resolve(['spouse']).side, undefined);
  assert.equal(resolve(['spouse', 'father'], { selfGender: 'M' }).side, 'wife');
  assert.equal(resolve(['spouse', 'father'], { selfGender: 'F' }).side, 'husband');
  assert.equal(resolve(['spouse', 'olderBro'], { selfGender: 'M' }).side, 'wife');
  assert.equal(resolve(['spouse', 'olderSis'], { selfGender: 'F' }).side, 'husband');
});

test("an ancestor's spouse joins that ancestor's side", () => {
  // father's wife (계모) is still the paternal line.
  assert.equal(resolve(['father', 'spouse']).side, 'paternal');
  assert.equal(resolve(['mother', 'spouse']).side, 'maternal');
});

test("a sibling's spouse and the speaker's own siblings have no side", () => {
  assert.equal(resolve(['olderBro']).side, undefined);
  assert.equal(resolve(['youngerSis']).side, undefined);
  assert.equal(resolve(['olderBro', 'spouse']).side, undefined);
  assert.equal(resolve(['son']).side, undefined);
  assert.equal(resolve(['daughter']).side, undefined);
});

test('사돈 paths are side-less — a father hop past a descendant spouse hop must not tag them paternal', () => {
  // The exact case the old implementation got wrong: son.spouse.father is
  // 사돈어른, not 친가.
  assert.equal(resolve(['son', 'spouse', 'father']).side, undefined);
  assert.equal(resolve(['son', 'spouse', 'mother']).side, undefined);
  assert.equal(resolve(['daughter', 'spouse', 'father']).side, undefined);
  assert.equal(resolve(['son', 'spouse']).side, undefined);
  assert.equal(resolve(['daughter', 'spouse']).side, undefined);
});

test('every golden path resolves with a side or an explicit undefined (never a stray value)', () => {
  const allowed = new Set(['paternal', 'maternal', 'wife', 'husband', undefined]);
  for (const pathKey of Object.keys(GOLDEN_TERMS)) {
    for (const selfGender of ['M', 'F']) {
      const { side } = resolve(pathKey.split('.'), { selfGender });
      assert.ok(allowed.has(side), `${pathKey}: unexpected side ${side}`);
    }
  }
});

test('detectSide works directly on normalized paths', () => {
  assert.equal(detectSide(['father', 'olderBro'], 'M'), 'paternal');
  assert.equal(detectSide(['spouse', 'olderBro'], 'F'), 'husband');
  assert.equal(detectSide(['son', 'spouse', 'father'], 'M'), undefined);
});
