/* ===================== SOUND & IDLE ===================== */
let soundReady=false;
/* one-shot sound events (start, fail, bov) only when sound is on: event("start") builds the graph and sets it running */
function sfx(n){if(typeof repNote==="function")repNote("s",n);if(soundReady&&S.sound)ENGINE_SOUND.event(n);}
function ensureSound(){try{ENGINE_SOUND.init();ENGINE_SOUND.setVolume(S.vol/100);soundReady=true;if(S.sound)ENGINE_SOUND.start();}catch(e){console.warn(e);}}
$("sndBtn").addEventListener("click",()=>{S.sound=!S.sound;ensureSound();if(S.sound){ENGINE_SOUND.start();setTimeout(applySoundQuality,50);}else{ENGINE_SOUND.stop();if(AB.playing)abStop();}$("sndBtn").classList.toggle("on",S.sound);save();toast(S.sound?"SOUND ON":"SOUND OFF");});
$("idleBtn").addEventListener("click",()=>{run.idle=!run.idle;$("idleBtn").classList.toggle("on",run.idle);if(run.idle){ensureSound();if(!S.sound){S.sound=true;$("sndBtn").classList.add("on");ENGINE_SOUND.start();}sfx("start");}});
let lastT=performance.now(),idleRpm=0,idleTarget=0,visRpm=0,visLoad=0,alsHot=0;
/* ---------- sound bench: hold two builds and switch between them ----------
   Differences in an engine note are almost impossible to judge from memory
   between taps, so the bench keeps both configs loaded and plays either one at
   a fixed rpm and throttle. It drives the sound directly and takes the picture
   with it, so what you see matches what you hear. */
const AB={A:null,B:null,playing:null,rpm:4000,load:1};
function abLabel(cfg){if(!cfg)return"empty";
  const r=SIM.simulate(cfg,simEnv({testType:"pull"}));
  return `${cfg.layout} ${fmtDisp(r.Vd/1000,"")} · ${Math.round(r.peakHp)}hp · ${OPT.asp[cfg.asp].name.split(" ")[0]}`;}
function abRender(){
  $("abAname").textContent=AB.A?abLabel(AB.A):"empty";
  $("abBname").textContent=AB.B?abLabel(AB.B):"empty";
  $("abA").classList.toggle("on",AB.playing==="A");
  $("abB").classList.toggle("on",AB.playing==="B");
  document.querySelectorAll("#abPlay button").forEach(b=>b.classList.toggle("on",b.dataset.abplay===AB.playing));
  $("v-abrpm").textContent=AB.rpm.toLocaleString()+" rpm";
  $("v-abload").textContent=Math.round(AB.load*100)+"%";
  $("abHint").textContent=AB.playing?`Playing ${AB.playing}. Tap the other one: the switch is instant.`
    :(AB.A&&AB.B)?"Both loaded. Tap Play A, then Play B.":"Capture a build into A, change something, capture it into B.";}
function abPlay(k){
  if(!AB[k]){toast("Capture a build into "+k+" first");return;}
  if(testing){toast("Wait for the run to finish");return;}
  if(!S.sound){S.sound=true;$("sndBtn").classList.add("on");}
  ensureSound();AB.playing=k;abRender();buzz(8);
}
function abStop(){AB.playing=null;abRender();}
$("abSec").addEventListener("click",e=>{
  if(e.target.closest("#abSec > .acch")){const f=$("abSec");advSet(f,!f.classList.contains("open"));buzz(4);return;}
  const cap=e.target.closest("[data-abcap]");if(cap){AB[cap.dataset.abcap]=Object.assign({},S.cfg);abRender();toast(`Captured into ${cap.dataset.abcap}`);buzz(10);return;}
  const ld=e.target.closest("[data-abload]");if(ld){const c=AB[ld.dataset.abload];if(!c){toast("That slot is empty");return;}if(testing){toast("Let the run finish first");return;}
    fuelFit(c);benchPut(c,{name:S.name,msg:`${ld.dataset.abload} is on the stand.`});return;}
  const pl=e.target.closest("[data-abplay]");if(pl){abPlay(pl.dataset.abplay);return;}
  if(e.target.closest("#abStop")){abStop();return;}
  const nr=e.target.closest("[data-abr]");if(nr){AB.rpm=Math.max(900,Math.min(9000,AB.rpm+ +nr.dataset.abr*250));$("abRpm").value=AB.rpm;abRender();return;}
  const nl=e.target.closest("[data-abl]");if(nl){AB.load=Math.max(0.1,Math.min(1,AB.load+ +nl.dataset.abl*0.05));$("abLoad").value=Math.round(AB.load*100);abRender();return;}
});
$("abSec").addEventListener("input",e=>{
  if(e.target.id==="abRpm"){AB.rpm=+e.target.value;abRender();}
  else if(e.target.id==="abLoad"){AB.load=+e.target.value/100;abRender();}});

