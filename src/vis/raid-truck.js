/* ===========================================================================
   JACKPINE 500 TRUCKS — the three rally-raid classes the test track shows (vis/raid.js): a light 4x4 pickup, a cab-over
   heavy truck with a box, a tube-frame side-by-side. Each is built at the sim's own wheelbase, track and wheel radius
   (raidTruck(cls, color, dims)), with the centre of mass at the origin, +x forward and the left side at -z.
   Every frame raidTruckPose sets the body from the pose log (bounce, pitch, roll) and each wheel at its own height, and
   redraws the shocks, axle beams and arms between body and hub, so a soft corner or a bottoming wheel shows.
   Break looks (raidTruckBreak): a flat tyre, a wheel folded off its axle, a shock off its mount, a sagging frame.
   The wheels and tyres are the mud bog's (bogtWheel, vis/bog-trucks.js) at this truck's size.
   ==========================================================================*/
var RAIDT={ geo:{}, M:new THREE.Matrix4(), A:new THREE.Vector3(), B:new THREE.Vector3(), Q:new THREE.Quaternion(), S:new THREE.Vector3(), Y:new THREE.Vector3(0,1,0) };
var RAID_LOOK={ light4x4:{col:0xc9302c, rim:"steel", rimCol:0x1b1c1f, w:0.27}, heavy:{col:0xe0aa18, rim:"steel", rimCol:0xe9e6dc, w:0.38}, sxs:{col:0x1d4787, rim:"bead", rimCol:0x2a2c30, w:0.25} };
/* a side profile from x0 (back) to x1 (front) above yb with wheel arches (centre x, y, radius) cut out of the bottom edge; top given front -> back */
function raidtSide(x0, x1, yb, arches, top, lite){
  var pts=[[x0,yb]];
  arches.slice().sort(function(a,b){ return a[0]-b[0]; }).forEach(function(A){ var dy=yb-A[1]; if(Math.abs(dy)>=A[2]) return;
    var p0=Math.asin(dy/A[2]), n=lite?6:10; for(var q=0;q<=n;q++){ var ph=lerp(PI-p0, p0, q/n); pts.push([A[0]+Math.cos(ph)*A[2], A[1]+Math.sin(ph)*A[2]]); } });
  pts.push([x1,yb]); return pts.concat(top);
}
/* build one truck. dims: {a, b (centre of mass to the front / rear axle, m), track (m), rF, rR (wheel radius, m), solidF, solidR, bead} */
function raidTruck(cls, color, dims){
  var L=RAID_LOOK[cls]||RAID_LOOK.light4x4, lite=GFX==="lite", a=dims.a, b=dims.b, trk=dims.track, rF=dims.rF, rR=dims.rR, rM=Math.max(rF,rR), hw=trk/2;
  var tw=L.w*(rM/0.4>1.3?1.25:1), spec={rim:dims.bead?"bead":L.rim, rimCol:dims.bead?0x2a2c30:L.rimCol, rimIn:Math.round(rM*2*0.62/0.0254)};
  var mats=bogtMats(color, spec, "modified", "mt", Math.round(rM*2/0.0254), Math.round(tw/0.0254), lite);
  mats.box=new THREE.MeshStandardMaterial({color:sc(0xe6e2d6), roughness:0.55, metalness:0.05});
  mats.cage=new THREE.MeshStandardMaterial({color:sc(0x2a2c30), roughness:0.4, metalness:0.5});
  var g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  var bin=sc_bin(), bx=RAIDT.geo.box||(RAIDT.geo.box=new THREE.BoxGeometry(1,1,1)), tk=lite?"l":"f",
      cy=RAIDT.geo["cy"+tk]||(RAIDT.geo["cy"+tk]=new THREE.CylinderGeometry(0.5,0.5,1,lite?7:12)), s, i;
  function box(m,x,y,z,w,h,d,rx,ry,rz){ bin.add(m, bx, mkM(x,y,z,rx||0,ry||0,rz||0,w,h,d)); }
  function rbox(m,x,y,z,w,h,d,bv){ bin.add(m, sc_rbox(w,h,d,bv), mkM(x,y,z)); }
  function cyl(m,x,y,z,rr,len,rx,ry,rz){ bin.add(m, cy, mkM(x,y,z,rx||0,ry||0,rz||0,2*rr,len,2*rr)); }
  function rod(m,p,q,rr){ var mm=sc_rodM(new THREE.Vector3(p[0],p[1],p[2]), new THREE.Vector3(q[0],q[1],q[2])); mm.multiply(new THREE.Matrix4().makeScale(2*rr,1,2*rr)); bin.add(m, cy, mm); }
  function prof(m,pts,d,bv,z){ bin.add(m, sc_prof(pts,d,bv), mkM(0,0,z||0)); }
  function decal(x,y,z,w,h){ for(s=-1;s<=1;s+=2){ var dg=new THREE.PlaneGeometry(w,h); if(s<0) dg.rotateY(PI); bin.add("decal", dg, mkM(x,y,s*z)); } }
  /* where each corner's shock meets the body (body coordinates, x forward, y up, z: left is -z), set per class */
  var mount=[], top=2, front=a+1, back=-b-1, frameY=rM+0.2;
  if(cls==="heavy"){
    /* ---- a cab-over rally truck: the cab over the front axle, a box behind, a big steel bumper, a spare on the back ---- */
    var yc=rF+0.62, cabX0=a-1.05, cabX1=a+0.95, BW=Math.min(2.45, trk+0.32);
    for(s=-1;s<=1;s+=2) box("black", (a-b)/2-0.25, frameY, s*0.5, a+b+2.4, 0.26, 0.1);
    for(i=0;i<4;i++) box("black", -b-0.9+i*(a+b+1.6)/3, frameY, 0, 0.1, 0.2, 1.0);
    prof("paint", [[cabX0,yc],[cabX1,yc],[cabX1+0.06,yc+0.9],[cabX1-0.02,yc+1.55],[cabX1-0.35,yc+1.95],[cabX0,yc+1.95]], BW, lite?0:0.03);
    prof("glass", [[cabX1+0.065,yc+0.98],[cabX1+0.005,yc+1.5],[cabX1-0.3,yc+1.86],[cabX1-0.3,yc+0.98]], BW-0.14, 0);
    for(s=-1;s<=1;s+=2){ box("glass", cabX1-0.55, yc+1.35, s*(BW/2+0.004), 0.62, 0.48, 0.01); box("black", cabX1-0.1, yc+1.12, s*(BW/2+0.12), 0.06, 0.26, 0.2); box("black", cabX0+0.35, yc-0.25, s*(BW/2-0.12), 0.36, 0.08, 0.3); }
    box("black", cabX1+0.08, yc+0.42, 0, 0.04, 0.5, BW-0.5); for(i=0;i<4;i++) box("satin", cabX1+0.1, yc+0.24+i*0.12, 0, 0.02, 0.03, BW-0.6);
    for(s=-1;s<=1;s+=2){ box("lens", cabX1+0.09, yc+0.2, s*(BW/2-0.25), 0.03, 0.14, 0.3); box("lens", cabX1-0.22, yc+2.05, s*0.3, 0.08, 0.12, 0.18); box("lens", cabX1-0.22, yc+2.05, s*0.6, 0.08, 0.12, 0.18); }
    box("black", cabX1-0.22, yc+2.0, 0, 0.12, 0.06, 1.5);
    rbox("satin", a+1.12, rF+0.18, 0, 0.26, 0.34, BW+0.05, 0.03); box("black", a+1.08, rF-0.08, 0, 0.5, 0.06, BW-0.4);
    decal(cabX1-0.55, yc+0.5, BW/2+0.005, 1.0, 0.32);
    /* the box: a service body on the frame, a stripe in the cab's colour, the spare and the lights on its back */
    var bx0=-b-1.35, bx1=cabX0-0.12, by0=frameY+0.18, by1=yc+1.82;
    rbox("box", (bx0+bx1)/2, (by0+by1)/2, 0, bx1-bx0, by1-by0, BW, 0.03);
    for(s=-1;s<=1;s+=2){ box("paint", (bx0+bx1)/2, by0+0.42, s*(BW/2+0.004), bx1-bx0-0.1, 0.18, 0.01); box("black", (bx0+bx1)/2, by0+0.12, s*(BW/2+0.02), bx1-bx0, 0.05, 0.04); }
    cyl("black", bx0-0.16, (by0+by1)/2+0.2, 0, rR*0.92, 0.3, 0, 0, PI/2); cyl("satin", bx0-0.17, (by0+by1)/2+0.2, 0, rR*0.45, 0.32, 0, 0, PI/2);
    for(s=-1;s<=1;s+=2){ box("tail", bx0-0.02, by0+0.2, s*(BW/2-0.15), 0.04, 0.16, 0.22); box("black", -b-0.05, frameY-0.32, s*(hw+0.05), 0.04, 0.55, tw*1.1); box("black", a-0.05+rF+0.1, frameY-0.15, s*(hw+0.02), 0.04, 0.4, tw*1.1); }
    rbox("satin", bx0-0.05, frameY, 0, 0.16, 0.2, BW-0.2, 0.02);
    cyl("satin", cabX0-0.06, yc+1.35, BW/2-0.16, 0.07, 1.6); cyl("black", cabX0-0.06, yc+2.2, BW/2-0.16, 0.08, 0.14);
    top=yc+2.1; front=a+1.26; back=bx0-0.35;
    mount=[[a,frameY+0.3,-(hw-0.42)],[a,frameY+0.3,hw-0.42],[-b,frameY+0.3,-(hw-0.42)],[-b,frameY+0.3,hw-0.42]];
  } else if(cls==="sxs"){
    /* ---- a side-by-side: a tube cage on a floor pan, a short hood, the engine and a small bed behind the seats ---- */
    var yf=rM+0.12, W2=Math.min(1.5, trk-0.18), cx0=-0.55, cx1=0.95, yr=yf+1.25;
    rbox("cage", (a-b)/2, yf, 0, a+b+0.5, 0.08, W2*0.86, 0.02);
    prof("paint", raidtSide(cx1-0.05, a+0.7, yf, [[a,rF,rF+0.06]], [[a+0.72,yf+0.32],[a+0.4,yf+0.58],[cx1+0.1,yf+0.66],[cx1-0.05,yf+0.66]], lite), W2*0.86, lite?0:0.025);
    prof("paint", raidtSide(-b-0.55, cx0+0.05, yf, [[-b,rR,rR+0.06]], [[cx0+0.05,yf+0.55],[-b-0.55,yf+0.42]], lite), W2*0.9, lite?0:0.025);
    for(s=-1;s<=1;s+=2){ box("paint", 0.2, yf+0.28, s*W2*0.43, 1.0, 0.42, 0.04); box("black", 0.0, yf+0.3, s*0.28, 0.5, 0.55, 0.42); box("black", -0.18, yf+0.7, s*0.28, 0.14, 0.62, 0.42); }
    var cage=[[cx1,yf+0.66],[cx1-0.45,yr],[cx0+0.1,yr],[cx0,yf+0.55]];
    for(s=-1;s<=1;s+=2){ var zz=s*W2*0.42; for(i=0;i<cage.length-1;i++) rod("cage",[cage[i][0],cage[i][1],zz],[cage[i+1][0],cage[i+1][1],zz],0.026);
      rod("cage",[cx1-0.2,yf+0.55,zz],[cx1+0.02,yf+0.66,zz],0.022); rod("cage",[cx0+0.1,yr,zz],[-b-0.4,yf+0.42,s*W2*0.36],0.024); rod("cage",[0.1,yf+0.08,zz],[0.1,yf+0.62,zz],0.02); }
    [0,1,2].forEach(function(q){ rod("cage",[cage[q][0],cage[q][1],-W2*0.42],[cage[q][0],cage[q][1],W2*0.42],0.026); });
    rod("cage",[cx0+0.1,yr,-W2*0.42],[cx1-0.45,yr,W2*0.42],0.022);
    box("paint", (cx0+cx1-0.35)/2, yr+0.03, 0, cx1-0.45-cx0-0.1, 0.03, W2*0.84);
    box("black", cx1-0.45, yr+0.08, 0, 0.1, 0.06, W2*0.7); for(i=0;i<4;i++) box("lens", cx1-0.39, yr+0.08, -0.36+i*0.24, 0.02, 0.05, 0.16);
    box("glass", cx1-0.22, yf+1.0, 0, 0.02, 0.6, W2*0.78, 0, 0, -0.42);
    for(s=-1;s<=1;s+=2){ box("lens", a+0.7, yf+0.3, s*0.42, 0.03, 0.08, 0.2); box("tail", -b-0.56, yf+0.3, s*0.5, 0.03, 0.08, 0.12); }
    box("black", -0.85, yf+0.35, 0, 0.5, 0.42, 0.6); cyl("satin", -b-0.5, yf+0.2, 0.3, 0.05, 0.3, 0, 0, PI/2);
    rbox("satin", a+0.78, rF+0.05, 0, 0.12, 0.12, W2*0.8, 0.02);
    for(s=-1;s<=1;s+=2){ box("suit", 0.05, yf+0.48, s*0.28, 0.3, 0.38, 0.32); bin.add("helmet", RAIDT.geo.sph||(RAIDT.geo.sph=new THREE.SphereGeometry(0.5,lite?8:12,lite?6:8)), mkM(0.1, yf+0.82, s*0.28, 0,0,0, 0.26,0.28,0.26)); }
    decal(-0.2, yf+0.32, W2*0.43+0.025, 0.7, 0.22);
    top=yr+0.12; front=a+0.85; back=-b-0.62;
    mount=[[a-0.08,yf+0.62,-(hw-0.36)],[a-0.08,yf+0.62,hw-0.36],[-b+0.15,yf+0.62,-(hw-0.36)],[-b+0.15,yf+0.62,hw-0.36]];
  } else {
    /* ---- a light rally pickup: a crew cab, a covered bed with the spare, a bash plate, a light bar, a snorkel ---- */
    var yb=rM+0.24, BW3=Math.min(1.92, trk+0.24), xc0=-0.55, xw=0.62, xf=a+0.92, yt=yb+0.58, yroof=yb+1.12;
    for(s=-1;s<=1;s+=2) box("black", (a-b)/2, rM+0.12, s*0.45, a+b+1.9, 0.16, 0.08);
    prof("paint", raidtSide(xc0, xf, yb, [[a,rF,rF+0.1]], [[xf,yb+0.38],[xf-0.06,yt-0.02],[xw,yt],[xc0,yt]], lite), BW3, lite?0:0.03);
    prof("glass", [[xw,yt],[xc0+0.03,yt],[xc0+0.05,yroof],[xw-0.48,yroof]], BW3-0.14, 0);
    rbox("paint", (xc0+xw-0.48)/2+0.02, yroof+0.02, 0, xw-0.48-xc0+0.04, 0.05, BW3-0.08, 0.02);
    for(s=-1;s<=1;s+=2){ rod("paint",[xw,yt,s*(BW3/2-0.06)],[xw-0.48,yroof,s*(BW3/2-0.06)],0.035); box("paint", xc0+0.02, (yt+yroof)/2, s*(BW3/2-0.06), 0.07, yroof-yt, 0.06);
      box("black", xc0+0.62, (yt+yroof)/2, s*(BW3/2-0.064), 0.05, yroof-yt-0.04, 0.03); box("black", xw-0.04, yt+0.08, s*(BW3/2+0.08), 0.06, 0.12, 0.16); }
    prof("paint", raidtSide(-b-0.95, xc0-0.03, yb, [[-b,rR,rR+0.1]], [[xc0-0.03,yt-0.08],[-b-0.95,yt-0.08]], lite), BW3, lite?0:0.03);
    box("black", (-b-0.95+xc0-0.03)/2, yt-0.07, 0, xc0+b+0.86, 0.02, BW3-0.12);
    cyl("black", -b-0.2, yt+0.04, 0, rR*0.9, 0.24, 0, 0, 0); cyl("satin", -b-0.2, yt+0.17, 0, rR*0.4, 0.02, 0, 0, 0);
    rod("cage",[xc0-0.1,yt-0.08,-(BW3/2-0.12)],[xc0-0.1,yroof+0.02,-(BW3/2-0.12)],0.03); rod("cage",[xc0-0.1,yt-0.08,BW3/2-0.12],[xc0-0.1,yroof+0.02,BW3/2-0.12],0.03);
    box("black", xw-0.36, yroof+0.1, 0, 0.1, 0.07, BW3-0.4); for(i=0;i<4;i++) box("lens", xw-0.3, yroof+0.1, -0.54+i*0.36, 0.02, 0.05, 0.24);
    box("black", xf+0.02, yb+0.26, 0, 0.04, 0.2, BW3-0.5); for(s=-1;s<=1;s+=2){ box("lens", xf+0.02, yb+0.28, s*(BW3/2-0.24), 0.03, 0.12, 0.26); box("tail", -b-0.96, yt-0.2, s*(BW3/2-0.1), 0.03, 0.22, 0.1); }
    rbox("satin", xf+0.12, yb-0.02, 0, 0.18, 0.2, BW3-0.1, 0.03); box("satin", xf-0.1, rF-0.02, 0, 0.6, 0.04, 1.1, 0, 0, 0.35);
    rbox("satin", -b-1.0, yb-0.02, 0, 0.12, 0.16, BW3-0.1, 0.03);
    cyl("black", a+0.25, yt+0.25, -(BW3/2+0.03), 0.05, 0.7); box("black", a+0.25, yt+0.62, -(BW3/2+0.03), 0.14, 0.08, 0.12);
    for(s=-1;s<=1;s+=2){ box("black", a-0.05-rF*0.8, yb-0.18, s*(hw+0.02), 0.03, 0.3, tw*1.05); box("black", -b-rR-0.1, yb-0.2, s*(hw+0.02), 0.03, 0.34, tw*1.05); }
    decal(0.05, yb+0.32, BW3/2+0.006, 0.9, 0.3);
    top=yroof+0.16; front=xf+0.22; back=-b-1.07;
    mount=[[a,yb+0.25,-(hw-0.38)],[a,yb+0.25,hw-0.38],[-b+0.12,yb+0.2,-(hw-0.38)],[-b+0.12,yb+0.2,hw-0.38]];
  }
  raidtBinTo(bin, body, mats);
  /* the wheels: on the truck (not the body), placed every frame */
  var U={cls:cls, a:a, b:b, hw:hw, rF:rF, rR:rR, tw:tw, top:top, front:front, back:back, len:front-back, width:trk+tw, mount:mount, wheels:[], spins:[], body:body, mats:mats,
    solidF:!!dims.solidF, solidR:!!dims.solidR, brk:null, spin:0, links:null, shocks:null, out:[0,0,0,0]};
  for(i=0;i<4;i++){ var R=i<2?rF:rR, side=(i%2===0)?-1:1, w=bogtWheel(R, tw, R*0.62, "mt", side, spec.rim, cls==="heavy", mats, lite);
    w.position.set(i<2?a:-b, R*0.97, side*hw); g.add(w); U.wheels.push(w); U.spins.push(w.userData.spin); }
  /* the moving parts: shocks (coil-overs) and links (axle beams, arms, hub carriers), unit cylinders placed every frame */
  var nl=(U.solidF?1:4)+(U.solidR?1:4)+4;
  U.links=new THREE.InstancedMesh(cy, mats.cast, nl); U.links.castShadow=!lite; U.links.frustumCulled=false; g.add(U.links);
  U.shocks=new THREE.InstancedMesh(cy, mats.orange, 8); U.shocks.castShadow=!lite; U.shocks.frustumCulled=false; g.add(U.shocks);
  g.userData=U; raidTruckPose(g, null, 0);
  return g;
}
function raidtBinTo(bin, parent, mats){
  for(var k in bin){ if(typeof bin[k]!=="object"||!bin[k].length) continue;
    var m=new THREE.Mesh(mergeGeos(bin[k]), mats[k]); m.castShadow=k!=="glass" && k!=="decal" && GFX!=="lite"; m.receiveShadow=true; if(k==="decal") m.renderOrder=2; parent.add(m); }
}
/* one rod of an instanced set between two points (the truck's own coordinates), radius rr; rr 0 hides it */
function raidtRod(im, n, p, q, rr){
  var T=RAIDT, d=T.B.subVectors(q,p), L=d.length();
  if(rr<=0||L<1e-4){ T.M.makeScale(0,0,0); im.setMatrixAt(n,T.M); return; }
  T.Q.setFromUnitVectors(T.Y, d.multiplyScalar(1/L)); T.S.set(2*rr, L, 2*rr); T.A.addVectors(p,q).multiplyScalar(0.5);
  T.M.compose(T.A, T.Q, T.S); im.setMatrixAt(n, T.M);
}
var _rtP=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()], _rtH=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()], _rtV=new THREE.Vector3(), _rtW=new THREE.Vector3();
/* pose: {z, pitch, roll, wheelZ[4]} (the sim's, from rest; null = at rest), spin: wheel turn this frame (rad) */
function raidTruckPose(g, pose, spin){
  var U=g.userData, body=U.body, z=pose?pose.z:0, pitch=pose?pose.pitch:0, roll=pose?pose.roll:0, B=U.brk, i, n=0;
  var sag=0, sagP=0; if(B&&B.kind==="frame"){ sag=-0.05; sagP=B.zone==="front"?-0.03:B.zone==="rear"?0.03:0; }
  body.position.y=z+sag; body.rotation.set(roll, 0, pitch+sagP, "ZXY"); body.updateMatrix(); body.matrixWorldNeedsUpdate=true;
  U.spin=(U.spin-spin)%TAU;
  for(i=0;i<4;i++){ var w=U.wheels[i], R=i<2?U.rF:U.rR, side=(i%2===0)?-1:1, wz=pose?pose.wheelZ[i]:0, mine=B&&B.corner===i;
    var y=R*0.97+wz, sy=1, rx=0, sp=U.spin;
    if(mine&&B.kind==="tire"){ y-=R*0.13; sy=0.84; sp=B.spin0; }
    else if(mine&&B.kind==="axle"){ y-=R*0.1; rx=side*0.33; sp=B.spin0; }
    w.position.y=y; w.scale.y=sy; w.rotation.x=rx; U.spins[i].rotation.y=sp;
    _rtH[i].set(w.position.x, y, side*(U.hw-U.tw*0.5-0.04));
    _rtP[i].set(U.mount[i][0], U.mount[i][1], U.mount[i][2]).applyMatrix4(body.matrix); }
  /* shocks: a body (lower) and a shaft half, so a corner squashing shows as the shaft sliding in */
  for(i=0;i<4;i++){ var gone=B&&B.corner===i&&B.kind==="mount";
    if(gone){ _rtV.copy(_rtH[i]); _rtV.y+=0.35*(U.rF+U.rR); _rtV.x+=0.12; raidtRod(U.shocks, i*2, _rtH[i], _rtV, 0.05); raidtRod(U.shocks, i*2+1, _rtV, _rtV, 0); continue; }
    _rtV.lerpVectors(_rtH[i], _rtP[i], 0.55); raidtRod(U.shocks, i*2, _rtH[i], _rtV, U.cls==="heavy"?0.07:0.05); raidtRod(U.shocks, i*2+1, _rtV, _rtP[i], U.cls==="heavy"?0.03:0.022); }
  U.shocks.instanceMatrix.needsUpdate=true;
  /* links: a beam between the hubs on a solid axle, two arms a side on independent ends, a stub out to each wheel */
  var rl=U.cls==="heavy"?0.085:U.cls==="sxs"?0.03:0.06;
  [[0,1,U.solidF],[2,3,U.solidR]].forEach(function(e){
    if(e[2]){ raidtRod(U.links, n++, _rtH[e[0]], _rtH[e[1]], rl); return; }
    for(var k=0;k<2;k++){ var c=e[k], h=_rtH[c]; _rtW.set(h.x, U.mount[c][1]-0.22, U.mount[c][2]*0.55).applyMatrix4(body.matrix);
      _rtV.set(h.x+0.25, h.y-0.06, h.z); raidtRod(U.links, n++, _rtV, _rtW, rl*0.7); _rtV.set(h.x-0.25, h.y+0.02, h.z); raidtRod(U.links, n++, _rtV, _rtW, rl*0.7); } });
  for(i=0;i<4;i++){ _rtV.copy(_rtH[i]); _rtV.z+=((i%2===0)?-1:1)*U.tw*0.35; raidtRod(U.links, n++, _rtH[i], _rtV, rl*1.3); }
  U.links.instanceMatrix.needsUpdate=true;
}
/* a break to show (from the replay's last pose on): {corner, kind, zone}; null clears it */
function raidTruckBreak(g, brk){ var U=g.userData; U.brk=brk?{corner:brk.corner, kind:brk.kind, zone:brk.zone, spin0:U.spin}:null; }
/* a hub in world space (after raidTruckPose; g's matrixWorld up to date) */
function raidTruckHub(g, i, out){ var w=g.userData.wheels[i]; return out.copy(w.position).applyMatrix4(g.matrixWorld); }
