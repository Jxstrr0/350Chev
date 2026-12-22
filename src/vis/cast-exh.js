/* ===========================================================================
   7i8. CAST EXHAUST MANIFOLDS, OUTLETS, HEAT SHIELD (tools/castings/exh.py), every four-stroke with cast_log or cast_tubular.
   Drawn in the bank's frame (exhaust.js). c: portY, exhZ, zs, tub (the tubular kind), outs: the x of every outlet, turbo,
   stack: the pipes stand up out of the log, so no outlets. See castings.js.
   ==========================================================================*/
castReg("hflange", "exh", function(){ return true; }, function(B, c, F){   /* the plate a tubular header's pipe is welded to, one a port */
  castPut(B, F, "hflange", {k:c.bore, sz:c.zs, at:[c.x,c.portY,c.exhZ]});
});
castReg("manifold", "exh", function(){ return true; }, function(B, c, F){
  var b=c.bore, L=c.bankLen, x0=-L/2+c.bspace/2, sg=c.zs, log=c.exhZ+sg*b*0.34, i, seg, best=null;
  castRow(B, F, c.tub?"tub":"log", {k:b, sz:sg, n:c.per-1, pitch:c.bspace, x0:x0, at:[c.portY,c.exhZ], sliceX:function(h){ return [-h,-h+0.30*b,h-0.30*b,h]; }});
  for(i=0;i<c.outs.length&&!c.stack;i++) castPut(B, F, c.turbo?"turboNeck":"outlet", {k:b, sz:sg, at:[c.outs[i],c.portY,log]});
  /* the shield covers the longest run between outlets, so the ports and the outlet beside it show */
  seg=[-L*0.42].concat(c.outs, [L*0.42]);
  for(i=1;i<seg.length;i++){ var u=seg[i-1]+(i>1?0.36*b:0), v=seg[i]-(i<seg.length-1?0.36*b:0); if(!best || v-u>best[1]-best[0]) best=[u,v]; }
  var h=(best[1]-best[0])/2, m=(best[0]+best[1])/2, s;
  if(h<0.45*b) return;
  castPut(B, F, "shield", {k:b, sz:sg, at:[m,c.portY,c.exhZ], to:{x:[-h,-h+0.30*b,h-0.30*b,h]}});
  for(s=-1;s<=1;s+=2) B.hw("hex", m+s*(h-0.45*b), c.portY+0.338*b, c.exhZ+sg*0.30*b, 0,0,0, b*0.085);
});
