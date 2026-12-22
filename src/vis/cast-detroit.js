/* ===========================================================================
   7i10. UNIFLOW TWO-STROKE DIESELS (tools/castings/detroit.py): the block with its air box, front cover, heads, rocker covers and Roots
   blower of the Detroits, inline or vee. Asked for by buildTwoStrokeMesh (engine.js), which borrows the shared oil pan and exhaust
   manifold for them too; the bolts, hand-hole covers, filters and damper are engdetail.js's. See castings.js.
   ==========================================================================*/
(function(){
  var dsl=function(c){ return c.dsl; };
  castReg("twoCase", "detroit", dsl, function(B, c, F){
    var b=c.bore, R=c.caseR, h=c.bankLen/2, w=c.caseW/2;
    castRow(B, F, "crank", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:-h, cut:0.15*b, y:[-1.05*R,-0.12*b,0.12*b,0.95*R], z:[-w,w], sliceX:function(q){ return [-q,q]; }, frontX:[0,0.12*b,0.45*b], rearX:[0,0.12*b,0.30*b]});
    castPut(B, F, "tail", {k:b, mat:c.blockKey, at:[-h-0.15*b,0,0], to:{y:[-1.08*R,0,1.0*R], z:[-w,w]}});
    castPut(B, F, "front", {k:b, at:[h+0.15*b,0,0], to:{y:[-1.0*R,-0.66*b,0.66*b,0.90*R], z:[-w,w]}});
  });
  castReg("twoBank", "detroit", dsl, function(B, c, F){
    var b=c.bore, H=c.y1-c.y0, a0=c.airLo-c.y0, a1=c.airHi-c.y0;
    castRow(B, F, "bank", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, cut:0.22*b, at:[c.y0,0], y:[0,0.41*a0,a0,a1,H-0.12*b,H],
      sliceX:function(q){ return [-q,-0.30*b,0.30*b,q]; }, frontX:[0,0.16*b,0.30*b], rearX:[0,0.08*b,0.22*b]});
  });
  castReg("twoHead", "detroit", dsl, function(B, c, F){
    var b=c.bore, x0=-c.bankLen/2+0.01*b, o={k:b, sz:c.zs, n:c.per, pitch:c.bspace, x0:x0, cut:0.20*b};
    castRow(B, F, "head", Object.assign({mat:c.headKey, at:[c.y1,0], sliceX:function(q){ return [-q,-0.36*b,0.36*b,q]; }, frontX:[0,0.12*b,0.26*b], rearX:[0,0.10*b,0.20*b]}, o));
    castRow(B, F, "cover", Object.assign({at:[c.y1+0.545*b,0], sliceX:function(q){ return [-q,q]; }, frontX:[0,0.20*b], rearX:[0,0.17*b]}, o));
  });
  castReg("twoBlow", "detroit", dsl, function(B, c, F){
    var b=c.bore, h=c.len/2, n=Math.max(2, Math.round(c.len/(1.05*b))), L=0.14*b+0.22*h;
    castRow(B, F, "blow", {k:b, n:n, pitch:c.len/n, x0:-h, at:[c.y,c.z], sliceX:function(q){ return [-q,q]; }});
    castPut(B, F, "blowGear", {k:b, sx:-1, at:[-h-0.18*b,c.y,c.z], to:{x:[0,0.42*L,0.42*L+0.12*b,L]}});
  });
})();
