import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

test('every ported golden entry resolves back to its exact recorded fields', () => {
  const paths = Object.keys(GOLDEN_TERMS);
  assert.equal(paths.length, 145);

  for (const pathKey of paths) {
    const path = pathKey.split('.');
    const expected = GOLDEN_TERMS[pathKey];
    const result = resolve(path, { selfGender: 'M' });

    assert.equal(result.source, 'golden', `${pathKey}: expected a golden-table hit`);
    assert.equal(result.chon, expected.chon, `${pathKey}: chon mismatch`);
    assert.equal(result.label, expected.M ?? expected.F, `${pathKey}: label mismatch`);
  }
});