/* diesel exhaust opacity at this rpm: the sim's smoke curve, scaled by how hard the pedal is down */
function dieselSmoke(q,rpm,load){
  const isD=SIM.isDiesel(S.cfg);
  if(!isD||!q||!q.smokeCurve||!q.rpms)return 0;
  const R=q.rpms,C=q.smokeCurve;let i=0;while(i<R.length-1&&R[i+1]<rpm)i++;
  const k=R[i+1]>R[i]?Math.min(1,Math.max(0,(rpm-R[i])/(R[i+1]-R[i]))):0,v=C[i]+((C[Math.min(i+1,C.length-1)]??C[i])-C[i])*k;
  return (v||0)*Math.min(1,load);
}
let thrT=0;   // last time the throttle readout was written
function tick(now){
  if(!ENGINE_VIS.frameDue(now)){requestAnimationFrame(tick);return;}
  const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;
  const L=LAYOUTS[S.cfg.layout];
  let rpm=run.rpm,load=run.load,on=run.on;
  const rotP=isRot(S.cfg)?(SIM.OPT.rotPort[S.cfg.rotPort]||SIM.OPT.rotPort.side):null,camV=rotP?30+75*rotP.overlap:S.cfg.cam;   // a rotary's port overlap plays the part of a cam
  const tsIdle=!rotP&&isTs(S.cfg)&&quick&&quick.twoStroke?quick.twoStroke.idleRpm:0;
  if(!testing){const idleBase=rotP?rotP.idle:tsIdle?tsIdle:SIM.isDiesel(S.cfg)?(S.cfg.bore*S.cfg.stroke>=9e3?650:700):S.cfg.cam>70?1300:S.cfg.cam>45?1000:800;thrSpring(now);const th=run.thr,lope=1-Math.min(1,th*4);idleTarget=run.idle?idleBase+th*Math.max(0,S.cfg.redline-idleBase)+lope*(Math.sin(now/300)*20*(1+camV/50)+(camV>65?Math.random()*60:0)):0;idleRpm+=(idleTarget-idleRpm)*Math.min(1,dt*(run.idle?2.5:4));rpm=idleRpm;load=run.idle?0.08+0.14*th:0;on=idleRpm>150;
    if(run.idle&&now-thrT>150){thrT=now;$("thrRpm").textContent=Math.round(idleRpm/50)*50;}}
  /* a finger on the dyno curve (DS, test.js): the engine holds the rpm under it at full throttle, and follows it both ways without the
     slow spin-down; idleRpm rides along so letting go spins it down from there to the idle (or to a stop) the usual way */
  const scrub=!testing&&DS.hold&&DS.rpm!=null&&!(AB.playing&&AB[AB.playing]);if(scrub){rpm=DS.rpm;load=1;on=true;idleRpm=DS.rpm;}
  /* the picture follows the rpm with inertia: a test ending or a stall spins down instead of freezing.
     On the drag strip (a pass, or Watch it for a drag team) the sim's rpm already carries the engine's own inertia, so the sound
     and the engine follow it within a frame or two: a shift drops the note as the car shifts, instead of sliding down for a second
     and a half after it (1.76.158.0). Only the spin-down once the pass is over keeps the slow fall. */
  const strip=testing&&on&&((S.env.testType==="drag"&&DR&&DR.d)||(PCW&&PCW.kind==="drag"));
  const tgt=on?rpm:0;visRpm+=(tgt-visRpm)*Math.min(1,dt*(strip?40:scrub?14:tgt>visRpm?9:1.6));if(!on&&visRpm<60)visRpm=0;
  visLoad+=((on?load:0)-visLoad)*Math.min(1,dt*(strip?30:7));   // the throttle too: the lift on a shift and the stab at the green land with the picture
  rpm=visRpm;load=visLoad;on=visRpm>40;
  glassHeat(now,on?rpm:0,S.cfg.redline);   // the glass rims warm with the revs (state.js)
  tachTick(on?rpm:0);   // and the round tach follows them (tach.js)
  /* anti-lag: fires on the lift after real load (end of a pull, the spin-down) — bangs in the sound, flame at the tip */
  let alsAct=0;{const a=alsOf(S.cfg);
    if(a&&testing&&DR&&DR.d&&S.env.testType==="drag")alsAct=DR.failed?0:DR.d.st.als||0;
    else if(a&&on){if(load>0.6&&rpm>0.45*S.cfg.redline)alsHot=1.4;else alsHot=Math.max(0,alsHot-dt);if(load<0.3&&rpm>Math.max(2200,0.35*S.cfg.redline)&&alsHot>0&&!run.fail)alsAct=a==="air"?1:0.8;}
    else alsHot=0;}
  if(ENGINE_VIS.als)ENGINE_VIS.als(alsAct);
  ENGINE_VIS.setRun({on,rpm,load,fail:run.fail,failKind:run.failKind,redline:S.cfg.redline,smooth:quick?quick.smooth:L.smooth,first:L.firstOrder,second:L.secondOrder,n:L.n,angle:L.angle,stroke:S.cfg.stroke,rodRatio:S.cfg.rodRatio,cam:camV,wear:quick&&wearInfo(quick)?wearInfo(quick).w:0,smoke:dieselSmoke(quick,rpm,load)});
  if(AB.playing&&AB[AB.playing]&&!testing){
    const c=AB[AB.playing],ev=simEnv({testType:"pull"}),ek=JSON.stringify(ev);
    if(!AB.sim||AB.sim.c!==c||AB.sim.ek!==ek)AB.sim={c,ek,r:SIM.simulate(c,ev)};   // one simulate per capture, not two per frame
    const r=AB.sim.r;
    if(soundReady&&S.sound){
      const rp=r.rpms,bc=r.boostCurve;
      let bb=0;
      if(c.asp!=="na"&&bc&&rp&&rp.length>1){
        const i=Math.min(rp.length-1,Math.max(0,Math.round((AB.rpm-rp[0])/Math.max(1,rp[1]-rp[0]))));
        bb=bc[i]*AB.load;
      }
      ENGINE_SOUND.set({rpm:AB.rpm,load:AB.load,cfg:c,layout:LAYOUTS[c.layout],boostBar:bb,
        knock:r.knock.retardDeg,profileId:undefined,diesel:SIM.isDiesel(c),clatter:r.clatter||0});
    }
    const cl=LAYOUTS[c.layout];
    ENGINE_VIS.setRun({on:true,rpm:AB.rpm,load:AB.load,fail:null,failKind:null,redline:c.redline,
      smooth:r.smooth,first:cl.firstOrder,second:cl.secondOrder,n:cl.n,angle:cl.angle,
      stroke:c.stroke,rodRatio:c.rodRatio,cam:c.cam});
    requestAnimationFrame(tick);return;
  }
  if(soundReady&&S.sound){
    // use the boost curve the sim actually computed for this engine; fall back to
    // a spool proxy only if there is no curve yet
    let boostBar=0;
    if(S.cfg.asp!=="na"&&on){
      const bc=quick&&quick.boostCurve,rp=quick&&quick.rpms;
      if(bc&&rp&&bc.length===rp.length&&rp.length>1){
        const i=Math.min(rp.length-1,Math.max(0,Math.round((rpm-rp[0])/Math.max(1,rp[1]-rp[0]))));
        boostBar=bc[i]*load;
      }else{
        const pd=OPT.asp[S.cfg.asp]&&(OPT.asp[S.cfg.asp].kind==="roots"||OPT.asp[S.cfg.asp].kind==="screw");
        const lag=pd?900:1500;
        boostBar=S.cfg.boost*Math.min(1,Math.max(0,(rpm-lag)/Math.max(1,S.cfg.redline*(pd?0.12:0.45))))*load;
      }
    }
    const wi=quick?wearInfo(quick):null;let dx=null;
    if(testing&&DR&&DR.d&&S.env.testType==="drag"&&!DR.failed){const st=DR.d.st;boostBar=st.boost*(on?1:0);
      dx={twoStep:{on:!!st.launch.armed&&st.launch.twoStep,retard:st.launch.retard},pops:st.launch.pops,als:st.als||0,tyre:st.phase==="burnout"&&st.burning?1:st.spin&&st.phase==="run"?0.55:0};}
    if(testing&&HC&&HC.run&&!HC.finished&&S.env.testType==="hill"){const st=HC.run.st,q=HC.prep.pts[0];boostBar=(q.boost>0?q.boost*Math.min(1,st.thr+0.1):0)*(on?1:0);dx={tyre:st.off?0.5:st.latUse>0.97&&st.v>15?0.25:0};}   // the hillclimb: boost while it is on the throttle, tyre noise at the limit
    if(testing&&RT&&!RT.finished&&S.env.testType==="road"){boostBar=(RT.bst||0)*(on?1:0);dx={tyre:RT.slip||0};}   // the road test: boost and tyre noise from the lap trace
    if(testing&&SR&&SR.p&&S.env.testType==="salt"&&!SR.failed){const st=SR.p.st;dx={tyre:st.phase==="run"&&!st.done?Math.min(1,Math.max(0,(st.slip-0.08)*3)):st.phase==="spin"?0.8:0};}
    if(testing&&BR&&BR.p&&S.env.testType==="bog"&&!BR.failed){const st=BR.p.st;boostBar=st.boost*(on?1:0);dx={tyre:st.phase!=="stage"&&!st.done?Math.min(1,Math.max(0,(st.slip-0.08)*1.6))*(st.phase==="pit"?0.8:1):0};}   // the mud bog: boost from the run, tyre noise from the wheelspin
    if(testing&&PR&&PR.p&&S.env.testType==="pull_sled"&&!PR.failed){const st=PR.p.st;boostBar=st.boost*(on?1:0);dx={tyre:st.phase==="pull"&&!st.done?Math.min(1,Math.max(0,(st.slip-0.1)*1.5)):0};}   // the sled: load from the run, tyre noise from the slip
    ENGINE_SOUND.set(Object.assign({rpm:on?rpm:0,load,cfg:S.cfg,layout:L,boostBar,wear:wi?wi.w:0,als:alsAct,
      knock:quick?quick.knock.retardDeg:0,profileId:(introFresh()?ffPreset().soundProfile:S.profileId)||undefined,diesel:SIM.isDiesel(S.cfg),clatter:(quick&&quick.clatter)||0},dx||{}));}
  requestAnimationFrame(tick);
}

/* ===================== TABS & BOOT ===================== */
let curTab="build";
/* each tab keeps its own place in the panel: a quick look at Team doesn't throw you back to the top of Build */
const tabScroll={};const calmScroll=()=>matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
/* A tap on the tab bar swaps the page and lets it paint first; the renders (bench, events, analysis, shop) run right after
   that frame. Anything else that calls showTab (tour, links, loading a build) still renders at once. */
let tabTok=0;
function tabRender(t){if(t==="test"||t==="events"){evSync(t);renderTest();}else{pitsSync();evPickRender();}if(t==="build"&&buildStale){buildStale=false;renderBuild();}if(t==="build"&&career())renderPresets();if(t==="analysis")renderAnalysis();if(t==="shop"||(t==="events"&&career()))renderShop();}   /* a career's Race tab opens on the race board, which renderShop paints */
function showTab(t,defer){if(t==="market"){t=career()?"events":"build";if(career()&&!testing&&typeof evhubLeave==="function")evhubLeave();}   /* the old Team tab (a lesson, a link, an old build) is the race board now: Race, out of any event (1.76.174.0) */
  anTab(t);setClose();if(t==="build"&&typeof rnBuildWarn==="function")rnBuildWarn();tabScroll[curTab]=$("panel").scrollTop;if(t!=="test"&&AB.playing)abStop();curTab=t;document.documentElement.setAttribute("data-tab",t);trayLay();document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));tabBead();document.querySelectorAll(".tabpage").forEach(p=>p.classList.toggle("on",p.id==="tab-"+t));
  const tok=++tabTok,fin=()=>{if(tok!==tabTok)return;tabTok++;tabRender(t);$("panel").scrollTop=tabScroll[t]||0;if(tourStep>=0)requestAnimationFrame(tourPlace);};
  if(!defer){fin();return;}
  const pn=$("panel");if(pn.scrollTop||tabScroll[t])pn.scrollTop=tabScroll[t]||0;   // (a page both at the top needs no scroll, so no forced layout here)
  requestAnimationFrame(()=>setTimeout(fin,0));setTimeout(fin,300);}   // the timer is for a hidden page, where frames don't come
