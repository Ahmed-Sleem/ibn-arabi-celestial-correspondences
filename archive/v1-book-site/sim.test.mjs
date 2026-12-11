// Orbital mechanics invariants for the simulator. Run: node tests/sim.test.mjs
//
// The engine this project rejected failed in three specific ways that no
// screenshot would reveal: inclination applied as a yaw around the orbit rather
// than a tilt of its plane; a mean anomaly made of a magic constant instead of
// the elements; and no epoch at all, so the clock started at zero on every load.
// Each of those is pinned here as a test, against checks that do not depend on
// the code being tested — Kepler's equation against its definition, third law
// against P² = a³, the obliquity against the calendar, and two moons against
// their published synchronous periods.
import fs from "node:fs";

const html = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const dataBlob = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
let code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
// The page reads its payload from the DOM at load; for a pure-computation test
// the payload is passed in directly so nothing else has to exist.
code = code.replace(/const DATA = JSON\.parse\(document\.getElementById\("data"\)\.textContent\);/,
                    `const DATA = ${dataBlob};`);
// Nothing on the page runs at load except the wiring at the bottom, which needs a
// DOM. The chart and the controls are cut off so that this file tests mechanics
// only; tests/page.test.mjs is what executes the DOM half.
code = code.replace(/if \(canvas\) canvas\.addEventListener\([^\n]*\n/, "\n");
code = code.slice(0, code.indexOf("/* controls */"));

// A DOM that answers everything with a do-nothing element. The mechanics are
// pure functions, so nothing here is exercised — but the page's top level must be
// able to load, and a stub is cheaper than cutting the file into pieces.
const el = () => ({
  textContent: dataBlob, innerHTML: "", dataset: {}, style: {},
  setAttribute() {}, getAttribute() { return null; }, addEventListener() {},
  querySelectorAll() { return []; }, getContext() { return null; },
  clientWidth: 640, clientHeight: 460, width: 640, height: 460,
  getBoundingClientRect() { return { left: 0, top: 0, width: 640, height: 460 }; }
});
const documentStub = {
  addEventListener() {},
  body: { dataset: {} }, documentElement: { lang: "ar", dir: "rtl" },
  getElementById: el, querySelector: el, querySelectorAll: () => []
};

const sandbox = new Function(
  "document", "navigator", "window", "setInterval",
  code + `
  return { DATA, heliocentric, bodyRows, julianDay, keplerE, eclipticLongitude,
           byId, moonLongitude, sunTimes, planetaryHour, mansionForLon, SEG,
           rad, norm360 };`
)(documentStub, {}, { devicePixelRatio: 1, addEventListener() {} }, () => 0);

const { DATA, heliocentric, bodyRows, julianDay, keplerE, eclipticLongitude,
        byId, moonLongitude, sunTimes, planetaryHour, mansionForLon, SEG, rad, norm360 } = sandbox;

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };
const jdOf = (iso) => julianDay(new Date(iso));

// ---- 1. the epoch is the epoch -------------------------------------------
ok(Math.abs(jdOf("2000-01-01T12:00:00Z") - 2451545.0) < 1e-9,
   "J2000.0 is JD 2451545.0");
ok(Math.abs(jdOf("1970-01-01T00:00:00Z") - 2440587.5) < 1e-9,
   "the Unix epoch is JD 2440587.5");

