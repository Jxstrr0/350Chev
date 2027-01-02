
/* ===========================================================================
   RUN VIEW HUD BAND (every event but the strip, which keeps its own STRIP.band)
   While an event's live HUD overlays the 3D view's bottom edge (html.onevent), the app reports the band it covers
   (CSS px up from the view's bottom, and the view's height) through ENGINE_VIS.setBand. A scene camera calls
   bandLens(cam) right after updateProjectionMatrix(): an off-axis lens shift lifts the picture by half the band, so the
   vehicle sits in the middle of the clear part of the view instead of behind the HUD. VBAND.px is 0 outside a run.
   The run view also makes the phone's view taller than it is wide: bandFov widens the vertical fov so the shot keeps the
   width it has in a square view (the scenes were framed for the normal, wider view), like the strip's stripFitFov.
   ==========================================================================*/
var VBAND = { px:0, h:0, refAsp:1 };
function bandFov(vf, aspect){ var r=VBAND.refAsp; if(!(VBAND.px>0)||!(aspect>0)||aspect>=r) return vf;
  return Math.min(78, 2*Math.atan(Math.tan(deg(vf)/2)*r/aspect)*180/PI); }
function bandLens(cam){ var b=VBAND.px||0, h=VBAND.h||0; if(!(b>0&&h>0)||!cam) return;
  var f=bandFov(cam.fov, cam.aspect); if(f!==cam.fov){ cam.fov=f; cam.updateProjectionMatrix(); }
  cam.projectionMatrix.elements[9]=-clamp(b/h,0,0.3); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
/* ===========================================================================
   THE RACE CAMERAS' LAST STEP, the same in every event (1.76.237.0). A scene's director picks a shot and works out X.camPos, X.camTgt and
   X.fov; then camAim(X, amp) points its camera there and adds the shake and the nudges. amp: metres of sway at shake 1 (times 0.5).
   X.shake is the scene's own (it fades it itself); more is a shake for this frame only. CAMK is what the app asks for at a launch, a gear
   change, a landing or the finish (ENGINE_VIS.kick, app/feel.js): s shakes, p widens the lens a little and lets it settle.
   The shake is a few slow waves, not noise, and runs on the clock: the same on a 30 and a 120 Hz phone, and when an event is sped up.
   CALM (reduced motion) turns all of it off.
   ==========================================================================*/
var CAMK = { s:0, p:0, pt:0, last:0 };
function camKick(a, punch){ if(CALM) return; CAMK.s=Math.max(CAMK.s, +a||0); CAMK.pt=Math.max(CAMK.pt, +punch||0); }
function camAim(X, amp, more){ var c=X.cam, now=performance.now(), dt=Math.min(0.1,Math.max(0,(now-CAMK.last)/1000)), t=(now/1000)%1000; CAMK.last=now;
  CAMK.s*=Math.exp(-dt*5); CAMK.pt*=Math.exp(-dt*4.5); CAMK.p+=(CAMK.pt-CAMK.p)*(1-Math.exp(-dt*26));
  var sh=CALM?0:Math.max(X.shake||0, more||0)+CAMK.s; c.position.copy(X.camPos);
  if(sh>0.002){ var k=sh*amp*0.5;
    c.position.x+=k*(0.6*Math.sin(t*51)+0.4*Math.sin(t*83+1.7)); c.position.y+=k*(0.6*Math.sin(t*59+0.8)+0.4*Math.sin(t*97+2.9)); c.position.z+=k*0.8*(0.6*Math.sin(t*47+2.1)+0.4*Math.sin(t*89)); }
  c.lookAt(X.camTgt); if(sh>0.002) c.rotateZ(0.006*Math.min(1,sh)*Math.sin(t*43+1.1));
  c.fov=X.fov*(1+0.08*Math.min(1,CAMK.p)); c.updateProjectionMatrix(); return c; }
