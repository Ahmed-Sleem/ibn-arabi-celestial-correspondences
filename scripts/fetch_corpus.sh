#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# fetch_corpus.sh — fetch the machine-readable witnesses this repo depends on.
#
# Nothing large is vendored in git. This script downloads the witnesses into
# .corpus-cache/ (git-ignored) so scripts/extract_futuhat.py and
# scripts/verify_data.py can run.
#
# Why GitHub-API rather than raw.githubusercontent.com:
#   the OpenITI file is 17 MB; the contents API + blob API is what the
#   project's own tooling uses, and the blob API is the only route available
#   from restricted networks. Override with OPENITI_RAW=1 to use raw URLs.
#
# Usage:  ./scripts/fetch_corpus.sh
# ---------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CACHE="$ROOT/.corpus-cache"
mkdir -p "$CACHE"

FUTUHAT="$CACHE/0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1"
FUTUHAT_SHA="cc2782fd8f9a7855675f253e1cbc53509d7628fc"
OPENITI_REPO="OpenITI/RELEASE"
OPENITI_PATH="data/0638IbnCarabi/0638IbnCarabi.FutuhatMakkiyya/0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1"

if [[ -s "$FUTUHAT" ]]; then
  echo "✓ Futūḥāt already cached: $FUTUHAT ($(wc -c <"$FUTUHAT") bytes)"
else
  echo "→ fetching Futūḥāt (JK_009237, ~17 MB)…"
  if [[ "${OPENITI_RAW:-0}" == "1" ]]; then
    curl -fsSL --retry 3 \
      "https://raw.githubusercontent.com/$OPENITI_REPO/master/$OPENITI_PATH" \
      -o "$FUTUHAT"
  else
    curl -fsSL --retry 3 \
      -H "Accept: application/vnd.github.raw" \
      "https://api.github.com/repos/$OPENITI_REPO/git/blobs/$FUTUHAT_SHA" \
      -o "$FUTUHAT"
  fi
  echo "✓ saved $(wc -c <"$FUTUHAT") bytes"
fi

# Sanity: must look like the OpenITI Futūḥāt, not an error page.
if ! head -c 200 "$FUTUHAT" | grep -q 'OpenITI'; then
  echo "✗ cached file does not look like an OpenITI text — delete $FUTUHAT and retry" >&2
  exit 1
fi

cat >"$CACHE/README.txt" <<'EOF'
.corpus-cache/ holds third-party witnesses fetched by scripts/fetch_corpus.sh.
Git-ignored on purpose: 17 MB of public-domain Arabic text is better fetched
than cloned. Regenerating the extracts in sources/ requires this directory.
EOF

echo
echo "Next:  python3 scripts/extract_futuhat.py   # rebuild sources/futuhat/*.md"
echo "       python3 scripts/verify_data.py        # check data/*.json against the witness"
