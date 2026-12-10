# CHANGELOG

## 2026-12-09 session 3

### Added — the app

- `site/index.html` — the whole simulator in one self-contained file: no framework,
  no build step, no runtime network. Live day, planet, divine Name, prophet, letter,
  mansion and sciences; a 28-mansion wheel and a 7-day wheel, both clickable; a
  planetary-hour panel from real sunrise/sunset; bilingual AR/EN with an RTL switch.
- `scripts/build_site.py` — regenerates the inlined payload from `data/`, with a
  `--check` mode so the page cannot drift from the verified rows.
- `docs/STATIC-APP.md` — why the page is shaped this way, and what is deliberately
  absent.

### Added — tests

- `tests/astro.test.mjs` — 49 invariants. Found three bugs that were **silent in the
  UI**: a broken `sunTimes` (a "sunset" of 14:55, an undefined sunrise), `floor()` at
  hour boundaries repeating a planet, and an epsilon of `1e-9` where `Date`
  truncates to whole milliseconds.
- `tests/page.test.mjs` — 26 checks: the page's script runs against a DOM stub in both
  languages, and all 28 mansions and 7 days are clicked.
- Both wired into `verify.sh` as stages 4b–4d.

### Research — the weekly awrād are unblocked

- Found `archive.org/details/13_20190907`, a **second digitization of the same
  Kayyālī edition**, whose OCR is readable — a different quality class from the scan
  used in session 1.
- Located the weekly section at pp. 72+ and established its structure: a long opening
  *ṣalāt*, a prophetic roll-call, an angelic roll-call, then the day-specific
  supplications — **not** one short litany per day.
- `sources/awrad/WEEKLY-AWRAD-LOCUS.md` records the page/chunk map, what is still
  unknown, the transcription method, the acceptance test, and the public-domain
  fallback (the 1299 AH lithograph).
- `data/awrad.json`: the weekly and nightly entries moved from `index_only` to
  `text_location_known`, with the new locus recorded. Still `verified_text: false`.

### Deploy

- `.github/workflows/deploy-pages.yml`, plus `docs/DEPLOY.md`.
- **GitHub Pages could not be enabled from here.** The token is an App installation
  token with an empty scope list: `POST /pages` → 403, `PATCH /pages` → 404,
  `configure-pages` with `enablement: true` → fails. Every route and status code is
  recorded. The workflow now warns, names the setting to change, and skips deploy.
- Two workflow bugs fixed on the way: `configure-pages` failing the whole build, and
  a job output that was referenced but never declared (so the deploy job ran anyway).

### Still open

- Awrād bodies not transcribed (G-101) — now *unblocked*, not closed.
- Pages needs one click: Settings → Pages → Source: GitHub Actions.
- No date/time scrubber yet.

## 2026-12-09 session 2

### Changed

- `README.md` reduced to the project URL, at the user's request. The full
  front-matter moved to `docs/PROJECT-OVERVIEW.md` — preserved, not rewritten.
- `docs/STATUS.md` added: a completeness matrix answering "do we have everything",
  including the distinction between the three kinds of time.

### Correction to a claim I made during this session

While auditing, I believed four things had been lost: the `*_witness_ar` fields,
mansion 24's printed typo, and Monday's المتين/المبين conflict. **They had not.**
Those fields are in the committed data. What went wrong was my working copy during
the audit, and my own draft rewrite of the verifier then dropped 6 checks
(253 → 247), which made the loss look real. I checked out the committed baseline
and re-verified: **253 checks pass**, mansion 24 still carries
`divine_name_witness_ar: "المدل"`.

One genuine finding from that audit stands: the provenance check reads
`d.get(wit_field) or d[field]`, so a genuinely missing witness field would be
masked by silently testing the canonical spelling instead. Logged as **G-124**;
not fixed this session because the attempt to fix it caused the check-count
regression, and a fix should assert its own check count.

## 2026-12-09 session 1

### Added — research corpus

- `sources/futuhat/` — eight verbatim extracts from the *Futūḥāt al-Makkiyya*
  (OpenITI `JK009237-ara1`), each with its printed locus and line span:
  ch. 2 (the 29 letters, entry by entry), ch. 16 (the seven days), ch. 61
  (the referral to *al-Tanazzulāt*), ch. 198 (the 28 mansions; the seven heavens),
  the Friday/hour passage, and the sphere-of-mansions passage.
- `sources/awrad/README.md` — full bibliographic treatment of the *مجموعة أحزاب
  وأوراد الشيخ الأكبر* (ed. al-Kayyālī, 365 pp.): where the scan is, the OCR
  quality assessment, the verified table of contents, the localised verified
  passages, and the attribution problem.
