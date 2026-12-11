# Pale Dots — complete technical map

**Repo:** `solarcg/SolarSys` · **Demo:** <https://solarcg.github.io/SolarSys/> · **Cloned:** 44 MB, single commit `08e63f4` (17 June 2019), author *celestialphineas*.

Everything below was read from the source, not the README. It is the reference we
will edit against.

---

## 0. The licence problem — read this first

**The repository has no licence file.** Not MIT, not GPL, not "all rights reserved" —
nothing. Its own JS carries no header, no copyright line. The only licence text
anywhere is inside vendored libraries (`three.min.js`, `jquery`, `dat.gui`).

Under the Berne Convention that means **all rights reserved by default**. Legally,
we may not copy it into an MIT repository, modify it and republish it without the
author's permission — even though clicking "fork" feels like permission.

Three honest routes:

| Route | How | Consequence |
|---|---|---|
| **A. Ask the author** | Open an issue at `solarcg/SolarSys` requesting MIT (or CC-BY) for the code. The account is still active — the VR sibling `celestialphineas/EarthVR` exists. | Cleanest. A one-line answer unlocks everything. |
| **B. Use it as a specification** | Read it, learn its architecture, write our own renderer with the same design. No copying. | Legal and safe; costs the 2,187 lines of engineering but keeps our code ours. |
| **C. Take only the unprotectable parts** | The orbital *data* (semi-major axes, periods, tilts — Kepler's elements) is astronomical fact, not authorship. Equations of motion, likewise. | We may re-derive the numbers freely; we may not lift `data.js` verbatim as a file. |

**What I recommend:** open the issue (route A) *this week*, and meanwhile work on
route B — we lose nothing, because the map below is what we actually need, and the
orbital data is independently available from JPL.

I have not copied any of its code into this repository. The mapping below is analysis.

---

## 1. What it is, in one sentence

A Three.js *cinematic* solar system: 21 bodies, hand-tuned orbits, photographic
textures, a first-person camera you can "land" with, and — crucially — **a fixed
simulation clock that starts at zero, not at now**.

That last clause is the single most important fact for us. See §5.

---

## 2. The body table (extracted from `js/data.js`)

`a` = semi-major axis in scene units, `e` = eccentricity, `i` = inclination°,
`P` = orbital period in *scene* units, `rot` = rotation period in scene units.

| Body | Parent | radius | a | e | i° | P | rot | flags |
|---|---|---|---|---|---|---|---|---|
| Sun | — | 200 | 0 | — | — | — | 2500 | star, atmosphere overlay |
| Mercury | Sun | 3.83 | 387.1 | 0.2056 | 7.0049 | 1.204 | 1407.5 | — |
| Venus | Sun | 9.49 | 723.3 | 0.0068 | 3.3947 | 3.076 | 5832.4 | atmosphere |
| **Earth** | Sun | 10 | 1000 | 0.0167 | 0.0001 | 5.0 | **23.934** | atmosphere |
| Comet | Sun | — | 3000 | 0.5 | 10 | 3.5 | — | particle tail |
| Ship | Earth | 0.2 | 15 | — | 30 | 1.0 | 100 | decorative |
| Astronaut | Earth | 0.05 | 15 | — | 30 | 1.0 | 100 | decorative |
| **Moon** | Earth | 2.72 | 25 | 0.0549 | 5.15 | 2.0749 | 655.2 | — |
| Mars | Sun | 5.32 | 1523.7 | 0.0934 | 1.8506 | 9.41 | **24.623** | atmosphere |
| Phobos | Mars | 1 | 20 | 0.0151 | 1.082 | 1.59 | 100 | — |
| Deimos | Mars | 0.5 | 30 | 0.00033 | 1.791 | 6.31 | 150 | — |
| Jupiter | Sun | 112.09 | 2000 | 0.0484 | 1.3053 | 59.3 | 238.23 | atmosphere |
| Callisto | Jupiter | 4.0 | 200 | 0.0045 | 0.384 | 2.49 | 100 | — |
| Europa | Jupiter | 3.0 | 160 | 0.0101 | 0.470 | 17.76 | 150 | — |
| Io | Jupiter | 3.0 | 100 | 0.0041 | 0.040 | 8.85 | 100 | — |
| Saturn | Sun | 94.49 | 2500 | 0.0542 | 2.4845 | 40.0 | 255.75 | atmosphere, **rings** |
| Dione | Saturn | 5.0 | 200 | 0.05 | 0.0049 | 3.0 | 130 | — |
| Titan | Saturn | 6.0 | 150 | 0.05 | 0.0049 | 4.0 | 120 | — |
| Uranus | Sun | 40.07 | 3000 | 0.0472 | 0.7699 | 420.07 | 413.76 | atmosphere, rings |
| Neptune | Sun | 38.83 | 3500 | 0.0097 | 1.7692 | 823.97 | 386.64 | rings |
| Pluto | Sun | 15 | 4000 | 0.2482 | 17.1449 | 32.0 | 153.29 | — |

### 2.1 What is missing, relative to the real solar system

| Missing | Note |
|---|---|
| **Ganymede, Amalthea** | only 3 of Jupiter's 4 Galileans are present |
| **Mimas, Enceladus, Tethys, Rhea, Iapetus** | only Dione and Titan at Saturn |
| **Miranda, Ariel, Umbriel, Titania, Oberon** | none at Uranus |
| **Triton** | absent at Neptune |
| **Charon** | absent at Pluto |
| **Ceres, Eris, Makemake, Haumea** | no dwarf planets beyond Pluto |
| **Asteroid belt, Kuiper belt** | none |
| **Saturn's ring geometry** | a texture, not a ring system with a gap |

So: **21 bodies, of which 2 are decorative** (Ship, Astronaut) and 3 are moons that
are really placeholders. The real count is **8 planets + 1 moon + 1 comet**.

### 2.2 Scale is *not* physical

| | Real ratio | Here |
|---|---|---|
| Earth radius / Sun radius | 1 : 109 | 10 : 200 = 1 : 20 |
| Earth orbit / Sun radius | 215 | 1000 : 200 = 5 : 1 |
| Jupiter radius / Earth radius | 11.2 | 11.2 ✅ |

Radii are compressed ~5× to keep planets visible; distances compressed ~40×. This
is a *theatrical* orrery, not a scale model. That is fine for us — but it must never
be presented as "where the planets actually are".

---

## 3. The code, file by file

2,187 lines of own code. This is small — good news, because it is entirely
comprehensible and replaceable.

| File | Lines | What it does | Verdict for us |
|---|---|---|---|
| `js/time.js` | 17 | a 10 ms interval advancing `globalTime.relative` by `0.001*scale` | **Replace.** No calendar, no epoch, no "now". |
| `js/orbit.js` | 65 | Kepler-ish position from `a, e, i, P`, plus comet-tail particle spawn | **Replace.** See §5. |
| `js/CelestialBody.js` | 406 | body model, materials, rings, atmosphere shader, lens flare, object generation | **Keep the design**, rewrite for modern three |
| `js/data.js` | 547 | the 21 body definitions | **Re-source** from JPL; the numbers are facts, the file is authorship |
| `js/main.js` | 426 | scene, lights, GUI, camera switching, orbit drawing | **Keep the structure** |
| `js/control.js` | 181 | mouse, tweened camera flight, first-person roaming | **Keep the feel** |
| `js/cameraParameters.js` | 45 | spherical camera around a target body | **Good as-is** |
| `js/shaders.js` | 129 | atmosphere scattering + sun glare | **Keep** — this is the pretty part |
| `js/index.js` | 257 | loading sequence, splash | **Discard** |
| `js/animation.js` | 35 | per-frame update loop | trivial |
| `js/Detector.js` | 79 | WebGL detection | discard |

### 3.1 The orbit equation, verbatim

```js
var r = a*(1-e*e) / (1 + e*Math.cos(10.0 * -time / P));
var x = px + (r*Math.cos(10* -time/P)) * Math.cos(inclination/180*PI);
var y = py + (r*Math.cos(10* -time/P)) * Math.sin(inclination/180*PI);
var z = pz + r*Math.sin(10* -time/P);
```

Three things are wrong with this as a simulation:

1. **The inclination is applied as a rotation *around the orbit*, not as a tilt of
   the orbit plane.** `x,y` are multiplied by cos/sin of inclination, which yaws the
   ellipse instead of inclining it. So planets do not sit in their true planes.
2. **The mean anomaly is `10*time/P`** — a magic `10`, so "period 5" for Earth does
   not mean five days or five years, just five of these units.
3. **No epoch.** Everything starts at phase zero at page load. Two people loading the
   page at different times see the same sky. **There is no "now".**

None of these matter for a cinematic toy. All three matter enormously for us, because
our whole premise is *what the sky is doing right now*.

---

## 4. Interaction inventory — what the user can actually do

| Action | How | Present? |
|---|---|---|
| Orbit the camera around a planet | drag | ✅ |
| Zoom | wheel | ✅ |
| Fly to a body | GUI dropdown ("Camera") | ✅ tweened |
| Follow a body | trackCamera | ✅ |
| Land and roam first-person | "Roam" toggle + collision | ✅ (`FirstPersonControls`) |
| Change simulation speed | GUI `TimeScale` 0–10 | ✅ |
| Show/hide orbit lines | GUI "Orbit" folder | ✅ |
| Toggle a comet | GUI "Calculate" folder | ✅ |
| Adjust light / ambient | GUI sliders | ✅ |
| Screenshot | GUI button | ✅ |
| **Pick a date** | — | ❌ |
| **"Now" button** | — | ❌ |
| **Click a planet for data** | — | ❌ |
| **Any textual information at all** | — | ❌ |

So the interaction model is *cinematic camera*, not *informational*. Everything we
need — a date, a now-button, a per-body panel — has to be added.

---

## 5. The gap between this and our app

This is the part worth reading twice.

| Our requirement | Pale Dots today | Work |
|---|---|---|
| Show the sky **now** | clock starts at 0 on load | **Replace the time system** with `Date.now()` → Julian day |
| Scrub to **any date** | no date control | Add: JD → positions |
| Correct **planetary positions** | phase-zero, yawed inclination | **Replace** with JPL Standish elements (~40 lines) |
| **Moon's mansion** (28 stations) | Moon exists, no ecliptic longitude exposed | **Add**: moon longitude → mansion index (we already have this tested) |
| **Planetary hour** (unequal hours) | none | **Add**: sunrise/sunset → 12+12 unequal hours (we already have this tested) |
| Which **day** it is, and its planet | none | **Add**: from `data/seven-days.json` |
| Per-body **Akbarian panel** | none | **Add**: click → Name, prophet, letter, heaven, sciences |
| **Bilingual AR/EN + RTL** | English only, no i18n | **Add** |
| Arabic typography | none | **Add** (Amiri) |
| Provenance display | none | **Add** |

In other words: Pale Dots is a **beautiful renderer with no clock and no data**. We
need exactly the opposite of its strengths, plus its renderer.

That is not a reason to reject it — it is the reason it is the right base. The
expensive part (scene, camera, atmosphere, textures, loading) is done and good. The
cheap part (astronomy, data, text) is *ours*, already written and already tested in
`site/index.html`.

---

## 6. Assets

55 files, 44 MB. All textures NASA-derived.

| Path | Size | Use |
|---|---|---|
| `res/space/tiangong.obj` | 4.3 MB | a space station model — **not needed** |
| `res/skybox/skydome.jpg` | 2.4 MB | sky dome backdrop |
| `res/sol/diffuse.png` | 1.8 MB | Sun surface |
| `res/titan/diffuse.jpg` | 1.7 MB | Titan |
| `res/earth/` | 2.6 MB | Earth diffuse + **night lights** + clouds |
| `res/effects/flare.jpg` | — | lens flare |
| `res/loading/splash.png` | 416 KB | **screenshot collage used as splash** — replace |

Trimming opportunity: dropping `space/` (the station), `skybox/`, `prompt/`,
`loading/` and the decorative Ship/Astronaut takes the download from 44 MB to
**~30 MB**, and to **~19 MB** if we also drop Pluto, the outer moons and the comet.

---

## 7. What we would build, concretely

```
app/
  index.html                 bilingual shell
  js/
    astro.js                 JPL Standish elements → heliocentric positions (NEW)
    clock.js                 Date ↔ Julian day, time warp, "now" (REPLACES time.js)
    orbit.js                 rewritten: true inclination, true epoch (REPLACES)
    hours.js                 unequal planetary hours (PORT from our tested site code)
    manazil.js               moon longitude → mansion (PORT, already tested)
    correspondences.js       day → planet/Name/prophet/letter (reads data/)
    render/                  three.js scene, adapted from Pale Dots
  data/                      copied from ../data/ at build time
  res/                       trimmed textures
```

### Acceptance tests we already have, reused

`tests/astro.test.mjs` (49 checks) proves the hour and mansion arithmetic. Adding
planets means extending it with:

- Mars's heliocentric longitude on a known date vs JPL Horizons;
- the Moon's longitude vs our current truncated series (±0.2°);
- that "now" at page load puts each planet within 1° of its true position.

---

## 8. Recommendation

1. **Open the licence issue with the author** (route A). One line back and this
   becomes simple.
2. **Meanwhile, prototype against our own renderer**: we already know what is needed
   (§7), and none of it depends on their code.
3. If they say yes: adopt `CelestialBody.js`, `shaders.js`, `cameraParameters.js` and
   the textures — that is the 40 % that is genuinely hard to write — and rewrite the
   time/orbit layer entirely, because ours must be real.
4. If they say no: we lose a week rebuilding the atmosphere shader and the camera
   feel. Annoying, not fatal.

**What we must not do is copy first and ask later.** The repository is MIT, the
licence you asked for; the whole point of the verification work is that this project
does not quietly do the convenient wrong thing.

## 8. Postscript — what we built instead

Session 5 answered the licence question by not needing an answer. Everything Pale
Dots would have given us that is *load-bearing* turned out to be either
unprotectable (Keplerian elements are astronomical fact) or ours already (the
Meeus moon, the unequal hours, the mansions). So `site/index.html` now carries:

- `data/planets.json` — 11 bodies, JPL/Standish elements, IAU physical data;
- Kepler's equation by Newton iteration, inclination as a plane rotation, an epoch
  at J2000.0, all pinned by `tests/sim.test.mjs` (78 checks);
- a canvas chart in the ecliptic plane with the 28-mansion ring, a position table,
  per-body cards and a Play/Pause/speed/Now clock.

What remains worth having from Pale Dots is its *look*: the atmosphere shader, the
rings, the camera flight. That is precisely the part their licence withholds, so
route A (ask the author) is still the right next move — but it is now an
improvement, not a prerequisite.

### Still after session 6

The satellites confirm the pattern: what we need from Pale Dots is a *renderer*
— spheres with light, rings, an atmosphere — and what we have replaced it with is
a *chart*: correct positions, no shading. Those are not rivals. A canvas with
fourteen moons and a tilt slider reaches the limit of what flat drawing can do
honestly; the next real step is depth, and depth is where their shader lives.
