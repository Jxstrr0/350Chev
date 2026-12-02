#!/usr/bin/env node
/* Prairie Engine Works: the rally raid parity check.
 *
 *   node tools/raid-parity.js          run every case in tools/raid-golden.json through PEW's raid physics and compare
 *   node tools/raid-parity.js --only sxs   only the cases (and number groups) whose name contains "sxs"
 *
 * What it is for: the raid's physics (src/sim/raid.js, raid-run.js, raid-wear.js, raid-laps.js, raid-build.js, raid-days.js, raid-stage.js and raid-day.js) is translated by hand from Bump Stop's
 * TypeScript (Jxstrr0/BumpStop). tools/raid-golden.json holds Bump Stop's own numbers for a fixed set of drives, made by a
 * scratch script outside both repos at the Bump Stop commit written in the file: each class's test mule over each ground
 * recipe with fixed seeds (the road it builds, the truck's sag and travel, damper heat, peaks, bottom-outs, oil temperatures
 * along the way and where everything ends up), plus the maths helpers and the random numbers; and lap runs on the three
 * test rigs for each mule and for the balance bot's weak-spot builds (every lap, the break, the trace before it, the wear,
 * the history, the landings, the feel and the poses; long lists as a checksum); and about 200 truck builds (sim/raid-build.js)
 * with Bump Stop's own engines passed in, from every part swapped into the stock build to settings past their ranges and
 * every load, plus three built trucks round the torture loop. tools/raid-golden-days.json holds ten whole raids (every raid
 * once, the three classes, all four drivers, a career entry with its own seed, hours, budget, spares and faster wear, a low
 * truck that bottoms out, studded and plain tyres in winter): each morning's numbers, every stage's record, trace, clips,
 * wear, condition, dents and standings, and each bivouac's jobs; plus the pieces on their own. This runs the same cases on the
 * built page's physics (index.html + sim-late.js, like tools/sim-test.js) and fails on any number more than 0.01% out.
 * A translation that drifts gets caught here. Run it in every raid PR. Once the raid starts changing the physics on purpose
 * (your engine bolted in), only the cases that use the plain test mules stay in the golden file.
 * Zero dependencies. Run node build.js first. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const arg = process.argv.slice(2), oi = arg.indexOf("--only"), ONLY = oi >= 0 ? arg[oi + 1] : null;
const TOL = 1e-4;            // 0.01%
const ABS = 1e-12;           // numbers this close to zero count as equal whatever the percentage

function loadSim() {
  const h = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), i = h.indexOf("Prairie Engine Works v2 — physics core");
  if (i < 0) throw new Error("index.html has no physics block; run node build.js");
  const m = { exports: {} };
  vm.runInThisContext("(function(module,exports){" + h.slice(h.lastIndexOf("<script>", i) + 8, h.indexOf("</script>", i)) + "\n})", { filename: "sim (index.html)" })(m, m.exports);
  m.exports.simLateRun(fs.readFileSync(path.join(ROOT, "sim-late.js"), "utf8"));
  return m.exports;
}
const SIM = loadSim();
const G = JSON.parse(fs.readFileSync(path.join(__dirname, "raid-golden.json"), "utf8"));
/* the raid days (sim/raid-days.js, raid-stage.js, raid-day.js) have their own file: whole raids, stage by stage */
const GD = JSON.parse(fs.readFileSync(path.join(__dirname, "raid-golden-days.json"), "utf8"));
for (const k of Object.keys(GD.out)) G.out[k] = GD.out[k];

/* a patch deep-merged into a test mule: objects merge, everything else replaces (the golden script does the same) */
function merge(a, b) {
  if (b === null || typeof b !== "object" || Array.isArray(b)) return b;
  const out = Array.isArray(a) ? a.slice() : Object.assign({}, a);
  for (const k of Object.keys(b)) out[k] = (a && typeof a[k] === "object" && !Array.isArray(a[k])) ? merge(a[k], b[k]) : merge(undefined, b[k]);
  return out;
}

