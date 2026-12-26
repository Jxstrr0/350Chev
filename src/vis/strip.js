/* ===========================================================================
   DRAG STRIP SCENE — a second world the view cuts to during a pass.
   Units are metres. x = distance down the track (start line 0, 1/4 mile 402.336),
   player in the near/right lane (z +2.5), rival in the far/left lane (z −2.5).
   Static scenery is merged into a handful of vertex-coloured meshes; the track
   and the prairie are procedural shaders (crisp at any distance, 1 draw each);
   smoke/flames are two instanced billboard systems (1 draw each).
   ==========================================================================*/
var STRIP_TRACK_END=780, STRIP_Q=402.336, STRIP_LANE=2.5;
/* v2 world: uniforms shared by the track and crowd shaders (time, midday mirage, fresh burnout shine per lane, water-box ripples, lit stands) */
var STRIP_U={ uTime:{value:0}, uHaze:{value:0}, uShine:{value:new THREE.Vector2()}, uRip:{value:0}, uHorC:{value:new THREE.Color(0.52,0.6,0.7)}, uCrowdLit:{value:0},
  uGlare:{value:0}, uSunW:{value:new THREE.Vector3(0,1,0)}, uGlareC:{value:new THREE.Color(1,0.6,0.35)} };   /* fix pack: dusk glare clamp (stripGlare) */
var STRIP_SUN_DAY=new THREE.Vector3(-0.55,0.36,0.75).normalize(), STRIP_MOON=new THREE.Vector3(0.45,0.42,-0.78).normalize();
var STRIP_HOR=[0.52,0.60,0.70], STRIP_HOR_N=[0.016,0.019,0.03], STRIP_HOR_D=[0.2,0.1,0.1];
var STRIP_SUN_DUSK=new THREE.Vector3(0.86,0.03,-0.5).normalize(), STRIP_DUSK_LIGHT=new THREE.Vector3(0.82,0.2,-0.54).normalize();
function stripLabel(txt, w, h){ var c=document.createElement("canvas"); c.width=256; c.height=96; var x=c.getContext("2d"); x.fillStyle="#f4efe2"; x.fillRect(0,0,256,96); x.fillStyle="#1a1a1a"; x.font="bold 54px 'Barlow Condensed','Arial Narrow',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(txt,128,50);
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:t, roughness:0.8})); return m; }

/* --- static batch: collect unit primitives with a transform + colour, merge per material key --- */
var SB_GEO=null;
function sbGeo(){
  if(SB_GEO) return SB_GEO;
  SB_GEO={ box:new THREE.BoxGeometry(1,1,1).toNonIndexed(), cyl:new THREE.CylinderGeometry(0.5,0.5,1,10).toNonIndexed(), cyl6:new THREE.CylinderGeometry(0.5,0.5,1,6).toNonIndexed(),
    cone:new THREE.CylinderGeometry(0,0.5,1,4).toNonIndexed(), plane:new THREE.PlaneGeometry(1,1).toNonIndexed(), prism:null, beam:new THREE.CylinderGeometry(0.08,0.5,1,12,1,true).toNonIndexed(), tcone:new THREE.CylinderGeometry(0.11,0.5,1,12).toNonIndexed(),
    sph:new THREE.SphereGeometry(0.5,12,8).toNonIndexed(), taper:new THREE.CylinderGeometry(0.4,0.5,1,10).toNonIndexed() };   /* sph, taper: the pits crew (rounded heads, joints, limbs) */
  /* gable roof: triangular prism, 1×1×1, ridge along x */
  var p=new THREE.BufferGeometry(), v=[-.5,0,-.5, .5,0,-.5, .5,.5,0,  -.5,0,-.5, .5,.5,0, -.5,.5,0,   .5,0,.5, -.5,0,.5, -.5,.5,0,  .5,0,.5, -.5,.5,0, .5,.5,0,
    -.5,0,.5, -.5,0,-.5, -.5,.5,0,   .5,0,-.5, .5,0,.5, .5,.5,0];
  p.setAttribute("position", new THREE.Float32BufferAttribute(v,3)); p.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2)); p.computeVertexNormals(); SB_GEO.prism=p;
  return SB_GEO;
}
var _sbE=new THREE.Euler(), _sbQ=new THREE.Quaternion(), _sbP=new THREE.Vector3(), _sbS=new THREE.Vector3();
function StripBatch(){ this.b={}; }
/* add(key, geoName, [x,y,z], [sx,sy,sz], color, [rx,ry,rz], uvRect) */
StripBatch.prototype.add=function(key, gname, p, s, col, r, uvr){
  var m=new THREE.Matrix4(); _sbE.set(r?r[0]:0, r?r[1]:0, r?r[2]:0); _sbQ.setFromEuler(_sbE);
  m.compose(_sbP.set(p[0],p[1],p[2]), _sbQ, _sbS.set(s[0],s[1],s[2]));
  (this.b[key]||(this.b[key]=[])).push({g:sbGeo()[gname], m:m, c:col, uv:uvr});
};
StripBatch.prototype.box=function(key, x,y,z, w,h,d, col, ry){ this.add(key,"box",[x,y,z],[w,h,d],col,ry?[0,ry,0]:null); };
StripBatch.prototype.build=function(key, mat, shadow, scene){
  var items=this.b[key]; if(!items||!items.length) return null;
  var n=0,i,j; for(i=0;i<items.length;i++) n+=items[i].g.attributes.position.count;
  var pos=new Float32Array(n*3), nor=new Float32Array(n*3), uv=new Float32Array(n*2), col=new Float32Array(n*3);
  var o=0, nm=new THREE.Matrix3(), v=new THREE.Vector3(), c=new THREE.Color();
  for(i=0;i<items.length;i++){ var it=items[i], P=it.g.attributes.position, N=it.g.attributes.normal, U=it.g.attributes.uv; nm.getNormalMatrix(it.m); c.set(it.c||0xffffff).convertSRGBToLinear();
    for(j=0;j<P.count;j++,o++){ v.fromBufferAttribute(P,j).applyMatrix4(it.m); pos[o*3]=v.x; pos[o*3+1]=v.y; pos[o*3+2]=v.z;
      v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize(); nor[o*3]=v.x; nor[o*3+1]=v.y; nor[o*3+2]=v.z;
      var uu=U?U.getX(j):0, vv=U?U.getY(j):0; if(it.uv){ uu=it.uv[0]+uu*(it.uv[2]-it.uv[0]); vv=it.uv[1]+vv*(it.uv[3]-it.uv[1]); } uv[o*2]=uu; uv[o*2+1]=vv;
      col[o*3]=c.r; col[o*3+1]=c.g; col[o*3+2]=c.b; } }
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.BufferAttribute(nor,3));
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.computeBoundingSphere();
  var mesh=new THREE.Mesh(g, mat); mesh.castShadow=!!shadow; mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; (scene||STRIP.scene).add(mesh); return mesh;
};

/* --- GLSL shared by the procedural ground / track --- */
var STRIP_GLSL_NOISE=[
  "float sh(vec2 p){ vec3 p3=fract(vec3(p.xyx)*0.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }",
  "float sn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(sh(i),sh(i+vec2(1.0,0.0)),f.x), mix(sh(i+vec2(0.0,1.0)),sh(i+vec2(1.0,1.0)),f.x), f.y); }",
  "float sfbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*sn(p); p=p*2.03+vec2(17.1,9.3); a*=0.5; } return s; }"].join("\n");
/* the same noise read from a small random picture: the smoothing is done on the way in, so one bilinear read blends the four corners that
   sn() hashes one by one. tn() is for colours and mixes; a height that feeds a bump keeps sn(), because the picture's 256 steps would show
   in its slope. snv(): four unrelated fields, one a channel. On Lite sn() is tn(). snf(): sn(), but only where its fade k leaves any of it to
   see, which for the fine grain is the ground near the camera (0.5, the middle, everywhere else) */
var STRIP_NO={u:null}, STRIP_GLSL_TN="uniform sampler2D uNo; vec4 snv(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return texture2D(uNo,(i+f+0.5)*0.015625); }\nfloat tn(vec2 p){ return snv(p).r; }\n",
  STRIP_GLSL_SNF="\nfloat snf(vec2 p, float k){ return k>0.0?sn(p):0.5; }", STRIP_GLSL_NOISE_TN=STRIP_GLSL_TN+STRIP_GLSL_NOISE+STRIP_GLSL_SNF,
  STRIP_GLSL_NOISE_LITE=STRIP_GLSL_TN+STRIP_GLSL_NOISE.replace(/float sn\(vec2 p\)\{.*\}/, "float sn(vec2 p){ return snv(p).r; }")+STRIP_GLSL_SNF;
