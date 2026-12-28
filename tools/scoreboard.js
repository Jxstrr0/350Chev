#!/usr/bin/env node
/* Prairie Engine Works: the speed scoreboard (Phase 0 of docs/OPTIMIZATION-RACE.md).
 *
 *   node tools/scoreboard.js size                      bytes of the shipped files and folders, raw and gzipped
 *   node tools/scoreboard.js load                      first and return visits on a slowed phone: time to the garage, requests, bytes, memory
 *   node tools/scoreboard.js scene [--shots DIR]       garage, dyno pull and the ten events: draw calls, triangles, textures, GPU memory (and pictures)
 *   node tools/scoreboard.js soak                      20 minutes of play, fast-forwarded (about half an hour): what memory does lap by lap
 *   node tools/scoreboard.js diff DIR_A DIR_B          compare two folders of pictures from `scene --shots`
 *   node tools/scoreboard.js compare A.json B.json     every number that moved between two result files
 *
 *   --tier lite,full,ultra   which graphics tiers (default all three)      --only drag,hill   only these scenes (scene)
 *   --runs 5                 visits per tier (load)                        --minutes 20       game time (soak)
 *   --root DIR               measure another checkout                      --out FILE         merge the results into this JSON file
 *
 * The committed baseline is tools/scoreboard-baseline.json. To judge a change: run the same command on both checkouts on the same quiet
 * machine, one at a time, then `compare`. Never compare your timings with somebody else's machine; counts and bytes do carry over.
 *
 * What it measures, and what it does not:
 *   - The page is served from this folder under its real address (pew.longlight.games and the library and font hosts are all pointed at
 *     a small server in this script, gzipped like GitHub Pages does it), so nothing goes to the live site and no play count is sent.
 *   - An upright phone (iPhone 13 screen and browser name) in headless Chromium. 3D is drawn in software here, so frame rate means
 *     nothing and is not reported. Judge 3D work on draw calls, triangles and memory; real frame rate comes from a real phone.
 *   - `load` times are for comparing two builds: CPU slowed 4x, network at 1.6 Mbit/s with 150 ms delay (Lighthouse's mobile setting).
 *   - `scene` and `soak` run on a pretend clock with seeded random numbers, so a run plays the same way each time.
 * Needs Playwright and openssl (nothing else); three.js and the fonts are fetched once with curl and kept in the temp folder. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), zlib = require("zlib"), cp = require("child_process"), http2 = require("http2"), crypto = require("crypto");
const argv = process.argv.slice(2), CMD = argv[0], val = (f, d) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const ROOT = path.resolve(val("--root", path.join(__dirname, ".."))), OUT = val("--out"), SHOTS = val("--shots"), ONLY = val("--only");
const TIERS = val("--tier", "lite,full,ultra").split(","), RUNS = +val("--runs", 5), MINUTES = +val("--minutes", 20);
const TMP = path.join(os.tmpdir(), "pew-scoreboard"), SITE = "https://pew.longlight.games/";
const NET = { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 }, CPU = 4;
const ENGINE = "Three-fifty small-block";   /* the engine on the stand in every scene */
const sleep = ms => new Promise(r => setTimeout(r, ms)), log = (...a) => console.error(...a);
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const spread = a => ({ median: median(a), min: Math.min(...a), max: Math.max(...a) });
const MB = n => +(n / 1048576).toFixed(1), KB = n => Math.round(n / 1024);

