/* ---------------------------------------------------------------------------
   VENUE KIT (Full / Ultra): the modelled things that stand round a track: grandstand bays, the timing tower, floodlight poles, gantries,
   transporters, trailers, parked race cars, bleachers, pit garages and the small stuff. All of them come in one file, models/venue-kit.glb,
   made by tools/blender/venue-kit.py, with the soft shade between their parts already in their colours; one material draws everything.
   A venue makes a VenueSet: B is a StripBatch of the plain shapes (what Lite always draws, and what Full and Ultra draw until the file lands
   or if it never does), N one of extras that only go with the models (signs hung on them), and put() places a model:
     put("stand", x, y, z, ry, {c1, c2: its two paints, s: [sx,sy,sz], cast: it throws a shadow, ultra: Ultra only})
   Copies of a part are drawn together, cut into 75 m squares (225 m for the light ones) so what is behind the camera costs nothing. Lite never loads the file.
   ------------------------------------------------------------------------- */
var _vkE=new THREE.Vector3(), VKIT={ file:"models/venue-kit.glb", parts:null, asked:false, bad:false, wait:[] }, VK_BIN=75;   /* wait: the sets built before the file landed (then let go, so a venue that is thrown away is not kept alive) */
function vkLoad(){
  if(VKIT.asked) return;
  VKIT.asked=true;
  engFile(VKIT.file, function(meshes){
    var P={}, W=VKIT.wait;
    meshes.forEach(function(o){ var A=o.geometry.attributes, g=new THREE.BufferGeometry();
      g.setAttribute("position",A.position); g.setAttribute("normal",A.normal); g.setAttribute("aCol",A._col); g.setAttribute("aMat",A._mat); g.setIndex(o.geometry.index); g.boundingSphere=o.geometry.boundingSphere;   /* the loader has it from the file */
      P[String(o.userData.name||o.name)]={g:g, s:o.scale.x, sh:3*(o.userData.sh||0)}; });
    VKIT.parts=P; VKIT.wait=[]; W.forEach(function(V){ V.tier(); });
  }, function(){ VKIT.bad=true; VKIT.wait=[]; });
}
/* a part's big shapes come first in the file. The shadow pass draws those alone; the picture (which calls these two) draws all of it up close,
   and the big ones again from 80 m, where rails, slats and lamps are thinner than a pixel (a venue's V.lod scales that), and in Ultra's contact
   shading pass, the one drawn with an override material */
