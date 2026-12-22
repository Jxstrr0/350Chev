/* ---------------------------------------------------------------------------
   RACE GEAR (Full / Ultra): injector hats, scoops, the supercharger, parachute packs, the driver and a turbo's wheel as modelled pieces,
   all in models/car-gear.glb (made by tools/cars/gear.py; docs/CARS.md). sc_gear(name) -> geometry on its own origin, or null until the file
   is in and always on Lite: every caller keeps its plain shapes for that. Which material a piece wears is up to the caller, so a
   car gains no draw calls.
   sc_livery: the second colour painted over a race car's body, worked out in the paint's shader, so it costs no picture.
   -------------------------------------------------------------------------*/
var SCG={ g:null, asked:false };
function sc_gearReady(){
  if(GFX==="lite") return false;
  if(!SCG.asked){ SCG.asked=true; engFile("models/car-gear.glb", function(list){ var g={};
    list.forEach(function(o){ g[o.userData.name||o.name]=sc_boxUv(sc_bodyGeo(o)); }); SCG.g=g; SCB.n++; }, function(){}); }
  return !!SCG.g;
}
function sc_gear(k){ return sc_gearReady()&&SCG.g[k]||null; }
/* picture coordinates in metres from whichever side a face looks to, for the carbon weave */
function sc_boxUv(g){
  var P=g.attributes.position, N=g.attributes.normal, u=new Float32Array(P.count*2), i;
  for(i=0;i<P.count;i++){ var x=Math.abs(N.getX(i)), y=Math.abs(N.getY(i)), z=Math.abs(N.getZ(i));
    u[i*2]=x>y&&x>z?P.getZ(i):P.getX(i); u[i*2+1]=y>=x&&y>z?P.getZ(i):P.getY(i); }
  g.setAttribute("uv", new THREE.BufferAttribute(u,2)); return g;
}
/* put named pieces in the car's bins with one matrix: sc_gearAdd(B, m, "hat","paint", "hatb","alu") */
function sc_gearAdd(B, m){ for(var i=2;i<arguments.length;i+=2) B.add(arguments[i+1], sc_gear(arguments[i]), m); }
/* a blower on its manifold with a hat on top: (x, y) the manifold's foot, k its size against a 14-71. Gives back the hat's mouth */
function sc_blowerKit(B, x, y, k, hat, mat){
  sc_gearAdd(B, sc_M(x,y,0, 0,0,0, k,k,k), "blower","alu"); var h=y+0.35*k, s=Math.max(k,0.86);
  sc_gearAdd(B, sc_M(x+0.03,h,0, 0,0,0, s,s,s), hat,mat, hat+"b","alu");
  return new THREE.Vector3(x+0.12, h+0.40*s, 0);
}
/* a parachute pack hung on its launcher, facing back from (x, y, z) */
function sc_packKit(B, x, y, z, k){ sc_gearAdd(B, sc_M(x,y,z, 0,0,0, k||1,k||1,k||1), "bag","bag", "strap","paint", "tray","satin"); }
/* a plate with rounded corners, its outline in side view (wing end plates) */
function sc_plate(pts, r, t){
  var s=new THREE.Shape(), n=pts.length, i;
  function to(a, b){ var dx=b[0]-a[0], dy=b[1]-a[1], l=Math.sqrt(dx*dx+dy*dy), q=Math.min(r, l*0.45)/l; return [a[0]+dx*q, a[1]+dy*q]; }
  for(i=0;i<n;i++){ var a=pts[(i+n-1)%n], b=pts[i], c=pts[(i+1)%n], p=to(b,a), q=to(b,c); s[i?"lineTo":"moveTo"](p[0],p[1]); s.quadraticCurveTo(b[0],b[1],q[0],q[1]); }
  s.closePath(); var bv=t*0.3, g=new THREE.ExtrudeGeometry(s, {depth:t-2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv, bevelSegments:1, curveSegments:4});
  g.translate(0,0,-(t-2*bv)/2); return g;
}
/* where the finished skin is, looking along x at height y and side z (dir 1 = from the front, -1 = from behind). G: a fitted body's pieces */
function sc_skinX(G, y, z, dir){
  var best=null; z=Math.abs(z);
  ["paint","black","grille","chrome","tail","satin"].forEach(function(k){ var g=G[k]; if(!g) return; var P=g.attributes.position.array, I=g.index.array, i;
    for(i=0;i<I.length;i+=3){ var a=I[i]*3, b=I[i+1]*3, c=I[i+2]*3, d=(P[b+1]-P[a+1])*(P[c+2]-P[a+2])-(P[c+1]-P[a+1])*(P[b+2]-P[a+2]); if(Math.abs(d)<1e-9) continue;
      var u=((y-P[a+1])*(P[c+2]-P[a+2])-(P[c+1]-P[a+1])*(z-P[a+2]))/d, v=((P[b+1]-P[a+1])*(z-P[a+2])-(y-P[a+1])*(P[b+2]-P[a+2]))/d;
      if(u<0||v<0||u+v>1) continue; var x=P[a]+u*(P[b]-P[a])+v*(P[c]-P[a]); if(best===null || (x-best)*dir>0) best=x; } });
  return best;
}
/* --- liveries -------------------------------------------------------------- */
/* lv > 0 is the second colour, in metres from its edge; a thin line of the third runs just outside it. p: the place on the car */
var SC_LIV={
  sweep:"float lv = 0.335 + 0.02*sin(p.x*2.2+0.5) + 0.46*smoothstep(-0.62,-2.1,p.x) - p.y;",                        /* low along the door, kicking up over the slicks */
  spear:"float lv = mix(0.25, 0.63, smoothstep(2.9,-0.5,p.x)) - p.y;",                                                 /* a dragster: a long rising wedge */
  stripes:"float lv = min(0.085 - abs(abs(p.z)-0.135), (p.y-0.24)*0.5);",                                               /* two over the top */
  scallops:"float q = p.y*0.8 + (0.95-abs(p.z))*0.62, w = abs(fract(q/0.20)-0.5)*2.0, lv = (p.x - (uLvX - 0.95*(1.0-w)*(1.0-w) + 0.4*w))*0.16;"   /* hot rod tongues back from the nose; uLvX: where they start */
};
var SC_LIV_FOR={ promod:"sweep", prostock:"sweep", rail:"spear", funny:"scallops", gasser:"scallops", outlaw:"stripes" }, SC_LIV_X={ funny:2.35, gasser:1.75 };
function sc_livery(color, body){
  var kind=GFX!=="lite" && SC_LIV_FOR[body]; if(!kind) return sc_paint(color);
  var key=(color>>>0)+body; if(SC.paint[key]) return SC.paint[key];
  var q=sc_paintNew(color), c=q.color, lum=0.2126*c.r+0.7152*c.g+0.0722*c.b, first=q.onBeforeCompile, k0=q.customProgramCacheKey&&q.customProgramCacheKey();
  /* a deep shade of the car's own colour with a pale line; on white and silver a grey with a red one */
  var two=lum>0.45?new THREE.Color(0.10,0.11,0.13):lum<0.02?new THREE.Color(0.30,0.31,0.33):c.clone().multiplyScalar(0.16), line=lum>0.45?new THREE.Color(0.55,0.03,0.02):new THREE.Color(0.75,0.70,0.58);
  q.onBeforeCompile=function(sh, r){ first.call(q, sh, r); sh.uniforms.uLv2={value:two}; sh.uniforms.uLv3={value:line}; sh.uniforms.uLvX={value:SC_LIV_X[body]||0};
    sh.vertexShader="varying vec3 vLv;\n"+sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvLv = position;");
    sh.fragmentShader="varying vec3 vLv; uniform vec3 uLv2, uLv3; uniform float uLvX;\n"+sh.fragmentShader.replace("#include <color_fragment>",
      "#include <color_fragment>\n{ vec3 p = vLv; "+SC_LIV[kind]+" float aa = max(fwidth(lv), 1e-4); diffuseColor.rgb = mix(diffuseColor.rgb, uLv2, smoothstep(-aa, aa, lv));\n"+
      "  diffuseColor.rgb = mix(diffuseColor.rgb, uLv3, smoothstep(-aa, aa, 0.007-abs(lv+0.020))); }"); };
  q.customProgramCacheKey=function(){ return "scLv"+kind+(k0||""); };
  return (SC.paint[key]=q);
}
