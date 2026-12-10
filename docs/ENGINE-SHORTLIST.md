# Constellation / sky-simulation engines — shortlist with live demos

**Purpose:** you asked to review public repositories that already contain the
constellations, then pick one. This is that list. Each entry names the live demo, the
licence, what it actually does, and — the part that matters most for this project —
whether it supports a **non-IAU sky culture**, because that is exactly what the Arabic
manāzil are.

Nothing here has been adopted. Pick one (or a combination), and the next step is the
audit table in `docs/ENGINE-SURVEY.md` §C.

---

## The decisive question: can it swap the constellation set?

The 28 manāzil are **not** the 88 IAU constellations. They are a different partition of
the same sky: unequal lunar stations, some of which straddle IAU boundaries, some of
which are single stars (النثرة, الطرف), some of which are whole modern constellations
(الثريا = the Pleiades; السماك = Arcturus/Spica). Any engine that hard-codes the IAU
catalogue can only *display* our tradition as an overlay, never render it.

This single criterion splits the list in two.

---

## Tier 1 — the serious candidates

### 1. d3-celestial — `ofrohn/d3-celestial`

| | |
|---|---|
| Stars | **774** |
| Licence | **BSD-3-Clause** ✅ MIT-compatible |
| Last push | 2024-08-12 |
| Language | JavaScript (d3 v3, canvas) |
| Size | ~59 MB repo; 44 MB of that is star/DSO data |
| Algorithm | its own lunar & planetary series (`src/moon.js`, `src/kepler.js`) — no ephemeris dependency |

**Demos (live):**

- All demos: <https://ofrohn.github.io/celestial-demo/>
- **Simple map**, editable config: <https://ofrohn.github.io/celestial-demo/map.html>
- **Full form viewer**, every option exposed: <https://ofrohn.github.io/celestial-demo/viewer.html>
- **Time & location**, current sky: <https://ofrohn.github.io/celestial-demo/location.html>
- **Animated planets** on the ecliptic: <https://ofrohn.github.io/celestial-demo/planets-animation.html>
- **Traditional Chinese constellations** ← *this is the demo that proves the point*:
  <https://ofrohn.github.io/celestial-demo/chinese.html>
- Sky view / horizon: <https://ofrohn.github.io/celestial-demo/skyview.html>
- Wall map for printing: <https://ofrohn.github.io/celestial-demo/wallmap.html>
- Language switch demo: <https://ofrohn.github.io/celestial-demo/language.html>

**Why it is the strongest fit:**

- It already has a **sky-culture mechanism**. `culture: "cn"` swaps the constellation
  set, names, and lines for the Chinese tradition, loaded from
  `constellations.cn.json` + `constellations.lines.cn.json` it own `data/`. Adding
  `culture: "manazil"` with our 28 stations is *the same mechanism*, not a hack.
- **It ships Arabic names already.** `data/constellations.json` carries an `"ar"`
  field for all 88 constellations (`"ar": "المرأة المسلسلة"` for Andromeda), and
  `data/starnames.json` is a 4,869-entry table with the same multilingual structure.
  The viewer's language selector lists Arabic and Persian among its options. So the
  bilingual requirement is partly met by the data, not only by the UI.
- Culture-specific data is plain GeoJSON — which we can generate from
  `data/lunar-mansions.json` plus star coordinates.
- It already computes **the Moon's position** (`src/moon.js`, a proper trigonometric
  series), so the mansion can be highlighted from the same engine that draws the sky.
- BSD-3: compatible with this repository's MIT, needs attribution only.
- Canvas + d3 means it runs on GitHub Pages with no server, which is our constraint.

**What would need work:**

- d3 **v3.5** — dated (2016). Vendored in the repo (`lib/d3.js`), so it works, but it
  is old. Acceptable for a static page; a concern only if we later want a modern build.
- 44 MB of data. We would trim to the magnitudes we need (the map supports a magnitude
  limit, and we can ship a reduced star catalogue).
- The Chinese culture data is the template to imitate, and it is **not** a one-line
  config: we must produce `constellations.manazil.json` and
  `constellations.lines.manazil.json` ourselves from the manāzil definition.
- The Arabic names are **transliterated IAU names** (المرأة المسلسلة = Andromeda), not
  the manāzil vocabulary (الثريا، الهقعة، الشرطان). Our overlay still has to carry the
  28 station names and Ibn ʿArabī's letter/Name mapping — the engine gives the sky, not
  the tradition.

---

### 2. VirtualSky — `slowe/VirtualSky`

| | |
|---|---|
| Stars | **282** |
| Licence | ⚠️ **no licence file in the repository** |
| Last push | 2023-10-31 |
| Language | JavaScript (canvas) |
| Size | 14 MB |

**Demos (live):**

- Front page with code examples: <https://slowe.github.io/VirtualSky/>
- Embeddable customiser: <https://lcogt.net/virtualsky/embed/custom.html>
- Full-window stereo projection: <https://slowe.github.io/VirtualSky/embed?projection=stereo>
- Unit-test page: <https://slowe.github.io/VirtualSky/tests>