/* ---------- the server: this checkout, plus three.js and the fonts from a local copy ---------- */
const TYPES = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", json: "application/json", webmanifest: "application/manifest+json", glb: "model/gltf-binary", bin: "application/octet-stream",
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml", mp3: "audio/mpeg", ogg: "audio/ogg", m4a: "audio/mp4", woff2: "font/woff2" };
const ZIP = /^(html|js|json|webmanifest|glb|bin|svg)$/;   /* what GitHub Pages compresses (checked on the live site, December 2026) */
const LIBS = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";   /* so Google Fonts answers with woff2 */
const cache = new Map(), reqs = [];
let inflight = 0, spki = "";
function library(url) {
  const f = path.join(TMP, "lib", crypto.createHash("md5").update(url).digest("hex"));
  if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); cp.execFileSync("curl", ["-sSfL", "--retry", "3", "-A", UA, "-o", f, url]); }
  return fs.readFileSync(f);
}
function answer(host, url) {
  const key = host + url; if (cache.has(key)) return cache.get(key);
  let r = null; const p = decodeURIComponent(url.split("?")[0]);
  if (LIBS.test(host)) { const type = /googleapis/.test(host) ? "text/css; charset=utf-8" : /gstatic/.test(host) ? TYPES.woff2 : TYPES.js, b = library("https://" + host + url); r = { type, b, zip: type !== TYPES.woff2 }; }
  else if (host === "pew.longlight.games") {
    const f = path.join(ROOT, p.endsWith("/") ? p + "index.html" : p), ext = path.extname(f).slice(1);
    if (f.startsWith(ROOT + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()) r = { type: TYPES[ext] || "application/octet-stream", b: fs.readFileSync(f), zip: ZIP.test(ext) };
  }
  if (r) { r.tag = '"' + crypto.createHash("md5").update(r.b).digest("hex") + '"'; if (r.zip) r.b = zlib.gzipSync(r.b, { level: 6 }); }
  cache.set(key, r); return r;
}
async function serve() {
  fs.mkdirSync(TMP, { recursive: true });
  const key = path.join(TMP, "key.pem"), crt = path.join(TMP, "crt.pem");
  if (!fs.existsSync(crt)) cp.execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "3650", "-subj", "/CN=pew-scoreboard", "-keyout", key, "-out", crt], { stdio: "ignore" });
  spki = crypto.createHash("sha256").update(crypto.createPublicKey(fs.readFileSync(crt)).export({ type: "spki", format: "der" })).digest("base64");
  const srv = http2.createSecureServer({ key: fs.readFileSync(key), cert: fs.readFileSync(crt), allowHTTP1: true }, (q, s) => {
    const host = (q.headers[":authority"] || q.headers.host || "").split(":")[0], url = q.url;
    const r = q.method === "GET" ? answer(host, url) : null;
    const own = host === "pew.longlight.games", same = r && q.headers["if-none-match"] === r.tag;
    /* sw: asked for by the service worker filling its offline copy (it fetches libraries as data, the page as scripts) */
    const sw = /\/sw\.js/.test(q.headers.referer || "") || /^\/sw\.js/.test(url) || (!own && /\.js$/.test(url) && q.headers["sec-fetch-dest"] === "empty");
    if (r || own) reqs.push({ host, url, bytes: r && !same ? r.b.length : 0, status: r ? 200 : 404, sw });
    inflight++; s.on("close", () => inflight--);
    const h = { "access-control-allow-origin": "*", "cache-control": own ? "max-age=0" : "max-age=31536000" };   /* the live site says 10 minutes: 0 makes a return visit here what it is a day later, a quick check of each file */
    if (same) { s.writeHead(304, Object.assign(h, { etag: r.tag })); return s.end(); }
    if (!r) { s.writeHead(own ? 404 : 204, h); return s.end(); }   /* play counts, the saves server and the account check get an empty answer */
    h.etag = r.tag; h["content-type"] = r.type; h["content-length"] = r.b.length; if (r.zip) h["content-encoding"] = "gzip";
    s.writeHead(200, h); s.end(r.b);
  });
  srv.on("sessionError", () => {});
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  return srv;
}
/* wait until nothing has been asked for in `quiet` ms of real time */
async function settle(quiet = 1500, most = 60000) {
  const t0 = Date.now(); let n = reqs.length, at = Date.now();
  while (Date.now() - t0 < most) { await sleep(100); if (reqs.length !== n || inflight > 0) { n = reqs.length; at = Date.now(); } else if (Date.now() - at >= quiet) return; }
}

/* ---------- the browser ---------- */
async function browser(port) {
  const { chromium } = require("playwright");
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/proxy/i.test(k)));   /* a proxy would look the names up itself and reach the live site */
  return chromium.launch({ env, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--no-proxy-server", "--ignore-certificate-errors-spki-list=" + spki,
    "--host-resolver-rules=MAP * 127.0.0.1:" + port, "--autoplay-policy=no-user-gesture-required", "--js-flags=--expose-gc"] });
}
const phone = extra => { const d = Object.assign({}, require("playwright").devices["iPhone 13"], extra); delete d.defaultBrowserType; return d; };

