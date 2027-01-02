/* ===========================================================================
   10. ORBIT CONTROLS (touch + mouse, no examples/)
   ==========================================================================*/
function setupOrbit(cv){
  var ptrs={}, nptr=0, lastDist=0, idleTimer=0, pan=false;
  function markActive(){ camState.idle=0; camState.auto=false; failView.off=true; }
  /* mouse pan: right / middle drag (or shift + drag) slides the target across the screen plane, a pixel per pixel
     at the target's distance; kept within reach of the engine so it can't be lost off-screen */
  function panBy(dx,dy){
    var k=2*camState.r*Math.tan(camera.fov*Math.PI/360)/(cv.clientHeight||600), th=camState.theta, ph=camState.phi, cp=Math.cos(ph), T=camState.target;
    T.x=clamp(T.x-dx*k*Math.cos(th)-dy*k*cp*Math.sin(th), -7, 7);
    T.y=clamp(T.y+dy*k*Math.sin(ph), 1, 15);
    T.z=clamp(T.z+dx*k*Math.sin(th)-dy*k*cp*Math.cos(th), -7, 7);
  }
  function pos(e){ return {x:e.clientX, y:e.clientY}; }
  cv.style.touchAction="none";

  cv.addEventListener("pointerdown", function(e){
    if(!ptrs[e.pointerId]) nptr++;
    ptrs[e.pointerId]=pos(e); camState.dragging=true; markActive();
    pan = e.pointerType==="mouse" && (e.button===1 || e.button===2 || e.shiftKey);
    if(e.button===1) e.preventDefault();
    try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  });
  cv.addEventListener("pointermove", function(e){
    var p=ptrs[e.pointerId]; if(!p) return;
    var np=pos(e);
    if(nptr===1 && STAGE.on) stageTurn(np.x-p.x, np.y-p.y);   /* an event's setup screen: the camera goes round the car (stage.js) */
    else if(nptr===1 && pan) panBy(np.x-p.x, np.y-p.y);
    else if(nptr===1){
      camState.theta -= (np.x-p.x)*0.0085;
      camState.phi    = clamp(camState.phi - (np.y-p.y)*0.0065, 0.22, 1.52);
    }
    ptrs[e.pointerId]=np;
    if(nptr>=2){
      var ids=Object.keys(ptrs);
      var A=ptrs[ids[0]], Bp=ptrs[ids[1]];
      var d=Math.hypot(A.x-Bp.x, A.y-Bp.y);
      if(lastDist && STAGE.on) stageTurn(0, 0, lastDist/d);
      else if(lastDist) camState.r = clamp(camState.r*(lastDist/d), 7, 30);
      lastDist=d;
    }
    markActive();
  });
  function up(e){
    if(ptrs[e.pointerId]){ delete ptrs[e.pointerId]; nptr=Math.max(0,nptr-1); }
    if(nptr<2) lastDist=0;
    if(nptr===0) camState.dragging=false;
    camState.idle=0;
  }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("pointerleave", up);
  cv.addEventListener("wheel", function(e){
    if(STAGE.on) stageTurn(0, 0, 1+e.deltaY*0.0012); else camState.r=clamp(camState.r*(1+e.deltaY*0.0012), 7, 30);
    camState.idle=0; camState.auto=false;
    e.preventDefault();
  }, {passive:false});
  cv.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  cv.addEventListener("dblclick", function(){ frameEngine(); camState.idle=0; camState.auto=false; });
}

/* the orbit distance the camera can actually use: camState.r, cut short where the line out from the target would leave the clear
   middle of the garage (10 in from the side and back walls, where the bench, drums and tyres stand; 5.5 under the ceiling, clear of the lamps; 4 short
   of the open front), or where something tall in the room would come between the camera and the engine (roomTall, room.js): the
   camera stops short of it, and starts to come in as the view swings near it, so it never jumps. camState.r itself is untouched, so swinging back round to open floor zooms back out. Only while the garage
   is on show: teardown frames a part close in, and a photo with the garage hidden has nothing to hit. */
function camRoomR(){
  var r=camState.r, G=garageRoot&&garageRoot.visible&&garageRoot.children[0], u=G&&G.userData;
  if(!u||!u.roomW) return r;
  var T=camState.target, sp=Math.sin(camState.phi), d=[sp*Math.sin(camState.theta), Math.cos(camState.phi), sp*Math.cos(camState.theta)],
      lo=[-u.roomW/2+10, 0.5, -u.roomD/2+10], hi=[u.roomW/2-10, u.roomH-5.5, u.roomD/2-4], p=[T.x, T.y, T.z];
  for(var i=0;i<3;i++){ if(d[i]>1e-4) r=Math.min(r, (hi[i]-p[i])/d[i]); else if(d[i]<-1e-4) r=Math.min(r, (lo[i]-p[i])/d[i]); }
  var R=r, L=u.tall||[], N=36, s, t, far;
  L.forEach(function(b){
    for(s=0;s<=N;s++){                                   /* walk the line out; the nearer it passes to the box, the shorter it is cut there */
      t=R*s/N; far=-99;
      for(i=0;i<3;i++){ var q=p[i]+d[i]*t; far=Math.max(far, b[i]-q, q-b[i+3]); }
      r=Math.min(r, lerp(t, R, smoothstep(TALL_GAP, TALL_GAP+(b[6]||TALL_EASE), far)));
      if(far<TALL_GAP) break;
    }
  });
  return Math.max(3, r);
}
var TALL_GAP=1.6, TALL_EASE=4;                           /* how far short of a tall thing the camera stops, and how wide of it the easing starts */

/* ===========================================================================
   11. FRAME LOOP
   ==========================================================================*/
