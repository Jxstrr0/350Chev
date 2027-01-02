#!/usr/bin/env node
/* Prairie Engine Works: build index.html from src/.
 *
 *   Edit src/, run `node build.js`, commit both src/ and index.html. Never hand-edit index.html.
 *
 *   node build.js                 concatenate the files listed in src/manifest.txt into index.html (and the three background files,
 *                                 scenes.js, app-late.js and sim-late.js), then write sw.js (the PWA service worker)
 *   node build.js --check         exit 1 if index.html, scenes.js, app-late.js, sim-late.js or sw.js is not exactly what src/ builds (names the first differing src file)
 *                                 both also refuse a script block that does not compile, or that declares a function twice
 *   node build.js --where index.html:1234:56
 *                                 the src file and line behind a place in a shipped file (file:line:column, as an error on the live
 *                                 site gives it). Run it on the same version as the error came from.
 *   node build.js --absorb <edited.html> <base.html>
 *                                 port a branch that still edits the old single-file index.html: diff base -> edited,
 *                                 write each hunk into the src file that holds those lines, rebuild, verify byte for byte
 *   node build.js --split <cuts.txt> [--force]
 *                                 one-off helper that sliced index.html into src/ (cuts.txt: "<first line> <src path>" per row)
 *
 * The build is plain byte concatenation: no wrappers, no reformatting, line endings and the (missing) final newline pass
 * through as they are. Every check runs on that plain build. Only then, as the last step, tools/shrink.js squeezes the four files a
 * browser downloads: no comments or spare spaces, short names inside functions (since 1.76.240.0). Files are slices of one page, so a .js file may open or close mid-IIFE and the first/last file of
 * each <script> block carries the <script>/</script> line. File map and workflow: src/README.md.
 * Last of all the build writes the page policy's script fingerprints into the shipped page's Content-Security-Policy tag (policyStamp,
 * since 1.76.171.3): one per inline <script> block and one for app-late.js. They are never written in src/.
 *
 * Merge conflict in index.html: resolve the conflict in src/ (never hand-merge index.html), then rebuild. Once src/ has no
 * conflicts, `git checkout --theirs index.html && node build.js` is fine: the build overwrites it either way.
 * Nothing to install (node >= 14; terser is a file in tools/vendor/); --absorb also calls `git` for the diff.
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = __dirname, SRC = path.join(ROOT, "src"), OUT = path.join(ROOT, "index.html"), MAN = path.join(SRC, "manifest.txt");
const NL = 10;
const { shrinkFile, plainLine } = require("./tools/shrink.js");
/* the one lazy chunk: the event scenes. Manifest lines "scenes.js: <path>" go into it; the page fetches it once the garage is up and
   runs it inside the ENGINE_VIS closure (src/vis/scn.js). It is not a script the page could load with a tag: it only makes sense there. */
const CHUNK = "scenes.js", CHUNK_OUT = path.join(ROOT, CHUNK), INCHUNK = new Set();
/* the second lazy file: app code the garage does not need at first paint (since 1.76.136.0). Manifest lines "app-late.js: <path>" go
   into it; the page fetches it once the garage is up and runs it as a classic <script> (src/app/late.js), so it joins the page's
   top-level names. Checks: lintLate below. */
const LATE = "app-late.js", LATE_OUT = path.join(ROOT, LATE), INLATE = new Set();
/* the third lazy file: event physics the garage does not need (since 1.76.138.0). Manifest lines "sim-late.js: <path>" go into it;
   the app fetches it once the garage is up (src/app/simlate.js) and ENGINE_SIM runs it inside its own closure (simLateRun in
   src/sim/tunemap.js), the way scenes.js runs inside ENGINE_VIS. Checks: lintSimLate below. */
const SIMC = "sim-late.js", SIMC_OUT = path.join(ROOT, SIMC), INSIM = new Set();

function die(msg, code) { console.error("build.js: " + msg); process.exit(code || 1); }

function manifest() {
  if (!fs.existsSync(MAN)) die("missing " + path.relative(ROOT, MAN));
  const list = fs.readFileSync(MAN, "utf8").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => {
    const m = l.match(/^([\w.-]+):\s*(\S+)$/);   /* "scenes.js: vis/strip.js" = this file goes into scenes.js, not the page */
    if (m) { if (m[1] === CHUNK) INCHUNK.add(m[2]); else if (m[1] === LATE) INLATE.add(m[2]); else if (m[1] === SIMC) INSIM.add(m[2]); else die("manifest: unknown output file " + m[1] + " (only " + CHUNK + ", " + LATE + " or " + SIMC + ")"); return m[2]; }
    return l;
  });
  const seen = new Set();
  for (const p of list) { if (seen.has(p)) die("manifest lists " + p + " twice"); seen.add(p); }
  return list;
}

/* every source file under src/ must be in the manifest (a new file nobody listed would silently drop out of the build) */
function orphans(list) {
  const want = new Set(list), out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name), r = path.relative(SRC, f).split(path.sep).join("/");
      if (e.isDirectory()) walk(f);
      else if (r !== "manifest.txt" && !/\.md$/i.test(r) && !want.has(r)) out.push(r);
    }
  })(SRC);
  return out;
}

const MARK = /^(<<<<<<<|>>>>>>>) /m;
/* parts() = the files that make index.html; chunkParts() = the ones that make scenes.js; lateParts() = the ones that make app-late.js;
   simParts() = the ones that make sim-late.js */
function parts(list) { return allParts(list).filter(x => !INCHUNK.has(x.p) && !INLATE.has(x.p) && !INSIM.has(x.p)); }
function chunkParts(list) { return allParts(list).filter(x => INCHUNK.has(x.p)); }
function lateParts(list) { return allParts(list).filter(x => INLATE.has(x.p)); }
function simParts(list) { return allParts(list).filter(x => INSIM.has(x.p)); }
let ALL = null;
function allParts(list) {
  if (ALL && !list) return ALL;
  list = list || manifest();
  const lost = orphans(list);
  if (lost.length) die("src files not in src/manifest.txt (add them or delete them): " + lost.join(", "));
  return list.map((p, i) => {
    const f = path.join(SRC, p);
    if (!fs.existsSync(f)) die("manifest lists src/" + p + " but the file does not exist");
    const b = fs.readFileSync(f);
    if (!b.length) die("src/" + p + " is empty");
    if (i < list.length - 1 && b[b.length - 1] !== NL) die("src/" + p + " must end with a newline (it is not the last file)");
    if (MARK.test(b.toString("latin1"))) die("src/" + p + " has merge-conflict markers; resolve them first");
    return { p, b };
  });
}
function version() {
  const vf = fs.readdirSync(path.join(SRC, "app")).map(n => path.join(SRC, "app", n)).find(f => /const VERSION="/.test(fs.readFileSync(f, "latin1")));
  return vf ? fs.readFileSync(vf, "latin1").match(/const VERSION="([^"]+)"/)[1] : "0";
}
/* scenes.js: a tag line carrying the version (the loader refuses a copy from another version), the scene files byte for byte, then one
   line that hands the core the functions it calls (SCN_NAMES in src/vis/scn.js) */
