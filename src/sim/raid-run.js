  /* =====================================================================
     RALLY RAID, THE RIDE ITSELF: in sim-late.js, not in the page. sim/raid.js keeps the tables (the test mules, the ground
     recipes, the damper oil).
     Translated from Bump Stop (Jxstrr0/BumpStop at f1dacb9, TypeScript to plain JS, number for number):
       raidExp … raidSCurve    src/sim/det.ts    maths built only from + − × ÷, sqrt and powers of two, so every phone gets
                                                 exactly the same answer (the built-in sin, exp and pow may differ in the last digit)
       raidRng                 src/sim/rng.ts    seeded random numbers (mulberry32), with named child streams (fork)
       raidProfile             src/sim/ground.ts a road built from a ground recipe and a seed: two rows of heights, one per wheel track
       raidRideParams …        src/sim/ride.ts   the ride model: body bounce, pitch and roll plus four wheels, 500 steps a second
     The ride model treats the truck as a body on four wheels. Between body and wheel sit the spring, the bump stop, the limit
     strap, the anti-roll bar and the damper; between wheel and road the tyre, which can only push, so wheels can leave the
     ground. Each step works out every force, moves everything a little, and turns the damper's work into heat in its oil.
     Hot oil damps less (fade), cold oil more: that comes out of raidDampMult, never a dice roll.
     Conventions: x is distance along the road, z is up. Pitch is positive nose up, roll positive left side up. Corners are
     0 front left, 1 front right, 2 rear left, 3 rear right. "Compression" is how far the wheel has moved up towards the body
     from ride height (negative = droop). Positions are measured from where the truck sits at rest on flat ground.
     No Math.random and no clock in here: the same seed always gives the same road and the same ride.
     tools/raid-parity.js checks every number against Bump Stop's own (tools/raid-golden.json).
     ===================================================================== */

  /* ---------- deterministic maths (det.ts) ---------- */
  const RAID_PI = 3.141592653589793;
  const RAID_DET = (function () {
    const LN2_HI = 6.93147180369123816490e-01, LN2_LO = 1.90821492927058770002e-10, INV_LN2 = 1.44269504088896338700e+00;
    const SQRT2 = 1.4142135623730951, SQRT1_2 = 0.7071067811865476;
    const HALF_PI_HI = 1.5707963267341256e+00;   // first 33 bits of pi/2
    const HALF_PI_LO = 6.0771005065061922e-11;   // pi/2 - HALF_PI_HI
    const INV_HALF_PI = 6.36619772367581382433e-01;
    // 2^-1022 .. 2^1023, built by exact doubling and halving
    const POW2 = new Float64Array(2046);
    POW2[1022] = 1;
    for (let k = 1; k <= 1023; k++) POW2[1022 + k] = POW2[1021 + k] * 2;
    for (let k = 1; k <= 1022; k++) POW2[1022 - k] = POW2[1023 - k] * 0.5;
    const E1 = 1, E2 = 1 / 2, E3 = 1 / 6, E4 = 1 / 24, E5 = 1 / 120, E6 = 1 / 720, E7 = 1 / 5040;
    const E8 = 1 / 40320, E9 = 1 / 362880, E10 = 1 / 3628800, E11 = 1 / 39916800, E12 = 1 / 479001600;
    function exp(x) {
      if (x > 709) return Infinity;
      if (x < -708) return 0;
      const k = Math.round(x * INV_LN2);
      const r = x - k * LN2_HI - k * LN2_LO;
      const p = 1 + r * (E1 + r * (E2 + r * (E3 + r * (E4 + r * (E5 + r * (E6 + r * (E7 + r * (E8 + r * (E9 + r * (E10 + r * (E11 + r * E12)))))))))));
      return p * POW2[k + 1022];
    }
    const L3 = 1 / 3, L5 = 1 / 5, L7 = 1 / 7, L9 = 1 / 9, L11 = 1 / 11, L13 = 1 / 13, L15 = 1 / 15, L17 = 1 / 17, L19 = 1 / 19;
    function log(x) {
      if (!(x > 0)) return x === 0 ? -Infinity : NaN;
      if (x === Infinity) return Infinity;
      let e = 0, m = x;
      while (m >= 65536) { m *= 1 / 65536; e += 16; }
      while (m < 1 / 65536) { m *= 65536; e -= 16; }
      while (m >= SQRT2) { m *= 0.5; e += 1; }
      while (m < SQRT1_2) { m *= 2; e -= 1; }
      const s = (m - 1) / (m + 1);
      const s2 = s * s;
      const p = 2 * s * (1 + s2 * (L3 + s2 * (L5 + s2 * (L7 + s2 * (L9 + s2 * (L11 + s2 * (L13 + s2 * (L15 + s2 * (L17 + s2 * L19)))))))));
      return e * LN2_HI + (p + e * LN2_LO);
    }
    // a to the power b for a > 0. For small whole-number exponents use powInt, which is exact.
    function pow(a, b) {
      if (a === 0) return b > 0 ? 0 : Infinity;
      return exp(b * log(a));
    }
    // a to a whole-number power by repeated multiplication (negative powers divide)
    function powInt(a, n) {
      let r = 1;
      const k = n < 0 ? -n : n;
      for (let i = 0; i < k; i++) r *= a;
      return n < 0 ? 1 / r : r;
    }
    const S3 = -1 / 6, S5 = 1 / 120, S7 = -1 / 5040, S9 = 1 / 362880, S11 = -1 / 39916800, S13 = 1 / 6227020800, S15 = -1 / 1307674368000;
    const C2 = -1 / 2, C4 = 1 / 24, C6 = -1 / 720, C8 = 1 / 40320, C10 = -1 / 3628800, C12 = 1 / 479001600, C14 = -1 / 87178291200, C16 = 1 / 20922789888000;
    function sinPoly(r) {
      const r2 = r * r;
      return r + r * r2 * (S3 + r2 * (S5 + r2 * (S7 + r2 * (S9 + r2 * (S11 + r2 * (S13 + r2 * S15))))));
    }
    function cosPoly(r) {
      const r2 = r * r;
      return 1 + r2 * (C2 + r2 * (C4 + r2 * (C6 + r2 * (C8 + r2 * (C10 + r2 * (C12 + r2 * (C14 + r2 * C16)))))));
    }
    function sin(x) {
      const q = Math.round(x * INV_HALF_PI);
      const r = x - q * HALF_PI_HI - q * HALF_PI_LO;
      const k = ((q % 4) + 4) % 4;
      return k === 0 ? sinPoly(r) : k === 1 ? cosPoly(r) : k === 2 ? -sinPoly(r) : -cosPoly(r);
    }
    function cos(x) {
      const q = Math.round(x * INV_HALF_PI);
      const r = x - q * HALF_PI_HI - q * HALF_PI_LO;
      const k = ((q % 4) + 4) % 4;
      return k === 0 ? cosPoly(r) : k === 1 ? -sinPoly(r) : k === 2 ? -cosPoly(r) : sinPoly(r);
    }
    const SQRT3 = 1.7320508075688772, TAN_PI_12 = 0.2679491924311227, PI_6 = 0.5235987755982988, PI_2 = 1.5707963267948966;
    const A3 = -1 / 3, A5 = 1 / 5, A7 = -1 / 7, A9 = 1 / 9, A11 = -1 / 11, A13 = 1 / 13, A15 = -1 / 15;
    const A17 = 1 / 17, A19 = -1 / 19, A21 = 1 / 21, A23 = -1 / 23, A25 = 1 / 25;
    function atan(x) {
      let sign = 1;
      if (x < 0) { x = -x; sign = -1; }
      let base = 0, inverted = false;
      if (x > 1) { x = 1 / x; inverted = true; }
      if (x > TAN_PI_12) { x = (x * SQRT3 - 1) / (x + SQRT3); base = PI_6; }
      const x2 = x * x;
      let a = x + x * x2 * (A3 + x2 * (A5 + x2 * (A7 + x2 * (A9 + x2 * (A11 + x2 * (A13 + x2 * (A15 + x2 * (A17 + x2 * (A19 + x2 * (A21 + x2 * (A23 + x2 * A25)))))))))));
      a += base;
      if (inverted) a = PI_2 - a;
      return sign * a;
    }
    function atan2(y, x) {
      if (x > 0) return atan(y / x);
      if (x < 0) return y >= 0 ? atan(y / x) + RAID_PI : atan(y / x) - RAID_PI;
      return y > 0 ? PI_2 : y < 0 ? -PI_2 : 0;
    }
    // smooth S-curve from 0 to 1 with s(0) = 0.5, using only + - * /
    function sCurve(x) { return 0.5 + (0.5 * x) / (1 + (x < 0 ? -x : x)); }
    return { exp: exp, log: log, pow: pow, powInt: powInt, sin: sin, cos: cos, atan: atan, atan2: atan2, sCurve: sCurve };
  })();
  /* the maths helpers as one object, for tools/raid-parity.js (the page's export takes functions only) */
  function raidMaths() { return RAID_DET; }
  const raidExp = RAID_DET.exp, raidLog = RAID_DET.log, raidPow = RAID_DET.pow, raidPowInt = RAID_DET.powInt, raidSin = RAID_DET.sin, raidCos = RAID_DET.cos, raidAtan = RAID_DET.atan, raidAtan2 = RAID_DET.atan2, raidSCurve = RAID_DET.sCurve;

  /* ---------- seeded random numbers (rng.ts) ----------
     mulberry32: the whole generator state is one uint32 (r.state), so it saves as a plain number. raidRng(seed) makes one;
     next() is [0, 1), range(min, max), int(min, max) inclusive, chance(p), pick(items), weighted([{ item, weight }]),
     shuffle(items) into a new array, and fork(label): an independent child stream from this one's state and a label, without
     moving this one, so adding a draw in one system doesn't shift every other system's results. */
  function raidRng(seed) {
    let s = seed >>> 0;
    const r = {
      get state() { return s; },
      nextU32() {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return (t ^ (t >>> 14)) >>> 0;
      },
      next() { return r.nextU32() / 4294967296; },
      range(min, max) { return min + (max - min) * r.next(); },
      int(min, max) {
        if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) throw new RangeError("raidRng.int: bad range [" + min + ", " + max + "]");
        return min + Math.floor(r.next() * (max - min + 1));
      },
      chance(p) { return r.next() < p; },
      pick(items) {
        if (items.length === 0) throw new RangeError("raidRng.pick: empty array");
        return items[r.int(0, items.length - 1)];
      },
      weighted(items) {
        let total = 0;
        for (const it of items) { if (it.weight < 0) throw new RangeError("raidRng.weighted: negative weight"); total += it.weight; }
        if (total <= 0) throw new RangeError("raidRng.weighted: weights sum to 0");
        let roll = r.next() * total;
        for (const it of items) { roll -= it.weight; if (roll < 0) return it.item; }
        return items[items.length - 1].item;
      },
      shuffle(items) {
        const out = items.slice();
        for (let i = out.length - 1; i > 0; i--) { const j = r.int(0, i), tmp = out[i]; out[i] = out[j]; out[j] = tmp; }
        return out;
      },
      fork(label) { return raidRng(raidHash(label) ^ s); }
    };
    return r;
  }
  /* FNV-1a 32-bit hash: stable seeds from strings */
  function raidHash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }

  /* ---------- the road (ground.ts) ----------
     A profile is two rows of heights, one per wheel track (left and right), sampled every RAID_SIM.profileStep metres:
     { ground, step, length, left, right, grip? } (grip: weather's change to the tyres' grip here, missing means 1). */
  const RAID_TWO_PI = 2 * RAID_PI;
  /* road height under one track at distance x, straight-line between samples; off the ends it stays at the end height */
  function raidHeightAt(track, step, x) {
    const last = track.length - 1, f = x / step;
    if (f <= 0) return track[0];
    if (f >= last) return track[last];
    const i = Math.floor(f), a = track[i];
    return a + (track[i + 1] - a) * (f - i);
  }
  function raidPick(rng, r) { return rng.range(r[0], r[1]); }
  /* smoothed random ripples with a given RMS height, run forward and back through a one-step filter */
  function raidRough(rng, n, step, rms, length) {
    const out = new Float64Array(n);
    if (rms <= 0) return out;
    // one draw per sample is enough: the smoothing below turns it into gentle ripples
    for (let i = 0; i < n; i++) out[i] = 2 * rng.next() - 1;
    const a = raidExp(-step / length);
    let y = 0;
    for (let i = 0; i < n; i++) { y = a * y + (1 - a) * out[i]; out[i] = y; }
    y = 0;
    for (let i = n - 1; i >= 0; i--) { y = a * y + (1 - a) * out[i]; out[i] = y; }
    let sum = 0;
    for (let i = 0; i < n; i++) sum += out[i] * out[i];
    const now = Math.sqrt(sum / n), scale = now > 0 ? rms / now : 0;
    for (let i = 0; i < n; i++) out[i] = out[i] * scale;
    return out;
  }
  /* a smooth hump from 0 up to 1 and back to 0 over u in [0, 1]; a smooth rise from 0 to 1 */
  function raidHump(u) { return 0.5 - 0.5 * raidCos(RAID_TWO_PI * u); }
  function raidRise(u) { return 0.5 - 0.5 * raidCos(RAID_PI * u); }
  /* add h(u) over [x0, x0 + len] to a track, where u runs 0 to 1 */
  function raidStamp(track, step, x0, len, h) {
    const i0 = Math.max(0, Math.ceil(x0 / step)), i1 = Math.min(track.length - 1, Math.floor((x0 + len) / step));
    for (let i = i0; i <= i1; i++) { const u = (i * step - x0) / len; track[i] = track[i] + h(u); }
  }
  /* Build `length` metres of road from a recipe (a RAID_GROUND id) with a raidRng. Each layer draws from its own named stream,
     so adding a layer to a recipe never moves another layer's bumps. Weather (`mod`: { roughness, roughnessLength, features,
     grip, ruts? }, every number a multiplier, ruts = unseen ruts per km) scales the base roughness and every feature's height,
     and the grip. It draws nothing extra from the seed (but the ruts, on their own stream and only when there are some), so the
     same road in a dust storm has the same bumps, only bigger. */
  function raidProfile(ground, length, rng, mod) {
    const recipe = RAID_GROUND[ground], step = RAID_SIM.profileStep;
    const n = Math.max(2, Math.floor(length / step) + 1);
    const left = new Float64Array(n), right = new Float64Array(n);
    const feat = mod && mod.features != null ? mod.features : 1;
    const rms = recipe.roughness * (mod && mod.roughness != null ? mod.roughness : 1);
    const ripple = recipe.roughnessLength * (mod && mod.roughnessLength != null ? mod.roughnessLength : 1);

    // base roughness: a shared layer plus each side's own, mixed by trackLink
    const shared = raidRough(rng.fork("rough-shared"), n, step, rms, ripple);
    const ownL = raidRough(rng.fork("rough-left"), n, step, rms, ripple);
    const ownR = raidRough(rng.fork("rough-right"), n, step, rms, ripple);
    const k = recipe.trackLink, kOwn = Math.sqrt(1 - k * k);
    for (let i = 0; i < n; i++) { left[i] = k * shared[i] + kOwn * ownL[i]; right[i] = k * shared[i] + kOwn * ownR[i]; }

    if (recipe.washboard) {
      const w = recipe.washboard, r = rng.fork("washboard");
      const baseLength = raidPick(r, w.wavelength), baseAmp = raidPick(r, w.amplitude) * feat;
      // the wavelength and depth wander slowly along the road
      const drift = raidRough(r.fork("drift"), n, step, 1, w.wanderLength);
      const depth = raidRough(r.fork("depth"), n, step, 1, w.depthLength);
      let phase = r.range(0, RAID_TWO_PI);
      for (let i = 0; i < n; i++) {
        const lambda = baseLength * (1 + w.wander * drift[i]);
        phase += (RAID_TWO_PI * step) / lambda;
        const amp = baseAmp * (1 + w.depthWobble * depth[i]);
        const h = amp * raidSin(phase);
        left[i] = left[i] + h; right[i] = right[i] + h;
      }
    }

    if (recipe.whoops) {
      const w = recipe.whoops, r = rng.fork("whoops");
      // start part-way through a gap, so short and long sections get the same whoops per km on average
      let x = r.range(0, (w.gap[0] + w.gap[1]) / 2);
      while (x < length) {
        const count = Math.round(raidPick(r, w.perSet));
        for (let j = 0; j < count && x < length; j++) {
          const len = raidPick(r, w.length), h = raidPick(r, w.height) * feat;
          raidStamp(left, step, x, len, u => h * raidHump(u));
          raidStamp(right, step, x + r.range(-w.stagger, w.stagger), len, u => h * raidHump(u));
          x += len;
        }
        x += raidPick(r, w.gap);
      }
    }

    if (recipe.rocks) {
      const w = recipe.rocks, r = rng.fork("rocks");
      const count = Math.round((w.per100m * length) / 100);
      for (let j = 0; j < count; j++) {
        const x = r.range(0, length), len = raidPick(r, w.length), h = raidPick(r, w.height) * feat;
        // rocks are steep-sided: a hump squared
        const shape = u => { const s = raidSin(RAID_PI * u); return h * s * s; };
        if (r.chance(w.bothTracks)) { raidStamp(left, step, x, len, shape); raidStamp(right, step, x, len, shape); }
        else raidStamp(r.chance(0.5) ? left : right, step, x, len, shape);
      }
    }

    if (recipe.jumps) {
      const w = recipe.jumps, r = rng.fork("jumps");
      // start part-way through a gap, so short and long sections get the same jumps per km on average
      let x = r.range(0, (w.spacing[0] + w.spacing[1]) / 2);
      while (x < length) {
        const up = raidPick(r, w.runUp), h = raidPick(r, w.height) * feat, top = raidPick(r, w.top), drop = raidPick(r, w.drop);
        const total = up + top + drop;
        const shape = u => {
          const d = u * total;
          if (d < up) return h * raidRise(d / up);
          if (d < up + top) return h;
          return h * (1 - raidRise((d - up - top) / drop));
        };
        raidStamp(left, step, x, total, shape);
        raidStamp(right, step, x, total, shape);
        x += total + raidPick(r, w.spacing);
      }
    }

    if (recipe.heaves) {
      const w = recipe.heaves, r = rng.fork("heaves");
      const count = Math.round((w.per100m * length) / 100);
      for (let j = 0; j < count; j++) {
        const x = r.range(0, length), len = raidPick(r, w.length), h = raidPick(r, w.height) * feat, crack = raidPick(r, w.crack) * feat;
        const up = r.chance(w.stepUp), at = w.crackAt;
        // A broad lump with a crack in it. Usually the slab before the crack is lifted a little more, so the wheel drops off a
        // sharp step part-way over; a step-up crack lifts the slab after it instead, so the tyre hits the edge.
        const shape = up
          ? u => h * raidHump(u) + (u >= at ? crack * (1 - raidRise((u - at) / (1 - at))) : 0)
          : u => h * raidHump(u) + (u < at ? crack * raidRise(u / at) : 0);
        if (r.chance(w.oneTrack)) raidStamp(r.chance(0.5) ? left : right, step, x, len, shape);
        else { raidStamp(left, step, x, len, shape); raidStamp(right, step, x, len, shape); }
      }
    }

    // Unseen ruts, at night or in a dust storm: their own stream, and only drawn when there are some, so every daytime road
    // stays exactly as it was.
    if (mod && mod.ruts && mod.ruts > 0) {
      const r = rng.fork("night-ruts");
      const expected = (mod.ruts * length) / 1000;
      // a whole number of ruts, with the part left over as a chance of one more: right on average on short samples
      const count = Math.floor(expected) + (r.chance(expected - Math.floor(expected)) ? 1 : 0);
      for (let j = 0; j < count; j++) {
        const x = r.range(0, length), len = raidPick(r, RAID_RUT.length), d = raidPick(r, RAID_RUT.depth);
        // steep sides and a flat bottom: down into the road, and a hard edge to climb out over
        const shape = u => -d * Math.min(1, RAID_RUT.edge * raidSin(RAID_PI * u));
        if (r.chance(RAID_RUT.bothTracks)) { raidStamp(left, step, x, len, shape); raidStamp(right, step, x, len, shape); }
        else raidStamp(r.chance(0.5) ? left : right, step, x, len, shape);
      }
    }

    // fade the ground in and out at both ends so every section starts and ends level
    const taper = Math.min(RAID_SIM.profileTaper, length / 4);
    for (let i = 0; i < n; i++) {
      const x = i * step, edge = x < taper ? x / taper : x > length - taper ? (length - x) / taper : 1;
      if (edge < 1) { const e = raidRise(edge < 0 ? 0 : edge); left[i] = left[i] * e; right[i] = right[i] * e; }
    }

    const out = { ground: ground, step: step, length: (n - 1) * step, left: left, right: right };
    if (mod && mod.grip !== 1) out.grip = mod.grip;
    return out;
  }
  /* Lay a built tabletop jump (raidTableMarks in sim/raid.js) on top of a profile, across both tracks: an entry curve up to the
     face's slope, a straight face to the lip, a flat top and a straight landing back down. The ground's own roughness stays on top. */
  function raidStampTable(profile, j) {
    const m = raidTableMarks(j), lip = m.lip, topEnd = m.topEnd, landEnd = m.landEnd;
    const curveTop = (j.slope * j.entry) / 2;
    const heightAtX = x => {
      const d = x - j.at;
      if (d <= 0 || x >= landEnd) return 0;
      if (d < j.entry) return (j.slope * d * d) / (2 * j.entry);
      if (x < lip) return curveTop + j.slope * (d - j.entry);
      if (x < topEnd) return j.height;
      return j.height * (1 - (x - topEnd) / j.landing);
    };
    const n = profile.left.length;
    for (let i = 0; i < n; i++) {
      const h = heightAtX(i * profile.step);
      if (h === 0) continue;
      profile.left[i] = profile.left[i] + h;
      profile.right[i] = profile.right[i] + h;
    }
  }

  /* ---------- the ride model (ride.ts) ---------- */
  const RAID_CORNERS = 4, RAID_DT = 1 / RAID_SIM.stepsPerSecond, RAID_G = RAID_SIM.gravity;
  /* Fixed numbers for one truck (a RAID_MULES entry, or one built from parts), worked out once. Arrays are per corner:
     cornerX forward of the centre of mass, cornerY left of the centre line (m); staticCompression the spring's sag and staticTire
     the tyre's squash at rest (m); bumpTravel and droopTravel from each corner's own ride height (both corners of an axle match
     unless the load leans the truck, cgLeft: then the low side has less bump travel and more droop); barRest the anti-roll bar's
     twist at rest (a leaning truck sits with its bars wound up a little); bumpStopStart where the bump stop starts, as
     compression (m); bumpStopRise its extra stiffness that grows with squash (N/m²). */
  function raidRideParams(setup) {
    const a = setup.cgToFront, b = setup.cgToRear, w = setup.track / 2, y = setup.cgLeft != null ? setup.cgLeft : 0;
    const axle = [setup.front, setup.front, setup.rear, setup.rear];
    // each front corner carries the body's weight times b / (a + b), split two ways; the rear the rest
    const axleCorner = [0, 1, 2, 3].map(i => (setup.sprungMass * RAID_G * (i < 2 ? b : a)) / (a + b) / 2);
    // a centre of mass off to the left puts more on the left wheels: each axle's share leans by y / w
    const lean = axleCorner.map((f, i) => (i % 2 === 0 ? 1 : -1) * ((f * y) / w));
    const cornerLoad = axleCorner.map((f, i) => f + lean[i]);
    // the springs and the anti-roll bar share the lean between them: the bar takes k_bar·twist each side
    const twist = axle.map((ax, i) => (2 * lean[i]) / (ax.springRate + 2 * ax.antiRollRate));
    // (a level truck keeps its travel exactly as set)
    const lift = (base, i, sign) => { const d = twist[i]; return d === 0 ? base : Math.max(RAID_LEAN.minTravel, base + (sign * d) / 2); };
    const bumpTravel = axle.map((ax, i) => lift(ax.bumpTravel, i, -1));
    const droopTravel = axle.map((ax, i) => lift(ax.droopTravel, i, 1));
    return {
      setup: setup,
      sprungMass: setup.sprungMass,
      pitchInertia: setup.pitchInertia,
      rollInertia: setup.rollInertia,
      cornerX: [a, a, -b, -b],
      cornerY: [w - y, -w - y, w - y, -w - y],
      axle: axle,
      damper: axle.map(ax => ax.damper),
      staticCompression: axle.map((ax, i) => (cornerLoad[i] - ax.antiRollRate * twist[i]) / ax.springRate),
      staticTire: axle.map((ax, i) => (cornerLoad[i] + ax.unsprungMass * RAID_G) / ax.tireRate),
      bumpTravel: bumpTravel,
      droopTravel: droopTravel,
      barRest: twist,
      bumpStopStart: axle.map((ax, i) => bumpTravel[i] - ax.bumpStopLength),
      bumpStopRise: axle.map(ax => (ax.bumpStopRate * (ax.bumpStopProgression - 1)) / (2 * ax.bumpStopLength))
    };
  }
  /* Everything that changes from step to step: plain numbers, so a run can be saved and carried on exactly.
     t (s), x (centre of mass along the section, m), body bounce z / vz, pitch / vPitch, roll / vRoll, each wheel's height and
     speed, the road under each wheel last step (roadPrev), damper oil temperature per corner (K), whether each corner has hit
     its hard limit and not yet come back off the bump stop (to count each bottoming once), and the outside air (K).
     A truck at rest on flat ground, oil at oilTemp (default: the air temperature). */
  function raidRest(airTemp, oilTemp) {
    const o = oilTemp == null ? airTemp : oilTemp;
    return { t: 0, x: 0, z: 0, vz: 0, pitch: 0, vPitch: 0, roll: 0, vRoll: 0, wheelZ: [0, 0, 0, 0], wheelV: [0, 0, 0, 0], roadPrev: [0, 0, 0, 0], oilTemp: [o, o, o, o], bottomed: [false, false, false, false], airTemp: airTemp };
  }
  function raidCloneState(s) {
    return Object.assign({}, s, { wheelZ: s.wheelZ.slice(), wheelV: s.wheelV.slice(), roadPrev: s.roadPrev.slice(), oilTemp: s.oilTemp.slice(), bottomed: s.bottomed.slice() });
  }
  /* Running totals for a stretch of driving: steps, time, distance, the heat each damper made (J), its peak oil temperature,
     the lowest damping multiplier seen (1 = as set, below 1 = fading), times each corner hit its hard limit, the most
     compression and droop seen (m), the biggest push between body and wheel (spring, bump stop and hard limit, N), and the
     time with all four tyres off the ground (s). */
  function raidEmptyStats() {
    return { steps: 0, time: 0, distance: 0, damperEnergy: [0, 0, 0, 0], peakTemp: [0, 0, 0, 0], minDamping: [Infinity, Infinity, Infinity, Infinity], bottomOuts: [0, 0, 0, 0], peakCompression: [0, 0, 0, 0], peakDroop: [0, 0, 0, 0], peakLoad: [0, 0, 0, 0], airTime: 0 };
  }
  /* What each corner felt on one step, for the wear model (a later PR): strut = everything between body and wheel together
     (what the mounts carry, N, + = squashing), hardStop = the metal-to-metal part of it while bottomed, tire = the tyre pushing up
     on the wheel (0 = in the air), tireSquash (m), compression (m, + = up towards the body). */
  function raidEmptyForces() {
    return { strut: [0, 0, 0, 0], hardStop: [0, 0, 0, 0], tire: [0, 0, 0, 0], tireSquash: [0, 0, 0, 0], compression: [0, 0, 0, 0] };
  }
  function raidAxleOf(setup, corner) { return corner < 2 ? setup.front : setup.rear; }
  /* How hard a damper damps at this oil temperature, against how it was set (1 at 40 °C). Below 1 is fade; above 1 cold, stiff oil. */
  function raidDampMult(oilTemp, damper) {
    const O = RAID_DAMPER_OIL;
    // a spool valve's ports care less how thick the oil is (oilSense below 1)
    const sense = damper.oilSense != null ? damper.oilSense : 1;
    let m = raidExp(-O.viscositySlope * sense * (oilTemp - O.referenceTemp));
    // below freezing the oil thickens faster
    if (oilTemp < O.coldFrom) m *= raidExp(O.coldSlope * sense * (O.coldFrom - oilTemp));
    const foam = (oilTemp - damper.aerationTemp) / O.aerationSpan;
    if (foam > 0) m *= 1 - (1 - O.aerationFloor) * (foam > 1 ? 1 : foam);
    if (m > O.maxMultiplier) m = O.maxMultiplier;
    if (m < O.minMultiplier) m = O.minMultiplier;
    return m;
  }
  /* damper force for a shaft speed (m/s, compression positive), before the oil temperature */
  function raidDamperForce(speed, d) {
    if (speed >= 0) return speed <= d.knee ? d.compLow * speed : d.compLow * d.knee + d.compHigh * (speed - d.knee);
    const s = -speed;
    return -(s <= d.knee ? d.rebLow * s : d.rebLow * d.knee + d.rebHigh * (s - d.knee));
  }
  /* Position-sensitive damping: how hard the damper damps at this point in the travel, as a share of its setting. c is
     compression from ride height (m, + is up), v the shaft speed (+ is compression). 1 for a damper that damps the same all the
     way through. Both kinds firm compression near the bump end and rebound near the droop end: spool valves (d.position) with a
     smooth climb (the square of how far into the end zone the wheel is), bypass tubes (d.zones) in flat steps (raidBypass). */
  function raidPosScale(c, v, d, bumpTravel, droopTravel) {
    const pd = d.position, z = d.zones;
    if (!pd && !z) return 1;
    // how far out the wheel is, as a share of the travel on the side that firms up for this stroke
    let out = 0;
    if (v > 0) out = bumpTravel > 0 ? c / bumpTravel : 0;
    else if (v < 0) out = droopTravel > 0 ? -c / droopTravel : 0;
    if (z) return raidBypass(out, z);
    if (pd.zone <= 0) return pd.mid;
    let into = (out - (1 - pd.zone)) / pd.zone;
    if (into <= 0) return pd.mid;
    if (into > 1) into = 1;
    return pd.mid + (pd.end - pd.mid) * into * into;
  }
  /* bypass damping at `out`, the share of the travel from ride height (0) to the end (1, and beyond on the bump stop). Starts at
     mid; each tube's step eases in over `port` (smoothstep, so the force has no corner) and then holds. */
  function raidBypass(out, z) {
    let k = z.mid;
    for (const step of z.steps) {
      let t = z.port > 0 ? (out - step.from) / z.port : out >= step.from ? 1 : 0;
      if (t <= 0) break;
      if (t > 1) t = 1;
      k += (step.scale - k) * t * t * (3 - 2 * t);
      if (t < 1) break;
    }
    return k;
  }
  /* heat each damper sheds per kelvin above the air at this road speed (W/K) */
  function raidCooling(d, speed) { return d.coolStill + d.coolPerSpeed * speed; }
  /* The road as a tyre feels it at distance x: the average of the heights at the back, middle and front of its footprint, so it
     partly swallows bumps shorter than the footprint. */
  function raidRoadUnder(profile, corner, x, footprint) {
    const track = corner % 2 === 0 ? profile.left : profile.right, half = footprint / 2;
    return (raidHeightAt(track, profile.step, x - half) + raidHeightAt(track, profile.step, x) + raidHeightAt(track, profile.step, x + half)) / 3;
  }
  /* put the truck at the start of a section: rear axle on the first metre, the road under each wheel noted */
  function raidEnter(s, p, profile) {
    s.x = p.setup.cgToRear;
    for (let i = 0; i < RAID_CORNERS; i++) s.roadPrev[i] = raidRoadUnder(profile, i, s.x + p.cornerX[i], p.axle[i].footprint);
  }
  // scratch space for one step, reused so the hot loop makes no garbage
  const raidComp = [0, 0, 0, 0], raidCompSpeed = [0, 0, 0, 0];
  /* Move the truck one step (1/500 s) along `profile` at `speed` (m/s). Changes s in place. Adds to `stats` if given, and fills
     in `forces` if given. */
  function raidStep(s, p, profile, speed, stats, forces) {
    const comp = raidComp, compSpeed = raidCompSpeed, DT = RAID_DT, G = RAID_G;
    // where each corner of the body is, and how fast it moves
    for (let i = 0; i < RAID_CORNERS; i++) {
      const cx = p.cornerX[i], cy = p.cornerY[i];
      const bodyZ = s.z + cx * s.pitch + cy * s.roll, bodyV = s.vz + cx * s.vPitch + cy * s.vRoll;
      comp[i] = s.wheelZ[i] - bodyZ;
      compSpeed[i] = s.wheelV[i] - bodyV;
    }
    let bodyForce = 0, pitchMoment = 0, rollMoment = 0, wheelsDown = 0;
    for (let i = 0; i < RAID_CORNERS; i++) {
      const ax = p.axle[i], dm = p.damper[i], c = comp[i], v = compSpeed[i], bump = p.bumpTravel[i], droop = p.droopTravel[i];
      // spring: pushes while it is still compressed at all (a coil can fall loose at full droop)
      const springLen = p.staticCompression[i] + c;
      let load = springLen > 0 ? ax.springRate * springLen : 0;
      // limit strap at full droop pulls the wheel back up
      if (c < -droop) load -= ax.limitStrapRate * (-droop - c);
      // bump stop: soft at first touch, stiffer as it squashes
      const e = c - p.bumpStopStart[i];
      if (e > 0) {
        load += ax.bumpStopRate * e + p.bumpStopRise[i] * e * e;
        // a hydraulic stop also damps while it's being squashed, biting fully once the piston is `engage` in
        const bsd = ax.bumpStopDamping || 0;
        if (bsd > 0 && v > 0) load += bsd * v * (e < RAID_BUMP_STOP.engage ? e / RAID_BUMP_STOP.engage : 1);
      }
      // hard limit: metal to metal. Bottoming out.
      const hard = c - bump, hardForce = hard > 0 ? ax.hardStopRate * hard : 0;
      if (hard > 0) {
        load += hardForce;
        if (!s.bottomed[i]) { s.bottomed[i] = true; if (stats) stats.bottomOuts[i] = stats.bottomOuts[i] + 1; }
      } else if (s.bottomed[i] && e < 0) {
        // count the next bottoming only once the wheel has come back off the bump stop, so one hard landing that rattles on the
        // limit counts once
        s.bottomed[i] = false;
      }
      // anti-roll bar: resists the left and right wheels on one axle moving differently (plus any twist it holds at rest on a
      // leaning truck)
      const other = i % 2 === 0 ? i + 1 : i - 1;
      const bar = ax.antiRollRate * (c - comp[other] + p.barRest[i]);
      // damper: force from shaft speed, scaled by how thin the oil is right now; spool-valve and bypass dampers also damp by
      // where the wheel is in its travel
      const temp = s.oilTemp[i], mult = raidDampMult(temp, dm);
      const damp = raidDamperForce(v, dm) * mult * (dm.position || dm.zones ? raidPosScale(c, v, dm, bump, droop) : 1);
      const power = damp * v; // always >= 0: a damper only ever turns motion into heat
      const strut = load + bar + damp; // pushes the body up and the wheel down
      // tyre: a stiff spring that can only push, so the wheel can leave the ground
      const road = raidRoadUnder(profile, i, s.x + p.cornerX[i], ax.footprint);
      const roadV = (road - s.roadPrev[i]) / DT;
      s.roadPrev[i] = road;
      const squash = p.staticTire[i] + road - s.wheelZ[i];
      let tire = 0;
      if (squash > 0) {
        tire = ax.tireRate * squash + ax.tireDamping * (roadV - s.wheelV[i]);
        if (tire < 0) tire = 0;
        wheelsDown++;
      }
      // wheel: tyre pushes up, strut pushes down, gravity pulls down
      const wheelAcc = (tire - strut) / ax.unsprungMass - G;
      s.wheelV[i] = s.wheelV[i] + wheelAcc * DT;
      bodyForce += strut;
      pitchMoment += strut * p.cornerX[i];
      rollMoment += strut * p.cornerY[i];
      // heat: the damper's work goes into the oil; air flowing past takes some away
      const cool = raidCooling(dm, speed) * (temp - s.airTemp);
      s.oilTemp[i] = temp + ((power - cool) * DT) / dm.heatCapacity;
      if (forces) {
        forces.strut[i] = strut; forces.hardStop[i] = hardForce; forces.tire[i] = tire;
        forces.tireSquash[i] = squash > 0 ? squash : 0; forces.compression[i] = c;
      }
      if (stats) {
        stats.damperEnergy[i] = stats.damperEnergy[i] + power * DT;
        if (temp > stats.peakTemp[i]) stats.peakTemp[i] = temp;
        if (mult < stats.minDamping[i]) stats.minDamping[i] = mult;
        if (c > stats.peakCompression[i]) stats.peakCompression[i] = c;
        if (-c > stats.peakDroop[i]) stats.peakDroop[i] = -c;
        if (load > stats.peakLoad[i]) stats.peakLoad[i] = load;
      }
    }
    // body: semi-implicit Euler (new speeds first, then positions from the new speeds), which stays stable at 500 Hz
    s.vz += (bodyForce / p.sprungMass - G) * DT;
    s.vPitch += (pitchMoment / p.pitchInertia) * DT;
    s.vRoll += (rollMoment / p.rollInertia) * DT;
    s.z += s.vz * DT;
    s.pitch += s.vPitch * DT;
    s.roll += s.vRoll * DT;
    for (let i = 0; i < RAID_CORNERS; i++) s.wheelZ[i] = s.wheelZ[i] + s.wheelV[i] * DT;
    s.x += speed * DT;
    s.t += DT;
    if (stats) {
      stats.steps++;
      stats.time += DT;
      stats.distance += speed * DT;
      if (wheelsDown === 0) stats.airTime += DT;
    }
  }
  /* Drive one whole section, from the rear axle on its start to the front axle on its end, at opts.speed (m/s). opts.traceEvery:
     record a trace sample ({ t, x, oilTemp, compression }) every this many steps (0 or missing = no trace). Returns { stats, trace }. */
  function raidDrive(s, p, profile, opts) {
    raidEnter(s, p, profile);
    const stats = raidEmptyStats(), trace = [];
    const usable = profile.length - p.setup.cgToFront - p.setup.cgToRear;
    const steps = opts.speed > 0 ? Math.max(0, Math.floor(usable / (opts.speed * RAID_DT))) : 0;
    const every = opts.traceEvery || 0;
    for (let n = 0; n < steps; n++) {
      raidStep(s, p, profile, opts.speed, stats);
      if (every > 0 && n % every === 0) trace.push({ t: s.t, x: s.x, oilTemp: s.oilTemp.slice(), compression: raidComp.slice() });
    }
    for (let i = 0; i < RAID_CORNERS; i++) if (stats.minDamping[i] === Infinity) stats.minDamping[i] = 1;
    return { stats: stats, trace: trace };
  }
  /* Mechanical energy (J): movement, height, and everything springy (springs, bump stops, straps, anti-roll bars, tyres). Heat is
     not included, so with the dampers working this only ever drains away. */
  function raidEnergy(s, p, profile) {
    let e = 0.5 * p.sprungMass * s.vz * s.vz + 0.5 * p.pitchInertia * s.vPitch * s.vPitch + 0.5 * p.rollInertia * s.vRoll * s.vRoll + p.sprungMass * RAID_G * s.z;
    const c = [];
    for (let i = 0; i < RAID_CORNERS; i++) c[i] = s.wheelZ[i] - (s.z + p.cornerX[i] * s.pitch + p.cornerY[i] * s.roll);
    for (let i = 0; i < RAID_CORNERS; i++) {
      const ax = p.axle[i], ci = c[i], wv = s.wheelV[i];
      e += 0.5 * ax.unsprungMass * wv * wv + ax.unsprungMass * RAID_G * s.wheelZ[i];
      const len = p.staticCompression[i] + ci;
      if (len > 0) e += 0.5 * ax.springRate * len * len;
      const droop = p.droopTravel[i];
      if (ci < -droop) e += 0.5 * ax.limitStrapRate * (-droop - ci) * (-droop - ci);
      const bs = ci - p.bumpStopStart[i];
      if (bs > 0) e += 0.5 * ax.bumpStopRate * bs * bs + (p.bumpStopRise[i] * bs * bs * bs) / 3;
      const hard = ci - p.bumpTravel[i];
      if (hard > 0) e += 0.5 * ax.hardStopRate * hard * hard;
      if (i % 2 === 0) { const diff = ci - c[i + 1] + p.barRest[i]; e += 0.5 * ax.antiRollRate * diff * diff; }
      const road = raidRoadUnder(profile, i, s.x + p.cornerX[i], ax.footprint);
      const squash = p.staticTire[i] + road - s.wheelZ[i];
      if (squash > 0) e += 0.5 * ax.tireRate * squash * squash;
    }
    return e;
  }
