#!/usr/bin/env bash
# Checks the cache headers of a store.
#   pnpm measure:headers -- <url> before    everything says no-store
#   pnpm measure:headers -- <url> after     files with a version are kept for a year, pages are not
# One exception, on *.vercel.app only: Vercel sends its own header for the files Next.js builds
# (/_next/static/immutable/), whatever vercel.json says. The slow store can't change that.
set -uo pipefail
[ "${1:-}" = "--" ] && shift
base="${1:?Give the address of a store}"; base="${base%/}"
want="${2:-before}"
wrong=0
html="$(curl -fsS "$base/")" || { echo "No answer from $base"; exit 2; }
first() { grep -oE "$1" <<<"$html" | head -1; }
check() { # path, pattern
  local path="$1" pattern="$2" got
  [ -n "$path" ] || return 0
  got="$(curl -fsSI "$base$path" | tr -d '\r' | awk 'tolower($1)=="cache-control:"{sub(/^[^ ]+ /,"");print}')"
  if [[ "$got" =~ $pattern ]]; then echo "ok     $path  ($got)"
  elif [ "$want" = before ] && [[ "$base" =~ ^https://[^/]+\.vercel\.app$ && "$path" == /_next/static/immutable/* && "$got" =~ ^public,\ ?max-age=31536000,\ ?immutable$ ]]; then
    echo "ok*    $path  ($got)"; echo "       * Vercel always sends this for the files Next.js builds. The measured slow store let browsers keep nothing."
  else echo "WRONG  $path  (${got:-no header}), expected $pattern"; wrong=1; fi
}
script="$(first '/_next/static/[^"]+\.js')"
if [ "$want" = before ]; then
  for path in / /about "$script" /fonts/ZillaSlab-SemiBold.ttf /images/originals/hero-mill-interior.jpg; do check "$path" '^no-store$'; done
else
  for path in / /about; do check "$path" 'max-age=0.*stale-while-revalidate'; done
  image="$(first '/images/r/[^" ,]+')"; font="$(first '/fonts/[^"]+\.woff2')"
  [ -n "$image" ] && [ -n "$font" ] || { echo "WRONG  no resized photo or WOFF2 font in the page"; wrong=1; }
  for path in "$script" "$image" "$font"; do check "$path" 'max-age=31536000.*immutable'; done
fi
exit $wrong
