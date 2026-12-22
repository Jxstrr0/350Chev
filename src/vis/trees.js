/* ===========================================================================
   TREES (since 1.76.181.0): the shelterbelts and copses behind every outdoor event
   Five trees that grow round Saskatoon (trembling aspen, a clump of aspens, a Manitoba maple, two white spruces),
   modelled leaf by leaf in Blender by tools/blender/trees.py and drawn here from one picture, tex/trees.jpg (Lite:
   trees-lite.jpg). Each tree is a card that turns to the camera: two triangles, where the old gem shape was 20, and one
   draw for a whole venue. The picture carries which way the leaves face, so the sun, the floodlights and the night fall
   on a tree as they would on a round one, and the sunny side is the sunny side.
   A card's corners all sit at its foot in the plain geometry (only this shader spreads them), so Ultra's normal/depth copy,
   which swaps every material for its own, draws nothing there instead of a solid board.
   ==========================================================================*/
/* across the picture, in px of 1024: left edge, width; then the card's height per metre of tree (CELLS in trees.py) */
var TREE_CELLS=[ [0,160,14/12.7], [160,240,13/11.9], [400,320,11/9.1], [720,184,15/14.4], [904,120,13/12.5] ];
/* how the mix goes along a belt: a planted row is mostly one kind, so a 70 m patch picks its kind and a third of the trees ignore it */
var TREE_MIX=[0,1,1,2,2,3,3,4,0,2];
var TREE_PIC={ tex:{value:null}, want:null };
function treePic(){
  var A=TREE_PIC, f=GFX==="lite"?"tex/trees-lite.jpg":"tex/trees.jpg";
  if(!A.tex.value){ A.tex.value=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat); A.tex.value.needsUpdate=true; }   /* no coverage: no trees until the picture lands */
  if(A.want===f) return; A.want=f;
  new THREE.TextureLoader().load(f, function(t){ if(A.want!==f) return; t.encoding=THREE.LinearEncoding; t.anisotropy=Math.min(2,MAXANISO);
    var old=A.tex.value; A.tex.value=t; if(old && old!==t) old.dispose(); }, undefined, function(){ if(A.want===f) A.want=null; });
}
var TREE_VARY="varying vec3 vTuv; varying float vTd; varying vec3 vTr; varying vec3 vTf;";
/* aTree: picture left edge, picture right edge (swapped = mirrored), width and height in metres */
var TREE_VS=[
  "vec3 tC=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;",
  "vec3 tV=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); if(!isOrthographic) tV=cameraPosition-tC;",   /* a shadow camera is flat: the card faces the light */
  "vTd=length(tV); tV/=max(vTd,1e-3); if(isOrthographic) vTd=1e3;",
  "vTf=normalize(vec3(tV.x,0.0,tV.z)+vec3(0.0,0.0,1e-4)); vTr=vec3(vTf.z,0.0,-vTf.x);",
  "vec3 tU=normalize(vec3(0.0,1.0,0.0)-vTf*tV.y*0.7);",   /* seen from a helicopter it leans back a little, so it never goes flat */
  "vTuv=vec3(mix(aTree.x,aTree.y,uv.x), uv.y, sign(aTree.y-aTree.x));",
  "vec3 transformed=vTr*(uv.x-0.5)*aTree.z+tU*uv.y*aTree.w;"].join("\n");
/* the picture's small copies thin a crown out with distance, so the cut comes down as the tree shrinks; right by the lens the leaves thin away */
var TREE_FS=[
  "vec2 tP=fwidth(vTuv.xy); float tE=0.004+tP.y, tV=clamp(vTuv.y,tE,1.0-tE)*0.5;",   /* tE: far off, the picture's small copies smear one half into the other, so stay clear of the seam */
  "vec4 tD=texture2D(uTreeTex, vec2(vTuv.x,tV));",
  "tP*=vec2(1024.0,512.0); float tCut=clamp(0.5-0.07*log2(max(max(tP.x,tP.y),1.0)),0.24,0.5)+0.5*(1.0-smoothstep(5.0,16.0,vTd));",
  "if(tD.r<tCut) discard;"].join("\n");
