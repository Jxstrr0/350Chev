/* ===========================================================================
   7i11. THE DELTIC (tools/castings/deltic.py): a crankcase at each corner of the triangle, a bank of cylinders along each side, the
   phasing-gear case on the back and the scavenge blower on the front. Asked for by buildDelticMesh (engine.js), a bank at a time
   in its own frame; the shared exhaust manifold goes on them. See castings.js.
   ==========================================================================*/
(function(){
  var any=function(){ return true; };
  castReg("delCases", "deltic", any, function(B, c, F){
    var b=c.bore, h=c.bankLen/2, R=[-c.caseR,c.caseR], T=[-c.Rt,c.Rt], i;
    for(i=0;i<3;i++){ var p=c.corners[i];
      B.push(new THREE.Matrix4().makeTranslation(0,p.y,p.z).multiply(new THREE.Matrix4().makeRotationX(Math.atan2(p.z,p.y))));   /* y out from the middle */
      castRow(B, F, "case", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:-h, y:R, z:R, sliceX:function(q){ return [-q,q]; }, frontX:[0,0.14*b,0.55*b], rearX:[0,0.06*b,0.15*b]});
      B.pop(); }
    castPut(B, F, "gear", {k:b, mat:c.blockKey, sx:-1, at:[-h-0.15*b,0,0], to:{y:T, z:T}});
    castPut(B, F, "drum", {k:b, at:[h+0.15*b,0,0], to:{y:T, z:T}});
  });
  castReg("delBank", "deltic", any, function(B, c, F){
    var b=c.bore, H=c.halfH, e=0.30*c.half, a=-0.28*c.half;
    castRow(B, F, "bank", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, cut:0.22*b, y:[-H,a-0.36*b,a+0.36*b,e-0.32*b,e+0.32*b,H],
      sliceX:function(q){ return [-q,q]; }, frontX:[0,0.18*b,0.40*b], rearX:[0,0.09*b,0.22*b]});
  });
})();
