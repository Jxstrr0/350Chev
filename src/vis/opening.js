/* ===========================================================================
   8c. OPENING: what the 3D side does behind the loading screen (1.76.233.0).
   The first frame used to draw a bare stand-in room nobody saw, painting its walls and building its shaders, and only then could the
   real room be unpacked and drawn. Now nothing is drawn until the room is in, and the wait is used:
     1. linkAhead: every shader the first frame needs is handed to the graphics chip at once, without waiting for the answers.
     2. the surfaces that frame shows are painted one at a time (pmat, core.js) while the chip works on the shaders.
     3. when the room is in (or `ms` have gone by, on a slow connection: then the stand-in shows, as before) one frame is drawn
        and the loading screen lifts on it.
   OPENING.hold is true until then: the loop draws nothing, and the sharper textures and the floor details wait their turn.
   ==========================================================================*/
/* three.js asks each new program for its settings straight after linking it, and the page then stands still until that one shader is
   done, one after another. Here every program is linked while that question gets an empty answer; the programs are kept, and each
   material is let go so that it picks its program up again, this time with the real answer, when it is first drawn. */
function linkAhead(){
  if(renderer.debug.checkShaderErrors) return;      /* a local copy checks every shader on the spot (init) */
  var gl=renderer.getContext(), P=renderer.info.programs, n=P.length, was=renderer.getRenderTarget(), mats=[], probe=new THREE.Group(), g=new THREE.BufferGeometry();
  var R=roomMats(); [R.wall, R.base].forEach(function(m){ probe.add(new THREE.Mesh(g, m)); });     /* the room's own two, before its file is here */
  var top=garageRoot.children[0], floor=top&&top.userData.floor, si=top&&top.userData.standIn, soon=top&&top.userData.floorSoon;
  if(soon) probe.add(new THREE.Mesh(g, soon));
  var plain=floor&&floor.material; if(soon) floor.material=soon;
  if(si) top.remove(si);                             /* the stand-in is hardly ever seen: its shaders wait until it is */
  scene.add(probe);
  gl.getProgramParameter=function(){ return 0; };    /* hides the real one (it lives on the prototype) for these few lines */
  var env=scene.environment, stub=new THREE.Texture(); stub.mapping=THREE.CubeUVReflectionMapping; stub.encoding=THREE.RGBEEncoding;   /* what the room's picture will be (envPanoBuild): a shader is written for the kind of reflection */
  if(!env) scene.environment=stub;
  OPENING.ahead=true;
  try{
    renderer.setRenderTarget(warmTarget()); renderer.compile(scene, camera);
    if(GFX!=="lite" && composer){                    /* the glow, the shading and the finish; the last one draws to the screen */
      var S=new THREE.Scene(), last=composer.finish;
      composer.passes.forEach(function(ps){ if(ps!==last) for(var k in ps) [].concat(ps[k]).forEach(function(m){ if(m && m.isShaderMaterial) S.add(new THREE.Mesh(g, m)); }); });
      renderer.compile(S, camera); S.children.forEach(function(o){ mats.push(o.material); });
      if(last){ S=new THREE.Scene(); S.add(new THREE.Mesh(g, last.material)); renderer.setRenderTarget(null); renderer.compile(S, camera); mats.push(last.material); }
    }
  }
  catch(e){ if(typeof console!=="undefined") console.warn("shaders ahead", e); }     /* the frame itself makes what is missing */
  finally{
    gl.flush();                                      /* off to the chip now, not when the page next draws */
    OPENING.ahead=false; delete gl.getProgramParameter; renderer.setRenderTarget(was); scene.environment=env;
    scene.traverse(function(o){ if(o.material) mats=mats.concat(o.material); });
    scene.remove(probe); if(si) top.add(si); if(soon) floor.material=plain;
    P.slice(n).forEach(function(p){
      var none=p.getUniforms(), real=null; p.usedTimes++;                       /* held, so letting the materials go does not throw it away */
      p.getUniforms=function(){ return OPENING.ahead ? none : real||(real=new none.constructor(gl, p.program)); };
      OPENING.held.push(p);
    });
    mats.forEach(function(m){ m.dispose(); });
  }
}
/* the painted surfaces in view that have no picture yet */
function openingPaints(){
  var L=[], si=garageRoot.children[0]&&garageRoot.children[0].userData.standIn;
  (function walk(o){
    if(!o.visible || (o===si && !OPENING.late)) return;
    if(o.material) [].concat(o.material).forEach(function(m){ var pm=m.map&&m.map.pm; if(pm && !pm.cur && L.indexOf(pm)<0) L.push(pm); });
    o.children.forEach(walk);
  })(scene);
  return L;
}
/* 1.76.239.0: on a first visit this script is running seconds before the rest of the page has come down a slow connection. That wait goes
   to painting, in short turns, what a new player's first view is made of: [painter, size, bump], as the pmat lines in core.js have them.
   A line that no longer matches its pmat is only wasted work, never a wrong picture. opening() ends it; pmBase picks up what is done. */