/* the same flattening as the golden script: numbers as they are, booleans 0/1, null -1, strings a fixed code, long number
   lists as [length, sum, sum of squares, first, last, min, max], objects in sorted key order. A missing or extra field shows
   up as a different count. */
function strCode(s) { let h = s.length * 1000; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i) * (i + 1); return h; }
function flat(v, out) {
  out = out || [];
  if (v === null || v === undefined) { out.push(-1); return out; }
  if (typeof v === "number") { out.push(v); return out; }
  if (typeof v === "boolean") { out.push(v ? 1 : 0); return out; }
  if (typeof v === "string") { out.push(strCode(v)); return out; }
  if (ArrayBuffer.isView(v) || (Array.isArray(v) && v.length > 8 && v.every(x => typeof x === "number"))) {
    const a = Array.from(v);
    let s = 0, q = 0, lo = Infinity, hi = -Infinity;
    for (const x of a) { s += x; q += x * x; if (x < lo) lo = x; if (x > hi) hi = x; }
    out.push(a.length, s, q, a.length ? a[0] : 0, a.length ? a[a.length - 1] : 0, a.length ? lo : 0, a.length ? hi : 0);
    return out;
  }
  if (Array.isArray(v)) { out.push(v.length); for (const x of v) flat(x, out); return out; }
  const ks = Object.keys(v).sort();
  out.push(ks.length);
  for (const k of ks) { out.push(strCode(k)); flat(v[k], out); }
  return out;
}

