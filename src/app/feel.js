/* ===================== RACE FEEL (1.76.237.0) =====================
   What you feel at the moments that matter in a run, the same in every event: the launch, a gear change, a landing, the finish line,
   and a win or a loss. Each one is a thump made here (Web Audio, no download), a nudge of the camera (ENGINE_VIS.kick, vis/band.js) and a
   buzz where the phone has one (an iPhone's browser doesn't). Wind noise rises with the speed.
   A run file calls:
     feelStart(ev, size)  as the run starts; size 0..1 is how hard this machine hits
     feelFrame(o)         every frame: {on: under way, v: m/s, gear, spd: how sped up the event is}
     feelEnd(o)           once, as the line is crossed (not when the results come up, seconds later)
     feelCrowd(ev, o)     in its *Finish, in place of crowdAfter: silent if feelEnd already had the crowd react, so a skipped run still gets one
   feelEnd's o: tone "win" (won it), "good" (a full pull, through the pit, a podium, a record), "even" or "bad"; big and sub, the words of the
   banner; crowd, what crowdAfter wants; broke, when the engine let go (failFlash has done the hit by then).
   The banner is for a race that counts: Career and the daily brief. The Test cell is a tool and never shows it.
   Reduced motion: no camera nudge (vis/band.js) and the banner just appears. */
const FEEL={ev:"",size:0.7,on:false,gear:0,ended:true,hitT:0,end:null,noise:null,wind:null,windT:0,bnT:0};
function feelCtx(){const c=ambCtx();return c&&foleyLvl()?c:null;}
function feelNoise(c){if(!FEEL.noise||FEEL.noise.sampleRate!==c.sampleRate){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;FEEL.noise=b;}
  const s=c.createBufferSource();s.buffer=FEEL.noise;s.loop=true;return s;}
/* a low thump: a falling tone, an overtone so a phone's small speaker still has something to play, and a knock of noise */
function feelThump(f0,f1,dur,g,knock,kf){const c=feelCtx();if(!c)return;const t=c.currentTime+0.005,out=foleyOut(c);
  const tone=(type,a,b,lv)=>{const o=c.createOscillator(),n=c.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);
    n.gain.setValueAtTime(0.0001,t);n.gain.exponentialRampToValueAtTime(lv,t+0.006);n.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(n);n.connect(out);o.start(t);o.stop(t+dur+0.02);o.onended=()=>n.disconnect();};
  tone("sine",f0,f1,g);tone("triangle",f0*2.7,f1*2.7,g*0.32);
  if(knock){const s=feelNoise(c),f=c.createBiquadFilter(),n=c.createGain(),d=Math.min(0.16,dur*0.5);f.type="bandpass";f.frequency.value=kf||700;f.Q.value=0.8;
    n.gain.setValueAtTime(knock,t);n.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(n);n.connect(out);s.start(t,Math.random());s.stop(t+d+0.02);s.onended=()=>n.disconnect();}}
/* going past the camera: a short sweep of air */
function feelWhoosh(g){const c=feelCtx();if(!c)return;const t=c.currentTime,s=feelNoise(c),f=c.createBiquadFilter(),n=c.createGain();
  f.type="bandpass";f.Q.value=0.9;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(320,t+0.6);
  n.gain.setValueAtTime(0.0001,t);n.gain.exponentialRampToValueAtTime(g,t+0.07);n.gain.exponentialRampToValueAtTime(0.0001,t+0.65);
  s.connect(f);f.connect(n);n.connect(foleyOut(c));s.start(t,Math.random());s.stop(t+0.7);s.onended=()=>n.disconnect();}
const feelKick=(a,punch)=>{if(ENGINE_VIS.kick)ENGINE_VIS.kick(a,punch);};
function feelHit(kind,a){const now=performance.now();if(kind==="land")repNote("h",kind,a);a=Math.max(0.15,Math.min(1,a==null?FEEL.size:a));
  if(kind!=="launch"&&now-FEEL.hitT<(kind==="land"?400:120))return;FEEL.hitT=now;
  if(kind==="launch"){feelThump(92,36,0.34,0.5*a,0.45*a,520);feelKick(0.55*a,a);}
  else if(kind==="shift"){feelThump(120,62,0.11,0.24*a,0.35*a,1100);feelKick(0.16*a,0.22*a);}
  else if(kind==="land"){feelThump(84,40,0.2,0.4*a,0.35*a,420);feelKick(0.5*a,0);}}
