/* ===========================================================================
   7i3. INLINE BLOCK AND INLINE INTAKES (tools/castings/inline.py): the crankcase, water jacket, bell-housing flange and mount pads
   of every single-bank four-stroke, the timing cover of a cam-in-block one, its cast plenums, carburettor log and individual
   throttle bodies. The intakes sit on the -Z flank, so their plenums, made with +z towards the head, need no
   turning; the throttle bodies are made outward from the head and are mirrored. See castings.js.
   ==========================================================================*/
(function(){
  var inl=function(c){ return !c.L.vee && !c.L.boxer; };
  castReg("case", "inline", inl, function(B, c, F){
    var b=c.bore;
    castBlock(B, F, c, {y:[c.caseBot,c.caseBot+0.18*b,c.caseTop-0.45*b,c.caseTop], bellTop:0.43, mount:[(c.caseBot+c.caseTop)/2, 0.955*b]});
    /* the lettering goes in the rear panel under its arch: size mark on -Z (above the starter), casting number on +Z (none on a single: its mount is there) */
    var pn=function(y){ return {x:(c.bspace-c.bankLen)/2, y:y, z:0.968*b}; };
    return {mark:c.per>1 && Object.assign(pn(-0.10*b),{w:0.72*b, h:0.18*b}), castNo:c.per>1 && pn(-0.30*b)};
  });
  castReg("bank", "inline", inl, function(B, c, F){
    var b=c.bore, H=c.barrelH, fp=0.42*H, i, s;
    castJacket(B, F, c, [0,0.18*b,fp-0.26*b,fp+0.26*b,H-0.40*b,H]);
    for(i=0;i<c.per;i++) for(s=-1;s<=1;s+=2)                             /* the freeze plugs, pressed into their bosses: only their faces show */
      B.add("steel", DISC(b*0.155), c.bspace*(i+0.5)-c.bankLen/2, c.skirt+fp, s*0.883*b, 0,s<0?PI:0,0);
  });
  castReg("front", "inline", inl, function(B, c, F){
    var b=c.bore;
    castPut(B, F, "front", {k:b, at:[c.bankLen/2,0,0], to:{y:[-0.62*b,-0.36*b,0.36*b,0.60*b,c.tTop]}});
  });
  castReg("plenum", "inline", inl, function(B, c, F){
    var b=c.bore, dr=c.drum, e=(dr?0.42:0.25)*b, n=Math.max(1,Math.round((c.len-2*e)/((dr?0.90:1.12)*b))), h=c.h/2, w=c.w/2;
    castRow(B, F, dr?"drum":"log", {k:b, mat:"anod", n:n, pitch:(c.len-2*e)/n, x0:-c.len/2+e, at:[c.y,c.z], y:dr?[-h,-0.06*b,0.06*b,h]:[-h,-0.07*b,0.03*b,h], z:[-w,w],
      sliceX:dr?function(q){ return [-q,-0.07*b,0.07*b,q]; }:function(q){ return [-q,0.08*b-q,q-0.08*b,q]; }});
    if(c.tb) castPut(B, F, "throttle", {k:b, at:[c.len/2-(dr?0.06:0.025)*b,c.y,c.z]});
  });
  castReg("carb", "inline", inl, function(B, c, F){
    var b=c.bore, L=c.bankLen*0.40, g=c.logY-c.y;
    castPut(B, F, "carbLog", {k:b, at:[0,c.y,c.z], to:{x:[-L,0.45*b-L,-0.7*b,0.7*b,L-0.45*b,L], y:[g-0.17*b,g+0.20*b,-0.10*b,0]}});
  });
  castReg("itb", "inline", inl, function(B, c, F){
    var b=c.bore;
    castPut(B, F, "itb", {k:b, sz:-1, at:[c.x,c.y,c.z]});
    if(c.asp==="na") castPut(B, F, "horn", {k:b, sz:-1, at:[c.x,c.y,c.z-0.39*b]});   /* boosted ones sit in a sealed box */
  });
})();
