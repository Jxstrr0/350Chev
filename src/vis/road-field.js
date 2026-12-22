/* ---------------------------------------------------------------------------
   24 HOURS: the rest of the field and, in road.js, the turning day.
   Three race cars built in code, one per class: a closed prototype, a winged GT and a tuned coupe. Each class is
   one InstancedMesh, so twenty cars cost four draw calls on every tier (the fourth is the soft
   shadow under each car and, at night, the light its lamps throw on the road). A car is lofts and boxes merged into one
   geometry; aReg says what each triangle is (0 trim, 1 team paint, 2 headlamp, 3 tail lamp) and how rough it is,
   and one shader does the rest. +x is the nose, y = 0 the road.
   -------------------------------------------------------------------------*/
var E24_PAINT=[[0xf2f0ea,0x1d4787,0xff7a1a,0x2b2d30,0xc23a2b,0x2a6db5],[0x2a6db5,0xd9a52b,0x2c6b3a,0xb7261d,0xe8e6df,0x5a5f65],[0xffd23a,0x6b8e23,0xb7261d,0x3a9ad9,0xe8e6df,0x8e2f23]];
var _rM=new THREE.Matrix4(), _rQ=new THREE.Quaternion(), _rS=new THREE.Vector3(1,1,1), _rFr=new THREE.Frustum(), _rSp=new THREE.Sphere(new THREE.Vector3(), 20), _rY=new THREE.Vector3(0,1,0), _rCol=new THREE.Color();
/* what a part is made of: [region, colour, roughness] */
var RF_MAT={ paint:[1,0xffffff,0.34], low:[1,0x9a9a9a,0.4], dark:[0,0x15171a,0.6], glass:[0,0x10161c,0.08], tyre:[0,0x111214,0.9], rim:[0,0x5c6066,0.35], well:[0,0x050506,1], plate:[0,0xf0ede4,0.5], head:[2,0xd8dde2,0.15], tail:[3,0x7a1a14,0.25] };
/* rows are slLoft's: [x, bottom, top, half width, top corner, bottom corner, crown], tail to nose */
var RF_CARS={
  proto:{ wheel:[1.42,-1.38,0.74,0.34,0.3],
    body:[[[-2.32,0.2,0.5,0.5,0.06,0.04],[-1.3,0.13,0.72,0.6,0.16,0.04],[0,0.12,0.7,0.62,0.16,0.04],[1.2,0.12,0.56,0.52,0.14,0.04],[2.36,0.12,0.3,0.42,0.08,0.03]]],
    fender:[[[-2.36,0.3,0.66,0.19,0.08,0.03],[-1.9,0.16,0.84,0.22,0.12,0.03],[-1.3,0.14,0.87,0.23,0.13,0.03],[-0.7,0.13,0.66,0.2,0.12,0.03],[0.5,0.13,0.42,0.16,0.08,0.03]],
            [[0.5,0.13,0.42,0.16,0.08,0.03],[0.95,0.13,0.68,0.21,0.12,0.03],[1.42,0.13,0.79,0.23,0.13,0.03],[1.95,0.13,0.6,0.21,0.12,0.03],[2.4,0.14,0.32,0.15,0.08,0.03]]],
    cabin:[[-1.5,0.6,0.72,0.26,0.06,0.02],[-0.7,0.6,1.0,0.4,0.16,0.02],[-0.1,0.6,1.07,0.43,0.18,0.02],[0.35,0.58,0.98,0.42,0.17,0.02],[1.15,0.52,0.58,0.34,0.03,0.01]], roof:[-0.75,0.12], pillar:[-1.5,-0.72],
    box:[["low",0,0.1,0,4.5,0.05,1.84],["paint",-1.5,0.88,0,1.5,0.34,0.03],["dark",-0.62,1.08,0,0.36,0.1,0.26],["dark",-2.3,1.02,0,0.36,0.04,1.84],["paint",-2.3,0.94,0.92,0.46,0.3,0.03],["paint",-2.3,0.94,-0.92,0.46,0.3,0.03],["dark",2.38,0.1,0,0.3,0.04,1.84]],
    head:[2.19,0.405,0.74,0.2,0.09,0.19], tail:[-2.37,0.6,0.74,0.04,0.12,0.24], disc:[-1.5,0.89,0.018,0.14] },
  gt:{ wheel:[1.38,-1.34,0.86,0.345,0.28],
    body:[[[-2.3,0.36,0.9,0.86,0.1,0.06],[-2.05,0.2,1.0,0.95,0.13,0.05],[-1.34,0.13,1.03,1.0,0.18,0.04],[-0.5,0.12,0.9,0.95,0.13,0.04],[0.5,0.12,0.88,0.94,0.13,0.04],[1.38,0.12,0.86,0.99,0.18,0.04],[1.95,0.13,0.7,0.95,0.17,0.04],[2.32,0.16,0.48,0.8,0.12,0.04]]],
    cabin:[[-2.0,0.88,0.96,0.6,0.04,0.02],[-0.85,0.84,1.21,0.64,0.14,0.02],[-0.3,0.84,1.26,0.65,0.15,0.02],[0.2,0.84,1.22,0.64,0.14,0.02],[1.05,0.8,0.86,0.7,0.03,0.01]], roof:[-0.95,0.24], pillar:[-1.55,-0.8],
    box:[["dark",2.2,0.1,0,0.5,0.04,1.88],["dark",-2.2,0.24,0,0.3,0.16,1.5],["dark",0,0.13,0.96,1.9,0.09,0.08],["dark",0,0.13,-0.96,1.9,0.09,0.08],["dark",-2.22,1.33,0,0.34,0.04,1.8],["dark",-2.12,1.16,0.42,0.1,0.34,0.04],["dark",-2.12,1.16,-0.42,0.1,0.34,0.04],["paint",-2.22,1.28,0.9,0.42,0.22,0.03],["paint",-2.22,1.28,-0.9,0.42,0.22,0.03],["dark",2.29,0.3,0,0.08,0.16,0.9],["dark",1.5,0.845,0,0.4,0.03,0.7]],
    head:[2.08,0.555,0.68,0.24,0.1,0.32], tail:[-2.29,0.78,0.6,0.05,0.09,0.42], disc:[-0.15,0.52,0.952,0.21] },
  stock:{ wheel:[1.33,-1.27,0.82,0.325,0.23],
    body:[[[-2.2,0.4,0.92,0.8,0.09,0.06],[-2.02,0.24,1.0,0.88,0.11,0.05],[-1.27,0.18,1.0,0.92,0.14,0.05],[-0.3,0.18,0.94,0.9,0.12,0.05],[0.75,0.18,0.92,0.9,0.12,0.05],[1.33,0.18,0.9,0.91,0.14,0.05],[1.95,0.2,0.78,0.88,0.14,0.05],[2.2,0.26,0.6,0.78,0.1,0.05]]],
    cabin:[[-1.75,0.92,0.99,0.62,0.04,0.02],[-0.95,0.9,1.29,0.6,0.11,0.02],[-0.4,0.9,1.33,0.61,0.12,0.02],[0.1,0.88,1.3,0.61,0.12,0.02],[0.95,0.86,0.91,0.7,0.03,0.01]], roof:[-1.05,0.16], pillar:[-1.4,-0.88],
    box:[["dark",2.1,0.18,0,0.36,0.05,1.66],["low",0,0.2,0.9,1.9,0.1,0.06],["low",0,0.2,-0.9,1.9,0.1,0.06],["paint",-2.06,1.14,0,0.26,0.035,1.44],["dark",-2.02,1.06,0.6,0.08,0.14,0.04],["dark",-2.02,1.06,-0.6,0.08,0.14,0.04],["dark",2.19,0.42,0,0.06,0.18,1.0],["dark",-2.2,0.4,0,0.06,0.14,1.3]],
    head:[2.07,0.645,0.6,0.2,0.11,0.36], tail:[-2.19,0.8,0.56,0.05,0.12,0.4], disc:[-0.2,0.56,0.902,0.21] } };