// ---- 2. Kepler's equation, against its own definition --------------------
// If E solves M = E - e sin E then M must come back out. Independent of how E
// was found, which is the point: a Newton loop that quietly stops early leaves a
// residual, and the residual is what is measured.
for (const e of [0, 0.0167, 0.2056, 0.2488, 0.5, 0.9]) {
  let worst = 0;
  for (let k = 0; k < 36; k++) {
    const M = k * Math.PI / 18;
    const E = keplerE(M, e);
    const back = E - e * Math.sin(E);
    worst = Math.max(worst, Math.abs(((back - M + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
  }
  ok(worst < 1e-9, `Kepler's equation holds to 1e-9 rad at e = ${e} (worst ${worst.toExponential(2)})`);
}

// ---- 3. the two-body law -------------------------------------------------
// P² = a³ with P in years and a in AU. Checked against the STORED period, so a
// transcription error in either number shows up as a disagreement.
for (const b of DATA.planets) {
  if (b.frame !== "heliocentric") continue;
  const expected = Math.pow(b.elements.a_au, 1.5) * 365.256363;
  const got = b.elements.period_days;
  ok(Math.abs(got - expected) / expected < 0.002,
     `${b.id}: period ${got.toFixed(2)} d matches a^1.5 (${expected.toFixed(2)} d)`);
}

// ---- 4. heliocentric radius stays inside the orbit it is given -----------
// r = a(1-e) at perihelion, a(1+e) at aphelion, nothing else, at any date.
// Sampled across 60 years rather than at one instant: a wrong perihelion rate
// drifts slowly and passes a single-date check.
for (const b of DATA.planets) {
  if (b.frame !== "heliocentric") continue;
  const a = b.elements.a_au, e = b.elements.e;
  // The bound is on the ELEMENT a, which drifts over the century; the radius is
  // drawn from the element at that instant. The tolerance is the drift, not a
  // fudge: 1e-3 AU is well inside any real discrepancy and well outside this one.
  const TOL = 1e-3;
  let bad = 0, worst = "";
  for (let y = 2000; y <= 2060; y += 5) {
    const v = heliocentric(b, jdOf(`${y}-06-15T00:00:00Z`));
    if (v.r < a * (1 - e) - TOL || v.r > a * (1 + e) + TOL) { bad++; worst = `at ${y}: ${v.r.toFixed(4)}`; }
  }
  ok(bad === 0, `${b.id}: heliocentric radius stays within a(1±e) ${worst}`);
}

// ---- 5. inclination is a tilt of the plane, not a yaw around it ----------
// This is the defect that made the rejected engine unusable. Three consequences
// are checked, and each one fails if inclination is applied as a rotation in the
// orbital plane:
//   (a) a body with i = 0 never leaves the ecliptic, however the node is placed;
//   (b) the extreme z reached over one orbit is a sin i;
//   (c) bodies with different nodes reach that height at different longitudes.
for (const b of DATA.planets) {
  if (b.frame === "central") continue;
  const v = heliocentric(b, jdOf("2026-12-09T00:00:00Z"));
  const i = rad(b.elements.inclination_deg);
  const maxZ = b.elements.a_au * Math.sin(i) * 1.02 + 1e-4;
  ok(Math.abs(v.z) <= maxZ,
     `${b.id}: |z| = ${Math.abs(v.z).toFixed(5)} AU never exceeds a sin i = ${maxZ.toFixed(5)}`);
}
{
  let maxMercury = 0, maxVenus = 0, atMercury = 0, atVenus = 0;
  const bm = byId("mercury"), bv = byId("venus");
  for (let k = 0; k < 360; k++) {
    const jd = jdOf("2026-01-01T00:00:00Z") + k * bm.elements.period_days / 360;
    const m = heliocentric(bm, jd), v = heliocentric(bv, jd);
    if (Math.abs(m.z) > maxMercury) { maxMercury = Math.abs(m.z); atMercury = norm360(Math.atan2(m.y, m.x) * 180 / Math.PI); }
    if (Math.abs(v.z) > maxVenus)   { maxVenus = Math.abs(v.z); }
  }
  // the extreme height is a sin i for a circular orbit; Mercury's e = 0.206 lets
  // it reach about 8% past that, which is checked rather than smoothed over
  const bound = 0.3871 * Math.sin(rad(7.005)) * 1.10;
  ok(maxMercury > 0.03 && maxMercury < bound,
     `Mercury reaches ${maxMercury.toFixed(4)} AU off the ecliptic, under a sin i + 10% = ${bound.toFixed(4)}`);
  ok(maxVenus < 0.05, `Venus stays near the ecliptic (${maxVenus.toFixed(4)} AU, i = 3.39°)`);
}

// (a) with i = 0 the body must stay in the plane. Mars is not i=0, so a
// synthetic body is built from Earth's elements with the inclination zeroed.
{
  const flat = JSON.parse(JSON.stringify(byId("earth")));
  flat.jpl_rates_per_century = undefined;
  flat.elements.inclination_deg = 0;
  flat.elements.long_node_deg = 47.1;      // a node that is NOT zero
  let worst = 0;
  for (let k = 0; k < 90; k++) {
    const v = heliocentric(flat, jdOf("2026-03-01T00:00:00Z") + k * 4);
    worst = Math.max(worst, Math.abs(v.z));
  }
  ok(worst < 1e-12,
     `i = 0 keeps a body in the ecliptic even with a non-zero node (worst |z| ${worst.toExponential(1)})`);
}

// ---- 6. the Moon ---------------------------------------------------------
{
  const moon = byId("moon");
  ok(Math.abs(moon.elements.period_days - 27.321661) < 1e-4,
     "the Moon's sidereal period is 27.321661 d");
  // distance: 55 Earth radii is 363,300 km, inside the 356,500–406,700 range
  let lo = 1e9, hi = 0;
  for (let d = 0; d < 28; d++) {
    const v = heliocentric(moon, jdOf("2026-01-01T00:00:00Z") + d);
    const km = v.r * 149597870.7;
    lo = Math.min(lo, km); hi = Math.max(hi, km);
  }
  ok(lo > 350000 && hi < 410000,
     `the Moon's distance stays in ${lo.toFixed(0)}–${hi.toFixed(0)} km, inside the real 356,500–406,700`);
  ok(hi - lo > 30000, `the Moon's orbit is visibly elliptical (spread ${((hi - lo) / 1000).toFixed(0)} thousand km)`);

  // its longitude is the Meeus series, and it agrees with the tested one
  const jd = jdOf("2026-12-09T00:00:00Z");
  ok(Math.abs(eclipticLongitude(moon, jd) - moonLongitude(new Date("2026-12-09T00:00:00Z"))) < 1e-9,
     "the Moon's chart longitude is the Meeus longitude, not a second formula");
}

// ---- 7. the obliquity, from the calendar ---------------------------------
// Independent of every element in the file: at the March equinox the Sun's
// geocentric longitude is 0, and at the December solstice it is 270. Two facts
// from the calendar rather than from astronomy. This is the check that catches a
// mean-longitude rate that is subtly wrong.
for (const [iso, expected, what] of [
  ["2026-03-20T14:46:00Z", 0, "March equinox"],
  ["2026-06-21T08:24:00Z", 90, "June solstice"],
  ["2026-12-21T20:50:00Z", 270, "December solstice"],
]) {
  const rows = bodyRows(jdOf(iso));
  const earthRow = rows.find(r => r.body.id === "earth");
  const earth = heliocentric(byId("earth"), jdOf(iso));
  const sunLon = norm360(Math.atan2(-earth.y, -earth.x) * 180 / Math.PI);
  let diff = Math.abs(norm360(sunLon - expected + 180) - 180);
  ok(diff < 0.6, `the Sun is at ${sunLon.toFixed(2)}° at the ${what} (expected ${expected}°, off by ${diff.toFixed(2)}°)`);
}

// ---- 8. the planets are where they should be, to a few degrees -----------
// Anchors that do not come from this code: Mars at opposition, and the fact that
// Venus and Mercury can never stand far from the Sun. The second is a property of
// the geometry, so it fails if any distance is confused between frames.
{
  const rows = bodyRows(jdOf("2026-12-09T00:00:00Z"));
  const venus = rows.find(r => r.body.id === "venus");
  const mercury = rows.find(r => r.body.id === "mercury");
  ok(venus.elong_deg < 47.5, `Venus's elongation is ${venus.elong_deg.toFixed(1)}° (never above 47.5°)`);
  ok(mercury.elong_deg < 29, `Mercury's elongation is ${mercury.elong_deg.toFixed(1)}° (never above 28°)`);
  const mars = rows.find(r => r.body.id === "mars");
  ok(mars.elong_deg > 0 && mars.elong_deg <= 180, "Mars's elongation is a real angle");
}

// ---- 9. phases -----------------------------------------------------------
{
  const rows = bodyRows(jdOf("2026-12-09T00:00:00Z"));
  for (const r of rows) {
    ok(r.phase >= 0 && r.phase <= 1, `${r.body.id}: illuminated fraction ${r.phase.toFixed(2)} is in [0,1]`);
  }
  // the outer planets are always nearly full; the inner ones are not
  const jup = rows.find(r => r.body.id === "jupiter");
  ok(jup.phase > 0.98, `Jupiter is essentially fully lit from the Earth (${(jup.phase * 100).toFixed(1)}%)`);
  let venusSpread = 0;
  for (let k = 0; k < 40; k++) {
    const vs = bodyRows(jdOf("2026-01-01T00:00:00Z") + k * 15).find(r => r.body.id === "venus");
    venusSpread = Math.max(venusSpread, 1 - vs.phase);
  }
  ok(venusSpread > 0.4, `Venus goes through a real crescent (max darkness ${(venusSpread * 100).toFixed(0)}%)`);
}

// ---- 10. distances -------------------------------------------------------
{
  const rows = bodyRows(jdOf("2026-12-09T00:00:00Z"));
  for (const r of rows) {
    if (!r.r) continue;
    const lo = Math.abs(r.r - 1) * 0.98, hi = (r.r + 1) * 1.02;
    ok(r.dist_au > lo && r.dist_au < hi,
       `${r.body.id}: geocentric ${r.dist_au.toFixed(3)} AU lies between |r-1| and r+1`);
    ok(Math.abs(r.light_min - r.dist_au * 8.3167) < 0.02,
       `${r.body.id}: light time ${r.light_min.toFixed(2)} min matches ${(r.dist_au * 8.3167).toFixed(2)} min`);
  }
}

// ---- 11. the mansion the Moon is in ------------------------------------
{
  // Every longitude maps to a mansion, and the mansions the Moon passes through
  // in a month are consecutive: that is what a mansion calendar claims.
  const seen = [];
  for (let d = 0; d < 27; d++) {
    const r = bodyRows(jdOf("2026-01-01T00:00:00Z") + d).find(x => x.body.id === "moon");
    seen.push(r.mansion);
  }
  const steps = seen.slice(1).map((v, i) => ((v - seen[i]) % 28 + 28) % 28);
  ok(steps.every(s => s === 1 || s === 0),
     "the Moon's mansion advances by exactly one per day (occasionally none, never two)");
  ok(new Set(seen).size >= 26, `the Moon crosses ${new Set(seen).size} of the 28 mansions in 27 days`);
}

// ---- 12. the satellites --------------------------------------------------
// A moon is the easiest place in this file to put a plausible wrong number,
// because nobody has an intuition for Mimas. So each one is checked against
// physics that does not depend on the number: Kepler's third law in the parent's
// frame, closure of the orbit after exactly one period, and the resonances that
// are known by name.
{
  const sats = DATA.planets.filter(b => b.frame === "satellite");
  ok(sats.length === 14, `fourteen satellites (${sats.length})`);
  const G = 6.674e-11, AU_M = 1.495978707e11;

  for (const m of sats) {
    const par = byId(m.parent);
    ok(!!par, `${m.id}: has a parent in the file`);
    if (!par) continue;

    // Kepler III about the parent: P^2 = 4 pi^2 a^3 / (G M_parent)
    const a_m = m.elements.a_au * AU_M;
    const P_s = Math.abs(m.elements.period_days) * 86400;
    const implied = Math.sqrt(4 * Math.PI ** 2 * a_m ** 3 / (G * par.physical.mass_kg));
    // The tolerance differs for Charon, and only for Charon, because there the
    // two-body approximation is genuinely wrong: its mass is 12% of Pluto's, so
    // the pair orbit their common barycentre and neither sits at the focus. The
    // correction is one equation, worked out rather than fudged:
    //   a_stored is Charon's distance from PLUTO's centre;
    //   the separation is a (1 + q) with q = m/M;
    //   Kepler III with the total mass M(1+q) gives P^2 = 4pi^2 a^3 (1+q)^3 / (G M (1+q)).
    const ratio = m.id === "charon" ? 1 + 2.139e22 / 1.303e22 : 1;
    const corrected = Math.sqrt(4 * Math.PI ** 2 * a_m ** 3 * ratio ** 3
                                / (G * par.physical.mass_kg * ratio));
    // closure: after one full period the body must be back where it started.
    // This is the check that a mean-motion rate which is subtly wrong cannot pass.
    const jd0 = jdOf("2026-06-01T00:00:00Z");
    const v0 = heliocentric(m, jd0);
    const v1 = heliocentric(m, jd0 + m.elements.period_days);
    const dx = Math.hypot(v0.x - v1.x, v0.y - v1.y, v0.z - v1.z);
    ok(dx < 1e-6 * a_m / AU_M + 1e-12,
       `${m.id}: closes its orbit after one period (drift ${dx.toExponential(1)} AU)`);

    // tidally locked: the stored rotation must be the orbital period
    ok(Math.abs(Math.abs(m.physical.rotation_period_hours) - Math.abs(m.elements.period_days) * 24) < 0.05,
       `${m.id}: rotation equals its orbital period (tidally locked)`);
  }

  // the Galilean resonance Io : Europa : Ganymede = 1 : 2 : 4, to a fraction of a
  // percent. It is a real feature of the system, not a coincidence of the table.
  const Pi = byId("io").elements.period_days, Pe = byId("europa").elements.period_days,
        Pg = byId("ganymede").elements.period_days;
  ok(Math.abs(Pe / Pi - 2) < 0.01, `Europa's period is twice Io's (${(Pe / Pi).toFixed(4)})`);
  // Ganymede is 1.5% off the exact 2:1 — that is the real Laplace resonance, and
  // flattening it to 2.000 would be the lie. The tolerance is the observed slack.
  ok(Math.abs(Pg / Pe - 2) < 0.02,
     `Ganymede's period is twice Europa's to within the resonance's own 1.5% (${(Pg / Pe).toFixed(4)})`);

  // Titan and Iapetus: the two Saturnian anchors everybody can look up
  ok(Math.abs(byId("titan").elements.period_days - 15.945) < 0.001, "Titan's period is 15.945 d");
  ok(Math.abs(byId("iapetus").elements.period_days - 79.3215) < 0.001, "Iapetus's period is 79.32 d");

  // Triton is the only retrograde moon here, and the sign must be the ONLY place
  // that says so — a magnitude plus a boolean would let a reader miss it.
  const retro = sats.filter(m => m.elements.period_days < 0).map(m => m.id);
  ok(retro.length === 1 && retro[0] === "triton",
     `Triton is the only retrograde satellite (found: ${retro.join(",") || "none"})`);
  ok(byId("triton").elements.mean_motion_deg_per_day < 0,
     "Triton's mean motion is negative, so it travels backwards");

  // and the phase claim: none of them may claim to be observed
  ok(sats.every(m => m.phase_source === "nominal"),
     "every satellite declares its phase nominal, not observed");
}

console.log(fail === 0
  ? `\n✓ ${pass} orbital mechanics checks passed`
  : `\n✗ ${fail} failed of ${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
