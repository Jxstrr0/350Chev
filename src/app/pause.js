/* ===================== PAUSE (1.76.235.0) =====================
   Any event run can be paused: the button at the top left of the 3D view, Esc, Start on a controller, or the phone putting the game away
   mid-run. Every run, scene and effect keeps time by performance.now() and requestAnimationFrame, so the pause is one clock for all of them:
   while it is on, the clock stands still and frames wait (RAF0 is the browser's own). No run needs to know. A new run only has to keep
   time by those two, never by Date.now() or a long setTimeout. The sound stops with ENGINE_SOUND.hold.
   A run you are driving counts 3, 2, 1 before it goes on. Restart and Leave the run are for the Test cell: a career run counts once it has
   started (its fee and its week are spent), and so does a daily brief, a race night, a pull-off and a lesson. */
const PZ={on:false,off:0,at:0,held:[],t:0,kind:null};
const NOW0=performance.now.bind(performance),RAF0=window.requestAnimationFrame.bind(window),CAF0=window.cancelAnimationFrame.bind(window);
performance.now=()=>(PZ.on?PZ.at:NOW0())-PZ.off;
window.requestAnimationFrame=cb=>{const id=RAF0(ts=>{if(PZ.on)PZ.held.push([id,cb]);else cb(ts-PZ.off);});return id;};
window.cancelAnimationFrame=id=>{CAF0(id);PZ.held=PZ.held.filter(h=>h[0]!==id);};
/* kind: [control block, the run, how its scene is put away]. The run's loop stops by itself once .finished is set */
const PZ_RUN={drag:["dragCtl",()=>DR,"setStrip"],pull:["pullCtl",()=>PR,"setPull"],salt:["saltCtl",()=>SR,"setSalt"],bog:["bogCtl",()=>BR,"setBog"],boat:["boatCtl",()=>BT,"setBoat"],
  hill:["hillCtl",()=>HC,"setHill"],oval:["ovalCtl",()=>OV,"setOval"],road:["roadCtl",()=>RT,"setRoad"],e24:["e24Ctl",()=>ER],watch:["pcwCtl",()=>PCW]};
function runKind(){if(!testing)return null;for(const k in PZ_RUN){const [c,f]=PZ_RUN[k],r=f();if(r&&!r.finished&&$(c).style.display!=="none")return k;}return null;}
function pzHands(k){const r=PZ_RUN[k][1]();return !r.auto&&k!=="road"&&k!=="e24"&&k!=="watch";}   // you are driving
function pzCanQuit(k){return !career()&&k!=="e24"&&k!=="watch"&&!dy&&!ff&&!(typeof LS!=="undefined"&&LS)&&!PO&&!(k==="drag"&&rnLive());}
function pauseOn(){const k=runKind();if(PZ.on||!k)return false;clearInterval(PZ.t);
  if(spaceHeld)spaceUp(true);
  PZ.at=NOW0();PZ.on=true;PZ.kind=k;if(ENGINE_SOUND.hold)ENGINE_SOUND.hold(true);if(typeof clipPause==="function")clipPause(true);
  const quit=pzCanQuit(k);$("pzQuit").hidden=!quit;$("pzNote").hidden=quit;
  $("pzNote").textContent=k==="watch"?PCW.kind==="own"?"Your run, played back.":"Your team's race, run back.":dy&&k==="drag"?"The first pass of the day is the one that counts.":career()?"A career run counts from the moment it starts.":k==="e24"?"To stop early, retire the car.":"";
  $("pzVol").value=S.vol;$("pzVolL").textContent=S.sound===false?"off":S.vol+"%";$("pzCount").hidden=true;$("pzBox").hidden=false;$("paused").hidden=false;$("pzGo").focus({preventScroll:true});return true;}
function pzFree(){if(!PZ.on)return;clearInterval(PZ.t);PZ.t=0;const H=PZ.held;PZ.held=[];PZ.off+=NOW0()-PZ.at;PZ.on=false;$("paused").hidden=true;
  if(ENGINE_SOUND.hold)ENGINE_SOUND.hold(false);if(typeof clipPause==="function")clipPause(false);
  /* each waiting frame goes round once more, and keeps the number it can be cancelled by */
  for(const [id,cb] of H)RAF0(ts=>{if(PZ.on)PZ.held.push([id,cb]);else cb(ts-PZ.off);});}
