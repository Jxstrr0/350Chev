/* ===========================================================================
   7e3. IGNITION (Full / Ultra): distributors, plug leads, coils and looms.
   Three kinds, picked by the engine (Lite keeps the plain coils in bank.js):
   - a distributor (ignDist): carburettor engines with one cam or pushrods, and the old single-throttle fours and sixes. It stands where
     that engine drives it (rear of the valley, block side, end of the cam) and one lead runs from each tower, in firing order, to that
     cylinder's plug. The leads of a bank cross its cover as a flat ribbon and run along it in separators, the rear cylinder's outermost,
     so each one peels off without crossing another.
   - a coil beside each plug (ignCoilNear) with a short lead, a boot at both ends and a heat sleeve over the plug's.
   - a coil on each plug (ignCop, ignHemi), only wiring.
   The bank passes run inside buildBank, in the bank's own frame, and hand back the coil loom's path (bank.js takes it over the rear of the
   head). ignDistBuild runs from buildDetailPost, once the intake stands. Rotary and two-stroke leads are at the end.
   Cover shapes the wiring lies on, in bores above the cover's foot, are the castings' own (tools/castings/ohv.py, sohc.py, dohc.py, hemi.py).
   ==========================================================================*/
var IGN_COL={ ignRed:0x9c1512, ignBlu:0x1a3f9a, ignYel:0xd09a10 };
function ignDist(){
  var D=DCTX, one=D.pushrod||D.sohc, f=D.cfg.fuel;
  if(!DET || D.diesel || !ENGP.parts || !ENGP.parts.distBody || (D.asp!=="na" && D.asp!=="centrifugal")) return false;
  if(D.intake==="carb") return one || D.head==="billet_hemi";
  return D.intake==="single_tb" && D.asp==="na" && one && !D.L.vee && !D.L.boxer && (f==="r87" || f==="lpg" || f==="cng");
}
/* the leads' colour: a set that suits the cover on anything built for show or speed, plain black on a plain road engine */
function ignKey(show){
  var c=DCTX.cfg, k, hot=(DCTX.intake==="carb" && !DCTX.sohc) || pick(c.cooling,"std")!=="std" || (c.asp && c.asp!=="na");
  if(!hot && !show) return "wireBlk";
  k={ orange:"ignYel", red:"ignBlu", blue:"ignRed", black:"ignRed", silver:"ignBlu", gold:"ignRed" }[pick(c.cover,"red")]||"ignRed";
  if(!MATHI[k]) MATHI[k]=hiFlag(new THREE.MeshStandardMaterial({color:sc(IGN_COL[k]), roughness:0.42, metalness:0.0, envMapIntensity:0.6}));   /* silicone */
  return k;
}
/* a wire through a few points, as it would hang between them; rings only where it bends */
function ignWire(B, key, pts, r, radial){
  var d=new THREE.CatmullRomCurve3(pts,false,"centripetal").getPoints(Math.max(9,(pts.length-1)*7)), g=TUBEB(d, r, 90, radial||6, 0.24);
  B.addW(key, key==="loom" ? uvByLength(g, 1/1.4) : g);
}
/* a cable tie or clip round a loom running along x, and its foot on the cover */
function ignClip(B, x, y, z, r, b){
  B.add("blackPlast", CYL(r*1.28,r*1.28,b*0.055,8), x, y, z, 0,0,PI/2);
  B.add("blackPlast", BOX(b*0.075, b*0.05, r*2.6), x, y-r*1.1, z);
}
/* a plain plug boot along +Y (turned rx), for engines small enough that the modelled one is too many triangles: a body and two grip rings */
function ignBoot(B, x, y, z, rx, r, l){
  B.add("blackPlast", CYL(r*0.62,r,l,10), x, y, z, rx,0,0);
  for(var k=0;k<2;k++) B.add("blackPlast", CYL(r*1.02,r*1.10,l*0.09,10), x, y+Math.cos(rx)*l*(0.02+k*0.20), z+Math.sin(rx)*l*(0.02+k*0.20), rx,0,0);
}
/* spark plug and boot in the bank's frame: the plug's seat at x,y,z, leaning el up from the head's side (s: which side). Returns the end of the boot */
function ignPlug(B, x, y, z, s, el, b, len, plain){
  var dy=Math.sin(el), dz=Math.cos(el)*s, rx=s*(PI/2-el), l=(len||0.32)*b;
  B.add("steel", CYL(b*0.062,b*0.062,b*0.07,6), x, y+dy*b*0.01, z+dz*b*0.01, rx,0,0);
  if(plain) ignBoot(B, x, y+dy*l*0.55, z+dz*l*0.55, rx, b*0.075, l);
  else partAdd(B, "boot", x, y+dy*l*0.55, z+dz*l*0.55, rx,0,0, b*0.070, l, b*0.070);
  return {p:V3(x, y+dy*l*1.03, z+dz*l*1.03), d:V3(0,dy,dz)};
}
/* a loom along the cover: it starts as the front coil's own branch, so no end is left in the air. conn: each coil's connector (rear cylinder
   first), x0: how far behind a coil its branch joins */
