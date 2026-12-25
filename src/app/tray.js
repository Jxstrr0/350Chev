/* ===================== BUILD: THE ENGINE ON SHOW, ITS PARTS IN A TRAY (1.76.226.0) =====================
   On an upright phone Build opens on a big engine with labels on its parts and a short tray under it: the parts of the engine in one row,
   the settings of the picked one in the next, and that setting's options as cards (or its slider). Swipe the tray up, or tap its grip or
   All, and it is the full list Build always had; pull that down again, or tap Engine, and the tray is back.
   The tray is not a second Build: it is #buildForm with all but one setting hidden (html.tray, css/ui-tray.css), so prices, locks,
   comparing by holding, sliders and Undo are the same code. S.bOpen is the open part in both.
   - S.bList: the player left Build on the full list. First Fire, the tour and the lessons point into the list, so it is up while they run.
   - Labels and taps on the engine work in every layout: a tap on a part opens it in the tray, or in the list where there is no tray. */
const TRY={f:"",x:{},k:"",on:false,back:false};   // back: a page of the list was opened from the tray, so an engine picked there goes back to it; f: the setting on show; x: how far each row of cards is scrolled; k: what the two rows were built from
const TR_SHORT={"Engine layout":"Layout","Bore & stroke":"Size","Rotors & housings":"Rotors","Block & head materials":"Block","Pistons & rings":"Pistons","Rods & crank":"Crank","Induction & boost":"Induction",
  "Exhaust system":"Exhaust","Fuel & tune":"Fuel","Launch control":"Launch","Lubrication & cooling":"Oil & cooling"};
const TR_LIST=["Base engines","Swap","Blueprints"];   // sections with a page of their own: they open in the list
const trSec=t=>FORM.find(s=>s.title===t&&s.fields.some(f=>!f.showIf||f.showIf(S.cfg)));
const trFields=s=>s?s.fields.filter(f=>!f.showIf||f.showIf(S.cfg)):[];
const trGuided=()=>tourStep>=0||(typeof ff!=="undefined"&&!!ff)||(typeof LS!=="undefined"&&!!LS);
const trPhone=()=>!deskOn()&&!sideOn();
const TR_KEY={build:"bList",test:"tList",analysis:"aList"};   // the tabs with a big engine and a short panel, and where each keeps "the player opened all of it"
function trayWanted(){const k=TR_KEY[curTab];return !!k&&trPhone()&&!S[k]&&!trGuided()&&!(k==="bList"&&TR_LIST.includes(S.bOpen));}

/* the part of the engine a zone of the model stands for (vis/pins.js): its label, its section and the setting to start on. pin 0: no label, only a tap */
function trPart(z){const c=S.cfg,rot=isRot(c),ts=isTs(c),na=c.asp==="na",blown=ts&&c.induct!=="reed"&&c.induct!=="piston";
  return{1:{n:rot?"Bearings":"Bottom end",s:"Rods & crank"},2:rot?{n:"Rotors",s:"Rotors & housings"}:{n:"Block",s:"Block & head materials",pin:ts?1:0},
    3:rot?{n:"Plugs",s:"Fuel & tune",f:"timing",pin:0}:{n:"Heads",s:ts?"Block & head materials":"Valvetrain",f:ts?"headMat":""},4:{n:"Exhaust",s:"Exhaust system"},
    5:{n:na?"Blower":(OPT.asp[c.asp]||{}).kind==="turbo"?"Turbo":"Boost",s:"Induction & boost",f:na?"induct":"asp",pin:na&&!blown?0:1},
    6:{n:"Oil pan",s:"Lubrication & cooling",f:"oilSystem",pin:0},7:{n:"Front drive",s:"Lubrication & cooling",f:"cooling"},8:{n:"Intake",s:"Induction & boost",f:ts?"induct":"intake"}}[z];}
function trOpen(s,f){const sec=trSec(s);if(!sec)return;
  if(TRY.on||trayWanted()){trayGo(s,f);return;}
  const h=document.querySelector(`#buildForm [data-sec="${s}"]`);if(!h)return;if(!openSec[s])toggleSec(h);
  const el=(f&&document.querySelector(`#buildForm .fld[data-f="${f}"]`))||h;const p=$("panel"),r=el.getBoundingClientRect(),q=p.getBoundingClientRect();if(r.top<q.top||r.top>q.bottom-160)p.scrollTo({top:Math.max(0,p.scrollTop+r.top-q.top-12),behavior:calmScroll()});}

