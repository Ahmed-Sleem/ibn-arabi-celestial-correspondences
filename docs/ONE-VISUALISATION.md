# ONE VISUALISATION

**The design document for the second build.**
Written 2026-12-11, after the first build was rejected and archived.

> "what i want is only visualization, one visualization for all things, not a
> book to read"

This document is the whole thought: what the instrument is, every register that
has to appear on it, the geometry, the gearing, the interactions, the text
budget, the build order, and the questions I cannot answer alone.

---

## 0. What was wrong with v1

v1 was **correct and unreadable**. It had nine sections stacked vertically:
a "now" card, an hour card, a chart, a position table of 23 rows, two SVG
wheels, an awrād grid, a legend, three full tables, and a caveat block. Every
value was sourced and coloured. None of that was the problem.

The problem was the **shape**: it was a document. You scrolled it. You read it
top to bottom. It asked you to hold nine views in your head and assemble them
yourself.

There is a specific thing in v1 that was **right**, and you named it: **العجلتان**,
the two wheels. A wheel is a shape where all parts are visible at once, and
position on the wheel means something. That is the only part of v1 that was
already an instrument. Everything else was prose with numbers in it.

So the rule for the rebuild:

> **If a thing can be a position on a dial, it must not be a paragraph.**

---

## 1. The one idea: an astrolabe, not a page

The object to build is a **single face**, filling the viewport, that never
scrolls. Everything the tradition knows is a **ring** on that face. Everything
the sky does is **motion of those rings**. Time is the only variable.

This is not a metaphor chosen for looks. The tradition this project is about
*is* a cosmological instrument: Ibn ʿArabī's heaven-ladder is literally a stack
of concentric spheres, each with one planet, one divine Name, one prophet, one
letter, one lunar mansion, one day. Those are **a column of a table that should
be a circle**. We have that table in `data/heavens.json` and it is already
almost a dial:

| heaven | planet | Name | prophet | letter | mansion | day |
|---|---|---|---|---|---|---|
| 1 | القمر | المتين | آدم | الدال | 17 الإكليل | الاثنين |
| 2 | عطارد | المحصي | عيسى | الطاء | 16 الزبانى | الأربعاء |
| 3 | الزهرة | المصور | يوسف | الراء | 15 الغفر | الجمعة |
| 4 | الشمس | النور | إدريس | النون | 14 السماك | الأحد |
| 5 | المريخ | القاهر | هارون | اللام | 13 العوّاء | الثلاثاء |
| 6 | المشتري | العليم | موسى | الضاد | 12 الصرفة | الخميس |
| 7 | زحل | الرب | إبراهيم | الياء | 11 الزبرة | السبت |

Read that table down the "mansion" column: 17, 16, 15, 14, 13, 12, 11. It is a
**descending run of seven mansions**, wrapping at 28. That is a gearing, not a
list. The heavens are *offset from each other by one mansion each*. Somebody
designed this to be drawn.

So: the instrument is a **geocentric face of concentric heavens**, each heaven
ring carrying its planet at that planet's true ecliptic longitude — the ring is
the heaven the tradition assigns, the angle is where the planet actually is
tonight. Above/outside the seven sit the fixed-star sphere with the 28 mansions,
then the Atlas sphere, the Kursi, the ʿArsh. Inside/below sits the sublunary
world, which is the centre and can be pierced.

### Why geocentric

Because it is *his* cosmos and it is also *the observer's* cosmos. You stand on
the Earth. A heliocentric orrery is the modern truth about the solar system, but
it is not a face anyone stands in front of. A geocentric face is what an
astrolabe is, what the mansions are measured in, what the hours belong to, and
what makes "now, here" a single point at the centre.

The modern heliocentric picture is not discarded: it becomes the **inner
mechanism** you can inspect (see §6, "the gearbox"), because a face you can open
is more truthful than one that hides its arithmetic.

---

## 2. The inventory: what "everything" means

Six registers, all of which must be present *on the face* simultaneously.
Counts are from `data/`.

### 2.1 The seven heavens — 7 objects
Each carries: Arabic name (السماء الدنيا … السابعة), planet (ar/en), divine Name,
alternate Name where the text gives one (`divine_name_alt_ar`), prophet, day,
letter, mansion, "spirits" (`spirits_ar`, what inhabits it), and its `special_ar`
characteristic. Sources: Futūḥāt II.390–443.

