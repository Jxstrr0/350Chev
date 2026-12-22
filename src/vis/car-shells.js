/* ---------------------------------------------------------------------------
   CAR BODIES (Full / Ultra): real body shells in place of the lofted ones, one small file each, models/car-<name>.glb.
   Made by tools/cars/ (docs/CARS.md is the guide): only the right half is stored, cut into pieces named after the material they
   wear, with a baked shade in the corners. A body is fetched the first time a car asks for it; until it lands (or if it never
   does) the lofted shell from strip-cars-shells.js is drawn, and the car is built again once when it arrives (SCB.n counts them).
   Lite never loads one.
   sc_body(name) -> null, or {parts:{key:geometry}, decals:{door,hood,banner}, rows, meta}: rows are the finished skin measured
   in the loft's own terms (sc_def), so the cabin, the cage, scoops, wings and pipes hang on it with no numbers of their own.
   -------------------------------------------------------------------------*/
var SCB={ b:{}, n:0 };
/* the body a class and style wear (_ is the class's own when no style is named); a class that is not here keeps its loft */
var SCB_FOR={ street:{_:"coupe", fox:"fox", coupe:"coupe", gbody:"gbody", nova:"nova", hatch:"hatch", truck:"truck", roadster:"roadster", "super":"super"},
  promod:{_:"modern", camaro69:"camaro69", c7:"c7", willys41:"willys"}, prostock:{_:"prostock"}, gasser:{_:"tri55", willys:"willys"}, funny:{_:"funny"}, rail:{_:"rail"} };
SCB_FOR.outlaw=SCB_FOR.street;
function sc_bodyName(body, st){ var m=SCB_FOR[body]; return GFX!=="lite" && m && (m[st]||m._) || ""; }
function sc_body2(body, st){ var nm=sc_bodyName(body, st); return nm?sc_body(nm):null; }
function sc_body(name){
  var F=SCB.b[name]; if(F) return F.parts?F:null;
  F=SCB.b[name]={parts:null};
  engFile("models/car-"+name+".glb", function(list){
    var parts={}, decals={};
    list.forEach(function(o){ var k=o.userData.name||o.name, g=sc_bodyGeo(o);
      if(o.userData.rows){ F.rows=o.userData.rows; F.meta=o.userData.meta||{}; }
      if(k.indexOf("decal_")===0) decals[k.slice(6)]=g; else if(k.indexOf("skin")===0) (F.skin=F.skin||[])[+k.slice(4)]=g; else parts[k]=g; });
    F.decals=decals; F.parts=parts; SCB.n++;
  }, function(){});
  return null;
}
/* whole numbers in the file (16-bit places, 8-bit the rest), handed over raw by r128's loader */
function sc_bodyGeo(o){
  var A=o.geometry.attributes, n=A.position.count, s=o.scale.x/32767, pos=new Float32Array(n*3), nor=new Float32Array(n*3), occ=new Float32Array(n), i, g=new THREE.BufferGeometry();
  for(i=0;i<n;i++){ pos[i*3]=A.position.getX(i)*s; pos[i*3+1]=A.position.getY(i)*s; pos[i*3+2]=A.position.getZ(i)*s;
    nor[i*3]=A.normal.getX(i)/127; nor[i*3+1]=A.normal.getY(i)/127; nor[i*3+2]=A.normal.getZ(i)/127; occ[i]=A._shade?A._shade.getX(i)/255:0; }
  g.setAttribute("position", new THREE.BufferAttribute(pos,3)); g.setAttribute("normal", new THREE.BufferAttribute(nor,3)); g.setAttribute("occ", new THREE.BufferAttribute(occ,1));
  if(A.uv){ var uv=new Float32Array(n*2); for(i=0;i<n;i++){ uv[i*2]=A.uv.getX(i)/65535; uv[i*2+1]=A.uv.getY(i)/65535; } g.setAttribute("uv", new THREE.BufferAttribute(uv,2)); }
  g.setIndex(o.geometry.index); return g;
}
/* the panel round a wheel as the file has it, carried on over the opening: 35 points along by 21 up, 4 cm apart (SKIN in tools/cars/carlib.py).
   Gives a function (x, y, out) -> false off the panel, else out = [z, nx, ny, nz] */
