  /* =====================================================================
     RALLY RAID, THE RAIDS' TABLES: in sim-late.js. Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9:
     src/data/raids.ts, condition.ts, weather.ts, night.ts, winter.ts, underside.ts, recovery.ts, the spares in parts.ts and
     CLASS_MONEY in career.ts), number for number. Every tuning number for a raid day lives here; sim/raid-stage.js and
     sim/raid-day.js use them, and the app reads them through raidDayTables().
     Ids stay Bump Stop's (summerSprint, brannigan7, loggingRoads...) so the parity check can compare results; the names a
     player sees are the app's (app/raid-days.js), never in here.
     How a stage is driven: each piece of ground has a Steady speed per class (km/h), about as fast as the stock truck can go
     there all day. The pace call scales it, then the driver; the ride sim drives the stage at those speeds, so heat, wear and
     breaks come out of the physics. The rival entries are the one exception: quick seeded estimates (raidRivalStages).
     Money here is Bump Stop's "cr." for a light 4x4 (times RAID_CLASS_MONEY): the career step sets it against PEW's dollars.
     ===================================================================== */

  /* ---------- pace calls ---------- */
  const RAID_PACES = ["conserve", "steady", "push"];
  const RAID_PACE_SPEED = { conserve: 0.88, steady: 1, push: 1.12 };   // every speed on the stage times this

  /* Steady speeds (km/h), an average driver in the class's stock truck. Washboard is skimmed fast on purpose (slow over it is
     where the wheels hop and the dampers cook). On ice and snow the grip sets the speed: plain tyres with 10% in hand at the
     tightest corner; studs go faster (RAID_ICE_CORNERS). */
  const RAID_STEADY_KMH = {
    light4x4: { graded: 85, washboard: 68, rough: 44, whoops: 27, rocks: 30, jumps: 48, iceHeaves: 58, ice: 50, snow: 62 },
    heavy: { graded: 75, washboard: 62, rough: 42, whoops: 25, rocks: 48, jumps: 44, iceHeaves: 50, ice: 40, snow: 55 },
    sxs: { graded: 78, washboard: 64, rough: 34, whoops: 24, rocks: 26, jumps: 35, iceHeaves: 48, ice: 48, snow: 58 }
  };

  const RAID_DAY = {
    checkpoints: [1 / 3, 2 / 3],           // the two checkpoints, as shares of the stage: the pace can change at each
    powerExponent: 0.15,                   // on fast ground speed follows power-to-weight against the stock truck's, to this power,
    powerLimits: [0.94, 1.08],             // kept inside these
    fastGround: ["graded", "washboard"],
    harshGround: ["rough", "whoops", "rocks", "jumps", "iceHeaves"],   // a hard driver goes this much faster here, a smooth one slower
    hardSpeed: 0.06,
    easeSteps: 2,                          // after a roadside stop the driver eases off one pace call for the rest of the leg, at most this often
    maxStopsPerLeg: 4,                     // a leg with this many stops ends early: the crew limps to the checkpoint
    limpShare: 0.35,                       // limping: this share of the Steady speed
    closeAfter: 2,                         // the stage closes at this many times its par time; a truck still out is towed in:
    latePenalty: 2 * 3600,                 // closing time plus this (s)
    bivouacHours: 8,                       // mechanic hours each night
    jobFrom: 0.05,                         // a part needs a look at the bivouac once it's this worn
    coolMin: 10 * 60,                      // a faded damper is left to cool to its warm line, never for less than this (s)
    restDayHours: 2                        // a rest day: this many times the hours
  };

  /* Jobs on a heavy truck take longer, on a side-by-side less (roadside fixes and the bivouac alike). */
  const RAID_CLASS_WORK = { light4x4: 1, heavy: 1.5, sxs: 0.8 };
  /* Money by class: a heavy truck's parts cost this many times a light 4x4's. */
  const RAID_CLASS_MONEY = { light4x4: 1, heavy: 3.5, sxs: 0.6 };

  /* Marathon nights: the crew can't reach the bivouac, so the driver works alone with what's on board. */
  const RAID_MARATHON = {
    hours: 4,          // the driver's hours that night
    work: 1.25,        // one pair of hands by headlamp: every job takes this many times the crew's time
    minHours: 1,       // towed in by the sweep truck: the sweep's lost hours come off, never below this
    rivalRisk: 1.3     // the rivals had no crew either: their trouble on the next stage, times this
  };

  /* ---------- hired drivers ----------
     speed: every speed times this; hardness: smooth (-1) to hard on the kit (+1), faster through harsh ground so it heats and
     wears more; skill: ground they read well (same speed and hits, better lines save time: skillTime); fixTime: roadside fixes */
  const RAID_DRIVER_IDS = ["veteran", "charger", "gravelAce", "mechanic"];
  const RAID_DRIVERS = {
    veteran: { id: "veteran", speed: 0.97, hardness: -1, skill: ["rocks", "ice"], skillTime: 0.9, fixTime: 1 },
    charger: { id: "charger", speed: 1.03, hardness: 1, skill: ["whoops", "jumps"], skillTime: 0.93, fixTime: 1 },
    gravelAce: { id: "gravelAce", speed: 1.01, hardness: 0, skill: ["graded", "washboard", "rough", "snow"], skillTime: 0.98, fixTime: 1 },
    mechanic: { id: "mechanic", speed: 0.99, hardness: -0.5, skill: [], skillTime: 1, fixTime: 0.7 }
  };

  /* ---------- spares and roadside fixes ---------- */
  const RAID_SPARE_IDS = ["tire", "shock", "cv"];
  const RAID_SPARES_CARRIED = { tire: 1, shock: 1, cv: 1 };   // every truck carries the same
  /* what the crew does when something breaks (a faded damper is left to cool): the spare that fixes it, hours with it, hours
     for a bodge without, and how worn the bodged part is left */
  const RAID_ROADSIDE = {
    tire: { spare: "tire", withSpare: 10 / 60, bodge: 1.2, bodgeWear: 0.6 },
    bottoming: { spare: "shock", withSpare: 0.9, bodge: 1.5, bodgeWear: 0.7 },
    axle: { spare: "cv", withSpare: 1, bodge: 2, bodgeWear: 0.8 },
    mount: { spare: null, withSpare: 0, bodge: 1.2, bodgeWear: 0.6 },
    frame: { spare: null, withSpare: 0, bodge: 1.5, bodgeWear: 0.7 }
  };

  /* ---------- the bivouac ----------
     Every job, in the order the bivouac lists them for a part: the part (a fatigue count per corner or frame zone, slow wear per
     axle, or a part under the truck), hours (times RAID_CLASS_WORK), the spare it uses, money for a light 4x4 (times
     RAID_CLASS_MONEY), the share of the damage it leaves, and who can do it (crew: needs the crew's truck; both; driver: the
     driver's own bodges on a marathon night). */
  const RAID_JOBS = {
    newTire: { part: "tire", hours: 0.5, spare: "tire", cost: 0, keep: 0, who: "both" },
    patchTire: { part: "tire", hours: 0.75, spare: null, cost: 25, keep: 0.5, who: "both" },
    newShock: { part: "bottoming", hours: 1.5, spare: "shock", cost: 0, keep: 0, who: "both" },
    rebuildShock: { part: "bottoming", hours: 1.25, spare: null, cost: 150, keep: 0.5, who: "crew" },
    newCv: { part: "axle", hours: 1.5, spare: "cv", cost: 0, keep: 0, who: "both" },
    weldMount: { part: "mount", hours: 2, spare: null, cost: 40, keep: 0.3, who: "crew" },
    weldFrame: { part: "frame", hours: 3, spare: null, cost: 80, keep: 0.4, who: "crew" },
    freshOil: { part: "oil", hours: 1, spare: null, cost: 120, keep: 0, who: "crew" },
    newBushings: { part: "bushing", hours: 1.5, spare: null, cost: 180, keep: 0, who: "crew" },
    resetSprings: { part: "spring", hours: 0.5, spare: null, cost: 0, keep: 0.5, who: "both" },
    newSprings: { part: "spring", hours: 2, spare: null, cost: 450, keep: 0, who: "crew" },
    weldSump: { part: "sump", hours: 1, spare: null, cost: 140, keep: 0, who: "crew" },
    sealDiff: { part: "diff", hours: 1.25, spare: null, cost: 220, keep: 0, who: "crew" },
    patchTank: { part: "tank", hours: 0.75, spare: null, cost: 110, keep: 0, who: "crew" },
    plateMount: { part: "mount", hours: 1.5, spare: null, cost: 0, keep: 0.6, who: "driver" },
    plateFrame: { part: "frame", hours: 2.5, spare: null, cost: 0, keep: 0.7, who: "driver" }
  };
  const RAID_JOB_KINDS = Object.keys(RAID_JOBS);

  /* ---------- the truck's condition over a raid: tired shock oil, sagging springs, cracked bushings (per axle) ---------- */
  const RAID_COND_PARTS = ["oil", "bushing", "spring"];
  const RAID_CONDITION = {
    oil: { perKelvin: 0.0004, hotBoost: 2, damping: 0.3, redDrop: 18 },   // heat tires the oil; tired oil damps less and fades sooner
    spring: { perBottomOut: 0.002, perHarshKm: 0.004, travel: 0.3 },     // a sagged spring loses bump travel (it moves to droop)
    bushing: { perHarshKm: 0.005, perBottomOut: 0.0015, mount: 0.15 },   // cracked bushings leave the mounts weaker
    oneShock: 0.5,                                                       // a new shock on one corner: the axle's oil is left this tired
    paceLoad: { conserve: 0.6, steady: 1, push: 1.7 }                    // harsh kilometres age springs and bushings this much faster
  };
  const RAID_FREE_PARTS_MONEY = 1500;   // parts money for one free-play raid, light 4x4 (times RAID_CLASS_MONEY)

  /* ---------- the raids ----------
     Each: season, the roads' seed (every entry drives the same roads, so a second go shows what a change did), stages,
     restAfter (a rest day after this many stages), marathonAfter (no crew after each of these many stages).
     A stage: tag (what it's like, an id), airC (°C), segments [{ ground, km }], ice (the lake ice: cm at the thinnest, the wave
     under it in km/h), dark (where it gets dark, a share of the stage; missing = finishes in daylight). */
  const raidRoute = (...pairs) => pairs.map(p => ({ ground: p[0], km: p[1] }));
  const RAID_LONG_STAGES = {
    logging: { tag: "loggingRoads", airC: 17, segments: raidRoute(["graded", 24], ["washboard", 10], ["graded", 20], ["rough", 8], ["graded", 22], ["jumps", 5], ["graded", 18], ["washboard", 8], ["rough", 5], ["graded", 20]) },
    eskers: { tag: "eskers", airC: 21, segments: raidRoute(["graded", 18], ["washboard", 14], ["jumps", 6], ["graded", 16], ["rough", 10], ["washboard", 12], ["graded", 22], ["jumps", 5], ["rough", 8], ["graded", 24], ["washboard", 10], ["graded", 15]) },
    rock: { tag: "rockCountry", airC: 24, segments: raidRoute(["graded", 20], ["rocks", 5], ["graded", 15], ["rough", 10], ["rocks", 4], ["washboard", 10], ["graded", 22], ["whoops", 4], ["graded", 15], ["rocks", 5], ["rough", 8], ["graded", 22]) },
    haul: { tag: "haulRoads", airC: 28, segments: raidRoute(["graded", 26], ["rough", 12], ["washboard", 10], ["graded", 20], ["rough", 10], ["rocks", 4], ["graded", 24], ["washboard", 12], ["rough", 8], ["graded", 24], ["jumps", 4], ["graded", 16]) },
    burn: { tag: "oldBurn", airC: 23, segments: raidRoute(["graded", 20], ["whoops", 5], ["rough", 8], ["graded", 18], ["jumps", 6], ["washboard", 10], ["graded", 16], ["whoops", 4], ["rocks", 4], ["graded", 20], ["rough", 8], ["jumps", 4], ["graded", 17]) },
    mines: { tag: "minesRoad", airC: 20, segments: raidRoute(["graded", 24], ["rocks", 4], ["graded", 20], ["rough", 12], ["rocks", 3], ["graded", 25], ["washboard", 8], ["rocks", 3], ["graded", 22], ["rough", 6], ["graded", 15]) },
    fast: { tag: "longGravel", airC: 19, segments: raidRoute(["graded", 34], ["washboard", 12], ["graded", 30], ["rough", 6], ["graded", 28], ["washboard", 10], ["graded", 32], ["jumps", 3], ["graded", 25]) }
  };
  const RAID_IDS = ["summerSprint", "summerRaid", "midsummerSprint", "nationalRaid", "autumnRaid", "longOne", "winterSprint", "winterRaid"];
  const RAID_RAIDS = (function () {
    const L = RAID_LONG_STAGES, with_ = (st, extra) => Object.assign({}, st, extra);
    return {
      summerSprint: { id: "summerSprint", season: "summer", seed: 7101, stages: [
        { tag: "loggingRoads", airC: 18, segments: raidRoute(["graded", 18], ["washboard", 8], ["graded", 14], ["rough", 6], ["graded", 16], ["jumps", 4], ["graded", 14], ["washboard", 6], ["rough", 4], ["graded", 10]) },
        { tag: "rockCountry", airC: 22, segments: raidRoute(["graded", 14], ["rocks", 4], ["graded", 10], ["rough", 8], ["washboard", 6], ["rocks", 4], ["graded", 18], ["whoops", 3], ["graded", 14], ["rocks", 3], ["graded", 16]) },
        { tag: "oldBurn", airC: 25, segments: raidRoute(["graded", 16], ["whoops", 4], ["rough", 6], ["graded", 14], ["jumps", 6], ["washboard", 8], ["graded", 12], ["whoops", 3], ["rough", 6], ["graded", 15], ["jumps", 3], ["graded", 7]) }
      ] },
      summerRaid: { id: "summerRaid", season: "summer", seed: 7201, stages: [
        { tag: "loggingRoads", airC: 17, segments: L.logging.segments },
        { tag: "eskers", airC: 21, segments: L.eskers.segments },
        { tag: "rockCountry", airC: 24, segments: L.rock.segments },
        { tag: "haulRoads", airC: 28, segments: L.haul.segments },
        { tag: "oldBurn", airC: 23, segments: L.burn.segments }
      ], marathonAfter: [3] },
      midsummerSprint: { id: "midsummerSprint", season: "summer", seed: 7301, stages: [
        { tag: "eskers", airC: 24, segments: raidRoute(["graded", 14], ["washboard", 10], ["jumps", 5], ["graded", 16], ["rough", 6], ["washboard", 8], ["graded", 18], ["jumps", 4], ["graded", 12]) },
        { tag: "longGravel", airC: 26, segments: raidRoute(["graded", 24], ["washboard", 10], ["graded", 20], ["rough", 5], ["graded", 22], ["washboard", 8], ["graded", 14]) },
        { tag: "minesRoad", airC: 23, segments: raidRoute(["graded", 16], ["rocks", 4], ["graded", 14], ["rough", 8], ["rocks", 3], ["graded", 18], ["whoops", 3], ["graded", 16]) }
      ] },
      nationalRaid: { id: "nationalRaid", season: "summer", seed: 7401, stages: [L.fast, L.logging, L.eskers, L.rock, L.mines, L.haul, L.burn], marathonAfter: [4] },
      // as the nights draw in: each day gets dark earlier, and the last runs all night
      autumnRaid: { id: "autumnRaid", season: "summer", seed: 7501, stages: [
        with_(L.logging, { airC: 14, dark: 0.75 }), with_(L.burn, { airC: 15, dark: 0.6 }), with_(L.mines, { airC: 13, dark: 0.45 }),
        with_(L.eskers, { airC: 14, dark: 0.3 }), with_(L.rock, { airC: 12, dark: 0 })
      ], marathonAfter: [3] },
      longOne: { id: "longOne", season: "summer", seed: 7601, stages: [
        L.fast, L.logging, L.eskers, L.burn, L.rock, L.haul, L.mines, L.fast, L.eskers, L.rock, L.burn, L.mines, L.haul, L.logging
      ], restAfter: 7, marathonAfter: [4, 11] },
      // winter: the thinnest ice is early in the winter (the sprint); the raid runs later, on thicker ice but longer lakes
      winterSprint: { id: "winterSprint", season: "winter", seed: 8101, stages: [
        { tag: "iceRoads", airC: -24, ice: { cm: 44, waveKmh: 60 }, segments: raidRoute(["snow", 10], ["ice", 18], ["snow", 8], ["iceHeaves", 4], ["ice", 22], ["snow", 10], ["ice", 14], ["snow", 6]) },
        { tag: "frostHeaves", airC: -18, segments: raidRoute(["snow", 14], ["iceHeaves", 6], ["snow", 10], ["rocks", 3], ["iceHeaves", 5], ["snow", 14], ["iceHeaves", 6], ["rocks", 2], ["snow", 14], ["iceHeaves", 4], ["snow", 10]) },
        { tag: "bigLake", airC: -28, ice: { cm: 46, waveKmh: 45 }, dark: 0.5, segments: raidRoute(["snow", 8], ["ice", 30], ["iceHeaves", 4], ["ice", 26], ["snow", 10], ["ice", 12], ["snow", 6]) }
      ] },
      winterRaid: { id: "winterRaid", season: "winter", seed: 8201, stages: [
        { tag: "iceRoads", airC: -20, ice: { cm: 55, waveKmh: 55 }, segments: raidRoute(["snow", 15], ["ice", 30], ["snow", 12], ["iceHeaves", 6], ["ice", 35], ["snow", 15], ["ice", 25], ["snow", 12]) },
        { tag: "frostHeaves", airC: -15, segments: raidRoute(["snow", 20], ["iceHeaves", 8], ["snow", 18], ["rocks", 4], ["iceHeaves", 8], ["snow", 25], ["iceHeaves", 8], ["rough", 6], ["snow", 20], ["iceHeaves", 6], ["snow", 17]) },
        { tag: "bigLake", airC: -30, ice: { cm: 45, waveKmh: 55 }, segments: raidRoute(["snow", 10], ["ice", 45], ["iceHeaves", 5], ["ice", 40], ["snow", 12], ["ice", 30], ["snow", 13]) },
        { tag: "tundra", airC: -22, ice: { cm: 65, waveKmh: 50 }, dark: 0.4, segments: raidRoute(["snow", 25], ["rough", 8], ["snow", 20], ["iceHeaves", 10], ["rocks", 4], ["snow", 25], ["iceHeaves", 8], ["snow", 22], ["ice", 20], ["snow", 18]) }
      ], marathonAfter: [3] }
    };
  })();

  /* ---------- rival entries ----------
     A quick seeded estimate each: pace (stage time on a clean run, a share of par), spread (how much that wanders), risk
     (chance of trouble on 100 km with an average share of harsh ground), delay (hours lost to trouble: least, most) and what
     usually goes wrong. team is an id the app names. */
  const RAID_RIVAL_HARSH_AVERAGE = 0.3;   // a stage with this share of harsh ground is "average" for the rivals' risk
  const RAID_RIVAL_WINTER_WEIGHT = 0.3;   // ice and snow count as this much harsh ground for them
  const RAID_RIVALS = [
    { id: "brannigan7", team: "brannigan", number: 7, cls: "light4x4", pace: 0.9, spread: 0.03, risk: 0.4, delay: [0.4, 1.6], trouble: ["axle", "tire", "bottoming"] },
    { id: "highbank11", team: "highbank", number: 11, cls: "light4x4", pace: 0.93, spread: 0.02, risk: 0.18, delay: [0.3, 1.2], trouble: ["fade", "mount", "lost"] },
    { id: "privateer31", team: "privateer", number: 31, cls: "light4x4", pace: 1.03, spread: 0.04, risk: 0.25, delay: [0.3, 1.5], trouble: ["tire", "stuck", "fade"] },
    { id: "privateer47", team: "privateer", number: 47, cls: "light4x4", pace: 1.08, spread: 0.05, risk: 0.3, delay: [0.4, 2], trouble: ["tire", "axle", "lost"] },
    { id: "hardpan501", team: "hardpan", number: 501, cls: "heavy", pace: 0.95, spread: 0.015, risk: 0.08, delay: [0.3, 1], trouble: ["tire", "stuck"] },
    { id: "highbank505", team: "highbank", number: 505, cls: "heavy", pace: 0.91, spread: 0.02, risk: 0.22, delay: [0.5, 1.8], trouble: ["axle", "fade", "mount"] },
    { id: "privateer512", team: "privateer", number: 512, cls: "heavy", pace: 1.05, spread: 0.04, risk: 0.25, delay: [0.5, 2], trouble: ["tire", "axle", "stuck"] },
    { id: "jackrabbit301", team: "jackrabbit", number: 301, cls: "sxs", pace: 0.89, spread: 0.03, risk: 0.42, delay: [0.3, 1.3], trouble: ["fade", "fade", "bottoming"] },
    { id: "highbank305", team: "highbank", number: 305, cls: "sxs", pace: 0.93, spread: 0.02, risk: 0.18, delay: [0.3, 1.2], trouble: ["fade", "mount", "lost"] },
    { id: "privateer318", team: "privateer", number: 318, cls: "sxs", pace: 1.03, spread: 0.04, risk: 0.25, delay: [0.3, 1.4], trouble: ["tire", "stuck", "axle"] },
    { id: "privateer322", team: "privateer", number: 322, cls: "sxs", pace: 1.07, spread: 0.05, risk: 0.3, delay: [0.3, 1.8], trouble: ["tire", "fade", "lost"] }
  ];

  /* ---------- weather that changes mid-stage ----------
     A thaw (cool summer stages: soft, long ruts, less grip, slower; costs time more than parts), a whiteout (winter: slower
     everywhere, drifts, a colder wind, the tightest corner comes up unseen), a dust storm (hot summer stages: most ruts come
     up unseen and are hit at speed, a hot wind). mod: how it changes the ground the ride sim drives (multipliers), speed: the
     driver slows to this share there, airK: the air changes by this, corner: the tightest winter corner's speed times this,
     rivalRisk: the rivals' trouble times this, unseen: share of the ruts hidden. */
  const RAID_WEATHER_IDS = ["thaw", "whiteout", "dust"];
  const RAID_SUMMER_GROUND = ["graded", "washboard", "rough", "whoops", "rocks", "jumps"];
  const RAID_WEATHER = {
    thaw: { id: "thaw", season: "summer", airC: [-99, 20], ground: ["graded", "washboard", "rough", "whoops", "jumps"],
      mod: { roughness: 2.2, roughnessLength: 2.5, features: 1, grip: 0.7 }, speed: { light4x4: 0.85, heavy: 0.8, sxs: 0.88 }, airK: -4, corner: 1, rivalRisk: 1.3 },
    whiteout: { id: "whiteout", season: "winter", airC: [-99, 99], ground: RAID_SUMMER_GROUND.concat(["iceHeaves", "ice", "snow"]),
      mod: { roughness: 1.3, roughnessLength: 1, features: 1.2, grip: 1 }, speed: { light4x4: 0.75, heavy: 0.75, sxs: 0.75 }, airK: -6, corner: 0.72, rivalRisk: 1.4 },
    dust: { id: "dust", season: "summer", airC: [19, 99], ground: RAID_SUMMER_GROUND,
      mod: { roughness: 1, roughnessLength: 1, features: 1, grip: 1 }, speed: { light4x4: 0.8, heavy: 0.8, sxs: 0.8 }, airK: 5, corner: 1, rivalRisk: 1.4, unseen: 0.8 }
  };
  const RAID_CLEAR = { roughness: 1, roughnessLength: 1, features: 1, grip: 1 };
  /* how often weather comes and where: a forecast on this share of mornings, its chance one of these, it turns between `from`
     and `to` of the stage, the forecast's window this wide; at each checkpoint the chance moves this share towards the truth */
  const RAID_WEATHER_ROLL = { forecast: 0.45, chances: [0.3, 0.6, 0.85], from: 0.25, to: 0.8, window: 0.2, update: { inside: 0.7, ahead: 0.5 } };
  const RAID_FORECAST_WORDS = [{ below: 0.5, word: "possible" }, { below: 0.8, word: "likely" }, { below: 2, word: "expected" }];

  /* ---------- night stages ----------
     The driver only goes as fast as the lamps let the truck stop (reaction, then braking at brakeShare of the grip), and the
     ruts outside the beam are hit at speed (they go into the ground the ride sim drives). Every truck has the same lamps. */
  const RAID_HEADLAMPS = { reach: 60, spread: 0.35 };
  const RAID_LAMPS = { bar: { reach: 110, spread: 0.75 }, spots: { reach: 190, spread: 0.3 } };
  const RAID_BEAM = {
    reach: Math.max(RAID_HEADLAMPS.reach, RAID_LAMPS.bar.reach, RAID_LAMPS.spots.reach),
    spread: Math.max(RAID_HEADLAMPS.spread, RAID_LAMPS.bar.spread, RAID_LAMPS.spots.spread)
  };
  const RAID_NIGHT = { reaction: 1, brakeShare: 0.6, airK: -4, rivalRisk: 1.3 };
  const RAID_RUTS_PER_KM = { graded: 1.2, washboard: 1, rough: 2.5, whoops: 1.5, rocks: 1.5, jumps: 1.5, iceHeaves: 1.5, ice: 0.5, snow: 1.5 };

  /* ---------- winter: corners, the ice road and the ice itself ----------
     Corner speed follows the square root of the grip; Steady on plain tyres takes the tightest corner with 10% in hand. Studs
     raise it; drivers use a quarter-power of that. The ice holds bearing × thickness² (Gold's rule); a truck near the wave's
     speed loads it up to about half as much again. Too much and it cracks: the crew backs off and takes the shore track. */
  const RAID_ICE_CORNERS = { margin: 1.1, gripPower: 0.5, studSpeed: 0.25, from: 0.15, to: 0.85, digOut: 20 * 60 };
  const RAID_ICE_ROAD = { thinFrom: 0.2, thinTo: 0.8, backOff: 30 * 60, shoreGround: "snow", shoreLength: 1.6 };
  const RAID_ICE = { bearing: 70000, waveDamping: 0.35, warnFrom: 0.85 };

  /* ---------- underside hits ----------
     strikes = rate(ground) × (km × pace × ride height + bottom-outs × perBottomOut); the guards take a share; one that gets
     through dents the oil pan, diff or fuel tank, which leaks until it's fixed. */
  const RAID_UNDER_PARTS = ["sump", "diff", "tank"];
  const RAID_UNDERSIDE = {
    perKm: { rocks: 0.06, rough: 0.012, whoops: 0.015, jumps: 0.008, iceHeaves: 0.004 },
    perBottomOut: 2,
    pace: { conserve: 0.6, steady: 1, push: 1.7 },
    heightPower: 1.5, heightLimits: [0.6, 2.5],
    guards: { noGuards: 0, skidPlates: 0.65, fullArmour: 0.93 },
    partShare: { sump: 0.4, diff: 0.35, tank: 0.25 },
    hitDamage: [0.35, 0.6],
    patchHours: { sump: 0.2, diff: 0.25, tank: 0.15 },
    patchWorse: 1,
    leakPerKm: { sump: 2, diff: 1.5, tank: 1.5 }
  };

  /* ---------- getting stuck, and the recovery kit ----------
     bogs = bogPerKm(ground, weather) × pace × class × weight² × pressure; hang-ups = hangPerKm(ground) × pace × class × ride
     height. Each time has a depth 0 to 1; the shovel digs out the shallow ones, the kit reaches deeper and works faster. Stuck
     past what's on board: the sweep truck tows it out and the stage is lost. */
  const RAID_STUCK_KINDS = ["bogged", "hungUp"];
  const RAID_RECOVERY = {
    bogPerKm: { snow: 0.0012 },
    weatherBog: { thaw: { graded: 0.0018, washboard: 0.0018, rough: 0.005, whoops: 0.005, jumps: 0.005 }, whiteout: { snow: 0.0012 }, dust: {} },
    hangPerKm: { rocks: 0.008, whoops: 0.003, jumps: 0.002, iceHeaves: 0.002 },
    pace: { conserve: 0.6, steady: 1, push: 1.5 },
    paceDepth: { conserve: 0.85, steady: 1, push: 1.2 },
    classBog: { light4x4: 1, heavy: 1.4, sxs: 0.7 },
    classHang: { light4x4: 1, heavy: 0.7, sxs: 1 },
    weightPower: 2, weightLimits: [0.6, 2],
    pressurePower: 0.7, pressureLimits: [0.6, 1.5],
    depthPower: 1.5,
    reach: { shovel: { bogged: 0.35, hungUp: 0.35 }, boards: { bogged: 0.75, hungUp: 0.5 }, jack: { bogged: 0.55, hungUp: 0.8 }, winch: { bogged: 1, hungUp: 1 } },
    minutes: { shovel: 40, boards: 22, jack: 20, winch: 12 },
    timeBase: 0.6,
    nylonBoards: 0.75, ropeWinch: 0.8,
    snowbank: { boards: 12 * 60, jack: 15 * 60, winch: 8 * 60 },
    jackFix: 0.85,
    sweepHours: 3, minHours: 2,
    unbroken: 0.95
  };

  /* ---------- stage highlights (only the show: never changes a result) ----------
     a clip is `seconds` long and starts `lead` before its busiest stretch, or `breakSeconds` when it ends on a break; it keeps
     `behind` and `ahead` metres of road round it for the 3D view */
  const RAID_CLIP = { seconds: 5, lead: 2, breakSeconds: 3.5, behind: 40, ahead: 75 };

  /* LONG_STAGE (ride.ts): a stage is cut into chunks of at most chunkLength; each drives the ground's sampleLength in full detail
     and works out the rest in restSteps pieces, the heat following the damping to heatFollowsDamping. */
  const RAID_LONG_STAGE = { chunkLength: 5000, heatFollowsDamping: 0.4, restSteps: 8 };
