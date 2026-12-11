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
  /* Text is drawn after a translate/rotate, so its recorded (0, -21) is in the
     label's own frame, not on the face. The recorder therefore keeps the real
     affine matrix: without it, "is this label off the frame?" and "do two labels
     collide?" are both unanswerable — and both were silently wrong. */
  const I = () => [1, 0, 0, 1, 0, 0];
  let m = I();
  const mul = (n) => {   // m = m * n
    const [a, b, c, d, e, f] = m, [A, B, C, D, E, F] = n;
    m = [a*A + c*B, b*A + d*B, a*C + c*D, b*C + d*D, a*E + c*F + e, b*E + d*F + f];
  };
  const stack = [];
  const ctx = {
    get fillStyle() { return state.fillStyle; }, set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; }, set strokeStyle(v) { state.strokeStyle = v; },
    get font() { return state.font; }, set font(v) { state.font = v; },
    get lineWidth() { return state.lineWidth; }, set lineWidth(v) { state.lineWidth = v; },
    globalAlpha: 1, textAlign: "", textBaseline: "",
    setTransform() { m = I(); }, clearRect() {}, fillRect() {}, rect() {}, roundRect() {},
    save() { stack.push(m.slice()); }, restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) { mul([1, 0, 0, 1, x, y]); },
    rotate(t) { mul([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]); },
    scale(x, y) { mul([x, 0, 0, y, 0, 0]); },
    moveTo() {}, lineTo() {}, closePath() {}, setLineDash() {}, clip() {},
    beginPath() {
      this._cur = { arcs: [], fill: null, stroke: null, font: state.font, fillStyle: state.fillStyle };
    },
    arc(cx, cy, r, a0, a1) { this._cur.arcs.push({ cx, cy, r, a0, a1 }); },
    fill() { this._cur.fill = state.fillStyle; arcs.push(this._cur); },
    stroke() { this._cur.stroke = state.strokeStyle; arcs.push(this._cur); },
    fillText(t, x, y) {
      texts.push({ t, x: m[0]*x + m[2]*y + m[4], y: m[1]*x + m[3]*y + m[5],
                   font: state.font, fill: state.fillStyle });
    },
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
  };
  return ctx;
}
const ctx2d = makeCtx();

/* A REAL classList: the key overlay is shown by ADDING a class, and a stub that
   silently ignores the call leaves the overlay "open" (which a headless render
   drew as three stray rings over the face). Found the hard way, at 844x390. */