/* a run just finished: the verdict sits under the run button and the sound bench, often below the fold.
   If it isn't fully in sight, bring it up to the top of the panel. Bench only. */
function revealVerdict(){const pn=$("panel"),v=$("verdict").firstElementChild;if(ff||(curTab!=="test"&&curTab!=="events")||!v)return;
  const pr=pn.getBoundingClientRect(),vr=v.getBoundingClientRect();
  const top=pr.top+pn.clientTop+8;
  const dk=$("runDock"),dr=dk&&dk.offsetParent?dk.getBoundingClientRect():null,bot=Math.min(pr.bottom,tabsTop(),dr&&dr.top>pr.top?dr.top:Infinity)-8;
  if(vr.top>=top&&vr.bottom<=bot)return;pn.scrollTo({top:pn.scrollTop+vr.top-top,behavior:calmScroll()});}
/* the floating tab bar's glass bead (css/ui-glass.css) slides under the active tab: its x and width come from that button.
   The first placement doesn't animate (.ready turns the spring on afterwards). */
function tabBead(){const d=$("tabBead"),b=document.querySelector("#tabs button.on");if(!d||!b)return;d.style.setProperty("--bx",b.offsetLeft+"px");d.style.setProperty("--bw",b.offsetWidth+"px");d.style.setProperty("--by",b.offsetTop+"px");d.style.setProperty("--bh",b.offsetHeight+"px");if(!d.classList.contains("ready")&&b.offsetWidth)requestAnimationFrame(()=>d.classList.add("ready"));}
/* Test cell vs Career tab bars (1.76.160.0, Kelbo, 8 Dec 2026: "a tool is a tool and not a game in the sandbox").
   Both have five tabs. The test cell is a physics bench, so html.tcell hides what is game there (css/style.css):
   no race board (race teams, sponsors and the week are career only), no trophy room or achievements in Analysis, and the
   Shop tab is called Bench, because in the test cell it is the bench of blueprints and the parts catalogue (app/shopsb.js).
   A career calls the Events tab Race (1.76.174.0, Kelbo, 18 Dec 2026: Team and Events were one place too many): its landing
   is the race board, the team's season over the event cards (app/evhub.js). */
const TAB_SHOP={career:["Shop",'<path d="M3 11l9-7 9 7v10H3z"/><path d="M7 21v-8h10v8"/><path d="M7 16h10"/>'],
  tcell:["Bench",'<path d="M2 10h20"/><path d="M4 10v10M20 10v10"/><path d="M4 15h16"/><path d="M8 10V5h4v5"/><path d="M12 7h3"/>']};
