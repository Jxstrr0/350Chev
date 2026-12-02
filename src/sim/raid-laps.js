  /* =====================================================================
     RALLY RAID, THE RIGS: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9: src/sim/landing.ts and
     src/sim/laps.ts, without its 3D-only roll-out), number for number; the rigs are RAID_RIGS in sim/raid.js.
     Lap runs drive a test loop faster and faster until something breaks, with heat and wear carried from lap to lap. A run can
     go all at once (raidRunLaps) or a few steps at a time (raidStartLaps, then raidAdvanceLaps as often as you like), so a rig
     can show it live; both give exactly the same result. Every step runs in full detail (no sampling), because a break needs
     the exact moment and its trace.
     The jump ramp's landing score: raidWatchLanding only reads the sim. It watches for the truck leaving the lip, times the
     flight, notes where the wheels come back down (short on the flat top, on the landing slope, or past it on the flat), which
     end touched first and how far the nose was from the ground's own angle; then for RAID_LANDING.settle it watches each end's
     bump stops, every bottom-out, the body's hardest jolt and any bounce, and scores the landing out of 100. Pitch is positive
     nose up, so a nose dive is a negative angle against the ground.
     ===================================================================== */

  /* ---------- the jump ramp's landing (landing.ts) ---------- */
  const RAID_DEG = 180 / RAID_PI;
  /* the watch over one jump, reset at the start of each lap: plain numbers, like the rest of the sim */
  function raidLandingWatch(jump, lap, speed, s) {
    const m = raidTableMarks(jump);
    return { jump: jump, lip: m.lip, topEnd: m.topEnd, landEnd: m.landEnd, phase: "before", lap: lap, speed: speed, offSteps: 0, takeoffT: 0, takeoffX: 0, air: 0, touchT: 0, touchX: 0, spot: "none", first: "level", angle: 0, bumpStops: [false, false], bottoms: [0, 0, 0, 0], wasBottomed: s.bottomed.slice(), bounces: 0, bounceSteps: 0, peakG: 0, travel: 0, lastVz: s.vz, marks: [] };
  }
  /* the ground's angle under the truck at centre-of-mass position x (radians, positive = rising ahead) */
  function raidGroundAngle(profile, p, x) {
    const front = raidHeightAt(profile.left, profile.step, x + p.setup.cgToFront), rear = raidHeightAt(profile.left, profile.step, x - p.setup.cgToRear);
    return raidAtan2(front - rear, p.setup.cgToFront + p.setup.cgToRear);
  }
  /* Look at one step on the jump's piece (after raidStep has moved the truck). Returns a score once the landing has been watched
     long enough, otherwise null. */
  function raidWatchLanding(w, s, p, f, profile) {
    if (w.phase === "done") return null;
    const L = RAID_LANDING, DT = RAID_DT;
    const front = s.x + p.setup.cgToFront, rear = s.x - p.setup.cgToRear;
    const frontDown = f.tire[0] > 0 || f.tire[1] > 0, rearDown = f.tire[2] > 0 || f.tire[3] > 0, allOff = !frontDown && !rearDown;
    if (w.phase === "before") {
      if (allOff && front > w.lip - L.liftFrom) {
        if (w.offSteps === 0) { w.takeoffT = s.t; w.takeoffX = s.x; }
        w.offSteps++;
        if (w.offSteps * DT >= L.minAir) { w.phase = "air"; w.air = w.offSteps * DT; w.marks.push({ t: w.takeoffT, kind: "takeoff", corner: -1 }); }
      } else {
        w.offSteps = 0;
        // too slow to fly: the rear wheels rolled down off the top. Watch it settle on the slope.
        if (rear > w.topEnd) raidTouchDown(w, s, p, profile, frontDown, rearDown, "none");
      }
      w.lastVz = s.vz;
      return null;
    }
    if (w.phase === "air") {
      if (allOff) { w.air += DT; w.lastVz = s.vz; return null; }
      // where the end that touched first is: short on the top, on the slope, or past it on the flat
      const at = frontDown && !rearDown ? front : rearDown && !frontDown ? rear : s.x;
      raidTouchDown(w, s, p, profile, frontDown, rearDown, at < w.topEnd ? "short" : at > w.landEnd ? "flat" : "slope");
    }
    // landed: the bump stops, bottom-outs, bounces and the body's jolt
    for (let i = 0; i < 4; i++) {
      const c = f.compression[i], ax = p.axle[i], end = i < 2 ? 0 : 1;
      if (c > p.bumpStopStart[i] && !w.bumpStops[end]) { w.bumpStops[end] = true; w.marks.push({ t: s.t, kind: "bumpStop", corner: i }); }
      const use = c / ax.bumpTravel;
      if (use > w.travel) w.travel = use;
      const bottomed = s.bottomed[i];
      if (bottomed && !w.wasBottomed[i]) { w.bottoms[i] = w.bottoms[i] + 1; w.marks.push({ t: s.t, kind: "bottom", corner: i }); }
      w.wasBottomed[i] = bottomed;
    }
    const g = Math.abs((s.vz - w.lastVz) / DT) / RAID_G;
    w.lastVz = s.vz;
    if (g > w.peakG) w.peakG = g;
    if (allOff) {
      w.bounceSteps++;
      if (w.bounceSteps * DT >= L.minAir && w.bounceSteps * DT < L.minAir + DT) { w.bounces++; w.marks.push({ t: s.t, kind: "bounce", corner: -1 }); }
    } else w.bounceSteps = 0;
    return s.t - w.touchT >= L.settle ? raidFinishLanding(w, s.t) : null;
  }
  function raidTouchDown(w, s, p, profile, frontDown, rearDown, spot) {
    w.phase = "landed";
    w.spot = spot;
    w.touchT = s.t;
    w.touchX = s.x;
    if (spot === "none") { w.takeoffT = s.t; w.takeoffX = s.x; }
    w.first = frontDown && !rearDown ? "front" : rearDown && !frontDown ? "rear" : "level";
    w.angle = (s.pitch - raidGroundAngle(profile, p, s.x)) * RAID_DEG;
    w.marks.push({ t: s.t, kind: "touch", corner: w.first === "front" ? 0 : w.first === "rear" ? 2 : -1 });
  }
  /* Score the landing as it stands: { lap, speed, spot, first, air (s), flown (m), angle (degrees, negative = nose down),
     bumpStops [front, rear], bottoms per corner, bounces, peakG, travel (most of the bump travel used, 1 = the hard limit), score
     out of 100, grade (clean, firm, hard), from / touch / to (s into the run), marks (moments for the replay) }. The lap runner
     also calls this when the truck breaks (or the lap ends) part-way through the watch. Null if it hadn't reached the jump. */
  function raidFinishLanding(w, now) {
    if (w.phase === "before" || w.phase === "done") return null;
    // it broke in the air (rare): count it as a landing that never came
    if (w.phase === "air") w.touchT = now;
    w.phase = "done";
    const L = RAID_LANDING;
    const bottomCorners = w.bottoms.filter(n => n > 0).length;
    let score = 100;
    score -= Math.max(0, Math.abs(w.angle) - L.levelWithin) * L.perDegree;
    score -= (Number(w.bumpStops[0]) + Number(w.bumpStops[1])) * L.bumpStop;
    score -= Math.min(bottomCorners, L.bottomCap) * L.bottom;
    score -= w.bounces * L.bounce;
    score -= Math.min(L.gCap, Math.max(0, w.peakG - L.gFrom) * L.perG);
    if (w.spot === "short") score -= L.short;
    if (w.spot === "flat") score -= L.flat;
    score = Math.round(Math.max(0, Math.min(100, score)));
    return {
      lap: w.lap, speed: w.speed, spot: w.spot, first: w.first,
      air: w.spot === "none" ? 0 : w.air, flown: w.spot === "none" ? 0 : w.touchX - w.takeoffX, angle: w.angle,
      bumpStops: [w.bumpStops[0], w.bumpStops[1]], bottoms: [w.bottoms[0], w.bottoms[1], w.bottoms[2], w.bottoms[3]],
      bounces: w.bounces, peakG: w.peakG, travel: w.travel, score: score,
      grade: score >= L.clean ? "clean" : score >= L.firm ? "firm" : "hard",
      from: w.takeoffT, touch: w.touchT, to: now, marks: w.marks
    };
  }

  /* ---------- lap runs (laps.ts) ----------
     A lap's summary: { lap (1 = first), speed (m/s), peakTemp per damper (K), bottomOuts (this lap, all corners),
     peakCompression per wheel (m), damage (raidDamageOf at the end of the lap or the break), endDistance (m into the run),
     landing (the jump ramp: this lap's landing) }.
     The run's history, one sample every RAID_RIG_HISTORY_STEP metres, for the live trace and the ghost of the last run:
     parallel lists of distance, lap, oil (the hottest damper, K), travel (the most any wheel used of its bump travel since the
     last sample, 1 = the hard limit) and wear (the most worn part's damage).
     The feel: what the truck felt since the sound last looked (the hits and the damper work), emptied by raidTakeFeel. Counting
     changes nothing in the run: time (sim s), work (J, all four dampers), strikes and strikePeak (tyres hitting hard, as tyre
     force over the corner's resting load), bottomOuts and bottomPeak (the strut's push over the resting load). */
  function raidEmptyFeel() { return { time: 0, work: 0, strikes: 0, strikePeak: 0, bottomOuts: 0, bottomPeak: 0 }; }
  /* the loop's road, built once: the same every lap */
  function raidRigRoad(rig, setup, seed) {
    const root = raidRng(seed), wheelbase = setup.cgToFront + setup.cgToRear;
    return rig.pieces.map((piece, i) => {
      const profile = raidProfile(piece.ground, piece.length + wheelbase, root.fork("piece-" + i));
      if (piece.table) raidStampTable(profile, piece.table);
      return profile;
    });
  }
  /* one lap's length (m) */
  function raidLapLength(rig) { return rig.pieces.reduce((sum, piece) => sum + piece.length, 0); }
  /* steps to drive a whole piece at this speed, from the rear axle on its start to the front axle on its end */
  function raidStepsFor(p, profile, speed) {
    const usable = profile.length - p.setup.cgToFront - p.setup.cgToRear;
    return speed > 0 ? Math.max(0, Math.floor(usable / (speed * RAID_DT))) : 0;
  }
  /* put the runner at the start of piece k of the current lap */
  function raidEnterPiece(r, k) {
    r.piece = k;
    r.step = 0;
    const profile = r.road[k], piece = r.rig.pieces[k];
    raidEnter(r.s, r.p, profile);
    r.steps = raidStepsFor(r.p, profile, r.lapSpeed * piece.pace);
    raidCloseLanding(r);
    r.landing = piece.table ? raidLandingWatch(piece.table, r.lap, r.lapSpeed * piece.pace, r.s) : null;
  }
  /* score the jump's landing if it's still being watched (the lap or the run ended part-way through) */
  function raidCloseLanding(r) {
    if (!r.landing) return;
    const score = raidFinishLanding(r.landing, r.s.t);
    if (score) r.landings.push(score);
    r.landing = null;
  }
  function raidStartLap(r, lap) {
    r.lap = lap;
    r.lapSpeed = r.rig.startSpeed + (lap - 1) * r.rig.speedStep;
    r.stats = raidEmptyStats();
    r.lapStart = r.run.w.distance;
    raidEnterPiece(r, 0);
  }
  function raidEndLap(r) {
    raidCloseLanding(r);
    const s = r.s, stats = r.stats, run = r.run;
    const sum = { lap: r.lap, speed: r.lapSpeed, peakTemp: stats.peakTemp.map((t, i) => Math.max(t, s.oilTemp[i])), bottomOuts: stats.bottomOuts.reduce((a, b) => a + b, 0), peakCompression: stats.peakCompression.slice(), damage: raidDamageOf(run.w), endDistance: run.w.distance };
    const last = r.landings[r.landings.length - 1];
    if (last && last.lap === r.lap) sum.landing = last;
    r.laps.push(sum);
  }
  function raidSample(r) {
    const h = r.history;
    let hottest = 0;
    for (const t of r.s.oilTemp) if (t > hottest) hottest = t;
    h.distance.push(r.run.w.distance);
    h.lap.push(r.lap);
    h.oil.push(hottest);
    h.travel.push(r.travelPeak);
    h.wear.push(raidWorstDamage(r.run.w));
    r.travelPeak = 0;
  }
  /* Start a lap run: a ride setup (RAID_MULES entry or built), its wear setup, a rig (RAID_RIGS entry), a seed for the road, and
     opts { airTemp (K), trace (default true), poses (seconds of poses to keep for the 3D view, default none) }. The runner is
     plain numbers and arrays; raidAdvanceLaps moves it on. */
  function raidStartLaps(setup, wear, rig, seed, opts) {
    const p = raidRideParams(setup);
    const r = {
      rig: rig, p: p, s: raidRest(opts.airTemp), run: raidWearRun(wear, p, opts.trace !== false), road: raidRigRoad(rig, setup, seed),
      lap: 0, lapSpeed: 0, piece: 0, step: 0, steps: 0, stats: raidEmptyStats(), laps: [],
      history: { distance: [], lap: [], oil: [], travel: [], wear: [] }, nextSample: 0, travelPeak: 0, lapStart: 0,
      done: rig.maxLaps < 1, feel: raidEmptyFeel(),
      restLoad: p.axle.map((ax, i) => ax.tireRate * p.staticTire[i]), strikeArmed: [true, true, true, true], wasBottomed: [false, false, false, false],
      poses: opts.poses ? raidPoseLog(opts.poses) : null, landing: null, landings: []
    };
    if (!r.done) { raidStartLap(r, 1); raidSample(r); r.nextSample = RAID_RIG_HISTORY_STEP; }
    return r;
  }
  /* Drive up to maxSteps more steps (Infinity for the rest of the run). Returns the steps taken; the run is over when r.done. */
  function raidAdvanceLaps(r, maxSteps) {
    let taken = 0;
    const s = r.s, p = r.p, run = r.run, feel = r.feel;
    const w = run.w, wp = run.wp, forces = run.forces, readings = run.readings, rec = run.rec;
    // the dampers' heat so far this lap, so the feel can add what this call makes
    let workMark = raidLapWork(r);
    while (!r.done && taken < maxSteps) {
      if (r.step >= r.steps) {
        // this piece is done: on to the next one, or the next lap
        if (r.piece + 1 < r.road.length) raidEnterPiece(r, r.piece + 1);
        else {
          raidEndLap(r);
          feel.work += raidLapWork(r) - workMark;
          workMark = 0;
          if (r.lap >= r.rig.maxLaps) r.done = true;
          else raidStartLap(r, r.lap + 1);
        }
        continue;
      }
      const profile = r.road[r.piece], speed = r.lapSpeed * r.rig.pieces[r.piece].pace;
      raidStep(s, p, profile, speed, r.stats, forces);
      raidStepWear(w, wp, s, p, forces, profile, speed, readings);
      if (r.landing) {
        const score = raidWatchLanding(r.landing, s, p, forces, profile);
        if (score) { r.landings.push(score); r.landing = null; }
      }
      if (rec) {
        raidRecord(rec, s.oilTemp, forces, readings, w);
        // if it broke between samples, keep the breaking step too
        if (w.broken && rec.tick !== 0) raidRecord(rec, s.oilTemp, forces, readings, w, true);
      }
      r.step++;
      taken++;
      feel.time += RAID_DT;
      // the 3D view's pose log: every few steps, and always the step that broke
      if (r.poses) raidNotePose(r.poses, s, r.piece, w.distance, speed, 0, w.broken !== null);
      for (let i = 0; i < 4; i++) {
        const use = forces.compression[i] / p.axle[i].bumpTravel;
        if (use > r.travelPeak) r.travelPeak = use;
        raidFeelCorner(r, i);
      }
      if (w.distance >= r.nextSample) { raidSample(r); r.nextSample += RAID_RIG_HISTORY_STEP; }
      if (w.broken) { raidEndLap(r); raidSample(r); r.done = true; }
    }
    feel.work += raidLapWork(r) - workMark;
    return taken;
  }
  /* heat the dampers have made this lap (J) */
  function raidLapWork(r) { const e = r.stats.damperEnergy; return e[0] + e[1] + e[2] + e[3]; }
  /* count a corner's hits for the sound: a tyre hitting hard, or the wheel bottoming out */
  function raidFeelCorner(r, i) {
    const feel = r.feel, forces = r.run.forces, rest = r.restLoad[i];
    const hit = forces.tire[i] / rest;
    if (r.strikeArmed[i] && hit >= RAID_FEEL.strikeAt) { r.strikeArmed[i] = false; feel.strikes++; }
    else if (!r.strikeArmed[i] && hit < RAID_FEEL.strikeRearm) r.strikeArmed[i] = true;
    if (!r.strikeArmed[i] && hit > feel.strikePeak) feel.strikePeak = hit;
    const bottomed = r.s.bottomed[i];
    if (bottomed) {
      if (!r.wasBottomed[i]) feel.bottomOuts++;
      const push = forces.strut[i] / rest;
      if (push > feel.bottomPeak) feel.bottomPeak = push;
    }
    r.wasBottomed[i] = bottomed;
  }
  /* hand over what the truck felt since last time, and start counting again */
  function raidTakeFeel(r) { const out = r.feel; r.feel = raidEmptyFeel(); return out; }
  /* the run so far as a result: { laps, broken (the first break, or null), brokenLap (1 = first, or 0), trace (the last few
     seconds before the break, or null), wear (the wear state), history, landings } */
  function raidLapResult(r) {
    const broken = r.run.w.broken;
    return { laps: r.laps, broken: broken, brokenLap: broken ? r.laps.length : 0, trace: broken && r.run.rec ? raidBreakTrace(r.run.rec, broken) : null, wear: r.run.w, history: r.history, landings: r.landings };
  }
  /* drive the whole run at once */
  function raidRunLaps(setup, wear, rig, seed, opts) {
    const r = raidStartLaps(setup, wear, rig, seed, opts);
    raidAdvanceLaps(r, Infinity);
    return raidLapResult(r);
  }
