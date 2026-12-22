/* ===========================================================================
   7i5. SINGLE-CAM HEADS, CAM COVERS AND BELT CASES (tools/castings/sohc.py): every layout with one overhead cam a bank, petrol or diesel.
   Drawn in the bank's own frame (bank.js): x along the bank, z out to the exhaust side. See castings.js.
   ==========================================================================*/
(function(){
  var on=function(c){ return c.sohc; };
  castReg("head", "sohc", on, function(B, c, F){
    var b=c.bore, r=c.bankLen*0.505, f=r+c.bankLen/2-c.per*c.bspace;
    castRow(B, F, "head", {k:b, mat:c.headKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.headY,0], sliceX:function(h){ return [-h,-0.33*b,0.33*b,h]; },
      cut:0.262*b-(r-c.bankLen/2), frontX:[0,0.10*b,f-0.122*b,f], rearX:[0,0.10*b,0.14*b,0.262*b], rearHw:false});   /* the first slice already has the bolt on that seam */
  });
  castReg("cover", "sohc", on, function(B, c, F){
    var b=c.bore, r=c.covL*0.52, f=r+c.bankLen/2-c.per*c.bspace;
    castRow(B, F, "cover", {k:b, mat:"wrinkle", sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.covY,0], sliceX:function(h){ return [-h,-0.36*b,0.36*b,h]; },
      cut:0.253*b-(r-c.bankLen/2), frontX:[0,0.10*b,f-0.113*b,f], rearX:[0,0.10*b,0.14*b,0.253*b], rearHw:false});
  });
  /* a boxer's two cases cross at the crank: one stands a hair proud, so their faces do not flicker */
  castReg("camcase", "sohc", on, function(B, c, F){
    var b=c.bore, y0=0.40*b, y1=c.camY-0.442*b, m=lerp(y0,y1,0.41);
    castPut(B, F, "camcase", {k:b, sz:c.zs, at:[c.bankLen/2+(c.zs<0?0.003*b:0),0,0], to:{y:[c.tcBot,y0,m-0.20*b,m+0.20*b,y1,c.tcTop]}});
  });
})();
