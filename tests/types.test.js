import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as pkg from '../src/index.js';

// types/index.d.ts is hand-written (no tsc build step), so this test guards the
// one failure mode that matters: the declarations drifting away from the real
// exports. It does not type-check callers — that is the consumer's compiler.

const dts = fs.readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8');

test('every runtime export has a type declaration', () => {
  for (const name of Object.keys(pkg)) {
    assert.ok(
      new RegExp(`export declare (?:function|const) ${name}\\b`).test(dts),
      `types/index.d.ts is missing a declaration for export ${name}`
    );
  }
});

test('every declared value export exists at runtime with the declared kind', () => {
  const declared = [...dts.matchAll(/export declare (function|const) (\w+)/g)];
  assert.ok(declared.length > 0, 'no value declarations found in types/index.d.ts');
  for (const [, kind, name] of declared) {
    assert.ok(name in pkg, `declared export ${name} does not exist at runtime`);
    if (kind === 'function') assert.equal(typeof pkg[name], 'function', `${name} should be a function`);
    else assert.equal(typeof pkg[name], 'object', `${name} should be an object`);
  }
});

test('the declarations cover the new result fields and source values', () => {
  for (const field of ['addressLabel', 'referenceLabel', 'side', 'source', 'relationClass', 'chon']) {
    assert.ok(dts.includes(field), `types/index.d.ts does not mention ${field}`);
  }
  assert.ok(dts.includes("'self'"), "ResolveSource is missing the 'self' value");
  assert.ok(dts.includes("'fallback-table'"), "ResolveSource is missing 'fallback-table'");
  assert.ok(dts.includes('selfGender'), 'ResolveOptions is missing selfGender');
  assert.ok(dts.includes('GoldenTerm'), 'types/index.d.ts is missing the GoldenTerm type');
});
