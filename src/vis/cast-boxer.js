/* ===========================================================================
   7i5. BOXER BLOCK AND BOXER INTAKES (tools/castings/boxer.py): the crankcase in its two bolted halves, the cylinders either side of
   it, the round bell-housing flange and the oil separator's plate of every flat engine, its plenum on two feet, its carburettor
   manifold and its standing throttle bodies. The banks are drawn in their own frame (bank.js): y outward, z down. See castings.js.
   ==========================================================================*/
(function(){
  var flat=function(c){ return !!c.L.boxer; }, ROOF=0.70, SPLIT=0.80;   /* the block's roof and the top of its split line, in bores (boxer.py) */
  castReg("case", "boxer", flat, function(B, c, F){
    var b=c.bore, r0=-c.bankLen/2;
    castRow(B, F, "case", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:r0, sliceX:function(h){ return [-h,h]; }, frontX:[0,0.11*b,0.42*b,0.59*b], rearX:[0,0.04*b,0.07*b,0.13*b]});
    castPut(B, F, "bell", {k:b, mat:c.blockKey, at:[r0-0.13*b,0,0]});
    castPut(B, F, "breather", {k:b, at:[r0+0.72*b,SPLIT*b,0]});
  });
  castReg("bank", "boxer", flat, function(B, c, F){
    var b=c.bore, H=c.barrelH, fp=0.42*H, i, s;
    castRow(B, F, "bank", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:-c.bankLen/2, cut:0.215*b, at:[c.skirt,0], y:[0,fp-0.25*b,fp+0.25*b,H-0.18*b,H],
      sliceX:function(h){ return [-h,-0.26*b,0.26*b,h]; }, frontX:[0,0.11*b,0.36*b,0.46*b], rearX:[0,0.10*b,0.12*b,0.215*b]});
    for(i=0;i<c.per;i++) for(s=-1;s<=1;s+=2)                              /* the freeze plugs, pressed into their bosses: only their faces show */
      B.add("steel", DISC(b*0.155), c.bspace*(i+0.5)-c.bankLen/2, c.skirt+fp, s*0.840*b, 0,s<0?PI:0,0);
  });
  castReg("plenum", "boxer", flat, function(B, c, F){
    var b=c.bore, e=0.25*b, n=Math.max(1,Math.round((c.len-2*e)/(1.12*b))), y0=ROOF*b, y1=c.y-c.h/2+0.03*b, s;
    castRow(B, F, "plen", {k:b, mat:"anod", n:n, pitch:(c.len-2*e)/n, x0:-c.len/2+e, at:[c.y,0], y:[-c.h/2,-0.05*b,0.05*b,c.h/2], z:[-c.w/2,c.w/2], sliceX:function(h){ return [-h,-0.07*b,0.07*b,h]; }});
    castPut(B, F, "throttle", {k:b, at:[c.len/2-0.025*b,c.y,0]});
    for(s=-1;s<=1;s+=2) castPut(B, F, "post", {k:b, at:[s*c.len*0.30,0,s*0.34*b], to:{y:[y0,y0+0.10*b,y1-0.10*b,y1]}});
  });
  castReg("carb", "boxer", flat, function(B, c, F){
    var b=c.bore, L=c.bankLen*0.40, q=L-0.53*b;
    castPut(B, F, "carbBase", {k:b, at:[0,c.y,0], to:{x:[-L,-q,-0.5*b,0.5*b,q,L]}});
  });
  castReg("stack", "boxer", flat, function(B, c, F){
    var b=c.bore;
    castPut(B, F, "stack", {k:b, at:[c.x,c.y,c.z]});
    castPut(B, F, "bellmouth", {k:b, at:[c.x,c.y+0.39*b,c.z]});
    B.add("malu", TOR(b*0.306, b*0.029, 7, 24, 2.2), c.x, c.y+0.645*b, c.z, PI/2,0,0);
  });
})();
