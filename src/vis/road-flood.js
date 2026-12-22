/* ---------------------------------------------------------------------------
   The pit straight's floodlights, road course and 24 Hours, after dark.
   The masts stand in two rows down one dead straight piece of track, so the shader can work out where the nearest
   three of each row are and add their light itself: pools on the asphalt, the pit wall, the stands, the crowd and the cars,
   with no real lights in the scene (those would cost every pixel on the circuit) and nothing to work out by day.
   One set of uniforms serves every road world: roadFloodSet points it at the world on screen, roadFloodOff clears it.
   -------------------------------------------------------------------------*/
var ROAD_FLOOD={ step:20, end:10, y:14, dL:ROAD_W/2+6.5, dR:-(ROAD_W/2+3.2), col:[1.0,0.93,0.78], k:0.95,   /* samples between masts and in from each end; lamp height; how far each row stands off (+ = stands side); colour and strength under a lamp */
  U:{ uFlA:{value:new THREE.Vector4()}, uFlB:{value:new THREE.Vector4()}, uFlC:{value:new THREE.Vector3()} } };
/* first mast, direction down the straight, spacing and the last mast's number */
function roadFloodRow(W, T){
  var F=ROAD_FLOOD, i0=W.pit[0]+F.end, n=Math.floor((W.pit[1]-F.end-i0)/F.step), h=roadHd(T, i0), p=roadPt(T, i0, 0, 0, new THREE.Vector3());
  W.flood={ A:new THREE.Vector4(p.x, p.z, Math.cos(h), -Math.sin(h)), B:new THREE.Vector4(F.step*T.ds, n, F.dL, F.dR) };
}
function roadFloodSet(W, night){
  var U=ROAD_FLOOD.U, k=ROAD_FLOOD.k*clamp((night-0.3)/0.12,0,1), c=ROAD_FLOOD.col;
  U.uFlA.value.copy(W.flood.A); U.uFlB.value.copy(W.flood.B); U.uFlC.value.set(c[0]*k, c[1]*k, c[2]*k);
}
function roadFloodOff(){ ROAD_FLOOD.U.uFlC.value.set(0,0,0); }
var ROAD_FLOOD_GLSL=["varying vec3 vFlW; uniform vec4 uFlA, uFlB; uniform vec3 uFlC;",
  "vec3 roadFlood(vec3 N){",
  "  vec2 q=vFlW.xz-uFlA.xy; float u=dot(q,uFlA.zw), v=dot(q,vec2(uFlA.w,-uFlA.z)), s=0.0;",   /* metres down the straight, and across it toward the stands */
  "  if(u<-80.0 || u>uFlB.x*uFlB.y+80.0 || abs(v)>80.0) return vec3(0.0);",
  "  N=inverseTransformDirection(N, viewMatrix); vec3 n=vec3(dot(N.xz,uFlA.zw), N.y, dot(N.xz,vec2(uFlA.w,-uFlA.z)));",
  "  for(int i=-1;i<=1;i++){ float m=floor(u/uFlB.x+0.5)+float(i); if(m<0.0 || m>uFlB.y) continue;",
  "    for(int j=0;j<2;j++){ vec3 L=vec3(m*uFlB.x-u, "+ROAD_FLOOD.y.toFixed(1)+"-vFlW.y, (j==0?uFlB.z:uFlB.w)-v); float r=inversesqrt(dot(L,L)); s+=max(dot(n,L),0.0)*r*r*r; } }",
  "  return uFlC*s*"+(ROAD_FLOOD.y*ROAD_FLOOD.y).toFixed(1)+"; }"].join("\n");
/* add the light to a MeshStandardMaterial, on top of whatever patch it already has */
function roadFloodPatch(m){
  if(!m || !m.isMeshStandardMaterial || m.userData.flood) return; m.userData.flood=1;
  var prevO=m.onBeforeCompile, prevK=m.customProgramCacheKey; if(prevK===THREE.Material.prototype.customProgramCacheKey) prevK=function(){ return prevO.toString(); };   /* the stock key reads this.onBeforeCompile, which is about to be ours */
  m.onBeforeCompile=function(sh, r){ prevO.call(this, sh, r);
    for(var k in ROAD_FLOOD.U) sh.uniforms[k]=ROAD_FLOOD.U[k];
    sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFlW;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 fw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFlW=(modelMatrix*fw).xyz; }");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\n"+ROAD_FLOOD_GLSL)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nif(uFlC.x>0.0) reflectedLight.directDiffuse+=roadFlood(normal)*material.diffuseColor;"); };
  m.customProgramCacheKey=function(){ return "flood_"+prevK.call(this); };
  m.needsUpdate=true;
}
