/* ===========================================================================
   7e2. FRONT DRIVE PARTS (Full / Ultra): what buildFAD (accessories.js) draws on the front of the engine. Lite keeps the plain
   drums and round belt that are still in accessories.js.
   A road engine wears one six-rib serpentine: crank, power steering pump (+Z), water pump, alternator (-Z), spring tensioner.
   The water pump and the tensioner run on the belt's flat back (side -1), so they turn the other way, as they do on the real
   thing. An engine with a carburettor wears two V-belts instead (alternator, power steering), with a slotted strap to
   tighten the alternator. Race cooling (an electric pump) leaves the crank, the alternator and the tensioner; a dry sump, race
   cooling or a centrifugal supercharger leaves off the power steering.
   Everything still sits in one plane, beltX, in front of the timing cover, tcF. Static parts go into the builder's buckets;
   each turning part is one mesh. All sizes are in bores (b) and all profiles run along the crank, front = +X.
   ==========================================================================*/
/* spin a profile [[x, r], ...] round the X axis: written back to front along the outside, each step keeps its own edges sharp */
function drvLathe(prof, seg){
  var pos=[], nor=[], uv=[], ix=[], i, j, L=0, acc=[0];
  for(j=1;j<prof.length;j++){ L+=Math.hypot(prof[j][0]-prof[j-1][0], prof[j][1]-prof[j-1][1]); acc.push(L); }
  for(j=0;j<prof.length-1;j++){
    var p=prof[j], q=prof[j+1], dx=q[0]-p[0], dr=q[1]-p[1], l=Math.hypot(dx,dr); if(l<1e-6) continue;
    var o=pos.length/3, w=seg+1;
    for(var e=0;e<2;e++) for(i=0;i<=seg;i++){
      var a=(i%seg)/seg*TAU, c=Math.cos(a), s=Math.sin(a), P=e?q:p;
      pos.push(P[0], c*P[1], s*P[1]); nor.push(-dr/l, c*dx/l, s*dx/l); uv.push(i/seg, acc[j+e]/L);
    }
    for(i=0;i<seg;i++) ix.push(o+i,o+i+1,o+w+i, o+i+1,o+w+i+1,o+w+i);
  }
  return drvGeo(pos, nor, uv, ix);
}
function drvGeo(pos, nor, uv, ix){
  var g=new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); return g;
}
/* a cast plate across the engine's front: the outline is a band stretched round the circles c [{y, z, r, bolt}], from x0 (back) to x1,
   with a raised rim and a sunk middle. bolt: a boss with a bolt head in it there. o: rim (its width), web (how far the middle is
   sunk), through (a slot right through: no middle) */
