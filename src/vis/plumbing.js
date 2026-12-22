/* ===========================================================================
   7e4. PLUMBING (Full / Ultra): coolant hoses, fuel lines, the braided race lines and the battery cable, each with a fitting at both
   ends. Lite never gets here. The coolant and fuel parts run from engineDetail (engdetail.js), once the intake stands; a rotary asks for the
   coolant ones itself. Anchors arrive through ENGD: the water pump, alternator and steering pump (drive.js), the starter (engine.js).
   A real engine's radiator and fuel tank are in the car, so the lines that would go there end in a capped quick coupling, as they
   do on an engine between dyno runs.
   ==========================================================================*/
/* stainless braid over a hose: strands crossing both ways (u along the line, uv scaled to length) */
function fnBraid(u,v,o){
  var a=Math.sin((u*26+v*3)*TAU), c=Math.sin((u*26-v*3)*TAU), s=Math.max(a,c), l=118+s*44;
  o[0]=l; o[1]=l; o[2]=l*1.02; o[3]=0.5+s*0.5; o[4]=0.46-s*0.10; o[5]=0.85;
}
/* a line through its corner points, bent as softly as the runs allow. key: hose (moulded rubber, clamped), braid (AN nuts at both ends),
   or any material key for a plain tube */
function plLine(B, key, pts, r, o){
  o=o||{};
  var b=DCTX.bore, P=bendPts(pts, o.bend||Math.max(r*2.2, b*0.10)), g=TUBEB(P, r, 60, r>b*0.05?12:7, r>b*0.05?0.15:0.22);
  if(key==="braid" && !MATHI.braid) MATHI.braid=hiFlag(pmat(64, fnBraid, {ns:0.8, env:1.0}));
  if(key==="hose"){ key="hoseWrap"; uvByLength(g, 1/1.2); if(!o.bare) hoseEnds(g, r, "clamp"); }
  else if(key==="braid"){ uvByLength(g, 1/1.2); if(!o.bare) hoseEnds(g, r, "nutA"); }
  B.addW(key, g);
}
/* a lathe-turned piece along any direction: prof [[along, radius], ...] in units of s, from point p toward d */
function plTurn(B, key, p, d, prof, s, seg){
  var g=drvLathe(prof.map(function(q){ return [q[0]*s, Math.max(0.0005,q[1]*s)]; }), seg||16);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(1,0,0), d.clone().normalize())).setPosition(p));
  B.addW(key, g);
}
/* a cam-lock coupling with its dust cap on the end of a water hose: the lever ears lie back along the body */
function plCoupling(B, p, d, r){
  var i, n=d.clone().normalize(), side=V3(0,1,0).cross(n); if(side.lengthSq()<0.01) side.set(0,0,1); side.normalize();
  plTurn(B, "malu", p, n, [[-0.7,0.95],[0.25,0.95],[0.25,1.16],[0.40,1.22],[1.30,1.22],[1.42,1.12],[1.42,0.98],[1.62,0.98],[1.70,0.88],[1.70,0]], r, 18);
  for(i=-1;i<=1;i+=2){
    var c=p.clone().addScaledVector(n,r*0.95).addScaledVector(side,i*r*1.30), q=c.clone().addScaledVector(n,-r*1.5).addScaledVector(side,i*r*0.16);
    plTurn(B, "steel", c.clone().addScaledVector(side,-i*r*0.10), side.clone().multiplyScalar(i), [[0,0.20],[0.30,0.20],[0.32,0]], r, 8);
    plTurn(B, "brass", c, q.clone().sub(c), [[0,0.13],[q.distanceTo(c)/r,0.17],[q.distanceTo(c)/r+0.02,0]], r, 6);
  }
}
/* a capped quick connector on a small bracket (fuel line's end): the bracket stands on the face at p, the line comes out along d */
function plQuick(B, p, d, r, key){
  plTurn(B, key||"blackPlast", p, d, [[-2.2,1.05],[-0.6,1.05],[-0.6,1.75],[1.5,1.75],[1.7,1.55],[1.7,1.2],[2.8,1.2],[2.9,1.0],[2.9,0]], r, 10);
}

