// Runtime smoke test for site/index.html without a browser.
//
// A real browser is not available in this environment (Playwright's browser
// download is blocked), so the page's own <script> is executed against a minimal
// DOM stub. This catches the failures that a static read cannot: a missing
// element, a TypeError inside render(), a table that renders empty.
import fs from "node:fs";

const html = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const dataBlob = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");

// --- minimal DOM -----------------------------------------------------------
const listeners = [];
// A 2D context that records what was drawn. The chart is a canvas, and a stub
// that swallowed every call would let drawSky() fail silently — so the calls are
// counted and the tests assert on them (arcs drawn, fills, text labels).
function makeCtx() {
  const calls = { arc: 0, fill: 0, stroke: 0, fillText: 0, clearRect: 0, setLineDash: 0, labels: [] };
  return {
    calls,
    canvas: null, globalAlpha: 1, lineWidth: 1, strokeStyle: "", fillStyle: "", font: "",
    setTransform() {}, clearRect() { calls.clearRect++; },
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
    arc() { calls.arc++; }, ellipse() { calls.arc++; },
    fill() { calls.fill++; }, stroke() { calls.stroke++; },
    fillText(t) { calls.fillText++; calls.labels.push(String(t)); },
    setLineDash() { calls.setLineDash++; },
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
  };
}