var _tmpV=new THREE.Vector3();
function tick(dt, t){
  /* --- camera --- */
  if(camState.autoForce===true) camState.auto=true;
  else if(camState.autoForce===false) camState.auto=false;
  else {
    if(!camState.dragging){
      camState.idle+=dt;
      if(camState.idle>6) camState.auto=true;
    }
  }
  if(camState.auto) camState.theta += dt*0.13;

  var sh=CALM?0:camState.shake, V=failCam(dt, camRoomR()), rr=V.r;   /* your view, or the way to the damage (particles.js) */
  camera.position.set(
    V.target.x + rr*Math.sin(V.phi)*Math.sin(V.theta),
    V.target.y + rr*Math.cos(V.phi),
    V.target.z + rr*Math.sin(V.phi)*Math.cos(V.theta));
  if(sh>0.0001){
    camera.position.x += Math.sin(t*61)*sh;
    camera.position.y += Math.sin(t*83)*sh*0.7;
    camera.position.z += Math.cos(t*47)*sh;
  }
  camera.lookAt(screenCam(dt, V.target));   /* Ultra: the dyno-pull move toward the workshop monitor (garage.js) */
  camState.shake *= Math.max(0, 1-dt*3.2);

  /* --- running parts --- */
  var frac = run.on ? clamp(run.rpm/Math.max(1000, run.redline), 0, 1.25) : 0;
  var spin = run.on ? (run.rpm/60)*TAU*dt : 0;
  var crank = run.on ? visCrank(run.rpm, dt) : 0;   /* the crank's drawn turn this frame (VIS_SPIN) */
  var i;
  for(i=0;i<anim.spin.length;i++){
    var sp=anim.spin[i], st=Math.min(crank*sp.k, VIS_SPIN.stepK*(DET?VIS_SPIN.blur:VIS_SPIN.step)); sp.o.rotation.x = (sp.o.rotation.x + st) % TAU;
    spinSmear(sp, sp.o, st);
  }
  /* belts: each one's print, and a toothed belt's teeth, move with the crank at that belt's own rate (beltAnim, intake.js) */
  if(crank) for(i=0;i<anim.belts.length;i++){ var bl=anim.belts[i]; bl.u.value=(bl.u.value+crank*bl.k)%1; if(bl.t) bl.t.value=(bl.t.value+crank*bl.kt)%1; }
  /* forced-induction wheels: a turbo's shaft follows the exhaust (revs x load) with spool lag, a geared blower wheel follows the crank (wheelStep, below) */
  WHEEL_TICK++;
  for(i=0;i<anim.turbos.length;i++){ var tb=anim.turbos[i]; var ws=wheelStep(tb.userData.wk, frac, dt); tb.rotation.x = (tb.rotation.x + ws) % TAU; spinSmear(tb.userData, tb, ws); }
  if(anim.internals){
    var IN=anim.internals; IN.theta += crank; IN.crank.rotation.x = IN.theta;
    /* rotary: each rotor rides its eccentric lobe and turns at a third of shaft speed (that is what makes the apexes trace the housing) */
    if(XRAY && IN.ports) for(var pi2=0; pi2<IN.ports.length; pi2++){   /* two-stroke: a port window glows while the crown is below its top edge */
      var po=IN.ports[pi2], cy2=po.cyl, f2=IN.theta+cy2.phase, ca2=Math.cos(cy2.ang), sa2=Math.sin(cy2.ang), py2=IN.r*Math.cos(f2), pz2=IN.r*Math.sin(f2), ly2=ca2*py2+sa2*pz2, lz2=-sa2*py2+ca2*pz2, crown=ly2+Math.sqrt(Math.max(0, IN.L*IN.L-lz2*lz2))+IN.ch;
      var open=crown<po.top-1e-4; po.m.material.opacity=open?(po.kind==="e"?0.95:0.85):0.18;
    }
    if(IN.op){   /* opposed pistons (the Deltic): each crank turns its own way; a piston rides its crank's pin along its cylinder */
      for(var cr=0; cr<IN.cranks.length; cr++){ var ck=IN.cranks[cr]; ck.g.rotation.x=ck.sign*IN.theta+ck.off; }
      if(XRAY){ var _Yo=new THREE.Vector3(0,1,0), _do=new THREE.Vector3(), _po=new THREE.Vector3(), _qo=new THREE.Vector3();
        for(var oi=0; oi<IN.op.length; oi++){
          var o=IN.op[oi], phi=o.c.sign*IN.theta+o.c.off+o.phase, py=IN.r*Math.cos(phi), pz=IN.r*Math.sin(phi);
          var au=py*o.u.y+pz*o.u.z, bv=-py*o.u.z+pz*o.u.y, sp=au+Math.sqrt(Math.max(0, IN.L*IN.L-bv*bv));
          _po.set(o.x, o.C.y+py, o.C.z+pz); _qo.set(o.x, o.C.y+o.u.y*sp, o.C.z+o.u.z*sp);
          var cc=sp+IN.ch-IN.pistonH/2; o.piston.position.set(o.x, o.C.y+o.u.y*cc, o.C.z+o.u.z*cc); o.piston.quaternion.setFromUnitVectors(_Yo, _do.set(0,o.u.y,o.u.z));
          _do.subVectors(_qo,_po); o.rod.position.copy(_po).addScaledVector(_do,0.5); o.rod.quaternion.setFromUnitVectors(_Yo, _do.normalize());
        }
      }
    }
    if(IN.rotors) for(var ri=0; ri<IN.rotors.length; ri++){ var ro=IN.rotors[ri], th=IN.theta+ro.phase; ro.g.position.set(ro.x, IN.e*Math.cos(th), IN.e*Math.sin(th)); ro.g.rotation.x=th/3; }
    if(XRAY){
      var _Y=new THREE.Vector3(0,1,0), _d=new THREE.Vector3(), _p=new THREE.Vector3(), _q=new THREE.Vector3();
      for(i=0;i<IN.cyls.length;i++){
        var cy=IN.cyls[i], f=IN.theta+cy.phase, ca=Math.cos(cy.ang), sa=Math.sin(cy.ang);
        var py=IN.r*Math.cos(f), pz=IN.r*Math.sin(f);
        var ly= ca*py + sa*pz, lz=-sa*py + ca*pz;
        var yp= ly + Math.sqrt(Math.max(0, IN.L*IN.L - lz*lz));
        _p.set(cy.px, py, pz);
        _q.set(cy.x, ca*yp, sa*yp);
        var yc = yp + IN.ch - IN.pistonH/2;
        cy.piston.position.set(cy.x, ca*yc, sa*yc); cy.piston.rotation.set(cy.ang,0,0);
        _d.subVectors(_q,_p); cy.rod.position.copy(_p).addScaledVector(_d,0.5);
        cy.rod.quaternion.setFromUnitVectors(_Y, _d.normalize());
      }
    }
  }
  GRIME_UNIFORM.value = clamp(run.wear||0, 0, 1.2);
  for(i=0;i<anim.fans.length;i++) anim.fans[i].rotation.x += spin*0.55*0.16;

  /* --- shake: the block sits on rubber mounts, so what you see is
         (a) residual 1st/2nd-order shaking force from the reciprocating masses (buzz, tiny),
         (b) mean torque reaction rolling the block against the mounts (blips rock it),
         (c) per-cycle torque ripple: lumpy idle on a big cam, worse with few cylinders,
         (d) a failure = something inside is now out of balance.
         Units: 1 = 100 mm. A rough four buzzes ~2 mm; a cammed V8 rolls a few degrees at idle.
         The 1st-order couple turns the block (an angle, ends moving ±x1 on a ~250 mm half-length), so it skips the ×4 that
         translation gets: a single rocks ~2° at idle, a triple under 1°, before 1.76.96.0 they rocked 20° and 8°. --- */
  var smooth = clamp(run.smooth===undefined?70:run.smooth, 0, 100);
  var rpm = run.on ? Math.max(0, run.rpm) : 0;
  var fHz = rpm/60;
  var F0 = 12.0, ZETA = 0.25;                       /* mount natural frequency (translation) */
  function trans(f){ var r=f/F0; return 1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(2*ZETA*r,2)); }
  var mScale = (run.stroke||86)/86;                 /* reciprocating mass × radius */
  var w2 = (rpm/1000)*(rpm/1000);
  var rough = clamp((1-smooth/100)/0.5, 0.15, 2.2);  /* computed smoothness (damper, stroke...) scales it all */
  var x1 = run.first  * mScale * w2 * trans(fHz)   * 0.055;                     /* rocking couple, 1× */
  var x2 = run.second * mScale * (1.7/(run.rodRatio||1.7)) * w2 * trans(2*fHz) * 0.060; /* 2× vertical */
  var xc = 0.0018 * clamp(run.load,0,1.2) * (1-smooth/100);                     /* combustion roughness floor */
  var VIS = 4.0;                                    /* on a phone 1 mm is half a pixel: exaggerate translation, keep the ratios */
  x1*=rough/2.5; x2*=rough*VIS; xc*=VIS;           /* x1 → radians about the mounts' centre */
  /* render: real sine below ~15 Hz (you can see it), smoothed noise above (a buzz at 60 fps) */
  function osc(f, k, phase){ var wgt=clamp((f-10)/8,0,1); var sn=Math.sin(TAU*f*t+phase);
    mnt.nz[k] += ((Math.random()*2-1) - mnt.nz[k]) * 0.75; return sn*(1-wgt) + mnt.nz[k]*wgt; }
  var vee = run.angle||0, ang = deg(vee/2);
  /* 2nd-order force acts along the cylinder axes: vertical for inlines, split along both banks for a vee, cancels to lateral for a boxer */
  var s2y = x2 * osc(2*fHz,0,0) * (vee>=170 ? 0.15 : Math.cos(ang));
  var s2z = x2 * osc(2*fHz,1,1.1) * (vee>=170 ? 0.8 : Math.sin(ang)*0.7);
  /* 1st-order couple → pitch and yaw about the mounts, a quarter turn apart (it rotates with the crank), pitch the bigger */
  var s1p = x1 * osc(fHz,2,2.3), s1y = x1 * osc(fHz,3,2.3+Math.PI/2) * 0.6;
  var rc  = xc * (Math.random()*2-1);
  /* torque reaction: mean torque leans the block; spring-damper so it rocks and settles */
  var nCyl = run.n||4, frac = run.on ? clamp(rpm/Math.max(1000, run.redline), 0, 1.25) : 0;
  var load = run.on ? clamp(run.load,0,1.2) : 0;
  var lean = deg(2.6) * load * (0.45+0.55*Math.min(1,frac*1.4)) * Math.sqrt(4/nCyl) * (vee>=170?0.6:1);
  /* idle lope: per-cycle variation, grows with overlap, fades with rpm, and a triple/four pulses harder than a twelve */
  var cycleHz = Math.max(0.5, rpm/120);
  mnt.lopeT += dt;
  if(mnt.lopeT > 1/cycleHz){ mnt.lopeT = 0; var overlap = clamp(((run.cam||40)-45)/55, 0, 1);
    var lopeAmp = deg(0.9) * (1+0.5*(run.wear||0)) * (0.25+overlap) * Math.pow(Math.max(0,1-frac*1.8),2) * Math.min(2, 4/nCyl) * (run.on?1:0);   /* a single lopes twice a four, not four times */
    mnt.lope = (Math.random()*2-1) * lopeAmp; }
  var target = run.on ? (lean + mnt.lope) : 0;
  var kR = Math.pow(TAU*6.0,2), cR = 2*0.35*TAU*6.0;   /* ~6 Hz roll mode on the mounts, ζ 0.35 */
  var steps = Math.max(1, Math.ceil(dt/0.006)), h = dt/steps;  /* semi-implicit Euler, sub-stepped: stable on slow frames */
  for(i=0;i<steps;i++){ mnt.rollV += (kR*(target - mnt.roll) - cR*mnt.rollV)*h; mnt.roll += mnt.rollV*h; }
  if(!isFinite(mnt.roll)||Math.abs(mnt.roll)>0.5){ mnt.roll=0; mnt.rollV=0; }
  /* failure: a rod, a piston or a valve is now loose in there */
  var fy=0, fz=0, fr=0;
  if(run.fail){
    if(!failFx.started) startFail(run.failKind);
    var sev = failFx.kind==="rod"||failFx.kind==="crank" ? 1.0 : failFx.kind==="valve"||failFx.kind==="seize" ? 0.6 : 0.25;
    var calm = Math.max(0.15, 1-failFx.t*0.4);
    fy=(Math.random()*2-1)*0.045*sev*calm; fz=(Math.random()*2-1)*0.035*sev*calm; fr=(Math.random()*2-1)*deg(2.5)*sev*calm;
    if(failFx.rattle>0){ fy+=(Math.random()*2-1)*0.012*failFx.rattle; fz+=(Math.random()*2-1)*0.010*failFx.rattle; }
  } else if(failFx.started && failView.k<=0) cleanupFail();   /* once the view has eased back: the hole doesn't heal while you look at it */
  if(engineShake){
    engineShake.position.set(rc*0.6, s2y + rc + fy, s2z + rc*0.8 + fz);
    engineShake.rotation.set(mnt.roll + fr, s1y, s1p);
  }
  if(heatZones){ var pulse=0.5+0.5*Math.sin(t*5.0); for(i=0;i<heatZones.length;i++){ var hz=heatZones[i]; if(hz.pulse&&hz.zone<16) HEAT_UNIFORM.value[hz.zone].w = hz.amount*(0.7+0.3*pulse); } }
  /* --- header glow --- */
  var glow = run.on ? clamp(frac*frac*1.7*clamp(run.load,0,1.2), 0, 1.35) : 0;
  if(run.fail) glow = Math.max(glow, failFx.glow);
  for(i=0;i<anim.glowMats.length;i++){
    var m=anim.glowMats[i];
    var target = glow*(i===0?1.0:(i===1?0.62:0.80));
    if(run.fail && failFx.kind==="turbo") target = i===2 ? failFx.glow : glow*0.5;
    if(run.fail && failFx.kind==="seize") target = i===2 ? glow*0.5 : failFx.glow;
    m.emissiveIntensity += (target*0.75-m.emissiveIntensity)*Math.min(1, dt*2.4);
    var ge=clamp(m.emissiveIntensity/0.85,0,1);
    m.emissive.copy(GLOW_LO).lerp(GLOW_HI, ge);   /* dull cherry first, orange when it is really hot */
    m.color.copy(m.userData.cold||(m.userData.cold=m.color.clone())).multiplyScalar(1-0.8*ge);   /* and the scale on hot steel is dark: a grey pipe under the glow came out pink */
  }

  hazeK+=(clamp(glow*1.2+(run.on?frac*0.25:0),0,1)-hazeK)*Math.min(1,dt*1.2); heatHaze(exhaustPoint(), hazeK, 3.2, t);

  /* --- particles --- */
  if(fxRoot){
    var ep=exhaustPoint();
    if(run.on && frac>0.10 && Math.random() < clamp(frac*0.9,0,0.85)){
      _tmpV.copy(ep); _tmpV.x+=(Math.random()-0.5)*1.4; _tmpV.z+=(Math.random()-0.5)*1.4;
      emit("haze", _tmpV);
    }
    /* diesel black smoke: rate and puff size follow the opacity; capped for phones */
    smokeP.copy(ep);
    if(run.on && run.smoke>0.03 && !run.fail && fxCount()<(GFX==="lite"?200:380)){
      smokeAcc += dt*(10+70*run.smoke*run.smoke)*Math.min(1,frac*2.2+0.3);
      while(smokeAcc>=1){
        smokeAcc-=1; _tmpV2.copy(smokeP); _tmpV2.x+=(Math.random()-0.5)*0.5; _tmpV2.z+=(Math.random()-0.5)*0.5;
        var bs=emit("smokeBlack", _tmpV2), bk=0.55+run.smoke*1.2;
        bs.s0*=bk; bs.s1*=bk; bs.a*=0.45+run.smoke*0.55; bs.vy*=1+run.smoke*0.4;
      }
    } else smokeAcc=0;
    if(run.fail) stepFail(dt);
    else if(failFx.debris.length) stepDebris(dt);
    n2oPurgeStep(dt);
    alsStep(dt);
    stepParticles(dt);
  }
}
var GLOW_LO=sc(0xb01c04), GLOW_HI=sc(0xff6e10), hazeK=0, exhaustTipW=null, smokeAcc=0, smokeP=new THREE.Vector3();
/* How fast the crank is drawn turning. A real crank turns 13 to 150 times a second, far more than a 30-60 fps screen can show:
   drawn true to speed (or at the old fixed sixth of it) a pulley's paint mark or a ring of bolts lands almost anywhere each
   frame, so it looks stopped, jerky or running backwards (the wagon-wheel effect), and a phone at 30 fps gets it worst. So the
   drawn speed eases from about 1.2 turns a second at idle toward max (rad/s) up the rev range (half of max at `half` rpm), and
   one frame never turns more than `step` radians, a slow phone drawing it a little slower rather than strobing. The pulleys,
   belts, damper, flywheel and the X-ray crank and pistons all take this one number, so they stay in step with each other.
   That is Lite. Full / Ultra smear a fast part the way a camera does (spinSmear, below), so there the drawn speed runs about
   four times higher (maxHi rad/s, half of it at halfHi rpm, up to `blur` radians a frame) and keeps climbing with the revs.
   A small pulley turns faster than the crank; its own turn is held to stepK times the frame limit. */
