# korean-kinship

**Resolve any Korean family-relationship path to its correct kinship term, reverse
term, and 촌수 (degree of kinship) — including in-laws and 사돈.**

[![CI](https://github.com/tiger-dreams/korean-kinship/actions/workflows/ci.yml/badge.svg)](https://github.com/tiger-dreams/korean-kinship/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@jeongpd/korean-kinship.svg)](https://www.npmjs.com/package/@jeongpd/korean-kinship)
[![license](https://img.shields.io/npm/l/@jeongpd/korean-kinship.svg)](https://github.com/tiger-dreams/korean-kinship/blob/main/LICENSE)
[![node](https://img.shields.io/node/v/@jeongpd/korean-kinship.svg)](https://www.npmjs.com/package/@jeongpd/korean-kinship)

Korean kinship terms depend on blood vs. marriage (혈족/인척), 친가/외가/처가/시가
side, birth order, and generation — genuinely easy to get wrong, and there was no
open-source library that solved this for Korean (the closest equivalent,
[`mumuy/relationship`](https://github.com/mumuy/relationship), solves it for Chinese
kinship and has 3,700+ stars).

## Install

```bash
npm install @jeongpd/korean-kinship
```

## Usage

```js
import { resolve } from '@jeongpd/korean-kinship';

resolve(['father', 'olderBro', 'spouse']);
// → {
//     path: ['father', 'olderBro', 'spouse'],
//     label: '큰어머니',
//     reverseLabel: '조카',
//     chon: 3,
//     formal: '백모',
//     note: '큰아버지의 아내',
//     relationClass: 'inlaw',
//     source: 'golden'
//   }

resolve(['spouse'], { selfGender: 'F' });
// → {
//     path: ['spouse'],
//     label: '남편',
//     reverseLabel: '아내',
//     chon: 0,
//     formal: '부군',
//     note: '인척',
//     relationClass: 'inlaw',
//     source: 'golden'
//   }
```

A relation path is an ordered array built from these 9 base relations:

`father`, `mother`, `olderBro`, `olderSis`, `youngerBro`, `youngerSis`, `son`,
`daughter`, `spouse`

Chain them to describe any relative — `['mother', 'olderSis', 'spouse']` is "어머니의
언니의 남편" (이모부). `resolve()` returns:

| field | meaning |
|---|---|
| `path` | the input path echoed back |
| `label` | the kinship term |
| `reverseLabel` | what that relative would call you back (when known) |
| `chon` | 촌수 — degree of kinship |
| `relationClass` | `'blood'` or `'inlaw'` — any spouse hop in the path makes it `'inlaw'` |
| `formal` | a more formal/written variant of the term, where one exists |
| `note` | a short usage note (present on golden-table entries, omitted elsewhere) |
| `source` | `'golden'` (exact match against 145 validated real-usage entries), `'fallback-table'`, or `'generic'` (computed pattern for anything past common terminology) |

`opts.selfGender` (`'M'` or `'F'`) disambiguates terms that depend on the speaker's own
gender — e.g. your spouse is 아내 if you're male, 남편 if you're female.

## Judging confidence: `source` and `note`

This library doesn't decide for you whether an answer is trustworthy enough to show
as-is — it tells you where the answer came from, and your app decides what to do with
that:

- **`source: 'golden'`** — an exact match against one of the 145 entries ported from a
  real, shipping app and checked against real usage (see [Where this data comes
  from](#where-this-data-comes-from)). This is the answer for the overwhelming
  majority of relationships anyone will actually ask about.
- **`source: 'fallback-table'`** — a curated Tier-2 entry for a specific pattern beyond
  the 145 (currently empty in v1; see [`src/data/fallback-terms.js`](./src/data/fallback-terms.js)).
- **`source: 'generic'`** — nothing in either table matched, so `resolve()` computed a
  generic pattern (e.g. `"6촌 손자"`) from 촌수 and generation distance instead of
  failing. It's a defensible answer, not a verified one — Korean doesn't have a
  single dedicated term for every possible relationship past a certain distance.

`note`, where present, is the original entry's own usage context (e.g. `"큰아버지의
아내"`) — not generated, and only ever present on `'golden'` results.

Whether to surface any of this to *your* end users — a "verified" badge, a footnote, or
nothing at all — is your call, not the library's:

```js
const result = resolve(path, { selfGender });
const isVerified = result.source === 'golden';
// e.g.: render result.label normally either way, but only show a
// "✓ 검증된 호칭" badge when isVerified — your app, your judgment call.
```

## Other exports

Alongside `resolve`, the package exports the underlying data so you can drive your own
UI off it directly rather than through the function.

### `relationIds`

The array of the 9 valid relation ids, in a sensible display order — everything
`resolve()` will accept in a path. Useful for building a relation picker; this is
exactly what the bundled demo does:

```js
import { relationIds } from '@jeongpd/korean-kinship';

relationIds;
// → ['father', 'mother', 'olderBro', 'olderSis', 'youngerBro', 'youngerSis',
//    'son', 'daughter', 'spouse']

for (const id of relationIds) {
  const option = document.createElement('option');
  option.value = id;
  option.textContent = LABELS[id]; // your own Korean display labels
  picker.appendChild(option);
}
```

See [`demo/demo.js`](./demo/demo.js) for the full version.

### `termTable`

The raw 145-entry golden table, keyed by dot-joined relation path, with each entry's
original fields intact (`M`, `F`, `rev_M`, `rev_F`, `formal`/`formal_M`/`formal_F`,
`chon`, `note`). Handy for inspecting the data, generating your own lookup structures,
or rendering a browsable table of every known relationship:

```js
import { termTable } from '@jeongpd/korean-kinship';

termTable['father.olderBro.spouse'];
// → { M: '큰어머니', F: '큰어머니', rev_M: '조카', rev_F: '조카',
//     formal: '백모', chon: 3, note: '큰아버지의 아내' }

Object.keys(termTable).length; // → 145
```

It's plain data with no behavior attached — treat it as read-only.

## Where this data comes from

The core ~145 relationship entries aren't guessed — they're ported from a real, live
Korean family-tree app, validated against actual usage. See
[`docs/DATA_PROVENANCE.md`](./docs/DATA_PROVENANCE.md) for details, or
`scripts/import-golden-terms.mjs` for the exact extraction method.

## Testing

`npm test` runs the full suite (`node --test`, no test framework dependency), covering:

- All 145 golden entries, both `selfGender` values, checked field-by-field
  (`label`, `reverseLabel`, `formal`, `chon`) — not just a spot check.
- A dedicated sweep asserting no relation path ever resolves to an `undefined` or
  empty label, across every golden path plus a broad set of fallback-path
  combinations.
- The compositional fallback's chon arithmetic (plain edge-sum, verified by hand
  against a manual review) covering paths outside the golden table.

CI (see badge above) runs this suite on every push, on Node 18 and 20 — the badge
reflects the actual current state of `main`, not a claim in this README. Separately,
`resolve(['father', 'youngerBro'])` was checked against a real, independently
maintained Android app's own verified data contract before this library was wired
into production use (see [`docs/DATA_PROVENANCE.md`](./docs/DATA_PROVENANCE.md)).

## Why not just a lookup table?

For the ~145 most common relationships, it is exactly a lookup table — that's Tier 1,
and it's returned verbatim because it encodes real, occasionally non-obvious Korean
usage conventions (for example: your sibling's spouse and your spouse's parents are
conventionally given `chon: 0`, "just family," while your uncle's wife keeps your
uncle's own `chon: 3` — these aren't derivable from one clean formula, they're curated
per entry). For anything past that table, `resolve()` falls back to a compositional
algorithm that computes 촌수 as a plain edge sum and blood/in-law class from the path
directly — it does not try to re-derive the golden table's "no number for close
in-laws" convention (an earlier version tried, and silently mis-scored real 4th-degree
relatives as chon 0), so arbitrarily deep or unusual relationship chains still get an
arithmetically correct answer instead of an error or a guessed zero.

## License

MIT © [tiger-dreams](https://github.com/tiger-dreams) — see [LICENSE](./LICENSE).
