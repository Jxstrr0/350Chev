  /* =====================================================================
     RALLY RAID (working name; the event's name and venue get picked with Kelbo): the tables the page reads.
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
