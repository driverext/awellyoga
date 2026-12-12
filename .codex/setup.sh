#!/bin/sh
# Run from the checkout with Node 24. No hosted credentials required.
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in
  ''|--studio) ;;
  *) echo 'Usage: sh .codex/setup.sh [--studio]' >&2; exit 2 ;;
esac
export npm_config_cache="${npm_config_cache:-$PWD/.angular/cache/npm}"
npm ci --no-audit --no-fund
if [ "${1:-}" = --studio ]; then
  npm ci --prefix sanity/awell-yoga --no-audit --no-fund
fi
