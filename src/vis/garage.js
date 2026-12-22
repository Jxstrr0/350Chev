/* ===========================================================================
   8. GARAGE
   ==========================================================================*/
function buildGarageMesh(owned){
  setZone(0);
  owned = owned || {};
  var sandbox = !!owned.sandbox;
  var bay = sandbox ? 0 : owned.bay2 ? 2 : (owned.bay1 ? 1 : 0);
  var W = [70, 88, 108][bay];       /* room width  (X) */
  var D = 70;                       /* room depth  (Z) */
  var Hh= [30, 34, 38][bay];        /* wall height (Y); all three as in tools/blender/rooms.py */

  var G=new THREE.Group();
  G.userData.roomW=W; G.userData.roomD=D; G.userData.roomH=Hh;
  G.userData.sceneArgs={W:W, D:D, Hh:Hh, owned:owned, sandbox:sandbox, bay:bay};

  /* ---- floor ---- */
  var base=MAT[sandbox ? "tile" : "concrete"];
  var fl=new THREE.Mesh(planarUV(new THREE.PlaneGeometry(W+8, D+8), sandbox?1/16:1/30), base);
  fl.rotation.x=-PI/2; fl.receiveShadow=true; G.add(fl); G.userData.floor=fl;

  /* ---- bare walls until the room file lands (room.js), and for a browser that can't open it ---- */
  var sh=new Builder(), sg=new THREE.Group(), wallKey=sandbox ? "blockWhite" : "blockPaint";
  sh.add(wallKey, BOX(W, Hh, 1.2, 1/16), 0, Hh/2, -D/2);
  sh.add(wallKey, BOX(1.2, Hh, D, 1/16), -W/2, Hh/2, 0);
  sh.add(wallKey, BOX(1.2, Hh, D, 1/16),  W/2, Hh/2, 0);
  sh.add("panel", BOX(W, 1.0, D, 1/16), 0, Hh, 0);
  sh.flush(sg, {}, false); G.add(sg); G.userData.standIn=sg;
  roomInto(G, sandbox ? "cell" : "shop"+bay, owned, fl, base);

  /* ---- what the game draws itself: pictures, and what is counted ---- */
  var B=new Builder();
  if(!sandbox) buildShop(B, G, W, D, Hh, owned);
  buildOwned(B, G, W, D, Hh, owned);
  contactShadow(G, sandbox?0:1, 0, 0, 9.0, 6.6, sandbox?0.45:0.75, 0, sandbox?1.23:0.02);      /* engine stand (its size follows the engine; this is the middle size) */

  /* the Longlight Supporter banner (8 December 2026): high on the left wall, above the posters, in the shop and the test cell;
     hidden unless the app says this player is a Supporter (ENGINE_VIS.setSupporter) */
  var llb=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5), MAT.llBanner);
  llb.position.set(-W/2+0.72, Hh-7.5, 1); llb.rotation.y=PI/2; llb.visible=!!VIS_SUP.on; G.add(llb); VIS_SUP.banner=llb;

  /* the engine stand is not part of the room: api.js fitStand builds it to suit the engine on it */
  G.userData.liveScreen=SCREEN.mesh=buildMonitor(G);
  B.flush(G, roomSkins(), true);                /* Full / Ultra: paint and machined metal wear their baked skins */
  /* one warm lamp (cool in the cell) that lights the engine from above; the room carries its own light */
  var pl=new THREE.PointLight(sandbox?0xdfeeff:0xffe9c8, sandbox?0.55:0.42, sandbox?80:70, 2.0); pl.position.set(0, sandbox?Hh-6:Hh-5, sandbox?4:0); G.add(pl);
  if(!sandbox) G.userData.workLight=pl;
  scenePolish(G);                       /* Full / Ultra: floor details and glTF props (props.js); Lite is left alone */
  return G;
}

