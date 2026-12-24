#!/usr/bin/env bash
# Compares the current build with the store at another git ref, screenshot by screenshot.
#   pnpm --filter store build && pnpm --filter store test:parity            # against before-v1
#   pnpm --filter store build && pnpm --filter store test:parity after
# The other version is built once in tmp/parity/<ref> and reused.
set -euo pipefail
ref="${1:-before-v1}"
root="$(git rev-parse --show-toplevel)"
tree="$root/tmp/parity/$ref"
if [ ! -f "$tree/store/out/index.html" ]; then
  [ -d "$tree" ] || git -C "$root" worktree add --detach "$tree" "$ref"
  (cd "$tree" && pnpm install --frozen-lockfile --prefer-offline && pnpm --filter store build)
fi
cd "$root/store"
PARITY_OUT="$tree/store/out" pnpm exec playwright test parity.spec.ts "${@:2}"
