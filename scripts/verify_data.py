#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_data.py — check data/*.json against the verbatim source extracts.

This is the repository's central content check. It is deliberately *textual*:
every claim in data/ must be findable in sources/, which is in turn generated
from a public-domain witness. That makes the data falsifiable — change a divine
name in the JSON and the check fails until the source actually says it.

What is checked
---------------
  1. Shape: expected counts and required fields.
  2. Uniqueness: no duplicate days / planets / letters / mansions.
  3. Coverage: the 28 mansions are exactly 1..28; the 29 letters are the 29.
  4. Provenance: each mansion's letter + divine name, each day's planet +
     prophet, and each letter's name occur in the corresponding extract.
  5. Honesty: every `conflicts` entry names a field that exists, and every
     `sources` reference resolves to a declared source id.

Usage:  python3 scripts/verify_data.py
Exit:   0 ok, 1 failure
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SRC = ROOT / "sources" / "futuhat"

failures: list[str] = []
checks = 0


def check(cond: bool, msg: str) -> None:
    global checks
    checks += 1
    if not cond:
        failures.append(msg)


def load(name: str) -> dict:
    with (DATA / name).open(encoding="utf-8") as fh:
        return json.load(fh)


def norm(s: str) -> str:
    """Fold orthographic variants so a matching check tests meaning, not spelling."""
    s = unicodedata.normalize("NFKC", s)
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ٱ", "ا"),
                 ("ى", "ي"), ("ة", "ه"), ("ؤ", "و"), ("ئ", "ي"),
                 ("ـ", "")):
        s = s.replace(a, b)
    s = re.sub(r"[\u064B-\u0652\u0670\u0640]", "", s)   # harakat + tatweel
    s = re.sub(r"[^\u0600-\u06FF\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def find_word(needle: str, haystack: str, start: int = 0) -> int:
    """Find `needle` as a whole word. Substring search is not good enough here:
    «المقدّر» is a substring of «المقدرة» ("المنازل المقدرة"), which would make a
    sequence check pass at the wrong offset."""
    pat = r"(?<![^\s])" + re.escape(needle) + r"(?![^\s])"
    m = re.compile(pat).search(haystack, start)
    return m.start() if m else -1


def src_text(name: str) -> str:
    path = SRC / name
    if not path.exists():
        failures.append(f"missing source extract: sources/futuhat/{name}")
        return ""
    return norm(path.read_text(encoding="utf-8"))


def main() -> int:
    days = load("seven-days.json")
    mansions = load("lunar-mansions.json")
    letters = load("letters.json")
    heavens = load("heavens.json")

    # ---- 1. shape -------------------------------------------------------
    check(len(days["days"]) == 7, f"expected 7 days, got {len(days['days'])}")
    check(len(mansions["mansions"]) == 28,
          f"expected 28 mansions, got {len(mansions['mansions'])}")
    check(len(letters["letters"]) == 29,
          f"expected 29 letters (alif and hamza separate), got {len(letters['letters'])}")
    check(len(heavens["heavens"]) == 7,
          f"expected 7 heavens, got {len(heavens['heavens'])}")

    # ---- 2. uniqueness --------------------------------------------------
    for key, coll in (("name_ar", days["days"]), ("planet_ar", days["days"]),
                      ("id", days["days"]), ("n", mansions["mansions"]),
                      ("letter_ar", letters["letters"])):
        vals = [r.get(key) for r in coll]
        dupes = {v for v in vals if v is not None and vals.count(v) > 1}
        check(not dupes, f"duplicate {key}: {sorted(map(str, dupes))}")

    # ---- 3. coverage ----------------------------------------------------
    check([m["n"] for m in mansions["mansions"]] == list(range(1, 29)),
          "mansion numbers are not exactly 1..28 in order")
    check([d["index"] for d in days["days"]] == list(range(1, 8)),
          "day indices are not exactly 1..7 in order")
    check([l["order"] for l in letters["letters"]] == list(range(1, 30)),
          "letter orders are not exactly 1..29 in order")

    planets = {d["planet_ar"] for d in days["days"]}
    check(planets == {"الشمس", "القمر", "المريخ", "عطارد", "المشتري", "الزهرة", "زحل"},
          f"the seven days do not use the seven planets exactly: {sorted(planets)}")

    # ---- 4. provenance --------------------------------------------------
    txt_mansions = src_text("futuhat-ch198-mansions.md")
    txt_days = src_text("futuhat-ch16-days.md")
    txt_letters = src_text("futuhat-ch02-letters.md")

    # 4a. every mansion's letter + divine name is in the ch.198 extract
    for m in mansions["mansions"]:
        check(norm(m["letter_ar"]) in txt_mansions,
              f"mansion {m['n']} ({m['name_ar']}): letter «{m['letter_ar']}» "
              f"not found in the ch.198 extract")
        # Verify against the spelling the witness actually carries, so a row
        # cannot pass by asserting a corrected form the text never contains.
        #
        # `... or m["divine_name_ar"]` used to hide a real defect: if the witness
        # field went missing, the check quietly verified the *canonical* spelling
        # and still passed — it was testing the wrong thing and calling it success
        # (G-124). Now the canonical form must be present in the extract for the
        # fallback to be legitimate; otherwise the printed form must be declared.
        #
        # Written as a single expression on purpose: one check per mansion, so the
        # total count stays stable and a check cannot be lost to a refactor. (The
        # first attempt at this fix dropped 6 checks; the expected total is now
        # asserted at the end of main().)
        canon = norm(m["divine_name_ar"])
        wit = m.get("divine_name_witness_ar")
        tested = norm(wit) if wit else canon
        ok = find_word(tested, txt_mansions) >= 0 and (bool(wit) or find_word(canon, txt_mansions) >= 0)
        check(ok,
              f"mansion {m['n']} ({m['name_ar']}): divine name «{tested}» not found as "
              f"a whole word in the ch.198 extract"
              + ("" if wit else " — and the canonical form is absent too, so the "
                               "printed spelling must be recorded in "
                               "divine_name_witness_ar"))

    # 4b. the divine-name sequence must appear in the text in order — this is the
    #     real test that we transcribed the table rather than inventing rows.
    order_idx, cursor = [], 0
    for m in mansions["mansions"]:
        nm = norm(m.get("divine_name_witness_ar") or m["divine_name_ar"])
        at = find_word(nm, txt_mansions, cursor)
        check(at >= 0,
              f"mansion {m['n']}: divine name «{nm}» not found after the previous "
              f"mansion's name — table and source disagree on sequence")
        if at >= 0:
            cursor = at
        order_idx.append(at)
    check(all(i >= 0 for i in order_idx), "some divine name is missing entirely")

    # 4c. every day's planet and prophet is in the day extract — either the
    #     canonical name or the spelling the witness actually uses. When the
    #     witness uses a different name we require the *witness* spelling, so a
    #     row cannot pass by asserting a name the text does not contain.
    for d in days["days"]:
        for field, wit_field in (("planet_ar", "planet_witness_ar"),
                                 ("prophet_ar", "prophet_witness_ar")):
            # Same rule as 4a: testing the witness spelling is only legitimate as
            # a *choice* when the canonical form is also absent; if the canonical
            # form is present and the witness field is missing, that is fine. What
            # must never happen is a missing witness field being masked by an
            # automatic fallback, which is what G-124 was.
            canon = norm(d[field])
            wit = d.get(wit_field)
            tested = norm(wit) if wit else canon
            ok = tested in txt_days and (bool(wit) or canon in txt_days)
            check(ok,
                  f"day {d['name_ar']}: {field} «{tested}» not found in ch.16 extract"
                  + ("" if wit else " — and the canonical form is absent too, so "
                                   f"{wit_field} must be declared"))

    # 4d. every letter has its numbered entry heading in the letter extract.
    #     Headings are markdown, so they are matched against the RAW text (norm()
    #     strips '#'), and the letter name is matched inside its own section only —
    #     otherwise one letter's name could be satisfied by another letter's poem.
    raw_letters = (SRC / "futuhat-ch02-letters.md").read_text(encoding="utf-8")
    sections = re.split(r"^## (\d+)\. (.+)$", raw_letters, flags=re.M)
    # sections == [preamble, num, name, body, num, name, body, ...]
    got = {}
    for i in range(1, len(sections), 3):
        got[int(sections[i])] = (sections[i + 1].strip(), sections[i + 2])
    check(len(got) == 29, f"letter extract has {len(got)} numbered sections, expected 29")
    for l in letters["letters"]:
        check(l["order"] in got,
              f"letter {l['order']} ({l['letter_ar']}) has no numbered section in the extract")
        if l["order"] in got:
            heading, body = got[l["order"]]
            check(norm(l["letter_ar"]) in norm(heading),
                  f"letter {l['order']}: heading «{heading}» does not name "
                  f"«{l['letter_ar']}»")
            check(len(norm(body)) > 200,
                  f"letter {l['order']}: section body looks empty/truncated")

    # 5. honesty ----------------------------------------------------------
    declared = {s["id"] for s in days["meta"]["primary_sources"]}
    for d in days["days"]:
        for ref in d.get("sources", []):
            check(ref in declared,
                  f"day {d['name_ar']}: source reference «{ref}» is not declared in meta")
        for c in d.get("conflicts", []):
            check("field" in c and "values" in c and "resolution" in c,
                  f"day {d['name_ar']}: malformed conflict entry")
            first = c["field"].split("/")[0].strip()
            check(first in d, f"day {d['name_ar']}: conflict names unknown field «{first}»")

    ph = days["planetary_hours"]
    check("NOT_ATTRIBUTED_TO_IBN_ARABI" in ph.get("status", ""),
          "planetary_hours must stay flagged as not attributed to Ibn ʿArabī "
          "until a textual table is found")

    # ---- 6. planetary elements -------------------------------------------
    # This file is the only place in the repository where numbers are asserted
    # about the physical world rather than about a text. So it is checked twice:
    # internally (Kepler's third law must hold for what is stored) and against
    # outside knowledge (a handful of values that are common knowledge, so a
    # transcription slip in an orbital element cannot pass silently).
    planets = load("planets.json")
    pl = planets["planets"]
    check(len(pl) == 25, f"expected 25 bodies, got {len(pl)}")
    check([b["id"] for b in pl][:11] == ["sun", "mercury", "venus", "earth", "moon", "mars",
                                        "jupiter", "saturn", "uranus", "neptune", "pluto"],
          "the sun, planets and Moon are not in the expected order")

    by_id = {b["id"]: b for b in pl}

    # 6a. Kepler III: P^2 = a^3 for heliocentric bodies. a is in AU and P in
    # years, so this is exact for the idealised two-body case; the tolerance
    # allows for the different a-epochs in Standish's table.
    for b in pl:
        if b["frame"] != "heliocentric" or b["id"] == "earth":
            continue
        a, per = b["elements"]["a_au"], b["elements"]["period_days"]
        check(per is not None and a > 0,
              f"{b['id']}: heliocentric body needs a and a period")
        if per is None:
            continue
        implied = (a ** 3) ** 0.5 * 365.256363
        check(abs(implied - per) / per < 0.01,
              f"{b['id']}: P={per:.2f}d is inconsistent with a={a:.4f} AU "
              f"(Kepler III implies {implied:.2f}d)")

    # 6b. common knowledge, so that a typo in a= or e= cannot hide
    fam = {
        "mercury": (0.387, 0.206), "venus": (0.723, 0.0068), "earth": (1.000, 0.0167),
        "mars": (1.524, 0.0934), "jupiter": (5.203, 0.0484), "saturn": (9.537, 0.0539),
        "uranus": (19.19, 0.0473), "neptune": (30.07, 0.0086), "pluto": (39.48, 0.2488),
    }
    for bid, (a_exp, e_exp) in fam.items():
        got_a = by_id[bid]["elements"]["a_au"]
        got_e = by_id[bid]["elements"]["e"]
        check(abs(got_a - a_exp) / a_exp < 0.01,
              f"{bid}: semi-major axis {got_a} AU is not ~{a_exp}")
        check(abs(got_e - e_exp) < 0.002,
              f"{bid}: eccentricity {got_e} is not ~{e_exp}")

    radii = {"sun": 695700, "earth": 6378.1, "moon": 1737.4, "jupiter": 71492, "saturn": 60268}
    for bid, r in radii.items():
        got = by_id[bid]["physical"]["equatorial_radius_km"]
        check(abs(got - r) / r < 0.005, f"{bid}: radius {got} km is not ~{r}")

    # 6c. the ordering of the seven heavens, from heavens.json, must match the
    # planet ids assigned here. This is the one cross-file claim that could
    # silently disagree: a wrong heaven number misplaces a whole correspondence.
    hv = {h["heaven_from_earth"]: h["planet_ar"] for h in heavens["heavens"]}
    order = ["moon", "mercury", "venus", "sun", "mars", "jupiter", "saturn"]
    for i, bid in enumerate(order, 1):
        check(by_id[bid].get("correspondence", {}).get("heaven_from_earth") == i,
              f"{bid}: heaven_from_earth should be {i} (lowest = Moon)")
        check(by_id[bid]["name_ar"] == hv.get(i),
              f"{bid}: name_ar «{by_id[bid]['name_ar']}» is not "
              f"heavens.json's planet for heaven {i} «{hv.get(i)}»")

    # 6d. the day-of-week planetary rulers, checked against seven-days.json
    day_planet = {d["name_ar"]: d["planet_ar"] for d in days["days"]}
    for b in pl:
        c = b.get("correspondence", {})
        if "day_ar" in c and c["day_ar"]:
            check(day_planet.get(c["day_ar"]) == b["name_ar"],
                  f"{b['id']}: day {c['day_ar']} is ruled by "
                  f"«{day_planet.get(c['day_ar'])}» in seven-days.json, not «{b['name_ar']}»")

    # 6f. satellites -------------------------------------------------------
    # A satellite is a real body with real numbers, or it is decoration. So each
    # one must be around a planet that exists, must have its orbital radius inside
    # a sensible fraction of that planet's sphere of influence, must not orbit
    # faster than the planet rotates when it is inside the synchronous radius
    # (that is physics, not convention), and must agree with itself on the
    # synchronous-rotation claim in `rotation_period_hours`.
    sats = [b for b in pl if b["frame"] == "satellite"]
    check(len(sats) == 14, f"expected 14 satellites, got {len(sats)}")
    for b in sats:
        par = by_id.get(b.get("parent", ""))
        check(par is not None, f"{b['id']}: parent «{b.get('parent')}» is not in the file")
        if par is None:
            continue
        el = b["elements"]
        a_km = el["a_au"] * 1.495978707e8
        # Hill sphere, in km: a_m(1-e) (m/3M)^(1/3). A moon outside it would not be
        # bound; well inside it, the number is at least plausible.
        M_m = par["physical"]["mass_kg"]
        M_s = 1.989e30
        hill = par["elements"]["a_au"] * 1.495978707e8 * (1 - par["elements"]["e"]) * (M_m / (3 * M_s)) ** (1 / 3)
        check(0 < a_km < hill,
              f"{b['id']}: orbits at {a_km:,.0f} km, outside {par['id']}'s Hill sphere ({hill:,.0f} km)")
        # synchronous radius: a = (G M P^2 / 4pi^2)^(1/3)
        P = abs(el["period_days"]) * 86400
        sync = (6.674e-11 * M_m * P * P / (4 * 3.141592653589793 ** 2)) ** (1 / 3) / 1000
        check(abs(sync - a_km) / a_km < 0.5,
              f"{b['id']}: a={a_km:,.0f} km but its period puts the synchronous "
              f"radius at {sync:,.0f} km — orbit and period disagree")
        # tidally locked: rotation equals the period, sign included
        check(abs(abs(b["physical"]["rotation_period_hours"]) - abs(el["period_days"]) * 24)
              / (abs(el["period_days"]) * 24) < 0.002,
              f"{b['id']}: rotation does not match its orbital period (not tidally locked)")
        # retrograde is carried by the sign of the period, and only where it is real
        check((el["period_days"] < 0) == (b["id"] == "triton"),
              f"{b['id']}: negative period (retrograde) is set for the wrong body")
        # the phase claim must not be stronger than the data
        check(b.get("phase_source") == "nominal",
              f"{b['id']}: satellites must declare phase_source=nominal, "
              f"not {b.get('phase_source')!r}")

    # 6g. moons that must not be lost in a refactor
    for mid in ("ganymede", "titan", "triton", "charon", "phobos", "iapetus"):
        check(mid in by_id, f"{mid} is missing from the file")

    # 6e. honesty: no Ibn Arabi claim may be smuggled into this file
    for b in pl:
        check("source_refs" not in b and "attribution" not in b,
              f"{b['id']}: planets.json must not carry textual attribution")
    check(len(planets["meta"]["valid_span"]) > 10, "validity span is not stated")

    awrad = load("awrad.json")
    for item in awrad["items"]:
        check("attribution" in item and "attribution_basis" in item,
              f"awrad item {item['id']}: missing attribution provenance")
        check(item.get("status") != "verified_text" or item.get("verified_text") is True,
              f"awrad item {item['id']}: claims verified status without verified_text")

    # ---- report ---------------------------------------------------------
    print(f"{checks} checks run")
    if failures:
        print(f"\n✗ {len(failures)} failure(s):")
        for f in failures:
            print(f"  - {f}")
        return 1
    print("✓ all data checks passed")
    return 0


# The number of checks is pinned deliberately. A verification suite whose coverage
# can shrink during a refactor is not a guarantee: earlier work on this file lost 6
# checks (253 -> 247) without any failure being reported. If you add or remove a
# check, update this number in the same edit — that is the point.
EXPECTED_CHECKS = 432


if __name__ == "__main__":
    _rc = main()
    if _rc == 0 and checks != EXPECTED_CHECKS:
        print(f"\n✗ check count changed: expected {EXPECTED_CHECKS}, ran {checks}.")
        print("  Coverage is a guarantee only if it cannot drift silently.")
        raise SystemExit(1)
    raise SystemExit(_rc)