/* ---- the workshop monitor ----
   A screen on a low rolling stand behind and left of the engine stand, as the opening camera sees it: low and to the left so a phone in
   portrait sees it between the top buttons and the engine card, near enough the middle that the narrow desktop view keeps it in frame.
   Its top (about 6.3) sits below the lowest the orbiting camera goes (the target height), so the camera passes over it. The app draws the picture on its own canvas (the live dyno curve, the last result, or the shop's name) and
   hands it over with ENGINE_VIS.setScreen; this side only uploads that canvas as a texture when told it changed. The stand and bezel
   merge with the room; the screen is one plane of its own sharing MAT.dynoLive, so a garage rebuild keeps the picture.
   The career dyno console (buildUpgrades) shows the same texture. */
var SCREEN_SPOT={x:-11.5, z:-5.5, ry:0.97, y:4.3, w:8.0, h:4.0};   /* centre on the floor, turn, screen height and size */
/* Ultra only, during a dyno pull: the camera eases toward the monitor (look: share of the way the aim swings to it, push: units the camera
   moves toward it, fov: degrees narrower, ease: 1/s, minDot: how squarely ahead of the camera the monitor must be (cosine), or the move is skipped for that pull) */
var SCREEN_DOLLY={look:0.32, push:2.6, fov:-5, ease:1.4, minDot:0.55};
var SCREEN={canvas:null, tex:null, mesh:null, dolly:false, k:0, skip:false, fov0:0, uploads:0};
var _scrV=new THREE.Vector3(), _scrL=new THREE.Vector3(), _scrF=new THREE.Vector3();
function screenMat(){
  if(!MAT.dynoLive) MAT.dynoLive=new THREE.MeshBasicMaterial({map:SCREEN.tex||MAT.dynoScreen.map, toneMapped:false, fog:false});
  return MAT.dynoLive;
}
function buildMonitor(G){
  var s=SCREEN_SPOT;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), screenMat());
  m.position.set(s.x+Math.sin(s.ry)*0.02, s.y, s.z+Math.cos(s.ry)*0.02); m.rotation.y=s.ry; m.name="liveScreen";
  G.add(m);
  return m;
}
/* the camera move, called from tick() after the orbit has placed the camera; returns the point to look at */
function screenCam(dt, tgt){
  var on=SCREEN.dolly && !run.fail && GFX==="ultra" && !SCREEN.skip && SCREEN.mesh && SCREEN.mesh.parent && !TD.on;
  if(on && SCREEN.k===0){   /* starting: only when the monitor is ahead of the camera and beyond the engine (seen past it, not under the lens) */
    SCREEN.mesh.getWorldPosition(_scrV);
    _scrF.subVectors(tgt, camera.position);
    var far=_scrV.distanceTo(camera.position)>_scrF.length(); _scrF.normalize();
    if(!far || _scrF.dot(_scrL.subVectors(_scrV, camera.position).normalize())<SCREEN_DOLLY.minDot){ SCREEN.skip=true; on=false; }
  }
  SCREEN.k = on ? Math.min(1, SCREEN.k+dt*SCREEN_DOLLY.ease) : Math.max(0, SCREEN.k-dt*SCREEN_DOLLY.ease);
  if(SCREEN.k<=0){ if(SCREEN.fov0){ camera.fov=SCREEN.fov0; SCREEN.fov0=0; camera.updateProjectionMatrix(); } return tgt; }
  var e=SCREEN.k*SCREEN.k*(3-2*SCREEN.k);
  SCREEN.mesh.getWorldPosition(_scrV);
  _scrL.copy(tgt).lerp(_scrV, e*SCREEN_DOLLY.look);
  camera.position.addScaledVector(_scrF.subVectors(_scrV, camera.position).normalize(), e*SCREEN_DOLLY.push);
  if(!SCREEN.fov0) SCREEN.fov0=camera.fov;
  camera.fov=SCREEN.fov0+e*SCREEN_DOLLY.fov; camera.updateProjectionMatrix();
  return _scrL;
}

