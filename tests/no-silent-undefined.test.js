import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';
import { PRIMITIVES } from '../src/primitives.js';

// The design spec asks for a term-lookup test that "fails loudly on any hole" rather
// than passively assuming coverage: resolve() must never hand back label: undefined,
// on the golden path or on the compositional fallback.

const RELATION_IDS = Object.keys(PRIMITIVES);

function assertUsableLabel(result, path, selfGender) {
  const at = `${path.join('.')} (selfGender ${selfGender})`;
  assert.notEqual(result.label, undefined, `${at}: label is undefined`);
  assert.equal(typeof result.label, 'string', `${at}: label is not a string`);
  assert.ok(result.label.length > 0, `${at}: label is empty`);
  assert.ok(!/undefined|NaN/.test(result.label), `${at}: label leaks "${result.label}"`);
  // chon 0 means "close family, no numeral" in this codebase — never rendered.
  assert.ok(!result.label.includes('0촌'), `${at}: label renders "0촌" in "${result.label}"`);
  assert.equal(typeof result.chon, 'number', `${at}: chon is not a number`);
  assert.ok(Number.isFinite(result.chon), `${at}: chon is not finite`);
}

test('every golden path resolves to a real label under both selfGender values', () => {
  const paths = Object.keys(GOLDEN_TERMS);
  assert.equal(paths.length, 145);

  for (const pathKey of paths) {
    const path = pathKey.split('.');
    for (const selfGender of ['M', 'F']) {
      assertUsableLabel(resolve(path, { selfGender }), path, selfGender);
    }
  }
});

test('every path of length 1-4 resolves to a real label (exhaustive, 7380 paths)', () => {
  let checked = 0;
  let build = [[]];

  for (let depth = 1; depth <= 4; depth += 1) {
    const next = [];
    for (const prefix of build) {
      for (const id of RELATION_IDS) next.push([...prefix, id]);
    }
    build = next;

    for (const path of build) {
      for (const selfGender of ['M', 'F']) {
        assertUsableLabel(resolve(path, { selfGender }), path, selfGender);
      }
      checked += 1;
    }
  }

  assert.equal(checked, 9 + 81 + 729 + 6561);
});

test('deep 5-6 hop paths outside the golden table still resolve to a real label', () => {
  const deepPaths = [
    // 5 hops, blood, ascending — far past common terminology.
    ['father', 'father', 'father', 'father', 'father'],
    ['mother', 'mother', 'father', 'father', 'mother'],
    // 5 hops, blood, descending.
    ['son', 'son', 'son', 'daughter', 'daughter'],
    // 5 hops, same generation, collateral.
    ['father', 'mother', 'olderBro', 'son', 'son'],
    // 5-6 hops crossing into 사돈 territory via spouse hops mid-chain.
    ['father', 'olderBro', 'son', 'spouse', 'father'],
    ['son', 'spouse', 'father', 'olderBro', 'son'],
    ['spouse', 'olderSis', 'spouse', 'father', 'mother'],
    ['daughter', 'spouse', 'mother', 'youngerSis', 'son', 'daughter'],
    // 6 hops, deep blood line.
    ['father', 'father', 'father', 'olderBro', 'son', 'son'],
    ['mother', 'father', 'youngerSis', 'daughter', 'son', 'son'],
  ];

  for (const path of deepPaths) {
    assert.equal(
      GOLDEN_TERMS[path.join('.')],
      undefined,
      `${path.join('.')}: fixture is meant to be OUTSIDE the golden table`
    );

    for (const selfGender of ['M', 'F']) {
      const result = resolve(path, { selfGender });
      assertUsableLabel(result, path, selfGender);
      assert.notEqual(result.source, 'golden', `${path.join('.')}: unexpected golden hit`);
    }
  }
});
