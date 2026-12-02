/* ===========================================================================
   JACKPINE 500 SCENE — the test track in the jack pines the view cuts to while ENGINE_VIS.setRaid({on:true, ...}) is fed
   every frame (app/raid-run.js). The sim runs far faster than real time, so the view never follows it live: it plays
   clips out of the sim's pose log (the last 2.5 s, at true speed), a new TV shot each clip, and when something breaks it
   replays the last seconds in slow motion closing in on the broken corner (Bump Stop's track view, made PEW's own).
   Units metres. Each clip has its own world: +x along the road from the clip's first pose (x 0 = clip[0].distance), the
   left of the road at -z (the camera side; trees keep clear of it). The road strip is rebuilt per clip from the sim's own
   left and right wheel-track heights, so the washboard the wheels ride is the washboard on screen.
   With `stage` on (a raid's stage, app/raid-day.js) the clips come from a long stage instead: no start arch and no section
   boards, just the road through the trees.
   With `winter` on (a winter raid, since 1.76.152.0) the forest floor is snow, the road packed snow or (ground "ice") a
   ploughed ice road between snowbanks, the trees carry snow, the light is colder and the tyres throw snow, not dust.
   The stats it returns count the bump-stop hits and breaks it has shown (thumps, brks), so the app can sound them (1.76.154.0).
   The trucks are vis/raid-truck.js.
   ==========================================================================*/
var RAID_COLS=13, RAID_ROWS_MAX=2600, RAID_SHOTS=["side","trackside","chase","wheel","high"];
var RAID_GLSL_GROUND=[
  "uniform float uTrk; uniform float uSnow; uniform float uIce;",
  "vec3 stripSurf(vec3 w, out float rough){",
  "  vec2 p=w.xz; float az=abs(p.y);",
  "  float d=length(p-cameraPosition.xz), fine=1.0-smoothstep(15.0,90.0,d);",
  /* the forest floor: moss and crowberry, drifts of dry needles, pale lichen patches */
  "  vec3 moss=vec3(0.10,0.13,0.06)*(0.8+0.35*sn(p*0.07))*(0.85+0.3*sn(p*1.7)*fine);",
  "  moss*=bkGrass(p,0.5);",
  "  float ndl=smoothstep(0.45,0.75,sn(p*0.11+5.0)); moss=mix(moss,vec3(0.22,0.15,0.09)*(0.8+0.3*sn(p*2.3)),ndl*0.6);",
  "  float lich=smoothstep(0.7,0.86,sn(p*0.33+9.0)); moss=mix(moss,vec3(0.36,0.37,0.31),lich*0.3);",
  /* the gravel road: packed wheel tracks, a loose windrow at each edge */
  "  vec3 grav=vec3(0.37,0.32,0.26)*(0.82+0.3*sn(p*0.6))+vec3(0.05)*(sn(p*7.0)-0.5)*fine;",
  "  float trk=exp(-pow((abs(az-uTrk))/0.34,2.0)); grav=mix(grav,grav*0.74,trk*0.8);",
  "  float berm=smoothstep(2.2,2.7,az)*(1.0-smoothstep(2.9,3.4,az)); grav=mix(grav,grav*1.12+vec3(0.02),berm*0.5);",
  "  grav*=bkDirt(p,0.6);",
  "  float road=1.0-smoothstep(3.2,3.9,az);",
  "  vec3 c=mix(moss,grav,road); float rg=mix(0.97,0.9,road);",
  /* winter: snow off the road, a packed-snow road with grey wheel tracks, or glassy blue-black lake ice with white cracks */
  "  if(uSnow>0.5){",
  "    vec3 sw=vec3(0.84,0.87,0.91)*(0.92+0.1*sn(p*0.05))*(0.95+0.07*sn(p*3.1)*fine);",
  "    sw=mix(sw,sw*vec3(0.86,0.92,1.0),smoothstep(0.4,0.8,sn(p*0.21+3.0))*0.45);",
  "    vec3 pk=vec3(0.74,0.75,0.77)*(0.9+0.1*sn(p*0.7)); pk=mix(pk,vec3(0.52,0.51,0.50),trk*0.6);",
  "    vec3 ic=vec3(0.13,0.21,0.27)*(0.8+0.35*sn(p*0.09)); float crk=smoothstep(0.9,0.97,sn(p*vec2(0.8,2.6)+1.7));",
  "    ic=mix(ic,vec3(0.72,0.8,0.86),crk*0.7+0.12*smoothstep(0.5,0.9,sn(p*0.4))); ic=mix(ic,pk,smoothstep(2.5,3.2,az));",
  "    c=mix(sw,mix(pk,ic,uIce),road); rg=mix(0.8,mix(0.72,0.18,uIce),road);",
  "  }",
  "#if STRIP_TIER>=1",
  "  float gh, dh; vec3 gm=sfGrassFx(p,gh), dm=sfDirtFx(p,0.45,dh); c*=mix(mix(gm,dm,road),vec3(1.0),uSnow*0.8); gH=mix(gh,dh,road)*(1.0-0.7*uSnow); gHK=1.0;",
  "#endif",
  "  rough=rg;",
  "  return c;",
  "}"].join("\n");
