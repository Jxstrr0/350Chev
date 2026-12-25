#!/usr/bin/env node
/* Prairie Engine Works: take the little pictures of the base engines and of the parts you can see, from the game's own 3D.
 * Writes tex/pic-engines.webp, tex/pic-parts.webp (sheets of 168 x 128 pictures) and src/app/pics.js (which picture is where).
 * Run it after changing how an engine looks, adding a base engine or adding an option to one of the settings in PARTS:
 *   python3 -m http.server 8123 &            (the built game, from the repo root)
 *   NODE_PATH=$(npm root -g) node tools/engine-pics.js http://localhost:8123/ [engines|parts] [name,name]
 * With names it only writes a test sheet to /tmp/pics-<sheet>.webp. Needs Playwright. The hook below goes into the page as it is loaded, so
 * the shipped game carries none of it. */
"use strict";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), URL0 = process.argv[2] || "http://localhost:8123/", ONLY = process.argv[3] || "", NAMES = (process.argv[4] || "").split(",").filter(Boolean);
const W = 168, H = 128, COLS = 12;

/* the settings with pictures: which base engine the part is shown on (a layout and whether it is boosted), the zones of the model to keep
   (setZone in src/vis/core.js; none: the whole engine), where to look from, back: keep only what is
   behind this x (the exhaust after the manifold), skip: options with nothing to see */
const PARTS = {
  layout: { own: true },
  head: { on: "I4", z: [3], th: 0.75, ph: 1.05 },
  intake: { on: "V8", z: [8], th: 0.75, ph: 1.0 },
  asp: { on: "V8", z: [5], th: 0.75, ph: 1.1 },
  exhaust: { on: "I4", z: [4], th: 0.5, ph: 1.15 },
  pipe: { on: "V8", z: [4], th: 2.2, ph: 1.0, back: -2.4, skip: ["stock", "open"] },
  muffler: { on: "V8", set: { pipe: "d250" }, z: [4], th: 2.2, ph: 1.0, back: -2.4 },
  cat: { on: "V8", set: { pipe: "d250" }, z: [4], th: 2.2, ph: 1.0, back: -2.4, skip: ["dpf", "delete"] }
};

