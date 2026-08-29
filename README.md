# korean-kinship

**Resolve any Korean family-relationship path to its correct kinship term, reverse
term, and 촌수 (degree of kinship) — including in-laws and 사돈.**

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

## Where this data comes from

The core ~145 relationship entries aren't guessed — they're ported from a real, live
Korean family-tree app, validated against actual usage. See
[`docs/DATA_PROVENANCE.md`](./docs/DATA_PROVENANCE.md) for details, or
`scripts/import-golden-terms.mjs` for the exact extraction method.

## Why not just a lookup table?

For the ~145 most common relationships, it is exactly a lookup table — that's Tier 1,
and it's returned verbatim because it encodes real, occasionally non-obvious Korean
usage conventions (for example: your sibling's spouse and your spouse's parents are
conventionally given `chon: 0`, "just family," while your uncle's wife keeps your
uncle's own `chon: 3` — these aren't derivable from one clean formula). For anything
past that table, `resolve()` falls back to a compositional algorithm that computes
촌수 and blood/in-law class from the path directly, so arbitrarily deep or unusual
relationship chains still get a sensible answer instead of an error.

## License

MIT © [tiger-dreams](https://github.com/tiger-dreams) — see [LICENSE](./LICENSE).
