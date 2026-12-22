/* ===================== DAILY BRIEF (1.76.173.0, Kelbo, 12 December 2026) =====================
   One drag-strip brief a day, the same for everyone. The day (the phone's own calendar day) picks:
     a stock engine to start from (DY_POOL), and the player keeps its layout;
     one rule, from the team rules that suit a drag car (PC_RULES in app/team.js), or none ("open");
     the car (body, tyres, weight), the strip and its air;
     a rival in the other lane who built the same engine: its stock pass, run by the auto driver on a seeded
     hand, made a few percent quicker (rk), with a fixed reaction time.
   Build it in Build, race on Events > Drag. The first pass of the day counts (its ET and a win or a loss);
   every pass after it is practice. Like First Fire it runs in the test cell on a borrowed engine: the player's
   own build, mode and tab go back on Leave, and save() and snapshot() write the player's own game while it
   runs (dySaveFix), so storage never holds the brief's engine.
   Brief #1 is 12 December 2026. The log is pew2-daily on this phone only: not a save key, never in a backup
   code, a slot or the cloud copy, read back through dyTidy. Nothing is sent anywhere, so it works on itch too. */
const DY_KEY="pew2-daily",DY_EPOCH=Date.UTC(2026,11,12),DY_KEEP=120;
/* the engines a brief can start from: road and race car engines with a starter's parts; no bikes, boats or big rigs */
const DY_POOL=["4ac","22re","ea82","l36","k20a","2jzgte","ls3","coyote","coyote_flex","ej257","f6_38","s54","i3_1000","ea888","hemi64","i5_25t","ea211","2zr","skyg25","kent","lima23","ford300","vortec43","1gr","godzilla73","sbc350","f20c","4age20v","4g63","b58","vr38","m156","voodoo","lt4","hellcat","12a_sa","13b_fc","13b_rew","renesis","20b_rew","lb7","psd67","c59_12v","alh"];
/* the day's rule: a PC_RULES key (its ok() is the check) or "open"; DY_RULE_T is how the brief says it */
const DY_RULES=["open","open","pump","carb","na","na","turbo","blower","v8","small","alky"];
const DY_RULE_T={open:()=>"Open rules: nothing past the layout",pump:()=>"Pump fuel only: 87 to 94, E85 or diesel",carb:()=>"Carburettor only: no fuel injection",na:()=>"No power adders: no boost, no nitrous",
  turbo:()=>"It runs a turbo",blower:()=>"A blower through the hood: Roots, screw or centrifugal",v8:()=>"V8 night: the fans come for the sound",small:n=>`${(+n).toFixed(1)} L or less`,alky:()=>"It burns E85 or methanol"};