/* ---- the engine stand ----
   A welded run stand that fits the engine on it. It is built from the engine's seat (the bottom of its sump or crankcase, which the
   engine builders leave in G.userData.seat; world units here) each time the engine or the room changes (api.js fitStand), into a group
   of its own beside the garage. Square tube base, four posts and a top frame, braced and gusseted; two cross members clamped on the top
   frame carry the cradle: a saddle beam on two posts under the front and the back of the sump, at its exact height, rubber pads where
   it sits. Shop: Longlight clay paint on swivel casters. Test cell: grey, on levelling feet clamped to the dyno bedplate.
   f: {x0,x1,z0,z1,y, r} the seat (r: a round bottom, the pads rise to meet it); none = a small-block's. Lengths are rounded to a tenth
   so the cached tube geometry stays a short list however many engines are tried. */
var STAND={topY:5.0, tube:0.7, pad:0.32};
function buildStand(B, sandbox, f){
  f = f || {x0:-2.6, x1:2.6, z0:-1.5, z1:1.5, y:7.05, r:0};
  var q=function(v){ return Math.round(v*10)/10; }, V=function(x,y,z){ return new THREE.Vector3(x,y,z); };
  var pk = sandbox ? "paintGrey" : "paintOrange", tk = sandbox ? "tubeGrey" : "tubeOrange", t=STAND.tube, h=t/2, i, j;
  var y0 = sandbox ? 1.2 : 0;                                  /* bedplate top / floor */
  var cx=(f.x0+f.x1)/2, cz=(f.z0+f.z1)/2, sl=f.x1-f.x0, sw=f.z1-f.z0;
  var Lx=q(clamp(sl*1.15+1.8, 7.0, 10.0)), Wz=q(clamp(sw+2.8, 5.6, 7.2));
  var yb = y0 + (sandbox ? 0.62 : 1.16);                       /* underside of the base: levelling feet / casters */
  var topY=STAND.topY, xs=[cx-Lx/2+h, cx+Lx/2-h], zs=[cz-Wz/2+h, cz+Wz/2-h];
  var px=[cx-Lx/2+1.0, cx+Lx/2-1.0];                            /* posts */
  var rt=0.07;

  /* base: side rails, end cross rails, a middle one under the tray */
  for(j=0;j<2;j++) B.add(pk, RBOX(Lx, t, t, rt, 1/3), cx, yb+h, zs[j]);
  for(i=0;i<2;i++) B.add(pk, RBOX(t, t*0.9, q(Wz-t*2), rt, 1/3), xs[i], yb+h, cz);
  B.add(pk, RBOX(t*0.8, t*0.7, q(Wz-t*2), rt, 1/3), cx, yb+t*0.35, cz);
  /* posts, top side rails, gussets where they meet (a square plate turned 45 degrees: only the corner triangle shows) */
  var postH=q(topY-t-(yb+t)), railTop=yb+t, topBot=topY-t;
  for(i=0;i<2;i++) for(j=0;j<2;j++){
    B.add(pk, RBOX(t*0.9, postH, t*0.9, rt, 1/3), px[i], railTop+postH/2, zs[j]);
    for(var sd=-1; sd<=1; sd+=2){
      B.add(pk, BOX(0.62, 0.62, 0.07, 1/3), px[i]+sd*t*0.45, railTop, zs[j], 0,0,PI/4);
      B.add(pk, BOX(0.62, 0.62, 0.07, 1/3), px[i]+sd*t*0.45, topBot, zs[j], 0,0,PI/4);
    }
  }
  var tL=q(px[1]-px[0]+t*2.2);
  for(j=0;j<2;j++) B.add(pk, RBOX(tL, t, t, rt, 1/3), cx, topY-h, zs[j]);
  B.add(pk, RBOX(t*0.8, t*0.8, q(Wz-t*2), rt, 1/3), px[0], topY-h, cz);        /* rear top cross tie */
  /* braces: an X on each long side, one diagonal on each end */
  var bR=0.12;
  for(j=0;j<2;j++){
    standStrut(B, tk, V(px[0]+h, railTop+0.15, zs[j]), V(px[1]-h, topBot-0.15, zs[j]), bR);
    standStrut(B, tk, V(px[1]-h, railTop+0.15, zs[j]), V(px[0]+h, topBot-0.15, zs[j]), bR);
  }
  for(i=0;i<2;i++) standStrut(B, tk, V(px[i], railTop+0.15, zs[0]+h), V(px[i], topBot-0.15, zs[1]-h), bR);

  /* cradle: two cross members clamped on the top rails, under the front and back of the seat */
  var reach=tL/2-0.55, mA=clamp(f.x0+sl*0.17, cx-reach, cx+reach), mB=clamp(f.x1-sl*0.17, cx-reach, cx+reach);
  var padDz=Math.max(0.55, sw*0.32), padTop=f.y;
  if(f.r) padTop = f.y + f.r - Math.sqrt(Math.max(0, f.r*f.r - padDz*padDz));   /* a round bottom: where it is padDz off its lowest line */
  var padH=STAND.pad, beamH=0.42, beamTop=padTop-padH, cmTop=topY+0.55;
  var sPostZ=Math.max(padDz+0.55, sw*0.5+0.35), sPostH=q(Math.max(0.1, beamTop-beamH-cmTop));
  [mA,mB].forEach(function(mx){
    B.add(pk, RBOX(0.62, 0.55, q(Wz+0.3), 0.06, 1/3), mx, topY+0.275, cz);     /* cross member */
    for(j=0;j<2;j++){                                                          /* its clamp blocks and bolts on the rails */
      B.add("steel", BOX(0.9, 0.16, 0.9, 1/3), mx, topY+0.04, zs[j]);
      for(var cb=-1; cb<=1; cb+=2) B.add("steel", CYL(0.09,0.09,0.12,6,false,2), mx+cb*0.32, topY+0.16, zs[j]+0.3);
    }
    for(j=-1;j<=1;j+=2){                                                       /* saddle posts with their adjuster pins */
      B.add(pk, RBOX(0.48, sPostH, 0.48, 0.05, 1/3), mx, cmTop+sPostH/2, cz+j*sPostZ);
      B.add("steel", CYL(0.07,0.07,0.62,8,false,2), mx, cmTop+Math.min(sPostH*0.5, 0.35), cz+j*sPostZ, 0,0,PI/2);
      B.add("steel", CYL(0.13,0.13,0.08,6,false,2), mx+0.31, cmTop+Math.min(sPostH*0.5, 0.35), cz+j*sPostZ, 0,0,PI/2);
    }
    B.add("steel", RBOX(0.66, beamH, q(sPostZ*2+0.6), 0.05, 1/3), mx, beamTop-beamH/2, cz);   /* saddle beam */
    for(j=-1;j<=1;j+=2){
      B.add("steel", BOX(0.86, 0.06, 0.86, 1/3), mx, beamTop+0.03, cz+j*padDz);              /* pad plate */
      B.add("rubberFlat", RBOX(0.78, padH-0.06, 0.78, 0.08, 1/3), mx, beamTop+0.06+(padH-0.06)/2, cz+j*padDz);
    }
  });

  /* drip tray on the base cross rails: a shallow pan with a lip */
  var dL=q(Lx-0.9), dW=q(Wz-t*2-0.1), dy=yb+t*0.9+0.04;
  STAND.tray={x:cx, y:dy+0.045, z:cz, r:(dW/2-0.1)/0.8};      /* where a blown engine's oil lands (particles.js oilPoolStart) */
  B.add("dark", BOX(dL, 0.06, dW, 1/6), cx, dy, cz);
  B.add("dark", BOX(dL, 0.26, 0.06, 1/6), cx, dy+0.13, cz-dW/2);
  B.add("dark", BOX(dL, 0.26, 0.06, 1/6), cx, dy+0.13, cz+dW/2);
  B.add("dark", BOX(0.06, 0.26, dW, 1/6), cx-dL/2, dy+0.13, cz);
  B.add("dark", BOX(0.06, 0.26, dW, 1/6), cx+dL/2, dy+0.13, cz);

  /* feet */
  for(i=0;i<2;i++) for(j=0;j<2;j++){
    var fx=xs[i], fz=zs[j];
    if(sandbox){
      /* levelling foot: plate, threaded rod and lock nut, rubber-faced pad; a hold-down clamp to the bedplate T-slot beside it */
      B.add("steel", BOX(0.9, 0.08, 0.9, 1/3), fx, yb-0.04, fz);
      B.add("steel", CYL(0.2,0.2,0.12,6,false,2), fx, yb-0.14, fz);
      B.add("steel", CYL(0.08,0.08,0.38,8,false,2), fx, y0+0.27, fz);
      B.add("steel", CYL(0.36,0.4,0.1,16,false,2), fx, y0+0.13, fz);
      B.add("rubberFlat", CYL(0.4,0.4,0.08,16,false,2), fx, y0+0.04, fz);
      var cs=(j?1:-1);
      B.add("dark", BOX(0.34, 0.12, 0.9, 1/3), fx, yb-0.02, fz+cs*0.75);
      B.add("steel", CYL(0.07,0.07,0.7,8,false,2), fx, y0+0.25, fz+cs*0.95);
      B.add("steel", CYL(0.15,0.15,0.1,6,false,2), fx, yb+0.1, fz+cs*0.95);
      B.add("dark", BOX(0.4, yb-y0-0.04, 0.3, 1/3), fx, (yb+y0)/2-0.04, fz+cs*1.22);
    } else {
      /* swivel caster: top plate, swivel race, fork, wheel on its axle; the front pair have a brake pedal */
      B.add("steel", BOX(0.86, 0.08, 0.86, 1/3), fx, yb-0.04, fz);
      B.add("steel", CYL(0.32,0.34,0.12,16,false,2), fx, yb-0.14, fz);
      var tr=(i?-0.12:0.12);
      for(var fk=-1; fk<=1; fk+=2) B.add("steel", BOX(0.5, 0.62, 0.06, 1/3), fx+tr, yb-0.5, fz+fk*0.21);
      B.add("steel", BOX(0.5, 0.06, 0.48, 1/3), fx+tr*0.5, yb-0.22, fz);
      B.add("rubberFlat", CYL(0.42,0.42,0.3,18,false,2), fx+tr, y0+0.42, fz, PI/2,0,0);
      B.add("steel", CYL(0.2,0.2,0.33,12,false,2), fx+tr, y0+0.42, fz, PI/2,0,0);
      B.add("steel", CYL(0.07,0.07,0.52,6,false,2), fx+tr, y0+0.42, fz, PI/2,0,0);
      if(i===1) B.add("paintOrange", BOX(0.42, 0.07, 0.3, 1/3), fx+0.48, yb-0.3, fz, 0,0,-0.35);
    }
  }

  /* kill switch box on the front post, the cell's lead to the engine coiled on a hook */
  var kx=px[1], kz=zs[1]+h+0.26, ky=railTop+postH*0.55;
  B.add("blackPlast", RBOX(0.9, 1.1, 0.5, 0.08, 1/3), kx, ky, kz);
  B.add("filterRed", CYL(0.2,0.24,0.18,14,false,2), kx, ky+0.18, kz+0.32, PI/2,0,0);
  B.add("paintOrange", BOX(0.5, 0.12, 0.04, 1/3), kx, ky-0.3, kz+0.27);
  B.add("steel", CYL(0.05,0.05,0.5,6,false,2), px[0], ky, zs[1]+h+0.25, PI/2,0,0);
  B.add("rubberFlat", TOR(0.36, 0.05, 6, 20, 2), px[0], ky-0.3, zs[1]+h+0.45, 0,0,0);
}
/* a round brace tube from a to b */
function standStrut(B, key, a, b, r){
  var d=new THREE.Vector3().subVectors(b,a), L=Math.round(d.length()*10)/10;
  var m=new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize()), new THREE.Vector3(1,1,1));
  B.addM(key, CYL(r, r, L, 10, false, 1/3), m);
}
/* the test cell's dyno bedplate (and photo mode's, photo.js): a cast-iron plate with machined T-slots on a painted plinth and
   four isolation mounts; its top is at 1.2, where the stand's levelling feet stand */
