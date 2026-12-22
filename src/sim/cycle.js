  /* =====================================================================
     8c.  THE CYLINDER, DEGREE BY DEGREE (since 1.76.202.0)
          One cylinder is followed through compression, burn and expansion in small steps of crank angle: the piston
          sets the volume (rod length included), a Wiebe curve feeds the heat in, the walls take some back (Woschni)
          and the unburnt end gas ahead of the flame counts down to lighting by itself (Livengood-Wu with the Douglas
          and Eyzat delay). What comes out is what ignition timing really does: work, peak pressure, exhaust heat and
          knock against degrees of advance.
          simulate() calls it for petrol and gas piston engines. It only takes the SHAPE from here (every number is a
          ratio or a difference against the same engine at its best timing), so an engine on 0 degrees makes what the
          calibrated model says, and the answers do not depend on boost or air: they are worked out once per bore,
          stroke, rod, compression and head, and kept. cycleTrace() draws the pressure graph in Analysis.
     ===================================================================== */
  const CYC_CA50 = 8;          // deg after TDC with half the charge burnt: best torque in nearly every spark engine
  const CYC_LAG = 1.25;        // a degree of retard moves the burn a little more than a degree: it lights in a falling pressure...
  const CYC_SLOW = 0.022;      // ...and burns slower there (share of the burn length per degree late)
  const CYC_T0 = -32, CYC_DT = 8, CYC_N = 7;     // the timings solved: -32 .. +16 deg against best torque
  const CYC_ON = 0.42;         // octane per octane: the bare delay sum overstates how hard timing leans on the fuel in a real chamber
  const CYC_ONMIN = 0.6;       // ...but a degree earlier never costs less than this: knock that starts sooner has more charge left to set off
  const CYC_RPM = 0.06;        // and rpm more still (the charge gets hotter and the flame faster with speed)
  const CYC_REF = 4000;        // rpm the octane model is calibrated at

  /* One closed cycle. o: b, s, l (m), cr, rpm, p (Pa) and T (K) at bottom centre, q (J per kg of charge), ca50, dur
     (10-90% burn, deg), step (deg), vol (optional volume law for a rotary). tr: an array to fill with [deg, Pa, m3, burnt, knock sum]. */
  function cycSolve(o, tr) {
    const h = o.step || 2, A = PI / 4 * o.b * o.b, r = o.s / 2, Vd = o.vol ? o.vol.Vd : A * o.s, Vc = Vd / (o.cr - 1), l2 = o.l * o.l;
    const mR = o.p * (Vd + Vc) / o.T, Q = mR / R_AIR * o.q;
    const V = o.vol ? a => Vc + o.vol.at(a) : a => { const t = a * PI / 180, sn = Math.sin(t); return Vc + A * (r + o.l - r * Math.cos(t) - Math.sqrt(l2 - r * r * sn * sn)); };
    const Dw = o.dur / 0.4456, soc = o.ca50 - 0.4648 * Dw, mps = 2 * o.s * o.rpm / 60, dt = h / (6 * o.rpm);
    const kh = 3.26 * Math.pow(o.b, -0.2), wK = 3.24e-3 * Vd * o.T / (o.p * (Vd + Vc)), a0 = -180, a1 = 180;
    let v = V(a0), p = o.p, x = 0, W = 0, pm = 0, pa = 0, I = 0, Tx = 0, p1 = p, p2 = p;
    const pv = o.p * Math.pow(v, 1.33);
    for (let a = a0; a < a1; a += h) {
      const T = p * v / mR, v2 = V(a + h), z = (a + h - soc) / Dw, x2 = z <= 0 ? 0 : 1 - Math.exp(-6.908 * z * z * z);
      const gm = 1.39 - 0.095 * clamp((T - 300) / 2200, 0, 1);
      let dq = 0;
      if (T > 420) {                                           // heat to the walls
        const w = 2.28 * mps + (x > 0 ? wK * Math.max(0, p - pv / Math.pow(v, 1.33)) : 0);
        dq = kh * Math.pow(p * 1e-3 * w, 0.8) * Math.pow(T, -0.53) * (2 * A + 4 * v / o.b) * (T - 440) * dt;
      }
      const dp = 0.5 * (gm - 1) * (Q * (x2 - x) - dq) / (0.5 * (v + v2));
      const pn = (p + dp) * Math.pow(v / v2, gm) + dp;
      W += (p + pn) * 0.5 * (v2 - v);
      if (x < 0.98 && p > 4e5) I += dt * clamp((0.98 - x) / 0.12, 0, 1) * Math.pow(p / 101325, 1.7) * Math.exp(-3800 / (o.T * Math.pow(p / o.p, 0.285)));
      if (tr) tr.push([a + h, pn, v2, x2, I]);
      if (pn > pm) { pm = pn; pa = a + h; p1 = p; p2 = 0; } else if (!p2) p2 = pn;
      p = pn; v = v2; x = x2;
      if (a < 120 && a + h >= 120) Tx = p * v / mR;
    }
    // the peak between two steps: a parabola through the top three
    const den = p1 - 2 * pm + p2, off = den < 0 ? clamp(0.5 * (p1 - p2) / den, -0.5, 0.5) : 0;
    return { imep: W / Vd, pm: pm - 0.25 * (p1 - p2) * off, pa: pa + off * h, Tx: Tx, on: 100 * Math.pow(I / 0.01768, 1 / 3.402) };
  }
  const cycBurn = (b, burn, late) => 28 * Math.pow(b / 0.086, 0.35) / Math.pow(burn, 1.2) * Math.max(0.8, 1 + CYC_SLOW * late);   // 10-90% burn, deg

  const cycMemo = new Map();
  /* the timing curves of one engine: work, peak pressure per unit of work, exhaust heat and octane at CYC_N timings */
  function cycTable(b, s, l, cr, burn) {
    const key = [b.toFixed(4), s.toFixed(4), l.toFixed(3), cr.toFixed(2), burn.toFixed(2)].join();
    let t = cycMemo.get(key);
    if (t) return t;
    t = { w: [], k: [], x: [], on: [], t0: 0 };
    for (let i = 0; i < CYC_N; i++) {
      const late = -CYC_LAG * (CYC_T0 + CYC_DT * i);
      const r = cycSolve({ b: b, s: s, l: l, cr: cr, rpm: CYC_REF, p: 95e3, T: 335, q: 2.44e6, ca50: CYC_CA50 + late, dur: cycBurn(b, burn, late) });
      t.w.push(r.imep); t.k.push(r.pm / r.imep); t.x.push(r.Tx);
      t.on.push(i ? Math.max(r.on, t.on[i - 1] + CYC_ONMIN * CYC_DT / CYC_ON) : r.on);
    }
    let i = 1;
    while (i < CYC_N - 2 && t.w[i + 1] > t.w[i]) i++;             // best torque for this engine is what the slider calls 0
    t.t0 = CYC_T0 + CYC_DT * (i + clamp(0.5 * (t.w[i - 1] - t.w[i + 1]) / (t.w[i - 1] - 2 * t.w[i] + t.w[i + 1]), -0.5, 0.5));
    if (cycMemo.size > 400) cycMemo.clear();
    cycMemo.set(key, t);
    return t;
  }
  /* one curve at a timing (deg against best torque), smooth between the solved points */
  function cycAt(t, name, deg) {
    const y = t[name], u = clamp((deg + t.t0 - CYC_T0) / CYC_DT, 0, CYC_N - 1), i = Math.min(CYC_N - 2, Math.floor(u)), f = u - i;
    const b = y[i], c = y[i + 1], a = i > 0 ? y[i - 1] : 2 * b - c, d = i < CYC_N - 2 ? y[i + 2] : 2 * c - b;
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  }
  /* what simulate() asks: every answer is against the same engine at best timing */
  function cycModel(g, cr, burn) {
    const t = cycTable(g.b / 1000, g.s / 1000, g.l, cr, burn);
    const w0 = cycAt(t, "w", 0), k0 = cycAt(t, "k", 0), x0 = cycAt(t, "x", 0), o0 = cycAt(t, "on", 0);
    return {
      work: d => cycAt(t, "w", d) / w0,                           // share of the best-timing work
      peak: d => cycAt(t, "k", d) / k0,                     // peak pressure per unit of work
      egt: d => cycAt(t, "x", d) - x0,                            // degC on the exhaust
      oct: d => CYC_ON * (cycAt(t, "on", d) - o0),                // octane the timing asks for
      octRpm: rpm => CYC_RPM * o0 * (Math.pow(CYC_REF / clamp(rpm, 1500, 12500), 1 / 3.402) - 1)   // time for the end gas to light: worst at low rpm
    };
  }

  /* the pressure graph (Analysis, and under the dyno curve): one cylinder at one rpm of a finished simulate() result, a degree at a
     time. Same burn as above, with the heat set so the peak is the one simulate() reported. Diesels burn from their own injection
     timing; a rotary's chamber is followed the same way and stretched to its 1.5 turns of the shaft. Drawing only: nothing in the
     game's numbers reads it.
     Gives { deg, bar, vol (of the swept volume, 0..1+), burnt, peak, at, ca50, ign, retard, ghost, ghostWhy, knockAt }; ghost is the
     same charge with the spark where it was asked for ("asked": the knock control has pulled some) or at best timing ("best"). */
  function cycleTrace(cfg, res, rpm) {
    const R = res.rpms; let i = 0;
    for (let k = 1; k < R.length; k++) if (Math.abs(R[k] - rpm) < Math.abs(R[i] - rpm)) i = k;
    const g = geometry(cfg), rot = !!g.rot, dsl = !!res.diesel, k = rot ? 1.5 : 1, hd = OPT.head[cfg.head] || {}, burn = rot || g.ts ? 1 : hd.burn || 1;
    const b = g.b / 1000, s = g.s / 1000, eff = res.ignCurve[i], rtd = dsl ? 0 : res.retardCurve[i], want = res.pmaxCurve[i] * 1e5;
    const t0 = dsl || rot ? 0 : cycTable(b, s, g.l, cfg.cr, burn).t0;
    const o = { b: b, s: s, l: g.l, cr: cfg.cr, rpm: R[i] / k, p: Math.max(2e4, res.pManCurve[i] * 1e5 * clamp(res.veCurve[i], 0.3, 1.15)), T: 340, step: 1 };
    const at = (deg, q, tr) => { const late = -CYC_LAG * (deg + t0); o.q = q; o.ca50 = (dsl ? 12 : CYC_CA50) + late; o.dur = dsl ? 34 : cycBurn(b, burn, late) * (rot ? 1.25 : 1); return cycSolve(o, tr); };
    let q0 = 1.2e6, q1 = 2.4e6, p0 = at(eff, q0).pm, p1 = at(eff, q1).pm;
    for (let n = 0; n < 4 && Math.abs(p1 - want) > 2e4 && Math.abs(p1 - p0) > 1; n++) {
      const q = clamp(q1 + (want - p1) * (q1 - q0) / (p1 - p0), 1e5, 9e6);
      q0 = q1; p0 = p1; q1 = q; p1 = at(eff, q).pm;
    }
    const run = deg => {
      const tr = [], r = at(deg, q1, tr), Vd = PI / 4 * b * b * s, vc = Vd / (cfg.cr - 1);
      return { deg: tr.map(x => x[0] * k), bar: tr.map(x => x[1] / 1e5), vol: tr.map(x => (x[2] - vc) / Vd), burnt: tr.map(x => x[3]), sum: tr.map(x => x[4]), peak: r.pm / 1e5, at: r.pa * k };
    };
    const out = run(eff);
    out.rpm = R[i]; out.ca50 = ((dsl ? 12 : CYC_CA50) - CYC_LAG * (eff + t0)) * k; out.ign = eff; out.retard = rtd; out.ghost = null; out.ghostWhy = ""; out.knockAt = null;
    if (rtd > 0.3) {
      out.ghost = run(eff + rtd); out.ghostWhy = "asked";
      const S = out.ghost.sum, lim = S[S.length - 1] * Math.pow(clamp(1 + res.knockCurve[i] / 95, 0.3, 1), 3.402);   // the fuel stands this much of it before the end gas lights
      const j = S.findIndex(x => x >= lim); if (j >= 0) out.knockAt = out.ghost.deg[j];
    } else if (!dsl && Math.abs(eff) > 0.4) { out.ghost = run(0); out.ghostWhy = "best"; }
    return out;
  }