function ignLoomRow(B, conn, y, z, b, r){
  var n=conn.length, i, f=conn[n-1], pts=[f.clone(), V3(f.x-b*0.06, f.y+(y-f.y)*0.15+b*0.03, f.z+(z-f.z)*0.45), V3(f.x-b*0.24, y+b*0.015, z)], q;
  for(i=n-2;i>=0;i--){
    q=conn[i]; pts.push(V3((conn[i+1].x+q.x)/2-b*0.05, y, z), V3(q.x-b*0.20, y+b*0.012, z));
    ignClip(B, (conn[i+1].x+q.x)/2-b*0.05, y, z, r, b);
    ignWire(B, "wireBlk", [B.pt(q.x,q.y,q.z), B.pt(q.x-b*0.04, q.y+(y-q.y)*0.15+b*0.03, q.z+(z-q.z)*0.5), B.pt(q.x-b*0.20, y+b*0.01, z)], b*0.018, 5);
    B.add("blackPlast", CYL(r*1.22,r*1.22,b*0.09,8), q.x-b*0.22, y+b*0.010, z, 0,0,PI/2);                  /* the taped joint */
  }
  return pts.map(function(p){ return B.pt(p.x,p.y,p.z); });
}
/* ---- a coil beside each plug: pushrod and single-cam heads ---- */
function ignCoilNear(B, p, g){
  var b=p.bore, Z=g.Z, zs=p.zs, i, x, key=ignKey(), conn=[], sl=B.buckets.shield?"shield":"palu";
  var shY=g.covY+(p.pushrod ? g.coverH*0.82 : g.coverH*0.55), cz=g.covW*0.40, y0=g.covY-g.headH*0.20, hz=g.headW*0.5;
  for(i=0;i<p.per;i++){
    x=-p.bankLen/2+p.bspace*(i+0.5);
    B.add("steel", BOX(p.bspace*0.62, b*0.035, b*0.24), x, shY+b*0.018, Z(cz));                             /* each coil's own plate */
    if(!partAdd(B, "coilNear", x, shY+b*0.155, Z(cz), 0,0,0, p.bspace*0.40, b*0.24, zs*b*0.22)) B.add("blackPlast", BOX(p.bspace*0.40, b*0.24, b*0.22), x, shY+b*0.155, Z(cz));
    B.hw("hex", x+p.bspace*0.22, shY+b*0.118, Z(cz+b*0.022), 0,0,0, b*0.06); B.hw("hex", x-p.bspace*0.22, shY+b*0.118, Z(cz+b*0.022), 0,0,0, b*0.06);
    partAdd(B, "plug", x-p.bspace*0.06, shY+b*0.31, Z(cz-b*0.04), 0,0,0, p.bspace*0.15, b*0.075, zs*b*0.12);
    conn.push(V3(x-p.bspace*0.06, shY+b*0.300, Z(cz-b*0.06)));
    /* the lead: a boot on the coil's tower, out and over, down into the plug's boot; the sleeve covers the end nearest the manifold */
    var e=ignPlug(B, x, y0, Z(hz), zs, 0.86, b), t=V3(x, shY+b*0.155, Z(cz+b*0.27)), q=e.p, d=e.d, w=function(v){ return B.pt(v.x,v.y,v.z); };
    B.add("rubberFlat", CYL(b*0.044,b*0.062,b*0.17,10), x, t.y, Z(cz+b*0.20), zs*PI/2,0,0);
    var out=Math.max(Math.abs(t.z), Math.abs(q.z))+b*0.13, k=[t, V3(x+b*0.02, t.y-b*0.01, Z(out-b*0.05)), V3(x+b*0.05, (t.y+q.y)/2+b*0.06, Z(out+b*0.02)), q.clone().addScaledVector(d,b*0.13), q];
    ignWire(B, key, k.map(w), b*0.036);
    ignWire(B, sl, [q.clone().addScaledVector(d,b*0.17).add(V3(b*0.012,0,0)), q.clone().addScaledVector(d,b*0.08), q.clone().addScaledVector(d,-b*0.10), q.clone().addScaledVector(d,-b*0.20)].map(w), b*0.080, 8);
  }
  return ignLoomRow(B, conn, g.covY+b*0.575, Z(b*0.335), b, b*0.028);
}
/* ---- a coil on each plug: twin-cam covers. The loom lies on the inlet cam's hump, beside the coils ---- */
function ignCop(B, p, g){
  var b=p.bore, Z=g.Z, i, x, y=g.covY+g.coverH*1.01, conn=[];
  for(i=0;i<p.per;i++){
    x=-p.bankLen/2+p.bspace*(i+0.5);
    if(!partAdd(B, "plug", x-p.bspace*0.03, y+b*0.03, Z(-g.covW*0.07), 0,0,0, p.bspace*0.15, b*0.075, p.zs*g.covW*0.11)) B.add("connGrey", BOX(p.bspace*0.14, b*0.05, g.covW*0.10), x-p.bspace*0.03, y+b*0.022, Z(-g.covW*0.07));
    B.hw("hex", x+p.bspace*0.19, g.covY+g.coverH*0.785, Z(g.covW*0.05), 0,0,0, b*0.06);                     /* through the coil's ear and bush */
    conn.push(V3(x-p.bspace*0.03, y+b*0.022, Z(-g.covW*0.10)));
  }
  return ignLoomRow(B, conn, g.covY+b*0.642, Z(-b*0.335), b, b*0.028);
}
/* ---- billet hemi with a coil on each plug tube: a cap coil on the tube, the loom along the machined rail ---- */
function ignHemi(B, p, g){
  var b=p.bore, Z=g.Z, i, x, y=g.covY+b*0.90, conn=[];
  for(i=0;i<p.per;i++){
    x=-p.bankLen/2+p.bspace*(i+0.5);
    B.add("blackPlast", CYL(b*0.135,b*0.125,b*0.15,14), x, y+b*0.02, 0);
    if(!partAdd(B, "coilCop", x, y+b*0.17, 0, 0,0,0, b*0.34, b*0.20, p.zs*b*0.27)) B.add("blackPlast", BOX(b*0.30, b*0.20, b*0.24), x, y+b*0.17, 0);
    B.hw("hex", x+b*0.19, y+b*0.14, Z(b*0.057), 0,0,0, b*0.055);
    partAdd(B, "plug", x-b*0.03, y+b*0.18, Z(-b*0.17), 0,0,0, b*0.15, b*0.085, p.zs*b*0.13);
    conn.push(V3(x-b*0.03, y+b*0.18, Z(-b*0.20)));
  }
  return ignLoomRow(B, conn, g.covY+b*0.765, Z(-b*0.225), b, b*0.028);
}

