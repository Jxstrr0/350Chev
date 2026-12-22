/* ===========================================================================
   7h. MODELLED SMALL PARTS (Full / Ultra): the engine's fasteners, hose clamp, ignition coils, plug boot, wiring
   plug, oil filter, fuel injectors, alternator, starter motor and water pump as real shapes, modelled in Blender by tools/blender/engine-parts.py and kept in one file, models/eng-parts.glb
   (geometry only: the engine's own materials go on). The engine is still built in code; these only stand in where
   code drew a plain box or cylinder that is looked at up close.
   The file loads once, after the first Full / Ultra engine is asked for. Until it lands (or if it never does: offline
   on a first visit, an old browser) the plain shapes are drawn, and the engine is rebuilt once when it arrives.
   A part is a list of {mat: the builder's material key, g: geometry}; partAdd places one like Builder.add places a
   box, and hwGeo (core.js) hands the bolts, studs, clamps, nuts and rivets to the instanced hardware.
   Lite never loads the file.
   ==========================================================================*/
var ENGP = { file:"models/eng-parts.glb", parts:null, loading:false, failed:false };
/* fetch a model file and hand over its meshes (geometry as stored). The loader itself comes with the late libraries (__pewPost) */
function engFile(file, ok, bad){
  if(!THREE.GLTFLoader){
    if(!window.__pewPost) return bad();
    window.__pewPost(function(k){ if(k && THREE.GLTFLoader) engFile(file, ok, bad); else bad(); });
    return;
  }
  new THREE.GLTFLoader().load(file, function(g){
    var m=[]; g.scene.updateMatrixWorld(true);
    g.scene.traverse(function(o){ if(o.isMesh && o.geometry) m.push(o); });
    ok(m);
  }, null, function(e){
    if(typeof console!=="undefined") console.warn("engine parts", file, e && e.message);
    bad();
  });
}
/* the engine again with what has landed, once nothing more is on its way (the parts file here, the castings in castings.js) */
var ENG_NEW=false;
function engRebuild(){
  if(ENGP.loading || castBusy() || !ENG_NEW) return;
  ENG_NEW=false;
  if(GFX!=="lite" && lastCfg && engineRoot && engineRoot.children.length && !failFx.started && !run.fail)
    ENGINE_VIS.buildEngine(lastCfg, lastLayout, true);
}
function engPartsLoad(){
  if(ENGP.parts || ENGP.loading || ENGP.failed || !window.THREE) return;
  ENGP.loading=true;
  engFile(ENGP.file, function(meshes){
    var P={};
    meshes.forEach(function(o){
      var nm=String(o.userData.name||o.name).split("__"); if(nm.length<2) return;   /* <part>__<material key> */
      var geo=o.geometry; geo.applyMatrix4(o.matrixWorld); geo.__cached=true;        /* kept across engine rebuilds (disposeTree) */
      (P[nm[0]]||(P[nm[0]]=[])).push({mat:nm[1].replace(/[^A-Za-z].*$/,""), g:geo});
    });
    ENGP.parts=P; ENGP.loading=false; ENG_NEW=true;
    HW_GEO={};                                             /* the instanced hardware picks the modelled shapes up */
    engRebuild();
  }, function(){ ENGP.loading=false; ENGP.failed=true; engRebuild(); });
}
/* place a modelled part: the arguments after the name are Builder.add's (a negative sz mirrors it for the other bank).
   Returns false when the parts are not there, so the caller draws its plain shape instead. */
function partAdd(B, name, x,y,z, rx,ry,rz, sx,sy,sz){
  var P=DET && ENGP.parts && ENGP.parts[name]; if(!P) return false;
  var i;
  for(i=0;i<P.length;i++){
    B.addMir(P[i].mat, P[i].g, x,y,z, rx,ry,rz, sx,sy,sz);
  }
  return true;
}