function noiseUni(){ if(STRIP_NO.u) return STRIP_NO.u; var d=new Uint8Array(64*64*4), i, v=7; for(i=0;i<d.length;i++){ v=(v*16807)%2147483647; d[i]=v>>8; }
  var t=new THREE.DataTexture(d,64,64,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true; return STRIP_NO.u={value:t}; }
/* painted markings: a mask sampled from the decal atlas in a rotated rect (c centre, fw travel direction = top of the letters, hs half across/along, cell uv rect) */
var STRIP_GLSL_DECAL=["uniform sampler2D uDecal;",
  "float dcl(vec2 p, vec2 c, vec2 fw, vec2 hs, vec4 cell){ vec2 d=p-c, rt=vec2(-fw.y,fw.x); vec2 q=vec2(dot(d,rt),dot(d,fw))/(2.0*hs)+0.5;",
  "  float ins=step(0.0,q.x)*step(q.x,1.0)*step(0.0,q.y)*step(q.y,1.0); return ins*texture2D(uDecal,cell.xy+clamp(q,0.0,1.0)*cell.zw).r; }"].join("\n");
var STRIP_GLSL_TRACK=[
  "uniform float uTime; uniform float uHaze; uniform vec2 uShine; uniform float uRip; uniform vec3 uHorC; uniform float uGlare; uniform vec3 uSunW; uniform vec3 uGlareC;", STRIP_GLSL_DECAL,
  "float gWet=0.0, gMir=0.0, gRefl=0.0, gGlare=0.0; vec2 gRip=vec2(0.0);",
  "vec3 stripSurf(vec3 w, out float rough){",
  "  float x=w.x, z=w.z, az=abs(z); float d=length(w-cameraPosition);",
  "  float fine=1.0-smoothstep(20.0,80.0,d), mid=1.0-smoothstep(60.0,260.0,d);",
  "  float n1=sn(w.xz*vec2(0.21,0.7)), n2=sn(w.xz*2.7), n3=sn(w.xz*13.0);",
  "  float conc=smoothstep(-17.0,-16.0,x)*(1.0-smoothstep(99.93,100.07,x));",
  "  vec3 asph=vec3(0.062,0.063,0.067)*(0.78+0.38*n1)+(n3-0.5)*0.035*fine;",
  "  vec3 cr=vec3(0.19,0.187,0.178)*(0.86+0.2*n1+(n2-0.5)*0.12*fine);",
  "  float jx=abs(fract(x/4.57+0.5)-0.5)*4.57, jz=abs(fract((z+7.5)/3.75+0.5)-0.5)*3.75;",
  "  cr*=1.0-0.4*max(1.0-smoothstep(0.012,0.04,jx),1.0-smoothstep(0.012,0.04,jz))*(1.0-smoothstep(12.0,55.0,d));",
  "#if STRIP_TIER<1",
  "  asph*=bkAsph(w.xz,0.8); cr*=bkConc(w.xz,0.9);",
  "#endif",
  "  vec3 c=mix(asph,cr,conc); rough=mix(0.9,0.8,conc);",
  /* Full/Ultra: aggregate grain + tar snakes + repair patches on the asphalt, slab-by-slab tone and grooved joints on the concrete, a tar-sealed ragged seam
     where the two meet with a patched strip behind it */
  "#if STRIP_TIER>=1",
  "  float aH; vec3 am=sfAsphFx(w.xz,fine,aH); float slab=sh(vec2(floor(x/4.57),floor((z+7.5)/3.75))), jm=max(1.0-smoothstep(0.012,0.04,jx),1.0-smoothstep(0.012,0.04,jz))*(1.0-smoothstep(12.0,70.0,d));",
  "  vec3 cm=vec3(1.0+0.1*(slab-0.5)+0.04*(sn(w.xz*47.0)-0.5)*aaf(0.021))*(1.0-0.3*sfBlot(w.xz*vec2(0.6,2.0),0.5,0.6,0.85,4.0));",
  "  cm*=bkConc(w.xz,0.9); gBn=mix(gBn,gBk,conc); c*=mix(am,cm,conc); gH=mix(aH,0.0026*sn(w.xz*61.0)*aaf(0.0165)-0.008*jm,conc); gHK=0.6;",
  "  float sx=x-100.0+(sn(vec2(z*2.3,5.0))-0.5)*0.07, seam=1.0-smoothstep(0.012,0.032,abs(sx)), rp=step(0.03,sx)*(1.0-smoothstep(1.1,1.3,sx))*(1.0-conc);",
  "  c*=1.0-0.5*seam-0.16*rp; gH-=0.009*seam; gH*=1.0-0.6*rp;",
  "#endif",
  "  c*=1.0-0.7*(1.0-smoothstep(0.025,0.07,abs(x-100.0)))-0.12*(1.0-smoothstep(0.07,0.5,abs(x-100.0)))*step(100.0,x);",
  "  float lc=z>0.0?2.5:-2.5; float dz=abs(z-lc);",
  "  float tyre=exp(-pow((dz-0.82)/0.30,2.0)), broad=exp(-pow(dz/1.45,2.0));",
  "  float fx=smoothstep(-4.8,-3.6,x);",
  "  float launch=fx*(0.9*exp(-max(x,0.0)/80.0)+0.38*exp(-max(x,0.0)/520.0))*(1.0-smoothstep(640.0,700.0,x));",
  "  float streak=0.7+0.3*sn(vec2(x*0.5,dz*20.0))*mid+0.15*(1.0-mid);",
  "  float rub=clamp(tyre*launch*1.35*streak+broad*launch*0.55,0.0,0.95);",
  "  float bo=smoothstep(-5.6,-4.8,x)*(1.0-smoothstep(-0.4,0.6,x))*tyre*(0.55+0.45*sn(vec2(x*2.5,dz*28.0)));",
  "  rub=max(rub,bo*0.97);",
  /* Full/Ultra: rubber fills the grain, flung marbles pile along the lane's outer edge, the hit leaves tread-patterned burnout */
  "#if STRIP_TIER>=1",
  "  float mb=fx*launch*smoothstep(1.2,1.7,dz)*(1.0-smoothstep(3.4,4.2,dz))*smoothstep(0.7,0.92,sn(w.xz*vec2(23.0,29.0)))*aaf(0.04);",
  "  float trd=smoothstep(0.35,0.7,sin(dz*22.0+sin(x*1.9)*2.2+x*3.5)*0.5+0.5)*bo;",
  "  rub=min(rub*(1.0-0.22*trd),0.97); gH*=1.0-0.75*rub; gH-=0.0022*trd; gH+=0.004*mb; rub=max(rub,mb*0.3);",
  "#endif",
  "  c=mix(c,vec3(0.018,0.018,0.02),rub); rough=mix(rough,0.55,rub);",
  "  float prep=fx*exp(-pow((dz-0.82)/0.42,2.0))*(0.5+0.5*exp(-max(x,0.0)/260.0))*(1.0-smoothstep(560.0,700.0,x))*(0.85+0.15*n2);",
  "  c=mix(c,vec3(0.021,0.02,0.021),prep*0.55); rough=mix(rough,0.4,prep*0.7); gRefl=prep*0.12;",
  "  float vht=fx*(1.0-smoothstep(45.0,140.0,x))*clamp(0.6*broad+0.5*tyre,0.0,1.0)*(0.8+0.2*n1);",
  "  c=mix(c,vec3(0.026,0.021,0.016),vht*0.4); rough=mix(rough,0.24,vht*0.9);",
  "  float shn=(z>0.0?uShine.x:uShine.y)*smoothstep(-6.4,-5.4,x)*(1.0-smoothstep(0.5,7.0,x))*tyre*(0.55+0.45*sn(vec2(x*1.1,dz*36.0)));",
  "  c=mix(c,vec3(0.01,0.01,0.011),shn*0.7); rough=mix(rough,0.1,shn);",
  "  float wb=smoothstep(-15.2,-14.6,x)*(1.0-smoothstep(-5.6,-5.0,x))*(1.0-smoothstep(1.75,2.05,dz));",
  "  float wtr=smoothstep(-5.8,-5.0,x)*(1.0-smoothstep(-4.5,1.5,x))*tyre;",
  "  float wet=max(wb*(0.8+0.2*n2),wtr*0.85);",
  "  c*=1.0-0.7*wet; rough=mix(rough,0.16,wet);",
  "  float pool=wb*smoothstep(0.47,0.57,sn(w.xz*vec2(0.8,1.5)+3.0)+0.18*n2);",
  "  c*=1.0-0.45*pool; rough=mix(rough,0.07,pool); gWet=max(wet,pool); gRefl=max(gRefl,pool*0.12);",
  "  c*=1.0-0.55*(1.0-smoothstep(0.05,0.26,abs(dz-2.3)))*smoothstep(-15.3,-14.9,x)*(1.0-smoothstep(-5.1,-4.7,x));",
  "  if(gWet>0.0){ vec2 q=w.xz*6.0; float t=uTime; gRip=vec2(sin(q.x+t*3.3+sn(q*0.6)*6.0), sin(q.y*1.3-t*2.6+sn(q*0.45+3.0)*6.0))*(0.03+0.16*uRip)*gWet; }",
  "  if(uHaze>0.0){ vec3 vd=normalize(w-cameraPosition); float graze=1.0-smoothstep(0.004,0.032,-vd.y);",
  "    float far=smoothstep(60.0,200.0,d)*(1.0-smoothstep(900.0,1500.0,d));",
  "    float wob=0.7*sn(vec2(x*0.045-uTime*0.9,z*0.35+uTime*0.3))+0.3*sn(vec2(x*0.14+uTime*1.7,z*0.8));",
  "    gMir=uHaze*graze*far*smoothstep(0.38,0.72,wob); c*=1.0-0.85*gMir; rough=mix(rough,0.9,gMir); }",
  /* fix pack: a low sun off the glossy groove made a white blob; at dusk the sharp highlight is clamped (STRIP_TRACK_POST.light)
     and a broad warm sheen towards the sun stands in for it */
  "  if(uGlare>0.0){ vec3 gv=normalize(w-cameraPosition); float gs=max(dot(reflect(gv,vec3(0.0,1.0,0.0)),uSunW),0.0);",
  "    gGlare=uGlare*(0.25+0.75*(1.0-rough))*(0.55*pow(gs,5.0)+0.45*pow(gs,40.0))*(1.0-smoothstep(0.02,0.35,-gv.y)); }",
  "  float ln=1.0-smoothstep(0.05,0.075,abs(x));",
  "  ln=max(ln,(1.0-smoothstep(0.13,0.16,abs(x-402.336)))*(0.75+0.25*step(0.5,fract(z*1.0))));",
  "  ln=max(ln,(1.0-smoothstep(0.05,0.075,abs(az-6.95)))*step(-76.0,x));",
  "  float stg=step(-76.0,x)*(1.0-step(-31.0,x)); ln=max(ln,stg*(1.0-smoothstep(0.05,0.075,abs(az-3.73))));",
  "  ln=max(ln,stg*(1.0-smoothstep(0.05,0.075,az))*step(0.45,fract(x/3.0))); ln=max(ln,(1.0-smoothstep(0.1,0.13,abs(x+31.0)))*step(az,6.95));",
  "  if(x<-14.0){ vec2 f0=vec2(1.0,0.0), h0=vec2(0.72,1.45), h1=vec2(0.62,1.25);",
  "    ln=max(ln,dcl(w.xz,vec2(-20.5,-2.5),f0,h0,vec4(0.0,0.5,0.125,0.5))+dcl(w.xz,vec2(-20.5,2.5),f0,h0,vec4(0.125,0.5,0.125,0.5)));",
  "    ln=max(ln,dcl(w.xz,vec2(-34.0,-5.6),f0,h1,vec4(0.0,0.5,0.125,0.5))+dcl(w.xz,vec2(-34.0,-1.87),f0,h1,vec4(0.125,0.5,0.125,0.5))",
  "      +dcl(w.xz,vec2(-34.0,1.87),f0,h1,vec4(0.25,0.5,0.125,0.5))+dcl(w.xz,vec2(-34.0,5.6),f0,h1,vec4(0.375,0.5,0.125,0.5))); }",
  "  if(x>690.0) ln=max(ln,dcl(w.xz,vec2(714.0,4.4),normalize(vec2(1.0,0.42)),vec2(0.8,2.3),vec4(0.5,0.5,0.125,0.5))+dcl(w.xz,vec2(744.0,5.6),normalize(vec2(1.0,0.42)),vec2(0.8,2.3),vec4(0.5,0.5,0.125,0.5)));",
  "  float st=(1.0-smoothstep(0.04,0.06,abs(x+0.18)))*(1.0-smoothstep(1.9,2.0,dz))*0.6;",
  "  ln=max(ln,st*step(0.5,fract(dz*2.5)));",
  "#if STRIP_TIER>=1",
  "  ln*=(0.8+0.2*smoothstep(0.25,0.7,sn(w.xz*vec2(4.0,26.0))))*(1.0-0.4*sfBlot(w.xz,31.0,0.7,0.9,1.0)*aaf(0.03)); gH+=0.0015*ln;",
  "#endif",
  "  c=mix(c,vec3(0.74,0.73,0.69),ln*(1.0-rub*0.5));",
  "  float cl=(1.0-smoothstep(0.05,0.075,az))*smoothstep(-2.0,-1.0,x);",
  "  c=mix(c,vec3(0.78,0.52,0.06),cl);",
  "  vec3 vdr=normalize(w-cameraPosition); gRefl*=pow(1.0-clamp(-vdr.y,0.0,1.0),4.0)*(1.0-ln);",
  /* a mirror-wet or rubber-glazed surface shows its grain as flicker, not relief: let the bump die out where it is glossy */
  "#if STRIP_TIER>=1",
  "  gH*=(1.0-0.92*gWet)*(1.0-0.8*shn)*(1.0-0.6*prep)*(1.0-0.7*vht)*(1.0-0.9*gMir);",
  "  gBn*=(1.0-0.8*rub)*(1.0-0.92*gWet)*(1.0-0.8*shn)*(1.0-0.6*prep)*(1.0-0.7*vht)*(1.0-0.9*gMir)*(1.0-ln);",
  "#endif",
  "  return c; }"].join("\n");
var STRIP_GLSL_GROUND=[ STRIP_GLSL_DECAL,
  "vec3 stripSurf(vec3 w, out float rough){",
  "  vec2 p=w.xz; float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(30.0,140.0,d), mid=1.0-smoothstep(120.0,900.0,d);",
  "  float inf=(1.0-smoothstep(70.0,80.0,abs(p.y)))*smoothstep(-300.0,-290.0,p.x)*(1.0-smoothstep(1020.0,1030.0,p.x));",
  "  float mow=step(0.5,fract(p.x/8.0));",
  "  vec3 grass=vec3(0.105,0.15,0.05)*(0.82+0.35*sn(p*0.06))*(1.0+(mow-0.5)*0.16*mid)*(0.9+0.2*sn(p*1.7)*fine);",
  "  grass*=bkGrass(p,0.85);",
  "  vec2 q=(p+vec2(402.0,402.0))/805.0; vec2 cell=floor(q); float h=sh(cell+17.0);",
  "  vec3 fc= h<0.22?vec3(0.40,0.30,0.11): h<0.40?vec3(0.50,0.42,0.03): h<0.56?vec3(0.11,0.17,0.05): h<0.72?vec3(0.30,0.23,0.12): h<0.86?vec3(0.18,0.13,0.08):vec3(0.16,0.19,0.08);",
  "  float dir=step(0.5,sh(cell+3.0)); float co=mix(p.x,p.y,dir);",
  "  fc*=0.9+0.14*(0.5+0.5*sin(co*1.3))*mid+0.22*(sn(p*0.006+cell*7.0)-0.5);",
  "  vec2 rp=abs(fract((p+vec2(402.0,402.0))/1609.0+0.5)-0.5)*1609.0; float road=1.0-smoothstep(4.0,7.0,min(rp.x,rp.y));",
  "  fc=mix(fc,vec3(0.34,0.30,0.24),road);",
  /* Full/Ultra: tufted, sun-cured grass whose mowing edges wander; the field patchwork stays flat */
  "#if STRIP_TIER>=1",
  "  float gh; grass*=sfGrassFx(p,gh); float mowW=step(0.5,fract((p.x+(sn(p*0.02)-0.5)*2.6)/8.0)); grass*=(1.0+(mowW-0.5)*0.16*mid)/(1.0+(mow-0.5)*0.16*mid); gH=gh*inf; gHK=1.0;",
  "#endif",
  "  vec3 c=mix(fc,grass,inf);",
  "  float rr=(1.0-smoothstep(2.7,3.0,abs(p.y-13.5)))*smoothstep(-95.0,-90.0,p.x)*(1.0-smoothstep(775.0,780.0,p.x));",
  "  c=mix(c,vec3(0.07,0.07,0.075)*(0.85+0.3*sn(p*0.4)),rr);",
  "  float pit=smoothstep(-162.0,-157.0,p.x)*(1.0-smoothstep(336.0,341.0,p.x))*smoothstep(17.0,18.0,p.y)*(1.0-smoothstep(68.0,69.0,p.y));",
  "  c=mix(c,vec3(0.25,0.23,0.20)*(0.8+0.4*sn(p*1.1)),pit);",
  "#if STRIP_TIER>=1",
  "  float gvH; vec3 gvm=sfGravelFx(p,gvH); c*=mix(vec3(1.0),gvm,pit); gH=mix(gH,gvH,pit);",
  "#endif",
  "  float sp=(1.0-smoothstep(7.4,8.2,abs(p.y)))*smoothstep(-80.0,-75.0,p.x)*(1.0-smoothstep(785.0,790.0,p.x));",
  "  c=mix(c,vec3(0.2,0.19,0.17),sp);",
  "#if STRIP_TIER>=1",
  "  float spH; vec3 spm=sfDirtFx(p,0.3,spH); c*=mix(vec3(1.0),spm,sp); gH=mix(gH,spH,sp);",
  "#endif",
  "  float ap=smoothstep(-153.0,-151.0,p.x)*(1.0-smoothstep(-80.5,-79.5,p.x))*(1.0-smoothstep(11.5,12.2,abs(p.y)));",
  "  float tf=smoothstep(736.0,738.0,p.x)*(1.0-smoothstep(772.0,774.0,p.x))*smoothstep(6.8,7.2,p.y)*(1.0-smoothstep(11.0,11.6,p.y));",
  "  c=mix(c,vec3(0.07,0.07,0.075)*(0.85+0.3*sn(p*0.4)),max(ap,tf));",
  "#if STRIP_TIER>=1",
  "  float ah=max(rr,max(ap,tf)); float rh; vec3 rm=sfAsphFx(p,fine,rh); c*=mix(vec3(1.0),rm,ah); gH=mix(gH,rh,ah); gBn*=ah;",
  "#endif",
  "  float sand=smoothstep(783.0,785.0,p.x)*(1.0-smoothstep(855.0,857.0,p.x))*(1.0-smoothstep(8.6,9.1,abs(p.y)));",
  "  c=mix(c,vec3(0.44,0.36,0.24)*(0.82+0.3*sn(p*0.7)+0.12*(sn(p*6.0)-0.5)*fine)*(1.0+0.09*sin(p.y*21.0)*fine),sand);",
  "#if STRIP_TIER>=1",
  "  gH=mix(gH,0.012*sin(p.y*21.0+sn(p*0.5)*3.0)*aaf(0.3)+0.004*sn(p*23.0)*aaf(0.04),sand);",
  "#endif",
  "  float ry=abs(p.y-13.5), rl=rr*(1.0-smoothstep(0.05,0.08,abs(ry-2.7)));",
  "  if(ry<3.0 && p.x<640.0){ vec2 fb=vec2(-1.0,0.0), hw=vec2(2.2,4.2), ha=vec2(0.85,2.3); vec4 cw=vec4(0.0,0.0,0.5,0.5), ca=vec4(0.5,0.5,0.125,0.5);",
  "    float dm=dcl(p,vec2(560.0,13.5),fb,hw,cw)+dcl(p,vec2(260.0,13.5),fb,hw,cw)+dcl(p,vec2(-40.0,13.5),fb,hw,cw)+dcl(p,vec2(60.0,13.5),fb,hw,vec4(0.5,0.0,0.5,0.5));",
  "    dm+=dcl(p,vec2(546.0,13.5),fb,ha,ca)+dcl(p,vec2(246.0,13.5),fb,ha,ca)+dcl(p,vec2(-54.0,13.5),fb,ha,ca); rl=max(rl,dm); }",
  "  c=mix(c,vec3(0.72,0.71,0.66),rl);",
  "  rough=0.96; return c; }"].join("\n");
var STRIP_TRACK_POST={ normal:"normal=normalize(normal+(viewMatrix*vec4(gRip.x,0.0,gRip.y,0.0)).xyz);", emissive:"totalEmissiveRadiance+=uHorC*(gMir+gRefl)+uGlareC*gGlare;",
  light:"reflectedLight.directSpecular=min(reflectedLight.directSpecular, vec3(mix(64.0,0.14,uGlare))); reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular, vec3(mix(64.0,0.3,uGlare)));" };
/* Baked surfaces (tex/gr-*.jpg, tools/blender/ground-bake.py; every tier). Each bk*(p,k) is a real patch of that surface built and
   photographed in Blender, returned as a multiplier on the venue's own colour (k = strength): one tile every couple of metres, times a
   turned copy six times larger so the tiling never shows. Full / Ultra also read the slope picture into gBk; the caller copies or blends
   that into gBn, which leans the lit normal (stripPatchSh). Mip-mapping fades both out with distance, so nothing shimmers far away.
   A shader that calls one of these gets its pictures from stripPatchSh (STRIP_BAKES: function name, uniform, file, 1 / tile size, 1 if it has a slope picture). */
var STRIP_BAKES=[["bkAsph","uBkA","asphalt",0.5263,1], ["bkConc","uBkC","concrete",0.4348,0], ["bkDirt","uBkD","dirt",0.7143,1],
  ["bkSalt","uBkS","salt",0.625,1], ["bkGrass","uBkG","grass",1.0,0]];
var STRIP_GLSL_BAKE="vec2 gBk=vec2(0.0);\n"+STRIP_BAKES.map(function(b){ var u=b[1], f=b[3].toFixed(4), g=(b[3]/5.9).toFixed(4);
  return "uniform sampler2D "+u+";\n"+(b[4]?"#if STRIP_TIER>=1\nuniform sampler2D "+u+"n;\n#endif\n":"")+
    "vec3 "+b[0]+"(vec2 p, float k){ vec3 a=texture2D("+u+",p*"+f+").rgb*2.0; float b=texture2D("+u+",vec2(p.y,-p.x)*"+g+"+0.37).g*2.0;\n"+
    (b[4]?"#if STRIP_TIER>=1\n  gBk=(texture2D("+u+"n,p*"+f+").rg*2.0-1.0)*k;\n#endif\n":"  gBk=vec2(0.0);\n")+
    "  return mix(vec3(1.0), a*(0.62+0.38*b), k); }"; }).join("\n");
/* Full / Ultra ground detail (STRIP_TIER 1 / 2; Lite is tier 0 and compiles none of it). A surface's stripSurf() may set gH (a height in
   metres) and gHK (its strength) and the material perturbs the lit normal from the screen-space slope of gH, so grain, ruts, clods and
   crust edges catch the sun; gFP is the world size of a pixel here, so a fine octave can fade out before it shimmers (aaf). stripMacro is
   a three-scale, never-repeating tint that keeps a long straight from reading as one tiled noise; gMacroK scales it per surface. */
var STRIP_GLSL_DETAIL=[
  "vec3 stripMacro(vec2 p){ float a=tn(p*0.0023+vec2(3.1,8.7)), b=tn(p*0.0091+vec2(19.3,4.4)), c=tn(p*0.037+vec2(7.7,13.1)), l=(a-0.5)*0.26+(b-0.5)*0.2+(c-0.5)*0.12;",
  "  return vec3(1.0+l+(b-0.5)*0.05, 1.0+l, 1.0+l-(b-0.5)*0.06); }",
  "float aaf(float cell){ return 1.0-smoothstep(0.3*cell,0.85*cell,gFP); }",
  /* thin wandering lines (tar snakes, cracks, mud cracks): the contour of a warped noise; f frequency, w half width in noise units */
  "float sfLine(vec2 p, float f, float w, float s){ vec2 q=p*f+s; q+=vec2(sn(q*1.7+3.0),sn(q*1.7+9.0))*0.9; float n=sn(q); return 1.0-smoothstep(w*0.4,w,abs(n-0.5)); }",
  /* rectangular repair patches on a jittered grid: cell size c (m); returns a mask with a slightly ragged edge */
  "float sfPatch(vec2 p, vec2 c, float s, float prob){ vec2 g=p/c, i=floor(g), f=fract(g); float r=sh(i+s); if(r>prob) return 0.0; vec2 o=vec2(sh(i+s+7.1),sh(i+s+13.3))*0.4, z=vec2(0.25+0.3*sh(i+s+3.7),0.25+0.3*sh(i+s+5.9));",
  "  vec2 d=abs(f-0.5-(o-0.2))-z; float e=max(d.x,d.y)+(sn(p*3.0)-0.5)*0.05; return 1.0-smoothstep(-0.01,0.015,e); }",
  /* round blotches (oil, damp, scuffs) */
  "float sfBlot(vec2 p, float f, float lo, float hi, float s){ return smoothstep(lo,hi,sn(p*f+s)); }",
  /* grass: a multiplier on the venue's own green (tufts, blades, sun-cured patches); h = blade height for the bump */
  "vec3 sfGrassFx(vec2 p, out float h){ float fa=aaf(0.14), fb=aaf(0.034), tuft=snf(p*7.0,fa), blade=snf(p*29.0,fb), clump=tn(p*0.9+5.0), dry=tn(p*0.17+11.0);",
  "  h=0.012*tuft*fa+0.006*blade*fb; float v=1.0+0.3*(clump-0.5)+0.14*(tuft-0.5)*fa+0.2*(blade-0.5)*fb;",
  "  return mix(vec3(v), v*vec3(1.5,1.32,0.6), smoothstep(0.62,0.86,dry)*0.4); }",
  /* packed dirt / clay: clods and crumbs; k = 0 smooth .. 1 loose and lumpy. Returns a multiplier; h = lump height */
  "vec3 sfDirtFx(vec2 p, float k, out float h){ float fa=aaf(0.06), fb=aaf(0.0165), cl=sn(p*vec2(5.0,6.5)+2.0), cr=snf(p*17.0,fa), gr=snf(p*61.0,fb);",
  "  float lump=smoothstep(0.38,0.8,cl); h=k*(0.028*lump+0.012*cr*fa)+0.003*gr*fb; float v=1.0+0.28*k*(lump-0.4)+0.16*(cr-0.5)*fa+0.12*(gr-0.5)*fb;",
  "  return vec3(v, v*(1.0+0.05*(cl-0.5)), v*(1.0-0.06*(cl-0.5))); }",
  /* loose gravel: stones with a lit side; h = stone height. Multiplier on the lot's colour */
  "vec3 sfGravelFx(vec2 p, out float h){ float fa=aaf(0.038), fb=aaf(0.014), s1=snf(p*26.0,fa), s2=snf(p*71.0+4.0,fb); h=0.02*smoothstep(0.35,0.85,s1)*fa+0.008*smoothstep(0.4,0.9,s2)*fb;",
  "  float v=1.0+0.34*(s1-0.5)*fa+0.3*(s2-0.5)*fb; return vec3(v)*(1.0+0.1*(tn(p*3.0)-0.5)); }",
  /* road asphalt: grain bump, tar snakes, repair patches, oil. Multiplier on the asphalt colour; h = surface height; fine 0..1 near-camera weight */
  "vec3 sfAsphFx(vec2 p, float fine, out float h){ float fa=aaf(0.077), fb=aaf(0.021), fc=aaf(0.0076), g1=snf(p*13.0,fa), g2=snf(p*47.0,fb), g3=snf(p*131.0,fc);",
  "  h=0.0036*g1*fa+0.0014*g2*fb+0.0008*g3*fc; float v=1.0+0.05*(g2-0.5)*fb+0.07*(g1-0.5)*fa; vec3 bk=bkAsph(p,BK_FULL);",
  "  float kn=smoothstep(0.52,0.72,sn(p*0.07+9.0))*aaf(0.022), snake=kn>0.0?sfLine(p*vec2(0.22,0.8),1.0,0.016,5.0)*kn:0.0;",
  "  float kw=smoothstep(0.66,0.8,sn(p*0.11+4.0))*aaf(0.018), web=kw>0.0?sfLine(p*1.6,1.0,0.014,17.0)*kw:0.0;",
  "  float cr=max(snake,web); v*=1.0-0.62*cr; h-=0.006*cr;",
  "  float pat=sfPatch(p,vec2(23.0,31.0),11.0,0.34); v*=1.0-0.2*pat; h-=0.0025*pat; h*=1.0-0.5*pat;",
  "  float oil=sfBlot(p*vec2(1.0,2.2),0.23,0.62,0.86,3.0)*0.5+sfBlot(p,1.1,0.66,0.9,8.0)*0.25; v*=1.0-0.4*oil;",
  "  gBn=gBk*(1.0-0.8*cr)*(1.0-0.5*pat); return v*mix(bk,vec3(1.0),0.6*cr+0.35*oil); }"].join("\n").replace(/BK_FULL/g,"0.85");
function stripSurfMat(glsl, extra, uni, post){
  var tier=GFX==="ultra"?2:GFX==="lite"?0:1;
  var m=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff, roughness:0.9, metalness:0}, extra||{}));
  m.defines.STRIP_TIER=tier; if(tier) m.extensions={ derivatives:true };
  m.onBeforeCompile=function(sh){
    if(uni) for(var uk in uni) sh.uniforms[uk]=uni[uk];
    if(post){ if(post.normal) sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n"+post.normal);
      if(post.emissive) sh.fragmentShader=sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n"+post.emissive);
      if(post.light) sh.fragmentShader=sh.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n"+post.light); }
    stripPatchSh(sh, glsl);
  };
  m.customProgramCacheKey=function(){ return "strip_"+glsl.length; };
  return m;
}
/* the shared shader patch: world position varying, the noise kit, the surface function (a colour that multiplies diffuse, or a multiplier on a map),
   roughness, and (tier 1+) the macro tint + bump. The bump is added before any post.normal so the ripples sit on top of it. */
