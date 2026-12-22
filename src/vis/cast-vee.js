/* ===========================================================================
   7i2. V BLOCKS AND V INTAKES (tools/castings/vee.py): the crankcase, water jackets, bell-housing flange, mount pads and timing
   cover of every V, its cast plenum and its single-plane carburettor manifold. See castings.js.
   ==========================================================================*/
(function(){
  var vee=function(c){ return !!c.L.vee; };
  castReg("case", "vee", vee, function(B, c, F){
    var b=c.bore, y0=c.caseBot+0.16*b, y1=0.10*b;
    castBlock(B, F, c, {y:[c.caseBot,y0,y1,c.caseTop], bellTop:0.44, mount:[lerp(c.caseBot,c.caseTop,0.45), 1.24*b]});
    /* the lettering goes in the rear panel, above and below the bead across it: size mark on -Z, casting number on +Z (none on a single: its mount is there) */
    var pn=function(t){ return {x:(c.bspace-c.bankLen)/2, y:lerp(y0,y1,t), z:1.217*b}; };
    return {mark:c.per>1 && Object.assign(pn(0.67),{w:0.76*b, h:0.19*b}), castNo:c.per>1 && pn(0.31)};
  });
  castReg("bank", "vee", vee, function(B, c, F){
    var b=c.bore, H=c.barrelH, fp=0.42*H, r0=-c.bankLen/2, i;
    castJacket(B, F, c, [0,fp-0.26*b,fp+0.26*b,H-0.18*b,H]);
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
