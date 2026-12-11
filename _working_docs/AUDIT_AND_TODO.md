# AUDIT_AND_TODO

Open gaps, tracked one per line, each with an ID. A gap closes only with evidence
(files changed, commands run, output observed). Newest session at the top.

Status vocabulary: `OPEN` · `IN PROGRESS` · `CLOSED` · `WONTFIX (reason)`

---

## Session 10 — 2026-12-11

### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-166 | **Every wheel sector was drawn inside-out.** Canvas took the long way round, so the mansion belt painted a 343° wedge and the face was a near-black disc. | One primitive (`bandSky`) cuts at the top of the frame and draws out-along-outer / back-along-inner with `anticlockwise`. Tested: no band sweeps more than 40°, at any zoom. |
| G-167 | The M2 hour ring was an even clock beside a seasonal arc: honest, and a failure of nerve. | The ring is now built from the true sunrise and sunset. Cairo, December: 10.26 h of day to 13.75 h of night, so day sectors are 0.75× the night ones. Asserted against the test's own `sunTimes` call. |
| G-168 | The face had no camera: you could not get close to the present, and nothing stayed put. | `zoom` + `rot` in `pt`/`arc`; three stops (whole / present / close); magnification about the belt's outer edge, not the centre; drag turns the sky, the clock does not turn; follow eases the present to the top. |
| G-169 | Labels collided, printed over their own discs, and were drawn off the frame. | Anchored + arc-stepped placement with a mark/words trade-off; close-range culling; nothing printed off-frame. |
| G-170 | **The test recorder ignored `translate`/`rotate`, so every label was recorded at (0,0).** The label checks had been vacuous since M1. | The recorder keeps the affine matrix. Label collision and off-frame checks are now real. |
| G-171 | No way to see the face during development. | `scripts/render_face.mjs` renders the real canvas headlessly; it found the inside-out belt and the collided labels. |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-172 | Follow only tracks the Moon's mansion; the hour ring does not turn with time. | LOW | Deliberate: a clock face that spins is unreadable. Worth a slow "second hand" for the current hour instead. |
| G-173 | No hover/focus records. | MEDIUM | M3. |
| G-174 | The 16 sublunary layers are data but not yet a lens. | MEDIUM | M4. |
| G-175 | Observer fixed at Cairo. | MEDIUM | Declared in the hub, never hidden. |



### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-156 | `app/` did not exist, so the deploy was a no-op. | `app/index.html` built, deployed, and fetched back from the live URL. |
| G-158 | **The face was unreadable.** Labels overflowed their bands, contrast was too low to see rings at all, and there was no key. | Sizes now derived from the ring gap (`FS` from `R*0.0265`), the belt grew to 0.078 of R with names and letters on separate lines, heaven labels sit on the arc *between* spoke and planet, and a permanent four-line figure key sits top-left. |
| G-159 | Nothing explained the drawing without a manual. | The figure key names the four marks (gold spoke, cyan dot, lit cell, hour ring) in both languages; the hub names the day, the unequal hour and its ruler, the Moon's longitude, the mansion, and the observer. |
| G-160 | Time was frozen; the ring could not be a clock. | Drag moves time, wheel changes the rate (1× to 1 yr/s), double-click returns to now. Rate stated once in the corner. |
| G-161 | The irregular hours the tradition asserts were not drawn. | The hour ring is a true 24-sector clock; the season is a separate outer arc whose halves are the real lengths of day and night. In Cairo: **211°/149° in June, 153°/207° in December.** |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-162 | Observer is fixed at Cairo. | MEDIUM | Declared in the hub, not hidden. Geolocation is opt-in and not yet wired; a city picker would be the honest alternative to asking for a permission on load. |
| G-163 | No hover/focus records; the face states, it does not answer. | MEDIUM | M3. |
| G-164 | The 16 sublunary layers are data but not yet a lens. | MEDIUM | M4. |
| G-165 | Growth rings (the face's animation) are not implemented. | LOW | One `requestAnimationFrame` loop over 1.2 s; the rate control already exists. |



### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-153 | The app was a document to scroll, not an instrument. | `site/` archived to `archive/v1-book-site/`; the rebuild is specified in `docs/ONE-VISUALISATION.md`. The user's own diagnosis: "not a book to read", and the one part they kept was **العجلتان**, the wheels. |
| G-154 | No single specification of what "everything in one visualisation" contains. | `docs/ONE-VISUALISATION.md`: six registers, radial geometry, the gearing table, the text budget, six milestones with acceptance tests. |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-155 | Six design questions block the geometry. | **HIGH** | `docs/ONE-VISUALISATION.md` §15: geocentric vs heliocentric, outer spheres, sublunary core, awrād on the face, the three modern planets, when bilingual enters. Recommendations given for each. |
| G-156 | `app/` does not exist yet, so the deploy is a no-op. | MEDIUM | The workflow now refuses to publish an empty directory rather than going green over it. |
| G-157 | Verification stages 4b–4e were removed with the archived page. | MEDIUM | They return with M1/M2; the counts are recorded here so nothing is quietly lost: 49 astronomy, 142 mechanics, 52 page. |



### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-149 | The page asserted values without saying where they came from. | Six provenance kinds, one colour each, on every value: printed text, computed, tradition-not-text, our choice, absent, modern astronomy. `renderLegend()` generates the key from the same table the marks use. 52 page checks, of which 13 test the annotation system itself. |
| G-150 | Nothing on the page said which half was Ibn ʿArabī and which was JPL. | The body card now sorts by kind: gold for the heaven/Name/prophet/letter, blue for the position and the physical data, grey for "Uranus has no heaven in him". The two are never merged in one cell. |
| G-151 | The awrād existed in `data/awrad.json` and appeared nowhere. | Nine entries rendered with their basis of attribution and a three-state marker: extracted (gold), place known but text not extracted (purple), index-only (grey). |
| G-152 | The chart had no key; a dot was a dot. | A corner key drawn from the same `KIND_COLOR` table the bodies use, plus the mansion ring named. |

## Session 6 — 2026-12-09

### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-142 | Ganymede, Saturn's moons, Triton, Charon and both Martian moons were absent. | 14 satellites added to `data/planets.json` (25 bodies, 432 data checks). Each checked against Kepler III in its parent's frame, against its own orbit closing after one period, and against the resonances that have names: 1:2:4 for the Galileans, Charon's barycentric correction. |
| G-143 | The chart was a flat ecliptic projection. | The projection is now a tilt of the ecliptic plane, defaulting to 62°, with a slider from flat (the tradition's own drawing) to 80°. Inclination is visible as a change of plane, not as a rotation. |
| G-138 | No satellite had a physical or orbital record. | As above; `schema/planets.schema.json` gained `frame: satellite`, `parent`, `phase_source`, and a signed period for retrograde. |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-146 | Satellite **phases** are nominal, not observed. | MEDIUM | Real phases need L1/E5 (Galileans) and TASS (Saturn). The page says so in the card, in a warning pill and in the caveat block. Orbits, periods, sizes and masses are real. |
| G-147 | Satellite orbital node and periapsis are not in the data. | LOW | Saturn's Iapetus is inclined 15.5° in reality and is drawn at an arbitrary azimuth. The records carry inclination; the missing angles are the azimuth of the ellipse. |
| G-148 | No Galilean eclipse/transit prediction. | LOW | Would need the full theory (G-146). Not attempted. |

## Session 5 — 2026-12-09

### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-135 | No date/time scrubber; "now" only. | `simTime` is the single source of truth; Play/Pause, a 1 s–1 yr speed slider, and a Now button; the hour, the mansion and every position recompute from it. |
| G-138 | The page had no solar system at all — astronomy was a Moon longitude and a sunrise. | Nine planets, the Moon and Pluto from JPL/Standish Keplerian elements (`data/planets.json`); 78 orbital checks in `tests/sim.test.mjs`. |
| G-139 | No physical data existed for any body. | `data/planets.json`: radius, mass, axial tilt, rotation for all 11; `schema/planets.schema.json`; 74 new checks in `verify_data.py` (253 → 327). |
| G-140 | Nothing connected a planet to its heaven, Name, prophet and day. | `correspondence` in `planets.json` is checked against `heavens.json` and `seven-days.json` by `verify_data.py` §6c–6d, so a misassigned heaven cannot pass. |
| G-141 | The three defects found in the rejected engine were only described in a document. | Each is now a test: inclination as a plane tilt, mean anomaly from the elements, and a stated epoch (J2000.0) — `tests/sim.test.mjs` §2, §4, §5. |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-142 | Gany­mede, Titan's siblings, Triton, Charon, the dwarf planets and both belts are absent. | MEDIUM | Deliberate: 11 bodies first, each with checked elements. Adding a moon means adding its elements to `planets.json` and a check — not pasting a number into JS. |
| G-143 | The chart is a flat ecliptic projection. | MEDIUM | Disclosed in the UI (`simCaveat`), not hidden. A tilted 3D view is a renderer question, and the renderer is the part still blocked on the licence (G-144). |
| G-144 | **`solarcg/SolarSys` has no licence file,** so none of its code may be used. | **HIGH** | `docs/PALE-DOTS-STUDY.md`. Nothing of theirs is in this repository. The astronomy and the chart here are ours. |
| G-145 | Body sizes on the chart are logarithmic, distances linear. | LOW | Stated in `simCaveat`. Any true-scale chart is a blank page with dots. |

## Session 3 — 2026-12-09

### Closed

| ID | Gap | Evidence |
|---|---|---|
| G-127 | No application existed at all, only a corpus | `site/index.html`, deployed via `.github/workflows/deploy-pages.yml` |
| G-128 | No tests for the computed layer | 49 astronomy checks + 26 page checks, wired into `verify.sh` |
| G-129 | The page could drift from `data/` | `build_site.py --check` as stage 4b |
| G-130 | The weekly awrād OCR was believed unusable | a second digitization (`13_20190907`) has readable OCR; text located, structure established |
| G-131 | No record of what the hour arithmetic rests on, in code | the Chaldean warning is rendered in the UI *and* asserted by `tests/astro.test.mjs` |

### Open

| ID | Gap | Severity | Notes |
|---|---|---|---|
| G-132 | **GitHub Pages is not enabled.** The URL 404s. | **HIGH** | Needs one click: Settings → Pages → Source: GitHub Actions. The token here cannot do it (403). `docs/DEPLOY.md` records every route tried. |
| G-133 | Awrād bodies still untranscribed. | **HIGH** | Unblocked, not done. `sources/awrad/WEEKLY-AWRAD-LOCUS.md`. |
| G-134 | No per-day headings located in the weekly section yet. | HIGH | Next bounded task: chunks 16–20 of `13_djvu.txt`. |
| G-135 | No date/time scrubber; "now" only. | MEDIUM | The hard half (unequal hours) is done. |
| G-136 | The moon series is truncated (10 terms), ±0.2°. | LOW | Fine for deciding a 12.86° mansion, except within ~0.2° of a boundary; the UI shows the longitude so the nearness is visible. |
| G-137 | No browser-based visual test. | MEDIUM | Playwright's browser download is blocked here; the DOM-stub test covers behaviour but not layout. |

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