### 2.2 The 28 lunar mansions — 28 objects
Each carries: number, name (الشرطان … بطن الحوت), letter, divine Name, the created
thing it corresponds to (`created_ar`: العقل، اللوح المحفوظ، الطبيعة، الهباء، الجسم
الكل، الشكل، العرش، الكرسي، الفلك الأطلس، فلك الثوابت، then the seven heavens, then
الأثير، الهواء، الماء، التراب، المعادن، النبات، الحيوان، الملائكة، الجن، الإنسان،
الرتب والمقامات), and its day where one is assigned (only 7 of 28). Source:
ch. 198.

**This register is the spine of the instrument.** 28 mansions, 28 letters, and a
`created_ar` that walks the whole cosmos from Intellect down to Man. Read the
`created_ar` column of the 28 mansions in order and you have the complete
emanation, in one revolution.

### 2.3 The 29 letters — 29 objects
alif is separate (ألف الذات, unmapped to a mansion), then hamza…wāw mapped
1:1 to mansions 1–28. Each letter carries: its "name" (همزة القطع والوصل، هاء
الهوية، عين العيون …), its world (`world_ar`: العظمة، الملكوت، الجبروت الوسط، الملك
والشهادة …), its element (`element_ar`: الماء، النار، الهواء، التراب — often mixed),
and its rank (`rank_ar`: خاصة الخاصة، خاصة، ممتزج …). Source: ch. 2.

### 2.4 The seven days — 7 objects
Day, planet, heaven number, divine Name, attribute, prophet, clime (إقليم 1–7),
letter, mansion, `ruling_principle_ar`, and `sciences_ar` — a list of the sciences
"granted" on that day (8, 3, 6, 8, 4, 2, 3 items). Source: ch. 16 (I.208–209).

### 2.5 The planetary hours — 24 slots, **not** from Ibn ʿArabī
He asserts that each hour has a ruler and that the day follows its first hour,
attributing this to the Babylonians and Egyptians (III.203) — but **he gives no
table**. The 24-hour Chaldean sequence is an addition from traditional
astrology. This distinction must survive into the visual: the hour ring is the
one ring drawn in the "tradition, not the text" colour, always.

### 2.6 The awrād — 9 entries
From مجموعة أحزاب وأوراد الشيخ الأكبر (Kayyālī ed., 365 pp). Three states: text
extracted (3), place known but text not extracted (2), index only (4). None is a
*visual* register in the sense of the others — they belong to hours and days,
not to positions — so they enter as **marks** rather than as a ring (§7).

### 2.7 What is modern, and therefore separate
The 11 bodies with JPL elements (§ 3), the 14 satellites, sizes, masses. These
are true and are **not** Ibn ʿArabī's. They live on the same face — because the
face shows the sky — but every one of them is drawn in the modern colour, and
Uranus, Neptune and Pluto are drawn **outside ring 7 with no correspondence at
all**, because the tradition has seven heavens and these are not in them.

---

## 3. The astronomical inputs

From `data/planets.json` (25 bodies, 432 data checks, 142 mechanics checks in the
archived suite):

- 9 planets + Sun + Moon, JPL/Standish Keplerian elements, epoch J2000.0,
  valid 1800–2050, drift-corrected per century.
- 14 satellites with real orbits, periods, sizes, masses.
- Rotation periods, axial tilts, radii, masses.
- The Moon's ecliptic longitude from the truncated Meeus series (±0.2°, which is
  ~1/60 of a mansion — the series is *better* than the mansion division needs).
- NOAA sunrise/sunset at the observer's latitude, for the unequal hours.
- Sidereal rotation angles for the planets themselves.

What the face needs from this, per frame:
`for each body: ecliptic longitude λ, latitude β, distance, phase, illuminated %`
plus `sunrise, sunset, current unequal hour index, hour ruler` and
`the Moon's mansion index`.

All of it is already computed and tested. The rebuild is **visual**, not
arithmetical.

---

## 4. The geometry: rings from the centre out

Radial map of the face. Radius fractions are of `min(w,h)/2`.