/* ===========================================================================
   THE DISTRIBUTOR
   ==========================================================================*/
/* cylinder number (1..n, as the firing order counts them) to its bank and its place from the rear */
function ignCyl(n, L, per){
  if(L.vee || L.boxer){
    if(L.key==="V8" || L.key==="V6" || L.key==="F4") return {bank:(n-1)%2, ci:per-1-((n-1)>>1)};       /* odd down one side, even down the other */
    return {bank:Math.floor((n-1)/per), ci:per-1-(n-1)%per};
  }
  return {bank:0, ci:per-n};
}
/* stand one in frame M (axis +Y, foot at the origin). aim[i]: where tower i's lead is headed (engine space); the cap is turned so that they
   reach as little as possible. Returns the ends of the towers' boots, the centre one last */
function ignCap(B, M, n, aim, b){
  var R=(n>8?0.168:0.150)*b, ts=n>8?0.72:n>6?0.90:1, best=1e9, th=0, i, k, s, out=[], at=function(a,y,r){ return V3(Math.cos(a)*r, y, -Math.sin(a)*r).applyMatrix4(M); };
  for(k=0;k<24;k++){ for(s=0,i=0;i<n;i++) s+=at(k/24*TAU+i/n*TAU, 0.7*b, R*3).distanceTo(aim[i]); if(s<best){ best=s; th=k/24*TAU; } }
  B.push(M);
  partAdd(B, "distBody", 0,0,0, 0,0,0, b,b,b); partAdd(B, "distCap", 0,0,0, 0,0,0, b,b,b);
  for(i=0;i<n;i++) partAdd(B, "distTower", Math.cos(th+i/n*TAU)*R, 0.515*b, -Math.sin(th+i/n*TAU)*R, 0,0,0, b*ts,b,b*ts);
  partAdd(B, "distTower", 0, 0.530*b, 0, 0,0,0, b*1.05,b*1.1,b*1.05);
  B.pop();
  for(i=0;i<n;i++) out.push(at(th+i/n*TAU, 0.715*b, R));
  out.push(at(0, 0.75*b, 0)); return out;
}
function ignDistBuild(B, c, mc){
  if(!ignDist()) return false;
  var b=c.bore, L=c.L, n=DCTX.n, per=c.per, key=ignKey(), fo=(FIRING[L.key]||"").split("-").map(Number), x0=-c.bankLen/2, i, j, k;
  if(fo.length!==n){ fo=[]; for(i=0;i<n;i++) fo.push(i+1); }
  var cp=L.vee?(c.deckH+c.headH*0.92)*Math.cos(c.a)+b*0.33:0, kind=L.boxer?"box":L.vee?"vee":c.pushrod||c.head==="billet_hemi"?"side":"end", hemi=c.head==="billet_hemi", M=new THREE.Matrix4(), CM=new THREE.Matrix4(), rot=new THREE.Matrix4(), r=b*0.036, pitch=b*0.086;
  var bi=c.bankInfo[0], bw=c.bankW*0.5;
  setZone(3);
  /* where it stands, and its coil */
  if(kind==="vee"){
    var sy=cp-b*0.62;   /* cp: the carburettor's pad (intake.js) */
    M.makeTranslation(x0+b*0.25, sy, 0); B.add(c.blockKey, CYL(b*0.16,b*0.20,sy-b*0.30,14), x0+b*0.25, (sy+b*0.30)/2, 0);   /* the boss it drops into, down to the cam's gear */
    CM.makeTranslation(x0+b*0.24, sy-b*0.02, -b*0.66).multiply(rot.makeRotationY(-PI/2));
  } else if(kind==="side"){
    M.makeTranslation(x0+c.bspace, c.deckH*0.50, -bw-b*0.10).multiply(rot.makeRotationX(-0.72));
    CM.makeTranslation(x0+c.bspace*2, c.deckH*0.42, -bw-b*0.29).multiply(rot.makeRotationY(PI));
    B.push(M); B.add(c.blockKey, CYL(b*0.16,b*0.19,b*0.28,14), 0, -b*0.13, 0); B.pop();
  } else if(kind==="end"){
    M.makeTranslation(-c.bankLen*0.505-b*0.05, bi.covY+b*0.20, 0).multiply(rot.makeRotationZ(PI/2));
    CM.makeTranslation(x0-b*0.29, c.deckH*0.44, b*0.42).multiply(rot.makeRotationY(-PI/2));
    B.add(DCTX.cfg.headMat==="iron"?"iron":"calu", CYL(b*0.19,b*0.21,b*0.12,18), -c.bankLen*0.505-b*0.01, bi.covY+b*0.20, 0, 0,0,PI/2);
  } else {
    M.makeTranslation(x0+b*0.30, b*0.80, 0);
    CM.makeTranslation(x0+b*0.34, b*0.80, -b*0.52).multiply(rot.makeRotationY(-PI/2));
    B.add(c.blockKey, CYL(b*0.17,b*0.20,b*0.24,14), x0+b*0.30, b*0.70, 0);
  }
  /* each bank's row along its cover: columns from the outside in, a second layer when they do not fit */
  var cols=kind==="side" ? (per>4?3:Math.min(2,per)) : per>4 ? Math.ceil(per/2) : per, layers=Math.ceil(per/cols);
  var cv=bi.covY, rowY=cv+b*(hemi?0.79:c.pushrod?0.605:0.37), zOut=b*(hemi?-0.215:c.pushrod?0.585:0.690);
  var slot=function(ci){ var top=ci<per-cols; return {col:top?ci:ci-(per-cols), lay:top?1:0}; };
  var P=function(bk, x, y, z){ return V3(x, y, z*(L.vee||L.boxer ? c.bankInfo[bk].zs : 1)).applyMatrix4(c.bankInfo[bk].matrix); };
  var rowAt=function(ci){ var s=slot(ci), z=zOut-s.col*pitch, y=rowY+s.lay*pitch*0.95; if(hemi && z<-0.30*b) y-=(-0.30*b-z)*0.85; return {y:y, z:z, s:s}; };
  var list=[], aim=[];
  for(i=0;i<n;i++){ var q=ignCyl(fo[i], L, per); list.push(q); aim.push(kind==="vee"||kind==="box" ? P(q.bank, x0+b*0.3+q.ci*b*0.4, cv, 0) : P(0, x0-b*0.3+(kind==="side"?slot(q.ci).col*pitch:0), cv+b*0.5, kind==="side"?-b:zOut-q.ci*pitch)); }
  var tip=ignCap(B, M, n, aim, b), up=V3(0,1,0).transformDirection(M);
  for(i=0;i<n;i++){
    q=list[i]; var bk=q.bank, ci=q.ci, cx=x0+c.bspace*(ci+0.5), w=rowAt(ci), s=w.s, info=c.bankInfo[bk], zs=info.zs, pts=[tip[i], tip[i].clone().addScaledVector(up, b*(0.13+0.03*(i%3)))], e;
    var xc=x0+b*(kind==="vee"?0.16:0.20)+s.col*pitch*0.9, ly=s.lay*pitch*0.9, tx=Math.min(xc+b*0.34, cx-b*0.22);
    B.push(info.matrix);
    if(kind==="box"){
      /* plugs in the top of the head on a flat engine, clear of the pipes: the leads lie along the head just inside its cover */
      var hz=-info.headW*0.5, yr=cv-b*(0.42+s.col*0.09), px=cx-c.bspace*0.33;
      e=ignPlug(B, px, cv-b*0.13, hz*zs, -zs, 0.35, b);
      if(px-x0>c.bspace) pts.push(P(bk, x0+b*0.20+s.col*pitch, c.deckH*0.66, hz-b*0.46), P(bk, x0+b*0.62+s.col*pitch, yr-b*0.12, hz-b*0.34), P(bk, (x0+px)/2+b*0.10, yr+b*0.02, hz-b*0.34), P(bk, px-b*0.40, yr+b*0.05, hz-b*0.40), P(bk, px-b*0.10, yr+b*0.13, hz-b*0.44));
      else pts.push(P(bk, x0+b*0.16+s.col*pitch, c.deckH*0.72, hz-b*0.42), P(bk, x0+b*0.30+s.col*pitch, yr-b*0.06, hz-b*0.10));
    } else {
      if(kind==="side") pts.push(P(0, xc, c.deckH+b*0.06, -info.headW*0.5-b*0.30-ly), P(0, xc, cv-b*0.42, -info.headW*0.5-b*0.065-ly), P(0, xc, cv+b*0.06, -info.headW*0.5+b*0.02-ly), P(0, xc, cv+b*0.50, -b*0.675-ly));
      if(kind==="end") pts.push(P(0, x0-b*(0.62+0.05*s.col), cv+b*0.52+ly, w.z*0.55), P(0, x0-b*0.16, rowY+b*0.26+ly, w.z*0.92), P(0, x0+b*0.18, w.y+b*0.03, w.z));
      else if(hemi) pts.push(P(bk, xc, cv+b*0.62+ly, -b*0.62), P(bk, Math.min(xc+b*0.14, cx-b*0.42), w.y+b*0.05, w.z-b*0.08), P(bk, Math.min(xc+b*0.36, cx-b*0.36), w.y, w.z));
      else pts.push(P(bk, xc, cv+b*0.77+ly, -b*0.42), P(bk, xc, cv+b*0.765+ly, -b*0.02), P(bk, Math.min(xc+b*0.10,cx-b*0.30), cv+b*0.70+ly, w.z-b*0.13), P(bk, tx, w.y, w.z));
      if(cx-tx>b*0.9) pts.push(P(bk, cx-b*0.62, w.y, w.z));
      if(hemi){
        partAdd(B, "boot", cx, cv+b*1.00, 0, 0,0,0, b*0.095, b*0.36, b*0.095);
        pts.push(P(bk, cx-b*0.30, w.y+b*0.10, w.z*0.92), P(bk, cx-b*0.10, cv+b*1.24, w.z*0.42), P(bk, cx-b*0.01, cv+b*1.28, -b*0.02), P(bk, cx, cv+b*1.17, 0)); e=null;
      } else {
        e=ignPlug(B, cx, cv-info.headH*0.20, info.headW*0.5*zs, zs, 0.86, b);
        pts.push(P(bk, cx-b*0.20, w.y+b*0.05, w.z+(b*0.72-w.z)*0.35), P(bk, cx-b*0.05, rowY+b*0.02, b*0.86), P(bk, cx, cv+b*0.33, b*1.10));
      }
    }
    if(e) pts.push(B.pt(e.p.x+e.d.x*b*0.10, e.p.y+e.d.y*b*0.10, e.p.z+e.d.z*b*0.10), B.pt(e.p.x,e.p.y,e.p.z));
    B.pop();
    ignWire(B, key, pts, r);
  }
  /* separators between the cylinders, each on a strap to the cover, as wide as the leads that still pass it */
  if(kind!=="box") for(k=0;k<c.bankInfo.length;k++){
    B.push(c.bankInfo[k].matrix); zs=c.bankInfo[k].zs;
    for(j=1;j<per;j++){
      var a0, z1=-1e9, z2=1e9, yb=1e9, yt=-1e9; for(i=j;i<per;i++){ a0=rowAt(i); z1=Math.max(z1,a0.z); z2=Math.min(z2,a0.z); yb=Math.min(yb,a0.y); yt=Math.max(yt,a0.y); }
      var sx=x0+c.bspace*j+b*(hemi?0.02:0.16), tl=hemi ? Math.atan2(yt-yb, Math.max(0.01,z1-z2)) : 0, wz=(z1-z2)/Math.cos(tl)+b*0.115, ym=(yb+yt)/2, hh=(hemi?0:yt-yb)+b*0.115;
      B.add("blackPlast", RBOX(b*0.055, hh, wz, 0.02), sx, ym, (z1+z2)/2*zs, -tl*zs,0,0);
      B.add("steel", BOX(b*0.10, b*0.018, wz+b*0.02), sx, ym-hh/2-b*0.009, (z1+z2)/2*zs, -tl*zs,0,0);
    }
    B.pop();
  }
  /* the coil, its lead to the cap's centre, and the two low-tension wires into the harness */
  B.push(CM); partAdd(B, "coilCan", 0,0,0, 0,0,0, b,b,b); B.pop();
  var ct=V3(0,b*0.75,0).applyMatrix4(CM), cu=V3(0,1,0).transformDirection(CM), dm=tip[n].clone().lerp(ct,0.5).addScaledVector(up,b*0.30);
  ignWire(B, key, [tip[n], tip[n].clone().addScaledVector(up,b*0.16), dm, ct.clone().addScaledVector(cu,b*0.16), ct], r);
  var db=V3(b*0.06,b*0.27,b*0.20*(kind==="vee"||kind==="box"?1:kind==="side"?-1:1)).applyMatrix4(M), cb=V3(b*0.105,b*0.60,0).applyMatrix4(CM), mt=V3(mc.x, mc.y+b*0.14, mc.z);
  ignWire(B, "wireBlk", [cb, cb.clone().addScaledVector(cu,b*0.07), kind==="side" ? V3(mt.x+b*0.10, mt.y+b*0.12, -bw-b*0.17) : V3((cb.x+mt.x)/2-b*0.05, Math.max(cb.y,mt.y)+b*0.02, (cb.z+mt.z)/2), V3(mt.x, mt.y+b*0.16, mt.z), mt], b*0.020, 5);
  ignWire(B, "wireBlk", [db, kind==="side" ? V3(mt.x+b*0.10, (db.y+mt.y)/2+b*0.10, -bw-b*0.12) : V3((db.x+mt.x)/2, (db.y+mt.y)/2+b*0.10, (db.z+mt.z)/2+b*0.05), V3(mt.x+b*0.03, mt.y+b*0.14, mt.z+b*0.03), V3(mt.x+b*0.03, mt.y, mt.z+b*0.03)], b*0.020, 5);
  setZone(0);
  return true;
}

