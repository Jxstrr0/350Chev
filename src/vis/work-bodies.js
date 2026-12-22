/* ---------------------------------------------------------------------------
   WORKING VEHICLES (Full / Ultra): the pulling truck, the tractor and the three mud trucks with real bodies (models/car-truck, square,
   mudder and tractor.glb, made by tools/cars/; docs/CARS.md), moulded tyres and modelled running gear.
   pullVehicle (pull.js) and bogTruck (bog-trucks.js) ask wk_body() first. Until the files are in, and always on Lite, they draw their own
   plain shapes; whoever keeps a vehicle builds it again when SCB.n moves on.
   Everything goes into the caller's bin under the caller's material names, so a truck costs the same draw calls however much is on it.
   K, handed over by the caller: {bin, U, box, rbox, cyl, rod} (its own drawing helpers).
   -------------------------------------------------------------------------*/
var WK_KEY={ chrome:"bright", lens:"cover", head:"lens" };      /* names in a body file that mean something else in these scenes: lens is the lamp that lights up at night */
var WK_NOSHADOW={ glass:1, decal:1, pane:1, cover:1, seal:1, seam:1, grille:1, visor:1, cabin:1 };   /* glass, and what sits inside or flush: no shadow of its own (pullBinTo) */
/* the body, once everything a vehicle needs has landed (this is also what asks for the files) */
function wk_body(name){ if(GFX==="lite") return null; var F=sc_body(name), g=sc_gearReady(), w=sc_rimsReady(); return F&&g&&w?F:null; }
function wk_mats(mats){
  var M=sc_mats(); mats.bright=PULL.mats.bright||(PULL.mats.bright=new THREE.MeshStandardMaterial({color:sc(0xdfe3e7), roughness:0.18, metalness:0.82, envMapIntensity:1}));   /* it mirrors the scene's own sky and ground */ mats.cover=M.lens; mats.chrome=PULL.mats.pipe||(PULL.mats.pipe=bogtChrome()); mats.visor=M.visor; mats.cabin=M.cabin;
  ["pane","seal","grille","seam","amber"].forEach(function(k){ if(!mats[k]) mats[k]=M[k]; });
}
/* the body into the bin, both sides, dx along and lift up. cut: how much wider its wheel openings are cut (they stay with the body) */
function wk_dress(bin, F, dx, lift, cut){
  var G=cut?sc_bodyFit(F, {cut:cut}):Object.assign({decals:F.decals}, F.parts), m=sc_M(dx, lift, 0), r=m.clone().multiply(_scMir), k;
  function add(key, g){ bin[key]=bin[key]||[]; bin[key].push({g:g, m:m}, {g:g, m:r, mir:true}); }
  for(k in G) if(k!=="decals") add(WK_KEY[k]||k, G[k]);
  bin.add("decal", G.decals.door, m);
  var l=G.decals.door.clone(), u=l.attributes.uv; for(k=0;k<u.count;k++) u.setX(k, 1-u.getX(k)); (bin.decal).push({g:l, m:r, mir:true});   /* the left side's number reads forwards too */
}
/* the inside of the cab, seen through its glass: the paint's own triangles between x0 and x1 and above y0, back faces only */
function wk_liner(body, paint, x0, x1, y0){
  var m=body.children.filter(function(c){ return c.material===paint; })[0], P=m.geometry.attributes.position.array, I=m.geometry.index.array, ix=[], i, g=new THREE.BufferGeometry(), q;
  function inn(v){ return P[v*3]>x0 && P[v*3]<x1 && P[v*3+1]>y0; }
  for(i=0;i<I.length;i+=3) if(inn(I[i]) && inn(I[i+1]) && inn(I[i+2])) ix.push(I[i],I[i+1],I[i+2]);
  ["position","normal","uv","zone"].forEach(function(k){ if(m.geometry.attributes[k]) g.setAttribute(k, m.geometry.attributes[k]); }); g.setIndex(ix);
  q=new THREE.Mesh(g, sc_mats().liner); q.receiveShadow=true; body.add(q);
}
/* the hood logo's spot, laid just over the skin as the file measured it: x its middle, dx and lift as in wk_dress */
function wk_hood(F, x, dx, lift, w, up){
  function y(q){ var R=F.rows, i=1; q-=dx; while(i<R.length-1 && R[i][0]<q) i++; return lerp(R[i-1][3], R[i][3], (q-R[i-1][0])/(R[i][0]-R[i-1][0])); }
  var h=w*0.375, a=Math.atan2(y(x+h/2)-y(x-h/2), h); return {role:"hood", w:w, h:h, p:[x,(y(x+h/2)+y(x-h/2))/2+lift+(up||0.012),0], u:[0,0,-1], v:[-Math.cos(a),-Math.sin(a),0]};
}
function wk_tube(bin, mat, pts, r, seg, sides){
  var c=new THREE.CatmullRomCurve3(pts.map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); }), false, "catmullrom", 0.35);
  bin.add(mat, new THREE.TubeGeometry(c, seg||pts.length*4, r, sides||10, false));
}
/* a turbocharger facing forward, its shaft along x at (x, y, z). R: the compressor wheel's radius */
function wk_turbo(b, x, y, z, R){
  b.add("cast", sc_turn([[0,-0.06],[R*1.5,-0.055],[R*1.85,0],[R*1.5,0.055],[R*0.8,0.07]], 22), sc_M(x, y, z, 0,0,-PI/2)); b.add("alu", sc_turn([[R*0.8,0.05],[R*0.85,0.16],[R*1.05,0.20],[R*1.10,0.20],[R*1.02,0.17],[R*0.92,0.05]], 22), sc_M(x, y, z, 0,0,-PI/2));
  b.add("alu", sc_gear("wheel"), sc_M(x+0.19, y, z, 0,0,0, R,R,R)); b.add("cast", sc_turn([[0,0.05],[R*1.3,0.045],[R*1.55,0],[R*1.2,-0.05]].reverse(), 20), sc_M(x-0.12, y-0.02, z, 0,0,-PI/2));
}
/* an upright pipe with a rolled lip, dark inside */
function wk_stack(bin, mat, x, y0, y1, z, r){
  bin.add(mat, sc_turn([[r*0.86,y1-0.3],[r*0.88,y1-0.01],[r*0.96,y1+0.004],[r*1.09,y1],[r*1.10,y1-0.012],[r,y1-0.03],[r,y0]].reverse(), 20), sc_M(x,0,z));
  bin.add("well", new THREE.CircleGeometry(r*0.88, 12).rotateX(-PI/2), sc_M(x, y1-0.28, z));
}
function wk_driver(bin, x, y, z){ sc_gearAdd(bin, sc_M(x,y,z), "helm","helmet", "visor","visor", "hans","black", "chest","suit"); }
/* seat, dash and steering wheel. (x, y) is the driver's helmet; w the cabin's half width, floor the floor's height */
function wk_cabin(K, x, y, z, w, xd, floor, bench){
  var b=K.bin; K.box("cabin", (x+xd)/2-0.1, floor, 0, xd-x+0.75, 0.03, w*2);
  K.rbox("cabin", xd, y-0.42, 0, 0.26, 0.24, w*2-0.06, 0.06);
  (bench?[0]:[z,-z]).forEach(function(q){ var d=bench?w*2-0.12:0.5; K.rbox("cabin", x+0.02, y-0.70, q, 0.52, 0.16, d, 0.05); K.rbox("cabin", x-0.25, y-0.36, q, 0.13, 0.72, d, 0.05, 0,0,0.14); });
  b.add("black", new THREE.TorusGeometry(0.17, 0.014, 6, 22), sc_M(x+0.40, y-0.37, z, 0,PI/2,0.45)); K.rod("black", [x+0.40,y-0.37,z],[xd,y-0.50,z],0.02);
}
/* a rubber flare round a wheel opening: out of the body at z0, its lip at z1 */
function wk_flare(bin, x, y, R, z0, z1, yb, mat){
  var pr=[[R+0.085,z0],[R+0.080,lerp(z0,z1,0.45)],[R+0.055,lerp(z0,z1,0.85)],[R+0.020,z1],[R-0.012,z1-0.006],[R-0.014,z1-0.03],[R+0.004,z0]], n=30, m=pr.length;
  [1,-1].forEach(function(s){ var pos=[], ix=[], i, j, g=new THREE.BufferGeometry();
    for(i=0;i<=n;i++) for(j=0;j<m;j++){ var a0=Math.asin(clamp((yb-y)/pr[j][0],-1,1)), a=lerp(a0, PI-a0, i/n); pos.push(x+Math.cos(a)*pr[j][0], y+Math.sin(a)*pr[j][0], s*pr[j][1]); }
    for(i=0;i<n;i++) for(j=0;j<m-1;j++){ var a1=i*m+j, b1=a1+m; if(s>0) ix.push(a1,a1+1,b1, a1+1,b1+1,b1); else ix.push(a1,b1,a1+1, a1+1,b1,b1+1); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); g.setIndex(ix); g.computeVertexNormals(); bin.add(mat||"black", g); });
}
/* --- tyres --------------------------------------------------------------- */
/* the carcass from its middle out, over a round shoulder and down the wall: s metres along it -> [radius, across, normal out, normal across] */
function wk_wall(r0, hw, rs){ var flat=hw-rs, arc=rs*PI/2;
  return function(s){ if(s<=flat) return [r0,s,1,0]; if(s<flat+arc){ var a=(s-flat)/rs; return [r0-rs+rs*Math.cos(a), flat+rs*Math.sin(a), Math.cos(a), Math.sin(a)]; } return [r0-rs-(s-flat-arc), hw, 0, 1]; }; }
