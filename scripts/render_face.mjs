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
const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");
ctx.setTransform(1,0,0,1,0,0);

const seenText = [];
const origFillText = ctx.fillText.bind(ctx);
ctx.fillText = (t, x, y) => { seenText.push({t, x: Math.round(x), y: Math.round(y), f: ctx.fillStyle}); origFillText(t, x, y); };

const STAGE_W = +(process.env.STAGE_W || 0), STAGE_H = +(process.env.STAGE_H || 0);
const el = () => ({ textContent:"", innerHTML:"", dataset:{}, style:{},
  classList:{toggle(){},contains(){return false},add(){},remove(){}},
  setAttribute(){}, getAttribute(){return null}, addEventListener(){},
  getContext(){return ctx}, clientWidth:W, clientHeight:H, width:W, height:H,
  getBoundingClientRect(){ return { left:0, top:0, width: STAGE_W || W, height: STAGE_H || H }; } });
const els = new Map();
const doc = {
  addEventListener(){}, body:{dataset:{}}, documentElement:{lang:"ar",dir:"rtl"},
  getElementById(id){ if(id==="data") return {textContent:dataBlob};
    if(!els.has(id)) els.set(id, el()); return els.get(id); },
  querySelector(s){ return this.getElementById(s.replace(/^#/,"")); },
  querySelectorAll:()=>[]
};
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
api.layout();
if (lang) api.setLang(lang);
/* `z` is either a stop (1, 1.8, 3.2, 5.7) or, with a leading x, a multiplier of
   the camera's own magnification — the second is what a test needs, because the
   camera depends on the stage's shape and the render does not want to guess it. */
api.zoom = z && String(z)[0] === "x" ? api.camZoom * +String(z).slice(1) : +(z || 1);
api.follow = followS !== "0";
if (iso) api.time = new Date(iso).getTime();
api.draw();
// the ease runs in the loop; set rot directly to the follow target for a still
api.rot = 90 - (api.mansionForLon(api.moonLongitude(new Date(api.time))) * api.SEG + api.SEG/2);
api.draw();
fs.writeFileSync(`/tmp/face-${outName}.png`, canvas.encodeSync("png"));
console.log("wrote", outName, api.geom());
if (process.env.TEXTS) console.log(seenText.filter(q => q.y > 0 && q.y < H).map(q => `${q.t}@${q.x},${q.y}`).join(" | "));