/* ---- coolant: upper hose off the thermostat, lower hose into the pump, the bypass between them ---- */
function plCoolant(B){
  var P=ENGD.pump, b=DCTX.bore, r=b*0.105, long=DCTX.asp==="na";
  if(!P) return;
  setZone(0);
  /* the water outlet: a cast elbow bolted on the thermostat, facing forward */
  var x0=P.tcF+b*0.20, z0=P.wpZ+b*0.18, y0=P.thY+b*0.02, ye=y0+b*0.25;
  B.addW("calu", TUBEB(bendPts([V3(x0,y0,z0), V3(x0,ye,z0), V3(x0+b*0.30,ye+b*0.03,z0)], b*0.055), b*0.088, 40, 12, 0.2));
  var a=V3(x0+b*0.18, ye+b*0.018, z0), d=V3(1,0.1,0);
  if(long){
    /* nothing ahead of the engine: a moulded hose over the belts and down in front of them */
    var xf=x0+b*1.02;
    plLine(B, "hose", [a, V3(xf-b*0.10, ye+b*0.10, z0), V3(xf+b*0.10, ye-b*0.52, z0+b*0.10)], r, {bend:b*0.13});
    plCoupling(B, V3(xf+b*0.10, ye-b*0.52, z0+b*0.10), V3(0.20,-0.62,0.10), r);
  } else {
    plLine(B, "hose", [a, V3(a.x+b*0.24, a.y+b*0.02, z0)], r);
    plCoupling(B, V3(a.x+b*0.24, a.y+b*0.02, z0), d, r);
  }
  /* the lower inlet: a neck on the pump's -Z flank and a hose dropping outboard, clear of the damper */
  var yl=P.wpY-b*0.12, ix=P.tcF+b*0.19, iz=P.wpZ-b*0.30;
  B.add("calu", CYL(b*0.105,b*0.115,b*0.16,14,false,2.2), ix, yl, iz-b*0.02, PI/2,0,0);
  var e=V3(ix, yl-b*0.34, iz-b*0.46);
  plLine(B, "hose", [V3(ix,yl,iz-b*0.06), V3(ix,yl,iz-b*0.36), e], r, {bend:b*0.10});
  plCoupling(B, e, V3(0,-0.34,-0.10), r*0.96);
  /* the bypass from the thermostat housing down into the pump's side */
  var ta=V3(x0, P.thY-b*0.02, z0+b*0.17), pb=V3(P.tcF+b*0.32, P.wpY+b*0.06, z0+b*0.24);
  B.add("calu", CYL(b*0.06,b*0.06,b*0.14,10), ta.x, ta.y, ta.z-b*0.03, PI/2,0,0);
  B.add("calu", CYL(b*0.06,b*0.06,b*0.14,10), pb.x, pb.y, pb.z-b*0.07, PI/2,0,0);
  plLine(B, "hose", [V3(ta.x,ta.y,ta.z+b*0.02), V3(ta.x,ta.y,ta.z+b*0.20), V3(pb.x,pb.y,pb.z+b*0.15), V3(pb.x,pb.y,pb.z-b*0.01)], b*0.052, {bend:b*0.05});
}

