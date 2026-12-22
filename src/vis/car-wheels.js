/* ---------------------------------------------------------------------------
   WHEELS (Full / Ultra): real spokes and a round-shouldered tyre. models/car-wheels.glb holds one slice of each wheel style (made by
   tools/cars/wheels.py): a spoke with its share of the hub and the rim, in rim radii, with a baked shade. sc_rim2 repeats it round and
   turns the lip, the barrel, the nuts and a bead lock in code, so one file does every size. Until the file lands, and always on
   Lite, sc_rimGeo's flat wheel is used.
   -------------------------------------------------------------------------*/
var SCW={ g:null, meta:null, asked:false };
function sc_rimsReady(){
  if(GFX==="lite") return false;
  if(!SCW.asked){ SCW.asked=true; engFile("models/car-wheels.glb", function(list){ var g={}, meta={};
    list.forEach(function(o){ g[o.userData.name||o.name]=sc_bodyGeo(o); if(o.userData.meta) meta=o.userData.meta; }); SCW.meta=meta; SCW.g=g; SCB.n++; }, function(){}); }
  return !!SCW.g;
}
/* a shape turned round the axle from (radius, height) pairs */
function sc_turn(p, seg){ return new THREE.LatheGeometry(p.map(function(q){ return new THREE.Vector2(q[0], q[1]); }), seg); }
function sc_rim2(R, w, style, brk){
  var g=SCW.g[style]?style:"road", T=SCW.meta[g], key="r2"+[R,w].map(r3).join("_")+g+(brk?"b":""); if(SC.geo[key]) return SC.geo[key];
  var hw=w/2, deep=(style==="weld"||style==="bead"||style==="star")?clamp((hw-0.12)*0.6,0,0.07):0, y=hw*0.93-deep, parts=[], i, I=new THREE.Matrix4();
  for(i=0;i<T.n;i++) parts.push({g:SCW.g[g], m:sc_M(0,y,0, 0,i*TAU/T.n,0, R,R,R)});
  parts.push({g:sc_turn([[R*0.93,y-R*0.26],[R*0.945,y-R*0.12],[R*0.945,hw*0.93-0.012],[R*0.965,hw*0.93-0.001],[R*1.0,hw*0.93+0.003],[R*1.04,hw*0.93+0.001],[R*1.058,hw*0.93-0.008],[R*1.05,hw*0.93-0.02]], 48), m:I});
  if(T.r>0 && brk) for(i=0;i<5;i++){ var a=(i+0.5)*TAU/5; parts.push({g:sc_nut(), m:sc_M(Math.cos(a)*T.r*R, y+T.y*R+0.008, Math.sin(a)*T.r*R)}); }
  if(style==="bead"){   /* the bead lock: a flat ring over the tyre's edge and its bolts */
    parts.push({g:sc_turn([[R*0.92,hw*0.94],[R*0.93,hw+0.012],[R*1.08,hw+0.012],[R*1.1,hw+0.004],[R*1.1,hw*0.92]], 48), m:I});
    for(i=0;i<16;i++){ var b=i*TAU/16; parts.push({g:sc_nut(), m:sc_M(Math.cos(b)*R*1.01, hw+0.014, Math.sin(b)*R*1.01, 0,0,0, 0.8,0.5,0.8)}); } }
  var inL=[{g:sc_turn([[R*0.955,-hw*0.88],[R*0.9,-hw*0.55],[R*0.9,y-R*0.3],[R*0.94,y-R*0.1]], 40), m:I}], back=new THREE.CircleGeometry(R*0.93, 24);
  back.rotateX(-PI/2); back.translate(0, -hw*0.3, 0); inL.push({g:back, m:I});
  var d0=Math.min(hw*0.28, y-R*0.5);
  if(brk){ inL.push({g:sc_turn([[R*0.3,d0+0.03],[R*0.42,d0+0.03],[R*0.43,d0],[R*0.8,d0],[R*0.8,d0-0.026]], 40), m:I}); }
  else { var hub=new THREE.CylinderGeometry(R*0.26, R*0.26, hw*0.9, 12, 1, true); hub.translate(0, y-hw*0.5, 0); inL.push({g:hub, m:I}); }
  return (SC.geo[key]={rim:mergeGeos(parts), inner:mergeGeos(inL)});
}
function sc_nut(){ return SC.geo.nut2||(SC.geo.nut2=new THREE.CylinderGeometry(0.0085,0.0095,0.022,6)); }
/* tyre: bead, bulging sidewall, rounded shoulder, a slightly crowned tread; road tyres get three grooves (tread) */
function sc_tyre2(r, w, R, tread){
  var key="t2"+[r,w,R].map(r3).join("_")+(tread?"t":""); if(SC.geo[key]) return SC.geo[key];
  var hw=w/2, s=r-R, rs=Math.min(0.05, s*0.34, hw*0.5), h=[[R*1.03,0.86*hw],[R+s*0.10,0.93*hw],[R+s*0.24,0.985*hw],[R+s*0.42,1.0*hw],[R+s*0.62,0.985*hw]], i, n=5, p;
  for(i=0;i<=n;i++){ var a=i/n*PI/2*0.94; h.push([r-0.004-rs+rs*Math.sin(a), hw*0.965-rs+rs*Math.cos(a)]); }
  if(tread){ var gw=Math.min(0.006, w*0.025), d=0.007; [0.5,0].forEach(function(f){ var c=hw*f, q=r-0.002*f; h.push([q,c+gw+0.001],[q-d,c+gw]); if(f) h.push([q-d,c-gw],[q,c-gw-0.001]); }); }
  else h.push([r, hw*0.3]);
  p=h.concat(h.slice().reverse().map(function(q){ return [q[0],-q[1]]; }));
  return (SC.geo[key]=sc_turn(p.reverse(), 56));
}
/* wheel paint of its own: the spokes carry a baked shade (sc_shade) */
var SCW_MAT={ alu:"rimA", rimBlack:"rimK", chrome:"rimC" };
