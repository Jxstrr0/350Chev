/* ===========================================================================
   EVENTS LET GO: an event's world leaves the graphics chip after the player leaves it (1.76.230.0).
   Every world used to stay there: one trip through the events took the garage from about 250 MB of graphics memory to about 1 GB on
   Ultra. evRest runs once a frame (loop, loop.js). When a different event takes the view, the others are put to rest at once; back in
   the garage the last one stays for EVR_WAIT, for a quick second run, and then goes too. The race night pits and the strip belong to
   one evening and never rest each other.
   Resting only frees what the graphics chip holds: shapes, pictures, shadow maps and the composer's buffers. The world itself and its
   compiled shaders stay, and three.js sends a shape or a picture again the next time it is drawn, so going back rebuilds nothing.
   What a scene drew once and can't send again (reflections) is left alone, and so is anything the garage or the event
   now on screen also uses.
   ==========================================================================*/
var EVR_WAIT=20000, EVR={list:[], seen:0, rest:null};   /* list: {es, s: scene, c: composer} of each world that may hold graphics memory; rest: the
                                                           kept sky's own way to let go (strip.js), once no event is left */
function evrHome(es){ return {strip:STRIP, pits:PITS, pull:PULL, bog:BOG, boat:BOAT, salt:SALT, road:ROAD, hill:HILL, oval:OVAL, trophy:TROPHY}[es]; }
function evRest(now){
  var es=ENGINE_VIS.eventScene();
  if(!es){ if(EVR.list.length && now-EVR.seen>EVR_WAIT) evrFree(null); return; }
  EVR.seen=now;
  var X=evrHome(es), s=X.W?X.W.scene:X.scene, c=X.composer||(ULTRA_AO[es]&&ULTRA_AO[es].C)||null, e=null, i;
  for(i=0;i<EVR.list.length;i++) if(EVR.list[i].s===s) e=EVR.list[i];
  if(!e){ e={es:es, s:s, c:c}; EVR.list.push(e); }
  if(e.c!==c){ if(e.c) fxRest(e.c); e.c=c; }
  if(EVR.list.length>1) evrFree(e);
}
/* put every world to rest but `on` (and its other half on a race night); null: all of them */
function evrFree(on){
  var night=on && (on.es==="strip"||on.es==="pits"), stay=[], go=[];
  EVR.list.forEach(function(e){ (e===on || (night && e.es!==on.es && (e.es==="strip"||e.es==="pits")) ? stay : go).push(e); });
  if(!go.length) return;
  EVR.list=stay;
  var keep=new Set(), all=new Set();
  evrHeld(scene, keep); stay.forEach(function(e){ evrHeld(e.s, keep); });
  go.forEach(function(e){
    evrHeld(e.s, all); var cars=evrHome(e.es).cars;   /* cars built earlier wait outside the scene */
    for(var k in cars) if(cars[k] && cars[k].isObject3D) evrHeld(cars[k], all);
    if(e.c && !stay.some(function(q){ return q.c===e.c; })) fxRest(e.c);
  });
  all.forEach(function(x){ if(!keep.has(x)) x.dispose(); });
  if(!stay.length && EVR.rest) EVR.rest();
}
/* what a tree holds on the graphics chip that can be sent again */
function evrHeld(root, out){
  var mats=new Set();
  root.traverse(function(o){
    if(o.geometry) out.add(o.geometry);
    if(o.isInstancedMesh) out.add(o);
    if(o.isLight && o.shadow && o.shadow.map) out.add(o.shadow.map);
    [].concat(o.material||[], o.customDepthMaterial||[]).forEach(function(m){ mats.add(m); });
  });
  mats.forEach(function(m){
    var k, U=renderer.properties.get(m).uniforms||m.uniforms;   /* the compiled ones include what onBeforeCompile added */
    for(k in m) evrPic(m[k], out);
    for(k in U) evrPic(U[k] && U[k].value, out);
  });
}
function evrPic(t, out){ var p=t && t.isTexture && !t.isDepthTexture && t.image; if(p && (p.data || p.tagName || (typeof ImageBitmap!=="undefined" && p instanceof ImageBitmap))) out.add(t); }
