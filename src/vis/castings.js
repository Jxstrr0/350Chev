/* ===========================================================================
   7i. CASTINGS (Full / Ultra): blocks, heads, covers and intakes as real castings, with fillets, bosses, ribs and bolt
   columns, in place of the plain boxes. docs/CASTINGS.md is the guide to making more of them.
   The shapes are made by tools/castings/<family>.py and kept as one small file per family, models/cast-<family>.glb. A family is
   fetched the first time an engine needs it; until it lands (or if it never does) the plain shapes are drawn, and the engine is
   rebuilt once when it arrives. Lite never loads one.
   How it hangs together:
   - The builders ask castDraw(slot, B, c) before drawing a plain shape: "case" (engine.js), "bank", "head" and "cover" (bank.js),
     "front" (accessories.js), "plenum" and "carb" (intake.js). True means a casting was drawn instead.
   - A family's own file (cast-vee.js, cast-ohv.js ...) says with castReg which engines it draws a slot for, and places its parts.
   - castPut places one part, castRow a whole row of slices with its ends. Every part carries guides, positions along each axis that
     move to where this engine has them, so a longer stroke stretches the plain wall between the bosses and leaves the bosses round.
   ==========================================================================*/
var CAST = { fam:{}, reg:[] };
function castReg(slot, fam, when, draw){ CAST.reg.push({slot:slot, fam:fam, when:when, draw:draw}); }
/* c: what the slot adds to the facts about the whole engine (DCTX, set in buildEngineMesh). The last family registered that wants the
   engine draws it, so a special one (a later manifest line) goes over a general one. The answer is what the family's draw gave back,
   or true; it also stays in B.cast[slot] for the passes that come after */
function castDraw(slot, B, c){
  if(!DET) return false;
  c=Object.assign({}, DCTX, c);
  for(var i=CAST.reg.length-1;i>=0;i--){
    var r=CAST.reg[i]; if(r.slot!==slot || !r.when(c)) continue;
    var F=castFam(r.fam); if(F.loading) return false;
    if(F.parts) return (B.cast[slot]=r.draw(B, c, F)||true);
  }
  return false;
}
/* a family: its download starts on the first ask */
function castFam(name){
  var F=CAST.fam[name]; if(F) return F;
  F=CAST.fam[name]={parts:null, loading:true};
  engFile("models/cast-"+name+".glb", function(meshes){
    F.parts={}; F.loading=false; ENG_NEW=true;
    meshes.forEach(function(o){ var nm=String(o.userData.name||o.name).split("__"); F.parts[nm[0]]={mesh:o, mat:nm[1]}; });
    engRebuild();
  }, function(){ F.loading=false; engRebuild(); });
  return F;
}
function castBusy(){ for(var k in CAST.fam) if(CAST.fam[k].loading) return true; return false; }
/* unpack one part (the first time an engine uses it): positions, normals and baked shade. The file holds whole numbers (16-bit positions, 8-bit the rest), which
   r128's loader hands over raw. Texture lies flat on the axis each triangle faces most, so a corner is split where its triangles
   disagree on that (ax), and stays shared everywhere else. mid: the middle of the triangles round a corner, which decides whose
   stretch its normal takes in castFit */
function castPart(o, mat){
  var A=o.geometry.attributes, ix=o.geometry.index, n=ix.count, s=o.scale.x/32767, seen={}, pos=[], nor=[], occ=[], ax=[], mid=[], cnt=[], idx=new Uint16Array(n), i, j, k, v, w;
  for(i=0;i<n;i+=3){
    var m=[0,0,0], c=[0,0,0];
    for(j=0;j<3;j++){ v=ix.getX(i+j); m[0]+=A.normal.getX(v); m[1]+=A.normal.getY(v); m[2]+=A.normal.getZ(v); c[0]+=A.position.getX(v)*s/3; c[1]+=A.position.getY(v)*s/3; c[2]+=A.position.getZ(v)*s/3; }
    for(j=0;j<3;j++) m[j]=Math.abs(m[j]);
    k = m[0]>=m[1] && m[0]>=m[2] ? 0 : m[1]>=m[2] ? 1 : 2;
    for(j=0;j<3;j++){ v=ix.getX(i+j); w=seen[v*3+k];
      if(w===undefined){ w=seen[v*3+k]=ax.length; ax.push(k); cnt.push(0); mid.push(0,0,0);
        pos.push(A.position.getX(v)*s, A.position.getY(v)*s, A.position.getZ(v)*s); nor.push(A.normal.getX(v)/127, A.normal.getY(v)/127, A.normal.getZ(v)/127); occ.push(A._shade.getX(v)/255); }
      idx[i+j]=w; cnt[w]++; mid[w*3]+=c[0]; mid[w*3+1]+=c[1]; mid[w*3+2]+=c[2]; }
  }
  for(i=0;i<mid.length;i++) mid[i]/=cnt[(i/3)|0];
  o.geometry.dispose();
  return {mat:mat, n:ax.length, pos:pos, nor:nor, ax:ax, mid:mid, idx:new THREE.BufferAttribute(idx,1), occ:new THREE.BufferAttribute(new Float32Array(occ),1), g:o.userData.g||{}, hw:o.userData.hw||[], fit:{}};
}
/* one axis of a fit: from = the part's guides, to = where they go on this engine, k = the bore (the scale past either end, and
   everywhere on an axis without guides). An engine too short to hold every guide in order is stretched evenly instead */