/* the same numbers, in the same order, as the golden script writes */
function run() {
  const out = {}, M = SIM.raidMaths(), R = SIM.raidRng;
  const xs = [-700, -20, -3.3, -1, -0.5, -1e-3, 0, 1e-3, 0.37, 1, 2.5, 7.77, 50, 700];
  out["det.exp"] = xs.map(x => M.exp(x));
  const ps = [1e-300, 1e-8, 0.003, 0.5, 0.7071, 1, 1.41, 2, 3.7, 1e5, 6.5e7, 1e300];
  out["det.log"] = ps.map(x => M.log(x));
  out["det.pow"] = ps.map(p => M.pow(p, 0.4)).concat(ps.map(p => M.pow(p, -1.7)));
  out["det.powInt"] = [M.powInt(1.5, 7), M.powInt(-2.2, 3), M.powInt(3, -4), M.powInt(0.9, 0)];
  const as = [-1000, -31.4, -7, -3.2, -1.57, -0.4, 0, 0.1, 0.785, 1.6, 3.14159, 4.8, 9.99, 250, 1e4];
  out["det.sin"] = as.map(x => M.sin(x));
  out["det.cos"] = as.map(x => M.cos(x));
  out["det.atan"] = as.map(x => M.atan(x));
  out["det.atan2"] = as.map((a, i) => M.atan2(a, as[(i * 7) % as.length])).concat([M.atan2(1, 0), M.atan2(-1, 0), M.atan2(0, 0), M.atan2(0, -1)]);
  out["det.sCurve"] = as.map(x => M.sCurve(x));
  for (const seed of [0, 1, 42, 12345, 4294967295]) {
    const r = R(seed), v = [];
    for (let i = 0; i < 8; i++) v.push(r.next());
    for (let i = 0; i < 4; i++) v.push(r.range(-3, 5));
    for (let i = 0; i < 6; i++) v.push(r.int(2, 9));
    v.push(r.chance(0.3) ? 1 : 0, r.chance(0.7) ? 1 : 0);
    v.push(r.pick([10, 20, 30, 40, 50]));
    v.push(r.weighted([{ item: 1, weight: 0.2 }, { item: 2, weight: 1.5 }, { item: 3, weight: 0.3 }]));
    v.push(...r.shuffle([1, 2, 3, 4, 5, 6, 7]));
    const f = r.fork("washboard");
    v.push(f.state, f.next(), f.fork("drift").next(), r.state);
    out["rng." + seed] = v;
  }
  out["rng.hash"] = ["", "rough-shared", "rough-left", "rough-right", "washboard", "drift", "depth", "whoops", "rocks", "jumps", "heaves", "night-ruts"].map(SIM.raidHash);
  const temps = [243.15, 263.15, 273.15, 293.15, 313.15, 353.15, 393.15, 423.15, 443.15, 473.15];
  for (const k of ["light4x4", "heavy", "sxs"]) {
    const d = SIM.RAID_MULES[k].front.damper;
    out["damp." + k + ".mult"] = temps.map(t => SIM.raidDampMult(t, d));
    out["damp." + k + ".multSpool"] = temps.map(t => SIM.raidDampMult(t, Object.assign({}, d, { oilSense: 0.5 })));
    out["damp." + k + ".force"] = [-3, -0.5, -0.1, 0, 0.05, 0.2, 1.5, 4].map(v => SIM.raidDamperForce(v, d));
    out["damp." + k + ".cool"] = [0, 5, 20].map(v => SIM.raidCooling(d, v));
  }
  const d0 = SIM.RAID_MULES.light4x4.front.damper;
  const spool = Object.assign({}, d0, { position: { mid: 0.9, zone: 0.35, end: 3.5 } });
  const ext = Object.assign({}, d0, { zones: { mid: 0.85, steps: [{ from: 0.45, scale: 1.2 }, { from: 0.66, scale: 1.55 }, { from: 0.85, scale: 2.1 }], port: 0.06 } });
  const cs = [-0.2, -0.12, -0.08, -0.03, 0, 0.04, 0.08, 0.11, 0.14, 0.17, 0.2];
  out["pos.spool"] = [].concat(...cs.map(c => [SIM.raidPosScale(c, 1, spool, 0.17, 0.13), SIM.raidPosScale(c, -1, spool, 0.17, 0.13)]));
  out["pos.bypass"] = [].concat(...cs.map(c => [SIM.raidPosScale(c, 1, ext, 0.17, 0.13), SIM.raidPosScale(c, -1, ext, 0.17, 0.13)]));
  out["pos.bypassScale"] = [0, 0.3, 0.44, 0.47, 0.5, 0.6, 0.67, 0.7, 0.86, 0.95, 1.2].map(o => SIM.raidBypass(o, ext.zones));

  for (const c of G.cases) {
    if (ONLY && !c.name.includes(ONLY)) continue;
    const setup = merge(SIM.RAID_MULES[c.cls], c.patch || {});
    const prof = SIM.raidProfile(c.ground, c.length, R(c.seed), c.mod);
    if (c.table) SIM.raidStampTable(prof, c.table);
    const n = prof.left.length;
    let sl = 0, sr = 0, qq = 0;
    for (let i = 0; i < n; i++) { sl += prof.left[i]; sr += prof.right[i]; qq += prof.left[i] * prof.left[i] + prof.right[i] * prof.right[i]; }
    const at = [0, 0.1, 0.33, 0.5, 0.77, 0.999].map(f => Math.floor(f * (n - 1)));
    out[c.name + "/profile"] = [n, prof.length, prof.grip != null ? prof.grip : 1, sl, sr, qq, ...at.map(i => prof.left[i]), ...at.map(i => prof.right[i]),
      SIM.raidHeightAt(prof.left, prof.step, 123.4567), SIM.raidRoadUnder(prof, 1, 77.7, 0.3), SIM.raidRoadUnder(prof, 2, 210.01, 0.25)];
    const p = SIM.raidRideParams(setup);
    out[c.name + "/params"] = [...p.staticCompression, ...p.staticTire, ...p.bumpTravel, ...p.droopTravel, ...p.barRest, ...p.bumpStopStart, ...p.bumpStopRise, ...p.cornerY];
    const s = SIM.raidRest(c.air, c.oil != null ? c.oil : c.air);
    const r = SIM.raidDrive(s, p, prof, { speed: c.speed, traceEvery: G.traceEvery });
    const st = r.stats;
    out[c.name + "/stats"] = [st.steps, st.time, st.distance, st.airTime, ...st.damperEnergy, ...st.peakTemp, ...st.minDamping, ...st.bottomOuts, ...st.peakCompression, ...st.peakDroop, ...st.peakLoad];
    out[c.name + "/trace"] = [].concat(...r.trace.map(t => [t.t, t.x, ...t.oilTemp, ...t.compression]));
    out[c.name + "/end"] = [s.t, s.x, s.z, s.vz, s.pitch, s.vPitch, s.roll, s.vRoll, ...s.wheelZ, ...s.wheelV, ...s.roadPrev, ...s.oilTemp, ...s.bottomed.map(b => (b ? 1 : 0)), SIM.raidEnergy(s, p, prof)];
  }

  // lap runs (sim/raid-wear.js, sim/raid-laps.js): each test mule on each rig, and the balance bot's weak-spot builds
  const RIGS = SIM.RAID_RIGS, want = c => !ONLY || c.name.includes(ONLY);
  for (const c of G.lapCases) {
    if (!want(c)) continue;
    const r = SIM.raidRunLaps(c.ride, c.wear, RIGS[c.rig], c.seed, { airTemp: c.air });
    out[c.name + "/laps"] = flat(r.laps);
    out[c.name + "/broken"] = flat([r.broken, r.brokenLap]);
    out[c.name + "/trace"] = flat(r.trace);
    out[c.name + "/wear"] = flat([r.wear, SIM.raidDamageOf(r.wear), SIM.raidWorstDamage(r.wear)]);
    out[c.name + "/history"] = flat(r.history);
    out[c.name + "/landings"] = flat(r.landings);
  }
  const lapCase = name => G.lapCases.find(l => l.name === name);
  // the same run a few steps at a time, the feel taken now and then, poses kept
  for (const c of G.chunkCases) {
    if (!want(c)) continue;
    const src = lapCase(c.from), rig = RIGS[c.rig];
    const r = SIM.raidStartLaps(src.ride, src.wear, rig, c.seed, { airTemp: c.air, poses: c.poses });
    const feel = [];
    let calls = 0, mid = [];
    while (!r.done) {
      SIM.raidAdvanceLaps(r, c.every);
      calls++;
      if (calls % 5 === 0) feel.push(...flat(SIM.raidTakeFeel(r)));
      if (calls === 40) mid = [SIM.raidLastPoses(r.poses, 0.5), SIM.raidPosesSince(r.poses, r.s.t - 0.2)];
    }
    feel.push(...flat(SIM.raidTakeFeel(r)));
    const res = SIM.raidLapResult(r);
    out[c.name + "/feel"] = [calls, ...feel];
    out[c.name + "/poses"] = flat([r.poses, mid, SIM.raidLastPoses(r.poses, 1)]);
    out[c.name + "/result"] = flat([res.laps, res.broken, res.brokenLap, res.trace, res.wear, res.history, res.landings]);
    out[c.name + "/road"] = [SIM.raidLapLength(rig), ...flat(SIM.raidRigRoad(rig, src.ride, c.seed).map(pr => [pr.length, pr.left, pr.right, pr.grip != null ? pr.grip : 1]))];
  }
  // one section driven with wear, as the raid's stages will
  if (!ONLY || "section.light4x4.weak-mounts".includes(ONLY)) {
    const wk = lapCase("laps.light4x4.weak-mounts");
    const prof = SIM.raidProfile("rough", 1500, R(77)), p = SIM.raidRideParams(wk.ride), s = SIM.raidRest(293.15);
    const run = SIM.raidWearRun(wk.wear, p, true), poses = SIM.raidPoseLog(4);
    const st = SIM.raidDriveWithWear(s, p, run, prof, 22, undefined, poses);
    out["section.light4x4.weak-mounts"] = flat([st, run.w, poses, s]);
  }
  // trucks (sim/raid-build.js): Bump Stop's own engines passed in as the engine, every part, settings past their ranges, loads
  const pick = o => ({ ride: o.ride, wear: o.wear, mass: o.mass, runMass: o.runMass, load: o.load, balance: o.balance, cost: o.cost, power: o.power, front: o.front, rear: o.rear, set: [o.build.front, o.build.rear, o.build.load] });
  const asPew = b => { const parts = Object.assign({}, b.parts); delete parts.engine; return Object.assign({}, b, { parts: parts }); };
  const engineOf = b => G.engines[b.parts.engine];
  for (const c of G.buildCases) {
    if (!want(c)) continue;
    const b = asPew(c.build), e = engineOf(c.build);
    out[c.name] = flat(pick(SIM.raidBuildTruck(b, e)));
    out[c.name + "/check"] = flat(SIM.raidCheckBuild(b, e, { budget: SIM.RAID_KITS[b.cls].budget }));
    out[c.name + "/tidy"] = flat((t => ({ cls: t.cls, front: t.front, rear: t.rear, load: t.load }))(SIM.raidTidyBuild(b)));
    if (G.out[c.name + "/tight"]) out[c.name + "/tight"] = flat(SIM.raidCheckBuild(b, e, { budget: 1000 }));
  }
  if (!ONLY || "build.".includes(ONLY) || ONLY.startsWith("build")) {
    out["build.clickScale"] = [-9, -4, -1, 0, 1, 2, 4, 9].map(SIM.raidClickScale);
    const C3 = ["light4x4", "heavy", "sxs"];
    out["build.fuel"] = flat([[].concat(...[0.25, 0.5, 1].map(f => [].concat(...C3.map(cls => [SIM.raidFuelRangeKm(cls, f), SIM.raidFuelStops(cls, f, 89999), SIM.raidFuelStops(cls, f, 90000), SIM.raidFuelStops(cls, f, 360000), SIM.raidFuelStops(cls, f, 720001)])))), [0, 0.3, 0.37, 0.38, 0.9, 2, -1].map(SIM.raidSnapFuel), SIM.raidTidyLoad({ tools: "rear-right", fuel: 0.4 }), SIM.raidTidyLoad({})]);
    out["build.shift"] = flat([SIM.raidLoadShift("heavy", { tools: "rear-left", fuel: 0.25 }, 7000, { front: 125, rear: 80 }), SIM.raidLoadShift("sxs", undefined, 800), SIM.raidLoadShift("light4x4", { tools: "front-right", fuel: 1 }, 1600)]);
  }
  for (const name of G.buildDriven) {
    if (ONLY && !name.includes(ONLY)) continue;
    const c = G.buildCases.find(x => x.name === name), tk = SIM.raidBuildTruck(asPew(c.build), engineOf(c.build));
    const r = SIM.raidRunLaps(tk.ride, tk.wear, RIGS.tortureLoop, 21, { airTemp: 303.15 });
    out[name + "/laps"] = flat([r.laps, r.broken, r.brokenLap, r.history]);
  }
  runDays(out, asPew, engineOf);
  return out;
}

