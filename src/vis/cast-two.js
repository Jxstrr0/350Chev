/* ===========================================================================
   7i9. PETROL TWO-STROKES (tools/castings/two.py): jugs, heads, the split case with its gearbox and covers on a single or a twin; a
   crankcase and a block of ported cylinders on a three, a V4 or a V6; reed blocks, slide carburettors and throttle bodies on all of
   them. Asked for by buildTwoStrokeMesh (engine.js). An air-cooled jug is a core with separate fins. See castings.js.
   ==========================================================================*/
(function(){
  var petrol=function(c){ return !c.dsl; };
  castReg("twoCase", "two", petrol, function(B, c, F){
    var b=c.bore, R=c.caseR, h=c.bankLen/2;
    if(!c.big){   /* these are made to the case's radius, not the bore */
      castPut(B, F, "cases", {k:R, mat:c.blockKey, to:{x:[-h,0.105*R-h,-0.42*R,0.42*R,h-0.105*R,h]}});
      castPut(B, F, "ign", {k:R, at:[h,-0.05*R,-0.10*R]});
      castPut(B, F, "clutch", {k:R, sx:-1, at:[-h,-0.25*R,-0.55*R]});
      return;
    }
    var w=c.caseW/2, y=[-1.05*R,-0.12*b,0.12*b,0.95*R];
    castRow(B, F, "crank", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:-h, cut:0.15*b, y:y, z:[-w,w], sliceX:function(q){ return [-q,q]; }, frontX:[0,0.12*b,0.45*b], rearX:[0,0.12*b,0.30*b]});
    castPut(B, F, "tail", {k:b, mat:c.blockKey, at:[-h-0.15*b,0,0], to:{y:[-1.08*R,0,1.0*R], z:[-w,w]}});
    castPut(B, F, "ign", {k:R*0.78, at:[h+0.15*b,0,0]});
  });
  castReg("twoBank", "two", petrol, function(B, c, F){
    var b=c.bore, H=c.y1-c.y0, e=c.ey-c.y0;
    castRow(B, F, "block", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, cut:0.22*b, at:[c.y0,0], y:[0,e-0.30*b,e+0.30*b,H-0.15*b,H],
      sliceX:function(q){ return [-q,-0.42*b,0.42*b,q]; }, frontX:[0,0.16*b,0.30*b], rearX:[0,0.08*b,0.22*b]});
  });
  castReg("twoCyl", "two", petrol, function(B, c, F){
    var b=c.bore, H=c.y1-c.y0, e=c.ey-c.y0, w=c.per>1?Math.min(0.88*b, c.bspace/2-0.012*b):0.88*b, i, n;
    if(!c.big) castPut(B, F, c.finned?"jugAir":"jug", {k:b, mat:c.blockKey, sz:c.zs, at:[c.x,c.y0,0], to:{y:[0,0.115*b,e-0.28*b,e+0.28*b,H-0.30*b,H]}});
    if(!c.finned){ castPut(B, F, "head", {k:b, mat:c.headKey, sz:c.zs, at:[c.x,c.y1,0]}); return; }
    n=Math.max(3, Math.floor((H-0.30*b)/(0.185*b)));
    for(i=0;i<n;i++) castPut(B, F, "fin", {k:b, mat:c.blockKey, at:[c.x,c.y0+0.30*b+i*(H-0.36*b)/(n-1),0], to:{x:[-w,w], z:[-0.88*b,0.88*b]}});
    B.add(c.headKey, CYL(b*0.60, b*0.68, b*0.30, 22), c.x, c.y1+b*0.15, 0);
    for(i=0;i<6;i++) castPut(B, F, "finHead", {k:b, mat:c.headKey, at:[c.x+(i-2.5)*w*0.36,c.y1,0]});
  });
  castReg("twoIn", "two", petrol, function(B, c, F){
    var b=c.bore, p=c.port, y=c.iy, z=c.iz, sz=-p.zs, up=c.vee, ca=Math.cos(c.a);
    if(up){   /* a vee's stand in the valley, one a cylinder, on short runners down to the banks' inner faces */
      var Y=c.y1*ca+0.12*b, Z=p.zs*0.31*b;
      castRunner(B, "calu", [V3(p.x,Y+0.02*b,Z), V3(p.x,Y-0.22*b,Z), V3(p.x,c.y1-0.72*b,-p.zs*0.66*b).applyMatrix4(p.M)], b*0.20, b*0.24, b*0.20);
      B.push(new THREE.Matrix4().makeTranslation(0,Y,Z).multiply(new THREE.Matrix4().makeRotationX(-PI/2))); y=z=0; sz=1;
    } else {
      B.push(p.M);
      if(!c.big){ y=c.y0+0.62*b; z=-p.zs*0.79*b; }   /* on the back of the jug, clear of the gearbox */
    }
    castPut(B, F, "reed", {k:b, sz:sz, at:[p.x,y,z]});
    if(c.tsf==="carb") castPut(B, F, "carb", {k:b, sz:sz, at:[p.x,y,z]});
    else {
      castPut(B, F, "itb", {k:b, sz:sz, at:[p.x,y,z+sz*0.24*b]});
      castPut(B, F, "horn", {k:b, sz:sz, at:[p.x,y,z+sz*0.63*b]});
      B.add("malu", TOR(b*0.306, b*0.029, 7, 24, 2.2), p.x, y, z+sz*0.885*b);
    }
    B.pop();
  });
})();
