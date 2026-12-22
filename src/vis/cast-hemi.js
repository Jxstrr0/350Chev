/* ===========================================================================
   7i6. BILLET HEMI HEADS AND COVERS (tools/castings/hemi.py): milled from solid, every layout. The cover wears the cover paint, with a bare
   machined rail along its crown for the plug tubes. Drawn in the bank's own frame (bank.js). See castings.js.
   ==========================================================================*/
(function(){
  var on=function(c){ return c.head==="billet_hemi"; };
  castReg("head", "hemi", on, function(B, c, F){
    var b=c.bore, r=c.bankLen*0.505, f=r+c.bankLen/2-c.per*c.bspace;
    castRow(B, F, "head", {k:b, mat:c.headKey==="calu"?"malu":c.headKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.headY,0], sliceX:function(h){ return [-h,-0.36*b,0.36*b,h]; },
      cut:0.262*b-(r-c.bankLen/2), frontX:[0,0.10*b,f-0.122*b,f], rearX:[0,0.10*b,0.14*b,0.262*b], rearHw:false});   /* the first slice already has the stud on that seam */
  });
  castReg("cover", "hemi", on, function(B, c, F){
    var b=c.bore, r=c.covL*0.52, f=r+c.bankLen/2-c.per*c.bspace, o={k:b, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, cut:0.253*b-(r-c.bankLen/2)};
    castRow(B, F, "cover", Object.assign({mat:"wrinkle", at:[c.covY,0], sliceX:function(h){ var q=0.72*h; return [-h,-q-0.11*b,-q+0.11*b,q-0.11*b,q+0.11*b,h]; },
      frontX:[0,f-0.233*b,f], rearX:[0,0.02*b,0.253*b]}, o));
    castRow(B, F, "rail", Object.assign({at:[c.covY+0.725*b,0], sliceX:function(h){ return [-h,-0.22*b,0.22*b,h]; }, frontX:[0,f-0.27*b], rearX:[0,0.01*b]}, o));
  });
})();