/* what both materials share: the card turned to the viewer, and the empty parts of the picture cut away (map: more lines after the cut) */
function treeHook(m, key, map, more){
  m.extensions={derivatives:true};
  m.onBeforeCompile=function(sh){ sh.uniforms.uTreeTex=TREE_PIC.tex;
    sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aTree; "+TREE_VARY).replace("#include <begin_vertex>", TREE_VS);
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uTreeTex; "+TREE_VARY).replace("#include <map_fragment>", TREE_FS+map);
    if(more) more(sh); };
  m.customProgramCacheKey=function(){ return key; };
  return m;
}
function treeMat(){
  var m=new THREE.MeshStandardMaterial({roughness:1, metalness:0}); m.shadowSide=THREE.DoubleSide;
  return treeHook(m, "treeCard", "\nvec3 tL=texture2D(uTreeTex, vec2(vTuv.x, 0.5+tV)).rgb; diffuseColor.rgb=tL*tL*0.4;",   /* 0.4: GAIN in trees.py */
    function(sh){ sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>", ["#include <normal_fragment_begin>",
      "vec3 tN=vec3((tD.g*2.0-1.0)*vTuv.z, tD.b*2.0-1.0, 0.0); tN.z=sqrt(max(0.08,1.0-dot(tN,tN)));",
      "normal=normalize((viewMatrix*vec4(vTr*tN.x+vec3(0.0,tN.y,0.0)+vTf*tN.z,0.0)).xyz);"].join("\n")); });
}
function treeShadowMat(){ return treeHook(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}), "treeShadow", ""); }
/* plant a venue's trees: pts [[x, z, size, ground]], size 3 to 7 (a tree stands about 2.5 times that in metres); one draw. mix: which kinds, if not TREE_MIX */
function sceneTrees(S, pts, rng, shadow, mix){
  var n=pts.length, g=new THREE.PlaneGeometry(1,1), aT=new Float32Array(n*4), mm=new THREE.Matrix4(), cc=new THREE.Color(), bb=new THREE.Box3(), v=new THREE.Vector3(), top=0;
  if(!n) return null; treePic();
  g.attributes.position.array.fill(0);
  var im=new THREE.InstancedMesh(g, treeMat(), n);
  pts.forEach(function(p,q){
    var patch=Math.floor(p[0]/70)*7.3+Math.floor(p[1]/70)*3.1, own=rng(q*5.7+0.4)<0.35, k=(mix=mix||TREE_MIX)[Math.floor(rng(own?q*2.3+0.9:patch+0.2)*0.9999*mix.length)], C=TREE_CELLS[k];
    var h=p[2]*2.5*(k===2?0.82:1)*(0.88+0.24*rng(q*3.1+0.6))*C[2], w=h*C[1]/512, a=C[0]/1024, b=(C[0]+C[1])/1024, flip=rng(q*7.9+0.1)<0.5;
    aT[q*4]=flip?b:a; aT[q*4+1]=flip?a:b; aT[q*4+2]=w; aT[q*4+3]=h; top=Math.max(top,h);
    im.setMatrixAt(q, mm.makeTranslation(p[0], (p[3]||0)-0.12, p[1])); bb.expandByPoint(v.set(p[0],p[3]||0,p[1]));
    var l=0.82+0.36*rng(q*1.9+0.3), y=(rng(q*4.3+0.8)-0.5)*0.22; im.setColorAt(q, cc.setRGB(l*(1+y), l, l*(1-y))); });   /* no two the same green: lighter, darker, a touch yellower or bluer */
  g.setAttribute("aTree", new THREE.InstancedBufferAttribute(aT,4));
  bb.max.y+=top; bb.expandByScalar(6); g.boundingSphere=bb.getBoundingSphere(new THREE.Sphere()); im.frustumCulled=true;
  im.receiveShadow=false; im.castShadow=!!shadow; if(shadow) im.customDepthMaterial=treeShadowMat();
  im.name="trees"; S.add(im); return im;
}
/* a shelterbelt round a venue: n planting spots on an oval, each a short staggered row of one to five trees, some spots left open */
function treeRing(cx, cz, rx, rz, deep, n, rng){
  var pts=[], s, j;
  for(s=0;s<n;s++){ if(rng(s*2.7+0.5)<0.16) continue; var a=s/n*TAU, k=1+rng(s)*deep, m=1+Math.floor(rng(s*1.3+4)*5), tx=-Math.sin(a), tz=Math.cos(a);
    for(j=0;j<m;j++){ var al=(j-(m-1)/2)*(4.2+rng(s+j*9)*2.2), out=1+((j%2)*5+rng(s*3+j)*3)/Math.max(rx,rz);
      pts.push([cx+Math.cos(a)*rx*k*out+tx*al, cz+Math.sin(a)*rz*k*out+tz*al, 4+rng(s*5+j*3)*2.6]); } }
  return pts;
}
