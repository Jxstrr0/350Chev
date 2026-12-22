/* ===========================================================================
   THE LAND ROUND THE HILL CLIMB (since 1.76.199.0): the sky with the Front Range in it, what the slopes are made of,
   the forest on them, and the people and trucks at the start and the summit. hill.js builds the course from these.
   The mountains are one picture, tex/hz-range.jpg (Lite: hz-range-lite.jpg), carved and lit by tools/blender/mountains.py and drawn
   by the sky, so they cost no meshes. It holds two layers, the far snowy range and the near ridges with the valley floor, and the
   sky slides each by its own distance as the car climbs: by the summit the near ridges are below you.
   ==========================================================================*/
var _hlC=new THREE.Color(), HILL_RG={u:null, want:null};
function hillRangeUni(){
  if(!HILL_RG.u){ var ph=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat); ph.needsUpdate=true; HILL_RG.u={value:ph}; }   /* until it loads: black, no coverage, open sky */
  var f=GFX==="lite"?"tex/hz-range-lite.jpg":"tex/hz-range.jpg"; if(HILL_RG.want===f) return HILL_RG.u; HILL_RG.want=f;
  new THREE.TextureLoader().load(f, function(t){ if(HILL_RG.want!==f) return; t.encoding=THREE.LinearEncoding; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter;
    t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; var old=HILL_RG.u.value; HILL_RG.u.value=t; old.dispose(); }, undefined, function(){ if(HILL_RG.want===f) HILL_RG.want=null; });
  return HILL_RG.u;
}
/* uAlt 0..1 up the hill; uDrop: how far below the picture's own eye (3,600 m) the camera is, km; uNear 0: no near ridges (the prairie hill) */
function hillSkyMat(near){
  return new THREE.ShaderMaterial({ defines:GFX==="lite"?{}:{SK_FINE:1}, uniforms:{ uSk:skUni(), uNo:noiseUni(), uRg:hillRangeUni(), uSun:{value:new THREE.Vector3(-0.35,0.62,0.7).normalize()}, uAlt:{value:0}, uDrop:{value:0.738}, uNear:{value:near} },
    vertexShader:"varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }",
    fragmentShader:["uniform sampler2D uRg; uniform vec3 uSun; uniform float uAlt; uniform float uDrop; uniform float uNear; varying vec3 vDir;", STRIP_GLSL_NOISE_TN, STRIP_GLSL_SK,
      "void main(){ vec3 d=normalize(vDir); float h=d.y, up=clamp(h,0.0,1.0), open=1.0;",
      /* thin air: less scattering, so the zenith goes a deeper, darker blue and the horizon haze thins as the car climbs */
      " vec3 zen=mix(vec3(0.030,0.105,0.36),vec3(0.010,0.045,0.22),uAlt), hor=mix(vec3(0.60,0.68,0.76),vec3(0.50,0.62,0.78),uAlt), col=vec3(0.0);",
      /* worked from the front to the back, each layer filling what is still open, so what a ridge hides is never worked out. The range: each band
         is 128 of the picture's 384 rows; the numbers are the bands' degrees and distances in mountains.py. What stands above eye level is drawn
         1.6 (far) and 1.4 (near) times as tall as it is, the way mountains look to someone standing there */
      " float e=asin(clamp(h,-1.0,1.0))*57.29578, u=0.5+atan(d.x,-d.z)*0.15915494;",
      " float en=e-uDrop*2.87; en/=en<0.0?1.0-uDrop*0.786:1.4; float vn=(2.25-en)/11.25;",
      /* past the foot of the picture, the valley floor 2,500 m up: woods and hay meadows on a plain, hazed by how far off they are */
      " float vk=uNear>0.5?smoothstep(0.82,1.02,vn):smoothstep(0.35,-0.25,e);",
      " if(vk>0.0 && h<-0.004){ float km=(1.1-uDrop)/-h; vec2 q=d.xz*km; float a=tn(q*2.3)*0.6+tn(q*7.1+3.0)*0.4, b=tn(q*23.0+9.0);",
      "  vec3 g=mix(vec3(0.040,0.050,0.020),vec3(0.165,0.135,0.055),smoothstep(0.36,0.68,a+0.3*(b-0.5)))*(0.7+0.6*b); col=vk*mix(g, hor*vec3(0.80,0.86,0.92), 1.0-exp(-km/30.0)); open=1.0-vk; }",
      " if(vn>0.0 && uNear>0.5 && open>0.0){ float y=clamp(vn,0.004,0.996)/3.0; vec3 c=texture2D(uRg,vec2(u,0.66667-y)).rgb; vec2 m=texture2D(uRg,vec2(u,0.33333-y)).gb; c*=c;",
      "  col+=open*m.x*mix(c, hor*vec3(0.82,0.93,1.05), m.y*mix(0.72,0.6,uAlt)); open*=1.0-m.x; }",
      " float ef=e-uDrop*1.27; if(ef>0.0) ef/=1.6; float vf=(4.6-ef)/5.6;",
      " if(vf>0.0 && open>0.004){ float y=clamp(vf,0.004,0.996)/3.0; vec3 c=texture2D(uRg,vec2(u,1.0-y)).rgb; float m=texture2D(uRg,vec2(u,0.33333-y)).r; c*=c;",
      "  col+=open*m*mix(c, hor*vec3(0.80,0.92,1.06), mix(0.52,0.40,uAlt)); open*=1.0-m; }",
      " if(open>0.004){ vec3 sk=mix(hor,zen,pow(up,mix(0.5,0.38,uAlt)));",
      "  float sd=max(dot(d,uSun),0.0); sk+=vec3(1.0,0.86,0.62)*(pow(sd,6.0)*mix(0.18,0.08,uAlt)+pow(sd,60.0)*0.3);",
      "  vec3 lt; float cl=skClouds(d,lt)*mix(0.9,0.55,uAlt); vec3 cc=vec3(1.5,1.38,1.2)*lt.r+vec3(0.50,0.58,0.70)*lt.g; sk=mix(sk,mix(cc,hor,exp(-h*9.0)*0.7),cl);",
      "  col+=open*(sk+vec3(1.0,0.95,0.85)*smoothstep(0.9996,0.9999,sd)*6.0*(1.0-cl)); }",
      " gl_FragColor=linearToOutputTexel(vec4(col,1.0)); }"].join("\n"), side:THREE.BackSide, depthWrite:false });
}
/* what the ground is made of (Full / Ultra), worked out per pixel from three slow numbers a corner carries (aHill: how wooded, how alpine: 0
   meadow, 1 tundra, 2 bare granite, and how much is the road's gravel shoulder) and from how steep it is: rock shows where soil can't hold */
