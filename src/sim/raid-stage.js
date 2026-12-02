  /* =====================================================================
     RALLY RAID, LONG STAGES AND WHAT HAPPENS ON THEM: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9:
     src/sim/stage.ts, condition.ts, weather.ts, night.ts, ice.ts, underside.ts, recovery.ts, rivals.ts and highlight.ts),
     number for number. The tables are in sim/raid-days.js; the raid day itself (legs, stops, the bivouac) in sim/raid-day.js.
     Long stages: a 300 km stage at 500 steps a second would be millions of steps, too slow for a phone. So the stage is cut into
     chunks of at most RAID_LONG_STAGE.chunkLength, and each chunk drives a short sample (the ground's sampleLength) in full
     detail from the oil the last chunk ended on, measures the heat each damper made per second, and works out the rest of the
     chunk with the exact answer for a heater in a draught (the oil heads for air + heat ÷ cooling, a fixed share closer every
     second, making a little less heat as it fades). Counts and wear scale with distance; a part whose damage reaches 1 in a
     worked-out stretch breaks there, marked `estimated`, and so does a damper whose worked-out oil goes over its red line.
     Mode "full" drives every metre instead. A stage can start from wear carried over from the day before, keeps a trace of the
     hottest oil and the worst damage, and can hand each full-detail sample to a clip recorder for the 3D (raidClipRecorder):
     recording only watches, it never changes a result.
     ===================================================================== */

  /* a deep copy of plain data (numbers, strings, arrays, typed arrays, objects), keeping Infinity; shared objects become two */
  function raidCopy(v) {
    if (v === null || typeof v !== "object") return v;
    if (ArrayBuffer.isView(v)) return v.slice();
    if (Array.isArray(v)) return v.map(raidCopy);
    const o = {};
    for (const k of Object.keys(v)) o[k] = raidCopy(v[k]);
    return o;
  }
  const raidCap = x => (x > 1 ? 1 : x < 0 ? 0 : x);
  const raidClampTo = (v, lh) => (v < lh[0] ? lh[0] : v > lh[1] ? lh[1] : v);

  /* the class's stock truck with the engine its test mule was tuned with (RAID_ENGINE_REF): what "the stock truck" means
     wherever a raid compares (power-to-weight, ride height, weight, tyre pressure). Built once per class. */
  const RAID_STOCK_TRUCK = {};
  function raidRefEngine(cls) { const r = RAID_ENGINE_REF[cls]; return { mass: r.kg, cost: 0, power: r.power, torque: 1 }; }
  function raidStockTruck(cls) {
    return RAID_STOCK_TRUCK[cls] || (RAID_STOCK_TRUCK[cls] = raidBuildTruck(raidStockBuild(cls), raidRefEngine(cls)));
  }

  /* ---------- long stages (stage.ts) ---------- */
  /* a copy of carried-over wear, ready to start a new stretch: same damage, nothing broken, clock at zero */
  function raidCarriedWear(w) {
    const c = raidCopy(w);
    c.broken = null; c.overRed = [0, 0, 0, 0]; c.t = 0; c.distance = 0;
    return c;
  }
  /* the fatigue counts that scale over a worked-out stretch, with the failure each one means */
  function raidWearParts(run) {
    return [{ kind: "bottoming", list: run.w.bottoming }, { kind: "mount", list: run.w.mount }, { kind: "axle", list: run.w.axle }, { kind: "tire", list: run.w.tire }, { kind: "frame", list: run.w.frame }];
  }
  function raidDamages(run) { const out = []; for (const part of raidWearParts(run)) for (const f of part.list) out.push(f.damage); return out; }

  /* Drive a stage. spec: { segments: [{ ground, length (m), speed (m/s), mod (weather's change to the ground) }], airTemp (K),
     oilTemp (K, one or four; default the air) }. wear: the truck's wear setup (null for none). opts: { wear (carried over;
     copied), clips (a clip sink) }. Returns { distance, time, damperEnergy, peakTemp, endTemp, minDamping, bottomOuts, airTime,
     checkpoints, stepsSimulated, wear: { damage, broken, state } or null, trace: { distance, oil, wear } }. */
  function raidRunStage(setup, spec, seed, mode, wear, opts) {
    mode = mode || "sampled"; opts = opts || {};
    const p = raidRideParams(setup);
    // no trace on long stages: a raid's break is shown from the stage highlight
    const run = wear ? raidWearRun(wear, p, false) : null;
    if (run && opts.wear) run.w = raidCarriedWear(opts.wear);
    const s = raidRest(spec.airTemp);
    const oil = spec.oilTemp != null ? spec.oilTemp : spec.airTemp;
    for (let i = 0; i < RAID_CORNERS; i++) s.oilTemp[i] = typeof oil === "number" ? oil : (oil[i] != null ? oil[i] : spec.airTemp);
    const root = raidRng(seed);
    const wheelbase = setup.cgToFront + setup.cgToRear;
    const out = { distance: 0, time: 0, damperEnergy: [0, 0, 0, 0], peakTemp: s.oilTemp.slice(), endTemp: s.oilTemp.slice(), minDamping: [1, 1, 1, 1], bottomOuts: [0, 0, 0, 0], airTime: 0, checkpoints: [], stepsSimulated: 0, wear: null, trace: { distance: [], oil: [], wear: [] } };
    for (let i = 0; i < RAID_CORNERS; i++) out.minDamping[i] = raidDampMult(s.oilTemp[i], p.damper[i]);
    const note = (distance, o) => { out.trace.distance.push(distance); out.trace.oil.push(o); out.trace.wear.push(run ? raidWorstDamage(run.w) : 0); };
    note(0, Math.max(...s.oilTemp));

    let chunkIndex = 0;
    for (const seg of spec.segments) {
      if (run && run.w.broken) break;
      if (!(seg.length > 0) || !(seg.speed > 0)) continue;
      if (!RAID_GROUND[seg.ground]) throw new RangeError("Unknown ground: " + seg.ground);
      const chunks = Math.ceil(seg.length / RAID_LONG_STAGE.chunkLength), chunkLen = seg.length / chunks;
      for (let c = 0; c < chunks && !(run && run.w.broken); c++, chunkIndex++) {
        const rng = root.fork("chunk-" + chunkIndex);
        // full mode drives the whole chunk; sampled mode the first bit of it
        const driveLen = mode === "full" ? chunkLen : Math.min(chunkLen, RAID_GROUND[seg.ground].sampleLength);
        const profile = raidProfile(seg.ground, driveLen + wheelbase, rng, seg.mod);
        const sampleStart = s.oilTemp.slice();
        const damageBefore = run ? raidDamages(run) : [];
        let stats;
        if (run) {
          const log = opts.clips ? opts.clips.start({ chunk: chunkIndex, ground: seg.ground, speed: seg.speed, distance: out.distance, seconds: driveLen / seg.speed }) : null;
          stats = raidDriveWithWear(s, p, run, profile, seg.speed, undefined, log);
          if (log) opts.clips.end(log, profile, run.w.broken);
          for (let i = 0; i < RAID_CORNERS; i++) if (stats.minDamping[i] === Infinity) stats.minDamping[i] = 1;
        } else {
          stats = raidDrive(s, p, profile, { speed: seg.speed }).stats;
        }
        out.stepsSimulated += stats.steps; out.time += stats.time; out.distance += stats.distance; out.airTime += stats.airTime;
        for (let i = 0; i < RAID_CORNERS; i++) {
          out.damperEnergy[i] += stats.damperEnergy[i];
          out.bottomOuts[i] += stats.bottomOuts[i];
          out.peakTemp[i] = Math.max(out.peakTemp[i], stats.peakTemp[i], s.oilTemp[i]);
          out.minDamping[i] = Math.min(out.minDamping[i], stats.minDamping[i]);
        }
        note(out.distance, Math.max(...stats.peakTemp, ...s.oilTemp));

        // the rest of the chunk, worked out rather than driven
        const rest = chunkLen - stats.distance;
        if (rest > 0 && stats.time > 0 && !(run && run.w.broken)) {
          const restTime = rest / seg.speed, scale = rest / stats.distance, pieceTime = restTime / RAID_LONG_STAGE.restSteps;
          let fadeAt = null;
          const hottest = new Array(RAID_LONG_STAGE.restSteps).fill(0);   // the hottest oil at the end of each piece, for the trace
          for (let i = 0; i < RAID_CORNERS; i++) {
            const dm = p.damper[i];
            const cool = raidCooling(dm, seg.speed);                        // W/K
            const sampleHeat = stats.damperEnergy[i] / stats.time;           // W, the sample's average
            const sampleDamping = raidDampMult((sampleStart[i] + s.oilTemp[i]) / 2, dm);
            const decay = raidExp((-cool * pieceTime) / dm.heatCapacity);
            let temp = s.oilTemp[i], heatMade = 0;
            for (let k = 0; k < RAID_LONG_STAGE.restSteps; k++) {
              const heat = sampleHeat * raidPow(raidDampMult(temp, dm) / sampleDamping, RAID_LONG_STAGE.heatFollowsDamping);
              // a heater in a draught: the oil heads for air + heat ÷ cooling, a fixed share closer each second
              const settle = s.airTemp + heat / cool;
              temp = settle + (temp - settle) * decay;
              heatMade += heat * pieceTime;
              out.peakTemp[i] = Math.max(out.peakTemp[i], temp);
              if (temp > hottest[k]) hottest[k] = temp;
              // a worked-out stretch over the red line is far longer than the fade hold: the damper fades there
              if (run && temp > dm.redLine && (!fadeAt || k < fadeAt.piece)) fadeAt = { corner: i, piece: k, temp: temp, limit: dm.redLine };
            }
            s.oilTemp[i] = temp;
            out.damperEnergy[i] += heatMade;
            out.bottomOuts[i] += stats.bottomOuts[i] * scale;
            out.minDamping[i] = Math.min(out.minDamping[i], raidDampMult(out.peakTemp[i], dm));
          }
          out.airTime += stats.airTime * scale;
          // with wear, the stretch may end early at a break: `share` is how much of it was driven
          const worstBefore = run ? raidWorstDamage(run.w) : 0, startDistance = out.distance;
          const share = run ? raidScaleWear(run, damageBefore, scale, rest, restTime, seg.speed, fadeAt) : 1;
          out.time += restTime * share;
          out.distance += rest * share;
          // trace points along the worked-out stretch: the oil piece by piece, the wear growing evenly
          const after = run ? raidWorstDamage(run.w) : 0;
          const pieces = Math.max(1, Math.ceil(share * RAID_LONG_STAGE.restSteps));
          for (let k = 0; k < pieces; k++) {
            const u = Math.min(share, (k + 1) / RAID_LONG_STAGE.restSteps) / share;
            out.trace.distance.push(startDistance + rest * share * u);
            out.trace.oil.push(hottest[k]);
            out.trace.wear.push(worstBefore + (after - worstBefore) * u);
          }
        }
        out.checkpoints.push({ distance: out.distance, oilTemp: s.oilTemp.slice() });
      }
    }
    out.endTemp = s.oilTemp.slice();
    if (run) out.wear = { damage: raidDamageOf(run.w), broken: run.w.broken, state: run.w };
    return out;
  }
  /* Wear over a worked-out stretch: each part takes `scale` times the damage it took in the sample. The first part to reach 1
     (or a damper over its red line) breaks part-way along, where it got there. Returns that share (1 if nothing broke). */
  function raidScaleWear(run, before, scale, rest, restTime, speed, fadeAt) {
    const w = run.w, parts = raidWearParts(run);
    let share = 1, kind = null, corner = -1, zone = -1;
    if (fadeAt) { share = (fadeAt.piece + 1) / RAID_LONG_STAGE.restSteps; kind = "fade"; corner = fadeAt.corner; }
    let n = 0;
    for (const part of parts) {
      for (let idx = 0; idx < part.list.length; idx++) {
        const f = part.list[idx], added = (f.damage - before[n++]) * scale;
        if (added > 0 && f.damage + added >= 1 && (1 - f.damage) / added < share) {
          share = (1 - f.damage) / added;
          kind = part.kind;
          corner = part.kind === "frame" ? -1 : idx;
          zone = part.kind === "frame" ? idx : -1;
        }
      }
    }
    n = 0;
    for (const part of parts) for (const f of part.list) { const added = (f.damage - before[n++]) * scale * share; if (added > 0) f.damage = Math.min(1, f.damage + added); }
    w.t += restTime * share;
    w.distance += rest * share;
    if (kind) {
      const fade = kind === "fade" && fadeAt !== null;
      w.broken = { kind: kind, corner: corner, zone: zone >= 0 ? (RAID_FRAME_ZONES[zone] != null ? RAID_FRAME_ZONES[zone] : null) : null, t: w.t, distance: w.distance, speed: speed,
        value: fade ? fadeAt.temp : 1, limit: fade ? fadeAt.limit : 1, fatigue: !fade, estimated: true };
    }
    return share;
  }

  /* ---------- the truck's condition over a raid (condition.ts): per axle [front, rear], 0 fresh to 1 worn out ---------- */
  function raidNewCondition() { return { oil: [0, 0], bushing: [0, 0], spring: [0, 0] }; }
  function raidAxleOfCorner(corner) { return corner < 2 ? 0 : 1; }
  /* add one piece of a stage's wear to the condition (changes c). load: { damperEnergy, peakTemp, bottomOuts, distance (m),
     harsh, pace, oilWear, springSag } */
  function raidTireCondition(c, truck, load) {
    const km = load.distance / 1000, C = RAID_CONDITION;
    for (let axle = 0; axle < 2; axle++) {
      const d = (axle === 0 ? truck.ride.front : truck.ride.rear).damper;
      let oil = 0, hits = 0;
      for (const corner of [axle * 2, axle * 2 + 1]) {
        const kelvin = (load.damperEnergy[corner] || 0) / d.heatCapacity;
        const span = d.redLine - d.warmFrom;
        const hot = span > 0 ? raidCap(((load.peakTemp[corner] || 0) - d.warmFrom) / span) : 0;
        oil += kelvin * C.oil.perKelvin * (1 + (C.oil.hotBoost - 1) * hot);
        hits += load.bottomOuts[corner] || 0;
      }
      // the two shocks share one service, so the axle's oil is the average of the pair
      c.oil[axle] = raidCap(c.oil[axle] + (oil / 2) * (load.oilWear != null ? load.oilWear : 1));
      const harshKm = load.harsh ? km * C.paceLoad[load.pace || "steady"] : 0;
      c.spring[axle] = raidCap(c.spring[axle] + (hits * C.spring.perBottomOut + harshKm * C.spring.perHarshKm) * (load.springSag != null ? load.springSag : 1));
      c.bushing[axle] = raidCap(c.bushing[axle] + hits * C.bushing.perBottomOut + harshKm * C.bushing.perHarshKm);
    }
  }
  /* what a condition does, in plain numbers for the screens: damping lost, kelvin sooner to fade, travel lost, mounts weaker */
  function raidConditionEffect(part, value) {
    const v = raidCap(value), C = RAID_CONDITION;
    return { damping: part === "oil" ? v * C.oil.damping : 0, fadeSooner: part === "oil" ? v * C.oil.redDrop : 0, travel: part === "spring" ? v * C.spring.travel : 0, mount: part === "bushing" ? v * C.bushing.mount : 0 };
  }
  /* the truck as it stands this morning: tired oil, sagged springs and cracked bushings worked in. Returns a copy. */
  function raidWornTruck(truck, c) {
    const t = raidCopy(truck), C = RAID_CONDITION;
    for (let axle = 0; axle < 2; axle++) {
      const a = axle === 0 ? t.ride.front : t.ride.rear;
      const oil = raidCap(c.oil[axle] || 0);
      if (oil > 0) {
        const keep = 1 - oil * C.oil.damping, d = a.damper;
        d.compLow *= keep; d.compHigh *= keep; d.rebLow *= keep; d.rebHigh *= keep;
        d.redLine -= oil * C.oil.redDrop;
        d.aerationTemp -= oil * C.oil.redDrop;
      }
      const sag = raidCap(c.spring[axle] || 0);
      if (sag > 0) {
        // the spring sits lower: travel moves from bump to droop; its stiffness stays the same
        const lost = a.bumpTravel * sag * C.spring.travel;
        a.bumpTravel -= lost; a.droopTravel += lost;
        a.bumpStopLength = Math.min(a.bumpStopLength, a.bumpTravel);
      }
      const bush = raidCap(c.bushing[axle] || 0);
      if (bush > 0) {
        const m = (axle === 0 ? t.wear.front : t.wear.rear).mount, keep = 1 - bush * C.bushing.mount;
        m.ultimate *= keep; m.endurance *= keep;
      }
    }
    return t;
  }

  /* ---------- weather (weather.ts): the forecast in the morning and what really happens, from the raid's seed ---------- */
  /* the weather for stage `stage` of a raid on `seed`, or null for a clear day: { kind, chance, from, to (the forecast's window, m),
     comes, at (where it turns, m) } */
  function raidStageWeather(seed, stage, spec, season, km) {
    const rng = raidRng(raidHash(seed + ":" + stage + ":weather")), R = RAID_WEATHER_ROLL;
    if (!rng.chance(R.forecast)) return null;
    const kinds = RAID_WEATHER_IDS.filter(id => { const w = RAID_WEATHER[id]; return w.season === season && spec.airC >= w.airC[0] && spec.airC <= w.airC[1]; });
    if (!kinds.length) return null;
    const kind = rng.pick(kinds), chance = rng.pick(R.chances), total = km * 1000;
    const at = rng.range(R.from, R.to) * total, width = R.window * total;
    // the window sits somewhere round the real place: honest but not exact
    const from = Math.max(0, at - rng.range(0, width)), to = Math.min(total, from + width);
    const comes = rng.chance(chance);
    return { kind: kind, chance: chance, from: from, to: to, comes: comes, at: at };
  }
  function raidForecastWord(chance) {
    const f = RAID_FORECAST_WORDS.find(x => chance < x.below);
    return (f || RAID_FORECAST_WORDS[RAID_FORECAST_WORDS.length - 1]).word;
  }
  /* the forecast as it stands at `at` m, for a checkpoint: the chance moves part of the way towards the truth */
  function raidForecastAt(w, at) {
    const inside = at >= w.from, share = RAID_WEATHER_ROLL.update.inside * (inside ? 1 : RAID_WEATHER_ROLL.update.ahead);
    return { chance: w.chance + ((w.comes ? 1 : 0) - w.chance) * share, from: inside ? at : w.from, to: w.to };
  }
  function raidWeatherOn(w, at) { return !!w && w.comes && at >= w.at - 0.5; }
  function raidChangesGround(kind, ground) { return RAID_WEATHER[kind].ground.includes(ground); }
  function raidGroundMod(kind, ground) { return raidChangesGround(kind, ground) ? RAID_WEATHER[kind].mod : undefined; }
  function raidWeatherUnseen(kind, ground) { return raidChangesGround(kind, ground) ? (RAID_WEATHER[kind].unseen || 0) : 0; }
  function raidWeatherSpeed(kind, cls, ground) { return raidChangesGround(kind, ground) ? RAID_WEATHER[kind].speed[cls] : 1; }
  /* the share of a piece of ground (length m from start m) that's past the turn */
  function raidWeatherShare(w, start, length) {
    if (!w || !w.comes) return 0;
    const end = start + length;
    if (end <= w.at) return 0;
    return (end - Math.max(start, w.at)) / length;
  }

  /* ---------- night (night.ts) ---------- */
  /* hardest the truck can brake here (m/s²) */
  function raidBraking(ground, studded, gripMod) {
    const g = RAID_GROUND[ground];
    return (studded ? g.studGrip : g.grip) * (gripMod != null ? gripMod : 1) * RAID_SIM.gravity * RAID_NIGHT.brakeShare;
  }
  function raidStopDistance(speed, brake) { return speed * RAID_NIGHT.reaction + (speed * speed) / (2 * brake); }
  /* the fastest the truck can go and still stop inside `reach` m (Math.sqrt is exact in every browser) */
  function raidSightSpeed(reach, brake) { const t = RAID_NIGHT.reaction; return brake * (Math.sqrt(t * t + (2 * reach) / brake) - t); }
  /* share of the ruts the driver doesn't see in time at `speed` */
  function raidUnseenShare(beam, speed, brake) { return 1 - beam.spread * Math.min(1, beam.reach / raidStopDistance(speed, brake)); }
  function raidUnseenRuts(ground, unseen) { return RAID_RUTS_PER_KM[ground] * unseen; }
  /* where it gets dark on a stage (m from the start), or null if it finishes in daylight */
  function raidDarkFrom(stage) {
    if (stage.dark === undefined || stage.dark === null) return null;
    const total = stage.segments.reduce((sum, s) => sum + s.km, 0) * 1000;
    return Math.max(0, Math.min(1, stage.dark)) * total;
  }
  function raidDarkAt(dark, at) { return dark !== null && at >= dark; }

  /* ---------- lake ice (ice.ts): load = mass × the wave factor; the ice holds bearing × thickness² ---------- */
  const RAID_ICE_PEAK = Math.sqrt(1 - 2 * RAID_ICE.waveDamping * RAID_ICE.waveDamping);
  function raidWaveFactor(speed, waveSpeed) {
    const r0 = waveSpeed > 0 ? speed / waveSpeed : 0, r = r0 > RAID_ICE_PEAK ? RAID_ICE_PEAK : r0;
    const a = 1 - r * r, b = 2 * RAID_ICE.waveDamping * r;
    return 1 / Math.sqrt(a * a + b * b);
  }
  function raidIceHolds(ice) { return RAID_ICE.bearing * ice.thickness * ice.thickness; }
  function raidIceReading(mass, speed, ice) {
    const holds = raidIceHolds(ice), wave = raidWaveFactor(speed, ice.waveSpeed), load = mass * wave;
    const use = holds > 0 ? load / holds : Infinity;
    return { holds: holds, wave: wave, load: load, use: use, band: use >= 1 ? "cracks" : use >= RAID_ICE.warnFrom ? "creaking" : "quiet" };
  }
  /* the fastest a truck of `mass` can go on this ice without cracking it (m/s): Infinity if any speed is fine, 0 if none is */
  function raidIceSafeSpeed(mass, ice) {
    const holds = raidIceHolds(ice);
    if (mass >= holds) return 0;
    const worst = raidWaveFactor(ice.waveSpeed * RAID_ICE_PEAK, ice.waveSpeed);
    if (mass * worst < holds) return Infinity;
    const k = (mass / holds) * (mass / holds), z = 2 * RAID_ICE.waveDamping * RAID_ICE.waveDamping, half = 1 - z;
    const u = half - Math.sqrt(half * half - (1 - k));
    return Math.sqrt(u > 0 ? u : 0) * ice.waveSpeed;
  }

  /* ---------- underside hits (underside.ts) ---------- */
  function raidNewUnderside() { return { sump: 0, diff: 0, tank: 0 }; }
  /* how much more often rocks reach a truck that sits this low (1 at the stock ride height); sagged springs count */
  function raidHeightFactor(truck) {
    const U = RAID_UNDERSIDE, bump = (truck.ride.front.bumpTravel + truck.ride.rear.bumpTravel) / 2;
    if (!(bump > 0)) return U.heightLimits[1];
    const st = raidStockTruck(truck.build.cls), stock = (st.ride.front.bumpTravel + st.ride.rear.bumpTravel) / 2;
    return raidClampTo(raidPow(stock / bump, U.heightPower), U.heightLimits);
  }
  function raidGuardShare(truck) { const g = RAID_UNDERSIDE.guards[raidPartIn(truck.build, "protection").id]; return g != null ? g : 0; }
  function raidStrikeRate(truck, ground, pace) { return (RAID_UNDERSIDE.perKm[ground] || 0) * RAID_UNDERSIDE.pace[pace] * raidHeightFactor(truck); }
  function raidExpectedStrikes(truck, ground, pace, metres, bottomOuts) {
    return raidStrikeRate(truck, ground, pace) * (metres / 1000) + (RAID_UNDERSIDE.perKm[ground] || 0) * (bottomOuts || 0) * RAID_UNDERSIDE.perBottomOut;
  }
  /* a count from a Poisson spread with this average (Knuth's way, fine for the small averages here) */
  function raidPoisson(rng, mean) {
    if (!(mean > 0)) return 0;
    const floor = raidExp(-mean);
    let k = 0, p = rng.next();
    while (p > floor && k < 50) { k++; p *= rng.next(); }
    return k;
  }
  function raidPickUnderPart(rng) {
    let r = rng.next();
    for (const part of RAID_UNDER_PARTS) { r -= RAID_UNDERSIDE.partShare[part]; if (r < 0) return part; }
    return RAID_UNDER_PARTS[RAID_UNDER_PARTS.length - 1];
  }
  /* the strikes on one driven stretch, in order: { at (m along it), part (null if the guards took it), damage } */
  function raidRollStrikes(rng, truck, ground, pace, metres, bottomOuts) {
    const n = raidPoisson(rng, raidExpectedStrikes(truck, ground, pace, metres, bottomOuts)), guard = raidGuardShare(truck), out = [];
    for (let k = 0; k < n; k++) {
      const at = rng.next() * metres, taken = rng.next() < guard, part = taken ? null : raidPickUnderPart(rng);
      const damage = part ? rng.range(RAID_UNDERSIDE.hitDamage[0], RAID_UNDERSIDE.hitDamage[1]) : 0;
      out.push({ at: at, part: part, damage: damage });
    }
    return out.sort((a, b) => a.at - b.at);
  }
  function raidPatchHours(part, before) { return RAID_UNDERSIDE.patchHours[part] * (1 + raidCap(before) * RAID_UNDERSIDE.patchWorse); }
  function raidLeakPerKm(u) { return RAID_UNDER_PARTS.reduce((sum, part) => sum + raidCap(u[part]) * RAID_UNDERSIDE.leakPerKm[part], 0); }
  /* underside hits that get past the guards, expected over a stage at one pace call (the morning's roadbook) */
  function raidUnderOutlook(truck, segments, pace) {
    const pass = 1 - raidGuardShare(truck);
    return segments.reduce((sum, s) => sum + raidExpectedStrikes(truck, s.ground, pace, s.km * 1000), 0) * pass;
  }
  function raidRockyGround(ground) { return (RAID_UNDERSIDE.perKm[ground] || 0) > 0; }

  /* ---------- getting stuck, and getting out (recovery.ts) ---------- */
  function raidStockMassPressure(cls) {
    const b = raidStockBuild(cls);
    return { mass: raidStockTruck(cls).mass, pressure: (b.front.tirePressure + b.rear.tirePressure) / 2 };
  }
  function raidWeightRatio(truck) { return truck.mass / raidStockMassPressure(truck.build.cls).mass; }
  function raidWeightFactor(truck) { return raidClampTo(raidPow(raidWeightRatio(truck), RAID_RECOVERY.weightPower), RAID_RECOVERY.weightLimits); }
  function raidPressureFactor(truck) {
    const b = truck.build, ratio = (b.front.tirePressure + b.rear.tirePressure) / 2 / raidStockMassPressure(b.cls).pressure;
    return raidClampTo(raidPow(ratio, RAID_RECOVERY.pressurePower), RAID_RECOVERY.pressureLimits);
  }
  /* bogs per km on this ground at this pace, in this weather once it has turned (null for clear) */
  function raidBogRate(truck, ground, pace, weather) {
    const R = RAID_RECOVERY, base = (R.bogPerKm[ground] || 0) + (weather ? (R.weatherBog[weather][ground] || 0) : 0);
    if (!(base > 0)) return 0;
    return base * R.pace[pace] * R.classBog[truck.build.cls] * raidWeightFactor(truck) * raidPressureFactor(truck);
  }
  function raidHangRate(truck, ground, pace) {
    const R = RAID_RECOVERY, base = R.hangPerKm[ground] || 0;
    if (!(base > 0)) return 0;
    return base * R.pace[pace] * R.classHang[truck.build.cls] * raidHeightFactor(truck);
  }
  function raidDepthScale(truck, kind, pace) {
    const own = kind === "bogged" ? raidClampTo(raidWeightRatio(truck), RAID_RECOVERY.weightLimits) : raidPow(raidHeightFactor(truck), 0.5);
    return RAID_RECOVERY.paceDepth[pace] * own;
  }
  /* the times the truck gets stuck on one driven stretch, in order: { at (m along it), kind, depth (0 to 1) } */
  function raidRollStuck(rng, truck, ground, pace, metres, weather) {
    const km = metres / 1000, out = [];
    for (const kind of RAID_STUCK_KINDS) {
      const rate = kind === "bogged" ? raidBogRate(truck, ground, pace, weather || null) : raidHangRate(truck, ground, pace);
      const n = raidPoisson(rng, rate * km);
      for (let k = 0; k < n; k++) {
        const at = rng.next() * metres;
        const depth = Math.min(1, raidPow(rng.next(), RAID_RECOVERY.depthPower) * raidDepthScale(truck, kind, pace));
        out.push({ at: at, kind: kind, depth: depth });
      }
    }
    return out.sort((a, b) => a.at - b.at);
  }
  /* the tools on the truck: the shovel always, then whatever the kit holds */
  function raidKitTools(truck) {
    const kit = raidPartIn(truck.build, "recovery"), out = ["shovel"];
    if (kit.boards !== "none") out.push("boards");
    if (kit.jack) out.push("jack");
    if (kit.winch !== "none") out.push("winch");
    return out;
  }
  function raidHasKit(truck) { return raidKitTools(truck).length > 1; }
  function raidKitReach(truck, kind) { return Math.max(...raidKitTools(truck).map(tool => RAID_RECOVERY.reach[tool][kind])); }
  function raidToolMinutes(truck, tool) {
    const kit = raidPartIn(truck.build, "recovery");
    let m = RAID_RECOVERY.minutes[tool];
    if (tool === "boards" && kit.boards === "nylon") m *= RAID_RECOVERY.nylonBoards;
    if (tool === "winch" && kit.winch === "rope") m *= RAID_RECOVERY.ropeWinch;
    return m;
  }
  /* the quickest tool that reaches this deep, and its hours (before class and driver); null: wait for the sweep truck */
  function raidRecoveryFor(truck, kind, depth) {
    let best = null;
    for (const tool of raidKitTools(truck)) {
      if (depth > RAID_RECOVERY.reach[tool][kind]) continue;
      const hours = (raidToolMinutes(truck, tool) / 60) * (RAID_RECOVERY.timeBase + depth) / (RAID_RECOVERY.timeBase + 0.5);
      if (!best || hours < best.hours) best = { tool: tool, hours: hours };
    }
    return best;
  }
  /* out of the snowbank after a slide: the quickest tool and its seconds */
  function raidSnowbankRecovery(truck) {
    let best = { tool: "shovel", seconds: RAID_ICE_CORNERS.digOut };
    for (const tool of raidKitTools(truck)) {
      if (tool === "shovel") continue;
      const seconds = RAID_RECOVERY.snowbank[tool] * (raidToolMinutes(truck, tool) / RAID_RECOVERY.minutes[tool]);
      if (seconds < best.seconds) best = { tool: tool, seconds: seconds };
    }
    return best;
  }
  function raidJackFactor(truck) { return raidPartIn(truck.build, "recovery").jack ? RAID_RECOVERY.jackFix : 1; }
  /* share of the times stuck this way that the kit can't reach */
  function raidTowShare(truck, kind, pace) {
    const reach = raidKitReach(truck, kind);
    if (reach >= 1) return 0;
    return 1 - Math.min(1, raidPow(reach / raidDepthScale(truck, kind, pace), 1 / RAID_RECOVERY.depthPower));
  }
  /* times stuck expected over some ground at one pace call, and the times the sweep truck tows (clear weather) */
  function raidStuckOutlook(truck, segments, pace) {
    let stuck = 0, tows = 0;
    const bogTow = raidTowShare(truck, "bogged", pace), hangTow = raidTowShare(truck, "hungUp", pace);
    for (const s of segments) {
      const bogs = raidBogRate(truck, s.ground, pace) * s.km, hangs = raidHangRate(truck, s.ground, pace) * s.km;
      stuck += bogs + hangs; tows += bogs * bogTow + hangs * hangTow;
    }
    return { stuck: stuck, tows: tows };
  }

  /* ---------- rival entries (rivals.ts): a quick seeded estimate each, the same for the same raid ---------- */
  function raidRivalsIn(cls) { return RAID_RIVALS.filter(r => r.cls === cls); }
  /* every rival's run on one stage: { id, splits (s at each checkpoint and the finish), time, trouble: { kind, leg, lost } or
     null, late }. legPar: each leg's par (s); harsh: the share of harsh ground; winter: nobody's dampers fade. (Grudges, which
     make a rival drive harder, come with the career.) */
  function raidRivalStages(cls, legPar, km, harsh, seed, field, winter) {
    field = field || raidRivalsIn(cls);
    const par = legPar.reduce((a, b) => a + b, 0), close = par * RAID_DAY.closeAfter;
    return field.map(rival => {
      const rng = raidRng(raidHash(seed + ":" + rival.id));
      const clean = rival.pace * (1 + rival.spread * rng.range(-1, 1));
      const legs = legPar.map(p => p * clean * (1 + (rival.spread / 2) * rng.range(-1, 1)));
      const chance = Math.min(0.9, rival.risk * (km / 100) * (harsh / RAID_RIVAL_HARSH_AVERAGE));
      let trouble = null;
      if (rng.chance(chance)) {
        const leg = rng.int(0, legs.length - 1);
        const lost = rng.range(rival.delay[0], rival.delay[1]) * 3600 * RAID_CLASS_WORK[cls];
        let kind = rival.trouble[rng.int(0, rival.trouble.length - 1)];
        if (winter && kind === "fade") kind = "stuck";   // nothing fades in the cold: a snowbank instead
        legs[leg] += lost;
        trouble = { kind: kind, leg: leg, lost: lost };
      }
      const splits = [];
      let sum = 0;
      for (const t of legs) splits.push((sum += t));
      const late = sum > close;
      return { id: rival.id, splits: splits, time: late ? close + RAID_DAY.latePenalty : sum, trouble: trouble, late: late };
    });
  }

  /* ---------- stage highlights (highlight.ts): clips for the 3D, cut from the full-detail samples ---------- */
  function raidCutRoad(p, from, to) {
    const a = Math.max(0, Math.floor(from / p.step)), b = Math.min(p.left.length, Math.ceil(to / p.step) + 1);
    return { ground: p.ground, step: p.step, length: (b - 1 - a) * p.step, left: p.left.slice(a, b), right: p.right.slice(a, b) };
  }
  function raidActivity(a, b) {
    let sum = Math.abs(b.z - a.z);
    for (let i = 0; i < 4; i++) sum += Math.abs(b.wheelZ[i] - a.wheelZ[i]);
    return sum;
  }
  /* the clip's poses from a whole sample: its busiest few seconds (starting a little before), or the last seconds before a break */
  function raidPickClip(poses, roadLength, broken) {
    const C = RAID_CLIP;
    if (poses.length < 2) return null;
    const first = poses[0], span = poses[poses.length - 1].t - first.t;
    if (broken) {
      const from = poses[poses.length - 1].t - C.breakSeconds;
      const out = poses.filter(p => p.t >= from && p.x >= C.behind);
      return out.length >= 2 ? out : null;
    }
    if (span < C.seconds) return null;
    const okStart = p => p.x >= C.behind, okEnd = p => p.x + C.ahead <= roadLength;
    let best = -1, bestScore = -1, j = 0, score = 0;
    for (let i = 0; i < poses.length; i++) {
      if (i > 0) score -= raidActivity(poses[i - 1], poses[i]);
      while (j + 1 < poses.length && poses[j + 1].t - poses[i].t <= C.seconds) { score += raidActivity(poses[j], poses[j + 1]); j++; }
      if (poses[j].t - poses[i].t < C.seconds * 0.95) break;
      if (okStart(poses[i]) && okEnd(poses[j]) && score > bestScore) { best = i; bestScore = score; }
    }
    if (best < 0) return null;
    let from = best;
    while (from > 0 && okStart(poses[from - 1]) && poses[best].t - poses[from - 1].t <= C.lead) from--;
    const out = [];
    for (let k = from; k < poses.length && poses[k].t - poses[from].t <= C.seconds; k++) out.push(poses[k]);
    return out;
  }
  /* a clip recorder for one call of raidRunStage: every sample it drives becomes a clip in `out`: { at (m into the stage), leg,
     ground, speed, road (the bit of road under it), poses (x along that road), broken }. offset: where the call starts (m). */
  function raidClipRecorder(out, leg, offset) {
    let at = 0, ground = "graded", speed = 0;
    return {
      start(info) { at = offset + info.distance; ground = info.ground; speed = info.speed; return raidPoseLog(info.seconds + 1); },
      end(log, profile, broken) {
        const all = raidLastPoses(log, Infinity);
        const poses = raidPickClip(all, profile.length, broken !== null);
        if (!poses) return;
        const from = poses[0].x - RAID_CLIP.behind, to = poses[poses.length - 1].x + RAID_CLIP.ahead;
        const road = raidCutRoad(profile, from, to);
        const shift = Math.max(0, Math.floor(from / profile.step)) * profile.step;
        const first = poses[0].distance;
        out.push({ at: at + (first - (all[0] ? all[0].distance : first)), leg: leg, ground: ground, speed: speed, road: road,
          poses: poses.map(p => Object.assign({}, p, { x: p.x - shift, piece: 0 })), broken: broken });
      }
    };
  }
  /* the clips to show for one leg: every clip ending on a break, the nearest to each place in `must`, and the rest spread along
     the leg, `max` in all */
  function raidLegHighlights(clips, leg, max, must) {
    const mine = clips.filter(c => c.leg === leg), picked = mine.filter(c => c.broken);
    for (const at of must || []) {
      let best = null;
      for (const c of mine) { if (c.broken || picked.includes(c)) continue; if (!best || Math.abs(c.at - at) < Math.abs(best.at - at)) best = c; }
      if (best) picked.push(best);
    }
    const others = mine.filter(c => !picked.includes(c)), room = Math.max(0, max - picked.length);
    if (others.length <= room) picked.push(...others);
    else for (let k = 0; k < room; k++) picked.push(others[Math.floor(((k + 0.5) * others.length) / room)]);
    return picked.sort((a, b) => a.at - b.at);
  }
