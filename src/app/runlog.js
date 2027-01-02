/* ===================== DYNO RUN LOG (1.76.221.0, Kelbo, 22 December 2026) =====================
   Under the dyno curve: every pull, endurance run and over-rev, newest first, each named by what was changed before it and what that did to
   the power. results.js calls rlogAdd when a test ends, renderTest calls rlogPaint.
   - Tap a run and it opens with its curve, dashed, over the one from the engine on the stand. The main chart shows it too: it becomes the baseline (S.base), so the peaks, the finger readout and the results
     card all compare with it. A second tap takes it off and gives back a baseline that was pinned by hand. The open row also has Load.
   - A run is compared with the closest run of the same engine, not always the one before it: load run 3, change the timing, run, and
     the new row says "Timing … from run 3".
   - The last 30 are kept under "pew2-runs": on this phone only, not a save key, never in a backup code or the cloud copy.
   First Fire, a lesson and the daily brief borrow the bench, so their runs are not logged. In app-late.js. */
const RUNS_KEY="pew2-runs",RUNS_MAX=30,RUNS_SHOW=4;
const RG={d:null,all:false,pin:null};   // d: {n: the last run's number, l: the runs}. pin: the baseline a tapped run took the place of
const RUN_ENV={ambientC:["Air"," °C"],altitudeM:["Altitude"," m"],coolantC:["Coolant"," °C"],oilC:["Oil"," °C"],humidity:["Humidity","%"]};

/* ---- the list in storage ---- */
function rlogReads(e){const nums=a=>Array.isArray(a)&&a.length>1&&a.every(Number.isFinite);   // a bent run (hand-edited storage) is skipped
  try{if(!e||![e.n,e.at,e.hp,e.nm,e.rel,e.d].every(Number.isFinite)||!nums(e.r)||!nums(e.p)||!nums(e.q)||e.p.length!==e.r.length||e.q.length!==e.r.length)return false;
    if(!e.env||typeof e.env!=="object"||!Array.isArray(e.w)||!e.w.every(x=>typeof x==="string")||![e.shown,e.out].every(x=>typeof x==="string"))return false;
    if(!Number.isFinite(e.from)||(e.name!=null&&typeof e.name!=="string")||!Object.keys(RUN_ENV).every(k=>Number.isFinite(e.env[k])))return false;
    cfgHash(e.cfg);bhFromBase(e);presetLocked(e.cfg);rlogWords(e,{cfg:SIM.DEFAULT_CFG,env:SIM.DEFAULT_ENV});return true;}catch(x){return false;}}
function rlogRead(){let o=null;try{o=JSON.parse(localStorage.getItem(RUNS_KEY)||"null");}catch(e){}
  const l=o&&o.v===1&&Array.isArray(o.l)?cleanText(o.l).filter(rlogReads).slice(0,RUNS_MAX):[];
  return RG.d={n:Math.max(0,...l.map(e=>e.n)),l};}
const rlogAll=()=>(RG.d||rlogRead()).l;

/* ---- a run just ended ---- */
const rlogEnvKeys=(a,b)=>Object.keys(RUN_ENV).filter(k=>+a[k]!==+b[k]);
const rlogNum=v=>(+v).toLocaleString("en-CA");
/* everything that changed from run a to run b, one line each */
function rlogWords(a,b){const w=bhEach(a.cfg,b.cfg),ks=bhKeys(a.cfg,b.cfg);
  if(ks.includes("map"))w.push("Tune map");else if(ks.length&&!w.length)w.push("Tune");
  return w.concat(rlogEnvKeys(a.env,b.env).map(k=>`${RUN_ENV[k][0]} ${rlogNum(a.env[k])} to ${rlogNum(b.env[k])}${RUN_ENV[k][1]}`));}
/* how the run ended: bad when something broke, out in words ("" for a clean pull) */
function rlogOut(env,res){const t=env.testType,n=t==="endurance"&&res.endurance,o=t==="overrev"&&res.overrev;
  const broke=n&&n.failedAtHour!=null?`Endurance: failed at ${n.failedAtHour} h`:o&&!o.survived?"Over-rev: broke":res.fails.length?"Broke: "+res.fails[0]:"";
  return{bad:!!broke,out:broke||(n?`Endurance: survived ${env.hours} h`:o?"Over-rev: survived":"")};}
function rlogAdd(cfg,env,res){if(benchLent())return;
  const d=rlogRead(),mine=cfgHash(cfg)===cfgHash(S.cfg),R=v=>v.map(x=>Math.round(x*10)/10);   // read again: another tab may have logged a run
  const e={n:d.n+1,at:Date.now(),t:env.testType,cfg:JSON.parse(JSON.stringify(cfg)),env:{},name:mine?S.name:null,prof:mine?S.profileId:null,shown:mine?engineName():cfgLbl(cfg),
    hp:res.peakHp,nm:res.peakTq,rel:res.rel,...rlogOut(env,res),r:res.rpms.slice(),p:R(res.power),q:R(res.torque),w:[],from:0,d:0};
  for(const k in RUN_ENV)e.env[k]=+env[k];
  const far=o=>bhKeys(o.cfg,e.cfg).length+rlogEnvKeys(o.env,e.env).length;let was=null,gap=Infinity;   // the closest run of this engine, the newest of equals
  for(const o of d.l)if(!bhSwap(o,e)&&far(o)<gap){was=o;gap=far(o);}
  if(was){e.w=rlogWords(was,e);e.from=was.n;e.d=e.hp-was.hp;}
  const top=d.l[0];if(top&&top===was&&!gap&&top.t===e.t&&top.out===e.out&&Math.abs(e.d)<.5){top.at=e.at;}   // the same test on the same engine: nothing new to list
  else{d.n=e.n;d.l.unshift(e);d.l.length=Math.min(d.l.length,RUNS_MAX);}
  try{localStorage.setItem(RUNS_KEY,JSON.stringify({v:1,l:d.l}));}catch(x){}}   // no room: the list lasts until the page closes

