/* ===========================================================================
   8a. THE ROOMS: the garage (one file per bay size) and the test cell, modelled and lit in Blender (tools/blender/rooms.py).
   models/room-<name>.bin holds every wall, bench, tool and machine as shapes whose corners carry their paint and the light that
   falls on them, and tex/rl-<name>.jpg holds the light on the floor. So the whole room is a handful of draws with no lights to
   work out, on every tier, and it casts no shadows of its own (they are in the light already). The engine and its stand are
   still lit live: the floor darkens where the key light's shadow of them falls.
   A part of the file has a group name: "base" and "wall" always show, a machine only once it is owned (roomShow), and the drums
   and the hoist make way for the machine that takes their place.
   ==========================================================================*/
var ROOM={ got:{}, light:{}, mats:null, floors:{}, U:{ gain:{value:new THREE.Color(1,1,1)}, glow:{value:3.2}, fp:{value:new THREE.Vector3()}, fc:{value:new THREE.Color(0)}, tile:{value:null} } };
var ROOM_LIGHT={ shop:4.4, cell:0.9, trophy:1.75 };                    /* how bright the baked light is shown (it is stored as 0 to 6, LIGHT_MAX in rooms.py) */

/* the file: gzip of a line of JSON, then each part's corners and triangles, every number the difference from the one before */
function roomParse(buf){
  var b=new Uint8Array(buf), at=b.indexOf(10)+1, h=JSON.parse(new TextDecoder().decode(b.subarray(0, at))), i, k;
  var pal=h.pal.map(function(p){ return [0,1,2].map(function(c){ var s=p[c]/255; return Math.round(Math.sqrt(s<=0.04045?s/12.92:Math.pow((s+0.055)/1.055,2.4))*255); })
    .concat([p[5] ? 128+Math.round(p[5]*0.498) : Math.round(p[3]*0.498), p[4]]); });     /* paint as a square root, then roughness (lower half) or glow (upper half), then metal */
  function i16(n){ var v=new Int16Array(buf.slice(at, at+n*2)); at+=n*2; return v; }
  return { h:h, parts:h.parts.map(function(p){
    var n=p.v, d=i16(n*3), nr=new Int8Array(buf, at, n*3), l=b.subarray(at+n*3, at+n*6), id=b.subarray(at+n*6, at+n*7);
    at+=n*7;
    var P=new Float32Array(n*3), N=new Int8Array(n*4), C=new Uint8Array(n*4), L=new Uint8Array(n*4), a, c;
    for(k=0;k<3;k++) for(a=0,c=0,i=0;i<n;i++){ a+=d[k*n+i]; c=(c+l[k*n+i])&255; P[i*3+k]=a/256; N[i*4+k]=nr[k*n+i]; L[i*4+k]=c; }
    for(i=0;i<n;i++){ var q=pal[id[i]]; C[i*4]=q[0]; C[i*4+1]=q[1]; C[i*4+2]=q[2]; C[i*4+3]=q[3]; L[i*4+3]=q[4]; }
    var m=p.t*3, T=n>65535?new Uint32Array(m):new Uint16Array(m), w=p.w;                  /* a triangle's bytes are kept low bytes first, then high */
    for(a=0,i=0;i<m;i++){ for(c=0,k=0;k<w;k++) c|=b[at+k*m+i]<<(8*k); a+=w===2?(c<<16>>16):c; T[i]=a; }
    at+=m*w;
    var g=new THREE.BufferGeometry(); g.__cached=true;                                    /* disposeTree keeps it for the next build */
    g.setAttribute("position", new THREE.BufferAttribute(P,3)); g.setAttribute("normal", new THREE.BufferAttribute(N,4,true));
    g.setAttribute("aCol", new THREE.BufferAttribute(C,4,true)); g.setAttribute("aLit", new THREE.BufferAttribute(L,4,true));
    g.setIndex(new THREE.BufferAttribute(T,1)); g.computeBoundingSphere();
    return {g:p.g, geo:g};
  }) };
}
/* fetches a room once; cb gets it, or nothing (an old browser that can't unpack it, no network) */
function roomLoad(name, cb){
  var c=ROOM.got[name];
  if(c && c.parts){ cb(c); return; }
  if(c){ c.wait.push(cb); return; }
  c=ROOM.got[name]={wait:[cb]};
  function done(r){ ROOM.got[name]=r; c.wait.forEach(function(f){ f(r); }); }
  if(typeof DecompressionStream==="undefined"){ done(null); return; }
  fetch("models/room-"+name+".bin").then(function(r){ if(!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); })
    .then(function(buf){ done(roomParse(buf)); }, function(){ done(null); })
    .catch(function(e){ if(typeof console!=="undefined") console.warn("room", e); });
}
/* calls cb once, when the rooms asked for so far are here or ms have gone by */
function roomReady(cb, ms){
  var n=1, once=function(){ if(cb){ var f=cb; cb=null; f(); } }, one=function(){ if(!--n) once(); };
  for(var k in ROOM.got){ var c=ROOM.got[k]; if(c && c.wait){ n++; c.wait.push(one); } }
  one(); setTimeout(once, ms);
}
/* the shared part of both shaders: the baked light in, no lights worked out, the room picture's reflection dimmed where little light falls */
var ROOM_GLSL={
  lit:"GeometricContext geometry; geometry.position=-vViewPosition; geometry.normal=normal; geometry.viewDir=normalize(vViewPosition);\n"+
      "vec3 radiance=vec3(0.0), clearcoatRadiance=vec3(0.0), iblIrradiance=vec3(0.0);\n",
  maps:"#ifdef USE_ENVMAP\n  radiance+=getLightProbeIndirectRadiance(geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel)*clamp(dot(rl,vec3(0.45)),0.12,1.0);\n#endif\n"+
      "vec3 irradiance=rl*PI;"
};
function roomMats(){
  if(ROOM.mats) return ROOM.mats;
  function make(wall){
    var m=new THREE.MeshStandardMaterial({color:0xffffff, roughness:1, metalness:1, envMapIntensity:0.8});
    m.onBeforeCompile=function(sh){
      for(var k in ROOM.U) sh.uniforms["r_"+k]=ROOM.U[k];
      sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aCol, aLit; varying vec4 vCol, vLit; varying vec3 vWp, vWn;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCol=aCol; vLit=aLit; vWp=position; vWn=normal;");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vCol, vLit; varying vec3 vWp, vWn; uniform vec3 r_gain; uniform float r_glow; uniform vec3 r_fp, r_fc; uniform sampler2D r_tile;")
        .replace("#include <map_fragment>", "diffuseColor.rgb=vCol.rgb*vCol.rgb; float lamp=step(0.501,vCol.a);\n"+
          (wall?"vec2 wuv=(abs(vWn.x)>0.5?vWp.zy:vWp.xy)/6.72; vec4 wt=texture2D(r_tile,wuv); vec2 wn=(wt.rg-0.5)*2.0; diffuseColor.rgb*=wt.b*1.35*(0.86+0.28*texture2D(r_tile,wuv*0.13+0.31).b);":""))
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(vCol.a*2.008,1.0,lamp);")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor=vLit.a;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=lamp*diffuseColor.rgb*(vCol.a*2.008-1.004)*r_glow; diffuseColor.rgb*=1.0-lamp;")
        .replace("#include <normal_fragment_maps>", wall?"vec3 wT=abs(vWn.x)>0.5?vec3(0.0,0.0,1.0):vec3(1.0,0.0,0.0); normal=normalize(normal+(viewMatrix*vec4(wT*wn.x+vec3(0.0,wn.y,0.0),0.0)).xyz*0.7);":"")
        .replace("#include <lights_fragment_begin>", ROOM_GLSL.lit+"vec3 rl=vLit.rgb*vLit.rgb*6.0*r_gain;\n"+
          (wall?"rl*=1.0+wn.y*0.75+wn.x*0.25;\n":"")+
          "{ vec3 fd=r_fp-vWp; float f2=dot(fd,fd); rl+=r_fc*max(dot(normalize(vWn),fd)/sqrt(f2),0.0)/(1.0+f2*0.012); }")
        .replace("#include <lights_fragment_maps>", ROOM_GLSL.maps);
    };
    m.customProgramCacheKey=function(){ return "room"+(wall?1:0); };
    return m;
  }
  return (ROOM.mats={wall:make(true), base:make(false)});
}
/* the floor's material with its light picture: base is the concrete or the tile, whose own look and patches stay */
function roomFloor(base, name, W, D){
  var c=ROOM.floors[name]; if(c) return c;
  var m=base.clone(); m.userData={room:true}; ROOM.floors[name]=m;
  var U={rf_l:{value:ROOM.light[name]}, rf_s:{value:new THREE.Vector2(W,D)}};
  m.onBeforeCompile=function(sh){
    base.onBeforeCompile.call(this, sh);
    sh.uniforms.rf_l=U.rf_l; sh.uniforms.rf_s=U.rf_s; for(var k in ROOM.U) sh.uniforms["r_"+k]=ROOM.U[k];
    sh.vertexShader=sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFp=(modelMatrix*vec4(position,1.0)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vFp; uniform sampler2D rf_l; uniform vec2 rf_s; uniform vec3 r_gain; uniform vec3 r_fp, r_fc;")
      .replace("#include <lights_fragment_begin>", ROOM_GLSL.lit+
        "vec3 rl=texture2D(rf_l, vec2(0.5+vFp.x/rf_s.x, 0.5-vFp.z/rf_s.y)).rgb; rl*=rl*6.0*r_gain; rl=mix(vec3(dot(rl,vec3(0.333))),rl,0.7)*1.2;\n"+
        "rl*=1.0+dot(normal-normalize(vNormal), (viewMatrix*vec4(0.35,0.5,0.35,0.0)).xyz);\n"+
        "#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n"+                    /* the engine and stand stand in the key light's way */
        "  if(receiveShadow){ DirectionalLightShadow ks=directionalLightShadows[0]; rl*=mix(0.36,1.0,getShadow(directionalShadowMap[0], ks.shadowMapSize, ks.shadowBias, ks.shadowRadius, vDirectionalShadowCoord[0])); }\n#endif\n"+
        "{ vec3 fd=r_fp-vFp; float f2=dot(fd,fd); rl+=r_fc*max(fd.y/sqrt(f2),0.0)/(1.0+f2*0.012); }")
      .replace("#include <lights_fragment_maps>", ROOM_GLSL.maps);
  };
  var bk=base.customProgramCacheKey; m.customProgramCacheKey=function(){ return "roomfloor"+bk.call(base); };
  return m;
}
/* which parts of the file this player sees */
function roomShow(g, owned){
  if(g==="drums") return !owned.shop2;
  if(g==="hoist") return !owned.shop1;
  if(g==="dyno2") return !!owned.dyno2 && !owned.dyno3;
  return g==="base" || g==="wall" || !!owned[g];
}
/* what stands or hangs tall enough to block the camera's view of the engine (camRoomR, loop.js), as boxes round the shapes in rooms.py:
   [group, x as a share of the room's width, x more, half width, y from, y to, z from, z to]. "crane" is the overhead crane of the bigger
   bays, "rack" and "duct" are in the test cell. Move one of these in rooms.py and it moves here too. */
var ROOM_TALL=[
  ["rack",0.30,0,4,0,21,-19.5,-12.5], ["duct",0.30,1.5,5,19,26,-19.5,4.5],
  ["base",0,-12.9,1.4,7.5,11.5,10.2,13.2], ["crane",-0.29,0,8.3,22,28,-27,31], ["hoist",-0.306,0,4.8,0,14.2,14.5,19.2],
  ["shop1",-0.33,-0.3,3.3,0,16.6,7.5,17], ["shop2",-0.36,0,5.9,0,18.3,19,28.2], ["flow",0.31,0,3.2,0,14.4,-11.5,-4.5],
  ["dyno2",0.30,0,6,0,14.8,10.4,21.9], ["dyno2",0.285,0,3.7,0,9.7,2,6.2],
  ["dyno3",0.30,0.3,6.3,0,14.8,10.4,21.9], ["dyno3",0.29,0,3.7,0,11.3,2,6.2], ["dyno3",0.2,0,4.8,11.9,20.4,9.3,26.1]
];
function roomTall(a){
  var L=ROOM_TALL.filter(function(b){ var g=b[0]; return g==="rack"||g==="duct" ? a.sandbox : !a.sandbox && (g==="crane" ? a.bay>0 : roomShow(g, a.owned)); })
    .map(function(b){ var x=b[1]*a.W+b[2]; return [x-b[3], b[4], b[6], x+b[3], b[5], b[7]]; });
  if(!a.sandbox) [-1,1].forEach(function(s){               /* the two tracks the roll-up door runs back on, under the roof; thin, so eased from nearer (the 2) */
    var x=-0.1*a.W+s*(a.bay ? 19.8 : 17.3), y=0.66*a.Hh+1.6; L.push([x-0.3, y-0.3, 9.8, x+0.3, y+0.3, 31, 2]); });
  return L;
}
/* puts the room into the garage group G once its files are here, in place of the plain stand-in */
function roomInto(G, name, owned, floor, base){
  var a=G.userData.sceneArgs;
  ROOM.U.gain.value.setScalar(ROOM_LIGHT[owned.sandbox?"cell":"shop"]);
  if(!ROOM.U.tile.value) ROOM.U.tile.value=roomTex("tex/rm-block.jpg", true);
  if(!ROOM.light[name]) ROOM.light[name]=roomTex("tex/rl-"+name+".jpg", false);        /* asked for with the room, so the floor is lit when it shows */
  G.userData.floorSoon=roomFloor(base, name, a.W, a.D);
  roomLoad(name, function(r){
    if(!r || !garageRoot || (G.parent!==garageRoot && G.parent)) return;                   /* replaced while it loaded */
    var M=roomMats();
    r.parts.forEach(function(p){
      if(!roomShow(p.g, owned)) return;
      var o=new THREE.Mesh(p.geo, p.g==="wall"?M.wall:M.base); o.name="room:"+p.g; o.renderOrder=1; G.add(o);
    });
    var s=G.userData.standIn; if(s){ G.remove(s); disposeTree(s); G.userData.standIn=null; }
    floor.material=G.userData.floorSoon;
  });
}
function roomTex(url, repeat){
  var t=new THREE.TextureLoader().load(url); t.encoding=THREE.LinearEncoding;
  if(repeat){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=MAXANISO; } else { t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; }
  return t;
}
