// Astronomy invariants for the simulator. Run: node tests/astro.test.mjs
// These are not decoration: every one of them failed at some point while the
// page was being written, and two of those failures were silent in the UI.
import fs from "node:fs";

const html = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const code = html.slice(html.indexOf("function rad(d)"),
                        html.indexOf("/* ---------- location ---------- */"));
// The page declares CHALDEAN and WEEK_RULER itself; the extracted slice contains
// them, so they are read back out of the sandbox rather than passed in.
const sandbox = new Function(
  code + "\nreturn {moonLongitude, sunTimes, planetaryHour, mansionForLon, CHALDEAN, WEEK_RULER};"
)();
const { moonLongitude, sunTimes, planetaryHour, mansionForLon, CHALDEAN, WEEK_RULER } = sandbox;

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log("  ✗ " + m)); };

// ---- 1. the mansion division ----
const SEG = 360 / 28;
ok(mansionForLon(0) === 0, "longitude 0 is mansion 1");
ok(mansionForLon(SEG - 1e-9) === 0, "just below the first boundary stays mansion 1");
ok(mansionForLon(SEG) === 1, "longitude == one segment is mansion 2");
ok(mansionForLon(359.9) === 27, "359.9° is mansion 28");
ok(mansionForLon(360) === 0, "360° wraps to mansion 1");
// -12.86° wraps to 347.14°, which is just BELOW the 27th boundary (347.142857…),
// so it is the last part of the cycle's 27th segment: 0-based 26, i.e. mansion 27.
ok(mansionForLon(-12.86) === 26, "negative longitude wraps to mansion 27 (0-based 26)");

// ---- 2. sun times are sane ----
const spots = [[30.04,31.24,"Cairo"],[51.5,-0.13,"London"],[-33.9,18.4,"Cape Town"]];
for (const [lat,lon,name] of spots){
  for (const [y,m,d] of [[2026,11,9],[2026,5,21]]){
    const st = sunTimes(new Date(y,m,d,12), lat, lon);
    ok(!!st, `${name}: sunrise/sunset exist`);
    if (!st) continue;
    ok(st.rise < st.set, `${name}: sunrise precedes sunset`);
    const hrs = (st.set - st.rise)/36e5;
    ok(hrs > 6 && hrs < 18, `${name}: day length ${hrs.toFixed(1)}h is plausible`);
  }
}
ok(sunTimes(new Date(2026,11,21,12), 69.65, 18.96) === null,
   "Tromsø in December has no sunrise (polar night)");

// ---- 3. planetary hours: the Chaldean run and the weekday ruler ----
for (const [lat,lon,name] of spots){
  for (const [y,m,d] of [[2026,11,6],[2026,5,21],[2026,2,20]]){
    const base = new Date(y,m,d,10);
    const st = sunTimes(base, lat, lon), nx = sunTimes(new Date(+base+864e5), lat, lon);
    if (!st || !nx) continue;
    const dl = (+st.set - +st.rise)/12, nl = (+nx.rise - +st.set)/12;
    const seq = [];
    for (let i=0;i<12;i++) seq.push(planetaryHour(new Date(+st.rise + i*dl), lat, lon).rulerAr);
    for (let i=0;i<12;i++) seq.push(planetaryHour(new Date(+st.set  + i*nl), lat, lon).rulerAr);

    ok(seq[0] === WEEK_RULER[base.getDay()],
       `${name} ${y}-${m+1}: first hour is the weekday ruler (${WEEK_RULER[base.getDay()]})`);

    const idx = seq.map(x => CHALDEAN.indexOf(x));
    let mono = true;
    for (let i=1;i<24;i++) if (((idx[i-1]+1) % 7) !== idx[i]) mono = false;
    ok(mono, `${name} ${y}-${m+1}: the 24 hours form a strict Chaldean run`);
  }
}

// ---- 4. pre-dawn belongs to yesterday's night ----
{
  const lat=30.04, lon=31.24;
  // Tuesday 03:00, Cairo in December. Monday's sunset is ~14:53 and Tuesday's
  // sunrise ~04:36, so the night is 13.7 hours. Divided by twelve that is 68.6
  // minutes per unequal hour, which puts 03:00 in the ELEVENTH night hour — not
  // the twelfth. The code was right and my first expectation was wrong; the
  // arithmetic is written out here so the next reader does not repeat it.
  const threeAM = new Date(2026,11,8,3,0);
  const ph = planetaryHour(threeAM, lat, lon);
  ok(ph && ph.isDay === false, "03:00 is night");
  ok(ph.n === 11, `03:00 is the 11th night hour (got ${ph.n})`);
  const expect = CHALDEAN[(CHALDEAN.indexOf(WEEK_RULER[1]) + (12 + 10)) % 7];
  ok(ph.rulerAr === expect,
     `03:00 Tuesday belongs to Monday's night, hour 11 → ${expect}`);
  // and Monday's own first hour is the Moon, which is the definition being tested
  const moRise = sunTimes(new Date(2026,11,7,10), lat, lon).rise;
  ok(planetaryHour(new Date(+moRise + 60000), lat, lon).rulerAr === WEEK_RULER[1],
     "Monday's first hour is the Moon");
}

// ---- 5. the moon moves about 13°/day ----
{
  const a = moonLongitude(new Date(2026,0,1,0,0));
  const b = moonLongitude(new Date(2026,0,2,0,0));
  const delta = (((b - a) % 360) + 360) % 360;
  ok(delta > 11 && delta < 15.5, `moon advances ${delta.toFixed(2)}°/day (expect 11–15.5)`);
  ok(a >= 0 && a < 360, "moon longitude is normalised to [0,360)");
}

console.log(fail === 0
  ? `\n✓ ${pass} astronomy checks passed`
  : `\n✗ ${fail} failed of ${pass+fail}`);
process.exit(fail === 0 ? 0 : 1);