function drvPlate(B, key, c, x0, x1, o){
  o=o||{};
  var b=DCTX.bore, N=32, bev=b*0.014, rmin=1e9, i, j, U=[], C=[], d;
  for(i=0;i<c.length;i++) rmin=Math.min(rmin, c[i].r);
  var rim=Math.min(o.rim||b*0.045, rmin*0.7), web=o.web===undefined?(x1-x0)*0.5:o.web;
  for(i=0;i<N;i++){                                        /* the outline point that faces each way: insetting it is just a smaller r */
    var a=i/N*TAU, cy=Math.cos(a), sz=Math.sin(a), best=-1e9, bi=0;
    for(j=0;j<c.length;j++){ d=c[j].y*cy+c[j].z*sz+c[j].r; if(d>best){ best=d; bi=j; } }
    U.push([cy,sz]); C.push(c[bi]);
  }
  var pr=[[x0,0],[x1-bev,0],[x1,bev],[x1,rim],[o.through?x0:x1-web,rim+bev*0.5]];
  if(o.through) pr.push([x0,0]);
  var pos=[], nor=[], uv=[], ix=[];
  function pt(k, x, inset, nx, nr){ var u=U[k%N], q=C[k%N], y=q.y+u[0]*(q.r-inset), z=q.z+u[1]*(q.r-inset);
    pos.push(x,y,z); nor.push(nx, u[0]*nr, u[1]*nr); if(Math.abs(nx)>0.6) uv.push(z*TK, y*TK); else uv.push(k/N*4, x*TK); }
  for(j=0;j<pr.length-1;j++){
    var p=pr[j], q=pr[j+1], dx=q[0]-p[0], dr=p[1]-q[1], l=Math.hypot(dx,dr)||1, s=pos.length/3;
    for(i=0;i<=N;i++) pt(i, p[0], p[1], -dr/l, dx/l);
    for(i=0;i<=N;i++) pt(i, q[0], q[1], -dr/l, dx/l);
    for(i=0;i<N;i++) ix.push(s+i,s+i+1,s+N+1+i, s+i+1,s+N+2+i,s+N+1+i);
  }
  if(!o.through) for(j=0;j<2;j++){                          /* the sunk middle, and the back */
    var f=pos.length/3; for(i=0;i<N;i++) pt(i, j?x0:x1-web, j?0:rim+bev*0.5, j?-1:1, 0);
    for(i=1;i<N-1;i++) if(j) ix.push(f,f+i+1,f+i); else ix.push(f,f+i,f+i+1);
  }
  B.addW(key, drvGeo(pos, nor, uv, ix));
  for(i=0;i<c.length;i++) if(c[i].bolt){
    if(!o.through) B.add(key, CYL(c[i].r*0.70,c[i].r*0.76,web+b*0.012,12,false,2.2), x1-web*0.5+b*0.006, c[i].y, c[i].z, 0,0,-PI/2);
    B.hw("hex", x1+b*0.010, c[i].y, c[i].z, 0,0,-PI/2, Math.min(b*0.115, c[i].r*1.15));
  }
}
/* a round post from the block's front face out to a plate, with a foot */
function drvPost(B, key, y, z, r, x0, x1){
  var b=DCTX.bore; B.add(key, CYL(r*0.86,r,x1-x0,12,false,2.2), (x0+x1)/2, y, z, 0,0,-PI/2);
  B.add(key, CYL(r*1.25,r*1.35,b*0.05,12,false,2.2), x0+b*0.03, y, z, 0,0,-PI/2);
}
/* a pulley of belt radius r, w wide. o.kind: "rib" (six grooves), "flat" (a smooth crown for the belt's back), "vee" (o.rows grooves
   for belts o.t deep and o.vw wide). The face is dished; o.spokes opens it into that many arms. o.hub: the hub's radius */
