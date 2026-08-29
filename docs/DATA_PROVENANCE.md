# Data provenance

The 145 entries in `src/data/golden-terms.js` are not hand-authored guesses — they're
extracted from a real, shipping Korean family-tree app (`familytree-ios`, a private
project by the same author), where they've been validated against actual usage via a
dedicated verification harness.

That app was originally built in a Claude Artifact, which only has access to compiled,
minified JavaScript at build time — there is no separate human-readable source file
containing this data. `scripts/import-golden-terms.mjs` in this repo uses the same
technique the source app's own tooling uses internally
(`tools/extract-familytree-db.js`) to pull the relationship table directly out of the
running app's JS bundle: it locates the relevant variable assignment in the minified
code and evaluates just that slice in a sandboxed VM context.

This is why the import script is a one-off dev tool rather than something `resolve()`
depends on at runtime — the published package ships the already-extracted, static
`src/data/golden-terms.js`, not the extraction machinery.
