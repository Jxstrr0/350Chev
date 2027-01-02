/* ===================== WATCH IT BACK: a replay of your own last run (1.76.238.0) =====================
   Every event but the 24 Hours can be watched again from its Results tab or the results card. The run is not simulated a second time: while you drive,
   the frames the run already sends its 3D scene (ENGINE_VIS.setStrip, setPull and so on) are kept, about thirty a second, and the
   replay sends them again with tv:true, which puts the scene's cameras beside the track (trackCam, vis/band.js). A new field on one of those
   frames is kept by itself; if it is a number that steps (a gear, a colour) and must not slide from one value to the next, name it in REP_HOLD.
   It is in memory only, one run at a time: never in the save, a code or the cloud, and gone when the page closes or another run starts.
   The controls, the pause and the way out are the team replay's (PCW and #pcwCtl, app/team-watch.js); the clip is app/clip.js. */
const REP_DEEP={tree:1,launch:1,otree:1,me:1,opp:1,cars:1,order:1};   // the parts of a frame the run writes over as it goes: these are copied, the rest is kept as it is
const REP_HOLD=new Set(["g","gear","color","tyreIn","redline","num","rt","ort","et","mph","oet","omph","win","won","meEt","meMph","oppEt","oppMph","amb","len","cons","night","chutes","chuteMask","slap","hp","ballast","pdial","odial","cut","gone"]);
const REP_PRE=new Set(["burnout","staged","stage","tree"]),REP_MAX=2400,REP_LEAD=2.2;   // what comes before the run; the most frames kept (past it every other one goes); seconds of run-up shown
let REC=null;   // {ev, tt, F: frames {t, o, r, l, f, n}, N: notes [t, kind, ...], t, step, live, t0, end, on, res}
/* a run is starting (feelStart, app/feel.js) */
function repStart(ev,size){if(!PCW)REC=null;if(PCW||!PCW_FN[ev])return;
  REC={ev,size,tt:S.env.testType,F:[],N:[],t:0,step:1/30,live:null,end:null,slap:0,ff:null,n2o:null,on:true,was:S.last,res:null};}
const repOn=()=>!!(REC&&REC.on&&testing&&!PCW);
/* something heard or felt on the way: "s" a sound, "f" a foley clip, "h" a landing, "x" something let go, "e" the finish */
function repNote(...n){if(!repOn()||REC.N.length>=400)return;const z=REC.N[REC.N.length-1];
  if(n[1]==="fail"&&z&&z[1]==="x"&&z[0]===REC.t)return;REC.N.push([REC.t,...n]);}   // failFlash makes its own noise
const repFelt=o=>{if(repOn())REC.ff=o;};
function repCopy(o){const c=Object.assign({},o);for(const k in REP_DEEP){const v=c[k];if(Array.isArray(v))c[k]=v.map(x=>x&&typeof x==="object"?Object.assign({},x):x);else if(v&&typeof v==="object"&&k!=="opp")c[k]=Object.assign({},v);}
  if(c.opp&&c.opp.x!=null)c.opp=Object.assign({},c.opp);return c;}   // the boats' other lane moves; the strip's opp is a car's look, and stays
function repTake(o){const R=REC;R.t+=+o.dt||0;R.slap=Math.max(R.slap,+o.slap||0);
  const F=R.F,z=F[F.length-1],pre=!!o.pre||REP_PRE.has(o.phase);
  if(z&&R.t-z.t<R.step-1e-4&&z.o.phase===o.phase&&!!z.o.failed===!!o.failed&&!!z.o.done===!!o.done)return;
  const c=repCopy(o);if(R.slap)c.slap=R.slap;R.slap=0;
  F.push({t:R.t,o:c,r:run.rpm,l:run.load,f:R.ff,n:R.n2o});
  if(R.live==null){if(!pre)R.live=R.t;else while(F.length>2&&F[1].t<R.t-REP_LEAD-0.5)F.shift();}   // still on the line: only the last moments are wanted
  if(F.length>REP_MAX){R.step*=2;R.F=F.filter((x,i)=>{if(i%2===0||i===F.length-1)return true;if(x.o.slap)F[i-1].o.slap=Math.max(F[i-1].o.slap||0,x.o.slap);return false;});}}
