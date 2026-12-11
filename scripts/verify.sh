#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# verify.sh — the single command that decides whether this repository is sound.
#
# Runs, in order:
#   1. shell syntax check on every script
#   2. JSON well-formedness on every data file
#   3. verbatim source extracts are current (regenerated and compared)
#   4. data ↔ source provenance checks
#   5. secret scan of the working tree
#   6. no absolute localhost URLs in files that ship
#
# Exit 0 only if every stage passes. Nothing should be pushed when this fails.
# ---------------------------------------------------------------------------
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

pass=0
fail=0
skip=0

ok()   { printf '  \033[32m✓\033[0m %s\n' "$1"; pass=$((pass+1)); }
bad()  { printf '  \033[31m✗\033[0m %s\n' "$1"; fail=$((fail+1)); }
note() { printf '  \033[33m·\033[0m %s\n' "$1"; skip=$((skip+1)); }

stage() { printf '\n\033[1m%s\033[0m\n' "$1"; }

# ---- 1. shell syntax -------------------------------------------------------
stage "1. shell syntax"
for f in scripts/*.sh; do
  [[ -e "$f" ]] || continue
  if bash -n "$f" 2>/dev/null; then ok "$f"; else bad "$f (syntax error)"; fi
done

# ---- 2. JSON well-formedness ----------------------------------------------
stage "2. data JSON"
for f in data/*.json; do
  [[ -e "$f" ]] || continue
  if python3 -c 'import json,sys; json.load(open(sys.argv[1],encoding="utf-8"))' "$f" 2>/dev/null; then
    ok "$f"
  else
    bad "$f (invalid JSON)"
  fi
done

# ---- 2b. JSON Schema conformance -------------------------------------------
# Separate from stage 2: well-formed JSON can still violate the declared schema.
# `jsonschema` is a dev-only dependency; its absence is reported as SKIPPED, never
# as a pass, because a silently skipped check is worse than no check.
stage "2b. data conforms to schema/"
PY_BIN=""
for cand in ".venv/bin/python" "python3"; do
  if [[ -x "$cand" || "$cand" == "python3" ]]; then
    if "$cand" -c 'import jsonschema' 2>/dev/null; then PY_BIN="$cand"; break; fi
  fi
done
if [[ -z "$PY_BIN" ]]; then
  note "jsonschema not installed — schema conformance NOT checked (see scripts/validate_schemas.py)"
else
  if "$PY_BIN" scripts/validate_schemas.py --require >/tmp/schema_check.log 2>&1; then
    ok "all 5 data files validate against schema/"
  else
    bad "schema conformance failed:"
    sed 's/^/      /' /tmp/schema_check.log
  fi
fi

# ---- 3. extracts current ---------------------------------------------------
stage "3. source extracts are current"
if [[ ! -s ".corpus-cache/0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1" ]]; then
  note "witness not cached — run ./scripts/fetch_corpus.sh to enable freshness + provenance checks"
else
  if python3 scripts/extract_futuhat.py --check >/tmp/extract_check.log 2>&1; then
    ok "all extracts match the witness"
  else
    bad "extracts are stale or missing:"
    sed 's/^/      /' /tmp/extract_check.log
  fi
fi

# ---- 4. provenance ---------------------------------------------------------
stage "4. data ↔ source provenance"
if python3 scripts/verify_data.py >/tmp/verify_data.log 2>&1; then
  ok "$(head -1 /tmp/verify_data.log)"
else
  bad "data checks failed:"
  sed 's/^/      /' /tmp/verify_data.log
fi

# ---- 4b. the site is in step with the data --------------------------------
stage "4b. site payload is current"
if python3 scripts/build_site.py --check >/tmp/site_check.log 2>&1; then
  ok "site/index.html payload matches data/"
else
  bad "site payload is stale:"
  sed 's/^/      /' /tmp/site_check.log
fi

# ---- 4c. astronomy invariants ---------------------------------------------
# The page computes the hour and the mansion in the browser. That arithmetic is
# part of the product, so it is tested — a wrong planetary hour is a wrong claim
# about the tradition, not a cosmetic bug.
stage "4c. astronomy invariants"
if command -v node >/dev/null 2>&1; then
  if node tests/astro.test.mjs >/tmp/astro.log 2>&1; then
    ok "$(grep -oE '[0-9]+ astronomy checks' /tmp/astro.log) passed"
  else
    bad "astronomy tests failed:"
    sed 's/^/      /' /tmp/astro.log
  fi
else
  note "node not installed — astronomy tests NOT run"
fi

# ---- 4d. the page actually runs -------------------------------------------
# No browser is available here, so the page's script is executed against a DOM
# stub. This is what catches a TypeError inside render() or a panel that silently
# renders empty — the failure modes a screenshot would show but a file read would not.
stage "4d. page runs without errors"
if command -v node >/dev/null 2>&1; then
  if node tests/page.test.mjs >/tmp/page.log 2>&1; then
    ok "$(grep -oE '[0-9]+ page checks' /tmp/page.log) passed"
  else
    bad "page smoke test failed:"
    sed 's/^/      /' /tmp/page.log
  fi
else
  note "node not installed — page smoke test NOT run"
fi

# ---- 4e. orbital mechanics -------------------------------------------------
# The chart's positions are a claim about the world, so they are tested the way
# the hours are: against Kepler's equation, the third law, and the calendar's own
# equinoxes. A wrong distance is not a cosmetic bug.
stage "4e. orbital mechanics"
if command -v node >/dev/null 2>&1; then
  if node tests/sim.test.mjs >/tmp/sim.log 2>&1; then
    ok "$(grep -oE '[0-9]+ orbital mechanics checks' /tmp/sim.log) passed"
  else
    bad "orbital mechanics tests failed:"
    sed 's/^/      /' /tmp/sim.log
  fi
else
  note "node not installed — orbital mechanics tests NOT run"
fi

# ---- 5. secret scan --------------------------------------------------------
stage "5. secret scan"
# Look for credential-shaped strings in tracked-ish files. Deliberately simple:
# this is a research repo, and a false positive costs a comment, not a build.
if command -v git >/dev/null 2>&1 && git rev-parse --git-dir >/dev/null 2>&1; then
  hits=$(git ls-files -co --exclude-standard 2>/dev/null \
    | grep -vE '^\.corpus-cache/' \
    | xargs -r grep -InE \
        '(ghp_[A-Za-z0-9]{24,}|gho_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{30,}|sk-[A-Za-z0-9]{32,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,})' \
        2>/dev/null || true)
  if [[ -z "$hits" ]]; then
    ok "no credential-shaped strings found"
  else
    bad "possible secrets:"
    printf '%s\n' "$hits" | sed 's/^/      /'
  fi
else
  note "not a git working tree — secret scan skipped"
fi

# ---- 6. no localhost in shipping files -------------------------------------
# A literal localhost URL breaks the preview proxy: the user's browser is not the
# sandbox, so it must reach services through relative paths. Documentation
# sometimes has to *quote* one, so a line may opt out with the marker
# below -- attached to the offending LINE, deliberately, so the exception cannot
# silently cover a neighbouring line. The filter is Python rather than a grep
# chain: an earlier grep version of this check was inverted by its own negation
# and passed when it should have failed (see IMPLEMENTATION_LOG, G-007).
stage "6. no absolute localhost URLs"
hits=$(python3 - <<'PYEOF'
import os, re
MARK = "verify:allow-localhost-example"
PAT = re.compile(r"https?://(localhost|127\.0\.0\.1)")
EXTS = (".json", ".md", ".js", ".ts", ".tsx", ".html", ".sh", ".py", ".yml", ".yaml")
SKIP_DIRS = {".git", ".corpus-cache", "node_modules", ".next", "dist", "build",
             ".venv", "venv", ".tox", ".mypy_cache", "__pycache__", "site-packages"}
root = os.getcwd()
for dirpath, dirnames, filenames in os.walk(root):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    for fn in filenames:
        if not fn.endswith(EXTS):
            continue
        path = os.path.join(dirpath, fn)
        try:
            with open(path, encoding="utf-8", errors="replace") as fh:
                for n, line in enumerate(fh, 1):
                    if PAT.search(line) and MARK not in line:
                        rel = os.path.relpath(path, root)
                        print(f"{rel}:{n}:{line.strip()[:160]}")
        except OSError:
            continue
PYEOF
)
if [[ -z "$hits" ]]; then
  ok "no absolute localhost URLs"
else
  bad "localhost references (break the preview proxy):"
  printf '%s\n' "$hits" | sed 's/^/      /'
fi

# ---- summary ---------------------------------------------------------------
printf '\n\033[1m%s\033[0m\n' "summary"
printf '  passed: %d   failed: %d   skipped: %d\n\n' "$pass" "$fail" "$skip"

if [[ "$fail" -gt 0 ]]; then
  printf '\033[31m✗ verification failed\033[0m\n'
  exit 1
fi
printf '\033[32m✓ all checks passed\033[0m\n'
