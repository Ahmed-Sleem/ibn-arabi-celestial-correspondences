# IMPLEMENTATION_LOG

One entry per closed gap. Each records files, verification, and the self-check
answers required by the rules.

---

## 2026-12-09 · Session 1

### G-001 — MIT licence

- **Files:** `LICENSE`
- **Change:** MIT licence plus an explicit paragraph stating that the quoted
  primary-source texts are *not* relicensed by the MIT grant.
- **Verification:** `./scripts/verify.sh` runs clean; file present and readable.
- **Self-check:** Is the gap fully fixed? Yes. Is it wired? Yes — a repo without a
  licence file is unlicensed; this one now states MIT. Anything missing? The
  copyright holder string is `Ahmed Sleem` (the repository owner); if that is wrong
  it is a one-line edit.

### G-002 — ignore rules

- **Files:** `.gitignore`
- **Change:** OS noise, `node_modules`, build output, Python caches, `.env*`, and —
  importantly — `.corpus-cache/` (17 MB of fetched text) and
  `_working_docs/thinking/` (scratch).
- **Verification:** `git status --porcelain` shows only intended files.
- **Self-check:** Fixed? Yes. Wired? Yes — the ignore file is what keeps
  `git status` honest. Nothing generated is tracked.

### G-003 — machine-readable correspondence data

- **Files:** `data/seven-days.json`, `data/lunar-mansions.json`, `data/letters.json`,
  `data/heavens.json`, `data/awrad.json`
- **Change:** Five datasets. Each row cites a source id; each dataset carries a
  `meta` block with work, locus and caveats. Corrections are stored alongside the
  witness spelling (`divine_name_witness_ar`, `planet_witness_ar`,
  `prophet_witness_ar`) rather than replacing it. Internal contradictions are
  stored in `conflicts[]` with `resolution: unresolved`.
- **Verification:** `python3 scripts/verify_data.py` → 253 checks, all pass.
- **Self-check:** Fixed? Yes. Complete? Not entirely — see G-101…G-110 for what is
  *not* in the data (litany bodies, hours table). Production ready? The structure
  is; the awrād content is not, and is marked `status: index_only`.

### G-004 — verbatim source extracts

- **Files:** `sources/futuhat/futuhat-ch198-mansions.md`,
  `…-ch198-heavens.md`, `…-ch16-days.md`, `…-ch61-days.md`,
  `…-ch2-letter-classes.md`, `…-ch02-letters.md`, `…-friday-hour.md`,
  `…-falak-mansions.md`
- **Change:** Each extract records its OpenITI line span, the printed locus, and
  the witness SHA; the body is quoted verbatim with transcription errors
  deliberately preserved.
- **Verification:** `python3 scripts/extract_futuhat.py --check` → "all extracts are
  current"; the 29 letter sections are counted by the verifier.
- **Self-check:** Fixed? Yes. Does the test validate behaviour? Yes — see the
  mutation table below, where corrupting an extract breaks the provenance check.

### G-005 — reproducible witness acquisition

- **Files:** `scripts/fetch_corpus.sh`
- **Change:** Fetches `JK009237-ara1` (17,313,883 bytes) by pinned blob SHA via the
  GitHub API, falls back to raw URLs with `OPENITI_RAW=1`, and refuses a file that
  does not begin like an OpenITI text.
- **Verification:** file downloaded this session; `head -c 200` shows the OpenITI
  header; size matches the API-reported blob size.
- **Self-check:** Fixed? Yes. Wired? Yes — `extract_futuhat.py` fails with a clear
  message pointing at this script when the cache is empty.

### G-006 — automated content verification

- **Files:** `scripts/verify_data.py`
- **Change:** 253 checks over shape, uniqueness, coverage, provenance and honesty.
  Includes a whole-word matcher (added after a false positive), a cursor-based
  sequence walk for the mansion table, and spelling-aware provenance checks.
- **Verification:** six mutations, each failing for the intended reason:

  | Mutation | Observed failure |
  |---|---|
  | mansion 7 Name → `الوهمي` | "not found as a whole word" + sequence |
  | swap+renumber mansions 10/11 | "not found after the previous mansion's name" |
  | Tuesday → `عطارد` | "planet_ar «عطارد» not found in ch.16 extract" |
  | hours status → `VERIFIED` | "must stay flagged as not attributed" |
  | drop a letter | "expected 29 letters, got 28" |
  | corrupt `كيوان` | "day السبت: planet_ar «كيوان» not found" |

- **Self-check:** Fixed? Yes. Would the test catch a real regression? Demonstrated
  twice by mutation. False positives? Two found and fixed in the checker itself,
  not by weakening the data.

### G-007 — central verification command

- **Files:** `scripts/verify.sh`
- **Change:** Six stages — shell syntax, JSON validity, extract freshness,
  provenance, secret scan, localhost scan. Non-zero exit on any failure.
- **Verification:** clean run → 11 passed / 0 failed. Then: injected fake `ghp_`
  token → stage 5 failed with the file and line; injected
  `http://localhost:3000` → stage 6 failed; <!-- verify:allow-localhost-example --> tampered extract → stage 3 failed;
  malformed JSON → stage 2 failed. All restored; clean run green again.
- **Self-check:** Every stage observed failing. That is the point of the exercise.

