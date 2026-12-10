#!/usr/bin/env bash
set -euo pipefail
ref=${1:?Git ref required}
if [[ ! "$ref" =~ ^refs/tags/v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; then
  echo "Not a canonical stable release tag: $ref" >&2
  exit 1
fi
version=$(node -p 'require("./package.json").version')
if [[ "$ref" != "refs/tags/v$version" ]]; then
  echo "Release tag $ref does not match package.json version $version" >&2
  exit 1
fi