/* runs in the page before anything else: a real clock kept aside, seeded random numbers, when the garage appeared, GPU memory by
   allocation (textures, buffers, render targets), and a counter round every three.js frame. `draw`: 0 = skip the drawing of ordinary
   frames (the pretend clock runs far more frames than software 3D can draw), n = draw every nth, 1 = draw all. */
function inPage(seed) {
  const now = performance.now.bind(performance), P = window.__sb = { now, garage: 0, long: 0, draw: 1, rec: [], gpu: { tex: 0, buf: 0, rb: 0, peak: 0 } };
  /* Random numbers. Every function in the game that asks gets its own set, started afresh each frame from the seed, the frame and its
     name. With one set for all, a file landing a frame later meant one more puff of smoke, that used up a number, and the light tree's
     delay (so the whole race) came out different. It also lets a change move code about without moving the pictures. */
  const mix = a => { let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
  P.seed = s => { P.base = s; P.tick = 0; P.used = new Map(); Error.stackTraceLimit = 2;
    Math.random = () => { const l = new Error().stack.split("\n")[2] || "", who = (/at (?:new )?([\w.$]+) \(/.exec(l) || [])[1] || ""; let h = P.base * 7919 + P.tick * 104729; for (let i = 0; i < who.length; i++) h = Math.imul(h ^ who.charCodeAt(i), 16777619);
      const n = (P.used.get(who) || 0) + 1; P.used.set(who, n); return mix((h + Math.imul(n, 0x6D2B79F5)) | 0) / 4294967296; }; };
  if (seed) P.seed(seed);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!P.garage) P.long += e.duration; }).observe({ type: "longtask", buffered: true }); } catch (e) {}
  new MutationObserver((l, o) => { const b = document.getElementById("boot"); if (b && b.className === "done") { P.garage = now(); o.disconnect(); if (seed) { P.draw = 15; P.hook(); } } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  /* GPU memory: the size of every texture level, buffer and render buffer the page asks for, minus what it deletes */
  const G = P.gpu, G2 = WebGL2RenderingContext.prototype, C = WebGL2RenderingContext, wrap = (n, f) => { const o = G2[n]; G2[n] = function (...a) { const r = o.apply(this, a); try { f(this, a, r); } catch (e) {} return r; }; };
  const add = (k, o, n) => { G[k] += n - (o.__sb || 0); o.__sb = n; G.peak = Math.max(G.peak, G.tex + G.buf + G.rb); };
  const BPP = {}; for (const [n, b] of [["RGBA8", 4], ["SRGB8_ALPHA8", 4], ["RGBA", 4], ["RGB", 4], ["RGB8", 4], ["R8", 1], ["LUMINANCE", 1], ["ALPHA", 1], ["LUMINANCE_ALPHA", 2], ["RG8", 2], ["RGBA16F", 8], ["RGBA32F", 16], ["R16F", 2], ["R32F", 4], ["R11F_G11F_B10F", 4], ["RGB10_A2", 4],
    ["DEPTH_COMPONENT16", 2], ["DEPTH_COMPONENT24", 4], ["DEPTH_COMPONENT32F", 4], ["DEPTH24_STENCIL8", 4], ["DEPTH_STENCIL", 4], ["DEPTH_COMPONENT", 4]]) BPP[C[n]] = b;
  const bound = (gl, t) => gl.getParameter(t === C.TEXTURE_2D ? C.TEXTURE_BINDING_2D : t === C.TEXTURE_3D ? C.TEXTURE_BINDING_3D : t === C.TEXTURE_2D_ARRAY ? C.TEXTURE_BINDING_2D_ARRAY : C.TEXTURE_BINDING_CUBE_MAP);
  const level = (gl, a, w, h, d) => { const o = bound(gl, a[0]); if (!o) return; o.__l = o.__l || {}; o.__l[a[0] + "|" + a[1]] = w * h * (d || 1) * (BPP[a[2]] || 4); o.__mip = 0; add("tex", o, Object.values(o.__l).reduce((x, y) => x + y, 0)); };
  wrap("texImage2D", (gl, a) => { if (a.length >= 9) level(gl, a, a[3], a[4]); else { const s = a[5]; level(gl, a, s.videoWidth || s.naturalWidth || s.width, s.videoHeight || s.naturalHeight || s.height); } });
  wrap("texImage3D", (gl, a) => level(gl, a, a[3], a[4], a[5]));
  wrap("compressedTexImage2D", (gl, a) => { const o = bound(gl, a[0]); if (o) { o.__l = o.__l || {}; o.__l[a[0] + "|" + a[1]] = a[6].byteLength; add("tex", o, Object.values(o.__l).reduce((x, y) => x + y, 0)); } });
  wrap("generateMipmap", (gl, a) => { const o = bound(gl, a[0]); if (o && !o.__mip) { o.__mip = 1; add("tex", o, Math.round((o.__sb || 0) * 4 / 3)); } });
  wrap("bufferData", (gl, a) => { const o = gl.getParameter(a[0] === C.ELEMENT_ARRAY_BUFFER ? C.ELEMENT_ARRAY_BUFFER_BINDING : a[0] === C.UNIFORM_BUFFER ? C.UNIFORM_BUFFER_BINDING : C.ARRAY_BUFFER_BINDING); if (o) add("buf", o, typeof a[1] === "number" ? a[1] : a[1].byteLength); });
  wrap("renderbufferStorage", (gl, a) => { const o = gl.getParameter(C.RENDERBUFFER_BINDING); if (o) add("rb", o, a[2] * a[3] * (BPP[a[1]] || 4)); });
  wrap("renderbufferStorageMultisample", (gl, a) => { const o = gl.getParameter(C.RENDERBUFFER_BINDING); if (o) add("rb", o, a[3] * a[4] * Math.max(1, a[1]) * (BPP[a[2]] || 4)); });
  wrap("deleteTexture", (gl, a) => a[0] && add("tex", a[0], 0)); wrap("deleteBuffer", (gl, a) => a[0] && add("buf", a[0], 0)); wrap("deleteRenderbuffer", (gl, a) => a[0] && add("rb", a[0], 0));
  /* called once the game is up: count what each frame draws */
  P.hook = () => {
    const R = ENGINE_VIS._renderer, real = R.render, CO = THREE.EffectComposer && THREE.EffectComposer.prototype; const each = new WeakMap(); let n = 0, ms = 0, skip = false, drew = false;
    /* a side picture (the floor's mirror, the river) drawn every frame (or every few) is skipped with the frame it belongs to; one drawn now and then (the sky, reflections) is always drawn */
    const every = T => { let e = each.get(T); if (!e) each.set(T, e = { at: n, run: 0 }); if (e.at !== n) { e.run = n - e.at <= 4 ? e.run + 1 : 0; e.at = n; } return e.run > 20; };
    P.R = R; R.info.autoReset = false;
    R.render = function (...a) { const T = R.getRenderTarget(); if (T ? every(T) && skip : skip) return; drew = drew || !T; const t = now(); real.apply(R, a); ms += now() - t; };
    if (CO) { const cr = CO.render; CO.render = function (...a) { if (!skip) return cr.apply(this, a); }; }
    (function frame() { const i = R.info.render; if (drew && !skip) P.rec.push([i.calls, i.triangles, ms]); R.info.reset(); ms = 0; drew = false; n++; skip = P.draw === 0 || n % P.draw !== 0; P.tick++; P.used.clear(); requestAnimationFrame(frame); })();
  };
  P.stat = () => { const i = P.R.info; return { textures: i.memory.textures, geometries: i.memory.geometries, programs: i.programs.length }; };
}

async function memory(cdp) {
  for (let i = 0; i < 2; i++) await cdp.send("HeapProfiler.collectGarbage");
  const h = await cdp.send("Runtime.getHeapUsage"), g = await cdp.send("Runtime.evaluate", { expression: "JSON.stringify(__sb.gpu)", returnByValue: true }), d = await cdp.send("Memory.getDOMCounters");
  const G = JSON.parse(g.result.value);
  return { heapMB: MB(h.usedSize), buffersMB: MB(h.backingStorageSize || 0), gpuMB: MB(G.tex + G.buf + G.rb), gpuPeakMB: MB(G.peak), nodes: d.nodes, listeners: d.jsEventListeners };
}

/* a save with this tier picked and the start screen behind it, made by the game itself */
async function saveFor(b, tier, seen) {
  const c = await b.newContext(phone({ serviceWorkers: "block" })), p = await c.newPage(); await c.addInitScript(inPage, 0); await p.goto(SITE);
  await p.waitForFunction(() => window.__sb.garage, null, { timeout: 120000 });
  const s = await p.evaluate(([t, seen, name]) => {
    S.gfx = t; S.gfxAuto = false; if (seen) { S.seen = S.firstFireDone = S.tourDone = true; S.mode = "sandbox"; const q = SIM.PRESETS.find(x => x.name === name); S.cfg = Object.assign({}, SIM.DEFAULT_CFG, q.cfg); S.name = q.name; S.profileId = q.id; }
    save(); return localStorage.getItem("pew2-save");
  }, [tier, seen, ENGINE]);
  await c.close(); return { cookies: [], origins: [{ origin: SITE.slice(0, -1), localStorage: [{ name: "pew2-save", value: s }] }] };
}
const allIn = () => typeof ENGINE_VIS !== "undefined" && ENGINE_VIS.scenesReady() && SIM.simLateOk && LATE.ok;

/* ---------- size ---------- */
function size() {
  const o = {}; let raw = 0, gz = 0;
  for (const f of ["index.html", "scenes.js", "app-late.js", "sim-late.js"]) { const b = fs.readFileSync(path.join(ROOT, f)), z = zlib.gzipSync(b, { level: 9 }).length; o[f] = { raw: b.length, gzip: z }; raw += b.length; gz += z; }
  o.code = { raw, gzip: gz };
  for (const d of ["models", "sounds", "tex"]) { let n = 0, s = 0; (function walk(p) { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) walk(q); else { n++; s += fs.statSync(q).size; } } })(path.join(ROOT, d)); o[d] = { files: n, raw: s }; }
  return o;
}