var HILL_GLSL_TERR=[
  "varying vec3 vHill;",
  "vec3 stripSurf(vec3 w, out float rough){",
  "  vec2 p=w.xz; float d=length(w-cameraPosition), n2=tn(p*0.07+3.0), n3=tn(p*0.31+7.0), f4=aaf(0.43), f3=aaf(3.2), n4=f4>0.0?sn(mat2(0.6,0.8,-0.8,0.6)*p*2.3):0.5;",
  "  vec3 N=inverseTransformDirection(normalize(vNormal),viewMatrix); float slope=sqrt(max(0.0,1.0-N.y*N.y))/max(N.y,0.15);",
  "  float wood=vHill.x, alp=vHill.y+(n2-0.5)*0.35+(n3-0.5)*0.25*f3; vec3 c=vec3(0.0); rough=0.95;",
  /* how much of each: each is worked out only where it shows */
  "  float wd=smoothstep(0.28,0.62,wood+(n3-0.5)*0.45*f3), t1=smoothstep(0.35,0.75,alp)*(1.0-wd), t2=smoothstep(1.25,1.75,alp);",
  "  float rk=smoothstep(0.62,0.92,slope+(n2-0.5)*0.55+(n3-0.5)*0.35*f3+0.14*alp)*(1.0-0.55*wd), gv=vHill.z>0.0?smoothstep(0.42,0.58,vHill.z+(n3-0.5)*0.5*f3+(n4-0.5)*0.3*f4):0.0;",
  "  if(gv<1.0){",
  "  vec3 tun=mix(vec3(0.105,0.083,0.040),vec3(0.165,0.118,0.062),n3); if(max(t2,rk)<1.0){ float gh; vec3 gm=sfGrassFx(p,gh);",
  /* mountain meadow: green in the hollows, cured to straw on the rises; then tundra */
  "   float dry=smoothstep(0.30,0.74,tn(p*0.012)*0.45+n2*0.25+n3*0.18+n4*0.12); c=mix(mix(vec3(0.056,0.068,0.022),vec3(0.150,0.120,0.050),dry),tun,t1)*gm; gH=gh+0.05*n4*f4;",
  /* under the trees: needles and duff up close; a kilometre off, the crowns themselves */
  "   if(wd>0.0){ float dh, cr=tn(p*0.21), fc=aaf(4.8), farW=smoothstep(140.0,420.0,d); vec3 crown=vec3(0.016,0.028,0.014)*(0.75+0.9*cr*fc), dm=sfDirtFx(p*0.8,0.7,dh);",
  "    c=mix(c, mix(mix(c*0.62,vec3(0.046,0.038,0.021)*dm,0.35+0.45*n3), crown, farW), wd); gH=mix(gH,mix(dh,2.2*cr*fc,farW),wd); } }",
  /* a field of broken granite: pale faces, dark gaps between them, tufts of brown grass in the hollows */
  "  if(t2>0.0){ float vh, f1=aaf(0.77), f2=aaf(0.16), s1=snf(mat2(0.83,0.56,-0.56,0.83)*p*1.3+3.0,f1), s2=snf(mat2(0.96,-0.28,0.28,0.96)*p*6.1,f2); vec3 vm=sfGravelFx(p,vh);",
  "   float stone=smoothstep(0.22,0.68,0.35*mix(0.5,s1,f1)+0.40*mix(0.5,n4,f4)+0.25*mix(0.5,s2,f2)+0.12*(n3-0.5));",
  "   c=mix(c,mix(mix(vec3(0.085,0.065,0.050),tun*0.9,n2),mix(vec3(0.150,0.114,0.094),vec3(0.235,0.192,0.162),0.6*n3+0.4*s2),stone)*vm,t2); gH=mix(gH,vh+(0.09*stone+0.04*n4)*f4+0.02*s2*f2,t2); }",
  /* outcrops: blocks split along two leaning sets of joints, dark in the cracks */
  "  if(rk>0.0){ vec2 q=vec2(p.x*0.8+p.y*0.6, w.y*1.25+p.x*0.35-p.y*0.25); float j1=abs(2.0*sn(q*vec2(0.22,0.34))-1.0), fj=aaf(1.6), j2=abs(2.0*snf(q.yx*vec2(0.75,0.6)+9.0,fj)-1.0), j3=snf(q*3.1,f4);",
  "   float crk=max(1.0-smoothstep(0.0,0.16,j1), (1.0-smoothstep(0.0,0.2,j2))*fj*0.8); vec3 rc=mix(vec3(0.135,0.105,0.088),vec3(0.27,0.215,0.18),0.55*tn(q*0.13+4.0)+0.45*mix(0.5,j3,f4))*(1.0-0.55*crk);",
  "   c=mix(c,rc,rk); gH=mix(gH,1.1*smoothstep(0.0,0.35,j1)*f3+0.3*smoothstep(0.0,0.3,j2)*fj+0.06*j3*f4,rk); rough=mix(rough,0.85,rk); } }",
  /* the gravel shoulder, with a torn edge */
  "  if(gv>0.0){ float vh; vec3 vm=sfGravelFx(p,vh); c=mix(c,mix(vec3(0.105,0.090,0.074),vec3(0.175,0.152,0.126),0.5*n3+0.5*mix(0.5,n4,f4))*vm*vm,gv); gH=mix(gH,vh,gv); }",
  "  gHK=1.0; gMacroK=0.6; return c; }"].join("\n");