function drvPulleyGeo(r, w, o){
  var b=DCTX.bore, hw=w/2, lt=b*0.014, lip=b*(o.kind==="flat"?0.012:0.022), pr=[], i, items=[], seg=o.seg||(r>b*0.34?36:26);
  var rI=r-b*(o.kind==="vee"?0.030:0.045), hub=o.hub||Math.min(b*0.13, r*0.5), xf=hw;
  if(o.kind==="vee"){
    var pit=w/o.rows, t=o.t, g;
    pr.push([-hw, rI]);
    for(i=0;i<o.rows;i++){ g=-hw+pit*(i+0.5); pr.push([g-pit*0.5+(i?0:0), r+t*0.80],[g-o.vw*0.56, r+t*0.80],[g-o.vw*0.30, r-b*0.012],[g+o.vw*0.30, r-b*0.012],[g+o.vw*0.56, r+t*0.80]); }
    pr.push([hw, r+t*0.80],[hw, r+t*0.80-b*0.030],[hw-pit*0.35, rI]);
    xf=hw-pit*0.35;
  } else {
    pr.push([-hw, rI],[-hw, r+lip],[-hw+lt, r+lip],[-hw+lt*1.8, r]);
    if(o.kind==="rib"){ var n=6, sp=(w-3.6*lt)/n; for(i=0;i<n;i++){ var x=-hw+1.8*lt+sp*i; pr.push([x+sp*0.5, r-b*0.017],[x+sp, r]); } }
    else pr.push([hw-lt*1.8, r]);
    pr.push([hw-lt, r+lip],[hw, r+lip],[hw, rI+b*0.008]);
  }
  var xw=o.xw===undefined?hw*0.05:o.xw;                     /* the face's depth: dished back from the rim */
  if(o.spokes){
    pr.push([-hw, rI]);
    var ln=rI-hub*0.8, m=(rI+hub*0.8)/2;
    for(i=0;i<o.spokes;i++){ var a=i/o.spokes*TAU+0.4; items.push({g:CYL(r*0.13, r*0.17, ln, 10, true, 2.2), m:mkM(xw, Math.cos(a)*m, Math.sin(a)*m, a,0,0, 0.42,1,1)}); }   /* oval arms */
    items.push({g:drvLathe([[xw-b*0.04,0.001],[xw-b*0.04,hub*1.15],[xw+b*0.035,hub*1.15],[xw+b*0.045,hub]], 20), m:_I4});
  } else {
    pr.push([xw+b*0.012, rI-b*0.012],[xw, rI-b*0.030],[xw+b*0.015, hub*1.25],[xw+b*0.045, hub]);
    items.push({g:drvLathe([[-hw,0.001],[-hw,rI]], seg), m:_I4});
  }
  items.unshift({g:drvLathe(pr, seg), m:_I4});
  /* the hub's nose and its nut */
  var nx=Math.max(xw+b*0.06, o.nose===undefined?hw*0.75:o.nose);
  items.push({g:drvLathe([[xw+b*0.045,hub],[nx,hub*0.94],[nx+b*0.010,hub*0.84],[nx+b*0.010,0.001]], 20), m:_I4});
  if(o.bolts) for(i=0;i<o.bolts;i++){ var ab=i/o.bolts*TAU; items.push({g:CYL(b*0.034,b*0.034,b*0.032,6,false,6), m:mkM(nx+b*0.022, Math.cos(ab)*hub*0.62, Math.sin(ab)*hub*0.62, 0,0,PI/2)}); }
  else { items.push({g:CYL(hub*0.62,hub*0.62,b*0.012,14,false,6), m:mkM(nx+b*0.014,0,0,0,0,PI/2)}); items.push({g:CYL(hub*0.46,hub*0.46,b*0.045,6,false,6), m:mkM(nx+b*0.040,0,0,0,0,PI/2)}); }
  return items;
}
function drvPulley(extras, r, w, x, y, z, k, o){
  var m=new THREE.Mesh(mergeGeos(drvPulleyGeo(r,w,o)), MATHI.lathe); m.castShadow=true; m.receiveShadow=true;
  if(o.mark) paintMark(m, w/2, r-DCTX.bore*0.040, r+DCTX.bore*0.018);
  m.position.set(x,y,z); extras.push(m); anim.spin.push({o:m, axis:"x", k:k});
  return m;
}
/* the crank pulley and the damper behind it, one turning group: the belt's grooves up front with a spoked hub and the crank bolt,
   the inertia ring behind (bonded on rubber, or the fat sealed ring of a viscous one) with its timing marks */