/* one moulded lug: a bar swept along the carcass with sloping sides. path: [s, angle, half width, height] from the middle to the wall; sd: which side of the tread */
function wk_lug(W, path, sd, out){
  var ring=path.map(function(p){ var w=W(Math.abs(p[0])), sg=p[0]<0?-sd:sd, c=Math.cos(p[1]), s=Math.sin(p[1]);
    return {p:new THREE.Vector3(c*w[0], sg*w[1], s*w[0]), n:new THREE.Vector3(c*w[2], sg*w[3], s*w[2]).normalize(), w:p[2], h:p[3]}; }), i, n=ring.length;
  ring.forEach(function(q, i){ var t=ring[Math.min(n-1,i+1)].p.clone().sub(ring[Math.max(0,i-1)].p).normalize(), b=new THREE.Vector3().crossVectors(q.n, t).normalize(); q.b=b;
    function at(u, v){ return q.p.clone().addScaledVector(b, u).addScaledVector(q.n, v); }
    q.c=[at(-q.w-0.010,-0.012), at(-q.w+0.003,q.h), at(q.w-0.003,q.h), at(q.w+0.010,-0.012)]; });
  function quad(a,b,c,d,na,nb){ [[a,na],[b,na],[c,nb],[a,na],[c,nb],[d,nb]].forEach(function(v){ out.p.push(v[0].x,v[0].y,v[0].z); out.n.push(v[1].x,v[1].y,v[1].z); }); }
  function nrm(a,b,c){ return b.clone().sub(a).cross(c.clone().sub(a)).normalize(); }
  for(i=0;i<n-1;i++){ var A=ring[i], B=ring[i+1], k;
    for(k=0;k<3;k++){ var top=k===1, a=A.c[k], b=A.c[k+1], c=B.c[k+1], d=B.c[k], q=nrm(a,b,c), fl=q.dot(k===0?A.b.clone().negate():k===2?A.b:A.n)<0; if(fl) q.negate();
      if(fl) quad(b,a,d,c, top?A.n:q, top?B.n:q); else quad(a,b,c,d, top?A.n:q, top?B.n:q); } }
  [ring[0],ring[n-1]].forEach(function(q, e){ var out2=(e?q.p.clone().sub(ring[n-2].p):q.p.clone().sub(ring[1].p)).normalize(), f=nrm(q.c[0],q.c[1],q.c[2]), fl=f.dot(out2)<0; if(fl) f.negate();
    if(fl) quad(q.c[3],q.c[2],q.c[1],q.c[0],f,f); else quad(q.c[0],q.c[1],q.c[2],q.c[3],f,f); });
}
/* a whole tread as one geometry. dir: which way the bars lean, so the middle of each bites first on both sides of the vehicle */
function wk_tread(kind, r0, r, hw, rs, dir){
  var W=wk_wall(r0, hw, rs), h=r-r0, out={p:[],n:[]}, flat=hw-rs, arc=rs*PI/2, i, s, n, a, L=function(p, th, sd){ wk_lug(W, p.map(function(q){ return [q[0], th-dir*q[1]/r, q[2], q[3]]; }), sd, out); };
  if(kind==="ag"){ n=22; a=TAU/n;                                                  /* field bars: long, 45 degrees, curling over the shoulder */
    for(i=0;i<n;i++) for(s=-1;s<=1;s+=2) L([[-0.035,-0.03,0.030,h],[flat*0.35,flat*0.33,0.030,h],[flat*0.72,flat*0.62,0.034,h],[flat,flat*0.80,0.040,h],[flat+arc*0.6,flat*0.86,0.044,h*0.9],[flat+arc*1.1,flat*0.88,0.046,h*0.35]], (i+(s>0?0:0.5))*a, s); }
  else if(kind==="cut"){ n=26; a=TAU/n;                                            /* a pulling truck's cut tyre: square shouldered bars, sharp edges */
    for(i=0;i<n;i++) for(s=-1;s<=1;s+=2) L([[0.012,0,0.027,h],[flat*0.55,flat*0.22,0.030,h],[flat,flat*0.36,0.036,h],[flat+arc*0.7,flat*0.38,0.038,h*0.9],[flat+arc+0.05,flat*0.38,0.038,h*0.25]], (i+(s>0?0:0.5))*a, s); }
  else if(kind==="swamp"){ n=16; a=TAU/n; var k=r/0.56;                             /* a bog tyre: a long bar and a short one in turn, deep side lugs */
    for(i=0;i<n;i++) for(s=-1;s<=1;s+=2){ var t=(i+(s>0?0:0.5))*a, lg=i&1;
      L([[lg?-0.02:flat*0.34,0,0.040*k,h],[flat*0.6,0.03,0.046*k,h],[flat,0.05,0.052*k,h],[flat+arc*0.6,0.055,0.052*k,h],[flat+arc+0.02,0.055,0.050*k,h*0.8],[flat+arc+(lg?0.10:0.06),0.055,0.044*k,h*0.35]], t, s); } }
  else { n=30; a=TAU/n;                                                            /* a mud-terrain: shoulder blocks, two rows of staggered middle blocks, side biters every other one */
    for(i=0;i<n;i++) for(s=-1;s<=1;s+=2){ var t2=(i+(s>0?0:0.5))*a;
      L([[flat*0.62,0,0.027,h],[flat,0.006,0.030,h],[flat+arc*0.65,0.006,0.030,h*0.95],[flat+arc+(i&1?0.055:0.02),0.006,0.027,h*0.3]], t2, s);
      L([[flat*0.06,-0.018,0.017,h],[flat*0.30,0.012,0.021,h],[flat*0.50,-0.004,0.017,h]], t2+a*0.5, s); } }
  var g=new THREE.BufferGeometry(), c=out.p.length/3, uv=new Float32Array(c*2); for(i=0;i<c;i++){ uv[i*2]=0.5; uv[i*2+1]=0.95; }   /* plain rubber in a sidewall picture (bogtSideTex) */
  g.setAttribute("position", new THREE.Float32BufferAttribute(out.p,3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(out.n,3)); g.setAttribute("uv", new THREE.BufferAttribute(uv,2)); return g;
}
/* the tyre a pulling vehicle wears: a bulging carcass and its tread (rib: a tractor's front, plain rings round it) */
function wk_tyre(r, w, R, kind, dir){
  var key="wt"+[r,w,R].map(r3).join("_")+kind+(kind==="rib"?0:dir); if(PULL.geo[key]) return PULL.geo[key];
  var hw=w/2, r0=r-(kind==="ag"?r*0.068:kind==="cut"?0.034:0), rs=Math.min(kind==="ag"?0.10:0.06,(r0-R)*0.32), h=[[R*1.02,hw*0.80],[R+0.02,hw*0.88],[lerp(R,r0,0.28),hw*0.97],[lerp(R,r0,0.5),hw]], i;
  for(i=0;i<=5;i++){ var a=i/5*PI/2; h.push([r0-rs+rs*Math.sin(a), hw-rs+rs*Math.cos(a)]); }
  if(kind==="rib") [0.62,0].forEach(function(f){ var c=(hw-rs)*f, q=0.016; h.push([r0,c+q+0.012],[r0-0.022,c+q]); if(f) h.push([r0-0.022,c-q],[r0,c-q-0.012]); });
  var p=h.concat(h.slice().reverse().map(function(q){ return [q[0],-q[1]]; })), parts=[{g:sc_turn(p.reverse(), kind==="ag"?64:52), m:new THREE.Matrix4()}];
  if(kind!=="rib") parts.push({g:wk_tread(kind, r0, r, hw, rs, dir), m:new THREE.Matrix4()});
  return (PULL.geo[key]=mergeGeos(parts));
}
function wk_wheel(r, w, R, kind, side, rimMat, style){
  var car=new THREE.Group(), spin=new THREE.Group(), cont=new THREE.Group(), rg=sc_rim2(R, w, style, style!=="bead"), M=sc_mats();
  spin.rotation.x=PI/2; cont.rotation.x=side<0?PI:0;
  [[wk_tyre(r,w,R,kind,side), PULL.mats.tyre, true],[rg.rim, rimMat, true],[rg.inner, M.barrel, false]].forEach(function(q){ var m=new THREE.Mesh(q[0], q[1]); m.castShadow=q[2]; m.receiveShadow=true; cont.add(m); });
  spin.add(cont); car.add(spin); car.userData={spin:spin, r:r, w:w}; return car;
}
/* a suitcase weight: a slab with a hand hole, hung on a bar. x its middle, t its thickness along z (or along x: turn) */
function wk_weight(bin, mat, x, y, z, turn, h, l){
  var g=PULL.geo.wkWeight; if(!g){ var s=new THREE.Shape(), hole=new THREE.Path(); s.moveTo(-0.5,-0.42); s.quadraticCurveTo(-0.5,-0.5,-0.42,-0.5); s.lineTo(0.36,-0.5); s.quadraticCurveTo(0.5,-0.5,0.5,-0.34); s.lineTo(0.5,0.30); s.quadraticCurveTo(0.5,0.5,0.32,0.5); s.lineTo(-0.42,0.5); s.quadraticCurveTo(-0.5,0.5,-0.5,0.42); s.closePath();
    hole.moveTo(0.06,0.30); hole.lineTo(0.36,0.30); hole.lineTo(0.36,0.16); hole.lineTo(0.06,0.16); hole.closePath(); s.holes.push(hole);
    g=PULL.geo.wkWeight=new THREE.ExtrudeGeometry(s, {depth:0.7, bevelEnabled:true, bevelThickness:0.15, bevelSize:0.03, bevelSegments:1, curveSegments:4}); g.translate(0,0,-0.35); }
  bin.add(mat, g, sc_M(x,y,z, 0,turn?PI/2:0,0, l,h,0.078));
}
/* --- the pulling truck: the crew-cab diesel on 43 inch cut tyres ---------- */
function wk_pullTruck(K, F){
  var b=K.bin, U=K.U, rr=0.55, wb=3.80, Y=0.40, i, s;
  wk_dress(b, F, 1.95, Y, 0.05);
  [0,wb].forEach(function(ax){ wk_flare(b, ax, 0.40+Y, 0.525, 0.90, 1.135, 0.50+Y+0.02); });
  wk_cabin(K, 2.02, 2.08, -0.42, 0.82, 2.72, 1.02, false); wk_driver(b, 2.02, 2.08, -0.42);
  /* roof lamp bar and the five amber markers over the screen */
  K.rbox("black", 2.20, Y+1.975, 0, 0.10, 0.075, 1.34, 0.02); for(s=-1;s<=1;s+=2) K.box("black", 2.18, Y+1.93, s*0.52, 0.05, 0.06, 0.03); for(i=0;i<8;i++) K.rbox("lens", 2.252, Y+1.975, -0.56+i*0.16, 0.012, 0.05, 0.135, 0.004);
  for(i=0;i<5;i++) K.rbox("amber", 2.40, Y+1.895, -0.5+i*0.25, 0.07, 0.03, 0.05, 0.01, 0,0,-0.25);
  /* weights on the nose */
  for(s=-1;s<=1;s+=2) K.rbox("black", 4.98, 0.80, s*0.34, 0.62, 0.11, 0.07, 0.01);
  K.rbox("black", 5.10, 0.93, 0, 0.10, 0.14, 1.36, 0.02); for(i=0;i<13;i++) wk_weight(b, i%4===2?"orange":"black", 5.27, 0.84, -0.6+i*0.1, false, 0.46, 0.40);
  /* frame, leaf packs, axles, blocks, shocks and driveshafts */
  for(s=-1;s<=1;s+=2){ K.rbox("black", 1.75, 0.92, s*0.50, 6.1, 0.19, 0.08, 0.012);
    [0,wb].forEach(function(ax){ for(i=0;i<3;i++) K.rbox("satin", ax, 0.79-i*0.022, s*0.50, 1.36-i*0.36, 0.018, 0.08, 0.004); K.rbox("cast", ax, 0.68, s*0.50, 0.17, 0.13, 0.11, 0.01);
      K.rod("orange", [ax+0.20,rr+0.02,s*0.62],[ax+0.10,1.0,s*0.60],0.034); K.rod("chrome", [ax+0.22,rr-0.06,s*0.62],[ax+0.17,rr+0.16,s*0.615],0.016);
      if(ax) K.rod("satin", [ax-0.1,rr-0.08,s*0.42],[ax-1.25,0.84,s*0.42],0.032); else K.rod("satin", [ax+0.12,rr+0.02,s*0.42],[ax+1.3,0.84,s*0.42],0.036); }); }
  [[0,0.12],[wb,-0.15]].forEach(function(q){ b.add("cast", sc_turn([[0.062,-0.74],[0.075,-0.34],[0.10,-0.24],[0.18,-0.13],[0.195,0],[0.18,0.13],[0.10,0.24],[0.075,0.34],[0.062,0.74]], 20), sc_M(q[0], rr, 0, PI/2,0,0)); b.add("cast", sc_turn([[0,0.14],[0.10,0.13],[0.15,0.08],[0.17,0]].reverse(), 18), sc_M(q[0]+(q[0]?0.10:-0.10), rr, 0, 0,0,q[0]?-PI/2:PI/2)); });
  K.rod("satin", [0.2,rr+0.03,0.1],[2.05,0.80,0.08],0.048); K.rod("satin", [wb-0.2,rr+0.03,-0.1],[2.5,0.78,-0.05],0.036); K.rbox("cast", 2.28, 0.82, 0.03, 0.55, 0.30, 0.36, 0.05); K.rod("satin", [wb+0.2,rr+0.02,-0.62],[wb+0.2,rr+0.02,0.62],0.022);
  /* step bars */
  for(s=-1;s<=1;s+=2){ wk_tube(b, "black", [[0.86,0.94,s*0.86],[0.96,0.86,s*1.05],[1.1,0.85,s*1.07],[2.95,0.85,s*1.07],[3.08,0.86,s*1.05],[3.16,0.94,s*0.86]], 0.034, 26); }
  /* two stacks up through the bed on a rack, a fuel cell and more weights behind them */
  for(s=-1;s<=1;s+=2){ wk_stack(b, "chrome", 0.60, Y+0.78, 3.20, s*0.66, 0.068); K.cyl("satin", 0.60, Y+0.82, s*0.66, 0.09, 0.05);
    K.rod("black", [0.70,Y+0.74,s*0.76],[0.70,Y+1.86,s*0.70],0.03); K.rod("black", [0.60,Y+1.62,s*0.66],[0.70,Y+1.62,s*0.71],0.018); K.cyl("satin", 0.60, Y+1.62, s*0.66, 0.076, 0.035);
    U.tips.push(new THREE.Vector3(0.60,3.26,s*0.66)); U.dirs.push(new THREE.Vector3(-0.15,1,0).normalize()); }
  K.rod("black", [0.70,Y+1.86,-0.70],[0.70,Y+1.86,0.70],0.03); K.rod("black", [0.70,Y+1.42,-0.725],[0.70,Y+1.42,0.725],0.024); for(i=0;i<5;i++) K.rod("black", [0.70,Y+1.42,-0.4+i*0.2],[0.70,Y+1.86,-0.4+i*0.2],0.012);
  K.rbox("alu", 0.10, Y+0.93, 0.36, 0.46, 0.32, 0.52, 0.03); K.cyl("black", 0.10, Y+1.10, 0.36, 0.055, 0.04); K.rbox("black", 0.10, Y+0.93, 0.36, 0.05, 0.335, 0.535, 0.01);
  for(i=0;i<6;i++) wk_weight(b, i%3===2?"orange":"black", 0.28-i*0.092, Y+1.0, -0.34, true, 0.42, 0.40);
  /* hitch: a plate off the frame, its braces and the clevis */
  K.rbox("black", -1.28, 0.80, 0, 0.09, 0.36, 0.40, 0.01); K.rbox("black", -1.48, 0.66, 0, 0.44, 0.10, 0.11, 0.01); b.add("satin", new THREE.TorusGeometry(0.055, 0.020, 8, 16), sc_M(-1.72, 0.66, 0, PI/2,0,0));
  for(s=-1;s<=1;s+=2) K.rod("black", [-1.32,0.66,s*0.05],[-0.22,0.86,s*0.46],0.032);
  U.hitch=new THREE.Vector3(-1.75,0.66,0); U.front=5.5; U.mid=1.8; U.top=2.6; U.maxPitch=0.085; U.bars=null;
  return {rr:rr, rf:rr, wr:0.42, wf:0.42, trR:0.93, trF:0.93, wb:wb, rimR:0.27, rimF:0.27, kR:"cut", kF:"cut", st:"bead", mat:"rimA", cab:[0.75,3.1,1.25],
    liv:[wk_hood(F, 3.75, 1.95, Y, 0.62),
      {role:"side", i:0, w:1.0, h:0.28, p:[-0.02,Y+1.05,1.0], u:[1,0,0], v:[0,1,0]}, {role:"side", i:0, w:1.0, h:0.28, p:[-0.02,Y+1.05,-1.0], u:[-1,0,0], v:[0,1,0]}]};
}
/* --- the tractor ---------------------------------------------------------- */
function wk_tractor(K, F){
  var b=K.bin, U=K.U, rr=0.98, rf=0.52, wb=2.85, i, s;
  wk_dress(b, F, 0, 0, 0);
  /* inside: floor, seat, wheel, driver */
  wk_cabin(K, -0.14, 2.42, 0, 0.60, 0.60, 1.56, false); wk_driver(b, -0.14, 2.42, 0);
  /* the castings that are its frame: transmission, axle trumpets, clutch housing, engine and pan */
  K.rbox("cast", 0.02, 1.02, 0, 0.98, 0.74, 0.58, 0.06); K.rbox("cast", 0.75, 0.98, 0, 0.62, 0.58, 0.50, 0.08); K.rbox("cast", 1.95, 0.86, 0, 2.0, 0.40, 0.46, 0.05);
  for(i=0;i<9;i++) K.rbox("cast", 1.06+i*0.22, 0.74, 0, 0.03, 0.22, 0.50, 0.006);
  for(i=0;i<4;i++) K.rbox("cast", -0.36+i*0.24, 1.02, 0, 0.035, 0.78, 0.62, 0.01);
  b.add("cast", sc_turn([[0.10,-0.92],[0.13,-0.80],[0.15,-0.55],[0.24,-0.34],[0.33,-0.27],[0.33,0.27],[0.24,0.34],[0.15,0.55],[0.13,0.80],[0.10,0.92]], 24), sc_M(0, rr, 0, PI/2,0,0));
  for(s=-1;s<=1;s+=2) for(i=0;i<10;i++){ var a=i*TAU/10; b.add("satin", sc_nut(), sc_M(Math.cos(a)*0.295, rr+Math.sin(a)*0.295, s*0.275, PI/2,0,0, 1.7,0.9,1.7)); }
  /* front bolster, axle beam, kingpins, tie rod and steering rams */
  K.rbox("cast", wb+0.05, 0.86, 0, 0.62, 0.34, 0.40, 0.05); K.rbox("cast", wb, 0.62, 0, 0.17, 0.15, 1.16, 0.03); K.cyl("cast", wb, 0.72, 0, 0.07, 0.34, 0,0,PI/2);
  for(s=-1;s<=1;s+=2){ K.cyl("cast", wb, rf+0.02, s*0.60, 0.065, 0.34); K.cyl("cast", wb, rf, s*0.68, 0.075, 0.16, PI/2,0,0); K.rbox("cast", wb-0.13, 0.50, s*0.58, 0.26, 0.045, 0.07, 0.01); K.rod("satin", [wb-0.10,0.70,s*0.10],[wb-0.10,0.66,s*0.32],0.034); K.rod("bright", [wb-0.10,0.66,s*0.30],[wb-0.17,0.53,s*0.56],0.016); }
  K.rod("satin", [wb-0.24,0.50,-0.58],[wb-0.24,0.50,0.58],0.022);
  /* the weight rack and two rows of suitcase weights */
  for(s=-1;s<=1;s+=2) K.rbox("black", 3.98, 0.80, s*0.27, 1.25, 0.13, 0.06, 0.01);
  K.rbox("black", 3.42, 0.86, 0, 0.10, 0.24, 0.72, 0.02); K.rbox("black", 4.04, 0.98, 0, 0.07, 0.07, 0.94, 0.01); K.rbox("black", 4.60, 0.98, 0, 0.07, 0.07, 0.94, 0.01);
  for(i=0;i<9;i++){ wk_weight(b, i%4===0?"paint":"black", 3.86, 0.80, -0.40+i*0.1, false, 0.50, 0.42); wk_weight(b, i%4===0?"paint":"black", 4.44, 0.80, -0.40+i*0.1, false, 0.50, 0.42); }
  /* chrome stack with its rain cap, air cleaner bowl */
  wk_stack(b, "chrome", 1.35, 1.80, 3.80, 0, 0.095); b.add("satin", sc_turn([[0.17,0],[0.16,0.03],[0.115,0.045],[0.10,0.10]], 20), sc_M(1.35,1.90,0));
  for(i=0;i<2;i++) K.cyl("satin", 1.35, 2.25+i*0.9, 0, 0.103, 0.03);
  U.tips.push(new THREE.Vector3(1.35,3.84,0)); U.dirs.push(new THREE.Vector3(-0.1,1,0).normalize());
  var flap=new THREE.Mesh(new THREE.CylinderGeometry(0.115,0.115,0.012,20).translate(0.115,0,0), sc_mats().chrome); flap.position.set(1.235,3.82,0); flap.castShadow=true; U.flap=flap;
  b.add("bright", sc_turn([[0.058,0],[0.058,0.20],[0.10,0.235],[0.115,0.27],[0.115,0.36],[0.10,0.40],[0,0.42]], 20), sc_M(2.30,1.88,0.16)); K.cyl("black", 2.30, 2.20, 0.16, 0.118, 0.03);
  /* drawbar, lift arms, wheelie bars */
  K.rbox("black", -0.70, 0.52, 0, 0.62, 0.075, 0.16, 0.01); b.add("satin", new THREE.TorusGeometry(0.055, 0.020, 8, 16), sc_M(-1.02, 0.52, 0, PI/2,0,0)); K.rbox("black", -0.50, 0.66, 0, 0.12, 0.28, 0.30, 0.02);
  for(s=-1;s<=1;s+=2){ K.rbox("cast", -0.52, 1.30, s*0.22, 0.34, 0.07, 0.05, 0.012, 0,0,0.35); K.rod("satin", [-0.66,1.24,s*0.24],[-0.78,0.82,s*0.34],0.02); K.rbox("cast", -0.66, 0.78, s*0.34, 0.66, 0.07, 0.035, 0.01, 0,0,0.10);
    wk_tube(b, "black", [[-0.40,0.84,s*0.46],[-0.8,0.68,s*0.46],[-1.45,0.32,s*0.46],[-1.72,0.17,s*0.46]], 0.036, 12); K.rod("black", [-0.40,0.58,s*0.46],[-1.45,0.31,s*0.46],0.028); K.rod("black", [-0.92,0.60,s*0.46],[-0.92,0.45,s*0.46],0.02);
    b.add("black", sc_turn([[0.05,-0.04],[0.10,-0.045],[0.12,-0.03],[0.12,0.03],[0.10,0.045],[0.05,0.04]], 18), sc_M(-1.72, 0.17, s*0.51, PI/2,0,0)); }
  K.rod("black", [-1.2,0.45,-0.46],[-1.2,0.45,0.46],0.024);
  /* on the cab: work lamps under the roof, beacon, mirrors, lamps on the fenders, steps and a rail up to the door */
  for(i=0;i<4;i++) K.rbox("lens", 0.925, 2.985, (i<2?-1:1)*(i&1?0.58:0.36), 0.03, 0.075, 0.17, 0.01);
  b.add("amber", sc_turn([[0.066,0],[0.064,0.09],[0.05,0.125],[0,0.135]], 16), sc_M(-0.52,3.125,0.55)); K.cyl("black", -0.52, 3.115, 0.55, 0.08, 0.04);
  for(s=-1;s<=1;s+=2){ K.rbox("lens", -0.765, 2.985, s*0.52, 0.03, 0.075, 0.17, 0.01);
    wk_tube(b, "black", [[0.74,2.62,s*0.66],[0.84,2.62,s*0.92],[0.84,2.50,s*1.02],[0.84,2.24,s*1.02]], 0.013, 12, 6); K.rbox("black", 0.85, 2.36, s*1.02, 0.035, 0.30, 0.17, 0.014); K.rbox("glass", 0.829, 2.36, s*1.02, 0.006, 0.27, 0.145, 0.002);
    K.rbox("amber", 0.52, 2.035, s*1.50, 0.10, 0.06, 0.10, 0.015, 0,0,-0.46); K.rbox("tail", -0.62, 1.985, s*1.50, 0.06, 0.09, 0.13, 0.015, 0,0,0.6); }
  wk_tube(b, "bright", [[0.84,1.66,0.76],[0.88,1.72,0.80],[0.88,2.4,0.80],[0.82,2.46,0.74]], 0.014, 12, 6);
  for(i=0;i<3;i++) K.rbox("black", 1.02, 0.66+i*0.30, 0.66, 0.30, 0.025, 0.26, 0.006); for(s=-1;s<=1;s+=2) K.rod("black", [1.02+s*0.155,0.64,0.77],[1.02+s*0.155,1.36,0.72],0.012);
  b.add("black", new THREE.CylinderGeometry(0.15,0.15,0.86,20), sc_M(1.72,0.88,0.44, 0,0,PI/2)); K.cyl("bright", 1.95, 1.03, 0.44, 0.04, 0.035); for(s=-1;s<=1;s+=2) K.cyl("satin", 1.72+s*0.28, 0.88, 0.44, 0.154, 0.035, 0,0,PI/2);
  U.hitch=new THREE.Vector3(-1.02,0.52,0); U.front=4.68; U.mid=1.4; U.top=3.9; U.maxPitch=0.105; U.bars=new THREE.Vector3(-1.72,0.05,0);
  return {rr:rr, rf:rf, wr:0.72, wf:0.30, trR:1.18, trF:0.86, wb:wb, rimR:0.50, rimF:0.26, kR:"ag", kF:"rib", st:"steel", mat:"rimW", cab:[-0.7,0.9,1.4],
    liv:[wk_hood(F, 2.66, 0, 0, 0.62)]};
}
/* --- the mud trucks -------------------------------------------------------- */
/* o: {cls, r, tw, trR, wb, asp, diesel, rockwell(ax, frame y, front, side)} -> {cab: where its inside shows (wk_liner), liv, front, back, top} */
function wk_bogTruck(K, F, o){
  var b=K.bin, U=K.U, r=o.r, wb=o.wb, i, s, asp=o.asp;
  function tip(x,y,z,dx,dy,dz){ U.tips.push(new THREE.Vector3(x,y,z)); U.dirs.push(new THREE.Vector3(dx,dy,dz).normalize()); }
  function lamp(x,y,z,R,dir){ b.add("black", sc_turn([[0,-0.075],[R*0.6,-0.07],[R*0.95,-0.02],[R*1.06,0.008],[R*1.0,0.014],[R*0.94,0.004]], 18), sc_M(x,y,z, 0,0,-PI/2*dir)); b.add("lens", sc_turn([[R*0.95,0.002],[R*0.5,0.014],[0,0.018]], 18), sc_M(x,y,z, 0,0,-PI/2*dir)); }
  /* what the engine shows above the hood: (x, y) the hood there */
  function engine(x, y, k){
    if(asp==="B") sc_blowerKit(b, x, y-0.11, k, "bug", o.cls==="super"?"paint":"bright");
    else if(asp==="T"||asp==="C"){ wk_turbo(b, x, y+0.20, 0.14, 0.10*k/0.8);
      wk_tube(b, "alu", [[x,y+0.03,0.14],[x,y+0.05,-0.04],[x-0.02,y+0.10,-0.18],[x-0.10,y-0.10,-0.24]], 0.045, 14); K.rbox("black", x-0.02, y+0.005, 0, 0.62, 0.02, 0.56, 0.008); }
    else if(o.cls==="super" && !o.diesel){ for(i=0;i<8;i++) b.add("alu", sc_turn([[0.030,0],[0.030,0.12],[0.040,0.17],[0.052,0.185],[0.054,0.178],[0.042,0.15],[0.036,0.08]], 14), sc_M(x-0.24+(i>>1)*0.16, y-0.02, (i&1?1:-1)*0.10, (i&1?1:-1)*0.18,0,0)); K.rbox("black", x, y-0.03, 0, 0.64, 0.05, 0.36, 0.01); }
    else sc_gearAdd(b, sc_M(x,y-0.01,0), "cowl","paint");
  }
  if(o.cls!=="super"){
    var mod=o.cls==="modified", Y=mod?0.46:0.12, fy=mod?1.0:0.62;
    wk_dress(b, F, 0, Y, mod?0.10:0.001);
    wk_cabin(K, 1.56, Y+1.50, -0.40, 0.78, 2.30, Y+0.60, true); wk_driver(b, 1.56, Y+1.50, -0.40);
    /* a roll bar in the bed with four driving lamps, a whip aerial, the spare's worth of junk left at home */
    for(s=-1;s<=1;s+=2){ wk_tube(b, "black", [[0.78,Y+0.74,s*0.72],[0.78,Y+1.60,s*0.70],[0.78,Y+1.84,s*0.62],[0.78,Y+1.90,s*0.48],[0.78,Y+1.90,0]], 0.032, 20); K.rod("black", [0.78,Y+1.72,s*0.68],[-0.20,Y+0.76,s*0.74],0.028); }
    for(i=0;i<4;i++) lamp(0.83, Y+2.01, -0.45+i*0.30, 0.082, 1);
    K.rod("black", [2.52,Y+1.17,0.90],[2.40,Y+2.25,0.93],0.004);
    /* winch plate and drum, fairlead, tow hooks */
    K.rbox("black", 3.90, Y+0.70, 0, 0.20, 0.03, 0.80, 0.008); K.cyl("satin", 3.90, Y+0.775, 0, 0.055, 0.30, PI/2,0,0); for(s=-1;s<=1;s+=2){ K.rbox("black", 3.90, Y+0.775, s*0.22, 0.13, 0.13, 0.14, 0.03); 
      [3.90,-1.13].forEach(function(x){ K.rbox("black", x, Y+0.55, s*0.50, 0.12, 0.07, 0.03, 0.006); b.add("orange", new THREE.TorusGeometry(0.032, 0.012, 6, 12, 4.2), sc_M(x+(x>0?0.05:-0.05), Y+0.51, s*0.50, 0,PI/2,0)); }); }
    /* frame, transfer case */
    for(s=-1;s<=1;s+=2) K.rbox("black", 1.38, fy+0.02, s*0.46, 4.8, 0.15, 0.07, 0.01);
    K.rbox("cast", 2.05, fy, 0, 0.42, 0.26, 0.34, 0.06);
    if(!mod){
      [0,wb].forEach(function(ax){ wk_flare(b, ax, 0.42+Y, 0.468, 0.91, 1.045, 0.52+Y+0.03);
        for(s=-1;s<=1;s+=2){ for(i=0;i<3;i++) K.rbox("satin", ax, r+0.115-i*0.018, s*0.46, 1.22-i*0.32, 0.015, 0.07, 0.003); K.rbox("cast", ax, r+0.03, s*0.46, 0.15, 0.12, 0.10, 0.01); K.rod("orange", [ax+0.15,r-0.03,s*0.57],[ax+0.08,0.74,s*0.55],0.03); K.rod("chrome", [ax+0.16,r-0.08,s*0.57],[ax+0.14,r+0.06,s*0.567],0.014); } });
      [[0,1],[wb,-1]].forEach(function(q){ b.add("cast", sc_turn([[0.045,-0.70],[0.055,-0.26],[0.12,-0.13],[0.135,0],[0.12,0.13],[0.055,0.26],[0.045,0.70]], 16), sc_M(q[0], r, q[0]?-0.16:0.04, PI/2,0,0)); });
      K.rod("satin", [0.12,r+0.02,0.04],[1.9,0.62,0.06],0.038); K.rod("satin", [wb-0.12,r+0.02,-0.16],[2.2,0.60,-0.12],0.032); K.rod("satin", [wb+0.16,r-0.02,-0.60],[wb+0.16,r-0.02,0.60],0.018);
      /* snorkel up the right-hand pillar, tailpipe, plates */
      wk_tube(b, "black", [[2.72,Y+0.98,0.99],[2.66,Y+1.12,1.03],[2.50,Y+1.22,1.03],[2.06,Y+1.70,0.90],[1.99,Y+1.84,0.88],[1.99,Y+1.93,0.88]], 0.042, 28, 12); K.rbox("black", 2.02, Y+1.99, 0.88, 0.19, 0.12, 0.13, 0.04); K.rbox("black", 2.74, Y+0.96, 0.992, 0.20, 0.11, 0.05, 0.02);
      wk_tube(b, "satin", [[2.1,0.56,0.34],[0.75,0.55,0.34],[0.35,0.70,0.40],[-0.30,0.70,0.52],[-0.60,0.58,0.60],[-1.16,0.56,0.62]], 0.03, 30, 8); wk_tube(b, "bright", [[-1.10,0.56,0.62],[-1.26,0.56,0.625]], 0.038, 2, 12); K.box("well", -1.262, 0.56, 0.625, 0.004, 0.05, 0.05);
      tip(-1.28,0.56,0.62,-1,0.15,0);
      K.rbox("plate", -1.165, Y+0.62, 0, 0.012, 0.13, 0.28, 0.004);
      if(asp!=="N") engine(3.06, Y+1.20, 0.72);
    } else {
      o.rockwell(0, fy, false, 1, 0.16); o.rockwell(wb, fy, true, -1, 0.30);
      K.rod("satin", [0.12,r+0.05,0.22],[1.95,0.98,0.1],0.045); K.rod("satin", [wb-0.12,r+0.05,-0.22],[2.2,0.96,-0.05],0.04);
      engine(3.06, Y+1.20, 0.80);
      if(o.diesel) for(s=-1;s<=1;s+=2){ wk_stack(b, "chrome", 0.58, Y+0.76, 3.50, s*0.60, 0.068); tip(0.58,3.56,s*0.60,-0.2,1,0); }
      else for(s=-1;s<=1;s+=2) for(i=0;i<4;i++){ var zx=2.80+i*0.19; K.cyl("black", zx-0.07, Y+1.185, s*0.67, 0.056, 0.02);
        wk_tube(b, "chrome", [[zx,Y+1.02,s*0.60],[zx-0.05,Y+1.18,s*0.66],[zx-0.16,Y+1.40,s*0.75],[zx-0.32,Y+1.62,s*0.80]], 0.031, 12, 10); if(i&1) tip(zx-0.33,Y+1.64,s*0.80,-0.45,1,s*0.2); }
    }
    return {cab:[0.95,2.55,Y+0.75], front:3.99, back:-1.26, top:mod?(o.diesel?3.56:2.56):2.24, liv:[wk_hood(F, 3.44, 0, Y, 0.52, 0.026),
      {role:"side", i:0, w:0.95, h:0.20, p:[-0.02,Y+0.99+0.07,0.992], u:[1,0,0], v:[0,1,0]}, {role:"side", i:0, w:0.95, h:0.20, p:[-0.02,Y+0.99+0.07,-0.992], u:[-1,0,0], v:[0,1,0]}]};
  }
  /* the buggy: a tube chassis, the engine set back under a fibreglass nose, a chopped cab, the radiator behind it */
  var yl=1.0, yu=1.38, xs=[-0.95,-0.32,0.34,1.58,2.72,3.62];
  wk_dress(b, F, 0, 0, 0);
  for(s=-1;s<=1;s+=2){
    wk_tube(b, "tube", [[-1.02,yl+0.10,s*0.36],[-0.93,yl,s*0.42],[-0.5,yl,s*0.42],[3.3,yl,s*0.42],[3.70,yl+0.05,s*0.38],[3.95,yl+0.20,s*0.30]], 0.034, 40, 10); wk_tube(b, "tube", [[-1.02,yu-0.10,s*0.42],[-0.92,yu,s*0.48],[0.34,yu,s*0.55],[1.58,yu-0.02,s*0.55],[3.3,yu-0.10,s*0.42],[3.95,yl+0.20,s*0.30]], 0.034, 40, 10);
    for(i=0;i<xs.length;i++){ var u=xs[i]>2?yu-0.02-(xs[i]-1.58)*0.05:yu, zu=xs[i]<0?0.50:xs[i]<1.6?0.55:0.55-(xs[i]-1.58)*0.075; K.rod("tube", [xs[i],yl,s*0.42],[xs[i],u,s*zu],0.026); if(i<xs.length-1) K.rod("tube", i&1?[xs[i],yl,s*0.42]:[xs[i],u,s*zu], i&1?[xs[i+1],yu-(xs[i+1]>2?0.07:0),s*0.50]:[xs[i+1],yl,s*0.42], 0.022); }
    /* cage inside the cab, its braces out the back */
    wk_tube(b, "tube", [[0.42,yu,s*0.55],[0.42,2.02,s*0.54],[0.45,2.20,s*0.47],[0.48,2.225,s*0.36],[0.48,2.225,0]], 0.030, 22, 10); wk_tube(b, "tube", [[1.50,yu,s*0.56],[1.44,1.80,s*0.56],[1.12,2.17,s*0.49],[1.0,2.225,s*0.46],[0.48,2.225,s*0.44]], 0.028, 22, 10);
    wk_tube(b, "tube", [[0.40,2.14,s*0.46],[0.18,2.02,s*0.46],[-0.55,1.62,s*0.46],[-0.92,yu,s*0.47]], 0.028, 18, 10); }
  for(i=0;i<xs.length;i++) K.rod("tube", [xs[i],yl,-0.42],[xs[i],yl,0.42],0.026);
  K.rod("tube", [-0.92,yu,-0.48],[-0.92,yu,0.48],0.03); K.rod("tube", [0.34,yl+0.02,-0.4],[0.42,2.0,0.5],0.02); K.rod("tube", [3.95,yl+0.20,-0.30],[3.95,yl+0.20,0.30],0.034); wk_tube(b, "tube", [[-1.02,yl+0.10,-0.36],[-1.10,yl+0.18,-0.62],[-1.10,yl+0.18,0.62],[-1.02,yl+0.10,0.36]], 0.032, 24, 10);
  [0.28, wb-0.28].forEach(function(x){ K.rod("tube", [x,yu+0.03,-0.54],[x,yu+0.03,0.54],0.028); });      /* what the coilovers hang from */
  /* one seat, wheel, dash, driver low behind the screen */
  K.rbox("cabin", 0.72, 1.46, 0, 0.42, 0.12, 0.46, 0.05); K.rbox("cabin", 0.52, 1.74, 0, 0.10, 0.60, 0.46, 0.05, 0,0,0.16); K.rbox("black", 1.40, 1.70, 0, 0.12, 0.16, 1.06, 0.04); K.box("black", 0.95, 1.345, 0, 1.1, 0.02, 1.0);
  b.add("black", new THREE.TorusGeometry(0.15, 0.013, 6, 20), sc_M(1.12, 1.76, 0, 0,PI/2,0.35)); K.rod("black", [1.12,1.76,0],[1.4,1.68,0],0.018); wk_driver(b, 0.74, 2.035, 0);
  /* the engine: block, heads and covers, headers sweeping up and out past the cab */
  K.rbox("cast", 2.16, 1.24, 0, 0.74, 0.34, 0.36, 0.04); K.rbox("black", 2.16, 1.06, 0, 0.66, 0.12, 0.26, 0.04);
  for(s=-1;s<=1;s+=2){ K.rbox("cast", 2.16, 1.44, s*0.21, 0.74, 0.15, 0.17, 0.02, s*0.75,0,0); K.rbox("alu", 2.16, 1.53, s*0.285, 0.72, 0.07, 0.13, 0.025, s*0.75,0,0);
    for(i=0;i<4;i++){ var hx=1.92+i*0.165; wk_tube(b, "chrome", [[hx,1.40,s*0.30],[hx,1.37,s*0.42],[hx-0.02,1.36,s*0.62],[hx-0.09,1.50,s*0.73],[hx-0.22,1.78,s*0.76],[hx-0.36,2.06,s*0.78]], 0.028, 20, 10); if(!o.diesel && !(i&1)) tip(hx-0.37,2.08,s*0.78,-0.45,1,s*0.1); } }
  K.cyl("satin", 2.58, 1.20, 0, 0.10, 0.05, 0,0,PI/2); K.cyl("satin", 2.58, 1.44, 0, 0.07, 0.05, 0,0,PI/2);
  engine(2.16, 1.75, 0.80);
  if(o.diesel){ wk_stack(b, "chrome", 1.80, 1.70, 3.20, 0.36, 0.068); tip(1.80,3.26,0.36,-0.15,1,0); }
  /* behind the cab: radiator in its shroud with a fan, fuel cell, battery, shocks to match */
  K.rbox("alu", -0.62, 1.78, 0, 0.09, 0.60, 0.88, 0.02, 0,0,0.42); K.rbox("black", -0.655, 1.795, 0, 0.05, 0.64, 0.92, 0.02, 0,0,0.42); K.box("grille", -0.576, 1.76, 0, 0.012, 0.52, 0.80, 0,0,0.42);
  b.add("black", sc_turn([[0.25,-0.03],[0.27,-0.03],[0.27,0.03],[0.25,0.03]], 26), sc_M(-0.535, 1.742, 0, 0,0,PI/2-0.42+PI)); for(i=0;i<8;i++) b.add("satin", sc_rbox(0.10,0.012,0.23,0.004), sc_M(-0.535, 1.742, 0, 0,0,0.42).multiply(sc_M(0,Math.sin(i*TAU/8)*0.13,Math.cos(i*TAU/8)*0.13, -i*TAU/8,0,0)).multiply(sc_M(0,0,0, 0,0,0.6, 0.6,1,1)));
  K.rbox("alu", -0.30, 1.20, 0, 0.44, 0.28, 0.62, 0.03); for(s=-1;s<=1;s+=2) K.rbox("black", -0.30, 1.20, s*0.18, 0.455, 0.295, 0.035, 0.006); K.rbox("black", 0.16, 1.12, -0.24, 0.26, 0.20, 0.18, 0.015);
  o.rockwell(0, yl, false, 1); o.rockwell(wb, yl, true, -1);
  K.rod("satin", [0.12,r+0.05,0.22],[1.6,1.08,0.05],0.045); K.rod("satin", [wb-0.12,r+0.05,-0.22],[2.0,1.02,-0.05],0.04); K.rbox("cast", 1.62, 1.12, 0, 0.44, 0.26, 0.32, 0.06);
  return {cab:[0.2,1.75,1.25], front:4.03, back:-1.14, top:o.diesel?3.26:2.34, liv:[wk_hood(F, 3.22, 0, 0, 0.46)]};
}
/* a scene (PULL, BOG) keeps the vehicles it has built: let the oldest go once there are a few, or every file that lands would leave one behind */
function wk_prune(S){
  var ks=Object.keys(S.veh); if(ks.length<4) return;
  var V=S.veh[ks[0]]; delete S.veh[ks[0]]; S.scene.remove(V); V.traverse(function(o){ if(o.isMesh && o.geometry && o.parent===V.userData.body) o.geometry.dispose(); });
}