```
                                    ʿArsh  (1.00, the ground beyond)
                              Kursi  (0.97)
                        Atlas sphere (0.94)  ← no planet; "the zodiac sphere"
                  ┌──── 28 mansions (0.82–0.90) ────┐
                 │   + the 29 letters 1:1 on them     │
                 │   + the 7 day-sectors as an arc    │
                 └────────────────────────────────────┘
              ╔═══ heaven 7  زحل / الرب / إبراهيم / الياء  (0.76) ═══╗
           ╔═══ heaven 6  المشتري / العليم / موسى / الضاد  (0.68) ═══╗
        ╔═══ heaven 5  المريخ / القاهر / هارون / اللام      (0.60) ═══╗
     ╔═══ heaven 4  الشمس / النور / إدريس / النون           (0.52) ═══╗
   ╔═══ heaven 3  الزهرة / المصور / يوسف / الراء            (0.44) ═══╗
  ╔═══ heaven 2  عطارد / المحصي / عيسى / الطاء              (0.36) ═══╗
 ╔═══ heaven 1  القمر / المتين / آدم / الدال                (0.28) ═══╗
              ┌── the hour ring: 24 unequal hours (0.18–0.24) ──┐
              │   ← the only ring that changes length seasonally │
              └─────────────────────────────────────────────────┘
                    the sublunary core (0.00–0.16)
                    elements → minerals → plants → animals
                    → angels → jinn → human   (pierceable)
```

### 4.1 What sits on each heaven ring

At its own radius, and at the **true ecliptic longitude** of its planet:

- a **tick** for the planet's current position, moving at the planet's real rate;
- the planet's **name** in Arabic, small, tangential;
- the **divine Name** on the ring's inner edge;
- the **prophet** and **letter** on the ring's outer edge, but *only* when the
  ring is focused or hovered — otherwise these are three marks the eye cannot
  separate, and three undifferentiated labels are the same as none.

The ring is **static**; the body moves along it. The ring is the heaven, which
does not move; the body is the planet, which does.

**Exception — this is the key to the whole design.** The mansion assigned to each
heaven (17, 16, 15, 14, 13, 12, 11) is a *fixed* position on the mansion ring.
Draw a faint radial spoke from each heaven ring to its mansion. The spokes are
what make the seven-heavens table legible as gearing: seven radii, each landing
one mansion apart, spiralling inward. Those spokes are **gold** — they are text,
not computation. The planet's own position is **cyan** — it is computation. The
face shows, at every instant, the difference between what is written and where
the body actually is. That gap is the most interesting thing the instrument can
tell you, and it should be visible without reading a word.

### 4.2 The mansion ring

28 sectors of 12.857°. Each holds its number (optionally), its letter, and its
divine Name. The Moon's current mansion is **lit**; the others are at low
contrast so the ring reads as a continuous belt with one bright cell. A second,
smaller marker shows the Moon's exact longitude, slightly ahead or behind the
lit sector's edge — so you can see how close it is to crossing.

The `created_ar` of the lit mansion is the **one piece of prose the face is
allowed to show at rest** (see §8, text budget): a single phrase in the hub,
because it is the cosmological content of the moment and it is short.

### 4.3 The day arc

The seven days do not belong on a full circle; the week is 7 of something, and
the natural shape is a **fan of seven sectors** occupying a fixed arc (say 90°)
at the top of the face, rotating once per week so the current day sits at the
apex. Each sector carries: day name, planet, letter. The current day's sector is
lit, and its `sciences_ar` — the sciences granted that day — appear in the hub
when the day sector is focused.

### 4.4 The hour ring

24 unequal sectors. Two halves: the day's 12 (from sunrise to sunset of the
current date) and the night's 12. Because the length of day changes with the
season, **the sectors change width as you scrub through the year** — the only
part of the instrument that visibly reshapes. Each sector carries its ruling
planet's name; the current hour is lit; the ruler is named in the hub.

This ring is the honest one to be careful about: it is drawn in
`--custom` (tradition, not text) and never in gold. It is also the ring that
makes it a clock, which is why the design wants it prominent even though its
provenance is weakest.

### 4.5 The core

Centre to 0.16: the Earth as a point, and around it the sublunary layers of
`cosmology_layers` 6–16 (Aether, Fire, Air, Water, Earth, Minerals, Plants,
Animals, Angels, Jinn, Human). At rest this is a **small dense glyph** — a bead
of nested rings, at most 40 px across. Focus it (click / zoom) and the face
**expands the core to fill the face while the heavens dim**: a nested view of the
same instrument, not a new page. Piercing is a lens, not a navigation.