function tabsForMode(){const tc=!career(),b=document.querySelector('#tabs [data-tab="shop"]'),e=document.querySelector('#tabs [data-tab="events"]');document.documentElement.classList.toggle("tcell",tc);
  if(b){const L=TAB_SHOP[tc?"tcell":"career"],sv=b.querySelector("svg");if(sv&&sv.dataset.m!==L[0]){sv.innerHTML=L[1];sv.dataset.m=L[0];}if(b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=L[0];}
  if(e&&e.lastChild&&e.lastChild.nodeType===3)e.lastChild.nodeValue=tc?"Events":"Race";
  if(curTab==="market")curTab=tc?"build":"events";}
window.addEventListener("resize",tabBead);if(document.fonts)document.fonts.ready.then(tabBead);
document.querySelectorAll("#tabs button").forEach(b=>b.addEventListener("click",()=>{const again=b.dataset.tab===curTab;showTab(b.dataset.tab,!again);if(again){$("panel").scrollTo({top:0,behavior:calmScroll()});if(b.dataset.tab==="events")$("evHub").scrollTo({top:0,behavior:calmScroll()});}}));
/* engine view size: manual only. Nothing resizes it while you scroll — it stays where you put it,
   on every tab, across sessions. */
let miniView=false;
function setMini(m){miniView=!!m;$("app").classList.toggle("mini",miniView);if(miniView){$("app").classList.remove("peek");viewFree(null);}if(typeof detentLabel==="function")detentLabel();$("sizeBtn").classList.toggle("on",miniView);if(!$("viewTray").hidden){viewTray(true);setTimeout(()=>{if(!$("viewTray").hidden)viewTray(true);},320);}}
$("sizeBtn").addEventListener("click",()=>{setMini(!miniView);viewFree(null);S.viewMini=miniView;S.viewPeek=false;S.viewF=null;save();buzz(8);});
/* ===================== GESTURES (UI-GLASS-PLAN PR 5) =====================
   Phone layout only (html.desk keeps the mouse and keyboard exactly as they were), touch and pen only, pointer events throughout.
   1. Swipe the panel sideways to move to the next or previous tab (same path as a tab tap or the 1-6 keys), with a light rubber band
      at the first and last tab. Never from the 3D view, a slider or any input, a chart canvas, the tune map, a row that scrolls
      sideways, the results sheet, an open sheet or Settings, a tour, or while a test or an event scene is running.
   2. The grabber on the panel's top lip drags the panel up and down, and it stays wherever you let go (#app.free: the view's height
      as a share of the window in --viewf, saved in S.viewF, so it holds across tabs, sessions and a turn of the phone). Letting go near
      one of the three set heights snaps to it, and so does a quick flick: tall panel (the small engine view, #app.mini, the same state
      as the VIEW > Size button), half (the default) and peek (#app.peek: a tall engine view). Tap it to step through those three.
      The view resizes live while you drag; the ResizeObserver on #view above keeps ENGINE_VIS in step. */
const SWIPE_PX=60;
function swipeTabs(){return [...document.querySelectorAll("#tabs button[data-tab]")].filter(b=>b.offsetParent!==null).map(b=>b.dataset.tab);}
function swipeOff(t){const h=document.documentElement.classList;
  if(deskOn()||testing||h.contains("onevent")||h.contains("photo")||h.contains("troom"))return true;
  if($("sheet").classList.contains("on")||setOn()||$("intro").style.display!=="none"||tourStep>=0||ff)return true;
  if(t.closest("input,select,textarea,canvas,#rail,.mapt,.nud,.hlbtns,.boatbtns,#killBtn,#dragBtn,#pullBtn,[data-noswipe]"))return true;
  for(let el=t;el&&el!==$("panel");el=el.parentElement){if(el.scrollWidth>el.clientWidth+2){const ox=getComputedStyle(el).overflowX;if(ox==="auto"||ox==="scroll")return true;}}   // a row that scrolls sideways keeps its own swipe
  return false;}
let swipeSkipClick=0;
document.addEventListener("click",e=>{if(Date.now()<swipeSkipClick){e.preventDefault();e.stopPropagation();}},true);
(function swipeInit(){const pn=$("panel");let g=null;
  const page=()=>$("tab-"+curTab);
  const band=(dx,has)=>has?Math.max(-70,Math.min(70,dx*0.45)):Math.sign(dx)*28*(1-Math.exp(-Math.abs(dx)/80));   // follows the finger with resistance; at the ends it barely gives
  function settle(el,spring){if(!el)return;if(!spring||matchMedia("(prefers-reduced-motion: reduce)").matches){el.style.transition="";el.style.transform="";return;}
    el.style.transition="transform .3s cubic-bezier(.34,1.56,.64,1)";el.style.transform="";setTimeout(()=>{if(el.style.transform==="")el.style.transition="";},320);}
  function end(commit){if(!g)return;const s=g;g=null;const el=s.el;
    if(s.lock){
      if(commit&&s.to){const dir=s.dx<0?1:-1;el.style.transition="";el.style.transform="";const b=document.querySelector(`#tabs [data-tab="${s.to}"]`);if(b)b.click();buzz(6);
        const np=$("tab-"+s.to);if(np&&np.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)np.animate([{transform:`translateX(${dir*32}px)`,opacity:.35},{transform:"none",opacity:1}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"});}
      else settle(el,true);
      swipeSkipClick=Date.now()+350;}}   // after the tab click above, so only the stray click from lifting the finger is eaten
  pn.addEventListener("pointerdown",e=>{if(g){end(false);return;}
    if(e.pointerType==="mouse"||!e.isPrimary||!e.target.closest||swipeOff(e.target))return;
    g={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,lock:false,dx:0,v:0,el:page(),to:null};});
  pn.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,ax=Math.abs(dx),ay=Math.abs(dy);
    if(!g.lock){if(ay>10&&ay>ax){g=null;return;}   // it is a scroll
      if(ax<12||ax<ay*1.6)return;
      g.lock=true;g.el.style.transition="none";}
    const list=swipeTabs(),i=list.indexOf(curTab),to=list[i+(dx<0?1:-1)]||null;g.dx=dx;g.to=to;g.v=dx/Math.max(1,e.timeStamp-g.t);
    g.el.style.transform=`translateX(${band(dx,!!to).toFixed(1)}px)`;});
  pn.addEventListener("pointerup",e=>{if(!g||e.pointerId!==g.id)return;const ax=Math.abs(g.dx);end(g.lock&&!!g.to&&(ax>=SWIPE_PX||(ax>=36&&Math.abs(g.v)>0.55)));});
  pn.addEventListener("pointercancel",e=>{if(g&&e.pointerId===g.id)end(false);});
  window.addEventListener("blur",()=>end(false));})();

/* panel heights */
const DETENTS=["half","tall","peek"];   // tap order; "tall" = a tall panel under the small engine view
function detentNow(){return miniView?"tall":$("app").classList.contains("free")?"custom":$("app").classList.contains("peek")?"peek":"half";}
function detentSet(d){if(d==="peek"&&TR_KEY[curTab]&&trPhone()&&!trGuided()){viewFree(null);trayList(false);return;}   /* Build, Test and Analysis have their short panel there (app/tray.js) */
  viewFree(null);setMini(d==="tall");$("app").classList.toggle("peek",d==="peek");S.viewMini=d==="tall";S.viewPeek=d==="peek";S.viewF=null;detentLabel();}   // all saved with S, so the panel comes back at the height it was left
/* a height of your own: f is the view's share of #app's height (null clears it). Kept between 0.12 and 0.8 so neither side vanishes */
function viewFree(f){const a=$("app");if(f==null){a.classList.remove("free");a.style.removeProperty("--viewf");return;}
  f=Math.max(0.12,Math.min(0.8,+f));a.style.setProperty("--viewf",f.toFixed(4));a.classList.add("free");a.classList.remove("peek");detentLabel();}
function detentLabel(){const g=$("pgrab");if(g)g.setAttribute("aria-label","Panel height: "+detentNow()+". Tap or drag to change");}
(function detentInit(){const g=$("pgrab"),v=$("view"),app=$("app");if(!g)return;
  let d=null,moved=false,swallow=0;
  /* the engine view's height in each state, measured once per drag with the transition off */
  function measure(){const H={},keep=[app.classList.contains("mini"),app.classList.contains("peek"),app.classList.contains("free")],tr=v.style.transition;v.style.transition="none";app.classList.remove("free");
    for(const k of ["tall","half","peek"]){app.classList.toggle("mini",k==="tall");app.classList.toggle("peek",k==="peek");H[k]=v.getBoundingClientRect().height;}
    app.classList.toggle("mini",keep[0]);app.classList.toggle("peek",keep[1]);app.classList.toggle("free",keep[2]);v.getBoundingClientRect();v.style.transition=tr;return H;}
  g.addEventListener("pointerdown",e=>{if(e.button>0||testing)return;try{g.setPointerCapture(e.pointerId);}catch(x){}
    d={id:e.pointerId,y:e.clientY,h0:v.getBoundingClientRect().height,H:measure(),raf:0,h:0,last:[e.clientY,e.timeStamp],vel:0};moved=false;});
  g.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;const dy=e.clientY-d.y;
    if(!moved&&Math.abs(dy)<6)return;if(!moved){moved=true;v.style.transition="none";g.classList.add("drag");tipHide();}
    d.vel=(e.clientY-d.last[0])/Math.max(1,e.timeStamp-d.last[1]);d.last=[e.clientY,e.timeStamp];
    d.h=Math.max(d.H.tall,Math.min(d.H.peek,d.h0+dy));
    if(!d.raf)d.raf=requestAnimationFrame(()=>{if(!d)return;d.raf=0;v.style.flexBasis=d.h+"px";v.style.minHeight=Math.min(d.h,d.H.tall)+"px";});});   // min-height drops to the small view's so the drag can go that low
  function done(cancel){if(!d)return;const s=d;d=null;if(s.raf)cancelAnimationFrame(s.raf);g.classList.remove("drag");
    if(!moved){v.style.transition="";return;}
    const was=detentNow(),wasF=S.viewF;let pick=was,best=1e9;
    if(!cancel){const fast=Math.abs(s.vel)>0.9,at=fast?s.h+s.vel*140:s.h;   // a flick throws to the nearest set height; a slow drag stays put unless it lands within 16 px of one
      for(const k of ["tall","half","peek"]){const dd=Math.abs(at-s.H[k]);if(dd<best){best=dd;pick=k;}}
      if(!fast&&best>16)pick="custom";}
    if(pick==="custom"){const ah=app.clientHeight||1,f=s.h/ah;setMini(false);viewFree(f);S.viewMini=false;S.viewPeek=false;S.viewF=+f.toFixed(4);detentLabel();
      v.style.flexBasis="";v.style.minHeight="";v.getBoundingClientRect();v.style.transition="";}   // the class holds the same height, so nothing moves
    else{v.style.transition="";v.style.flexBasis="";v.style.minHeight="";detentSet(pick);}   // glides to the set height
    if(pick!==was||S.viewF!==wasF){buzz(8);save();}
    swallow=Date.now()+300;}
  g.addEventListener("pointerup",e=>{if(d&&e.pointerId===d.id)done(false);});
  g.addEventListener("pointercancel",e=>{if(d&&e.pointerId===d.id)done(true);});
  g.addEventListener("click",()=>{if(swallow>Date.now()||testing)return;detentSet(DETENTS[(DETENTS.indexOf(detentNow())+1)%3]);buzz(8);save();});
  detentLabel();})();
/* HUD toggles mirror their .on class into aria-pressed however they get flipped; START reads STOP
   while the engine idles, and VIEW wears a dot when anything in its tray is on */
function hudSync(){const on=id=>$(id).classList.contains("on");["sndBtn","sizeBtn","xrayBtn","heatBtn"].forEach(id=>$(id).setAttribute("aria-pressed",on(id)));
  const idling=on("idleBtn");$("idleBtn").querySelector(".lb").textContent=idling?"Stop":"Start";$("idleBtn").setAttribute("aria-label",idling?"Stop engine":"Start engine");
  $("thrWrap").classList.toggle("off",!idling);if(!idling){if(run.thr){run.thr=0;$("thrRng").value=0;}$("thrRpm").textContent="off";}
  $("viewBtn").classList.toggle("lit",on("sizeBtn")||on("xrayBtn")||on("heatBtn"));}
/* THROTTLE: beside START. Full slider is this engine's own redline, zero its idle, so the scale follows the build.
   Since 1.76.104.0 it is a pedal, not a hold: touching it with the engine off starts the engine, and when you let go it
   holds the revs for THR_HOLD ms, then eases back to idle on its own (quick at first, slower near idle, about 3.5 s from
   the redline) with the slider following. STOP still drops it to zero at once. */
const THR_HOLD=1000,THR={held:false,rel:0,t:0};
function thrSpring(now){const dt=Math.min(0.25,(now-THR.t)/1000);THR.t=now;   // its own clock: the frame's dt is capped at 50 ms, which would stretch the return on a slow phone
  if(!run.thr||THR.held||now-THR.rel<THR_HOLD)return;
  run.thr=Math.max(0,run.thr-dt*(0.12+0.45*run.thr));if(run.thr<0.004)run.thr=0;$("thrRng").value=Math.round(run.thr*100);}
function thrLetGo(){THR.held=false;THR.rel=performance.now();}
$("thrRng").addEventListener("input",e=>{run.thr=+e.target.value/100;THR.rel=performance.now();
  if(!run.idle&&run.thr>0&&!testing)$("idleBtn").click();});
$("thrRng").addEventListener("pointerdown",()=>{THR.held=true;});
["pointerup","pointercancel","lostpointercapture","change","blur"].forEach(ev=>$("thrRng").addEventListener(ev,()=>{
  if(ev==="change"&&run.idle&&!soundReady)ensureSound();   // a touch drag starts the engine before the finger lifts, which is too early for a phone to allow sound: ask again on release
  thrLetGo();}));
{const mo=new MutationObserver(hudSync);["sndBtn","idleBtn","sizeBtn","xrayBtn","heatBtn"].forEach(id=>mo.observe($(id),{attributes:true,attributeFilter:["class"]}));hudSync();}
/* VIEW tray: hangs under its button (fixed, so it can drop past a small view); outside tap or Escape closes it */
function viewTray(open){const t=$("viewTray"),b=$("viewBtn");open=open==null?t.hidden:!!open;t.hidden=!open;b.setAttribute("aria-expanded",open);b.classList.toggle("open",open);if(!open)return;
  const r=b.getBoundingClientRect(),a=$("app").getBoundingClientRect();t.style.top=Math.round(r.bottom+6)+"px";t.style.left=Math.round(Math.max(a.left+8,Math.min(r.left,a.right-t.offsetWidth-8)))+"px";}