var VIS_SPIN={max:17, half:1000, step:0.34, blur:0.95, stepK:1.5, maxHi:70, halfHi:5000};
function visCrank(rpm, dt){
  if(!(rpm>0)) return 0;
  return DET ? Math.min(VIS_SPIN.maxHi*rpm/(rpm+VIS_SPIN.halfHi)*dt, VIS_SPIN.blur) : Math.min(VIS_SPIN.max*rpm/(rpm+VIS_SPIN.half)*dt, VIS_SPIN.step);
}
/* Motion smear, Full / Ultra. A camera's shutter is open for part of each frame, so a fast pulley or turbo wheel films as a
   smear: the round body stays sharp, the bolts, paint mark and blades streak. That smear is what lets the part be drawn turning
   several times faster than the slow speeds above without its bolts strobing. Each spinning part gets a few see-through copies (five on Ultra, three on Full)
   of itself ("ghosts") laid back along the arc it turned through this frame, weighted 1/2, 1/3, 1/4 and on so every position counts the
   same. They show only while a frame's turn is big enough to need them, never in X-ray, and cast no shadow. `h` holds the ghosts
   (the anim.spin entry, or a wheel's userData), `o` is the part, `st` this frame's turn in radians. */
var SMEAR={on:0.10, mats:{}};
function smearMat(src, j){
  var k=src.uuid+"|"+j, m=SMEAR.mats[k];
  if(!m){ m=src.clone(); m.userData={}; m.transparent=true; m.opacity=1/(j+1); m.depthWrite=false; m.polygonOffset=true; m.polygonOffsetFactor=-1; m.polygonOffsetUnits=-2;
    m.addEventListener("dispose", function(){ delete SMEAR.mats[k]; }); SMEAR.mats[k]=m; }
  return m;
}
function spinSmear(h, o, st){
  var on = DET>0 && !XRAY && o.visible && o.parent && Math.abs(st)>SMEAR.on, gh=h.gh, j;
  if(!on){ if(gh) for(j=0;j<gh.length;j++) gh[j].visible=false; return; }
  if(!gh || gh[0].parent!==o.parent){
    gh=h.gh=[]; var n=DET>1?5:3; o.updateMatrixWorld(true);
    var inv=new THREE.Matrix4().copy(o.matrixWorld).invert();
    for(j=1;j<=n;j++){
      var g=new THREE.Group(); g.renderOrder=j;
      o.traverse(function(m){
        if(!m.isMesh || !m.geometry || m.userData.round) return;   /* round: looks the same at every angle, nothing to smear */
        var src=m.userData.solidMat||m.material; if(!src || Array.isArray(src)) return;
        var c=new THREE.Mesh(m.geometry, smearMat(src, j)); c.userData.ghost=true; c.renderOrder=j; c.matrixAutoUpdate=false;
        c.matrix.multiplyMatrices(inv, m.matrixWorld); g.add(c);
      });
      o.parent.add(g); gh.push(g);
    }
  }
  for(j=0;j<gh.length;j++){
    var q=gh[j]; q.visible=true; q.position.copy(o.position); q.scale.copy(o.scale); q.rotation.copy(o.rotation); q.rotation.x -= st*(j+1)/(gh.length+1);
  }
}
/* How fast a compressor or turbine wheel is drawn turning. Two kinds, set where the wheel is built (wheelKind, intake.js):
     turbo  the shaft is not geared to anything. Its speed comes from the exhaust: revs times load, up to the speed the
            compressor needs for the boost the build asks for (`n`, rpm: a small wheel has to turn faster than a big one for
            the same boost). It takes `tau` seconds to spool up, longer for a big wheel, and coasts down about three times
            slower, so it keeps turning for a moment after the throttle shuts or the engine stops.
     gear   a centrifugal blower: the crank, times the belt ratio, times the step-up gears in the head unit (`k`).
   Real wheels turn 10,000 to 200,000 rpm, a blur. Drawn, the speed eases toward WHEEL_SPIN.max (rad/s, half of it at `half`
   rpm) and one frame never turns more than `step`, under half the gap between two blades, so it reads as running forward. */
