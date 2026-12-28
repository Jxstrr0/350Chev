/* ===================== RESULTS RAIL =====================
   One component, two forms, so the build -> dyno -> build loop never has to leave the tab it is on.
   Desktop 1100 px and wider: a third column right of the tab panel, always in sight. Phone and narrow windows: a peek
   sheet docked over the tab bar: one line (peaks, verdict chip, Run), tap or drag it up for the whole rail.
   It renders from the same sources as Test: S.last when it matches the build (else the live estimate, quick), the
   chart through drawChart() on its own canvas, the verdict headline Test already rendered into #verdict, the
   stress rows in Test's .st markup, and the career team's race-day checks (rlTeam). Run clicks #runTest, so it is the same run.
   At its foot: a quiet Support Longlight link to the studio's tip page, in a new tab (Kelbo, 8 December 2026: one on every
   game's results screen). */
/* Build shows each number once, here (1.76.219.0, Kelbo, 22 December 2026): power, torque and reliability, then weight and price beside
   the lamp. Every other tab swaps the last three for hp/t, the car's figure; the desktop column has room for all of them. After a change
   each number says what moved ("▲ 12") in place of its unit for a moment (weight and price: in place of the total): railFlash is called by recompute() (app/state.js). */
const RL_FLASH=1800;
function railFlash(a,b){if(!RL)return;const f={t:performance.now()+RL_FLASH,hp:Math.round(b.peakHp-a.peakHp),nm:Math.round(uV(b.peakTq-a.peakTq,"Nm")),rel:Math.round(b.rel)-Math.round(a.rel),kg:Math.round(uV(b.kg-a.kg,"kg")),cost:Math.round(b.cost-a.cost)};
  RL.fl=f;clearTimeout(RL.flT);RL.flT=setTimeout(railSched,RL_FLASH+30);}
function rlUnit(k,u,lowGood,pre){const f=RL.fl,d=f&&performance.now()<f.t?f[k]:0,n=Math.abs(d);return d?`<i class="${d>0===!lowGood?"up":"dn"}">${d>0?"▲":"▼"}${pre||""}${n>=1000?(n/1000).toFixed(n>=9950?0:1)+"k":n}</i>`:u?`<i>${u}</i>`:"";}
var RL=null;   // var, not const: recompute() can schedule a refresh before this file has run
const RAIL_MQ=matchMedia("(min-width:1100px)");
function railCol(){return document.documentElement.classList.contains("desk")&&RAIL_MQ.matches;}
function railW(){const r=$("rail");return r&&railCol()?r.offsetWidth:0;}
/* top edge of the docked sheet (phone or narrow desktop), for anything that keeps itself above the panel's foot */
function railTop(){const r=$("rail");if(!r||railCol()||sideOn()||!r.offsetParent)return Infinity;return r.getBoundingClientRect().top;}
function railSched(){if(!RL||RL.raf)return;RL.raf=requestAnimationFrame(()=>{RL.raf=0;try{railRender();}catch(e){console.warn("rail",e);}});}
function railOpen(on){if(!RL)return;on=on==null?!RL.open:!!on;if(on&&$("app").classList.contains("rkrun"))on=false;RL.open=on;$("rail").classList.toggle("open",on);$("rlGrab").setAttribute("aria-expanded",String(on));$("rlGrab").setAttribute("aria-label",on?"Hide results":"Show results");railSched();}
const RL_TN={pull:"dyno pull",endurance:"endurance",overrev:"over-rev"};
function rlName(t){return RL_TN[t]||(EV_NAME[t]||t).toLowerCase();}
/* the verdict headline: Test's own when it rendered this run, otherwise the same reading in brief.
   It is read back out of the page as plain text, so railRender must esc() it before writing it in again: text that was
   written as &lt;b&gt; comes back as <b> (1.76.170.2, the red-team round of 9 December 2026). */