/* ---- the list on the page ---- */
const rlogOn=e=>!!(curves.base&&S.base&&S.base.res&&S.base.res.run===e.n&&S.base.res.peakHp===e.hp);
function rlogRow(e,i,l){const on=rlogOn(e),here=cfgHash(e.cfg)===cfgHash(S.cfg),lk=career()&&presetLocked(e.cfg);
  const back=e.from&&l[i+1]&&e.from!==l[i+1].n?` from run ${e.from}`:"";
  const what=!e.from?e.shown:!e.w.length?`Same engine as run ${e.from}`:e.w.length>2?`${e.w.length} changes${back}`:e.w.join(", ")+back;
  const sub=[e.bad?`<i>${esc(e.out)}</i>`:esc(e.out),e.rel>0?`rel ${Math.round(e.rel)}`:"",`${rlogNum(Math.round(e.nm))} Nm`].filter(Boolean).join(" · ");
  const dh=Math.round(e.d),off=rlogEnvKeys(e.env,SIM.DEFAULT_ENV);
  const more=!on?"":`<div class="rgmore"><canvas id="runCv" aria-hidden="true"></canvas>${e.w.length>2?`<ul>${e.w.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>`:""}<p>${!here&&lastForChart()?"Dashed is this run, solid is the engine on the stand.<br>":""}${esc([e.from?e.shown:bhFromBase(e)===""?"Base engine":"",...off.map(k=>`${RUN_ENV[k][0].toLowerCase()} ${rlogNum(e.env[k])}${RUN_ENV[k][1]}`),clAgo(e.at)].filter(Boolean).join(" · "))}</p>`
    +(here?'<span class="tag on">On the stand</span>':`<button class="btn sm${lk?" lkb":""}" data-runload="${e.n}">${lk?`Needs ${esc(lk)}`:"Load this build"}</button>`)+"</div>";
  return`<div class="rgr${on?" on":""}"><button class="rgh" data-run="${e.n}" aria-expanded="${on}"><span class="rgn">${e.n}</span><span class="rgw"><b>${esc(what)}</b><small>${sub}</small></span>`
    +`<span class="rgp"><b>${rlogNum(Math.round(e.hp))} hp</b>${e.from?`<small class="${dh>0?"up":dh<0?"dn":""}">${dh>0?"+":dh<0?"−":"±"}${rlogNum(Math.abs(dh))} hp</small>`:""}</span></button>${more}</div>`;}
function rlogPaint(){const box=$("runLog"),l=rlogAll();box.hidden=!l.length||benchLent()||trackEvt(S.env.testType);if(box.hidden)return;
  const show=RG.all?l.length:Math.max(RUNS_SHOW,l.findIndex(rlogOn)+1);   // the run on the chart is always in the list
  $("runRows").innerHTML=l.slice(0,show).map((e,i)=>rlogRow(e,i,l)).join("")+(l.length>show||RG.all&&l.length>RUNS_SHOW?`<button class="btn sm ghost" id="runMore">${RG.all?"Show fewer":`Show all ${l.length}`}</button>`:"");
  if($("runCv")&&!testing)drawChart(lastForChart(),null,$("runCv"));}   // on a phone the main chart is off the screen by the time the list is in sight, so the open run draws both curves again
/* put a run's curve on the chart, or take it off */
function rlogTap(e){if(testing){toast("Let the run finish first");return;}
  if(rlogOn(e)){S.base=RG.pin;RG.pin=null;curves.base=!!S.base;}
  else{if(S.base&&!(S.base.res&&S.base.res.run))RG.pin=S.base;
    S.base={cfg:e.cfg,env:Object.assign({testType:e.t},e.env),label:"run "+e.n,res:{run:e.n,rpms:e.r,power:e.p,torque:e.q,peakHp:e.hp,peakTq:e.nm,rel:e.rel}};curves.base=true;}
  $("baseChip").classList.toggle("on",curves.base);save();renderTest();
  const b=$("runRows").querySelector(`[data-run="${e.n}"]`);if(b)b.focus({preventScroll:true});}
$("runRows").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
  if(b.id==="runMore"){RG.all=!RG.all;rlogPaint();return;}
  const e=rlogAll().find(x=>x.n===+(b.dataset.run||b.dataset.runload));if(!e)return;
  if(b.dataset.run){rlogTap(e);return;}
  benchLoad(e,`The build from run ${e.n} is on the stand.`);});
$("curveChips").addEventListener("click",()=>rlogPaint());   // the "vs run" chip hides and shows the same curve
