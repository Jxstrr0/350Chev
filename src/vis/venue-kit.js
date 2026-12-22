/* ---------------------------------------------------------------------------
   VENUE KIT (Full / Ultra): the modelled things that stand round a track: grandstand bays, the timing tower, floodlight poles, gantries,
   transporters, trailers, parked race cars, bleachers, pit garages and the small stuff. All of them come in one file, models/venue-kit.glb,
   made by tools/blender/venue-kit.py, with the soft shade between their parts already in their colours; one material draws everything.
   A venue makes a VenueSet: B is a StripBatch of the plain shapes (what Lite always draws, and what Full and Ultra draw until the file lands
   or if it never does), N one of extras that only go with the models (signs hung on them), and put() places a model:
     put("stand", x, y, z, ry, {c1, c2: its two paints, s: [sx,sy,sz], cast: it throws a shadow, ultra: Ultra only})
   Copies of a part are drawn together, cut into 110 m lengths so what is behind the camera costs nothing. Lite never loads the file.
   ------------------------------------------------------------------------- */
var VKIT={ file:"models/venue-kit.glb", parts:null, asked:false, wait:[] };   /* wait: the sets built before the file landed (then let go, so a venue that is thrown away is not kept alive) */
function vkLoad(){
  if(VKIT.asked) return;
  VKIT.asked=true;
  engFile(VKIT.file, function(meshes){
    var P={}, W=VKIT.wait;
    meshes.forEach(function(o){ var A=o.geometry.attributes, g=new THREE.BufferGeometry();
      g.setAttribute("position",A.position); g.setAttribute("normal",A.normal); g.setAttribute("aCol",A._col); g.setAttribute("aMat",A._mat); g.setIndex(o.geometry.index);
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3(), 1.8);   /* positions are stored as -1 to 1 and scaled up by s */
      P[String(o.userData.name||o.name)]={g:g, s:o.scale.x}; });
    VKIT.parts=P; VKIT.wait=[]; W.forEach(function(V){ V.tier(); });
  }, function(){ VKIT.wait=[]; });
}
if(GFX!=="lite") vkLoad();   /* with the event scenes, so it is normally here before the first event is drawn (and warmed up with it) */
/* aCol: the square root of the shaded colour. aMat: paint slot (0, 100, 200), roughness, metalness, glow. uVk: how lit up the lamps and windows are */
function vkMat(glow){
  var m=new THREE.MeshStandardMaterial({roughness:1, metalness:1});
  m.onBeforeCompile=function(sh){ sh.uniforms.uVk=glow;
    sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aCol; attribute vec4 aMat; attribute vec3 iT1; attribute vec3 iT2; varying vec3 vKc; varying vec3 vKm;")
      .replace("#include <color_vertex>", "vKc=aCol.rgb*aCol.rgb*1.024*(aMat.x>0.6?iT2:(aMat.x>0.2?iT1:vec3(1.0))); vKm=aMat.yzw;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uVk; varying vec3 vKc; varying vec3 vKm;")
      .replace("#include <color_fragment>", "diffuseColor.rgb=vKc;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(vKm.x,0.05,1.0);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vKm.y;")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vKm.z*uVk*(vKm.z>0.9?vec3(2.6,2.45,2.1):(vKm.z>0.4?vec3(0.95,0.68,0.36):vKc*4.0));"); };
  m.customProgramCacheKey=function(){ return "venueKit"; };
  return m;
}
function VenueSet(S3){ this.S=S3; this.B=new StripBatch(); this.N=new StripBatch(); this.q={}; this.old=[]; this.add=[]; this.kit=[]; this.on=false; this.glow={value:0}; this.onTier=null; this.dark=false; }
VenueSet.prototype.put=function(part, x, y, z, ry, o){ o=o||{}; (this.q[part]||(this.q[part]=[])).push({x:x, y:y, z:z, ry:ry||0, s:o.s, c1:o.c1, c2:o.c2, cast:!!o.cast, ultra:!!o.ultra}); };
/* everything is placed: build the plain shapes with the venue's own materials (M: solid, metal, lamp, sign) and ask for the models */
VenueSet.prototype.close=function(M, shadow){
  var V=this; [[V.B,V.old],[V.N,V.add]].forEach(function(p){ for(var k in p[0].b){ var m=p[0].build(k, M[k], shadow!==false && k!=="lamp", V.S); if(m) p[1].push(m); } });
  V.B=V.N=null; V.tier();
};
VenueSet.prototype.make=function(){
  var V=this, mat=vkMat(V.glow), mm=new THREE.Matrix4(), c=new THREE.Color(), part;
  for(part in V.q){ var P=VKIT.parts[part], bins={}; if(!P) continue;
    V.q[part].forEach(function(q){ var k=Math.floor(q.x/110)+"|"+Math.round(q.z/110)+(q.cast?"c":"")+(q.ultra?"u":""); (bins[k]||(bins[k]=[])).push(q); });
    for(var k in bins){ var L=bins[k], n=L.length, g=instGeo(P.g), t1=new Float32Array(n*3), t2=new Float32Array(n*3), mesh=new THREE.InstancedMesh(g, mat, n), i;
      for(i=0;i<n;i++){ var q=L[i], s=q.s||[1,1,1];
        _sbE.set(0,q.ry,0); _sbQ.setFromEuler(_sbE); mm.compose(_sbP.set(q.x,q.y,q.z), _sbQ, _sbS.set(P.s*s[0],P.s*s[1],P.s*s[2])); mesh.setMatrixAt(i,mm);
        c.set(q.c1===undefined?0xe6e3da:q.c1).convertSRGBToLinear().toArray(t1,i*3); c.set(q.c2===undefined?0x1d4787:q.c2).convertSRGBToLinear().toArray(t2,i*3); }
      g.setAttribute("iT1",new THREE.InstancedBufferAttribute(t1,3)); g.setAttribute("iT2",new THREE.InstancedBufferAttribute(t2,3));
      instCull(mesh, 0, P.g); mesh.castShadow=L[0].cast && !V.dark; mesh.userData.cast=L[0].cast; mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; mesh.userData.ultra=L[0].ultra; V.S.add(mesh); V.kit.push(mesh); } }
};
/* which of the two is drawn; onTier (if the venue sets one) runs after, to put its own things away or back */
VenueSet.prototype.tier=function(){
  if(this.B) return; var V=this, on=GFX!=="lite";
  if(on && !VKIT.parts){ vkLoad(); if(VKIT.wait.indexOf(V)<0) VKIT.wait.push(V); on=false; }
  if(on && !V.kit.length) V.make();
  V.on=on; V.old.forEach(function(m){ m.visible=!on; }); V.add.forEach(function(m){ m.visible=on; });
  V.kit.forEach(function(m){ m.visible=on && (!m.userData.ultra || GFX==="ultra"); });
  if(V.onTier) V.onTier();
};
/* after dark the lamps and windows light up, and the models throw no shadows: the moon is too faint to show them and every floodlight would draw them all again */
VenueSet.prototype.night=function(on){ this.dark=on; this.glow.value=on?1:0; this.kit.forEach(function(m){ m.castShadow=m.userData.cast && !on; }); };
/* a covered grandstand of n bays (18.5 m each), the same steps in both: 11 rows, 0.9 m deep and 0.46 m up, a stair at the start of each bay.
   o: x, z = the middle of the front row where it begins, ry = which way it faces (0: +z), y = the ground, n, rng, empty = the share of seats nobody
   is in. Returns the taken seats as [x, y, z, row], for the venue's crowd */
var VK_BAY=18.5, VK_ROWS=11;
function vkStand(V, o){
  var L=o.n*VK_BAY, Y=o.y||0, cs=Math.cos(o.ry), sn=Math.sin(o.ry), R=[0,o.ry,0], pts=[], i, x;
  function P(lx, y, lz){ return [o.x+lx*cs+lz*sn, Y+y, o.z-lx*sn+lz*cs]; }
  function box(key, lx, y, lz, w, h, d, col){ V.B.add(key,"box",P(lx,y,lz),[w,h,d],col,R); }
  for(i=0;i<VK_ROWS;i++){ var rz=-i*0.9, ry=0.45+i*0.46; box("solid", L/2, ry/2, rz, L, ry, 0.9, i%2?0xb8b2a4:0xc4beb0); box("solid", L/2, ry+0.08, rz+0.1, L, 0.08, 0.34, 0x2e5a9a);
    for(x=0.6; x<L-0.5; x+=0.62){ if(x%VK_BAY<1.75 || o.rng(x*3.1+i*17.7)<o.empty) continue; var q=P(x+(o.rng(x+i)-0.5)*0.2, ry+0.12, rz-0.1); q.push(i); pts.push(q); } }
  var zb=-VK_ROWS*0.9; box("solid", L/2, 3.4, zb, L, 6.8, 0.4, 0xa8a293); box("metal", L/2, 11.2, zb+3.4, L+1, 0.25, 7.6, 0x5d6268);
  for(x=0; x<=L; x+=VK_BAY){ box("metal", x, 5.6, zb+0.4, 0.3, 11.2, 0.3, 0x8d9296); box("metal", x, 11.0, zb+3.2, 0.25, 0.25, 6.6, 0x8d9296); }
  for(x=4; x<L; x+=9) box("lamp", x, 11.06, zb+4.2, 1.6, 0.04, 0.5, 0xfff2d8);
  function kit(part, lx){ var p=P(lx,0,0); V.put(part, p[0], p[1], p[2], o.ry, {cast:true}); }
  for(i=0;i<o.n;i++) kit("stand", i*VK_BAY); kit("standend", 0); kit("standend", L);
  return pts;
}
/* the concrete of a guardwall (Full / Ultra; any heading, measured along its own face): cast in 6 m lengths, streaked by rain, dirty at the foot, rubbed by tyres here and there */
function vkWallMat(){
  var m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.9});
  m.onBeforeCompile=function(sh){
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWw; varying vec2 vWt;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWw=(modelMatrix*vec4(position,1.0)).xyz; vWt=abs(normal.y)>0.5?vec2(0.0):vec2(normal.z,-normal.x);");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWw; varying vec2 vWt;\n"+STRIP_GLSL_NOISE)
      .replace("#include <color_fragment>", ["#include <color_fragment>",
        "{ vec3 w=vWw; if(dot(vWt,vWt)>0.5) w.x=dot(w.xz,vWt); float d=length(w-cameraPosition), near=1.0-smoothstep(25.0,110.0,d), s=floor(w.x/6.0), jx=abs(fract(w.x/6.0)-0.5)*6.0;",
        "  float k=0.86+0.2*sh(vec2(s,floor(w.z*0.1)))+0.16*(sfbm(vec2(w.x*0.7,w.y*2.2+w.z))-0.5);",
        "  k*=1.0-0.3*smoothstep(0.35,0.75,sn(vec2(w.x*3.1,w.y*0.35)))*smoothstep(0.2,1.0,w.y)*near;",
        "  k*=mix(0.55,1.0,smoothstep(0.0,0.3,w.y+0.12*sn(vec2(w.x*1.7,3.0))));",
        "  k*=1.0-0.65*smoothstep(2.965,2.985,jx)*near; k*=1.0+(sh(floor(w.xy*90.0))-0.5)*0.12*(1.0-smoothstep(5.0,16.0,d));",
        "  float sc=smoothstep(0.62,0.8,sn(vec2(w.x*0.11,w.z)))*smoothstep(0.45,0.7,sn(vec2(w.x*0.9,w.y*14.0)))*smoothstep(0.12,0.3,w.y)*(1.0-smoothstep(0.6,0.85,w.y));",
        "  diffuseColor.rgb*=k*mix(vec3(1.0),vec3(0.96,0.93,0.86),smoothstep(0.5,0.0,w.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.02),sc*0.7); }"].join("\n")); };
  m.customProgramCacheKey=function(){ return "vkWall"; };
  return m;
}