function feelStart(ev,size){repStart(ev,size);if(typeof anRun==="function")anRun();Object.assign(FEEL,{ev,size:Math.max(0.3,Math.min(1,size==null?0.7:size)),on:false,gear:0,ended:false});feelBanner(null);}
function feelFrame(o){repFelt(o);if(o.on&&!FEEL.on&&!FEEL.ended){feelHit("launch");FEEL.gear=o.gear||0;}
  FEEL.on=!!o.on;
  if(o.on&&o.gear&&o.gear!==FEEL.gear){const up=o.gear>FEEL.gear&&FEEL.gear>0;FEEL.gear=o.gear;   // sped up, the changes would rattle like a stick on a fence
    if(up&&!(o.spd>2)){feelHit("shift");if(FEEL.ev==="drag")buzz([12]);}}
  feelWind(o.v||0);}
/* the wind: one loop of noise, started when the run is quick enough to hear it. Ten looks a second; when the frames stop it fades by itself */
function feelWind(v){const now=performance.now();if(now-FEEL.windT<100)return;FEEL.windT=now;
  const c=feelCtx(),lv=Math.min(0.5,0.4*Math.pow(v/85,1.7));let W=FEEL.wind;
  if(W&&(!c||W.c!==c)){feelWindStop();W=null;}
  if(!c||(!W&&lv<0.01))return;
  if(!W){W=FEEL.wind={c,s:feelNoise(c),f:c.createBiquadFilter(),g:c.createGain(),t:0};W.f.type="lowpass";W.f.Q.value=0.6;W.g.gain.value=0;W.s.connect(W.f);W.f.connect(W.g);W.g.connect(foleyOut(c));W.s.start(c.currentTime,Math.random());}
  const t=c.currentTime;W.g.gain.cancelScheduledValues(t);W.g.gain.setTargetAtTime(lv,t,0.15);W.g.gain.setTargetAtTime(0,t+0.35,0.2);
  W.f.frequency.setTargetAtTime(350+Math.min(140,v)*13,t,0.15);
  clearTimeout(W.t);W.t=setTimeout(feelWindStop,1600);}
function feelWindStop(){const W=FEEL.wind;if(!W)return;FEEL.wind=null;clearTimeout(W.t);try{W.s.stop();W.s.disconnect();W.g.disconnect();}catch(e){}}
function feelEnd(o){if(FEEL.ended)return;FEEL.ended=true;FEEL.end=o;repNote("e",o);
  if(!o.broke){const win=o.tone==="win",good=win||o.tone==="good";
    feelWhoosh(good?0.7:0.45);
    if(win){feelThump(96,34,0.42,0.55,0.5,480);setTimeout(()=>feelThump(128,46,0.3,0.34,0.3,700),150);}else if(good)feelThump(92,38,0.34,0.42,0.35,520);else feelThump(70,40,0.24,0.26,0.15,360);
    feelKick(win?0.7:good?0.45:0.2,win?0.8:good?0.5:0.15);
    if(good)winFlash();
    buzz(win?[30,40,30,40,90]:good?[30,40,60]:[40]);
    if(o.big&&(career()||dyOn()))feelBanner(o);}
  if(o.crowd)crowdAfter(FEEL.ev,Object.assign({delay:0.12},o.crowd));}
function feelCrowd(ev,o){if(FEEL.ended&&FEEL.ev===ev)return;FEEL.ended=true;crowdAfter(ev,o);}
/* the words over the view for a second and a half or so. Names come from saves and codes, so this only ever writes text */
function feelBanner(o){let b=$("feelBn");clearTimeout(FEEL.bnT);if(b)b.remove();if(!o)return;
  b=document.createElement("div");b.id="feelBn";b.className=o.tone;b.dataset.ev=FEEL.ev;b.setAttribute("role","status");
  const t=document.createElement("b");t.textContent=o.big;b.appendChild(t);
  if(o.sub){const s=document.createElement("span");s.textContent=o.sub;b.appendChild(s);}
  $("view").appendChild(b);
  FEEL.bnT=setTimeout(()=>{b.classList.add("out");FEEL.bnT=setTimeout(()=>b.remove(),260);},1700);}
/* the words every event shares */
const feelSec=s=>Math.abs(s).toFixed(3)+" s";
const feelPlace=(pos,of)=>({tone:pos===1?"win":pos<=3?"good":"even",big:pos===1?"YOU WON":ordN(pos).toUpperCase()+" PLACE",sub:pos===1?(of>2?`beat ${of-1} others`:""):`of ${of}`});