var WHEEL_SPIN={max:13, half:35000, step:0.22, idle:0.07, coast:3, maxHi:95, halfHi:60000, blur:1.5};   /* maxHi, halfHi, blur: Full / Ultra, where the smear (spinSmear) hides the strobing */
var WHEEL_TICK=0;
function wheelStep(wk, frac, dt){
  if(!wk) return 0;
  if(wk.tick===WHEEL_TICK) return wk.step;   /* a turbo's two wheels share one shaft: worked out once a frame */
  wk.tick=WHEEL_TICK;
  var n;
  if(wk.k){ n = run.on ? run.rpm*wk.k : 0; }
  else {
    var e = run.on ? clamp(frac,0,1.1)*(0.15+0.85*clamp(run.load,0,1.2)) : 0;
    var tgt = run.on ? wk.n*(WHEEL_SPIN.idle+(1-WHEEL_SPIN.idle)*Math.min(1, Math.pow(e,0.7))) : 0;
    var tau = tgt>wk.w ? wk.tau : wk.tau*WHEEL_SPIN.coast;
    wk.w += (tgt-wk.w)*Math.min(1, dt/tau); if(wk.w<50) wk.w=0;
    n = wk.w;
  }
  wk.rpm=n;
  if(!(n>0)) return (wk.step=0);
  return (wk.step = DET ? Math.min(WHEEL_SPIN.maxHi*n/(n+WHEEL_SPIN.halfHi)*dt, WHEEL_SPIN.blur) : Math.min(WHEEL_SPIN.max*n/(n+WHEEL_SPIN.half)*dt, WHEEL_SPIN.step));
}
function exhaustPoint(){
  if(exhaustTipW) return _tmpV.copy(exhaustTipW);
  return _tmpV.set(camState.target.x-2.2, camState.target.y-2.4, camState.target.z+3.4);
}

