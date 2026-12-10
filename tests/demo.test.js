import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import * as pkg from '../src/index.js';

// The demo is a browser page (it touches `document` at import time), so it
// cannot be executed in Node. This smoke test checks the next best things:
// the script parses, the HTML has the elements the script expects, and every
// import the demo declares actually exists in the package's public API.

const demoJs = fs.readFileSync(new URL('../demo/demo.js', import.meta.url), 'utf8');
const demoHtml = fs.readFileSync(new URL('../demo/index.html', import.meta.url), 'utf8');

test('demo.js parses as valid JavaScript', () => {
  execFileSync(process.execPath, ['--check', 'demo/demo.js'], { stdio: 'pipe' });
});

test('demo.js only imports names the package actually exports', () => {
  const m = demoJs.match(/import \{([^}]+)\} from '\.\.\/src\/index\.js';/);
  assert.ok(m, 'demo.js should import from ../src/index.js');
  for (const name of m[1].split(',').map((s) => s.trim())) {
    assert.ok(name in pkg, `demo.js imports ${name}, which the package does not export`);
  }
});

test('demo.js renders the new result fields', () => {
  for (const field of ['addressLabel', 'referenceLabel', 'reverseLabel', 'chon', 'side', 'source']) {
    assert.ok(demoJs.includes(field), `demo.js does not display ${field}`);
  }
  assert.ok(demoJs.includes('relationLabels'), 'demo.js should use the relationLabels export');
});

test('demo/index.html has the elements demo.js expects', () => {
  for (const id of ['chain', 'result', 'add-relation', 'self-gender', 'copy-result', 'examples']) {
    assert.ok(demoHtml.includes(`id="${id}"`), `demo/index.html is missing #${id}`);
  }
  assert.ok(demoHtml.includes('demo.js'), 'demo/index.html does not load demo.js');
});