/* one car as one geometry */
function rfCarGeo(D){
  var pos=[], nor=[], col=[], reg=[], c=new THREE.Color(), m=new THREE.Matrix4();
  /* add g at m; what = a material name, or a function of a loft face's middle x and up-facing amount that picks one
     (both triangles of a face go by the first one's normal, or the edge between two materials comes out as teeth) */
  function add(g, what, mx){
    if(g.index) g=g.toNonIndexed(); if(mx) g.applyMatrix4(mx);
    var P=g.attributes.position.array, Q=g.attributes.normal.array;
    for(var i=0,k=what;i<P.length;i+=9){
      if(typeof what!=="string" && i%18===0) k=what((P[i]+P[i+3])/2, (Q[i+1]+Q[i+7])/2);   /* corners 0 and 1 are the face's two stations, 0 and 2 its two ring points */
      var M=RF_MAT[k]; c.copy(sc(M[1]));
      for(var j=0;j<9;j++){ pos.push(P[i+j]); nor.push(Q[i+j]); }
      for(j=0;j<3;j++){ col.push(c.r,c.g,c.b); reg.push(M[0],M[2]); } } }
  function box(k,x,y,z,w,h,d){ add(new THREE.BoxGeometry(w,h,d), k, m.makeTranslation(x,y,z)); }
  function disc(r,n,k,x,y,z,s){ add(new THREE.CircleGeometry(r,n), k, m.makeRotationY(s>0?0:PI).setPosition(x,y,s*z)); }   /* on the side s of the car */
  D.body.forEach(function(r){ add(slLoft(r,2,3), "paint"); });
  add(slLoft(D.cabin,2,4), function(x,ny){ return (x>D.roof[0]&&x<D.roof[1]&&ny>0.5) || (x>D.pillar[0]&&x<D.pillar[1]&&ny<0.5) ? "paint" : "glass"; });
  D.box.forEach(function(b){ box.apply(null,b); });
  var w=D.wheel, h=D.head, t=D.tail, q=D.disc;
  [1,-1].forEach(function(s){
    (D.fender||[]).forEach(function(r){ add(slLoft(r,2,3), "paint", m.makeTranslation(0,0,s*w[2])); });
    box("head",h[0],h[1],s*h[2],h[3],h[4],h[5]); box("tail",t[0],t[1],s*t[2],t[3],t[4],t[5]);
    var side=D.fender?w[2]+0.232:D.body[0][2][3]+0.004;   /* the outer face of the body at the wheels */
    [w[0],w[1]].forEach(function(x){
      disc(w[3]+0.055, 16, "well", x, w[3]+0.01, side, s);
      add(new THREE.CylinderGeometry(w[3],w[3],w[4],16), "tyre", m.makeRotationX(PI/2).setPosition(x, w[3], s*(side+0.02-w[4]/2)));
      disc(w[3]*0.66, 12, "rim", x, w[3], side+0.026, s);
      disc(w[3]*0.2, 8, "well", x, w[3], side+0.03, s); });
    disc(q[3], 14, "plate", q[0], q[1], q[2], s); });   /* the number roundel */
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); g.setAttribute("aReg",new THREE.Float32BufferAttribute(reg,2));
  return g;
}
/* team paint on region 1 only, the lamps lit from two shared colours */
function rfMaterial(U){
  var m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:1, metalness:0.1});
  m.onBeforeCompile=function(sh){
    sh.uniforms.uHead=U.head; sh.uniforms.uTail=U.tail;
    sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aReg; varying vec2 vReg;")
      .replace("#include <color_vertex>", "vReg=aReg; vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(abs(aReg.x-1.0)<0.5) vColor*=instanceColor;\n#endif");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vReg; uniform vec3 uHead, uTail;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=vReg.y;")
      .replace("#include <emissivemap_fragment>", "if(vReg.x>2.5) totalEmissiveRadiance+=uTail; else if(vReg.x>1.5) totalEmissiveRadiance+=uHead;"); };
  m.customProgramCacheKey=function(){ return "e24field"; }; roadFloodPatch(m);
  return m;
}
/* on the road under each car: a soft shadow (darkens by alpha) and the pool of light ahead of its lamps and the red behind (added) */
function rfGroundMaterial(U){
  return new THREE.ShaderMaterial({ uniforms:{uHead:U.head, uTail:U.tail}, transparent:true, premultipliedAlpha:true, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2,
    vertexShader:"varying vec2 vP; uniform vec3 uHead; void main(){ vec3 p=position; if(uHead.x<0.121) p.xz=clamp(p.xz, vec2(-2.65,-1.37), vec2(2.65,1.37)); vP=p.xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.0); }",   /* lamps off: only as big as the shadow */
    fragmentShader:["varying vec2 vP; uniform vec3 uHead, uTail;",
      "void main(){ vec2 q=max(abs(vP)-vec2(1.9,0.62),0.0); float sh=0.78*(1.0-smoothstep(0.0,0.75,length(q)));",
      "  float d=vP.x-2.4, w=0.7+0.13*d, b=smoothstep(0.0,2.5,d)*(1.0-smoothstep(6.0,17.0,d))*exp(-vP.y*vP.y/(w*w*1.6));",
      "  float t=1.0-smoothstep(0.0,2.6,length(vec2(vP.x+2.9,vP.y*0.9)));",
      "  gl_FragColor=vec4(max(uHead-0.12,0.0)*b*0.075+max(uTail-0.1,0.0)*t*t*0.035, sh);",
      "  #include <tonemapping_fragment>","  #include <encodings_fragment>","}"].join("\n") });
}
function roadFieldBuild(W){
  if(W.ai) return W.ai;
  var n=24, A={n:n, head:{value:new THREE.Color()}, tail:{value:new THREE.Color()}}, mat=rfMaterial(A);
  A.cls=[RF_CARS.proto,RF_CARS.gt,RF_CARS.stock].map(function(D){   /* the order of SIM.E24_CLS_ORDER */
    var im=new THREE.InstancedMesh(rfCarGeo(D), mat, n);
    for(var i=0;i<n;i++) im.setColorAt(i, _rCol.set(0xffffff));   /* before count=0: three.js sizes the paint list from count, and an empty list draws every car black */
    im.count=0; im.frustumCulled=false; im.castShadow=GFX!=="lite"; W.scene.add(im); return im; });
  var g=new THREE.PlaneGeometry(24,6.4); g.rotateX(-PI/2); g.translate(7.5,0.03,0);
  A.gnd=new THREE.InstancedMesh(g, rfGroundMaterial(A), n+1); A.gnd.count=0; A.gnd.frustumCulled=false; A.gnd.renderOrder=1; W.scene.add(A.gnd);
  return (W.ai=A);
}
/* field: [{s (m), d (lateral m), cls 0..2, k (paint slot), pit (bool), slot (garage), hide}]. Call it once the camera is
   placed: only the cars it could see are drawn, which on a four kilometre lap is a handful */
