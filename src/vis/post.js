/* ===========================================================================
   FINISH — how every Full / Ultra picture is put together, in the garage and at every event (1.76.188.0).
   A composer used to draw the scene without antialiasing into an 8-bit buffer that held linear light (which has very few steps
   in the darks, so shadows broke up into bands), then blend the bloom over it, then copy it to the screen through a gamma pass.
   Now, for about the same work:
   - the buffers store sRGB (fxBuf): the graphics chip converts on the way in and out, so blending still happens in linear light
     and the darks get as many steps as the brights.
   - Full draws the scene multisampled, so edges are smooth (Ultra already did, inside its shading pass).
   - the bloom is worked out as before but not blended over the picture (fxBloom); one last pass (fxFinish) adds it, grades the
     picture, darkens the corners and dithers it, straight to the screen. That is two full-screen passes fewer.
   Lite draws straight to the screen and uses none of this.
   To use it: C = fxComposer(first pass), add the event's own passes, then fxFinish(C, bloom pass, look).
   ==========================================================================*/
/* the grade: colour strength, contrast (0 none), how dark the corners go, how far shadows lean cool and highlights warm */
var FX_LOOK={ shop:{sat:1.08, con:0.20, vig:0.34, tone:1.0}, event:{sat:1.06, con:0.14, vig:0.16, tone:0.7} };
function fxGL2(){ return !!renderer && renderer.capabilities.isWebGL2; }
/* a colour buffer that stores sRGB; ms > 0: multisampled. The stock multisample resolve copies the depth across too, which only a
   buffer with a depth texture needs (the salt flats' shimmer): for the rest the flag is dropped once the buffers exist, and put back
   whenever they are to be made again. The stencil flag is there for the depth: without it three.js keeps depth in 16 bits, too few to
   tell a floor marking from the floor across a room or a track (they flicker through each other); with it, 24 */
