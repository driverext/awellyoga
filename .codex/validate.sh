#!/bin/sh
# Local checks only. No publication, live integrations or credentials.
set -eu
cd "$(dirname "$0")/.."
case "$(git branch --show-current)" in
  codex/*) ;;
  *) echo 'Use an isolated codex/ branch' >&2; exit 1 ;;
esac
test -z "$(git status --porcelain)" || { echo 'Commit the scoped changes first' >&2; exit 1; }
revision=$(git rev-parse HEAD)
git diff --check origin/master...HEAD
node --test .codex/*.test.mjs
npm run lint --if-present
NG_CLI_ANALYTICS=false npm run build
npm test -- --watch=false --browsers=ChromeHeadless
test "$revision" = "$(git rev-parse HEAD)"
test -z "$(git status --porcelain)"
echo "Validated $revision"
