# NEXT_SESSIONS_ROADMAP

Ordered by what unblocks the most. Each item names the gap and the acceptance test.

---

## Now (blocking the app)

### 1. Transcribe the seven weekly awrād — G-101
The single highest-value item. Everything else is scaffolding around the litanies.

- Source: `https://archive.org/download/awrad-ibn-arabi/awrad-ibn-arabi_jp2.zip`
  (or the PDF), pages ~72–95 of the Kayyālī edition.
- Method: one wird at a time. Read the image, type the Arabic with full tashkīl,
  cross-check the ambiguous words against a second rendering (the PDF text layer is
  useless, so compare letter shapes on the JP2 and on the PDF render).
- Store: `sources/awrad/weekly-wird-01.md` … `-07.md`, each with page range and a
  `status: transcribed` header; then register each in `data/awrad.json` with
  `verified_text: true`.
- **Acceptance:** each wird has a page-referenced transcription; `verify.sh` can
  confirm every registered wird has a matching file and a page range; a second
  reader has checked at least the Quranic quotations.

### 2. Choose and audit the engine — G-112, M1
- Read `docs/ENGINE-SURVEY.md`.
- Decide: wheel primitive (d3 arc vs a small SVG component), astronomy
  (`suncalc` vs `astronomy-engine`), framework (Next static export vs Astro).
- Fill the audit checklist per adopted asset; create `ATTRIBUTION.md`.
- **Acceptance:** every adopted dependency has an SPDX licence recorded, a verified
  compatibility with MIT, a last-commit date, and a stated reason for adoption.

### 3. Add CI — G-114
- `.github/workflows/verify.yml`: cache the witness, run `./scripts/verify.sh`.
- **Acceptance:** a deliberately broken commit (failing provenance check) turns the
  PR red.

---

## Next (depth)

### 4. Complete ch. 198 — G-108
~35 of the 50 *faṣl* remain uncollated. They cover the breaths (الأنفاس) and the
phonetics of the recitation, which is the missing bridge between the letters and
the litanies. Add ranges to `RANGES` in `extract_futuhat.py`.

### 5. `al-Tanazzulāt al-Mawṣiliyya` — G-106
Ibn ʿArabī names it himself as the place where the day-detail lives. Locate a
witness; extract the day chapters; use it to resolve the المتين/المبين conflict
(G-110) against a second text rather than by preference.

### 6. Textual basis for the hours — G-104
- Search the *Futūḥāt* for `ساعة` + `كوكب` systematically (the word occurs 11 times
  in the witness; only some are relevant).
- Search the wider Akbarian corpus: *ʿAnqāʾ Mughrib*, *al-Isrāʾ*, the *Fuṣūṣ*
  commentary tradition, al-Qūnawī, al-Jīlī.
- If nothing is found, **document the absence** as a positive finding and ship the
  Chaldean cycle with its label. An honest absence is a result.

### 7. Schemas — G-111
Write `schema/*.json` (JSON Schema draft 2020-12) for the five datasets, or remove
the `$schema` keys. Prefer writing them: they make editor validation work and they
force the field semantics to be stated.

---

## Later (the app)

### 8. M2 — static shell + Pages deploy
### 9. M3 — `correspondences.ts` + boundary tests (the four mansion-boundary cases
in `docs/APP-PLAN.md` §4.1 are the minimum)
### 10. M4 — "Now" screen with provenance panel
### 11. M5 — Simulate screen + dual-wheel view
### 12. M6 — Awrād layer (depends on item 1)

---

## Standing discipline

- Any new correspondence row must come with a source locus and must pass
  `verify_data.py` — including the sequence checks.
- Any new *absence* (something the tradition is thought to have but the text does
  not) should be written down as an absence, with the search that established it.
- Any new third-party asset needs its audit row before it is copied.
