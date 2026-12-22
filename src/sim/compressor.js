  /* =====================================================================
     8d.  COMPRESSOR MAPS (since 1.76.202.0)
          Every turbo and centrifugal wheel has a map: pressure ratio up, corrected air flow across. On the left the surge line, where
          the wheel can't push air into that much pressure at so little flow and it stalls; on the right choke, where the air
          can't get through any faster; between them an island where it squeezes air without heating it much. simulate() walks the
          engine's own line over it at every rpm, so a wheel too big for the engine can't hold boost down low, one too small runs out and
          cooks the charge, and thin mountain air moves the whole line up and to the right.
          The shapes are common to all wheels (published maps fall on nearly the same curves once flow is a share of each wheel's own
          maximum); the size table gives the flow and, for a ported cover, a surge line further left.
     ===================================================================== */
  const CMP_ETA = 0.765;                     // best efficiency, in the middle of the island
  const CMP_SK = 0.18, CMP_S0 = 0.02;        // surge line: share of the wheel's flow per unit of pressure ratio over 1, and at 1
  const CMP_P0 = 101325, CMP_T0 = 288;       // the air a map is drawn in: flow is corrected to it
  const cmpSurge = (pr, sk) => sk * (pr - 1) + CMP_S0;                                  // share of the wheel's flow where it stalls
  const cmpChoke = pr => 1 - 0.35 * Math.pow(clamp((2.0 - pr) / 1.0, 0, 1), 1.5);        // ...and where it chokes: a wheel turning slowly passes less
  /* efficiency at a flow (share of the wheel's) and pressure ratio */
  function cmpEta(x, pr, sk) {
    const s = cmpSurge(pr, sk), u = (x - s) / Math.max(0.05, cmpChoke(pr) - s) - 0.52;
    return clamp(CMP_ETA - (u > 0 ? 0.48 : 0.30) * u * u - 0.055 * sq((pr - 2.2) / 1.6) * (pr < 2.2 ? 1 : 0.20), 0.45, CMP_ETA);
  }
  /* the wheels of a build: flow capacity (lb/min, all of them together) and surge slope; null when there is no map to read (no boost, or a positive displacement blower).
     A compound pair shares the ratio out, a square root each. Its small stage carries the low flow, so the big one is never asked to. */
  function cmpWheels(bm) {
    if (bm.kind !== "turbo" && bm.kind !== "centrifugal") return null;
    return { flow: bm.ts.maxFlow * bm.units * (bm.compound ? 1.42 : 1) * (bm.kind === "centrifugal" ? 1.35 : 1),   // a centrifugal head unit of a given wheel size flows a little more than the same turbo wheel (no turbine back-pressure)
      sk: CMP_SK * (bm.ts.surgeK || 1) * (bm.kind === "centrifugal" ? 0.8 : 1), units: bm.units, compound: !!bm.compound };
  }
  const cmpCorr = air => 132.28 * Math.sqrt(air.T / CMP_T0) * CMP_P0 / air.p;                 // kg/s in this air to the map's corrected lb/min
  /* the most pressure ratio the wheels hold when the engine swallows k (share of the flow, per unit of pressure ratio) */
  const cmpHold = (w, k) => w.compound || k >= w.sk * 0.98 ? 99 : Math.max(1, (w.sk - CMP_S0) / (w.sk - k));
