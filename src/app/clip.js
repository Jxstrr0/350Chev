/* ===================== A CLIP TO SEND (1.76.238.0) =====================
   "Make a clip" in any replay (the team's Watch it and your own run) plays it again from the start and films it: every frame the 3D view draws is copied
   onto a plain canvas with the numbers and the result over it, and the browser's own recorder (MediaRecorder) turns that and the game's
   sound into a video. MP4 where the browser can (an iPhone, a Mac, most Android phones and desktops), WebM where it can't.
   The video stays on the phone: it goes to the phone's share sheet or its downloads, and nowhere else. Nothing is uploaded.
   A browser that can't record offers a picture of the moment instead (clipShot). A replay longer than CLIP_MAX films its last part.
   The copy is made from the drawn view right after the draw (ENGINE_VIS.onDraw, vis/loop.js), and through a 2D canvas on purpose: older Safari
   recorded a blank film straight from a WebGL one. */
const CLIP_MAX=26,CLIP_SIDE=720,CLIP_BPS=5e6;
const CLIP_TYPES=["video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1.42E01F,opus","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
let CLIP=null,clipUrl=null;   // the one being filmed: {P, rec, parts, c, x, t, stop, ...}; the last finished one's address
const clipType=()=>typeof MediaRecorder==="function"&&MediaRecorder.isTypeSupported&&HTMLCanvasElement.prototype.captureStream?CLIP_TYPES.find(t=>MediaRecorder.isTypeSupported(t))||null:null;
function clipLabel(){const b=$("pcwClip"),on=!!CLIP;b.textContent=on?"Filming…":clipType()?"Make a clip":"Save a picture";b.disabled=on;$("pcwSpd").disabled=$("pcwSkip").disabled=on;}
/* the size: the view's own shape, 720 on its short side, even numbers (an encoder asks for them) */
function clipCanvas(src){const k=Math.min(CLIP_SIDE/Math.min(src.width,src.height),1280/Math.max(src.width,src.height)),e=v=>2*Math.round(v*k/2);
  const c=document.createElement("canvas");c.width=e(src.width);c.height=e(src.height);return c;}
/* the numbers as the page shows them, so they are already in the player's units */
function clipCells(){const q=s=>[...document.querySelectorAll(s)];
  return(SH?SH.nodes.map(n=>[n.lastChild.textContent,n.firstChild.textContent]).filter(x=>x[0]):q("#pcwLive .rdh>div").map(d=>[d.querySelector("b").textContent,d.querySelector("i").textContent])).slice(0,4);}
function clipDraw(c,x,src,P){const W=c.width,H=c.height,u=Math.min(W,H)/720,k=Math.min(W/src.width,H/src.height),w=src.width*k,h=src.height*k;
  const D='"Chakra Petch",sans-serif',B='Barlow,"Helvetica Neue",Arial,sans-serif';
  if(w<W-2||h<H-2){x.fillStyle="#131519";x.fillRect(0,0,W,H);}x.drawImage(src,(W-w)/2,(H-h)/2,w,h);   // the phone was turned part way: bars, not a stretch
  let g=x.createLinearGradient(0,0,0,120*u);g.addColorStop(0,"rgba(13,15,18,.72)");g.addColorStop(1,"rgba(13,15,18,0)");x.fillStyle=g;x.fillRect(0,0,W,120*u);
  g=x.createLinearGradient(0,H-170*u,0,H);g.addColorStop(0,"rgba(13,15,18,0)");g.addColorStop(0.45,"rgba(13,15,18,.7)");g.addColorStop(1,"rgba(13,15,18,.86)");x.fillStyle=g;x.fillRect(0,H-170*u,W,170*u);
  const m=28*u;x.textBaseline="alphabetic";x.textAlign="left";
  x.fillStyle="#f0ece2";x.font=`700 ${32*u}px ${D}`;x.fillText(phoFit(x,P.name,W-2*m),m,50*u);
  x.fillStyle="#c9c6bd";x.font=`500 ${21*u}px ${B}`;x.fillText(phoFit(x,P.what,W-2*m),m,80*u);
  const L=clipCells(),cw=(W-2*m)/Math.max(3,L.length);L.forEach(([v,l],i)=>{x.fillStyle="#fff";x.font=`700 ${44*u}px ${D}`;x.fillText(phoFit(x,v,cw-10*u),m+i*cw,H-78*u);x.fillStyle="#c9c6bd";x.font=`500 ${20*u}px ${B}`;x.fillText(phoFit(x,l,cw-10*u),m+i*cw,H-52*u);});
  x.fillStyle="#f26a1b";x.font=`600 ${20*u}px ${B}`;x.fillText("Prairie Engine Works",m,H-20*u);x.textAlign="right";x.fillStyle="#c9c6bd";x.fillText("pew.longlight.games",W-m,H-20*u);
  const E=FEEL.ended?FEEL.end:null;if(E&&(E.big||E.broke)){const y=H*0.3,t=E.broke?"BROKE":E.big;x.textAlign="center";x.font=`700 ${84*u}px ${D}`;const tw=Math.min(W-2*m,x.measureText(t).width+70*u);
    x.fillStyle="rgba(19,21,25,.88)";x.fillRect((W-tw)/2,y-84*u,tw,(E.sub&&!E.broke?150:116)*u);x.fillStyle=E.broke||E.tone==="bad"?"#ee5a5e":E.tone==="win"?"#5cbf8a":"#f0ece2";x.fillText(phoFit(x,t,W-2*m),W/2,y);
    if(E.sub&&!E.broke){x.fillStyle="#c9c6bd";x.font=`600 ${28*u}px ${B}`;x.fillText(phoFit(x,E.sub,tw-20*u),W/2,y+42*u);}}
  x.textAlign="left";}
const clipName=(P,ext)=>`prairie-${phoSlug(P.name)}-${phoSlug(P.what)}.${ext}`;
/* no recorder here: the next frame as a picture */
function clipShot(){const P=PCW;ENGINE_VIS.onDraw(src=>{ENGINE_VIS.onDraw(null);const c=clipCanvas(src);clipDraw(c,c.getContext("2d"),src,P);phoSave(c,clipName(P,"png"),P.name,true);});}
/* where the game's sound goes out: each of these also feeds the film while it runs */
function clipSound(d,on){const h=ENGINE_SOUND.sampleHost(),c=h&&h.ctx;if(!c)return;for(const n of [h.out,ambOut(c),foleyOut(c)])if(n)try{if(on)n.connect(d);else n.disconnect(d);}catch(e){}}
function clipMake(){if(!PCW||CLIP)return;if(!clipType()){clipShot();return;}
  pcwAgain();const P=PCW;if(!P)return;if(P.speed!==1){P.speed=1;pcwSpdText();}
  CLIP={P,parts:[],c:null,rec:null,t:0,audio:null};clipLabel();ENGINE_VIS.onDraw(clipFrame);}
function clipFrame(src){const C=CLIP,P=C&&C.P;if(!C||PCW!==P){clipEnd(true);return;}
  if(P.tEnd==null)return;   // a team's race is still being worked out
  if(!C.c){if(P.tEnd-P.t>CLIP_MAX+4){P.pre=0;P.t=P.tEnd-CLIP_MAX;}   // too long to send: from here to the end
    C.c=clipCanvas(src);C.x=C.c.getContext("2d");}
  clipDraw(C.c,C.x,src,P);if(C.rec)return;
  try{const s=C.c.captureStream(30),c=ambCtx();
    if(c&&c.state==="running"){C.audio=c.createMediaStreamDestination();clipSound(C.audio,true);C.audio.stream.getAudioTracks().forEach(t=>s.addTrack(t));}
    C.type=clipType();C.rec=new MediaRecorder(s,{mimeType:C.type,videoBitsPerSecond:CLIP_BPS,audioBitsPerSecond:128000});C.stream=s;
    C.rec.ondataavailable=e=>{if(e.data&&e.data.size)C.parts.push(e.data);};C.rec.onerror=()=>clipEnd(true,"The recorder stopped. Try the clip again.");
    C.rec.start();C.cap=performance.now();}catch(e){console.warn("Clip:",e);clipEnd(true,"This browser couldn't film that");return;}}
/* the pause button or the phone put away: the film waits too (app/pause.js) */
function clipPause(on){const r=CLIP&&CLIP.rec;if(r)try{if(on&&r.state==="recording")r.pause();else if(!on&&r.state==="paused")r.resume();}catch(e){}}
/* the replay is over (pcwEnd): drop: it was left early, or it failed */
function clipEnd(drop,say){const C=CLIP;if(!C)return;CLIP=null;ENGINE_VIS.onDraw(null);clipLabel();if(say)toast(say);
  const off=()=>{if(C.audio)clipSound(C.audio,false);if(C.stream)C.stream.getTracks().forEach(t=>t.stop());};
  if(!C.rec||C.rec.state==="inactive"){off();return;}
  C.rec.onstop=()=>{off();if(drop)return;const t=(C.rec.mimeType||C.type).split(";")[0],b=new Blob(C.parts,{type:t});if(b.size<2000){toast("The clip came out empty. Try it again.");return;}clipShow(b,C.P,t);};
  try{C.rec.stop();}catch(e){off();}}
/* a look at it, then off it goes: sharing needs a tap of its own */
function clipShow(b,P,t){const fn=clipName(P,t==="video/mp4"?"mp4":"webm"),can=typeof File==="function"&&navigator.canShare&&navigator.canShare({files:[new File([b],fn,{type:t})]});
  if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=URL.createObjectURL(b);
  $("sheetTitle").textContent="Your clip";
  $("sheetBody").innerHTML=`<video id="clipVid" playsinline controls loop muted></video><div class="row clipact">${can?`<button class="btn pri" id="clipShare">Share</button>`:""}<button class="btn${can?"":" pri"}" id="clipSave">Save</button></div><p class="hint">${can?"On an iPhone, Share then Save Video puts it in Photos. ":""}The clip is only on this device. It goes when you make another or close the game.</p>`;
  const v=$("clipVid");v.src=clipUrl;const p=v.play();if(p&&p.catch)p.catch(()=>{});
  if(can)$("clipShare").addEventListener("click",()=>fileSave(b,fn,P.name,true,"Clip"));
  $("clipSave").addEventListener("click",()=>fileSave(b,fn,P.name,false,"Clip"));
  $("sheet").classList.add("on");$("scrim").classList.add("on");}
$("pcwClip").addEventListener("click",()=>clipMake());
