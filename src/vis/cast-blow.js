/* ===========================================================================
   7i9. SUPERCHARGER CASES (tools/castings/blow.py): the Roots and the screw on a V or beside an inline. Slots, asked in intake.js:
   "blower" the case and its nose. c: screw, x, y, z (its middle), len, w, h, foot (a V: it stands on the manifold).
   "bloLid" the ribbed lid. c: x, y (what it sits on), z, len, w, tall.   "bloBase" the low manifold under one on a V. c: y (its middle), len, w.   "bloHat" the injector hat of a Roots. c: x, y, z. See castings.js.
   ==========================================================================*/
(function(){
  var any=function(){ return true; };
  castReg("blower", "blow", any, function(B, c, F){
    var b=c.bore, h=c.len/2, n=c.screw?"screw":"roots";
    castPut(B, F, n, {k:b, at:[c.x,c.y,c.z], hw:c.foot, to:{x:[-h,-h+0.12*b,h-0.12*b,h]}});
    castPut(B, F, n+"Nose", {k:b, at:[c.x+h,c.y,c.z]});
  });
  castReg("bloLid", "blow", any, function(B, c, F){
    var b=c.bore, h=c.len/2, t=c.tall;
    castPut(B, F, "lid", {k:b, at:[c.x,c.y,c.z], to:{x:[-h,-h+0.24*b,h-0.24*b,h], y:t<0.2*b ? [-0.03*b,0,t-0.02*b,t] : [0,0.055*b,t-0.10*b,t], z:[-c.w/2,c.w/2]}});
  });
  castReg("bloBase", "blow", any, function(B, c, F){
    var b=c.bore, h=c.len/2;
    castPut(B, F, "base", {k:b, at:[0,c.y,0], to:{x:[-h,-h+0.24*b,h-0.24*b,h], z:[-c.w/2,c.w/2]}});
  });
  castReg("bloHat", "blow", any, function(B, c, F){ castPut(B, F, "hat", {k:c.bore, at:[c.x,c.y,c.z]}); });
})();
