/* ---------------------------------------------------------------------------
   SALT CARS, THE REAL BODIES (Full / Ultra): the streamliner (chisel or needle nose), the belly tank and the '32 roadster as modelled
   files (models/car-linerc, linern, tank and deuce.glb, made by tools/cars/salt.py; docs/CARS.md), with the modelled driver, supercharger
   and turbo the drag cars use. salt-cars.js asks sb_body() for each car: null until the files are in and always on Lite, and then it
   draws its own plain shapes. Whoever keeps a salt car builds it again when SCB.n moves on.
   -------------------------------------------------------------------------*/
var SB_FOR={ streamliner:"liner", lakester:"tank", roadster:"deuce" };
function sb_body(body, L){ return wk_body(SB_FOR[body]+(body==="streamliner"?L.nose.charAt(0):"")); }
/* the body into the bin, both sides, with its sheets of livery cut from the salt picture (SL_ATL: a sheet is named after its place there) */
function sb_dress(B, F){
  var I=new THREE.Matrix4(), k, n;
  for(k in F.parts) B.add(k, F.parts[k], I), B[k].push({g:F.parts[k], m:_scMir, mir:true});
  if(!F.sheets){ F.sheets=[]; for(n in F.decals){ var R=n.slice(0,2)==="sp"?SL_ATL.sp[+n.charAt(2)]:SL_ATL[n]; F.sheets.push(sb_sheet(F.decals[n], R, false), sb_sheet(F.decals[n], R, true)); } }
  F.sheets.forEach(function(g, i){ if(i&1) B.decal.push({g:g, m:_scMir, mir:true}); else B.add("decal", g, I); });
}
function sb_sheet(g, R, back){ var q=g.clone(), u=q.attributes.uv, i; for(i=0;i<u.count;i++) u.setXY(i, (R[0]+(back?1-u.getX(i):u.getX(i))*R[2])/SL_ATL.W, 1-(R[1]+(1-u.getY(i))*R[3])/SL_ATL.H); return q; }
/* a roll bar: a hoop across the car at x, and a brace each side to b (x, y, z) */
function sb_hoop(B, x, y0, top, hw, b){ var r=hw*0.55, s;
  for(s=-1;s<=1;s+=2){ wk_tube(B, "tube", [[x,y0,s*hw],[x,top-r,s*hw],[x,top-r*0.3,s*(hw-r*0.3)],[x,top,s*(hw-r)],[x,top,0]], 0.021, 18); if(b) slRod(B, "tube", slV(x, top-r*0.5, s*(hw-r*0.2)), slV(b[0],b[1],s*b[2]), 0.017, 8); }
}
/* the driver, helmet at (x, y), both hands on a wheel at (wx, wy). q: how wide the shoulders sit (a tank is a tight fit) */
function sb_driver(B, x, y, wx, wy, tilt, q){
  sc_gearAdd(B, sc_M(x,y,0), "helm","helmet", "visor","visor", "hans","black"); B.add("suit", sc_gear("chest"), sc_M(x,y,0, 0,0,0, 1,1,q)); sb_wheel(B, wx, wy, tilt);
  for(var s=-1;s<=1;s+=2){ wk_tube(B, "suit", [[x+0.02,y-0.25,s*0.235*q],[x+0.09,y-0.36,s*0.275*q],[lerp(x,wx,0.55),Math.min(y-0.42,wy-0.06),s*0.245*q],[wx-0.05,wy-0.01,s*0.145]], 0.046, 12, 10); B.add("black", slSph(0.047, 12, 8), sc_M(wx-0.02, wy+0.01, s*0.135)); }
}
function sb_wheel(B, x, y, tilt){ B.add("black", new THREE.TorusGeometry(0.135, 0.014, 6, 20), sc_M(x, y, 0, 0,PI/2,tilt)); B.add("satin", slBox(0.012, 0.03, 0.26, 0.004), sc_M(x, y, 0, 0,0,tilt)); }

