  /* =====================================================================
     RALLY RAID (Jackpine 500 at the Jackpine test track; name picked by Kelbo, 2 December 2026): the tables the page reads.
     A raid truck around your engine: its suspension is set up on a chassis sheet, broken on the washboard
     ladder, then sent on a multi-day raid where damage carries from stage to stage. The ride model is
     translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9: src/data/ride.ts, src/data/ground.ts, LEAN from
     src/data/load.ts, RUT_SHAPE from src/data/night.ts, tableMarks from src/data/rigs.ts), number for number,
     so tools/raid-parity.js can prove the two agree. The ride itself (the maths helpers, the seeded random
     numbers, the road builder and the 500-step-a-second ride model) is in sim/raid-run.js, in sim-late.js.
     Further down: the wear and break tables (from src/data/wear.ts and src/data/failures.ts, its text left for
     later) and the test rigs (src/data/rigs.ts, FEEL from src/data/sound.ts); their code is sim/raid-wear.js
     and sim/raid-laps.js, also in sim-late.js.
     SI units throughout: kg, m, s, N, W, J and kelvin. Convert only for display.
     Bump Stop says "tire"; PEW's game text says "tyre". These are its table and field names, kept as they
     are so the two can be read side by side.
     ===================================================================== */
  /* Fixed numbers for the whole ride sim. */
  const RAID_SIM = {
    stepsPerSecond: 500,                  // the ride model's fixed time step: 500 steps a second
    gravity: 9.81,                        // m/s²
    profileStep: 0.025,                   // distance between road profile samples (m)
    profileTaper: 6,                      // the ground fades in and out over this at each end of a section, so sections join smoothly (m)
    zeroCelsius: 273.15                   // 0 °C in kelvin
  };
  /* How damper oil thins out as it heats up. Damping scales by exp(-viscositySlope × (T − referenceTemp)): 1 at 40 °C, more than
     1 when cold (stiff), less than 1 when hot (fade). Above a damper's aerationTemp the oil foams and damping falls off further,
     down to aerationFloor of what it was. Below freezing each kelvin under coldFrom adds coldSlope more, so a damper on a −30 °C
     morning damps about 2.6 times as hard as set until its own work warms the oil. */
  const RAID_DAMPER_OIL = {
    referenceTemp: 313.15,                // K: damping is exactly as set at 40 °C
    viscositySlope: 0.0065,               // per kelvin
    coldFrom: 273.15,                     // K: below 0 °C the oil thickens faster
    coldSlope: 0.017,                     // per kelvin below coldFrom, on top of viscositySlope
    maxMultiplier: 3.2,                   // never stiffer than this when stone cold
    minMultiplier: 0.2,                   // never softer than this, however hot
    aerationSpan: 40,                     // K above the aeration temperature where the foaming is complete
    aerationFloor: 0.55                   // share of damping left once the oil is fully foamed
  };
  /* Hydraulic bump stops are little dampers: they turn the last of a big hit into heat, so the truck lands and stays down.
     dampingTime: the stop's damping is the class's plain bump stop first-touch stiffness times this (light 4x4: 6,000 N·s/m).
     engage: the piston takes this much squash to reach full damping (m). The stop has its own oil, apart from the damper's. */
  const RAID_BUMP_STOP = { dampingTime: 0.024, engage: 0.01 };
  /* A load off to one side leans the truck: the low side loses bump travel, never below this (m). */
  const RAID_LEAN = { minTravel: 0.005 };
  /* An unseen rut (at night, or in a dust storm): a dip in the road the driver didn't see in time, hit at full speed.
     depth and length are [min, max] (m); edge: 1 is a smooth bowl, more is a flatter bottom and steeper edges;
     bothTracks: the chance it crosses both wheel tracks (otherwise one, either side). */
  const RAID_RUT = { depth: [0.1, 0.22], length: [1.5, 3.2], edge: 1.8, bothTracks: 0.4 };

  /* The test mules, one per class: a plain truck with sensible springs and dampers. The chassis parts (a later PR) are
     multipliers on these numbers. Total mass = sprung + 4 × unsprung.
     A corner (front / rear, the same for both sides):
       unsprungMass     wheel, tyre, hub, brake and half the arms or axle (kg)
       springRate       the spring's stiffness measured at the wheel (N/m)
       bumpTravel       wheel travel up from ride height to the hard limit (m); the bump stop takes the last bumpStopLength of it
       droopTravel      wheel travel down from ride height to the limit strap (m)
       bumpStopRate     bump stop stiffness at first touch (N/m); bumpStopProgression: how many times stiffer fully squashed
       bumpStopDamping  hydraulic stops only (N·s/m, compression only); missing or 0 = a plain springy stop
       hardStopRate     the metal-to-metal hard limit: bottoming out (N/m)
       limitStrapRate   the limit strap at full droop (N/m)
       antiRollRate     the anti-roll bar, N per metre of difference between left and right travel
       tireRate         tyre vertical stiffness (N/m); tireDamping: tyre vertical damping (N·s/m)
       footprint        length of the tyre's contact patch (m): it swallows bumps shorter than this
     A damper resists speed, not distance, and all of its work turns into heat in its oil:
       compLow / compHigh   compression damping below / above the knee (N·s/m; above is the blow-off for sharp hits)
       rebLow / rebHigh     rebound damping below / above the knee (N·s/m)
       knee                 shaft speed where low-speed damping hands over to high-speed (m/s)
       heatCapacity         heat the oil and damper body soak up per kelvin (J/K): bigger is slower to cook
       coolStill            heat shed per kelvin above the air when parked (W/K); coolPerSpeed: extra per m/s of air flowing past
       aerationTemp         the oil starts to foam above this (K); redLine and warmFrom colour the traces (K)
       position (spool valves only) { mid, zone, end }: damping by where the wheel is in its travel, firming near each end
       zones (bypass dampers only) { mid, steps: [{ from, scale }], port }: damping that steps up as each tube closes
       oilSense             how much the oil's temperature changes the damping, as a share of a normal damper's (missing = 1)
     The truck: sprungMass (kg), pitchInertia and rollInertia (kg·m²), cgToFront and cgToRear (m, centre of mass to each
     axle), track (m, left to right wheel), cgLeft (m left of the centre line; missing = 0). */
  const RAID_MULES = (function () {
    const C = RAID_SIM.zeroCelsius;
    const dmp = (cl, ch, rl, rh, knee, cap, still, per, aer, red, warm) => ({ compLow: cl, compHigh: ch, rebLow: rl, rebHigh: rh, knee: knee, heatCapacity: cap, coolStill: still, coolPerSpeed: per, aerationTemp: C + aer, redLine: C + red, warmFrom: C + warm });
    const axle = (o, damper) => Object.assign(o, { damper: damper });
    return {
      // About 1,950 kg: nimble and fragile, with medium dampers.
      light4x4: {
        sprungMass: 1650, pitchInertia: 2500, rollInertia: 600, cgToFront: 1.3, cgToRear: 1.5, track: 1.65,
        front: axle({ unsprungMass: 75, springRate: 32000, bumpTravel: 0.17, droopTravel: 0.13, bumpStopLength: 0.06, bumpStopRate: 250000, bumpStopProgression: 8, hardStopRate: 5e6, limitStrapRate: 1e6, antiRollRate: 15000, tireRate: 280000, tireDamping: 300, footprint: 0.25 },
          dmp(2600, 900, 4200, 1500, 0.15, 2400, 3, 0.25, 150, 130, 90)),
        rear: axle({ unsprungMass: 75, springRate: 30000, bumpTravel: 0.17, droopTravel: 0.13, bumpStopLength: 0.06, bumpStopRate: 250000, bumpStopProgression: 8, hardStopRate: 5e6, limitStrapRate: 1e6, antiRollRate: 8000, tireRate: 280000, tireDamping: 300, footprint: 0.25 },
          dmp(2400, 850, 4000, 1400, 0.15, 2400, 3, 0.25, 150, 130, 90))
      },
      // About 9,200 kg: big oil volume, slow to heat-soak, heavy axles.
      heavy: {
        sprungMass: 7600, pitchInertia: 30000, rollInertia: 6000, cgToFront: 2.1, cgToRear: 1.9, track: 2.1,
        front: axle({ unsprungMass: 400, springRate: 130000, bumpTravel: 0.16, droopTravel: 0.12, bumpStopLength: 0.06, bumpStopRate: 1.2e6, bumpStopProgression: 8, hardStopRate: 4e7, limitStrapRate: 5e6, antiRollRate: 60000, tireRate: 1.4e6, tireDamping: 1500, footprint: 0.35 },
          dmp(11000, 4000, 18000, 6500, 0.12, 12000, 14, 0.9, 150, 130, 90)),
        rear: axle({ unsprungMass: 400, springRate: 140000, bumpTravel: 0.16, droopTravel: 0.12, bumpStopLength: 0.06, bumpStopRate: 1.2e6, bumpStopProgression: 8, hardStopRate: 4e7, limitStrapRate: 5e6, antiRollRate: 40000, tireRate: 1.4e6, tireDamping: 1500, footprint: 0.35 },
          dmp(11500, 4200, 19000, 6800, 0.12, 12000, 14, 0.9, 150, 130, 90))
      },
      // About 1,000 kg: huge travel, tiny dampers that cook fast.
      sxs: {
        sprungMass: 820, pitchInertia: 700, rollInertia: 200, cgToFront: 1.15, cgToRear: 1.2, track: 1.6,
        front: axle({ unsprungMass: 45, springRate: 13000, bumpTravel: 0.25, droopTravel: 0.2, bumpStopLength: 0.07, bumpStopRate: 120000, bumpStopProgression: 8, hardStopRate: 1.5e6, limitStrapRate: 5e5, antiRollRate: 5000, tireRate: 110000, tireDamping: 120, footprint: 0.2 },
          dmp(1300, 450, 2000, 700, 0.18, 700, 1.4, 0.1, 140, 125, 85)),
        rear: axle({ unsprungMass: 45, springRate: 12500, bumpTravel: 0.25, droopTravel: 0.2, bumpStopLength: 0.07, bumpStopRate: 120000, bumpStopProgression: 8, hardStopRate: 1.5e6, limitStrapRate: 5e5, antiRollRate: 2500, tireRate: 110000, tireDamping: 120, footprint: 0.2 },
          dmp(1250, 430, 1900, 680, 0.18, 700, 1.4, 0.1, 140, 125, 85))
      }
    };
  })();

  /* Ground recipes. Each says how to build a road from a seed: the same recipe and seed always make the same road (sim/raid-run.js,
     raidProfile). Heights and lengths in metres; [min, max] pairs are ranges the seed picks from.
       roughness, roughnessLength  the base layer of gentle random roughness: its typical height (m, RMS) and ripple length (m)
       trackLink                   how alike the left and right wheel tracks are (1 = the same bumps under both sides)
       sampleLength                how much a long stage drives in full detail per chunk (m): rare big features need a longer look
       grip, studGrip              the tyre's friction coefficient here, plain and studded (studs only bite on ice and snow)
     and the features on top: washboard (wavelength, amplitude = half crest to trough, wander and depthWobble with the stretches
     they happen over), whoops in sets (length, height, perSet, gap, stagger = how far the right track's whoop can sit off the
     left's), rocks (per100m, length, height, bothTracks = share across both tracks), jumps (spacing, runUp, height = lip, top =
     flat after the lip, drop = the far side: short is a flight) and frost heaves (per100m, length, height, crack = the step at
     the crack, crackAt = where it sits, stepUp = share whose edge faces the truck, oneTrack = share under one track only). */
  const RAID_GRAVEL = 0.8;                // tyre grip on gravel, rock and dirt; studs make no difference here
  const RAID_GROUND = {
    // A freshly graded logging road: the baseline.
    graded: { id: "graded", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, roughness: 0.015, roughnessLength: 3, trackLink: 0.6, sampleLength: 300 },
    washboard: { id: "washboard", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, sampleLength: 300, roughness: 0.02, roughnessLength: 2.5, trackLink: 0.6,
      washboard: { wavelength: [0.55, 1.1], amplitude: [0.01, 0.025], wander: 0.12, wanderLength: 40, depthWobble: 0.3, depthLength: 25 } },
    // Rough gravel: short, sharp-ish chop all over, nothing big enough to bottom on. Unlike washboard (which heats dampers most at
    // 20 to 40 km/h), chop works them harder the faster you go, so the washboard ladder uses it to find fade.
    rough: { id: "rough", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, roughness: 0.055, roughnessLength: 1.5, trackLink: 0.6, sampleLength: 300 },
    whoops: { id: "whoops", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, sampleLength: 600, roughness: 0.01, roughnessLength: 2, trackLink: 0.6,
      whoops: { length: [5, 10], height: [0.12, 0.3], perSet: [4, 10], gap: [20, 60], stagger: 0.2 } },
    rocks: { id: "rocks", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, sampleLength: 400, roughness: 0.012, roughnessLength: 1.5, trackLink: 0.4,
      rocks: { per100m: 10, length: [0.2, 0.7], height: [0.03, 0.16], bothTracks: 0.2 } },
    jumps: { id: "jumps", grip: RAID_GRAVEL, studGrip: RAID_GRAVEL, sampleLength: 1000, roughness: 0.008, roughnessLength: 2.5, trackLink: 0.6,
      jumps: { spacing: [120, 300], runUp: [7, 12], height: [0.5, 1.1], top: [2, 6], drop: [2.5, 5] } },
    // Winter ground. Cold oil comes from the air temperature, not the ground.
    // Frost heaves: a frozen forest road pushed up in lumps, with a crack edge. Icy on top, so studs help a little.
    iceHeaves: { id: "iceHeaves", grip: 0.3, studGrip: 0.36, sampleLength: 600, roughness: 0.005, roughnessLength: 3, trackLink: 0.7,
      heaves: { per100m: 3, length: [3, 9], height: [0.06, 0.22], crack: [0.03, 0.08], crackAt: 0.6, stepUp: 0.5, oneTrack: 0.4 } },
    // An ice road over a frozen lake: ploughed glass with the odd pressure ridge. Almost no grip on plain tyres; studs bite.
    ice: { id: "ice", grip: 0.12, studGrip: 0.18, sampleLength: 800, roughness: 0.004, roughnessLength: 4, trackLink: 0.8,
      heaves: { per100m: 1, length: [4, 10], height: [0.03, 0.08], crack: [0.01, 0.03], crackAt: 0.5, stepUp: 0.5, oneTrack: 0 } },
    // A packed-snow road through the forest: ploughed and rolled, with soft chatter and ruts.
    snow: { id: "snow", grip: 0.3, studGrip: 0.36, roughness: 0.022, roughnessLength: 2.2, trackLink: 0.5, sampleLength: 300 }
  };
  const RAID_GROUND_IDS = ["graded", "washboard", "rough", "whoops", "rocks", "jumps", "iceHeaves", "ice", "snow"];
  const RAID_WINTER_GROUND = ["iceHeaves", "ice", "snow"];   // driven in winter, where studs bite and the air is cold

  /* A built tabletop jump: an entry curve of length `entry` starting `at` m into the piece, a straight face at `slope` (rise over
     run) up to the lip at `height`, a flat `top`, and a straight `landing` back down. Where its lip, the end of its top and the foot
     of its landing are (m into the piece). */
  function raidTableMarks(j) {
    const lip = j.at + j.entry + (j.height - (j.slope * j.entry) / 2) / j.slope;
    return { lip: lip, topEnd: lip + j.top, landEnd: lip + j.top + j.landing };
  }

  /* ---------- wear and breaks: the tables (Bump Stop src/data/wear.ts, src/data/failures.ts) ----------
     Every part adds up damage from the loads it sees, and some can also break outright on one big hit. Damage runs from 0 (new)
     to 1 (broken). Fatigue (sim/raid-wear.js): each time a load swings from a low to a high and back, that swing wears the part a
     little. A swing as big as `ultimate` breaks it in one go; half that size takes 2^exponent swings; swings smaller than
     `endurance` do no harm at all; wiggles smaller than `gate` riding on a big swing don't count as a turn. That is how steel
     behaves: lots of small knocks are fine, a few big ones add up fast. */
  const RAID_FAILURE_KINDS = ["fade", "bottoming", "mount", "axle", "tire", "frame"];   // the six ways a truck can break
  const RAID_FRAME_ZONES = ["front", "centre", "rear"];                                // the frame's three zones for its damage map
  const RAID_WEAR = {
    fadeHold: 2,                          // a damper over its red line this long has faded (s)
    traceRate: 100,                       // trace samples a second kept for the break's trace
    traceSeconds: 3                       // seconds of trace kept before a break
  };
  /* The test mules' parts, one set per class, to match RAID_MULES (the chassis parts, a later PR, are multipliers on these).
     Set from what Bump Stop's balance bot measured: each part's breaking load sits above the biggest loads the mule sees in its
     first few laps. Per axle (front and rear the same):
       mount       fatigue on the strut load the shock and spring mounts carry (N)
       bottoming   fatigue on the metal-to-metal force each time the wheel hits the hard limit (N)
       axle        the axle shaft or CV: strength straight (N·m); fatigue on the share of strength in use; armLength from joint
                   to wheel (m, turns travel into angle); straightAt (m up from ride height: droop bends it the most); maxAngle
                   where it binds and snaps (rad); angleLoss (strength lost at maxAngle); driveTorque to keep moving on rough
                   ground (N·m); spinUpTime in the air on the throttle (s); spinMomentum a landing has to stop (N·m·s); wheelRadius (m)
       tire        the tyre: bruiseFrom (squash where the sidewall folds, m), pinchAt (the rim pinches it: on a sharp edge that
                   cuts it, m), sharpEdge (ground steeper than this is a sharp edge, rise per metre), bruise (fatigue on the
                   squash past bruiseFrom, sharp ground only), studded
     and the frame's three zones: front and rear carry the two corners' strut loads added together (N), the centre the twist
     between the axles (N·m), which is what cracks a soft frame. */
  const RAID_MULE_WEAR = (function () {
    const fat = (u, e, x, g) => ({ ultimate: u, endurance: e, exponent: x, gate: g });
    const axleFat = () => fat(1, 0.35, 8, 0.05);
    const mule = (a, frame) => ({ front: a, rear: JSON.parse(JSON.stringify(a)), frame: frame });
    return {
      light4x4: mule({
        mount: fat(420000, 70000, 6, 4000), bottoming: fat(160000, 40000, 4, 5000),
        axle: { strength: 9000, fatigue: axleFat(), armLength: 0.5, straightAt: 0.04, maxAngle: 0.45, angleLoss: 0.4, driveTorque: 300, spinUpTime: 0.25, spinMomentum: 120, wheelRadius: 0.4 },
        tire: { bruiseFrom: 0.055, pinchAt: 0.1, sharpEdge: 0.6, bruise: fat(0.055, 0.012, 6, 0.002), studded: false }
      }, { front: fat(680000, 110000, 6, 6000), rear: fat(680000, 110000, 6, 6000), centre: fat(220000, 38000, 6, 2000) }),
      heavy: mule({
        mount: fat(2300000, 350000, 6, 20000), bottoming: fat(1100000, 200000, 4, 30000),
        axle: { strength: 52000, fatigue: axleFat(), armLength: 0.9, straightAt: 0.04, maxAngle: 0.26, angleLoss: 0.4, driveTorque: 2000, spinUpTime: 0.35, spinMomentum: 900, wheelRadius: 0.6 },
        tire: { bruiseFrom: 0.09, pinchAt: 0.24, sharpEdge: 0.6, bruise: fat(0.08, 0.016, 6, 0.002), studded: false }
      }, { front: fat(3200000, 500000, 6, 30000), rear: fat(3200000, 500000, 6, 30000), centre: fat(1400000, 220000, 6, 15000) }),
      sxs: mule({
        mount: fat(80000, 13000, 6, 1500), bottoming: fat(18000, 3000, 4, 600),
        axle: { strength: 3500, fatigue: axleFat(), armLength: 0.45, straightAt: 0.05, maxAngle: 0.62, angleLoss: 0.4, driveTorque: 120, spinUpTime: 0.2, spinMomentum: 50, wheelRadius: 0.37 },
        tire: { bruiseFrom: 0.075, pinchAt: 0.125, sharpEdge: 0.6, bruise: fat(0.06, 0.014, 6, 0.002), studded: false }
      }, { front: fat(220000, 36000, 6, 2500), rear: fat(220000, 36000, 6, 2500), centre: fat(22000, 3600, 6, 300) })
    };
  })();
  /* Trace channels recorded for each corner and for the frame (sim/raid-wear.js keeps the last few seconds of each):
     oilTemp K, travel m (wheel travel from ride height, up positive), load N (strut), hardStop N (metal to metal while
     bottomed), tireSquash m, edge (steepness under the tyre, rise per metre), jointAngle rad, jointTorque N·m, strengthUse
     (share of the joint's strength in use, 1 = snaps), mountDamage / axleDamage / tireDamage 0 to 1; frameFront and frameRear
     N (crossmember loads), frameTwist N·m, frameDamageFront / Centre / Rear 0 to 1. */
  const RAID_CORNER_CHANNELS = ["oilTemp", "travel", "load", "hardStop", "tireSquash", "edge", "jointAngle", "jointTorque", "strengthUse", "mountDamage", "axleDamage", "tireDamage"];
  const RAID_FRAME_CHANNELS = ["frameFront", "frameTwist", "frameRear", "frameDamageFront", "frameDamageCentre", "frameDamageRear"];
  const RAID_WARM_SHARE = 0.8;            // the report's traces turn amber at this share of a limit, for channels with no warm line of their own
  /* Each failure: the channels its trace keeps (corner channels for the corner that broke, frame channels for the whole frame),
     and the settings the report jumps to, best first (the report shows the first three that make sense for this truck). The
     words the player reads come with the report screen. */
  const RAID_FAILURES = {
    fade: { kind: "fade", corner: ["oilTemp", "travel"], frame: [], fixes: ["damperSize", "compression", "lessRebound", "pace"] },
    bottoming: { kind: "bottoming", corner: ["travel", "load", "hardStop"], frame: [], fixes: ["springRate", "spoolValve", "bumpStops", "rideHeight"] },
    mount: { kind: "mount", corner: ["mountDamage", "load"], frame: [], fixes: ["mounts", "bumpStops"] },
    axle: { kind: "axle", corner: ["jointAngle", "jointTorque", "strengthUse", "travel"], frame: [], fixes: ["limitStraps", "axles"] },
    tire: { kind: "tire", corner: ["tireSquash", "edge", "tireDamage"], frame: [], fixes: ["tirePressure", "tireCasing", "beadlocks"] },
    frame: { kind: "frame", corner: [], frame: ["frameDamageFront", "frameDamageCentre", "frameDamageRear", "frameTwist"], fixes: ["frame", "gussets"] }
  };

  /* ---------- the rigs (Bump Stop src/data/rigs.ts) ----------
     Lap loops that get faster every lap until something breaks, heat and wear carried from lap to lap. Each lap drives the
     same road, at the lap's speed times each piece's `pace`. Speeds in m/s, lengths in metres.
       washboardLadder  the fade finder: a bit of washboard, then rough gravel, 5 km/h faster each lap. Mostly rough gravel on
                        purpose: washboard alone heats dampers most at 20 to 40 km/h and hardly at all above that, and whoops
                        made the light 4x4 and the heavy truck bottom out before their dampers faded.
       tortureLoop      the breaker: whoops, a rock garden, a graded bit and jumps
       jumpRig          the jump ramp: one tabletop a lap, every landing scored. Stock trucks land it best at about 50 to
                        55 km/h; from 60 they fly past the slope and bottom out.
     Each rig's road seed comes from its place in the shop's list, so new rigs go on the end. */
  const RAID_KMH = 1 / 3.6;
  const RAID_RIGS = {
    washboardLadder: { id: "washboardLadder", pieces: [{ ground: "washboard", length: 600, pace: 1 }, { ground: "rough", length: 1200, pace: 1 }], startSpeed: 40 * RAID_KMH, speedStep: 5 * RAID_KMH, maxLaps: 16 },
    tortureLoop: { id: "tortureLoop", pieces: [{ ground: "whoops", length: 400, pace: 0.9 }, { ground: "rocks", length: 250, pace: 0.6 }, { ground: "graded", length: 150, pace: 1 }, { ground: "jumps", length: 350, pace: 1 }], startSpeed: 30 * RAID_KMH, speedStep: 5 * RAID_KMH, maxLaps: 16 },
    jumpRig: { id: "jumpRig", pieces: [{ ground: "graded", length: 200, pace: 1, table: { at: 90, entry: 8, slope: 0.18, height: 1, top: 4, landing: 12 } }], startSpeed: 45 * RAID_KMH, speedStep: 5 * RAID_KMH, maxLaps: 6 }
  };
  const RAID_RIG_HISTORY_STEP = 20;       // the run's history for the live trace and the ghost: one sample every this many metres
  /* How the jump ramp scores a landing (0 to 100): each starts at 100 and loses points for what went wrong. Angles in degrees,
     g the body's hardest jolt (1 g = standing still).
       settle     how long after the wheels first touch the landing is watched (s)
       liftFrom   only flights that start this close to the lip, or past it, count as the jump (m before the lip)
       minAir     shorter flights are a wheel skipping, not the truck leaving the ground (s)
       levelWithin, perDegree   coming down within this of the ground's angle is level; points lost per degree past that
       bumpStop   points lost for each end that reached its bump stops; bottom per corner that bottomed out, up to bottomCap
       bounce     points lost for each bounce (all four wheels off again)
       gFrom, perG, gCap        the jolt: points lost per g past gFrom, up to gCap
       short, flat              landing short on the top, or past the slope on the flat
       clean, firm              the words: at least this many points; below firm it's hard */
  const RAID_LANDING = { settle: 1.2, liftFrom: 1, minAir: 0.06, levelWithin: 4, perDegree: 1.5, bumpStop: 4, bottom: 8, bottomCap: 3, bounce: 6, gFrom: 3, perG: 1.5, gCap: 15, short: 8, flat: 8, clean: 80, firm: 50 };
  /* How the lap runner spots hits for the sound (changes nothing in the run): a tyre hit counts when the tyre pushes strikeAt
     times its resting load, and the next once it has dropped back under strikeRearm. */
  const RAID_FEEL = { strikeAt: 2.5, strikeRearm: 1.3 };

  /* =====================================================================
     THE TRUCKS: three classes, their chassis parts, the settings a player tunes and the load (the tools and the fuel).
     Translated from Bump Stop (f1dacb9: src/data/classes.ts, src/data/parts.ts without its engine slot, src/data/kit.ts,
     src/data/load.ts, the winch weights from src/data/recovery.ts), number for number. Two changes for PEW:
     - No engine slot. The truck carries your own engine (sim/raid-build.js, raidEngineFit): its weight, its power and its
       torque take the place of Bump Stop's seven fixed engines. RAID_ENGINE_REF is the engine each class's test mule was
       tuned with, so an engine like it drives like the mule.
     - No years. Bump Stop's parts come out in the year the real ones did (1985 to 2025); here every part is there, and
       which ones a career can buy gets decided with the career step.
     Money is Bump Stop's (its "cr."), to be set against PEW's dollars with the career step too.
     Masses are kg for the whole truck (all four corners), listed per class: a part only comes in the classes it lists.
     The other part numbers multiply the class's test mule (RAID_MULES, RAID_MULE_WEAR), so 1 means "the same as the mule",
     and each class's stock build is all-1 parts with the mule's settings.
     ===================================================================== */
  const RAID_CLASSES = [
    { id: "light4x4", minMass: 1800, maxMass: 2200, name: "Light 4x4", info: "Nimble, fragile and cheap to fix." },
    { id: "heavy", minMass: 8500, maxMass: 10500, name: "Heavy truck", info: "Big and slow to heat-soak, but brutal on axles and ice." },
    { id: "sxs", minMass: 900, maxMass: 1150, name: "Side-by-side", info: "Huge wheel travel and tiny dampers that cook fast." }
  ];
  /* the part slots, in the order the setup screen shows them (Bump Stop's, less the engine) */
  const RAID_SLOTS = ["frame", "frontSusp", "rearSusp", "dampers", "bumpStops", "antiRoll", "axles", "wheels", "tires", "protection", "recovery"];
  /* The bypass dampers' tubes: each from is a share of the travel from ride height to full bump (or droop), each scale the
     damping from there on as a share of the setting (see zones in RAID_MULES' notes). */
  const RAID_BYPASS_TUBES = {
    external: { mid: 0.85, steps: [{ from: 0.45, scale: 1.2 }, { from: 0.66, scale: 1.55 }, { from: 0.85, scale: 2.1 }], port: 0.06 },
    internal: { mid: 0.9, steps: [{ from: 0.62, scale: 1.2 }, { from: 0.85, scale: 1.6 }], port: 0.06 }
  };
  /* Every chassis part. What the numbers mean, by slot:
       frame      strength: fatigue strength of all three frame zones
       frontSusp, rearSusp  travel: total wheel travel (the class's travel times this); unsprung: weight moving with the
                  wheel; arm: joint-to-wheel distance (longer bends the CV less); maxAngle: how far the joint bends before it
                  binds; mount: strength of the shock and spring mounts
       dampers    heat: oil and body that soak up heat; cool: outside area that sheds it; tempLimit: kelvin added to where the
                  oil foams, turns warm and goes over the limit; clicks: adjuster clicks each way (0 = none); spool: spool
                  valves (damping by position, oil heat matters less); bypass: tubes that firm up in steps near each end
       bumpStops  rate: stiffness at first touch; progression: how many times stiffer fully squashed; strength: what the shock
                  and cup take when it bottoms; damping: hydraulic damping while squashed (0 rubber, 1 hydraulic)
       antiRoll   rate; adjustable: has a stiffness setting
       axles      strength: torque it takes; unsprung
       wheels     unsprung; beadlock: clamps the tyre so it can run lower pressure
       tires      stiffness: the casing's own; casing: how far it squashes before the rim pinches it; unsprung; studded
       protection only weight for now (rock hits come with the raids)
       recovery   boards (none, steel, nylon), jack, winch (none, cable, rope): what gets a stuck truck out (with the raids) */
  const RAID_PARTS = [
    // Frame
    { slot: "frame", id: "ladder", name: "Ladder frame", info: "Two steel rails and crossmembers. Cheap, and it flexes.",
      mass: { light4x4: 180, heavy: 900 }, cost: { light4x4: 3000, heavy: 9000 }, strength: 1 },
    { slot: "frame", id: "boxedLadder", name: "Boxed ladder frame", info: "Rails boxed in with plate. Much harder to crack, but heavier.",
      mass: { light4x4: 230, heavy: 1150 }, cost: { light4x4: 6500, heavy: 18000 }, strength: 1.5 },
    { slot: "frame", id: "spaceframe", name: "Tube spaceframe", info: "Welded tubes. Light and strong, and dear.",
      mass: { light4x4: 150 }, cost: { light4x4: 16000 }, strength: 1.3 },
    { slot: "frame", id: "tubeFrame", name: "Tube frame", info: "The side-by-side\u2019s own frame of welded tubes.",
      mass: { sxs: 70 }, cost: { sxs: 2500 }, strength: 1 },
    { slot: "frame", id: "gussetedTube", name: "Gusseted tube frame", info: "Plates welded into the joints, where cracks start.",
      mass: { sxs: 85 }, cost: { sxs: 4500 }, strength: 1.5 },
    { slot: "frame", id: "chromolyTube", name: "Chromoly tube frame", info: "Thin-wall chromoly tubes: lighter and stronger.",
      mass: { sxs: 60 }, cost: { sxs: 9000 }, strength: 1.35 },
    // Front suspension
    { slot: "frontSusp", id: "solidAxleCoil", name: "Solid axle on coils", info: "One beam axle on coil springs and links. Tough and simple.",
      mass: { light4x4: 85 }, cost: { light4x4: 4000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "frontSusp", id: "solidAxleLeaf", name: "Solid axle on leaf springs", info: "Cheap and strong mounts, but less travel and heavier wheels.",
      mass: { light4x4: 95 }, cost: { light4x4: 2500 }, travel: 0.85, unsprung: 1.1, arm: 1, maxAngle: 1, mount: 1.25 },
    { slot: "frontSusp", id: "wishbone", name: "Double wishbone", info: "Each wheel on its own arms: more travel and lighter wheels, but CV joints bend more.",
      mass: { light4x4: 80 }, cost: { light4x4: 11000 }, travel: 1.15, unsprung: 0.75, arm: 0.9, maxAngle: 0.95, mount: 1 },
    { slot: "frontSusp", id: "beamLeaf", name: "Beam axle on leaf springs", info: "The heavy truck\u2019s standard: a big beam axle on leaf packs.",
      mass: { heavy: 420 }, cost: { heavy: 8000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "frontSusp", id: "beamCoil", name: "Beam axle on coils", info: "More travel than leaves, but the mounts take more of the load.",
      mass: { heavy: 400 }, cost: { heavy: 16000 }, travel: 1.15, unsprung: 0.95, arm: 1, maxAngle: 1, mount: 0.9 },
    { slot: "frontSusp", id: "sxsWishbone", name: "Double wishbone", info: "The side-by-side\u2019s own wishbones, each wheel on its own arms.",
      mass: { sxs: 30 }, cost: { sxs: 2000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "frontSusp", id: "longArms", name: "Long-travel arms", info: "Longer arms: more travel, and the CV joints bend less.",
      mass: { sxs: 34 }, cost: { sxs: 5500 }, travel: 1.2, unsprung: 1.05, arm: 1.15, maxAngle: 1, mount: 1 },
    // Rear suspension
    { slot: "rearSusp", id: "coilLink", name: "Coil and link axle", info: "A beam axle on coils, held in place by links.",
      mass: { light4x4: 80 }, cost: { light4x4: 4000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "rearSusp", id: "leafAxle", name: "Leaf-sprung axle", info: "Cheap and strong mounts, but less travel and heavier wheels.",
      mass: { light4x4: 90 }, cost: { light4x4: 2000 }, travel: 0.85, unsprung: 1.1, arm: 1, maxAngle: 1, mount: 1.25 },
    { slot: "rearSusp", id: "trailingArm", name: "Trailing arms", info: "Each rear wheel on its own arm: more travel, lighter wheels.",
      mass: { light4x4: 78 }, cost: { light4x4: 9000 }, travel: 1.2, unsprung: 0.8, arm: 0.85, maxAngle: 1, mount: 1 },
    { slot: "rearSusp", id: "rearBeamLeaf", name: "Beam axle on leaf springs", info: "The heavy truck\u2019s standard: a big beam axle on leaf packs.",
      mass: { heavy: 450 }, cost: { heavy: 8000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "rearSusp", id: "rearBeamCoil", name: "Beam axle on coils", info: "More travel than leaves, but the mounts take more of the load.",
      mass: { heavy: 430 }, cost: { heavy: 16000 }, travel: 1.15, unsprung: 0.95, arm: 1, maxAngle: 1, mount: 0.9 },
    { slot: "rearSusp", id: "sxsTrailing", name: "Trailing arms", info: "The side-by-side\u2019s own rear arms.",
      mass: { sxs: 30 }, cost: { sxs: 2000 }, travel: 1, unsprung: 1, arm: 1, maxAngle: 1, mount: 1 },
    { slot: "rearSusp", id: "longTrailing", name: "Long-travel trailing arms", info: "Longer arms: more travel, and the CV joints bend less.",
      mass: { sxs: 35 }, cost: { sxs: 6000 }, travel: 1.2, unsprung: 1.05, arm: 1.15, maxAngle: 1, mount: 1 },
    // Dampers (all four corners)
    { slot: "dampers", id: "twinTube", name: "Twin-tube dampers", info: "Cheap, little oil, no adjusters. They cook fast.",
      mass: { light4x4: 10, heavy: 50, sxs: 6 }, cost: { light4x4: 800, heavy: 3000, sxs: 600 }, heat: 0.7, cool: 0.85, tempLimit: -15, clicks: { compLow: 0, compHigh: 0, rebound: 0 } },
    { slot: "dampers", id: "monotube", name: "Monotube dampers", info: "Sheds heat better than a twin-tube, with a rebound adjuster.",
      mass: { light4x4: 12, heavy: 60, sxs: 7 }, cost: { light4x4: 2000, heavy: 6000, sxs: 1400 }, heat: 1, cool: 1, tempLimit: 0, clicks: { compLow: 0, compHigh: 0, rebound: 4 } },
    { slot: "dampers", id: "remoteReservoir", name: "Remote reservoir dampers", info: "A separate can of oil on a hose: lots more oil, slower to fade.",
      mass: { light4x4: 18, heavy: 90, sxs: 10 }, cost: { light4x4: 5500, heavy: 16000, sxs: 4000 }, heat: 1.6, cool: 1.25, tempLimit: 10, clicks: { compLow: 3, compHigh: 0, rebound: 3 } },
    { slot: "dampers", id: "bypass", name: "Bypass dampers", info: "Big external-tube shocks with the most oil and every adjuster: soft mid-stroke, firming in three steps near each end.",
      mass: { light4x4: 26, heavy: 130, sxs: 15 }, cost: { light4x4: 9500, heavy: 28000, sxs: 7000 }, heat: 2.2, cool: 1.5, tempLimit: 10, clicks: { compLow: 4, compHigh: 4, rebound: 4 }, bypass: RAID_BYPASS_TUBES.external },
    { slot: "dampers", id: "internalBypass", name: "Internal bypass dampers", info: "Bypass tuning inside one body: lighter than a bypass, nearly as cool, with two gentler steps near each end.",
      mass: { light4x4: 20, heavy: 100, sxs: 11 }, cost: { light4x4: 11000, heavy: 32000, sxs: 8000 }, heat: 1.8, cool: 1.35, tempLimit: 15, clicks: { compLow: 4, compHigh: 4, rebound: 4 }, bypass: RAID_BYPASS_TUBES.internal },
    { slot: "dampers", id: "electronic", name: "Electronic dampers", info: "Valves run by a computer. The oil copes with the most heat.",
      mass: { light4x4: 22, heavy: 110, sxs: 12 }, cost: { light4x4: 18000, heavy: 50000, sxs: 13000 }, heat: 1.9, cool: 1.4, tempLimit: 20, clicks: { compLow: 4, compHigh: 4, rebound: 4 } },
    { slot: "dampers", id: "spoolValve", name: "Zed-Two spool-valve dampers", info: "Spool valves in place of shims: soft mid-stroke, firm at the ends, and hot or cold oil barely changes them.",
      mass: { light4x4: 21, heavy: 105, sxs: 12 }, cost: { light4x4: 21000, heavy: 58000, sxs: 15000 }, heat: 1.9, cool: 1.4, tempLimit: 20, clicks: { compLow: 4, compHigh: 4, rebound: 4 }, spool: { position: { mid: 0.9, zone: 0.35, end: 3.5 }, oilSense: 0.5 } },
    // Bump stops
    { slot: "bumpStops", id: "rubber", name: "Rubber bump stops", info: "A rubber block at the end of the travel.",
      mass: { light4x4: 2, heavy: 10, sxs: 1 }, cost: { light4x4: 200, heavy: 800, sxs: 150 }, rate: 1, progression: 8, strength: 1, damping: 0 },
    { slot: "bumpStops", id: "urethane", name: "Urethane bump stops", info: "Firmer near the end, and the cups take hits better.",
      mass: { light4x4: 2, heavy: 10, sxs: 1 }, cost: { light4x4: 600, heavy: 2000, sxs: 400 }, rate: 1.2, progression: 10, strength: 1.2, damping: 0 },
    { slot: "bumpStops", id: "hydraulic", name: "Hydraulic bump stops", info: "A small damper of their own that soaks up the last of the hit.",
      mass: { light4x4: 8, heavy: 40, sxs: 4 }, cost: { light4x4: 4500, heavy: 14000, sxs: 3000 }, rate: 1.5, progression: 5, strength: 1.8, damping: 1 },
    { slot: "bumpStops", id: "gasCharged", name: "Gas-charged bump stops", info: "A hydraulic stop with a nitrogen spring behind it: gentler at first touch, and the toughest.",
      mass: { light4x4: 7, heavy: 35, sxs: 3 }, cost: { light4x4: 6500, heavy: 19000, sxs: 4200 }, rate: 1.35, progression: 4.5, strength: 2, damping: 1 },
    // Anti-roll bars
    { slot: "antiRoll", id: "noBars", name: "No anti-roll bars", info: "Every wheel free to droop on its own: most grip on rough ground, most body roll.",
      mass: { light4x4: 0, heavy: 0, sxs: 0 }, cost: { light4x4: 0, heavy: 0, sxs: 0 }, rate: 0, adjustable: false },
    { slot: "antiRoll", id: "fixedBars", name: "Fixed anti-roll bars", info: "Steel bars tie left to right to keep the body flat.",
      mass: { light4x4: 12, heavy: 60, sxs: 5 }, cost: { light4x4: 600, heavy: 2000, sxs: 400 }, rate: 1, adjustable: false },
    { slot: "antiRoll", id: "adjustableBars", name: "Adjustable anti-roll bars", info: "Bars with a stiffness setting, front and rear.",
      mass: { light4x4: 14, heavy: 70, sxs: 6 }, cost: { light4x4: 1800, heavy: 5000, sxs: 1200 }, rate: 1, adjustable: true },
    // Axles and CVs
    { slot: "axles", id: "standardAxles", name: "Standard axles and CVs", info: "What the truck came with.",
      mass: { light4x4: 60, heavy: 300, sxs: 20 }, cost: { light4x4: 1500, heavy: 6000, sxs: 900 }, strength: 1, unsprung: 1 },
    { slot: "axles", id: "heavyDutyAxles", name: "Heavy-duty axles and CVs", info: "Half as strong again, but heavier wheels.",
      mass: { light4x4: 80, heavy: 400, sxs: 28 }, cost: { light4x4: 4000, heavy: 14000, sxs: 2500 }, strength: 1.5, unsprung: 1.08 },
    { slot: "axles", id: "chromolyAxles", name: "Gun-drilled chromoly axles", info: "Hollow chromoly shafts: strongest and lightest, and dear.",
      mass: { light4x4: 55, heavy: 280, sxs: 18 }, cost: { light4x4: 9000, heavy: 30000, sxs: 5500 }, strength: 1.6, unsprung: 0.97 },
    // Wheels
    { slot: "wheels", id: "steelWheels", name: "Steel wheels", info: "Heavy and cheap. They bend before they crack.",
      mass: { light4x4: 72, heavy: 240, sxs: 36 }, cost: { light4x4: 600, heavy: 2400, sxs: 400 }, unsprung: 1, beadlock: false },
    { slot: "wheels", id: "alloyWheels", name: "Alloy wheels", info: "Lighter wheels follow the ground better.",
      mass: { light4x4: 50, heavy: 170, sxs: 26 }, cost: { light4x4: 2200, heavy: 7000, sxs: 1500 }, unsprung: 0.92, beadlock: false },
    { slot: "wheels", id: "beadlocks", name: "Beadlock wheels", info: "Clamp the tyre to the rim, so it can run much lower pressure.",
      mass: { light4x4: 84, heavy: 280, sxs: 42 }, cost: { light4x4: 3200, heavy: 10000, sxs: 2200 }, unsprung: 1.04, beadlock: true },
    { slot: "wheels", id: "forgedBeadlocks", name: "Forged beadlocks", info: "Beadlocks forged in one piece: nearly as light as plain alloys, and dear.",
      mass: { light4x4: 60, heavy: 205, sxs: 30 }, cost: { light4x4: 6500, heavy: 20000, sxs: 4400 }, unsprung: 0.93, beadlock: true },
    // Tyres
    { slot: "tires", id: "allTerrain", name: "All-terrain tyres", info: "Cheap tyres made as much for the road as the dirt: a soft casing that cuts easily.",
      mass: { light4x4: 80, heavy: 400, sxs: 36 }, cost: { light4x4: 1200, heavy: 6000, sxs: 800 }, stiffness: 0.95, casing: 0.85, unsprung: 0.98, studded: false },
    { slot: "tires", id: "rallyTires", name: "Rally tyres", info: "Made for rough gravel.",
      mass: { light4x4: 88, heavy: 440, sxs: 40 }, cost: { light4x4: 2400, heavy: 12000, sxs: 1600 }, stiffness: 1, casing: 1, unsprung: 1, studded: false },
    { slot: "tires", id: "heavyPly", name: "Heavy-ply tyres", info: "A thick casing that shrugs off rocks, but stiff and heavy.",
      mass: { light4x4: 100, heavy: 500, sxs: 46 }, cost: { light4x4: 3600, heavy: 18000, sxs: 2400 }, stiffness: 1.15, casing: 1.25, unsprung: 1.05, studded: false },
    { slot: "tires", id: "studdedRally", name: "Studded rally tyres", info: "Rally tyres with tungsten-tipped studs: they bite on ice and snow, and do nothing on gravel.",
      mass: { light4x4: 92, heavy: 460, sxs: 42 }, cost: { light4x4: 3400, heavy: 16000, sxs: 2200 }, stiffness: 1, casing: 1, unsprung: 1.03, studded: true },
    { slot: "tires", id: "studdedPly", name: "Studded heavy-ply tyres", info: "The tough casing with studs, for frozen roads with rock in them. The heaviest tyre.",
      mass: { light4x4: 104, heavy: 520, sxs: 48 }, cost: { light4x4: 4600, heavy: 22000, sxs: 3000 }, stiffness: 1.15, casing: 1.25, unsprung: 1.08, studded: true },
    { slot: "tires", id: "aramidRally", name: "Aramid rally tyres", info: "Aramid belts in the casing: as tough as heavy ply, and no heavier than a rally tyre.",
      mass: { light4x4: 86, heavy: 430, sxs: 39 }, cost: { light4x4: 5200, heavy: 25000, sxs: 3400 }, stiffness: 1.05, casing: 1.3, unsprung: 0.99, studded: false },
    { slot: "tires", id: "studdedAramid", name: "Studded aramid tyres", info: "Aramid rally tyres with tungsten-tipped studs for ice and snow.",
      mass: { light4x4: 90, heavy: 450, sxs: 41 }, cost: { light4x4: 6400, heavy: 30000, sxs: 4200 }, stiffness: 1.05, casing: 1.3, unsprung: 1.02, studded: true },
    // Protection
    { slot: "protection", id: "noGuards", name: "No protection", info: "Nothing under the truck: the lightest, but every rock that reaches the underside gets through.",
      mass: { light4x4: 0, heavy: 0, sxs: 0 }, cost: { light4x4: 0, heavy: 0, sxs: 0 } },
    { slot: "protection", id: "skidPlates", name: "Skid plates", info: "Plates under the engine and gearbox: they take about two in three rock hits.",
      mass: { light4x4: 25, heavy: 120, sxs: 10 }, cost: { light4x4: 800, heavy: 3000, sxs: 500 } },
    { slot: "protection", id: "fullArmour", name: "Full armour", info: "Skid plates, rock sliders and diff and tank guards: they take nearly every rock hit, for the most weight.",
      mass: { light4x4: 60, heavy: 280, sxs: 22 }, cost: { light4x4: 2500, heavy: 9000, sxs: 1500 } },
    // Recovery kit
    { slot: "recovery", id: "shovelOnly", name: "Shovel only", info: "Every truck carries a shovel. Digs out a shallow bog; anything deeper waits for the sweep truck.",
      mass: { light4x4: 0, heavy: 0, sxs: 0 }, cost: { light4x4: 0, heavy: 0, sxs: 0 }, boards: "none", jack: false, winch: "none" },
    { slot: "recovery", id: "sandLadders", name: "Sand ladders", info: "Steel ladders under the wheels: out of most bogs, less use when hung up on a rock.",
      mass: { light4x4: 22, heavy: 60, sxs: 14 }, cost: { light4x4: 600, heavy: 1800, sxs: 400 }, boards: "steel", jack: false, winch: "none" },
    { slot: "recovery", id: "laddersJack", name: "Sand ladders and high-lift jack", info: "Ladders for bogs, a jack to lift a hung-up corner and stack rocks under it. Wheel swaps go quicker too.",
      mass: { light4x4: 37, heavy: 105, sxs: 22 }, cost: { light4x4: 1100, heavy: 3400, sxs: 700 }, boards: "steel", jack: true, winch: "none" },
    { slot: "recovery", id: "cableWinch", name: "Winch, ladders and jack", info: "A steel-cable winch on the front bumper pulls the truck out of anything, quickest of all. Heavy, and it sits on the nose.",
      mass: { light4x4: 75, heavy: 230, sxs: 40 }, cost: { light4x4: 3200, heavy: 9000, sxs: 1800 }, boards: "steel", jack: true, winch: "cable" },
    { slot: "recovery", id: "boardsJack", name: "Recovery boards and jack", info: "Nylon boards in place of steel ladders: lighter, and quicker to get the truck out on.",
      mass: { light4x4: 26, heavy: 80, sxs: 15 }, cost: { light4x4: 1700, heavy: 4800, sxs: 1000 }, boards: "nylon", jack: true, winch: "none" },
    { slot: "recovery", id: "ropeWinch", name: "Rope winch, boards and jack", info: "A synthetic-rope winch: a good deal lighter than steel cable, and it spools faster. Dear.",
      mass: { light4x4: 52, heavy: 170, sxs: 27 }, cost: { light4x4: 5600, heavy: 15000, sxs: 3200 }, boards: "nylon", jack: true, winch: "rope" }
  ];
  /* Fixed numbers for how parts and settings turn into a truck. */
  const RAID_TUNE = {
    clickStep: 0.07,          // each damper click changes that adjuster's damping by this share (compounding)
    antiRollStep: 0.25,       // each anti-roll bar position changes its stiffness by this share of the middle
    antiRollPositions: 2,     // positions each way from the middle on an adjustable bar
    casingShare: 0.25,        // share of a tyre's stiffness from its casing; the rest comes from the air, so follows the pressure
    minDroop: 0.02,           // ride height never leaves less than this much droop or bump travel (m)
    minBump: 0.03,
    bumpStopRoom: 0.01        // a bump stop always leaves this much travel before it touches (m)
  };
  /* What each class's build is made of. Settings are SI (N/m, m, Pa), front and rear apart; the screen shows N/mm, mm, kPa.
       baseMass       body, cab, cage, seats, crew of two and fuel: everything that isn't a part or the engine (kg)
       budget         money for test builds until the career sets it
       travel         total wheel travel with the class's reference suspension, full droop to hard limit (m)
       straightFromDroop  where the axle or CV joint runs straight, up from full droop (m)
       refPressure    the pressure the mule's tyre stiffness was measured at (Pa)
       ranges         each setting's { min, max, step }; beadlockMinPressure: lowest tyre pressure on beadlocks (Pa)
       stock          the stock build: all-1 parts, the mule's springs and bump stops, preload set so it sits where the mule did
     A build's settings per axle: springRate (N/m), preload (m of spring squashed before fitting: lifts the truck), compLow,
     compHigh, rebound (damper clicks from the middle, + firmer), bumpStop (length, m), droopLimit (limit strap, m),
     tirePressure (Pa above the air), antiRoll (bar position from the middle, + stiffer; ignored on fixed bars). */
  const RAID_KITS = (function () {
    const mm = 0.001, kPa = 1000;
    const axle = (springRate, preload, bumpStop, tirePressure, slackStrap) => ({ springRate: springRate, preload: preload, compLow: 0, compHigh: 0, rebound: 0, bumpStop: bumpStop, droopLimit: slackStrap, tirePressure: tirePressure, antiRoll: 0 });
    const parts = (frame, frontSusp, rearSusp) => ({ frame: frame, frontSusp: frontSusp, rearSusp: rearSusp, dampers: "monotube", bumpStops: "rubber", antiRoll: "fixedBars", axles: "standardAxles", wheels: "steelWheels", tires: "rallyTires", protection: "skidPlates", recovery: "shovelOnly" });
    return {
      light4x4: {
        baseMass: 1114, budget: 40000, travel: 0.3, straightFromDroop: 0.17, refPressure: 180 * kPa,
        ranges: { springRate: { min: 20000, max: 50000, step: 1000 }, preload: { min: 0, max: 40 * mm, step: 1 * mm }, bumpStop: { min: 30 * mm, max: 100 * mm, step: 5 * mm }, droopLimit: { min: 40 * mm, max: 200 * mm, step: 5 * mm }, tirePressure: { min: 100 * kPa, max: 300 * kPa, step: 5 * kPa } },
        beadlockMinPressure: 60 * kPa,
        stock: { cls: "light4x4", parts: parts("ladder", "solidAxleCoil", "coilLink"), front: axle(32000, 5 * mm, 60 * mm, 180 * kPa, 200 * mm), rear: axle(30000, 0, 60 * mm, 180 * kPa, 200 * mm) }
      },
      heavy: {
        baseMass: 5250, budget: 140000, travel: 0.28, straightFromDroop: 0.16, refPressure: 350 * kPa,
        ranges: { springRate: { min: 80000, max: 220000, step: 5000 }, preload: { min: 0, max: 50 * mm, step: 1 * mm }, bumpStop: { min: 30 * mm, max: 120 * mm, step: 5 * mm }, droopLimit: { min: 40 * mm, max: 200 * mm, step: 5 * mm }, tirePressure: { min: 200 * kPa, max: 500 * kPa, step: 10 * kPa } },
        beadlockMinPressure: 140 * kPa,
        stock: { cls: "heavy", parts: parts("ladder", "beamLeaf", "rearBeamLeaf"), front: axle(130000, 16 * mm, 60 * mm, 350 * kPa, 200 * mm), rear: axle(140000, 20 * mm, 60 * mm, 350 * kPa, 200 * mm) }
      },
      // about a third of the side-by-side's travel is sag, as on a real one, which leaves 29 cm of bump travel
      sxs: {
        baseMass: 696, budget: 22000, travel: 0.45, straightFromDroop: 0.25, refPressure: 100 * kPa,
        ranges: { springRate: { min: 8000, max: 22000, step: 500 }, preload: { min: 0, max: 40 * mm, step: 1 * mm }, bumpStop: { min: 30 * mm, max: 120 * mm, step: 5 * mm }, droopLimit: { min: 40 * mm, max: 300 * mm, step: 5 * mm }, tirePressure: { min: 60 * kPa, max: 170 * kPa, step: 5 * kPa } },
        beadlockMinPressure: 35 * kPa,
        stock: { cls: "sxs", parts: parts("tubeFrame", "sxsWishbone", "sxsTrailing"), front: axle(13000, 0, 70 * mm, 100 * kPa, 300 * mm), rear: axle(12500, 0, 70 * mm, 100 * kPa, 300 * mm) }
      }
    };
  })();
  /* The engine each class's test mule was tuned with (Bump Stop's stock engine): kg, peak power (W) and a peak torque (N·m)
     for a real engine like it. Your engine's torque against this sets how hard a spinning wheel lands (raidEngineFit). */
  const RAID_ENGINE_REF = {
    light4x4: { kg: 220, power: 110000, nm: 300 },   // a petrol straight-six
    heavy: { kg: 950, power: 300000, nm: 1600 },     // a truck diesel six
    sxs: { kg: 55, power: 45000, nm: 70 }            // a side-by-side twin
  };
  /* How your engine's torque turns into the axles' load: (your torque / the class's) to this power, then kept inside
     [min, max]. 0.6 fits Bump Stop's own engines (a V8 with about a third more torque than the six was 1.3). */
  const RAID_ENGINE_FIT = { torquePow: 0.6, torqueMin: 0.3, torqueMax: 3 };

  /* Weight and balance: where the tools ride and how much fuel goes in. Spots are three rows (front, mid, rear) by three
     columns (left, centre, right), measured from the mule's centre of mass: x forward, y left, m. The stock load (tools in
     the middle, a full tank) drives exactly like the mule. */
  const RAID_SPOT_ROWS = ["front", "mid", "rear"];
  const RAID_SPOT_COLS = ["left", "centre", "right"];
  const RAID_SPOT_IDS = [].concat(...RAID_SPOT_ROWS.map(r => RAID_SPOT_COLS.map(c => r + "-" + c)));
  const RAID_FUEL_STEPS = [0.25, 0.5, 0.75, 1];        // a quarter of a tank up to full
  const RAID_STOCK_LOAD = { tools: "mid-centre", fuel: 1 };
  /* per class: rowX (m ahead of the centre of mass: front bumper, behind the cab, rear carrier), colY (m left), tools (kg,
     always carried), fuelFull (kg in a full tank), tankX / tankY (where the tank sits, m), rangeKm (a full tank on a stage) */
  const RAID_CLASS_LOAD = {
    light4x4: { rowX: { front: 1.6, mid: 0, rear: -2.2 }, colY: { left: 0.6, centre: 0, right: -0.6 }, tools: 40, fuelFull: 90, tankX: -1, tankY: -0.45, rangeKm: 360 },
    heavy: { rowX: { front: 2.5, mid: 0, rear: -3.1 }, colY: { left: 0.85, centre: 0, right: -0.85 }, tools: 150, fuelFull: 340, tankX: 0.4, tankY: 0.8, rangeKm: 640 },
    sxs: { rowX: { front: 1.3, mid: 0, rear: -1.5 }, colY: { left: 0.5, centre: 0, right: -0.5 }, tools: 20, fuelFull: 28, tankX: 0.1, tankY: -0.3, rangeKm: 240 }
  };
  const RAID_FUEL_STOP = 120;                           // a stop to fill up on a stage the tank won't last (s)
  /* how the balance reads on the screen: a front-share shift within even reads Even, past heavy goes amber; a tilt under
     levelDeg reads level, past warmDeg amber */
  const RAID_BALANCE_READ = { even: 0.01, heavy: 0.04, levelDeg: 0.1, warmDeg: 0.6 };
  /* a winch's own weight, on the front bumper (kg); the rest of the recovery kit rides on the rear carrier */
  const RAID_WINCH_MASS = { cable: { light4x4: 38, heavy: 125, sxs: 18 }, rope: { light4x4: 24, heavy: 90, sxs: 12 } };