for(const ev in PCW_FN){const fn=PCW_FN[ev],f0=ENGINE_VIS[fn];if(!f0)continue;
  ENGINE_VIS[fn]=function(o){const r=f0.call(ENGINE_VIS,o);if(o&&o.on!==false&&repOn()&&REC.ev===ev)repTake(o);return r;};}   // after the scene has had it: it adds the race night's fields
{const f0=ENGINE_VIS.stripN2O;ENGINE_VIS.stripN2O=function(s){f0.call(ENGINE_VIS,s);if(repOn())REC.n2o=s?Object.assign({},s):null;};}
/* is there a run to show? Only the one whose result is up, and never while something else has the bench or a race night is going */
function repOk(){const R=REC;if(!R||testing||PCW)return false;if(R.on){R.on=false;if(S.last!==R.was)R.res=S.last;R.was=null;}
  return !!(R.res&&R.res===S.last&&R.live!=null&&R.F.length>20&&R.tt===S.env.testType&&!ff&&!LS&&!PO&&!rnLive());}
/* ---- the replay ---- */
function repMix(a,b,f){const c=Object.assign({},a);if(!b||f<=0)return c;
  for(const k in a){const x=a[k],y=b[k];
    if(typeof x==="number"&&typeof y==="number"){if(x!==y&&!REP_HOLD.has(k)&&(Math.abs(y-x)<60||k==="rpm"))c[k]=x+(y-x)*f;}   // a jump of 60 m is a skip or the line of a lap
    else if(REP_DEEP[k]&&x&&y){if(Array.isArray(x)){if(k==="cars"&&x.length===y.length)c[k]=x.map((u,i)=>repMix(u,y[i],f));}else if(k!=="opp"||x.x!=null)c[k]=repMix(x,y,f);}}
  return c;}
const repMph=v=>Math.round(uV(v*2.23694,"mph")),repKmh=v=>Math.round(uV(v*3.6,"km/h"));
/* the numbers on the view: [label, value] three times, then the clock. The strip's are its own row */
const REP_HUD={
  pull:o=>[[uL("ft"),uV(o.x*3.28084,"ft").toFixed(0)],[uL("mph"),uV(o.v*2.23694,"mph").toFixed(1)],["slip",Math.round(100*Math.min(1,o.slip||0))+"%"]],
  bog:o=>[[uL("km/h"),repKmh(o.v)],[uL("m")+" in",o.x>0?uV(Math.min(o.len,o.x),"m").toFixed(1):"–"],["slip",Math.round(100*Math.min(1,o.slip||0))+"%"]],
  boat:o=>[[uL("mph"),repMph(o.me.v)],[uL("ft"),Math.round(uV(Math.max(0,o.me.x)*3.28084,"ft"))],["race",o.opp&&o.opp.x>o.me.x+1?"behind":"ahead"]],
  salt:o=>[[uL("mph"),repMph(o.v)],["rpm",Math.round(o.rpm/50)*50],[uL("mi")+" run",uV(Math.max(0,o.x)/1609.344,"mi").toFixed(2)]],
  road:o=>[[uL("km/h"),repKmh(o.v)],["gear",(o.g||0)+1],["rpm",Math.round(o.rpm/50)*50]],
  hill:o=>[[uL("km/h"),repKmh(o.v)],["gear",o.g||1],[uL("km")+" to go",uV(Math.max(0,o.course.len-o.s)/1000,"km").toFixed(1)]],
  oval:o=>{const i=o.cars.findIndex(c=>c.me),me=o.cars[i]||{s:0,v:0},L=Math.PI*2*o.track.R+2*o.track.ls;
    return[[uL("km/h"),repKmh(me.v)],["place",o.cars.filter((c,j)=>j!==i&&!c.gone&&c.s>me.s).length+1],["lap",Math.max(1,Math.floor(me.s/L)+1)]];}};
function repPlay(){if(!repOk())return;const R=REC,F=R.F,last=F[F.length-1].t,t0=Math.max(F[0].t,R.live-REP_LEAD),len=last-t0;
  const P={kind:"own",ev:R.ev,R,t:t0,t0,tEnd:last+1.2,i:0,ni:0,size:R.size,hudT:0,
    spds:len>40?[1,2,4,8]:[1,0.5],speed:1,name:engineName(),what:RC_KICK[R.tt]||"Run"};
  while(len/P.speed>50&&P.speed<8)P.speed*=2;   // a long climb or a race opens sped up; the button slows it
  while(P.ni<R.N.length&&R.N[P.ni][0]<t0)P.ni++;
  pcwOpen(P,R.ev==="drag");
  if(R.ev==="drag"){ENGINE_VIS.stripRace(null);shudStart();}else{const h=REP_HUD[R.ev](F[0].o);pcwHudInit(h[0][0],h[1][0],h[2][0]);}
  feelStart(R.ev,P.size);if(R.ev==="road")FEEL.on=true;
  run.on=true;P.last=performance.now();requestAnimationFrame(repStep);}