- `sources/README.md` — source index: what was used, why, what each witness can and
  cannot support, secondary literature, un-collated leads, and why the Awrād text
  is not redistributed while the Futūḥāt is.

### Added — data

- `data/seven-days.json` — the seven days with planet, heaven, divine Name,
  prophet, clime, letter, mansion, the sciences each day grants, and open
  intra-text conflicts.
- `data/lunar-mansions.json` — the 28 mansions, each with its Name, letter,
  created thing, associated day where the text gives one, aliases, and notes.
- `data/letters.json` — the 29 letters with world, element, nature, rank, sphere
  and mansion hint.
- `data/heavens.json` — the seven heavens (both orderings), the planets, the
  prophets, and the 16-layer cosmology from Throne to man.
- `data/awrad.json` — the awrād registry: categories, items with attribution
  provenance, and an explicit `gaps` list.

### Added — tooling

- `scripts/fetch_corpus.sh` — fetches the witness by pinned blob SHA into
  `.corpus-cache/`; refuses a file that is not an OpenITI text.
- `scripts/extract_futuhat.py` — regenerates all extracts from declared line
  ranges; `--check` mode for freshness.
- `scripts/verify_data.py` — 253 content checks: shape, uniqueness, coverage,
  whole-word provenance against the extracts, sequence integrity, honesty of
  conflict/attribution fields, and the hours-provenance guard.
- `scripts/verify.sh` — six-stage central verification with non-zero exit.

### Added — documentation

- `docs/CORRESPONDENCE-SYSTEM.md` — how the registers interlock; the mansion
  table in full; the day table; the letter schema; and an explicit
  "what is *not* in the text" section (hours, mansion↔wird pairing, the day/night
  boundary, the 28/29 discrepancy).
- `docs/SOURCES-AND-METHOD.md` — what was read, the eight OCR failure modes found
  in the Futūḥāt body headings, how the chapter index was recovered, and the
  mutation testing of the checks.
- `docs/APP-PLAN.md` — the simulator plan under a GitHub-Pages constraint, with
  the "now" computation pipeline labelled by epistemic status.
- `docs/ENGINE-SURVEY.md` — reuse candidates for the wheel, the hour cycle, the
  astronomy and the Arabic typography, with an unfilled audit checklist.

### Added — schema and CI

- `schema/` — five JSON Schema (draft 2020-12) files, one per dataset, encoding the
  structural invariants *and* the honesty invariants (the hours flag is a `const`;
  every awrād item requires `attribution` + `attribution_basis`).
- `scripts/validate_schemas.py` — validates each data file against its schema and
  asserts that the file's own `$schema` path is the correct one. Missing
  `jsonschema` is reported as a skip, never as a pass.
- `requirements-dev.txt` — the single dev-only dependency.
- `.github/workflows/verify.yml` — cached witness + full `verify.sh` on push/PR.
- `scripts/verify.sh` — new stage 2b for schema conformance.

### Added — governance

- `LICENSE` (MIT, with a third-party-text carve-out), `.gitignore`,
  `_working_docs/AUDIT_AND_TODO.md`, `_working_docs/IMPLEMENTATION_LOG.md`,
  `_working_docs/AGENT_RULES.md`, `_working_docs/CHUNKING_MECHANISM.md`,
  `_working_docs/CODE_ASSET_REUSE_MECHANISM.md`.

### Validation performed

- `./scripts/verify.sh` → 12 passed, 0 failed, 0 skipped (11 passed, 1 skipped
  without the dev dependency).
- Five schema mutations, each caught at the correct JSON path.
- `python3 scripts/verify_data.py` → 253 checks passed.
- `python3 scripts/extract_futuhat.py --check` → all extracts current.
- Six data mutations and four verifier-stage mutations, all observed failing for
  the intended reason; state restored and re-verified green.
- Arabic ordinal parser: 34/34 test phrases; 547/547 body headings parsed;
  560/560 chapters present in the table of contents.

### Deployment

- Nothing pushed. Nothing deployed. No app built — deliberately, per the user's
  scoping in the second message.

### Next steps

1. Transcribe the seven weekly awrād from the page images (G-101) — the blocking
   gap.
2. Choose the engine repository from `docs/ENGINE-SURVEY.md`, complete the licence
   audit, create `ATTRIBUTION.md` (M1).
3. Consult *al-Tanazzulāt al-Mawṣiliyya* for the day-detail (G-106).