/* frame pacing. rAF fires at the display rate: 120 Hz on a ProMotion iPad or a gaming phone.
   With a cap set, a vsync that comes too soon after the last drawn frame is skipped and the clock
   keeps running, so the next frame's dt covers the gap. The drawn frames follow a 1/cap grid, so a
   90 or 144 Hz screen still averages the cap instead of dropping to half. Every rAF loop that asks
   in the same vsync gets the same answer (they share the timestamp), so the app's tick skips with it. */
var viewOff=false, capMs=0, idleMs=0, gateT=-1, gateOk=true, lastDraw=0, fpsWin={t0:0, last:0, n:0}, fpsStat={fps:0, ms:0};
function frameDue(now){
  if(now===gateT) return gateOk;
  gateT=now; var el=now-lastDraw, cm=Math.max(capMs, idleMs);   /* idleMs: the still garage settles to ~30 fps (loop sets it) */
  gateOk = !cm || el<0 || el>=cm-1;
  if(gateOk) lastDraw = (!cm || el<0 || el>2*cm) ? now : Math.min(now, lastDraw+cm);
  return gateOk;
}
/* fps meter: drawn frames over ~0.5 s of rAF timestamps; a gap over 3 s (hidden tab) restarts it */
function fpsCount(now){
  var w=fpsWin;
  if(!w.t0 || now<w.last || now-w.last>3000){ w.t0=w.last=now; w.n=0; return; }
  w.n++; w.last=now;
  if(now-w.t0>=500){ fpsStat={fps:w.n*1000/(now-w.t0), ms:(now-w.t0)/w.n}; w.t0=now; w.n=0; }
}

/* how smoothly it ran, for the anonymous play counts (app/analytics.js, 1.76.241.0). Frames this loop draws anyway are counted in
   one-second samples, and each sample is judged against what the loop was trying to draw in that second (tgt: the 60 cap or a
   plain 60, the still garage's 30), so a deliberate cap never reads as slow. Only how many samples were slow (under 55% of tgt),
   okay or smooth (85% and up) is kept: all for the visit, run since the run under way began. tgt 0 is a view that rests on
   purpose (an event's setup screen, the trophy room, the 24 Hours' time-lapse, the view switched off): no sample. A gap of over
   1.5 s (the tab was hidden) or a change of tgt throws the second away. No timer and no draw of its own: it never wakes anything. */
var SMO={t0:0, last:0, n:0, tgt:0, all:[0,0,0], run:[0,0,0]};
function smoTick(now, tgt){ var w=SMO; if(!tgt || tgt!==w.tgt || now<w.last || now-w.last>1500){ w.t0=w.last=now; w.n=0; w.tgt=tgt; return; } w.n++; w.last=now; if(now-w.t0>=1000){ var r=w.n*1000/(now-w.t0)/tgt, b=r>=0.85?2:r>=0.55?1:0; w.all[b]++; w.run[b]++; w.t0=now; w.n=0; } }
function smoTgt(){ if(STAGE.on || (ROAD.on && ROAD.minMs)) return 0; var cm=Math.max(capMs, idleMs); return cm ? Math.min(60, Math.round(1000/cm)) : 60; }

/* entering an event: a clean cut instead of a stutter. The frame an event scene first owns the canvas draws nothing and the view goes
   black (#gl.evcut); the event's first frame (any texture upload or shader compile left after the warm-up) draws behind the black, and
   the frame after that the view fades back in (style.css). Leaving an event, the pits and the trophy room keep the plain cut. */
