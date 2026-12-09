# Project overview — ابن عربي: المراسلات السماوية

*This page used to be the README. The README is now just the project URL, by
request, so the front-matter lives here. Every claim below is checked by
`./scripts/verify.sh`; current coverage is summarised in [`STATUS.md`](STATUS.md).*

## Ibn ʿArabī's Celestial Correspondences

**توجّهات الحروف والأيام والمنازل والأوراد عند الشيخ الأكبر محيي الدين بن عربي — على الطريقة الأكبرية**

A verified, machine-readable corpus of the correspondences Ibn ʿArabī draws
between **the divine Names, the 29 Arabic letters, the 28 lunar mansions, the 7
heavens and planets, and the 7 days of the week** — built to power a web
simulator that can show, for any moment, which Name is disclosing itself, through
which letter, in which mansion, on which day.

Every row in `data/` is anchored to a printed locus in a public-domain witness,
and a script checks the anchor. Nothing here is paraphrased from a secondary
source.

---

## Why this repository exists

Ibn ʿArabī's system is *tabular*. In the 198th chapter of the *Futūḥāt* he builds
a four-term equation twenty-eight times over:

> «الفصل الحادي عشر في الاسم **البديع** وتوجهه على إيجاد **العقل والعقول وهو
> القلم الأعلى** ومن الحروف على **الهمزة** … ومن المنازل على **الشرطين**»

Name → created thing → letter → mansion. In the sixteenth chapter he does it
again for the seven days: planet, prophet, clime, and the body of knowledge each
day makes available.

Those tables are the whole point, and they are almost impossible to *use*: they
sit in a 4-volume Arabic text with no index, the same term is spelled three ways
in three places, and the manuscript tradition disagrees with itself in two of the
560 chapters that matter. This repository turns them into data with citations,
so an application can be built on them without quietly inventing tradition.

---

## What is here

```
data/                 machine-readable correspondences (the deliverable)
  seven-days.json       the 7 days: planet, heaven, Name, prophet, clime, sciences
  lunar-mansions.json   the 28 mansions: Name, letter, created thing, day
  letters.json          the 29 letters: world, element, nature, rank, sphere
  heavens.json          the 7 heavens + the 16-layer cosmology
  awrad.json            the litany registry, with attribution provenance

schema/               JSON Schema for each dataset — the invariants, enforced

sources/              the evidence
  futuhat/              8 verbatim extracts, each with printed locus + line span
  awrad/README.md       full treatment of the Awrād volume, incl. OCR assessment
  README.md             the bibliography and the method's limits

docs/                 the analysis
  CORRESPONDENCE-SYSTEM.md   how the registers interlock; what is NOT in the text
  SOURCES-AND-METHOD.md      what was read, how it was checked, what stayed open
  APP-PLAN.md                the simulator plan under a GitHub-Pages constraint
  ENGINE-SURVEY.md           reuse candidates for the app, with an audit checklist

scripts/              the checks
  fetch_corpus.sh       fetch the witness (pinned SHA) into .corpus-cache/
  extract_futuhat.py    regenerate sources/futuhat/*.md from declared line ranges
  verify_data.py        253 content checks: does the data match the text?
  validate_schemas.py   data/*.json conform to schema/ (needs `jsonschema`)
  verify.sh             the one command that decides if this repo is sound

.github/workflows/    CI: the same verification on every push and PR

_working_docs/        governance (rules, audit, log, changelog, roadmap)
```

---

## Quick start

```bash
./scripts/fetch_corpus.sh          # ~17 MB, public domain, into .corpus-cache/
python3 scripts/extract_futuhat.py # rebuild the verbatim extracts
./scripts/verify.sh                # must end with "✓ all checks passed"
```