function castAxis(from, to, k){
  if(!from || !to) return {from:[0], to:[0], k:k};
  var n=from.length, i, t=to.slice();
  for(i=1;i<n;i++) if((t[i]-t[i-1]) < 0.02*k*(from[i]-from[i-1])){ for(i=1;i<n-1;i++) t[i]=t[0]+(t[n-1]-t[0])*(from[i]-from[0])/(from[n-1]-from[0]); break; }
  return {from:from, to:t, k:k};
}
function castAt(a, v, slope){
  var f=a.from, t=a.to, n=f.length, i=1;
  if(v<=f[0]) return slope ? a.k : t[0]+(v-f[0])*a.k;
  if(v>=f[n-1]) return slope ? a.k : t[n-1]+(v-f[n-1])*a.k;
  while(v>f[i]) i++;
  var m=(t[i]-t[i-1])/(f[i]-f[i-1]);
  return slope ? m : t[i-1]+(v-f[i-1])*m;
}
/* the part stretched to this engine. The last fit is kept for each use of it (which: front, rear, a cut first slice): both banks and
   every cylinder share it, and a rebuild that did not change the size costs nothing */
function castFit(P, X, Y, Z, which){
  var key=JSON.stringify([X.to,Y.to,Z.to,X.k]), old=P.fit[which]; if(old && old.key===key) return old.g;
  var n=P.n, p=P.pos, q=P.nor, c=P.mid, pos=new Float32Array(n*3), nor=new Float32Array(n*3), uv=new Float32Array(n*2), i, j, a, b, d, l;
  for(i=0;i<n;i++){
    j=i*3; pos[j]=castAt(X,p[j]); pos[j+1]=castAt(Y,p[j+1]); pos[j+2]=castAt(Z,p[j+2]);
    a=q[j]/castAt(X,c[j],true); b=q[j+1]/castAt(Y,c[j+1],true); d=q[j+2]/castAt(Z,c[j+2],true); l=1/(Math.sqrt(a*a+b*b+d*d)||1);
    nor[j]=a*l; nor[j+1]=b*l; nor[j+2]=d*l;
    uv[i*2]=pos[j+(P.ax[i]===0?2:0)]*TK; uv[i*2+1]=pos[j+(P.ax[i]===1?2:1)]*TK;   /* at the size every other part wears it */
  }
  var g=new THREE.BufferGeometry(); g.__cached=true; g.setIndex(P.idx);
  g.setAttribute("position", new THREE.BufferAttribute(pos,3)); g.setAttribute("normal", new THREE.BufferAttribute(nor,3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv,2)); g.setAttribute("occ", P.occ);
  P.fit[which]={key:key, g:g}; return g;
}
/* place a part of family F in the builder's current frame.
   o: {k: the bore, to:{x,y,z}: where the guides go (scene units, from the part's own zero), at:[x,y,z], sx:-1 mirrors it end for end,
   sz:-1 puts it on the other side, mat: the material key when the part leaves it to the engine, hw:false leaves its bolts off} */
function castPut(B, F, name, o){
  var P=F.parts[name]; if(!P) return;
  if(P.mesh) P=F.parts[name]=castPart(P.mesh, P.mat);
  var t=o.to||{}, X=castAxis(P.g.x,t.x,o.k), Y=castAxis(P.g.y,t.y,o.k), Z=castAxis(P.g.z,t.z,o.k), sx=o.sx||1, sz=o.sz||1, a=o.at||[0,0,0], i, h;
  B.addMir(o.mat||P.mat, castFit(P,X,Y,Z,o.first?"first":sx), a[0],a[1],a[2], 0,0,0, sx,1,sz);
  if(o.hw!==false) for(i=0;i<P.hw.length;i++){ h=P.hw[i];
    B.hw(h[0], a[0]+sx*castAt(X,h[1]), a[1]+castAt(Y,h[2]), a[2]+sz*castAt(Z,h[3]), h[4]==="+z"?sz*PI/2:h[4]==="-z"?-sz*PI/2:0, 0, h[4]==="+x"?-sx*PI/2:0, h[5]*o.k); }
}
/* a long casting: n slices (<name>Slice) from x0 on, pitch apart, then <name>End on the front and, mirrored, on the rear.
   o is castPut's, less the x's: at:[y,z], y / z: guide targets every piece shares, sliceX(h): the slice's x guides (h = half the pitch),
   endY: the end's y guides when they differ from the slice's, frontX / rearX: the end's x guides, from its seam outward. The cylinders
   are not centred: the first starts at the bank's rear face and the spare 0.46 of a bore is all at the front, so the front end is
   usually stretched and the rear one squeezed nearly flat, unless cut says how much of the first slice's rear wall the rear end takes
   over: then it keeps its true shape */