**Assessment:** simple, embeddable, and it does the "show the sky at this time and
place" job well. Its author now recommends Stellarium Web Engine instead. The blocker
is legal rather than technical: **no licence**, so it is reference-only until the
author is asked. Its `custom.html` embedding model is a good model to copy.

---

### 3. astro-charts / "cosmic web" style visualisations

If what you meant by *cosmic web* is the **network-graph** aesthetic — nodes and star
lines connecting correspondences — rather than the sky itself, the reuse target is a
graph library, not a planetarium:

| Candidate | Licence | Note |
|---|---|---|
| `d3-force` + `d3-shape` | ISC | the canonical way to draw a constellation-like link diagram |
| `vasturiano/3d-force-graph` | MIT | 3D node-link "constellation" look, WebGL, has public demos |
| `cytoscape/cytoscape.js` | MIT | graph layout + interaction, mature |

These are for the **correspondence graph** (Name ↔ letter ↔ mansion ↔ day), not for the
sky. Worth considering as a second layer, not a replacement.

---

## Tier 2 — ruled out, with reasons

| Project | Stars | Licence | Verdict |
|---|---|---|---|
| `Stellarium/stellarium` | 10.2k | GPL-2.0 | Desktop app; GPL would force this repo out of MIT. Its **Web Engine** is the web-relevant piece. |
| `Stellarium/stellarium-web-engine` | 676 | **AGPL-3.0** | Beautiful and WebGL, but AGPL on a public web page is viral in a way that conflicts with an MIT repository. Ruled out on licence alone. |
| `cosinekitty/astronomy` (Astronomy Engine) | 1.1k | **MIT** ✅ | Not a renderer — it is the *calculation* engine. Excellent: Sun/Moon/planets, rise/set, moon phases, and a **browser demo** (`demo/browser/`). The right complement to a renderer, not a substitute. |
| `skyfielders/python-skyfield` | 1.8k | MIT | Python. Wrong side for a static page, though useful for building data offline. |
| `SylarLong/iztro` | 4.5k | MIT | Zi Wei Dou Shu (Chinese astrology) charting. Superb, but a different tradition — no reuse. |
| `yoshimoto-ri/digital-armillary` | 1 | MIT | Three.js + astronomy-engine, 28 **Chinese** lunar mansions, ±3000 years of precession. Conceptually the closest thing to what we want, and worth **reading** for how it models 28 stations on a sphere — but too small and too Chinese to adopt. |
| `mralehsas/Arabic_Tibetian_Lunar_Mansions` | 0 | EPL-2.0 | A **Stellarium sky culture** file (JSON), not a web app — but it is an Arabic manāzil sky culture already written. Valuable data reference. |
| `GemmaDelleStelle/lunar-mansions`, `sajidansari1000/Lunar-Mansions`, `ElNeMeR70/hijri-ts-lunar-mansions-manazil` | 0–1 | mostly none | Tiny or unlicensed. The Arabic-named one is a TypeScript calculator, not a renderer. |

---

## My recommendation

**d3-celestial, with Astronomy Engine for precision if needed.**

The reasoning is specific, not aesthetic:

1. **It is the only serious engine that has already solved "a non-IAU sky culture."**
   We are not looking for a star map; we are looking for a way to render 28 stations
   that do not match the 88 constellations. d3-celestial has that as a first-class
   concept, with a worked example in another tradition.
2. **BSD-3 into MIT is clean.**
3. **It is static.** Canvas + vendored d3, no build server, no API, deployable to Pages
   exactly as we already deploy `site/`.
4. **It already draws the Moon**, so "which mansion is the Moon in now" can be shown
   *on the sky* rather than only as a number.

What it does not give us, and what we keep from the current page: the correspondences
themselves (Name, letter, prophet, sciences), the Arabic typography, and the honesty
labels. Those are ours, and they are already built and tested.

## If you would rather keep it tiny

The current `site/index.html` already works. Adding d3-celestial means +~7 MB of
trimmed data and a vendored d3 v3. If that trade is unwelcome, the alternative is to
draw the manāzil on a **single canvas ourselves** (we already draw two SVG wheels),
which is what the existing page does — less impressive sky, total control, no 2016
dependency.

## What to look at, in order

1. <https://ofrohn.github.io/celestial-demo/chinese.html> — the culture mechanism, which
   is the whole argument.
2. <https://ofrohn.github.io/celestial-demo/viewer.html> — everything it can do.
3. <https://ofrohn.github.io/celestial-demo/location.html> — the "now" mode we already
   have, done properly.
4. <https://slowe.github.io/VirtualSky/> — the lighter alternative, for comparison.
5. <https://github.com/cosinekitty/astronomy/tree/master/demo/browser> — the precision
   engine's browser demo.

Tell me which one, and I will do the licence audit, vendor it, and build the manāzil
culture file against it.
