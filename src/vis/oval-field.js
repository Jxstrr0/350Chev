/* ---------------------------------------------------------------------------
   THE OVAL'S FIELD: every stock car drawn together (1.76.232.0). A car is about 30 to 40 pieces, each its own draw (and drawn again for
   shadows, and on Ultra for the contact shading), so eight cars were nine tenths of the oval's draw calls. The cars are the same shape,
   so each piece is now one InstancedMesh for the whole field.
   The cars themselves (OVAL.cars) are still built, posed and animated one by one, but stand outside the scene: ovalFieldBuild sorts their
   pieces into sets when the field changes, and ovalFieldPlace copies where each piece is into its set just before a draw.
   What differs from car to car: the paint (a colour per instance; near-black and near-white paints shine differently, so they get a set of
   their own), the tail lamps (one set dim, one braking) and the door numbers (a picture each, so one draw a car).
   A piece must be visible when the field is built, and a car must not be scaled to a mirror image.
   -------------------------------------------------------------------------*/
var _ofS=new THREE.Sphere(), _ofB=new THREE.Box3(), _ofT=new THREE.Box3(), _ofF=new THREE.Frustum(), _ofM=new THREE.Matrix4(), OVAL_BRAKE=1.5;   /* tail lamps above this are braking */
function ovalFieldDrop(){
  var F=OVAL.field; if(!F) return; OVAL.field=null;
  F.sets.forEach(function(s){ F.root.remove(s.im); s.im.dispose(); }); if(F.root.parent) F.root.parent.remove(F.root);
  F.own.forEach(function(m){ m.dispose(); });
}
/* one paint for all cars of a kind, white: the colour comes with each instance */
function ovalFieldPaint(F, p){
  var k="paint"+[p.metalness, p.envMapIntensity, p.envMap?p.envMap.uuid:""].join("|"), m=F.mats[k];
  if(!m){ m=F.mats[k]=sc_paintNew(0xffffff); m.color.setRGB(1,1,1); m.metalness=p.metalness; m.envMapIntensity=p.envMapIntensity; m.envMap=p.envMap; F.own.push(m); }
  return m;
}
/* both doors' numbers as one shape, kept with the car's other shapes (they hang in the same group, unmoved) */
function ovalFieldDoors(list){
  var k="ovalDoor"+list.map(function(q){ return q.geometry.uuid; }).join("|"), g=SC.geo[k];
  if(!g){ g=SC.geo[k]=sc_merge(list.map(function(q){ return {g:q.geometry, m:new THREE.Matrix4()}; })); g.__cached=true; }
  return g;
}
function ovalFieldBuild(cars, key){
  ovalFieldDrop();
  var F=OVAL.field={key:key, root:new THREE.Group(), sets:[], mats:{}, own:[], cars:cars}, by={};
  function put(car, src, geo, mat, tint, lamp){
    var k=[geo.uuid, mat.uuid, src.castShadow, src.receiveShadow, src.renderOrder, lamp||""].join("|"), s=by[k];
    if(!s){ s=by[k]={geo:geo, mat:mat, src:src, lamp:lamp, tint:!!tint, of:new Map(), n:0}; F.sets.push(s); }
    if(!s.of.has(car)) s.of.set(car, []); s.of.get(car).push({o:src, tint:tint}); s.n++;
  }
  cars.forEach(function(car){
    var U=car.userData, T=U.lampMats, liv=U.liv, doors=[], inv=new THREE.Matrix4().copy(car.matrixWorld).invert(); _ofB.makeEmpty();
    (function walk(o){ if(!o.visible && o!==car) return;
      var m=o.material;
      if(o.isMesh){
        if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _ofB.union(_ofT.copy(o.geometry.boundingBox).applyMatrix4(_ofM.multiplyMatrices(inv, o.matrixWorld)));
        if(m===liv.dm) doors.push(o);
        else if(m===liv.bm) put(car, o, o.geometry, F.mats.banner||(F.mats.banner=m));   /* the same words on every car */
        else if(m===T.head) put(car, o, o.geometry, F.mats.head||(F.mats.head=m));   /* on or off for the whole field */
        else if(m===T.tail) ["dim","lit"].forEach(function(q){ if(!F.mats[q]){ F.mats[q]=m.clone(); F.own.push(F.mats[q]); } put(car, o, o.geometry, F.mats[q], null, q); });
        else if(m===U.paint) put(car, o, o.geometry, ovalFieldPaint(F, m), m.color);   /* body and helmet */
        else put(car, o, o.geometry, m); }
      o.children.forEach(walk); })(car);
    U.ball=_ofB.getBoundingSphere(new THREE.Sphere()); U.ball.radius+=0.15;   /* the whole car in one ball, and a little for how it squats and steers */
    if(doors.length) put(car, doors[0], ovalFieldDoors(doors), liv.dm);
  });
  F.sets.forEach(function(s){
    var im=s.im=new THREE.InstancedMesh(s.geo, s.mat, s.n); im.name="of_"+(s.src.name||"part"); im.frustumCulled=false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.castShadow=s.src.castShadow; im.receiveShadow=s.src.receiveShadow; im.renderOrder=s.src.renderOrder; s.back=s.mat.transparent;
    if(s.tint) im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(s.n*3), 3).setUsage(THREE.DynamicDrawUsage);
    s.see=s.near=0; s.cut=[];
    /* the picture draws only the cars in view, the contact shading's copy only those near enough to have any (a shadow map: ovalFieldLight) */
    im.onBeforeRender=function(r, sc){ im.count=sc.overrideMaterial?s.near:s.see; };
    F.root.add(im); });
  OVAL.scene.add(F.root);
}
/* the cars on the track this frame; builds the sets again when it is a different field */
function ovalFieldSet(){
  var cars=[]; OVAL.list.forEach(function(c){ if(cars.indexOf(c)<0) cars.push(c); });
  var key=cars.map(function(c){ return c.uuid; }).join("|"); if(!OVAL.field || OVAL.field.key!==key) ovalFieldBuild(cars, key);
}
/* a shadow map stops at the last car its light reaches: three.js asks a light for its matrices just before it draws that light's map */
function ovalFieldLight(l, i){
  var sh=l.shadow; sh.ofI=i; if(sh.ofUp) return; sh.ofUp=sh.updateMatrices;
  sh.updateMatrices=function(){ this.ofUp.apply(this, arguments); var j=this.ofI; if(OVAL.field) OVAL.field.sets.forEach(function(s){ if(s.im.castShadow) s.im.count=s.cut[j]||0; }); };
}
/* call it with the camera in its final place: cars in view first, nearest first, then those that only throw a shadow into it */
function ovalFieldPlace(cam){
  var F=OVAL.field; if(!F) return;
  var lights=[OVAL.sun].concat(OVAL.spots).filter(function(l){ return l.castShadow; }), C=OVAL.composer, far=C&&C.passes[0].fadeFar||1e9, seen=[], shade=[], A=F.root.position, any=null;
  cam.updateMatrixWorld(); _ofF.setFromProjectionMatrix(_ofM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  lights.forEach(function(l, i){ ovalFieldLight(l, i); l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.updateMatrices(l); });
  F.cars.forEach(function(c){ if(!c.visible) return; any=any||c; _ofS.copy(c.userData.ball).applyMatrix4(c.matrixWorld);
    var e={c:c, d:_ofS.center.distanceTo(cam.position), l:[]}; lights.forEach(function(l, i){ if(l.shadow.getFrustum().intersectsSphere(_ofS)) e.l.push(i); });
    if(_ofF.intersectsSphere(_ofS)) seen.push(e); else if(e.l.length) shade.push(e); });
  seen.sort(function(a,b){ return a.d-b.d; }); shade.sort(function(a,b){ return b.l.length-a.l.length; }); if(any) A.copy(any.position);   /* the sets stand at the first car: smoke and glass are sorted by it */
  F.sets.forEach(function(s){
    var im=s.im, M=im.instanceMatrix.array, n=0;
    function add(e){ var L=s.of.get(e.c); if(!L) return; var ti=e.c.userData.lampMats.tail.emissiveIntensity;
      if(s.lamp){ if((ti>OVAL_BRAKE)!==(s.lamp==="lit")) return; s.mat.emissiveIntensity=ti; }
      for(var i=0;i<L.length;i++){ var p=n*16; M.set(L[i].o.matrixWorld.elements, p); M[p+12]-=A.x; M[p+13]-=A.y; M[p+14]-=A.z; if(s.tint) L[i].tint.toArray(im.instanceColor.array, n*3); n++; }
      e.l.forEach(function(q){ s.cut[q]=n; }); }
    s.near=0; s.cut=[];
    if(s.back) for(var i=seen.length-1;i>=0;i--) add(seen[i]);   /* see-through: far ones first */
    else seen.forEach(function(e){ add(e); if(e.d-e.c.userData.ball.radius<far) s.near=n; });
    s.see=n; if(im.castShadow) shade.forEach(add);
    im.count=n; im.instanceMatrix.needsUpdate=true; if(s.tint) im.instanceColor.needsUpdate=true; });
}