### 4.6 The veil

Outside 0.90: ʿArsh and Kursi drawn as two very faint rings with no labels at
rest, and beyond them the ground of the whole disc — a dark field. Not decoration:
`cosmology_layers` 1–3 are real content (العرش، الكرسي، الفلك الأطلس) and they are
the upper bound of the cosmos. They are the *least* interactive part of the face
and that is correct: they are the limit, not a district.

---

## 5. The gearing: what moves, and at what rate

The whole thing must behave like clockwork, which means: **every moving thing
has one rate, and the ratios are inspectable.**

| element | rate | period | driven by |
|---|---|---|---|
| Moon on heaven 1 | 13.176°/day | 27.32 d | Meeus series |
| Mercury on heaven 2 | 0.9856°/day (geo) | ~116 d synodic | Kepler, Standish |
| Venus on heaven 3 | " | ~584 d synodic | " |
| Sun on heaven 4 | 0.9856°/day | 365.26 d | " |
| Mars on heaven 5 | " | ~780 d synodic | " |
| Jupiter on heaven 6 | " | ~399 d synodic | " |
| Saturn on heaven 7 | " | ~378 d synodic | " |
| mansion ring | static | — | — |
| mansion **lit cell** | follows the Moon | 27.32 d | computed |
| hour ring | 1 revolution per solar day | 24 h | sunrise/sunset |
| day arc | 1 revolution per week | 7 d | calendar |
| world declination | 1 revolution per sidereal day | 23h56m | optional |

Note what this table means: on the face, **Saturn barely moves and the Moon
races**, which is exactly the tradition's own argument for why Adam (the Moon's
prophet) suits "the speed of passing thoughts". The instrument's first
demonstration, before any label is read, is that the lowest heaven is the
fastest and the highest is the slowest — the emanation order is a speed order.

**Time control** is therefore the primary interaction. A single drag anywhere on
the face moves time. A wheel/scroll changes the *scale* of time (real-time →
1 min/s → 1 h/s → 1 d/s → 1 mo/s → 1 y/s). A double-click returns to now. The
current rate is shown once, small, in a fixed corner.

---

## 6. The gearbox: seeing the mechanism

Because the face is geocentric while the physics is heliocentric, the two can
disagree in a way that looks like an error and is not. So the face can be
**opened**: a single toggle replaces the heaven rings with the true heliocentric
orbits, same bodies, same instant, same colours, and a visible marker showing
which picture you are in. Three bodies (Uranus, Neptune, Pluto) can only appear
in this view — they have no heaven — and that is the honest place for them: in
the mechanism, not on the face.

This is optional (off by default) and it is also the answer to "how do we show
the modern astronomy without pretending it is his".

---

## 7. The awrād, without text

The awrād cannot be a ring: they have no angular position. They attach to
**times and days** — a wird for the night, a wird for a day, a ḥizb not tied to
either. So they enter as **marks in the margin of the hour ring**:

- a small gold tick on any hour or day that has an associated wird or ḥizb;
- three shades of the tick for the three states (extracted / place known /
  index only), matching the existing three-state convention;
- hovering a tick names the wird and its basis of attribution — one phrase, in
  the hub, never a panel.

Nothing is claimed that is not in `data/awrad.json`. The face never presents an
index entry as a text.

---

## 8. Text budget: the discipline that keeps it from becoming a book

v1 failed because text was unbounded and stacked. So the budget is a hard rule,
testable in the build:

1. **At rest, at most one sentence of running prose** on the whole face. It is
   the `created_ar` of the lit mansion, in the hub. Everything else at rest is
   names, numbers, and marks.
2. **One hub**, fixed position (bottom-left or centre, decided by the wireframe),
   never more than ~60 words.
3. **Nothing scrolls.** The page is `overflow: hidden` at every breakpoint.
4. **Nothing requires a click to be understood at all.** The face at rest must
   answer: what day, what hour, which mansion, which heavens are lit, where the
   planets are. Clicks *deepen*, never *reveal basics*.
5. **No tables.** The 7-day table, the 28-mansion table and the 29-letter table
   from v1 are gone as tables. Their content is on the rings; their full text is
   available only through focus.

---

## 9. The interaction inventory

Deliberately small. Each one has to earn its place.