/* ---------- load ---------- */
async function visit(ctx, slow) {
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), from = reqs.length;
  await cdp.send("Network.enable");
  if (slow) { await cdp.send("Network.emulateNetworkConditions", NET); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU }); }
  await p.goto(SITE, { waitUntil: "commit" });
  await p.waitForFunction(() => window.__sb.garage, null, { timeout: 180000 });
  if (from === reqs.length && !await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.controller)) throw new Error("the page did not come from this script's server");   /* a next visit can open wholly from the offline copy */
  const upTo = reqs.length;
  await p.waitForFunction(allIn, null, { timeout: 180000 });
  const t = await p.evaluate(() => { const f = performance.getEntriesByName("first-contentful-paint")[0]; return { paint: f ? f.startTime : 0, garage: __sb.garage, all: performance.now(), blocked: __sb.long }; });
  if (slow) { await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); }
  await settle(3000);
  const page = reqs.slice(from).filter(r => !r.sw), first = reqs.slice(from, upTo).filter(r => !r.sw), sw = reqs.slice(from).filter(r => r.sw), sum = a => a.reduce((x, r) => x + r.bytes, 0);
  const m = await memory(cdp), missing = page.filter(r => r.status !== 200).map(r => r.url);
  await p.close();
  return { t, req0: first.length, kb0: KB(sum(first)), req: page.length, kb: KB(sum(page)), swReq: sw.length, swKb: KB(sum(sw)), m, missing, list: page.map(r => r.url.split("?")[0] + " " + r.bytes) };
}
function sumUp(vs) {
  const sec = k => { const s = spread(vs.map(v => v.t[k] / 1000)); return { median: +s.median.toFixed(2), min: +s.min.toFixed(2), max: +s.max.toFixed(2) }; };
  return { firstPaintS: sec("paint"), garageS: sec("garage"), everythingS: sec("all"), blockedS: sec("blocked"), beforeGarage: { requests: median(vs.map(v => v.req0)), KB: median(vs.map(v => v.kb0)) },
    total: { requests: median(vs.map(v => v.req)), KB: median(vs.map(v => v.kb)) }, offlineCopy: { requests: median(vs.map(v => v.swReq)), KB: median(vs.map(v => v.swKb)) }, memory: vs[Math.floor(vs.length / 2)].m };
}
async function load(b) {
  const o = {};
  for (const tier of TIERS) {
    /* a real first visit on a phone is always Lite; Full and Ultra are an empty cache with that tier already picked in the save */
    const state = tier === "lite" ? undefined : await saveFor(b, tier, false), first = [], back = [];
    for (let i = 0; i < RUNS; i++) {
      const c = await b.newContext(phone({ storageState: state })); await c.addInitScript(inPage, 0);
      first.push(await visit(c, true)); if (first[i].missing.length) log("  missing:", first[i].missing.join(" "));
      back.push(await visit(c, true)); await c.close();
      log(`load ${tier} ${i + 1}/${RUNS}: first ${(first[i].t.garage / 1000).toFixed(1)} s, return ${(back[i].t.garage / 1000).toFixed(1)} s`);
    }
    o[tier] = { first: sumUp(first), return: sumUp(back), downloads: first[0].list.map(x => x.split(" ")).map(([u, n]) => [u, KB(+n)]).sort((x, y) => y[1] - x[1]).slice(0, 25) };
  }
  return o;
}