function stripPatchSh(sh, glsl){
  var full=!!(sh.defines && sh.defines.STRIP_TIER);   /* what the shader was written for: a material made on Full keeps its detail when the player drops to Lite */
  sh.uniforms.uNo=noiseUni();
  STRIP_BAKES.forEach(function(b){ if(glsl.indexOf(b[0])<0 && !(b[0]==="bkAsph" && full && glsl.indexOf("sfAsphFx")>=0)) return;
    sh.uniforms[b[1]]=bakeUni(b[2]); if(b[4] && full) sh.uniforms[b[1]+"n"]=bakeUni(b[2]+"-n"); });
  sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <project_vertex>", "#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;\nfloat gRough; float gH=0.0, gHK=0.0, gFP=0.0, gMacroK=1.0; vec2 gBn=vec2(0.0);\n"+"#if STRIP_TIER>=1\n"+STRIP_GLSL_NOISE_TN+"\n#else\n"+STRIP_GLSL_NOISE_LITE+"\n#endif\n"+STRIP_GLSL_BAKE+"\n#if STRIP_TIER>=1\n"+STRIP_GLSL_DETAIL+"\n#endif\n"+glsl)
    .replace("#include <color_fragment>", "#include <color_fragment>\n#if STRIP_TIER>=1\ngFP=length(fwidth(vWp));\n#endif\ndiffuseColor.rgb*=stripSurf(vWp,gRough);\n#if STRIP_TIER>=1\ndiffuseColor.rgb*=mix(vec3(1.0),stripMacro(vWp.xz),gMacroK);\n#endif")
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=gRough;")
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n#if STRIP_TIER>=1\nif(gHK>0.0){ vec3 bSx=dFdx(-vViewPosition), bSy=dFdy(-vViewPosition); vec3 bR1=cross(bSy,normal), bR2=cross(normal,bSx); float bDet=dot(bSx,bR1)*faceDirection;\n  vec3 bGr=sign(bDet)*(dFdx(gH)*gHK*bR1+dFdy(gH)*gHK*bR2); float bL=length(bGr), bM=0.35*abs(bDet); if(bL>bM) bGr*=bM/bL; normal=normalize(abs(bDet)*normal-bGr); }\nnormal=normalize(normal+(viewMatrix*vec4(gBn.x,0.0,gBn.y,0.0)).xyz);\n#endif");
}

