#!/usr/bin/env node
/* Prairie Engine Works: checks for the Back up / Restore save codes (src/app/savecode.js).
 *
 *   node check-savecode.js        run every check, print one line each, exit 1 if any fail
 *
 * It loads src/app/savecode.js on its own with a pretend localStorage and small stand-ins for the game functions it
 * calls (snapshot, hydrate, ...), so it runs in plain node with no browser. decodeSave (the older PEW2 codes) is the real
 * one, copied out of src/app/state.js. It also makes sure index.html was rebuilt with the current savecode.js.
 * Zero dependencies (node >= 16).
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
/* every piece of src/ these checks run goes through the same squeeze as the page a browser gets (since 1.76.240.0) */
const runSrc = (code, ctx, opt) => vm.runInContext(require("./tools/shrink.js").shrinkJs(code), ctx, opt);
const ROOT = __dirname, SRC = path.join(ROOT, "src", "app", "savecode.js"), STATE = path.join(ROOT, "src", "app", "state.js");

/* ---- a pretend browser: localStorage in a Map, plus the game bits savecode.js calls ---- */
function fakeStorage() {
  const m = new Map();
  return {
    quota: Infinity,   // like a real browser's storage limit: a setItem that would go over it throws
    used: () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0),
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { v = String(v); const was = m.has(k) ? k.length + m.get(k).length : 0;
      if (this.used() - was + k.length + v.length > this.quota) throw new Error("QuotaExceededError"); m.set(k, v); },
    removeItem: k => { m.delete(k); },
    clear: () => m.clear(),
    dump: () => Object.fromEntries([...m].sort())
  };
}
function load() {
  const code = fs.readFileSync(SRC, "utf8");
  const dec = /^function decodeSave\(.*$/m.exec(fs.readFileSync(STATE, "utf8"));
  if (!dec) throw new Error("decodeSave not found in src/app/state.js");
  const cln = /^function cleanText\(.*$/m.exec(fs.readFileSync(STATE, "utf8"));
  if (!cln) throw new Error("cleanText not found in src/app/state.js");
  const ctx = {
    localStorage: fakeStorage(), TextEncoder, TextDecoder, Uint8Array, atob, btoa, escape, unescape,
    SLOTS: 3, slotKey: i => "pew2-slot" + i, LG_KEY: "pew2-legacy", VERSION: "test",
    S: null, suC: null, LG: null, live: null,
    snapshot() { return JSON.parse(JSON.stringify(ctx.live)); },
    /* like the real hydrate: false without a cfg, and it trips over a career whose log isn't a list */
    hydrate(o) { if (!o || !o.cfg) return false; ctx.S = Object.assign({}, o); const c = Object.assign({ log: [] }, o.career || {}); if (c.log.length > 99) c.log = []; return true; },
    fmt$: n => "$" + Math.round(n)
  };
  vm.createContext(ctx);
  runSrc(dec[0] + "\n" + cln[0] + "\n" + code, ctx, { filename: "savecode.js" });
  return ctx;
}

/* ---- realistic saves ---- */
function game(over) {
  return Object.assign({
    mode: "career", name: "Prairie 383 · Bogotá taxi 🚕", seen: true, theme: "light", vol: 35, psi: true, haptics: false, sound: true,
    cfg: { layout: "V8", bore: 101.6, stroke: 88.4, heads: "alu", injectors: "inj42", fuelPump: "p255" },
    env: { testType: "drag", ambientC: 20, altitudeM: 500 },
    blueprints: [{ name: "Torque monster", cfg: { layout: "I6", bore: 95 } }],
    career: { cv: 2, cash: 48250, rep: 312, week: 27, loan: 0, owned: { dyno2: true, flow: true },
      log: [{ w: 26, t: "Strip: 11.92 @ 114", k: "good" }], goals: {}, staff: {}, rnd: {}, unlocks: {}, prestige: {},
      pc: { v: 3, season: 2, team: { team: "Penner Racing", ev: "gasser", round: 3, due: 28, budget: 9500, spent: 6200, pay: 150000, rivals: [] }, offers: [], log: [] } },
    last: { hash: "abc123", cfg: { layout: "V8" }, label: "383 stroker", res: { hp: 612.4, tq: 588.1, curve: Array.from({ length: 60 }, (_, i) => [1000 + i * 100, 300 + i * 4.25]) } }
  }, over || {});
}
const seed = st => {
  st.clear();
  st.setItem("pew2-save", JSON.stringify(game()));
  st.setItem("pew2-slot1", JSON.stringify(Object.assign(game({ mode: "sandbox" }), { savedAt: 1760000000000 })));
  st.setItem("pew2-slot3", JSON.stringify(Object.assign(game({ career: Object.assign(game().career, { week: 3, cash: 9000 }) }), { savedAt: 1760100000000 })));
  st.setItem("pew2-legacy", JSON.stringify({ v: 1, pts: 7, total: 9, resets: 2, best: { cash: 1e6, rep: 900, hp: 1500, sold: 40, week: 80, value: 2e6 }, perk: { cash: 1 }, pick: {}, pending: false }));
};
const plain = o => JSON.parse(JSON.stringify(o));   // objects made inside the vm have their own Object/Array, so copy them out before comparing
const msg = (ctx, text) => { try { ctx.buRead(text); } catch (e) { return e.bu || "crash:" + e.message; } return "ok"; };
const KEYS = ["pew2-save", "pew2-slot1", "pew2-slot2", "pew2-slot3", "pew2-legacy"];

/* ---- the checks ---- */
const checks = [];
const check = (name, fn) => checks.push([name, fn]);

check("index.html carries savecode.js (run `node build.js` if not)", () => {
  /* the page ships squeezed (tools/shrink.js) but keeps top-level names; build.js --check compares it byte for byte */
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  for (const m of fs.readFileSync(SRC, "utf8").matchAll(/^(?:async )?function (\w+)\(/gm)) assert(html.includes("function " + m[1] + "("), m[1]);
});
check("round trip: everything comes back on a fresh browser", () => {
  const a = load(); seed(a.localStorage); a.live = game();
  const code = a.buCode(), before = a.localStorage.dump();
  assert(code.startsWith("PEW1:") && /^PEW1:[A-Za-z0-9_-]+$/.test(code), "only base64url characters after PEW1:");
  const b = load();   // another phone: nothing saved yet
  const r = b.buRead(code);
  assert.strictEqual(r.kind, "full");
  assert.deepStrictEqual(plain(r.data.save), game());
  assert.strictEqual(r.data.slots.length, 3);
  assert.strictEqual(r.data.slots[1], null, "empty slot 2 stays empty");
  assert(b.buWrite(r.data));
  assert.deepStrictEqual(Object.keys(b.localStorage.dump()).sort(), KEYS.filter(k => k !== "pew2-slot2").sort());
  for (const k of ["pew2-slot1", "pew2-slot3", "pew2-legacy"]) assert.deepStrictEqual(JSON.parse(b.localStorage.getItem(k)), JSON.parse(before[k]), k);
  assert.deepStrictEqual(JSON.parse(b.localStorage.getItem("pew2-save")), game());
});
check("code is much shorter than the save it holds", () => {
  const a = load(); seed(a.localStorage); a.live = game();
  const raw = JSON.stringify(a.buMake()).length, code = a.buCode().length;
  assert(code < raw * 0.75, `code ${code} vs JSON ${raw}`);
});
check("spaces, line breaks and text around the code are fine", () => {
  const a = load(); seed(a.localStorage); a.live = game();
  const code = a.buCode(), mid = code.length >> 1;
  const messy = "here's my save:\n  " + code.slice(0, mid) + "\n \u200B" + code.slice(mid, mid + 40) + "  " + code.slice(mid + 40) + '" thanks!';
  assert.strictEqual(a.buRead(messy).kind, "full");
});
check("a damaged code is rejected (one character changed)", () => {
  const a = load(); seed(a.localStorage); a.live = game();
  const code = a.buCode();
  for (const at of [6, code.length >> 1, code.length - 3]) {
    const c = code[at] === "A" ? "B" : "A";
    assert.strictEqual(msg(a, code.slice(0, at) + c + code.slice(at + 1)), "damaged", "changed at " + at);
  }
});
check("a cut-off code is rejected", () => {
  const a = load(); seed(a.localStorage); a.live = game();
  const code = a.buCode();
  for (const n of [1, 6, 7, 50, code.length >> 1, code.length - 6]) assert.strictEqual(msg(a, code.slice(0, code.length - n)), "damaged", "cut " + n);
  assert.strictEqual(msg(a, code.slice(0, 200) + code.slice(260)), "damaged", "chunk missing from the middle");
  assert.strictEqual(msg(a, "PEW1:"), "damaged");
});
check("a code from another game is rejected", () => {
  const a = load();
  assert.strictEqual(msg(a, "GG1:CYQwLiBcIAQBYA6s9ccc5z"), "other");
  assert.strictEqual(msg(a, "RS2:abcdef123456"), "other");
});
check("an engine code pasted into Restore says where it goes", () => {
  const a = load();
  assert.strictEqual(msg(a, "PEWE1:CYQwLiBcIAQBYA6s9ccc5z"), "engine");
  assert.strictEqual(msg(a, "my engine: PEWE1:abcdef123456"), "engine");
});
check("a code from a newer version gets its own message", () => {
  const a = load(); a.live = game();
  const body = a.buCode().slice(5);
  assert.strictEqual(msg(a, "PEW3:" + body), "newer");
  assert.strictEqual(msg(a, "PEW12:" + body), "newer");
});
check("empty and junk pastes get a friendly message, never a crash", () => {
  const a = load();
  assert.strictEqual(msg(a, ""), "empty");
  assert.strictEqual(msg(a, "   \n "), "empty");
  assert.strictEqual(msg(a, null), "empty");
  assert.strictEqual(msg(a, "hello there"), "notcode");
  assert.strictEqual(msg(a, "PEW1:!!!!!!!!!!!!"), "damaged");
  assert.strictEqual(msg(a, "PEW0:" + "A".repeat(20)), "notcode");
});
check("an empty save (brand-new player) round trips, and restoring it clears slots and Legacy", () => {
  const a = load(); a.live = { mode: null, cfg: { layout: "V8" }, env: {}, blueprints: [], career: { cash: 20000, rep: 0, week: 1 } };
  const code = a.buCode(), r = a.buRead(code).data;
  assert.deepStrictEqual(plain(r.slots), [null, null, null]);
  assert.strictEqual(r.legacy, null);
  const b = load(); seed(b.localStorage);
  assert(b.buWrite(r));
  assert.deepStrictEqual(Object.keys(b.localStorage.dump()), ["pew2-save"]);
});
const pack = (a, d) => { const body = a.buZip(new TextEncoder().encode(JSON.stringify(d))); return "PEW1:" + body + a.buSum(body); };
check("a well-formed code with a broken save inside is refused and nothing is written", () => {
  const a = load(); seed(a.localStorage); const before = a.localStorage.dump();
  const bad = [
    { v: 1, save: { career: {} }, slots: [], legacy: null },                                   // no cfg
    { v: 1, save: game(), slots: [null, null, null, null], legacy: null },                      // too many slots
    { v: 1, save: game(), slots: [{ cfg: "V8" }], legacy: null },                               // slot cfg not an object
    { v: 1, save: game({ career: { cash: "lots" } }), slots: [], legacy: null },                // cash not a number
    { v: 1, save: game({ career: { log: { 0: 1 } } }), slots: [], legacy: null },                // log not a list
    { v: 1, save: game({ career: { pc: "season" } }), slots: [], legacy: null },                 // team seasons not an object
    { v: 1, save: game({ blueprints: "none" }), slots: [], legacy: null },
    { v: 1, save: game(), slots: [], legacy: { pts: -5 } },
    { v: 1, save: game(), slots: [], legacy: [1, 2] },
    { v: 2, save: game(), slots: [], legacy: null },
    [game()], "just a string", 42, null
  ];
  for (const d of bad) assert.strictEqual(msg(a, pack(a, d)), "bad", JSON.stringify(d).slice(0, 80));
  assert.strictEqual(msg(a, pack(a, { v: 1, save: game(), slots: [], legacy: null })), "ok", "and the same thing done right passes");
  assert.deepStrictEqual(a.localStorage.dump(), before);
});
check("older PEW2 one-game codes still load as the current game", () => {
  const a = load();
  const old = "PEW2:" + Buffer.from(JSON.stringify(game())).toString("base64");
  const r = a.buRead(old);
  assert.strictEqual(r.kind, "one");
  assert.deepStrictEqual(plain(r.save), game());
  assert.strictEqual(a.buRead(old.slice(5)).kind, "one", "pasted without its PEW2:");
  assert.strictEqual(msg(a, old.slice(0, old.length - 30)), "damaged");
  assert.strictEqual(msg(a, "PEW2:" + Buffer.from('{"cfg":{},"career":{"cash":"x"}}').toString("base64")), "bad");
});
check("a write that fails half way (storage full) puts every key back the way it was", () => {
  const a = load(); seed(a.localStorage); a.localStorage.setItem("pew2-slot2", '{"cfg":{"layout":"I4"}}');
  const before = a.localStorage.dump();
  const huge = game({ blueprints: Array.from({ length: 400 }, (_, i) => ({ name: "bp" + i, cfg: { bore: i } })) });
  const r = { v: 1, save: game({ vol: 99 }), slots: [game(), null, huge], legacy: null };   // slot 3 won't fit
  a.localStorage.quota = a.localStorage.used() + 2000;
  assert.strictEqual(a.buWrite(r), false);
  assert.deepStrictEqual(a.localStorage.dump(), before);
  a.localStorage.quota = Infinity;
  assert.strictEqual(a.buWrite(r), true);
  assert.deepStrictEqual(JSON.parse(a.localStorage.getItem("pew2-slot3")), huge);
});
check("trial load never changes the running game", () => {
  const a = load(); a.live = game(); const running = { mode: "career", cfg: { layout: "flat4" } };
  a.S = running; a.suC = running.cfg;
  a.buRead(a.buCode());
  assert.strictEqual(a.S, running); assert.strictEqual(a.suC, running.cfg);
});
check("packing survives big, varied saves (LZW dictionary fills up)", () => {
  const a = load();
  let x = 12345; const rnd = () => (x = (x * 1103515245 + 12345) >>> 0) / 4294967296;
  const big = game({ blueprints: Array.from({ length: 4000 }, (_, i) => ({ name: "bp" + i + "_" + rnd().toString(36), cfg: { bore: rnd() * 200, stroke: rnd() * 150, note: "é ü 🚗 " + i } })) });
  a.live = big;
  const code = a.buCode();
  assert.deepStrictEqual(plain(a.buRead(code).data.save), big);
  const bytes = new TextEncoder().encode("abababababababababab");
  assert.deepStrictEqual(Array.from(a.buUnzip(a.buZip(bytes))), Array.from(bytes), "KwKwK case");
  assert.deepStrictEqual(plain(a.buUnzip(a.buZip(new Uint8Array(0)))), []);
});
check("a code that hides markup is made harmless: nothing restored keeps < or >, or a double quote next to an =", () => {
  const a = load(); seed(a.localStorage);
  const H = "\"><img src=x onerror=alert(1)>";
  const g = game({ name: "383 \"Mouse\" <hot>" + H });
  g.career.log[0] = { w: 26, t: "Strip" + H, k: "good" + H }; g.career.owned["dyno" + H] = true;
  g.cfg.heads = "alu" + H; g.blueprints[0].name = H; g.career.pc.team.team = "Penner" + H;
  const d = { v: 1, at: 1760000000000, ver: "test", save: g, slots: [plain(g), null, null], legacy: { pts: 3, total: 3, resets: 1, best: { ["x" + H]: 1 }, perk: {} } };
  const code = "PEW1:" + (body => body + a.buSum(body))(a.buZip(new TextEncoder().encode(JSON.stringify(d))));
  const r = a.buRead(code); assert.strictEqual(r.kind, "full");
  assert.strictEqual(a.buWrite(r.data), true);
  const risky = t => /[<>]/.test(t) || (t.includes("\"") && t.includes("=")), walk = (v, where) => {
    if (typeof v === "string") assert(!risky(v), where + " still holds markup characters: " + v.slice(0, 60));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) { assert(!risky(k), where + " has a risky key"); walk(v[k], where + "." + k); }
  };
  for (const k of Object.keys(a.localStorage.dump())) walk(JSON.parse(a.localStorage.getItem(k)), k);
  assert.strictEqual(JSON.parse(a.localStorage.getItem("pew2-save")).name, "383 ”Mouse” ‹hot›”›‹img src=x onerror=alert(1)›");
  /* and a save the game wrote itself comes through untouched: engine fingerprints (full of quotes) and a quoted name too */
  const own = game({ name: "383 \"Mouse\"" }); own.last.hash = JSON.stringify(["na", "bimetal", "grey_iron", 0.6, 83, { map: [1, 2] }]);
  own.career.wear = { [own.last.hash]: 0.2 }; own.career.cert = { hash: own.last.hash };
  assert.deepStrictEqual(plain(a.cleanText(plain(own))), own);
});

check("a short code built to unpack to gigabytes is stopped early and reads as damaged", () => {
  const a = load();
  /* 40 MB of one letter packs to a few thousand characters; buZip is the game's own packer, fed in pieces so this check stays light */
  const big = new Uint8Array(40e6).fill(97), body = a.buZip(big), code = "PEW1:" + body + a.buSum(body);
  assert(code.length < 40000, "the test code should be short, it is " + code.length);
  const t = Date.now(), before = process.memoryUsage().heapUsed;
  let n = 0; try { n = a.buUnzip(body).length; } catch (e) { n = -1; }
  assert.strictEqual(n, -1, "unpacked " + n + " bytes instead of stopping");
  assert.throws(() => a.buRead(code), e => e && e.bu === "damaged");
  assert(Date.now() - t < 5000, "took " + (Date.now() - t) + " ms");
  const small = new Uint8Array(2e6).fill(97); assert.strictEqual(a.buUnzip(a.buZip(small)).length, 2e6);   // a big real backup still unpacks
});

/* ---- the engine guard (cfgGuard and envGuard in src/app/state.js), run against the real physics cut out of index.html ---- */
function loadGuard() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), at = html.indexOf("Prairie Engine Works v2 \u2014 physics core");
  if (at < 0) throw new Error("physics core not found in index.html");
  const mod = { exports: {} };
  vm.runInNewContext(html.slice(html.lastIndexOf("<script>", at) + 8, html.indexOf("</script>", at)), { module: mod, console }, { filename: "sim.js" });
  const SIM = mod.exports;
  const src = /^const hasOwn=[\s\S]*?^function envGuard[\s\S]*?^  return fixed;}$/m.exec(fs.readFileSync(STATE, "utf8"));
  if (!src) throw new Error("cfgGuard / envGuard not found in src/app/state.js");
  const ctx = { SIM, FORM: SIM.FORM, OPT: SIM.OPT, PRESETS: SIM.PRESETS, LAYOUTS: SIM.LAYOUTS, isFinite, Object };
  vm.createContext(ctx);
  runSrc(src[0] + "\nthis.cfgGuard = cfgGuard; this.envGuard = envGuard; this.CFG_BAND = CFG_BAND;", ctx, { filename: "state.js" });
  return ctx;
}
check("the engine guard leaves every stock engine, and every slider at its limits, exactly as it was", () => {
  const g = loadGuard(), SIM = g.SIM, sliders = SIM.FORM.flatMap(x => x.fields).filter(f => f.type === "slider");
  let n = 0;
  for (const p of SIM.PRESETS) {
    const base = Object.assign({}, SIM.DEFAULT_CFG, p.cfg), tries = [base];
    for (const f of sliders) for (const end of ["min", "max"]) {   // the same engine with one slider at each end of what its hardware allows
      const c = Object.assign({}, base), lim = f[end + "If"] ? f[end + "If"](c) : f[end];
      if (typeof lim === "number" && isFinite(lim)) { c[f.key] = lim; tries.push(c); }
    }
    for (const c of tries) { const was = plain(c); assert.strictEqual(g.cfgGuard(c), false, p.name + " was changed"); assert.deepStrictEqual(plain(c), was); n++; }
  }
  assert(n > 2000, "only " + n + " engines tried");
  const env = Object.assign({}, SIM.DEFAULT_ENV, { tyreDia: "28", testType: "drag" });
  assert.strictEqual(g.envGuard(env), false); assert.strictEqual(env.tyreDia, "28");
});
check("the engine guard puts back what the game can't run: zeros, huge and missing numbers, text for a number, unknown parts", () => {
  const g = loadGuard(), SIM = g.SIM, D = SIM.DEFAULT_CFG;
  const nums = Object.keys(D).filter(k => typeof D[k] === "number");
  for (const v of [0, -1e9, 1e9, NaN, Infinity, null, "83", {}, []]) {
    const c = Object.assign({}, D); for (const k of nums) c[k] = v;
    const sent = plain(c); g.cfgGuard(c);
    for (const k of nums) { const r = g.CFG_BAND[k]; assert(typeof c[k] === "number" && isFinite(c[k]) && (!r || (c[k] >= r[0] && c[k] <= r[1])), k + " = " + JSON.stringify(sent[k]) + " came through as " + c[k]); }
    SIM.simulate(Object.assign({}, c), Object.assign({}, SIM.DEFAULT_ENV, { testType: "pull" }));   // and the result runs
  }
  for (const k of ["bore", "stroke", "redline", "cr"]) { const c = Object.assign({}, D, { [k]: 0 }); assert.strictEqual(g.cfgGuard(c), true); assert.strictEqual(c[k], D[k]); }
  for (const bad of ["nope", "__proto__", "constructor", "", 7, null, { a: 1 }]) for (const k of ["head", "layout", "fuel", "asp"]) {
    const c = Object.assign({}, D, { [k]: bad }); assert.strictEqual(g.cfgGuard(c), true, k + " = " + JSON.stringify(bad) + " was kept"); assert.strictEqual(c[k], D[k]);
  }
  const c = Object.assign({}, D, { ethanolPct: "<img>", gasSys: "nope", note: "kept" }); g.cfgGuard(c);
  assert(!("ethanolPct" in c) && !("gasSys" in c) && c.note === "kept");
  const env = Object.assign({}, SIM.DEFAULT_ENV, { mass: NaN, tyreDia: "big", final: null, tyre: 7, gears: {} });
  assert.strictEqual(g.envGuard(env), true); assert.deepStrictEqual(plain(env), plain(SIM.DEFAULT_ENV));
});