$("viewBtn").addEventListener("click",()=>{viewTray();buzz(6);});
document.addEventListener("pointerdown",e=>{if(!$("viewTray").hidden&&!e.target.closest("#viewTray,#viewBtn"))viewTray(false);},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("viewTray").hidden){viewTray(false);$("viewBtn").focus();}});
$("viewTray").addEventListener("focusout",e=>{if(e.relatedTarget&&!e.relatedTarget.closest("#viewTray,#viewBtn"))viewTray(false);});
window.addEventListener("resize",()=>{if(!$("viewTray").hidden)viewTray(true);});
if(window.ResizeObserver){let rt=null;new ResizeObserver(()=>{ENGINE_VIS.resize();clearTimeout(rt);rt=setTimeout(()=>{ENGINE_VIS.resize();ENGINE_VIS.reframe();},320);}).observe($("view"));}
/* ===================== DESKTOP: wide layout, keyboard, mouse ===================== */
/* Layout is "phone" (the portrait column) or "desktop" (the engine view fills the window, the panel is a sidebar).
   Picked on the intro or in Settings; a save that never picked gets the auto-detect once. Under 900 px wide the
   phone column comes back whatever was picked. */
const DESK_MIN=900;
const bigScreen=()=>Math.max(screen.width||0,screen.height||0,innerWidth)>=DESK_MIN;
function detectLayout(){const fine=matchMedia("(pointer: fine) and (hover: hover)").matches,touch=("ontouchstart" in window)||navigator.maxTouchPoints>0;
  return Math.max(screen.width||0,innerWidth)>=1024&&(fine||!touch)?"desktop":"phone";}
/* a phone held sideways: the split screen of css/ui-side.css. 560 px keeps out an upright phone whose keyboard has squashed the page */
const sideOn=()=>document.documentElement.classList.contains("side");
const deskOn=()=>document.documentElement.classList.contains("desk");
// graphics a desktop gets when the player never picked: Ultra on a real GPU with a big texture limit, Full otherwise
let gpuTier=null;
function deskGfx(){if(S.layoutMode!=="desktop")return null;if(gpuTier)return gpuTier;gpuTier="full";
  try{const g=document.createElement("canvas").getContext("webgl");if(g){const x=g.getExtension("WEBGL_debug_renderer_info"),rn=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));
    if(g.getParameter(g.MAX_TEXTURE_SIZE)>=16384&&(navigator.hardwareConcurrency||4)>=8&&(devicePixelRatio||1)<=2&&!/swiftshader|llvmpipe|softpipe|software|basic render|(hd|uhd) graphics( [0-9]{3,4})?$/i.test(rn))gpuTier="ultra";
    const lc=g.getExtension("WEBGL_lose_context");if(lc)lc.loseContext();}}catch(e){}
  return gpuTier;}
function applyLayout(fromResize){if(!S)return;   // a resize can arrive before the save is loaded (1.76.170.2)
  const want=S.layoutMode==="desktop"&&innerWidth>=DESK_MIN,was=deskOn();document.documentElement.classList.toggle("desk",want);document.documentElement.classList.toggle("side",!want&&innerWidth>innerHeight&&innerHeight<=500&&innerWidth>=560);tabBead();
  document.querySelectorAll("[data-lay]").forEach(b=>b.classList.toggle("on",b.dataset.lay===(S.layoutMode||"phone")));
  $("layBox").hidden=$("kbBox").hidden=!bigScreen()&&S.layoutMode!=="desktop";$("introLay").hidden=!bigScreen();
  if(S.sbw)document.documentElement.style.setProperty("--sbw-user",S.sbw+"px");else document.documentElement.style.removeProperty("--sbw-user");
  if(want!==was){tipHide();if(!$("viewTray").hidden)viewTray(false);if(!fromResize)window.dispatchEvent(new Event("resize"));}trayLay();}
function setLayout(m){if(S.layoutMode===m)return;S.layoutMode=m;applyLayout();applyGfx();applySoundQuality();save();
  if(m==="desktop"&&innerWidth<DESK_MIN)toast("Desktop layout needs a window 900 px wide");}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-lay]");if(b){setLayout(b.dataset.lay);buzz(6);}});
window.addEventListener("resize",()=>applyLayout(true));
// panel bottom edge: on the phone the tab bar covers the panel's foot, on desktop and sideways it goes to the bottom
function tabsTop(){const t=deskOn()||sideOn()?$("panel").getBoundingClientRect().bottom:$("tabs").getBoundingClientRect().top;return typeof railTop==="function"?Math.min(t,railTop()):t;}   // the results sheet covers the foot too
// tour and First Fire cards on a wide screen: a 400 px card beside its target instead of a full-width strip
function deskBox(box,r){if(sideOn()){const a=$("app").getBoundingClientRect(),v=$("view").getBoundingClientRect(),p=$("panel").getBoundingClientRect();   // sideways: the card takes the half its target is not in, the right half over a full-width page
    const c=r&&(r.left+r.width/2<p.left||r.width>p.width*1.3)?p:v;box.style.left=Math.round(c.left-a.left+8)+"px";box.style.right=Math.round(a.right-c.right+8)+"px";
    const h=box.offsetHeight||160;box.style.bottom="auto";box.style.top=Math.round(Math.max(8,(a.height-h)/2))+"px";return;}
  if(!deskOn()){box.style.left=box.style.right="";return;}
  const a=$("app").getBoundingClientRect(),w=box.offsetWidth||400,h=box.offsetHeight||160;box.style.right="auto";
  if(!r){box.style.left=Math.round(($("panel").getBoundingClientRect().left-a.left-w)/2)+"px";return;}
  const sb=$("panel").getBoundingClientRect().left-a.left,cl=(v,lo,hi)=>Math.round(Math.max(lo,Math.min(hi,v)));let top,left;
  if(r.left-a.left>=sb-2){top=cl(r.top-a.top,12,a.height-h-12);left=sb-w-24;}   // a sidebar target: the card waits beside the sidebar
  else{top=r.bottom-a.top+14;if(r.height>a.height*0.5)top=Math.min(r.bottom,a.bottom)-a.top-h-24;else if(top+h>a.height-12)top=Math.max(12,r.top-a.top-h-14);left=r.left-a.left+r.width/2-w/2;}
  box.style.top=Math.round(top)+"px";box.style.bottom="auto";box.style.left=cl(left,12,a.width-w-12)+"px";}
// sidebar width: drag its edge, double-click to put it back
(()=>{const g=document.createElement("div");g.id="sbGrip";g.dataset.tip="Drag to resize the sidebar · double-click to reset";$("app").appendChild(g);let on=false;
  g.addEventListener("pointerdown",e=>{e.preventDefault();try{g.setPointerCapture(e.pointerId);}catch(x){}on=true;g.classList.add("on");tipHide();});
  g.addEventListener("pointermove",e=>{if(!on)return;S.sbw=Math.round(Math.max(360,Math.min(innerWidth*0.6,innerWidth-e.clientX-railW())));document.documentElement.style.setProperty("--sbw-user",S.sbw+"px");});
  const end=()=>{if(!on)return;on=false;g.classList.remove("on");save();window.dispatchEvent(new Event("resize"));};
  g.addEventListener("pointerup",end);g.addEventListener("pointercancel",end);
  g.addEventListener("dblclick",()=>{S.sbw=null;applyLayout(true);save();window.dispatchEvent(new Event("resize"));});})();
