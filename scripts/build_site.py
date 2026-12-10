#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_site.py — regenerate the site's data payload from data/.

The site is a single self-contained page: the dataset is inlined so the page works
from a file:// URL, from GitHub Pages, and offline, with no fetch and no CORS.

`data/` remains the single source of truth. This script re-derives the payload from
it, so the page can never drift from the verified data.

Usage:
  python3 scripts/build_site.py           # rewrite site/index.html payload
  python3 scripts/build_site.py --check   # fail if the page is out of date
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
PAGE = ROOT / "site" / "index.html"

DAY_FIELDS = ("index", "id", "name_ar", "name_en", "translit", "planet_ar", "planet_en",
              "heaven", "divine_name_ar", "divine_name_en", "attribute_ar",
              "prophet_ar", "prophet_en", "clime", "letter_ar", "mansion_ar",
              "mansion_n", "ruling_principle_ar", "sciences_ar")
MANSION_FIELDS = ("n", "name_ar", "letter_ar", "divine_name_ar", "created_ar", "day_ar")
LETTER_FIELDS = ("order", "letter_ar", "name_ar", "world_ar", "element_ar", "rank_ar")


def payload() -> dict:
    days = json.loads((DATA / "seven-days.json").read_text(encoding="utf-8"))
    mans = json.loads((DATA / "lunar-mansions.json").read_text(encoding="utf-8"))
    lets = json.loads((DATA / "letters.json").read_text(encoding="utf-8"))
    return {
        "build": "2026-12-09",
        "days": [{k: d.get(k) for k in DAY_FIELDS} for d in days["days"]],
        "mansions": [{k: m.get(k) for k in MANSION_FIELDS} for m in mans["mansions"]],
        "letters": [{k: l.get(k) for k in LETTER_FIELDS} for l in lets["letters"]],
    }


def render(html: str, data: dict) -> str:
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    start = html.index('<script id="data" type="application/json">')
    start = html.index(">", start) + 1
    end = html.index("</script>", start)
    return html[:start] + blob + html[end:]


def main() -> int:
    data = payload()
    html = PAGE.read_text(encoding="utf-8")
    new = render(html, data)
    if "--check" in sys.argv:
        if new == html:
            print("✓ site payload matches data/")
            return 0
        print("✗ site/index.html payload is stale — run python3 scripts/build_site.py")
        return 1
    PAGE.write_text(new, encoding="utf-8")
    print(f"✓ payload written ({len(new):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