/* Whole raids (sim/raid-day.js), the same calls as the golden script: each morning's roadbook numbers at every pace call,
   the stage driven leg by leg with the case's pace calls (a look at the clock every 7th piece), the record, the trace, the
   3D clips and highlights, the truck's wear, condition and dents, the standings, then the bivouac's jobs, taking them in
   order while they fit. Then the pieces on their own: recovery, condition, rivals, ice, weather and night. */
function runDays(out, asPew, engineOf) {
  const T = SIM.raidDayTables(), PACES = ["conserve", "steady", "push"];
  for (const c of GD.raidCases) {
    if (ONLY && !c.name.includes(ONLY) && !"raid.".includes(ONLY)) continue;
    const state = SIM.raidEnterRaid(c.raid, asPew(c.build), c.driver, engineOf(c.build), c.extra || undefined), raid = SIM.raidOf(state);
    let i = 0;
    while (state.phase !== "done") {
      const pre = c.name + "/s" + i;
      const set = c.settings && c.settings[i] ? Object.assign({}, state.entry.build, { load: c.settings[i] }) : undefined;
      const truck = SIM.raidMorningTruck(state, set), spec = raid.stages[state.stage], segs = spec.segments;
      out[pre + "/morning"] = flat({
        power: SIM.raidPowerRatio(truck), legs: SIM.raidStageLegs(truck.build.cls, spec), w: SIM.raidDayWeather(state), mt: SIM.raidMarathonTonight(state), ml: SIM.raidMarathonLastNight(state),
        h: SIM.raidHeightFactor(truck), g: SIM.raidGuardShare(truck), tools: SIM.raidKitTools(truck),
        p: PACES.map(pace => ({
          speeds: segs.map(s => SIM.raidGroundSpeed(truck, c.driver, s.ground, pace)), corners: segs.map(s => SIM.raidCornerSpeed(truck, s.ground)),
          night: SIM.raidNightOutlook(spec, truck, c.driver, pace), ice: SIM.raidIceAtPace(spec, truck, c.driver, pace),
          stuck: SIM.raidStuckOutlook(truck, segs, pace), under: SIM.raidUnderOutlook(truck, segs, pace), tow: [SIM.raidTowShare(truck, "bogged", pace), SIM.raidTowShare(truck, "hungUp", pace)]
        }))
      });
      const paces = c.paces[i % c.paces.length], run = SIM.raidStartStage(state, truck, paces[0]);
      out[pre + "/start"] = flat({ legs: run.legs, rivals: run.rivals, close: SIM.raidClosingTime(run), air: SIM.raidAirNow(run), nextFuel: run.nextFuel, truck: { ride: run.truck.ride, wear: run.truck.wear } });
      let calls = 0;
      const mid = [];
      while (run.status !== "finished") {
        if (run.status === "checkpoint") SIM.raidLeaveCheckpoint(run, paces[run.leg + 1]);
        else {
          SIM.raidAdvanceStage(state, run);
          calls++;
          if (calls % 7 === 0) mid.push(run.at, run.time, ...run.oil, run.legStops, run.eased, SIM.raidCoolingTime(run));
        }
      }
      const rec = SIM.raidFinishStage(state, run);
      out[pre + "/record"] = flat(rec);
      out[pre + "/mid"] = flat([calls, mid]);
      out[pre + "/trace"] = flat([run.trace.distance, run.trace.oil, run.trace.wear, run.clock.at, run.clock.time]);
      out[pre + "/clips"] = flat(run.clips.map(k => ({ at: k.at, leg: k.leg, ground: k.ground, speed: k.speed, road: [k.road.length, k.road.step, k.road.left, k.road.right],
        x: k.poses.map(p => p.x), z: k.poses.map(p => p.z), w: k.poses.map(p => p.wheelZ[2]), t: [k.poses[0].t, k.poses[k.poses.length - 1].t], broken: k.broken })));
      out[pre + "/high"] = flat([0, 1, 2].map(leg => SIM.raidLegHighlights(run.clips, leg, 3, [run.legs[leg].from + 1500]).map(k => k.at)));
      out[pre + "/state"] = flat({ wear: state.wear, cond: state.cond, under: state.under, spares: state.spares, spent: state.spent, phase: state.phase, all: SIM.raidStandings(state), one: SIM.raidStandings(state, i) });
      if (state.phase === "bivouac") {
        const jobs = SIM.raidBivouacJobs(state), chosen = [];
        for (const j of jobs) if (!SIM.raidCheckJobs(state, chosen.concat([j]))) chosen.push(j);
        out[pre + "/bivouac"] = flat({ hours: SIM.raidBivouacHours(state), spares: SIM.raidNightSpares(state), money: SIM.raidPartsMoney(state), marathon: SIM.raidIsMarathonNight(state), rest: SIM.raidIsRestDay(state), swept: SIM.raidSweptIn(state), jobs: jobs, all: SIM.raidCheckJobs(state, jobs), chosen: chosen.length });
        SIM.raidDoJobs(state, chosen);
        out[pre + "/after"] = flat({ wear: state.wear, cond: state.cond, under: state.under, spares: state.spares, spent: state.spent });
      }
      i++;
    }
  }
  if (ONLY && !"raid.units".includes(ONLY)) return;
  const u = [];
  for (const cls of ["light4x4", "heavy", "sxs"]) {
    const tk = SIM.raidBuildTruck(SIM.raidStockBuild(cls), SIM.raidRefEngine(cls));
    for (const kind of ["bogged", "hungUp"]) for (const d of [0, 0.2, 0.5, 0.8, 1]) u.push(SIM.raidRecoveryFor(tk, kind, d));
    u.push(SIM.raidSnowbankRecovery(tk), SIM.raidConditionEffect("oil", 0.5), SIM.raidConditionEffect("spring", 1.4), SIM.raidConditionEffect("bushing", 0.3));
    const worn = SIM.raidWornTruck(tk, { oil: [0.4, 0.7], spring: [0.2, 0.9], bushing: [0.5, 0.1] });
    u.push(worn.ride.front, worn.ride.rear, worn.wear.front.mount, worn.wear.rear.mount);
    u.push(SIM.raidRivalStages(cls, [3000, 3600, 4200], 160, 0.45, 777, SIM.raidRivalsIn(cls), false), SIM.raidRivalStages(cls, [3000, 3600, 4200], 160, 0.9, 778, SIM.raidRivalsIn(cls), true));
  }
  const sheet = { thickness: 0.45, waveSpeed: 55 / 3.6 };
  u.push([1000, 5000, 12000, 20000].map(m => SIM.raidIceSafeSpeed(m, sheet)), [0, 5, 10, 15, 20, 30].map(v => SIM.raidWaveFactor(v, 15)), SIM.raidIceReading(9000, 12, sheet), SIM.raidIceReading(14000, 14, sheet));
  u.push([0, 0.2, 0.4, 0.5, 0.7, 0.9, 1].map(SIM.raidForecastWord));
  for (const id of Object.keys(T.raids)) for (let s = 0; s < T.raids[id].stages.length; s++) {
    const spec = T.raids[id].stages[s], km = spec.segments.reduce((a, x) => a + x.km, 0);
    for (const seed of [11, 222, 3333]) { const w = SIM.raidStageWeather(seed, s, spec, T.raids[id].season, km); u.push(w, w ? [SIM.raidForecastAt(w, w.from - 1000), SIM.raidForecastAt(w, w.from + 10)] : null); }
  }
  for (const g of ["graded", "snow", "ice", "rocks"]) for (const st of [false, true]) { const b = SIM.raidBraking(g, st, 0.8); u.push(b, SIM.raidSightSpeed(190, b), SIM.raidStopDistance(20, b), SIM.raidUnseenShare(T.beam, 18, b)); }
  out["raid.units"] = flat(u);
}

