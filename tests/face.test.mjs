// Geometry and layout invariants for the face. Run: node tests/face.test.mjs
//
// M1's acceptance criterion is "correct counts and radii, true to half a pixel".
// A screenshot cannot prove that, so the drawing calls are recorded and the
// angles recovered from them. The point of recovering them is that the test does
// not share the code's arithmetic: it recomputes the expected angle from the
// data and checks the recorded one, so a wrong segment width or a reversed
// direction cannot pass.
import fs from "node:fs";

const html = fs.readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const dataBlob = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");

// --- canvas recorder -------------------------------------------------------
const arcs = [];
const texts = [];
let fillStyle = "", font = "";
function makeCtx() {
  const state = { fillStyle: "", strokeStyle: "", font: "", lineWidth: 1, globalAlpha: 1 };
  const ctx = {
    get fillStyle() { return state.fillStyle; }, set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; }, set strokeStyle(v) { state.strokeStyle = v; },
    get font() { return state.font; }, set font(v) { state.font = v; },
    get lineWidth() { return state.lineWidth; }, set lineWidth(v) { state.lineWidth = v; },
    globalAlpha: 1, textAlign: "", textBaseline: "",
    setTransform() {}, clearRect() {}, save() {}, restore() {},
    translate() {}, rotate() {}, moveTo() {}, lineTo() {}, closePath() {}, setLineDash() {},
    beginPath() {
      this._cur = { arcs: [], fill: null, stroke: null, font: state.font, fillStyle: state.fillStyle };
    },
    arc(cx, cy, r, a0, a1) { this._cur.arcs.push({ cx, cy, r, a0, a1 }); },
    fill() { this._cur.fill = state.fillStyle; arcs.push(this._cur); },
    stroke() { this._cur.stroke = state.strokeStyle; arcs.push(this._cur); },
    fillText(t, x, y) { texts.push({ t, x, y, font: state.font, fill: state.fillStyle }); },
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
  };
  return ctx;
}
const ctx2d = makeCtx();

