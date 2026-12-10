#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""validate_schemas.py — validate data/*.json against schema/*.json.

Why this exists
---------------
Each data file declares a relative `$schema`. Without a check, those references
rot: the schema drifts from the data and nothing notices. This closes that loop.

Requires `jsonschema` (dev-only dependency; the repository itself needs nothing
beyond the stdlib at runtime). Install it however you prefer, e.g.

    python3 -m venv .venv && .venv/bin/pip install jsonschema

If `jsonschema` is absent the script exits with code 2 (a distinct signal from a
validation failure) so that verify.sh can report it as skipped rather than passed.

Usage:
  python3 scripts/validate_schemas.py
  python3 scripts/validate_schemas.py --require     # treat missing dep as failure
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

PAIRS = [
    ("seven-days.json", "seven-days.schema.json"),
    ("lunar-mansions.json", "mansions.schema.json"),
    ("letters.json", "letters.schema.json"),
    ("heavens.json", "heavens.schema.json"),
    ("awrad.json", "awrad.schema.json"),
    ("planets.json", "planets.schema.json"),
]


def main() -> int:
    require = "--require" in sys.argv
    try:
        import jsonschema
    except ImportError:
        print("jsonschema not installed — schema validation skipped "
              "(pip install jsonschema, or run with --require to make this fatal)")
        return 1 if require else 2

    failures = 0
    for data_name, schema_name in PAIRS:
        data_path = DATA / data_name
        schema_path = ROOT / "schema" / schema_name
        if not schema_path.exists():
            print(f"✗ {data_name}: schema/{schema_name} is missing")
            failures += 1
            continue
        data = json.loads(data_path.read_text(encoding="utf-8"))
        schema = json.loads(schema_path.read_text(encoding="utf-8"))

        # The declared $schema must actually point at this file — a wrong or
        # relative-to-nowhere path is a real defect, not cosmetic.
        declared = data.get("$schema")
        expected = f"../schema/{schema_name}"
        if declared != expected:
            print(f"✗ {data_name}: $schema is {declared!r}, expected {expected!r}")
            failures += 1

        validator = jsonschema.Draft202012Validator(schema)
        errors = sorted(validator.iter_errors(data), key=lambda e: list(e.path))
        if errors:
            failures += len(errors)
            print(f"✗ {data_name}: {len(errors)} schema error(s)")
            for e in errors[:6]:
                where = "/".join(str(p) for p in e.path) or "(root)"
                print(f"    at {where}: {e.message[:160]}")
        else:
            print(f"✓ {data_name}")

    if failures:
        print(f"\n✗ {failures} schema failure(s)")
        return 1
    print("\n✓ all data files validate against their schemas")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