function hillLandMat(){
  var m=stripSurfMat(HILL_GLSL_TERR), inner=m.onBeforeCompile;
  m.onBeforeCompile=function(sh){ inner(sh); sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aHill; varying vec3 vHill;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHill=aHill;"); };
  m.customProgramCacheKey=function(){ return "hill_land"; };
  return m;
}
/* the same ground as one colour a corner: all Lite draws */
function hillLiteCol(a, slope, n, out){
  var wd=smoothstep(0.28,0.62,a[0]), t1=smoothstep(0.35,0.75,a[1])*(1-wd), t2=smoothstep(1.25,1.75,a[1]), rk=smoothstep(0.62,0.92,slope+(n-0.5)*0.5+0.14*a[1])*(1-0.55*wd), dry=smoothstep(0.35,0.62,n);
  function mix3(r,g,b,t){ out.r=lerp(out.r,r,t); out.g=lerp(out.g,g,t); out.b=lerp(out.b,b,t); }
  out.setRGB(lerp(0.050,0.150,dry), lerp(0.068,0.118,dry), lerp(0.020,0.050,dry)); mix3(0.038,0.048,0.022,wd); mix3(0.13,0.10,0.052,t1); mix3(0.20,0.16,0.13,t2); mix3(0.20,0.16,0.135,rk);
  var k=(0.86+0.28*n)*1.3; mix3(0.14,0.12,0.10,a[2]||0); out.r*=k; out.g*=k; out.b*=k; return out; }
/* Lite's grain over that colour: one small repeating grey picture */
function hillGrain(){ var c=newCanvas(256,256), x=c.getContext("2d"), im=x.createImageData(256,256), d=im.data;
  for(var j=0;j<256;j++) for(var i=0;i<256;i++){ var v=150+105*clamp(0.5+1.5*(fbm(i/256,j/256,5,10,5)-0.5)+0.35*(hashi(i,j,3)-0.5),0,1), k=(j*256+i)*4; d[k]=d[k+1]=d[k+2]=v; d[k+3]=255; }
  x.putImageData(im,0,0); var t=tex(c, false); t.anisotropy=1; return t; }
function hillUv(g){ var P=g.attributes.position, uv=new Float32Array(P.count*2), i; for(i=0;i<P.count;i++){ uv[i*2]=P.getX(i)/11; uv[i*2+1]=P.getZ(i)/11; } g.setAttribute("uv",new THREE.BufferAttribute(uv,2)); }
/* how wooded and how alpine a spot is: clumps of forest with meadow between them, thinning out to the tree line and off the steep ground */
function hillKind(W, x, y, alt, slope){
  var u=(x-W.box[0])/W.span, v=(y-W.box[1])/W.span, tl=W.T.tree, n=fbm(u,v,4,Math.round(W.span/620),21), n2=fbm(u,v,2,Math.round(W.span/260),33);
  return [smoothstep(0.40,0.55,n)*(1-smoothstep(tl-190,tl+60,alt+(n2-0.5)*260))*(1-smoothstep(0.8,1.15,slope)), smoothstep(tl-60,tl+130,alt+(n2-0.5)*160)+smoothstep(tl+330,tl+640,alt+(n2-0.5)*200), 0]; }
/* the forest: trees.js's cards (two triangles a tree), so the hill wears a real wood where it had a few hundred cones. Planted along the road,
   thickest near it, in ground cells the camera can skip */
var HILL_MIX={ pikes:[3,4,3,4,4], thunder:[3,4,3,4,4], ghost:[3,4,3,4,0], kettle:[0,1,1,0,3,1], badlands:[1,2] };
function hillTrees(W, S, rng, slopeAt){
  var lite=W.tier==="lite", want=Math.round((lite?1500:W.tier==="ultra"?10000:7000)*clamp(W.T.len/20000,0.35,1)), T=W.T, tl=T.tree, cells={}, n=0, q, cs=lite?600:800;
  for(q=0;q<want*5 && n<want;q++){ var s=q*1.37+0.21, ii=rng(s)*T.N, far=Math.pow(rng(s+2),1.7), lat=(rng(s+1)<0.5?-1:1)*(HILL_RW/2+8+far*(lite?300:520));
    hillPt(W, ii, lat, 0, _hA); var x=_hA.x+W.ox, y=W.oy-_hA.z; if(W.near(x,y,HILL_RW/2+7)) continue;
    var alt=W.gH(x,y); if(alt>tl+90) continue;
    var sl=slopeAt(x,y), wood=hillKind(W,x,y,alt,sl)[0]; if(rng(s+3)>Math.max(wood*1.15, sl<0.7&&alt<tl-60?0.035:0)) continue;
    var low=1-0.62*smoothstep(tl-260,tl+60,alt), k=Math.floor(_hA.x/cs)+"|"+Math.floor(_hA.z/cs); (cells[k]||(cells[k]=[])).push([_hA.x,_hA.z,(3.6+rng(s+4)*3.2)*low,W.landY(ii,lat)-0.2]); n++; }
  W.trees=n; W.wood=[];
  for(var c in cells){ var im=sceneTrees(S, cells[c], rng, !lite, HILL_MIX[T.id]); for(q=0;q<im.count;q++){ im.getColorAt(q,_hlC); _hlC.r*=0.74; _hlC.g*=0.70; _hlC.b*=0.56; im.setColorAt(q,_hlC); } W.wood.push(im); }   /* mountain spruce: darker and less blue than the farmyard ones */
}
/* race day: transporters, tents and people at the start, on the summit and by the marshals (the venue kit, venue-kit.js) */
function hillFolk(W, S, M, rng){
  var V=W.kit=new VenueSet(S), T=W.T, hw=HILL_RW/2, pts=[], C=[0x7c2f2a,0x1d4787,0xe9e6dc,0x2a2c30,0xb8862f], q, sd;
  function put(part, i, d, up, turn, c1, c2){ hillPt(W, i, d, up, _hA); V.place(part, _hA.x, _hA.y, _hA.z, hillHd(T, i)+(turn||0), {c1:c1, c2:c2}); }
  function stand(i, d, n, wide, onLand){ for(var k=0;k<n;k++){ var ii=i+(rng(k*3.1+i)-0.5)*wide/T.ds, dd=d+(rng(k*5.7+i)-0.5)*3; hillPt(W, ii, dd, 0, _hA); pts.push([_hA.x, onLand?W.landY(ii,dd):_hA.y+0.02, _hA.z]); } }
  var p=-HILL_LEAD-5;   /* the paddock at the end of the road behind the line; its pad is laid in hill.js */
  put("rig", p-4, 13, 0.03, 0.06, C[0], C[2]); put("rig", p+5, -14, 0.03, -0.05, C[1], C[2]); put("trailer", p-8, -13, 0.03, 0.1, C[2], C[3]); put("trailer", p+8, 12.5, 0.03, PI-0.05, C[3], C[4]);
  put("canopy", p-3, 7, 0.03, 0, C[1]); put("canopy", p+2, 7.2, 0.03, 0.05, C[0]); put("canopy", p-1, -7.4, 0.03, 0, C[4]); put("truck", p+7, 6.4, 0.03, 0.1, C[2]); put("ambulance", p+9, -7, 0.03, PI);
  stand(p, 5.2, 9, 24); stand(p+2, -5.4, 8, 22);
  var iF=T.N-1; [[8,9,"truck",2],[8,13,"truck",0],[8,17,"truck",3],[14,9,"truck",4],[14,13,"ambulance",0],[14,-4,"canopy",1],[18,-4.4,"canopy",0]].forEach(function(o,j){   /* the summit car park, square to the road's last heading */
    var h=T.h[iF]; hillPt(W, iF, o[1], 0.03, _hA); V.place(o[2], _hA.x+Math.cos(h)*o[0], _hA.y, _hA.z-Math.sin(h)*o[0], h+(j%2?PI:0)+0.04*j, {c1:C[o[3]]}); });
  var i9=T.N-1-Math.round(14/T.ds), h9=hillHd(T,i9); hillPt(W, i9, 0, 0, _hA); V.put("gantry", _hA.x, _hA.y, _hA.z, h9, {s:[1,0.76,0.63], cast:true});   /* the finish gantry; its sign is hung in hill.js */
  V.B.add("solid","box",[_hA.x,_hA.y+5.4,_hA.z],[0.5,1.1,hw*2+3.2],0x1a1a1c,[0,h9,0]); for(sd=-1;sd<=1;sd+=2){ hillPt(W, i9, sd*(hw+1.4), 2.8, _hA); V.B.add("metal","box",[_hA.x,_hA.y,_hA.z],[0.3,5.6,0.3],0x2b2d30); }
  for(sd=-1;sd<=1;sd+=2) stand(i9-2, sd*(hw+4.4), W.tier==="lite"?10:22, 26, true);
  T.corners.forEach(function(cn){ if(cn.name && cn.i1<T.N-8) stand(cn.i0-6, cn.side*(hw+7.5), 9, 16, true); });
  V.close(M); W.crowd=venueCrowd(S, pts, rng, 1, 0.12);   /* a little light of their own: up here the sun is often behind them */
}