function rlVerdict(L){const v=$("verdict").querySelector(".verdict"),cur=S.last&&L===S.last&&L.env.testType===S.env.testType;
  if(v&&cur){const k=["pass","fail","marg"].find(c=>v.classList.contains(c))||"marg",b=v.querySelector(".big");const t=b?(b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:b.textContent):"";const p=v.querySelector("p");return{k,t:t.trim()||"RESULT",s:p?p.textContent:""};}
  const r=L.res;if(r.fails&&r.fails.length)return{k:"fail",t:"FAILED",s:r.fails.join(", ")};
  return{k:r.rel>=85?"pass":"marg",t:r.rel>=85?"CLEAR":"MARGINAL",s:`Reliability ${r.rel}`};}
function rlChipTxt(t){t=String(t||"").replace(/\s+/g," ").trim();let w=t.split(" · ")[0];if(w===w.toUpperCase()&&!/^(DNF|P\d+)/.test(w))w=evhCap(w.toLowerCase());return w.length>18?w.slice(0,17)+"…":w;}   // a word beside its lamp, so not in capitals
/* the career team's season: what stands between the bench build and race day (team.js pcChecks, no extra sim run) */
function rlTeam(){const T=typeof pcBenchTeam==="function"?pcBenchTeam():null;if(!T)return"";let c;try{c=pcChecks(T);}catch(e){return"";}const E=PC_EVENTS[T.ev],due=C().week>=T.due;
  return `<div class="rlsec"><h3>${esc(T.team)} <button class="chip" data-gotab="market">Team</button></h3><div class="rlk"><div class="rlkh"><span>${E.n} · round ${T.round+1} of ${PC_ROUNDS}</span><small>${due?"race week now":"race week "+T.due} · ${fmt$(pcLeft(T))} left</small></div><div class="rlks">${c.ok?'<b class="good">Ready for race day</b>':'<b class="warn">Not ready</b>'}</div>`
    +c.o.map(q=>`<div class="rlq ${q.ok?"ok":"no"}"><span class="n">${esc(q.t)}</span><span class="v">${q.wn?"!":q.ok?"✓":"✗"}</span></div>`).join("")+`</div></div>`;}
function rlDrag(){const d=RL.drag;if(!d)return"";const old=d.hash!==cfgHash(S.cfg);
  return `<div class="rlsec"><h3>Last drag pass${old?' <em>older build</em>':""}</h3><div class="rld"><div><b>${d.et!=null?d.et.toFixed(2)+"<i>s</i>":"DNF"}</b><span>ET</span></div><div><b>${d.mph!=null?Math.round(d.mph)+"<i>mph</i>":"—"}</b><span>trap</span></div><div><b>${d.sixty?d.sixty.toFixed(3):"—"}</b><span>60 ft</span></div></div>${d.race?`<p class="rlnote">${esc(d.race)}</p>`:""}</div>`;}