function pauseOff(){if(!PZ.on||PZ.t)return;if(!pzHands(PZ.kind)){pzFree();return;}
  let n=3;const c=$("pzCount");$("pzBox").hidden=true;c.hidden=false;c.textContent=n;
  PZ.t=setInterval(()=>{if(--n<1){pzFree();return;}c.textContent=n;},550);}
/* leave a run without a result, in the Test cell. again: straight back to the line */
function pzQuit(again){const k=PZ.kind,r=k&&PZ_RUN[k][1]();if(!PZ.on||!r||!pzCanQuit(k))return;r.finished=true;pzFree();
  RAF0(()=>RAF0(()=>{   // the run's own loop has come round and seen it is over
    testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$(PZ_RUN[k][0]).style.display="none";$("testProg").classList.add("done");$("testProg").style.width="0";
    ENGINE_VIS.setAutoRotate(null);if(typeof annStop==="function")annStop();if(k==="drag"){shudStop(0);if(r.n2o){if(soundReady)ENGINE_SOUND.nitrous(null);ENGINE_VIS.stripN2O(null);}}
    if(!again){const off=ENGINE_VIS[PZ_RUN[k][2]];if(off)off({on:false});$("app").classList.remove("onstrip");}
    renderTest();if(again)$("runTest").click();}));}
(()=>{const b=document.createElement("button");b.type="button";b.id="pzBtn";b.setAttribute("aria-label","Pause");b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';$("view").appendChild(b);
  const w=document.createElement("div");w.id="paused";w.className="popcard";w.hidden=true;w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Paused");
  w.innerHTML='<div class="pcbox" id="pzBox"><h2>Paused</h2><p id="pzNote"></p><div class="lbl"><span>Sound volume</span><b id="pzVolL"></b></div><input type="range" id="pzVol" min="0" max="100" aria-label="Sound volume"><button type="button" class="btn pri" id="pzGo">Resume</button><div class="row" id="pzQuit"><button type="button" class="btn" id="pzLeave">Leave the run</button><button type="button" class="btn" id="pzAgain">Restart</button></div></div><div id="pzCount" role="status" hidden></div>';
  $("app").appendChild(w);
  b.addEventListener("click",pauseOn);$("pzGo").addEventListener("click",pauseOff);$("pzLeave").addEventListener("click",()=>pzQuit(false));$("pzAgain").addEventListener("click",()=>pzQuit(true));
  $("pzVol").addEventListener("input",e=>{const v=$("vol");v.value=e.target.value;v.dispatchEvent(new Event("input",{bubbles:true}));$("pzVolL").textContent=e.target.value+"%";});
  $("pzVol").addEventListener("change",()=>$("vol").dispatchEvent(new Event("change",{bubbles:true})));
  /* the view changed shape under the pause (the phone was turned): let one frame through, a sixtieth on, so it isn't left blank */
  if(window.ResizeObserver)new ResizeObserver(()=>{if(!PZ.on||PZ.t)return;setTimeout(()=>{if(!PZ.on)return;const H=PZ.held;PZ.held=[];PZ.at+=17;for(const [,cb] of H)cb(PZ.at-PZ.off);},120);}).observe($("view"));
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&runKind()){if(PZ.t){clearInterval(PZ.t);PZ.t=0;$("pzCount").hidden=true;$("pzBox").hidden=false;}else pauseOn();}});
  document.addEventListener("keydown",e=>{if(ASK.on)return;
    if(PZ.on){if(e.key==="Escape"&&!e.repeat){pauseOff();e.preventDefault();}else if(!["Tab","Enter"," ","ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();
      if(e.key!=="Tab")e.stopPropagation();return;}
    if(e.key==="Escape"&&!e.repeat&&!modalTop()&&$("glPop").hidden&&pauseOn()){e.preventDefault();e.stopPropagation();}},true);
})();