/* ---- fuel: feed and regulator on an injected engine's rails, a line to a carburettor ---- */
function plRace(){ return pick(DCTX.cfg.cooling,"std")==="race" || DCTX.asp==="roots" || DCTX.asp==="screw"; }
function plFuel(B, c){
  var b=c.bore, L=c.L, race=plRace(), key=race?"braid":"wireBlk", r=b*(race?0.040:0.032), i, bi, e=[], fit=race?"anod":"blackPlast";
  if(c.bankInfo[0].dz) return;
  if(c.intake==="carb") return plCarbFuel(B, c, race);
  setZone(0);
  /* each rail's front end: a turned cap, or an elbow for the line that joins the two rails */
  for(i=0;i<c.bankInfo.length;i++){
    bi=c.bankInfo[i];
    var y=bi.headY+bi.headH*0.72, z=bi.inZ-bi.zs*b*0.16, M=bi.matrix, X=V3(1,0,0), f=V3(c.bankLen*0.47,y,z).applyMatrix4(M), k=V3(-c.bankLen*0.47,y,z).applyMatrix4(M);
    plTurn(B, "malu", f, X, [[-0.6,1.35],[0.5,1.35],[0.7,1.1],[0.7,0]], b*0.055, 12);
    plTurn(B, "malu", k, V3(-1,0,0), [[-0.6,1.35],[0.5,1.35],[0.7,1.1],[0.7,0]], b*0.055, 12);
    e.push({f:f, k:k, bi:bi});
  }
  if(e.length>1){   /* across from rail to rail behind the plenum, low in the valley */
    var A=e[0].k, C=e[1].k, xb=A.x-b*0.17, yv=Math.min(A.y,C.y)-b*(L.boxer?-0.05:0.30);
    plLine(B, key, [V3(A.x-b*0.03,A.y,A.z), V3(xb,A.y,A.z), V3(xb,yv,A.z*0.55), V3(xb,yv,C.z*0.55), V3(xb,C.y,C.z), V3(C.x-b*0.03,C.y,C.z)], r, {bend:b*0.20});
  }
  /* the regulator on the front of the first rail, its feed curling back under the rail to a coupling clipped to the head */
  bi=e[0].bi; B.push(bi.matrix);
  var x1=c.bankLen*0.47, zs=bi.zs, ry=bi.headY+bi.headH*0.72, rz=bi.inZ-zs*b*0.16;
  plTurnIn(B, race?"anod":"malu", V3(x1+b*0.02,ry,rz), V3(1,0,0), [[0,0.9],[0.4,0.9],[0.4,1.5],[1.5,1.5],[1.6,1.9],[1.9,1.9],[2.0,1.4],[2.7,1.1],[2.8,0]], b*0.055, 14);
  B.add("brass", CYL(b*0.020,b*0.020,b*0.09,8), x1+b*0.20, ry, rz, 0,0,PI/2);
  B.pop();
}
/* plTurn in the builder's own frame (inside a bank) */
function plTurnIn(B, key, p, d, prof, s, seg){ var M=B.top(); plTurn(B, key, p.clone().applyMatrix4(M), d.clone().transformDirection(M), prof, s, seg); }
function plCarbFuel(B, c, race){
  var b=c.bore, L=c.L, pl=ENGD.carb; if(!pl) return;
  var cy=pl.y, cz=pl.z, r=b*0.034, fz=cz+b*0.16, X=V3(1,0,0), p=V3(b*0.26,cy+b*0.17,fz);
  setZone(0);
  plTurn(B, "brass", p, X, [[-0.6,1.5],[1.4,1.5],[1.4,1.15],[2.2,1.15]], r, 6);                        /* the inlet union on the float bowl */
  if(L.vee && !race && c.pushrod){
    /* a mechanical pump on the timing cover, a steel line up the front to a filter, and rubber on to the carburettor */
    var tcF=c.bankLen*0.5+b*0.16, q=V3(tcF+b*0.02, b*0.42, b*0.92), xl=tcF+b*0.15, yt=cy+b*0.02;
    plPump(B, q, b, V3(1,0,0));
    var f1=V3(b*0.98,yt,fz+b*0.22), f0=V3(b*0.62,yt,fz+b*0.14);
    plLine(B, "steel", [V3(xl,q.y+b*0.30,q.z-b*0.06), V3(xl,b*1.15,b*0.74), V3(xl-b*0.02,b*1.66,b*0.50), V3(xl-b*0.05,yt,fz+b*0.26), f1], r*0.85, {bend:b*0.10});
    plFilter(B, f1, f0, b);
    plLine(B, "hose", [f0, V3(b*0.46,yt+b*0.03,fz+b*0.06), V3(p.x+b*0.05,p.y,p.z)], r*1.25, {bend:b*0.05});
  } else if(!L.vee && !L.boxer){
    /* the pump on the block's side near the front, its line up to the carburettor with the filter standing in it */
    var bw=c.bankW*0.5, qx=c.bankLen*0.5-b*0.62, qi=V3(qx, c.deckH*0.34, -bw-b*0.02), zl=-bw-b*0.25;
    plPump(B, qi, b, V3(0,0,-1));
    var ya=c.deckH*0.62, g0=V3(qx-b*0.12,ya,zl), g1=V3(qx-b*0.12,ya+b*0.34,zl);
    plLine(B, "steel", [V3(qx,qi.y+b*0.30,zl+b*0.06), V3(qx,ya-b*0.16,zl), g0], r*0.85, {bend:b*0.05});
    plFilter(B, g0, g1, b);
    plLine(B, "hose", [g1, V3(g1.x,cy-b*0.10,zl-b*0.05), V3(g1.x-b*0.05,p.y,fz-b*0.05), V3(p.x+b*0.05,p.y,p.z)], r*1.25, {bend:b*0.12});
  } else {
    /* race or flat engine: a regulator with a gauge on the front of the manifold, braided line to the carburettor, the feed coupling ahead */
    var gx=pl.len*0.5+b*0.10, gy=L.boxer?cy-b*0.30:cy-b*0.16, gz=cz+b*0.34, k=race?"braid":"hose", R=race?r:r*1.25;
    B.add(race?"anod":"calu", CYL(b*0.13,b*0.13,b*0.14,18), gx, gy, gz); B.add(race?"anod":"calu", CYL(b*0.09,b*0.12,b*0.08,18), gx, gy+b*0.11, gz);
    B.add("steel", CYL(b*0.022,b*0.022,b*0.12,8), gx, gy+b*0.19, gz);
    B.add("steel", BOX(b*0.34,b*0.03,b*0.18), gx-b*0.12, gy-b*0.085, gz);
    plTurn(B, "chrome", V3(gx,gy,gz+b*0.12), V3(0,0,1), [[0,0.3],[0.5,0.3],[0.5,1],[1.0,1],[1.1,0.92],[1.05,0.85]], b*0.09, 16);
    B.add("paintMark", DISC(b*0.078), gx, gy, gz+b*0.218);
    plLine(B, k, [V3(gx-b*0.12,gy,gz), V3(gx-b*0.30,gy,gz-b*0.02), V3(p.x+b*0.30,p.y,p.z), V3(p.x+b*0.05,p.y,p.z)], R, {bend:b*0.07});
    plLine(B, k, [V3(gx+b*0.12,gy,gz), V3(gx+b*0.36,gy,gz), V3(gx+b*0.46,gy-b*0.34,gz)], R, {bend:b*0.05});
    plQuick(B, V3(gx+b*0.46,gy-b*0.34,gz), V3(0.1,-0.34,0), R, race?"anod":"brass");
  }
}
/* a mechanical fuel pump: a pressed-steel dome on a cast body with a flange, seat at p, standing out along d */
function plPump(B, p, b, d){
  plTurn(B, "calu", p, d, [[0,0.20],[0.05,0.20],[0.05,0.13],[0.13,0.13],[0.17,0.22],[0.24,0.24]], b, 18);
  plTurn(B, "steel", p, d, [[0.24,0.25],[0.265,0.25],[0.265,0.22],[0.32,0.20],[0.36,0.13],[0.37,0]], b, 18);
  var s=V3(0,1,0).cross(d).normalize(), i;
  for(i=-1;i<=1;i+=2){ var h=p.clone().addScaledVector(s,i*b*0.26).addScaledVector(d,b*0.02); plTurn(B, "calu", h.clone().addScaledVector(d,-b*0.02), d, [[0,0.09],[0.05,0.09],[0.05,0]], b, 10);
    if(Math.abs(d.x)>0.5) B.hw("hex", h.x+b*0.03, h.y, h.z, 0,0,-PI/2, b*0.10); else B.hw("hex", h.x, h.y, h.z-b*0.03, -PI/2,0,0, b*0.10); }
  var u=p.clone().addScaledVector(d,b*0.17), w=V3(0,1,0);
  plTurn(B, "brass", u.clone().addScaledVector(w,b*0.20), w, [[-0.05,0.055],[0.06,0.055],[0.06,0.038],[0.12,0.038]], b, 6);
  plTurn(B, "brass", u.clone().addScaledVector(w,-b*0.20), V3(0,-1,0), [[-0.05,0.045],[0.12,0.045],[0.12,0]], b, 6);
}
/* an inline filter from a to c: chrome ends, a glass or pressed can between them */
function plFilter(B, a, c, b){
  var d=c.clone().sub(a), l=d.length()/b, m=l*0.5;
  plTurn(B, "chrome", a, d, [[0,0.035],[m-0.13,0.035],[m-0.12,0.085],[m-0.10,0.105],[m-0.06,0.105],[m-0.06,0.09]], b, 14);
  plTurn(B, "filterRed", a, d, [[m-0.06,0.082],[m+0.06,0.082]], b, 14);
  plTurn(B, "chrome", a, d, [[m+0.06,0.09],[m+0.06,0.105],[m+0.10,0.105],[m+0.12,0.085],[m+0.13,0.035],[l,0.035]], b, 14);
}