function buildDynoBed(B){
  B.add("panel", RBOX(17.2, 0.72, 27.2, 0.12, 1/6), 0, 0.36, 0);               /* plinth */
  B.add("iron", RBOX(16.0, 0.5, 26.0, 0.05, 1/4), 0, 0.95, 0);                 /* bedplate */
  for(var ts=0; ts<7; ts++){                                                   /* T-slots: a dark slot with bright machined lips */
    B.add("blackPlast", BOX(0.36, 0.03, 25.4, 1/4), -6.0+ts*2.0, 1.2, 0);
    B.add("malu", BOX(0.08, 0.035, 25.4, 1/4), -6.22+ts*2.0, 1.2, 0);
    B.add("malu", BOX(0.08, 0.035, 25.4, 1/4), -5.78+ts*2.0, 1.2, 0);
  }
  for(var c=0;c<4;c++){                                                        /* isolation mounts at the corners */
    var mx=(c%2?1:-1)*7.6, mz=(c<2?1:-1)*12.4;
    B.add("rubberFlat", CYL(0.55,0.62,0.3,14,false,2), mx, 0.15, mz);
    B.add("steel", CYL(0.2,0.2,0.1,6,false,2), mx, 1.25, mz);
  }
}

function buildShop(B, G, W, D, Hh, owned){
  /* ---- the shop sign, in its frame on the back wall; the lit one (a prestige buy) glows and has a tube round it ---- */
  var lit=!!owned.prestige_sign, sm=MAT.sign;
  if(lit){ sm=MAT.signLit||(MAT.signLit=new THREE.MeshBasicMaterial({map:MAT.sign.map, color:new THREE.Color(1.9,1.8,1.7)})); }
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(24,6), sm);
  sign.position.set(-W*0.16, Hh*0.70, -D/2+0.72); G.add(sign);
  if(lit){
    var tm=MAT.signTube||(MAT.signTube=new THREE.MeshBasicMaterial({color:new THREE.Color(3.4,0.95,0.28)}));
    [[0,3.55,25.4,0.22],[0,-3.55,25.4,0.22],[12.7,0,0.22,7.3],[-12.7,0,0.22,7.3]].forEach(function(t){
      var q=new THREE.Mesh(new THREE.BoxGeometry(t[2],t[3],0.22), tm); q.position.set(-W*0.16+t[0], Hh*0.70+t[1], -D/2+1.05); G.add(q); });
  }

  /* ---- posters (the trophy shelves take the second one's place) ---- */
  var p1=new THREE.Mesh(new THREE.PlaneGeometry(7,9.6), MAT.poster1);
  p1.position.set(-W/2+0.75, 16, -6); p1.rotation.y=PI/2; G.add(p1);
  if(!owned.prestige_trophy){
    var p2=new THREE.Mesh(new THREE.PlaneGeometry(9,6.8), MAT.poster2);
    p2.position.set(-W/2+0.75, 16, 8); p2.rotation.y=PI/2; G.add(p2);
  }
  addStainDecals(G, W, D);
}

