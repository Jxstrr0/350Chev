/* ===========================================================================
   9. PARTICLES, THE SHARED PART (1.76.209.0: moved here from the strip, so the garage uses it too): one draw call for every puff,
   flame, spark or drop in a system, in the garage (vis/particles.js) and at every event.
   ==========================================================================*/
/* --- instanced billboard particles: one draw call per system (smoke = normal blend, flames = additive) ---
   opt (per scene, opt-in; without it the system is exactly the v1 one the bog, salt, pull, road and pits use):
     lit: volumetric-looking smoke. The texture is a normal-mapped puff atlas (stripSmokeTex): each puff is shaded by a key
          and a fill direction, an ambient and up to four point lights (the night floods, the exhaust flash), with
          forward scattering so smoke between the camera and a light glows at its thin edges (backlit). Sprites that
          fill the lens fade out so a cloud never whites out the shot. Uniforms are fed by stripFxLight().
     str: emit(..., {sx,sy,sz}) stretches a particle along that world vector (metres): flame cones, jets, purge plumes.
     tail: emit(..., {tail:k}) stretches a particle along the way it is moving, k seconds long: sparks and flying drops.
     flip: Full / Ultra smoke. Once tex/fx-smoke.jpg arrives (16 frames of one puff rendered as a real volume in Blender,
          tools/blender/smoke-flipbook.py) each particle plays it over its life, blending frame to frame, lit as baked;
          until then, and on Lite, the drawn puff. */