| gesture | effect |
|---|---|
| drag anywhere | move time (the only global control) |
| scroll / pinch | scale of time, not of the picture |
| double-click | back to now |
| hover a ring segment | hub shows that segment's full record, sourced |
| click a heaven ring | focus: that heaven's Name/prophet/letter/spirits at larger scale, other rings dim |
| click the core | pierce: sublunary layers fill the face |
| click a body | focus that planet; card shows true vs. written correspondence |
| toggle `mechanism` | geocentric heavens ↔ heliocentric orbits |
| language toggle | AR/EN, RTL/LTR, ring labels re-laid |

No menus. No tabs. No nav bar. Two toggles and a hub.

---

## 10. Colour and marks, carried over

The six provenance kinds survive, because they were the best thing about v1 and
they cost nothing:

| kind | colour | where it lives on the face |
|---|---|---|
| from the text | gold | heaven spokes, mansion names, divine Names, day arc |
| computed | cyan | planet positions, the hour ring's current cell, the Moon's longitude |
| tradition, not text | purple | the hour ring as a whole |
| our choice | orange | any link we made (e.g. a wird on an hour) |
| absent | grey | Uranus/Neptune/Pluto on the face (they exist only in the mechanism) |
| modern astronomy | blue | sizes, masses, phase — and the mechanism view |

The legend cannot be a panel (that is a book). Instead each colour appears **as
a mark on the ring it governs**, and the whole legend is available on a single
press of `?`, as an overlay that the keyboard dismisses. The face never explains
itself in place.

---

## 11. Technical shape

- **One file**, no framework, no build step, no network requests — the v1
  deployment property, kept. It deploys to GitHub Pages as `app/index.html`.
- Canvas 2D for the rings (crisp, cheap, full control of arcs and text), with
  SVG only if a piece needs per-element events; hit-testing done by
  polar coordinates (angle → sector, radius → ring), which is exact and cheap.
- Device-pixel-ratio aware; redraw on `requestAnimationFrame` only when the
  instant changes or a focus changes — not continuously when paused.
- Data inlined at build (`scripts/build_app.py`, retargeted from v1's
  `build_site.py`), so the page works from `file://` and offline.
- No `localStorage` requirements; the language and focus are session state.
- Mobile: the face scales; below ~480 px the hub becomes a bottom strip and the
  hour ring is hidden (it is the least legible at small size and the least
  textual). Declared in the build, not discovered in the demo.

---

## 12. What is lifted from v1, and what is not

**Lifted verbatim** (already tested):
- the unequal-hour computation, the NOAA sunrise/sunset, the mansion division,
  the Meeus moon — `archive/v1-book-site/astro.test.mjs`, 49 checks;
- Kepler's equation, the orbital-plane correction, the epoch, the satellites —
  `archive/v1-book-site/sim.test.mjs`, 142 checks;
- the six-kind provenance vocabulary and the `an()`/`tag()` idea;
- the payload-inlining build step.

**Archived, not lifted:**
- the nine-section page structure, the tables, the position table, the awrād
  grid, the legend panel, the caveat block, the two SVG wheels as *separate*
  components (their geometry is absorbed into the rings).

**Deleted outright:** nothing. `data/` is untouched.

---

## 13. Build order

Each milestone is deployable and verifiable. Nothing is "finished later".

| # | milestone | what exists at the end | how it is checked |
|---|---|---|---|
| **M1** | *the face* | rings drawn to true geometry, static, correct counts and radii, AR/EN, no motion | a render test asserting 7 heaven rings, 28 sectors, 24 hour sectors, 7 day sectors, and that every sector is within 0.5 px of its computed angle |
| **M2** | *the gearing* | time scrub, true positions on the rings, the hour ring reshaping with the season, the mansion lit by the Moon | the 49+142 lifted checks **plus** a test that dragging 30 days advances the Moon's mansion by 1 and not 2 |
| **M3** | *dwelling* | hub, hover, focus, per-ring records, sourced | a test that every hoverable element resolves to a record with a `kind` and a `source` |
| **M4** | *the core and the veil* | pierce to sublunary layers; ʿArsh/Kursi/Atlas at the rim; the 16 layers complete | a test that the 16 layers of `cosmology_layers` are each reachable |
| **M5** | *the awrād* | ticks on hours and days, three states, basis on hover | a test that the tick count equals the marked entries in `awrad.json` |
| **M6** | *the gearbox and the polish* | mechanism toggle, performance pass, mobile pass, print-a-moment | frame budget < 8 ms at 1440 px; a test that the mechanism view places the same bodies at the same instant |

