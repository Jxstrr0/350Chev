/* ===========================================================================
   STAGE: the car at the track, behind an event's setup screen (1.76.225.0). ENGINE_VIS.stage(kind, frame) shows the event's own scene
   with the player's car parked where its run starts, from a camera of its own: a three-quarter view a finger can swing round, close in
   with a pinch. kind = strip | pull | bog | boat | salt | road | hill | oval, frame = a still frame shaped like the run's first one
   (app/warm.js makes it). Call it again with a new frame when a setting changes; ENGINE_VIS.stage(null) puts the workshop back.
   The scene is fed through the event's own setter, so the car, its class, its paint and the venue are the ones the run will use.
   Cost: Full and Ultra draw it at about 30 a second. Lite draws a still picture: about a second of frames after anything changed
   (long enough for the camera to settle and a late picture to land), then only while a finger moves the camera, and now and then for a
   file that arrived late. A run always starts from a clean scene: the app calls stage(null) before it (app/stage.js).
   ==========================================================================*/
/* a: the camera's angle off the car's nose, toward its right side; e: how high it stands; len: the vehicle's length (scene units);
   y: the height it looks at; w: how much room it leaves round the vehicle; dx: the vehicle's middle, forward of its own origin; fov: a wider lens where a wall stands close; sw: how far a finger can swing it either way (hi: less toward the tail, where a fence, a berm or a pillar stands in between) */
var STAGE_K={
  strip:{x:function(){ return STRIP; }, v:function(){ return STRIP.cars.p; }, a:0.66, e:0.13, len:4.9, y:0.75, w:1.12, sw:0.8, hi:0.2, fov:52},
  pull:{x:function(){ return PULL; }, v:function(){ return PULL.cur; }, a:0.72, e:0.16, len:6.2, y:1.1, w:1.12, sw:1.2, hi:0.8, dx:0.9},
  bog:{x:function(){ return BOG; }, v:function(){ return BOG.cur; }, a:0.72, e:0.2, len:5.8, y:1.1, w:1.12, sw:0.9, hi:0.45, dx:0.9, fov:48},
  boat:{x:function(){ return BOAT; }, v:function(){ return BOAT.me; }, a:2.5, e:0.24, len:5.6, y:0.6, w:1.3, sw:1.2, dx:2.4},
  salt:{x:function(){ return SALT; }, v:function(){ return SALT.cur; }, a:0.72, e:0.13, len:5.4, y:0.7, w:1.12, sw:1.4, dx:0.8},
  road:{x:function(){ return ROAD; }, v:function(){ return ROAD.car; }, a:0.72, e:0.15, len:4.7, y:0.7, w:1.12, sw:1.2, hi:0.5},
  hill:{x:function(){ return HILL; }, v:function(){ return HILL.car; }, a:-0.6, e:0.13, len:4.7, y:0.7, w:1.12, sw:0.9, fov:52},
  oval:{x:function(){ return OVAL; }, v:function(){ return OVAL.list[0]; }, a:0.72, e:0.15, len:4.9, y:0.7, w:1.12, sw:1.2}};
var STAGE={on:false, kind:"", o:null, th:0, ph:0, z:1, live:0, tDraw:-1e9, tLate:0, n:0, feeding:false};
function stageSetter(k){ return ENGINE_VIS["set"+k.charAt(0).toUpperCase()+k.slice(1)]; }
function stageShow(kind, o){
  if(!renderer) return false;
  if(!kind || !STAGE_K[kind]){ stageOff(); return false; }
  if(!SCNL.ok) return false;
  var now=performance.now();
  if(STAGE.on && STAGE.kind!==kind) stageOff();
  if(!STAGE.on){ if(EVGOV.on) evGovReset(); STAGE.on=true; STAGE.kind=kind; STAGE.th=STAGE.ph=0; STAGE.z=1; STAGE.last=now; }
  STAGE.o=o||{}; stageWake(now);
  return true;
}
function stageOff(){ if(!STAGE.on) return; var k=STAGE.kind; STAGE.on=false; STAGE.o=null; stageSetter(k)({on:false}); }
/* something changed: a second of frames on Lite, and a look now and then for the next twelve */
function stageWake(now){ STAGE.live=now+1200; STAGE.tLate=now+12000; }
/* a finger or the wheel on the view (setupOrbit, loop.js) */
function stageTurn(dx, dy, zoom){
  var K=STAGE_K[STAGE.kind]; if(!K) return;
  STAGE.th=clamp(STAGE.th-dx*0.0085, -K.sw, K.hi||K.sw); STAGE.ph=clamp(STAGE.ph+dy*0.0065, -0.1, 0.7); if(zoom) STAGE.z=clamp(STAGE.z*zoom, 0.7, 1.5);
  STAGE.live=Math.max(STAGE.live, performance.now()+250);
}
/* is a new picture due? */
function stageDue(now){
  var el=now-STAGE.tDraw; if(el<0) return true;
  if(camState.dragging) return true;
  if(GFX!=="lite" && !CALM) return el>=31;
  if(now<STAGE.live) return el>=31;
  return now<STAGE.tLate && el>=1500;
}
var _stgP=new THREE.Vector3();
function stageMid(V, K, c, s){ var d=K.dx||0; return _stgP.set(V.position.x+c*d, V.position.y, V.position.z-s*d); }
/* one frame: the event's own update, then the setup camera over the event's */
function stageStep(now){
  var K=STAGE_K[STAGE.kind], still=GFX==="lite"||CALM, dt=clamp((now-STAGE.tDraw)/1000, 0.001, 0.05);
  STAGE.tDraw=now; STAGE.n++;
  stageSetter(STAGE.kind)(Object.assign({}, STAGE.o, {on:true, dt:still&&now>STAGE.live-900?0.001:dt}));
  var X=K.x(), V=K.v(), cam=X.cam; if(!V || !cam) return;
  var h=V.rotation.y, c=Math.cos(h), s=Math.sin(h), a=K.a+STAGE.th, e=clamp(K.e+STAGE.ph, 0.05, 0.9), P=stageMid(V, K, c, s),
      asp=cam.aspect, fov=(K.fov||36)*(asp>1.5?0.8:1), tv=Math.tan(fov*PI/360), wide=K.len*Math.abs(Math.sin(a))+K.len*0.42*Math.abs(Math.cos(a)),
      r=Math.max(wide*K.w/(2*tv*asp), K.len*0.42/(2*tv*0.5))*STAGE.z+K.len*0.35, ce=Math.cos(e)*r,
      fx=Math.cos(a)*ce, rz=Math.sin(a)*ce;
  cam.fov=fov; cam.near=0.3; cam.position.set(P.x+c*fx+s*rz, P.y+K.y+Math.sin(e)*r, P.z-s*fx+c*rz);
  var up=2*tv*r*0.07;   /* the car sits a little under the middle: the event's name is over the sky */
  cam.up.set(0,1,0); cam.lookAt(P.x, P.y+K.y+up, P.z); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
/* the view changed size (ENGINE_VIS.resize): draw now, in the same frame, not at the next one due */
function stageResized(){ if(!STAGE.on || TD.on || EVCUT.n>0) return; var now=performance.now(); STAGE.live=Math.max(STAGE.live, now+250); ROAD.lastR=-1e9; stageStep(now); eventDraw(now); }
