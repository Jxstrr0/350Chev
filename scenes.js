/*pew-scenes 1.76.241.0*/
var STRIP_TRACK_END=780,STRIP_Q=402.336,STRIP_LANE=2.5
var STRIP_U={uTime:{value:0},uHaze:{value:0},uShine:{value:new THREE.Vector2},uRip:{value:0},uHorC:{value:new THREE.Color(.52,.6,.7)},uCrowdLit:{value:0},uGlare:{value:0},uSunW:{value:new THREE.Vector3(0,1,0)},uGlareC:{value:new THREE.Color(1,.6,.35)}}
var STRIP_SUN_DAY=new THREE.Vector3(-.55,.36,.75).normalize(),STRIP_MOON=new THREE.Vector3(.45,.42,-.78).normalize()
var STRIP_HOR=[.52,.6,.7],STRIP_HOR_N=[.016,.019,.03],STRIP_HOR_D=[.2,.1,.1]
var STRIP_SUN_DUSK=new THREE.Vector3(.86,.03,-.5).normalize(),STRIP_DUSK_LIGHT=new THREE.Vector3(.82,.2,-.54).normalize()
function stripLabel(e,t,a){var r=document.createElement("canvas")
r.width=256
r.height=96
var o=r.getContext("2d")
o.fillStyle="#f4efe2"
o.fillRect(0,0,256,96)
o.fillStyle="#1a1a1a"
o.font="bold 54px 'Barlow Condensed','Arial Narrow',sans-serif"
o.textAlign="center"
o.textBaseline="middle"
o.fillText(e,128,50)
var s=new THREE.CanvasTexture(r)
s.encoding=THREE.sRGBEncoding
var n=new THREE.Mesh(new THREE.PlaneGeometry(t,a),new THREE.MeshStandardMaterial({map:s,roughness:.8}))
return n}var SB_GEO=null
function sbGeo(){if(SB_GEO)return SB_GEO
SB_GEO={box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),cyl:new THREE.CylinderGeometry(.5,.5,1,10).toNonIndexed(),cyl6:new THREE.CylinderGeometry(.5,.5,1,6).toNonIndexed(),cone:new THREE.CylinderGeometry(0,.5,1,4).toNonIndexed(),plane:new THREE.PlaneGeometry(1,1).toNonIndexed(),prism:null,beam:new THREE.CylinderGeometry(.08,.5,1,12,1,true).toNonIndexed(),tcone:new THREE.CylinderGeometry(.11,.5,1,12).toNonIndexed(),sph:new THREE.SphereGeometry(.5,12,8).toNonIndexed(),taper:new THREE.CylinderGeometry(.4,.5,1,10).toNonIndexed()}
var e=new THREE.BufferGeometry,t=[-.5,0,-.5,.5,0,-.5,.5,.5,0,-.5,0,-.5,.5,.5,0,-.5,.5,0,.5,0,.5,-.5,0,.5,-.5,.5,0,.5,0,.5,-.5,.5,0,.5,.5,0,-.5,0,.5,-.5,0,-.5,-.5,.5,0,.5,0,-.5,.5,0,.5,.5,.5,0]
e.setAttribute("position",new THREE.Float32BufferAttribute(t,3))
e.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(t.length/3*2).fill(0),2))
e.computeVertexNormals()
SB_GEO.prism=e
return SB_GEO}var _sbE=new THREE.Euler,_sbQ=new THREE.Quaternion,_sbP=new THREE.Vector3,_sbS=new THREE.Vector3
function StripBatch(){this.b={}}StripBatch.prototype.add=function(e,t,a,r,o,s,n){var i=new THREE.Matrix4
_sbE.set(s?s[0]:0,s?s[1]:0,s?s[2]:0)
_sbQ.setFromEuler(_sbE)
i.compose(_sbP.set(a[0],a[1],a[2]),_sbQ,_sbS.set(r[0],r[1],r[2]));(this.b[e]||(this.b[e]=[])).push({g:sbGeo()[t],m:i,c:o,uv:n})}
StripBatch.prototype.box=function(e,t,a,r,o,s,n,i,l){this.add(e,"box",[t,a,r],[o,s,n],i,l?[0,l,0]:null)}
StripBatch.prototype.build=function(e,t,a,r){var o=this.b[e]
if(!o||!o.length)return null
var s=0,n,i
for(n=0;n<o.length;n++)s+=o[n].g.attributes.position.count
var l=new Float32Array(s*3),c=new Float32Array(s*3),f=new Float32Array(s*2),u=new Float32Array(s*3)
var d=0,p=new THREE.Matrix3,h=new THREE.Vector3,m=new THREE.Color
for(n=0;n<o.length;n++){var v=o[n],T=v.g.attributes.position,x=v.g.attributes.normal,E=v.g.attributes.uv
p.getNormalMatrix(v.m)
m.set(v.c||16777215).convertSRGBToLinear()
for(i=0;i<T.count;i++,d++){h.fromBufferAttribute(T,i).applyMatrix4(v.m)
l[d*3]=h.x
l[d*3+1]=h.y
l[d*3+2]=h.z
h.fromBufferAttribute(x,i).applyMatrix3(p).normalize()
c[d*3]=h.x
c[d*3+1]=h.y
c[d*3+2]=h.z
var b=E?E.getX(i):0,_=E?E.getY(i):0
if(v.uv){b=v.uv[0]+b*(v.uv[2]-v.uv[0])
_=v.uv[1]+_*(v.uv[3]-v.uv[1])}f[d*2]=b
f[d*2+1]=_
u[d*3]=m.r
u[d*3+1]=m.g
u[d*3+2]=m.b}}var g=new THREE.BufferGeometry
g.setAttribute("position",new THREE.BufferAttribute(l,3))
g.setAttribute("normal",new THREE.BufferAttribute(c,3))
g.setAttribute("uv",new THREE.BufferAttribute(f,2))
g.setAttribute("color",new THREE.BufferAttribute(u,3))
g.computeBoundingSphere()
var R=new THREE.Mesh(g,t)
R.castShadow=!!a
R.receiveShadow=true
R.matrixAutoUpdate=false;(r||STRIP.scene).add(R)
return R}
var STRIP_GLSL_NOISE=["float sh(vec2 p){ vec3 p3=fract(vec3(p.xyx)*0.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }","float sn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(sh(i),sh(i+vec2(1.0,0.0)),f.x), mix(sh(i+vec2(0.0,1.0)),sh(i+vec2(1.0,1.0)),f.x), f.y); }","float sfbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*sn(p); p=p*2.03+vec2(17.1,9.3); a*=0.5; } return s; }"].join("\n")
var STRIP_NO={u:null},STRIP_GLSL_TN="uniform sampler2D uNo; vec4 snv(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return texture2D(uNo,(i+f+0.5)*0.015625); }\nfloat tn(vec2 p){ return snv(p).r; }\n",STRIP_GLSL_SNF="\nfloat snf(vec2 p, float k){ return k>0.0?sn(p):0.5; }",STRIP_GLSL_NOISE_TN=STRIP_GLSL_TN+STRIP_GLSL_NOISE+STRIP_GLSL_SNF,STRIP_GLSL_NOISE_LITE=STRIP_GLSL_TN+STRIP_GLSL_NOISE.replace(/float sn\(vec2 p\)\{.*\}/,"float sn(vec2 p){ return snv(p).r; }")+STRIP_GLSL_SNF
function noiseUni(){if(STRIP_NO.u)return STRIP_NO.u
var e=new Uint8Array(64*64*4),t,a=7
for(t=0;t<e.length;t++){a=a*16807%2147483647
e[t]=a>>8}var r=new THREE.DataTexture(e,64,64,THREE.RGBAFormat)
r.wrapS=r.wrapT=THREE.RepeatWrapping
r.magFilter=r.minFilter=THREE.LinearFilter
r.needsUpdate=true
return STRIP_NO.u={value:r}}var STRIP_GLSL_DECAL=["uniform sampler2D uDecal;","float dcl(vec2 p, vec2 c, vec2 fw, vec2 hs, vec4 cell){ vec2 d=p-c, rt=vec2(-fw.y,fw.x); vec2 q=vec2(dot(d,rt),dot(d,fw))/(2.0*hs)+0.5;","  float ins=step(0.0,q.x)*step(q.x,1.0)*step(0.0,q.y)*step(q.y,1.0); return ins*texture2D(uDecal,cell.xy+clamp(q,0.0,1.0)*cell.zw).r; }"].join("\n")
var STRIP_GLSL_TRACK=["uniform float uTime; uniform float uHaze; uniform vec2 uShine; uniform float uRip; uniform vec3 uHorC; uniform float uGlare; uniform vec3 uSunW; uniform vec3 uGlareC;",STRIP_GLSL_DECAL,"float gWet=0.0, gMir=0.0, gRefl=0.0, gGlare=0.0; vec2 gRip=vec2(0.0);","vec3 stripSurf(vec3 w, out float rough){","  float x=w.x, z=w.z, az=abs(z); float d=length(w-cameraPosition);","  float fine=1.0-smoothstep(20.0,80.0,d), mid=1.0-smoothstep(60.0,260.0,d);","  float n1=sn(w.xz*vec2(0.21,0.7)), n2=sn(w.xz*2.7), n3=sn(w.xz*13.0);","  float conc=smoothstep(-17.0,-16.0,x)*(1.0-smoothstep(99.93,100.07,x));","  vec3 asph=vec3(0.062,0.063,0.067)*(0.78+0.38*n1)+(n3-0.5)*0.035*fine;","  vec3 cr=vec3(0.19,0.187,0.178)*(0.86+0.2*n1+(n2-0.5)*0.12*fine);","  float jx=abs(fract(x/4.57+0.5)-0.5)*4.57, jz=abs(fract((z+7.5)/3.75+0.5)-0.5)*3.75;","  cr*=1.0-0.4*max(1.0-smoothstep(0.012,0.04,jx),1.0-smoothstep(0.012,0.04,jz))*(1.0-smoothstep(12.0,55.0,d));","#if STRIP_TIER<1","  asph*=bkAsph(w.xz,0.8); cr*=bkConc(w.xz,0.9);","#endif","  vec3 c=mix(asph,cr,conc); rough=mix(0.9,0.8,conc);","#if STRIP_TIER>=1","  float aH; vec3 am=sfAsphFx(w.xz,fine,aH); float slab=sh(vec2(floor(x/4.57),floor((z+7.5)/3.75))), jm=max(1.0-smoothstep(0.012,0.04,jx),1.0-smoothstep(0.012,0.04,jz))*(1.0-smoothstep(12.0,70.0,d));","  vec3 cm=vec3(1.0+0.1*(slab-0.5)+0.04*(sn(w.xz*47.0)-0.5)*aaf(0.021))*(1.0-0.3*sfBlot(w.xz*vec2(0.6,2.0),0.5,0.6,0.85,4.0));","  cm*=bkConc(w.xz,0.9); gBn=mix(gBn,gBk,conc); c*=mix(am,cm,conc); gH=mix(aH,0.0026*sn(w.xz*61.0)*aaf(0.0165)-0.008*jm,conc); gHK=0.6;","  float sx=x-100.0+(sn(vec2(z*2.3,5.0))-0.5)*0.07, seam=1.0-smoothstep(0.012,0.032,abs(sx)), rp=step(0.03,sx)*(1.0-smoothstep(1.1,1.3,sx))*(1.0-conc);","  c*=1.0-0.5*seam-0.16*rp; gH-=0.009*seam; gH*=1.0-0.6*rp;","#endif","  c*=1.0-0.7*(1.0-smoothstep(0.025,0.07,abs(x-100.0)))-0.12*(1.0-smoothstep(0.07,0.5,abs(x-100.0)))*step(100.0,x);","  float lc=z>0.0?2.5:-2.5; float dz=abs(z-lc);","  float tyre=exp(-pow((dz-0.82)/0.30,2.0)), broad=exp(-pow(dz/1.45,2.0));","  float fx=smoothstep(-4.8,-3.6,x);","  float launch=fx*(0.9*exp(-max(x,0.0)/80.0)+0.38*exp(-max(x,0.0)/520.0))*(1.0-smoothstep(640.0,700.0,x));","  float streak=0.7+0.3*sn(vec2(x*0.5,dz*20.0))*mid+0.15*(1.0-mid);","  float rub=clamp(tyre*launch*1.35*streak+broad*launch*0.55,0.0,0.95);","  float bo=smoothstep(-5.6,-4.8,x)*(1.0-smoothstep(-0.4,0.6,x))*tyre*(0.55+0.45*sn(vec2(x*2.5,dz*28.0)));","  rub=max(rub,bo*0.97);","#if STRIP_TIER>=1","  float mb=fx*launch*smoothstep(1.2,1.7,dz)*(1.0-smoothstep(3.4,4.2,dz))*smoothstep(0.7,0.92,sn(w.xz*vec2(23.0,29.0)))*aaf(0.04);","  float trd=smoothstep(0.35,0.7,sin(dz*22.0+sin(x*1.9)*2.2+x*3.5)*0.5+0.5)*bo;","  rub=min(rub*(1.0-0.22*trd),0.97); gH*=1.0-0.75*rub; gH-=0.0022*trd; gH+=0.004*mb; rub=max(rub,mb*0.3);","#endif","  c=mix(c,vec3(0.018,0.018,0.02),rub); rough=mix(rough,0.55,rub);","  float prep=fx*exp(-pow((dz-0.82)/0.42,2.0))*(0.5+0.5*exp(-max(x,0.0)/260.0))*(1.0-smoothstep(560.0,700.0,x))*(0.85+0.15*n2);","  c=mix(c,vec3(0.021,0.02,0.021),prep*0.55); rough=mix(rough,0.4,prep*0.7); gRefl=prep*0.12;","  float vht=fx*(1.0-smoothstep(45.0,140.0,x))*clamp(0.6*broad+0.5*tyre,0.0,1.0)*(0.8+0.2*n1);","  c=mix(c,vec3(0.026,0.021,0.016),vht*0.4); rough=mix(rough,0.24,vht*0.9);","  float shn=(z>0.0?uShine.x:uShine.y)*smoothstep(-6.4,-5.4,x)*(1.0-smoothstep(0.5,7.0,x))*tyre*(0.55+0.45*sn(vec2(x*1.1,dz*36.0)));","  c=mix(c,vec3(0.01,0.01,0.011),shn*0.7); rough=mix(rough,0.1,shn);","  float wb=smoothstep(-15.2,-14.6,x)*(1.0-smoothstep(-5.6,-5.0,x))*(1.0-smoothstep(1.75,2.05,dz));","  float wtr=smoothstep(-5.8,-5.0,x)*(1.0-smoothstep(-4.5,1.5,x))*tyre;","  float wet=max(wb*(0.8+0.2*n2),wtr*0.85);","  c*=1.0-0.7*wet; rough=mix(rough,0.16,wet);","  float pool=wb*smoothstep(0.47,0.57,sn(w.xz*vec2(0.8,1.5)+3.0)+0.18*n2);","  c*=1.0-0.45*pool; rough=mix(rough,0.07,pool); gWet=max(wet,pool); gRefl=max(gRefl,pool*0.12);","  c*=1.0-0.55*(1.0-smoothstep(0.05,0.26,abs(dz-2.3)))*smoothstep(-15.3,-14.9,x)*(1.0-smoothstep(-5.1,-4.7,x));","  if(gWet>0.0){ vec2 q=w.xz*6.0; float t=uTime; gRip=vec2(sin(q.x+t*3.3+sn(q*0.6)*6.0), sin(q.y*1.3-t*2.6+sn(q*0.45+3.0)*6.0))*(0.03+0.16*uRip)*gWet; }","  if(uHaze>0.0){ vec3 vd=normalize(w-cameraPosition); float graze=1.0-smoothstep(0.004,0.032,-vd.y);","    float far=smoothstep(60.0,200.0,d)*(1.0-smoothstep(900.0,1500.0,d));","    float wob=0.7*sn(vec2(x*0.045-uTime*0.9,z*0.35+uTime*0.3))+0.3*sn(vec2(x*0.14+uTime*1.7,z*0.8));","    gMir=uHaze*graze*far*smoothstep(0.38,0.72,wob); c*=1.0-0.85*gMir; rough=mix(rough,0.9,gMir); }","  if(uGlare>0.0){ vec3 gv=normalize(w-cameraPosition); float gs=max(dot(reflect(gv,vec3(0.0,1.0,0.0)),uSunW),0.0);","    gGlare=uGlare*(0.25+0.75*(1.0-rough))*(0.55*pow(gs,5.0)+0.45*pow(gs,40.0))*(1.0-smoothstep(0.02,0.35,-gv.y)); }","  float ln=1.0-smoothstep(0.05,0.075,abs(x));","  ln=max(ln,(1.0-smoothstep(0.13,0.16,abs(x-402.336)))*(0.75+0.25*step(0.5,fract(z*1.0))));","  ln=max(ln,(1.0-smoothstep(0.05,0.075,abs(az-6.95)))*step(-76.0,x));","  float stg=step(-76.0,x)*(1.0-step(-31.0,x)); ln=max(ln,stg*(1.0-smoothstep(0.05,0.075,abs(az-3.73))));","  ln=max(ln,stg*(1.0-smoothstep(0.05,0.075,az))*step(0.45,fract(x/3.0))); ln=max(ln,(1.0-smoothstep(0.1,0.13,abs(x+31.0)))*step(az,6.95));","  if(x<-14.0){ vec2 f0=vec2(1.0,0.0), h0=vec2(0.72,1.45), h1=vec2(0.62,1.25);","    ln=max(ln,dcl(w.xz,vec2(-20.5,-2.5),f0,h0,vec4(0.0,0.5,0.125,0.5))+dcl(w.xz,vec2(-20.5,2.5),f0,h0,vec4(0.125,0.5,0.125,0.5)));","    ln=max(ln,dcl(w.xz,vec2(-34.0,-5.6),f0,h1,vec4(0.0,0.5,0.125,0.5))+dcl(w.xz,vec2(-34.0,-1.87),f0,h1,vec4(0.125,0.5,0.125,0.5))","      +dcl(w.xz,vec2(-34.0,1.87),f0,h1,vec4(0.25,0.5,0.125,0.5))+dcl(w.xz,vec2(-34.0,5.6),f0,h1,vec4(0.375,0.5,0.125,0.5))); }","  if(x>690.0) ln=max(ln,dcl(w.xz,vec2(714.0,4.4),normalize(vec2(1.0,0.42)),vec2(0.8,2.3),vec4(0.5,0.5,0.125,0.5))+dcl(w.xz,vec2(744.0,5.6),normalize(vec2(1.0,0.42)),vec2(0.8,2.3),vec4(0.5,0.5,0.125,0.5)));","  float st=(1.0-smoothstep(0.04,0.06,abs(x+0.18)))*(1.0-smoothstep(1.9,2.0,dz))*0.6;","  ln=max(ln,st*step(0.5,fract(dz*2.5)));","#if STRIP_TIER>=1","  ln*=(0.8+0.2*smoothstep(0.25,0.7,sn(w.xz*vec2(4.0,26.0))))*(1.0-0.4*sfBlot(w.xz,31.0,0.7,0.9,1.0)*aaf(0.03)); gH+=0.0015*ln;","#endif","  c=mix(c,vec3(0.74,0.73,0.69),ln*(1.0-rub*0.5));","  float cl=(1.0-smoothstep(0.05,0.075,az))*smoothstep(-2.0,-1.0,x);","  c=mix(c,vec3(0.78,0.52,0.06),cl);","  vec3 vdr=normalize(w-cameraPosition); gRefl*=pow(1.0-clamp(-vdr.y,0.0,1.0),4.0)*(1.0-ln);","#if STRIP_TIER>=1","  gH*=(1.0-0.92*gWet)*(1.0-0.8*shn)*(1.0-0.6*prep)*(1.0-0.7*vht)*(1.0-0.9*gMir);","  gBn*=(1.0-0.8*rub)*(1.0-0.92*gWet)*(1.0-0.8*shn)*(1.0-0.6*prep)*(1.0-0.7*vht)*(1.0-0.9*gMir)*(1.0-ln);","#endif","  return c; }"].join("\n")
var STRIP_GLSL_GROUND=[STRIP_GLSL_DECAL,"vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(30.0,140.0,d), mid=1.0-smoothstep(120.0,900.0,d);","  float inf=(1.0-smoothstep(70.0,80.0,abs(p.y)))*smoothstep(-300.0,-290.0,p.x)*(1.0-smoothstep(1020.0,1030.0,p.x));","  float mow=step(0.5,fract(p.x/8.0));","  vec3 grass=vec3(0.105,0.15,0.05)*(0.82+0.35*sn(p*0.06))*(1.0+(mow-0.5)*0.16*mid)*(0.9+0.2*sn(p*1.7)*fine);","  grass*=bkGrass(p,0.85);","  vec2 q=(p+vec2(402.0,402.0))/805.0; vec2 cell=floor(q); float h=sh(cell+17.0);","  vec3 fc= h<0.22?vec3(0.40,0.30,0.11): h<0.40?vec3(0.50,0.42,0.03): h<0.56?vec3(0.11,0.17,0.05): h<0.72?vec3(0.30,0.23,0.12): h<0.86?vec3(0.18,0.13,0.08):vec3(0.16,0.19,0.08);","  float dir=step(0.5,sh(cell+3.0)); float co=mix(p.x,p.y,dir);","  fc*=0.9+0.14*(0.5+0.5*sin(co*1.3))*mid+0.22*(sn(p*0.006+cell*7.0)-0.5);","  vec2 rp=abs(fract((p+vec2(402.0,402.0))/1609.0+0.5)-0.5)*1609.0; float road=1.0-smoothstep(4.0,7.0,min(rp.x,rp.y));","  fc=mix(fc,vec3(0.34,0.30,0.24),road);","#if STRIP_TIER>=1","  float gh; grass*=sfGrassFx(p,gh); float mowW=step(0.5,fract((p.x+(sn(p*0.02)-0.5)*2.6)/8.0)); grass*=(1.0+(mowW-0.5)*0.16*mid)/(1.0+(mow-0.5)*0.16*mid); gH=gh*inf; gHK=1.0;","#endif","  vec3 c=mix(fc,grass,inf);","  float rr=(1.0-smoothstep(2.7,3.0,abs(p.y-13.5)))*smoothstep(-95.0,-90.0,p.x)*(1.0-smoothstep(775.0,780.0,p.x));","  c=mix(c,vec3(0.07,0.07,0.075)*(0.85+0.3*sn(p*0.4)),rr);","  float pit=smoothstep(-162.0,-157.0,p.x)*(1.0-smoothstep(336.0,341.0,p.x))*smoothstep(17.0,18.0,p.y)*(1.0-smoothstep(68.0,69.0,p.y));","  c=mix(c,vec3(0.25,0.23,0.20)*(0.8+0.4*sn(p*1.1)),pit);","#if STRIP_TIER>=1","  float gvH; vec3 gvm=sfGravelFx(p,gvH); c*=mix(vec3(1.0),gvm,pit); gH=mix(gH,gvH,pit);","#endif","  float sp=(1.0-smoothstep(7.4,8.2,abs(p.y)))*smoothstep(-80.0,-75.0,p.x)*(1.0-smoothstep(785.0,790.0,p.x));","  c=mix(c,vec3(0.2,0.19,0.17),sp);","#if STRIP_TIER>=1","  float spH; vec3 spm=sfDirtFx(p,0.3,spH); c*=mix(vec3(1.0),spm,sp); gH=mix(gH,spH,sp);","#endif","  float ap=smoothstep(-153.0,-151.0,p.x)*(1.0-smoothstep(-80.5,-79.5,p.x))*(1.0-smoothstep(11.5,12.2,abs(p.y)));","  float tf=smoothstep(736.0,738.0,p.x)*(1.0-smoothstep(772.0,774.0,p.x))*smoothstep(6.8,7.2,p.y)*(1.0-smoothstep(11.0,11.6,p.y));","  c=mix(c,vec3(0.07,0.07,0.075)*(0.85+0.3*sn(p*0.4)),max(ap,tf));","#if STRIP_TIER>=1","  float ah=max(rr,max(ap,tf)); float rh; vec3 rm=sfAsphFx(p,fine,rh); c*=mix(vec3(1.0),rm,ah); gH=mix(gH,rh,ah); gBn*=ah;","#endif","  float sand=smoothstep(783.0,785.0,p.x)*(1.0-smoothstep(855.0,857.0,p.x))*(1.0-smoothstep(8.6,9.1,abs(p.y)));","  c=mix(c,vec3(0.44,0.36,0.24)*(0.82+0.3*sn(p*0.7)+0.12*(sn(p*6.0)-0.5)*fine)*(1.0+0.09*sin(p.y*21.0)*fine),sand);","#if STRIP_TIER>=1","  gH=mix(gH,0.012*sin(p.y*21.0+sn(p*0.5)*3.0)*aaf(0.3)+0.004*sn(p*23.0)*aaf(0.04),sand);","#endif","  float ry=abs(p.y-13.5), rl=rr*(1.0-smoothstep(0.05,0.08,abs(ry-2.7)));","  if(ry<3.0 && p.x<640.0){ vec2 fb=vec2(-1.0,0.0), hw=vec2(2.2,4.2), ha=vec2(0.85,2.3); vec4 cw=vec4(0.0,0.0,0.5,0.5), ca=vec4(0.5,0.5,0.125,0.5);","    float dm=dcl(p,vec2(560.0,13.5),fb,hw,cw)+dcl(p,vec2(260.0,13.5),fb,hw,cw)+dcl(p,vec2(-40.0,13.5),fb,hw,cw)+dcl(p,vec2(60.0,13.5),fb,hw,vec4(0.5,0.0,0.5,0.5));","    dm+=dcl(p,vec2(546.0,13.5),fb,ha,ca)+dcl(p,vec2(246.0,13.5),fb,ha,ca)+dcl(p,vec2(-54.0,13.5),fb,ha,ca); rl=max(rl,dm); }","  c=mix(c,vec3(0.72,0.71,0.66),rl);","  rough=0.96; return c; }"].join("\n")
var STRIP_TRACK_POST={normal:"normal=normalize(normal+(viewMatrix*vec4(gRip.x,0.0,gRip.y,0.0)).xyz);",emissive:"totalEmissiveRadiance+=uHorC*(gMir+gRefl)+uGlareC*gGlare;",light:"reflectedLight.directSpecular=min(reflectedLight.directSpecular, vec3(mix(64.0,0.14,uGlare))); reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular, vec3(mix(64.0,0.3,uGlare)));"}
var STRIP_BAKES=[["bkAsph","uBkA","asphalt",.5263,1],["bkConc","uBkC","concrete",.4348,0],["bkDirt","uBkD","dirt",.7143,1],["bkSalt","uBkS","salt",.625,1],["bkGrass","uBkG","grass",1,0]]
var STRIP_GLSL_BAKE="vec2 gBk=vec2(0.0);\n"+STRIP_BAKES.map(function(e){var t=e[1],a=e[3].toFixed(4),r=(e[3]/5.9).toFixed(4)
return"uniform sampler2D "+t+";\n"+(e[4]?"#if STRIP_TIER>=1\nuniform sampler2D "+t+"n;\n#endif\n":"")+"vec3 "+e[0]+"(vec2 p, float k){ vec3 a=texture2D("+t+",p*"+a+").rgb*2.0; float b=texture2D("+t+",vec2(p.y,-p.x)*"+r+"+0.37).g*2.0;\n"+(e[4]?"#if STRIP_TIER>=1\n  gBk=(texture2D("+t+"n,p*"+a+").rg*2.0-1.0)*k;\n#endif\n":"  gBk=vec2(0.0);\n")+"  return mix(vec3(1.0), a*(0.62+0.38*b), k); }"}).join("\n")
var STRIP_GLSL_DETAIL=["vec3 stripMacro(vec2 p){ float a=tn(p*0.0023+vec2(3.1,8.7)), b=tn(p*0.0091+vec2(19.3,4.4)), c=tn(p*0.037+vec2(7.7,13.1)), l=(a-0.5)*0.26+(b-0.5)*0.2+(c-0.5)*0.12;","  return vec3(1.0+l+(b-0.5)*0.05, 1.0+l, 1.0+l-(b-0.5)*0.06); }","float aaf(float cell){ return 1.0-smoothstep(0.3*cell,0.85*cell,gFP); }","float sfLine(vec2 p, float f, float w, float s){ vec2 q=p*f+s; q+=vec2(sn(q*1.7+3.0),sn(q*1.7+9.0))*0.9; float n=sn(q); return 1.0-smoothstep(w*0.4,w,abs(n-0.5)); }","float sfPatch(vec2 p, vec2 c, float s, float prob){ vec2 g=p/c, i=floor(g), f=fract(g); float r=sh(i+s); if(r>prob) return 0.0; vec2 o=vec2(sh(i+s+7.1),sh(i+s+13.3))*0.4, z=vec2(0.25+0.3*sh(i+s+3.7),0.25+0.3*sh(i+s+5.9));","  vec2 d=abs(f-0.5-(o-0.2))-z; float e=max(d.x,d.y)+(sn(p*3.0)-0.5)*0.05; return 1.0-smoothstep(-0.01,0.015,e); }","float sfBlot(vec2 p, float f, float lo, float hi, float s){ return smoothstep(lo,hi,sn(p*f+s)); }","vec3 sfGrassFx(vec2 p, out float h){ float fa=aaf(0.14), fb=aaf(0.034), tuft=snf(p*7.0,fa), blade=snf(p*29.0,fb), clump=tn(p*0.9+5.0), dry=tn(p*0.17+11.0);","  h=0.012*tuft*fa+0.006*blade*fb; float v=1.0+0.3*(clump-0.5)+0.14*(tuft-0.5)*fa+0.2*(blade-0.5)*fb;","  return mix(vec3(v), v*vec3(1.5,1.32,0.6), smoothstep(0.62,0.86,dry)*0.4); }","vec3 sfDirtFx(vec2 p, float k, out float h){ float fa=aaf(0.06), fb=aaf(0.0165), cl=sn(p*vec2(5.0,6.5)+2.0), cr=snf(p*17.0,fa), gr=snf(p*61.0,fb);","  float lump=smoothstep(0.38,0.8,cl); h=k*(0.028*lump+0.012*cr*fa)+0.003*gr*fb; float v=1.0+0.28*k*(lump-0.4)+0.16*(cr-0.5)*fa+0.12*(gr-0.5)*fb;","  return vec3(v, v*(1.0+0.05*(cl-0.5)), v*(1.0-0.06*(cl-0.5))); }","vec3 sfGravelFx(vec2 p, out float h){ float fa=aaf(0.038), fb=aaf(0.014), s1=snf(p*26.0,fa), s2=snf(p*71.0+4.0,fb); h=0.02*smoothstep(0.35,0.85,s1)*fa+0.008*smoothstep(0.4,0.9,s2)*fb;","  float v=1.0+0.34*(s1-0.5)*fa+0.3*(s2-0.5)*fb; return vec3(v)*(1.0+0.1*(tn(p*3.0)-0.5)); }","vec3 sfAsphFx(vec2 p, float fine, out float h){ float fa=aaf(0.077), fb=aaf(0.021), fc=aaf(0.0076), g1=snf(p*13.0,fa), g2=snf(p*47.0,fb), g3=snf(p*131.0,fc);","  h=0.0036*g1*fa+0.0014*g2*fb+0.0008*g3*fc; float v=1.0+0.05*(g2-0.5)*fb+0.07*(g1-0.5)*fa; vec3 bk=bkAsph(p,BK_FULL);","  float kn=smoothstep(0.52,0.72,sn(p*0.07+9.0))*aaf(0.022), snake=kn>0.0?sfLine(p*vec2(0.22,0.8),1.0,0.016,5.0)*kn:0.0;","  float kw=smoothstep(0.66,0.8,sn(p*0.11+4.0))*aaf(0.018), web=kw>0.0?sfLine(p*1.6,1.0,0.014,17.0)*kw:0.0;","  float cr=max(snake,web); v*=1.0-0.62*cr; h-=0.006*cr;","  float pat=sfPatch(p,vec2(23.0,31.0),11.0,0.34); v*=1.0-0.2*pat; h-=0.0025*pat; h*=1.0-0.5*pat;","  float oil=sfBlot(p*vec2(1.0,2.2),0.23,0.62,0.86,3.0)*0.5+sfBlot(p,1.1,0.66,0.9,8.0)*0.25; v*=1.0-0.4*oil;","  gBn=gBk*(1.0-0.8*cr)*(1.0-0.5*pat); return v*mix(bk,vec3(1.0),0.6*cr+0.35*oil); }"].join("\n").replace(/BK_FULL/g,"0.85")
function stripSurfMat(e,t,a,r){var o=GFX==="ultra"?2:GFX==="lite"?0:1
var s=new THREE.MeshStandardMaterial(Object.assign({color:16777215,roughness:.9,metalness:0},t||{}))
s.defines.STRIP_TIER=o
if(o)s.extensions={derivatives:true}
s.onBeforeCompile=function(t){if(a)for(var o in a)t.uniforms[o]=a[o]
if(r){if(r.normal)t.fragmentShader=t.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+r.normal)
if(r.emissive)t.fragmentShader=t.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n"+r.emissive)
if(r.light)t.fragmentShader=t.fragmentShader.replace("#include <lights_fragment_end>","#include <lights_fragment_end>\n"+r.light)}stripPatchSh(t,e)}
s.customProgramCacheKey=function(){return"strip_"+e.length}
return s}function stripPatchSh(e,t){var a=!!(e.defines&&e.defines.STRIP_TIER)
e.uniforms.uNo=noiseUni()
STRIP_BAKES.forEach(function(r){if(t.indexOf(r[0])<0&&!(r[0]==="bkAsph"&&a&&t.indexOf("sfAsphFx")>=0))return
e.uniforms[r[1]]=bakeUni(r[2])
if(r[4]&&a)e.uniforms[r[1]+"n"]=bakeUni(r[2]+"-n")})
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;").replace("#include <project_vertex>","#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;")
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;\nfloat gRough; float gH=0.0, gHK=0.0, gFP=0.0, gMacroK=1.0; vec2 gBn=vec2(0.0);\n"+"#if STRIP_TIER>=1\n"+STRIP_GLSL_NOISE_TN+"\n#else\n"+STRIP_GLSL_NOISE_LITE+"\n#endif\n"+STRIP_GLSL_BAKE+"\n#if STRIP_TIER>=1\n"+STRIP_GLSL_DETAIL+"\n#endif\n"+t).replace("#include <color_fragment>","#include <color_fragment>\n#if STRIP_TIER>=1\ngFP=length(fwidth(vWp));\n#endif\ndiffuseColor.rgb*=stripSurf(vWp,gRough);\n#if STRIP_TIER>=1\ndiffuseColor.rgb*=mix(vec3(1.0),stripMacro(vWp.xz),gMacroK);\n#endif").replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=gRough;").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n#if STRIP_TIER>=1\nif(gHK>0.0){ vec3 bSx=dFdx(-vViewPosition), bSy=dFdy(-vViewPosition); vec3 bR1=cross(bSy,normal), bR2=cross(normal,bSx); float bDet=dot(bSx,bR1)*faceDirection;\n  vec3 bGr=sign(bDet)*(dFdx(gH)*gHK*bR1+dFdy(gH)*gHK*bR2); float bL=length(bGr), bM=0.35*abs(bDet); if(bL>bM) bGr*=bM/bL; normal=normalize(abs(bDet)*normal-bGr); }\nnormal=normalize(normal+(viewMatrix*vec4(gBn.x,0.0,gBn.y,0.0)).xyz);\n#endif")}function stripMapMat(e,t,a,r){if(GFX==="lite"){if(!r)return e
var o="vec3 stripSurf(vec3 w, out float rough){ rough="+e.roughness.toFixed(3)+"; return bkAsph(w.xz,"+r.toFixed(2)+"); }"
e.defines.STRIP_TIER=0
e.onBeforeCompile=function(e){stripPatchSh(e,o)}
e.customProgramCacheKey=function(){return"stripmapL_"+a}
return e}e.defines.STRIP_TIER=GFX==="ultra"?2:1
e.extensions={derivatives:true}
e.onBeforeCompile=function(e){stripPatchSh(e,t)}
e.customProgramCacheKey=function(){return"stripmap_"+a}
return e}function stripSkyLate(e){e.renderOrder=1e3
skyKeep(e)
e.onBeforeRender=function(t,a){var r=(GFX==="lite"||SKYC.mir)&&skyKept(t,e),o=e.userData.kept
e.geometry.drawRange.count=r?0:Infinity
o.geometry.drawRange.count=r?Infinity:0
o.material.uniforms.uLin.value=SKYC.mir?1:0
if(a.userData.lateKey===GFX)return
a.userData.lateKey=GFX
a.traverse(function(e){var t=e.material
if(!e.isMesh||!t||!t.defines||t.defines.STRIP_TIER===undefined||t.transparent||e.userData.late)return
e.userData.late=1
e.renderOrder+=100})}
return e}var SKYC={rt:null,cam:null,sc:null,mesh:null,key:"",held:0,at:0,ok:false,mir:false,drift:"",vals:null,N:1024,STRIPS:8}
EVR.rest=function(){if(SKYC.rt){SKYC.rt.dispose()
SKYC.key=""}}
function skyKeep(e){var t=new THREE.ShaderMaterial({uniforms:{uC:{value:null},uLin:{value:0}},vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",fragmentShader:"uniform samplerCube uC; uniform float uLin; varying vec3 vDir; void main(){ vec3 c=textureCube(uC,vDir).rgb; if(uLin>0.5) c=pow(c,vec3(2.2)); gl_FragColor=vec4(c,1.0); }",side:THREE.BackSide,depthWrite:false})
var a=new THREE.Mesh(new THREE.BoxGeometry(2e3,2e3,2e3),t)
a.frustumCulled=false
a.renderOrder=1001
e.userData.kept=a
e.add(a)}function skyKept(e,t){var a=SKYC,r=t.material.uniforms,o=t.userData.drift||{},s=t.material.uuid,n="",i={},l,c
for(l in r){c=r[l].value
if(o[l]){i[l]=Math.round(c/o[l])*o[l]
n+=i[l].toFixed(5)+"|"}else s+="|"+(c&&c.isTexture?c.uuid:c&&c.toArray?c.toArray().join():c)}if(!a.rt){a.rt=new THREE.WebGLCubeRenderTarget(a.N,{format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,encoding:THREE.sRGBEncoding,depthBuffer:false,stencilBuffer:false})
a.rt.scissorTest=true
a.cam=new THREE.PerspectiveCamera(90,1,1,9e3)
a.sc=new THREE.Scene
a.mesh=new THREE.Mesh(new THREE.BoxGeometry(100,100,100))
a.mesh.frustumCulled=false
a.sc.add(a.mesh)}var f=6*a.STRIPS,u=0
if(s!==a.key){a.key=s
a.held=0
a.at=0
a.ok=false
return false}if(!a.ok){if(++a.held<8)return false
u=2
if(!a.at){a.vals=i
a.drift=n}}else if(a.at<f)u=1
else if(n!==a.drift){a.at=0
a.vals=i
a.drift=n
u=1}if(u){var d=e.getRenderTarget(),p=e.getActiveCubeFace(),h=e.autoClear,m=e.shadowMap.autoUpdate,v={},T=a.N/a.STRIPS
for(l in a.vals){v[l]=r[l].value
r[l].value=a.vals[l]}e.autoClear=false
e.shadowMap.autoUpdate=false
a.mesh.material=t.material
for(;u--&&a.at<f;a.at++){var x=Math.floor(a.at/a.STRIPS),E=SKY_FACE[x]
a.cam.up.set(E[0],E[1],E[2])
a.cam.lookAt(E[3],E[4],E[5])
a.rt.scissor.set(0,a.at%a.STRIPS*T,a.N,T)
e.setRenderTarget(a.rt,x)
e.render(a.sc,a.cam)}e.autoClear=h
e.shadowMap.autoUpdate=m
for(l in v)r[l].value=v[l]
e.setRenderTarget(d,p)
if(a.at>=f)a.ok=true}t.userData.kept.material.uniforms.uC.value=a.rt.texture
return a.ok}var SKY_FACE=[[0,-1,0,1,0,0],[0,-1,0,-1,0,0],[0,0,1,0,1,0],[0,0,-1,0,-1,0],[0,-1,0,0,0,1],[0,-1,0,0,0,-1]]
var HZ_LAT=[-.6,2.4],HZ={u:null}
function hzUni(){if(HZ.u)return HZ.u
var e=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat)
e.needsUpdate=true
HZ.u={value:e};(new THREE.TextureLoader).load("tex/hz-prairie.jpg",function(t){t.encoding=THREE.LinearEncoding
t.generateMipmaps=false
t.minFilter=THREE.LinearFilter
t.wrapS=THREE.RepeatWrapping
t.wrapT=THREE.ClampToEdgeWrapping
HZ.u.value=t
e.dispose()
if(STRIP.env)STRIP.env={}},undefined,function(){})
return HZ.u}var SKY_CL={u:null,want:null}
function skUni(){if(!SKY_CL.u){var e=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat)
e.needsUpdate=true
SKY_CL.u={value:e}}var t=GFX==="lite"?"tex/sk-cumulus-lite.jpg":"tex/sk-cumulus.jpg"
if(SKY_CL.want===t)return SKY_CL.u
SKY_CL.want=t;(new THREE.TextureLoader).load(t,function(e){if(SKY_CL.want!==t)return
e.encoding=THREE.LinearEncoding
e.generateMipmaps=false
e.minFilter=THREE.LinearFilter
e.wrapS=THREE.RepeatWrapping
e.wrapT=THREE.ClampToEdgeWrapping
var a=SKY_CL.u.value
SKY_CL.u.value=e
a.dispose()
if(STRIP.env)STRIP.env={}},undefined,function(){})
return SKY_CL.u}var STRIP_GLSL_SK=["uniform sampler2D uSk;","float skClouds(vec3 d, out vec3 lt){ float h=clamp(d.y,0.0,1.0); if(d.y<0.004){ lt=vec3(0.0); return 0.0; }"," float v=clamp(sqrt(asin(h)*0.63662),0.003,0.997)*0.5, u=0.5+atan(d.x,-d.z)*0.15915494;"," vec3 a=texture2D(uSk,vec2(u,0.5+v)).rgb; float k=texture2D(uSk,vec2(u,v)).r; a*=a; lt=vec3(a.r,a.g,k*k)*vec3(0.6,1.0,0.6); float c=a.b;","#ifdef SK_FINE"," if(c>0.01 && c<0.99){ vec2 q=d.xz/(h+0.12); vec2 qf=q*34.0+d.y*41.0; float n=0.5*tn(qf)+0.25*tn(qf*2.03+vec2(17.1,9.3))+0.125*tn(qf*4.12+vec2(43.8,28.2))+0.0625*tn(qf*8.36+vec2(106.0,66.5)); c=clamp(c+(n-0.47)*1.5*c*(1.0-c)*smoothstep(0.02,0.2,h),0.0,1.0); }","#endif"," return c; }"].join("\n")
var STRIP_GLSL_HZ=[" float hzE=asin(clamp(h,-1.0,1.0))*57.29578;"," if(hzE>"+HZ_LAT[0].toFixed(2)+" && hzE<"+HZ_LAT[1].toFixed(2)+"){ float hzU=0.5+atan(d.x,-d.z)*0.15915494, hzV=clamp((hzE-("+HZ_LAT[0].toFixed(2)+"))/"+(HZ_LAT[1]-HZ_LAT[0]).toFixed(2)+",0.008,0.992)*0.5;","  vec3 hzC=texture2D(uHz,vec2(hzU,0.5+hzV)).rgb; vec2 hzM=texture2D(uHz,vec2(hzU,hzV)).rg; hzC*=hzC;","  float hzL=mix(1.0,0.02,uNight)*mix(1.0,0.25,smoothstep(0.0,0.3,uDusk));","  col=mix(col, mix(hzC*hzL, col, hzM.g*0.92), hzM.r); }"].join("\n")
function stripSkyMat(){return new THREE.ShaderMaterial({defines:GFX==="lite"?{}:{SK_FINE:1},uniforms:{uHz:hzUni(),uNo:noiseUni(),uSk:skUni(),uSun:{value:STRIP_SUN_DAY.clone()},uMoon:{value:STRIP_MOON.clone()},uNight:{value:0},uGain:{value:1},uSat:{value:1},uHor:{value:(new THREE.Vector3).fromArray(STRIP_HOR)},uHorN:{value:(new THREE.Vector3).fromArray(STRIP_HOR_N)},uDusk:{value:0},uDuskSun:{value:STRIP_SUN_DUSK.clone()}},vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",fragmentShader:["uniform sampler2D uHz; uniform vec3 uSun; uniform vec3 uMoon; uniform float uNight; uniform float uGain; uniform float uSat; uniform vec3 uHor; uniform vec3 uHorN; uniform float uDusk; uniform vec3 uDuskSun; varying vec3 vDir;",STRIP_GLSL_NOISE_TN,STRIP_GLSL_SK,"float h3(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }","void main(){ vec3 d=normalize(vDir); float h=d.y, up=clamp(h,0.0,1.0);"," vec3 zen=vec3(0.05,0.155,0.46);"," vec3 day=mix(uHor,zen,pow(up,0.5)); day=mix(day,uHor*0.92,smoothstep(0.0,-0.05,h));"," float sd=max(dot(d,uSun),0.0); vec3 sunc=vec3(1.0,0.80,0.52);"," day+=sunc*(pow(sd,5.0)*0.16+pow(sd,48.0)*0.3)*(1.0-uNight);"," vec3 cl; float cov=skClouds(d,cl), low=1.0-smoothstep(0.08,0.33,uSun.y);"," vec3 dc=min(cl.x*vec3(3.3,3.1,2.75)*(1.0-low)+cl.z*vec3(2.6,1.4,0.75)*low+cl.y*mix(vec3(0.33,0.39,0.50),uHor*0.55,low),vec3(1.15));"," day=mix(day,mix(dc,uHor,0.35*(1.0-smoothstep(0.0,0.2,h))),cov);"," day+=sunc*smoothstep(0.99955,0.9998,sd)*5.0*(1.0-cov);"," vec3 nt=mix(uHorN,vec3(0.0015,0.0025,0.008),pow(up,0.35));"," vec2 az=normalize(d.xz+vec2(1e-4)); float town=pow(max(0.0,1.0-abs(h)*7.0),2.2)*(0.35+0.65*pow(max(0.0,dot(az,normalize(vec2(-0.7,-0.7)))),3.0));"," nt+=vec3(0.075,0.04,0.015)*town;"," vec3 sp=d*150.0, sc=floor(sp)+0.5; float s=h3(floor(sp)); vec3 so=normalize(sc)*150.0, sq=abs(so-sc);"," float star=1.4*step(0.986,s)*step(max(sq.x,max(sq.y,sq.z)),0.2)*smoothstep(0.3,0.06,length(sp-so))*smoothstep(0.03,0.25,h)*(1.0-cov*0.9);"," nt+=vec3(0.75,0.8,1.0)*star*(0.35+0.65*fract(s*173.1));"," float md=max(dot(d,uMoon),0.0); nt+=vec3(0.85,0.88,0.95)*smoothstep(0.99965,0.99985,md)+vec3(0.03,0.035,0.05)*pow(md,40.0);"," nt=mix(nt,vec3(0.006,0.007,0.011)+vec3(0.03,0.018,0.008)*town,cov*0.75);"," vec3 col=mix(day,nt,uNight);"," if(uDusk>0.0){ vec3 ds=uDuskSun; float sdd=max(dot(d,ds),0.0), aw=0.5+0.5*dot(az,normalize(ds.xz)), hb=clamp(h,0.0,1.0);","  vec3 dk=mix(vec3(0.95,0.34,0.09)*(0.18+0.82*pow(aw,3.0)), vec3(0.15,0.09,0.20), smoothstep(0.0,0.17,hb));","  dk=mix(dk,vec3(0.016,0.03,0.09),smoothstep(0.1,0.62,hb));","  dk+=vec3(1.0,0.5,0.2)*pow(sdd,22.0)*0.55+vec3(1.0,0.72,0.42)*smoothstep(0.9993,0.9997,sdd)*3.0*step(-0.002,h);","  dk=mix(dk,vec3(0.03,0.025,0.035),smoothstep(0.0,-0.05,h));","  vec3 dcl=cl.z*vec3(2.3,0.85,0.34)+cl.y*mix(vec3(0.035,0.032,0.06),vec3(0.16,0.07,0.06),aw*aw);","  dk=mix(dk,dcl,cov*0.9); dk*=0.22+0.78*uDusk;","  col=mix(col,dk,smoothstep(0.0,0.3,uDusk)); }",STRIP_GLSL_HZ," gl_FragColor=vec4(mix(vec3(dot(col,vec3(0.25,0.62,0.13))),col,uSat)*uGain,1.0);"," gl_FragColor=linearToOutputTexel(gl_FragColor); }"].join("\n"),side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false})}function stripAtlas(){var e=newCanvas(1024,512),t=e.getContext("2d"),a="'Chakra Petch','Arial Narrow',Arial,sans-serif"
function r(e,r,o,s,n,i,l,c,f){t.fillStyle=n
t.fillRect(e,r,o,s)
t.fillStyle=i
t.font="700 "+c+"px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(l,e+o/2,r+s/2+2)
if(f){t.fillStyle=f
t.fillRect(e,r+s-7,o,5)}}r(0,0,340,64,"#1d4787","#f4f1e8","SECTION LINE",42,"#d9a52b")
r(342,0,340,64,"#e5701f","#141414","COULEE FUELS",42,"#141414")
r(684,0,340,64,"#131416","#f2c22c","NORTHWIND TYRE",40,"#f2c22c")
r(0,66,1024,62,"#f1ede2","#1d4787","SECTION LINE DRAGWAY · SASKATOON",46,"#1d4787")
for(var o=0;o<32;o++)for(var s=0;s<4;s++){t.fillStyle=o+s&1?"#111":"#f2f2f2"
t.fillRect(o*16,130+s*16,16,16)}r(512,130,256,64,"#b7261d","#f4f1e8","PRAIRIE FIRE",34)
r(768,130,256,64,"#2c6b3a","#f4f1e8","HALCYON GT",36)
var n=["60 FT","330","1/8","1000","1/4"]
for(o=0;o<5;o++){var i=o*205
t.fillStyle="#1a1a1a"
t.fillRect(i,196,203,122)
t.fillStyle="#f4efe2"
t.fillRect(i+6,202,191,110)
t.fillStyle="#141414"
t.font="700 "+(n[o].length>4?66:78)+"px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(n[o],i+101,260)}r(0,322,510,120,"#e9e6dc","#1d4787","SECTION LINE RACING",50,"#d9a52b")
r(512,322,512,120,"#1b1d20","#e5701f","COULEE FUELS",64,"#e5701f")
t.fillStyle="#0e1418"
t.fillRect(0,446,1024,64)
for(o=0;o<16;o++){t.fillStyle="#26343d"
t.fillRect(o*64+4,450,56,56)
t.fillStyle="rgba(170,200,220,0.25)"
t.fillRect(o*64+6,452,20,52)}var l=new THREE.CanvasTexture(e)
l.encoding=THREE.sRGBEncoding
l.anisotropy=MAXANISO
return l}var STRIP_UV={ban:[[0,1-64/512,340/1024,1],[342/1024,1-64/512,682/1024,1],[684/1024,1-64/512,1,1],[512/1024,1-194/512,768/1024,1-130/512],[768/1024,1-194/512,1,1-130/512]],raceway:[0,1-128/512,1,1-66/512],finish:[0,1-194/512,.5,1-130/512],mark:function(e){return[e*205/1024,1-318/512,(e*205+203)/1024,1-196/512]},haul:[[0,1-442/512,510/1024,1-322/512],[512/1024,1-442/512,1,1-322/512]],win:[0,1-510/512,1,1-446/512]}
function stripFenceTex(){var e=newCanvas(64,64),t=e.getContext("2d")
t.strokeStyle="rgba(200,205,210,0.9)"
t.lineWidth=2.5
t.beginPath()
t.moveTo(0,0)
t.lineTo(64,64)
t.moveTo(64,0)
t.lineTo(0,64)
t.moveTo(-32,0)
t.lineTo(32,64)
t.moveTo(32,0)
t.lineTo(96,64)
t.moveTo(96,0)
t.lineTo(32,64)
t.moveTo(32,0)
t.lineTo(-32,64)
t.stroke()
var a=new THREE.CanvasTexture(e)
a.wrapS=a.wrapT=THREE.RepeatWrapping
return a}function buildStripScene(){var e=new THREE.Scene
STRIP.scene=e
STRIP.tier=GFX
var t=GFX==="lite",a,r,o,s,n,i
var l=new THREE.HemisphereLight(13622512,6969916,.32)
e.add(l)
STRIP.hemi=l
var c=new THREE.DirectionalLight(16770756,2.1)
c.castShadow=true
var f=t?1024:2048
c.shadow.mapSize.set(f,f)
var u=c.shadow.camera
u.left=-30
u.right=30
u.top=30
u.bottom=-30
u.near=1
u.far=260
c.shadow.bias=-6e-4
c.shadow.normalBias=.03
e.add(c)
e.add(c.target)
STRIP.sun=c
var d=new THREE.DirectionalLight(16773852,0)
d.position.set(0,40,30)
e.add(d)
e.add(d.target)
STRIP.flood=d
var p=new THREE.PointLight(16747056,0,9,2)
p.position.set(0,-50,0)
e.add(p)
STRIP.flash=p
var h=new THREE.Mesh(new THREE.SphereGeometry(3e3,40,20),stripSkyMat())
h.frustumCulled=false
stripSkyLate(h)
e.add(h)
STRIP.sky=h
e.fog=new THREE.Fog(16777215,170,3400)
STRIP.fog=e.fog
var m={value:stripDecalTex()}
var v=new THREE.Mesh(new THREE.PlaneGeometry(8e3,8e3,24,24),stripSurfMat(STRIP_GLSL_GROUND,null,{uDecal:m}))
v.rotation.x=-PI/2
v.position.set(350,-.03,0)
v.receiveShadow=true
e.add(v)
var T=15,x=STRIP_TRACK_END+80
var E=new THREE.Mesh(new THREE.PlaneGeometry(x,T),stripSurfMat(STRIP_GLSL_TRACK,null,Object.assign({uDecal:m},STRIP_U),STRIP_TRACK_POST))
E.rotation.x=-PI/2
E.position.set(-80+x/2,0,0)
E.receiveShadow=true
e.add(E)
var b=STRIP.mats
b.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
b.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.65})
b.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:7829367})
b.beam=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide})
b.sign=new THREE.MeshStandardMaterial({map:stripAtlas(),roughness:.72})
b.fence=new THREE.MeshBasicMaterial({map:stripFenceTex(),transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,color:10133670})
b.wall=t?b.solid:vkWallMat()
var _=function(e){var t=Math.sin(e*127.1)*43758.5453
return t-Math.floor(t)}
var g=new StripBatch,R=STRIP.kit=new VenueSet(e)
var w=13223094,S=11841183,M=9278102,y=2763823
var A=[],P=738,L=772
function H(e,t,a,r,o,s){var n=new THREE.PlaneGeometry(r,o).toNonIndexed(),i=n.attributes.uv
for(var l=0;l<i.count;l++)i.setXY(l,i.getX(l)*r/.9,i.getY(l)*o/.9)
if(s)n.rotateY(s)
n.translate(e,t,a)
A.push(n)}for(s=-1;s<=1;s+=2){var B=s*7.78,I=-75,O=STRIP_TRACK_END;(s>0?[[I,P],[L,O]]:[[I,O]]).forEach(function(e){g.box("wall",(e[0]+e[1])/2,.53,B,e[1]-e[0],1.06,.56,w)
g.box("wall",(e[0]+e[1])/2,1.075,B,e[1]-e[0],.05,.4,S)})
for(n=-60,o=0;n<O-10;n+=8.5,o++){if(s>0&&n>P-4&&n<L+4)continue
var G=(o*7+(s>0?1:0)*3)%5
var k=STRIP_UV.ban[G]
g.add("sign","plane",[n,.56,s*7.495],[5.4,.82,1],16777215,[0,s>0?PI:0,0],k)}var C=-40,F=440
for(n=C;n<=F;n+=10)g.add("metal","cyl6",[n,2.3,s*7.9],[.07,2.5,.07],M)
g.box("metal",(C+F)/2,3.55,s*7.9,F-C,.05,.05,M)
H((C+F)/2,2.32,s*7.9,F-C,2.45,0)
var D=[18.288,100.584,201.168,304.8,402.336]
for(a=0;a<D.length;a++){if(a||s<0){g.box("solid",D[a],.2,s*7.3,.3,.4,.3,3816768)
g.box("lamp",D[a]-.16,.25,s*7.3,.02,.08,.08,16724770)}var V=D[a]-2,z=s*9.6
g.add("metal","cyl6",[V,1.9,z],[.14,3.8,.14],M)
g.add("sign","plane",[V,3.4,z],[3.2,1.9,1],16777215,[0,s<0?-.62:-(PI-.62),0],STRIP_UV.mark(a))
var U=s<0?-.62:-(PI-.62)
g.add("solid","box",[V-Math.sin(U)*.05,3.4,z-Math.cos(U)*.05],[3.3,2,.06],1710618,[0,U,0])}}for(var N=-1;N<=1;N+=2){var X=N*STRIP_LANE
for(s=-1;s<=1;s+=2){var W=X+s*2.15
if(Math.abs(W)<.5)W=s*.45
g.box("solid",0,.18,W,.16,.36,.16,2829616)
g.box("solid",-.18,.18,W,.16,.36,.16,2829616)
g.box("lamp",0,.2,W-s*.085,.06,.06,.01,16722458)
g.box("lamp",-.18,.2,W-s*.085,.06,.06,.01,16722458)}g.box("solid",-10,.035,X+2.3,10,.1,.12,14275782)
g.box("solid",-10,.035,X-2.3,10,.1,.12,14275782)
g.box("solid",-10,.002,X+2.3,10.06,.006,.18,2500394)
g.box("solid",-10,.002,X-2.3,10.06,.006,.18,2500394)}g.add("solid","cone",[-15.5,.35,6.6],[.4,.7,.4],14903831)
g.add("solid","cone",[-15.5,.35,-6.6],[.4,.7,.4],14903831)
function K(e,t){g.box("solid",e,.015,t,.38,.03,.38,15229978)
g.add("solid","tcone",[e,.31,t],[.3,.56,.3],15755804)
g.add("solid","cyl",[e,.36,t],[.19,.09,.19],15987178)}K(-19,0)
K(-23,0)
K(-27,0)
K(-16.2,5.7)
K(-16.2,-5.7)
for(n=480;n<=760;n+=40)K(n,0)
K(705,5.9)
K(715,5.4)
K(725,4.9)
K(735,4.4)
var Y=6
g.add("metal","cyl",[Y,.7,0],[.16,1.4,.16],y)
g.box("solid",Y,.03,0,.8,.06,.8,3816511)
g.box("solid",Y,2.42,0,.26,2.3,.86,1184533)
g.box("solid",Y+.06,3.66,0,.16,.12,.86,1184533)
var q={pre:3.44,stage:3.2,a1:2.9,a2:2.55,a3:2.2,g:1.85,r:1.5}
for(var j in q){for(s=-1;s<=1;s+=2)g.box("solid",Y-.2,q[j]+.13,s*.24,.16,.025,.3,789517)}g.box("solid",Y+.135,2.42,0,.02,2.18,.78,9146518)
g.box("solid",Y+.15,2.42,0,.012,2.1,.035,14791196)
for(o=0;o<4;o++)g.box("metal",Y+.15,1.55+o*.58,0,.02,.04,.7,8225672)
g.box("solid",Y+.15,3.25,.2,.012,.1,.14,15328730)
g.box("solid",Y+.15,3.25,-.2,.012,.1,.14,15328730)
var Z=-24,Q=-15
R.B.box("solid",Z,3.2,Q,10,6.4,6,14209730)
R.B.box("solid",Z,6.65,Q,10.8,.5,6.8,2763823)
R.B.box("solid",Z,8.2,Q,7,2.6,4.6,15196886)
R.B.box("solid",Z,9.65,Q,7.8,.35,5.4,2763823)
R.B.add("sign","plane",[Z,8.25,Q+2.31],[6.6,1.6,1],16777215,null,[0,1-510/512,.45,1-446/512])
R.B.add("sign","plane",[Z+3.51,8.25,Q],[4.2,1.6,1],16777215,[0,PI/2,0],[0,1-510/512,.3,1-446/512])
g.add("sign","plane",[Z,5.2,Q+3.06],[9.6,.9,1],16777215,null,STRIP_UV.raceway)
R.B.box("lamp",Z,8.25,Q+2.33,6.4,.3,.01,16766874)
R.B.add("metal","cyl6",[Z-3.5,13.5,Q-1.5],[.08,7,.08],M)
R.put("tower",Z,0,Q,0,{cast:true})
function J(e,t,a){R.B.box("metal",e,a/2,-8.6,.35,a,.35,M)
R.B.box("metal",e,a/2,8.6,.35,a,.35,M)
R.B.box("metal",e,a+.2,0,.4,.4,17.6,M)
R.put("gantry",e,0,0,0,{s:[1,(a+.15)/7.6,1],cast:true})
g.add("sign","plane",[e-.29,a-.55,0],[14,1.2,1],16777215,[0,-PI/2,0],t)
g.add("solid","plane",[e-.27,a-.55,0],[14,1.2,1],2237480,[0,PI/2,0])}J(122,STRIP_UV.raceway,7.6)
J(STRIP_Q+.3,STRIP_UV.finish,7.2)
var $=-8,ee=140,te=vkStand(R,{x:$,z:-9.6,ry:0,n:8,rng:_,empty:.24})
R.B.add("sign","plane",[($+ee)/2,10.4,-12.29],[40,1.9,1],16777215,null,STRIP_UV.raceway)
R.N.add("sign","plane",[($+ee)/2,12.05,-11.2],[40,1.9,1],16777215,null,STRIP_UV.raceway)
R.N.add("solid","plane",[($+ee)/2,12.05,-11.24],[40,1.9,1],2237480,[0,PI,0])
STRIP.poles=[]
for(n=-45;n<=STRIP_TRACK_END-20;n+=55){for(s=-1;s<=1;s+=2){var ae=s*(s<0&&n>=$-6&&n<=ee+6?9:10.6)
R.put("pole",n,0,ae,s<0?0:PI,{cast:true})
R.B.add("metal","cyl",[n,9,ae],[.34,18,.34],10133670)
R.B.box("metal",n,18.2,ae-s*.2,.3,.3,3.2,8423052)
for(o=-1;o<=1;o+=2){R.B.box("metal",n,18.55,ae-s*.2+o*.8,.7,.5,.6,5922661)
R.B.box("lamp",n,18.29,ae-s*.2+o*.8,.62,.02,.52,16773328)
g.add("beam","beam",[n,9.2,ae-s*(.2+2.4)+o*.8],[5.2,18,5.2],16771264,[s*.26,0,0])}STRIP.poles.push(new THREE.Vector3(n,18.3,ae))}}for(s=-1;s<=1;s+=2)g.box("solid",820,.22,s*9.3,74,.44,.45,w)
g.box("solid",781.5,.08,0,3,.16,15,S)
for(i=-9;i<=9.01;i+=3)g.add("metal","cyl6",[851,2.35,i],[.16,4.7,.16],M)
g.box("metal",851,4.66,0,.08,.08,18.4,M)
g.box("metal",851,.3,0,.12,.12,18.4,M)
H(851,2.4,0,18,4.2,PI/2)
for(a=0;a<5;a++)g.box("solid",760+a*1.2,.5,0,.9,1,.9,a%2?15229978:15987178)
var re=[]
STRIP.kits=stripBuildPits(e,g,re,_,R)
stripBuildStaging(R,re,_)
for(n=276;n<=330;n+=6)R.put("bleacher",n,0,10.5,PI)
for(a=0;a<5;a++){R.B.box("solid",300,.25+a*.28,10.5+a*.75,60,.5+a*.56,.75,a%2?12104356:12893872)}R.put("ambulance",-40,0,-12.6,0,{cast:true})
R.put("cart",-33.4,0,-11.4,.5,{cast:true})
R.put("canopy",-50,0,-13.5,.05,{c1:1918855,cast:true})
for(a=0;a<8;a++)R.put("tyres",-76-a%4*.74,0,(a<4?-1:1)*7.78,a,{c1:a%2?12002845:15131610,cast:true})
for(n=48;n<=270;n+=55)R.put("speaker",n,0,9.5,0,{})
for(a=0;a<6;a++)R.put("flag",143+a*4.2,0,-9.1,.15*a,{c1:[1918855,15036447,12002845,2911034,14263595,1776928][a]});[[151,-15,13149760,12002845],[160,-15.4,15131610,1918855],[169,-15,2911034,15131610]].forEach(function(e,t){R.put("concession",e[0],0,e[1],(t-1)*-.05,{c1:e[2],c2:e[3],cast:true})})
for(a=0;a<7;a++)R.put("loo",176+a*1.35,0,-17,0,{c1:a%3?3104652:4160082,cast:true})
for(a=0;a<6;a++){R.put("table",149+a*4.1,0,-10.9-a%2*.7,_(a+3)*.6-.3,{cast:true})
if(a%2)R.put("bin",147.4+a*4.1,0,-12.6,0,{c1:2911034})}for(s=-1;s<=1;s+=2){var oe=STRIP_Q+26,se=s*10.8,ne=s<0?-PI/2+.55:-PI/2-.55
for(var ie=-1;ie<=1;ie+=2)g.box("metal",oe-Math.sin(ne)*.75+Math.cos(ne)*ie*2.6,3.3,se-Math.cos(ne)*.75-Math.sin(ne)*ie*2.6,.35,6.6,.35,M)
g.add("solid","box",[oe-Math.sin(ne)*.3,6.7,se-Math.cos(ne)*.3],[9,4.7,.4],1381912,[0,ne,0])
g.add("solid","box",[oe-Math.sin(ne)*.3,9.66,se-Math.cos(ne)*.3],[9,1.3,.4],1381912,[0,ne,0])}function le(e,t,a,r,o){var s=Math.cos(o||0),n=Math.sin(o||0)
function i(a,r){return[e+a*s-r*n,t+a*n+r*s]}var l=i(0,0)
g.box("solid",l[0],11*a,l[1],11*a,22*a,11*a,r,o)
l=i(0,0)
g.add("solid","prism",[l[0],22*a,l[1]],[11.4*a,3.2*a,11.4*a],r,[0,o||0,0])
l=i(0,0)
g.box("solid",l[0],27*a,l[1],4.8*a,5*a,5.2*a,r,o)
g.add("solid","prism",[l[0],29.5*a,l[1]],[5.2*a,1.8*a,5.6*a],4867652,[0,o||0,0])
l=i(9.5*a,0)
g.box("solid",l[0],7*a,l[1],8*a,14*a,9*a,r,o)
g.add("solid","prism",[l[0],14*a,l[1]],[8.2*a,2*a,9.4*a],4867652,[0,o||0,0])
l=i(-8*a,0)
g.box("solid",l[0],3*a,l[1],6*a,6*a,7*a,9077880,o)}le(1180,-210,1,9318179,.3)
le(1215,-225,.9,12166522,.3)
le(-760,-420,1.1,10172970,-.5)
le(420,1400,1,11049592,1.1)
le(-300,1150,.9,9318179,.6)
function ce(e,t,a){g.box("solid",e,3,t,9,6,7,15262938,a)
g.add("solid","prism",[e,6,t],[9.4,3,7.6],3947064,[0,a,0])
g.box("solid",e+22,5,t+4,16,10,12,10104354,a)
g.add("solid","prism",[e+22,10,t+4],[16.4,5,12.6],5921370,[0,a,0])
g.add("metal","cyl",[e-18,0,t+10],[14,26,14],9409947,[PI/2,a,0])}ce(520,-340,.2)
ce(-180,-520,-.4)
ce(900,380,.7)
ce(150,620,.1);(function(){var t=0,a,r=0
A.forEach(function(e){t+=e.attributes.position.count})
var o=new Float32Array(t*3),s=new Float32Array(t*2)
A.forEach(function(e){o.set(e.attributes.position.array,r*3)
s.set(e.attributes.uv.array,r*2)
r+=e.attributes.position.count
e.dispose()})
var n=new THREE.BufferGeometry
n.setAttribute("position",new THREE.BufferAttribute(o,3))
n.setAttribute("uv",new THREE.BufferAttribute(s,2))
n.computeBoundingSphere()
b.fence.map.repeat.set(1,1)
e.add(new THREE.Mesh(n,b.fence))})();(function(){var t=[],a
var r=[[520,-340,.2],[-180,-520,-.4],[900,380,.7],[150,620,.1],[1180,-210,.3],[-760,-420,-.5]]
r.forEach(function(e,a){for(var r=0;r<26;r++){var o=e[2],s=-30+r*4.2,n=-28+_(a*50+r)*3
if(r>=14){s=-30+(r-14)*5
n=40+_(r*3+a)*3}t.push([e[0]+s*Math.cos(o)-n*Math.sin(o),e[1]+s*Math.sin(o)+n*Math.cos(o),4+_(r+a*7)*3])}})
for(a=0;a<60;a++){t.push([-600+a*32+_(a)*10,-1207+_(a+3)*6,3+_(a+5)*2.5])
t.push([-400+a*30,1210+_(a+8)*6,3+_(a+2)*2.5])}sceneTrees(e,t,_)})()
R.close(b)
g.build("wall",b.wall,true)
g.build("solid",b.solid,true)
g.build("metal",b.metal,true)
STRIP.lampMesh=g.build("lamp",b.lamp,false)
g.build("sign",b.sign,true)
STRIP.beamMesh=g.build("beam",b.beam,false)
if(STRIP.beamMesh){STRIP.beamMesh.receiveShadow=false
STRIP.beamMesh.visible=false
STRIP.beamMesh.renderOrder=4}(function(){var a,r
te.forEach(function(e,t){re.push({p:e,r:_(t*7.3+.5),xx:e[0],card:(e[3]+(e[0]>60?1:0))%3,stand:true})})
for(r=0;r<5;r++){for(n=272;n<328;n+=.7){if(_(n*1.7+r*5.3)<.4)continue
var o=(n-272)*2.6-8
re.push({p:[n,.5+r*.56+.12,10.5+r*.75],r:_(n*5.1+r*2.3+.9),xx:o,card:(r+(o>60?1:0))%3,stand:true})}}if(!t)for(a=0;a<26;a++)re.push({p:[148+_(a*3.7)*27,.12,-12.3+_(a*5.9)*2.6],r:_(a*2.3),card:-1})
STRIP.crowd=stripBuildCrowd(e,re,_)})()
STRIP.tree={bulbs:{},halos:{}}
var fe=stripFlameTex()
function ue(t,a,r,o,s,n){var i=n?function(){var e=new THREE.CylinderGeometry(s,s,.06,14).toNonIndexed()
e.rotateZ(PI/2)
var t=e.clone().translate(0,0,-.09),a=e.clone().translate(0,0,.09)
var r=new Float32Array(t.attributes.position.count*6),o=new Float32Array(r.length)
r.set(t.attributes.position.array)
r.set(a.attributes.position.array,t.attributes.position.array.length)
o.set(t.attributes.normal.array)
o.set(a.attributes.normal.array,t.attributes.normal.array.length)
var n=new THREE.BufferGeometry
n.setAttribute("position",new THREE.BufferAttribute(r,3))
n.setAttribute("normal",new THREE.BufferAttribute(o,3))
return n}():new THREE.CylinderGeometry(s,s,.07,18).rotateZ(PI/2)
var l=new THREE.Color(o).multiplyScalar(.16)
var c=new THREE.Mesh(i,new THREE.MeshStandardMaterial({color:l,emissive:o,emissiveIntensity:0,roughness:.25,metalness:0}))
c.position.set(Y-.15,a,r)
e.add(c)
STRIP.tree.bulbs[t]=c
var f=new THREE.Sprite(new THREE.SpriteMaterial({map:fe,color:o,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}))
f.position.set(Y-.3,a,r)
var u=n?.55:.8
f.scale.set(u,u,u)
f.userData.s=u
f.visible=false
e.add(f)
STRIP.tree.halos[t]=f}for(s=-1;s<=1;s+=2){var de=s*.24,pe=s>0?"p":"o"
ue(pe+"pre",q.pre,de,16771496,.055,true)
ue(pe+"stage",q.stage,de,16771496,.055,true)
ue(pe+"a1",q.a1,de,16752670,.13)
ue(pe+"a2",q.a2,de,16752670,.13)
ue(pe+"a3",q.a3,de,16752670,.13)
ue(pe+"g",q.g,de,4063082,.13)
ue(pe+"r",q.r,de,16722466,.13)}STRIP.board={}
for(s=-1;s<=1;s+=2){var he=newCanvas(512,256),me=new THREE.CanvasTexture(he)
me.encoding=THREE.sRGBEncoding
me.anisotropy=MAXANISO
var ve=new THREE.Mesh(new THREE.PlaneGeometry(8.4,4.2),new THREE.MeshBasicMaterial({map:me,toneMapped:false,color:14540253}))
ve.position.set(STRIP_Q+26,6.7,s*10.8)
ve.rotation.y=s<0?-PI/2+.55:-PI/2-.55
e.add(ve)
STRIP.board[s>0?"p":"o"]={cv:he,tex:me,mesh:ve,key:""}}(function(){var t=newCanvas(512,64),a=new THREE.CanvasTexture(t)
a.encoding=THREE.sRGBEncoding
a.anisotropy=MAXANISO
var r=[]
for(var o=-1;o<=1;o+=2){var s=new THREE.PlaneGeometry(8.4,1.05)
s.rotateY(o<0?-PI/2+.55:-PI/2-.55)
s.translate(STRIP_Q+26,9.66,o*10.8)
r.push(s)}var n=new Float32Array(r[0].attributes.position.array.length*2),i=new Float32Array(r[0].attributes.uv.array.length*2),l=[]
n.set(r[0].attributes.position.array)
n.set(r[1].attributes.position.array,r[0].attributes.position.array.length)
i.set(r[0].attributes.uv.array)
i.set(r[1].attributes.uv.array,r[0].attributes.uv.array.length)
var c=r[0].index.array,f=r[0].attributes.position.count
for(var u=0;u<c.length;u++)l.push(c[u])
for(u=0;u<c.length;u++)l.push(c[u]+f)
var d=new THREE.BufferGeometry
d.setAttribute("position",new THREE.BufferAttribute(n,3))
d.setAttribute("uv",new THREE.BufferAttribute(i,2))
d.setIndex(l)
var p=new THREE.Mesh(d,new THREE.MeshBasicMaterial({map:a,toneMapped:false,color:14540253}))
e.add(p)
STRIP.title={cv:t,tex:a,mesh:p,key:""}
r.forEach(function(e){e.dispose()})})()
stripBoardDraw({},true)
STRIP.fx=new StripFx(t?420:760,"smoke",stripSmokeTex(),{lit:true,str:true})
e.add(STRIP.fx.mesh)
STRIP.fxFire=new StripFx(t?140:240,"fire",stripFlameTex(true),{str:true})
e.add(STRIP.fxFire.mesh)
STRIP.fxAdd=new StripFx(t?140:240,"add",fe,{str:true})
e.add(STRIP.fxAdd.mesh)
STRIP.marks=stripMarksInit(t?160:260)
e.add(STRIP.marks.mesh)
stripVenueTier()
STRIP.cam=new THREE.PerspectiveCamera(46,1,.3,4200)
STRIP.built=true
STRIP.night=null
stripSetNight(false)}var STRIP_VENUE_KEEP={lite:.55,full:.8,ultra:1.01}
var STRIP_PITS_KEEP={lite:.38,full:.68,ultra:1.01}
function stripKeep(e){return e[GFX]!=null?e[GFX]:e.full}function stripCrowdTex(){var e=newCanvas(512,256),t=e.getContext("2d"),a=0
function r(e,t){t=Math.round(clamp(t,0,1)*255)
return e===0?"rgb("+t+",0,0)":e===1?"rgb(0,"+t+",0)":"rgb(0,0,"+t+")"}function o(e){return a+42+e*100}function s(e){return 256-(e+.5)*100}function n(e,a,n,i,l,c,f){var u=o(n),d=o(l),p=s(c),h=s(i),m=Math.min(f*100,(d-u)/2,(h-p)/2)
var v=t.createLinearGradient(u,0,d,0)
v.addColorStop(0,r(e,a*.6))
v.addColorStop(.42,r(e,a))
v.addColorStop(1,r(e,a*.68))
t.fillStyle=v
t.beginPath()
t.moveTo(u+m,p)
t.lineTo(d-m,p)
t.quadraticCurveTo(d,p,d,p+m)
t.lineTo(d,h-m)
t.quadraticCurveTo(d,h,d-m,h)
t.lineTo(u+m,h)
t.quadraticCurveTo(u,h,u,h-m)
t.lineTo(u,p+m)
t.quadraticCurveTo(u,p,u+m,p)
t.fill()}function i(e,a,n,i,l,c,f){t.strokeStyle=r(e,a)
t.lineWidth=f*100
t.lineCap="round"
t.beginPath()
t.moveTo(o(n),s(i))
t.lineTo(o(l),s(c))
t.stroke()}function l(e,a){var n=o(a||0),i=s(e)
t.fillStyle=r(1,.86)
t.beginPath()
t.ellipse(n,i,9.5,11.5,0,0,TAU)
t.fill()
t.fillStyle=r(1,.62)
t.beginPath()
t.ellipse(n+3,i+1,5,8,0,0,TAU)
t.fill()
t.fillStyle=r(2,.8)
t.beginPath()
t.ellipse(n,i-4,10.4,8.5,0,PI,TAU)
t.fill()
t.fillRect(n-10.4,i-4.5,20.8,1.5)}function c(e,t,a,r,o,s){i(0,.72,s*.2,e,s*t,a,.095)
i(1,.78,s*t,a,s*r,o,.075)}function f(){n(2,.3,-.2,-.5,-.03,-.42,.03)
n(2,.3,.03,-.5,.2,-.42,.03)
n(2,.66,-.17,-.45,-.04,.02,.05)
n(2,.66,.04,-.45,.17,.02,.05)
n(2,.85,-.2,-.05,.2,.1,.06)
n(0,.92,-.2,.04,.2,.6,.08)
n(1,.7,-.045,.55,.045,.66,.02)}function u(){n(2,.3,-.19,-.13,-.02,-.05,.03)
n(2,.3,.02,-.13,.19,-.05,.03)
n(2,.72,-.17,-.08,-.025,.78,.05)
n(2,.72,.025,-.08,.17,.78,.05)
n(2,.8,-.18,.6,.18,.8,.05)
n(0,.92,-.21,.72,.21,1.33,.08)
n(1,.7,-.045,1.28,.045,1.39,.02)}a=0
f()
c(.52,.25,.24,.15,.06,-1)
c(.52,.25,.24,.15,.06,1)
l(.75)
a=84
f()
c(.52,.25,.24,.14,.06,-1)
c(.52,.27,.3,.2,.6,1)
n(2,.25,.15,.57,.24,.7,.01)
l(.75,-.01)
a=168
u()
c(1.27,.26,.98,.27,.72,-1)
c(1.27,.26,.98,.25,.72,1)
l(1.48)
a=252
u()
c(1.27,.32,1.55,.36,1.86,-1)
c(1.27,.32,1.55,.36,1.86,1)
l(1.48)
a=336
u()
c(1.27,.24,1.58,.24,1.8,-1)
c(1.27,.24,1.58,.24,1.8,1)
l(1.48)
n(0,1,-.31,1.68,.31,2.03,.012)
a=420
u()
c(1.27,.35,1.06,.2,.86,-1)
c(1.27,.35,1.06,.2,.86,1)
l(1.48)
var d=new THREE.CanvasTexture(e)
d.anisotropy=Math.min(4,MAXANISO)
return d}var STRIP_ATLAS={tex:{value:null},mode:{value:0},want:null}
function stripCrowdAtlas(){var e=STRIP_ATLAS
if(!e.tex.value)e.tex.value=stripCrowdTex()
var t=GFX==="lite"?"tex/crowd-lite.jpg":"tex/crowd.jpg"
if(e.want===t)return
e.want=t;(new THREE.TextureLoader).load(t,function(a){if(e.want!==t)return
a.encoding=THREE.LinearEncoding
a.anisotropy=Math.min(4,MAXANISO)
var r=e.tex.value
e.tex.value=a
e.mode.value=1
if(r&&r!==a)r.dispose()},undefined,function(){})}function stripCrowdMat(e){e=e||{}
var t=new THREE.MeshStandardMaterial({roughness:.92,metalness:0})
stripCrowdAtlas()
var a={uCrowd:e.u||STRIP_VU.uCrowd,uCrowdTex:STRIP_ATLAS.tex,uCrowdMode:STRIP_ATLAS.mode,uCrowdLit:e.lit||STRIP_U.uCrowdLit,uStand:{value:e.stand?1:0},uFaceCam:{value:e.faceCam?1:0},uCard0:{value:STRIP_VU.cards[0]},uCard1:{value:STRIP_VU.cards[1]},uCard2:{value:STRIP_VU.cards[2]}}
t.onBeforeCompile=function(e){for(var t in a)e.uniforms[t]=a[t]
e.vertexShader=e.vertexShader.replace("#include <common>",["#include <common>","attribute vec4 aCw; attribute vec3 aShirt; attribute vec3 aSkin; attribute vec3 aHat; uniform vec4 uCrowd; uniform vec3 uCard0; uniform vec3 uCard1; uniform vec3 uCard2; uniform float uCrowdMode; uniform float uStand; uniform float uFaceCam;","varying vec3 vShirt; varying vec3 vSkin; varying vec3 vHat; varying vec3 vPants; varying vec2 vCuv; varying float vHl; varying float vLy;"].join("\n")).replace("#include <beginnormal_vertex>",["vec3 cC=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz; vec3 toC=cameraPosition-cC; vec3 rt=normalize(vec3(toC.z,0.0,-toC.x)+vec3(1e-4,0.0,0.0));","float cap=step(9.0,aCw.x), tt=uCrowd.x, amp=uCrowd.y, ph=aCw.x-10.0*cap, ex=aCw.y, pit=step(aCw.w,-0.5), hs=fract(ph*7.31);","float on=(1.0-pit)*step(0.02,amp)*step(amp>1.0?0.04:0.3,ex);","float by=on*abs(sin(tt*(amp>1.0?10.0:8.0)+ph))*0.18*min(amp,2.0)*ex;","float wdx=mod(aCw.z-uCrowd.z+37.5,75.0)-37.5; float wb=(1.0-pit)*uCrowd.w*exp(-wdx*wdx/14.0); by+=0.36*wb;","float pose=pit>0.5?(hs<0.45?2.0:5.0):(wb>0.3?4.0:(on>0.5?((amp>1.0&&ex>0.55)?3.0:2.0):(uStand>0.5?(hs<0.75?2.0:5.0):(hs<0.72?0.0:1.0))));","float yy=position.y+0.5, sway=sin(tt*(1.2+0.7*hs)+ph*3.0)*(0.02+0.05*on)*(1.0-pit*0.5);","vec3 crowdPos=rt*(position.x*0.84+sway*yy*yy*1.6)+vec3(0.0,-0.5+yy*2.56+by,0.0);","float who=floor(fract(ph*13.7)*3.999); vLy=uv.y;","if(uCrowdMode>0.5){ vCuv=vec2((pose+6.0*cap+position.x+0.5)*168.0/2048.0, (3.0-who+uv.y)*0.25); vHl=pose<1.5?0.35:0.645; }","else { vCuv=vec2((pose+position.x+0.5)*84.0/512.0, uv.y); vHl=pose<1.5?0.469:0.754; }","vec3 card=aCw.w<0.5?uCard0:(aCw.w<1.5?uCard1:uCard2); vShirt=mix(aShirt,card,clamp(wb*1.4,0.0,1.0)); vSkin=aSkin; vHat=aHat;","float hp=fract(ph*3.17); vPants=hp<0.55?vec3(0.03,0.045,0.09):(hp<0.8?vec3(0.02,0.02,0.022):vec3(0.17,0.14,0.085));","vec3 objectNormal=(pit>0.5||uFaceCam>0.5)?normalize(vec3(toC.x,0.0,toC.z)/max(length(toC.xz),1e-3)+vec3(0.0,0.5,0.0)):normalize(vec3(0.0,0.45,cC.z<0.0?1.0:-1.0));","#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.0,0.0,0.0);\n#endif"].join("\n")).replace("#include <begin_vertex>","vec3 transformed=crowdPos;")
e.fragmentShader=e.fragmentShader.replace("#include <common>",["#include <common>","uniform sampler2D uCrowdTex; uniform float uCrowdLit; uniform float uCrowdMode; varying vec3 vShirt; varying vec3 vSkin; varying vec3 vHat; varying vec3 vPants; varying vec2 vCuv; varying float vHl; varying float vLy;"].join("\n")).replace("#include <map_fragment>",["vec4 ctx=texture2D(uCrowdTex,vCuv); float csh=ctx.r+ctx.g+ctx.b; if(uCrowdMode>0.5?(csh<0.17||(vHl<0.5&&vLy>0.7)):ctx.a<0.42) discard;","vec3 cwt=ctx.rgb*ctx.rgb; cwt*=cwt; cwt/=max(cwt.r+cwt.g+cwt.b,1e-6);","diffuseColor.rgb=(cwt.r*vShirt+cwt.g*vSkin+cwt.b*(vLy>vHl?vHat:vPants))*min(csh,1.0);"].join("\n")).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uCrowdLit;")}
t.customProgramCacheKey=function(){return"stripCrowdBB"}
return t}var STRIP_VU={uCrowd:{value:new THREE.Vector4(0,0,0,0)},cards:[1918855,14263595,15986660].map(function(e){return new THREE.Color(e).convertSRGBToLinear()})}
var STRIP_SHIRTS=[14078664,13223613,14868438,9146260,7172471,2763824,2039843,3817287,3095895,4150900,7309219,5926790,8138538,9716794,4938308,6976344,11045466,9202248,11901502,11033132,6179418,10465469],STRIP_SKIN=[14726292,13011556,9263675,15780264,5913126],STRIP_HATS=[1918855,12002845,2236962,15328988,2911034,15036447],STRIP_HAIR=[1709072,3810838,7031338,9210502,11569744,1183501]
function stripBuildCrowd(e,t,a,r){t.sort(function(e,t){return e.r-t.r})
var o=t.length,s=new THREE.PlaneGeometry(1,1),n,i=new THREE.Color
var l=new Float32Array(o*4),c=new Float32Array(o*3),f=new Float32Array(o*3),u=new Float32Array(o*3)
function d(e,t,a){i.set(a).convertSRGBToLinear()
e[t*3]=i.r
e[t*3+1]=i.g
e[t*3+2]=i.b}var p=new THREE.InstancedMesh(s,stripCrowdMat(r),o),h=new THREE.Matrix4,m=[],v=[1e9,1e9,1e9],T=[-1e9,-1e9,-1e9]
for(n=0;n<o;n++){var x=t[n],E=x.p
h.makeTranslation(E[0],E[1],E[2])
p.setMatrixAt(n,h)
var b=a(n*2.9+.4)<(x.card<0?.55:.35)
l[n*4]=a(n*9.1+.3)*TAU+(b?10:0)
l[n*4+1]=x.card<0?0:a(n*5.3+.7)
l[n*4+2]=x.xx||0
l[n*4+3]=x.card
d(c,n,STRIP_SHIRTS[Math.floor(a(n*1.3+.1)*STRIP_SHIRTS.length)])
d(f,n,STRIP_SKIN[Math.floor(a(n*3.7+.2)*STRIP_SKIN.length)])
d(u,n,b?STRIP_HATS[Math.floor(a(n*4.1)*STRIP_HATS.length)]:STRIP_HAIR[Math.floor(a(n*6.7)*STRIP_HAIR.length)])
if(x.stand)m.push(E)
for(var _=0;_<3;_++){v[_]=Math.min(v[_],E[_])
T[_]=Math.max(T[_],E[_])}}s.setAttribute("aCw",new THREE.InstancedBufferAttribute(l,4))
s.setAttribute("aShirt",new THREE.InstancedBufferAttribute(c,3))
s.setAttribute("aSkin",new THREE.InstancedBufferAttribute(f,3))
s.setAttribute("aHat",new THREE.InstancedBufferAttribute(u,3))
var g=new THREE.Vector3((v[0]+T[0])/2,(v[1]+T[1])/2+1,(v[2]+T[2])/2)
s.boundingSphere=new THREE.Sphere(g,g.distanceTo(new THREE.Vector3(T[0],T[1]+2.2,T[2]))+1)
p.castShadow=false
p.receiveShadow=true
p.frustumCulled=true
e.add(p)
var R=t.map(function(e){return e.r}),w=[]
for(n=0;n<o;n++)if(t[n].stand)w.push(t[n].r)
return{mesh:p,body:p,base:m,n:m.length,ranks:R,standRanks:w,live:false,wave:false,u:r&&r.u||STRIP_VU.uCrowd,tier:null,bb:true}}function venueCrowd(e,t,a,r,o){var s=t.map(function(e,a){return{p:[e[0],e[1]+(r?.13:0),e[2]],r:a/t.length,xx:e[0],card:0,stand:true}})
var n=stripBuildCrowd(e,s,a,{u:{value:new THREE.Vector4(0,0,0,0)},lit:o&&o.value!==undefined?o:{value:o||0},stand:r,faceCam:true})
return n}function stripKitGeo(e){var t=sbGeo(),a=0,r,o
e.forEach(function(e){a+=t[e[0]].attributes.position.count})
var s=new Float32Array(a*3),n=new Float32Array(a*3),i=new Float32Array(a*3),l=new Float32Array(a),c=0,f=new THREE.Matrix4,u=new THREE.Matrix3,d=new THREE.Vector3,p=new THREE.Color
for(r=0;r<e.length;r++){var h=e[r],m=t[h[0]],v=m.attributes.position,T=m.attributes.normal,x=h[4]
_sbE.set(x?x[0]:0,x?x[1]:0,x?x[2]:0)
_sbQ.setFromEuler(_sbE)
f.compose(_sbP.set(h[1][0],h[1][1],h[1][2]),_sbQ,_sbS.set(h[2][0],h[2][1],h[2][2]))
u.getNormalMatrix(f)
var E=h[3]==="1"?1:h[3]==="2"?2:0
if(E)p.setRGB(1,1,1)
else p.set(h[3]).convertSRGBToLinear()
for(o=0;o<v.count;o++,c++){d.fromBufferAttribute(v,o).applyMatrix4(f)
s[c*3]=d.x
s[c*3+1]=d.y
s[c*3+2]=d.z
d.fromBufferAttribute(T,o).applyMatrix3(u).normalize()
n[c*3]=d.x
n[c*3+1]=d.y
n[c*3+2]=d.z
i[c*3]=p.r
i[c*3+1]=p.g
i[c*3+2]=p.b
l[c]=E}}var b=new THREE.BufferGeometry
b.setAttribute("position",new THREE.BufferAttribute(s,3))
b.setAttribute("normal",new THREE.BufferAttribute(n,3))
b.setAttribute("color",new THREE.BufferAttribute(i,3))
b.setAttribute("aPaint",new THREE.BufferAttribute(l,1))
return b}function stripKitMat(){var e=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.08})
e.onBeforeCompile=function(e){e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nattribute float aPaint; attribute vec3 iT1; attribute vec3 iT2;").replace("#include <color_vertex>","#include <color_vertex>\nvColor.rgb*=aPaint>1.5?iT2:(aPaint>0.5?iT1:vec3(1.0));")}
e.customProgramCacheKey=function(){return"stripKit"}
return e}function stripKitMesh(e,t,a,r){a.sort(function(e,t){return e.r-t.r})
var o=stripKitGeo(t),s=a.length,n=new Float32Array(s*3),i=new Float32Array(s*3),l=new THREE.InstancedMesh(o,r,s),c=new THREE.Matrix4,f=new THREE.Color,u
o.computeBoundingSphere()
var d=o.boundingSphere.radius+o.boundingSphere.center.length(),p=[1e9,1e9],h=[-1e9,-1e9]
for(u=0;u<s;u++){var m=a[u]
_sbQ.setFromAxisAngle(_sbS.set(0,1,0),m.ry)
c.compose(_sbP.set(m.x,0,m.z),_sbQ,_sbS.set(1,1,1))
l.setMatrixAt(u,c)
f.set(m.c1).convertSRGBToLinear()
n[u*3]=f.r
n[u*3+1]=f.g
n[u*3+2]=f.b
f.set(m.c2).convertSRGBToLinear()
i[u*3]=f.r
i[u*3+1]=f.g
i[u*3+2]=f.b
p[0]=Math.min(p[0],m.x)
p[1]=Math.min(p[1],m.z)
h[0]=Math.max(h[0],m.x)
h[1]=Math.max(h[1],m.z)}o.setAttribute("iT1",new THREE.InstancedBufferAttribute(n,3))
o.setAttribute("iT2",new THREE.InstancedBufferAttribute(i,3))
var v=new THREE.Vector3((p[0]+h[0])/2,2,(p[1]+h[1])/2)
o.boundingSphere=new THREE.Sphere(v,Math.hypot(h[0]-p[0],h[1]-p[1])/2+d)
l.receiveShadow=true
l.castShadow=false
l.frustumCulled=true
e.add(l)
return{mesh:l,ranks:a.map(function(e){return e.r})}}function stripKitHauler(){var e=[],t=1842463,a=12172737,r=1778216,o=10133670
function s(t,a,r,o,s,n,i,l){e.push(["box",[t,a,r],[o,s,n],i,l||null])}function n(a,r,o,s){e.push(["cyl6",[a,o/2,r],[o,s,o],t,[PI/2,0,0]])}s(0,.95,0,14,.3,2.2,t)
s(0,2.55,0,14.6,2.95,2.55,"1")
s(0,1.42,0,14.62,.2,2.57,"2")
s(0,3.95,0,14.62,.12,2.57,"2")
n(-5.4,0,1,2.45)
n(-4.3,0,1,2.45)
s(7.55,2.45,0,1.8,2.7,2.45,"1")
s(9.25,2.15,0,1.7,2.1,2.45,"1")
s(10.12,2.55,0,.06,.8,2.1,r)
s(10.85,1.5,0,1.5,1.05,2.3,"1")
s(11.65,.85,0,.25,.45,2.5,a)
s(9.2,.85,0,5.6,.35,1.1,t)
n(10.6,0,1,2.4)
n(8.3,0,1,2.4)
e.push(["cyl6",[8.45,3.7,1.3],[.16,2.4,.16],a,null])
e.push(["cyl6",[8.45,3.7,-1.3],[.16,2.4,.16],a,null])
s(0,3.7,2.95,12.5,.07,3.4,"2",[.1,0,0])
e.push(["cyl6",[-5.9,1.75,4.5],[.08,3.5,.08],o,null])
e.push(["cyl6",[5.9,1.75,4.5],[.08,3.5,.08],o,null])
s(0,.012,3.4,12,.025,4.4,3026995)
s(-4.4,.55,1.75,1.6,1.1,.6,11019294)
s(-2.6,.45,1.7,1,.9,.55,2763824)
e.push(["cyl6",[4.6,.55,1.85],[.72,1.1,.72],1447447,null])
s(.5,.68,3.95,4.5,.5,1.75,"1")
s(.2,1.1,3.95,1.5,.4,1.3,r)
s(-1.75,1.3,3.95,.4,.06,1.6,"2")
s(-1.65,1,3.95,.08,.6,1,t)
n(-.9,3,.8,.36)
n(-.9,4.9,.8,.36)
n(2.3,3.12,.6,.22)
n(2.3,4.78,.6,.22)
return e}function stripKitTrailer(){var e=[],t=1842463,a=12172737,r=1778216,o=10133670,s=15131868
function n(t,a,r,o,s,n,i,l){e.push(["box",[t,a,r],[o,s,n],i,l||null])}function i(a,r,o,s){e.push(["cyl6",[a,o/2,r],[o,s,o],t,[PI/2,0,0]])}n(-2,1.75,0,7.3,2.3,2.45,"1")
n(-2,.95,0,7.32,.14,2.47,"2")
n(-2,.56,0,7,.2,2,t)
i(-1.6,0,.7,2.5)
i(-2.5,0,.7,2.5)
n(2.3,.55,0,1.6,.12,.15,t)
n(5.2,.78,0,5.4,.55,1.95,"2")
n(3.95,1.25,0,2.3,.42,1.95,"2")
n(5.9,1.45,0,1.6,.82,1.85,"2")
n(6.72,1.5,0,.05,.6,1.7,r)
n(7.95,.66,0,.12,.3,1.95,a)
i(3.6,0,.8,1.95)
i(6.95,0,.8,1.95)
e.push(["cone",[-2,2.98,3.8],[4.24,.56,4.24],"1",[0,PI/4,0]])
n(-2,2.6,3.8,3,.22,3,"1")
for(var l=0;l<4;l++)e.push(["cyl6",[-2+(l&1?1.45:-1.45),1.25,3.8+(l&2?1.45:-1.45)],[.05,2.5,.05],o,null])
n(-2,.012,3.8,3.2,.02,3.2,3026995)
n(-2,.62,3.8,4.2,.48,1.7,"2")
n(-2.2,1.03,3.8,1.4,.38,1.25,r)
i(-3.3,2.95,.72,.32)
i(-3.3,4.65,.72,.32)
i(-.6,3,.6,.22)
i(-.6,4.6,.6,.22)
n(.4,.3,2.4,.65,.5,.42,2119848)
n(3.6,.5,4.4,1.9,.42,1.1,s)
n(3.25,.95,4.4,.3,.5,1,2763824)
n(3.6,1.85,4.4,2,.05,1.15,"1")
for(l=0;l<4;l++)e.push(["cyl6",[3.6+(l&1?.85:-.85),1.32,4.4+(l&2?.5:-.5)],[.04,1.06,.04],o,null])
i(2.95,3.85,.45,.18)
i(2.95,4.95,.45,.18)
i(4.25,3.85,.45,.18)
i(4.25,4.95,.45,.18)
return e}function stripBuildPits(e,t,a,r,o){var s=[],n=[],i=[15328988,1776928,10365474,2246799,13685718,2911034,15036447,5974662,13149760,2763824],l=[14263595,15328988,12002845,1918855,1315860,15036447],c=[24,41,58],f,u=0
for(f=0;f<c.length;f++){var d=-150+r(f*7.7)*6
while(d<322){var p=r(u*3.3+f)<.42,h=p?24:19,m=d+h/2,v=2+r(u*1.9)*5
d+=h+v
u++
if(r(u*4.7+1.1)<.1)continue
var T=r(u*2.2)<.5,x=(T?PI:0)+(r(u*6.1)-.5)*.08,E=c[f]+(r(u*8.3)-.5)*1.5
var b=.62*r(u*5.9+.4)+.38*clamp(Math.abs(m-40)/320+f*.12,0,1)
var _={x:m,z:E,ry:x,c1:i[Math.floor(r(u*1.7)*i.length)],c2:l[Math.floor(r(u*2.7)*l.length)],r:b};(p?s:n).push(_)
var g=m>-75&&m<110
_.lvl=f===0&&g?1:f===1&&g||f===0&&m>-150&&m<230?2:0
if(_.lvl)o.put(p?"hauler":"trailer",m,0,E,x,{c1:_.c1,c2:_.c2,ultra:_.lvl>1})
if(p&&b<STRIP_PITS_KEEP.lite&&u%2===0){var R=Math.cos(x),w=Math.sin(x),S=1.33
t.add("sign","plane",[m-S*w,2.45,E+S*R],[9,2.1,1],16777215,[0,x,0],STRIP_UV.haul[u%4<2?0:1])}var M=2+Math.floor(r(u*3.9)*3),y=Math.cos(x),A=Math.sin(x)
for(var P=0;P<M;P++){var L=(r(u*11+P)-.5)*(p?11:7)+(p?0:-1),H=1.6+r(u*13+P*1.7)*4.2
a.push({p:[m+L*y+H*A,.12,E-L*A+H*y],r:b+.001*P,card:-1})}}}for(var B=0;B<26;B++){var I=r(B*7.3+40)
a.push({p:[-130+r(B*3.1+9)*440,.12,17.6+r(B*5.7+3)*1.6],r:I,card:-1})}var O=stripKitMat()
var G=[]
o.onTier=stripPitsTier;[[stripKitHauler(),s],[stripKitTrailer(),n]].forEach(function(t){for(var a=0;a<3;a++){var r=t[1].filter(function(e){return e.lvl===a})
if(!r.length)continue
var o=stripKitMesh(e,t[0],r,O)
o.lvl=a
G.push(o)}})
return G}function stripBuildStaging(e,t,a){var r=e.B
var o=[11740702,2052008,14856731,15131870,1447963,14180116,5974662,1993275,11120309,8003370,2850734]
function s(t,a,o,s){var n=2832194,i=1447447
e.put(s===2?"truck":"racer",t,0,a,0,{c1:o,c2:s===1?1447447:15131870,cast:true})
var l=s===1?.5:.62,c=s===1?5.2:4.5
r.box("solid",t,l,a,c,.55,1.85,o)
r.box("solid",t-.35,l+.44,a,1.5,.34,1.36,n)
r.box("solid",t-.45,l+.63,a,1.1,.05,1.3,o)
r.box("solid",t+.6,l+.3,a,1.3,.06,1.7,o)
if(s===1){r.box("solid",t-c/2+.25,l+.75,a,.45,.06,1.7,o)
r.box("solid",t-c/2+.3,l+.45,a,.06,.55,1.1,i)}var f=s===1?.86:.72,u=s===1?.56:.66
r.add("solid","cyl6",[t-c/2+.95,f/2,a+.82],[f,.36,f],i,[PI/2,0,0])
r.add("solid","cyl6",[t-c/2+.95,f/2,a-.82],[f,.36,f],i,[PI/2,0,0])
r.add("solid","cyl6",[t+c/2-.85,u/2,a+.8],[u,.24,u],i,[PI/2,0,0])
r.add("solid","cyl6",[t+c/2-.85,u/2,a-.8],[u,.24,u],i,[PI/2,0,0])}var n=[-5.6,-1.87,1.87,5.6],i=[3,2,3,1],l,c,f=0
for(l=0;l<4;l++)for(c=0;c<i[l];c++,f++){var u=-39-c*8.5-a(f*2.1)*1.5
s(u,n[l]+(a(f*3.3)-.5)*.3,o[(f*3+l)%o.length],a(f*5.1)<.45?1:0)
if(a(f*7.7)<.7)t.push({p:[u+(a(f)-.5)*3,.12,n[l]+(l<2?1.35:-1.35)],r:a(f*9.9)*.3,card:-1})}for(l=0;l<9;l++){var d=-92-l*6.8,p=(l%2?-1:1)*(3.2+a(l*1.3)*1.2)+(l>4?l%2?-4.5:4.5:0)
s(d,p,o[(l*5+2)%o.length],l%3===0?1:0)
if(l%2===0)t.push({p:[d+1.5,.12,p+(p>0?1.4:-1.4)],r:.2+a(l*4.4)*.6,card:-1})}}function stripDecalTex(){var e=newCanvas(1024,512),t=e.getContext("2d"),a="'Barlow Condensed','Arial Narrow',Arial,sans-serif",r
t.fillStyle="#000"
t.fillRect(0,0,1024,512)
t.fillStyle="#fff"
t.textAlign="center"
t.textBaseline="middle"
var o=["1","2","3","4"]
t.font="700 230px "+a
for(r=0;r<4;r++){t.save()
t.translate(r*128+64,134)
t.scale(.62,1)
t.fillText(o[r],0,0)
t.restore()}t.beginPath()
t.moveTo(4*128+64,18)
t.lineTo(4*128+116,104)
t.lineTo(4*128+82,104)
t.lineTo(4*128+82,238)
t.lineTo(4*128+46,238)
t.lineTo(4*128+46,104)
t.lineTo(4*128+12,104)
t.closePath()
t.fill()
t.font="700 150px "+a
var s=["RETURN","SLOW"]
for(r=0;r<2;r++){t.save()
t.translate(r*512+256,384)
t.scale(.82,1.45)
t.fillText(s[r],0,0)
t.restore()}var n=new THREE.CanvasTexture(e)
n.anisotropy=MAXANISO
return n}function stripVenueTier(){var e=STRIP.crowd,t
if(e){e.tier=GFX
t=stripKeep(STRIP_VENUE_KEEP)
var a=0
while(a<e.ranks.length&&e.ranks[a]<t)a++
e.mesh.count=a
var r=0
while(r<e.standRanks.length&&e.standRanks[r]<t)r++
e.n=Math.max(1,r)}if(STRIP.kit)STRIP.kit.tier()}function stripPitsTier(){var e=STRIP.kit.on,t=stripKeep(STRIP_PITS_KEEP);(STRIP.kits||[]).forEach(function(a){var r=0
while(r<a.ranks.length&&a.ranks[r]<t)r++
a.mesh.count=r
a.mesh.visible=r>0&&!(e&&(a.lvl===1||a.lvl===2&&GFX==="ultra"))})}var _vkE=new THREE.Vector3,VKIT={file:"models/venue-kit.glb",parts:null,asked:false,bad:false,wait:[]},VK_BIN=75
function vkLoad(){if(VKIT.asked)return
VKIT.asked=true
engFile(VKIT.file,function(e){var t={},a=VKIT.wait
e.forEach(function(e){var a=e.geometry.attributes,r=new THREE.BufferGeometry
r.setAttribute("position",a.position)
r.setAttribute("normal",a.normal)
r.setAttribute("aCol",a._col)
r.setAttribute("aMat",a._mat)
r.setIndex(e.geometry.index)
r.boundingSphere=e.geometry.boundingSphere
t[String(e.userData.name||e.name)]={g:r,s:e.scale.x,sh:3*(e.userData.sh||0)}})
VKIT.parts=t
VKIT.wait=[]
a.forEach(function(e){e.tier()})},function(){VKIT.bad=true
VKIT.wait=[]})}function vkAll(e,t,a,r){var o=r.boundingSphere
r.setDrawRange(0,t.overrideMaterial||_vkE.setFromMatrixPosition(a.matrixWorld).distanceTo(o.center)-o.radius>80*this.userData.lod*Math.min(4,.6/Math.tan(a.fov*PI/360))?this.userData.sh:Infinity)}function vkBig(e,t,a,r){r.setDrawRange(0,this.userData.sh)}if(GFX!=="lite")vkLoad()
function vkMat(e){var t=new THREE.MeshStandardMaterial({roughness:1,metalness:1})
t.onBeforeCompile=function(t){t.uniforms.uVk=e
t.vertexShader=t.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 aCol; attribute vec4 aMat; attribute vec3 iT1; attribute vec3 iT2; varying vec3 vKc; varying vec3 vKm;").replace("#include <color_vertex>","vKc=aCol.rgb*aCol.rgb*1.024*(aMat.x>0.6?iT2:(aMat.x>0.2?iT1:vec3(1.0))); vKm=aMat.yzw;")
t.fragmentShader=t.fragmentShader.replace("#include <common>","#include <common>\nuniform float uVk; varying vec3 vKc; varying vec3 vKm;").replace("#include <color_fragment>","diffuseColor.rgb=vKc;").replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(vKm.x,0.05,1.0);").replace("#include <metalnessmap_fragment>","float metalnessFactor=vKm.y;").replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=vKm.z*uVk*(vKm.z>0.9?vec3(2.6,2.45,2.1):(vKm.z>0.4?vec3(0.95,0.68,0.36):vKc*4.0));")}
t.customProgramCacheKey=function(){return"venueKit"}
return t}function VenueSet(e){this.S=e
this.B=new StripBatch
this.N=new StripBatch
this.W=new StripBatch
this.lined=[]
this.q={}
this.old=[]
this.add=[]
this.kit=[]
this.on=false
this.glow={value:0}
this.onTier=null
this.dark=false
this.gy=0
this.lod=1
this.paint=null}VenueSet.prototype.put=function(e,t,a,r,o,s){s=s||{};(this.q[e]||(this.q[e]=[])).push({x:t,y:a,z:r,ry:o||0,s:s.s,c1:s.c1,c2:s.c2,cast:!!s.cast,ultra:!!s.ultra})}
var VK_PLAIN={rig:[["box",-1.5,2.2,0,13,3.6,2.6,1],["box",7.5,1.6,0,4,2.8,2.5,2],["box",0,.35,0,17.5,.5,2.3,1842463]],trailer:[["box",-2,1.75,0,7.3,2.3,2.46,1],["box",5.6,.85,0,5.2,.9,2,15131870],["box",5.8,1.5,0,2,.7,1.8,2237995],["box",-2,2.3,3.8,3.6,.4,3.6,1]],truck:[["box",0,.75,0,5.3,.8,2,1],["box",.3,1.5,0,2,.7,1.8,2237995],["box",0,.35,0,4.6,.5,1.9,1447704]],ambulance:[["box",-1,1.75,0,3.7,2.1,2.2,15855074],["box",1.9,.95,0,2.2,1,2,15855074]],canopy:[["box",0,2.4,0,3.6,.5,3.6,1]],concession:[["box",0,1.6,0,5.4,2.4,2.3,1]],loo:[["box",0,1.2,0,1.2,2.3,1.2,1]],tower:[["box",0,3.3,0,10,6.6,5.9,15196886],["box",0,8.2,0,7.6,2.4,5,2503741],["box",0,9.5,0,9,.35,6.5,3948356]],elevator:[["box",0,10.5,0,11,21,11,1],["prism",0,21,0,11.4,4,11.4,1],["box",0,27.1,0,5.2,5,7,1],["prism",0,29.6,0,5.6,2.2,7.4,4867652],["box",9.7,6.5,0,8.4,13,9.5,1],["prism",9.7,13,0,8.8,2.6,9.9,4867652],["box",-8.5,2.75,0,6,5.5,9,1],["prism",-8.5,5.5,0,6.4,2.4,9.4,4867652]],barn:[["box",0,2.3,0,18,4.6,12,1],["prismx",0,4.6,0,19,5,12.8,5921370]]}
VenueSet.prototype.place=function(e,t,a,r,o,s){var n=this,i=(s=s||{}).s||[1,1,1],l=Math.cos(o),c=Math.sin(o)
if(s.cast===undefined)s.cast=true
VK_PLAIN[e].forEach(function(e){var f=e[1]*i[0],u=e[3]*i[2],d=e[0]==="prismx",p=e[7]===1?s.c1:e[7]===2?s.c2:e[7]
n.B.add("solid",d?"prism":e[0],[t+f*l+u*c,a+e[2]*i[1],r-f*c+u*l],d?[e[6]*i[2],e[5]*i[1],e[4]*i[0]]:[e[4]*i[0],e[5]*i[1],e[6]*i[2]],p,[0,o+(d?PI/2:0),0])})
n.put(e,t,a,r,o,s)}
VenueSet.prototype.line=function(e,t,a){if(this.paint)this.paint(a)
this.lined.push({m:e,lo:t,hi:a})}
VenueSet.prototype.wall=function(e,t,a,r,o,s,n,i){this.W.box("wall",e,t,a,r,o,s,i||13223094,n)}
VenueSet.prototype.close=function(e,t){var a=this;[[a.B,a.old],[a.N,a.add]].forEach(function(r){for(var o in r[0].b){var s=r[0].build(o,e[o],t!==false&&o!=="lamp",a.S)
if(s)r[1].push(s)}})
var r=a.W.build("wall",e.solid,t!==false,a.S)
if(r){if(a.paint)a.paint(e.solid)
a.line(r,e.solid,a.wallMat||vkWallMat())}a.B=a.N=a.W=null
a.tier()}
VenueSet.prototype.make=function(){var e=this,t=vkMat(e.glow),a=new THREE.Matrix4,r=new THREE.Color,o
if(e.paint)e.paint(t)
for(o in e.q){var s=VKIT.parts[o],n={}
if(!s)continue
var i=s.g.index.count<3750?3*VK_BIN:VK_BIN
e.q[o].forEach(function(e){var t=Math.round(e.x/i)+"|"+Math.round(e.z/i)+(e.cast?"c":"")+(e.ultra?"u":"");(n[t]||(n[t]=[])).push(e)})
for(var l in n){var c=n[l],f=c.length,u=instGeo(s.g),d=new Float32Array(f*3),p=new Float32Array(f*3),h=new THREE.InstancedMesh(u,t,f),m
for(m=0;m<f;m++){var v=c[m],T=v.s||[1,1,1]
_sbE.set(0,v.ry,0)
_sbQ.setFromEuler(_sbE)
a.compose(_sbP.set(v.x,v.y,v.z),_sbQ,_sbS.set(s.s*T[0],s.s*T[1],s.s*T[2]))
h.setMatrixAt(m,a)
r.set(v.c1===undefined?15131610:v.c1).convertSRGBToLinear().toArray(d,m*3)
r.set(v.c2===undefined?1918855:v.c2).convertSRGBToLinear().toArray(p,m*3)}u.setAttribute("iT1",new THREE.InstancedBufferAttribute(d,3))
u.setAttribute("iT2",new THREE.InstancedBufferAttribute(p,3))
instCull(h,0,s.g)
h.castShadow=c[0].cast&&!e.dark
h.userData.cast=c[0].cast
if(s.sh){h.userData.sh=s.sh
h.userData.lod=e.lod
u.setDrawRange(0,s.sh)
h.onBeforeRender=vkAll
h.onAfterRender=vkBig}h.receiveShadow=true
h.matrixAutoUpdate=false
h.userData.ultra=c[0].ultra
h.userData.part=o
e.S.add(h)
e.kit.push(h)}}}
VenueSet.prototype.tier=function(){if(this.B)return
var e=this,t=GFX!=="lite"
if(t&&!VKIT.parts){vkLoad()
if(!VKIT.bad&&VKIT.wait.indexOf(e)<0)VKIT.wait.push(e)
t=false}if(t&&!e.kit.length)e.make()
e.on=t
e.gfx=GFX
e.lined.forEach(function(e){e.m.material=GFX==="lite"?e.lo:e.hi})
e.old.forEach(function(e){e.visible=!t})
e.add.forEach(function(e){e.visible=t})
e.kit.forEach(function(e){e.visible=t&&(!e.userData.ultra||GFX==="ultra")})
if(e.onTier)e.onTier()}
VenueSet.prototype.night=function(e){if(this.gfx!==GFX)this.tier()
this.dark=e
this.glow.value=e?1:0
this.kit.forEach(function(t){t.castShadow=t.userData.cast&&!e})}
var VK_BAY=18.5,VK_ROWS=11
function vkStand(e,t){var a=t.n*VK_BAY,r=t.y||0,o=Math.cos(t.ry),s=Math.sin(t.ry),n=[0,t.ry,0],i=[],l,c
function f(e,a,n){return[t.x+e*o+n*s,r+a,t.z-e*s+n*o]}function u(t,a,r,o,s,i,l,c){e.B.add(t,"box",f(a,r,o),[s,i,l],c,n)}for(l=0;l<VK_ROWS;l++){var d=-l*.9,p=.45+l*.46
u("solid",a/2,p/2,d,a,p,.9,l%2?12104356:12893872)
u("solid",a/2,p+.08,d+.1,a,.08,.34,3037850)
for(c=.6;c<a-.5;c+=.62){if(c%VK_BAY<1.75||t.rng(c*3.1+l*17.7)<t.empty)continue
var h=f(c+(t.rng(c+l)-.5)*.2,p+.12,d-.1)
h.push(l)
i.push(h)}}var m=-VK_ROWS*.9
u("solid",a/2,3.4,m,a,6.8,.4,11051667)
u("metal",a/2,11.2,m+3.4,a+1,.25,7.6,6120040)
for(c=0;c<=a;c+=VK_BAY){u("metal",c,5.6,m+.4,.3,11.2,.3,9278102)
u("metal",c,11,m+3.2,.25,.25,6.6,9278102)}for(c=4;c<a;c+=9)u("lamp",c,11.06,m+4.2,1.6,.04,.5,16773848)
function v(a,r){var o=f(r,0,0)
e.put(a,o[0],o[1],o[2],t.ry,{cast:true})}for(l=0;l<t.n;l++)v("stand",l*VK_BAY)
v("standend",0)
v("standend",a)
return i}function vkLight(e,t,a,r,o,s){var n=Math.sin(o),i=Math.cos(o),l=t==="lighttower",c=l?5.2:2.2
e.B.add("metal","cyl",[a,e.gy+s/2,r],[l?.5:.35,s,l?.5:.35],10133670)
e.B.add("metal","box",[a,e.gy+s+.6,r],[c,1.3,.4],5922661,[0,o,0])
e.B.add("lamp","box",[a+n*.24,e.gy+s+.6,r+i*.24],[c*.9,1,.06],16773328,[0,o,0])
e.put(t,a,e.gy,r,o,{s:[1,s/{lighttower:26,pole:18,mast:14}[t],1],cast:true})}var VK_CHAIN=null
VenueSet.prototype.fence=function(e,t){var a=[],r=[],o=[],s,n=0,i={color:9278102,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}
for(s=0;s<e.length;s++){var l=e[s],c=e[s-1]
if(c)n+=Math.hypot(l[0]-c[0],l[2]-c[2])/.7
a.push(l[0],l[1],l[2],l[0],l[1]+t,l[2])
r.push(n,0,n,t/.7)
if(c)o.push(2*s-2,2*s-1,2*s,2*s-1,2*s+1,2*s)}var f=new THREE.BufferGeometry
f.setAttribute("position",new THREE.Float32BufferAttribute(a,3))
f.setAttribute("uv",new THREE.Float32BufferAttribute(r,2))
f.setIndex(o)
if(!VK_CHAIN){VK_CHAIN=stripFenceTex()
VK_CHAIN.anisotropy=MAXANISO}var u=new THREE.MeshBasicMaterial(i),d=new THREE.Mesh(f,u)
i.map=VK_CHAIN
i.opacity=.5
this.line(d,u,new THREE.MeshBasicMaterial(i))
this.S.add(d)}
function vkBleachers(e,t,a,r,o,s,n){var i=[],l,c,f=r*6,u=t+f/2,d=n||1,p=e.gy
for(l=0;l<5;l++){var h=p+.5+l*.56,m=a-d*l*.75
e.B.box("metal",u,h,m,f,.06,.32,12172996)
e.B.box("metal",u,h-.3,m+d*.32,f,.04,.26,10791342)
for(c=.4;c<f-.3;c+=.6)if(o(c*3.7+l*11.3+t)>=s)i.push([t+c+(o(c+l)-.5)*.2,h+.04,m-d*.02,l])}for(c=0;c<=f;c+=3)e.B.box("metal",t+c,p+1.3,a-d*3,.08,2.6,.08,2763823)
for(l=0;l<r;l++)e.put("bleacher",t+3+l*6,p,a,d<0?PI:0,{cast:true})
return i}function vkLoos(e,t,a){for(var r=0;r<5;r++)e.place("loo",t+r*1.35,e.gy,a,PI,{c1:r%3?3104652:4160082})}function vkWallMat(){var e=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9})
e.onBeforeCompile=function(e){e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWw; varying vec2 vWt;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWw=(modelMatrix*vec4(position,1.0)).xyz; vWt=abs(normal.y)>0.5?vec2(0.0):vec2(normal.z,-normal.x);")
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWw; varying vec2 vWt;\n"+STRIP_GLSL_NOISE).replace("#include <color_fragment>",["#include <color_fragment>","{ vec3 w=vWw; if(dot(vWt,vWt)>0.5) w.x=dot(w.xz,vWt); float d=length(w-cameraPosition), near=1.0-smoothstep(25.0,110.0,d), s=floor(w.x/6.0), jx=abs(fract(w.x/6.0)-0.5)*6.0;","  float k=0.86+0.2*sh(vec2(s,floor(w.z*0.1)))+0.16*(sfbm(vec2(w.x*0.7,w.y*2.2+w.z))-0.5);","  k*=1.0-0.3*smoothstep(0.35,0.75,sn(vec2(w.x*3.1,w.y*0.35)))*smoothstep(0.2,1.0,w.y)*near;","  k*=mix(0.55,1.0,smoothstep(0.0,0.3,w.y+0.12*sn(vec2(w.x*1.7,3.0))));","  k*=1.0-0.65*smoothstep(2.965,2.985,jx)*near; k*=1.0+(sh(floor(w.xy*90.0))-0.5)*0.12*(1.0-smoothstep(5.0,16.0,d));","  float sc=smoothstep(0.62,0.8,sn(vec2(w.x*0.11,w.z)))*smoothstep(0.45,0.7,sn(vec2(w.x*0.9,w.y*14.0)))*smoothstep(0.12,0.3,w.y)*(1.0-smoothstep(0.6,0.85,w.y));","  diffuseColor.rgb*=k*mix(vec3(1.0),vec3(0.96,0.93,0.86),smoothstep(0.5,0.0,w.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.02),sc*0.7); }"].join("\n"))}
e.customProgramCacheKey=function(){return"vkWall"}
return e}var TREE_CELLS=[[0,160,14/12.7],[160,240,13/11.9],[400,320,11/9.1],[720,184,15/14.4],[904,120,13/12.5]]
var TREE_MIX=[0,1,1,2,2,3,3,4,0,2]
var TREE_PIC={tex:{value:null},want:null}
function treePic(){var e=TREE_PIC,t=GFX==="lite"?"tex/trees-lite.jpg":"tex/trees.jpg"
if(!e.tex.value){e.tex.value=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat)
e.tex.value.needsUpdate=true}if(e.want===t)return
e.want=t;(new THREE.TextureLoader).load(t,function(a){if(e.want!==t)return
a.encoding=THREE.LinearEncoding
a.anisotropy=Math.min(2,MAXANISO)
var r=e.tex.value
e.tex.value=a
if(r&&r!==a)r.dispose()},undefined,function(){if(e.want===t)e.want=null})}var TREE_VARY="varying vec3 vTuv; varying float vTd; varying vec3 vTr; varying vec3 vTf;"
var TREE_VS=["vec3 tC=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;","vec3 tV=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); if(!isOrthographic) tV=cameraPosition-tC;","vTd=length(tV); tV/=max(vTd,1e-3); if(isOrthographic) vTd=1e3;","vTf=normalize(vec3(tV.x,0.0,tV.z)+vec3(0.0,0.0,1e-4)); vTr=vec3(vTf.z,0.0,-vTf.x);","vec3 tU=normalize(vec3(0.0,1.0,0.0)-vTf*tV.y*0.7);","vTuv=vec3(mix(aTree.x,aTree.y,uv.x), uv.y, sign(aTree.y-aTree.x));","vec3 transformed=vTr*(uv.x-0.5)*aTree.z+tU*uv.y*aTree.w;"].join("\n")
var TREE_FS=["vec2 tP=fwidth(vTuv.xy); float tE=0.004+tP.y, tV=clamp(vTuv.y,tE,1.0-tE)*0.5;","vec4 tD=texture2D(uTreeTex, vec2(vTuv.x,tV));","tP*=vec2(1024.0,512.0); float tCut=clamp(0.5-0.07*log2(max(max(tP.x,tP.y),1.0)),0.24,0.5)+0.5*(1.0-smoothstep(5.0,16.0,vTd));","if(tD.r<tCut) discard;"].join("\n")
function treeHook(e,t,a,r){e.extensions={derivatives:true}
e.onBeforeCompile=function(e){e.uniforms.uTreeTex=TREE_PIC.tex
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 aTree; "+TREE_VARY).replace("#include <begin_vertex>",TREE_VS)
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D uTreeTex; "+TREE_VARY).replace("#include <map_fragment>",TREE_FS+a)
if(r)r(e)}
e.customProgramCacheKey=function(){return t}
return e}function treeMat(){var e=new THREE.MeshStandardMaterial({roughness:1,metalness:0})
e.shadowSide=THREE.DoubleSide
return treeHook(e,"treeCard","\nvec3 tL=texture2D(uTreeTex, vec2(vTuv.x, 0.5+tV)).rgb; diffuseColor.rgb=tL*tL*0.4;",function(e){e.fragmentShader=e.fragmentShader.replace("#include <normal_fragment_begin>",["#include <normal_fragment_begin>","vec3 tN=vec3((tD.g*2.0-1.0)*vTuv.z, tD.b*2.0-1.0, 0.0); tN.z=sqrt(max(0.08,1.0-dot(tN,tN)));","normal=normalize((viewMatrix*vec4(vTr*tN.x+vec3(0.0,tN.y,0.0)+vTf*tN.z,0.0)).xyz);"].join("\n"))})}function treeShadowMat(){return treeHook(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),"treeShadow","")}function sceneTrees(e,t,a,r,o){var s=t.length,n=new THREE.PlaneGeometry(1,1),i=new Float32Array(s*4),l=new THREE.Matrix4,c=new THREE.Color,f=new THREE.Box3,u=new THREE.Vector3,d=0
if(!s)return null
treePic()
n.attributes.position.array.fill(0)
var p=new THREE.InstancedMesh(n,treeMat(),s)
t.forEach(function(e,t){var r=Math.floor(e[0]/70)*7.3+Math.floor(e[1]/70)*3.1,s=a(t*5.7+.4)<.35,n=(o=o||TREE_MIX)[Math.floor(a(s?t*2.3+.9:r+.2)*.9999*o.length)],h=TREE_CELLS[n]
var m=e[2]*2.5*(n===2?.82:1)*(.88+.24*a(t*3.1+.6))*h[2],v=m*h[1]/512,T=h[0]/1024,x=(h[0]+h[1])/1024,E=a(t*7.9+.1)<.5
i[t*4]=E?x:T
i[t*4+1]=E?T:x
i[t*4+2]=v
i[t*4+3]=m
d=Math.max(d,m)
p.setMatrixAt(t,l.makeTranslation(e[0],(e[3]||0)-.12,e[1]))
f.expandByPoint(u.set(e[0],e[3]||0,e[1]))
var b=.82+.36*a(t*1.9+.3),_=(a(t*4.3+.8)-.5)*.22
p.setColorAt(t,c.setRGB(b*(1+_),b,b*(1-_)))})
n.setAttribute("aTree",new THREE.InstancedBufferAttribute(i,4))
f.max.y+=d
f.expandByScalar(6)
n.boundingSphere=f.getBoundingSphere(new THREE.Sphere)
p.frustumCulled=true
p.receiveShadow=false
p.castShadow=!!r
if(r)p.customDepthMaterial=treeShadowMat()
p.name="trees"
e.add(p)
return p}function treeRing(e,t,a,r,o,s,n){var i=[],l,c
for(l=0;l<s;l++){if(n(l*2.7+.5)<.16)continue
var f=l/s*TAU,u=1+n(l)*o,d=1+Math.floor(n(l*1.3+4)*5),p=-Math.sin(f),h=Math.cos(f)
for(c=0;c<d;c++){var m=(c-(d-1)/2)*(4.2+n(l+c*9)*2.2),v=1+(c%2*5+n(l*3+c)*3)/Math.max(a,r)
i.push([e+Math.cos(f)*a*u*v+p*m,t+Math.sin(f)*r*u*v+h*m,4+n(l*5+c*3)*2.6])}}return i}var SC={geo:{},tex:{},mat:null,mats:{},paint:{},env:null}
var SC_F=["zb","ys","yt","w","wt","cr"]
var _scA=new THREE.Vector3,_scB=new THREE.Vector3,_scC=new THREE.Vector3,_scX=new THREE.Vector3(1,0,0),_scY=new THREE.Vector3(0,1,0),_scO=new THREE.Vector3
function stripCar(e,t,a,r){if(!SC_BODY_TYRE[e])e="street"
var o=clamp(+a||SC_BODY_TYRE[e],20,40)
var s=sc_hw(r,e)
var n=sc_pack(e,Math.round(o*4)/4,s),i=sc_mats(),l=n.meta
var c=t===undefined?10693158:t,f=s&&!s.road?sc_livery(c,e):sc_paint(c)
var u=new THREE.MeshStandardMaterial({color:sc(4851463),roughness:.25,metalness:.1,emissive:new THREE.Color(16718346),emissiveIntensity:0})
var d=new THREE.MeshStandardMaterial({color:sc(13225684),roughness:.12,metalness:.55,emissive:new THREE.Color(16773592),emissiveIntensity:0})
if(GFX!=="lite")sc_flute(d)
var p=new THREE.Group
p.name="stripCar"
var h=new THREE.Group
h.position.set(l.xr,l.rr-scRide(l,e),0)
p.add(h)
var m=new THREE.Group
m.position.set(-l.xr,-l.rr,0)
h.add(m)
var v,T
var x=null,E={drvSuit:i.suit,drvHelm:sc_paint(c),drvVisor:i.visor}
for(v in n.parts){if(E[v]){if(!x){x=new THREE.Group
x.name="sc_driver"
m.add(x)}T=new THREE.Mesh(n.parts[v],E[v])
T.name="sc_"+v
T.castShadow=true
x.add(T)
continue}var b=v==="paint"?f:i[v]||i.black
T=new THREE.Mesh(n.parts[v],b)
T.name="sc_"+v
T.castShadow=v!=="glass"&&v!=="glassT"&&v!=="pane"&&v!=="lens"&&v!=="seam"
T.receiveShadow=true
m.add(T)}if(n.liner&&n.parts.paint){T=new THREE.Mesh(n.parts.paint,i.liner)
T.name="sc_liner"
T.receiveShadow=true
m.add(T)}var _=null
if(n.flip){_=new THREE.Group
_.name="sc_flip"
_.position.copy(l.hinge)
m.add(_)
var g=new THREE.Group
g.position.copy(l.hinge).negate()
_.add(g)
for(v in n.flip){T=new THREE.Mesh(n.flip[v],v==="paint"?f:i[v]||i.black)
T.name="sc_f"+v
T.castShadow=v!=="glass"
T.receiveShadow=true
g.add(T)}}var R={brake:[],head:[]}
if(n.tail){T=new THREE.Mesh(n.tail,u)
m.add(T)
R.brake.push(T)}if(n.head){T=new THREE.Mesh(n.head,d)
m.add(T)
R.head.push(T)}var w=String((t>>>0)%89+11),S=sc_decalMat(w,t,"door"),M=sc_decalMat("",t,"banner")
var y={num:w,color:t,dm:S,bm:M,door:[],banner:[],hood:null,key:""}
for(var A=0;A<n.decals.length;A++){T=new THREE.Mesh(n.decals[A].g,n.decals[A].kind==="banner"?M:S)
T.renderOrder=2;(_&&n.decals[A].flip?_.children[0]:m).add(T);(n.decals[A].kind==="banner"?y.banner:y.door).push(T)}if(n.hood){y.hood=new THREE.Mesh(n.hood,S)
y.hood.visible=false
y.hood.renderOrder=3;(_?_.children[0]:m).add(y.hood)}var P=[],L=[]
for(var H=0;H<l.wheels.length;H++){var B=l.wheels[H],I=sc_wheel(B,i)
I.position.set(B.x,B.r,B.z)
p.add(I)
L.push(I)
P.push(I.userData.spin)}var O=sc_chute(l,i)
O.position.copy(l.anchor)
O.visible=false
m.add(O)
h.updateMatrix()
var G=[],k=[],C=[],F=[],D=h.matrix
for(var V=0;V<l.tips.length;V++){C.push(l.tips[V].clone().add(m.position))
F.push(l.dirs[V].clone().normalize())
G.push(C[V].clone().applyMatrix4(D))
k.push(F[V].clone())}var z=l.flames||[],U=[],N=[],X=[],W=[]
for(V=0;V<z.length;V++){X.push(z[V].p.clone().add(m.position))
W.push(z[V].d.clone().normalize())
U.push(X[V].clone().applyMatrix4(D))
N.push(W[V].clone())}var K=(l.gates||[]).map(function(e){return{p:e.p.clone().add(m.position),d:e.d.clone().normalize()}}),Y=K.map(function(e){return{p:e.p.clone().applyMatrix4(D),d:e.d.clone()}}),q=l.hat?l.hat.clone().add(m.position):null,j=q?q.clone().applyMatrix4(D):null
p.userData={driver:x,body:e,hw:s,rr:l.rr,fr:l.fr,wheels:P,carriers:L,chute:O,exhaustTips:G,exhaustDirs:k,flameTips:U,flameDirs:N,flip:_,gates:Y,hat:j,enginePos:l.eng?l.eng.clone():undefined,style:s?s.style:"",chuteAnchor:l.anchor.clone(),lights:R,bodyGroup:h,meta:l,paint:f,lampMats:{tail:u,head:d},liv:y,anim:{pitch:0,sus:0,pv:0,fly:0,fv:0,sq:0,sqv:0,roll:0,lastV:0,accF:0,lf:0,ac:0,hold:0,chT:0,chC:0,chS:0,tailI:-1,headI:-1,tipRest:C,dirRest:F,flameRest:X,flameDirRest:W,gateRest:K,hatRest:q,anchorRest:l.anchor.clone().add(m.position)}}
p.traverse(function(e){if(e.geometry)e.geometry.__cached=true})
return p}function stripSetupLean(e,t,a,r,o,s){if(!t)return
var n=e.userData,i=n.bodyGroup,l,c=Math.min(1,s*6)
o.dv+=(clamp(r,-1.4,.6)*.03*(t.dive-1)-o.dv)*c
i.rotation.z+=o.dv
var f=clamp((Math.abs(a)-.8)/.7,0,1)*.1,u=a>=0?-1:1
o.lf+=(t.lf*f-o.lf)*c
o.lr+=(t.lr*f-o.lr)*c
for(l=0;l<n.carriers.length;l++){var d=n.carriers[l]
if(d.position.z*u>0)d.position.y+=d.userData.rear?o.lr:o.lf}i.updateMatrix()}var SC_NOSE=3.6
function stripCarAnim(e,t,a,r){var o=e&&e.userData,s=o&&o.anim
if(!s||!t)return
if(!(a>0))a=0
if(a>.1)a=.1
var n=o.meta,i
var l=r?t.v||0:t.ov||0
var c
if(r)c=t.acc||0
else if(t.oacc!==undefined)c=t.oacc
else{if(a>0){var f=(l-s.lastV)/a
if(f>60)f=60
if(f<-60)f=-60
s.accF+=(f-s.accF)*Math.min(1,a*5)}c=s.accF}s.lastV=l
var u=r?!!t.spin:!!t.ospin
var d=r?!!t.burnout:!!t.oburn
var p=l/o.rr*(u?1.4:1),h=l/n.fr
if(d&&p<75)p=75
if(u&&l<3&&p<30)p=30
for(i=0;i<o.carriers.length;i++){var m=o.carriers[i],v=m.userData.spin,T=v.rotation.y-(m.userData.rear?p:h)*a
if(T<-TAU||T>TAU)T=T%TAU
v.rotation.y=T}var x=n.wrinkle*clamp((c-4)/12,0,1)*clamp(1-l/16,0,1)
if(d)x=Math.max(x,n.wrinkle*.35)
var E=Math.min(12,Math.ceil(a/.012)),b=E?a/E:0,_
var g=o.wbar?o.maxPitch:n.maxPitch,R=Math.asin(clamp(n.droop/(n.xf-n.xr),0,.2)),w=Math.max(0,g-R),S=n.bars||o.wbar
var M=r?t.lift||0:t.olift!==undefined?t.olift:clamp((c-12)/18,0,1)*.6
if(r?t.shifting:t.oshifting)s.hold=.25
else s.hold=Math.max(0,s.hold-a)
s.lf+=(M-s.lf)*Math.min(1,a/(s.hold>0&&M<s.lf?.4:.05))
s.ac+=(c-s.ac)*Math.min(1,a/(s.hold>0&&c<s.ac?.4:.05))
M=s.lf
c=s.ac
var y=clamp(M,0,1)*R+clamp(c/25,-.5,1)*n.squat
var A=n.pitchW,P=.8,L=15,H=.3
for(_=0;_<E;_++){s.pv+=(A*A*(y-s.sus)-2*P*A*s.pv)*b
s.sus+=s.pv*b
if(s.sus>R){s.sus=R
if(s.pv>0)s.pv=0}if(s.fly>0||M>1){s.fv+=SC_NOSE*(M-1)*b
s.fly+=s.fv*b
if(s.fly>w){s.fly=w
if(s.fv>0)s.fv*=S?-.25:0}else if(s.fly<=0){s.pv+=Math.min(0,s.fv)*.25
s.fly=0
s.fv=0}}s.sqv+=(L*L*(x-s.sq)-2*H*L*s.sqv)*b
s.sq+=s.sqv*b}if(s.sus<-.035){s.sus=-.035
if(s.pv<0)s.pv=0}s.pitch=s.sus+s.fly
var B=clamp(s.sq,-.4,1.2)
s.roll+=(clamp(c/30,-.3,1)*.01-s.roll)*Math.min(1,a*6)
var I=1-.08*B,O=1+.06*B,G=1+.035*B
for(i=0;i<o.carriers.length;i++){var k=o.carriers[i],C=k.userData
if(C.rear){C.hold.scale.set(G,O,I)
C.letters.position.y=C.hw*(O-1)
k.position.y=C.r*I
k.rotation.x=C.side*.035*B}else{var F=(n.xf-n.xr)*Math.sin(s.pitch)-n.droop
k.position.y=C.r+(F>0?F:0)}}var D=o.bodyGroup
D.rotation.z=s.pitch
D.rotation.x=s.roll
D.position.y=n.rr-(n.ride||0)-n.rr*.08*B-clamp(c/25,0,1)*n.squatDrop
D.updateMatrix()
for(i=0;i<s.tipRest.length;i++){o.exhaustTips[i].copy(s.tipRest[i]).applyMatrix4(D.matrix)
o.exhaustDirs[i].copy(s.dirRest[i]).transformDirection(D.matrix)}for(i=0;i<s.flameRest.length;i++){o.flameTips[i].copy(s.flameRest[i]).applyMatrix4(D.matrix)
o.flameDirs[i].copy(s.flameDirRest[i]).transformDirection(D.matrix)}if(s.gateRest)for(i=0;i<s.gateRest.length;i++){o.gates[i].p.copy(s.gateRest[i].p).applyMatrix4(D.matrix)
o.gates[i].d.copy(s.gateRest[i].d).transformDirection(D.matrix)}if(s.hatRest)o.hat.copy(s.hatRest).applyMatrix4(D.matrix)
o.chuteAnchor.copy(s.anchorRest).applyMatrix4(D.matrix)
var V=r?!!t.brake:t.obrake!==undefined?!!t.obrake:(t.ox||0)>402.336&&l>1
var z=!!t.night,U=V?2.6:z?.9:0,N=z?2.4:0
if(U!==s.tailI){o.lampMats.tail.emissiveIntensity=U
s.tailI=U}if(N!==s.headI){o.lampMats.head.emissiveIntensity=N
s.headI=N}var X=o.chute,W=r?!!t.chute:t.ochute!==undefined?!!t.ochute:!!t.chute&&(t.ox||0)>402.336
if(W&&!X.visible){X.visible=true
s.chT=0
s.chC=0}else if(!W&&X.visible)X.visible=false
if(X.visible)sc_chuteAnim(X,s,n,l,a)}function sc_chuteAnim(e,t,a,r,o){t.chT+=o
t.chS+=o*(1.8+Math.min(r,100)*.03)
var s=e.userData,n=s.canopy,i=t.chT
var l=smoothstep(0,.3,i),c=clamp((i-.2)/.5,0,1),f=1.9,u=.08+.92*(1+(f+1)*Math.pow(c-1,3)+f*Math.pow(c-1,2))
t.chC+=((r<10?1:0)-t.chC)*Math.min(1,o*1.4)
var d=t.chC,p=(.05+Math.min(r,100)*.0024)*(1-d)*l
e.rotation.z=-t.pitch
var h=a.chuteLen*(.08+.92*l)*(1-.3*d)
n.position.set(-h,a.chuteRise*l*(1-d)+d*(.28-a.anchor.y)+Math.sin(t.chS*1.3)*p,Math.sin(t.chS*.83+1.1)*p*1.5)
_scA.copy(n.position).negate().normalize()
n.quaternion.setFromUnitVectors(_scX,_scA)
var m=u*(1-.6*d)*(1+.035*Math.sin(t.chS*4.1)*(1-d))
if(s.fl)s.fl.value.set(t.chS%600,l*(1-d)*(.35+.65*Math.min(1,r/30)))
n.scale.set(u*(1+.5*d),m,m*(1-.25*d))
n.updateMatrix()
_scB.copy(n.position).multiplyScalar(.28)
sc_setLine(s.bridle,_scO,_scB)
for(var v=0;v<s.lines.length;v++){var T=s.lines[v]
_scA.set(0,s.rc*T.userData.cy,s.rc*T.userData.cz).applyMatrix4(n.matrix)
sc_setLine(T,_scB,_scA)}}function sc_setLine(e,t,a){e.position.copy(t)
_scC.subVectors(a,t)
var r=_scC.length()||1e-4
_scC.multiplyScalar(1/r)
e.quaternion.setFromUnitVectors(_scY,_scC)
e.scale.set(1,r,1)}function sc_env(){if(STRIP.scene&&STRIP.scene.environment)return null
if(SC.env||!renderer)return SC.env
var e=new THREE.Scene,t=new THREE.SphereGeometry(50,32,16),a=t.attributes.position,r=[],o=new THREE.Color
for(var s=0;s<a.count;s++){var n=a.getY(s)/50,i=a.getX(s)/50
if(n>=0){var l=Math.pow(n,.5)
o.setRGB(lerp(1.05,.22,l),lerp(1.08,.42,l),lerp(1.12,.85,l))}else{var c=Math.min(1,-n*3)
o.setRGB(lerp(.5,.13,c),lerp(.52,.15,c),lerp(.46,.11,c))}if(n>.02&&n<.14)o.multiplyScalar(.72+.2*Math.abs(Math.sin(i*9)))
r.push(o.r,o.g,o.b)}t.setAttribute("color",new THREE.Float32BufferAttribute(r,3))
e.add(new THREE.Mesh(t,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})))
var f=new THREE.Mesh(new THREE.SphereGeometry(3.5,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8.4,7.4)}))
f.position.set(-22,32,26)
e.add(f)
var u=new THREE.Mesh(new THREE.PlaneGeometry(40,6),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.6,1.6),side:THREE.DoubleSide}))
u.position.set(0,26,-30)
u.lookAt(0,0,0)
e.add(u)
var d=new THREE.WebGLCubeRenderTarget(128,{format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})
var p=new THREE.CubeCamera(.1,120,d)
p.update(renderer,e)
var h=new THREE.PMREMGenerator(renderer)
h.compileCubemapShader()
SC.env=h.fromCubemap(d.texture).texture
h.dispose()
d.dispose()
t.dispose()
return SC.env}function sc_mats(){var e=GFX!=="lite"?"hi":"lo"
if(SC.mats[e])return SC.mat=SC.mats[e]
var t=sc_env()
function a(e,a,r,o,s){var n=new THREE.MeshStandardMaterial({color:sc(e),roughness:a,metalness:r,envMapIntensity:o===undefined?1:o})
if(t)n.envMap=t
if(s)for(var i in s)n[i]=s[i]
return n}var r={}
r.rubber=a(1579034,.82,0,.45)
r.well=a(657931,1,0,.2,{side:THREE.DoubleSide})
r.black=a(1842464,.6,.1,.6)
r.satin=a(1118740,.42,.35,.9)
r.glass=a(791322,.05,.75,1.5,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
r.seam=a(657931,1,0,.2,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
r.chrome=a(15790320,.09,1,1.25)
r.alu=a(13620184,.2,1,1.15)
r.barrel=a(8093831,.45,.9,.8)
r.rimBlack=a(1974307,.35,.6,.9)
r.rimA=a(13225426,.22,1,1.15)
r.rimK=a(1513498,.38,.55,1)
r.rimC=a(15790320,.08,1,1.25)
r.rimG=a(4869457,.32,.85,1.05)
r.rimW=a(15329248,.4,.1,.8);[r.rimA,r.rimK,r.rimC,r.rimG,r.rimW].forEach(sc_shade)
r.tube=a(11449273,.32,.85,1)
r.engine=a(1710878,.5,.3,.8)
r.bag=a(1776672,.8,0,.4)
r.lineM=a(15131352,.85,0,.3)
r.visor=a(1713456,.08,.8,1.4)
r.carbon=a(16777215,.24,.3,1.35,{map:sc_carbonTex(),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
r.carbonS=a(16777215,.24,.3,1.35,{map:r.carbon.map})
if(GFX!=="lite"){sc_shade(r.carbon)
sc_shade(r.carbonS)}r.rotor=a(9146261,.38,.95,.9)
r.caliper=a(11740702,.35,.25,1)
r.chromeT=a(16053492,.07,1,1.35,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
r.canopy=a(16777215,.85,0,.4,{map:sc_stripeTex(),side:THREE.DoubleSide})
r.letters=new THREE.MeshStandardMaterial({map:sc_letterTex(),transparent:true,depthWrite:false,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2})
if(t)r.letters.envMap=t
r.glassT=a(16777215,.02,.35,2,{map:sc_fritTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
r.seal=a(723724,.55,0,.6)
r.grille=a(394759,.7,.2,.35)
r.pane=a(1448992,.03,.2,2.2,{transparent:true,opacity:.55,depthWrite:false})
r.lens=a(16777215,.03,0,2.2,{transparent:true,opacity:.16,depthWrite:false})
r.lamp=a(11450045,.12,.35,1.3)
r.fog=a(14278112,.18,.85,1.2)
r.amber=a(13194762,.2,.1,1.2)
r.liner=a(1974050,.92,0,.25,{side:THREE.BackSide})
r.cabin=a(2303015,.85,.05,.4)
r.seat=a(1710878,.7,0,.45)
r.suit=a(2830914,.85,0,.4)
skinPatch(r.alu,"machined",.2,.7,.55,-1)
skinPatch(r.barrel,"machined",.2,.8,.7,-1)
skinPatch(r.rotor,"machined",.14,.9,.9,-1)
SC.mats[e]=r
SC.mat=r
return r}function sc_paint(e){var t=String(e>>>0)+(GFX!=="lite"?"c":"")
if(SC.paint[t])return SC.paint[t]
return SC.paint[t]=sc_paintNew(e)}function sc_paintNew(e){var t=GFX!=="lite",a=new THREE.Color(e).convertSRGBToLinear(),r=.2126*a.r+.7152*a.g+.0722*a.b
if(t)a.setRGB(Math.pow(a.r,1.22)*.86,Math.pow(a.g,1.22)*.86,Math.pow(a.b,1.22)*.86)
var o=t?new THREE.MeshPhysicalMaterial({color:a,roughness:.38,metalness:r<.02?.3:r>.6?.05:.28,envMapIntensity:r<.02?1.45:1.15,clearcoat:1,clearcoatRoughness:.06}):new THREE.MeshStandardMaterial({color:a,roughness:.2,metalness:r<.02?.35:.22,envMapIntensity:r<.02?1.5:1.15})
var s=sc_env()
if(s)o.envMap=s
if(t)sc_shade(o)
skinPatch(o,"paint",.16,.45,.28,0)
return o}function sc_flute(e){e.onBeforeCompile=function(e){e.vertexShader="varying vec3 vLampP;\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvLampP = position;")
e.fragmentShader="varying vec3 vLampP;\n"+e.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nfloat fw = fwidth(vLampP.z)*190.0, fl = sin(vLampP.z*190.0)*(1.0-smoothstep(0.8, 2.4, fw));\nnormal = normalize(normal + (viewMatrix*vec4(0.0, 0.55*sin(vLampP.y*70.0), 0.6*fl, 0.0)).xyz);\ndiffuseColor.rgb *= 0.62 + 0.38*fl;")}
e.customProgramCacheKey=function(){return"scFlute"}}function sc_shade(e){e.onBeforeCompile=function(e){e.vertexShader="attribute float zone;\nvarying float vShd;\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvShd = clamp(-zone*2.04, 0.0, 1.0);")
e.fragmentShader="varying float vShd;\n"+e.fragmentShader.replace("#include <tonemapping_fragment>","gl_FragColor.rgb *= 1.0 - 0.8*vShd;\n#include <tonemapping_fragment>")}
e.customProgramCacheKey=function(){return"scShd"}}function sc_canvas(e,t){var a=document.createElement("canvas")
a.width=e
a.height=t
return a}function sc_ctex(e,t){return ctex(e,t,4)}function sc_carbonTex(){var e=sc_canvas(128,128),t=e.getContext("2d"),a,r,o=16
t.fillStyle="#0c0d0f"
t.fillRect(0,0,128,128)
for(a=0;a<8;a++)for(r=0;r<8;r++){var s=(a+r)%4<2,n=a*o,i=r*o
var l=s?t.createLinearGradient(n,i,n,i+o):t.createLinearGradient(n,i,n+o,i)
l.addColorStop(0,"#101114")
l.addColorStop(.18,s?"#2c3036":"#1b1d21")
l.addColorStop(.5,s?"#454a52":"#2a2d33")
l.addColorStop(.82,s?"#2c3036":"#1b1d21")
l.addColorStop(1,"#0f1013")
t.fillStyle=l
t.fillRect(n+.5,i+.5,o-1,o-1)
t.strokeStyle="rgba(0,0,0,0.35)"
t.lineWidth=1
for(var c=1;c<4;c++){t.beginPath()
if(s){t.moveTo(n+c*o/4,i)
t.lineTo(n+c*o/4,i+o)}else{t.moveTo(n,i+c*o/4)
t.lineTo(n+o,i+c*o/4)}t.stroke()}}var f=sc_ctex(e)
f.wrapS=f.wrapT=THREE.RepeatWrapping
var u=GFX!=="lite"?13:5
f.repeat.set(u,u)
return f}function sc_fritTex(){var e=sc_canvas(128,128),t=e.getContext("2d"),a,r,o=9,s=7
t.clearRect(0,0,128,128)
t.fillStyle="rgba(26,33,38,0.5)"
t.fillRect(0,0,128,128)
t.clearRect(o+s,o+s,128-2*(o+s),128-2*(o+s))
t.fillStyle="rgba(26,33,38,0.5)"
t.fillRect(o+s,o+s,128-2*(o+s),128-2*(o+s))
t.fillStyle="#08090a"
t.fillRect(0,0,128,o)
t.fillRect(0,128-o,128,o)
t.fillRect(0,0,o,128)
t.fillRect(128-o,0,o,128)
for(a=0;a<128;a+=3)for(r=0;r<s;r+=3){var n=1.4*(1-r/s)+.3;[[a,o+r],[a,127-o-r],[o+r,a],[127-o-r,a]].forEach(function(e){t.beginPath()
t.arc(e[0]+1,e[1]+1,n,0,TAU)
t.fill()})}return sc_ctex(e)}function sc_stripeTex(){var e=sc_canvas(128,16),t=e.getContext("2d")
for(var a=0;a<8;a++){t.fillStyle=a%2?"#f2eee4":"#e5562b"
t.fillRect(a*16,0,16,16)}t.fillStyle="rgba(0,0,0,0.15)"
t.fillRect(0,13,128,3)
return sc_ctex(e)}function sc_letterTex(){var e=sc_canvas(512,512),t=e.getContext("2d")
function a(e,a,r,o,s){t.font="bold "+s+"px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
var n=0,i,l=[]
for(i=0;i<e.length;i++){l.push(t.measureText(e[i]).width)
n+=l[i]}var c=r-o/2
for(i=0;i<e.length;i++){var f=l[i]/n*o
t.save()
t.translate(256,256)
t.rotate(c+f/2+PI/2)
t.fillText(e[i],-l[i]/2,-a)
t.restore()
c+=f}}t.fillStyle="rgba(240,236,226,0.95)"
t.textBaseline="middle"
a("SECTION LINE",204,-PI/2,1.25,46)
a("SECTION LINE",204,PI/2,1.25,46)
t.fillStyle="rgba(240,236,226,0.7)"
a("DRAG · RADIAL · 15",204,0,.9,26)
a("DRAG · RADIAL · 15",204,PI,.9,26)
return sc_ctex(e)}function sc_decalMat(e,t,a){var r=a+"|"+e+"|"+(t>>>0)
if(SC.tex[r])return SC.tex[r]
var o=new THREE.Color(t),s=.2126*o.r+.7152*o.g+.0722*o.b
var n=s>.55?"#15171a":"#f3efe4",i="#3f7fd0"
var l,c
if(a==="banner"){l=sc_canvas(512,64)
c=l.getContext("2d")
c.fillStyle="rgba(12,16,22,0.92)"
c.fillRect(0,0,512,64)
c.fillStyle="#e9e4d6"
c.font="bold 40px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
c.textAlign="center"
c.textBaseline="middle"
c.fillText("LONGLIGHT INTERACTIVE",256,34,480)}else{l=sc_canvas(512,200)
c=l.getContext("2d")
c.fillStyle="#f3efe4"
c.beginPath()
c.arc(118,96,78,0,TAU)
c.fill()
c.lineWidth=6
c.strokeStyle=i
c.stroke()
c.fillStyle="#141518"
c.font="bold 104px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
c.textAlign="center"
c.textBaseline="middle"
c.fillText(e,118,102)
c.textAlign="left"
c.fillStyle=n
c.font="bold 46px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
c.fillText("LONGLIGHT",216,74,284)
c.font="bold 30px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
c.fillText("INTERACTIVE · RACING",218,116,280)
c.fillStyle=i
c.fillRect(216,142,280,9)
c.fillStyle=n
c.fillRect(216,158,210,5)}var f=new THREE.MeshStandardMaterial({map:sc_ctex(l),transparent:true,depthWrite:false,roughness:.3,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3})
var u=sc_env()
if(u)f.envMap=u
SC.tex[r]=f
return f}function livMat(e){if(LIV_MAT[e.id])return LIV_MAT[e.id]
var t=new THREE.CanvasTexture(spLogoCanvas(e,512,192))
t.encoding=THREE.sRGBEncoding
t.anisotropy=MAXANISO
var a=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.32,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
var r=sc_env()
if(r)a.envMap=r
LIV_MAT[e.id]=a
return a}function livDoorMat(e,t){var a="door|"+e+"|"+LIVERY.key
if(LIV_MAT[a])return LIV_MAT[a]
var r=sc_canvas(512,200),o=r.getContext("2d"),s=LIVERY.sides.length?LIVERY.sides.slice(0,2):[LIVERY.hood]
var n=function(){o.clearRect(0,0,512,200)
o.fillStyle="#f3efe4"
o.beginPath()
o.arc(118,96,78,0,TAU)
o.fill()
o.lineWidth=6
o.strokeStyle=s[0].c1
o.stroke()
o.fillStyle="#141518"
o.font="bold 104px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
o.textAlign="center"
o.textBaseline="middle"
o.fillText(e,118,102)
if(s.length===1)o.drawImage(spLogoCanvas(s[0],512,192),206,40,300,112.5)
else s.forEach(function(e,t){o.drawImage(spLogoCanvas(e,512,192),214,6+t*96,250,94)})}
n()
LIV_FX.push(n)
var i=new THREE.MeshStandardMaterial({map:sc_ctex(r),transparent:true,depthWrite:false,roughness:.3,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3})
var l=sc_env()
if(l)i.envMap=l
LIV_MAT[a]=i
return i}function livBannerMat(e){var t="ban|"+e.id
if(LIV_MAT[t])return LIV_MAT[t]
var a=sc_canvas(512,64),r=a.getContext("2d")
r.fillStyle=e.c1
r.fillRect(0,0,512,64)
r.fillStyle=e.c2
r.fillRect(0,56,512,8)
spShape(r,e.shape,40,30,20,e.c2,e.c1)
r.fillStyle=e.c3
r.font="italic bold 40px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"
r.textAlign="center"
r.textBaseline="middle"
r.fillText(String(e.name).toUpperCase(),270,31,420)
var o=new THREE.MeshStandardMaterial({map:sc_ctex(a),transparent:true,depthWrite:false,roughness:.3,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3})
var s=sc_env()
if(s)o.envMap=s
LIV_MAT[t]=o
return o}function stripLivery(e){var t=e&&e.userData&&e.userData.liv
if(!t)return
var a=LIVERY.key
if(t.key===a)return
t.key=a
var r=!!(a&&LIVERY.hood),o
for(o=0;o<t.door.length;o++)t.door[o].material=r?livDoorMat(t.num,t.color):t.dm
for(o=0;o<t.banner.length;o++)t.banner[o].material=r?livBannerMat(LIVERY.hood):t.bm
if(t.hood){t.hood.visible=r
if(r)t.hood.material=livMat(LIVERY.hood)}}var _livU=new THREE.Vector3,_livV=new THREE.Vector3,_livN=new THREE.Vector3
function livPlanes(e,t,a){var r=LIVERY.key+"|"+GFX
if(t.livKey===r)return
t.livKey=r
if(t.livG){e.remove(t.livG)
t.livG=null}if(!LIVERY.key||!LIVERY.hood)return
var o=new THREE.Group
if(!LIV_PG){LIV_PG=new THREE.PlaneGeometry(1,1)
LIV_PG.__cached=true}a.forEach(function(e){var t=e.role==="hood"?LIVERY.hood:LIVERY.sides.length?LIVERY.sides[(e.i||0)%LIVERY.sides.length]:null
if(!t||e.role!=="hood"&&GFX==="lite")return
var a=new THREE.Mesh(LIV_PG,livMat(t))
_livU.fromArray(e.u)
_livV.fromArray(e.v)
_livN.crossVectors(_livU,_livV)
a.matrix.makeBasis(_livU,_livV,_livN)
a.matrix.scale(_livN.set(e.w,e.h,1))
a.matrix.setPosition(e.p[0],e.p[1],e.p[2])
a.matrixAutoUpdate=false
a.renderOrder=3
o.add(a)})
e.add(o)
t.livG=o}function sc_def(e,t){var a=e.map(function(e){return{x:e[0],zb:e[1],ys:e[2],yt:e[3],w:e[4],wt:e[5],cr:e[6]}})
var r=a.length
a.m={}
SC_F.forEach(function(e){var t=[],o=[],s=[],n
for(n=0;n<r-1;n++){s[n]=a[n+1].x-a[n].x
o[n]=(a[n+1][e]-a[n][e])/s[n]}t[0]=o[0]
t[r-1]=o[r-2]
for(n=1;n<r-1;n++){if(o[n-1]*o[n]<=0)t[n]=0
else{var i=2*s[n]+s[n-1],l=s[n]+2*s[n-1]
t[n]=(i+l)/(i/o[n-1]+l/o[n])}}a.m[e]=t})
var o={keys:a,arches:t.arches||[],rake:t.rake||0,rakeX:t.rakeX||0,lift:t.lift||0,sub:t.sub||2,flares:t.flares||[]}
o.X=sc_stations(o)
return o}function sc_params(e,t,a){var r=e.keys,o=r.length,s=0,n,i
if(t<=r[0].x){for(i=0;i<6;i++){n=SC_F[i]
a[n]=r[0][n]}}else if(t>=r[o-1].x){for(i=0;i<6;i++){n=SC_F[i]
a[n]=r[o-1][n]}}else{while(s<o-2&&t>r[s+1].x)s++
var l=r[s+1].x-r[s].x,c=(t-r[s].x)/l,f=c*c,u=f*c,d=2*u-3*f+1,p=u-2*f+c,h=-2*u+3*f,m=u-f
for(i=0;i<6;i++){n=SC_F[i]
a[n]=d*r[s][n]+p*l*r.m[n][s]+h*r[s+1][n]+m*l*r.m[n][s+1]}}var v=e.lift+(t-e.rakeX)*e.rake
a.zb+=v
a.ys+=v
a.yt+=v
for(i=0;i<e.flares.length;i++){var T=e.flares[i],x=(t-T.x)/T.span
if(x>-1&&x<1){var E=Math.cos(x*PI/2)
a.w+=T.amt*E*E
a.ys+=T.up*E*E}}for(i=0;i<e.arches.length;i++){var b=e.arches[i],_=t-b.x
if(_>-b.R&&_<b.R){var g=b.y+Math.sqrt(b.R*b.R-_*_)
if(g>a.zb)a.zb=g}}if(a.zb>a.ys-.045)a.zb=a.ys-.045
return a}function sc_ring(e,t){var a=e.zb,r=e.ys,o=r-a,s=e.w,n=e.wt,i=e.yt-e.cr,l=s*.975,c
var f=[a,a,a+Math.min(.055,o*.2),a+o*.45,a+o*.8,r,lerp(r,i,.36),lerp(r,i,.7),i,e.yt-e.cr*.2,e.yt]
var u=[0,s*.8,s*.955,s,s*.995,l,lerp(l,n,.36)+.006,lerp(l,n,.7)+.004,n,n*.56,0]
for(c=0;c<=10;c++){t[2*c]=f[c]
t[2*c+1]=u[c]}for(c=11;c<20;c++){t[2*c]=f[20-c]
t[2*c+1]=-u[20-c]}return t}function sc_stations(e){var t=e.keys,a=[],r,o
for(r=0;r<t.length-1;r++)for(o=0;o<e.sub;o++)a.push(lerp(t[r].x,t[r+1].x,o/e.sub))
a.push(t[t.length-1].x)
e.arches.forEach(function(e){for(var t=0;t<=8;t++)a.push(e.x+e.R*Math.cos(PI*t/8))
a.push(e.x+e.R+.008,e.x-e.R-.008)})
a=a.filter(function(e){return e>=t[0].x&&e<=t[t.length-1].x}).sort(function(e,t){return e-t})
var s=[a[0]]
for(r=1;r<a.length;r++)if(a[r]-s[s.length-1]>.004)s.push(a[r])
s[s.length-1]=t[t.length-1].x
return s}function sc_pt(e,t,a,r,o,s){sc_params(e,t,o)
sc_ring(o,s)
a=(a%20+20)%20
var n=Math.floor(a),i=a-n,l=(n+1)%20
return r.set(t,lerp(s[2*n],s[2*l],i),lerp(s[2*n+1],s[2*l+1],i))}function sc_loft(e,t){var a=[],r,o,s
for(s=0;s<20;s++)a.push(s)
if(t&&t.length){t.forEach(function(e){[e.k0,e.k1].forEach(function(e){if(a.indexOf(e)<0)a.push(e)})})
a.sort(function(e,t){return e-t})
var n=[]
t.forEach(function(e){n.push(e.x0,e.x1)})
var i=e.X.filter(function(e){for(var t=0;t<n.length;t++)if(Math.abs(e-n[t])<.004)return false
return true}).concat(n)
i.sort(function(e,t){return e-t})
e.X=i.filter(function(e,t){return t===0||e-i[t-1]>1e-6})}var l=e.X,c=l.length,f=a.length,u=[],d=[],p=[],h={},m=new Float32Array(40)
function v(){for(var e=0;e<f;e++){var t=a[e],r=Math.floor(t),o=t-r,s=(r+1)%20
u.push(0,lerp(m[2*r],m[2*s],o),lerp(m[2*r+1],m[2*s+1],o))}}function T(e,a,r,o){if(!t)return false
for(var s=0;s<t.length;s++){var n=t[s]
if(e>=n.x0-1e-4&&a<=n.x1+1e-4&&r>=n.k0-1e-4&&o<=n.k1+1e-4)return true}return false}for(r=0;r<c;r++){sc_params(e,l[r],h)
sc_ring(h,m)
var x=u.length
v()
for(o=x;o<u.length;o+=3)u[o]=l[r]}for(r=0;r<c-1;r++)for(s=0;s<f;s++){var E=(s+1)%f,b=r*f+s,_=(r+1)*f+s,g=(r+1)*f+E,R=r*f+E,w=a[s]===0||s===f-1?p:d
if(E&&T(l[r],l[r+1],a[s],a[E]))continue
w.push(b,_,g,b,g,R)}function S(t,a){sc_params(e,l[t],h)
sc_ring(h,m)
var r=u.length/3,n=(h.zb+h.yt)/2
u.push(l[t],n,0)
var i=u.length
v()
for(o=i;o<u.length;o+=3)u[o]=l[t]
for(s=0;s<f;s++){var c=r+1+s,p=r+1+(s+1)%f
if(a)d.push(r,p,c)
else d.push(r,c,p)}return{x:l[t],zb:h.zb,ys:h.ys,yt:h.yt,w:h.w,wt:h.wt}}var M=S(0,false),y=S(c-1,true)
var A=new THREE.BufferGeometry
A.setAttribute("position",new THREE.Float32BufferAttribute(u,3))
A.setIndex(d.concat(p))
A.computeVertexNormals()
var P=new THREE.BufferGeometry,L=new THREE.BufferGeometry
P.setAttribute("position",A.attributes.position)
P.setAttribute("normal",A.attributes.normal)
P.setIndex(d)
L.setAttribute("position",A.attributes.position)
L.setAttribute("normal",A.attributes.normal)
L.setIndex(p)
return{paint:P,well:L,capF:y,capR:M}}function sc_patch(e,t,a,r,o,s,n,i){var l=[t],c=[r],f,u,d={},p=new Float32Array(40),h=new THREE.Vector3,m=new THREE.Vector3,v=new THREE.Vector3,T=new THREE.Vector3,x=new THREE.Vector3,E=new THREE.Vector3
e.X.forEach(function(e){if(e>t+.004&&e<a-.004)l.push(e)})
l.push(a)
var b=i||1
for(var _=Math.floor(r/b)*b+b;_<o-.02;_+=b)c.push(_)
c.push(o)
var g=[],R=[],w=[],S=[],M=c.length
for(f=0;f<l.length;f++)for(u=0;u<M;u++){var y=l[f],A=c[u]
sc_pt(e,y,A,h,d,p)
sc_pt(e,y+.01,A,m,d,p)
sc_pt(e,y-.01,A,v,d,p)
x.subVectors(m,v)
sc_pt(e,y,A+.2,m,d,p)
sc_pt(e,y,A-.2,v,d,p)
E.subVectors(m,v)
T.crossVectors(x,E).normalize()
g.push(h.x+T.x*s,h.y+T.y*s,h.z+T.z*s)
R.push(T.x,T.y,T.z)
var P=(y-t)/(a-t),L=(A-r)/(o-r)
if(n==="L")w.push(1-P,1-L)
else if(n==="K")w.push(L,1-P)
else w.push(P,L)}for(f=0;f<l.length-1;f++)for(u=0;u<M-1;u++){var H=f*M+u,B=(f+1)*M+u,I=(f+1)*M+u+1,O=f*M+u+1
S.push(H,B,I,H,I,O)}var G=new THREE.BufferGeometry
G.setAttribute("position",new THREE.Float32BufferAttribute(g,3))
G.setAttribute("normal",new THREE.Float32BufferAttribute(R,3))
G.setAttribute("uv",new THREE.Float32BufferAttribute(w,2))
G.setIndex(S)
return G}function sc_rr(e,t,a){var r=new THREE.Shape,o=-e/2,s=-t/2
a=Math.min(a,e/2,t/2)
r.moveTo(o+a,s)
r.lineTo(o+e-a,s)
r.quadraticCurveTo(o+e,s,o+e,s+a)
r.lineTo(o+e,s+t-a)
r.quadraticCurveTo(o+e,s+t,o+e-a,s+t)
r.lineTo(o+a,s+t)
r.quadraticCurveTo(o,s+t,o,s+t-a)
r.lineTo(o,s+a)
r.quadraticCurveTo(o,s,o+a,s)
return r}function sc_rbox(e,t,a,r){if(SC.lite){var o="rbL"+[e,t,a].map(r3).join("_")
return SC.geo[o]||(SC.geo[o]=new THREE.BoxGeometry(e,t,a))}var s="rb"+[e,t,a,r].map(r3).join("_")
if(SC.geo[s])return SC.geo[s]
r=Math.min(r,e*.3,t*.3,a*.3)
var n=new THREE.ExtrudeGeometry(sc_rr(e-2*r,t-2*r,r*1.2),{depth:Math.max(.001,a-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:1,curveSegments:2})
n.translate(0,0,-(a-2*r)/2)
return SC.geo[s]=n}function sc_prof(e,t,a){if(SC.lite)a=0
var r=new THREE.Shape
r.moveTo(e[0][0],e[0][1])
for(var o=1;o<e.length;o++)r.lineTo(e[o][0],e[o][1])
var s=new THREE.ExtrudeGeometry(r,{depth:Math.max(.001,t-2*(a||0)),bevelEnabled:!!a,bevelThickness:a||0,bevelSize:a||0,bevelSegments:2,curveSegments:4})
s.translate(0,0,-(t-2*(a||0))/2)
return s}function sc_foil(e,t,a,r){var o=[],s=9,n,i,l
for(n=0;n<=s;n++){i=(1-Math.cos(PI*n/s))/2
l=5*t*(.2969*Math.sqrt(i)-.126*i-.3516*i*i+.2843*i*i*i-.1036*i*i*i*i)
o.push([e/2-i*e,-l*1.35+.02*e*Math.sin(PI*i)])}for(n=s-1;n>0;n--){i=(1-Math.cos(PI*n/s))/2
l=5*t*(.2969*Math.sqrt(i)-.126*i-.3516*i*i+.2843*i*i*i-.1036*i*i*i*i)
o.push([e/2-i*e,l*.55+.02*e*Math.sin(PI*i)])}o.reverse()
return sc_prof(o,a,SC.lite?0:r||.004)}function stripAddBars(e){var t=e.userData,a=t.meta,r=t.bodyGroup.children[0],o=sc_mats(),s=.08,n=deg(5)
var i=(new THREE.Box3).setFromObject(e),l=t.chute
if(l&&l.parent===e)i.expandByObject(l)
var c=a.xr-.05,f=Math.min(i.min.x-.45,a.xr-1.5),u=a.rr,d=f-a.xr,p=(s-u-d*Math.sin(n))/Math.cos(n)+u
var h=new THREE.Group
h.name="sc_wbar"
function m(e,t,a){var r=new THREE.Mesh(e,t)
r.applyMatrix4(a)
r.matrixAutoUpdate=false
r.castShadow=true
h.add(r)}[-1,1].forEach(function(e){var t=new THREE.Vector3(c,.3,e*.36),a=new THREE.Vector3(f,p,e*.3)
m(sc_cyl(.022,8),o.tube,sc_rodM(t,a))
m(sc_cyl(.014,6),o.tube,sc_rodM(new THREE.Vector3(c,.46,e*.36),a))
m(new THREE.CylinderGeometry(s,s,.045,SC.lite?8:14),o.rubber,sc_M(f,p,e*.3,PI/2,0,0))
m(new THREE.CylinderGeometry(s*.55,s*.55,.05,SC.lite?6:10),o.alu,sc_M(f,p,e*.3,PI/2,0,0))})
m(sc_cyl(.018,8),o.tube,sc_rodM(new THREE.Vector3(f+.05,p,-.3),new THREE.Vector3(f+.05,p,.3)))
var v=(c+f)/2,T=(.3+p)/2
m(sc_cyl(.018,8),o.tube,sc_rodM(new THREE.Vector3(v,T,-.33),new THREE.Vector3(v,T,.33)))
r.add(h)
t.wbar=true
t.maxPitch=Math.min(a.maxPitch,n)}function sc_segM(e,t){var a=(new THREE.Vector3).subVectors(t,e).normalize(),r=(new THREE.Quaternion).setFromUnitVectors(new THREE.Vector3(0,1,0),a)
return(new THREE.Matrix4).compose((new THREE.Vector3).addVectors(e,t).multiplyScalar(.5),r,new THREE.Vector3(1,1,1))}function sc_rodM(e,t){var a=(new THREE.Vector3).subVectors(t,e),r=a.length(),o=(new THREE.Quaternion).setFromUnitVectors(new THREE.Vector3(0,1,0),a.clone().normalize())
return(new THREE.Matrix4).compose((new THREE.Vector3).addVectors(e,t).multiplyScalar(.5),o,new THREE.Vector3(1,r,1))}function sc_cyl(e,t){if(SC.lite){var a="cyL"+r3(e)+"_"+Math.min(t||8,6)
return SC.geo[a]||(SC.geo[a]=new THREE.CylinderGeometry(e,e,1,Math.min(t||8,6),1,true))}var r="cy"+r3(e)+"_"+t
return SC.geo[r]||(SC.geo[r]=new THREE.CylinderGeometry(e,e,1,t||8,1,false))}function sc_M(e,t,a,r,o,s,n,i,l){return mkM(e,t,a,r,o,s,n,i,l)}var _scZ=new THREE.Vector3(0,0,1),_scOne=new THREE.Vector3(1,1,1)
function sc_pipeEnd(e,t,a,r,o){var s=(new THREE.Vector3).subVectors(r,a).normalize(),n=(new THREE.Quaternion).setFromUnitVectors(_scZ,s),i=r3(o)+(SC.lite?"l":"")
var l=SC.geo["pl"+i]||(SC.geo["pl"+i]=new THREE.TorusGeometry(o,o*.2,SC.lite?3:5,SC.lite?8:14)),c=SC.geo["pb"+i]||(SC.geo["pb"+i]=new THREE.CircleGeometry(o*.95,SC.lite?8:14))
e.add(t,l,(new THREE.Matrix4).compose(r,n,_scOne))
e.add("well",c,(new THREE.Matrix4).compose(r.clone().addScaledVector(s,-o*.6),n,_scOne))}function sc_ports(e){var t=e&&e.eng||{kind:"v",n:8},a=t.kind,r
if(a==="rotary")r={sides:[-1],per:t.rotors||2,r:1.45}
else if(a==="i"||a==="two")r={sides:[-1],per:Math.min(8,t.n),r:a==="two"?1.25:1}
else r={sides:[-1,1],per:Math.min(8,Math.ceil(t.n/2)),r:1}
r.kind=a
r.flat=a==="flat"
r.one=r.sides.length===1
var o=Math.floor(r.per/3)
r.tip=function(e){return e===o||e===r.per-1-o}
return r}function sc_pipe(e,t){return TUBE(e,t,SC.lite?5:8,SC.lite?6:10)}function sc_bin(){var e={}
e.add=function(t,a,r){(e[t]||(e[t]=[])).push({g:a,m:r||new THREE.Matrix4})}
return e}function sc_merge(e){return mergeGeos(e)}function sc_tyreGeo(e,t,a){var r=GFX==="lite"?18:36
var o="ty"+[e,t,a].map(r3).join("_")+(r>18?"s":"")
if(SC.geo[o])return SC.geo[o]
var s=t/2,n=Math.min(.055,(e-a)*.3),i=[[a+.004,.86],[lerp(a,e,.34),1],[lerp(a,e,.74),1],[e-n,.965],[e-n*.22,.82]],l=[],c
for(c=0;c<i.length;c++)l.push(new THREE.Vector2(i[c][0],-s*i[c][1]))
for(c=i.length-1;c>=0;c--)l.push(new THREE.Vector2(i[c][0],s*i[c][1]))
return SC.geo[o]=new THREE.LatheGeometry(l,r)}function sc_rimGeo(e,t,a,r){var o="rim"+[e,t].map(r3).join("_")+a+(r?"b":"")
if(SC.geo[o])return SC.geo[o]
var s=a==="star"?5:a==="wire"?12:a==="bead"?8:10,n=a==="star"?.44:a==="wire"?.1:a==="bead"?.3:.22
var i=e*.9,l=e*(a==="wire"?.3:.34),c=e*(a==="star"?.8:.78),f=t/2
var u=new THREE.Shape
u.absarc(0,0,i,0,TAU,false)
for(var d=0;d<s;d++){var p=d*TAU/s+n/2,h=(d+1)*TAU/s-n/2,m=new THREE.Path,v,T=3
for(v=0;v<=T;v++){var x=lerp(p,h,v/T)
if(v===0)m.moveTo(Math.cos(x)*c,Math.sin(x)*c)
else m.lineTo(Math.cos(x)*c,Math.sin(x)*c)}var E=p+(a==="star"?.12:.04),b=h-(a==="star"?.12:.04)
for(v=2;v>=0;v--){var _=lerp(E,b,v/2)
m.lineTo(Math.cos(_)*l,Math.sin(_)*l)}u.holes.push(m)}var g=new THREE.ExtrudeGeometry(u,{depth:.016,bevelEnabled:false,curveSegments:6})
g.rotateX(-PI/2)
g.translate(0,f*.78,0)
var R=new THREE.LatheGeometry([new THREE.Vector2(e*.86,f*.8),new THREE.Vector2(e*.9,f*.9),new THREE.Vector2(e*1.02,f*.92),new THREE.Vector2(e*1.04,f*.84)],16)
var w=new THREE.CylinderGeometry(e*.17,e*.23,.05,8)
w.translate(0,f*.78+.03,0)
var S=[{g:g,m:new THREE.Matrix4},{g:R,m:new THREE.Matrix4},{g:w,m:new THREE.Matrix4}]
if(r)for(var M=0;M<5;M++){var y=M*TAU/5+.3,A=new THREE.CylinderGeometry(.0085,.0095,.03,6)
A.translate(Math.cos(y)*e*.27,f*.78+.025,Math.sin(y)*e*.27)
S.push({g:A,m:new THREE.Matrix4})}if(a==="bead"){var P=new THREE.LatheGeometry([new THREE.Vector2(e*.9,f*.92),new THREE.Vector2(e*.92,f+.012),new THREE.Vector2(e*1.06,f+.012),new THREE.Vector2(e*1.08,f*.9)],16)
S.push({g:P,m:new THREE.Matrix4})}var L=mergeGeos(S)
var H=new THREE.LatheGeometry([new THREE.Vector2(e*.95,-f*.8),new THREE.Vector2(e*.9,f*.3),new THREE.Vector2(e*.88,f*.8)],12)
var B=new THREE.CircleGeometry(e*.92,12)
B.rotateX(-PI/2)
B.translate(0,-f*.1,0)
var I=new THREE.CylinderGeometry(e*.3,e*.3,f*.8,8,1,true)
I.translate(0,f*.35,0)
var O=[{g:H,m:new THREE.Matrix4},{g:B,m:new THREE.Matrix4},{g:I,m:new THREE.Matrix4}]
if(r){var G=new THREE.CylinderGeometry(e*.8,e*.8,.026,22,1,false)
G.translate(0,f*.28,0)
var k=new THREE.CylinderGeometry(e*.36,e*.4,f*.3,10,1,true)
k.translate(0,f*.42,0)
O.push({g:G,m:new THREE.Matrix4},{g:k,m:new THREE.Matrix4})}var C=mergeGeos(O)
return SC.geo[o]={rim:L,inner:C}}function sc_ringGeo(e,t){var a="lr"+r3(e)+"_"+r3(t)
if(SC.geo[a])return SC.geo[a]
var r=lerp(t,e,.36),o=lerp(t,e,.73),s=new THREE.RingGeometry(r,o,40,1),n=s.attributes.position,i=s.attributes.uv
for(var l=0;l<n.count;l++){var c=n.getX(l),f=n.getY(l),u=Math.sqrt(c*c+f*f),d=Math.atan2(f,c),p=(u-r)/(o-r),h=.3125+p*(.4648-.3125)
i.setXY(l,.5+Math.cos(d)*h,.5+Math.sin(d)*h)}s.rotateX(-PI/2)
return SC.geo[a]=s}function sc_wheel(e,t){var a=sc_rimsReady()
var r=new THREE.Group,o=new THREE.Group,s=new THREE.Group,n=new THREE.Group
o.rotation.x=PI/2
s.rotation.x=PI/2
n.rotation.x=e.z<0?PI:0
var i=new THREE.Mesh(GFX!=="lite"?sc_tyre2(e.r,e.w,e.rimR,e.tread):sc_tyreGeo(e.r,e.w,e.rimR),t.rubber)
i.castShadow=true
i.receiveShadow=true
o.add(i)
var l=(a?sc_rim2:sc_rimGeo)(e.rimR,e.w,e.style,e.brake),c=new THREE.Mesh(l.rim,t[a&&SCW_MAT[e.rimMat]||e.rimMat]||t.alu),f=new THREE.Mesh(l.inner,e.brake?t.rotor:t.barrel)
c.castShadow=true
n.add(c)
n.add(f)
var u=new THREE.Group,d=new THREE.Mesh(sc_ringGeo(e.r,e.rimR),t.letters)
d.position.y=e.w/2+.0035
d.renderOrder=2
u.add(d)
if(e.letters)n.add(u)
s.add(n)
r.add(o)
r.add(s)
r.userData={spin:s,hold:o,letters:u,r:e.r,hw:e.w/2,rear:!!e.rear,side:e.z<0?-1:1}
return r}function sc_chute(e,t){var a=new THREE.Group,r=e.chuteR,o=.375,s="xcano2"+r3(r),n=SC.geo[s]
if(!n){var i=20,l=[],c=[],f=[],u,d,p=.34*r,h=1.12*r
for(d=0;d<=i;d++)for(u=0;u<=i;u++){var m=-1+2*u/i,v=-1+2*d/i,T=Math.min(1,(m*m+v*v)/(1+o*o)),x=Math.abs(m),E=Math.abs(v)
var b=.09*r*(E<=o?Math.cos(PI/2*v/o):0)*Math.sin(PI*Math.max(0,x-o)/(1-o))+.09*r*(x<=o?Math.cos(PI/2*m/o):0)*Math.sin(PI*Math.max(0,E-o)/(1-o))
l.push(-p*(1-T)-b,(m-v)*h*.7071,(m+v)*h*.7071)
c.push((m+1)/2,(v+1)/2)}for(d=0;d<i;d++)for(u=0;u<i;u++){var _=-1+2*(u+.5)/i,g=-1+2*(d+.5)/i
if(Math.abs(_)>o&&Math.abs(g)>o)continue
var R=d*(i+1)+u
f.push(R,R+1,R+i+1,R+1,R+i+2,R+i+1)}n=new THREE.BufferGeometry
n.setAttribute("position",new THREE.Float32BufferAttribute(l,3))
n.setAttribute("uv",new THREE.Float32BufferAttribute(c,2))
n.setIndex(f)
n.computeVertexNormals()
SC.geo[s]=n}var w=sc_chuteMat(t),S=new THREE.Mesh(n,w)
S.castShadow=true
a.add(S)
var M=SC.geo.chuteLine2||(SC.geo.chuteLine2=new THREE.CylinderGeometry(.009,.009,1,4,1,true).translate(0,.5,0))
var y=SC.geo.chuteBridle||(SC.geo.chuteBridle=new THREE.CylinderGeometry(.018,.018,1,5,1,true).translate(0,.5,0))
var A=[]
for(var P=0;P<4;P++)for(var L=-1;L<=1;L+=2){var H=new THREE.Mesh(M,t.lineM),B=Math.cos(P*PI/2+PI/4),I=Math.sin(P*PI/2+PI/4)
H.userData={cy:(B*.98-I*L*o)*1.12,cz:(I*.98+B*L*o)*1.12}
a.add(H)
A.push(H)}var O=new THREE.Mesh(y,t.lineM)
a.add(O)
a.userData={canopy:S,lines:A,bridle:O,rc:r,fl:w.userData.fl}
return a}function sc_chuteTex(){if(SC.tex.xchute)return SC.tex.xchute
var e=sc_canvas(128,128),t=e.getContext("2d"),a=.375*64,r=64
t.fillStyle="#efebe2"
t.fillRect(0,0,128,128)
t.fillStyle="#e5562b"
t.fillRect(0,r-a,22,2*a)
t.fillRect(106,r-a,22,2*a)
t.fillRect(r-a,0,2*a,22)
t.fillRect(r-a,106,2*a,22)
t.fillStyle="#1b1c20"
t.fillRect(0,r-a,8,2*a)
t.fillRect(120,r-a,8,2*a)
t.fillRect(r-a,0,2*a,8)
t.fillRect(r-a,120,2*a,8)
t.strokeStyle="rgba(40,36,30,0.45)"
t.lineWidth=1.5;[r-a,r+a].forEach(function(e){t.beginPath()
t.moveTo(e,0)
t.lineTo(e,128)
t.moveTo(0,e)
t.lineTo(128,e)
t.stroke()})
t.strokeStyle="rgba(40,36,30,0.25)"
t.beginPath()
t.moveTo(r,0)
t.lineTo(r,128)
t.moveTo(0,r)
t.lineTo(128,r)
t.stroke()
return SC.tex.xchute=sc_ctex(e)}function sc_chuteMat(e){var t=e.canopy.envMap||null,a={value:new THREE.Vector2(0,0)}
var r=new THREE.MeshStandardMaterial({color:16777215,map:sc_chuteTex(),roughness:.82,metalness:0,envMapIntensity:.4,side:THREE.DoubleSide})
if(t)r.envMap=t
r.userData.fl=a
r.onBeforeCompile=function(e){e.uniforms.uFl=a
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nuniform vec2 uFl;").replace("#include <begin_vertex>","#include <begin_vertex>\nfloat flR=length(position.yz), flA=atan(position.z,position.y);\n"+"transformed.x+=uFl.y*flR*flR*(0.07*sin(uFl.x*17.0+flA*2.0+flR*6.0)+0.06*sin(uFl.x*29.0-flR*9.0+flA*3.0));\n"+"transformed.yz*=1.0+uFl.y*0.035*sin(uFl.x*21.0+flA*4.0);")}
r.customProgramCacheKey=function(){return"scChuteFl"}
return r}function sc_hw(e,t){if(!e||typeof e!=="object")return null
var a=String(e.asp||"na")
if(!/^(na|turbo|twin|blower|centri)$/.test(a))a="na"
var r=sc_styleFor(t,String(e.style||""),!!e.diesel)
var o={asp:a,ic:!!e.ic&&a!=="na"&&a!=="blower",als:!!e.als&&(a==="turbo"||a==="twin"),n2o:!!e.n2o,diesel:!!e.diesel,style:r,lite:GFX==="lite"}
o.boost=a!=="na"
o.turbo=a==="turbo"||a==="twin"
var s=e.eng&&typeof e.eng==="object"?e.eng:null,n=s&&/^(i|v|flat|rotary|two)$/.test(s.kind)?s.kind:"v"
o.eng={kind:n,n:Math.max(1,Math.min(18,(+(s&&s.n)||8)|0)),rotors:Math.max(1,Math.min(4,(+(s&&s.rotors)||2)|0))}
o.road=e.road&&SC_ROAD[e.road]?e.road:""
o.key=[a,o.road,o.ic?1:0,o.diesel?1:0,r,o.lite?1:0,n+o.eng.n+(n==="rotary"?"r"+o.eng.rotors:"")].join(",")
return o}var SC_STYLE={coupe:{xr:-1.28,xf:1.27,roofF:.18,cowl:.98,roofR:-.5,deck:-1.62,dG0:-.52,qG0:-1.12,hx:1.3},muscle:{xr:-1.32,xf:1.42,roofF:.06,cowl:.72,roofR:-.6,deck:-1.12,dG0:-.42,qG0:-.95,hx:1.36,rows:[[-2.36,.3,.85,.89,.86,.82,.02],[-2.28,.24,.92,.965,.89,.85,.02],[-1.85,.21,.93,.985,.9,.86,.03],[-1.42,.2,.935,1,.905,.82,.04],[-1.08,.19,.935,1.16,.905,.7,.05],[-.62,.19,.935,1.285,.905,.645,.05],[.06,.19,.935,1.295,.905,.645,.05],[.46,.19,.935,1.09,.905,.77,.04],[.72,.19,.93,.975,.905,.845,.03],[1.4,.2,.92,.96,.9,.86,.02],[2.02,.22,.9,.935,.89,.85,.02],[2.3,.25,.84,.875,.86,.82,.02],[2.4,.31,.73,.76,.8,.76,.02]]},hatch:{xr:-1.2,xf:1.2,roofF:.06,cowl:.84,roofR:-1.42,deck:-1.86,dG0:-.42,qG0:-1.3,hx:1.24,spoilerRoof:true,rows:[[-1.98,.33,.84,.93,.8,.74,.02],[-1.92,.26,.88,1.04,.84,.77,.03],[-1.78,.22,.89,1.17,.85,.71,.04],[-1.45,.2,.9,1.29,.86,.645,.05],[-.6,.2,.91,1.33,.865,.625,.05],[.06,.2,.91,1.3,.865,.64,.05],[.55,.2,.905,1.06,.86,.74,.04],[.84,.2,.89,.93,.855,.8,.03],[1.35,.21,.85,.885,.85,.8,.03],[1.82,.24,.74,.765,.82,.76,.02],[1.98,.3,.62,.64,.76,.7,.02]]},truck:{xr:-1.42,xf:1.36,roofF:.14,cowl:.86,roofR:-.52,deck:-.74,dG0:-.4,qG0:null,hx:1.4,bed:true,rows:[[-2.3,.36,.86,.9,.84,.8,.02],[-2.24,.3,.9,.95,.86,.83,.02],[-1.9,.26,.91,.955,.87,.84,.02],[-.86,.24,.915,.955,.87,.84,.02],[-.7,.23,.92,1.36,.87,.6,.04],[-.55,.22,.92,1.41,.87,.62,.05],[.14,.21,.92,1.41,.87,.62,.05],[.55,.2,.915,1.14,.87,.74,.04],[.86,.2,.905,.985,.865,.81,.03],[1.4,.21,.89,.95,.86,.82,.03],[1.95,.24,.82,.855,.85,.8,.02],[2.16,.3,.72,.74,.82,.76,.02]]}}
function sc_bell(e,t,a,r,o,s){if(sc_gearReady()){s=s||1
e.add("alu",sc_turn([[.84,-1.2],[.82,-.7],[.88,-.3],[1,-.08],[1.09,-.05],[1.12,.02],[1.06,.08],[.97,.05],[.84,-.12],[.74,-.35],[.7,-.7],[.7,-1]].map(function(e){return[e[0]*o,e[1]*o*s]}),28),sc_M(t,a,r,0,0,-PI/2))
e.add("well",new THREE.CircleGeometry(o*.8,16),sc_M(t-.95*o*s,a,r,0,PI/2,0))
e.add("alu",sc_gear("wheel"),sc_M(t,a,r,0,0,0,o*s,o,o))
return}e.add("chrome",new THREE.CylinderGeometry(o,o*.82,.16,16,1,true),sc_M(t,a,r,0,0,-PI/2))
e.add("chrome",new THREE.TorusGeometry(o*1.02,o*.12,6,18),sc_M(t+.08,a,r,0,PI/2,0))
e.add("well",new THREE.CircleGeometry(o*.9,14),sc_M(t+.02,a,r,0,PI/2,0))}function sc_ic(e,t,a,r,o){e.add("alu",sc_rbox(.05,o,r,.008),sc_M(t+.02,a,0))
e.add("satin",sc_rbox(.03,o*.92,r*.11,.008),sc_M(t+.035,a,r*.47))
e.add("satin",sc_rbox(.03,o*.92,r*.11,.008),sc_M(t+.035,a,-r*.47))
for(var s=0;s<3;s++)e.add("black",sc_rbox(.012,.006,r*.8,.002),sc_M(t+.047,a-o*.3+s*o*.3,0))}function sc_pack(e,t,a){var r=(sc_body2(e,a&&a.style)?"b|":"")+(sc_gearReady()?"g|":"")+e+"|"+t+(a?"|"+a.key:GFX!=="lite"?"|d":"")
if(SC.geo[r])return SC.geo[r]
var o=t*.0254/2,s=sc_bin(),n,i={parts:{},decals:[],tail:null,head:null}
var l=[],c=[]
SC.lite=!!(a&&a.lite)
if(e==="rail")n=a?sc_tfrail(s,o,l,c,i,a):sc_rail(s,o,l,c,i,a)
else if(e==="funny")n=sc_funny(s,o,l,c,i,a||sc_hw({asp:"blower"},"funny"))
else n=sc_door(s,e,o,l,c,i,a,t)
if(e!=="rail"&&!n.CB)sc_skirt(s,n)
SC.lite=false
if(a&&a.lite)[s,i.flipB].forEach(sc_liteBins)
for(var f in s)if(f!=="add"&&s[f].length)i.parts[f]=sc_merge(s[f])
if(i.flipB){i.flip={}
for(f in i.flipB)if(f!=="add"&&i.flipB[f].length)i.flip[f]=sc_merge(i.flipB[f])
delete i.flipB}if(l.length)i.tail=sc_merge(l)
if(c.length)i.head=sc_merge(c)
i.meta=n
SC.geo[r]=i
return i}function sc_decal(e,t,a){e.decals.push({g:t,kind:a||"door"})}function sc_hoodKind(e,t){if(!e)return t==="outlaw"?"scoop":t==="promod"?"blower":"none"
if(t==="prostock")return e.asp==="na"?"pstock":e.asp==="blower"?"blower":"none"
if(t==="gasser")return e.asp==="na"?"stacks":e.asp==="blower"?"blower":"bulge"
if(e.asp==="blower")return"blower"
if(e.asp==="na")return t==="street"?"cowl":t==="outlaw"?"scoop":"tall"
return t==="promod"?"none":"bulge"}function sc_doorHw(e,t,a,r,o,s,n,i,l,c,f,u){var d={},p=o==="street",h=o==="promod",m=null,v
var T=!a.lite&&sc_gearReady()
if(T&&r==="blower")m=sc_blowerKit(e,s,n-.12,h?.86:.8,h?"bug":"hat",h?"carbon":"paint")
else if(T&&r==="scoop")sc_gearAdd(e,sc_M(s,n-.005,0,0,0,i),"cowl","paint")
else if(T&&r==="tall"){sc_gearAdd(e,sc_M(s,n,0,0,0,i*.6),"scoop","carbon")
m=new THREE.Vector3(s+.3,n+.28,0)}else if(r==="blower"){e.add("alu",sc_rbox(.62,.2,.34,.03),sc_M(s,n+.06,0))
e.add("satin",sc_rbox(.66,.04,.38,.012),sc_M(s,n+.17,0))
e.add("black",sc_rbox(.5,.03,.4,.01),sc_M(s,n-.02,0))
for(v=0;v<5;v++)e.add("satin",sc_rbox(.012,.12,.36,.004),sc_M(s-.24+v*.12,n+.07,0))
e.add(h?"carbon":"alu",sc_prof([[.2,0],[.24,.26],[.08,.3],[-.22,.24],[-.22,0]],.3,.015),sc_M(s+.02,n+.19,0))
e.add("well",sc_rbox(.02,.18,.22,.01),sc_M(s+.235,n+.33,0,0,0,.15))
m=new THREE.Vector3(s+.05,n+.5,0)}else if(r==="scoop"){e.add("paint",sc_prof([[.45,0],[.3,.07],[0,.12],[-.42,.13],[-.5,.02],[-.5,0]],.66,.02),sc_M(s,n-.01,0,0,0,i))
e.add("well",sc_rbox(.02,.09,.54,.01),sc_M(s-.515,n+.065,0,0,0,i))}else if(r==="tall"){e.add("carbon",sc_prof([[.34,0],[.26,.3],[-.12,.33],[-.36,.05],[-.36,0]],.34,.02),sc_M(s,n-.01,0))
e.add("well",sc_rbox(.02,.16,.26,.01),sc_M(s+.3,n+.2,0,0,0,.27))
m=new THREE.Vector3(s+.2,n+.38,0)}else if(r==="pstock"||r==="stacks"){m=sc_hoodX(e,t,r,s,n,i,l)}else if(r==="cowl"||r==="bulge"){var x=l+(r==="cowl"?.42:.5)
sc_params(t,x,d)
var E=d.yt,b=r==="cowl"?.075:.05
e.add("paint",sc_prof([[.5,0],[.25,b*.8],[-.25,b],[-.38,b*.9],[-.4,0]],r==="cowl"?.56:.74,.02),sc_M(x,E-.012,0,0,0,i*.5))
if(r==="cowl")e.add("well",sc_rbox(.015,b*.7,.46,.006),sc_M(x-.395,E+b*.45,0,0,0,i*.5))}var _=function(e,t){var a=u?sc_skinX(u,e,t,1):null
return a==null?c.x:a}
if(a.ic){var g=lerp(c.zb,c.ys,h?.42:.36)
sc_ic(e,u?_(g,0)-.03:c.x,g,h?.62:.52,h?.13:.15)}if(!p&&(a.turbo||a.asp==="centri")){var R=lerp(c.zb,c.ys,.66),w=a.asp==="twin"?2:1
for(v=0;v<w;v++){var S=w>1?(v?1:-1)*(u?.36:.22):u?.32:.2
sc_bell(e,u?_(R,S)+.05:c.x+.04,R,S,h?.1:.09,u?.5:1)}}if(a.turbo){var M=l+.3
sc_params(t,M,d);(a.asp==="twin"?[-1,1]:[1]).forEach(function(t){var a=t*Math.min(.36,d.wt*.55),r=new THREE.Vector3(M,d.yt-.04,a),o=new THREE.Vector3(M-.05,d.yt+.13,a+t*.02)
e.add("chrome",sc_cyl(.03,10),sc_rodM(r,o))
e.add("well",new THREE.CircleGeometry(.026,10),sc_M(o.x,o.y+.001,o.z,-PI/2,0,0))
f.push({p:o.clone(),d:new THREE.Vector3(-.25,1,0).normalize()})})}return{hat:m}}function sc_door(e,t,a,r,o,s,n,i){var l=new THREE.Matrix4,c=t==="gasser",f=t==="prostock",u=t==="street"||c,d=t==="outlaw",p=t==="promod"||f
var h=n?sc_shell(t,n.style):null
var m=sc_body2(t,n&&n.style)
if(m)h=Object.assign({},h||{},m.meta,{rear:null,rows:null,spoilerRoof:false})
var v=h&&h.rr0?h.rr0:u?.343:d?.381:.419,T=(a-v)*.7
var x=n&&n.road?a:h&&h.fr?h.fr<0?a:h.fr:u?clamp(a*.94,.3,.335):.335,E=h?h.xr:p?-1.34:-1.28,b=h?h.xf:p?1.4:1.27,_
var g=n?u?clamp(.2+(i-24)*.025,.2,.37):d?clamp(.28+(i-28)*.025,.28,.42):clamp(.36+(i-31)*.025,.36,.46):0
if(m)_=m.rows.map(function(e){return e.slice()})
else if(h&&h.rows)_=h.rows.map(function(e){return e.slice()})
else if(p)_=[[-2.42,.36,.84,.9,.86,.82,.02],[-2.32,.28,.95,1,.94,.88,.02],[-1.95,.22,.985,1.03,.97,.9,.03],[-1.5,.2,.975,1.07,.97,.78,.05],[-.9,.19,.935,1.19,.965,.665,.05],[-.2,.19,.91,1.215,.96,.645,.05],[.22,.185,.9,1.12,.958,.72,.05],[.64,.18,.885,.945,.955,.84,.04],[1.1,.17,.87,.915,.95,.87,.03],[1.8,.16,.8,.84,.94,.86,.03],[2.3,.165,.68,.72,.9,.82,.02],[2.52,.19,.56,.59,.8,.72,.02]]
else _=[[-2.28,.34,.8,.85,.82,.78,.02],[-2.2,.27,.88,.94,.875,.83,.02],[-1.95,.22,.9,.97,.895,.84,.03],[-1.55,.2,.91,1.02,.9,.78,.04],[-1.05,.19,.915,1.17,.905,.69,.05],[-.5,.19,.92,1.305,.905,.645,.05],[.18,.19,.92,1.315,.905,.64,.05],[.62,.19,.915,1.12,.905,.73,.05],[.98,.19,.905,.97,.9,.81,.04],[1.4,.2,.875,.93,.895,.835,.03],[1.95,.22,.78,.82,.88,.82,.03],[2.18,.26,.67,.7,.835,.78,.02],[2.29,.32,.59,.61,.77,.71,.02]]
if(d&&!m)_.forEach(function(e){if(e[3]>1.1)e[3]-=.055*clamp((e[3]-1.1)/.2,0,1)})
var R=_[0][0],w=_[_.length-1][0]
var S=h&&h.gapR?h.gapR:p?.045:.05,M=.05
var y=[]
if(!u)y.push({x:E,span:p?.75:.6,amt:p?.035:.025,up:.03})
if(n&&u&&g>.285)y.push({x:E,span:.62,amt:(g-.26)*.75,up:.025})
if(h&&h.flares)y=y.concat(h.flares)
if(h&&h.gapF)M=h.gapF
var A=n&&n.road?0:h&&h.rake!=null?h.rake:d?-.012:p?-.006:0
if(m)T+=(d?.02:0)+(h.lift||0)
var P=m?sc_def(_,{rake:A,rakeX:E,lift:T,sub:1}):sc_def(_,{arches:[{x:E,y:a,R:a+S},{x:b,y:x,R:x+M}],rake:A,rakeX:E,lift:T+(d?.02:0)+(h&&h.lift||0),flares:y,sub:n&&!n.lite?3:2})
var L={},H=new Float32Array(40),B=new THREE.Vector3
var I=h?h.roofF:p?-.2:.18,O=h?h.cowl:p?.64:.98,G=h?h.roofR:p?-.9:-.5,k=h?h.deck:p?-1.5:-1.62
var C=h?h.dG0:p?-.62:-.52,F=O-.06,D=h?h.qG0:p?-1.05:-1.12,V=C-.07
var z=[{x0:I+.03,x1:O-.03,k0:8.28,k1:11.72}]
if(G-k>.1)z.push({x0:k+.06,x1:G-.03,k0:8.28,k1:11.72});[[C,F],[D,V]].forEach(function(e){if(e[0]==null)return
z.push({x0:e[0],x1:e[1],k0:5.42,k1:7.7},{x0:e[0],x1:e[1],k0:12.3,k1:14.58,L:true})})
var U=n?!n.lite:GFX!=="lite"
var N,X
if(m){X=sc_bodyFit(m,{xr:E,xf:b,rr:a,fr:x,lift:T,rake:A,hang:c})
sc_bodyAdd(e,X,r,o,s)
N={capF:Object.assign({x:w},sc_params(P,w,{})),capR:Object.assign({x:R},sc_params(P,R,{}))}}else{N=sc_loft(P,U?z:null)
e.add("paint",N.paint)
e.add("well",N.well)
z.forEach(function(t){e.add(U?"glassT":"glass",sc_patch(P,t.x0,t.x1,t.k0,t.k1,.006,t.L?"L":null))});[F+.02,C-.1].concat(h&&h.seams||[]).forEach(function(t){e.add("seam",sc_patch(P,t,t+.009,1.6,5.2,.002))
e.add("seam",sc_patch(P,t,t+.009,14.8,18.4,.002))})}if(U)s.liner=true
if(U)sc_detail(e,P,{CB:!!m,body:t,st:u,ol:d,pm:p,gs:c,SY:h,H:n,rows:_,cowl:O,roofF:I,roofR:G,deck:k,dG0:C,dG1:F,xr:E,xf:b,rr:a,fr:x})
var W=h&&h.door?h.door[0]:p?-.5:-.42,K=h&&h.door?h.door[1]:p?.5:.58
if(!m){sc_decal(s,sc_patch(P,W,K,2.3,4.75,.004,null,.5))
sc_decal(s,sc_patch(P,W,K,15.25,17.7,.004,"L",.5))
sc_decal(s,sc_patch(P,I+.02,I+.17,8.3,11.7,.009,"K",.5),"banner")}var Y=sc_hoodKind(n,t)
if((m||n&&n.road)&&u&&(Y==="cowl"||Y==="bulge"))Y="none"
var q=_[_.length-1][0]
if(!m)s.hood=h&&h.hood?sc_patch(P,h.hood[0],h.hood[1],8.45,11.55,.012,"K",.5):p?sc_patch(P,1.45,2.12,8.45,11.55,.012,"K",.5):d||n&&u&&Y!=="none"?sc_patch(P,q-.5,q-.1,8.5,11.5,.012,"K",.5):sc_patch(P,O+.12,O+.68,8.45,11.55,.012,"K",.5)
if(h&&h.bed&&!m)e.add("well",sc_patch(P,_[0][0]+.12,k-.1,8.3,11.7,.004))
if(p&&!m&&!(h&&h.noCarbonHood))e.add("carbon",sc_patch(P,O+.02,q-.24,7.4,12.6,.003))
var j=N.capF,Z=N.capR,Q=lerp(j.zb,j.ys,.72),J=lerp(j.zb,j.ys,.3)
if(m){}else if(h&&h.dress)h.dress({B:e,D:P,cF:j,cR:Z,tails:r,heads:o,H:n,body:t,cowl:O,xR:R,xF:w,xr:E,xf:b,rr:a,fr:x,SY:h,deck:k,roofR:G,roofF:I,dG0:C,qG0:D})
else{var $=sc_rbox(.03,p?.08:.1,p?.26:.3,.012);[-1,1].forEach(function(t){o.push({g:$,m:sc_M(j.x,Q,t*j.w*.56)})
if(!p)e.add("black",sc_rbox(.03,.05,.12,.01),sc_M(j.x+.004,Q-.075,t*j.w*.8))
if(U){e.add("black",sc_rbox(.03,p?.1:.122,p?.29:.33,.012),sc_M(j.x-.007,Q,t*j.w*.56));[-1,1].forEach(function(a){e.add("chromeT",sc_bezel(p?.026:.032,.007),sc_M(j.x+.017,Q,t*j.w*.56+a*(p?.065:.075)))})}})
e.add("black",sc_rbox(.04,p?.07:.09,j.w*(p?1.2:.95),.02),sc_M(j.x,J,0))
if(!p)e.add("satin",sc_rbox(.03,.06,j.w*.5,.012),sc_M(j.x+.005,Q,0))
e.add(p?"carbon":"black",sc_prof([[0,0],[.32,0],[.34,.035],[0,.05]],j.w*2*.98,.006),sc_M(j.x-.3,j.zb-.035,0))
var ee=lerp(Z.zb,Z.ys,.74)
r.push({g:sc_rbox(.03,.11,Z.w*(u?1.85:.55),.015),m:sc_M(Z.x-.004,ee,0)})
if(!u)[-1,1].forEach(function(e){r.push({g:sc_rbox(.03,.09,.36,.015),m:sc_M(Z.x-.004,ee,e*Z.w*.68)})})
if(U&&u){e.add("black",sc_rbox(.03,.13,Z.w*1.89,.015),sc_M(Z.x+.004,ee,0));[-.62,-.2,.2,.62].forEach(function(t){e.add("seam",sc_rbox(.012,.11,.012,.003),sc_M(Z.x-.02,ee,t*Z.w))})}e.add("black",sc_rbox(.05,.12,Z.w*1.9,.025),sc_M(Z.x+.01,lerp(Z.zb,Z.ys,.22),0))
sc_params(P,O-.04,L);[-1,1].forEach(function(t){e.add("paint",sc_prof([[.07,.01],[0,-.01],[-.06,0],[-.065,.075],[0,.085],[.06,.06]],.13,.012),sc_M(O-.05,L.ys+.06,t*(L.w+.1)))
e.add("glass",sc_rbox(.008,.06,.1,.003),sc_M(O-.117,L.ys+.097,t*(L.w+.1)))
e.add("black",sc_rbox(.05,.025,.1,.008),sc_M(O-.03,L.ys+.045,t*(L.w+.04)))})}if(!m)[[E,a+S,a],[b,x+M,x]].forEach(function(t){var a=new THREE.Shape
a.absarc(0,0,t[1],0,PI,false)
a.lineTo(-t[1],0)
var r=new THREE.ShapeGeometry(a,8);[-1,1].forEach(function(a){e.add("well",r,sc_M(t[0],t[2],a*.36,0,a>0?0:PI,0))})})
var te=n&&n.road?SC_ROAD[n.road]:null,ae=te?clamp(.2+(i-24)*.012,.2,.29):n?g:u?.26:d?.34:.43,re=te?ae*.96:h&&h.fw?h.fw<0?ae:h.fw:u?.225:.115
sc_params(P,E,L)
var oe=(h&&h.wz?h.wz[0]:L.w)-(u?.015:.05)-ae/2
sc_params(P,b,L)
var se=te?L.w-.03-re/2:h&&h.wz?h.wz[1]-.05-re/2:h&&h.fz!=null?L.w-h.fz-re/2:u?L.w-.02-re/2:L.w-.11-re/2
var ne=[],ie=U;[-1,1].forEach(function(e){ne.push({x:E,z:e*oe,r:a,w:ae,rimR:p?.205:.19,style:h&&h.rimR?h.rimR:u?"star":p?"bead":"weld",rimMat:h&&h.rimMat?h.rimMat:p?"rimBlack":"alu",rear:true,letters:true,brake:ie})
ne.push({x:b,z:e*se,r:x,w:re,rimR:.19,style:h&&h.rimF?h.rimF:u?"star":"weld",rimMat:h&&h.rimMat?h.rimMat:p?"rimBlack":"alu",rear:false,letters:h&&h.lettersF!=null?h.lettersF:u,brake:ie})})
if(te)ne.forEach(function(e){e.style=te.rim
e.rimMat=te.mat
e.rimR=te.rimR
e.tread=!te.slick
e.letters=!!te.slick})
if(te&&te.flaps)ne.forEach(function(t){e.add("black",sc_rbox(.012,.26,t.w+.03,.004),sc_M(t.x-t.r-.075,.27,t.z,0,0,-.08))})
if(ie)sc_calipers(e,ne,true)
if(h&&h.chassis)h.chassis({B:e,D:P,H:n,xr:E,xf:b,rr:a,fr:x,zf:se,zr:oe,fw:re,rw:ae,cF:j,cR:Z})
var le=h?h.hx:p?1.05:1.3
sc_params(P,le,L)
var ce=L.yt
sc_params(P,le+.35,L)
var fe=Math.atan2(L.yt-ce,.35)
var ue=[],de=null
if(n){var pe=sc_doorHw(e,P,n,Y,t,le,ce,fe,O,N.capF,ue,X)
de=pe.hat}else if(d){e.add("paint",sc_prof([[.45,0],[.3,.07],[0,.12],[-.42,.13],[-.5,.02],[-.5,0]],.66,.02),sc_M(le,ce-.01,0,0,0,fe))
e.add("well",sc_rbox(.02,.09,.54,.01),sc_M(le-.515,ce+.065,0,0,0,fe))}if(p&&!n){e.add("alu",sc_rbox(.62,.2,.34,.03),sc_M(le,ce+.06,0))
e.add("satin",sc_rbox(.66,.04,.38,.012),sc_M(le,ce+.17,0))
e.add("carbon",sc_prof([[.2,0],[.24,.26],[.08,.3],[-.22,.24],[-.22,0]],.3,.015),sc_M(le+.02,ce+.19,0))
e.add("well",sc_rbox(.02,.18,.22,.01),sc_M(le+.235,ce+.33,0,0,0,.15))}sc_params(P,R+.2,L)
var he=L.yt
if(m&&t!=="promod"){}else if(h&&h.rear)h.rear({B:e,D:P,xR:R,dk:he,tails:r,H:n,body:t,roofR:G})
else if(h&&h.bed){}else if(!p){e.add("paint",sc_foil(.24,.06,1.5),sc_M(R+.14,he+.1,0,0,0,-.08));[-.6,.6].forEach(function(t){e.add("paint",sc_rbox(.12,.1,.05,.015),sc_M(R+.16,he+.045,t))})
r.push({g:sc_rbox(.03,.025,.34,.008),m:sc_M(R+.02,he+.105,0)})}else{var me=h&&h.wingY?h.wingY:1.46,ve=R+.22
e.add("carbon",sc_foil(.54,.12,1.78),sc_M(ve,me,0,0,0,-.24))
e.add("carbon",sc_rbox(.03,.06,1.78,.006),sc_M(ve-.27,me+.09,0));[-1,1].forEach(function(t){e.add(m?"paint":"carbon",m?sc_plate([[.3,-.16],[.34,.1],[.1,.2],[-.4,.24],[-.42,-.05],[-.3,-.17]],.06,.012):sc_prof([[.32,-.14],[.34,.12],[-.36,.2],[-.38,-.14]],.014,.003),sc_M(ve,me,t*.908))
e.add("tube",sc_cyl(.02,8),sc_rodM(new THREE.Vector3(ve-.02,he-.02,t*.42),new THREE.Vector3(ve+.03,me-.06,t*.42)))
e.add("tube",sc_cyl(.012,6),sc_rodM(new THREE.Vector3(ve-.28,he-.02,t*.42),new THREE.Vector3(ve+.02,me-.05,t*.42)))})}var Te=[],xe=[]
var Ee=T-((SC_BODY_TYRE[t]||30)*.0127-v)*.7
if(h&&h.exhaust)h.exhaust({B:e,D:P,H:n,SY:h,tips:Te,dirs:xe,xR:R,xf:b,cR:Z,deck:k,body:t,dLift:Ee})
else if(n&&n.diesel&&h&&h.bed){[-1,1].forEach(function(t){var a=k+.02,r=t*.62,o=1.84
e.add("chrome",sc_cyl(.06,12),sc_rodM(new THREE.Vector3(a,.86,r),new THREE.Vector3(a,o,r)))
e.add("well",new THREE.CircleGeometry(.055,12),sc_M(a,o+.002,r,-PI/2,0,0))
Te.push(new THREE.Vector3(a,o+.02,r))
xe.push(new THREE.Vector3(-.15,1,0).normalize())})}else if(n&&n.diesel&&u){var be=new THREE.Vector3(R-.04,Z.zb-.04,.5)
e.add("chrome",new THREE.CylinderGeometry(.065,.065,.24,14,1,true),sc_M(be.x+.1,be.y,be.z,0,0,PI/2))
e.add("well",new THREE.CircleGeometry(.06,14),sc_M(be.x+.03,be.y,be.z,0,-PI/2,0))
Te.push(be)
xe.push(new THREE.Vector3(-1,-.08,0).normalize())}else if(u){[-1,1].forEach(function(t){var a=new THREE.Vector3(R+(m?.12:-.04),Z.zb-(m?.03:.06),t*.52),r=m?.4:.22
e.add("chrome",new THREE.CylinderGeometry(.045,.045,r,m?18:12,1,true),sc_M(a.x+r/2-.01,a.y,a.z,0,0,PI/2))
if(m)sc_pipeEnd(e,"chrome",new THREE.Vector3(a.x+1,a.y,a.z),a,.043)
else e.add("well",new THREE.CircleGeometry(.04,12),sc_M(a.x+.03,a.y,a.z,0,-PI/2,0))
Te.push(a)
xe.push(new THREE.Vector3(-1,0,0))})}else{var _e=sc_ports(n),ge=p?_e.per:Math.max(1,Math.ceil(_e.per/2)),Re=p?.66:.62,we=Math.min(p?.075:.1,(p?.3:.2)/Math.max(1,ge-1)),Se=(p?.028:.034)*_e.r,Me=_e.flat?-.08:0
if(ge<(p?4:2))Re+=((p?4:2)-ge)*we*.5
_e.sides.forEach(function(t){sc_params(P,Re,L)
if(h&&h.pipe)L.w=h.pipe
for(var a=0;a<ge;a++){var r=Re+a*we,o=(p?.5:.42)+Ee+Me,s=new THREE.Vector3(r+.06,o,t*(L.w-.1)),n=new THREE.Vector3(r+.02,o+.03,t*(L.w+.05))
var i=p?new THREE.Vector3(r-.16,o+.2+a*.012,t*(L.w+.16)):new THREE.Vector3(r-.12,o-.06,t*(L.w+.13))
e.add("alu",sc_pipe([s,n,i],Se))
sc_pipeEnd(e,"alu",n,i,Se)
if(p?ge<3||(_e.one?true:_e.tip(a)):true){Te.push(i.clone())
xe.push(i.clone().sub(n).normalize())}}})}var ye=!u,Ae,Pe=c?deg(14):u?deg(12):d?deg(5):deg(4)
if(ye){var Le=R+.1,He=R-(p?1.55:1.35),Be=.065
var Ie=He-E,Oe=(Be-a-Ie*Math.sin(Pe))/Math.cos(Pe)+a;[-1,1].forEach(function(t){var a=new THREE.Vector3(Le,.3,t*.36),r=new THREE.Vector3(He,Oe,t*.3)
e.add("tube",sc_cyl(.022,8),sc_rodM(a,r))
e.add("tube",sc_cyl(.014,6),sc_rodM(new THREE.Vector3(Le,.46,t*.36),r))
e.add("rubber",new THREE.CylinderGeometry(Be,Be,.045,14),sc_M(He,Oe,t*.3,PI/2,0,0))
e.add("alu",new THREE.CylinderGeometry(Be*.55,Be*.55,.05,10),sc_M(He,Oe,t*.3,PI/2,0,0))})
e.add("tube",sc_cyl(.018,8),sc_rodM(new THREE.Vector3(He+.05,Oe,-.3),new THREE.Vector3(He+.05,Oe,.3)))
e.add("tube",sc_cyl(.018,8),sc_rodM(new THREE.Vector3(lerp(Le,He,.5),lerp(.3,Oe,.5),-.33),new THREE.Vector3(lerp(Le,He,.5),lerp(.3,Oe,.5),.33)))
var Ge=lerp(Z.zb,Z.ys,.45)
if(U&&sc_gearReady()){var ke=m?sc_skinX(X,Ge,p?.17:0,-1):null
ke=(ke==null?R:ke)-.03;(p?[-1,1]:[0]).forEach(function(t){sc_packKit(e,ke,Ge,t*.17)})}else{e.add("bag",sc_rbox(.2,.26,.4,.05),sc_M(R-.09,Ge,0))
e.add("satin",sc_rbox(.05,.3,.44,.012),sc_M(R+0,Ge,0))
e.add("paint",sc_rbox(.03,.2,.3,.012),sc_M(R-.2,Ge,0))}Ae=new THREE.Vector3(R-.2,Ge,0)}else Ae=new THREE.Vector3(R-.05,Z.zb+.05,0)
return{CB:!!m,xR:R,xF:w,deckY:he,sill:sc_params(P,(E+b)/2,L).zb,chin:sc_params(P,w-.2,L).zb,half:_[Math.floor(_.length*.8)][4],rr:a,fr:x,xr:E,xf:b,wheels:ne,tips:Te,dirs:xe,anchor:Ae,bars:ye,maxPitch:Pe,gates:ue,hat:de,squat:u?deg(1.6):deg(.7),squatDrop:u?.035:.015,pitchW:u?6.5:8.5,droop:u?.07:.04,wrinkle:u?.55:1,chuteLen:p?5.2:4.4,chuteRise:p?.45:.35,chuteR:p?.95:.8,flames:h&&h.flames?Te.map(function(e,t){return{p:e.clone(),d:xe[t].clone()}}):null,headers:h&&(h.flames||f)?Te.map(function(e,t){return{p:e.clone(),d:xe[t].clone()}}):undefined}}var _sdQ=new THREE.Quaternion,_sdN=new THREE.Vector3,_sdZ=new THREE.Vector3(0,0,1),_sdS=new THREE.Vector3(1,1,1),_sdP=new THREE.Vector3
function sc_detail(e,t,a){var r=function(e,t,a){return new THREE.Vector3(e,t,a)},o=function(e){return sc_params(t,e,{})}
var s=!!a.H&&!(a.st&&!a.gs),n=!a.H,i
var l=clamp(a.dG0+.3,a.roofR+.15,a.roofF-.12),c=o(l),f=c.zb+.07,u=lerp(f,c.yt,.72)
var d=-Math.min(.37,c.w*.42),p=c.w-.07
var h=o(a.cowl).yt-.05,m=Math.max(a.deck+.03,l-(n?.95:.42)),v=a.cowl-.06
e.add("cabin",sc_rbox(v-m,.03,p*2,.01),sc_M((v+m)/2,f,0))
var T=a.CB?a.SY.dash-.06:o(a.cowl-.2).w-.06
if(a.CB)h-=.025
e.add("cabin",sc_prof([[0,0],[-.34,-.02],[-.41,-.08],[-.39,-.25],[-.2,-.3],[0,-.32]],T*2,.02),sc_M(a.cowl-.02,h,0))
e.add("cabin",sc_rbox(.04,Math.max(.05,h-.3-f),T*2,.01),sc_M(a.cowl-.1,(h-.3+f)/2,0))
e.add("cabin",sc_rbox(.16,.07,.34,.02),sc_M(a.cowl-.36,h+.015,d))
e.add("well",sc_rbox(.01,.05,.28,.004),sc_M(a.cowl-.443,h+0,d))
e.add("cabin",sc_rbox(.9,.16,.22,.04),sc_M(l+.3,f+.08,0))
e.add("black",sc_cyl(.008,6),sc_rodM(r(l+.42,f+.16,0),r(l+.36,f+.36,0)))
e.add("chrome",new THREE.SphereGeometry(.024,10,8),sc_M(l+.36,f+.37,0))
function x(t,a){e.add("seat",sc_rbox(.46,.1,.44,.035),sc_M(l+.26,f+.17,t))
var o=r(l+.02,f+.2,t),s=r(l-.1,u+(a?.1:.02),t),n=o.distanceTo(s)
e.add("seat",sc_rbox(.09,n,.46,.035),sc_segM(o,s));[-1,1].forEach(function(i){e.add("seat",sc_rbox(.16,n*.62,.05,.02),sc_segM(r(o.x+.04,o.y,t+i*.22),r(lerp(o.x,s.x,.62)+.04,lerp(o.y,s.y,.62),t+i*.22)))
e.add("seat",sc_rbox(.4,.07,.06,.02),sc_M(l+.24,f+.24,t+i*.2))
if(a)e.add("seat",sc_rbox(.14,.2,.04,.015),sc_M(s.x+.06,u,t+i*.17))})}x(d,s)
if(!a.pm)x(-d,s)
var E=o(m),b=E.ys-.03
if(a.CB)E.w=Math.min(E.w,o(a.deck).w)-.06
if(b-f>.1)e.add("cabin",sc_rbox(.03,b-f,(E.w-.07)*2,.01),sc_M(m,(b+f)/2,0))
if(m-a.deck>.1)e.add("cabin",sc_rbox(m-a.deck,.025,(E.w-.07)*2,.008),sc_M((m+a.deck)/2,b,0))
if(n&&l-.42-m>.3){e.add("seat",sc_rbox(.4,.1,(E.w-.12)*2,.04),sc_M(m+.25,f+.16,0))
e.add("seat",sc_rbox(.1,b-f-.18,(E.w-.12)*2,.04),sc_M(m+.07,(b+f+.18)/2,0,0,0,.18))}var _=r(l+.5,u-.29,d),g=_sdN.set(-.9,.44,0).normalize()
var R=(new THREE.Matrix4).compose(_,_sdQ.setFromUnitVectors(_sdZ,g),_sdS)
e.add("black",new THREE.TorusGeometry(.17,.017,6,22),R);[0,2.2,4.1].forEach(function(t){var a=(new THREE.Matrix4).makeRotationZ(t).multiply((new THREE.Matrix4).makeTranslation(.085,0,0))
e.add("black",sc_rbox(.17,.03,.012,.004),R.clone().multiply(a))})
e.add("black",sc_cyl(.022,8),sc_rodM(_,r(a.cowl-.38,_.y-.12,d)))
if(s)e.add("alu",new THREE.CylinderGeometry(.05,.05,.05,14),(new THREE.Matrix4).compose(r(_.x+.1,_.y+.17,d),_sdQ.setFromUnitVectors(new THREE.Vector3(0,1,0),g),_sdS));[-1,1].forEach(function(t){var a=d+t*.1
e.add("drvSuit",sc_cyl(.065,8),sc_rodM(r(l+.12,f+.25,a),r(l+.58,f+.34,a)))
e.add("drvSuit",sc_cyl(.05,8),sc_rodM(r(l+.58,f+.34,a),r(l+.8,f+.1,a)))})
var w=r(l-.02,u-.22,d),S=r(l+.1,f+.24,d)
if(sc_gearReady())sc_gearAdd(e,sc_M(l-.01,u,d),"chest","drvSuit")
else e.add("drvSuit",sc_rbox(.22,w.distanceTo(S)+.06,.4,.08),sc_segM(S,w))
e.add("drvSuit",sc_cyl(.05,8),sc_rodM(r(w.x,w.y+.02,d),r(w.x+.02,u-.08,d)));[-1,1].forEach(function(t){var a=r(w.x+.03,w.y-.02,d+t*.19),o=r(_.x-.04,_.y+.08,d+t*.14),s=r(lerp(a.x,o.x,.5),Math.min(a.y,o.y)-.09,d+t*.2)
e.add("drvSuit",sc_cyl(.042,8),sc_rodM(a,s))
e.add("drvSuit",sc_cyl(.036,8),sc_rodM(s,o))})
if(sc_gearReady())sc_gearAdd(e,sc_M(l+.03,u,d),"helm","drvHelm","visor","drvVisor","hans","drvVisor")
else{e.add("drvHelm",new THREE.SphereGeometry(.135,16,12),sc_M(l+.02,u,d))
e.add("drvVisor",new THREE.SphereGeometry(.137,12,8,-.95,1.9,1.25,.62),sc_M(l+.02,u,d,0,PI,0))}if(a.H){var M=l-.2,y=o(M),A=y.yt-.08,P=Math.max(.2,y.wt-.1),L=y.w-.1,H=y.ys-.05;[-1,1].forEach(function(t){e.add("tube",sc_cyl(.022,8),sc_rodM(r(M,f,t*L),r(M,H,t*L)))
e.add("tube",sc_cyl(.022,8),sc_rodM(r(M,H,t*L),r(M,A,t*P)))
e.add("tube",sc_cyl(.018,8),sc_rodM(r(M,A,t*P),r(M-.55,Math.max(f+.1,o(M-.55).ys-.08),t*Math.min(L,o(M-.55).w-.12))))})
e.add("tube",sc_cyl(.022,8),sc_rodM(r(M,A,-P),r(M,A,P)))
e.add("tube",sc_cyl(.018,8),sc_rodM(r(M,A,P),r(M,f,-L)))
if(s){var B=a.roofF-.06,I=o(B),O=Math.max(.2,I.wt-.1),G=a.cowl-.12,k=o(G),C=k.w-.12;[-1,1].forEach(function(t){e.add("tube",sc_cyl(.02,8),sc_rodM(r(M,A,t*P),r(B,I.yt-.08,t*O)))
e.add("tube",sc_cyl(.02,8),sc_rodM(r(B,I.yt-.08,t*O),r(G,h-.04,t*C)))})
e.add("tube",sc_cyl(.02,8),sc_rodM(r(B,I.yt-.08,-O),r(B,I.yt-.08,O)));[.2,.4].forEach(function(t,a){e.add("tube",sc_cyl(.02,8),sc_rodM(r(M,f+(a?.18:.42),-L),r(G,f+t+.08,-C)))})}}if(a.CB)return
if(!a.pm){var F=a.dG0-.06,D=a.dG0+.08
e.add("seam",sc_patch(t,F,D,4.5,4.78,.003))
e.add("seam",sc_patch(t,F,D,15.22,15.5,.003))
e.add("chromeT",sc_patch(t,F+.012,D-.012,4.58,4.7,.009))
e.add("chromeT",sc_patch(t,F+.012,D-.012,15.3,15.42,.009))}if(!a.pm){var V=a.rows[a.rows.length-1][0]-.14,z=a.cowl+.05,U=a.rows[0][0]
if(V-z>.3){e.add("seam",sc_patch(t,z,z+.008,7.9,12.1,.002))
e.add("seam",sc_patch(t,z,V,7.86,7.93,.002))
e.add("seam",sc_patch(t,z,V,12.07,12.14,.002))}if(!(a.SY&&a.SY.bed)&&a.deck-U>.3){var N=a.deck-.03,X=U+.1
e.add("seam",sc_patch(t,N-.008,N,7.9,12.1,.002))
e.add("seam",sc_patch(t,X,N,7.86,7.93,.002))
e.add("seam",sc_patch(t,X,N,12.07,12.14,.002))}}}function sc_rail(e,t,a,r,o,s){var n=-2.7,i=3.3,l=.29,c=function(e,t,a){return new THREE.Vector3(e,t,a)}
var f=sc_def([[-1.4,.17,.46,.58,.3,.27,.03],[-.95,.16,.48,.6,.3,.25,.04],[-.45,.15,.48,.63,.29,.24,.05],[.3,.15,.42,.52,.24,.2,.04],[1.3,.15,.36,.44,.19,.16,.03],[2.6,.16,.31,.37,.14,.12,.03],[3.7,.17,.26,.3,.1,.085,.02],[4.02,.2,.23,.25,.05,.04,.01]],{sub:3})
var u=sc_loft(f)
e.add("paint",u.paint)
e.add("well",u.well)
sc_decal(o,sc_patch(f,-.1,.6,2.3,5.4,.004,null,.5))
sc_decal(o,sc_patch(f,-.1,.6,14.6,17.7,.004,"L",.5))
o.hood=sc_patch(f,1.45,2.65,8.4,11.6,.008,null,.5)
e.add("well",sc_patch(f,-1.33,-.55,8.6,11.4,.004,null,.5))
e.add("paint",new THREE.SphereGeometry(.155,16,12),sc_M(-1.02,.86,0))
e.add("visor",new THREE.SphereGeometry(.157,12,8,-.9,1.8,1.2,.7),sc_M(-1.02,.86,0,0,PI,0))
e.add("satin",new THREE.CylinderGeometry(.2,.26,.28,12),sc_M(-1.08,.62,0));[-1,1].forEach(function(t){e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.3,.5,t*.26),c(-1.22,1.1,t*.2)))
e.add("tube",sc_cyl(.02,8),sc_rodM(c(-1.22,1.1,t*.2),c(-.62,.62,t*.25)))
e.add("tube",sc_cyl(.018,8),sc_rodM(c(-1.22,1.1,t*.2),c(-1.55,.62,t*.26)))})
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.22,1.1,-.2),c(-1.22,1.1,.2)));[-1,1].forEach(function(t){e.add("tube",sc_cyl(.026,8),sc_rodM(c(-1.35,.2,t*.29),c(-2.98,.24,t*.27)))
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.35,.55,t*.29),c(-2.95,.56,t*.25)))
e.add("tube",sc_cyl(.018,6),sc_rodM(c(-2,.21,t*.28),c(-2.5,.56,t*.26)))
e.add("tube",sc_cyl(.018,6),sc_rodM(c(-2.98,.24,t*.27),c(-2.95,.56,t*.25)))})
e.add("satin",sc_cyl(.06,12),sc_rodM(c(n,t,-.42),c(n,t,.42)))
e.add("satin",sc_rbox(.34,.3,.34,.05),sc_M(n,t,0))
e.add("tube",sc_cyl(.028,8),sc_rodM(c(i,l,-.52),c(i,l,.52)))
var d=-1.95
e.add("engine",sc_rbox(.78,.42,.4,.03),sc_M(d,.5,0));[-1,1].forEach(function(t){e.add("alu",sc_rbox(.74,.1,.2,.03),sc_M(d,.78,t*.2,t*-.55,0,0))
e.add("engine",sc_rbox(.76,.2,.16,.02),sc_M(d,.66,t*.19,t*-.55,0,0))})
var p=[],h=null,m=s?s.asp:"blower"
if(m==="blower"){e.add("alu",sc_rbox(.66,.22,.3,.035),sc_M(d,.93,0))
e.add("satin",sc_rbox(.7,.04,.34,.012),sc_M(d,1.05,0))
e.add("paint",sc_prof([[.18,0],[.22,.28],[.06,.32],[-.2,.25],[-.2,0]],.3,.015),sc_M(d+.05,1.06,0))
e.add("well",sc_rbox(.02,.2,.22,.01),sc_M(d+.265,1.21,0,0,0,.15))
h=c(d+.08,1.38,0)}else if(m==="na"){e.add("satin",sc_rbox(.6,.06,.3,.012),sc_M(d,.85,0))
e.add("paint",sc_prof([[.18,0],[.22,.28],[.06,.32],[-.2,.25],[-.2,0]],.3,.015),sc_M(d+.05,.87,0))
e.add("well",sc_rbox(.02,.2,.22,.01),sc_M(d+.265,1.02,0,0,0,.15))
h=c(d+.08,1.2,0)}else{e.add("satin",sc_rbox(.6,.06,.3,.012),sc_M(d,.85,0));(m==="twin"||m==="turbo"?[-1,1]:[1]).forEach(function(t){e.add("alu",new THREE.CylinderGeometry(.15,.15,.13,16),sc_M(d+.12,.98,t*.36,PI/2,0,0))
e.add("barrel",new THREE.TorusGeometry(.15,.035,6,16),sc_M(d+.12,.98,t*.36))
sc_bell(e,d+.3,.98,t*.36,.085)
if(m!=="centri"){var a=c(d-.12,.9,t*.34),r=c(d-.2,1.22,t*.38)
e.add("chrome",sc_cyl(.028,10),sc_rodM(a,r))
p.push({p:r.clone(),d:c(-.3,1,t*.1).normalize()})}})}var v=[],T=[];[-1,1].forEach(function(t){for(var a=0;a<4;a++){var r=d+.27-a*.18,o=c(r,.66,t*.3),s=c(r-.02,.74,t*.44),n=c(r-.26,1.08,t*.52)
e.add("alu",sc_pipe([o,s,n],.026))
sc_pipeEnd(e,"alu",s,n,.026)
if(a===1||a===2){v.push(n.clone())
T.push(n.clone().sub(s).normalize())}}})
var x=-3.12,E=1.62
e.add("paint",sc_foil(.62,.12,1.36),sc_M(x,E,0,0,0,-.3));[-1,1].forEach(function(t){e.add("carbon",sc_prof([[.36,-.2],[.38,.14],[-.4,.26],[-.42,-.2]],.014,.003),sc_M(x,E,t*.69))
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-2.95,.56,t*.25),c(x+.05,E-.08,t*.3)))
e.add("tube",sc_cyl(.016,6),sc_rodM(c(-2.6,.56,t*.26),c(x+.1,E-.06,t*.3)))})
e.add("paint",sc_foil(.26,.1,.96),sc_M(4,.36,0,0,0,-.12));[-1,1].forEach(function(t){e.add("carbon",sc_prof([[.16,-.08],[.16,.08],[-.16,.1],[-.16,-.08]],.01,.002),sc_M(4,.36,t*.48))
e.add("tube",sc_cyl(.012,6),sc_rodM(c(3.92,.25,t*.06),c(3.97,.33,t*.3)))})
var b=deg(4),_=-2.95,g=-4.55,R=.06,w=g-n,S=(R-t-w*Math.sin(b))/Math.cos(b)+t;[-1,1].forEach(function(t){var a=c(g,S,t*.2)
e.add("tube",sc_cyl(.02,8),sc_rodM(c(_,.24,t*.22),a))
e.add("tube",sc_cyl(.013,6),sc_rodM(c(_,.52,t*.22),a))
e.add("rubber",new THREE.CylinderGeometry(R,R,.04,14),sc_M(g,S,t*.2,PI/2,0,0))
e.add("alu",new THREE.CylinderGeometry(R*.55,R*.55,.045,10),sc_M(g,S,t*.2,PI/2,0,0))})
e.add("tube",sc_cyl(.016,8),sc_rodM(c(g+.05,S,-.2),c(g+.05,S,.2)))
e.add("bag",sc_rbox(.24,.26,.36,.05),sc_M(-3.08,.44,0))
e.add("paint",sc_rbox(.03,.2,.28,.012),sc_M(-3.21,.44,0))
a.push({g:sc_rbox(.03,.04,.26,.01),m:sc_M(-3.22,.6,0)})
var M=[];[-1,1].forEach(function(e){M.push({x:n,z:e*.6,r:t,w:s?clamp(.34+(t*2/.0254-32)*.022,.34,.46):.43,rimR:.205,style:"bead",rimMat:"alu",rear:true,letters:true})
M.push({x:i,z:e*.56,r:l,w:.075,rimR:.215,style:"wire",rimMat:"alu",rear:false,letters:false})})
return{rr:t,fr:l,xr:n,xf:i,wheels:M,tips:v,dirs:T,anchor:c(-3.23,.44,0),bars:true,maxPitch:b,gates:p,hat:h,squat:deg(.5),squatDrop:.01,pitchW:9,droop:.03,wrinkle:1,chuteLen:5.4,chuteRise:.5,chuteR:.9}}var SC_BODY_TYRE={street:27,outlaw:30,promod:33,rail:36,funny:36,prostock:33,gasser:30}
var SC_ALIAS={muscle:"nova",fbody:"coupe",camaro:"camaro69",vette:"c7",corvette:"c7"}
function sc_styleFor(e,t,a){if(e==="street"||e==="outlaw"){t=SC_ALIAS[t]||t
return SC_STYLE[t]&&t!=="muscle"?t:a?"truck":"coupe"}if(e==="promod"){t=SC_ALIAS[t]||(t==="willys"?"willys41":t)
return SC_PM[t]&&t!=="prostock"?t:"modern"}if(e==="gasser"){if(t==="willys41")t="willys"
return SC_GAS[t]?t:"tri55"}return""}function sc_shell(e,t){if(e==="promod")return SC_PM[t]||null
if(e==="prostock")return SC_PM.prostock
if(e==="gasser")return SC_GAS[t]||SC_GAS.tri55
return SC_STYLE[t]||null}function sc_faceX(e,t,a,r){var o={},s=t
for(var n=0;n<90;n++){sc_params(e,s,o)
if(a>=o.zb&&a<=o.yt)return s
s+=r*.01}return s}function sc_at(e,t){var a={}
return sc_params(e,t,a)}function sc_disc(e,t,a){var r="dk"+r3(e)+"_"+r3(t)+"_"+(a||14)
if(SC.geo[r])return SC.geo[r]
var o=new THREE.CylinderGeometry(e,e,t,a||14)
o.rotateZ(PI/2)
return SC.geo[r]=o}function sc_bezel(e,t){var a="bz"+r3(e)+"_"+r3(t)
if(SC.geo[a])return SC.geo[a]
var r=new THREE.TorusGeometry(e,t,4,14)
r.rotateY(PI/2)
return SC.geo[a]=r}function sc_roundLamp(e,t,a,r,o,s,n){t.push({g:sc_disc(s,.03),m:sc_M(a,r,o)})
if(n)e.B.add(n,sc_bezel(s+.006,.011),sc_M(a+.006,r,o))}function sc_flushLamps(e,t,a,r){var o=r||9.5
e.heads.push({g:sc_patch(e.D,t,a,8.15,o,.006),m:new THREE.Matrix4})
e.heads.push({g:sc_patch(e.D,t,a,20-o,11.85,.006),m:new THREE.Matrix4})}function sc_liteBins(e){if(!e)return;[["carbonS","carbon"],["chromeT","chrome"],["caliper","black"]].forEach(function(t){if(e[t[0]]){(e[t[1]]||(e[t[1]]=[])).push.apply(e[t[1]],e[t[0]])
delete e[t[0]]}})}function sc_bumper(e,t,a,r,o,s,n,i,l){e.add(t,sc_rbox(n,s,o*2-.16,Math.min(.03,s*.3)),sc_M(a,r,0));[-1,1].forEach(function(c){e.add(t,sc_rbox(n,s,l||.24,Math.min(.03,s*.3)),sc_M(a-i*.05,r,c*(o-.03),0,-c*i*.75,0))})}function sc_grille(e,t,a,r,o,s,n,i){e.add("well",sc_rbox(.03,o,r,.012),sc_M(t-.012,a,0))
if(i)e.add(i,sc_rbox(.022,o+.03,r+.03,.012),sc_M(t-.02,a,0))
for(var l=0;l<s;l++)e.add(n||"satin",sc_rbox(.014,.011,r*.96,.004),sc_M(t+.006,a-o/2+(l+1)*o/(s+1),0))}function sc_mirror(e,t){var a=e.B,r=e.cowl-.05,o=sc_at(e.D,e.cowl-.04),s=o.ys,n=t==="bullet"?[-1]:[-1,1]
n.forEach(function(e){var n=e*(o.w+.1)
if(t==="bullet"){a.add("chrome",new THREE.SphereGeometry(.05,10,6,0,TAU,0,PI/2),sc_M(r-.02,s+.08,n,0,0,-PI/2))
a.add("chrome",sc_disc(.05,.03,10),sc_M(r-.035,s+.08,n))
a.add("chrome",sc_cyl(.008,6),sc_rodM(new THREE.Vector3(r,s+.005,e*(o.w-.01)),new THREE.Vector3(r-.01,s+.06,n)))}else if(t==="square"){a.add("chrome",sc_rbox(.05,.08,.13,.012),sc_M(r,s+.075,n))
a.add("glass",sc_rbox(.006,.06,.11,.003),sc_M(r-.028,s+.075,n))
a.add("chrome",sc_rbox(.03,.05,.06,.008),sc_M(r+.01,s+.025,e*(o.w+.04)))}else if(t==="tow"){var i=e*(o.w+.24)
a.add("black",sc_rbox(.09,.32,.2,.025),sc_M(r,s+.2,i))
a.add("glass",sc_rbox(.006,.28,.17,.004),sc_M(r-.048,s+.2,i))
a.add("black",sc_cyl(.014,6),sc_rodM(new THREE.Vector3(r+.02,s+.06,e*(o.w-.02)),new THREE.Vector3(r,s+.1,i)))
a.add("black",sc_cyl(.014,6),sc_rodM(new THREE.Vector3(r+.02,s+.3,e*(o.w-.04)),new THREE.Vector3(r,s+.3,i)))}else{a.add("paint",sc_prof([[.07,.01],[0,-.01],[-.06,0],[-.065,.075],[0,.085],[.06,.06]],.13,.012),sc_M(r,s+.06,n))
a.add("glass",sc_rbox(.008,.06,.1,.003),sc_M(r-.067,s+.097,n))
a.add("black",sc_rbox(.05,.025,.1,.008),sc_M(r+.02,s+.045,e*(o.w+.04)))}})}function sc_beltTrim(e,t,a){e.B.add("chromeT",sc_patch(e.D,t,a,5.22,5.4,.006))
e.B.add("chromeT",sc_patch(e.D,t,a,14.6,14.78,.006,"L"))}function sc_lip(e,t,a,r){var o=sc_at(e.D,t)
e.B.add(e.mat||"paint",sc_prof([[.1,0],[0,a],[-.08,a*1.1],[-.1,0]],r||o.wt*2*.95,.008),sc_M(t,o.yt-.012,0))}function sc_calipers(e,t,a){t.forEach(function(t){if(!t.rear&&!a)return
var r=t.z<0?-1:1,o=t.rear?2.2:.94,s=t.rimR*.74
e.add("caliper",sc_rbox(.06,.15,.06,.016),sc_M(t.x+Math.cos(o)*s,t.r+Math.sin(o)*s,t.z+r*t.w*.14,0,0,o))})}function sc_rearPipes(e,t,a,r,o){(o===1?[1]:[-1,1]).forEach(function(o){var s=new THREE.Vector3(e.xR-.04,t,o*a)
e.B.add("chrome",new THREE.CylinderGeometry(r,r,.22,12,1,true),sc_M(s.x+.1,s.y,s.z,0,0,PI/2))
e.B.add("well",new THREE.CircleGeometry(r*.9,12),sc_M(s.x+.03,s.y,s.z,0,-PI/2,0))
e.tips.push(s)
e.dirs.push(new THREE.Vector3(-1,0,0))})}SC_STYLE.fox={xr:-1.27,xf:1.28,roofF:.1,cowl:.6,roofR:-.78,deck:-1.42,dG0:-.42,qG0:-.95,hx:1.25,door:[-.38,.5],hood:[1.55,2],rake:.028,lift:0,fw:.13,fr:.33,fz:.06,rimR:"star",rimF:"weld",lettersF:false,rows:[[-2.3,.31,.8,.83,.84,.8,.02],[-2.25,.24,.87,.92,.855,.82,.02],[-1.85,.21,.88,.94,.86,.83,.02],[-1.42,.2,.885,.96,.865,.81,.03],[-1.1,.19,.885,1.2,.865,.66,.04],[-.78,.19,.885,1.295,.865,.62,.04],[.1,.19,.885,1.305,.865,.62,.04],[.6,.19,.885,1.01,.865,.79,.03],[.95,.19,.88,.945,.86,.82,.02],[1.7,.2,.845,.89,.85,.81,.02],[2.12,.24,.73,.765,.82,.77,.02],[2.27,.31,.6,.625,.76,.7,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s,n,i
s=lerp(r.zb,r.ys,.82)+.02
n=sc_faceX(a,e.xF,s,-1)
i=sc_at(a,n-.06)
sc_flushLamps(e,e.xF-.2,e.xF-.05,9.3)
t.add("well",sc_patch(a,e.xF-.16,e.xF-.09,9.6,10.4,.006))
s=lerp(r.zb,r.ys,.25)
n=sc_faceX(a,e.xF,s,-1)
t.add("black",sc_rbox(.04,.09,r.w*1.5,.02),sc_M(n,s,0));[-1,1].forEach(function(e){t.add("glass",sc_disc(.03,.02,10),sc_M(n+.004,s,e*r.w*.62))})
t.add("black",sc_prof([[0,0],[.3,0],[.33,.03],[0,.045]],r.w*2*.96,.006),sc_M(r.x-.3,r.zb-.03,0))
s=lerp(o.zb,o.ys,.7)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(a){e.tails.push({g:sc_rbox(.03,.13,.5,.012),m:sc_M(n-.004,s,a*o.w*.6)})
for(var r=0;r<3;r++)t.add("black",sc_rbox(.012,.008,.5,.002),sc_M(n-.02,s-.04+r*.04,a*o.w*.6))})
t.add("black",sc_rbox(.03,.13,o.w*.42,.012),sc_M(n-.002,s,0))
t.add("black",sc_rbox(.05,.04,o.w*1.95,.015),sc_M(o.x+.01,lerp(o.zb,o.ys,.32),0))
sc_mirror(e,"square")},rear:function(e){}}
SC_STYLE.gbody={xr:-1.37,xf:1.37,roofF:-.05,cowl:.5,roofR:-1.12,deck:-1.48,dG0:-.5,qG0:-1.05,hx:1.35,door:[-.45,.4],hood:[1.7,2.2],rake:.028,lift:0,fw:.13,fr:.33,fz:.06,rimR:"star",rimF:"weld",lettersF:false,rows:[[-2.56,.32,.82,.86,.86,.82,.02],[-2.5,.25,.88,.935,.885,.85,.02],[-2,.22,.895,.96,.895,.86,.02],[-1.48,.21,.9,.985,.9,.85,.03],[-1.3,.2,.9,1.25,.9,.66,.04],[-1.12,.2,.9,1.35,.9,.62,.04],[-.05,.2,.9,1.36,.9,.62,.04],[.5,.2,.9,1.02,.9,.79,.03],[.9,.2,.895,.975,.9,.84,.02],[1.9,.22,.875,.94,.89,.84,.02],[2.38,.26,.79,.82,.86,.81,.02],[2.56,.32,.66,.68,.8,.74,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s,n,i
s=lerp(r.zb,r.ys,.62)
n=sc_faceX(a,e.xF,s,-1)
i=sc_at(a,n-.05)
sc_grille(t,n,s,.44,.13,4,"chrome","chrome");[-1,1].forEach(function(a){for(var r=0;r<2;r++)e.heads.push({g:sc_rbox(.03,.065,.15,.01),m:sc_M(n-.01,s+(r?.035:-.035),a*(.34+0*r))})
t.add("black",sc_rbox(.025,.16,.2,.01),sc_M(n-.02,s,a*.34))})
s=lerp(r.zb,r.ys,.24)
n=sc_faceX(a,e.xF,s,-1)
t.add("black",sc_rbox(.04,.05,r.w*1.8,.015),sc_M(n,s,0))
t.add("black",sc_prof([[0,0],[.32,0],[.34,.035],[0,.05]],r.w*2*.98,.006),sc_M(r.x-.3,r.zb-.035,0))
s=lerp(o.zb,o.ys,.72)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(t){e.tails.push({g:sc_rbox(.03,.12,.56,.012),m:sc_M(n-.004,s,t*o.w*.55)})})
t.add("chromeT",sc_rbox(.02,.018,o.w*1.9,.006),sc_M(n-.006,s+.08,0))
t.add("black",sc_rbox(.05,.05,o.w*1.95,.015),sc_M(o.x+.01,lerp(o.zb,o.ys,.3),0))
sc_beltTrim(e,e.qG0,e.cowl-.04)
sc_mirror(e,"square")},rear:function(e){sc_lip(e,e.xR+.08,.045)}}
SC_STYLE.nova={xr:-1.36,xf:1.43,roofF:.05,cowl:.55,roofR:-.72,deck:-1.55,dG0:-.4,qG0:-1,hx:1.4,door:[-.4,.45],hood:[1.75,2.25],rake:.035,lift:0,fw:.13,fr:.33,fz:.06,rimR:"star",rimF:"weld",lettersF:false,rows:[[-2.34,.3,.8,.835,.86,.82,.02],[-2.29,.24,.88,.935,.885,.85,.02],[-1.9,.22,.89,.95,.895,.86,.02],[-1.55,.21,.895,.965,.9,.86,.03],[-1.2,.2,.9,1.15,.9,.71,.04],[-.72,.2,.9,1.325,.9,.63,.04],[.05,.2,.9,1.335,.9,.63,.04],[.55,.2,.9,1.01,.9,.8,.03],[.85,.2,.895,.97,.9,.855,.02],[1.85,.21,.885,.955,.895,.86,.02],[2.38,.23,.86,.925,.89,.85,.02],[2.5,.3,.81,.845,.86,.82,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s,n
s=lerp(r.zb,r.ys,.62)
n=sc_faceX(a,e.xF,s,-1)
sc_grille(t,n,s,r.w*1.5,.17,3,"chrome","chrome");[-1,1].forEach(function(t){sc_roundLamp(e,e.heads,n+.002,s,t*r.w*.86,.075,"chrome")})
sc_bumper(t,"chrome",r.x+.05,lerp(r.zb,r.ys,.12)+.02,r.w+.03,.1,.08,1)
s=lerp(o.zb,o.ys,.62)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(a){e.tails.push({g:sc_rbox(.03,.09,.28,.012),m:sc_M(n-.004,s,a*o.w*.62)})
t.add("chromeT",sc_rbox(.02,.11,.3,.012),sc_M(n+.004,s,a*o.w*.62))})
sc_bumper(t,"chrome",o.x-.05,lerp(o.zb,o.ys,.14)+.02,o.w+.03,.1,.08,-1)
sc_beltTrim(e,e.qG0,e.cowl-.04)
sc_mirror(e,"bullet")},rear:function(e){}}
Object.assign(SC_STYLE.coupe,{rake:.022,lift:0,fw:.13,fr:.33,fz:.06,rimR:"star",rimF:"weld",lettersF:false,dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s,n,i
s=lerp(r.zb,r.ys,.82)
n=sc_faceX(a,e.xF,s,-1)
i=sc_at(a,n-.1)
sc_flushLamps(e,e.xF-.32,e.xF-.1,9)
s=lerp(r.zb,r.ys,.36)
n=sc_faceX(a,e.xF,s,-1)
t.add("well",sc_rbox(.04,.11,r.w*1.2,.03),sc_M(n-.005,s,0))
for(var l=0;l<2;l++)t.add("satin",sc_rbox(.012,.01,r.w*1.15,.003),sc_M(n+.012,s-.03+l*.06,0))
t.add("black",sc_prof([[0,0],[.32,0],[.34,.035],[0,.05]],r.w*2*.98,.006),sc_M(r.x-.3,r.zb-.035,0))
var c=lerp(o.zb,o.ys,.74)
n=sc_faceX(a,e.xR,c,1)
e.tails.push({g:sc_rbox(.03,.11,o.w*1.85,.015),m:sc_M(n-.004,c,0)})
t.add("black",sc_rbox(.05,.12,o.w*1.9,.025),sc_M(o.x+.01,lerp(o.zb,o.ys,.22),0))
sc_mirror(e,"aero")}})
Object.assign(SC_STYLE.hatch,{rake:.016,lift:0,fw:.13,fr:.32,fz:.06,rimR:"star",rimF:"weld",lettersF:false,dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s,n,i
s=lerp(r.zb,r.ys,.78)
n=sc_faceX(a,e.xF,s,-1)
i=sc_at(a,n-.05)
sc_flushLamps(e,e.xF-.2,e.xF-.03,9.2)
t.add("well",sc_rbox(.03,.04,.36,.01),sc_M(n-.01,s-.01,0))
s=lerp(r.zb,r.ys,.3)
n=sc_faceX(a,e.xF,s,-1)
t.add("well",sc_rbox(.04,.08,r.w*.9,.025),sc_M(n-.005,s,0))
t.add("black",sc_prof([[0,0],[.3,0],[.32,.03],[0,.045]],r.w*2*.96,.006),sc_M(r.x-.28,r.zb-.03,0))
s=lerp(o.zb,o.ys,.8)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(t){e.tails.push({g:sc_rbox(.04,.2,.16,.015),m:sc_M(n+.01,s,t*o.w*.82)})})
t.add("black",sc_rbox(.05,.06,o.w*1.95,.02),sc_M(o.x+.01,lerp(o.zb,o.ys,.3),0))
sc_mirror(e,"aero")},rear:function(e){var t=e.roofR,a=sc_at(e.D,t+.02)
e.B.add("paint",sc_foil(.24,.05,a.wt*2*.98),sc_M(t-.06,a.yt+.015,0,0,0,-.12))}})
SC_STYLE.truck={xr:-1.95,xf:1.85,roofF:.55,cowl:1.05,roofR:-.98,deck:-1.22,dG0:0,qG0:-.92,hx:1.9,bed:true,door:[.1,.88],hood:[2,2.5],rr0:.4,rake:.012,lift:0,fw:-1,fr:-1,fz:.04,gapF:.06,gapR:.05,rimR:"truck",rimF:"truck",rimMat:"chrome",lettersF:true,seams:[-.98,-1.17],rows:[[-3.15,.6,1.17,1.2,.99,.95,.01],[-3.1,.54,1.24,1.26,1,.97,.01],[-1.22,.54,1.24,1.26,1,.97,.01],[-1.16,.52,1.25,1.3,1,.93,.01],[-1.08,.52,1.26,1.9,1,.82,.03],[-.98,.52,1.26,1.96,1,.82,.04],[.55,.52,1.26,1.97,1,.82,.04],[1.05,.52,1.26,1.4,1,.9,.03],[1.3,.52,1.26,1.37,1,.95,.02],[2.55,.54,1.24,1.33,.99,.95,.02],[2.8,.58,1.21,1.28,.98,.93,.02],[2.86,.66,1.08,1.1,.95,.9,.01]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s=.95,n=sc_faceX(a,e.xF,s,-1),i=sc_at(a,n-.05)
sc_grille(t,n,s,1,.36,4,"chrome","chrome")
t.add("chrome",sc_rbox(.03,.05,1.04,.012),sc_M(n+.01,s,0));[-1,1].forEach(function(a){e.heads.push({g:sc_rbox(.04,.2,.3,.02),m:sc_M(n-.02,s+.04,a*.71)})
t.add("chrome",sc_rbox(.03,.22,.32,.012),sc_M(n-.03,s+.04,a*.71))})
sc_bumper(t,"chrome",n+.06,.66,i.w+.04,.2,.16,1,.34)
t.add("black",sc_rbox(.12,.08,i.w*1.6,.02),sc_M(n-.02,.52,0));[-1,1].forEach(function(e){t.add("caliper",sc_rbox(.06,.05,.05,.012),sc_M(n+.12,.6,e*.45))});[-1,1].forEach(function(t){e.tails.push({g:sc_rbox(.04,.42,.11,.015),m:sc_M(o.x-0,1,t*(o.w-.07))})})
t.add("seam",sc_rbox(.01,.01,o.w*1.6,.002),sc_M(o.x-.006,.7,0))
sc_bumper(t,"chrome",o.x-.07,.6,o.w+.02,.17,.16,-1,.3)
t.add("black",sc_rbox(.18,.025,.5,.005),sc_M(o.x-.07,.69,0))
sc_mirror(e,"tow")},rear:function(e){},chassis:function(e){var t=e.B;[-1,1].forEach(function(a){t.add("black",sc_rbox(e.xf-e.xr+1.6,.16,.07,.01),sc_M((e.xf+e.xr)/2-.2,.47,a*.45))
t.add("black",sc_rbox(e.xf-e.xr-2*e.rr-.3,.05,.16,.012),sc_M((e.xf+e.xr)/2+.05,.42,a*.93))
t.add("satin",sc_rbox(.05,.12,.05,.01),sc_M((e.xf+e.xr)/2-.6,.47,a*.88))
t.add("satin",sc_rbox(.05,.12,.05,.01),sc_M((e.xf+e.xr)/2+.7,.47,a*.88))})
t.add("black",sc_cyl(.06,8),sc_rodM(new THREE.Vector3(e.xr,e.rr,-.7),new THREE.Vector3(e.xr,e.rr,.7)))
t.add("black",sc_rbox(.3,.26,.3,.04),sc_M(e.xr,e.rr,0))},exhaust:function(e){if(e.H&&e.H.diesel){[-1,1].forEach(function(t){var a=-1.42,r=t*.78,o=1,s=2.6
e.B.add("chrome",sc_cyl(.065,12),sc_rodM(new THREE.Vector3(a,o,r),new THREE.Vector3(a,s,r)))
e.B.add("chrome",new THREE.CylinderGeometry(.068,.068,.16,12,1,true),sc_M(a,s+.04,r,0,0,.6))
e.B.add("well",new THREE.CircleGeometry(.06,12),sc_M(a-.045,s+.1,r,-PI/2,0,.6))
e.B.add("satin",sc_rbox(.06,.04,.16,.01),sc_M(a,1.28,r))
e.tips.push(new THREE.Vector3(a-.04,s+.1,r))
e.dirs.push(new THREE.Vector3(-.35,1,0).normalize())})}else sc_rearPipes(e,e.cR.zb-.05,.6,.05)}}
SC_STYLE.coupe.rows=undefined
var SC_PM={camaro69:{xr:-1.36,xf:1.4,roofF:0,cowl:.5,roofR:-.62,deck:-1.52,dG0:-.42,qG0:-1,hx:1.15,door:[-.45,.4],hood:[1.55,2.15],rimMat:"rimBlack",rows:[[-2.36,.3,.82,.86,.9,.86,.02],[-2.3,.24,.9,.955,.93,.89,.02],[-1.9,.21,.92,.975,.95,.9,.02],[-1.52,.2,.925,.99,.955,.89,.03],[-1.1,.19,.93,1.1,.955,.74,.04],[-.62,.19,.93,1.205,.955,.66,.05],[0,.19,.93,1.215,.955,.66,.05],[.5,.19,.925,.99,.955,.82,.03],[.8,.18,.92,.965,.955,.88,.02],[1.9,.17,.89,.945,.95,.89,.02],[2.36,.18,.85,.9,.94,.88,.02],[2.46,.24,.79,.82,.9,.84,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s=lerp(r.zb,r.ys,.6),n=sc_faceX(a,e.xF,s,-1)
sc_grille(t,n,s,r.w*1.7,.16,2,"satin","black");[-1,1].forEach(function(t){sc_roundLamp(e,e.heads,n+.002,s,t*r.w*.68,.065,"chrome")})
t.add("carbonS",sc_prof([[0,0],[.36,0],[.4,.03],[0,.05]],r.w*2*1,.006),sc_M(r.x-.32,r.zb-.04,0))
s=lerp(o.zb,o.ys,.66)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(t){for(var a=0;a<2;a++)e.tails.push({g:sc_rbox(.03,.08,.24,.012),m:sc_M(n-.004,s,t*(o.w*.3+a*.28))})})
t.add("black",sc_rbox(.03,.03,o.w*1.9,.01),sc_M(n+.004,s-.08,0))
sc_mirror(e,"aero")}},c7:{xr:-1.32,xf:1.36,roofF:-.35,cowl:.15,roofR:-.95,deck:-1.6,dG0:-.55,qG0:null,hx:.95,door:[-.55,.15],hood:[1.2,1.85],rimMat:"rimBlack",rows:[[-2.3,.36,.92,.96,.9,.84,.02],[-2.24,.28,.98,1.02,.93,.87,.02],[-1.9,.22,.97,1.05,.95,.86,.03],[-1.45,.2,.95,1.1,.96,.78,.04],[-.95,.19,.92,1.19,.96,.64,.05],[-.35,.19,.89,1.2,.95,.62,.05],[.15,.18,.86,.98,.95,.8,.04],[.7,.17,.82,.88,.95,.88,.03],[1.5,.16,.74,.79,.94,.88,.02],[2.05,.16,.62,.66,.92,.85,.02],[2.3,.18,.5,.52,.86,.78,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s=lerp(r.zb,r.ys,.92),n=sc_faceX(a,e.xF,s,-1),i=sc_at(a,n-.15)
sc_flushLamps(e,e.xF-.42,e.xF-.14,8.9)
s=lerp(r.zb,r.ys,.4)
n=sc_faceX(a,e.xF,s,-1)
t.add("well",sc_rbox(.04,.12,r.w*1.3,.03),sc_M(n-.01,s,0))
t.add("carbonS",sc_prof([[0,0],[.4,0],[.44,.03],[0,.05]],r.w*2*1.04,.006),sc_M(r.x-.34,r.zb-.04,0))
s=lerp(o.zb,o.ys,.74)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(t){for(var a=0;a<2;a++)e.tails.push({g:sc_rbox(.03,.06,.2,.01),m:sc_M(n-.004,s,t*(o.w*.4+a*.24),0,0,0)})})
t.add("well",sc_rbox(.04,.1,o.w*.8,.02),sc_M(o.x+0,lerp(o.zb,o.ys,.25),0))
sc_mirror(e,"aero")}},willys41:{xr:-1.3,xf:1.3,roofF:-.2,cowl:.2,roofR:-.8,deck:-1.32,dG0:-.35,qG0:-.75,hx:1,door:[-.48,.1],hood:[1.3,1.8],rimMat:"rimBlack",noCarbonHood:true,flares:[{x:-1.3,span:.78,amt:.17,up:0},{x:1.3,span:.62,amt:.2,up:-.02}],rows:[[-2.1,.34,.78,.82,.78,.72,.03],[-2,.26,.86,.95,.8,.74,.04],[-1.7,.22,.88,1.05,.8,.7,.05],[-1.3,.2,.88,1.18,.79,.62,.06],[-.8,.2,.88,1.24,.78,.58,.06],[-.2,.2,.88,1.25,.78,.58,.06],[.2,.2,.88,1.06,.78,.66,.05],[.4,.2,.88,1.01,.76,.64,.05],[1.4,.22,.86,.98,.7,.6,.06],[1.95,.26,.82,.93,.62,.54,.07],[2.12,.34,.7,.78,.55,.46,.06]],dress:function(e){sc_willysFace(e,"chrome")
sc_mirror(e,"aero")}}}
SC_PM.prostock={xr:-1.32,xf:1.35,roofF:-.25,cowl:.6,roofR:-.9,deck:-1.5,dG0:-.6,qG0:-1.02,hx:.95,door:[-.55,.3],hood:[1.5,2.25],rimMat:"rimBlack",rows:[[-2.4,.34,.86,.9,.86,.82,.02],[-2.32,.26,.96,1,.93,.88,.02],[-1.95,.21,.97,1.02,.95,.89,.03],[-1.5,.19,.955,1.06,.955,.78,.05],[-.9,.18,.92,1.16,.955,.64,.05],[-.25,.18,.89,1.17,.95,.62,.05],[.25,.17,.87,1.03,.95,.74,.05],[.6,.16,.85,.92,.95,.86,.04],[1.2,.15,.8,.86,.94,.88,.03],[1.95,.14,.7,.74,.92,.86,.02],[2.45,.15,.56,.59,.86,.78,.02],[2.6,.18,.44,.46,.76,.68,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s=lerp(r.zb,r.ys,.95),n=sc_faceX(a,e.xF,s,-1),i=sc_at(a,n-.2)
sc_flushLamps(e,e.xF-.5,e.xF-.2,8.8)
s=lerp(r.zb,r.ys,.45)
n=sc_faceX(a,e.xF,s,-1)
t.add("well",sc_rbox(.03,.05,r.w*.9,.015),sc_M(n-.01,s,0))
t.add("carbonS",sc_prof([[0,0],[.42,0],[.46,.025],[0,.045]],r.w*2*1.04,.006),sc_M(r.x-.36,r.zb-.04,0))
s=lerp(o.zb,o.ys,.76)
n=sc_faceX(a,e.xR,s,1)
e.tails.push({g:sc_rbox(.03,.06,o.w*1.7,.012),m:sc_M(n-.004,s,0)})
t.add("carbonS",sc_rbox(.05,.06,o.w*1.9,.015),sc_M(o.x+.01,lerp(o.zb,o.ys,.25),0))
sc_mirror(e,"aero")},rear:function(e){var t=sc_at(e.D,e.xR+.1)
e.B.add("carbonS",sc_prof([[.14,0],[0,.09],[-.06,.1],[-.08,0]],t.wt*2*.98,.008),sc_M(e.xR+.1,t.yt-.012,0));[-1,1].forEach(function(a){e.B.add("carbonS",sc_prof([[.1,0],[0,.1],[-.08,.11],[-.08,0]],.012,.002),sc_M(e.xR+.1,t.yt-.01,a*t.wt*.98))})}}
function sc_hoodX(e,t,a,r,o,s,n){if(a==="pstock"&&sc_gearReady()){sc_gearAdd(e,sc_M(r+.42,o,0,0,0,s*.7,1.12,1.12,1.12),"scoop","paint")
return new THREE.Vector3(r+.8,o+.3,0)}if(a==="pstock"){e.add("paint",sc_prof([[.5,0],[.47,.3],[.34,.32],[-.4,.2],[-.62,.06],[-.64,0]],.5,.025),sc_M(r+.32,o-.02,0,0,0,s*.5))
e.add("well",sc_rbox(.02,.2,.38,.02),sc_M(r+.84,o+.16,0,0,0,s*.5))
return new THREE.Vector3(r+.6,o+.3,0)}e.add("well",sc_rbox(.5,.02,.36,.008),sc_M(r,o+.005,0))
e.add("satin",sc_rbox(.44,.06,.3,.012),sc_M(r,o+.03,0))
for(var i=0;i<4;i++)[-1,1].forEach(function(t){var a=r-.15+i*.1,s=t*.075
if(sc_gearReady()){e.add("chrome",sc_turn([[.024,0],[.025,.12],[.03,.17],[.04,.195],[.048,.198],[.05,.192],[.04,.185]],16),sc_M(a,o+.06,s))
e.add("chrome",sc_turn([[.04,.195],[.027,.165],[.022,.12],[.021,.06]],16),sc_M(a,o+.06,s))
e.add("well",new THREE.CircleGeometry(.022,12),sc_M(a,o+.125,s,-PI/2,0,0))
return}e.add("chrome",new THREE.CylinderGeometry(.03,.022,.2,10,1,true),sc_M(a,o+.16,s))
e.add("chrome",sc_bezel(.03,.008),sc_M(a,o+.26,s,0,0,PI/2))})
return new THREE.Vector3(r,o+.3,0)}function sc_willysFace(e,t){var a=e.B,r=e.D,o=e.cF,s=e.cR,n=lerp(o.zb,o.ys,.6),i=sc_faceX(r,e.xF,n,-1),l
a.add("well",sc_rbox(.03,.3,.3,.06),sc_M(i-.01,n,0))
for(l=0;l<7;l++)a.add(t,sc_rbox(.02,.28,.012,.004),sc_M(i+.005,n,-.12+l*.04))
a.add(t,sc_rbox(.02,.32,.34,.03),sc_M(i-.02,n,0))
var c=sc_at(r,e.xf);[-1,1].forEach(function(r){var o=e.xf+.12,s=c.ys+.02,n=r*(c.w-.12)
a.add("paint",new THREE.SphereGeometry(.085,12,8),sc_M(o,s,n,0,0,0,1.5,1,1))
sc_roundLamp(e,e.heads,o+.12,s,n,.06,t)})
n=lerp(s.zb,s.ys,.6)
i=sc_faceX(r,e.xR,n,1);[-1,1].forEach(function(t){sc_roundLamp(e,e.tails,i-.01,n,t*s.w*.7,.045,null)})}function sc_gasChassis(e){var t=e.B,a=e.fr,r=Math.abs(e.zf)
t.add("chrome",sc_cyl(.03,10),sc_rodM(new THREE.Vector3(e.xf,a,-r+.04),new THREE.Vector3(e.xf,a,r-.04)));[-1,1].forEach(function(o){var s=o*(r-.2),n=sc_at(e.D,e.xf)
t.add("black",sc_rbox(.95,.04,.06,.01),sc_M(e.xf-.05,a+.06,s,0,0,-.04))
t.add("chrome",sc_cyl(.022,8),sc_rodM(new THREE.Vector3(e.xf+.08,a+.03,s),new THREE.Vector3(e.xf+.12,n.zb+.05,s)))
t.add("black",sc_rbox(.08,Math.max(.05,n.zb-a-.02),.08,.01),sc_M(e.xf+.4,(n.zb+a)/2+.04,s))})}function sc_gasExhaust(e){var t=sc_at(e.D,e.xf-.6),a=e.SY.pipe||t.w,r=sc_ports(e.H),o=Math.min(.11,.4/Math.max(1,r.per-1)),s=.026*r.r,n=r.flat?-.06:0,i=e.xf-.42-Math.max(0,4-r.per)*o*.5
r.sides.forEach(function(t){for(var l=0;l<r.per;l++){var c=i-l*o,f=(e.dLift||0)+n,u=new THREE.Vector3(c+.05,.42+f,t*(a-.12)),d=new THREE.Vector3(c,.45+f,t*(a+.02)),p=new THREE.Vector3(c-.1,.6+l*.01+f,t*(a+.1))
e.B.add("chrome",sc_pipe([u,d,p],s))
sc_pipeEnd(e.B,"chrome",d,p,s)
e.tips.push(p.clone())
e.dirs.push(p.clone().sub(d).normalize())}})}var SC_GAS={tri55:{xr:-1.46,xf:1.46,roofF:.1,cowl:.5,roofR:-.95,deck:-1.5,dG0:-.4,qG0:-1.05,hx:1.45,door:[-.42,.4],hood:[1.7,2.2],rake:.055,lift:-.03,fw:.12,fr:.3,fz:.1,gapF:.04,rimR:"star",rimF:"wire",rimMat:"chrome",lettersF:false,flames:true,rows:[[-2.45,.32,.8,.85,.88,.84,.02],[-2.38,.26,.88,.95,.9,.86,.02],[-1.95,.23,.9,.97,.91,.87,.02],[-1.5,.22,.905,.985,.915,.87,.03],[-1.25,.21,.91,1.3,.915,.7,.04],[-.95,.21,.91,1.42,.915,.66,.05],[.1,.21,.91,1.43,.915,.66,.05],[.5,.21,.91,1.07,.915,.8,.03],[.8,.21,.905,.99,.915,.86,.02],[2,.22,.89,.97,.91,.87,.02],[2.4,.24,.86,.93,.9,.86,.02],[2.5,.3,.84,.88,.88,.84,.02]],dress:function(e){var t=e.B,a=e.D,r=e.cF,o=e.cR,s=lerp(r.zb,r.ys,.52),n=sc_faceX(a,e.xF,s,-1),i
t.add("well",sc_rbox(.03,.2,r.w*1.45,.02),sc_M(n-.01,s,0))
for(i=0;i<3;i++)t.add("chrome",sc_rbox(.014,.012,r.w*1.4,.004),sc_M(n+.006,s-.06+i*.06,0))
for(i=0;i<7;i++)t.add("chrome",sc_rbox(.014,.19,.012,.004),sc_M(n+.006,s,-r.w*.6+i*r.w*.2))
t.add("chrome",sc_rbox(.02,.23,r.w*1.5,.014),sc_M(n-.016,s,0))
s=lerp(r.zb,r.ys,.82)
n=sc_faceX(a,e.xF,s,-1);[-1,1].forEach(function(a){sc_roundLamp(e,e.heads,n+.01,s,a*r.w*.82,.075,"chrome")
t.add("paint",sc_rbox(.12,.04,.2,.02),sc_M(n-.03,s+.085,a*r.w*.82))})
s=lerp(o.zb,o.ys,.66)
n=sc_faceX(a,e.xR,s,1);[-1,1].forEach(function(a){e.tails.push({g:sc_rbox(.03,.15,.08,.012),m:sc_M(n-.004,s,a*o.w*.86)})
t.add("chrome",sc_rbox(.02,.17,.1,.012),sc_M(n+.004,s,a*o.w*.86))})
sc_bumper(t,"chrome",o.x-.06,lerp(o.zb,o.ys,.12)+.02,o.w+.04,.11,.09,-1)
sc_beltTrim(e,e.qG0,e.cowl-.04)
sc_mirror(e,"bullet")},rear:function(e){},chassis:sc_gasChassis,exhaust:sc_gasExhaust},willys:{xr:-1.3,xf:1.3,roofF:-.2,cowl:.2,roofR:-.8,deck:-1.32,dG0:-.35,qG0:-.75,hx:1.05,door:[-.48,.1],hood:[1.3,1.8],rake:.07,lift:-.03,fw:.12,fr:.3,fz:.16,gapF:.04,rimR:"star",rimF:"wire",rimMat:"chrome",lettersF:false,flames:true,flares:[{x:-1.3,span:.78,amt:.17,up:0},{x:1.3,span:.62,amt:.2,up:-.02}],rows:[[-2.1,.34,.78,.82,.78,.72,.03],[-2,.26,.86,.95,.8,.74,.04],[-1.7,.22,.88,1.07,.8,.7,.05],[-1.3,.2,.88,1.22,.79,.62,.06],[-.8,.2,.88,1.34,.78,.58,.06],[-.2,.2,.88,1.35,.78,.58,.06],[.2,.2,.88,1.1,.78,.66,.05],[.4,.2,.88,1.03,.76,.64,.05],[1.4,.22,.86,.99,.7,.6,.06],[1.95,.26,.82,.94,.62,.54,.07],[2.12,.34,.7,.78,.55,.46,.06]],dress:function(e){sc_willysFace(e,"chrome")
sc_mirror(e,"bullet")},rear:function(e){},chassis:sc_gasChassis,exhaust:sc_gasExhaust}}
SC_STYLE.roadster={xr:-1.13,xf:1.14,roofF:-.04,cowl:.58,roofR:-.92,deck:-1.26,dG0:-.74,qG0:null,hx:1,rimR:"road",rimF:"road",fr:-1,rr0:.318}
SC_STYLE["super"]={xr:-1.32,xf:1.33,roofF:.3,cowl:1.02,roofR:-.45,deck:-1.5,dG0:-.4,qG0:null,hx:1.4,rimR:"road",rimF:"road",rimMat:"rimBlack",rr0:.345}
var SCB={b:{},n:0}
var SCB_FOR={street:{_:"coupe",fox:"fox",coupe:"coupe",gbody:"gbody",nova:"nova",hatch:"hatch",truck:"truck",roadster:"roadster",super:"super"},promod:{_:"modern",camaro69:"camaro69",c7:"c7",willys41:"willys"},prostock:{_:"prostock"},gasser:{_:"tri55",willys:"willys"},funny:{_:"funny"},rail:{_:"rail"}}
SCB_FOR.outlaw=SCB_FOR.street
function sc_bodyName(e,t){var a=SCB_FOR[e]
return GFX!=="lite"&&a&&(a[t]||a._)||""}function sc_body2(e,t){var a=sc_bodyName(e,t)
return a?sc_body(a):null}function sc_body(e){var t=SCB.b[e]
if(t)return t.parts?t:null
t=SCB.b[e]={parts:null}
engFile("models/car-"+e+".glb",function(e){var a={},r={}
e.forEach(function(e){var o=e.userData.name||e.name,s=sc_bodyGeo(e)
if(e.userData.rows){t.rows=e.userData.rows
t.meta=e.userData.meta||{}}if(o.indexOf("decal_")===0)r[o.slice(6)]=s
else if(o.indexOf("skin")===0)(t.skin=t.skin||[])[+o.slice(4)]=s
else a[o]=s})
t.decals=r
t.parts=a
SCB.n++},function(){})
return null}function sc_bodyGeo(e){var t=e.geometry.attributes,a=t.position.count,r=e.scale.x/32767,o=new Float32Array(a*3),s=new Float32Array(a*3),n=new Float32Array(a),i,l=new THREE.BufferGeometry
for(i=0;i<a;i++){o[i*3]=t.position.getX(i)*r
o[i*3+1]=t.position.getY(i)*r
o[i*3+2]=t.position.getZ(i)*r
s[i*3]=t.normal.getX(i)/127
s[i*3+1]=t.normal.getY(i)/127
s[i*3+2]=t.normal.getZ(i)/127
n[i]=t._shade?t._shade.getX(i)/255:0}l.setAttribute("position",new THREE.BufferAttribute(o,3))
l.setAttribute("normal",new THREE.BufferAttribute(s,3))
l.setAttribute("occ",new THREE.BufferAttribute(n,1))
if(t.uv){var c=new Float32Array(a*2)
for(i=0;i<a;i++){c[i*2]=t.uv.getX(i)/65535
c[i*2+1]=t.uv.getY(i)/65535}l.setAttribute("uv",new THREE.BufferAttribute(c,2))}l.setIndex(e.geometry.index)
return l}function sc_skinMap(e){var t=e.attributes.position.array,a=e.attributes.normal.array,r=35,o=21,s=.04,n=t[0],i=t[1]
return function(e,l,c){var f=(e-n)/s,u=(l-i)/s,d=Math.floor(f),p=Math.floor(u)
if(d<0||p<0||d>=r-1||p>=o-1)return false
f-=d
u-=p
var h=(p*r+d)*3,m=h+3,v=h+r*3,T=v+3
if(!t[h+2]||!t[m+2]||!t[v+2]||!t[T+2])return false
c[0]=lerp(lerp(t[h+2],t[m+2],f),lerp(t[v+2],t[T+2],f),u)
for(var x=0;x<3;x++)c[x+1]=lerp(lerp(a[h+x],a[m+x],f),lerp(a[v+x],a[T+x],f),u)
return true}}function sc_bodyFit(e,t){var a={},r,o=t.lift||0,s=t.rake||0,n=(e.meta.arch||[]).map(function(e,a){var r=!a,o=r?t.rr:t.fr,s=r?t.xr:t.xf
if(t.cut)return{x:e[0],y:e[1],R:e[2],dx:0,dy:0,dR:t.cut}
if(t.hang&&!r)return{x:e[0],y:e[1],R:e[2],dx:s-e[0],dy:0,dR:0}
return{x:e[0],y:e[1],R:e[2],dx:s-e[0],dy:o-e[1]-t.lift-(s-t.xr)*t.rake,dR:o+(e[2]-e[1])-e[2]}})
var i=e.maps||(e.maps=(e.skin||[]).map(sc_skinMap)),l=[0,0,0,0],c=[0,0,0,0]
function f(e){var a=e.attributes.position,r=e.attributes.normal,f=a.array.slice(),u=null,d,p
for(d=0;d<f.length;d+=3){var h=f[d],m=f[d+1],v=f[d+2]
for(p=0;p<n.length;p++){var T=n[p],x=h-T.x,E=m-T.y,b=Math.sqrt(x*x+E*E)
if(b>T.R+.24||v<.42)continue
var _=1-clamp((b-T.R)/.24,0,1)
_=_*_*(3-2*_)
h+=(T.dx+x/b*T.dR)*_
m+=(T.dy+E/b*T.dR)*_*clamp((m-T.y+.12)/.2,0,1)
if(i[p]&&i[p](f[d],f[d+1],l)&&i[p](h,m,c)&&Math.abs(v-l[0])<.05){var g=clamp((Math.min(l[3],c[3])-.35)/.35,0,1)
if(!g)continue
v+=(c[0]-l[0])*g
u=u||r.array.slice()
var R=u[d]+(c[1]-l[1])*g,w=u[d+1]+(c[2]-l[2])*g,S=u[d+2]+(c[3]-l[3])*g,M=1/Math.sqrt(R*R+w*w+S*S)
u[d]=R*M
u[d+1]=w*M
u[d+2]=S*M}}f[d]=h
f[d+1]=s?m+o+(h-t.xr)*s:m+o
f[d+2]=v}var y=new THREE.BufferGeometry
y.setAttribute("position",new THREE.BufferAttribute(f,3))
y.setAttribute("normal",u?new THREE.BufferAttribute(u,3):r)
if(e.attributes.occ)y.setAttribute("occ",e.attributes.occ)
if(e.attributes.uv)y.setAttribute("uv",e.attributes.uv)
y.setIndex(e.index)
return y}for(r in e.parts)a[r]=f(e.parts[r])
a.decals={}
for(r in e.decals)a.decals[r]=f(e.decals[r])
return a}var SC_ROAD={roadster:{st:"roadster",rim:"road",mat:"rimA",rimR:.185},hatch:{st:"hatch",rim:"road",mat:"rimG",rimR:.195},coupe:{st:"coupe",rim:"road",mat:"rimG",rimR:.21},muscle:{st:"nova",rim:"star",mat:"rimA",rimR:.195},rally:{st:"hatch",rim:"rally",mat:"rimW",rimR:.185,flaps:true},pickup:{st:"truck",rim:"truck",mat:"chrome",rimR:.215},super:{st:"super",rim:"road",mat:"rimBlack",rimR:.23},oval:{st:"gbody",rim:"steel",mat:"rimBlack",rimR:.19,slick:true}}
function sc_roadCar(e,t,a){var r=SC_ROAD[e]||SC_ROAD.coupe
if(!sc_body2("street",r.st))return null
var o=stripCar("street",t,a,{asp:"na",style:r.st,road:e in SC_ROAD?e:"coupe"})
return o}var _scMir=(new THREE.Matrix4).makeScale(1,1,-1)
function sc_bodyAdd(e,t,a,r,o){var s,n=new THREE.Matrix4
for(s in t){if(s==="decals")continue
var i=s==="tail"?a:s==="head"?r:e[s]||(e[s]=[])
i.push({g:t[s],m:n},{g:t[s],m:_scMir,mir:true})}if(t.decals.door){var l=t.decals.door,c=sc_merge([{g:l,m:_scMir,mir:true}]),f=c.attributes.uv
for(var u=0;u<f.count;u++)f.setX(u,1-f.getX(u))
sc_decal(o,l)
sc_decal(o,c)}function d(e){var t=e.clone(),a=e.attributes.uv,r=a.count,o=new Float32Array(r*2),s=new Float32Array(r*2),i
for(i=0;i<r;i++){o[i*2]=.5-.5*a.getY(i)
o[i*2+1]=1-a.getX(i)
s[i*2]=.5+.5*a.getY(i)
s[i*2+1]=1-a.getX(i)}t.setAttribute("uv",new THREE.BufferAttribute(o,2))
var l=e.clone()
l.setAttribute("uv",new THREE.BufferAttribute(s,2))
return sc_merge([{g:t,m:n},{g:l,m:_scMir,mir:true}])}if(t.decals.banner)sc_decal(o,d(t.decals.banner),"banner")
if(t.decals.hood)o.hood=d(t.decals.hood)}var SCW={g:null,meta:null,asked:false}
function sc_rimsReady(){if(GFX==="lite")return false
if(!SCW.asked){SCW.asked=true
engFile("models/car-wheels.glb",function(e){var t={},a={}
e.forEach(function(e){t[e.userData.name||e.name]=sc_bodyGeo(e)
if(e.userData.meta)a=e.userData.meta})
SCW.meta=a
SCW.g=t
SCB.n++},function(){})}return!!SCW.g}function sc_turn(e,t){return new THREE.LatheGeometry(e.map(function(e){return new THREE.Vector2(e[0],e[1])}),t)}function sc_rim2(e,t,a,r){var o=SCW.g[a]?a:"road",s=SCW.meta[o],n="r2"+[e,t].map(r3).join("_")+o+(r?"b":"")
if(SC.geo[n])return SC.geo[n]
var i=t/2,l=a==="weld"||a==="bead"||a==="star"?clamp((i-.12)*.6,0,.07):0,c=i*.93-l,f=[],u,d=new THREE.Matrix4
for(u=0;u<s.n;u++)f.push({g:SCW.g[o],m:sc_M(0,c,0,0,u*TAU/s.n,0,e,e,e)})
f.push({g:sc_turn([[e*.93,c-e*.26],[e*.945,c-e*.12],[e*.945,i*.93-.012],[e*.965,i*.93-.001],[e*1,i*.93+.003],[e*1.04,i*.93+.001],[e*1.058,i*.93-.008],[e*1.05,i*.93-.02]],48),m:d})
if(s.r>0&&r)for(u=0;u<5;u++){var p=(u+.5)*TAU/5
f.push({g:sc_nut(),m:sc_M(Math.cos(p)*s.r*e,c+s.y*e+.008,Math.sin(p)*s.r*e)})}if(a==="bead"){f.push({g:sc_turn([[e*.92,i*.94],[e*.93,i+.012],[e*1.08,i+.012],[e*1.1,i+.004],[e*1.1,i*.92]],48),m:d})
for(u=0;u<16;u++){var h=u*TAU/16
f.push({g:sc_nut(),m:sc_M(Math.cos(h)*e*1.01,i+.014,Math.sin(h)*e*1.01,0,0,0,.8,.5,.8)})}}var m=[{g:sc_turn([[e*.955,-i*.88],[e*.9,-i*.55],[e*.9,c-e*.3],[e*.94,c-e*.1]],40),m:d}],v=new THREE.CircleGeometry(e*.93,24)
v.rotateX(-PI/2)
v.translate(0,-i*.3,0)
m.push({g:v,m:d})
var T=Math.min(i*.28,c-e*.5)
if(r){m.push({g:sc_turn([[e*.3,T+.03],[e*.42,T+.03],[e*.43,T],[e*.8,T],[e*.8,T-.026]],40),m:d})}else{var x=new THREE.CylinderGeometry(e*.26,e*.26,i*.9,12,1,true)
x.translate(0,c-i*.5,0)
m.push({g:x,m:d})}return SC.geo[n]={rim:mergeGeos(f),inner:mergeGeos(m)}}function sc_nut(){return SC.geo.nut2||(SC.geo.nut2=new THREE.CylinderGeometry(.0085,.0095,.022,6))}function sc_tyre2(e,t,a,r){var o="t2"+[e,t,a].map(r3).join("_")+(r?"t":"")
if(SC.geo[o])return SC.geo[o]
var s=t/2,n=e-a,i=Math.min(.05,n*.34,s*.5),l=[[a*1.03,.86*s],[a+n*.1,.93*s],[a+n*.24,.985*s],[a+n*.42,1*s],[a+n*.62,.985*s]],c,f=5,u
for(c=0;c<=f;c++){var d=c/f*PI/2*.94
l.push([e-.004-i+i*Math.sin(d),s*.965-i+i*Math.cos(d)])}if(r){var p=Math.min(.006,t*.025),h=.007;[.5,0].forEach(function(t){var a=s*t,r=e-.002*t
l.push([r,a+p+.001],[r-h,a+p])
if(t)l.push([r-h,a-p],[r,a-p-.001])})}else l.push([e,s*.3])
u=l.concat(l.slice().reverse().map(function(e){return[e[0],-e[1]]}))
return SC.geo[o]=sc_turn(u.reverse(),56)}var SCW_MAT={alu:"rimA",rimBlack:"rimK",chrome:"rimC"}
var SCG={g:null,asked:false}
function sc_gearReady(){if(GFX==="lite")return false
if(!SCG.asked){SCG.asked=true
engFile("models/car-gear.glb",function(e){var t={}
e.forEach(function(e){t[e.userData.name||e.name]=sc_boxUv(sc_bodyGeo(e))})
SCG.g=t
SCB.n++},function(){})}return!!SCG.g}function sc_gear(e){return sc_gearReady()&&SCG.g[e]||null}function sc_boxUv(e){var t=e.attributes.position,a=e.attributes.normal,r=new Float32Array(t.count*2),o
for(o=0;o<t.count;o++){var s=Math.abs(a.getX(o)),n=Math.abs(a.getY(o)),i=Math.abs(a.getZ(o))
r[o*2]=s>n&&s>i?t.getZ(o):t.getX(o)
r[o*2+1]=n>=s&&n>i?t.getZ(o):t.getY(o)}e.setAttribute("uv",new THREE.BufferAttribute(r,2))
return e}function sc_gearAdd(e,t){for(var a=2;a<arguments.length;a+=2)e.add(arguments[a+1],sc_gear(arguments[a]),t)}function sc_blowerKit(e,t,a,r,o,s){sc_gearAdd(e,sc_M(t,a,0,0,0,0,r,r,r),"blower","alu")
var n=a+.35*r,i=Math.max(r,.86)
sc_gearAdd(e,sc_M(t+.03,n,0,0,0,0,i,i,i),o,s,o+"b","alu")
return new THREE.Vector3(t+.12,n+.4*i,0)}function sc_packKit(e,t,a,r,o){sc_gearAdd(e,sc_M(t,a,r,0,0,0,o||1,o||1,o||1),"bag","bag","strap","paint","tray","satin")}function sc_plate(e,t,a){var r=new THREE.Shape,o=e.length,s
function n(e,a){var r=a[0]-e[0],o=a[1]-e[1],s=Math.sqrt(r*r+o*o),n=Math.min(t,s*.45)/s
return[e[0]+r*n,e[1]+o*n]}for(s=0;s<o;s++){var i=e[(s+o-1)%o],l=e[s],c=e[(s+1)%o],f=n(l,i),u=n(l,c)
r[s?"lineTo":"moveTo"](f[0],f[1])
r.quadraticCurveTo(l[0],l[1],u[0],u[1])}r.closePath()
var d=a*.3,p=new THREE.ExtrudeGeometry(r,{depth:a-2*d,bevelEnabled:true,bevelThickness:d,bevelSize:d,bevelSegments:1,curveSegments:4})
p.translate(0,0,-(a-2*d)/2)
return p}function sc_skinX(e,t,a,r){var o=null
a=Math.abs(a);["paint","black","grille","chrome","tail","satin"].forEach(function(s){var n=e[s]
if(!n)return
var i=n.attributes.position.array,l=n.index.array,c
for(c=0;c<l.length;c+=3){var f=l[c]*3,u=l[c+1]*3,d=l[c+2]*3,p=(i[u+1]-i[f+1])*(i[d+2]-i[f+2])-(i[d+1]-i[f+1])*(i[u+2]-i[f+2])
if(Math.abs(p)<1e-9)continue
var h=((t-i[f+1])*(i[d+2]-i[f+2])-(i[d+1]-i[f+1])*(a-i[f+2]))/p,m=((i[u+1]-i[f+1])*(a-i[f+2])-(t-i[f+1])*(i[u+2]-i[f+2]))/p
if(h<0||m<0||h+m>1)continue
var v=i[f]+h*(i[u]-i[f])+m*(i[d]-i[f])
if(o===null||(v-o)*r>0)o=v}})
return o}var SC_LIV={sweep:"float lv = 0.335 + 0.02*sin(p.x*2.2+0.5) + 0.46*smoothstep(-0.62,-2.1,p.x) - p.y;",spear:"float lv = mix(0.25, 0.63, smoothstep(2.9,-0.5,p.x)) - p.y;",stripes:"float lv = min(0.085 - abs(abs(p.z)-0.135), (p.y-0.24)*0.5);",scallops:"float q = p.y*0.8 + (0.95-abs(p.z))*0.62, w = abs(fract(q/0.20)-0.5)*2.0, lv = (p.x - (uLvX - 0.95*(1.0-w)*(1.0-w) + 0.4*w))*0.16;"}
var SC_LIV_FOR={promod:"sweep",prostock:"sweep",rail:"spear",funny:"scallops",gasser:"scallops",outlaw:"stripes"},SC_LIV_X={funny:2.35,gasser:1.75}
function sc_livery(e,t){var a=GFX!=="lite"&&SC_LIV_FOR[t]
if(!a)return sc_paint(e)
var r=(e>>>0)+t
if(SC.paint[r])return SC.paint[r]
var o=sc_paintNew(e),s=o.color,n=.2126*s.r+.7152*s.g+.0722*s.b,i=o.onBeforeCompile,l=o.customProgramCacheKey&&o.customProgramCacheKey()
var c=n>.45?new THREE.Color(.1,.11,.13):n<.02?new THREE.Color(.3,.31,.33):s.clone().multiplyScalar(.16),f=n>.45?new THREE.Color(.55,.03,.02):new THREE.Color(.75,.7,.58)
o.onBeforeCompile=function(e,r){i.call(o,e,r)
e.uniforms.uLv2={value:c}
e.uniforms.uLv3={value:f}
e.uniforms.uLvX={value:SC_LIV_X[t]||0}
e.vertexShader="varying vec3 vLv;\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvLv = position;")
e.fragmentShader="varying vec3 vLv; uniform vec3 uLv2, uLv3; uniform float uLvX;\n"+e.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n{ vec3 p = vLv; "+SC_LIV[a]+" float aa = max(fwidth(lv), 1e-4); diffuseColor.rgb = mix(diffuseColor.rgb, uLv2, smoothstep(-aa, aa, lv));\n"+"  diffuseColor.rgb = mix(diffuseColor.rgb, uLv3, smoothstep(-aa, aa, 0.007-abs(lv+0.020))); }")}
o.customProgramCacheKey=function(){return"scLv"+a+(l||"")}
return SC.paint[r]=o}var WK_KEY={chrome:"bright",lens:"cover",head:"lens"}
var WK_NOSHADOW={glass:1,decal:1,pane:1,cover:1,seal:1,seam:1,grille:1,visor:1,cabin:1}
function wk_body(e){if(GFX==="lite")return null
var t=sc_body(e),a=sc_gearReady(),r=sc_rimsReady()
return t&&a&&r?t:null}function wk_mats(e){var t=sc_mats()
e.bright=PULL.mats.bright||(PULL.mats.bright=new THREE.MeshStandardMaterial({color:sc(14672871),roughness:.18,metalness:.82,envMapIntensity:1}))
e.cover=t.lens
e.chrome=PULL.mats.pipe||(PULL.mats.pipe=bogtChrome())
e.visor=t.visor
e.cabin=t.cabin;["pane","seal","grille","seam","amber"].forEach(function(a){if(!e[a])e[a]=t[a]})}function wk_dress(e,t,a,r,o){var s=o?sc_bodyFit(t,{cut:o}):Object.assign({decals:t.decals},t.parts),n=sc_M(a,r,0),i=n.clone().multiply(_scMir),l
function c(t,a){e[t]=e[t]||[]
e[t].push({g:a,m:n},{g:a,m:i,mir:true})}for(l in s)if(l!=="decals")c(WK_KEY[l]||l,s[l])
e.add("decal",s.decals.door,n)
var f=s.decals.door.clone(),u=f.attributes.uv
for(l=0;l<u.count;l++)u.setX(l,1-u.getX(l))
e.decal.push({g:f,m:i,mir:true})}function wk_liner(e,t,a,r,o){var s=e.children.filter(function(e){return e.material===t})[0],n=s.geometry.attributes.position.array,i=s.geometry.index.array,l=[],c,f=new THREE.BufferGeometry,u
function d(e){return n[e*3]>a&&n[e*3]<r&&n[e*3+1]>o}for(c=0;c<i.length;c+=3)if(d(i[c])&&d(i[c+1])&&d(i[c+2]))l.push(i[c],i[c+1],i[c+2]);["position","normal","uv","zone"].forEach(function(e){if(s.geometry.attributes[e])f.setAttribute(e,s.geometry.attributes[e])})
f.setIndex(l)
u=new THREE.Mesh(f,sc_mats().liner)
u.receiveShadow=true
e.add(u)}function wk_hood(e,t,a,r,o,s){function n(t){var r=e.rows,o=1
t-=a
while(o<r.length-1&&r[o][0]<t)o++
return lerp(r[o-1][3],r[o][3],(t-r[o-1][0])/(r[o][0]-r[o-1][0]))}var i=o*.375,l=Math.atan2(n(t+i/2)-n(t-i/2),i)
return{role:"hood",w:o,h:i,p:[t,(n(t+i/2)+n(t-i/2))/2+r+(s||.012),0],u:[0,0,-1],v:[-Math.cos(l),-Math.sin(l),0]}}function wk_tube(e,t,a,r,o,s){var n=new THREE.CatmullRomCurve3(a.map(function(e){return new THREE.Vector3(e[0],e[1],e[2])}),false,"catmullrom",.35)
e.add(t,new THREE.TubeGeometry(n,o||a.length*4,r,s||10,false))}function wk_turbo(e,t,a,r,o){e.add("cast",sc_turn([[0,-.06],[o*1.5,-.055],[o*1.85,0],[o*1.5,.055],[o*.8,.07]],22),sc_M(t,a,r,0,0,-PI/2))
e.add("alu",sc_turn([[o*.8,.05],[o*.85,.16],[o*1.05,.2],[o*1.1,.2],[o*1.02,.17],[o*.92,.05]],22),sc_M(t,a,r,0,0,-PI/2))
e.add("alu",sc_gear("wheel"),sc_M(t+.19,a,r,0,0,0,o,o,o))
e.add("cast",sc_turn([[0,.05],[o*1.3,.045],[o*1.55,0],[o*1.2,-.05]].reverse(),20),sc_M(t-.12,a-.02,r,0,0,-PI/2))}function wk_stack(e,t,a,r,o,s,n){e.add(t,sc_turn([[n*.86,o-.3],[n*.88,o-.01],[n*.96,o+.004],[n*1.09,o],[n*1.1,o-.012],[n,o-.03],[n,r]].reverse(),20),sc_M(a,0,s))
e.add("well",new THREE.CircleGeometry(n*.88,12).rotateX(-PI/2),sc_M(a,o-.28,s))}function wk_driver(e,t,a,r){sc_gearAdd(e,sc_M(t,a,r),"helm","helmet","visor","visor","hans","black","chest","suit")}function wk_cabin(e,t,a,r,o,s,n,i){var l=e.bin
e.box("cabin",(t+s)/2-.1,n,0,s-t+.75,.03,o*2)
e.rbox("cabin",s,a-.42,0,.26,.24,o*2-.06,.06);(i?[0]:[r,-r]).forEach(function(r){var s=i?o*2-.12:.5
e.rbox("cabin",t+.02,a-.7,r,.52,.16,s,.05)
e.rbox("cabin",t-.25,a-.36,r,.13,.72,s,.05,0,0,.14)})
l.add("black",new THREE.TorusGeometry(.17,.014,6,22),sc_M(t+.4,a-.37,r,0,PI/2,.45))
e.rod("black",[t+.4,a-.37,r],[s,a-.5,r],.02)}function wk_flare(e,t,a,r,o,s,n,i){var l=[[r+.085,o],[r+.08,lerp(o,s,.45)],[r+.055,lerp(o,s,.85)],[r+.02,s],[r-.012,s-.006],[r-.014,s-.03],[r+.004,o]],c=30,f=l.length;[1,-1].forEach(function(r){var o=[],s=[],u,d,p=new THREE.BufferGeometry
for(u=0;u<=c;u++)for(d=0;d<f;d++){var h=Math.asin(clamp((n-a)/l[d][0],-1,1)),m=lerp(h,PI-h,u/c)
o.push(t+Math.cos(m)*l[d][0],a+Math.sin(m)*l[d][0],r*l[d][1])}for(u=0;u<c;u++)for(d=0;d<f-1;d++){var v=u*f+d,T=v+f
if(r>0)s.push(v,v+1,T,v+1,T+1,T)
else s.push(v,T,v+1,v+1,T,T+1)}p.setAttribute("position",new THREE.Float32BufferAttribute(o,3))
p.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(o.length/3*2),2))
p.setIndex(s)
p.computeVertexNormals()
e.add(i||"black",p)})}function wk_wall(e,t,a){var r=t-a,o=a*PI/2
return function(s){if(s<=r)return[e,s,1,0]
if(s<r+o){var n=(s-r)/a
return[e-a+a*Math.cos(n),r+a*Math.sin(n),Math.cos(n),Math.sin(n)]}return[e-a-(s-r-o),t,0,1]}}function wk_lug(e,t,a,r){var o=t.map(function(t){var r=e(Math.abs(t[0])),o=t[0]<0?-a:a,s=Math.cos(t[1]),n=Math.sin(t[1])
return{p:new THREE.Vector3(s*r[0],o*r[1],n*r[0]),n:new THREE.Vector3(s*r[2],o*r[3],n*r[2]).normalize(),w:t[2],h:t[3]}}),s,n=o.length
o.forEach(function(e,t){var a=o[Math.min(n-1,t+1)].p.clone().sub(o[Math.max(0,t-1)].p).normalize(),r=(new THREE.Vector3).crossVectors(e.n,a).normalize()
e.b=r
function s(t,a){return e.p.clone().addScaledVector(r,t).addScaledVector(e.n,a)}e.c=[s(-e.w-.01,-.012),s(-e.w+.003,e.h),s(e.w-.003,e.h),s(e.w+.01,-.012)]})
function i(e,t,a,o,s,n){[[e,s],[t,s],[a,n],[e,s],[a,n],[o,n]].forEach(function(e){r.p.push(e[0].x,e[0].y,e[0].z)
r.n.push(e[1].x,e[1].y,e[1].z)})}function l(e,t,a){return t.clone().sub(e).cross(a.clone().sub(e)).normalize()}for(s=0;s<n-1;s++){var c=o[s],f=o[s+1],u
for(u=0;u<3;u++){var d=u===1,p=c.c[u],h=c.c[u+1],m=f.c[u+1],v=f.c[u],T=l(p,h,m),x=T.dot(u===0?c.b.clone().negate():u===2?c.b:c.n)<0
if(x)T.negate()
if(x)i(h,p,v,m,d?c.n:T,d?f.n:T)
else i(p,h,m,v,d?c.n:T,d?f.n:T)}}[o[0],o[n-1]].forEach(function(e,t){var a=(t?e.p.clone().sub(o[n-2].p):e.p.clone().sub(o[1].p)).normalize(),r=l(e.c[0],e.c[1],e.c[2]),s=r.dot(a)<0
if(s)r.negate()
if(s)i(e.c[3],e.c[2],e.c[1],e.c[0],r,r)
else i(e.c[0],e.c[1],e.c[2],e.c[3],r,r)})}function wk_tread(e,t,a,r,o,s){var n=wk_wall(t,r,o),i=a-t,l={p:[],n:[]},c=r-o,f=o*PI/2,u,d,p,h,m=function(e,t,r){wk_lug(n,e.map(function(e){return[e[0],t-s*e[1]/a,e[2],e[3]]}),r,l)}
if(e==="ag"){p=22
h=TAU/p
for(u=0;u<p;u++)for(d=-1;d<=1;d+=2)m([[-.035,-.03,.03,i],[c*.35,c*.33,.03,i],[c*.72,c*.62,.034,i],[c,c*.8,.04,i],[c+f*.6,c*.86,.044,i*.9],[c+f*1.1,c*.88,.046,i*.35]],(u+(d>0?0:.5))*h,d)}else if(e==="cut"){p=26
h=TAU/p
for(u=0;u<p;u++)for(d=-1;d<=1;d+=2)m([[.012,0,.027,i],[c*.55,c*.22,.03,i],[c,c*.36,.036,i],[c+f*.7,c*.38,.038,i*.9],[c+f+.05,c*.38,.038,i*.25]],(u+(d>0?0:.5))*h,d)}else if(e==="swamp"){p=16
h=TAU/p
var v=a/.56
for(u=0;u<p;u++)for(d=-1;d<=1;d+=2){var T=(u+(d>0?0:.5))*h,x=u&1
m([[x?-.02:c*.34,0,.04*v,i],[c*.6,.03,.046*v,i],[c,.05,.052*v,i],[c+f*.6,.055,.052*v,i],[c+f+.02,.055,.05*v,i*.8],[c+f+(x?.1:.06),.055,.044*v,i*.35]],T,d)}}else{p=30
h=TAU/p
for(u=0;u<p;u++)for(d=-1;d<=1;d+=2){var E=(u+(d>0?0:.5))*h
m([[c*.62,0,.027,i],[c,.006,.03,i],[c+f*.65,.006,.03,i*.95],[c+f+(u&1?.055:.02),.006,.027,i*.3]],E,d)
m([[c*.06,-.018,.017,i],[c*.3,.012,.021,i],[c*.5,-.004,.017,i]],E+h*.5,d)}}var b=new THREE.BufferGeometry,_=l.p.length/3,g=new Float32Array(_*2)
for(u=0;u<_;u++){g[u*2]=.5
g[u*2+1]=.95}b.setAttribute("position",new THREE.Float32BufferAttribute(l.p,3))
b.setAttribute("normal",new THREE.Float32BufferAttribute(l.n,3))
b.setAttribute("uv",new THREE.BufferAttribute(g,2))
return b}function wk_tyre(e,t,a,r,o){var s="wt"+[e,t,a].map(r3).join("_")+r+(r==="rib"?0:o)
if(PULL.geo[s])return PULL.geo[s]
var n=t/2,i=e-(r==="ag"?e*.068:r==="cut"?.034:0),l=Math.min(r==="ag"?.1:.06,(i-a)*.32),c=[[a*1.02,n*.8],[a+.02,n*.88],[lerp(a,i,.28),n*.97],[lerp(a,i,.5),n]],f
for(f=0;f<=5;f++){var u=f/5*PI/2
c.push([i-l+l*Math.sin(u),n-l+l*Math.cos(u)])}if(r==="rib")[.62,0].forEach(function(e){var t=(n-l)*e,a=.016
c.push([i,t+a+.012],[i-.022,t+a])
if(e)c.push([i-.022,t-a],[i,t-a-.012])})
var d=c.concat(c.slice().reverse().map(function(e){return[e[0],-e[1]]})),p=[{g:sc_turn(d.reverse(),r==="ag"?64:52),m:new THREE.Matrix4}]
if(r!=="rib")p.push({g:wk_tread(r,i,e,n,l,o),m:new THREE.Matrix4})
return PULL.geo[s]=mergeGeos(p)}function wk_wheel(e,t,a,r,o,s,n){var i=new THREE.Group,l=new THREE.Group,c=new THREE.Group,f=sc_rim2(a,t,n,n!=="bead"),u=sc_mats()
l.rotation.x=PI/2
c.rotation.x=o<0?PI:0;[[wk_tyre(e,t,a,r,o),PULL.mats.tyre,true],[f.rim,s,true],[f.inner,u.barrel,false]].forEach(function(e){var t=new THREE.Mesh(e[0],e[1])
t.castShadow=e[2]
t.receiveShadow=true
c.add(t)})
l.add(c)
i.add(l)
i.userData={spin:l,r:e,w:t}
return i}function wk_weight(e,t,a,r,o,s,n,i){var l=PULL.geo.wkWeight
if(!l){var c=new THREE.Shape,f=new THREE.Path
c.moveTo(-.5,-.42)
c.quadraticCurveTo(-.5,-.5,-.42,-.5)
c.lineTo(.36,-.5)
c.quadraticCurveTo(.5,-.5,.5,-.34)
c.lineTo(.5,.3)
c.quadraticCurveTo(.5,.5,.32,.5)
c.lineTo(-.42,.5)
c.quadraticCurveTo(-.5,.5,-.5,.42)
c.closePath()
f.moveTo(.06,.3)
f.lineTo(.36,.3)
f.lineTo(.36,.16)
f.lineTo(.06,.16)
f.closePath()
c.holes.push(f)
l=PULL.geo.wkWeight=new THREE.ExtrudeGeometry(c,{depth:.7,bevelEnabled:true,bevelThickness:.15,bevelSize:.03,bevelSegments:1,curveSegments:4})
l.translate(0,0,-.35)}e.add(t,l,sc_M(a,r,o,0,s?PI/2:0,0,i,n,.078))}function wk_pullTruck(e,t){var a=e.bin,r=e.U,o=.55,s=3.8,n=.4,i,l
wk_dress(a,t,1.95,n,.05);[0,s].forEach(function(e){wk_flare(a,e,.4+n,.525,.9,1.135,.5+n+.02)})
wk_cabin(e,2.02,2.08,-.42,.82,2.72,1.02,false)
wk_driver(a,2.02,2.08,-.42)
e.rbox("black",2.2,n+1.975,0,.1,.075,1.34,.02)
for(l=-1;l<=1;l+=2)e.box("black",2.18,n+1.93,l*.52,.05,.06,.03)
for(i=0;i<8;i++)e.rbox("lens",2.252,n+1.975,-.56+i*.16,.012,.05,.135,.004)
for(i=0;i<5;i++)e.rbox("amber",2.4,n+1.895,-.5+i*.25,.07,.03,.05,.01,0,0,-.25)
for(l=-1;l<=1;l+=2)e.rbox("black",4.98,.8,l*.34,.62,.11,.07,.01)
e.rbox("black",5.1,.93,0,.1,.14,1.36,.02)
for(i=0;i<13;i++)wk_weight(a,i%4===2?"orange":"black",5.27,.84,-.6+i*.1,false,.46,.4)
for(l=-1;l<=1;l+=2){e.rbox("black",1.75,.92,l*.5,6.1,.19,.08,.012);[0,s].forEach(function(t){for(i=0;i<3;i++)e.rbox("satin",t,.79-i*.022,l*.5,1.36-i*.36,.018,.08,.004)
e.rbox("cast",t,.68,l*.5,.17,.13,.11,.01)
e.rod("orange",[t+.2,o+.02,l*.62],[t+.1,1,l*.6],.034)
e.rod("chrome",[t+.22,o-.06,l*.62],[t+.17,o+.16,l*.615],.016)
if(t)e.rod("satin",[t-.1,o-.08,l*.42],[t-1.25,.84,l*.42],.032)
else e.rod("satin",[t+.12,o+.02,l*.42],[t+1.3,.84,l*.42],.036)})}[[0,.12],[s,-.15]].forEach(function(e){a.add("cast",sc_turn([[.062,-.74],[.075,-.34],[.1,-.24],[.18,-.13],[.195,0],[.18,.13],[.1,.24],[.075,.34],[.062,.74]],20),sc_M(e[0],o,0,PI/2,0,0))
a.add("cast",sc_turn([[0,.14],[.1,.13],[.15,.08],[.17,0]].reverse(),18),sc_M(e[0]+(e[0]?.1:-.1),o,0,0,0,e[0]?-PI/2:PI/2))})
e.rod("satin",[.2,o+.03,.1],[2.05,.8,.08],.048)
e.rod("satin",[s-.2,o+.03,-.1],[2.5,.78,-.05],.036)
e.rbox("cast",2.28,.82,.03,.55,.3,.36,.05)
e.rod("satin",[s+.2,o+.02,-.62],[s+.2,o+.02,.62],.022)
for(l=-1;l<=1;l+=2){wk_tube(a,"black",[[.86,.94,l*.86],[.96,.86,l*1.05],[1.1,.85,l*1.07],[2.95,.85,l*1.07],[3.08,.86,l*1.05],[3.16,.94,l*.86]],.034,26)}for(l=-1;l<=1;l+=2){wk_stack(a,"chrome",.6,n+.78,3.2,l*.66,.068)
e.cyl("satin",.6,n+.82,l*.66,.09,.05)
e.rod("black",[.7,n+.74,l*.76],[.7,n+1.86,l*.7],.03)
e.rod("black",[.6,n+1.62,l*.66],[.7,n+1.62,l*.71],.018)
e.cyl("satin",.6,n+1.62,l*.66,.076,.035)
r.tips.push(new THREE.Vector3(.6,3.26,l*.66))
r.dirs.push(new THREE.Vector3(-.15,1,0).normalize())}e.rod("black",[.7,n+1.86,-.7],[.7,n+1.86,.7],.03)
e.rod("black",[.7,n+1.42,-.725],[.7,n+1.42,.725],.024)
for(i=0;i<5;i++)e.rod("black",[.7,n+1.42,-.4+i*.2],[.7,n+1.86,-.4+i*.2],.012)
e.rbox("alu",.1,n+.93,.36,.46,.32,.52,.03)
e.cyl("black",.1,n+1.1,.36,.055,.04)
e.rbox("black",.1,n+.93,.36,.05,.335,.535,.01)
for(i=0;i<6;i++)wk_weight(a,i%3===2?"orange":"black",.28-i*.092,n+1,-.34,true,.42,.4)
e.rbox("black",-1.28,.8,0,.09,.36,.4,.01)
e.rbox("black",-1.48,.66,0,.44,.1,.11,.01)
a.add("satin",new THREE.TorusGeometry(.055,.02,8,16),sc_M(-1.72,.66,0,PI/2,0,0))
for(l=-1;l<=1;l+=2)e.rod("black",[-1.32,.66,l*.05],[-.22,.86,l*.46],.032)
r.hitch=new THREE.Vector3(-1.75,.66,0)
r.front=5.5
r.mid=1.8
r.top=2.6
r.maxPitch=.085
r.bars=null
return{rr:o,rf:o,wr:.42,wf:.42,trR:.93,trF:.93,wb:s,rimR:.27,rimF:.27,kR:"cut",kF:"cut",st:"bead",mat:"rimA",cab:[.75,3.1,1.25],liv:[wk_hood(t,3.75,1.95,n,.62),{role:"side",i:0,w:1,h:.28,p:[-.02,n+1.05,1],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:1,h:.28,p:[-.02,n+1.05,-1],u:[-1,0,0],v:[0,1,0]}]}}function wk_tractor(e,t){var a=e.bin,r=e.U,o=.98,s=.52,n=2.85,i,l
wk_dress(a,t,0,0,0)
wk_cabin(e,-.14,2.42,0,.6,.6,1.56,false)
wk_driver(a,-.14,2.42,0)
e.rbox("cast",.02,1.02,0,.98,.74,.58,.06)
e.rbox("cast",.75,.98,0,.62,.58,.5,.08)
e.rbox("cast",1.95,.86,0,2,.4,.46,.05)
for(i=0;i<9;i++)e.rbox("cast",1.06+i*.22,.74,0,.03,.22,.5,.006)
for(i=0;i<4;i++)e.rbox("cast",-.36+i*.24,1.02,0,.035,.78,.62,.01)
a.add("cast",sc_turn([[.1,-.92],[.13,-.8],[.15,-.55],[.24,-.34],[.33,-.27],[.33,.27],[.24,.34],[.15,.55],[.13,.8],[.1,.92]],24),sc_M(0,o,0,PI/2,0,0))
for(l=-1;l<=1;l+=2)for(i=0;i<10;i++){var c=i*TAU/10
a.add("satin",sc_nut(),sc_M(Math.cos(c)*.295,o+Math.sin(c)*.295,l*.275,PI/2,0,0,1.7,.9,1.7))}e.rbox("cast",n+.05,.86,0,.62,.34,.4,.05)
e.rbox("cast",n,.62,0,.17,.15,1.16,.03)
e.cyl("cast",n,.72,0,.07,.34,0,0,PI/2)
for(l=-1;l<=1;l+=2){e.cyl("cast",n,s+.02,l*.6,.065,.34)
e.cyl("cast",n,s,l*.68,.075,.16,PI/2,0,0)
e.rbox("cast",n-.13,.5,l*.58,.26,.045,.07,.01)
e.rod("satin",[n-.1,.7,l*.1],[n-.1,.66,l*.32],.034)
e.rod("bright",[n-.1,.66,l*.3],[n-.17,.53,l*.56],.016)}e.rod("satin",[n-.24,.5,-.58],[n-.24,.5,.58],.022)
for(l=-1;l<=1;l+=2)e.rbox("black",3.98,.8,l*.27,1.25,.13,.06,.01)
e.rbox("black",3.42,.86,0,.1,.24,.72,.02)
e.rbox("black",4.04,.98,0,.07,.07,.94,.01)
e.rbox("black",4.6,.98,0,.07,.07,.94,.01)
for(i=0;i<9;i++){wk_weight(a,i%4===0?"paint":"black",3.86,.8,-.4+i*.1,false,.5,.42)
wk_weight(a,i%4===0?"paint":"black",4.44,.8,-.4+i*.1,false,.5,.42)}wk_stack(a,"chrome",1.35,1.8,3.8,0,.095)
a.add("satin",sc_turn([[.17,0],[.16,.03],[.115,.045],[.1,.1]],20),sc_M(1.35,1.9,0))
for(i=0;i<2;i++)e.cyl("satin",1.35,2.25+i*.9,0,.103,.03)
r.tips.push(new THREE.Vector3(1.35,3.84,0))
r.dirs.push(new THREE.Vector3(-.1,1,0).normalize())
var f=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.012,20).translate(.115,0,0),sc_mats().chrome)
f.position.set(1.235,3.82,0)
f.castShadow=true
r.flap=f
a.add("bright",sc_turn([[.058,0],[.058,.2],[.1,.235],[.115,.27],[.115,.36],[.1,.4],[0,.42]],20),sc_M(2.3,1.88,.16))
e.cyl("black",2.3,2.2,.16,.118,.03)
e.rbox("black",-.7,.52,0,.62,.075,.16,.01)
a.add("satin",new THREE.TorusGeometry(.055,.02,8,16),sc_M(-1.02,.52,0,PI/2,0,0))
e.rbox("black",-.5,.66,0,.12,.28,.3,.02)
for(l=-1;l<=1;l+=2){e.rbox("cast",-.52,1.3,l*.22,.34,.07,.05,.012,0,0,.35)
e.rod("satin",[-.66,1.24,l*.24],[-.78,.82,l*.34],.02)
e.rbox("cast",-.66,.78,l*.34,.66,.07,.035,.01,0,0,.1)
wk_tube(a,"black",[[-.4,.84,l*.46],[-.8,.68,l*.46],[-1.45,.32,l*.46],[-1.72,.17,l*.46]],.036,12)
e.rod("black",[-.4,.58,l*.46],[-1.45,.31,l*.46],.028)
e.rod("black",[-.92,.6,l*.46],[-.92,.45,l*.46],.02)
a.add("black",sc_turn([[.05,-.04],[.1,-.045],[.12,-.03],[.12,.03],[.1,.045],[.05,.04]],18),sc_M(-1.72,.17,l*.51,PI/2,0,0))}e.rod("black",[-1.2,.45,-.46],[-1.2,.45,.46],.024)
for(i=0;i<4;i++)e.rbox("lens",.925,2.985,(i<2?-1:1)*(i&1?.58:.36),.03,.075,.17,.01)
a.add("amber",sc_turn([[.066,0],[.064,.09],[.05,.125],[0,.135]],16),sc_M(-.52,3.125,.55))
e.cyl("black",-.52,3.115,.55,.08,.04)
for(l=-1;l<=1;l+=2){e.rbox("lens",-.765,2.985,l*.52,.03,.075,.17,.01)
wk_tube(a,"black",[[.74,2.62,l*.66],[.84,2.62,l*.92],[.84,2.5,l*1.02],[.84,2.24,l*1.02]],.013,12,6)
e.rbox("black",.85,2.36,l*1.02,.035,.3,.17,.014)
e.rbox("glass",.829,2.36,l*1.02,.006,.27,.145,.002)
e.rbox("amber",.52,2.035,l*1.5,.1,.06,.1,.015,0,0,-.46)
e.rbox("tail",-.62,1.985,l*1.5,.06,.09,.13,.015,0,0,.6)}wk_tube(a,"bright",[[.84,1.66,.76],[.88,1.72,.8],[.88,2.4,.8],[.82,2.46,.74]],.014,12,6)
for(i=0;i<3;i++)e.rbox("black",1.02,.66+i*.3,.66,.3,.025,.26,.006)
for(l=-1;l<=1;l+=2)e.rod("black",[1.02+l*.155,.64,.77],[1.02+l*.155,1.36,.72],.012)
a.add("black",new THREE.CylinderGeometry(.15,.15,.86,20),sc_M(1.72,.88,.44,0,0,PI/2))
e.cyl("bright",1.95,1.03,.44,.04,.035)
for(l=-1;l<=1;l+=2)e.cyl("satin",1.72+l*.28,.88,.44,.154,.035,0,0,PI/2)
r.hitch=new THREE.Vector3(-1.02,.52,0)
r.front=4.68
r.mid=1.4
r.top=3.9
r.maxPitch=.105
r.bars=new THREE.Vector3(-1.72,.05,0)
return{rr:o,rf:s,wr:.72,wf:.3,trR:1.18,trF:.86,wb:n,rimR:.5,rimF:.26,kR:"ag",kF:"rib",st:"steel",mat:"rimW",cab:[-.7,.9,1.4],liv:[wk_hood(t,2.66,0,0,.62)]}}function wk_bogTruck(e,t,a){var r=e.bin,o=e.U,s=a.r,n=a.wb,i,l,c=a.asp
function f(e,t,a,r,s,n){o.tips.push(new THREE.Vector3(e,t,a))
o.dirs.push(new THREE.Vector3(r,s,n).normalize())}function u(e,t,a,o,s){r.add("black",sc_turn([[0,-.075],[o*.6,-.07],[o*.95,-.02],[o*1.06,.008],[o*1,.014],[o*.94,.004]],18),sc_M(e,t,a,0,0,-PI/2*s))
r.add("lens",sc_turn([[o*.95,.002],[o*.5,.014],[0,.018]],18),sc_M(e,t,a,0,0,-PI/2*s))}function d(t,o,s){if(c==="B")sc_blowerKit(r,t,o-.11,s,"bug",a.cls==="super"?"paint":"bright")
else if(c==="T"||c==="C"){wk_turbo(r,t,o+.2,.14,.1*s/.8)
wk_tube(r,"alu",[[t,o+.03,.14],[t,o+.05,-.04],[t-.02,o+.1,-.18],[t-.1,o-.1,-.24]],.045,14)
e.rbox("black",t-.02,o+.005,0,.62,.02,.56,.008)}else if(a.cls==="super"&&!a.diesel){for(i=0;i<8;i++)r.add("alu",sc_turn([[.03,0],[.03,.12],[.04,.17],[.052,.185],[.054,.178],[.042,.15],[.036,.08]],14),sc_M(t-.24+(i>>1)*.16,o-.02,(i&1?1:-1)*.1,(i&1?1:-1)*.18,0,0))
e.rbox("black",t,o-.03,0,.64,.05,.36,.01)}else sc_gearAdd(r,sc_M(t,o-.01,0),"cowl","paint")}if(a.cls!=="super"){var p=a.cls==="modified",h=p?.46:.12,m=p?1:.62
wk_dress(r,t,0,h,p?.1:.001)
wk_cabin(e,1.56,h+1.5,-.4,.78,2.3,h+.6,true)
wk_driver(r,1.56,h+1.5,-.4)
for(l=-1;l<=1;l+=2){wk_tube(r,"black",[[.78,h+.74,l*.72],[.78,h+1.6,l*.7],[.78,h+1.84,l*.62],[.78,h+1.9,l*.48],[.78,h+1.9,0]],.032,20)
e.rod("black",[.78,h+1.72,l*.68],[-.2,h+.76,l*.74],.028)}for(i=0;i<4;i++)u(.83,h+2.01,-.45+i*.3,.082,1)
e.rod("black",[2.52,h+1.17,.9],[2.4,h+2.25,.93],.004)
e.rbox("black",3.9,h+.7,0,.2,.03,.8,.008)
e.cyl("satin",3.9,h+.775,0,.055,.3,PI/2,0,0)
for(l=-1;l<=1;l+=2){e.rbox("black",3.9,h+.775,l*.22,.13,.13,.14,.03);[3.9,-1.13].forEach(function(t){e.rbox("black",t,h+.55,l*.5,.12,.07,.03,.006)
r.add("orange",new THREE.TorusGeometry(.032,.012,6,12,4.2),sc_M(t+(t>0?.05:-.05),h+.51,l*.5,0,PI/2,0))})}for(l=-1;l<=1;l+=2)e.rbox("black",1.38,m+.02,l*.46,4.8,.15,.07,.01)
e.rbox("cast",2.05,m,0,.42,.26,.34,.06)
if(!p){[0,n].forEach(function(t){wk_flare(r,t,.42+h,.468,.91,1.045,.52+h+.03)
for(l=-1;l<=1;l+=2){for(i=0;i<3;i++)e.rbox("satin",t,s+.115-i*.018,l*.46,1.22-i*.32,.015,.07,.003)
e.rbox("cast",t,s+.03,l*.46,.15,.12,.1,.01)
e.rod("orange",[t+.15,s-.03,l*.57],[t+.08,.74,l*.55],.03)
e.rod("chrome",[t+.16,s-.08,l*.57],[t+.14,s+.06,l*.567],.014)}});[[0,1],[n,-1]].forEach(function(e){r.add("cast",sc_turn([[.045,-.7],[.055,-.26],[.12,-.13],[.135,0],[.12,.13],[.055,.26],[.045,.7]],16),sc_M(e[0],s,e[0]?-.16:.04,PI/2,0,0))})
e.rod("satin",[.12,s+.02,.04],[1.9,.62,.06],.038)
e.rod("satin",[n-.12,s+.02,-.16],[2.2,.6,-.12],.032)
e.rod("satin",[n+.16,s-.02,-.6],[n+.16,s-.02,.6],.018)
wk_tube(r,"black",[[2.72,h+.98,.99],[2.66,h+1.12,1.03],[2.5,h+1.22,1.03],[2.06,h+1.7,.9],[1.99,h+1.84,.88],[1.99,h+1.93,.88]],.042,28,12)
e.rbox("black",2.02,h+1.99,.88,.19,.12,.13,.04)
e.rbox("black",2.74,h+.96,.992,.2,.11,.05,.02)
wk_tube(r,"satin",[[2.1,.56,.34],[.75,.55,.34],[.35,.7,.4],[-.3,.7,.52],[-.6,.58,.6],[-1.16,.56,.62]],.03,30,8)
wk_tube(r,"bright",[[-1.1,.56,.62],[-1.26,.56,.625]],.038,2,12)
e.box("well",-1.262,.56,.625,.004,.05,.05)
f(-1.28,.56,.62,-1,.15,0)
e.rbox("plate",-1.165,h+.62,0,.012,.13,.28,.004)
if(c!=="N")d(3.06,h+1.2,.72)}else{a.rockwell(0,m,false,1,.16)
a.rockwell(n,m,true,-1,.3)
e.rod("satin",[.12,s+.05,.22],[1.95,.98,.1],.045)
e.rod("satin",[n-.12,s+.05,-.22],[2.2,.96,-.05],.04)
d(3.06,h+1.2,.8)
if(a.diesel)for(l=-1;l<=1;l+=2){wk_stack(r,"chrome",.58,h+.76,3.5,l*.6,.068)
f(.58,3.56,l*.6,-.2,1,0)}else for(l=-1;l<=1;l+=2)for(i=0;i<4;i++){var v=2.8+i*.19
e.cyl("black",v-.07,h+1.185,l*.67,.056,.02)
wk_tube(r,"chrome",[[v,h+1.02,l*.6],[v-.05,h+1.18,l*.66],[v-.16,h+1.4,l*.75],[v-.32,h+1.62,l*.8]],.031,12,10)
if(i&1)f(v-.33,h+1.64,l*.8,-.45,1,l*.2)}}return{cab:[.95,2.55,h+.75],front:3.99,back:-1.26,top:p?a.diesel?3.56:2.56:2.24,liv:[wk_hood(t,3.44,0,h,.52,.026),{role:"side",i:0,w:.95,h:.2,p:[-.02,h+.99+.07,.992],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:.95,h:.2,p:[-.02,h+.99+.07,-.992],u:[-1,0,0],v:[0,1,0]}]}}var T=1,x=1.38,E=[-.95,-.32,.34,1.58,2.72,3.62]
wk_dress(r,t,0,0,0)
for(l=-1;l<=1;l+=2){wk_tube(r,"tube",[[-1.02,T+.1,l*.36],[-.93,T,l*.42],[-.5,T,l*.42],[3.3,T,l*.42],[3.7,T+.05,l*.38],[3.95,T+.2,l*.3]],.034,40,10)
wk_tube(r,"tube",[[-1.02,x-.1,l*.42],[-.92,x,l*.48],[.34,x,l*.55],[1.58,x-.02,l*.55],[3.3,x-.1,l*.42],[3.95,T+.2,l*.3]],.034,40,10)
for(i=0;i<E.length;i++){var b=E[i]>2?x-.02-(E[i]-1.58)*.05:x,_=E[i]<0?.5:E[i]<1.6?.55:.55-(E[i]-1.58)*.075
e.rod("tube",[E[i],T,l*.42],[E[i],b,l*_],.026)
if(i<E.length-1)e.rod("tube",i&1?[E[i],T,l*.42]:[E[i],b,l*_],i&1?[E[i+1],x-(E[i+1]>2?.07:0),l*.5]:[E[i+1],T,l*.42],.022)}wk_tube(r,"tube",[[.42,x,l*.55],[.42,2.02,l*.54],[.45,2.2,l*.47],[.48,2.225,l*.36],[.48,2.225,0]],.03,22,10)
wk_tube(r,"tube",[[1.5,x,l*.56],[1.44,1.8,l*.56],[1.12,2.17,l*.49],[1,2.225,l*.46],[.48,2.225,l*.44]],.028,22,10)
wk_tube(r,"tube",[[.4,2.14,l*.46],[.18,2.02,l*.46],[-.55,1.62,l*.46],[-.92,x,l*.47]],.028,18,10)}for(i=0;i<E.length;i++)e.rod("tube",[E[i],T,-.42],[E[i],T,.42],.026)
e.rod("tube",[-.92,x,-.48],[-.92,x,.48],.03)
e.rod("tube",[.34,T+.02,-.4],[.42,2,.5],.02)
e.rod("tube",[3.95,T+.2,-.3],[3.95,T+.2,.3],.034)
wk_tube(r,"tube",[[-1.02,T+.1,-.36],[-1.1,T+.18,-.62],[-1.1,T+.18,.62],[-1.02,T+.1,.36]],.032,24,10);[.28,n-.28].forEach(function(t){e.rod("tube",[t,x+.03,-.54],[t,x+.03,.54],.028)})
e.rbox("cabin",.72,1.46,0,.42,.12,.46,.05)
e.rbox("cabin",.52,1.74,0,.1,.6,.46,.05,0,0,.16)
e.rbox("black",1.4,1.7,0,.12,.16,1.06,.04)
e.box("black",.95,1.345,0,1.1,.02,1)
r.add("black",new THREE.TorusGeometry(.15,.013,6,20),sc_M(1.12,1.76,0,0,PI/2,.35))
e.rod("black",[1.12,1.76,0],[1.4,1.68,0],.018)
wk_driver(r,.74,2.035,0)
e.rbox("cast",2.16,1.24,0,.74,.34,.36,.04)
e.rbox("black",2.16,1.06,0,.66,.12,.26,.04)
for(l=-1;l<=1;l+=2){e.rbox("cast",2.16,1.44,l*.21,.74,.15,.17,.02,l*.75,0,0)
e.rbox("alu",2.16,1.53,l*.285,.72,.07,.13,.025,l*.75,0,0)
for(i=0;i<4;i++){var g=1.92+i*.165
wk_tube(r,"chrome",[[g,1.4,l*.3],[g,1.37,l*.42],[g-.02,1.36,l*.62],[g-.09,1.5,l*.73],[g-.22,1.78,l*.76],[g-.36,2.06,l*.78]],.028,20,10)
if(!a.diesel&&!(i&1))f(g-.37,2.08,l*.78,-.45,1,l*.1)}}e.cyl("satin",2.58,1.2,0,.1,.05,0,0,PI/2)
e.cyl("satin",2.58,1.44,0,.07,.05,0,0,PI/2)
d(2.16,1.75,.8)
if(a.diesel){wk_stack(r,"chrome",1.8,1.7,3.2,.36,.068)
f(1.8,3.26,.36,-.15,1,0)}e.rbox("alu",-.62,1.78,0,.09,.6,.88,.02,0,0,.42)
e.rbox("black",-.655,1.795,0,.05,.64,.92,.02,0,0,.42)
e.box("grille",-.576,1.76,0,.012,.52,.8,0,0,.42)
r.add("black",sc_turn([[.25,-.03],[.27,-.03],[.27,.03],[.25,.03]],26),sc_M(-.535,1.742,0,0,0,PI/2-.42+PI))
for(i=0;i<8;i++)r.add("satin",sc_rbox(.1,.012,.23,.004),sc_M(-.535,1.742,0,0,0,.42).multiply(sc_M(0,Math.sin(i*TAU/8)*.13,Math.cos(i*TAU/8)*.13,-i*TAU/8,0,0)).multiply(sc_M(0,0,0,0,0,.6,.6,1,1)))
e.rbox("alu",-.3,1.2,0,.44,.28,.62,.03)
for(l=-1;l<=1;l+=2)e.rbox("black",-.3,1.2,l*.18,.455,.295,.035,.006)
e.rbox("black",.16,1.12,-.24,.26,.2,.18,.015)
a.rockwell(0,T,false,1)
a.rockwell(n,T,true,-1)
e.rod("satin",[.12,s+.05,.22],[1.6,1.08,.05],.045)
e.rod("satin",[n-.12,s+.05,-.22],[2,1.02,-.05],.04)
e.rbox("cast",1.62,1.12,0,.44,.26,.32,.06)
return{cab:[.2,1.75,1.25],front:4.03,back:-1.14,top:a.diesel?3.26:2.34,liv:[wk_hood(t,3.22,0,0,.46)]}}function wk_prune(e){var t=Object.keys(e.veh)
if(t.length<4)return
var a=e.veh[t[0]]
delete e.veh[t[0]]
e.scene.remove(a)
a.traverse(function(e){if(e.isMesh&&e.geometry&&e.parent===a.userData.body)e.geometry.dispose()})}function sc_V(e,t,a){return new THREE.Vector3(e,t,a)}function sc_bigBlower(e,t,a,r,o){if(sc_gearReady())return sc_blowerKit(e,t,a,r/.82*1.04,"hat",o||"alu")
e.add("satin",sc_rbox(r*.92,.08,.36,.015),sc_M(t,a+.04,0))
e.add("alu",sc_rbox(r,.3,.36,.05),sc_M(t,a+.23,0))
for(var s=0;s<6;s++)e.add("satin",sc_rbox(.014,.18,.37,.004),sc_M(t-r*.4+s*r*.16,a+.24,0))
e.add("satin",sc_rbox(.05,.02,.4,.006),sc_M(t-r*.25,a+.39,0))
e.add("satin",sc_rbox(.05,.02,.4,.006),sc_M(t+r*.25,a+.39,0))
e.add("alu",sc_rbox(.12,.2,.2,.03),sc_M(t+r*.5+.05,a+.2,0))
e.add("satin",sc_rbox(r*.7,.04,.34,.012),sc_M(t,a+.4,0))
e.add(o||"alu",sc_prof([[.26,0],[.3,.34],[.12,.4],[-.26,.3],[-.28,0]],.34,.02),sc_M(t+.03,a+.42,0))
e.add("well",sc_rbox(.02,.26,.26,.01),sc_M(t+.315,a+.6,0,0,0,.12))
return sc_V(t+.1,a+.86,0)}function sc_zoomies(e,t,a,r,o,s,n,i,l,c,f){var u=sc_ports(f),d=u.per,p=d>1?Math.min(a*2,a*7/(d-1)):0,h=t-a*3.5+p*(d-1)/2,m=.027*u.r
if(u.flat){r-=.12
o+=.06
c=(c||.3)+.15}u.sides.forEach(function(t){for(var a=0;a<d;a++){var f=h-a*p,v=sc_V(f,r,t*o),T=sc_V(f-.02,r+.05,t*(o+.1)),x=sc_V(f-s*.55,r+s*.85,t*(o+.1+s*(c||.3)))
if(!SC.lite||d<=4||a%2===0){e.add("alu",TUBE([v,T,x],m,SC.lite?2:6,SC.lite?5:10))
sc_pipeEnd(e,"alu",T,x,m)}var E=x.clone().sub(T).normalize()
l.push({p:x.clone(),d:E})
if(u.tip(a)){n.push(x.clone())
i.push(E.clone())}}})}function sc_tfrail(e,t,a,r,o,s){var n=-3.2,i=4.42,l=.29,c=sc_V,f
var u=sc_def([[-2.05,.2,.5,.62,.3,.27,.03],[-1.7,.19,.52,.66,.31,.26,.04],[-1.1,.18,.52,.7,.3,.24,.05],[-.6,.17,.48,.62,.27,.22,.05],[.6,.17,.4,.5,.21,.17,.04],[2.2,.18,.34,.42,.16,.13,.03],[3.8,.2,.3,.36,.12,.1,.03],[4.9,.21,.27,.31,.09,.075,.02],[5.55,.23,.25,.27,.05,.04,.01]],{sub:s.lite?2:3})
var d=sc_body2("rail"),p=!s.lite&&sc_gearReady(),h=d&&p
if(h){u=sc_def(d.rows,{sub:1})
sc_bodyAdd(e,sc_bodyFit(d,{xr:n,xf:i,rr:t,fr:l,lift:0,rake:0}),a,r,o)}else{var m=sc_loft(u)
e.add("paint",m.paint)
e.add("well",m.well)
sc_decal(o,sc_patch(u,-.55,.45,2.3,5.4,.004,null,.5))
sc_decal(o,sc_patch(u,-.55,.45,14.6,17.7,.004,"L",.5))
o.hood=sc_patch(u,1.6,3,8.4,11.6,.008,null,.5)}if(h){sc_gearAdd(e,sc_M(-1.58,.935,0),"helm","drvHelm","visor","drvVisor","hans","drvVisor","chest","drvSuit")
e.add("black",sc_rbox(.03,.09,.24,.012),sc_M(-1.1,.74,0,0,0,-.5))
e.add("alu",sc_cyl(.012,8),sc_rodM(c(-1.14,.72,-.1),c(-1.02,.62,-.02)));[-1,1].forEach(function(t){e.add("drvSuit",sc_cyl(.045,10),sc_rodM(c(-1.54,.6,t*.19),c(-1.13,.72,t*.12)))})}else{e.add("well",sc_patch(u,-1.95,-1.15,8.6,11.4,.004,null,.5))
e.add("paint",new THREE.SphereGeometry(.16,16,12),sc_M(-1.55,.9,0))
e.add("visor",new THREE.SphereGeometry(.162,12,8,-.9,1.8,1.2,.7),sc_M(-1.55,.9,0,0,PI,0))
e.add("satin",new THREE.CylinderGeometry(.2,.26,.3,12),sc_M(-1.6,.64,0))}[-1,1].forEach(function(t){e.add("tube",sc_cyl(.024,8),sc_rodM(c(-1.95,.52,t*.28),c(-1.88,1.16,t*.2)))
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.88,1.16,t*.2),c(-1.12,.66,t*.26)))
e.add("tube",sc_cyl(.02,8),sc_rodM(c(-1.88,1.16,t*.2),c(-2.15,.62,t*.28)))
e.add("tube",sc_cyl(.018,6),sc_rodM(c(-1.5,1.12,t*.18),c(-1.45,.58,t*.29)))
e.add("tube",sc_cyl(.018,6),sc_rodM(c(-1.88,1.16,t*.2),c(-1.5,1.12,t*.18)))})
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.88,1.16,-.2),c(-1.88,1.16,.2)))
e.add("tube",sc_cyl(.02,8),sc_rodM(c(-1.5,1.12,-.18),c(-1.5,1.12,.18)));[-1,1].forEach(function(t){e.add("tube",sc_cyl(.028,8),sc_rodM(c(-2.05,.22,t*.3),c(-3.55,.26,t*.3)))
e.add("tube",sc_cyl(.024,8),sc_rodM(c(-2.1,.6,t*.3),c(-3.5,.62,t*.28)))
for(f=0;f<3;f++)e.add("tube",sc_cyl(.017,6),sc_rodM(c(-2.1-f*.48,.23,t*.3),c(-2.58-f*.46,.61,t*.29)))
e.add("tube",sc_cyl(.02,6),sc_rodM(c(-3.55,.26,t*.3),c(-3.5,.62,t*.28)))})
e.add("satin",sc_cyl(.065,12),sc_rodM(c(n,t,-.42),c(n,t,.42)))
e.add("satin",sc_rbox(.36,.32,.36,.05),sc_M(n,t,0))
e.add("tube",sc_cyl(.03,8),sc_rodM(c(i,l,-.5),c(i,l,.5)))
var v=-2.5,T=[],x=null,E=[],b=[],_=[],g=s.asp
e.add("engine",sc_rbox(.82,.42,.42,.03),sc_M(v,.48,0))
e.add("engine",sc_rbox(.6,.12,.3,.03),sc_M(v,.24,0))
var R=sc_ports(s)
if(R.one){e.add("alu",sc_rbox(.78,.1,.24,.03),sc_M(v,.8,0))
e.add("engine",sc_rbox(.8,.16,.3,.02),sc_M(v,.7,0))}else if(R.flat)[-1,1].forEach(function(t){e.add("alu",sc_rbox(.78,.2,.1,.03),sc_M(v,.5,t*.36))
e.add("engine",sc_rbox(.8,.24,.16,.02),sc_M(v,.5,t*.26))})
else[-1,1].forEach(function(t){e.add("alu",sc_rbox(.78,.1,.2,.03),sc_M(v,.76,t*.21,t*-.55,0,0))
e.add("engine",sc_rbox(.8,.2,.16,.02),sc_M(v,.64,t*.2,t*-.55,0,0))})
if(g==="blower")x=sc_bigBlower(e,v,.8,.86,"paint")
else if(g==="na"){e.add("satin",sc_rbox(.6,.06,.3,.012),sc_M(v,.85,0))
e.add("paint",sc_prof([[.18,0],[.22,.28],[.06,.32],[-.2,.25],[-.2,0]],.3,.015),sc_M(v+.05,.87,0))
e.add("well",sc_rbox(.02,.2,.22,.01),sc_M(v+.265,1.02,0,0,0,.15))
x=c(v+.08,1.2,0)}else{e.add("satin",sc_rbox(.6,.06,.3,.012),sc_M(v,.85,0));(g==="twin"||g==="turbo"?[-1,1]:[1]).forEach(function(t){e.add("alu",new THREE.CylinderGeometry(.15,.15,.13,16),sc_M(v+.12,.98,t*.36,PI/2,0,0))
e.add("barrel",new THREE.TorusGeometry(.15,.035,6,16),sc_M(v+.12,.98,t*.36))
sc_bell(e,v+.3,.98,t*.36,.085)
if(g!=="centri"){var a=c(v-.12,.9,t*.34),r=c(v-.2,1.22,t*.38)
e.add("chrome",sc_cyl(.028,10),sc_rodM(a,r))
T.push({p:r.clone(),d:c(-.3,1,t*.1).normalize()})}})}sc_zoomies(e,v+.3,.085,R.one?.68:.64,R.one?.17:.3,.3,E,b,_,.25,s)
var w=-4,S=1.72,M=2.1,y=5.05,A=.5
if(h){[[0,0,.62,.1,-.2],[-.4,.17,.36,.1,-.52],[-.62,.4,.32,.1,-.8]].forEach(function(t,a){e.add("carbonS",sc_foil(t[2],t[3],1.36),sc_M(w+.12+t[0],S+t[1],0,0,0,t[4]))});[-1,1].forEach(function(t){e.add("paint",sc_plate([[.52,-.2],[.5,.22],[.16,.52],[-.62,.66],[-.66,.1],[-.44,-.22]],.09,.014),sc_M(w,S,t*.69))
var a=new THREE.PlaneGeometry(.72,.36)
sc_decal(o,sc_merge([{g:a,m:sc_M(w-.05,S+.14,t*.6985,0,t>0?0:PI,0)}]))
e.add("alu",sc_plate([[.05,-.03],[.05,.03],[-.05,.03],[-.05,-.03]],.02,.02),sc_M(w+.16,S-.07,t*.24))
e.add("tube",sc_cyl(.026,10),sc_rodM(c(-3.3,.6,t*.24),c(w+.18,S-.06,t*.24)))
e.add("tube",sc_cyl(.018,8),sc_rodM(c(-2.72,.62,t*.26),c(w+.3,S-.3,t*.24)))
e.add("tube",sc_cyl(.014,8),sc_rodM(c(-3.52,.62,t*.24),c(w-.34,S+.1,t*.24)))
e.add("tube",sc_cyl(.012,8),sc_rodM(c(-3.42,.78,t*.24),c(-3.72,1.32,-t*.24)))
e.add("carbonS",sc_foil(.34,.1,.46),sc_M(y,.4,t*.34,0,0,-.16))
e.add("carbonS",sc_foil(.13,.1,.46),sc_M(y-.21,.455,t*.34,0,0,-.42))
e.add("paint",sc_plate([[.24,-.09],[.2,.06],[-.3,.15],[-.31,-.09]],.04,.012),sc_M(y,.4,t*.575))
e.add("satin",sc_plate([[.1,-.08],[.07,.07],[-.09,.07],[-.1,-.08]],.02,.014),sc_M(y,.325,t*.1))})
e.add("carbonS",sc_foil(.34,.1,.24),sc_M(y,.4,0,0,0,-.16))}else{e.add("carbonS",sc_foil(.78,.13,1.3),sc_M(w,S,0,0,0,-.32))
e.add("carbonS",sc_foil(.6,.12,1.3),sc_M(w-.1,M,0,0,0,-.36))
e.add("paint",sc_rbox(.04,.05,1.3,.01),sc_M(w-.4,S+.13,0));[-1,1].forEach(function(t){e.add("paint",sc_prof([[.52,-.28],[.5,.32],[.1,.66],[-.52,.66],[-.56,-.28]],.016,.004),sc_M(w,S,t*.66))
e.add("tube",sc_cyl(.03,8),sc_rodM(c(-3.45,.62,t*.28),c(w+.15,S-.1,t*.32)))
e.add("tube",sc_cyl(.02,6),sc_rodM(c(-3,.62,t*.28),c(w+.3,S-.08,t*.32)))
e.add("tube",sc_cyl(.016,6),sc_rodM(c(w+.1,S+.08,t*.32),c(w,M-.06,t*.32)))})
e.add("carbonS",sc_foil(.36,.12,1.24),sc_M(y,A,0,0,0,-.18));[-1,1].forEach(function(t){e.add("paint",sc_prof([[.22,-.1],[.22,.1],[-.22,.16],[-.22,-.1]],.012,.003),sc_M(y,A,t*.62))
e.add("tube",sc_cyl(.014,6),sc_rodM(c(y-.05,.27,t*.06),c(y,A-.02,t*.3)))})}var P=deg(3),L=-3.55,H=-5.15,B=.06,I=H-n,O=(B-t-I*Math.sin(P))/Math.cos(P)+t;[-1,1].forEach(function(t){var a=c(H,O,t*.2)
e.add("tube",sc_cyl(.022,8),sc_rodM(c(L,.26,t*.24),a))
e.add("tube",sc_cyl(.014,6),sc_rodM(c(L,.6,t*.24),a))
e.add("rubber",new THREE.CylinderGeometry(B,B,.04,14),sc_M(H,O,t*.2,PI/2,0,0))
e.add("alu",new THREE.CylinderGeometry(B*.55,B*.55,.045,10),sc_M(H,O,t*.2,PI/2,0,0))})
e.add("tube",sc_cyl(.016,8),sc_rodM(c(H+.05,O,-.2),c(H+.05,O,.2)))
if(p)[-1,1].forEach(function(t){sc_packKit(e,-3.6,.62,t*.165)})
else{[-1,1].forEach(function(t){e.add("bag",sc_rbox(.26,.26,.24,.05),sc_M(-3.72,.62,t*.14))})
e.add("paint",sc_rbox(.03,.2,.5,.012),sc_M(-3.86,.62,0))}a.push({g:sc_rbox(.03,.05,.3,.01),m:sc_M(p?-3.62:-3.875,p?.835:.78,0)})
var G=[],k=!s.lite;[-1,1].forEach(function(e){G.push({x:n,z:e*.62,r:t,w:clamp(.36+(t*2/.0254-32)*.022,.36,.46),rimR:.205,style:"bead",rimMat:"alu",rear:true,letters:true,brake:k})
G.push({x:i,z:e*.5,r:l,w:.07,rimR:.215,style:"wire",rimMat:"alu",rear:false,letters:false})})
if(k)sc_calipers(e,G)
return{rr:t,fr:l,xr:n,xf:i,wheels:G,tips:E,dirs:b,flames:_,headers:_,eng:c(v,.75,0),anchor:c(-3.86,.62,0),bars:true,maxPitch:P,gates:T,hat:x,squat:deg(.4),squatDrop:.008,pitchW:9.5,droop:.03,wrinkle:1.15,chuteLen:5.8,chuteRise:.6,chuteR:.95}}function sc_funny(e,t,a,r,o,s){var n=-1.59,i=1.59,l=.3,c=sc_V,f=sc_bin(),u
o.flipB=f
var d=sc_body2("funny"),p=d?sc_def(d.rows,{sub:1}):sc_def([[-2.42,.3,.96,1,.88,.84,.02],[-2.34,.22,1.02,1.06,.93,.88,.02],[-1.85,.17,1,1.08,.96,.88,.03],[-1.4,.15,.97,1.12,.96,.78,.04],[-.9,.14,.92,1.2,.95,.62,.04],[-.3,.13,.87,1.18,.94,.6,.04],[.2,.12,.82,.93,.93,.78,.03],[1.1,.1,.74,.8,.92,.84,.03],[2.2,.09,.58,.62,.88,.8,.02],[3.1,.08,.4,.43,.8,.7,.02],[3.48,.09,.24,.26,.66,.58,.01]],{arches:[{x:n,y:t,R:t+.04},{x:i,y:l,R:l+.05}],sub:s.lite?2:3})
if(d){sc_bodyAdd(f,sc_bodyFit(d,{xr:n,xf:i,rr:t,fr:l,lift:0,rake:0}),a,r,o)
o.decals.forEach(function(e){e.flip=true})}else{var h=sc_loft(p)
f.add("paint",h.paint)
f.add("carbonS",h.well)
f.add("glass",sc_patch(p,-.27,.17,8.28,11.72,.006))
f.add("glass",sc_patch(p,-1.42,-.95,8.28,11.72,.006))
f.add("glass",sc_patch(p,-.8,.1,5.6,7.7,.006))
f.add("glass",sc_patch(p,-.8,.1,12.3,14.4,.006,"L"))
o.decals.push({g:sc_patch(p,-1.25,-.25,2.3,4.75,.004,null,.5),kind:"door",flip:true})
o.decals.push({g:sc_patch(p,-1.25,-.25,15.25,17.7,.004,"L",.5),kind:"door",flip:true})
o.decals.push({g:sc_patch(p,-.29,-.16,8.3,11.7,.009,"K",.5),kind:"banner",flip:true})
o.hood=sc_patch(p,1.6,2.6,8.45,11.55,.012,"K",.5)
f.add("seam",sc_patch(p,-2.39,-2.38,1.6,18.4,.002))
f.add("carbonS",sc_prof([[0,0],[.42,0],[.46,.03],[0,.05]],1.66,.006),sc_M(3,.04,0))
f.add("well",sc_patch(p,2.55,3,8.2,9.2,.005))
f.add("well",sc_patch(p,2.55,3,10.8,11.8,.005))}var m=-2.3,v=sc_at(p,m)
f.add("carbonS",sc_prof([[.3,0],[0,.2],[-.32,.42],[-.38,.4],[-.06,0]],1.86,.008),sc_M(m,v.yt-.03,0));[-1,1].forEach(function(e){f.add("carbonS",d?sc_plate([[.34,-.04],[.02,.26],[-.42,.5],[-.44,.16],[-.12,-.1]],.05,.012):sc_prof([[.3,0],[-.4,.46],[-.42,.2],[-.1,-.06]],.014,.003),sc_M(m,v.yt-.03,e*.93))})
a.push({g:sc_rbox(.03,.05,.6,.012),m:sc_M(-2.43,.72,0)})
var T=!s.lite&&sc_gearReady()
if(T)sc_gearAdd(e,sc_M(-.72,.86,0),"helm","drvHelm","visor","drvVisor","hans","drvVisor","chest","drvSuit")
else{e.add("paint",new THREE.SphereGeometry(.155,16,12),sc_M(-.72,.86,0))
e.add("visor",new THREE.SphereGeometry(.157,12,8,-.9,1.8,1.2,.7),sc_M(-.72,.86,0,0,PI,0))
e.add("satin",new THREE.CylinderGeometry(.2,.25,.3,12),sc_M(-.8,.58,0))}[-1,1].forEach(function(t){e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1.1,.2,t*.32),c(-1,1.06,t*.24)))
e.add("tube",sc_cyl(.02,8),sc_rodM(c(-1,1.06,t*.24),c(-.2,.7,t*.3)))
e.add("tube",sc_cyl(.024,8),sc_rodM(c(-2.2,.2,t*.3),c(2.4,.16,t*.3)))})
e.add("tube",sc_cyl(.022,8),sc_rodM(c(-1,1.06,-.24),c(-1,1.06,.24)))
e.add("satin",sc_cyl(.065,12),sc_rodM(c(n,t,-.46),c(n,t,.46)))
e.add("satin",sc_rbox(.36,.32,.36,.05),sc_M(n,t,0))
e.add("tube",sc_cyl(.028,8),sc_rodM(c(i,l,-.6),c(i,l,.6)))
var x=.75,E=null,b=[],_=[],g=[],R=[],w=sc_at(p,x)
e.add("engine",sc_rbox(.8,.4,.44,.03),sc_M(x,.42,0))
if(s.asp==="blower"||s.asp==="na")E=sc_bigBlower(e,x,w.yt-.06,.8,"paint")
else{(s.asp==="twin"||s.asp==="turbo"?[-1,1]:[1]).forEach(function(t){sc_bell(e,x+.3,w.yt+.08,t*.22,.09)})
e.add("carbonS",sc_prof([[.42,0],[.3,.1],[-.36,.12],[-.42,0]],.7,.02),sc_M(x,w.yt-.02,0))}var S=sc_at(p,x+.1)
sc_zoomies(e,x+.32,.09,.52,S.w-.12,.26,_,g,R,.45,s)
var M=deg(4),y=-2.3,A=-3.9,P=.06,L=A-n,H=(P-t-L*Math.sin(M))/Math.cos(M)+t;[-1,1].forEach(function(t){var a=c(A,H,t*.24)
e.add("tube",sc_cyl(.022,8),sc_rodM(c(y,.26,t*.3),a))
e.add("tube",sc_cyl(.014,6),sc_rodM(c(y,.5,t*.3),a))
e.add("rubber",new THREE.CylinderGeometry(P,P,.04,14),sc_M(A,H,t*.24,PI/2,0,0))
e.add("alu",new THREE.CylinderGeometry(P*.55,P*.55,.045,10),sc_M(A,H,t*.24,PI/2,0,0))})
e.add("tube",sc_cyl(.016,8),sc_rodM(c(A+.05,H,-.24),c(A+.05,H,.24)))
if(T)[-1,1].forEach(function(t){sc_packKit(e,-2.46,.5,t*.165)})
else{[-1,1].forEach(function(t){e.add("bag",sc_rbox(.24,.26,.24,.05),sc_M(-2.55,.5,t*.15))})
e.add("satin",sc_rbox(.04,.3,.56,.012),sc_M(-2.44,.5,0))}var B=[],I=!s.lite;[-1,1].forEach(function(e){B.push({x:n,z:e*.66,r:t,w:clamp(.36+(t*2/.0254-32)*.022,.36,.46),rimR:.205,style:"bead",rimMat:"rimBlack",rear:true,letters:true,brake:I})
B.push({x:i,z:e*.7,r:l,w:.1,rimR:.19,style:"weld",rimMat:"rimBlack",rear:false,letters:false})})
if(I)sc_calipers(e,B)
return{CB:!!d,rr:t,fr:l,xr:n,xf:i,wheels:B,tips:_,dirs:g,flames:R,headers:R,eng:c(x,.7,0),anchor:c(-2.6,.5,0),bars:true,maxPitch:M,gates:b,hat:E,hinge:c(-2.4,1,0),squat:deg(.6),squatDrop:.012,pitchW:8.5,droop:.035,wrinkle:1.15,chuteLen:5.4,chuteRise:.5,chuteR:.95}}var SC_RIDE={street:.03,outlaw:.025,promod:.015,rail:0}
function scRide(e,t){if(e&&e.ride===undefined)e.ride=SC_RIDE[t]||0
return e?e.ride||0:0}function sc_skirt(e,t){var a=e.paint
if(!a||!a.length||!t)return
var r=a[0].g,o=r.attributes&&r.attributes.position
if(!o)return
var s=t.xr+t.rr+.14,n=t.xf-t.fr-.14,i=Infinity,l=0,c,f,u
if(!(n-s>.4))return
for(c=0;c<o.count;c++){f=o.getX(c)
if(f<s||f>n)continue
u=o.getY(c)
if(u<i)i=u}if(!isFinite(i))return
for(c=0;c<o.count;c++){f=o.getX(c)
if(f<s||f>n)continue
if(o.getY(c)<i+.035)l=Math.max(l,Math.abs(o.getZ(c)))}if(!(l>.3))return
var d=.075,p=sc_rbox(n-s,d,.04,.012)
for(var h=-1;h<=1;h+=2)e.add("black",p,sc_M((s+n)/2,i+.012-d/2,h*(l-.008)))}var SC_CONTACT={tex:{},geo:{}}
function scContactTex(e,t){if(SC_CONTACT.tex[e])return SC_CONTACT.tex[e]
var a=256,r=128,o=sc_canvas(a,r),s=o.getContext("2d")
var n=a/t.lx,i=r/t.lz,l=function(e){return(e-t.x0)*n},c=function(e){return(e+t.lz/2)*i}
s.clearRect(0,0,a,r)
function f(e,t,a,r,o){var n=4e3
s.save()
s.shadowColor="rgba(0,0,0,"+r+")"
s.shadowBlur=o
s.shadowOffsetX=n
s.fillStyle="#000"
var i=l(e)-n,f=l(t)-n,u=c(-a),d=c(a),p=Math.min((d-u)/2,18)
s.beginPath()
s.moveTo(i+p,u)
s.lineTo(f-p,u)
s.quadraticCurveTo(f,u,f,u+p)
s.lineTo(f,d-p)
s.quadraticCurveTo(f,d,f-p,d)
s.lineTo(i+p,d)
s.quadraticCurveTo(i,d,i,d-p)
s.lineTo(i,u+p)
s.quadraticCurveTo(i,u,i+p,u)
s.fill()
s.restore()}f(t.bx0,t.bx1,t.bhz,t.soft?.5:.82,t.soft?26:10)
if(!t.soft)f(t.bx0+.25,t.bx1-.25,t.bhz*.7,.6,16)
if(t.rail)f(t.bx0+.3,t.bx1-.4,.16,.35,8)
t.wheels.forEach(function(e){var a=l(e.x),r=c(e.z),o=Math.max(4,e.r*(t.soft?1.3:.75)*n),f=Math.max(3,e.w*(t.soft?1:.62)*i)
var u=s.createRadialGradient(0,0,0,0,0,1)
u.addColorStop(0,"rgba(0,0,0,"+(t.soft?.38:.7)+")")
u.addColorStop(1,"rgba(0,0,0,0)")
s.save()
s.translate(a,r)
s.scale(o*1.7,f*1.5)
s.fillStyle=u
s.beginPath()
s.arc(0,0,1,0,TAU)
s.fill()
s.restore()
if(!t.soft){var d=s.createRadialGradient(0,0,0,0,0,1)
d.addColorStop(0,"rgba(0,0,0,1)")
d.addColorStop(.6,"rgba(0,0,0,0.92)")
d.addColorStop(1,"rgba(0,0,0,0)")
s.save()
s.translate(a,r)
s.scale(o*.8,f*.75)
s.fillStyle=d
s.beginPath()
s.arc(0,0,1,0,TAU)
s.fill()
s.restore()}})
var u=sc_ctex(o,false)
u.anisotropy=4
SC_CONTACT.tex[e]=u
return u}function stripContact(e,t){var a=e&&e.userData
if(!a||!a.meta)return null
t=t||{}
if(a._contact){e.remove(a._contact)
a._contact=null}var r=a.meta,o=a.body,s=o==="rail",n=[],i
for(i=0;i<(r.wheels||[]).length;i++){var l=r.wheels[i]
n.push({x:l.x,z:l.z,r:l.r,w:l.w||.3})}if(!n.length)return null
var c=e.position.clone(),f=e.rotation.clone()
e.position.set(0,0,0)
e.rotation.set(0,0,0)
e.updateMatrixWorld(true)
var u=new THREE.Box3,d=a.bodyGroup&&a.bodyGroup.children[0]
if(d)d.children.forEach(function(e){if(e!==a.chute&&e.visible!==false)u.expandByObject(e)})
e.position.copy(c)
e.rotation.copy(f)
e.updateMatrixWorld(true)
var p=Infinity,h=-Infinity,m=0
n.forEach(function(e){p=Math.min(p,e.x-e.r)
h=Math.max(h,e.x+e.r)
m=Math.max(m,Math.abs(e.z)+e.w/2)})
if(u.isEmpty())u.set(new THREE.Vector3(p,0,-m),new THREE.Vector3(h,1,m))
var v=!!t.soft,T=v?.7:.35,x=Math.min(u.min.x,p)-T,E=Math.max(u.max.x,h)+T,b=Math.max(m,s?.3:Math.max(-u.min.z,u.max.z))+T
var _={x0:x,lx:E-x,lz:2*b,wheels:n,soft:v,rail:s,bx0:s?p+.2:u.min.x+.12,bx1:s?u.max.x-.6:u.max.x-.1,bhz:s?.28:Math.max(.3,Math.min(-u.min.z,u.max.z)-.06)}
var g=o+"|"+[x,_.lx,_.lz,_.bx0,_.bx1,_.bhz].map(function(e){return e.toFixed(2)}).join(",")+"|"+n.map(function(e){return e.x.toFixed(2)+":"+e.z.toFixed(2)+":"+e.r.toFixed(2)+":"+e.w.toFixed(2)}).join(",")+(v?"|s":"")
var R=scContactTex(g,_),w="q"+_.lx.toFixed(2)+"x"+_.lz.toFixed(2),S=SC_CONTACT.geo[w]
if(!S){S=new THREE.PlaneGeometry(_.lx,_.lz)
S.rotateX(-PI/2)
S.__cached=true
SC_CONTACT.geo[w]=S}var M=new THREE.MeshBasicMaterial({map:R,color:0,transparent:true,opacity:t.opacity==null?1:t.opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
var y=new THREE.Mesh(S,M)
y.name="stripContact"
y.renderOrder=1
y.frustumCulled=true
y.position.set(x+_.lx/2,(t.y||0)+.004,0)
y.castShadow=false
y.receiveShadow=false
y.matrixAutoUpdate=false
y.updateMatrix()
if(GFX==="lite")(a.carriers||[]).forEach(function(e){var t=e.userData&&e.userData.spin
if(t)t.traverse(function(e){if(e.isMesh)e.castShadow=false})})
e.add(y)
a._contact=y
return y}function stripGlare(){var e=STRIP.night?STRIP.dusk||0:0,t=clamp(e*1.6,0,1)
STRIP_U.uGlare.value=t
if(STRIP.sunDir)STRIP_U.uSunW.value.copy(STRIP.sunDir)
if(STRIP.sun)STRIP_U.uGlareC.value.copy(STRIP.sun.color).multiplyScalar(.13*t)}var STRIP_SMOKE_TEX=null
function stripSmokeTex(){if(STRIP_SMOKE_TEX)return STRIP_SMOKE_TEX
var e=256,t=128,a=new Uint8Array(e*e*4),r=new Float32Array(t*t),o,s,n,i,l,c=11
function f(){c=c*16807%2147483647
return c/2147483647}function u(e,t,a){var r=Math.min(1,Math.max(0,(a-e)/(t-e)))
return r*r*(3-2*r)}for(var d=0;d<4;d++){r.fill(0)
var p=[[.5,.48,.25,.9]]
for(l=0;l<5;l++){var h=f()*TAU,m=.12+f()*.12
p.push([.5+Math.cos(h)*m,.48+Math.sin(h)*m*.85,.13+f()*.07,.6+f()*.3])}for(l=0;l<14+d*2;l++){h=f()*TAU
m=.18+f()*.17
p.push([.5+Math.cos(h)*m,.48+Math.sin(h)*m*.85,.05+f()*.05,.22+f()*.22])}for(l=0;l<40;l++){h=f()*TAU
m=Math.sqrt(f())*.36
p.push([.5+Math.cos(h)*m,.48+Math.sin(h)*m*.85,.02+f()*.02,.05+f()*.06])}for(i=0;i<t;i++)for(n=0;n<t;n++){var v=(n+.5)/t,T=(i+.5)/t,x=0
for(l=0;l<p.length;l++){var E=p[l],b=v-E[0],_=T-E[1],g=(b*b+_*_)/(E[2]*E[2])
if(g<5)x+=E[3]*Math.exp(-g)}var R=Math.sqrt((v-.5)*(v-.5)+(T-.48)*(T-.48))
r[i*t+n]=x*(1-u(.36,.5,R))}var w=0
for(l=0;l<t*t;l++)w=Math.max(w,r[l])
for(l=0;l<t*t;l++)r[l]/=w
o=(d&1)*t
s=(d>>1)*t
for(i=0;i<t;i++)for(n=0;n<t;n++){var S=r[i*t+n],M=r[i*t+Math.min(t-1,n+1)]-r[i*t+Math.max(0,n-1)],y=r[Math.min(t-1,i+1)*t+n]-r[Math.max(0,i-1)*t+n]
var A=-M*7,P=-y*7,L=Math.sqrt(Math.max(.02,1-Math.min(.98,A*A+P*P))),H=Math.sqrt(A*A+P*P+L*L)
var B=((s+i)*e+o+n)*4
a[B]=Math.round((A/H*.5+.5)*255)
a[B+1]=Math.round((P/H*.5+.5)*255)
a[B+2]=Math.round(L/H*255)
a[B+3]=Math.round(u(.02,.62,S)*255)}}var I=new THREE.DataTexture(a,e,e,THREE.RGBAFormat)
I.magFilter=THREE.LinearFilter
I.minFilter=THREE.LinearMipmapLinearFilter
I.generateMipmaps=true
I.needsUpdate=true
STRIP_SMOKE_TEX=I
return I}function stripMarksInit(e){var t=new THREE.PlaneGeometry(1,1)
t.rotateX(-PI/2)
var a=new THREE.InstancedMesh(t,new THREE.MeshBasicMaterial({color:197379,transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),e)
a.count=0
a.frustumCulled=false
a.renderOrder=2
a.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
return{mesh:a,cap:e,i:0,n:0}}var _mkM=new THREE.Matrix4,_mkQ=new THREE.Quaternion,_mkY=new THREE.Vector3(0,1,0)
function stripMark(e,t,a){var r=STRIP.marks
if(!r)return
var o=t.x-e.x,s=t.z-e.z,n=Math.max(.35,Math.sqrt(o*o+s*s))
_mkQ.setFromAxisAngle(_mkY,Math.atan2(-s,o||1e-6))
_mkM.compose(_sbP.set((e.x+t.x)/2,.012,(e.z+t.z)/2),_mkQ,_sbS.set(n,1,a))
r.mesh.setMatrixAt(r.i,_mkM)
r.i=(r.i+1)%r.cap
r.n=Math.min(r.cap,r.n+1)
r.mesh.count=r.n
r.mesh.instanceMatrix.needsUpdate=true}function stripBoardDraw(e,t){var a=STRIP.board
if(!a)return
var r=STRIP.rn||{};["p","o"].forEach(function(o){var s=e[o]||{},n=a[o],i=o==="p"?r.pdial:r.odial
var l=[s.et,s.mph,s.rt,s.win,s.foul,s.off,s.pb,STRIP.night,r.round,i].join("|")
if(!t&&l===n.key)return
n.key=l
var c=n.cv.getContext("2d"),f="'IBM Plex Mono','Courier New',monospace",u="'Chakra Petch','Arial Narrow',Arial,sans-serif"
c.fillStyle="#060607"
c.fillRect(0,0,512,256)
c.strokeStyle="#34373c"
c.lineWidth=10
c.strokeRect(5,5,502,246)
c.textBaseline="middle"
c.textAlign="left"
c.fillStyle="#9aa0a8"
c.font="700 "+(r.round?24:28)+"px "+u
c.fillText((o==="p"?"RIGHT":"LEFT")+(r.round?" · "+r.round:" LANE"),24,36)
c.beginPath()
c.arc(468,36,17,0,TAU)
c.fillStyle=s.win?"#44ff72":"#16241a"
c.fill()
if(s.win){c.fillStyle="#44ff72"
c.font="700 28px "+u
c.textAlign="right"
c.fillText("WIN",440,37)}var d=s.off?"#3a2a12":"#ffb22c",p=s.off?"#2c220f":"#ffcf73"
if(s.foul){c.fillStyle="#ff3b30"
c.font="700 70px "+u
c.textAlign="center"
c.fillText("RED LIGHT",256,150)}else{c.textAlign="right"
c.fillStyle=p
c.font="600 30px "+f
c.fillText("RT "+(s.rt!=null?(+s.rt).toFixed(3):"-.---"),488,80)
if(i!=null){var h=s.et!=null&&+s.et<i
c.textAlign="left"
c.fillStyle=h?"#ff3b30":p
c.fillText("DIAL "+(+i).toFixed(2)+(h?" BO":""),24,80)}c.textAlign="right"
c.fillStyle=d
c.font="700 104px "+f
c.fillText(s.et!=null?(+s.et).toFixed(3):"--.---",494,150)
c.fillStyle=p
c.font="700 58px "+f
c.fillText(s.mph!=null?(+s.mph).toFixed(2):"---.--",400,220)
c.font="700 30px "+u
c.fillText("MPH",488,226)
c.textAlign="left"
c.font="700 30px "+u
c.fillText("ET",24,136)
if(s.pb){c.fillStyle=s.pb>1?"#c86bff":"#44ff72"
c.fillRect(24,188,116,54)
c.fillStyle="#060607"
c.font="700 44px "+u
c.textAlign="center"
c.fillText("PB",82,217)}}n.tex.needsUpdate=true})
stripTitleDraw(t)}function stripTitleDraw(e){var t=STRIP.title
if(!t)return
var a=STRIP.rn||{},r=!!STRIP.honour
var o=r?"WON THE NIGHT":a.round?String(a.round):"SECTION LINE DRAGWAY",s=o+"|"+r
if(!e&&s===t.key)return
t.key=s
var n=t.cv.getContext("2d"),i="'Chakra Petch','Arial Narrow',Arial,sans-serif"
n.fillStyle="#060607"
n.fillRect(0,0,512,64)
n.strokeStyle="#34373c"
n.lineWidth=6
n.strokeRect(3,3,506,58)
n.fillStyle=r?"#44ff72":a.round?"#ffb22c":"#9aa0a8"
n.textAlign="center"
n.textBaseline="middle"
var l=40
n.font="700 "+l+"px "+i
while(l>22&&n.measureText(o).width>440){l-=2
n.font="700 "+l+"px "+i}n.fillText(o,256,34)
n.fillStyle=r?"#44ff72":"#ff9a1c";[22,490].forEach(function(e){n.beginPath()
n.arc(e,32,7,0,TAU)
n.fill()})
t.tex.needsUpdate=true}function stripTmLane(){return{px:null,pv:0,start:null,et:null,mph:null,cross:null}}function stripTiming(e,t){var a=e.phase||"run"
if(a==="burnout"||a==="staged"){if(!STRIP.tm||STRIP.tm.used){STRIP.tm={used:false,clock:0,p:stripTmLane(),o:stripTmLane()}
STRIP.pb=0
STRIP.pbCut=0
STRIP.win=0
STRIP.wonFx=0
STRIP.honour=0
STRIP.honourT=0
stripBoardDraw({p:{},o:{off:!e.race}},false)}return}var r=STRIP.tm||(STRIP.tm={used:false,clock:0,p:stripTmLane(),o:stripTmLane()})
r.used=true
r.clock+=t
function o(e,a,o){if(e.start==null&&a>=.25){var s=e.px!=null&&a>e.px?clamp((.25-e.px)/(a-e.px),0,1):1
e.start=r.clock-t*(1-s)}if(e.et==null&&e.start!=null&&e.px!=null&&e.px<STRIP_Q&&a>=STRIP_Q){var n=clamp((STRIP_Q-e.px)/Math.max(1e-6,a-e.px),0,1),i=r.clock-t*(1-n)
e.et=i-e.start
e.cross=i
e.mph=(e.pv+(o-e.pv)*n)*2.23694
STRIP.cheer=Math.max(STRIP.cheer,.8)}e.px=a
e.pv=o}o(r.p,e.x||0,e.v||0)
if(e.race)o(r.o,e.ox||0,e.ov||0)
if(e.et!=null)r.p.et=e.et
if(e.mph!=null)r.p.mph=e.mph
if(e.oet!=null)r.o.et=e.oet
if(e.omph!=null)r.o.mph=e.omph
if(a==="shutdown"||a==="done"){var s={et:e.failed?null:r.p.et,mph:e.failed?null:r.p.mph,rt:e.rt,foul:!!e.foul},n={off:!e.race,et:r.o.et,mph:r.o.mph,rt:e.ort,foul:!!e.ofoul}
s.pb=s.et!=null?STRIP.pb||0:0
if(e.race){var i=e.failed||e.foul?null:r.p.cross,l=r.o.cross
if(e.win!=null){s.win=!!e.win
n.win=!e.win&&(l!=null||e.foul)}else{s.win=i!=null&&(l==null||i<=l)
n.win=l!=null&&(i==null||l<i)||!!e.foul&&!e.ofoul}}stripBoardDraw(STRIP.boardD={p:s,o:n},false)
if(s.win&&!STRIP.wonFx){STRIP.wonFx=1
STRIP.flashT=Math.max(STRIP.flashT||0,3.2)
STRIP.cheer=Math.max(STRIP.cheer,1.25)}}}function stripEnv(e,t){var a=t?"k":e?"n":"d"
if(STRIP.env[a])return STRIP.env[a]
try{var r=new THREE.Scene,o=stripSkyMat()
o.uniforms.uNight.value=e?1:0
o.uniforms.uDusk.value=t?1:0
o.uniforms.uGain.value=e?1:.45
o.uniforms.uSat.value=e?1:.6
var s=new THREE.Mesh(new THREE.SphereGeometry(100,32,16),o)
r.add(s)
var n=new THREE.MeshBasicMaterial({color:e?263172:4866864}),i=new THREE.Mesh(new THREE.CircleGeometry(100,24),n)
i.rotation.x=-PI/2
i.position.y=-4
r.add(i)
var l=new THREE.PMREMGenerator(renderer)
var c=l.fromScene(r,.02,.1,400)
l.dispose()
s.geometry.dispose()
o.dispose()
i.geometry.dispose()
n.dispose()
STRIP.env[a]=c.texture
return c.texture}catch(e){return null}}function stripSetNight(e){e=!!e
var t=STRIP.tier!==GFX
if(STRIP.night===e&&!t)return
STRIP.night=e
STRIP.tier=GFX
var a=STRIP.scene,r=GFX==="lite",o=STRIP.mats
STRIP.sky.material.uniforms.uNight.value=e?1:0
var s=e?STRIP_HOR_N:STRIP_HOR
STRIP.horLin=new THREE.Color(s[0],s[1],s[2])
STRIP.sunDir=e?STRIP_MOON:STRIP_SUN_DAY
STRIP.sun.color.set(e?10466006:16770758)
STRIP.sun.intensity=e?.14:1.95
STRIP.hemi.intensity=e?.1:.18
STRIP.hemi.color.set(e?3819364:13622512)
STRIP.hemi.groundColor.set(e?1446670:6969916)
STRIP.flood.intensity=e?r?.6:.36:0
o.lamp.color.set(e?16777215:6184542)
if(STRIP.kit)STRIP.kit.night(e)
if(STRIP.beamMesh){STRIP.beamMesh.visible=e
o.beam.opacity=e?.012:0
ultraBeam(STRIP.beamMesh,o.beam)}var n=stripEnv(e)
a.environment=n
STRIP.exposure=e?.95:.9
if(STRIP.board){["p","o"].forEach(function(t){STRIP.board[t].mesh.material.color.set(e?16777215:14211288)})}if(STRIP.tree)for(var i in STRIP.tree.halos){var l=STRIP.tree.halos[i],c=l.userData.s*(e?1.5:1)
l.scale.set(c,c,c)}[STRIP.fx,STRIP.fxFire,STRIP.fxAdd].forEach(function(t){if(t){t.mat.uniforms.uAmb.value=t===STRIP.fx?e?.38:1:1
t.mat.uniforms.uFogN.value=a.fog.near
t.mat.uniforms.uFogF.value=a.fog.far}})
if(t){var f=r?1024:2048
STRIP.sun.shadow.mapSize.set(f,f)
if(STRIP.sun.shadow.map){STRIP.sun.shadow.map.dispose()
STRIP.sun.shadow.map=null}}STRIP.spots.forEach(function(e){a.remove(e)
a.remove(e.target)
if(e.shadow&&e.shadow.map)e.shadow.map.dispose()})
STRIP.spots=[]
if(e){for(var u=0;u<3;u++){var d=new THREE.SpotLight(16773336,1.25,110,.72,.65,1.6)
d.castShadow=!r
if(!r){d.shadow.mapSize.set(512,512)
d.shadow.bias=-.0025
d.shadow.normalBias=.06
d.shadow.camera.near=2
d.shadow.camera.far=130}a.add(d)
a.add(d.target)
STRIP.spots.push(d)}STRIP.spots[1].castShadow=false
if(GFX==="ultra"){STRIP.spots[2].castShadow=false
ultraSpots(STRIP.spots,2)}}if(!r)ultraShadow(STRIP.sun,2048)
STRIP.duskK=null}function stripCarMeta(e){var t=e.userData
e.position.set(0,0,0)
e.rotation.set(0,0,0)
e.updateMatrixWorld(true)
var a=new THREE.Box3,r=new THREE.Vector3,o
e.children.forEach(function(e){if(e!==t.chute)a.expandByObject(e)})
if(a.isEmpty())a.set(new THREE.Vector3(-2.3,0,-1),new THREE.Vector3(2.3,1.4,1))
var s=[];(t.wheels||[]).forEach(function(e){e.getWorldPosition(r)
s.push({p:r.clone(),m:e})})
var n=Infinity
s.forEach(function(e){n=Math.min(n,e.p.x)})
var i=s.filter(function(e){return e.p.x<n+.3}),l=-Infinity,c=Infinity,f=null
i.forEach(function(e){if(e.p.z>l){l=e.p.z
f=e.m}c=Math.min(c,e.p.z)})
if(!i.length){n=a.min.x+.22*(a.max.x-a.min.x)
l=a.max.z*.8
c=a.min.z*.8}t._tyres=[new THREE.Vector3(n,0,l),new THREE.Vector3(n,0,c)]
var u=.35
if(f){var d=(new THREE.Box3).setFromObject(f)
u=clamp(d.max.z-d.min.z,.18,.6)}t._tyreW=u
var p=t.rr||.35
var h=!!(t.exhaustTips&&t.exhaustTips.length&&t.exhaustDirs&&t.exhaustDirs.length===t.exhaustTips.length)
t._tips=h?t.exhaustTips:[new THREE.Vector3(a.min.x+.1,Math.max(.3,p*.9),.45),new THREE.Vector3(a.min.x+.1,Math.max(.3,p*.9),-.45)]
t._dirs=h?t.exhaustDirs:t._tips.map(function(e,t){var r=e.z>=0?1:-1
if(e.y>a.max.y*.8&&e.y>1.1)return new THREE.Vector3(-.35,.9,r*.15).normalize()
if(Math.abs(e.z)>(a.max.z-a.min.z)*.38&&e.x>a.min.x+.6)return new THREE.Vector3(-.35,.12,r*.93).normalize()
return new THREE.Vector3(-1,.14,r*.08).normalize()})
t._eng=t.enginePos?t.enginePos.clone():t.body==="rail"?new THREE.Vector3(a.min.x+(a.max.x-a.min.x)*.3,a.max.y*.7,0):new THREE.Vector3(a.max.x-(a.max.x-a.min.x)*.24,a.max.y*.72,0)
t._chuteA=t.chuteAnchor?t.chuteAnchor.clone():new THREE.Vector3(a.min.x-.3,a.max.y*.5,0)
t._len=a.max.x-a.min.x
t._bbMinX=a.min.x
t._markLast=[]
t._acc=0
t._markT=0
t._gates=t.gates||[]
t._hat=t.hat||null
t._ex=null
t._hdr=undefined}var STRIP_WIND=new THREE.Vector3(-.8,0,-2.2),_sfA=new THREE.Vector3,_sfB=new THREE.Vector3,_sfD=new THREE.Vector3
function stripTyreSmoke(e,t,a,r,o,s){var n=e.userData,i=STRIP.fx
n._acc=(n._acc||0)+a*t*(o?46:18)
var l=Math.floor(n._acc)
n._acc-=l
if(l<=0)return
var c=.74+.16*r,f=(o?.6:.42)+.3*r,u=n.rr||.35
for(var d=0;d<n._tyres.length;d++){e.localToWorld(_sfA.copy(n._tyres[d]))
var p=n._tyres[d].z>=0?1:-1
for(var h=0;h<l;h++){var m=Math.random(),v=o&&(n._skI=(n._skI||0)+1)%3===0,T=c*(.94+Math.random()*.08)
if(v)i.emit(_sfA.x-.2+Math.random()*.4,.22,_sfA.z+p*.2,-1.2-Math.random()*3,.15,p*(1.6+Math.random()*2.6),1.2+m*.5,.7,3.6+Math.random()*1.4,T,T,T*1.03,f*.85,{drag:.9,buoy:.12,fin:.1,spin:.4,fout:1.5})
else i.emit(_sfA.x-.3+Math.random()*.5,u*(.3+Math.random()*.5),_sfA.z+(Math.random()-.3)*.35*p,o?-2-Math.random()*5.5:(s||0)*.15+(Math.random()-.5)*2,.7+Math.random()*1.5,p*(.3+Math.random()*2.2),o?1+m*.7:1.4+m*.9,.6+Math.random()*.5,(o?3.3:3)+Math.random()*(o?2:2.4),T,T,T*1.03,f,{drag:.8,buoy:.6,fin:.12,spin:.5,fout:1.6})}}}function stripCone(e,t,a,r,o,s,n,i,l,c,f,u){var d=5+Math.random()*5,p=.18
e.emit(a.x,a.y,a.z,r.x*d+o,r.y*d,r.z*d,.05+Math.random()*.035,n,n*1.2,i*f*1.6,l*f*1.6,c*f*1.6,.95,{drag:3,fin:.01,spin:0,fout:.8,sx:r.x*s,sy:r.y*s,sz:r.z*s})
for(var h=0;h<(u?1:2);h++){var m=s*(.55+Math.random()*.5),v=r.x+(Math.random()-.5)*p,T=r.y+(Math.random()-.5)*p,x=r.z+(Math.random()-.5)*p
t.emit(a.x+r.x*.05,a.y+r.y*.05,a.z+r.z*.05,v*d*1.3+o,T*d*1.3+.5,x*d*1.3,.06+Math.random()*.06,n*.7,n*.9,1,.5+Math.random()*.3,.12+Math.random()*.1,.85*Math.min(1,f),{drag:2.5,buoy:1.5,fin:.01,spin:0,sx:v*m,sy:T*m+.05,sz:x*m})}}function stripFlames(e,t,a,r,o){var s=e.userData,n=STRIP.fxAdd,i=STRIP.fxFire,l=STRIP.fx,c=GFX==="lite",f=clamp(o||0,0,1)
var u=lerp(1,.5,f),d=lerp(.56,.55,f),p=lerp(.2,1,f)
for(var h=0;h<s._tips.length;h++){e.localToWorld(_sfA.copy(s._tips[h]))
_sfD.copy(s._dirs[h]).applyQuaternion(e.quaternion)
var m=(a?.35:.45)+t*(a?.4:.75)
stripCone(n,i,_sfA,_sfD,r,m*(.8+Math.random()*.4),.1+t*.08,u,d,p,1,c)
n.emit(_sfA.x+_sfD.x*.06,_sfA.y+_sfD.y*.06,_sfA.z+_sfD.z*.06,r,0,0,.045,.16+t*.18,.26+t*.22,u,lerp(.7,.6,f),p*.8+.2,.7,{drag:0,fin:.01,spin:0})
if(Math.random()<.4)l.emit(_sfA.x+_sfD.x*.4,_sfA.y+.1,_sfA.z+_sfD.z*.4,r*.6+_sfD.x*2,.6,_sfD.z*2,.8,.25,1.1,.2,.2,.21,.32,{drag:1.2,buoy:.4,fin:.05})
STRIP.flash.position.copy(_sfA).addScaledVector(_sfD,.4)
STRIP.flash.position.y+=.25}STRIP.flash.color.setHex(f>.5?8031487:16747056)
STRIP.flashI=Math.max(STRIP.flashI||0,t*(a?1.5:3)*(STRIP.night?.5:1))}function stripN2O(e,t,a){var r=a.userData,o=STRIP.fx,s=GFX==="lite",n=Math.max(0,e.v||0),i=STRIP.prevN2O||(STRIP.prevN2O={})
e=STRIP.n2oSt||{}
e.phase=e.phase||"staged"
if(!r._eng)return
if((e.purge||0)>.02){var l=(s?24:48)*t*e.purge
r._pgAcc=(r._pgAcc||0)+l
var c=Math.floor(r._pgAcc)
r._pgAcc-=c
_sfA.set(r._eng.x+(r._len||4)*.17,r._eng.y+.08,r._eng.z+.22)
a.localToWorld(_sfA)
for(var f=0;f<c;f++){var u=6+Math.random()*6,d=.3+(Math.random()-.5)*.12,p=.42+Math.random()*.12,h=.12+(Math.random()-.5)*.25,m=(r._pgI=(r._pgI||0)+1)%3===1
if(m)o.emit(_sfA.x,_sfA.y,_sfA.z,n+u*d,u*p,u*h,.24+Math.random()*.1,.14,.45,.97,.98,1,.95,{drag:3,fin:.02,spin:0,fout:1,sx:d*2.4,sy:p*2.4,sz:h*2.4})
else o.emit(_sfA.x+d*.6,_sfA.y+p*.6,_sfA.z+h*.6,n+u*d*.6+(Math.random()-.5)*1.2,u*p*.5+Math.random()*.6,(Math.random()-.35)*2.4,.8+Math.random()*.5,.3,1.8+Math.random()*1.2,.96,.97,1,.85,{drag:3.2,buoy:.1,grav:.5,fin:.08,spin:.8})}}if(e.phase==="run"&&(e.n2o||0)>.3){var v=t*(s?15:30)*e.n2o
r._nzAcc=(r._nzAcc||0)+v
if(r._nzAcc>=1){r._nzAcc-=1
var T=STRIP.fxAdd
for(var x=0;x<r._tips.length;x++){a.localToWorld(_sfA.copy(r._tips[x]))
_sfD.copy(r._dirs[x]).applyQuaternion(a.quaternion)
T.emit(_sfA.x,_sfA.y,_sfA.z,_sfD.x*6+n,_sfD.y*6,_sfD.z*6,.09,.2,.28,.62,.72,1.6,.95,{drag:3,fin:.01,spin:0,fout:.8,sx:_sfD.x*1,sy:_sfD.y*1,sz:_sfD.z*1})}STRIP.flash.position.copy(_sfA)
STRIP.flash.color.setHex(8031487)
STRIP.flashI=Math.max(STRIP.flashI||0,STRIP.night?1.6:2.4)}if(Math.random()<t*(s?2:4))stripFlames(a,.12+.15*e.n2o,false,n,1)}if(e.cut&&!i.cut){a.localToWorld(_sfA.copy(r._eng))
_sfA.y+=.3
for(var E=0;E<(s?8:16);E++)STRIP.fxFire.emit(_sfA.x+(Math.random()-.5)*.4,_sfA.y,_sfA.z+(Math.random()-.5)*.4,n*.9+(Math.random()-.5)*3,2+Math.random()*3,(Math.random()-.5)*2,.25+Math.random()*.2,.4,1.4,1,.5+Math.random()*.2,.1,.9,{drag:1.5,buoy:2,fin:.05,spin:3})
STRIP.flash.color.setHex(16747056)
STRIP.flashI=Math.max(STRIP.flashI||0,6)
STRIP.flash.position.copy(_sfA)
STRIP.shake=Math.max(STRIP.shake||0,.35)}i.cut=!!e.cut}function stripHeaderPts(e){var t=e.userData
if(t._hdr!==undefined)return t._hdr
var a=t.meta||{},r=null,o=null,s=null
if(t.flameTips&&t.flameTips.length){o=t.flameTips
s=t.flameDirs}else if(a.headers&&a.headers.length||t.body==="rail"||t.body==="funny"){o=t._tips
s=t._dirs}if(o)r=o.map(function(e,t){return{p:e,d:s[t]}})
t._hdr=r
return r}function stripHeaders(e,t,a,r){var o=stripHeaderPts(a)
if(!o)return
var s=a.userData,n=GFX==="lite",i=e.phase||"run",l=Math.max(0,r?e.v||0:e.ov||0),c=r?e.x||0:e.ox||0
var f=STRIP.night?1-.55*(STRIP.dusk||0):n?0:.3
if(f<=0)return
var u=i==="run"?(r?l>.2:c>.15)?l<110?1:.6:.25:i==="burnout"?(r?e.spin:e.oburn)?.65:.12:i==="staged"?.15+.6*clamp(e.launch&&e.launch.pops||0,0,1):0
if(r&&e.shifting)u*=.4
if(u<=.01)return
var d=STRIP.fxAdd,p=STRIP.fxFire,h=n?2:1,m=(n?.45:.85)*Math.min(1,u*1.3),v=null
for(var T=0;T<o.length;T+=h){if(Math.random()>m)continue
var x=o[T]
a.localToWorld(_sfA.copy(x.p))
_sfD.copy(x.d).applyQuaternion(a.quaternion)
var E=(.35+.85*u)*(.7+Math.random()*.6)*(.6+.4*f)
stripCone(d,p,_sfA,_sfD,l,E,.14+.08*u,1,.6,.24,f,true)
v=_sfA}if(v){STRIP.flash.position.copy(v)
STRIP.flash.position.y+=.3
STRIP.flash.color.setHex(16747056)
STRIP.flashI=Math.max(STRIP.flashI||0,2.2*u*f)}}function stripExhaust(e,t,a,r){var o=a.userData,s=o.hw
if(!s||!o._tips)return
var n=STRIP.fx,i=STRIP.fxFire,l=STRIP.fxAdd,c=GFX==="lite",f=e.phase||"run",u,d,p
var h=Math.max(0,r?e.v||0:e.ov||0),m=r?e.x||0:e.ox||0,v=r?!!e.shifting:!!e.oshifting
var T=o._ex||(o._ex={sh:false,fl:0,flN:0,dz:0,alN:0,al:0,mv:false})
var x=f==="run"&&(r?h>.2:m>.15),E=v&&!T.sh&&x&&h>2
T.sh=v
var b=r?(e.boost||0)>.3||(e.boostTarget||0)>.3:h>6
if(s.diesel){var _=r?e.hw:e.opp&&e.opp.hw,g=_&&_.smoke!=null?clamp(+_.smoke||0,0,1):.5,R=.35+1.1*g
var w=x?clamp(1-h/34,.15,1):f==="staged"&&r&&e.launch&&e.launch.held>0?.35:0
if(f==="burnout"&&r&&e.spin)w=.5
var S=(c?11:26)*w*(r?1:.75)*R
if(x&&!T.mv)T.dz+=(c?5:12)*R
if(E)T.dz+=(c?4:9)*R
T.dz+=S*t
T.mv=x
var M=Math.floor(T.dz)
T.dz-=M
for(d=0;d<M;d++){u=d%o._tips.length
a.localToWorld(_sfA.copy(o._tips[u]))
_sfD.copy(o._dirs[u]).applyQuaternion(a.quaternion)
var y=3+Math.random()*4,A=.018+Math.random()*.03,P=.7+.6*g
n.emit(_sfA.x+_sfD.x*.15,_sfA.y+_sfD.y*.15,_sfA.z+_sfD.z*.15,_sfD.x*y+h*.55+(Math.random()-.5),_sfD.y*y*.6+.2+Math.random()*.5,_sfD.z*y+(Math.random()-.5)*2.2,1.8+Math.random()*1.3,.45,(2.8+Math.random()*2)*P,A*1.08,A,A*.95,Math.min(.95,.66+.3*g),{drag:1.4,buoy:.18,fin:.05,spin:1.3,fout:1.2,sx:d<2&&E?_sfD.x*.7:0,sy:d<2&&E?_sfD.y*.7:0,sz:d<2&&E?_sfD.z*.7:0})}}if(s.turbo&&E&&b){T.flN=c?2:4
T.fl=0
T.flJ=1}if(T.flN>0){T.fl-=t
if(T.fl<=0){T.fl=.06
T.flN--
var L=o._gates.length?o._gates:null
for(p=0;p<(L?L.length:o._tips.length);p++){if(L){a.localToWorld(_sfA.copy(L[p].p))
_sfD.copy(L[p].d).applyQuaternion(a.quaternion)}else{a.localToWorld(_sfA.copy(o._tips[p]))
_sfD.copy(o._dirs[p]).applyQuaternion(a.quaternion)}if(T.flJ||!c)n.emit(_sfA.x,_sfA.y,_sfA.z,_sfD.x*9+h*.8,_sfD.y*9,_sfD.z*9,.22,.12,.3,.97,.98,1,.92,{drag:3.5,fin:.01,spin:0,fout:1,sx:_sfD.x*1.2,sy:_sfD.y*1.2,sz:_sfD.z*1.2})
n.emit(_sfA.x+_sfD.x*.5,_sfA.y+_sfD.y*.5,_sfA.z+_sfD.z*.5,_sfD.x*4+h*.7+(Math.random()-.5),_sfD.y*4+Math.random(),_sfD.z*4+(Math.random()-.5),.7+Math.random()*.35,.3,1.4+Math.random()*.6,.93,.94,.96,.75,{drag:2.4,buoy:.8,fin:.04,spin:1.2})}T.flJ=0}}if(s.als&&E&&b){T.alN=c?2:3+(Math.random()<.5?1:0)
T.al=0
T.al0=1}if(T.alN>0){T.al-=t
if(T.al<=0){T.al=.045+Math.random()*.045
T.alN--
for(u=0;u<o._tips.length;u++){a.localToWorld(_sfA.copy(o._tips[u]))
_sfD.copy(o._dirs[u]).applyQuaternion(a.quaternion)
var H=(T.al0?2.3:1.6)+Math.random()*.7
stripCone(l,i,_sfA,_sfD,h*.9,H,T.al0?.36:.29,1,.4,.08,1.6,c)
l.emit(_sfA.x+_sfD.x*.08,_sfA.y+_sfD.y*.08,_sfA.z+_sfD.z*.08,h*.9,0,0,.06,.3,T.al0?.75:.5,1,.66,.3,.9,{drag:0,fin:.01,spin:0})
if(T.al0)for(d=0;d<(c?1:2);d++)n.emit(_sfA.x+_sfD.x*1,_sfA.y+.3,_sfA.z+_sfD.z*1,h*.6+_sfD.x*2,1+Math.random(),_sfD.z*2+(Math.random()-.5),1+Math.random()*.5,.4,1.7+Math.random()*.8,.14,.13,.13,.42,{drag:1.3,buoy:.6,fin:.1})
STRIP.flash.position.copy(_sfA).addScaledVector(_sfD,.6)
STRIP.flash.position.y+=.3}STRIP.flash.color.setHex(16747056)
STRIP.flashI=Math.max(STRIP.flashI||0,(r?7:5)*(STRIP.night?.6:1))
if(r&&T.al0)STRIP.shake=Math.max(STRIP.shake||0,.12)
T.al0=0}}if(!r&&s.n2o&&x&&h>3&&h<75&&Math.random()<t*(c?4:9))stripFlames(a,.25,false,h,1)
stripHeaders(e,t,a,r)}function stripEffects(e,t,a,r){var o=STRIP.fx,s=STRIP.fxAdd,n=GFX==="lite",i=n?.55:1,l=e.phase||"run",c=Math.max(0,e.v||0),f=a.userData,u=STRIP.prev
var d=e.tyreTemp==null?.6:clamp(e.tyreTemp,0,1),p=!!(e.race&&r&&r.visible)
var h=(e.burnout||l==="burnout")&&e.spin
if(h){stripTyreSmoke(a,t,i*(.55+.8*d),d,true,0)
if(p&&Math.abs(r.position.x-a.position.x)<5)stripTyreSmoke(r,t,i*.7,.55,true,0)}else if(l==="run"&&e.spin&&c<60)stripTyreSmoke(a,t,i*(.45+.4*d),d,false,c)
if(l==="staged"&&o.hasten)o.hasten(t,1.4)
if(e.spin&&c<65&&l!=="shutdown"&&l!=="done"){for(var m=0;m<f._tyres.length;m++){a.localToWorld(_sfB.copy(f._tyres[m]))
var v=f._markLast[m]
if(!v){f._markLast[m]=_sfB.clone()
stripMark(_sfB,_sfB,f._tyreW)}else if(Math.abs(_sfB.x-v.x)>.7||h&&STRIP.t-f._markT>.45){stripMark(v,_sfB,f._tyreW)
v.copy(_sfB)
if(m===f._tyres.length-1)f._markT=STRIP.t}}}else f._markLast=[]
var T=e.launch&&e.launch.pops||0,x=STRIP.n2oSt,E=x&&l==="run"&&(x.n2o||0)>.3?1:0
if(T>.02)stripFlames(a,clamp(T,0,1),false,c,E)
if(e.shifting&&!u.shifting&&(e.boost||0)>.3)stripFlames(a,.5,true,c,E)
else if(e.shifting&&(e.boost||0)>.3&&Math.random()<t*6)stripFlames(a,.3,true,c,E)
stripExhaust(e,t,a,true)
if(p)stripExhaust(e,t,r,false)
if(p&&l==="run"&&e.ospin&&(e.ov||0)<60)stripTyreSmoke(r,t,i*.4,.5,false,e.ov||0)
if(e.chute&&!u.chute){a.localToWorld(_sfA.copy(f._chuteA))
for(var b=0;b<(n?9:16);b++)o.emit(_sfA.x-Math.random()*2,.3+Math.random()*.6,_sfA.z+(Math.random()-.5)*2.4,c*.35+(Math.random()-.5)*4,.6+Math.random(),(Math.random()-.5)*3,1.6+Math.random(),.6,3.2,.6,.53,.42,.34,{drag:1.3,buoy:.2})}if(e.chute&&c>12&&Math.random()<t*10*i){a.localToWorld(_sfA.copy(f._chuteA))
o.emit(_sfA.x-1.5,.15,_sfA.z+(Math.random()-.5)*1.5,c*.5,.3,0,1.1,.5,2.2,.58,.52,.43,.18,{drag:1.5})}if(e.failed){var _=String(e.failKind||"rod"),g=/steam|cool|gasket|head/.test(_),R=/turbo|manifold|fire|rod/.test(_)
if(!u.failed){STRIP.failT=0
STRIP.shake=Math.max(STRIP.shake,.7)
a.localToWorld(_sfA.copy(f._eng))
for(b=0;b<(n?14:26);b++)s.emit(_sfA.x,_sfA.y,_sfA.z,c+(Math.random()-.5)*14,2+Math.random()*7,(Math.random()-.5)*14,.35+Math.random()*.3,.12,.05,1,.75,.35,1,{drag:.3,grav:22,fin:.01})
s.emit(_sfA.x,_sfA.y,_sfA.z,c,0,0,.1,2.5,3.5,1,.7,.4,1,{drag:0})
STRIP.flashI=Math.max(STRIP.flashI||0,10)
STRIP.flash.position.copy(_sfA)}STRIP.failT=(STRIP.failT||0)+t
var w=i*(STRIP.failT<4?1:.5)*t*30,S=Math.floor(w)+(Math.random()<w%1?1:0)
a.localToWorld(_sfA.copy(f._eng))
for(b=0;b<S;b++){var M=g?.86:.07+Math.random()*.05
o.emit(_sfA.x+(Math.random()-.5)*.6,_sfA.y+.2,_sfA.z+(Math.random()-.5)*.6,c*.25+(Math.random()-.5),1.4+Math.random()*1.5,(Math.random()-.5)*1.2,2.6+Math.random()*1.4,.9,4.5+Math.random()*2,M,M,M*1.04,g?.45:.62,{drag:.8,buoy:.5,fin:.05})}if(R&&STRIP.failT<5){var y=Math.round((n?3:6)*t*10*Math.max(.2,1-STRIP.failT/5))
for(b=0;b<y;b++)STRIP.fxFire.emit(_sfA.x+(Math.random()-.5)*.5,_sfA.y+Math.random()*.3,_sfA.z+(Math.random()-.5)*.5,c*.8,2.5+Math.random()*2.5,Math.random()-.5,.22+Math.random()*.15,.45,1.3,1,.38+Math.random()*.25,.08,.8,{drag:1.5,buoy:2,fin:.05,spin:3})
STRIP.flashI=Math.max(STRIP.flashI||0,2.5+Math.random()*2)
STRIP.flash.position.copy(_sfA)}}STRIP.flashI=(STRIP.flashI||0)*Math.exp(-t*24)
STRIP.flash.intensity=STRIP.flashI
if(p&&l==="staged"&&T>.02&&Math.random()<.55)stripFlames(r,T*(.4+Math.random()*.5),false,0)
o.step(t,STRIP_WIND)
STRIP.fxFire.step(t,STRIP_WIND)
s.step(t,STRIP_WIND)}function stripTreeLights(e){var t=STRIP.tree
if(!t)return
var a=e.tree||{},r=e.phase||"run",o=e.x||0,s=e.ox||0,n=!!e.race,i=!!STRIP.night
function l(e,a){var r=t.bulbs[e]
if(!r)return
r.material.emissiveIntensity=a?i?4:3.4:0
var o=t.halos[e]
if(o)o.visible=!!a}var c=function(e){return r!=="burnout"&&e>-1.2&&e<.9}
l("ppre",a.pre!=null?a.pre&&o<.9:c(o))
l("pstage",!!a.staged&&r!=="burnout"&&o<.4)
l("pa1",a.a1)
l("pa2",a.a2)
l("pa3",a.a3)
l("pg",a.green&&!e.foul)
l("pr",!!e.foul)
l("opre",n&&(a.opre!=null?a.opre&&s<.9:c(s)))
l("ostage",n&&!!(a.ostaged!=null?a.ostaged:a.staged)&&r!=="burnout"&&s<.4)
l("oa1",n&&a.a1)
l("oa2",n&&a.a2)
l("oa3",n&&a.a3)
l("og",n&&a.green&&!e.ofoul)
l("or",n&&!!e.ofoul)
if(e.otree){var f=e.otree
l("oa1",n&&f.a1)
l("oa2",n&&f.a2)
l("oa3",n&&f.a3)
l("og",n&&f.green&&!e.ofoul)}}function stripCrowd(e){var t=STRIP.crowd
if(!t)return
if(t.tier!==GFX)stripVenueTier()
STRIP.cheer=Math.max(0,STRIP.cheer-e*.28)
var a=STRIP.cheer
t.u.value.x=STRIP.t%600
t.u.value.y=a<.02?0:a
t.live=a>=.02||!!t.wave
if(a>1&&STRIP.fxAdd){var r=(a>1.8?70:35)*e,o=Math.floor(r)+(Math.random()<r%1?1:0)
while(o-- >0){var s=t.base[Math.random()*t.n|0]
STRIP.fxAdd.emit(s[0],s[1]+1,s[2]+.3,0,0,0,.16,.8,1.1,1,.97,.9,1,{drag:0,fin:.01})}}}function stripDusk(e){var t=e==null||!isFinite(+e)?1:clamp(+e,0,1),a=GFX==="lite",r=(STRIP.night?1:0)+":"+t.toFixed(3)
if(STRIP.duskK===r)return
STRIP.duskK=r
var o=STRIP.sky.material.uniforms,s=STRIP.night?Math.pow(1-t,1.15):0
STRIP.dusk=s
o.uDusk.value=s
STRIP_U.uHaze.value=!STRIP.night&&!a?1:0
STRIP_U.uCrowdLit.value=STRIP.night?.16+.06*(1-s):0
var n=STRIP.night?STRIP_HOR_N:STRIP_HOR
STRIP_U.uHorC.value.setRGB(n[0],n[1],n[2]).multiplyScalar(.9)
if(!STRIP.night)return
var i=STRIP_HOR_N,l=STRIP_HOR_D
STRIP.horLin=new THREE.Color(lerp(i[0],l[0],s),lerp(i[1],l[1],s),lerp(i[2],l[2],s))
STRIP.sunDir=s>.001?STRIP_DUSK_LIGHT:STRIP_MOON
STRIP.sun.color.set(10466006).lerp(new THREE.Color(16751196),s)
STRIP.sun.intensity=lerp(.14,.7,s)
STRIP.hemi.intensity=lerp(.1,.24,s)
STRIP.hemi.color.set(3819364).lerp(new THREE.Color(10127028),s)
if(STRIP.beamMesh)STRIP.mats.beam.opacity=.012*(1-.7*s)
var c=stripEnv(true,s>.45)
if(c)STRIP.scene.environment=c}function stripKeySpots(e,t){var a=STRIP.spots,r,o=[e,t&&t.visible?t:null]
for(r=0;r<2;r++){var s=a[r],n=o[r]
if(!s||!n)continue
var i=n.position.z>=0?1:-1
s.position.set(n.position.x+6,15,i*9.6)
s.target.position.set(n.position.x+.4,.4,n.position.z)
s.target.updateMatrixWorld()
s.angle=.27
s.penumbra=.75
s.distance=50
s.intensity=.95}}function stripCrowdLit(e){e.onBeforeCompile=function(e){e.uniforms.uCrowdLit=STRIP_U.uCrowdLit
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nuniform float uCrowdLit;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uCrowdLit;")}
e.customProgramCacheKey=function(){return"stripCrowdLit"}}function stripWave(e,t){var a=STRIP.crowd
if(!a||!a.u)return
a.u.value.z=e*24
a.u.value.w=t?0:1
if(t){a.live=true}}function stripPayoffs(e,t,a,r){var o=e.phase||"run",s=STRIP.crowd,n=GFX==="lite",i
STRIP_U.uTime.value=STRIP.t%600
var l=(e.burnout||o==="burnout")&&e.spin,c=STRIP_U.uShine.value
if(l){c.x=Math.min(1,c.x+t*.45)
if(e.race&&r&&r.visible&&Math.abs(r.position.x-a.position.x)<5)c.y=Math.min(1,c.y+t*.4)}STRIP_U.uRip.value+=((l?1:0)-STRIP_U.uRip.value)*Math.min(1,t*(l?4:.8))
if(STRIP.honour)STRIP.honourT=(STRIP.honourT||0)+t
if(o==="staged"&&STRIP.fx){var f=STRIP.fx.P
for(i=0;i<f.length;i++)if(f[i].s1>=4.5)f[i].t+=t*2}stripTitleDraw(false)
var u=STRIP.rn&&STRIP.rn.round,d=!!s&&(!!STRIP.honour||u==="FINAL"&&(o==="burnout"||o==="staged"))
if(s){if(d){s.wave=true
s.waveT=(s.waveT||0)+t
if(!n||(STRIP.waveSkip=!STRIP.waveSkip))stripWave(s.waveT,false)}else if(s.wave){s.wave=false
s.waveT=0
stripWave(0,true)}}if((STRIP.flashT||0)>0&&s&&STRIP.fxAdd){STRIP.flashT=Math.max(0,STRIP.flashT-t)
var p=(STRIP.honour?n?70:140:n?40:70)*t,h=Math.floor(p)+(Math.random()<p%1?1:0)
while(h-- >0){var m,v,T
if(Math.random()<.45){m=STRIP_Q-6+Math.random()*48
T=(Math.random()<.5?-1:1)*(8.4+Math.random()*1.2)
v=1.3+Math.random()*.6}else{var x=s.base[Math.random()*s.n|0]
m=x[0]
v=x[1]+1
T=x[2]+(x[2]<0?.3:-.3)}STRIP.fxAdd.emit(m,v,T,0,0,0,.14,.6,.85,1,.98,.93,1,{drag:0,fin:.01})}}}var STRIP_POSTS=[[12,1,7.2],[64,.7,7.2],[150,1.3,7.2],[262,1.3,7.2],[386,1.4,7.15],[480,1.4,7.2],[590,1.4,7.2],[700,1.5,7.2]]
var STRIP_PAN_X=26,STRIP_WALL_X=64,STRIP_FIN_X=386,_cw=new THREE.Vector3,_ct=new THREE.Vector3,_cr=new THREE.Vector3,_crt=new THREE.Vector3
function stripDirect(e,t,a,r){var o=e.phase||"run",s=Math.max(0,e.v||0),n=!!(e.race&&r&&r.visible)
var i=a.position.x,l=a.position.z,c=n?r.position.x:i,f=Math.max(i,c),u=Math.min(i,c),d=Math.abs(i-c)
var p=n&&d<45,h=p?(i+c)/2:i,m=p?0:l
if(e.tv&&!STRIP.post&&(o==="run"||o==="shutdown"||o==="done")){if(o!=="run"||d>22){p=false
h=i
m=l}var v=1-Math.exp(-5*t),T=p?d*.5:0
if(!/^post/.test(STRIP.shot||"")){STRIP.tvX=h-i
STRIP.tvW=T}STRIP.tvX+=(h-i-STRIP.tvX)*v
STRIP.tvW+=(T-STRIP.tvW)*v
trackCam(STRIP,STRIP_POSTS,_ct.set(i+STRIP.tvX,.9,m*.6),(2.5+STRIP.tvW*.75)*Math.max(1,1.35/(STRIP.cam.aspect||1)),t)
stripLens(camAim(STRIP,.22))
return}var x=STRIP.shot
if(e.failed)x="fail"
else if(o==="burnout")x="burnout"
else if(o==="staged")x="tree"
else if(o==="run"){if(x===null||x==="burnout"||x==="tree"||x==="board"||x==="shutdown"||x==="fail")x=STRIP.runT<.6&&f<25?"tree":f<STRIP_WALL_X-8?"wall":"chase"
if(x==="wall"&&(f>STRIP_WALL_X+16||STRIP.shot==="wall"&&STRIP.shotT>6))x="chase"
if((x==="wall"||x==="chase")&&f>=338)x="finish"}else if(o==="shutdown"){if(x!=="finish"&&x!=="shutdown"&&x!=="crowd")x="shutdown"
else if(x==="finish"&&(i>STRIP_Q+70||STRIP.shotT>2.4&&i>STRIP_Q+12))x=(STRIP.pb||STRIP.win)&&!STRIP.pbCut?"crowd":"shutdown"
else if(x==="crowd"&&(STRIP.pbCut>1||STRIP.shotT>(STRIP.win?2.8:STRIP.pb>1?2.3:1.7)))x="shutdown"}else if(o==="done"){x=x==="shutdown"&&STRIP.shotT<.8?"shutdown":"board"}if(STRIP.post)x=STRIP.post.seg
sceneCut(STRIP,x)
STRIP.shotT+=t
STRIP.cutT+=t
var E=STRIP.shotT,b=46,_=false,g=0,R=0,w
switch(x){case"burnout":_cw.set(-.7-Math.min(1.2,E*.1),.72,Math.min(6.9,l+4.4))
_ct.set(i-4.5,1.3,l-2.4)
b=40
break
case"tree":{var S=n?0:1.35,M=Math.min(4,E*.4)
_cw.set(-20+M,4.6,S)
_ct.set(2+M*.5,1.1,S*.3)
b=30
if(o==="run")STRIP.shake=Math.max(STRIP.shake,.3*Math.max(0,1-STRIP.runT/.8))
break}case"wall":{_cw.set(STRIP_WALL_X,.55,7.2)
var y=n&&d<12,A=STRIP_WALL_X-i,P=STRIP_WALL_X-c,L=!n||y||Math.abs(A)<=Math.abs(P)+8?a:r
var H=y?h:L.position.x,B=y?m:L.position.z
if(STRIP.snap||STRIP.wallX==null)STRIP.wallX=H
else STRIP.wallX+=(H-STRIP.wallX)*(1-Math.exp(-7*t))
STRIP.wallCar=y?null:L
STRIP.wallPair=y
_ct.set(STRIP.wallX+(STRIP.wallX<STRIP_WALL_X?1.2:-.6),.8,B*.6)
w=Math.max(2.5,_cw.distanceTo(_ct))
var I=3.4+(y?d*.5+1.5:0),O=Math.max(I/(w*Math.max(.3,STRIP.cam.aspect)),1.9/w)
b=clamp(2*Math.atan(O)*180/PI,12,74)
break}case"pan":_cw.set(STRIP_PAN_X,1.3,7.15)
_ct.set(h+1.4,.85,m*.6)
w=_cw.distanceTo(_ct)
b=clamp(2*Math.atan((4.6+(p?d*.5+2.5:0))/w)*180/PI,20,62)
break
case"chase":{_=true
var G=n&&d<28
g=G?u:i
var k=6.6+s*.06+(G?Math.min(12,d*.5):0),C=G?0:l
_cw.set(-k,2+s*.026+(G?d*.03:0),C+1.5+s*.022)
_ct.set((G?f-g:0)+5+s*.1,1,C*.7)
b=46+Math.min(12,s*.12)
R=5
STRIP.shake=Math.max(STRIP.shake,.05*Math.min(1,s/80))
break}case"finish":{_cw.set(STRIP_FIN_X,1.4,7.15)
var F=smoothstep(STRIP_FIN_X-4,STRIP_FIN_X+14,h)
_ct.set(lerp(STRIP_Q+18,h+3,F),lerp(3.6,.9,F),lerp(-1.5,m*.5,F))
w=_cw.distanceTo(_ct)
b=lerp(stripFitFov(36),clamp(2*Math.atan((4.8+(p?d*.5+2.5:0))/w)*180/PI,24,62),F)
break}case"shutdown":{_=true
var D=n&&d<10
g=D?u:i
var V=D?0:l,z=11+s*.04+(D?d*.3:0)
_cw.set(-z,3,6.6)
_ct.set((D?f-g:0)-3.2,1,V*.7)
b=stripFitFov(42,1.1)
R=4
break}case"board":{var U=Math.tan(deg(46)/2),N=Math.max(15.5/(U*Math.max(.3,STRIP.cam.aspect)),9.5/U)
_cw.set(STRIP_Q+26-N+Math.min(2,E*.7),3.2,0)
_ct.set(STRIP_Q+26,6.2,0)
b=46
break}case"boardup":{var X=STRIP.board.p.mesh,W=X.rotation.y,K=Math.tan(deg(30)/2),Y=Math.max(8.4*.6/(K*Math.max(.3,STRIP.cam.aspect)),4.2*.78/K)*(1.06-.06*smoothstep(0,1.6,E))
_cw.set(X.position.x+Math.sin(W)*Y,X.position.y-.7,X.position.z+Math.cos(W)*Y)
_ct.copy(X.position)
b=30
break}case"replay":{var q=STRIP.post,j=i-q.x0
if(q.angle==="nose"){_cw.set(q.x0+6.4+j*.74,.34,STRIP_LANE+3.4)
_ct.set(i+.4,.85,STRIP_LANE)
b=stripFitFov(30,1.25)}else{var Z=a.userData._tyres[0]
_sfA.copy(Z)
a.localToWorld(_sfA)
_cw.set(_sfA.x+2.4+j*.04,.3,_sfA.z+2.6)
_ct.set(_sfA.x+.2,.45,_sfA.z-.3)
b=stripFitFov(34,1.25)}break}case"honour":{var Q=smoothstep(0,4.6,E),J=smoothstep(.35,1,Q)
_cw.set(i-8.5+4*Q,1+6.4*Q,6.6+3.2*J)
_ct.set(i+1.6,.9+2.6*Q,-1.5-8*Q)
b=stripFitFov(46,1.2)
stripKeepIn(_sfD.set(i,.15,l),_sfB.set(i+.6,.7,l),b)
break}case"crowd":{if(!STRIP.pbCut)STRIP.pbCut=1
var $=smoothstep(0,2.3,E)
_cw.set(78-$*6,1.4+$*.5,2.4)
_ct.set(52-$*4,3.4,-13.5)
b=stripFitFov(40-$*5,1.2)
break}case"fail":{_=true
g=i
_cw.set(8.5+s*.04,1.5,l+4.2)
_ct.set(-3.5,1.2,l-.6)
b=50
R=8
STRIP.shake=Math.max(STRIP.shake,.16)
break}}if(_){if(STRIP.snap||!STRIP.relOn){_cr.copy(_cw)
_crt.copy(_ct)}else{var ee=1-Math.exp(-R*t)
_cr.lerp(_cw,ee)
_crt.lerp(_ct,ee)}_cw.copy(_cr)
_ct.copy(_crt)
_cw.x+=g
_ct.x+=g
STRIP.relOn=true}else STRIP.relOn=false
if(STRIP.snap){STRIP.fov=b
STRIP.snap=false}else STRIP.fov+=(b-STRIP.fov)*(1-Math.exp(-6*t))
STRIP.camPos.copy(_cw)
STRIP.camTgt.copy(_ct)
var te=1-smoothstep(0,.15,STRIP.cutT)
if(te>0)STRIP.camPos.addScaledVector(_sfD.subVectors(_cw,_ct),.06*te)
STRIP.shake*=Math.exp(-t*3.2)
stripLens(camAim(STRIP,.22))}function stripFitFov(e,t){var a=STRIP.cam?STRIP.cam.aspect:1
t=t||1.35
if(!(a>0)||a>=t)return e
return Math.min(78,2*Math.atan(Math.tan(deg(e)/2)*t/a)*180/PI)}var _kpCam=null,_kpT=new THREE.Vector3
function stripKeepIn(e,t,a){var r=_kpCam||(_kpCam=new THREE.PerspectiveCamera(46,1,.3,4200)),o=STRIP.band||0,s=STRIP.viewH||0,n=-1+(s>0?clamp(o/s,0,.3):0)+.1,i=.72
r.aspect=STRIP.cam?STRIP.cam.aspect:1
r.fov=a
r.updateProjectionMatrix()
r.position.copy(_cw)
function l(a){r.lookAt(_kpT.copy(_ct).lerp(t,a))
r.updateMatrixWorld(true)
var o=_mbA.copy(e).project(r),s=_mbB.copy(t).project(r)
return o.z<1&&o.y>=n&&Math.abs(s.x)<=i}if(l(0))return
var c=0,f=1
if(!l(1))return
for(var u=0;u<7;u++){var d=(c+f)/2
if(l(d))f=d
else c=d}_ct.lerp(t,f)}function stripBandRead(){var e=document.documentElement,t=canvasEl&&canvasEl.parentElement
STRIP.band=0
STRIP.bandShud=e.classList.contains("shud")
if(t&&e.classList.contains("onstrip")){try{var a=getComputedStyle(t)
STRIP.band=parseFloat(a.getPropertyValue(STRIP.bandShud?"--shud-h":"--striphud"))||parseFloat(a.getPropertyValue("--striphud"))||0}catch(e){}}}function stripLens(e){if(document.documentElement.classList.contains("shud")!==STRIP.bandShud)stripBandRead()
var t=STRIP.band||0,a=STRIP.viewH||0
if(!(t>0&&a>0))return
e.projectionMatrix.elements[9]=-clamp(t/a,0,.3)
e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}var STRIP_HEAT_SHADER={uniforms:{tDiffuse:{value:null},uC:{value:new THREE.Vector2(.5,.5)},uR:{value:new THREE.Vector2(.1,.1)},uAmt:{value:0},uT:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:["uniform sampler2D tDiffuse; uniform vec2 uC; uniform vec2 uR; uniform float uAmt; uniform float uT; varying vec2 vUv;","void main(){ vec2 d=(vUv-uC)/uR; float m=exp(-dot(d,d)*1.8)*smoothstep(-1.1,-0.3,d.y);"," vec2 o=vec2(sin(vUv.y*190.0+uT*23.0)+0.6*sin(vUv.x*97.0-uT*17.0), cos(vUv.x*150.0+uT*19.0)+0.5*sin(vUv.y*71.0+uT*13.0))*uAmt*m;"," gl_FragColor=texture2D(tDiffuse,vUv+o); }"].join("\n")}
var STRIP_BLUR_SHADER={uniforms:{tDiffuse:{value:null},uDir:{value:new THREE.Vector2(0,0)},uC:{value:new THREE.Vector2(.5,.5)},uR:{value:new THREE.Vector2(.2,.2)}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:["uniform sampler2D tDiffuse; uniform vec2 uDir; uniform vec2 uC; uniform vec2 uR; varying vec2 vUv;","void main(){ vec2 d=(vUv-uC)/uR; float m=smoothstep(0.55,1.35,length(d)); vec2 st=uDir*m; vec4 a=vec4(0.0);"," for(int i=0;i<9;i++){ a+=texture2D(tDiffuse, vUv+st*(float(i)/8.0-0.5)); }"," gl_FragColor=a/9.0; }"].join("\n")}
var _mbQ=new THREE.Quaternion,_mbA=new THREE.Vector3,_mbB=new THREE.Vector3
function stripBlur(e,t){var a=STRIP.blurPass,r=STRIP.cam
if(!r)return
if(STRIP.mbOk&&STRIP.shot==="wall"&&r.quaternion.angleTo(_mbQ)<1e-6)return
var o=!!a&&GFX!=="lite"&&STRIP.shot==="wall"&&STRIP.cutT>.05&&STRIP.mbOk&&t>0
if(o){_mbA.set(0,0,-60).applyQuaternion(_mbQ).add(r.position).project(r)
_mbB.set(0,0,-60).applyQuaternion(r.quaternion).add(r.position).project(r)
var s=1/45/Math.max(t,1/120),n=(_mbA.x-_mbB.x)*.5*s,i=(_mbA.y-_mbB.y)*.5*s,l=Math.sqrt(n*n+i*i)
if(l>.07){n*=.07/l
i*=.07/l
l=.07}o=l>.0025
if(o){a.uniforms.uDir.value.set(n,i)
var c=STRIP.cars.o,f=STRIP.wallPair&&c&&c.visible,u=STRIP.wallCar||e,d=0
if(f){_mbA.set(0,.75,0)
e.localToWorld(_mbA)
_mbB.set(0,.75,0)
c.localToWorld(_mbB)
_mbA.add(_mbB).multiplyScalar(.5)}else{_mbA.set(0,.75,0)
u.localToWorld(_mbA)}var p=Math.max(1,_mbA.distanceTo(r.position))
_mbA.project(r)
if(f){_mbB.project(r)
d=Math.abs(_mbB.x-_mbA.x)*.5}if(_mbA.z>1||Math.abs(_mbA.x)>1.05+d||Math.abs(_mbA.y)>1.05)o=false
var h=Math.min(1.1,3.6/(p*Math.tan(deg(r.fov)/2))*.5)
a.uniforms.uC.value.set(_mbA.x*.5+.5,_mbA.y*.5+.5)
a.uniforms.uR.value.set(h*1.5/r.aspect+d*.5,h*.7)}}if(a)a.enabled=o
_mbQ.copy(r.quaternion)
STRIP.mbOk=true}function stripComposer(){if(STRIP.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(STRIP.composer)
if(!a){try{var r=ultraRenderPass(STRIP.scene,STRIP.cam,"strip")
a=ultraComposerMark(fxComposer(r))
var o=new THREE.ShaderPass(STRIP_HEAT_SHADER)
o.enabled=false
a.addPass(o)
STRIP.heatPass=o
var s=new THREE.ShaderPass(STRIP_BLUR_SHADER)
s.enabled=false
a.addPass(s)
STRIP.blurPass=s
var n=fxBloom(.3,.4,.9)
a.addPass(n)
STRIP.bloom=n
fxFinish(a,n)
STRIP.composer=a
STRIP.cSize=""}catch(e){STRIP.composer=false
return null}}var i=e.x+"x"+e.y+"@"+t
if(STRIP.cSize!==i){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
STRIP.cSize=i}var l=!!STRIP.night,c=STRIP.bloom
c.strength=l?.6:.3
c.threshold=l?.72:.9
c.radius=l?.5:.4
return a}function stripHeat(e,t){var a=STRIP.heatPass
if(!a)return
var r=e.v||0,o=e.phase||"run"
if(GFX==="lite"||r<22||o!=="run"&&o!=="shutdown"||STRIP.shot==="tree"||e.failed){a.enabled=false
return}t.localToWorld(_sfA.set((t.userData._bbMinX||-2.3)-1.6,.9,0))
var s=STRIP.cam
var n=_sfA.distanceTo(s.position)
_sfA.project(s)
if(_sfA.z>1||Math.abs(_sfA.x)>1.3||Math.abs(_sfA.y)>1.3){a.enabled=false
return}var i=2.2/(n*Math.tan(deg(s.fov)/2))*.5
a.enabled=true
a.uniforms.uC.value.set(_sfA.x*.5+.5,_sfA.y*.5+.5)
a.uniforms.uR.value.set(i*1.6/s.aspect,i)
a.uniforms.uAmt.value=.0013*smoothstep(22,70,r)*clamp(8/Math.max(4,n),.3,1)
a.uniforms.uT.value=STRIP.t}function stripHatHeat(e,t){var a=STRIP.composer,r=t&&t.userData,o=STRIP.hatPass,s=e.phase||"run"
var n=r&&r._hat&&r.hw&&r.hw.asp!=="na"?1:.55
if(!a||GFX==="lite"||!r||!r._hat||!r.hw||s==="done"||e.failed||STRIP.shot==="tree"){if(o)o.enabled=false
return}if(o===false)return
if(!o){try{o=new THREE.ShaderPass(STRIP_HEAT_SHADER)
var i=a.passes.indexOf(STRIP.heatPass)
a.passes.splice(i>=0?i+1:1,0,o)
o.enabled=false
STRIP.hatPass=o}catch(e){STRIP.hatPass=false
return}}var l=STRIP.cam
t.localToWorld(_sfA.copy(r._hat))
_sfA.y+=.32
var c=_sfA.distanceTo(l.position)
_sfA.project(l)
if(_sfA.z>1||Math.abs(_sfA.x)>1.2||Math.abs(_sfA.y)>1.2||c>60){o.enabled=false
return}var f=e.redline>0?clamp((e.rpm||0)/e.redline,.25,1):.6,u=(n>=1?.55:.45)/(c*Math.tan(deg(l.fov)/2))
o.enabled=true
o.uniforms.uC.value.set(_sfA.x*.5+.5,_sfA.y*.5+.5)
o.uniforms.uR.value.set(u*1.1/l.aspect,u)
o.uniforms.uAmt.value=(n>=1?.003:.0019)*(GFX==="ultra"?1.25:1)*n*f*clamp(6/Math.max(3,c),.25,1)
o.uniforms.uT.value=STRIP.t*1.3}var _flV=new THREE.Vector3,_flC=new THREE.Color
function stripFxLight(){var e=STRIP.fx,t=STRIP.cam
if(!e||!e.opt||!e.opt.lit||!t)return
var a=e.mat.uniforms,r=t.matrixWorldInverse,o
t.updateMatrixWorld()
r.copy(t.matrixWorld).invert()
a.uKeyV.value.copy(STRIP.sunDir).normalize().transformDirection(r)
a.uKeyC.value.copy(STRIP.sun.color).multiplyScalar(STRIP.sun.intensity*.6)
var s=STRIP.flood
_flV.copy(s.position).sub(s.target.position).normalize()
a.uFillV.value.copy(_flV).transformDirection(r)
a.uFillC.value.copy(s.color).multiplyScalar(s.intensity*.75)
var n=STRIP.hemi
a.uAmbC.value.copy(n.color).multiplyScalar(n.intensity*2.5)
if(STRIP.night){a.uAmbC.value.r+=.025
a.uAmbC.value.g+=.03
a.uAmbC.value.b+=.04}var i=a.uPtR.value
for(o=0;o<3;o++){var l=STRIP.spots[o]
if(l&&STRIP.night){a.uPtP.value[o].copy(l.position).applyMatrix4(r)
a.uPtC.value[o].copy(l.color).multiplyScalar(l.intensity*.42)
i.setComponent(o,Math.max(20,(l.position.y||15)*2.4))}else a.uPtC.value[o].setRGB(0,0,0)}var c=STRIP.flash
if(c&&c.intensity>.02){a.uPtP.value[3].copy(c.position).applyMatrix4(r)
a.uPtC.value[3].copy(c.color).multiplyScalar(Math.min(4,c.intensity*.14))
i.w=7}else a.uPtC.value[3].setRGB(0,0,0)}function stripRender(){var e=STRIP.scene,t=STRIP.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?stripComposer():null
if(a)e.fog.color.copy(STRIP.horLin)
else e.fog.color.copy(STRIP.horLin).convertLinearToSRGB()
STRIP.sky.position.copy(t.position);[STRIP.fx,STRIP.fxFire,STRIP.fxAdd].forEach(function(e){if(e)e.mat.uniforms.uFog.value.copy(STRIP.horLin)})
stripFxLight()
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=STRIP.exposure
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
var n=a&&a.passes[0]
if(n&&n.ultraAO)n.reuse=evGovAO()
if(a)a.render()
else renderer.render(e,t)
if(n)n.reuse=false
STRIP.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX}
o.autoReset=s
renderer.toneMappingExposure=r}function stripReset(){if(STRIP.fx)STRIP.fx.clear()
if(STRIP.fxFire)STRIP.fxFire.clear()
if(STRIP.fxAdd)STRIP.fxAdd.clear()
if(STRIP.marks){STRIP.marks.n=0
STRIP.marks.i=0
STRIP.marks.mesh.count=0}STRIP.shot=null
STRIP.prev={}
STRIP.tm=null
STRIP.shake=0
STRIP.flashI=0
if(STRIP.flash)STRIP.flash.intensity=0
if(STRIP.heatPass)STRIP.heatPass.enabled=false
STRIP.cheer=0
STRIP.pb=0
STRIP.pbCut=0
if(STRIP.crowd&&STRIP.crowd.live)stripCrowd(0)
STRIP.win=0
STRIP.rn=null
STRIP.wonFx=0
STRIP.flashT=0
STRIP.honour=0
STRIP.honourT=0
STRIP_U.uShine.value.set(0,0)
STRIP_U.uRip.value=0
if(STRIP.crowd&&STRIP.crowd.wave){STRIP.crowd.wave=false
stripWave(0,true)
stripCrowd(0)}["p","o"].forEach(function(e){var t=STRIP.cars[e]
if(t){t.userData._markLast=[]}})}function stripRec(e,t){if(t==="burnout"||t==="staged"){STRIP.recPre=e
return}if(t!=="run")return
if(STRIP.prev.phase!=="run"){STRIP.rec=[]
if(STRIP.recPre&&STRIP.recPre.phase==="staged")STRIP.rec.push({t:-.45,o:STRIP.recPre})}if(STRIP.rec&&STRIP.runT<=1.7)STRIP.rec.push({t:STRIP.runT,o:e})}var STRIP_RP_NUM=["x","v","ox","ov","acc","oacc","lift","olift","tyreTemp","boost","rpm"]
function stripRecAt(e){var t=STRIP.rec,a=0
while(a<t.length-2&&t[a+1].t<=e)a++
var r=t[a],o=t[Math.min(t.length-1,a+1)],s=o.t>r.t?clamp((e-r.t)/(o.t-r.t),0,1):0,n=Object.assign({},r.o)
if(o!==r&&o.o.phase==="run"&&r.o.phase==="run")STRIP_RP_NUM.forEach(function(e){var t=r.o[e],a=o.o[e]
if(typeof t==="number"&&typeof a==="number")n[e]=t+(a-t)*s})
n.phase=r.o.phase
n.chute=false
n.brake=false
return n}function stripPostStart(e){var t=STRIP.cars.p,a=STRIP.cars.o
if(!t||e.failed||!STRIP.board)return
var r=STRIP.rec||[],o=r.filter(function(e){return e.o.phase==="run"}),s=o.length>=2&&o[o.length-1].t>=.35&&!o.some(function(e){return e.o.failed})
var n=0
o.forEach(function(e){n=Math.max(n,e.o.lift||0)})
var i=t.userData.meta||{}
STRIP.post={seg:"boardup",t:0,o:e,px:t.position.x,ox:a?a.position.x:0,ov:!!(a&&a.visible),replay:s,honourDone:false,last:performance.now(),t0:-.3,t1:s?Math.min(1.25,o[o.length-1].t):0,x0:r.length?r[0].o.x||0:0,angle:n>=1||(i.maxPitch||0)>.09?"nose":"tyre",roll:-1,lit:false}
if(STRIP.blurPass)STRIP.blurPass.enabled=false
if(STRIP.heatPass)STRIP.heatPass.enabled=false
stripPostCap("")}function stripPostCap(e){var t=typeof document!=="undefined"&&document.getElementById("stripCap")
if(!t)return
if(t.dataset.t===e)return
t.dataset.t=e
t.hidden=!e
t.innerHTML=e}function stripRollNum(e,t,a,r){if(e==null)return e
var o=(+e).toFixed(t),s="",n=0,i=Math.floor(a/.06)
for(var l=0;l<o.length;l++){var c=o[l]
if(c<"0"||c>"9"){s+=c
continue}var f=.12+n*.16+r*.05
n++
if(a>=f)s+=c
else{var u=Math.sin((i+1)*12.9898+l*78.233+r*37.7)*43758.5453
s+=String(Math.floor((u-Math.floor(u))*10))}}return+s}function stripPostBoard(e){var t=STRIP.boardD,a=STRIP.post
if(!t||!STRIP.board)return
var r=e>=1.05,o=r?-2:Math.floor(e/.06)
if(o===a.roll)return
a.roll=o
var s={};["p","o"].forEach(function(a,o){var n=t[a]
if(!n){s[a]=n
return}var i=Object.assign({},n)
if(!r){i.et=stripRollNum(n.et,3,e,o)
i.mph=stripRollNum(n.mph,2,e,o)
i.rt=stripRollNum(n.rt,3,e,o)
i.win=false
i.pb=0}s[a]=i})
stripBoardDraw(s,true)
if(r){var n=t.o&&!t.o.off
if(n){["p","o"].forEach(function(e){var a=t[e],r=STRIP.board[e]
if(!a||a.win||a.foul||a.off)return
var o=r.cv.getContext("2d")
o.beginPath()
o.arc(468,36,17,0,TAU)
o.fillStyle="#ff3b30"
o.fill()
o.fillStyle="#ff3b30"
o.font="700 28px 'Chakra Petch','Arial Narrow',Arial,sans-serif"
o.textAlign="right"
o.textBaseline="middle"
o.fillText("LOSS",440,37)
r.tex.needsUpdate=true
r.key=""})}if(t.p&&t.p.win)STRIP.cheer=Math.max(STRIP.cheer,1.4)
STRIP.shake=Math.max(STRIP.shake,.12)}}function stripPostEnter(e){var t=STRIP.post,a=STRIP.cars.p,r=STRIP.cars.o
t.seg=e
t.t=0
if(e==="replay"){t.mk=STRIP.marks?{i:STRIP.marks.i,n:STRIP.marks.n}:null
t.prev=STRIP.prev;[STRIP.fx,STRIP.fxFire,STRIP.fxAdd].forEach(function(e){if(e)e.clear()});[a,r].forEach(function(e){var t=e&&e.userData.anim
if(t){t.pitch=t.sus=t.pv=t.fly=t.fv=t.lf=t.ac=t.hold=0
t.sq=0
t.sqv=0}})
stripPostCap("<b>REPLAY</b><span>tap to skip</span>")}else if(e==="honour"){t.honourDone=true
if(r)r.visible=false
STRIP.cheer=Math.max(STRIP.cheer,2.4)
stripPostCap("<b>LAP OF HONOUR</b><span>tap to skip</span>")}else stripPostCap("")
if(e==="board")stripPostBoard(9)}function stripPostLeave(){var e=STRIP.post,t=STRIP.cars.p,a=STRIP.cars.o
if(!e)return
if(e.seg==="replay"||e.seg==="honour"){[STRIP.fx,STRIP.fxFire,STRIP.fxAdd].forEach(function(e){if(e)e.clear()})
if(e.mk&&STRIP.marks){STRIP.marks.i=e.mk.i
STRIP.marks.n=e.mk.n
STRIP.marks.mesh.count=e.mk.n}if(e.prev)STRIP.prev=e.prev
t.position.x=e.px
if(a){a.position.x=e.ox
a.visible=e.ov}var r=Object.assign({},e.o,{v:0,ov:0,acc:0,oacc:0,lift:0,olift:0,spin:false,ospin:false,shifting:false,oshifting:false,chute:false,ochute:false})
if(typeof stripCarAnim==="function"){stripCarAnim(t,r,0,true)
if(a&&a.visible)stripCarAnim(a,r,0,false)}t.updateMatrixWorld(true)
if(a)a.updateMatrixWorld(true)}}function stripPostNext(){var e=STRIP.post,t=["boardup","replay","honour","board"],a=t.indexOf(e.seg)+1
while(a<t.length&&(t[a]==="replay"&&!e.replay||t[a]==="honour"&&(!STRIP.honour||e.honourDone)))a++
stripPostLeave()
stripPostEnter(t[Math.min(a,t.length-1)])}var STRIP_POST_LEN={boardup:1.6,replay:3,honour:4.6,board:1.2}
function stripPostStep(){var e=STRIP.post,t=STRIP.cars.p,a=STRIP.cars.o
if(!e||!t)return
var r=performance.now(),o=clamp((r-e.last)/1e3,0,.1)
e.last=r
e.t+=o
if(e.seg!=="board"&&e.t>=STRIP_POST_LEN[e.seg])stripPostNext()
else if(e.seg==="board"&&STRIP.honour&&!e.honourDone&&e.t<.3)stripPostNext()
var s=e.seg,n=e.t,i=e.o,l=o
if(s==="boardup")stripPostBoard(n)
if(s==="replay"){l=o*(e.t1-e.t0)/STRIP_POST_LEN.replay
var c=e.t0+(e.t1-e.t0)*clamp(n/STRIP_POST_LEN.replay,0,1)
i=stripRecAt(c)
t.position.x=i.x||0
if(a&&a.visible)a.position.x=i.ox||0
if(typeof stripCarAnim==="function"){stripCarAnim(t,i,l,true)
if(a&&a.visible)stripCarAnim(a,i,l,false)}t.updateMatrixWorld(true)
if(a)a.updateMatrixWorld(true)
var f=STRIP.marks?{i:STRIP.marks.i,n:STRIP.marks.n}:null
STRIP.t+=l
stripEffects(i,l,t,a)
stripTreeLights(i)
if(f){STRIP.marks.i=f.i
STRIP.marks.n=f.n
STRIP.marks.mesh.count=f.n}STRIP.prev={phase:i.phase,chute:false,shifting:!!i.shifting,failed:!!i.failed}}else if(s==="honour"){var u=6.2
t.position.x=16+u*n
i=Object.assign({},e.o,{x:t.position.x,v:u,acc:0,lift:0,spin:false,shifting:false,chute:false,brake:false,burnout:false,race:false,phase:"done"})
if(typeof stripCarAnim==="function")stripCarAnim(t,i,o,true)
t.updateMatrixWorld(true)
STRIP.cheer=Math.max(STRIP.cheer,2.2)
STRIP.t+=o
stripEffects(i,o,t,a)}else{STRIP.t+=o;[STRIP.fx,STRIP.fxFire,STRIP.fxAdd].forEach(function(e){if(e)e.step(o,STRIP_WIND)})}if(s!=="replay"&&typeof stripPayoffs==="function")stripPayoffs(i,o,t,a)
stripCrowd(l)
stripDirect(i,o,t,a)
if(STRIP.blurPass)STRIP.blurPass.enabled=false
if(STRIP.heatPass)STRIP.heatPass.enabled=false
if(STRIP.hatPass)STRIP.hatPass.enabled=false}function stripPostEnd(){if(!STRIP.post)return
stripPostLeave()
STRIP.post=null
stripPostCap("")}function stripPostLeft(){var e=STRIP.post
if(!e)return 0
var t=["boardup","replay","honour","board"],a=0,r=t.indexOf(e.seg)
for(var o=r;o<t.length;o++){var s=t[o]
if(o>r&&(s==="replay"&&!e.replay||s==="honour"&&(!STRIP.honour||e.honourDone)))continue
a+=STRIP_POST_LEN[s]-(o===r?e.t:0)}return Math.max(0,a)}function stripUpdate(e,t,a){if(!STRIP.built)buildStripScene()
var r=STRIP.scene
STRIP.t+=t
if(a===undefined)a=t
if(STRIP.tier!==GFX||STRIP.night!==!!e.night)stripSetNight(!!e.night)
stripDusk(e.nightK)
stripGlare()
var o=STRIP.cars,s=e.hw===o.hwRef?o.hwK:e.hw?JSON.stringify(e.hw):"",n=e.opp===o.opRef?o.opK:e.opp?JSON.stringify(e.opp):"",i=s||n?GFX==="lite":false
o.hwRef=e.hw
o.hwK=s
o.opRef=e.opp
o.opK=n
if(e.body&&(!STRIP.cars.p||STRIP.cars.p.userData.body!==e.body||STRIP.cars.pcolor!==e.color||STRIP.cars.ptyre!==e.tyreIn||o.bHw!==s||o.bOp!==n||o.bLite!==i||o.bWb!==!!e.wbar||o.bSh!==SCB.n)){if(STRIP.cars.p)r.remove(STRIP.cars.p)
if(STRIP.cars.o)r.remove(STRIP.cars.o)
STRIP.cars.p=stripCar(e.body,e.color||10693158,e.tyreIn,e.hw)
if(e.wbar&&!STRIP.cars.p.userData.meta.bars)stripAddBars(STRIP.cars.p)
stripCarMeta(STRIP.cars.p)
stripContact(STRIP.cars.p)
STRIP.cars.p.position.z=STRIP_LANE
r.add(STRIP.cars.p)
STRIP.cars.pcolor=e.color
STRIP.cars.ptyre=e.tyreIn
var l=e.opp||{}
STRIP.cars.o=stripCar(l.body||e.body,l.color!=null?l.color:3817286,l.tyreIn||(l.body&&l.body!==e.body?undefined:e.tyreIn),l.hw)
if(e.wbar&&!STRIP.cars.o.userData.meta.bars)stripAddBars(STRIP.cars.o)
stripCarMeta(STRIP.cars.o)
stripContact(STRIP.cars.o)
STRIP.cars.o.position.z=-STRIP_LANE
STRIP.cars.o.visible=!!e.race
r.add(STRIP.cars.o)
o.bHw=s
o.bOp=n
o.bLite=i
o.bWb=!!e.wbar
o.bSh=SCB.n}var c=STRIP.cars.p,f=STRIP.cars.o
if(!c)return
stripLivery(c)
var u=e.phase||"run",d=e.v||0
c.position.x=e.x||0
c.position.z=STRIP_LANE
if(f){f.visible=!!e.race
f.position.x=e.ox||0
f.position.z=-STRIP_LANE}if(u==="run"&&STRIP.prev.phase!=="run"){STRIP.runT=0
STRIP.cheer=Math.max(STRIP.cheer,1)}stripRec(e,u)
if(u==="run")STRIP.runT+=t
if(typeof stripCarAnim==="function"){stripCarAnim(c,e,t,true)
if(f&&f.visible)stripCarAnim(f,e,t,false)}else{var p=(e.spin&&d<5?40:d)/Math.max(.1,c.userData.rr)
c.userData.wheels.forEach(function(e){e.rotation.y-=p*t})
if(f)f.userData.wheels.forEach(function(a){a.rotation.y-=(e.ov||0)/Math.max(.1,f.userData.rr)*t})
var h=e.acc||0
c.rotation.z=-clamp(h*.012,-.02,.1)*(c.userData.body==="street"?.5:1)
if(c.userData.chute)c.userData.chute.visible=!!e.chute
if(f&&f.userData.chute)f.userData.chute.visible=!!e.chute&&(e.ox||0)>402}c.updateMatrixWorld(true)
if(f)f.updateMatrixWorld(true)
stripTiming(e,a)
stripEffects(e,t,c,f)
stripN2O(e,t,c)
stripTreeLights(e)
stripPayoffs(e,t,c,f)
stripCrowd(t)
stripDirect(e,t,c,f)
stripHeat(e,c)
stripHatHeat(e,c)
stripBlur(c,t)
var m=_sfB.copy(STRIP.camPos).lerp(STRIP.camTgt,.62)
m.y=0
var v=STRIP.sun
v.position.copy(m).addScaledVector(STRIP.sunDir,130)
v.target.position.copy(m)
v.target.updateMatrixWorld()
if(STRIP.flood.intensity>0){STRIP.flood.position.set(m.x-30,60,40)
STRIP.flood.target.position.copy(m)
STRIP.flood.target.updateMatrixWorld()}if(STRIP.spots.length){var T=STRIP.poles.slice().sort(function(e,t){return Math.abs(e.x-m.x-4)-Math.abs(t.x-m.x-4)})
STRIP.spots.forEach(function(e,t){var a=T[t]
if(!a)return
e.position.copy(a)
e.target.position.set(a.x+8,0,a.z*.15)
e.target.updateMatrixWorld()})
stripKeySpots(c,f)}STRIP.prev={phase:u,chute:!!e.chute,shifting:!!e.shifting,failed:!!e.failed}}var PITS_LIFT=.22,_ptA=new THREE.Vector3,_ptB=new THREE.Vector3,_ptC=new THREE.Color
function pitsBuild(e,t,a,r,o){var s=STRIP.scene
STRIP.scene=o
var n=e.build(t,a,r)
STRIP.scene=s
return n}function pitsMats(){var e=PITS.mats
if(e.solid)return e
var t=sc_env()
e.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82})
e.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.7})
if(t){e.metal.envMap=t
e.metal.envMapIntensity=.5}e.glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})
var a=newCanvas(256,256),r=a.getContext("2d"),o
r.fillStyle="#2b2c2e"
r.fillRect(0,0,256,256)
for(o=0;o<2600;o++){var s=30+Math.random()*40|0
r.fillStyle="rgba("+s+","+s+","+(s+2)+","+(.35+Math.random()*.5)+")"
r.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}for(o=0;o<5;o++){var n=Math.random()*256,i=Math.random()*256,l=10+Math.random()*26,c=r.createRadialGradient(n,i,0,n,i,l)
c.addColorStop(0,"rgba(8,8,10,0.45)")
c.addColorStop(1,"rgba(8,8,10,0)")
r.fillStyle=c
r.fillRect(n-l,i-l,2*l,2*l)}var f=new THREE.CanvasTexture(a)
f.wrapS=f.wrapT=THREE.RepeatWrapping
f.repeat.set(30,30)
f.encoding=THREE.sRGBEncoding
f.anisotropy=4
e.ground=stripMapMat(new THREE.MeshStandardMaterial({map:f,roughness:.92}),ROAD_GLSL_ASPH,"pits_floor",.8)
a=newCanvas(1024,256)
r=a.getContext("2d")
var u=r.createLinearGradient(0,0,0,256)
u.addColorStop(0,"#25303f")
u.addColorStop(1,"#141a23")
r.fillStyle=u
r.fillRect(0,0,1024,256)
r.fillStyle="#e5562b"
r.beginPath()
r.moveTo(0,212)
r.bezierCurveTo(300,204,620,190,1024,180)
r.lineTo(1024,200)
r.bezierCurveTo(620,210,300,224,0,234)
r.fill()
r.fillStyle="#f2a33a"
r.beginPath()
r.moveTo(0,242)
r.bezierCurveTo(320,236,620,222,1024,208)
r.lineTo(1024,214)
r.bezierCurveTo(620,228,320,242,0,248)
r.fill()
r.fillStyle="#f4efe2"
r.font="bold 64px 'Chakra Petch','Barlow Condensed','Arial Narrow',sans-serif"
r.fillText("PRAIRIE ENGINE WORKS",40,146)
r.fillStyle="#9fb0c4"
r.font="600 26px 'Barlow Condensed','Arial Narrow',sans-serif"
r.fillText("RACE ENGINES · DYNO · DRAG",44,182)
r.strokeStyle="rgba(255,255,255,0.18)"
r.lineWidth=3
r.strokeRect(842,30,120,206)
f=new THREE.CanvasTexture(a)
f.encoding=THREE.sRGBEncoding
f.anisotropy=4
e.side=new THREE.MeshStandardMaterial({map:f,roughness:.45,metalness:.15})
if(t){e.side.envMap=t
e.side.envMapIntensity=.35}return e}function pitsSky(e){var t=function(t,a){return new THREE.Color(t).lerp(new THREE.Color(a),e)}
var a=t(2764629,263691),r=t(9065062,725016),o=t(15303999,1712430)
if(!PITS.bg){var s=newCanvas(4,256)
PITS.bg=new THREE.CanvasTexture(s)
PITS.bg.encoding=THREE.sRGBEncoding}var n=PITS.bg.image.getContext("2d"),i=n.createLinearGradient(0,0,0,256)
i.addColorStop(0,"#"+a.getHexString())
i.addColorStop(.55,"#"+r.getHexString())
i.addColorStop(.82,"#"+o.getHexString())
i.addColorStop(1,"#"+o.getHexString())
n.fillStyle=i
n.fillRect(0,0,4,256)
PITS.bg.needsUpdate=true
return o}var PITS_POSE={lean:{hip:.92,lean0:-.55,legs:[[[-.1,.92,0],[-.115,.5,-.03],[-.13,.11,0]],[[.1,.92,0],[.115,.5,-.03],[.13,.11,0]]],arms:[[[-.2,.44,0],[-.24,.22,-.15],[-.19,.11,-.38]],[[.2,.44,0],[.24,.22,-.15],[.19,.11,-.38]]]},kneel:{hip:.52,lean0:-.18,legs:[[[-.11,.52,0],[-.12,.52,-.42],[-.12,.11,-.38]],[[.11,.52,0],[.12,.08,.05],[.12,.09,.46],[.12,.03,.66]]],arms:[[[-.2,.44,0],[-.25,.21,-.1],[-.13,.23,-.35]],[[.2,.44,0],[.25,.2,-.12],[.12,.2,-.38]]],gauge:true}}
var _pcY=new THREE.Vector3(0,1,0),_pcD=new THREE.Vector3,_pcQ=new THREE.Quaternion,_pcE=new THREE.Euler
function pitsLimb(e,t,a,r,o,s){_pcD.set(a[0]-t[0],a[1]-t[1],a[2]-t[2])
var n=_pcD.length()
_pcQ.setFromUnitVectors(_pcY,_pcD.multiplyScalar(1/n))
_pcE.setFromQuaternion(_pcQ)
e.add("s",s||"taper",[(t[0]+a[0])/2,(t[1]+a[1])/2,(t[2]+a[2])/2],[2*r,n,2*r],o,[_pcE.x,_pcE.y,_pcE.z])}function pitsBall(e,t,a,r,o,s,n){e.add("s","sph",t,[2*a*(o||1),2*a*(s||1),2*a*(n||1)],r)}function pitsLerp(e,t,a){return[e[0]+(t[0]-e[0])*a,e[1]+(t[1]-e[1])*a,e[2]+(t[2]-e[2])*a]}function pitsPerson(e,t,a){var r=pitsMats(),o=new THREE.Group,s=new THREE.Group,n=PITS_POSE[t]||PITS_POSE.lean,i
var l=2831426,c=12817012,f=1382171,u=2760728,d=1118481,p=2500652,h=a||16052194
var m=new StripBatch,v=new StripBatch,T=n.hip
pitsBall(m,[0,T-.02,.01],.17,l,1.05,.62,.72)
m.box("s",.095,T-.11,.115,.08,.13,.012,11740702)
for(i=0;i<2;i++){var x=n.legs[i],E=x[0],b=x[1],_=x[2]
pitsLimb(m,E,b,.085,l)
pitsBall(m,b,.07,l)
pitsLimb(m,b,_,.068,l)
if(x[3]){pitsBall(m,b,.075,3817286,1,.8,1)
pitsLimb(m,_,x[3],.06,u,"box")
pitsBall(m,x[3],.058,d,1,.8,1)}else{var g=_[0],R=_[2]
m.add("s","cyl",[g,_[1]+.02,R],[.13,.1,.13],u)
m.box("s",g,.075,R-.04,.115,.1,.2,u)
pitsBall(m,[g,.07,R-.14],.06,u,1,.85,1.25)
m.box("s",g,.02,R-.05,.125,.04,.3,d)}}v.add("s","cyl",[0,.02,0],[.345,.06,.215],1842204)
v.box("s",0,.02,-.108,.05,.04,.012,10133156)
v.add("s","taper",[0,.25,0],[.36,.44,.22],e,[0,0,PI])
pitsBall(v,[0,.44,0],.22,e,1,.45,.55)
v.add("s","cyl",[0,.32,0],[.37,.05,.228],h)
v.add("s","cyl",[0,.53,0],[.15,.04,.13],h)
v.box("s",.075,.4,-.118,.08,.035,.01,16052194)
v.add("s","cyl",[0,.58,0],[.1,.1,.1],c)
pitsBall(v,[0,.705,0],.11,c,.86,1.04,.95)
pitsBall(v,[0,.69,-.105],.02,c,.9,1.3,1)
pitsBall(v,[-.094,.7,.01],.022,c,.6,1.1,.9)
pitsBall(v,[.094,.7,.01],.022,c,.6,1.1,.9)
pitsBall(v,[0,.765,.005],.104,f,1,.68,1.06)
v.add("s","box",[0,.765,-.14],[.17,.016,.12],f,[-.12,0,0])
pitsBall(v,[0,.8,-.098],.016,h,1,1,.5)
for(i=0;i<2;i++){var w=n.arms[i],S=w[0],M=w[1],y=w[2],A=pitsLerp(S,M,.55)
pitsBall(v,S,.07,e)
pitsLimb(v,S,A,.064,e,"cyl")
pitsLimb(v,pitsLerp(S,M,.5),pitsLerp(S,M,.6),.067,h,"cyl")
pitsLimb(v,A,M,.047,c)
pitsBall(v,M,.042,c)
pitsLimb(v,M,y,.043,c)
var P=pitsLerp(M,y,1.18)
pitsBall(v,P,.045,p,.9,.75,1.35)
pitsLimb(v,pitsLerp(M,y,.92),pitsLerp(M,y,1.02),.047,p,"cyl")}if(n.gauge){var L=n.arms[1][2],H=n.arms[1][1],B=pitsLerp(H,L,1.3)
v.add("s","cyl",[B[0],B[1]+.03,B[2]],[.07,.025,.07],14210764,[PI/2-.3,0,0])
pitsLimb(v,B,pitsLerp(H,L,1.6),.008,10133156,"cyl")}pitsBuild(m,"s",r.solid,true,o)
s.position.y=T
pitsBuild(v,"s",r.solid,true,s)
o.add(s)
o.userData={up:s,pose:t,lean0:n.lean0,ph:Math.random()*6}
s.rotation.x=o.userData.lean0
return o}var PITS_CREW3D={}
function pitsCrew3d(e,t){if(GFX==="lite")return
if(!THREE.GLTFLoader){if(window.__pewPost)window.__pewPost(function(a){if(a&&THREE.GLTFLoader)pitsCrew3d(e,t)})
return}modelGet("crew",function(a){if(PITS.crew.indexOf(e)<0||GFX==="lite")return
var r=PITS_CREW3D[t]
if(!r){var o=a.getObjectByName(t),s=a.getObjectByName(t+"_hips"),n=a.getObjectByName(t+"_spine")
if(!o||!s||!n)return
var i=new THREE.Group,l=new THREE.Group
l.rotation.y=PI
l.add(o)
l.add(s)
i.add(l)
o.traverse(function(e){if(e.isMesh){e.frustumCulled=false
e.castShadow=true
e.receiveShadow=true}})
r=PITS_CREW3D[t]={w:i,spine:n}}e.children.forEach(function(e){if(e!==r.w)e.visible=false})
e.add(r.w)
e.userData.spine=r.spine
PITS.dirty=2})}function buildPitsScene(){var e=new THREE.Scene
PITS.scene=e
PITS.tier=GFX
var t=pitsMats(),a=new StripBatch,r,o
e.background=PITS.bg||null
e.fog=new THREE.Fog(1712430,22,95)
PITS.hemi=new THREE.HemisphereLight(8425648,2761756,.4)
e.add(PITS.hemi)
var s=new THREE.DirectionalLight(10466520,.35)
s.position.set(-20,30,-25)
e.add(s)
PITS.moon=s
PITS.lamp=new THREE.PointLight(16767400,1.5,15,2)
PITS.lamp.position.set(0,2.85,.2)
e.add(PITS.lamp)
var n=new THREE.SpotLight(16773596,2.9,24,.62,.55,1.4)
n.castShadow=true
var i=GFX==="ultra"?2048:1024
n.shadow.mapSize.set(i,i)
n.shadow.bias=-8e-4
n.shadow.normalBias=.02
n.shadow.camera.near=.5
n.shadow.camera.far=24
e.add(n)
e.add(n.target)
PITS.spot=n
var l=new THREE.Mesh(new THREE.PlaneGeometry(160,160),t.ground)
l.rotation.x=-PI/2
l.receiveShadow=true
e.add(l)
var c=-7.5,f=7.5,u=-3.6
a.box("solid",0,2.15,u-1.25,f-c,3.6,2.5,1778220)
a.box("metal",0,.34,u-1.25,f-c-.3,.12,2.3,3817028)
for(o=0;o<3;o++){a.add("solid","cyl",[-5.2+o*1.05,.42,u-.05],[.84,.3,.84],1315860,[PI/2,0,0])
a.add("metal","cyl",[-5.2+o*1.05,.42,u+.06],[.46,.04,.46],10133156,[PI/2,0,0])}a.box("metal",0,3.98,u-1.25,f-c+.05,.08,2.56,9278104)
var d=new THREE.Mesh(new THREE.PlaneGeometry(f-c-.2,3.4),t.side)
d.position.set(0,2.17,u+.012)
e.add(d)
var p=new THREE.Mesh(new THREE.PlaneGeometry(11.2,6.1),sc_mats().canopy)
p.position.set(0,3.42,u+3)
p.rotation.set(-PI/2+.115,0,0)
p.receiveShadow=true
e.add(p)
a.box("solid",0,2.96,2.38,11.2,.26,.03,15029803)
for(o=-1;o<=1;o+=2)a.add("metal","cyl",[o*5.5,1.5,2.38],[.07,3,.07],12172996)
for(r=0;r<17;r++){a.box("glow",-5.2+r*.65,2.78+.05*Math.sin(r*1.7),2.36,.07,.09,.07,16763002)}[[-24,-8,2765632],[22,-10,3811882],[-40,-20,2501683],[42,-26,3159098],[8,-34,2895928]].forEach(function(e){a.box("solid",e[0],1.9,e[1],12,3.2,2.5,e[2])
a.box("solid",e[0],3.3,e[1]+2.6,9,.08,4.5,5068128)
for(var t=0;t<10;t++)a.box("glow",e[0]-4.2+t*.95,3.1,e[1]+4.8,.08,.08,.08,16767392)})
for(r=0;r<7;r++){var h=-60+r*20,m=-55-r*37%11
a.box("metal",h,9,m,.3,18,.3,4869716)
a.box("glow",h,18.2,m+.3,2.2,.8,.2,16773590)}pitsBuild(a,"solid",t.solid,true,e)
pitsBuild(a,"metal",t.metal,true,e)
pitsBuild(a,"glow",t.glow,false,e)
PITS.props=new THREE.Group
e.add(PITS.props)
if(GFX!=="lite"){PITS.fx=new StripFx(GFX==="ultra"?90:60,"smoke",stripPuffTex(),{flip:1})
PITS.fx.mat.uniforms.uAmb.value=.5
PITS.fx.mat.uniforms.uFogN.value=22
PITS.fx.mat.uniforms.uFogF.value=95
e.add(PITS.fx.mesh)}PITS.cam=new THREE.PerspectiveCamera(42,1,.2,400)
PITS.built=true}function pitsProps(e){var t=e.userData,a=t.meta,r=PITS.props,o=pitsMats(),s=new StripBatch,n,i,l=PITS.fit
while(r.children.length){var c=r.children[0]
r.remove(c)
if(c.geometry)c.geometry.dispose()
else c.traverse(function(e){if(e.geometry&&!e.geometry.__cached)e.geometry.dispose()})}PITS.crew=[]
var f=new THREE.Box3
e.children.forEach(function(e){if(e!==t.chute)f.expandByObject(e)})
var u=e.position.x,d=t._len||4.6,p=Math.max(.5,f.max.z),h=f.max.y-PITS_LIFT
var m=t._tyres[0].x+u,v=t._tyres[0].z,T=t.rr||.35,x=m,E=p*.8,b=T;(a.wheels||[]).forEach(function(e){if(e.x+u>x){x=e.x+u
E=Math.abs(e.z)
b=e.r}})
var _=0,g=0
e.traverse(function(e){if(!e.isMesh||!e.geometry||e.visible===false)return
for(var a=e;a;a=a.parent)if(a===t.chute)return
var r=e.geometry.attributes.position
if(!r)return
e.updateWorldMatrix(true,false)
var o=e.matrixWorld.elements,s=r.count>4e4?3:1
for(var n=0;n<r.count;n+=s){var i=r.getX(n),l=r.getY(n),c=r.getZ(n),u=o[0]*i+o[4]*l+o[8]*c+o[12],d=o[1]*i+o[5]*l+o[9]*c+o[13]
if(u<f.min.x+1.2){if(d>_)_=d}else if(u>f.max.x-1.2){if(d>g)g=d}}})
l.hR=Math.max(_,.6+PITS_LIFT)-PITS_LIFT
l.hF=Math.max(g,.4+PITS_LIFT)-PITS_LIFT
l.L=d
l.hw=p
l.H=h
l.rearX=m
l.rearZ=v
l.rr=T
l.frontX=x
l.tw=t._tyreW||.35
l.x0=f.min.x
l.x1=f.max.x
var R=f.min.x,w=f.max.x,S=11740702,M=13780767
s.box("solid",(R+w)/2,.006,0,d+1.8,.012,2*p+1.4,2303272)
var y=t.body==="rail",A=PITS_LIFT+(y?.2:.15);[[m+T*.9,v*.62],[x-b*.9,E*.62]].forEach(function(e){for(var t=-1;t<=1;t+=2){var a=e[0],r=t*(y?Math.max(.28,e[1]):Math.max(.28,p-.34))
s.add("metal","cone",[a,.16,r],[.42,.32,.42],M,[0,PI/4,0])
s.add("metal","cyl",[a,(.3+A)/2,r],[.055,A-.3+.04,.055],12172996)
s.box("metal",a,A-.015,r,.16,.03,.1,M)
s.box("solid",a,.014,r,.5,.004,.5,1447705)}})
var P=R-1.5,L=-.55
s.box("metal",P-.35,.09,L,.9,.12,.34,S)
s.add("metal","cyl",[P-1,.55,L],[.05,1.1,.05],10133156,[0,0,.9])
for(i=0;i<4;i++)s.add("solid","cyl",[P-0-(i>>1)*.7,.05,L+(i&1?.16:-.16)],[.1,.05,.1],1118481,[PI/2,0,0])
var H=R-1.55,B=1.55
s.box("metal",H,.62,B,1.05,.95,.55,S)
s.box("metal",H,1.11,B,1.09,.04,.59,9278104)
for(i=0;i<5;i++)s.box("solid",H,.3+i*.17,B+.28,.98,.012,.012,3804168)
for(i=0;i<5;i++)s.box("metal",H,.36+i*.17,B+.285,.5,.02,.02,14212320)
for(i=0;i<4;i++)s.box("solid",H+(i&1?.42:-.42),.07,B+(i>>1?.2:-.2),.07,.14,.07,1315860)
s.box("metal",H-.2,1.16,B,.36,.06,.08,13225684)
s.box("solid",H+.22,1.17,B+.05,.22,.08,.14,1918855)
s.box("metal",H+.05,1.15,B-.12,.4,.02,.03,11580859)
var I=w+.9
s.add("solid","cyl",[I,.42,-2.9],[.84,.36,.84],1579034,[PI/2-.25,0,0])
s.add("solid","cyl",[I+.75,.42,-2.95],[.84,.36,.84],1579034,[PI/2-.22,0,0])
s.box("solid",w+2,.24,-2.6,.26,.48,.26,12002845)
s.box("solid",R-.2,.23,-2.7,.7,.46,.42,15263456)
s.box("solid",R-.2,.47,-2.7,.72,.05,.44,1918855)
var O=w+1.15,G=2.1
for(i=0;i<3;i++){var k=i/3*TAU
s.add("metal","cyl",[O+Math.cos(k)*.25,.42,G+Math.sin(k)*.25],[.035,.9,.035],2763824,[Math.sin(k)*.28,0,-Math.cos(k)*.28])}s.add("metal","cyl",[O,1.3,G],[.04,1.2,.04],2763824)
s.box("metal",O,1.95,G,.42,.3,.14,15906335,-.75)
s.box("glow",O-.05,1.95,G-.06,.36,.24,.04,16774882,-.75)
pitsBuild(s,"solid",o.solid,true,r)
pitsBuild(s,"metal",o.metal,true,r)
pitsBuild(s,"glow",o.glow,false,r)
contactShadow(r,0,H,B,1.09,.59,.6)
contactShadow(r,0,R-.2,-2.7,.72,.44,.55)
PITS.spot.position.set(O-.1,1.95,G-.05)
PITS.spot.target.position.set((R+w)/2-.4,.4,0)
PITS.spot.target.updateMatrixWorld()
var C=pitsPerson(15029803,"kneel",2237996)
C.position.set(m+.05,0,-(v+l.tw*.5+.62))
C.rotation.y=PI+.12
r.add(C)
C.userData.key="psi"
var F=t._eng.clone()
F.x+=u
var D=pitsPerson(2237996,"lean",15029803)
r.add(D)
D.userData.key="launch"
if(t.body==="rail"){D.position.set(F.x,0,-(p+.42))
D.rotation.y=PI-.08}else{D.position.set(w+.42,0,.3)
D.rotation.y=PI/2}PITS.crew=[C,D]
pitsCrew3d(C,"crew_kneel")
pitsCrew3d(D,"crew_lean")
pitsModels()}var PITS_MODELS=[["generator","r",-3.4,0,-2.3,.5],["fuelcan","r",-2.3,0,-2.85,-.4],["fuelcan","r",-1.95,0,-3.05,.9],["toolbox","r",-1.62,1.13,1.55,.05],["lube","r",-1.22,1.13,1.42,.4],["extinguisher","r",-.75,0,1.95,.6],["handtruck","r",2.3,0,-3.1,PI*.5],["barrel","r",3.5,0,-2.9,0],["crate","f",.15,0,-2.7,.06],["crate","f",.17,.32,-2.68,-.1]]
function pitsModels(){var e=PITS.scene
PITS.mTier=GFX
if(GFX==="lite"){if(PITS.models){e.remove(PITS.models)
PITS.models=null
PITS.dirty=2}return}if(PITS.models){PITS.models.children.forEach(pitsModelPlace)
return}if(typeof modelGet!=="function")return
if(!THREE.GLTFLoader){if(!PITS.mWait&&window.__pewPost){PITS.mWait=true
window.__pewPost(function(t){PITS.mWait=false
if(t&&THREE.GLTFLoader&&PITS.scene===e&&GFX!=="lite")pitsModels()})}return}var t=new THREE.Group
t.name="pitsModels"
PITS.models=t
e.add(t)
PITS_MODELS.forEach(function(e){modelGet(e[0],function(a){if(PITS.models!==t)return
var r=a.clone()
r.name="model:"+e[0]
r.userData.spot=e
r.rotation.order="YXZ"
r.rotation.set(e[6]||0,e[5],0)
t.add(r)
pitsModelPlace(r)
PITS.dirty=2})})}function pitsModelPlace(e){var t=e.userData.spot,a=PITS.fit
e.position.set(t[2]+(t[1]==="r"?a.x0:t[1]==="f"?a.x1:0),0,t[4])
e.updateMatrixWorld(true)
e.position.y=t[3]-(new THREE.Box3).setFromObject(e).min.y}function pitsFrame(){var e=PITS.cam,t=PITS.fit,a=renderer.domElement,r=a.clientWidth||400,o=a.clientHeight||300,s=r/Math.max(1,o)
var n=o<520,i=s<.9?50:s>1.9?30:s>1.4?36:42
e.fov=i
e.aspect=s
var l=Math.tan(i*PI/360),c=l*s,f=Math.min(t.x1,t.x0+(n?5.4:6.2)),u=(f-t.x0)*.5+(n?.8:1.2),d=n?1.05:1.3
var p=Math.max(u/c,d/l)+1
var h=(t.x0+f)/2-(n?.25:.5),m=_ptA.set(h,.8+(n?.2:.05)*p*l,.35),v=_ptB.set(.2,n?.16:.21,.93).normalize()
e.position.copy(m).addScaledVector(v,p)
e.lookAt(m)
e.updateProjectionMatrix()
e.updateMatrixWorld()
pitsFit(e,t,m,v,p,l,n)
PITS.fitKey=r+"x"+o}function pitsFit(e,t,a,r,o,s,n){var i=PITS_LIFT,l=t.hw,c=(t.x0+t.x1)/2,f=[],u,d,p=n?.95:.93,h=n?-.9:-.88,m=n?.62:.86,v
if(t.x0==null||t.hR==null)return;[-1,1].forEach(function(e){var a=e*l
f.push([t.x0,i,a],[t.x0,t.hR+i,a],[t.x1,i,a],[t.x1,t.hF+i,a],[c,t.H+i,a*.7],[c,i,a])})
var T=Math.tan(e.fov*PI/360)*e.aspect,x=new THREE.Vector3(1,0,0).applyQuaternion(e.quaternion),E,b,_,g,R=new THREE.Vector3
for(d=0;d<14;d++){E=_=9
b=g=-9
for(u=0;u<f.length;u++){R.set(f[u][0],f[u][1],f[u][2]).project(e)
if(R.x<E)E=R.x
if(R.x>b)b=R.x
if(R.y<_)_=R.y
if(R.y>g)g=R.y}v=E>=-p&&b<=p&&_>=h&&g<=m
if(v)break
var w=(b-E)/(2*p),S=(g-_)/(m-h),M=Math.max(w,S,1.02)
var y=(b+E)/2,A=(g+_)/2-(m+h)/2
a.addScaledVector(x,y*o*T)
a.y+=A*o*s
o*=Math.min(M,1.5)*1.01
e.position.copy(a).addScaledVector(r,o)
e.lookAt(a)
e.updateMatrixWorld()}PITS.ndc={x0:E,x1:b,y0:_,y1:g,d:o,it:d,ok:v}}function pitsUpdate(e){if(!PITS.built)buildPitsScene()
var t=PITS.scene,a=false
var r=(e.body||"street")+"|"+(e.color>>>0)+"|"+(+e.tyreIn||0)+(e.hw?"|"+JSON.stringify(e.hw)+(GFX==="lite"):"")+(e.wbar?"|wb":"")+(GFX==="lite"?"":"|"+SCB.n)
if(r!==PITS.carKey){if(PITS.car)t.remove(PITS.car)
var o=stripCar(e.body||"street",e.color==null?10693158:e.color,e.tyreIn,e.hw)
if(e.wbar&&!o.userData.meta.bars)stripAddBars(o)
stripCarMeta(o)
if(o.userData.driver)o.userData.driver.visible=false
o.position.set(-(o.userData._bbMinX+o.userData._len/2),PITS_LIFT,0)
o.updateMatrixWorld(true)
t.add(o)
PITS.car=o
PITS.carKey=r
pitsProps(o)
stripContact(o,{soft:true,y:.01-PITS_LIFT,opacity:.8})
PITS.fitKey=""
a=true}stripLivery(PITS.car)
var s=clamp(e.nightK==null?1:+e.nightK,0,1)
if(Math.abs(s-PITS.nightK)>.001){PITS.nightK=s
var n=pitsSky(s)
t.background=PITS.bg
t.fog.color.copy(n)
PITS.hemi.intensity=.62-.22*s
PITS.moon.intensity=.45-.25*s
PITS.hemi.color.set(8425648).lerp(_ptC.set(13213838),.7*(1-s))
PITS.moon.color.set(10466520).lerp(_ptC.set(16757370),1-s)
if(PITS.fx)PITS.fx.mat.uniforms.uFog.value.copy(n).convertSRGBToLinear()
a=true}if(PITS.tier!==GFX){PITS.tier=GFX
var i=GFX==="ultra"?2048:1024
PITS.spot.shadow.mapSize.set(i,i)
if(PITS.spot.shadow.map){PITS.spot.shadow.map.dispose()
PITS.spot.shadow.map=null}a=true}PITS.heat=clamp(+e.heat||0,0,1)
if(e.poke){PITS.work[e.poke==="first"||e.poke==="final"||e.poke==="gear"||e.poke==="wear"?"launch":e.poke==="shocks"?"psi":e.poke]=1.6
a=true}if(a)PITS.dirty=2}function pitsAnimate(e){PITS.t+=e
var t=PITS.t,a
PITS.crew.forEach(function(a){var r=a.userData,o=PITS.work[r.key]||0
if(o>0)PITS.work[r.key]=Math.max(0,o-e)
var s=r.pose==="lean"?.06*Math.sin(t*.9+r.ph)+(o>0?.12*Math.sin(t*9):0):.04*Math.sin(t*.7+r.ph)+(o>0?.08*Math.sin(t*11):0)
if(r.spine){r.spine.rotation.x=-s
r.spine.rotation.y=.08*Math.sin(t*.45+r.ph)
return}r.up.rotation.x=r.lean0+s
r.up.rotation.y=.08*Math.sin(t*.45+r.ph)})
if(PITS.fx){var r=PITS.fit,o=PITS.car,s=PITS.heat*e*5
PITS.acc=(PITS.acc||0)+s
while(PITS.acc>=1){PITS.acc-=1
var n=Math.random()<.5?1:-1
PITS.fx.emit(r.rearX+(Math.random()-.5)*r.rr,PITS_LIFT+r.rr*(.6+Math.random()*.9),n*(r.rearZ+r.tw*.3),0,.25,0,3.6+Math.random()*1.6,.3,1.5,.78,.78,.8,.3,{buoy:.25,drag:.6,fin:.15})}PITS.fx.step(e,PITS.wind)}PITS.lamp.intensity=1.5+.04*Math.sin(t*7.3)*Math.sin(t*3.1)}function pitsRender(e){var t=renderer.domElement,a=(t.clientWidth||400)+"x"+(t.clientHeight||300)
if(PITS.fitKey!==a){pitsFrame()
PITS.dirty=2}if(renderer.info.render.frame!==PITS.seen)PITS.dirty=Math.max(PITS.dirty,1)
if(GFX==="lite"&&PITS.dirty<=0)return
if(PITS.mTier!==GFX)pitsModels()
if(GFX!=="lite")pitsAnimate(e||.016)
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=1
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(!ultraPits())renderer.render(PITS.scene,PITS.cam)
PITS.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,parts:PITS.fx?PITS.fx.P.length:0}
o.autoReset=s
renderer.toneMappingExposure=r
PITS.seen=o.render.frame
PITS.dirty=Math.max(0,PITS.dirty-1)
PITS.renders++}function pitsAnchors(){if(!PITS.on||!PITS.car)return null
var e=renderer.domElement,t=e.clientWidth,a=e.clientHeight
if(!t||!a)return null
if(PITS.fitKey!==t+"x"+a)pitsFrame()
var r=PITS.car,o=r.userData,s=PITS.fit,n=r.position.x,i=o._eng,l={w:t,h:a}
var c={launch:[i.x+n,i.y+PITS_LIFT,0],wear:[i.x+n+(o.body==="rail"?.5:-.35),i.y+PITS_LIFT+.12,0],gear:[s.rearX+(i.x+n-s.rearX)*.45,PITS_LIFT+s.rr*1.05,.15],psi:[s.rearX,PITS_LIFT+s.rr*.55,s.rearZ+s.tw*.5],shocks:[s.rearX+s.rr*.4,PITS_LIFT+s.rr*1.65,s.rearZ*.7],dial:[o.body==="rail"?s.rearX+.9:s.rearX+(i.x+n-s.rearX)*.45,PITS_LIFT+s.H*.95,0]}
for(var f in c){_ptA.set(c[f][0],c[f][1],c[f][2]).project(PITS.cam)
l[f]=[Math.round((_ptA.x+1)/2*t),Math.round((1-_ptA.y)/2*a),_ptA.z<1]}return l}var PULL_LINE=91.44,PULL_END=112,PULL_CHAIN=1.4,PULL_BOX0=-8.25,PULL_BOX1=-1.55,PULL_SLED_L=9.9
var PULL_WIND=new THREE.Vector3(-1.1,0,-.75),_sbX=new THREE.Vector3(1,0,0),_pA=new THREE.Vector3,_pB=new THREE.Vector3,_pC=new THREE.Vector3,_pD=new THREE.Vector3,_pw=new THREE.Vector3,_pt=new THREE.Vector3,_pr=new THREE.Vector3,_prt=new THREE.Vector3,_pM=new THREE.Matrix4,_pQ=new THREE.Quaternion
var PULL_PROPS=[["generator",106.7,0,4.5,.6],["fuelcan",106.2,0,3.4,1.3],["fuelcan",106.5,0,3,.2],["tyre",108.1,0,5.4,0,PI/2],["tyre",108.1,.165,5.4,.6,PI/2],["tyre",108.12,.33,5.42,1.1,PI/2],["tyre",108.1,.495,5.4,1.9,PI/2],["tyre",108.6,0,4.3,.3,1.25],["crate",109.5,0,5.5,.05],["crate",109.52,.264,5.5,-.08],["crate",110,0,4.8,1.45],["toolbox",109.5,.528,5.5,2.9],["handtruck",110.5,0,3.3,-.9],["barrel",111.1,0,5.5,0],["barrel",111.4,0,4.7,1.2],["barrel",110.9,0,4,2.3],["tyre",108.2,0,-4.2,0,PI/2],["tyre",108.2,.165,-4.2,.8,PI/2],["barrel",110.6,0,-4.6,.9],["barrel",111.2,0,-5.3,2],["generator",-16.4,0,4.4,2.4],["fuelcan",-15.4,0,3.7,1.3],["tyre",-18.6,0,5.2,0,PI/2],["tyre",-18.6,.165,5.2,.6,PI/2],["tyre",-18.62,.33,5.22,1.1,PI/2],["crate",-21.6,0,5.3,.05],["crate",-21.62,.264,5.3,-.08],["toolbox",-21.6,.528,5.3,2.9],["handtruck",-23.3,0,4.4,2.6],["barrel",-26,0,5.4,0],["barrel",-26.8,0,4.7,1.2]]
var PULL_GLSL_TRACK=["vec3 stripSurf(vec3 w, out float rough){","  float x=w.x, z=w.z, az=abs(z); float d=length(w-cameraPosition);","  float fine=1.0-smoothstep(12.0,55.0,d);","  float n1=sn(w.xz*vec2(0.3,0.8)), n2=sn(w.xz*3.1), n3=sn(w.xz*17.0);","  vec3 c=vec3(0.30,0.205,0.125)*(0.8+0.32*n1)+vec3(0.05,0.04,0.03)*(n2-0.5)+vec3(0.05,0.04,0.03)*(n3-0.5)*fine;","  float wob=sn(vec2(x*0.07,z>0.0?3.0:9.0))-0.5;","  float r1=exp(-pow((az-0.93-wob*0.35)/0.2,2.0)), r2=exp(-pow((az-1.2-wob*0.25)/0.33,2.0))*0.85;","  float lug=0.55+0.45*sin(x*16.0+az*7.0)*fine;","  float rut=clamp((r1+r2)*lug,0.0,1.0)*smoothstep(-6.0,-2.0,x);","  float pan=(1.0-smoothstep(1.35,1.75,az))*smoothstep(-12.0,-6.0,x);","  c=mix(c,c*vec3(0.62,0.6,0.58),rut*0.75);","  c=mix(c,c*1.14+vec3(0.025,0.018,0.01),pan*0.45*(1.0-rut*0.6));","  float berm=exp(-pow((az-1.7)/0.12,2.0))*smoothstep(-8.0,-2.0,x)*(0.6+0.4*n2);","  c=mix(c,c*0.78,berm*0.6);","  c*=bkDirt(w.xz,0.8);","#if STRIP_TIER>=1","  float dh; vec3 dm=sfDirtFx(w.xz,clamp(0.3+0.7*smoothstep(1.6,4.5,az)-0.55*pan,0.0,1.0),dh); c*=mix(vec3(1.0),dm,0.75);","  c*=1.0-0.14*rut; gH=dh-0.065*rut+0.045*berm+0.014*(lug-0.55)*rut; gHK=1.0; gBn=gBk;","#endif","  float edge=smoothstep(4.4,6.1,az); c=mix(c,c*vec3(0.72,0.7,0.68)+vec3(0.0,0.0,0.0),edge*(0.6+0.4*n1));","  float ln=1.0-smoothstep(0.06,0.09,abs(x));","  ln=max(ln,1.0-smoothstep(0.15,0.19,abs(x-91.44)));","  float t50=abs(fract(x/15.24+0.5)-0.5)*15.24;","  ln=max(ln,(1.0-smoothstep(0.06,0.09,t50))*smoothstep(4.3,4.5,az)*step(1.0,x)*step(x,90.0));","  ln*=0.6+0.4*smoothstep(0.2,0.6,sn(w.xz*vec2(5.0,9.0)));","  c=mix(c,vec3(0.80,0.78,0.72),ln*0.92);","  rough=0.97-0.08*pan; return c; }"].join("\n")
var PULL_GLSL_GROUND=["vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(20.0,120.0,d), mid=1.0-smoothstep(100.0,900.0,d);","  vec3 grass=vec3(0.11,0.155,0.055)*(0.8+0.35*sn(p*0.08))*(0.9+0.2*sn(p*1.9)*fine);","  grass*=bkGrass(p,0.85);","  float worn=smoothstep(0.5,0.8,sn(p*0.06+3.0))*0.6;","  vec3 c=mix(grass,vec3(0.27,0.21,0.14)*(0.85+0.3*sn(p*0.7))*bkDirt(p,0.8),worn);","#if STRIP_TIER>=1","  float gh, dh; vec3 gm=sfGrassFx(p,gh), dm=sfDirtFx(p,0.5,dh); c*=mix(vec3(1.0),mix(gm,dm,worn/0.6),0.75); gH=mix(gh,dh,worn/0.6); gHK=1.0; gBn=gBk*(worn/0.6);","#endif","  float apron=(1.0-smoothstep(9.0,9.5,abs(p.y)))*smoothstep(-36.0,-35.0,p.x)*(1.0-smoothstep(128.0,129.0,p.x));","  c=mix(c,vec3(0.34,0.31,0.27)*(0.8+0.4*sn(p*2.3)),apron);","  float pit=smoothstep(19.0,20.0,p.y)*(1.0-smoothstep(54.0,55.0,p.y))*smoothstep(-42.0,-41.0,p.x)*(1.0-smoothstep(122.0,123.0,p.x));","  c=mix(c,vec3(0.30,0.27,0.22)*(0.8+0.35*sn(p*0.9)),pit);","#if STRIP_TIER>=1","  float gvH; vec3 gvm=sfGravelFx(p,gvH); float gv=max(apron,pit); c*=mix(vec3(1.0),gvm,gv); gH=mix(gH,gvH,gv);","#endif","  vec2 q=(p+vec2(800.0,800.0))/805.0; vec2 cell=floor(q); float h=sh(cell+11.0);","  vec3 fc= h<0.25?vec3(0.40,0.30,0.11): h<0.45?vec3(0.50,0.42,0.03): h<0.62?vec3(0.11,0.17,0.05): h<0.8?vec3(0.30,0.23,0.12):vec3(0.18,0.13,0.08);","  float dir=step(0.5,sh(cell+3.0)); fc*=0.9+0.14*(0.5+0.5*sin(mix(p.x,p.y,dir)*1.3))*mid+0.22*(sn(p*0.006+cell*7.0)-0.5);","  vec2 rp=abs(fract((p+vec2(800.0,800.0))/1609.0+0.5)-0.5)*1609.0; fc=mix(fc,vec3(0.34,0.30,0.24),1.0-smoothstep(4.0,7.0,min(rp.x,rp.y)));","  float fair=1.0-smoothstep(150.0,175.0,max(abs(p.x-40.0),abs(p.y)));","#if STRIP_TIER>=1","  gH*=fair;","#endif","  c=mix(fc,c,fair); rough=0.96; return c; }"].join("\n")
function pullAtlas(){var e=newCanvas(1024,512),t=e.getContext("2d"),a="'Chakra Petch','Arial Narrow',Arial,sans-serif",r
function o(e,r,o,s,n,i,l,c,f){t.fillStyle=n
t.fillRect(e,r,o,s)
t.fillStyle=i
t.font="700 "+c+"px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(l,e+o/2,r+s/2+2,o-16)
if(f){t.fillStyle=f
t.fillRect(e,r+s-7,o,5)}}o(0,0,340,64,"#d97757","#141413","PRAIRIE ENGINE WORKS",31,"#141413")
o(342,0,340,64,"#141413","#d97757","COULEE FUELS",42,"#d97757")
o(684,0,340,64,"#131416","#f2c22c","NORTHWIND TYRE",40,"#f2c22c")
o(0,66,1024,62,"#141413","#d97757","PRAIRIE ENGINE WORKS · TRUCK & TRACTOR PULL",40,"#d97757")
o(0,130,254,64,"#1d4787","#f4f1e8","SECTION LINE",34,"#d9a52b")
o(256,130,254,64,"#b7261d","#f4f1e8","PRAIRIE FIRE",34)
o(512,130,254,64,"#2c6b3a","#f4f1e8","HALCYON GT",36)
o(768,130,256,64,"#f1ede2","#141413","DIESEL DAYS",36,"#d97757")
var s=["50","100","150","200","250","300"]
for(r=0;r<6;r++){var n=r*171
t.fillStyle="#141413"
t.fillRect(n,196,169,122)
t.fillStyle=r===5?"#d97757":"#f4efe2"
t.fillRect(n+6,202,157,110)
t.fillStyle="#141413"
t.font="700 76px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(s[r],n+84,252)
t.font="700 22px "+a
t.fillText("FEET",n+84,298)}o(0,322,510,120,"#141413","#d97757","PRAIRIE ENGINE WORKS",54,"#d97757")
o(512,322,512,120,"#d97757","#141413","PULL OFF",70,"#141413")
o(0,446,510,64,"#f1ede2","#9e2a22","FRIES · PIE · LEMONADE",34,"#9e2a22")
o(512,446,512,64,"#141413","#f1ede2","GRANDSTAND · SECTION B",34,"#d97757")
var i=new THREE.CanvasTexture(e)
i.encoding=THREE.sRGBEncoding
i.anisotropy=MAXANISO
return i}var PULL_UV={ban:[[0,1-64/512,340/1024,1],[342/1024,1-64/512,682/1024,1],[684/1024,1-64/512,1,1],[0,1-194/512,254/1024,1-130/512],[256/1024,1-194/512,510/1024,1-130/512],[512/1024,1-194/512,766/1024,1-130/512],[768/1024,1-194/512,1,1-130/512]],long:[0,1-128/512,1,1-66/512],mark:function(e){return[e*171/1024,1-318/512,(e*171+169)/1024,1-196/512]},sled:[0,1-442/512,510/1024,1-322/512],pulloff:[512/1024,1-442/512,1,1-322/512],food:[0,1-510/512,510/1024,1-446/512],stand:[512/1024,1-510/512,1,1-446/512]}
function pullDecalMat(e){var t=newCanvas(512,160),a=t.getContext("2d"),r="'Chakra Petch','Arial Narrow',Arial,sans-serif"
a.clearRect(0,0,512,160)
a.textAlign="left"
a.textBaseline="middle"
a.font="italic 700 92px "+r
a.lineWidth=10
a.strokeStyle="#111"
a.strokeText(e,14,66)
a.fillStyle="#f4f1e8"
a.fillText(e,14,66)
var o=Math.max(150,a.measureText(e).width+34)
a.font="700 34px "+r
a.fillStyle="#d97757"
a.strokeStyle="#111"
a.lineWidth=6
a.strokeText("PRAIRIE ENGINE WORKS",14,132)
a.fillText("PRAIRIE ENGINE WORKS",14,132)
a.fillStyle="#d97757"
a.fillRect(o,40,490-o,10)
a.fillRect(o,62,450-o,10)
a.fillRect(o,84,410-o,10)
var s=new THREE.CanvasTexture(t)
s.encoding=THREE.sRGBEncoding
s.anisotropy=MAXANISO
return new THREE.MeshStandardMaterial({map:s,transparent:true,depthWrite:false,roughness:.45,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}function pullDirtTex(){var e=newCanvas(128,128),t=e.getContext("2d"),a=t.createImageData(128,128),r=a.data
for(var o=0;o<128;o++)for(var s=0;s<128;s++){var n=fbm(s/128,o/128,4,4,7)*.7+hashi(s,o,3)*.3,i=(o*128+s)*4
r[i]=70+80*n
r[i+1]=48+56*n
r[i+2]=30+34*n
r[i+3]=255}t.putImageData(a,0,0)
var l=new THREE.CanvasTexture(e)
l.encoding=THREE.sRGBEncoding
l.wrapS=l.wrapT=THREE.RepeatWrapping
return l}function pullBuild(e,t,a,r){var o=STRIP.scene
STRIP.scene=PULL.scene
var s=e.build(t,a,r)
STRIP.scene=o
return s}function buildPullScene(){var e=new THREE.Scene
PULL.scene=e
PULL.tier=GFX
var t=GFX==="lite",a,r,o,s,n,i=PULL.mats
var l=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
PULL.g={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,14),cyl8:new THREE.CylinderGeometry(.5,.5,1,8),sph:new THREE.SphereGeometry(.5,12,8),plane:new THREE.PlaneGeometry(1,1).rotateX(-PI/2)};(function(){var e=new THREE.SphereGeometry(1,22,7,0,TAU,0,PI/2),t=e.attributes.position,a=e.attributes.uv
for(var r=0;r<t.count;r++){var o=t.getX(r),s=t.getY(r),n=t.getZ(r),i=.75+.5*hashi(Math.round(o*9),Math.round(n*9),5)*(.4+.6*s)
t.setXYZ(r,o*(s<.05?1:i),Math.pow(s,.8)*i*.9,n*(s<.05?1:i))
a.setXY(r,o*2+2,n*2+2)}e.computeVertexNormals()
PULL.g.mound=e})()
var c=new THREE.HemisphereLight(13622512,6969916,.3)
e.add(c)
PULL.hemi=c
var f=new THREE.DirectionalLight(16770756,1.45)
f.shadow.mapSize.set(2048,2048)
var u=f.shadow.camera
u.left=-26
u.right=26
u.top=26
u.bottom=-26
u.near=1
u.far=260
f.shadow.bias=-6e-4
f.shadow.normalBias=.03
e.add(f)
e.add(f.target)
PULL.sun=f
var d=new THREE.DirectionalLight(16773852,0)
d.position.set(0,40,30)
e.add(d)
e.add(d.target)
PULL.flood=d
var p=new THREE.Mesh(new THREE.SphereGeometry(2600,40,20),stripSkyMat())
p.frustumCulled=false
stripSkyLate(p)
e.add(p)
PULL.sky=p
e.fog=new THREE.Fog(16777215,160,2700)
PULL.fog=e.fog
var h=stripSurfMat(PULL_GLSL_GROUND)
h.customProgramCacheKey=function(){return"pull_ground"}
var m=new THREE.Mesh(new THREE.PlaneGeometry(6e3,6e3,24,24),h)
m.rotation.x=-PI/2
m.position.set(40,-.12,0)
m.receiveShadow=true
e.add(m)
var v=stripSurfMat(PULL_GLSL_TRACK,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
v.customProgramCacheKey=function(){return"pull_track"}
var T=new THREE.Mesh(new THREE.PlaneGeometry(160,13.2),v)
T.rotation.x=-PI/2
T.position.set(-36+80,0,0)
T.receiveShadow=true
e.add(T)
PULL.trackMat=v
PULL.trackKey=""
i.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
i.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.65})
i.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:7829367})
i.beam=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide})
i.sign=new THREE.MeshStandardMaterial({map:pullAtlas(),roughness:.72})
i.pen=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide})
i.dirt=new THREE.MeshStandardMaterial({map:pullDirtTex(),roughness:1,color:10125936})
var x=sbGeo()
if(!x.tri){var E=new THREE.BufferGeometry
E.setAttribute("position",new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,-1,0],3))
E.setAttribute("normal",new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3))
E.setAttribute("uv",new THREE.Float32BufferAttribute([0,1,1,1,.5,0],2))
x.tri=E}var b=PULL.kit=new VenueSet(e),_=new StripBatch
var g=13223094,R=11841183,w=9278102,S=12172996,M=2763823,y=1710620
for(o=-1;o<=1;o+=2){var A=o*6.45
for(s=-33;s<PULL_END+1;s+=3.05){b.wall(s+1.5,.17,A,3,.34,.62)
b.wall(s+1.5,.55,A,3,.44,.34)
b.wall(s+1.5,.8,A,3,.07,.24,0,R)}for(s=-24,r=0;s<PULL_END-6;s+=9.15,r++){var P=(r*5+(o>0?2:0))%7
_.add("sign","plane",[s,.52,o*6.27],[5.4,.7,1],16777215,[0,o>0?PI:0,0],PULL_UV.ban[P])}for(a=1;a<=6;a++){var L=a*15.24,H=o*7.3
_.add("metal","cyl6",[L,1.1,H],[.1,2.2,.1],w)
var B=o<0?.5:PI-.5
_.add("sign","plane",[L,2.15,H],[1.25,.9,1],16777215,[0,B,0],PULL_UV.mark(a-1))
_.add("solid","box",[L-Math.sin(B)*.03,2.15,H-Math.cos(B)*.03],[1.3,.95,.04],1382171,[0,B,0])}}_.add("solid","prism",[PULL_END+3.5,0,0],[14,4.2,5],5914407,[0,PI/2,0])
for(n=-5.6;n<=5.7;n+=.8)for(r=0;r<3;r++)_.add("solid","cyl",[PULL_END+.6+(r&1?.35:0),.17+r*.3,n],[.72,.3,.72],y)
for(a=-1;a<=1;a++){_.add("metal","cyl6",[PULL_END+6,2.6,a*5.5-1],[.1,5.2,.1],S)}for(s=-24;s<=PULL_END;s+=12){_.add("metal","cyl6",[s,2.2,-7.05],[.08,4.4,.08],w)}var I=[16742938,15855074,1382171,1918855,14263595]
for(s=-24;s<PULL_END;s+=12){for(r=0;r<20;r++){var O=(r+.5)/20,G=s+O*12,k=4.25-Math.sin(O*PI)*.7
_.add("pen","tri",[G,k,-7.05],[.42,.48,1],I[r%I.length],[0,0,0])}}var C=t?.55:ULT()?.1:.36,F=vkStand(b,{x:2,z:-9.2,ry:0,n:2,rng:l,empty:C}).concat(vkStand(b,{x:45.5,z:-9.2,ry:0,n:2,rng:function(e){return l(e+71.3)},empty:C}),vkBleachers(b,-17,-9.2,3,l,C),vkBleachers(b,83.5,-9.2,2,l,C));[20.5,64].forEach(function(e){_.add("sign","plane",[e,.3,-8.5],[24,.42,1],16777215,null,PULL_UV.long)})
b.place("tower",42.3,0,-18.5,0,{s:[.5,.72,.6]})
_.add("sign","plane",[42.3,2.6,-16.6],[4.6,.58,1],16777215,null,PULL_UV.stand)
PULL.poles=[]
var D=[[14,-26],[72,-26],[-6,15],[48,15],[104,15]]
D.forEach(function(e){var t=e[0],a=e[1],r=a<0?24:20,o=a<0?1:-1
vkLight(b,"lighttower",t,a,a<0?0:PI,r)
_.add("beam","beam",[t,r/2,a+o*r*.18],[7,r,7],16771264,[-o*.36,0,0])
PULL.poles.push(new THREE.Vector3(t,r+.8,a))})
function V(e,t,a,r,o,s,n){var i=Math.sin(r),l=Math.cos(r),c=Math.cos(r),f=-Math.sin(r),u=t-s/2-.3,d=t+s/2+(n?1.5:.3)
_.add("solid","box",[e-i*.3,(u+d)/2,a-l*.3],[o+.6,d-u,.4],1381912,[0,r,0])
for(var p=-1;p<=1;p+=2)_.box("metal",e+c*p*o*.36-i*.6,u/2+.3,a+f*p*o*.36-l*.6,.4,u+.6,.4,w)
if(n)_.add("sign","plane",[e+i*.02,t+s/2+.75,a+l*.02],[o,.95,1],16777215,[0,r,0],PULL_UV.long)}V(PULL_END+9.42,8.6,-2.5,-PI/2+.25,11.6,5.8,true)
V(103,10.6,-16.4,-.45,8.6,4.3,false)
var z=[15328988,1776928,10365474,2246799,13685718,2911034,16742938]
for(a=0;a<8;a++){var U=-30+a*18+l(a)*6,N=26+l(a+9)*14
if(a===5)U-=6
b.place("rig",U,0,N+5.5,-PI/2+(l(a+4)-.5)*.12,{c1:z[a%z.length],c2:z[(a+3)%z.length]})
b.place(a%3===2?"trailer":"truck",U+(a%3===2?6:4.6),0,N-(a%3===2?-2:4),PI/2+(l(a+2)-.5)*.3,{c1:z[(a+4)%z.length],c2:15855074})
if(a%2)b.place("canopy",U-4.4,0,N-6,0,{c1:z[(a+2)%z.length]})}b.place("concession",60,0,21,PI,{c1:10365474,c2:15855074})
_.add("sign","plane",[60,3.35,19.8],[4.6,.6,1],16777215,[0,PI,0],PULL_UV.food)
_.box("metal",60,3.35,19.86,4.7,.7,.06,M)
vkLoos(b,69.3,21.5)
for(a=0;a<4;a++)b.put("table",52+a*2.4,0,17.6-a%2,l(a)*3,{cast:true})
function X(e,t,a,r,o,s,n,i){_.box("solid",e,o/2,t,a,o,r,s,i)
_.add("solid","prism",[e,o,t],[a+.4,o*.4,r+.6],n,[0,i||0,0])}X(20,-46,36,14,7,14209730,6120040,0)
X(-40,-30,14,10,5,15328988,3947064,.3);[[74,-50,0],[-120,-160,.5],[260,90,-.4]].forEach(function(e){b.place("barn",e[0],0,e[1],e[2],{c1:10104354})})
b.place("elevator",160,0,-140,.3,{c1:9318179})
b.place("elevator",190,0,-150,.3,{c1:14275782,s:[.9,.9,.9]})
b.close(i)
pullBuild(_,"solid",i.solid,!t)
pullBuild(_,"metal",i.metal,!t)
pullBuild(_,"sign",i.sign,false)
pullBuild(_,"pen",i.pen,false)
PULL.beamMesh=pullBuild(_,"beam",i.beam,false)
if(PULL.beamMesh){PULL.beamMesh.receiveShadow=false
PULL.beamMesh.visible=false
PULL.beamMesh.renderOrder=4}(function(){var t=treeRing(40,0,195,150,.2,70,l),a
for(a=0;a<36;a++)t.push([-60+a*6+l(a+7)*3,-64-l(a)*7,4+l(a+9)*2.5])
sceneTrees(e,t,l)})();(function(){var t=new THREE.Group,a=11,r=new THREE.Vector3(58,14,-78),o=new THREE.MeshStandardMaterial({color:14212578,roughness:.4,metalness:.6}),s=[]
s.push({g:new THREE.TorusGeometry(a,.16,6,48),m:new THREE.Matrix4})
s.push({g:new THREE.TorusGeometry(a*.94,.1,6,48),m:new THREE.Matrix4})
for(var n=0;n<16;n++){var i=n/16*TAU
s.push({g:PULL.g.box,m:mkM(Math.cos(i)*a/2,Math.sin(i)*a/2,0,0,0,i,a,.12,.12)})}var l=new THREE.Mesh(mergeGeos(s),o)
t.add(l)
var c=new THREE.Mesh(new THREE.TorusGeometry(a*1.012,.07,4,64),new THREE.MeshBasicMaterial({color:5583650,toneMapped:false}))
t.add(c)
t.position.copy(r)
e.add(t)
var f=[];[-1,1].forEach(function(e){[-1,1].forEach(function(t){f.push({g:PULL.g.cyl8,m:sc_rodM(new THREE.Vector3(r.x+e*7,0,r.z+t*2.2),r.clone().setZ(r.z+t*.4))})})})
f.forEach(function(e){e.m.multiply((new THREE.Matrix4).makeScale(.45,1,.45))})
e.add(new THREE.Mesh(mergeGeos(f),o))
var u=new THREE.InstancedMesh(PULL.g.box,new THREE.MeshStandardMaterial({roughness:.6}),16),d=new THREE.Color
for(n=0;n<16;n++){d.set([16742938,1918855,14263595,10365474][n%4]).convertSRGBToLinear()
u.setColorAt(n,d)}u.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
e.add(u)
PULL.wheel={g:t,cars:u,hub:r,R:a,bulbs:c}})();(function(){var t=newCanvas(256,160),a=t.getContext("2d")
a.fillStyle="#d97757"
a.fillRect(0,0,256,160)
a.fillStyle="#141413"
a.fillRect(0,112,256,48)
a.font="700 64px 'Chakra Petch','Arial Narrow',Arial,sans-serif"
a.textAlign="center"
a.textBaseline="middle"
a.fillText("PEW",128,58)
a.fillStyle="#d97757"
a.fillRect(0,124,256,6)
var r=new THREE.CanvasTexture(t)
r.encoding=THREE.sRGBEncoding
var o=new THREE.MeshStandardMaterial({map:r,roughness:.8,side:THREE.DoubleSide})
for(var s=-1;s<=1;s++){var n=new THREE.PlaneGeometry(2.2,1.35,10,1)
n.translate(1.1,0,0)
var i=new THREE.Mesh(n,o)
i.position.set(PULL_END+6,4.5,s*5.5-1)
i.rotation.y=-PI*.38
e.add(i)
PULL.flags.push({m:i,base:Float32Array.from(n.attributes.position.array),ph:s*1.7})}})()
PULL.crowd=venueCrowd(e,F,l,false);(function(){var t=newCanvas(512,256),a=new THREE.CanvasTexture(t)
a.encoding=THREE.sRGBEncoding
a.anisotropy=MAXANISO
var r=new THREE.MeshBasicMaterial({map:a,toneMapped:false,color:14540253})
var o=new THREE.Mesh(new THREE.PlaneGeometry(11.6,5.8),r)
o.position.set(PULL_END+9.42,8.6,-2.5)
o.rotation.y=-PI/2+.25
e.add(o)
var s=new THREE.Mesh(new THREE.PlaneGeometry(8.6,4.3),r)
s.position.set(103,10.6,-16.4)
s.rotation.y=-.45
e.add(s)
PULL.board={cv:t,tex:a,mat:r,key:"",at:-1}})()
pullBoardDraw({phase:"stage"},true)
PULL.sled=pullSled()
e.add(PULL.sled);(function(){var a=new THREE.TorusGeometry(.055,.016,5,10),r=sc_mats().satin
var o=new THREE.InstancedMesh(a,r,14)
o.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
o.castShadow=!t
o.frustumCulled=false
e.add(o)
PULL.chain=o})();(function(){var t=new THREE.MeshStandardMaterial({color:2759696,roughness:1,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})
var a=new THREE.MeshStandardMaterial({color:10123861,roughness:.85,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
var r={tyre:[],pan:null}
for(var o=0;o<2;o++){var s=new THREE.Mesh(PULL.g.plane,t)
s.renderOrder=2
s.visible=false
e.add(s)
r.tyre.push(s)}r.pan=new THREE.Mesh(PULL.g.plane,a)
r.pan.renderOrder=1
r.pan.visible=false
e.add(r.pan)
PULL.ruts=r})()
PULL.fx=new StripFx(t?380:760,"smoke",stripPuffTex(),t?null:{flip:1})
e.add(PULL.fx.mesh)
PULL.fxDirt=new StripFx(t?240:520,"smoke",stripFlameTex(true))
e.add(PULL.fxDirt.mesh)
PULL.fxConf=new StripFx(t?160:320,"fire",stripFlameTex(true))
e.add(PULL.fxConf.mesh)
PULL.cam=new THREE.PerspectiveCamera(44,1,.3,3600)
PULL.built=true
PULL.night=null
pullSetNight(false)}function pullTyreGeo(e,t,a,r){var o="pt"+[e,t,a].map(r3).join("_")+r
if(PULL.geo[o])return PULL.geo[o]
var s=t/2,n=r==="ag"?e*.075:r==="cut"?.04:r==="paddle"?e*.13:0,i=e-n,l=Math.min(.07,(i-a)*.25),c,f
var u=[[a+.004,.86],[lerp(a,i,.4),1],[lerp(a,i,.8),1],[i-l,.97],[i-l*.2,.84]],d=[]
for(c=0;c<u.length;c++)d.push(new THREE.Vector2(u[c][0],-s*u[c][1]))
for(c=u.length-1;c>=0;c--)d.push(new THREE.Vector2(u[c][0],s*u[c][1]))
var p=[{g:new THREE.LatheGeometry(d,r==="ag"?36:28),m:new THREE.Matrix4}]
if(n>0){var h=r==="paddle",m=h?16:r==="ag"?23:28,v=h?0:r==="ag"?.62:.42,T=h?s*.98:r==="ag"?s*1/Math.cos(v):s*.78/Math.cos(v),x=h?.05:r==="ag"?.075:.07
var E=new THREE.Vector3,b=new THREE.Vector3,_=new THREE.Vector3(0,1,0),g=new THREE.Vector3,R=new THREE.Vector3,w=new THREE.Vector3
for(c=0;c<m;c++)for(f=-1;f<=1;f+=2){var S=(c+(f>0||h?0:.5))/m*TAU
E.set(Math.cos(S),0,Math.sin(S))
b.set(-Math.sin(S),0,Math.cos(S))
g.copy(_).multiplyScalar(f*Math.cos(v)).addScaledVector(b,Math.sin(v))
R.crossVectors(E,g).normalize()
var M=f*(r==="ag"?s*.5:s*.52)
w.copy(E).multiplyScalar(i+n/2-.006).addScaledVector(_,M).addScaledVector(b,Math.sin(v)*T*0)
var y=(new THREE.Matrix4).makeBasis(E.clone().multiplyScalar(n+.012),g.clone().multiplyScalar(T),R.clone().multiplyScalar(x))
y.setPosition(w)
p.push({g:PULL.g.box,m:y})}}return PULL.geo[o]=mergeGeos(p)}function pullWheel(e,t,a,r,o,s,n){var i=sc_mats(),l=new THREE.Group,c=new THREE.Group,f=new THREE.Group
c.rotation.x=PI/2
f.rotation.x=o<0?PI:0
var u=new THREE.Mesh(pullTyreGeo(e,t,a,r),PULL.mats.tyre)
u.castShadow=true
u.receiveShadow=true
f.add(u)
var d=sc_rimGeo(a,t,n||"bead"),p=new THREE.Mesh(d.rim,s||i.alu),h=new THREE.Mesh(d.inner,i.barrel)
p.castShadow=true
f.add(p)
f.add(h)
c.add(f)
l.add(c)
l.userData={spin:c,r:e,w:t}
return l}function pullMats(){var e=PULL.mats
if(e.tyre)return e
e.tyre=new THREE.MeshStandardMaterial({color:sc(2301208),roughness:.92,metalness:0})
e.cast=new THREE.MeshStandardMaterial({color:sc(3026996),roughness:.55,metalness:.45})
e.sled=new THREE.MeshStandardMaterial({color:sc(14723608),roughness:.45,metalness:.2})
e.plate=new THREE.MeshStandardMaterial({color:sc(4474700),roughness:.5,metalness:.6})
e.pan=new THREE.MeshStandardMaterial({color:sc(7105126),roughness:.6,metalness:.55})
e.orange=new THREE.MeshStandardMaterial({color:sc(16742938),roughness:.35,metalness:.15})
e.white=new THREE.MeshStandardMaterial({color:sc(15328988),roughness:.4,metalness:.05})
e.cream=new THREE.MeshStandardMaterial({color:sc(14275263),roughness:.35,metalness:.25})
e.lens=new THREE.MeshStandardMaterial({color:sc(13225684),roughness:.12,metalness:.55,emissive:new THREE.Color(16773592),emissiveIntensity:0})
e.tail=new THREE.MeshStandardMaterial({color:sc(5900296),roughness:.25,metalness:.1,emissive:new THREE.Color(16718346),emissiveIntensity:0})
e.suit=new THREE.MeshStandardMaterial({color:sc(1911364),roughness:.85})
e.helmet=new THREE.MeshStandardMaterial({color:sc(15855074),roughness:.25,metalness:.1})
e.amber=new THREE.MeshStandardMaterial({color:sc(14254607),roughness:.2,metalness:.1,emissive:new THREE.Color(16747008),emissiveIntensity:.35})
return e}function pullBinTo(e,t,a,r){for(var o in e){if(typeof e[o]!=="object"||!e[o].length)continue
var s=mergeGeos(e[o])
s.__cached=true
var n=new THREE.Mesh(s,a[o])
n.castShadow=r!==false&&!WK_NOSHADOW[o]
n.receiveShadow=true
if(o==="decal")n.renderOrder=2
t.add(n)}}function pullLivDecalMat(e){var t="pull|"+e+"|"+LIVERY.key
if(LIV_MAT[t])return LIV_MAT[t]
var a=newCanvas(512,160),r=a.getContext("2d"),o="'Chakra Petch','Arial Narrow',Arial,sans-serif",s=LIVERY.sides[0]||LIVERY.hood
r.clearRect(0,0,512,160)
r.textAlign="left"
r.textBaseline="middle"
r.font="italic 700 92px "+o
r.lineWidth=10
r.strokeStyle="#111"
r.strokeText(e,14,66)
r.fillStyle="#f4f1e8"
r.fillText(e,14,66)
var n=Math.min(230,r.measureText(e).width+30)
r.drawImage(spLogoCanvas(s,512,192),n,8,Math.min(290,500-n),Math.min(290,500-n)*.375)
r.font="700 34px "+o
r.fillStyle="#d97757"
r.strokeStyle="#111"
r.lineWidth=6
r.strokeText("PRAIRIE ENGINE WORKS",14,136)
r.fillText("PRAIRIE ENGINE WORKS",14,136)
var i=new THREE.CanvasTexture(a)
i.encoding=THREE.sRGBEncoding
i.anisotropy=MAXANISO
LIV_MAT[t]=new THREE.MeshStandardMaterial({map:i,transparent:true,depthWrite:false,roughness:.45,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
return LIV_MAT[t]}function pullLivery(e){var t=LIVERY.key
if(e.livDk!==t){e.livDk=t
if(e.livDecal)e.livDecal.material=t&&LIVERY.hood?pullLivDecalMat(e.livNum):e.mats.decal}livPlanes(e.body,e,e.livSpots)}function pullVehicle(e,t){var a=sc_mats(),r=pullMats(),o=sc_paintNew(t),s=GFX==="lite"
var n=new THREE.MeshStandardMaterial({color:o.color,roughness:.35,metalness:.2,side:THREE.DoubleSide})
var i={paint:o,paintDS:n,black:a.black,satin:a.satin,chrome:a.chrome,glass:a.glass,alu:a.alu,cast:r.cast,orange:r.orange,white:r.white,lens:r.lens,tail:r.tail,amber:r.amber,suit:r.suit,helmet:r.helmet,well:new THREE.MeshStandardMaterial({color:723724,roughness:1,side:THREE.DoubleSide}),decal:pullDecalMat(e==="tractor"?"4020":String((t>>>0)%89+11))}
var l=new THREE.Group,c=new THREE.Group,f=new THREE.Group
l.add(c)
c.add(f)
var u=sc_bin(),d=sc_bin(),p=PULL.g.box,h=PULL.g.cyl,m,v
function T(e,t,a,r,o,s,n,i,l,c,f){e.add(t,p,mkM(a,r,o,l||0,c||0,f||0,s,n,i))}function x(e,t,a,r,o,s,n,i,l,c,f,u){e.add(t,sc_rbox(s,n,i,l),mkM(a,r,o,c||0,f||0,u||0))}function E(e,t,a,r,o,s,n,i,l,c){e.add(t,h,mkM(a,r,o,i||0,l||0,c||0,2*s,n,2*s))}function b(e,t,a,r,o){var s=sc_rodM(new THREE.Vector3(a[0],a[1],a[2]),new THREE.Vector3(r[0],r[1],r[2]))
s.multiply((new THREE.Matrix4).makeScale(2*o,1,2*o))
e.add(t,h,s)}function _(e,t,a,r,o,s){e.add(t,sc_prof(a,r,o),mkM(0,0,s||0))}function g(e,t,a,r,o,s,n,i,l){var c=new THREE.CylinderGeometry(s,s,n,18,1,true,i,l)
c.rotateX(PI/2)
e.add(t,c,mkM(a,r,o))}var R={kind:e,wheelsR:[],wheelsF:[],tips:[],dirs:[],flap:null,pitch:0,pv:0,spinR:0,spinF:0}
var w,S,M,y,A,P,L,H=wk_body(e==="tractor"?"tractor":"truck"),B=null
if(H){wk_mats(i)
B=(e==="tractor"?wk_tractor:wk_pullTruck)({bin:u,U:R,box:T.bind(null,u),rbox:x.bind(null,u),cyl:E.bind(null,u),rod:b.bind(null,u)},H)
w=B.rr
S=B.rf
M=B.wr
y=B.wf
A=B.trR
P=B.trF
L=B.wb}else if(e!=="tractor"){w=S=.55
M=y=.42
A=P=.93
L=3.65
var I=1.12
for(v=-1;v<=1;v+=2){x(u,"paint",-.2,1.42,v*.965,2.3,.6,.07,.02)
T(u,"black",-.2,1.735,v*.96,2.32,.04,.11)}x(u,"paint",.93,1.42,0,.07,.6,2,.02)
x(u,"paint",-1.33,1.42,0,.07,.6,2,.02)
T(u,"black",-.2,1.18,0,2.25,.06,1.86)
T(u,"black",-.2,1.15,0,2.4,.08,1.98)
T(u,"tail",-1.375,1.5,.86,.03,.3,.16)
T(u,"tail",-1.375,1.5,-.86,.03,.3,.16)
x(u,"paint",1.965,1.48,0,1.94,.74,2,.04)
_(u,"glass",[[1.02,1.84],[2.9,1.84],[2.36,2.43],[1.08,2.43]],1.82,0)
x(u,"paint",1.72,2.46,0,1.36,.07,1.88,.025)
for(v=-1;v<=1;v+=2){T(u,"paint",2.62,2.135,v*.915,.79,.085,.07,0,0,Math.atan2(.59,-.54))
T(u,"paint",1.9,2.14,v*.915,.1,.6,.07)
T(u,"paint",1.08,2.14,v*.915,.1,.6,.07)
T(u,"black",2.78,2.02,v*1.1,.08,.16,.26)
T(u,"black",2.82,1.95,v*.99,.06,.04,.12)
T(u,"chrome",1.75,1.72,v*1.003,.18,.03,.02)
T(u,"black",1.94,1.48,v*1.003,.012,.72,.012)}T(u,"black",1.72,2.54,0,.22,.1,1.5)
for(m=0;m<6;m++)T(u,"lens",1.835,2.54,-.6+m*.24,.01,.07,.18)
_(u,"paint",[[2.9,1.12],[4.42,1.12],[4.5,1.48],[4.44,1.84],[2.9,1.9]],1.98,.03)
x(u,"paint",3.55,1.92,0,1.1,.1,.8,.03)
T(u,"black",4.55,1.48,0,.05,.5,1.5)
for(m=0;m<3;m++)T(u,"chrome",4.58,1.32+m*.16,0,.02,.035,1.46)
T(u,"lens",4.56,1.62,.74,.04,.16,.3)
T(u,"lens",4.56,1.62,-.74,.04,.16,.3)
x(u,"black",4.6,1.08,0,.22,.24,2.04,.03)
T(u,"black",4.85,1,0,.5,.1,.5)
T(u,"black",5.12,1.02,0,.08,.14,1.5)
for(m=0;m<13;m++)x(u,m%4===0?"black":"orange",5.18,.82,-.6+m*.1,.42,.46,.075,.015);[0,L].forEach(function(e){for(v=-1;v<=1;v+=2){g(u,"black",e,w,v*1.05,w+.12,.2,PI/2-.15,PI+.3)
g(u,"well",e,w,v*.86,w+.06,.36,PI/2-.15,PI+.3)}})
for(v=-1;v<=1;v+=2){T(u,"black",1.55,.98,v*.52,6,.2,.09);[0,L].forEach(function(e){T(u,"satin",e,.82,v*.52,1.3,.06,.08)
b(u,"orange",[e+.18,w,v*.62],[e+.05,1.05,v*.6],.04)
b(u,"orange",[e-.18,w,v*.62],[e-.05,1.05,v*.6],.04)})}b(u,"satin",[.25,w+.02,.1],[2.05,.82,.1],.045)
E(u,"cast",0,w,0,.08,1.72,PI/2,0,0)
u.add("cast",PULL.g.sph,mkM(0,w,.12,0,0,0,.36,.36,.32))
T(u,"cast",2.3,.86,.05,.5,.3,.32)
E(u,"cast",L,w,0,.08,1.72,PI/2,0,0)
u.add("cast",PULL.g.sph,mkM(L,w,-.15,0,0,0,.34,.34,.32))
for(v=-1;v<=1;v+=2){E(u,"chrome",.72,2.15,v*.72,.065,2.1)
E(u,"chrome",.72,3.18,v*.72,.075,.08)
b(u,"satin",[.72,1.2,v*.72],[1.6,.95,v*.3],.05)
R.tips.push(new THREE.Vector3(.72,3.24,v*.72))
R.dirs.push(new THREE.Vector3(-.15,1,0).normalize())}T(u,"black",-1.42,.86,0,.1,.5,.28)
T(u,"black",-1.55,.66,0,.36,.1,.1)
T(u,"satin",-1.72,.66,0,.06,.14,.08)
b(u,"black",[-1.4,.68,0],[-.2,.92,.45],.035)
b(u,"black",[-1.4,.68,0],[-.2,.92,-.45],.035)
for(v=-1;v<=1;v+=2){b(u,"black",[1.05,1,v*1.08],[2.85,1,v*1.08],.035)
T(u,"black",1.4,1.04,v*1,.06,.05,.18)
T(u,"black",2.5,1.04,v*1,.06,.05,.18)
T(u,"black",2.92,1.48,v*1.003,.012,.7,.012)
b(u,"black",[.88,1.72,v*.86],[.88,2.5,v*.86],.035)
for(m=0;m<4;m++)T(u,"black",3.12+m*.1,1.897,v*.62,.05,.012,.3)
T(u,"black",.88,2.6,v*.42,.12,.16,.22)
T(u,"lens",.945,2.6,v*.42,.01,.12,.18)}b(u,"black",[.88,2.5,-.86],[.88,2.5,.86],.035)
b(u,"black",[.88,2.1,-.86],[.88,2.1,.86],.03)
for(m=0;m<5;m++)T(u,"amber",2.37,2.5,-.5+m*.25,.05,.035,.09)
T(u,"black",-1.372,1.6,0,.012,.06,.24)
T(u,"satin",-1.44,1,0,.16,.16,1.92)
T(u,"black",-.6,1.36,.42,.5,.32,.5)
E(u,"chrome",-.6,1.54,.42,.06,.05)
for(m=0;m<6;m++)x(u,m%3===2?"black":"orange",-.42-m*.085,1.44,-.42,.07,.46,.42,.015)
for(v=-1;v<=1;v+=2){var O=new THREE.PlaneGeometry(1.05,.33)
if(v<0)O.rotateY(PI)
u.add("decal",O,mkM(1.55,1.45,v*1.012))}T(u,"suit",1.55,1.98,-.42,.32,.4,.36)
u.add("helmet",PULL.g.sph,mkM(1.6,2.27,-.42,0,0,0,.27,.29,.27))
T(u,"black",1.7,2.27,-.42,.1,.08,.24)
R.hitch=new THREE.Vector3(-1.75,.66,0)
R.front=5.4
R.mid=1.8
R.top=2.6
R.maxPitch=.085
R.bars=null}else{w=.98
S=.52
M=.72
y=.3
A=1.18
P=.86
L=2.85
T(u,"cast",.1,1,0,1.25,.9,1)
E(u,"cast",0,w,0,.15,1.75,PI/2,0,0)
for(v=-1;v<=1;v+=2){g(u,"paintDS",0,w,v*A,w+.12,.86,PI-1.45,2.35)
T(u,"paint",.05,1.42,v*.62,1.5,.06,.26)}T(u,"black",.07,1.43,0,1.36,.06,1.2)
T(u,"glass",.07,2.18,0,1.24,1.44,1.36)
for(m=0;m<4;m++){var G=m&1?.69:-.55,k=m&2?.69:-.69
T(u,"black",G,2.18,k,.07,1.46,.07)}x(u,"white",.07,2.95,0,1.6,.14,1.62,.04)
T(u,"paint",.07,1.5,0,1.28,.12,1.4)
for(m=0;m<4;m++)T(u,"lens",.88,2.92,-.5+m*.33,.02,.06,.16)
T(u,"suit",-.12,1.86,0,.34,.44,.38)
u.add("helmet",PULL.g.sph,mkM(-.08,2.2,0,0,0,0,.27,.29,.27))
T(u,"black",.03,2.2,0,.1,.08,.24)
_(u,"paint",[[.72,1],[3.28,1],[3.34,1.45],[3.22,1.8],[.72,1.9]],.88,.03)
T(u,"black",3.4,1.38,0,.06,.62,.7)
for(m=0;m<4;m++)T(u,"chrome",3.435,1.15+m*.15,0,.02,.03,.66)
T(u,"lens",3.42,1.68,.25,.04,.1,.18)
T(u,"lens",3.42,1.68,-.25,.04,.1,.18)
for(v=-1;v<=1;v+=2){for(m=0;m<5;m++)T(u,"black",2.75,1.25+m*.09,v*.445,.7,.035,.012)
var C=new THREE.PlaneGeometry(1.25,.4)
if(v<0)C.rotateY(PI)
u.add("decal",C,mkM(1.6,1.42,v*.447))}T(u,"black",2,.8,0,2.9,.36,.56)
E(u,"cast",L,S,0,.07,1.5,PI/2,0,0)
T(u,"cast",L,.78,0,.3,.4,.4)
for(v=-1;v<=1;v+=2)T(u,"black",3.95,.8,v*.3,1.3,.12,.08)
T(u,"black",4.58,.92,0,.1,.5,.8)
for(m=0;m<9;m++)x(u,m%3===2?"orange":"black",3.55+m*.11,.78,0,.085,.52,.82,.015)
E(u,"chrome",1.35,2.85,0,.11,1.9)
E(u,"black",1.35,1.95,0,.14,.12)
E(u,"chrome",2.35,2.05,.18,.07,.32)
E(u,"black",2.35,2.25,.18,.12,.16)
R.tips.push(new THREE.Vector3(1.35,3.82,0))
R.dirs.push(new THREE.Vector3(-.1,1,0).normalize())
var F=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.015,14).translate(.12,0,0),a.chrome)
F.position.set(1.23,3.81,0)
F.castShadow=true
R.flap=F
T(u,"black",-.7,.52,0,.5,.1,.18)
T(u,"satin",-.98,.52,0,.08,.16,.08)
for(v=-1;v<=1;v+=2){b(u,"black",[-.45,.72,v*.42],[-1.7,.26,v*.42],.045)
b(u,"black",[-.45,.48,v*.42],[-1.5,.27,v*.42],.035)
E(u,"black",-1.72,.17,v*.42,.12,.08,PI/2,0,0)}E(u,"black",-.45,3.04,.55,.08,.04)
E(u,"amber",-.45,3.12,.55,.065,.13)
for(v=-1;v<=1;v+=2){T(u,"black",-.76,2.93,v*.45,.08,.12,.2)
T(u,"lens",-.805,2.93,v*.45,.01,.09,.16)
b(u,"black",[.69,2.55,v*.69],[.86,2.48,v*1.02],.02)
T(u,"black",.87,2.36,v*1.06,.04,.3,.16)
T(u,"glass",.85,2.36,v*1.06,.01,.26,.13)
T(u,"amber",.55,1.98,v*1.5,.12,.08,.1)
T(u,"tail",-.75,1.83,v*1.5,.1,.08,.1,0,0,.75)
T(u,"chrome",2,1.1,v*.447,2.5,.025,.012)
b(u,"black",[-.35,1.38,v*.24],[-.85,1.05,v*.3],.03)}b(u,"chrome",[.75,1.62,.73],[.75,2.6,.73],.02)
for(m=0;m<2;m++){T(u,"black",1.18,.62+m*.4,.65,.26,.03,.3)}b(u,"black",[1.18,.55,.5],[1.18,1.45,.5],.02)
b(u,"black",[1.18,.55,.8],[1.18,1.45,.8],.02)
E(u,"black",1.8,1,.62,.14,.7,0,0,PI/2)
E(u,"chrome",1.95,1.15,.62,.045,.04)
T(u,"black",.1,2.18,.69,.03,1.4,.012)
T(u,"black",-.22,2.3,.69,.62,.03,.012)
T(u,"chrome",.02,2,.7,.1,.025,.015)
b(u,"satin",[-.45,1.32,0],[-.95,1.02,0],.035)
T(u,"orange",-.62,.86,0,.12,.12,.3)
R.hitch=new THREE.Vector3(-1.02,.52,0)
R.front=4.65
R.mid=1.4
R.top=3.9
R.maxPitch=.105
R.bars=new THREE.Vector3(-1.72,.05,0)}c.position.set(0,w,0)
f.position.set(0,-w,0)
pullBinTo(u,f,i,true)
if(R.flap)f.add(R.flap)
if(B)wk_liner(f,o,B.cab[0],B.cab[1],B.cab[2])
var D=e==="tractor"?r.cream:a.alu,V=e==="tractor"?r.cream:a.alu,z=e==="tractor"?"star":"bead"
for(v=-1;v<=1;v+=2){if(B)[[0,A,w,M,B.rimR,B.kR,l,R.wheelsR],[L,P,S,y,B.rimF,B.kF,f,R.wheelsF]].forEach(function(e){var t=wk_wheel(e[2],e[3],e[4],e[5],v,a[B.mat],B.st)
t.position.set(e[0],e[2],v*e[1])
e[6].add(t)
e[7].push(t.userData.spin)})
if(B)continue
var U=pullWheel(w,M,e==="tractor"?.5:.27,e==="tractor"?"ag":"cut",v,D,z)
U.position.set(0,w,v*A)
l.add(U)
R.wheelsR.push(U.userData.spin)
var N=pullWheel(S,y,e==="tractor"?.26:.27,e==="tractor"?"rib":"cut",v,V,z)
N.position.set(L,S,v*P)
f.add(N)
R.wheelsF.push(N.userData.spin)}R.rr=w
R.rf=S
R.wr=M
R.trR=A
R.wb=L
R.pivot=c
R.body=f
R.mats=i
R.livNum=e==="tractor"?"4020":String((t>>>0)%89+11)
R.livDecal=f.children.filter(function(e){return e.material===i.decal})[0]||null
R.livSpots=B?B.liv:e==="tractor"?[{role:"hood",w:.76,h:.28,p:[2.64,1.852,0],u:[0,0,-1],v:[-.9992,.04,0]}]:[{role:"hood",w:.72,h:.27,p:[3.55,1.976,0],u:[0,0,-1],v:[-1,0,0]},{role:"side",i:0,w:1.45,h:.46,p:[-.2,1.46,1.006],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:1.45,h:.46,p:[-.2,1.46,-1.006],u:[-1,0,0],v:[0,1,0]},{role:"side",i:1,w:.9,h:.34,p:[3.72,1.56,1],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.9,h:.34,p:[3.72,1.56,-1],u:[-1,0,0],v:[0,1,0]}]
l.userData=R
return l}function pullSled(){var e=pullMats(),t=sc_mats(),a=new THREE.Group,r=sc_bin(),o=PULL.g.box,s=PULL.g.cyl,n,i,l=PULL_SLED_L
function c(e,t,a,s,n,i,l,c,f,u){r.add(e,o,mkM(t,a,s,c||0,f||0,u||0,n,i,l))}function f(e,t,a,o){var n=sc_rodM(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Vector3(a[0],a[1],a[2]))
n.multiply((new THREE.Matrix4).makeScale(2*o,1,2*o))
r.add(e,s,n)}for(i=-1;i<=1;i+=2){var u=i*.66
c("sled",-l/2-.1,.98,u,l-.8,.3,.035)
c("sled",-l/2-.1,1.12,u,l-.8,.03,.2)
c("sled",-l/2-.1,.84,u,l-.8,.03,.2)}[-.75,-2.7,-4.6,-6.5,-8.3,-9.4].forEach(function(e){c("sled",e,.98,0,.16,.26,1.3)})
for(i=-1;i<=1;i+=2)f("sled",[-.6,1,i*.62],[-.05,.66,i*.12],.07)
c("cast",-.12,.62,0,.22,.22,.3)
c("satin",.02,.62,0,.12,.06,.12)
c("pan",-1.45,.05,0,2.3,.05,3.1)
c("pan",-.18,.2,0,.42,.05,3.1,0,0,.62)
c("sled",-1.45,.12,1.55,2.3,.18,.05)
c("sled",-1.45,.12,-1.55,2.3,.18,.05)
for(i=-1;i<=1;i+=2){f("cast",[-.7,.08,i*.66],[-.7,.85,i*.66],.06)
f("cast",[-2.3,.08,i*.66],[-2.3,.85,i*.66],.06)
f("sled",[-.7,.1,i*1.4],[-1.6,.86,i*.66],.04)}f("cast",[-8.5,.48,-1.5],[-8.5,.48,1.5],.07)
for(i=-1;i<=1;i+=2)c("sled",-8.5,.72,i*.66,.5,.4,.12)
c("plate",-9.6,.98,0,.9,.06,1.4)
c("cast",-9.75,1.25,0,.35,.5,.45)
c("black",-9.62,1.45,.32,.2,.3,.25)
for(n=0;n<4;n++){var d=n&1?-9.15:-10,p=n&2?.68:-.68
f("sled",[d,1,p],[d,2.55,p],.04)}c("sled",-9.58,2.56,0,.95,.06,1.42)
c("suit",-9.6,1.62,0,.32,.4,.36)
r.add("helmet",PULL.g.sph,mkM(-9.58,1.92,0,0,0,0,.26,.28,.26))
for(i=-1;i<=1;i+=2)c("satin",-l/2+.2,1.15,i*.66,l-1.6,.03,.06)
var h={sled:e.sled,cast:e.cast,pan:e.pan,plate:e.plate,satin:t.satin,black:t.black,suit:e.suit,helmet:e.helmet}
pullBinTo(r,a,h,true)
var m=new THREE.Group,v=sc_bin()
var T=1.7,x=2.1
for(n=0;n<7;n++){v.add(n===6?"orange":"plate",sc_rbox(T,.112,x,.012),mkM(0,1.24+n*.12,0))}v.add("cast",o,mkM(0,1.17,0,0,0,0,T+.1,.06,1.6))
for(i=-1;i<=1;i+=2)for(n=-1;n<=1;n+=2)v.add("satin",s,mkM(n*.6,1.17,i*.66,PI/2,0,0,.14,.22,.14))
v.add("cast",o,mkM(0,2.12,0,0,0,0,.3,.12,.5))
v.add("satin",s,mkM(0,2.2,0,0,0,PI/2,.08,.5,.08))
pullBinTo(v,m,{plate:e.plate,orange:e.orange,cast:e.cast,satin:t.satin},true)
for(i=-1;i<=1;i+=2){var E=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.36),PULL.mats.sign)
var b=E.geometry.attributes.uv,_=PULL_UV.sled
for(n=0;n<b.count;n++)b.setXY(n,_[0]+b.getX(n)*(_[2]-_[0]),_[1]+b.getY(n)*(_[3]-_[1]))
E.position.set(0,1.6,i*(x/2+.004))
if(i<0)E.rotation.y=PI
m.add(E)}m.position.x=PULL_BOX0
a.add(m)
var g=[]
for(i=-1;i<=1;i+=2)for(n=0;n<2;n++){var R=pullWheel(.48,.3,.25,"rib",i,e.cream,"star")
R.position.set(-8.5,.48,i*(.98+n*.34))
a.add(R)
g.push(R.userData.spin)}var w=new THREE.Mesh(PULL.g.mound,PULL.mats.dirt),S=new THREE.Mesh(PULL.g.mound,PULL.mats.dirt),M=new THREE.Mesh(PULL.g.mound,PULL.mats.dirt)
w.position.set(.12,0,0)
S.position.set(-.9,0,1.72)
M.position.set(-.9,0,-1.72);[w,S,M].forEach(function(e){e.receiveShadow=true
e.castShadow=true
e.scale.set(.01,.01,.01)
a.add(e)})
a.userData={box:m,wheels:g,pile:w,pileL:S,pileR:M,hook:new THREE.Vector3(.06,.62,0)}
return a}function pullBoardDraw(e,t){var a=PULL.board
if(!a)return
var r=e.phase||"stage",o=!!e.full,s=e.distFt,n=o&&Math.floor(PULL.t*2.6)%2===0
var i=s!=null&&isFinite(s)?(+s).toFixed(2):null,l=[r,i,e.cls||"",o,n,PULL.night].join("|")
if(!t&&l===a.key)return
if(!t&&r==="pull"&&!o&&PULL.t-a.at<.09)return
a.key=l
a.at=PULL.t
var c=a.cv.getContext("2d"),f="'IBM Plex Mono','Courier New',monospace",u="'Chakra Petch','Arial Narrow',Arial,sans-serif"
c.fillStyle="#060607"
c.fillRect(0,0,512,256)
c.strokeStyle="#34373c"
c.lineWidth=10
c.strokeRect(5,5,502,246)
c.fillStyle="#d97757"
c.fillRect(10,10,492,6)
c.textBaseline="middle"
c.textAlign="left"
c.fillStyle="#d97757"
c.font="700 30px "+u
c.fillText(String(e.cls||"OPEN CLASS").toUpperCase(),24,42,330)
c.textAlign="right"
c.fillStyle="#9aa0a8"
c.font="700 24px "+u
c.fillText(r==="stage"?"HOOKED":r==="pull"?"PULLING":"FINAL",488,42)
if(o){c.textAlign="center"
c.fillStyle=n?"#d97757":"#f4efe2"
c.font="700 96px "+u
c.fillText("FULL PULL",256,132,470)
c.fillStyle="#ffcf73"
c.font="700 44px "+f
c.fillText((i||"300.00")+" FT",256,212)}else{c.textAlign="right"
c.fillStyle="#ffb22c"
c.font="700 112px "+f
c.fillText(i!=null&&r!=="stage"?i:"---.--",420,142)
c.fillStyle="#ffcf73"
c.font="700 38px "+u
c.fillText("FT",488,160)
c.textAlign="left"
c.fillStyle="#7d828a"
c.font="700 22px "+u
c.fillText("PRAIRIE ENGINE WORKS",24,222)
if(i!=null&&r!=="stage"){c.textAlign="right"
c.fillStyle="#ffcf73"
c.font="600 26px "+f
c.fillText((+s*.3048).toFixed(2)+" m",488,222)}}a.tex.needsUpdate=true}function pullSetNight(e){e=!!e
var t=PULL.tier!==GFX
if(PULL.night===e&&!t)return
PULL.night=e
PULL.tier=GFX
var a=PULL.scene,r=GFX==="lite",o=PULL.mats
PULL.sky.material.uniforms.uNight.value=e?1:0
var s=e?STRIP_HOR_N:STRIP_HOR
PULL.horLin=new THREE.Color(s[0],s[1],s[2])
PULL.sunDir=e?STRIP_MOON:STRIP_SUN_DAY
PULL.sun.color.set(e?10466006:16770758)
PULL.sun.intensity=e?.14:1.95
PULL.sun.castShadow=!r
PULL.hemi.intensity=e?.12:.2
PULL.hemi.color.set(e?3819364:13622512)
PULL.hemi.groundColor.set(e?1446670:6969916)
PULL.flood.intensity=e?r?.55:.25:0
o.lamp.color.set(e?16777215:6184542)
if(PULL.beamMesh){PULL.beamMesh.visible=e
o.beam.opacity=e?.014:0
ultraBeam(PULL.beamMesh,o.beam)}if(PULL.wheel)PULL.wheel.bulbs.material.color.set(e?16760944:5583650)
PULL.kit.night(e)
a.environment=stripEnv(e)
PULL.exposure=e?.98:.9
if(PULL.board)PULL.board.mat.color.set(e?16777215:14211288);[PULL.fx,PULL.fxDirt,PULL.fxConf].forEach(function(t){if(t){t.mat.uniforms.uAmb.value=t===PULL.fxConf?1:e?.42:1
t.mat.uniforms.uFogN.value=a.fog.near
t.mat.uniforms.uFogF.value=a.fog.far}})
if(t&&PULL.sun.shadow.map){PULL.sun.shadow.map.dispose()
PULL.sun.shadow.map=null}PULL.spots.forEach(function(e){a.remove(e)
a.remove(e.target)
if(e.shadow&&e.shadow.map)e.shadow.map.dispose()})
PULL.spots=[]
if(e){for(var n=0;n<3;n++){var i=new THREE.SpotLight(16773336,1.5,130,.62,.6,1.5)
i.castShadow=!r&&n===0
if(i.castShadow){i.shadow.mapSize.set(1024,1024)
i.shadow.bias=-.002
i.shadow.normalBias=.05
i.shadow.camera.near=4
i.shadow.camera.far=140}a.add(i)
a.add(i.target)
PULL.spots.push(i)}ultraSpots(PULL.spots)}if(!r)ultraShadow(PULL.sun,2048)
pullProps()}function pullProps(){var e=PULL.scene,t=GFX==="lite"
if(t){if(PULL.props){e.remove(PULL.props)
PULL.props=null}return}if(PULL.props||typeof modelGet!=="function")return
if(!THREE.GLTFLoader){if(window.__pewPost)window.__pewPost(function(t){if(t&&THREE.GLTFLoader&&PULL.scene===e&&GFX!=="lite")pullProps()})
return}var a=new THREE.Group
a.name="pullProps"
PULL.props=a
e.add(a)
PULL_PROPS.forEach(function(e){modelGet(e[0],function(t){if(PULL.props!==a)return
var r=t.clone()
r.rotation.order="YXZ"
r.rotation.set(e[5]||0,e[4],0)
r.position.set(e[1],0,e[3])
r.updateMatrixWorld(true)
r.position.y=e[2]-(new THREE.Box3).setFromObject(r).min.y
r.name="model:"+e[0]
a.add(r)})})}function pullEffects(e,t,a){var r=a.userData,o=PULL.fx,s=PULL.fxDirt,n=GFX==="lite",i=n?.5:1,l=e.phase||"stage"
var c=Math.max(0,+e.v||0),f=clamp(+e.slip||0,0,1),u=clamp(e.smoke==null?.15:+e.smoke,0,1),d=l==="pull"
var p=Math.random,h,m
var v=e.track||null,T=v?clamp(1+1.6*(.5-clamp(+v.moist,0,1))+.6*clamp(+v.cut||0,0,1),.3,2.2):1,x=clamp(+e.runaway||0,0,1)
var E=d?clamp(f*1.25+c*.05,0,1.4):0
var b=clamp(((+e.hp||0)-1500)/3e3,0,1.5)
E*=1+.35*b
if(E>.02){for(m=0;m<2;m++){var _=m?1:-1
_pA.set(a.position.x-r.rr*.55,r.rr*.75,_*r.trR)
var g=E*i*70*t,R=Math.floor(g)+(p()<g%1?1:0)
for(h=0;h<R;h++){var w=2.5+p()*6.5*(.4+f),S=2+p()*5*(.3+f)
s.emit(_pA.x-p()*.3,_pA.y+p()*.4,_pA.z+(p()-.5)*r.wr*.9,c*.4-S,w,_*p()*1.6+(p()-.5),.9+p()*.7,.1+p()*.12,.15+p()*.17,.26,.18,.11,1,{drag:.12,grav:9.8,fin:.02,spin:4})}var M=E*i*34*t,y=Math.floor(M)+(p()<M%1?1:0)
for(h=0;h<y;h++)o.emit(_pA.x-.2,_pA.y+p()*.3,_pA.z+(p()-.5)*r.wr,c*.3-1.5-p()*3.5*(.4+f),2+p()*5*(.4+f),_*p()*1.2,1.2+p()*.7,.5,1.8+p()*1.2,.5,.38,.25,.8,{drag:.55,grav:3.5,fin:.04,spin:1})
var A=E*i*12*t*T,P=Math.floor(A)+(p()<A%1?1:0)
for(h=0;h<P;h++)o.emit(_pA.x-1-p()*2,.6+p()*.8,_pA.z+(p()-.5)*1.5,c*.2-.6,.3+p()*.4,-.3-p()*.4,4+p()*3,1.4,4.2+p()*2.4,.5,.39,.27,.17,{drag:.5,buoy:.12,fin:.15,spin:.3})}}if(d&&c>.15){var L=PULL.sled,H=i*(.6+(+e.boxFrac||0)*1.5)*c*1.4*t*T,B=Math.floor(H)+(p()<H%1?1:0)
for(h=0;h<B;h++){var I=p()<.5?-1:1
o.emit(L.position.x-.2-p()*1.5,.25,I*(1.2+p()*.8),c*.3,.4+p()*.5,I>0?.3:-.9,3.5+p()*2,.8,3.2+p()*1.6,.5,.39,.27,.14,{drag:.6,buoy:.15,fin:.1,spin:.3})}}var O=clamp(((+e.hp||0)-1500)/3e3,0,1.5)
var G=i*(n?16:30)*(.25+u)*(1+.8*O)*t
if(e.killed)G=0
else if(x>0)G*=1+3.5*x
for(m=0;m<r.tips.length;m++){a.userData.body.localToWorld(_pB.copy(r.tips[m]))
_pD.copy(r.dirs[m]).applyQuaternion(r.pivot.quaternion)
var k=Math.floor(G)+(p()<G%1?1:0)
if(O>.25&&d&&!e.killed&&(+e.throttle||0)>.6){var C=i*(n?10:22)*O*t,F=Math.floor(C)+(p()<C%1?1:0)
for(h=0;h<F;h++)o.emit(_pB.x+_pD.x*.1,_pB.y+_pD.y*.1,_pB.z,_pD.x*(5+p()*3)+c,_pD.y*(5+p()*3),_pD.z*(5+p()*3),.12+p()*.1,.3+O*.2,.9+O*.4,1,.55+p()*.2,.15,.55,{drag:1.2,buoy:.3,fin:.02,spin:.2})}for(h=0;h<k;h++){var D=1.8+u*2.2+p()*1.2,V=lerp(lerp(.42,.025,Math.pow(u,.7))+p()*.03,.7+p()*.12,x>0?Math.min(1,.55+x*1.5):0)
o.emit(_pB.x+_pD.x*.05,_pB.y+_pD.y*.05,_pB.z,_pD.x*D+c,_pD.y*D,_pD.z*D+(p()-.5)*.6,2.4+p()*1.6+u*1.2,.3+u*.25,2+u*4+p(),V,V*.98,V*.96,.22+.55*u,{drag:.75,buoy:.12+u*.18,fin:.03,spin:.5})}}if(PULL.confT>0){PULL.confT-=t
var z=i*(n?60:120)*t,U=Math.floor(z)+(p()<z%1?1:0),N=[[1,.48,.1],[.95,.93,.88],[.2,.4,.85],[.95,.78,.15],[.2,.7,.35]]
for(h=0;h<U;h++){var X=N[p()*N.length|0]
PULL.fxConf.emit(a.position.x-6+p()*16,7+p()*4,(p()-.5)*12,(p()-.5)*2,-.5-p(),(p()-.5)*2,4+p()*2,.12,.12,X[0],X[1],X[2],1,{drag:1.6,grav:1.2,fin:.01,spin:9})}}o.step(t,PULL_WIND)
s.step(t,PULL_WIND)
PULL.fxConf.step(t,PULL_WIND)}var PULL_CROWD={decay:.25,lo:.35,hi:.05,f0:7,f1:9,amp:.17,body:.31,head:.75}
function pullCrowd(e){crowdTick(PULL,e,PULL_CROWD)}function pullChain(e,t,a){var r=PULL.chain,o=r.count,s
_pD.subVectors(t,e)
var n=_pD.length()
if(n<1e-4)return
_pD.divideScalar(n)
for(s=0;s<o;s++){var i=(s+.5)/o
_pC.copy(e).addScaledVector(_pD,n*i)
_pC.y-=a*4*i*(1-i)
var l=-a*4*(1-2*i)/Math.max(.2,n)
_pB.copy(_pD)
_pB.y+=l
_pB.normalize()
_pQ.setFromUnitVectors(_sbX,_pB)
_sbQ.setFromAxisAngle(_sbX,s&1?PI/2:0)
_pQ.multiply(_sbQ)
_pM.compose(_pC,_pQ,_sbS.set(n/o/.08,1,1))
r.setMatrixAt(s,_pM)}r.instanceMatrix.needsUpdate=true}var PULL_POSTS=[[14,1.5,6.4],[38,1.2,6.4],[62,1.6,6.4],[86,1.3,6.4],[PULL_LINE+14,1.7,5.6]]
function pullDirect(e,t,a){var r=e.phase||"stage",o=Math.max(0,+e.v||0),s=a.userData,n=a.position.x,i=n+s.front,l=PULL.sled,c=l.position.x,f=c-PULL_SLED_L,u=+e.x||0
if(e.tv&&r==="pull"&&!PULL.skip){trackCam(PULL,PULL_POSTS,_pt.set(n+s.mid-1,1.4,-.2),4.6,t)
bandLens(camAim(PULL,.2))
return}var d=PULL.shot,p
if(PULL.skip)d="stop"
else if(r==="stage")d="stage"
else if(r==="pull"){if(d===null||d==="stage"||d==="stop")d=PULL.pullT<1.5?"launch":"side"
if(d==="launch"&&PULL.shotT>2.4)d="side"
if(u>PULL_LINE-16&&o>.6&&u<PULL_LINE-3&&d!=="line"&&PULL_LINE+14-i>8)d="line"
else if(d==="side"&&PULL.shotT>4.2)d=o>.9&&u<PULL_LINE-30?"low":"sled"
else if(d==="low"&&(PULL.shotT>3.2||PULL.fixX-i<3.5))d="sled"
else if(d==="sled"&&PULL.shotT>3.6)d="side"
else if(d==="line"&&PULL.fixX-i<5.5)d="side"}else{if(d!=="stop"&&!(d==="line"&&PULL.doneT<1.6))d="stop"}if(d!==PULL.shot){if(d==="low")PULL.fixX=i+7+o*.8
if(d==="line")PULL.fixX=PULL_LINE+14}sceneCut(PULL,d)
PULL.shotT+=t
PULL.cutT+=t
p=PULL.shotT
var h=44,m=false,v=0,T=0,x=n+s.mid
switch(d){case"stage":{var E=Math.min(2.5,p*.22)
_pw.set(i+4.6-E,2.3,6.4-E*.5)
_pt.set(n-3.2,.9,-.4)
h=46
break}case"launch":m=true
v=n
_pw.set(-3.4,1.05,4.3)
_pt.set(1.6,1.25,-.2)
h=50
T=4
PULL.shake=Math.max(PULL.shake,.06*clamp(+e.slip||0,0,1))
break
case"side":m=true
v=x
_pw.set(.2,1.5+s.top*.45,6)
_pt.set(-1.2,s.top*.55,-.8)
h=62
T=3
break
case"low":_pw.set(PULL.fixX,.42,2.7)
_pt.set(n+s.mid*.6,1.25+s.top*.12,0)
h=42
break
case"sled":m=true
v=f
_pw.set(-4.2,3.7,5.6)
_pt.set(PULL_SLED_L+2.4,.9,-.2)
h=48
T=3
break
case"line":_pw.set(PULL.fixX,1.7,5.6)
_pt.set(n+s.mid,1.2,0)
h=40
break
case"stop":{var b=Math.min(3,p*.25)
_pw.set(f-10+b,3.4-b*.2,7-b*.3)
_pt.set(c+10,4.4,-1.8)
h=36
break}}if(m){if(PULL.snap||!PULL.relOn){_pr.copy(_pw)
_prt.copy(_pt)}else{var _=1-Math.exp(-T*t)
_pr.lerp(_pw,_)
_prt.lerp(_pt,_)}_pw.copy(_pr)
_pt.copy(_prt)
_pw.x+=v
_pt.x+=v
PULL.relOn=true}else PULL.relOn=false
if(PULL.snap){PULL.fov=h
PULL.snap=false
PULL.camTgt.copy(_pt)}else PULL.fov+=(h-PULL.fov)*(1-Math.exp(-6*t))
PULL.camPos.copy(_pw)
if(m)PULL.camTgt.copy(_pt)
else PULL.camTgt.lerp(_pt,1-Math.exp(-8*t))
var g=1-smoothstep(0,.15,PULL.cutT)
if(g>0)PULL.camPos.addScaledVector(_pD.subVectors(PULL.camPos,PULL.camTgt),.06*g)
PULL.shake*=Math.exp(-t*3.5)
bandLens(camAim(PULL,.2))}function pullComposer(){if(PULL.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(PULL.composer)
if(!a){try{var r=ultraRenderPass(PULL.scene,PULL.cam,"pull")
a=ultraComposerMark(fxComposer(r))
var o=fxBloom(.3,.4,.9)
a.addPass(o)
PULL.bloom=o
fxFinish(a,o)
PULL.composer=a
PULL.cSize=""}catch(e){PULL.composer=false
return null}}var s=e.x+"x"+e.y+"@"+t
if(PULL.cSize!==s){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
PULL.cSize=s}var n=!!PULL.night,i=PULL.bloom
i.strength=n?.6:.25
i.threshold=n?.72:.92
i.radius=n?.5:.4
return a}function pullRender(){var e=PULL.scene,t=PULL.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?pullComposer():null
if(a)e.fog.color.copy(PULL.horLin)
else e.fog.color.copy(PULL.horLin).convertLinearToSRGB()
PULL.sky.position.copy(t.position);[PULL.fx,PULL.fxDirt,PULL.fxConf].forEach(function(e){if(e)e.mat.uniforms.uFog.value.copy(PULL.horLin)})
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=PULL.exposure
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(a)a.render()
else renderer.render(e,t)
PULL.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,shot:PULL.shot,parts:PULL.fx.P.length+PULL.fxDirt.P.length+PULL.fxConf.P.length}
o.autoReset=s
renderer.toneMappingExposure=r}function pullReset(){[PULL.fx,PULL.fxDirt,PULL.fxConf].forEach(function(e){if(e)e.clear()})
PULL.shot=null
PULL.prev={}
PULL.shake=0
PULL.cheer=0
PULL.confT=0
PULL.skip=false
PULL.x0=null
PULL.pullT=0
PULL.doneT=0
PULL.tension=0
if(PULL.crowd&&PULL.crowd.live)pullCrowd(0)
if(PULL.ruts){PULL.ruts.tyre.forEach(function(e){e.visible=false})
PULL.ruts.pan.visible=false}if(PULL.board)PULL.board.key=""}function pullUpdate(e,t){if(!PULL.built)buildPullScene()
var a=PULL.scene
PULL.t+=t
if(PULL.tier!==GFX||PULL.night!==!!e.night)pullSetNight(!!e.night)
var r=e.vehicle==="tractor"?"tractor":"truck",o=e.color!=null?e.color:r==="tractor"?14247452:10693158,s=r+":"+o+(GFX==="lite"?"":":"+SCB.n)
if(!PULL.veh[s]){wk_prune(PULL)
PULL.veh[s]=pullVehicle(r,o)
a.add(PULL.veh[s])}for(var n in PULL.veh)PULL.veh[n].visible=n===s
var i=PULL.veh[s],l=i.userData
PULL.cur=i
pullLivery(l)
var c=e.phase||"stage",f=+e.x||0,u=Math.max(0,+e.v||0),d=clamp(+e.slip||0,0,1),p=clamp(+e.hop||0,0,1),h=clamp(+e.boxFrac||0,0,1),m
if(c==="stage"&&PULL.prev.phase&&PULL.prev.phase!=="stage")pullReset()
if(c!=="stage"&&PULL.prev.phase==="stage"){PULL.cheer=Math.max(PULL.cheer,.9)}if(c==="pull")PULL.pullT+=t
if(c==="done")PULL.doneT+=t
if(e.full&&!PULL.prev.full){PULL.cheer=2.4
PULL.confT=5
PULL.shake=Math.max(PULL.shake,.25)}if(c==="done"&&PULL.prev.phase==="pull"&&!e.full)PULL.cheer=Math.max(PULL.cheer,1)
if(PULL.x0==null||c==="stage")PULL.x0=f
if(+e.runaway>0&&!e.killed)PULL.shake=Math.max(PULL.shake,.05+.1*clamp(+e.runaway,0,1))
if(PULL.trackMat){var v=e.track||null,T=v?clamp(+v.moist,0,1):.5,x=v?clamp(+v.cut||0,0,1):0,E=T.toFixed(2)+"|"+x.toFixed(2)
if(PULL.trackKey!==E){PULL.trackKey=E
var b=T-.5,_=(b>0?1-.62*b:1-.5*b)*(1-.07*x)
PULL.trackMat.color.setRGB(_,_*(1-.03*Math.abs(b)),_*(1-.08*Math.abs(b)))
if(PULL.mats.dirt)PULL.mats.dirt.color.setHex(10125936).multiplyScalar(_)}}i.position.set(f-l.hitch.x,0,0)
var g=c==="pull"?.4+.6*h:0,R=l.maxPitch*p+.012*g*(1+d)+(c==="pull"?Math.sin(PULL.t*9)*.004*d:0)
var w=Math.min(8,Math.ceil(t/.01)),S=w?t/w:0,M=8,y=.32
for(m=0;m<w;m++){l.pv+=(M*M*(R-l.pitch)-2*y*M*l.pv)*S
l.pitch+=l.pv*S}var A=l.maxPitch+.012
if(l.pitch>A){l.pitch=A
if(l.pv>0)l.pv*=-.3}if(l.pitch<-.012){l.pitch=-.012
if(l.pv<0)l.pv=0}var P=(+e.rpm||800)/60
l.pivot.rotation.z=l.pitch
l.pivot.position.y=l.rr-.025*g+Math.sin(PULL.t*P*1.3)*.0025
var L=u*(1+2.2*d)+d*(c==="pull"?5:0),H=L/l.rr,B=l.pitch>.03?l.spinF*.98:u/l.rf
l.spinF=B
l.spinR=H
for(m=0;m<l.wheelsR.length;m++){var I=l.wheelsR[m]
I.rotation.y=(I.rotation.y-H*t)%TAU}for(m=0;m<l.wheelsF.length;m++){var O=l.wheelsF[m]
O.rotation.y=(O.rotation.y-B*t)%TAU}if(l.flap){l.flap.rotation.z=clamp(.25+(+e.smoke||0)*1.1+(c==="pull"?.3:0),0,1.35)+Math.sin(PULL.t*P*.9)*.08}i.updateMatrixWorld(true)
PULL.tension+=((c==="stage"?0:1)-PULL.tension)*Math.min(1,t*5)
var G=PULL.sled,k=G.userData
i.userData.body.localToWorld(_pA.copy(l.hitch))
G.position.set(_pA.x-PULL_CHAIN+(1-PULL.tension)*.25,0,0)
G.rotation.z=c==="pull"?Math.sin(PULL.t*11)*.0018*Math.min(1,u):0
k.box.position.x=lerp(PULL_BOX0,PULL_BOX1,h)
for(m=0;m<k.wheels.length;m++){var C=k.wheels[m]
C.rotation.y=(C.rotation.y-u/.48*t)%TAU}var F=Math.max(0,f-PULL.x0),D=clamp(F/3,0,1)*(.35+.65*h),V=.06+.42*D
k.pile.scale.set(.3+.35*D,V*.8,1.55+.15*D)
k.pileL.scale.set(.9*D+.01,V*.6+.01,.35*D+.01)
k.pileR.scale.copy(k.pileL.scale)
G.updateMatrixWorld(true)
G.localToWorld(_pB.copy(k.hook))
pullChain(_pA,_pB,(1-PULL.tension)*.22+.01)
var z=PULL.ruts,U=PULL.x0-l.hitch.x,N=i.position.x,X=N-U
for(m=0;m<2;m++){var W=z.tyre[m]
W.visible=X>.05
if(W.visible){W.position.set((U+N)/2,.012,(m?1:-1)*l.trR)
W.scale.set(X,1,l.wr*.95)}}var K=PULL.x0-PULL_CHAIN-1.4,Y=G.position.x-1.4,q=Y-K
z.pan.visible=q>.05
if(z.pan.visible){z.pan.position.set((K+Y)/2,.008,0)
z.pan.scale.set(q,1,3)}pullEffects(e,t,i)
pullCrowd(t)
pullBoardDraw(e,false)
var j=PULL.wheel
if(j){var Z=PULL.t*.06
j.g.rotation.z=Z
for(m=0;m<16;m++){var Q=Z+m/16*TAU
_pM.compose(_pC.set(j.hub.x+Math.cos(Q)*j.R,j.hub.y+Math.sin(Q)*j.R-.9,j.hub.z),_sbQ.set(0,0,0,1),_sbS.set(1.1,1.2,1.4))
j.cars.setMatrixAt(m,_pM)}j.cars.instanceMatrix.needsUpdate=true}PULL.flags.forEach(function(e){var t=e.m.geometry.attributes.position,a=e.base
for(var r=0;r<t.count;r++){var o=a[r*3]
t.setZ(r,Math.sin(o*2.4-PULL.t*5+e.ph)*.12*o/2.2)}t.needsUpdate=true})
pullDirect(e,t,i)
var J=_pC.copy(PULL.camPos).lerp(PULL.camTgt,.6)
J.y=0
PULL.sun.position.copy(J).addScaledVector(PULL.sunDir,120)
PULL.sun.target.position.copy(J)
PULL.sun.target.updateMatrixWorld()
if(PULL.flood.intensity>0){PULL.flood.position.set(J.x-20,60,40)
PULL.flood.target.position.copy(J)
PULL.flood.target.updateMatrixWorld()}if(PULL.spots.length){var $=PULL.poles.slice().sort(function(e,t){return Math.abs(e.x-J.x)-Math.abs(t.x-J.x)})
PULL.spots.forEach(function(e,t){var a=$[t]
if(!a)return
e.position.copy(a)
e.target.position.set(lerp(a.x,J.x,.5),0,0)
e.target.updateMatrixWorld()})}PULL.prev={phase:c,full:!!e.full}}var BOG_W=10,BOG_WIND=new THREE.Vector3(-.8,0,.6),_bA=new THREE.Vector3,_bB=new THREE.Vector3,_bw=new THREE.Vector3,_bt=new THREE.Vector3,_br=new THREE.Vector3,_brt=new THREE.Vector3
var BOG_GLSL_GROUND=["uniform float uLen;","vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; if(p.x>0.0 && p.x<uLen && abs(p.y)<5.0) discard;","  float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(20.0,120.0,d), mid=1.0-smoothstep(100.0,900.0,d);","  vec3 grass=vec3(0.11,0.155,0.055)*(0.8+0.35*sn(p*0.08))*(0.9+0.2*sn(p*1.9)*fine);","  grass*=bkGrass(p,0.85);","  float worn=smoothstep(0.5,0.8,sn(p*0.06+3.0))*0.6;","  vec3 c=mix(grass,vec3(0.27,0.21,0.14)*(0.85+0.3*sn(p*0.7)),worn);","  float lane=(1.0-smoothstep(5.0,6.5,abs(p.y)))*smoothstep(-58.0,-55.0,p.x)*(1.0-smoothstep(uLen+26.0,uLen+30.0,p.x));","  vec3 dirt=vec3(0.30,0.22,0.14)*(0.8+0.3*sn(p*0.9))+vec3(0.04,0.03,0.02)*(sn(p*6.0)-0.5)*fine;","  float tr=exp(-pow((abs(p.y)-1.0)/0.35,2.0))*0.5;","  dirt=mix(dirt,dirt*0.7,tr);","  float wet=(1.0-smoothstep(7.0,10.0,abs(p.y)))*smoothstep(-4.0,0.0,p.x)*(1.0-smoothstep(uLen,uLen+8.0,p.x));","  dirt=mix(dirt,vec3(0.16,0.11,0.07)*(0.85+0.3*sn(p*1.3)),wet*0.8);","  dirt*=bkDirt(p,0.8);","  c=mix(c,dirt,max(lane,wet*0.9));","#if STRIP_TIER>=1","  float gh, dh; vec3 gm=sfGrassFx(p,gh), dm=sfDirtFx(p,0.75,dh); float wd=max(lane,wet*0.9); c*=mix(mix(gm,dm,worn/0.6),dm,wd); gH=mix(mix(gh,dh,worn/0.6),dh,wd); gHK=1.0; gBn=gBk*wd;","  gH-=0.05*tr*lane; float pud=wet*smoothstep(0.6,0.68,sn(p*0.85+4.0)+0.12*sn(p*4.0)); c*=1.0-0.45*pud; gH*=1.0-pud;","#endif","  float lot=smoothstep(16.0,17.0,p.y)*(1.0-smoothstep(46.0,47.0,p.y))*smoothstep(-50.0,-49.0,p.x)*(1.0-smoothstep(uLen+20.0,uLen+21.0,p.x));","  c=mix(c,vec3(0.30,0.27,0.22)*(0.8+0.35*sn(p*0.9)),lot);","#if STRIP_TIER>=1","  float gvH; vec3 gvm=sfGravelFx(p,gvH); c*=mix(vec3(1.0),gvm,lot); gH=mix(gH,gvH,lot);","#endif","  vec2 q=(p+vec2(800.0,800.0))/805.0; vec2 cell=floor(q); float h=sh(cell+11.0);","  vec3 fc= h<0.25?vec3(0.40,0.30,0.11): h<0.45?vec3(0.50,0.42,0.03): h<0.62?vec3(0.11,0.17,0.05): h<0.8?vec3(0.30,0.23,0.12):vec3(0.18,0.13,0.08);","  fc*=0.9+0.22*(sn(p*0.006+cell*7.0)-0.5)*mid;","  float fair=1.0-smoothstep(140.0,170.0,max(abs(p.x-40.0),abs(p.y)));","#if STRIP_TIER>=1","  gH*=fair; rough=mix(0.96,0.7,wet); rough=mix(rough,0.12,pud*fair); c=mix(fc,c,fair); return c; }","#else","  c=mix(fc,c,fair); rough=mix(0.96,0.7,wet); return c; }","#endif"].join("\n")
function bogMudPaint(e,t,a,r){var o=e.getContext("2d"),s=e.width,n=e.height,i,l=function(){r=r*16807%2147483647
return r/2147483647}
var c=a<.45?[104,68,38]:[92,72,52],f=a<.45?[52,32,18]:[50,40,30]
c=[lerp(c[0],90,a),lerp(c[1],70,a),lerp(c[2],50,a)]
o.fillStyle="rgb("+c.map(Math.round).join(",")+")"
o.fillRect(0,0,s,n)
var u=o.getImageData(0,0,s,n),d=u.data
for(var p=0;p<n;p++)for(i=0;i<s;i++){var h=fbm(i/s*t/8,p/n*1.3,4,3,5)*.7+hashi(i,p,9)*.3,m=(p*s+i)*4,v=Math.min(1,Math.min(p,n-1-p)/(n*.12))
var T=.72+.55*h
d[m]=d[m]*T*(.8+.2*v)
d[m+1]=d[m+1]*T*(.8+.2*v)
d[m+2]=d[m+2]*T*(.82+.18*v)}o.putImageData(u,0,0)
var x=Math.round(6+10*(1-a))
for(i=0;i<x;i++){var E=l()*s,b=n*(.15+.7*l()),_=s*(.01+.03*l()),g=n*(.06+.12*l())
o.fillStyle="rgba("+f.join(",")+","+(.35+.3*(1-a))+")"
o.beginPath()
o.ellipse(E,b,_,g,0,0,TAU)
o.fill()}if(a<.4){for(i=0;i<60;i++){o.fillStyle="rgba(200,180,150,"+(.06+.08*l())+")"
o.beginPath()
o.ellipse(l()*s,n*(.1+.8*l()),2+l()*6,1+l()*2,0,0,TAU)
o.fill()}}else{o.strokeStyle="rgba(40,32,24,0.35)"
o.lineWidth=1
for(i=0;i<90;i++){var R=l()*s,w=l()*n
o.beginPath()
o.moveTo(R,w)
o.lineTo(R+(l()-.5)*14,w+(l()-.5)*6)
o.stroke()}}}function bogMudBuild(e,t){var a=GFX==="lite",r=Math.max(20,+e.len||70),o=Math.round((t||1)*20)/20,s=[e.seed,r,e.cons,a?"l":GFX,o,+e.pitK||1,(e.hz||[]).length,e.depth?1:0].join("|")
if(BOG.mudKey===s&&BOG.mud)return
BOG.mudKey=s
if(BOG.mud){BOG.scene.remove(BOG.mud)
BOG.mud.geometry.dispose()}var n=bogPitInit(e,r),i=bogPitGeo(n,o,a)
BOG.mudLen=r
BOG.rutLast={}
BOG.rutC0=1e9
BOG.rutC1=-1
BOG.texC0=1e9
BOG.texC1=-1
BOG.holeDone=false
var l=a?512:1024,c=a?64:128
if(!BOG.mudCv||BOG.mudCv.width!==l){BOG.mudCv=newCanvas(l,c)
if(BOG.mudTex)BOG.mudTex.dispose()
BOG.mudTex=new THREE.CanvasTexture(BOG.mudCv)
BOG.mudTex.encoding=THREE.sRGBEncoding
BOG.mudTex.anisotropy=MAXANISO}bogMudPaint(BOG.mudCv,r,+e.cons||.5,(e.seed>>>0)%2147483646+1)
bogPitPaint(BOG.mudCv,n)
BOG.mudTex.needsUpdate=true
BOG.mats.mud.map=BOG.mudTex
BOG.mats.mud.roughness=lerp(.22,.48,clamp(+e.cons||.5,0,1))
BOG.mats.mud.needsUpdate=true
var f=BOG.mats.mud.defines=Object.assign({},BOG.mats.mud.defines||{})
if(a)f.BOG_LITE=""
else delete f.BOG_LITE
if(BOG.mudU)BOG.mudU.uCons.value=n.cons
BOG.mud=new THREE.Mesh(i,BOG.mats.mud)
BOG.mud.receiveShadow=true
BOG.scene.add(BOG.mud)
bogPitWater(n,a)
bogPitBerms(r,a)
BOG.paintX=-1e9
BOG.rutDirty=0
if(BOG.farWall)BOG.farWall.position.x=r+13
if(BOG.groundMat&&BOG.groundMat.userData.uLen)BOG.groundMat.userData.uLen.value=r
if(BOG.marks)BOG.marks.forEach(function(e){e.visible=e.userData.d<r})}function bogMudTrack(e,t,a,r,o){var s=BOG.mudCv
if(!s)return
var n=s.getContext("2d"),i=s.width,l=s.height,c=BOG.mudLen,f=Math.max(0,Math.min(c,e)),u=Math.max(0,Math.min(c,t))
if(u<=f)return
var d=f/c*i,p=u/c*i,h=[-a,a]
for(var m=0;m<2;m++){var v=(h[m]/BOG_W+.5)*l,T=r/BOG_W*l
n.fillStyle="rgba(22,15,9,"+(.28+.4*o)+")"
n.fillRect(d,v-T/2,p-d+1,T)
n.fillStyle="rgba(150,120,90,"+(.05+.08*o)+")"
n.fillRect(d,v-T/2-2,p-d+1,2)
n.fillRect(d,v+T/2,p-d+1,2)}n.fillStyle="rgba(30,20,12,"+(.1+.1*o)+")"
n.fillRect(d,l*.5-a/BOG_W*l*.6,p-d+1,a/BOG_W*l*1.2)
BOG.texC0=Math.min(BOG.texC0,d-3)
BOG.texC1=Math.max(BOG.texC1,p+3)}function bogMudRut(e,t,a,r,o,s){if(GFX!=="lite")bogPitRut(e,t,a,r,o,s)}function bogMudReset(){BOG.mudKey=""
BOG.rutLast={}}function bogAtlas(){var e=newCanvas(1024,256),t=e.getContext("2d"),a="'Chakra Petch','Arial Narrow',Arial,sans-serif",r
function o(e,r,o,s,n,i,l,c,f){t.fillStyle=n
t.fillRect(e,r,o,s)
t.fillStyle=i
t.font="700 "+c+"px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(l,e+o/2,r+s/2+2,o-16)
if(f){t.fillStyle=f
t.fillRect(e,r+s-7,o,5)}}o(0,0,1024,62,"#141413","#d97757","PRAIRIE ENGINE WORKS · MUD BOG",40,"#d97757")
o(0,64,340,60,"#d97757","#141413","PRAIRIE ENGINE WORKS",30,"#141413")
o(342,64,340,60,"#141413","#d97757","COULEE FUELS",40,"#d97757")
o(684,64,340,60,"#131416","#f2c22c","NORTHWIND TYRE",38,"#f2c22c")
for(r=0;r<9;r++){var s=r*113
t.fillStyle="#141413"
t.fillRect(s,128,111,126)
t.fillStyle=r%2?"#f4efe2":"#d97757"
t.fillRect(s+5,133,101,116)
t.fillStyle="#141413"
t.font="700 56px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText(String((r+1)*10),s+55,180)
t.font="700 18px "+a
t.fillText("METRES",s+55,228)}var n=new THREE.CanvasTexture(e)
n.encoding=THREE.sRGBEncoding
n.anisotropy=MAXANISO
return n}var BOG_UV={long:[0,1-62/256,1,1],ban:[[0,1-124/256,340/1024,1-64/256],[342/1024,1-124/256,682/1024,1-64/256],[684/1024,1-124/256,1,1-64/256]],mark:function(e){return[e*113/1024,1-254/256,(e*113+111)/1024,1-128/256]}}
function bogBuild(e,t,a,r){var o=STRIP.scene
STRIP.scene=BOG.scene
var s=e.build(t,a,r)
STRIP.scene=o
return s}var BOG_BANK=1.8
function bogBankY(e,t){var a=-BOG_W/2-t,r=smoothstep
return BOG_BANK*r(3.4,15,a)*(1-r(34,45,a))*r(-52,-34,e)*(1-r(112,132,e))*(1+.05*Math.sin(e*.23+t*.31)*(1-r(18,21,a)))}function buildBogScene(){var e=new THREE.Scene
BOG.scene=e
BOG.tier=GFX
var t=GFX==="lite",a,r,o,s,n,i=BOG.mats
var l=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
if(!PULL.g)PULL.g={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,14),cyl8:new THREE.CylinderGeometry(.5,.5,1,8),sph:new THREE.SphereGeometry(.5,12,8),plane:new THREE.PlaneGeometry(1,1).rotateX(-PI/2)}
var c=new THREE.HemisphereLight(13622512,6969916,.3)
e.add(c)
BOG.hemi=c
var f=new THREE.DirectionalLight(16770756,1.45)
f.shadow.mapSize.set(2048,2048)
var u=f.shadow.camera
u.left=-24
u.right=24
u.top=24
u.bottom=-24
u.near=1
u.far=260
f.shadow.bias=-6e-4
f.shadow.normalBias=.03
e.add(f)
e.add(f.target)
BOG.sun=f
var d=new THREE.DirectionalLight(16773852,0)
d.position.set(0,40,30)
e.add(d)
e.add(d.target)
BOG.flood=d
var p=new THREE.Mesh(new THREE.SphereGeometry(2600,40,20),stripSkyMat())
p.frustumCulled=false
stripSkyLate(p)
e.add(p)
BOG.sky=p
e.fog=new THREE.Fog(16777215,150,2700)
BOG.fog=e.fog
var h={value:75},m=stripSurfMat(BOG_GLSL_GROUND,null,{uLen:h})
m.userData.uLen=h
m.customProgramCacheKey=function(){return"bog_ground"}
BOG.groundMat=m
var v=new THREE.Mesh(new THREE.PlaneGeometry(6e3,6e3,24,24),m)
v.rotation.x=-PI/2
v.position.set(40,-.02,0)
v.receiveShadow=true
e.add(v)
i.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
i.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.65})
i.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:7829367})
i.beam=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide})
i.sign=new THREE.MeshStandardMaterial({map:bogAtlas(),roughness:.72})
i.dirt=new THREE.MeshStandardMaterial({color:sc(5914665),roughness:1})
i.mud=new THREE.MeshStandardMaterial({color:11575440,roughness:.3,metalness:0,envMapIntensity:.45})
bogMudWet(i.mud)
bogMudMatDetail(i.mud)
var T=BOG.kit=new VenueSet(e),x=new StripBatch,E=9278102,b=12172996,_=2763823,g=1710620
BOG.bermKey=""
var R=new THREE.Group
for(n=-6;n<=6.1;n+=.8)for(r=0;r<3;r++){var w=new THREE.Mesh(PULL.g.cyl8,new THREE.MeshStandardMaterial({color:sc(g),roughness:.95}))
w.scale.set(.72,.3,.72)
w.position.set(r&1?.35:0,.17+r*.3,n)
R.add(w)}R.position.set(88,0,0)
e.add(R)
BOG.farWall=R
for(s=-30;s<110;s+=3){x.add("metal","cyl6",[s,.55,-BOG_W/2-3.6],[.07,1.1,.07],E)}x.add("metal","cyl6",[40,1.08,-BOG_W/2-3.6],[.06,140,.06],b,[0,0,PI/2])
x.add("metal","cyl6",[40,.6,-BOG_W/2-3.6],[.06,140,.06],b,[0,0,PI/2])
for(s=-24,r=0;s<104;s+=9,r++)x.add("sign","plane",[s,.82,-BOG_W/2-3.55],[5.4,.62,1],16777215,[0,0,0],BOG_UV.ban[r%3])
BOG.marks=[]
var S=function(t){var a=(t+1)*10,r=BOG_W/2+4.4,o=new THREE.Group
o.userData.d=a
var s=new THREE.Mesh(PULL.g.cyl8,new THREE.MeshStandardMaterial({color:sc(E),roughness:.5,metalness:.6}))
s.scale.set(.1,2.4,.1)
s.position.y=1.2
o.add(s)
var n=new THREE.PlaneGeometry(1.2,1.36),l=n.attributes.uv,c=BOG_UV.mark(t)
for(var f=0;f<l.count;f++)l.setXY(f,c[0]+l.getX(f)*(c[2]-c[0]),c[1]+l.getY(f)*(c[3]-c[1]))
var u=new THREE.Mesh(n,i.sign)
u.position.set(0,2.5,-.06)
u.rotation.y=PI
o.add(u)
o.position.set(a,0,r)
o.rotation.y=-.35
e.add(o)
BOG.marks.push(o)}
for(a=0;a<9;a++)S(a);(function(){var t=new THREE.PlaneGeometry(190,44,60,30).rotateX(-PI/2),a=t.attributes.position,r
t.translate(40,0,-BOG_W/2-26)
for(r=0;r<a.count;r++)a.setY(r,bogBankY(a.getX(r),a.getZ(r))-.03)
t.computeVertexNormals()
var o=new THREE.Mesh(t,m)
o.receiveShadow=true
e.add(o)})()
var M=[15328988,1776928,10365474,2246799,13685718,2911034,16742938,7040884]
for(a=0;a<12;a++){var y=-26+a*11+l(a)*4,A=-BOG_W/2-25-l(a+3)*4,P=M[a%M.length],L=.08*(l(a+7)-.5)
T.place("truck",y,BOG_BANK,A,L,{c1:P})}BOG.poles=[];[[-14,-BOG_W/2-8],[20,-BOG_W/2-8],[54,-BOG_W/2-8],[88,-BOG_W/2-8],[-4,BOG_W/2+10],[30,BOG_W/2+10],[64,BOG_W/2+10],[96,BOG_W/2+10]].forEach(function(e){var t=e[0],a=e[1],r=a<0?18:16,o=a<0?1:-1
vkLight(T,"pole",t,a,a<0?0:PI,r)
x.add("beam","beam",[t,r/2,a+o*r*.18],[6,r,6],16771264,[-o*.36,0,0])
BOG.poles.push(new THREE.Vector3(t,r+.8,a))})
x.box("solid",44,1.6,BOG_W/2+16,7,2.6,2.6,15196886)
x.box("solid",44,3.05,BOG_W/2+16,7.3,.25,2.9,2763823)
x.add("sign","plane",[44,2.2,BOG_W/2+14.68],[6.4,.6,1],16777215,[0,PI,0],BOG_UV.long)
T.place("concession",70,0,BOG_W/2+15,PI,{c1:10365474,c2:15855074})
for(a=0;a<7;a++){s=-34+a*21+l(a+31)*5
n=BOG_W/2+27+l(a+5)*4
T.place(a%3===1?"trailer":"rig",s,0,n+5,-PI/2+(l(a)-.5)*.2,{c1:M[(a+2)%M.length],c2:M[(a+5)%M.length]})
T.place("canopy",s+5,0,n-3,0,{c1:M[(a*3+1)%M.length]})
if(a%2)T.put("cart",s+9,0,n-2,l(a)*3,{cast:true})}vkLoos(T,77.3,BOG_W/2+16)
T.place("elevator",150,0,-150,.3,{c1:9318179})
T.place("elevator",180,0,-160,.3,{c1:14275782,s:[.9,.9,.9]})
T.place("barn",-80,0,120,.4,{c1:10104354})
var H=bogProps(x,e,t)
T.close(i)
bogBuild(x,"solid",i.solid,!t)
bogBuild(x,"metal",i.metal,!t)
bogFlagman(e)
bogBuild(x,"sign",i.sign,false)
BOG.beamMesh=bogBuild(x,"beam",i.beam,false)
if(BOG.beamMesh){BOG.beamMesh.receiveShadow=false
BOG.beamMesh.visible=false
BOG.beamMesh.renderOrder=4}sceneTrees(e,treeRing(40,0,195,150,.2,60,l),l);(function(){var a=H,r=t?.35:ULT()?.88:.6
for(var o=0;o<8;o++){var s=-BOG_W/2-4.6-o*1
for(var n=-22;n<104;n+=.62){if(l(n*3.1+o*17.7)>r*(1-o*.06))continue
var i=s+(l(n*1.7+o)-.5)*.4
a.push([n+(l(n+o)-.5)*.3,bogBankY(n,i),i])}}BOG.crowd=venueCrowd(e,a,l,true)})()
bogFxBuild(e,t)
BOG.cam=new THREE.PerspectiveCamera(46,1,.3,3600)
BOG.built=true
BOG.night=null
bogSetNight(false)}function bogMudWet(e){var t={value:0}
e.userData.uDay=t
e.onBeforeCompile=function(e){e.uniforms.uMudDay=t
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\n#ifdef MUD_VAR\nvarying vec2 vMw;\n#endif").replace("#include <project_vertex>","#include <project_vertex>\n#ifdef MUD_VAR\nvMw=(modelMatrix*vec4(transformed,1.0)).xz;\n#endif")
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nuniform float uMudDay;\n#ifdef MUD_VAR\nvarying vec2 vMw;\n"+STRIP_GLSL_NOISE+"\n#endif").replace("#include <color_fragment>","#include <color_fragment>\n#ifdef MUD_VAR\nfloat mTone=sn(vMw*0.33)*0.65+sn(vMw*1.6+3.1)*0.35, mWet=smoothstep(0.42,0.68,sn(vMw*0.55+vec2(7.0,2.0)));\ndiffuseColor.rgb*=mix(1.0,(0.74+0.5*mTone)*(1.0-0.16*mWet),uMudDay);\n#endif").replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n#ifdef MUD_VAR\nroughnessFactor*=mix(1.0,mix(1.3,0.42,mWet),uMudDay);\n#endif")}
e.customProgramCacheKey=function(){return"bog_mud"+(e.defines&&e.defines.MUD_VAR!==undefined?"_v":"")}}function bogMudLook(e,t){var a=BOG.mats&&BOG.mats.mud
if(!a||!a.userData.uDay)return
a.userData.uDay.value=e?0:1
a.color.set(e?11575440:8676426)
a.envMapIntensity=e?.45:.32
var r=!t
if(r!==(a.defines&&a.defines.MUD_VAR!==undefined)){a.defines=r?{MUD_VAR:""}:{}
a.needsUpdate=true}}function bogSetNight(e){e=!!e
var t=BOG.tier!==GFX
if(BOG.night===e&&!t)return
BOG.night=e
BOG.tier=GFX
var a=BOG.scene,r=GFX==="lite",o=BOG.mats
BOG.sky.material.uniforms.uNight.value=e?1:0
var s=e?STRIP_HOR_N:STRIP_HOR
BOG.horLin=new THREE.Color(s[0],s[1],s[2])
BOG.sunDir=e?STRIP_MOON:STRIP_SUN_DAY
BOG.sun.color.set(e?10466006:16770758)
BOG.sun.intensity=e?.14:1.95
BOG.sun.castShadow=!r
BOG.hemi.intensity=e?.14:.2
BOG.hemi.color.set(e?3819364:13622512)
BOG.hemi.groundColor.set(e?1446670:6969916)
BOG.flood.intensity=e?r?.6:.28:0
o.lamp.color.set(e?16777215:6184542)
bogMudLook(e,r)
if(BOG.beamMesh){BOG.beamMesh.visible=e
o.beam.opacity=e?.014:0
ultraBeam(BOG.beamMesh,o.beam)}BOG.kit.night(e)
a.environment=stripEnv(e)
BOG.exposure=e?1:.9;[BOG.fx,BOG.fxSpray].forEach(function(t){if(t){t.mat.uniforms.uAmb.value=t===BOG.fx?1:e?.45:1
t.mat.uniforms.uFogN.value=a.fog.near
t.mat.uniforms.uFogF.value=a.fog.far}})
if(t&&BOG.sun.shadow.map){BOG.sun.shadow.map.dispose()
BOG.sun.shadow.map=null}BOG.spots.forEach(function(e){a.remove(e)
a.remove(e.target)
if(e.shadow&&e.shadow.map)e.shadow.map.dispose()})
BOG.spots=[]
if(e){for(var n=0;n<(r?2:3);n++){var i=new THREE.SpotLight(16773336,1.6,120,.62,.6,1.5)
i.castShadow=!r&&n===0
if(i.castShadow){i.shadow.mapSize.set(1024,1024)
i.shadow.bias=-.002
i.shadow.normalBias=.05
i.shadow.camera.near=4
i.shadow.camera.far=120}a.add(i)
a.add(i.target)
BOG.spots.push(i)}ultraSpots(BOG.spots)}if(!r)ultraShadow(BOG.sun,2048)}var BOG_LOOK={street:{k:1,tyre:"mt",col:1918855},modified:{k:1,tyre:"swamp",col:12002845},super:{k:1,tyre:"paddle",col:2911034}}
function bogVehicle(e,t,a,r){var o=bogTruck(BOG_LOOK[e]?e:"street",t,a,r||bogTruckHw()),s=o.userData
s.k=1
s.paint0=s.mats.paint.color.clone()
s.cls=e
return o}function bogEffects(e,t,a){bogFxUpdate(e,t,a)}var BOG_CROWD={decay:.3,lo:.4,hi:.05,f0:7,f1:9,amp:.18,body:.4,head:.93}
function bogCrowd(e){crowdTick(BOG,e,BOG_CROWD)}var BOG_POSTS=[-30,-4,20,45,70].map(function(e,t){return[e,7.4+t%2,BOG_W/2+8]})
function bogDirect(e,t,a){var r=e.phase||"stage",o=Math.max(0,+e.v||0),s=a.userData,n=s.k||1,i=+e.x||0,l=+e.len||70,c=a.position.x+s.wb*n*.5,f=BOG.shot
if(e.tv&&!BOG.skip&&(r==="runup"||r==="pit")){trackCam(BOG,BOG_POSTS,_bt.set(c,1.1,0),3.4,t)
bandLens(camAim(BOG,.25))
return}if(e.shot)f=e.shot
else if(BOG.skip||r==="done")f=f==="front"&&BOG.doneT<1.2?"front":"stop"
else if(r==="stage")f="stage"
else if(r==="runup")f=i<-12?"chase":"entry"
else{if(f!=="side"&&f!=="front"&&f!=="high")f="side"
if(f==="side"&&BOG.shotT>2.6&&i<l-14&&o>2)f="front"
else if(f==="front"&&(BOG.fixX-i<4||BOG.shotT>3.4))f=GFX==="lite"?"side":"high"
else if(f==="high"&&BOG.shotT>2.6)f="side"}if(f!==BOG.shot){if(f==="front")BOG.fixX=Math.min(l+5,i+7+o*.9)}sceneCut(BOG,f)
BOG.shotT+=t
BOG.cutT+=t
var u=BOG.shotT,d=46,p=false,h=0,m=0
switch(f){case"stage":{var v=bogFitDist(s,46),T=1-.08*Math.min(1,u/5)
_bw.set(c-v*.6*T,.9+v*.2,-v*.8*T)
_bt.set(c+.6,(s.top||2)*.42,0)
d=46
break}case"chase":p=true
h=c
_bw.set(-9.5,2.6,2.2)
_bt.set(6,1,0)
d=50
m=4
break
case"entry":_bw.set(3,2.4,-BOG_W/2-4.2)
_bt.set(c+1,.9,0)
d=50
break
case"side":p=true
h=c
_bw.set(-2,5.2,-BOG_W/2-7.5)
_bt.set(1.2,.6,0)
d=48
m=3
break
case"front":{var x=a.position.x+(s.front||s.wb+1)*n,E=(s.width||2.4)*n/2
_bw.set(Math.max(BOG.fixX,x+2.2),Math.max(1,(s.top||2)*n*.42),Math.max(2.4,E+1.1))}_bt.set(c,1.3,0)
d=38
BOG.shake=Math.max(BOG.shake,.04*clamp(+e.slip||0,0,1))
break
case"high":p=true
h=c
_bw.set(-7,9,9)
_bt.set(4,0,-1)
d=46
m=2
break
case"stop":{var b=Math.min(3,u*.25),_=Math.max(1,bogFitDist(s,40)/9.6)
_bw.set(c+(-7+b)*_,(3.2-b*.2)*Math.min(_,1.3),(-7.5+b*.4)*_)
_bt.set(c+1.2,.9,0)
d=40
break}}if(p){if(BOG.snap||!BOG.relOn){_br.copy(_bw)
_brt.copy(_bt)}else{var g=1-Math.exp(-m*t)
_br.lerp(_bw,g)
_brt.lerp(_bt,g)}_bw.copy(_br)
_bt.copy(_brt)
_bw.x+=h
_bt.x+=h
BOG.relOn=true}else BOG.relOn=false
if(BOG.snap){BOG.fov=d
BOG.snap=false
BOG.camTgt.copy(_bt)}else BOG.fov+=(d-BOG.fov)*(1-Math.exp(-6*t))
BOG.camPos.copy(_bw)
if(p)BOG.camTgt.copy(_bt)
else BOG.camTgt.lerp(_bt,1-Math.exp(-8*t))
BOG.shake*=Math.exp(-t*3.5)
bandLens(camAim(BOG,.25))}function bogComposer(){if(BOG.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(BOG.composer)
if(!a){try{var r=ultraRenderPass(BOG.scene,BOG.cam,"bog")
a=ultraComposerMark(fxComposer(r))
var o=fxBloom(.3,.4,.9)
a.addPass(o)
BOG.bloom=o
fxFinish(a,o)
BOG.composer=a
BOG.cSize=""}catch(e){BOG.composer=false
return null}}var s=e.x+"x"+e.y+"@"+t
if(BOG.cSize!==s){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
BOG.cSize=s}var n=!!BOG.night,i=BOG.bloom
i.strength=n?.6:.22
i.threshold=n?.72:.92
i.radius=n?.5:.4
return a}function bogRender(){var e=BOG.scene,t=BOG.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?bogComposer():null
if(a)e.fog.color.copy(BOG.horLin)
else e.fog.color.copy(BOG.horLin).convertLinearToSRGB()
BOG.sky.position.copy(t.position);[BOG.fx,BOG.fxSpray].forEach(function(e){if(e)e.mat.uniforms.uFog.value.copy(BOG.horLin)})
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=BOG.exposure
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(a)a.render()
else renderer.render(e,t)
BOG.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,shot:BOG.shot,parts:BOG.fx.P.length+(BOG.fxSpray?BOG.fxSpray.P.length:0)}
o.autoReset=s
renderer.toneMappingExposure=r}function bogReset(){[BOG.fx,BOG.fxSpray].forEach(function(e){if(e)e.clear()})
bogFxReset()
BOG.vsF=BOG.vsR=0
BOG.outX=0
BOG.outV=null
BOG.bellyA=0
BOG.holeDone=false
if(BOG.cur)BOG.cur.userData.mudLine=0
BOG.shot=null
BOG.prev={}
BOG.vsink=0
BOG.shake=0
BOG.cheer=0
BOG.skip=false
BOG.doneT=0
BOG.splash=0
BOG.coat=0
BOG.pitch=0
BOG.pv=0
BOG.lastHz=0
if(BOG.crowd&&BOG.crowd.live){BOG.cheer=0
bogCrowd(0)}if(BOG.cur){var e=BOG.cur.userData
if(e.paint0)e.mats.paint.color.copy(e.paint0)}bogMudReset()}function bogUpdate(e,t){if(!BOG.built)buildBogScene()
var a=BOG.scene
BOG.t+=t
if(BOG.tier!==GFX||BOG.night!==!!e.night){var r=BOG.tier!==GFX
bogSetNight(!!e.night)
if(r){BOG.mudKey=""
bogFxBuild(a,GFX==="lite")}}var o=e.phase||"stage"
if(o==="stage"&&BOG.prev.phase&&BOG.prev.phase!=="stage")bogReset()
var s=BOG_LOOK[e.cls]?e.cls:"street",n=e.tyre||"mt",i=e.color!=null?e.color:BOG_LOOK[s].col,l=bogTruckHw(),c=s+":"+n+":"+i+":"+l+(GFX==="lite"?":l":":"+SCB.n)
if(!BOG.veh[c]){wk_prune(BOG)
BOG.veh[c]=bogVehicle(s,n,i,l)
a.add(BOG.veh[c])}for(var f in BOG.veh)BOG.veh[f].visible=f===c
var u=BOG.veh[c],d=u.userData,p=d.k||1
if(BOG.cur!==u){BOG.cur=u}pullLivery(d)
if(e.pit)bogMudBuild(e.pit,d.trR*p)
var h=+e.x||0,m=Math.max(0,+e.v||0),v=clamp(+e.slip||0,0,1),T=clamp(+e.sink||0,0,1.4),x=+e.len||e.pit&&e.pit.len||70,E
if(o==="done")BOG.doneT+=t
if(o==="pit"&&BOG.prev.phase==="runup"){BOG.splash=Math.max(BOG.splash,.6+Math.min(1,m/12))
BOG.cheer=Math.max(BOG.cheer,1.2)
BOG.shake=Math.max(BOG.shake,.12)}if(e.cleared&&!BOG.prev.cleared){BOG.cheer=2.4}if(o==="done"&&BOG.prev.phase==="pit"&&!e.cleared)BOG.cheer=Math.max(BOG.cheer,.8)
if((+e.slap||0)>0){BOG.splash=Math.max(BOG.splash,Math.min(1.5,+e.slap))
BOG.shake=Math.max(BOG.shake,.08*Math.min(1.5,+e.slap))}var b=d.rr*p,_=e.why||"",g=o==="done"&&!e.cleared&&h>0&&h<x,R=b/(+e.rw||(BOG_TYRE_IN[s]||35)*.0254/2),w=clamp(+e.dig||0,0,1.5),S=clamp(+e.belly||0,0,1),M=BOG.pit?BOG.pit.cons:.5
if(e.cleared&&o==="done"){if(BOG.outV==null)BOG.outV=Math.max(2.5,m)
BOG.outV=Math.max(0,BOG.outV-2.6*t)
BOG.outX=Math.min(6.5,(BOG.outX||0)+BOG.outV*t)}else{BOG.outV=null
BOG.outX=0}var y=h+BOG.outX,A=y-d.wb*p,P=Math.min(b*.8,T*R+w*.28*b),L=P,H=P
if(g){if(_==="dug"){H=b*.98
L=Math.max(P,b*.82)}else if(_==="highcentre"){H=L=clamp(P,b*.55,b*.72)}else{H=clamp(P,b*.48,b*.75)
L=clamp(P*.9,b*.42,b*.68)}}L*=bogPitRamp(y)
H*=bogPitRamp(A)
var B=Math.min(1,t*5)
BOG.vsF=(BOG.vsF||0)+(L-(BOG.vsF||0))*B
BOG.vsR=(BOG.vsR||0)+(H-(BOG.vsR||0))*B
BOG.vsink=Math.max(BOG.vsF,BOG.vsR)
var I=Math.max(.05,BOG.pit?BOG.pit.rmax:.3),O=bogPitHz(y,"bump")*bogPitRamp(y),G=bogPitHz(A,"bump")*bogPitRamp(A)
var k=bogPitLevel(y)+.02+O-BOG.vsF*(1-.6*O/I),C=bogPitLevel(A)+.02+G-BOG.vsR*(1-.6*G/I)
u.position.set(A,C+Math.max(0,+e.y||0),0)
var F=clamp(-(+e.vy||0)*.05,-.12,.14)+clamp((+e.dRear||0)-(+e.dFront||0),-.4,.4)*.25+.01*v*(o==="pit"?1:0)+(o!=="stage"&&o!=="done"?Math.sin(BOG.t*8)*.006*v:0)+Math.atan2(k-C,d.wb*p)
var D=Math.min(8,Math.ceil(t/.01)),V=D?t/D:0,z=7,U=.35
for(E=0;E<D;E++){BOG.pv+=(z*z*(F-BOG.pitch)-2*U*z*BOG.pv)*V
BOG.pitch+=BOG.pv*V}BOG.roll+=((o==="pit"?Math.sin(BOG.t*3.1)*.02*v+Math.sin(BOG.t*1.3)*.012*T:0)+(g&&_==="highcentre"?.035:0)-BOG.roll)*Math.min(1,t*4)
d.pivot.rotation.z=BOG.pitch
d.pivot.rotation.x=BOG.roll
d.pivot.position.y=d.rr+Math.sin(BOG.t*(+e.rpm||800)/60*1.3)*.002
var N=Math.max(m,+e.wspd||0),X=N/(d.rr*p)
for(E=0;E<d.wheelsR.length;E++){var W=d.wheelsR[E]
W.rotation.y=(W.rotation.y-X*t)%TAU}for(E=0;E<d.wheelsF.length;E++){var K=d.wheelsF[E]
K.rotation.y=(K.rotation.y-X*t)%TAU}bogCoatUpdate(e,t,u)
u.updateMatrixWorld(true)
var Y=BOG.mudU&&BOG.mudU.uTy.value,q=clamp((+e.y||0)/.15,0,1),j=o==="pit"?clamp(m/9,0,1)*.08:0,Z=A+d.wb*p*.5
var Q=g&&_==="highcentre"?1:o==="pit"?clamp((S-.3)/.4,0,1):0,J=Math.max(0,u.position.y+bogFrameY(d)+.03-bogPitLevel(Z))*Q*bogPitRamp(Z)
BOG.bellyA=(BOG.bellyA||0)+(J-(BOG.bellyA||0))*Math.min(1,t*3)
if(Y){for(E=0;E<4;E++){var $=E<2?y:A,ee=E<2?BOG.vsF:BOG.vsR,te=(clamp(ee*.4,0,.22)*(.6+.6*M)+(E<2?j:j*.35))*bogPitRamp($)*(1-q)*(1-.7*clamp(bogPitHz($,"bump")/.1,0,1))
Y[E].set($,(E&1?1:-1)*d.trR*p,te,d.wr*p*.5+.16)}BOG.mudU.uTyR.value=b*.95
BOG.mudU.uBelly.value.set(Z,d.wb*p*.42,BOG.bellyA,d.trR*p*.5)
BOG.mudU.uTime.value=BOG.t
d.mudLine=Math.max(d.mudLine||0,BOG.vsink+Y[3].z)}if(BOG.mud&&h>0&&(o==="pit"||o==="done")){var ae=Math.min(h,x),re=d.trR*p,oe=d.wr*p*.95,se=clamp(.05+T*.4,.05,.4)
if(ae-BOG.paintX>.4||o==="done"&&BOG.paintX<ae-.01){var ne=Math.max(0,BOG.paintX<-1e8?0:BOG.paintX)
bogMudTrack(ne-.2,ae,re,oe,clamp(v+T,0,1))
BOG.paintX=ae}if(GFX!=="lite"&&o==="pit"){var ie=clamp(BOG.vsF*(.22+.5*M)+.03+w*.08,.03,.42),le=clamp(BOG.vsR*(.22+.5*M)+.05+w*.1,.04,.45),ce=.25+.6*M
for(E=0;E<4;E++)bogMudRut(E,(E<2?y:A)-b*.55,(E&1?1:-1)*re,oe,E<2?ie:le,(E<2?ie:le)*ce)}if(g&&_==="dug"&&!BOG.holeDone){BOG.holeDone=true
for(E=0;E<4;E++)bogPitHole(E<2?y:A,(E&1?1:-1)*re,b*.95,oe,(E<2?.25:.4)*b)}}bogPitFlush()
bogPitTexFlush()
bogEffects(e,t,u)
bogCrowd(t)
bogDirect(e,t,u)
var fe=_pC.copy(BOG.camPos).lerp(BOG.camTgt,.6)
fe.y=0
BOG.sun.position.copy(fe).addScaledVector(BOG.sunDir,120)
BOG.sun.target.position.copy(fe)
BOG.sun.target.updateMatrixWorld()
if(BOG.flood.intensity>0){BOG.flood.position.set(fe.x-20,60,40)
BOG.flood.target.position.copy(fe)
BOG.flood.target.updateMatrixWorld()}if(BOG.spots.length){var ue=BOG.poles.slice().sort(function(e,t){return Math.abs(e.x-fe.x)-Math.abs(t.x-fe.x)})
BOG.spots.forEach(function(e,t){var a=ue[t]
if(!a)return
e.position.copy(a)
e.target.position.set(lerp(a.x,fe.x,.5),0,0)
e.target.updateMatrixWorld()})}bogTruckFrame(u,e,t)
BOG.prev={phase:o,cleared:!!e.cleared}}var BOGT={geo:{},tex:{},flagman:null,startX:null,poseT:0,pose:-1}
var BOGT_SPEC={street:{wb:2.95,trk:.83,rimIn:17,rim:"steel",rimCol:1776671,w:{mt:12.5,swamp:13.5,paddle:12.5}},modified:{wb:3.1,trk:.93,rimIn:15,rim:"bead",rimCol:15328988,w:{mt:15.5,swamp:18.5,paddle:15}},super:{wb:3,trk:1.06,rimIn:20,rim:"bead",rimCol:13620184,w:{mt:15,swamp:16.5,paddle:15}}}
var BOGT_TYRE={mt:{brand:"NORTHWIND",model:"MUD GRIP M/T"},swamp:{brand:"NORTHWIND",model:"SWAMP BOGGER"},paddle:{brand:"NORTHWIND",model:"PADDLE PRO"}}
function bogTyreDia(e){var t=typeof ENGINE_SIM!=="undefined"&&ENGINE_SIM.BOG_CLASSES?ENGINE_SIM.BOG_CLASSES[e]:null
return t&&t.veh&&+t.veh.tyreDia||{street:35,modified:44,super:54}[e]||35}function bogTruckHw(){var e=lastCfg||{},t=String(e.asp||"na"),a=false
try{a=isDieselCfg(e)}catch(e){a=false}return(a?"d":"g")+(t==="roots"||t==="screw"?"B":t==="na"?"N":t==="centrifugal"?"C":"T")}function bogtChromeTex(){if(BOGT.tex.chrome)return BOGT.tex.chrome
var e=newCanvas(128,4),t=e.getContext("2d"),a=t.createLinearGradient(0,0,128,0);[[0,"#8a929b"],[.1,"#ffffff"],[.17,"#c4cad1"],[.3,"#5e646c"],[.42,"#eef1f4"],[.5,"#ffffff"],[.58,"#aab1b9"],[.7,"#565b62"],[.82,"#e2e6ea"],[.92,"#ffffff"],[1,"#8a929b"]].forEach(function(e){a.addColorStop(e[0],e[1])})
t.fillStyle=a
t.fillRect(0,0,128,4)
return BOGT.tex.chrome=ctex(e)}function bogtChrome(){return new THREE.MeshStandardMaterial({color:16777215,map:bogtChromeTex(),roughness:.12,metalness:.92,envMapIntensity:1.25})}function bogtSideTex(e,t,a,r,o,s){var n="side"+e+t+(s?"l":"")
if(BOGT.tex[n])return BOGT.tex[n]
var i=s?1024:2048,l=s?128:256,c=newCanvas(i,l),f=c.getContext("2d"),u="'Chakra Petch','Arial Narrow',Arial,sans-serif",d=BOGT_TYRE[t]||BOGT_TYRE.mt
f.fillStyle="#241e19"
f.fillRect(0,0,i,l)
f.fillStyle="#1b1612"
for(var p=0;p<i;p+=i/96)f.fillRect(p,l*.23,i/400,l*.06)
var h=a+"x"+(r%1?r.toFixed(2):r.toFixed(2))+(t==="mt"?"R":"-")+o+(t==="mt"?" LT":"")
f.setTransform(-1,0,0,1,i,0)
f.textBaseline="middle"
f.textAlign="center"
for(var m=0;m<2;m++){var v=i*(.25+.5*m),T=l*.53
f.font="700 "+Math.round(l*.2)+"px "+u
f.fillStyle="#cdc6b8"
f.fillText(d.brand,v,T,i*.2)
f.font="700 "+Math.round(l*.11)+"px "+u
f.fillStyle="#b7b0a3"
f.fillText(d.model,v+i*.17,T,i*.1)
f.fillText(h,v-i*.17,T,i*.11)}f.setTransform(1,0,0,1,0,0)
return BOGT.tex[n]=ctex(c)}function bogtLugBox(){if(BOGT.geo.lug)return BOGT.geo.lug
var e=new THREE.BoxGeometry(1,1,1).toNonIndexed(),t=e.attributes.uv
for(var a=0;a<t.count;a++)t.setXY(a,.5,.95)
return BOGT.geo.lug=e}function bogTyreGeo(e,t,a,r,o,s){var n="bt"+[e,t,a].map(r3).join("_")+r+(o?"l":s||"")
if(BOGT.geo[n])return BOGT.geo[n]
var i=t/2,l=r==="paddle"?e*.13:r==="swamp"?e*.078:e*.058,c=e-l,f=Math.min(.06,(c-a)*.2),u,d
var p=[[a+.006,.84],[lerp(a,c,.3),.97],[lerp(a,c,.62),1],[lerp(a,c,.86),.99],[c-f,.95],[c-f*.15,.8]],h=[]
for(u=0;u<p.length;u++)h.push(new THREE.Vector2(p[u][0],-i*p[u][1]))
for(u=p.length-1;u>=0;u--)h.push(new THREE.Vector2(p[u][0],i*p[u][1]))
var m=new THREE.LatheGeometry(h,o?24:40),v=m.attributes.position,T=m.attributes.uv
for(u=0;u<v.count;u++){var x=v.getX(u),E=v.getZ(u),b=Math.sqrt(x*x+E*E),_=v.getY(u)
T.setY(u,_>i*.83&&b<c-f*.5?.2+.6*clamp((b-a)/(c-f-a),0,1):.95)}var g=[{g:m,m:new THREE.Matrix4}],R=bogtLugBox()
var w=new THREE.Vector3,S=new THREE.Vector3,M=new THREE.Vector3(0,1,0),y=new THREE.Vector3,A=new THREE.Vector3,P=new THREE.Vector3
function L(e,t,a,r,o,s,n){w.set(Math.sin(e),0,Math.cos(e))
S.set(Math.cos(e),0,-Math.sin(e))
y.copy(M).multiplyScalar(Math.cos(n)).addScaledVector(S,Math.sin(n))
A.crossVectors(w,y).normalize()
P.copy(w).multiplyScalar((a+r)/2).addScaledVector(M,t)
var i=(new THREE.Matrix4).makeBasis(w.clone().multiplyScalar(r-a),y.clone().multiplyScalar(o),A.clone().multiplyScalar(s))
i.setPosition(P)
g.push({g:R,m:i})}function H(e,t,a,r,o,s,n){w.set(Math.sin(e),0,Math.cos(e))
S.set(Math.cos(e),0,-Math.sin(e))
y.copy(w).multiplyScalar(Math.cos(r)).addScaledVector(S,Math.sin(r))
A.crossVectors(y,M).normalize()
P.copy(w).multiplyScalar(t).addScaledVector(S,a)
var i=(new THREE.Matrix4).makeBasis(y.clone().multiplyScalar(o),M.clone().multiplyScalar(s),A.clone().multiplyScalar(n))
i.setPosition(P)
g.push({g:R,m:i})}var B=c-f-.004
if(r==="paddle"){var I=14
for(u=0;u<I;u++){var O=u/I*TAU
H(O,(B+e-l*.35)/2,0,0,e-l*.35-B,t*.97,.032)
H(O,e-l*.22,-.018,-.5,l*.36,t*.97,.028)
if(!o)H(O+.5/I*TAU*.18,(B+c)/2+.01,0,0,c-B,t*.97,.02)}}else if(!o){g.push({g:wk_tread(r,c,e,i,f,s||1),m:new THREE.Matrix4})}else if(r==="swamp"){var G=18,k=TAU/G
for(u=0;u<G;u++){var C=u*k
for(d=-1;d<=1;d+=2){var F=C+(d>0?0:k/2)
L(F,d*i*.46,B,e,i*.8,.13*e/.56,d*.2)
if(!o)L(F,d*(i*.99),c-l*1.9,c+l*.55,.05,.1*e/.56,0)}}}else{var D=o?20:28,V=TAU/D
for(u=0;u<D;u++){var z=u*V
for(d=-1;d<=1;d+=2){var U=z+(d>0?0:V/2)
L(U,d*i*.62,B,e,i*.6,o?.09:.072,d*.12)
if(!o||u&1)L(U+V/2,d*i*.15,B,e-.004,i*.34,.05,-d*.35)
if(!o&&u&1)L(U,d*(i*.985),c-l*1.6,c+l*.4,.035,.06,0)}}}return BOGT.geo[n]=mergeGeos(g)}function bogRimGeo(e,t,a,r,o){var s="br"+[e,t].map(r3).join("_")+a+(r?"h":"")+(o?"l":"")
if(BOGT.geo[s])return BOGT.geo[s]
var n=t/2,i,l=[],c=[],f=function(){return new THREE.Matrix4}
var u=new THREE.Shape
u.absarc(0,0,e*.9,0,TAU,false)
var d=a==="steel"?8:10,p=a==="steel"?e*.12:e*.1,h=e*(a==="steel"?.6:.64)
for(i=0;i<d;i++){var m=i/d*TAU,v=new THREE.Path
v.absarc(Math.cos(m)*h,Math.sin(m)*h,p,0,TAU,true)
u.holes.push(v)}if(!r){var T=new THREE.Path
T.absarc(0,0,e*.16,0,TAU,true)
u.holes.push(T)}var x=a==="steel"?n*.62:n*.5
var E=new THREE.ExtrudeGeometry(u,{depth:.014,bevelEnabled:false,curveSegments:o?4:6})
E.rotateX(-PI/2)
E.translate(0,x,0)
l.push({g:E,m:f()})
l.push({g:new THREE.LatheGeometry([new THREE.Vector2(e*.88,x),new THREE.Vector2(e*.9,n*.86),new THREE.Vector2(e*1.03,n*.9),new THREE.Vector2(e*1.05,n*.8)],o?16:28),m:f()})
if(a==="bead"){l.push({g:new THREE.LatheGeometry([new THREE.Vector2(e*.9,n*.9),new THREE.Vector2(e*.9,n+.016),new THREE.Vector2(e*1.1,n+.016),new THREE.Vector2(e*1.12,n*.88)],o?16:32),m:f()})
if(!o){var b=BOGT.geo.bolt||(BOGT.geo.bolt=new THREE.CylinderGeometry(.009,.009,.014,5,1))
for(i=0;i<18;i++){var _=i/18*TAU
l.push({g:b,m:mkM(Math.cos(_)*e*1,n+.022,Math.sin(_)*e*1)})}}}else{var g=BOGT.geo.nut||(BOGT.geo.nut=new THREE.CylinderGeometry(.012,.012,.024,6))
for(i=0;i<(o?0:6);i++){var R=i/6*TAU
l.push({g:g,m:mkM(Math.cos(R)*e*.27,x+.022,Math.sin(R)*e*.27)})}var w=new THREE.CylinderGeometry(e*.15,e*.17,.04,12)
w.translate(0,x+.03,0)
l.push({g:w,m:f()})}c.push({g:new THREE.LatheGeometry([new THREE.Vector2(e*.95,-n*.8),new THREE.Vector2(e*.9,n*.3),new THREE.Vector2(e*.88,x)],12),m:f()})
var S=new THREE.CircleGeometry(e*.9,14)
S.rotateX(-PI/2)
S.translate(0,-n*.1,0)
c.push({g:S,m:f()})
if(r){var M=new THREE.CylinderGeometry(e*.4,e*.44,n*.5+.06,o?10:16)
M.translate(0,x-n*.25+.04,0)
c.push({g:M,m:f()})
var y=new THREE.SphereGeometry(e*.3,o?8:12,6,0,TAU,0,PI/2)
y.scale(1,.45,1)
y.translate(0,x+.07,0)
c.push({g:y,m:f()})
var A=BOGT.geo.nut||(BOGT.geo.nut=new THREE.CylinderGeometry(.012,.012,.024,6))
for(i=0;i<(o?0:8);i++){var P=i/8*TAU
c.push({g:A,m:mkM(Math.cos(P)*e*.36,x+.07,Math.sin(P)*e*.36)})}}else{var L=new THREE.CylinderGeometry(e*.3,e*.3,n*.8,8,1,true)
L.translate(0,n*.2,0)
c.push({g:L,m:f()})}return BOGT.geo[s]={rim:mergeGeos(l),inner:mergeGeos(c)}}function bogtWheel(e,t,a,r,o,s,n,i,l){var c=new THREE.Group,f=new THREE.Group,u=new THREE.Group
f.rotation.x=PI/2
u.rotation.x=o<0?PI:0
var d=new THREE.Mesh(bogTyreGeo(e,t,a,r,l,o),i.tyre)
d.castShadow=true
d.receiveShadow=true
u.add(d)
var p=bogRimGeo(a,t,s,n,l)
if(l){var h=new THREE.Mesh(mergeGeos([{g:p.rim,m:new THREE.Matrix4},{g:p.inner,m:new THREE.Matrix4}]),i.rim)
u.add(h)}else{var m=new THREE.Mesh(p.rim,i.rim),v=new THREE.Mesh(p.inner,i.cast)
m.castShadow=true
u.add(m)
u.add(v)}f.add(u)
c.add(f)
c.userData={spin:f,r:e,w:t}
return c}function bogtMats(e,t,a,r,o,s,n){var i=sc_mats(),l=pullMats(),c=String((e>>>0)%89+11)
var f=sc_paintNew(e)
return{paint:f,black:i.black,satin:i.satin,glass:i.glass,lens:l.lens,tail:l.tail,cast:l.cast,orange:l.orange,white:l.white,suit:l.suit,helmet:l.helmet,alu:i.alu,chrome:bogtChrome(),tube:new THREE.MeshStandardMaterial({color:sc(a==="super"?11778238:1447706),roughness:.36,metalness:a==="super"?.7:.3}),rim:new THREE.MeshStandardMaterial({color:sc(t.rimCol),roughness:t.rim==="bead"&&a==="super"?.18:.42,metalness:t.rim==="bead"&&a==="super"?.95:.35}),tyre:new THREE.MeshStandardMaterial({color:16777215,map:bogtSideTex(a,r,o,s,t.rimIn,n),roughness:.9,metalness:0}),well:new THREE.MeshStandardMaterial({color:723724,roughness:1,side:THREE.DoubleSide}),plate:new THREE.MeshStandardMaterial({color:sc(15262934),roughness:.5,metalness:.1}),decal:pullDecalMat(c),num:c}}function bogTruck(e,t,a,r){var o=BOGT_SPEC[e]||BOGT_SPEC.street,s=t==="paddle"?"paddle":t==="swamp"?"swamp":"mt",n=GFX==="lite"
r=r||"gN"
var i=r.charAt(0)==="d",l=r.charAt(1)
var c=bogTyreDia(e),f=c*.0254/2,u=o.w[s]||12.5,d=u*.0254,p=o.rimIn*.0254/2,h=o.wb,m=o.trk
var v=bogtMats(a,o,e,s,c,u,n)
delete v.num
var T=new THREE.Group,x=new THREE.Group,E=new THREE.Group
T.add(x)
x.add(E)
var b=sc_bin(),_=BOGT.geo.box||(BOGT.geo.box=new THREE.BoxGeometry(1,1,1)),g=n?"l":"f",R=BOGT.geo["cyl"+g]||(BOGT.geo["cyl"+g]=new THREE.CylinderGeometry(.5,.5,1,n?8:12)),w=BOGT.geo["cyl6"+g]||(BOGT.geo["cyl6"+g]=new THREE.CylinderGeometry(.5,.5,1,n?5:7)),S=BOGT.geo["sph"+g]||(BOGT.geo["sph"+g]=new THREE.SphereGeometry(.5,n?8:12,n?6:8)),M,y
function A(e,t,a,r,o,s,n,i,l,c){b.add(e,_,mkM(t,a,r,i||0,l||0,c||0,o,s,n))}function P(e,t,a,r,o,s,n,i,l,c,f){b.add(e,sc_rbox(o,s,n,i),mkM(t,a,r,l||0,c||0,f||0))}function L(e,t,a,r,o,s,n,i,l){b.add(e,R,mkM(t,a,r,n||0,i||0,l||0,2*o,s,2*o))}function H(e,t,a,r,o){var s=sc_rodM(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Vector3(a[0],a[1],a[2]))
s.multiply((new THREE.Matrix4).makeScale(2*r,1,2*r))
b.add(e,o?R:w,s)}function B(e,t,a,r,o,s,n){b.add(e,S,mkM(t,a,r,0,0,0,o,s,n))}function I(e,t,a,r,o){b.add(e,sc_prof(t,a,r),mkM(0,0,o||0))}function O(e,t,a,r,o,s,i,l){var c=new THREE.CylinderGeometry(o,o,s,n?12:20,1,true,i,l)
c.rotateX(PI/2)
b.add(e,c,mkM(t,a,r))}function G(e,t,a,r){var o=Math.asin(clamp((a-e)/t,-1,1))-(r||0)
return[PI/2+o,PI-2*o]}function k(e,t,a,r,o,s){var n=a[0]-t[0],i=a[1]-t[1]
A(e,(t[0]+a[0])/2,(t[1]+a[1])/2,s,Math.sqrt(n*n+i*i),r,o,0,0,Math.atan2(i,n))}function C(e,t,a,r,o){var s=[[e,a]]
r.slice().sort(function(e,t){return e[0]-t[0]}).forEach(function(e){var t=a-e[1]
if(Math.abs(t)>=e[2])return
var r=Math.asin(t/e[2]),o=n?6:10
for(var i=0;i<=o;i++){var l=lerp(PI-r,r,i/o)
s.push([e[0]+Math.cos(l)*e[2],e[1]+Math.sin(l)*e[2]])}})
s.push([t,a])
return s.concat(o)}function F(e,t,a,r,o){o=o||.42
var s=m-d/2-.05
L("cast",e,f,0,.085,s*2,PI/2,0,0)
B("cast",e,f-.03,r*.22,.46,.44,.4)
A("cast",e+(a?-.12:.12),f+.17,r*.22,.34,.24,.3)
for(y=-1;y<=1;y+=2){L("cast",e,f,y*(s-.04),.16,.16,PI/2,0,0)
H("satin",[e,f-.06,y*.42],[e+(a?-1:1)*1.05,t-.06,y*.42],.035)
H("satin",[e,f+.1,y*.2],[e+(a?-1:1)*.85,t,y*.25],.03)
H("orange",[e+(a?-.1:.1),f+.12,y*(s-.32)],[e+(a?-.28:.28),t+o,y*(s-.42)],.06)
H("chrome",[e+(a?-.1:.1),f+.06,y*(s-.32)],[e+(a?-.3:.3),t+o+.08,y*(s-.43)],.022)}if(a){H("satin",[e+.16,f+.16,-s+.05],[e+.16,f+.16,s-.05],.03)
for(y=-1;y<=1;y+=2)A("satin",e+.08,f+.2,y*(s-.06),.3,.05,.07)
H("chrome",[e+.2,f+.24,-.35],[e+.2,f+.24,.3],.028)}}function D(e,t,a){A("suit",e,t,a,.32,.42,.36)
b.add("helmet",S,mkM(e+.05,t+.33,a,0,0,0,.27,.29,.27))
A("black",e+.15,t+.33,a,.1,.08,.24)}function V(e,t,a,r,o){for(y=-1;y<=1;y+=2){var s=new THREE.PlaneGeometry(r,o)
if(y<0)s.rotateY(PI)
b.add("decal",s,mkM(e,t,y*a))}}var z={kind:"truck",cls:e,wheelsR:[],wheelsF:[],tips:[],dirs:[],flap:null,pitch:0,pv:0,spinR:0,spinF:0,hw:r,tyreDia:c}
var U,N,X,W,K=wk_body(e==="super"?"mudder":"square"),Y=null
if(K){wk_mats(v)
if(e!=="super")h=2.985
Y=wk_bogTruck({bin:b,U:z,box:A,rbox:P,cyl:L,rod:function(e,t,a,r){H(e,t,a,r,true)}},K,{cls:e,r:f,tw:d,trR:m,wb:h,asp:l,diesel:i,rockwell:F})
U=Y.liv
N=Y.front
W=Y.back
X=Y.top}else if(e==="street"){var q=.8,j=f+.075,Z=f+.02,Q=1.92
I("paint",C(1,3.84,q,[[h,Z,j]],[[3.86,1.28],[3.8,1.34],[2.5,1.39],[2.44,1.41],[1,1.41]]),Q,.03)
I("paint",C(-1.18,1,q,[[0,Z,j]],[[1,1.02],[-1.18,1.02]]),Q,.02)
for(y=-1;y<=1;y+=2){P("paint",-.09,1.22,y*.93,2.18,.4,.06,.02)
A("black",-.09,1.425,y*.93,2.2,.025,.08)}P("paint",.97,1.22,0,.06,.4,1.86,.02)
P("paint",-1.16,1.22,0,.06,.4,1.86,.02)
A("black",-.09,1.055,0,2.1,.02,1.8)
I("glass",[[1.08,1.41],[2.42,1.41],[2.17,1.93],[1.13,1.93]],1.74,0)
P("paint",1.66,1.955,0,1.12,.06,1.82,.02)
for(y=-1;y<=1;y+=2){k("paint",[2.43,1.41],[2.17,1.94],.07,.07,y*.885)
A("paint",1.11,1.67,y*.885,.08,.52,.07)
A("black",1.86,1.1,y*.962,.012,.58,.012)
A("black",2.36,1.56,y*1.03,.06,.16,.2)
A("chrome",1.65,1.3,y*.963,.16,.025,.02)}A("black",3.86,1.1,0,.04,.32,1.5)
P("chrome",3.87,1.1,0,.03,.36,1.58,.01)
for(M=0;M<3;M++)A("chrome",3.885,1+M*.1,0,.015,.025,1)
A("lens",3.875,1.12,.66,.03,.17,.2)
A("lens",3.875,1.12,-.66,.03,.17,.2)
A("tail",3.87,.96,.72,.03,.05,.14)
A("tail",3.87,.96,-.72,.03,.05,.14)
P("chrome",3.96,.8,0,.14,.2,1.98,.03)
A("plate",4.035,.8,0,.012,.15,.3)
A("black",4.04,.8,0,.006,.03,.24)
A("black",4,.96,0,.24,.14,.62)
L("satin",4.02,.98,0,.06,.42,PI/2,0,0)
A("satin",4.13,.96,0,.04,.08,.06)
H("black",[2.62,1.18,.975],[2.44,1.95,.975],.045,true)
P("black",2.46,2,.975,.16,.12,.11,.02)
A("tail",-1.195,1.2,.86,.03,.3,.1)
A("tail",-1.195,1.2,-.86,.03,.3,.1)
P("chrome",-1.26,.8,0,.12,.18,1.94,.03)
A("plate",-1.325,.84,0,.012,.15,.3)
A("black",-1.33,.84,0,.006,.03,.24)
var J=G(Z,j+.03,q,.12),$=G(Z,j-.03,q,.1);[0,h].forEach(function(e){for(y=-1;y<=1;y+=2){O("black",e,Z,y*.985,j+.03,.12,J[0],J[1])
O("well",e,Z,y*.8,j-.03,.3,$[0],$[1])}})
for(y=-1;y<=1;y+=2){A("black",1.35,.66,y*.48,4.9,.16,.07);[0,h].forEach(function(e){A("satin",e,f+.1,y*.48,1.3,.06,.07)
A("black",e,f+.04,y*.48,.14,.12,.09)
H("orange",[e+.14,f-.02,y*.58],[e+.06,.72,y*.56],.035)})}L("cast",0,f,0,.055,(m-d/2)*2,PI/2,0,0)
B("cast",0,f,.08,.3,.3,.26)
L("cast",h,f,0,.055,(m-d/2)*2,PI/2,0,0)
B("cast",h,f,-.16,.28,.28,.24)
H("satin",[.12,f,.08],[1.9,.62,.08],.04,true)
H("satin",[h-.12,f,-.16],[2.15,.6,-.1],.035,true)
A("cast",2.05,.66,0,.36,.24,.3)
H("satin",[2.3,.6,.32],[-1,.56,.6],.03)
L("chrome",-1.2,.56,.6,.032,.14,0,0,PI/2)
z.tips.push(new THREE.Vector3(-1.28,.56,.6))
z.dirs.push(new THREE.Vector3(-1,.15,0).normalize())
D(1.55,1.46,-.42)
V(1.75,1.13,.962,.82,.26)
U=[{role:"hood",w:.7,h:.26,p:[3.2,1.397,0],u:[0,0,-1],v:[-.999,.04,0]},{role:"side",i:0,w:1.3,h:.32,p:[-.1,1.2,.963],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:1.3,h:.32,p:[-.1,1.2,-.963],u:[-1,0,0],v:[0,1,0]},{role:"side",i:1,w:.62,h:.22,p:[3.42,1.16,.963],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.62,h:.22,p:[3.42,1.16,-.963],u:[-1,0,0],v:[0,1,0]}]
N=4.14
W=-1.34
X=2}else if(e==="modified"){var ee=1.14,te=f+.09,ae=f+.2,re=1.96
I("paint",C(1.05,3.98,ee,[[h,ae,te]],[[4,1.6],[3.94,1.7],[2.56,1.76],[2.5,1.78],[1.05,1.78]]),re,.03)
I("paint",C(-1.24,1.05,ee,[[0,ae,te]],[[1.05,1.44],[-1.24,1.44]]),re,.02)
for(y=-1;y<=1;y+=2){P("paint",-.1,1.61,y*.95,2.28,.36,.06,.02)
A("black",-.1,1.8,y*.95,2.3,.025,.08)}P("paint",1.02,1.61,0,.06,.36,1.9,.02)
P("paint",-1.22,1.61,0,.06,.36,1.9,.02)
A("black",-.1,1.475,0,2.2,.02,1.84)
I("glass",[[1.13,1.78],[2.48,1.78],[2.22,2.3],[1.18,2.3]],1.78,0)
P("paint",1.71,2.325,0,1.12,.06,1.86,.02)
A("black",1.9,2.4,0,.2,.09,1.4)
for(M=0;M<5;M++)A("lens",2.005,2.4,-.56+M*.28,.01,.06,.2)
for(y=-1;y<=1;y+=2){k("paint",[2.49,1.78],[2.22,2.31],.07,.07,y*.905)
A("paint",1.16,2.04,y*.905,.08,.52,.07)
A("black",1.91,1.46,y*.982,.012,.6,.012)
A("black",2.42,1.94,y*1.05,.06,.16,.2);[0,h].forEach(function(e){var t=G(ae,te+.005,ee)
O("black",e,ae,y*.985,te+.005,.035,t[0],t[1])})}A("glass",1.11,2.05,0,.02,.4,1.54)
A("black",4,1.42,0,.04,.3,1.56)
for(M=0;M<3;M++)A("chrome",4.022,1.33+M*.09,0,.015,.025,1.02)
for(y=-1;y<=1;y+=2){A("lens",4.02,1.46,y*.6,.03,.12,.17)
A("lens",4.02,1.46,y*.79,.03,.12,.15)}H("black",[4.12,1.18,-.95],[4.12,1.18,.95],.05,true)
H("black",[4.12,1.32,-.7],[4.12,1.32,.7],.04,true)
for(y=-1;y<=1;y+=2){H("black",[4.12,1.18,y*.7],[3.92,1.62,y*.62],.035)
H("black",[3.95,1.18,y*.5],[4.12,1.18,y*.5],.04)}H("black",[-1.32,1.16,-.96],[-1.32,1.16,.96],.05,true)
for(y=-1;y<=1;y+=2)H("black",[-1.32,1.16,y*.5],[-1.1,1.12,y*.5],.04)
A("tail",-1.255,1.6,.88,.03,.28,.1)
A("tail",-1.255,1.6,-.88,.03,.28,.1)
if(l==="B"){A("black",3.2,1.79,0,.7,.06,.52)
P("alu",3.2,1.92,0,.62,.22,.42,.03)
for(M=0;M<5;M++)A("alu",3.2,2.04,-.16+M*.08,.6,.03,.012)
P("chrome",3.12,2.13,0,.44,.17,.32,.03)
A("black",3.35,2.14,0,.02,.11,.26)
A("black",3.58,1.88,0,.1,.22,.2)}else if(l==="T"||l==="C"){P("paint",3.05,1.8,0,1.1,.08,.7,.03)
L("cast",3.15,1.97,.22,.15,.16,PI/2,0,0)
L("chrome",3.3,2,.22,.08,.18,0,0,PI/2)
H("satin",[3.15,1.97,.12],[3,1.84,-.1],.05)}else P("paint",3,1.83,0,1,.13,.62,.04),A("black",3.505,1.83,0,.02,.08,.5)
if(i){for(y=-1;y<=1;y+=2){L("chrome",.82,2.45,y*.74,.07,2.1)
b.add("chrome",R,mkM(.82,3.52,y*.74,0,0,.5,.15,.1,.15))
A("black",.86,1.75,y*.74,.12,.06,.12)
z.tips.push(new THREE.Vector3(.82,3.56,y*.74))
z.dirs.push(new THREE.Vector3(-.2,1,0).normalize())}}else{for(y=-1;y<=1;y+=2)for(M=0;M<4;M++){var oe=2.75+M*.2
H("chrome",[oe,1.55,y*.62],[oe-.2,2,y*.9],.03,true)
if(M===1||M===3){z.tips.push(new THREE.Vector3(oe-.2,2.02,y*.9))
z.dirs.push(new THREE.Vector3(-.3,1,y*.4).normalize())}}}var se=G(ae,te-.06,ee,.25);[0,h].forEach(function(e){for(y=-1;y<=1;y+=2)O("well",e,ae,y*.8,te-.06,.34,se[0],se[1])})
for(y=-1;y<=1;y+=2)A("black",1.4,1.05,y*.5,5.3,.18,.08)
F(0,1,false,1)
F(h,1,true,-1)
H("satin",[.12,f+.05,.22],[2,.98,.1],.045,true)
H("satin",[h-.12,f+.05,-.22],[2.25,.96,-.05],.04,true)
A("cast",2.12,1.02,0,.38,.26,.32)
D(1.6,1.84,-.43)
V(1.8,1.5,.982,.84,.27)
U=[{role:"hood",w:.66,h:.24,p:[3.62,1.749,0],u:[0,0,-1],v:[-.998,.05,0]},{role:"side",i:0,w:1.3,h:.3,p:[-.1,1.6,.983],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:1.3,h:.3,p:[-.1,1.6,-.983],u:[-1,0,0],v:[0,1,0]},{role:"side",i:1,w:.6,h:.2,p:[3.55,1.56,.983],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.6,h:.2,p:[3.55,1.56,-.983],u:[-1,0,0],v:[0,1,0]}]
N=4.18
W=-1.38
X=i?3.56:2.42}else{var ne=1,ie=1.4,le=[-.95,-.3,.4,1.55,2.75,3.6]
for(y=-1;y<=1;y+=2){H("tube",[-.95,ne,y*.42],[3.7,ne+.02,y*.42],.035)
H("tube",[-.95,ie,y*.5],[1.55,ie,y*.55],.035)
H("tube",[1.55,ie,y*.55],[3.6,ie-.04,y*.45],.035)
for(M=0;M<le.length;M++){var ce=le[M]
H("tube",[ce,ne,y*.42],[ce,ie-(ce>2?.03:0),y*(ce<1.6?ce<0?.5:.53:.47)],.03)
if(M<le.length-1&&(!n||M&1))H("tube",[ce,ne,y*.42],[le[M+1],ie,y*.5],.026)}H("tube",[.4,ie,y*.55],[.42,2.24,y*.5],.035)
H("tube",[1.55,ie,y*.58],[1.12,2.24,y*.5],.035)
H("tube",[.42,2.24,y*.5],[1.12,2.24,y*.5],.035)
H("tube",[.42,2.2,y*.48],[-.9,ie+.02,y*.46],.03)
H("tube",[1.3,2,y*.55],[3.55,1.42,y*.42],.03)
H("tube",[.42,1.8,y*.56],[1.4,1.8,y*.6],.028)}for(M=0;M<le.length;M++)H("tube",[le[M],ne,-.42],[le[M],ne,.42],.028)
H("tube",[.42,2.24,-.5],[.42,2.24,.5],.035)
H("tube",[1.12,2.24,-.5],[1.12,2.24,.5],.035)
H("tube",[.42,2.22,-.48],[1.12,2.22,.48],.025)
H("tube",[-.95,ie,-.5],[-.95,ie,.5],.035)
H("tube",[3.65,ne,-.45],[3.65,ie,.45],.025)
P("paint",.98,1.62,0,1.18,.44,1.42,.04)
for(y=-1;y<=1;y+=2){P("paint",.46,1.98,y*.66,.14,.32,.1,.02)
P("paint",1.42,1.92,y*.66,.14,.2,.1,.02)}P("paint",.78,2.28,0,.86,.05,1.3,.02)
k("glass",[1.56,1.84],[1.14,2.26],.012,1.24,0)
k("black",[1.56,1.84],[1.14,2.26],.04,.04,.63)
k("black",[1.56,1.84],[1.14,2.26],.04,.04,-.63)
A("paint",.39,1.95,0,.05,.68,1.3)
A("glass",.37,2.02,0,.02,.26,.9)
I("paint",[[1.56,1.84],[1.56,1.42],[3.92,1.36],[3.98,1.5],[3.7,1.6],[2.85,1.72],[1.6,1.86]],1.12,.03)
A("black",3.99,1.43,0,.03,.12,.7)
A("lens",3.99,1.52,.38,.02,.06,.12)
A("lens",3.99,1.52,-.38,.02,.06,.12)
P("cast",2.2,1.22,0,.82,.36,.5,.03)
P("orange",2.62,1.15,0,.1,.28,.36,.02)
var fe=2
if(l==="B"){A("black",2.15,1.78,0,.72,.04,.46)
P("alu",2.15,1.9,0,.66,.22,.4,.03)
for(M=0;M<5;M++)A("alu",2.15,2.02,-.15+M*.075,.64,.03,.012)
P("chrome",2.08,2.12,0,.46,.17,.32,.03)
A("black",2.32,2.13,0,.02,.11,.26)
A("black",2.55,1.86,0,.1,.24,.22)
fe=2}else if(l==="T"||l==="C"){L("cast",2.2,1.98,.18,.17,.17,PI/2,0,0)
if(l==="C")L("chrome",2.4,1.98,.18,.1,.22,0,0,PI/2)
else L("chrome",2.2,2.2,.18,.1,.24)
H("satin",[2.2,1.95,.06],[2,1.78,-.15],.06)
A("black",2.2,1.78,0,.7,.04,.46)}else if(!i){A("black",2.2,1.8,0,.66,.05,.42)
for(M=0;M<8;M++)L("chrome",1.96+(M>>1)*.16,1.92,(M&1?1:-1)*.11,.045,.2)}if(i){L("cast",2.1,1.95,.18,.16,.16,PI/2,0,0)
L("chrome",1.72,2.55,.32,.07,1.5)
z.tips.push(new THREE.Vector3(1.72,3.32,.32))
z.dirs.push(new THREE.Vector3(-.15,1,0).normalize())}for(y=-1;y<=1;y+=2)for(M=0;M<(n?2:4);M++){var ue=1.85+M*(n?.34:.17)
H("chrome",[ue,1.3,y*.3],[ue+.02,1.42,y*.58],.028,true)
H("chrome",[ue+.02,1.42,y*.58],[ue-.32,2.05,y*.66],.028,true)
if(!i&&(M===0||M===2||n&&M===1)){z.tips.push(new THREE.Vector3(ue-.34,2.08,y*.66))
z.dirs.push(new THREE.Vector3(-.45,1,y*.1).normalize())}}P("black",-.62,1.78,0,.12,.6,.92,.02,0,0,.42)
L("satin",-.53,1.8,0,.26,.1,0,0,PI/2-.42)
A("alu",-.66,1.78,0,.02,.5,.84,0,0,.42)
P("alu",-.3,1.24,0,.46,.3,.62,.03)
A("black",.15,1.12,-.25,.26,.18,.18)
H("tube",[-1.08,1.12,-.62],[-1.08,1.12,.62],.04)
for(y=-1;y<=1;y+=2)H("tube",[-1.08,1.12,y*.45],[-.95,ne,y*.42],.03)
H("tube",[3.95,1.12,-.55],[3.95,1.12,.55],.04)
for(y=-1;y<=1;y+=2)H("tube",[3.95,1.12,y*.45],[3.68,ne,y*.42],.03)
F(0,ne,false,1)
F(h,ne,true,-1)
H("satin",[.12,f+.05,.22],[1.9,1.08,.05],.045,true)
H("satin",[h-.12,f+.05,-.22],[2.3,1.06,-.05],.04,true)
A("cast",1.75,1.1,0,.4,.24,.3)
D(.86,1.62,-.3)
V(.98,1.6,.715,.92,.3)
U=[{role:"hood",w:.56,h:.22,p:[3.25,1.698,0],u:[0,0,-1],v:[-.99,.14,0]},{role:"side",i:0,w:.9,h:.28,p:[2.75,1.5,.565],u:[1,0,0],v:[0,1,0]},{role:"side",i:0,w:.9,h:.28,p:[2.75,1.5,-.565],u:[-1,0,0],v:[0,1,0]}]
N=4
W=-1.12
X=i?3.32:2.3}x.position.set(0,f,0)
E.position.set(0,-f,0)
pullBinTo(b,E,v,true)
if(Y)wk_liner(E,v.paint,Y.cab[0],Y.cab[1],Y.cab[2])
var de=o.rim,pe=e!=="street"
for(y=-1;y<=1;y+=2){var he=bogtWheel(f,d,p,s,y,de,pe,v,n)
he.position.set(0,f,y*m)
T.add(he)
z.wheelsR.push(he.userData.spin)
var me=bogtWheel(f,d,p,s,y,de,pe,v,n)
me.position.set(h,f,y*m)
E.add(me)
z.wheelsF.push(me.userData.spin)}z.rr=f
z.rf=f
z.wr=d
z.trR=m
z.wb=h
z.pivot=x
z.body=E
z.mats=v
z.k=1
z.frameY=e==="street"?.58:.96
z.hitch=new THREE.Vector3(W,.7,0)
z.front=N
z.back=W
z.mid=h/2
z.top=X
z.len=N-W
z.width=2*(m+d/2)
z.maxPitch=.085
z.bars=null
z.livNum=String((a>>>0)%89+11)
z.livDecal=E.children.filter(function(e){return e.material===v.decal})[0]||null
z.livSpots=U
var ve=bogtBlob(z)
if(ve){T.add(ve)
z.blob=ve}T.userData=z
return T}function bogtBlobTex(){if(BOGT.tex.blob)return BOGT.tex.blob
var e=newCanvas(64,64),t=e.getContext("2d"),a=t.createRadialGradient(32,32,2,32,32,31)
a.addColorStop(0,"rgba(255,255,255,1)")
a.addColorStop(.45,"rgba(255,255,255,0.75)")
a.addColorStop(1,"rgba(255,255,255,0)")
t.fillStyle=a
t.fillRect(0,0,64,64)
return BOGT.tex.blob=ctex(e,false)}function bogtBlob(e){var t=BOGT.geo.blobPlane||(BOGT.geo.blobPlane=new THREE.PlaneGeometry(1,1).rotateX(-PI/2)),a=[],r,o=GFX==="lite";[0,e.wb].forEach(function(o){for(r=-1;r<=1;r+=2)a.push({g:t,m:mkM(o,0,r*e.trR,0,0,0,e.rr*1.5,1,e.wr*1.9)})})
a.push({g:t,m:mkM((e.front+e.back)/2,0,0,0,0,0,e.len*1.08,1,e.width*.95)})
var s=new THREE.Mesh(mergeGeos(a),new THREE.MeshBasicMaterial({color:0,map:bogtBlobTex(),transparent:true,opacity:o?.62:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
s.renderOrder=1
s.userData.lite=o
return s}function bogTruckFrame(e,t,a){var r=e.userData,o=t.phase||"stage",s=+t.x||0,n=+t.len||70
if(r.blob){var i=(typeof bogPitLevel==="function"?bogPitLevel(s-r.wb/2):s>-.3&&s-r.wb<n+.3?-.07:-.02)+.03
r.blob.position.y=i-e.position.y
var l=GFX==="lite"
if(r.blob.userData.lite!==l){r.blob.userData.lite=l
r.blob.material.opacity=l?.62:.34}r.blob.material.opacity=(l?.62:.34)*clamp(1-Math.max(0,+t.y||0)*1.4,.25,1)}if(BOGT.flagman){var c=BOGT.flagman
if(o==="stage"){if(BOGT.startX===null||BOG.prev.phase!=="stage")BOGT.startX=s}var f=BOGT.startX===null?s:BOGT.startX
c.position.set(f+5.2,0,-5.4)
BOGT.poseT+=a
var u=o==="stage"?BOGT.poseT%.7<.35?0:1:o==="runup"&&s<f+12?2:3
if(u!==BOGT.pose){BOGT.pose=u
c.geometry=c.userData.poses[u]}}if(BOG.night){var d=BOG.camTgt.x,p=lerp(.5,1,clamp((d+6)/14,0,1))
BOG.spots.forEach(function(e){e.intensity=1.6*p})
BOG.flood.intensity=(GFX==="lite"?.6:.28)*lerp(.7,1,p)}}function bogFitDist(e,t){var a=BOG.cam,r=Math.max(.3,a&&a.aspect||1.4),o=t*PI/180,s=2*Math.atan(Math.tan(o/2)*r)
var n=.5*Math.sqrt(e.len*e.len+e.width*e.width+e.top*e.top*.6)
return n/Math.sin(Math.min(o,s)/2)*1.08}function bogProps(e,t,a){var r=a?"solid":"props",o=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)},s,n,i,l
var c=[]
function f(e,t,a){c.push([e,t,a])}function u(t,a,o,s,n){e.box(r,t,a+.24,o,.48,.04,.46,s,n)
e.box(r,t,a+.5,o-.24,.48,.5,.04,s,n)
for(var i=0;i<4;i++)e.box(r,t+(i&1?.22:-.22),a+.12,o+(i&2?.2:-.2),.025,.24,.025,12172996)}function d(t,a,o,s){e.box(r,t,a+.2,o,.62,.36,.4,s)
e.box(r,t,a+.41,o,.64,.06,.42,15855074)}function p(t,a,o,s,n,i){e.add(r,"cyl6",[t,a+s/2,o],[.04,s,.04],12172996)
e.box(r,t+.46,a+s-.16,o,.88,.28,.02,n)
e.box(r,t+.46,a+s-.44,o,.88,.28,.02,i)}var h=[[16742938,1382171],[1918855,15855074],[10365474,15855074],[2911034,15909420],[1382171,15909420]]
for(s=0;s<12;s++){var m=-26+s*11+o(s)*4,v=-BOG_W/2-25-o(s+3)*4,T=BOG_BANK+1.13,x=BOG_BANK
var E=a?s%2===0?1:0:1+Math.floor(o(s+20)*2.6)
for(n=0;n<E;n++)f(m-2.4+n*.62,T,v+(o(s*7+n)-.5)*.9)
if(!a||s%3===0)p(m-2.45,T,v+.7,2.6+o(s+9),h[s%h.length][0],h[s%h.length][1])
if(!a&&(s&1)===(s>5?1:0)){u(m-1.2,x,v+2.6,s%2?2911034:3430799,0)
f(m-1.7,x,v+2.68)
u(m-.3,x,v+2.7,10365474,.2)
f(m+.2,x,v+2.2)
d(m+.6,x,v+2.6,s%2?10365474:1918855)}}if(!a)for(i=-18;i<100;i+=11+o(i)*6){var b=-BOG_W/2-4.2
u(i,.02,b,[2911034,1918855,10365474,13149760][Math.floor(o(i+3)*4)],0)
f(i-.6,.02,b-.1)
if(o(i+5)<.5)d(i+.75,.02,b+.1,o(i+6)<.5?15855074:10365474)}(function(t,a){var r=3111468,o=15909420
for(var s=-1;s<=1;s+=2){e.add("solid","cyl",[t-.2,.85,a+s*1],[1.7,.62,1.7],1710620,[PI/2,0,0])
e.add("solid","cyl",[t-.2,.85,a+s*1.32],[.9,.04,.9],o,[PI/2,0,0])
e.add("solid","cyl",[t+2.35,.48,a+s*.78],[.96,.34,.96],1710620,[PI/2,0,0])
e.add("solid","cyl",[t+2.35,.48,a+s*.97],[.5,.04,.5],o,[PI/2,0,0])
e.box("solid",t-.2,1.62,a+s*.98,1.6,.06,.5,r)}e.box("solid",t+1.4,1.15,a,2.6,.75,.78,r)
e.box("solid",t+2.65,1.1,a,.1,.6,.66,1382171)
e.box("solid",t+.1,.95,a,1,.55,1,2763823)
e.box("solid",t-.25,2.1,a,1.2,1.3,1.2,10465466)
e.box("solid",t-.25,2.8,a,1.4,.1,1.4,o)
e.add("solid","cyl6",[t+1,2,a+.3],[.12,1.2,.12],1382171)
e.box("solid",t-1.1,.6,a,.5,.1,.2,1382171)
for(var n=0;n<5;n++)e.add("solid","cyl6",[t-1.4+n*.06,.65-n*.1,a+.1],[.1,.05,.18],9278102,[0,n,PI/2])})(-14,BOG_W/2+10.5);(function(t,a){var r=15909420
for(var o=0;o<4;o++)e.add("solid","cyl",[t+(o&1?.55:-.55),.3,a+(o&2?.62:-.62)],[.6,.26,.6],1710620,[PI/2,0,0])
e.box("solid",t,.75,a,1.6,.6,1.1,r)
e.box("solid",t-.15,1.4,a,.9,.75,.9,2763823)
e.box("solid",t-.15,1.8,a,1,.06,1,r)
e.box("solid",t+1.2,.35,a,.6,.45,1.5,3816770)
for(var s=-1;s<=1;s+=2)e.box("solid",t+.6,.85,a+s*.6,1.1,.12,.1,r)})(-9.5,BOG_W/2+5.6)
if(!a)bogBuild(e,"props",BOG.mats.solid,false)
return c}function bogFlagman(e){var t=[],a=BOG.mats.solid,r=sbGeo(),o=[]
function s(e,t,a,o,s,n){var i=new THREE.Matrix4
i.compose(_sbP.set(a[0],a[1],a[2]),_sbQ.setFromEuler(new THREE.Euler(n?n[0]:0,n?n[1]:0,n?n[2]:0)),_sbS.set(o[0],o[1],o[2]))
e.push({g:r[t],m:i,c:s})}s(o,"box",[0,.42,0],[.24,.84,.38],2039843)
s(o,"box",[0,1.08,0],[.28,.52,.46],15909420)
s(o,"box",[0,1.08,0],[.29,.08,.47],13159376)
s(o,"box",[0,1.48,0],[.22,.25,.22],13011556)
s(o,"box",[0,1.62,0],[.26,.07,.26],1382171)
s(o,"box",[0,1.08,.27],[.09,.5,.09],15909420);[[0,0,-.3],[0,0,.3],[0,0,1.4],[0,0,2.95]].forEach(function(e){var a=o.slice(),r=(new THREE.Matrix4).compose(_sbP.set(0,1.3,-.27),_sbQ.setFromEuler(new THREE.Euler(e[0],e[1],e[2])),_sbS.set(1,1,1)),n=[]
s(n,"box",[0,.28,0],[.09,.56,.09],15909420)
s(n,"cyl6",[0,.95,0],[.03,.9,.03],9278102)
s(n,"box",[.32,1.18,0],[.62,.42,.02],3125836)
n.forEach(function(e){e.m.premultiply(r)
a.push(e)})
t.push(bogtColGeo(a))})
var n=new THREE.Mesh(t[0],a)
n.castShadow=GFX!=="lite"
n.userData.poses=t
n.rotation.y=PI
e.add(n)
BOGT.flagman=n
BOGT.pose=0
BOGT.startX=null}function bogtColGeo(e){var t=0,a,r
for(a=0;a<e.length;a++)t+=e[a].g.attributes.position.count
var o=new Float32Array(t*3),s=new Float32Array(t*3),n=new Float32Array(t*3),i=0,l=new THREE.Matrix3,c=new THREE.Vector3,f=new THREE.Color
for(a=0;a<e.length;a++){var u=e[a],d=u.g.attributes.position,p=u.g.attributes.normal
l.getNormalMatrix(u.m)
f.set(u.c).convertSRGBToLinear()
for(r=0;r<d.count;r++,i++){c.fromBufferAttribute(d,r).applyMatrix4(u.m)
o[i*3]=c.x
o[i*3+1]=c.y
o[i*3+2]=c.z
c.fromBufferAttribute(p,r).applyMatrix3(l).normalize()
s[i*3]=c.x
s[i*3+1]=c.y
s[i*3+2]=c.z
n[i*3]=f.r
n[i*3+1]=f.g
n[i*3+2]=f.b}}var h=new THREE.BufferGeometry
h.setAttribute("position",new THREE.BufferAttribute(o,3))
h.setAttribute("normal",new THREE.BufferAttribute(s,3))
h.setAttribute("color",new THREE.BufferAttribute(n,3))
h.computeBoundingSphere()
return h}var BOGFX={mudY:0,len:70,sheet:null,decal:null,decN:0,decI:0,lens:null,lensP:[],crown:null,splatTex:null,puffTex:null,sheetTex:null,mudKey:"",crowdC:null,sunC:new THREE.Color(1,1,1),ambC:new THREE.Color(.3,.3,.3),t:0,tailA:0,bowA:0,lensT:0}
var _bfA=new THREE.Vector3,_bfM=new THREE.Matrix4,_bfQ=new THREE.Quaternion,_bfS=new THREE.Vector3,_bfE=new THREE.Euler,_bfC=new THREE.Color,_bfZ=new THREE.Vector3(0,0,1)
function bogFxPuffTex(){var e=newCanvas(128,128),t=e.getContext("2d"),a
for(a=0;a<18;a++){var r=Math.random()*TAU,o=Math.random()*26,s=64+Math.cos(r)*o,n=64+Math.sin(r)*o,i=18+Math.random()*20
var l=t.createRadialGradient(s,n,0,s,n,i)
l.addColorStop(0,"rgba(255,255,255,0.3)")
l.addColorStop(1,"rgba(255,255,255,0)")
t.fillStyle=l
t.fillRect(0,0,128,128)}t.globalCompositeOperation="destination-in"
var c=t.createRadialGradient(64,64,8,64,64,63)
c.addColorStop(0,"rgba(0,0,0,1)")
c.addColorStop(1,"rgba(0,0,0,0)")
t.fillStyle=c
t.fillRect(0,0,128,128)
return new THREE.CanvasTexture(e)}function bogFxSplatTex(){var e=newCanvas(128,128),t=e.getContext("2d"),a,r=Math.random
t.fillStyle="rgba(255,255,255,1)"
function o(e,a,r){t.beginPath()
t.arc(e,a,r,0,TAU)
t.fill()}o(64,64,22)
for(a=0;a<14;a++){var s=r()*TAU,n=14+r()*14
o(64+Math.cos(s)*n,64+Math.sin(s)*n,6+r()*9)}for(a=0;a<30;a++){var i=r()*TAU,l=30+r()*30
o(64+Math.cos(i)*l,64+Math.sin(i)*l,1+r()*3.5)}for(a=0;a<3;a++){var c=44+r()*40
t.fillRect(c-2.5,70,5,20+r()*34)
o(c,90+r()*20,4)}var f=new THREE.CanvasTexture(e)
return f}function bogFxSheetTex(){var e=128,t=256,a=newCanvas(e,t),r=a.getContext("2d"),o,s=Math.random
r.clearRect(0,0,e,t)
for(o=0;o<90;o++){var n=s()*e,i=s()*t,l=6+s()*12,c=110+Math.floor(s()*50)
r.fillStyle="rgba("+c+","+c+","+c+",0.55)"
r.beginPath()
r.ellipse(n,i,l,l*(1.5+s()*2),0,0,TAU)
r.fill()
if(n<l){r.beginPath()
r.ellipse(n+e,i,l,l*2,0,0,TAU)
r.fill()}if(n>e-l){r.beginPath()
r.ellipse(n-e,i,l,l*2,0,0,TAU)
r.fill()}}for(o=0;o<420;o++){var f=s()*e,u=s()*t,d=1+s()*4.5,p=d*(2+s()*6),h=120+Math.floor(s()*100),m=.65+s()*.35
r.fillStyle="rgba("+h+","+h+","+h+","+m.toFixed(2)+")"
r.beginPath()
r.ellipse(f,u,d,p,0,0,TAU)
r.fill()
if(f<d*2){r.beginPath()
r.ellipse(f+e,u,d,p,0,0,TAU)
r.fill()}if(f>e-d*2){r.beginPath()
r.ellipse(f-e,u,d,p,0,0,TAU)
r.fill()}}var v=new THREE.CanvasTexture(a)
v.wrapS=v.wrapT=THREE.RepeatWrapping
return v}function BogParts(e){this.cap=e
this.P=[]
var t=new THREE.PlaneGeometry(1,1),a=new THREE.InstancedBufferGeometry
a.setIndex(t.index)
a.setAttribute("position",t.attributes.position)
a.setAttribute("uv",t.attributes.uv)
this.aPos=new THREE.InstancedBufferAttribute(new Float32Array(e*3),3)
this.aVel=new THREE.InstancedBufferAttribute(new Float32Array(e*3),3)
this.aSz=new THREE.InstancedBufferAttribute(new Float32Array(e),1)
this.aCol=new THREE.InstancedBufferAttribute(new Float32Array(e*4),4)
this.aRot=new THREE.InstancedBufferAttribute(new Float32Array(e),1)
this.aKind=new THREE.InstancedBufferAttribute(new Float32Array(e),1)
var r=this;[this.aPos,this.aVel,this.aSz,this.aCol,this.aRot,this.aKind].forEach(function(e){e.setUsage(THREE.DynamicDrawUsage)})
a.setAttribute("iPos",this.aPos)
a.setAttribute("iVel",this.aVel)
a.setAttribute("iSz",this.aSz)
a.setAttribute("iCol",this.aCol)
a.setAttribute("iRot",this.aRot)
a.setAttribute("iKind",this.aKind)
a.instanceCount=0
this.geo=a
if(!BOGFX.puffTex)BOGFX.puffTex=bogFxPuffTex()
this.mat=new THREE.ShaderMaterial({uniforms:{map:{value:BOGFX.puffTex},uFog:{value:new THREE.Color(.5,.6,.7)},uFogN:{value:150},uFogF:{value:2700},uAmb:{value:1},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:BOGFX.sunC},uAmbC:{value:BOGFX.ambC},uBlur:{value:.018}},vertexShader:["attribute vec3 iPos; attribute vec3 iVel; attribute float iSz; attribute vec4 iCol; attribute float iRot; attribute float iKind;","uniform vec3 uSun; uniform float uBlur;","varying vec2 vUv; varying vec4 vCol; varying float vDepth; varying float vKind; varying vec3 vL; varying float vShade;","void main(){ vec4 mv=modelViewMatrix*vec4(iPos,1.0); vec2 q=position.xy; vec2 d=vec2(1.0,0.0); float len=iSz;"," if(iKind<0.5){ vec3 vv=(modelViewMatrix*vec4(iVel,0.0)).xyz; float sp=length(vv.xy); if(sp>0.01) d=vv.xy/sp; len=iSz+min(sp*uBlur, iSz*3.0); }"," else { d=vec2(cos(iRot),sin(iRot)); }"," vec2 pp=vec2(-d.y,d.x); mv.xy+=d*q.x*len+pp*q.y*iSz;"," gl_Position=projectionMatrix*mv; vUv=uv; vCol=iCol; vDepth=-mv.z; vKind=iKind; vShade=position.y+0.5;"," vL=vec3(dot(uSun.xy,d), dot(uSun.xy,pp), uSun.z); }"].join("\n"),fragmentShader:["uniform sampler2D map; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform vec3 uSunC; uniform vec3 uAmbC;","varying vec2 vUv; varying vec4 vCol; varying float vDepth; varying float vKind; varying vec3 vL; varying float vShade;","void main(){ vec3 col; float a;"," if(vKind<0.5){ vec2 c=vUv*2.0-1.0; float r2=dot(c,c); if(r2>1.0) discard; vec3 n=vec3(c*0.9, sqrt(max(0.0,1.0-r2*0.81)));","  vec3 L=normalize(vL); float dif=max(0.0,dot(n,L)); vec3 h=normalize(L+vec3(0.0,0.0,1.0)); float spc=pow(max(0.0,dot(n,h)),28.0)*0.5;","  col=vCol.rgb*(uAmbC*(0.55+0.45*n.z)+uSunC*dif)+uSunC*spc*0.25; a=vCol.a*smoothstep(1.0,0.82,r2); }"," else { vec4 t=texture2D(map,vUv); a=t.a*vCol.a; col=vCol.rgb*(uAmbC+uSunC*(0.25+0.45*vShade)); }"," a*=smoothstep(0.3,1.6,vDepth); float f=smoothstep(uFogN,uFogF,vDepth); col=mix(col,uFog,f);"," if(a<0.004) discard;"," gl_FragColor=linearToOutputTexel(vec4(col,a)); }"].join("\n"),transparent:true,depthWrite:false,blending:THREE.NormalBlending})
this.mesh=new THREE.Mesh(a,this.mat)
this.mesh.frustumCulled=false
this.mesh.renderOrder=7
this.mesh.onBeforeRender=function(e,t,a){var o=r.mat.uniforms.uSun.value
o.copy(BOG.night?_bfA.set(.25,1,.35):BOG.sunDir||_bfA.set(.3,1,.2)).transformDirection(a.matrixWorldInverse)}}BogParts.prototype.emit=function(e,t,a,r,o,s,n,i,l,c,f,u,d,p){if(this.P.length>=this.cap)this.P.shift()
p=p||{}
this.P.push({x:e,y:t,z:a,vx:r,vy:o,vz:s,t:0,life:n,s0:i,s1:l,r:c,g:f,b:u,a:d,rot:Math.random()*TAU,vr:(Math.random()-.5)*(p.spin===undefined?.7:p.spin),drag:p.drag===undefined?.2:p.drag,buoy:p.buoy||0,grav:p.grav===undefined?9.8:p.grav,fin:p.fin===undefined?.02:p.fin,kind:p.kind||0,lob:!!p.lob})}
BogParts.prototype.clear=function(){this.P.length=0
this.geo.instanceCount=0}
BogParts.prototype.step=function(e,t){var a=this.P,r,o=0,s=-BOG_W/2-3.55
for(r=0;r<a.length;r++){var n=a[r]
n.t+=e
if(n.t>=n.life)continue
var i=Math.min(1,n.drag*e),l=n.z
if(n.kind===1){n.vx+=(t.x-n.vx)*i
n.vz+=(t.z-n.vz)*i}else{n.vx-=n.vx*i
n.vz-=n.vz*i}n.vy+=(n.buoy-n.grav)*e-n.vy*i*.4
n.x+=n.vx*e
n.y+=n.vy*e
n.z+=n.vz*e
n.rot+=n.vr*e
if(n.lob&&l>s&&n.z<=s){if(bogFxHitRail(n.x,n.y,s))continue}if(n.lob&&n.z<s-.9&&n.y<1.9){bogFxHitCrowd(n.x,n.z)
continue}var c=n.x>0&&n.x<BOGFX.len&&Math.abs(n.z)<BOG_W/2?BOGFX.mudY:0
if(n.y<c+.03){if(n.kind===0&&n.vy<0)continue
n.y=c+.03
if(n.vy<0)n.vy=0}a[o++]=n}a.length=o
var f=this.aPos.array,u=this.aVel.array,d=this.aSz.array,p=this.aCol.array,h=this.aRot.array,m=this.aKind.array
for(r=0;r<o;r++){n=a[r]
var v=n.t/n.life,T=1-Math.pow(1-v,2.2)
f[r*3]=n.x
f[r*3+1]=n.y
f[r*3+2]=n.z
u[r*3]=n.vx
u[r*3+1]=n.vy
u[r*3+2]=n.vz
d[r]=n.s0+(n.s1-n.s0)*T
h[r]=n.rot
m[r]=n.kind
p[r*4]=n.r
p[r*4+1]=n.g
p[r*4+2]=n.b
p[r*4+3]=n.a*Math.min(1,v/Math.max(.001,n.fin))*(n.kind===0?1-Math.pow(v,6):Math.pow(1-v,1.35))}this.geo.instanceCount=o
this.aPos.needsUpdate=this.aVel.needsUpdate=this.aSz.needsUpdate=this.aCol.needsUpdate=this.aRot.needsUpdate=this.aKind.needsUpdate=true}
function BogSheet(e){var t=0,a=[],r=this
this.slots=e
e.forEach(function(e){e.base=t
e.on=false
e.dirty=true
for(var r=0;r<e.rows-1;r++)for(var o=0;o<e.cols-1;o++){var s=e.base+r*e.cols+o,n=s+1,i=s+e.cols,l=i+1
a.push(s,i,n,n,i,l)}t+=e.cols*e.rows})
var o=new THREE.BufferGeometry
this.nv=t
this.pos=new THREE.BufferAttribute(new Float32Array(t*3),3)
this.uv=new THREE.BufferAttribute(new Float32Array(t*2),2)
this.aA=new THREE.BufferAttribute(new Float32Array(t),1)
this.aE=new THREE.BufferAttribute(new Float32Array(t),1);[this.pos,this.uv,this.aA,this.aE].forEach(function(e){e.setUsage(THREE.DynamicDrawUsage)})
o.setAttribute("position",this.pos)
o.setAttribute("uv",this.uv)
o.setAttribute("aA",this.aA)
o.setAttribute("aE",this.aE)
o.setIndex(a)
o.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(t*3),3))
this.geo=o
if(!BOGFX.sheetTex)BOGFX.sheetTex=bogFxSheetTex()
var s=new THREE.MeshStandardMaterial({color:3811868,map:BOGFX.sheetTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.75,metalness:0,envMapIntensity:.22})
s.onBeforeCompile=function(e){e.vertexShader="attribute float aA; attribute float aE; varying float vMA; varying float vME;\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vMA=aA; vME=aE;")
e.fragmentShader="varying float vMA; varying float vME;\n"+e.fragmentShader.replace("#include <map_fragment>","#ifdef USE_MAP\n vec4 texelColor=texture2D(map,vUv); diffuseColor.rgb*=0.5+0.5*texelColor.rgb; diffuseColor.a*=smoothstep(vME,vME+0.14,texelColor.a)*vMA;\n if(diffuseColor.a<0.01) discard;\n#endif")}
s.customProgramCacheKey=function(){return"bog_sheet"}
this.mat=s
this.mesh=new THREE.Mesh(o,s)
this.mesh.frustumCulled=false
this.mesh.renderOrder=6
this.mesh.visible=false}BogSheet.prototype.set=function(e,t,a,r,o,s,n,i,l,c){var f=e.base+a*e.cols+t,u=this.pos.array,d=this.uv.array
u[f*3]=r
u[f*3+1]=o
u[f*3+2]=s
d[f*2]=l
d[f*2+1]=c
this.aA.array[f]=n
this.aE.array[f]=i}
BogSheet.prototype.off=function(e){if(!e.on&&!e.dirty)return
e.on=false
e.dirty=false
for(var t=e.base;t<e.base+e.cols*e.rows;t++){this.aA.array[t]=0
this.pos.array[t*3+1]=-5}this.touched=true}
BogSheet.prototype.flush=function(){var e=this.slots.some(function(e){return e.on})
this.mesh.visible=e
if(!e&&!this.touched)return
this.touched=false
this.pos.needsUpdate=this.uv.needsUpdate=this.aA.needsUpdate=this.aE.needsUpdate=true
if(e)this.geo.computeVertexNormals()}
function bogFxBuild(e,t){if(BOG.fx){e.remove(BOG.fx.mesh)
BOG.fx.geo.dispose()
BOG.fx.mat.dispose()}BOG.fx=new BogParts(t?150:700)
BOG.fxSpray=null
e.add(BOG.fx.mesh)
var a=BOG.fx.mat.uniforms
a.uFogN.value=e.fog?e.fog.near:150
a.uFogF.value=e.fog?e.fog.far:2700
if(!BOGFX.splatTex)BOGFX.splatTex=bogFxSplatTex()
if(t){["sheet","decal","lens"].forEach(function(e){if(BOGFX[e])BOGFX[e].mesh.visible=false})
return}if(!BOGFX.sheet){BOGFX.sheet=new BogSheet([{name:"tl",cols:7,rows:13},{name:"tr",cols:7,rows:13},{name:"crown",cols:17,rows:7},{name:"bow",cols:11,rows:6}])}if(BOGFX.sheet.mesh.parent!==e)e.add(BOGFX.sheet.mesh)
if(!BOGFX.decal){var r=new THREE.MeshStandardMaterial({map:BOGFX.splatTex,transparent:true,depthWrite:false,roughness:.55,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
var o=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),r,48)
o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(48*3),3)
o.count=0
o.frustumCulled=false
o.renderOrder=3
BOGFX.decal={mesh:o}}if(BOGFX.decal.mesh.parent!==e)e.add(BOGFX.decal.mesh)
BOGFX.decal.mesh.visible=BOGFX.decN>0}function bogFxReset(){if(BOG.fx)BOG.fx.clear()
var e=BOGFX.sheet
if(e){e.slots.forEach(function(t){e.off(t)})
e.flush()}BOGFX.crown=null
BOGFX.tailA=0
BOGFX.bowA=0
BOGFX.lensP.length=0
if(BOGFX.lens)BOGFX.lens.mesh.count=0}function bogFxClearSplats(){BOGFX.decN=0
BOGFX.decI=0
if(BOGFX.decal){BOGFX.decal.mesh.count=0
BOGFX.decal.mesh.visible=false}var e=BOG.crowd
if(e&&BOGFX.crowdC&&BOGFX.crowdC.body===e.body){var t=bogFxCrowdCols(e)
t[0].array.set(BOGFX.crowdC.b)
t[1].array.set(BOGFX.crowdC.h)
t[0].needsUpdate=t[1].needsUpdate=true}BOGFX.crowdC=null}function bogFxDecal(e,t,a,r){var o=BOGFX.decal
if(!o||GFX==="lite")return
var s=o.mesh,n=BOGFX.decI
BOGFX.decI=(n+1)%48
BOGFX.decN=Math.min(48,BOGFX.decN+1)
_bfE.set(0,0,Math.random()*TAU)
_bfQ.setFromEuler(_bfE)
_bfM.compose(_bfA.set(e,t,a),_bfQ,_bfS.set(r,r*(.8+Math.random()*.5),1))
s.setMatrixAt(n,_bfM)
var i=BOGFX.mudC||[.13,.095,.065],l=.8+Math.random()*.5
s.setColorAt(n,_bfC.setRGB(i[0]*l*2.2,i[1]*l*2.2,i[2]*l*2.2))
s.count=BOGFX.decN
s.instanceMatrix.needsUpdate=true
if(s.instanceColor)s.instanceColor.needsUpdate=true
s.visible=true}function bogFxHitRail(e,t,a){var r=-24+9*Math.round((e+24)/9)
if(Math.abs(e-r)<2.6&&e>-27&&e<104&&t>.53&&t<1.12){bogFxDecal(e,t,a+.03,.4+Math.random()*.5)
return true}if(Math.abs(t-1.08)<.09||Math.abs(t-.6)<.09){bogFxDecal(e,t,a+.02,.1+Math.random()*.08)
return true}return false}function bogFxCrowdCols(e){var t=e.mesh.geometry
return[t.attributes.aShirt,t.attributes.aSkin]}function bogFxHitCrowd(e,t){var a=BOG.crowd
if(!a||!a.mesh||GFX==="lite")return
var r=bogFxCrowdCols(a)
if(!BOGFX.crowdC||BOGFX.crowdC.body!==a.body)BOGFX.crowdC={body:a.body,b:r[0].array.slice(),h:r[1].array.slice()}
var o=r[0].array,s=r[1].array,n=BOGFX.mudC||[.13,.095,.065],i=0
for(var l=0;l<a.n&&i<3;l++){var c=a.base[l]
if(Math.abs(c[0]-e)>.7||c[2]<-BOG_W/2-7.2)continue
var f=.6+Math.random()*.25
for(var u=0;u<3;u++){o[l*3+u]+=(n[u]*1.4-o[l*3+u])*f
s[l*3+u]+=(n[u]*1.4-s[l*3+u])*f*.6}i++}if(i){r[0].needsUpdate=r[1].needsUpdate=true}}function bogFxLens(e,t,a,r,o){var s=BOG.cam
if(!s||GFX==="lite")return
var n=BOGFX.lens
if(!n){var i=new THREE.MeshBasicMaterial({map:BOGFX.splatTex,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false})
var l=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),i,10)
l.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(10*3),3)
l.count=0
l.frustumCulled=false
l.renderOrder=40
n=BOGFX.lens={mesh:l}}if(n.mesh.parent!==s)s.add(n.mesh)
if(s.parent!==BOG.scene)BOG.scene.add(s)
if(BOGFX.lensShot!==BOG.shot){BOGFX.lensShot=BOG.shot
BOGFX.lensP.length=0}var c=s.position,f=c.y<1.9&&Math.abs(c.z)<6.5,u=c.x>t-1&&c.x<t+6?o:c.x<a&&c.x>a-7?r*.8:0
if(f&&u>.05){var d=u*3.2*e
if(Math.random()<d&&BOGFX.lensP.length<10)BOGFX.lensP.push({x:(Math.random()-.5)*1.7,y:(Math.random()-.5)*1.4,s:.12+Math.random()*.26,t:0,life:2.2+Math.random()*2,r:Math.random()*TAU})}var p=BOGFX.lensP,h=0,m,v=Math.tan(s.fov*Math.PI/360)*.4,T=s.aspect||1
for(m=0;m<p.length;m++){var x=p[m]
x.t+=e
if(x.t<x.life)p[h++]=x}p.length=h
var E=BOGFX.mudC||[.13,.095,.065],b=BOG.night?.7:1.5
for(m=0;m<h;m++){x=p[m]
var _=x.t/x.life,g=Math.min(1,x.t*.3)
_bfE.set(0,0,x.r)
_bfQ.setFromEuler(_bfE)
_bfM.compose(_bfA.set(x.x*v*T,(x.y-g*.06)*v,-.4),_bfQ,_bfS.set(x.s*v,x.s*v*(1+g*.4),1))
n.mesh.setMatrixAt(m,_bfM)
var R=1-Math.pow(_,3)
n.mesh.setColorAt(m,_bfC.setRGB(E[0]*b*R+(1-R),E[1]*b*R+(1-R),E[2]*b*R+(1-R)))}n.mesh.material.opacity=.92
n.mesh.count=h
n.mesh.visible=h>0
n.mesh.instanceMatrix.needsUpdate=true
if(n.mesh.instanceColor)n.mesh.instanceColor.needsUpdate=true}function bogFxUpdate(e,t,a){var r=a.userData,o=BOG.fx,s=GFX==="lite"?null:BOGFX.sheet,n=GFX==="lite",i=Math.random,l,c,f=e.phase||"stage"
if(!o)return
if(BOG.mudKey!==BOGFX.mudKey){BOGFX.mudKey=BOG.mudKey
bogFxClearSplats()}BOGFX.t+=t
BOGFX.mudY=typeof BOG_MUDY==="number"?BOG_MUDY:0
var u=BOGFX.mudY
var d=Math.max(0,+e.v||0),p=Math.max(d,+e.wspd||0),h=Math.max(0,p-d),m=+e.x||0,v=+e.len||70,T=r.k||1
BOGFX.len=v
var x=f==="pit"||f==="done"&&m>0&&m<v,E=f==="pit",b=clamp(+e.sink||0,0,1.2)
var _=(r.rr||.55)*T,g=(r.wr||.42)*T,R=(r.trR||.93)*T,w=(r.trF||r.trR||.93)*T,S=(r.wb||3.65)*T,M=a.position.x,y=M+S,A=a.position.y
var P=e.cons>.5?[.1,.072,.05]:[.115,.07,.04]
BOGFX.mudC=P
if(s)s.mat.color.setRGB(P[0]*.5,P[1]*.5,P[2]*.5)
if(BOG.night){BOGFX.sunC.setRGB(1,.93,.82).multiplyScalar(.9)
BOGFX.ambC.setRGB(.24,.23,.22)}else{BOGFX.sunC.copy(BOG.sun.color).multiplyScalar(BOG.sun.intensity*.6)
BOGFX.ambC.copy(BOG.hemi.color).multiplyScalar(BOG.hemi.intensity*.9).addScalar(.14)}var L=n?.32:1
var H=E?(clamp(h/4.5,0,1.4)*.85+clamp(d/20,0,.4))*clamp(.6+b*1.5,.6,1.3):0
BOGFX.tailA+=(H-BOGFX.tailA)*Math.min(1,t*(H>BOGFX.tailA?6:2.5))
var B=BOGFX.tailA
var I=E&&m>.4?clamp((d-1.2)/8,0,1.25)*clamp(.55+(+e.dFront||0)*1.4,.55,1.2):0
BOGFX.bowA+=(I-BOGFX.bowA)*Math.min(1,t*(I>BOGFX.bowA?5:2))
var O=BOGFX.bowA
if(B>.02){for(c=0;c<4;c++){var G=c&1?1:-1,k=c>=2,C=(k?y:M)-_*.55,F=k?.45:1
var D=B*F*L*(n?100:105)*t,V=Math.floor(D)+(i()<D%1?1:0)
for(l=0;l<V;l++){var z=.55+i()*.75,U=(2.2+p*.75)*(.55+i()*.55)*(k?.7:1),N=.7+i()*.6,X=i()<.2
o.emit(C-i()*.25,A+_*(.5+i()*.6),G*R+(i()-.5)*g,d-Math.cos(z)*U,Math.sin(z)*U,G*i()*U*.22,.9+i()*.8,X?.075:.035+i()*.03,X?.065:.03,P[0]*N,P[1]*N,P[2]*N,1,{drag:X?.06:.12,kind:0})}if(!k&&!n){var W=B*6*t,K=Math.floor(W)+(i()<W%1?1:0)
for(l=0;l<K;l++)o.emit(C-1.6-i(),A+_*1.6+i()*1.2,G*(R+.3),d*.5-1.5,.6+i()*1.2,G*i()*.8,1.4+i()*.8,.8,2.2+i()*1.2,P[0]*2.6,P[1]*2.5,P[2]*2.4,.14,{drag:.6,grav:.4,fin:.15,spin:.5,kind:1})}if(!k&&!n&&G<0&&B>.4){var Y=(B-.3)*12*t
if(i()<Y){var q=-(7+i()*2.5),j=A+_*1.2,Z=(BOG_W/2+3.55-R)/-q,Q=.55+i()*1.1,J=(Q-j+4.9*Z*Z)/Z
o.emit(C-.3,j,G*R,d*.6-1-i()*2,J,q,2.6,.07,.06,P[0],P[1],P[2],1,{drag:0,kind:0,lob:true})}}}}if(O>.03){var $=O*L*(n?36:70)*t,ee=Math.floor($)+(i()<$%1?1:0),te=y+_*.95
for(l=0;l<ee;l++){var ae=i()<.5?-1:1,re=.8+i()*.4
o.emit(te+i()*.4,u+.25+i()*.3*O,ae*(w+i()*g),d*(.9+i()*.25),1.2+i()*3.2*O,ae*(1.2+i()*2.8*O),.7+i()*.5,.04+i()*.035,.035,P[0]*re,P[1]*re,P[2]*re,1,{drag:.25,kind:0})}}var oe=f==="pit"&&BOG.prev.phase==="runup"
if(oe||BOG.splash>0){var se=oe?clamp(d/12,.4,1.1):clamp(BOG.splash*.45,.15,.6)
if(!BOGFX.crown||oe||BOGFX.crown.t>.7)BOGFX.crown={t:0,x:y+_*.4,sc:se,v:d,z:0}
var ne=Math.round(se*(n?42:110))
for(l=0;l<ne;l++){var ie=(i()-.5)*3.6,le=.35+i()*.65,ce=3.6*se*(.72+.28*Math.cos(ie)),fe=Math.sqrt(2*9.8*ce)*le*(.85+i()*.25),ue=(2.2+3.4*le)*Math.max(.5,se),de=.7+i()*.6
o.emit(BOGFX.crown.x+Math.cos(ie)*1.1,u+.2,Math.sin(ie)*(w+.4),d*.55+Math.cos(ie)*ue,fe,Math.sin(ie)*ue*1.1,1+i()*.9,i()<.25?.08:.04+i()*.035,.04,P[0]*de,P[1]*de,P[2]*de,1,{drag:.1,kind:0})}if(!n)for(l=0;l<Math.round(se*4);l++)o.emit(BOGFX.crown.x+i()*2,.6+i(),(i()-.5)*4,d*.4,.8+i()*1.4,(i()-.5)*2,1.8+i(),1.2,3.4+i()*1.5,P[0]*2.4,P[1]*2.3,P[2]*2.2,.16,{drag:.6,grav:.5,fin:.1,spin:.4,kind:1})
BOG.splash=0}var pe=clamp(+e.smoke||0,0,1),he=(n?5:12)*(.15+pe)*(+e.throttle||0)*t*(e.failed?0:1)
for(c=0;c<(r.tips||[]).length;c++){var me=Math.floor(he)+(i()<he%1?1:0)
if(!me)continue;(r.body||a).localToWorld(_bfA.copy(r.tips[c]))
for(l=0;l<me;l++){var ve=lerp(.42,.04,Math.pow(pe,.7))
o.emit(_bfA.x,_bfA.y,_bfA.z,d-.6,2.4+pe*2,(i()-.5)*.5,1.8+i(),.25,1.6+pe*3,ve,ve,ve,.2+.5*pe,{drag:.7,grav:0,buoy:.15,fin:.03,spin:.5,kind:1})}}o.step(t,BOG_WIND)
if(s)bogFxSheets(s,t,{amt:B,bw:O,v:d,ws:p,rx:M,fx:y,by:A,rr:_,wr:g,trR:R,trF:w,k:T,mc:P})
if(!n)bogFxLens(t,y,M,B,O)}function bogFxSheets(e,t,a){var r=e.slots,o=9.8,s,n,i=BOGFX.t
for(var l=0;l<2;l++){var c=r[l],f=l?1:-1
if(a.amt<.06){e.off(c)
continue}c.on=true
c.dirty=true
e.touched=true
var u=clamp(2+a.ws*.32+(a.ws-a.v)*.6,3,9),d=a.rx-a.rr*.7,p=a.by+a.rr*.95,h=f*a.trR,m=0
for(s=0;s<c.cols;s++){var v=s/(c.cols-1),T=.42+.55*v,x=(.04+.16*(1-v))*f,E=Math.cos(T)*u,b=Math.sin(T)*u,_=(b+Math.sqrt(b*b+2*o*Math.max(.1,p)))/o,g=Math.sin(v*PI)
for(n=0;n<c.rows;n++){var R=n/(c.rows-1),w=R*_,S=1-.12*w,M=d-E*w*S,y=p+b*w-.5*o*w*w,A=h+x*u*w*S+f*.05*a.wr*Math.sin(s*1.7)
var P=Math.min(1,R*6)*Math.pow(1-R,.7)*(.3+.7*g)*clamp(a.amt*1.4,0,1)
if(y<BOGFX.mudY+.02){y=BOGFX.mudY+.02
P=0}e.set(c,s,n,M,y,A,P,.3+.55*R+(1-g)*.2,v*1.3+l*.37,R*2.2-i*2.4)}}}var L=BOGFX.crown,H=r[2]
if(L){L.t+=t
var B=2*Math.sqrt(2*o*3.6*L.sc)/o+.25
if(L.t>B){BOGFX.crown=null
e.off(H)}else{H.on=true
H.dirty=true
e.touched=true
var I=L.t,O=I/B
for(s=0;s<H.cols;s++){var G=s/(H.cols-1)*2-1,k=G*1.95,C=3.6*L.sc*(.72+.28*Math.cos(k)),F=Math.sqrt(2*o*C),D=Math.pow(Math.sin((G*.5+.5)*PI),.6)
var V=L.x+Math.cos(k)*.7,z=Math.sin(k)*(a.trF+a.wr*.6)
for(n=0;n<H.rows;n++){var U=.2+.8*n/(H.rows-1),N=F*U,X=(1.6+3*U)*Math.max(.55,L.sc),W=L.v*.45+Math.cos(k)*X,K=Math.sin(k)*X*1.15
var Y=N*I-.5*o*I*I,q=D*Math.min(1,I*14)*Math.pow(1-O,.6)*(Y>.03?1:0)*(.8+.2*U)
e.set(H,s,n,V+W*I*(1-.1*I),BOGFX.mudY+Math.max(.02,Y),z+K*I*(1-.1*I),q,.04+.6*Math.pow(O,1.5)+.12*U,G*2.6,U*1.4)}}}}else e.off(H)
var j=r[3]
if(a.bw<.04){e.off(j)}else{j.on=true
j.dirty=true
e.touched=true
var Z=a.trF+a.wr*.95,Q=a.fx+a.rr*.55,J=(1+.9*a.bw)*a.k,$=(.22+.45*a.bw)*a.k
for(s=0;s<j.cols;s++){var ee=s/(j.cols-1)*2-1,te=ee*Z*1.18,ae=Math.abs(Math.abs(te)-a.trF)/(a.wr*.9),re=.5+.5*Math.exp(-ae*ae*.9),oe=1-Math.pow(Math.abs(ee),3)
for(n=0;n<j.rows;n++){var se=n/(j.rows-1),ne=Math.pow(Math.sin(PI*Math.pow(se,.7)),.9),ie=.06*Math.sin(i*9+s*1.3+n)
e.set(j,s,n,Q+se*J+Math.abs(ee)*.25*J,BOGFX.mudY+Math.max(.01,$*re*ne*oe*(1+ie)),te,Math.min(1,oe*1.4)*Math.min(1,(1-se)*3+.2)*Math.min(1,a.bw*2.2),.02+.35*se*se+.3*(1-oe),ee*1.4,(Q+se*J)*.35)}}}e.flush()}var BOG_MUD_VS=["varying vec3 vMudP; varying float vMudH;"].join("\n")
var BOG_MUD_FS=["uniform float uMudCoat; uniform float uMudLine; uniform float uMudBase; uniform float uMudK; uniform vec3 uMudCol; uniform float uMudPack;","uniform float uMudWheel; uniform float uMudLug; uniform float uMudR; uniform vec3 uMudAx;","varying vec3 vMudP; varying float vMudH;","float mudH3(vec3 p){ p=fract(p*0.3183099+vec3(0.71,0.113,0.419)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }","float mudN(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);"," return mix(mix(mix(mudH3(i),mudH3(i+vec3(1.0,0.0,0.0)),f.x),mix(mudH3(i+vec3(0.0,1.0,0.0)),mudH3(i+vec3(1.0,1.0,0.0)),f.x),f.y),","  mix(mix(mudH3(i+vec3(0.0,0.0,1.0)),mudH3(i+vec3(1.0,0.0,1.0)),f.x),mix(mudH3(i+vec3(0.0,1.0,1.0)),mudH3(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z); }"].join("\n")
var BOG_MUD_MASK=["float mudM=0.0, mudTk=0.0, mudV=0.5;","if(uMudCoat>0.002){ vec3 mP=vMudP; float n1=mudN(mP*2.3)*0.55+mudN(mP*5.7)*0.3+mudN(mP*13.0)*0.15; mudV=n1;"," if(uMudWheel>0.5){ float cov=clamp(uMudCoat*1.35,0.0,1.0); mudM=smoothstep(1.0-cov-0.06,1.0-cov+0.06,n1); mudTk=0.4;","  if(uMudLug>0.5){ float rn=length(mP*uMudAx)/max(0.01,uMudR), fill=mix(0.8,1.0,uMudPack); mudM=max(mudM, smoothstep(fill+0.012,fill-0.012,rn)*smoothstep(0.66,0.74,rn)*step(0.03,uMudPack)); mudTk=0.7; } }"," else { float h=(vMudH-uMudBase)/uMudK, drip=mudN(vec3(mP.x*7.0,mP.y*0.9,mP.z*7.0)), edge=uMudLine+(n1-0.5)*0.9+(drip-0.5)*0.7*uMudCoat;","  mudM=smoothstep(edge+0.035,edge-0.035,h); mudTk=clamp((edge-h)*1.5,0.0,1.0);","  float spk=mudN(mP*19.0+3.1)*0.7+mudN(mP*43.0)*0.3, th=0.8-0.2*uMudCoat;","  mudM=max(mudM, smoothstep(th,th+0.04,spk)*smoothstep(edge+0.5+1.9*uMudCoat,edge,h)); }"," mudM*=smoothstep(0.0,0.04,uMudCoat);"," vec3 mudC=uMudCol*(0.7+0.65*mudV)*mix(1.25,0.72,mudTk);"," diffuseColor.rgb=mix(diffuseColor.rgb,mudC,mudM); diffuseColor.a=mix(diffuseColor.a,1.0,mudM); }"].join("\n")
function bogMudOBC(e){var t=this.__bogU
for(var a in t)e.uniforms[a]=t[a]
e.vertexShader=BOG_MUD_VS+"\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vec4 mudW=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n mudW=instanceMatrix*mudW;\n#endif\n vMudP=mudW.xyz; vMudH=(modelMatrix*mudW).y;")
e.fragmentShader=BOG_MUD_FS+"\n"+e.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+BOG_MUD_MASK).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,mix(0.8,0.32,mudTk),mudM);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,0.0,mudM);").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.0-0.92*mudM;")}function bogMudClone(e,t,a){var r=e.clone(),o=e.onBeforeCompile,s=o&&o!==THREE.Material.prototype.onBeforeCompile
r.__bogOrig=e
r.__bogU=Object.assign({},t.mudU,{uMudWheel:{value:a?1:0},uMudLug:{value:a&&a.lug?1:0},uMudR:{value:a?a.r:1},uMudAx:{value:a?a.ax:new THREE.Vector3(1,0,1)}})
r.onBeforeCompile=function(e,t){if(s)o.call(this,e,t)
bogMudOBC.call(this,e)}
var n=e.customProgramCacheKey?e.customProgramCacheKey():""
r.customProgramCacheKey=function(){return"bogmud|"+n}
return r}function bogMudWheels(e){var t={};[e.wheelsR||[],e.wheelsF||[]].forEach(function(e){e.forEach(function(e){var a=[],r=null
e.traverse(function(e){if(!e.isMesh||!e.geometry)return
var t=e.geometry
if(!t.boundingBox)t.computeBoundingBox()
var o=t.boundingBox,s=_bfA.subVectors(o.max,o.min)
var n=s.x<=s.y&&s.x<=s.z?new THREE.Vector3(0,1,1):s.y<=s.z?new THREE.Vector3(1,0,1):new THREE.Vector3(1,1,0),i=Math.max(s.x*n.x,s.y*n.y,s.z*n.z)/2
var l={r:i,ax:n,lug:false}
a.push([e,l])
if(!r||i>r.r)r=l})
if(r)r.lug=true
a.forEach(function(e){t[e[0].uuid]=e[1]})})})
return t}function bogMudPatch(e){var t=e.userData
if(!t.mudU){t.mudU={uMudCoat:{value:0},uMudLine:{value:0},uMudBase:{value:0},uMudK:{value:t.k||1},uMudCol:{value:new THREE.Color(.12,.085,.05)},uMudPack:{value:0}}
t.mudClones={}
t.mudWheels=bogMudWheels(t)}var a=t.mudClones,r=t.mudWheels
e.traverse(function(e){if(!e.isMesh||e.isInstancedMesh&&e.count===0)return
var o=Array.isArray(e.material),s=o?e.material:[e.material],n=false
for(var i=0;i<s.length;i++){var l=s[i]
if(!l)continue
if(l.__bogOrig){var c=l.__bogOrig
l.color.copy(c.color)
if(c.emissive)l.emissive.copy(c.emissive)
l.emissiveIntensity=c.emissiveIntensity
l.opacity=c.opacity
l.visible=c.visible
continue}if(!l.isMeshStandardMaterial)continue
var f=r[e.uuid],u=(f?e.uuid+":":"")+l.uuid
if(!a[u])a[u]=bogMudClone(l,t,f)
s[i]=a[u]
n=true}if(n&&!o)e.material=s[0]})}function bogCoatUpdate(e,t,a){var r=a.userData,o=e.phase||"stage",s=+e.x||0,n=+e.len||70,i=+e.mudKg||0
var l=o==="pit"||o==="done"?clamp(s/Math.max(20,n),0,1):0
var c=Math.max(l*.46,1-Math.exp(-i/110))
if(o==="stage"||o==="runup")c=0
BOG.coat=Math.max(c<.001?0:BOG.coat,BOG.coat+(c-BOG.coat)*Math.min(1,t*2.2))
if(BOG.coat<.001&&!r.mudU)return
bogMudPatch(a)
var f=r.mudU,u=BOG.coat,d=e.pack!=null?clamp(+e.pack,0,1):clamp(u*1.1,0,1)
f.uMudCoat.value=u
f.uMudLine.value=u>.001?Math.max(.15+2.75*Math.pow(u,1.15),(+r.mudLine||0)/(r.k||1)+.08):0
f.uMudBase.value=a.position.y
f.uMudK.value=r.k||1
f.uMudPack.value+=(Math.max(d,u*.6)-f.uMudPack.value)*Math.min(1,t*3)
if(u<.001)f.uMudPack.value=0
if(e.cons>.5)f.uMudCol.value.setRGB(.075,.054,.038)
else f.uMudCol.value.setRGB(.08,.05,.03)}var BOG_MUDY=-.2,BOG_TYRE_IN={street:35,modified:44,super:54},BOG_EDGE=4.78,_bV2=new THREE.Vector2
function bogPitInit(e,t){var a={len:t,seed:e.seed>>>0,cons:clamp(+e.cons||.5,0,1),k:+e.pitK||1,depth:Array.isArray(e.depth)&&e.depth.length>1?e.depth:null,hz:Array.isArray(e.hz)?e.hz:[],dmin:0,dmax:0,rmax:.01},r
if(a.depth){a.dmin=1e9
a.dmax=-1e9
for(r=0;r<a.depth.length;r++){a.dmin=Math.min(a.dmin,a.depth[r])
a.dmax=Math.max(a.dmax,a.depth[r])}}a.hz.forEach(function(e){if(e.kind==="bump")a.rmax=Math.max(a.rmax,+e.h||0)})
BOG.pit=a
return a}function bogPitDn(e){var t=BOG.pit
if(!t||!t.depth||t.dmax-t.dmin<.001)return.5
var a=clamp(e,0,t.len)*2,r=Math.floor(a),o=t.depth[Math.min(t.depth.length-1,r)],s=t.depth[Math.min(t.depth.length-1,r+1)]
return(o+(s-o)*(a-r)-t.dmin)/(t.dmax-t.dmin)}function bogPitRamp(e){var t=BOG.pit?BOG.pit.len:70
return smoothstep(0,2.4,e)*(1-smoothstep(t-2.8,t,e))}function bogPitLevel(e){var t=BOG.pit
if(!t||e<=0||e>=t.len)return-.02
return-.02+(BOG_MUDY+.02-.05*(bogPitDn(e)-.5))*bogPitRamp(e)}function bogPitHz(e,t){var a=BOG.pit,r=0,o
if(!a)return 0
for(o=0;o<a.hz.length;o++){var s=a.hz[o],n=(+s.w||1)*.5,i=Math.abs(e-s.x)
if(s.kind!==t||i>=n)continue
if(t==="bump"){var l=Math.cos(i/n*PI/2)
r+=(+s.h||0)*l*l}else r+=(+s.h||0)*(1-smoothstep(n*.6,n,i))}return r}function bogPitGeo(e,t,a){var r=e.len,o=GFX==="ultra",s=[],n=[],i,l,c
if(a){s=[0,.8,1.6,2.4]
for(l=4;l<r-3;l+=2)s.push(l)
s.push(r-2.8,r-1.4,r)
e.hz.forEach(function(e){var t=+e.w||1;[-.5,0,.5].forEach(function(a){if(e.x+a*t>0&&e.x+a*t<r)s.push(e.x+a*t)})})
s.sort(function(e,t){return e-t})
s=s.filter(function(e,t){return t===0||e-s[t-1]>.05})
n=[-5,-4.9,-BOG_EDGE,0,BOG_EDGE,4.9,5]}else{var f=o?.2:.3,u=Math.ceil(r/f)+1
f=r/(u-1)
for(i=0;i<u;i++)s.push(i*f)
BOG.mudDx=f
var d=o?.09:.13,p=.8
n=[-5,-4.9]
c=-BOG_EDGE
while(c<BOG_EDGE-.05){n.push(c)
var h=Math.abs(Math.abs(c)-t)
c+=h<p?d:Math.abs(c)<t?.22:o?.45:.6}n.push(BOG_EDGE,4.9,5)}if(a)BOG.mudDx=0
var m=s.length,v=n.length,T=m*v,x=new Float32Array(T*3),E=new Float32Array(T*2),b=new Float32Array(T*2),_=[],g=e.seed%997
for(i=0;i<m;i++){l=s[i]
var R=bogPitLevel(l),w=bogPitRamp(l),S=bogPitDn(l)
for(var M=0;M<v;M++){c=n[M]
var y=i*v+M,A=Math.abs(c),P,L=0,H=0
var B=l+.18*Math.sin(c*.9+g)*w,I=1-.35*smoothstep(3.6,BOG_EDGE,A),O=bogPitHz(B,"bump")*I*w,G=bogPitHz(B,"rut")*I*w
var k=R+O-G+(a?0:w*(.016*(fbm(l/7+g,c/4+3,3,2,7)-.5)+.005*Math.sin(l*1.9+c*2.7+g)))
if(A>4.95){P=-.02
L=1}else if(A>4.85){P=lerp(-.02,k,.62)
L=1}else{P=k
L=A>4.7?.85:clamp(.3*S+(G>.02?.4+G*2:0)+(1-w)*.4,0,1)
H=e.rmax>0?clamp(O/e.rmax,0,1)*.9:0}x[y*3]=l
x[y*3+1]=P
x[y*3+2]=c
E[y*2]=l/r
E[y*2+1]=.5-c/BOG_W
b[y*2]=L
b[y*2+1]=H}}for(i=0;i<m-1;i++)for(M=0;M<v-1;M++){var C=i*v+M,F=C+v,D=C+1,V=F+1
_.push(C,D,F,F,D,V)}var z=new THREE.BufferGeometry
z.setAttribute("position",new THREE.BufferAttribute(x,3))
z.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(T*3),3))
z.setAttribute("uv",new THREE.BufferAttribute(E,2))
z.setAttribute("aMud",new THREE.BufferAttribute(b,2))
z.setIndex(_)
BOG.mudXs=s
BOG.mudZs=n
BOG.mudSx=m
BOG.mudSz=v
BOG.mudGeo=z
BOG.mudBase=Float32Array.from(x)
bogPitNormals(0,m-1)
z.computeBoundingSphere()
z.computeBoundingBox()
return z}function bogPitNormals(e,t){var a=BOG.mudGeo,r=a.attributes.position.array,o=a.attributes.normal.array,s=BOG.mudXs,n=BOG.mudZs,i=BOG.mudSx,l=BOG.mudSz
e=Math.max(0,e)
t=Math.min(i-1,t)
for(var c=e;c<=t;c++){var f=Math.max(0,c-1),u=Math.min(i-1,c+1),d=s[u]-s[f]||1
for(var p=0;p<l;p++){var h=Math.max(0,p-1),m=Math.min(l-1,p+1),v=c*l+p
var T=(r[(u*l+p)*3+1]-r[(f*l+p)*3+1])/d,x=(r[(c*l+m)*3+1]-r[(c*l+h)*3+1])/(n[m]-n[h]||1),E=1/Math.sqrt(T*T+1+x*x)
o[v*3]=-T*E
o[v*3+1]=E
o[v*3+2]=-x*E}}}function bogPitFlush(){if(BOG.rutC1<0||!BOG.mudGeo)return
var e=BOG.mudSz,t=Math.max(0,BOG.rutC0-1),a=Math.min(BOG.mudSx-1,BOG.rutC1+1),r=BOG.mudGeo.attributes
bogPitNormals(t,a);[["position",3],["normal",3],["aMud",2]].forEach(function(o){var s=r[o[0]]
s.updateRange.offset=t*e*o[1]
s.updateRange.count=(a-t+1)*e*o[1]
s.needsUpdate=true})
BOG.rutC0=1e9
BOG.rutC1=-1}function bogPitWater(e,t){if(BOG.water){BOG.scene.remove(BOG.water)
BOG.water.geometry.dispose()
BOG.water=null}if(t)return
var a=[],r=[],o=[],s=[],n=[],i=0
e.hz.forEach(function(t){if(t.kind!=="rut")return
var l=(+t.w||1)*.5*.86,c=bogPitLevel(t.x)-(+t.h||0)*.35,f=Math.max(.1,t.x-l),u=Math.min(e.len-.1,t.x+l),d=[-BOG_EDGE,-2.4,0,2.4,BOG_EDGE]
for(var p=0;p<2;p++)for(var h=0;h<d.length;h++){var m=p?u:f
a.push(m,c,d[h])
r.push(m/e.len,.5-d[h]/BOG_W)
o.push(1,0)
s.push(0,1,0)}for(h=0;h<d.length-1;h++){var v=i+h
n.push(v,v+1,v+d.length,v+d.length,v+1,v+d.length+1)}i+=d.length*2})
if(!i)return
var l=new THREE.BufferGeometry
l.setAttribute("position",new THREE.Float32BufferAttribute(a,3))
l.setAttribute("normal",new THREE.Float32BufferAttribute(s,3))
l.setAttribute("uv",new THREE.Float32BufferAttribute(r,2))
l.setAttribute("aMud",new THREE.Float32BufferAttribute(o,2))
l.setIndex(n)
BOG.water=new THREE.Mesh(l,BOG.mats.mud)
BOG.water.receiveShadow=true
BOG.scene.add(BOG.water)}function bogPitPaint(e,t){var a=e.getContext("2d"),r=e.width,o=e.height,s=t.len,n,i
for(n=0;n<s;n+=1){var l=bogPitDn(n+.5)
a.fillStyle="rgba(18,11,6,"+(.28*l).toFixed(3)+")"
a.fillRect(n/s*r,o*.03,r/s+1,o*.94)}t.hz.forEach(function(e){var t=+e.w||1,n=(e.x-t/2)/s*r,l=t/s*r
if(e.kind==="bump"){var c=a.createLinearGradient(n,0,n+l,0)
c.addColorStop(0,"rgba(150,120,85,0)")
c.addColorStop(.5,"rgba(150,120,85,0.38)")
c.addColorStop(1,"rgba(150,120,85,0)")
a.fillStyle=c
a.fillRect(n,o*.03,l,o*.94)
a.strokeStyle="rgba(60,44,30,0.35)"
a.lineWidth=1
for(i=0;i<14;i++){var f=o*(.06+.88*i/14)
a.beginPath()
a.moveTo(n+l*.3,f)
a.lineTo(n+l*.7,f+2)
a.stroke()}}else{a.fillStyle="rgba(16,10,5,0.55)"
a.fillRect(n+l*.12,o*.03,l*.76,o*.94)
a.fillStyle="rgba(90,70,50,0.18)"
a.fillRect(n+l*.08,o*.03,l*.05,o*.94)
a.fillRect(n+l*.87,o*.03,l*.05,o*.94)}})}function bogPitTexFlush(){var e=BOG.texC0,t=BOG.texC1
if(t<0||!BOG.mudTex||!BOG.mudCv)return
BOG.texC0=1e9
BOG.texC1=-1
var a=BOG.mudCv.width,r=BOG.mudCv.height,o=Math.max(0,Math.floor(e/16)*16),s=Math.min(a-o,Math.ceil((t+3-o)/16)*16)
if(s<=0)return
if(s>256||!renderer||!renderer.copyTextureToTexture){BOG.mudTex.needsUpdate=true
return}var n=(BOG.texStrip||(BOG.texStrip={}))[s+"x"+r]
if(!n){n=BOG.texStrip[s+"x"+r]={image:newCanvas(s,r)}}var i=n.image.getContext("2d")
i.clearRect(0,0,s,r)
i.drawImage(BOG.mudCv,o,0,s,r,0,0,s,r)
try{renderer.copyTextureToTexture(_bV2.set(o,0),n,BOG.mudTex)}catch(e){BOG.mudTex.needsUpdate=true}}function bogPitRut(e,t,a,r,o,s){if(!BOG.mudGeo||!BOG.mudDx)return
var n=BOG.rutLast[e],i=t,l=n!=null&&n<i&&i-n<6?n:i-.5
BOG.rutLast[e]=i
if(i<=0)return
var c=BOG.mudDx,f=BOG.mudSz,u=BOG.mudZs,d=BOG.mudGeo.attributes.position.array,p=BOG.mudGeo.attributes.aMud.array,h=BOG.mudBase
var m=Math.max(1,Math.ceil(l/c)),v=Math.min(BOG.mudSx-2,Math.floor(i/c)),T=r*.5,x=.45,E=false
for(var b=m;b<=v;b++){var _=bogPitRamp(b*c),g=o*_*(1-.6*(p[(b*f+(f>>1))*2+1]||0)),R=s*_
for(var w=3;w<f-3;w++){var S=u[w],M=Math.abs(S-a)
if(M>T+x)continue
var y=b*f+w,A=h[y*3+1],P=d[y*3+1]
if(M<T){var L=M<T-.08?1:.5+.5*Math.cos((M-T+.08)/.08*PI*.5),H=A-g*L
if(H<P){d[y*3+1]=H
E=true}p[y*2]=Math.max(p[y*2],.55+.45*L)}else{var B=Math.sin((M-T)/x*PI),I=A+R*B
if(P>=A-.004&&I>P){d[y*3+1]=I
E=true
p[y*2]=Math.max(p[y*2],.3*B)}}}}if(E||v>=m){BOG.rutC0=Math.min(BOG.rutC0,m)
BOG.rutC1=Math.max(BOG.rutC1,v)}}function bogPitHole(e,t,a,r,o){if(!BOG.mudGeo||!BOG.mudDx)return
var s=BOG.mudDx,n=BOG.mudSz,i=BOG.mudZs,l=BOG.mudGeo.attributes.position.array,c=BOG.mudGeo.attributes.aMud.array,f=BOG.mudBase
var u=Math.max(1,Math.floor((e-a-1.4)/s)),d=Math.min(BOG.mudSx-2,Math.ceil((e+a)/s))
for(var p=u;p<=d;p++){var h=p*s,m=(h-e)/a
for(var v=3;v<n-3;v++){var T=(i[v]-t)/(r*.5+.15),x=p*n+v,E=f[x*3+1],b=m*m+T*T
if(b<1){var _=E-o*(1-b)
if(_<l[x*3+1])l[x*3+1]=_
c[x*2]=1}else if(m<-1&&m>-1-1.3/a&&Math.abs(T)<1.3){var g=Math.sin((-m-1)/(1.3/a)*PI)*(1-Math.abs(T)/1.3)*o*.7,R=E+g
if(R>l[x*3+1]){l[x*3+1]=R
c[x*2]=Math.max(c[x*2],.7)}}}}BOG.rutC0=Math.min(BOG.rutC0,u)
BOG.rutC1=Math.max(BOG.rutC1,d)}var BOG_GLSL_NOISE=["float bgH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }","float bgN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(bgH(i),bgH(i+vec2(1.0,0.0)),f.x), mix(bgH(i+vec2(0.0,1.0)),bgH(i+vec2(1.0,1.0)),f.x), f.y); }","float bgVor(vec2 p){ vec2 i=floor(p), f=fract(p); float d1=8.0, d2=8.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=vec2(bgH(i+g),bgH(i+g+17.3)); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; } return sqrt(d2)-sqrt(d1); }","vec3 bgBump(vec3 sp, vec3 n, float h){ vec3 sx=dFdx(sp), sy=dFdy(sp), r1=cross(sy,n), r2=cross(n,sx); float det=dot(sx,r1); vec2 dh=vec2(dFdx(h),dFdy(h)); vec3 gr=sign(det)*(dh.x*r1+dh.y*r2); return normalize(abs(det)*n-gr); }"].join("\n")
function bogMudMatDetail(e){if(e.userData.bogDetail)return
e.userData.bogDetail=true
var t=BOG.mudU||(BOG.mudU={uTy:{value:[new THREE.Vector4(-99,0,0,1),new THREE.Vector4(-99,0,0,1),new THREE.Vector4(-99,0,0,1),new THREE.Vector4(-99,0,0,1)]},uTyR:{value:.5},uBelly:{value:new THREE.Vector4(-99,1,0,1)},uCons:{value:.5},uTime:{value:0}})
var a=e.onBeforeCompile,r=e.customProgramCacheKey
e.onBeforeCompile=function(e,r){if(a)a.call(this,e,r)
for(var o in t)e.uniforms[o]=t[o]
e.vertexShader="uniform vec4 uTy[4]; uniform float uTyR; uniform vec4 uBelly;\nattribute vec2 aMud; varying vec2 vBogM; varying vec3 vBogP; varying float vBogB;\n"+e.vertexShader.replace("#include <beginnormal_vertex>",["#include <beginnormal_vertex>","float bogY=0.0; vec2 bogG=vec2(0.0); vBogB=0.0;","#ifndef BOG_LITE","for(int i=0;i<4;i++){ vec4 T=uTy[i]; vec2 d=vec2(position.x-T.x, position.z-T.y); vec2 s=vec2(uTyR*(d.x>0.0?1.3:0.85), T.w); vec2 q=d/s; float g=T.z*exp(-dot(q,q)); bogY+=g; bogG+=-2.0*g*q/s; }","{ vec2 d=vec2(position.x-uBelly.x, position.z); vec2 s=uBelly.yw; vec2 q=d/s; float q2=dot(q,q); float g=uBelly.z*exp(-q2*q2); vBogB=g; bogY+=g; bogG+=-4.0*q2*g*q/s; }","float bogWk=1.0-smoothstep(4.5,4.78,abs(position.z)); bogY*=bogWk; bogG*=bogWk;","objectNormal=normalize(objectNormal+vec3(-bogG.x,0.0,-bogG.y));","#endif"].join("\n")).replace("#include <begin_vertex>","#include <begin_vertex>\ntransformed.y+=bogY; vBogM=aMud; vBogP=transformed;")
e.fragmentShader="uniform float uCons; uniform float uTime; varying vec2 vBogM; varying vec3 vBogP; varying float vBogB;\n"+BOG_GLSL_NOISE+"\n"+e.fragmentShader.replace("#include <map_fragment>",["#include <map_fragment>","float bWet=clamp(vBogM.x,0.0,1.0), bDry=clamp(vBogM.y,0.0,1.0); vec2 bP=vBogP.xz; float bFade=1.0-smoothstep(10.0,50.0,length(vBogP-cameraPosition));","float wSoup=1.0-smoothstep(0.16,0.3,uCons), wClay=smoothstep(0.6,0.74,uCons), wSlop=max(0.0,1.0-wSoup-wClay), thick=smoothstep(0.3,0.62,uCons);","float bCrown=clamp(vBogB*6.0,0.0,1.0), dryK=max(bDry,bCrown);","float film=clamp(wSoup*(0.72+0.28*bWet)+bWet*bWet*0.55*(1.0-0.6*wClay),0.0,1.0)*(1.0-dryK);","float bH=0.0; vec3 bT=vec3(1.0);","float rip=sin(dot(bP,vec2(0.8,0.6))*9.0-uTime*2.3)*0.5+sin(dot(bP,vec2(-0.45,0.89))*14.0-uTime*3.1)*0.3+(bgN(bP*2.5+vec2(uTime*0.35,0.0))-0.5)*0.9;","bH+=film*rip*0.006*bFade;","float sm=bgN(vec2(bP.x*0.7,bP.y*2.6)); float rg=1.0-abs(sin(bP.y*6.0+sm*7.0+bP.x*0.9)); rg*=rg; float lump=bgN(bP*2.2+3.1);","float slopK=wSlop*(1.0-film*0.8);","bH+=slopK*(rg*(0.008+0.014*thick)+lump*0.014*thick)*bFade;","bT*=mix(vec3(1.0), vec3(0.9+0.22*rg*(0.4+thick)+0.12*thick), slopK);","float crust=wClay*(1.0-bWet)*(1.0-film);","#ifdef BOG_LITE","float crack=1.0-smoothstep(0.0,0.04,abs(bgN(bP*3.0)-0.5));","#else","float crack=(1.0-smoothstep(0.015,0.05,bgVor(bP*3.6+bgN(bP*0.9)*0.8)))*smoothstep(0.25,0.55,bgN(bP*0.6+5.0));","#endif","bH+=crust*(-crack*0.008+bgN(bP*9.0)*0.004)*bFade;","bT*=mix(vec3(1.0), mix(vec3(1.42,1.38,1.3)*(0.92+0.16*bgN(bP*1.3)), vec3(0.62,0.58,0.55), crack*(0.3+0.7*bFade)), crust);","bT*=mix(vec3(1.0), vec3(1.28,1.22,1.12), dryK*0.75); bH+=dryK*bgN(bP*5.0)*0.016*bFade;","bH+=bWet*(1.0-film)*(1.0-wSoup)*sin(bP.x*19.0)*0.004*bFade;","bT*=mix(vec3(1.0), vec3(0.5,0.5,0.55), film);","diffuseColor.rgb*=bT;","float bRT=mix(mix(0.34,0.2,thick),0.92,crust); bRT=mix(bRT,0.07,film); bRT=mix(bRT,0.82,dryK);","#ifdef BOG_LITE","bRT=max(bRT,0.24);   /* no ripples to break it up: keep the sun off a flat mirror */","#endif"].join("\n")).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,bRT,0.88);").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n#ifndef BOG_LITE\nnormal=bgBump(-vViewPosition, normal, bH);\n#endif")}
e.customProgramCacheKey=function(){return(r?r.call(this):"")+"|bogmud"}
e.extensions=Object.assign(e.extensions||{},{derivatives:true})
e.needsUpdate=true}function bogPitBerms(e,t){var a=e+"|"+(t?"l":GFX)
if(BOG.bermKey===a&&BOG.bermMesh)return
BOG.bermKey=a
if(BOG.bermMesh){BOG.scene.remove(BOG.bermMesh)
BOG.bermMesh.geometry.dispose()}var r=[],o=[],s=[],n=[],i=0,l=sc(7164984),c=sc(5585701),f=sc(2759954),u=7
function d(e,t,a){var d=t.length
e.forEach(function(e,n){var i=e.t,p=e.h
t.forEach(function(e,t){var h=e[0],m=e[1]*p*(.86+.28*fbm(i/9+u,t/d+a.k,2,2,11)),v=a(i,h+(t>0&&t<d-1?.25*(hashi(n,t,a.k*7)-.5):0),Math.max(-.02,m+(t>0&&t<d-1?.12*(hashi(n,t,3+a.k)-.5):0)))
r.push(v[0],v[1],v[2])
var T=c.clone().lerp(l,clamp(e[1]-.3,0,1)*.8).lerp(f,e[2])
T.multiplyScalar(.85+.3*hashi(n,t,5+a.k))
o.push(T.r,T.g,T.b)
s.push(e[3])})})
for(var p=0;p<e.length-1;p++)for(var h=0;h<d-1;h++){var m=i+p*d+h,v=m+d
if(a.flip)n.push(m,m+1,v,v,m+1,v+1)
else n.push(m,v,m+1,v,v+1,m+1)}i+=e.length*d}var p=t?4:1.2,h=[],m
for(m=-6;m<=e+13.01;m+=p){h.push({t:m,h:Math.min(1,(m+6)/4,(e+13.5-m)/2.5)})}var v=t?[[0,0,1,.6],[1.3,.92,.4,.8],[2.4,1,0,.4],[4.6,0,0,0]]:[[0,0,1,.6],[.35,.32,.9,.9],[.9,.78,.6,1],[1.6,1,.2,.7],[2.3,.94,0,.3],[3.3,.5,0,.1],[4.6,0,0,0]]
var T=t?[[0,0,1,.6],[.8,.95,.5,.8],[1.6,.8,.1,.3],[2.8,0,0,0]]:[[0,0,1,.6],[.3,.5,.85,1],[.75,.95,.5,.9],[1.3,1,.1,.5],[2,.55,0,.2],[2.8,0,0,0]]
var x=function(e,t,a){return[e,a*2.6-.03,BOG_W/2+.05+t]}
x.k=1
x.flip=true
d(h,v,x)
var E=function(e,t,a){return[e,a*1.05-.03,-(BOG_W/2+.05+t)]}
E.k=2
E.flip=false
d(h,T,E)
var b=[]
for(var _=-11;_<=11.01;_+=t?5.5:1.4)b.push({t:_,h:1-.35*smoothstep(7,11,Math.abs(_))})
var g=function(t,a,r){return[e+12.6+a,r*3-.03,t]}
g.k=3
g.flip=false
d(b,v,g)
var R=new THREE.BufferGeometry
R.setAttribute("position",new THREE.Float32BufferAttribute(r,3))
R.setAttribute("color",new THREE.Float32BufferAttribute(o,3))
R.setAttribute("aSpl",new THREE.Float32BufferAttribute(s,1))
R.setIndex(n)
R.computeVertexNormals()
var w=BOG.mats.berm
if(!w){w=BOG.mats.berm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})
w.onBeforeCompile=function(e){e.vertexShader="attribute float aSpl; varying float vSpl; varying vec3 vBP;\n"+e.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvSpl=aSpl; vBP=transformed;")
e.fragmentShader="varying float vSpl; varying vec3 vBP;\n"+BOG_GLSL_NOISE+"\n"+e.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nvec2 bq=vBP.xz+vec2(vBP.y*0.7,vBP.y*1.3); float bS=smoothstep(0.6,0.66,bgN(bq*2.4)*0.55+bgN(bq*8.0)*0.45)*vSpl; float bL=bgN(bq*3.0)*0.5+bgN(bq*11.0)*0.5;\ndiffuseColor.rgb=mix(diffuseColor.rgb*(0.85+0.3*bL), vec3(0.05,0.034,0.021), bS*0.88);").replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.32,bS);").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n#ifndef BOG_LITE\nnormal=bgBump(-vViewPosition, normal, bL*0.06+bS*0.012);\n#endif")}
w.customProgramCacheKey=function(){return"bogberm"}
w.extensions={derivatives:true}}w.defines=t?{BOG_LITE:""}:{}
w.needsUpdate=true
var S=new THREE.Mesh(R,w)
S.castShadow=!t
S.receiveShadow=true
BOG.scene.add(S)
BOG.bermMesh=S
if(BOG.marks)BOG.marks.forEach(function(e){e.position.z=BOG_W/2+2.2
e.position.y=2.3})}function bogFrameY(e){return(e.frameY!=null?e.frameY:e.rr*1.3)*(e.k||1)}var BOAT_LOOK={outboard:{len:6,beam:2.3,prop:[-.95,-.16],blades:4,rows:[[0,.06,.86,.2,1.02,.62,.05],[1.5,.03,.91,.21,1.12,.65,.06],[3.2,.02,.9,.27,1.13,.69,.09],[4.5,.09,.7,.41,.95,.74,.11],[5.4,.28,.4,.57,.6,.79,.09],[5.85,.55,.14,.71,.25,.82,.04],[6,.82,.01,.83,.02,.84,0]],hole:{x0:1,x1:3.45,w:.8,floor:.3},seat:[1.62,1.2,.4]},jet:{len:6.6,beam:2.4,prop:[-.35,.3],blades:0,rows:[[0,.1,.98,.16,1.12,.8,.03],[2,.05,1,.18,1.2,.82,.04],[4,.07,.92,.31,1.15,.86,.08],[5.4,.28,.6,.53,.84,.9,.08],[6.25,.62,.22,.77,.38,.92,.04],[6.6,.89,.02,.9,.03,.91,0]],hole:{x0:.3,x1:4.05,w:.92,floor:.3},seat:[2.3,1.36,.44],eng:[1.12,.6]},pro:{len:6.8,beam:2.4,prop:[-.62,-.08],blades:3,rows:[[0,.05,1.04,.14,1.16,.64,.03],[2.2,.03,1.06,.15,1.2,.66,.05],[4.2,.06,.92,.27,1.1,.7,.12],[5.6,.24,.56,.46,.74,.74,.12],[6.45,.52,.2,.63,.32,.77,.06],[6.8,.74,.02,.75,.03,.77,0]],hole:{x0:.35,x1:2.75,w:.72,floor:.3},seat:[3.62,1.08,0],eng:[1.45,.52]},tfh:{len:8.4,beam:3.8,prop:[-.75,-.02],blades:3,rows:[[0,.1,.62,.14,.74,.56,.03],[2.2,.1,.66,.14,.78,.58,.05],[4.4,.12,.62,.2,.74,.64,.1],[6,.2,.44,.32,.54,.64,.12],[7.2,.34,.2,.44,.27,.6,.07],[7.7,.52,.02,.54,.03,.56,0]],hole:{x0:.9,x1:3.55,w:.46,floor:.3},seat:[5.05,1.1,0],eng:[2.3,.55],spon:[[3.5,.3,.22,.36,.3,.6,.02],[4.6,.06,.34,.12,.4,.64,.03],[6.6,.02,.34,.1,.4,.66,.05],[7.7,.12,.24,.26,.3,.62,.05],[8.4,.5,.02,.52,.03,.55,0]]}}
function boatRow(e,t){var a=0,r=e.length,o=[],s
while(a<r-2&&t>e[a+1][0])a++
var n=e[a],i=e[a+1],l=e[a-1]||n,c=e[a+2]||i,f=i[0]-n[0],u=clamp((t-n[0])/f,0,1),d=u*u,p=d*u
for(s=1;s<7;s++){var h=(i[s]-l[s])/(i[0]-l[0]||1)*f,m=(c[s]-n[s])/(c[0]-n[0]||1)*f
o.push((2*p-3*d+1)*n[s]+(p-2*d+u)*h+(3*d-2*p)*i[s]+(p-d)*m)}return o}function boatSkin(e,t,a){var r=[],o=[],s=[],n=t+1,i,l
for(i=0;i<e.length;i++)for(l=0;l<n;l++){var c=a(e[i],l/t)
r.push(e[i],c[0],c[1])
o.push(e[i],l/t)}for(i=0;i<e.length-1;i++)for(l=0;l<t;l++){var f=i*n+l,u=f+n
s.push(f,u,u+1,f,u+1,f+1)}var d=new THREE.BufferGeometry
d.setAttribute("position",new THREE.Float32BufferAttribute(r,3))
d.setAttribute("uv",new THREE.Float32BufferAttribute(o,2))
d.setIndex(s)
d.computeVertexNormals()
return d}function boatHull(e,t,a,r,o){var s=t[0][0],n=t[t.length-1][0],i=n-s,l=SC.lite,c=l?14:34,f=[],u,d=function(e,t,a){return new THREE.Vector3(e,t,a)},p=(new THREE.Matrix4).makeScale(1,1,-1),h=r||new THREE.Matrix4
for(u=0;u<=c;u++)f.push(s+i*(1-Math.pow(1-u/c,1.25)))
if(a)for(u=0;u<=(l?3:7);u++){var m=.5*(a.x1-a.x0)*(1-Math.cos(.5*PI*u/(l?3:7)))*.35
f.push(a.x0+m,a.x1-m)}f.sort(function(e,t){return e-t})
f=f.filter(function(e,t){return!t||e-f[t-1]>1e-4})
function v(e){if(!a||e<=a.x0||e>=a.x1)return 0
var r=Math.abs(2*(e-a.x0)/(a.x1-a.x0)-1)
return Math.min(a.w,boatRow(t,e)[3]-.14)*Math.pow(1-Math.pow(r,6),1/3)}function T(e,t){var a=t/Math.max(e[3],.001)
return e[4]+e[5]*(1-a*a)}function x(t,a,r){var o=boatSkin(f,a,r)
e.add(t,o,h)
e[t].push({g:o,m:h.clone().multiply(p),mir:true})}x("under",3,function(e,a){var r=boatRow(t,e)
return[lerp(r[0],r[2],Math.pow(a,1.15)),r[1]*a]})
function E(e,a){return function(r,o){var n=boatRow(t,r),l=(r-s)/i,c=.34+.34*l*l,f=Math.min(1,n[3]*4)
o=lerp(e(c),a(c),o)
return[lerp(n[2],n[4],o),lerp(n[1]+.025*f,n[3],o)+.05*f*Math.sin(PI*o)]}}function b(){return 0}function _(){return 1}function g(e){return e}function R(e){return e+.05}if(o)x("paint",5,E(b,_))
else{x("acc",3,E(b,g))
x("line",1,E(g,R))
x("paint",4,E(R,_))}function w(e,a){return function(r,o){var n=boatRow(t,r),l=v(r),c=(r-s)/i,f=.24+.2*c,u=lerp(n[3],l,lerp(e<0?f:e,a<0?f:a,o))
return[T(n,u),u]}}if(o)x("paint",4,w(0,1))
else{x("paint",2,w(0,-1))
x("acc",4,w(-1,1))}if(a){x("tub",1,function(e,r){var o=boatRow(t,e),s=v(e),n=T(o,s)
return s?[lerp(n,a.floor,r),s-.03*r]:[n,0]})
x("carpet",1,function(e,r){var o=boatRow(t,e),s=v(e)
return s?[a.floor,(s-.03)*(1-r)]:[T(o,0),0]})
var S=[],M=l?7:16
for(u=0;u<=M;u++){var y=lerp(a.x0+.004,a.x1-.004,.5-.5*Math.cos(PI*u/M))
S.push(d(y,T(boatRow(t,y),v(y))+.012,v(y)))}for(u=M-1;u>0;u--)S.push(d(S[u].x,S[u].y,-S[u].z))
e.add("pad",TUBE(S,.032,l?24:72,l?4:7,true),h)}var A=boatRow(t,s),P=[[A[0],0],[A[2],A[1]]],L=[],H=[]
for(u=0;u<=4;u++)P.push([lerp(A[2],A[4],u/4),lerp(A[1]+.025,A[3],u/4)+.05*Math.sin(PI*u/4)])
P.push([A[4]+A[5],0])
for(u=0;u<P.length-1;u++)L.push(s,A[4],0,s,P[u][0],P[u][1],s,P[u+1][0],P[u+1][1],s,A[4],0,s,P[u+1][0],-P[u+1][1],s,P[u][0],-P[u][1])
var B=new THREE.BufferGeometry
B.setAttribute("position",new THREE.Float32BufferAttribute(L,3))
B.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(L.length/3*2),2))
B.computeVertexNormals()
e.add("paint",B,h)
var I=l?8:18
for(u=0;u<=I;u++){var O=s+i*Math.sqrt(u/I)*.999,G=boatRow(t,O)
H.push(d(O,G[4],G[3]+.004))}for(u=I-1;u>=0;u--)H.push(d(H[u].x,H[u].y,-H[u].z))
e.add("rail",TUBE(H,.016,l?26:80,l?3:6),h)}function boatPad(e,t,a,r,o){var s=new THREE.SphereGeometry(1,SC.lite?8:o||18,SC.lite?6:(o||18)*.7|0),n=s.attributes.position,i
r=r||4
for(i=0;i<n.count;i++){var l=n.getX(i),c=n.getY(i),f=n.getZ(i),u=Math.pow(Math.pow(Math.abs(l),r)+Math.pow(Math.abs(c),r)+Math.pow(Math.abs(f),r),-1/r)
n.setXYZ(i,l*u*e/2,c*u*t/2,f*u*a/2)}s.computeVertexNormals()
return s}function boatSeat(e,t,a,r,o){e.add("pad2",boatPad(.46,.16,o,4),sc_M(t+.12,a+.1,r))
e.add("pad2",boatPad(.15,.56,o,4),sc_M(t-.14,a+.36,r,0,0,.16))
if(!SC.lite)e.add("pad",boatPad(.1,.4,o*.55,4),sc_M(t-.095,a+.36,r,0,0,.16))}function boatDriver(e,t,a){var r=t[0],o=t[1],s=t[2],n=function(e,t,a){return new THREE.Vector3(e,t,a)}
if(sc_gearReady())sc_gearAdd(e,sc_M(r,o,s),"helm","helm","visor","visor","hans","visor","chest","suit")
else{e.add("helm",new THREE.SphereGeometry(.15,14,10),sc_M(r,o,s))
e.add("visor",new THREE.SphereGeometry(.153,10,6,-.9,1.8,1.2,.6),sc_M(r,o,s,0,PI,0))
e.add("suit",boatPad(.24,.44,.44,3),sc_M(r-.04,o-.36,s))}var i=r+.52,l=o-.36
e.add("pad",new THREE.TorusGeometry(.15,.016,SC.lite?4:6,SC.lite?10:22),sc_M(i,l,s,0,0,-.45).multiply(sc_M(0,0,0,0,PI/2,0)))
e.add("alu",sc_cyl(.02,8),sc_rodM(n(i,l,s),n(i+.3,l-.12,s)))
if(a)return;[-1,1].forEach(function(t){var a=n(r+.02,o-.24,s+t*.2),c=n(r+.24,o-.44,s+t*.24),f=n(i-.02,l+.04,s+t*.14)
e.add("suit",sc_cyl(.05,8),sc_rodM(a,c))
e.add("suit",sc_cyl(.042,8),sc_rodM(c,f))
e.add("pad",boatPad(.1,.08,.08,3,8),sc_M(f.x,f.y,f.z))
e.add("suit",sc_cyl(.07,8),sc_rodM(n(r+.05,o-.66,s+t*.1),n(r+.55,o-.62,s+t*.12)))})}function boatV8(e,t,a,r,o){e.add("engine",sc_rbox(.84,.42,.42,.03),sc_M(t,a,0))
e.add("engine",sc_rbox(.66,.16,.3,.04),sc_M(t,a-.27,0));[-1,1].forEach(function(r){e.add("alu",sc_rbox(.8,.11,.2,.035),sc_M(t,a+.29,r*.225,r*.6,0,0))
e.add("engine",sc_rbox(.82,.2,.17,.02),sc_M(t,a+.17,r*.205,r*.6,0,0))
e.add("tube",sc_cyl(.03,8),sc_rodM(new THREE.Vector3(t-.7,a-.16,r*.3),new THREE.Vector3(t+.75,a-.16,r*.3)))})
e.add("alu",sc_cyl(.13,SC.lite?8:20),sc_M(t+.47,a-.08,0,0,0,PI/2,1,.09,1))
e.add("alu",sc_cyl(.07,SC.lite?8:16),sc_M(t+.48,a+.5,0,0,0,PI/2,1,.1,1))
e.add("pad",sc_rbox(.07,.62,.17,.02),sc_M(t+.49,a+.21,0))
sc_bigBlower(e,t,a+.33,.84,o)
sc_zoomies(e,t+.3,.095,a+.18,.31,r,[],[],[],.45)}function boatOutboard(e){e.add("engine",boatPad(.78,.66,.54,3.6,24),sc_M(-.5,1.22,0,0,0,-.05))
e.add("acc",boatPad(.8,.17,.556,5,24),sc_M(-.5,1.13,0,0,0,-.05))
e.add("engine",boatPad(.62,.2,.44,4),sc_M(-.5,.86,0))
e.add("paint",boatPad(.46,.05,.3,4),sc_M(-.5,1.545,0,0,0,-.05))
e.add("satin",sc_prof([[-.72,.86],[-.3,.86],[-.42,.2],[-.46,-.12],[-.8,-.12],[-.76,.3]],.17,.05))
e.add("satin",sc_prof([[-1.02,.16],[-.34,.16],[-.38,.13],[-1,.13]],.34,.01))
e.add("satin",new THREE.SphereGeometry(.095,SC.lite?8:16,SC.lite?6:10),sc_M(-.6,-.16,0,0,0,0,3.7,1,1))
e.add("satin",sc_prof([[-.72,-.18],[-.42,-.18],[-.56,-.46],[-.72,-.44]],.035,.01))
e.add("alu",sc_rbox(.22,.5,.4,.03),sc_M(-.1,.52,0))
e.add("alu",sc_cyl(.035,10),sc_rodM(new THREE.Vector3(-.2,.72,-.24),new THREE.Vector3(-.2,.72,.24)))}function boatCapsule(e,t,a,r,o,s){var n=new THREE.SphereGeometry(1,SC.lite?12:28,SC.lite?6:14,0,TAU,0,PI/2)
n.applyMatrix4((new THREE.Matrix4).makeScale(r/2,s,o/2))
e.add("cglass",n,sc_M(t,a,0))
e.add("rail",TUBE([[1,0],[.7,.71],[0,1],[-.7,.71],[-1,0],[-.7,-.71],[0,-1],[.7,-.71]].map(function(e){return new THREE.Vector3(t+e[0]*r/2,a+.005,e[1]*o/2)}),.016,SC.lite?16:40,SC.lite?3:6,true))
e.add("paint",boatPad(r*1.15,s*1.42,o*.72,2.2,26),sc_M(t-r*.56,a-s*.02,0))
e.add("tub",boatPad(r*.9,.04,o*.9,2.4),sc_M(t,a+.01,0))}function boatProp(e,t){var a=sc_bin(),r
a.add("p",sc_cyl(t*.3,12),sc_M(0,0,0,0,0,PI/2,1,.16,1))
for(r=0;r<e;r++)a.add("p",boatPad(.03,t*.95,t*.62,2.4,10),(new THREE.Matrix4).makeRotationX(r/e*TAU).multiply(sc_M(0,t*.62,0,0,.6,0)))
return sc_merge(a.p)}function boatMat(e,t){var a=t.lum>.45||t.lum<.02?12002845:15855074,r=GFX!=="lite",o=(e==="paint"||e==="helm"?"p"+t.color:e==="acc"?"a"+a:e)+(r?"h":"l"),s=BOAT.mats.boat||(BOAT.mats.boat={}),n=s[o]
if(n)return n
function i(e,t,a,r){return new THREE.MeshStandardMaterial(Object.assign({color:sc(e),roughness:t,metalness:a},r||{}))}var l=e==="paint"||e==="helm"?sc_paint(t.color):e==="acc"?sc_paint(a):null
if(e==="under")n=i(14605264,.35,0)
else if(e==="line")n=i(1382170,.35,.1)
else if(e==="tub")n=i(2763824,.7,.05,{side:THREE.DoubleSide})
else if(e==="carpet")n=i(1842464,.95,0)
else if(e==="pad")n=i(1513498,.55,0)
else if(e==="pad2")n=i(14208954,.5,0)
else if(e==="suit")n=i(2303533,.8,0)
else if(e==="rail")n=i(13225426,.22,.9)
else if(e==="cglass"||e==="cglassD")n=i(923680,.04,.4,{transparent:true,opacity:.42,depthWrite:false,side:e==="cglassD"?THREE.DoubleSide:THREE.FrontSide})
else{l=l||sc_mats()[e]||sc_mats().black
n=l.clone()
n.onBeforeCompile=l.onBeforeCompile
n.customProgramCacheKey=l.customProgramCacheKey
n.envMap=null}return s[o]=n}var BOAT_LITE={gloss:{r:.24,m:.12},metal:{r:.3,m:.8},matt:{r:.7,m:.05}},BOAT_GRP={paint:"gloss",acc:"gloss",under:"gloss",line:"gloss",helm:"gloss",visor:"gloss",rail:"metal",alu:"metal",tube:"metal",engine:"metal",satin:"metal",chrome:"metal"}
function boatLite(e,t,a){var r={},o,s
for(o in e){if(o==="add"||!e[o].length)continue
if(/^cglass/.test(o)){a(sc_merge(e[o]),boatMat(o,t),true)
continue}var n=r[BOAT_GRP[o]||"matt"]||(r[BOAT_GRP[o]||"matt"]={it:[],c:[]})
e[o].forEach(function(e){n.it.push({g:e.g,m:e.m,mir:e.mir,z:n.c.length})})
n.c.push(/^carbon/.test(o)?sc(1776671):boatMat(o,t).color)}for(s in r){var i=sc_merge(r[s].it),l=i.attributes.zone,c=new Float32Array(l.count*3),f
for(f=0;f<l.count;f++)r[s].c[Math.round(l.getX(f))].toArray(c,f*3)
i.deleteAttribute("zone")
i.setAttribute("color",new THREE.BufferAttribute(c,3))
o="lite_"+s
a(i,BOAT.mats[o]||(BOAT.mats[o]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:BOAT_LITE[s].r,metalness:BOAT_LITE[s].m,side:s==="matt"?THREE.DoubleSide:THREE.FrontSide})),false)}}function boatModel(e,t,a){var r=BOAT_LOOK[e],o=new THREE.Group,s=new THREE.Group,n=sc_bin(),i=a||GFX==="lite",l=sc(t),c=function(e,t,a){return new THREE.Vector3(e,t,a)},f
o.add(s)
SC.lite=i
boatHull(n,r.rows,r.hole)
if(e==="outboard"){boatOutboard(n);[-1,1].forEach(function(e){boatSeat(n,1.62,.3,e*.4,.56)})
boatDriver(n,r.seat)
n.add("tub",boatPad(.42,.34,1.5,5),sc_M(3.18,.62,0));[-1,1].forEach(function(e){n.add("alu",sc_cyl(.05,12),sc_M(2.985,.68,.4+e*.16,0,0,PI/2,1,.02,1))})
var u=boatSkin([0,.5,1],i?6:16,function(e,t){return[e,t]}),d=u.attributes.position,p
for(p=0;p<d.count;p++){var h=d.getX(p),m=(d.getZ(p)-.5)*2.5
d.setXYZ(p,2.92+.78*Math.cos(m)-.26*h,.76+.3*h*(.55+.45*Math.cos(m)),.86*Math.sin(m)*(1-.06*h))}u.computeVertexNormals()
n.add("cglassD",u)
var v=[]
for(p=0;p<=(i?6:16);p++){var T=i?7:17,x=2*T+p
v.push(c(d.getX(x),d.getY(x),d.getZ(x)))}n.add("rail",TUBE(v,.009,i?10:30,i?3:5))}else if(e==="jet"){boatV8(n,r.eng[0],r.eng[1],.34,"paint");[-1,1].forEach(function(e){boatSeat(n,2.3,.3,e*.44,.74)})
boatDriver(n,r.seat)
n.add("pad2",boatPad(.4,.36,1.7,5),sc_M(3.72,.78,0));[-.2,0,.2].forEach(function(e){n.add("alu",sc_cyl(.055,12),sc_M(3.515,.84,.44+e,0,0,PI/2,1,.02,1))})
n.add("alu",sc_cyl(.19,i?8:20),sc_M(-.02,.34,0,0,0,PI/2,1,.12,1))
n.add("alu",new THREE.CylinderGeometry(.1,.17,.4,i?8:20,1,true),sc_M(-.24,.34,0,0,0,PI/2))
n.add("pad",sc_cyl(.095,i?8:16),sc_M(-.42,.34,0,0,0,PI/2,1,.02,1))
n.add("tube",TUBE([c(.42,.95,-.62),c(.4,1.34,-.6),c(.4,1.38,0),c(.4,1.34,.6),c(.42,.95,.62)],.022,i?8:24,i?4:8))}else{var E=e==="tfh",b=r.eng
boatV8(n,b[0],b[1],E?.42:.38,"paint")
boatDriver(n,r.seat,true)
if(E){boatCapsule(n,5.2,.72,1.7,.72,.52)
n.add("paint",boatPad(2.9,.3,.98,2.6),sc_M(5,.7,0));[-1,1].forEach(function(e){boatHull(n,r.spon,null,sc_M(0,0,e*1.42),false)
n.add("paint",sc_prof([[-1.62,-.04],[1.7,-.05],[1.74,-.02],[1.3,.05],[-.4,.07],[-1.62,.01]],.98,.012),sc_M(5.1,.57,e*.93))
n.add("carbonS",sc_foil(.42,.12,.92),sc_M(3.25,.6,e*.93,0,0,-.12))
n.add("tube",sc_cyl(.022,10),sc_rodM(c(.75,.58,e*.46),c(.3,1.62,e*.62)))
n.add("tube",sc_cyl(.016,8),sc_rodM(c(.12,.58,e*.5),c(.16,1.58,e*.62)))
n.add("paint",sc_plate([[.5,-.2],[.46,.16],[.1,.36],[-.56,.42],[-.58,-.06],[-.4,-.2]],.08,.018),sc_M(.18,1.68,e*1.16))})
n.add("carbonS",sc_foil(.62,.11,2.3),sc_M(.26,1.66,0,0,0,-.16))
n.add("carbonS",sc_foil(.3,.11,2.3),sc_M(-.18,1.84,0,0,0,-.5))}else boatCapsule(n,3.8,.76,1.75,.84,.5)
var _=r.prop[0],g=r.prop[1]
n.add("satin",sc_prof([[0,.3],[.02,.02],[_+.14,g+.07],[_+.14,g-.04],[_+.3,g-.05],[.02,-.02]],.05,.01))
n.add("alu",sc_cyl(.03,10),sc_rodM(c(.05,g+.05,0),c(_,g,0)))
n.add("alu",sc_plate([[.1,.45],[-.1,.45],[-.16,-.34],[-.02,-.36]],.03,.03),sc_M(-.34,.22,.42))
n.add("satin",sc_rbox(.3,.05,.12,.015),sc_M(-.16,.42,.42));[-1,1].forEach(function(e){n.add("alu",sc_plate([[.24,-.012],[.24,.012],[-.24,.012],[-.24,-.012]],.01,.42),sc_M(-.22,.13,e*(E?.36:.74)))})}SC.lite=false
var R={color:t,lum:.2126*l.r+.7152*l.g+.0722*l.b}
if(i)boatLite(n,R,function(e,t,a){var r=new THREE.Mesh(e,t)
if(a)r.renderOrder=3
s.add(r)})
else for(f in n){if(f==="add"||!n[f].length)continue
var w=f==="cglass"||f==="cglassD",S=new THREE.Mesh(sc_merge(n[f]),boatMat(f,R))
S.castShadow=!i&&!w&&f!=="line"&&f!=="carpet"
S.receiveShadow=!w
if(w){S.renderOrder=3}s.add(S)}var M=new THREE.Group
if(r.blades)M.add(new THREE.Mesh(boatProp(r.blades,.19),boatMat("rail",R)))
M.position.set(r.prop[0],r.prop[1],0)
s.add(M)
var y=null
if(!i&&GFX==="ultra"){y=boatModel(e,t,true).userData.pivot
y.visible=false
y.position.set(0,0,0)
s.add(y)}o.userData={twin:y,cls:e,L:r,pivot:s,prop:M,wake:[],wakeX:-1e9,flip:0,yaw:0,bow:0,bv:0,roll:0,y:0}
return o}var BOAT_POLES=[[20,70],[112,70],[196,70],[292,70],[-8,-68],[82,-68],[172,-68],[262,-68]],BOAT_POLE_H=15,BOAT_FLOOD=new THREE.Vector3(.18,1,.42).normalize()
var BOAT_GY=.9,BOAT_GLSL_SHORE="float shoreZ(vec2 p){ float x=p.x+(p.y<0.0?70.0:0.0); return 59.0+1.1*sin(x*0.047)+0.7*sin(x*0.113+1.0)+0.4*sin(x*0.31); }"
function boatShore(e,t){if(t<0)e+=70
return 59+1.1*Math.sin(e*.047)+.7*Math.sin(e*.113+1)+.4*Math.sin(e*.31)}function boatBankRise(e){return e<0?e*.16:e<1.6?e*.17:.272+(BOAT_GY-.272)*smoothstep(1.4,6.4,e)}function boatBankY(e,t){return boatBankRise(Math.abs(t)-boatShore(e,t<0?-1:1))}var BOAT_LZ=6,BOAT_FIN=304.8,BOAT_WIND=new THREE.Vector3(-1.2,0,.5),_btA=new THREE.Vector3,_btw=new THREE.Vector3,_btt=new THREE.Vector3,_btr=new THREE.Vector3,_btrt=new THREE.Vector3,_btM=new THREE.Matrix4,_btQ=new THREE.Quaternion,_btS=new THREE.Vector3(1,1,1),_btE=new THREE.Euler
function boatWaterMat(e){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uSun:{value:STRIP_SUN_DAY.clone()},uHor:{value:new THREE.Color(.55,.62,.7)},uZen:{value:new THREE.Color(.08,.2,.46)},uDeep:{value:new THREE.Color(.03,.075,.075)},uFog:{value:new THREE.Color(.55,.62,.7)},uFogN:{value:200},uFogF:{value:2600},uChop:{value:.2},uNight:{value:0},uNo:noiseUni(),uLmp:{value:BOAT_POLES.map(function(e){return new THREE.Vector3(e[0],BOAT_POLE_H+1.5,e[1])})}},vertexShader:"varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:["uniform float uT; uniform vec3 uSun; uniform vec3 uHor; uniform vec3 uZen; uniform vec3 uDeep; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uChop; uniform float uNight; uniform vec3 uLmp[8]; varying vec3 vW;",e?STRIP_GLSL_NOISE_LITE:STRIP_GLSL_NOISE_TN,BOAT_GLSL_SHORE,"void main(){ vec2 p=vW.xz; vec3 V=normalize(cameraPosition-vW); float d=length(cameraPosition-vW), gust=smoothstep(0.3,0.75,tn(p*vec2(0.011,0.03)+vec2(4.0-uT*0.05,34.0)));",e?" float r=sin(p.x*0.35+p.y*0.12-uT*1.6)*0.5+sin(p.x*0.11-p.y*0.31+uT*1.1)*0.5; vec2 g=snv(p*1.05+vec2(uT*0.6,uT*0.4)).rg-0.5; g*=0.13*(1.0-smoothstep(30.0,160.0,d)); vec3 N=normalize(vec3((r*0.045+g.x)*(0.6+uChop)*(0.5+gust),1.0,r*0.03+g.y*(0.5+gust)));":" float a=0.0; vec2 g=vec2(0.0); float k=(0.6+1.6*uChop)*(0.45+0.85*gust); vec2 D[4]; D[0]=vec2(0.94,0.34); D[1]=vec2(0.6,-0.8); D[2]=vec2(-0.3,0.95); D[3]=vec2(0.85,-0.52); float F[4]; F[0]=0.31; F[1]=0.53; F[2]=0.87; F[3]=1.9;"+" for(int i=0;i<4;i++){ float ph=dot(D[i],p)*F[i]-uT*sqrt(9.8*F[i]); g+=D[i]*cos(ph)*F[i]*0.04*k/(1.0+float(i)); }"+" if(d<80.0){ vec2 q=p*1.7+vec2(uT*0.5,uT*0.3); g+=vec2(sn(q)-0.5,sn(q+7.3)-0.5)*0.22*k*(1.0-smoothstep(10.0,80.0,d)); }"+" if(d<45.0){ vec2 q2=p*5.3+vec2(-uT*0.9,uT*0.6); g+=vec2(sn(q2)-0.5,sn(q2+3.1)-0.5)*0.1*k*(1.0-smoothstep(5.0,45.0,d)); }"+(GFX==="ultra"?" if(d<22.0){ vec2 q3=p*14.0+vec2(uT*1.3,-uT*0.8); g+=vec2(sn(q3)-0.5,sn(q3+5.7)-0.5)*0.07*k*(1.0-smoothstep(3.0,22.0,d)); }":"")+" vec3 N=normalize(vec3(-g.x,1.0,-g.y));"," float fr=0.03+0.97*pow(1.0-max(dot(N,V),0.0),5.0); vec3 R=reflect(-V,N); float up=clamp(R.y,0.0,1.0);"," vec3 sky=mix(uHor,uZen,pow(up,0.6));",GFX==="ultra"?"":" { vec3 Q=reflect(-V,normalize(vec3(N.x*0.35,1.0,N.z*0.35))); float qy=abs(Q.y), rz=Q.z<0.0?min(Q.z,-0.02):max(Q.z,0.02), sd=sign(rz), t1=(62.0*sd-p.y)/rz, t2=(104.0*sd-p.y)/rz, x2=p.x+Q.x*t2; if(qy*t2<18.0){ float th=1.5+9.0*tn(vec2(x2*0.07,sd))*smoothstep(0.2,0.6,tn(vec2(x2*0.021,sd+4.0)));"+" vec3 tr=mix(vec3(0.04,0.06,0.025),uHor,smoothstep(150.0,1500.0,t2))*(1.0-0.93*uNight); sky=mix(sky,tr,(1.0-smoothstep(th*0.4,th*1.5+1.0,qy*t2))*0.8); sky=mix(sky,mix(vec3(0.085,0.10,0.045),uHor,smoothstep(150.0,1500.0,t1))*(1.0-0.93*uNight),0.7*(1.0-smoothstep(0.0,2.6,qy*t1))); } }"," float sh0=shoreZ(p)-abs(p.y), shal=exp(-max(sh0,0.0)*0.55);"," vec3 deep=mix(uDeep*(0.8+0.4*tn(p*0.02)),vec3(0.13,0.115,0.065)*(1.0-0.9*uNight),shal*0.85); vec3 c=mix(deep,sky*vec3(0.85,0.95,1.0),clamp(fr,0.0,0.85));",e?" c+=vec3(1.0,0.9,0.75)*pow(max(dot(R,uSun),0.0),60.0)*0.6*(1.0-uNight);":" c+=vec3(1.0,0.92,0.78)*(pow(max(dot(R,uSun),0.0),220.0)*2.2+pow(max(dot(R,uSun),0.0),24.0)*0.12)*(1.0-uNight);"," if(uNight>0.5){ for(int i=0;i<8;i++){ vec3 L=normalize(uLmp[i]-vW); float ah=1.0-dot(normalize(R.xz+vec2(1e-4)),normalize(L.xz)); float av=R.y-L.y;","   c+=vec3(1.0,0.78,0.5)*exp(-ah*"+(e?"12000.0":"9000.0")+"-av*av*"+(e?"60.0":"38.0")+")*"+(e?"0.7":"1.25")+"; } }"," if(sh0<1.2 && d<220.0) c=mix(c,vec3(0.75,0.78,0.76)*(1.0-0.85*uNight),(1.0-smoothstep(0.02,0.3,abs(sh0-0.22-0.16*sin(uT*0.9+p.x*0.21)-0.3*sn(p*0.8))))*0.45*(1.0-smoothstep(60.0,220.0,d)));"," c=mix(c,uFog,smoothstep(uFogN,uFogF,d));"," gl_FragColor=linearToOutputTexel(vec4(c,1.0)); }"].join("\n")})}var BOAT_GLSL_GROUND=["vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(20.0,140.0,d), mid=1.0-smoothstep(100.0,900.0,d);","  vec3 grass=vec3(0.12,0.17,0.06)*(0.8+0.35*sn(p*0.07))*(0.9+0.2*sn(p*1.7)*fine);","  grass*=bkGrass(p,0.85);","  float lv=w.y+0.22*(sn(p*0.9)-0.5)+0.1*(sn(p*4.0)-0.5), edge=1.0-smoothstep(0.26,0.46,lv), wet=1.0-smoothstep(0.03,0.16,lv); vec3 sand=vec3(0.36,0.31,0.22)*(0.85+0.3*sn(p*0.9));","  vec3 c=mix(grass,sand,edge);","  float lot=smoothstep(80.0,81.0,p.y)*(1.0-smoothstep(110.0,111.0,p.y))*smoothstep(-60.0,-59.0,p.x)*(1.0-smoothstep(380.0,381.0,p.x));","  c=mix(c,vec3(0.3,0.28,0.24)*(0.8+0.3*sn(p*0.8)),lot);","  vec2 q=(p+vec2(800.0,800.0))/650.0; vec2 cell=floor(q); float h=sh(cell+5.0);","  vec3 fc= h<0.3?vec3(0.42,0.34,0.13): h<0.55?vec3(0.13,0.2,0.06): h<0.8?vec3(0.5,0.44,0.05):vec3(0.2,0.15,0.09);","  fc*=0.9+0.2*(sn(p*0.006+cell*7.0)-0.5)*mid;","#if STRIP_TIER>=1","  float gh, dh, gvH; vec3 gm=sfGrassFx(p,gh), dm=sfDirtFx(p,0.35,dh), gvm=sfGravelFx(p,gvH);","  float rip=0.5+0.5*sin(p.y*2.3+3.0*sn(p*0.5)); dm*=1.0+0.08*(rip-0.5);","  grass*=gm; sand*=dm; c=mix(grass,sand,edge); c=mix(c,vec3(0.3,0.28,0.24)*(0.8+0.3*sn(p*0.8)),lot); c*=mix(vec3(1.0),gvm,lot);","  gH=mix(mix(gh,dh+0.008*rip,edge),gvH,lot); gHK=1.0;","  float fa=1.0-smoothstep(150.0,190.0,abs(p.y)); gH*=fa;","#endif","  c*=1.0-0.5*wet*edge; c=mix(fc,c,1.0-smoothstep(150.0,190.0,abs(p.y)));","  rough=mix(0.95,mix(0.9,0.35,wet),edge); return c; }"].join("\n")
function boatLoft(e,t){var a=[],r=[],o=[],s=e[0].p.length,n=sc(t),i,l,c,f
for(c=0;c<e.length;c++){var u=e[c]
for(var d=-1;d<=1;d+=2)for(l=0;l<s;l++){a.push(u.x,u.p[l][1],d*u.p[l][0])
r.push(n.r,n.g,n.b)}}var p=2*s,h=function(e,t,a){return e*p+(t<0?0:s)+a}
for(c=0;c<e.length-1;c++){for(l=0;l<s-1;l++){var m=h(c,1,l),v=h(c+1,1,l),T=h(c+1,1,l+1),x=h(c,1,l+1)
o.push(m,v,T,m,T,x)
m=h(c,-1,l)
v=h(c+1,-1,l)
T=h(c+1,-1,l+1)
x=h(c,-1,l+1)
o.push(m,T,v,m,x,T)}var E=h(c,-1,s-1),b=h(c+1,-1,s-1),_=h(c+1,1,s-1),g=h(c,1,s-1)
o.push(E,_,b,E,g,_)}for(l=0;l<s-1;l++){o.push(h(0,-1,l),h(0,-1,l+1),h(0,1,l+1),h(0,-1,l),h(0,1,l+1),h(0,1,l))}var R=new THREE.BufferGeometry
R.setAttribute("position",new THREE.Float32BufferAttribute(a,3))
R.setAttribute("color",new THREE.Float32BufferAttribute(r,3))
R.setIndex(o)
R=R.toNonIndexed()
R.computeVertexNormals()
return R}function boatWakeMesh(){var e=120,t=new THREE.BufferGeometry,a=new Float32Array(e*6*3*3),r=new Float32Array(e*6*3*2)
t.setAttribute("position",new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage))
t.setAttribute("aF",new THREE.BufferAttribute(r,2).setUsage(THREE.DynamicDrawUsage))
t.setDrawRange(0,0)
var o=new THREE.ShaderMaterial({uniforms:{uFog:{value:new THREE.Color(.6,.65,.7)},uFogN:{value:200},uFogF:{value:2600},uAmb:{value:1}},vertexShader:"attribute vec2 aF; varying vec2 vF; varying vec2 vP; varying float vD; void main(){ vF=aF; vP=position.xz; vec4 mv=modelViewMatrix*vec4(position,1.0); vD=-mv.z; gl_Position=projectionMatrix*mv; }",fragmentShader:["uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uAmb; varying vec2 vF; varying vec2 vP; varying float vD;",STRIP_GLSL_NOISE,"void main(){ float near=1.0-smoothstep(45.0,170.0,vD);"," float big=sn(vP*0.9), mid=sn(vP*3.2+big*1.5), fin=sn(vP*9.0+mid*2.0);"," float edge=(1.0-smoothstep(0.3,1.0,abs(vF.y)+(mid-0.5)*0.75*near))*(1.0-smoothstep(0.7,1.0,abs(vF.y)));"," float lace=1.0-abs(2.0*mix(mid,fin,0.45)-1.0);"," float left=vF.x*edge, h=mix(0.55,0.25+0.5*lace+0.35*(big-0.5),near);"," float foam=smoothstep(1.0-left-0.22,1.0-left+0.22,h+0.12);"," float a=max(foam*0.92,left*0.34); vec3 c=mix(vec3(0.42,0.60,0.62),vec3(0.93,0.96,0.97)*(0.86+0.14*fin),foam);"," c=mix(c*uAmb,uFog,smoothstep(uFogN,uFogF,vD)); gl_FragColor=linearToOutputTexel(vec4(c,a)); }"].join("\n"),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
var s=new THREE.Mesh(t,o)
s.frustumCulled=false
s.renderOrder=3
s.userData.N=e
return s}function boatWakeStep(e,t,a,r,o,s,n){var i=e.userData,l=i.wake,c=BOAT.t
if(n&&o>.5&&a-i.wakeX>Math.max(.6,o*.04)){l.push({x:a,z:r,t:c,v:o})
i.wakeX=a
if(l.length>t.userData.N)l.shift()}var f=t.geometry.attributes.position.array,u=t.geometry.attributes.aF.array,d=0,p=0,h
var m=function(e,t,a,r){f[d++]=e
f[d++]=.03
f[d++]=t
u[p++]=a
u[p++]=r}
var v=function(e,t,a,r,o,s,n,i){m(e,t,n,-1)
m(r,o,i,-1)
m(r,s,i,1)
m(e,t,n,-1)
m(r,s,i,1)
m(e,a,n,1)}
for(h=l.length-1;h>0;h--){var T=l[h],x=l[h-1],E=c-T.t,b=c-x.t
if(b>9)break
var _=Math.exp(-E/2.6)*Math.min(1,T.v/12)*Math.min(1,E*8),g=Math.exp(-b/2.6)*Math.min(1,x.v/12)*Math.min(1,b*8)
var R=.8+E*1.1,w=.8+b*1.1
v(T.x,T.z-R,T.z+R,x.x,x.z-w,x.z+w,_,g)
for(var S=-1;S<=1;S+=2){var M=s*.5+E*(1.4+T.v*.03),y=s*.5+b*(1.4+x.v*.03),A=.55+E*.35,P=.55+b*.35
v(T.x,T.z+S*M-A,T.z+S*M+A,x.x,x.z+S*y-P,x.z+S*y+P,_*.8,g*.8)}}t.geometry.setDrawRange(0,p/2)
t.geometry.attributes.position.needsUpdate=true
t.geometry.attributes.aF.needsUpdate=true}function boatBoardTex(e){var t=newCanvas(256,128),a=new THREE.CanvasTexture(t)
a.encoding=THREE.sRGBEncoding
a.userData={cv:t,lane:e}
boatBoardDraw(a,null,null)
return a}function boatBoardDraw(e,t,a){var r=e.userData.cv,o=r.getContext("2d")
o.fillStyle="#0b0c0e"
o.fillRect(0,0,256,128)
o.font="700 22px 'Chakra Petch','Arial Narrow',sans-serif"
o.textAlign="center"
o.fillStyle="#8a8f96"
o.fillText(e.userData.lane,128,24)
o.font="700 54px 'IBM Plex Mono',monospace"
o.fillStyle="#e8956f"
o.fillText(t!=null?(+t).toFixed(3):"-.---",128,78)
o.font="700 30px 'IBM Plex Mono',monospace"
o.fillStyle="#f2c22c"
o.fillText(a!=null?(+a).toFixed(1)+" mph":"",128,116)
e.needsUpdate=true}var BOAT_DOCKS=[[42,-1],[100,-1],[150,-1],[226,-1],[36,1],[118,1],[184,1]],BOAT_HOUSES=[[24,-1,10104354],[62,-1,15196886],[128,-1,3495531],[206,-1,10104354],[246,-1,6122314],[330,-1,15196886]],BOAT_ENDS=[-420,1e3]
function boatBankGeo(e,t){var a=t?[-6,0,1.6,3.6,6.6]:[-7,-2,0,.8,1.6,2.6,3.6,5,6.6],r=t?5:2,o=[],s=[],n=a.length+1,i=0,l,c
for(l=-1700;l<=2300;l+=l>=-160&&l<520?r:t?40:20,i++){var f=boatShore(l,e)
for(c=0;c<n;c++){var u=c===n-1
o.push(l,u?BOAT_GY:boatBankRise(a[c]),e*(u?68:f+a[c]))}if(i)for(c=0;c<n-1;c++){var d=(i-1)*n+c,p=i*n+c
if(e>0)s.push(d,d+1,p+1,d,p+1,p)
else s.push(d,p+1,d+1,d,p,p+1)}}var h=new THREE.BufferGeometry
h.setAttribute("position",new THREE.Float32BufferAttribute(o,3))
h.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(o.length/3*2),2))
h.setIndex(s)
h.computeVertexNormals()
return h}function boatMoored(e){var t=[],a=[],r=[],o=[14211805,10365474,15328988,2246799,2911034],s=function(e,o){e.applyMatrix4(o)
var s=e.attributes
t.push(s.position.array)
a.push(s.normal.array)
r.push(s.color.array)}
BOAT_DOCKS.forEach(function(e,t){if(t%3===2)return
var a=e[1],r=(new THREE.Matrix4).makeRotationY(a>0?PI/2:-PI/2).setPosition(e[0]+(t%2?2.3:-2.3),-.12,a*(boatShore(e[0],a)-3.2))
var n=[{x:0,p:[[0,0],[.6,.05],[.82,.25],[.86,.62]]},{x:2.6,p:[[0,0],[.6,.06],[.86,.27],[.9,.66]]},{x:4,p:[[0,.12],[.35,.22],[.62,.42],[.66,.72]]},{x:4.9,p:[[0,.55],[.03,.6],[.05,.72],[.06,.8]]}]
s(boatLoft(n,o[t%5]),r);[[2,.665,0,3.6,.02,1.35,2829612],[.9,.69,0,.3,.05,1.5,12167562],[2.3,.69,0,.3,.05,1.5,12167562],[-.18,.85,0,.34,.5,.32,1513755],[-.2,.3,0,.1,.8,.1,1513755]].forEach(function(e){var t=new THREE.BoxGeometry(e[3],e[4],e[5]).toNonIndexed(),a=sc(e[6]),o=[],n
for(n=0;n<t.attributes.position.count;n++)o.push(a.r,a.g,a.b)
t.setAttribute("color",new THREE.Float32BufferAttribute(o,3))
t.translate(e[0],e[1],e[2])
s(t,r)})})
var n=function(e){var t=0,a=0
e.forEach(function(e){t+=e.length})
var r=new Float32Array(t)
e.forEach(function(e){r.set(e,a)
a+=e.length})
return new THREE.BufferAttribute(r,3)}
var i=new THREE.BufferGeometry
i.setAttribute("position",n(t))
i.setAttribute("normal",n(a))
i.setAttribute("color",n(r))
var l=new THREE.Mesh(i,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.15}))
l.castShadow=!e
l.receiveShadow=true
return l}function buildBoatScene(){var e=new THREE.Scene
BOAT.scene=e
BOAT.tier=GFX
var t=GFX==="lite",a=BOAT.mats,r,o,s,n
var i=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
var l=new THREE.HemisphereLight(13622512,5925444,.3)
e.add(l)
BOAT.hemi=l
var c=new THREE.DirectionalLight(16770756,1.5)
c.shadow.mapSize.set(2048,2048)
var f=c.shadow.camera
f.left=-30
f.right=30
f.top=30
f.bottom=-30
f.near=1
f.far=300
c.shadow.bias=-6e-4
c.shadow.normalBias=.03
e.add(c)
e.add(c.target)
BOAT.sun=c
var u=new THREE.Mesh(new THREE.SphereGeometry(2600,40,20),stripSkyMat())
u.frustumCulled=false
stripSkyLate(u)
e.add(u)
BOAT.sky=u
e.fog=new THREE.Fog(16777215,200,2700)
BOAT.fog=e.fog
BOAT.wMat=boatWaterMat(t)
var d=new THREE.Mesh(new THREE.PlaneGeometry(4e3,130),BOAT.wMat)
d.rotation.x=-PI/2
d.position.set(300,0,0)
e.add(d)
BOAT.water=d
var p=stripSurfMat(BOAT_GLSL_GROUND)
p.customProgramCacheKey=function(){return"boat_ground"+p.defines.STRIP_TIER};[-1,1].forEach(function(a){var r=new THREE.Mesh(new THREE.PlaneGeometry(4e3,3e3,24,24),p)
r.rotation.x=-PI/2
r.position.set(300,BOAT_GY,a*(68+1500))
r.receiveShadow=true
e.add(r)
var o=new THREE.Mesh(boatBankGeo(a,t),p)
o.receiveShadow=true
e.add(o)
var s=new THREE.Mesh(new THREE.PlaneGeometry(1300,136),p)
s.rotation.x=-PI/2
s.position.set(a>0?BOAT_ENDS[1]+650:BOAT_ENDS[0]-650,BOAT_GY,0)
e.add(s)})
a.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85})
a.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.6})
a.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:6184542})
var h=new StripBatch,m=BOAT.kit=new VenueSet(e),v=9278102,T
m.gy=BOAT_GY
m.lod=.5
BOAT.boards=[];[[1,"RIGHT LANE"],[-1,"LEFT LANE"]].forEach(function(t){var a=t[0],r=a>0?PI+.64:-.64,o=Math.sin(r),s=Math.cos(r),n=a*64.5;[-2.4,2.4].forEach(function(e){h.box("metal",BOAT_FIN+s*e,3.6,n-o*e,.24,7.2,.24,v,r)})
h.box("solid",BOAT_FIN,6.6,n,6.5,3.5,.3,1382171,r)
h.box("solid",BOAT_FIN,8.7,n,6.5,.6,.32,a>0?10365474:2246799,r)
var i=boatBoardTex(t[1]),l=new THREE.Mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({map:i,toneMapped:false}))
l.position.set(BOAT_FIN+o*.18,6.6,n+s*.18)
l.rotation.y=r
e.add(l)
BOAT.boards.push({tex:i,lane:a>0?"me":"opp"})})
m.place("tower",BOAT_FIN+10,BOAT_GY,77,PI,{})
m.place("tower",-16,BOAT_GY,76,PI,{s:[.7,.8,.8]})
BOAT_POLES.forEach(function(e){vkLight(m,"pole",e[0],e[1],e[1]>0?PI:0,BOAT_POLE_H)})
T=vkBleachers(m,60,70,6,i,t?.5:.25,-1).concat(vkBleachers(m,130,70,6,i,t?.5:.25,-1),vkStand(m,{x:222+3*VK_BAY,z:71,ry:PI,y:BOAT_GY,n:3,rng:i,empty:t?.5:.25}))
m.place("concession",104,BOAT_GY,81,PI,{c1:10365474,c2:15855074})
m.place("concession",118,BOAT_GY,82,PI,{c1:2246799,c2:15855074})
vkLoos(m,178,80)
m.place("ambulance",208,BOAT_GY,78,PI,{})
var x=[15328988,1776928,10365474,2246799,13685718,2911034,16742938]
for(r=0;r<22;r++)m.place("truck",48+r*13+i(r)*5,BOAT_GY,92+r%2*9+i(r+3)*2,(r%3?0:PI)+.16*(i(r+7)-.5),{c1:x[r%x.length]})
for(r=0;r<5;r++){s=-52+r*18
m.place(r%2?"trailer":"rig",s,BOAT_GY,97,-PI/2+.1*(i(r)-.5),{c1:x[(r+2)%x.length],c2:x[(r+5)%x.length]})
m.place("canopy",s+7,BOAT_GY,90,0,{c1:x[(r*3+1)%x.length]})}BOAT_HOUSES.forEach(function(e){m.put("boathouse",e[0],.5,e[1]*66.5,e[1]>0?PI:0,{c1:e[2],cast:true})
m.B.box("solid",e[0],2,e[1]*66.5,6,3,9,e[2])
m.B.add("solid","prism",[e[0],3.5,e[1]*66.5],[7,2.2,10],4867652)})
for(r=0;r<7;r++){s=8+r*47+i(r+2)*10
n=-80-i(r)*6
m.place(r%3===1?"trailer":"truck",s,BOAT_GY,n,.5*(i(r+4)-.5),{c1:x[(r*2+1)%x.length]})
if(r%2)m.place("canopy",s+9,BOAT_GY,n+3,.2,{c1:x[(r+3)%x.length]})}m.place("barn",130,BOAT_GY,-170,.3,{c1:10104354})
m.place("elevator",520,BOAT_GY,-230,.4,{c1:9318179})
m.place("elevator",552,BOAT_GY,-238,.4,{c1:14275782,s:[.9,.9,.9]})
BOAT_DOCKS.forEach(function(e){var t=e[1],a=t*(boatShore(e[0],t)+1.2)
m.put("dock",e[0],0,a,t>0?PI:0,{cast:true})
m.B.box("solid",e[0],.36,a-t*6,2.4,.18,12,9073493)})
e.add(boatMoored(t))
if(!t)for(r=0;r<230;r++){var E=r%2?-1:1,b=-120+r*2.6+i(r)*3
if(i(r+.5)<.25||Math.sin(b*.06+E*2)<(E>0?.45:-.35))continue
if(BOAT_DOCKS.concat(BOAT_HOUSES).some(function(e){return e[1]===E&&Math.abs(e[0]-b)<6}))continue
var _=.8+i(r+9)*.5
m.put("reeds",b,-.05,E*(boatShore(b,E)+.6-i(r+2)*2),i(r)*6,{s:[_*1.3,_,_],c1:6714671,c2:10127176})}m.close(a,!t)
h.build("solid",a.solid,!t,BOAT.scene)
h.build("metal",a.metal,!t,BOAT.scene);(function(){var r=new THREE.Group,o=new StripBatch,s
for(s=-1;s<=1;s+=2){o.add("solid","cyl",[0,.02,s*.95],[.62,3,.62],14262812,[0,0,PI/2])
o.box("solid",.12,2.95,s*.36,.2,3.5,.6,1513756)
o.box("solid",.05,4.74,s*.36,.42,.06,.64,15909420)}o.box("solid",0,.36,0,2.8,.1,2.5,9073493)
o.box("solid",.4,2.5,0,.22,4.3,.22,9278102)
o.box("solid",.75,.75,0,.8,.7,.7,3104652)
for(s=0;s<4;s++)o.box("solid",s<2?-1.3:1.3,.8,s%2?-1.15:1.15,.06,.9,.06,13685718)
var n=o.build("solid",a.solid,!t,e)
e.remove(n)
r.add(n)
var i={me:[],opp:[]},l=["pre","stage","a1","a2","a3","green","red"],c=[4.35,4.05,3.55,3.05,2.55,2,1.5],f={pre:16773312,stage:16773312,a1:16752672,a2:16752672,a3:16752672,green:3211104,red:16722458};[["me",.36],["opp",-.36]].forEach(function(e){l.forEach(function(t,a){var o=a>=2,s=new THREE.MeshBasicMaterial({color:2236962,toneMapped:false}),n=new THREE.Mesh(new THREE.CylinderGeometry(o?.19:.09,o?.19:.09,.08,18),s)
n.rotation.z=PI/2
n.position.set(-.02,c[a],e[1])
n.userData={on:sc(f[t]).multiplyScalar(2.2),off:new THREE.Color(1381653)}
r.add(n)
i[e[0]].push(n)})})
r.position.set(8,0,0)
e.add(r)
BOAT.tree=r
BOAT.lamps=i})();(function(){var a=[];[-12,0,12].forEach(function(e){a.push([0,e,1.2,16738842])
a.push([BOAT_FIN,e,1.2,16738842])
for(var t=100;t<1e3;t+=100)a.push([t/3.28084,e,.55,15909420])});[-18,18].forEach(function(e){a.push([0,e,1,16052194])
a.push([BOAT_FIN,e,1,16052194])})
var r=new THREE.InstancedMesh(new THREE.SphereGeometry(.5,t?12:20,t?8:14),new THREE.MeshStandardMaterial({roughness:.45}),a.length),o=new THREE.Color
a.forEach(function(e,t){o.set(e[3]).convertSRGBToLinear()
r.setColorAt(t,o)})
r.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
e.add(r)
BOAT.buoys={mesh:r,pts:a}
boatBuoys(0)
instCull(r,1)})();(function(){var a=[],r,o
for(r=0;r<(t?26:92);r++){var s=r%2?1:-1,n=-240+i(r)*1e3,l=(s>0?122:88)+i(r+5)*70,c=2+Math.floor(i(r+8)*6)
for(o=0;o<c;o++)a.push([n+(i(r*3+o)-.5)*26,s*(l+(i(r*5+o)-.5)*14),3.8+i(r+o*3)*3.2,BOAT_GY])}for(r=0;r<(t?20:70);r++){var f=r%2
a.push([BOAT_ENDS[f]+(f?1:-1)*(8+i(r+2)*40),-75+i(r+6)*150,5+i(r)*4,BOAT_GY])}sceneTrees(e,a,i)})();(function(){var a=T,r=t?.18:.6,o,s,n
for(s=0;s<5;s++)for(o=-34;o<214;o+=.65){if(o>58&&o<98||o>128&&o<168)continue
if(i(o*3.1+s*17.7)>r*(1-s*.1))continue
n=63+s*1.15+(i(o*1.7+s)-.5)*.5
a.push([o+(i(o+s)-.5)*.3,boatBankY(o,n),n])}for(s=0;s<(t?30:90);s++){o=-10+i(s+.3)*320
n=-64-i(s+.7)*9
if(BOAT_HOUSES.some(function(e){return e[1]<0&&Math.abs(e[0]-o)<4}))continue
a.push([o,boatBankY(o,n),n])}BOAT_DOCKS.forEach(function(e,t){for(s=0;s<4;s++)a.push([e[0]+(i(t*7+s)-.5)*1.6,.45,e[1]*(boatShore(e[0],e[1])-1-i(t+s*3)*8)])})
BOAT.crowd=venueCrowd(e,a,i,true,BOAT.crowdLit={value:0})})()
BOAT.fx=new StripFx(t?220:900,"fire",boatSprayTex())
BOAT.fx.mat.blending=THREE.NormalBlending
e.add(BOAT.fx.mesh)
BOAT.fxMist=t?null:new StripFx(GFX==="ultra"?500:300,"smoke",stripPuffTex(),{flip:1})
if(BOAT.fxMist)e.add(BOAT.fxMist.mesh)
BOAT.wakeMe=boatWakeMesh()
BOAT.wakeOpp=boatWakeMesh()
e.add(BOAT.wakeMe)
e.add(BOAT.wakeOpp)
BOAT.cam=new THREE.PerspectiveCamera(45,1,.3,3600)
BOAT.built=true
BOAT.night=null
boatSetLight(false)}function boatBuoys(e){var t=BOAT.buoys
if(!t)return
for(var a=0;a<t.pts.length;a++){var r=t.pts[a],o=r[2],s=Math.sin(e*1.7+a*1.3)*.06*o
_btM.compose(_sbP.set(r[0],o*.25+s,r[1]),_btQ.setFromEuler(_btE.set(Math.sin(e*1.1+a)*.08,0,Math.cos(e*1.3+a)*.08)),_sbS.set(o,o,o))
t.mesh.setMatrixAt(a,_btM)}t.mesh.instanceMatrix.needsUpdate=true}function boatSetLight(e){e=!!e
var t=BOAT.tier!==GFX
if(BOAT.night===e&&!t)return
BOAT.night=e
BOAT.tier=GFX
var a=GFX==="lite"
BOAT.sky.material.uniforms.uNight.value=e?1:0
if(BOAT.sky.material.uniforms.uDusk)BOAT.sky.material.uniforms.uDusk.value=0
var r=e?STRIP_HOR_N:STRIP_HOR
BOAT.horLin=new THREE.Color(r[0],r[1],r[2])
BOAT.sunDir=e?BOAT_FLOOD:STRIP_SUN_DAY
BOAT.sun.color.set(e?16773340:16770758)
BOAT.sun.intensity=e?a?.8:.62:1.95
BOAT.sun.castShadow=!a
BOAT.hemi.intensity=e?.16:.3
BOAT.hemi.color.set(e?3819364:13622512)
BOAT.hemi.groundColor.set(e?1446670:5925444)
BOAT.scene.environment=stripEnv(e)
BOAT.exposure=e?1:.9
var o=BOAT.wMat.uniforms
o.uSun.value.copy(e?STRIP_MOON:STRIP_SUN_DAY)
o.uHor.value.copy(BOAT.horLin)
o.uZen.value.set(e?.006:.075,e?.009:.19,e?.022:.48)
o.uDeep.value.setRGB(e?.004:.03,e?.01:.075,e?.014:.075)
o.uNight.value=e?1:0;[BOAT.fx,BOAT.fxMist].forEach(function(t){if(t){t.mat.uniforms.uAmb.value=e?.5:1
t.mat.uniforms.uFogN.value=BOAT.fog.near
t.mat.uniforms.uFogF.value=BOAT.fog.far}});[BOAT.wakeMe,BOAT.wakeOpp].forEach(function(t){if(t)t.material.uniforms.uAmb.value=e?.45:1})
if(t&&BOAT.sun.shadow.map){BOAT.sun.shadow.map.dispose()
BOAT.sun.shadow.map=null}BOAT.mats.lamp.color.set(e?16777215:6184542)
BOAT.crowdLit.value=e?.12:.3
BOAT.kit.night(e)
boatBeams(e&&!a)}function boatBeams(e){if(e&&!BOAT.beams){var t=new StripBatch,a=BOAT_POLE_H
BOAT_POLES.forEach(function(e){var r=e[1]>0?-1:1
t.add("beam","beam",[e[0],BOAT_GY+a/2,e[1]+r*a*.18],[6,a,6],16771264,[-r*.36,0,0])})
BOAT.beams=t.build("beam",new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.016,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide}),false,BOAT.scene)
BOAT.beams.receiveShadow=false
BOAT.beams.renderOrder=4}if(BOAT.beams)BOAT.beams.visible=e}function boatPose(e,t,a,r,o){var s=e.userData,n=s.L,i=Math.max(0,+t.v||0),l=clamp(+t.pl||0,0,1),c=s.cls==="tfh"
var f=(+t.bow||0)*PI/180+(t.porp?Math.sin(BOAT.t*8)*.035*t.porp:0)+(t.hop||0)*.06
var u=Math.min(8,Math.ceil(r/.01)),d=u?r/u:0
for(var p=0;p<u;p++){s.bv+=(60*(f-s.bow)-11*s.bv)*d
s.bow+=s.bv*d}var h=-.26*(1-l)+(c?.12*clamp((i-35)/20,0,1):.04*l),m=c&&i>30?Math.abs(Math.sin(BOAT.t*(5+i*.06)))*.05*clamp((i-30)/30,0,1):0
s.y+=(h+m+(t.hop||0)*.35-s.y)*Math.min(1,r*(m?14:5))
if(t.flip){s.flip=Math.min(PI*.95,s.flip+r*(1.2+s.flip*1.8))}else s.flip=Math.max(0,s.flip-r*2)
if(t.hook){s.yaw+=r*(3-s.yaw)*1.5}else s.yaw*=Math.exp(-r*3)
s.roll=(t.walk?Math.sin(BOAT.t*5.5)*.08*t.walk:0)+(o?Math.sin(BOAT.t*1.3+a)*.008*(1-l):0)
e.position.set((+t.x||0)-n.len,s.y+(s.flip>0?Math.sin(s.flip)*2.5:0),a)
e.rotation.set(s.roll,s.yaw,0)
s.pivot.rotation.z=s.bow+s.flip
s.pivot.position.y=0
s.prop.rotation.x=(s.prop.rotation.x+(+t.rpm||0)/60*TAU*r*.25)%TAU
e.updateMatrixWorld(true)}function boatSprayTex(){var e=newCanvas(128,128),t=e.getContext("2d"),a,r=Math.random
t.fillStyle="#fff"
var o=[[64,64,1]]
for(a=0;a<6;a++)o.push([64+(r()-.5)*62,64+(r()-.5)*62,.35+r()*.5])
o.forEach(function(e){for(a=0;a<46*e[2]+12;a++){var o=r()*TAU,s=Math.pow(r(),1.6)*34*e[2],n=e[0]+Math.cos(o)*s,i=e[1]+Math.sin(o)*s*.7,l=.8+r()*r()*4.6*e[2]
if(Math.hypot(n-64,i-64)>58)continue
t.globalAlpha=.3+.6*r()
t.beginPath()
t.arc(n,i,l,0,TAU)
t.fill()}})
return new THREE.CanvasTexture(e)}function boatSpray(e,t,a){var r=e.userData,o=r.L,s=BOAT.fx,n=BOAT.fxMist,i=GFX==="lite",l=i?.35:1,c=Math.random,f,u=Math.max(0,+t.v||0),d=clamp(+t.pl||0,0,1),p=+t.thr||0
if(r.flip>.3||t.failed&&u<2){if(r.flip>.3&&r.flip<2.5){var h=Math.floor(l*40*a*6)
for(f=0;f<h;f++)s.emit(e.position.x+c()*o.len,.3,e.position.z+(c()-.5)*o.beam,(c()-.5)*6+u*.4,3+c()*6,(c()-.5)*6,1.2+c(),.3,1.2,.85,.9,.92,.8,{drag:.2,grav:9.8,fin:.02,spin:2})}return}r.prop.localToWorld(_btA.set(0,0,0))
var m=_btA.x,v=Math.max(.05,_btA.y),T=_btA.z
if(u>3){var x=r.cls==="tfh"?1.5:r.cls==="pro"?1.2:r.cls==="jet"?.9:.7,E=clamp(u/40,0,1.6)*(.35+.65*p)*(t.air?.3:1)
var b=E*x*l*(i?90:260)*a,_=Math.floor(b)+(c()<b%1?1:0),g=Math.min(26,3+u*.2)*x
for(f=0;f<_;f++){var R=.6+c()*.7
s.emit(m-c()*.4,v+.1,T+(c()-.5)*.4,u*(r.cls==="jet"?.15:.42)-1-c()*3,g*R*(r.cls==="jet"?.55:1),(c()-.5)*(1.5+u*.03),1.2+c()*1.2,.18+c()*.12,.8+c()*.8*x,.9,.94,.96,.85,{drag:.12,grav:9.8,fin:.02,spin:3})}if(n){var w=E*x*l*26*a,S=Math.floor(w)+(c()<w%1?1:0)
for(f=0;f<S;f++)n.emit(m-1-c()*2,v+1+c()*g*.3,T+(c()-.5)*2,u*.3-2,g*.25*c(),(c()-.5)*2,2+c()*1.5,1.2,4+c()*3*x,.9,.93,.95,.35,{drag:.5,grav:1,fin:.06,spin:.4})}}var M=clamp(1-Math.abs(u-9)/7,0,1)*(1-d*.6),y=clamp(u/25,0,1)*(r.cls==="tfh"?.5:1),A=(y+M*1.5)*l*(i?40:120)*a,P=Math.floor(A)+(c()<A%1?1:0)
for(f=0;f<P;f++){var L=c()<.5?-1:1
e.localToWorld(_btA.set(o.len*(.45+.35*M+c()*.15),.1,L*o.beam*.5))
s.emit(_btA.x,Math.max(.1,_btA.y),_btA.z,u*.55,1+c()*2.5+M*2,L*(1.5+u*.06+c()*2),.5+c()*.5,.12,.4+M*.4,.9,.94,.96,.7,{drag:.3,grav:9.8,fin:.02,spin:3})}if(r.cls==="tfh"&&u>30&&c()<a*8*l)for(var H=-1;H<=1;H+=2){e.localToWorld(_btA.set(o.len*.82,.05,H*1.45))
for(f=0;f<(i?2:6);f++)s.emit(_btA.x,.1,_btA.z,u*.6,1+c()*2,H*(1+c()*2),.4,.15,.6,.9,.94,.96,.7,{drag:.4,grav:9.8,fin:.02,spin:3})}var B=clamp(+t.smoke||0,0,1),I=(i?3:8)*(.15+B)*p*a
if(c()<I){e.localToWorld(_btA.set(o.len*.3,1.6,0))
var O=lerp(.42,.05,B);(n||s).emit(_btA.x,_btA.y,_btA.z,u-.6,2,0,1.5,.3,1.5+B*2,O,O,O,.25+.4*B,{drag:.7,buoy:.15,fin:.03,spin:.5})}}var BOAT_CROWD={decay:.3,lo:.35,hi:.35,f0:8,f1:8,amp:.18,body:.4,head:.93}
function boatCrowd(e){crowdTick(BOAT,e,BOAT_CROWD)}var BOAT_POSTS=[10,80,150,220,BOAT_FIN-10].map(function(e,t){return[e,2.2+t%2,52]})
function boatDirect(e,t){var a=e.phase||"tree",r=e.me||{},o=+r.x||0,s=e.opp&&+e.opp.x||0,n=+r.v||0,i=Math.abs(s-o)<40?(o+s)/2:o,l=BOAT.shot,c=BOAT.me&&BOAT.me.userData.L||BOAT_LOOK.outboard
if(e.tv&&a==="run"&&!BOAT.skip){trackCam(BOAT,BOAT_POSTS,_btt.set(o+clamp((s-o)/2,-3.5,3.5)*(1-smoothstep(8,15,Math.abs(s-o))),1,0),6,t)
bandLens(camAim(BOAT,.3))
return}if(e.shot)l=e.shot
else if(BOAT.skip||a==="done")l=i>BOAT_FIN-20&&(l==="finish"||l==="tower")&&BOAT.doneT<2.5?l:"stop"
else if(a==="tree")l="tree"
else if((BOAT_FIN-i)/Math.max(n,8)<1.8&&i<BOAT_FIN+40)l=GFX==="lite"?"finish":l==="finish"||l==="tower"?l:(BOAT.flipK=(BOAT.flipK||0)+1)%2?"tower":"finish"
else if(l==="tree"||!l)l="launch"
else if(l==="launch"&&(BOAT.shotT>1.6||o>30))l="chase"
else if(l==="chase"&&BOAT.shotT>2.4)l=GFX==="lite"?"bank":"heli"
else if(l==="heli"&&BOAT.shotT>2.6)l="bank"
else if(l==="bank"&&BOAT.shotT>2.6)l="chase"
if(l!==BOAT.shot&&l==="bank")BOAT.fixX=Math.min(BOAT_FIN-20,o+20+n*1.4)
sceneCut(BOAT,l)
BOAT.shotT+=t
var f=BOAT.shotT,u=45,d=false,p=0,h=0,m=BOAT_LZ
switch(l){case"tree":{var v=Math.min(2,f*.4)
_btw.set(-c.len-12+v,3.3,3.4)
_btt.set(18,.9,2.2)
u=48
break}case"launch":_btw.set(10,1.2,m+14)
_btt.set(o-c.len*.5,.8,m*.3)
u=44
break
case"chase":d=true
p=o
_btw.set(-14-n*.04,3.4+n*.02,m+3.5)
_btt.set(18,1.2,-1)
u=48
h=4
break
case"heli":d=true
p=o
_btw.set(-6,22,m+40)
_btt.set(14,0,-2)
u=40
h=2.5
break
case"bank":_btw.set(BOAT.fixX,2.2,52)
_btt.set(o-c.len*.5,1,0)
u=34
break
case"finish":_btw.set(BOAT_FIN+28,2.4,m+20)
_btt.set(i-6,1.2,0)
u=36
break
case"tower":_btw.set(BOAT_FIN+4,16.5,64)
_btt.set(i-4,0,0)
u=34
break
case"stop":{var T=Math.min(4,f*.35)
_btw.set(o-18+T,5-T*.3,m+16)
_btt.set(o+4,1,0)
u=38
break}}if(d){if(BOAT.snap||!BOAT.relOn){_btr.copy(_btw)
_btrt.copy(_btt)}else{var x=1-Math.exp(-h*t)
_btr.lerp(_btw,x)
_btrt.lerp(_btt,x)}_btw.copy(_btr)
_btt.copy(_btrt)
_btw.x+=p
_btt.x+=p
BOAT.relOn=true}else BOAT.relOn=false
if(BOAT.snap){BOAT.fov=u
BOAT.snap=false
BOAT.camTgt.copy(_btt)}else BOAT.fov+=(u-BOAT.fov)*(1-Math.exp(-6*t))
BOAT.camPos.copy(_btw)
if(d)BOAT.camTgt.copy(_btt)
else BOAT.camTgt.lerp(_btt,1-Math.exp(-7*t))
BOAT.shake*=Math.exp(-t*3.5)
BOAT.camPos.y=Math.max(.6,BOAT.camPos.y)
bandLens(camAim(BOAT,.3))}function boatComposer(){if(BOAT.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(BOAT.composer)
if(!a){try{var r=ultraRenderPass(BOAT.scene,BOAT.cam,"boat")
a=ultraComposerMark(fxComposer(r))
var o=fxBloom(.25,.4,.92)
a.addPass(o)
BOAT.bloom=o
fxFinish(a,o)
BOAT.composer=a
BOAT.cSize=""}catch(e){BOAT.composer=false
return null}}var s=e.x+"x"+e.y+"@"+t
if(BOAT.cSize!==s){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
BOAT.cSize=s}return a}var BOAT_UNSEEN={truck:1,trailer:1,rig:1,canopy:1,concession:1,loo:1,ambulance:1,elevator:1,reeds:1}
function boatMirror(e){for(var t in BOAT.boats){var a=BOAT.boats[t].userData
if(a.twin)a.pivot.children.forEach(function(t){t.visible=t===a.twin===e})}}function boatRender(){var e=BOAT.scene,t=BOAT.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?boatComposer():null
var r=a?BOAT.horLin:BOAT.horLin.clone().convertLinearToSRGB()
e.fog.color.copy(r)
BOAT.sky.position.copy(t.position)
BOAT.wMat.uniforms.uFog.value.copy(BOAT.horLin);[BOAT.fx,BOAT.fxMist].forEach(function(e){if(e)e.mat.uniforms.uFog.value.copy(BOAT.horLin)});[BOAT.wakeMe,BOAT.wakeOpp].forEach(function(e){e.material.uniforms.uFog.value.copy(BOAT.horLin)})
var o=renderer.toneMappingExposure
renderer.toneMappingExposure=BOAT.exposure
var s=renderer.info,n=s.autoReset
s.autoReset=false
s.reset()
if(ULT()){boatMirror(true)
SKYC.mir=true
ultraBoatReflect(e,t,BOAT.water,[BOAT.wakeMe,BOAT.wakeOpp].concat(BOAT.kit.kit.filter(function(e){return BOAT_UNSEEN[e.userData.part]})))
SKYC.mir=false
boatMirror(false)}if(a)a.render()
else renderer.render(e,t)
BOAT.stats={calls:s.render.calls,tris:s.render.triangles,tier:GFX,shot:BOAT.shot,parts:BOAT.fx.P.length+(BOAT.fxMist?BOAT.fxMist.P.length:0)}
s.autoReset=n
renderer.toneMappingExposure=o}function boatReset(){[BOAT.fx,BOAT.fxMist].forEach(function(e){if(e)e.clear()})
BOAT.shot=null
BOAT.prev={}
BOAT.shake=0
BOAT.cheer=0
BOAT.skip=false
BOAT.doneT=0
BOAT.boardSet={}
for(var e in BOAT.boats){var t=BOAT.boats[e].userData
t.wake.length=0
t.wakeX=-1e9
t.flip=0
t.yaw=0
t.bow=0
t.bv=0
t.y=0}if(BOAT.wakeMe){BOAT.wakeMe.geometry.setDrawRange(0,0)
BOAT.wakeOpp.geometry.setDrawRange(0,0)}if(BOAT.boards)BOAT.boards.forEach(function(e){boatBoardDraw(e.tex,null,null)})
if(BOAT.crowd&&BOAT.crowd.live){BOAT.cheer=0
boatCrowd(0)}}function boatGet(e,t,a){var r=e+":"+t+":"+a,o=BOAT.boats[r],s=SCB.n+GFX
if(!o||o.userData.tag!==s){var n=boatModel(e,t),i=o&&o.userData
n.userData.tag=s
if(i){["wake","wakeX","flip","yaw","bow","bv","roll","y"].forEach(function(e){n.userData[e]=i[e]})
BOAT.scene.remove(o)
o.traverse(function(e){if(e.isMesh)e.geometry.dispose()})}BOAT.boats[r]=o=n
BOAT.scene.add(o)}return o}function boatUpdate(e,t){if(!BOAT.built)buildBoatScene()
BOAT.t+=t
if(BOAT.tier!==GFX){var a=GFX==="lite"
if(!a&&!BOAT.fxMist){BOAT.fxMist=new StripFx(GFX==="ultra"?500:300,"smoke",stripPuffTex(),{flip:1})
BOAT.scene.add(BOAT.fxMist.mesh)}BOAT.wMat=null}if(!BOAT.wMat){BOAT.wMat=boatWaterMat(GFX==="lite")
BOAT.water.material=BOAT.wMat
BOAT.night=null}boatSetLight(!!e.night)
var r=e.phase||"tree",o=BOAT_LOOK[e.cls]?e.cls:"outboard",s=e.me||{},n=e.opp||{}
if(r==="tree"&&BOAT.prev.phase&&BOAT.prev.phase!=="tree")boatReset()
var i=boatGet(o,s.color!=null?s.color:16742938,"me"),l=boatGet(o,n.color!=null?n.color:1918855,"opp")
for(var c in BOAT.boats)BOAT.boats[c].visible=BOAT.boats[c]===i||BOAT.boats[c]===l
BOAT.me=i
BOAT.opp=l
if(r==="done")BOAT.doneT+=t
var f=e.water||{}
BOAT.wMat.uniforms.uT.value=BOAT.t
BOAT.wMat.uniforms.uChop.value=clamp(+f.chop||0,0,1)
BOAT_WIND.set(-1.5-(+f.wind||0)*.6,0,.5)
boatPose(i,s,BOAT_LZ,t,r!=="tree")
boatPose(l,n,-BOAT_LZ,t,r!=="tree")
if(r!=="tree"){boatSpray(i,s,t)
boatSpray(l,n,t)}BOAT.fx.step(t,BOAT_WIND)
if(BOAT.fxMist)BOAT.fxMist.step(t,BOAT_WIND)
boatWakeStep(i,BOAT.wakeMe,(+s.x||0)-i.userData.L.len,BOAT_LZ,+s.v||0,i.userData.L.beam,r!=="tree")
boatWakeStep(l,BOAT.wakeOpp,(+n.x||0)-l.userData.L.len,-BOAT_LZ,+n.v||0,l.userData.L.beam,r!=="tree")
var u=e.tree||{},d=function(e,t){e.forEach(function(e,a){e.material.color.copy(t[a]?e.userData.on:e.userData.off)})}
if(BOAT.lamps){var p=function(e){return[u.pre,u.stage,u.amb>=1&&!u.green,u.amb>=2&&!u.green,u.amb>=3&&!u.green,u.green&&!e,e]}
d(BOAT.lamps.me,p(u.redMe))
d(BOAT.lamps.opp,p(u.redOpp))}BOAT.boardSet=BOAT.boardSet||{}
if(e.meEt!=null&&!BOAT.boardSet.me){BOAT.boardSet.me=1
boatBoardDraw(BOAT.boards[0].tex,e.meEt,e.meMph)
BOAT.cheer=Math.max(BOAT.cheer,1.6)
BOAT.shake=Math.max(BOAT.shake,.1)}if(e.oppEt!=null&&!BOAT.boardSet.opp){BOAT.boardSet.opp=1
boatBoardDraw(BOAT.boards[1].tex,e.oppEt,e.oppMph)}if(e.won===true&&!BOAT.prev.won)BOAT.cheer=2.4
if(r==="run"&&BOAT.prev.phase==="tree"){BOAT.shake=.15
BOAT.cheer=Math.max(BOAT.cheer,.8)}boatBuoys(BOAT.t)
boatCrowd(t)
boatDirect(e,t)
var h=_btA.copy(BOAT.camPos).lerp(BOAT.camTgt,.6)
h.y=0
BOAT.sun.position.copy(h).addScaledVector(BOAT.sunDir,150)
BOAT.sun.target.position.copy(h)
BOAT.sun.target.updateMatrixWorld()
BOAT.prev={phase:r,won:e.won===true}}var ROAD_W=12,_rA=new THREE.Vector3,_rB=new THREE.Vector3,_rC=new THREE.Vector3,_rW=new THREE.Vector3(.6,0,-.4)
var ROAD_GLSL_GROUND=["vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(p-cameraPosition.xz); float fine=1.0-smoothstep(30.0,160.0,d), mid=1.0-smoothstep(150.0,1100.0,d);","  float mow=step(0.5,fract((p.x*0.7+p.y*0.7)/9.0));","  vec3 grass=vec3(0.10,0.155,0.052)*(0.82+0.32*sn(p*0.05))*(1.0+(mow-0.5)*0.18*mid)*(0.9+0.2*sn(p*1.9)*fine);","  grass*=bkGrass(p,0.85);","  float inf=1.0-smoothstep(uR,uR+60.0,max(abs(p.x)-uHx,abs(p.y)-uHy)+uR);","  vec2 q=(p+vec2(402.0,402.0))/805.0; vec2 cell=floor(q); float h=sh(cell+23.0);","  vec3 fc= h<0.22?vec3(0.40,0.30,0.11): h<0.40?vec3(0.50,0.42,0.03): h<0.56?vec3(0.11,0.17,0.05): h<0.72?vec3(0.30,0.23,0.12): h<0.86?vec3(0.18,0.13,0.08):vec3(0.16,0.19,0.08);","  float dir=step(0.5,sh(cell+3.0)); fc*=0.9+0.14*(0.5+0.5*sin(mix(p.x,p.y,dir)*1.3))*mid+0.22*(sn(p*0.006+cell*7.0)-0.5);","  vec2 rp=abs(fract((p+vec2(402.0,402.0))/1609.0+0.5)-0.5)*1609.0; fc=mix(fc,vec3(0.34,0.30,0.24),1.0-smoothstep(4.0,7.0,min(rp.x,rp.y)));","#if STRIP_TIER>=1","  float gh; vec3 gm=sfGrassFx(p,gh); grass*=gm; fc*=mix(vec3(1.0),gm,0.55); gH=gh; gHK=1.0;","#endif","  vec3 c=mix(fc,grass,inf); rough=0.96; return c; }"].join("\n")
var ROAD_GLSL_ASPH=["vec3 stripSurf(vec3 w, out float rough){ rough=0.88; gMacroK=0.55; float h; vec3 v=sfAsphFx(w.xz,1.0,h);","  float rub=smoothstep(0.55,0.8,sn(w.xz*vec2(0.5,0.09)+3.0)); v*=1.0-0.1*rub; rough=mix(rough,0.8,rub); gH=h; gHK=1.0; return v; }"].join("\n")
var ROAD_GLSL_KERB=["vec3 stripSurf(vec3 w, out float rough){ rough=0.7; gMacroK=0.3; vec2 p=w.xz; float g1=sn(p*23.0), g2=sn(p*79.0), fa=aaf(0.043), fb=aaf(0.0127);","  float chip=smoothstep(0.7,0.9,sn(p*7.0+2.0)); float scuff=smoothstep(0.5,0.85,sn(p*vec2(0.8,2.6)+5.0));","  gH=0.0032*g1*fa+0.0018*g2*fb-0.004*chip; gHK=1.0;","  return vec3(1.0+0.14*(g1-0.5)*fa+0.14*(g2-0.5)*fb)*(1.0-0.32*scuff)*(1.0-0.18*chip); }"].join("\n")
var ROAD_GLSL_GRAV=["vec3 stripSurf(vec3 w, out float rough){ rough=1.0; gMacroK=0.5; float h; vec3 v=sfGravelFx(w.xz,h); float rake=0.5+0.5*sin(dot(w.xz,vec2(0.4,0.9))*1.6+4.0*sn(w.xz*0.3));","  gH=h+0.012*rake*aaf(0.2); gHK=1.0; return v*(1.0+0.1*(rake-0.5)); }"].join("\n")
var ROAD_GLSL_VERGE=["vec3 stripSurf(vec3 w, out float rough){ rough=0.92; gMacroK=0.7; float h; vec3 v=sfAsphFx(w.xz*0.8,0.5,h); gH=h; gHK=1.0; return v; }"].join("\n")
function roadAsphaltTex(){var e=newCanvas(256,512),t=e.getContext("2d"),a=t.createImageData(256,512),r=a.data
for(var o=0;o<512;o++)for(var s=0;s<256;s++){var n=fbm(s/256,o/512,4,6,3)*.6+hashi(s,o,7)*.4,i=(o*256+s)*4,l=Math.abs(s/255-.5)*2
var c=Math.exp(-Math.pow((l-.42)/.16,2))*.35+Math.exp(-Math.pow(l/.2,2))*.12,f=44+44*n-c*26
r[i]=f
r[i+1]=f+1
r[i+2]=f+4
r[i+3]=255}t.putImageData(a,0,0)
t.fillStyle="rgba(236,234,226,0.92)"
t.fillRect(5,0,7,512)
t.fillRect(244,0,7,512)
return tex(e,true)}function roadKerbTex(){var e=newCanvas(64,128),t=e.getContext("2d")
for(var a=0;a<4;a++){t.fillStyle=a&1?"#f0ede4":"#c8261c"
t.fillRect(0,a*32,64,32)}t.fillStyle="rgba(0,0,0,0.18)"
t.fillRect(0,0,6,128)
return tex(e,true)}function roadGravelTex(){var e=newCanvas(128,128),t=e.getContext("2d"),a=t.createImageData(128,128),r=a.data
for(var o=0;o<128;o++)for(var s=0;s<128;s++){var n=hashi(s,o,11)*.6+fbm(s/128,o/128,3,5,9)*.4,i=(o*128+s)*4
r[i]=150+70*n
r[i+1]=132+62*n
r[i+2]=100+50*n
r[i+3]=255}t.putImageData(a,0,0)
var l=new THREE.CanvasTexture(e)
l.encoding=THREE.sRGBEncoding
l.wrapS=l.wrapT=THREE.RepeatWrapping
return l}function roadAtlas(e){var t=newCanvas(1024,512),a=t.getContext("2d"),r="'Chakra Petch','Arial Narrow',Arial,sans-serif"
function o(e,t,o,s,n,i,l,c,f){a.fillStyle=n
a.fillRect(e,t,o,s)
a.fillStyle=i
a.font="700 "+c+"px "+r
a.textAlign="center"
a.textBaseline="middle"
a.fillText(l,e+o/2,t+s/2+2)
if(f){a.fillStyle=f
a.fillRect(e,t+s-7,o,5)}}o(0,0,1024,96,"#f1ede2","#1d4787",String(e).toUpperCase(),62,"#d97757")
o(0,98,340,64,"#1d4787","#f4f1e8","SECTION LINE",42,"#d9a52b")
o(342,98,340,64,"#e5701f","#141414","COULEE FUELS",42,"#141414")
o(684,98,340,64,"#131416","#f2c22c","NORTHWIND TYRE",40,"#f2c22c")
o(0,164,340,64,"#2c6b3a","#f4f1e8","HALCYON GT",42)
o(342,164,340,64,"#141413","#d97757","PRAIRIE ENGINE WORKS",30,"#d97757")
o(684,164,340,64,"#b7261d","#f4f1e8","PRAIRIE FIRE",40)
for(var s=0;s<64;s++)for(var n=0;n<4;n++){a.fillStyle=s+n&1?"#111":"#f2f2f2"
a.fillRect(s*16,232+n*16,16,16)}o(0,300,256,96,"#141413","#f4efe2","PIT",64,"#d97757")
o(258,300,256,96,"#f4efe2","#c8261c","3",80)
o(514,300,256,96,"#f4efe2","#c8261c","2",80)
o(770,300,254,96,"#f4efe2","#c8261c","1",80)
a.fillStyle="#0e1418"
a.fillRect(0,400,1024,110)
for(s=0;s<16;s++){a.fillStyle="#26343d"
a.fillRect(s*64+4,404,56,102)
a.fillStyle="rgba(170,200,220,0.25)"
a.fillRect(s*64+6,406,20,98)}var i=new THREE.CanvasTexture(t)
i.encoding=THREE.sRGBEncoding
i.anisotropy=MAXANISO
return i}var ROAD_UV={name:[0,1-96/512,1,1],ban:[[0,1-162/512,340/1024,1-98/512],[342/1024,1-162/512,682/1024,1-98/512],[684/1024,1-162/512,1,1-98/512],[0,1-228/512,340/1024,1-164/512],[342/1024,1-228/512,682/1024,1-164/512],[684/1024,1-228/512,1,1-164/512]],cheq:[0,1-296/512,1,1-232/512],pit:[0,1-396/512,.25,1-300/512],brd:function(e){return[(258+e*256)/1024,1-396/512,(258+e*256+254)/1024,1-300/512]},win:[0,1-510/512,1,1-400/512]}
function roadRibbon(e,t,a,r,o,s,n,i){var l=e.N,c=i?l+1:((a-t)%l+l)%l+1,f=new Float32Array(c*6),u=new Float32Array(c*6),d=new Float32Array(c*4),p=[],h
for(h=0;h<c;h++){var m=(t+h)%l,v=e.h[m],T=-Math.sin(v),x=Math.cos(v),E=e.x[m],b=e.y[m]
var _=typeof r==="function"?r(m):r,g=typeof o==="function"?o(m):o
f[h*6]=E+T*_
f[h*6+1]=s
f[h*6+2]=-(b+x*_)
f[h*6+3]=E+T*g
f[h*6+4]=s
f[h*6+5]=-(b+x*g)
u[h*6+1]=1
u[h*6+4]=1
var R=h*e.ds/n
d[h*4]=0
d[h*4+1]=R
d[h*4+2]=1
d[h*4+3]=R
if(h<c-1){var w=h*2,S=w+1,M=w+2,y=w+3
if(g<_)p.push(w,S,M,S,y,M)
else p.push(w,M,S,S,M,y)}}var A=new THREE.BufferGeometry
A.setAttribute("position",new THREE.BufferAttribute(f,3))
A.setAttribute("normal",new THREE.BufferAttribute(u,3))
A.setAttribute("uv",new THREE.BufferAttribute(d,2))
A.setIndex(p)
A.computeBoundingSphere()
return A}function roadPt(e,t,a,r,o){var s=e.N,n=Math.floor(t),i=t-n,l=(n%s+s)%s,c=(l+1)%s,f=lerp(e.x[l],e.x[c],i),u=lerp(e.y[l],e.y[c],i),d=e.h[l]+((e.h[c]-e.h[l]+PI*3)%TAU-PI)*i
return o.set(f-Math.sin(d)*a,r,-(u+Math.cos(d)*a))}function roadHd(e,t){var a=e.N,r=Math.floor(t),o=t-r,s=(r%a+a)%a,n=(s+1)%a
return e.h[s]+((e.h[n]-e.h[s]+PI*3)%TAU-PI)*o}function roadStreetScenery(e,t,a,r,o,s,n){var i=e.kit,l=a.N,c=a.ds,f=ROAD_W/2,u,d,p=13223094,h=1710620,m=e.bld=[],v=e.scene,T=e.mats
var x=function(e,t){var r=a.k[e%l]
return t*r>0?Math.sign(t)*Math.min(Math.abs(t),.9/Math.abs(r)):t}
var E=function(e){var t=e>l/2?e-l:e
return t>=r-12&&t<=o+12}
for(d=-1;d<=1;d+=2){var b=new THREE.Mesh(roadRibbon(a,0,0,function(e){return x(e,d*(f+1.5))},function(e){return x(e,d*(f+9))},.02,20,true),T.verge)
b.receiveShadow=true
v.add(b)}var _=n?3:2
for(u=0;u<l;u+=_){if(E(u))continue
var g=a.h[u],R=Math.abs(a.k[u])>1/260
for(d=-1;d<=1;d+=2){var w=x(u,d*(f+3)),S=R&&d*a.k[u]<0
roadPt(a,u,w,0,_rA)
i.wall(_rA.x,.5,_rA.z,_*c+.4,1,.5,g)
if(S){roadPt(a,u,w-d*.4,0,_rB)
t.box("solid",_rB.x,.36,_rB.z,_*c+.2,.62,.4,u/_%2?h:2829616,g)}if(u/_%4===0){roadPt(a,u,w-d*.55,0,_rB)
t.add("sign","plane",[_rB.x,.62,_rB.z],[4.6,.5,1],16777215,[0,g+(d<0?PI:0),0],ROAD_UV.ban[(u/_/4|0)%6])}}}var M=[9062968,12166522,10132116,14209212,8219224,10769727],y=[3948356,5921370,4867652],A,P,L=0,H=0,B=n?46:140,I=Math.max(a.size[0],a.size[1])
for(A=-a.size[0]/2-110;A<=a.size[0]/2+110&&H<B;A+=44){for(P=-a.size[1]/2-110;P<=a.size[1]/2+110&&H<B;P+=44){L++
var O=s(L*3.17),G=s(L*5.41+1),k=s(L*7.93+2),C=s(L*2.71+3)
var F=O>.94,D=F?24:18+G*14,V=F?16:18+k*14,z=6+C*C*14,U=A+(G-.5)*8,N=P+(k-.5)*8,X=Math.hypot(D,V)/2,W=O>.22
for(var K=0;W&&K<l;K+=2){var Y=a.x[K]-U,q=-a.y[K]-N,j=X+(E(K)?44:20)
if(Y*Y+q*q<j*j)W=false}if(!W)continue
H++
m.push([U,N,D/2,V/2])
if(F){i.place("elevator",U-3,0,N,0,{c1:C>.5?9318179:12166522,s:[.66,.66,.66]})
continue}t.box("solid",U,z/2,N,D,z,V,M[Math.floor(O*M.length*1.3)%M.length])
if(G>.5)t.add("solid","prism",[U,z,N],[D+.4,2+k*2.5,V+.4],y[Math.floor(C*3)%3])
else t.box("solid",U,z+.15,N,D+.6,.3,V+.6,y[Math.floor(C*3)%3])
if(z>8){var Z=z*.55,Q=Math.min(z*.5,5)
t.add("sign","plane",[U,Z,N+V/2+.06],[D*.92,Q,1],16777215,[0,0,0],ROAD_UV.win)
t.add("sign","plane",[U,Z,N-V/2-.06],[D*.92,Q,1],16777215,[0,PI,0],ROAD_UV.win)}}}}function buildRoadWorld(e){var t={T:e,scene:new THREE.Scene,mats:{},stations:[]},a=t.scene,r=GFX==="lite",o=t.mats,s=e.N,n=e.ds,i=ROAD_W/2,l,c,f
var u=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
var d=e.id==="street"
var p=new THREE.HemisphereLight(13622512,5921340,.22)
a.add(p)
t.hemi=p
var h=new THREE.DirectionalLight(16770756,1.45)
h.shadow.mapSize.set(2048,2048)
var m=h.shadow.camera
m.left=-30
m.right=30
m.top=30
m.bottom=-30
m.near=1
m.far=300
h.shadow.bias=-6e-4
h.shadow.normalBias=.03
a.add(h)
a.add(h.target)
t.sun=h
var v=new THREE.Mesh(new THREE.SphereGeometry(3e3,40,20),stripSkyMat())
v.frustumCulled=false
stripSkyLate(v)
a.add(v)
t.sky=v
a.fog=new THREE.Fog(16777215,300,3200)
t.fog=a.fog
var T=stripSurfMat(ROAD_GLSL_GROUND.replace(/uR/g,"60.0").replace(/uHx/g,(e.size[0]/2+90).toFixed(1)).replace(/uHy/g,(e.size[1]/2+90).toFixed(1)))
T.customProgramCacheKey=function(){return"road_ground_"+e.id}
var x=new THREE.Mesh(new THREE.PlaneGeometry(9e3,9e3,24,24),T)
x.rotation.x=-PI/2
x.position.y=-.05
x.receiveShadow=true
a.add(x)
o.asph=stripMapMat(new THREE.MeshStandardMaterial({map:roadAsphaltTex(),roughness:.88,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),ROAD_GLSL_ASPH,"road_asph",.8)
o.kerb=stripMapMat(new THREE.MeshStandardMaterial({map:roadKerbTex(),roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),ROAD_GLSL_KERB,"road_kerb")
o.grav=stripMapMat(new THREE.MeshStandardMaterial({map:roadGravelTex(),roughness:1,color:14208180,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),ROAD_GLSL_GRAV,"road_grav")
o.verge=stripMapMat(new THREE.MeshStandardMaterial({color:5922142,roughness:.92,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),ROAD_GLSL_VERGE,"road_verge",.6)
o.sign=new THREE.MeshStandardMaterial({map:roadAtlas(e.n),roughness:.72})
o.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
o.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.65})
o.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:7829367})
var E=new THREE.Mesh(roadRibbon(e,0,0,i,-i,.02,20,true),o.asph)
E.receiveShadow=true
a.add(E)
o.asph.map.repeat.set(1,1)
var b=[],_=false,g=0
for(l=0;l<=s;l++){var R=l<s&&Math.abs(e.k[l])>1/260
if(R&&!_){_=true
g=l}else if(!R&&_){_=false
b.push([g,l-1])}}if(b.length>1&&b[0][0]===0&&b[b.length-1][1]===s-1){b[0][0]=b[b.length-1][0]-s
b.pop()}t.runs=b
b.forEach(function(t){var r=t[0]-4,l=t[1]+4,c=((t[0]+t[1]>>1)%s+s)%s,f=Math.sign(e.k[c])||1,u=(r+s)%s,p=(l+s)%s
var h=new THREE.Mesh(roadRibbon(e,u,p,f*i,f*(i+1.3),.035,4,false),o.kerb)
h.receiveShadow=true
a.add(h)
var m=new THREE.Mesh(roadRibbon(e,u,p,-f*i,-f*(i+1.5),.035,4,false),o.kerb)
m.receiveShadow=true
a.add(m)
var v=l-r,T=(r-2+s)%s,x=(l+Math.round(36/n)+s)%s,E=1/Math.abs(e.k[c]||1/100),b=clamp(9+260/E,10,22)
var _=function(e){var t=((e-T)%s+s)%s,a=((x-T)%s+s)%s,r=Math.min(1,t/6,(a-t)/10)
return-f*(i+1.5+.2+b*clamp(r,.15,1))}
if(!d){var g=new THREE.Mesh(roadRibbon(e,T,x,-f*(i+1.6),_,.015,8,false),o.grav)
g.receiveShadow=true
a.add(g)}t.sg=f
t.ga=T
t.gb=x
t.gw=d?1:b
t.R=E
t.len=v})
var w=new THREE.Mesh(roadRibbon(e,s-1,0,i,-i,.04,1,false),new THREE.MeshStandardMaterial({map:o.sign.map,roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4}));(function(){var e=w.geometry.attributes.uv
var t=ROAD_UV.cheq
for(var a=0;a<e.count;a++){e.setXY(a,lerp(t[0],t[2],e.getX(a)),lerp(t[1],t[3],e.getY(a)>0?1:0))}e.needsUpdate=true})()
a.add(w)
var S=t.kit=new VenueSet(a),M=new StripBatch,y=13223094,A=9278102,P=2763823,L=1710620
S.paint=roadFloodPatch
b.forEach(function(a,r){var o=((a.gb-a.ga)%s+s)%s
for(f=0;!d&&f<=o;f+=2){var l=(a.ga+f)%s,c=Math.min(1,f/6,(o-f)/10),u=-a.sg*(i+1.9+a.gw*clamp(c,.15,1)+.6),p=e.h[l]
roadPt(e,l,u,0,_rA)
var h=-Math.sin(p)*a.sg,m=-Math.cos(p)*a.sg,v=p+(a.sg>0?PI:0)
S.wall(_rA.x,.45,_rA.z,5.3,.9,.5,p)
S.B.box("solid",_rA.x+h*.32,.38,_rA.z+m*.32,5.3,.62,.36,f%4?L:2829616,p)
S.put("tyrewall",_rA.x+h*.24,0,_rA.z+m*.24,v,{c1:f%8?15131610:12002845})
if(f%4===0){var T=ROAD_UV.ban[(r+f/4)%6]
S.B.add("sign","plane",[_rA.x+h*.52,.62,_rA.z+m*.52],[4.6,.5,1],16777215,[0,v,0],T)
S.N.add("sign","plane",[_rA.x+h*.7,.5,_rA.z+m*.7],[4.6,.5,1],16777215,[0,v,0],T)}}if(a.R<70){var x=(a.ga+s)%s;[150,100,50].forEach(function(t,r){var o=((x-Math.round(t/n))%s+s)%s,l=e.h[o],c=-a.sg*(i+3.2)
roadPt(e,o,c,0,_rA)
M.add("metal","cyl6",[_rA.x,.6,_rA.z],[.08,1.2,.08],A)
M.add("sign","plane",[_rA.x,1.35,_rA.z],[.9,.6,1],16777215,[0,l-PI/2,0],ROAD_UV.brd(r))})}t.stations.push({i:((a[0]+a[1]>>1)+s)%s,d:-a.sg*(i+1.9+a.gw+9),y:3.2+r%3*1.4})})
var H=0,B=0
while(Math.abs(e.k[(H-1+s)%s])<1e-6&&H>-s/2)H--
while(Math.abs(e.k[(B+1)%s])<1e-6&&B<s/2)B++
t.pit=[H,B]
var I=H+8,O=B-8
var G=new THREE.Mesh(roadRibbon(e,(I+s)%s,(O+s)%s,-(i+4),-(i+16),.02,20,false),o.verge)
G.receiveShadow=true
a.add(G)
for(f=I;f<=O;f+=2){var k=(f+s)%s,C=e.h[k]
roadPt(e,k,-(i+3.2),0,_rA)
S.wall(_rA.x,.55,_rA.z,5.2,1.1,.5,C)
if(f%6===0)M.add("sign","plane",[_rA.x-Math.sin(C)*.26,.62,_rA.z-Math.cos(C)*.26],[4.6,.6,1],16777215,[0,C+PI,0],ROAD_UV.ban[(f/6|0)%6])}var F=[1918855,12002845,2911034,14263595,3817028],D=H+16,V=Math.min(B-30,H+16+Math.round(220/n))
var z=Math.round(12/n),U=0
for(f=D;f<V;f+=z,U++){var N=(f+s)%s,X=e.h[N]
roadPt(e,N+2.4,-(i+23),0,_rA)
S.B.box("solid",_rA.x,3.2,_rA.z,11.6,6.4,13,15196886,X)
roadPt(e,N+2.4,-(i+16.45),0,_rB)
S.B.box("solid",_rB.x,2.2,_rB.z,9.4,4.4,.1,f%2?2830133:3817544,X)
S.B.box("solid",_rA.x,6.55,_rA.z,12,.3,14,3948356,X)
roadPt(e,N+2.4,-(i+16.2),0,_rC)
S.B.box("lamp",_rC.x,4.55,_rC.z,9.2,.16,.16,16773328,X)
for(c=0;c<2;c++)S.put("garage",_rB.x+Math.cos(X)*c*6,0,_rB.z-Math.sin(X)*c*6,X+PI,{c1:F[(U>>1)%5],cast:true})
if(U%3===1&&Math.abs(f-6)*n>18){roadPt(e,N+2.4,-(i+34),0,_rA)
S.place("rig",_rA.x,0,_rA.z,X+(U%2?PI:0),{c1:F[U%5],c2:1776928})}}roadPt(e,6,-(i+30),0,_rA)
S.place("tower",_rA.x,0,_rA.z,e.h[6]+PI)
roadPt(e,6,-(i+18.4),0,_rB)
M.add("sign","plane",[_rB.x,8.7,_rB.z],[9,2.6,1],16777215,[0,e.h[6]+PI,0],ROAD_UV.win)
M.add("sign","plane",[_rB.x,10.5,_rB.z],[9,.85,1],16777215,[0,e.h[6]+PI,0],ROAD_UV.name)
roadPt(e,6,-(i+18.5),0,_rB)
M.box("metal",_rB.x,9.1,_rB.z,9.3,3.8,.12,P,e.h[6])
roadPt(e,D-6,-(i+16.5),0,_rA)
M.add("sign","plane",[_rA.x,3.4,_rA.z],[3,1.1,1],16777215,[0,e.h[(D-6+s)%s]+PI,0],ROAD_UV.pit);(function(){var t=e.h[0],a=ROAD_W+4
for(var r=-1;r<=1;r+=2){roadPt(e,0,r*(i+1.6),0,_rA)
M.add("metal","box",[_rA.x,3.6,_rA.z],[.45,7.2,.45],A,[0,t,0])
for(var o=0;o<9;o++)M.add("metal","box",[_rA.x,.8*o+.4,_rA.z],[.56,.06,.56],12172996,[0,t,0])}roadPt(e,0,0,0,_rA)
M.add("metal","box",[_rA.x,6.9,_rA.z],[.7,1.1,a],P,[0,t,0])
M.add("sign","plane",[_rA.x-Math.cos(t)*.37,6.9,_rA.z+Math.sin(t)*.37],[a-.6,1,1],16777215,[0,t-PI/2,0],ROAD_UV.name)
M.add("sign","plane",[_rA.x+Math.cos(t)*.37,6.9,_rA.z-Math.sin(t)*.37],[a-.6,1,1],16777215,[0,t+PI/2,0],ROAD_UV.name)
for(var s=0;s<5;s++){roadPt(e,0,-2.6+s*1.3,0,_rB)
M.add("lamp","box",[_rB.x-Math.cos(t)*.4,6.2,_rB.z+Math.sin(t)*.4],[.1,.42,.42],16722456,[0,t,0])}})()
var W=[]
for(f=Math.max(H+20,-Math.round(260/n));f<Math.min(B-20,Math.round(160/n));f+=Math.round(44/n))W.push(f)
t.standAt=W.length?(W[0]+W[W.length-1])/2:0
t.t=t.cheer=0
var K=[]
W.forEach(function(t,a){var o=(t+s)%s,l=e.h[o]
roadPt(e,o,i+9,0,_rA)
vkStand(S,{x:_rA.x-Math.cos(l)*VK_BAY,z:_rA.z+Math.sin(l)*VK_BAY,ry:l,n:2,rng:function(e){return u(e+a*5.3)},empty:r?.65:ULT()?.12:.4}).forEach(function(e){K.push(e)})
if(a){roadPt(e,o-22/n,i+11,0,_rB)
var c=a%2
S.place(c?"concession":"loo",_rB.x,0,_rB.z,l,{c1:F[a%5],c2:15855074,s:c?[.95,1,1]:null})}roadPt(e,o,i+8.3,0,_rB)
M.add("sign","plane",[_rB.x,.6,_rB.z],[20,.55,1],16777215,[0,l,0],ROAD_UV.ban[a%6])})
var Y=[]
for(f=H+6;f<=B-6;f+=4){var q=(f+s)%s
roadPt(e,q,i+3.5,0,_rA)
M.box("metal",_rA.x,1.8,_rA.z,.1,3.6,.1,A,e.h[q])
S.wall(_rA.x,.5,_rA.z,10.2,1,.45,e.h[q])
Y.push([_rA.x,1,_rA.z])}S.fence(Y,2.6)
for(f=H+ROAD_FLOOD.end;f<=B-ROAD_FLOOD.end;f+=ROAD_FLOOD.step){var j=(f+s)%s,Z=e.h[j]
for(var Q=-1;Q<=1;Q+=2){roadPt(e,j,Q>0?ROAD_FLOOD.dL:ROAD_FLOOD.dR,0,_rA)
vkLight(S,"mast",_rA.x,_rA.z,Z+(Q>0?0:PI),13.8)}}if(d)roadStreetScenery(t,M,e,H,B,u,r)
var J=Math.max(e.size[0],e.size[1])/2
S.place("elevator",J+180,0,-J*.4,.3,{c1:9318179,s:[1.2,1.2,1.2]})
S.place("elevator",J+216,0,-J*.4-12,.3,{c1:12166522})
S.place("barn",-J-140,0,J*.5,.5,{c1:10104354})
S.close(o)
M.build("solid",o.solid,!r,a)
M.build("metal",o.metal,!r,a)
M.build("lamp",o.lamp,false,a)
M.build("sign",o.sign,false,a)
if(K.length)t.crowd=venueCrowd(a,K,u,false)
roadFloodRow(t,e)
a.traverse(function(e){if(e.isMesh)roadFloodPatch(e.material)});(function(){var o=ULT(),n=[],i=r?1100:o?3600:2e3,l=Math.max(e.size[0],e.size[1])*.5+260,c
for(c=0;c<i&&n.length<(r?200:o?1e3:560);c++){var f=(u(c*1.7)-.5)*2*l,d=(u(c*2.9+1)-.5)*2*l,p=true,h=c%3&&n.length?n[n.length-1]:null
if(h){var m=u(c*3.3+2)*TAU,v=4+u(c*2.1+7)*8
f=h[0]+Math.cos(m)*v
d=h[1]+Math.sin(m)*v}for(var T=0;T<s;T+=6){var x=e.x[T]-f,E=-e.y[T]-d
if(x*x+E*E<34*34){p=false
break}}var b=t.bld||[]
for(var _=0;p&&_<b.length;_++){if(Math.abs(f-b[_][0])<b[_][2]+5&&Math.abs(d-b[_][1])<b[_][3]+5)p=false}if(p)n.push([f,d,3.5+u(c+3)*3.5])}sceneTrees(a,n,u,!r)})()
for(f=0;f<s;f+=Math.round(330/n)){if(Math.abs(e.k[f])<1e-6)t.stations.push({i:f,d:(f%2?1:-1)*(i+14),y:2.6})}t.stations.sort(function(e,t){return e.i-t.i})
t.fx=new StripFx(r?160:360,"smoke",stripPuffTex(),r?null:{flip:1})
a.add(t.fx.mesh)
return t}var ROAD_SHAPE={roadster:[.86,.86,.96,24.5,0],hatch:[.84,1.07,.97,25,0],coupe:[1,1,1,26,0],muscle:[1.06,1,1.04,27,0],rally:[.95,1.05,.99,25.5,1],pickup:[1.16,1.26,1.07,31,0],super:[1.02,.84,1.07,27,2]}
var ROAD_PAINT={roadster:12728875,hatch:15263455,coupe:1918855,muscle:2829616,rally:2780597,pickup:9318179,super:16742938}
function roadCarMesh(e){var t=ROAD_SHAPE[e]||ROAD_SHAPE.coupe,a=ROAD_PAINT[e]||10693158,r=SCB.n,o=sc_roadCar(e,a,t[3]),s
if(o){s=o.userData
o.traverse(function(e){if(e.name==="sc_paint")roadFloodPatch(e.material)})
s.roadCh=e
s.bSh=SCB.n
return o}o=stripCar("street",a,t[3])
s=o.userData
s.bSh=r
var n=s.meta,i=s.bodyGroup
i.scale.set(t[0],t[1],t[2])
for(var l=0;l<s.carriers.length;l++){var c=s.carriers[l]
if(!c.userData.rear)c.position.x=n.xr+(n.xf-n.xr)*t[0]
c.position.z*=t[2]}if(t[4]){var f=new THREE.MeshStandardMaterial({color:sc(t[4]>1?1382171:15789540),roughness:.5,metalness:.2}),u=new THREE.Group
var d=new THREE.Mesh(new THREE.BoxGeometry(.34,.04,1.5),f)
d.position.set(-2.12,1.13,0)
d.rotation.z=.12
u.add(d)
for(var p=-1;p<=1;p+=2){var h=new THREE.Mesh(new THREE.BoxGeometry(.1,.22,.03),f)
h.position.set(-2.06,1,p*.48)
u.add(h)}u.children.forEach(function(e){e.castShadow=true})
s.bodyGroup.children[0].add(u)}o.traverse(function(e){if(e.isMesh){e.castShadow=true}})
o.traverse(function(e){if(e.name==="sc_paint")roadFloodPatch(e.material)})
s.roadCh=e
return o}function roadSetNight(e,t){t=!!t
var a=e.tier!==GFX
if(e.night===t&&!a)return
e.night=t
e.tier=GFX
var r=GFX==="lite"
e.sky.material.uniforms.uNight.value=t?1:0
var o=t?STRIP_HOR_N:STRIP_HOR
e.horLin=new THREE.Color(o[0],o[1],o[2])
e.sunDir=t?STRIP_MOON:STRIP_SUN_DAY
e.sun.color.set(t?10466006:16770758)
e.sun.intensity=t?.16:1.95
e.sun.castShadow=!r
e.hemi.intensity=t?.14:.22
e.hemi.color.set(t?3819364:13622512)
e.mats.lamp.color.set(t?16777215:7829367)
if(!r)ultraShadow(e.sun,2048)
e.kit.night(t)
e.scene.environment=stripEnv(t)
e.exposure=t?1.05:.9
if(e.fx){e.fx.mat.uniforms.uAmb.value=t?.42:1
e.fx.mat.uniforms.uFogN.value=e.fog.near
e.fx.mat.uniforms.uFogF.value=e.fog.far}if(a&&e.sun.shadow.map){e.sun.shadow.map.dispose()
e.sun.shadow.map=null}if(!e.head){e.head=new THREE.SpotLight(16773852,0,120,.5,.5,1.4)
e.scene.add(e.head)
e.scene.add(e.head.target)}e.head.intensity=t?3.2:0}var _skyD=new THREE.Vector3,_skyE=new THREE.Vector3,_skyW=new THREE.Vector3(-.95,.06,.3).normalize()
function roadSetSky(e,t,a,r){roadSetNight(e,t>.5)
var o=t.toFixed(3)+"|"+a.toFixed(3)+"|"+GFX+"|"+e.night+"|"+!!r
if(e.skyKey===o)return
e.skyKey=o
var s=e.sky.material.uniforms,n=a*(1-t)
s.uNight.value=t
var i=STRIP_HOR,l=STRIP_HOR_N,c=[.86,.5,.3]
s.uHor.value.set(lerp(i[0],c[0],n),lerp(i[1],c[1],n),lerp(i[2],c[2],n))
_skyE.set(-_skyW.x,_skyW.y,-_skyW.z)
_skyD.copy(STRIP_SUN_DAY).lerp(r?_skyE:_skyW,clamp(a*1.2+t,0,1)).normalize()
s.uSun.value.copy(_skyD)
var f=s.uHor.value
e.horLin=new THREE.Color(lerp(f.x,l[0],t),lerp(f.y,l[1],t),lerp(f.z,l[2],t))
e.sunDir=t>.5?STRIP_MOON:_skyD
e.sun.color.setRGB(lerp(1,1,n),lerp(.89,.62,n),lerp(.74,.4,n))
if(t>.5)e.sun.color.set(10466006)
e.sun.intensity=t>.5?.16+.3*(1-t):1.95*(1-.4*n)*(1-t)+.16*t
e.hemi.intensity=lerp(.22,.14,t)
e.hemi.color.set(t>.5?3819364:13622512)
e.exposure=lerp(.9,1.05,t)
e.mats.lamp.color.set(t>.3?16777215:7829367)
if(e.head)e.head.intensity=t>.3?3.2:0}function roadSkyReset(e){if(!e||e.skyKey==null)return
e.skyKey=null
e.night=null
var t=e.sky.material.uniforms
t.uHor.value.fromArray(STRIP_HOR)
t.uSun.value.copy(STRIP_SUN_DAY)}function roadDirect(e,t,a,r){var o=a.T,s=o.N,n=(e.s||0)/o.ds,i=roadHd(o,n),l=Math.max(0,+e.v||0),c=e.tv?"side":e.cam||"auto",f=ROAD.shot
var u=Math.cos(i),d=-Math.sin(i)
if(c==="tower"){var p=Math.min(a.pit[1]-6,Math.round(70/o.ds))
roadPt(o,p,ROAD_W/2-6,10,ROAD.camPos)
roadPt(o,p-Math.round(110/o.ds),0,0,ROAD.camTgt)
sceneCut(ROAD,"tower")
ROAD.shotT+=t
ROAD.fov=46
ROAD.snap=false
var h=ROAD.cam
h.position.copy(ROAD.camPos)
h.lookAt(ROAD.camTgt)
h.fov=46
h.updateProjectionMatrix()
bandLens(h)
return}var m=-1,v=1e9
for(var T=0;T<a.stations.length;T++){var x=a.stations[T],E=((x.i-n)%s+s)%s
if(E>s/2)E-=s
var b=E*o.ds
if(b>-45&&b<150&&Math.abs(b-30)<v){v=Math.abs(b-30)
m=T}}if(c==="chase")f="chase"
else if(c==="onboard")f="onboard"
else if(c==="side")f=m>=0?"side":"chase"
else{if(e.pre)f="gantry"
else if(f==="gantry"&&ROAD.shotT<2.6)f="gantry"
else if(m>=0&&(f!=="side"||ROAD.st===m)&&!(f==="chase"&&ROAD.shotT<3.5))f="side"
else if(f==="side"&&m!==ROAD.st)f=ROAD.shotT>3.2&&m>=0?"side":"chase"
else if(f!=="side")f=f==="onboard"&&ROAD.shotT<5?"onboard":f==="chase"&&ROAD.shotT>9&&l>25?"onboard":"chase"}if(f==="side"&&m!==ROAD.st){ROAD.st=m
ROAD.shot=null}sceneCut(ROAD,f)
ROAD.shotT+=t
ROAD.cutT+=t
var _=r.position,g=50
if(f==="chase"){_rA.set(_.x-u*6.8,_.y+2.25,_.z-d*6.8)
_rB.set(_.x+u*5,_.y+.8,_.z+d*5)
if(ROAD.snap){ROAD.chP.copy(_rA)
ROAD.chT.copy(_rB)}else{var R=1-Math.exp(-t*7),w=1-Math.exp(-t*12)
ROAD.chP.lerp(_rA,R)
ROAD.chT.lerp(_rB,w)}ROAD.camPos.copy(ROAD.chP)
ROAD.camTgt.copy(ROAD.chT)
g=56+Math.min(10,l*.12)}else if(f==="onboard"){var S=GFX==="lite",M=S?.55:-.15
ROAD.camPos.set(_.x+u*M,_.y+(S?1.28:1.18),_.z+d*M)
ROAD.camTgt.set(_.x+u*20,_.y+.9,_.z+d*20)
g=68}else if(f==="gantry"){roadPt(o,0,-(ROAD_W/2+4),0,_rA)
_rA.y=7.6
roadPt(o,-Math.round(10/o.ds),0,0,_rB)
ROAD.camPos.copy(_rA)
ROAD.camTgt.lerp(_rC.set(_.x,_.y+.6,_.z),ROAD.snap?1:1-Math.exp(-t*8))
g=40}else{var y=a.stations[ROAD.st]
roadPt(o,y.i,y.d,y.y,ROAD.camPos)
_rC.set(_.x,_.y+.7,_.z)
if(ROAD.snap)ROAD.camTgt.copy(_rC)
else ROAD.camTgt.lerp(_rC,1-Math.exp(-t*10))
var A=ROAD.camPos.distanceTo(_rC)
g=clamp(2*Math.atan(5.5/Math.max(1,A))*180/PI,9,55)}if(ROAD.snap){ROAD.fov=g
ROAD.snap=false}else ROAD.fov+=(g-ROAD.fov)*(1-Math.exp(-t*6))
bandLens(camAim(ROAD,.2,Math.max(0,f==="chase"||f==="onboard"?.16*Math.min(1,l/70):0)))}function roadComposer(){if(ROAD.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(ROAD.composer)
if(!a){try{var r=ultraRenderPass(ROAD.W.scene,ROAD.cam,"road")
a=ultraComposerMark(fxComposer(r))
a.rp=r
var o=fxBloom(.25,.4,.92)
a.addPass(o)
ROAD.bloom=o
fxFinish(a,o)
ROAD.composer=a
ROAD.cSize=""}catch(e){ROAD.composer=false
return null}}a.rp.scene=ROAD.W.scene
var s=e.x+"x"+e.y+"@"+t
if(ROAD.cSize!==s){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
ROAD.cSize=s}var n=!!ROAD.W.night,i=ROAD.bloom
i.strength=n?.55:.22
i.threshold=n?.7:.92
return a}function roadRender(){var e=ROAD.W,t=ROAD.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?roadComposer():null
if(a)e.fog.color.copy(e.horLin)
else e.fog.color.copy(e.horLin).convertLinearToSRGB()
e.sky.position.copy(t.position)
if(e.fx)e.fx.mat.uniforms.uFog.value.copy(e.horLin)
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=e.exposure
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(a)a.render()
else renderer.render(e.scene,t)
ROAD.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,shot:ROAD.shot,track:e.T.id}
o.autoReset=s
renderer.toneMappingExposure=r}function roadGhost(e,t,a){var r=e.ghost
if(a==null||!isFinite(a)){if(r)r.visible=false
return}if(!r){var o=new THREE.MeshBasicMaterial({color:10474495,transparent:true,opacity:.35,depthWrite:false})
var s=new THREE.BoxGeometry(4.4,.72,1.86)
s.translate(0,.56,0)
var n=new THREE.BoxGeometry(2,.52,1.5)
n.translate(-.4,1.17,0)
r=e.ghost=new THREE.Group
r.add(new THREE.Mesh(s,o))
r.add(new THREE.Mesh(n,o))
e.scene.add(r)}var i=t.N,l=(a/t.ds%i+i)%i
r.visible=true
roadPt(t,l,0,0,r.position)
r.rotation.set(0,roadHd(t,l),0)}var ROAD_CROWD={decay:.4}
function roadOff(e){if(e.fx)e.fx.clear()
roadFieldHide(e)
roadFloodOff()
if(e.ghost)e.ghost.visible=false}function roadUpdate(e,t){var a=e.track
if(!a)return
var r=ROAD.worlds[a.id]
if(r&&r.gfx!==GFX){if(ROAD.car&&ROAD.car.parent)ROAD.car.parent.remove(ROAD.car)
disposeTree(r.scene)
r=null}if(!r){r=ROAD.worlds[a.id]=buildRoadWorld(a)
r.gfx=GFX}if(ROAD.W!==r){if(ROAD.car&&ROAD.car.parent)ROAD.car.parent.remove(ROAD.car)
ROAD.W=r
ROAD.carKey=""
ROAD.snap=true
ROAD.shot=null}var o=e.sky!=null?clamp(+e.sky,0,1):e.night?1:0
if(e.sky!=null)roadSetSky(r,o,clamp(+e.warm||0,0,1),!!e.dawn)
else{if(r.skyKey!=null)roadSkyReset(r)
if(r.tier!==GFX||r.night!==!!e.night)roadSetNight(r,!!e.night)}roadFloodSet(r,o)
roadGhost(r,a,e.ghost)
var s=e.ch||"coupe"
if(!ROAD.cars[s]||GFX!=="lite"&&ROAD.cars[s].userData.bSh!==SCB.n){ROAD.cars[s]=roadCarMesh(s)
ROAD.carKey=""}var n=ROAD.cars[s]
if(ROAD.carKey!==s||n.parent!==r.scene){if(ROAD.car&&ROAD.car.parent)ROAD.car.parent.remove(ROAD.car)
r.scene.add(n)
ROAD.car=n
ROAD.carKey=s}var i=a.N,l=((e.s||0)/a.ds%i+i)%i
if(e.pit)l=((r.pit[0]+18.4)%i+i)%i
var c=roadHd(a,l),f=Math.max(0,+e.v||0)
roadPt(a,l,e.pit?-(ROAD_W/2+10.5):+e.d||0,0,n.position)
n.rotation.set(0,c,0)
var u=a.k[Math.floor(l)%i]||0,d=n.userData,p=Math.atan(2.6*u)*1.15
ROAD.steer+=(p-ROAD.steer)*Math.min(1,t*10)
for(var h=0;h<d.carriers.length;h++){var m=d.carriers[h]
if(!m.userData.rear)m.rotation.y=ROAD.steer}stripCarAnim(n,{v:f,acc:(+e.ax||0)*9.81,brake:(+e.brk||0)>.05,night:!!e.night,lift:0},t,true)
var v=e.su||null,T=v?v.rk:1,x=clamp(-(+e.ay||0)*.03*T,-.07*T,.07*T)
ROAD.roll+=(x-ROAD.roll)*Math.min(1,t*6)
d.bodyGroup.rotation.x+=ROAD.roll
stripSetupLean(n,v,+e.ay||0,+e.ax||0,ROAD.sx||(ROAD.sx={dv:0,lf:0,lr:0}),t)
if(r.fx){var E=+e.slip||0
if(E>.2&&f>4&&Math.random()<E*t*30){roadPt(a,l-1.2,(Math.random()-.5)*1.6,.3,_rA)
r.fx.emit(_rA.x,.25,_rA.z,Math.random()-.5,.35,Math.random()-.5,1.3,.6,2.6,.84,.84,.84,.18,{drag:.6,buoy:.15})}r.fx.step(t,_rW)}r.t+=t
if(!e.field&&f>5&&Math.abs((l-r.standAt+i*1.5)%i-i/2)*a.ds<60)r.cheer=.7
crowdTick(r,t,ROAD_CROWD)
roadDirect(e,t,r,n)
if(e.field){roadFieldUpdate(r,a,e.field,o,ROAD.cam)
roadFieldMe(r,n)}else roadFieldHide(r)
var b=_rA.copy(ROAD.camPos).lerp(n.position,.7)
b.y=0
r.sun.position.copy(b).addScaledVector(r.sunDir,160)
r.sun.target.position.copy(b)
r.sun.target.updateMatrixWorld()
if(r.head&&r.head.intensity>0){r.head.position.set(n.position.x+Math.cos(c)*2.2,.9,n.position.z-Math.sin(c)*2.2)
r.head.target.position.set(n.position.x+Math.cos(c)*30,0,n.position.z-Math.sin(c)*30)
r.head.target.updateMatrixWorld()}}var E24_PAINT=[[15921386,1918855,16742938,2829616,12728875,2780597],[2780597,14263595,2911034,12002845,15263455,5922661],[16765498,7048739,12002845,3840729,15263455,9318179]]
var _rM=new THREE.Matrix4,_rQ=new THREE.Quaternion,_rS=new THREE.Vector3(1,1,1),_rFr=new THREE.Frustum,_rSp=new THREE.Sphere(new THREE.Vector3,20),_rY=new THREE.Vector3(0,1,0),_rCol=new THREE.Color
var RF_MAT={paint:[1,16777215,.34],low:[1,10132122,.4],dark:[0,1382170,.6],glass:[0,1054236,.08],tyre:[0,1118740,.9],rim:[0,6053990,.35],well:[0,328966,1],plate:[0,15789540,.5],head:[2,14212578,.15],tail:[3,8002068,.25]}
var RF_CARS={proto:{wheel:[1.42,-1.38,.74,.34,.3],body:[[[-2.32,.2,.5,.5,.06,.04],[-1.3,.13,.72,.6,.16,.04],[0,.12,.7,.62,.16,.04],[1.2,.12,.56,.52,.14,.04],[2.36,.12,.3,.42,.08,.03]]],fender:[[[-2.36,.3,.66,.19,.08,.03],[-1.9,.16,.84,.22,.12,.03],[-1.3,.14,.87,.23,.13,.03],[-.7,.13,.66,.2,.12,.03],[.5,.13,.42,.16,.08,.03]],[[.5,.13,.42,.16,.08,.03],[.95,.13,.68,.21,.12,.03],[1.42,.13,.79,.23,.13,.03],[1.95,.13,.6,.21,.12,.03],[2.4,.14,.32,.15,.08,.03]]],cabin:[[-1.5,.6,.72,.26,.06,.02],[-.7,.6,1,.4,.16,.02],[-.1,.6,1.07,.43,.18,.02],[.35,.58,.98,.42,.17,.02],[1.15,.52,.58,.34,.03,.01]],roof:[-.75,.12],pillar:[-1.5,-.72],box:[["low",0,.1,0,4.5,.05,1.84],["paint",-1.5,.88,0,1.5,.34,.03],["dark",-.62,1.08,0,.36,.1,.26],["dark",-2.3,1.02,0,.36,.04,1.84],["paint",-2.3,.94,.92,.46,.3,.03],["paint",-2.3,.94,-.92,.46,.3,.03],["dark",2.38,.1,0,.3,.04,1.84]],head:[2.19,.405,.74,.2,.09,.19],tail:[-2.37,.6,.74,.04,.12,.24],disc:[-1.5,.89,.018,.14]},gt:{wheel:[1.38,-1.34,.86,.345,.28],body:[[[-2.3,.36,.9,.86,.1,.06],[-2.05,.2,1,.95,.13,.05],[-1.34,.13,1.03,1,.18,.04],[-.5,.12,.9,.95,.13,.04],[.5,.12,.88,.94,.13,.04],[1.38,.12,.86,.99,.18,.04],[1.95,.13,.7,.95,.17,.04],[2.32,.16,.48,.8,.12,.04]]],cabin:[[-2,.88,.96,.6,.04,.02],[-.85,.84,1.21,.64,.14,.02],[-.3,.84,1.26,.65,.15,.02],[.2,.84,1.22,.64,.14,.02],[1.05,.8,.86,.7,.03,.01]],roof:[-.95,.24],pillar:[-1.55,-.8],box:[["dark",2.2,.1,0,.5,.04,1.88],["dark",-2.2,.24,0,.3,.16,1.5],["dark",0,.13,.96,1.9,.09,.08],["dark",0,.13,-.96,1.9,.09,.08],["dark",-2.22,1.33,0,.34,.04,1.8],["dark",-2.12,1.16,.42,.1,.34,.04],["dark",-2.12,1.16,-.42,.1,.34,.04],["paint",-2.22,1.28,.9,.42,.22,.03],["paint",-2.22,1.28,-.9,.42,.22,.03],["dark",2.29,.3,0,.08,.16,.9],["dark",1.5,.845,0,.4,.03,.7]],head:[2.08,.555,.68,.24,.1,.32],tail:[-2.29,.78,.6,.05,.09,.42],disc:[-.15,.52,.952,.21]},stock:{wheel:[1.33,-1.27,.82,.325,.23],body:[[[-2.2,.4,.92,.8,.09,.06],[-2.02,.24,1,.88,.11,.05],[-1.27,.18,1,.92,.14,.05],[-.3,.18,.94,.9,.12,.05],[.75,.18,.92,.9,.12,.05],[1.33,.18,.9,.91,.14,.05],[1.95,.2,.78,.88,.14,.05],[2.2,.26,.6,.78,.1,.05]]],cabin:[[-1.75,.92,.99,.62,.04,.02],[-.95,.9,1.29,.6,.11,.02],[-.4,.9,1.33,.61,.12,.02],[.1,.88,1.3,.61,.12,.02],[.95,.86,.91,.7,.03,.01]],roof:[-1.05,.16],pillar:[-1.4,-.88],box:[["dark",2.1,.18,0,.36,.05,1.66],["low",0,.2,.9,1.9,.1,.06],["low",0,.2,-.9,1.9,.1,.06],["paint",-2.06,1.14,0,.26,.035,1.44],["dark",-2.02,1.06,.6,.08,.14,.04],["dark",-2.02,1.06,-.6,.08,.14,.04],["dark",2.19,.42,0,.06,.18,1],["dark",-2.2,.4,0,.06,.14,1.3]],head:[2.07,.645,.6,.2,.11,.36],tail:[-2.19,.8,.56,.05,.12,.4],disc:[-.2,.56,.902,.21]}}
function rfCarGeo(e){var t=[],a=[],r=[],o=[],s=new THREE.Color,n=new THREE.Matrix4
function i(e,n,i){if(e.index)e=e.toNonIndexed()
if(i)e.applyMatrix4(i)
var l=e.attributes.position.array,c=e.attributes.normal.array
for(var f=0,u=n;f<l.length;f+=9){if(typeof n!=="string"&&f%18===0)u=n((l[f]+l[f+3])/2,(c[f+1]+c[f+7])/2)
var d=RF_MAT[u]
s.copy(sc(d[1]))
for(var p=0;p<9;p++){t.push(l[f+p])
a.push(c[f+p])}for(p=0;p<3;p++){r.push(s.r,s.g,s.b)
o.push(d[0],d[2])}}}function l(e,t,a,r,o,s,l){i(new THREE.BoxGeometry(o,s,l),e,n.makeTranslation(t,a,r))}function c(e,t,a,r,o,s,l){i(new THREE.CircleGeometry(e,t),a,n.makeRotationY(l>0?0:PI).setPosition(r,o,l*s))}e.body.forEach(function(e){i(slLoft(e,2,3),"paint")})
i(slLoft(e.cabin,2,4),function(t,a){return t>e.roof[0]&&t<e.roof[1]&&a>.5||t>e.pillar[0]&&t<e.pillar[1]&&a<.5?"paint":"glass"})
e.box.forEach(function(e){l.apply(null,e)})
var f=e.wheel,u=e.head,d=e.tail,p=e.disc;[1,-1].forEach(function(t){(e.fender||[]).forEach(function(e){i(slLoft(e,2,3),"paint",n.makeTranslation(0,0,t*f[2]))})
l("head",u[0],u[1],t*u[2],u[3],u[4],u[5])
l("tail",d[0],d[1],t*d[2],d[3],d[4],d[5])
var a=e.fender?f[2]+.232:e.body[0][2][3]+.004;[f[0],f[1]].forEach(function(e){c(f[3]+.055,16,"well",e,f[3]+.01,a,t)
i(new THREE.CylinderGeometry(f[3],f[3],f[4],16),"tyre",n.makeRotationX(PI/2).setPosition(e,f[3],t*(a+.02-f[4]/2)))
c(f[3]*.66,12,"rim",e,f[3],a+.026,t)
c(f[3]*.2,8,"well",e,f[3],a+.03,t)})
c(p[3],14,"plate",p[0],p[1],p[2],t)})
var h=new THREE.BufferGeometry
h.setAttribute("position",new THREE.Float32BufferAttribute(t,3))
h.setAttribute("normal",new THREE.Float32BufferAttribute(a,3))
h.setAttribute("color",new THREE.Float32BufferAttribute(r,3))
h.setAttribute("aReg",new THREE.Float32BufferAttribute(o,2))
return h}function rfMaterial(e){var t=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:.1})
t.onBeforeCompile=function(t){t.uniforms.uHead=e.head
t.uniforms.uTail=e.tail
t.vertexShader=t.vertexShader.replace("#include <common>","#include <common>\nattribute vec2 aReg; varying vec2 vReg;").replace("#include <color_vertex>","vReg=aReg; vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(abs(aReg.x-1.0)<0.5) vColor*=instanceColor;\n#endif")
t.fragmentShader=t.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vReg; uniform vec3 uHead, uTail;").replace("#include <roughnessmap_fragment>","float roughnessFactor=vReg.y;").replace("#include <emissivemap_fragment>","if(vReg.x>2.5) totalEmissiveRadiance+=uTail; else if(vReg.x>1.5) totalEmissiveRadiance+=uHead;")}
t.customProgramCacheKey=function(){return"e24field"}
roadFloodPatch(t)
return t}function rfGroundMaterial(e){return new THREE.ShaderMaterial({uniforms:{uHead:e.head,uTail:e.tail},transparent:true,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:"varying vec2 vP; uniform vec3 uHead; void main(){ vec3 p=position; if(uHead.x<0.121) p.xz=clamp(p.xz, vec2(-2.65,-1.37), vec2(2.65,1.37)); vP=p.xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.0); }",fragmentShader:["varying vec2 vP; uniform vec3 uHead, uTail;","void main(){ vec2 q=max(abs(vP)-vec2(1.9,0.62),0.0); float sh=0.78*(1.0-smoothstep(0.0,0.75,length(q)));","  float d=vP.x-2.4, w=0.7+0.13*d, b=smoothstep(0.0,2.5,d)*(1.0-smoothstep(6.0,17.0,d))*exp(-vP.y*vP.y/(w*w*1.6));","  float t=1.0-smoothstep(0.0,2.6,length(vec2(vP.x+2.9,vP.y*0.9)));","  gl_FragColor=vec4(max(uHead-0.12,0.0)*b*0.075+max(uTail-0.1,0.0)*t*t*0.035, sh);","  #include <tonemapping_fragment>","  #include <encodings_fragment>","}"].join("\n")})}function roadFieldBuild(e){if(e.ai)return e.ai
var t=24,a={n:t,head:{value:new THREE.Color},tail:{value:new THREE.Color}},r=rfMaterial(a)
a.cls=[RF_CARS.proto,RF_CARS.gt,RF_CARS.stock].map(function(a){var o=new THREE.InstancedMesh(rfCarGeo(a),r,t)
for(var s=0;s<t;s++)o.setColorAt(s,_rCol.set(16777215))
o.count=0
o.frustumCulled=false
o.castShadow=GFX!=="lite"
e.scene.add(o)
return o})
var o=new THREE.PlaneGeometry(24,6.4)
o.rotateX(-PI/2)
o.translate(7.5,.03,0)
a.gnd=new THREE.InstancedMesh(o,rfGroundMaterial(a),t+1)
a.gnd.count=0
a.gnd.frustumCulled=false
a.gnd.renderOrder=1
e.scene.add(a.gnd)
return e.ai=a}var RF_SEE=700,E24_LIN=E24_PAINT.map(function(e){return e.map(function(e){return new THREE.Color(e).convertSRGBToLinear()})})
function roadFieldUpdate(e,t,a,r,o){var s=roadFieldBuild(e),n=Math.min(a.length,s.n),i=s.gnd,l,c,f,u
i.count=0
s.cls.forEach(function(e){e.count=0})
o.updateMatrixWorld()
_rFr.setFromProjectionMatrix(_rM.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse))
for(l=0;l<n;l++){c=a[l]
if(c.hide)continue
if(c.pit){f=e.pit[0]+16+(c.slot||0)*Math.round(12/t.ds)+2.4+(c.lane||0)*30
u=-(ROAD_W/2+10.5)}else{f=(c.s||0)/t.ds
u=c.d||0}roadPt(t,f,u,0,_rSp.center)
var d=_rSp.center.distanceTo(o.position)
if(d>RF_SEE||d>45&&!_rFr.intersectsSphere(_rSp))continue
var p=s.cls[c.cls]||s.cls[0],h=E24_LIN[c.cls]||E24_LIN[0],m=p.count++
_rQ.setFromAxisAngle(_rY,roadHd(t,f))
_rM.compose(_rSp.center,_rQ,_rS)
p.setMatrixAt(m,_rM)
p.setColorAt(m,h[c.k%h.length])
i.setMatrixAt(i.count++,_rM)}s.cls.forEach(function(e){e.instanceMatrix.needsUpdate=e.instanceColor.needsUpdate=true})
i.instanceMatrix.needsUpdate=true
var v=clamp((r-.25)/.5,0,1)
s.head.value.setRGB(.12+2.5*v,.12+2.4*v,.12+2.1*v)
s.tail.value.setRGB(.1+1.8*v,.01+.15*v,.01+.1*v)}function roadFieldMe(e,t){var a=e.ai.gnd
t.updateMatrix()
a.setMatrixAt(a.count++,t.matrix)}function roadFieldHide(e){if(e.ai)e.ai.cls.concat(e.ai.gnd).forEach(function(e){e.count=0})}var ROAD_FLOOD={step:20,end:10,y:14,dL:ROAD_W/2+6.5,dR:-(ROAD_W/2+3.2),col:[1,.93,.78],k:.95,U:{uFlA:{value:new THREE.Vector4},uFlB:{value:new THREE.Vector4},uFlC:{value:new THREE.Vector3}}}
function roadFloodRow(e,t){var a=ROAD_FLOOD,r=e.pit[0]+a.end,o=Math.floor((e.pit[1]-a.end-r)/a.step),s=roadHd(t,r),n=roadPt(t,r,0,0,new THREE.Vector3)
e.flood={A:new THREE.Vector4(n.x,n.z,Math.cos(s),-Math.sin(s)),B:new THREE.Vector4(a.step*t.ds,o,a.dL,a.dR)}}function roadFloodSet(e,t){var a=ROAD_FLOOD.U,r=ROAD_FLOOD.k*clamp((t-.3)/.12,0,1),o=ROAD_FLOOD.col
a.uFlA.value.copy(e.flood.A)
a.uFlB.value.copy(e.flood.B)
a.uFlC.value.set(o[0]*r,o[1]*r,o[2]*r)}function roadFloodOff(){ROAD_FLOOD.U.uFlC.value.set(0,0,0)}var ROAD_FLOOD_GLSL=["varying vec3 vFlW; uniform vec4 uFlA, uFlB; uniform vec3 uFlC;","vec3 roadFlood(vec3 N){","  vec2 q=vFlW.xz-uFlA.xy; float u=dot(q,uFlA.zw), v=dot(q,vec2(uFlA.w,-uFlA.z)), s=0.0;","  if(u<-80.0 || u>uFlB.x*uFlB.y+80.0 || abs(v)>80.0) return vec3(0.0);","  N=inverseTransformDirection(N, viewMatrix); vec3 n=vec3(dot(N.xz,uFlA.zw), N.y, dot(N.xz,vec2(uFlA.w,-uFlA.z)));","  for(int i=-1;i<=1;i++){ float m=floor(u/uFlB.x+0.5)+float(i); if(m<0.0 || m>uFlB.y) continue;","    for(int j=0;j<2;j++){ vec3 L=vec3(m*uFlB.x-u, "+ROAD_FLOOD.y.toFixed(1)+"-vFlW.y, (j==0?uFlB.z:uFlB.w)-v); float r=inversesqrt(dot(L,L)); s+=max(dot(n,L),0.0)*r*r*r; } }","  return uFlC*s*"+(ROAD_FLOOD.y*ROAD_FLOOD.y).toFixed(1)+"; }"].join("\n")
function roadFloodPatch(e){if(!e||!e.isMeshStandardMaterial||e.userData.flood)return
e.userData.flood=1
var t=e.onBeforeCompile,a=e.customProgramCacheKey
if(a===THREE.Material.prototype.customProgramCacheKey)a=function(){return t.toString()}
e.onBeforeCompile=function(e,a){t.call(this,e,a)
for(var r in ROAD_FLOOD.U)e.uniforms[r]=ROAD_FLOOD.U[r]
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vFlW;").replace("#include <project_vertex>","#include <project_vertex>\n{ vec4 fw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFlW=(modelMatrix*fw).xyz; }")
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\n"+ROAD_FLOOD_GLSL).replace("#include <lights_fragment_end>","#include <lights_fragment_end>\nif(uFlC.x>0.0) reflectedLight.directDiffuse+=roadFlood(normal)*material.diffuseColor;")}
e.customProgramCacheKey=function(){return"flood_"+a.call(this)}
e.needsUpdate=true}var _sA=new THREE.Vector3,_sB=new THREE.Vector3,_sC=new THREE.Vector3,_sw=new THREE.Vector3,_st=new THREE.Vector3,_sr=new THREE.Vector3,_srt=new THREE.Vector3,_sM=new THREE.Matrix4,_sQ=new THREE.Quaternion,_sS=new THREE.Vector3
var SALT_SUN=new THREE.Vector3(.42,.66,.62).normalize(),SALT_HOR=[.56,.64,.74],SALT_WIND=new THREE.Vector3(-1.6,0,.7)
var SALT_GLSL_GROUND=["uniform vec3 uSunG; uniform float uGlare; uniform vec3 uGlareC; uniform float uStreak; uniform vec2 uRelief;","vec3 gGlare=vec3(0.0);","vec2 saltVor(vec2 p){ vec2 i=floor(p), f=fract(p); float d1=8.0, d2=8.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 r=g+vec2(sh(i+g),sh(i+g+19.7))*0.95-f; float dd=dot(r,r); if(dd<d1){ d2=d1; d1=dd; } else if(dd<d2) d2=dd; } return vec2(sqrt(d1),sqrt(d2)); }","vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(w-cameraPosition); float fine=1.0-smoothstep(10.0,64.0,d), mid=1.0-smoothstep(60.0,1400.0,d);","  float n2=sn(p*0.21+7.0), n3=sn(p*3.7), n4=sn(p*0.017+2.0);","  vec2 q=p*0.42; float r1=1.0-abs(sn(q)*2.0-1.0), r2=1.0-abs(sn(q*1.9+5.0)*2.0-1.0);","  float ridge=(pow(r1,7.0)+0.6*pow(r2,9.0))*(1.0-fine)*mid*0.5;","  vec3 c=vec3(0.84,0.785,0.685)*(0.95+0.08*(n2-0.5)*mid+0.06*(n3-0.5)*fine+0.07*(n4-0.5));","  float sk=uStreak*(1.0-smoothstep(2.0,30.0,d)), sH=0.0;","  c*=bkSalt(p,0.75);","#if STRIP_TIER>=1","  gBn=gBk*(1.0-0.75*sk);","#endif","  if(fine>0.0){ vec2 pv=p*1.7+vec2(sn(p*0.6),sn(p*0.6+5.3))*1.3; float cx=cameraPosition.x*1.7; pv.x=cx+(pv.x-cx)/(1.0+sk*5.0);","    vec2 vv=saltVor(pv); float e=1.0-smoothstep(0.0,0.075,vv.y-vv.x); vec2 v2=saltVor(pv+uRelief); float e2=1.0-smoothstep(0.0,0.075,v2.y-v2.x);","    float fk=fine*(1.0-0.75*sk); c*=1.0+fk*(0.11*e-0.09*e2*(1.0-e)); c*=1.0-fk*0.05*smoothstep(0.2,0.6,vv.x);","    c*=1.0+fine*sk*(sn(vec2(w.x*0.06,w.z*12.0))-0.5)*0.3;","#if STRIP_TIER>=1","    sH=fk*(0.012*e-0.008*e2*(1.0-e)+0.004*smoothstep(0.2,0.6,vv.x));","#endif","  }","  c-=vec3(0.10,0.09,0.07)*ridge;","  float damp=smoothstep(0.6,0.82,sn(p*0.0019+3.0))*smoothstep(60.0,400.0,abs(w.z));","  c=mix(c,vec3(0.52,0.50,0.46),damp*0.5);","  float lz=(w.z+19.0)/37.0, li=floor(lz), lk=sh(vec2(li,4.3)), lc=(fract(lz)-0.5)*37.0-(lk-0.5)*12.0;","  float ol=(1.0-smoothstep(0.07,0.17,abs(lc)))*step(0.45,lk)*step(24.0,abs(w.z))*smoothstep(0.32,0.6,sn(vec2(w.x*0.0035+li*3.1,li)))*(0.55+0.45*sn(vec2(w.x*0.25,li)))*(1.0-smoothstep(250.0,2200.0,d));","  c=mix(c,vec3(0.13,0.12,0.12),ol*0.5);","  float az=abs(w.z), crs=(1.0-smoothstep(13.0,18.0,az))*smoothstep(-260.0,-200.0,w.x)*(1.0-smoothstep(12400.0,12700.0,w.x));","  float tr=exp(-pow((az-0.75)/0.32,2.0))+0.55*exp(-pow((az-2.6)/0.5,2.0))+0.35*exp(-pow((az-5.2)/0.9,2.0));","  c*=1.0-crs*0.17*tr*(0.55+0.45*sn(vec2(w.x*0.04,w.z*2.5)));","  c*=1.0+crs*0.03;","  float azb=az;","#if STRIP_TIER>=1","  azb=abs(w.z+(sn(vec2(w.x*0.045,3.0))-0.5)*0.07+(sn(vec2(w.x*0.8,5.0))-0.5)*0.02);","  c*=1.0-0.09*(1.0-smoothstep(0.15,0.7,azb))*crs;","#endif","  float bl=(1.0-smoothstep(0.10,0.15,azb))*step(-40.0,w.x)*(1.0-step(12350.0,w.x))*(0.82+0.18*sn(vec2(w.x*0.35,1.0)));","  c=mix(c,vec3(0.03,0.03,0.035),bl);","  float sl=(1.0-smoothstep(0.08,0.13,abs(w.x)))*(1.0-smoothstep(5.0,5.4,az));","  c=mix(c,vec3(0.04,0.04,0.05),sl*0.9);","  float pit=smoothstep(-260.0,-240.0,w.x)*(1.0-smoothstep(110.0,130.0,w.x))*smoothstep(-160.0,-150.0,w.z)*(1.0-smoothstep(-32.0,-26.0,w.z));","  c*=1.0-pit*0.08*(0.6+0.4*sn(p*0.8));","  vec3 vd=normalize(w-cameraPosition); float gs=max(dot(vec3(vd.x,-vd.y,vd.z),uSunG),0.0);","  gGlare=uGlareC*uGlare*(pow(gs,14.0)*0.16+pow(gs,120.0)*0.8)*(1.0-0.7*max(bl,ol))*(0.7+0.6*n3*fine+0.3*(1.0-fine));","#if STRIP_TIER>=1","  float spk=smoothstep(0.8,0.93,sn(p*83.0))*aaf(0.012)*fine; c*=1.0+0.35*spk*(1.0-bl);","  gH=sH-0.003*crs*tr; gHK=1.0; gMacroK=0.6;","#endif","  rough=0.93-crs*0.05; return c; }"].join("\n")
function saltSkyMat(){return new THREE.ShaderMaterial({uniforms:{uSun:{value:SALT_SUN.clone()},uHor:{value:(new THREE.Vector3).fromArray(SALT_HOR)},uHorS:{value:(new THREE.Vector3).fromArray(SALT_HOR)},uZen:{value:new THREE.Vector3(.045,.14,.42)},uSunC:{value:new THREE.Vector3(1,.86,.62)},uBelt:{value:0}},vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",fragmentShader:["uniform vec3 uSun; uniform vec3 uHor; uniform vec3 uHorS; uniform vec3 uZen; uniform vec3 uSunC; uniform float uBelt; varying vec3 vDir;",STRIP_GLSL_NOISE,SALT_GLSL_HOR,"void main(){ vec3 d=normalize(vDir); float h=d.y, up=clamp(h,0.0,1.0);"," vec3 hor=saltHorC(d,uSun,uHor,uHorS); vec3 col=mix(hor,uZen,pow(up,0.42));"," float az=dot(normalize(d.xz+vec2(1e-5)),normalize(uSun.xz+vec2(1e-5)));"," col+=uBelt*vec3(0.34,0.13,0.17)*smoothstep(0.012,0.05,h)*smoothstep(0.26,0.07,h)*pow(max(-az,0.0),1.2);"," col+=uBelt*vec3(0.30,0.14,0.04)*smoothstep(0.35,0.0,h)*pow(max(az,0.0),6.0);"," col=mix(col,hor*0.97,smoothstep(0.0,-0.04,h));"," float sd=max(dot(d,uSun),0.0); col+=uSunC*(pow(sd,6.0)*0.14+pow(sd,60.0)*0.35);"," col+=vec3(1.0,0.95,0.85)*smoothstep(0.99955,0.9998,sd)*6.0;"," vec2 cp=d.xz/(max(h,0.0)+0.08)*0.7+vec2(5.0,2.0); float n=sfbm(cp*0.9)-0.5;"," col=mix(col,mix(vec3(0.86,0.88,0.92),vec3(1.0,0.70,0.62),uBelt*0.75),smoothstep(0.22,0.4,n)*smoothstep(0.02,0.1,h)*smoothstep(0.5,0.2,h)*0.45);"," gl_FragColor=vec4(col,1.0); gl_FragColor=linearToOutputTexel(gl_FragColor); }"].join("\n"),side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false})}var SALT_SHIMMER_SHADER={uniforms:{tDiffuse:{value:null},tDepth:{value:null},uCN:{value:.4},uCF:{value:34e3},uHorY:{value:.5},uAmt:{value:1},uT:{value:0},uMir:{value:1},uAsp:{value:1},uZoom:{value:1},uWarpN:{value:300},uMirN:{value:1e3},uBlur:{value:0},uInvVP:{value:new THREE.Matrix4},uPrevVP:{value:new THREE.Matrix4},uBoxC:{value:new THREE.Vector3},uBoxH:{value:new THREE.Vector3}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:["uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float uCN; uniform float uCF; uniform float uHorY; uniform float uAmt; uniform float uT; uniform float uMir; uniform float uAsp; uniform float uZoom;","uniform float uWarpN; uniform float uMirN; uniform float uBlur; uniform mat4 uInvVP; uniform mat4 uPrevVP; uniform vec3 uBoxC; uniform vec3 uBoxH; varying vec2 vUv;","float sDep(vec2 u){ return texture2D(tDepth,u).x; }","float sDist(float d){ float z=d*2.0-1.0; return 2.0*uCN*uCF/(uCF+uCN-z*(uCF-uCN)); }","void main(){ float dc=sDep(vUv), zc=sDist(dc); float d=vUv.y-uHorY, fq=1.0/uZoom;"," float band=exp(-pow(d/(0.06*uZoom),2.0))*uAmt*smoothstep(uWarpN,uWarpN*2.5,zc);"," vec2 o=vec2(sin(vUv.y*620.0*fq+uT*9.0)+0.6*sin(vUv.y*231.0*fq-uT*6.3+vUv.x*40.0*fq), 0.6*cos(vUv.x*180.0*uAsp*fq+uT*7.0))*0.0011*min(uZoom,5.0)*band;"," if(band>0.0 && sDist(sDep(vUv+o))<uWarpN*0.8) o=vec2(0.0);"," vec4 c=texture2D(tDiffuse,vUv+o);"," if(d<0.0 && uMir>0.0){ float mb=uMir*smoothstep(uMirN,uMirN*1.8,zc);","   if(mb>0.001){ vec2 mu=clamp(vec2(vUv.x+o.x*2.0, uHorY-d+0.0004*uZoom),0.0,1.0); mb*=smoothstep(uMirN,uMirN*1.8,sDist(sDep(mu)));","     c=mix(c,texture2D(tDiffuse,mu)*vec4(0.93,0.96,1.0,1.0),mb*0.62); } }"," if(uBlur>0.0){ vec4 wp=uInvVP*vec4(vUv*2.0-1.0, dc*2.0-1.0, 1.0); wp.xyz/=wp.w;","   vec3 q=abs(wp.xyz-uBoxC)-uBoxH; float car=step(max(q.x,max(q.y,q.z)),0.0);","   vec4 pc=uPrevVP*vec4(wp.xyz,1.0); vec2 mv=pc.w>0.01 ? (vUv-(pc.xy/pc.w*0.5+0.5))*uBlur*(1.0-car) : vec2(0.0);","   float ml=length(mv); if(ml>0.04){ mv*=0.04/ml; ml=0.04; }","   if(ml>0.0012){ vec4 acc=c; float ws=1.0;","     for(int i=0;i<8;i++){ vec2 su=vUv+o+mv*((float(i)+0.5)/8.0-0.5); float w=step(zc*0.88,sDist(sDep(su))); acc+=texture2D(tDiffuse,su)*w; ws+=w; }","     c=acc/ws; } }"," gl_FragColor=c; }"].join("\n")}
function saltBuild(e,t,a,r){var o=STRIP.scene
STRIP.scene=SALT.scene
var s=e.build(t,a,r)
STRIP.scene=o
if(s)(SALT.owned||(SALT.owned=[])).push(s)
return s}function saltAtlas(){var e=newCanvas(1024,512),t=e.getContext("2d"),a="'Chakra Petch','Arial Narrow',Arial,sans-serif",r
function o(e,r,o,s,n,i,l,c){t.fillStyle="#1a1a1a"
t.fillRect(e,r,o,s)
t.fillStyle=n
t.fillRect(e+5,r+5,o-10,s-10)
t.fillStyle=i
t.textAlign="center"
t.textBaseline="middle"
t.font="700 "+(l.length>2?Math.round(s*.34):Math.round(s*.55))+"px "+a
t.fillText(l,e+o/2,r+s*(c?.42:.52),o-16)
if(c){t.font="700 "+Math.round(s*.17)+"px "+a
t.fillText(c,e+o/2,r+s*.82,o-16)}}for(r=0;r<7;r++)o(r*146,0,144,180,"#f4efe2","#141414",String(r+1),"MILE")
o(0,182,250,120,"#f4efe2","#b7261d","START","")
o(252,182,250,120,"#d97757","#141414","TIMING","")
o(504,182,250,120,"#f4efe2","#1d4787","1 KM","")
o(756,182,268,120,"#141414","#d97757","TIMED","MILE")
t.fillStyle="#f4efe2"
t.fillRect(0,304,1024,72)
t.fillStyle="#1d4787"
t.fillRect(0,366,1024,10)
t.fillStyle="#1d4787"
t.font="700 44px "+a
t.textAlign="center"
t.textBaseline="middle"
t.fillText("SALT FLATS SPEED TRIALS · PRAIRIE ENGINE WORKS",512,336,1e3)
t.fillStyle="#1b1d20"
t.fillRect(0,380,510,130)
t.fillStyle="#d97757"
t.font="700 60px "+a
t.fillText("COULEE FUELS",255,445,480)
t.fillStyle="#e9e6dc"
t.fillRect(512,380,512,130)
t.fillStyle="#1d4787"
t.font="700 52px "+a
t.fillText("WENDOVER FLYERS",768,445,490)
var s=new THREE.CanvasTexture(e)
s.encoding=THREE.sRGBEncoding
s.anisotropy=MAXANISO
return s}var SALT_UV={mile:function(e){e=Math.max(0,Math.min(6,e))
return[e*146/1024,1-180/512,(e*146+144)/1024,1]},start:[0,1-302/512,250/1024,1-182/512],timing:[252/1024,1-302/512,502/1024,1-182/512],km:[504/1024,1-302/512,754/1024,1-182/512],timed:[756/1024,1-302/512,1,1-182/512],banner:[0,1-376/512,1,1-304/512],liv:[[0,0,510/1024,1-380/512],[512/1024,0,1,1-380/512]]}
function buildSaltScene(){var e=new THREE.Scene
SALT.scene=e
SALT.tier=GFX
var t=GFX==="lite",a,r,o,s,n,i=SALT.mats
var l=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
SALT.g={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,12),sph:new THREE.SphereGeometry(.5,12,8)}
var c=new THREE.HemisphereLight(14082802,15262420,.42)
e.add(c)
SALT.hemi=c
var f=new THREE.DirectionalLight(16773340,1.6)
f.castShadow=!t
f.shadow.mapSize.set(GFX==="ultra"?3072:2048,GFX==="ultra"?3072:2048)
var u=f.shadow.camera
u.left=-24
u.right=24
u.top=24
u.bottom=-24
u.near=1
u.far=300
f.shadow.bias=-6e-4
f.shadow.normalBias=.03
e.add(f)
e.add(f.target)
SALT.sun=f
var d=new THREE.Mesh(new THREE.SphereGeometry(2600,40,20),saltSkyMat())
d.frustumCulled=false
stripSkyLate(d)
e.add(d)
SALT.sky=d
SALT.horLin=new THREE.Color(SALT_HOR[0],SALT_HOR[1],SALT_HOR[2])
e.fog=new THREE.Fog(16777215,1800,3e4)
e.environment=stripEnv(false)
SALT.gU={uSunG:{value:SALT_SUN.clone()},uGlare:{value:.6},uGlareC:{value:new THREE.Vector3(1,.86,.62)},uStreak:{value:0},uRelief:{value:new THREE.Vector2(.03,.03)}}
var p=stripSurfMat(SALT_GLSL_GROUND,null,SALT.gU,{emissive:"totalEmissiveRadiance+=gGlare;"})
p.customProgramCacheKey=function(){return"salt_ground"}
var h=new THREE.Mesh(new THREE.PlaneGeometry(64e3,64e3,t?72:96,t?72:96),p)
h.rotation.x=-PI/2
h.receiveShadow=true
e.add(h)
SALT.ground=h
SALT.mtn=saltMountains(e,t)
i.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82})
i.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.65})
i.sign=new THREE.MeshStandardMaterial({map:saltAtlas(),roughness:.7,side:THREE.DoubleSide})
i.csign=new THREE.MeshStandardMaterial({map:i.sign.map,roughness:.7})
i.cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide})
var m=new StripBatch,v=16738836,T=15657696,x=9278102,E=2303272
SALT.static=m
saltCourseProps(m,SALT.course,true)
saltPitTown(m,t)
saltBoard(m,[-40,3,-30.5],[22,1.55,1],0,SALT_UV.banner,"sign")
m.box("metal",-51,1.9,-30.6,.12,3.8,.12,x)
m.box("metal",-29,1.9,-30.6,.12,3.8,.12,x)
m.box("solid",-6,2.55,11,3.6,.1,3.6,v)
for(r=0;r<4;r++)m.box("metal",-6+(r>>1?1.7:-1.7),1.28,11+(r&1?1.7:-1.7),.05,2.56,.05,x)
saltBoard(m,[-2,1.6,8.6],[2.4,1.15,1],-PI/2+.5,SALT_UV.start,"sign")
m.box("metal",-2.05,.6,8.6,.08,1.2,.08,x)
saltBuild(m,"solid",i.solid,!t)
saltBuild(m,"metal",i.metal,!t)
saltBuild(m,"sign",i.csign,false)
saltBuild(m,"cloth",i.cloth,false);(function(){var t=[16742938,1918855,14263595,12002845,16052194,2911034],a=[[-8,9],[-60,-34],[-110,-36],[-170,-40],[-20,-36],[40,-34],[-140,-120]]
a.forEach(function(a,r){var o=new THREE.Mesh(SALT.g.cyl,sc_mats().alu)
o.scale.set(.06,6.5,.06)
o.position.set(a[0],3.25,a[1])
e.add(o)
var s=new THREE.PlaneGeometry(2,1.25,10,1)
s.translate(1,0,0)
var n=new THREE.Mesh(s,new THREE.MeshStandardMaterial({color:sc(t[r%t.length]),roughness:.8,side:THREE.DoubleSide}))
n.position.set(a[0],5.8,a[1])
n.rotation.y=-2.7
e.add(n)
SALT.flags.push({m:n,base:Float32Array.from(s.attributes.position.array),ph:r*1.3})})})()
SALT.push=(typeof saltMakePush==="function"?saltMakePush:saltPushTruck)()
e.add(SALT.push)
SALT.fx=new StripFx(t?320:GFX==="ultra"?1600:1100,"smoke",stripPuffTex(),t?null:{flip:1})
e.add(SALT.fx.mesh)
SALT.fx.mat.uniforms.uFogN.value=e.fog.near
SALT.fx.mat.uniforms.uFogF.value=e.fog.far
SALT.cam=new THREE.PerspectiveCamera(46,1,.4,34e3)
SALT.built=true
SALT.sunDir=SALT_SUN.clone()
SALT.lightK=-1}function saltCourseProps(e,t,a){var r,o,s,n,i=SALT.mats,l=16738836,c=15657696,f=9278102,u=2303272,d=LSR_MILE_V
var p=a?e:new StripBatch
for(r=1;r<=6;r++){n=r*d
if(n>t.xEnd+50)break
p.box("cmetal",n,1.15,-17,.12,2.3,.12,f)
saltBoard(p,[n-.1,2.65,-17],[1.6,2,1],-PI/2+.45,SALT_UV.mile(r-1))}[t.x0,t.k0,t.k1,t.x1].forEach(function(e,t){var a=t===0||t===3
for(s=-1;s<=1;s+=2){var r=s*13
for(o=0;o<3;o++){var n=o/3*TAU
p.add("cmetal","cyl",[e+Math.cos(n)*.22,.55,r+Math.sin(n)*.22],[.04,1.15,.04],u,[Math.sin(n)*.2,0,-Math.cos(n)*.2])}p.box("cmetal",e,1.15,r,.3,.22,.24,a?16765498:14278114)
p.box("csolid",e,1.15,r-s*.13,.12,.12,.02,1118481)
if(a){p.box("cmetal",e,1.8,r+s*1.6,.05,3.6,.05,f)
p.add("ccloth","plane",[e+.5,3.3,r+s*1.6],[1,.65,1],l,null)}}if(a){p.box("csolid",e-6,1.4,-26,6.5,2.4,2.4,c)
p.box("csolid",e-6,2.75,-26,6.8,.15,2.7,12002845)
p.add("csign","plane",[e-6,1.7,-24.78],[4.2,1.4,1],16777215,null,SALT_UV.timing)
p.add("csign","plane",[e-6,2.2,-27.22],[4.2,1.4,1],16777215,[0,PI,0],SALT_UV.timing)
p.box("csolid",e-14,1,-27,5.2,1.3,2,13685718)
p.box("csolid",e-13.4,1.85,-27,2.2,.7,1.85,2237995)
saltBoard(p,[e-.78,2.4,-18],[2.2,1.05,1],-PI/2+.45,t===0?SALT_UV.timed:SALT_UV.timing)
p.box("cmetal",e-.66,1,-18,.08,2,.08,f)}else{saltBoard(p,[e,2,-17],[1.6,.77,1],-PI/2+.45,SALT_UV.km)
p.box("cmetal",e+.05,.8,-17,.07,1.6,.07,f)}})
for(n=d/4;n<t.xEnd;n+=d/4)for(s=-1;s<=1;s+=2){p.add("csolid","cone",[n,.36,s*16],[.42,.72,.42],l)
p.box("csolid",n,.42,s*16,.2,.08,.2,c)}for(n=t.x0+100;n<t.x1;n+=100)for(s=-1;s<=1;s+=2)p.add("csolid","cone",[n,.36,s*14],[.42,.72,.42],l)
if(GFX!=="lite")for(n=50;n<t.xEnd;n+=50){if(Math.abs(n/(d/4)-Math.round(n/(d/4)))*(d/4)<8)continue
for(s=-1;s<=1;s+=2)p.add("csolid","cone",[n,.36,s*16],[.42,.72,.42],l)}if(SALT.courseMeshes)SALT.courseMeshes.forEach(function(e){SALT.scene.remove(e)
e.geometry.dispose()})
SALT.courseMeshes=[]
var h=GFX==="lite";[["csolid",i.solid,!h],["cmetal",i.metal,!h],["csign",i.csign||i.sign,false],["ccloth",i.cloth,false]].forEach(function(e){var t=saltBuild(p,e[0],e[1],e[2])
if(t)SALT.courseMeshes.push(t)})
SALT.courseKey=[t.x0,t.x1,t.xEnd].join(",")}function saltPushTruck(){var e=sc_mats(),t=new THREE.Group,a=sc_paint(SALT_PUSH_COL),r=SALT.g.box
function o(e,a,o,s,n,i,l){var c=new THREE.Mesh(r,e)
c.position.set(a,o,s)
c.scale.set(n,i,l)
c.castShadow=true
c.receiveShadow=true
t.add(c)
return c}o(a,-2.6,.95,0,2.6,.7,1.9)
o(a,-.55,.95,0,1.7,.7,1.9)
o(a,-1.25,1.62,0,1.6,.66,1.8)
o(e.glass,-.55,1.62,0,.18,.5,1.6)
o(e.black,.5,.75,0,.35,.45,1.6)
o(e.rubber,.72,.75,0,.1,.5,1.3)
o(e.black,-2,.48,0,4.8,.2,1.7)
var s=[];[[-3,-.82],[-3,.82],[-.3,-.82],[-.3,.82]].forEach(function(a){var r=sc_wheel({x:a[0],z:a[1],r:.38,w:.24,rimR:.2,style:"star",rimMat:"alu"},e)
r.position.set(a[0],.38,a[1])
t.add(r)
s.push(r.userData.spin)})
t.userData={wheels:s,front:.8}
return t}function saltLathe(e,t,a,r){var o=a.map(function(a){return new THREE.Vector2(Math.max(.002,a[1]*t),a[0]*e)})
var s=new THREE.LatheGeometry(o,r||32)
s.rotateZ(-PI/2)
s.computeVertexNormals()
return s}function saltCarLook(e,t,a){if(a)return a
var r=SALT.look
if(r&&r.color===e>>>0)return r
var o=""
try{if(lastCfg&&ENGINE_SIM.lsrClass)o=ENGINE_SIM.lsrClass(lastCfg,null,t||"streamliner").key}catch(e){}return slLook({color:e,cls:o,num:r?r.num:undefined})}function saltCar(e,t,a,r){return saltCarV2(e,saltCarLook(t,e,r),a)}function saltAltered(e,t,a){return saltAlteredV2(saltCarLook(e,"altered",a),t)}function saltChutes(e,t){var a=e.userData
if(a.strip||a.chutes.length===t)return
a.chutes.forEach(function(e){a.piv.remove(e)})
a.chutes.length=0
for(var r=0;r<t;r++){var o=sc_chute(a.me,sc_mats())
o.position.copy(a.me.anchor)
if(t>1){o.position.z+=(r?1:-1)*.14
if(r===0)o.scale.setScalar(.6)}o.visible=false
a.piv.add(o)
a.chutes.push(o)}}function saltEffects(e,t,a){var r=a.userData,o=r.me,s=SALT.fx,n=GFX==="lite",i=n?.45:GFX==="ultra"?1.3:1,l=Math.random,c,f
var u=Math.max(0,+e.v||0),d=clamp(+e.slip||0,0,1),p=e.phase||"stage",h=a.position.x,m=p==="run"||p==="shutdown"||p==="spin"
if(m&&u>3){var v=clamp(u/60,0,1.6)+d*2.5+(p==="spin"?2:0),T=v*i*55*t,x=Math.floor(T)+(l()<T%1?1:0)
for(c=0;c<x;c++){var E=l()<.5?-1:1,b=(r.strip?.75:o.wb>3?.34:.8)*E
s.emit(h-.2-l()*.4,.15+l()*.25,b+(l()-.5)*.3,u*(.25+l()*.3),.4+l()*1.8*(.3+d),E*(.3+l()*1.2),1.2+l()*1.6,.35,1.6+l()*2.4+u*.02,.93,.93,.9,.55,{drag:.9,buoy:.05,fin:.06,spin:.6})}var _=clamp((u-25)/50,0,1),g=i*_*48*t,R=Math.floor(g)+(l()<g%1?1:0)
for(c=0;c<R;c++)s.emit(h-2-l()*3,.4+l()*.9,(l()-.5)*1.4,u*.55,.3+l()*.7,(l()-.5)*.9,3.5+l()*3,1.2,4.5+l()*4.5,.93,.92,.89,.36,{drag:.5,buoy:.08,fin:.15,spin:.2})
var w=i*_*36*t,S=Math.floor(w)+(l()<w%1?1:0)
for(c=0;c<S;c++){var M=l()<.5?-1:1
s.emit(h-.6-l()*1.2,.25+l()*.4,M*(r.strip?.75:o.wb>3?.34:.8)+(l()-.5)*.4,u*.72,1.4+l()*2.6,M*(.2+l()*.8),1.2+l()*1.4,.5,2.6+l()*2.8,.95,.94,.91,.5,{drag:1.1,buoy:.02,fin:.08,spin:.5})}}if(m&&r.tips.length&&!e.failed){var y=clamp(+e.smoke||0,0,1),A=i*(6+18*y)*clamp(+e.throttle||0,0,1)*t
for(f=0;f<r.tips.length;f++){r.piv.localToWorld(_sA.copy(r.tips[f]))
var P=Math.floor(A)+(l()<A%1?1:0)
for(c=0;c<P;c++){var L=lerp(.7,.05,y)
s.emit(_sA.x,_sA.y,_sA.z+(_sA.z>a.position.z?.1:-.1),u*.8-2,.3,(_sA.z>a.position.z?1:-1)*.8,.6+y*1.2,.2,.9+y*2,L,L,L,.12+.5*y,{drag:1.2,buoy:.2,fin:.05,spin:.5})}}}if(e.failed&&u>1){var H=i*30*t,B=Math.floor(H)+(l()<H%1?1:0)
for(c=0;c<B;c++)s.emit(h+(o.nose-o.tail)*.35+o.tail,.8,(l()-.5)*.5,u*.7,1+l(),l()-.5,2+l()*2,.5,3+l()*3,.22,.22,.24,.5,{drag:.8,buoy:.25,fin:.1,spin:.4})}s.step(t,SALT_WIND)}function saltDirect(e,t,a){var r=e.phase||"stage",o=Math.max(0,+e.v||0),s=a.userData,n=s.me,i=a.position.x,l=SALT.course,c=SALT.shot,f,u=function(e){return(e-i)/Math.max(8,o)}
var d=Math.max(2,n.nose-n.tail),p=(n.tail+n.nose)/2,h=i+p,m=SALT.seq%2?1:-1
if(e.shot){c=e.shot
if(e.fixX!=null){SALT.fixX=+e.fixX
SALT.fixZ=e.fixZ!=null?+e.fixZ:12}}else if(SALT.skip)c="stop"
else if(r==="stage")c="stage"
else if(r==="push")c="push"
else if(r==="run"){var v=e.tv?["track","track","tele"]:["chase","track","side","nose","tele","heli","chase","low"],T=null
if(c===null||c==="stage"||c==="push"&&SALT.shotT>1.2||c==="stop"){c="chase"
if(e.tv)T="track"}var x=i<l.x0&&u(l.x0)<2.6&&u(l.x0)>.4?l.x0:i<l.x1&&i>l.x0+50&&u(l.x1)<2.6&&u(l.x1)>.4?l.x1:null
if(x!=null&&c!=="traps"&&c!=="tele"){c="traps"
SALT.fixX=x}else if(c==="traps"){if(i>SALT.fixX+Math.max(60,o*1.6))T=v[SALT.seq%v.length]}else if(c==="track"){if(h>SALT.fixX+Math.max(25,o*.7)||SALT.shotT>5.5)T=v[(SALT.seq+1)%v.length]}else if(c==="tele"){if(SALT.fixX-h<Math.max(45,o*.5)||SALT.shotT>5)T=v[(SALT.seq+1)%v.length]}else if(SALT.shotT>(c==="heli"?6:c==="side"?3.4:4.5))T=v[(SALT.seq+1)%v.length]
if(T==="tele"&&(i>l.xEnd-600||o<40))T=e.tv?"track":"chase"
if(T){c=T
m=-m
if(c==="track"){SALT.fixX=h+Math.max(60,o*2)
SALT.fixZ=m*(38+rng01(SALT.seq)*22)}if(c==="tele"){SALT.fixX=h+Math.max(180,o*4.2)
SALT.fixZ=m*(19.5+rng01(SALT.seq+3)*4)}}}else if(r==="shutdown"){if(e.chute&&c!=="chute"&&c!=="stop"&&SALT.prev.chute!==true)c="chute"
else if(c==="chute"&&(SALT.shotT>6||o<12))c="stop"
else if(c!=="chute"&&c!=="stop"&&c!=="traps"&&o<20)c="stop"
else if(c==="traps"&&i>SALT.fixX+Math.max(60,o*1.6))c="chase"
else if((c==="tele"||c==="track")&&SALT.fixX<h)c="chase"}else if(r==="spin"){c="spin"}else{if(c!=="stop")c="stop"}if(SALT.cue){if(!e.shot&&!SALT.skip&&r==="shutdown")c=SALT.cue
SALT.cue=null}sceneCut(SALT,c)
SALT.shotT+=t
SALT.cutT+=t
f=SALT.shotT
var E=46,b=false,_=0,g=i,R=n.top||1.2,w=0,S=SALT.cam.aspect||1.5,M=0,y,A=0
var P=function(e,t){return 2*Math.atan(Math.tan(Math.atan(e/2/Math.max(1,t)))/Math.max(.5,S))*180/PI}
var L=clamp((i-(l.x0-160))/160,0,1)*clamp((l.x1+160-i)/160,0,1)
switch(c){case"stage":{var H=.8+f*.05
_sw.set(Math.cos(H)*9+p,1.6,Math.sin(H)*9)
_st.set(p,.6,0)
E=42
break}case"push":b=true
_sw.set(n.tail-3.5,1.4,6.8)
_st.set(n.tail-1,.8,0)
E=52
_=3
break
case"chase":{b=true
var B=clamp(o/140,0,1),I=L*clamp(o/80,0,1)
_sw.set(n.tail-5.6-o*.018+I*1.4,1.12+o*.003-I*.18,1.9-I*.3)
_st.set(n.nose+5,.72,0)
E=45+B*6+I*8
_=2.4
M=B*(.3+.7*I)
break}case"heli":b=true
_sw.set(-26+f*2,8,30)
_st.set(p+4,.5,0)
E=30
_=1.5
if(r==="shutdown"&&e.chute){var O=Math.min(n.tail,n.anchor?n.anchor.x:n.tail)-(n.chuteLen||8)-1.6,G=(O+n.nose)/2
_sw.set(G-24+f*1.2,8.5,30)
_st.set(G,.7,0)
E=clamp(P((n.nose-O)*1.12,39.2),30,64)
A=1}break
case"nose":{b=true
var k=saltNoseSeat(a),C=28*PI/180,F=Math.atan2(k.y-k.ny,Math.max(.3,k.nx-k.x)),D=Math.max(-.03,F-.62*C)
_sw.set(k.x,k.y,k.z)
_st.set(k.x+Math.cos(D)*40,k.y-Math.sin(D)*40,k.z*.3)
E=56
_=14
M=clamp(o/120,0,1)*(.5+.5*L)
break}case"low":b=true
_sw.set(n.nose+2.5,.35,2.2)
_st.set(n.tail,.6,0)
E=58
_=6
break
case"side":b=true
_sw.set(p+1.2,.5,m*19.5)
_st.set(p+.4,.55,0)
E=31
_=8
M=clamp(o/140,0,1)*.4
break
case"track":_sw.set(SALT.fixX,1.1,SALT.fixZ)
_st.set(h+o*.035,.75,0)
y=Math.hypot(SALT.fixX-h,SALT.fixZ)
E=clamp(P(Math.max(d*2.4,9),y),6,12)
w=1
break
case"tele":_sw.set(SALT.fixX,1.25,SALT.fixZ)
_st.set(h,.65,0)
y=Math.hypot(SALT.fixX-h,SALT.fixZ)
E=clamp(P(Math.max(d*1.9,7),y),1.2,8)
w=1
break
case"traps":_sw.set(SALT.fixX-14,1.05,-21.5)
_st.set(h,.7,0)
y=Math.hypot(SALT.fixX-14-h,21.5)
E=clamp(P(Math.max(d*3,14),y),9,50)
w=1
break
case"chute":b=true
_sw.set(n.tail-18,2.6,4.5)
_st.set(n.tail-4,.9,0)
E=44
_=3
break
case"spin":b=true
_sw.set(-12,5,10)
_st.set(0,.5,0)
E=50
_=2
break
case"stop":{var V=Math.min(4,f*.3),z=-.5+f*.04
_sw.set(i+p+Math.cos(z)*(12-V),2.2-V*.15,8+Math.sin(z)*4)
_st.set(i+p,.8,-1.5)
E=40
break}}if(b){if(SALT.snap||!SALT.relOn){_sr.copy(_sw)
_srt.copy(_st)}else{var U=1-Math.exp(-_*t)
_sr.lerp(_sw,U)
_srt.lerp(_st,U)}_sw.copy(_sr)
_st.copy(_srt)
_sw.x+=g
_st.x+=g
SALT.relOn=true}else SALT.relOn=false
if(SALT.snap||w){SALT.fov=E
SALT.camTgt.copy(_st)}else SALT.fov+=(E-SALT.fov)*(1-Math.exp(-5*t))
SALT.snap=false
SALT.camPos.copy(_sw)
if(b||w)SALT.camTgt.copy(_st)
else SALT.camTgt.lerp(_st,1-Math.exp(-9*t))
if(SALT.camPos.y<.25)SALT.camPos.y=.25
SALT.shake*=Math.exp(-t*4)
SALT.buffet=(SALT.buffet||0)+(M-(SALT.buffet||0))*(1-Math.exp(-3*t))
var N=SALT.buffet,X=SALT.t
if(N>.002){var W=Math.sin(X*13.1)+.6*Math.sin(X*29.7+1.3)+.35*Math.sin(X*53.3+.4),K=Math.sin(X*11.3+2.1)+.5*Math.sin(X*31.9+.7)
SALT.camPos.y+=W*.016*N
SALT.camPos.z+=K*.014*N
SALT.camTgt.y+=W*.03*N}var Y=camAim(SALT,.25)
if(N>.002)Y.rotateZ((Math.sin(X*7.3)+.5*Math.sin(X*19.1+1))*.0045*N)
saltLens(Y,w||A)
saltTrackVP(Y,t)}function rng01(e){var t=Math.sin(e*91.7+1.3)*43758.5453
return t-Math.floor(t)}function saltComposer(){if(SALT.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=SALT.composer
if(!a){try{a=fxComposer(new THREE.RenderPass(SALT.scene,SALT.cam))
SALT.hasDepth=false
if(THREE.DepthTexture&&(renderer.capabilities.isWebGL2||renderer.extensions.has("WEBGL_depth_texture"))){var r=a.renderTarget2.depthTexture=new THREE.DepthTexture
r.type=THREE.UnsignedIntType
a.renderTarget2.stencilBuffer=false
SALT.hasDepth=true}var o=new THREE.ShaderPass(SALT_SHIMMER_SHADER)
a.addPass(o)
SALT.shimmer=o
var s=fxBloom(.22,.4,.93)
a.addPass(s)
SALT.bloom=s
fxFinish(a,s)
SALT.composer=a
SALT.cSize=""}catch(e){SALT.composer=false
return null}}var n=e.x+"x"+e.y+"@"+t
if(SALT.cSize!==n){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
SALT.cSize=n}return a}function saltRender(){var e=SALT.scene,t=SALT.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?saltComposer():null
if(a)e.fog.color.copy(SALT.horLin)
else e.fog.color.copy(SALT.horLin).convertLinearToSRGB()
SALT.sky.position.copy(t.position)
SALT.fx.mat.uniforms.uFog.value.copy(SALT.horLin)
var r=SALT.cur,o=SALT.prev.phase==="run"||SALT.prev.phase==="shutdown"||SALT.prev.phase==="spin"
if(a&&SALT.shimmer){_sA.set(t.position.x,0,t.position.z)
_sB.copy(SALT.camTgt).sub(t.position)
_sB.y=0
if(_sB.lengthSq()<1e-6)_sB.set(1,0,0)
_sB.normalize()
_sA.addScaledVector(_sB,2e4)
_sA.project(t)
var s=clamp(_sA.y*.5+.5,-.5,1.5)
var n=SALT.shimmer.uniforms,i=!!SALT.hasDepth,l=r?r.userData.me:null,c=0
if(r){_sC.set(r.position.x+(l.tail+l.nose)/2,.6,r.position.z)
c=_sC.distanceTo(t.position)}n.tDepth.value=i?a.renderTarget2.depthTexture:null
n.uCN.value=t.near
n.uCF.value=t.far
n.uHorY.value=s
n.uT.value=SALT.t
n.uAmt.value=i?GFX==="ultra"?1.25:1:0
n.uMir.value=i?t.position.y<6?GFX==="ultra"?1:.8:.25:0
n.uAsp.value=t.aspect
n.uZoom.value=clamp(46/Math.max(1,t.fov),.6,12)
n.uWarpN.value=Math.max(300,c+60)
n.uMirN.value=Math.max(1e3,c+250)
var f=i&&o&&SALT.vpOk&&r&&SALT.vpDt>0?clamp(1/120/SALT.vpDt,0,1.5):0
n.uBlur.value=f
if(f>0){n.uInvVP.value.copy(SALT.vpInv)
n.uPrevVP.value.copy(SALT.vpPrev)
var u=(l.nose-l.tail)/2+.4,d=((l.top||1.2)+.5)/2,p=SALT.prev.chute?9:0,h=SALT.prev.phase==="spin"
n.uBoxC.value.set(r.position.x+(l.tail+l.nose)/2-p/2,d,r.position.z)
n.uBoxH.value.set(h?u+1:u+p/2,d+.05,h?u+1:1.3+(p?1:0))}}if(SALT.gU){var m=SALT.relOn&&o&&r?clamp((+SALT.prev.v||0)/120,0,1):0
SALT.gU.uStreak.value=m}var v=renderer.toneMappingExposure
renderer.toneMappingExposure=SALT.exposure
var T=renderer.info,x=T.autoReset
T.autoReset=false
T.reset()
if(a)a.render()
else renderer.render(e,t)
SALT.stats={calls:T.render.calls,tris:T.render.triangles,tier:GFX,shot:SALT.shot,parts:SALT.fx.P.length}
T.autoReset=x
renderer.toneMappingExposure=v}function saltReset(){if(SALT.fx)SALT.fx.clear()
SALT.shot=null
SALT.prev={}
SALT.shake=0
SALT.skip=false
SALT.runT=0
SALT.doneT=0
SALT.seq=0
SALT.pushX=0
SALT.pushZ=0
SALT.pushV=0
SALT.spinA=0
for(var e in SALT.cars){var t=SALT.cars[e].userData
t.chutes.forEach(function(e){e.visible=false})
t.A.forEach(function(e){e.chT=0
e.chC=0})
if(t.strip&&t.car.userData.chute)t.car.userData.chute.visible=false}}function saltUpdate(e,t){if(!SALT.built)buildSaltScene()
saltLightPick(e)
var a=SALT.scene
SALT.t+=t
var r
if(e.course&&[e.course.x0,e.course.x1,e.course.xEnd].join(",")!==SALT.courseKey){SALT.course=e.course
saltCourseProps(null,e.course,false)}var o=e.body||"streamliner",s=e.color!=null?e.color:14263595,n=!!e.aero,i=o+":"+s+":"+(n?1:0)
if(SALT.look){s=SALT.look.color
i=o+":"+SALT.look.key+":"+GFX+":"+(n?1:0)
if(!SALT.cars[i])saltCarsPrune()}if(GFX!=="lite"){i+=":"+SCB.n
if(!SALT.cars[i])saltCarsPrune()
if(SALT.pitN!==SCB.n)saltPitCars(GFX==="ultra"?3:1)}if(!SALT.cars[i]){SALT.cars[i]=o==="altered"?saltAltered(s,n):saltCar(o,s,n)
a.add(SALT.cars[i])}for(var l in SALT.cars)SALT.cars[l].visible=l===i
var c=SALT.cars[i],f=c.userData,u=f.me
SALT.cur=c
if(f.car)stripLivery(f.car)
else if(f.livSpots)livPlanes(f.piv,f,f.livSpots)
saltChutes(c,e.chutes==null?1:e.chutes)
var d=e.phase||"stage",p=+e.x||0,h=Math.max(0,+e.v||0)
if(d==="stage"&&SALT.prev.phase&&SALT.prev.phase!=="stage")saltReset()
if(d==="run"||d==="shutdown")SALT.runT+=t
if(d==="done")SALT.doneT+=t
c.position.set(p,0,0)
saltSpinPose(c,e,t,d)
var m=+e.acc||0,v=clamp(m/40,-.25,.3)*.02+clamp(+e.lightness||0,0,1)*.006
if(f.strip){stripCarAnim(f.car,{v:h,acc:m,spin:(+e.slip||0)>.2,chute:!!e.chute,brake:d==="shutdown"&&h<60,night:false},t,true)}else{var T=Math.min(8,Math.ceil(t/.012)),x=T?t/T:0
for(r=0;r<T;r++){f.pv+=(60*(v-f.pitch)-2*.5*7.7*f.pv)*x
f.pitch+=f.pv*x}f.piv.position.set(0,Math.sin(SALT.t*43)*.0015*Math.min(1,h/40),0)
f.piv.rotation.z=f.pitch
var E=h*(1+clamp(+e.slip||0,0,1)*1.2)
for(r=0;r<f.wheels.length;r++){var b=f.wheels[r],_=(b.rear?E:h)/b.r
b.s.rotation.y=(b.s.rotation.y-_*t)%TAU}for(r=0;r<f.chutes.length;r++){var g=f.chutes[r],R=f.A[r],w=(e.chuteMask!=null?!!(e.chuteMask>>r&1):!!e.chute)&&!(e.chuteBlown&&SALT.prev.blownT>.8)
if(w&&!g.visible){g.visible=true
R.chT=0
R.chC=0}else if(!w&&g.visible)g.visible=false
if(g.visible){R.pitch=f.pitch
sc_chuteAnim(g,R,u,h,t)}}}if(e.chuteBlown)SALT.prev.blownT=(SALT.prev.blownT||0)+t
c.updateMatrixWorld(true)
var S=SALT.push,M=S.userData
if(d==="stage"||d==="push"){SALT.pushX=p+u.tail-M.front-.05
SALT.pushV=h
SALT.pushZ=0}else{SALT.pushV=Math.max(0,SALT.pushV-t*3.2)
SALT.pushX+=SALT.pushV*t
SALT.pushZ=Math.max(-7,SALT.pushZ-t*1.4*Math.min(1,SALT.pushV/4+.2))}S.position.set(SALT.pushX,0,SALT.pushZ)
S.rotation.y=Math.min(.35,-SALT.pushZ*.06)*(SALT.pushV>.3?1:0)
for(r=0;r<M.wheels.length;r++)M.wheels[r].rotation.y=(M.wheels[r].rotation.y-SALT.pushV/.38*t)%TAU
S.visible=SALT.pushX>p-400
saltEffects(e,t,c)
saltEventUpdate(e,t,c,d)
SALT.flags.forEach(function(e){var t=e.m.geometry.attributes.position,a=e.base
for(var r=0;r<t.count;r++){var o=a[r*3]
t.setZ(r,Math.sin(o*2.6-SALT.t*6+e.ph)*.13*o/2)}t.needsUpdate=true})
saltDirect(e,t,c)
SALT.ground.position.set(Math.round(SALT.camPos.x/200)*200,0,Math.round(SALT.camPos.z/200)*200)
var y=_sC.set(p+(u.tail+u.nose)/2,0,0)
SALT.sun.position.copy(y).addScaledVector(SALT.sunDir,SALT.sunDist||150)
SALT.sun.target.position.copy(y)
SALT.sun.target.updateMatrixWorld()
SALT.prev.phase=d
SALT.prev.chute=!!e.chute
SALT.prev.v=h}var SLC={geo:{},mat:{}}
var SL_SPONSORS=[{id:"sl_pew",n:"PRAIRIE",t:"ENGINE WORKS",c1:"#f4efe2",c2:"#c0392b",c3:"#1a1a1a",s:"shield"},{id:"sl_wen",n:"WENDOVER",t:"SPEED SHOP",c1:"#c62a22",c2:"#f4efe2",c3:"#ffffff",s:"bolt"},{id:"sl_scb",n:"SALT CITY",t:"BEARINGS",c1:"#1d3f8f",c2:"#f2c230",c3:"#ffffff",s:"gear"},{id:"sl_blo",n:"BLACK LINE",t:"RACING OIL",c1:"#141414",c2:"#e8b21b",c3:"#f4efe2",s:"drop"},{id:"sl_sip",n:"SILVER ISLE",t:"PISTONS",c1:"#d9dde2",c2:"#2a2a2a",c3:"#1a1a1a",s:"ring"},{id:"sl_m3t",n:"MILE THREE",t:"TIMING",c1:"#f28c1a",c2:"#141414",c3:"#141414",s:"diamond"},{id:"sl_alk",n:"ALKALI",t:"FUEL CO.",c1:"#2c6b3a",c2:"#f4efe2",c3:"#f4efe2",s:"leaf"},{id:"sl_ftw",n:"FLATS",t:"TIRE & WHEEL",c1:"#202a36",c2:"#cfd3d8",c3:"#ffffff",s:"star"},{id:"sl_ktc",n:"KNOT-TIGHT",t:"CHUTES",c1:"#e5562b",c2:"#f4efe2",c3:"#ffffff",s:"wing"},{id:"sl_lsr",n:"FIVE MILE",t:"GEAR & AXLE",c1:"#5b2a86",c2:"#f2c230",c3:"#ffffff",s:"gear"}]
var SL_RIVAL_PAINT=[1918855,14263595,12002845,15328988,1447963,2911034,14180116,2853534,5974662,11120309,12729198,8003359]
function slEngKey(e){return e?[e.kind,e.n,e.rotors,e.asp,e.screw?1:0,e.diesel?1:0,e.inj?1:0,e.carb?1:0,e.cover>>>0].join(","):"-"}function slHash(e){var t=2166136261
e=String(e)
for(var a=0;a<e.length;a++){t^=e.charCodeAt(a)
t=Math.imul(t,16777619)}return t>>>0}function slRng(e){var t=e>>>0||1
return function(){t=t+1831565813>>>0
var e=t
e=Math.imul(e^e>>>15,e|1)
e^=e+Math.imul(e^e>>>7,e|61)
return((e^e>>>14)>>>0)/4294967296}}function slLum(e){var t=new THREE.Color(e)
return.2126*t.r+.7152*t.g+.0722*t.b}function slAccent(e){var t=slLum(e)
return t>.6?1447963:t<.08?14263595:15920868}function slLook(e){e=e||{}
var t=e.color!=null?e.color>>>0:14263595,a=e.eng||(e.cfg?slEngOf(e.cfg):lastCfg?slEngOf(lastCfg,lastLayout):slEngOf({}))
var r=Array.isArray(e.sponsors)&&e.sponsors.length?e.sponsors:[0,1,2,3,4,5]
var o={color:t,accent:e.accent!=null?e.accent>>>0:slAccent(t),num:String(e.num!=null?e.num:t%377+11).slice(0,4),cls:e.cls?String(e.cls).slice(0,9):"",eng:a,nose:e.nose==="needle"?"needle":"chisel",sponsors:r.map(function(e){return(+e||0)%SL_SPONSORS.length}),rival:!!e.rival,moon:e.moon==="paint"?"paint":"chrome"}
o.key=[o.color,o.accent,o.num,o.cls,o.nose,o.sponsors.join("."),o.moon,slEngKey(a),GFX].join("|")
return o}function saltRivalLook(e,t){var a=slRng(slHash("salt|"+e)),r=function(e){return e[Math.floor(a()*e.length)]}
var o=[["v",8,"blower"],["v",8,"na"],["v",8,"twin"],["i",6,"turbo"],["i",4,"turbo"],["flat",4,"na"],["i",6,"diesel"],["rotary",2,"na"],["two",3,"na"],["v",8,"turbo"],["i",6,"na"],["v",12,"na"]]
var s=r(o),n=s[2]==="diesel",i=n?"turbo":s[2]
var l={kind:s[0],n:s[1],rotors:s[0]==="rotary"?2:0,asp:i,screw:i==="blower"&&a()<.3,diesel:n,inj:i==="na"&&a()<.7,carb:false,ic:i!=="na"&&i!=="blower",n2o:false,cover:r([10693158,1776928,14180116,2052008,13225684])}
var c=r(SL_RIVAL_PAINT),f=[],u
while(f.length<5){u=1+Math.floor(a()*(SL_SPONSORS.length-1))
if(f.indexOf(u)<0)f.push(u)}var d=a()<.3?String(10+Math.floor(a()*90)):String(100+Math.floor(a()*900))
var p=r(["AA","A","B","C","D","E","F","G"]),h=n?"D":a()<.55?"F":"G",m={streamliner:"S",lakester:"L",roadster:"MR",altered:"ALT"}[t]||"S"
return slLook({color:c,accent:a()<.5?slAccent(c):r([15920868,1447963,14263595,12002845]),num:d,cls:p+"/"+(i!=="na"?"B":"")+h+m,eng:l,nose:a()<.5?"needle":"chisel",sponsors:f,rival:true,moon:a()<.3?"paint":"chrome"})}function saltSetLook(e){SALT.look=e?slLook(e):null
return SALT.look}var SL_ATL={W:1024,H:512,numB:[0,0,320,200],numT:[320,0,384,200],cls:[704,0,320,100],tech:[704,100,104,100],club:[808,100,216,100],sp:[[0,200,340,104],[340,200,340,104],[680,200,344,104],[0,304,340,104],[340,304,340,104],[680,304,344,104]],rail:[0,408,1024,104]}
function slSponsor(e,t,a,r,o,s){var n="'Barlow Condensed','Arial Narrow',Arial,sans-serif",i=6
spRRect(e,a+i,r+i,o-2*i,s-2*i,12)
e.fillStyle=t.c1
e.fill()
e.lineWidth=4
e.strokeStyle=t.c2
spRRect(e,a+i+7,r+i+7,o-2*i-14,s-2*i-14,8)
e.stroke()
spShape(e,t.s,a+s*.52,r+s/2,s*.27,t.c2,t.c1)
e.textAlign="left"
e.textBaseline="alphabetic"
e.fillStyle=t.c3
e.font="italic 700 "+Math.round(s*.42)+"px "+n
e.fillText(t.n,a+s*.92,r+s*.58,o-s*1.05)
e.fillStyle=t.c2
e.font="600 "+Math.round(s*.19)+"px "+n
e.fillText(t.t,a+s*.94,r+s*.82,o-s*1.1)}function slAtlas(e){var t="atl|"+e.key
if(SLC.mat[t])return SLC.mat[t]
var a=SL_ATL,r=newCanvas(a.W,a.H),o=r.getContext("2d"),s="'Chakra Petch','Barlow Condensed','Arial Narrow',Arial,sans-serif",n,i
o.clearRect(0,0,a.W,a.H)
n=a.numB
spRRect(o,n[0]+8,n[1]+8,n[2]-16,n[3]-16,18)
o.fillStyle="#f4efe2"
o.fill()
o.lineWidth=8
o.strokeStyle="#141414"
o.stroke()
o.fillStyle="#141414"
o.textAlign="center"
o.textBaseline="middle"
o.font="700 "+(e.num.length>3?118:150)+"px "+s
o.fillText(e.num,n[0]+n[2]/2,n[1]+n[3]/2+8,n[2]-40)
n=a.numT
var l=slLum(e.color)>.45
o.font="italic 700 176px "+s
o.lineJoin="round"
o.lineWidth=14
o.strokeStyle=l?"#f4efe2":"#141414"
o.strokeText(e.num,n[0]+n[2]/2,n[1]+n[3]/2+10,n[2]-30)
o.fillStyle=l?"#141414":"#f4efe2"
o.fillText(e.num,n[0]+n[2]/2,n[1]+n[3]/2+10,n[2]-30)
n=a.cls
o.fillStyle="#f4efe2"
o.fillRect(n[0]+4,n[1]+4,n[2]-8,n[3]-8)
o.lineWidth=6
o.strokeStyle="#141414"
o.strokeRect(n[0]+8,n[1]+8,n[2]-16,n[3]-16)
o.fillStyle="#141414"
o.font="700 20px "+s
o.save()
o.translate(n[0]+28,n[1]+n[3]/2)
o.rotate(-PI/2)
o.fillText("CLASS",0,0)
o.restore()
o.font="700 74px "+s
o.fillText(e.cls||"—",n[0]+n[2]/2+16,n[1]+n[3]/2+5,n[2]-60)
n=a.tech
o.fillStyle="#e8b21b"
o.beginPath()
o.arc(n[0]+n[2]/2,n[1]+n[3]/2,46,0,TAU)
o.fill()
o.fillStyle="#141414"
o.font="700 26px "+s
o.fillText("TECH",n[0]+n[2]/2,n[1]+n[3]/2-10)
o.font="700 22px "+s
o.fillText("✓ OK",n[0]+n[2]/2,n[1]+n[3]/2+16)
n=a.club
o.fillStyle="#1d3f8f"
spRRect(o,n[0]+6,n[1]+10,n[2]-12,n[3]-20,10)
o.fill()
o.fillStyle="#f4efe2"
o.font="italic 700 34px "+s
o.fillText("SPEED WEEK",n[0]+n[2]/2,n[1]+n[3]/2-6,n[2]-24)
o.font="600 18px "+s
o.fillText("BITTERWATER · SALT FLATS",n[0]+n[2]/2,n[1]+n[3]/2+22,n[2]-24)
for(i=0;i<a.sp.length;i++){n=a.sp[i]
slSponsor(o,SL_SPONSORS[e.sponsors[i%e.sponsors.length]],n[0],n[1],n[2],n[3])}n=a.rail
for(i=0;i<4;i++)slSponsor(o,SL_SPONSORS[e.sponsors[(i+2)%e.sponsors.length]],n[0]+i*256,n[1]+10,256,84)
var c=new THREE.CanvasTexture(r)
c.encoding=THREE.sRGBEncoding
c.anisotropy=MAXANISO
var f=new THREE.MeshStandardMaterial({map:c,transparent:true,depthWrite:false,roughness:.35,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
var u=sc_env()
if(u)f.envMap=u
f.userData.perBuild=true
f.userData.ownMaps=[c]
SLC.mat[t]=f
return f}function slDecal(e,t,a,r,o,s,n){var i=new THREE.PlaneGeometry(1,1),l=i.attributes.uv,c=SL_ATL,f=t[0]/c.W,u=(t[0]+t[2])/c.W,d=1-(t[1]+t[3])/c.H,p=1-t[1]/c.H
for(var h=0;h<l.count;h++)l.setXY(h,f+l.getX(h)*(u-f),d+l.getY(h)*(p-d))
var m=(new THREE.Vector3).fromArray(r),v=(new THREE.Vector3).fromArray(o),T=(new THREE.Vector3).crossVectors(m,v),x=(new THREE.Matrix4).makeBasis(m,v,T)
x.scale(new THREE.Vector3(s,n,1))
x.setPosition(a[0],a[1],a[2])
e.add("decal",i,x)}function slDecal2(e,t,a,r,o,s,n){slDecal(e,t,[a,r,o],[1,0,0],[0,1,0],s,n)
slDecal(e,t,[a,r,-o],[-1,0,0],[0,1,0],s,n)}function slDecalTank(e,t,a,r,o,s,n,i,l){var c=new THREE.PlaneGeometry(1,1,6,4),f=c.attributes.uv,u=c.attributes.position,d=SL_ATL,p=t[0]/d.W,h=(t[0]+t[2])/d.W,m=1-(t[1]+t[3])/d.H,v=1-t[1]/d.H,T
for(T=0;T<f.count;T++)f.setXY(T,p+f.getX(T)*(h-p),m+f.getY(T)*(v-m))
for(T=0;T<u.count;T++){var x=u.getX(T),E=u.getY(T),b=a+i*x*s,_=l(b),g=r+o+E*n,R=Math.asin(clamp((g-r)/_[0],-.98,.98))
u.setXYZ(T,b,g,i*(_[1]*Math.cos(R)+.006))}c.computeVertexNormals()
e.add("decal",c,new THREE.Matrix4)}function slPchip(e,t){var a=e.length,r=[],o=[],s=[],n
for(n=0;n<a-1;n++){r[n]=e[n+1]-e[n]
o[n]=(t[n+1]-t[n])/r[n]}s[0]=o[0]
s[a-1]=o[a-2]
for(n=1;n<a-1;n++){if(o[n-1]*o[n]<=0)s[n]=0
else{var i=2*r[n]+r[n-1],l=r[n]+2*r[n-1]
s[n]=(i+l)/(i/o[n-1]+l/o[n])}}return function(o){var n=0
while(n<a-2&&o>e[n+1])n++
var i=clamp((o-e[n])/r[n],0,1),l=i*i,c=l*i
return(2*c-3*l+1)*t[n]+(c-2*l+i)*r[n]*s[n]+(-2*c+3*l)*t[n+1]+(c-l)*r[n]*s[n+1]}}function slLoft(e,t,a){t=t||3
a=a||3
var r=e.length,o,s,n,i=e.map(function(e){return e[0]}),l=[]
for(s=1;s<=6;s++)l.push(slPchip(i,e.map(function(e){return e[s]||0})))
var c=[]
for(o=0;o<r-1;o++)for(s=0;s<a;s++)c.push(lerp(i[o],i[o+1],s/a))
c.push(i[r-1])
var f=2+4*(t+1),u=[],d=[],p=[],h=[]
c.forEach(function(e){var a=l[0](e),o=l[1](e),s=Math.max(.004,l[2](e)),c=Math.max(.004,o-a),p=Math.max(0,Math.min(l[3](e),s*.999,c*.6)),m=Math.max(0,Math.min(l[4](e),s*.999,c-p)),v=l[5](e),T=[],x
T.push([0,a])
for(n=0;n<=t;n++){x=-PI/2+n/t*PI/2
T.push([s-m+Math.cos(x)*m,a+m+Math.sin(x)*m])}for(n=0;n<=t;n++){x=n/t*PI/2
T.push([s-p+Math.cos(x)*p,o-p+Math.sin(x)*p])}T.push([0,o])
for(n=0;n<=t;n++){x=PI/2+n/t*PI/2
T.push([-(s-p)+Math.cos(x)*p,o-p+Math.sin(x)*p])}for(n=0;n<=t;n++){x=PI+n/t*PI/2
T.push([-(s-m)+Math.cos(x)*m,a+m+Math.sin(x)*m])}T.forEach(function(t,o){var n=t[1]
if(n>a+c*.5)n+=v*(1-Math.pow(t[0]/s,2))
u.push(e,n,t[0])
d.push((e-i[0])/(i[r-1]-i[0]),o/f)})
h.push([e,(a+o)/2])})
var m=c.length
for(o=0;o<m-1;o++)for(n=0;n<f;n++){var v=o*f+n,T=o*f+(n+1)%f,x=(o+1)*f+n,E=(o+1)*f+(n+1)%f
p.push(v,x,T,T,x,E)}var b=u.length/3
u.push(h[0][0],h[0][1],0)
d.push(0,.5)
for(n=0;n<f;n++)p.push(b,n,(n+1)%f)
var _=u.length/3,g=(m-1)*f
u.push(h[m-1][0],h[m-1][1],0)
d.push(1,.5)
for(n=0;n<f;n++)p.push(_,g+(n+1)%f,g+n)
var R=new THREE.BufferGeometry
R.setAttribute("position",new THREE.Float32BufferAttribute(u,3))
R.setAttribute("uv",new THREE.Float32BufferAttribute(d,2))
R.setIndex(p)
R.computeVertexNormals()
return R}function slBox(e,t,a,r){if(GFX!=="lite")return sc_rbox(e,t,a,r)
var o="lb"+[e,t,a].map(r3).join("_")
return SLC.geo[o]||(SLC.geo[o]=new THREE.BoxGeometry(e,t,a))}function slRod(e,t,a,r,o,s){e.add(t,sc_cyl(o,GFX==="lite"?Math.min(6,s||8):s||8),sc_rodM(a,r))}function slV(e,t,a){return new THREE.Vector3(e,t,a)}function slCylX(e,t,a,r,o,s,n,i){e.add(t,sc_cyl(s,GFX==="lite"?Math.min(8,i||10):i||10),sc_M(a,r,o,0,0,-PI/2,1,n,1))}function slSph(e,t,a){var r="sph"+r3(e)+"_"+t
return SLC.geo[r]||(SLC.geo[r]=new THREE.SphereGeometry(e,t||12,a||8))}function slMoonGeo(e,t,a){var r="moon"+r3(e)+"_"+r3(t)+"_"+a
if(SLC.geo[r])return SLC.geo[r]
var o=[],s,n=5
for(s=0;s<=n;s++){var i=s/n
o.push(new THREE.Vector2(Math.max(.001,e*Math.sin(i*PI/2)),t*Math.cos(i*PI/2)))}o.push(new THREE.Vector2(e*1.02,-.004))
o.reverse()
return SLC.geo[r]=new THREE.LatheGeometry(o,a)}function slTyre(e,t,a){if(GFX!=="lite")return sc_tyreGeo(e,t,a)
var r="lty"+[e,t,a].map(r3).join("_")
if(SLC.geo[r])return SLC.geo[r]
var o=t/2,s=Math.min(.055,(e-a)*.3),n=[[a+.004,.86],[lerp(a,e,.34),1],[lerp(a,e,.74),1],[e-s,.965],[e-s*.22,.82]],i=[],l
for(l=0;l<n.length;l++)i.push(new THREE.Vector2(n[l][0],-o*n[l][1]))
for(l=n.length-1;l>=0;l--)i.push(new THREE.Vector2(n[l][0],o*n[l][1]))
return SLC.geo[r]=new THREE.LatheGeometry(i,12)}function slWheel(e,t,a,r,o,s){s=s||{}
var n=r*(s.rim||.62),i=a<0?-1:1,l=GFX==="lite"?12:18
e.add("rubber",slTyre(r,o,n),sc_M(t,r,a,PI/2,0,0))
if(s.disc===false||GFX!=="lite")e.add("well",new THREE.CircleGeometry(n*.99,l),sc_M(t,r,a+i*o*.2,0,i>0?0:PI,0))
if(s.disc!==false){e.add(s.moon==="paint"?"paint":"chrome",slMoonGeo(n*.98,n*.22,l),sc_M(t,r,a+i*o*.42,i*PI/2,0,0))
if(s.inner!==false)e.add("satin",new THREE.CircleGeometry(n*.95,l),sc_M(t,r,a-i*o*.38,0,i>0?PI:0,0))}}function slDriver(e,t,a,r,o,s){s=s||{}
var n=Math.cos(o),i=Math.sin(o),l=function(e){return slV(t-i*e,a+n*e,r)}
e.add("suit",slBox(.24,.5,.38,.06),sc_M(t-i*.25,a+n*.25,r,0,0,o))
e.add("suit",sc_cyl(.06,8),sc_M(t-i*.53,a+n*.53,r,0,0,o,1,.1,1))
var c=l(.68),f=l(.44)
e.add("helm",slSph(.15,GFX==="lite"?10:14,GFX==="lite"?8:10),sc_M(c.x,c.y,c.z,0,0,o,1,1.08,.95))
e.add("visor",slBox(.07,.1,.25,.03),sc_M(c.x+n*.115,c.y+i*.115-.005,c.z,0,0,o))
e.add("acc",slBox(.3,.03,.035,.01),sc_M(c.x-i*.15,c.y+n*.15,c.z,0,0,o))
if(s.wheel){var u=s.wheel[0],d=s.wheel[1]
e.add("black",new THREE.TorusGeometry(.15,.016,5,GFX==="lite"?10:16),sc_M(u,d,r,0,PI/2,.35));[-1,1].forEach(function(t){slRod(e,"suit",slV(f.x,f.y-.04,r+t*.17),slV(u-.05,d-.02,r+t*.12),.045,6)})}}function slHoop(e,t,a,r,o,s){var n=o,i=Math.max(.01,r-a-n)
e.add("chrome",new THREE.TorusGeometry(n,.024,6,14,PI),sc_M(t,a+i,0,0,PI/2,0));[-1,1].forEach(function(r){slRod(e,"chrome",slV(t,a,r*n),slV(t,a+i,r*n),.024,8)})
if(s!=null)slRod(e,"chrome",slV(t,r-.02,0),slV(s[0],s[1],0),.02,8)}function slChutePack(e,t,a,r){if(GFX==="lite"){e.add("black",slBox(.22,.26,.3,.05),sc_M(t,a,r))
return}e.add("bag",slBox(.22,.26,.3,.05),sc_M(t,a,r))
e.add("black",slBox(.04,.3,.06,.01),sc_M(t+.02,a,r))
e.add("canopyT",slBox(.05,.05,.31,.01),sc_M(t-.09,a+.06,r))}function slEngine(e,t,a){var r=a.x,o=a.y,s=!!a.open,n=GFX==="lite",i=a.tips||[],l=o,c,f,u
var d=sc_gearReady(),p=t.kind==="v"||t.kind==="flat"?2:1,h=t.kind==="rotary"?t.rotors:t.kind==="two"?Math.min(4,t.n):Math.max(1,Math.ceil(t.n/p)),m=t.kind==="rotary"?.14*h+.18:t.kind==="two"?.17*h+.1:.105*h+.16
var v=r+m/2,T=r-m/2
if(s){if(t.kind==="v"&&d)sb_vee(e,r,o,m,h)
else if(t.kind==="v"){e.add("engine",slBox(m,.3,.44,.03),sc_M(r,o-.2,0))
e.add("black",slBox(m*.9,.12,.3,.03),sc_M(r,o-.41,0))
for(f=-1;f<=1;f+=2){e.add("engine",slBox(m*.96,.12,.16,.02),sc_M(r,o-.06,f*.2,f*.55,0,0))
e.add("cover",slBox(m*.92,.07,.15,.025),sc_M(r,o+.02,f*.25,f*.55,0,0))}slCylX(e,"chrome",v+.04,o-.24,0,.09,.05,14)}else if(t.kind==="flat"){e.add("engine",slBox(m,.26,.36,.03),sc_M(r,o-.2,0))
for(f=-1;f<=1;f+=2){e.add("engine",slBox(m*.96,.2,.12,.02),sc_M(r,o-.2,f*.27))
e.add("cover",slBox(m*.92,.16,.07,.025),sc_M(r,o-.2,f*.36))}}else if(t.kind==="i"){var x=t.diesel?.46:.36
e.add("engine",slBox(m,x,.28,.03),sc_M(r,o-x/2-.06,0))
e.add("black",slBox(m*.9,.12,.26,.03),sc_M(r,o-x-.1,0))
e.add("engine",slBox(m*.98,.1,.26,.02),sc_M(r,o-.03,0))
e.add(t.diesel?"satin":"cover",slBox(m*.94,.08,.22,.03),sc_M(r,o+.05,0))
slCylX(e,"chrome",v+.04,o-x*.7,0,.08,.05,14)}else if(t.kind==="rotary"){for(c=0;c<2*h+1;c++)e.add(c%2?"black":"alu",slBox(.06,.34,.42,.03),sc_M(v-.03-c*((m-.04)/(2*h)),o-.2,0))
var E=new THREE.Shape
for(c=0;c<3;c++){var b=PI/2+c*TAU/3,_=b+TAU/3,g=[Math.cos(b)*.12,Math.sin(b)*.12],R=[Math.cos(_)*.12,Math.sin(_)*.12],w=[Math.cos(b+TAU/6)*.085,Math.sin(b+TAU/6)*.085]
if(!c)E.moveTo(g[0],g[1])
E.quadraticCurveTo(w[0],w[1],R[0],R[1])}e.add("cover",new THREE.ExtrudeGeometry(E,{depth:.03,bevelEnabled:false,curveSegments:4}),sc_M(v+.005,o-.2,0,0,PI/2,0))
slCylX(e,"chrome",v+.05,o-.2,0,.03,.08,8)}else if(t.kind==="two"){e.add("engine",slBox(m,.24,.3,.04),sc_M(r,o-.32,0))
var S=n?4:8
for(c=0;c<h;c++){var M=v-.1-c*.17
for(u=0;u<S;u++)e.add("alu",sc_cyl(.075,10),sc_M(M,o-.2+u*(.2/S),0,0,0,0,1,.012,1))
e.add("engine",sc_cyl(.05,10),sc_M(M,o-.1,0,0,0,0,1,.22,1))
e.add("satin",slBox(.1,.05,.1,.02),sc_M(M,o+.03,0))}}}if(t.kind==="two"){for(c=0;c<h;c++){var y=v-.1-c*.17
slRod(e,"alu",slV(y,o-.25,.12),slV(y,o-.22,.26),.03,8)
e.add("chrome",new THREE.CylinderGeometry(.05,.03,.06,10,1,true),sc_M(y,o-.215,.29,PI/2,0,0))}l=Math.max(l,o+.08)}else if(t.asp==="blower"&&d)l=Math.max(l,sb_blower(e,t,r,o,v))
else if(t.asp==="blower"){var A=Math.min(.62,m*.85)
e.add("alu",slBox(A,.2,t.screw?.3:.28,t.screw?.08:.03),sc_M(r,o+.12,0))
if(!n)for(c=0;c<5;c++)e.add("satin",slBox(.012,.13,t.screw?.31:.29,.004),sc_M(r-A*.4+c*A*.2,o+.12,0))
e.add("satin",slBox(A+.04,.035,.32,.012),sc_M(r,o+.235,0))
e.add("chrome",sc_prof([[.16,0],[.2,.25],[.06,.29],[-.17,.23],[-.17,0]],.27,.012),sc_M(r+.03,o+.25,0))
e.add("well",slBox(.02,.19,.22,.006),sc_M(r+.215,o+.38,0,0,0,.16))
e.add("black",slBox(.035,.42,.11,.012),sc_M(v+.05,o-.02,0))
l=Math.max(l,o+.55)}else if(t.asp==="turbo"||t.asp==="twin"||t.asp==="centri"){e.add("alu",slBox(m*.8,.13,.22,.03),sc_M(r,o+.09,0))
var P=t.kind==="i"?[-.32]:t.asp==="twin"?[-.4,.4]:[.4],L=s?o-.12:o+.02
if(t.asp==="centri"){P=[0]}P.forEach(function(a){var n=t.asp==="centri"?v+.15:r+m*.15,l=t.asp==="centri"?o+.05:L
if(d)wk_turbo(e,n,l+.02,a,.075)
else{e.add("alu",sc_cyl(.11,16),sc_M(n,l,a,PI/2,0,0,1,.1,1))
sc_bell(e,n+.09,l+.03,a,.07)}if(t.asp!=="centri"&&!d)e.add("satin",sc_cyl(.09,14),sc_M(n-.02,l,a+(a<0?-.1:.1),PI/2,0,0,1,.08,1))
slRod(e,"alu",slV(n+.02,l+.1,a),slV(r+m*.3,o+.12,a*.25),.04,10)
if(t.asp!=="centri"){var c=slV(n-.12,l+.05,a*1.05),f=slV(n-.18,l+.4+(s?0:.05),a*1.08)
slRod(e,"chrome",c,f,.028,8)
i.push(f.clone())}})
e.add("alu",sc_cyl(.06,12),sc_M(v+.02,o+.1,0,0,0,-PI/2,1,.08,1))
l=Math.max(l,o+(t.asp==="centri"?.18:.45))}else if(t.inj||t.kind==="rotary"){var H=p===2&&t.kind==="v"?[-1,1]:[0],B=t.kind==="rotary"?h*2:h,I=t.kind==="rotary"?.24:.22
e.add("alu",slBox(m*.9,.08,H.length>1?.26:.14,.02),sc_M(r,o+.04,t.kind==="rotary"?.12:0))
H.forEach(function(a){for(var r=0;r<B;r++){var s=v-.08-r*((m-.14)/Math.max(1,B-1||1)),i=a*.09+(t.kind==="rotary"?.12:0),l=a*.22
if(d){sb_trumpet(e,s,o+.07,i,l,I+.05)
continue}e.add("chrome",sc_cyl(.026,8),sc_M(s,o+.08+I/2,i+Math.sin(l)*I*.5,l,0,0,1,I,1))
if(!n||r%2===0)e.add("chrome",new THREE.CylinderGeometry(.046,.028,.05,10,1,true),sc_M(s,o+.08+I+.02,i+Math.sin(l)*I,l,0,0))}})
l=Math.max(l,o+.36)}else if(t.carb){e.add("alu",slBox(m*.6,.08,.2,.02),sc_M(r,o+.05,0))
e.add("alu",slBox(.16,.08,.16,.02),sc_M(r,o+.12,0))
e.add("chrome",sc_cyl(.16,18),sc_M(r,o+.2,0,0,0,0,1,.07,1))
l=Math.max(l,o+.24)}else{e.add("alu",slBox(m*.8,.13,.22,.03),sc_M(r,o+.09,0))
e.add("alu",new THREE.CylinderGeometry(.06,.06,.1,12),sc_M(v+.02,o+.1,0,0,0,-PI/2))
l=Math.max(l,o+.16)}if(t.diesel){var O=T-.08,G=a.stackTop!=null?a.stackTop:o+.85
for(f=-1;f<=1;f+=2){var k=f*(a.stackZ||.18)
slRod(e,"chrome",slV(O,o-.15,k),slV(O,G,k),.045,12)
e.add("chrome",slBox(.11,.012,.1,.004),sc_M(O-.04,G+.02,k,0,0,.5))
i.push(slV(O,G+.05,k))}l=Math.max(l,G+.05)}if(s&&a.exh!=="none"&&!t.diesel){if(t.kind==="two"){for(c=0;c<h;c++){var C=v-.1-c*.17,F=-.24-c*.11,D=a.sideX!=null?Math.max(.8,C-a.sideX):1.1
slRod(e,"barrel",slV(C,o-.18,-.08),slV(C-.06,o-.3,F),.03,8)
e.add("barrel",slChamber(D),sc_M(C-.06,o-.3,F,0,0,PI/2))
i.push(slV(C-.06-D,o-.3,F))}}else if(t.kind==="rotary"){var V=-.24,z=o-.25
slRod(e,"barrel",slV(r,z,-.15),slV(r-.1,z,V-.1),.05,10)
var U=a.sideX!=null?a.sideX:r-1.2
slRod(e,"chrome",slV(r-.1,z,V-.1),slV(U,z-.05,V-.12),.055,12)
i.push(slV(U,z-.05,V-.12))}else{var N=t.kind==="i"?[-1]:[-1,1]
N.forEach(function(r){var s=t.kind==="flat"?.4:t.kind==="i"?.16:.3,l=t.kind==="flat"?o-.28:o-.12,c=t.kind==="i"?h:h,f,u=null
if(d){sb_headers(e,v,m,c,l,s,r,.2,a.exh==="side"?{x:a.sideX!=null?a.sideX:T-1.2,y:a.sideY!=null?a.sideY:l-.22,z:a.sideZ||s+.22}:null,i)
return}for(f=0;f<c;f++){var p=v-.07-f*((m-.14)/Math.max(1,c-1)),x=slV(p,l,r*s),E
if(a.exh==="side"){E=slV(p-.04,l-.12,r*(s+.16))
slRod(e,"chrome",x,E,.022,6)
slRod(e,"chrome",E,slV(T-.08,a.sideY!=null?a.sideY:l-.22,r*(a.sideZ||s+.22)),.022,6)}else{E=slV(p-.03,l+0,r*(s+.13))
var b=slV(p-.24,l+.16,r*(s+.2))
slRod(e,"chrome",x,E,.024,6)
slRod(e,"chrome",E,b,.026,6)
if(!n)e.add("well",new THREE.CircleGeometry(.024,6),function(){var e=sc_rodM(E,b)
e.multiply((new THREE.Matrix4).makeTranslation(0,.5,0)).multiply((new THREE.Matrix4).makeRotationX(-PI/2))
return e}())
if(f===0||f===c-1)i.push(b.clone())}}if(a.exh==="side"){var _=a.sideY!=null?a.sideY:l-.22,g=r*(a.sideZ||s+.22),R=a.sideX!=null?a.sideX:T-1.2
e.add("chrome",sc_cyl(.05,12),sc_rodM(slV(T-.08,_,g),slV(R,_,g)))
e.add("chrome",new THREE.CylinderGeometry(.06,.05,.08,12,1,true),sc_rodM(slV(R,_,g),slV(R-.08,_,g)))
i.push(slV(R-.1,_,g))}})}}if(t.n2o&&s&&!n){e.add("n2o",sc_cyl(.06,10),sc_M(T-.15,o-.15,.3,0,0,-PI/2,1,.5,1))}return l}function slChamber(e){var t="ch"+r3(e)
if(SLC.geo[t])return SLC.geo[t]
var a=[[0,.03],[.12,.035],[.42,.08],[.58,.085],[.82,.04],[.86,.018],[1,.018]],r=a.map(function(t){return new THREE.Vector2(t[1],t[0]*e)})
var o=new THREE.LatheGeometry(r,10)
return SLC.geo[t]=o}function slMats(e){var t=sc_mats(),a=sc_env()
function r(e,t,r,o,s){if(SLC.mat[e])return SLC.mat[e]
var n=new THREE.MeshStandardMaterial({color:sc(t),roughness:r,metalness:o})
if(a)n.envMap=a
if(s)for(var i in s)n[i]=s[i]
return SLC.mat[e]=n}return function(a){if(a==="paint")return sc_paint(e.color)
if(a==="acc"||a==="accent")return sc_paint(e.accent)
if(a==="cover")return sc_paint(e.eng.cover)
if(a==="helm"||a==="helmet")return sc_paint(slLum(e.color)>.04&&slLum(e.color)<.7?e.color:12002845)
if(a==="suit")return r("suit"+(e.rival?e.accent:0),e.rival?slLum(e.accent)>.5?12002845:14209732:14209732,.85,0)
if(a==="cglass")return r("cglass",923680,.04,.5,{transparent:true,opacity:.42,envMapIntensity:1.1,depthWrite:false})
if(a==="decal")return slAtlas(e)
if(a==="cast")return r("cast",4868684,.6,.5)
if(a==="canopyT")return r("canopyT",15029803,.8,0)
if(a==="n2o")return r("n2o",2577336,.3,.5)
return t[a]||t.black}}function slBuild(e,t,a,r){for(var o in e){if(o==="add"||!e[o].length)continue
var s=new THREE.Mesh(sc_merge(e[o]),a(o))
s.name="sl_"+o
s.receiveShadow=true
s.castShadow=!(o==="decal"||o==="cglass"||o==="well"||WK_NOSHADOW[o]||r&&o!=="paint")
if(o==="decal")s.renderOrder=2
if(o==="cglass"||o==="pane")s.renderOrder=3
t.add(s)}}function saltCarV2(e,t,a){var r=new THREE.Group,o=new THREE.Group,s=sc_bin(),n=sc_bin(),i=GFX==="lite",l=i?2:3,c=t.eng,f=[],u,d=[],p=sb_body(e,t)
r.add(o)
if(e==="streamliner")u=slStreamliner(s,n,t,c,a,f,d,l,p)
else if(e==="lakester")u=slLakester(s,n,t,c,a,f,d,l,p)
else u=slRoadster(s,n,t,c,a,f,d,l,p)
var h=slMats(t)
slBuild(s,o,h,i)
slBuild(n,r,h,i)
if(f.length>4)f=[f[0],f[1],f[f.length-2],f[f.length-1]]
r.userData={body:e,me:u,piv:o,wheels:[],tips:f,chutes:[],A:[{chT:0,chC:0,chS:0,pitch:0},{chT:0,chC:0,chS:.7,pitch:0}],pitch:0,pv:0,strip:false,livSpots:d,look:t}
return r}function slStreamliner(e,t,a,r,o,s,n,i,l){var c=.92,f=.48,u=-2.55,d=a.nose==="needle"?7.55:7.3,p,h
var m=[[u,.3,.62,.16,.12,.08,0],[u+.22,.2,.78,.34,.18,.08,0],[-1.8,.13,.88,.45,.21,.06,.01],[-.9,.11,c,f,.22,.05,.015],[4.2,.11,c,f,.22,.05,.015],[5.3,.12,.84,.47,.2,.05,.01]]
if(a.nose==="needle")m.push([6.3,.14,.66,.4,.2,.08,0],[7,.2,.45,.22,.12,.06,0],[d,.3,.34,.025,.012,.012,0])
else m.push([6.3,.125,.55,.46,.15,.04,0],[6.95,.14,.3,.44,.08,.03,0],[d,.16,.19,.41,.015,.012,0])
if(l)sb_streamliner(e,l)
else{e.add("paint",slLoft(m,i,i===2?3:4));[[0,.25],[4.6,.24]].forEach(function(t){for(h=-1;h<=1;h+=2){var a=h*(f+.001)
e.add("seam",slBox(1,.012,.004,.001),sc_M(t[0],.62,a))
e.add("seam",slBox(.012,.5,.004,.001),sc_M(t[0]-.5,.37,a))
e.add("seam",slBox(.012,.5,.004,.001),sc_M(t[0]+.5,.37,a))
e.add("black",slBox(1,.03,.02,.004),sc_M(t[0],.125,h*(f-.004)))}})
for(h=-1;h<=1;h+=2)e.add("acc",slBox(5,.07,.012,.004),sc_M(1.65,.2,h*(f+.002)))
var v=3.55
e.add("cglass",saltLathe(1.5,.22,[[0,.05],[.2,.8],[.5,1],[.8,.85],[1,.1]],i===2?12:20),sc_M(v-.75,c-.02,0,0,0,0,1,.78,.95))
slDriver(e,v+.46,.58,0,1.12,{})
e.add("paint",slLoft([[2,c-.1,c+.02,.06,.04,.01,0],[2.45,c-.1,c+.15,.15,.09,.01,.02],[v-.62,c-.1,c+.2,.16,.1,.01,.03],[v-.5,c-.1,c+.08,.12,.06,.01,0]],i,2))}if(l)slDecal2(e,SL_ATL.numT,-2.02,1.005,.031,.62,.325)
else{var T=new THREE.Shape
T.moveTo(u+.1,0)
T.lineTo(-.4,0)
T.lineTo(-1.55,.98)
T.lineTo(-2.2,1.02)
T.lineTo(u+.05,.55)
T.lineTo(u+.1,0)
e.add("acc",new THREE.ExtrudeGeometry(T,{depth:.05,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1}),sc_M(0,c-.25,-.025))
slDecal2(e,SL_ATL.numT,-1.75,c+.33,.04,.82,.43)}if(!l)for(h=-1;h<=1;h+=2){slCylX(e,"satin",u-.08,.49,h*.1,.07,.5,12)
e.add("well",new THREE.CircleGeometry(.06,12),sc_M(u-.335,.49,h*.1,0,-PI/2,0))}e.add("black",slBox(7,.02,.5,.008),sc_M(2,.105,0))
if(o)for(h=-1;h<=1;h+=2){e.add("acc",slBox(.5,.025,.3,.008),sc_M(u+.55,.36,h*(f-.05),0,0,-.08))
e.add("acc",slBox(.32,.02,.2,.006),sc_M(5.9,.22,h*.5,0,h*.05,-.05))}var x=1,E=c-.18
if(r.asp==="blower")slEngine(e,r,{x:x,y:E,open:false,tips:[]})
else if(r.asp==="turbo"||r.asp==="twin"||r.asp==="centri"){for(h=-1;h<=1;h+=2){if(r.asp!=="twin"&&h<0)continue
if(l){e.add("paint",sc_gear("cowl"),sc_M(x+.25,c-.02,h*.25,0,0,0,.62,.75,.42))
continue}e.add("paint",sc_prof([[.45,0],[.25,.1],[-.25,.14],[-.35,0]],.2,.02),sc_M(x+.4,c-.01,h*.26))
e.add("well",slBox(.02,.1,.16,.004),sc_M(x+.16,c+.06,h*.26,0,0,.3))}if(r.asp!=="centri")for(h=-1;h<=1;h+=2){if(r.asp!=="twin"&&h<0)continue
var b=slV(x-.3,c-.05,h*.3),_=slV(x-.38,c+.2,h*.32)
if(l)wk_stack(e,"chrome",_.x,c-.05,_.y,_.z,.036)
else slRod(e,"chrome",b,_,.03,8)
s.push(_.clone())}}else if(l)e.add("paint",sc_gear("cowl"),sc_M(x+.25,c-.02,0,0,0,0,.8,1,.62))
else{e.add("paint",sc_prof([[.55,0],[.35,.16],[-.2,.24],[-.35,.22],[-.4,0]],.26,.02),sc_M(x+.4,c-.01,0))
e.add("well",slBox(.02,.16,.2,.004),sc_M(x+.12,c+.12,0,0,0,.35))}if(r.diesel){for(h=-1;h<=1;h+=2){var g=slV(x-.55,c-.1,h*.3),R=slV(x-.62,c+.32,h*.32)
slRod(e,"chrome",g,R,.04,10)
s.push(R.clone())}}if(r.kind==="rotary"){e.add("chrome",sc_cyl(.07,12),sc_rodM(slV(x-.2,.36,-f+.05),slV(x-.55,.34,-f-.04)))
s.push(slV(x-.6,.34,-f-.05))}if(r.kind==="two"){for(h=-1;h<=1;h+=2){slCylX(e,"barrel",u-.05,.26,h*.07,.025,.4,8)
s.push(slV(u-.3,.26,h*.07))}}if(!s.length)s.push(slV(-1.2,.3,-f-.02),slV(-1.2,.3,f+.02))
var w=f+.004
if(!l){slDecal2(e,SL_ATL.sp[0],.98,.62,w,.8,.245)
slDecal2(e,SL_ATL.sp[1],.98,.37,w,.7,.215)
slDecal2(e,SL_ATL.numB,1.98,.55,w,.68,.425)
slDecal2(e,SL_ATL.cls,1.98,.26,w+.002,.5,.155)
slDecal2(e,SL_ATL.sp[2],2.98,.62,w,.8,.245)
slDecal2(e,SL_ATL.sp[3],2.98,.37,w,.7,.215)
if(GFX!=="lite"){slDecal2(e,SL_ATL.rail,-.42,.7,w,.8,.09)
slDecal2(e,SL_ATL.tech,3.62,.37,w,.16,.16)
slDecal2(e,SL_ATL.club,3.8,.62,w,.5,.235)
slDecal2(e,SL_ATL.sp[4],-1.35,.55,.43,.55,.17)}}slDecal(e,SL_ATL.numB,[-.3,c+.004,0],[0,0,1],[1,0,0],.55,.36)
t.add("rubber",slTyre(.343,.18,.21),sc_M(0,.343,-.25,PI/2,0,0))
t.add("rubber",slTyre(.343,.18,.21),sc_M(0,.343,.25,PI/2,0,0))
t.add("rubber",slTyre(.33,.14,.2),sc_M(4.6,.33,-.24,PI/2,0,0))
t.add("rubber",slTyre(.33,.14,.2),sc_M(4.6,.33,.24,PI/2,0,0))
n.push({role:"hood",w:.8,h:.26,p:[.3,c+.005,0],u:[0,0,1],v:[1,0,0]},{role:"side",w:.7,h:.22,p:[4.3,.32,w+.003],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.7,h:.22,p:[4.3,.32,-w-.003],u:[-1,0,0],v:[0,1,0]})
return{rr:.343,anchor:slV(u-.3,.49,0),chuteLen:9,chuteRise:.7,chuteR:1.15,len:d-u,tail:u-.3,nose:d,top:c+.2,wb:4.6}}function slLakester(e,t,a,r,o,s,n,i,l){var c=5.7,f=.44,u=-1.75,d=.56,p=i===2?20:28,h,m,v=d+f
var T=[[0,.03],[.14,.42],[.32,.82],[.52,1],[.72,.96],[.86,.8]],x=slPchip([0,.14,.32,.52,.72,.86,.935,1],[.03,.42,.82,1,.96,.8,.56,0])
var E=function(e){var t=Math.max(.02,x(clamp((e-u)/c,0,1)))*f
return[t*.94,t*.86]},b=function(e){return d+E(e)[0]}
if(l){sb_lakester(e,l)
E=function(e){var t=l.rows,a=1
while(a<t.length-1&&t[a][0]<e)a++
var r=clamp((e-t[a-1][0])/(t[a][0]-t[a-1][0]),0,1),o=lerp(t[a-1][4],t[a][4],r)
return[o*.94/.86,o]}}else{e.add("paint",saltLathe(c*.86,f,T.map(function(e){return[e[0]/.86,e[1]]}),p),sc_M(u,d,0,0,0,0,1,.94,.86))
e.add("alu",saltLathe(c*.14,f,[[0,.8],[.35,.56],[.75,.28],[1,0]],p),sc_M(u+c*.86,d,0,0,0,0,1,.94,.86));[.2,.45,.7].forEach(function(t){var a=u+c*t,r=Math.max(.02,x(t))*f*1.01
e.add("seam",new THREE.TorusGeometry(r,.005,3,p),sc_M(a,d,0,0,PI/2,0,.86,.94,1))})
e.add("satin",slBox(c*.3,.01,.012,.004),sc_M(u+c*.55,b(u+c*.55)+.002,0))
e.add("chrome",sc_cyl(.06,12),sc_M(2.3,b(2.3)-.005,0,0,0,0,1,.03,1))
for(m=0;m<2;m++){var _=1.85+m*.18
e.add("chrome",slBox(.1,.05,.05,.01),sc_M(_,b(_)+.01,0))}var g=1.2
e.add("well",slBox(.75,.02,.5,.01),sc_M(g,b(g)-.002,0))
e.add("black",slBox(.8,.03,.55,.012),sc_M(g,b(g)-.012,0))
slDriver(e,g-.12,d+.02,0,.32,{wheel:[g+.42,d+.4]})
e.add("cglass",new THREE.CylinderGeometry(.3,.3,.16,12,1,true,-.9,1.8),sc_M(g+.5,v+.07,0,0,PI/2,.35))
slHoop(e,g-.65,v-.05,v+.42,.2,[g-1.05,v-.06])
e.add("paint",slLoft([[.1,v-.1,v-.03,.05,.03,.01,0],[.35,v-.1,v+.18,.12,.08,.01,.01],[g-.6,v-.1,v+.3,.15,.1,.01,.02],[g-.48,v-.1,v+.2,.14,.08,.01,0]],i,2))}if(!l){var R=new THREE.Shape
R.moveTo(-.62,0)
R.lineTo(.05,0)
R.lineTo(-.3,.36)
R.lineTo(-.56,.38)
R.lineTo(-.62,0)
e.add("acc",new THREE.ExtrudeGeometry(R,{depth:.025,bevelEnabled:false}),sc_M(-1,d+.08,-.0125))}slEngine(e,r,{x:-.3,y:b(-.3)-.06,open:false,tips:s,stackTop:v+.45,stackZ:.13})
if(!r.diesel&&r.kind!=="two"&&r.kind!=="rotary")for(h=-1;h<=1;h+=2){for(m=0;m<2;m++){var w=slV(-.15-m*.24,d+.06,h*f*.75),S=slV(-.36-m*.24,d+.3,h*(f*.75+.12))
if(l)wk_tube(e,"chrome",[[w.x+.04,w.y,w.z-h*.05],[w.x-.02,w.y+.03,w.z+h*.05],[w.x-.12,w.y+.15,w.z+h*.11],[S.x-.03,S.y+.06,S.z+h*.02]],.028,12,12)
else slRod(e,"chrome",w,S,.028,8)
if(m)s.push(S.clone())}}if(r.kind==="two")for(h=-1;h<=1;h+=2){e.add("barrel",slChamber(1.3),sc_M(-.3,d-.3,h*.26,0,0,PI/2))
s.push(slV(-1.6,d-.3,h*.26))}if(r.kind==="rotary"){slRod(e,"chrome",slV(-.1,d-.1,-f*.8),slV(-.9,d-.18,-f-.06),.06,12)
s.push(slV(-.95,d-.18,-f-.06))}var M=.62,y=.56
for(h=-1;h<=1;h+=2){slRod(e,"tube",slV(0,.36,h*f*.7),slV(0,.36,h*(M-.07)),.035,8)
slRod(e,"tube",slV(0,.3,h*(M-.1)),slV(1,d-.2,h*.3),.016,6)
slRod(e,"chrome",slV(2.9,.33,h*(y-.08)),slV(2.2,d-.12,h*.18),.016,6)
slRod(e,"chrome",slV(2.9,.36,h*(y-.08)),slV(2.9,.36,h*.1),.02,6)
e.add("black",slBox(.06,.12,.05,.01),sc_M(2.9,.33,h*(y-.07)))}e.add("chrome",slBox(.05,.045,y*2-.16,.01),sc_M(2.9,.36,0))
slWheel(t,0,-M,.355,.13,{moon:a.moon})
slWheel(t,0,M,.355,.13,{moon:a.moon})
slWheel(t,2.9,-y,.33,.1,{moon:a.moon})
slWheel(t,2.9,y,.33,.1,{moon:a.moon})
if(o)for(h=-1;h<=1;h+=2)e.add("acc",slBox(.34,.022,.26,.006),sc_M(3.4,d-.08,h*.36,0,0,.12))
if(!s.length)s.push(slV(-.3,d+.2,-.5),slV(-.3,d+.2,.5))
if(l)slDecal2(e,SL_ATL.numT,-1.49,.835,.0205,.36,.19)
else{for(h=-1;h<=1;h+=2){slDecalTank(e,SL_ATL.numB,1.75,d,.06,.56,.35,h,E)
slDecalTank(e,SL_ATL.cls,-1,d,.02,.4,.125,h,E)
slDecalTank(e,SL_ATL.sp[0],.6,d,.1,.62,.19,h,E)
slDecalTank(e,SL_ATL.sp[1],2.75,d,.02,.5,.155,h,E)
if(GFX!=="lite"){slDecalTank(e,SL_ATL.sp[2],.6,d,-.12,.5,.155,h,E)
slDecalTank(e,SL_ATL.tech,-.25,d,-.13,.13,.13,h,E)
slDecalTank(e,SL_ATL.rail,1.6,d,-.2,.9,.085,h,E)}}slDecal(e,SL_ATL.numT,[-1.4,d+.27,.015],[1,0,0],[0,1,0],.26,.14)
slDecal(e,SL_ATL.numT,[-1.4,d+.27,-.015],[-1,0,0],[0,1,0],.26,.14)}n.push({role:"hood",w:.5,h:.22,p:[2.6,b(2.6)+.012,0],u:[0,0,1],v:[1,0,0]})
return{rr:.355,anchor:slV(u-.05,d,0),chuteLen:6.5,chuteRise:.5,chuteR:.9,len:c,tail:u,nose:u+c,top:v+.42,wb:2.9}}function slRoadster(e,t,a,r,o,s,n,i,l){var c,f,u=l?1.05:1
if(l)sb_roadster(e,l)
else{for(c=-1;c<=1;c+=2){e.add("black",slBox(3.85,.16,.07,.015),sc_M(.9,.46,c*.38))}e.add("black",slBox(.08,.1,.8,.01),sc_M(2.6,.42,0))
e.add("paint",slLoft([[-1.18,.5,.82,.42,.3,.05,0],[-1.05,.42,.95,.58,.26,.04,.01],[-.55,.4,u,.62,.13,.03,.015],[.9,.4,u,.61,.1,.03,.015],[1.28,.42,u+.02,.52,.1,.03,.01]],i,3))
e.add("well",slBox(.92,.008,.96,.003),sc_M(.2,u+.004,0))
e.add("black",slBox(.05,.05,1,.02),sc_M(.68,u+.01,0))
e.add("black",slBox(.05,.05,1,.02),sc_M(-.28,u+.01,0))
for(c=-1;c<=1;c+=2)e.add("black",slBox(.98,.05,.05,.02),sc_M(.2,u+.01,c*.49))
e.add("black",slBox(.2,.2,.7,.04),sc_M(-.28,u,0))
e.add("cglass",slBox(.02,.18,.9,.005),sc_M(1.08,u+.12,0,0,0,.28))
for(c=-1;c<=1;c+=2)slRod(e,"chrome",slV(1.12,u,c*.46),slV(1.04,u+.23,c*.46),.014,6)
e.add("chrome",slBox(.025,.02,.94,.006),sc_M(1.04,u+.23,0))
slDriver(e,-.02,.68,0,.3,{wheel:[.6,u+.1]})
slHoop(e,-.5,u-.02,u+.5,.3,[-1,.85])
var d=2.62,p=.5,h=new THREE.Shape,m=new THREE.Path
h.moveTo(0,0)
h.lineTo(.17,0)
h.quadraticCurveTo(.21,0,.215,.05)
h.lineTo(.27,.56)
h.quadraticCurveTo(.275,.66,.19,.66)
h.lineTo(-.19,.66)
h.quadraticCurveTo(-.275,.66,-.27,.56)
h.lineTo(-.215,.05)
h.quadraticCurveTo(-.21,0,-.17,0)
h.lineTo(0,0)
m.moveTo(0,.035)
m.lineTo(.16,.035)
m.quadraticCurveTo(.18,.035,.183,.06)
m.lineTo(.235,.55)
m.quadraticCurveTo(.238,.625,.18,.625)
m.lineTo(-.18,.625)
m.quadraticCurveTo(-.238,.625,-.235,.55)
m.lineTo(-.183,.06)
m.quadraticCurveTo(-.18,.035,-.16,.035)
m.lineTo(0,.035)
h.holes.push(m)
var v=(new THREE.Matrix4).compose(slV(d,p,0),(new THREE.Quaternion).setFromEuler(new THREE.Euler(0,PI/2,.1,"ZYX")),slV(1,1,1))
var T=new THREE.ExtrudeGeometry(h,{depth:.1,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:GFX==="lite"?2:5})
T.translate(0,0,-.08)
e.add("chrome",T,v)
var x=new THREE.ShapeGeometry(new THREE.Shape(m.getPoints(4)))
e.add("satin",x,v.clone().multiply((new THREE.Matrix4).makeTranslation(0,0,-.05)))
for(f=-5;f<=5;f+=GFX==="lite"?2:1){var E=f*.038
e.add("chrome",slBox(.01,.56-Math.abs(f)*.006,.006,.002),v.clone().multiply((new THREE.Matrix4).makeTranslation(E,.33,-.04)))}e.add("chrome",sc_cyl(.03,10),v.clone().multiply((new THREE.Matrix4).makeTranslation(0,.69,-.04)).multiply((new THREE.Matrix4).makeScale(1,.06,1)))
e.add("black",slBox(.1,.56,.5,.02),sc_M(d-.14,p+.3,0))}var b=r.diesel?{x:1.85,y:.92}:{x:1.88,y:.86}
slEngine(e,r,{x:b.x,y:b.y,open:true,exh:r.kind==="v"||r.kind==="flat"?"zoomie":"side",sideX:.55,sideY:.36,sideZ:.68,tips:s,stackTop:u+.55,stackZ:.2})
var _=2.75,g=l?.7:.66,R=l?.81:.72
e.add("chrome",sc_prof([[-.6,.31],[-.45,.31],[-.24,.2],[.24,.2],[.45,.31],[.6,.31],[.6,.36],[.45,.36],[.24,.25],[-.24,.25],[-.45,.36],[-.6,.36]],.05,.006),sc_M(_,0,0,0,PI/2,0))
e.add("satin",slBox(.05,.03,.9,.01),sc_M(_-.05,.47,0,0,0,0))
for(c=-1;c<=1;c+=2){slRod(e,"chrome",slV(_,.31,c*.5),slV(1.9,.42,c*.08),.016,6)
slRod(e,"chrome",slV(_,.33,c*.5),slV(1.9,.42,c*.32),.016,6)
slRod(e,"satin",slV(_-.06,.33,c*.52),slV(_-.15,.55,c*.4),.022,6)
slRod(e,"chrome",slV(_,.31,c*.56),slV(_,.31,c*(g-.05)),.03,8)}slChutePack(e,-1.25,.72,0)
e.add("satin",slBox(.06,.06,1.25,.01),sc_M(0,.343,0))
if(o){e.add("paint",sc_prof([[0,0],[-.5,0],[-.5,.2],[-.42,.2]],1.16,.01),sc_M(-.6,.85,0))
e.add("acc",slBox(.12,.02,1.18,.006),sc_M(-1.06,1.06,0,0,0,0))
for(c=-1;c<=1;c+=2)e.add("paint",sc_prof([[.05,0],[-.55,0],[-.55,.3]],.016,.004),sc_M(-.58,.82,c*.59))}slWheel(t,0,-R,.343,.27,{moon:a.moon})
slWheel(t,0,R,.343,.27,{moon:a.moon})
slWheel(t,_,-g,.31,.12,{moon:a.moon})
slWheel(t,_,g,.31,.12,{moon:a.moon})
if(!s.length)s.push(slV(.45,.36,-.68),slV(.45,.36,.68))
var w=.615
if(l)for(c=-1;c<=1;c+=2)sb_drum(t,_,.31,c*(g-.05),.13)
else{slDecal2(e,SL_ATL.numB,.35,.7,w,.52,.33)
slDecal2(e,SL_ATL.cls,-.55,.82,w,.38,.12)
slDecal2(e,SL_ATL.sp[0],1,.7,w-.006,.42,.13)
slDecal2(e,SL_ATL.sp[1],-.55,.62,w,.42,.13)
if(GFX!=="lite"){slDecal2(e,SL_ATL.rail,.25,.48,w,1.1,.12)
slDecal2(e,SL_ATL.tech,1,.53,w-.006,.1,.1)}slDecal(e,SL_ATL.numT,[-.85,.94,0],[0,0,1],[1,0,0],.5,.26)}if(l)n.push({role:"hood",w:.4,h:.15,p:[.99,1.088,0],u:[0,0,1],v:[1,0,0]},{role:"side",w:.46,h:.14,p:[-.39,.63,.658],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.46,h:.14,p:[-.39,.63,-.658],u:[-1,0,0],v:[0,1,0]})
else n.push({role:"hood",w:.5,h:.18,p:[.98,u+.025,0],u:[0,0,1],v:[1,0,0]},{role:"side",w:.42,h:.13,p:[1,.53,w+.002],u:[1,0,0],v:[0,1,0]},{role:"side",i:1,w:.42,h:.13,p:[1,.53,-w-.002],u:[-1,0,0],v:[0,1,0]})
return{rr:.343,anchor:slV(-1.4,.72,0),chuteLen:5.5,chuteRise:.45,chuteR:.85,len:4.4,tail:-1.4,nose:_+.31,top:u+.5,wb:_}}function saltAlteredV2(e,t){var a=e.eng,r={asp:a.asp==="blower"?"blower":a.asp==="centri"?"centri":a.asp==="twin"?"twin":a.asp==="turbo"?"turbo":"na",ic:a.ic,n2o:a.n2o,diesel:a.diesel,style:"muscle"}
var o=stripCar("street",e.color,26.5,r),s=o.userData,n=s.meta,i=new THREE.Group,l=s.bodyGroup.children[0],c=sc_bin(),f=sc_mats(),u,d
o.position.x=-n.xr
i.add(o)
var p=slDoorMat(e)
s.liv.dm=p
s.liv.num=e.num
for(u=0;u<s.liv.door.length;u++)s.liv.door[u].material=p
for(u=0;u<s.liv.banner.length;u++)s.liv.banner[u].visible=false
var h=s.lights.head[0]
if(h){h.geometry.computeBoundingBox()
var m=h.geometry.boundingBox,v=h.geometry.attributes.position,T=[new THREE.Box3,new THREE.Box3],x=new THREE.Vector3
for(u=0;u<v.count;u++){x.fromBufferAttribute(v,u)
T[x.z<0?0:1].expandByPoint(x)}T.forEach(function(e){if(e.isEmpty())return
var t=e.getCenter(new THREE.Vector3),a=e.getSize(new THREE.Vector3),r=e.max.x+.004
if(GFX!=="lite")c.add("alu",slBox(.01,a.y*1.04,a.z*1.04,.003),sc_M(r,t.y,t.z))
c.add("black",slBox(.008,.03,Math.hypot(a.y,a.z)*.95,.002),sc_M(r+.006,t.y,t.z,Math.atan2(a.y,a.z),0,0))
c.add("black",slBox(.008,.03,Math.hypot(a.y,a.z)*.95,.002),sc_M(r+.006,t.y,t.z,-Math.atan2(a.y,a.z),0,0))})
h.visible=false}var E=n.anchor
slChutePack(c,E.x+.06,E.y+.12,0)
var b=new THREE.Box3
s.liv.door.forEach(function(e){e.geometry.computeBoundingBox()
b.union(e.geometry.boundingBox)})
if(!b.isEmpty()){var _=b.max.z+.003,g=b.min.y
if(GFX!=="lite"){slDecal2(c,SL_ATL.rail,(b.min.x+b.max.x)/2,g-.1,_-.012,1.3,.13)
if(!sc_body2("street","nova"))slDecal2(c,SL_ATL.sp[0],b.max.x+.62,g+.12,_-.04,.42,.13)}}var R=sc_bin()
if(GFX!=="lite")s.carriers.forEach(function(t){var a=t.userData,r=a.side
R.add(e.moon==="paint"?"paint":"chrome",slMoonGeo(a.r*.58,a.r*.12,GFX==="lite"?12:18),sc_M(t.position.x,t.position.y,t.position.z+r*a.hw*.9,r*PI/2,0,0))})
slBuild(R,o,slMats(e),true)
var w=[]
if(a.diesel){for(d=-1;d<=1;d+=2){var S=n.xf-.85,M=slV(S,.9,d*.32),y=slV(S-.06,1.5,d*.34)
slRod(c,"chrome",M,y,.045,12)
w.push(y)}}if(a.kind==="rotary"){slRod(c,"chrome",slV(n.xf-1,.3,-.7),slV(n.xr+.9,.22,-.82),.05,12)}if(a.kind==="two")for(d=-1;d<=1;d+=2)slCylX(c,"barrel",n.xr-1.05,.28,d*.3,.03,.3,8)
if(t){var A=l.getObjectByName("sc_paint"),P={x:n.xr-.95,y:1.1,z:.7}
if(A){var L=A.geometry.attributes.position,H=1e9,B
for(B=0;B<L.count;B++)H=Math.min(H,L.getX(B))
P.y=0
P.z=0
for(B=0;B<L.count;B++)if(L.getX(B)<H+.14){P.y=Math.max(P.y,L.getY(B))
P.z=Math.max(P.z,Math.abs(L.getZ(B)))}P.x=H+.1}c.add("black",sc_prof([[.12,0],[-.14,0],[-.16,.12],[-.04,.07]],P.z*2-.06,.008),sc_M(P.x,P.y-.01,0))
for(d=-1;d<=1;d+=2)c.add("black",slBox(.32,.17,.012,.004),sc_M(P.x-.02,P.y+.05,d*(P.z-.03)))}slBuild(c,l,slMats(e),GFX==="lite")
if(!w.length)w=s.exhaustTips.slice(0,2)
i.userData={body:"altered",me:{rr:n.rr,anchor:n.anchor.clone().add(new THREE.Vector3(-n.xr,0,0)),len:4.6,tail:-2.3-n.xr,nose:2.3-n.xr,top:1.4,wb:n.xf-n.xr},strip:true,car:o,chutes:[],A:[],piv:l,tips:w,look:e}
return i}function slDoorMat(e){var t="door|"+e.key
if(SLC.mat[t])return SLC.mat[t]
var a=sc_canvas(512,200),r=a.getContext("2d"),o="'Chakra Petch','Barlow Condensed','Arial Narrow',Arial,sans-serif"
r.clearRect(0,0,512,200)
spRRect(r,6,6,300,188,14)
r.fillStyle="#f4efe2"
r.fill()
r.lineWidth=7
r.strokeStyle="#141414"
r.stroke()
r.fillStyle="#141414"
r.textAlign="center"
r.textBaseline="middle"
r.font="700 "+(e.num.length>3?110:140)+"px "+o
r.fillText(e.num,156,104,270)
r.fillStyle="#f4efe2"
r.fillRect(318,120,188,66)
r.strokeStyle="#141414"
r.lineWidth=5
r.strokeRect(321,123,182,60)
r.fillStyle="#141414"
r.font="700 44px "+o
r.fillText(e.cls||"ALT",412,156,170)
slSponsor(r,SL_SPONSORS[e.sponsors[0]],316,12,192,100)
var s=sc_ctex(a),n=new THREE.MeshStandardMaterial({map:s,transparent:true,depthWrite:false,roughness:.3,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3})
var i=sc_env()
if(i)n.envMap=i
n.userData.perBuild=true
n.userData.ownMaps=[s]
SLC.mat[t]=n
return n}function saltCarsPrune(){for(var e in SALT.cars){var t=SALT.cars[e]
if(t===SALT.cur)continue
if(t.parent)t.parent.remove(t)
t.traverse(function(e){if(e.geometry&&!e.geometry.__cached&&e.name&&e.name.indexOf("sl_")===0)e.geometry.dispose()})
delete SALT.cars[e]}}var SB_FOR={streamliner:"liner",lakester:"tank",roadster:"deuce"}
function sb_body(e,t){return wk_body(SB_FOR[e]+(e==="streamliner"?t.nose.charAt(0):""))}function sb_dress(e,t){var a=new THREE.Matrix4,r,o
for(r in t.parts)e.add(r,t.parts[r],a),e[r].push({g:t.parts[r],m:_scMir,mir:true})
if(!t.sheets){t.sheets=[]
for(o in t.decals){var s=o.slice(0,2)==="sp"?SL_ATL.sp[+o.charAt(2)]:SL_ATL[o]
t.sheets.push(sb_sheet(t.decals[o],s,false),sb_sheet(t.decals[o],s,true))}}t.sheets.forEach(function(t,r){if(r&1)e.decal.push({g:t,m:_scMir,mir:true})
else e.add("decal",t,a)})}function sb_sheet(e,t,a){var r=e.clone(),o=r.attributes.uv,s
for(s=0;s<o.count;s++)o.setXY(s,(t[0]+(a?1-o.getX(s):o.getX(s))*t[2])/SL_ATL.W,1-(t[1]+(1-o.getY(s))*t[3])/SL_ATL.H)
return r}function sb_hoop(e,t,a,r,o,s){var n=o*.55,i
for(i=-1;i<=1;i+=2){wk_tube(e,"tube",[[t,a,i*o],[t,r-n,i*o],[t,r-n*.3,i*(o-n*.3)],[t,r,i*(o-n)],[t,r,0]],.021,18)
if(s)slRod(e,"tube",slV(t,r-n*.5,i*(o-n*.2)),slV(s[0],s[1],i*s[2]),.017,8)}}function sb_driver(e,t,a,r,o,s,n){sc_gearAdd(e,sc_M(t,a,0),"helm","helmet","visor","visor","hans","black")
e.add("suit",sc_gear("chest"),sc_M(t,a,0,0,0,0,1,1,n))
sb_wheel(e,r,o,s)
for(var i=-1;i<=1;i+=2){wk_tube(e,"suit",[[t+.02,a-.25,i*.235*n],[t+.09,a-.36,i*.275*n],[lerp(t,r,.55),Math.min(a-.42,o-.06),i*.245*n],[r-.05,o-.01,i*.145]],.046,12,10)
e.add("black",slSph(.047,12,8),sc_M(r-.02,o+.01,i*.135))}}function sb_wheel(e,t,a,r){e.add("black",new THREE.TorusGeometry(.135,.014,6,20),sc_M(t,a,0,0,PI/2,r))
e.add("satin",slBox(.012,.03,.26,.004),sc_M(t,a,0,0,0,r))}function sb_streamliner(e,t){sb_dress(e,t)
wk_driver(e,3.2,.955,0)
e.add("black",slBox(1.4,.02,.44,.004),sc_M(3.56,.835,0))
e.add("satin",slBox(.05,.1,.26,.02),sc_M(3.98,.875,0))
sb_wheel(e,3.8,.9,.5)
var a=t.rows[t.rows.length-1][0]+.01,r=(t.rows[t.rows.length-1][1]+t.rows[t.rows.length-1][3])/2
slRod(e,"satin",slV(a-.05,r,0),slV(a+.3,r,0),.007,6)}function sb_lakester(e,t){sb_dress(e,t)
sb_driver(e,.93,1.13,1.4,.92,.4,.74)
e.add("black",slBox(.1,.52,.4,.04),sc_M(.8,.7,0,0,0,.1))
e.add("black",slBox(.46,.1,.42,.04),sc_M(1.04,.42,0))
e.add("satin",slBox(.06,.16,.36,.02),sc_M(1.7,.83,0))
slRod(e,"satin",slV(1.4,.92,0),slV(1.7,.8,0),.014,6)
sb_hoop(e,.86,.9,1.345,.2,[.36,1,.16])}function sb_roadster(e,t){var a,r
sb_dress(e,t)
t.meta.bars.forEach(function(t){var a=(t[1]+t[2])/2,r=slBox(.01,t[2]-t[1],.007,.002);[-1,1].forEach(function(o){if(t[0]||o>0)e.add("chrome",r,sc_M(2.625-.1*(a-.5),a,o*t[0],0,0,.1))})})
e.add("black",slBox(.14,.44,.92,.05),sc_M(-.17,.8,0,0,0,.16))
e.add("black",slBox(.44,.14,.92,.05),sc_M(.08,.63,0))
e.add("paint",slBox(.05,.15,.9,.02),sc_M(.8,.93,0))
for(r=0;r<3;r++){e.add("chrome",sc_cyl(.042,16),sc_M(.772,.94,-.12+r*.12,0,0,PI/2,1,.012,1))
e.add("well",new THREE.CircleGeometry(.035,16),sc_M(.764,.94,-.12+r*.12,0,-PI/2,0))}sb_driver(e,0,1.245,.42,1.02,.45,1)
slRod(e,"satin",slV(.42,1.02,0),slV(.8,.86,0),.014,6)
sb_hoop(e,-.3,.86,1.485,.27,[-.86,1,.24])
e.add("black",slBox(.07,.17,.2,.03),sc_M(-.21,1.255,0))
slRod(e,"tube",slV(-.29,1.2,-.26),slV(-.29,1.2,.26),.016,8)
e.add("pane",slBox(.008,.17,.86,.003),sc_M(1.075,1.15,0,0,0,.3))
e.add("chrome",slBox(.016,.014,.9,.005),sc_M(1.048,1.238,0))
for(a=-1;a<=1;a+=2){wk_tube(e,"chrome",[[1.13,1,a*.462],[1.1,1.08,a*.452],[1.048,1.24,a*.446]],.01,6,8)
e.add("satin",slBox(.05,.03,.03,.008),sc_M(1.13,1.01,a*.465))}e.add("satin",slBox(.09,.06,.66,.015),sc_M(2.62,.475,0))
e.add("satin",slBox(.07,.07,.8,.015),sc_M(1.42,.43,0))
e.add("alu",sc_turn([[.1,0],[.115,.02],[.1,.1],[.075,.34],[.055,.4]],16),sc_M(1.52,.6,0,0,0,PI/2))
slRod(e,"satin",slV(1.15,.56,0),slV(.1,.35,0),.035,10)
for(a=-1;a<=1;a+=2)slRod(e,"satin",slV(-1.36,.47,a*.4),slV(-1.5,.47,a*.3),.02,8)
slRod(e,"satin",slV(-1.5,.47,-.34),slV(-1.5,.47,.34),.026,10)}function sb_drum(e,t,a,r,o){var s=r<0?-1:1
e.add("cast",sc_turn([[.03,-.05],[o*.98,-.045],[o,-.03],[o*1.03,-.03],[o*1.03,-.01],[o*.97,-.004],[o*.97,.05],[.02,.055]],24),sc_M(t,a,r,s*PI/2,0,0))}function sb_blower(e,t,a,r,o){sc_blowerKit(e,a,r-.03,.74,t.screw?"bug":"hat","alu")
e.add("black",slBox(.04,.4,.012,.004),sc_M(o+.07,r+0,.062,.06,0,0))
e.add("black",slBox(.04,.4,.012,.004),sc_M(o+.07,r+0,-.062,-.06,0,0));[[.2,.056],[-.24,.09]].forEach(function(t){e.add("satin",sc_turn([[0,.026],[t[1]*.5,.03],[t[1]*.9,.026],[t[1],.03],[t[1],-.03],[0,-.026]].reverse(),20),sc_M(o+.07,r+t[0],0,0,0,-PI/2))})
return r+.62}function sb_trumpet(e,t,a,r,o,s){e.add("chrome",sc_turn([[.024,0],[.024,s*.62],[.03,s*.8],[.044,s*.94],[.05,s*.955],[.047,s*.93],[.034,s*.78],[.022,s*.4]],14),sc_M(t,a,r,o,0,0))
e.add("well",new THREE.CircleGeometry(.03,10).rotateX(-PI/2),sc_M(t,a+Math.cos(o)*s*.72,r+Math.sin(o)*s*.72,o,0,0))}function sb_vee(e,t,a,r,o){var s=t+r/2,n=t-r/2,i,l
e.add("engine",slBox(r,.24,.3,.03),sc_M(t,a-.26,0))
e.add("satin",slBox(r*.96,.12,.24,.04),sc_M(t,a-.42,0))
e.add("satin",slBox(r*.42,.1,.22,.04),sc_M(n+r*.24,a-.5,0))
e.add("alu",slBox(r*.86,.1,.2,.03),sc_M(t,a-.05,0))
for(i=-1;i<=1;i+=2){e.add("engine",slBox(r*.98,.2,.17,.02),sc_M(t,a-.18,i*.155,i*.72,0,0))
e.add("engine",slBox(r*.96,.1,.17,.02),sc_M(t,a-.055,i*.245,i*.72,0,0))
e.add("cover",slBox(r*.93,.075,.145,.028),sc_M(t,a+.015,i*.302,i*.72,0,0))
for(l=0;l<5;l++)e.add("alu",slBox(r*.84,.01,.008,.002),sc_M(t,a+.054+(2-l)*.0165,i*(.334+(l-2)*.0188),i*.72,0,0))
e.add("chrome",sc_cyl(.022,12),sc_M(n+.1,a+.075,i*.325,0,0,0,1,.05,1))}e.add("alu",slBox(.05,.3,.22,.03),sc_M(s+.02,a-.22,0));[[-.34,0,.085],[-.12,0,.06],[-.02,-.2,.042]].forEach(function(t){e.add("satin",sc_turn([[0,.02],[t[2]*.45,.024],[t[2]*.86,.018],[t[2],.022],[t[2],-.022],[0,-.02]].reverse(),20),sc_M(s+.065,a+t[0],t[1],0,0,-PI/2))})
e.add("alu",sc_turn([[0,-.06],[.055,-.055],[.065,-.03],[.065,.03],[.05,.06],[0,.065]],18),sc_M(s+0,a-.02,-.2,0,0,-PI/2))
e.add("satin",sc_turn([[.03,0],[.034,.1],[.052,.115],[.054,.17],[.036,.2],[0,.205]],16),sc_M(n-.01,a-.02,0))
for(i=-1;i<=1;i+=2)for(l=0;l<o;l++){var c=s-.07-l*((r-.14)/Math.max(1,o-1))
wk_tube(e,"acc",[[n-.01,a+.17,i*.03],[n-.03,a+.17,i*.12],[n+.02+l*.004,a+.1-l*.004,i*(.24+l*.006)],[(c+n)/2,a-.005,i*(.375+l*.004)],[c+.02,a-.07,i*.345]],.0045,12,5)}}function sb_headers(e,t,a,r,o,s,n,i,l,c){for(var f=0;f<r;f++){var u=t-.07-f*((a-.14)/Math.max(1,r-1)),d=[u,o,n*s]
if(!l){wk_tube(e,"chrome",[d,[u-.02,o-.025,n*(s+.1)],[u-.09,o+.03,n*(s+.19)],[u-.22,o+i,n*(s+.27)]],.025,12,10)
e.add("well",sc_cyl(.0235,10),sc_rodM(slV(u-.205,o+i-.018,n*(s+.26)),slV(u-.221,o+i+.001,n*(s+.2706))))
if(!f||f===r-1)c.push(slV(u-.23,o+i+.01,n*(s+.275)))}else{var p=t-a-.12
wk_tube(e,"chrome",[d,[u-.02,o-.03,n*(s+.08)],[lerp(u,p,.45),lerp(o,l.y,.55),n*lerp(s,l.z,.75)],[p,l.y+(f&1?.022:-.022),n*(l.z+(f&2?.022:-.022))],[p-.1,l.y+(f&1?.012:-.012),n*(l.z+(f&2?.012:-.012))]],.021,18,8)}}if(l){var h=t-a-.2
e.add("chrome",sc_turn([[.056,0],[.05,.14],[.044,.2],[.044,h-l.x-.05],[.052,h-l.x],[.047,h-l.x],[.038,h-l.x-.04]],18),sc_M(h,l.y,n*l.z,0,0,PI/2))
e.add("well",new THREE.CircleGeometry(.04,12),sc_M(l.x+.03,l.y,n*l.z,0,-PI/2,0))
c.push(slV(l.x-.03,l.y,n*l.z))}}var SALT_LIGHT={day:{sun:[.42,.66,.62],sunC:[1,.941,.863],sunI:1.6,hemiS:[.839,.886,.949],hemiG:[.91,.886,.831],hemiI:.42,hor:[.56,.64,.74],horS:[.66,.7,.76],zen:[.045,.14,.42],skySun:[1,.86,.62],belt:0,exp:.74,glare:.6,mAmb:[.34,.38,.46],mSun:[1.05,.98,.9],glow:0,fogMix:.3},dawn:{sun:[-.55,.19,.82],sunC:[1,.7,.46],sunI:3.4,hemiS:[.66,.68,.84],hemiG:[.98,.8,.66],hemiI:.36,hor:[.66,.58,.68],horS:[1,.68,.46],zen:[.07,.13,.36],skySun:[1,.62,.34],belt:1,exp:.92,glare:1.3,mAmb:[.26,.24,.36],mSun:[1.5,.78,.56],glow:1.6,fogMix:.4}}
var SALT_GLSL_HOR="vec3 saltHorC(vec3 d, vec3 sun, vec3 hor, vec3 horS){ vec2 a=normalize(d.xz+vec2(1e-5)), b=normalize(sun.xz+vec2(1e-5)); return mix(hor,horS,pow(max(dot(a,b),0.0),2.0)); }"
function saltV3(e){return new THREE.Vector3(e[0],e[1],e[2])}function saltLmix(e,t,a){return[lerp(e[0],t[0],a),lerp(e[1],t[1],a),lerp(e[2],t[2],a)]}function saltLight(e){e=clamp(+e||0,0,1)
SALT.lightK=e
if(!SALT.built)return
var t=SALT_LIGHT.day,a=SALT_LIGHT.dawn,r=function(r){return saltLmix(t[r],a[r],e)},o=function(r){return lerp(t[r],a[r],e)}
var s=saltV3(r("sun")).normalize()
SALT.sunDir.copy(s)
var n=r("sunC")
SALT.sun.color.setRGB(n[0],n[1],n[2])
SALT.sun.intensity=o("sunI")
var i=r("hemiS"),l=r("hemiG")
SALT.hemi.color.setRGB(i[0],i[1],i[2])
SALT.hemi.groundColor.setRGB(l[0],l[1],l[2])
SALT.hemi.intensity=o("hemiI")
SALT.sunDist=lerp(150,420,e)
var c=SALT.sun.shadow.camera
c.far=lerp(300,900,e)
c.updateProjectionMatrix()
SALT.sun.shadow.normalBias=lerp(.03,.07,e)
var f=r("hor"),u=r("horS"),d=o("fogMix")
var p=SALT.sky.material.uniforms
p.uSun.value.copy(s)
p.uHor.value.fromArray(f)
p.uHorS.value.fromArray(u)
p.uZen.value.fromArray(r("zen"))
p.uSunC.value.fromArray(r("skySun"))
p.uBelt.value=o("belt")
SALT.horLin.setRGB(lerp(f[0],u[0],d),lerp(f[1],u[1],d),lerp(f[2],u[2],d))
SALT.exposure=o("exp")
if(SALT.gU){SALT.gU.uSunG.value.copy(s)
SALT.gU.uGlare.value=o("glare")
var h=new THREE.Vector2(s.x,s.z)
if(h.lengthSq()<1e-6)h.set(1,0)
h.normalize().multiplyScalar(lerp(.045,.085,e))
SALT.gU.uRelief.value.copy(h)
SALT.gU.uGlareC.value.fromArray(r("skySun"))}if(SALT.mtn&&SALT.mtn.material.uniforms){var m=SALT.mtn.material.uniforms
m.uSun.value.copy(s)
m.uSunC.value.fromArray(r("mSun"))
m.uAmb.value.fromArray(r("mAmb"))
m.uHor.value.fromArray(f)
m.uHorS.value.fromArray(u)
m.uGlow.value=o("glow")}}function saltLightPick(e){var t=e.dawn!=null?clamp(+e.dawn||0,0,1):e.night?1:0
if(t!==SALT.lightK)saltLight(t)}function saltVN(e,t){var a=Math.floor(e),r=e-a
r=r*r*(3-2*r)
return lerp(rng01(a*1.731+t*37.13),rng01((a+1)*1.731+t*37.13),r)}function saltRidge(e,t){var a=0,r=1,o=0,s=[2100,900,380,160,70]
for(var n=0;n<s.length;n++){var i=1-Math.abs(2*saltVN(e/s[n],t+n*7.3)-1)
a+=r*Math.pow(i,1.7)
o+=r
r*=.5}return a/o}var SALT_RANGES=[{a0:-Math.PI,a1:Math.PI,R:27e3,Rj:3500,h0:120,amp:620,seed:1,col:8159116,peaks:[],ds:320,ring:true},{a0:-.8,a1:-.1,R:21500,Rj:900,h0:180,amp:520,seed:2,col:8025202,peaks:[[-.43,.075,1620],[-.3,.05,380]],ds:90},{a0:-2.05,a1:-.42,R:10200,Rj:1300,h0:140,amp:900,seed:3,col:8747630,peaks:[[-1.05,.07,250],[-.72,.05,170]],ds:55},{a0:-1.75,a1:-.55,R:8e3,Rj:900,h0:60,amp:420,seed:4,col:9273714,peaks:[],ds:50},{a0:.48,a1:.92,R:12800,Rj:700,h0:60,amp:330,seed:5,col:8748146,peaks:[[.7,.06,140]],ds:70},{a0:1.15,a1:4.85,R:16500,Rj:2200,h0:50,amp:260,seed:6,col:8421514,peaks:[],ds:180}]
function saltMountains(e,t){var a=[],r=[],o=[],s=4800,n=0,i=new THREE.Color,l=new THREE.Color(10129280).convertSRGBToLinear()
SALT_RANGES.forEach(function(e){var c=e.a1-e.a0,f=Math.max(8,Math.ceil(c*e.R/(e.ds*(t?2.2:1)))),u,d=4
i.set(e.col).convertSRGBToLinear()
for(u=0;u<=f;u++){var p=u/f,h=e.a0+c*p,m=Math.cos(h),v=Math.sin(h),T=h*e.R
var x=e.ring?1:Math.pow(Math.sin(Math.PI*p),.55),E=saltRidge(T,e.seed)
var b=(e.h0+e.amp*Math.pow(E,1.35))*x
e.peaks.forEach(function(e){var t=Math.abs(h-e[0])/e[1]
if(t<1)b+=e[2]*Math.pow(1-t,1.5)*(.82+.3*E)})
if(e.ring)b*=.55+.9*Math.pow(saltVN(h*5,e.seed+9),2)
b=Math.max(12,b)
var _=e.R+e.Rj*(saltVN(T/2600,e.seed+3)-.5)*2,g=saltVN(T/140,e.seed+11)-.5
var R=[_-(380+2.3*b),_-1.1*b*(.55+g*.5),_,_+600+1.4*b],w=[-10,b*(.42+g*.25),b,b*.3-10]
for(var S=0;S<d;S++){a.push(s+m*R[S],w[S],v*R[S])
var M=S===0?l:i,y=S===2?1.08:S===1?.95+g*.2:1
r.push(M.r*y,M.g*y,M.b*y)}if(u<f)for(S=0;S<d-1;S++){var A=n+u*d+S,P=A+d
o.push(A,P,A+1,P,P+1,A+1)}}n+=(f+1)*d})
var c=new THREE.BufferGeometry
c.setAttribute("position",new THREE.Float32BufferAttribute(a,3))
c.setAttribute("aCol",new THREE.Float32BufferAttribute(r,3))
c.setIndex(o)
c.computeVertexNormals()
var f=SALT_LIGHT.day,u=new THREE.ShaderMaterial({uniforms:{uSun:{value:saltV3(f.sun).normalize()},uSunC:{value:saltV3(f.mSun)},uAmb:{value:saltV3(f.mAmb)},uHor:{value:saltV3(f.hor)},uHorS:{value:saltV3(f.horS)},uGlow:{value:0},uHazeL:{value:4e4}},vertexShader:"attribute vec3 aCol; varying vec3 vN; varying vec3 vC; varying vec3 vD; varying float vY; void main(){ vN=normal; vC=aCol; vY=position.y; vec4 wp=modelMatrix*vec4(position,1.0); vD=wp.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*wp; }",fragmentShader:["uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uAmb; uniform vec3 uHor; uniform vec3 uHorS; uniform float uGlow; uniform float uHazeL; varying vec3 vN; varying vec3 vC; varying vec3 vD; varying float vY;",SALT_GLSL_HOR,"void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float lam=max(dot(n,uSun),0.0);"," vec3 c=vC*(uAmb+uSunC*lam);"," c+=vec3(0.30,0.09,0.13)*uGlow*lam*smoothstep(40.0,700.0,vY);"," float dist=length(vD); vec3 d=vD/dist;"," float hz=1.0-exp(-dist/uHazeL); hz=mix(hz,min(1.0,hz*1.25+0.05),1.0-smoothstep(0.0,600.0,vY));"," c=mix(c,saltHorC(d,uSun,uHor,uHorS),clamp(hz,0.0,0.96));"," gl_FragColor=linearToOutputTexel(vec4(c,1.0)); }"].join("\n"),side:THREE.DoubleSide,fog:false,toneMapped:false})
var d=new THREE.Mesh(c,u)
d.frustumCulled=false
d.renderOrder=-5
e.add(d)
return d}function saltBoard(e,t,a,r,o,s){s=s||"csign"
e.add(s,"plane",t,a,16777215,[0,r,0],o)
var n=Math.sin(r),i=Math.cos(r)
e.box(s==="csign"?"csolid":"solid",t[0]-n*.035,t[1],t[2]-i*.035,a[0]+.06,a[1]+.06,.04,3816770,r)}function saltBandRead(){var e=canvasEl&&canvasEl.parentElement
SALT.band=0
if(e){try{SALT.band=parseFloat(getComputedStyle(e).getPropertyValue("--salthud"))||0}catch(e){}}}function saltLens(e,t){if(VBAND.px>0&&VBAND.h>0){if(!t){var a=bandFov(e.fov,e.aspect)
if(a!==e.fov){e.fov=a
e.updateProjectionMatrix()}}e.projectionMatrix.elements[9]=-clamp(VBAND.px/VBAND.h,0,.3)
e.projectionMatrixInverse.copy(e.projectionMatrix).invert()
return}var r=SALT.band||0,o=SALT.viewH||0
if(!(r>0&&o>0))return
e.projectionMatrix.elements[9]=-clamp(r/o,0,.3)
e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}function saltNoseSeat(e){var t=e.userData
if(t.noseSeat)return t.noseSeat
var a=t.me,r=Math.max(2,a.nose-a.tail),o=new THREE.Raycaster,s=new THREE.Vector3(0,-1,0),n=new THREE.Vector3
o.camera=SALT.cam
o.far=60
var i=e.rotation.y,l=e.position.z
e.rotation.y=0
e.position.z=0
e.updateMatrixWorld(true)
function c(t){for(;t;t=t.parent){if(t.visible===false)return false
if(t===e)return true}return true}function f(t,a){n.set(e.position.x+t,40,a)
o.set(n,s)
var r=o.intersectObject(e,true)
for(var i=0;i<r.length;i++)if(c(r[i].object)&&r[i].object.isMesh)return r[i].point.y
return-1}var u=-.28,d=a.nose-.34*r,p=f(d,u),h=a.nose-.05*r,m=-1
for(var v=0;v<6&&m<0;v++){m=f(h-v*.05*r,0)
if(m>=0)h-=v*.05*r}if(p<0)p=a.top||1
if(m<0)m=.5
e.rotation.y=i
e.position.z=l
e.updateMatrixWorld(true)
t.noseSeat={x:d,y:p+.24,z:u,nx:h,ny:m}
return t.noseSeat}function saltRebuild(){var e=SALT.scene
if(!e)return;(SALT.owned||[]).concat([SALT.ground,SALT.sky,SALT.mtn]).forEach(function(e){if(e&&e.geometry)e.geometry.dispose()})
if(SALT.mats&&SALT.mats.sign&&SALT.mats.sign.map)SALT.mats.sign.map.dispose()
if(SALT.sun&&SALT.sun.shadow.map){SALT.sun.shadow.map.dispose()
SALT.sun.shadow.map=null}if(SALT.composer){try{SALT.composer.renderTarget1.dispose()
SALT.composer.renderTarget2.dispose()
SALT.composer.passes.forEach(function(e){if(e.dispose)e.dispose()})}catch(e){}}SALT.composer=null
SALT.shimmer=null
SALT.bloom=null
SALT.cSize=""
SALT.owned=[]
SALT.flags=[]
SALT.courseMeshes=null
SALT.courseKey=""
SALT.cars={}
SALT.cur=null
SALT.mats={}
SALT.gU=null
var t=SALT.lightK||0
SALT.built=false
buildSaltScene()
SALT.lightK=-1
saltLight(t)
SALT.snap=true
SALT.mbSeq=-1}var _sVP=new THREE.Matrix4
function saltTrackVP(e,t){e.updateMatrixWorld()
_sVP.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)
if(!SALT.vpCur){SALT.vpCur=new THREE.Matrix4
SALT.vpPrev=new THREE.Matrix4
SALT.vpInv=new THREE.Matrix4}SALT.vpPrev.copy(SALT.vpCur)
SALT.vpCur.copy(_sVP)
SALT.vpInv.copy(_sVP).invert()
SALT.vpDt=t
SALT.vpOk=SALT.mbSeq===SALT.seq&&t>0
SALT.mbSeq=SALT.seq}var SALT_PUSH_PAL=[15909166,13120287,16738836,2051994,2787914]
var _seM=new THREE.Matrix4,_seL=new THREE.Matrix4,_seE=new THREE.Euler,_seQ=new THREE.Quaternion,_seP=new THREE.Vector3,_seS=new THREE.Vector3,_seA=new THREE.Vector3,_seB=new THREE.Vector3,_seC=new THREE.Vector3,_seX=new THREE.Vector3(1,0,0),_seCol=new THREE.Color
function seOwn(e){if(e&&SALT.owned)SALT.owned.push(e)
return e}function seRng(e){var t=Math.sin(e*12.9898+78.233)*43758.5453
return t-Math.floor(t)}function seGeo(){var e=sbGeo()
if(e.sePyr)return e
function t(e){return e.index?e.toNonIndexed():e}e.sePyr=t(new THREE.CylinderGeometry(0,.7071,1,4,1).rotateY(PI/4).translate(0,.5,0))
e.seHead=t(new THREE.IcosahedronGeometry(.5,0))
e.seWheel=t(new THREE.CylinderGeometry(.5,.5,1,8).rotateX(PI/2))
e.seWheelL=t(new THREE.CylinderGeometry(.5,.5,1,6).rotateX(PI/2))
e.seFlat=t(new THREE.PlaneGeometry(1,1).rotateX(-PI/2))
return e}function SeKit(e,t){this.B=e
this.inst=t
this.I={}
this.base=new THREE.Matrix4
this.n=0}SeKit.prototype.at=function(e,t,a){this.base.makeRotationY(a||0)
this.base.setPosition(e,0,t)
return this}
SeKit.prototype.put=function(e,t,a,r,o,s,n,i,l,c,f,u){_seE.set(c||0,f||0,u||0)
_seQ.setFromEuler(_seE)
_seL.compose(_seP.set(a,r,o),_seQ,_seS.set(s,n,i))
var d=(new THREE.Matrix4).multiplyMatrices(this.base,_seL)
this.n++
if(!this.inst){var p={gloss:"solid",solid:"solid",skin:"solid",metal:"metal",cloth:"cloth"}[e]
if(!p)return;(this.B.b[p]||(this.B.b[p]=[])).push({g:seGeo()[t],m:d,c:l})}else(this.I[e+"|"+t]||(this.I[e+"|"+t]=[])).push({m:d,c:l})}
SeKit.prototype.build=function(e){var t=[],a=seGeo(),r=seMats(),o=new THREE.Color,s=new THREE.Box3,n=new THREE.Vector3
for(var i in this.I){var l=this.I[i],c=i.split("|"),f=r[c[0]],u=a[c[1]]
if(!f||!u)continue
var d=u.clone(),p=new THREE.InstancedMesh(d,f,l.length)
s.makeEmpty()
for(var h=0;h<l.length;h++){p.setMatrixAt(h,l[h].m)
p.setColorAt(h,o.set(l[h].c==null?16777215:l[h].c).convertSRGBToLinear())
s.expandByPoint(n.setFromMatrixPosition(l[h].m))}var m=new THREE.Sphere
s.getBoundingSphere(m)
m.radius+=16
d.boundingSphere=m
p.frustumCulled=true
p.instanceMatrix.needsUpdate=true
p.castShadow=false
p.receiveShadow=c[0]!=="blob"
p.matrixAutoUpdate=false
p.updateMatrix()
if(c[0]==="blob")p.renderOrder=1
e.add(p)
t.push(p)
seOwn(p)}return t}
function seMats(){var e=SALT.mats
if(e.iSolid)return e.iMap
e.iSolid=new THREE.MeshStandardMaterial({roughness:.82})
e.iGloss=new THREE.MeshStandardMaterial({roughness:.32,metalness:.25})
e.iMetal=new THREE.MeshStandardMaterial({roughness:.4,metalness:.65})
e.iCloth=new THREE.MeshStandardMaterial({roughness:.88,side:THREE.DoubleSide})
e.iSkin=new THREE.MeshStandardMaterial({roughness:.7})
var t=newCanvas(64,64),a=t.getContext("2d"),r=a.createRadialGradient(32,32,2,32,32,31)
r.addColorStop(0,"rgba(0,0,0,0.55)")
r.addColorStop(.6,"rgba(0,0,0,0.3)")
r.addColorStop(1,"rgba(0,0,0,0)")
a.fillStyle=r
a.fillRect(0,0,64,64)
e.iBlob=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(t),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
e.iMap={solid:e.iSolid,gloss:e.iGloss,metal:e.iMetal,cloth:e.iCloth,skin:e.iSkin,blob:e.iBlob}
return e.iMap}var SE_LIV=[15328988,1776928,10365474,2246799,13685718,2911034,14263595,7023979,2784652,13130263]
var SE_SHIRT=[16742938,1918855,16052194,12002845,2911034,3882821,14263595,8369109,14905227,9080726]
var SE_PANTS=[3096156,10259046,1908514,4869974,3096156]
var SE_SKIN=[14726287,13146744,10119754,7227955,15780008]
function seAxle(e,t,a,r,o,s){if(o)e.put("solid","box",t,a*.8,0,a*1.7,a*1.6,r,s||1579034)
else e.put("solid","seWheelL",t,a,0,a*2,a*2,r,s||1579034)}function seBlob(e,t,a,r,o){e.put("blob","seFlat",t,.015,a,r,1,o,16777215)}function sePfRig(e,t,a,r){var o=SE_LIV[Math.floor(seRng(t)*SE_LIV.length)],s=SE_LIV[Math.floor(seRng(t+1)*SE_LIV.length)],n=2303272,i=13225168
e.put("gloss","box",0,2.3,0,13.4,2.8,2.55,o)
e.put("solid","box",0,.62,0,12.8,.42,2.2,n)
if(!a){e.put("gloss","box",0,.98,1.28,13.2,.18,.02,s)
e.put("gloss","box",0,.98,-1.28,13.2,.18,.02,s)}seAxle(e,-5.2,.5,2.4,a)
seAxle(e,-4,.5,2.4,a)
e.put("solid","box",8.6,.72,0,5.4,.36,1.1,n)
e.put("gloss","box",7.65,2.25,0,1.6,2.2,2.4,s)
e.put("gloss","box",9.5,1.55,0,2.1,1.05,2.2,s)
if(!a)e.put("gloss","box",8.48,2.75,0,.06,.8,2.2,1712424,0,0,.25)
if(!a)e.put("metal","box",10.58,1.45,0,.08,.8,1.2,i)
e.put("metal","box",10.7,.75,0,.18,.3,2.4,i)
if(!a){e.put("metal","cyl6",6.75,3,1,.16,3,.16,i)
e.put("metal","cyl6",6.75,3,-1,.16,3,.16,i)}seAxle(e,9.8,.5,2.3,a)
seAxle(e,7.2,.5,2.4,a)
if(!a)seAxle(e,6,.5,2.4,a)
if(r!==0){var l=r||-1,c=SE_SHIRT[Math.floor(seRng(t+2)*SE_SHIRT.length)]
e.put("cloth","box",1,3.1,l*3.55,7,.06,4.6,c,l*.09,0,0)
e.put("metal","cyl6",-2.4,1.5,l*5.7,.06,3,.06,9278102)
e.put("metal","cyl6",4.4,1.5,l*5.7,.06,3,.06,9278102)
e.put("solid","box",-3.2,.5,l*2.2,2.2,.06,1.9,9278102,l*.42,0,0)}if(!a)seBlob(e,2.5,0,18,4.2)}function sePfHauler(e,t,a){var r=SE_LIV[Math.floor(seRng(t+4)*SE_LIV.length)],o=SE_SHIRT[Math.floor(seRng(t+5)*SE_SHIRT.length)]
sePfPickupBody(e,3.6,r,a)
e.put("solid","box",-2.6,.62,0,6.2,.14,2.2,3882821)
e.put("metal","box",.9,.55,0,1.4,.1,.12,9278102)
seAxle(e,-2.4,.36,2.3,a)
seAxle(e,-3.3,.36,2.3,a)
sePfRaceCar(e,-2.6,.7,o,a)
if(!a)seBlob(e,.5,0,13,3.2)}function sePfPickupBody(e,t,a,r){e.put("gloss","box",t+.8,1,0,1.6,.45,1.8,a)
e.put("gloss","box",t-.5,1.15,0,1.2,.75,1.8,a)
e.put("gloss","box",t-.48,1.72,0,1,.45,1.68,1712424)
e.put("gloss","box",t-2,.98,0,1.9,.5,1.8,a)
e.put("metal","box",t+1.65,.65,0,.12,.18,1.85,13225168)
seAxle(e,t+1.1,.38,1.9,r)
seAxle(e,t-2.1,.38,1.9,r)}function sePfRaceCar(e,t,a,r,o){e.put("gloss","box",t,a+.42,0,4.2,.45,1.05,r)
e.put("gloss","cone",t+2.4,a+.42,0,.6,.8,.9,r,0,PI/4,-PI/2)
e.put("gloss","box",t-.6,a+.78,0,.9,.3,.6,1712424)
seAxle(e,t-1.3,.34,1.5,o)
seAxle(e,t+1.4,.32,1.5,o)}function sePfMotorhome(e,t,a){var r=[15855592,15328212,14474456][Math.floor(seRng(t)*3)],o=[10365474,2246799,8018474,2784652,3882821][Math.floor(seRng(t+1)*5)]
e.put("gloss","box",-.4,1.95,0,8.8,2.9,2.5,r)
e.put("gloss","box",4.4,1.15,0,1.2,1.3,2.4,r)
e.put("gloss","box",4.95,1.55,0,.06,.62,2.2,1712424,0,0,.3)
e.put("gloss","box",3.9,3,0,1.4,.8,2.4,r)
e.put("gloss","box",0,1.35,0,10.1,.22,2.53,o)
e.put("gloss","box",-1.2,2.45,0,6,.5,2.53,1712424)
if(!a){e.put("solid","box",-2.2,3.5,0,1,.25,.8,13685718)
e.put("cloth","box",-1,2.9,2.6,4.8,.04,2.6,o,-.12,0,0)
e.put("metal","cyl6",-3.3,1.4,3.85,.05,2.8,.05,9278102)
e.put("metal","cyl6",1.3,1.4,3.85,.05,2.8,.05,9278102)
seBlob(e,0,0,12,3.6)}seAxle(e,3.3,.48,2.3,a)
seAxle(e,-2.6,.48,2.3,a)}function sePfEzUp(e,t,a,r){var o=SE_SHIRT[Math.floor(seRng(t+9)*SE_SHIRT.length)],s=r/2-.05
for(var n=0;n<4;n++)e.put("metal","box",n>>1?s:-s,1.2,n&1?s:-s,.05,2.4,.05,9278102)
e.put("cloth","box",0,2.4,0,r,.24,r,o)
e.put("cloth","sePyr",0,2.52,0,r,.62,r,o)
e.put("solid","box",0,.72,0,1.8,.05,.7,15657696)
if(!a)for(n=0;n<2;n++)e.put("solid","box",0,.38,(n?1:-1)*.75,.75,.75,.5,1918855)
if(!a)seBlob(e,0,0,r+.6,r+.6)}function sePfGolfCart(e,t,a){var r=[15855592,2911034,13120287,2051994,14263595][Math.floor(seRng(t)*5)]
e.put("gloss","box",0,.55,0,2.3,.45,1.15,r)
e.put("solid","box",-.35,.95,0,.12,.55,1.05,1908514)
e.put("gloss","box",-.1,1.95,0,2,.06,1.25,15855592);[[.75,.55],[.75,-.55],[-.8,.55],[-.8,-.55]].forEach(function(t){e.put("metal",a?"box":"cyl6",t[0],1.3,t[1],.04,1.3,.04,9278102)})
seAxle(e,.75,.22,1.05,a)
seAxle(e,-.75,.22,1.05,a)}function sePfScooter(e,t,a){var r=SE_SHIRT[Math.floor(seRng(t+3)*SE_SHIRT.length)]
e.put("gloss","box",0,.3,0,1.15,.16,.36,r)
e.put("solid","box",-.25,.62,0,.45,.12,.3,1908514)
e.put("metal","box",.52,.65,0,.05,.85,.05,9278102,0,0,-.2)
e.put("metal","box",.6,1.05,0,.05,.05,.6,1908514)
if(!a){e.put("solid","seWheelL",.48,.18,0,.36,.36,.1,1579034)
e.put("solid","seWheelL",-.45,.18,0,.36,.36,.1,1579034)}}function sePfToolCart(e,t,a){var r=[12002845,1908514,1918855,13130263][Math.floor(seRng(t+6)*4)]
e.put("gloss","box",0,.62,0,.95,.85,.55,r)
if(!a)for(var o=0;o<3;o++)e.put("metal","box",.48,.42+o*.24,0,.02,.03,.4,13225168)
e.put("metal","box",-.56,1,0,.04,.04,.5,13225168)
e.put("solid","box",0,.12,0,.8,.16,.45,1579034)}function sePfFeather(e,t){var a=[16742938,1918855,14263595,12002845,2911034][Math.floor(seRng(t)*5)]
e.put("metal","cyl6",0,2.1,0,.04,4.2,.04,9278102)
e.put("cloth","plane",.38,2.6,0,.72,3,1,a)}var SE_HAIR=[2759956,1709072,4861984,6965802,9079432,11569744]
var SE_CAP=[16052194,16742938,1908514,1918855,12002845]
function sePfPerson(e,t,a,r){var o=SE_SHIRT[Math.floor(seRng(t)*SE_SHIRT.length)],s=SE_PANTS[Math.floor(seRng(t+1)*SE_PANTS.length)],n=SE_SKIN[Math.floor(seRng(t+2)*SE_SKIN.length)],i=.92+seRng(t+3)*.16
var l=seRng(t+4)<.4?SE_CAP[Math.floor(seRng(t+5)*4)]:-1
if(a){e.put("solid","box",0,i*.75,0,.3,i*1.5,.42,o)
e.put("solid","box",0,i*1.63,0,.22,.24,.2,n)
return}(e.folk||(e.folk=[])).push({m:e.base.clone(),s:t,sh:o,pa:s,sk:n,ht:i,cap:l,seated:r,hr:SE_HAIR[Math.floor(seRng(t+6)*SE_HAIR.length)],body:FOLK_BODY[Math.floor(seRng(t+7)*4)],pose:r?"sit":seRng(t+8)<.3?"hips":"stand"})}function sePfBoxPerson(e,t){var a=t.ht
if(t.seated){e.put("solid","box",.25,.5,0,.55,.18,.34,t.pa)
e.put("solid","box",.5,.25,0,.14,.5,.3,t.pa)
e.put("solid","cyl6",0,.92,0,.4,.62,.3,t.sh)
e.put("skin","seHead",0,1.38,0,.23,.26,.23,t.sk)
e.put("solid","box",.05,.3,0,.5,.6,.5,1918855)
return}e.put("solid","box",0,a*.43,0,.22,a*.86,.3,t.pa)
e.put("solid","cyl6",0,a*1.17,0,.42,a*.62,.3,t.sh)
e.put("skin","seHead",0,a*1.62,0,.23,.26,.23,t.sk)
if(t.cap>=0)e.put("solid","cyl6",.04,a*1.62+.12,0,.26,.07,.26,t.cap)}var FOLK={geo:null,mat:null,chair:null}
var FOLK_BODY=["m1","f1","m2","f2"]
function folkFlat(e){var t=new THREE.BufferGeometry,a=e.geometry,r=e.matrixWorld,o=(new THREE.Matrix3).getNormalMatrix(r),s=new THREE.Vector3,n
function i(e){var t=e.count,a=new Float32Array(t*3),r=e.array instanceof Int16Array?32767:e.array instanceof Int8Array?127:1
for(n=0;n<t*3;n++)a[n]=Math.max(e.array[n]/r,-1)
return a}var l=i(a.attributes.position),c=i(a.attributes.normal)
for(n=0;n<l.length;n+=3){s.set(l[n],l[n+1],l[n+2]).applyMatrix4(r)
l[n]=s.x
l[n+1]=s.y
l[n+2]=s.z
s.set(c[n],c[n+1],c[n+2]).applyMatrix3(o).normalize()
c[n]=s.x
c[n+1]=s.y
c[n+2]=s.z}t.setAttribute("position",new THREE.BufferAttribute(l,3))
t.setAttribute("normal",new THREE.BufferAttribute(c,3))
t.setAttribute("aReg",a.attributes.color)
t.setIndex(a.index)
t.rotateY(PI/2)
t.userData.seat=e.userData&&e.userData.seat||0
return t}function folkGeo(e){if(FOLK.geo){e(FOLK.geo)
return}if(!THREE.GLTFLoader){if(window.__pewPost)window.__pewPost(function(t){if(t&&THREE.GLTFLoader)folkGeo(e)})
return}modelGet("folk",function(t){if(!FOLK.geo){var a={}
t.updateMatrixWorld(true)
t.traverse(function(e){if(e.isMesh)a[e.name]=folkFlat(e)})
FOLK.geo=a}e(FOLK.geo)})}function folkMat(){if(FOLK.mat)return FOLK.mat
var e=new THREE.MeshStandardMaterial({roughness:.84})
e.onBeforeCompile=function(e){e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 aReg; attribute vec3 iShirt, iSkin, iPants, iHair, iHat; attribute float iCap; varying vec3 vFolk;").replace("#include <begin_vertex>",["#include <begin_vertex>","float cw=clamp(1.0-aReg.r-aReg.g-aReg.b-aReg.a, 0.0, 1.0);","vFolk=aReg.r*iShirt+aReg.g*iSkin+aReg.b*iPants+aReg.a*iHair+cw*(iCap>0.5?iHat:iHair);","if(iCap<0.5 && cw>0.5) transformed=vec3(0.0, 1.45, 0.0);"].join("\n"))
e.fragmentShader=e.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vFolk;").replace("vec4 diffuseColor = vec4( diffuse, opacity );","vec4 diffuseColor = vec4( vFolk, opacity );")}
e.customProgramCacheKey=function(){return"pewfolk"}
FOLK.mat=e
return e}function folkChairGeo(){if(FOLK.chair)return FOLK.chair
var e=[],t=function(t,a,r,o,s,n){e.push(new THREE.BoxGeometry(o,s,n).translate(t,a,r))}
t(.02,.97,0,.46,.06,.46)
t(-.23,1.45,0,.04,.9,.46);[[.2,.21],[.2,-.21],[-.2,.21],[-.2,-.21]].forEach(function(e){t(e[0],.47,e[1],.03,.94,.03)})
var a=[],r=[]
e.forEach(function(e){e=e.toNonIndexed()
a.push.apply(a,e.attributes.position.array)
r.push.apply(r,e.attributes.normal.array)
e.dispose()})
var o=new THREE.BufferGeometry
o.setAttribute("position",new THREE.Float32BufferAttribute(a,3))
o.setAttribute("normal",new THREE.Float32BufferAttribute(r,3))
FOLK.chair=o
return o}function folkBuild(e,t){var a=e.folk
if(!a||!a.length||!SALT.scene)return
var r=SALT.scene,o=new SeKit(e.B,true)
a.forEach(function(e){o.base.copy(e.m)
sePfBoxPerson(o,e)})
var s=o.build(r)
s.forEach(function(e){t.push(e)})
folkGeo(function(e){if(SALT.scene!==r)return
s.forEach(function(e){r.remove(e)
var a=t.indexOf(e)
if(a>=0)t.splice(a,1)
e.geometry.dispose()})
var o={},n=new THREE.Color,i=t.length?t[0].visible:true,l=[]
a.forEach(function(e){var t=e.body+"_"+e.pose;(o[t]||(o[t]=[])).push(e)})
for(var c in o){var f=e[c]
if(!f)continue
var u=o[c],d=u.length,p=f.clone(),h
var m={iShirt:new Float32Array(d*3),iSkin:new Float32Array(d*3),iPants:new Float32Array(d*3),iHair:new Float32Array(d*3),iHat:new Float32Array(d*3)},v=new Float32Array(d)
var T=new THREE.InstancedMesh(p,folkMat(),d),x=new THREE.Matrix4,E=new THREE.Box3,b=new THREE.Vector3
for(h=0;h<d;h++){var _=u[h],g=_.seated?1:.96+(_.ht-.92)*.5,R=0
if(_.seated){var w=f.userData.seat||.42
l.push({m:_.m,h:w})}x.makeScale(g,g,g).premultiply(_.m)
T.setMatrixAt(h,x)
E.expandByPoint(b.setFromMatrixPosition(x))
n.set(_.sh).convertSRGBToLinear().toArray(m.iShirt,h*3)
n.set(_.sk).convertSRGBToLinear().toArray(m.iSkin,h*3)
n.set(_.pa).convertSRGBToLinear().toArray(m.iPants,h*3)
n.set(_.hr).convertSRGBToLinear().toArray(m.iHair,h*3)
n.set(_.cap>=0?_.cap:0).convertSRGBToLinear().toArray(m.iHat,h*3)
v[h]=_.cap>=0?1:0}for(var S in m)p.setAttribute(S,new THREE.InstancedBufferAttribute(m[S],3))
p.setAttribute("iCap",new THREE.InstancedBufferAttribute(v,1))
var M=new THREE.Sphere
E.getBoundingSphere(M)
M.radius+=3
p.boundingSphere=M
T.frustumCulled=true
T.instanceMatrix.needsUpdate=true
T.castShadow=false
T.receiveShadow=true
T.matrixAutoUpdate=false
T.updateMatrix()
T.visible=i
r.add(T)
t.push(T)
seOwn(T)}if(l.length){var y=new THREE.InstancedMesh(folkChairGeo().clone(),seMats().cloth,l.length),A=new THREE.Matrix4,P=new THREE.Box3,L=new THREE.Vector3
l.forEach(function(e,t){A.makeScale(1,e.h,1).premultiply(e.m)
y.setMatrixAt(t,A)
y.setColorAt(t,n.set([1918855,2911034,12002845,3882821][t%4]).convertSRGBToLinear())
P.expandByPoint(L.setFromMatrixPosition(A))})
var H=new THREE.Sphere
P.getBoundingSphere(H)
H.radius+=3
y.geometry.boundingSphere=H
y.frustumCulled=true
y.instanceMatrix.needsUpdate=true
y.receiveShadow=true
y.matrixAutoUpdate=false
y.updateMatrix()
y.visible=i
r.add(y)
t.push(y)
seOwn(y)}})}function saltPitTown(e,t){var a=GFX==="ultra",r=!t,o=new SeKit(e,r),s=new SeKit(e,r),n=new SeKit(e,r),i,l,c,f,u=11
SALT.town=[]
var d=t?[{z:-54,n:4},{z:-78,n:3}]:[{z:-54,n:a?8:7},{z:-78,n:a?7:6},{z:-102,n:a?8:5}]
d.forEach(function(e,r){var s=330/e.n
for(i=0;i<e.n;i++){c=-232+s*(i+.5)+(seRng(u)-.5)*s*.25
f=e.z+(seRng(u+1)-.5)*3
var n=(seRng(u+2)-.5)*.12,d=seRng(u+3)
o.at(c,f,n)
if(d<.55)sePfRig(o,u,t,-1)
else if(d<.8)sePfHauler(o,u,t)
else sePfMotorhome(o,u,t)
if(!t||i%2===0){var p=c+(seRng(u+4)-.5)*6,h=f-8.5-seRng(u+5)*2
o.at(p,h,(seRng(u+6)-.5)*.3)
sePfEzUp(o,u,t,3)
if(!t&&seRng(u+7)<.6){o.at(p,h,PI*(seRng(u+8)<.5?0:1))
sePfRaceCar(o,0,0,SE_SHIRT[Math.floor(seRng(u+8)*SE_SHIRT.length)],t)}o.at(p+2.4,h+1.2,seRng(u+9)*TAU)
sePfToolCart(o,u,t)
if(!t){var m=1+Math.floor(seRng(u+10)*(a?3.5:2))
for(l=0;l<m;l++){o.at(p+(seRng(u+11+l)-.5)*5,h+(seRng(u+15+l)-.5)*4,seRng(u+19+l)*TAU)
sePfPerson(o,u*7+l,t,false)}}}u+=23}})
var p=t?1:a?11:6
for(i=0;i<p;i++){o.at(-226+i*(330/p)+seRng(u)*6,t?-100:-122,(seRng(u+1)-.5)*.1+(i%2?PI:0))
sePfMotorhome(o,u,t)
u+=7}var h=t?2:a?14:10
for(i=0;i<h;i++){c=-220+seRng(u)*320
f=[-66,-90,-112][i%(t?1:3)]+(seRng(u+1)-.5)*3
o.at(c,f,seRng(u+2)*TAU)
if(i%3===2)sePfScooter(o,u,t)
else sePfGolfCart(o,u,t)
if(!t&&i%2===0){o.at(c+1.6,f+.8,seRng(u+3)*TAU)
sePfPerson(o,u+5,t,false)}u+=5}if(!t)for(i=0;i<(a?14:9);i++){o.at(-228+i*(330/(a?14:9))+seRng(u)*8,-44.5-seRng(u+1)*2,-PI/2)
sePfFeather(o,u)
u+=3}if(!t)for(i=0;i<(a?36:12);i++){o.at(-225+seRng(u)*325,[-66,-90,-112,-44][i%4]+(seRng(u+1)-.5)*5,seRng(u+2)*TAU)
sePfPerson(o,u,t,false)
u+=3}o.at(-22,-21,.4)
sePfGolfCart(o,991,t)
o.at(-16,-22.5,0)
sePfToolCart(o,992,t)
if(!t)[[-19,-19.5],[-13,-21.5],[-24,-23],[-10,-24]].forEach(function(e,a){o.at(e[0],e[1],1.2+a)
sePfPerson(o,500+a,t,false)})
var m=t?320:a?900:560,v=t?22:a?2.6:4.6
for(c=40;c<m;c+=v*(.7+seRng(u)*.6)){u+=3
if(seRng(u+1)<.12)continue
var T=seRng(u+2)<.35
s.at(c,-21.2-seRng(u+3)*1.5,T?-PI/2:-PI/2+(seRng(u+4)-.5)*1.2)
sePfPerson(s,u,t,T)}for(c=46;c<m;c+=(t?90:15)+seRng(u)*10){u+=5
var x=-28.5-seRng(u+1)*2.5
if(seRng(u+2)<.35&&!t){s.at(c,-25.2,0)
sePfEzUp(s,u,t,3)}s.at(c+4,x,(seRng(u+3)<.5?0:PI)+(seRng(u+4)-.5)*.2)
if(seRng(u+5)<.5)sePfPickupBody(s,0,SE_LIV[Math.floor(seRng(u+6)*SE_LIV.length)],t)
else sePfMotorhome(s,u,t)}[[420,0],[260,1],[1300,1],[2600,0],[3900,1],[6200,0]].slice(0,t?1:6).forEach(function(e,a){n.at(e[0],-37.8+(e[1]?1.6:-1.6),e[1]?PI:0)
sePfPickupBody(n,0,SE_LIV[a*3%SE_LIV.length],t)})
if(r){var E=o.build(SALT.scene),b=s.build(SALT.scene)
n.build(SALT.scene)
folkBuild(o,E)
folkBuild(s,b)
SALT.town.push({ms:E,c:new THREE.Vector3(-60,0,-85)},{ms:b,c:new THREE.Vector3(300,0,-26)})}saltReturnRoad()
if(!t)saltPitCars(a?3:1)}function sePitBake(e){e.updateMatrixWorld(true)
var t={},a=new THREE.Group,r=[]
e.traverse(function(e){if(!e.isMesh)return
for(var a=e;a;a=a.parent)if(!a.visible)return
if(e.matrixWorld.determinant()<0){r.push(e)
return}var o=e.material.uuid;(t[o]||(t[o]={mat:e.material,it:[]})).it.push({g:e.geometry,m:e.matrixWorld.clone()})})
for(var o in t){var s=new THREE.Mesh(mergeGeos(t[o].it),t[o].mat)
s.receiveShadow=true
a.add(seOwn(s))}r.forEach(function(e){var t=new THREE.Mesh(e.geometry,e.material)
e.matrixWorld.decompose(t.position,t.quaternion,t.scale)
a.add(t)})
a.userData={pit:true}
return a}function saltPitCars(e){(SALT.pitCars||[]).forEach(function(e){SALT.scene.remove(e)
e.children.forEach(function(e){if(e.geometry&&!e.geometry.__cached)e.geometry.dispose()})})
SALT.pitN=SCB.n
SALT.pitCars=[]
var t=[[-34,-45.5,.25],[6,-46.5,-.2],[-76,-45.8,.1],[-118,-46.2,-.15]],a=["lakester","roadster","streamliner","lakester"]
for(var r=0;r<e;r++){try{var o=t[r],s=a[r],n=SE_SHIRT[(r*3+1)%SE_SHIRT.length],i=typeof saltRivalLook==="function"?saltRivalLook(4100+r*17,s):undefined
var l=sePitBake(saltCar(s,n,r%2===0,i))
l.position.set(o[0],0,o[1])
l.rotation.y=o[2]
SALT.scene.add(l)
SALT.pitCars.push(l)}catch(e){break}}}function saltReturnRoad(){var e=newCanvas(16,128),t=e.getContext("2d"),a,r
for(a=0;a<128;a++){var o=a/127,s=Math.min(1,Math.min(o,1-o)*6),n=Math.exp(-Math.pow((o-.3)/.06,2))+Math.exp(-Math.pow((o-.7)/.06,2))
r=s*(.22+.32*n)
t.fillStyle="rgba(120,112,100,"+r.toFixed(3)+")"
t.fillRect(0,a,16,1)}var i=new THREE.CanvasTexture(e)
i.wrapS=THREE.RepeatWrapping
var l=12600,c=new THREE.PlaneGeometry(l,8).rotateX(-PI/2)
var f=new THREE.Mesh(c,new THREE.MeshBasicMaterial({map:i,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3}))
f.position.set(70+l/2,.01,-37.8)
f.renderOrder=1
SALT.scene.add(f)
SALT.road=seOwn(f)}function saltPickup(e,t){t=t||{}
seGeo()
var a=GFX==="lite",r=new THREE.Group,o=new StripBatch,s=1908514,n=13225168,i=1581096,l=t.roof!=null?t.roof:15855592
var c=new THREE.MeshStandardMaterial({color:sc(e),roughness:.3,metalness:.25})
function f(e,t,a,r,s,n,i,l,c,f){o.add(e,f||"box",[t,a,r],[s,n,i],l,c?[0,0,c]:null)}f("p",-.45,1,0,1.75,.42,1.8,16777215)
f("p",-1.975,1.02,0,1.35,.46,1.86,16777215)
f("p",-3.75,1.02,.9,2.2,.48,.06,16777215)
f("p",-3.75,1.02,-.9,2.2,.48,.06,16777215)
f("p",-4.83,1.02,0,.06,.48,1.8,16777215)
f("p",-1.42,1.5,.84,.07,.6,.07,16777215,.4)
f("p",-1.42,1.5,-.84,.07,.6,.07,16777215,.4)
f("p",-2.52,1.52,.84,.09,.56,.08,16777215)
f("p",-2.52,1.52,-.84,.09,.56,.08,16777215)
f("g",-2.05,1.83,0,1.18,.08,1.76,l)
f("g",-2,1.52,0,1,.54,1.68,i)
f("g",-1.42,1.5,0,.05,.6,1.62,i,.4)
f("g",.44,.92,0,.06,.34,1.5,n)
f("g",.47,.92,0,.02,.24,1.2,s)
f("g",.47,.93,.66,.04,.16,.18,16052704)
f("g",.47,.93,-.66,.04,.16,.18,16052704)
f("g",.55,.62,0,.14,.18,1.9,n)
f("g",-4.92,.62,0,.12,.16,1.9,n)
f("g",-4.87,1.12,.84,.04,.18,.1,11541524)
f("g",-4.87,1.12,-.84,.04,.18,.1,11541524)
f("g",-2.2,1.12,.935,5.2,.07,.01,t.stripe!=null?t.stripe:l)
f("g",-2.2,1.12,-.935,5.2,.07,.01,t.stripe!=null?t.stripe:l)
f("s",-1.9,.52,0,5,.18,1,s)
f("s",-3.75,.8,0,2.2,.06,1.74,2763566)
f("s",.68,.85,.45,.12,.62,.1,s)
f("s",.68,.85,-.45,.12,.62,.1,s)
f("s",.7,.6,0,.1,.1,1,s)
f("s",.82,.88,0,.16,.36,1.3,1184532)
f("s",-1.33,1.42,1,.05,.16,.13,s)
f("s",-1.33,1.42,-1,.05,.16,.13,s)
if(t.crew){var u=-2.95,d=.42,p=.83
f("s",u,p+.43,d,.3,.86,.26,1908514,0,"cyl6")
f("g",u,p+1.17,d,.44,.64,.32,16738836,0,"cyl6")
f("s",u,p+1.63,d,.23,.26,.23,13146744,0,"seHead")
f("g",u+.03,p+1.76,d,.27,.08,.27,15855592,0,"cyl6");[-1,1].forEach(function(e){o.add("g","box",[u+.24,p+1.2,d+e*.22],[.55,.09,.09],16738836,[0,0,-.62])})
if(!a){f("s",-1.95,1.5,-.35,.36,.5,.3,2763566,0,"cyl6")
f("s",-1.95,1.74,-.35,.2,.22,.2,7227955,0,"seHead")}}if(t.beacon)f("b",-1.98,1.93,0,.26,.1,1.3,16777215)
var h=[[-3.5,-.82],[-3.5,.82],[-.3,-.82],[-.3,.82]],m=!!t.beacon
if(m)h.forEach(function(e){o.add("s","cyl",[e[0],.38,e[1]],[.76,.24,.76],1579034,[PI/2,0,0])})
var v=STRIP.scene
STRIP.scene=r
var T=o.build("p",c,!a),x=o.build("g",SALT.mats.solid.clone(),!a),E=o.build("s",SALT.mats.solid,!a),b=null
x.material.roughness=.35
x.material.metalness=.3
if(t.beacon){var _=new THREE.MeshStandardMaterial({color:sc(16747034),emissive:sc(16738816),emissiveIntensity:2,roughness:.4})
b=o.build("b",_,false)}var g=[],R=sc_mats()
h.forEach(function(e){if(m)return
if(!a){var t=sc_wheel({x:e[0],z:e[1],r:.38,w:.24,rimR:.2,style:"star",rimMat:"alu"},R)
t.position.set(e[0],.38,e[1])
r.add(t)
g.push(t.userData.spin)
return}var o=new THREE.Group
o.rotation.x=PI/2
o.position.set(e[0],.38,e[1])
var s=new StripBatch
s.add("w","cyl",[0,0,0],[.76,.24,.76],1579034)
s.add("w","cyl6",[0,0,0],[.42,.26,.42],13225168)
s.add("w","box",[0,0,0],[.08,.27,.4],5922146)
STRIP.scene=o
seOwn(s.build("w",SALT.mats.solid,false))
r.add(o)
g.push(o)})
STRIP.scene=v;[T,x,E,b].forEach(seOwn)
r.userData={wheels:g,front:.9,paint:c,beacon:b,col:e}
return r}function saltPushCol(e){if(typeof SALT.pushColor==="number")return SALT.pushColor
if(typeof SALT_PUSH_COL==="number")return SALT_PUSH_COL
if(SALT.pushFixed===undefined){SALT.pushFixed=null
try{var t=saltPushTruck(),a=null
t.traverse(function(e){if(!a&&e.isMesh&&e.material&&e.material.color)a=e.material.color})
var r=sc(2911034)
if(a&&Math.abs(a.r-r.r)+Math.abs(a.g-r.g)+Math.abs(a.b-r.b)>.02)SALT.pushFixed=a.clone().convertLinearToSRGB().getHex()}catch(e){}}if(SALT.pushFixed!=null)return SALT.pushFixed
var o=new THREE.Color(e==null?14263595:e),s=SALT_PUSH_PAL[0],n=-1
SALT_PUSH_PAL.forEach(function(e){_seCol.set(e)
var t=Math.pow(_seCol.r-o.r,2)*.3+Math.pow(_seCol.g-o.g,2)*.59+Math.pow(_seCol.b-o.b,2)*.11+Math.abs(_seCol.r+_seCol.g+_seCol.b-(o.r+o.g+o.b))*.05
if(t>n){n=t
s=e}})
return s}function saltSpinPose(e,t,a,r){var o=SALT.sp||(SALT.sp={on:false,t:0,yaw:0,z:0})
if(r!=="spin"&&!(r==="done"&&o.on)){if(o.on){o.on=false}e.rotation.set(0,0,0)
e.position.y=0
e.position.z=0
return}var s=Math.max(0,+t.v||0)
if(!o.on){o.on=true
o.t=0
o.yaw=0
o.z=0
o.v0=s
o.side=Math.floor(Math.abs(+t.x||0)*.37)%2?1:-1
o.landed=false
o.start=true}if(r==="spin"){o.t+=a
var n=clamp(s/13,.25,3.4)*smoothstep(0,.45,o.t)
o.yaw+=o.side*n*a
o.z=clamp(o.z+o.side*s*.045*smoothstep(.2,1.2,o.t)*Math.abs(Math.sin(o.yaw*.5+.3))*a,-18,18)}var i=o.t,l=clamp(o.v0/110,.12,1),c=0,f=0
if(o.v0>30){if(i<.9){c=l*.62*Math.sin(PI*i/.9)
f=l*.1*Math.sin(PI*i/.9)}else if(i<1.3)c=l*.12*Math.sin(PI*(i-.9)/.4)}if(i>=.9&&!o.landed){o.landed=true
o.land=o.v0>30}var u=o.side*l*.3*Math.sin(PI*clamp(i/1.3,0,1))-.07*clamp(s/50,0,1)*Math.sin(o.yaw)
e.rotation.order="YXZ"
e.rotation.set(u,o.yaw,f)
e.position.y=c
e.position.z=o.z}function seMarks(){if(SALT.mk&&SALT.mk.mesh.parent===SALT.scene)return SALT.mk
var e=GFX==="lite"?240:GFX==="ultra"?1400:720,t=new THREE.PlaneGeometry(1,1)
t.rotateX(-PI/2)
var a=new THREE.InstancedMesh(t,new THREE.MeshBasicMaterial({color:16777215,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),e)
a.setColorAt(0,_seCol.setRGB(1,1,1))
a.count=0
a.visible=false
a.frustumCulled=false
a.renderOrder=2
a.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
a.instanceColor.setUsage(THREE.DynamicDrawUsage)
SALT.scene.add(a)
seOwn(a)
return SALT.mk={mesh:a,cap:e,i:0,n:0,last:null}}function seMark(e,t,a,r,o,s){var n=seMarks(),i=a-e,l=r-t,c=Math.sqrt(i*i+l*l)
if(c<.05)return
_seQ.setFromAxisAngle(_seP.set(0,1,0),Math.atan2(-l,i))
_seM.compose(_seA.set((e+a)/2,.014,(t+r)/2),_seQ,_seS.set(c+o*.4,1,o))
n.mesh.setMatrixAt(n.i,_seM)
n.mesh.setColorAt(n.i,_seCol.setRGB(.2+.55*s,.185+.55*s,.17+.55*s))
n.i=(n.i+1)%n.cap
n.n=Math.min(n.cap,n.n+1)
n.mesh.count=n.n
n.mesh.visible=true
n.mesh.instanceMatrix.needsUpdate=true
n.mesh.instanceColor.needsUpdate=true}function seMarksClear(){var e=SALT.mk
if(!e)return
e.i=0
e.n=0
e.mesh.count=0
e.mesh.visible=false
e.last=null}function seContacts(e){if(e.seCt)return e.seCt
var t=e.me,a=[]
if(e.wheels&&e.wheels.length)e.wheels.forEach(function(e){var t=e.s.parent.position
a.push([t.x,t.z,!!e.rear,e.r])})
else{var r=e.strip?.78:.7
a=[[0,r,true,.34],[0,-r,true,.34],[t.wb||2.6,r,false,.32],[t.wb||2.6,-r,false,.32]]}return e.seCt=a}function seMarksUpdate(e,t,a){var r=t.userData,o=Math.max(0,+e.v||0),s=clamp(+e.slip||0,0,1),n=SALT.sp,i=n&&n.on&&a==="spin",l=seMarks(),c=seContacts(r)
var f={x:t.position.x,z:t.position.z,yaw:t.rotation.y},u=a==="run"||a==="shutdown"
var d=i&&t.position.y<.03&&o>1.2||u&&s>.28&&o>6
if(!d||!l.last){l.last=d?f:null
return}var p=l.last,h=Math.abs(f.x-p.x)+Math.abs(f.z-p.z)+Math.abs(f.yaw-p.yaw)*2.5
if(h<.6)return
var m=Math.min(24,Math.max(1,Math.ceil(h/1.2))),v,T,x=i?0:.55
for(T=0;T<c.length;T++){if(!i&&!c[T][2])continue
var E=clamp(c[T][3]*.75,.18,.34)
var b=null,_=null
for(v=0;v<=m;v++){var g=v/m,R=lerp(p.x,f.x,g),w=lerp(p.z,f.z,g),S=lerp(p.yaw,f.yaw,g),M=Math.cos(S),y=Math.sin(S)
var A=R+c[T][0]*M+c[T][1]*y,P=w-c[T][0]*y+c[T][1]*M
if(b!==null)seMark(b,_,A,P,E,x+(i?.25*Math.abs(Math.cos(S)):0))
b=A
_=P}}l.last=f}function seSpinDust(e,t,a){var r=SALT.sp,o=SALT.fx,s=GFX==="lite",n=Math.random,i=Math.max(0,+e.v||0),l
if(!r||!r.on||!o)return
if(r.land){r.land=false
for(l=0;l<(s?10:26);l++){var c=l/(s?10:26)*TAU
o.emit(a.position.x+Math.cos(c)*1.5,.3,a.position.z+Math.sin(c)*1.5,Math.cos(c)*6+i*.3,.8+n(),Math.sin(c)*6,2.5+n()*2,1.2,6+n()*4,.95,.95,.93,.42,{drag:1.2,buoy:.1,fin:.05,spin:.4})}}if(i<1.5||a.position.y>.05)return
var f=(s?.5:1)*clamp(i/20,.3,3)*30*t,u=Math.floor(f)+(n()<f%1?1:0),d=seContacts(a.userData),p=Math.cos(a.rotation.y),h=Math.sin(a.rotation.y)
for(l=0;l<u;l++){var m=d[Math.floor(n()*d.length)],v=a.position.x+m[0]*p+m[1]*h,T=a.position.z-m[0]*h+m[1]*p
o.emit(v,.25+n()*.3,T,i*(.2+n()*.3),.5+n()*1.4,(n()-.5)*4,3+n()*3,.8,5+n()*5+i*.04,.95,.95,.93,.36,{drag:.75,buoy:.12,fin:.1,spin:.35})}}function seSafety(e,t,a){var r=SALT.sp,o=SALT.safety
if(o&&o.parent!==SALT.scene)o=SALT.safety=null
if(!r||!r.on){if(o)o.visible=false
return}if(!o){o=SALT.safety=saltPickup(15855592,{beacon:true,stripe:16738836,roof:16738836})
SALT.scene.add(o)}var s=o.userData,n=Math.max(0,+e.v||0)
if(r.start||!s.st){r.start=false
var i=-r.side
s.st={x:a.position.x+n*n/(2*7)+50,z:a.position.z+i*20,yaw:PI,v:0,wait:.5,side:i}}var l=s.st
l.wait-=t
if(l.wait<0){var c=a.position.x-4,f=a.position.z+l.side*6.5,u=c-l.x,d=f-l.z,p=Math.sqrt(u*u+d*d)
var h=Math.min(30,p*.7),m=Math.atan2(-d,u),v=(m-l.yaw+PI*3)%TAU-PI
if(p>1.2){l.yaw+=clamp(v,-1.4*t,1.4*t)*Math.min(1,l.v/3+.3)}else h=0
l.v+=clamp(h-l.v,-8*t,5*t)
l.x+=Math.cos(l.yaw)*l.v*t
l.z-=Math.sin(l.yaw)*l.v*t}o.position.set(l.x,0,l.z)
o.rotation.y=l.yaw
o.visible=true
for(var T=0;T<s.wheels.length;T++)s.wheels[T].rotation.y=(s.wheels[T].rotation.y-l.v/.38*t)%TAU
if(s.beacon)s.beacon.material.emissiveIntensity=Math.sin(SALT.t*13)>.2?3.2:.25}var SE_PILOT=.45
function seChuteList(e){if(e.strip){var t=e.car&&e.car.userData
return t&&t.chute?[{ch:t.chute,A:t.anim,me:t.meta}]:[]}var a=[]
for(var r=0;r<e.chutes.length;r++)a.push({ch:e.chutes[r],A:e.A[r],me:e.me})
return a}function seChuteRig(e){var t=e.userData
if(t.se)return t.se
var a=SALT.mats
if(!a.seLine){a.seLine=new THREE.MeshStandardMaterial({color:sc(14702636),roughness:.8})
a.seTether=new THREE.MeshStandardMaterial({color:sc(2500652),roughness:.7})}t.lines.forEach(function(e){e.material=a.seLine})
t.bridle.material=a.seTether
var r=new THREE.Mesh(t.canopy.geometry,t.canopy.material)
r.castShadow=false
r.visible=false
e.add(r)
var o=new THREE.Mesh(t.lines[0].geometry,a.seLine)
o.visible=false
e.add(o)
return t.se={pilot:r,pline:o,t:-1,bloom:false}}function seChutes(e,t,a,r){var o=a.userData,s=seChuteList(o),n=SALT.fx,i=GFX==="lite",l=Math.random,c=Math.max(0,+e.v||0),f=SALT.sp
for(var u=0;u<s.length;u++){var d=s[u],p=d.ch,h=d.me,m=d.A
if(!p||!m)continue
var v=seChuteRig(p),T=p.userData,x=T.canopy
if(!p.visible){v.t=-1
v.bloom=false
v.pilot.visible=v.pline.visible=false
continue}var E=v.t<0
v.t=E?0:v.t+t
if(v.t<SE_PILOT)m.chT=0
p.rotation.y=f&&f.on?-a.rotation.y:0
for(var b=0;b<T.lines.length;b++){T.lines[b].scale.x=T.lines[b].scale.z=4.5}T.bridle.scale.x=T.bridle.scale.z=3
var _=v.pilot,g=v.pline,R=h.chuteR||.9,w=Math.sin(SALT.t*7+u)*.08
if(v.t<SE_PILOT){var S=smoothstep(0,SE_PILOT,v.t)
_seA.set(-(.3+h.chuteLen*.8*S),(h.chuteRise||.5)*.9*S+w,w*.6)
_seB.copy(_seA).negate().normalize()
_.quaternion.setFromUnitVectors(_seX,_seB)
_.scale.setScalar(.32*Math.min(1,.25+v.t/.12))
_seC.copy(x.position)}else{_seB.copy(x.position).normalize()
var M=R*.62*x.scale.x
_seC.copy(x.position).addScaledVector(_seB,M)
_seA.copy(_seC).addScaledVector(_seB,1.6+w)
_seA.y+=w*.5
_.quaternion.copy(x.quaternion)
_.scale.setScalar(.32*(1-.45*(m.chC||0)))}var y=!(i&&v.t>SE_PILOT+.8)
_.position.copy(_seA)
_.visible=y
sc_setLine(g,_seC,_seA)
g.scale.x=g.scale.z=3.5
g.visible=y
if(!n)continue
if(E){p.localToWorld(_seA.set(0,0,0))
for(var A=0;A<(i?8:20);A++)n.emit(_seA.x-l()*1.5,.2+l()*.6,_seA.z+(l()-.5)*1.6,c*.6,.3+l()*1.2,(l()-.5)*3,1.5+l()*2,.6,3.5+l()*3,.95,.95,.93,.4,{drag:1,buoy:.12,fin:.05,spin:.5})
if(r==="shutdown"&&!SALT.cueDone){SALT.cue="heli"
SALT.cueDone=true
SALT.cueBack=SALT.t+3.4}}if(!v.bloom&&v.t>SE_PILOT+.3){v.bloom=true
p.localToWorld(_seA.copy(x.position))
for(A=0;A<(i?8:22);A++){var P=l()*TAU
n.emit(_seA.x+Math.cos(P)*R,.2,_seA.z+Math.sin(P)*R,c*.5+Math.cos(P)*3,.4+l()*.8,Math.sin(P)*3,2+l()*2,1,5+l()*4,.95,.95,.93,.34,{drag:.9,buoy:.1,fin:.08,spin:.4})}}}if(SALT.cueBack&&SALT.t>SALT.cueBack){SALT.cueBack=0
if(SALT.shot==="heli"&&r==="shutdown")SALT.cue="chute"}}function saltMakePush(){return saltPickup(saltPushCol(null),{crew:true})}function saltEventUpdate(e,t,a,r){var o=SALT.ev||(SALT.ev={ph:null})
if(r==="stage"&&o.ph!=="stage"){seMarksClear()
SALT.cue=null
SALT.cueDone=false
SALT.cueBack=0
if(SALT.safety){SALT.safety.visible=false
SALT.safety.userData.st=null}}o.ph=r
var s=SALT.push&&SALT.push.userData
if(s&&s.paint){var n=saltPushCol(e.color)
if(n!==s.col){s.col=n
s.paint.color.copy(sc(n))}}seMarksUpdate(e,a,r)
seSpinDust(e,t,a)
seSafety(e,t,a)
seChutes(e,t,a,r)
if(SALT.pitCars&&SALT.pitCars.length){var i=SALT.camPos.x<260&&SALT.camPos.distanceTo(_seA.set(-50,0,-46))<260
if(SALT.pitCars[0].visible!==i)SALT.pitCars.forEach(function(e){e.visible=i})}if(SALT.town&&SALT.cam)for(var l=0;l<SALT.town.length;l++){var c=SALT.town[l],f=SALT.camPos.distanceTo(c.c)<3200
if(c.on!==f){c.on=f
c.ms.forEach(function(e){e.visible=f})}}}var _hlC=new THREE.Color,HILL_RG={u:null,want:null}
function hillRangeUni(){if(!HILL_RG.u){var e=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat)
e.needsUpdate=true
HILL_RG.u={value:e}}var t=GFX==="lite"?"tex/hz-range-lite.jpg":"tex/hz-range.jpg"
if(HILL_RG.want===t)return HILL_RG.u
HILL_RG.want=t;(new THREE.TextureLoader).load(t,function(e){if(HILL_RG.want!==t)return
e.encoding=THREE.LinearEncoding
e.generateMipmaps=false
e.minFilter=THREE.LinearFilter
e.wrapS=THREE.RepeatWrapping
e.wrapT=THREE.ClampToEdgeWrapping
var a=HILL_RG.u.value
HILL_RG.u.value=e
a.dispose()},undefined,function(){if(HILL_RG.want===t)HILL_RG.want=null})
return HILL_RG.u}function hillSkyMat(e){return new THREE.ShaderMaterial({defines:GFX==="lite"?{}:{SK_FINE:1},uniforms:{uSk:skUni(),uNo:noiseUni(),uRg:hillRangeUni(),uSun:{value:new THREE.Vector3(-.35,.62,.7).normalize()},uAlt:{value:0},uDrop:{value:.738},uNear:{value:e}},vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",fragmentShader:["uniform sampler2D uRg; uniform vec3 uSun; uniform float uAlt; uniform float uDrop; uniform float uNear; varying vec3 vDir;",STRIP_GLSL_NOISE_TN,STRIP_GLSL_SK,"void main(){ vec3 d=normalize(vDir); float h=d.y, up=clamp(h,0.0,1.0), open=1.0;"," vec3 zen=mix(vec3(0.030,0.105,0.36),vec3(0.010,0.045,0.22),uAlt), hor=mix(vec3(0.60,0.68,0.76),vec3(0.50,0.62,0.78),uAlt), col=vec3(0.0);"," float e=asin(clamp(h,-1.0,1.0))*57.29578, u=0.5+atan(d.x,-d.z)*0.15915494;"," float en=e-uDrop*2.87; en/=en<0.0?1.0-uDrop*0.786:1.4; float vn=(2.25-en)/11.25;"," float vk=uNear>0.5?smoothstep(0.82,1.02,vn):smoothstep(0.35,-0.25,e);"," if(vk>0.0 && h<-0.004){ float km=(1.1-uDrop)/-h; vec2 q=d.xz*km; float a=tn(q*2.3)*0.6+tn(q*7.1+3.0)*0.4, b=tn(q*23.0+9.0);","  vec3 g=mix(vec3(0.040,0.050,0.020),vec3(0.165,0.135,0.055),smoothstep(0.36,0.68,a+0.3*(b-0.5)))*(0.7+0.6*b); col=vk*mix(g, hor*vec3(0.80,0.86,0.92), 1.0-exp(-km/30.0)); open=1.0-vk; }"," if(vn>0.0 && uNear>0.5 && open>0.0){ float y=clamp(vn,0.004,0.996)/3.0; vec3 c=texture2D(uRg,vec2(u,0.66667-y)).rgb; vec2 m=texture2D(uRg,vec2(u,0.33333-y)).gb; c*=c;","  col+=open*m.x*mix(c, hor*vec3(0.82,0.93,1.05), m.y*mix(0.72,0.6,uAlt)); open*=1.0-m.x; }"," float ef=e-uDrop*1.27; if(ef>0.0) ef/=1.6; float vf=(4.6-ef)/5.6;"," if(vf>0.0 && open>0.004){ float y=clamp(vf,0.004,0.996)/3.0; vec3 c=texture2D(uRg,vec2(u,1.0-y)).rgb; float m=texture2D(uRg,vec2(u,0.33333-y)).r; c*=c;","  col+=open*m*mix(c, hor*vec3(0.80,0.92,1.06), mix(0.52,0.40,uAlt)); open*=1.0-m; }"," if(open>0.004){ vec3 sk=mix(hor,zen,pow(up,mix(0.5,0.38,uAlt)));","  float sd=max(dot(d,uSun),0.0); sk+=vec3(1.0,0.86,0.62)*(pow(sd,6.0)*mix(0.18,0.08,uAlt)+pow(sd,60.0)*0.3);","  vec3 lt; float cl=skClouds(d,lt)*mix(0.9,0.55,uAlt); vec3 cc=vec3(1.5,1.38,1.2)*lt.r+vec3(0.50,0.58,0.70)*lt.g; sk=mix(sk,mix(cc,hor,exp(-h*9.0)*0.7),cl);","  col+=open*(sk+vec3(1.0,0.95,0.85)*smoothstep(0.9996,0.9999,sd)*6.0*(1.0-cl)); }"," gl_FragColor=linearToOutputTexel(vec4(col,1.0)); }"].join("\n"),side:THREE.BackSide,depthWrite:false})}var HILL_GLSL_TERR=["varying vec3 vHill;","vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float d=length(w-cameraPosition), n2=tn(p*0.07+3.0), n3=tn(p*0.31+7.0), f4=aaf(0.43), f3=aaf(3.2), n4=f4>0.0?sn(mat2(0.6,0.8,-0.8,0.6)*p*2.3):0.5;","  vec3 N=inverseTransformDirection(normalize(vNormal),viewMatrix); float slope=sqrt(max(0.0,1.0-N.y*N.y))/max(N.y,0.15);","  float wood=vHill.x, alp=vHill.y+(n2-0.5)*0.35+(n3-0.5)*0.25*f3; vec3 c=vec3(0.0); rough=0.95;","  float wd=smoothstep(0.28,0.62,wood+(n3-0.5)*0.45*f3), t1=smoothstep(0.35,0.75,alp)*(1.0-wd), t2=smoothstep(1.25,1.75,alp);","  float rk=smoothstep(0.62,0.92,slope+(n2-0.5)*0.55+(n3-0.5)*0.35*f3+0.14*alp)*(1.0-0.55*wd), gv=vHill.z>0.0?smoothstep(0.42,0.58,vHill.z+(n3-0.5)*0.5*f3+(n4-0.5)*0.3*f4):0.0;","  if(gv<1.0){","  vec3 tun=mix(vec3(0.105,0.083,0.040),vec3(0.165,0.118,0.062),n3); if(max(t2,rk)<1.0){ float gh; vec3 gm=sfGrassFx(p,gh);","   float dry=smoothstep(0.30,0.74,tn(p*0.012)*0.45+n2*0.25+n3*0.18+n4*0.12); c=mix(mix(vec3(0.056,0.068,0.022),vec3(0.150,0.120,0.050),dry),tun,t1)*gm; gH=gh+0.05*n4*f4;","   if(wd>0.0){ float dh, cr=tn(p*0.21), fc=aaf(4.8), farW=smoothstep(140.0,420.0,d); vec3 crown=vec3(0.016,0.028,0.014)*(0.75+0.9*cr*fc), dm=sfDirtFx(p*0.8,0.7,dh);","    c=mix(c, mix(mix(c*0.62,vec3(0.046,0.038,0.021)*dm,0.35+0.45*n3), crown, farW), wd); gH=mix(gH,mix(dh,2.2*cr*fc,farW),wd); } }","  if(t2>0.0){ float vh, f1=aaf(0.77), f2=aaf(0.16), s1=snf(mat2(0.83,0.56,-0.56,0.83)*p*1.3+3.0,f1), s2=snf(mat2(0.96,-0.28,0.28,0.96)*p*6.1,f2); vec3 vm=sfGravelFx(p,vh);","   float stone=smoothstep(0.22,0.68,0.35*mix(0.5,s1,f1)+0.40*mix(0.5,n4,f4)+0.25*mix(0.5,s2,f2)+0.12*(n3-0.5));","   c=mix(c,mix(mix(vec3(0.085,0.065,0.050),tun*0.9,n2),mix(vec3(0.150,0.114,0.094),vec3(0.235,0.192,0.162),0.6*n3+0.4*s2),stone)*vm,t2); gH=mix(gH,vh+(0.09*stone+0.04*n4)*f4+0.02*s2*f2,t2); }","  if(rk>0.0){ vec2 q=vec2(p.x*0.8+p.y*0.6, w.y*1.25+p.x*0.35-p.y*0.25); float j1=abs(2.0*sn(q*vec2(0.22,0.34))-1.0), fj=aaf(1.6), j2=abs(2.0*snf(q.yx*vec2(0.75,0.6)+9.0,fj)-1.0), j3=snf(q*3.1,f4);","   float crk=max(1.0-smoothstep(0.0,0.16,j1), (1.0-smoothstep(0.0,0.2,j2))*fj*0.8); vec3 rc=mix(vec3(0.135,0.105,0.088),vec3(0.27,0.215,0.18),0.55*tn(q*0.13+4.0)+0.45*mix(0.5,j3,f4))*(1.0-0.55*crk);","   c=mix(c,rc,rk); gH=mix(gH,1.1*smoothstep(0.0,0.35,j1)*f3+0.3*smoothstep(0.0,0.3,j2)*fj+0.06*j3*f4,rk); rough=mix(rough,0.85,rk); } }","  if(gv>0.0){ float vh; vec3 vm=sfGravelFx(p,vh); c=mix(c,mix(vec3(0.105,0.090,0.074),vec3(0.175,0.152,0.126),0.5*n3+0.5*mix(0.5,n4,f4))*vm*vm,gv); gH=mix(gH,vh,gv); }","  gHK=1.0; gMacroK=0.6; return c; }"].join("\n")
function hillLandMat(){var e=stripSurfMat(HILL_GLSL_TERR),t=e.onBeforeCompile
e.onBeforeCompile=function(e){t(e)
e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 aHill; varying vec3 vHill;").replace("#include <begin_vertex>","#include <begin_vertex>\nvHill=aHill;")}
e.customProgramCacheKey=function(){return"hill_land"}
return e}function hillLiteCol(e,t,a,r){var o=smoothstep(.28,.62,e[0]),s=smoothstep(.35,.75,e[1])*(1-o),n=smoothstep(1.25,1.75,e[1]),i=smoothstep(.62,.92,t+(a-.5)*.5+.14*e[1])*(1-.55*o),l=smoothstep(.35,.62,a)
function c(e,t,a,o){r.r=lerp(r.r,e,o)
r.g=lerp(r.g,t,o)
r.b=lerp(r.b,a,o)}r.setRGB(lerp(.05,.15,l),lerp(.068,.118,l),lerp(.02,.05,l))
c(.038,.048,.022,o)
c(.13,.1,.052,s)
c(.2,.16,.13,n)
c(.2,.16,.135,i)
var f=(.86+.28*a)*1.3
c(.14,.12,.1,e[2]||0)
r.r*=f
r.g*=f
r.b*=f
return r}function hillGrain(){var e=newCanvas(256,256),t=e.getContext("2d"),a=t.createImageData(256,256),r=a.data
for(var o=0;o<256;o++)for(var s=0;s<256;s++){var n=150+105*clamp(.5+1.5*(fbm(s/256,o/256,5,10,5)-.5)+.35*(hashi(s,o,3)-.5),0,1),i=(o*256+s)*4
r[i]=r[i+1]=r[i+2]=n
r[i+3]=255}t.putImageData(a,0,0)
var l=tex(e,false)
l.anisotropy=1
return l}function hillUv(e){var t=e.attributes.position,a=new Float32Array(t.count*2),r
for(r=0;r<t.count;r++){a[r*2]=t.getX(r)/11
a[r*2+1]=t.getZ(r)/11}e.setAttribute("uv",new THREE.BufferAttribute(a,2))}function hillKind(e,t,a,r,o){var s=(t-e.box[0])/e.span,n=(a-e.box[1])/e.span,i=e.T.tree,l=fbm(s,n,4,Math.round(e.span/620),21),c=fbm(s,n,2,Math.round(e.span/260),33)
return[smoothstep(.4,.55,l)*(1-smoothstep(i-190,i+60,r+(c-.5)*260))*(1-smoothstep(.8,1.15,o)),smoothstep(i-60,i+130,r+(c-.5)*160)+smoothstep(i+330,i+640,r+(c-.5)*200),0]}var HILL_MIX={pikes:[3,4,3,4,4],thunder:[3,4,3,4,4],ghost:[3,4,3,4,0],kettle:[0,1,1,0,3,1],badlands:[1,2]}
function hillTrees(e,t,a,r){var o=e.tier==="lite",s=Math.round((o?1500:e.tier==="ultra"?1e4:7e3)*clamp(e.T.len/2e4,.35,1)),n=e.T,i=n.tree,l={},c=0,f,u=o?600:800
for(f=0;f<s*5&&c<s;f++){var d=f*1.37+.21,p=a(d)*n.N,h=Math.pow(a(d+2),1.7),m=(a(d+1)<.5?-1:1)*(HILL_RW/2+8+h*(o?300:520))
hillPt(e,p,m,0,_hA)
var v=_hA.x+e.ox,T=e.oy-_hA.z
if(e.near(v,T,HILL_RW/2+7))continue
var x=e.gH(v,T)
if(x>i+90)continue
var E=r(v,T),b=hillKind(e,v,T,x,E)[0]
if(a(d+3)>Math.max(b*1.15,E<.7&&x<i-60?.035:0))continue
var _=1-.62*smoothstep(i-260,i+60,x),g=Math.floor(_hA.x/u)+"|"+Math.floor(_hA.z/u);(l[g]||(l[g]=[])).push([_hA.x,_hA.z,(3.6+a(d+4)*3.2)*_,e.landY(p,m)-.2])
c++}e.trees=c
e.wood=[]
for(var R in l){var w=sceneTrees(t,l[R],a,!o,HILL_MIX[n.id])
for(f=0;f<w.count;f++){w.getColorAt(f,_hlC)
_hlC.r*=.74
_hlC.g*=.7
_hlC.b*=.56
w.setColorAt(f,_hlC)}e.wood.push(w)}}function hillFolk(e,t,a,r){var o=e.kit=new VenueSet(t),s=e.T,n=HILL_RW/2,i=[],l=[8138538,1918855,15328988,2763824,12092975],c,f
function u(t,a,r,n,i,l,c){hillPt(e,a,r,n,_hA)
o.place(t,_hA.x,_hA.y,_hA.z,hillHd(s,a)+(i||0),{c1:l,c2:c})}function d(t,a,o,n,l){for(var c=0;c<o;c++){var f=t+(r(c*3.1+t)-.5)*n/s.ds,u=a+(r(c*5.7+t)-.5)*3
hillPt(e,f,u,0,_hA)
i.push([_hA.x,l?e.landY(f,u):_hA.y+.02,_hA.z])}}var p=-HILL_LEAD-5
u("rig",p-4,13,.03,.06,l[0],l[2])
u("rig",p+5,-14,.03,-.05,l[1],l[2])
u("trailer",p-8,-13,.03,.1,l[2],l[3])
u("trailer",p+8,12.5,.03,PI-.05,l[3],l[4])
u("canopy",p-3,7,.03,0,l[1])
u("canopy",p+2,7.2,.03,.05,l[0])
u("canopy",p-1,-7.4,.03,0,l[4])
u("truck",p+7,6.4,.03,.1,l[2])
u("ambulance",p+9,-7,.03,PI)
d(p,5.2,9,24)
d(p+2,-5.4,8,22)
var h=s.N-1;[[8,9,"truck",2],[8,13,"truck",0],[8,17,"truck",3],[14,9,"truck",4],[14,13,"ambulance",0],[14,-4,"canopy",1],[18,-4.4,"canopy",0]].forEach(function(t,a){var r=s.h[h]
hillPt(e,h,t[1],.03,_hA)
o.place(t[2],_hA.x+Math.cos(r)*t[0],_hA.y,_hA.z-Math.sin(r)*t[0],r+(a%2?PI:0)+.04*a,{c1:l[t[3]]})})
var m=s.N-1-Math.round(14/s.ds),v=hillHd(s,m)
hillPt(e,m,0,0,_hA)
o.put("gantry",_hA.x,_hA.y,_hA.z,v,{s:[1,.76,.63],cast:true})
o.B.add("solid","box",[_hA.x,_hA.y+5.4,_hA.z],[.5,1.1,n*2+3.2],1710620,[0,v,0])
for(f=-1;f<=1;f+=2){hillPt(e,m,f*(n+1.4),2.8,_hA)
o.B.add("metal","box",[_hA.x,_hA.y,_hA.z],[.3,5.6,.3],2829616)}for(f=-1;f<=1;f+=2)d(m-2,f*(n+4.4),e.tier==="lite"?10:22,26,true)
s.corners.forEach(function(e){if(e.name&&e.i1<s.N-8)d(e.i0-6,e.side*(n+7.5),9,16,true)})
o.close(a)
e.crowd=venueCrowd(t,i,r,1,.12)}var HILL_CROWD={decay:.4},HILL_RW=8,_hA=new THREE.Vector3,_hB=new THREE.Vector3,_hC=new THREE.Vector3,_hW=new THREE.Vector3(.8,0,-.3)
var HILL_LEAD=24
function hillPt(e,t,a,r,o){var s=e.T,n=s.N,i=clamp(t,0,n-1.001),l=Math.floor(i),c=i-l,f=l,u=Math.min(n-1,l+1),d=Math.min(0,t)*s.ds
var p=lerp(s.x[f],s.x[u],c),h=lerp(s.y[f],s.y[u],c),m=s.h[f]+((s.h[u]-s.h[f]+PI*3)%TAU-PI)*c,v=lerp(s.z[f],s.z[u],c)
return o.set(p+Math.cos(m)*d-Math.sin(m)*a-e.ox,v-e.z0+r,-(h+Math.sin(m)*d+Math.cos(m)*a-e.oy))}function hillHd(e,t){var a=e.N,r=clamp(t,0,a-1.001),o=Math.floor(r),s=r-o,n=o,i=Math.min(a-1,o+1)
return e.h[n]+((e.h[i]-e.h[n]+PI*3)%TAU-PI)*s}function hillTerrainFn(e){var t=e.T,a=t.N,r=t.x[a-1],o=t.y[a-1],s,n=[],i=0,l=0,c=0,f=0,u=0,d=0
for(s=0;s<a;s+=4){var p=Math.hypot(t.x[s]-r,t.y[s]-o)
l+=p
c+=t.z[s]
f+=p*p
u+=p*t.z[s]
i++}var h=-(i*u-l*c)/(i*f-l*l),m=(c+h*l)/i
h=clamp(h,.08,.4)
var v=function(e,t){return m-h*Math.hypot(e-r,t-o)}
for(s=0;s<a;s+=20)n.push([t.x[s],t.y[s],t.z[s],v(t.x[s],t.y[s])])
var T=40,x=new Map,E=function(e,t){return(e+4096)*8192+(t+4096)}
for(s=0;s<a;s+=2){var b=E(Math.floor(t.x[s]/T),Math.floor(t.y[s]/T))
if(!x.has(b))x.set(b,[])
x.get(b).push(s)}var _=new Int8Array(a)
t.corners.forEach(function(e){if(!e.drop)return
for(var t=Math.max(0,e.i0-6);t<=Math.min(a-1,e.i1+6);t++)_[t]=e.rail?-2*e.side:-e.side})
e.drop=_
var g=Math.cos(t.h[0]),R=Math.sin(t.h[0]),w=(HILL_LEAD+10)*t.ds
var S=function(e,a,r){var o=Math.floor(e/T),s=Math.floor(a/T),n=Math.ceil(r/T),i=-1,l=r*r
for(var c=-n;c<=n;c++)for(var f=-n;f<=n;f++){var u=x.get(E(o+c,s+f))
if(!u)continue
for(var d=0;d<u.length;d++){var p=u[d],h=t.x[p]-e,m=t.y[p]-a,v=h*h+m*m
if(v<l){l=v
i=p}}}var b=e-t.x[0],_=a-t.y[0],S=clamp(-(b*g+_*R),0,w)
b+=S*g
_+=S*R
if(b*b+_*_<l){l=b*b+_*_
i=0}return i<0?null:{i:i,d:Math.sqrt(l)}}
e.near=S
return function(a,r){var o=0,s=0,i=0
for(var l=0;l<n.length;l++){var c=n[l],f=c[0]-a,u=c[1]-r,d=1/Math.pow(f*f+u*u+900,1.5)
o+=d
s+=d*c[2]
i+=d*c[3]}var p=s/o,h=p+2.4*(v(a,r)-i/o),m=S(a,r,160),T=m?m.d:160
var x=(a-e.box[0])/e.span,E=(r-e.box[1])/e.span,b=smoothstep(25,220,T)
h+=(fbm(x,E,4,6,11)-.5)*70*b+(ridge(x,E,3,14,5)-.5)*26*b
if(m){var g=m.i,R=_[g]
if(R){var w=Math.sign(-Math.sin(t.h[g])*(a-t.x[g])+Math.cos(t.h[g])*(r-t.y[g])),M=Math.sign(R)
if(w===M)h-=(Math.abs(R)===2?24:38)*smoothstep(6,60,T)}if(T<70)h=lerp(t.z[g]-.4,h,smoothstep(6,70,T))}return h}}function hillAsphaltTex(){var e=roadAsphaltTex(),t=e.image,a=t.getContext("2d")
a.fillStyle="rgba(226,178,40,0.95)"
a.fillRect(119,0,5,512)
a.fillRect(132,0,5,512)
e.needsUpdate=true
return e}function buildHillWorld(e){var t=GFX==="lite",a=GFX==="ultra",r=e.N,o=e.ds,s=HILL_RW/2,n,i,l
var c={T:e,t:0,cheer:0,scene:new THREE.Scene,mats:{},stations:[],tier:GFX,ox:(e.box[0]+e.box[2])/2,oy:(e.box[1]+e.box[3])/2,z0:e.z[0]},f=c.scene,u=c.mats
var d=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
var p=new THREE.HemisphereLight(14083318,6247492,.3)
f.add(p)
c.hemi=p
var h=new THREE.DirectionalLight(16773336,1.6)
h.shadow.mapSize.set(t?512:2048,t?512:2048)
var m=h.shadow.camera
m.left=-34
m.right=34
m.top=34
m.bottom=-34
m.near=1
m.far=400
h.shadow.bias=-6e-4
h.shadow.normalBias=.04
h.castShadow=!t
if(a){h.shadow.mapSize.set(3072,3072)
m.left=m.bottom=-48
m.right=m.top=48}f.add(h)
f.add(h.target)
c.sun=h
c.sunDir=new THREE.Vector3(-.35,.62,.7).normalize()
var v=new THREE.Mesh(new THREE.SphereGeometry(5e3,32,16),hillSkyMat(e.id==="badlands"?0:1))
v.frustumCulled=false
stripSkyLate(v)
v.userData.drift={uAlt:.02,uDrop:.004}
f.add(v)
c.sky=v
f.fog=new THREE.Fog(11057352,500,6e3)
c.fog=f.fog
c.horLin=new THREE.Color(.6,.68,.76)
f.environment=stripEnv(false)
var T=900
c.box=[e.box[0]-T,e.box[1]-T,e.box[2]+T,e.box[3]+T]
c.span=Math.max(c.box[2]-c.box[0],c.box[3]-c.box[1])
var x=hillTerrainFn(c),E=t?110:a?280:190,b=(c.box[2]-c.box[0])/E,_=(c.box[3]-c.box[1])/E,g=new Float32Array((E+1)*(E+1))
c.G=E
c.cw=b
c.ch=_
c.gh=g
var R=Math.max(b,_)*1.05+s
var w=Math.cos(e.h[0]),S=Math.sin(e.h[0]),M=function(t,a,r){var o=t-e.x[0],s=a-e.y[0],n=-(o*w+s*S),i=Math.hypot(n-(HILL_LEAD+5)*e.ds,o*S-s*w)
return n<0?r:lerp(e.z[0]-.4,r,smoothstep(95,210,i))}
for(var y=0;y<=E;y++)for(var A=0;A<=E;A++){var P=c.box[0]+A*b,L=c.box[1]+y*_,H=x(P,L),B=c.near(P,L,R)
if(B)H=Math.min(H,e.z[B.i]-1.3-.04*B.d)
else H=M(P,L,H)
g[y*(E+1)+A]=H}c.gH=function(e,t){var a=clamp((e-c.box[0])/b,0,E-1e-4),r=clamp((t-c.box[1])/_,0,E-1e-4),o=Math.floor(a),s=Math.floor(r),n=a-o,i=r-s,l=E+1
var f=g[s*l+o],u=g[s*l+o+1],d=g[(s+1)*l+o],p=g[(s+1)*l+o+1]
return n+i<=1?f+(u-f)*n+(d-f)*i:p+(d-p)*(1-n)+(u-p)*(1-i)}
var I=[],O=function(e,t){var a=clamp((e-c.box[0])/b,0,E-1e-4),r=clamp((t-c.box[1])/_,0,E-1e-4),o=Math.floor(a),s=Math.floor(r),n=s*(E+1)+o,i=a-o,l=r-s,f=I[n],u=I[n+1],d=I[n+E+1],p=I[n+E+2]
return[0,1].map(function(e){return lerp(lerp(f[e],u[e],i),lerp(d[e],p[e],i),l)})}
var G=function(e,t){return Math.hypot((c.gH(e+b,t)-c.gH(e-b,t))/(2*b),(c.gH(e,t+_)-c.gH(e,t-_))/(2*_))}
var k=function(){return t?new THREE.MeshLambertMaterial({vertexColors:true,map:C}):hillLandMat()},C=t?hillGrain():null;(function(){var e=E+1,r=new Float32Array(e*e*3),o=new Float32Array(e*e*3),s=[],n=new THREE.Color
for(var i=0;i<e;i++)for(var l=0;l<e;l++){var u=i*e+l,d=c.box[0]+l*b,p=c.box[1]+i*_,h=g[u]
r[u*3]=d-c.ox
r[u*3+1]=h-c.z0
r[u*3+2]=-(p-c.oy)
var m=Math.hypot((g[i*e+Math.min(e-1,l+1)]-g[i*e+Math.max(0,l-1)])/(2*b),(g[Math.min(e-1,i+1)*e+l]-g[Math.max(0,i-1)*e+l])/(2*_))
var v=hillKind(c,d,p,h,m)
I.push(v)
if(t)hillLiteCol(v,m,fbm(l/e,i/e,3,9,4),n).toArray(o,u*3)
else o.set(v,u*3)}for(i=0;i<E;i++)for(l=0;l<E;l++){var T=i*e+l,x=T+1,R=T+e,w=R+1
s.push(T,x,R,x,w,R)}var S=new THREE.BufferGeometry
S.setAttribute("position",new THREE.BufferAttribute(r,3))
S.setAttribute(t?"color":"aHill",new THREE.BufferAttribute(o,3))
if(t)hillUv(S)
S.setIndex(s)
S.computeVertexNormals()
var M=new THREE.Mesh(S,k())
M.receiveShadow=!t
f.add(M)
c.terr=M
if(t||a)hillTiles(c,f,M,E)})()
u.asph=stripMapMat(new THREE.MeshStandardMaterial({map:hillAsphaltTex(),roughness:.86,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),ROAD_GLSL_ASPH,"hill_asph",.8)
u.verge=k()
c.vergeW=function(t,a){var r=c.drop[t]||0,o=Math.sign(r)===a?Math.abs(r)===2?9:6:Math.min(48,Math.max(b,_)*.95),n=e.k[Math.max(0,t)]*a
return n>.004?Math.max(5.5,Math.min(o,.8/n-s)):o}
c.landY=function(t,a){var o=Math.round(clamp(t,0,r-1)),n=Math.abs(a)-s,i=c.vergeW(o,a<0?-1:1),l
hillPt(c,t,a,0,_hC)
l=c.gH(_hC.x+c.ox,c.oy-_hC.z)-c.z0
return n>=i?l:lerp(lerp(e.z[o]-c.z0-.2,l,.1),l,clamp((n-4.4)/(i-4.4),0,1))}
u.verge.polygonOffset=true
u.verge.polygonOffsetFactor=-1
u.verge.polygonOffsetUnits=-1;(function(){var e=t?2:1,n=Math.floor((r-1+HILL_LEAD)/e)+1,l=new Float32Array(n*6),d=new Float32Array(n*6),p=new Float32Array(n*4),h=[]
for(i=0;i<n;i++){var m=Math.min(r-1,i*e-HILL_LEAD)
hillPt(c,m,s,.04,_hA)
hillPt(c,m,-s,.04,_hB)
l.set([_hA.x,_hA.y,_hA.z,_hB.x,_hB.y,_hB.z],i*6)
d[i*6+1]=1
d[i*6+4]=1
var v=m*o/16
p.set([0,v,1,v],i*4)
if(i<n-1){var T=i*2
h.push(T,T+1,T+2,T+1,T+3,T+2)}}var x=new THREE.BufferGeometry
x.setAttribute("position",new THREE.BufferAttribute(l,3))
x.setAttribute("normal",new THREE.BufferAttribute(d,3))
x.setAttribute("uv",new THREE.BufferAttribute(p,2))
x.setIndex(h)
x.computeBoundingSphere()
var E=new THREE.Mesh(x,u.asph)
E.receiveShadow=!t
f.add(E)
if(t||a)hillSplit(c,f,E,"road")})();(function(){var o=t?4:2,n=new THREE.Color,i=[],l=[],p=[],h=0;[-1,1].forEach(function(a){for(var f=-HILL_LEAD;f<r;f+=o){var u=e.z[Math.max(0,f)],m=c.vergeW(f,a)
var v=t?[s,s+.9,s+3.2,s+m]:[s,s+.9,s+2.6,s+4.4,s+m],T=v.length
for(var x=0;x<T;x++){hillPt(c,f,a*v[x],0,_hA)
var E=_hA.x+c.ox,b=-_hA.z+c.oy,_=u-c.z0,g
if(x<2)g=_+.03-x*.06
else if(x===T-1)g=c.gH(E,b)-c.z0+.05
else g=lerp(_-.2,c.gH(E,b)-c.z0,x===2?.04:.1)
i.push(_hA.x,g,_hA.z)
var R=O(E,b)
R[2]=x<2?1:x===2?t?.35:.62:x===3&&!t?.2:0
if(x<T-1)R[0]*=.4
if(t){hillLiteCol(R,.3,d(f),n)
l.push(n.r,n.g,n.b)}else l.push(R[0],R[1],R[2])}if(f+o<r){var w=h,S=h+T
for(var M=0;M<T-1;M++){if(a>0)p.push(w+M,S+M,w+M+1,w+M+1,S+M,S+M+1)
else p.push(w+M,w+M+1,S+M,w+M+1,S+M+1,S+M)}}h+=T}h=i.length/3})
var m=new THREE.BufferGeometry
m.setAttribute("position",new THREE.Float32BufferAttribute(i,3))
m.setAttribute(t?"color":"aHill",new THREE.Float32BufferAttribute(l,3))
if(t)hillUv(m)
m.setIndex(p)
m.computeVertexNormals()
var v=new THREE.Mesh(m,u.verge)
v.receiveShadow=!t
f.add(v)
if(t||a)hillSplit(c,f,v,"verge")})()
var F=new StripBatch,D=10988721,V=7238262
u.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
u.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.7});(function(){var o=[],n=[],i=[],l=0
e.corners.forEach(function(a){if(!a.rail)return
var f=-a.side,u=Math.max(0,a.i0-10),d=Math.min(r-1,a.i1+10),p=f*(s+1.1)
for(var h=u;h<=d;h++){hillPt(c,h,p,.42,_hA)
o.push(_hA.x,_hA.y,_hA.z,_hA.x,_hA.y+.36,_hA.z)
var m=e.h[h]
i.push(Math.sin(m)*f,0,Math.cos(m)*f,Math.sin(m)*f,0,Math.cos(m)*f)
if(h<d)n.push(l,l+2,l+1,l+1,l+2,l+3)
l+=2
if((h-u)%(t?4:2)===0){hillPt(c,h,p+f*.12,0,_hB)
F.add("metal","box",[_hB.x,_hB.y+.36,_hB.z],[.12,.78,.12],V,[0,m,0])}}})
if(!o.length)return
var u=new THREE.BufferGeometry
u.setAttribute("position",new THREE.Float32BufferAttribute(o,3))
u.setAttribute("normal",new THREE.Float32BufferAttribute(i,3))
u.setIndex(n)
var d=new THREE.Mesh(u,new THREE.MeshStandardMaterial({color:sc(D),roughness:.35,metalness:.75,side:THREE.DoubleSide}))
d.castShadow=!t
f.add(d)
if(t||a)hillSplit(c,f,d,"rail")})();(function(){var t=e.h[0];[-1,1].forEach(function(e){hillPt(c,2,e*(s+1.4),0,_hA)
F.add("metalS","box",[_hA.x,_hA.y+2.8,_hA.z],[.3,5.6,.3],2829616)})
hillPt(c,2,0,5.4,_hA)
F.add("solidS","box",[_hA.x,_hA.y,_hA.z],[.5,1.1,HILL_RW+3.2],15262938,[0,t,0])
var a=stripLabel("START",HILL_RW+2.6,.9)
hillPt(c,1.85,0,5.4,_hA)
a.position.copy(_hA)
a.rotation.y=t-PI/2
f.add(a)
c.startSign=a
hillPt(c,0,-(s+6),0,_hA)
F.box("solid",_hA.x,_hA.y-.95,_hA.z,5.4,2,4.6,7038815,t)
F.box("solidS",_hA.x,_hA.y+1.3,_hA.z,3.2,2.6,2.4,13222317,t)
F.add("solidS","prism",[_hA.x,_hA.y+2.6,_hA.z],[3.6,1,2.8],5913130,[0,t,0])
hillPt(c,-HILL_LEAD-5,0,0,_hA)
F.box("solid",_hA.x,_hA.y-3.97,_hA.z,50,8,38,7038815,t)
hillPt(c,2,0,0,_hA)
c.startAt={p:_hA.clone(),h:t}
var n=r-1,i=e.h[n],l=Math.max(0,r-1-Math.round(14/o))
var u=stripLabel("SUMMIT · FINISH",HILL_RW+2.6,.9)
hillPt(c,l-.15,0,5.4,_hA)
u.position.copy(_hA)
u.rotation.y=hillHd(e,l)-PI/2
f.add(u)
hillPt(c,n,34,0,_hA)
var d=e.z[n]-c.z0,p=_hA.x+Math.cos(i)*28,h=_hA.z-Math.sin(i)*28
F.box("solidH",p,d+2.2,h,30,4.4,14,10129280,i)
F.box("solidH",p,d+4.75,h,31.5,.7,15.5,5001043,i)
for(var m=-12;m<=12;m+=3){F.box("solidH",p+Math.cos(i)*m+Math.sin(i)*7.02,d+2.6,h-Math.sin(i)*m+Math.cos(i)*7.02,1.8,1.4,.06,2767432,i)}c.houseAt={p:new THREE.Vector3(p,d,h),h:i}
hillPt(c,n,22,0,_hA)
F.box("solid",_hA.x+Math.cos(i)*16,d-1.45,_hA.z-Math.sin(i)*16,56,3,34,7038815,i)
hillPt(c,n,-1,0,_hA)
F.box("solid",_hA.x+Math.cos(i)*22,d-1.45,_hA.z-Math.sin(i)*22,44,3,14,7038815,i)
c.summit=new THREE.Vector3(p,d+3,h)})()
var z=STRIP.scene
STRIP.scene=f
F.build("solid",u.solid,!t)
F.build("metal",u.metal,!t)
c.fb={start:[F.build("solidS",u.solid,!t),F.build("metalS",u.metal,!t)],summit:[F.build("solidH",u.solid,!t)]}
STRIP.scene=z
hillTrees(c,f,d,G)
hillFolk(c,f,u,d);(function(){var o=Math.round((t?260:a?4200:2600)*clamp(e.len/2e4,.35,1)),n=[],i,l=0
while(n.length<o&&l++<o*12){i=l*1.37
var u=Math.floor(d(i)*r),p=(d(i+1)<.5?-1:1)*(s+6+Math.pow(d(i+2),2.4)*300)
hillPt(c,u,p,0,_hA)
var h=_hA.x+c.ox,m=-_hA.z+c.oy
if(c.near(h,m,s+5.5))continue
var v=c.gH(h,m),T=e.sec[u]===6?1.6:1,x=v>e.tree+(d(i+3)-.5)*160
if(d(i+6)>(x?.9:.16))continue
n.push([_hA.x,c.landY(u,p),_hA.z,(.3+Math.pow(d(i+7),4)*3.2)*T])}var E=new THREE.Matrix4,b=new THREE.Color,_=new THREE.Quaternion,g=new THREE.Euler
if(!n.length)return
var R=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:.92}),n.length)
n.forEach(function(e,t){E.compose(_hA.set(e[0],e[1]+e[3]*.18,e[2]),_.setFromEuler(g.set(d(t)*3,d(t+1)*3,d(t+2)*3)),_hB.set(e[3]*(.8+d(t+3)*.6),e[3]*(.55+d(t+4)*.4),e[3]*(.8+d(t+5)*.5)))
R.setMatrixAt(t,E)
b.setHSL(.075,.05+d(t+6)*.06,.36+d(t+7)*.14).convertSRGBToLinear()
R.setColorAt(t,b)})
R.castShadow=!t
instCull(R)
f.add(R)
c.rocks=n.length
hillRockCells(c,f,n,R)})()
e.corners.forEach(function(t,a){if(!(t.name||a%5===2))return
var r=t.side*(s+16+a%3*6)
hillPt(c,t.iA,r,0,_hA)
var o=c.gH(_hA.x+c.ox,-_hA.z+c.oy)-c.z0
c.stations.push({i:t.iA,d:r,y:Math.max(o,e.z[t.iA]-c.z0)+2.5+a%2*2})})
c.fx=new StripFx(t?120:320,"smoke",stripPuffTex(),t?null:{flip:1})
f.add(c.fx.mesh)
if(!t)hillModels(c)
return c}function hillModels(e){if(typeof modelGet!=="function")return
if(!THREE.GLTFLoader){if(window.__pewPost)window.__pewPost(function(t){if(t&&THREE.GLTFLoader&&HILL.W===e)hillModels(e)})
return}var t=function(){return HILL.W===e&&e.tier!=="lite"}
var a=function(a,r,o){if(!r)return
modelGet(a,function(s){if(!t())return
var n=s.clone()
n.position.copy(r.p)
n.rotation.y=r.h
n.name="model:"+a
e.scene.add(n)
if(o)o.forEach(function(t){if(t){e.scene.remove(t)
t.geometry.dispose()}})})}
a("hillSummit",e.houseAt,e.fb.summit)
a("hillStart",e.startAt,e.fb.start)
modelGet("hillMarshal",function(a){if(!t())return
var r=e.T,o=HILL_RW/2
r.corners.forEach(function(t){if(!t.name||t.i1>=r.N-8)return
var s=Math.round((t.i0+t.iA)/2),n=t.side*(o+6.2)
hillPt(e,s,n,0,_hA)
var i=a.clone()
i.position.set(_hA.x,e.landY(s,n),_hA.z)
i.rotation.y=hillHd(r,s)+(t.side>0?0:PI)
i.name="model:hillMarshal"
e.scene.add(i)})})
var r=function(e,t){var a=null
e.traverse(function(e){if(e.isMesh&&e.name===t)a=e.geometry})
return a}
var o=function(e,t){if(!e||!t)return
var a=e.geometry.boundingSphere
e.geometry=instGeo(t,a)}
modelGet("hillRock",function(a){if(!t())return
var s=r(a,"Rock")
if(s)e.lod.cells.forEach(function(e){o(e.lo,s)})})}function hillCarMesh(e,t,a){var r=ROAD_SHAPE[e]||ROAD_SHAPE.coupe,o=sc_roadCar(e,t,r[3]),s=o||stripCar("street",t,r[3]),n=s.userData,i=n.meta,l=n.bodyGroup
if(o){hillAero(s,a)
return s}l.scale.set(r[0],r[1],r[2])
for(var c=0;c<n.carriers.length;c++){var f=n.carriers[c]
if(!f.userData.rear)f.position.x=i.xr+(i.xf-i.xr)*r[0]
f.position.z*=r[2]}var u=a==="unl"?3:a==="full"?2:a==="wing"?1:r[4]?1:0
if(u){var d=new THREE.MeshStandardMaterial({color:sc(u>1?1382171:15789540),roughness:.5,metalness:.2}),p=new THREE.Group,h=u>2?1.95:u>1?1.7:1.45,m=u>2?1.42:u>1?1.25:1.13
var v=new THREE.Mesh(new THREE.BoxGeometry(u>2?.62:.36,.045,h),d)
v.position.set(-2.16,m,0)
v.rotation.z=.14
p.add(v)
if(u>2){var T=new THREE.Mesh(new THREE.BoxGeometry(.3,.04,h),d)
T.position.set(-2,m+.12,0)
T.rotation.z=.4
p.add(T)
for(var x=-1;x<=1;x+=2){var E=new THREE.Mesh(new THREE.BoxGeometry(.8,.5,.03),d)
E.position.set(-2.1,m-.05,x*h/2)
p.add(E)}}for(var b=-1;b<=1;b+=2){var _=new THREE.Mesh(new THREE.BoxGeometry(.1,m-.88,.03),d)
_.position.set(-2.08,(m+.88)/2,b*.5)
p.add(_)}if(u>1){var g=new THREE.Mesh(new THREE.BoxGeometry(.4,.03,1.9),d)
g.position.set(2.22,.2,0)
p.add(g)
for(var R=-1;R<=1;R+=2){var w=new THREE.Mesh(new THREE.BoxGeometry(.32,.02,.22),d)
w.position.set(2,.48,R*.86)
w.rotation.x=R*.3
p.add(w)}}p.children.forEach(function(e){e.castShadow=true})
n.bodyGroup.children[0].add(p)}s.traverse(function(e){if(e.isMesh){e.castShadow=true}})
return s}function hillAero(e,t){var a=t==="unl"?3:t==="full"?2:t==="wing"?1:0
if(!a)return
var r=e.userData,o=r.meta,s=sc_bin(),n=sc_mats(),i=a>2?1.9:a>1?1.66:1.4,l=o.deckY+(a>2?.52:a>1?.38:.26),c=o.xR+.16,f=a>2?.5:.32,u
s.add("carbonS",sc_foil(f,.11,i),sc_M(c,l,0,0,0,-.2))
if(a>2)s.add("carbonS",sc_foil(.24,.1,i),sc_M(c-.3,l+.13,0,0,0,-.5))
for(u=-1;u<=1;u+=2){s.add("satin",sc_prof([[f*.6,-.09],[f*.6,.05],[-f*.6-(a>2?.2:0),a>2?.23:.1],[-f*.6-(a>2?.2:0),-.09]],.014,.003),sc_M(c,l,u*i/2))
s.add("black",sc_prof([[.12,0],[.05,l-o.deckY+.02],[-.05,l-o.deckY+.02],[-.06,0]],.016,.003),sc_M(c+.02,o.deckY-.03,u*.42))
if(a>1){s.add("carbonS",sc_foil(.3,.05,.2),sc_M(o.xF-.42,.5,u*(o.half-.03),u*.25,0,.22))
s.add("carbonS",sc_rbox(o.xf-o.xr-2*o.rr-.1,.05,.05,.01),sc_M((o.xf+o.xr)/2,o.sill-.01,u*(o.half-.06)))}}if(a>1)s.add("carbonS",sc_rbox(.5,.022,o.half*2*.86,.008),sc_M(o.xF-.22,o.chin-.015,0))
slBuild(s,r.bodyGroup.children[0],function(e){return n[e]})}function hillDirect(e,t,a,r){var o=a.T,s=(e.s||0)/o.ds,n=hillHd(o,s),i=Math.max(0,+e.v||0),l=e.cam||"auto",c=HILL.shot
var f=Math.cos(n),u=-Math.sin(n),d=r.position,p=50
var h=-1,m=1e9
for(var v=0;v<a.stations.length;v++){var T=a.stations[v],x=(T.i-s)*o.ds
if(x>-40&&x<130&&Math.abs(x-25)<m){m=Math.abs(x-25)
h=v}}if(e.tv&&!e.pre)c=e.done?"heli":c==="heli"&&HILL.shotT<2.5?c:h>=0?"side":"heli"
else if(l==="chase"||l==="heli"||l==="onboard")c=l
else{if(e.pre||e.done)c=e.done?"heli":"chase"
else if(c==="side"&&(h!==HILL.st||HILL.shotT>6))c="chase"
else if(c==="chase"&&HILL.shotT>8)c=h>=0?"side":"heli"
else if(c==="heli"&&HILL.shotT>7)c="chase"
else if(c==="side"&&h<0)c="chase"
else if(!c)c="chase"
if(e.off&&c!=="side")c="heli"}if(c==="side"&&h!==HILL.st){HILL.st=h
HILL.shot=null}sceneCut(HILL,c)
HILL.shotT+=t
if(c==="chase"){var E=Math.atan(o.grade[Math.min(o.N-1,Math.floor(s))]||0)
_hA.set(d.x-f*7.2,d.y+2.4-7.2*Math.tan(E)*.6,d.z-u*7.2)
_hB.set(d.x+f*6,d.y+.9+6*Math.tan(E),d.z+u*6)
if(HILL.snap){HILL.chP.copy(_hA)
HILL.chT.copy(_hB)}else{HILL.chP.lerp(_hA,1-Math.exp(-t*6))
HILL.chT.lerp(_hB,1-Math.exp(-t*11))}HILL.camPos.copy(HILL.chP)
HILL.camTgt.copy(HILL.chT)
p=56+Math.min(10,i*.12)}else if(c==="heli"){HILL.heliA+=t*.12
var b=62,_=n+2.4+.5*Math.sin(HILL.heliA)
_hA.set(d.x+Math.cos(_)*b,d.y+48,d.z-Math.sin(_)*b)
_hB.set(d.x+f*8,d.y,d.z+u*8)
if(HILL.snap){HILL.chP.copy(_hA)
HILL.chT.copy(_hB)}else{HILL.chP.lerp(_hA,1-Math.exp(-t*1.6))
HILL.chT.lerp(_hB,1-Math.exp(-t*5))}HILL.camPos.copy(HILL.chP)
HILL.camTgt.copy(HILL.chT)
p=e.tv?24:40}else if(c==="onboard"){HILL.camPos.set(d.x-f*.15,d.y+1.18,d.z-u*.15)
HILL.camTgt.set(d.x+f*20,d.y+.9+20*(o.grade[Math.min(o.N-1,Math.floor(s))]||0),d.z+u*20)
p=68}else{var g=a.stations[HILL.st]
hillPt(a,g.i,g.d,0,HILL.camPos)
HILL.camPos.y=g.y
_hC.set(d.x,d.y+.7,d.z)
if(HILL.snap)HILL.camTgt.copy(_hC)
else HILL.camTgt.lerp(_hC,1-Math.exp(-t*10))
var R=HILL.camPos.distanceTo(_hC)
p=clamp(2*Math.atan(6/Math.max(1,R))*180/PI,10,55)}if(HILL.snap){HILL.fov=p
HILL.snap=false}else HILL.fov+=(p-HILL.fov)*(1-Math.exp(-t*6))
bandLens(camAim(HILL,.2,Math.max(e.off?.5:0,c==="chase"||c==="onboard"?.16*Math.min(1,i/70):0)))}function hillComposer(){if(HILL.composer===false)return null
var e=renderer.getDrawingBufferSize(new THREE.Vector2),t=HILL.composer,a=e.x+"x"+e.y
if(!t){try{t=fxComposer(new THREE.RenderPass(HILL.W.scene,HILL.cam))
fxFinish(t,null)
HILL.composer=t
HILL.cSize=a}catch(e){HILL.composer=false
return null}}if(HILL.cSize!==a){t.setSize(e.x,e.y)
HILL.cSize=a}t.passes[0].scene=HILL.W.scene
return t}function hillRender(){var e=HILL.W,t=HILL.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.RenderPass&&THREE.ShaderPass?hillComposer():null
if(a)e.fog.color.copy(e.horLin)
else e.fog.color.copy(e.horLin).convertLinearToSRGB()
e.sky.position.copy(t.position)
e.sky.material.uniforms.uDrop.value=.738-t.position.y/1e3
if(e.fx)e.fx.mat.uniforms.uFog.value.copy(e.horLin)
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=.95
if(e.lod)hillLodUpdate(e,t)
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(a)a.render()
else renderer.render(e.scene,t)
HILL.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,shot:HILL.shot,trees:e.trees||0,rocks:e.rocks||0,grid:e.G}
o.autoReset=s
renderer.toneMappingExposure=r}function hillUpdate(e,t){var a=e.course
if(!a)return
if(!HILL.W||HILL.W.T!==a||HILL.W.tier!==GFX){if(HILL.car&&HILL.car.parent)HILL.car.parent.remove(HILL.car)
HILL.W=buildHillWorld(a)
HILL.carKey=""
HILL.snap=true
HILL.shot=null}var r=HILL.W,o=(e.ch||"coupe")+"|"+(e.color||0)+"|"+(e.aero||"none")+(GFX==="lite"?"|l":"|"+SCB.n)
if(HILL.carKey!==o){if(HILL.car&&HILL.car.parent)HILL.car.parent.remove(HILL.car)
if(!HILL.cars[o])HILL.cars[o]=hillCarMesh(e.ch||"coupe",e.color||10693158,e.aero)
HILL.car=HILL.cars[o]
r.scene.add(HILL.car)
HILL.carKey=o}var s=HILL.car,n=clamp((e.s||0)/a.ds,0,a.N-1.001),i=hillHd(a,n),l=Math.max(0,+e.v||0),c=Math.floor(n)
hillPt(r,n,+e.d||0,0,s.position)
s.rotation.set(0,i,Math.atan(a.grade[c]||0),"YXZ")
if(e.dnf==="edge"){s.position.y-=Math.min(30,(HILL.fall=(HILL.fall||0)+t*9)*HILL.fall*.5)
s.rotation.x+=HILL.fall*.6}else HILL.fall=0
var f=a.k[c]||0,u=s.userData,d=Math.atan(2.6*f)*1.15*(e.off?.3:1)
HILL.steer+=(d-HILL.steer)*Math.min(1,t*10)
for(var p=0;p<u.carriers.length;p++){var h=u.carriers[p]
if(!h.userData.rear)h.rotation.y=HILL.steer}stripCarAnim(s,{v:l,acc:(+e.thr||0)*3-(+e.brk||0)*8,brake:(+e.brk||0)>.05,night:false,lift:0},t,true)
var m=e.su||null,v=m?m.rk:1,T=clamp(-f*l*l/9.81*.035*v,-.08*v,.08*v)
HILL.roll+=(T-HILL.roll)*Math.min(1,t*6)
u.bodyGroup.rotation.x+=HILL.roll
stripSetupLean(s,m,f*l*l/9.81,(+e.thr||0)*.3-(+e.brk||0)*.8,HILL.sx||(HILL.sx={dv:0,lf:0,lr:0}),t)
if(r.fx){var x=e.off?.9:e.ev==="moment"?.6:(+e.lat||0)>.97&&l>15?.15:0
if(x>0&&Math.random()<x*t*40*(GFX==="lite"?.5:1)){hillPt(r,n-1.4,(+e.d||0)+(Math.random()-.5)*1.8,.3,_hA)
r.fx.emit(_hA.x,_hA.y,_hA.z,(Math.random()-.5)*1.2,.6,(Math.random()-.5)*1.2,2.2,.8,4.2,.72,.66,.56,.32,{drag:.5,buoy:.1})}r.fx.step(t,_hW)}hillDirect(e,t,r,s)
r.t+=t
if(l>2&&((e.s||0)<90||e.done||n>a.N-60))r.cheer=1
crowdTick(r,t,HILL_CROWD)
var E=clamp((HILL.camPos.y+r.z0-2862)/1440,0,1.1)
r.sky.material.uniforms.uAlt.value=E
r.horLin.setRGB(lerp(.6,.52,E),lerp(.68,.63,E),lerp(.76,.78,E))
r.fog.near=lerp(700,1500,E)
r.fog.far=lerp(13e3,2e4,E)
if(r.tier==="ultra"){r.fog.near*=1.6
r.fog.far*=1.3}var b=_hA.copy(s.position)
r.sun.position.copy(b).addScaledVector(r.sunDir,200)
r.sun.target.position.copy(b)
r.sun.target.updateMatrixWorld()}var HILL_LOD={full:{cell:850,rcell:300,rock:1e3,road:0},lite:{chunks:20,tile:37,cell:1500,road:1600,tree:1100,rock:900},ultra:{chunks:40,tile:35,cell:850,rcell:300,rock:1e3,road:0}}
var _hlA=new THREE.Vector3
function hillLodCfg(){return HILL_LOD[GFX]}function hillIdxSphere(e,t){var a=1e9,r=1e9,o=1e9,s=-1e9,n=-1e9,i=-1e9,l,c
for(l=0;l<t.length;l++){c=t[l]*3
var f=e[c],u=e[c+1],d=e[c+2]
if(f<a)a=f
if(f>s)s=f
if(u<r)r=u
if(u>n)n=u
if(d<o)o=d
if(d>i)i=d}var p=new THREE.Vector3((a+s)/2,(r+n)/2,(o+i)/2),h=0
for(l=0;l<t.length;l++){c=t[l]*3
var m=e[c]-p.x,v=e[c+1]-p.y,T=e[c+2]-p.z,x=m*m+v*v+T*T
if(x>h)h=x}return new THREE.Sphere(p,Math.sqrt(h))}function hillPiece(e,t,a,r,o){var s=t.geometry,n=new THREE.BufferGeometry
for(var i in s.attributes)n.setAttribute(i,s.attributes[i])
n.setIndex(new THREE.BufferAttribute(a,1))
n.boundingSphere=hillIdxSphere(s.attributes.position.array,a)
var l=new THREE.Mesh(n,t.material)
l.castShadow=t.castShadow
l.receiveShadow=t.receiveShadow
l.renderOrder=t.renderOrder
e.add(l)
o.lod.pieces.push({m:l,kind:r})
return l}function hillLodInit(e){if(!e.lod)e.lod={pieces:[],cells:[],cfg:hillLodCfg()}
return e.lod}function hillSplit(e,t,a,r){var o=hillLodInit(e),s=a.geometry
if(!s.index)return
var n=s.index.array,i=n.length/3,l=Math.max(64,Math.ceil(i/o.cfg.chunks))*3
for(var c=0;c<n.length;c+=l)hillPiece(t,a,n.slice(c,Math.min(n.length,c+l)),r,e)
t.remove(a)}function hillTiles(e,t,a,r){var o=hillLodInit(e),s=r+1,n=o.cfg.tile,i=s*s>65535?Uint32Array:Uint16Array
for(var l=0;l<r;l+=n)for(var c=0;c<r;c+=n){var f=Math.min(n,r-l),u=Math.min(n,r-c),d=new i(u*f*6),p=0
for(var h=l;h<l+f;h++)for(var m=c;m<c+u;m++){var v=h*s+m,T=v+1,x=v+s,E=x+1
d[p++]=v
d[p++]=T
d[p++]=x
d[p++]=T
d[p++]=E
d[p++]=x}hillPiece(t,a,d,"terr",e)}t.remove(a)
e.terr=null}function hillRockCells(e,t,a,r){var o=hillLodInit(e),s=o.cfg.rcell||o.cfg.cell,n={},i=new THREE.Matrix4,l=new THREE.Color
a.forEach(function(e,t){var a=Math.floor(e[0]/s)+"|"+Math.floor(e[2]/s);(n[a]||(n[a]=[])).push(t)})
for(var c in n){var f=n[c],u=new THREE.Vector3(1e9,1e9,1e9),d=new THREE.Vector3(-1e9,-1e9,-1e9)
f.forEach(function(e){var t=a[e]
u.min(_hlA.set(t[0],t[1],t[2]))
d.max(_hlA)})
u.subScalar(6)
d.addScalar(6)
var p=u.clone().add(d).multiplyScalar(.5),h=new THREE.Sphere(p,p.distanceTo(d)),m=new THREE.InstancedMesh(instGeo(r.geometry,h),r.material,f.length)
f.forEach(function(e,t){r.getMatrixAt(e,i)
m.setMatrixAt(t,i)
r.getColorAt(e,l)
m.setColorAt(t,l)})
m.castShadow=r.castShadow
instCull(m,0,r.geometry)
t.add(m)
o.cells.push({sph:h,lo:m})}t.remove(r)}function hillLodUpdate(e,t){var a=e.lod
if(!a)return
var r=a.cfg,o=t.position,s
for(s=0;s<a.cells.length;s++){var n=a.cells[s]
n.lo.visible=n.sph.center.distanceTo(o)-n.sph.radius<r.rock}if(!r.road)return
for(s=0;s<a.pieces.length;s++){var i=a.pieces[s]
if(i.kind==="terr")continue
var l=i.m.geometry.boundingSphere
i.m.visible=l.center.distanceTo(o)-l.radius<r.road}e.wood.forEach(function(e){var t=e.geometry.boundingSphere
e.visible=t.center.distanceTo(o)-t.radius<r.tree})}var OVAL_WIND=new THREE.Vector3(-.8,0,.6),_oA=new THREE.Vector3,_oB=new THREE.Vector3,_oC=new THREE.Vector3,_oD=new THREE.Vector3,_oPt={x:0,z:0,psi:0,nx:0,nz:0,y:0,bank:0}
function ovalSmooth(e,t,a){var r=clamp((a-e)/(t-e),0,1)
return r*r*(3-2*r)}function ovalPt(e,t,a){var r=OVAL.G,o=r.R,s=r.ls,n=r.L,i=(e%n+n)%n,l=a||_oPt,c,f,u,d=Math.PI*o,p
if(i<s){l.x=-s/2+i
l.z=o
l.psi=0
l.nx=0
l.nz=-1
p=-Math.min(i,s-i)}else if(i<s+d){u=(i-s)/o
c=Math.cos(u)
f=Math.sin(u)
l.x=s/2+o*f
l.z=o*c
l.psi=u
l.nx=-f
l.nz=-c
p=Math.min(i-s,s+d-i)}else if(i<2*s+d){var h=i-s-d
l.x=s/2-h
l.z=-o
l.psi=PI
l.nx=0
l.nz=1
p=-Math.min(h,s-h)}else{var m=i-2*s-d
u=m/o
c=Math.cos(u)
f=Math.sin(u)
l.x=-s/2-o*f
l.z=-o*c
l.psi=PI+u
l.nx=f
l.nz=c
p=Math.min(m,n-i)}l.bank=r.bank*ovalSmooth(-16,16,p)+.02*(1-ovalSmooth(-16,16,p))
l.x+=l.nx*t
l.z+=l.nz*t
l.y=(r.w/2-t)*Math.tan(l.bank)
return l}var OVAL_GLSL=["uniform float uR; uniform float uLs; uniform float uW; uniform float uDry; uniform float uAsph;","vec3 stripSurf(vec3 w, out float rough){","  vec2 p=w.xz; float dc=length(p-cameraPosition.xz); float fine=1.0-smoothstep(18.0,110.0,dc), mid=1.0-smoothstep(100.0,900.0,dc);","  float rho=uR-length(vec2(max(abs(p.x)-uLs*0.5,0.0),p.y));","  vec3 grass=vec3(0.10,0.15,0.05)*(0.8+0.35*sn(p*0.07))*(0.9+0.2*sn(p*1.7)*fine);","  grass*=bkGrass(p,0.85);","  float mow=smoothstep(0.5,0.8,sn(p*0.045+2.0)); grass=mix(grass,vec3(0.13,0.19,0.065),mow*0.5);","  vec3 clay=vec3(0.30,0.20,0.125)*(0.78+0.4*sn(p*0.35))+vec3(0.035,0.025,0.015)*(sn(p*5.0)-0.5)*fine;","  float groove=exp(-pow((rho+1.5)/2.6,2.0)), cush=exp(-pow((rho+uW*0.4)/1.8,2.0));","  clay=mix(clay,clay*0.62,groove*(1.0-uDry*0.5)); clay=mix(clay,vec3(0.38,0.27,0.18),cush*(0.5+uDry*0.4));","  float rut=sn(vec2(p.x*0.6+p.y*0.6,rho*3.0)); clay*=1.0-0.18*smoothstep(0.55,0.8,rut)*groove*fine;","  float onT=1.0-smoothstep(uW*0.5,uW*0.5+0.5,abs(rho));","  clay*=bkDirt(p,0.8);","#if STRIP_TIER>=1","  float gh, dh; vec3 gm=sfGrassFx(p,gh); vec3 dm=sfDirtFx(p,clamp(0.2+0.85*cush+0.4*(1.0-groove),0.0,1.0),dh);","  float ln=0.5+0.5*sin(rho*13.0+2.5*sn(p*0.4)), sm=1.0-smoothstep(0.0,0.4,abs(abs(p.x)-uLs*0.5)), mb=smoothstep(0.62,0.82,sn(p*3.1+8.0))*aaf(0.3)*(1.0-groove);","  dm*=(1.0+0.09*(ln-0.5)*groove*aaf(0.2))*(1.0-0.12*sm*(1.0-0.5*groove))*(1.0+0.16*mb); dh+=0.011*ln*groove*aaf(0.2)-0.01*sm+0.012*mb;","  grass*=gm; clay*=dm; gH=mix(gh,dh,onT); gHK=1.0; gBn=gBk*onT;","#endif","  if(uAsph>0.5){ vec3 asp=vec3(0.092,0.095,0.102)*(0.8+0.36*sn(p*0.31))+vec3(0.02)*(sn(p*6.0)-0.5)*fine;","    asp=mix(asp,asp*0.7,groove*0.75); asp=mix(asp,vec3(0.15,0.15,0.16),smoothstep(0.62,0.8,sn(p*0.9+4.0))*0.35*(1.0-groove));","    asp*=bkAsph(p,0.8);","#if STRIP_TIER>=1","    gBn=gBk*onT;","#endif","    float eIn=1.0-smoothstep(0.12,0.3,abs(rho-(uW*0.5-0.9))), eOut=1.0-smoothstep(0.12,0.3,abs(rho+(uW*0.5-0.9)));","    asp=mix(asp,vec3(0.72,0.72,0.69),0.85*max(eIn,eOut));","    clay=asp; }","  vec3 apron=vec3(0.36,0.33,0.28)*(0.85+0.3*sn(p*0.6)); float inner=smoothstep(uW*0.5,uW*0.5+0.4,rho)*(1.0-smoothstep(uW*0.5+0.8,uW*0.5+1.2,rho));","  vec3 c=mix(grass,clay,onT); c=mix(c,apron*0.6,inner*0.0);","  float lot=smoothstep(uW*0.5+13.0,uW*0.5+14.0,-rho)*(1.0-smoothstep(uW*0.5+60.0,uW*0.5+61.0,-rho));","  lot=max(lot*0.65,0.8*smoothstep(uW*0.5+2.0,uW*0.5+3.0,rho)*smoothstep(-9.0,-13.0,p.y+1.5*sn(p*0.5))*(1.0-smoothstep(uLs*0.5+4.0,uLs*0.5+8.0,abs(p.x))));","  c=mix(c,vec3(0.30,0.27,0.21)*(0.8+0.35*sn(p*0.9)),lot);","#if STRIP_TIER>=1","  float gvH; vec3 gvm=sfGravelFx(p,gvH); c*=mix(vec3(1.0),gvm,lot); gH=mix(gH,gvH,lot);","#endif","  vec2 q=(p+vec2(800.0,800.0))/805.0; vec2 cell=floor(q); float h=sh(cell+11.0);","  vec3 fc= h<0.25?vec3(0.40,0.30,0.11): h<0.45?vec3(0.50,0.42,0.03): h<0.62?vec3(0.11,0.17,0.05): h<0.8?vec3(0.30,0.23,0.12):vec3(0.18,0.13,0.08);","  fc*=0.9+0.22*(sn(p*0.006+cell*7.0)-0.5)*mid;","  float fair=1.0-smoothstep(150.0,190.0,-rho); c=mix(fc,c,fair);","#if STRIP_TIER>=1","  gH*=fair;","#endif","  rough=mix(0.97,mix(0.82,0.9,uAsph),onT); return c; }"].join("\n")
function ovalAtlas(){var e=newCanvas(1024,128),t=e.getContext("2d"),a="'Chakra Petch','Arial Narrow',Arial,sans-serif",r,o=["PRAIRIE ENGINE WORKS","COULEE FUELS","NORTHWIND TYRE","CANOLA CO-OP","BIG SKY SALVAGE","ELEVATOR FEEDS"],s=[["#d97757","#141413"],["#141413","#d97757"],["#f2c22c","#131416"],["#1d4787","#f4efe2"],["#b7261d","#f4efe2"],["#2c6b3a","#f4efe2"]]
for(r=0;r<6;r++){var n=r*170
t.fillStyle=s[r][0]
t.fillRect(n,0,168,128)
t.fillStyle=s[r][1]
t.font="700 26px "+a
t.textAlign="center"
t.textBaseline="middle"
var i=o[r].split(" "),l=Math.ceil(i.length/2)
t.fillText(i.slice(0,l).join(" "),n+84,46,156)
t.fillText(i.slice(l).join(" "),n+84,82,156)}var c=new THREE.CanvasTexture(e)
c.encoding=THREE.sRGBEncoding
c.anisotropy=MAXANISO
return c}function ovalFlagTex(e){var t=newCanvas(128,80),a=t.getContext("2d")
if(e==="checker"){for(var r=0;r<5;r++)for(var o=0;o<8;o++){a.fillStyle=(o+r)%2?"#f4f4f0":"#141413"
a.fillRect(o*16,r*16,16,16)}}else{a.fillStyle=e==="green"?"#2fb24c":e==="yellow"?"#f2c22c":e==="red"?"#d63a2c":"#f4f4f0"
a.fillRect(0,0,128,80)}var s=new THREE.CanvasTexture(t)
s.encoding=THREE.sRGBEncoding
return s}function ovalBoardTex(){var e=newCanvas(256,512),t=new THREE.CanvasTexture(e)
t.encoding=THREE.sRGBEncoding
t.anisotropy=MAXANISO
t.userData={cv:e}
return t}function ovalBoardDraw(e,t,a){var r=e.userData.cv,o=r.getContext("2d"),s="'Chakra Petch','Arial Narrow',Arial,sans-serif"
o.fillStyle="#1c1b19"
o.fillRect(0,0,256,512)
o.fillStyle="#d97757"
o.fillRect(0,0,256,46)
o.fillStyle="#141413"
o.font="700 26px "+s
o.textAlign="center"
o.textBaseline="middle"
o.fillText(a||OVAL.venue||"SPEEDWAY",128,24,240)
o.textAlign="left"
o.font="700 25px "+s
for(var n=0;n<Math.min(12,t.length);n++){var i=t[n],l=60+n*37
o.fillStyle=i.me?"#d97757":n%2?"#161a1e":"#1b2025"
if(i.me)o.fillRect(4,l-17,248,34)
else o.fillRect(4,l-17,248,34)
o.fillStyle=i.me?"#141413":"#f2c22c"
o.fillText(String(n+1),12,l+1)
o.fillStyle=i.me?"#141413":"#f0ece2"
o.fillText(String(i.num).padStart(2," "),52,l+1)
o.font="600 19px "+s
o.fillText(String(i.n||"").slice(0,12),96,l+1)
o.font="700 25px "+s}e.needsUpdate=true}function buildOvalScene(e){var t=new THREE.Scene,a=GFX==="lite",r={},o
OVAL.scene=t
OVAL.tier=GFX
OVAL.mats=r
OVAL.G=e
OVAL.poles=[]
OVAL.spots=[]
OVAL.cars={}
OVAL.list=[]
var s=e.R,n=e.ls,i=e.w,l=e.L,c=i/2,f=function(e){var t=Math.sin(e*127.1+3.7)*43758.5453
return t-Math.floor(t)}
var u=new THREE.HemisphereLight(13622512,6969916,.3)
t.add(u)
OVAL.hemi=u
var d=new THREE.DirectionalLight(16770756,1.45)
d.shadow.mapSize.set(2048,2048)
var p=d.shadow.camera
p.left=-34
p.right=34
p.top=34
p.bottom=-34
p.near=1
p.far=300
d.shadow.bias=-6e-4
d.shadow.normalBias=.03
t.add(d)
t.add(d.target)
OVAL.sun=d
var h=new THREE.DirectionalLight(16773852,0)
h.position.set(0,60,40)
t.add(h)
t.add(h.target)
OVAL.flood=h
var m=new THREE.Mesh(new THREE.SphereGeometry(2600,40,20),stripSkyMat())
m.frustumCulled=false
stripSkyLate(m)
t.add(m)
OVAL.sky=m
t.fog=new THREE.Fog(16777215,150,2700)
OVAL.fog=t.fog
var v={uR:{value:s},uLs:{value:n},uW:{value:i},uDry:{value:0},uAsph:{value:e.surf==="asphalt"?1:0}}
var T=stripSurfMat(OVAL_GLSL,null,v)
T.customProgramCacheKey=function(){return"oval_ground"}
T.userData.U=v
r.ground=T
var x=new THREE.Mesh(new THREE.PlaneGeometry(6e3,6e3,24,24),T)
x.rotation.x=-PI/2
x.position.y=-.03
x.receiveShadow=true
t.add(x);(function(){var e=Math.round(l/2.5),a=13,r=7,s=[],n=[],f=[],u,d
for(u=0;u<a;u++)f.push(c-i*u/(a-1))
for(d=1;d<=r;d++)f.push(-c-d*2)
var p=f.length
for(o=0;o<=e;o++){var h=o/e*l
ovalPt(h,-c,_oPt)
var m=_oPt.y
for(u=0;u<p;u++){var v=f[u]
ovalPt(h,v,_oPt)
var x=_oPt.y
if(v<-c)x=m*(1-ovalSmooth(0,1,(-c-v)/(2*r)))
s.push(_oPt.x,x+.02,_oPt.z)}}for(o=0;o<e;o++)for(u=0;u<p-1;u++){var E=o*p+u,b=E+1,_=E+p,g=_+1
n.push(E,b,_,b,g,_)}var R=new THREE.BufferGeometry
R.setAttribute("position",new THREE.Float32BufferAttribute(s,3))
R.setIndex(n)
R.computeVertexNormals()
var w=new THREE.Mesh(R,T)
w.receiveShadow=true
t.add(w)
OVAL.ribbon=w})()
r.solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86})
r.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.65})
r.lamp=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:7829367})
r.beam=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,side:THREE.DoubleSide})
r.sign=new THREE.MeshStandardMaterial({map:ovalAtlas(),roughness:.7})
var E=OVAL.kit=new VenueSet(t),b=new StripBatch,_=9278102,g=12172996,R=10132116,w=function(e){return[e*170/1024,0,(e*170+168)/1024,1]}
for(var S=0,M=0;S<l;S+=3,M++){ovalPt(S+1.5,-c-.55,_oPt)
var y=_oPt.y,A=_oPt.psi,P=_oPt.nx,L=_oPt.nz
E.wall(_oPt.x,y+.65,_oPt.z,3.05,1.3,.42,A,M%7===3?14210246:R)
if(M%2===0){b.add("sign","plane",[_oPt.x+P*.24,y+.7,_oPt.z+L*.24],[2.7,1,1],16777215,[0,Math.atan2(P,L),0],w(M/2%6|0))
b.add("metal","cyl6",[_oPt.x,y+3.2,_oPt.z],[.1,3.8,.1],_)}}(function(){var e=[],t=Math.round(l/3)
for(o=0;o<=t;o++){ovalPt(o/t*l,-c-.55,_oPt)
e.push([_oPt.x,_oPt.y+1.3,_oPt.z])}E.fence(e,3.8)})()
for(var H=0,B=0;H<l;H+=a?3.6:2.4,B++){ovalPt(H,c+.55,_oPt)
var I=_oPt.bank>.12
b.add("solid","cyl",[_oPt.x,_oPt.y+.22,_oPt.z],[.85,.42,.85],I&&B%2?15262938:1710620)
if(!a)b.add("solid","cyl",[_oPt.x+_oPt.nx*.12,_oPt.y+.62,_oPt.z+_oPt.nz*.12],[.8,.4,.8],I&&B%2===0?15262938:1710620)}b.add("solid","box",[0,.045,s],[.9,.03,i],16053488)
var O=s+c+7,G=1.4,k=s+c+2.6
b.add("solid","box",[0,G/2,O+4],[133,G,12],10327946)
b.add("sign","plane",[0,.75,O-2.03],[30,1,1],16777215,[0,PI,0],w(0))
var C=vkStand(E,{x:64.75,z:O,y:G,ry:PI,n:7,rng:f,empty:a?.6:ULT()?.1:.32})
E.B.add("solid","box",[0,G+14.1,O+8.6],[22,3.2,4.2],15196886)
E.B.add("solid","box",[0,G+14.4,O+6.48],[20,1.4,.08],1780275)
E.put("pressbox",0,G+12.6,O+8.6,PI,{cast:true})
b.add("sign","plane",[0,G+17.1,O+5.9],[16,1.5,1],16777215,[0,PI,0],w(0))
b.add("metal","box",[0,G+17.1,O+5.96],[16.2,1.7,.08],3817028)
E.B.add("solid","box",[-4.5,1.8,k],[5,3.6,2.6],14275264)
b.add("metal","box",[-4.5,3.7,k],[5.4,.16,3],4869973)
if(!a)for(o=0;o<4;o++){var F=-4.5+(o%2?2.5:-2.5),D=k+(o>1?1.3:-1.3),V=o<2
b.add("metal","box",[F,2.4,D],[.09,4.8,.09],g)
b.add("metal","box",[-4.5,V?4.8:4.25,k+(o%2?1.3:-1.3)],[5,.05,.05],14266938)
b.add("metal","box",[F,1.85,k],[.05,.05,4.2],_,[o>1?.93:-.93,0,0])
b.add("metal","box",[-4.5,1.85,k+(o%2?1.3:-1.3)],[6.1,.05,.05],_,[0,0,o>1?.61:-.61])}var z=[[-70,s+c+32],[0,s+c+60],[70,s+c+32],[n/2+s+c+28,0],[n/2+s*.7+c+24,s*.75+24],[n/2+s*.7+c+24,-s*.75-24],[70,-s-c-32],[0,-s-c-30],[-70,-s-c-32],[-n/2-s-c-28,0]]
z.forEach(function(e){var t=e[0],a=e[1],r=26,o=Math.hypot(t,a)||1,s=-t/o,n=-a/o,i=Math.atan2(s,n),l=.24
vkLight(E,"lighttower",t,a,i,r)
var c=-Math.atan(l*n),f=Math.atan(l*s*Math.cos(c)),u=Math.sqrt(1+l*l)
b.add("beam","beam",[t+l*s*r*.5,r*.5+.4,a+l*n*r*.5],[8,r*u,8],16771264,[c,0,f])
OVAL.poles.push(new THREE.Vector3(t,r+.9,a))})
var U=[15328988,1776928,10365474,2246799,13685718,2911034,16742938,7040884]
for(o=0;o<14;o++){var N=-n/2+8+o*((n-16)/13),X=-s+c+14.5+f(o)*1.5,W=U[o%U.length],K=o%4===3
E.place(K?"trailer":"rig",N,0,X,PI/2,{c1:W,c2:U[(o+3)%U.length]})
if(o%2===0)E.place("canopy",N+4.6,0,X+12.5,0,{c1:o%4?15855074:2780597})
else E.put(o%4===1?"cart":"tyres",N+4.4,0,X+11,f(o)*3,{c1:15131610,cast:true})}for(o=0;o<9;o++){var Y=-n/2+16+o*13,q=s-c-20-f(o+5)*3,j=o===4,Z=o%3===1&&!j
E.place(j?"ambulance":Z?"canopy":"truck",Y,0,q,j||Z?0:(f(o)-.5)*.4,{c1:U[(o+2)%U.length],c2:15131870})}for(o=0;o<4;o++)E.place("concession",-48+o*32,0,O+22,PI,{c1:U[(o*3+2)%U.length],c2:15855074})
for(o=0;o<10;o++)E.put("flag",-63+o*14,G+11.3,O+1.2,0,{c1:U[(o*3+2)%U.length]})
E.place("elevator",260,0,-340,.3,{c1:9318179,s:[1.3,1.3,1.3]})
E.place("elevator",300,0,-352,.3,{c1:14275782,s:[1.1,1.1,1.1]})
E.place("barn",-300,0,260,.4,{c1:10104354})
b.add("metal","cyl",[-420,22,-300],[3,44,3],10133670)
b.add("metal","cyl",[-420,48,-300],[16,12,16],15328988)
E.close(r)
b.build("solid",r.solid,!a,t)
b.build("metal",r.metal,!a,t)
b.build("sign",r.sign,false,t)
OVAL.beamMesh=b.build("beam",r.beam,false,t)
if(OVAL.beamMesh){OVAL.beamMesh.receiveShadow=false
OVAL.beamMesh.visible=false
OVAL.beamMesh.renderOrder=4}sceneTrees(t,treeRing(0,0,345,276,.26,70,f),f)
OVAL.crowd=venueCrowd(t,C,f,false);(function(){var e=ovalBoardTex()
ovalBoardDraw(e,[],"")
var a=new THREE.MeshBasicMaterial({map:e,toneMapped:false})
OVAL.board={tex:e,mat:a,key:""}
var r=new THREE.Mesh(new THREE.PlaneGeometry(10,20),a)
r.position.set(-n*.18,12,-8)
r.rotation.y=0
t.add(r)
var o=new THREE.Mesh(new THREE.BoxGeometry(.5,12,.5),new THREE.MeshStandardMaterial({color:4869973}))
o.position.set(-n*.18,6,-8.4)
t.add(o)
OVAL.boardMesh=r})();(function(){var e=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,3,6),new THREE.MeshStandardMaterial({color:13619926}))
e.position.set(-4.5,5.2,s+c+2.6)
t.add(e)
var a=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.2),new THREE.MeshBasicMaterial({map:ovalFlagTex("green"),side:THREE.DoubleSide,toneMapped:false}))
a.position.set(-4.5+.95,5.6,s+c+2.6)
a.rotation.y=PI/2
a.rotation.set(0,0,0)
t.add(a)
OVAL.flagMesh=a
OVAL.flagKey="green"
OVAL.flagTex={}})()
OVAL.fx=new StripFx(a?260:620,"smoke",stripPuffTex(),a?null:{flip:1})
t.add(OVAL.fx.mesh)
OVAL.cam=OVAL.cam||new THREE.PerspectiveCamera(50,1,.3,4200)
OVAL.built=true
OVAL.night=null
OVAL.snap=true
ovalSetNight(false)}function ovalSetNight(e){e=!!e
var t=OVAL.tier!==GFX
if(OVAL.night===e&&!t)return
OVAL.night=e
OVAL.tier=GFX
var a=OVAL.scene,r=GFX==="lite",o=OVAL.mats
OVAL.sky.material.uniforms.uNight.value=e?1:0
var s=e?STRIP_HOR_N:STRIP_HOR
OVAL.horLin=new THREE.Color(s[0],s[1],s[2])
OVAL.sunDir=e?STRIP_MOON:STRIP_SUN_DAY
OVAL.sun.color.set(e?10466006:16770758)
OVAL.sun.intensity=e?.14:1.95
OVAL.sun.castShadow=!r
OVAL.hemi.intensity=e?.16:.2
OVAL.hemi.color.set(e?3819364:13622512)
OVAL.hemi.groundColor.set(e?1446670:6969916)
OVAL.flood.intensity=e?r?.7:.4:0
o.lamp.color.set(e?16777215:6184542)
if(OVAL.beamMesh){OVAL.beamMesh.visible=e
o.beam.opacity=e?.012:0
ultraBeam(OVAL.beamMesh,o.beam)}OVAL.kit.night(e)
a.environment=stripEnv(e)
OVAL.exposure=e?1:.9
if(OVAL.fx){OVAL.fx.mat.uniforms.uAmb.value=e?.5:1
OVAL.fx.mat.uniforms.uFogN.value=a.fog.near
OVAL.fx.mat.uniforms.uFogF.value=a.fog.far}o.ground.userData.U.uDry.value=e?.3:.5
if(t&&OVAL.sun.shadow.map){OVAL.sun.shadow.map.dispose()
OVAL.sun.shadow.map=null}OVAL.spots.forEach(function(e){a.remove(e)
a.remove(e.target)
if(e.shadow&&e.shadow.map)e.shadow.map.dispose()})
OVAL.spots=[]
if(e){for(var n=0;n<(r?2:3);n++){var i=new THREE.SpotLight(16773336,r?2.2:1.1,200,.7,.6,1.4)
i.castShadow=!r&&n===0
if(i.castShadow){i.shadow.mapSize.set(1024,1024)
i.shadow.bias=-.002
i.shadow.normalBias=.05
i.shadow.camera.near=4
i.shadow.camera.far=220}a.add(i)
a.add(i.target)
OVAL.spots.push(i)}ultraSpots(OVAL.spots)}if(!r)ultraShadow(OVAL.sun,2048)}function ovalCarMesh(e,t){var a=sc_roadCar("oval",e,27)
if(a)return ovalDress(a)
a=stripCar("street",e,27)
var r=a.userData,o=r.bodyGroup
o.scale.set(1,.94,1.06)
var s=r.meta
if(!s.wing){var n=[{g:new THREE.BoxGeometry(.5,.05,1.65),m:sc_M(-2.2,1.08,0,0,0,.22)}]
for(var i=-1;i<=1;i+=2)n.push({g:new THREE.BoxGeometry(.5,.28,.025),m:sc_M(-2.2,1,i*.83)})
s.wing=new THREE.Mesh(sc_merge(n),new THREE.MeshStandardMaterial({color:sc(1382171),roughness:.5,metalness:.2}))
s.wing.geometry.__cached=true}o.children[0].add(s.wing.clone())
a.traverse(function(e){if(e.isMesh)e.castShadow=true})
return a}function ovalDress(e){var t=e.userData.meta,a=sc_mats(),r=sc_bin(),o=t.half,s=e.userData.bodyGroup.children[0],n=s.children.length
if(t.dress){t.dress.forEach(function(e){s.add(e.clone())})
return e}r.add("black",sc_rbox(.016,.2,o*1.78,.004),sc_M(t.xR+.1,t.deckY+.12,0,0,0,.5))
for(var i=-1;i<=1;i+=2){r.add("black",sc_prof([[.42,0],[-.02,.2],[-.08,.2],[-.03,0]],.014,.003),sc_M(t.xR+.08,t.deckY+.02,i*o*.89))
for(var l=-.5;l<=.5;l+=.5)r.add("satin",sc_rbox(.18,.012,.012,.003),sc_M(t.xR+.2,t.deckY+.1,i*.5+l*.3,0,0,.6))}r.add("black",sc_rbox(.12,.13,o*1.8,.02),sc_M(t.xF-.2,t.chin+.02,0))
slBuild(r,s,function(e){return a[e]})
t.dress=s.children.slice(n)
t.dress.forEach(function(e){e.geometry.__cached=true})
return e}function ovalGetCar(e){if(GFX!=="lite"&&OVAL.bSh!==SCB.n){OVAL.cars={}
OVAL.bSh=SCB.n}var t=e+(GFX==="lite"?"l":""),a=OVAL.cars[t]
if(!a){a=OVAL.cars[t]=ovalCarMesh(e)
a.userData.lane={d:0,set:false}
a.userData.steer=0
a.userData.roll=0}return a}function ovalLanes(e,t){var a=OVAL.G,r=a.L,o=e.map(function(e,t){return t}).filter(function(t){return!e[t].gone})
o.sort(function(t,a){return e[a].s-e[t].s})
var s=[],n=7.8,i=2.7,l,c,f
o.forEach(function(a){var o=e[a],l=o.me?1.6:o.groove!=null?o.groove:-1,u=l,d=null,p=[0,1,-1,2,-2,3,-3]
for(c=0;c<p.length;c++){var h=clamp(l+p[c]*i,-hw0(),hw0()),m=true
for(f=0;f<s.length;f++){var v=s[f],T=((v.s-o.s)%r+r)%r
if(T>r/2)T-=r
if(Math.abs(T)<n&&Math.abs(v.d-h)<i*.92){m=false
break}}if(m){d=h
break}}if(d==null)d=clamp(l+i*3,-hw0(),hw0())
var x=OVAL.lane[a]
if(x==null||isNaN(x))x=d
x+=(d-x)*Math.min(1,t*1.6)
OVAL.lane[a]=x
o.dRender=x
s.push({s:o.s,d:x})})}function hw0(){return OVAL.G.w/2-1.3}function ovalDirect(e,t,a,r){var o=OVAL.G,s=o.L,n=OVAL.shot,i=e.cam||"auto",l=e.pre?"pre":e.done?"done":"race",c=a.s+o.ls/2,f=50,u=false
var d=_oA,p=_oB
if(e.tv&&l==="race"){if(OVAL.tvG!==o){OVAL.tvG=o
OVAL.posts=[]
for(var h=0;h<8;h++){ovalPt((h+.5)*s/8,o.w/2+13,_oPt)
OVAL.posts.push([_oPt.x,6.5,_oPt.z])}}trackCam(OVAL,OVAL.posts,p.copy(r.position).setY(r.position.y+.8),5,t)
bandLens(camAim(OVAL,.2))
return}if(i==="chase"||i==="tv"||i==="heli"||i==="onboard")n=i
else if(l==="pre")n="start"
else if(l==="done")n="finish"
else{var m=["chase","tv","pack","chase","onboard","tv","heli"],v=[6,7,5,5,4,6,5]
if(!n||m.indexOf(n)<0){n="chase"
OVAL.cyc=0}if(OVAL.shotT>v[OVAL.cyc%m.length]){OVAL.cyc=(OVAL.cyc+1)%m.length
n=m[OVAL.cyc]}else n=m[OVAL.cyc%m.length]
if(e.lastLap&&(e.toFlag||0)<1)n="finish"}sceneCut(OVAL,n)
OVAL.shotT+=t
OVAL.cutT+=t
var T=r.position,x=r.rotation.y,E=Math.cos(x),b=-Math.sin(x)
switch(n){case"start":{var _=Math.min(1,OVAL.shotT/8)
ovalPt(o.ls/2+34-10*_,o.w/2+11,_oPt)
d.set(_oPt.x,3.3+1.4*_,_oPt.z)
ovalPt(o.ls/2-20,0,_oPt)
p.set(_oPt.x,1.1,_oPt.z)
f=52
break}case"chase":{d.set(T.x-E*11,T.y+3,T.z-b*11)
p.set(T.x+E*8,T.y+1.1,T.z+b*8)
f=58
u=true
break}case"onboard":{d.set(T.x+E*.1-0,T.y+1.12,T.z+b*.1)
p.set(T.x+E*22,T.y+.9,T.z+b*22)
f=72
break}case"tv":{ovalPt(c+34,o.w/2+13,_oPt)
d.set(_oPt.x,4.4,_oPt.z)
p.set(T.x+E*4,T.y+.8,T.z+b*4)
var g=d.distanceTo(p)
f=clamp(2*Math.atan(9/Math.max(8,g))*180/PI,14,50)
break}case"pack":{var R=0,w=0,S=0
for(var M=0;M<e.cars.length;M++){var y=e.cars[M]
if(y.gone)continue
var A=((y.s-a.s)%s+s)%s
if(A>s/2)A-=s
if(Math.abs(A)<55){var P=OVAL.list[M]
if(P){R+=P.position.x
w+=P.position.z
S++}}}if(!S){R=T.x
w=T.z
S=1}p.set(R/S,.6,w/S)
d.set(R/S-b*0*0+E*-1,15,w/S)
d.x=R/S-E*8+-b*-22
d.z=w/S-b*8+E*-22
d.y=14
f=44
break}case"heli":{OVAL.tvA+=t*.16
var L=70
d.set(T.x+Math.cos(OVAL.tvA)*L,46,T.z+Math.sin(OVAL.tvA)*L)
p.set(T.x+E*6,T.y,T.z+b*6)
f=40
break}case"finish":{ovalPt(o.ls/2+60,-hw0()-1,_oPt)
d.set(_oPt.x,3,_oPt.z+3)
ovalPt(o.ls/2,1,_oPt)
p.set(_oPt.x+8,1.3,_oPt.z)
f=36
break}}if(u){if(OVAL.snap||!OVAL.relOn){OVAL.rp=OVAL.rp||new THREE.Vector3
OVAL.rt=OVAL.rt||new THREE.Vector3
OVAL.rp.copy(d)
OVAL.rt.copy(p)}else{var H=1-Math.exp(-t*5)
OVAL.rp.lerp(d,H)
OVAL.rt.lerp(p,1-Math.exp(-t*9))}d.copy(OVAL.rp)
p.copy(OVAL.rt)
OVAL.relOn=true}else OVAL.relOn=false
if(OVAL.snap){OVAL.fov=f
OVAL.snap=false
OVAL.camTgt.copy(p)}else OVAL.fov+=(f-OVAL.fov)*(1-Math.exp(-5*t))
OVAL.camPos.copy(d)
if(u)OVAL.camTgt.copy(p)
else OVAL.camTgt.lerp(p,1-Math.exp(-7*t))
OVAL.shake*=Math.exp(-t*3)
bandLens(camAim(OVAL,.2))}function ovalComposer(){if(OVAL.composer===false)return null
var e=renderer.getSize(new THREE.Vector2),t=renderer.getPixelRatio(),a=ultraComposerKeep(OVAL.composer)
if(!a){try{var r=ultraRenderPass(OVAL.scene,OVAL.cam,"oval")
a=ultraComposerMark(fxComposer(r))
var o=fxBloom(.3,.4,.9)
a.addPass(o)
OVAL.bloom=o
fxFinish(a,o)
OVAL.composer=a
OVAL.cSize=""}catch(e){OVAL.composer=false
return null}}var s=e.x+"x"+e.y+"@"+t
if(OVAL.cSize!==s){if(a.setPixelRatio)a.setPixelRatio(t)
a.setSize(e.x,e.y)
OVAL.cSize=s}var n=!!OVAL.night,i=OVAL.bloom
i.strength=n?.6:.22
i.threshold=n?.72:.92
i.radius=n?.5:.4
return a}function ovalRender(){var e=OVAL.scene,t=OVAL.cam
if(!e||!t)return
var a=GFX!=="lite"&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass&&THREE.ShaderPass?ovalComposer():null
if(a)e.fog.color.copy(OVAL.horLin)
else e.fog.color.copy(OVAL.horLin).convertLinearToSRGB()
ovalFieldPlace(t)
OVAL.sky.position.copy(t.position)
if(OVAL.fx)OVAL.fx.mat.uniforms.uFog.value.copy(OVAL.horLin)
var r=renderer.toneMappingExposure
renderer.toneMappingExposure=OVAL.exposure
var o=renderer.info,s=o.autoReset
o.autoReset=false
o.reset()
if(a)a.render()
else renderer.render(e,t)
OVAL.stats={calls:o.render.calls,tris:o.render.triangles,tier:GFX,shot:OVAL.shot,parts:OVAL.fx?OVAL.fx.P.length:0,cars:OVAL.list.length}
o.autoReset=s
renderer.toneMappingExposure=r}function ovalReset(){if(OVAL.fx)OVAL.fx.clear()
OVAL.shot=null
OVAL.prev={}
OVAL.shake=0
OVAL.cheer=0
OVAL.lane={}
OVAL.snap=true
OVAL.relOn=false
OVAL.lapSeen=0}var OVAL_CROWD={decay:.3,lo:.4,hi:.05,f0:7,f1:9,amp:.16,body:.35,head:.83}
function ovalCrowd(e){crowdTick(OVAL,e,OVAL_CROWD)}function ovalSetFlag(e){if(OVAL.flagKey===e||!OVAL.flagMesh)return
OVAL.flagKey=e
var t=OVAL.flagTex[e]||(OVAL.flagTex[e]=ovalFlagTex(e))
OVAL.flagMesh.material.map=t
OVAL.flagMesh.material.needsUpdate=true}function ovalUpdate(e,t){OVAL.venue=e.track&&e.track.v?String(e.track.v).toUpperCase():""
if(OVAL.board&&OVAL.board.v!==OVAL.venue){OVAL.board.v=OVAL.venue
if(!OVAL.board.key)ovalBoardDraw(OVAL.board.tex,[],"")}var a=e.track||{},r={R:+a.R||52,ls:+a.ls||136.6,w:+a.w||18,bank:+a.bank||.384,surf:a.surf==="asphalt"?"asphalt":"clay"}
r.L=2*r.ls+2*Math.PI*r.R
var o=[r.R,r.ls,r.w,r.bank,r.surf,GFX].join("|")
if(!OVAL.built||OVAL.gkey!==o){if(OVAL.scene){ovalFieldDrop()
disposeTree(OVAL.scene)
OVAL.composer=null}OVAL.gkey=o
buildOvalScene(r)}var s=OVAL.scene
OVAL.t+=t
if(OVAL.night!==!!e.night)ovalSetNight(!!e.night)
var n=e.cars||[],i=e.pre?"pre":e.done?"done":"race"
if(i==="pre"&&OVAL.prev.ph&&OVAL.prev.ph!=="pre")ovalReset()
for(var l in OVAL.cars)OVAL.cars[l].visible=false
OVAL.list=n.map(function(e){var t=ovalGetCar(e.color)
t.visible=!e.gone
return t})
ovalLanes(n,t)
var c=n.find(function(e){return e.me})||n[0],f=null,u
for(u=0;u<n.length;u++){var d=n[u],p=OVAL.list[u],h=p.userData
if(d.gone){p.visible=false
continue}var m=d.dRender!=null?d.dRender:0
ovalPt(d.s+r.ls/2,m,_oPt)
var v=clamp(+d.slide||0,0,1),T=_oPt.bank>.12,x=(T?.11:0)+v*.16,E=_oPt.psi+x
p.position.set(_oPt.x,_oPt.y+.02,_oPt.z)
p.rotation.set(-_oPt.bank*(1-0),E,0,"YXZ")
var b=T?.2-v*.5:0
h.steer+=(b-h.steer)*Math.min(1,t*8)
for(var _=0;_<h.carriers.length;_++){var g=h.carriers[_]
if(!g.userData.rear)g.rotation.y=h.steer}stripCarAnim(p,{v:Math.max(0,+d.v||0),acc:(+d.thr||0)*3-(+d.brk||0)*6,brake:(+d.brk||0)>.05,night:!!e.night,lift:0},t,true)
var R=clamp(-(T?1:0)*.012-v*.02,-.05,.05)
h.roll+=(R-h.roll)*Math.min(1,t*5)
h.bodyGroup.rotation.x+=h.roll
p.updateMatrixWorld(true)
var w=Math.max(0,+d.v||0),S=r.surf==="asphalt",M=w>8?(S?.04+2.6*v+1.2*(+d.thr||0)*(+d.spin||0):.6+3.4*v+1*(+d.thr||0)*(+d.spin||0))*(T?1:.7)*t*(w/30)*(GFX==="lite"?18:34):0
if(OVAL.fx&&M>0){var y=Math.cos(E),A=-Math.sin(E)
M*=d.me?1.1:.8
while(M>0){if(M<1&&Math.random()>M)break
M-=1
var P=Math.random()<.5?-1:1,L=-y*2.3+-A*P*.8*-1,H=-A*2.3+y*P*.8*-1
OVAL.fx.emit(p.position.x+L,p.position.y+.3,p.position.z+H,(Math.random()-.5)*1.4-y*w*.05,.5+Math.random()*.7,(Math.random()-.5)*1.4-A*w*.05,1.7+Math.random()*.9,.7,3.6+v*2.4,S?.8:.56,S?.8:.46,S?.82:.35,S?.2+.1*v:.26+.12*v,{drag:.55,buoy:.12})}}if(d.me)f=p}ovalFieldSet()
if(!f)f=OVAL.list[0]
if(OVAL.fx)OVAL.fx.step(t,OVAL_WIND)
if(+e.cheer>0)OVAL.cheer=Math.max(OVAL.cheer,+e.cheer)
if(i==="done"&&OVAL.prev.ph==="race")OVAL.cheer=2.4
ovalCrowd(t)
ovalSetFlag(e.flag||"green")
if(OVAL.flagMesh){OVAL.flagMesh.rotation.z=Math.sin(OVAL.t*(e.flag==="checker"?9:5))*.2
OVAL.flagMesh.rotation.y=Math.sin(OVAL.t*3)*.25}if(OVAL.board&&e.order){var B=e.order.map(function(e){return e.num+(e.me?"*":"")}).join(",")+"|"+(e.boardHead||"")
if(B!==OVAL.board.key&&OVAL.t-(OVAL.board.t||0)>.4){OVAL.board.key=B
OVAL.board.t=OVAL.t
ovalBoardDraw(OVAL.board.tex,e.order,e.boardHead)}}if(f)ovalDirect(e,t,c,f)
var I=_oC.copy(OVAL.camPos).lerp(OVAL.camTgt,.6)
I.y=0
OVAL.sun.position.copy(I).addScaledVector(OVAL.sunDir,120)
OVAL.sun.target.position.copy(I)
OVAL.sun.target.updateMatrixWorld()
if(OVAL.flood.intensity>0){OVAL.flood.position.set(I.x-20,60,I.z+40)
OVAL.flood.target.position.copy(I)
OVAL.flood.target.updateMatrixWorld()}if(OVAL.spots.length){var O=OVAL.poles.slice().sort(function(e,t){return e.distanceToSquared(I)-t.distanceToSquared(I)})
OVAL.spots.forEach(function(e,t){var a=O[t]
if(!a)return
e.position.copy(a)
e.target.position.set(I.x,0,I.z)
e.target.updateMatrixWorld()})}OVAL.prev={ph:i}}var _ofS=new THREE.Sphere,_ofB=new THREE.Box3,_ofT=new THREE.Box3,_ofF=new THREE.Frustum,_ofM=new THREE.Matrix4,OVAL_BRAKE=1.5
function ovalFieldDrop(){var e=OVAL.field
if(!e)return
OVAL.field=null
e.sets.forEach(function(t){e.root.remove(t.im)
t.im.dispose()})
if(e.root.parent)e.root.parent.remove(e.root)
e.own.forEach(function(e){e.dispose()})}function ovalFieldPaint(e,t){var a="paint"+[t.metalness,t.envMapIntensity,t.envMap?t.envMap.uuid:""].join("|"),r=e.mats[a]
if(!r){r=e.mats[a]=sc_paintNew(16777215)
r.color.setRGB(1,1,1)
r.metalness=t.metalness
r.envMapIntensity=t.envMapIntensity
r.envMap=t.envMap
e.own.push(r)}return r}function ovalFieldDoors(e){var t="ovalDoor"+e.map(function(e){return e.geometry.uuid}).join("|"),a=SC.geo[t]
if(!a){a=SC.geo[t]=sc_merge(e.map(function(e){return{g:e.geometry,m:new THREE.Matrix4}}))
a.__cached=true}return a}function ovalFieldBuild(e,t){ovalFieldDrop()
var a=OVAL.field={key:t,root:new THREE.Group,sets:[],mats:{},own:[],cars:e},r={}
function o(e,t,o,s,n,i){var l=[o.uuid,s.uuid,t.castShadow,t.receiveShadow,t.renderOrder,i||""].join("|"),c=r[l]
if(!c){c=r[l]={geo:o,mat:s,src:t,lamp:i,tint:!!n,of:new Map,n:0}
a.sets.push(c)}if(!c.of.has(e))c.of.set(e,[])
c.of.get(e).push({o:t,tint:n})
c.n++}e.forEach(function(e){var t=e.userData,r=t.lampMats,s=t.liv,n=[],i=(new THREE.Matrix4).copy(e.matrixWorld).invert()
_ofB.makeEmpty();(function l(c){if(!c.visible&&c!==e)return
var f=c.material
if(c.isMesh){if(!c.geometry.boundingBox)c.geometry.computeBoundingBox()
_ofB.union(_ofT.copy(c.geometry.boundingBox).applyMatrix4(_ofM.multiplyMatrices(i,c.matrixWorld)))
if(f===s.dm)n.push(c)
else if(f===s.bm)o(e,c,c.geometry,a.mats.banner||(a.mats.banner=f))
else if(f===r.head)o(e,c,c.geometry,a.mats.head||(a.mats.head=f))
else if(f===r.tail)["dim","lit"].forEach(function(t){if(!a.mats[t]){a.mats[t]=f.clone()
a.own.push(a.mats[t])}o(e,c,c.geometry,a.mats[t],null,t)})
else if(f===t.paint)o(e,c,c.geometry,ovalFieldPaint(a,f),f.color)
else o(e,c,c.geometry,f)}c.children.forEach(l)})(e)
t.ball=_ofB.getBoundingSphere(new THREE.Sphere)
t.ball.radius+=.15
if(n.length)o(e,n[0],ovalFieldDoors(n),s.dm)})
a.sets.forEach(function(e){var t=e.im=new THREE.InstancedMesh(e.geo,e.mat,e.n)
t.name="of_"+(e.src.name||"part")
t.frustumCulled=false
t.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
t.castShadow=e.src.castShadow
t.receiveShadow=e.src.receiveShadow
t.renderOrder=e.src.renderOrder
e.back=e.mat.transparent
if(e.tint)t.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(e.n*3),3).setUsage(THREE.DynamicDrawUsage)
e.see=e.near=0
e.cut=[]
t.onBeforeRender=function(a,r){t.count=r.overrideMaterial?e.near:e.see}
a.root.add(t)})
OVAL.scene.add(a.root)}function ovalFieldSet(){var e=[]
OVAL.list.forEach(function(t){if(e.indexOf(t)<0)e.push(t)})
var t=e.map(function(e){return e.uuid}).join("|")
if(!OVAL.field||OVAL.field.key!==t)ovalFieldBuild(e,t)}function ovalFieldLight(e,t){var a=e.shadow
a.ofI=t
if(a.ofUp)return
a.ofUp=a.updateMatrices
a.updateMatrices=function(){this.ofUp.apply(this,arguments)
var e=this.ofI
if(OVAL.field)OVAL.field.sets.forEach(function(t){if(t.im.castShadow)t.im.count=t.cut[e]||0})}}function ovalFieldPlace(e){var t=OVAL.field
if(!t)return
var a=[OVAL.sun].concat(OVAL.spots).filter(function(e){return e.castShadow}),r=OVAL.composer,o=r&&r.passes[0].fadeFar||1e9,s=[],n=[],i=t.root.position,l=null
e.updateMatrixWorld()
_ofF.setFromProjectionMatrix(_ofM.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse))
a.forEach(function(e,t){ovalFieldLight(e,t)
e.updateMatrixWorld()
e.target.updateMatrixWorld()
e.shadow.updateMatrices(e)})
t.cars.forEach(function(t){if(!t.visible)return
l=l||t
_ofS.copy(t.userData.ball).applyMatrix4(t.matrixWorld)
var r={c:t,d:_ofS.center.distanceTo(e.position),l:[]}
a.forEach(function(e,t){if(e.shadow.getFrustum().intersectsSphere(_ofS))r.l.push(t)})
if(_ofF.intersectsSphere(_ofS))s.push(r)
else if(r.l.length)n.push(r)})
s.sort(function(e,t){return e.d-t.d})
n.sort(function(e,t){return t.l.length-e.l.length})
if(l)i.copy(l.position)
t.sets.forEach(function(e){var t=e.im,a=t.instanceMatrix.array,r=0
function l(o){var s=e.of.get(o.c)
if(!s)return
var n=o.c.userData.lampMats.tail.emissiveIntensity
if(e.lamp){if(n>OVAL_BRAKE!==(e.lamp==="lit"))return
e.mat.emissiveIntensity=n}for(var l=0;l<s.length;l++){var c=r*16
a.set(s[l].o.matrixWorld.elements,c)
a[c+12]-=i.x
a[c+13]-=i.y
a[c+14]-=i.z
if(e.tint)s[l].tint.toArray(t.instanceColor.array,r*3)
r++}o.l.forEach(function(t){e.cut[t]=r})}e.near=0
e.cut=[]
if(e.back)for(var c=s.length-1;c>=0;c--)l(s[c])
else s.forEach(function(t){l(t)
if(t.d-t.c.userData.ball.radius<o)e.near=r})
e.see=r
if(t.castShadow)n.forEach(l)
t.count=r
t.instanceMatrix.needsUpdate=true
if(e.tint)t.instanceColor.needsUpdate=true})}({roadRender:roadRender,hillRender:hillRender,ovalRender:ovalRender,saltRender:saltRender,bogRender:bogRender,boatRender:boatRender,pullRender:pullRender,stripPostStep:stripPostStep,stripRender:stripRender,pitsRender:pitsRender,_sbP:_sbP,_sbS:_sbS,stripBandRead:stripBandRead,saltBandRead:saltBandRead,stripPostEnd:stripPostEnd,stripReset:stripReset,buildStripScene:buildStripScene,stripUpdate:stripUpdate,stripPostStart:stripPostStart,stripPostLeft:stripPostLeft,stripPostLeave:stripPostLeave,stripPostEnter:stripPostEnter,pitsUpdate:pitsUpdate,pitsAnchors:pitsAnchors,pullReset:pullReset,buildPullScene:buildPullScene,pullUpdate:pullUpdate,bogReset:bogReset,buildBogScene:buildBogScene,bogUpdate:bogUpdate,boatReset:boatReset,buildBoatScene:buildBoatScene,boatUpdate:boatUpdate,roadOff:roadOff,roadUpdate:roadUpdate,hillUpdate:hillUpdate,ovalUpdate:ovalUpdate,saltReset:saltReset,buildSaltScene:buildSaltScene,saltRebuild:saltRebuild,saltUpdate:saltUpdate,saltRivalLook:saltRivalLook,saltSetLook:saltSetLook,stripLens:stripLens})
//# sourceURL=scenes.js
