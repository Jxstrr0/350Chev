/* ===========================================================================
   8b. WORKSHOP POLISH (Full / Ultra only): floor details, props, lamps and the workshop light tune.
   Lite never calls any of it, so Lite stays exactly as it was. The garage is built once at boot (while the tier is still
   Lite); this layer is a separate group on top of it, so a tier change only rebuilds the polish, never the room.
   ==========================================================================*/
var SCN=null;
function sceneRng(seed){ var s=seed>>>0; return function(){ s=(s+0x6D2B79F5)>>>0; var t=s; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function scenePlane(w,h){ var k=gkey("pln",r3(w),r3(h)); if(!GEO[k]) cache(k, new THREE.PlaneGeometry(w,h)); return GEO[k]; }

function sceneMats(){
  if(SCN) return SCN;
  var M={};
  function dec(m, off){ m.depthWrite=false; m.polygonOffset=true; m.polygonOffsetFactor=off; m.polygonOffsetUnits=off; return m; }
  function rep(m){ m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping; return m; }
  /* a saw cut: a dark hairline with a dusty shoulder either side */
  M.sawcut=dec(drawMat(16,8,function(x,w,h){
    var g=x.createLinearGradient(0,0,w,0);
    g.addColorStop(0,"rgba(16,14,11,0)"); g.addColorStop(0.30,"rgba(16,14,11,0.10)"); g.addColorStop(0.44,"rgba(8,7,5,0.92)");
    g.addColorStop(0.56,"rgba(8,7,5,0.92)"); g.addColorStop(0.70,"rgba(16,14,11,0.10)"); g.addColorStop(1,"rgba(16,14,11,0)");
    x.fillStyle=g; x.fillRect(0,0,w,h);
  },{transparent:true, rough:0.95}), -1);
  /* tyre scuffs: paired rubber streaks that fade out */
  M.scuff=dec(drawMat(256,128,function(x,w,h){
    var r=sceneRng(41); x.clearRect(0,0,w,h); x.lineCap="round";
    for(var t=0;t<2;t++){
      var y0=h*(0.34+t*0.30), bend=(r()-0.5)*h*0.5;
      for(var k=0;k<5;k++){
        x.strokeStyle="rgba(10,9,8,"+(0.10+r()*0.16)+")"; x.lineWidth=2+r()*5;
        x.beginPath(); x.moveTo(w*0.04, y0+(r()-0.5)*5); x.quadraticCurveTo(w*0.5, y0+bend+(r()-0.5)*6, w*0.96, y0+bend*1.6+(r()-0.5)*6); x.stroke();
      }
    }
    x.globalCompositeOperation="destination-out";
    for(var i=0;i<260;i++){ x.fillStyle="rgba(0,0,0,"+(0.25+r()*0.6)+")"; x.fillRect(r()*w, r()*h, 2+r()*9, 1+r()*3); }
    var fade=x.createLinearGradient(0,0,w,0); fade.addColorStop(0,"rgba(0,0,0,1)"); fade.addColorStop(0.22,"rgba(0,0,0,0)"); fade.addColorStop(0.78,"rgba(0,0,0,0)"); fade.addColorStop(1,"rgba(0,0,0,1)");
    x.fillStyle=fade; x.fillRect(0,0,w,h);
  },{transparent:true, rough:0.8}), -2);
  /* safety line, worn through to the concrete */
  function wornPaint(rgb, seed){
    return dec(drawMat(512,32,function(x,w,h){
      var r=sceneRng(seed); x.fillStyle=rgb; x.fillRect(0,3,w,h-6);
      x.globalCompositeOperation="destination-out";
      for(var i=0;i<1100;i++){ x.fillStyle="rgba(0,0,0,"+(0.25+r()*0.65)+")"; x.fillRect(r()*w, r()*h, 1+r()*6, 1+r()*2.6); }
      for(i=0;i<9;i++){ x.fillStyle="rgba(0,0,0,"+(0.35+r()*0.45)+")"; x.fillRect(r()*w, 0, 12+r()*70, h); }
    },{transparent:true, rough:0.82}), -3);
  }
  M.worn=wornPaint("rgb(200,154,52)", 7);
  /* the sandbox's painted lines: chipped back to the white tile */
  M.chip=dec(drawMat(512,32,function(x,w,h){
    var r=sceneRng(19); x.clearRect(0,0,w,h);
    for(var i=0;i<520;i++){ x.fillStyle="rgba(214,217,219,"+(0.30+r()*0.6)+")"; x.fillRect(r()*w, r()*h, 1+r()*7, 1+r()*3); }
    for(i=0;i<7;i++){ x.fillStyle="rgba(214,217,219,"+(0.55+r()*0.4)+")"; x.fillRect(r()*w, 0, 8+r()*38, h); }
  },{transparent:true, rough:0.5}), -4);
  /* puddles with a wet sheen: near-black body, low roughness so the room shows in them */
  function puddle(seed, rgb, rough){
    var m=dec(drawMat(256,256,function(x,w,h){
      var r=sceneRng(seed); x.clearRect(0,0,w,h);
      for(var i=0;i<7;i++){
        var cx=w*(0.30+r()*0.40), cy=h*(0.32+r()*0.36), rr=w*(0.11+r()*0.17);
        var g=x.createRadialGradient(cx,cy,rr*0.1,cx,cy,rr);
        g.addColorStop(0,"rgba("+rgb+",0.6)"); g.addColorStop(0.72,"rgba("+rgb+",0.45)"); g.addColorStop(1,"rgba("+rgb+",0)");
        x.fillStyle=g; x.beginPath(); x.arc(cx,cy,rr,0,TAU); x.fill();
      }
    },{transparent:true, rough:rough}), -5);
    m.envMapIntensity=0.3; return m;
  }
  M.puddle=puddle(23,"7,6,5",0.07);
  M.coolant=puddle(29,"20,52,66",0.05);
  /* rubber stall mat: coin studs, with a bump from the same canvas */
  M.rubberMat=rep(drawMat(64,64,function(x,w,h){
    x.fillStyle="rgb(26,27,29)"; x.fillRect(0,0,w,h);
    for(var i=0;i<8;i++) for(var j=0;j<8;j++){
      var g=x.createRadialGradient(i*8+4,j*8+4,0.4,i*8+4,j*8+4,3.4); g.addColorStop(0,"rgb(58,60,63)"); g.addColorStop(1,"rgb(30,31,33)");
      x.fillStyle=g; x.beginPath(); x.arc(i*8+4,j*8+4,3.4,0,TAU); x.fill();
    }
  },{rough:0.9}));
  M.rubberMat.bumpMap=M.rubberMat.map; M.rubberMat.bumpScale=0.7; M.rubberMat.envMapIntensity=0.4;
  SCN=M; return M;
}
function sceneMap(){
  var M=sceneMats();
  return { sawcut:M.sawcut, scuff:M.scuff, worn:M.worn, chip:M.chip, puddle:M.puddle, coolant:M.coolant, rubberMat:M.rubberMat };
}

/* ---- the workshop light tune: warm work lamps, a cooler daylight rim from the door. Lite keeps the originals. ---- */
function sceneLights(G, a, tier){
  var warm=(tier!=="lite" && !a.sandbox);
  var wl=G.userData.workLight;
  if(wl && !a.sandbox){ wl.color.setHex(warm?0xffd9a6:0xffe9c8); wl.intensity=warm?0.50:0.42; }
  if(fillLight){
    if(warm){ fillLight.color.setHex(0xffa85a); fillLight.intensity=0.72; fillLight.position.set(-11.9,10.5,10.8); }
    else    { fillLight.color.setHex(0xffb075); fillLight.intensity=0.60; fillLight.position.set(-13,11,11); }
  }
  if(rimLight){
    if(warm){ rimLight.color.setHex(0xa9c9ee); rimLight.intensity=0.92; rimLight.position.set(10,13,-26); }
    else    { rimLight.color.setHex(0x7fa8d8); rimLight.intensity=0.75; rimLight.position.set(-16,12,-20); }
  }
}

function scenePolish(G){
  var a=G.userData.sceneArgs; if(!a) return;
  var old=G.userData.polish;
  if(old){ disposeTree(old); G.remove(old); G.userData.polish=null; }
  var tier=GFX; G.userData.polishTier=tier;
  var i;
  sceneLights(G, a, tier);
  if(tier==="lite") return;

  var mm=sceneMap(), ult=(tier==="ultra");
  var W=a.W, D=a.D, sandbox=a.sandbox;
  var P=new THREE.Group(); P.name="polish"; G.add(P); G.userData.polish=P;
  var S=new Builder();       /* solid floor / prop geometry (casts shadow) */
  var Dc=new Builder();      /* flat decals and what hangs from the roof (no shadow) */
  function flat(key, w, h, x, y, z, rot){ Dc.add(key, scenePlane(w,h), x, y, z, -PI/2, 0, rot||0); }

  /* ---------------- floor details ---------------- */
  if(!sandbox){
    /* saw-cut control joints between the slab's expansion joints */
    for(i=-1;i<=1;i+=2){
      for(var jx=15; jx<W/2-2; jx+=30) flat("sawcut", 0.4, D-1.6, i*jx, 0.035, 0, 0);
      for(var jz=15; jz<D/2-2; jz+=30) flat("sawcut", 0.4, W-1.6, 0, 0.035, i*jz, PI/2);
    }
    /* tyre scuffs: the line a car takes from the door to the stand, and the turn out of the bay */
    var sp=[[W*0.17,-19,0.95,10],[W*0.08,-10.5,0.85,9],[-5,17,0.25,9],[-11,22,-0.35,9]];
    if(ult) sp.push([14,10,-0.6,8],[-17,-7,0.4,8]);
    for(i=0;i<sp.length;i++) flat("scuff", sp[i][3], sp[i][3]*0.5, sp[i][0], 0.045, sp[i][1], sp[i][2]);
    /* worn safety box round the stand */
    var bw=8.4, bd=10.6;
    flat("worn", bw*2+0.6, 0.6, 0, 0.055, -bd, 0);  flat("worn", bw*2+0.6, 0.6, 0, 0.055, bd, PI);
    flat("worn", bd*2+0.6, 0.6, -bw, 0.055, 0, PI/2); flat("worn", bd*2+0.6, 0.6, bw, 0.055, 0, -PI/2);
    /* oil with a sheen */
    flat("puddle", 5.4, 5.4, -8.6, 0.065, 3.0, 0.7);
    flat("puddle", 4.4, 4.4, 6.8, 0.065, -9.0, 2.1);
    if(ult){ flat("puddle", 3.6, 3.6, -3.0, 0.065, -14.5, 4.0); flat("puddle", 5.0, 5.0, -15.5, 0.065, 15.0, 1.2); }
    /* rubber stall mat under the stand */
    S.add("rubberMat", BOX(11.6, 0.10, 14.0, 1/2), 0, 0.05, 0);
  } else {
    /* test cell: the painted lines are chipped, scuffs and a coolant spill on the tile */
    var ln=[[0,-14.4,W*0.7,0.5,0],[0,14.4,W*0.7,0.5,0],[-W*0.35,0,29.3,0.5,PI/2],[W*0.35,0,29.3,0.5,PI/2]];
    for(i=0;i<ln.length;i++) flat("chip", ln[i][2], ln[i][3], ln[i][0], 0.095, ln[i][1], ln[i][4]);
    var ss=[[-9,19,0.3,9],[8,-19,-0.5,9]]; if(ult) ss.push([14,18,0.9,8],[-15,-8,-0.2,8]);
    for(i=0;i<ss.length;i++) flat("scuff", ss[i][3], ss[i][3]*0.5, ss[i][0], 0.045, ss[i][1], ss[i][2]);
    flat("coolant", 5.6, 5.6, 10.5, 0.065, 8.5, 0.8);
    if(ult) flat("coolant", 4.2, 4.2, -11, 0.065, -4, 2.2);
  }

  S.flush(P, mm, true);
  Dc.flush(P, mm, false);
  for(i=0;i<P.children.length;i++) if(P.children[i].isMesh && /^(sawcut|scuff|worn|chip|puddle|coolant)$/.test(P.children[i].name)){ P.children[i].castShadow=false; P.children[i].renderOrder=1; }
  sceneModels(G, P, a);   /* glTF props on top (models.js); they arrive a moment later */
}

/* a tier change rebuilds the polish only; the room itself is untouched */
function sceneRetier(){
  if(!garageRoot) return;
  for(var i=0;i<garageRoot.children.length;i++){
    var G=garageRoot.children[i];
    if(G.userData && G.userData.sceneArgs && G.userData.polishTier!==GFX) scenePolish(G);
  }
}
(function(){
  var sq=ENGINE_VIS.setQuality;
  ENGINE_VIS.setQuality=function(q){ var r=sq.apply(this, arguments);
    var go=function(){ try{ sceneRetier(); }catch(e){ if(typeof console!=="undefined") console.warn("scene polish", e); } };
    /* at boot the tier lands before the first frame: keep the polish off the boot-to-first-tap path */
    if(renderer && renderer.info.render.frame<3) setTimeout(go, 1500); else go();
    return r; };
})();
