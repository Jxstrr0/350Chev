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
  vm.runInContext(dec[0] + "\n" + cln[0] + "\n" + code, ctx, { filename: "savecode.js" });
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

check("index.html carries the current savecode.js (run `node build.js` if not)", () => {
  /* the page ships without comments (tools/shrink.js), so look for savecode.js with its comments taken out the same way */
  const { shrinkJs } = require("./tools/shrink.js");
  assert(fs.readFileSync(path.join(ROOT, "index.html"), "latin1").includes(shrinkJs(fs.readFileSync(SRC, "latin1"), false)));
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
  vm.runInContext(src[0] + "\nthis.cfgGuard = cfgGuard; this.envGuard = envGuard; this.CFG_BAND = CFG_BAND;", ctx, { filename: "state.js" });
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
    SP_OBL_TXT: { nights: () => "", pulls: () => "", rep: () => "" } };
  vm.createContext(ctx);
  vm.runInContext(cln + "\n" + st.slice(at, i + 1) + "\nthis.careerGuard = careerGuard; this.cleanText = cleanText;", ctx, { filename: "state.js" });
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
    ["deal goals not a list", g => { g.career.spons.offers[0].obl = "nights"; }, g => g.career.spons.offers.length === 1],
    ["deal is null", g => { g.career.spons.active.push(null); }, g => g.career.spons.active.length === 1]
  ];
  for (const [name, spoil, ok] of cases) {
    const g = mk(); spoil(g); loadCareerGuard(g).careerGuard(); assert(ok(g), name + ": not dropped as it should be");
  }
  for (const c of [null, "x", { cv: 2 }, { pc: null, spons: null }]) loadCareerGuard({ career: c }).careerGuard();   // no career, or none of it: nothing to do, no error
});

/* ---- the rally raid's trucks (raidSafeBuild in src/app/raid.js): a save holds one truck per class, and a save can come from anyone ---- */
function loadRaidGuard() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), at = html.indexOf("Prairie Engine Works v2 — physics core");
  const mod = { exports: {} };
  vm.runInNewContext(html.slice(html.lastIndexOf("<script>", at) + 8, html.indexOf("</script>", at)), { module: mod, console }, { filename: "sim.js" });
  const SIM = mod.exports; SIM.simLateRun(fs.readFileSync(path.join(ROOT, "sim-late.js"), "utf8"));
  const src = fs.readFileSync(path.join(ROOT, "src", "app", "raid.js"), "utf8"), a = src.indexOf("\nfunction raidSafeBuild(");
  if (a < 0) throw new Error("raidSafeBuild not found in src/app/raid.js");
  let i = src.indexOf("{", a), depth = 0;
  for (; i < src.length; i++) { if (src[i] === "{") depth++; else if (src[i] === "}" && --depth === 0) break; }
  const ctx = { SIM, Object, Array, isFinite, hasOwn: (o, k) => Object.prototype.hasOwnProperty.call(o, k) };
  vm.createContext(ctx); vm.runInContext(src.slice(a, i + 1) + "\nthis.raidSafeBuild = raidSafeBuild;", ctx, { filename: "raid.js" });
  return ctx;
}
check("the raid guard keeps every truck the game can build, and turns a hand-made one back into a buildable truck", () => {
  const g = loadRaidGuard(), SIM = g.SIM, eng = { mass: 200, power: 1e5, torque: 1, cost: 0 };
  for (const c of SIM.RAID_CLASSES) {
    const stock = SIM.raidStockBuild(c.id), was = plain(SIM.raidTidyBuild(stock));
    assert.deepStrictEqual(plain(g.raidSafeBuild(plain(stock), c.id)), was, c.id + ": the stock truck was changed");
    for (const s of SIM.RAID_SLOTS) for (const p of SIM.raidPartsFor(c.id, s)) {   // every part the class can fit, one at a time, comes through as it was
      const b = plain(stock); b.parts[s] = p.id; const t = plain(SIM.raidTidyBuild(b));
      assert.deepStrictEqual(plain(g.raidSafeBuild(b, c.id)), t, c.id + ": " + s + " " + p.id + " was changed");
    }
    const spoilt = [null, "x", 7, [], { parts: "x" }, { parts: { frame: "__proto__", dampers: "constructor", tires: 7, nope: "monotube" }, front: { springRate: "1e9", preload: NaN, rebound: Infinity, __proto__: { x: 1 } }, rear: null, load: { tools: "<img>", fuel: 1e9 } },
      { parts: Object.fromEntries(SIM.RAID_SLOTS.map(s => [s, SIM.RAID_PARTS.find(p => p.slot === s && !SIM.raidFitsClass(p, c.id)) ? SIM.RAID_PARTS.find(p => p.slot === s && !SIM.raidFitsClass(p, c.id)).id : "zz"])) },
      { front: { springRate: -1e12, preload: 1e12, compHigh: 99, antiRoll: -99, tirePressure: 0 }, rear: { droopLimit: 1e9, bumpStop: -5 } }];
    for (const raw of spoilt) {
      const b = g.raidSafeBuild(raw, c.id), sent = JSON.stringify(raw);
      assert.strictEqual(b.cls, c.id);
      for (const s of SIM.RAID_SLOTS) { const p = SIM.raidFindPart(b.parts[s]); assert(p && p.slot === s && SIM.raidFitsClass(p, c.id), c.id + " " + s + " from " + sent); }
      for (const a of ["front", "rear"]) for (const k of Object.keys(b[a])) assert(typeof b[a][k] === "number" && isFinite(b[a][k]), c.id + " " + a + "." + k + " from " + sent);
      assert.deepStrictEqual(plain(SIM.raidTidyBuild(b)), plain(b), c.id + ": not tidy from " + sent);
      if (b.load) assert(SIM.RAID_SPOT_IDS.includes(b.load.tools) && SIM.RAID_FUEL_STEPS.includes(b.load.fuel), "load from " + sent);
      SIM.raidBuildTruck(b, eng);   // and the truck builds
    }
  }
});

