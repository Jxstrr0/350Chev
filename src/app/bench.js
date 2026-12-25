/* ===================== UNDO AND RECENT BUILDS (1.76.210.0, Kelbo, 22 December 2026) =====================
   save() (state.js) calls bhNote after every change, so any way of changing the engine is covered without its own code:
   - Undo: the engine as it was before each change, newest last (BH.un, this visit only). The Undo key sits at the top of Build,
     Ctrl+Z does the same, and a swap's toast carries one too.
   - Recent builds: every engine that was run, and every one swapped out, newest first. The last 20 are kept under "pew2-recent":
     on this phone only, not a save key, never in a backup code or the cloud copy. A plain base engine that was never run is left
     out: it is one tap away in Base engines.
   First Fire, a lesson and the daily brief borrow the bench, so nothing is noted while one is going.
   Code that puts a whole other engine on the stand calls benchPut. */
const RECENT_KEY="pew2-recent",RECENT_MAX=20,UNDO_MAX=40,BH_SWAP="engine swap";
const BH={S:null,cur:null,last:null,un:[]};   // S: the game the notes belong to. A slot load or a restore starts a new one
const benchLent=()=>!!((typeof ff!=="undefined"&&ff)||(typeof LS!=="undefined"&&LS)||(typeof dy!=="undefined"&&dy));
const bhSnap=()=>({cfg:JSON.parse(JSON.stringify(S.cfg)),name:S.name,prof:S.profileId,shown:engineName(),hp:quick?Math.round(quick.peakHp):0});
/* the settings that differ between two engines */
function bhKeys(a,b){return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));}
/* every setting that changed from a to b, in the words Build uses: ["Boost 0.9 to 1.1 bar", "Fuel: E85"] */
function bhEach(a,b){const ks=bhKeys(a,b);return FORM.flatMap(s=>s.fields).filter(f=>ks.includes(f.key)&&(!f.showIf||f.showIf(b))).map(f=>{
    if(f.type!=="slider"){const o=OPT[f.optTable||f.key][b[f.key]];return`${fLabel(f,b)}: ${o?o.name:b[f.key]}`;}
    const x=fVal(f,a[f.key],a),y=fVal(f,b[f.key],b),u=(y.match(/ \D+$/)||[""])[0];return`${fLabel(f,b)} ${u&&x.endsWith(u)?x.slice(0,-u.length):x} to ${y}`;});}
/* the same in one short line: "7 changes" past two */
function bhWords(a,b){const w=bhEach(a,b);return!w.length?bhKeys(a,b).includes("map")?"Tune map":"Tune":w.length>2?`${w.length} changes`:w.join(", ");}
const bhSwap=(a,b)=>a.name!==b.name||a.cfg.layout!==b.cfg.layout||bhKeys(a.cfg,b.cfg).length>8;   // another engine, not a change to this one
const bhPreset=(name,prof)=>PRESETS.find(p=>p.name===name)||PRESETS.find(p=>p.soundProfile&&p.soundProfile===prof)||null;
/* how an engine differs from the base engine it is named after (or from the stock four): "" when it is that engine, null when it is neither */
function bhFromBase(e){const p=bhPreset(e.name,e.prof),c=Object.assign({},SIM.DEFAULT_CFG,p&&p.cfg),x=Object.assign({},SIM.DEFAULT_CFG,e.cfg);altFuelFill(c);
  return!bhKeys(c,x).length?"":p?bhWords(c,x):null;}
function bhNote(){if(!S||!S.cfg)return;if(benchLent()){$("bhBar").hidden=true;return;}
  if(BH.S!==S){BH.S=S;BH.cur=bhSnap();BH.last=S.last;BH.un=[];bhPaint();return;}
  const now=bhSnap(),was=BH.cur;
  if(bhKeys(was.cfg,now.cfg).length){const swap=bhSwap(was,now);was.what=swap?BH_SWAP:bhWords(was.cfg,now.cfg);
    BH.un.push(was);if(BH.un.length>UNDO_MAX)BH.un.shift();if(swap&&bhFromBase(was)!=="")bhKeep(was);}
  BH.cur=now;
  if(S.last!==BH.last){BH.last=S.last;const L=S.last;   // a run just finished: keep the engine that ran
    if(L&&L.cfg)bhKeep(Object.assign({},now,{cfg:L.cfg},L.hash===cfgHash(S.cfg)?null:{hp:Math.round((L.res&&L.res.peakHp)||0)}));}
  bhPaint();}
/* go back to undo step e (the newest one when none is given) */
function bhUndo(e){const at=e?BH.un.indexOf(e):BH.un.length-1;if(at<0||benchLent())return;
  if(testing){toast("Let the run finish first");return;}
  const to=BH.un[at],from=BH.cur,lk=career()&&presetLocked(to.cfg);if(lk){toast(`Needs the ${lk} upgrade`);return;}
  const same=!BH.un.slice(at).some(x=>x.what===BH_SWAP);
  BH.un.length=at;BH.cur=to;bhShow(to,same);
  toast(same?`Undone: ${to.what}`:`${to.shown} is back on the stand.`,{label:"Redo",fn:()=>{if(testing||benchLent()||bhKeys(BH.cur.cfg,to.cfg).length)return;bhShow(from,same);toast(same?`Redone: ${to.what}`:`${from.shown} is on the stand.`);}});}