function drvDamper(p, extras, beltX, rP, w, o){
  var b=p.bore, D=new THREE.Group(), i, kind=p.damper, seg=40;
  var items=drvPulleyGeo(rP, w, Object.assign({spokes:5, hub:b*0.19, bolts:0, xw:-w*0.12, nose:w*0.30, seg:seg}, o));
  /* the crank bolt and its thick washer */
  items.push({g:drvLathe([[w*0.30,b*0.15],[w*0.30+b*0.035,b*0.15],[w*0.30+b*0.045,b*0.14],[w*0.30+b*0.045,0.001]], 20), m:_I4},
             {g:CYL(b*0.095,b*0.095,b*0.10,6,false,6), m:mkM(w*0.30+b*0.09,0,0,0,0,PI/2)});
  var mk=[], xb=-w/2-b*0.030, rR=0, wR=0;
  if(kind!=="none"){
    rR=kind==="viscous"?b*0.86:b*0.75; wR=kind==="viscous"?b*0.22:b*0.18;
    var x0=xb-wR, ri=rR-b*0.115;
    if(kind==="viscous") items.push({g:drvLathe([[x0,b*0.16],[x0,rR-b*0.02],[x0+b*0.02,rR],[xb-b*0.03,rR],[xb,rR-b*0.03],[xb,rR-b*0.055],[xb-b*0.02,rR-b*0.07],[xb-b*0.02,rP+b*0.05],[xb,rP+b*0.03],[xb,b*0.16]], seg), m:_I4});
    else items.push({g:drvLathe([[x0,ri],[x0,rR-b*0.012],[x0+b*0.012,rR],[xb-b*0.012,rR],[xb,rR-b*0.012],[xb,ri]], seg), m:_I4},
                    {g:drvLathe([[x0+b*0.02,b*0.16],[x0+b*0.02,ri-b*0.035],[xb+b*0.010,ri-b*0.035],[xb+b*0.010,b*0.16]], seg), m:_I4});
    if(kind==="rubber"){
      var rub=new THREE.Mesh(drvLathe([[x0,ri-b*0.036],[x0,ri],[xb-b*0.008,ri],[xb-b*0.008,ri-b*0.036]], seg), MAT.rubberFlat); D.add(rub);
    }
    /* timing marks across the ring: the zero line, and a scale of short ones after it */
    mk.push({g:BOX(wR*0.94,b*0.008,b*0.026), m:mkM((x0+xb)/2, rR+b*0.002, 0)});
    for(i=1;i<7;i++){ var at=i*0.085; mk.push({g:BOX(wR*(i%2?0.34:0.55),b*0.006,b*0.011), m:mkM(xb-wR*(i%2?0.17:0.275), Math.cos(at)*(rR+b*0.001), Math.sin(at)*(rR+b*0.001), at,0,0)}); }
  }
  mk.push({g:BOX(b*0.008,b*0.10,b*0.034), m:mkM(w*0.5+b*0.002, rP-b*0.028, 0)});   /* and the paint stripe on the pulley's rim that shows it turns */
  D.add(new THREE.Mesh(mergeGeos(items), MATHI.lathe)); D.add(new THREE.Mesh(mergeGeos(mk), MAT.paintMark));
  D.traverse(function(q){ if(q.isMesh){ q.castShadow=true; q.receiveShadow=true; } });
  D.position.set(beltX,0,0); D.userData.isDamper=true; D.userData.ring=[rR, xb-wR, xb];
  extras.push(D); anim.spin.push({o:D, axis:"x", k:1});
  return D;
}
/* where a backside pulley of radius r presses on the straight run from pulley A to pulley C (t the belt's thickness): f along it,
   push into it. Returns its centre and the run's direction */
function drvPress(A, C, t, r, f, push){
  var ra=A.r+t/2, rc=C.r+t/2, dz=C.z-A.z, dy=C.y-A.y, L=Math.hypot(dz,dy); dz/=L; dy/=L;
  var c=clamp((ra-rc)/L,-0.99,0.99), s=Math.sqrt(1-c*c), nz=dz*c+dy*s, ny=dy*c-dz*s;          /* the run's normal, out of the loop (as beltLoop's) */
  var az=A.z+nz*ra, ay=A.y+ny*ra, bz=C.z+nz*rc, by=C.y+ny*rc, h=r+t/2-push;
  return {y:lerp(ay,by,f)+ny*h, z:lerp(az,bz,f)+nz*h, ny:ny, nz:nz, dy:(by-ay)/L, dz:(bz-az)/L};
}
/* the whole front drive. q: {tcF, beltX, cool, cd}. Returns nothing: the blower, the centrifugal and the dry sump that come after
   run on belts of their own */
