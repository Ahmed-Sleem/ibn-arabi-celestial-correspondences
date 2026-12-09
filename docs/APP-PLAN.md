# App Plan — the web simulator

*Constraints from the user's brief: must run on GitHub Pages; must be built on an
existing repository rather than from scratch; must show the current state in real
time; bilingual AR/EN. This session delivered the research corpus and the data
schema; the app is the next step.*

---

## 1. Deployment target: GitHub Pages

GitHub Pages serves **static files only**. No server, no database, no secrets.
That is a hard constraint and it settles several design questions at once:

| Need | Consequence |
|---|---|
| "current state" | computed **in the browser** from `Date()` — no API |
| astronomy | must run client-side (see §4) |
| Arabic + English | two content layers shipped as static JSON |
| no build server | a static export, or no build step at all |
| no CORS to yourself | all data fetched as relative paths |

Recommended output: a fully static bundle with a `basePath` set to the repository
name (i.e. `/<repo>/`), deployed by a GitHub Actions workflow to the `gh-pages`
branch or to Pages-from-Actions. Relative asset paths are essential — absolute
`/assets/…` breaks under a project Pages URL.

---

## 2. Engine choice (user asked to reuse, not to write from scratch)

The instruction was explicit: find an existing project with the constellation and
clock machinery, study it, and add the Akbarian layer on top. Candidate categories
and what to look for:

### 2.1 What actually has to be reused

1. **Arabic/Persian astrolabe-style wheels, 28-mansion zodiac rings.** Search
   GitHub for `manazil`, `lunar mansions`, `28 mansions`, `منازل القمر`,
   `astrolabe svg`, `zodiac wheel react`. Look for a **drawing primitive** (SVG or
   canvas) rather than a whole app — the ring data is trivial to replace, the
   geometry is not.
2. **Planetary hours calculators.** Search `planetary hours`, `planetary ruler`,
   `horae planetariae`, `ساعات الكواكب`. Mature implementations exist in JS and
   Python. What to take: the day-ruler → hour-ruler cycle, and the
   sunrise/sunset-to-unequal-hours arithmetic. What to leave: the astrology
   interpretation layer.
3. **Sunrise/sunset for a location.** Do **not** hand-roll. Options, in order of
   preference for a static site:
   - `suncalc` (MIT, tiny, no dependencies, ~5 KB) — computes sunrise, sunset,
     solar position, moon position and **moon illumination** offline.
   - `astronomy-engine` (MIT, single file, ~150 KB) — if moon ***position*** is
     needed to compute the mansion properly.
   - `adhan-js` (MIT) — if prayer times are wanted as the day's scaffolding.
4. **RTL + i18n.** `next-intl` or `react-i18next` for strings; `tailwindcss-rtl`
   or CSS logical properties for direction. Do not maintain two stylesheets.
5. **Arabic web typography.** Search for a self-hosted **Amiri** or **Scheherazade
   New** (both SIL OFL) web-font setup with `font-feature-settings` for
   vocalisation. Arabic rendering with harakat is the single most common visual
   failure in projects like this.

### 2.2 What must be written here (it exists nowhere)

- The **correspondence resolver**: given (day, hour, mansion, letter) return the
  Name, prophet, element, nature, rank and sciences. This is the original
  contribution and it is small — `data/*.json` plus ~150 lines of lookup.
- The **provenance display**: a panel that shows, for whatever is on screen, the
  printed locus it came from. No existing project does this.

### 2.3 Licence check before adopting anything

Per `_working_docs/AGENT_RULES.md` §16: verify licence, last commit, open security
issues, test coverage, and RTL/i18n support **before** copying. Record the
decision and the source URL in `ATTRIBUTION.md`. MIT/Apache-2.0/BSD/OFL are fine;
GPL requires a deliberate decision because this repo is MIT; anything unlicensed
is reference-only.

---

## 3. Architecture

```
app/                        # next.js (or astro) — static export
  app/(ar)/                 # Arabic routes, dir="rtl"
  app/(en)/                 # English routes, dir="ltr"
  components/
    Wheel/                  # reused ring primitive (28 mansions, 7 planets)
    HourDial/               # 24 unequal hours, day + night arcs
    DayCard/                # planet, prophet, Name, sciences for the day
    LetterGrid/             # 29 letters, grouped by world/rank/element
    Provenance/             # the "where does this come from" panel
  lib/
    correspondences.ts      # reads data/*.json, resolves a moment → state
    astro.ts                # suncalc/astronomy-engine wrapper
    hours.ts                # planetary hours (Chaldean; labelled as such)
    i18n.ts
  public/data/              # data/*.json copied at build time
```

