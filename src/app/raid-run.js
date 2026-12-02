/* ---- Jackpine 500: the washboard ladder as it is run (app-late.js). The live card (lap, speed, the hottest damper oil, the
   worst wear and a trace of the oil heat so far), Skip and the playback speed, the 3D view (clips out of the sim's pose log,
   ENGINE_VIS.setRaid in vis/raid.js), then the finish: what broke (replayed in slow motion), the trace of its last 3 seconds,
   the fixes and the records. The setup screen, the report and the chart are in app/raid.js ---- */
const RAID_SIMRATE=40,RAID_FRAME_MAX=4000,RAID_SKIP_MS=24;   // sim seconds per real second at 1×; most steps one frame may take; a skip's time per frame (ms)
/* the 3D view (Bump Stop's VIEW_3D): seconds of poses kept, each live clip, the break replay and its speed, the stage before the first lap (ms),
   how long the view holds the break or the stop (ms), and the longest it may hold the finish (ms) */
const RAID_VIEW={poses:4,clip:2.5,replay:2.6,slow:0.38,stageMs:1400,holdMs:1500,coastMs:900,brake:8,maxMs:11000};   // brake: m/s², as RAID_BRAKE in vis/raid.js
const RAID_SOLID=["solidAxleCoil","solidAxleLeaf","beamLeaf","beamCoil","coilLink","leafAxle","rearBeamLeaf","rearBeamCoil"];
/* what the 3D view needs to draw this truck: where the axles sit, the track, the wheels, the travel to the bump stops */
function raidViewDims(T){const R=T.truck.ride,W=T.truck.wear,p=T.truck.build.parts;
  return{a:R.cgToFront,b:R.cgToRear,track:R.track,rF:W.front.axle.wheelRadius,rR:W.rear.axle.wheelRadius,solidF:RAID_SOLID.includes(p.frontSusp),solidR:RAID_SOLID.includes(p.rearSusp),
    bead:/bead/i.test(p.wheels||""),bump:[R.front.bumpTravel,R.rear.bumpTravel]};}
/* the sound of what the view shows (1.76.154.0): a thunk for each bump-stop hit it plays, a clank when a part goes. st is
   ENGINE_VIS.setRaid's answer, whose counts only grow (a fresh scene starts them again); o keeps what has been sounded. */
function raidSnd(o,st){if(!o||!st)return;const t=+st.thumps||0,b=+st.brks||0;
  if(o.t==null||t<o.t||b<o.b){o.t=t;o.b=b;return;}
  if(t>o.t){o.t=t;sfx("thunk");}if(b>o.b){o.b=b;sfx("clank");}}
/* one frame of the 3D view: the clip in hand, and the next one when the view has played it */
function raidView(now){const V=RD.view,R=RD.r;if(!V||!ENGINE_VIS.setRaid)return null;
  const hot=R.s.oilTemp.map(t=>Math.max(0,Math.min(1.2,(t-RAID_AIR)/Math.max(1,RD.redC+273.15-RAID_AIR))));   // each damper's oil, air to red line
  const st=ENGINE_VIS.setRaid({on:true,cls:RD.k,color:carPaint(),dims:V.dims,road:R.road,lens:V.lens,lapLen:V.lap,clip:V.clip,clipId:V.id,rate:V.rate,focus:V.focus,coast:V.coast,hot});
  raidSnd(V.snd||(V.snd={}),st);
  if(st&&!V.seen){V.seen=true;V.stageUntil=now+RAID_VIEW.stageMs;}   // the stage runs from the view's first frame (building the scene can take a moment)
  if(st&&st.want&&!R.done&&now>=V.stageUntil&&R.poses&&R.poses.count>10){V.clip=SIM.raidLastPoses(R.poses,RAID_VIEW.clip);V.id++;V.rate=1;}
  return st;}
function raidHudInit(){$("raidLive").innerHTML=`<div class="rdh rdlh"><div class="rd-spd"><b id="rdlV">0</b><i>km/h</i></div><div class="rd-g"><b id="rdlL">1</b><i id="rdlLi">lap</i></div><div class="rd-lt"><b id="rdlO">20</b><i>hottest oil °C</i></div><div class="rd-lt"><b id="rdlW">0%</b><i>worst wear</i></div></div>
  <canvas id="rdlCv" class="rdlcv" aria-label="The hottest damper's oil temperature so far, against its red line" role="img"></canvas><div class="ph-lbl" style="margin-top:4px"><span id="rdlP"></span><span id="rdlD"></span></div>`;}
