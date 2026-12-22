/* ===========================================================================
   7i8. ROTARY HOUSINGS (tools/castings/rotary.py): the rotor housings, the side housings between and at the ends of them with the
   heads of the tension bolts, the inlet flange along the side housings (or a stub on each rotor housing with peripheral ports) and
   the front cover. Asked for once by buildRotaryMesh (engine.js), whose own pumps, plugs and pipes hang on these. See castings.js.
   ==========================================================================*/
castReg("rotary", "rotary", function(){ return true; }, function(B, c, F){
  var b=c.bore, h=c.rw/2, p=c.plateT/2, y=[-c.Hh,c.Hh], z=[-c.Hw,c.Hw], i, x;
  var wide=function(w, r){ return {x:[-w,-w+r*b,w-r*b,w], y:y, z:z}; };
  var side=function(part, x, sx){ castPut(B, F, part, {k:b, mat:c.sideKey, sx:sx, at:[x,0,0], to:wide(p, 0.095)}); };
  for(i=0;i<c.n;i++){
    x=c.rx(i);
    setZone(2); castPut(B, F, "housing", {k:b, mat:"calu", at:[x,0,0], to:wide(h, 0.105)});
    if(c.port==="peri") castPut(B, F, "peri", {k:b, mat:"calu", at:[x,c.portY,-c.portZ]});
    else { setZone(3); castPut(B, F, "rail", {k:b, at:[x,c.portY,-c.portZ], to:{x:[-c.bspace/2,0.13*b-c.bspace/2,c.bspace/2-0.13*b,c.bspace/2]}}); }
  }
  setZone(3);
  for(i=1;i<c.n;i++) side("plate", c.px(i), 1);
  side("plateEnd", c.px(c.n), 1); side("plateEnd", c.px(0), -1);
  setZone(7); castPut(B, F, "cover", {k:b, at:[c.stackLen/2,-0.04*c.Hh,0], to:{y:y, z:z}});
});
