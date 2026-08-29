import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from '../src/resolve.js';
import { GOLDEN_TERMS } from '../src/data/golden-terms.js';

// Mirrors resolve.js's pickBySelfGender(): the caller's own gender selects the keyed
// variant when present, otherwise the other one stands in.
function expectFor(record, selfGender) {
  if (selfGender === 'F') return record.F ?? record.M;
  return record.M ?? record.F;
}

test('every ported golden entry resolves back to its exact recorded fields', () => {
  const paths = Object.keys(GOLDEN_TERMS);
  assert.equal(paths.length, 145);

  for (const pathKey of paths) {
    const path = pathKey.split('.');
    const expected = GOLDEN_TERMS[pathKey];

    for (const selfGender of ['M', 'F']) {
      const result = resolve(path, { selfGender });
      const at = `${pathKey} (selfGender ${selfGender})`;

      assert.equal(result.source, 'golden', `${at}: expected a golden-table hit`);
      assert.equal(result.chon, expected.chon, `${at}: chon mismatch`);
      assert.equal(result.label, expectFor(expected, selfGender), `${at}: label mismatch`);

      // reverseLabel — only asserted where the entry actually records one.
      if (expected.rev_M !== undefined || expected.rev_F !== undefined) {
        assert.equal(
          result.reverseLabel,
          expectFor({ M: expected.rev_M, F: expected.rev_F }, selfGender),
          `${at}: reverseLabel mismatch`
        );
      }

      // formal — plain `formal` wins; otherwise the gender-split pair; otherwise none.
      if (expected.formal !== undefined) {
        assert.equal(result.formal, expected.formal, `${at}: formal mismatch`);
      } else if (expected.formal_M !== undefined || expected.formal_F !== undefined) {
        assert.equal(
          result.formal,
          expectFor({ M: expected.formal_M, F: expected.formal_F }, selfGender),
          `${at}: formal_M/formal_F mismatch`
        );
      } else {
        assert.equal(result.formal, undefined, `${at}: expected no formal variant`);
      }
    }
  }
});
