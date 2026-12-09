# Sources & Method — المصادر والمنهج

A plain statement of what was consulted, how it was checked, and what remains
unverified. This file is the audit trail; `sources/README.md` is the bibliography.

---

## 1. What this session actually read

| # | Witness | How accessed | Extent read | Verdict |
|---|---|---|---|---|
| 1 | **الفتوحات المكية**, OpenITI `JK009237-ara1` | GitHub blob API (SHA `cc2782fd…`) | full file downloaded (17.3 MB, 139,074 lines); index built for all 560 chapters; chs. 2, 16, 61, 198 read closely | **reliable structure, noisy orthography** |
| 2 | **مجموعة أحزاب وأوراد الشيخ الأكبر**, ed. al-Kayyālī, 365 pp. | Internet Archive OCR (`_djvu.txt`, 66 chunks) | front matter, creed, table of contents, scattered body pages (pp. 72–95, 354–362) | **index reliable, body unusable** |
| 3 | Web search (Arabic + English) | search tool | ~20 results screened | leads only, no text taken |
| 4 | `smonad.com` / `ibnalarabi.com` articles tabulating II.456–458 | search result excerpts only | excerpts | **secondary — used as cross-check, not as source** |

Nothing was taken from a blog, a forum, or an unattributed PDF.

---

## 2. How the chapter index was built (and why it was hard)

The Futūḥāt's own table of contents (witness lines 430–1455) is clean and
complete. The **body** headings are not.

Failure modes found in the body:

| Symptom | Example | Effect on a naive parser |
|---|---|---|
| numeral misspelled | `الباب التسع ومائة` (=109) | chapter dropped |
| `ثلثمائة` for `ثلاثمائة` | `الموفى ثلثمائة` | numeral unparsed |
| `الأحد` for `الحادي` | `الباب الأحد وثلثمائة` (=301) | read as 1, or as 300 |
| `الموفي` for `الموفى` | `الموفي تسعين في` (=90) | numeral unparsed |
| `الموفى` used inconsistently | means *X* in `الموفى تسعين` but *X+?* elsewhere | off-by-one |
| heading split across lines | `# ( الباب الموفي المائتين ) … | ( الباب الحادي` + next line | one chapter lost, one duplicated |
| page marker injected mid-heading | `# ( الباب الرابع عشر ms0015 )` | numeral unparsed |
| running head glued on | `السبيل الباب الخامس والسبعون وثلاثمائة` | heading not at line start |

The parser was written test-first: 34 ordinal phrases with known values, all
required to pass before it was applied. It now parses **547 of 547** candidate
headings with **zero** unparsed numerals.

Chapter *sequence* was then recovered with a longest-increasing-subsequence pass
over the parsed numbers (539 chapters anchored), and the remaining 21 were located
by their position between anchored neighbours. This is recorded because it is not
obvious and a future session would otherwise redo it.

**Known limit:** three body headings in the downloaded witness are genuinely
anomalous (the sequence jumps backwards six times). Those are treated as witness
defects, not as data.

---

## 3. Verification performed

### 3.1 Extract freshness

`sources/futuhat/*.md` is generated, not edited. `extract_futuhat.py --check`
re-derives every file and compares byte-for-byte. Confirmed: eight files, all
current.

### 3.2 Data ↔ text provenance

`verify_data.py` runs **253 checks**, including:

- 28 mansions, 29 letters, 7 days, 7 heavens;
- no duplicate day/planet/letter/mansion;
- mansion numbers exactly 1–28 in order; letter orders exactly 1–29;
- the seven days use the seven planets exactly once each;
- **every mansion's letter and divine Name appears as a whole word in the
  ch. 198 extract**;
- **the divine Names occur in the source in mansion order** (a cursor walk, so a
  row cannot pass by matching an earlier occurrence);
- every day's planet and prophet appears in the ch. 16 extract — checked against
  the *witness* spelling (`الأحمر`, `الكاتب`, `كيوان`, `هرون`), not the
  normalised one;
- every letter has its own numbered section in the ch. 2 extract and a body of
  more than 200 characters;
- every source reference resolves; every conflict names a real field;
- `planetary_hours.status` must remain `NOT_ATTRIBUTED_TO_IBN_ARABI`.

### 3.3 The checks were broken on purpose

Per the rule that *a check which cannot fail is not a check*, six mutations were
introduced and each had to fail for the right reason:

| Mutation | Result |
|---|---|
| mansion 7's divine Name → `الوهمي` | ✗ "not found as a whole word" + ✗ sequence |
| swap mansions 10 and 11, renumber to stay 1–28 | ✗ "not found after the previous mansion's name" — **only** the sequence check could catch this, and it did |
| move الثلاثاء onto عطارد | ✗ "planet_ar «عطارد» not found in ch.16 extract" |
| set `planetary_hours.status` to `VERIFIED` | ✗ "must stay flagged as not attributed to Ibn ʿArabī" |
| delete a letter from the registry | ✗ "expected 29 letters, got 28" + ✗ order check |
| corrupt `كيوان` in the ch. 16 extract | ✗ "day السبت: planet_ar «كيوان» not found" |

All six restored; the clean state passes. Two false positives were found *by*
these mutations and fixed in the checker rather than worked around:

1. matching `المقدّر` as a bare substring hit `المقدرة` in "المنازل المقدرة" →
   replaced with a whole-word matcher;
2. normalising markdown `##` before checking headings made heading checks
   impossible → headings are checked against the raw extract.

---

## 4. Corrections and open questions, stated rather than hidden

### 4.1 Corrections (recorded, not applied silently)

| Where | Witness | Correction | Why |
|---|---|---|---|
| Mansion 24 | `المدل` | `المذل` | obvious typographical slip; the pair العزيز/المذل is standard. Both forms kept in the JSON. |

### 4.2 Internal disagreements left open

| Field | Values | Where |
|---|---|---|
| Monday's divine Name | `المتين` vs `المبين` | II.390 vs II.392 context |
| Tuesday's planet | `المريخ` (II.445) vs "حركة الفلك الخامس" (I.208) | two chapters |
| Thursday's planet | `المشتري` (II.434) vs the reading of I.208 | two chapters |

These are *not* resolved in the data. `conflicts[]` presents both with a note that
they are unresolved. A user of the simulator is entitled to see that the tradition
is not uniform here.

### 4.3 Genuine uncertainty about the text I have not seen

- Chodkiewicz, Chittick, Morris and Beneito are cited in `sources/README.md` from
  knowledge, **not** from reading them this session. They are listed as
  scholarship to consult; no claim in `data/` rests on them.
- The `smonad.com` tabulation of II.456–458 (which prints Nun/Dal/Lam/Ṣad/Ḍād/Rāʾ/
  Yāʾ against the seven days) was **not** used, because it is secondary and my own
  reading of the text gives *that* series for mansions, not for days. If a future
  session wants to adopt it, it must first locate the primary passage.
- The Awrād collection's weekly litanies were **not** transcribed. The OCR is too
  damaged. Any future work needs the page images.

### 4.4 What this means for the simulator

The correspondence *structure* is well supported. The *litany text* is not yet
available, and the *hour system* is not in Ibn ʿArabī at all. A first version
should therefore be built on: day + planet + prophet + Name + letter + mansion +
sciences, all of which are solid, and should treat awrād and hours as clearly
marked later layers.

---

## 5. Reproducing this

```bash
./scripts/fetch_corpus.sh
python3 scripts/extract_futuhat.py
python3 scripts/verify_data.py
./scripts/verify.sh
```

The last command must print `✓ all checks passed`. If it does not, nothing in
`data/` should be trusted.
