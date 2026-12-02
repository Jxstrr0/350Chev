  /* =====================================================================
     RALLY RAID, THE TRUCK BUILDER: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9:
     src/sim/build.ts and src/sim/load.ts), number for number, with your engine in place of its engine slot and no years.
     A build is { cls, parts: { slot: part id, ... } (RAID_SLOTS), front, rear: the axle settings (RAID_KITS' notes),
     load (optional: where the tools ride and the fuel, missing = RAID_STOCK_LOAD) }. The engine is passed beside it as
     { mass (kg), cost, power (W), torque (multiplier on the mule's drive torque) }: raidEngineFit makes one from a PEW dyno
     result, and the parity check passes Bump Stop's own engines.
     raidBuildTruck turns them into the ride setup and wear setup the sim drives, plus what the setup screen shows.
     Ride height comes from the spring: positions are measured up from full droop, and the truck rests where the spring
     holds its weight, sag = load / rate - preload. Bump travel is the total travel minus that; droop is that, or the limit
     strap if it's shorter. The load moves the centre of mass, so each axle sags to its own height, and a load off to one
     side leans the truck (cgLeft). The class's weight window weighs the truck as built with a full tank (mass); the sim
     drives what it really weighs (runMass).
     ===================================================================== */

  /* ---------- your engine ---------- */
  /* An engine for the truck from a PEW dyno result (simulate's: kg, peakTq in N·m, peakHp): its own weight, its peak power,
     and its torque against the class's reference engine (RAID_ENGINE_REF, RAID_ENGINE_FIT), which sets how hard a spinning
     wheel lands on the axles. It's already paid for, so it costs the truck nothing. */
  function raidEngineFit(cls, res) {
    const ref = RAID_ENGINE_REF[cls], k = RAID_ENGINE_FIT;
    const nm = Math.max(1, +res.peakTq || 0);
    const torque = Math.min(k.torqueMax, Math.max(k.torqueMin, raidPow(nm / ref.nm, k.torquePow)));
    return { mass: Math.max(1, +res.kg || 0), cost: 0, power: Math.max(0, +res.peakHp || 0) * 745.7, torque: torque, nm: nm };
  }

  /* ---------- parts ---------- */
  const RAID_PART_BY_ID = new Map(RAID_PARTS.map(p => [p.id, p]));
  function raidFindPart(id) { return RAID_PART_BY_ID.get(id); }
  /* whether a part comes in this class's size */
  function raidFitsClass(part, cls) { return part.mass[cls] !== undefined && part.cost[cls] !== undefined; }
  /* every part for one slot in one class, in the order they're listed */
  function raidPartsFor(cls, slot) { return RAID_PARTS.filter(p => p.slot === slot && raidFitsClass(p, cls)); }
  /* the build's part in a slot; throws if the id is unknown, or in the wrong slot or class (a bug, or a save to guard) */
  function raidPartIn(b, slot) {
    const p = RAID_PART_BY_ID.get(b.parts[slot]);
    if (!p || p.slot !== slot || !raidFitsClass(p, b.cls)) throw new RangeError("No " + slot + ' part "' + b.parts[slot] + '" for ' + b.cls);
    return p;
  }
  function raidClamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  /* snap to the range's steps and keep it inside */
  function raidSnap(v, r) {
    const k = Math.round((v - r.min) / r.step);
    return raidClamp(r.min + k * r.step, r.min, r.max);
  }
  /* the lowest tyre pressure allowed with these wheels (Pa) */
  function raidMinPressure(b) {
    const kit = RAID_KITS[b.cls];
    return raidPartIn(b, "wheels").beadlock ? kit.beadlockMinPressure : kit.ranges.tirePressure.min;
  }
  /* one axle's settings pulled inside their ranges and onto their steps */
  function raidTidyAxle(b, a) {
    const r = RAID_KITS[b.cls].ranges, d = raidPartIn(b, "dampers").clicks, bars = raidPartIn(b, "antiRoll"), n = RAID_TUNE.antiRollPositions;
    const pressure = Object.assign({}, r.tirePressure, { min: raidMinPressure(b) });
    return {
      springRate: raidSnap(a.springRate, r.springRate),
      preload: raidSnap(a.preload, r.preload),
      compLow: raidClamp(Math.round(a.compLow), -d.compLow, d.compLow),
      compHigh: raidClamp(Math.round(a.compHigh), -d.compHigh, d.compHigh),
      rebound: raidClamp(Math.round(a.rebound), -d.rebound, d.rebound),
      bumpStop: raidSnap(a.bumpStop, r.bumpStop),
      droopLimit: raidSnap(a.droopLimit, r.droopLimit),
      tirePressure: raidSnap(a.tirePressure, pressure),
      antiRoll: bars.adjustable ? raidClamp(Math.round(a.antiRoll), -n, n) : 0
    };
  }
  /* A copy of the build with every setting inside its range (and dampers or bars without adjusters in the middle). The
     setup screen calls this after a part swap, because a new part can change what's allowed. */
  function raidTidyBuild(b) {
    const out = { cls: b.cls, parts: Object.assign({}, b.parts), front: raidTidyAxle(b, b.front), rear: raidTidyAxle(b, b.rear) };
    if (b.load) out.load = raidTidyLoad(b.load);   // a build without a load keeps none (the stock load)
    return out;
  }
  /* a fresh copy of a class's stock build */
  function raidStockBuild(cls) { return JSON.parse(JSON.stringify(RAID_KITS[cls].stock)); }
  /* damping scale for some clicks from the middle: each click is clickStep firmer or softer, compounding */
  function raidClickScale(clicks) {
    const step = 1 + RAID_TUNE.clickStep;
    return clicks >= 0 ? raidPowInt(step, clicks) : 1 / raidPowInt(step, -clicks);
  }
  function raidScaleFatigue(f, k) { return Object.assign({}, f, { ultimate: f.ultimate * k, endurance: f.endurance * k, gate: f.gate * k }); }
  /* the recovery kit's weight by where it rides: the winch on the front bumper, the rest on the rear carrier (kg) */
  function raidKitWeights(b) {
    const kit = raidPartIn(b, "recovery"), total = kit.mass[b.cls];
    const front = kit.winch === "none" ? 0 : (RAID_WINCH_MASS[kit.winch][b.cls] != null ? RAID_WINCH_MASS[kit.winch][b.cls] : 0);
    return { front: front, rear: total - front };
  }
  /* total mass (kg) and cost of a build with this engine */
  function raidMassAndCost(b, engine) {
    let mass = RAID_KITS[b.cls].baseMass, cost = 0;
    for (const slot of RAID_SLOTS) {
      // Bump Stop adds its engine slot between protection and recovery; same sum, same order
      if (slot === "recovery") { mass += engine.mass; cost += engine.cost; }
      const p = raidPartIn(b, slot);
      mass += p.mass[b.cls];
      cost += p.cost[b.cls];
    }
    return { mass: mass, cost: cost };
  }

  /* ---------- the load (load.ts) ---------- */
  /* a spot's place on the truck (m forward and left of the centre of mass) */
  function raidSpotPlace(cls, spot) {
    const c = RAID_CLASS_LOAD[cls], rc = spot.split("-");
    return { x: c.rowX[rc[0]], y: c.colY[rc[1]] };
  }
  /* the fuel share snapped to the nearest step */
  function raidSnapFuel(v) {
    let best = RAID_FUEL_STEPS[RAID_FUEL_STEPS.length - 1];
    for (const s of RAID_FUEL_STEPS) if (Math.abs(s - v) < Math.abs(best - v)) best = s;
    return best;
  }
  function raidTidySpot(v, fallback) { return typeof v === "string" && RAID_SPOT_IDS.includes(v) ? v : fallback; }
  /* a load with every value valid: unknown spots go back to stock, fuel onto its steps */
  function raidTidyLoad(raw) {
    const fuel = typeof raw.fuel === "number" && Number.isFinite(raw.fuel) ? raidSnapFuel(raw.fuel) : RAID_STOCK_LOAD.fuel;
    return { tools: raidTidySpot(raw.tools, RAID_STOCK_LOAD.tools), fuel: fuel };
  }
  function raidIsStockLoad(load) { return !load || (load.tools === RAID_STOCK_LOAD.tools && load.fuel === RAID_STOCK_LOAD.fuel); }
  /* fuel in the tank (kg), and how far it goes (km) */
  function raidFuelMass(cls, fuel) { return RAID_CLASS_LOAD[cls].fuelFull * fuel; }
  function raidFuelRangeKm(cls, fuel) { return RAID_CLASS_LOAD[cls].rangeKm * fuel; }
  /* fuel stops on a stage of `metres`: one each time the tank runs out before the finish; a tank that just lasts needs none */
  function raidFuelStops(cls, fuel, metres) {
    const range = raidFuelRangeKm(cls, fuel) * 1000;
    if (range <= 0) return 0;
    return Math.max(0, Math.ceil(metres / range - 1e-9) - 1);
  }
  /* the weights that move, now and in the stock load: each { item, m, x, y, m0, x0, y0 } (kg, m). The recovery kit is in
     the build's mass already (lumped at the centre in the stock load), so here it only moves. */
  function raidLoadWeights(cls, load, kit) {
    kit = kit || { front: 0, rear: 0 };
    const c = RAID_CLASS_LOAD[cls], tNow = raidSpotPlace(cls, load.tools), t0 = raidSpotPlace(cls, RAID_STOCK_LOAD.tools);
    return [
      { item: "tools", m: c.tools, x: tNow.x, y: tNow.y, m0: c.tools, x0: t0.x, y0: t0.y },
      { item: "fuel", m: raidFuelMass(cls, load.fuel), x: c.tankX, y: c.tankY, m0: raidFuelMass(cls, RAID_STOCK_LOAD.fuel), x0: c.tankX, y0: c.tankY },
      { item: "winch", m: kit.front, x: c.rowX.front, y: 0, m0: kit.front, x0: 0, y0: 0 },
      { item: "kit", m: kit.rear, x: c.rowX.rear, y: 0, m0: kit.rear, x0: 0, y0: 0 }
    ];
  }
  /* What the load does to a body of sprungMass (kg, with the stock load on board, its centre of mass at 0, 0), against the
     stock load: { dMass (kg), dx, dy (m the centre of mass moves forward and left), dPitch, dRoll (extra inertia about the
     new centre, kg·m²) }. The weights are points, close enough for a toolbox. */
  function raidLoadShift(cls, load, sprungMass, kit) {
    kit = kit || { front: 0, rear: 0 };
    if (raidIsStockLoad(load) && kit.front === 0 && kit.rear === 0) return { dMass: 0, dx: 0, dy: 0, dPitch: 0, dRoll: 0 };
    let dMass = 0, sx = 0, sy = 0, sxx = 0, syy = 0;
    for (const w of raidLoadWeights(cls, load || RAID_STOCK_LOAD, kit)) {
      dMass += w.m - w.m0;
      sx += w.m * w.x - w.m0 * w.x0;
      sy += w.m * w.y - w.m0 * w.y0;
      sxx += w.m * w.x * w.x - w.m0 * w.x0 * w.x0;
      syy += w.m * w.y * w.y - w.m0 * w.y0 * w.y0;
    }
    const mass = sprungMass + dMass, dx = sx / mass, dy = sy / mass;
    // about the old centre the inertia grows by m·d² for each weight; about the new centre take back mass·shift²
    return { dMass: dMass, dx: dx, dy: dy, dPitch: sxx - mass * dx * dx, dRoll: syy - mass * dy * dy };
  }

  /* ---------- the truck (build.ts) ---------- */
  /* Build the truck: { build (tidied), ride (the ride setup), wear (the wear setup), mass (kg, as the class rules weigh it),
     runMass (kg, with the fuel it really carries), load, balance, cost, power (W), front, rear (each axle's corners:
     travel, sag, bumpTravel, droopTravel (m), tireLoad (N), tireRate (N/m), unsprungMass (kg)) }. */
  function raidBuildTruck(input, engine) {
    const b = raidTidyBuild(input), cls = b.cls, kit = RAID_KITS[cls], mule = RAID_MULES[cls], muleWear = RAID_MULE_WEAR[cls];
    const mc = raidMassAndCost(b, engine), mass = mc.mass, cost = mc.cost;
    const frame = raidPartIn(b, "frame"), susp = [raidPartIn(b, "frontSusp"), raidPartIn(b, "rearSusp")], damper = raidPartIn(b, "dampers");
    const stops = raidPartIn(b, "bumpStops"), bars = raidPartIn(b, "antiRoll"), axles = raidPartIn(b, "axles"), wheels = raidPartIn(b, "wheels"), tires = raidPartIn(b, "tires");

    // weight that moves with each wheel; the rest is held up by the springs
    const unsprung = susp.map((s, k) => (k === 0 ? mule.front : mule.rear).unsprungMass * s.unsprung * wheels.unsprung * tires.unsprung * axles.unsprung);
    const sprungMass = mass - 2 * unsprung[0] - 2 * unsprung[1];
    // the load: weight added or taken away, and where the centre of mass ends up (the recovery kit rides where it's carried)
    const load = b.load || Object.assign({}, RAID_STOCK_LOAD);
    const shift = raidLoadShift(cls, b.load, sprungMass, raidKitWeights(b));
    const runSprung = sprungMass + shift.dMass;
    const a0 = mule.cgToFront, r0 = mule.cgToRear, a = a0 - shift.dx, r = r0 + shift.dx, g = RAID_SIM.gravity;

    const corners = [], rideAxles = [], wearAxles = [], stockSag = [], stockLoad = [];
    for (let k = 0; k < 2; k++) {
      const set = k === 0 ? b.front : b.rear, s = susp[k], muleAxle = k === 0 ? mule.front : mule.rear, muleAw = k === 0 ? muleWear.front : muleWear.rear;
      const m = unsprung[k];
      // ride height from the spring, measured up from full droop
      const cornerLoad = (runSprung * g * (k === 0 ? r : a)) / (a + r) / 2;
      const travel = kit.travel * s.travel;
      const sag = raidClamp(cornerLoad / set.springRate - set.preload, RAID_TUNE.minDroop, travel - RAID_TUNE.minBump);
      const load0 = (sprungMass * g * (k === 0 ? r0 : a0)) / (a0 + r0) / 2;
      stockLoad.push(load0);
      stockSag.push(raidClamp(load0 / set.springRate - set.preload, RAID_TUNE.minDroop, travel - RAID_TUNE.minBump));
      const bumpTravel = travel - sag;
      const droopTravel = Math.max(RAID_TUNE.minDroop, Math.min(sag, set.droopLimit));
      // tyre stiffness: a share from the casing, the rest from the air, which follows the pressure
      const air = set.tirePressure / kit.refPressure;
      const tireRate = muleAxle.tireRate * tires.stiffness * (RAID_TUNE.casingShare + (1 - RAID_TUNE.casingShare) * air);

      const md = muleAxle.damper, reb = raidClickScale(set.rebound);
      const dmp = Object.assign({}, md, {
        compLow: md.compLow * raidClickScale(set.compLow),
        compHigh: md.compHigh * raidClickScale(set.compHigh),
        rebLow: md.rebLow * reb,
        rebHigh: md.rebHigh * reb,
        heatCapacity: md.heatCapacity * damper.heat,
        coolStill: md.coolStill * damper.cool,
        coolPerSpeed: md.coolPerSpeed * damper.cool,
        aerationTemp: md.aerationTemp + damper.tempLimit,
        redLine: md.redLine + damper.tempLimit,
        warmFrom: md.warmFrom + damper.tempLimit
      });
      // spool valves: damping by position in the travel, and oil heat that matters less
      if (damper.spool) { dmp.position = Object.assign({}, damper.spool.position); dmp.oilSense = damper.spool.oilSense; }
      // bypass tubes: damping that firms up in steps towards each end
      if (damper.bypass) dmp.zones = damper.bypass;

      rideAxles.push(Object.assign({}, muleAxle, {
        unsprungMass: m,
        springRate: set.springRate,
        bumpTravel: bumpTravel,
        droopTravel: droopTravel,
        bumpStopLength: Math.min(set.bumpStop, bumpTravel - RAID_TUNE.bumpStopRoom),
        bumpStopRate: muleAxle.bumpStopRate * stops.rate,
        bumpStopProgression: stops.progression,
        // hydraulic stops damp the end of a hit (rubber and urethane don't)
        bumpStopDamping: muleAxle.bumpStopRate * RAID_BUMP_STOP.dampingTime * stops.damping,
        antiRollRate: muleAxle.antiRollRate * bars.rate * (1 + RAID_TUNE.antiRollStep * set.antiRoll),
        tireRate: tireRate,
        damper: dmp
      }));

      // The axle or CV joint runs straight at a fixed height above full droop, so its angle at ride height follows the sag.
      // That height doesn't grow with a longer-travel part: makers set the joint straight near ride height.
      const ma = muleAw.axle;
      wearAxles.push({
        mount: raidScaleFatigue(muleAw.mount, s.mount),
        bottoming: raidScaleFatigue(muleAw.bottoming, stops.strength),
        axle: Object.assign({}, ma, {
          fatigue: Object.assign({}, ma.fatigue),
          strength: ma.strength * axles.strength,
          armLength: ma.armLength * s.arm,
          straightAt: kit.straightFromDroop - sag,
          maxAngle: ma.maxAngle * s.maxAngle,
          // your engine: more torque lands a spinning wheel harder
          driveTorque: ma.driveTorque * engine.torque,
          spinMomentum: ma.spinMomentum * engine.torque
        }),
        tire: Object.assign({}, muleAw.tire, {
          bruiseFrom: muleAw.tire.bruiseFrom * tires.casing,
          pinchAt: muleAw.tire.pinchAt * tires.casing,
          bruise: Object.assign({}, muleAw.tire.bruise),
          studded: tires.studded
        })
      });
      corners.push({ travel: travel, sag: sag, bumpTravel: bumpTravel, droopTravel: droopTravel, tireLoad: cornerLoad + m * g, tireRate: tireRate, unsprungMass: m });
    }

    // a heavier or lighter body is harder or easier to pitch and roll, in step with its mass, plus what the load adds
    const inertia = sprungMass / mule.sprungMass;
    const ride = Object.assign({}, mule, {
      sprungMass: runSprung,
      pitchInertia: mule.pitchInertia * inertia + shift.dPitch,
      rollInertia: mule.rollInertia * inertia + shift.dRoll,
      cgToFront: a,
      cgToRear: r,
      front: rideAxles[0],
      rear: rideAxles[1]
    });
    if (shift.dy !== 0) ride.cgLeft = shift.dy;
    const wear = {
      front: wearAxles[0],
      rear: wearAxles[1],
      frame: { front: raidScaleFatigue(muleWear.frame.front, frame.strength), centre: raidScaleFatigue(muleWear.frame.centre, frame.strength), rear: raidScaleFatigue(muleWear.frame.rear, frame.strength) }
    };
    const runMass = mass + shift.dMass;
    return {
      build: b, ride: ride, wear: wear, mass: mass, runMass: runMass, load: load,
      balance: raidBalanceOf(ride, corners, stockSag, stockLoad, runMass, sprungMass + 2 * unsprung[0] + 2 * unsprung[1]),
      cost: cost, power: engine.power, front: corners[0], rear: corners[1]
    };
  }
  /* How the load sits: { front, left (shares of the running weight on the front and left wheels), stockFront (the same truck
     with the stock load), pitch, roll (how the load tips the body against the stock load, rad: + nose up, + left side up),
     corners (front left, front right, rear left, rear right: { tireLoad (N), bumpTravel (m, after the lean) }) }. The left
     and right split follows the ride model's own sums (raidRideParams). */
  function raidBalanceOf(ride, corners, stockSag, stockLoad, runMass, mass) {
    const g = RAID_SIM.gravity, w = ride.track / 2, y = ride.cgLeft != null ? ride.cgLeft : 0;
    const out = [], heights = [];
    let rolls = 0, front = 0, left = 0, stockFront = 0;
    for (let k = 0; k < 2; k++) {
      const ax = k === 0 ? ride.front : ride.rear, c = corners[k];
      const springs = c.tireLoad - c.unsprungMass * g;
      // the axle's weight leans onto the low side; the springs and the anti-roll bar hold it
      const lean = (2 * springs * y) / w / 2;
      const twist = (2 * lean) / (ax.springRate + 2 * ax.antiRollRate);
      out.push({ tireLoad: c.tireLoad + lean, bumpTravel: raidLeanTravel(c.bumpTravel - twist / 2) }, { tireLoad: c.tireLoad - lean, bumpTravel: raidLeanTravel(c.bumpTravel + twist / 2) });
      rolls += -(twist + (2 * lean) / ax.tireRate) / ride.track;
      // each end's height against the stock load: the springs' sag, and the tyres squashing
      heights.push(-(c.sag - stockSag[k]) - (springs - stockLoad[k]) / ax.tireRate);
      front += k === 0 ? 2 * c.tireLoad : 0;
      left += c.tireLoad + lean;
      stockFront += k === 0 ? 2 * (stockLoad[k] + c.unsprungMass * g) : 0;
    }
    return { front: front / (runMass * g), left: left / (runMass * g), stockFront: stockFront / (mass * g), pitch: (heights[0] - heights[1]) / (ride.cgToFront + ride.cgToRear), roll: rolls / 2, corners: out };
  }
  /* bump travel never drops below the ride model's floor */
  function raidLeanTravel(v) { return Math.max(RAID_LEAN.minTravel, v); }
  /* Everything that keeps a build out of a raid, as a list (empty = it may race): { kind: "tooHeavy" or "tooLight", by, limit }
     (kg) and { kind: "overBudget", by, budget }. rules: { budget }. */
  function raidCheckBuild(b, engine, rules) {
    const out = [], cls = RAID_CLASSES.find(c => c.id === b.cls);
    if (!cls) throw new RangeError("Unknown class " + b.cls);
    const mc = raidMassAndCost(b, engine);
    if (mc.mass > cls.maxMass) out.push({ kind: "tooHeavy", by: mc.mass - cls.maxMass, limit: cls.maxMass });
    if (mc.mass < cls.minMass) out.push({ kind: "tooLight", by: cls.minMass - mc.mass, limit: cls.minMass });
    if (mc.cost > 0 && mc.cost > rules.budget) out.push({ kind: "overBudget", by: mc.cost - rules.budget, budget: rules.budget });
    return out;
  }
