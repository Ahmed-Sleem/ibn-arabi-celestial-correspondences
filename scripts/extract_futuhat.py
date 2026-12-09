#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""extract_futuhat.py — regenerate the verbatim source extracts in sources/futuhat/.

Why this exists
---------------
Every correspondence in data/*.json points at a line range in the OpenITI
Futūḥāt witness. Those ranges are declared once, here, and the Markdown files
under sources/futuhat/ are generated from them. Edit a range once, rerun, and
all extracts stay consistent with the data they justify.

Requirements
------------
  ./scripts/fetch_corpus.sh          # populates .corpus-cache/

Usage
-----
  python3 scripts/extract_futuhat.py            # write the extracts
  python3 scripts/extract_futuhat.py --check    # only verify they are current
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WITNESS = ROOT / ".corpus-cache" / "0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1"
OUTDIR = ROOT / "sources" / "futuhat"

# ---------------------------------------------------------------------------
# Line ranges (1-based, inclusive) into the OpenITI witness.
# Keep in sync with the "locus" fields in data/*.json.
# ---------------------------------------------------------------------------
RANGES: dict[str, dict] = {
    "futuhat-ch198-mansions.md": dict(
        title_ar="الفتوحات المكية — الباب 198: فصول الأسماء الإلهية (المنازل الثمانية والعشرون)",
        title_en="Futūḥāt II.390–392 — the 28 lunar mansions, each bound to a divine Name, a created thing, and a letter",
        locus="ج2 ص390–392",
        span=(62060, 62140),
        keep_markup=True,
    ),
    "futuhat-ch198-heavens.md": dict(
        title_ar="الفتوحات المكية — الباب 198: الفصول 21–27 (السماوات السبع وخوّاناتها)",
        title_en="Futūḥāt II.434–443 — the seven heavens, their planets, prophets, letters, mansions and days",
        locus="ج2 ص434–443",
        span=(64485, 64720),
        keep_markup=True,
    ),
    "futuhat-ch16-days.md": dict(
        title_ar="الفتوحات المكية — الباب 16: الأبدال السبعة وأيام الأسبوع",
        title_en="Futūḥāt I.208–209 — the seven days with their planets, prophets, climes and sciences",
        locus="ج1 ص208–209",
        span=(8270, 8345),
        keep_markup=True,
    ),
    "futuhat-ch61-days.md": dict(
        title_ar="الفتوحات المكية — الباب 61: إحالة إلى التنزلات الموصلية في أبواب الأيام",
        title_en="Futūḥāt I.370–371 — Ibn ʿArabī refers to al-Tanazzulāt al-Mawṣiliyya for the day-by-day detail",
        locus="ج1 ص370–371",
        span=(15860, 15885),
        keep_markup=True,
    ),
    "futuhat-ch2-letter-classes.md": dict(
        title_ar="الفتوحات المكية — الباب 2: مراتب الحروف وأعوالمها",
        title_en="Futūḥāt I.100–102 — the classes and worlds of the letters",
        locus="ج1 ص100–102",
        span=(2900, 2960),
        keep_markup=True,
    ),
    "futuhat-friday-hour.md": dict(
        title_ar="الفتوحات المكية — فضل يوم الجمعة وساعتها",
        title_en='Futūḥāt I.569–570 — why Friday is the best day; the "hour" of Friday likened to Laylat al-Qadr',
        locus="ج1 ص569–570",
        span=(24820, 24900),
        keep_markup=True,
    ),
    "futuhat-falak-mansions.md": dict(
        title_ar="الفتوحات المكية — الفلك المكوّكب والمنازل الثمانية والعشرون",
        title_en="Futūḥāt — the sphere of the fixed stars and the 28 mansions, with the full list of names",
        locus="ج2 (فلك المنازل)",
        span=(76915, 76945),
        keep_markup=True,
    ),
}

HEADER = """<!--
  PRIMARY SOURCE EXTRACT — do not edit by hand; regenerate with scripts/extract_futuhat.py
  Work:       الفتوحات المكية (al-Futūḥāt al-Makkiyya), Muḥyī al-Dīn Ibn ʿArabī (d. 638 AH)
  Witness:    OpenITI release, file JK_009237-ara1 (4 vols), transcribed from the
              Dār Ṣādir / Būlāq-derived edition; page markers PageVxxPyyy retained.
  Status:     Public domain (author d. 638 AH / 1240 CE).
  Editing:    Minimal — mARkdown structural markers (# and ~) and msNNNN page-break
              markers are kept or stripped as noted per file. Orthography is the
              witness's, NOT normalised. Transcription errors are preserved on purpose:
              do not silently correct them.
  Use:        This is the citation anchor for the rows in /data/*.json.
-->

"""

# The 29 letter entries of chapter 2, pulled by their structural heading.
LETTERS_FILE = "futuhat-ch02-letters.md"
LETTERS_HEADER = """<!--
  PRIMARY SOURCE EXTRACT — do not edit by hand; regenerate with scripts/extract_futuhat.py
  Work:  الفتوحات المكية, الباب الثاني: في معرفة مراتب الحروف والحركات من العالم
  Witness: OpenITI JK_009237, lines 2552–4800 (ج1 ص100–127)
  Status: Public domain.
  Editing: entry headings normalised to '## ' for readability; the Arabic body of each
           letter is verbatim, line-wrapped as in the witness. Transcription errors kept.
-->

# الفتوحات المكية — الباب 2: الحروف التسعة والعشرون حرفًا حرفًا

**Futūḥāt I.100–127 — the 29 letters one by one (the *tawajjuḥāt al-ḥurūf* material)**

Each entry gives the letter's poem followed by a prose schema covering its world
(عالمه), point of articulation (مخرجه), numerical value (عدده), simple letters
(بسائطه), sphere (فلكه), the sunna of that sphere's motion (سنى حركة فلكه), rank
(مرتبته), where its authority appears (ظهور سلطانه), nature (طبعه), element
(عنصره), motion (حركته) and perfection (كماله). Those prose fields are the source
of `data/letters.json`.

---
"""


def load_lines() -> list[str]:
    if not WITNESS.exists():
        sys.exit(
            f"✗ witness not found: {WITNESS}\n"
            f"  run ./scripts/fetch_corpus.sh first"
        )
    return WITNESS.read_text(encoding="utf-8").split("\n")


def clean_block(seg: list[str], keep_markup: bool) -> str:
    out = []
    for line in seg:
        if not keep_markup:
            line = re.sub(r"^#\s*\|?\s*", "", line)
        line = re.sub(r"\bms\d+\b", "", line)
        out.append(line.rstrip())
    return "\n".join(out)


def build_letter_extract(lines: list[str]) -> str:
    heads = [
        i
        for i, l in enumerate(lines)
        if re.match(r"^# \| (?:ومن ذلك|فمن ذلك) حرف ", l)
    ]
    if not heads:
        sys.exit("✗ no letter headings found — witness layout changed?")
    parts = [LETTERS_HEADER]
    for k, i in enumerate(heads):
        end = heads[k + 1] if k + 1 < len(heads) else min(i + 18, len(lines))
        name = re.sub(r"^# \| (?:ومن ذلك|فمن ذلك) حرف ", "", lines[i]).strip()
        parts.append(f"\n## {k + 1}. {name}\n")
        body = []
        for j in range(i + 1, end):
            if lines[j].startswith("# |"):
                break
            body.append(re.sub(r"^~~?", "", lines[j]).strip())
        while body and not body[-1]:
            body.pop()
        parts.append("\n".join(body))
        parts.append("")
    return "\n".join(parts)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="verify extracts are current, write nothing")
    args = ap.parse_args()

    lines = load_lines()
    OUTDIR.mkdir(parents=True, exist_ok=True)
    stale: list[str] = []

    for name, spec in RANGES.items():
        a, b = spec["span"]
        body = clean_block(lines[a - 1 : b], spec["keep_markup"])
        text = (
            HEADER
            + f"# {spec['title_ar']}\n\n"
            + f"**{spec['title_en']}**\n\n"
            + f"- الموضع: {spec['locus']}\n"
            + f"- نطاق الأسطر في شاهد OpenITI: {a}–{b}\n\n---\n\n"
            + f"```\n{body}\n```\n"
        )
        path = OUTDIR / name
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != text:
                stale.append(name)
        else:
            path.write_text(text, encoding="utf-8")
            print(f"✓ {name}  ({len(text):,} chars)")

    letters = build_letter_extract(lines)
    path = OUTDIR / LETTERS_FILE
    if args.check:
        if not path.exists() or path.read_text(encoding="utf-8") != letters:
            stale.append(LETTERS_FILE)
    else:
        path.write_text(letters, encoding="utf-8")
        n = letters.count("\n## ")
        print(f"✓ {LETTERS_FILE}  ({len(letters):,} chars, {n} letter entries)")

    if args.check:
        if stale:
            print("✗ stale extracts: " + ", ".join(stale))
            return 1
        print("✓ all extracts are current")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
