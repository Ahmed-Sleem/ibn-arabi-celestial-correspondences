#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_app.py — inline data/ into app/index.html.

The app is one self-contained file: no framework, no build step, no network
request. That is what makes it work from a file:// URL, from GitHub Pages and
offline, and it is the one deployment property worth keeping from v1.

`data/` stays the single source of truth. This script re-derives the payload, so
the face can never drift from the verified data.

Usage:
  python3 scripts/build_app.py           # rewrite the payload
  python3 scripts/build_app.py --check   # fail if the app is out of date
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
APP = ROOT / "app" / "index.html"

DAY_FIELDS = ("index", "id", "name_ar", "name_en", "planet_ar", "planet_en",
              "heaven", "divine_name_ar", "divine_name_en", "attribute_ar",
              "prophet_ar", "prophet_en", "clime", "letter_ar", "mansion_ar",
              "mansion_n", "ruling_principle_ar", "sciences_ar")
MANSION_FIELDS = ("n", "name_ar", "letter_ar", "divine_name_ar", "created_ar", "day_ar")
LETTER_FIELDS = ("order", "letter_ar", "name_ar", "world_ar", "element_ar", "rank_ar")
HEAVEN_FIELDS = ("heaven_from_earth", "name_ar", "planet_ar", "planet_en",
                 "divine_name_ar", "divine_name_alt_ar", "prophet_ar", "day_ar",
                 "mansion_ar", "mansion_n", "letter_ar", "spirits_ar", "special_ar")
PLANET_FIELDS = ("id", "name_ar", "name_en", "kind", "frame", "parent", "elements",
                 "jpl_rates_per_century", "physical", "correspondence")
AWRAD_FIELDS = ("id", "title_ar", "verified_text", "status", "attribution_basis")


def payload() -> dict:
    def load(name):
        return json.loads((DATA / name).read_text(encoding="utf-8"))

    days = load("seven-days.json")
    mans = load("lunar-mansions.json")
    lets = load("letters.json")
    heav = load("heavens.json")
    plts = load("planets.json")
    awr = load("awrad.json")

    return {
        "build": "2026-12-11",
        "days": [{k: d.get(k) for k in DAY_FIELDS} for d in days["days"]],
        "mansions": [{k: m.get(k) for k in MANSION_FIELDS} for m in mans["mansions"]],
        "letters": [{k: l.get(k) for k in LETTER_FIELDS} for l in lets["letters"]],
        "heavens": [{k: h.get(k) for k in HEAVEN_FIELDS} for h in heav["heavens"]],
        "layers": heav["cosmology_layers"],
        "planets": [{k: p.get(k) for k in PLANET_FIELDS} for p in plts["planets"]],
        "awrad": [{k: a.get(k) for k in AWRAD_FIELDS} for a in awr["items"]],
    }


def render(html: str, data: dict) -> str:
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    marker = '<script id="data" type="application/json">'
    start = html.index(marker) + len(marker)
    end = html.index("</script>", start)
    return html[:start] + blob + html[end:]


def main() -> int:
    data = payload()
    html = APP.read_text(encoding="utf-8")
    new = render(html, data)
    if "--check" in sys.argv:
        if new == html:
            print("✓ app payload matches data/")
            return 0
        print("✗ app/index.html payload is stale — run python3 scripts/build_app.py")
        return 1
    APP.write_text(new, encoding="utf-8")
    print(f"✓ payload written ({len(new):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