`data/*.json` stays at the repository root: the app copies it in at build time so
there is exactly **one** source of truth (rule §0.3).

---

## 4. Computing "now"

Order of operations, and what each step is allowed to claim:

```
1. local civil time + geolocation (or a chosen city)
2. sunrise / sunset for that date+place          → suncalc        [computed]
3. is it day or night? if night, which day rules? → Ibn ʿArabī's rule (II.392)
4. hour index within the day or night arc         → unequal hours  [computed]
5. ruler of that hour                             → Chaldean cycle [NOT Ibn ʿArabī]
6. moon's ecliptic longitude → mansion number     → astronomy-engine [computed]
7. mansion → Name, letter, created thing          → data/, textual  [sourced]
8. day → planet, prophet, clime, sciences         → data/, textual  [sourced]
9. any wird offered                               → curatorial     [labelled]
```

Steps 3, 5 and 6 are where honesty is required. Step 5 in particular: the UI must
either (a) say "الترتيب الكلداني" next to the hour's ruler, or (b) omit the hour
ruler and show only the day. Option (a) is better, and it is educational.

Step 3 has a real trap: "which day is it at 01:00 on Tuesday?" Ibn ʿArabī's answer
(II.392) is not the civil answer. The app should show **both** and explain the
difference — that is a feature, not a disclaimer.

### 4.1 Computing the mansion

The 28 mansions are equal 12°51′25.7″ divisions of the ecliptic starting at
0° Aries (the *sharaṭān*). So:

```
mansion_index = floor(moon_ecliptic_longitude / (360 / 28)) + 1
```

This is the standard astronomical construction and is what makes the cycle
computable at all. Care: the *names* and their order are textual (from
`data/lunar-mansions.json`); the *division* is astronomical. The half-open
interval convention must be fixed once and tested at boundaries.

Test cases that must exist, and must fail if the division is broken:
- longitude 0 → mansion 1
- longitude 12.8571° − ε → mansion 1
- longitude 12.8571° → mansion 2
- longitude 359.9 → mansion 28

---

## 5. The simulation mode

Two screens, sharing one resolver:

**Now.** The current moment resolved into the full stack, with a live clock and a
provenance panel.

**Simulate.** Scrub any date/time (and optionally a lunar mansion directly) and
watch every register update together. This is what lets a reader see, for example,
that Thursday and mansion 12 (الصرفة) and the Name العليم and the letter الضاد are
one row of one table, and then see Friday's row beside it.

A third, cheap, high-value screen: **the two wheels side by side** — the 7-day wheel
and the 28-mansion wheel — with the shared terms (11–17 ↔ days) highlighted, so the
non-identity of the two cycles is visible rather than explained.

---

## 6. Honesty requirements for the UI

These are acceptance criteria, not suggestions:

1. Every Name, letter, mansion and day shown carries a source id; the source id
   resolves to a printed locus on hover/tap.
2. The planetary-hour ruler is visually distinct from the sourced registers and
   labelled "الترتيب الكلداني — لا نصّ صريح عند ابن عربي".
3. Where `conflicts[]` is non-empty, the UI shows both values rather than
   silently picking one.
4. Awrād carry their attribution (`ابن عربي` / `الطريقة الأكبرية` / named master).
   Nothing of later provenance is presented as his.
5. The alif/hamza count is explained wherever 28 and 29 would otherwise look like
   a bug.

---

## 7. Milestones

| # | Milestone | Depends on | Done when |
|---|---|---|---|
| M0 | Research corpus + schema + verifier | — | **done this session** |
| M1 | Repo selection + licence audit + `ATTRIBUTION.md` | M0 | a named, licensed source for the wheel and the hour cycle, recordable |
| M2 | Static app shell, GitHub Pages deploy, AR/EN toggle, RTL | M1 | a URL that loads both locales |
| M3 | `correspondences.ts` + tests | M0 | every data row reachable from code; boundary tests pass |
| M4 | "Now" screen with live clock + provenance | M2, M3 | correct state for a fixed timestamp, asserted in a test |
| M5 | Simulate screen + dual-wheel view | M4 | scrubbing changes all registers coherently |
| M6 | Awrād layer, once collated | page-image transcription | each wird carries a verified text and an attribution |

M6 is deliberately last and deliberately blocked: the litany bodies are not
transcribed yet, and inventing them would be the worst possible failure mode for
this project.