const DY_TRACKS=[["Section Line Dragway",560],["Foothills Strip",1150],["Lakehead Raceway",190],["Big Sky Motorplex",880]];
const DY_RIVALS=["Northwind","Halcyon GT","Coulee Kings","Prairie Fire","Dustbowl Racing","Two Rivers","Jackrabbit","Red Barn Speed"];
/* the brief's car and air on S.env: put back before every pass, so the dyno's sliders can't move them */
const DY_LOCK=["testType","dragFmt","dragQuick","race","body","tyre","mass","rearBias","ambientC","altitudeM","humidity","coolantC","oilC"];
let dy=null;   // the brief in play: {B, to, back, rv}
const dyOn=()=>!!dy;
const dyPad=n=>String(n).padStart(2,"0");
function dyToday(d){d=d||new Date();return`${d.getFullYear()}-${dyPad(d.getMonth()+1)}-${dyPad(d.getDate())}`;}
function dyParts(k){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(k));return m?[+m[1],+m[2],+m[3]]:null;}
function dyNum(k){const p=dyParts(k);return p?Math.round((Date.UTC(p[0],p[1]-1,p[2])-DY_EPOCH)/864e5)+1:0;}
function dyShift(k,dd){const p=dyParts(k);if(!p)return k;const t=new Date(Date.UTC(p[0],p[1]-1,p[2])+dd*864e5);return`${t.getUTCFullYear()}-${dyPad(t.getUTCMonth()+1)}-${dyPad(t.getUTCDate())}`;}
function dyDate(k){const p=dyParts(k);return p?new Date(p[0],p[1]-1,p[2]).toLocaleDateString("en-CA",{weekday:"short",month:"short",day:"numeric"}):"";}
/* the day's brief: everything from one seeded stream, so every phone draws the same */
function dyBrief(key){
  const r=rnRng(rnHash("pew-daily:"+key)),pick=a=>a[Math.floor(r()*a.length)],env0=Object.assign({},SIM.DEFAULT_ENV,{testType:"pull"});
  /* the engine first, from the whole pool, so every engine comes round as often; then one of the rules its stock form
     already meets (a rule it can't meet out of the crate would make the day a rebuild, not a tune) */
  const pid=pick(DY_POOL),p=PRESETS.find(x=>x.id===pid)||PRESETS.find(x=>x.id===DY_POOL[0])||PRESETS[0],c0=Object.assign({},SIM.DEFAULT_CFG,p.cfg);
  let res0={};try{res0=SIM.simulate(c0,env0);}catch(e){}
  const can=[];for(const k of DY_RULES){if(k==="open"||!hasOwn(PC_RULES,k))continue;const A=PC_RULES[k];
    if(A.ns){const n=A.ns.find(x=>{try{return A.ok(c0,res0,x);}catch(e){return false;}});if(n!=null)can.push([k,n]);}
    else{let ok=false;try{ok=A.ok(c0,res0);}catch(e){}if(ok)can.push([k,undefined]);}}
  const rp=can.length&&r()>=1/(can.length+1)?pick(can):["open",undefined];const rule=rp[0],ruleN=rp[1];
  const c=c0,hp=res0.peakHp||0;
  const body=hp>=450?pick(["street","outlaw","gasser"]):hp>=300?pick(["street","street","gasser"]):"street";
  const tyre=body==="street"?pick(["street","radial"]):body==="gasser"?"slick":pick(["radial","slick"]);
  const mass=body==="street"?1250+50*Math.floor(r()*7):body==="gasser"?1150+50*Math.floor(r()*4):1300+50*Math.floor(r()*4);
  const tr=pick(DY_TRACKS),d=dyParts(key)||[2026,12,12],doy=(Date.UTC(d[0],d[1]-1,d[2])-Date.UTC(d[0],0,1))/864e5;
  const t=Math.round(Math.min(36,Math.max(4,18+12*Math.cos(2*Math.PI*(doy-196)/365)+(r()-0.5)*8))),h=Math.round(25+r()*50);
  return{key,n:dyNum(key),rule,ruleN,id:p.id,name:p.name,layout:c.layout,body,tyre,mass,track:tr[0],alt:tr[1],t,h,
    rival:pick(DY_RIVALS),rt:+(0.05+r()*0.07).toFixed(3),rk:+(0.93+r()*0.04).toFixed(3)};}
function dyEnv(B){return Object.assign({},SIM.DEFAULT_ENV,{testType:"drag",dragFmt:"test",dragQuick:false,race:"daily",body:B.body,tyre:B.tyre,mass:B.mass,rearBias:0.55,ambientC:B.t,altitudeM:B.alt,humidity:B.h,chute:"no",wbar:"no"});}
function dyLock(){if(!dy)return;const e=dyEnv(dy.B);for(const k of DY_LOCK)S.env[k]=e[k];delete S.env.swapV;}
const dyRuleTxt=B=>(DY_RULE_T[B.rule]||DY_RULE_T.open)(B.ruleN);
const dyLayout=B=>(LAYOUTS[B.layout]||{}).name||B.layout;
const dyKeep=B=>{const n=dyLayout(B);return`Keep it ${/^[AEIOU]/i.test(n)?"an":"a"} ${n}`;};   // "Keep it an Inline 4", "Keep it a V8"
/* the rival: the brief's engine out of the crate in the brief's car, on its own seeded hand (the pass has a little
   dice in it), so its time is the same on every phone. Needs the event physics (sim-late.js); null until it lands. */