/* ===========================================================================
   THE HARNESS ACROSS THE BACK, THE ROTARY AND THE TWO-STROKES
   ==========================================================================*/
/* where a head's looms become one trunk: a moulded splice in a clip bolted to the head's rear face */
function ignSplice(B, J, b){
  B.add("blackPlast", RBOX(b*0.10, b*0.17, b*0.13, 0.02), J.x, J.y, J.z);
  B.add("steel", BOX(b*0.012, b*0.055, b*0.30), J.x-b*0.054, J.y, J.z+b*0.05);
  B.add("steel", BOX(b*0.10, b*0.055, b*0.012), J.x-b*0.005, J.y, J.z+b*0.20);
  B.hw("hex", J.x+b*0.035, J.y, J.z+b*0.255, 0,0,PI/2, b*0.075);
  B.add("steel", BOX(b*0.012, b*0.09, b*0.12), J.x+b*0.045, J.y, J.z+b*0.25);
}
/* the engine's one plug to the car: looms into the back of a shell from above, a flange on a bracket, a round lock ring and a dust cap */
function ignBulkhead(B, m, b){
  B.add("blackPlast", RBOX(b*0.20, b*0.24, b*0.32, 0.03), m.x+b*0.02, m.y, m.z);
  for(var k=-1;k<=1;k+=2){
    B.add("rubberFlat", CYL(b*0.052,b*0.066,b*0.08,8), m.x+b*0.02, m.y+b*0.15, m.z+k*b*0.07);
    B.hw("hex", m.x-b*0.115, m.y-k*b*0.12, m.z+k*b*0.15, 0,0,PI/2, b*0.055);
  }
  B.add("steel", BOX(b*0.025, b*0.34, b*0.40), m.x-b*0.092, m.y-b*0.01, m.z);
  B.add("steel", BOX(b*0.44, b*0.025, b*0.40), m.x+b*0.13, m.y-b*0.17, m.z);                               /* the bracket, to the block's rear face */
  B.add("steel", BOX(b*0.03, b*0.20, b*0.40), m.x+b*0.35, m.y-b*0.08, m.z);
  B.hw("hex", m.x+b*0.33, m.y-b*0.07, m.z+b*0.13, 0,0,PI/2, b*0.075); B.hw("hex", m.x+b*0.33, m.y-b*0.07, m.z-b*0.13, 0,0,PI/2, b*0.075);
  B.add("malu", CYL(b*0.128,b*0.128,b*0.10,16), m.x-b*0.15, m.y, m.z, 0,0,PI/2);
  B.add("connGrey", CYL(b*0.112,b*0.112,b*0.09,16), m.x-b*0.22, m.y, m.z, 0,0,PI/2);
  B.add("malu", CYL(b*0.122,b*0.122,b*0.025,16), m.x-b*0.245, m.y, m.z, 0,0,PI/2);
}
/* rotary: two plugs a rotor in the -Z flank, four coils on a shelf above them; the leading leads coloured, the trailing ones black */
function ignRotary(B, q, b){
  var i, k, x, y=q.Hh*0.03, zf=-(q.Hw+b*0.02), cz=-(q.Hw+b*0.27), conn=[], x0=q.px(0), x1=q.px(q.n), key=ignKey(true);
  B.add("steel", BOX(x1-x0+b*0.16, b*0.03, b*0.30), (x0+x1)/2, y, cz+b*0.02);
  for(i=0;i<=q.n;i++){ B.add("steel", BOX(b*0.16, b*0.22, b*0.03), q.px(i), y-b*0.10, cz+b*0.16); B.hw("hex", q.px(i), y-b*0.13, cz+b*0.14, -PI/2,0,0, b*0.085); }
  for(i=0;i<q.n;i++) for(k=1;k>=0;k--){
    x=q.rx(i)+(k?-1:1)*q.rw*0.18;
    var py=k?-q.Hh*0.46:-q.Hh*0.16, cx=q.rx(i)+(k?-1:1)*q.rw*0.27, cy=y+b*0.135, w=Math.min(q.rw*0.42,b*0.42);
    if(!q.cast) B.add("calu", BOX(q.rw*0.30, b*0.22, b*0.10), x, py, zf+b*0.02);
    if(!partAdd(B, "coilNear", cx, cy, cz, 0,0,0, w, b*0.24, -b*0.22)) B.add("blackPlast", BOX(w, b*0.24, b*0.22), cx, cy, cz);
    B.hw("hex", cx+w*0.55, cy-b*0.037, cz-b*0.022, 0,0,0, b*0.06); B.hw("hex", cx-w*0.55, cy-b*0.037, cz-b*0.022, 0,0,0, b*0.06);
    B.add("connGrey", RBOX(w*0.34, b*0.07, b*0.12, 0.012), cx, cy+b*0.15, cz+b*0.04);
    conn.push(V3(cx, cy+b*0.15, cz+b*0.10));
    var e=ignPlug(B, x, py, zf, -1, 0.10, b, 0.30, true), t=V3(cx, cy, cz-b*0.27), out=Math.min(t.z,e.p.z)-b*0.16;
    B.add("blackPlast", CYL(b*0.044,b*0.062,b*0.17,10), cx, cy, cz-b*0.20, -PI/2,0,0);
    ignWire(B, k?"wireBlk":key, [t, V3(cx, cy-b*0.02, out+b*0.07), V3((cx*2+x)/3, cy-b*0.16, out-b*0.03), V3(x, (cy+py)/2-(k?b*0.10:b*0.03), out-(k?b*0.07:0)), e.p.clone().addScaledVector(e.d,b*0.12), e.p].map(function(v){ return B.pt(v.x,v.y,v.z); }), b*0.036);
  }
  /* the loom ends in a plug on the shelf's rear end */
  var L=ignLoomRow(B, conn, y+b*0.40, cz+b*0.17, b, b*0.026), ex=x0-b*0.10;
  L.push(B.pt(conn[0].x-b*0.34, y+b*0.36, cz+b*0.12), B.pt(ex+b*0.20, y+b*0.12, cz+b*0.05), B.pt(ex+b*0.09, y+b*0.09, cz+b*0.02));
  ignWire(B, "loom", L, b*0.028);
  B.add("connGrey", RBOX(b*0.20, b*0.13, b*0.20, 0.02), ex, y+b*0.085, cz+b*0.02); B.add("blackPlast", RBOX(b*0.10, b*0.15, b*0.22, 0.02), ex-b*0.09, y+b*0.09, cz+b*0.02);
}
/* petrol two-strokes: a cap on the plug in the middle of each head; the leads of a bank run back over the heads to that bank's coils, one a cylinder,
   side by side on a plate behind the last cylinder (called in the bank's frame) */
