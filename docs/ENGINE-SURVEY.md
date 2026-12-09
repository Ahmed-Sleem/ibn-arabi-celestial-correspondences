# Engine Survey — what to reuse when the app is built

*Per the reuse rule in `_working_docs/AGENT_RULES.md` §16 and
`code_asset_reuse_mechanism.md`: do not start from scratch. This file records the
candidate landscape so that a future session evaluates rather than rediscovers.*

**Status of this document: SEARCH LEADS, NOT AUDITED CANDIDATES.** Nothing here has
been licence-checked, security-checked or test-run yet. The `verify` column is
deliberately all `TODO` — filling it in is milestone **M1** in `APP-PLAN.md`, and
nothing may be copied into the project until it is filled in.

---

## How this list was produced

- GitHub code/repository search (Arabic and English queries)
- Web search for project pages and articles
- Known-good libraries identified from ecosystem knowledge, flagged as such

Queries used, so the search can be repeated or extended:

```
فتوحات  ·  IbnArabi  ·  Ibn Arabi  ·  Futuhat
منازل القمر  ·  28 mansions  ·  manazil al-qamar  ·  lunar mansions code
astrolabe svg  ·  zodiac wheel react  ·  astronomical clock javascript
planetary hours  ·  planetary ruler javascript  ·  ساعات الكواكب
sunrise sunset javascript  ·  moon position javascript
```

---

## A. Existing repositories found in this session's search

| Repo | Stars | What it is | Assessment |
|---|---|---|---|
| `islamitassawuf/futuhat-e-makkiyya` | 1 | contains original + translated Futūḥāt text | text only, no engine; *not* needed (OpenITI is a better witness) |
| `Rahamir62/IbnArabi-Futuhat-Translation` | 1 | translation fragments | text only |
| `DrNoorMd/futuhat` | 0 | "Futuhat Makkiya from Futmak.com" | text only |
| `ergousha/huruf-i-genetik` | 0 | ontology of letters from the Futūḥāt, ch. 5 | **worth studying** — closest conceptual neighbour to `data/letters.json`; Turkish-language site |
| `sethmblack/persona-ibn-arabi` | 0 | an AI "persona" bundle | prompt material, not an engine; reference only |
| `syedalihashmiofficial/Shaykh-e-Akbar` | 0 | encyclopaedic site | prose, not structured data |
| `tetragrammatonresurrection-source/Kozmicni-Red-Ibn-Arabija---Core-V1` | 0 | "navigation compass and metaphysical matrix of 28 lunar mansions" | **closest match to the target**; unlicensed/unknown provenance, so reference-only until audited |
| `anatoolsite/pdf-books-futuhat` | 0 | PDF hosting | not useful |
| `campattison/ibn_arabi`, `akarjooravary/ibnarabi`, `keinan21/ibn-arabi-tribute` | 0 | tribute pages / coursework | not useful |

**Conclusion from the search:** there is **no** mature open-source project that
already implements Ibn ʿArabī's correspondence system as data. The two partial
neighbours (`huruf-i-genetik`, `Kozmicni-Red`) are worth reading for structure but
cannot be adopted as an engine. The engine must therefore be composed from
*general* building blocks (below), not from a domain-specific project.

---

## B. General-purpose building blocks (the real reuse targets)

### B.1 Astronomy

| Candidate | Licence (to verify) | Take | Leave |
|---|---|---|---|
| `suncalc` | BSD-2-Clause | sunrise/sunset/solar position; moon illumination and position | — |
| `astronomy-engine` | MIT | precise moon ecliptic longitude (needed for the mansion) | the rest of the ephemeris API |
| `adhan-js` | MIT | prayer times, if the day's scaffolding should be the five prayers | the calculation-method debate |

**Decision to make:** `suncalc` alone is enough for hours but computes the moon's
*position* only roughly. If the mansion must be exact, use `astronomy-engine` for
the moon and `suncalc` for the sun, or `astronomy-engine` for both.

### B.2 Planetary hours

| Candidate | Notes |
|---|---|
| any JS "planetary hours" package | the algorithm is: each day ruled by the planet of its first unequal hour; hours cycle Saturn→Jupiter→Mars→Sun→Venus→Mercury→Moon; daytime and night-time arcs each split into 12 |
| — | **This must be labelled as Chaldean, not Akbarian.** See `docs/CORRESPONDENCE-SYSTEM.md` §6.1. |

### B.3 The wheel / ring visualisation

Search terms that return usable primitives: `astrolabe`, `zodiac wheel`,
`radial chart d3`, `sunburst d3`, `polar chart svg react`.
Prefer: **D3's `d3-shape` arc generator** (ISC) for geometry, rendered into SVG —
small, mature, and direction-agnostic so RTL is handled in CSS.
Avoid: heavyweight "astrology app" templates, which bring interpretation code and
licences that do not suit a research repository.

### B.4 Arabic text and RTL

| Concern | Candidate | Licence |
|---|---|---|
| font | Amiri | SIL OFL 1.1 |
| font (Quranic) | Scheherazade New | SIL OFL 1.1 |
| font (UI) | Noto Naskh Arabic | SIL OFL 1.1 |
| RTL utilities | Tailwind logical properties (`ps-*`, `pe-*`) | — |
| i18n | `next-intl` / `react-i18next` | MIT |

Tashkīl rendering must be tested on the actual strings in `data/` — several Names
carry shadda and tanwīn that break badly in fonts without proper `mark` positioning.

### B.5 Static hosting

| Concern | Approach |
|---|---|
| GitHub Pages | static export; `basePath` = repo name; **no absolute asset paths** |
| preview proxy | the dev server must bind `0.0.0.0` and accept the preview host |
| data fetch | relative URLs only (`./data/…`), never `localhost` |

---

## C. Audit checklist — to complete at M1, per candidate adopted

Copy this table into `ATTRIBUTION.md` and fill a row per adopted asset.

| Field | Value |
|---|---|
| Name / version | |
| URL | |
| Licence (SPDX) | |
| Licence compatible with MIT repo? | |
| Last commit date | |
| Open security advisories | |
| Test suite present? | |
| RTL / Arabic support | |
| What we take (files, functions) | |
| What we leave | |
| What we adapt | |
| Attribution text added to `ATTRIBUTION.md` | yes / no |

`ATTRIBUTION.md` does not exist yet: per the reuse mechanism, creating it should be
confirmed with the user once the first asset is actually adopted, rather than
pre-emptively.

---

## D. Anti-goals

- Do **not** vendor a full astrology application. The interpretation layer is
  exactly what this project must not import.
- Do **not** adopt anything unlicensed, even if it is the closest match
  conceptually. Read it, then write the part that is needed.
- Do **not** add a backend. GitHub Pages is the target; anything requiring a server
  contradicts the brief.
- Do **not** store generated data in git if it can be fetched. `.corpus-cache/` is
  ignored for this reason.