var EVCUT={last:"", n:0};
function evCut(){
  var es=ENGINE_VIS.eventScene(), was=EVCUT.last; EVCUT.last=es;
  if(es && !was && es!=="pits" && es!=="trophy"){ EVCUT.n=2; canvasEl.classList.add("evcut"); return true; }
  if(EVCUT.n>0 && --EVCUT.n===0) canvasEl.classList.remove("evcut");
  if(!es && canvasEl.classList.contains("evcut")){ EVCUT.n=0; canvasEl.classList.remove("evcut"); }
  return false;
}
/* draw the event scene that owns the view, if one does */
function eventDraw(now){
  evRest(now);   /* here too: a first draw can come from a resize, and the event left behind should be gone before the new one is sent */
  if(ROAD.on && ROAD.W){ if(ROAD.minMs && now-ROAD.lastR<ROAD.minMs && now>=ROAD.lastR) return true; ROAD.lastR=now; roadRender(); return true; }
  if(HILL.on && HILL.W){ hillRender(); return true; }
  if(OVAL.on && OVAL.built){ ovalRender(); return true; }
  if(SALT.on && SALT.built){ saltRender(); return true; }
  if(BOG.on && BOG.built){ bogRender(); return true; }
  if(BOAT.on && BOAT.built){ boatRender(); return true; }
  if(PULL.on && PULL.built){ pullRender(); return true; }
  if(STRIP.on && STRIP.built){ if(STRIP.post) stripPostStep(); stripRender(); return true; }
  return false;
}
var DRAWN=null;   /* ENGINE_VIS.onDraw */
function loop(now){
  rafId=requestAnimationFrame(loop);
  if(!renderer || OPENING.hold) return;   /* nothing to see yet (opening.js) */
  now = now>0 ? now : performance.now();
  if(!frameDue(now)) return;
  evRest(now);   /* the events left behind let go of their graphics memory (evrest.js) */
  if(viewOff){ smoTick(now, 0); clock.getDelta(); return; }
  fpsCount(now);
  idleMs=0;   /* every drawn frame decides again; only the still garage below slows the next one */
  renderer.shadowMap.autoUpdate=true;   /* only the garage shadow gate below turns it off, and only around its own draw */
  if(STAGE.on && !(TROPHY.on && TROPHY.built) && !TD.on){ if(!stageDue(now)){ smoTick(now, 0); return; } }   /* an event's setup screen: a still on Lite, 30 a second above (stage.js) */
  var dt=Math.min(clock.getDelta(), 0.05);
  if(!STAGE.on) evGov(now);   /* the strip's frame saver: watches the rate on the strip, puts everything back when it is left. Before tick, so a step's resize
                   (which resets the strip camera's lens shift) is followed by the camera update; a remembered level lands behind the entry's black frame */
  if(TROPHY.on && TROPHY.built){ smoTick(now, 0); trophyFrame(now); return; }   /* trophy room: its own scene, drawn only when something moved */
  tick(dt, clock.elapsedTime);
  if(STAGE.on && !TD.on) stageStep(now);
  if(TD.on) tdStep(dt, clock.elapsedTime);   /* teardown view: pulse the failed part */
  if(evCut()) return;   /* entering an event: this frame only blacks the view out, the event draws from the next one */
  if(eventDraw(now)){ smoTick(now, smoTgt()); if(DRAWN) DRAWN(canvasEl); return; }   /* a clip being filmed takes its copy here, while the picture is still there (app/clip.js) */
  if(PITS.on && PITS.built && !TD.on){ smoTick(now, smoTgt()); pitsRender(dt); return; }   /* race night: the pits between rounds */
  idleMs = (capMs && !garageLive() && !camState.dragging) ? 1000/30 : 0;   /* phones: engine off, nothing but the slow orbit moving and a cap set: the garage draws at ~30 fps */
  smoTick(now, smoTgt());   /* after idleMs: a still garage is judged against its own 30 */
  garageShadowGate(now);   /* every tier: the key light's shadow map is redrawn only when a caster, the light or the tier changed (or once a second) */
  var sv=ultraSaver(now), ao=composer&&composer.aoPass;   /* Ultra: which of the two extra passes can keep last draw's result */
  ultraFloor(!!(sv&1));   /* Ultra: the sealed floor's mirror pass (and the stock floor back when the tier drops) */
  if(ao) ao.reuse=!!(sv&2);
  if(GFX!=="lite"&&composer) composer.render(); else renderer.render(scene, camera);
  pinTell();   /* Build's part labels follow the camera (pins.js) */
  if(ao) ao.reuse=false;   /* photo, resize and every other draw path get the full passes */
  renderer.shadowMap.autoUpdate=true;   /* photo, resize and every other draw path see the stock behaviour */
}
/* Garage shadow gate, every tier (Ultra's 4096 map was the first reason; a phone's 1024 map is the same share of its frame). The map costs ~a quarter of the frame's draws and nearly all of its fill, yet a still room never changes it.
   Fingerprint every visible shadow caster (world matrix, instance matrices, geometry, draw range) plus the light and tier; on any change
   redraw for a few frames, and always while the engine runs, a part build/teardown is in flight, or an effect is live. Safety net: once a second. */