function sb_streamliner(B, F){
  sb_dress(B, F);
  wk_driver(B, 3.20, 0.955, 0); B.add("black", slBox(1.40, 0.02, 0.44, 0.004), sc_M(3.56, 0.835, 0)); B.add("satin", slBox(0.05, 0.10, 0.26, 0.02), sc_M(3.98, 0.875, 0)); sb_wheel(B, 3.80, 0.90, 0.5);
  /* the air speed probe off the nose, a tow eye under the tail */
  var N=F.rows[F.rows.length-1][0]+0.01, y=(F.rows[F.rows.length-1][1]+F.rows[F.rows.length-1][3])/2; slRod(B, "satin", slV(N-0.05, y, 0), slV(N+0.30, y, 0), 0.007, 6);
}
function sb_lakester(B, F){
  sb_dress(B, F);
  sb_driver(B, 0.93, 1.13, 1.40, 0.92, 0.4, 0.74); B.add("black", slBox(0.10, 0.52, 0.40, 0.04), sc_M(0.80, 0.70, 0, 0,0,0.10)); B.add("black", slBox(0.46, 0.10, 0.42, 0.04), sc_M(1.04, 0.42, 0));
  B.add("satin", slBox(0.06, 0.16, 0.36, 0.02), sc_M(1.70, 0.83, 0)); slRod(B, "satin", slV(1.40,0.92,0), slV(1.70,0.80,0), 0.014, 6);
  sb_hoop(B, 0.86, 0.90, 1.345, 0.20, [0.36, 1.0, 0.16]);
}
/* the roadster from the firewall back, its frame, shell and running gear: everything but the engine, the wheels and the wing */
function sb_roadster(B, F){
  var s, i; sb_dress(B, F);
  F.meta.bars.forEach(function(q){ var y=(q[1]+q[2])/2, g=slBox(0.010, q[2]-q[1], 0.007, 0.002); [-1,1].forEach(function(s){ if(q[0]||s>0) B.add("chrome", g, sc_M(2.625-0.10*(y-0.5), y, s*q[0], 0,0,0.10)); }); });
  /* inside: floor, bench, dash with its gauges, wheel, driver, roll bar */
  B.add("black", slBox(0.14, 0.44, 0.92, 0.05), sc_M(-0.17, 0.80, 0, 0,0,0.16)); B.add("black", slBox(0.44, 0.14, 0.92, 0.05), sc_M(0.08, 0.63, 0));
  B.add("paint", slBox(0.05, 0.15, 0.90, 0.02), sc_M(0.80, 0.93, 0)); for(i=0;i<3;i++){ B.add("chrome", sc_cyl(0.042, 16), sc_M(0.772, 0.94, -0.12+i*0.12, 0,0,PI/2, 1,0.012,1)); B.add("well", new THREE.CircleGeometry(0.035, 16), sc_M(0.764, 0.94, -0.12+i*0.12, 0,-PI/2,0)); }
  sb_driver(B, 0.0, 1.245, 0.42, 1.02, 0.45, 1); slRod(B, "satin", slV(0.42,1.02,0), slV(0.80,0.86,0), 0.014, 6);
  sb_hoop(B, -0.30, 0.86, 1.485, 0.27, [-0.86, 1.0, 0.24]); B.add("black", slBox(0.07, 0.17, 0.20, 0.03), sc_M(-0.21, 1.255, 0)); slRod(B, "tube", slV(-0.29,1.20,-0.26), slV(-0.29,1.20,0.26), 0.016, 8);
  /* the chopped screen: two posts, a frame, the glass */
  B.add("pane", slBox(0.008, 0.17, 0.86, 0.003), sc_M(1.075, 1.150, 0, 0,0,0.30)); B.add("chrome", slBox(0.016, 0.014, 0.90, 0.005), sc_M(1.048, 1.238, 0));
  for(s=-1;s<=1;s+=2){ wk_tube(B, "chrome", [[1.13,1.00,s*0.462],[1.10,1.08,s*0.452],[1.048,1.240,s*0.446]], 0.010, 6, 8); B.add("satin", slBox(0.05, 0.03, 0.03, 0.008), sc_M(1.13, 1.01, s*0.465)); }
  /* crossmembers, gearbox, driveshaft tube, tank and the push bar behind */
  B.add("satin", slBox(0.09, 0.06, 0.66, 0.015), sc_M(2.62, 0.475, 0)); B.add("satin", slBox(0.07, 0.07, 0.80, 0.015), sc_M(1.42, 0.43, 0)); B.add("alu", sc_turn([[0.10,0],[0.115,0.02],[0.10,0.10],[0.075,0.34],[0.055,0.40]], 16), sc_M(1.52, 0.60, 0, 0,0,PI/2));
  slRod(B, "satin", slV(1.15,0.56,0), slV(0.10,0.35,0), 0.035, 10);
  for(s=-1;s<=1;s+=2) slRod(B, "satin", slV(-1.36,0.47,s*0.40), slV(-1.50,0.47,s*0.30), 0.02, 8); slRod(B, "satin", slV(-1.50,0.47,-0.34), slV(-1.50,0.47,0.34), 0.026, 10);
}
/* a drum brake and its backing plate, in the wheel at (x, z) */
function sb_drum(B, x, r, z, R){ var s=z<0?-1:1; B.add("cast", sc_turn([[0.03,-0.05],[R*0.98,-0.045],[R,-0.03],[R*1.03,-0.03],[R*1.03,-0.01],[R*0.97,-0.004],[R*0.97,0.05],[0.02,0.055]], 24), sc_M(x, r, z, s*PI/2,0,0)); }