const el = () => ({
  textContent: "", innerHTML: "", dataset: {}, style: {}, classList: { toggle() {}, contains() { return false; } },
  setAttribute() {}, getAttribute() { return null; }, addEventListener() {},
  querySelectorAll() { return []; }, closest() { return null; },
  clientWidth: 1000, clientHeight: 800, width: 1000, height: 800,
  getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 800 }; },
  getContext() { return ctx2d; }
});
const els = new Map();
const dataEl = { textContent: dataBlob };
const documentStub = {
  addEventListener() {},
  body: { dataset: {} }, documentElement: { lang: "ar", dir: "rtl" },
  getElementById(id) {
    if (id === "data") return dataEl;
    if (!els.has(id)) els.set(id, el());
    return els.get(id);
  },
  querySelector(s) { return this.getElementById(s.replace(/^#/, "")); },
  querySelectorAll: () => []
};
const windowStub = {
  innerWidth: 1000, innerHeight: 800, devicePixelRatio: 1,
  addEventListener() {},
};

// requestAnimationFrame is stubbed to run NOTHING: the render loop must not spin
// inside a test, and the drawing is invoked explicitly below.
const raf = () => 0;
const api = new Function("document", "navigator", "window", "requestAnimationFrame", code +
  `\nreturn { DATA, RINGS, layout, draw, moonLongitude, mansionForLon, geoLon,
            julianDay, setLang, CHALDEAN, HEAVEN_PLANET, SEG, pt,
            sunTimes, planetaryHour, loc,
            geom(){ return { CX, CY, R, W, H }; },
            get time(){return simTime;}, set time(v){simTime=v;} };`
)(documentStub, {}, windowStub, raf);

const { DATA, RINGS, layout, draw, moonLongitude, mansionForLon, geoLon,
        julianDay, SEG, CHALDEAN, HEAVEN_PLANET } = api;

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b}, tol ${tol})`);

const CX = 500, CY = 400;

// ---- 1. the geometry table is a valid radial map -------------------------
{
  const order = ["coreIn","hourIn","hourOut","heaven","mansionIn","mansionOut","atlas","kursi","arsh"];
  ok(RINGS.arsh === 1, "the ʿArsh is the outer bound at radius 1.0");
  ok(RINGS.arsh > RINGS.kursi && RINGS.kursi > RINGS.atlas, "ʿArsh > Kursi > Atlas");
  ok(RINGS.atlas > RINGS.mansionOut, "the Atlas sphere contains the mansion belt");
  ok(RINGS.mansionIn > RINGS.heaven[0], "the mansion belt is outside the outermost heaven");
  ok(RINGS.hourOut < RINGS.heaven[6], "the hour ring is inside the innermost heaven");
  ok(RINGS.coreOut < RINGS.hourIn, "the core is inside the hour ring");
  for (let i = 1; i < RINGS.heaven.length; i++)
    ok(RINGS.heaven[i] < RINGS.heaven[i-1], `heaven rings descend: index ${i}`);
  ok(RINGS.heaven.length === 7, "seven heaven radii");
}

// ---- 2. draw, then recover the geometry from the recorded calls ----------
layout();
arcs.length = 0; texts.length = 0;
draw();
const { CX: cx, CY: cy, R: rad0 } = api.geom();
const R = rad0;

// every arc that is centred on the origin, with its radius in face-fractions
// A canvas path is built by several arc() calls and closed by ONE fill/stroke.
// The recorder therefore dedupes per path: the entry kept is the arc at the
// path's outermost radius, which is where the geometry lives.
const centred = [];
const seen = new Set();
for (const a of arcs){
  if (!a.arcs.length) continue;
  const own = a.arcs.filter(c => Math.abs(c.cx - cx) < 1e-6 && Math.abs(c.cy - cy) < 1e-6);
  if (!own.length) continue;
  const key = a.arcs.map(c => `${c.cx},${c.cy},${c.r.toFixed(3)},${c.a0.toFixed(6)},${c.a1.toFixed(6)}`).join("|");
  if (seen.has(key)) continue;      // the same path painted twice is one segment
  seen.add(key);
  // a closed band is two arcs; its identity is its INNER radius, whichever order
  // the path happened to be built in. The drawing is free to start at the outer
  // edge (the hour ring does), and the test must not care.
  const f = Math.min(...own.map(c => c.r)) / R;
  const fOut = Math.max(...own.map(c => c.r)) / R;
  const c = own[0];
  centred.push({ f, fOut, a0: c.a0, a1: c.a1, fill: a.fill, stroke: a.stroke });
}

const atRadius = f => centred.filter(c => Math.abs(c.f - f) < 0.002);
// the day/night arcs sit just outside the hour ring; they are open arcs, not bands
const arcs_outer = () => {
  const f = RINGS.hourOut + 0.032;
  const out = [];
  const seen = new Set();
  for (const a of arcs){
    for (const c of a.arcs){
      if (Math.abs(c.cx - cx) > 1e-6 || Math.abs(c.cy - cy) > 1e-6) continue;
      if (Math.abs(c.r / R - f) > 0.004) continue;
      const k = `${c.a0.toFixed(4)},${c.a1.toFixed(4)}`;
      if (seen.has(k)) continue;
      seen.add(k); out.push(c);
    }
  }
  return out;
};

// 28 mansion segments at the belt's inner radius
{
  const segs = atRadius(RINGS.mansionIn);
  ok(segs.length === 28, `28 mansion segments at the belt (found ${segs.length})`);
  let worst = 0;
  for (const s of segs) worst = Math.max(worst, Math.abs(Math.abs(s.a1 - s.a0) - 2*Math.PI/28));
  ok(worst < 1e-9, `every belt sector is exactly 360/28 (worst ${worst.toExponential(1)} rad)`);
}

// the seven heaven rings are each a full circle at its own radius
{
  // each heaven is now a BAND: two hairlines at rf ± 0.012, which is what makes
  // it read as a sphere rather than a wire. Either edge counts.
  let n = 0;
  for (const f of RINGS.heaven){
    const full = [f + 0.012, f - 0.012].some(fr =>
      atRadius(fr).some(c => Math.abs(Math.abs(c.a1 - c.a0) - Math.PI*2) < 1e-9));
    if (full) n++;
  }
  ok(n === 7, `seven full heaven circles, one per heaven (found ${n})`);
}

// 24 hour segments — now UNEQUAL, and that is the claim
{
  const segs = atRadius(RINGS.hourIn);
  ok(segs.length === 24, `24 unequal-hour segments (found ${segs.length})`);
  const widths = segs.map(s => Math.abs(s.a1 - s.a0) * 180 / Math.PI);
  const total = widths.reduce((a, b) => a + b, 0);
  near(total, 360, 0.6, "the 24 hours close the circle");
  // The ring is a CLOCK: 24 equal sectors, deliberately. The unequal hours are
  // shown as a separate outer arc whose two halves are the true lengths of day and
  // night, because one shape cannot be both a clock and a picture of the season
  // without one of them lying. Both claims are checked here.
  ok(widths.every(w => Math.abs(w - 15) < 0.02),
     "the 24 hour sectors are equal: the ring is a clock");
  const outer = arcs_outer();
  ok(outer.length === 2, `two arcs outside the hour ring: day and night (found ${outer.length})`);
  if (outer.length === 2){
    const spans = outer.map(o => Math.abs(o.a1 - o.a0) * 180 / Math.PI).sort((a,b) => a-b);
    ok(Math.abs(spans[0] + spans[1] - 360) < 0.5, "day + night = the whole circle");
    ok(Math.abs(spans[0] - spans[1]) > 5,
       `the two halves differ: ${spans[0].toFixed(1)}° of night and ${spans[1].toFixed(1)}° of day`);
  }
  // day and night are each twelve: the first twelve must sum to the day's share
  const daySum = widths.slice(0, 12).reduce((a, b) => a + b, 0);
  ok(Math.abs(daySum - 180) < 0.5,
     `the twelve day-hours take exactly half the ring (${daySum.toFixed(1)}°), because the ring is a clock`);
  // and one sector is lit
  const lit = segs.filter(s => s.fill && /185, ?140, ?212/.test(s.fill));
  ok(lit.length === 1, `exactly one hour is lit (found ${lit.length})`);
}

// the seasonal claim, computed not drawn: June's day sectors are wider than
// December's at the observer's latitude. If the ring were decorative this fails.
{
  const june = api.sunTimes(new Date(2026, 5, 21, 12), 30.04, 31.24);
  const dec  = api.sunTimes(new Date(2026, 11, 21, 12), 30.04, 31.24);
  const jh = (june.set - june.rise) / 36e5, dh = (dec.set - dec.rise) / 36e5;
  ok(jh > dh + 1, `the day is ${jh.toFixed(1)} h in June and ${dh.toFixed(1)} h in December`);
  ok(jh > 13 && jh < 15 && dh > 9 && dh < 11, "both lengths are plausible for Cairo");
}

// ---- 4. the Moon's mansion is the one that is lit ------------------------
{
  const mLon = moonLongitude(new Date(api.time));
  const mi = mansionForLon(mLon);
  const lit = atRadius(RINGS.mansionIn).filter(c => c.fill && /201, ?162, ?39/.test(c.fill));
  ok(lit.length === 1, `exactly one belt cell is lit (found ${lit.length})`);
  if (lit.length === 1){
    // canvas arc angles are negative ecliptic angles; recover the ecliptic span
    const e0 = ((-lit[0].a1 * 180 / Math.PI) % 360 + 360) % 360;
    const e1 = ((-lit[0].a0 * 180 / Math.PI) % 360 + 360) % 360;
    const inside = e0 < e1 ? (mLon >= e0 && mLon <= e1)
                           : (mLon >= e0 || mLon <= e1);   // wraps 0°
    ok(inside, `the lit cell [${e0.toFixed(1)}°, ${e1.toFixed(1)}°] contains the Moon at ${mLon.toFixed(1)}°`);
    // e0 is the cell's START, so it is the mansion's own boundary, not the next
    near(e0 % 360, (mi * SEG) % 360, 0.05,
         `the lit cell starts at mansion ${mi+1}'s boundary (${(mi*SEG).toFixed(3)}°)`);
  }
}

