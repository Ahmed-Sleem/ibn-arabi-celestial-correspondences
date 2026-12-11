#!/usr/bin/env node
// Render the face headlessly, so that a change to it can be LOOKED AT.
//
// There is no browser in this sandbox. Without this script the only way to find
// out that a band was drawn inside-out, or that two labels were printed on top of
// each other, was for the user to open the page and send a complaint. Now:
//
//   npm i --no-save @napi-rs/canvas
//   node scripts/render_face.mjs out 2026-12-11T18:00:00Z 2.6 ar 1
//        (name) (time ISO)              (zoom) (lang) (follow)
//
// It writes /tmp/face-<name>.png. W=1440 H=900 set the window.
import fs from "node:fs";
import { createCanvas } from "@napi-rs/canvas";

const html = fs.readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const dataBlob = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");

const W = +(process.env.W || 1440), H = +(process.env.H || 900);
/* the canvas is never bigger than the stage: the rest of the window is the panel */
const __sb = (() => {
  if (+(process.env.STAGE_W||0)) return { w:+(process.env.STAGE_W), h:+(process.env.STAGE_H||process.env.H||900) };
  const w = +(process.env.W || 1440), h = +(process.env.H || 900);
  if (h < 520 && w >= 700) return { w, h: Math.max(120, h - Math.round(h * 0.30)) };
  if (w < 700 || (w / h < 1.05 && w < 1100)) return { w, h: h - Math.round(Math.max(190, Math.min(380, h * 0.42))) };
  const pw = +(process.env.PANEL || Math.round(Math.max(300, Math.min(440, w * 0.30))));
  return { w: w - pw, h };
})();
const canvas = createCanvas(__sb.w, __sb.h);
const ctx = canvas.getContext("2d");
ctx.setTransform(1,0,0,1,0,0);

const seenText = [];
/* WAIT UNTIL THE CANVAS IS THE RIGHT SIZE, THEN WRAP fillText.
 * The app's `layout()` re-sizes the canvas, and re-sizing a canvas resets its 2d
 * context — a wrapper installed before that is silently dropped, which is why an
 * earlier version of this script drew a fine wheel and recorded not one word.
 * So nothing is wrapped here; `installRecorder()` is called after `layout()`. */
const REC = { t: "", x: 0, y: 0, f: "" };
function installRecorder(){
  const orig = ctx.fillText.bind(ctx);
  ctx.fillText = (t, x, y) => { REC.t = t; REC.x = Math.round(x); REC.y = Math.round(y);
    REC.f = String(ctx.fillStyle); seenText.push({ t: REC.t, x: REC.x, y: REC.y, f: REC.f });
    return orig(t, x, y); };
}

const STAGE_W = +(process.env.STAGE_W || 0), STAGE_H = +(process.env.STAGE_H || 0);
const el = () => ({ textContent:"", innerHTML:"", dataset:{}, style:{},
  classList:{toggle(){},contains(){return false},add(){},remove(){}},
  setAttribute(){}, getAttribute(){return null}, addEventListener(){},
  getContext(){return ctx}, clientWidth:__sb.w, clientHeight:__sb.h,
  width:__sb.w, height:__sb.h,
  getBoundingClientRect(){ return { left:0, top:0, width:__sb.w, height:__sb.h }; } });
const els = new Map();
const doc = {
  addEventListener(){}, body:{dataset:{}}, documentElement:{lang:"ar",dir:"rtl"},
  getElementById(id){ if(id==="data") return {textContent:dataBlob};
    if(!els.has(id)) els.set(id, el()); return els.get(id); },
  querySelector(s){ return this.getElementById(s.replace(/^#/,"")); },
  querySelectorAll:()=>[]
};
/* THE WHEEL'S BOX IS THE STAGE, NOT THE WINDOW. The page is a grid: a panel
 * column and a wheel column side by side, or two rows. Rendering the canvas at the
 * whole window's size — which this script used to do unless STAGE_W was set —
 * produced a stage 30% wider than the page ever gives it. So the fake page has a
 * shell: the same rule the app uses decides the shape, `PANEL=` pins the panel's
 * width, and the stage is what is left. `STAGE_W`/`STAGE_H` still override both. */
const win = { innerWidth:W, innerHeight:H, devicePixelRatio:1, addEventListener(){} };
const api = new Function("document","navigator","window","requestAnimationFrame", code + `
  return { draw, layout, setLang, geoLon, moonLongitude, mansionForLon, julianDay,
           sunTimes, planetaryHour, loc, RINGS, SEG, HEAVEN_PLANET, DATA,
           set zoom(v){ zoom = targetZoom = v; }, set rot(v){ rot = targetRot = v; },
           set follow(v){ follow = v; }, get rot(){return rot;}, get zoom(){return zoom;},
           set time(v){ simTime = v; }, get time(){return simTime;},
           get camZoom(){ return cam.zoom; },
           geom(){ return {CX, CY, R, W, H}; } };`
)(doc, {}, win, () => 0);

const [, , outName, iso, z, lang, followS] = process.argv;
api.layout();          // this re-sizes the canvas, so the recorder goes after it
installRecorder();
if (lang) api.setLang(lang);
/* `z` is the wheel's own LENS (1 = the opening view, 1.8, 3.2 ...), exactly the
   number the app's + button sets. It is NOT a multiple of the camera's
   magnification: a lens of `cam.zoom` would apply the camera twice. */
api.zoom = +(z || 1);
api.follow = followS !== "0";
if (iso) api.time = new Date(iso).getTime();
api.draw();
// the ease runs in the loop; set rot directly to the follow target for a still
api.rot = 90 - (api.mansionForLon(api.moonLongitude(new Date(api.time))) * api.SEG + api.SEG/2);
api.draw();
fs.writeFileSync(`/tmp/face-${outName}.png`, canvas.encodeSync("png"));
console.log("wrote", outName, api.geom());
if (process.env.TEXTS) console.log(seenText.filter(q => q.y > 0 && q.y < H).map(q => `${q.t}@${q.x},${q.y}`).join(" | "));