function buildDriveHi(B, p, extras, q){
  var b=p.bore, L=p.L, ve=L.vee, bx=L.boxer, ca=Math.cos(p.a), sa=Math.sin(p.a), tcF=q.tcF, X=q.beltX, i;
  var inl=!ve && !bx, face=p.bankLen/2-b*0.02;               /* the block's front face, which the brackets' posts stand on */
  var race=q.cool==="race", vb=p.cfg.intake==="carb" && p.head!=="billet_hemi";
  var ps=!race && p.oilSys!=="dry" && !(q.cd && q.cd.kind==="centri");
  var W=vb ? b*(ps?0.32:0.20) : b*0.23, t=vb ? b*0.085 : b*0.045, vw=b*0.115, rP=p.damper==="none"?b*0.46:b*0.56;
  var K=function(r, side){ return (side||1)*(rP+t/2)/(r+t/2); };

  /* ---- the crank's nose, damper and pulley ---- */
  B.add("steel", CYL(b*0.17,b*0.17, X-W/2-tcF+b*0.06, 18), (X-W/2+tcF)/2, 0, 0, 0,0,PI/2);
  B.add("rubberFlat", CYL(b*0.215,b*0.215,b*0.03,20), tcF+b*0.012, 0, 0, 0,0,PI/2);                     /* the front seal */
  var D=drvDamper(p, extras, X, rP, W, vb?{kind:"vee",rows:ps?2:1,t:t,vw:vw}:{kind:"rib"});
  if(p.damper!=="none"){                                    /* timing pointer: a bent tab off the cover, its tip over the ring */
    var R=D.userData.ring, pa=0.62, py=Math.cos(pa), pz=Math.sin(pa), rt=R[0]+b*0.05, xm=X+(R[1]+R[2])/2;
    B.add("steel", BOX(xm-tcF+b*0.03, b*0.016, b*0.09), (xm+tcF)/2, py*rt, pz*rt, pa,0,0);
    B.add("steel", BOX(b*0.016, b*0.17, b*0.13), tcF+b*0.008, py*(rt+b*0.07), pz*(rt+b*0.07), pa,0,0);
    B.add("steel", BOX(b*0.05, b*0.055, b*0.012), xm+b*0.01, py*(rt-b*0.022), pz*(rt-b*0.022), pa,0,0);
    B.hw("hex", tcF+b*0.016, py*(rt+b*0.10), pz*(rt+b*0.10), 0,0,-PI/2, b*0.075);
  }
  var crank={y:0, z:0, r:rP, side:1};

  /* ---- where things sit ---- */
  var wr=b*(vb?0.36:0.40), wpZ=inl ? b*0.12 : 0;
  var wpY=Math.max(ve ? p.deckH*ca*0.62 : bx ? p.caseH*1.05 : Math.min(p.deckH*0.45, b*1.25), rP+wr+b*0.15);
  var altR=b*0.50, aY, aZ, sY, sZ;
  if(ve){ var dv=Math.min(p.deckH, b*2.45)*0.93; aY=Math.max(dv*ca*1.02, wpY+b*0.42); aZ=-Math.max(dv*sa, b*1.42); if(vb) aY=wpY+b*0.50; }
  else if(bx){ aY=Math.max(p.caseH*1.15, wpY+b*0.10); aZ=-b*1.40; }
  else { aY=Math.min(p.deckH*0.62, wpY+b*0.45); aZ=-(p.caseW*0.5+b*0.36); }
  sY=ve ? aY : bx ? aY : wpY-b*0.02; sZ=ve ? -aZ*0.97 : -aZ;
  var rA=b*(vb?0.23:0.24), rS=b*0.33, altX1=X-W/2-b*0.045, altLen=Math.min(altX1-tcF, b*0.62), altX=altX1-altLen/2;
  var alt={y:aY, z:aZ, r:rA, side:1}, wp={y:wpY, z:wpZ, r:wr, side:(ps&&!vb)?-1:1}, st={y:sY, z:sZ, r:rS, side:1};
  /* bolt points on the front of the block and head: along the bank (u up it, v across it, + toward the valley or the middle) */
  function bankPt(s, u, v){ return ve ? {y:u*ca+v*sa, z:s*(u*sa-v*ca)} : bx ? {y:v, z:s*u} : {y:u, z:s*(p.bankW*0.5-v)}; }
  function lug(o, to, d){ var dy=to.y-o.y, dz=to.z-o.z, l=Math.hypot(dy,dz)||1; return {y:o.y+dy/l*d, z:o.z+dz/l*d}; }
  var xp1=X-W/2-b*0.06, xp0=xp1-b*0.13;                      /* the brackets' plane, just behind the pulleys */

  /* ---- alternator ---- */
  var hiA, loA;
  if(ve){ hiA=bankPt(-1, p.deckH+b*0.42, b*0.30); loA=bankPt(-1, b*1.15, b*0.12); }
  else if(bx){ hiA={y:aY+b*0.10, z:-b*0.55}; loA={y:aY-b*0.62, z:-b*0.92}; }
  else { hiA={y:Math.min(aY+b*0.52, p.deckH-b*0.12), z:-p.bankW*0.5+b*0.20}; loA={y:aY-b*0.52, z:-p.bankW*0.5+b*0.16}; }
  var turn=Math.atan2(loA.z-aZ, loA.y-aY)-PI;                /* the alternator is clocked so its pivot lug points at the lower bolt */
  if(!partAdd(B, "alternator", altX, aY, aZ, turn,0,-PI/2, altR, altLen, altR)) B.add("calu", CYL(altR,altR,altLen,22,false,2.2), altX, aY, aZ, 0,0,PI/2);
  B.add("steel", CYL(b*0.08,b*0.08,b*0.10,10), altX1+b*0.02, aY, aZ, 0,0,PI/2);
  B.add("wireRed", CYL(b*0.045,b*0.06,b*0.10,8), altX-altLen*0.52, aY+b*0.17, aZ-b*0.14, 0,0,PI/2);
  B.add("connGrey", BOX(b*0.10,b*0.12,b*0.16), altX-altLen*0.50, aY-b*0.14, aZ-b*0.12);
  ENGD.alt={x:altX-altLen*0.52-b*0.05, y:aY+b*0.17, z:aZ-b*0.14};
  drvPulley(extras, rA, vb?b*0.17:W, vb?X-(ps?W/4:0):X, aY, aZ, K(rA), Object.assign({mark:true, hub:b*0.10}, vb?{kind:"vee",rows:1,t:t,vw:vw}:{kind:"rib"}));
  var La=lug(alt, loA, altR*1.17), Lb=lug(alt, hiA, altR*1.17);

  /* ---- water pump: the modelled body, bolted up, or a cover plate where race cooling moved it to an electric one ---- */
  if(!race){
    var wl=X-W/2-b*0.02-tcF;
    if(partAdd(B, "waterPump", tcF, wpY, wpZ, 0,0,0, wl, b, b)){
      for(i=0;i<5;i++){ var wa=TAU/10+i*TAU/5; B.hw("hex", tcF+wl*0.13, wpY+Math.cos(wa)*b*0.375, wpZ+Math.sin(wa)*b*0.375, 0,0,-PI/2, b*0.085); }
    } else B.add("calu", CYL(b*0.28,b*0.34,wl,18,false,2.2), tcF+wl/2, wpY, wpZ, 0,0,PI/2);
    /* outlet neck and thermostat housing with its two bolts; the hoses are laid by engineDetail (every layout) */
    var thY=wpY+b*0.52, tx=tcF+b*0.20, tz=wpZ+b*0.18;
    B.add("calu", CYL(b*0.11,b*0.11,b*0.42,12), tx, wpY+b*0.30, tz);
    B.add("calu", CYL(b*0.15,b*0.15,b*0.09,16), tx, thY, tz);
    B.add("calu", BOX(b*0.40,b*0.04,b*0.14), tx, thY-b*0.05, tz);
    B.hw("hex", tcF+b*0.03, thY-b*0.03, tz, 0,0,0, b*0.08); B.hw("hex", tcF+b*0.37, thY-b*0.03, tz, 0,0,0, b*0.08);
    B.add("calu", CYL(b*0.08,b*0.09,b*0.12,14), tx, thY+b*0.10, tz);
    ENGD.pump={tcF:tcF, wpY:wpY, wpZ:wpZ, thY:thY};
    drvPulley(extras, wr, W, X, wpY, wpZ, K(wr, wp.side), Object.assign({mark:true, hub:b*0.15, bolts:4, xw:-W*0.05}, vb?{kind:"vee",rows:ps?2:1,t:t,vw:vw}:{kind:wp.side<0?"flat":"rib"}));
  } else {
    if(!ve || /pushrod|hemi/.test(p.head))   /* an overhead-cam V has no cover up in the vee to bolt it to */
      drvPlate(B, "calu", [{y:wpY,z:wpZ-b*0.17,r:b*0.13,bolt:1},{y:wpY,z:wpZ+b*0.17,r:b*0.13,bolt:1}], tcF-b*0.02, tcF+b*0.06, {web:b*0.02});
    B.add("dark", CYL(b*0.24,b*0.24,b*0.55,16), p.bankLen*0.30, bx? p.panTop-b*0.35 : p.panTop+b*0.55, bx? p.caseW*0.30 : p.caseW*0.5+b*0.30, 0,0,PI/2);  /* electric pump */
  }

  /* ---- power steering pump and its reservoir ---- */
  if(ps){
    var sl=X-W/2-b*0.03-tcF; ENGD.ps={x:tcF, y:sY, z:sZ, l:sl};
    if(!partAdd(B, "psPump", tcF, sY, sZ, 0,0,0, sl, b, b)) B.add("dark", CYL(b*0.28,b*0.28,sl*0.8,18), tcF+sl*0.4, sY, sZ, 0,0,PI/2);
    drvPulley(extras, rS, vb?b*0.17:W, vb?X+W/4:X, sY, sZ, K(rS), Object.assign({spokes:3, hub:b*0.12}, vb?{kind:"vee",rows:1,t:t,vw:vw}:{kind:"rib"}));
    var s1,s2;
    if(ve){ s1=bankPt(1, b*1.15, b*0.10); s2=bankPt(1, p.deckH+b*0.38, b*0.34); }
    else if(bx){ s1={y:sY-b*0.58, z:b*0.86}; s2={y:sY+b*0.06, z:b*0.62}; }
    else { s1={y:sY-b*0.42, z:p.bankW*0.5-b*0.12}; s2={y:sY+b*0.42, z:p.bankW*0.5-b*0.16}; }
    drvPlate(B, "calu", [{y:s1.y,z:s1.z,r:b*0.12,bolt:1},{y:s2.y,z:s2.z,r:b*0.12,bolt:1},{y:sY,z:sZ,r:b*0.30}], xp0, xp1);
    drvPost(B, "calu", s1.y, s1.z, b*0.10, face, xp0+b*0.02); drvPost(B, "calu", s2.y, s2.z, b*0.10, face, xp0+b*0.02);
  }

  /* ---- belts, tensioner and the alternator's bracket ---- */
  var plA=[{y:La.y,z:La.z,r:b*0.115,bolt:1},{y:loA.y,z:loA.z,r:b*0.125,bolt:1}];
  if(vb){
    var xA=ps?X-W/4:X;
    extras.push(beltMesh(xA, race?[crank,alt]:[crank,wp,alt], t/2, t/2, {w:vw, t:t, vee:true, ord:true}));
    if(ps) extras.push(beltMesh(X+W/4, [crank,st,wp], t/2, t/2, {w:vw, t:t, vee:true, ord:true}));
    /* the slotted strap the alternator swings on */
    drvPlate(B, "steel", [{y:hiA.y,z:hiA.z,r:b*0.075,bolt:1},{y:Lb.y+(Lb.y-hiA.y)*0.25,z:Lb.z+(Lb.z-hiA.z)*0.25,r:b*0.075}], xp1-b*0.05, xp1-b*0.02, {rim:b*0.036, through:true});
    B.hw("hex", xp1-b*0.01, Lb.y, Lb.z, 0,0,-PI/2, b*0.12);
    drvPost(B, "steel", hiA.y, hiA.z, b*0.06, face, xp1-b*0.05);
  } else {
    var rT=b*0.22, tp=drvPress(alt, crank, t, rT, 0.50, b*0.24), ten={y:tp.y, z:tp.z, r:rT, side:-1};
    var loop=race?[crank,alt,ten]:ps?[crank,st,wp,alt,ten]:[crank,wp,alt,ten];
    extras.push(beltMesh(X, loop, t/2, t/2, {w:b*0.195, t:t, ribs:6, ord:true}));
    drvPulley(extras, rT, W*0.92, X, ten.y, ten.z, K(rT,-1), {kind:"flat", hub:b*0.085});
    /* the tensioner: a round spring housing on the bracket, a cast arm to the pulley */
    var pv={y:ten.y+tp.dy*b*0.40-tp.ny*b*0.05, z:ten.z+tp.dz*b*0.40-tp.nz*b*0.05}, xa1=X-W*0.46-b*0.015, xa0=xa1-b*0.10;
    drvPlate(B, "malu", [{y:pv.y,z:pv.z,r:b*0.17},{y:ten.y,z:ten.z,r:b*0.095}], xa0, xa1, {web:b*0.03, rim:b*0.03});
    B.addW("malu", drvAt(drvLathe([[xa0-b*0.20,0.001],[xa0-b*0.20,b*0.185],[xa0-b*0.17,b*0.20],[xa0-b*0.03,b*0.20],[xa0-b*0.015,b*0.185],[xa0-b*0.015,b*0.15]], 24), pv.y, pv.z));
    B.addW("malu", drvAt(drvLathe([[xa1-b*0.03,b*0.10],[xa1+b*0.02,b*0.10],[xa1+b*0.03,b*0.085],[xa1+b*0.03,0.001]], 18), pv.y, pv.z));
    B.hw("hex", xa1+b*0.03, pv.y, pv.z, 0,0,-PI/2, b*0.10);
    drvPost(B, "calu", pv.y, pv.z, b*0.12, face, xa0-b*0.19);
    drvPlate(B, "calu", [{y:hiA.y,z:hiA.z,r:b*0.12,bolt:1},{y:Lb.y,z:Lb.z,r:b*0.11,bolt:1}], xp0, xp1);
    drvPost(B, "calu", hiA.y, hiA.z, b*0.10, face, xp0+b*0.02);
  }
  drvPlate(B, "calu", plA, xp0, xp1);
  drvPost(B, "calu", loA.y, loA.z, b*0.10, face, xp0+b*0.02);
}
function drvAt(g, y, z){ g.translate(0,y,z); return g; }
/* a centrifugal supercharger's step-up gearcase (its input shaft at hy, hz, the compressor's above it at vy) and the bracket that
   carries it off the block and the head */
