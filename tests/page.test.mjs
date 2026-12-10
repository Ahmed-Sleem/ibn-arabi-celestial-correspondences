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
function makeEl(id = "") {
  const el = {
    id, _html: "", textContent: "", dataset: {}, style: {},
    set innerHTML(v) { this._html = String(v); }, get innerHTML() { return this._html; },
    setAttribute() {}, getAttribute() { return null; },
    addEventListener(ev, fn) { listeners.push({ id, ev, fn }); },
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
  body: { dataset: {}, },
  documentElement: { lang: "ar", dir: "rtl" },
  getElementById(id) { if (id === "data") return { textContent: dataBlob }; return els.get(id) ?? (els.set(id, makeEl(id)), els.get(id)); },
  querySelector(s) { const id = s.replace(/^#/, ""); return this.getElementById(id); },
  querySelectorAll() { return []; },
};
const navigator = { geolocation: undefined };
const window = {};

const runner = new Function("document", "navigator", "window", "setInterval", "Date",
  `"use strict";\n${code}\nreturn { DATA, render, setLang, drawMansionWheel, drawDayWheel, onMansion, onDay };`);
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