Needs `bash`, `curl`, `git` and `python3`. One optional dev dependency,
`jsonschema`, enables the schema stage:

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
```

Without it, that stage reports **SKIPPED** rather than passing quietly. No network
is needed once the corpus is cached.

---

## The system in one table

| # | المَنزِلة | الحرف | الاسم الإلهي | المخلوق |
|---|---|---|---|---|
| 1 | الشرطان | الهمزة | البديع | العقل والعقول، القلم الأعلى |
| 2 | البطين | الهاء | الباعث | اللوح المحفوظ، النفس الكلية |
| 3 | الثريا | العين | الباطن | الطبيعة وأنفاس العالم |
| 4 | الدبران | الحاء | الآخر | الجوهر الهبابي |
| 5 | الهقعة | الغين | الظاهر | الجسم الكل |
| 6 | الهنعة | الخاء | الحكيم | الشكل |
| 7 | الذراع | القاف | المحيط | العرش |
| 8 | النثرة | الكاف | الشكور | الكرسي والقدمان |
| 9 | الطرف | الجيم | الغني | الفلك الأطلس |
| 10 | الجبهة | الشين | المقدّر | فلك الكواكب الثابتة والجنّات |
| 11 | الزبرة | الياء | الرب | السماء الأولى، البيت المعمور، السدرة، إبراهيم — **السبت** |
| 12 | الصرفة | الضاد | العليم | السماء الثانية، موسى — **الخميس** |
| 13 | العوّاء | اللام | القاهر | السماء الثالثة — **الثلاثاء** |
| 14 | السماك | النون | النور | السماء الرابعة، الشمس، إدريس — **الأحد** |
| 15 | الغفر | الراء | المصوّر | السماء الخامسة، يوسف — **الجمعة** |
| 16 | الزبانى | الطاء | المحصي | السماء السادسة، عيسى — **الأربعاء** |
| 17 | الإكليل | الدال | المتين | السماء الدنيا، القمر، آدم — **الاثنين** |
| 18 | القلب | التاء | القابض | الأثير وذوات الأذناب |
| 19 | الشولة | الزاي | الحي | ما ظهر في الهواء |
| 20 | النعائم | السين | المحيي | ما ظهر في الماء |
| 21 | البلدة | الصاد | المميت | التراب |
| 22 | سعد الذابح | الظاء | العزيز | المعادن |
| 23 | سعد بلع | الثاء | الرزاق | النبات |
| 24 | سعد السعود | الذال | المذل | الحيوان |
| 25 | سعد الأخبية | الفاء | القوي | الملائكة |
| 26 | فرغ المقدم | الباء | اللطيف | الجن |
| 27 | فرغ المؤخر | الميم | الجامع | الإنسان |
| 28 | بطن الحوت | الواو | رفيع الدرجات | تعيين الرتب والمقامات |

*Source: الفتوحات المكية ج2 ص390–392. Verbatim extract:
[`sources/futuhat/futuhat-ch198-mansions.md`](sources/futuhat/futuhat-ch198-mansions.md).*

**28 mansions, 29 letters.** The alif is counted apart from the hamza: the hamza
belongs to the cycle, the alif is the letter of the Essence and stands outside it
(*Futūḥāt* I.100). Any interface that pads one list to match the other is wrong.

---

## What this repository will *not* claim

The most important section in these docs. Three things are commonly assumed about
this material and are not in the text read here:

1. **There is no table of planetary hours in Ibn ʿArabī.** He says the planet
   ruling the first hour rules the day, and attributes the idea to the Babylonians
   and Egyptians (III.203), but he never gives the 24-hour cycle. The standard
   sequence is Chaldean/Hellenistic. `data/seven-days.json` marks it
   `NOT_ATTRIBUTED_TO_IBN_ARABI`, and `verify_data.py` **fails** if anyone changes
   that flag.
2. **The Awrād are not paired with the mansions in any source read here.** The
   mansion cycle is in the *Futūḥāt*; the weekly litanies are in the Awrād volume.
   Pairing them is a curatorial choice and must be shown as one.
3. **Much of the Awrād volume is not by Ibn ʿArabī.** It was compiled by
   al-Kamshakhānawī and contains prayers by al-Ghaznawī, Khālid al-Mujaddidī,
   al-Nābulusī, Ibn al-Dardīr and others. `data/awrad.json` records attribution per
   item so the interface can say whose prayer it is.

See [`docs/CORRESPONDENCE-SYSTEM.md`](docs/CORRESPONDENCE-SYSTEM.md) §6 for the
reasoning, with citations.

---

## Status

| | |
|---|---|
| Corpus | ✅ data + verbatim sources + method |
| CI | ✅ GitHub Actions runs the full verification |
| Verification | ✅ `./scripts/verify.sh` — 6 stages, 253 content checks, 5 schema checks, all mutation-tested |
| Schemas | ✅ `schema/*.json` — structure and honesty invariants, enforced in CI |
| Awrād texts | ⛔ **not transcribed** — OCR unusable; needs page-by-page work (`G-101`) |
| Web simulator | ⛔ planned only (`docs/APP-PLAN.md`); engine not yet chosen |
| Licence | MIT for code and original docs; third-party texts as described in `LICENSE` |

Open gaps are tracked with IDs in
[`_working_docs/AUDIT_AND_TODO.md`](_working_docs/AUDIT_AND_TODO.md) and planned in
[`_working_docs/NEXT_SESSIONS_ROADMAP.md`](_working_docs/NEXT_SESSIONS_ROADMAP.md).

---

## Sources, in one line each

| Witness | What it gives | Rights |
|---|---|---|
| **الفتوحات المكية** — OpenITI `JK009237-ara1`, 17.3 MB, 139,074 lines, 560 chapters | letters (ch. 2), days (chs. 16, 61, 198), mansions and heavens (ch. 198) | public domain (d. 638 AH) |
| **مجموعة أحزاب وأوراد الشيخ الأكبر** — ed. ʿĀṣim Ibrāhīm al-Kayyālī, 365 pp. | the awrād registry, the book's own table of contents | modern edition — indexed and linked, **not redistributed** |

Full bibliography, secondary literature and un-collated leads:
[`sources/README.md`](sources/README.md).

---

## Contributing

The one rule: **a correspondence that cannot be pointed at a page does not go in
`data/`.** Add the extract to `sources/`, add the row with its `source` id, run
`./scripts/verify.sh`, and if your row and the text disagree, the text wins.

Corrections to the printed witness are recorded, not applied silently — see how
`divine_name_witness_ar` and `planet_witness_ar` work in
`data/lunar-mansions.json` and `data/seven-days.json`.

---

## Licence

MIT — see [`LICENSE`](LICENSE). The quoted primary-source texts are included for
study and citation and are not relicensed by that grant.

> **﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾**