function ignTwo(B, q){
  var b=q.bore, n=q.per, i, key=ignKey(true), xr=q.big ? -q.bankLen/2 : q.cx(0)-b*0.98, y=q.y1-b*0.18, w=b*0.34, M=new THREE.Matrix4(), R=new THREE.Matrix4();
  B.add("steel", BOX(b*0.03, b*0.34, n*w*1.16+b*0.06), xr-b*0.05, y, 0);
  B.add("steel", BOX(b*0.14, b*0.03, b*0.30), xr+b*0.01, y+b*0.17, 0);
  for(i=0;i<n;i++){
    var z=(i-(n-1)/2)*w*1.16*q.zs, x=q.cx(i);
    M.makeTranslation(xr-b*0.19, y, z).multiply(R.makeRotationY(PI/2)).multiply(new THREE.Matrix4().makeRotationX(-PI/2));
    B.push(M); partAdd(B, "coilNear", 0,0,0, 0,0,0, w*0.86, b*0.24, b*0.22); B.pop();
    B.add("blackPlast", CYL(b*0.044,b*0.062,b*0.17,10), xr-b*0.19, y+b*0.21, z);
    ignBoot(B, x, q.y1+b*0.50, 0, 0, b*0.090, b*0.30);
    var zr=z*0.55, yr=q.y1+b*(0.86+i*0.012), p=[V3(x, q.y1+b*0.62, 0), V3(x, q.y1+b*0.76, zr*0.25), V3(x-b*0.20, yr, zr*0.8)];
    for(var j=i-1;j>=0;j--) p.push(V3(q.cx(j), yr-b*0.03, zr+q.zs*b*0.16));                                /* past the caps behind it */
    p.push(V3(xr+b*0.12, yr-b*0.06, zr+(i?q.zs*b*0.10:0)), V3(xr-b*0.17, q.y1+b*0.42, z*0.95), V3(xr-b*0.19, y+b*0.40, z), V3(xr-b*0.19, y+b*0.27, z));
    ignWire(B, key, p.map(function(v){ return B.pt(v.x,v.y,v.z); }), b*0.036);
  }
}