var _gs={sig:"", hold:0, t:-1e9, a:0, b:0, n:0, f:0};
function gsCaster(o){
  if(!o.castShadow) return;
  var e=o.matrixWorld.elements, g=o.geometry, k=++_gs.n, v=e[12]*1.31+e[13]*1.73+e[14]*2.11+e[0]*0.37+e[5]*0.53+e[10]*0.71+e[1]*0.19+e[4]*0.29+e[8]*0.43;
  /* only finite numbers: a whole-geometry draw range counts Infinity, and a glTF prop's interleaved positions have no version
     (NaN). Either one poisoned the whole sum, so from 1.76.80 to 1.76.135 no change ever showed and the map waited for its once-a-second redraw */
  if(g){ v+=g.id*0.01; var dc=g.drawRange&&g.drawRange.count, pv=g.attributes&&g.attributes.position&&g.attributes.position.version;
    if(isFinite(dc)) v+=dc*1e-3; if(pv>0) v+=pv*0.5; }
  if(o.isInstancedMesh) v+=o.count*0.7+(o.instanceMatrix?o.instanceMatrix.version:0)*0.3;
  _gs.a+=v; _gs.b+=v*k;
}
/* anything in the garage that moves by itself (the frame gate and the shadow gate both ask) */
function garageLive(){ return !!(run.on || run.fail || failFx.started || failFx.debris.length || fxCount() || hazeK>0.02 || FLASH.was || XRAY || TD.on || Math.abs(mnt.roll)>1e-4 || Math.abs(mnt.rollV)>1e-3 || camState.shake>0.0001); }
function garageShadowGate(now){
  var sm=renderer.shadowMap, ls=keyLight&&keyLight.shadow;
  if(!ls||!keyLight.castShadow||!sm.enabled){ sm.autoUpdate=true; return; }
  _gs.a=_gs.b=_gs.n=0; scene.traverseVisible(gsCaster);
  var kp=keyLight.position, kt=keyLight.target.position, sc=ls.camera;
  var sig=_gs.n+"|"+_gs.a.toFixed(4)+"|"+_gs.b.toFixed(3)+"|"+kp.x+","+kp.y+","+kp.z+"|"+kt.x+","+kt.y+","+kt.z+"|"+sc.left+","+sc.right+","+sc.top+","+sc.bottom+","+sc.near+","+sc.far+"|"+ls.mapSize.x+(ls.map?"m":"-")+"|"+sm.type+sm.enabled+"|"+keyLight.intensity;
  if(sig!==_gs.sig){ _gs.sig=sig; _gs.hold=4; }
  var live = garageLive();
  var draw = live || _gs.hold>0 || now-_gs.t>=1000 || now<_gs.t;
  if(draw && live && USAVE.half && ULT() && run.on && !run.fail && ((++_gs.f)&1)) draw=false;   /* frame saver holding the rate: a running engine's shadows every second draw */
  if(_gs.hold>0) _gs.hold--;
  if(draw) _gs.t=now;
  sm.autoUpdate=draw;
}
/* Ultra frame saver (garage). Ultra draws the room three times a frame: the picture, the floor's mirror image, and a normal/depth
   copy for the contact shading. Two ways to skip the two extra ones without changing the picture you get:
   - still view (camera has not moved, nothing running, no part changed): both extra passes would come out the same, so last draw's are
     kept; the mirror is redrawn four times a second and the shading once a second in case a colour or a light changed.
   - governor (on unless Settings turns it off): the frame rate is watched, and while it sits under the target (the cap, else 60) the
     two passes take turns, one per draw, and a running engine's shadow map is redrawn every second draw. It goes back to full when
     the rate has held for a while, and waits longer each time full quality turns out too slow again. */
var USAVE={on:true, half:false, low:0, back:8000, tHalf:0, tFull:-1e9, seen:null, skip:false, n:0, cam:new Float64Array(32), key:"", ao:null, tM:-1e9, tA:-1e9, okM:false, okA:false};
var _usV=new THREE.Vector2();
function ultraSaver(now){
  var U=USAVE, ao=composer&&composer.aoPass;
  if(!ULT() || !ao || XRAY || !garageRoot.visible){ U.okM=U.okA=false; U.half=false; U.low=0; return 0; }
  var ds=renderer.getDrawingBufferSize(_usV), key=ds.x+"x"+ds.y;
  if(key!==U.key || ao!==U.ao){ U.key=key; U.ao=ao; U.okM=U.okA=false; }
  camera.updateMatrixWorld();
  var e=camera.matrixWorld.elements, p=camera.projectionMatrix.elements, c=U.cam, same=true, i;
  for(i=0;i<16;i++){ if(c[i]!==e[i] || c[16+i]!==p[i]) same=false; c[i]=e[i]; c[16+i]=p[i]; }
  var still = same && _gs.hold<=0 && !camState.dragging && !garageLive();
  if(still || idleMs>0) U.skip=true;   /* a cheap or slowed stretch says nothing about what a full frame costs */
  ultraGov(now);
  var m=false, a=false;   /* true = keep last draw's */
  if(still){ m = now>=U.tM && now-U.tM<250; a = now>=U.tA && now-U.tA<1000; }
  else if(U.half){ if((++U.n)&1) m=true; else a=true; }
  if(!U.okM) m=false;
  if(!U.okA) a=false;
  if(!m){ U.tM=now; U.okM=true; }
  if(!a){ U.tA=now; U.okA=true; }
  return (m?1:0)|(a?2:0);
}
function ultraGov(now){
  var U=USAVE;
  if(fpsStat===U.seen) return;
  U.seen=fpsStat; var skip=U.skip; U.skip=false;
  if(!U.on){ U.half=false; U.low=0; return; }
  var f=fpsStat.fps, tgt=capMs?1000/capMs:60;
  if(skip || !f) return;
  if(!U.half){
    if(f<tgt*0.9){ if(++U.low>=3){ U.half=true; U.low=0; U.tHalf=now; if(now-U.tFull<6000) U.back=Math.min(U.back*2, 64000); } }   /* 1.5 s under target */
    else { U.low=0; if(now-U.tFull>12000) U.back=8000; }
  }
  else if(f<tgt*0.96) U.tHalf=now;   /* still short of the target: no point trying full */
  else if(now-U.tHalf>U.back){ U.half=false; U.tFull=now; }   /* held the target for a while: try full again */
}

/* Strip frame saver (Full and Ultra; the same Settings switch as the Ultra frame saver). The drag strip is the dearest picture the game
   draws: open sky, the procedural track and the crowd fill every pixel, and Ultra draws it at 1.5x on a 1x screen, multisampled, with a
   second pass for the contact shading. A desktop that holds the garage could sit in the 30s there, and the tier only drops under ~27 fps.
   While the strip is on, the frame rate is watched: 1.5 s under 90% of the target (the cap, else 60) steps one level down, holding the
   target for a while steps one back up (and waits longer each time full quality turns out too slow again).
     level 1 (Ultra): the contact shading is redrawn every second frame, as the garage's governor does
     level 2, 3: the strip is drawn at 85% / 70% of the pixel ratio, never under 85% of a 1x screen (so a 1x screen on Full gets level 2 only)
   A level that would change nothing is skipped. A step down that does not lift the rate is taken back: the shading step is then left
   out, and after a resolution step (a 30 Hz screen, a busy CPU: the pixels were not the problem) the saver stops stepping down. Leaving
   the strip puts everything back; the next pass on the same tier starts at the level the last one ended on. */