/* a textured material (road asphalt, kerbs, gravel, the pits floor) with the same Full / Ultra detail: stripSurf returns a multiplier on the map,
   world-space so a repeating canvas gets macro variation and a real bump. key names the program. Lite gets the material back untouched,
   unless liteBk is given: then it is an asphalt surface and Lite multiplies in the baked asphalt picture at that strength (one texture read). */
function stripMapMat(m, glsl, key, liteBk){
  if(GFX==="lite"){ if(!liteBk) return m;
    var lg="vec3 stripSurf(vec3 w, out float rough){ rough="+m.roughness.toFixed(3)+"; return bkAsph(w.xz,"+liteBk.toFixed(2)+"); }";
    m.defines.STRIP_TIER=0; m.onBeforeCompile=function(sh){ stripPatchSh(sh, lg); }; m.customProgramCacheKey=function(){ return "stripmapL_"+key; }; return m; }
  m.defines.STRIP_TIER=GFX==="ultra"?2:1; m.extensions={ derivatives:true };
  m.onBeforeCompile=function(sh){ stripPatchSh(sh, glsl); };
  m.customProgramCacheKey=function(){ return "stripmap_"+key; };
  return m;
}

/* Draw order that saves fill without changing a pixel (every event scene's sky goes through here). The sky used to be drawn first and
   then painted over by the ground and everything on it: more than half its cloud shader's work thrown away. Now its shader pins it to the
   far plane (gl_Position.z = w) and it is drawn last among the solid things, so it only fills pixels nothing else covered. The ground
   shaders (anything stripSurfMat / stripMapMat made) are the dearest solid pixels on screen, so they go second to last: cars, walls and
   stands first, and the ground skips what they hide. r128 otherwise sorts solid meshes by shader, not by distance. Depth decides every
   pixel either way, so the picture is the same. The ground pass is redone if the tier changes (new materials). */
function stripSkyLate(sky){
  sky.renderOrder=1000; skyKeep(sky);
  sky.onBeforeRender=function(r, sc){
    var kept=(GFX==="lite"||SKYC.mir) && skyKept(r, sky), k=sky.userData.kept; sky.geometry.drawRange.count=kept?0:Infinity; k.geometry.drawRange.count=kept?Infinity:0; k.material.uniforms.uLin.value=SKYC.mir?1:0;
    if(sc.userData.lateKey===GFX) return; sc.userData.lateKey=GFX;
    sc.traverse(function(o){ var m=o.material; if(!o.isMesh || !m || !m.defines || m.defines.STRIP_TIER===undefined || m.transparent || o.userData.late) return; o.userData.late=1; o.renderOrder+=100; });
  };
  return sky;
}

/* Lite: the sky drawn once and kept. Seen from the middle a sky is the same from anywhere, so on Lite its shader is run into the six faces
   of a cube and the screen only reads that back, one texture read a pixel instead of the clouds, the horizon and the mountains worked out
   again every frame. One cube serves whichever venue is on. A sky that changed (night, dusk, a picture landing) is drawn the ordinary way
   until it has held still for a moment and the cube has been filled again, a strip or two a frame so nothing stutters. What moves slowly
   and all the time (sky.userData.drift: {uniform: step}, the hill's mountains sinking as the car climbs) is refreshed in place, a step
   too small to see at a time. Ultra's mirror of the river (SKYC.mir, vis/boat.js) reads the same cube: the chop breaks it up anyway. */
var SKYC={rt:null, cam:null, sc:null, mesh:null, key:"", held:0, at:0, ok:false, mir:false, drift:"", vals:null, N:1024, STRIPS:8};
EVR.rest=function(){ if(SKYC.rt){ SKYC.rt.dispose(); SKYC.key=""; } };   /* every event is put away (evrest.js): the cube goes too, and is filled again as on a first visit */
function skyKeep(sky){
  var m=new THREE.ShaderMaterial({ uniforms:{uC:{value:null}, uLin:{value:0}}, vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",
    fragmentShader:"uniform samplerCube uC; uniform float uLin; varying vec3 vDir; void main(){ vec3 c=textureCube(uC,vDir).rgb; if(uLin>0.5) c=pow(c,vec3(2.2)); gl_FragColor=vec4(c,1.0); }", side:THREE.BackSide, depthWrite:false });
  var k=new THREE.Mesh(new THREE.BoxGeometry(2000,2000,2000), m); k.frustumCulled=false; k.renderOrder=1001; sky.userData.kept=k; sky.add(k);
}
function skyKept(r, sky){
  var K=SKYC, U=sky.material.uniforms, D=sky.userData.drift||{}, key=sky.material.uuid, dk="", vals={}, n, v;
  for(n in U){ v=U[n].value; if(D[n]){ vals[n]=Math.round(v/D[n])*D[n]; dk+=vals[n].toFixed(5)+"|"; } else key+="|"+(v&&v.isTexture?v.uuid:v&&v.toArray?v.toArray().join():v); }
  if(!K.rt){ K.rt=new THREE.WebGLCubeRenderTarget(K.N, {format:THREE.RGBAFormat, minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, generateMipmaps:false, encoding:THREE.sRGBEncoding, depthBuffer:false, stencilBuffer:false});
    K.rt.scissorTest=true; K.cam=new THREE.PerspectiveCamera(90,1,1,9000); K.sc=new THREE.Scene(); K.mesh=new THREE.Mesh(new THREE.BoxGeometry(100,100,100)); K.mesh.frustumCulled=false; K.sc.add(K.mesh); }
  var total=6*K.STRIPS, todo=0;
  if(key!==K.key){ K.key=key; K.held=0; K.at=0; K.ok=false; return false; }
  if(!K.ok){ if(++K.held<8) return false; todo=2; if(!K.at){ K.vals=vals; K.drift=dk; } }
  else if(K.at<total) todo=1;
  else if(dk!==K.drift){ K.at=0; K.vals=vals; K.drift=dk; todo=1; }
  if(todo){
    var was=r.getRenderTarget(), face=r.getActiveCubeFace(), clr=r.autoClear, sh=r.shadowMap.autoUpdate, keep={}, h=K.N/K.STRIPS;
    for(n in K.vals){ keep[n]=U[n].value; U[n].value=K.vals[n]; }
    r.autoClear=false; r.shadowMap.autoUpdate=false; K.mesh.material=sky.material;
    for(;todo-- && K.at<total; K.at++){ var f=Math.floor(K.at/K.STRIPS), C=SKY_FACE[f]; K.cam.up.set(C[0],C[1],C[2]); K.cam.lookAt(C[3],C[4],C[5]); K.rt.scissor.set(0,(K.at%K.STRIPS)*h,K.N,h); r.setRenderTarget(K.rt,f); r.render(K.sc,K.cam); }
    r.autoClear=clr; r.shadowMap.autoUpdate=sh; for(n in keep) U[n].value=keep[n]; r.setRenderTarget(was,face);
    if(K.at>=total) K.ok=true;
  }
  sky.userData.kept.material.uniforms.uC.value=K.rt.texture; return K.ok;
}
var SKY_FACE=[[0,-1,0,1,0,0],[0,-1,0,-1,0,0],[0,0,1,0,1,0],[0,0,-1,0,-1,0],[0,-1,0,0,0,1],[0,-1,0,0,0,-1]];   /* each face's up and where it looks, as three.js's CubeCamera has them */