/* --- the engine in the open and what shows of one, with modelled parts: called by slEngine for the pieces it does better --- */
function sb_blower(B, E, x, y, x0){
  sc_blowerKit(B, x, y-0.03, 0.74, E.screw?"bug":"hat", "alu");
  B.add("black", slBox(0.040, 0.40, 0.012, 0.004), sc_M(x0+0.07, y+0.00, 0.062, 0.06,0,0)); B.add("black", slBox(0.040, 0.40, 0.012, 0.004), sc_M(x0+0.07, y+0.00, -0.062, -0.06,0,0));
  [[0.20,0.056],[-0.24,0.090]].forEach(function(q){ B.add("satin", sc_turn([[0.0,0.026],[q[1]*0.5,0.03],[q[1]*0.9,0.026],[q[1],0.030],[q[1],-0.030],[0.0,-0.026]].reverse(), 20), sc_M(x0+0.07, y+q[0], 0, 0,0,-PI/2)); });
  return y+0.62;
}
/* an injector trumpet: h tall, standing at (x, y, z) and leaning out by a */
function sb_trumpet(B, x, y, z, a, h){ B.add("chrome", sc_turn([[0.024,0],[0.024,h*0.62],[0.030,h*0.80],[0.044,h*0.94],[0.050,h*0.955],[0.047,h*0.93],[0.034,h*0.78],[0.022,h*0.4]], 14), sc_M(x, y, z, a,0,0)); B.add("well", new THREE.CircleGeometry(0.030, 10).rotateX(-PI/2), sc_M(x, y+Math.cos(a)*h*0.72, z+Math.sin(a)*h*0.72, a,0,0)); }
/* a V8's outside: block and pan, heads, ribbed covers, front cover and pulleys, magneto and its leads. sd: both banks */
function sb_vee(B, x, y, len, per){
  var x0=x+len/2, x1=x-len/2, s, i;
  B.add("engine", slBox(len, 0.24, 0.30, 0.03), sc_M(x, y-0.26, 0)); B.add("satin", slBox(len*0.96, 0.12, 0.24, 0.04), sc_M(x, y-0.42, 0)); B.add("satin", slBox(len*0.42, 0.10, 0.22, 0.04), sc_M(x1+len*0.24, y-0.50, 0));
  B.add("alu", slBox(len*0.86, 0.10, 0.20, 0.03), sc_M(x, y-0.05, 0));
  for(s=-1;s<=1;s+=2){
    B.add("engine", slBox(len*0.98, 0.20, 0.17, 0.02), sc_M(x, y-0.18, s*0.155, s*0.72,0,0)); B.add("engine", slBox(len*0.96, 0.10, 0.17, 0.02), sc_M(x, y-0.055, s*0.245, s*0.72,0,0));
    B.add("cover", slBox(len*0.93, 0.075, 0.145, 0.028), sc_M(x, y+0.015, s*0.302, s*0.72,0,0));
    for(i=0;i<5;i++) B.add("alu", slBox(len*0.84, 0.010, 0.008, 0.002), sc_M(x, y+0.054+(2-i)*0.0165, s*(0.334+(i-2)*0.0188), s*0.72,0,0));
    B.add("chrome", sc_cyl(0.022, 12), sc_M(x1+0.10, y+0.075, s*0.325, 0,0,0, 1,0.05,1)); }
  B.add("alu", slBox(0.05, 0.30, 0.22, 0.03), sc_M(x0+0.02, y-0.22, 0));
  [[-0.34,0,0.085],[-0.12,0,0.060],[-0.02,-0.20,0.042]].forEach(function(q){ B.add("satin", sc_turn([[0,0.02],[q[2]*0.45,0.024],[q[2]*0.86,0.018],[q[2],0.022],[q[2],-0.022],[0,-0.02]].reverse(), 20), sc_M(x0+0.065, y+q[0], q[1], 0,0,-PI/2)); });
  B.add("alu", sc_turn([[0,-0.06],[0.055,-0.055],[0.065,-0.03],[0.065,0.03],[0.05,0.06],[0,0.065]], 18), sc_M(x0+0.0, y-0.02, -0.20, 0,0,-PI/2));
  /* magneto at the back of the valley, a lead to every plug */
  B.add("satin", sc_turn([[0.030,0],[0.034,0.10],[0.052,0.115],[0.054,0.17],[0.036,0.20],[0,0.205]], 16), sc_M(x1-0.01, y-0.02, 0));
  for(s=-1;s<=1;s+=2) for(i=0;i<per;i++){ var px=x0-0.07-i*((len-0.14)/Math.max(1,per-1)); wk_tube(B, "acc", [[x1-0.01,y+0.17,s*0.03],[x1-0.03,y+0.17,s*0.12],[x1+0.02+i*0.004,y+0.10-i*0.004,s*(0.24+i*0.006)],[(px+x1)/2,y-0.005,s*(0.375+i*0.004)],[px+0.02,y-0.07,s*0.345]], 0.0045, 12, 5); }
}
/* open headers for one bank of a V or flat engine: short swept pipes, or long ones joining a side pipe (to: {x, y, z}, its open end) */
function sb_headers(B, x0, len, n, y, z, s, up, to, tips){
  for(var i=0;i<n;i++){ var px=x0-0.07-i*((len-0.14)/Math.max(1,n-1)), a=[px,y,s*z];
    if(!to){ wk_tube(B, "chrome", [a,[px-0.02,y-0.025,s*(z+0.10)],[px-0.09,y+0.03,s*(z+0.19)],[px-0.22,y+up,s*(z+0.27)]], 0.025, 12, 10); B.add("well", sc_cyl(0.0235, 10), sc_rodM(slV(px-0.205,y+up-0.018,s*(z+0.26)), slV(px-0.221,y+up+0.001,s*(z+0.2706)))); if(!i||i===n-1) tips.push(slV(px-0.23,y+up+0.01,s*(z+0.275))); }
    else { var c=x0-len-0.12; wk_tube(B, "chrome", [a,[px-0.02,y-0.03,s*(z+0.08)],[lerp(px,c,0.45),lerp(y,to.y,0.55),s*lerp(z,to.z,0.75)],[c,to.y+(i&1?0.022:-0.022),s*(to.z+(i&2?0.022:-0.022))],[c-0.10,to.y+(i&1?0.012:-0.012),s*(to.z+(i&2?0.012:-0.012))]], 0.021, 18, 8); } }
  if(to){ var X=x0-len-0.20; B.add("chrome", sc_turn([[0.056,0],[0.050,0.14],[0.044,0.20],[0.044,X-to.x-0.05],[0.052,X-to.x],[0.047,X-to.x],[0.038,X-to.x-0.04]], 18), sc_M(X, to.y, s*to.z, 0,0,PI/2)); B.add("well", new THREE.CircleGeometry(0.040, 12), sc_M(to.x+0.03, to.y, s*to.z, 0,-PI/2,0)); tips.push(slV(to.x-0.03,to.y,s*to.z)); }
}