/* tooltips for the mouse: part options say what they are, HUD buttons and tabs say their key */
const tipEl=document.createElement("div");tipEl.id="tip";tipEl.setAttribute("role","tooltip");document.body.appendChild(tipEl);
let tipT=null,tipOn=null;
function tipHide(){clearTimeout(tipT);tipT=null;tipOn=null;tipEl.classList.remove("on");}
setInterval(()=>{if(tipOn&&tipOn.id==="gl"&&ENGINE_VIS.eventScene&&ENGINE_VIS.eventScene())tipHide();},400);   // an event scene took the canvas under the orbit hint
/* the visible height of the engine view: above the panel on a phone, the whole window beside it on desktop */
function glShort(){const p=$("panel");return !document.documentElement.classList.contains("desk")&&!!p&&p.getBoundingClientRect().top<300;}
const COARSE=!!(window.matchMedia&&matchMedia("(pointer: coarse)").matches);   // a touch screen: say drag and pinch, not wheel and right-drag
function touchHint(){if(!COARSE||S.touchHint)return;S.touchHint=1;save();toastAfter("Drag the engine to orbit · pinch to zoom");}
const TAB_KEYS=["build","test","events","analysis","shop"];
const tabKeys=()=>TAB_KEYS;   // the number keys follow the tabs on show: five in both modes since 1.76.174.0
const KEY_TIP={sndBtn:"Engine sound on / off <kbd>S</kbd>",idleBtn:"Start or stop the idle <kbd>I</kbd>",viewBtn:"Size, X-ray, heat map <kbd>V</kbd>",setOpen:"Settings · sound, display, help, saves",runTest:"Run the test <kbd>R</kbd>",
  dragBtn:"Hold the button or <kbd>Space</kbd>",pullBtn:"Hold the button or <kbd>Space</kbd> for throttle",gl:COARSE?"Drag to orbit · pinch to zoom":"Drag to orbit · right-drag to pan · wheel to zoom · double-click to reframe",kbHelpBtn:"Or press <kbd>?</kbd>"};
function tipText(el){if(el.id==="gl"&&(evScene()||ENGINE_VIS.eventScene&&ENGINE_VIS.eventScene()))return "";
  if(el.id==="gl"&&glShort())return "";   // a short view (the panel up close under it) has no room for the hint: it would sit on the brand and the buttons   // the orbit hint is for the engine stand only: no "drag to orbit" over an event scene, the pits or a vis-side scene
  if(el.dataset.tip)return el.dataset.tip;if(KEY_TIP[el.id])return KEY_TIP[el.id];
  if(el.matches("#tabs button")){const i=tabKeys().indexOf(el.dataset.tab);return i<0?"":`${el.textContent.trim()} <kbd>${i+1}</kbd>`;}
  if(el.matches("#buildForm .seg button[data-k][data-v]")){const f=sliderField(el.dataset.k),o=f&&(OPT[f.optTable||f.key]||{})[el.dataset.v];if(!o)return "";
    return `<b>${o.name}</b>${o.cost?` · $${o.cost.toLocaleString("en-CA")}`:""}${o.info?"<br>"+o.info:o.sub?"<br>"+o.sub:""}${el.dataset.req?`<br><b>Needs ${el.dataset.req}</b>`:""}`;}
  if(el.matches(".lbl .q"))return "Every option side by side";
  if(el.matches(".nud"))return "Hold to repeat";
  if(el.matches("input[type=range]"))return "Click it, then <kbd>←</kbd><kbd>→</kbd> or the wheel to nudge";
  if(el.matches("b.tap"))return "Click to type a value";
  return "";}
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const el=e.target.closest&&e.target.closest("[data-tip],#sndBtn,#idleBtn,#viewBtn,#setOpen,#runTest,#dragBtn,#pullBtn,#gl,#kbHelpBtn,#tabs button,#buildForm .seg button,.lbl .q,.nud,input[type=range],b.tap");
  if(el===tipOn)return;tipHide();if(!el)return;tipOn=el;
  tipT=setTimeout(()=>{if(tipOn!==el||!el.isConnected)return;const t=tipText(el);if(!t)return;tipEl.innerHTML=t;const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;
    const top=r.bottom+8+h<innerHeight?r.bottom+8:r.top-8-h;tipEl.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,el.id==="gl"?e.clientX-w/2:r.left+r.width/2-w/2)))+"px";tipEl.style.top=Math.round(el.id==="gl"?e.clientY+18:top)+"px";tipEl.classList.add("on");},el.id==="gl"?1200:450);});
["pointerdown","wheel","keydown"].forEach(ev=>document.addEventListener(ev,tipHide,{capture:true,passive:true}));document.addEventListener("scroll",tipHide,true);
document.addEventListener("pointerout",e=>{if(tipOn&&(!e.relatedTarget||!tipOn.contains(e.relatedTarget)))tipHide();});
/* sliders: the arrow keys and the wheel nudge the slider you last touched, by its own nudge step, through the same
   path the ± buttons use. The wheel only takes a slider you clicked and are still pointing at, so it never
   steals the panel's scroll. */
let kbSlider=null,wheelArm=null,kbCommit=null,wheelAcc=0;
function nudgeSlider(r,dir){if(!r||r.disabled||!r.isConnected)return false;const later=fn=>{clearTimeout(kbCommit);kbCommit=setTimeout(fn,450);};
  if(r.dataset.k&&$("buildForm").contains(r)){const k=r.dataset.k,f=sliderField(k);if(!f)return false;const nv=snapVal(f,S.cfg[k]+dir*(f.nudge||f.step||1));if(nv!==S.cfg[k]){holdBase(k);autoFocus(k);applySlider(k,nv,r);buzz(3);later(commitSlider);}return true;}
  if(r.dataset.e&&$("envBox").contains(r)){const k=r.dataset.e;applyEnv(k,envStore(k)[k]+dir*(parseFloat(r.step)||1));later(commitEnv);return true;}
  const v=r.value;if(dir>0)r.stepUp();else r.stepDown();if(r.value!==v){r.dispatchEvent(new Event("input",{bubbles:true}));later(()=>r.dispatchEvent(new Event("change",{bubbles:true})));}return true;}
document.addEventListener("pointerdown",e=>{const t=e.target.closest?e.target:null;if(!t)return;const r=t.closest("input[type=range]"),n=t.closest(".srow .nud");
  wheelArm=r;if(r)kbSlider=r;else if(n)kbSlider=n.parentElement.querySelector("input[type=range]");},true);
document.addEventListener("pointerout",e=>{if(wheelArm&&e.target===wheelArm)wheelArm=null;},true);
document.addEventListener("wheel",e=>{const r=e.target;if(!wheelArm||r!==wheelArm)return;e.preventDefault();wheelAcc+=e.deltaY||e.deltaX;if(Math.abs(wheelAcc)<40)return;nudgeSlider(r,wheelAcc<0?1:-1);wheelAcc=0;},{passive:false});
/* keyboard, alongside touch and mouse: Space is the hold button on the strip and the sled */
function kbHelp(){if($("sheet").classList.contains("on")&&$("sheetBody").querySelector(".kbd")){closeSheet();return;}
  const K=(k,t)=>`<kbd>${k}</kbd><span>${t}</span>`;$("sheetTitle").textContent="Keyboard, mouse and controller";
  $("sheetBody").innerHTML=`<div class="kbd"><h3>Driving</h3>${K("Space","hold: burnout, stage, two-step, launch on green, shift · truck pull throttle")}${K("P","hold: nitrous purge on the line · elsewhere a puff from the purge nozzle")}${K("L","hold: lift off the throttle mid-pass on the strip · LIFT on the hill · SAVE on the oval")}${K("Esc","pause a run, and go on again")}${K("↑ ↓","trim the boat · ↑ shifts on the salt")}${K("K","truck pull: the kill switch when a diesel runs away")}
    <h3>Engine</h3>${K("I / E","start or stop the idle")}${K("S","engine sound on / off")}${K("R","run the test or the event (Test and Events or Race tabs)")}${K("V","view options")}
    <h3>Panel</h3>${K("1 – 5",career()?"Build · Test · Race · Analysis · Shop":"Build · Test · Events · Analysis · Bench")}${K("← →","nudge the slider you last touched")}${K("Esc","close this, a sheet or the view tray")}${K("G","the glossary")}${K("?","this list")}
    <h3>Controller</h3>${K("A","press the button picked · in a run, the big button (so is the right trigger)")}${K("B","back")}${K("X","run the test or the event · in a run, lift or save (so is the left trigger)")}${K("Y","nitrous purge on the line")}${K("D-pad","move between buttons, or the left stick")}${K("LB RB","change tab")}${K("Start","pause a run · Settings anywhere else")}
    ${COARSE?`<h3>Touch</h3>${K("Drag","orbit the engine")}${K("Pinch","zoom")}${K("Tap a slider","then use the − + buttons to nudge it")}`:`<h3>Mouse</h3>${K("Drag","orbit the engine")}${K("Right-drag","pan (or Shift + drag)")}${K("Wheel","zoom · on a slider you clicked, nudge it")}${K("Double-click","reframe the engine")}${K("Sidebar edge","drag to resize, double-click to reset")}`}</div>`;
  $("sheet").classList.add("on");$("scrim").classList.add("on");$("sheetClose").focus({preventScroll:true});}