function StripFx(cap, mode, tex, opt){
  opt=opt||{}; var additive=(mode==="add"); this.cap=cap; this.additive=additive; this.P=[]; this.opt=opt;
  var q=new THREE.PlaneGeometry(1,1), g=new THREE.InstancedBufferGeometry();
  g.setIndex(q.index); g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
  this.aPos=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3); this.aSz=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);
  this.aCol=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4); this.aRot=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);
  var at=[this.aPos,this.aSz,this.aCol,this.aRot];
  if(opt.str){ this.aStr=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3); g.setAttribute("iStr",this.aStr); at.push(this.aStr); }
  if(opt.flip){ this.aAge=new THREE.InstancedBufferAttribute(new Float32Array(cap),1); g.setAttribute("iAge",this.aAge); at.push(this.aAge); }
  if(opt.lit){ this.aSeed=new THREE.InstancedBufferAttribute(new Float32Array(cap),1); g.setAttribute("iSeed",this.aSeed); at.push(this.aSeed); }
  at.forEach(function(a){ a.setUsage(THREE.DynamicDrawUsage); });
  g.setAttribute("iPos",this.aPos); g.setAttribute("iSz",this.aSz); g.setAttribute("iCol",this.aCol); g.setAttribute("iRot",this.aRot); g.instanceCount=0;
  this.geo=g;
  var U={ map:{value:tex}, uFog:{value:new THREE.Color(0.5,0.6,0.7)}, uFogN:{value:170}, uFogF:{value:3400}, uLit:{value:mode==="smoke"?1:0}, uAmb:{value:1} }, defs={};
  if(opt.str) defs.STR=opt.tail?"0.0":"0.75";   /* how blue the foot of a flame is */
  if(opt.lit){ defs.VOL=1;
    U.uKeyV={value:new THREE.Vector3(0,1,0)}; U.uKeyC={value:new THREE.Color(0.5,0.5,0.5)}; U.uFillV={value:new THREE.Vector3(0,1,0)}; U.uFillC={value:new THREE.Color(0,0,0)};
    U.uAmbC={value:new THREE.Color(0.4,0.42,0.46)}; U.uBack={value:1}; U.uCover={value:1};
    U.uPtP={value:[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()]}; U.uPtC={value:[new THREE.Color(0,0,0),new THREE.Color(0,0,0),new THREE.Color(0,0,0),new THREE.Color(0,0,0)]};
    U.uPtR={value:new THREE.Vector4(20,20,20,6)}; }
  this.mat=new THREE.ShaderMaterial({ uniforms:U, defines:defs,
    vertexShader:["attribute vec3 iPos; attribute float iSz; attribute vec4 iCol; attribute float iRot;",
      "varying vec2 vUv; varying vec4 vCol; varying float vDepth; varying float vShade;",
      "#ifdef STR\nattribute vec3 iStr; varying float vAlong; varying float vStr;\n#endif",
      "#ifdef VOL\nattribute float iSeed; varying vec3 vC; varying vec2 vCS; varying float vCover;\n#endif",
      "#ifdef FLIP\nattribute float iAge; varying float vAge; varying float vMir;\n#endif",
      "void main(){ vec4 mv=modelViewMatrix*vec4(iPos,1.0); float c=cos(iRot), s=sin(iRot);",
      "#ifdef FLIP\n c=cos(iRot*0.12); s=sin(iRot*0.12); vAge=clamp(iAge+fract(iRot*1.7)*0.1,0.0,1.0); vMir=step(0.5,fract(iRot*3.1));\n#endif",
      "#ifdef STR\n vec3 sv3=(modelViewMatrix*vec4(iStr,0.0)).xyz; float L=length(sv3.xy); vStr=0.0; vAlong=0.5;",
      " if(L>0.001){ vec2 ax=sv3.xy/L, pp=vec2(-ax.y,ax.x); mv.xyz+=sv3*0.5; mv.xy+=ax*position.x*(L+iSz*0.5)+pp*position.y*iSz; vStr=1.0; vAlong=position.x+0.5; c=1.0; s=0.0; }",
      " else\n#endif",
      " mv.xy+=vec2(c*position.x-s*position.y, s*position.x+c*position.y)*iSz;",
      " gl_Position=projectionMatrix*mv; vUv=uv; vCol=iCol; vDepth=-mv.z; vShade=position.y+0.5;",
      "#ifdef VOL\n vC=mv.xyz; vCS=vec2(c,s); vUv=uv*0.5+vec2(step(0.5,fract(iSeed*2.0)), step(0.5,iSeed))*0.5;",
      " vCover=projectionMatrix[1][1]*iSz/max(0.1,-mv.z)*0.5;\n#endif",
      " }"].join("\n"),
    fragmentShader:["uniform sampler2D map; uniform vec3 uFog; uniform float uFogN; uniform float uFogF; uniform float uLit; uniform float uAmb;",
      "varying vec2 vUv; varying vec4 vCol; varying float vDepth; varying float vShade;",
      "#ifdef STR\nvarying float vAlong; varying float vStr;\n#endif",
      "#ifdef FLIP\nvarying float vAge; varying float vMir;\n#endif",
      "#ifdef VOL\nvarying vec3 vC; varying vec2 vCS; varying float vCover;",
      "uniform vec3 uKeyV; uniform vec3 uKeyC; uniform vec3 uFillV; uniform vec3 uFillC; uniform vec3 uAmbC; uniform float uBack; uniform float uCover;",
      "uniform vec3 uPtP[4]; uniform vec3 uPtC[4]; uniform vec4 uPtR;",
      "float wrapL(vec3 n, vec3 l){ return clamp((dot(n,l)+0.3)/1.3,0.0,1.0); }\n#endif",
      "void main(){",
      "#ifdef VOL\n vec4 t=texture2D(map,vUv); vec3 nt=vec3(t.rg*2.0-1.0, t.b); vec3 n=normalize(vec3(vCS.x*nt.x-vCS.y*nt.y, vCS.y*nt.x+vCS.x*nt.y, nt.z+0.1));",
      " float a=t.a*vCol.a*smoothstep(0.35,2.0,vDepth)*(1.0-uCover*0.8*smoothstep(0.32,1.25,vCover));",
      " vec3 vd=normalize(vC); float thin=1.0-0.75*t.a, occ=0.5+0.5*vShade;",
      " vec3 li=uAmbC*occ + uKeyC*wrapL(n,uKeyV)*(0.55+0.45*occ) + uFillC*wrapL(n,uFillV);",
      " vec3 sc=uKeyC*pow(max(dot(vd,uKeyV),0.0),5.0)*thin*1.6;",
      " float rr[4]; rr[0]=uPtR.x; rr[1]=uPtR.y; rr[2]=uPtR.z; rr[3]=uPtR.w;",
      " for(int i=0;i<4;i++){ vec3 d=uPtP[i]-vC; float dl=length(d); vec3 l=d/max(dl,0.001); float q=dl/rr[i], att=1.0/(1.0+q*q*4.0);",
      "  li+=uPtC[i]*att*wrapL(n,l)*0.7; sc+=uPtC[i]*att*pow(max(dot(vd,l),0.0),3.0)*thin; }",
      " vec3 col=vCol.rgb*li+sc*uBack*mix(0.55,1.0,vCol.r); col=col/(1.0+max(0.0,max(col.r,max(col.g,col.b))-0.8)*0.9);   /* soft knee: lit smoke never burns out to a white blob */",
      "#else\n vec4 t=texture2D(map,vUv);",
      "#ifdef FLIP\n float fr=vAge*14.999, f0=floor(fr), fb=fr-f0, f1=min(f0+1.0,15.0); vec2 fu=vec2(mix(vUv.x,1.0-vUv.x,vMir),vUv.y);",
      " vec2 t0=texture2D(map,(vec2(mod(f0,4.0),3.0-floor(f0/4.0))+fu)*0.25).rg, t1=texture2D(map,(vec2(mod(f1,4.0),3.0-floor(f1/4.0))+fu)*0.25).rg, tt=mix(t0,t1,fb);",
      " t=vec4(1.0,1.0,1.0,tt.r*0.8); float fl=tt.g*tt.g*1.4;\n#endif",
      "#ifdef STR\n float wd=mix(1.0, 0.38+0.62*vAlong, vStr); t=texture2D(map, vec2(vUv.x, 0.5+(vUv.y-0.5)/wd)); t.a*=mix(1.0, 1.0-0.45*vAlong, vStr);\n#endif",
      " float a=t.a*vCol.a*smoothstep(0.35,2.0,vDepth);",
      "#ifdef FLIP\n vec3 col=vCol.rgb*mix(1.0,(0.25+0.85*fl)*uAmb,uLit);\n#else",
      " vec3 col=vCol.rgb*mix(1.0,(0.52+0.62*vShade)*uAmb,uLit);\n#endif",
      "#ifdef STR\n col=mix(col, mix(vec3(0.85,0.92,1.0)*1.25, col, smoothstep(0.0,0.42,vAlong)), vStr*STR);\n#endif",
      "#endif",
      " float f=smoothstep(uFogN,uFogF,vDepth);",
      " if(uLit>0.5) col=mix(col,uFog,f); else if(uAmb>0.0) a*=1.0-f;",
      " if(a<0.003) discard;",
      " gl_FragColor=linearToOutputTexel(vec4(col,a)); }"].join("\n"),
    transparent:true, depthWrite:false, blending:additive?THREE.AdditiveBlending:THREE.NormalBlending });
  this.mesh=new THREE.Mesh(g,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=additive?8:(mode==="fire"?7:6);
  if(opt.flip) stripFlipUse(this.mat);
}
/* the baked smoke flipbook, fetched once and handed to every flip system that asks (they draw the old puff until it lands) */
var FX_FLIP={t:null, wait:[], asked:false};
function stripFlipUse(mat){
  function on(m){ m.uniforms.map.value=FX_FLIP.t; m.defines.FLIP=1; m.needsUpdate=true; }
  if(FX_FLIP.t){ on(mat); return; }
  FX_FLIP.wait.push(mat); if(FX_FLIP.asked) return; FX_FLIP.asked=true;
  new THREE.TextureLoader().load("tex/fx-smoke.jpg", function(t){ t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter;
    FX_FLIP.t=t; FX_FLIP.wait.forEach(on); FX_FLIP.wait.length=0; }, undefined, function(){ FX_FLIP.asked=false; FX_FLIP.wait.length=0; });
}
/* o: {drag, buoy, grav, fin (fade-in fraction), spin, sx/sy/sz (stretch, str systems), tail (below), hop (how much of its fall it bounces back with), fout (fade-out power)}; hands back the particle */
StripFx.prototype.emit=function(x,y,z, vx,vy,vz, life, s0,s1, r,g,b,a, o){
  if(this.P.length>=this.cap) this.P.shift();
  o=o||{};
  this.P.push({x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,t:0,life:life,s0:s0,s1:s1,r:r,g:g,b:b,a:a,rot:Math.random()*TAU,vr:(Math.random()-0.5)*(o.spin===undefined?0.7:o.spin),
    drag:o.drag===undefined?1.0:o.drag, buoy:o.buoy||0, grav:o.grav||0, fin:o.fin===undefined?0.06:o.fin,
    sx:o.sx||0, sy:o.sy||0, sz:o.sz||0, tail:o.tail||0, hop:o.hop||0, seed:Math.random(), fo:o.fout||1.35});
  return this.P[this.P.length-1];
};
StripFx.prototype.clear=function(){ this.P.length=0; this.geo.instanceCount=0; };
/* age every live particle k times faster this frame (the burnout cloud clearing once the car rolls in) */
StripFx.prototype.hasten=function(dt, k){ for(var i=0;i<this.P.length;i++) this.P[i].t+=dt*k; };
StripFx.prototype.step=function(dt, wind){
  var P=this.P, i, n=0;
  for(i=0;i<P.length;i++){ var p=P[i]; p.t+=dt; if(p.t>=p.life) continue;
    var k=Math.min(1,p.drag*dt); p.vx+=(wind.x-p.vx)*k; p.vz+=(wind.z-p.vz)*k; p.vy+=(p.buoy-p.grav)*dt-p.vy*k*0.4;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; if(p.y<0.05){ p.y=0.05; if(p.vy<0) p.vy*=-p.hop; if(p.hop){ p.vx*=0.6; p.vz*=0.6; } } p.rot+=p.vr*dt;
    P[n++]=p; }
  P.length=n;
  var pos=this.aPos.array, sz=this.aSz.array, col=this.aCol.array, rot=this.aRot.array, st=this.aStr?this.aStr.array:null, sd=this.aSeed?this.aSeed.array:null, ag=this.aAge?this.aAge.array:null;
  for(i=0;i<n;i++){ p=P[i]; var f=p.t/p.life, e=1-Math.pow(1-f,2.2);
    pos[i*3]=p.x; pos[i*3+1]=p.y; pos[i*3+2]=p.z; sz[i]=p.s0+(p.s1-p.s0)*e; rot[i]=p.rot;
    col[i*4]=p.r; col[i*4+1]=p.g; col[i*4+2]=p.b; col[i*4+3]=p.a*Math.min(1,f/Math.max(0.001,p.fin))*Math.pow(1-f,p.fo);
    if(st && p.tail){ st[i*3]=-p.vx*p.tail; st[i*3+1]=-p.vy*p.tail; st[i*3+2]=-p.vz*p.tail; }
    else if(st){ var sk=1-0.35*f; st[i*3]=p.sx*sk; st[i*3+1]=p.sy*sk; st[i*3+2]=p.sz*sk; }
    if(sd) sd[i]=p.seed; if(ag) ag[i]=f; }
  this.geo.instanceCount=n;
  this.aPos.needsUpdate=this.aSz.needsUpdate=this.aCol.needsUpdate=this.aRot.needsUpdate=true;
  if(st) this.aStr.needsUpdate=true; if(sd) this.aSeed.needsUpdate=true; if(ag) this.aAge.needsUpdate=true;
};
/* --- the drawn puffs: a loose one for smoke, a round one (soft, or sharp-edged) for flames, sparks and drops --- */
function stripPuffTex(){
  var c=newCanvas(128,128), x=c.getContext("2d"), i;
  for(i=0;i<22;i++){ var a=Math.random()*TAU, r=Math.random()*30, px=64+Math.cos(a)*r, py=64+Math.sin(a)*r, rad=16+Math.random()*22;
    var g=x.createRadialGradient(px,py,0,px,py,rad); g.addColorStop(0,"rgba(255,255,255,0.34)"); g.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=g; x.fillRect(0,0,128,128); }
  x.globalCompositeOperation="destination-in"; var g2=x.createRadialGradient(64,64,10,64,64,63); g2.addColorStop(0,"rgba(0,0,0,1)"); g2.addColorStop(0.6,"rgba(0,0,0,0.8)"); g2.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g2; x.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}
function stripFlameTex(sharp){
  var c=newCanvas(64,64), x=c.getContext("2d"); var g=x.createRadialGradient(32,32,0,32,32,31);
  if(sharp){ g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.45,"rgba(255,255,255,0.9)"); g.addColorStop(0.75,"rgba(255,255,255,0.35)"); g.addColorStop(1,"rgba(255,255,255,0)"); }
  else { g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.22,"rgba(255,255,255,0.85)"); g.addColorStop(0.55,"rgba(255,255,255,0.25)"); g.addColorStop(1,"rgba(255,255,255,0)"); }
  x.fillStyle=g; x.fillRect(0,0,64,64); return new THREE.CanvasTexture(c);
}
