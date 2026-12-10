# Solar-system simulators — the "whole system" shortlist

You asked for something with **all the Earth and the other planets, the times, detailed
interaction, and a live current state**. That is a different class of software from a
star map, and the earlier list was the wrong class. This one is right.

Two of these are genuinely capable. One is a toy. The rest are demos.

---

## How to judge them against our need

The screen we are trying to build needs four things at once:

| Need | Why it matters here |
|---|---|
| **All bodies, real positions now** | the app is a "current state" view — the planets must be where they actually are |
| **Time control, forward and back** | Ibn ʿArabī's scheme is cyclical; the reader must be able to scrub to a day and see it |
| **Per-body detail on click** | the day belongs to a planet; clicking Saturn must give its day, heaven, Name, prophet |
| **A place to attach our own layer** | the 28 manāzil, the 7 days, the letters — none of which the engine knows about |

The first two eliminate most candidates. The third and fourth decide between the two
good ones.

---

## 1. Solar Wanderer — `hyqzz/Solar-Wanderer`

**https://sw.icodestar.net**

| | |
|---|---|
| Stars | **793** |
| Licence | **MIT** ✅ |
| Stack | Three.js + WebGL2 + Vite |
| Ephemerides | **NASA JPL** — Standish planetary elements, Horizons-fitted moon orbits |
| Size | ~713 MB repo (textures) |

**What it actually does** (read from the live page, not the README):

- 1:1 real-time solar system, positions from JPL ephemerides, seeded to *now*.
- **8 planets, 21 moons, 28 trans-Neptunian objects, 4 comets, 2 probes**, the asteroid
  belt, Kuiper belt, Oort cloud, termination shock, heliopause.
- **1,000+ named stars** with real distances (Sirius 8.6 ly, Betelgeuse 550 ly …).
- **Seamless scale traversal**: zoom from Oort-cloud scale down to standing on Earth's
  surface, then *walking*, with real surface gravity. Dive into oceans.
- **Time warp**, reversible, plus `N` = jump back to now.
- **Per-body data panel**: distance, light-time, distance from Sun, radius, surface
  gravity, orbital period, rotation period, description.
- English and Chinese UI.

**Why it is the strongest match:** it is the only candidate where "zoom out and see the
whole system, then zoom in and stand on Earth" is one continuous motion. That is exactly
the gesture our reader needs — from the seven heavens down to the day you are living.

**Costs:**

- **Heavy.** 713 MB of textures. We would not fork it wholesale; we would take the
  ephemeris layer and the camera/orbit architecture, and ship a trimmed body list.
  Even trimmed, it is a WebGL app, not a 40 KB page.
- Chinese-first authoring (English exists, but the comments and roadmap files are
  largely Chinese).
- Very actively developed (realism audit docs dated 2026-10), which means the
  internals move.

---

## 2. Tycho — `jshor/tycho`

**https://tycho.io**

| | |
|---|---|
| Stars | **115** |
| Licence | **MIT** ✅ |
| Stack | React + react-three-fiber + Zustand + TypeScript |
| Size | ~83 MB |

**What it does** (from the live page): a real-time solar system with a **date/time
picker**, **play/pause**, and **speed control** (“Speed: 1× real time”, up to ×100).
Camera turns with arrow keys, zoom with +/−. Clean, modern, obviously a
React-Three-Fiber scene.

**Why it is attractive:** it is the only candidate whose **UI already has exactly the
controls we need** — pick a date, play, change speed. That maps one-to-one onto
"scrub to a day and watch the hour wheel turn". And it is TypeScript with tests
(Cypress + Vitest), which is far easier to extend than a 700 MB asset-heavy project.

**Costs:** fewer bodies, no moons-everywhere depth, no walking on surfaces. It is an
orrery, not a planetarium-plus.

---

## 3. d3-orrery — `ofrohn/d3-orrery`

**https://github.com/ofrohn/d3-orrery** (no live demo found)

| | |
|---|---|
| Stars | 40 |
| Licence | **BSD-3** ✅ |
| Stack | d3 + canvas, by the author of d3-celestial |

**Relevant because:** it is by the *same author* as d3-celestial, so it shares the
projection/zoom idioms, and it is canvas — light. It is the natural companion if we
ever want the sky map and the orrery as one integrated thing.

**Costs:** last pushed 2018, small, no demo. Reference-grade, not product-grade.

---

## 4. The rest, ruled out

| Repo | Stars | Licence | Verdict |
|---|---|---|---|
| `sanderblue/solar-system-threejs` | 412 | Apache-2.0 | Modelled to scale, includes moons and the asteroid belt, but **it is a showcase**: no time control, no live positions, desktop-only — its own page says "not viewable from a mobile device". Pretty, static. |
| `solarcg/SolarSys` ("Pale Dots") | 93 | **none** | Cinematic, gorgeous, **unlicensed** — unusable. |
| `SoAanyip/SolarSystem` | 135 | none | 2016 toy. |
| `SoumyaEXE/3d-Solar-System-ThreeJS` | 110 | MIT | "Made using VibeCoding" — a demo, not an engine. |
| `N3rson/Solar-System-3D` | 70 | MIT | Small demo. |
| `tjyank/orrery-tui` | 69 | MIT | Terminal — wrong medium. |
| `dr-mod/pico-solar-system` | 309 | GPL-3.0 | Hardware orrery (Raspberry Pi), not web. |

---

## What I would do

**Take Tycho's architecture, not Solar Wanderer's whole body.**

The reasoning is about who does what:

- The **hard science** — where the planets actually are — is a solved, tiny problem.
  JPL's Standish elements are public and about 40 lines of Kepler solving. Our page
  already computes the Moon to 0.2°; doing the planets properly is not much more.
- The **hard engineering** is the scene: orbits, camera, time warp, per-body panels.
  Tycho has all of it in TypeScript, MIT, at 83 MB, with a date picker already built.
- The **irreplaceable part is ours**: the seven heavens, the days, the manāzil, the
  letters. No engine on this list knows what a منزلة is.

So: fork **Tycho** (MIT, React/TS, manageable), keep **JPL Standish elements** for
positions, and attach the Akbarian layer per body — click Saturn → السبت، زحل/كيوان،
الرب، إبراهيم، الياء، الزبرة.

If you want the *spectacle* instead — the zoom from Oort cloud to standing on Earth —
then **Solar Wanderer** is the only one that can, and we would take it as a base with
its textures trimmed.

## What to open

1. **https://sw.icodestar.net** — the depth. Scroll out, then in, then click Earth.
2. **https://tycho.io** — the controls. Move the date, press play, change speed.
3. **https://sanderblue.github.io/solar-system-threejs/** — for contrast: pretty, and
   you cannot move time at all.