/* goes in next to photoShot (src/vis/photo.js), so it can see the engine */
const HOOK = `
ENGINE_VIS.pic=function(cfg, o){
  ENGINE_VIS.buildEngine(cfg, o.L, true); engineRoot.updateMatrixWorld(true);
  var hid=[], cut=[], pts=[], keep=o.z, zb=new THREE.Box3(), v=new THREE.Vector3(), rest=[];
  function hide(m){ if(m && m.visible){ m.visible=false; hid.push(m); } }
  if(standRoot) hide(standRoot); if(garageRoot) hide(garageRoot); if(fxRoot) hide(fxRoot);
  scene.children.forEach(function(c){ var k=c.isLight||c.isCamera; c.traverse(function(q){ if(q===engineRoot || q.isLight) k=true; }); if(!k) hide(c); });
  engineRoot.traverse(function(m){
    var g=m.geometry; if(!g || !g.attributes.position || !m.visible) return; if(m.material && m.material.depthWrite===false){ hide(m); return; }
    if(!keep) { rest.push(m); return; }
    var za=g.attributes.zone; if(m.isInstancedMesh){ hide(m); return; } if(!za){ rest.push(m); return; }
    var ix=g.index, n=ix?ix.count:za.count, out=[], i, a;
    for(i=0;i<n;i+=3){ a=ix?ix.getX(i):i; if(keep.indexOf(Math.round(za.getX(a)))>=0 && !(o.back!=null && v.fromBufferAttribute(g.attributes.position, a).applyMatrix4(m.matrixWorld).x>o.back)) out.push(a, ix?ix.getX(i+1):i+1, ix?ix.getX(i+2):i+2); }
    if(!out.length){ hide(m); return; }
    cut.push([g, g.index, g.groups]); g.setIndex(out); g.groups=[];
    for(i=0;i<out.length;i+=Math.max(1,Math.floor(out.length/1500))){ v.fromBufferAttribute(g.attributes.position, out[i]).applyMatrix4(m.matrixWorld); zb.expandByPoint(v); pts.push(v.clone()); }
  });
  rest.forEach(function(m){
    var b=new THREE.Box3().setFromObject(m), c=b.getCenter(new THREE.Vector3());
    if(keep && (zb.isEmpty() || !zb.containsPoint(c))){ hide(m); return; }
    if(m.isInstancedMesh) return;
    var p=m.geometry.attributes.position; for(var i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/600))) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
  });
  var S=phSnapStand(), K=phCamKeep(), cv=null;
  try{
    phSizeTo(o.w*2, o.h*2, 1); phApplyLight("studio", S); hemi.intensity*=0.95; keyLight.intensity*=0.95;
    scene.background=(GFX!=="lite"&&composer)?sc(0x2c3037):new THREE.Color(0x2c3037); if(scene.fog){ scene.fog.near=900; scene.fog.far=1000; }
    if(pts.length){
      var B=new THREE.Box3().setFromPoints(pts), T=B.getCenter(new THREE.Vector3()), r=B.getSize(v).length(), th=o.th, ph=o.ph, k;
      for(k=0;k<14;k++){
        camera.position.set(T.x+r*Math.sin(ph)*Math.sin(th), T.y+r*Math.cos(ph), T.z+r*Math.sin(ph)*Math.cos(th)); camera.lookAt(T); camera.updateMatrixWorld(true);
        var x0=9,x1=-9,y0=9,y1=-9; pts.forEach(function(p){ v.copy(p).project(camera); x0=Math.min(x0,v.x); x1=Math.max(x1,v.x); y0=Math.min(y0,v.y); y1=Math.max(y1,v.y); });
        var hh=Math.tan(camera.fov*Math.PI/360)*r, R=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0), U=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
        T.addScaledVector(R,(x0+x1)/2*hh*camera.aspect).addScaledVector(U,(y0+y1)/2*hh);
        r*=1+0.8*(Math.max(x1-x0,y1-y0)/2/0.9-1);
      }
      camera.position.set(T.x+r*Math.sin(ph)*Math.sin(th), T.y+r*Math.cos(ph), T.z+r*Math.sin(ph)*Math.cos(th)); camera.lookAt(T);
    }
    if(GFX!=="lite"&&composer) composer.render(); else renderer.render(scene, camera);
    cv=phCopy();
  } finally { cut.forEach(function(c){ c[0].index=c[1]; c[0].groups=c[2]; }); hid.forEach(function(m){ m.visible=true; }); phRestoreStand(S); ENGINE_VIS.resize(); phCamBack(K); }
  cv.empty=!pts.length; return cv;
};
`;

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, bypassCSP: true, serviceWorkers: "block" }), p = await ctx.newPage();
  await p.route(u => u.pathname === "/" || u.pathname === "/index.html", async r => {
    const f = await r.fetch(), t = await f.text(), at = "ENGINE_VIS.photoShot=function(w, h){"; if (!t.includes(at)) throw new Error("photoShot has moved: put the hook somewhere else");
    r.fulfill({ response: f, body: t.replace(at, () => HOOK + at) });
  });
  if (process.env.PEW_ROUTES) await require(process.env.PEW_ROUTES)(p);   /* a machine with no way out to the CDNs: serve three.js from a folder */
  p.on("pageerror", e => console.log("page:", e.message));
  await p.goto(URL0, { timeout: 90000 }); await p.waitForFunction(() => typeof S !== "undefined" && S && ENGINE_VIS.pic, null, { timeout: 60000 });
  await p.evaluate(() => { S.gfx = "full"; applyGfx(); document.querySelector("#intro").style.display = "none"; ENGINE_VIS.stop(); });
  const list = await p.evaluate(([PARTS, ONLY, NAMES]) => {
    const all = [], stock = c => Object.assign({}, SIM.DEFAULT_CFG, c);
    if (ONLY !== "parts") for (const e of PRESETS) all.push({ s: "engines", k: e.id, cfg: stock(e.cfg), o: { th: 0.7, ph: 1.12 } });
    if (ONLY !== "engines") for (const f in PARTS) {
      const P = PARTS[f];
      for (const v in OPT[f]) {
        if ((P.skip || []).includes(v)) continue;
        const e = P.own ? PRESETS.find(q => q.cfg.layout === v && q.cfg.asp === "na") || PRESETS.find(q => q.cfg.layout === v) : PRESETS.find(q => q.cfg.layout === P.on && isTs(q.cfg) === !!P.two && !isCI(q.cfg.fuel) && q.cfg.asp === "na");
        all.push({ s: "parts", k: f + "/" + v, cfg: stock(Object.assign({}, e ? e.cfg : {}, P.set, { [f]: v })), o: { z: P.z, back: P.back, th: P.th || 0.7, ph: P.ph || 1.12 } });
      }
    }
    return NAMES.length ? all.filter(a => NAMES.some(n => a.k === n || a.k.startsWith(n + "/"))) : all;
  }, [PARTS, ONLY, NAMES]);
  /* the castings, bolts and skins come from files: build one of each and wait for them */
  await p.evaluate(async list => { const seen = {}; for (const a of list) { const k = a.cfg.layout + a.cfg.head; if (seen[k]) continue; seen[k] = 1; ENGINE_VIS.buildEngine(a.cfg, SIM.LAYOUTS[a.cfg.layout], true); await new Promise(r => setTimeout(r, 30)); }
    for (let i = 0; i < 200 && !(ENGINE_VIS._debug().parts > 0 && ENGINE_VIS._debug().casts); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 1500)); }, list);
  const sheets = await p.evaluate(async ([list, W, H, COLS]) => {
    const out = {};
    for (const s of ["engines", "parts"]) {
      const L = list.filter(a => a.s === s); if (!L.length) continue;
      const c = document.createElement("canvas"), keys = []; c.width = COLS * W; c.height = Math.ceil(L.length / COLS) * H; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
      for (const a of L) {
        let q; try { q = ENGINE_VIS.pic(a.cfg, Object.assign({ w: W, h: H, L: SIM.LAYOUTS[a.cfg.layout] }, a.o)); } catch (e) { console.log(a.k, e.message); }
        if (!q || q.empty) continue; const i = keys.length; g.drawImage(q, (i % COLS) * W, Math.floor(i / COLS) * H, W, H); keys.push(a.k); await new Promise(r => setTimeout(r, 0));
      }
      out[s] = { keys, url: c.toDataURL("image/webp", 0.82) };
    }
    return out;
  }, [list, W, H, COLS]);
  await b.close();
  const save = (f, u) => { const d = Buffer.from(u.split(",")[1], "base64"); fs.writeFileSync(f, d); console.log("wrote " + f + " " + Math.round(d.length / 1024) + " KB"); };
  for (const s in sheets) { console.log(s, sheets[s].keys.length, sheets[s].keys.join(" ")); save(NAMES.length || ONLY ? "/tmp/pics-" + s + ".webp" : path.join(ROOT, "tex", "pic-" + s + ".webp"), sheets[s].url); }
  if (NAMES.length || ONLY) return;
const F = path.join(ROOT, "src", "app", "pics.js"), put = (t, n, L) => t.replace(new RegExp("const " + n + "=\"[^\"]*\""), () => `const ${n}="${L.join(" ")}"`);
  fs.writeFileSync(F, put(put(fs.readFileSync(F, "utf8"), "PIC_ENGINES", sheets.engines.keys), "PIC_PARTS", sheets.parts.keys));
})().catch(e => { console.error(e); process.exit(1); });