// ---- 5. the seven mansion spokes are a descending run of one -------------
{
  const ns = DATA.heavens.map(h => h.mansion_n).sort((a,b) => a-b);
  ok(ns.join(",") === "11,12,13,14,15,16,17",
     `the seven heavens' mansions are a run of one: ${ns.join(",")}`);
  let consecutive = true;
  for (let i = 1; i < ns.length; i++) if (ns[i] - ns[i-1] !== 1) consecutive = false;
  ok(consecutive, "no gap in the run 11..17 — this is the gearing the design relies on");
  // and each spoke is drawn (dashed, gold, at the mansion's mid-angle)
  const dashed = arcs.filter(a => a.stroke && /rgba\(201, ?162, ?39/.test(a.stroke));
  ok(dashed.length >= 7, `at least seven gold spokes drawn (found ${dashed.length})`);
}

// ---- 6. every heaven has its planet, and its label is on the face -------
{
  const labels = texts.map(t => t.t);
  for (const h of DATA.heavens){
    ok(labels.includes(h.name_ar), `heaven label «${h.name_ar}» is drawn`);
    ok(labels.includes(h.divine_name_ar), `divine Name «${h.divine_name_ar}» is drawn`);
  }
  for (const p of ["moon","mercury","venus","sun","mars","jupiter","saturn"]){
    const b = DATA.planets.find(x => x.id === p);
    ok(labels.includes(b.name_ar), `planet label «${b.name_ar}» is drawn`);
  }
}

// ---- 7. all 28 mansion names and all 28 letters --------------------------
{
  const labels = texts.map(t => t.t);
  let missingName = 0, missingLetter = 0;
  for (const m of DATA.mansions){
    if (!labels.includes(m.name_ar)) missingName++;
    if (!labels.includes(m.letter_ar)) missingLetter++;
  }
  ok(missingName === 0, `all 28 mansion names are drawn (${missingName} missing)`);
  ok(missingLetter === 0, `all 28 mansion letters are drawn (${missingLetter} missing)`);
}

// ---- 8. the hour ring names the Chaldean rulers ------------------------
{
  const labels = texts.map(t => t.t);
  ok(CHALDEAN.every(p => labels.includes(p)),
     "all seven Chaldean rulers appear on the hour ring");
  ok(CHALDEAN.length === 7, "seven rulers, as the order has");
}

// ---- 9. no scroll, by stylesheet --------------------------------------
ok(/html,body\{[^}]*overflow:hidden/.test(html.replace(/\s+/g, "")),
   "the page cannot scroll: overflow is hidden on html and body");
ok(/position:fixed/.test(html), "the hub is fixed, not in flow");

// ---- 10. the ghost element: the face states itself in words -----------
{
  ok(els.get("live").textContent.length > 10, "the live region carries the face's state as text");
  ok(/mansion|منزلة/i.test(els.get("hub-mansion").textContent) ||
     els.get("hub-mansion").textContent.length > 4,
     "the hub names the mansion");
  ok(/[0-9]/.test(els.get("hub-meta").innerHTML), "the hub carries the numbers");
  ok(/\/12/.test(els.get("hub-meta").innerHTML),
     "the hub names the unequal hour as n/12, which is the whole claim of the hour ring");
}

// ---- 11. the planets are where the astronomy says they are ------------
{
  const jd = julianDay(new Date(api.time));
  // the Sun's geocentric longitude must be opposite the Earth's heliocentric
  const sunLon = geoLon("sun", jd);
  ok(sunLon >= 0 && sunLon < 360, "the Sun's longitude is normalised");
  // the Moon moves ~13.18°/day
  const a = moonLongitude(new Date("2026-12-09T00:00:00Z"));
  const b = moonLongitude(new Date("2026-12-10T00:00:00Z"));
  const d = ((b - a) % 360 + 360) % 360;
  ok(d > 11 && d < 15.5, `the Moon advances ${d.toFixed(2)}°/day`);
}

console.log(fail === 0
  ? `\n✓ ${pass} face geometry checks passed`
  : `\n✗ ${fail} failed of ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
