/* ===========================================================================
   7i2. V BLOCKS AND V INTAKES (tools/castings/vee.py): the crankcase, water jackets, bell-housing flange, mount pads and timing
   cover of every V, its cast plenum and its single-plane carburettor manifold. See castings.js.
   ==========================================================================*/
(function(){
  var vee=function(c){ return !!c.L.vee; };
  castReg("case", "vee", vee, function(B, c, F){
    var b=c.bore, r0=-c.bankLen/2, y0=c.caseBot+0.16*b, y1=0.10*b, f=0.59*b, s;
    castRow(B, F, "case", {k:b, mat:c.blockKey, n:c.per, pitch:c.bspace, x0:r0, y:[c.caseBot,y0,y1,c.caseTop], sliceX:function(h){ return [-h,h]; },
      frontX:[0,0.11*b,f-0.17*b,f], rearX:[0,0.04*b,0.07*b,0.13*b]});
    castPut(B, F, "bell", {k:b, mat:c.blockKey, at:[r0-0.13*b,0,0], to:{y:[c.caseBot-0.10*b, c.caseBot, 0, c.caseTop+0.44*b]}});
    var mx=r0+c.bspace*(Math.floor((c.per-1)/2)+0.5);                    /* the mount goes in the middle of a panel */
    for(s=-1;s<=1;s+=2) castPut(B, F, "mount", {k:b, mat:c.blockKey, sz:s, at:[mx, c.caseBot+(c.caseTop-c.caseBot)*0.45, s*1.24*b]});
    /* the lettering goes in the rear panel, above and below the bead across it: size mark on -Z, casting number on +Z (none on a single: its mount is there) */
    var pn=function(t){ return {x:r0+c.bspace/2, y:lerp(y0,y1,t), z:1.217*b}; };
    return {mark:c.per>1 && Object.assign(pn(0.67),{w:0.76*b, h:0.19*b}), castNo:c.per>1 && pn(0.31)};
  });
  castReg("bank", "vee", vee, function(B, c, F){
    var b=c.bore, H=c.barrelH, fp=0.42*H, r0=-c.bankLen/2, i;
    castRow(B, F, "bank", {k:b, mat:c.blockKey, sz:c.zs, n:c.per, pitch:c.bspace, x0:r0, at:[c.skirt,0], y:[0,fp-0.26*b,fp+0.26*b,H-0.18*b,H],
      endY:[0,0.5*b,0.74*b,H-0.55*b,H], sliceX:function(h){ return [-h,-0.26*b,0.26*b,h]; }, frontX:[0,0.11*b,0.36*b,0.46*b], rearX:[0,0.010*b,0.012*b,0.02*b]});
    for(i=0;i<c.per;i++) B.add("steel", CYL(b*0.152,b*0.152,b*0.03,DET>=2?20:14,false,2.6), r0+c.bspace*(i+0.5), c.skirt+fp, c.zs*0.772*b, PI/2,0,0);   /* the freeze plug, pressed into its counterbore */
  });
  castReg("front", "vee", vee, function(B, c, F){
    var b=c.bore;
    castPut(B, F, "front", {k:b, at:[c.bankLen/2,0,0], to:{y:[c.tBot,-0.36*b,0.36*b,c.tTop-0.34*b,c.tTop]}});
  });
  castReg("plenum", "vee", vee, function(B, c, F){
    var b=c.bore, e=0.25*b, n=Math.max(1,Math.round((c.len-2*e)/(1.12*b)));
    castRow(B, F, "plen", {k:b, mat:"anod", n:n, pitch:(c.len-2*e)/n, x0:-c.len/2+e, at:[c.y,0], y:[-c.h/2,-0.05*b,0.05*b,c.h/2], z:[-c.w/2,c.w/2], sliceX:function(h){ return [-h,-0.07*b,0.07*b,h]; }});
    castPut(B, F, "throttle", {k:b, at:[c.len/2-0.025*b,c.y,0]});
  });
  castReg("carb", "vee", vee, function(B, c, F){
    var b=c.bore, L=c.bankLen*0.40, q=L-0.53*b;
    castPut(B, F, "carbBase", {k:b, at:[0,c.y,0], to:{x:[-L,-q,-0.5*b,0.5*b,q,L]}});
  });
})();