function sc_skinMap(g){
  var P=g.attributes.position.array, N=g.attributes.normal.array, w=35, h=21, e=0.04, x0=P[0], y0=P[1];
  return function(x, y, out){ var fx=(x-x0)/e, fy=(y-y0)/e, i=Math.floor(fx), j=Math.floor(fy); if(i<0||j<0||i>=w-1||j>=h-1) return false; fx-=i; fy-=j;
    var a=(j*w+i)*3, b=a+3, c=a+w*3, d=c+3; if(!P[a+2]||!P[b+2]||!P[c+2]||!P[d+2]) return false;
    out[0]=lerp(lerp(P[a+2],P[b+2],fx), lerp(P[c+2],P[d+2],fx), fy);
    for(var q=0;q<3;q++) out[q+1]=lerp(lerp(N[a+q],N[b+q],fx), lerp(N[c+q],N[d+q],fx), fy);
    return true; };
}
/* the body for one car: raised and raked like the loft, and its wheel openings opened up or closed in to the tyre it is on.
   o: {xr, xf, rr, fr (tyre radii), lift, rake, hang}. hang: a nose-high car, whose front wheels drop out of openings that stay with the body.
   Or just {cut}: a truck on a lift, both openings stay with the body and are cut this much wider. Gives back {part key: geometry} for the right side */
function sc_bodyFit(F, o){
  var out={}, k, up=o.lift||0, rake=o.rake||0, W=(F.meta.arch||[]).map(function(a, i){ var rear=!i, r=rear?o.rr:o.fr, cx=rear?o.xr:o.xf;
    if(o.cut) return {x:a[0], y:a[1], R:a[2], dx:0, dy:0, dR:o.cut};
    if(o.hang && !rear) return {x:a[0], y:a[1], R:a[2], dx:cx-a[0], dy:0, dR:0};
    return {x:a[0], y:a[1], R:a[2], dx:cx-a[0], dy:r-a[1]-o.lift-(cx-o.xr)*o.rake, dR:r+(a[2]-a[1])-a[2]}; });
  var maps=F.maps||(F.maps=(F.skin||[]).map(sc_skinMap)), S0=[0,0,0,0], S1=[0,0,0,0];
  function fit(g){
    var P=g.attributes.position, N=g.attributes.normal, q=P.array.slice(), nn=null, i, j;
    for(i=0;i<q.length;i+=3){ var x=q[i], y=q[i+1], z=q[i+2];
      for(j=0;j<W.length;j++){ var a=W[j], ex=x-a.x, ey=y-a.y, d=Math.sqrt(ex*ex+ey*ey); if(d>a.R+0.24 || z<0.42) continue;
        var f=1-clamp((d-a.R)/0.24,0,1); f=f*f*(3-2*f); x+=(a.dx+ex/d*a.dR)*f; y+=(a.dy+ey/d*a.dR)*f*clamp((y-a.y+0.12)/0.2,0,1);
        /* a point slid along the panel takes the panel's own depth and slope where it lands, or the paint shows dents round the wheel */
        if(maps[j] && maps[j](q[i], q[i+1], S0) && maps[j](x, y, S1) && Math.abs(z-S0[0])<0.05){ var w=clamp((Math.min(S0[3],S1[3])-0.35)/0.35,0,1); if(!w) continue;   /* where the panel turns over the top its depth says little: ease off */
          z+=(S1[0]-S0[0])*w; nn=nn||N.array.slice();
          var u0=nn[i]+(S1[1]-S0[1])*w, u1=nn[i+1]+(S1[2]-S0[2])*w, u2=nn[i+2]+(S1[3]-S0[3])*w, l=1/Math.sqrt(u0*u0+u1*u1+u2*u2); nn[i]=u0*l; nn[i+1]=u1*l; nn[i+2]=u2*l; } }
      q[i]=x; q[i+1]=rake?y+up+(x-o.xr)*rake:y+up; q[i+2]=z; }
    var h=new THREE.BufferGeometry(); h.setAttribute("position", new THREE.BufferAttribute(q,3)); h.setAttribute("normal", nn?new THREE.BufferAttribute(nn,3):N);
    if(g.attributes.occ) h.setAttribute("occ", g.attributes.occ); if(g.attributes.uv) h.setAttribute("uv", g.attributes.uv); h.setIndex(g.index); return h;
  }
  for(k in F.parts) out[k]=fit(F.parts[k]);
  out.decals={}; for(k in F.decals) out.decals[k]=fit(F.decals[k]);
  return out;
}
/* road test, hill climb and oval: the body, wheels and tyres of a class (Full / Ultra). null until its file is in, or on Lite:
   the caller then stretches the plain coupe as before (ROAD_SHAPE) and builds it again when SCB.n moves on */
