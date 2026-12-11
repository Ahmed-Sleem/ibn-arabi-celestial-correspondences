# archive

Frozen, superseded work. Nothing here is built, tested or deployed; it is kept
because the *arithmetic* in it is still correct and will be lifted into the new
single visualisation.

## v1-book-site — the page that read like a book

The first full application: a scrolling document in nine sections, with every
value annotated by source and colour. It worked, it was verified, and it was
deployed. It was rejected on 2026-12-11 for a design reason, not a correctness
one:

> "what I want is only visualization, one visualization for all things, not a
> book to read."

What is worth keeping from it, and where it goes:

| file | what it holds | fate |
|---|---|---|
| `site/index.html` | the whole application: the chart, the wheels, the panels, the six-colour annotation system | the **wheels** and the **annotation idea** survive; the page structure does not |
| `astro.test.mjs` | 49 checks: unequal hours, NOAA sunrise/sunset, the 28-mansion division, the Meeus moon | **lift verbatim** into the new app's test suite |
| `sim.test.mjs` | 142 checks: Kepler's equation, inclination as a plane tilt, epoch, satellites, resonances | **lift verbatim** |
| `page.test.mjs` | 52 checks: does the page run, are the numbers sane, is every value annotated | rewrite against the new DOM |
| `build_site.py` | inlines `data/` into the page so it works offline from `file://` | **keep the idea**, retarget |

The data in `data/` was never part of this and is untouched: it remains the
source of truth for the new build.