function vkAll(r, s, c, g){ var b=g.boundingSphere; g.setDrawRange(0, s.overrideMaterial || _vkE.setFromMatrixPosition(c.matrixWorld).distanceTo(b.center)-b.radius>80*this.userData.lod*Math.min(4,0.6/Math.tan(c.fov*PI/360)) ? this.userData.sh : Infinity); }
function vkBig(r, s, c, g){ g.setDrawRange(0, this.userData.sh); }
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
function VenueSet(S3){ this.S=S3; this.B=new StripBatch(); this.N=new StripBatch(); this.W=new StripBatch(); this.lined=[]; this.q={}; this.old=[]; this.add=[]; this.kit=[]; this.on=false; this.glow={value:0}; this.onTier=null; this.dark=false; this.gy=0; this.lod=1; this.paint=null; }   /* paint: a venue's own patch for the models' material (the circuit's floodlights) */
VenueSet.prototype.put=function(part, x, y, z, ry, o){ o=o||{}; (this.q[part]||(this.q[part]=[])).push({x:x, y:y, z:z, ry:ry||0, s:o.s, c1:o.c1, c2:o.c2, cast:!!o.cast, ultra:!!o.ultra}); };
/* a model with its plain stand-in (VK_PLAIN: shape, middle, size, colour: 1 or 2 = one of its two paints), for the parts every venue parks about */
var VK_PLAIN={
  rig:[["box",-1.5,2.2,0,13,3.6,2.6,1],["box",7.5,1.6,0,4,2.8,2.5,2],["box",0,0.35,0,17.5,0.5,2.3,0x1c1d1f]], trailer:[["box",-2,1.75,0,7.3,2.3,2.46,1],["box",5.6,0.85,0,5.2,0.9,2,0xe6e4de],["box",5.8,1.5,0,2,0.7,1.8,0x22262b],["box",-2,2.3,3.8,3.6,0.4,3.6,1]],
  truck:[["box",0,0.75,0,5.3,0.8,2,1],["box",0.3,1.5,0,2,0.7,1.8,0x22262b],["box",0,0.35,0,4.6,0.5,1.9,0x161718]], ambulance:[["box",-1,1.75,0,3.7,2.1,2.2,0xf1ede2],["box",1.9,0.95,0,2.2,1,2,0xf1ede2]],
  canopy:[["box",0,2.4,0,3.6,0.5,3.6,1]], concession:[["box",0,1.6,0,5.4,2.4,2.3,1]], loo:[["box",0,1.2,0,1.2,2.3,1.2,1]],
  tower:[["box",0,3.3,0,10,6.6,5.9,0xe7e2d6],["box",0,8.2,0,7.6,2.4,5,0x26343d],["box",0,9.5,0,9,0.35,6.5,0x3c3f44]],
  elevator:[["box",0,10.5,0,11,21,11,1],["prism",0,21,0,11.4,4,11.4,1],["box",0,27.1,0,5.2,5,7,1],["prism",0,29.6,0,5.6,2.2,7.4,0x4a4644],["box",9.7,6.5,0,8.4,13,9.5,1],["prism",9.7,13,0,8.8,2.6,9.9,0x4a4644],["box",-8.5,2.75,0,6,5.5,9,1],["prism",-8.5,5.5,0,6.4,2.4,9.4,0x4a4644]],
  barn:[["box",0,2.3,0,18,4.6,12,1],["prismx",0,4.6,0,19,5,12.8,0x5a5a5a]]
};
VenueSet.prototype.place=function(part, x, y, z, ry, o){
  var V=this, s=(o=o||{}).s||[1,1,1], cs=Math.cos(ry), sn=Math.sin(ry); if(o.cast===undefined) o.cast=true;
  VK_PLAIN[part].forEach(function(b){ var lx=b[1]*s[0], lz=b[3]*s[2], px=b[0]==="prismx", c=b[7]===1?o.c1:b[7]===2?o.c2:b[7];
    V.B.add("solid", px?"prism":b[0], [x+lx*cs+lz*sn, y+b[2]*s[1], z-lx*sn+lz*cs], px?[b[6]*s[2],b[5]*s[1],b[4]*s[0]]:[b[4]*s[0],b[5]*s[1],b[6]*s[2]], c, [0,ry+(px?PI/2:0),0]); });
  V.put(part, x, y, z, ry, o);
};
/* a mesh with one material on Lite and another on Full / Ultra */
VenueSet.prototype.line=function(m, lo, hi){ if(this.paint) this.paint(hi); this.lined.push({m:m, lo:lo, hi:hi}); };
/* a length of guardwall */
VenueSet.prototype.wall=function(x, y, z, w, h, d, ry, c){ this.W.box("wall", x, y, z, w, h, d, c||0xc9c4b6, ry); };
/* everything is placed: build the plain shapes with the venue's own materials (M: solid, metal, lamp, sign) and ask for the models */
VenueSet.prototype.close=function(M, shadow){
  var V=this; [[V.B,V.old],[V.N,V.add]].forEach(function(p){ for(var k in p[0].b){ var m=p[0].build(k, M[k], shadow!==false && k!=="lamp", V.S); if(m) p[1].push(m); } });
  var w=V.W.build("wall", M.solid, shadow!==false, V.S); if(w){ if(V.paint) V.paint(M.solid); V.line(w, M.solid, V.wallMat||vkWallMat()); }
  V.B=V.N=V.W=null; V.tier();
};
VenueSet.prototype.make=function(){
  var V=this, mat=vkMat(V.glow), mm=new THREE.Matrix4(), c=new THREE.Color(), part; if(V.paint) V.paint(mat);
  for(part in V.q){ var P=VKIT.parts[part], bins={}; if(!P) continue; var bin=P.g.index.count<3750?3*VK_BIN:VK_BIN;
    V.q[part].forEach(function(q){ var k=Math.round(q.x/bin)+"|"+Math.round(q.z/bin)+(q.cast?"c":"")+(q.ultra?"u":""); (bins[k]||(bins[k]=[])).push(q); });
    for(var k in bins){ var L=bins[k], n=L.length, g=instGeo(P.g), t1=new Float32Array(n*3), t2=new Float32Array(n*3), mesh=new THREE.InstancedMesh(g, mat, n), i;
      for(i=0;i<n;i++){ var q=L[i], s=q.s||[1,1,1];
        _sbE.set(0,q.ry,0); _sbQ.setFromEuler(_sbE); mm.compose(_sbP.set(q.x,q.y,q.z), _sbQ, _sbS.set(P.s*s[0],P.s*s[1],P.s*s[2])); mesh.setMatrixAt(i,mm);
        c.set(q.c1===undefined?0xe6e3da:q.c1).convertSRGBToLinear().toArray(t1,i*3); c.set(q.c2===undefined?0x1d4787:q.c2).convertSRGBToLinear().toArray(t2,i*3); }
      g.setAttribute("iT1",new THREE.InstancedBufferAttribute(t1,3)); g.setAttribute("iT2",new THREE.InstancedBufferAttribute(t2,3));
      instCull(mesh, 0, P.g); mesh.castShadow=L[0].cast && !V.dark; mesh.userData.cast=L[0].cast; if(P.sh){ mesh.userData.sh=P.sh; mesh.userData.lod=V.lod; g.setDrawRange(0,P.sh); mesh.onBeforeRender=vkAll; mesh.onAfterRender=vkBig; } mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; mesh.userData.ultra=L[0].ultra; mesh.userData.part=part; V.S.add(mesh); V.kit.push(mesh); } }
};
/* which of the two is drawn; onTier (if the venue sets one) runs after, to put its own things away or back */
VenueSet.prototype.tier=function(){
  if(this.B) return; var V=this, on=GFX!=="lite";
  if(on && !VKIT.parts){ vkLoad(); if(!VKIT.bad && VKIT.wait.indexOf(V)<0) VKIT.wait.push(V); on=false; }
  if(on && !V.kit.length) V.make();
  V.on=on; V.gfx=GFX; V.lined.forEach(function(q){ q.m.material=GFX==="lite"?q.lo:q.hi; }); V.old.forEach(function(m){ m.visible=!on; }); V.add.forEach(function(m){ m.visible=on; });
  V.kit.forEach(function(m){ m.visible=on && (!m.userData.ultra || GFX==="ultra"); });
  if(V.onTier) V.onTier();
};
/* after dark the lamps and windows light up, and the models throw no shadows: the moon is too faint to show them and every floodlight would draw them all again */
VenueSet.prototype.night=function(on){ if(this.gfx!==GFX) this.tier(); this.dark=on; this.glow.value=on?1:0; this.kit.forEach(function(m){ m.castShadow=m.userData.cast && !on; }); };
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
/* a light tower, pole or mast H high, its lamps looking along ry */
function vkLight(V, part, x, z, ry, H){
  var sx=Math.sin(ry), cx=Math.cos(ry), big=part==="lighttower", w=big?5.2:2.2;
  V.B.add("metal","cyl",[x,V.gy+H/2,z],[big?0.5:0.35,H,big?0.5:0.35],0x9aa0a6); V.B.add("metal","box",[x,V.gy+H+0.6,z],[w,1.3,0.4],0x5a5f65,[0,ry,0]); V.B.add("lamp","box",[x+sx*0.24,V.gy+H+0.6,z+cx*0.24],[w*0.9,1.0,0.06],0xfff0d0,[0,ry,0]);
  V.put(part, x, V.gy, z, ry, {s:[1,H/{lighttower:26, pole:18, mast:14}[part],1], cast:true});
}
/* chain-link along a row of points [x, y, z] (y = its foot), h tall; a plain veil on Lite */
var VK_CHAIN=null;
VenueSet.prototype.fence=function(pts, h){
  var pos=[], uv=[], idx=[], i, u=0, o={color:0x8d9296, transparent:true, opacity:0.16, side:THREE.DoubleSide, depthWrite:false};
  for(i=0;i<pts.length;i++){ var p=pts[i], q=pts[i-1]; if(q) u+=Math.hypot(p[0]-q[0], p[2]-q[2])/0.7; pos.push(p[0],p[1],p[2], p[0],p[1]+h,p[2]); uv.push(u,0,u,h/0.7); if(q) idx.push(2*i-2,2*i-1,2*i, 2*i-1,2*i+1,2*i); }
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  if(!VK_CHAIN){ VK_CHAIN=stripFenceTex(); VK_CHAIN.anisotropy=MAXANISO; }
  var lo=new THREE.MeshBasicMaterial(o), m=new THREE.Mesh(g, lo); o.map=VK_CHAIN; o.opacity=0.5; this.line(m, lo, new THREE.MeshBasicMaterial(o)); this.S.add(m);
};
/* bleachers from x0, n of them side by side (6 m each), their front row at z, facing +z (dir -1: -z). Returns the taken seats, like vkStand */
function vkBleachers(V, x0, z, n, rng, empty, dir){
  var pts=[], i, x, L=n*6, cx=x0+L/2, d=dir||1, G=V.gy;
  for(i=0;i<5;i++){ var y=G+0.5+i*0.56, zz=z-d*i*0.75; V.B.box("metal", cx, y, zz, L, 0.06, 0.32, 0xb9bec4); V.B.box("metal", cx, y-0.3, zz+d*0.32, L, 0.04, 0.26, 0xa4a9ae);
    for(x=0.4;x<L-0.3;x+=0.6) if(rng(x*3.7+i*11.3+x0)>=empty) pts.push([x0+x+(rng(x+i)-0.5)*0.2, y+0.04, zz-d*0.02, i]); }
  for(x=0;x<=L;x+=3) V.B.box("metal", x0+x, G+1.3, z-d*3, 0.08, 2.6, 0.08, 0x2a2c2f);
  for(i=0;i<n;i++) V.put("bleacher", x0+3+i*6, G, z, d<0?PI:0, {cast:true});
  return pts;
}
/* a row of five portable washrooms, backs to +z */
function vkLoos(V, x, z){ for(var i=0;i<5;i++) V.place("loo", x+i*1.35, V.gy, z, PI, {c1:i%3?0x2f5f8c:0x3f7a52}); }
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
