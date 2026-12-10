# The static app — what was built, and why it is shaped this way

`site/index.html` is the whole application: one file, no build step, no framework,
no network calls at runtime.

Open it from `file://`, from a USB stick, or from GitHub Pages — it behaves the same.

---

## 1. Why one file

The brief is a GitHub Pages deployment, and the audience is a reader curious about
a 13th-century correspondence system, not a developer. Every dependency added is
something that can break in five years. The page therefore has:

- **no framework** — plain DOM;
- **no external JS** — the astronomy is ~120 lines, written out and tested;
- **no `fetch()`** — the dataset is inlined in a `<script type="application/json">`
  block, so there is no CORS, no path resolution under a project Pages URL, and no
  loading state;
- **one external request**, the Google Fonts stylesheet for Amiri. If it fails the
  page still renders, in the system's Arabic font.

## 2. How "now" is computed

```
clock  → weekday → day row from data/            [sourced]
       → sunrise/sunset (NOAA) for the location   [computed]
       → is it day or night?                      [computed]
       → which unequal hour (1..12)               [computed]
       → Chaldean ruler of that hour              [NOT Ibn ʿArabī — labelled]
moon   → ecliptic longitude (truncated Meeus)     [computed, ±0.2°]
       → mansion = floor(lon / 12.8571°)          [division computed, names sourced]
```

The hour panel carries a permanent warning pill, and the honesty note at the foot of
the page restates the three things the corpus will not fake.

## 3. The invariants that are tested

`tests/astro.test.mjs` — 49 checks. The two that matter most:

- **the ruler of the first unequal hour equals the weekday ruler** (this is Ibn
  ʿArabī's own statement at III.203, so it is the one place the Chaldean cycle has
  textual backing);
- **the 24 hours form a strict Chaldean run**, across several latitudes and seasons.

Both of those failed while the page was being written, and both failures were silent
in the UI — the wheel simply labelled hours wrong. Three separate bugs were found:

1. a wrong `sunTimes` (a "sunset" of 14:55 and an undefined sunrise);
2. `floor((t-start)/span*12)` landing a hair below the integer at boundaries;
3. an epsilon of `1e-9` when `Date` truncates to whole **milliseconds**, so the
   tolerance was nine orders of magnitude too small.

`tests/page.test.mjs` — 26 checks. The page's script runs against a DOM stub, in
both languages, and every mansion and day is clicked. This catches a `TypeError`
inside `render()` or a panel that renders empty — failures a screenshot would show
and a file read would not.

Both suites run inside `./scripts/verify.sh` (stages 4b–4d).

## 4. Data flow

```
data/*.json  ──build_site.py──►  site/index.html  ──►  GitHub Pages
     ▲                                    │
     └──────── verify_data.py ────────────┘
```

`data/` is the single source of truth. `scripts/build_site.py --check` fails the
build if the page's payload has drifted from it. The page can therefore never show a
row that the verifier has not checked against the printed text.

## 5. What is deliberately absent

| Absent | Why |
|---|---|
| the awrād texts | not transcribed yet; `sources/awrad/WEEKLY-AWRAD-LOCUS.md` records exactly where they are and how to type them |
| a date/time scrubber | the next milestone; "now" was the harder half because of the unequal hours |
| an "everything at this instant" clock-face | needs the scrubber first |
| a public-API sky service | no network at runtime, by design |

## 6. Bilingual

Switching language flips `dir` on `<html>`, swaps the font stack, and re-renders
every label from a string table. Arabic is the default. Numbers stay Latin in both,
because mixing Arabic-Indic numerals into a clock reads worse, not better.