/* ---- the career guard (careerGuard in src/app/state.js) and __proto__ keys (cleanText) ---- */
function loadCareerGuard(S) {
  const st = fs.readFileSync(STATE, "utf8"), at = st.indexOf("\nfunction careerGuard(");
  if (at < 0) throw new Error("careerGuard not found in src/app/state.js");
  let i = st.indexOf("{", at), depth = 0;   // the function runs to its matching closing brace
  for (; i < st.length; i++) { if (st[i] === "{") depth++; else if (st[i] === "}" && --depth === 0) break; }
  const cln = /^function cleanText\(.*$/m.exec(st)[0];
  /* stand-in tables with a few real ids; the guard only asks whether an id is one of a table's own entries */
  const ctx = { S, hasOwn: (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    PC_EVENTS: { gasser: {}, street: {}, pull: {} }, PC_RULES: { maxCid: {}, noBoost: {} }, PC_BEATS: { rain: {} },
    SP_OBL_TXT: { nights: () => "", pulls: () => "", rep: () => "" }, RND: [{ id: "peen" }] };
  vm.createContext(ctx);
  runSrc(cln + "\n" + st.slice(at, i + 1) + "\nthis.careerGuard = careerGuard; this.cleanText = cleanText;", ctx, { filename: "state.js" });
  return ctx;
}
check("a key named __proto__ in a save is dropped, so it can't give the game's objects a new parent", () => {
  const g = loadCareerGuard(null);
  const o = JSON.parse('{"name":"ok","__proto__":{"cash":1e12},"career":{"__proto__":{"rep":999},"pc":{"team":{"__proto__":{"ev":"gasser"}}}}}');
  g.cleanText(o);
  const has = (x, k) => Object.prototype.hasOwnProperty.call(x, k);
  assert(!has(o, "__proto__") && !has(o.career, "__proto__") && !has(o.career.pc.team, "__proto__"), "a __proto__ key was kept");
  const S = Object.assign({}, o), c = Object.assign({}, o.career);
  assert.strictEqual(Object.getPrototypeOf(S), Object.prototype); assert.strictEqual(Object.getPrototypeOf(c), Object.prototype);
  assert.strictEqual(S.cash, undefined); assert.strictEqual(c.rep, undefined); assert.strictEqual(o.name, "ok");
});
check("the career guard drops a team, a last result or a sponsor deal that names something the game doesn't have", () => {
  const deal = k => ({ id: 1, b: "Brand", obl: [{ k, n: 2 }] });
  const mk = () => { const g = game(); const pc = g.career.pc;
    pc.team2 = { team: "Second", ev: "street", round: 1, rule: "maxCid", mid: "rain" }; pc.last = { team: "Penner Racing", ev: "gasser", round: 2 };
    g.career.spons = { active: [deal("nights")], offers: [deal("pulls"), { id: 3, b: "Plain" }] }; return g; };
  /* a career the game wrote itself comes through exactly as it was */
  const good = mk(), sent = plain(good.career); loadCareerGuard(good).careerGuard(); assert.deepStrictEqual(plain(good.career), sent);
  const cases = [
    ["team event zz", g => { g.career.pc.team.ev = "zz"; }, g => g.career.pc.team === null && g.career.pc.team2 !== null],
    ["team event __proto__", g => { g.career.pc.team.ev = "__proto__"; }, g => g.career.pc.team === null],
    ["team event constructor", g => { g.career.pc.team.ev = "constructor"; }, g => g.career.pc.team === null],
    ["team rule __proto__", g => { g.career.pc.team2.rule = "__proto__"; }, g => g.career.pc.team2 === null && g.career.pc.team !== null],
    ["team beat toString", g => { g.career.pc.team2.mid = "toString"; }, g => g.career.pc.team2 === null],
    ["team is text", g => { g.career.pc.team = "x"; }, g => g.career.pc.team === null],
    ["last result event zz", g => { g.career.pc.last.ev = "zz"; }, g => g.career.pc.last === null && g.career.pc.team !== null],
    ["active deal goal zz", g => { g.career.spons.active[0].obl[0].k = "zz"; }, g => g.career.spons.active.length === 0 && g.career.spons.offers.length === 2],
    ["offer goal __proto__", g => { g.career.spons.offers[0].obl[0].k = "__proto__"; }, g => g.career.spons.offers.length === 1 && g.career.spons.active.length === 1],
    ["R&D project zz", g => { g.career.rndActive = { id: "zz", done: 1 }; }, g => g.career.rndActive === null],
    ["R&D hours not a number", g => { g.career.rndActive = { id: "peen", done: {} }; }, g => g.career.rndActive === null],
    ["a real R&D project", g => { g.career.rndActive = { id: "peen", done: 1 }; }, g => g.career.rndActive.done === 1],
    ["deal goals not a list", g => { g.career.spons.offers[0].obl = "nights"; }, g => g.career.spons.offers.length === 1],
    ["deal is null", g => { g.career.spons.active.push(null); }, g => g.career.spons.active.length === 1],
    ["a pull result kept as NaN ft", g => { g.career.pc.team.hist = [{ r: 1, t: "Old supplier: P6 of 8 \u00b7 NaN ft" }]; g.career.pc.last.lines = ["P5 of 8 \u00b7 NaN ft, behind yours."]; },
      g => g.career.pc.team.hist[0].t === "Old supplier: P6 of 8" && g.career.pc.last.lines[0] === "P5 of 8, behind yours."]
  ];
  for (const [name, spoil, ok] of cases) {
    const g = mk(); spoil(g); loadCareerGuard(g).careerGuard(); assert(ok(g), name + ": not dropped as it should be");
  }
  for (const c of [null, "x", { cv: 2 }, { pc: null, spons: null }]) loadCareerGuard({ career: c }).careerGuard();   // no career, or none of it: nothing to do, no error
});

/* ---- what the rally raid (1.76.146.0 to 1.76.155.0) left in a save (raidGone in src/app/state.js) ---- */
function loadRaidGone(S) {
  const st = fs.readFileSync(STATE, "utf8"), at = st.indexOf("\nfunction raidGone(");
  if (at < 0) throw new Error("raidGone not found in src/app/state.js");
  let i = st.indexOf("{", at), depth = 0;
  for (; i < st.length; i++) { if (st[i] === "{") depth++; else if (st[i] === "}" && --depth === 0) break; }
  const ach = /^const RAID_ACH=.*$/m.exec(st)[0];
  const ctx = { S, SIM: { DEFAULT_ENV: { testType: "pull" } } };
  vm.createContext(ctx);
  runSrc(ach + "\n" + st.slice(at, i + 1) + "\nthis.raidGone = raidGone;", ctx, { filename: "state.js" });
  return ctx;
}
check("a save from the rally raid versions loads with the raid's leftovers cleared and everything else kept", () => {
  /* a game the game wrote itself, with no raid in it, comes through exactly as it was */
  const clean = game(); clean.env = { testType: "drag", dragDrive: "you" }; clean.ach = { first: { d: 1 } }; clean.lessonsDone = { dyno: true };
  const sent = plain(clean); loadRaidGone(clean).raidGone(); assert.deepStrictEqual(plain(clean), sent);
  /* one from 1.76.155.0 with a raid set up, a raid in progress, records, achievements, trophies and the career's raid fields */
  const g = game();
  g.env = { testType: "raid", raidMode: "raid", raidRaid: "winterSprint", raidCls: "light4x4", raidB: { light4x4: {} }, raidSpd: 2, raidDrv: "veteran", hours: 50 };
  g.raid = { entry: { raid: "summerSprint" }, phase: "morning" }; g.last = { hash: "h", env: { testType: "raid" }, res: { raid: {} } };
  g.ach = { first: { d: 1 }, rdlap: { d: 2 }, rdwin: { d: 3 } }; g.lessonsDone = { dyno: true, raid: true };
  g.sbRecords = { top: [], raid: { light4x4: { laps: 3 } }, raids: { "summerSprint:sxs": { best: 2 } }, bog: { x: 1 } };
  g.sbTrophies = { v: 1, log: [{ id: "a", ev: "drag" }, { id: "b", ev: "raid" }], retired: [] };
  Object.assign(g.career, { raid: { entry: { raid: "longOne" } }, raidWk: { summerSprint: 4 }, raidEw: 1.2, raidBud: 10, raidHk: 3,
    rec: { top: [], raids: {}, pull: { y: 1 } }, trophies: { v: 1, log: [{ id: "c", ev: "raid" }, { id: "d", ev: "oval" }], retired: [] } });
  loadRaidGone(g).raidGone();
  assert.strictEqual(g.env.testType, "pull"); assert.strictEqual(g.env.hours, 50);
  assert(!Object.keys(g.env).some(k => k.startsWith("raid")), "raid settings kept: " + Object.keys(g.env));
  assert(!("raid" in g) && g.last === null, "the raid or its last result kept");
  assert.deepStrictEqual(plain(g.ach), { first: { d: 1 } }); assert.deepStrictEqual(plain(g.lessonsDone), { dyno: true });
  assert.deepStrictEqual(plain(g.sbRecords), { top: [], bog: { x: 1 } }); assert.deepStrictEqual(plain(g.career.rec), { top: [], pull: { y: 1 } });
  assert.deepStrictEqual(g.sbTrophies.log.map(e => e.id), ["a"]); assert.deepStrictEqual(g.career.trophies.log.map(e => e.id), ["d"]);
  for (const k of ["raid", "raidWk", "raidEw", "raidBud", "raidHk"]) assert(!(k in g.career), "career." + k + " kept");
  /* odd shapes: no error */
  for (const x of [{ env: {}, career: null }, { env: {}, career: "x", ach: "x", sbTrophies: { log: "x" }, sbRecords: 7, last: "x" }]) loadRaidGone(x).raidGone();
});

/* ---- cloud backup (src/app/cloud.js): the code, this phone's key, and what a backup holds ---- */
function loadCloud(store, itch) {
  const els = {}, el = id => els[id] || (els[id] = { addEventListener(t, f) { this[t] = f; }, querySelectorAll: () => [], classList: { toggle() {} }, hidden: false, textContent: "" });
  const ctx = { localStorage: store || fakeStorage(), crypto: require("crypto").webcrypto, S: null, navigator: {}, $: el,
    on: {}, setTimeout, clearTimeout, toast() {} };
  ctx.document = { addEventListener: (t, f) => { ctx.on[t] = f; }, hidden: false }; ctx.addEventListener = ctx.document.addEventListener;
  if (itch) ctx.ON_ITCH = true;   // the itch.io copy (app/state.js sets it from the address)
  vm.createContext(ctx);
  runSrc(fs.readFileSync(path.join(ROOT, "src", "app", "cloud.js"), "utf8") + "\nthis.api={clClean,clShow,clNew,clState,clFp,clStore,clSoon,clSend,setDirty(){clDirty=true;clForce=true;},v:()=>({clErr,clThere,clBusy})};", ctx, { filename: "cloud.js" });
  ctx.api.ctx = ctx;
  return ctx.api;
}
check("cloud codes are 16 letters and numbers nobody can misread; typed ones are tidied, bad ones refused", () => {
  const c = loadCloud();
  const seen = new Set();
  for (let i = 0; i < 200; i++) { const k = c.clNew(); assert(/^[2-9A-HJKMNP-Z]{16}$/.test(k), k); seen.add(k); }
  assert.strictEqual(seen.size, 200);
  assert.strictEqual(c.clClean(" k7qf-2mxp-9wcd-ht4r "), "K7QF2MXP9WCDHT4R");
  assert.strictEqual(c.clShow("K7QF2MXP9WCDHT4R"), "K7QF-2MXP-9WCD-HT4R");
  for (const bad of ["", "K7QF2MXP9WCDHT4", "K7QF2MXP9WCDHT4R2", "K7QF2MXP9WCDHT4O", "K7QF2MXP9WCDHT41", null, {}]) assert.strictEqual(c.clClean(bad), null, String(bad));
});
check("this phone's cloud key: anything odd in it reads as off with no code, and the fingerprint ignores the time", () => {
  for (const raw of ["{nope", "[1,2]", "null", '{"code":"<b>x</b>","on":"yes","last":-5,"fp":"zz<>"}', '{"on":true,"last":1e99}']) {
    const st = fakeStorage(); st.setItem("pew2-cloud", raw);
    const s = loadCloud(st).clState();
    assert.strictEqual(s.code, null, raw); assert.strictEqual(s.last, 0, raw); assert(/^[0-9a-f]*$/.test(s.fp), raw);
    if (raw.includes('"yes"')) assert.strictEqual(s.on, false);
  }
  const st = fakeStorage(); st.setItem("pew2-cloud", '{"code":"K7QF-2MXP-9WCD-HT4R","on":true,"last":5,"fp":"ab12"}');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(loadCloud(st).clState())), { code: "K7QF2MXP9WCDHT4R", on: true, last: 5, fp: "ab12" });
  const c = loadCloud();
  assert.strictEqual(c.clFp(JSON.stringify({ a: 1, at: 0 })), c.clFp(JSON.stringify({ a: 1, at: 0 })));
  assert.notStrictEqual(c.clFp(JSON.stringify({ a: 1 })), c.clFp(JSON.stringify({ a: 2 })));
});
check("the itch.io copy never reads, writes or sends with a cloud key, even one another itch game planted", () => {
  const planted = '{"code":"K7QF-2MXP-9WCD-HT4R","on":true,"last":5,"fp":"ab12"}';
  const st = fakeStorage(); st.setItem("pew2-cloud", planted);
  const c = loadCloud(st, true);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(c.clState())), { code: null, on: false, last: 0, fp: "" });
  let sent = 0; c.ctx.fetch = () => { sent++; return Promise.resolve({ ok: true, status: 200 }); };
  c.ctx.S = { mode: "career" }; c.ctx.buMake = () => ({ at: 1 }); c.ctx.buCode = () => "PEW1:x";
  c.clState().on = true; c.clState().code = "K7QF2MXP9WCDHT4R";   // even if something flips the switch in memory
  c.clStore(); c.clSoon(); c.setDirty(); c.clSend(false); c.clSend(true);   // clSend reaches fetch (or not) before its first await
  assert.strictEqual(sent, 0, "a copy was sent from the itch copy");
  assert.strictEqual(st.getItem("pew2-cloud"), planted, "the itch copy wrote the cloud key");
  /* the same key on the game's own address still reads as before */
  const st2 = fakeStorage(); st2.setItem("pew2-cloud", planted);
  assert.strictEqual(loadCloud(st2).clState().code, "K7QF2MXP9WCDHT4R");
});
check("a backup code never carries this phone's cloud code", () => {
  const ctx = load(); ctx.live = game(); ctx.S = ctx.live;
  ctx.localStorage.setItem("pew2-cloud", JSON.stringify({ code: "K7QF2MXP9WCDHT4R", on: true, last: 1, fp: "" }));
  const code = ctx.buCode(), back = ctx.buRead(code);
  assert(!JSON.stringify(back).includes("K7QF2MXP9WCDHT4R"));
  assert(!code.includes("K7QF2MXP9WCDHT4R"));
});
check("a backup code never carries this phone's Longlight Supporter answer", () => {
  const ctx = load(); ctx.live = game(); ctx.S = ctx.live;
  ctx.localStorage.setItem("pew2-supporter", JSON.stringify({ yes: true, at: 1 }));
  const code = ctx.buCode(), back = ctx.buRead(code);
  assert(!JSON.stringify(back).includes("pew2-supporter"));
});
check("a backup code never carries this phone's daily brief streak", () => {
  const ctx = load(); ctx.live = game(); ctx.S = ctx.live;
  ctx.localStorage.setItem("pew2-daily", JSON.stringify({ v: 1, days: { "2026-12-12": { n: 1, et: 14.5, won: true } } }));
  const code = ctx.buCode(), back = ctx.buRead(code);
  assert(!JSON.stringify(back).includes("pew2-daily") && !JSON.stringify(back).includes("2026-12-12"));
});