/* ---------- scene ---------- */
/* get an event under way: a second tap where the first only entered the night, and the driver's own start button */
function begin() {
  if (!testing) return document.getElementById("runTest").click();
  const id = { bog: "bogBtn", salt: "saltBtn" }[S.env.testType], b = id && document.getElementById(id); if (!b || !/START/.test(b.textContent)) return;
  for (const e of ["pointerdown", "pointerup"]) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 1 })); b.click();
}
/* end a long run the way a player would: its Skip button, or retire from the 24 Hours */
function wrapUp() { for (const b of document.querySelectorAll("#tab-events button")) if (b.offsetParent && !b.disabled && /skip|retire/i.test(b.textContent)) b.click(); }
const EVENTS = ["drag", "bracket", "pull_sled", "bog", "road", "race24", "salt", "boat", "hill", "oval"];
async function open(b, tier, state) {
  const c = await b.newContext(phone({ serviceWorkers: "block", storageState: state })), errs = [];
  await c.addInitScript(inPage, 7);
  const p = await c.newPage(); p.on("pageerror", e => errs.push(e.message)); p.on("crash", () => log("  the page crashed")); p.on("dialog", d => d.accept());
  await p.clock.install({ time: new Date("2026-06-15T14:00:00") });
  await p.goto(SITE); await p.waitForFunction(() => window.__sb.garage, null, { timeout: 180000, polling: 200 });
  await p.waitForFunction(allIn, null, { timeout: 120000, polling: 200 }); await settle();
  await p.evaluate(() => { document.getElementById("intro").style.display = "none"; ENGINE_VIS.setSaver(false); for (const k of ["drag", "pull", "bog", "boat", "salt", "hill", "oval", "e24"]) S.env[k + "Drive"] = "auto"; S.env.boatCls = "jet"; S.env.e24Spd = 1; });
  await p.clock.pauseAt(new Date("2026-06-15T18:00:00"));
  const g = { p, c, errs, cdp: await c.newCDPSession(p),
    /* run the pretend clock on by s seconds, drawing one frame in `every` */
    async go(s, every = 0) { await p.evaluate(n => { __sb.draw = n; }, every); for (let t = 0; t < s - 1e-6; t += 0.5) await p.clock.runFor(Math.round(Math.min(0.5, s - t) * 1000)); },
    /* let late files land and be built. Always the same number of steps, waiting on the real clock in between: a step more or less
       and a race would be at a different spot in the next picture */
    async land(steps = 6) { for (let i = 0; i < steps; i++) { await g.go(0.5); await settle(600); } },
    /* run on to the next even 4 seconds, so whatever comes next always starts on the same tick */
    async sync() { await p.clock.runFor(4000 - Math.round(await p.evaluate(() => { __sb.draw = 0; return performance.now(); })) % 4000); },
    async take(n = 3) { await p.evaluate(() => { __sb.rec.length = 0; __sb.draw = 1; }); for (let i = 0; i < 60 && await p.evaluate(() => __sb.rec.length) < n; i++) await p.clock.runFor(34); return p.evaluate(() => { const r = __sb.rec.slice(); __sb.draw = 0; return r; }); },
    async shot(n) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + ".png"), scale: "css", animations: "allow", timeout: 120000 }); } } };
  return g;
}
async function scene(b) {
  const o = {}, want = ONLY ? ONLY.split(",") : ["garage", "dyno", ...EVENTS];
  for (const tier of TIERS) {
    const state = await saveFor(b, tier, true); o[tier] = {};
    for (const ev of want) {   /* a fresh page for each, so one scene's leftovers don't count against the next */
      const t0 = Date.now(), g = await open(b, tier, state), p = g.p, rec = [];
      const sample = async () => { const r = await g.take(); rec.push(...r); };
      await g.sync(); await p.evaluate(() => { __sb.seed(11); ENGINE_VIS._cam(0.72, 1.06, 1); }); await g.land();
      let setup = null, state1 = "";
      const facts = a => ({ calls: median(a.map(r => r[0])), callsMax: Math.max(...a.map(r => r[0])), triangles: median(a.map(r => r[1])), trianglesMax: Math.max(...a.map(r => r[1])), jsMs: +median(a.map(r => r[2])).toFixed(1) });
      if (ev === "garage") { rec.push(...await g.take(16)); /* a still garage reuses its shadows for a few frames, so look at more than three */ await g.shot(tier + "-garage"); }
      else if (ev === "dyno") {
        await p.evaluate(() => { showTab("test"); S.env.testType = "pull"; document.getElementById("runTest").click(); });
        for (let s = 0; s < 4; s++) { await g.go(0.8); await sample(); if (s === 1) await g.shot(tier + "-dyno"); }
      } else {
        await g.sync(); await p.evaluate(t => { __sb.seed(13); showTab("events"); evhubEnter(t, true); }, ev); await g.go(1); await g.land(); await p.evaluate(() => stgSoon()); await sample(); setup = facts(rec); rec.length = 0; await g.shot(tier + "-" + ev + "-setup");
        await g.sync(); await p.evaluate(() => { __sb.seed(17); document.getElementById("runTest").click(); }); await g.go(1); await g.land(3);
        for (let i = 0; i < 2; i++) { await p.evaluate(begin); await g.go(1); }   /* bracket night asks twice; the bog and the salt wait for a tap */
        state1 = await p.evaluate(() => testing + " " + ENGINE_VIS.eventScene());
        for (let s = 0; s < 8; s++) { await g.go(2); await sample(); if (s === 1 || s === 5) await g.shot(tier + "-" + ev + "-run" + (s === 1 ? 1 : 2)); }
      }
      const f = facts(rec), m = await memory(g.cdp), st = await p.evaluate(() => __sb.stat());
      o[tier][ev] = Object.assign({}, f, setup ? { setup } : {}, st, m);
      log(`${tier} ${ev} ${((Date.now() - t0) / 1000).toFixed(0)} s: ${f.calls} calls (max ${f.callsMax}), ${KB(f.triangles * 1024 / 1000)}k tris, GPU ${m.gpuMB} MB, heap ${m.heapMB} MB ${state1}${g.errs.length ? " ERRORS " + g.errs.slice(0, 3).join(" | ") : ""}`);
      await g.c.close();
    }
  }
  return o;
}