var EVGOV={on:false, tier:"", mem:{}, lvl:0, low:0, t:0, tHold:0, tUp:-1e9, back:8000, seen:null, hist:[], post:[], chk:-1, f0:0, stuck:false, no1:false, n:0, aoKey:""};
var EVGOV_PR=[1, 1, 0.85, 0.7];
function evGovBase(){ return ultraPR(Math.min(window.devicePixelRatio||1, GFX!=="lite"?2:1.5)); }   /* the ratio resize() uses without the saver */
function evGovAt(pr, l){ var k=EVGOV_PR[l]; return k<1 ? Math.max(Math.min(1, pr)*0.85, pr*k) : pr; }   /* never under 85% of a 1x screen */
function evGovPR(pr){ return EVGOV.on ? evGovAt(pr, EVGOV.lvl) : pr; }
function evGovCan(l){
  if(l===1) return ULT() && !EVGOV.no1 && !!(STRIP.composer && STRIP.composer.passes[0] && STRIP.composer.passes[0].ultraAO);
  var b=evGovBase(); return l>=2 && l<EVGOV_PR.length && evGovAt(b, l)<evGovAt(b, l-1)-0.01;   /* a level that draws no fewer pixels than the one above is skipped */
}
function evGovSet(l, now){
  var was=EVGOV.lvl; EVGOV.lvl=l; EVGOV.t=now; EVGOV.n=0; EVGOV.hist.length=0;
  if(EVGOV_PR[was]!==EVGOV_PR[l]) ENGINE_VIS.resize();
}
function evGovReset(){ var was=EVGOV.lvl; if(EVGOV.on) EVGOV.mem[EVGOV.tier]={lvl:EVGOV.chk>=0?EVGOV.chk:was, stuck:EVGOV.stuck, no1:EVGOV.no1, back:EVGOV.back}; EVGOV.on=false; EVGOV.lvl=0; EVGOV.low=0; EVGOV.chk=-1; EVGOV.stuck=EVGOV.no1=false; EVGOV.back=8000; EVGOV.seen=null; EVGOV.hist.length=0; if(EVGOV_PR[was]!==1) ENGINE_VIS.resize(); }
function evGovMean(a){ var s=0; for(var i=0;i<a.length;i++) s+=a[i]; return a.length ? s/a.length : 0; }
function evGov(now){
  var G=EVGOV, want=STRIP.on && STRIP.built && GFX!=="lite" && USAVE.on;
  if(!want){ if(G.on) evGovReset(); return; }
  if(!G.on || G.tier!==GFX){ if(G.on) evGovReset(); G.on=true; G.tier=GFX; G.t=G.tHold=now; G.tUp=-1e9;
    var m=G.mem[GFX]; if(m){ G.stuck=m.stuck; G.no1=m.no1; G.back=m.back; if(m.lvl>0) evGovSet(m.lvl, now); } }   /* the next pass starts where the last one left off (on the entry's black frame), and steps back up from there if it can */
  if(fpsStat===G.seen) return;
  G.seen=fpsStat;
  var f=fpsStat.fps, tgt=capMs?1000/capMs:60, l;
  if(!f || now-G.t<1500) return;   /* the first second and a half on the strip, or after a step (and its resize), says nothing */
  if(G.chk>=0){   /* the last step down: 2 s of rate after it settled, against the 2 s before it. A resolution step with no lift: the pixels were not the problem */
    G.post.push(f); if(G.post.length<4) return;
    var fm=evGovMean(G.post);
    if(fm<tgt*0.9 && fm<G.f0*1.05){ if(G.lvl===1) G.no1=true; else G.stuck=true; evGovSet(G.chk, now); }   /* the shading step alone not helping says little: skip it and go on to the resolution next time */
    G.chk=-1; G.low=0; G.tHold=now; return;
  }
  G.hist.push(f); if(G.hist.length>4) G.hist.shift();
  if(f<tgt*0.9){
    G.tHold=now;
    if(++G.low<3 || G.stuck) return;   /* 1.5 s under target */
    G.low=0;
    for(l=G.lvl+1; l<EVGOV_PR.length && !evGovCan(l); l++);
    if(l>=EVGOV_PR.length) return;   /* nothing left to give: the tier auto-adjust (app/perf.js) takes it from here */
    if(now-G.tUp<6000) G.back=Math.min(G.back*2, 64000);   /* the last step up did not hold */
    G.chk=G.lvl; G.f0=evGovMean(G.hist); G.post=[]; evGovSet(l, now);
  } else {
    G.low=0;
    if(f<tgt*0.96){ G.tHold=now; return; }   /* still short of the target: no point trying more */
    if(G.lvl>0 && now-G.tHold>G.back){
      for(l=G.lvl-1; l>0 && !evGovCan(l); l--);
      G.tUp=now; G.tHold=now; evGovSet(l, now);
    }
  }
}
/* level 1: whether this draw keeps last draw's contact shading. Never twice running, and never on the first draw after a step or a
   resize (the shading's targets were just made and hold nothing yet). */
function evGovAO(){
  var G=EVGOV, ds=renderer.getDrawingBufferSize(_usV), key=ds.x+"x"+ds.y;
  if(key!==G.aoKey){ G.aoKey=key; G.n=0; }
  if(!G.on || G.lvl<1 || G.no1) return false;
  return ((++G.n)&1)===0;
}

/* ===========================================================================
   12. FRAMING
   ==========================================================================*/
/* the engine stand (garage.js buildStand), rebuilt to fit whenever the engine or the room changes. The seat the engine builder left
   (G.userData.seat) goes through the engine's resting transform (engineRoot, not the shake group above it, so a running engine's
   jiggle at the moment of a rebuild does not move the stand) into scene units. */
function fitStand(){
  if(!standRoot) return;
  disposeTree(standRoot);
  var f=null, G=engineRoot && engineRoot.children[0], s=G && G.userData.seat;
  if(s){
    engineRoot.updateMatrix(); G.updateMatrix();
    var M=new THREE.Matrix4().multiplyMatrices(engineRoot.matrix, G.matrix);
    var a=new THREE.Vector3(s.x0, s.y, s.z0).applyMatrix4(M), b=new THREE.Vector3(s.x1, s.y, s.z1).applyMatrix4(M);
    f={x0:Math.min(a.x,b.x), x1:Math.max(a.x,b.x), z0:Math.min(a.z,b.z), z1:Math.max(a.z,b.z), y:a.y, r:(s.r||0)*G.scale.y};
  }
  var B=new Builder();
  buildStand(B, !!(lastOwned && lastOwned.sandbox), f);
  B.flush(standRoot, roomSkins(), true);
}
function frameEngine(){
  if(TD.on){ tdFrame(true); return; }   /* teardown view frames the failed part instead */
  if(!engineRoot) return;
  engineBounds.setFromObject(engineRoot);
  if(engineBounds.isEmpty()) return;
  var c=engineBounds.getCenter(new THREE.Vector3());
  var sz=engineBounds.getSize(new THREE.Vector3());
  camState.target.set(0, c.y, 0);
  var vfov=deg(camera.fov);
  var aspect=camera.aspect||1;
  var hfov=2*Math.atan(Math.tan(vfov/2)*aspect);
  var needV=(sz.y*0.62)/Math.tan(vfov/2);
  var needH=(Math.max(sz.x,sz.z)*0.60)/Math.tan(hfov/2);
  camState.r=clamp(Math.max(needV, needH)*1.62, 8, 26);
}

/* ===========================================================================
   13. PUBLIC API
   ==========================================================================*/