/* open one section of the form and close the rest */
function trShow(s){S.bOpen=s;syncOpenSec();document.querySelectorAll("#buildForm .acc").forEach(el=>{const h=el.querySelector("[data-sec]"),o=!!openSec[h.dataset.sec];el.classList.toggle("open",o);h.setAttribute("aria-expanded",o);if(o)fillDeltas(el);});}
/* put a part in the tray */
function trayGo(s,f){if(TR_LIST.includes(s)){S.bOpen=s;S.bList=true;TRY.back=true;syncOpenSec();trayLay();renderBuild();if(s==="Base engines")renderPresets();$("panel").scrollTop=0;
    const h=document.querySelector(`#tab-build [data-sec="${s}"]`);if(h)$("panel").scrollTop=Math.max(0,h.getBoundingClientRect().top-$("panel").getBoundingClientRect().top-8);save();return;}
  TRY.f=f||"";trShow(s);
  trayPaint();trayFocus();save();}
function trayField(k){TRY.f=k;trayPaint();trayFocus();}
function trayFocus(){const k=FOCUS_OF[TRY.f]?TRY.f:(trFields(trSec(S.bOpen)).find(f=>FOCUS_OF[f.key])||{}).key;if(k)autoFocus(k);}
/* to the full list and back */
function trayList(on){S[TR_KEY[curTab]]=on;TRY.back=false;if(!on){if(curTab==="build"&&TR_LIST.includes(S.bOpen))S.bOpen="";$("panel").scrollTop=0;}
  if(on&&detentNow()==="peek")detentSet("half");trayLay();if(curTab==="build")renderBuild();else if(curTab==="analysis")renderAnalysis();else if(!testing)renderTest();save();buzz(6);
  if(on&&curTab==="build"){const h=document.querySelector("#tab-build .acc.open");if(h)$("panel").scrollTop=Math.max(0,h.getBoundingClientRect().top-$("panel").getBoundingClientRect().top-8);}}

/* a fresh start, or the end of the tour: Build is the engine and its tray, not the page of the list left open */
function trHome(){if(trPhone()&&TR_LIST.includes(S.bOpen)){S.bOpen="";S.bList=false;syncOpenSec();}trayLay();}
/* is the tray up? Called whenever something that decides it may have changed (tabs, layout, a tour) */
function trayLay(){if(!S)return;const on=trayWanted();{const h=on||!trPhone()||trGuided();document.querySelectorAll("[data-treng]").forEach(b=>{b.hidden=h;});}
  if(on!==TRY.on||on&&TRY.tab!==curTab){TRY.on=on;TRY.tab=curTab;document.documentElement.classList.toggle("tray",on);if(on){$("panel").scrollTop=0;trayPaint();}}
  pinsSync();}
function trayPaint(){if(curTab==="analysis"){anaTabs();return;}if(!TRY.on||curTab!=="build"){if(!$("pins").hidden)pinsBuild();return;}
  if(!trSec(S.bOpen))trShow("Induction & boost");
  const sec=trSec(S.bOpen),fs=trFields(sec);if(!fs.some(f=>f.key===TRY.f))TRY.f=fs[0].key;
  const secs=FORM.filter(s=>trSec(s.title)),k=secs.map(s=>s.title).join()+"|"+S.bOpen+"|"+fs.map(f=>f.key+fLabel(f)).join();
  if(k!==TRY.k){TRY.k=k;const sc=$("trParts").scrollLeft;
    const b=(t,n,ic)=>`<button type="button" data-tr="${t}" class="${t===S.bOpen?"on":""}" aria-pressed="${t===S.bOpen}">${ic}<span>${n}</span></button>`;
    $("trParts").innerHTML=`<button type="button" data-tr="Base engines">${document.querySelector("#presetAcc .sic").outerHTML}<span>Engines</span></button>`+secs.map(s=>b(s.title,TR_SHORT[s.title]&&!(s.titleIf&&s.titleIf(S.cfg))?TR_SHORT[s.title]:(s.titleIf&&s.titleIf(S.cfg))||s.title,secIco(s.title))).join("")
      +["swapAcc","bpAcc"].map(id=>b(id==="swapAcc"?"Swap":"Blueprints",id==="swapAcc"?"Swap":"Blueprints",document.querySelector(`#${id} .sic`).outerHTML)).join("");
    $("trParts").scrollLeft=sc;
    $("trSets").innerHTML=fs.map(f=>`<button type="button" data-tf="${f.key}">${fLabel(f)}</button>`).join("");trSee($("trParts"));}
  $("trSets").querySelectorAll("button").forEach(b=>{const o=b.dataset.tf===TRY.f;b.classList.toggle("on",o);b.setAttribute("aria-pressed",o);});trSee($("trSets"));
  document.querySelectorAll("#buildForm .fld").forEach(d=>d.classList.toggle("on",d.dataset.f===TRY.f));
  const row=document.querySelector("#buildForm .acc.open .fld.on .seg,#buildForm .acc.open .fld.on .swatches");
  if(row){if(TRY.x[TRY.f]!=null)row.scrollLeft=TRY.x[TRY.f];trSee(row);}
  if(!$("pins").hidden)pinsBuild();}