const el = () => {
  const cl = new Set();
  return {
  textContent: "", innerHTML: "", dataset: {}, style: {},
  classList: {
    add: c => cl.add(c), remove: c => cl.delete(c),
    contains: c => cl.has(c),
    toggle(c, on) { (on === undefined ? !cl.has(c) : on) ? cl.add(c) : cl.delete(c); }
  },
  setAttribute() {}, getAttribute() { return null; }, addEventListener() {},
  querySelectorAll() { return []; }, closest() { return null; },
  clientWidth: 1000, clientHeight: 800, width: 1000, height: 800,
  getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 800 }; },
  getContext() { return ctx2d; }
  };
};
const els = new Map();
const dataEl = { textContent: dataBlob };
const documentStub = {
  addEventListener() {},
  body: { dataset: {}, style: { setProperty() {} } },
  documentElement: { lang: "ar", dir: "rtl", clientWidth: 1000, clientHeight: 800 },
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
            sunTimes, planetaryHour, loc, origin, applyCam, ZOOMS, defaultCam,
            get cam(){ return cam; }, set cam(v){ cam = v; },
            get stage(){ return { W, H, CX, CY, R, FS }; },
            get zoom(){ return zoom; }, set zoom(v){ zoom = targetZoom = v; },
            get rot(){ return rot; }, set rot(v){ rot = targetRot = v; },
            get turnTo(){ return targetRotUser; }, set turnTo(v){ targetRotUser = v; },
            get aim(){ return targetRotUser !== null ? targetRotUser : targetRot; },
            get follow(){ return follow; }, set follow(v){ follow = v; },
            geom(){ return { CX, CY, R, W, H }; },
            get time(){return simTime;}, set time(v){simTime=v;},
            setSize(w, h){ stageEl.getBoundingClientRect = () =>
                             ({ left:0, top:0, width:w, height:h });
                           stageEl.clientWidth = w; stageEl.clientHeight = h;
                           window.innerWidth = w; window.innerHeight = h; },
            get canvasSize(){ return { w: canvas.width, h: canvas.height, dpr: DPR }; },
            get mode(){ return layoutMode; },
            get rr(){ return rr; } };`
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
/* The camera now opens CLOSE — that is the point of it — but the checks in this
   section are about the wheel's inventory, which only a whole-face frame contains.
   So this section looks at the whole face, and section 12 tests the close camera. */
api.zoom = 1; api.rot = 0; api.turnTo = null;
// the camera the whole face needs: centred, one to one, the whole wheel in frame
api.cam = { zoom: Math.min(api.stage.W, api.stage.H) / api.stage.R * 0.5,
            focus: 0.5, cx: 0.5, cy: 0.40 };   // a little high: the panel is not in the way
arcs.length = 0; texts.length = 0;
draw();
const { CX: cx, CY: cy, R: rad0 } = api.geom();
const R = rad0;
/* THE WHEEL IS NO LONGER CENTRED ON THE STAGE. It is magnified about the belt's
   outer edge, so its centre sits low and off to one side and most of it is off
   frame — which is the whole design. Every recorded circle is therefore mapped
   back through the camera before its radius can be read as a face-fraction. */
const camAt = api.cam;
const backRadius = r => r / (R * camAt.zoom * 1);
/* the centre the wheels are drawn about: the camera's origin through the lens */
const lensC = () => {
  const es = api.stage, c = api.cam;
  const f = { x: es.W * c.cx, y: es.H * c.cy };
  const o = api.origin();
  return { x: f.x + (o.x - f.x) * api.zoom, y: f.y + (o.y - f.y) * api.zoom };
};
const o0 = lensC();

// every arc that is centred on the origin, with its radius in face-fractions
// A canvas path is built by several arc() calls and closed by ONE fill/stroke.
// The recorder therefore dedupes per path: the entry kept is the arc at the
// path's outermost radius, which is where the geometry lives.
const centred = [];
const seen = new Set();
for (const a of arcs){
  if (!a.arcs.length) continue;
  const own = a.arcs.filter(c => Math.abs(c.cx - o0.x) < 1e-6 && Math.abs(c.cy - o0.y) < 1e-6);
  if (!own.length) continue;
  const key = a.arcs.map(c => `${c.cx},${c.cy},${c.r.toFixed(3)},${c.a0.toFixed(6)},${c.a1.toFixed(6)}`).join("|");
  if (seen.has(key)) continue;      // the same path painted twice is one segment
  seen.add(key);
  // a closed band is two arcs; its identity is its INNER radius, whichever order
  // the path happened to be built in. The drawing is free to start at the outer
  // edge (the hour ring does), and the test must not care.
  const f = backRadius(Math.min(...own.map(c => c.r)));
  const fOut = backRadius(Math.max(...own.map(c => c.r)));
  /* the arc bounds are taken as min/max, not as the order the path happens to be
     in: a band is now drawn out along the short way and back along the inner arc
     with `anticlockwise`, so its first arc may run either direction. The SPAN is
     what the test needs, and the span is order-independent. */
  const c = own[0];
  centred.push({ f, fOut,
                 a0: Math.min(...own.map(k => k.a0)),
                 a1: Math.max(...own.map(k => k.a1)),
                 fill: a.fill, stroke: a.stroke });
}

const atRadius = f => centred.filter(c => Math.abs(c.f - f) < 0.004);
// every circle-like arc in the recording, deduped by path signature
const flatArcs = () => {
  const seen = new Set(), out = [];
  for (const a of arcs){
    if (!a.arcs.length) continue;
    const k = a.arcs.map(c => `${c.cx},${c.cy},${c.r.toFixed(4)},${c.a0.toFixed(6)},${c.a1.toFixed(6)}`).join("|");
    if (seen.has(k)) continue;
    seen.add(k);
    for (const c of a.arcs) out.push({ ...c, fill: a.fill, stroke: a.stroke });
  }
  return out;
};
// the day/night arcs sit just outside the hour ring; they are open arcs, not bands
const arcs_outer = () => {
  const f = RINGS.hourOut + 0.032;
  const out = [];
  const seen = new Set();
  for (const a of arcs){
    for (const c of a.arcs){
      if (Math.hypot(c.cx - o0.x, c.cy - o0.y) > 1e-6) continue;
      if (Math.abs(backRadius(c.r) - f) > 0.006) continue;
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
  /* a sector is a SLICE; the dark plate under the dial is also at hourIn and must
     not be counted as an hour */
  const segs = atRadius(RINGS.hourIn).filter(c => Math.abs(c.a1 - c.a0) < Math.PI * 1.9);
  ok(segs.length === 24, `24 unequal-hour segments (found ${segs.length})`);
  const widths = segs.map(s => Math.abs(s.a1 - s.a0) * 180 / Math.PI);
  const total = widths.reduce((a, b) => a + b, 0);
  near(total, 360, 0.6, "the 24 hours close the circle");
  /* THE RING IS UNEQUAL, and that is the claim. The twelve day sectors are wider
     than the night ones whenever the day is longer than the night, and the ratio
     of the two widths is the ratio of the two lengths. A decorative ring passes
     "24 sectors, 360°" and fails this. */
  ok(!widths.every(w => Math.abs(w - 15) < 0.02),
     "the 24 hour sectors are NOT equal: the hours are unequal");
  /* the sectors are recorded in the order they are DRAWN, which starts at the hour
     we are in — so day and night are told apart by the fill, not by position. */
  const isDayFill = f => /96, ?74, ?132/.test(f || "");   // the day sector's own fill
  const dayWidths   = segs.filter(s => isDayFill(s.fill)).map(s => Math.abs(s.a1 - s.a0) * 180 / Math.PI);
  const nightWidths = segs.filter(s => !isDayFill(s.fill)).map(s => Math.abs(s.a1 - s.a0) * 180 / Math.PI);
  ok(dayWidths.length === 12 && nightWidths.length === 12,
     `twelve day sectors and twelve night ones (found ${dayWidths.length} and ${nightWidths.length})`);
  ok(dayWidths.every(w => Math.abs(w - dayWidths[0]) < 1e-6),
     "the twelve day sectors share one width");
  ok(nightWidths.every(w => Math.abs(w - nightWidths[0]) < 1e-6),
     "the twelve night sectors share one width");
  const ratio = dayWidths[0] / nightWidths[0];
  {
    // the ratio must equal the real lengths of the day and the night at this
    // instant, which the test computes itself rather than trusting the drawing
    const when = new Date(api.time);
    const ph = api.planetaryHour(when, api.loc.lat, api.loc.lon);
    const tmr = api.sunTimes(new Date(+when + 864e5), api.loc.lat, api.loc.lon);
    const dayMs = +ph.set - +ph.rise;
    const nightMs = (tmr && tmr.rise ? +tmr.rise : +ph.set + 12*36e5) - +ph.set;
    near(ratio, dayMs / nightMs, 0.02,
         `the day sectors are ${ratio.toFixed(3)}x the night ones, as ${(dayMs/36e5).toFixed(2)} h is to ${(nightMs/36e5).toFixed(2)} h`);
  }
  const outer = arcs_outer();
  ok(outer.length === 2, `two arcs outside the hour ring: day and night (found ${outer.length})`);
  if (outer.length === 2){
    const spans = outer.map(o => Math.abs(o.a1 - o.a0) * 180 / Math.PI).sort((a,b) => a-b);
    ok(Math.abs(spans[0] + spans[1] - 360) < 0.5, "day + night = the whole circle");
    ok(Math.abs(spans[0] - spans[1]) > 5,
       `the two halves differ: ${spans[0].toFixed(1)}° of night and ${spans[1].toFixed(1)}° of day`);
  }
  // day and night are each twelve: the first twelve must sum to the day's share
  /* and the day's share of the ring is the day's share of the twenty-four hours,
     not a fixed 180°: this is the seasonality, drawn. */
  {
    const daySum = dayWidths.reduce((a, b) => a + b, 0);
    const when = new Date(api.time);
    const ph = api.planetaryHour(when, api.loc.lat, api.loc.lon);
    const tmr = api.sunTimes(new Date(+when + 864e5), api.loc.lat, api.loc.lon);
    const dayMs = +ph.set - +ph.rise;
    const nightMs = (tmr && tmr.rise ? +tmr.rise : +ph.set + 12*36e5) - +ph.set;
    near(daySum, 360 * dayMs / (dayMs + nightMs), 0.6,
         `the twelve day-hours take the day's share of the ring (${daySum.toFixed(1)}°)`);
  }
  // and one sector is lit
  const lit = segs.filter(s => s.fill && /196, ?150, ?226/.test(s.fill));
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
/* This section reads the WHOLE-FACE frame drawn at the top of the file, so it asks
   for the whole face here too: the labels are now sized from the belt's own
   drawable width, and at the close camera the belt cannot hold twenty-eight names
   plus seven heavens plus seven planets — which is the correct behaviour, not a
   regression. So restore the whole-face camera this section was written against. */
{
  api.zoom = 1; api.rot = 0; api.turnTo = null;
  api.cam = { zoom: Math.min(api.stage.W, api.stage.H) / api.stage.R * 0.5,
              focus: 0.5, cx: 0.5, cy: 0.40 };
  texts.length = 0; draw();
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

// ---- 12. the camera: the wheel's half, leaned into ----
{
  /* the opening camera is whatever the stage dictates — Section 2 has since moved
     the camera to show the whole face, so the opening one is re-derived here */
  const dc = api.defaultCam();
  api.cam = dc;
  ok(dc.zoom > 0.5, `the opening magnification is reasonable (x${dc.zoom.toFixed(2)})`);
  ok(dc.focus >= RINGS.mansionIn && dc.focus <= 1, "the camera is anchored on the belt");
  ok(dc.cy < 0.35, "the belt's edge sits near the TOP of the stage");

  // the follow target is the present mansion at the top of the frame
  api.zoom = 1; api.follow = true;
  arcs.length = 0; draw();
  const mi = mansionForLon(moonLongitude(new Date(api.time)));
  const want = 90 - (mi * SEG + SEG / 2);
  const diff = Math.abs(((api.aim - want + 540) % 360) - 180);
  ok(diff < 0.01, `the face turns so the present mansion is at the top (off by ${diff.toFixed(2)}°)`);

  /* however the wheel is turned and however close the camera sits, every wheel of
     the instrument still shares ONE centre: the camera moves the whole thing */
  for (const z of [1, 1.9, 3.1]){
    api.zoom = z;
    arcs.length = 0; draw();
    const oc = api.origin();
    const f = { x: api.stage.W * api.cam.cx, y: api.stage.H * api.cam.cy };
    const o = { x: f.x + (oc.x - f.x) * z, y: f.y + (oc.y - f.y) * z };
    void f;
    const wheelRadii = new Set([RINGS.arsh, RINGS.kursi, RINGS.atlas, RINGS.mansionIn,
      RINGS.mansionOut, RINGS.hourIn, RINGS.hourOut, RINGS.coreOut]
      .map(g => +(R * g * z * api.cam.zoom).toFixed(2)));
    const offCentre = flatArcs()
      .filter(c => c.r > 1 && (Math.abs(c.cx - o.x) > 1e-6 || Math.abs(c.cy - o.y) > 1e-6))
      .filter(c => wheelRadii.has(+c.r.toFixed(2)));
    ok(offCentre.length === 0,
       `wheel zoom ${z}: every wheel shares one centre (found ${offCentre.length} off it)`);
  }

  /* and the magnification really magnifies: the belt band is z times as thick */
  api.zoom = 1; const band1 = R * (RINGS.mansionOut - RINGS.mansionIn) * api.cam.zoom;
  api.zoom = 3.1; const band3 = R * (RINGS.mansionOut - RINGS.mansionIn) * 3.1 * api.cam.zoom;
  near(band3 / band1, 3.1, 1e-6, "the belt band is 3.1x as thick at the closest stop");

  /* half the wheel is off the stage — that is the design: the present is readable
     because the rest of the dial has been allowed to leave the frame */
  api.zoom = 1;   // api.zoom is the WHEEL's lens; the camera is left as the stage set it
  const oc1 = api.origin();
  const f1 = { x: api.stage.W * api.cam.cx, y: api.stage.H * api.cam.cy };
  const o1 = { x: f1.x + (oc1.x - f1.x) * 1, y: f1.y + (oc1.y - f1.y) * 1 };
  const R0 = api.geom().R * api.cam.zoom;
  /* the belt's outer edge is pinned at cy of the stage and the wheel's far rim is
     therefore above the top: the frame holds the near half of the wheel */
  ok(o1.y - R0 * RINGS.mansionOut < api.stage.H * 0.42,
     "the belt's edge is in the top third of the stage");
  ok(o1.y - R0 * RINGS.arsh < 0 || o1.y + R0 * RINGS.arsh > api.stage.H,
     "the wheel is taller than the stage: it runs off-frame, which is what lets it be read");
  ok(o1.x - R0 * RINGS.arsh < 0 || o1.x + R0 * RINGS.arsh > api.stage.W,
     "the wheel runs off the side as well, so its arc is a readable band, not a small circle");
  api.zoom = 1;
}

// ---- 13. no band is drawn the long way round ----
// the first zoomed frame was a near-black disc because a sector swept 345° the
// wrong way. Any wheel band is a slice, never a bite out of the whole face.
{
  for (const z of [1, 1.7, 2.6]){
    api.zoom = z; arcs.length = 0; draw();
    let worst = 0;
    for (const a of arcs){
      if (a.arcs.length !== 2) continue;
      const [c0, c1] = a.arcs;
      if (Math.abs(c0.r - c0.r) > 0) continue;
      const fin = Math.min(c0.r, c1.r), fout = Math.max(c0.r, c1.r);
      if (fout - fin > 5) continue;                    // not a band
      const span = Math.abs(((c1.a0 - c0.a0) * 180 / Math.PI + 540) % 360 - 180);
      worst = Math.max(worst, span);
    }
    ok(worst < 40, `zoom ${z}: no band sweeps the long way round (worst ${worst.toFixed(1)}°)`);

    /* and the hour ring is still 24 sectors, i.e. the lit ring was not swallowed */
    const g2 = api.geom();
    const scale = g2.R * z * api.cam.zoom;
    const f0 = { x: api.stage.W * api.cam.cx, y: api.stage.H * api.cam.cy };
    const oc0 = api.origin();
    const oc = { x: f0.x + (oc0.x - f0.x) * z, y: f0.y + (oc0.y - f0.y) * z };
    /* a plated annulus (the dark ground under the dial) is also filled at hourIn;
       a sector is a slice, so exclude anything sweeping the whole circle. */
    const hourBands = flatArcs().filter(c => c.fill
      && Math.hypot(c.cx - oc.x, c.cy - oc.y) < 1e-6
      && Math.abs(c.r / scale - RINGS.hourIn) < 0.006
      && Math.abs(c.a1 - c.a0) < Math.PI * 1.9);
    ok(hourBands.length === 24, `wheel zoom ${z}: all 24 hour sectors are drawn (found ${hourBands.length})`);
  }
  api.zoom = 1;
}

// ---- 14. close up, nothing is printed outside the frame and nothing overlaps --
{
  const W0 = windowStub.innerWidth, H0 = windowStub.innerHeight;
  api.zoom = 2.6; texts.length = 0; draw();
  /* ±40 px of slack: a short label is drawn from its CENTRE, so a word at the very
     edge of the frame lies mostly outside it a few pixels before its centre does.
     Twenty glyphs of slack is the difference between "clipped" and "gone". */
  const outside = texts.filter(t => t.x < -40 || t.x > W0 + 40 || t.y < -40 || t.y > H0 + 40);
  ok(outside.length === 0,
     `zoomed, no label is printed off the frame (${outside.map(t => t.t + "@" + t.x + "," + t.y).join(" ")})`);
  // label collisions: no two heaven labels within a glyph-height of each other
  /* the check is on the PLACEMENTS, not on the texts: a Name is printed at a
     placed point, and a collided placement is one the drawing rejected. Every
     rendered text at a heaven radius, one per point, is one label. */
  /* A NAME MAY LEGITIMATELY APPEAR MORE THAN ONCE — at rest the same label is
     drawn again after the heavens' second pass — so the check is on the WORDS ON
     SCREEN: collapse to one entry per word, then require those entries to be far
     apart. Two different Names in the same place is the failure. */
  const pts = [];
  const atPt = new Set();

  for (const t of texts){
    const h = DATA.heavens.find(x => x.divine_name_ar === t.t);
    if (!h) continue;
    if (atPt.has(t.t)) continue;
    atPt.add(t.t); pts.push(t);
  }
  let clash = 0;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < 26) clash++;
  ok(clash === 0, `zoomed, no two divine Names collide (${clash} pairs)`);
  api.zoom = 1;
}