/* ---------- soak ---------- */
async function soak(b) {   /* one frame in 180 is drawn: enough for every texture and mesh to be uploaded, and memory is all this looks at */
  const o = {};
  for (const tier of TIERS) {
    const g = await open(b, tier, await saveFor(b, tier, true)), p = g.p, laps = [], t0 = Date.now(); let played = 0;
    const go = async (s, e) => { await g.go(s, e); played += s; };
    const home = async () => { await p.evaluate(() => { __sb.seed(23); if (typeof EH !== "undefined" && EH.t) evhubLeave(); const q = SIM.PRESETS.find(x => x.id === __sb.id) || SIM.PRESETS.find(x => x.id === S.profileId); __sb.id = q.id; showTab("build"); benchPut(Object.assign({}, SIM.DEFAULT_CFG, q.cfg), { name: q.name, prof: q.id }); }); await go(2, 15); await g.land(); };
    const mark = async () => { await home(); laps.push(Object.assign({ min: +(played / 60).toFixed(1) }, await memory(g.cdp), await p.evaluate(() => __sb.stat()))); log(`soak ${tier} ${laps.length - 1}: ${JSON.stringify(laps[laps.length - 1])} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); };
    await mark();
    for (let lap = 0; played < MINUTES * 60 - 90; lap++) {
      for (const t of ["test", "analysis", "shop", "events", "build"]) { await p.evaluate(t => showTab(t), t); await go(3, 180); }
      for (const id of ["sbc350", null, null]) { await p.evaluate(([id, k]) => { const L = SIM.PRESETS, q = L.find(x => x.id === id) || L[(k * 7 + 3) % L.length]; benchPut(Object.assign({}, SIM.DEFAULT_CFG, q.cfg), { name: q.name, prof: q.id }); }, [id, lap * 2 + (id ? 0 : laps.length)]); await go(4, 180); }
      await home();
      await p.evaluate(() => { showTab("test"); S.env.testType = "pull"; document.getElementById("runTest").click(); }); await go(8, 180);
      for (const ev of EVENTS.filter(e => e !== "bracket")) {   /* bracket night is the drag strip again */
        await p.evaluate(t => { showTab("events"); evhubEnter(t, true); }, ev); await go(3, 60);
        for (let i = 0; i < 3; i++) { await p.evaluate(begin); await go(1, 180); }
        await go(15, 180);
        for (let i = 0; i < 25 && await p.evaluate(() => testing); i++) { await p.evaluate(wrapUp); await go(3, 180); }
        if (await p.evaluate(() => testing)) log(`  ${ev} is still running at ${Math.round(played)} s`);
        await go(4, 180); await p.evaluate(() => { if (EH.t) evhubLeave(); });
      }
      await mark();
    }
    o[tier] = { laps, errors: g.errs }; await g.c.close();
  }
  return o;
}

/* ---------- pictures: how much of each differs (decoded and compared in the browser) ---------- */
async function diff(b, A, B) {
  const p = await b.newPage(), o = {}, uri = f => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  for (const f of fs.readdirSync(A).filter(f => f.endsWith(".png") && fs.existsSync(path.join(B, f)))) {
    o[f.slice(0, -4)] = await p.evaluate(async ([x, y]) => {
      const px = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
      const a = await px(x), b = await px(y); if (a.width !== b.width || a.height !== b.height) return { size: "differs" };
      let n = 0, sum = 0, max = 0; for (let i = 0; i < a.data.length; i += 4) { const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])); if (d > 8) n++; sum += d; max = Math.max(max, d); }
      return { changedPct: +(400 * n / a.data.length).toFixed(3), mean: +(4 * sum / a.data.length).toFixed(3), max };
    }, [uri(path.join(A, f)), uri(path.join(B, f))]);
  }
  return o;
}
function compare(A, B) {
  const flat = (o, k = "", r = {}) => { for (const i in o) { const v = o[i], n = k ? k + "." + i : i; if (typeof v === "number") r[n] = v; else if (v && typeof v === "object" && !/downloads|laps\.\d+\.min/.test(n)) flat(v, n, r); } return r; };
  const a = flat(JSON.parse(fs.readFileSync(A, "utf8"))), b = flat(JSON.parse(fs.readFileSync(B, "utf8"))); let n = 0;
  for (const k in a) if (k in b && a[k] !== b[k]) { n++; console.log(`${k}: ${a[k]} -> ${b[k]}${a[k] ? " (" + (b[k] >= a[k] ? "+" : "") + (100 * (b[k] / a[k] - 1)).toFixed(1) + "%)" : ""}`); }
  console.log(n ? n + " numbers moved" : "nothing moved");
}

(async () => {
  if (CMD === "compare") return compare(argv[1], argv[2]);
  if (!["size", "load", "scene", "soak", "diff"].includes(CMD)) { console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].split("\n").slice(1).join("\n")); process.exit(1); }
  let res;
  if (CMD === "size") res = size();
  else {
    const srv = await serve(), b = await browser(srv.address().port);
    try { res = CMD === "diff" ? await diff(b, argv[1], argv[2]) : await { load, scene, soak }[CMD](b); } finally { await b.close(); srv.close(); }
  }
  if (OUT) {
    const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {}, v = /const VERSION="([\d.]+)"/.exec(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"));
    all.version = v ? v[1] : ""; const merge = (x, y) => { for (const k in y) if (x[k] && typeof x[k] === "object" && !Array.isArray(y[k]) && typeof y[k] === "object" && !("median" in y[k])) merge(x[k], y[k]); else x[k] = y[k]; };
    all[CMD] = all[CMD] || {}; merge(all[CMD], res); fs.writeFileSync(OUT, JSON.stringify(all, null, 1) + "\n");
  } else console.log(JSON.stringify(res, null, 1));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