function repStep(){const P=PCW;if(!P||P.kind!=="own")return;const now=performance.now(),dt=Math.min(0.1,(now-P.last)/1000)*P.speed;P.last=now;
  try{const R=P.R,F=R.F,n=F.length;P.t+=dt;let slap=0;
    while(P.i<n-2&&F[P.i+1].t<=P.t){P.i++;slap=Math.max(slap,F[P.i].o.slap||0);}
    const a=F[P.i],b=F[P.i+1]||a,f=b.t>a.t?Math.max(0,Math.min(1,(P.t-a.t)/(b.t-a.t))):0,o=repMix(f>=1?b.o:a.o,b.o,f),done=P.t>=F[n-1].t;
    Object.assign(o,{dt,slap,tv:PCW_TV,cam:"auto",skip:false,noPost:true});
    while(P.ni<R.N.length&&R.N[P.ni][0]<=P.t){const [nt,k,x,y]=R.N[P.ni++];
      if(k==="x"){P.failed=true;failFlash(300);}else if(k!=="e"&&P.t-nt>0.5*P.speed)continue;   // skipped past
      else if(k==="s")sfx(x);else if(k==="f")foley(x,y);else if(k==="h")feelHit(x,y);else if(k==="e"){P.cross=P.cross||P.t;feelEnd(x);}}
    if(P.ev==="drag"){ENGINE_VIS.stripN2O(a.n);if(soundReady)ENGINE_SOUND.nitrous(a.n&&o.phase==="run"&&!o.failed?a.n.n2o:0);}
    ENGINE_VIS[PCW_FN[P.ev]](o);
    run.rpm=a.r+(b.r-a.r)*f;run.load=a.l;
    if(a.f)feelFrame(Object.assign({},a.f,{on:a.f.on&&!done,spd:P.speed}));
    if((P.hudT+=dt/P.speed)>0.08||done){P.hudT=0;repHud(P,o);}
    if(P.t>=P.tEnd){pcwEnd();return;}}catch(e){pcwFail(e);return;}
  requestAnimationFrame(repStep);}
function repHud(P,o){const R=P.R,t=Math.max(0,(P.cross||P.t)-R.live),cap=P.failed?"Broke":P.cross?"Finish":P.what;
  if(P.ev!=="drag"){const h=REP_HUD[P.ev](o),et=P.ev==="boat"?o.meEt:null;
    pcwHud(P,1,true,h[0][1],h[1][1],h[2][1],et!=null?et.toFixed(3):t>=60?Math.floor(t/60)+":"+(t%60).toFixed(1).padStart(4,"0"):t.toFixed(1),`<div class="hl-c">${esc(cap)} · ${esc(P.name)}</div>`);return;}
  if(!SH)return;const c=[["et",o.et!=null?"ET":"Clock",o.et!=null?o.et.toFixed(3):(o.phase==="run"||o.phase==="shutdown"?t:0).toFixed(2)+"<i>s</i>",""],["mph",(o.mph!=null?"Trap ":"")+uL("mph"),o.mph!=null?uV(+o.mph,"mph").toFixed(1):String(repMph(o.v)),""]];
  if(o.race){const g=(o.x-o.ox)*3.28084;c.push(o.foul?["gap","Gap","RED","bad"]:["gap","Gap "+uL("ft"),(g>=0?"+":"−")+Math.abs(Math.round(uV(g,"ft"))),g>=0?"good":"bad"]);}
  shudRow(c);shudSet("cap",SH.cap,esc(cap)+" · "+esc(P.name));const k=Math.min(1,run.rpm/Math.max(1,o.redline||7000));
  shudSet("rpm",SH.rpm,`${o.phase==="run"?"G"+o.gear+" · ":""}${(Math.round(run.rpm/10)*10).toLocaleString("en-CA")} rpm`);shudSet("bar",SH.bi,`scaleX(${k.toFixed(3)})`,"transform");shudSet("lim",SH.bar,k>0.965?"shr lim":"shr","cls");}
/* the Results tab's button (renderTest, app/test.js, shows it); the results card has its own (app/rcard.js) */
$("repBtn").addEventListener("click",()=>{if(repOk())repPlay();});