var RF_SEE=700, E24_LIN=E24_PAINT.map(function(p){ return p.map(function(c){ return new THREE.Color(c).convertSRGBToLinear(); }); });
function roadFieldUpdate(W, T, field, night, cam){
  var A=roadFieldBuild(W), n=Math.min(field.length, A.n), g=A.gnd, i, f, fi, d; g.count=0; A.cls.forEach(function(m){ m.count=0; });
  cam.updateMatrixWorld(); _rFr.setFromProjectionMatrix(_rM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for(i=0;i<n;i++){ f=field[i]; if(f.hide) continue;
    if(f.pit){ fi=W.pit[0]+16+(f.slot||0)*Math.round(12/T.ds)+2.4+(f.lane||0)*30; d=-(ROAD_W/2+10.5); } else { fi=(f.s||0)/T.ds; d=f.d||0; }
    roadPt(T, fi, d, 0, _rSp.center); var r=_rSp.center.distanceTo(cam.position);
    if(r>RF_SEE || (r>45 && !_rFr.intersectsSphere(_rSp))) continue;   /* 20 m round a car takes in its light on the road; a near one can throw a shadow into the shot */
    var m=A.cls[f.cls]||A.cls[0], pal=E24_LIN[f.cls]||E24_LIN[0], q=m.count++;
    _rQ.setFromAxisAngle(_rY, roadHd(T, fi)); _rM.compose(_rSp.center, _rQ, _rS);
    m.setMatrixAt(q,_rM); m.setColorAt(q, pal[f.k%pal.length]); g.setMatrixAt(g.count++,_rM); }
  A.cls.forEach(function(m){ m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true; });
  g.instanceMatrix.needsUpdate=true;
  var nk=clamp((night-0.25)/0.5,0,1); A.head.value.setRGB(0.12+2.5*nk, 0.12+2.4*nk, 0.12+2.1*nk); A.tail.value.setRGB(0.1+1.8*nk, 0.01+0.15*nk, 0.01+0.1*nk);
}
/* your own car gets the same light on the road, once it is in its place */
function roadFieldMe(W, car){ var g=W.ai.gnd; car.updateMatrix(); g.setMatrixAt(g.count++, car.matrix); }
function roadFieldHide(W){ if(W.ai) W.ai.cls.concat(W.ai.gnd).forEach(function(m){ m.count=0; }); }