/* put a noted engine on the stand and repaint the page that is up. same: it is this engine with a change taken back, so S.cfg stays the
   same object: a new object means another engine to the road test's setup sheet (suFix, app/road.js) */
function bhShow(e,same){const c=Object.assign({},SIM.DEFAULT_CFG,JSON.parse(JSON.stringify(e.cfg)));
  if(same){for(const k of Object.keys(S.cfg))delete S.cfg[k];Object.assign(S.cfg,c);}else S.cfg=c;S.name=e.name||null;S.profileId=e.prof||null;
  resetBase();afterCfgChange(true);if(curTab!=="build")tabRender(curTab);}
/* put a whole other engine on the stand. o: {name, prof, msg, sub}. The toast offers Undo, and names what came off when it was the player's own work */
function benchPut(cfg,o){const was=BH.cur,mine=was&&bhFromBase(was)!=="",n=BH.un[BH.un.length-1];
  bhShow({cfg,name:o.name,prof:o.prof});const e=BH.un[BH.un.length-1];
  if(e&&e!==n)toast(o.msg,{sub:mine&&was.shown!==engineName()?`${was.shown} is off it.`:o.sub,label:"Undo",fn:()=>bhUndo(e)});else toast(o.msg);
  if(TRY.back)trayList(false);}
/* the same for an engine out of a stored list (Recent builds, the run log) */
function benchLoad(e,msg){if(testing){toast("Let the run finish first");return;}
  const c=Object.assign({},SIM.DEFAULT_CFG,e.cfg);try{cfgGuard(c);}catch(x){return;}
  const put=()=>benchPut(c,{name:e.name,prof:e.prof,msg});
  if(lockEngine(c,e.shown,put))return;closeSheet();put();}   // a career shop that can't fit it yet is offered the upgrade

/* ---- the list ---- */
function bhList(){try{const o=JSON.parse(localStorage.getItem(RECENT_KEY)||"null");if(!o||o.v!==1||!Array.isArray(o.l))return[];cleanText(o);
  return o.l.filter(e=>e&&typeof e==="object"&&e.cfg&&typeof e.cfg==="object"&&typeof e.shown==="string"&&bhReads(e)).slice(0,RECENT_MAX);}catch(e){return[];}}
/* a bent entry (hand-edited storage) is skipped, so it can't keep the whole list from opening */
function bhReads(e){try{cfgHash(e.cfg);bhRow(e,1,[e,e]);return true;}catch(err){return false;}}
const bhSame=(a,b)=>a.shown===b.shown&&cfgHash(a.cfg)===cfgHash(b.cfg);
function bhKeep(e){const x={cfg:e.cfg,name:e.name,prof:e.prof,shown:e.shown,hp:e.hp,at:Date.now()};
  try{localStorage.setItem(RECENT_KEY,JSON.stringify({v:1,l:[x,...bhList().filter(o=>!bhSame(o,x))].slice(0,RECENT_MAX)}));}catch(err){}}   // no room: the list stays as it was
function bhRow(e,i,l){const older=l.slice(i+1).find(o=>o.shown===e.shown),base=bhFromBase(e),on=i===0,lk=!on&&career()&&presetLocked(e.cfg);
  const what=base===""?"Base engine":older&&bhKeys(older.cfg,e.cfg).length?bhWords(older.cfg,e.cfg):base?base+" from the base engine":cfgLbl(e.cfg);
  return`<div class="opt les bhr"><div class="lsx"><b>${esc(e.shown)}</b><p>${esc(what)}</p></div><div class="bhn"><b>${Math.round(+e.hp||0).toLocaleString("en-CA")} hp</b><p>${on?"now":clAgo(+e.at||0)}</p></div>`
    +(on?'<span class="tag on">On the stand</span>':lk?`<button class="btn sm lkb" data-recent="${i}">Needs ${lk}</button>`:`<button class="btn sm" data-recent="${i}">Load</button>`)+"</div>";}
let bhUp=[];   // the engines in the open sheet, the one on the stand first
function bhSheet(){const cur=bhSnap();bhUp=[cur,...bhList().filter(o=>!bhSame(o,cur))].slice(0,RECENT_MAX);
  $("toast").classList.remove("on");$("sheetTitle").textContent="Recent builds";
  $("sheetBody").innerHTML=`<p class="hint" style="margin-top:0">Every engine you ran or swapped out, newest first. The last ${RECENT_MAX} are kept, on this device only. Save a blueprint to keep one for good.</p>`+bhUp.map(bhRow).join("");
  $("sheet").classList.add("on");$("scrim").classList.add("on");}
function bhPaint(){const b=$("bhUndo"),e=BH.un[BH.un.length-1];b.disabled=!e;const t=e?e.what:"nothing yet";if($("bhWhat").textContent!==t)$("bhWhat").textContent=t;$("bhBar").hidden=false;$("trUndo").hidden=!e;}
$("bhUndo").addEventListener("click",()=>bhUndo());
$("bhRecent").addEventListener("click",bhSheet);
$("sheetBody").addEventListener("click",ev=>{const b=ev.target.closest("[data-recent]");if(!b)return;const e=bhUp[+b.dataset.recent];if(!e)return;
  benchLoad(e,`${e.shown} is back on the stand.`);});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==="z"&&!e.defaultPrevented&&!typingIn(e.target)&&$("intro").style.display==="none"&&BH.un.length){e.preventDefault();bhUndo();}});