function raidHud(){if(!RD||!RD.r)return;const r=RD.r,s=r.s,v=$("rdlV");if(!v)return;let hot=0;for(const t of s.oilTemp)if(t>hot)hot=t;
  const red=RD.redC,hc=hot-273.15,w=SIM.raidWorstDamage(r.run.w);
  v.textContent=Math.round(r.lapSpeed*3.6*(r.rig.pieces[r.piece]?r.rig.pieces[r.piece].pace:1));$("rdlL").textContent=r.lap;$("rdlLi").textContent=`lap of ${r.rig.maxLaps}`;
  const o=$("rdlO");o.textContent=Math.round(hc);o.style.color=hc>=red?"var(--crit)":hc>=RD.warmC?"var(--warn)":"";
  const ww=$("rdlW");ww.textContent=Math.round(w*100)+"%";ww.style.color=w>=0.8?"var(--crit)":w>=0.5?"var(--warn)":"";
  $("rdlP").innerHTML=r.done?(r.run.w.broken?`<b>Broke</b> · ${esc((RAID_FAIL_W[r.run.w.broken.kind]||{n:"something gave"}).n)}`:"<b>All laps done</b>"):`<b>${r.piece===0?"Washboard":"Rough gravel"}</b> · ${((r.run.w.distance-r.lapStart)/1000).toFixed(2)} km into the lap`;
  $("rdlD").textContent=`${(r.run.w.distance/1000).toFixed(1)} km`;
  const H=r.history,cv=$("rdlCv");if(cv&&H.oil.length>1){const n=H.oil.length,st=Math.max(1,Math.floor(n/240)),xs=[],oil=[];for(let i=0;i<n;i+=st){xs.push(H.distance[i]/1000);oil.push(H.oil[i]-273.15);}
    xs.push(r.run.w.distance/1000);oil.push(hc);
    raidPlot(cv,{xs,x0:0,x1:Math.max(2,xs[xs.length-1]),lines:[{v:oil,col:"#d97757",w:2}],warm:RD.warmC,limit:red,small:true});}
  const b=$("raidSpdB");if(b)b.textContent=RD.speed+"×";}