/* The prairie horizon (tex/hz-prairie.jpg, tools/blender/horizon.py): a full circle of shelterbelts, farmsteads, far elevator towns and a
   low ridge, baked in Blender and drawn by the sky shader in the three degrees round the horizon line, so it costs no meshes, sits behind
   everything and shows in the reflections (stripEnv renders this sky). Top half of the picture: colour; bottom half: coverage (red) and
   haze (green). The shader hazes it toward its own sky colour and darkens it for dusk and night, so one picture serves every time of day.
   HZ_LAT is the band in degrees (LAT in the script). Until it loads it is a black pixel: no coverage, the sky as before. */
var HZ_LAT=[-0.6,2.4], HZ={u:null};
function hzUni(){
  if(HZ.u) return HZ.u;
  var ph=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat); ph.needsUpdate=true; HZ.u={value:ph};
  new THREE.TextureLoader().load("tex/hz-prairie.jpg", function(t){ t.encoding=THREE.LinearEncoding; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter;
    t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; HZ.u.value=t; ph.dispose(); if(STRIP.env) STRIP.env={}; }, undefined, function(){});   /* reflections built before it came are rebuilt on the next stripEnv */
  return HZ.u;
}
/* The clouds (tex/sk-cumulus.jpg, tools/blender/clouds.py; Lite takes the half-size copy): a whole prairie sky of flat-bottomed cumulus, worked
   out once in the script and read back here in two texture reads, where the sky used to sum noise for every pixel. Stored as square
   roots: top half red = light from the day sun, green = light from the sky, blue = coverage; bottom half red = light from the low
   race-night sun. skClouds() gives the coverage (cov) and the three lights; Full / Ultra also bite a finer edge out of it, so a long
   lens never shows the picture's own pixels. Until it loads it is a black pixel: a clear sky. */
var SKY_CL={u:null, want:null};
function skUni(){
  if(!SKY_CL.u){ var ph=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat); ph.needsUpdate=true; SKY_CL.u={value:ph}; }
  var f=GFX==="lite"?"tex/sk-cumulus-lite.jpg":"tex/sk-cumulus.jpg"; if(SKY_CL.want===f) return SKY_CL.u; SKY_CL.want=f;
  new THREE.TextureLoader().load(f, function(t){ if(SKY_CL.want!==f) return; t.encoding=THREE.LinearEncoding; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter;
    t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; var old=SKY_CL.u.value; SKY_CL.u.value=t; old.dispose(); if(STRIP.env) STRIP.env={}; }, undefined, function(){});
  return SKY_CL.u;
}
var STRIP_GLSL_SK=["uniform sampler2D uSk;",
  "float skClouds(vec3 d, out vec3 lt){ float h=clamp(d.y,0.0,1.0); if(d.y<0.004){ lt=vec3(0.0); return 0.0; }",
  " float v=clamp(sqrt(asin(h)*0.63662),0.003,0.997)*0.5, u=0.5+atan(d.x,-d.z)*0.15915494;",
  " vec3 a=texture2D(uSk,vec2(u,0.5+v)).rgb; float k=texture2D(uSk,vec2(u,v)).r; a*=a; lt=vec3(a.r,a.g,k*k)*vec3(0.6,1.0,0.6); float c=a.b;",
  "#ifdef SK_FINE",
  " if(c>0.01 && c<0.99){ vec2 q=d.xz/(h+0.12); vec2 qf=q*34.0+d.y*41.0; float n=0.5*tn(qf)+0.25*tn(qf*2.03+vec2(17.1,9.3))+0.125*tn(qf*4.12+vec2(43.8,28.2))+0.0625*tn(qf*8.36+vec2(106.0,66.5)); c=clamp(c+(n-0.47)*1.5*c*(1.0-c)*smoothstep(0.02,0.2,h),0.0,1.0); }",
  "#endif",
  " return c; }"].join("\n");
var STRIP_GLSL_HZ=[
  " float hzE=asin(clamp(h,-1.0,1.0))*57.29578;",
  " if(hzE>"+HZ_LAT[0].toFixed(2)+" && hzE<"+HZ_LAT[1].toFixed(2)+"){ float hzU=0.5+atan(d.x,-d.z)*0.15915494, hzV=clamp((hzE-("+HZ_LAT[0].toFixed(2)+"))/"+(HZ_LAT[1]-HZ_LAT[0]).toFixed(2)+",0.008,0.992)*0.5;",
  "  vec3 hzC=texture2D(uHz,vec2(hzU,0.5+hzV)).rgb; vec2 hzM=texture2D(uHz,vec2(hzU,hzV)).rg; hzC*=hzC;",
  "  float hzL=mix(1.0,0.02,uNight)*mix(1.0,0.25,smoothstep(0.0,0.3,uDusk));",
  "  col=mix(col, mix(hzC*hzL, col, hzM.g*0.92), hzM.r); }"].join("\n");
/* --- sky dome: gradient, sun, prairie cumulus; the baked clouds, coloured for each; night: stars, moon, town glow on the horizon; the baked horizon band --- */
function stripSkyMat(){
  return new THREE.ShaderMaterial({ defines:GFX==="lite"?{}:{SK_FINE:1}, uniforms:{ uHz:hzUni(), uNo:noiseUni(), uSk:skUni(), uSun:{value:STRIP_SUN_DAY.clone()}, uMoon:{value:STRIP_MOON.clone()}, uNight:{value:0}, uGain:{value:1}, uSat:{value:1}, uHor:{value:new THREE.Vector3().fromArray(STRIP_HOR)}, uHorN:{value:new THREE.Vector3().fromArray(STRIP_HOR_N)}, uDusk:{value:0}, uDuskSun:{value:STRIP_SUN_DUSK.clone()} },
    vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",
    fragmentShader:[ "uniform sampler2D uHz; uniform vec3 uSun; uniform vec3 uMoon; uniform float uNight; uniform float uGain; uniform float uSat; uniform vec3 uHor; uniform vec3 uHorN; uniform float uDusk; uniform vec3 uDuskSun; varying vec3 vDir;", STRIP_GLSL_NOISE_TN, STRIP_GLSL_SK,
      "float h3(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }",
      "void main(){ vec3 d=normalize(vDir); float h=d.y, up=clamp(h,0.0,1.0);",
      " vec3 zen=vec3(0.05,0.155,0.46);",
      " vec3 day=mix(uHor,zen,pow(up,0.5)); day=mix(day,uHor*0.92,smoothstep(0.0,-0.05,h));",
      " float sd=max(dot(d,uSun),0.0); vec3 sunc=vec3(1.0,0.80,0.52);",
      " day+=sunc*(pow(sd,5.0)*0.16+pow(sd,48.0)*0.3)*(1.0-uNight);",
      /* the sun lights the day clouds warm white, the open sky fills their bases blue grey; late in the 24 Hours the low-sun light takes over */
      " vec3 cl; float cov=skClouds(d,cl), low=1.0-smoothstep(0.08,0.33,uSun.y);",
      " vec3 dc=min(cl.x*vec3(3.3,3.1,2.75)*(1.0-low)+cl.z*vec3(2.6,1.4,0.75)*low+cl.y*mix(vec3(0.33,0.39,0.50),uHor*0.55,low),vec3(1.15));",
      " day=mix(day,mix(dc,uHor,0.35*(1.0-smoothstep(0.0,0.2,h))),cov);",
      " day+=sunc*smoothstep(0.99955,0.9998,sd)*5.0*(1.0-cov);",
      " vec3 nt=mix(uHorN,vec3(0.0015,0.0025,0.008),pow(up,0.35));",
      " vec2 az=normalize(d.xz+vec2(1e-4)); float town=pow(max(0.0,1.0-abs(h)*7.0),2.2)*(0.35+0.65*pow(max(0.0,dot(az,normalize(vec2(-0.7,-0.7)))),3.0));",
      " nt+=vec3(0.075,0.04,0.015)*town;",
      " vec3 sp=d*150.0, sc=floor(sp)+0.5; float s=h3(floor(sp)); vec3 so=normalize(sc)*150.0, sq=abs(so-sc);",
      " float star=1.4*step(0.986,s)*step(max(sq.x,max(sq.y,sq.z)),0.2)*smoothstep(0.3,0.06,length(sp-so))*smoothstep(0.03,0.25,h)*(1.0-cov*0.9);",
      " nt+=vec3(0.75,0.8,1.0)*star*(0.35+0.65*fract(s*173.1));",
      " float md=max(dot(d,uMoon),0.0); nt+=vec3(0.85,0.88,0.95)*smoothstep(0.99965,0.99985,md)+vec3(0.03,0.035,0.05)*pow(md,40.0);",
      " nt=mix(nt,vec3(0.006,0.007,0.011)+vec3(0.03,0.018,0.008)*town,cov*0.75);",
      " vec3 col=mix(day,nt,uNight);",
      /* race-night dusk: sunset glow downtrack fading to blue hour, clouds lit pink from below */
      " if(uDusk>0.0){ vec3 ds=uDuskSun; float sdd=max(dot(d,ds),0.0), aw=0.5+0.5*dot(az,normalize(ds.xz)), hb=clamp(h,0.0,1.0);",
      "  vec3 dk=mix(vec3(0.95,0.34,0.09)*(0.18+0.82*pow(aw,3.0)), vec3(0.15,0.09,0.20), smoothstep(0.0,0.17,hb));",
      "  dk=mix(dk,vec3(0.016,0.03,0.09),smoothstep(0.1,0.62,hb));",
      "  dk+=vec3(1.0,0.5,0.2)*pow(sdd,22.0)*0.55+vec3(1.0,0.72,0.42)*smoothstep(0.9993,0.9997,sdd)*3.0*step(-0.002,h);",
      "  dk=mix(dk,vec3(0.03,0.025,0.035),smoothstep(0.0,-0.05,h));",
      "  vec3 dcl=cl.z*vec3(2.3,0.85,0.34)+cl.y*mix(vec3(0.035,0.032,0.06),vec3(0.16,0.07,0.06),aw*aw);",
      "  dk=mix(dk,dcl,cov*0.9); dk*=0.22+0.78*uDusk;",
      "  col=mix(col,dk,smoothstep(0.0,0.3,uDusk)); }",
      STRIP_GLSL_HZ,
      " gl_FragColor=vec4(mix(vec3(dot(col,vec3(0.25,0.62,0.13))),col,uSat)*uGain,1.0);",
      " gl_FragColor=linearToOutputTexel(gl_FragColor); }"].join("\n"),
    side:THREE.BackSide, depthWrite:false, fog:false, toneMapped:false });
}