function addStainDecals(G, W, D){
  if(!MAT.stainDecal){
    MAT.stainDecal = drawMat(256,256,function(x,w,h){
      x.clearRect(0,0,w,h);
      for(var i=0;i<7;i++){
        var cx=w*(0.3+Math.random()*0.4), cy=h*(0.3+Math.random()*0.4);
        var r=w*(0.10+Math.random()*0.22);
        var g=x.createRadialGradient(cx,cy,1,cx,cy,r);
        g.addColorStop(0,"rgba(18,14,8,0.62)"); g.addColorStop(0.6,"rgba(24,19,10,0.30)");
        g.addColorStop(1,"rgba(24,19,10,0)");
        x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,TAU); x.fill();
      }
    },{transparent:true, rough:0.35});
    MAT.stainDecal.depthWrite=false;
    MAT.stainDecal.envMapIntensity=0.22;   /* a dull sheen: with the rendered room (core.js envPanoUse) a full mirror of the roof lights read as spilt milk */
    MAT.stainDecal.polygonOffset=true;
    MAT.stainDecal.polygonOffsetFactor=-2;
  }
  var spots=[[-W*0.22, 12, 11],[W*0.26, -6, 9],[-W*0.05, 22, 7],[W*0.10, 26, 6]];
  for(var i=0;i<spots.length;i++){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(spots[i][2],spots[i][2]), MAT.stainDecal);
    m.rotation.x=-PI/2; m.rotation.z=i*1.3;
    m.position.set(spots[i][0], 0.06, spots[i][1]);
    m.receiveShadow=false; G.add(m);
  }
}