function scnNames(page) { const m = page.toString("latin1").match(/^var SCN_NAMES="([^"]*)"\.split\(" "\);$/m); if (!m) die("src/vis/scn.js: the SCN_NAMES line is missing"); return m[1].split(" ").filter(Boolean); }
function buildChunk(page) {
  const names = scnNames(page);
  return Buffer.concat([Buffer.from("/*pew-scenes " + version() + "*/\n")].concat(chunkParts().map(x => x.b),
    [Buffer.from(";({" + names.map(n => n + ":" + n).join(",") + "})\n//# sourceURL=" + CHUNK + "\n")]));
}
/* the chunk must compile, must not redeclare a core function, and the core's list of scene functions must be right */
function lintChunk(ps, page, chunk) {
  const vm = require("vm"), names = scnNames(page), src = chunk.toString("latin1"), cps = chunkParts();
  try { new vm.Script('"use strict";(function(){' + src + "\n})", { filename: CHUNK }); }
  catch (e) { const ln = +((e.stack || "").match(/scenes\.js:(\d+)/) || [0, 1])[1]; let at = 1; for (const x of cps) { const n = lines(x.b).length; if (ln - 1 <= at + n - 1) die(CHUNK + " does not compile: " + e.message + "\n  at src/" + x.p + " line " + (ln - at)); at += n; } die(CHUNK + " does not compile: " + e.message); }
  const core = ps.filter(x => x.p.startsWith("vis/")).map(x => x.b.toString("latin1")).join("");
  const coreFns = new Set([...core.matchAll(/^function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map(m => m[1]));
  const coreVars = new Set([...core.matchAll(/^var\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]).concat([...coreFns]));
  const code = core.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|\s)\/\/[^\n]*/g, "$1");
  const decl = new Map();
  for (const x of cps) for (const m of x.b.toString("latin1").matchAll(/^(?:function\s+([A-Za-z_$][\w$]*)\s*\(|var\s+([A-Za-z_$][\w$]*))/gm)) {
    const n = m[1] || m[2];
    if (coreVars.has(n) && !names.includes(n)) die("src/" + x.p + " declares " + n + " at the top level, and so does the page's 3D code: inside " + CHUNK + " that is a separate copy, not the same variable. Rename one.");
    if (m[1] && coreFns.has(n)) die("function " + n + " is declared in the page and again in " + CHUNK + " (src/" + x.p + ")");
    if (m[1] && decl.has(n)) die("function " + n + " is declared twice in " + CHUNK + ": src/" + decl.get(n) + " and src/" + x.p);
    decl.set(n, x.p);
  }
  const esc = n => n.replace(/\$/g, "\\$");
  for (const n of names) if (!new RegExp("^(?:function\\s+" + esc(n) + "\\s*\\(|var\\s[^\\n]*(?<![\\w$.])" + esc(n) + "(?![\\w$]))", "m").test(src)) die("SCN_NAMES (src/vis/scn.js) lists " + n + ", which no scene file declares at the top level");
  const want = "var " + names.join(", ") + ";", take = "function scnTake(o){ " + names.map(n => n + "=o." + n + ";").join(" ") + " }";
  const miss = [...decl.keys()].filter(n => !names.includes(n) && new RegExp("(?<![\\w$.])" + esc(n) + "(?![\\w$])(?!\\s*:\\s*function)").test(code)   /* "name: function" is an ENGINE_VIS method of the same name, not a use */);
  if (miss.length) die("the page's 3D code uses " + miss.join(", ") + " from " + CHUNK + " (src/" + decl.get(miss[0]) + "): add " + (miss.length > 1 ? "them" : "it") + " to SCN_NAMES in src/vis/scn.js");
  if (!core.includes("\n" + want + "\n") || !core.includes("\n" + take + "\n")) die("src/vis/scn.js: the two lines under SCN_NAMES are out of step with it. They must read:\n" + want + "\n" + take);
}
/* app-late.js: a tag line carrying the version (the loader refuses a copy from another version), the late files byte for byte, then
   one line that tells the loader the whole file ran (a script that throws part way leaves it unset) */
function buildLate() {
  return Buffer.concat([Buffer.from("/*pew-late " + version() + "*/\n")].concat(lateParts().map(x => x.b),
    [Buffer.from(";window.__pewLate=1;\n//# sourceURL=" + LATE + "\n")]));
}
/* LATE_FNS in src/app/late.js: the late functions the page may call (stand-ins until the file has run) */
function lateFns(ps) {
  const m = ps.map(x => x.b.toString("latin1")).join("").match(/^const LATE_FNS=\{([^}]*)\};/m);
  if (!m) die("src/app/late.js: the LATE_FNS line is missing");
  return [...m[1].replace(/"(?:[^"\\]|\\.)*"/g, '""').matchAll(/([A-Za-z_$][\w$]*)\s*:/g)].map(x => x[1]);   /* keys only: "toast:..." in a value is not a name */
}
const TOPDECL = /^(?:async\s+)?(?:function\s*\*?\s*|const\s+|let\s+|var\s+|class\s+)([A-Za-z_$][\w$]*)/gm;
/* comments become blank lines and string literals empty quotes, so a name is only found where it is code (line numbers kept) */
function codeOnly(t) {
  return t.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'\\])\/\/[^\n]*/g, "$1")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""').replace(/'(?:[^'\\\n]|\\.)*'/g, "''");
}
/* app-late.js must:
   - compile as a classic script;
   - declare no top-level name the page also declares. V8 itself checks this: every page <script> block, then app-late.js, is run in
     one sandbox with a "throw" in front, so only the declarations happen (exactly as in a browser) and nothing executes. A let/const
     clash is a SyntaxError there; a function that would quietly replace a page function or var is caught by name;
   - declare every LATE_FNS name as a top-level function;
   - not be used by the page except through LATE_FNS, or behind a typeof guard on the same line (the name does not exist until it lands). */