---

## 14. How we will know it worked

Not "it looks nice". These are the acceptance criteria:

1. At rest, a person who has read nothing can point at the face and say: *this
   is today, this hour, this mansion, these are the heavens, those are the
   planets* — **without scrolling or clicking**.
2. The seven heavens' mansion spokes are visible as a staggered ladder, and the
   distance between a spoke and its planet's actual marker is readable.
3. The hour ring visibly changes shape between June and December.
4. No view on the site requires scrolling at any width ≥ 360 px.
5. Every coloured mark still resolves to a kind and a source on hover — the v1
   property, preserved on a face instead of in a document.
6. The words visible at rest, counted, stay under ~120 (names and numbers
   included). v1 had thousands.

---

## 15. Questions I cannot answer alone

These change the build materially. My recommendation is given; say if you
disagree and I will redo the geometry, not patch it.

**Q1 — The face's primary frame: geocentric heavens (recommended) or
heliocentric orrery?**
Geocentric puts you at the centre, matches the mansions, the hours and the seven
heavens, and is what an astrolabe is. Heliocentric is the modern truth and shows
the system as a system. I propose **geocentric by default, heliocentric behind a
single toggle** (§6). If you want the orrery as the main face, the heavens become
a secondary view and the whole document's spine changes.

**Q2 — How far out do we go?** Does the face include the ʿArsh, the Kursi and the
Atlas sphere as faint outer rings (recommended, they are in `heavens.json` and
they bound the cosmos), or stop at the seven heavens plus the mansions?

**Q3 — The sublunary core.** Should the centre be a small dense bead of the 16
layers that you **pierce** (recommended), or should the elemental and generated
worlds be left out of the instrument entirely and stay in the research docs?

**Q4 — The awrād.** As marks on the hour ring and day arc (recommended), or not
on the face at all?

**Q5 — The three modern planets.** Uranus, Neptune and Pluto exist only in the
mechanism view, with no correspondence (recommended), or should they be allowed
on the face as grey "no heaven" markers so that the incompleteness is itself
visible? Note this is the one place where *showing an absence* might be more
truthful than hiding it.

**Q6 — Arabic-only or bilingual from the first commit?** Bilingual doubles the
label engineering (RTL tangents, collision rules, two name sets). It is required
eventually. Bring it in at M1 or at M5?

---

## 16. The one thing to keep in view

The tradition's own claim is that the cosmos is a **book** — and that the
*qurʾān* of the cosmos is read by *looking*, not by reading. A page of prose
about correspondences is a betrayal of that claim.

A wheel where the Moon's mansion is lit, and seven spokes land one mansion apart,
and the hour changes width with the season — that is closer to what the Shaykh
was describing than anything we could write.

---

## 17. M1 — what was built, and what it proved

Built 2026-12-11. `app/index.html`, one file, no framework, no network requests.
`scripts/build_app.py` inlines `data/`; `tests/face.test.mjs` records the canvas
calls and recovers the geometry from them.

**Acceptance, met:** 56 checks, of which the load-bearing ones are

- seven heaven rings, each a full circle at its own radius, in descending order;
- 28 belt sectors, each **exactly** 2π/28 rad (worst error 1e-9);
- 24 hour sectors at 15° in this milestone's even split;
- **exactly one** belt cell lit, and that cell is the one containing the Moon's
  true longitude — asserted by recovering the lit arc's angles and testing
  containment, not by trusting the code that chose it;
- the seven heavens' mansions are 11–17 with no gap, which is the gearing the
  whole design rests on;
- all 28 mansion names, all 28 letters, all 7 heaven names, all 7 divine Names,
  all 7 planet names, and all 7 Chaldean rulers are actually drawn;
- `overflow:hidden` on `html` and `body` — the page cannot scroll.

**What M1 does not do** (next, not deferred):

- no motion: the instant is fixed and the rate readout is blank. M2 starts the
  clock and makes the hour ring reshape with the season;
- the hour ring is an even 24-way split because the observer's latitude is not
  yet a control. It is drawn in the "tradition" colour until then;
- no hub records beyond the lit mansion; hover, focus and the sublunary lens are
  M3 and M4;
- the awrād ticks are M5;
- the mechanism toggle is M6.