function castRow(B, F, name, o){
  var i, sl, at=o.at||[0,0], put=function(part, x, sx, tx, ty, hw, first){
    castPut(B, F, part, {k:o.k, mat:o.mat, sz:o.sz, sx:sx, hw:hw, first:first, at:[x,at[0],at[1]], to:{x:tx, y:ty, z:o.z}}); };
  for(i=0;i<o.n;i++){ sl=o.sliceX(o.pitch/2); if(!i) sl[0]+=o.cut||0; put(name+"Slice", o.x0+o.pitch*(i+0.5), 1, sl, o.y, true, !i && !!o.cut); }
  put(name+"End", o.x0+o.pitch*o.n, 1, o.frontX, o.endY||o.y);
  put(name+"End", o.x0+(o.cut||0), -1, o.rearX, o.endY||o.y, o.rearHw);
}
/* the block of any family, its two halves. o: y / endY: the guides that differ; bellTop: where the bell flange ends above the crankcase; mount:[y,z] of the pads
   (all but the bell's in scene units). The spare 0.46 of a bore at the front, plus 0.13 of crankcase past either end, is the layout's own (bank.js, engine.js) */
function castBlock(B, F, c, o){
  var b=c.bore, r0=-c.bankLen/2, mx=r0+c.bspace*(Math.floor((c.per-1)/2)+0.5), s;   /* the mount goes in the middle of a panel */
  castRow(B, F, "case", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:r0, y:o.y, sliceX:function(h){ return [-h,h]; },
    frontX:[0,0.11*b,0.42*b,0.59*b], rearX:[0,0.04*b,0.07*b,0.13*b]});
  castPut(B, F, "bell", {k:b, mat:c.blockKey, at:[r0-0.13*b,0,0], to:{y:[c.caseBot-0.10*b, c.caseBot, 0, c.caseTop+o.bellTop*b]}});
  for(s=-1;s<=1;s+=2) castPut(B, F, "mount", {k:b, mat:c.blockKey, sz:s, at:[mx, o.mount[0], s*o.mount[1]]});
}
function castJacket(B, F, c, y){
  var b=c.bore, H=c.barrelH;
  castRow(B, F, "bank", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.skirt,0], y:y, endY:[0,0.5*b,0.74*b,H-0.55*b,H],
    sliceX:function(h){ return [-h,-0.26*b,0.26*b,h]; }, frontX:[0,0.11*b,0.36*b,0.46*b], rearX:[0,0.010*b,0.012*b,0.02*b]});
}
/* a cast runner along pts: a round pipe of radius r that swells into the plenum at its start and squares off to the port
   (half width pw along x, half height ph) at its end. Same number of triangles as the plain tube it replaces, unless segs asks for more rings
   (a long arch) */
function castRunner(B, key, pts, r, pw, ph, segs){
  var cv=new THREE.CatmullRomCurve3(pts), ns=segs||10, nr=12, nq=nr+1, len=cv.getLength(), pos=[], uv=[], ix=[], i, j, k, X=V3(1,0,0);
  for(i=0;i<=ns;i++){
    var u=i/ns, c=cv.getPointAt(u), t=cv.getTangentAt(u), a=X.clone().addScaledVector(t,-X.dot(t)).normalize(), b=t.clone().cross(a);
    var q=clamp((u-0.25)/0.65,0,1), s=smoothstep(0,1,q), f=1+0.45*Math.pow(1-Math.min(1,u/0.3),2), w=lerp(r,pw,s)*f, h=lerp(r,ph,s)*f, e=2/(2+3*q);
    for(j=0;j<nq;j++){ var an=TAU*(j%nr)/nr+0.2, co=Math.cos(an), si=Math.sin(an);   /* the last corner of a ring stands on the first, so the texture can wrap round */
      var v=c.clone().addScaledVector(a, w*(co<0?-1:1)*Math.pow(Math.abs(co),e)).addScaledVector(b, h*(si<0?-1:1)*Math.pow(Math.abs(si),e)); pos.push(v.x,v.y,v.z);
      uv.push(u*len*TK, j/nr*TAU*r*TK);
      if(i<ns && j<nr){ var p0=i*nq+j, p1=p0+1; ix.push(p0,p1,p0+nq, p1,p1+nq,p0+nq); } }
  }
  var g=new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos),3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv),2));
  g.setIndex(ix); g.computeVertexNormals();
  var no=g.attributes.normal; for(i=0;i<=ns;i++){ j=i*nq; k=j+nr; c=V3(no.getX(j)+no.getX(k), no.getY(j)+no.getY(k), no.getZ(j)+no.getZ(k)).normalize(); no.setXYZ(j,c.x,c.y,c.z); no.setXYZ(k,c.x,c.y,c.z); }
  B.addW(key, g);
}