function railRender(){const rail=$("rail");if(!rail||!S||!quick)return;pinsSync();
  const app=$("app"),col=railCol(),t=S.env.testType,ev=trackEvt(t),h=cfgHash(S.cfg);
  /* the last drag pass outlives the next dyno pull: keep it apart from S.last */
  if(S.last&&S.last.res&&S.last.res.drag&&S.last.res.drag!==RL.dragRef){const d=S.last.res.drag,R=d.race;RL.dragRef=d;
    RL.drag={hash:S.last.hash,et:d.et,mph:d.mph,sixty:d.sixty?d.sixty.t:null,race:R?(R.foul?"Red light":(R.won?"Won":"Lost")+" by "+Math.abs(R.margin||0).toFixed(3)+" s vs "+R.name):""};}
  /* a pass, a pull or a lap owns the phone screen while it runs: the sheet shrinks to a slim line (RUNNING + the peaks, no Run, no grip),
     stays shut, and is back at full size with the result the moment the run ends */
  const busy=testing&&ev&&!col;
  if(busy&&RL.open)railOpen(false);
  app.classList.toggle("rkon",!col);app.classList.toggle("rkrun",busy);
  const L=S.last&&S.last.hash===h&&S.last.res&&S.last.res.rpms?S.last:null,res=L?L.res:quick,prev=!L&&S.last&&S.last.res&&S.last.res.peakHp!=null?S.last.res:null;
  const dl=(a,b)=>prev?delta(a,b):"";
  const worst=Math.max(...quick.tests.map(x=>x.util)),nr=quick.fails.length&&!(S.ranH||[]).includes(h),kg=Math.round(quick.kg).toLocaleString("en-CA"),over=career()&&RL.over?' class="critc"':"";   // nr: it breaks and hasn't been run, so its reliability stays a dash
  $("rlPk").innerHTML=`<div class="rlp"><b class="${worst>1?"critc":worst>.8?"warnc":""}">${Math.round(res.peakHp)}${rlUnit("hp","hp")}</b>${dl(res.peakHp,prev&&prev.peakHp)}<span>@ ${res.peakHpRpm.toLocaleString()}</span></div><div class="rlp"><b>${Math.round(res.peakTq)}${rlUnit("nm","Nm")}</b>${dl(uV(res.peakTq,"Nm"),prev&&uV(prev.peakTq,"Nm"))}<span>@ ${res.peakTqRpm.toLocaleString()}</span></div><div class="rlp re" title="Reliability out of 100"><b>${nr?"—":Math.round(quick.rel)}${nr?"<i>rel</i>":rlUnit("rel","rel")}</b><span>reliability</span></div><div class="rlp co"><b${over}>${fmt$(quick.cost)}${rlUnit("cost","",true,"$")}</b><span>to build · ${kg} kg</span></div>${(()=>{const p=pwRatio(res.peakHp);return `<div class="rlp pw" title="Power to weight against the ${p.m.toLocaleString("en-CA")} kg drag car"><b>${p.hpt.toLocaleString("en-CA")}<i>hp/t</i></b><span>${p.kgHp.toFixed(p.kgHp<10?2:1)} kg/hp · ${p.m.toLocaleString("en-CA")} kg</span></div>`;})()}`;
  /* the bar's second line shares its row with the verdict, so here a change stands in for the total itself. Price first: the CSS turns
     the pair round, and on a bar too narrow for both it is the weight that drops out */
  const mk=rlUnit("kg","",true),mc=rlUnit("cost","",true,"$");
  $("rlMx").innerHTML=`<span${over}>${mc||fmt$(quick.cost)}</span><span>${mk?mk+" "+uL("kg"):kg+" kg"}</span>`;
  const V=L?rlVerdict(L):{k:"est",t:"Not run",s:prev?"Changed since the last run: figures are the live estimate, deltas against that run.":"Live estimate. Run it to lock a result."};
  const chip=$("rlChip");chip.className="rlchip "+V.k;chip.textContent=testing?"Running":rlChipTxt(V.t);
  $("rlTag").textContent=L?`${rlName(L.env.testType).replace(/^./,c=>c.toUpperCase())} · measured`:"live estimate";
  /* off the Events tab the rail's Run is always the dyno pull, whatever event was picked last (the event runs from its own dock) */
  const dy=ev&&curTab!=="events",rt=dy?railDynoT():t;let cost;if(dy){S.env.testType=rt;try{cost=testCost();}finally{S.env.testType=t;}}else cost=testCost();
  const run=$("rlRun");run.disabled=testing;
  run.innerHTML=testing?"Running…":`<span class="rlrl">Run</span><span class="rlrt"> · ${rlName(rt).replace(/^./,c=>c.toUpperCase())}${cost?" · "+fmt$(cost):""}</span>`;
  run.title=`Same run as Test: ${rlName(rt)}`;
  $("rlDyno").hidden=!ev||testing||curTab!=="events";
  const CL=typeof pcLimitLine==="function"?pcLimitLine():{bad:false};   // the signed team's class limit, beside the Run button
  $("rlV").innerHTML=`<div class="rlv ${V.k}"><b>${esc(V.t)}</b>${V.s?`<small>${esc(V.s)}</small>`:""}</div>${CL.bad?`<p class="clsline bad">${CL.html}</p>`:""}`;
  if(col||RL.open)$("rlK").innerHTML=rlTeam();   // phones: the team list is the dear part and sits behind the closed peek sheet; railOpen schedules a render, so it fills on the way up
  $("rlD").innerHTML=rlDrag();pwUpd();
  const cv=$("rlChart");if(cv.offsetParent&&cv.clientWidth>0){try{drawChart(res,null,cv);}catch(e){}}
  toastPlace();
}
/* Run: the same run Test arms. An event type opens Events first (its launch control lives there). */
function railDynoT(){return DYNO_T.includes(S.testPick)?S.testPick:"pull";}
function railRun(){if(testing)return;const t=S.env.testType;if(trackEvt(t)&&curTab!=="events"){railDyno();return;}$("runTest").click();railSched();}
function railDyno(){if(testing)return;pickTest(railDynoT());$("runTest").click();railSched();}
(function railInit(){const app=$("app");if(!app||$("rail"))return;
  const el=document.createElement("aside");el.id="rail";el.setAttribute("aria-label","Results");
  el.innerHTML=`<div class="rlhead" id="rlHead"><button class="rlgrab" id="rlGrab" aria-expanded="false" aria-controls="rlBody" aria-label="Show results"><i></i></button>
    <button class="btn pri rlrun" id="rlRun">Run</button><div class="rlpk" id="rlPk"></div><div class="rlsub"><span class="rlchip" id="rlChip"></span><span id="rlMx"></span></div><span class="rltag" id="rlTag"></span></div>
    <div class="rlbody" id="rlBody"><button class="chip rldyno" id="rlDyno" hidden>Dyno pull instead</button>
    <div class="rlchart"><canvas id="rlChart"></canvas></div><div id="rlV"></div><div id="rlK"></div><div id="rlD"></div>
    ${ON_ITCH?"":`<a class="rlsup" href="https://longlight.games/support.html" target="_blank" rel="noopener">Support Longlight</a>`}</div>`;
  app.insertBefore(el,$("tabs"));
  RL={open:false,raf:0,drag:null,dragRef:null,liveK:"",live:null,kKey:"",kHtml:""};
  $("rlRun").addEventListener("click",e=>{e.stopPropagation();railRun();});
  $("rlDyno").addEventListener("click",railDyno);
  /* the sheet: tap the peek line or its grip to open or close; a swipe up opens, down closes */
  let y0=null,moved=false;const head=$("rlHead");
  head.addEventListener("pointerdown",e=>{if(railCol()||e.target.closest("#rlRun"))return;y0=e.clientY;moved=false;});
  head.addEventListener("pointermove",e=>{if(y0==null)return;const dy=e.clientY-y0;if(Math.abs(dy)>24){moved=true;railOpen(dy<0);y0=null;}});
  head.addEventListener("pointerup",()=>{y0=null;});head.addEventListener("pointercancel",()=>{y0=null;});
  head.addEventListener("click",e=>{if(railCol()||e.target.closest("#rlRun")||moved){moved=false;return;}railOpen();});
  document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!RL.open||railCol()||e.defaultPrevented)return;   // a dialog over it (options sheet, Settings) closes first
    if(["sheet","setPane"].some(id=>$(id)&&$(id).classList.contains("on")))return;railOpen(false);});
  /* the team, cash and the week move on clicks all over the game: refresh after any of them (one frame, cached) */
  document.addEventListener("click",railSched);
  const re=()=>{railSched();};RAIL_MQ.addEventListener?RAIL_MQ.addEventListener("change",re):RAIL_MQ.addListener(re);window.addEventListener("resize",re);
  new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:["class","data-theme"]});
  railSched();})();