/* JSON keeps Infinity as null; read both sides the same way */
const num = v => (v === null ? Infinity : v);
const t0 = Date.now(), got = run();
let checked = 0, groups = 0, worst = 0, worstAt = "";
const bad = [];
for (const k of Object.keys(G.out)) {
  if (ONLY && !k.includes(ONLY)) continue;
  const want = G.out[k], have = got[k];
  if (!have) { bad.push(k + ": PEW made no numbers for this"); continue; }
  if (have.length !== want.length) { bad.push(k + ": " + have.length + " numbers, Bump Stop has " + want.length); continue; }
  groups++;
  for (let i = 0; i < want.length; i++) {
    const a = num(want[i]), b = num(have[i]); checked++;
    if (a === b || (isNaN(a) && isNaN(b))) continue;
    const d = Math.abs(a - b), rel = d / Math.max(Math.abs(a), Math.abs(b));
    if (d <= ABS) continue;
    if (rel > worst) { worst = rel; worstAt = k + " #" + i; }
    if (rel > TOL) bad.push(k + " #" + i + ": Bump Stop " + a + ", PEW " + b + " (" + (rel * 100).toPrecision(3) + "% out)");
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
if (bad.length) {
  console.log(bad.slice(0, 40).join("\n") + (bad.length > 40 ? "\n… and " + (bad.length - 40) + " more" : ""));
  console.log("\nFAIL: " + bad.length + " of " + checked + " numbers are more than 0.01% off Bump Stop (" + G.from + ")");
  process.exit(1);
}
console.log("all " + checked + " raid numbers in " + groups + " groups match Bump Stop (" + G.from + ")" + (worst ? ", worst " + (worst * 100).toPrecision(2) + "% at " + worstAt : ", exactly") + " (" + secs + " s)");