$("kbHelpBtn").addEventListener("click",kbHelp);
const typingIn=el=>!!el&&(el.isContentEditable||/^(TEXTAREA|SELECT)$/.test(el.tagName)||(el.tagName==="INPUT"&&el.type!=="range"));
function holdKind(){if(DR&&DR.d&&$("dragCtl").style.display!=="none")return "drag";if(SR&&!SR.finished&&$("saltCtl").style.display!=="none")return "salt";if(BR&&!BR.finished&&$("bogCtl").style.display!=="none")return "bog";if(BT&&!BT.finished&&$("boatCtl").style.display!=="none")return "boat";if(HC&&!HC.finished&&$("hillCtl").style.display!=="none")return "hill";if(PR&&!PR.finished&&$("pullCtl").style.display!=="none")return "pull";if(RT&&!RT.finished&&$("roadCtl").style.display!=="none")return "road";return null;}
let spaceHeld=null;
function spaceUp(cancel){const k=spaceHeld;spaceHeld=null;if(k==="drag"&&DR){DR.lastPtr=performance.now();dragRelease(!!cancel);}else if(k==="pull"&&PR){PR.lastPtr=performance.now();pullRelease();}else if(k==="salt"&&SR){SR.lastPtr=performance.now();saltRelease();}else if(k==="bog"&&BR){BR.lastPtr=performance.now();bogRelease();}else if(k==="boat"&&BT){BT.lastPtr=performance.now();boatRelease();}else if(k==="hill"&&HC){HC.lastPtr=performance.now();hillRelease("push");}}
document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target))return;const k=e.key;
  if(k===" "||k==="Spacebar"){const h=holdKind();if(!h)return;e.preventDefault();if(e.repeat||spaceHeld)return;spaceHeld=h;
    if(h==="road"){roadSkip();return;}
    if(h==="hill"){HC.lastPtr=performance.now();hillPress("push");return;}
    if(h==="drag"){DR.lastPtr=performance.now();dragPress();}else if(h==="salt"){SR.lastPtr=performance.now();saltPress();}else if(h==="bog"){BR.lastPtr=performance.now();bogPress();}else if(h==="boat"){BT.lastPtr=performance.now();boatPress();}else{PR.lastPtr=performance.now();pullPress();}return;}
  if($("intro").style.display!=="none")return;
  if(k==="Escape"){if($("sheet").classList.contains("on")){closeSheet();e.preventDefault();}else if(setOn()){setClose();e.preventDefault();}return;}
  if(k==="ArrowLeft"||k==="ArrowRight"){const a=document.activeElement,r=a&&a.matches&&a.matches("input[type=range]")?a:kbSlider&&kbSlider.offsetParent?kbSlider:null;if(r&&nudgeSlider(r,k==="ArrowRight"?1:-1))e.preventDefault();return;}
  if(e.repeat)return;
  if(k==="?"){kbHelp();e.preventDefault();return;}
  const lk=k.toLowerCase();
  if(lk==="k"&&typeof pullKill==="function"&&pullKill()){e.preventDefault();}
  else if(/^[1-6]$/.test(k)){const b=document.querySelector(`#tabs [data-tab="${tabKeys()[+k-1]}"]`);if(b){b.click();e.preventDefault();}}
  else if(lk==="s")$("sndBtn").click();
  else if(lk==="i"||lk==="e")$("idleBtn").click();
  else if(lk==="v")$("viewBtn").click();
  else if(lk==="g")glBrowse();
  else if(lk==="r"&&(curTab==="test"||curTab==="events")&&!evhubOn()&&!testing&&!$("runTest").disabled)$("runTest").click();});
document.addEventListener("keyup",e=>{if((e.key===" "||e.key==="Spacebar")&&spaceHeld){e.preventDefault();spaceUp(false);}});
window.addEventListener("blur",()=>{if(spaceHeld)spaceUp(true);});
let visReady=false;
/* bootSafe (1.76.142.2): the last line of defence behind cfgGuard (state.js). If starting the game with the loaded engine
   throws, start once more with the stock engine and the default test settings, so the loading screen can't stay stuck on
   a save. The stored save is left alone; it is only written over when the player next changes something. */
/* No 3D (1.76.170.4): a browser that can't start WebGL (hardware acceleration off, a blocked or worn-out graphics driver) made
   ENGINE_VIS.init throw. bootSafe then tried again on the stock engine, which threw the same way, and the loading screen
   stopped at "Something went wrong while loading" with no reason, however often the player reloaded. Now the loading screen
   says what is wrong, like the other Longlight games do, and the save is left as it was. Returns false when the game can't start. */
const NO_GL={};
function bootSafe(loaded){
  try{boot();return true;}
  catch(e){if(e===NO_GL)return false;
    S.cfg=Object.assign({},SIM.DEFAULT_CFG);S.env=Object.assign({},SIM.DEFAULT_ENV);S.last=null;S.base=null;S.profileId=null;S.name=null;
    try{boot();}catch(e2){if(e2===NO_GL)return false;loadUnread(savSeen,loaded);boot();return true;}   // not the engine then: put the save aside and start blank
    setTimeout(()=>toast("That engine couldn't be loaded: the stock engine is on the stand"),600);return true;}}
/* ---- the start screen (1.76.163.0, Kelbo, 8 December 2026: one start screen layout in every Longlight game, each keeping its own
   look; it opens every launch, not only the first). A first visit has one button, Fire it up: First Fire, on the V6 behind it
   (1.76.229.0). When that is over the start screen is back with Career (the big button) or Test cell (app/help.js runs them:
   S.seen is set by that pick). After that: one big Continue with where you are, the other mode as this game's extra, then Saves · Settings · Help in
   the shared order, with a dot on Saves for how safe the game is (the Settings Saves card's count), and the studio foot.
   Settings and Saves open over it (html.pewhome). ---- */
function introPlaces(){let n=1;const c=typeof clState==="function"?clState():null;if(c&&c.on&&c.code&&c.last>0&&!clErr)n++;
  if(S&&typeof S.bkAt==="number"&&S.bkAt>0&&Date.now()-S.bkAt<30*864e5)n++;return n;}
function introWhere(){if(typeof dy!=="undefined"&&dy)return`Daily brief #${dy.B.n} · ${dy.B.name}`;if(career()){const c=C();return `Career · week ${c.week} · ${fmt$(c.cash)} · rep ${c.rep}`;}
  const L=LAYOUTS[S.cfg&&S.cfg.layout];return `Test cell · ${S.name||(L?L.name:"the engine on the stand")}`;}
/* a first visit: nothing picked yet and First Fire not run. Its V6 stands behind the start screen, looks and sound only (S.cfg is the player's own) */
const introFresh=()=>!S.seen&&!S.firstFireDone&&!ff;
function introPaint(){if(!S)return;const seen=!!S.seen;
  const fresh=introFresh();$("intro").classList.toggle("seen",seen);document.documentElement.classList.toggle("fresh",fresh);
  $("introNew").hidden=!fresh;$("introPick").hidden=$("introFirst").hidden=seen||fresh;$("introCont").hidden=!seen;
  if(fresh){const c=ffPreset().cfg;ENGINE_VIS.buildEngine(c,LAYOUTS[c.layout]);}   // the engine they are about to fire
  if(seen){const other=career()?"sandbox":"career";
    $("introCont").innerHTML=`<button type="button" data-go="continue" class="hcont"><b>Continue</b><small>${esc(introWhere())}</small></button>`
      +`<button type="button" data-go="${other}"><b>${other==="career"?"Career":"Test cell"}</b><small>${other==="career"?"Switch to your shop and its race teams":"Every part unlocked and no bills"}</small></button>`
      +dyIntroBtn();}   // the daily brief (app/daily.js): this game's other extra
  const n=introPlaces(),dot=$("introSaves").querySelector(".hdot");dot.hidden=!seen;dot.classList.toggle("ok",n>1);
  $("introSaves").setAttribute("aria-label",!seen?"Saves":n>1?`Saves, safe in ${n} places`:"Saves, only on this phone");}
