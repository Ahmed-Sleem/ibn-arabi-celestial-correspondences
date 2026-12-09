# AUDIT_AND_TODO

Open gaps, tracked one per line, each with an ID. A gap closes only with evidence
(files changed, commands run, output observed). Newest session at the top.

Status vocabulary: `OPEN` · `IN PROGRESS` · `CLOSED` · `WONTFIX (reason)`

---

## Session 2 — 2026-12-09

### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-122 | No single document answered "do we have everything" | `docs/STATUS.md` — per-register completeness matrix |
| G-123 | README carried the full front-matter | README → URL only; content preserved verbatim in `docs/PROJECT-OVERVIEW.md` |

### Withdrawn — I reported these in error

| ID | Claimed | Reality |
|---|---|---|
| G-119 | `*_witness_ar` fields had been dropped from the data | **false** — present in the committed data |
| G-120 | Mansion 24's printed typo was no longer stored | **false** — `"المدل"` is present |
| G-121 | Monday's المتين/المبين conflict had been dropped | **false** — present in `conflicts[]` |

The confusion came from a corrupted working copy plus my own draft rewrite of the
verifier, which dropped 6 checks. Baseline re-checked out; 253 checks pass.

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-124 | The provenance check falls back to the canonical spelling when a witness field is missing, so a genuinely dropped witness field would still pass. | MEDIUM | Fix by requiring the witness field whenever the canonical form is absent from the extract — and assert the expected check count, since the first attempt at this silently dropped 6 checks. |
| G-125 | Nothing checks that `conflicts[]` covers the conflicts the docs name. | LOW | Doc↔data consistency check. |
| G-126 | `data/heavens.json` has no witness-spelling fields. | LOW | Its read comes from a table, not prose; inspect the table for odd spellings first. |

## Session 1 — 2026-12-09

### Closed this session

| ID | Gap | Evidence |
|---|---|---|
| G-001 | No licence in the repository | `LICENSE` added (MIT), plus a third-party clause |
| G-002 | No `.gitignore`; generated corpora would be committed | `.gitignore` added; `.corpus-cache/` and `_working_docs/thinking/` ignored |
| G-003 | No machine-readable data for any correspondence | `data/seven-days.json`, `lunar-mansions.json`, `letters.json`, `heavens.json`, `awrad.json` |
| G-004 | No verbatim source anchoring the data | 8 extracts in `sources/futuhat/`, generated and freshness-checked |
| G-005 | No reproducible way to obtain the witness | `scripts/fetch_corpus.sh` (blob SHA pinned) |
| G-006 | No automated content verification | `scripts/verify_data.py`, 253 checks, 6 deliberate mutations all caught |
| G-007 | No central verification command | `scripts/verify.sh`, 6 stages, failure paths demonstrated |
| G-008 | Chapter index of the Futūḥāt not recoverable | parser written test-first (34 cases); 547/547 headings parsed; 560/560 chapters anchored |
| G-009 | Planetary hours risk being presented as Ibn ʿArabī's | `planetary_hours.status = NOT_ATTRIBUTED_TO_IBN_ARABI`, enforced by a failing check |
| G-010 | Attribution of the Awrād volume unclear | `data/awrad.json` records `attribution` + `attribution_basis` per item |
| G-011 | Research method undocumented | `docs/SOURCES-AND-METHOD.md`, `sources/README.md`, `sources/awrad/README.md` |
| G-012 | No app plan despite the simulator being the goal | `docs/APP-PLAN.md` (M0–M6), `docs/ENGINE-SURVEY.md` |
| G-114 | No CI workflow | `.github/workflows/verify.yml` — pip installs the dev dep, fetches the witness (cached), runs `verify.sh` |
| G-111 | `$schema` keys pointed at `schema/*.json` which did not exist | 5 schemas written + `scripts/validate_schemas.py`; wired into `verify.sh` as stage 2b; 5 mutations all caught |

### Open

| ID | Gap | Severity | Notes / next step |
|---|---|---|---|
| G-101 | **Awrād weekly litany bodies not transcribed.** The seven weekly wirds (ed. al-Kayyālī, from p. 72) exist in the scan but the OCR is unusable. | **HIGH** — blocks the app's core content | Type from page images (`_jp2.zip` / PDF) page by page; add each to `data/awrad.json` with `verified_text: true` only after a second pass. |
| G-102 | Nightly awrād (الكبريت الأحمر) not transcribed. | HIGH | Same workflow as G-101. |
| G-103 | Ḥizabs (الدور الأعلى، اعتصام الدور الأعلى، جهل نام) are index-only. | MEDIUM | Transcribe; they are long — schedule separately from the weekly cycle. |
| G-104 | No attested table of planetary hours in Ibn ʿArabī. | HIGH (design) | Either locate a textual source, or ship the hour as Chaldean with a visible label. Do not silently adopt. |
| G-105 | Mansion ↔ wird pairing does not exist in any source read. | HIGH (design) | Treat as curatorial; expose as a choice. Do not present as tradition. |
| G-106 | `التنزلات الموصلية` not consulted although Ibn ʿArabī points to it (I.370–371) for day-detail. | MEDIUM | Locate a witness; would materially strengthen `seven-days.json`. |
| G-107 | `كتاب الشأن` cited at II.392 for the day/night rule; no witness located. | LOW | Recorded as unavailable; the citation itself is preserved. |
| G-108 | Futūḥāt ch. 198 only partly extracted (mansion + heaven sections; ~35 of 50 *faṣl* uncollated). | MEDIUM | Extend `RANGES` in `extract_futuhat.py`. |
| G-109 | Futūḥāt ch. 2 preliminary (letter classification) only partly extracted. | LOW | Extend range 2900–2960. |
| G-110 | Two internal disagreements unresolved (Monday's Name المتين/المبين; Tuesday's planet). | MEDIUM | Resolve only against a critical edition (al-Ghurab), not by preference. Until then `conflicts[]` is correct. |
| G-112 | `ATTRIBUTION.md` not created. | LOW | Per the reuse mechanism this is created when the first third-party asset is adopted (milestone M1). |
| G-113 | The provenance verifier checks *occurrence*, not *position* for letters and days (only mansions are order-checked). | LOW | Add positional checks for the letter sequence in ch. 2 if the extract is restructured. |

### Deliberate departures, with reasons

- **PDFs were not vendored.** The user asked for them. The Futūḥāt is public
  domain and *is* reproduced (as text); the Awrād volume is a modern edited print
  and is **not** redistributed — only indexed, described and linked. Recorded in
  `sources/README.md` §3.
- **No app was built this session.** The user's second message scoped this session
  to the research corpus, and specifically asked that the engine be selected by
  them after review rather than written from scratch.
- ~~No `schema/*.json`~~ — closed in the same session (G-111): the `$schema` keys
  pointed at files that did not exist. Five JSON Schemas now exist and a validator
  runs as a verification stage. The lesson: writing a `$schema` key is writing a
  promise, and the promise has to be checked.

### Newly noticed, not yet actioned

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-116 | `data/*.json` are hand-maintained; there is no generator from the extracts. | LOW | Acceptable while the datasets are small; revisit if the mansion table is regenerated from ch. 198. |
| G-117 | Schema validation needs a third-party package (`jsonschema`), so it is the one stage that can be *skipped*. | LOW | Documented and reported as SKIPPED, never as a pass. CI installs it, so the hosted check is always complete. |
| G-118 | No README for `schema/`. | LOW | The `description` fields carry the meaning; add an index if the directory grows. |