/* the banner on the start arch and the roadbook boards at each section's start (one canvas) */
function raidAtlas(){
  var c=newCanvas(1024,256), x=c.getContext("2d"), F="'Chakra Petch','Arial Narrow',Arial,sans-serif";
  x.fillStyle="#141413"; x.fillRect(0,0,1024,96); x.fillStyle="#d97757"; x.fillRect(0,88,1024,8);
  x.textAlign="center"; x.textBaseline="middle"; x.font="700 54px "+F; x.fillStyle="#faf9f5"; x.fillText("JACKPINE 500 · TEST TRACK", 512, 46, 980);
  function board(x0, word, n){ x.fillStyle="#f4f1e8"; x.fillRect(x0,104,500,148); x.strokeStyle="#141413"; x.lineWidth=8; x.strokeRect(x0+4,108,492,140);
    x.fillStyle="#141413"; x.font="700 44px "+F; x.fillText(word, x0+300, 160, 360); x.font="700 26px "+F; x.fillStyle="#a8482a"; x.fillText(n, x0+300, 210, 360);
    /* a tulip: the road arrow over a ripple or a rock */
    x.strokeStyle="#141413"; x.lineWidth=10; x.beginPath(); x.moveTo(x0+70,236); x.lineTo(x0+70,140); x.stroke();
    x.beginPath(); x.moveTo(x0+48,150); x.lineTo(x0+70,120); x.lineTo(x0+92,150); x.closePath(); x.fillStyle="#141413"; x.fill(); }
  board(0, "WASHBOARD", "0.6 km · stay off the brakes"); board(512, "ROUGH GRAVEL", "1.2 km · rocks and holes");
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=MAXANISO; return t;
}
var RAID_UV={ ban:[0,1-96/256,1,1], sign:[[0,0,500/1024,1-104/256],[512/1024,0,1012/1024,1-104/256]] };
function raidUvPlane(w, h, r){ var g=new THREE.PlaneGeometry(w,h), uv=g.attributes.uv; for(var q=0;q<uv.count;q++) uv.setXY(q, r[0]+uv.getX(q)*(r[2]-r[0]), r[1]+uv.getY(q)*(r[3]-r[1])); return g; }
function buildRaidScene(){
  var S3=new THREE.Scene(); RAID.scene=S3; RAID.tier=GFX;
  var lite=(GFX==="lite"), M=RAID.mats, i;
  var rng=function(s){ var t=Math.sin(s*127.1+3.7)*43758.5453; return t-Math.floor(t); };
  var hemi=new THREE.HemisphereLight(0xcfdcf0, 0x4a4a30, 0.22); S3.add(hemi); RAID.hemi=hemi;
  var sun=new THREE.DirectionalLight(0xffe6c4, 1.4); sun.shadow.mapSize.set(2048,2048);
  var shc=sun.shadow.camera; shc.left=-22; shc.right=22; shc.top=22; shc.bottom=-22; shc.near=1; shc.far=260; sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.03;
  S3.add(sun); S3.add(sun.target); RAID.sun=sun;
  var sky=new THREE.Mesh(new THREE.SphereGeometry(2600, 40, 20), stripSkyMat()); sky.frustumCulled=false; stripSkyLate(sky); S3.add(sky); RAID.sky=sky;
  sky.material.uniforms.uNight.value=0;
  S3.fog=new THREE.Fog(0xffffff, 110, 2300); RAID.fog=S3.fog;
  RAID.horLin=new THREE.Color(STRIP_HOR[0],STRIP_HOR[1],STRIP_HOR[2]); RAID.sunDir=STRIP_SUN_DAY;
  var uTrk={value:0.82}, uSnow={value:0}, uIce={value:0}; M.ground=stripSurfMat(RAID_GLSL_GROUND, {vertexColors:false}, {uTrk:uTrk, uSnow:uSnow, uIce:uIce}); M.ground.userData.uTrk=uTrk; M.ground.userData.uSnow=uSnow; M.ground.userData.uIce=uIce; M.ground.customProgramCacheKey=function(){ return "raid_ground"; };
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), M.ground); ground.rotation.x=-PI/2; ground.position.set(100,-0.3,0); ground.receiveShadow=true; S3.add(ground); RAID.ground=ground;
  /* the road strip: rows along x, RAID_COLS across, heights from the sim's tracks (raidRoadBuild) */
  var pos=new Float32Array(RAID_ROWS_MAX*RAID_COLS*3), idx=new Uint32Array((RAID_ROWS_MAX-1)*(RAID_COLS-1)*6), n=0, r, c;
  for(r=0;r<RAID_ROWS_MAX-1;r++) for(c=0;c<RAID_COLS-1;c++){ var a0=r*RAID_COLS+c, b0=a0+RAID_COLS; idx[n++]=a0; idx[n++]=a0+1; idx[n++]=b0; idx[n++]=b0; idx[n++]=a0+1; idx[n++]=b0+1; }
  var rg=new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos,3)); rg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(pos.length),3)); rg.setIndex(new THREE.BufferAttribute(idx,1));
  rg.setDrawRange(0,0); rg.boundingSphere=new THREE.Sphere(new THREE.Vector3(100,0,0), 400);
  var road=new THREE.Mesh(rg, M.ground); road.receiveShadow=true; road.frustumCulled=false; S3.add(road); RAID.road=road;
  /* the far treeline all round: a ring of dark, ragged forest under the haze */
  (function(){ var seg=140, R0=1500, pp=[], col=[], ix=[], c1=sc(0x1d2a1a), c2=sc(0x2c3a28);
    for(var s=0;s<=seg;s++){ var a=s/seg*TAU, hgt=Math.max(8, 20+14*Math.sin(a*3.0+1.4)+9*Math.sin(a*13.0+0.4)*Math.sin(a*5.0)+5*Math.sin(a*41.0));
      pp.push(100+Math.cos(a)*(R0-400),-0.4,Math.sin(a)*(R0-400), 100+Math.cos(a)*R0,hgt,Math.sin(a)*R0, 100+Math.cos(a)*(R0+300),hgt*0.7,Math.sin(a)*(R0+300)); col.push(c1.r,c1.g,c1.b, c2.r,c2.g,c2.b, c2.r,c2.g,c2.b); }
    for(s=0;s<seg;s++){ var p0=s*3, q0=(s+1)*3; ix.push(p0,q0,p0+1, q0,q0+1,p0+1, p0+1,q0+1,p0+2, q0+1,q0+2,p0+2); }
    var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pp,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); g.setIndex(ix); g.computeVertexNormals();
    var hm=new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors:true, roughness:1, side:THREE.DoubleSide})); hm.frustumCulled=false; S3.add(hm); })();
  /* jack pines, black spruce and a few birches: one field, shifted per clip and re-placed per class (raidTrees) */
  var nT=lite?240:560;
  M.trunk=new THREE.MeshStandardMaterial({roughness:0.95}); M.crown=new THREE.MeshStandardMaterial({roughness:1, flatShading:true});
  RAID.trees={ n:nT, trunk:new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5,0.5,1,lite?5:7,1,true).translate(0,0.5,0), M.trunk, nT),
    crown:new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0), M.crown, nT*3), cone:new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,lite?6:8,1).translate(0,0.5,0), M.crown, nT),
    clear:-1, group:new THREE.Group() };
  ["trunk","crown","cone"].forEach(function(k){ var im=RAID.trees[k]; im.castShadow=!lite; im.receiveShadow=true; RAID.trees.group.add(im); });
  S3.add(RAID.trees.group);
  /* the start arch, the section boards, distance posts every 100 m */
  M.sign=new THREE.MeshStandardMaterial({map:raidAtlas(), roughness:0.7});
  M.post=new THREE.MeshStandardMaterial({color:sc(0x8d9296), roughness:0.5, metalness:0.6});
  M.white=new THREE.MeshStandardMaterial({color:sc(0xe9e6dc), roughness:0.6});
  M.clay=new THREE.MeshStandardMaterial({color:sc(0xd97757), roughness:0.5});
  var arch=new THREE.Group(), pg=new THREE.CylinderGeometry(0.16,0.18,1,10);
  for(i=-1;i<=1;i+=2){ var po=new THREE.Mesh(pg, M.post); po.scale.set(1,5.6,1); po.position.set(0,2.8,i*4.6); po.castShadow=!lite; arch.add(po);
    var ft=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.3,0.7), M.post); ft.position.set(0,0.0,i*4.6); arch.add(ft); }
  var beam=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.3,9.6), M.post); beam.position.set(0,5.6,0); arch.add(beam);
  var ban=new THREE.Mesh(raidUvPlane(8.6, 0.84, RAID_UV.ban), M.sign); ban.position.set(-0.22,5.0,0); ban.rotation.y=-PI/2; arch.add(ban);
  var ban2=new THREE.Mesh(raidUvPlane(8.6, 0.84, RAID_UV.ban), M.sign); ban2.position.set(0.22,5.0,0); ban2.rotation.y=PI/2; arch.add(ban2);
  for(i=0;i<8;i++){ var fl=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.34), i%2?M.white:M.clay); fl.material.side=THREE.DoubleSide; fl.position.set(0,5.25,-4.1+i*1.17); fl.rotation.y=PI/2; arch.add(fl); }
  arch.visible=false; S3.add(arch); RAID.arch=arch;
  RAID.signs=[0,1].map(function(k){ var sg=new THREE.Group(), p1=new THREE.Mesh(pg, M.post); p1.scale.set(0.5,1.8,0.5); p1.position.set(0,0.9,-0.55); sg.add(p1);
    var p2=p1.clone(); p2.position.z=0.55; sg.add(p2); var bd=new THREE.Mesh(raidUvPlane(1.5,0.44,RAID_UV.sign[k]), M.sign); bd.position.set(-0.04,1.75,0); bd.rotation.y=-PI/2; sg.add(bd);
    sg.visible=false; S3.add(sg); return sg; });
  RAID.posts=new THREE.InstancedMesh(new THREE.BoxGeometry(0.12,1,0.12).translate(0,0.5,0), M.white, 8); RAID.posts.castShadow=!lite; RAID.posts.frustumCulled=false; S3.add(RAID.posts);
  RAID.postTops=new THREE.InstancedMesh(new THREE.BoxGeometry(0.13,0.22,0.13).translate(0,1.0,0), M.clay, 8); RAID.postTops.frustumCulled=false; S3.add(RAID.postTops);
  /* dust off the tyres and smoke off a hot damper */
  RAID.fx=new StripFx(lite?260:700, "smoke", stripPuffTex(), {flip:1}); S3.add(RAID.fx.mesh);
  RAID.fx.mat.uniforms.uFogN.value=S3.fog.near; RAID.fx.mat.uniforms.uFogF.value=S3.fog.far;
  S3.environment=stripEnv(false);
  RAID.cam=new THREE.PerspectiveCamera(42, 1, 0.25, 3600); RAID.built=true;
  raidTierSync(true);
}
/* the tier: shadows off on Lite, a bigger map on Ultra */
function raidTierSync(force){
  if(!force && RAID.tier===GFX) return; var lite=GFX==="lite"; RAID.tier=GFX;
  RAID.sun.castShadow=!lite; if(RAID.sun.shadow.map){ RAID.sun.shadow.map.dispose(); RAID.sun.shadow.map=null; } if(!lite) ultraShadow(RAID.sun, 2048);
  RAID.curKey="";   /* the truck's detail follows the tier */
}
/* the trees: a deterministic field from x -90 to 330; the camera side keeps a lane clear (wider for a longer truck) */
function raidTrees(clear){
  var T=RAID.trees, win=!!RAID.winter; if(T.clear===clear&&T.win===win) return; T.clear=clear; T.win=win;
  var rng=function(s){ var t=Math.sin(s*91.7+1.3)*43758.5453; return t-Math.floor(t); }, M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), P=new THREE.Vector3(), S=new THREE.Vector3(), C=new THREE.Color(), E=new THREE.Euler();
  var nc=0, nk=0;
  for(var i=0;i<T.n;i++){ var right=i%2===0, x=-90+rng(i)*420, dz=rng(i+0.37), z=right?5.6+48*dz*dz:-(clear+42*dz*dz), kind=rng(i+0.71), H=7+rng(i+0.13)*10, lean=(rng(i+0.9)-0.5)*0.08;
    if(!right && z>-clear) z=-clear;
    var birch=kind>0.9, spruce=!birch&&kind>0.55, tr=birch?0.13:spruce?0.12:0.16;
    E.set(lean,0,(rng(i+0.5)-0.5)*0.08); Q.setFromEuler(E); P.set(x,-0.3,z); S.set(tr*2, H, tr*2); M4.compose(P,Q,S); T.trunk.setMatrixAt(i,M4);
    C.set(birch?0xd9d6cc:0x4a3a2c).convertSRGBToLinear(); T.trunk.setColorAt(i,C);
    if(spruce){ S.set(1.1+rng(i+3)*0.5, H*0.88, 1.1+rng(i+3)*0.5); P.set(x+lean*H*0.5,-0.3+H*0.14,z); M4.compose(P,Q,S); T.cone.setMatrixAt(nk,M4); C.setHSL(0.3,0.3,0.12+rng(i+4)*0.05); if(win) C.lerp(RAID_SNOWY, 0.3+rng(i+6)*0.2); C.convertSRGBToLinear(); T.cone.setColorAt(nk,C); nk++; }
    else for(var k=0;k<3;k++){ var cr=birch?1.3:(1.25+rng(i+k+5)*0.6)*(k===2?0.7:1), cy=-0.3+H*(k===0?0.93:k===1?0.8:0.68), ox=(rng(i+k*3.1)-0.5)*1.6, oz=(rng(i+k*4.7)-0.5)*1.6;
      S.set(cr, cr*(birch?1.3:0.62), cr); P.set(x+ox+lean*H, cy, z+oz); M4.compose(P,Q,S); T.crown.setMatrixAt(nc,M4);
      if(birch&&win){ S.multiplyScalar(0.8); M4.compose(P,Q,S); T.crown.setMatrixAt(nc,M4); C.set(0x6e625a); }   /* a bare birch in winter: a grey-brown tangle of twigs */
      else if(birch) C.setHSL(0.2,0.42,0.32+rng(i+k)*0.06); else { C.setHSL(0.26+rng(i+k)*0.05,0.3,0.15+rng(i+k+2)*0.06); if(win) C.lerp(RAID_SNOWY, 0.35+rng(i+k+8)*0.25); }
      C.convertSRGBToLinear(); T.crown.setColorAt(nc,C); nc++; } }
  T.crown.count=nc; T.cone.count=nk;
  ["trunk","crown","cone"].forEach(function(k){ var im=T[k]; im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true; instCull(im, 2); });
}
/* winter or summer for this clip: the ground's snow and ice, the light, the trees */
var RAID_SNOWY=new THREE.Color(0xdde4ea);
function raidSeason(o){
  var win=!!o.winter, U=RAID.mats.ground.userData; U.uIce.value=win&&o.ground==="ice"?1:0;
  if(RAID.winter===win) return; RAID.winter=win; U.uSnow.value=win?1:0;
  RAID.hemi.color.set(win?0xd8e4f4:0xcfdcf0); RAID.hemi.groundColor.set(win?0xb8c2cc:0x4a4a30); RAID.hemi.intensity=win?0.42:0.22;
  RAID.sun.color.set(win?0xfff1e0:0xffe6c4); RAID.sun.intensity=win?1.15:1.4;
  RAID.sunDir=win?new THREE.Vector3(0.55,0.32,-0.77).normalize():STRIP_SUN_DAY;   /* a low winter sun */
  RAID.exposure=win?0.76:0.9;   /* the snow is bright: a touch less exposure keeps it from burning out */
  if(RAID.trees.clear>=0){ var c=RAID.trees.clear; RAID.trees.clear=-1; raidTrees(c); }
}
/* the road pieces under a clip, as {off (run distance of the piece's profile origin), P (its profile)} oldest first */
function raidSegs(o, clip, ahead){
  var p0=clip[0], pl=clip[clip.length-1], lens=o.lens, n=lens.length, k=p0.piece, off=p0.distance-p0.x, lo=p0.distance-45, hi=pl.distance+ahead, segs=[], g;
  for(g=0; g<12 && off>lo; g++){ k=(k-1+n)%n; off-=lens[k]; }
  for(g=0; g<16 && off<hi; g++){ segs.push({off:off, P:o.road[k], k:k}); off+=lens[k]; k=(k+1)%n; }
  return segs;
}
/* a wheel track's height at run distance d (0 left, 1 right): the sim's own profile, read the way raidHeightAt reads it */
function raidHAt(segs, d, side){
  for(var i=segs.length-1;i>=0;i--){ var S=segs[i]; if(d<S.off && i>0) continue;
    var P=S.P, tr=side?P.right:P.left, f=(d-S.off)/P.step, last=tr.length-1; if(f<=0) return tr[0]; if(f>=last) return tr[last];
    var j=Math.floor(f); return tr[j]+(tr[j+1]-tr[j])*(f-j); }
  return 0;
}
/* the strip of road from x0 to x1 (clip coordinates): shoulders and ditches either side, each wheel track at its sim height,
   a crown between, the ditch edges sunk under the forest floor so no seam shows */
