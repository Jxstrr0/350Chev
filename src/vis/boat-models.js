/* ===========================================================================
   THE RACE BOATS (boat drags, vis/boat.js): four hulls lofted from a few rows of numbers, their engines, seats and driver.
   Units metres, +x the bow, y = 0 the keel at the transom (at rest the water stands at about 0.26: keep a cockpit floor above that, or the river shows inside), z = 0 the middle.
     outboard  a low vee-bottom with two seats, a wrapped screen and a big outboard on the transom
     jet       a deep-sided flat-deck boat: open blown V8 behind a bench seat, a jet nozzle out of the transom
     pro       a flat-bottom drag boat: engine bay open behind an enclosed capsule
     tfh       a top fuel hydro: a narrow hull between two sponsons, the capsule on the nose, the engine and the wing behind it
   Small parts come from the drag cars' kit (sc_* in vis/strip-cars.js; the driver, blower and hat in vis/car-gear.js on Full / Ultra, plain
   shapes until that file lands and on Lite). One mesh a material. boatGet (vis/boat.js) builds a boat again when a file has landed (SCB.n).
   ==========================================================================*/
/* len, beam: the length and width the spray and the wake use. prop: where the water leaves the drive. seat: the driver's head */
var BOAT_LOOK={
  outboard:{len:6.0, beam:2.3, prop:[-0.95,-0.16], blades:4,
    rows:[[0,.06,.86,.20,1.02,.62,.05],[1.5,.03,.91,.21,1.12,.65,.06],[3.2,.02,.90,.27,1.13,.69,.09],[4.5,.09,.70,.41,.95,.74,.11],[5.4,.28,.40,.57,.60,.79,.09],[5.85,.55,.14,.71,.25,.82,.04],[6.0,.82,.01,.83,.02,.84,0]],
    hole:{x0:1.0, x1:3.45, w:.80, floor:.30}, seat:[1.62,1.20,.40]},
  jet:{len:6.6, beam:2.4, prop:[-0.35,0.30], blades:0,
    rows:[[0,.10,.98,.16,1.12,.80,.03],[2,.05,1.0,.18,1.20,.82,.04],[4,.07,.92,.31,1.15,.86,.08],[5.4,.28,.60,.53,.84,.90,.08],[6.25,.62,.22,.77,.38,.92,.04],[6.6,.89,.02,.90,.03,.91,0]],
    hole:{x0:.30, x1:4.05, w:.92, floor:.30}, seat:[2.30,1.36,.44], eng:[1.12,.60]},
  pro:{len:6.8, beam:2.4, prop:[-0.62,-0.08], blades:3,
    rows:[[0,.05,1.04,.14,1.16,.64,.03],[2.2,.03,1.06,.15,1.20,.66,.05],[4.2,.06,.92,.27,1.10,.70,.12],[5.6,.24,.56,.46,.74,.74,.12],[6.45,.52,.20,.63,.32,.77,.06],[6.8,.74,.02,.75,.03,.77,0]],
    hole:{x0:.35, x1:2.75, w:.72, floor:.30}, seat:[3.62,1.08,0], eng:[1.45,.52]},
  tfh:{len:8.4, beam:3.8, prop:[-0.75,-0.02], blades:3,
    rows:[[0,.10,.62,.14,.74,.56,.03],[2.2,.10,.66,.14,.78,.58,.05],[4.4,.12,.62,.20,.74,.64,.10],[6.0,.20,.44,.32,.54,.64,.12],[7.2,.34,.20,.44,.27,.60,.07],[7.7,.52,.02,.54,.03,.56,0]],
    hole:{x0:.90, x1:3.55, w:.46, floor:.30}, seat:[5.05,1.10,0], eng:[2.30,.55],
    spon:[[3.5,.30,.22,.36,.30,.60,.02],[4.6,.06,.34,.12,.40,.64,.03],[6.6,.02,.34,.10,.40,.66,.05],[7.7,.12,.24,.26,.30,.62,.05],[8.4,.50,.02,.52,.03,.55,0]]}
};
/* one row of a hull at x, between the rows of its table: keel height, chine (z, y), sheer (z, y), how much the deck is crowned */
function boatRow(R, x){
  var i=0, n=R.length, o=[], k; while(i<n-2 && x>R[i+1][0]) i++;
  var a=R[i], b=R[i+1], p=R[i-1]||a, q=R[i+2]||b, h=b[0]-a[0], t=clamp((x-a[0])/h,0,1), t2=t*t, t3=t2*t;
  for(k=1;k<7;k++){ var ma=(b[k]-p[k])/((b[0]-p[0])||1)*h, mb=(q[k]-a[k])/((q[0]-a[0])||1)*h; o.push((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*ma+(3*t2-2*t3)*b[k]+(t3-t2)*mb); }
  return o;
}
/* a skin over the stations xs, m strips across: f(x, j/m) gives [y, z]. Faces out for rows that run keel, side, deck, middle on the +z half */
function boatSkin(xs, m, f){
  var pos=[], uv=[], idx=[], n=m+1, i, j; for(i=0;i<xs.length;i++) for(j=0;j<n;j++){ var p=f(xs[i], j/m); pos.push(xs[i],p[0],p[1]); uv.push(xs[i],j/m); }
  for(i=0;i<xs.length-1;i++) for(j=0;j<m;j++){ var a=i*n+j, b=a+n; idx.push(a,b,b+1, a,b+1,a+1); }
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a hull with its deck: a pale bottom, the side in two colours with a line between, the deck's middle in the second colour, and (H) an open
   cockpit with padded edges. at: its place (a sponson stands off to one side) */
function boatHull(B, R, H, at, plain){
  var L=R[0][0], E=R[R.length-1][0], len=E-L, lite=SC.lite, n=lite?14:34, xs=[], i, V=function(x,y,z){ return new THREE.Vector3(x,y,z); }, mir=new THREE.Matrix4().makeScale(1,1,-1), me=at||new THREE.Matrix4();
  for(i=0;i<=n;i++) xs.push(L+len*(1-Math.pow(1-i/n,1.25)));
  if(H) for(i=0;i<=(lite?3:7);i++){ var e=0.5*(H.x1-H.x0)*(1-Math.cos(0.5*PI*i/(lite?3:7)))*0.35; xs.push(H.x0+e, H.x1-e); }
  xs.sort(function(a,b){ return a-b; }); xs=xs.filter(function(x,k){ return !k||x-xs[k-1]>1e-4; });
  function open(x){ if(!H||x<=H.x0||x>=H.x1) return 0; var u=Math.abs(2*(x-H.x0)/(H.x1-H.x0)-1); return Math.min(H.w, boatRow(R,x)[3]-0.14)*Math.pow(1-Math.pow(u,6),1/3); }
  function deckY(r, z){ var u=z/Math.max(r[3],1e-3); return r[4]+r[5]*(1-u*u); }
  function add(mat, m, f){ var g=boatSkin(xs,m,f); B.add(mat,g,me); (B[mat]).push({g:g, m:me.clone().multiply(mir), mir:true}); }
  add("under", 3, function(x,t){ var r=boatRow(R,x); return [lerp(r[0],r[2],Math.pow(t,1.15)), r[1]*t]; });
  /* a and b: which part of the side, 0 (chine) to 1 (sheer); s is where the stripe runs, climbing toward the bow */
  function side(a, b){ return function(x,t){ var r=boatRow(R,x), k=(x-L)/len, s=0.34+0.34*k*k, w=Math.min(1,r[3]*4); t=lerp(a(s),b(s),t); return [lerp(r[2],r[4],t), lerp(r[1]+0.025*w,r[3],t)+0.05*w*Math.sin(PI*t)]; }; }
  function lo(){ return 0; } function hi(){ return 1; } function st(s){ return s; } function st2(s){ return s+0.05; }
  if(plain) add("paint", 5, side(lo,hi)); else { add("acc", 3, side(lo,st)); add("line", 1, side(st,st2)); add("paint", 4, side(st2,hi)); }
  function deck(a, b){ return function(x,t){ var r=boatRow(R,x), c=open(x), k=(x-L)/len, s=0.24+0.2*k, z=lerp(r[3],c,lerp(a<0?s:a, b<0?s:b, t)); return [deckY(r,z), z]; }; }
  if(plain) add("paint", 4, deck(0,1)); else { add("paint", 2, deck(0,-1)); add("acc", 4, deck(-1,1)); }
  if(H){
    add("tub", 1, function(x,t){ var r=boatRow(R,x), c=open(x), y=deckY(r,c); return c?[lerp(y,H.floor,t), c-0.03*t]:[y,0]; });
    add("carpet", 1, function(x,t){ var r=boatRow(R,x), c=open(x); return c?[H.floor, (c-0.03)*(1-t)]:[deckY(r,0),0]; });
    var P=[], q=lite?7:16; for(i=0;i<=q;i++){ var x=lerp(H.x0+0.004,H.x1-0.004,0.5-0.5*Math.cos(PI*i/q)); P.push(V(x, deckY(boatRow(R,x),open(x))+0.012, open(x))); }
    for(i=q-1;i>0;i--) P.push(V(P[i].x,P[i].y,-P[i].z));
    B.add("pad", TUBE(P, 0.032, lite?24:72, lite?4:7, true), me); }
  /* the transom, and a rub rail round the sheer */
  var r0=boatRow(R,L), T=[[r0[0],0],[r0[2],r0[1]]], pos=[], S=[]; for(i=0;i<=4;i++) T.push([lerp(r0[2],r0[4],i/4), lerp(r0[1]+0.025,r0[3],i/4)+0.05*Math.sin(PI*i/4)]); T.push([r0[4]+r0[5],0]);
  for(i=0;i<T.length-1;i++) pos.push(L,r0[4],0, L,T[i][0],T[i][1], L,T[i+1][0],T[i+1][1], L,r0[4],0, L,T[i+1][0],-T[i+1][1], L,T[i][0],-T[i][1]);
  var tg=new THREE.BufferGeometry(); tg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); tg.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); tg.computeVertexNormals(); B.add("paint", tg, me);
  var ns=lite?8:18; for(i=0;i<=ns;i++){ var xx=L+len*Math.sqrt(i/ns)*0.999, rr=boatRow(R,xx); S.push(V(xx,rr[4],rr[3]+0.004)); } for(i=ns-1;i>=0;i--) S.push(V(S[i].x,S[i].y,-S[i].z));
  B.add("rail", TUBE(S, 0.016, lite?26:80, lite?3:6), me);
}
/* a cushion: a block with every edge rounded over (p: how square), w x h x d */
function boatPad(w, h, d, p, seg){
  var g=new THREE.SphereGeometry(1, SC.lite?8:(seg||18), SC.lite?6:(seg||18)*0.7|0), A=g.attributes.position, i; p=p||4;
  for(i=0;i<A.count;i++){ var x=A.getX(i), y=A.getY(i), z=A.getZ(i), k=Math.pow(Math.pow(Math.abs(x),p)+Math.pow(Math.abs(y),p)+Math.pow(Math.abs(z),p),-1/p); A.setXYZ(i, x*k*w/2, y*k*h/2, z*k*d/2); }
  g.computeVertexNormals(); return g;
}
function boatSeat(B, x, y, z, w){ B.add("pad2", boatPad(0.46,0.16,w,4), sc_M(x+0.12,y+0.10,z)); B.add("pad2", boatPad(0.15,0.56,w,4), sc_M(x-0.14,y+0.36,z, 0,0,0.16)); if(!SC.lite) B.add("pad", boatPad(0.10,0.40,w*0.55,4), sc_M(x-0.095,y+0.36,z, 0,0,0.16)); }
/* the driver, by where the head is, hands on a wheel ahead */
function boatDriver(B, p, low){
  var x=p[0], y=p[1], z=p[2], V=function(a,b,c){ return new THREE.Vector3(a,b,c); };
  if(sc_gearReady()) sc_gearAdd(B, sc_M(x,y,z), "helm","helm", "visor","visor", "hans","visor", "chest","suit");
  else { B.add("helm", new THREE.SphereGeometry(0.15,14,10), sc_M(x,y,z)); B.add("visor", new THREE.SphereGeometry(0.153,10,6,-0.9,1.8,1.2,0.6), sc_M(x,y,z,0,PI,0)); B.add("suit", boatPad(0.24,0.44,0.44,3), sc_M(x-0.04,y-0.36,z)); }
  var wx=x+0.52, wy=y-0.36; B.add("pad", new THREE.TorusGeometry(0.15,0.016,SC.lite?4:6,SC.lite?10:22), sc_M(wx,wy,z, 0,0,-0.45).multiply(sc_M(0,0,0,0,PI/2,0))); B.add("alu", sc_cyl(0.02,8), sc_rodM(V(wx,wy,z), V(wx+0.3,wy-0.12,z)));
  if(low) return;
  [-1,1].forEach(function(s){ var a=V(x+0.02,y-0.24,z+s*0.2), e=V(x+0.24,y-0.44,z+s*0.24), h=V(wx-0.02,wy+0.04,z+s*0.14); B.add("suit", sc_cyl(0.05,8), sc_rodM(a,e)); B.add("suit", sc_cyl(0.042,8), sc_rodM(e,h)); B.add("pad", boatPad(0.1,0.08,0.08,3,8), sc_M(h.x,h.y,h.z));
    B.add("suit", sc_cyl(0.07,8), sc_rodM(V(x+0.05,y-0.66,z+s*0.1), V(x+0.55,y-0.62,z+s*0.12))); });
}
/* a V8 with a blower and a hat, its pipes up and out: (x, y) the middle of the block */
function boatV8(B, x, y, len, hatMat){
  B.add("engine", sc_rbox(0.84,0.42,0.42,0.03), sc_M(x,y,0)); B.add("engine", sc_rbox(0.66,0.16,0.3,0.04), sc_M(x,y-0.27,0));
  [-1,1].forEach(function(s){ B.add("alu", sc_rbox(0.80,0.11,0.2,0.035), sc_M(x,y+0.29,s*0.225, s*0.6,0,0)); B.add("engine", sc_rbox(0.82,0.2,0.17,0.02), sc_M(x,y+0.17,s*0.205, s*0.6,0,0));
    B.add("tube", sc_cyl(0.03,8), sc_rodM(new THREE.Vector3(x-0.7,y-0.16,s*0.3), new THREE.Vector3(x+0.75,y-0.16,s*0.3))); });   /* the rails it sits on */
  B.add("alu", sc_cyl(0.13,SC.lite?8:20), sc_M(x+0.47,y-0.08,0, 0,0,PI/2, 1,0.09,1)); B.add("alu", sc_cyl(0.07,SC.lite?8:16), sc_M(x+0.48,y+0.5,0, 0,0,PI/2, 1,0.1,1)); B.add("pad", sc_rbox(0.07,0.62,0.17,0.02), sc_M(x+0.49,y+0.21,0));   /* the blower belt */
  sc_bigBlower(B, x, y+0.33, 0.84, hatMat); sc_zoomies(B, x+0.3, 0.095, y+0.18, 0.31, len, [], [], [], 0.45);
}
/* the outboard: cowl, midsection, gearcase and its bracket */
function boatOutboard(B){
  B.add("engine", boatPad(0.78,0.66,0.54,3.6,24), sc_M(-0.50,1.22,0, 0,0,-0.05)); B.add("acc", boatPad(0.80,0.17,0.556,5,24), sc_M(-0.50,1.13,0, 0,0,-0.05)); B.add("engine", boatPad(0.62,0.20,0.44,4), sc_M(-0.50,0.86,0));
  B.add("paint", boatPad(0.46,0.05,0.30,4), sc_M(-0.50,1.545,0, 0,0,-0.05));
  B.add("satin", sc_prof([[-0.72,0.86],[-0.30,0.86],[-0.42,0.20],[-0.46,-0.12],[-0.80,-0.12],[-0.76,0.30]], 0.17, 0.05)); B.add("satin", sc_prof([[-1.02,0.16],[-0.34,0.16],[-0.38,0.13],[-1.00,0.13]], 0.34, 0.01));   /* the anti-cavitation plate */
  B.add("satin", new THREE.SphereGeometry(0.095,SC.lite?8:16,SC.lite?6:10), sc_M(-0.60,-0.16,0, 0,0,0, 3.7,1,1)); B.add("satin", sc_prof([[-0.72,-0.18],[-0.42,-0.18],[-0.56,-0.46],[-0.72,-0.44]], 0.035, 0.01));   /* gearcase and skeg */
  B.add("alu", sc_rbox(0.22,0.50,0.40,0.03), sc_M(-0.10,0.52,0)); B.add("alu", sc_cyl(0.035,10), sc_rodM(new THREE.Vector3(-0.2,0.72,-0.24), new THREE.Vector3(-0.2,0.72,0.24)));
}
/* a capsule: the clear bubble over the driver and the fairing that runs back from it */
function boatCapsule(B, x, y, l, w, h){
  var g=new THREE.SphereGeometry(1,SC.lite?12:28,SC.lite?6:14,0,TAU,0,PI/2); g.applyMatrix4(new THREE.Matrix4().makeScale(l/2,h,w/2)); B.add("cglass", g, sc_M(x,y,0));
  B.add("rail", TUBE([[1,0],[0.7,0.71],[0,1],[-0.7,0.71],[-1,0],[-0.7,-0.71],[0,-1],[0.7,-0.71]].map(function(q){ return new THREE.Vector3(x+q[0]*l/2, y+0.005, q[1]*w/2); }), 0.016, SC.lite?16:40, SC.lite?3:6, true));
  B.add("paint", boatPad(l*1.15,h*1.42,w*0.72,2.2,26), sc_M(x-l*0.56,y-h*0.02,0)); B.add("tub", boatPad(l*0.9,0.04,w*0.9,2.4), sc_M(x,y+0.01,0));
}
function boatProp(blades, r){
  var B=sc_bin(), i; B.add("p", sc_cyl(r*0.3,12), sc_M(0,0,0, 0,0,PI/2, 1,0.16,1));
  for(i=0;i<blades;i++) B.add("p", boatPad(0.03,r*0.95,r*0.62,2.4,10), new THREE.Matrix4().makeRotationX(i/blades*TAU).multiply(sc_M(0,r*0.62,0, 0,0.6,0)));
  return sc_merge(B.p);
}
/* the cars' materials with the river's own light on them: those carry the drag strip's sky, day and night */
function boatMat(k, L){
  var two=L.lum>0.45||L.lum<0.02?0xb7261d:0xf1ede2, hi=GFX!=="lite", id=(k==="paint"||k==="helm"?"p"+L.color:k==="acc"?"a"+two:k)+(hi?"h":"l"), C=BOAT.mats.boat||(BOAT.mats.boat={}), q=C[id]; if(q) return q;
  function own(c, r, m, o){ return new THREE.MeshStandardMaterial(Object.assign({color:sc(c), roughness:r, metalness:m}, o||{})); }
  var src=k==="paint"||k==="helm"?sc_paint(L.color):k==="acc"?sc_paint(two):null;
  if(k==="under") q=own(0xdedbd0,0.35,0); else if(k==="line") q=own(0x15171a,0.35,0.1); else if(k==="tub") q=own(0x2a2c30,0.7,0.05,{side:THREE.DoubleSide}); else if(k==="carpet") q=own(0x1c1d20,0.95,0);
  else if(k==="pad") q=own(0x17181a,0.55,0); else if(k==="pad2") q=own(0xd8cfba,0.5,0); else if(k==="suit") q=own(0x23262d,0.8,0); else if(k==="rail") q=own(0xc9cdd2,0.22,0.9);
  else if(k==="cglass"||k==="cglassD") q=own(0x0e1820,0.04,0.4,{transparent:true, opacity:0.42, depthWrite:false, side:k==="cglassD"?THREE.DoubleSide:THREE.FrontSide});
  else { src=src||sc_mats()[k]||sc_mats().black; q=src.clone(); q.onBeforeCompile=src.onBeforeCompile; q.customProgramCacheKey=src.customProgramCacheKey; q.envMap=null; }
  return (C[id]=q);
}
/* Lite: a boat in three draws and its glass, not one draw a material: shiny, metal and matt parts, each part's own colour on its corners */
var BOAT_LITE={ gloss:{r:0.24,m:0.12}, metal:{r:0.3,m:0.8}, matt:{r:0.7,m:0.05} }, BOAT_GRP={paint:"gloss",acc:"gloss",under:"gloss",line:"gloss",helm:"gloss",visor:"gloss",rail:"metal",alu:"metal",tube:"metal",engine:"metal",satin:"metal",chrome:"metal"};
function boatLite(B, look, put){
  var G={}, k, id; for(k in B){ if(k==="add"||!B[k].length) continue; if(/^cglass/.test(k)){ put(sc_merge(B[k]), boatMat(k,look), true); continue; }
    var g=G[BOAT_GRP[k]||"matt"]||(G[BOAT_GRP[k]||"matt"]={it:[],c:[]}); B[k].forEach(function(q){ g.it.push({g:q.g, m:q.m, mir:q.mir, z:g.c.length}); }); g.c.push(/^carbon/.test(k)?sc(0x1b1c1f):boatMat(k,look).color); }
  for(id in G){ var geo=sc_merge(G[id].it), Z=geo.attributes.zone, col=new Float32Array(Z.count*3), i; for(i=0;i<Z.count;i++) G[id].c[Math.round(Z.getX(i))].toArray(col,i*3); geo.deleteAttribute("zone"); geo.setAttribute("color",new THREE.BufferAttribute(col,3));
    k="lite_"+id; put(geo, BOAT.mats[k]||(BOAT.mats[k]=new THREE.MeshStandardMaterial({vertexColors:true, roughness:BOAT_LITE[id].r, metalness:BOAT_LITE[id].m, side:id==="matt"?THREE.DoubleSide:THREE.FrontSide})), false); }
}
function boatModel(cls, color, plain){
  var L=BOAT_LOOK[cls], G=new THREE.Group(), pivot=new THREE.Group(), B=sc_bin(), lite=plain||GFX==="lite", c=sc(color), V=function(x,y,z){ return new THREE.Vector3(x,y,z); }, k; G.add(pivot);
  SC.lite=lite;
  boatHull(B, L.rows, L.hole);
  if(cls==="outboard"){
    boatOutboard(B); [-1,1].forEach(function(s){ boatSeat(B,1.62,0.30,s*0.40,0.56); }); boatDriver(B, L.seat);
    B.add("tub", boatPad(0.42,0.34,1.5,5), sc_M(3.18,0.62,0)); [-1,1].forEach(function(s){ B.add("alu", sc_cyl(0.05,12), sc_M(2.985,0.68,0.40+s*0.16, 0,0,PI/2, 1,0.02,1)); });
    var g=boatSkin([0,0.5,1], lite?6:16, function(x,t){ return [x,t]; }), A=g.attributes.position, i;   /* the wrapped screen */
    for(i=0;i<A.count;i++){ var u=A.getX(i), a=(A.getZ(i)-0.5)*2.5; A.setXYZ(i, 2.92+0.78*Math.cos(a)-0.26*u, 0.76+0.30*u*(0.55+0.45*Math.cos(a)), 0.86*Math.sin(a)*(1-0.06*u)); }
    g.computeVertexNormals(); B.add("cglassD", g); var top=[]; for(i=0;i<=(lite?6:16);i++){ var w=lite?7:17, j=2*w+i; top.push(V(A.getX(j),A.getY(j),A.getZ(j))); } B.add("rail", TUBE(top,0.009,lite?10:30,lite?3:5));
  } else if(cls==="jet"){
    boatV8(B, L.eng[0], L.eng[1], 0.34, "paint"); [-1,1].forEach(function(s){ boatSeat(B,2.30,0.30,s*0.44,0.74); }); boatDriver(B, L.seat);
    B.add("pad2", boatPad(0.40,0.36,1.7,5), sc_M(3.72,0.78,0)); [-0.2,0,0.2].forEach(function(z){ B.add("alu", sc_cyl(0.055,12), sc_M(3.515,0.84,0.44+z, 0,0,PI/2, 1,0.02,1)); });
    B.add("alu", sc_cyl(0.19,lite?8:20), sc_M(-0.02,0.34,0, 0,0,PI/2, 1,0.12,1)); B.add("alu", new THREE.CylinderGeometry(0.10,0.17,0.40,lite?8:20,1,true), sc_M(-0.24,0.34,0, 0,0,PI/2)); B.add("pad", sc_cyl(0.095,lite?8:16), sc_M(-0.42,0.34,0, 0,0,PI/2, 1,0.02,1));   /* the jet: bowl, nozzle and its mouth */
    B.add("tube", TUBE([V(0.42,0.95,-0.62),V(0.40,1.34,-0.60),V(0.40,1.38,0),V(0.40,1.34,0.60),V(0.42,0.95,0.62)],0.022,lite?8:24,lite?4:8));   /* the ski bar */
  } else {
    var T=cls==="tfh", eng=L.eng; boatV8(B, eng[0], eng[1], T?0.42:0.38, "paint"); boatDriver(B, L.seat, true);
    if(T){ boatCapsule(B, 5.20, 0.72, 1.7, 0.72, 0.52); B.add("paint", boatPad(2.9,0.30,0.98,2.6), sc_M(5.0,0.70,0));
      [-1,1].forEach(function(s){ boatHull(B, L.spon, null, sc_M(0,0,s*1.42), false);
        B.add("paint", sc_prof([[-1.62,-0.04],[1.70,-0.05],[1.74,-0.02],[1.30,0.05],[-0.4,0.07],[-1.62,0.01]],0.98,0.012), sc_M(5.1,0.57,s*0.93)); B.add("carbonS", sc_foil(0.42,0.12,0.92), sc_M(3.25,0.60,s*0.93, 0,0,-0.12));   /* the deck that joins them, and a wing behind it */
        B.add("tube", sc_cyl(0.022,10), sc_rodM(V(0.75,0.58,s*0.46), V(0.30,1.62,s*0.62))); B.add("tube", sc_cyl(0.016,8), sc_rodM(V(0.12,0.58,s*0.5), V(0.16,1.58,s*0.62)));
        B.add("paint", sc_plate([[0.50,-0.20],[0.46,0.16],[0.10,0.36],[-0.56,0.42],[-0.58,-0.06],[-0.40,-0.20]],0.08,0.018), sc_M(0.18,1.68,s*1.16)); });
      B.add("carbonS", sc_foil(0.62,0.11,2.30), sc_M(0.26,1.66,0, 0,0,-0.16)); B.add("carbonS", sc_foil(0.30,0.11,2.30), sc_M(-0.18,1.84,0, 0,0,-0.5)); }
    else boatCapsule(B, 3.80, 0.76, 1.75, 0.84, 0.50);
    /* the strut and shaft, a rudder on its bracket, and the trim plates */
    var px=L.prop[0], py=L.prop[1]; B.add("satin", sc_prof([[0.0,0.30],[0.02,0.02],[px+0.14,py+0.07],[px+0.14,py-0.04],[px+0.30,py-0.05],[0.02,-0.02]],0.05,0.01)); B.add("alu", sc_cyl(0.03,10), sc_rodM(V(0.05,py+0.05,0), V(px,py,0)));
    B.add("alu", sc_plate([[0.10,0.45],[-0.10,0.45],[-0.16,-0.34],[-0.02,-0.36]],0.03,0.03), sc_M(-0.34,0.22,0.42)); B.add("satin", sc_rbox(0.30,0.05,0.12,0.015), sc_M(-0.16,0.42,0.42));
    [-1,1].forEach(function(s){ B.add("alu", sc_plate([[0.24,-0.012],[0.24,0.012],[-0.24,0.012],[-0.24,-0.012]],0.01,0.42), sc_M(-0.22,0.13,s*(T?0.36:0.74))); });
  }
  SC.lite=false;
  var look={color:color, lum:0.2126*c.r+0.7152*c.g+0.0722*c.b};
  if(lite) boatLite(B, look, function(g, m, thin){ var q=new THREE.Mesh(g,m); if(thin) q.renderOrder=3; pivot.add(q); });
  else for(k in B){ if(k==="add"||!B[k].length) continue; var thin=k==="cglass"||k==="cglassD", m=new THREE.Mesh(sc_merge(B[k]), boatMat(k, look)); m.castShadow=!lite&&!thin&&k!=="line"&&k!=="carpet"; m.receiveShadow=!thin; if(thin){ m.renderOrder=3; } pivot.add(m); }
  var prop=new THREE.Group(); if(L.blades) prop.add(new THREE.Mesh(boatProp(L.blades, 0.19), boatMat("rail", look))); prop.position.set(L.prop[0], L.prop[1], 0); pivot.add(prop);
  /* Ultra: the plain boat rides along unseen and is what the river mirrors (boatMirror, vis/boat.js) */
  var twin=null; if(!lite && GFX==="ultra"){ twin=boatModel(cls, color, true).userData.pivot; twin.visible=false; twin.position.set(0,0,0); pivot.add(twin); }
  G.userData={twin:twin, cls:cls, L:L, pivot:pivot, prop:prop, wake:[], wakeX:-1e9, flip:0, yaw:0, bow:0, bv:0, roll:0, y:0};
  return G;
}
