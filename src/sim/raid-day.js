  /* =====================================================================
     RALLY RAID, THE RAID DAY: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9: src/sim/raid.ts),
     number for number; the tables are in sim/raid-days.js, the long stages and what happens on them in sim/raid-stage.js.
     A raid is a few days of long stages, and damage carries over from one day to the next:
     1. Morning: the roadbook for the stage; the truck's settings can change (the parts are locked once the raid starts).
     2. The stage, in three legs split by two checkpoints, with a pace call for each leg (conserve, steady, push). Each leg is
        driven by the ride sim (raidRunStage), piece of ground by piece, from the oil and the wear the truck already has.
     3. Breakdowns stop the truck. With a spare the fix is as good as new; without one it's a bodge that goes again sooner. A
        faded damper is left to cool, as long as the physics says. After a stop the driver eases off a pace call for the leg.
        Rocks can dent the oil pan, the diff or the tank (patched, then leaking); soft ground and rocks can bog the truck or
        hang it up (out with the kit, or towed by the sweep truck and the stage lost). Winter: ice that cracks, snowbanks.
        Weather can turn partway; night stages slow the driver to what the lamps show. Fuel stops when the tank won't last.
     4. The bivouac: mechanic hours, the spares left and money for parts. What's left worn carries into tomorrow, and the
        truck tires slowly besides (shock oil, springs, bushings). Marathon nights: the driver alone with what's on board.
     5. Results: stage time and place against the rivals.
     Everything in a raid state is plain numbers and strings, so a save can keep a raid in progress. A stage being driven (a
     "run") is not saved: a reload starts it again.
     PEW differences: the truck is built round the player's engine (entry.engine; raidRefEngine for the parity check), and
     "the stock truck" in any comparison is the class's stock build with its reference engine (raidStockTruck). Grudges and
     meetings on the road come with the career, so the field is the class's rivals or the career's own.
     ===================================================================== */

  /* ---------- speeds and times ---------- */
  function raidPowerRatio(truck) {
    const st = raidStockTruck(truck.build.cls);
    return truck.power / truck.runMass / (st.power / st.runMass);
  }
  /* speed on fast ground follows power-to-weight */
  function raidPowerFactor(truck) { return raidClampTo(raidPow(raidPowerRatio(truck), RAID_DAY.powerExponent), RAID_DAY.powerLimits); }
  function raidGripRatio(truck, ground) { const g = RAID_GROUND[ground]; return truck.wear.front.tire.studded ? g.studGrip / g.grip : 1; }
  /* studded tyres grip harder on winter ground, so the driver goes a little faster there (1 elsewhere) */
  function raidStudFactor(truck, ground) { return raidPow(raidGripRatio(truck, ground), RAID_ICE_CORNERS.studSpeed); }
  /* the fastest the truck can take the tightest corner on this winter ground (m/s), or Infinity on summer ground */
  function raidCornerSpeed(truck, ground) {
    if (!RAID_WINTER_GROUND.includes(ground)) return Infinity;
    return RAID_STEADY_KMH[truck.build.cls][ground] * RAID_KMH * RAID_ICE_CORNERS.margin * raidPow(raidGripRatio(truck, ground), RAID_ICE_CORNERS.gripPower);
  }
  /* the speed the driver takes a piece of ground at, on this pace call (m/s) */
  function raidGroundSpeed(truck, driver, ground, pace, power) {
    if (power === undefined) power = raidPowerFactor(truck);
    const d = RAID_DRIVERS[driver];
    let v = RAID_STEADY_KMH[truck.build.cls][ground] * RAID_KMH * RAID_PACE_SPEED[pace] * d.speed * raidStudFactor(truck, ground);
    if (RAID_DAY.harshGround.includes(ground)) v *= 1 + RAID_DAY.hardSpeed * d.hardness;
    if (RAID_DAY.fastGround.includes(ground)) v *= power;
    return v;
  }
  /* better lines save time on the driver's good ground without changing the hits */
  function raidLineFactor(driver, ground) { const d = RAID_DRIVERS[driver]; return d.skill.includes(ground) ? d.skillTime : 1; }
  function raidEasedPace(pace, steps) { return RAID_PACES[Math.max(0, RAID_PACES.indexOf(pace) - steps)]; }
  /* par time for some ground: steady, average driver, stock engine, no stops (s) */
  function raidParTime(cls, segments) { return segments.reduce((sum, s) => sum + s.length / (RAID_STEADY_KMH[cls][s.ground] * RAID_KMH), 0); }
  /* a stage cut into its three legs at the checkpoints (to the nearest kilometre): [{ segments: [{ ground, length }], from, to, par }] */
  function raidStageLegs(cls, stage) {
    const total = stage.segments.reduce((sum, s) => sum + s.km, 0) * 1000;
    const cuts = RAID_DAY.checkpoints.map(share => Math.round((total * share) / 1000) * 1000).concat([total]);
    const legs = [];
    let from = 0;
    for (const to of cuts) {
      const segments = [];
      let pos = 0;
      for (const s of stage.segments) {
        const a = Math.max(pos, from), b = Math.min(pos + s.km * 1000, to);
        if (b > a) segments.push({ ground: s.ground, length: b - a });
        pos += s.km * 1000;
      }
      legs.push({ segments: segments, from: from, to: to, par: raidParTime(cls, segments) });
      from = to;
    }
    return legs;
  }
  /* share of a stage on ground that makes trouble for the rivals: the harsh ground, and in winter the ice and snow too */
  function raidHarshShare(stage) {
    const total = stage.segments.reduce((sum, s) => sum + s.km, 0);
    const weight = g => (RAID_DAY.harshGround.includes(g) ? 1 : RAID_WINTER_GROUND.includes(g) ? RAID_RIVAL_WINTER_WEIGHT : 0);
    const harsh = stage.segments.reduce((sum, s) => sum + s.km * weight(s.ground), 0);
    return total > 0 ? harsh / total : 0;
  }
  function raidStageKm(stage) { return stage.segments.reduce((sum, s) => sum + s.km, 0); }
  /* the stage's lake ice in SI units, or null if it has no ice road */
  function raidIceSheet(stage) { return stage.ice ? { thickness: stage.ice.cm / 100, waveSpeed: stage.ice.waveKmh * RAID_KMH } : null; }
  /* how the ice reads for this truck and driver at a pace call, before any stop eases it off; null without ice */
  function raidIceAtPace(stage, truck, driver, pace) {
    const sheet = raidIceSheet(stage);
    if (!sheet) return null;
    const r = raidIceReading(truck.runMass, raidGroundSpeed(truck, driver, "ice", pace), sheet);
    return r;
  }
  /* the weather for a stage of this raid (null for a clear day) */
  function raidDayWeather(state, stage) {
    if (stage === undefined) stage = state.stage;
    const raid = raidOf(state), spec = raid.stages[stage];
    return spec ? raidStageWeather(raidSeedOf(state), stage, spec, raid.season, raidStageKm(spec)) : null;
  }
  /* the legs' par times in the day's weather: it sets the closing time and the rivals' pace, so it slows everyone alike */
  function raidWeatherLegs(cls, legs, w) {
    if (!w || !w.comes) return legs.slice();
    return legs.map(leg => {
      let at = leg.from, par = 0;
      for (const s of leg.segments) {
        const clear = s.length / (RAID_STEADY_KMH[cls][s.ground] * RAID_KMH), slow = 1 / raidWeatherSpeed(w.kind, cls, s.ground);
        par += clear * (1 + raidWeatherShare(w, at, s.length) * (slow - 1));
        at += s.length;
      }
      return Object.assign({}, leg, { par: par });
    });
  }
  /* how the dark part of a stage goes for this truck (no weather, no stops), or null if it finishes in daylight:
     { dark, length (m), lost (s against daylight), ruts, seen, slowed: [{ ground, day, night (m/s) }] } */
  function raidNightOutlook(spec, truck, driver, pace) {
    const dark = raidDarkFrom(spec);
    if (dark === null) return null;
    const out = { dark: dark, length: 0, lost: 0, ruts: 0, seen: 0, slowed: [] };
    let pos = 0;
    for (const seg of spec.segments) {
      const from = Math.max(pos, dark);
      pos += seg.km * 1000;
      const m = pos - from;
      if (m <= 0) continue;
      const day = raidGroundSpeed(truck, driver, seg.ground, pace), brake = raidBraking(seg.ground, truck.wear.front.tire.studded);
      const night = Math.min(day, raidSightSpeed(RAID_BEAM.reach, brake) * RAID_PACE_SPEED[pace]);
      const unseen = raidUnseenShare(RAID_BEAM, night, brake);
      out.length += m;
      out.lost += m / night - m / day;
      out.ruts += (RAID_RUTS_PER_KM[seg.ground] * m) / 1000;
      out.seen += (RAID_RUTS_PER_KM[seg.ground] * (1 - unseen) * m) / 1000;
      if (night < day * 0.995 && !out.slowed.some(x => x.ground === seg.ground)) out.slowed.push({ ground: seg.ground, day: day, night: night });
    }
    return out;
  }

  /* ---------- entering ---------- */
  function raidOf(state) { return RAID_RAIDS[state.entry.raid]; }
  /* the roads' seed for this running of the raid */
  function raidSeedOf(state) { return state.entry.seed != null ? state.entry.seed : raidOf(state).seed; }
  function raidIsRestDay(state) { return state.phase === "bivouac" && state.stage === raidOf(state).restAfter; }
  /* true if the sweep truck towed the truck out of the stage just driven (so it reaches the bivouac late) */
  function raidSweptIn(state) {
    const last = state.results[state.results.length - 1];
    return state.phase === "bivouac" && !!last && last.stops.some(st => st.fix === "sweep");
  }
  /* true if the night after stage number `stages` (1 for the first) is a marathon night: no crew */
  function raidMarathonAfter(raid, stages) { return !!raid.marathonAfter && raid.marathonAfter.includes(stages); }
  function raidIsMarathonNight(state) { return state.phase === "bivouac" && raidMarathonAfter(raidOf(state), state.stage); }
  function raidMarathonTonight(state) { return state.phase === "morning" && raidMarathonAfter(raidOf(state), state.stage + 1); }
  function raidMarathonLastNight(state) { return state.phase === "morning" && raidMarathonAfter(raidOf(state), state.stage); }
  /* the rivals' trouble on stage `index`: more after a marathon night, when their crews couldn't help either */
  function raidRivalMarathonRisk(raid, index) { return raidMarathonAfter(raid, index) ? RAID_MARATHON.rivalRisk : 1; }
  /* mechanic hours at this bivouac: a rest day gives the crew more, a truck the sweep truck brought in less; on a marathon
     night the driver's own few hours */
  function raidBivouacHours(state) {
    if (raidIsMarathonNight(state)) return raidSweptIn(state) ? Math.max(RAID_MARATHON.minHours, RAID_MARATHON.hours - RAID_RECOVERY.sweepHours) : RAID_MARATHON.hours;
    const hours = (state.entry.hours != null ? state.entry.hours : RAID_DAY.bivouacHours) * (raidIsRestDay(state) ? RAID_DAY.restDayHours : 1);
    return raidSweptIn(state) ? Math.max(RAID_RECOVERY.minHours, hours - RAID_RECOVERY.sweepHours) : hours;
  }
  /* the spares that can be fitted tonight: on a marathon night only what rides on the truck */
  function raidNightSpares(state) {
    const out = Object.assign({}, state.spares);
    if (!raidIsMarathonNight(state)) return out;
    for (const s of RAID_SPARE_IDS) out[s] = Math.min(out[s], RAID_SPARES_CARRIED[s]);
    return out;
  }
  /* money for parts over the whole raid, and what's left tonight (Bump Stop's cr. until the career sets it) */
  function raidPartsBudget(state) { return state.entry.budget != null ? state.entry.budget : RAID_FREE_PARTS_MONEY * RAID_CLASS_MONEY[state.entry.build.cls]; }
  function raidPartsMoney(state) { return Math.max(0, raidPartsBudget(state) - state.spent); }
  /* who else is entered in the player's class */
  function raidField(state) { return state.entry.field ? state.entry.field : raidRivalsIn(state.entry.build.cls); }
  /* Enter a raid. engine: { mass, cost, power, torque } (raidEngineFit). extra (career raids): { seed, field, hours, budget,
     extraSpares, oilWear, springSag }. */
  function raidEnterRaid(raid, build, driver, engine, extra) {
    const entry = { raid: raid, build: raidCopy(build), driver: driver, engine: Object.assign({}, engine) };
    if (extra) {
      if (extra.seed !== undefined) entry.seed = extra.seed;
      if (extra.field) entry.field = raidCopy(extra.field);
      if (extra.hours !== undefined) entry.hours = extra.hours;
      if (extra.budget !== undefined) entry.budget = Math.max(0, extra.budget);
      if (extra.extraSpares && RAID_SPARE_IDS.some(id => extra.extraSpares[id] > 0)) entry.extraSpares = Object.assign({}, extra.extraSpares);
      if (extra.oilWear !== undefined && extra.oilWear !== 1) entry.oilWear = extra.oilWear;
      if (extra.springSag !== undefined && extra.springSag !== 1) entry.springSag = extra.springSag;
    }
    const c = RAID_SPARES_CARRIED, more = entry.extraSpares || {};
    return {
      entry: entry, stage: 0, phase: "morning", wear: raidWearState(),
      spares: { tire: c.tire + (more.tire || 0), shock: c.shock + (more.shock || 0), cv: c.cv + (more.cv || 0) },
      results: [], cond: raidNewCondition(), spent: 0, under: raidNewUnderside()
    };
  }
  /* the truck for this morning: the raid's parts, with the settings (and the load) from `settings` if it's the same class */
  function raidMorningTruck(state, settings) {
    const b = state.entry.build, s = settings && settings.cls === b.cls ? settings : b;
    const input = { cls: b.cls, parts: b.parts, front: s.front, rear: s.rear };
    if (s.load) input.load = s.load;
    return raidBuildTruck(input, state.entry.engine);
  }

  /* ---------- driving a stage ---------- */
  /* Start the morning's stage. fresh: the truck as built (raidMorningTruck); the condition the raid left it in is worked in here. */
  function raidStartStage(state, fresh, pace) {
    if (state.phase !== "morning") throw new Error("Can't start a stage at " + state.phase);
    const cond = raidCopy(state.cond), truck = raidWornTruck(fresh, cond), raid = raidOf(state), spec = raid.stages[state.stage];
    if (!spec) throw new RangeError("No stage " + state.stage);
    const cls = truck.build.cls, weather = raidDayWeather(state);
    const legs = raidWeatherLegs(cls, raidStageLegs(cls, spec), weather);
    const airTemp = spec.airC + RAID_SIM.zeroCelsius;
    // the rivals get into more trouble the more of the stage the weather covers, and in the dark likewise
    const covered = weather && weather.comes ? 1 - weather.at / (raidStageKm(spec) * 1000) : 0;
    const dark = raidDarkFrom(spec), night = dark === null ? 0 : 1 - dark / (raidStageKm(spec) * 1000);
    const harsh = raidHarshShare(spec) * (1 + covered * ((weather ? RAID_WEATHER[weather.kind].rivalRisk : 1) - 1)) * (1 + night * (RAID_NIGHT.rivalRisk - 1))
      * raidRivalMarathonRisk(raid, state.stage);
    return {
      stage: state.stage, spec: spec, truck: truck, base: fresh, cond: cond, airTemp: airTemp, legs: legs,
      leg: 0, seg: 0, segDone: 0, restarts: 0, shore: false, iceNotes: [], paces: [pace], eased: 0, legStops: 0, limped: false,
      at: 0, time: 0, oil: [airTemp, airTemp, airTemp, airTemp], wear: raidCopy(state.wear), spares: Object.assign({}, state.spares), stops: [],
      trace: { distance: [0], oil: [airTemp], wear: [raidWorstDamage(state.wear)] }, clips: [], clock: { at: [0], time: [0] },
      rivals: raidRivalStages(cls, legs.map(l => l.par), raidStageKm(spec), harsh, raidSeedOf(state) * 100 + state.stage, raidField(state), raid.season === "winter"),
      status: "driving", late: false, weather: weather, under: Object.assign({}, state.under), guardHits: 0, leak: 0,
      dark: dark, ruts: { seen: 0, unseen: 0 }, fuelStops: 0, fuel: 0, nextFuel: raidFirstFuelStop(truck, raidStageKm(spec) * 1000)
    };
  }
  /* where the first fuel stop comes on a stage of `metres`, or Infinity if the tank lasts */
  function raidFirstFuelStop(truck, metres) {
    const range = raidFuelRangeKm(truck.build.cls, truck.load.fuel) * 1000;
    return range > 0 && range < metres ? range : Infinity;
  }
  /* fill up wherever the tank has run out by now: a stop where the dampers cool a little */
  function raidRefuel(run) {
    const metres = raidStageKm(run.spec) * 1000, range = raidFuelRangeKm(run.truck.build.cls, run.truck.load.fuel) * 1000;
    while (run.at >= run.nextFuel - 1) {
      raidCoolFor(run, RAID_FUEL_STOP);
      run.time += RAID_FUEL_STOP; run.fuel += RAID_FUEL_STOP; run.fuelStops++;
      const next = run.nextFuel + range;
      run.nextFuel = next < metres ? next : Infinity;
    }
  }
  function raidCurrentPace(run) { return raidEasedPace(run.paces[run.leg], run.eased); }
  function raidClosingTime(run) { return run.legs.reduce((sum, l) => sum + l.par, 0) * RAID_DAY.closeAfter; }

  /* Drive the next piece of ground (or the rest of it, after a stop). Call it until run.status isn't "driving". Each call is one
     raidRunStage: well under a second, so the screen can show progress between calls. */
  function raidAdvanceStage(state, run) {
    if (run.status !== "driving") return;
    const leg = run.legs[run.leg], seg = leg.segments[run.seg];
    if (!seg) { raidEndLeg(run); return; }
    const remaining = seg.length - run.segDone, driver = state.entry.driver;
    if (run.legStops >= RAID_DAY.maxStopsPerLeg) {
      // too many stops: limp to the checkpoint, gently, with no more trouble
      raidLimp(run, seg.ground, remaining);
    } else {
      // winter: does the ice hold at its thinnest place, and does the truck make the tightest corner? If not, drive to the first
      let ground = seg.ground;
      if (ground === "ice" && run.shore) ground = RAID_ICE_ROAD.shoreGround;
      // weather: once it has turned, this ground may be slower and rougher; if it turns partway along, drive up to there first
      const w = run.weather, wet = raidWeatherOn(w, run.at);
      let length = remaining;
      if (w && w.comes && !wet && w.at < run.at + remaining) length = w.at - run.at;
      // night: if it gets dark partway along, drive up to there first too
      const night = raidDarkAt(run.dark, run.at);
      if (run.dark !== null && !night && run.dark < run.at + length) length = run.dark - run.at;
      const weatherMod = wet ? raidGroundMod(w.kind, ground) : undefined;
      let speed = raidGroundSpeed(run.truck, driver, ground, raidCurrentPace(run)) * (wet ? raidWeatherSpeed(w.kind, run.truck.build.cls, ground) : 1);
      // in the dark: no faster than the truck can stop in the beam, and the ruts the beam doesn't show come up unseen
      let unseen = 0;
      if (night) {
        const brake = raidBraking(ground, run.truck.wear.front.tire.studded, weatherMod && weatherMod.grip != null ? weatherMod.grip : 1);
        speed = Math.min(speed, raidSightSpeed(RAID_BEAM.reach, brake) * RAID_PACE_SPEED[raidCurrentPace(run)]);
        unseen = raidUnseenShare(RAID_BEAM, speed, brake);
      }
      const blind = wet ? RAID_WEATHER[w.kind].corner : 1;
      let hazard = null;
      const sheet = raidIceSheet(run.spec);
      if (ground === "ice" && sheet) {
        const reading = raidIceReading(run.truck.runMass, speed, sheet);
        const thin = raidPlaceOn(state, run, "ice", RAID_ICE_ROAD.thinFrom, RAID_ICE_ROAD.thinTo) * seg.length;
        if (reading.band === "cracks" && run.segDone < thin) {
          if (thin - run.segDone <= length) { length = thin - run.segDone; hazard = "ice"; }
        } else if (reading.band === "creaking" && run.segDone <= thin && thin - run.segDone <= length && !run.iceNotes.some(n => n.leg === run.leg && n.seg === run.seg)) {
          run.iceNotes.push({ leg: run.leg, seg: run.seg, at: run.at + (thin - run.segDone), use: reading.use });
        }
      }
      if (speed > raidCornerSpeed(run.truck, ground) * blind) {
        const corner = raidPlaceOn(state, run, "corner", RAID_ICE_CORNERS.from, RAID_ICE_CORNERS.to) * seg.length;
        if (run.segDone < corner && corner - run.segDone < length) { length = corner - run.segDone; hazard = "slide"; }
      }
      // in the weather the road past the turn is a new stretch with its own seed; so is the road after dark
      const key = raidSeedOf(state) + ":" + run.stage + ":" + run.leg + ":" + run.seg + ":" + run.restarts + (wet ? ":w" : "") + (night ? ":n" : "");
      const seed = raidHash(key);
      // unseen ruts: outside the lamps at night, and hidden in a dust storm, whichever hides more
      const hidden = Math.max(night ? unseen : 0, wet ? raidWeatherUnseen(w.kind, ground) : 0);
      const ruts = hidden > 0 ? raidUnseenRuts(ground, hidden) : 0;
      const mod = ruts > 0 ? Object.assign({}, weatherMod || RAID_CLEAR, { ruts: ruts }) : weatherMod;
      const piece = { ground: ground, length: length, speed: speed };
      if (mod) piece.mod = mod;
      const res = raidRunStage(run.truck.ride, { airTemp: raidAirNow(run), oilTemp: run.oil, segments: [piece] }, seed, "sampled", run.truck.wear,
        { wear: run.wear, clips: raidClipRecorder(run.clips, run.leg, run.at) });
      const driven = Math.min(length, res.distance);
      for (let k = 1; k < res.trace.distance.length; k++) {
        run.trace.distance.push(run.at + res.trace.distance[k]); run.trace.oil.push(res.trace.oil[k]); run.trace.wear.push(res.trace.wear[k]);
      }
      run.oil = res.endTemp.slice();
      run.wear = res.wear.state;
      // the slow wear: oil cooked by this piece's heat, springs and bushings by its hits and harsh kilometres
      raidTireCondition(run.cond, run.truck, { damperEnergy: res.damperEnergy, peakTemp: res.peakTemp, bottomOuts: res.bottomOuts, distance: driven,
        harsh: RAID_DAY.harshGround.includes(ground), pace: raidCurrentPace(run), oilWear: state.entry.oilWear, springSag: state.entry.springSag });
      // rocks under the truck along this stretch, before any break at its end (the stops stay in order)
      raidUndersideHits(state, run, ground, driven, res.bottomOuts, key);
      // bogged or hung up along it: out with the kit, or towed out by the sweep truck (the stage is lost)
      const towedAt = raidStuckOnStretch(state, run, ground, driven, key, wet ? w.kind : null);
      if (towedAt !== null) { raidSweep(run, towedAt, (towedAt / speed) * raidLineFactor(driver, ground)); return; }
      // the shore track is longer than the ice road it stands in for
      run.time += (driven / speed) * raidLineFactor(driver, ground) * (ground !== seg.ground ? RAID_ICE_ROAD.shoreLength : 1);
      if (night) {
        run.ruts.seen += RAID_RUTS_PER_KM[ground] * (1 - unseen) * (driven / 1000);
        run.ruts.unseen += raidUnseenRuts(ground, unseen) * (driven / 1000);
      }
      run.at += driven; run.segDone += driven;
      raidClockTick(run);
      raidRefuel(run);
      const broken = res.wear.broken;
      if (hazard && !broken && driven >= length - 1) {
        if (hazard === "ice") raidIceCracks(run); else raidSlideOff(run);
        run.restarts++;
      } else if (broken && run.segDone < seg.length - 1) {
        raidRoadsideFix(state, run, broken);
        run.restarts++;
      } else if (broken) {
        // it let go on the last metre of the piece: fix it, then carry on to the next
        raidRoadsideFix(state, run, broken);
      }
      run.wear.broken = null;
    }
    raidClockTick(run);
    if (run.segDone >= seg.length - 1) { run.seg++; run.segDone = 0; run.restarts = 0; run.shore = false; }
    if (run.time > raidClosingTime(run)) { run.late = true; run.status = "finished"; return; }
    if (run.seg >= leg.segments.length) raidEndLeg(run);
  }
  /* mark where the truck is now on the stage's clock, if it has moved or the clock has run since the last mark */
  function raidClockTick(run) {
    const c = run.clock;
    if (c.at[c.at.length - 1] === run.at && c.time[c.time.length - 1] === run.time) return;
    c.at.push(run.at); c.time.push(run.time);
  }
  /* where something sits on this piece of ground (the ice's thinnest place, the tightest corner), as a share of the way along */
  function raidPlaceOn(state, run, what, from, to) {
    return raidRng(raidHash(raidSeedOf(state) + ":" + run.stage + ":" + run.leg + ":" + run.seg + ":" + what)).range(from, to);
  }
  function raidNoteStop(run) {
    run.trace.distance.push(run.at); run.trace.oil.push(Math.max(...run.oil)); run.trace.wear.push(raidWorstDamage(run.wear));
  }
  /* a winter stop with nothing broken: lose the time, let the oil cool, ease off */
  function raidWinterStop(run, kind, fix, lost) {
    raidCoolFor(run, lost);
    run.time += lost;
    run.stops.push({ leg: run.leg, at: run.at, kind: kind, corner: -1, zone: null, lost: lost, fix: fix, estimated: false });
    run.legStops++;
    run.eased = Math.min(RAID_DAY.easeSteps, run.eased + 1);
    raidNoteStop(run);
  }
  /* the ice cracked under the truck: back off onto thick ice and take the shore track for the rest of this stretch */
  function raidIceCracks(run) { raidWinterStop(run, "ice", "shore", RAID_ICE_ROAD.backOff); run.shore = true; }
  /* too fast for the grip at the tightest corner: wide into the snowbank, and dug out (or pulled out with the kit) */
  function raidSlideOff(run) { const out = raidSnowbankRecovery(run.truck); raidWinterStop(run, "slide", out.tool === "shovel" ? "dig" : out.tool, out.seconds); }
  function raidLimp(run, ground, distance) {
    const speed = RAID_STEADY_KMH[run.truck.build.cls][ground] * RAID_KMH * RAID_DAY.limpShare;
    // limping picks its way round the rocks, but a dented part still leaks
    const leak = raidLeakPerKm(run.under) * (distance / 1000);
    run.leak += leak;
    const time = distance / speed + leak;
    run.time += time; run.at += distance; run.segDone += distance; run.limped = true;
    raidCoolFor(run, time);
    raidRefuel(run);
    raidNoteStop(run);
  }
  function raidEndLeg(run) { run.status = run.leg + 1 >= run.legs.length ? "finished" : "checkpoint"; }
  /* at a checkpoint: the pace call for the next leg, then drive on */
  function raidLeaveCheckpoint(run, pace) {
    if (run.status !== "checkpoint") return;
    run.leg++; run.seg = 0; run.segDone = 0; run.restarts = 0; run.shore = false; run.eased = 0; run.legStops = 0;
    run.paces.push(pace);
    run.status = "driving";
  }
  /* drive the whole stage at once with one pace call per leg (tests, the rivals' check, Watch it) */
  function raidDriveStage(state, run, paces) {
    while (run.status !== "finished") {
      if (run.status === "checkpoint") raidLeaveCheckpoint(run, paces[run.leg + 1] != null ? paces[run.leg + 1] : run.paces[run.leg]);
      else raidAdvanceStage(state, run);
    }
  }
  /* let the oil cool while the truck stands (or crawls) for `seconds` */
  function raidCoolFor(run, seconds) {
    const ride = run.truck.ride, air = raidAirNow(run);
    for (let i = 0; i < 4; i++) {
      const d = (i < 2 ? ride.front : ride.rear).damper, decay = raidExp((-d.coolStill * seconds) / d.heatCapacity);
      run.oil[i] = air + (run.oil[i] - air) * decay;
    }
  }
  /* the air where the truck is now (K): the morning's, or the weather's once it has turned; it cools once the sun's down */
  function raidAirNow(run) {
    const w = run.weather, air = raidWeatherOn(w, run.at) ? run.airTemp + RAID_WEATHER[w.kind].airK : run.airTemp;
    return raidDarkAt(run.dark, run.at) ? air + RAID_NIGHT.airK : air;
  }
  /* how long a faded damper takes to cool to its warm line, standing still (s) */
  function raidCoolingTime(run) {
    const ride = run.truck.ride;
    let longest = 0;
    for (let i = 0; i < 4; i++) {
      const d = (i < 2 ? ride.front : ride.rear).damper, air = raidAirNow(run), hot = run.oil[i] - air, warm = d.warmFrom - air;
      if (hot > warm && warm > 0) longest = Math.max(longest, (d.heatCapacity / d.coolStill) * raidLog(hot / warm));
    }
    return Math.max(RAID_DAY.coolMin, longest);
  }
  /* the fatigue count a break or a job works on */
  function raidFatigueOf(w, part, index) {
    const f = (part === "frame" ? w.frame : w[part])[index];
    if (!f) throw new RangeError("No " + part + " " + index);
    return f;
  }
  function raidSetFatigue(w, part, index, f) { (part === "frame" ? w.frame : w[part])[index] = f; }
  function raidWorn(damage) { const f = raidFatigue(); f.damage = damage; return f; }
  function raidZoneIndex(zone) { return zone === "front" ? 0 : zone === "rear" ? 2 : 1; }
  function raidRoadsideFix(state, run, ev) {
    const cls = run.truck.build.cls, driver = RAID_DRIVERS[state.entry.driver];
    let lost, fix;
    if (ev.kind === "fade") {
      lost = raidCoolingTime(run); fix = "cool";
    } else {
      const r = RAID_ROADSIDE[ev.kind], index = ev.kind === "frame" ? raidZoneIndex(ev.zone) : ev.corner, spare = r.spare;
      const work = RAID_CLASS_WORK[cls] * driver.fixTime * 3600;
      // a high-lift jack gets a wheel off the ground quicker for a tyre, shock or CV swap
      const lift = ev.kind === "tire" || ev.kind === "bottoming" || ev.kind === "axle" ? raidJackFactor(run.truck) : 1;
      if (spare && run.spares[spare] > 0) {
        run.spares[spare]--;
        raidSetFatigue(run.wear, ev.kind, index, raidFatigue());
        if (spare === "shock") raidFreshShock(run, index);
        lost = r.withSpare * work * lift; fix = "spare";
      } else {
        raidSetFatigue(run.wear, ev.kind, index, raidWorn(r.bodgeWear));
        lost = r.bodge * work * lift; fix = "bodge";
      }
    }
    raidCoolFor(run, lost);
    run.time += lost;
    run.stops.push({ leg: run.leg, at: run.at, kind: ev.kind, corner: ev.corner, zone: ev.zone, lost: lost, fix: fix, estimated: ev.estimated });
    run.legStops++;
    run.eased = Math.min(RAID_DAY.easeSteps, run.eased + 1);
    raidNoteStop(run);
  }
  /* Rocks that reached the underside on a stretch just driven (metres long, from run.at). The guards take some; each one that
     gets through dents a part and the crew stops to patch it (no cooling: the truck heats again before the end). Dented parts
     leak from where they were hit, which costs time to top up. */
  function raidUndersideHits(state, run, ground, metres, bottomOuts, key) {
    if (!(metres > 0)) return;
    const work = RAID_CLASS_WORK[run.truck.build.cls] * RAID_DRIVERS[state.entry.driver].fixTime * 3600;
    const bottoms = bottomOuts.reduce((a, b) => a + b, 0);
    const strikes = raidRollStrikes(raidRng(raidHash(key + ":under")), run.truck, ground, raidCurrentPace(run), metres, bottoms);
    let leak = raidLeakPerKm(run.under) * (metres / 1000);
    for (const hit of strikes) {
      if (!hit.part) { run.guardHits++; continue; }
      const before = run.under[hit.part], after = Math.min(1, before + hit.damage);
      run.under[hit.part] = after;
      leak += (after - before) * RAID_UNDERSIDE.leakPerKm[hit.part] * ((metres - hit.at) / 1000);
      const lost = raidPatchHours(hit.part, before) * work;
      run.time += lost;
      run.stops.push({ leg: run.leg, at: run.at + hit.at, kind: hit.part, corner: -1, zone: null, lost: lost, fix: "patch", estimated: false });
      run.legStops++;
      run.eased = Math.min(RAID_DAY.easeSteps, run.eased + 1);
    }
    run.time += leak; run.leak += leak;
  }
  /* Getting stuck on a stretch just driven. Each time the crew gets out with the quickest tool that reaches that deep; if
     nothing reaches, it waits for the sweep truck: returns how far along the stretch that happened (m), or null. */
  function raidStuckOnStretch(state, run, ground, metres, key, weather) {
    if (!(metres > 0)) return null;
    const work = RAID_CLASS_WORK[run.truck.build.cls] * RAID_DRIVERS[state.entry.driver].fixTime * 3600;
    for (const st of raidRollStuck(raidRng(raidHash(key + ":stuck")), run.truck, ground, raidCurrentPace(run), metres, weather)) {
      const out = raidRecoveryFor(run.truck, st.kind, st.depth), at = run.at + st.at;
      if (!out) {
        run.stops.push({ leg: run.leg, at: at, kind: st.kind, corner: -1, zone: null, lost: 0, fix: "sweep", estimated: false, depth: st.depth });
        return st.at;
      }
      const lost = out.hours * work;
      run.time += lost;
      run.stops.push({ leg: run.leg, at: at, kind: st.kind, corner: -1, zone: null, lost: lost, fix: out.tool, estimated: false, depth: st.depth });
      run.legStops++;
      run.eased = Math.min(RAID_DAY.easeSteps, run.eased + 1);
    }
    return null;
  }
  /* stuck past what the kit can reach: the sweep truck tows the truck out and the stage is lost (towed in after closing) */
  function raidSweep(run, metres, seconds) {
    // a break at the end of the stretch never happened: the truck stuck first. Keep the part just short of breaking.
    const ev = run.wear.broken;
    if (ev && ev.kind !== "fade") {
      const f = raidFatigueOf(run.wear, ev.kind, ev.kind === "frame" ? raidZoneIndex(ev.zone) : ev.corner);
      f.damage = Math.min(f.damage, RAID_RECOVERY.unbroken);
    }
    run.time += seconds; run.at += metres; run.segDone += metres;
    run.wear.broken = null; run.late = true; run.status = "finished";
    raidNoteStop(run);
  }
  /* a new shock on one corner at the roadside: fresh oil in it, and the truck drives on with it */
  function raidFreshShock(run, corner) {
    const axle = raidAxleOfCorner(corner);
    run.cond.oil[axle] = run.cond.oil[axle] * RAID_CONDITION.oneShock;
    run.truck = raidWornTruck(run.base, run.cond);
  }
  /* the stage is over: keep its result and the truck's wear, and head for the bivouac. Returns the stage's record:
     { time, paces, stops, late, limped, rivals, iceNotes, weather, guardHits, leak, fuelStops, fuel, night? } */
  function raidFinishStage(state, run) {
    if (run.status !== "finished") throw new Error("The stage is still running");
    const close = raidClosingTime(run);
    const record = {
      time: run.late ? close + RAID_DAY.latePenalty : run.time, paces: run.paces.slice(), stops: run.stops.slice(), late: run.late,
      limped: run.limped, rivals: run.rivals, iceNotes: run.iceNotes.slice(), weather: run.weather ? Object.assign({}, run.weather) : null,
      guardHits: run.guardHits, leak: run.leak, fuelStops: run.fuelStops, fuel: run.fuel
    };
    if (run.dark !== null) record.night = { dark: run.dark, seen: run.ruts.seen, unseen: run.ruts.unseen };
    state.results.push(record);
    state.wear = raidCopy(run.wear);
    state.wear.broken = null;
    state.spares = Object.assign({}, run.spares);
    state.cond = raidCopy(run.cond);
    state.under = Object.assign({}, run.under);
    state.stage++;
    state.phase = state.stage >= raidOf(state).stages.length ? "done" : "bivouac";
    return record;
  }

  /* ---------- standings: [{ who ("you" or the rival's id), time }], quickest first ---------- */
  function raidStandings(state, onlyStage) {
    const records = onlyStage === undefined ? state.results : state.results.slice(onlyStage, onlyStage + 1);
    const sums = new Map([["you", 0]]);
    for (const rec of records) {
      sums.set("you", sums.get("you") + rec.time);
      for (const r of rec.rivals) sums.set(r.id, (sums.get(r.id) || 0) + r.time);
    }
    return Array.from(sums).map(e => ({ who: e[0], time: e[1] })).sort((a, b) => a.time - b.time);
  }

  /* ---------- the bivouac ----------
     A job: { kind, part, index (corner, frame zone 0 front 1 centre 2 rear, axle for oil, bushings and springs, 0 under the
     truck), hours, spare, cost, damage (now), after } */
  const RAID_JOB_PARTS = ["tire", "bottoming", "axle", "mount", "frame", "oil", "bushing", "spring"].concat(RAID_UNDER_PARTS);
  function raidIsCondPart(part) { return part === "oil" || part === "bushing" || part === "spring"; }
  function raidIsUnderPart(part) { return RAID_UNDER_PARTS.includes(part); }
  function raidLevels(state, part) {
    if (raidIsUnderPart(part)) return [state.under[part]];
    if (raidIsCondPart(part)) return state.cond[part];
    return (part === "frame" ? state.wear.frame : state.wear[part]).map(f => f.damage);
  }
  /* every job the crew could do tonight, worst parts first; on a marathon night the driver's list instead, with nothing to pay */
  function raidBivouacJobs(state) {
    const cls = state.entry.build.cls, alone = raidIsMarathonNight(state);
    // a high-lift jack gets a wheel up quicker (as at the roadside); the crew has its own trolley jacks
    const lift = alone && raidPartIn(state.entry.build, "recovery").jack ? RAID_RECOVERY.jackFix : 1;
    const out = [];
    for (const part of RAID_JOB_PARTS) {
      raidLevels(state, part).forEach((damage, index) => {
        if (damage < RAID_DAY.jobFrom) return;
        for (const kind of RAID_JOB_KINDS) {
          const spec = RAID_JOBS[kind];
          if (spec.part !== part) continue;
          if (spec.who === (alone ? "crew" : "driver")) continue;
          const hours = alone
            ? spec.hours * RAID_CLASS_WORK[cls] * RAID_MARATHON.work * RAID_DRIVERS[state.entry.driver].fixTime * (part === "tire" || part === "bottoming" || part === "axle" ? lift : 1)
            : spec.hours * RAID_CLASS_WORK[cls];
          out.push({ kind: kind, part: part, index: index, hours: hours, spare: spec.spare, cost: alone ? 0 : Math.round(spec.cost * RAID_CLASS_MONEY[cls]), damage: damage, after: damage * spec.keep });
        }
      });
    }
    return out.sort((a, b) => b.damage - a.damage);
  }
  /* what's wrong with a night's plan, or null if it all fits: { kind: "hours", over } | { kind: "spare", spare } |
     { kind: "money", over } | { kind: "twice", part, index } */
  function raidCheckJobs(state, jobs) {
    const hours = jobs.reduce((sum, j) => sum + j.hours, 0), have = raidBivouacHours(state);
    if (hours > have + 1e-9) return { kind: "hours", over: hours - have };
    const used = { tire: 0, shock: 0, cv: 0 }, seen = new Set();
    for (const j of jobs) {
      const key = j.part + ":" + j.index;
      if (seen.has(key)) return { kind: "twice", part: j.part, index: j.index };
      seen.add(key);
      if (j.spare) used[j.spare]++;
    }
    const spares = raidNightSpares(state);
    for (const s of RAID_SPARE_IDS) if (used[s] > spares[s]) return { kind: "spare", spare: s };
    const cost = jobs.reduce((sum, j) => sum + j.cost, 0), money = raidPartsMoney(state);
    if (cost > money) return { kind: "money", over: cost - money };
    return null;
  }
  /* do the night's jobs and get ready for the morning; throws if the plan doesn't fit (the screen checks first) */
  function raidDoJobs(state, jobs) {
    if (state.phase !== "bivouac") throw new Error("No bivouac at " + state.phase);
    const problem = raidCheckJobs(state, jobs);
    if (problem) throw new Error("Can't do those jobs: " + problem.kind);
    for (const j of jobs) {
      const spec = RAID_JOBS[j.kind];
      if (raidIsUnderPart(j.part)) state.under[j.part] *= spec.keep;
      else if (raidIsCondPart(j.part)) state.cond[j.part][j.index] = state.cond[j.part][j.index] * spec.keep;
      else {
        if (spec.keep === 0) raidSetFatigue(state.wear, j.part, j.index, raidFatigue());
        else raidFatigueOf(state.wear, j.part, j.index).damage *= spec.keep;
        // a new or rebuilt shock goes in with fresh oil
        if (j.part === "bottoming") state.cond.oil[raidAxleOfCorner(j.index)] = state.cond.oil[raidAxleOfCorner(j.index)] * RAID_CONDITION.oneShock;
      }
      if (j.spare) state.spares[j.spare]--;
      state.spent += j.cost;
    }
    state.phase = "morning";
  }

  /* the raid tables the screens read (they live here, in sim-late.js, to keep them out of the page) */
  function raidDayTables() {
    return {
      paces: RAID_PACES, paceSpeed: RAID_PACE_SPEED, steadyKmh: RAID_STEADY_KMH, day: RAID_DAY, classWork: RAID_CLASS_WORK, classMoney: RAID_CLASS_MONEY,
      marathon: RAID_MARATHON, driverIds: RAID_DRIVER_IDS, drivers: RAID_DRIVERS, spareIds: RAID_SPARE_IDS, sparesCarried: RAID_SPARES_CARRIED,
      roadside: RAID_ROADSIDE, jobs: RAID_JOBS, jobKinds: RAID_JOB_KINDS, condParts: RAID_COND_PARTS, condition: RAID_CONDITION,
      raidIds: RAID_IDS, raids: RAID_RAIDS, rivals: RAID_RIVALS, weatherIds: RAID_WEATHER_IDS, weather: RAID_WEATHER, night: RAID_NIGHT,
      ice: RAID_ICE, iceRoad: RAID_ICE_ROAD, underParts: RAID_UNDER_PARTS, underside: RAID_UNDERSIDE, stuckKinds: RAID_STUCK_KINDS,
      recovery: RAID_RECOVERY, beam: RAID_BEAM, clip: RAID_CLIP
    };
  }
