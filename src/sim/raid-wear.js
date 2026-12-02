  /* =====================================================================
     RALLY RAID, WEAR AND BREAKS: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9: src/sim/wear.ts,
     src/sim/trace.ts, src/sim/poses.ts), number for number; the tables are in sim/raid.js (RAID_MULE_WEAR, RAID_WEAR,
     RAID_FAILURES). Runs alongside the ride model (sim/raid-run.js) one step at a time, reading what each corner felt
     (raidEmptyForces) and adding up damage. Six ways to break, each from its own cause:
       fade       oil over its red line for RAID_WEAR.fadeHold seconds; the heat comes from the ride physics, never a dice roll
       bottoming  fatigue from metal-to-metal hits at the end of the wheel's travel, or one hit harder than the shock can take
       mount      fatigue from the strut load swinging up and down, hit after hit, or one load bigger than the mount
       axle       the joint's torque against its strength, which drops as the joint works at an angle. A wheel that spins up in
                  the air and lands slams the most torque through it, as much as the tyre can grip (less on ice and snow).
                  Past its biggest angle the joint binds and snaps.
       tire       squashed onto the rim over a sharp edge cuts it at once; smaller folds over sharp edges bruise the casing
       frame      fatigue in three zones (front, centre twist, rear)
     The whole state is plain numbers, so a run can be saved and carried on. Also here: the break trace (the last few seconds
     of every channel, so the report can show what led up to a break) and the pose log (for the 3D view; it only reads the
     sim and never changes a result).
     ===================================================================== */

  /* ---------- fatigue ---------- */
  /* one part's running fatigue count: damage 0 = new, 1 = broken; the load at the last turn (a peak or a valley); the furthest
     the load has gone since; dir +1 rising, -1 falling, 0 before the first move; fresh until the first load arrives */
  function raidFatigue() { return { damage: 0, lastTurn: 0, extreme: 0, dir: 0, fresh: true }; }
  /* Feed one load into a fatigue count. Each completed swing (low to high, or high to low) is half a cycle and adds
     0.5 × (range ÷ ultimate)^exponent, if the range is above the endurance limit. A load beyond ultimate breaks the part at once.
     Damage is capped at 1. */
  function raidFeedFatigue(f, spec, load) {
    if (f.fresh) { f.fresh = false; f.lastTurn = load; f.extreme = load; }
    if ((load < 0 ? -load : load) >= spec.ultimate) f.damage = 1;
    if (f.dir === 0) {
      // before the first real move, wait for the load to leave the gate either way
      if (load - f.lastTurn > spec.gate) f.dir = 1;
      else if (f.lastTurn - load > spec.gate) f.dir = -1;
      f.extreme = load;
    } else if ((load - f.extreme) * f.dir > 0) {
      // still going the same way: a new extreme
      f.extreme = load;
    } else if ((f.extreme - load) * f.dir > spec.gate) {
      // the load has turned back by more than the gate: the swing to the extreme is complete
      raidHalfCycle(f, spec, f.extreme - f.lastTurn);
      f.lastTurn = f.extreme;
      f.extreme = load;
      f.dir = -f.dir;
    }
  }
  function raidHalfCycle(f, spec, swing) {
    const range = swing < 0 ? -swing : swing;
    if (range < spec.endurance) return;
    const r = range / spec.ultimate;
    // r^exponent by repeated multiplying (exponents are whole numbers in the tables; Math.pow may differ between phones)
    let d = 0.5;
    for (let k = 0; k < spec.exponent; k++) d *= r;
    f.damage += d;
    if (f.damage > 1) f.damage = 1;
  }

  /* ---------- the wear state ----------
     A break: { kind (RAID_FAILURE_KINDS), corner (0 front left … 3 rear right, or -1 for the frame), zone (the frame zone, or
     null), t (s into the run), distance (m into the run), speed (m/s), value (the number that crossed the line: oil
     temperature K, force N, angle rad, squash m or damage 0 to 1), limit (the line, same units), fatigue (true if it broke from
     damage built up over time rather than one hit), estimated (true if a long stage worked it out from its samples rather than
     driving the moment it broke: no trace) }.
     The wear state: a fatigue count per corner for bottoming, mount, axle and tyre, one per frame zone (RAID_FRAME_ZONES
     order), how far each wheel has spun up past road speed (0 to 1), seconds each damper has been over its red line, t and
     distance since the start of the run, and the first thing that broke (or null). */
  function raidWearState() {
    const four = () => [raidFatigue(), raidFatigue(), raidFatigue(), raidFatigue()];
    return { bottoming: four(), mount: four(), axle: four(), tire: four(), frame: RAID_FRAME_ZONES.map(() => raidFatigue()), spin: [0, 0, 0, 0], overRed: [0, 0, 0, 0], t: 0, distance: 0, broken: null };
  }
  /* fixed numbers for one truck's wear, worked out once: the wear setup (a RAID_MULE_WEAR entry), per corner the axle's wear and
     damper, each tyre's footprint, and half the track (m, for the frame's twist) */
  function raidWearParams(setup, ride) {
    return { setup: setup, axle: [setup.front, setup.front, setup.rear, setup.rear], damper: ride.damper, footprint: ride.axle.map(a => a.footprint), halfTrack: ride.setup.track / 2 };
  }
  /* what the wear model worked out on the last step, for the traces: per corner the joint angle (rad), the torque through the
     axle or CV (N·m), the share of the joint's strength in use (1 = snaps), the ground's steepness under the tyre; and the front
     and rear strut loads added together (N) and the twist between them (N·m) */
  function raidReadings() {
    return { jointAngle: [0, 0, 0, 0], jointTorque: [0, 0, 0, 0], strengthUse: [0, 0, 0, 0], edge: [0, 0, 0, 0], frameFront: 0, frameRear: 0, frameTwist: 0 };
  }
  /* the steepest rise or drop under a tyre's footprint (rise per metre) */
  function raidEdgeUnder(profile, corner, x, footprint) {
    const track = corner % 2 === 0 ? profile.left : profile.right, half = footprint / 2;
    const back = raidHeightAt(track, profile.step, x - half), mid = raidHeightAt(track, profile.step, x), front = raidHeightAt(track, profile.step, x + half);
    const a = (mid - back) / half, b = (front - mid) / half;
    const aa = a < 0 ? -a : a, bb = b < 0 ? -b : b;
    return aa > bb ? aa : bb;
  }
  /* Add one step of wear, after raidStep has filled in `f` (raidEmptyForces). Returns the break if something let go on this
     step (also kept in w.broken). Once broken, nothing more is added. */
  function raidStepWear(w, wp, s, ride, f, profile, speed, readings) {
    if (w.broken) return null;
    const DT = RAID_DT;
    w.t += DT;
    w.distance += speed * DT;
    let found = null;
    // how hard a tyre can grip this ground: on ice a landing on a spinning wheel just spins, so the axle feels less
    const ground = RAID_GROUND[profile.ground];
    const brk = (kind, corner, zone, value, limit, fatigue) => {
      if (!found) found = { kind: kind, corner: corner, zone: zone, t: w.t, distance: w.distance, speed: speed, value: value, limit: limit, fatigue: fatigue, estimated: false };
    };
    for (let i = 0; i < RAID_CORNERS; i++) {
      const aw = wp.axle[i], dm = wp.damper[i];
      // damper fade: over the red line for long enough
      const temp = s.oilTemp[i];
      if (temp > dm.redLine) {
        w.overRed[i] = w.overRed[i] + DT;
        if (w.overRed[i] >= RAID_WEAR.fadeHold) brk("fade", i, null, temp, dm.redLine, false);
      } else w.overRed[i] = 0;
      // bottoming: every metal-to-metal hit knocks the shock; one too hard breaks it
      const hard = f.hardStop[i], bottom = w.bottoming[i];
      raidFeedFatigue(bottom, aw.bottoming, hard);
      if (bottom.damage >= 1) brk("bottoming", i, null, hard, aw.bottoming.ultimate, hard < aw.bottoming.ultimate);
      // mounts: fatigue from the strut load
      const strut = f.strut[i], mount = w.mount[i];
      raidFeedFatigue(mount, aw.mount, strut);
      if (mount.damage >= 1) brk("mount", i, null, strut, aw.mount.ultimate, strut < aw.mount.ultimate);
      // axle or CV: torque against strength at this angle. The joint runs straight at straightAt; droop bends it more than bump.
      const ax = aw.axle, comp = f.compression[i];
      const angleRaw = raidAtan((comp - ax.straightAt) / ax.armLength), angle = angleRaw < 0 ? -angleRaw : angleRaw;
      const tire = f.tire[i];
      let spin = w.spin[i], torque;
      if (tire <= 0) {
        // in the air on the throttle: the wheel spins up
        spin += ((1 - spin) * DT) / ax.spinUpTime;
        torque = ax.driveTorque * (1 - spin);
      } else {
        const grip = (aw.tire.studded ? ground.studGrip : ground.grip) * (profile.grip != null ? profile.grip : 1) * tire * ax.wheelRadius;
        if (spin > 0) {
          // Landing on a spinning wheel: the tyre grabs, and the faster the wheel was spinning, the more of the grip goes
          // through the joint (a slipping tyre grips harder the more it slips), until the spin stops.
          const slam = ax.driveTorque + (grip - ax.driveTorque) * spin;
          torque = slam > ax.driveTorque ? slam : ax.driveTorque;
          spin -= (grip * DT) / ax.spinMomentum;
          if (spin < 0) spin = 0;
        } else torque = grip < ax.driveTorque ? grip : ax.driveTorque;
      }
      w.spin[i] = spin;
      const a = angle / ax.maxAngle;
      const strength = ax.strength * (1 - ax.angleLoss * (a > 1 ? 1 : a * a));
      const use = torque / strength, axle = w.axle[i];
      raidFeedFatigue(axle, ax.fatigue, use);
      if (angle > ax.maxAngle) brk("axle", i, null, angle, ax.maxAngle, false);
      else if (axle.damage >= 1) brk("axle", i, null, use, 1, use < 1);
      // tyre: sharp edges only
      const tw = aw.tire;
      const edge = raidEdgeUnder(profile, i, s.x + ride.cornerX[i], wp.footprint[i]);
      const squash = f.tireSquash[i], sharp = edge > tw.sharpEdge;
      const fold = sharp && squash > tw.bruiseFrom ? squash - tw.bruiseFrom : 0;
      const bruise = w.tire[i];
      raidFeedFatigue(bruise, tw.bruise, fold);
      if (sharp && squash >= tw.pinchAt) brk("tire", i, null, squash, tw.pinchAt, false);
      else if (bruise.damage >= 1) brk("tire", i, null, bruise.damage, 1, true);
      if (readings) { readings.jointAngle[i] = angle; readings.jointTorque[i] = torque; readings.strengthUse[i] = use; readings.edge[i] = edge; }
    }
    // frame: front and rear crossmembers, and the twist between the axles
    const s0 = f.strut[0], s1 = f.strut[1], s2 = f.strut[2], s3 = f.strut[3];
    const front = s0 + s1, rear = s2 + s3;
    // each axle tries to roll the body its own way; the frame carries half the difference as twist
    const twist = (((s0 - s1) - (s2 - s3)) * wp.halfTrack) / 2;
    const loads = [front, twist, rear];
    for (let z = 0; z < RAID_FRAME_ZONES.length; z++) {
      const zone = RAID_FRAME_ZONES[z], spec = wp.setup.frame[zone], fat = w.frame[z], load = loads[z];
      raidFeedFatigue(fat, spec, load);
      const size = load < 0 ? -load : load;
      if (fat.damage >= 1) brk("frame", -1, zone, size, spec.ultimate, size < spec.ultimate);
    }
    if (readings) { readings.frameFront = front; readings.frameRear = rear; readings.frameTwist = twist; }
    if (found) w.broken = found;
    return found;
  }
  /* each part's damage, 0 to 1: per corner, or per frame zone (front, centre, rear) */
  function raidDamageOf(w) {
    const d = l => l.map(f => f.damage);
    return { bottoming: d(w.bottoming), mount: d(w.mount), axle: d(w.axle), tire: d(w.tire), frame: d(w.frame) };
  }
  /* the most worn part's damage, 0 to 1, for a quick look */
  function raidWorstDamage(w) {
    let m = 0;
    for (const list of [w.bottoming, w.mount, w.axle, w.tire, w.frame]) for (const f of list) if (f.damage > m) m = f.damage;
    return m;
  }
  /* everything a ride-plus-wear run carries between sections: the wear, its numbers, scratch space, and the rolling trace (or
     null to skip it) */
  function raidWearRun(setup, ride, trace) {
    return { w: raidWearState(), wp: raidWearParams(setup, ride), forces: raidEmptyForces(), readings: raidReadings(), rec: trace ? raidRecorder() : null };
  }
  /* Drive one section at `speed` with wear, from the rear axle on its start to the front axle on its end, or until something
     breaks. Adds to `stats` (a fresh one if not given). With a pose log, it also jots down the truck's pose for the 3D. */
  function raidDriveWithWear(s, p, run, profile, speed, stats, poses) {
    if (!stats) stats = raidEmptyStats();
    raidEnter(s, p, profile);
    const usable = profile.length - p.setup.cgToFront - p.setup.cgToRear;
    const steps = speed > 0 ? Math.max(0, Math.floor(usable / (speed * RAID_DT))) : 0;
    const w = run.w, wp = run.wp, forces = run.forces, readings = run.readings, rec = run.rec;
    for (let n = 0; n < steps && !w.broken; n++) {
      raidStep(s, p, profile, speed, stats, forces);
      raidStepWear(w, wp, s, p, forces, profile, speed, readings);
      if (rec) {
        raidRecord(rec, s.oilTemp, forces, readings, w);
        if (w.broken && rec.tick !== 0) raidRecord(rec, s.oilTemp, forces, readings, w, true);
      }
      if (poses) raidNotePose(poses, s, 0, w.distance, speed, 0, w.broken !== null);
    }
    return stats;
  }

  /* ---------- the break trace (trace.ts) ----------
     A rolling record of the last RAID_WEAR.traceSeconds of every channel at RAID_WEAR.traceRate samples a second, overwriting
     the oldest, so it costs the same however long the run. On a break, raidBreakTrace cuts out the channels that failure's trace
     needs (RAID_FAILURES[kind]), oldest first. */
  function raidRecorder() {
    const size = Math.round(RAID_WEAR.traceRate * RAID_WEAR.traceSeconds), corner = {}, frame = {};
    for (const ch of RAID_CORNER_CHANNELS) corner[ch] = [0, 1, 2, 3].map(() => new Float64Array(size));
    for (const ch of RAID_FRAME_CHANNELS) frame[ch] = new Float64Array(size);
    return { size: size, every: Math.max(1, Math.round(RAID_SIM.stepsPerSecond / RAID_WEAR.traceRate)), tick: 0, head: 0, count: 0, t: new Float64Array(size), distance: new Float64Array(size), corner: corner, frame: frame };
  }
  /* Note this step, if a sample is due (or always, with `now`). The lap runs force one last sample on the step something
     breaks, so the trace ends on the moment it let go, not up to a hundredth of a second before. */
  function raidRecord(rec, oilTemp, f, r, w, now) {
    if (++rec.tick < rec.every && !now) return;
    rec.tick = 0;
    const k = rec.head, c = rec.corner;
    rec.t[k] = w.t;
    rec.distance[k] = w.distance;
    for (let i = 0; i < 4; i++) {
      c.oilTemp[i][k] = oilTemp[i];
      c.travel[i][k] = f.compression[i];
      c.load[i][k] = f.strut[i];
      c.hardStop[i][k] = f.hardStop[i];
      c.tireSquash[i][k] = f.tireSquash[i];
      c.edge[i][k] = r.edge[i];
      c.jointAngle[i][k] = r.jointAngle[i];
      c.jointTorque[i][k] = r.jointTorque[i];
      c.strengthUse[i][k] = r.strengthUse[i];
      c.mountDamage[i][k] = w.mount[i].damage;
      c.axleDamage[i][k] = w.axle[i].damage;
      c.tireDamage[i][k] = w.tire[i].damage;
    }
    rec.frame.frameFront[k] = r.frameFront;
    rec.frame.frameTwist[k] = r.frameTwist;
    rec.frame.frameRear[k] = r.frameRear;
    rec.frame.frameDamageFront[k] = w.frame[0].damage;
    rec.frame.frameDamageCentre[k] = w.frame[1].damage;
    rec.frame.frameDamageRear[k] = w.frame[2].damage;
    rec.head = (k + 1) % rec.size;
    if (rec.count < rec.size) rec.count++;
  }
  function raidUnroll(rec, ring) {
    const out = [], start = rec.count < rec.size ? 0 : rec.head;
    for (let n = 0; n < rec.count; n++) out.push(ring[(start + n) % rec.size]);
    return out;
  }
  /* the trace the report shows for one break: { t, distance, channels } with the last few seconds of its channels, oldest first
     (that corner's channels for a corner break, the frame's for a frame crack) */
  function raidBreakTrace(rec, ev) {
    const info = RAID_FAILURES[ev.kind], channels = {};
    if (ev.corner >= 0) for (const ch of info.corner) channels[ch] = raidUnroll(rec, rec.corner[ch][ev.corner]);
    for (const ch of info.frame) channels[ch] = raidUnroll(rec, rec.frame[ch]);
    return { t: raidUnroll(rec, rec.t), distance: raidUnroll(rec, rec.distance), channels: channels };
  }

  /* ---------- the pose log (poses.ts) ----------
     The rigs run the sim much faster than real time, so the 3D view can't show each step as it happens. The sim jots down the
     truck's pose (body bounce, pitch and roll, each wheel's height) RAID_POSES_PER_SECOND times a simulated second into a small
     ring that keeps the last few seconds; the view plays clips out of it at true speed, and replays a break in slow motion.
     Writing the log only reads the sim; it never changes a result. */
  const RAID_POSES_PER_SECOND = 50;
  function raidPoseLog(seconds) {
    const size = Math.max(2, Math.ceil(seconds * RAID_POSES_PER_SECOND)), F = () => new Float64Array(size);
    return { every: Math.max(1, Math.round(RAID_SIM.stepsPerSecond / RAID_POSES_PER_SECOND)), tick: 0, size: size, count: 0, t: F(), distance: F(), piece: new Int32Array(size), x: F(), speed: F(), ground: F(), z: F(), pitch: F(), roll: F(), wheelZ: new Float64Array(size * 4) };
  }
  /* write the truck's pose now (ground: the ground under all four wheels when it isn't a road, e.g. a shaker's posts, m) */
  function raidLogPose(log, s, piece, distance, speed, ground) {
    const k = log.count % log.size;
    log.t[k] = s.t; log.distance[k] = distance; log.piece[k] = piece; log.x[k] = s.x; log.speed[k] = speed; log.ground[k] = ground || 0;
    log.z[k] = s.z; log.pitch[k] = s.pitch; log.roll[k] = s.roll;
    for (let i = 0; i < 4; i++) log.wheelZ[k * 4 + i] = s.wheelZ[i];
    log.count++;
  }
  /* count one sim step, and write the pose if one is due (or `now` is true, e.g. the step that broke) */
  function raidNotePose(log, s, piece, distance, speed, ground, now) {
    log.tick++;
    if (now || log.tick % log.every === 0) raidLogPose(log, s, piece, distance, speed, ground);
  }
  function raidPosesHeld(log) { return Math.min(log.count, log.size); }
  /* the n-th pose counting back from the newest (0 = newest): { t, distance, piece, x, speed, ground, z, pitch, roll, wheelZ[4] } */
  function raidPoseAgo(log, n) {
    const k = (((log.count - 1 - n) % log.size) + log.size) % log.size;
    return { t: log.t[k], distance: log.distance[k], piece: log.piece[k], x: log.x[k], speed: log.speed[k], ground: log.ground[k], z: log.z[k], pitch: log.pitch[k], roll: log.roll[k], wheelZ: [log.wheelZ[k * 4], log.wheelZ[k * 4 + 1], log.wheelZ[k * 4 + 2], log.wheelZ[k * 4 + 3]] };
  }
  /* the last `seconds` of poses, oldest first (fewer if the log hasn't got that many yet) */
  function raidLastPoses(log, seconds) {
    const n = Math.min(raidPosesHeld(log), Math.ceil(seconds * RAID_POSES_PER_SECOND) + 1), out = [];
    for (let i = n - 1; i >= 0; i--) out.push(raidPoseAgo(log, i));
    return out;
  }
  /* every pose newer than `after` (s into the run), oldest first: what's come in since a live view last looked */
  function raidPosesSince(log, after) {
    const out = [], held = raidPosesHeld(log);
    for (let i = 0; i < held; i++) { const p = raidPoseAgo(log, i); if (p.t <= after) break; out.push(p); }
    return out.reverse();
  }