function driveGearcase(B, p, tcF, X, hy, hz, vy){
  var b=p.bore, ca=Math.cos(p.a), sa=Math.sin(p.a), ve=p.L.vee, face=p.bankLen/2-b*0.02, x1=X-b*0.14, i, r=b*0.33;
  drvPlate(B, "malu", [{y:hy,z:hz,r:b*0.25},{y:vy,z:hz,r:r}], x1-b*0.24, x1, {web:b*0.02, rim:b*0.05});
  for(i=0;i<6;i++){ var a=i/5*PI, up=i>0&&i<5, py=(up?vy:hy)+Math.sin(a)*(r-b*0.035)*(up?1:0), pz=hz+Math.cos(a)*(up?r-b*0.035:b*0.22); B.hw("hex", x1, py, pz, 0,0,-PI/2, b*0.06); }
  B.addW("malu", drvAt(drvLathe([[x1-b*0.02,b*0.15],[x1+b*0.05,b*0.14],[x1+b*0.06,b*0.12],[x1+b*0.06,0.001]], 20), hy, hz));   /* input bearing nose */
  var s1=ve?{y:b*1.25*ca+b*0.1*sa, z:b*1.25*sa-b*0.1*ca}:{y:hy, z:Math.min(p.bankW*0.5,hz)-b*0.25}, s2={y:b*0.30, z:Math.min(p.caseW*0.5,hz)-b*0.16};
  drvPlate(B, "malu", [{y:s1.y,z:s1.z,r:b*0.12,bolt:1},{y:s2.y,z:s2.z,r:b*0.12,bolt:1},{y:hy,z:hz,r:b*0.24}], x1-b*0.38, x1-b*0.25);
  drvPost(B, "malu", s1.y, s1.z, b*0.10, face, x1-b*0.36); drvPost(B, "malu", s2.y, s2.z, b*0.10, face, x1-b*0.36);
}