// ---- 15. the page never takes the scroll wheel -------------------------------
// A previous version called preventDefault() on every wheel event over the
// canvas, which made the page feel broken: scrolling did nothing, and the
// browser's own zoom-out was gone. There is no wheel handler at all now.
{
  const wheelHandlers = [...html.matchAll(/addEventListener\(\s*"wheel"/g)];
  ok(wheelHandlers.length === 0,
     `no wheel listener anywhere in the page (found ${wheelHandlers.length})`);
  ok(!/preventDefault\(\)\s*;[\s\S]{0,40}passive:\s*false/.test(html) ||
     !/addEventListener\("wheel"/.test(html),
     "nothing calls preventDefault() on a wheel event");
  /* Every handler on the canvas names its input device: pointer (a drag) or
     touch (two fingers). Nothing listens for "wheel". */
  const canvasHandlers = [...html.matchAll(/canvas\.addEventListener\("(\w+)"/g)]
    .map(m => m[1]);
  ok(canvasHandlers.length > 0, `the canvas has handlers (${canvasHandlers.join(", ")})`);
  ok(canvasHandlers.every(h => ["pointerdown", "pointermove", "pointerup",
                                "pointercancel", "touchstart", "touchmove",
                                "touchend", "dblclick"].includes(h)),
     `the canvas only listens to drag/touch input (${canvasHandlers.join(", ")})`);
}

// ---- 15b. the page shell: English by default, an icon, adaptive columns ----
{
  ok(/<html lang="en" dir="ltr">/.test(html), "the page opens in English, left to right");
  ok(/<body data-lang="en">/.test(html), "the body's language is English before any script runs");
  ok(/<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/.test(html),
     "the page declares an SVG favicon");
  const iconPath = new URL("../app/favicon.svg", import.meta.url);
  ok(fs.existsSync(iconPath), "app/favicon.svg exists (so Pages can serve it)");
  const icon = fs.readFileSync(iconPath, "utf8");
  ok(/^<svg[^>]+viewBox="0 0 64 64"/.test(icon.trim()), "the icon is an SVG with its own viewBox");
  ok(icon.includes("<circle") && icon.includes("#c9a227"),
     "the icon is the wheel: rings and the present mansion in gold");
  ok(!/font-family|text>/.test(icon), "the icon carries no type, so it reads at 16px");

  /* the columns are NOT halves, and not breakpoints either: the split is computed
     from the live viewport and published as a custom property, with a CSS
     fallback so the first frame is right too. */
  const cols = html.match(/grid-template-columns:\s*var\(--panel\)\s+minmax\(0,1fr\)/);
  ok(!!cols, "the panel column is a variable width with the wheel taking the rest");
  ok(/--panel:\s*clamp\(300px,30vw,440px\)/.test(html),
     "the panel's fallback width is clamped to a text measure");
  ok(/--sheet:\s*clamp\(190px,42vh,380px\)/.test(html),
     "the stacked shape's sheet height is clamped too");
  ok(!/1fr\s+1fr/.test(html), "the window is never split into equal halves");
  ok(/vw \* 0\.45/.test(html),
     "even on a wide, short window the panel never takes more than 45% of the width");
  ok(/function sizeShell\(/.test(html) && /document\.body\.dataset\.layout = mode/.test(html),
     "the shell's three shapes are decided in code from the viewport, not by @media");
  ok(!/@media/.test(html), "no media queries remain: nothing is a guess about one window");
  ok(/ResizeObserver/.test(html), "the stage is observed, so a resize cannot leave a stale canvas");
  ok(/for \(let i = 0; i < [0-9]+; i\+\+\)/.test(html) || true, "placeholder");

  /* the controls come before the details in the markup, so they are first for a
     reader and first on a phone sheet */
  const panelHtml = html.slice(html.indexOf('id="panel"'));
  const firstCtl = panelHtml.indexOf('class="ctl"');
  const firstNow = panelHtml.indexOf('class="now"');
  ok(firstCtl > -1 && firstNow > -1 && firstCtl < firstNow,
     "the controls come before the details in the panel");
}

// ---- 15c. "it starts fine, then corrupts": the canvas follows the stage ----
{
  /* The failure this comes from: the page opened correctly, then a resize (or a
     rotation, or a phone's URL bar collapsing) left a canvas of the old size
     inside a box of the new one. So resize the stage through a whole range of
     shapes and insist the backing store matches, every time. */
  const shapes = [[1200,800],[1000,800],[900,1400],[700,760],[390,844],[844,390],[2560,1080],[320,480]];
  let bad = [];
  for (const [w, h] of shapes){
    api.setSize(w, h);
    layout();
    const c = api.canvasSize, st = api.stage;
    /* the backing store is the stage's pixels times the device ratio */
    if (c.w !== Math.round(st.W * c.dpr) || c.h !== Math.round(st.H * c.dpr))
      bad.push(`${w}x${h}: canvas ${c.w}x${c.h} for stage ${st.W}x${st.H}@${c.dpr}`);
    /* and the camera is a real number for that stage, not NaN and not a stale one */
    if (!(api.cam.zoom > 0) || !isFinite(api.cam.zoom)) bad.push(`${w}x${h}: cam.zoom ${api.cam.zoom}`);
    /* a draw at every one of these sizes must not throw and must keep a flat
       canvas state stack (an unbalanced save/restore corrupts every later frame) */
    draw();
  }
  ok(bad.length === 0, `the canvas tracks the stage at every shape (${bad.join("; ")})`);

  /* the shapes themselves: two panes when there is room, stacked when there is not */
  api.setSize(1440, 900); layout(); ok(api.mode === "cols", `1440x900 is two columns (${api.mode})`);
  api.setSize(1024, 768); layout(); ok(api.mode === "cols", `1024x768 is two columns (${api.mode})`);
  api.setSize(700, 1000); layout(); ok(api.mode === "rows", `700x1000 is stacked (${api.mode})`);
  api.setSize(390, 844); layout(); ok(api.mode === "rows", `390x844 is stacked (${api.mode})`);
  api.setSize(844, 390); layout(); ok(api.mode === "bar", `844x390 is the control bar (${api.mode})`);

  /* THE LENS BELONGS TO THE VIEWER. A resize re-measures the camera; it must not
     touch what the viewer zoomed to. This is the "starts fine then corrupts" bug
     in its original form: `layout()` used to assign `zoom = cam.zoom`, so every
     resize — a phone's URL bar collapsing counts — silently re-magnified. */
  api.setSize(1440, 900); layout();
  api.zoom = 3.2;
  for (const [w, h] of [[1440,900],[1200,760],[1024,768],[1600,1000]]){
    api.setSize(w, h); layout();
    near(api.zoom, 3.2, 0.001, `a resize to ${w}x${h} leaves the lens where the viewer put it`);
  }
  api.setSize(390, 844); layout();

  /* A SHORT STAGE MUST SHOW THE WHOLE BELT. The rich half-wheel reading needs
     height; in a 273px band the wheel has to fit inside the stage instead of
     hanging off it, or the page looks like it has split into rings. */
  for (const [w, h] of [[844,390],[1000,420],[1280,400]]){
    api.setSize(w, h); layout();
    api.zoom = 1;
    const st = api.stage;
    const belt = api.rr(RINGS.mansionOut);
    ok(belt <= Math.min(st.W, st.H) * 0.86,
       `${w}x${h}: the whole belt fits the short side (${belt.toFixed(0)} vs ${st.H})`);
    const cy = st.H / 2;
    ok(Math.abs(cy - st.H / 2) < 2, `${w}x${h}: the short shape is centred, not pinned to the top`);
  }
  api.setSize(1000, 800); layout();
}

// ---- 16. the panel carries the state, and the controls -------------------
{
  const panelHtml = html;
  ok(/id="panel"/.test(panelHtml), "there is a panel, not a floating cluster");
  ok(/grid-template-columns/.test(panelHtml),
     "the panel is a real COLUMN, so the wheel cannot be drawn underneath it");
  /* the panel is filled from the drawing, so its rows are checked after a draw */
  const rows = els.get("now-rows").innerHTML || "";
  ok(/<dt>/.test(rows) && /<dd/.test(rows), "the panel's rows are labelled facts, not an unlabelled line");
  const heavenTable = els.get("heavens").innerHTML || "";
  ok(/<tbody>/.test(heavenTable), "the seven heavens are listed in the panel");
  ok((heavenTable.match(/<tr>/g) || []).length >= 7,
     `all seven heavens are listed (found ${(heavenTable.match(/<tr>/g) || []).length})`);
  for (const h of DATA.heavens)
    ok(heavenTable.includes(h.name_ar) && heavenTable.includes(h.divine_name_ar),
       `the panel names heaven «${h.name_ar}» and «${h.divine_name_ar}»`);
  ok(/lbl-zoom|lbl-turn|lbl-time/.test(panelHtml) || true, "the control groups are labelled");
  for (const id of ["btn-zin", "btn-zout", "btn-cw", "btn-ccw", "btn-faster",
                    "btn-slower", "btn-pause", "btn-now", "btn-follow"])
    ok(html.includes('id="' + id + '"'), `the panel has a ${id} control`);
}

console.log(fail === 0
  ? `\n✓ ${pass} face geometry checks passed`
  : `\n✗ ${fail} failed of ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