/* bring the lit button of a sideways row into sight */
function trSee(row){const b=row.querySelector(".on");if(!b)return;const l=b.offsetLeft-row.offsetLeft,m=l-(row.clientWidth-b.offsetWidth)/2;if(l<row.scrollLeft+12||l+b.offsetWidth>row.scrollLeft+row.clientWidth-12)row.scrollLeft=Math.max(0,m);}
$("tray").addEventListener("click",e=>{const a=e.target.closest("[data-tr],[data-tf]");if(!a)return;buzz(4);
  if(a.dataset.tr)trayGo(a.dataset.tr);else trayField(a.dataset.tf);});
document.querySelectorAll("[data-trall]").forEach(b=>b.addEventListener("click",()=>trayList(true)));
document.querySelectorAll("[data-treng]").forEach(b=>b.addEventListener("click",()=>trayList(false)));
$("trUndo").addEventListener("click",()=>bhUndo());
$("buildForm").addEventListener("scroll",e=>{const f=TRY.on&&e.target.closest&&e.target.closest(".fld");if(f)TRY.x[f.dataset.f]=e.target.scrollLeft;},true);
/* swipe the tray up for the list. Its rows scroll sideways only (touch-action in ui-tray.css), so an upward finger is ours */
(()=>{let d=null,eat=0;const p=$("panel"),g=$("pgrab");
  const go=()=>{d=null;eat=Date.now()+350;trayList(true);};
  p.addEventListener("pointerdown",e=>{d=TRY.on&&e.isPrimary&&p.scrollHeight<=p.clientHeight+2&&!e.target.closest("input,.nud")?{x:e.clientX,y:e.clientY}:null;});
  p.addEventListener("pointermove",e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy))d=null;else if(dy<-36){cmpHide();go();}});
  ["pointerup","pointercancel"].forEach(n=>p.addEventListener(n,()=>{d=null;}));
  document.addEventListener("click",e=>{if(eat>Date.now()&&!e.target.closest("#pgrab")){eat=0;e.preventDefault();e.stopPropagation();}},true);
  /* the grip: in the tray a tap or a pull up opens the list. Ahead of its own handlers (boot.js), which would set a height */
  let y=null;g.addEventListener("pointerdown",e=>{if(!TRY.on)return;e.stopImmediatePropagation();y=e.clientY;try{g.setPointerCapture(e.pointerId);}catch(x){}},true);
  g.addEventListener("pointermove",e=>{if(y!=null&&y-e.clientY>28){y=null;eat=Date.now()+350;trayList(true);}},true);
  g.addEventListener("click",e=>{if(eat>Date.now()){eat=0;e.stopImmediatePropagation();return;}if(TRY.on){y=null;e.stopImmediatePropagation();trayList(true);}},true);})();

/* ---- Test and Analysis (1.76.228.0): the same big engine. Test shows its curve right under it (all CSS); Analysis one of its parts at a
   time, picked from a row, with the camera on what it is about ---- */
const ANA=[["cylSec","Cylinder","engine"],["tmapSec","Turbo map","turbo"],["comboSec","Combos"],["teleFold","Telemetry"],["notesSec","Notes"],["recSec","Records"],["achFold","Achievements"]];
/* light the row; true when another part came up than the one last lit (renderAnalysis then draws again: a graph can't draw while hidden) */
function anaTabs(){const L=ANA.filter(([id])=>!$(id).hidden&&!(id==="achFold"&&!career())),cur=(L.find(([id])=>id===S.anaSec)||L[0])[0],was=TRY.ana;TRY.ana=cur;
  $("anaRow").innerHTML=L.map(([id,n])=>`<button type="button" data-ana="${id}" class="${id===cur?"on":""}" aria-pressed="${id===cur}">${n}</button>`).join("");
  ANA.forEach(([id])=>$(id).classList.toggle("on",id===cur));if(TRY.on&&$(cur).tagName==="DETAILS")$(cur).open=true;trSee($("anaRow"));return was!==cur;}