/* ---- the battery cable from the alternator to the starter, and the steering pump's own loop ---- */
function plCables(B, c){
  var b=c.bore, A=ENGD.alt, S=ENGD.starter, P=ENGD.ps, bw;
  setZone(0);
  if(A && S && !c.L.boxer){
    bw=c.caseW*0.5; var z=-(bw+b*0.10), xf=c.bankLen*0.5-b*0.16, yc=c.caseTop-b*0.16, s=V3(S.x+b*0.58, S.y+b*0.33+b*0.058, S.z), i;
    var pts=[V3(A.x,A.y,A.z), V3(A.x-b*0.10,A.y-b*0.05,A.z), V3(xf-b*0.06,Math.min(A.y,yc+b*0.35),z-b*0.06), V3(xf-b*0.36,yc,z), V3(s.x+b*0.55,yc-b*0.02,z), V3(s.x+b*0.22,s.y,s.z), V3(s.x+b*0.03,s.y,s.z)];
    plLine(B, "wireRed", pts, b*0.030, {bend:b*0.08});
    for(i=0;i<2;i++){ var cx=lerp(xf-b*0.5, s.x+b*0.75, i); B.add("blackPlast", CYL(b*0.044,b*0.044,b*0.07,8), cx, yc-b*0.01*i, z, 0,0,PI/2); B.add("steel", BOX(b*0.05,b*0.10,b*0.10), cx, yc-b*0.04, z+b*0.05); }
    plTurn(B, "wireRed", V3(s.x+b*0.10,s.y,s.z), V3(-1,0,0), [[0,0.034],[0.03,0.055],[0.12,0.060],[0.12,0.03]], b, 10);                    /* the boot over the stud */
  }
  if(P){   /* pressure out of the back of the pump, round through a cooler loop and back into the reservoir */
    var x=P.x+P.l*0.36, u=V3(P.x+P.l*0.02, P.y-b*0.12, P.z+b*0.08), w=V3(x, P.y+b*0.20, P.z+b*0.31);
    B.add("blackPlast", CYL(b*0.034,b*0.034,b*0.14,8), w.x, w.y, w.z-b*0.05, PI/2,0,0);
    plLine(B, "hose", [u, V3(u.x-b*0.16,u.y,u.z), V3(u.x-b*0.16,u.y-b*0.10,P.z+b*0.46), V3(x,P.y-b*0.05,P.z+b*0.52), V3(x,w.y,P.z+b*0.50), w], b*0.040, {bend:b*0.05});
  }
}