function dyRival(){if(!dy)return null;if(dy.rv!==undefined)return dy.rv;if(!SIM.simLateOk)return null;const B=dy.B,p=PRESETS.find(x=>x.id===B.id);if(!p)return dy.rv=null;
  const c=Object.assign({},SIM.DEFAULT_CFG,p.cfg),env=dyEnv(B),m=Math.random;Math.random=rnRng(rnHash("pew-daily-rival:"+B.key));
  try{const res=SIM.dragPrep(c,env),lt=SIM.launchTech(c),kg=res.kg||0;
    const veh={mass:SIM.dragMass(B.mass,kg),engKg:Math.round(kg),wbar:false,rearBias:0.55,tyre:B.tyre,tyreDia:27,gears:4,first:2.9,top:1,final:3.7,rideH:0,shiftRpm:0,
      launchRpm:lt.launchCtl!=="none"?lt.twoStepRpm:Math.min(3500,c.redline),auto:true,redline:c.redline,body:B.body,chute:false,launchCtl:lt.launchCtl,twoStepRpm:lt.twoStepRpm,launchRetard:lt.launchRetard,transBrake:lt.transBrake,dtCap:0};
    const o=SIM.dragPass(res,Object.assign({},veh,{auto:true,holdTime:1.1,noFail:true,dtCap:0,soakC:0,tyreTemp:veh.transBrake==="line_lock"?0.85:0.36}));
    dy.rv=o.et!=null?{c,veh,trace:o.trace,stock:o.et,ro:o.ro,et:+(o.et*B.rk).toFixed(3),mph:o.mph}:null;}
  catch(e){dy.rv=null;}finally{Math.random=m;}
  return dy.rv;}
/* what the brief asks of the engine on the stand, for the Build and Test lines and the gate */
function dyCheck(){if(!dy)return[];const B=dy.B,A=B.rule!=="open"&&hasOwn(PC_RULES,B.rule)?PC_RULES[B.rule]:null,out=[{ok:S.cfg.layout===B.layout,t:dyKeep(B)}];
  if(A)out.push({ok:!!(quick&&A.ok(S.cfg,quick,B.ruleN)),t:dyRuleTxt(B)});return out;}
function dyCls(){if(!dy)return;const L=dyCheck(),bad=L.some(x=>!x.ok),html=`<b>Daily brief #${dy.B.n}</b> · `+L.map(x=>`${x.ok?"✓":"✗"} ${esc(x.t)}`).join(" · ");
  for(const id of ["clsBuild","clsTest"]){const el=$(id);if(!el)continue;el.hidden=id==="clsTest"&&!bad;el.classList.toggle("bad",bad);if(el._h!==html){el._h=html;el.innerHTML=html;}}}
/* results.js runTest, before the money and the strip: the brief's car and air go back on, and an engine that breaks the brief can't run */
function dyGate(){if(!dy||S.env.testType!=="drag")return true;if(typeof rnCur==="function"&&rnCur()){toast("Leave the race night first: the brief is a test & tune pass");return false;}
  dyLock();const bad=dyCheck().find(x=>!x.ok);if(bad){toast("Not legal for today's brief: "+bad.t);return false;}
  if(dy.B.key!==dyToday()&&!dy.stale){dy.stale=true;toast("A new brief is up. Leave this one to open it: this pass is practice");}
  return true;}
/* the log on this phone */
function dyTidy(o){const out={v:1,days:{}};if(!o||typeof o!=="object"||!o.days||typeof o.days!=="object")return out;
  const num=(v,lo,hi)=>typeof v==="number"&&isFinite(v)&&v>=lo&&v<=hi?v:null;
  for(const k of Object.keys(o.days).sort().slice(-DY_KEEP)){if(!dyParts(k))continue;const d=o.days[k];if(!d||typeof d!=="object")continue;
    out.days[k]={n:num(d.n,1,1e6),et:num(d.et,1,200),mph:num(d.mph,0,700),won:d.won===true,m:num(d.m,-200,200),f:d.f===true,b:d.b===true,pb:num(d.pb,1,200)};}
  return out;}
function dyLog(){let o=null;try{o=JSON.parse(localStorage.getItem(DY_KEY)||"null");}catch(e){}return dyTidy(o);}
function dyWrite(L){try{localStorage.setItem(DY_KEY,JSON.stringify(dyTidy(L)));}catch(e){}}
function dyStreak(L,today){today=today||dyToday();let k=L.days[today]?today:dyShift(today,-1),n=0;while(L.days[k]&&n<10000){n++;k=dyShift(k,-1);}return n;}
function dyWeek(L,today){const out=[];for(let i=6;i>=0;i--){const d=L.days[dyShift(today,-i)];out.push(d?(d.won?"w":"l"):"");}return out;}
/* drag-run.js dragFinish: the first finished pass of the day goes in the log; later ones keep the day's best practice ET */
function dyAfterPass(r,failed){if(!dy||!r)return;const B=dy.B;dy.just=false;if(B.key!==dyToday())return;const L=dyLog(),was=L.days[B.key],R=r.race||{};
  const et=!failed&&r.et!=null&&!R.foul?+r.et.toFixed(3):null;
  if(!was){L.days[B.key]={n:B.n,et,mph:et!=null&&r.mph!=null?Math.round(r.mph):null,won:!!R.won,m:R.margin!=null?+(+R.margin).toFixed(3):null,f:!!R.foul,b:!!failed,pb:et};dyWrite(L);dy.just=true;
    const s=dyStreak(dyLog());toastAfter(`Brief #${B.n} counted: ${R.won?"you beat "+B.rival:failed?"broke on the pass":R.foul?"red light":"lost to "+B.rival} · streak ${s}`);buzz(R.won?[20,40,20]:[30]);}
  else if(et!=null&&(was.pb==null||et<was.pb)){was.pb=et;dyWrite(L);}
  hud();}