/* the engine's note follows the lap's speed: about a third of the rev range at 40 km/h, rising as the ladder climbs */
function raidRpm(r){const id=S.cfg.idle||850,red=S.cfg.redline||6000,f=Math.min(1,r.lapSpeed/33);return id+(red-id)*(0.3+0.45*f);}
function raidStart(){
  const k=raidEnvFix(),c=raidClsOf(k),snap=testSnap(),refund=()=>{if(career()){C().cash+=testCost();hud();}};let res,T;
  try{res=SIM.simulate(snap.cfg,stdEnv({testType:"pull"}));}catch(err){testing=false;refund();renderTest();toast("The engine wouldn't run");return;}
  if(res.fails&&res.fails.length){testing=false;refund();toast(`It wouldn't make a lap: ${String(res.fails[0]).toLowerCase()} on the dyno first`);renderTest();return;}
  try{T=raidTruckFor(k,res);}catch(err){testing=false;refund();renderTest();toast("That truck can't be built");console.error("[raid]",err);return;}
  if(T.probs.length){testing=false;refund();toast("Can't run: "+raidProbTxt(T.probs[0],k));renderTest();return;}
  const rig=SIM.RAID_RIGS.washboardLadder,r=SIM.raidStartLaps(T.truck.ride,T.truck.wear,rig,RAID_SEED,{airTemp:RAID_AIR,poses:RAID_VIEW.poses});
  const dm=T.truck.ride.front.damper,t0=performance.now(),lens=rig.pieces.map(p=>p.length),b=T.truck.ride.cgToRear;
  /* the view opens on the truck sitting on the line under the arch, then the sim starts */
  const view={id:0,clip:[{t:0,distance:b,piece:0,x:b,speed:0,ground:0,z:0,pitch:0,roll:0,wheelZ:[0,0,0,0]}],rate:1,focus:null,coast:false,dims:raidViewDims(T),lens,lap:lens.reduce((s,x)=>s+x,0),stageUntil:t0+RAID_VIEW.stageMs,seen:false,endAt:0};
  RD={k,cls:c,snap,res,T,rig,r,speed:+S.env.raidSpd||2,last:t0,finished:false,skip:false,doneAt:null,acc:0,warmC:dm.warmFrom-273.15,redC:dm.redLine-273.15,was:raidBest(k),view};
  $("app").classList.add("onstrip");
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("raidCtl").style.display="";raidHudInit();raidHud();
  $("testProg").classList.remove("done");sfx("start");scrollCtlIntoView("raidCtl");
  let hudT=0;
  const step=()=>{if(!RD||RD.finished)return;const now=performance.now(),dt=Math.min(0.1,(now-RD.last)/1000);RD.last=now;const R=RD.r,V=RD.view;
    if(!R.done&&(RD.skip||!V.seen||now>=V.stageUntil)){if(RD.skip){const t0=performance.now();while(!R.done&&performance.now()-t0<RAID_SKIP_MS)SIM.raidAdvanceLaps(R,2000);}
      else{RD.acc+=dt*RAID_SIMRATE*RD.speed*500;const n=Math.min(RAID_FRAME_MAX,Math.floor(RD.acc));if(n>0){SIM.raidAdvanceLaps(R,n);RD.acc-=n;}if(RD.acc>RAID_FRAME_MAX)RD.acc=0;}}
    if(R.done&&RD.doneAt==null){RD.doneAt=now;const bk=R.run.w.broken;
      if(bk){failFlash(300);V.clip=SIM.raidLastPoses(R.poses,RAID_VIEW.replay);V.rate=RAID_VIEW.slow;V.focus={corner:bk.corner,kind:bk.kind,zone:bk.zone||null};}
      else{winFlash();buzz([30,40,30,40,90]);V.clip=SIM.raidLastPoses(R.poses,1.2);V.rate=1;V.coast=true;}
      if(V.clip.length<2)V.clip=[V.clip[V.clip.length-1]||{t:0,distance:b,piece:0,x:b,speed:0,ground:0,z:0,pitch:0,roll:0,wheelZ:[0,0,0,0]}];V.id++;V.ends0=null;}
    const vs=raidView(now);
    if(R.done&&vs&&V.ends0==null)V.ends0=vs.ends;
    if(R.done&&vs&&!V.endAt&&(V.coast||vs.ends>V.ends0))V.endAt=now+(V.coast?1000*(1.2+V.clip[V.clip.length-1].speed/RAID_VIEW.brake)+RAID_VIEW.coastMs:RAID_VIEW.holdMs);
    if(R.lap!==RD.lapSeen){if(RD.lapSeen&&!R.done)buzz(8);RD.lapSeen=R.lap;}
    if((hudT+=dt)>0.12||R.done){hudT=0;raidHud();}
    run.on=!R.done;run.rpm=R.done?run.rpm*0.9:raidRpm(R);run.load=R.done?0:0.45;$("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*R.lap/R.rig.maxLaps)+"%";
    const shown=V.seen?(V.endAt&&now>=V.endAt)||now-RD.doneAt>RAID_VIEW.maxMs:now-RD.doneAt>1600;   // with the 3D view: once it has shown the break (or the stop); without it, as before
    if(R.done&&(RD.skipEnd||shown))raidFinish();else requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
/* skip: the rest of the ladder at once (a few frames' worth on a phone), then the break's replay; skip again for the result */
function raidSkip(){if(!RD||RD.finished)return;if(RD.r.done){RD.skipEnd=true;return;}RD.skip=true;}
(()=>{$("raidSkip").addEventListener("click",()=>raidSkip());
  $("raidSpdB").addEventListener("click",()=>{if(!RD)return;RD.speed=RD.speed>=8?1:RD.speed*2;S.env.raidSpd=RD.speed;$("raidSpdB").textContent=RD.speed+"×";save();});})();
/* how each trace channel reads on screen: SI to the screen's unit, and the warm and limit lines (Bump Stop's report) */
function raidPlan(id,b,T){const end=b.corner>=2?"rear":"front",ride=T.ride[end],wear=T.wear[end],WS=SIM.RAID_WARM_SHARE,K=273.15,share=l=>({warm:l*WS,limit:l});
  switch(id){
    case "oilTemp":return{sc:v=>v-K,warm:ride.damper.warmFrom-K,limit:ride.damper.redLine-K};
    case "travel":return{sc:v=>v*100,warm:(ride.bumpTravel-ride.bumpStopLength)*100,limit:ride.bumpTravel*100};   // amber once on the bump stop, red at the hard limit
    case "load":return Object.assign({sc:v=>v/1000},share(wear.mount.ultimate/1000));
    case "hardStop":return Object.assign({sc:v=>v/1000},share(wear.bottoming.ultimate/1000));
    case "tireSquash":return{sc:v=>v*100,warm:wear.tire.bruiseFrom*100,limit:wear.tire.pinchAt*100};
    case "edge":return{sc:v=>v*100,warm:wear.tire.sharpEdge*100,limit:null};
    case "jointAngle":return Object.assign({sc:v=>v*180/Math.PI},share(wear.axle.maxAngle*180/Math.PI));
    case "jointTorque":case "frameFront":case "frameRear":return{sc:v=>v/1000,warm:null,limit:null};
    case "frameTwist":return Object.assign({sc:v=>v/1000},share(T.wear.frame.centre.ultimate/1000));
    default:return Object.assign({sc:v=>v*100},share(100));}}   // strength in use and every damage bar: a share, over the limit at 100%
/* the break's trace, kept small for the save: every other sample (50 a second), four figures */
function raidTraceKeep(tr,b,T){if(!tr||!tr.channels)return null;const F=SIM.RAID_FAILURES[b.kind],ids=(F.corner.length?F.corner:F.frame).filter(id=>Array.isArray(tr.channels[id]));
  return{dt:0.02,ch:ids.map(id=>{const p=raidPlan(id,b,T),v=tr.channels[id].filter((_,i)=>i%2===0).map(x=>+(+p.sc(x).toPrecision(4)));
    return{id,v,warm:p.warm!=null?+p.warm.toPrecision(4):null,limit:p.limit!=null?+p.limit.toPrecision(4):null};})};}
/* the oil heat and the wear over the whole run, binned to 300 points at most (the hottest and the worst of each bin) */
function raidHistKeep(H){const n=H.distance.length,m=Math.min(n,300),o={d:[],oil:[],wear:[]};
  for(let i=0;i<m;i++){const a=Math.floor(i*n/m),z=Math.max(a+1,Math.floor((i+1)*n/m));let oil=-Infinity,w=0;
    for(let j=a;j<z;j++){if(H.oil[j]>oil)oil=H.oil[j];if(H.wear[j]>w)w=H.wear[j];}
    o.d.push(Math.round(H.distance[z-1]));o.oil.push(+(oil-273.15).toFixed(1));o.wear.push(+(w*100).toFixed(1));}
  return o;}
/* does a fix make sense for this truck? A part that's no better than the fitted one, or a slider already as far as it goes, doesn't
   (Bump Stop's fixUseful, without the years: every part is there) */
function raidFixOk(t,end,b){const d=SIM.raidFindPart(b.parts.dampers),all=SIM.raidPartsFor(b.cls,"dampers"),set=b[end],c=d.clicks;
  if(t==="damperSize")return all.some(p=>p.heat>d.heat);
  if(t==="compression"){if(c.compHigh>0)return set.compHigh>-c.compHigh;if(c.compLow>0)return set.compLow>-c.compLow;return all.some(p=>p.clicks.compLow>0||p.clicks.compHigh>0);}
  if(t==="lessRebound"){if(c.rebound>0)return set.rebound>-c.rebound;return all.some(p=>p.clicks.rebound>0);}
  if(t==="spoolValve")return !d.spool&&all.some(p=>p.spool!==undefined);
  return true;}
/* where a fix goes on the setup screen: "slot:<slot>", "set:<end>:<setting>", or "" (a slower pace waits for the raids) */
function raidFixJump(t,end,b){const c=SIM.raidFindPart(b.parts.dampers).clicks,sl=k=>`set:${end}:${k}`;
  switch(t){
    case "damperSize":case "spoolValve":return "slot:dampers";
    case "compression":return c.compHigh>0?sl("compHigh"):c.compLow>0?sl("compLow"):"slot:dampers";
    case "lessRebound":return c.rebound>0?sl("rebound"):"slot:dampers";
    case "springRate":return sl("springRate");case "bumpStops":return sl("bumpStop");case "rideHeight":return sl("preload");case "limitStraps":return sl("droopLimit");case "tirePressure":return sl("tirePressure");
    case "mounts":return "slot:"+(end==="front"?"frontSusp":"rearSusp");case "axles":return "slot:axles";case "tireCasing":return "slot:tires";case "beadlocks":return "slot:wheels";
    case "frame":case "gussets":return "slot:frame";}
  return "";}
function raidFixList(b,build){const end=b.corner>=2?"rear":"front";
  return SIM.RAID_FAILURES[b.kind].fixes.filter(t=>raidFixOk(t,end,build)).slice(0,3).map(t=>({t,j:raidFixJump(t,end,build)}));}
function raidFinish(){
  if(!RD||RD.finished)return;RD.finished=true;const {k,cls,snap,res,T,rig}=RD,same=testSame(snap),L=SIM.raidLapResult(RD.r),bk=L.broken,build=T.truck.build;
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRaid)ENGINE_VIS.setRaid({on:false});$("app").classList.remove("onstrip");}},1800);
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("raidCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const laps=L.laps,lastLap=laps[laps.length-1],K=273.15,dmgOf=l=>{let m=0;for(const a of Object.values(l.damage))for(const x of a)if(x>m)m=x;return m;};
  const r={cls:k,rig:"washboardLadder",laps:laps.length,maxLaps:rig.maxLaps,topKmh:lastLap?+(lastLap.speed*3.6).toFixed(1):0,mass:Math.round(T.truck.mass),hp:raidHp(T.eng.power),
    hotC:Math.round(laps.reduce((m,l)=>Math.max(m,...l.peakTemp),0)-K),bottoms:laps.reduce((n,l)=>n+l.bottomOuts,0),warmC:Math.round(RD.warmC),redC:Math.round(RD.redC),
    lapRows:laps.map(l=>({lap:l.lap,kmh:+(l.speed*3.6).toFixed(1),oil:Math.round(Math.max(...l.peakTemp)-K),bot:l.bottomOuts,dmg:Math.round(dmgOf(l)*100),end:Math.round(l.endDistance)})),
    hist:raidHistKeep(L.history),broken:bk?{kind:bk.kind,corner:bk.corner,zone:bk.zone,lap:L.brokenLap,kmh:+(bk.speed*3.6).toFixed(1),fatigue:!!bk.fatigue}:null,
    trace:bk?raidTraceKeep(L.trace,bk,T.truck):null,fixes:bk?raidFixList(bk,build):[],was:RD.was?{laps:+RD.was.laps,kind:RD.was.kind||null}:null};
  raidChOn=0;
  const score=x=>(+x.laps)+(x.kind?0:0.5);
  if(same&&!ff){const P=recBucket("raid"),was=raidBest(k),me={laps:r.laps,kmh:r.broken?r.broken.kmh:r.topKmh,kind:bk?bk.kind:null};
    if(!was||score(me)>score(was)||(score(me)===score(was)&&me.kmh>+was.kmh)){P[k]=Object.assign(me,recTag());r.pb=true;}}
  const res2=Object.assign({},res,{raid:r});S.last={hash:snap.h,cfg:snap.cfg,env:stdEnv(),res:res2};
  const W=bk?RAID_FAIL_W[bk.kind]:null,sc=bk?`${W.n} on lap ${r.broken.lap} at ${Math.round(r.broken.kmh)} km/h`:`all ${r.laps} laps, nothing broke`;
  if(career()&&same){addWear(0.3,hKey(snap.h));logEvent(`${RAID_VENUE}: ${cls.name}, ${sc}`,bk?"":"good");hud();}
  toast(bk?sc:`Lasted ${sc}`);
  if(same)achCheck({type:"raid",r});
  RD.r=null;save();recompute();renderTest();revealVerdict();
}