/* ---- the raids in progress (raidSafeDay in src/app/raid-day.js): a save holds the raid's whole state ---- */
function loadDayGuard() {
  const g = loadRaidGuard(), src = fs.readFileSync(path.join(ROOT, "src", "app", "raid-day.js"), "utf8");
  const cut = (head) => { const a = src.indexOf(head); if (a < 0) throw new Error(head.trim() + " not found in src/app/raid-day.js");
    if (head.startsWith("\nconst")) return src.slice(a, src.indexOf(";", a) + 1);
    let i = src.indexOf("{", a), depth = 0; for (; i < src.length; i++) { if (src[i] === "{") depth++; else if (src[i] === "}" && --depth === 0) break; } return src.slice(a, i + 1); };
  Object.assign(g, { Number });
  vm.runInContext(cut("\nconst RAID_FREE=") + cut("\nfunction raidSafeDay(") + "\nthis.raidSafeDay = raidSafeDay;", g, { filename: "raid-day.js" });
  return g;
}
check("the raid-day guard keeps a raid the game played, and drops or mends one that doesn't add up", () => {
  const g = loadDayGuard(), SIM = g.SIM, eng = { mass: 210, cost: 0, power: 1.1e5, torque: 1 };
  /* real raids at every step: entered, mid-raid (morning and bivouac), and done */
  const real = [];
  for (const [raid, cls, drv] of [["summerSprint", "light4x4", "veteran"], ["autumnRaid", "heavy", "mechanic"], ["summerRaid", "sxs", "charger"], ["winterSprint", "heavy", "veteran"]]) {
    const st = SIM.raidEnterRaid(raid, SIM.raidTidyBuild(SIM.raidStockBuild(cls)), drv, eng);real.push(plain(st));
    for (let d = 0; d < 3 && st.phase !== "done"; d++) {
      const run = SIM.raidStartStage(st, SIM.raidMorningTruck(st), "steady");
      SIM.raidDriveStage(st, run, ["steady", d ? "push" : "steady", "conserve"]); SIM.raidFinishStage(st, run); real.push(plain(st));
      if (st.phase === "bivouac") { const jobs = []; for (const j of SIM.raidBivouacJobs(st)) if (!SIM.raidCheckJobs(st, jobs.concat([j]))) jobs.push(j); SIM.raidDoJobs(st, jobs); real.push(plain(st)); }
    }
    while (st.phase !== "done") { const run = SIM.raidStartStage(st, SIM.raidMorningTruck(st), "conserve"); SIM.raidDriveStage(st, run, ["conserve", "conserve", "conserve"]); SIM.raidFinishStage(st, run); if (st.phase === "bivouac") SIM.raidDoJobs(st, []); }
    real.push(plain(st));
  }
  real.push(plain(SIM.raidEnterRaid("nationalRaid", SIM.raidTidyBuild(SIM.raidStockBuild("heavy")), "gravelAce", eng, { budget: 54321 })));   // a career entry: the shop's cash for parts
  { const d = plain(real.find(r => r.phase === "done")); d.pay = { place: 2, of: 5, time: 20000, purse: 7000, rep: 5, restock: 300 }; real.push(d); }   // what the end of a career raid paid
  assert(real.some(r => r.results.some(x => x.iceNotes.length)), "no real raid had the ice creak: the winter case tests nothing");
  for (const r of real) assert.deepStrictEqual(plain(g.raidSafeDay(plain(r))), r, "a played raid was changed: " + r.entry.raid + " stage " + r.stage + " " + r.phase);
  { const d = plain(real[real.length - 1]); d.pay = { place: "<b>", of: 5, time: 1, purse: 1e12, rep: 5, restock: 0 }; const back = g.raidSafeDay(d); assert(back && back.pay === undefined, "a spoilt pay was kept");
    const e = plain(real[real.length - 2]); e.entry.budget = -5; assert.strictEqual(g.raidSafeDay(e).entry.budget, undefined, "a spoilt budget was kept"); }
  /* spoilt raids: null, or one the game can run (its standings, its morning, its bivouac) with every number real */
  const mid = real[3], up = (f) => { const o = plain(mid); f(o); return o; };
  const spoilt = [null, "x", 7, [], {}, { entry: null }, up(o => o.entry.raid = "__proto__"), up(o => o.entry.raid = "winterSprint"), up(o => o.entry.driver = "constructor"), up(o => o.entry.build.cls = "<img>"),
    up(o => o.entry.engine.power = 1e300), up(o => o.entry.engine.mass = "200"), up(o => o.stage = 99), up(o => o.stage = 1.5), up(o => o.phase = "<b>"), up(o => o.phase = "done"), up(o => o.results = {}),
    up(o => o.results.push(o.results[0])), up(o => o.results[0].time = -5), up(o => o.results[0].time = 1e12), up(o => o.results[0] = "x"),
    up(o => { o.results[0].stops = [{ leg: 0, at: 100, kind: "<img src=x onerror=alert(1)>", corner: 0, lost: 60, fix: "spare" }, { leg: 9, at: -1, kind: "tire", corner: 99, lost: 1e9, fix: "spare" }].concat(Array(500).fill({ leg: 0, at: 5, kind: "tire", corner: 1, lost: 10, fix: "bodge" })); }),
    up(o => { o.results[0].iceNotes = [{ leg: "<b>", seg: 0, at: -1, use: 1e9 }, { leg: 0, seg: 0, at: 5, use: NaN }].concat(Array(300).fill({ leg: 0, seg: 1, at: 10, use: 0.9 })); }),
    up(o => { o.results[0].rivals = [{ id: "__proto__", time: -1e9 }]; o.results[0].weather = { kind: "<b>", comes: true, at: "x" }; o.results[0].night = { dark: -1, seen: 1e99 }; }),
    up(o => { o.wear = { tire: "x", frame: [{ damage: 9, dir: 7, fresh: "yes" }], spin: [NaN, 1e99], t: -1 }; o.spares = { tire: 1e9, shock: -1, cv: 0.5, __proto__: { x: 1 } }; o.cond = { oil: [2, -1], spring: "x" }; o.under = { sump: 5 }; o.spent = 1e12; })];
  let nulls = 0;
  for (const raw of spoilt) {
    const sent = JSON.stringify(raw), s = g.raidSafeDay(raw === undefined ? raw : JSON.parse(JSON.stringify(raw)));
    if (s === null) { nulls++; continue; }
    const walk = (v, at) => { if (typeof v === "number") assert(isFinite(v), at + " from " + sent); else if (typeof v === "string") assert(!/[<>]/.test(v), at + " from " + sent); else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], at + "." + k); };
    walk(plain(s), "state");
    assert(s.results.length === s.stage && s.results.every(r => r.stops.length <= 60), "results from " + sent);
    SIM.raidStandings(s); if (s.phase === "morning") SIM.raidStartStage(s, SIM.raidMorningTruck(s), "steady"); if (s.phase === "bivouac") SIM.raidCheckJobs(s, SIM.raidBivouacJobs(s));
  }
  assert(nulls > 5 && nulls <= spoilt.length - 3, "the spoilt raids: " + nulls + " of " + spoilt.length + " dropped");
  assert.strictEqual(g.raidSafeDay(up(o => o.entry.raid = "__proto__")), null, "an unknown raid was kept");
  assert.strictEqual(g.raidSafeDay(up(o => o.results[0].time = -5)), null, "an impossible stage time was kept");
  const capped = g.raidSafeDay(spoilt[spoilt.length - 3]); assert(capped && capped.results[0].stops.length <= 60 && capped.results[0].stops.every(st => st.kind !== "<img src=x onerror=alert(1)>"), "stops not filtered");
});

let bad = 0;
for (const [name, fn] of checks) {
  try { fn(); console.log("ok   " + name); }
  catch (e) { bad++; console.log("FAIL " + name + "\n     " + String(e && e.message || e).split("\n").join("\n     ")); }
}
console.log(bad ? `\n${bad} of ${checks.length} checks failed` : `\nall ${checks.length} save code checks passed`);
process.exit(bad ? 1 : 0);