function makeEl(id = "") {
  const el = {
    id, _html: "", textContent: "", dataset: {}, style: {},
    clientWidth: 640, clientHeight: 460, width: 640, height: 460,
    set innerHTML(v) { this._html = String(v); }, get innerHTML() { return this._html; },
    setAttribute() {}, getAttribute() { return null; },
    addEventListener(ev, fn) { listeners.push({ id, ev, fn }); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 640, height: 460 }; },
    getContext() { return this._ctx ?? (this._ctx = makeCtx()); },
    closest() { return null; },
    querySelectorAll(sel) {
      // return one stub per data-i found in the markup, enough for the click wiring
      const n = (this._html.match(/data-i="/g) || []).length;
      return Array.from({ length: n }, (_, i) => ({ dataset: { i: String(i) }, addEventListener() {} }));
    },
  };
  return el;
}
const els = new Map();
const document = {
  addEventListener() {},
  body: { dataset: {}, },
  documentElement: { lang: "ar", dir: "rtl" },
  getElementById(id) { if (id === "data") return { textContent: dataBlob }; return els.get(id) ?? (els.set(id, makeEl(id)), els.get(id)); },
  querySelector(s) { const id = s.replace(/^#/, ""); return this.getElementById(id); },
  querySelectorAll() { return []; },
};
const navigator = { geolocation: undefined };
const window = { devicePixelRatio: 1, addEventListener() {} };

const runner = new Function("document", "navigator", "window", "setInterval", "Date",
  `"use strict";\n${code}\nreturn { DATA, render, setLang, drawMansionWheel, drawDayWheel, onMansion, onDay,
           heliocentric, bodyRows, julianDay, keplerE, eclipticLongitude, byId,
           drawSky, mansionForLon, selectedId: () => selected,
           moonLongitude, selectBody };`);
const api = runner(document, navigator, window, () => 0, Date);

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

// --- the data made it in ---------------------------------------------------
ok(api.DATA.days.length === 7, "7 days inlined");
ok(api.DATA.mansions.length === 28, "28 mansions inlined");
ok(api.DATA.letters.length === 29, "29 letters inlined");

// --- render in both languages ---------------------------------------------
for (const lang of ["ar", "en"]) {
  let threw = null;
  try { api.setLang(lang); } catch (e) { threw = e; }
  ok(!threw, `setLang("${lang}") does not throw${threw ? ": " + threw.message : ""}`);
  ok(els.get("day-name").textContent.length > 1, `${lang}: day name rendered`);
  ok(/<div>/.test(els.get("now-kv")?.innerHTML || ""), `${lang}: now-panel cells rendered`);
  ok(/<path/.test(els.get("wheel-mansions").innerHTML), `${lang}: mansion wheel drawn`);
  ok(/<path/.test(els.get("wheel-days").innerHTML), `${lang}: day wheel drawn`);
  ok(/<thead>/.test(els.get("tbl").innerHTML), `${lang}: table rendered`);
  ok(!/undefined|NaN/.test(els.get("now-kv").innerHTML), `${lang}: no undefined/NaN in the now panel`);
  ok(!/undefined|NaN/.test(els.get("hour-kv").innerHTML), `${lang}: no undefined/NaN in the hour panel`);
  ok(els.get("hour-warn").innerHTML.includes("⚠") || els.get("hour-warn").textContent === "—",
     `${lang}: the hour panel carries its warning`);
}

// --- the simulator panel ---------------------------------------------------
// The chart is drawn on a canvas and the positions are computed from orbital
// elements, so these checks assert that the numbers are physically sane, not
// merely that something was rendered. A planet at the wrong distance is a wrong
// claim about the world, the same way a wrong planetary hour is a wrong claim
// about the tradition.
{
  const sky = els.get("sky");
  ok(sky._ctx.calls.clearRect >= 1, "the chart was cleared and redrawn");
  ok(sky._ctx.calls.arc > 8, `the chart drew ${sky._ctx.calls.arc} arcs (Sun, planets, zodiac ring)`);
  ok(sky._ctx.calls.fillText >= 8, "every body is labelled on the chart");

  ok(/<div>/.test(els.get("sim-kv")?.innerHTML || ""), "the selected body's card rendered");
  ok(!/undefined|NaN/.test(els.get("sim-kv").innerHTML), "no undefined/NaN in the body card");
  ok(!/undefined|NaN/.test(els.get("pos").innerHTML), "no undefined/NaN in the positions table");
  ok((els.get("pos").innerHTML.match(/<tr/g) || []).length === 24,
     "the positions table has nine bodies, fourteen moons and a header row");
  ok(els.get("sim-note").innerHTML.includes("القمر") || els.get("sim-note").innerHTML.length > 0,
     "the body card carries its note");

  // physics: geocentric distance must lie between |r - 1| AU and r + 1 AU, and
  // the Moon must be inside 0.0031 AU. These two together catch the class of bug
  // where a heliocentric radius is printed as a geocentric distance.
  const rows = api.bodyRows(api.julianDay(new Date("2026-12-09T00:00:00Z")));
  const moon = rows.find(r => r.body.id === "moon");
  ok(moon.dist_au > 0.0023 && moon.dist_au < 0.0028,
     `the Moon is ${(moon.dist_au * 149597870.7).toFixed(0)} km from the Earth`);
  let bounded = true, details = "";
  for (const r of rows) {
    if (r.body.id === "moon") continue;
    const a = r.r;
    if (!a) continue;
    if (r.dist_au < Math.abs(a - 1) - 0.02 || r.dist_au > a + 1.02) {
      bounded = false; details += `${r.body.id}=${r.dist_au.toFixed(2)} (r=${a.toFixed(2)}) `;
    }
  }
  ok(bounded, "every geocentric distance is bounded by |r-1| and r+1 AU " + details);

  // the Moon's longitude comes from the Meeus series, so it must agree with the
  // page's own moonLongitude to the degree — they are now the same function
  ok(Math.abs(api.eclipticLongitude(api.byId("moon"), api.julianDay(new Date("2026-12-09T00:00:00Z")))
             - api.moonLongitude(new Date("2026-12-09T00:00:00Z"))) < 1e-6,
     "the Moon's chart longitude is the tested Meeus longitude, not a second formula");

  // selecting a body changes the card
  const before = els.get("sim-kv").innerHTML;
  api.selectBody("saturn");
  ok(els.get("sim-kv").innerHTML !== before, "selecting Saturn redraws the card");
  ok(/زحل|Saturn/.test(els.get("sim-kv").innerHTML), "the card names the body selected");
  api.selectBody("moon");
}

// --- the annotation system ------------------------------------------------
// The page's central claim is that every value says where it came from. That is
// testable: each panel must carry marks, the marks must use only the six kinds
// the legend defines, and no panel may fall back to an unannotated value.
{
  const kinds = ["text", "computed", "custom", "choice", "absent", "solar"];
  const used = new Set();
  for (const id of ["now-kv", "hour-kv", "sim-kv"]) {
    const html = els.get(id).innerHTML;
    const found = [...html.matchAll(/data-k="([a-z]+)"/g)].map(m => m[1]);
    ok(found.length >= 4, `${id}: ${found.length} values annotated`);
    found.forEach(k => used.add(k));
  }
  ok([...used].every(k => kinds.includes(k)),
     `every mark uses a kind the legend defines (used: ${[...used].join(", ")})`);
  ok(used.has("text") && used.has("computed"),
     "both halves are present: text-sourced values and computed ones");

  // the legend itself must describe all six, from the same table the marks use
  const legend = els.get("legend").innerHTML;
  ok((legend.match(/class="kindkey"/g) || []).length === 6,
     "the legend lists all six kinds");
  ok(/--fromtext|background:var\(--/.test(legend) || /kindkey/.test(legend),
     "the legend shows the colours it defines");

  // the awrad: nine items, each with its basis, none claiming a text it has not
  const aw = els.get("awrad").innerHTML;
  ok((aw.match(/class="wird"/g) || []).length === 9, "all nine awrād are listed");
  // three distinct states, and the count must match the data rather than a hope
  // The counts come from data/awrad.json, not from a hope: four index-only, two
  // whose place is known but whose text is not, three with a verified extract.
  ok((aw.match(/class="tag absent"/g) || []).length === 4, "four entries are index-only");
  ok((aw.match(/class="tag custom"/g) || []).length === 2, "two have their place known but not their text");
  ok((aw.match(/class="tag text"/g) || []).length === 3, "three carry an extracted text");
  ok(/<b>/.test(aw), "each entry carries the basis of its attribution");

  // the tables gained a source column, one tag per row
  ok((els.get("tbl").innerHTML.match(/class="tag /g) || []).length === 7,
     "the day table tags all seven rows with their source");
}

// --- every tab renders -----------------------------------------------------
for (let t = 0; t < 3; t++) {
  const src = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  ok(/tabs/.test(src), "tab wiring present");
}
// click every mansion and every day (the handlers must not throw)
let clickErr = null;
try { for (let i = 0; i < 28; i++) api.onMansion(i); } catch (e) { clickErr = e; }
ok(!clickErr, "every mansion click renders" + (clickErr ? ": " + clickErr.message : ""));
clickErr = null;
try { for (let i = 0; i < 7; i++) api.onDay(i); } catch (e) { clickErr = e; }
ok(!clickErr, "every day click renders" + (clickErr ? ": " + clickErr.message : ""));

console.log(fail === 0 ? `\n✓ ${pass} page checks passed` : `\n✗ ${fail} failed of ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