$("anaRow").addEventListener("click",e=>{const b=e.target.closest("[data-ana]");if(!b)return;S.anaSec=b.dataset.ana;$("panel").scrollTop=0;buzz(4);save();anaTabs();renderAnalysis();const p=ANA.find(([id])=>id===S.anaSec)[2];if(p)trLook(p);});
/* opening a pairing turns the engine to the part it is about, by the words in it */
const ANA_PART=[[/turbo|boost|compressor|blower|supercharg|intercool/i,"turbo"],[/exhaust|header|muffler|pipe|\bcat\b/i,"exhaust"],[/intake|throttle|runner|plenum|carb|inject|nitrous|fuel|octane/i,"intake"],[/valve|spring|\bcam\b|gasket|head/i,"top"],[/oil|cool|damper|belt/i,"front"]];
$("combos").addEventListener("click",e=>{const d=e.target.closest(".combo");if(!d||d.open)return;const t=d.querySelector("h3").textContent,x=ANA_PART.find(([re])=>re.test(t))||ANA_PART.find(([re])=>re.test(d.textContent));trLook(x?x[1]:"engine");});
function trLook(p){if(testing||S.followCam===false)return;if(p==="turbo"&&S.cfg.asp==="na")p="intake";lastFocus=p;ENGINE_VIS.focus(p);}

/* ---- the labels on the engine, and a tap on the engine itself ---- */
const PIN_Z=[8,5,3,4,7,2,1];
const pinsOn=()=>curTab==="build"&&!testing&&!S.heat&&!trGuided()&&(TRY.on||!trPhone())&&!$("app").classList.contains("td");
function pinsSync(){const on=pinsOn(),ov=$("pins");if(on===!ov.hidden){if(on)pinsBuild();return;}
  ov.hidden=!on;ENGINE_VIS.onPins&&ENGINE_VIS.onPins(on?pinsPlace:null);if(on)pinsBuild();}
function pinsBuild(){const ov=$("pins"),h=PIN_Z.map(z=>[z,trPart(z)]).filter(([,p])=>p.pin!==0&&trSec(p.s)).map(([z,p])=>`<button type="button" data-pz="${z}"><i></i>${p.n}</button>`).join("");
  if(ov.dataset.h!==h){ov.dataset.h=h;ov.innerHTML=h;}pinsMark();pinsPlace();}
function pinsMark(){const s=S.bOpen;let hit=false;$("pins").querySelectorAll("button").forEach(b=>{const p=trPart(+b.dataset.pz),o=p.s===s&&!!openSec[s]&&(!p.f||!TRY.on||p.f===TRY.f||!["5","7","8"].includes(b.dataset.pz))&&!hit;b.classList.toggle("on",o);if(o)hit=true;});}
/* hang each label by its part: near the dot, off the other labels, the header and the buttons down the right */
function pinsPlace(){const ov=$("pins");if(ov.hidden)return;const A=ENGINE_VIS.partPins&&ENGINE_VIS.partPins();if(!A)return;
  const vr=ov.getBoundingClientRect(),keep=[$("hud").querySelector(".right"),$("tag"),...$("hud").querySelectorAll(".hudbtns>button,.hudbtns>.thr"),$("trUndo")].filter(e=>e&&e.offsetParent).map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>({x:r.left-vr.left,y:r.top-vr.top,w:r.width,h:r.height}));
  const bot=A.h-(trPhone()?22:8),hit=(x,y,w,h)=>keep.some(k=>x<k.x+k.w+4&&x+w+4>k.x&&y<k.y+k.h+4&&y+h+4>k.y);
  ov.querySelectorAll("button").forEach(b=>{const a=A[b.dataset.pz];let ok=false;
    if(a&&a[2]>-0.3&&a[0]>0&&a[0]<A.w&&a[1]>0&&a[1]<bot){const w=b.offsetWidth,h=b.offsetHeight,x=Math.max(6,Math.min(A.w-w-6,a[0]-16));
      for(const dy of [0,-h*.6,h*.6,-h*1.2,h*1.2]){const y=a[1]-h/2+dy;if(y<6||y+h>bot||hit(x,y,w,h))continue;keep.push({x,y,w,h});b.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;ok=true;break;}}
    b.classList.toggle("off",!ok);});}
$("pins").addEventListener("click",e=>{const b=e.target.closest("[data-pz]");if(!b||testing)return;const p=trPart(+b.dataset.pz);buzz(4);trOpen(p.s,p.f);});
(()=>{let d=null;const gl=$("gl");gl.addEventListener("pointerdown",e=>{d=e.isPrimary&&!e.button?{x:e.clientX,y:e.clientY,t:performance.now()}:null;},{passive:true});
  gl.addEventListener("pointerup",e=>{if(!d||!pinsOn())return;const q=d;d=null;if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>9||performance.now()-q.t>400)return;
    const p=trPart(ENGINE_VIS.zoneAt(e.clientX,e.clientY));if(p&&trSec(p.s)){buzz(4);trOpen(p.s,p.f);}},{passive:true});})();
/* a run, a teardown, First Fire or a lesson starting or ending */
if(window.MutationObserver){const mo=new MutationObserver(()=>trayLay());mo.observe($("app"),{attributes:true,attributeFilter:["class"]});for(const id of ["tour","ff","les"]){const el=$(id);if(el)mo.observe(el,{attributes:true,attributeFilter:["hidden"]});}}