function fxBuf(w, h, ms){
  var o={minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, stencilBuffer:true}, multi=ms>0 && fxGL2() && THREE.WebGLMultisampleRenderTarget;
  w=Math.max(1,w); h=Math.max(1,h);
  var rt=multi ? new THREE.WebGLMultisampleRenderTarget(w, h, o) : new THREE.WebGLRenderTarget(w, h, o);
  if(fxGL2()) rt.texture.internalFormat="SRGB8_ALPHA8";
  if(multi){ rt.samples=ms; var ss=rt.setSize; rt.setSize=function(a, b){ if(a!==this.width||b!==this.height){ this.depthBuffer=true; this.stencilBuffer=!this.depthTexture; } ss.apply(this, arguments); }; }
  return rt;
}
function fxNoDepthCopy(rt){ if(rt.isWebGLMultisampleRenderTarget && rt.depthBuffer && !rt.depthTexture){ var was=renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.setRenderTarget(was); rt.depthBuffer=rt.stencilBuffer=false; } }
/* let go of every buffer a composer and its passes draw into (evrest.js): they are made again the next time it draws */
function fxRest(C){
  var free=function(rt){ if(!rt || !rt.isWebGLRenderTarget) return; rt.dispose(); if(rt.isWebGLMultisampleRenderTarget){ rt.depthBuffer=true; rt.stencilBuffer=!rt.depthTexture; } };   /* see fxBuf */
  free(C.renderTarget1); free(C.renderTarget2);
  C.passes.forEach(function(p){ for(var k in p){ if(Array.isArray(p[k])) p[k].forEach(free); else free(p[k]); } });
}
/* rp: the composer's first pass. Ultra's shading pass (ultraSSAO) keeps its own multisampled picture, so there the buffers stay plain */
function fxComposer(rp){
  var ds=renderer.getDrawingBufferSize(new THREE.Vector2()), C=new THREE.EffectComposer(renderer, fxBuf(ds.x, ds.y, 0));
  var own=rp && rp.beautyRenderTarget && rp.beautyRenderTarget.isWebGLMultisampleRenderTarget;
  C.renderTarget2.dispose(); C.renderTarget2=C.readBuffer=fxBuf(ds.x, ds.y, own ? 0 : renderer.getPixelRatio()>=1.75 ? 2 : 4);   /* a dense screen hides most of an edge already: 2 samples there */
  C.copyPass.needsSwap=false;
  var r0=C.render;
  C.render=function(){ this.writeBuffer=this.renderTarget1; this.readBuffer=this.renderTarget2; fxNoDepthCopy(this.renderTarget2); r0.apply(this, arguments); };   /* the scene always lands in the multisampled one */
  if(rp) C.addPass(rp);
  return C;
}
/* three.js's bloom without its last step: the glow is left in glow(), for fxFinish to add */
function fxBloom(strength, radius, threshold){
  var ds=renderer.getDrawingBufferSize(new THREE.Vector2()), b=new THREE.UnrealBloomPass(new THREE.Vector2(Math.max(1,ds.x/2), Math.max(1,ds.y/2)), strength, radius, threshold), rd=b.render, off={render:function(){}};
  b.glow=function(){ return b.renderTargetsHorizontal[0].texture; };
  b.render=function(rn, wb, rb, dt, mask){
    var q=this.fsQuad, last=this.materialCopy; this.renderToScreen=false;
    this.fsQuad={ set material(m){ q.material=m; off.m=m; }, get material(){ return q.material; }, render:function(r){ if(off.m!==last) q.render(r); } };
    try{ rd.call(this, rn, wb, rb, dt, mask); } finally{ this.fsQuad=q; }
  };
  return b;
}
var FX_FINISH={ uniforms:{ tDiffuse:{value:null}, tGlow:{value:null}, uG:{value:null}, uTone:{value:1}, uH:{value:null}, uHt:{value:new THREE.Vector2(1,0)} },
  vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader:["uniform sampler2D tDiffuse; uniform sampler2D tGlow; uniform vec4 uG; uniform float uTone; uniform vec4 uH; uniform vec2 uHt; varying vec2 vUv;",   /* uG: colour, contrast, corners, glow on or off */
    "void main(){ vec2 at=vUv;",
    /* hot air: the picture wavers in a plume that rises from uH.xy (heatHaze below); uH.z is its size, uH.w its strength, uHt the picture's width over its height and the time */
    " if(uH.w>0.0){ vec2 d=(vUv-uH.xy)*vec2(uHt.x,1.0)/uH.z; float w=0.55+0.5*max(d.y,0.0), m=exp(-d.x*d.x/(w*w)*3.0)*smoothstep(-0.25,0.2,d.y)*(1.0-smoothstep(0.6,2.2,d.y));",
    "  if(m>0.01){ float y=d.y*5.0-uHt.y*5.0, x=d.x*4.0; at+=uH.w*uH.z*m*vec2(sin(y*1.7+x+sin(y*0.6+uHt.y)*2.0)+0.6*sin(y*3.9-x*1.7), 0.6*sin(y*2.3+x*2.1))/vec2(uHt.x,1.0); } }",
    " vec3 c=texture2D(tDiffuse,at).rgb; if(uG.w>0.5) c+=texture2D(tGlow,vUv).rgb;",
    " c=LinearTosRGB(vec4(clamp(c,0.0,1.0),1.0)).rgb;",
    " c=mix(c, c*c*(3.0-2.0*c), uG.y); float l=dot(c,vec3(0.299,0.587,0.114));",
    " c=mix(vec3(l), c, uG.x); c+=uTone*(vec3(-0.008,0.0,0.014)*(1.0-l)*(1.0-l)+vec3(0.014,0.005,-0.012)*l*l);",
    " vec2 q=vUv-0.5; c*=1.0-uG.z*smoothstep(0.12,0.62,dot(q,q)*1.25);",
    " c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0;",   /* dither: a gradient fades instead of stepping */
    " gl_FragColor=vec4(c,1.0); }"].join("\n") };
function fxFinish(C, bloom, look){
  var K=FX_LOOK[look]||FX_LOOK.event, p=new THREE.ShaderPass(FX_FINISH);
  p.uniforms.uG.value=new THREE.Vector4(K.sat, K.con, K.vig, bloom?1:0); p.uniforms.uTone.value=K.tone; p.uniforms.uH.value=new THREE.Vector4(0,0,1,0); if(bloom) p.uniforms.tGlow.value=bloom.glow();
  p.needsSwap=false; p.dispose=function(){ this.material.dispose(); }; C.addPass(p); C.finish=p; return p;
}
/* hot air over a point in the garage: k 0 (none) to 1, size in room units. Reduced motion: none */
var _hzA=new THREE.Vector3(), _hzB=new THREE.Vector3();
function heatHaze(p, k, size, t){
  var F=composer&&composer.finish; if(!F) return; var U=F.uniforms, h=U.uH.value;
  if(!(k>0.02) || CALM){ h.w=0; return; }
  _hzA.copy(p).project(camera); _hzB.copy(p).setY(p.y+size).project(camera);
  h.set(_hzA.x*0.5+0.5, _hzA.y*0.5+0.5, Math.max(0.02, Math.hypot(_hzB.x-_hzA.x, _hzB.y-_hzA.y)*0.5), _hzA.z<1?0.022*k:0); U.uHt.value.set(camera.aspect, t%600);
}
