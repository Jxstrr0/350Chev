/* ===========================================================================
   7i7. OIL PANS (tools/castings/pan.py): pressed steel (wet sump), finned aluminium with its kickout (baffled), the shallow machined tray (dry).
   y runs down from the pan rail. c: panTop, panH, caseW, oil. See castings.js.
   ==========================================================================*/
castReg("pan", "pan", function(){ return true; }, function(B, c, F){
  var b=c.bore, H=c.panH, w=c.caseW*0.43, L=c.bankLen, x0=-L/2, end=L*0.47, kind=c.oil==="dry"?"dry":c.oil==="baffled"?"cast":"steel";
  var y=kind==="dry" ? undefined : [-H,-H+0.18*b,-0.30*b,0], cut=0.30*b+L/2-end;
  castRow(B, F, kind, {k:b, mat:c.panKey, n:c.per, pitch:c.bspace, x0:x0, at:[c.panTop,0], y:y, z:[-w,-w+0.26*b,w-0.26*b,w], cut:cut,
    sliceX:function(h){ return [-h,h]; }, frontX:[0,0.04*b,end-x0-c.per*c.bspace], rearX:[0,0.04*b,0.30*b]});
  if(kind==="cast") castPut(B, F, "kick", {k:b, mat:c.panKey, at:[-L*0.16,c.panTop,0], to:{x:[-L*0.25,-L*0.25+0.14*b,L*0.25-0.30*b,L*0.25], y:[-H,-H+0.40*b], z:[w,w+0.40*b]}});
});