const dyRes=d=>d.b?"broke on the pass":d.f?"red light":d.et!=null?`${d.et.toFixed(3)} s${d.mph?" @ "+d.mph+" mph":""}`:"no time";
function dyVs(d,B){const m=d.m!=null&&!d.b&&!d.f?` by ${Math.abs(d.m).toFixed(3)} s`:"";return d.won?`beat ${B.rival}${m}`:`lost to ${B.rival}${m}`;}
/* the share text: the day, the engine and rule, the result, the week as squares and the streak; nothing about the player */
function dyShareTxt(B,L){const d=L.days[B.key];if(!d)return"";const sq=dyWeek(L,B.key).map(x=>x==="w"?"🟩":x==="l"?"🟥":"⬜").join("");
  return`Prairie Engine Works · Daily brief #${B.n}\n${B.name} · ${dyRuleTxt(B)}\n${dyRes(d)} · ${dyVs(d,B)}\n${sq} streak ${dyStreak(L,B.key)}\npew.longlight.games`;}
function dyShare(){if(!dy)return;const t=dyShareTxt(dy.B,dyLog());if(!t)return;
  const copy=()=>{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast("Copied: paste it anywhere"),()=>toast("Couldn't copy it"));else toast("Couldn't copy it");};
  if(navigator.share)navigator.share({text:t}).catch(e=>{if(!e||e.name!=="AbortError")copy();});else copy();}
/* the card on top of Events > Drag while the brief is in play */
function dyCard(){if(!dy)return"";const B=dy.B,L=dyLog(),d=L.days[B.key],rv=dyRival(),stale=B.key!==dyToday();
  const row=(k,v)=>`<p><b>${k}</b>${v}</p>`;
  let h=`<div class="rn dy"><div class="rnhd"><div><b>DAILY BRIEF #${B.n}</b><span>${esc(dyDate(B.key))} · the same brief for everyone today</span></div><button class="btn sm ghost" data-dy="leave">Leave</button></div><div class="dyl">`
    +row("Engine",`${esc(B.name)}, out of the crate. ${esc(dyKeep(B))}; change anything else in Build.`)
    +row("Rule",esc(dyRuleTxt(B)))
    +row("Car",`${esc((SIM.AERO[B.body]||{}).n||B.body)} on ${esc(((SIM.TYRES[B.tyre]||{}).n||B.tyre).toLowerCase())} tyres, ${B.mass.toLocaleString("en-CA")} kg`)
    +row("Strip",`${esc(B.track)}, ${B.alt.toLocaleString("en-CA")} m · ${B.t} °C, ${B.h}% humidity`)
    +row("Other lane",rv?`${esc(B.rival)} built the same engine: ${rv.et.toFixed(3)} s, reaction ${B.rt.toFixed(3)}`:`${esc(B.rival)} built the same engine`)+`</div>`;
  const wk=dyWeek(L,B.key).map((x,i)=>`<i class="${x}" title="${esc(dyDate(dyShift(B.key,i-6)))}: ${x==="w"?"won":x==="l"?"lost":"not run"}"></i>`).join("");
  if(stale)h+=`<p class="dyst">This was ${esc(dyDate(B.key))}'s brief. Leave and open today's from the start screen.</p>`;
  else if(d)h+=`<p class="dyst done"><b>Counted:</b> ${esc(dyRes(d))} · ${esc(dyVs(d,B))}. Passes now are practice${d.pb!=null?` (best ${d.pb.toFixed(3)} s)`:""}.</p>`;
  else h+=`<p class="dyst"><b>Your first pass today counts.</b> Build it, then make the pass a good one.</p>`;
  h+=`<div class="dyft"><span class="dywk" aria-label="The last seven days">${wk}</span><span>Streak ${dyStreak(L,B.key)}</span>${d&&!stale?`<button class="btn sm" data-dy="share">Share</button>`:""}</div></div>`;
  return h;}