function lintLate(ps, page, late) {
  const vm = require("vm"), src = late.toString("latin1"), lps = lateParts();
  try { new vm.Script(src, { filename: LATE }); }
  catch (e) { const ln = +((e.stack || "").match(/app-late\.js:(\d+)/) || [0, 1])[1]; let at = 1; for (const x of lps) { const n = lines(x.b).length; if (ln - 1 <= at + n - 1) die(LATE + " does not compile: " + e.message + "\n  at src/" + x.p + " line " + (ln - at)); at += n; } die(LATE + " does not compile: " + e.message); }
  const ctx = vm.createContext({}), txt = page.toString("latin1"), re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(txt))) { try { vm.runInContext("throw 0;" + m[1], ctx); } catch (e) { if (e !== 0) die("internal: a page script block failed to set up in the sandbox: " + e.message); } }
  try { vm.runInContext("throw 0;" + src, ctx); } catch (e) { if (e !== 0) die(LATE + " declares a top-level name the page already declares: " + e.message + "\n  Rename it in " + lps.map(x => "src/" + x.p).join(" or ")); }
  const fns = lateFns(ps), app = ps.filter(x => x.p.startsWith("app/"));
  const pageFn = new Map();
  for (const x of app) for (const d of x.b.toString("latin1").matchAll(/^(?:async\s+)?(?:function\s*\*?\s*|var\s+)([A-Za-z_$][\w$]*)/gm)) pageFn.set(d[1], x.p);
  const decl = new Map();
  for (const x of lps) for (const d of x.b.toString("latin1").matchAll(TOPDECL)) {
    if (pageFn.has(d[1])) die("src/" + x.p + " declares " + d[1] + ", which src/" + pageFn.get(d[1]) + " declares too: in " + LATE + " it would quietly replace the page's. Rename one.");
    decl.set(d[1], x.p);
  }
  for (const n of fns) if (!new RegExp("^(?:async\\s+)?function\\s+" + n.replace(/\$/g, "\\$") + "\\s*\\(", "m").test(src)) die("LATE_FNS (src/app/late.js) lists " + n + ", which no " + LATE + " file declares as a top-level function");
  for (const x of app) {
    const L = codeOnly(x.b.toString("latin1")).split("\n");
    for (const [n, from] of decl) {
      if (fns.includes(n)) continue;
      const use = new RegExp("(?<![\\w$.])" + n.replace(/\$/g, "\\$") + "(?![\\w$])(?!\\s*:[^:])"), guard = new RegExp("typeof\\s+" + n.replace(/\$/g, "\\$") + "(?![\\w$])");
      L.forEach((l, i) => { if (use.test(l) && !guard.test(l)) die("src/" + x.p + " line " + (i + 1) + " uses " + n + " from " + LATE + " (src/" + from + "), which does not exist until that file has loaded.\n  Call it through LATE_FNS in src/app/late.js, or guard the line with typeof " + n + "."); });
    }
  }
}
/* sim-late.js: a tag line carrying the version, the physics files byte for byte, then one line that hands ENGINE_SIM the functions
   it exports from them (SIM_LATE in src/sim/tunemap.js: "name", or "export:local" for one exported under another name) */
function simLateList(page) {
  const m = page.toString("latin1").match(/^  var SIM_LATE = "([^"]*)"\.split\(" "\)/m);
  if (!m) die("src/sim/tunemap.js: the SIM_LATE line is missing");
  return m[1].split(" ").filter(Boolean).map(e => { const [k, l] = e.split(":"); return { k, l: l || k }; });
}
function buildSimLate(page) {
  const list = simLateList(page);
  return Buffer.concat([Buffer.from("/*pew-simlate " + version() + "*/\n")].concat(simParts().map(x => x.b),
    [Buffer.from(";({" + list.map(e => e.k + ":" + e.l).join(",") + "})\n//# sourceURL=" + SIMC + "\n")]));
}
/* the closure's own declarations (two-space indent: the physics files are the body of the ENGINE_SIM function), with the
   other names of a "const a = 1, b = 2" line */
function simDecls(txt) {
  const out = [];
  for (const l of codeOnly(txt).split("\n")) {
    const m = l.match(/^ {2}(?:async\s+)?(?:function\s*\*?\s*|const\s+|let\s+|var\s+|class\s+)([A-Za-z_$][\w$]*)/);
    if (!m) continue;
    out.push(m[1]);
    if (/^\s*(?:const|let|var)\s/.test(l)) { let d = 0; for (let i = 0; i < l.length; i++) { const c = l[i]; if ("([{".includes(c)) d++; else if (")]}".includes(c)) d--; else if (c === "," && d === 0) { const mm = l.slice(i + 1).match(/^\s*([A-Za-z_$][\w$]*)\s*=/); if (mm) out.push(mm[1]); } } }
  }
  return out;
}
/* sim-late.js must compile (strict, inside a function, as ENGINE_SIM runs it); must not declare a name the page's physics declares
   (inside the eval that would be a second copy, not the same thing); the page's physics must not use any of its names (they do not
   exist there until it lands, and then only through the export); and every SIM_LATE function must be declared in it. */
function lintSimLate(ps, page, sl) {
  const vm = require("vm"), src = sl.toString("latin1"), sps = simParts(), list = simLateList(page);
  try { new vm.Script('"use strict";(function(){' + src + "\n})", { filename: SIMC }); }
  catch (e) { const ln = +((e.stack || "").match(/sim-late\.js:(\d+)/) || [0, 1])[1]; let at = 1; for (const x of sps) { const n = lines(x.b).length; if (ln - 1 <= at + n - 1) die(SIMC + " does not compile: " + e.message + "\n  at src/" + x.p + " line " + (ln - at)); at += n; } die(SIMC + " does not compile: " + e.message); }
  const core = ps.filter(x => x.p.startsWith("sim/"));
  const coreDecl = new Map();
  for (const x of core) for (const n of simDecls(x.b.toString("latin1"))) coreDecl.set(n, x.p);
  const decl = new Map();
  for (const x of sps) for (const n of simDecls(x.b.toString("latin1"))) {
    if (coreDecl.has(n)) die("src/" + x.p + " declares " + n + ", and so does src/" + coreDecl.get(n) + ": inside " + SIMC + " that is a second copy, not the same thing. Rename one.");
    if (decl.has(n)) die(n + " is declared twice in " + SIMC + ": src/" + decl.get(n) + " and src/" + x.p);
    decl.set(n, x.p);
  }
  for (const x of core) {
    const L = codeOnly(x.b.toString("latin1")).split("\n");
    for (const [n, from] of decl) {
      const use = new RegExp("(?<![\\w$.])" + n.replace(/\$/g, "\\$") + "(?![\\w$])(?!\\s*:[^:])");
      L.forEach((l, i) => { if (use.test(l)) die("src/" + x.p + " line " + (i + 1) + " uses " + n + " from " + SIMC + " (src/" + from + "), which the page's physics does not have.\n  Move the code that uses it into " + SIMC + " too, or keep " + n + " in the page."); });
    }
  }
  for (const e of list) if (!decl.has(e.l) || !new RegExp("^ {2}(?:async\\s+)?(?:function\\s+" + e.l + "\\s*\\(|const\\s+" + e.l + "\\s*=)", "m").test(src)) die("SIM_LATE (src/sim/tunemap.js) lists " + e.l + ", which no " + SIMC + " file declares as a top-level function");
}
function build(ps) { ps = ps || parts(); return Buffer.concat(ps.map(x => x.b)); }

/* ---- code swallowed by a comment (1.76.177.0): two lines joined into one put a statement after a //, and it never ran (First Fire's
   way back to your tab, the 24 Hours' sun). A trailing comment that ends in an assignment or a call and a semicolon is refused:
   put the code on its own line, or drop the semicolon if it really is a comment. ---- */