/* --- canvas art: sponsor/marker atlas, smoke puff, flame --- */
function stripAtlas(){
  var c=newCanvas(1024,512), x=c.getContext("2d"), F="'Chakra Petch','Arial Narrow',Arial,sans-serif";
  function panel(x0,y0,w,h,bg,fg,txt,sz,sub){ x.fillStyle=bg; x.fillRect(x0,y0,w,h); x.fillStyle=fg; x.font="700 "+sz+"px "+F; x.textAlign="center"; x.textBaseline="middle"; x.fillText(txt, x0+w/2, y0+h/2+2);
    if(sub){ x.fillStyle=sub; x.fillRect(x0,y0+h-7,w,5); } }
  /* row 0: wall banners (340×64 each) */
  panel(0,0,340,64,"#1d4787","#f4f1e8","SECTION LINE",42,"#d9a52b");
  panel(342,0,340,64,"#e5701f","#141414","COULEE FUELS",42,"#141414");
  panel(684,0,340,64,"#131416","#f2c22c","NORTHWIND TYRE",40,"#f2c22c");
  /* row 1: long raceway sign */
  panel(0,66,1024,62,"#f1ede2","#1d4787","SECTION LINE DRAGWAY · SASKATOON",46,"#1d4787");
  /* row 2: finish checker + second-tier banners */
  for(var i=0;i<32;i++) for(var j=0;j<4;j++){ x.fillStyle=((i+j)&1)?"#111":"#f2f2f2"; x.fillRect(i*16, 130+j*16, 16,16); }
  panel(512,130,256,64,"#b7261d","#f4f1e8","PRAIRIE FIRE",34);
  panel(768,130,256,64,"#2c6b3a","#f4f1e8","HALCYON GT",36);
  /* row 3: marker boards 5 × 204×120 */
  var mk=["60 FT","330","1/8","1000","1/4"];
  for(i=0;i<5;i++){ var bx=i*205; x.fillStyle="#1a1a1a"; x.fillRect(bx,196,203,122); x.fillStyle="#f4efe2"; x.fillRect(bx+6,202,191,110); x.fillStyle="#141414"; x.font="700 "+(mk[i].length>4?66:78)+"px "+F; x.textAlign="center"; x.textBaseline="middle"; x.fillText(mk[i], bx+101, 260); }
  /* row 4: hauler liveries 512×120 ×2 */
  panel(0,322,510,120,"#e9e6dc","#1d4787","SECTION LINE RACING",50,"#d9a52b");
  panel(512,322,512,120,"#1b1d20","#e5701f","COULEE FUELS",64,"#e5701f");
  /* row 5: tower windows strip */
  x.fillStyle="#0e1418"; x.fillRect(0,446,1024,64); for(i=0;i<16;i++){ x.fillStyle="#26343d"; x.fillRect(i*64+4,450,56,56); x.fillStyle="rgba(170,200,220,0.25)"; x.fillRect(i*64+6,452,20,52); }
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=MAXANISO; return t;
}
var STRIP_UV={ ban:[[0,1-64/512,340/1024,1],[342/1024,1-64/512,682/1024,1],[684/1024,1-64/512,1,1],[512/1024,1-194/512,768/1024,1-130/512],[768/1024,1-194/512,1,1-130/512]],
  raceway:[0,1-128/512,1,1-66/512], finish:[0,1-194/512,0.5,1-130/512],
  mark:function(i){ return [i*205/1024, 1-318/512, (i*205+203)/1024, 1-196/512]; },
  haul:[[0,1-442/512,510/1024,1-322/512],[512/1024,1-442/512,1,1-322/512]], win:[0,1-510/512,1,1-446/512] };
function stripFenceTex(){
  var c=newCanvas(64,64), x=c.getContext("2d"); x.strokeStyle="rgba(200,205,210,0.9)"; x.lineWidth=2.5;
  x.beginPath(); x.moveTo(0,0); x.lineTo(64,64); x.moveTo(64,0); x.lineTo(0,64); x.moveTo(-32,0); x.lineTo(32,64); x.moveTo(32,0); x.lineTo(96,64); x.moveTo(96,0); x.lineTo(32,64); x.moveTo(32,0); x.lineTo(-32,64); x.stroke();
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}