function raidRoadBuild(segs, x0, x1, hw){
  var g=RAID.road.geometry, pos=g.attributes.position.array, step=GFX==="lite"?0.15:0.1, rows=Math.min(RAID_ROWS_MAX, Math.floor((x1-x0)/step)+1), D0=RAID.D0, r, c;
  step=(x1-x0)/(rows-1);
  var Z=[-4.6,-3.4,-2.4,-hw-0.4,-hw,-hw+0.4,0,hw-0.4,hw,hw+0.4,2.4,3.4,4.6];
  for(r=0;r<rows;r++){ var x=x0+r*step, d=D0+x, hl=raidHAt(segs,d,0), hr=raidHAt(segs,d,1), av=(hl+hr)/2, o=r*RAID_COLS*3;
    var bank=RAID.winter?0.48+0.1*Math.sin(x*0.37)+0.06*Math.sin(x*1.3):0;   /* winter: a ploughed snowbank either side */
    var Y=[-0.36, -0.12+av*0.3+bank, av*0.6+0.03+bank*0.25, 0.6*hl+0.4*av, hl, 0.6*hl+0.4*av, av+0.02, 0.6*hr+0.4*av, hr, 0.6*hr+0.4*av, av*0.6+0.03+bank*0.25, -0.12+av*0.3+bank, -0.36];
    for(c=0;c<RAID_COLS;c++){ pos[o+c*3]=x; pos[o+c*3+1]=Y[c]; pos[o+c*3+2]=Z[c]; } }
  g.attributes.position.needsUpdate=true; g.setDrawRange(0, (rows-1)*(RAID_COLS-1)*6);
  g.computeVertexNormals();
  RAID.roadX=[x0,x1];
}
/* the start arch (lap distance 0, just ahead of a truck on the line), the section boards and the 100 m posts, placed per clip */
function raidPlaceProps(o, segs, x0, x1){
  var D0=RAID.D0, lap=o.lapLen||1800, arch=RAID.arch, U=RAID.cur.userData, ax=null, m, i;
  for(m=Math.floor((D0+x0)/lap)-1; m<=Math.ceil((D0+x1)/lap)+1; m++){ var xa=m*lap+U.a+U.b+2-D0; if(xa>x0+5&&xa<x1-5){ ax=xa; break; } }
  if(o.stage) ax=null;   /* a raid stage: no start arch and no test-track boards, only the 100 m posts */
  arch.visible=ax!=null; if(ax!=null){ var h=raidHAt(segs, D0+ax, 0)*0.5+raidHAt(segs, D0+ax, 1)*0.5; arch.position.set(ax, h, 0); }
  RAID.signs.forEach(function(sg){ sg.visible=false; });
  if(!o.stage) segs.forEach(function(S){ var xs=S.off+U.b-D0-12; if(xs>x0+3&&xs<x1-3&&S.k<RAID.signs.length){ var sg=RAID.signs[S.k]; sg.visible=true; sg.position.set(xs,-0.15,4.0); sg.rotation.y=0.25; } });
  var M4=new THREE.Matrix4(), n=0;
  for(m=Math.ceil((D0+x0)/100); m*100<=D0+x1 && n<8; m++){ var xp=m*100-D0; M4.makeTranslation(xp,-0.25,-3.9); RAID.posts.setMatrixAt(n,M4); RAID.postTops.setMatrixAt(n,M4); n++; }
  RAID.posts.count=RAID.postTops.count=n; RAID.posts.instanceMatrix.needsUpdate=RAID.postTops.instanceMatrix.needsUpdate=true;
}
/* the truck for this class and colour (rebuilt when either, the sizes or the tier change) */
function raidSetTruck(o){
  var d=o.dims||{}, key=[o.cls, o.color, d.a, d.b, d.track, d.rF, d.rR, d.solidF?1:0, d.solidR?1:0, d.bead?1:0, GFX].join("|");
  if(RAID.curKey===key && RAID.cur) return RAID.cur;
  if(RAID.cur){ RAID.scene.remove(RAID.cur); disposeTree(RAID.cur); }
  var V=raidTruck(o.cls, o.color!=null?o.color:(RAID_LOOK[o.cls]||RAID_LOOK.light4x4).col, d), U=V.userData;
  /* a soft contact shadow under the truck (the only shadow on Lite) */
  var bt=bogtBlobTex(), bl=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2), new THREE.MeshBasicMaterial({color:0, map:bt, transparent:true, opacity:GFX==="lite"?0.6:0.32, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
  bl.scale.set(U.len*1.12, 1, U.width*1.05); bl.position.x=(U.front+U.back)/2; bl.renderOrder=1; V.add(bl); U.blob=bl;
  RAID.scene.add(V); RAID.cur=V; RAID.curKey=key;
  raidTrees(Math.max(14, 2.2*U.len+5));
  return V;
}
/* a pose between log entries (50 a second) at sim time t */
var RAID_P={ z:0, pitch:0, roll:0, wheelZ:[0,0,0,0], distance:0, speed:0 };
function raidPoseAt(clip, t){
  var t0=clip[0].t, n=clip.length; if(n<2||t<=t0) return clip[0];
  var f=(t-t0)*50, i=Math.min(n-2, Math.floor(f)); while(i>0&&clip[i].t>t) i--; while(i<n-2&&clip[i+1].t<t) i++;
  var A=clip[i], B=clip[i+1], k=clamp((t-A.t)/Math.max(1e-6,B.t-A.t),0,1), P=RAID_P;
  P.z=lerp(A.z,B.z,k); P.pitch=lerp(A.pitch,B.pitch,k); P.roll=lerp(A.roll,B.roll,k); P.distance=lerp(A.distance,B.distance,k); P.speed=lerp(A.speed,B.speed,k);
  for(var j=0;j<4;j++) P.wheelZ[j]=lerp(A.wheelZ[j],B.wheelZ[j],k);
  return P;
}
/* a new clip: its world, its road, its props, its shot */
function raidTakeClip(o){
  var clip=o.clip, V=RAID.cur, U=V.userData, last=clip[clip.length-1];
  RAID.clip=clip; RAID.clipId=o.clipId; RAID.ct=clip[0].t; RAID.D0=clip[0].distance; RAID.want=false; RAID.endSent=false; RAID.coast=null; RAID.prevD=null;
  RAID.focus=o.focus||null; RAID.rate=o.rate>0?+o.rate:1; RAID.brkOn=false; raidTruckBreak(V, null);
  var ahead=o.coast?115:70, segs=raidSegs(o, clip, ahead); RAID.segs=segs;
  var x0=-40, x1=last.distance-RAID.D0+ahead; raidRoadBuild(segs, x0, x1, U.hw);
  raidPlaceProps(o, segs, x0, x1);
  RAID.trees.group.position.x=-((Math.floor(RAID.D0/37)*13.7)%40);
  RAID.fx.clear(); RAID.comp=[0,0,0,0];
  /* the shot: the stage, the slow-motion close-up on a break, the finish, else the next in the cycle */
  var s;
  if(clip.length<2) s="stage";
  else if(RAID.focus) s="focus";
  else if(o.coast){ s="finish"; RAID.fixX=last.distance-RAID.D0+last.speed*last.speed/(2*RAID_BRAKE)+U.front+3; }
  else { s=RAID_SHOTS[RAID.cycle++%RAID_SHOTS.length]; if(s==="trackside"){ var mid=clip[Math.floor(clip.length*0.66)]; RAID.fixX=mid.distance-RAID.D0+U.front+3; } }
  RAID.shot=null; sceneCut(RAID, s); RAID.orbit=0;
}
var RAID_BRAKE=8;   /* m/s²: the truck pulling up after the last lap (RAID_VIEW.brake in app/raid-run.js) */
/* after the last pose of a finish clip: roll on and brake to a stop on the road */
function raidCoast(dt){
  var C=RAID.coast, U=RAID.cur.userData, segs=RAID.segs, P=RAID_P, i;
  C.v=Math.max(0, C.v-RAID_BRAKE*dt); C.d+=C.v*dt; C.k=Math.min(1, C.k+dt*2);
  var cx=[U.a,U.a,-U.b,-U.b], w=[0,0,0,0];
  for(i=0;i<4;i++) w[i]=raidHAt(segs, C.d+cx[i], i%2);
  var z=(w[0]+w[1]+w[2]+w[3])/4, pitch=((w[0]+w[1])-(w[2]+w[3]))/2/(U.a+U.b)+(C.v>0.1?0.012:0)*C.k, roll=((w[0]+w[2])-(w[1]+w[3]))/2/(2*U.hw);
  P.distance=C.d; P.speed=C.v; P.z=lerp(C.p0.z,z,C.k); P.pitch=lerp(C.p0.pitch,pitch,C.k); P.roll=lerp(C.p0.roll,roll,C.k);
  for(i=0;i<4;i++) P.wheelZ[i]=lerp(C.p0.wheelZ[i], w[i], C.k);
  return P;
}
function raidUpdate(o, dt){
  raidTierSync(false); raidSeason(o);
  var V=raidSetTruck(o), U=V.userData;
  if(o.clip && o.clip.length && o.clipId!==RAID.clipId) raidTakeClip(o);
  if(!RAID.clip) return;
  RAID.t+=dt; var clip=RAID.clip, tEnd=clip[clip.length-1].t, P;
  if(RAID.coast) P=raidCoast(dt);
  else {
    RAID.ct+=dt*RAID.rate;
    if(RAID.ct>=tEnd){ RAID.ct=tEnd;
      if(!RAID.endSent){ RAID.endSent=true; if(RAID.focus) RAID.ends++; else if(o.coast&&clip.length>1){ var L=clip[clip.length-1]; RAID.coast={v:L.speed, d:L.distance, k:0, p0:{z:L.z, pitch:L.pitch, roll:L.roll, wheelZ:L.wheelZ.slice()}}; } else RAID.want=true; } }
    P=raidPoseAt(clip, RAID.ct);
  }
  /* the break shows from the replay's last pose on */
  if(RAID.focus && !RAID.brkOn && RAID.ct>=tEnd-1e-6){ RAID.brkOn=true; RAID.brks=(RAID.brks||0)+1; raidTruckBreak(V, RAID.focus); RAID.shake=CALM?0:0.5; raidBreakFx(V, RAID.focus, true); }
  var dd=RAID.prevD==null?0:P.distance-RAID.prevD; RAID.prevD=P.distance;
  V.position.set(P.distance-RAID.D0, 0, 0);
  raidTruckPose(V, P, dd/Math.max(0.2,(U.rF+U.rR)/2));
  V.updateMatrixWorld(true);
  if(U.blob){ var gy=(raidHAt(RAID.segs, P.distance, 0)+raidHAt(RAID.segs, P.distance, 1))/2; U.blob.position.y=gy+0.03; }
  raidEffects(o, dt, V, P, dd);
  raidDirect(o, dt, V, P);
  var c=RAID.camTgt; RAID.sun.position.copy(c).addScaledVector(RAID.sunDir, 120); RAID.sun.target.position.copy(c); RAID.sun.target.updateMatrixWorld();
}
var _rfA=new THREE.Vector3(), _rfB=new THREE.Vector3();
/* dust behind the tyres (more with speed), a puff where a corner hits its bump stop, smoke off a hot damper, the break's own burst */
function raidEffects(o, dt, V, P, dd){
  var U=V.userData, F=RAID.fx, lite=GFX==="lite", win=RAID.winter, v=Math.max(0,P.speed), slow=RAID.rate<0.9, rate=(lite?0.5:1.2)*v*dt*(slow?RAID.rate:1), i;
  var bump=o.dims&&o.dims.bump||[0.18,0.18], cx=[U.a,U.a,-U.b,-U.b];
  for(i=0;i<4;i++){ raidTruckHub(V, i, _rfA); var side=(i%2===0)?-1:1;
    if(i>=2 || v>12){ var n=rate*(i>=2?1:0.5); for(var k=0;k<4 && (n>=1||Math.random()<n); k++, n--)
      F.emit(_rfA.x-(i<2?0.3:0.5)*U.rR, _rfA.y-U.rR*0.75, _rfA.z+side*0.1, v*0.12*(Math.random()-0.2), 0.4+Math.random()*0.6, side*(0.3+Math.random()*0.6), 1.6+Math.random()*1.6, 0.6+U.rR, 2.6+U.rR*3, win?0.9:0.6, win?0.92:0.53, win?0.95:0.42, win?(o.ground==="ice"?0.12:0.3):0.34, {drag:1.1, buoy:0.25}); }
    /* a corner squashed to its bump stop kicks up a puff and jolts the camera */
    var comp=P.wheelZ[i]-(P.z+cx[i]*P.pitch+(-side)*U.hw*P.roll), lim=bump[i<2?0:1]*0.86;
    if(comp>lim && RAID.comp[i]<=lim && dd>0){ for(var q=0;q<(lite?3:7);q++) F.emit(_rfA.x+(Math.random()-0.5)*0.6, _rfA.y-U.rR*0.8, _rfA.z+(Math.random()-0.5)*0.5, (Math.random()-0.5)*1.5, 0.8+Math.random(), side*(0.5+Math.random()), 1.4, 0.5, 2.4, 0.58, 0.51, 0.4, 0.5, {drag:1.4, buoy:0.2}); RAID.shake=Math.max(RAID.shake, CALM?0:0.18); RAID.thumps=(RAID.thumps||0)+1; }
    RAID.comp[i]=comp;
    var hot=o.hot?+o.hot[i]||0:0, fade=RAID.brkOn&&RAID.focus.kind==="fade"&&RAID.focus.corner===i;
    if((hot>0.92||fade) && Math.random()<(fade?0.9:0.25)*(lite?0.5:1)) F.emit(_rfA.x+0.1, _rfA.y+U.rR*0.6, _rfA.z-side*0.2, 0.2, 0.6+Math.random()*0.4, side*0.2, 2.2, 0.25, fade?1.8:1.0, 0.62, 0.63, 0.66, fade?0.55:0.25, {drag:0.8, buoy:0.5}); }
  F.step(dt, {x:0.4, y:0, z:0.6});
}
/* the moment it breaks: a burst at the corner (or under the middle for the frame) */
function raidBreakFx(V, B, first){
  var U=V.userData, F=RAID.fx, c=B.corner>=0?raidTruckHub(V, B.corner, _rfB):_rfB.set(V.position.x+(B.zone==="front"?U.a:B.zone==="rear"?-U.b:0), 0.4, 0), n=GFX==="lite"?8:18;
  for(var q=0;q<n;q++) F.emit(c.x+(Math.random()-0.5)*0.8, Math.max(0.1,c.y-0.3), c.z+(Math.random()-0.5)*0.8, (Math.random()-0.5)*2, 0.8+Math.random()*1.5, (Math.random()-0.5)*2, 2.2, 0.5, 3.2, 0.56, 0.5, 0.42, 0.55, {drag:1.2, buoy:0.3});
}
var _rcW=new THREE.Vector3(), _rcT=new THREE.Vector3(), _rcH=new THREE.Vector3();
function raidDirect(o, dt, V, P){
  var U=V.userData, L=U.len, R=Math.max(U.rF,U.rR), tx=V.position.x, s=RAID.shot, fov=42, k;
  RAID.shotT+=dt; RAID.cutT+=dt; var T=RAID.shotT;
  switch(s){
    case "stage": { var pu=1-0.1*Math.min(1,T/4); _rcW.set(tx+0.95*L*pu, 0.5*L+0.9, -1.75*L*pu); _rcT.set(tx+0.1*L, U.top*0.45, 0); fov=40; break; }
    case "side": _rcW.set(tx+0.2*L, 0.9*R+0.35*L, -2.2*L); _rcT.set(tx+0.1*L, 1.7*R, 0); fov=40; break;
    case "chase": _rcW.set(tx-2.2*L, 0.65*L, -0.6*L); _rcT.set(tx+0.4*L, 1.4*R, 0); fov=44; break;
    case "wheel": _rcW.set(tx+U.a+6.5*R, 1.7*R, -U.hw-8.5*R); _rcT.set(tx+U.a, 1.1*R, -U.hw); fov=34; break;
    case "high": _rcW.set(tx-0.4*L, 1.6*L, -1.5*L); _rcT.set(tx+0.3*L, 0.5, 0); fov=42; break;
    case "trackside": case "finish": _rcW.set(RAID.fixX, 1.25+0.12*L, -(U.hw+2.6+0.35*L)); _rcT.set(tx+0.15*L, 1.1*R+0.25, 0); fov=s==="finish"?36:38; break;
    case "focus": {
      var B=RAID.focus, clip=RAID.clip, prog=clamp((RAID.ct-clip[0].t)/Math.max(0.01,clip[clip.length-1].t-clip[0].t),0,1);
      if(B.corner>=0) raidTruckHub(V, B.corner, _rcH); else _rcH.set(tx+(B.zone==="front"?U.a:B.zone==="rear"?-U.b:0), 0.6, -U.hw);
      var out=(B.corner>=0&&B.corner%2===1)?1:-1;
      if(RAID.brkOn) RAID.orbit+=dt*(CALM?0:0.12);
      /* the right side has the trees: a closer, more frontal close-up there */
      var oa=RAID.orbit*out, bx=(out>0?6.2:4.6)*R, bz=out*(out>0?4.4:7.8)*R, ca=Math.cos(oa), sa=Math.sin(oa);
      _rcW.set(_rcH.x+bx*ca-bz*sa, _rcH.y+2.0*R, _rcH.z+bx*sa+bz*ca); _rcT.copy(_rcH);
      k=clamp(prog*1.25,0,1); k=k*k*(3-2*k);
      /* from the side shot to the corner by angle and distance round the truck's middle (past its nose), never through it */
      var sx=0.2*L, sz=-2.2*L, ex=_rcW.x-tx, ez=_rcW.z, aa=lerp(Math.atan2(sz,sx), Math.atan2(ez,ex), k), rr=lerp(Math.sqrt(sx*sx+sz*sz), Math.sqrt(ex*ex+ez*ez), k);
      _rcW.set(tx+Math.cos(aa)*rr, lerp(0.9*R+0.35*L, _rcW.y, k), Math.sin(aa)*rr); _rcT.lerpVectors(_rcH.set(tx+0.1*L, 1.7*R, 0), _rcT, k);
      fov=lerp(40, 34, k); break; }
    default: _rcW.set(tx+0.2*L, 0.9*R+0.35*L, -2.2*L); _rcT.set(tx, R, 0);
  }
  /* a tall phone view is narrow: the shots that ride with the truck stand further back so it still fits across */
  if(s!=="trackside"&&s!=="finish"){ var fit=clamp(0.9/Math.max(0.3,RAID.cam.aspect),1,1.7); if(fit>1){ _rcW.sub(_rcT).multiplyScalar(fit).add(_rcT); } }
  if(RAID.snap){ RAID.fov=fov; RAID.snap=false; RAID.camTgt.copy(_rcT); RAID.camPos.copy(_rcW); }
  else { RAID.fov+=(fov-RAID.fov)*(1-Math.exp(-6*dt)); RAID.camPos.copy(_rcW); RAID.camTgt.lerp(_rcT, s==="trackside"||s==="finish"?1-Math.exp(-10*dt):1); }
  RAID.shake*=Math.exp(-dt*4); var sh=CALM?0:RAID.shake; if(sh>0.002){ RAID.camPos.x+=(Math.random()-0.5)*sh*0.3; RAID.camPos.y+=(Math.random()-0.5)*sh*0.3; }
  var cam=RAID.cam; cam.position.copy(RAID.camPos); cam.lookAt(RAID.camTgt); cam.fov=RAID.fov; cam.updateProjectionMatrix(); bandLens(cam);
}
function raidComposer(){
  if(RAID.composer===false) return null;
  var sz=renderer.getSize(new THREE.Vector2()), pr=renderer.getPixelRatio(), C=ultraComposerKeep(RAID.composer);
  if(!C){ try{ C=ultraComposerMark(new THREE.EffectComposer(renderer, ultraRT())); C.addPass(ultraRenderPass(RAID.scene, RAID.cam, "raid"));
      var bp=new THREE.UnrealBloomPass(new THREE.Vector2(Math.max(1,sz.x*pr/2), Math.max(1,sz.y*pr/2)), 0.22, 0.4, 0.92); C.addPass(bp); RAID.bloom=bp;
      if(THREE.GammaCorrectionShader) C.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
      RAID.composer=C; RAID.cSize=""; }catch(e){ RAID.composer=false; return null; } }
  var key=sz.x+"x"+sz.y+"@"+pr; if(RAID.cSize!==key){ if(C.setPixelRatio) C.setPixelRatio(pr); C.setSize(sz.x, sz.y); RAID.cSize=key; }
  return C;
}
function raidRender(){
  var S3=RAID.scene, cam=RAID.cam; if(!S3||!cam) return;
  var C=(GFX!=="lite" && THREE.EffectComposer && THREE.UnrealBloomPass && THREE.RenderPass && THREE.ShaderPass) ? raidComposer() : null;
  if(C) S3.fog.color.copy(RAID.horLin); else S3.fog.color.copy(RAID.horLin).convertLinearToSRGB();
  RAID.sky.position.copy(cam.position);
  RAID.fx.mat.uniforms.uFog.value.copy(RAID.horLin);
  var ex=renderer.toneMappingExposure; renderer.toneMappingExposure=RAID.exposure;
  var inf=renderer.info, ar=inf.autoReset; inf.autoReset=false; inf.reset();
  if(C) C.render(); else renderer.render(S3, cam);
  RAID.stats={calls:inf.render.calls, tris:inf.render.triangles, tier:GFX, shot:RAID.shot, want:RAID.want, ends:RAID.ends, clipId:RAID.clipId, parts:RAID.fx.P.length}; inf.autoReset=ar;
  renderer.toneMappingExposure=ex;
}
function raidReset(){
  if(RAID.fx) RAID.fx.clear(); RAID.clip=null; RAID.clipId=-1; RAID.want=false; RAID.ends=0; RAID.coast=null; RAID.focus=null; RAID.brkOn=false;
  RAID.shot=null; RAID.shake=0; RAID.cycle=0; RAID.t=0; RAID.prevD=null; RAID.stats=null;
  if(RAID.cur) raidTruckBreak(RAID.cur, null);
}