// the tour and First Fire, started from Settings over the start screen, run in the game: the start screen steps aside first
for(const id of ["replayTour","replayFF"])$(id).addEventListener("click",()=>{$("intro").style.display="none";},true);
new MutationObserver(()=>{const on=$("intro").style.display!=="none";document.documentElement.classList.toggle("pewhome",on);introStage(on);}).observe($("intro"),{attributes:true,attributeFilter:["style"]});
/* The engine on the start screen (1.76.170.0, Kelbo's pick from the itch.io review). While the start screen is up the
   garage's engine idles behind its window, silent until the player touches it; a tap on the window (#introRev) wakes the
   sound and blips the throttle, and the throttle's own spring (thrSpring) lets it fall back to idle. Leaving the start
   screen keeps a revved engine running (the HUD's Start reads Stop) and quietly stops one nobody touched, so the garage
   opens as it always has. First Fire calls introStage(false,true) itself before it starts: its first step is starting the engine, so it always opens stopped. */
const INTRO_REV={thr:0.85,hold:220};let introIdle=false,introRevved=false;
function introStage(on,force){
  if(on){if(!run.idle&&!testing&&!ff){run.idle=true;introIdle=true;introRevved=false;$("idleBtn").classList.add("on");}return;}
  if(!introIdle)return;introIdle=false;
  if(!introRevved||force){run.idle=false;run.thr=0;$("idleBtn").classList.remove("on");}}
$("introRev").addEventListener("click",()=>{if(testing)return;
  ensureSound();if(!S.sound){S.sound=true;$("sndBtn").classList.add("on");ENGINE_SOUND.start();}
  if(!run.idle){run.idle=true;introIdle=true;$("idleBtn").classList.add("on");}
  if(!introRevved)sfx("idleStart");introRevved=true;
  run.thr=INTRO_REV.thr;THR.held=false;THR.rel=performance.now()-(THR_HOLD-INTRO_REV.hold);   // a blip: hold the revs a moment, then the spring brings them down
  $("introRev").classList.add("hot");buzz(12);});
$("intro").addEventListener("click",e=>{
  const h=e.target.closest("[data-h]");
  if(h){const a=h.dataset.h;if(a==="help")S.folds={help:1};else if(a==="set")S.folds={};
    if(!setOn())$("setOpen").click();if(a==="saves")setTimeout(()=>mSavesView(true,"phone"),30);return;}
  const g=e.target.closest("[data-go]");if(!g)return;
  if(g.dataset.go!=="continue"&&testing){toast("Let the run finish first");return;}
  const first=!S.seen;$("intro").style.display="none";ensureSound();
  if(g.dataset.go==="daily")dyStart();   // the daily brief (app/daily.js) borrows the test cell and puts the player's game back on Leave
  else if(g.dataset.go!=="continue"){if(dy)dyLeave(true);setMode(g.dataset.go);save();if(career()&&!S.tourDone)setTimeout(startTour,350);}
  anTrack("game_started",{how:g.dataset.go,first});});   // app/analytics.js: past the start screen, and whether this was the very first pick
function boot(){
  if(!S.mode)S.mode="sandbox";
  /* 1.76.33: an old career or a Pit Crew game loaded as a fresh team-season career (state.js hydrate): Legacy perks, once, and say so */
  if(S.careerNew){const k=S.careerNew;delete S.careerNew;lgApply();benchUnlock();save();if(S.seen)setTimeout(()=>toast(k==="pit"?"Pit Crew is part of the career now: a fresh career, with your titles in the log":"The career is team seasons now: a fresh shop. Sign a team on the Race tab"),600);}
  if(S.layoutMode==null)S.layoutMode=detectLayout();applyLayout(true);trHome();
  for(const k in tabScroll)delete tabScroll[k];$("panel").scrollTop=0; // new shop, new pages: every tab starts at the top
  if(!visReady){try{ENGINE_VIS.init($("gl"));}
    catch(e){if(!/WebGL context/i.test(e&&e.message||""))throw e;   // three.js r128: "Error creating WebGL context."
      if(window.__ldFail)__ldFail("This browser couldn't start 3D graphics. Turn on hardware acceleration in its settings, or try Chrome or Safari, then reload.");
      throw NO_GL;}
    visReady=true;requestAnimationFrame(tick);}
  ENGINE_VIS.buildGarage(garageOwned());applyGfx();ENGINE_VIS.buildEngine(S.cfg,LAYOUTS[S.cfg.layout]);   // the graphics tier first: Full and Ultra used to build the engine twice
  applyFps();
  /* Test / Events picks: an older save only has S.env.testType, so it seeds whichever tab owns it */
  if(!EV_T.includes(S.evPick))S.evPick=EV_T.includes(S.env.testType)?S.env.testType:"drag";
  if(!DYNO_T.includes(S.testPick))S.testPick=DYNO_T.includes(S.env.testType)?S.env.testType:"pull";
  poLoad();   // a pull-off that was waiting when the page closed (app/pull.js)
  advSet($("abSec"),!!(S.advOpen&&S.advOpen.ab));
  document.querySelectorAll("#testType button").forEach(x=>x.classList.toggle("on",x.dataset.t===S.env.testType));
  $("sndBtn").classList.toggle("on",!!S.sound);
  applyUnits();applySoundQuality();applySoundSrc();applyAnn();applyXray();applyCam();applyNight();setMini(!!S.viewMini);if(!S.viewMini&&S.viewF)viewFree(S.viewF);else if(!S.viewMini&&S.viewPeek)$("app").classList.add("peek");syncShop();recompute();applyHeat();hud();renderPresets();renderBuild();spLivery();evhubSet("");tabsForMode();showTab(curTab);glApply();
  if(!S.seen)$("intro").style.display="flex";introPaint();   // the start screen: shown at every launch by start(), and always until a mode is picked
  if(S.seen)achCheck({type:"retro"});achRefresh();
  if(typeof lgBoot==="function")lgBoot();
  poLoadRan();
}
function start(hot){
  load();
  if(hot&&hot.S){Object.assign(S,hot.S);curTab=hot.tab||"build";}
  if(!bootSafe())return;   // no 3D: the loading screen says so and stays up
  if(!(hot&&hot.S))$("intro").style.display="flex";   // the start screen opens every launch (1.76.163.0, Kelbo); not on a hot reload
  supPaint();setTimeout(supCheck,2500);if(ON_ITCH&&$("itchSaves"))$("itchSaves").hidden=false;   // Longlight Supporter perks (app/supporter.js): this phone's answer now, a fresh one once the garage is up (asked sooner, a slow phone's busy start could run out its 6 s wait)
  window.claude?.hot?.snapshot?.(()=>({S:Object.assign({},S,{last:null,base:S.base}),tab:curTab}));
  window.addEventListener("resize",()=>{ENGINE_VIS.resize();if(curTab==="test")drawChart(lastForChart(),null);else if(curTab==="events")chartRedraw();});
  if(perfTier()!=="lite")setTimeout(()=>lsrWarm(),2500);   // perf: the salt class records for this build, while idle. Not on Lite: each blocks a phone for a few hundred ms just as the garage opens, and Analysis and the salt look them up when they need them
  ENGINE_VIS.resize();   // the observer on #view fired before boot, while there was no renderer to size
  ENGINE_VIS.opening(()=>{   // the loading screen lifts on the finished garage, once it is drawn, or on a bare one if the room takes over 2.5 s to arrive
    if(window.__ldDone)__ldDone();
    anTrack("game_ready",{load_s:Math.round(performance.now()/100)/10});   // app/analytics.js: the garage is up, and how long the load took
    /* the background files, only now: asked for any sooner they share a slow connection with the room's own pictures */
    simLateSoon();   // event physics (sim-late.js, app/simlate.js): an event screen waits on it, so asked for first
    lateSoon();   // the glossary and lessons (app-late.js, app/late.js): smaller than the scenes, so asked for before them
    scenesFetch();
  },2500);
}
/* The event scenes (the strip, the pull track, the mud pit and the rest: about a quarter of the game's code) are not in the page.
   They sit in scenes.js, fetched here in the background once the garage is up, so a first visit shows the workshop sooner. Installed
   copies have the file in the offline cache. If an event is opened before it lands the 3D view asks for it at once and says so. */
function scenesFetch(){
  if(typeof ENGINE_VIS==="undefined"||!ENGINE_VIS.scenes)return;
  ENGINE_VIS.scenes("scenes.js?v="+VERSION,"/*pew-scenes "+VERSION+"*/",s=>{
    if(s==="wait")toast("Loading the track…");
    else if(s==="fail")toast("Couldn't load the track. Check your connection.");
    else if(s==="ok"&&typeof stgSoon==="function")stgSoon();});
  const go=()=>ENGINE_VIS.scenesLoad();
  setTimeout(()=>{if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2000});else go();},600);
}
(window.__ldGo||(f=>f()))(()=>{window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});});

</script>
