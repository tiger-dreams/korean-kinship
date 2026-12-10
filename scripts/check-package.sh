#!/usr/bin/env bash
set -euo pipefail
tarball=${1:?Package tarball required}
tarball="$(cd "$(dirname "$tarball")" && pwd)/$(basename "$tarball")"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
tar -tzf "$tarball" > "$tmp/files"
for file in src/index.js cjs/index.cjs types/index.d.ts types/index.d.cts CHANGELOG.md; do
  grep -Fx "package/$file" "$tmp/files" >/dev/null
done
cd "$tmp"
npm install --offline --ignore-scripts --no-audit --no-fund "$tarball"
node --input-type=module -e "import { resolve } from '@jeongpd/korean-kinship'; if (resolve(['father']).label !== '아버지') process.exit(1);"
node -e "const { resolve } = require('@jeongpd/korean-kinship'); if (resolve(['father']).label !== '아버지') process.exit(1);"
printf "import { resolve } from '@jeongpd/korean-kinship';\nresolve(['father']);\n" > consumer.cts
cp consumer.cts consumer.mts
npm exec --yes --package typescript@5.6.3 -- tsc --noEmit --strict --module node16 consumer.cts consumer.mts