/* First Fire, a lesson and the daily brief borrow the bench (lentFix, src/app/state.js): what is written is the player's own game */
check("a save written during First Fire, a lesson or the daily brief holds the player's own engine", () => {
  const st = fs.readFileSync(STATE, "utf8"), daily = fs.readFileSync(path.join(ROOT, "src", "app", "daily.js"), "utf8");
  const pick = (src, re, what) => { const m = re.exec(src); assert(m, what + " not found"); return m[0]; };
  const code = [pick(st, /^function slimRes\(.*$/m, "slimRes"), pick(st, /^function snapshot\(.*$/m, "snapshot"), pick(st, /^function lentFix\([\s\S]*?\n  return [^\n]*$/m, "lentFix"), pick(daily, /^function dySaveFix\(.*$/m, "dySaveFix")].join("\n");
  assert(/^  .*savePut\(JSON\.stringify\(snapshot\(\)\)\)/m.test(st), "save() writes something other than snapshot()");
  const mine = { cfg: { layout: "V8" }, env: { testType: "drag" }, profileId: "v8", name: "My engine", last: { hash: "h", cfg: {}, env: {}, label: "", res: {} }, sound: false, picks: ["drag", "pull"], evTab: "race", advSec: null };
  const run = who => { const ctx = { ff: null, LS: null, dy: null, S: Object.assign({}, game(), { mode: "sandbox", cfg: { layout: "V6" }, env: { testType: "pull" }, profileId: "v6", name: "Scratch", last: null, sound: true }) };
    if (who) ctx[who] = { to: "career", back: mine }; vm.createContext(ctx); runSrc(code, ctx); return JSON.parse(JSON.stringify(ctx.snapshot())); };
  assert.strictEqual(run(null).name, "Scratch", "with nothing borrowed the bench is what is saved");
  for (const who of ["ff", "LS", "dy"]) { const o = run(who);
    assert.deepStrictEqual([o.mode, o.cfg.layout, o.env.testType, o.profileId, o.name, o.last && o.last.hash], ["career", "V8", "drag", "v8", "My engine", "h"], who); }
});

/* two phones on one cloud code (1.76.177.0): a send looks first, and never writes over a copy another phone sent */
checks.push(["cloud backup sends over its own copy, and stops when another phone's game is up there", async () => {
  const bu = load(); const mk = week => { bu.live = game(); bu.live.career.week = week; return bu.buMake(); };
  const st = fakeStorage(); st.setItem("pew2-cloud", '{"code":"K7QF-2MXP-9WCD-HT4R","on":true,"last":0,"fp":""}');
  const c = loadCloud(st), ctx = c.ctx; let up = null, puts = 0, dead = false;
  Object.assign(ctx, { S: { mode: "career" }, buMake: () => mk(10), buCode: d => bu.buCode(d), buRead: t => bu.buRead(t), buWhat: () => "", snapshot: () => ({}), fmt$: String,
    fetch: async (u, o) => { if (o.method === "PUT") { puts++; up = JSON.parse(o.body).code; if (dead) throw new Error("answer lost"); return { ok: true, status: 200, json: async () => ({}) }; }
      return up ? { ok: true, status: 200, json: async () => ({ savedAt: 1, code: up }) } : { ok: false, status: 404 }; } });
  const go = async () => { c.setDirty(); await c.clSend(false); };
  await go(); assert.strictEqual(puts, 1, "the first copy goes up");
  ctx.buMake = () => mk(11); await go(); assert.strictEqual(puts, 2, "over its own copy: fine");
  dead = true; ctx.buMake = () => mk(12); await go(); dead = false; assert.strictEqual(puts, 3);
  ctx.buMake = () => mk(13); await go(); assert.strictEqual(puts, 4, "a send whose answer was lost is still its own");
  /* the answer lost, then a send that never arrives: the copy up there is still this phone's */
  dead = true; ctx.buMake = () => mk(20); await go(); dead = false; assert.strictEqual(puts, 5);
  const real = ctx.fetch; ctx.fetch = async (u, o) => { if (o.method === "PUT") throw new Error("no signal"); return real(u, o); };
  ctx.buMake = () => mk(21); await go(); await c.clSend(true); ctx.fetch = real;
  ctx.buMake = () => mk(22); await go(); assert.strictEqual(puts, 6, "paused over its own copy"); assert.strictEqual(bu.buRead(up).data.save.career.week, 22);
  up = bu.buCode(mk(30)); ctx.buMake = () => mk(14); await go();
  assert.strictEqual(puts, 6, "wrote over the other phone's game"); assert.strictEqual(bu.buRead(up).data.save.career.week, 30);
  await go(); assert.strictEqual(puts, 6, "stays paused until the player picks");
}]);

/* the send as the page closes can't look first: a look from before the page was put away, or before one that failed, doesn't count */
checks.push(["a closing send goes on a fresh look only: not after the page was away, or after a look failed", async () => {
  const bu = load(); const mk = week => { bu.live = game(); bu.live.career.week = week; return bu.buMake(); };
  const st = fakeStorage(); st.setItem("pew2-cloud", '{"code":"K7QF-2MXP-9WCD-HT4R","on":true,"last":0,"fp":""}');
  const c = loadCloud(st), ctx = c.ctx, settle = () => new Promise(r => setImmediate(r)); let up = null, puts = 0, deaf = false, timer = null;
  Object.assign(ctx, { S: { mode: "career" }, buCode: d => bu.buCode(d), buRead: t => bu.buRead(t), buWhat: () => "", snapshot: () => ({}), fmt$: String,
    setTimeout: f => { timer = f; return 1; }, clearTimeout: () => { timer = null; },
    fetch: async (u, o) => { if (o.method === "PUT") { puts++; up = JSON.parse(o.body).code; return { ok: true, status: 200, json: async () => ({}) }; }
      if (deaf) throw new Error("no answer");
      return up ? { ok: true, status: 200, json: async () => ({ savedAt: 1, code: up }) } : { ok: false, status: 404 }; } });
  const play = week => { ctx.buMake = () => mk(week); c.clSoon(); };
  const wait = async () => { const f = timer; timer = null; if (f) f(); await settle(); };   // the 15 s go by
  const view = async hidden => { ctx.document.hidden = hidden; ctx.on.visibilitychange(); await settle(); };
  const close = async () => { await view(true); ctx.on.pagehide(); await settle(); };
  const week = () => bu.buRead(up).data.save.career.week;
  play(10); await wait(); play(11); await close(); assert.strictEqual(week(), 11, "one phone: a close right after playing still sends");
  await view(false); play(12); await view(true); assert.strictEqual(puts, 2, "sent on a look from before the page was away");
  await view(false); await wait(); assert.strictEqual(week(), 12, "one phone: what waited goes up on the way back, with no pause");
  play(13); deaf = true; await wait(); deaf = false; await close(); assert.strictEqual(puts, 3, "sent after a look that failed");
  await view(false); await wait(); assert.strictEqual(week(), 13);
  up = bu.buCode(mk(30)); await view(true); await view(false); play(14); await close();   // another phone played while this one was away
  assert.strictEqual(week(), 30, "wrote over the other phone's game as the page closed");
}]);

/* ---- two phones in the same second (1.76.230.1): a send names the copy it means to replace, and the service refuses the rest ----
   savesService stands in for Longlight's cloud saves Worker, keeping its rules for `over`. CLOUD_SERVICE can hand in the real one. */
function savesService() {
  let copy = null, clock = 1000; const reply = (status, body) => ({ ok: status === 200, status, json: async () => body });
  return async (url, o) => {
    if (o.method !== "PUT") return copy ? reply(200, Object.assign({}, copy)) : reply(404, {});
    const b = JSON.parse(o.body);
    if (copy && copy.code === b.code) return reply(200, { ok: true, receivedAt: copy.receivedAt, unchanged: true });
    if ("over" in b && b.over !== (copy ? copy.receivedAt : 0)) return reply(409, { error: "another copy is there", receivedAt: copy ? copy.receivedAt : 0 });
    copy = { savedAt: b.savedAt, receivedAt: ++clock, code: b.code };
    return reply(200, { ok: true, savedAt: b.savedAt, receivedAt: clock });
  };
}
function cloudWorld() {
  const bu = load(), URL_ = "https://saves.longlight.games/v1/pew/K7QF2MXP9WCDHT4R", W = { bu, service: (global.CLOUD_SERVICE || savesService)(), log: [], bodies: [], strip: false };
  const make = week => { bu.live = game(); bu.live.career.week = week; return bu.buMake(); };
  W.settle = async () => { for (let i = 0; i < 6; i++) await new Promise(r => setTimeout(r, 2)); };
  W.week = async () => { const r = await W.service(URL_, {}); return r.status === 404 ? null : bu.buRead((await r.json()).code).data.save.career.week; };
  W.disk = (o) => { const st = fakeStorage(); st.setItem("pew2-cloud", JSON.stringify(Object.assign({ code: "K7QF2MXP9WCDHT4R", on: true, last: 0, fp: "" }, o))); return st; };
  /* one page. before(what, n) runs as its nth request of that kind is about to arrive; answer(what, n) as its answer is on the way back: throw to lose it */
  W.phone = (name, disk = W.disk()) => {
    const c = loadCloud(disk), ctx = c.ctx, P = { name, disk, c, ctx, toasts: [], timer: null, n: { GET: 0, PUT: 0 }, before() {}, answer() {} };
    Object.assign(ctx, { S: { mode: "career" }, savStale: false, buCode: d => bu.buCode(d), buRead: t => bu.buRead(t), buWhat: s => "week " + s.career.week, snapshot: () => make(P.at).save, fmt$: String,
      confirm: () => true, sure: () => true, toast: t => P.toasts.push(t), clearTimeout: () => { P.timer = null; }, setTimeout: (f, ms) => { P.timer = { f, ms }; return 1; },
      fetch: async (u, o) => { const what = o.method || "GET", n = ++P.n[what]; W.log.push(name + " " + what);
        await P.before(what, n); if (what === "PUT") W.bodies.push(JSON.parse(o.body));
        const r = await W.service(u, o), b = await r.json(); await P.answer(what, n);
        if (W.strip) delete b.receivedAt;
        return { ok: r.ok, status: r.status, json: async () => b }; } });
    P.play = week => { P.at = week; ctx.buMake = () => make(week); c.clSoon(); };
    P.wait = async () => { const t = P.timer; P.timer = null; if (t) await t.f(); };
    P.send = async week => { P.play(week); await P.wait(); };
    P.view = async hidden => { ctx.document.hidden = hidden; ctx.on.visibilitychange(); await W.settle(); };
    P.close = async () => { await P.view(true); ctx.on.pagehide(); await W.settle(); };
    P.tap = async (id, e) => { ctx.$(id).click(e); do await W.settle(); while (c.v().clBusy); };
    P.fine = why => { assert.strictEqual(c.v().clErr, "", name + ": " + why); assert.deepStrictEqual(P.toasts, [], name + ": " + why); };
    P.paused = (week, why) => { const v = c.v(); assert.strictEqual(v.clErr, "newer", name + ": " + why); assert.strictEqual(v.clThere.save.career.week, week, name + ": " + why); };
    return P;
  };
  return W;
}
const lost = () => { throw new Error("answer lost"); };
checks.push(["two phones sending in the same second: one goes up, the other is told, and neither copy is written over", async () => {
  for (const first of [false, true]) {   // over a copy they both know, and over none at all
    const W = cloudWorld(), a = W.phone("a"); if (!first) await a.send(10);
    const b = W.phone("b", W.disk({ fp: a.c.clState().fp }));
    a.n.PUT = b.n.PUT = 0; let here = 0, go; const both = new Promise(r => { go = r; });   // both have looked before either send arrives
    a.before = b.before = async what => { if (what === "PUT") { if (++here === 2) go(); await both; } };
    a.play(20); b.play(30); const t = [a.timer.f(), b.timer.f()]; await Promise.all(t); await W.settle();
    const up = await W.week(), [won, out] = up === 20 ? [a, b] : [b, a];
    if (first && out.c.v().clErr === "failed") await out.wait();   // the real service can answer "try again later" to the second of two first copies: the usual retry finds the other one
    won.fine("its copy went up"); out.paused(up, "the other phone's game is up there");
    assert.strictEqual(out.toasts.length, 1); assert.strictEqual(out.n.PUT, 1, "sent again over the other phone's game");
    await out.send(31); assert.strictEqual(await W.week(), up, "paused until the player picks");
  }
}]);
checks.push(["Keep this one replaces the copy the player was shown, never one that came after it", async () => {
  const W = cloudWorld(), a = W.phone("a"); await a.send(10);
  const b = W.phone("b", W.disk({ fp: a.c.clState().fp })); await b.send(30); await a.send(11); a.paused(30, "b went on");
  a.before = async what => { if (what === "PUT") { a.before = () => {}; await b.send(31); } };   // yet another arrives between the look and the send
  await a.tap("clKeep"); assert.strictEqual(await W.week(), 31); a.paused(31, "the one that arrived is shown");
  a.toasts.length = 0; await a.tap("clKeep"); assert.strictEqual(await W.week(), 11); a.fine("kept");
  await a.send(12); assert.strictEqual(await W.week(), 12); a.fine("plays on");
}]);
checks.push(["one phone never hears of another: answers lost, sends that land late, a closed page, a double tap", async () => {
  const W = cloudWorld(), disk = W.disk(); let a = W.phone("a", disk);
  await a.send(10); await a.send(11); assert.deepStrictEqual(W.log, ["a GET", "a PUT", "a GET", "a PUT"], "extra requests in normal play");
  a.answer = what => { if (what === "PUT") lost(); }; await a.send(12); a.answer = () => {};
  await a.send(13); assert.strictEqual(await W.week(), 13); a.fine("the answer was lost");
  /* a send given up on lands after all, just before the next one */
  let late; const real = W.service; W.service = async (u, o) => { if (o.method === "PUT") { late = () => real(u, o); lost(); } return real(u, o); };
  await a.send(14); W.service = real; a.before = async what => { if (what === "PUT" && late) { const f = late; late = null; await f(); } };
  await a.send(15); assert.strictEqual(await W.week(), 15); a.fine("its own late send"); assert.strictEqual(a.timer, null, "still trying");
  /* the same as the page closes, and the next page finds it */
  await a.view(false); await a.send(16); a.answer = lost; a.play(17); await a.close(); assert.strictEqual(await W.week(), 17);
  a = W.phone("a2", disk); await a.send(18); assert.strictEqual(await W.week(), 18); a.fine("the closed page's send");
  W.service = async (u, o) => { if (o.method === "PUT") { late = () => real(u, o); lost(); } return real(u, o); };
  a.play(19); await a.close(); W.service = real; a = W.phone("a3", disk);
  a.before = async what => { if (what === "PUT" && late) { const f = late; late = null; await f(); } };
  await a.send(20); assert.strictEqual(await W.week(), 20); a.fine("the closed page's send, landing late");
  a.play(21); a.ctx.$("clNow").click(); await a.tap("clNow"); await a.wait(); assert.strictEqual(await W.week(), 21); a.fine("a double tap");
}]);
checks.push(["a second tab is not another phone, and a tab that has fallen behind sends nothing", async () => {
  const W = cloudWorld(), disk = W.disk(), one = W.phone("one", disk); await one.send(10);
  const two = W.phone("two", disk); two.c.clState(); await one.send(11); await two.send(12); two.fine("the other tab sent"); assert.strictEqual(await W.week(), 12);
  two.before = async what => { if (what === "PUT") { two.before = () => {}; await one.send(13); } };   // both at once
  await two.send(14); two.fine("both at once"); one.fine("both at once"); assert.strictEqual(await W.week(), 14);
  const n = W.log.length; one.play(15); one.ctx.savStale = true; await one.wait(); one.fine("behind"); assert.strictEqual(W.log.length, n, "the tab that is behind sent its older game");
}]);
checks.push(["a closing send can't replace a copy that arrived since its look, and the game says so when it comes back", async () => {
  for (const slow of [false, true]) {   // slow: the refusal comes only once the page is back
    const W = cloudWorld(), a = W.phone("a"); await a.send(10);
    const b = W.phone("b", W.disk({ fp: a.c.clState().fp })); await b.send(30);
    let go = null; if (slow) a.answer = what => what === "PUT" ? new Promise(r => { go = r; }) : null;
    a.play(11); await a.close(); assert.strictEqual(a.n.PUT, 2, "it did try"); assert.strictEqual(await W.week(), 30); assert.deepStrictEqual(a.toasts, []);
    await a.view(false); if (slow) { go(); await W.settle(); }
    await a.wait(); a.paused(30, "back again"); assert.strictEqual(await W.week(), 30);
  }
}]);
checks.push(["cloud backup: a refusal never loops, an old answer without receivedAt still works, off and offline send nothing", async () => {
  const W = cloudWorld(), a = W.phone("a"); W.strip = true; await a.send(10); await a.send(11); a.fine("old answers"); assert.strictEqual(await W.week(), 11);
  assert.deepStrictEqual(W.bodies.map(b => b.over), [0, undefined], "over made up, or left out when there was no copy");
  W.strip = false; await a.send(12); assert(W.bodies[2].over > 0, "over left out"); a.fine("a new answer");
  const real = W.service, n = a.n.PUT; W.service = async (u, o) => o.method === "PUT" ? { ok: false, status: 409, json: async () => ({ receivedAt: 5 }) } : real(u, o);
  await a.send(13); assert.strictEqual(a.n.PUT - n, 2, "one more look and send, no more"); assert.strictEqual(a.timer.ms, 60000); assert.strictEqual(a.c.v().clErr, "failed");
  W.service = real; await a.wait(); a.fine("the usual retry"); assert.strictEqual(await W.week(), 13);
  const m = a.n.PUT; W.service = async () => { throw new Error("offline"); }; a.ctx.navigator.onLine = false; await a.send(14); assert.strictEqual(a.c.v().clErr, "offline");
  W.service = real; a.ctx.navigator.onLine = true; a.ctx.on.online(); await W.settle(); a.fine("online again"); assert.strictEqual(await W.week(), 14); assert.strictEqual(a.n.PUT - m, 1);
  const k = W.log.length; await a.tap("clSeg", { target: { closest: () => ({ dataset: { cl: "0" } }) } }); await a.send(15); await a.close(); assert.strictEqual(W.log.length, k, "sent while off");
  await a.view(false); await a.tap("clSeg", { target: { closest: () => ({ dataset: { cl: "1" } }) } }); a.fine("on again"); assert.strictEqual(await W.week(), 15);
}]);

checks.push(["a cloud copy from a newer version of the game is left alone, not replaced", async () => {
  const W = cloudWorld(), a = W.phone("a"); await a.send(10);
  const real = W.service; W.service = async (u, o) => o.method === "PUT" ? real(u, o) : { ok: true, status: 200, json: async () => ({ savedAt: 5, receivedAt: 6, code: "PEW3:abcdefghij" }) };
  const n = a.n.PUT; await a.send(11); assert.strictEqual(a.n.PUT, n, "sent over it"); assert.strictEqual(a.c.v().clErr, "failed"); assert.strictEqual(a.timer.ms, 60000);
}]);
check("a loaded game that can't start leaves the player's own game as the Previous game", () => {
  const st = fs.readFileSync(STATE, "utf8"), at = st.indexOf("\nfunction loadUnread("), ls = fakeStorage(), kept = [];
  const ctx = { localStorage: ls, S: null, freshState: () => ({}), prevUnread: j => kept.push(j), savMark() {}, setTimeout() {}, toast() {} }; vm.createContext(ctx);
  runSrc(st.slice(at, st.indexOf("1500);}", at) + 7) + "\nthis.loadUnread = loadUnread;", ctx);
  ls.setItem("pew2-save", "bad"); ctx.loadUnread("bad", true); assert.deepStrictEqual(kept, []); assert.strictEqual(ls.getItem("pew2-save"), null);
  ctx.loadUnread("old", false); assert.deepStrictEqual(kept, ["old"]);   // a save found at start-up is still put aside
});
check("the units patterns read a very long name quickly", () => {
  const u = fs.readFileSync(path.join(ROOT, "src", "app", "units.js"), "utf8");
  const ctx = {}; vm.createContext(ctx); const line = k => u.split("\n").find(l => l.startsWith("const " + k + "="));
  runSrc(line("P_NUM") + "\n" + line("P_RE") + "\nthis.P_RE = P_RE;", ctx);
  const t = Date.now(); "1 to ".repeat(20000).concat("bar").replace(ctx.P_RE, ""); assert(Date.now() - t < 1500, (Date.now() - t) + " ms");
  assert.strictEqual("1 of 2 bar".replace(ctx.P_RE, "x"), "x");
});
check("the play counts say smooth, okay or slow against what the game was trying to draw, and nothing under five seconds", () => {
  const one = (f, k) => fs.readFileSync(path.join(ROOT, "src", f), "utf8").split("\n").find(l => l.startsWith(k));
  const ctx = {}; vm.createContext(ctx);
  runSrc(one("vis/loop.js", "var SMO=") + "\n" + one("vis/loop.js", "function smoTick(") + "\n" + one("app/analytics.js", "function anFps(") + "\nthis.SMO = SMO; this.smoTick = smoTick; this.anFps = anFps;", ctx);
  /* draw at fps for s seconds against a target, starting from nothing; the word for what was counted */
  const fresh = () => { Object.assign(ctx.SMO, { t0: 0, last: 0, n: 0, tgt: 0 }); ctx.SMO.all = [0, 0, 0]; ctx.SMO.run = [0, 0, 0]; };
  let now = 1000; const draw = (fps, s, tgt) => { for (let i = 0, n = Math.round(fps * s); i <= n; i++) ctx.smoTick(now + i * 1000 / fps, tgt); now += s * 1000; };
  const word = (fps, s, tgt) => { fresh(); draw(fps, s, tgt); return ctx.anFps(ctx.SMO.all); };
  assert.strictEqual(word(60, 10, 60), "smooth"); assert.strictEqual(word(52, 10, 60), "smooth"); assert.strictEqual(word(120, 10, 60), "smooth");
  assert.strictEqual(word(45, 10, 60), "okay"); assert.strictEqual(word(34, 10, 60), "okay"); assert.strictEqual(word(30, 10, 60), "slow");
  assert.strictEqual(word(30, 10, 30), "smooth", "a 30 cap called slow"); assert.strictEqual(word(20, 10, 30), "okay"); assert.strictEqual(word(12, 10, 30), "slow");
  assert.strictEqual(word(60, 4.5, 60), "", "fewer than five seconds still said something");
  assert.strictEqual(word(60, 30, 0), "", "a resting view was sampled");
  /* the middle second decides: a few bad seconds don't, most of them do */
  fresh(); draw(60, 8, 60); draw(20, 3, 60); assert.strictEqual(ctx.anFps(ctx.SMO.all), "smooth");
  fresh(); draw(60, 3, 60); draw(20, 8, 60); assert.strictEqual(ctx.anFps(ctx.SMO.all), "slow");
  /* a gap (the tab was hidden) is not a slow second, and a change of target starts the second again */
  fresh(); draw(60, 3, 60); now += 60000; draw(60, 3, 60); assert.deepStrictEqual([...ctx.SMO.all], [0, 0, 6]);
  fresh(); draw(60, 2.5, 60); draw(30, 2.5, 30); assert.deepStrictEqual([...ctx.SMO.all], [0, 0, 4]);
  assert.strictEqual(ctx.anFps([5, 0, 0]), "slow"); assert.strictEqual(ctx.anFps([2, 1, 2]), "okay"); assert.strictEqual(ctx.anFps([1, 2, 2]), "okay"); assert.strictEqual(ctx.anFps([0, 0, 4]), ""); assert.strictEqual(ctx.anFps(null), "");
  /* the word is all that may leave: it passes the notes' own filter, a count would too but is never put on a note */
  const an = fs.readFileSync(path.join(ROOT, "src", "app", "analytics.js"), "utf8");
  assert(/const w=anSmooth\(true\);if\(w\)p\.fps=w;/.test(an) && /anTrack\("\$pageleave",w\?\{fps:w\}:\{\}\)/.test(an), "fps is not the word alone");
});

(async () => {
  let bad = 0;
  for (const [name, fn] of checks) {
    try { await fn(); console.log("ok   " + name); }
    catch (e) { bad++; console.log("FAIL " + name + "\n     " + String(e && e.message || e).split("\n").join("\n     ")); }
  }
  console.log(bad ? `\n${bad} of ${checks.length} checks failed` : `\nall ${checks.length} save code checks passed`);
  process.exit(bad ? 1 : 0);
})();