- **Incident worth recording.** Stage 6 (localhost scan) was itself wrong twice, and
  only the mutation testing caught it:
  1. It flagged this log's *quotation* of an injected URL, and my first fix
     (`grep -v` on the combined output) then exempted **every** line as soon as one
     line carried the marker. The check passed while a real violation sat one line
     away.
  2. A second patch inverted the negation, so a file with no marker at all passed.
  The check was rewritten as a small Python line-filter, and re-tested on five
  cases: no marker → fails; marker on an adjacent line → fails; marker on the same
  line → tolerated; a `.js` file in a subdirectory → fails; clean tree → passes.
  All five now behave correctly.

  This is exactly the failure mode the rules warn about — a check that passes for
  the wrong reason — and it survived two of my own attempts to fix it before the
  mutation test exposed it.

### G-008 — Futūḥāt chapter index

- **Files:** (process, recorded in `docs/SOURCES-AND-METHOD.md` §2)
- **Change:** An Arabic-ordinal parser handling `الموفى/الموفي`, `ثلثمائة`,
  `الأحد` for `الحادي`, and split headings. Written test-first against 34 known
  phrases.
- **Verification:** 34/34 parser cases; 547/547 body headings parsed with zero
  failures; 539 chapters anchored by LIS, 21 by neighbouring position; 560/560 in
  the table of contents.
- **Self-check:** Fixed? Yes, for this witness. Limit? Six genuinely backward
  numeral jumps remain in the body — witness defects, documented, not "fixed" by
  guessing.

### G-009 — hours provenance guard

- **Files:** `data/seven-days.json`, `scripts/verify_data.py`
- **Change:** `planetary_hours.status` is `NOT_ATTRIBUTED_TO_IBN_ARABI`, with the
  supporting citations and an explicit implementation rule.
- **Verification:** mutating the status to `VERIFIED` fails the build (observed).
- **Self-check:** This is the highest-risk claim in the project — a simulator that
  silently implies Ibn ʿArabī wrote an hour table would be a fabrication. The guard
  is tested, not merely written.

### G-010 — awrād attribution

- **Files:** `data/awrad.json`, `sources/awrad/README.md`
- **Change:** Per-item `attribution` + `attribution_basis` + `status`; the volume's
  mixed provenance is described; the OCR is rated unusable for bodies and the
  verified table of contents is transcribed.
- **Verification:** the verifier requires attribution fields on every item and
  rejects a `verified_text: true` claim without a verified text flag.
- **Self-check:** Fixed? The attribution problem is *recorded*, not solved — solving
  it needs the text. Stated as G-101.

### G-111 — schemas that actually exist, and a check that they hold

- **Files:** `schema/{seven-days,mansions,letters,heavens,awrad}.schema.json`,
  `scripts/validate_schemas.py`, `requirements-dev.txt`, `scripts/verify.sh`
  (new stage 2b), `.github/workflows/verify.yml`
- **Change:** Every `$schema` key in `data/` pointed at a file that did not exist —
  promise without delivery. Five draft-2020-12 schemas now exist, and each data
  file's declared `$schema` path is itself asserted to be the right one.
- **Verification:** five mutations, each caught by the right schema with a precise
  path:

  | Mutation | Message |
  |---|---|
  | remove `planet_ar` from Monday | `at days/1: 'planet_ar' is a required property` |
  | hours status → `VERIFIED` | `at planetary_hours/status: 'NOT_ATTRIBUTED_TO_IBN_ARABI' was expected` |
  | a mansion's `day_ar` → `يوم القيامة` | `not one of ['الأحد', …, None]` |
  | delete a letter (29 → 28) | array-length constraint |
  | remove `attribution_basis` from an awrad | `at items/0: 'attribution_basis' is a required property` |

  The first run passed everything, which is exactly when a check deserves
  suspicion; that is why all five mutations were then run.

- **Design decision:** schema validation is the only stage requiring a third-party
  package, so when `jsonschema` is missing the stage prints **SKIPPED** in yellow
  and the summary counts it as skipped — never as a pass. CI always installs it.
  A silently skipped check is worse than a missing one, because it looks green.
- **Self-check:** Fixed? Yes. Fully? The schemas constrain structure and the
  honesty fields, but the *content* guarantees still live in `verify_data.py`,
  which reads the actual text. The two are complementary and both are needed.

---

## Session self-check against the original request

Original request, decomposed:

| Requirement | Status |
|---|---|
| Search Ibn ʿArabī on توجّهات الحروف | **done** — ch. 2, all 29 letters, classed and extracted |
| … and الأيام | **done** — chs. 16, 61, 198 + Friday passage |
| … and المناسبات | **partial** — the Awrād volume's "occasional prayers" section is indexed (travel, marriage, etc.) but not transcribed → G-101 |
| … and الطريقة الأكبرية | **done** — the school is defined and its source base described |
| … and كتاب أوراد الطريقة الكامل | **done as bibliography + verified index**; bodies blocked → G-101 |
| Deep, accurate, detailed sources — not a general search | **done** — two primary witnesses, verbatim extracts with line loci |
| Get PDFs / detailed resources | **partial** — Futūḥāt text reproduced (public domain); Awrād not redistributed (rights), linked and indexed → `sources/README.md` §3 |
| Organise everything in repo folders | **done** — `data/`, `sources/`, `docs/`, `scripts/`, `_working_docs/` |
| Add MIT licence | **done** |
| Plan the web compilation simulation w/ hours, days, awrād, real-time state | **done as a plan** — `docs/APP-PLAN.md`; nothing built, per the user's scoping |
| GitHub-Pages-compatible | **constraint recorded and designed for** — `docs/APP-PLAN.md` §1 |
| Reuse an existing repo rather than build from scratch | **surveyed, not adopted** — `docs/ENGINE-SURVEY.md`; user asked to review the choice themselves |

Known limitations: no app; no litany texts; no hours table exists in the source.
Formerly-open items closed this session: CI (G-114) and the dangling `$schema`
references (G-111).
