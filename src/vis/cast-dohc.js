/* ===========================================================================
   7i4. TWIN-CAM HEADS, CAM COVERS AND CHAIN CASES (tools/castings/dohc.py): every layout with twin overhead cams, petrol or diesel.
   Drawn in the bank's own frame (bank.js): x along the bank, z out to the exhaust side. See castings.js.
   ==========================================================================*/
(function(){
  var on=function(c){ return c.dohc; };
  castReg("head", "dohc", on, function(B, c, F){
    var b=c.bore, r=c.bankLen*0.505, f=r+c.bankLen/2-c.per*c.bspace;
    castRow(B, F, "head", {k:b, mat:c.headKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.headY,0], sliceX:function(h){ return [-h,-0.36*b,0.36*b,h]; },
      cut:0.262*b-(r-c.bankLen/2), frontX:[0,0.10*b,f-0.122*b,f], rearX:[0,0.10*b,0.14*b,0.262*b]});
  });
  castReg("cover", "dohc", on, function(B, c, F){
    var b=c.bore, r=c.covL*0.52, f=r+c.bankLen/2-c.per*c.bspace;
    castRow(B, F, "cover", {k:b, mat:"wrinkle", sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, at:[c.covY,0], sliceX:function(h){ return [-h,-0.33*b,0.33*b,h]; },
      cut:0.253*b-(r-c.bankLen/2), frontX:[0,f-0.233*b,f], rearX:[0,0.02*b,0.253*b]});
  });
  /* the two cases of a vee or a boxer cross at the crank: one stands a hair proud, so their faces do not flicker */
  castReg("camcase", "dohc", on, function(B, c, F){
    var b=c.bore, y0=0.40*b, y1=c.camY-0.522*b, m=lerp(y0,y1,0.62);
    castPut(B, F, "camcase", {k:b, sz:c.zs, at:[c.bankLen/2+(c.zs<0?0.003*b:0),0,0], to:{y:[c.tcBot,y0,m-0.18*b,m+0.18*b,y1,c.tcTop]}});
  });
})();
