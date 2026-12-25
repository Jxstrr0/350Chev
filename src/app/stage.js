/* ===================== THE CAR AT THE TRACK, BEHIND EVENT SETUP (1.76.225.0) =====================
   While an event's setup screen is up, the 3D view shows the car on the start line instead of the workshop, and the view is about half the
   screen on a phone. Two things here, kept apart because the scene takes a moment to build:
   stgLay: the layout. html.onstage while an event is open and nothing is running or covering it; html.stagelo when the list below needs the
     room (a row open, Car setup, Results). The event's name and Back sit over the sky on a phone (#evHead moves into #view).
   stgSync: the picture. ENGINE_VIS.stage(kind, frame) with the still frame app/warm.js makes, warmed first so the switch doesn't stall;
     ENGINE_VIS.stage(null) before a run takes the scene over.
   A new way to cover the 3D view during setup needs its class in stgOpen. */
var STG={t:0,kind:"",warm:{}};   // var: renderEnv can run before this line on boot
const STG_OFF=["photo","troom","pewhome"];
/* an event's setup screen is up and nothing covers the 3D view */
function stgOpen(){const d=document.documentElement.classList,a=$("app").classList;
  return !!EH.t&&curTab==="events"&&!testing&&trackEvt(S.env.testType)&&!ER&&!a.contains("onstrip")&&!a.contains("td")&&!$("tab-events").classList.contains("pcw")&&!STG_OFF.some(c=>d.contains(c));}
/* the car at the start line, or on a race night the pits between rounds, which have a scene and tags of their own (pitsSync, drag.js) */
function stgFree(){return stgOpen()&&!(S.env.testType==="drag"&&rnCur());}
function stgLay(){const de=document.documentElement,on=stgOpen(),h=$("evHead"),pg=$("tab-events"),v=$("view");
  de.classList.toggle("onstage",on);de.classList.toggle("stagelo",on&&(!!EVR.k||$("evSlot").dataset.evt!=="setup"));
  const up=on&&!deskOn();if(up!==(h.parentElement===v)){if(up)v.appendChild(h);else pg.insertBefore(h,pg.firstChild);}
  if(!stgFree())stgSync();}
/* renderEnv calls this after every change; a scene that is already up takes the new setting at once */
function stgSoon(){stgLay();clearTimeout(STG.t);if(stgFree())STG.t=setTimeout(stgSync,STG.kind?40:260);}
function stgSync(){clearTimeout(STG.t);const t=S.env.testType;let w=null;
  if(stgFree()&&!simNeeds(t)&&!run.fail&&ENGINE_VIS.stage)try{w=evWarmFrame(t);}catch(e){}
  if(!w){if(STG.kind){STG.kind="";ENGINE_VIS.stage(null);glassVenue();}return;}
  if(!ENGINE_VIS.scenesReady()){STG.t=setTimeout(stgSync,400);return;}
  /* the first time at a venue: build it and hand its shaders to the graphics card, then give them a moment */
  if(STG.kind!==w[0]&&!STG.warm[w[0]]){STG.warm[w[0]]=1;let ok=false;try{ok=ENGINE_VIS.warm(w[0],w[1]);}catch(e){}if(ok){STG.t=setTimeout(stgSync,350);return;}}
  if(ENGINE_VIS.stage(w[0],w[1])&&STG.kind!==w[0]){STG.kind=w[0];glassVenue();}}
(()=>{if(!window.MutationObserver)return;const mo=new MutationObserver(()=>{const on=stgOpen();if(on!==document.documentElement.classList.contains("onstage"))stgSoon();});
  mo.observe($("app"),{attributes:true,attributeFilter:["class"]});mo.observe(document.documentElement,{attributes:true,attributeFilter:["class","data-tab"]});})();