/* --- the prairie & the plant --- */
function buildStripScene(){
  var S2=new THREE.Scene(); STRIP.scene=S2; STRIP.tier=GFX;
  var lite=(GFX==="lite"), i, j, k, side, x, z;
  /* lights */
  var hemi=new THREE.HemisphereLight(0xcfdcf0, 0x6a5a3c, 0.32); S2.add(hemi); STRIP.hemi=hemi;
  var sun=new THREE.DirectionalLight(0xffe6c4, 2.1); sun.castShadow=true; var ms=lite?1024:2048; sun.shadow.mapSize.set(ms,ms);
  var shc=sun.shadow.camera; shc.left=-30; shc.right=30; shc.top=30; shc.bottom=-30; shc.near=1; shc.far=260; sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.03;
  S2.add(sun); S2.add(sun.target); STRIP.sun=sun;
  var flood=new THREE.DirectionalLight(0xfff2dc, 0); flood.position.set(0,40,30); S2.add(flood); S2.add(flood.target); STRIP.flood=flood;
  var flash=new THREE.PointLight(0xff8a30, 0, 9, 2); flash.position.set(0,-50,0); S2.add(flash); STRIP.flash=flash;
  /* sky + fog + big world */
  var sky=new THREE.Mesh(new THREE.SphereGeometry(3000, 40, 20), stripSkyMat()); sky.frustumCulled=false; stripSkyLate(sky); S2.add(sky); STRIP.sky=sky;
  S2.fog=new THREE.Fog(0xffffff, 170, 3400); STRIP.fog=S2.fog;
  var decal={value:stripDecalTex()};   /* painted markings (lane numbers, staging lanes, return road) sampled by both surface shaders */
  /* 24 x 24 pieces, not one quad: on a single 8 km quad the depth near the camera is worked out so roughly that the
     ground can win over the track a few cm above it (it showed as cobbles flashing over the asphalt) */
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000, 24, 24), stripSurfMat(STRIP_GLSL_GROUND, null, {uDecal:decal})); ground.rotation.x=-PI/2; ground.position.set(350,-0.03,0); ground.receiveShadow=true; S2.add(ground);
  var trackW=15, trackL=STRIP_TRACK_END+80;
  var track=new THREE.Mesh(new THREE.PlaneGeometry(trackL, trackW), stripSurfMat(STRIP_GLSL_TRACK, null, Object.assign({uDecal:decal}, STRIP_U), STRIP_TRACK_POST)); track.rotation.x=-PI/2; track.position.set(-80+trackL/2, 0, 0); track.receiveShadow=true; S2.add(track);

  var M=STRIP.mats;
  M.solid=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.86});
  M.metal=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.42, metalness:0.65});
  M.lamp=new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false, color:0x777777});
  M.beam=new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0.0, depthWrite:false, blending:THREE.AdditiveBlending, fog:true, side:THREE.DoubleSide});
  M.sign=new THREE.MeshStandardMaterial({map:stripAtlas(), roughness:0.72});
  M.fence=new THREE.MeshBasicMaterial({map:stripFenceTex(), transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide, color:0x9aa0a6});
  M.wall=lite?M.solid:vkWallMat();
  var rng=function(s){ var t=Math.sin(s*127.1)*43758.5453; return t-Math.floor(t); };
  var B=new StripBatch(), V=STRIP.kit=new VenueSet(S2);   /* V: the modelled buildings and vehicles, and the plain shapes that stand in for them (vis/venue-kit.js) */
  var CONC=0xc9c4b6, CONC2=0xb4ae9f, STEEL=0x8d9296, DARK=0x2a2c2f;

  /* guardwalls + sponsor panels + catch fence (the near wall opens at x 738-772 for the turn-off to the return road) */
  var fenceG=[], TO0=738, TO1=772;
  function fencePanel(cx, cy, cz, len, h, ry){ var g=new THREE.PlaneGeometry(len, h).toNonIndexed(), uv=g.attributes.uv; for(var q=0;q<uv.count;q++) uv.setXY(q, uv.getX(q)*len/0.9, uv.getY(q)*h/0.9);
    if(ry) g.rotateY(ry); g.translate(cx, cy, cz); fenceG.push(g); }
  for(side=-1; side<=1; side+=2){
    var wz=side*7.78, x0=-75, x1=STRIP_TRACK_END;
    (side>0?[[x0,TO0],[TO1,x1]]:[[x0,x1]]).forEach(function(sg){
      B.box("wall", (sg[0]+sg[1])/2, 0.53, wz, sg[1]-sg[0], 1.06, 0.56, CONC);
      B.box("wall", (sg[0]+sg[1])/2, 1.075, wz, sg[1]-sg[0], 0.05, 0.4, CONC2); });
    for(x=-60, k=0; x<x1-10; x+=8.5, k++){ if(side>0 && x>TO0-4 && x<TO1+4) continue;
      var pick=((k*7+(side>0?1:0)*3)%5); var uvr=STRIP_UV.ban[pick];
      B.add("sign","plane",[x, 0.56, side*7.495],[5.4,0.82,1],0xffffff,[0, side>0?PI:0, 0],uvr); }
    /* catch fence along the launch half on both sides */
    var fx0=-40, fx1=440;
    for(x=fx0; x<=fx1; x+=10) B.add("metal","cyl6",[x, 2.3, side*7.9],[0.07,2.5,0.07],STEEL);
    B.box("metal", (fx0+fx1)/2, 3.55, side*7.9, fx1-fx0, 0.05, 0.05, STEEL);
    fencePanel((fx0+fx1)/2, 2.32, side*7.9, fx1-fx0, 2.45, 0);
    /* timing blocks at every increment, both lanes (lane edges + centre) */
    var marks=[18.288,100.584,201.168,304.8,402.336];
    for(i=0;i<marks.length;i++){ if(i||side<0){ B.box("solid", marks[i], 0.2, side*7.3, 0.3, 0.4, 0.3, 0x3a3d40); B.box("lamp", marks[i]-0.16, 0.25, side*7.3, 0.02, 0.08, 0.08, 0xff3322); }   /* not the near 60 ft one: it sits in front of the pan camera's lens */
      /* marker boards on posts behind the wall, angled to read from the chase and the side */
      var mx=marks[i]-2, mz=side*9.6; B.add("metal","cyl6",[mx, 1.9, mz],[0.14,3.8,0.14],STEEL);
      B.add("sign","plane",[mx, 3.4, mz],[3.2,1.9,1],0xffffff,[0, side<0?-0.62:-(PI-0.62), 0],STRIP_UV.mark(i));
      var mry=side<0?-0.62:-(PI-0.62); B.add("solid","box",[mx-Math.sin(mry)*0.05, 3.4, mz-Math.cos(mry)*0.05],[3.3,2.0,0.06],0x1a1a1a,[0,mry,0]); }
  }
  /* staging beams: photocell posts on both edges of both lanes */
  for(var ln=-1; ln<=1; ln+=2){ var lzc=ln*STRIP_LANE;
    for(side=-1; side<=1; side+=2){ var pz=lzc+side*2.15; if(Math.abs(pz)<0.5) pz=side*0.45;
      B.box("solid", 0.0, 0.18, pz, 0.16, 0.36, 0.16, 0x2b2d30); B.box("solid", -0.18, 0.18, pz, 0.16, 0.36, 0.16, 0x2b2d30);
      B.box("lamp", 0.0, 0.2, pz-side*0.085, 0.06, 0.06, 0.01, 0xff2a1a); B.box("lamp", -0.18, 0.2, pz-side*0.085, 0.06, 0.06, 0.01, 0xff2a1a); }
    /* water box curbs */
    B.box("solid", -10, 0.035, lzc+2.3, 10, 0.1, 0.12, 0xd9d4c6); B.box("solid", -10, 0.035, lzc-2.3, 10, 0.1, 0.12, 0xd9d4c6);   /* fix pack: set into the pad */
    B.box("solid", -10, 0.002, lzc+2.3, 10.06, 0.006, 0.18, 0x26272a); B.box("solid", -10, 0.002, lzc-2.3, 10.06, 0.006, 0.18, 0x26272a);   /* grime line where the curb meets the pad */
  }
  /* burnout-box water hose reel + cones behind the line */
  B.add("solid","cone",[-15.5,0.35,6.6],[0.4,0.7,0.4],0xe36a17); B.add("solid","cone",[-15.5,0.35,-6.6],[0.4,0.7,0.4],0xe36a17);
  /* v2: traffic cones: lane split behind the box, the shutdown centreline, the turn-off */
  function tcone(cx, cz){ B.box("solid", cx, 0.015, cz, 0.38, 0.03, 0.38, 0xe8641a); B.add("solid","tcone",[cx, 0.31, cz],[0.3,0.56,0.3],0xf06a1c);
    B.add("solid","cyl",[cx, 0.36, cz],[0.19,0.09,0.19],0xf3f1ea); }
  tcone(-19,0); tcone(-23,0); tcone(-27,0); tcone(-16.2,5.7); tcone(-16.2,-5.7);
  for(x=480; x<=760; x+=40) tcone(x, 0);
  tcone(705,5.9); tcone(715,5.4); tcone(725,4.9); tcone(735,4.4);

  /* the tree (pole, housing, visors) — bulbs are separate emissive meshes */
  var TX=6.0;
  B.add("metal","cyl",[TX, 0.7, 0],[0.16,1.4,0.16],DARK); B.box("solid", TX, 0.03, 0, 0.8, 0.06, 0.8, 0x3a3c3f);
  B.box("solid", TX, 2.42, 0, 0.26, 2.3, 0.86, 0x121315); B.box("solid", TX+0.06, 3.66, 0, 0.16, 0.12, 0.86, 0x121315);
  var bulbY={pre:3.44, stage:3.2, a1:2.9, a2:2.55, a3:2.2, g:1.85, r:1.5};
  for(var nm in bulbY){ for(side=-1; side<=1; side+=2) B.box("solid", TX-0.2, bulbY[nm]+0.13, side*0.24, 0.16, 0.025, 0.3, 0x0c0c0d); }
  /* fix pack: the back of the tree (what the chase cam sees): a grey service door with ribs and a stencilled lane split, not a black slab */
  B.box("solid", TX+0.135, 2.42, 0, 0.02, 2.18, 0.78, 0x8b9096); B.box("solid", TX+0.15, 2.42, 0, 0.012, 2.1, 0.035, 0xe1b21c);
  for(k=0;k<4;k++) B.box("metal", TX+0.15, 1.55+k*0.58, 0, 0.02, 0.04, 0.7, 0x7d8388);
  B.box("solid", TX+0.15, 3.25, 0.2, 0.012, 0.1, 0.14, 0xe9e5da); B.box("solid", TX+0.15, 3.25, -0.2, 0.012, 0.1, 0.14, 0xe9e5da);
  /* start-line timing tower (far side, behind the line) */
  var TWX=-24, TWZ=-15;
  V.B.box("solid", TWX, 3.2, TWZ, 10, 6.4, 6, 0xd8d2c2); V.B.box("solid", TWX, 6.65, TWZ, 10.8, 0.5, 6.8, 0x2a2c2f);
  V.B.box("solid", TWX, 8.2, TWZ, 7, 2.6, 4.6, 0xe7e2d6); V.B.box("solid", TWX, 9.65, TWZ, 7.8, 0.35, 5.4, 0x2a2c2f);
  V.B.add("sign","plane",[TWX, 8.25, TWZ+2.31],[6.6,1.6,1],0xffffff,null,[0,1-510/512,0.45,1-446/512]);
  V.B.add("sign","plane",[TWX+3.51, 8.25, TWZ],[4.2,1.6,1],0xffffff,[0,PI/2,0],[0,1-510/512,0.3,1-446/512]);
  B.add("sign","plane",[TWX, 5.2, TWZ+3.06],[9.6,0.9,1],0xffffff,null,STRIP_UV.raceway);
  V.B.box("lamp", TWX, 8.25, TWZ+2.33, 6.4, 0.3, 0.01, 0xffd79a);
  V.B.add("metal","cyl6",[TWX-3.5, 13.5, TWZ-1.5],[0.08,7,0.08],STEEL);
  V.put("tower", TWX, 0, TWZ, 0, {cast:true});
  /* raceway gantry downtrack + finish gantry */
  function gantry(gx, uv, h){ V.B.box("metal", gx, h/2, -8.6, 0.35, h, 0.35, STEEL); V.B.box("metal", gx, h/2, 8.6, 0.35, h, 0.35, STEEL); V.B.box("metal", gx, h+0.2, 0, 0.4, 0.4, 17.6, STEEL);
    V.put("gantry", gx, 0, 0, 0, {s:[1,(h+0.15)/7.6,1], cast:true});
    B.add("sign","plane",[gx-0.29, h-0.55, 0],[14,1.2,1],0xffffff,[0,-PI/2,0],uv); B.add("solid","plane",[gx-0.27, h-0.55, 0],[14,1.2,1],0x222428,[0,PI/2,0]); }
  gantry(122, STRIP_UV.raceway, 7.6); gantry(STRIP_Q+0.3, STRIP_UV.finish, 7.2);
  /* grandstand (far side, along the launch area) with a canopy */
  var GX0=-8, GX1=140, seats=vkStand(V, {x:GX0, z:-9.6, ry:0, n:8, rng:rng, empty:0.24});
  V.B.add("sign","plane",[(GX0+GX1)/2, 10.4, -12.29],[40,1.9,1],0xffffff,null,STRIP_UV.raceway);
  V.N.add("sign","plane",[(GX0+GX1)/2, 12.05, -11.2],[40,1.9,1],0xffffff,null,STRIP_UV.raceway); V.N.add("solid","plane",[(GX0+GX1)/2, 12.05, -11.24],[40,1.9,1],0x222428,[0,PI,0]);
  /* light poles (both sides, every 55 m) with lamp heads and fake light shafts for night */
  STRIP.poles=[];
  for(x=-45; x<=STRIP_TRACK_END-20; x+=55){ for(side=-1; side<=1; side+=2){ var plz=side*(side<0 && x>=GX0-6 && x<=GX1+6 ? 9.0 : 10.6);
    V.put("pole", x, 0, plz, side<0?0:PI, {cast:true}); V.B.add("metal","cyl",[x, 9, plz],[0.34,18,0.34],0x9aa0a6); V.B.box("metal", x, 18.2, plz-side*0.2, 0.3, 0.3, 3.2, 0x80868c);
    for(k=-1;k<=1;k+=2){ V.B.box("metal", x, 18.55, plz-side*0.2+k*0.8, 0.7, 0.5, 0.6, 0x5a5f65); V.B.box("lamp", x, 18.29, plz-side*0.2+k*0.8, 0.62, 0.02, 0.52, 0xfff0d0);
      B.add("beam","beam",[x, 9.2, plz-side*(0.2+2.4)+k*0.8],[5.2,18,5.2],0xffe8c0,[side*0.26,0,0]); }
    STRIP.poles.push(new THREE.Vector3(x, 18.3, plz)); } }
  /* shutdown: sand trap past the end of the strip, curbed, with a catch net across it */
  for(side=-1; side<=1; side+=2) B.box("solid", 820, 0.22, side*9.3, 74, 0.44, 0.45, CONC);
  B.box("solid", 781.5, 0.08, 0, 3, 0.16, 15, CONC2);
  for(z=-9; z<=9.01; z+=3) B.add("metal","cyl6",[851, 2.35, z],[0.16,4.7,0.16],STEEL);
  B.box("metal", 851, 4.66, 0, 0.08, 0.08, 18.4, STEEL); B.box("metal", 851, 0.3, 0, 0.12, 0.12, 18.4, STEEL);
  fencePanel(851, 2.4, 0, 18, 4.2, PI/2);
  for(i=0;i<5;i++) B.box("solid", 760+i*1.2, 0.5, 0, 0.9, 1.0, 0.9, i%2?0xe8641a:0xf3f1ea);   /* barrels at the end of the shutdown */
  /* the pits (instanced pit spaces + crews) and the staging lanes (static cars) */
  var ppl=[];
  STRIP.kits=stripBuildPits(S2, B, ppl, rng, V);
  stripBuildStaging(V, ppl, rng);
  /* bleacher + fence near the finish on the near side */
  for(x=276;x<=330;x+=6) V.put("bleacher", x, 0, 10.5, PI);
  for(i=0;i<5;i++){ V.B.box("solid", 300, 0.25+i*0.28, 10.5+i*0.75, 60, 0.5+i*0.56, 0.75, i%2?0xb8b2a4:0xc4beb0); }
  /* the ambulance by the tower, tyre stacks on the wall ends, speakers, and food, tables, toilets and sponsor flags past the end of the stand (models only) */
  V.put("ambulance", -40, 0, -12.6, 0, {cast:true}); V.put("cart", -33.4, 0, -11.4, 0.5, {cast:true}); V.put("canopy", -50, 0, -13.5, 0.05, {c1:0x1d4787, cast:true});
  for(i=0;i<8;i++) V.put("tyres", -76-(i%4)*0.74, 0, (i<4?-1:1)*7.78, i, {c1:i%2?0xb7261d:0xe6e3da, cast:true});
  for(x=48;x<=270;x+=55) V.put("speaker", x, 0, 9.5, 0, {});
  for(i=0;i<6;i++) V.put("flag", 143+i*4.2, 0, -9.1, 0.15*i, {c1:[0x1d4787,0xe5701f,0xb7261d,0x2c6b3a,0xd9a52b,0x1b1d20][i]});
  [[151,-15,0xc8a640,0xb7261d],[160,-15.4,0xe6e3da,0x1d4787],[169,-15,0x2c6b3a,0xe6e3da]].forEach(function(q,n){ V.put("concession", q[0], 0, q[1], (n-1)*-0.05, {c1:q[2], c2:q[3], cast:true}); });
  for(i=0;i<7;i++) V.put("loo", 176+i*1.35, 0, -17, 0, {c1:i%3?0x2f5f8c:0x3f7a52, cast:true});
  for(i=0;i<6;i++){ V.put("table", 149+i*4.1, 0, -10.9-(i%2)*0.7, rng(i+3)*0.6-0.3, {cast:true}); if(i%2) V.put("bin", 147.4+i*4.1, 0, -12.6, 0, {c1:0x2c6b3a}); }
  /* scoreboard frames near the stripe (boards themselves are dynamic) */
  for(side=-1; side<=1; side+=2){ var sbx=STRIP_Q+26, sbz=side*10.8, ry2=side<0?-PI/2+0.55:-PI/2-0.55;
    for(var sp2=-1; sp2<=1; sp2+=2) B.box("metal", sbx-Math.sin(ry2)*0.75+Math.cos(ry2)*sp2*2.6, 3.3, sbz-Math.cos(ry2)*0.75-Math.sin(ry2)*sp2*2.6, 0.35, 6.6, 0.35, STEEL);   /* posts behind the board (one stood in front of its lower half) */
    B.add("solid","box",[sbx-Math.sin(ry2)*0.3, 6.7, sbz-Math.cos(ry2)*0.3],[9.0,4.7,0.4],0x151618,[0,ry2,0]);
    B.add("solid","box",[sbx-Math.sin(ry2)*0.3, 9.66, sbz-Math.cos(ry2)*0.3],[9.0,1.3,0.4],0x151618,[0,ry2,0]); }   /* v2: title header */
  /* grain elevators: the prairie skyline (one downtrack, one behind the start, one far off) */
  function elevator(ex, ez, s, col, rot){
    var cs=Math.cos(rot||0), sn2=Math.sin(rot||0); function P(dx,dz){ return [ex+dx*cs-dz*sn2, ez+dx*sn2+dz*cs]; }
    var p=P(0,0); B.box("solid", p[0], 11*s, p[1], 11*s, 22*s, 11*s, col, rot);
    p=P(0,0); B.add("solid","prism",[p[0], 22*s, p[1]],[11.4*s, 3.2*s, 11.4*s],col,[0,rot||0,0]);
    p=P(0,0); B.box("solid", p[0], 27*s, p[1], 4.8*s, 5*s, 5.2*s, col, rot); B.add("solid","prism",[p[0], 29.5*s, p[1]],[5.2*s,1.8*s,5.6*s],0x4a4644,[0,rot||0,0]);
    p=P(9.5*s,0); B.box("solid", p[0], 7*s, p[1], 8*s, 14*s, 9*s, col, rot); B.add("solid","prism",[p[0], 14*s, p[1]],[8.2*s,2*s,9.4*s],0x4a4644,[0,rot||0,0]);
    p=P(-8*s,0); B.box("solid", p[0], 3*s, p[1], 6*s, 6*s, 7*s, 0x8a8478, rot);
  }
  elevator(1180, -210, 1.0, 0x8e2f23, 0.3); elevator(1215, -225, 0.9, 0xb9a57a, 0.3);
  elevator(-760, -420, 1.1, 0x9b3a2a, -0.5); elevator(420, 1400, 1.0, 0xa89a78, 1.1); elevator(-300, 1150, 0.9, 0x8e2f23, 0.6);
  /* farmyards: house, red barn, quonset */
  function yard(fx, fz, rot){ B.box("solid", fx, 3, fz, 9, 6, 7, 0xe8e4da, rot); B.add("solid","prism",[fx,6,fz],[9.4,3,7.6],0x3c3a38,[0,rot,0]);
    B.box("solid", fx+22, 5, fz+4, 16, 10, 12, 0x9a2e22, rot); B.add("solid","prism",[fx+22,10,fz+4],[16.4,5,12.6],0x5a5a5a,[0,rot,0]);
    B.add("metal","cyl",[fx-18, 0, fz+10],[14,26,14],0x8f959b,[PI/2,rot,0]); }
  yard(520,-340,0.2); yard(-180,-520,-0.4); yard(900,380,0.7); yard(150,620,0.1);
  (function(){ var n=0, q, o=0; fenceG.forEach(function(g){ n+=g.attributes.position.count; });
    var pos=new Float32Array(n*3), uv=new Float32Array(n*2); fenceG.forEach(function(g){ pos.set(g.attributes.position.array, o*3); uv.set(g.attributes.uv.array, o*2); o+=g.attributes.position.count; g.dispose(); });
    var fg=new THREE.BufferGeometry(); fg.setAttribute("position",new THREE.BufferAttribute(pos,3)); fg.setAttribute("uv",new THREE.BufferAttribute(uv,2)); fg.computeBoundingSphere();
    M.fence.map.repeat.set(1,1); S2.add(new THREE.Mesh(fg, M.fence)); })();
  /* shelterbelts around the yards and along the mile roads (vis/trees.js) */
  (function(){ var pts=[], s;
    var belts=[[520,-340,0.2],[-180,-520,-0.4],[900,380,0.7],[150,620,0.1],[1180,-210,0.3],[-760,-420,-0.5]];
    belts.forEach(function(b,bi){ for(var q=0;q<26;q++){ var a=b[2], along=-30+q*4.2, off=-28+rng(bi*50+q)*3; if(q>=14){ along=-30+(q-14)*5; off=40+rng(q*3+bi)*3; }
      pts.push([b[0]+along*Math.cos(a)-off*Math.sin(a), b[1]+along*Math.sin(a)+off*Math.cos(a), 4+rng(q+bi*7)*3]); } });
    for(s=0;s<60;s++){ pts.push([-600+s*32+rng(s)*10, -1207+rng(s+3)*6, 3+rng(s+5)*2.5]); pts.push([-400+s*30, 1210+rng(s+8)*6, 3+rng(s+2)*2.5]); }
    sceneTrees(S2, pts, rng); })();
  /* build the merged meshes */
  V.close(M); B.build("wall", M.wall, true); B.build("solid", M.solid, true); B.build("metal", M.metal, true); STRIP.lampMesh=B.build("lamp", M.lamp, false); B.build("sign", M.sign, true);
  STRIP.beamMesh=B.build("beam", M.beam, false); if(STRIP.beamMesh){ STRIP.beamMesh.receiveShadow=false; STRIP.beamMesh.visible=false; STRIP.beamMesh.renderOrder=4; }

  /* crowd: billboard people on the grandstand rows and the near bleacher (+ the pit and staging crews collected above), one draw;
     built at Ultra density, ranked, and thinned per tier by instance count (stripVenueTier) */
  (function(){ var s2, r2;
    seats.forEach(function(q,n){ ppl.push({p:q, r:rng(n*7.3+0.5), xx:q[0], card:(q[3]+(q[0]>60?1:0))%3, stand:true}); });
    for(r2=0;r2<5;r2++){ for(x=272; x<328; x+=0.7){ if(rng(x*1.7+r2*5.3)<0.4) continue; var wx=(x-272)*2.6-8;
      ppl.push({p:[x, 0.5+r2*0.56+0.12, 10.5+r2*0.75], r:rng(x*5.1+r2*2.3+0.9), xx:wx, card:(r2+(wx>60?1:0))%3, stand:true}); } }
    if(!lite) for(s2=0;s2<26;s2++) ppl.push({p:[148+rng(s2*3.7)*27, 0.12, -12.3+rng(s2*5.9)*2.6], r:rng(s2*2.3), card:-1});   /* the food line */
    STRIP.crowd=stripBuildCrowd(S2, ppl, rng); })();

  /* Christmas tree bulbs — names kept: {p,o}{pre,stage,a1,a2,a3,g,r} */
  STRIP.tree={bulbs:{}, halos:{}};
  var haloTex=stripFlameTex();
  function bulb(name, y, z, col, r, pair){
    var geo=pair ? (function(){ var g1=new THREE.CylinderGeometry(r,r,0.06,14).toNonIndexed(); g1.rotateZ(PI/2); var a=g1.clone().translate(0,0,-0.09), b2=g1.clone().translate(0,0,0.09);
        var pos=new Float32Array(a.attributes.position.count*6), nor=new Float32Array(pos.length); pos.set(a.attributes.position.array); pos.set(b2.attributes.position.array, a.attributes.position.array.length);
        nor.set(a.attributes.normal.array); nor.set(b2.attributes.normal.array, a.attributes.normal.array.length);
        var gg=new THREE.BufferGeometry(); gg.setAttribute("position",new THREE.BufferAttribute(pos,3)); gg.setAttribute("normal",new THREE.BufferAttribute(nor,3)); return gg; })()
      : new THREE.CylinderGeometry(r,r,0.07,18).rotateZ(PI/2);
    var off=new THREE.Color(col).multiplyScalar(0.16);
    var b=new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color:off, emissive:col, emissiveIntensity:0, roughness:0.25, metalness:0}));
    b.position.set(TX-0.15, y, z); S2.add(b); STRIP.tree.bulbs[name]=b;
    var h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex, color:col, transparent:true, opacity:0.85, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false}));
    h.position.set(TX-0.3, y, z); var hs=pair?0.55:0.8; h.scale.set(hs,hs,hs); h.userData.s=hs; h.visible=false; S2.add(h); STRIP.tree.halos[name]=h; }
  for(side=-1; side<=1; side+=2){ var bz=side*0.24, tag=side>0?"p":"o";
    bulb(tag+"pre", bulbY.pre, bz, 0xffe9a8, 0.055, true); bulb(tag+"stage", bulbY.stage, bz, 0xffe9a8, 0.055, true);
    bulb(tag+"a1", bulbY.a1, bz, 0xffa01e, 0.13); bulb(tag+"a2", bulbY.a2, bz, 0xffa01e, 0.13); bulb(tag+"a3", bulbY.a3, bz, 0xffa01e, 0.13);
    bulb(tag+"g", bulbY.g, bz, 0x3dff6a, 0.13); bulb(tag+"r", bulbY.r, bz, 0xff2a22, 0.13); }

  /* scoreboards (canvas, redrawn when a time comes in) */
  STRIP.board={};
  for(side=-1; side<=1; side+=2){ var cv=newCanvas(512,256), tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; tx.anisotropy=MAXANISO;
    var bm=new THREE.Mesh(new THREE.PlaneGeometry(8.4,4.2), new THREE.MeshBasicMaterial({map:tx, toneMapped:false, color:0xdddddd}));
    bm.position.set(STRIP_Q+26, 6.7, side*10.8); bm.rotation.y=side<0?-PI/2+0.55:-PI/2-0.55; S2.add(bm);
    STRIP.board[side>0?"p":"o"]={cv:cv, tex:tx, mesh:bm, key:""}; }
  /* v2: round title over both boards: one canvas, both quads in one mesh */
  (function(){ var cv=newCanvas(512,64), tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; tx.anisotropy=MAXANISO; var gs=[];
    for(var sd=-1; sd<=1; sd+=2){ var g=new THREE.PlaneGeometry(8.4,1.05); g.rotateY(sd<0?-PI/2+0.55:-PI/2-0.55); g.translate(STRIP_Q+26, 9.66, sd*10.8); gs.push(g); }
    var pos=new Float32Array(gs[0].attributes.position.array.length*2), uv=new Float32Array(gs[0].attributes.uv.array.length*2), idx=[];
    pos.set(gs[0].attributes.position.array); pos.set(gs[1].attributes.position.array, gs[0].attributes.position.array.length);
    uv.set(gs[0].attributes.uv.array); uv.set(gs[1].attributes.uv.array, gs[0].attributes.uv.array.length);
    var i0=gs[0].index.array, nv=gs[0].attributes.position.count; for(var q=0;q<i0.length;q++) idx.push(i0[q]); for(q=0;q<i0.length;q++) idx.push(i0[q]+nv);
    var gg=new THREE.BufferGeometry(); gg.setAttribute("position",new THREE.BufferAttribute(pos,3)); gg.setAttribute("uv",new THREE.BufferAttribute(uv,2)); gg.setIndex(idx);
    var tm=new THREE.Mesh(gg, new THREE.MeshBasicMaterial({map:tx, toneMapped:false, color:0xdddddd})); S2.add(tm);
    STRIP.title={cv:cv, tex:tx, mesh:tm, key:""}; gs.forEach(function(g){ g.dispose(); }); })();
  stripBoardDraw({}, true);

  /* effects */
  STRIP.fx=new StripFx(lite?420:760, "smoke", stripSmokeTex(), {lit:true, str:true}); S2.add(STRIP.fx.mesh);   /* v3: lit, normal-mapped smoke; stretched jets/cones */
  STRIP.fxFire=new StripFx(lite?140:240, "fire", stripFlameTex(true), {str:true}); S2.add(STRIP.fxFire.mesh);
  STRIP.fxAdd=new StripFx(lite?140:240, "add", haloTex, {str:true}); S2.add(STRIP.fxAdd.mesh);
  STRIP.marks=stripMarksInit(lite?160:260); S2.add(STRIP.marks.mesh);

  stripVenueTier();
  STRIP.cam=new THREE.PerspectiveCamera(46, 1, 0.3, 4200); STRIP.built=true;
  STRIP.night=null; stripSetNight(false);
}