/* what the player owns that isn't in the room file: the dyno console's screen, a banner, and trophies that grow in number */
function buildOwned(B, G, W, D, Hh, owned){
  var has=function(k){ return !!owned[k]; }, k, q;
  if(has("dyno2")||has("dyno3")){
    var scr=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.4), screenMat());   /* the same picture as the workshop monitor, on the console's leaning face */
    scr.position.set(W*0.30-1, 7.2, 14-9.4-1.24); scr.rotation.order="YXZ"; scr.rotation.set(-0.197, PI, 0); G.add(scr);
    if(has("dyno3")){
      var gl=new THREE.Mesh(planarUV(new THREE.BoxGeometry(0.4, 16.5, 26), 1/10), MAT.glass);
      gl.position.set(W*0.44, 12.4, 6); G.add(gl);
    }
  }
  /* --- race bay banner, pit-lane chevrons --- */
  if(has("bay2")){
    var ban=new THREE.Mesh(new THREE.PlaneGeometry(22,4.8), MAT.raceBanner);
    ban.position.set(W*0.22, Hh*0.80, -D/2+0.72); G.add(ban);
    for(k=0; k<6; k++) B.add("paintOrange", BOX(3.0, 0.07, 1.2, 1/5), -W*0.34+k*4.6, 0.06, 26, 0, 0.5, 0);
  }
  if(has("prestige_trophy")){
    /* shelves of little blocks and plaques on the left wall — and one brass plaque per delivery, up to a wall of forty */
    var tx=-W/2+1.0, tz=D*0.18, nDel=Math.min(40, owned.deliveries||0);
    for(k=0;k<nDel;k++){ var pr=Math.floor(k/10), pc=k%10; B.add(k%3===0?"copper":"steel", BOX(0.12, 0.9, 0.7, 1/8), tx+0.35, 26.5-pr*1.4, tz-7+pc*1.55); }
    for(k=0;k<3;k++){
      B.add("woodDark", BOX(0.6, 0.35, 12, 1/8), tx+0.6, 12+k*4.2, tz);
      for(var j=0;j<5;j++){ var mk=(j+k)%3===0?"malu":(j+k)%3===1?"steel":"paintOrange";
        B.add(mk, BOX(0.9, 1.6+((j*7+k*3)%4)*0.25, 1.4, 1/6), tx+0.7, 12.9+k*4.2, tz-5+j*2.5); }
    }
    B.add("blackPlast", BOX(0.2, 6.5, 13.5, 1/6), tx+0.3, 14.5+4.2, tz);
  }
  if(owned.pullCups>0){
    /* pulling-series cups: one per championship, four to a plank on the right-hand wall past the racking, up to eight */
    var cupX=W/2-1.6, nCup=Math.min(8, owned.pullCups);
    for(q=0;q<nCup;q++){ var cz=26.4+(q%4)*1.3, cy=q<4?12:16;
      if(q%4===0) B.add("woodDark", BOX(1.6, 0.35, 5.6, 1/8), cupX, cy, 28.35);
      B.add("copper", CYL(0.4,0.4,0.14,12), cupX, cy+0.25, cz); B.add("copper", CYL(0.09,0.09,0.55,8), cupX, cy+0.6, cz);
      B.add("copper", CYL(0.42,0.16,0.75,12), cupX, cy+1.25, cz); B.add("copper", BOX(0.08,0.35,0.5,1/8), cupX, cy+1.3, cz+0.42); B.add("copper", BOX(0.08,0.35,0.5,1/8), cupX, cy+1.3, cz-0.42); }
  }
}
