/* ===========================================================================
   7i1. PUSHROD HEADS AND ROCKER COVERS (tools/castings/ohv.py): every layout with two-valve cam-in-block heads, spark ignition.
   Drawn in the bank's own frame (bank.js): x along the bank, z out to the exhaust side. See castings.js.
   ==========================================================================*/
(function(){
  var on=function(c){ return c.pushrod && !c.diesel; };
  castReg("head", "ohv", on, function(B, c, F){
    var b=c.bore, L=c.bankLen*0.505, r=L-c.bankLen/2, f=c.bankLen/2+L-c.per*c.bspace;
    castRow(B, F, "head", {k:b, mat:c.headKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.headY,0], sliceX:function(h){ return [-h,-0.32*b,0.32*b,h]; },
      frontX:[0,0.13*b,f-0.102*b,f], rearX:[0,r*0.5,r*0.6,r], rearHw:false});   /* the first slice already has the bolt on that seam */
  });
  castReg("cover", "ohv", on, function(B, c, F){
    var b=c.bore, L=c.covL*1.03, e=0.232*b;
    castRow(B, F, "cover", {k:b, mat:"wrinkle", sz:c.zs, n:c.per, pitch:(L-2*e)/c.per, x0:-L/2+e, at:[c.covY,0], sliceX:function(h){ return [-h,-0.12*b,0.12*b,h]; }});
  });
})();