**One thing M1 changed in the design.** §4.5 said the core would be a bead and
the hub would carry the lit mansion's `created_ar`. Both are in, but the bead
turned out to be the natural home of the *Earth* mark — the point you stand on
and the centre of the instrument — so the core now reads as a body, not an
ornament. That was not planned; it is better.


---

## 18. M2 — the camera: a face you stand in front of

M1 shipped a correct face. It was also, in the user's words, *something they could
not see* — and this section records the four things that were actually wrong, the
one thing that was wronger than any of them, and the camera that came out of
fixing it.

### 18.1 The band was drawn inside-out

The mansion belt was built as *inner arc forward, outer arc backward*. Canvas
takes the long way round when the second arc runs the wrong direction, so each
28th of the wheel was painted as a 343° wedge with a notch — the whole face was a
near-black disc with a star of hairlines over it. The fix is not a sign flip: it
is one primitive (`bandSky`) that cuts a sky sector at the top of the frame, draws
it out along the outer arc the short way and back along the inner arc the way it
came, with `anticlockwise`. Everything drawn as a sector now goes through it. A
still frame is checked for it: **no band may sweep more than 40°.**

### 18.2 The camera

The face now has three controls and no panels.

| gesture | effect |
|---|---|
| horizontal drag | time moves, 1 px = 1 hour |
| vertical drag | the sky turns; follow switches off |
| pinch / Ctrl-wheel | magnification: whole face, present sector, close |
| double-click | back to now, back to whole |

`zoom` and `rot` are two scalars applied inside `pt()` and `arc()`, so nothing can
escape them — that is enforced: at every zoom *every wheel is centred on one
camera origin*.

**Magnification is about the present, not the centre.** Scaling about the face's
centre magnifies the core — the one part of the dial that says nothing — and
throws the mansion belt off the frame. The camera therefore has a focus at the
belt's own outer edge (`FOCUS_F = 0.90`) and scales about it. At 2.6× the present
mansion fills the top of the frame and the rest of the sky has fallen away.

**The sky turns; the clock does not.** `follow` eases `rot` to `90 − (mansion's
mid-angle)`, so the present always arrives at the top and stays there while time
runs. The hour ring and the day/night arc are drawn on the fixed inner dial
(`ptF`, `bandFixed`), because a clock face that spun would be useless. So the face
reads outward as: **now at the top → the mansion we are in → the hours → the
planets at their true places.**

### 18.3 The hours had to become actually unequal

M2 first shipped an equal 24-sector clock with the seasonality pushed out into a
separate arc beside it — honest, and a failure of nerve: the design's own claim is
that the hours are unequal. The ring is now built from the true sunrise and
sunset: twelve day sectors at `360·(day/(day+night))/12` and twelve night sectors
at the night's share. In Cairo in December that is **10.26 h of day against
13.75 h of night, so the day sectors are 0.75× the night ones**; in June it
reverses. Tested against the sunrise and sunset times the test computes for
itself, not against the drawing's own arithmetic.

### 18.4 Labels: placed, not stacked

Two planets often stand in the same quarter of the sky. A label is anchored to its
planet and may step along the arc (6° to 24°) to find room; if the quarter is
full it **keeps its mark and gives up its words**, because the key says what a
mark is and a word printed over a word is not a word. Close up, a heaven is named
only when it is near the top; the belt names its neighbours and lets the rest be
cells; and nothing is printed outside the frame.

The test harness had been blind to all of this: its canvas recorder ignored
`translate`/`rotate`, so every label's recorded position was `(0, 0)`. It now
keeps the affine matrix, which is what makes "is this off-frame?" and "do these
collide?" answerable at all. **That bug had been hiding since M1.**

### 18.5 Looking at it

There is no browser in the sandbox. `scripts/render_face.mjs` renders the real
canvas through `@napi-rs/canvas` at any size, zoom and instant, and that is how
the inside-out belt, the collided labels and the swallowed hour ring were found.
Any change to the face should be rendered before it is believed.

### 18.6 Milestone state

| | |
|---|---|
| M1 the face | shipped |
| **M2 the gearing** | **shipped**: the camera, the unequal hours, the clock |
| M3 dwelling | next: hover and focus records, the 16 layers as a lens |
| M4 core and veil | |
| M5 awrād | |
| M6 gearbox and polish | |
