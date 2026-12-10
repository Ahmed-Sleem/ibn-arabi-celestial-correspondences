# The engine decision, with evidence

Two questions had to be answered before choosing:

1. **Does a ready-made Arabic sky exist?** — *yes, and this changes the plan.*
2. **Which engine can render it?** — d3-celestial, for a specific technical reason
   explained in §3.

---

## 1. The find: Stellarium already has four Arabic sky cultures

`Stellarium/stellarium-skycultures` ships, among 40+ traditions:

| Culture | Asterisms | Line segments | Native language |
|---|---|---|---|
| `arabic_lunar_stations` — **منازل القمر** | 51 | 73 | `ar` |
| `arabic_ancient` | 116 | 187 | `ar` |
| `arabic_al-sufi` (with illustrations) | 52 | 200 | `ar` |
| `western` (for contrast) | 88 | 214 | `en` |

The `arabic_lunar_stations` culture is *exactly* our subject: 28 stations, named in
Arabic, drawn as lines between real stars. The description opens:

> "The Arabic lunar stations describes the 28 sky areas chosen in ancient Arabia to
> define the daily location of the moon during its monthly trip around the sky."

**Licence:** AGPL-3.0. That matters — see §4.

### 1.1 Coverage check against our 28

I resolved every manzila in our `data/lunar-mansions.json` to an asterism:

| Result | Count |
|---|---|
| Named identically in `arabic_lunar_stations` or `arabic_ancient` | **26 / 28** |
| Composite needed (two adjacent stations) | 1 (`الذراع` = المقبوضة + المبسوطة) |
| Genuinely absent from all three Arabic cultures | 1 (`القلب` = Antares) |

Where the manzila names differ, the classical sources use a different word for the
same sky area — and the data has both:

| Our name | Stellarium name | Note |
|---|---|---|
| الدبران | الدبران وقلاصه وكلباه | the full asterism, in `arabic_ancient` |
| السماك | السماك الأعزل | Arcturus, in `arabic_ancient` |
| العوّاء | العوا | same station, spelling |
| بطن الحوت | الرشاء - الحوت | same sky area |
| الهنعة | الهنعة | same |
| الصرفة | — | *not an asterism*: it is the space between الزبرة and العوا |
| القلب | — | Antares; absent, trivially one star |

So the sky **already exists as data**. That was the expensive part, and we do not have
to do it.

---

## 2. Demos to look at

Open these in order. The first two are the argument; the rest are context.

| # | What | URL |
|---|---|---|
| 1 | **d3-celestial — Chinese culture**, the sky-culture mechanism in action | <https://ofrohn.github.io/celestial-demo/chinese.html> |
| 2 | **d3-celestial — full viewer**, every option it has | <https://ofrohn.github.io/celestial-demo/viewer.html> |
| 3 | d3-celestial — time & location, current sky | <https://ofrohn.github.io/celestial-demo/location.html> |
| 4 | d3-celestial — animated planets on the ecliptic | <https://ofrohn.github.io/celestial-demo/planets-animation.html> |
| 5 | d3-celestial — all other demos | <https://ofrohn.github.io/celestial-demo/> |
| 6 | Stellarium Web — what the AGPL engine looks like | <https://stellarium-web.org/> |
| 7 | VirtualSky — the lighter alternative | <https://slowe.github.io/VirtualSky/> |
| 8 | Arabic manāzil as a Stellarium culture (data reference) | <https://github.com/mralehsas/Arabic_Tibetian_Lunar_Mansions> |
| 9 | Digital armillary — 28 stations on a sphere, Three.js | <https://armillary.xianqiao.org/> |
| 10 | Our current page (for comparison) | local `site/index.html` |

---

## 3. Why d3-celestial, technically

I checked the actual code and data rather than the README.

**It has a culture swap.** `celestial.js` builds a filename as
`what + sub + "." + culture + ext`, so `constellations` becomes
`constellations.cn.json` when `cfg.culture = "cn"`. The Chinese demo proves it works
with a tradition whose asterisms are nothing like the IAU 88. Our `culture:
"manazil"` is the same mechanism.

**Its Moon is drawn by the engine**, not fetched. `src/moon.js` is a full trigonometric
series; `data/planets.json` carries the Moon as an entry (`"id": "lun"`,
`"ar": "القمر"`), alongside `"sat": {... "ar": "زُحَل", "fa": "کیوان"}` — the Persian
name is Ibn ʿArabī's own word for Saturn. So highlighting the mansion the Moon is in
costs us nothing astronomically.

**The star database is coordinate-indexed, not catalogue-indexed.** This is the one
real integration cost, and it is solvable:

| | |
|---|---|
| Stellarium lines reference Hipparcos numbers: `"lines": [[9884, 8903]]` | 197 distinct HIP ids across the manāzil culture |
| d3-celestial stars are GeoJSON points with `{mag, bv}` and no HIP field | 5,044 stars in `stars.6.json`, 118,216 in `stars.14.json` |

So the two cannot be joined by identifier. They can be joined **geometrically** — by
matching the Stellarium star's catalogue position to the nearest d3-celestial point.
That is a build-time script, run once, and the result is a static
`constellations.manazil.json`. Findable, repeatable, and verifiable.

**BSD-3 → MIT is clean.**

---

## 4. The licence problem, stated plainly

The best data (Stellarium's Arabic cultures) is **AGPL-3.0**. The best renderer
(d3-celestial) is BSD-3. This repository is MIT.

There are three honest routes:

| Route | What it means | Cost |
|---|---|---|
| **A. Generate our own geometry** | Use Stellarium's cultures only as a *reference* to identify which stars belong to which station, then write our own line data from a public-domain catalogue (Hipparcos/Yale BSC positions). | A build script and provenance notes. Keeps everything MIT. |
| **B. Use them as-is, satisfy AGPL** | Ship the AGPL culture files with their licence and source offer. | Forces the *whole page* to be AGPL, or at least the served bundle. Conflicts with the MIT licence you asked for. |
| **C. Ask upstream** | Request permission to relicense the Arabic cultures as CC-BY-SA or similar. | Time, and may be refused. |

**My recommendation is route A.** The astronomical facts (which stars form
الهقعة) are not copyrightable; the particular GeoJSON expression is. Deriving our own
file from a public-domain star catalogue, with the Stellarium culture cited as the
authority for the *identification*, keeps the repository MIT and is standard practice
in astronomy software.

---

## 5. What I would build next, if you approve d3-celestial

| Step | Output | Check |
|---|---|---|
| 1 | Trim `stars.6.json` and `stars.8.json` to what the manāzil need (+ a little context) | file size under ~2 MB |
| 2 | `scripts/build_manazil_culture.py` — joins Stellarium identification to d3-celestial coordinates | every one of the 26 direct stations resolves; the 2 composites and 1 single-star are recorded as such |
| 3 | `data/sky/manazil.json` — our own GeoJSON, MIT | a test asserts all 28 stations have geometry or a documented reason |
| 4 | Wire `culture: "manazil"` into the page | the Moon is drawn inside the correct station |
| 5 | Keep the current SVG wheels as the "reading" view | existing 75 tests still pass |

## 6. What I recommend, in one line

**d3-celestial + route A**, because the sky data already exists, the renderer already
supports swapping in a foreign tradition, and generating our own geometry is what
keeps the MIT licence true.