/* a line on the results card after a pass in the brief: what counted, or that this one was practice */
function dyRcLine(){if(!dy||dy.B.key!==dyToday())return"";const L=dyLog(),d=L.days[dy.B.key];if(!d)return"";
  const first=!!dy.just;   // dyAfterPass marks the pass that counted
  return`<p class="clsline dyrc"><b>${first?`Brief #${dy.B.n} counted`:"Practice pass"}</b> · ${esc(first?`${dyVs(d,dy.B)} · streak ${dyStreak(L,dy.B.key)}`:`counted pass ${dyRes(d)}`)}</p>`;}
function dyHud(){if(!dy)return"";const d=dyLog().days[dy.B.key];return d?`brief #${dy.B.n} · counted`:`brief #${dy.B.n} · first pass counts`;}
/* the start screen's extra (boot.js introPaint) */
function dyIntroBtn(){const key=dyToday(),n=dyNum(key);if(n<1)return"";const L=dyLog(),d=L.days[key],s=dyStreak(L,key);let sub;
  if(dy&&dy.B.key===key)sub="Back to today's brief";
  else if(d)sub=`Done today: ${dyRes(d)}, ${d.won?"won":"lost"}${s>1?" · streak "+s:""}`;
  else{let B=null;try{B=dyBrief(key);}catch(e){}sub=B?`${B.name} · ${dyRuleTxt(B)}`:"One drag pass, the same for everyone";}
  return`<button type="button" data-go="daily"><b>Daily brief #${n}</b><small>${esc(sub)}</small></button>`;}
function dyStart(){if(dy){if(dy.B.key===dyToday()){showTab("events");return;}dyLeave(true);}
  if(testing){toast("Let the run finish first");return;}if((typeof ff!=="undefined"&&ff)||(typeof LS!=="undefined"&&LS)){toast("Finish the lesson first");return;}
  const key=dyToday();if(dyNum(key)<1){toast("Check your phone's date: the first brief is 12 December 2026");return;}
  const B=dyBrief(key),p=PRESETS.find(x=>x.id===B.id);if(!p)return;closeSheet();if(tourStep>=0){tourStep=-1;$("tour").hidden=true;}
  dy={B,to:S.mode||"sandbox",back:{picks:[S.evPick,S.testPick],cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name,last:S.last,tab:curTab,tabs:Object.assign({},tabScroll,{[curTab]:$("panel").scrollTop})}};
  S.cfg=Object.assign({},SIM.DEFAULT_CFG,p.cfg);S.env=dyEnv(B);S.profileId=p.soundProfile;S.name=p.name;S.last=null;resetBase();
  if(S.mode!=="sandbox")S.mode="sandbox";boot();evGo("drag");}
function dyLeave(quiet){if(!dy)return true;if(testing){toast("Let the run finish first");return false;}const f=dy,b=f.back;dy=null;
  if(b.picks){S.evPick=b.picks[0];S.testPick=b.picks[1];}
  Object.assign(S,{cfg:b.cfg,env:b.env,profileId:b.profileId,name:b.name,last:b.last,mode:f.to});curTab=b.tab;rcDrop();
  resetBase();save();boot();Object.assign(tabScroll,b.tabs);$("panel").scrollTop=b.tabs[curTab]||0;if(!quiet)toast("Your own engine is back");return true;}
/* state.js save() and snapshot(): while a brief is in play, what is written is the player's own game */
function dySaveFix(o){if(!dy)return o;const b=dy.back;return Object.assign(o,{mode:dy.to,cfg:b.cfg,env:b.env,profileId:b.profileId,name:b.name,last:b.last?slimRes(b.last):null,base:null,evPick:b.picks[0],testPick:b.picks[1]});}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-dy]");if(!b||!dy)return;const a=b.dataset.dy;
  if(a==="leave")dyLeave();else if(a==="share")dyShare();});
/* switching mode, a slot, a restore or a reset while the brief is in play: the player's own game goes back first */
const DY_WALK=["#modeBox button","#replayTour","#resetGame","#foreclose [data-restart]","#slots button","#importSave","#bkFileLoad","#clRestore"].join(",");
[$("panel"),$("setPane")].forEach(el=>el&&el.addEventListener("click",e=>{if(!dy)return;const b=e.target.closest(DY_WALK);if(!b)return;if(testing){e.stopPropagation();toast("Let the run finish first");return;}dyLeave(true);},true));