function swallowed(ps) {
  const inCode = /(?<![:"'\\/])\/\/\s(?!.*\/\/)(.*)$/, stmt = /[A-Za-z_$][\w$.\[\]]*(\s?=\s?[^=\s]|\([^)]*\))[^;]*;$/;
  for (const x of ps) if (/\.js$/.test(x.p)) x.b.toString("utf8").split("\n").forEach((l, i) => {
    if (/^\s*\/\//.test(l)) return;
    const m = inCode.exec(l); if (m && stmt.test(m[1])) die("src/" + x.p + " line " + (i + 1) + ": code after a // comment never runs: ..." + m[1].slice(-90));
  });
}
/* ---- lint the built page: every inline <script> must compile (vm.Script parses, runs nothing), and no block may declare the same
   column-0 function twice (the files are slices of one scope, so a second declaration silently replaces the first) ---- */
function lint(ps, out) {
  swallowed(allParts());
  const vm = require("vm"), txt = out.toString("latin1"), re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let m, n = 0;
  while ((m = re.exec(txt))) {
    const src = m[1], at = m.index + m[0].indexOf(src); n++;
    try { new vm.Script(src, { filename: "block" + n }); }
    catch (e) {
      const ln = +((e.stack || "").match(/block\d+:(\d+)/) || [0, 1])[1], off = at + src.split("\n").slice(0, ln - 1).join("\n").length + (ln > 1 ? 1 : 0), w = where(ps, off);
      die("script block " + n + " does not compile: " + e.message + "\n  at src/" + w.p + " line " + w.line + " (index.html line " + lineAt(out, off) + ")");
    }
    const seen = new Map(), dr = /^function\s+([A-Za-z_$][\w$]*)\s*\(/gm; let d;
    while ((d = dr.exec(src))) {
      const w = where(ps, at + d.index);
      if (seen.has(d[1])) die("function " + d[1] + " is declared twice in script block " + n + ": src/" + seen.get(d[1]) + " and src/" + w.p + " line " + w.line);
      seen.set(d[1], w.p + " line " + w.line);
    }
  }
  return n;
}
function sizes(ps, out, chunk, late, sl) {
  const zlib = require("zlib"), by = {};
  for (const x of ps) { const k = x.p.split("/")[0]; (by[k] = by[k] || []).push(x.b); }
  const row = (k, b) => k.padEnd(6) + String(b.length).padStart(9) + String(zlib.gzipSync(b, { level: 9 }).length).padStart(9);
  return ["       " + "raw".padStart(8) + "gzip".padStart(9)].concat(Object.keys(by).map(k => row(k, Buffer.concat(by[k])))).concat([row("page", out)], chunk ? [row("scenes", chunk)] : [], late ? [row("late", late)] : [], sl ? [row("simlt", sl)] : []).join("\n");
}

/* ---- sw.js: the service worker, generated so its cache name carries the version and a hash of everything it precaches ----
   PRECACHE = every file this build emits (index.html, scenes.js, app-late.js, sim-late.js: EMITTED) + manifest + icons.
   Any change to those bytes changes the hash, so sw.js changes, so browsers install it as an update (and show the "New version ready" bar). */
const SW_OUT = path.join(ROOT, "sw.js");
const EMITTED = ["index.html", CHUNK, LATE, SIMC];   /* files build.js writes besides sw.js; the service worker precaches each */
function precacheList() {
  const list = EMITTED.concat(["manifest.webmanifest"]);
  if (fs.existsSync(path.join(ROOT, "passport-stamp.html"))) list.push("passport-stamp.html");   /* the Longlight Passport bridge page: served from the cache, so offline it never falls back to the whole game in a hidden frame */
  const icons = path.join(ROOT, "icons");
  if (fs.existsSync(icons)) for (const f of fs.readdirSync(icons).sort()) if (/\.(png|svg|ico)$/i.test(f)) list.push("icons/" + f);
  return list;
}
function swSource(page) {
  const list = precacheList(), h = require("crypto").createHash("sha256");
  for (const f of list) { h.update(f + "\0"); h.update(f === "index.html" ? page : fs.readFileSync(path.join(ROOT, f))); h.update("\0"); }
  const hash = h.digest("hex").slice(0, 10);
  const ver = version();
  /* third-party scripts the page loads (three.js and its examples): kept in a separate, long-lived cache so the game also boots offline.
     <script src> tags plus the PEW_LIBS array in body.html (the post-processing addons a Lite phone loads on demand). */
  const txt = page.toString("latin1"), libs = txt.match(/PEW_LIBS=(\[[^\]]*\])/);
  const cdn = [...new Set([...txt.matchAll(/<script[^>]*\ssrc="(https:\/\/[^"]+)"/g)].map(m => m[1]).concat(libs ? JSON.parse(libs[1]) : []))];
  /* the fingerprints (SRI) the page checks those scripts against: the integrity="..." on a <script src> tag and the PEW_SRI table.
     The worker checks a library copy against the same fingerprint before it saves or serves it (see "sound" in the template). */
  const sri = {}, sriTbl = txt.match(/PEW_SRI=(\{[^}]*\})/);
  for (const m of txt.matchAll(/<script[^>]*\ssrc="(https:\/\/[^"]+)"[^>]*\sintegrity="([^"]+)"/g)) sri[m[1]] = m[2];
  if (sriTbl) Object.assign(sri, JSON.parse(sriTbl[1]));
  for (const u of Object.keys(sri)) if (!cdn.includes(u) || !/^sha(256|384|512)-[A-Za-z0-9+\/=]+$/.test(sri[u])) delete sri[u];
  return SW_TEMPLATE.replace("__SRI__", () => JSON.stringify(sri)).replace("__CACHE__", () => "pew-shell-v" + ver + "-" + hash).replace("__MEDIA__", () => "pew-media-v1-" + soundsHash()).replace("__PRECACHE__", () => JSON.stringify(list)).replace("__CDN__", () => JSON.stringify(cdn));
}
/* sounds/ and models/ are cached as they are fetched; the cache name carries a hash of the listings (names + sizes) so a replaced or added file retires the old cache.
   Sounds alone hash as they always did, so adding models/ only changes the name once. */
function soundsHash() {
  const h = require("crypto").createHash("sha256");
  for (const dir of ["sounds", "sounds/announcer", "sounds/amb", "sounds/crowd", "sounds/fx", "models", "tex", "sponsors", "banners"]) {   /* models/ (Full / Ultra props) and the announcer's lines are cached the same way */
    const d = path.join(ROOT, dir);
    if (fs.existsSync(d)) for (const n of fs.readdirSync(d).sort()) { const st = fs.statSync(path.join(d, n)); if (st.isFile()) h.update((dir === "sounds" ? "" : dir + "/") + n + "\0" + st.size + "\0"); }
  }
  return h.digest("hex").slice(0, 8);
}
const SW_TEMPLATE = `/* Prairie Engine Works service worker. GENERATED by build.js: do not edit (edit SW_TEMPLATE in build.js, then node build.js).
   App shell: cache-first from a cache named for this version + content hash; old shell caches are deleted on activate.
   A new version installs in the background and waits: the page shows "New version ready" and sends SKIP_WAITING when tapped.
   Same-origin sounds/ and models/ are cached as they are fetched (the cache name hashes those listings); three.js (CDN) and the Google fonts are cached
   cache-first in a long-lived cache. Only good (2xx, CORS-readable) responses are cached: an opaque or failed CDN reply must never stick.
   The library cache is v2: workers before 1.76.24.0 stored three.js opaque in v1, and the page now loads it with crossorigin, which an
   opaque copy fails. A worker that finds such a copy takes over at once instead of waiting, because that page cannot boot to offer it.
   1.76.142.2: a media file is saved once, under its plain address (anything after a "?" is ignored, and opening a file as a page
   saves nothing), so the cache can't be filled with copies of one file. A library is checked against the page's own fingerprint
   (SRI) before it is saved and before a saved copy is served: a copy that doesn't match is thrown out and fetched again, so one
   bad copy can't keep the game from starting on every visit. */
"use strict";
const CACHE = "__CACHE__", MEDIA = "__MEDIA__", LIBS = "pew-libs-v2";
const PRECACHE = __PRECACHE__, CDN = __CDN__;
const SRI = __SRI__;
/* true when these bytes match the fingerprint the page will check them against (or the page has none for this address) */
async function sound(url, r) {
  const want = SRI[url];
  if (!want) return true;
  try {
    const cut = want.indexOf("-"), alg = { sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" }[want.slice(0, cut)];
    const sum = new Uint8Array(await crypto.subtle.digest(alg, await r.clone().arrayBuffer()));
    let s = ""; for (const b of sum) s += String.fromCharCode(b);
    return btoa(s) === want.slice(cut + 1);
  } catch (_) { return true; }   /* no way to check here: leave it to the page, which checks every time */
}
const IS_MEDIA = /\\/(sounds|models|tex|sponsors|banners)\\//;
const LIB_HOSTS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
const BASE = new URL("./", self.location).pathname;
/* an opaque script in any library cache means the page that cache serves cannot load three.js (see above) */
async function brokenLibs() {
  try {
    for (const k of await caches.keys()) if (k.startsWith("pew-libs-")) {
      const l = await caches.open(k);
      for (const q of await l.keys()) if (/\.js$/.test(new URL(q.url).pathname)) { const r = await l.match(q); if (r && r.type === "opaque") return true; }
    }
  } catch (_) {}
  return false;
}
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    if (await brokenLibs()) self.skipWaiting();
    const c = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async f => {
      /* asked under the address the page was opened at, and checked with the server, not sent again when the browser already has these bytes */
      const r = await fetch(new Request(f === "index.html" ? "./" : f, { cache: "no-cache" }));
      if (!r.ok) throw new Error(f + " " + r.status);
      await c.put(f, r);
    }));
    const l = await caches.open(LIBS);   /* best effort: a CDN hiccup must not block the app from installing; the fetch handler fills gaps */
    await Promise.all(CDN.map(async u => { try { const h = await l.match(u); if (h && h.type !== "opaque" && await sound(u, h)) return; const r = await fetch(u, { mode: "cors" }); if (r.ok && await sound(u, r)) await l.put(u, r); } catch (_) {} }));
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("pew-") && k !== CACHE && k !== MEDIA && k !== LIBS) await caches.delete(k);
    /* scripts this build no longer loads (an old three.js, a dropped addon) leave the library cache; font files stay */
    try { const l = await caches.open(LIBS); for (const q of await l.keys()) if (/\.js$/.test(new URL(q.url).pathname) && !CDN.includes(q.url)) await l.delete(q); } catch (_) {}
    await self.clients.claim();
  })());
});
self.addEventListener("message", e => {
  const d = e.data;
  if (d && d.type === "SKIP_WAITING") self.skipWaiting();
  if (d && d.type === "KEEP" && Array.isArray(d.urls)) e.waitUntil(keep(d.urls));
});
/* the pictures, models and fonts the page fetched before the first worker took over: kept too, from the browser's own cache (src/app/pwa.js) */
async function keep(urls) {
  for (const x of urls.slice(0, 200)) try {
    const u = new URL(x), own = u.origin === self.location.origin;
    if (own ? !u.pathname.startsWith(BASE) || !IS_MEDIA.test(u.pathname) : !LIB_HOSTS.includes(u.hostname)) continue;
    const key = own ? u.origin + u.pathname : u.href;
    if (await (await caches.open(own ? MEDIA : LIBS)).match(key)) continue;
    const r = await fetch(key, { mode: "cors", cache: "force-cache" });
    if (r.status === 200 && await sound(key, r)) await put(own ? MEDIA : LIBS, key, r);
  } catch (_) {}
}
async function put(name, q, r) { try { const c = await caches.open(name); await c.put(q, r); } catch (_) {} }
self.addEventListener("fetch", e => {
  const q = e.request;
  if (q.method !== "GET") return;
  const u = new URL(q.url);
  if (u.origin === self.location.origin) {
    if (!u.pathname.startsWith(BASE)) return;
    const shell = q.mode === "navigate" && (u.pathname === BASE || u.pathname === BASE + "index.html");
    e.respondWith((async () => {
      const hit = await (await caches.open(CACHE)).match(shell ? "index.html" : q, { ignoreSearch: true });
      if (hit) return hit;
      const m = await (await caches.open(MEDIA)).match(q, { ignoreSearch: true });
      if (m) return m;
      try {
        const r = await fetch(q);
        /* saved once, under the plain address: never for a page navigation, and whatever follows a "?" is dropped */
        if (r.status === 200 && !q.headers.has("range") && q.mode !== "navigate" && IS_MEDIA.test(u.pathname)) e.waitUntil(put(MEDIA, u.origin + u.pathname, r.clone()));
        return r;
      } catch (err) {
        if (q.mode === "navigate") { const h = await (await caches.open(CACHE)).match("index.html"); if (h) return h; }
        throw err;
      }
    })());
  } else if (LIB_HOSTS.includes(u.hostname)) {
    e.respondWith((async () => {
      const l = await caches.open(LIBS), hit = await l.match(q);
      if (hit && (hit.type !== "opaque" || q.mode === "no-cors")) {   /* an opaque copy would fail a crossorigin script */
        if (hit.type === "opaque" || await sound(q.url, hit)) return hit;
        await l.delete(q);   /* the saved copy no longer matches its fingerprint: the page would refuse it, so fetch a fresh one */
      }
      const r = await fetch(q);
      if (r.ok && r.type !== "opaque" && await sound(q.url, r)) e.waitUntil(put(LIBS, q, r.clone()));
      return r;
    })());
  }
});
`;
function writeSw(page) { const s = swSource(page); try { new (require("vm").Script)(s, { filename: "sw.js" }); } catch (e) { die("sw.js template does not compile: " + e.message); } if (!fs.existsSync(SW_OUT) || fs.readFileSync(SW_OUT, "utf8") !== s) fs.writeFileSync(SW_OUT, s); return s; }

function lineAt(buf, off) { let n = 1; for (let i = 0; i < off && i < buf.length; i++) if (buf[i] === NL) n++; return n; }
/* split a buffer into lines that keep their "\n" (the last one may not have it) */
function lines(buf) {
  const out = []; let s = 0;
  for (let i = 0; i < buf.length; i++) if (buf[i] === NL) { out.push(buf.subarray(s, i + 1)); s = i + 1; }
  if (s < buf.length) out.push(buf.subarray(s));
  return out;
}

function firstDiff(a, b) { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i; return a.length === b.length ? -1 : n; }

function where(ps, off) {
  let at = 0;
  for (const x of ps) { if (off < at + x.b.length) return { p: x.p, line: lineAt(x.b, off - at) }; at += x.b.length; }
  const last = ps[ps.length - 1]; return { p: last.p, line: lineAt(last.b, last.b.length) + 1, end: true };
}

/* the four files as the browser gets them: checked plain (above), shipped squeezed (tools/shrink.js) */
function ship(out, chunk, late, sl) {
  let sh;
  try { sh = { out: shrinkFile("index.html", out), chunk: shrinkFile(CHUNK, chunk), late: shrinkFile(LATE, late), sl: shrinkFile(SIMC, sl) }; }
  catch (e) { die(e.message + "\n  tools/shrink.js could not squeeze that line of the script block or file."); }
  /* belt and braces: what ships must still compile, the same way the plain build was checked */
  const vm = require("vm"), bad = (name, e) => die(name + " no longer compiles once it is squeezed (tools/shrink.js): " + e.message);
  let m, k = 0; const re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g, txt = sh.out.toString("latin1");
  while ((m = re.exec(txt))) { k++; try { new vm.Script(m[1], { filename: "block" + k }); } catch (e) { bad("index.html script block " + k, e); } }
  for (const [name, b, wrap] of [[CHUNK, sh.chunk, true], [LATE, sh.late, false], [SIMC, sh.sl, true]]) {
    const src = b.toString("latin1");
    try { new vm.Script(wrap ? '"use strict";(function(){' + src + "\n})" : src, { filename: name }); } catch (e) { bad(name, e); }
  }
  sh.out = policyStamp(sh.out, sh.late, [sh.chunk, sh.late]);
  return sh;
}
/* The page's security policy (the Content-Security-Policy tag in src/html/head.html) runs only the scripts the build made (since
   1.76.171.3). src/ has no 'unsafe-inline' in script-src; this writes a fingerprint ('sha256-...') into the shipped page for every
   inline <script> block, and one for app-late.js, which the page runs as an inline script (app/late.js). A browser hashes the exact
   text between the tags, so the fingerprints are taken last, from the shrunk files, and the tag itself is the only thing that changes
   (no newline added). scenes.js and sim-late.js are run as text inside the page's closures, which 'unsafe-eval' still allows.
   What a fingerprint can't cover is refused here instead of failing quietly in the browser:
     - an onclick="", onerror="" or other handler attribute, in the page or in markup a script writes (use addEventListener);
     - a script block holding "<!--", a carriage return, a NUL or text that isn't UTF-8 (the browser would hash other bytes). */
const POLICY_EVT = /[\s"'`>]on(?:abort|animation[a-z]+|blur|change|click|contextmenu|dblclick|drag[a-z]*|drop|ended|error|focus[a-z]*|input|key(?:down|up|press)|load[a-z]*|mouse[a-z]+|pause|play|pointer[a-z]+|reset|resize|scroll|submit|toggle|touch[a-z]+|transition[a-z]+|wheel)\s*=\s*\\?["'`]/;
function policyStamp(out, late, others) {
  const crypto = require("crypto"), sha = b => "'sha256-" + crypto.createHash("sha256").update(b).digest("base64") + "'";
  const utf8 = b => Buffer.from(b.toString("utf8"), "utf8").equals(b);
  const txt = out.toString("latin1");
  const tag = /<meta http-equiv=Content-Security-Policy content="([^"]*)">/g, tags = [...txt.matchAll(tag)];
  if (tags.length !== 1) die("the page needs exactly one Content-Security-Policy tag (src/html/head.html); found " + tags.length);
  const pol = tags[0][1], ss = pol.split(";").map(x => x.trim()).filter(x => /^script-src\s/.test(x));
  if (ss.length !== 1 || !/^script-src 'self' /.test(ss[0])) die("the page policy's script-src must start with: script-src 'self' (src/html/head.html)");
  if (/'unsafe-inline'|'sha(256|384|512)-|'nonce-/.test(ss[0])) die("src/html/head.html: leave 'unsafe-inline', 'sha256-...' and 'nonce-...' out of script-src; the build writes the fingerprints itself (see policyStamp in build.js)");
  const list = [], re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, k = 0;
  while ((m = re.exec(txt))) {
    k++; const b = Buffer.from(m[1], "latin1");
    if (b.includes("<!--") || b.includes(13) || b.includes(0) || !utf8(b)) die("index.html script block " + k + " holds \"<!--\", a carriage return, a NUL or bytes that are not UTF-8: a browser would fingerprint other text than the build does, and the page policy would stop the block");
    const h = sha(b); if (!list.includes(h)) list.push(h);
  }
  if (!k) die("no inline script blocks found in the page");
  if (late[0] === 0xEF || late.includes(13) || late.includes(0) || !utf8(late)) die("app-late.js starts with a byte-order mark or holds a carriage return, a NUL or bytes that are not UTF-8: the page runs it as an inline script, and the page policy would stop it");
  list.push(sha(late));
  for (const [name, b] of [["index.html", out]].concat(others.map((b, i) => [["scenes.js", "app-late.js"][i], b]))) {
    const t = b.toString("latin1"), e = POLICY_EVT.exec(t);
    if (e) die(name + " line " + lineAt(b, e.index) + ": " + e[0].trim() + "... is an inline handler attribute, and the page policy runs none (the tag would do nothing). Use addEventListener, or a data- attribute and one listener, as data-miss does (src/app/team.js)");
  }
  const at = tags[0].index + tags[0][0].indexOf("script-src 'self' ") + "script-src 'self'".length;
  return Buffer.concat([out.subarray(0, at), Buffer.from(" " + list.join(" "), "latin1"), out.subarray(at)]);
}
function cmdBuild() {
  const ps = parts(), plain = build(ps);
  lint(ps, plain);
  const chunk0 = buildChunk(plain); lintChunk(ps, plain, chunk0);
  const late0 = buildLate(); lintLate(ps, plain, late0);
  const sl0 = buildSimLate(plain); lintSimLate(ps, plain, sl0);
  const { out, chunk, late, sl } = ship(plain, chunk0, late0, sl0);
  if (!(fs.existsSync(CHUNK_OUT) && fs.readFileSync(CHUNK_OUT).equals(chunk))) { fs.writeFileSync(CHUNK_OUT, chunk); console.log(`${CHUNK} written (${chunk.length} bytes, ${chunkParts().length} files)`); }
  else console.log(`${CHUNK} unchanged (${chunk.length} bytes, ${chunkParts().length} files)`);
  if (!(fs.existsSync(LATE_OUT) && fs.readFileSync(LATE_OUT).equals(late))) { fs.writeFileSync(LATE_OUT, late); console.log(`${LATE} written (${late.length} bytes, ${lateParts().length} files)`); }
  else console.log(`${LATE} unchanged (${late.length} bytes, ${lateParts().length} files)`);
  if (!(fs.existsSync(SIMC_OUT) && fs.readFileSync(SIMC_OUT).equals(sl))) { fs.writeFileSync(SIMC_OUT, sl); console.log(`${SIMC} written (${sl.length} bytes, ${simParts().length} files)`); }
  else console.log(`${SIMC} unchanged (${sl.length} bytes, ${simParts().length} files)`);
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT) : null;
  const sw0 = fs.existsSync(SW_OUT) ? fs.readFileSync(SW_OUT, "utf8") : null;
  if (!(old && old.equals(out))) { fs.writeFileSync(OUT, out); console.log(`index.html written (${out.length} bytes, ${ps.length} files)`); }
  else console.log(`index.html unchanged (${out.length} bytes, ${ps.length} files)`);
  const sw = writeSw(out); console.log(sw === sw0 ? "sw.js unchanged" : "sw.js written (" + (sw.match(/pew-shell-[^"]+/) || [""])[0] + ")");
  console.log(sizes(ps, out, chunk, late, sl));
}
/* the src file and line behind line `ln` of the plain page */
function whereLine(ps, ln) {
  let at = 1;
  for (const x of ps) { const n = lines(x.b).length; if (ln < at + n) return { p: x.p, line: ln - at + 1 }; at += n; }
  const last = ps[ps.length - 1]; return { p: last.p, line: lines(last.b).length + 1, end: true };
}

function cmdCheck() {
  const ps = parts(), plain = build(ps);
  lint(ps, plain);
  const chunk0 = buildChunk(plain); lintChunk(ps, plain, chunk0);
  const late0 = buildLate(); lintLate(ps, plain, late0);
  const sl0 = buildSimLate(plain); lintSimLate(ps, plain, sl0);
  const { out, chunk, late, sl } = ship(plain, chunk0, late0, sl0);
  if (!fs.existsSync(SIMC_OUT) || !fs.readFileSync(SIMC_OUT).equals(sl)) { console.error("build.js --check: " + SIMC + " is missing or stale (it is built from the \"" + SIMC + ": ...\" lines of src/manifest.txt); run node build.js"); process.exit(1); }
  if (!fs.existsSync(LATE_OUT) || !fs.readFileSync(LATE_OUT).equals(late)) { console.error("build.js --check: " + LATE + " is missing or stale (it is built from the \"" + LATE + ": ...\" lines of src/manifest.txt); run node build.js"); process.exit(1); }
  if (!fs.existsSync(CHUNK_OUT) || !fs.readFileSync(CHUNK_OUT).equals(chunk)) { console.error("build.js --check: " + CHUNK + " is missing or stale (it is built from the \"" + CHUNK + ": ...\" lines of src/manifest.txt); run node build.js"); process.exit(1); }
  if (!fs.existsSync(OUT)) die("index.html is missing; run node build.js");
  const cur = fs.readFileSync(OUT), d = firstDiff(out, cur);
  if (d < 0) {
    if (!fs.existsSync(SW_OUT) || fs.readFileSync(SW_OUT, "utf8") !== swSource(out)) { console.error("build.js --check: sw.js is missing or stale (it is generated from index.html, manifest.webmanifest and icons/); run node build.js"); process.exit(1); }
    console.log(`ok: index.html, ${CHUNK}, ${LATE}, ${SIMC} and sw.js match src/ (${out.length} + ${chunk.length} + ${late.length} + ${sl.length} bytes, ${ps.length} + ${chunkParts().length} + ${lateParts().length} + ${simParts().length} files)`); return;
  }
  const dl = lineAt(out, d), w = whereLine(ps, plainLine("index.html", plain, dl, d - out.lastIndexOf(NL, d - 1)));
  console.error(`build.js --check: index.html differs from the src/ build (built ${out.length} bytes, index.html ${cur.length}).`);
  console.error(`  first difference: src/${w.p} line ${w.line}${w.end ? " (past the end of the build)" : ""} = index.html line ${lineAt(cur, d)}`);
  console.error("  If src/ is right: node build.js. If index.html was hand-edited: move the edit into src/ (or use --absorb), then rebuild.");
  process.exit(1);
}

/* ---- --where: the src line behind a place in a shipped file ---- */
function cmdWhere(at) {
  const m = /^(?:.*\/)?([\w.-]*)(?:\?[^:]*)?:(\d+)(?::(\d+))?$/.exec(at || ""), name = m && (m[1] || "index.html");   /* "https://pew.longlight.games/:1234:56" is the page */
  if (!m || ![ "index.html", CHUNK, LATE, SIMC ].includes(name)) die("usage: node build.js --where <index.html, " + CHUNK + ", " + LATE + " or " + SIMC + ">:<line>:<column>");
  const ps = parts(), plain = build(ps), page = name === "index.html";
  const [buf, files] = page ? [plain, ps] : name === CHUNK ? [buildChunk(plain), chunkParts()] : name === LATE ? [buildLate(), lateParts()] : [buildSimLate(plain), simParts()];
  const w = whereLine(files, plainLine(name, buf, +m[2], +(m[3] || 1)) - (page ? 0 : 1));   /* the background files start with a tag line */
  console.log("src/" + w.p + " line " + w.line + ": " + (lines(files.find(x => x.p === w.p).b)[w.line - 1] || "").toString().trim().slice(0, 160));
}

/* ---- --absorb: port an edit made on the old single-file index.html into src/ ---- */
function git(args, opts) { return cp.spawnSync("git", args, Object.assign({ maxBuffer: 1 << 30 }, opts || {})); }
let TMP = null, keepTmp = false;
function tmpWrite(name, buf) {
  if (!TMP) { TMP = fs.mkdtempSync(path.join(os.tmpdir(), "pew-absorb-")); process.on("exit", () => { if (!keepTmp) try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} }); }
  const f = path.join(TMP, name); fs.writeFileSync(f, buf); return f;
}

function cmdAbsorb(editedPath, basePath) {
  if (!editedPath || !basePath) die("usage: node build.js --absorb <edited index.html> <base index.html>");
  const edited = fs.readFileSync(editedPath), base = fs.readFileSync(basePath);
  const ps = parts(), cur = build(ps);
  let target = edited;
  if (!cur.equals(base)) {
    /* src/ has moved on since the branch's base (a version bump, other merges): three-way merge the whole page first,
       then absorb current -> merged. Overlapping edits stop here; nothing in src/ is touched. */
    const fo = tmpWrite("current.html", cur), fb = tmpWrite("base.html", base), ft = tmpWrite("edited.html", edited);
    const r = git(["merge-file", "-p", "-L", "src-build", "-L", "base", "-L", "edited", fo, fb, ft]);
    if (r.status !== 0) {
      const keep = tmpWrite("merged-with-conflicts.html", r.stdout || Buffer.alloc(0)); keepTmp = true;
      die(`src/ no longer builds the base, and the three-way merge of base -> edited onto it has ${r.status > 0 ? r.status + " conflict(s)" : "failed: " + String(r.stderr)}.\n` +
          `  Conflicted page: ${keep}\n  Resolve by porting those hunks by hand in src/, or absorb onto the src/ commit whose build equals the base, then git merge.`);
    }
    target = r.stdout;
    console.log("src/ build differs from base: merged base -> edited onto the current src/ build (no conflicts).");
  }
  const curL = lines(cur), tgtL = lines(target);
  /* which file owns each line of the current build */
  const owner = [], startOf = []; // owner[line0] = part index; startOf[k] = first line0 of part k
  ps.forEach((x, k) => { startOf.push(owner.length); const n = lines(x.b).length; for (let i = 0; i < n; i++) owner.push(k); });
  const fc = tmpWrite("a.html", cur), ft = tmpWrite("b.html", target);
  const d = git(["-c", "core.autocrlf=false", "-c", "core.quotepath=off", "diff", "--no-index", "--no-color", "--no-ext-diff", "--text",
                 "--histogram", "-U0", fc, ft]);
  if (d.status !== 0 && d.status !== 1) die("git diff failed: " + String(d.stderr));
  const hunks = [];
  for (const m of String(d.stdout).matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
    const a = +m[1], b = m[2] == null ? 1 : +m[2], c = +m[3], e = m[4] == null ? 1 : +m[4];
    hunks.push({ a0: b ? a - 1 : a, b, c0: e ? c - 1 : c, e }); // 0-based start of the old/new range (insert: before a0)
  }
  if (!hunks.length) { console.log("nothing to absorb: the edited page already equals the src/ build"); return; }
  /* per-file new line arrays, rebuilt from the current lines plus the hunks */
  const edits = ps.map(() => []);   // [{from, to, add:[lines]}] in file-local 0-based lines
  const notes = [];
  for (const h of hunks) {
    const add = tgtL.slice(h.c0, h.c0 + h.e);
    if (h.b === 0) {
      /* pure insertion before current line a0: belongs to the file holding the line above it (earlier file at a boundary) */
      const k = h.a0 === 0 ? 0 : owner[h.a0 - 1];
      const at = h.a0 - startOf[k];
      if (h.a0 > 0 && h.a0 < owner.length && owner[h.a0] !== k) notes.push(`insertion at the boundary ${ps[k].p} | ${ps[owner[h.a0]].p} -> end of ${ps[k].p}`);
      edits[k].push({ from: at, to: at, add });
      continue;
    }
    const k0 = owner[h.a0], k1 = owner[h.a0 + h.b - 1];
    if (k0 === k1) { edits[k0].push({ from: h.a0 - startOf[k0], to: h.a0 + h.b - startOf[k0], add }); continue; }
    /* straddles a boundary: the new text goes to the earlier file, the later file only loses its covered lines */
    if (k1 - k0 > 1) die(`ambiguous hunk at index.html line ${h.a0 + 1} (-${h.b} +${h.e}): it covers ${ps.slice(k0, k1 + 1).map(x => x.p).join(", ")}; ` +
                         "a hunk may straddle at most one file boundary. Port it by hand.");
    const endK0 = startOf[k1], cutK1 = h.a0 + h.b - startOf[k1], lenK1 = lines(ps[k1].b).length;
    if (cutK1 >= lenK1) die(`ambiguous hunk at index.html line ${h.a0 + 1}: it would empty src/${ps[k1].p}. Port it by hand.`);
    edits[k0].push({ from: h.a0 - startOf[k0], to: endK0 - startOf[k0], add });
    edits[k1].push({ from: 0, to: cutK1, add: [] });
    notes.push(`hunk at index.html line ${h.a0 + 1} straddles ${ps[k0].p} | ${ps[k1].p} -> new text in ${ps[k0].p}`);
  }
  const next = ps.map((x, k) => {
    if (!edits[k].length) return x;
    const L = lines(x.b), out = []; let i = 0;
    for (const ed of edits[k].sort((p, q) => p.from - q.from || p.to - q.to)) {
      if (ed.from < i) die("overlapping hunks in src/" + x.p + "; port by hand");
      while (i < ed.from) out.push(L[i++]);
      out.push(...ed.add); i = ed.to;
    }
    while (i < L.length) out.push(L[i++]);
    return { p: x.p, b: Buffer.concat(out), changed: true };
  });
  for (let k = 0; k < next.length - 1; k++) {
    const b = next[k].b;
    if (!b.length) die(`absorbing would empty src/${next[k].p}; port by hand`);
    if (b[b.length - 1] !== NL) die(`absorbing would leave src/${next[k].p} without its final newline (the edit joins it to the next file); port by hand`);
  }
  const out = Buffer.concat(next.map(x => x.b));
  if (!out.equals(target)) die("internal: the absorbed src/ does not rebuild the target page byte for byte; nothing written");
  for (const x of next) if (x.changed) fs.writeFileSync(path.join(SRC, x.p), x.b);
  ALL = null; { const sh = ship(out, buildChunk(out), buildLate(), buildSimLate(out)); fs.writeFileSync(OUT, sh.out); fs.writeFileSync(CHUNK_OUT, sh.chunk); fs.writeFileSync(LATE_OUT, sh.late); fs.writeFileSync(SIMC_OUT, sh.sl); writeSw(sh.out); }
  for (const n of notes) console.log("note: " + n);
  console.log(`absorbed ${hunks.length} hunk(s) into: ${next.filter(x => x.changed).map(x => "src/" + x.p).join(", ")}`);
  console.log(`index.html rebuilt (${out.length} bytes) and equals the ${target === edited ? "edited page" : "merged page"} byte for byte`);
}

/* ---- --split: slice index.html into src/ by a cut table (used once to create src/) ---- */
function cmdSplit(cutsPath, force) {
  if (!cutsPath) die("usage: node build.js --split <cuts.txt> [--force]");
  const page = fs.readFileSync(OUT), L = lines(page);
  const cuts = fs.readFileSync(cutsPath, "utf8").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#"))
    .map(l => { const m = l.match(/^(\d+)\s+(\S+)$/); if (!m) die("bad cut row: " + l); return { line: +m[1], p: m[2] }; });
  if (cuts[0].line !== 1) die("the first cut must start at line 1");
  for (let i = 1; i < cuts.length; i++) if (cuts[i].line <= cuts[i - 1].line || cuts[i].line > L.length) die("cut lines must increase and stay inside the page: " + cuts[i].line);
  if (!force) for (const c of cuts) if (fs.existsSync(path.join(SRC, c.p))) die("src/" + c.p + " exists (pass --force to overwrite)");
  cuts.forEach((c, i) => {
    const end = i + 1 < cuts.length ? cuts[i + 1].line - 1 : L.length;
    const f = path.join(SRC, c.p); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, Buffer.concat(L.slice(c.line - 1, end)));
  });
  fs.writeFileSync(MAN, "# build order for index.html: one src/ path per line (node build.js concatenates them)\n" + cuts.map(c => c.p).join("\n") + "\n");
  const out = build();
  if (!out.equals(page)) die("split does not rebuild index.html byte for byte");
  console.log(`split index.html into ${cuts.length} files; rebuild is byte-identical`);
}

const a = process.argv.slice(2);
if (!a.length) cmdBuild();
else if (a[0] === "--check") cmdCheck();
else if (a[0] === "--where") cmdWhere(a[1]);
else if (a[0] === "--absorb") cmdAbsorb(a[1], a[2]);
else if (a[0] === "--split") cmdSplit(a[1], a.includes("--force"));
else die("unknown option " + a[0] + " (use: no option, --check, --where <file:line:column>, --absorb <edited> <base>, --split <cuts>)");