var AHEAD=[[fnTileFloor,512], [fnPaintChipped,256], [fnSteel,256,0.2], [fnDarkComposite,256,0.7], [fnCastIron,256], [fnCastAlu,256],
  [fnWrinkle,256], [fnMachinedAlu,256,0.5], [fnCastExh,256,1], [fnAnodised,256], [fnRubberBelt,128]].map(function(a){ return {fn:a[0], size:a[1], nstr:a[2], job:null}; });
(function turn(){
  setTimeout(function(){
    var a=!OPENING.begun && AHEAD.filter(function(p){ return !p.job || !p.job.res; })[0]; if(!a) return;
    if(!a.job) a.job=new MapJob(a.size, a.fn, a.nstr, 1);
    a.job.step(12); turn();
  }, 0);
})();
/* the maps of a surface painted, or begun, ahead: finished and handed over once; nothing if it was not */
function paintedAhead(pm){
  var a=AHEAD.filter(function(p){ return p.job && p.fn===pm.fn && p.size===pm.size && p.nstr===pm.nstr; })[0]; if(!a) return null;
  var job=a.job; AHEAD.splice(AHEAD.indexOf(a),1); if(!job.res) job.step(1e12);
  return job.res;
}
function opening(cb, ms){
  OPENING.begun=true;
  var room=false, eng=null, t0=performance.now();
  roomReady(function(){ room=true; }, ms);
  function ready(){                                  /* one bit of work a call; true when the first frame can be drawn */
    if(engineRoot.children[0]!==eng){ eng=engineRoot.children[0]; linkAhead(); }     /* at the start, and again when the engine was rebuilt with its castings */
    OPENING.late=performance.now()-t0>=ms;
    var pm=openingPaints()[0];
    if(pm){ pmBase(pm); pm.texs.forEach(function(t){ renderer.initTexture(t); }); return false; }     /* sent over straight away, not all at once in the first frame */
    if(!OPENING.late && (!room || ENV_PANO.got[ENV_PANO.want]===1)) return false;     /* the room, and the picture its metal reflects */
    if(!scene.environment){ scene.environment=roomEnv(); linkAhead(); }     /* its picture is late: the drawn room, which is another kind of reflection and so other shaders */
    OPENING.held.forEach(function(p){ p.getUniforms(); p.getAttributes(); });     /* the answers, before the drawing starts: asked in the middle of a frame each one waits for all that was drawn so far */
    return true;
  }
  (function step(){
    var ok=true; try{ ok=ready(); }catch(e){ if(typeof console!=="undefined") console.warn("opening", e); }     /* whatever goes wrong here, the loading screen still lifts */
    if(!ok){ setTimeout(step, OPENING.late || openingPaints().length ? 0 : 16); return; }
    OPENING.hold=false;
    var once=function(){ if(cb){ var f=cb; cb=null; f(); } };
    requestAnimationFrame(function(){ setTimeout(once, 0); });     /* the loop's own frame comes first */
    setTimeout(function(){ OPENING.held.forEach(function(p){ if(p.usedTimes>1) p.usedTimes--; }); OPENING.held=[]; once(); }, 1000);   /* a hidden tab draws no frame */
  })();
}