var SC_ROAD={
  roadster:{st:"roadster", rim:"road", mat:"rimA", rimR:0.185}, hatch:{st:"hatch", rim:"road", mat:"rimG", rimR:0.195}, coupe:{st:"coupe", rim:"road", mat:"rimG", rimR:0.21},
  muscle:{st:"nova", rim:"star", mat:"rimA", rimR:0.195}, rally:{st:"hatch", rim:"rally", mat:"rimW", rimR:0.185, flaps:true}, pickup:{st:"truck", rim:"truck", mat:"chrome", rimR:0.215},
  "super":{st:"super", rim:"road", mat:"rimBlack", rimR:0.23}, oval:{st:"gbody", rim:"steel", mat:"rimBlack", rimR:0.19, slick:true} };
function sc_roadCar(ch, color, tIn){
  var R=SC_ROAD[ch]||SC_ROAD.coupe; if(!sc_body2("street", R.st)) return null;
  var car=stripCar("street", color, tIn, {asp:"na", style:R.st, road:ch in SC_ROAD?ch:"coupe"}); return car;
}
var _scMir=new THREE.Matrix4().makeScale(1,1,-1);
/* put a fitted body into the car's bins, both sides */
function sc_bodyAdd(B, G, tails, heads, res){
  var k, I=new THREE.Matrix4();
  for(k in G){ if(k==="decals") continue;
    var L=k==="tail"?tails:k==="head"?heads:(B[k]||(B[k]=[]));
    L.push({g:G[k], m:I}, {g:G[k], m:_scMir, mir:true}); }
  /* the door numbers read forwards on both sides: the left one's picture is turned over */
  if(G.decals.door){ var d=G.decals.door, l=sc_merge([{g:d, m:_scMir, mir:true}]), uv=l.attributes.uv; for(var i=0;i<uv.count;i++) uv.setX(i, 1-uv.getX(i)); sc_decal(res, d); sc_decal(res, l); }
  /* one sheet from the middle out: both halves joined, the picture running across the car */
  function sheet(g){ var a=g.clone(), u=g.attributes.uv, n=u.count, q=new Float32Array(n*2), p=new Float32Array(n*2), i;
    for(i=0;i<n;i++){ q[i*2]=0.5-0.5*u.getY(i); q[i*2+1]=1-u.getX(i); p[i*2]=0.5+0.5*u.getY(i); p[i*2+1]=1-u.getX(i); }
    a.setAttribute("uv", new THREE.BufferAttribute(q,2)); var b=g.clone(); b.setAttribute("uv", new THREE.BufferAttribute(p,2)); return sc_merge([{g:a, m:I}, {g:b, m:_scMir, mir:true}]); }
  if(G.decals.banner) sc_decal(res, sheet(G.decals.banner), "banner");
  if(G.decals.hood) res.hood=sheet(G.decals.hood);
}
