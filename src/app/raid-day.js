/* ---- Jackpine 500: the raids (app-late.js). Raid plan step 6b, translated from Bump Stop's raid screens (Jxstrr0/BumpStop
   src/ui/raid.ts, 2 December 2026) and made PEW's own. A raid is a few days of long stages; the sim is sim/raid-day.js and
   sim/raid-stage.js (in sim-late.js). The screens sit in the event's setup pane (raidEnvHtml in app/raid.js switches to
   raidDayHtml once "Raids" is picked), the stage runs in the live card over the 3D view like the washboard ladder:
     1. Entry: the raid, the hired driver, and what the raid will ask of this truck (rocks, getting stuck).
     2. Morning: the roadbook (the ground, the checkpoints, the weather, nightfall), the truck's condition, today's tune and
        the pace call for the first leg.
     3. The stage: each leg is driven by the sim, then its highlights play in 3D (the clips the sim kept, vis/raid.js with
        `stage` on); a checkpoint card between legs calls the pace for the next. Skip jumps to the checkpoint.
     4. Results: the stage time and place, every stop in words and why it happened, the day's and the overall standings.
     5. The bivouac: the night's jobs against the crew's hours, the spares and the money for parts (a marathon night: the
        driver alone), then the next morning. 6. The final standings.
   In a career (raid plan step 7) a raid is one week (Kelbo, 2 December 2026): it opens by rep (the raid's size, the class and
   the driver: RAID_TIERS and friends in app/raid.js), costs an entry fee and the driver's fee, pays the bivouac's parts from the
   shop's cash, adds engine wear each day, and pays prizes and rep at the end; Close week waits until it is over, and the same
   raid runs again RAID_GAP weeks later. Records (best place, runs, wins) are kept per raid and class in both modes.
   What is saved: the raid's state (plain numbers and strings, as the sim keeps it): S.raid in free play, C().raid in a career
   (rdHeld / rdKeep), plus S.env.raidRaid / S.env.raidDrv (the picks on the entry screen) and, in a career, C().raidWk (the
   week each raid was last entered) and C().raidHk (the engine the raid's wear goes to). A save
   can come from anyone, so raidDayFix runs the raid through raidSafeDay before anything reads it: the raid and its truck are
   entered again from the saved ids, every saved number is checked and copied over, and every stage's rivals and weather are
   worked out again from the raid's own seed. A stage being driven is not saved: a reload starts it again.
   The names (raids, teams, drivers) are PEW's own; Kelbo said yes on 2 December 2026. ---- */
const RAID_FREE=["summerSprint","summerRaid","midsummerSprint","nationalRaid","autumnRaid","longOne","winterSprint","winterRaid"];   // the raids on offer (the two winter ones since 1.76.152.0)
/* the hired drivers: name, trade, what they're like (Bump Stop's driver pool, a name each) */
const RAID_DRV={veteran:["Lorne Brightwater","the veteran","Smooth and steady, kind to the truck. Reads rock gardens like a book."],
  charger:["Jody Fairbanks","the charger","Quick, and hard on the kit. Flies the whoops and jumps."],
  gravelAce:["Tessa Rainville","the gravel ace","A touch quick, neither smooth nor rough. Finds time on fast gravel."],
  mechanic:["Walt Kuzyk","the mechanic","Steady and fairly smooth. Fixes things at the roadside in two-thirds the time."]};
const RAID_GROUND_W={graded:"Graded road",washboard:"Washboard",rough:"Rough gravel",whoops:"Whoops",rocks:"Rock garden",jumps:"Jumps",iceHeaves:"Frost heaves",ice:"Ice road",snow:"Packed snow"};
const RAID_PACE_W={conserve:["Conserve","Slower, cooler, kinder to the truck."],steady:["Steady","The speed the truck can hold all day."],push:["Push","Faster, and everything runs hotter."]};
const RAID_STOP_FIX={spare:"Fitted a spare.",bodge:"No spare, so the crew bodged it.",cool:"Stopped to let the dampers cool.",patch:"Patched it."};
const RAID_TROUBLE={fade:"damper fade",bottoming:"broken shock",mount:"cracked mount",axle:"snapped axle",tire:"cut tyre",stuck:"stuck",lost:"took a wrong turn"};
const RAID_UNDER_W={sump:"oil pan",diff:"diff",tank:"fuel tank"};
const RAID_STUCK_W={bogged:"bogged down",hungUp:"hung up on a rock, wheels in the air"};
const RAID_OUT_W={shovel:"Dug out with the shovel.",boards:"Out on the traction boards.",jack:"Jacked up, with rocks stacked under the wheels.",winch:"Winched out."};
const RAID_GUARD_W={skidPlates:"the skid plates",fullArmour:"the full armour"};
const RAID_SPARE_W={tire:["tyre","tyres"],shock:["shock","shocks"],cv:["CV joint","CV joints"]};
const RAID_JOB_W={newTire:"Fit a new tyre",patchTire:"Patch the tyre",newShock:"Fit a new shock",rebuildShock:"Rebuild the shock",newCv:"Fit a new CV joint",weldMount:"Weld and plate the mount",
  weldFrame:"Weld and gusset the frame",freshOil:"Fresh oil and seals",newBushings:"Press in new bushings",resetSprings:"Reset the spring preload",newSprings:"Fit new springs",weldSump:"Weld up the oil pan",
  sealDiff:"Straighten and reseal the diff cover",patchTank:"Patch the fuel tank",plateMount:"Bolt a plate over the cracked mount",plateFrame:"Clamp a plate along the frame"};
/* weather: its name, what it does, and the log's line when it turns */
const RAID_WX_W={thaw:["Thaw","The gravel goes soft: long, soft ruts, less grip, and the driver slows down, the heavy truck most. The ruts work the springs more than the dampers, so the oil runs cool: it costs time more than parts.","The gravel goes soft and the driver eases off."],
  dust:["Dust storm","The driver can't see the road ahead, so most ruts and holes come up unseen and are hit at speed, like at night outside the lamps, and the wind is hot. Slower, but harder on the truck: think about Conserve.","Dust everywhere: the driver can't see the ruts."],
  whiteout:["Whiteout","Blowing snow and hardly any view: the driver slows down, drifts and heaves hit harder, the wind is colder, and the tightest corner comes up unseen.","Blowing snow: the driver can hardly see."]};
const RAID_FUEL_W={1:"a full tank",0.75:"three-quarters of a tank",0.5:"half a tank",0.25:"a quarter of a tank"};
const RAID_WEAR_DAY=0.2;   // career: engine wear for a day's stage at Steady (a drag pass is 1; Conserve 0.8x, Push 1.4x)
/* the engine and the underside (raid plan step 10, since 1.76.153.0; career only, where the engine wears): a dented oil pan
   leaks, so the engine runs low on oil between top-ups and the day's wear grows with the dent (RAID_SUMP_OIL); one holed on a
   rock adds RAID_SUMP_HOLE passes at once. The bivouac crew can service the engine (RAID_ENG_JOB: hours out of the night's,
   the shop's cash; it takes off `cut` of the wear this raid has added so far, C().raidEw, once that is `from` passes or more). An engine past its wear budget may let go on a stage: RAID_ENG_RISK is the
   day's chance, a + b × (wear − 1), at most c, drawn from the raid's seed so the same day always ends the same way; it ends the
   raid there. A worn engine also makes less power, as in every event (rdEnter). */
const RAID_SUMP_OIL=1.5,RAID_SUMP_HOLE=0.5,RAID_ENG_JOB={hours:2,cost:250,cut:0.5,from:0.3},RAID_ENG_RISK=[0.12,0.9,0.6];
const rdHk=()=>career()&&typeof C().raidHk==="string"&&/^[0-9a-z]{1,12}$/.test(C().raidHk)?C().raidHk:null;
/* the raid engine's wear: {passes, budget, w (share of the budget, up to 1.5)}, or null outside the career */
function rdEngW(){const hk=rdHk();if(!hk)return null;const b=Number.isFinite(C().raidBud)&&C().raidBud>=1&&C().raidBud<=1e4?C().raidBud:10,W=C().wear&&typeof C().wear==="object"?C().wear:{};
  const p=Number.isFinite(+W[hk])&&+W[hk]>=0?+W[hk]:0;return{passes:+p.toFixed(2),budget:b,w:Math.min(1.5,p/b)};}
/* the wear this raid has added to the engine so far (C().raidEw, checked as it is read) */
const rdEw=()=>career()&&Number.isFinite(C().raidEw)&&C().raidEw>=0&&C().raidEw<1e4?C().raidEw:0;
function rdEwAdd(n){if(career())C().raidEw=+(rdEw()+n).toFixed(2);}
/* the chance today's stage ends with the engine letting go */
function rdEngRisk(e){return e&&e.w>=1?Math.min(RAID_ENG_RISK[2],RAID_ENG_RISK[0]+RAID_ENG_RISK[1]*(e.w-1)):0;}
/* where on today's stage it lets go (m), or null: the same answer every time for this raid, day and wear */
function rdEngGone(s,len){const e=rdEngW(),p=rdEngRisk(e);if(!p)return null;
  const r=rnRng((Math.imul(SIM.raidSeedOf(s)>>>0,2654435761)^Math.imul(s.stage+1,40503)^Math.round(e.passes*100))>>>0);return r()<p?len*(0.1+0.85*r()):null;}
/* the bivouac's engine service, as a job the night's hours and money checks count (raidDoJobs never sees it) */
function rdEngJobOk(s){return !!rdEngW()&&rdEw()>=RAID_ENG_JOB.from&&!SIM.raidIsMarathonNight(s);}
const rdEngCut=()=>Math.min(rdEngW().passes,rdEw()*RAID_ENG_JOB.cut);
const rdEngJob=()=>({kind:"engine",part:"engine",index:0,hours:RAID_ENG_JOB.hours,cost:RAID_ENG_JOB.cost,spare:null});
function rdEngHtml(s){const e=rdEngW();if(!e)return "";const p=rdEngRisk(e),c=e.w>=1?"rd-hot":e.w>0.6?"rd-warm":"rd-cool",sump=+s.under.sump||0;
  let h=`<p class="hint ${c}">Engine: ${raidN(e.passes,1)} of ${e.budget} passes of wear (${Math.round(e.w*100)}%).${p?` Past its budget: about a ${Math.round(p*100)}% chance it lets go today, and that ends the raid.`:""}</p>`;
  if(sump>=0.05)h+=`<p class="hint rd-warm">The dented oil pan leaks: between top-ups the engine runs low on oil, so today wears it about ${Math.round(RAID_SUMP_OIL*sump*100)}% more.</p>`;
  return h;}
const RAID_CLIPS_PER_LEG=7,RAID_BREAK_HOLD=1800;   // highlights shown per leg (about half a minute); how long a break holds after its replay (ms)
const RDY={pace:"steady",cpPace:"steady",picked:new Set(),view:null,late:false,retire:0,ok:null,engJob:false,eng:null,dead:null};   // the screens' own state, not saved
let RS=null;   // the stage being driven

/* ---------- words for numbers ---------- */
const rdClock=x=>{const s=Math.max(0,Math.round(+x||0)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=s%60;return `${h}:${String(m).padStart(2,"0")}:${String(z).padStart(2,"0")}`;};
const rdGap=x=>{const s=Math.max(0,Math.round(+x||0));return s<3600?`+${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"+"+rdClock(s);};
const rdLost=x=>rdGap(x).slice(1);
const rdOrd=n=>{const t=n%100,o=n%10;return n+(t>=11&&t<=13?"th":o===1?"st":o===2?"nd":o===3?"rd":"th");};
const rdKm=(m,d)=>raidN((+m||0)/1000,d||0);
const rdUp=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* the trace rule's three bands: normal below warm, warm below the limit, over it */
const rdBand=(v,warm,hot)=>v>=hot?"rd-hot":v>=warm?"rd-warm":"rd-cool";
const rdBandW=c=>c==="rd-hot"?"Over the limit":c==="rd-warm"?"Warm":"Normal";
/* an expected count as the chance it happens at least once, whole per cent (a real chance never reads 0%) */
const rdChance=n=>{const p=Math.min(99,Math.round((1-Math.exp(-n))*100));return n>0.001?Math.max(1,p):p;};
const rdT=()=>SIM.raidDayTables();
function rdRaidPick(){return RAID_FREE.includes(S.env.raidRaid)?S.env.raidRaid:RAID_FREE[0];}
function rdDrvPick(){return hasOwn(RAID_DRV,S.env.raidDrv)?S.env.raidDrv:"veteran";}
function rdEntrant(id,s){if(id==="you")return "Your truck";const r=SIM.raidField(s).find(x=>x.id===id);return r?`${RAID_TEAM[r.team]||"Privateer"} #${r.number}`:"Another truck";}
function rdSpares(sp){return rdT().spareIds.map(k=>`${sp[k]} ${RAID_SPARE_W[k][sp[k]===1?0:1]}`).join(", ");}
function rdCorner(i){const c=RAID_CORNER[i];return c?rdUp(c):"One corner";}
function rdPartName(part,i){if(hasOwn(RAID_UNDER_W,part))return rdUp(RAID_UNDER_W[part]);
  if(part==="oil"||part==="bushing"||part==="spring")return `${i===0?"Front":"Rear"} ${part==="oil"?"shock oil":part==="bushing"?"bushings":"springs"}`;
  if(part==="frame")return `Frame, ${["front","centre","rear"][i]||"centre"}`;
  return `${rdCorner(i)} ${{tire:"tyre",bottoming:"shock",axle:"axle",mount:"mount"}[part]||part}`;}
function rdGuards(truck){const id=SIM.raidPartIn(truck.build,"protection").id;return SIM.raidGuardShare(truck)>0&&hasOwn(RAID_GUARD_W,id)?RAID_GUARD_W[id]:null;}
function rdDepth(d){const R=rdT().recovery.reach;return d<=R.shovel.bogged?"only just":d<=R.boards.bogged?"properly stuck":"badly stuck";}

/* ---------- the save guard ---------- */
/* a raid from a save, made safe: entered again from its ids (a raid free play offers, a class, a driver, the engine's four
   numbers), then each number the fresh state keeps is copied from the save where it is a real number in its range; each
   finished stage's rivals and weather are worked out again from the seed. Anything that doesn't add up: null (no raid). */
function raidSafeDay(raw){
  const T=SIM.raidDayTables(),ok=o=>!!o&&typeof o==="object"&&!Array.isArray(o),num=(v,lo,hi)=>typeof v==="number"&&isFinite(v)&&v>=lo&&v<=hi,int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  if(!ok(raw)||!ok(raw.entry))return null;const E=raw.entry,B=ok(E.build)?E.build:null,G=ok(E.engine)?E.engine:{};
  if(typeof E.raid!=="string"||!RAID_FREE.includes(E.raid))return null;
  const cls=B&&typeof B.cls==="string"&&SIM.RAID_CLASSES.some(c=>c.id===B.cls)?B.cls:null;if(!cls)return null;
  if(typeof E.driver!=="string"||!T.driverIds.includes(E.driver))return null;
  if(!num(G.mass,1,5000)||!num(G.power,1,2e7)||!num(G.torque,0.01,100)||!num(G.cost,0,1e9))return null;
  const s=SIM.raidEnterRaid(E.raid,raidSafeBuild(B,cls),E.driver,{mass:G.mass,cost:G.cost,power:G.power,torque:G.torque},num(E.budget,0,1e9)?{budget:E.budget}:undefined),raid=T.raids[E.raid],n=raid.stages.length;
  if(!int(raw.stage,0,n))return null;const ph=raw.phase;
  if(raw.stage===n?ph!=="done":!(ph==="morning"||(ph==="bivouac"&&raw.stage>0)))return null;
  if(!Array.isArray(raw.results)||raw.results.length!==raw.stage)return null;
  const W=ok(raw.wear)?raw.wear:{};   // the fatigue counts, corner by corner and the frame's zones
  for(const k of Object.keys(s.wear)){const a=s.wear[k],b=W[k];
    if(Array.isArray(a)){if(!Array.isArray(b)||b.length!==a.length)continue;
      a.forEach((f,i)=>{const g=b[i];if(typeof f==="number"){if(num(g,-1e9,1e9))a[i]=g;return;}if(!ok(g))return;
        if(num(g.damage,0,1))f.damage=g.damage;if(num(g.lastTurn,-1e9,1e9))f.lastTurn=g.lastTurn;if(num(g.extreme,-1e9,1e9))f.extreme=g.extreme;
        if(g.dir===-1||g.dir===0||g.dir===1)f.dir=g.dir;if(typeof g.fresh==="boolean")f.fresh=g.fresh;});}
    else if(typeof a==="number"&&num(b,0,1e9))s.wear[k]=b;}
  s.wear.broken=null;
  const SP=ok(raw.spares)?raw.spares:{};for(const k of T.spareIds)if(int(SP[k],0,s.spares[k]))s.spares[k]=SP[k];
  const CD=ok(raw.cond)?raw.cond:{};for(const k of T.condParts){const v=CD[k];if(Array.isArray(v)&&v.length===2&&v.every(x=>num(x,0,1)))s.cond[k]=v.slice();}
  const U=ok(raw.under)?raw.under:{};for(const k of T.underParts)if(num(U[k],0,1))s.under[k]=U[k];
  if(num(raw.spent,0,SIM.raidPartsBudget(s)))s.spent=raw.spent;
  const KINDS=["fade","tire","bottoming","axle","mount","frame","ice","slide","sump","diff","tank","bogged","hungUp"],FIXES=["spare","bodge","cool","shore","dig","patch","shovel","boards","jack","winch","sweep"];
  const results=[];
  for(let i=0;i<raw.stage;i++){const r=raw.results[i];if(!ok(r))return null;
    const tmp=Object.assign({},s,{stage:i,phase:"morning",results:[]}),run=SIM.raidStartStage(tmp,SIM.raidMorningTruck(tmp),"steady"),close=SIM.raidClosingTime(run),km=SIM.raidStageKm(run.spec)*1000;
    const late=r.late===true;if(!late&&!num(r.time,1,close))return null;
    const paces=Array.isArray(r.paces)&&r.paces.length>=1&&r.paces.length<=3&&r.paces.every(p=>typeof p==="string"&&T.paces.includes(p))?r.paces.slice():["steady"];
    const stops=(Array.isArray(r.stops)?r.stops:[]).filter(st=>ok(st)&&typeof st.kind==="string"&&KINDS.includes(st.kind)&&typeof st.fix==="string"&&FIXES.includes(st.fix)&&int(st.leg,0,2)&&num(st.at,0,km+1)&&num(st.lost,0,1e6)&&int(st.corner,-1,3)).slice(0,60)
      .map(st=>{const o={leg:st.leg,at:st.at,kind:st.kind,corner:st.corner,zone:["front","centre","rear"].includes(st.zone)?st.zone:null,lost:st.lost,fix:st.fix,estimated:st.estimated===true};if(num(st.depth,0,1))o.depth=st.depth;return o;});
    const rec={time:late?close+T.day.latePenalty:r.time,paces,stops,late,limped:r.limped===true,rivals:run.rivals,iceNotes:(Array.isArray(r.iceNotes)?r.iceNotes:[]).filter(n=>ok(n)&&int(n.leg,0,2)&&int(n.seg,0,999)&&num(n.at,0,km+1)&&num(n.use,0,5)).slice(0,30).map(n=>({leg:n.leg,seg:n.seg,at:n.at,use:n.use})),weather:run.weather?Object.assign({},run.weather):null,
      guardHits:int(r.guardHits,0,9999)?r.guardHits:0,leak:num(r.leak,0,1e6)?r.leak:0,fuelStops:int(r.fuelStops,0,99)?r.fuelStops:0,fuel:num(r.fuel,0,1e6)?r.fuel:0};
    if(run.dark!==null){const nt=ok(r.night)?r.night:{};rec.night={dark:run.dark,seen:num(nt.seen,0,1e5)?nt.seen:0,unseen:num(nt.unseen,0,1e5)?nt.unseen:0};}
    results.push(rec);}
  s.results=results;s.stage=raw.stage;s.phase=ph;
  const P=raw.pay;   // what the end of the raid paid (rdSettle), kept for the final screen
  if(ph==="done"&&ok(P)&&int(P.place,1,99)&&int(P.of,1,99)&&P.place<=P.of&&num(P.time,0,1e8)&&num(P.purse,0,1e8)&&num(P.rep,0,1e4)&&num(P.restock,0,1e8))s.pay={place:P.place,of:P.of,time:P.time,purse:P.purse,rep:P.rep,restock:P.restock};
  return s;}
/* the raid in progress, checked once per save read (a raid the game can't run is dropped). Waits for sim-late.js. */
function rdHeld(){return career()?C().raid:S.raid;}
function rdKeep(v){if(career())C().raid=v;else S.raid=v;RDY.ok=v||null;}
function raidDayFix(){const raw=rdHeld();if(raw==null)return null;if(!SIM.simLateOk)return null;if(RDY.ok&&RDY.ok===raw)return raw;
  let s=null;try{s=raidSafeDay(raw);}catch(e){s=null;}
  rdKeep(s);return s;}
/* for app/raid.js: the class and parts a raid underway has locked, or null */
function raidDayLock(){const s=raidDayFix();if(!s||s.phase==="done")return null;return{cls:s.entry.build.cls,parts:s.entry.build.parts,name:RAID_NAME[s.entry.raid][0]};}

/* ---------- the career (raid plan step 7): fees, gates, the end-of-raid money and the records ---------- */
function rdTierOf(id){return RAID_TIERS[RAID_TIER_OF[id]]||RAID_TIERS.regional;}
function rdFees(id,k,dv){const T=rdTierOf(id),d=RAID_DRV_TERMS[dv]||[0,0];return dev()?{fee:0,driver:0}:{fee:raidCash(T.fee,k),driver:raidCash(d[0]*T.driverFee,k)};}
function rdLastWk(id){const W=C().raidWk,w=W&&typeof W==="object"&&hasOwn(W,id)?W[id]:null;return typeof w==="number"&&isFinite(w)?w:null;}
function rdNextRun(id){const w=rdLastWk(id);return w===null?0:w+RAID_GAP;}
/* why this raid, class or driver can't be entered in the career (each a short line), or "" */
function rdRaidLock(id){if(!career()||dev())return "";const T=rdTierOf(id),nx=rdNextRun(id);return C().rep<T.rep?`opens at ${T.rep} rep`:C().week<nx?`again in week ${nx}`:"";}
function rdDrvLock(dv){if(!career()||dev())return "";const d=RAID_DRV_TERMS[dv];return d&&C().rep<d[1]?`wants ${d[1]} rep`:"";}
function rdEntryBlock(id,k,dv){if(!career())return "";if(!evCert())return "Certify this engine on the dyno first";if(dev())return "";
  const T=rdTierOf(id),f=rdFees(id,k,dv),r=rdRaidLock(id),d=rdDrvLock(dv),rep=Math.floor(C().rep);
  if(C().rep<T.rep)return `${RAID_NAME[id][0]} opens at ${T.rep} rep (you have ${rep})`;
  if(r)return `${RAID_NAME[id][0]} runs ${r}`;
  if(C().rep<(RAID_CLS_REP[k]||0))return `Raids in the ${raidClsOf(k).name.toLowerCase()} class open at ${RAID_CLS_REP[k]} rep (you have ${rep}): pick another class on the Test track page`;
  if(d)return `${RAID_DRV[dv][0]} ${d} before driving for you`;
  if(C().cash<f.fee+f.driver)return `The entry and the driver come to ${fmt$(f.fee+f.driver)}: not enough cash`;
  return "";}
/* the career's money and record lines for the entry screen */
function rdMoneyHtml(id,k,dv){const T=rdTierOf(id),f=rdFees(id,k,dv),rk=T.repFor;
  return `<p class="hint">${T.n} raid · entry ${fmt$(f.fee)}, ${RAID_DRV[dv][0]} ${fmt$(f.driver)}${dev()?" (free in dev mode)":""}. Prizes: ${T.prizes.map((p,i)=>`${rdOrd(i+1)} ${fmt$(raidCash(p,k))}`).join(", ")}. Rep: +${rk[0]} to finish, +${rk[1]} on the podium, +${rk[2]} for a win. The bivouac's parts come out of the shop's cash, the spares used are bought again at the end, and each day wears the engine.</p>`;}
function rdRecLine(id,k){const o=recBucket("raids")[id+":"+k];if(!o||typeof o!=="object"||!(+o.runs>0))return "";const b=Math.round(+o.best)||0,w=Math.round(+o.wins)||0,n=Math.round(+o.runs);
  return `<p class="hint">Your best here in this class: ${b?rdOrd(b):"—"}${+o.time>0?` in ${rdClock(+o.time)}`:""} · ${n} ${n===1?"finish":"finishes"}${w?`, ${w} ${w===1?"win":"wins"}`:""}.</p>`;}
/* the raid is over: the prize, the rep and the spares bought again (career), and the record (both modes). Once: s.pay */
function rdSettle(s){if(s.pay)return;const t=SIM.raidStandings(s),pos=t.findIndex(x=>x.who==="you")+1,mine=t[pos-1],k=s.entry.build.cls,id=s.entry.raid,T=rdTierOf(id);
  const pay={place:pos,of:t.length,time:mine.time,purse:0,rep:0,restock:0};
  if(career()){pay.purse=raidCash(T.prizes[pos-1]||0,k);pay.rep=pos===1?T.repFor[2]:pos<=3?T.repFor[1]:T.repFor[0];
    const sp=rdT().sparesCarried;for(const x of rdT().spareIds)pay.restock+=Math.max(0,sp[x]-s.spares[x])*raidCash(RAID_SPARE_PRICE[x],k);
    if(dev())pay.restock=0;
    C().cash+=pay.purse-pay.restock;C().rep+=pay.rep;
    logEvent(`${RAID_NAME[id][0]}: ${rdOrd(pos)} of ${t.length} in the ${raidClsOf(k).name.toLowerCase()} class${pay.purse?", prize "+fmt$(pay.purse):""}`,pos<=3?"good":"");hud();}
  const R=recBucket("raids"),key=id+":"+k,o=R[key]&&typeof R[key]==="object"?R[key]:{},b=+o.best>0?+o.best:99,better=pos<b||(pos===b&&!(+o.time>0&&+o.time<=mine.time));
  R[key]={best:Math.min(b,pos),time:better?mine.time:+o.time||mine.time,runs:(+o.runs||0)+1,wins:(+o.wins||0)+(pos===1?1:0)};
  s.pay=pay;}

/* ---------- the screens (raidEnvHtml in app/raid.js shows these under its Test track / Raids switch) ---------- */
function raidDayHtml(){if(!SIM.simLateOk)return `<p class="hint">Loading the raids…</p>`;
  const s=raidDayFix();
  if(RS)return `<p class="hint"><b>Day ${RS.run.stage+1} under way</b> · the live card above follows the truck. Pace calls come at each checkpoint.</p>`;
  if(!s)return rdEntryHtml();
  if(RDY.view==="results"&&s.results.length)return rdResultsHtml(s);
  if(s.phase==="morning")return rdMorningHtml(s);
  if(s.phase==="bivouac")return rdBivouacHtml(s);
  return rdFinalHtml(s);}
/* the Run button's words */
function raidDayLabel(){if(!SIM.simLateOk)return "Raids · loading…";const s=raidDayFix();
  if(RS)return "Stage in progress";if(!s){const id=rdRaidPick(),f=career()?rdFees(id,raidEnvFix(),rdDrvPick()):null;return `Enter the raid · ${RAID_NAME[id][0]}${f&&f.fee+f.driver?" · "+fmt$(f.fee+f.driver):""}`;}
  if(RDY.view==="results"&&s.results.length)return s.phase==="done"?"Final results":SIM.raidIsMarathonNight(s)?"To the marathon bivouac":"To the bivouac";
  if(s.phase==="morning")return `Start day ${s.stage+1} · ${RAID_TAG[SIM.raidOf(s).stages[s.stage].tag]||"the stage"}`;
  if(s.phase==="bivouac")return "Done for the night";
  return "Enter another raid";}
function rdSegs(raid){return raid.stages.reduce((a,st)=>a.concat(st.segments),[]);}
/* what the rocks and soft ground will do to this truck over a whole raid at Steady (Bump Stop's entry lines) */
function rdRaidOutlook(truck,raid){const all=rdSegs(raid),pass=1-SIM.raidGuardShare(truck),through=SIM.raidUnderOutlook(truck,all,"steady"),g=rdGuards(truck);let h="";
  if(through/Math.max(0.01,pass)<0.8)h+=`<p class="hint rd-cool">Fast and smooth: hardly a rock reaches the underside, so guards are mostly weight here.</p>`;
  else{const n=raidN(through,through<10?1:0);h+=`<p class="hint ${rdBand(through,1,3)}">Rocky: about ${n} rock hits expected ${g?`to get past ${g}`:"on the underside, with no guards,"} over the raid at Steady.</p>`;}
  const o=SIM.raidStuckOutlook(truck,all,"steady");
  if(o.stuck<0.15)h+=`<p class="hint rd-cool">Firm ground: little chance of getting stuck, so a recovery kit is mostly weight here.</p>`;
  else h+=`<p class="hint ${rdBand(o.tows,0.1,0.3)}">Soft or rocky in places: about a ${rdChance(o.stuck)}% chance of getting stuck over the raid at Steady, and ${rdChance(o.tows)}% that ${SIM.raidHasKit(truck)?"it's past what your recovery kit can do":"the shovel can't do it and the sweep truck tows the truck out (a lost stage)"}.</p>`;
  return h;}
/* 1. entry: the raid, the driver, the truck */
function rdEntryHtml(){const T=rdT(),id=rdRaidPick(),dv=rdDrvPick(),R=T.raids[id],k=raidEnvFix(),c=raidClsOf(k),q=quick&&quick.rpms?quick:null;
  const km=R.stages.reduce((a,st)=>a+SIM.raidStageKm(st),0),mar=(R.marathonAfter||[]).length;
  let h=`<div class="lbl"><span>The raid</span></div><div class="seg wide">${RAID_FREE.map(r=>{const x=T.raids[r];return `<button data-rdd="raid" data-v="${r}" class="${r===id?"on":""}">${RAID_NAME[r][0]}<small>${rdRaidLock(r)||`${x.stages.length} days · ${Math.round(x.stages.reduce((a,st)=>a+SIM.raidStageKm(st),0))} km`}</small></button>`;}).join("")}</div>`;
  const D=RDY.dead;if(D&&hasOwn(RAID_NAME,D.raid))h=`<p class="hint rd-hot"><b>The engine let go</b> at km ${D.km} on day ${D.day} of ${RAID_NAME[D.raid][0]}: out of the raid. It was past its wear budget. Freshen it (Test tab) before the next one.</p>`+h;
  h+=`<p class="hint">${RAID_NAME[id][1]} ${R.stages.length} stages · ${Math.round(km)} km.${mar?` ${mar===1?"One marathon night":mar+" marathon nights"} with no crew.`:""}${R.restAfter?" A rest day halfway.":""}</p>`;
  h+=`<div class="lbl"><span>Your driver</span></div><div class="seg wide">${T.driverIds.map(d=>`<button data-rdd="drv" data-v="${d}" class="${d===dv?"on":""}">${RAID_DRV[d][0]}<small>${rdDrvLock(d)||(career()?fmt$(rdFees(id,k,d).driver):RAID_DRV[d][1])}</small></button>`).join("")}</div>`;
  h+=`<p class="hint">${RAID_DRV[dv][0]}, ${RAID_DRV[dv][1]}. ${RAID_DRV[dv][2]}</p>`;
  if(career())h+=rdMoneyHtml(id,k,dv);
  h+=rdRecLine(id,k);
  const blk=rdEntryBlock(id,k,dv);if(blk)h+=`<p class="hint rd-hot"><b>Can't enter yet:</b> ${blk}.</p>`;
  h+=`<div class="lbl"><span>The truck</span></div>`;
  let Tk=null;if(q)try{Tk=raidTruckFor(k,q);}catch(e){}
  if(!Tk)h+=`<p class="hint">Working out the truck…</p>`;
  else{const pr=Tk.probs[0];
    h+=`<p class="hint">Your ${esc(c.name.toLowerCase())} from the Test track page, ${Math.round(Tk.truck.mass).toLocaleString("en-CA")} kg with your engine (${raidHp(Tk.eng.power)} hp). Its parts lock for the raid; the settings and the load can change every morning. Spares on board: ${rdSpares(T.sparesCarried)}.</p>`;
    if(pr)h+=`<p class="hint rd-hot"><b>Can't enter yet:</b> ${raidProbTxt(pr,k)}. Change it on the Test track page.</p>`;
    h+=rdRaidOutlook(Tk.truck,R);}
  return h;}
/* the truck's condition: worn parts, tired oil, sagged springs, cracked bushings, dents underneath */
function rdCondHtml(s){const T=rdT(),from=T.day.jobFrom,rows=[];
  for(const part of ["tire","bottoming","axle","mount"])s.wear[part].forEach((f,i)=>{if(f.damage>=from)rows.push([f.damage,`<li class="${rdBand(f.damage,0.5,0.85)}">${rdPartName(part,i)}: ${raidN(f.damage*100)}% worn</li>`]);});
  s.wear.frame.forEach((f,i)=>{if(f.damage>=from)rows.push([f.damage,`<li class="${rdBand(f.damage,0.5,0.85)}">${rdPartName("frame",i)}: ${raidN(f.damage*100)}% worn</li>`]);});
  const st={oil:"tired",bushing:"cracked",spring:"sagged"};
  for(const part of T.condParts)s.cond[part].forEach((v,i)=>{if(v<from)return;const e=SIM.raidConditionEffect(part,v);
    const fx=part==="oil"?`Damps ${raidN(e.damping*100)}% less and fades ${raidN(e.fadeSooner)} °C sooner.`:part==="bushing"?`The mounts are ${raidN(e.mount*100)}% weaker: they crack sooner.`:`Sits low: ${raidN(e.travel*100)}% less travel before the bump stop.`;
    rows.push([v,`<li class="${rdBand(v,0.5,0.85)}">${rdPartName(part,i)}: ${raidN(v*100)}% ${st[part]}<small>${fx}</small></li>`]);});
  for(const part of T.underParts){const v=s.under[part];if(v<from)continue;const one={sump:0,diff:0,tank:0};one[part]=v;
    rows.push([v,`<li class="${rdBand(v,0.5,0.85)}">${rdPartName(part,0)}: ${raidN(v*100)}% dented<small>Leaks: about ${rdLost(SIM.raidLeakPerKm(one)*100)} lost per 100 km topping up, until it's fixed.</small></li>`]);}
  rows.sort((a,b)=>b[0]-a[0]);
  return rows.length?`<ul class="rdlist">${rows.map(r=>r[1]).join("")}</ul>`:`<p class="hint">Nothing worn enough to worry about.</p>`;}
function rdWxName(k){return(RAID_WX_W[k]||["Weather"])[0];}
/* 2. the morning: the roadbook, the weather, the night, the truck, today's tune and the pace call */
function rdMorningHtml(s){const T=rdT(),raid=SIM.raidOf(s),spec=raid.stages[s.stage],cls=s.entry.build.cls,b=S.env.raidB[cls];
  const truck=SIM.raidMorningTruck(s,b),standing=SIM.raidWornTruck(truck,s.cond),km=SIM.raidStageKm(spec);
  const par=SIM.raidParTime(cls,spec.segments.map(x=>({ground:x.ground,length:x.km*1000})));
  let h=`<div class="rdhead">Day ${s.stage+1} of ${raid.stages.length} · ${RAID_TAG[spec.tag]||"The stage"}</div>`;
  h+=`<p class="hint" style="margin-top:0">${RAID_NAME[s.entry.raid][0]} · ${Math.round(km)} km · ${raidN(spec.airC)} °C · par ${rdClock(par)} · ${RAID_DRV[s.entry.driver][0]} driving</p>`;
  if(SIM.raidMarathonTonight(s))h+=`<p class="hint rd-warm">Marathon stage: no crew at tonight's bivouac. Whatever breaks today, the driver fixes alone with the spares on board, and the truck starts tomorrow on that.</p>`;
  else if(SIM.raidMarathonLastNight(s))h+=`<p class="hint">Day two of the marathon: the truck runs on last night's roadside fixes. The crew is waiting at tonight's bivouac.</p>`;
  const fuel=truck.load.fuel,stops=SIM.raidFuelStops(cls,fuel,km*1000);
  h+=`<p class="hint${stops?" rd-warm":""}">Fuel: ${RAID_FUEL_W[fuel]||"the tank"}, good for ${raidN(SIM.raidFuelRangeKm(cls,fuel))} km. ${stops===0?"No fuel stop today.":stops===1?`One fuel stop today, ${raidN(SIM.RAID_FUEL_STOP/60)} minutes.`:`${stops} fuel stops today, ${raidN(SIM.RAID_FUEL_STOP/60)} minutes each.`}</p>`;
  const through=SIM.raidUnderOutlook(standing,spec.segments,"steady"),g=rdGuards(standing);
  if(through>=0.05)h+=`<p class="hint ${rdBand(through,0.5,1.5)}">Rocks: about ${raidN(through,1)} expected to ${g?`get past ${g}`:"hit the underside, with no guards,"} at Steady today.</p>`;
  const day=SIM.raidStuckOutlook(standing,spec.segments,"steady"),w=SIM.raidDayWeather(s),soft=w&&(w.kind==="thaw"||w.kind==="whiteout");
  if(day.stuck>=0.03||soft)h+=`<p class="hint ${rdBand(day.tows,0.03,0.1)}">Getting stuck today: about ${rdChance(day.stuck)}% chance at Steady; about ${rdChance(day.tows)}% that ${SIM.raidHasKit(standing)?"it's past what the kit can do":"the shovel can't do it and the sweep truck tows the truck out"}.${soft?` More if the ${rdWxName(w.kind).toLowerCase()} comes: it softens the ground.`:""}</p>`;
  /* the roadbook: each piece of ground, the checkpoints, the weather's window and nightfall, in order along the road */
  const cps=T.day.checkpoints.map(x=>Math.round(km*x)),dk=SIM.raidDarkFrom(spec),marks=[];
  cps.forEach((at,i)=>marks.push([at,2,`Checkpoint ${i+1}: pace call`,"cp"]));
  if(w)marks.push([w.from/1000,1,`Forecast: ${rdWxName(w.kind).toLowerCase()} ${SIM.raidForecastWord(w.chance)} from about here to km ${raidN(w.to/1000)}`,"rd-warm"]);
  if(dk!==null)marks.push([dk/1000,0,"Dark from here: lamps on","rd-warm"]);
  let at=0;for(const sg of spec.segments){marks.push([at,3,`${RAID_GROUND_W[sg.ground]||sg.ground}, ${raidN(sg.km)} km`,""]);at+=sg.km;}
  marks.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  h+=`<div class="lbl"><span>Roadbook</span></div><ol class="rdbook">${marks.map(m=>`<li class="${m[3]}"><b>${raidN(m[0])}</b><span>${m[2]}</span></li>`).join("")}<li class="cp"><b>${raidN(km)}</b><span>${SIM.raidMarathonTonight(s)?"Finish · marathon bivouac, no crew":"Finish"}</span></li></ol>`;
  h+=`<div class="lbl"><span>Weather</span></div>`;
  if(!w)h+=`<p class="hint" style="margin-top:0">Clear all day: nothing in the forecast.</p>`;
  else h+=`<p class="hint" style="margin-top:0"><b>${rdWxName(w.kind)} ${SIM.raidForecastWord(w.chance)}</b> (${raidN(w.chance*100)}% chance), coming in somewhere between km ${raidN(w.from/1000)} and km ${raidN(w.to/1000)}. ${(RAID_WX_W[w.kind]||[])[1]||""} Set the truck up for the start, or for what may come: the pace call can change at each checkpoint.</p>`;
  const nt=SIM.raidNightOutlook(spec,standing,s.entry.driver,"steady");
  if(nt){const beam=T.beam,unseen=nt.ruts>0?1-nt.seen/nt.ruts:0,bd=unseen<=0.3?"rd-cool":unseen<=0.55?"rd-warm":"rd-hot",dark=raidN(nt.length/1000);
    h+=`<div class="lbl"><span>After dark</span></div><p class="hint" style="margin-top:0">${nt.dark<=0?`A night stage: all ${dark} km in the dark.`:`It gets dark at km ${raidN(nt.dark/1000)}: the last ${dark} km run at night.`} Every truck carries the same lamps, a roof bar and a pair of spots: they reach ${raidN(beam.reach)} m and light ${raidN(beam.spread*100)}% of the road. `;
    h+=nt.slowed.length?`In the dark the driver can't go faster than the truck can stop in the beam: ${nt.slowed.map(x=>`${(RAID_GROUND_W[x.ground]||x.ground).toLowerCase()} ${raidN(x.night*3.6)} km/h (not ${raidN(x.day*3.6)})`).join(", ")}. At steady that costs about ${rdLost(nt.lost)}.`:"The lamps reach far enough for steady on every piece of ground in the dark.";
    h+=`</p><p class="hint ${bd}">About ${raidN(nt.ruts)} ruts in the dark; the beam should show the driver ${raidN(nt.seen)}. The rest are hit at full speed (${rdBandW(bd).toLowerCase()}).</p>`;}
  h+=rdIceHtml(spec,truck,s.entry.driver);
  h+=`<div class="lbl"><span>The truck</span><b>${Math.round(truck.mass).toLocaleString("en-CA")} kg · ${raidHp(truck.power)} hp</b></div>${rdEngHtml(s)}${rdCondHtml(s)}<p class="hint">Spares on board: ${rdSpares(s.spares)}.</p>`;
  h+=raidTuneHtml(cls,b)+`<p class="hint">Today's settings and load. The parts are locked until the raid ends.</p>`;
  h+=`<div class="lbl"><span>Pace call · leg 1</span></div><div class="seg n3">${rdT().paces.map(p=>`<button data-rdd="pace" data-v="${p}" class="${RDY.pace===p?"on":""}">${RAID_PACE_W[p][0]}<small>${RAID_PACE_W[p][1].split(",")[0].replace(/\.$/,"")}</small></button>`).join("")}</div><p class="hint">${RAID_PACE_W[RDY.pace][1]} You call it again at each checkpoint.</p>`;
  return h+rdRetireHtml();}
/* winter (since 1.76.152.0): how the lake ice reads for this truck at each pace call, in the trace rule's words */
const RAID_ICE_W={quiet:["rd-cool","Quiet"],creaking:["rd-warm","Booms and creaks"],cracks:["rd-hot","Cracks"]};
function rdIceHtml(spec,truck,drv){if(!spec.ice)return "";
  const rows=rdT().paces.map(p=>{const r=SIM.raidIceAtPace(spec,truck,drv,p),w=RAID_ICE_W[r.band];return `<li class="${w[0]}">${RAID_PACE_W[p][0]}: ${raidN(r.use*100)}% of what the ice holds · ${w[1]}</li>`;}).join("");
  return `<div class="lbl"><span>Lake ice</span></div><p class="hint" style="margin-top:0">${raidN(spec.ice.cm)} cm at the thinnest, somewhere on each lake (the roadbook doesn't say where). The truck weighs ${raidN(truck.runMass/1000,1)} t. Near the speed of the slow wave it pushes through the water under the ice, the ice bends more.</p><ul class="rdlist">${rows}</ul><p class="hint">Creaking is the warning. If it cracks, the truck stops, backs off onto thick ice and takes the shore track round, on packed snow, for the rest of that lake.</p>`;}
function rdIceNote(n){return `km ${rdKm(n.at,1)}: the ice boomed and creaked under the truck (${raidN(n.use*100)}% of what it holds), and held.`;}
function rdWinter(s){const r=SIM.raidOf(s);return !!(r&&r.season==="winter");}
/* the Run button's price shows only when it starts a stage (the morning): entry fees, the results, the bivouac and the final cost nothing more */
function raidDayCharges(){if(!SIM.simLateOk)return false;const s=raidDayFix();return !!s&&s.phase==="morning"&&RDY.view!=="results";}
function rdRetireHtml(){const armed=Date.now()-RDY.retire<3000;return `<button class="btn sm ghost rdretire" data-rdd="retire">${armed?"Tap again to retire":"Retire from the raid"}</button>`;}
/* a results table: place, who (with any trouble), the gap to the leader */
function rdTable(title,rows,rec,s){const lead=rows.length?rows[0].time:0;
  return `<div class="rtop rdtab"><span>${title}</span>${rows.map((r,i)=>{const rv=rec?rec.rivals.find(x=>x.id===r.who):null,tr=rv&&rv.trouble&&hasOwn(RAID_TROUBLE,rv.trouble.kind)?`${RAID_TROUBLE[rv.trouble.kind]}, lost ${rdLost(rv.trouble.lost)}`:"";
    return `<div class="${r.who==="you"?"me":""}"><b>${i+1}</b><span class="nm">${esc(rdEntrant(r.who,s))}${tr||(rv&&rv.late)?`<small>${[tr,rv&&rv.late?"towed in":""].filter(Boolean).join(" · ")}</small>`:""}</span><span>${i===0?rdClock(r.time):rdGap(r.time-lead)}</span></div>`;}).join("")}</div>`;}
/* one line about a roadside stop */
function rdStopTxt(st){const km=raidN(st.at/1000,1),lost=rdLost(st.lost);
  if(hasOwn(RAID_UNDER_W,st.kind))return `km ${km}: a rock got under the truck and dented the ${RAID_UNDER_W[st.kind]}. The crew patched it. ${lost} lost.`;
  if(st.kind==="bogged"||st.kind==="hungUp"){const how=RAID_STUCK_W[st.kind],dep=rdDepth(+st.depth||0);
    return st.fix==="sweep"?`km ${km}: ${how}, ${dep}: too deep for anything on the truck. Nobody hurt; the crew waited for the sweep truck, which towed it out. The stage is lost.`:`km ${km}: ${how}, ${dep}. ${RAID_OUT_W[st.fix]||""} ${lost} lost.`;}
  if(st.kind==="ice")return `km ${km}: the ice cracked under the truck. The crew backed off onto thick ice and took the shore track. ${lost} lost.`;
  if(st.kind==="slide")return `km ${km}: too fast for the grip, the truck slid wide into a snowbank. Nobody hurt; the crew got it out. ${lost} lost.`;
  const W=hasOwn(RAID_FAIL_W,st.kind)?RAID_FAIL_W[st.kind]:null,where=st.kind==="fade"?"":st.kind==="frame"?`, ${st.zone||"centre"} of the frame`:`, ${RAID_CORNER[st.corner]||"one corner"}`;
  return `km ${km}: ${W?W.n:"Trouble"}${where}. ${RAID_STOP_FIX[st.fix]||""} ${lost} lost.${st.estimated?" (No replay: it happened off camera.)":""}`;}
/* why each kind of breakage happened, and the first fix that makes sense for this truck (the pace is a call, not a part) */
function rdStopWhy(stops,build){const seen=new Set();let h="";
  for(const st of stops){if(!hasOwn(RAID_FAIL_W,st.kind)||seen.has(st.kind))continue;seen.add(st.kind);const W=RAID_FAIL_W[st.kind],end=st.corner>=2?"rear":"front";
    const fx=SIM.RAID_FAILURES[st.kind].fixes.find(t=>t!=="pace"&&raidFixOk(t,end,build)),j=fx?raidFixJump(fx,end,build):"",w=fx?RAID_FIX_W[st.kind+":"+fx]||RAID_FIX_W[fx]:"";
    h+=`<p class="hint"><b>${W.n}</b>: ${W.why}${w?` Next time: ${w.charAt(0).toLowerCase()+w.slice(1)}${j.startsWith("set:")?` (the ${end} axle's settings, which you can change tomorrow morning)`:j?" (a part: after the raid)":""}.`:""}</p>`;}
  /* the winter stops (since 1.76.152.0): what to change */
  const studs=/^studded/.test(String(build&&build.parts&&build.parts.tires||""));
  if(stops.some(st=>st.kind==="slide"))h+=`<p class="hint"><b>Into the snowbank</b>: the tightest corner on ice or snow came up faster than the tyres could grip. Next time: ${studs?"one pace call lower on the ice and snow legs":"studded tyres (a part: after the raid), or Steady on the ice and snow legs"}.</p>`;
  if(stops.some(st=>st.kind==="ice"))h+=`<p class="hint"><b>The ice cracked</b>: the truck was too heavy for the ice at that speed. Next time: Conserve on the ice legs (the lake's slow wave bends it most near a steady speed), or a lighter truck: fewer spares, less fuel, lighter parts.</p>`;
  return h;}
/* 4. a stage's results */
function rdResultsHtml(s){const n=s.results.length,rec=s.results[n-1],day=SIM.raidStandings(s,n-1),pos=day.findIndex(x=>x.who==="you")+1,spec=SIM.raidOf(s).stages[n-1],tk=SIM.raidMorningTruck(s,S.env.raidB[s.entry.build.cls]);
  let h=`<div class="rdhead">Day ${n} done · ${RAID_TAG[spec.tag]||"The stage"}</div><p class="hint" style="margin-top:0"><b>Stage time ${rdClock(rec.time)}</b>: ${rdOrd(pos)} of ${day.length} on the day.</p>`;
  if(rec.late)h+=`<p class="hint rd-hot">${rec.stops.some(st=>st.fix==="sweep")?"Towed out by the sweep truck: the stage counts as lost, with the late penalty.":"Out of time: towed in after the stage closed, with a penalty."}</p>`;
  h+=rec.stops.length?`<ul class="rdlist">${rec.stops.map(st=>`<li class="rd-hot">${rdStopTxt(st)}</li>`).join("")}</ul>`+rdStopWhy(rec.stops,s.entry.build):`<p class="hint rd-cool">A clean run: no stops.</p>`;
  const E=RDY.eng;if(career()&&E&&E.day===n){const tot=E.base+E.oil+E.hole;
    h+=`<p class="hint${E.oil+E.hole>0?" rd-warm":""}">Engine wear today: ${raidN(tot,2)} passes${E.oil>0.005?`, ${raidN(E.oil,2)} of it from the dented oil pan running low on oil`:""}${E.hole?`${E.oil>0.005?", and":","} ${raidN(E.hole,1)} from the oil pan holed on a rock`:""}.</p>`;}
  if((rec.iceNotes||[]).length)h+=`<ul class="rdlist">${rec.iceNotes.map(n=>`<li class="rd-warm">${rdIceNote(n)}</li>`).join("")}</ul>`;
  const w=rec.weather;if(w&&w.comes)h+=`<p class="hint rd-warm">${rdWxName(w.kind)} from km ${raidN(w.at/1000)} to the finish.</p>`;else if(w)h+=`<p class="hint">The ${rdWxName(w.kind).toLowerCase()} in the forecast held off.</p>`;
  if(rec.limped)h+=`<p class="hint rd-hot">Too many stops in one leg: the crew limped to the checkpoint.</p>`;
  if(rec.night){const u=Math.round(rec.night.unseen);h+=u>=1?`<p class="hint rd-warm">In the dark: the lamps showed the driver about ${raidN(rec.night.seen)} ruts; ${u} came up unseen and were hit at full speed.</p>`:`<p class="hint rd-cool">In the dark: the lamps showed the driver about ${raidN(rec.night.seen)} ruts, and none came up unseen.</p>`;}
  const g=rdGuards(tk);if(g&&rec.guardHits>0)h+=`<p class="hint rd-cool">${rdUp(g)} took ${rec.guardHits===1?"a rock hit":rec.guardHits+" rock hits"} for you.</p>`;
  if(rec.leak>=1)h+=`<p class="hint rd-warm">Stops to top up leaks from the dents under the truck: ${rdLost(rec.leak)}.</p>`;
  if(rec.fuelStops>0)h+=`<p class="hint">Fuel stops: ${rec.fuelStops}, ${rdLost(rec.fuel)} in all.</p>`;
  if(rec.stops.some(st=>hasOwn(RAID_UNDER_W,st.kind)))h+=`<p class="hint">Rocks under the truck: skid plates take about two in three, full armour nearly all (Protection, a part for the next raid). Ride height and an easier pace help too.</p>`;
  const stuck=rec.stops.filter(st=>st.kind==="bogged"||st.kind==="hungUp");
  if(stuck.length){const swept=stuck.some(st=>st.fix==="sweep"),kit=stuck.some(st=>st.fix==="boards"||st.fix==="jack"||st.fix==="winch");
    if(kit&&!swept)h+=`<p class="hint rd-cool">The recovery kit got the truck out: without it, that was the sweep truck.</p>`;
    else h+=`<p class="hint">${swept?"Stuck too deep for what the truck carried. Traction boards get out of most bogs, a high-lift jack out of most hang-ups, and a winch out of anything (Recovery kit, a part for the next raid).":"Getting stuck: the shovel got the truck out this time, slowly. A recovery kit reaches deeper and works faster (a part for the next raid)."} Lower tyre pressure and less weight bog less; more ride height hangs up less.</p>`;}
  return h+rdTable("The day",day,rec,s)+rdTable("Overall",SIM.raidStandings(s),null,s);}
/* 5. the bivouac: the night's jobs */
function rdJobKey(j){return j.kind+":"+j.part+":"+j.index;}
function rdBivouacHtml(s){const rest=SIM.raidIsRestDay(s),alone=SIM.raidIsMarathonNight(s),hrs=SIM.raidBivouacHours(s),jobs=SIM.raidBivouacJobs(s),T=rdT();
  const keys=new Set(jobs.map(rdJobKey));for(const k of [...RDY.picked])if(!keys.has(k))RDY.picked.delete(k);
  const ej=rdEngJobOk(s);if(!ej)RDY.engJob=false;
  const chosen=jobs.filter(j=>RDY.picked.has(rdJobKey(j))).concat(RDY.engJob?[rdEngJob()]:[]),used=chosen.reduce((a,j)=>a+j.hours,0),left=SIM.raidNightSpares(s);for(const j of chosen)if(j.spare)left[j.spare]--;
  const cash=SIM.raidPartsMoney(s)-chosen.reduce((a,j)=>a+j.cost,0),hr=x=>raidN(x,2).replace(/\.?0+$/,"");
  let h=`<div class="rdhead">${rest?"Rest day, halfway":alone?`Marathon bivouac, night ${s.stage}`:`Bivouac, night ${s.stage}`}</div>`;
  h+=`<p class="hint" style="margin-top:0">${alone?`No crew tonight: they couldn't get through. The driver has ${hr(hrs)} hours to work on the truck alone, by headlamp, with the spares on board and the toolbox. No parts to buy, and no welder: a plate bolted over a crack has to do.`:rest?`Halfway: a whole day in the bivouac. The crew has ${hr(hrs)} hours today, twice a night's. Whatever is left worn carries into the second week.`:`The crew has ${hr(hrs)} hours tonight. Pick the jobs; whatever is left worn carries into tomorrow.`}</p>`;
  if(SIM.raidSweptIn(s))h+=`<p class="hint rd-hot">The sweep truck brought the truck in late: ${raidN(T.recovery.sweepHours)} h less ${alone?"to work on it":"for the crew"} tonight.</p>`;
  if(alone){if(T.drivers[s.entry.driver].fixTime<1)h+=`<p class="hint rd-cool">A mechanic at the wheel: every job goes about a third quicker.</p>`;if(SIM.raidPartIn(s.entry.build,"recovery").jack)h+=`<p class="hint rd-cool">The high-lift jack gets each wheel up quicker for tyre, shock and CV swaps.</p>`;}
  h+=`<div class="rdcount" aria-live="polite"><b>${hr(used)} of ${hr(hrs)} h</b><div class="rdsbar"><i style="width:${Math.min(100,100*used/Math.max(0.01,hrs))}%"></i></div><small>Spares: ${rdSpares(left)} · ${alone?"no parts to buy tonight":`${career()?`the shop's cash: ${fmt$(cash)}`:`money for parts: ${fmt$(cash)} of ${fmt$(SIM.raidPartsBudget(s))} left`}`}</small></div>`;
  h+=`<p class="hint">${alone?"Fresh oil, bushings, springs, welding and the jobs under the truck need the crew: they wait for tomorrow night.":"Shock oil cooks, springs sag and bushings crack a little every stage. Nothing breaks from it, but the truck rides worse each day until the crew puts it right."}</p>`;
  if(!jobs.length)h+=`<p class="hint">${alone?"Nothing needs doing tonight. The driver gets some sleep.":"Nothing needs doing tonight. Early night for the crew."}</p>`;
  else{const st={oil:"tired",bushing:"cracked",spring:"sagged"};
    h+=`<div class="rdjobs">${jobs.map((j,i)=>{const key=rdJobKey(j),on=RDY.picked.has(key),others=chosen.filter(x=>x!==j&&!(x.part===j.part&&x.index===j.index)),pb=on?null:SIM.raidCheckJobs(s,others.concat([j]));
      let t=hasOwn(RAID_UNDER_W,j.part)?`${hr(j.hours)} h · ${raidN(j.damage*100)}% dented → fixed, no more leaks`:hasOwn(st,j.part)?`${hr(j.hours)} h · ${raidN(j.damage*100)}% → ${raidN(j.after*100)}% ${st[j.part]}`:`${hr(j.hours)} h · ${raidN(j.damage*100)}% → ${raidN(j.after*100)}% worn`;
      if(j.spare)t+=` · uses a ${RAID_SPARE_W[j.spare][0]}`;if(j.cost>0)t+=` · ${fmt$(j.cost)}`;
      if(pb&&pb.kind==="spare")t=`No ${RAID_SPARE_W[pb.spare][0]} left`;else if(pb&&pb.kind==="hours")t+=" · not enough hours left";else if(pb&&pb.kind==="money")t+=" · not enough money left";
      return `<button data-rdj="${i}" aria-pressed="${on}"${pb?" disabled":""}>${RAID_JOB_W[j.kind]||"A job"}: ${rdPartName(j.part,j.index)}<small>${t}</small></button>`;}).join("")}</div>`;}
  if(ej){const e=rdEngW(),pb=RDY.engJob?null:SIM.raidCheckJobs(s,chosen.concat([rdEngJob()])),after=Math.max(0,e.passes-rdEngCut());
    let t=`${hr(RAID_ENG_JOB.hours)} h · ${raidN(e.passes,1)} → ${raidN(after,1)} of ${e.budget} passes of wear · ${fmt$(RAID_ENG_JOB.cost)}`;if(pb&&pb.kind==="hours")t+=" · not enough hours left";else if(pb&&pb.kind==="money")t+=" · not enough money left";
    h+=`<p class="hint">The engine: fresh oil and a filter, plugs, the valve lash and a look at the belts. It takes off half the wear this raid has put on it, and shares the crew's hours with the truck.</p><div class="rdjobs"><button data-rdj="eng" aria-pressed="${RDY.engJob}"${pb?" disabled":""}>Service: the engine<small>${t}</small></button></div>`;}
  return h+rdRetireHtml();}
/* 6. the final standings */
function rdFinalHtml(s){const t=SIM.raidStandings(s),pos=t.findIndex(x=>x.who==="you")+1,mine=t[pos-1],P=s.pay;let h="";
  if(P&&career())h=`<ul class="rdlist"><li class="${P.purse?"rd-cool":""}">Prize: ${P.purse?fmt$(P.purse):"none (prizes go to the top "+rdTierOf(s.entry.raid).prizes.length+")"}</li><li>Rep: +${raidN(P.rep)}</li>${P.restock?`<li>Spares bought again: ${fmt$(P.restock)}</li>`:""}</ul>`;
  return `<div class="rdhead">${RAID_NAME[s.entry.raid][0]}: final results</div><p class="hint" style="margin-top:0"><b>You finished ${rdOrd(pos)} of ${t.length} in class</b>, in ${rdClock(mine.time)}, with ${RAID_DRV[s.entry.driver][0]} driving.</p>`+h+rdRecLine(s.entry.raid,s.entry.build.cls)+rdTable("Overall",t,null,s);}

/* ---------- the buttons ---------- */
function rdRedraw(){const pn=$("panel"),sc=pn?pn.scrollTop:0;renderTest();if(pn)pn.scrollTop=sc;}
/* the Run button on every screen but the morning's (that one starts the stage through the run flow): true if it did something */
function raidDayAct(){if(!SIM.simLateOk){toast("Loading the raids… a moment");return true;}
  const s=raidDayFix();
  if(!s){rdEnter();return true;}
  if(RDY.view==="results"){RDY.view=null;save();rdRedraw();if(curTab==="events")evTabSet("setup",true);return true;}
  if(s.phase==="bivouac"){rdNight(s);return true;}
  if(s.phase==="done"){rdKeep(null);RDY.view=null;save();rdRedraw();return true;}
  return false;}
function rdEnter(){const k=raidEnvFix(),id=rdRaidPick(),dv=rdDrvPick(),blk=rdEntryBlock(id,k,dv);let res,T;if(blk){toast(blk);return;}
  try{res=SIM.simulate(Object.assign({},S.cfg),stdEnv({testType:"pull"}));}catch(e){toast("The engine wouldn't run");return;}
  if(res.fails&&res.fails.length){toast(`Fix the engine first: ${String(res.fails[0]).toLowerCase()} on the dyno`);return;}
  const wi=career()?wearInfo(res):null;if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.peakHp*=f;res.peakTq*=f;res.power=res.power.map(t=>t*f);res.torque=res.torque.map(t=>t*f);}   // a worn engine makes less power, as in every event
  try{T=raidTruckFor(k,res);}catch(e){toast("That truck can't be built");return;}
  if(T.probs.length){toast("Can't enter: "+raidProbTxt(T.probs[0],k));return;}
  let extra;if(career()){const f=rdFees(id,k,dv);C().cash-=f.fee+f.driver;C().raidWk=C().raidWk&&typeof C().raidWk==="object"?C().raidWk:{};C().raidWk[id]=C().week;C().raidHk=hKey(cfgHash(S.cfg));C().raidBud=wearBudget(res);C().raidEw=0;
    extra={budget:dev()?1e6:Math.max(0,Math.floor(C().cash))};logEvent(`Entered ${RAID_NAME[id][0]} (${raidClsOf(k).name.toLowerCase()})${f.fee+f.driver?", "+fmt$(f.fee+f.driver):""}`);hud();}
  rdKeep(SIM.raidEnterRaid(id,S.env.raidB[k],dv,{mass:T.eng.mass,cost:T.eng.cost,power:T.eng.power,torque:T.eng.torque},extra));
  RDY.pace="steady";RDY.dead=null;RDY.eng=null;RDY.engJob=false;RDY.picked.clear();RDY.view=null;buzz(12);sfx("start");save();rdRedraw();toast(`Entered: ${RAID_NAME[id][0]}`);}
function rdNight(s){const jobs=SIM.raidBivouacJobs(s).filter(j=>RDY.picked.has(rdJobKey(j))),eng=RDY.engJob&&rdEngJobOk(s);
  if(SIM.raidCheckJobs(s,eng?jobs.concat([rdEngJob()]):jobs)){toast("Those jobs don't fit tonight");return;}
  try{SIM.raidDoJobs(s,jobs);}catch(e){toast("Those jobs don't fit tonight");return;}
  if(eng){const hk=rdHk(),e=rdEngW(),cut=rdEngCut();C().wear[hk]=+Math.max(0,e.passes-cut).toFixed(2);rdEwAdd(-cut);s.spent=Math.min(SIM.raidPartsBudget(s),(s.spent||0)+RAID_ENG_JOB.cost);logEvent(`Serviced the engine at the bivouac, night ${s.stage}`);}
  RDY.engJob=false;
  const bill=jobs.reduce((a,j)=>a+j.cost,0)+(eng?RAID_ENG_JOB.cost:0);if(career()&&!dev()&&bill>0){C().cash-=bill;hud();toast(`Parts tonight: ${fmt$(bill)}`);}
  RDY.picked.clear();RDY.pace="steady";buzz(10);save();rdRedraw();if(curTab==="events")evTabSet("setup",true);}
$("envBox").addEventListener("click",e=>{const b=e.target.closest("[data-rdd],[data-rdj]");if(!b||S.env.testType!=="raid"||S.env.raidMode!=="raid")return;if(testing&&!b.dataset.rdj){toast("Let the stage finish first");return;}
  const s=raidDayFix();
  if(b.dataset.rdj==="eng"){if(!s||s.phase!=="bivouac"||testing||!rdEngJobOk(s))return;RDY.engJob=!RDY.engJob;buzz(5);rdRedraw();return;}
  if(b.dataset.rdj!=null){if(!s||s.phase!=="bivouac"||testing)return;const j=SIM.raidBivouacJobs(s)[+b.dataset.rdj];if(!j)return;const key=rdJobKey(j);
    if(RDY.picked.has(key))RDY.picked.delete(key);else{for(const k of [...RDY.picked]){const [,p,i]=k.split(":");if(p===j.part&&+i===j.index)RDY.picked.delete(k);}RDY.picked.add(key);}
    buzz(5);rdRedraw();return;}
  const k=b.dataset.rdd,v=b.dataset.v;
  if(k==="raid"&&!s&&RAID_FREE.includes(v))S.env.raidRaid=v;
  else if(k==="drv"&&!s&&hasOwn(RAID_DRV,v))S.env.raidDrv=v;
  else if(k==="pace"&&rdT().paces.includes(v))RDY.pace=v;
  else if(k==="retire"&&s){if(Date.now()-RDY.retire<3000){if(career())logEvent(`Retired from ${RAID_NAME[s.entry.raid][0]} after ${s.stage} ${s.stage===1?"day":"days"}`);rdKeep(null);RDY.view=null;RDY.retire=0;RDY.picked.clear();toast("Retired from the raid");save();rdRedraw();return;}
    RDY.retire=Date.now();setTimeout(()=>{if(S.env.raidMode==="raid"&&!testing)rdRedraw();},3100);}
  else return;
  buzz(6);save();rdRedraw();});

/* ---------- 3. the stage ---------- */
function raidDayStart(){const s=raidDayFix();if(!s||s.phase!=="morning"){testing=false;renderTest();return;}
  const cls=s.entry.build.cls;let run;
  try{run=SIM.raidStartStage(s,SIM.raidMorningTruck(s,S.env.raidB[cls]),RDY.pace);}catch(e){console.error("[raid]",e);testing=false;renderTest();toast("The stage wouldn't start");return;}
  const d=run.truck.ride,K=273.15;
  RS={s,run,total:SIM.raidStageKm(run.spec)*1000,id:0,leg:0,shown:0,logged:0,turned:false,dark:false,timer:0,raf:0,clips:[],ci:-1,skip:false,phase:"drive",legEnd:0,
    warmC:Math.min(d.front.damper.warmFrom,d.rear.damper.warmFrom)-K,redC:Math.min(d.front.damper.redLine,d.rear.damper.redLine)-K,dims:raidViewDims({truck:run.truck}),hudT:0};
  RS.gone=rdEngGone(s,RS.total);RS.dead=false;RS.sump0=Math.max(0,Math.min(1,+s.under.sump||0));
  RDY.cpPace=RDY.pace;$("app").classList.add("onstrip");ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("raidCtl").style.display="";$("raidSpdB").style.display="none";
  rdHudInit();renderEnv();$("testProg").classList.remove("done");$("testProg").style.width="0";sfx("start");scrollCtlIntoView("raidCtl");
  rdDriveLeg();}
function rdHudInit(){const R=RS;$("raidLive").innerHTML=`<p class="rdsh" id="rdsHead">Out on leg 1…</p><div class="rdsbar"><i id="rdsFill"></i></div>
  <div class="rdh rdlh"><div class="rd-spd"><b id="rdsKm">0</b><i>km of ${raidN(R.total/1000)}</i></div><div class="rd-g"><b id="rdsLeg">1</b><i>leg of ${R.run.legs.length}</i></div><div class="rd-lt"><b id="rdsO">${raidN(R.run.airTemp-273.15)}</b><i>hottest oil °C</i></div><div class="rd-lt"><b id="rdsW">0%</b><i>most worn</i></div></div>
  <canvas id="rdsCv" class="rdlcv" role="img" aria-label="The hottest damper's oil over the stage so far, against its red line"></canvas><p class="hint rdscap" id="rdsCap"></p><ul class="rdlog" id="rdsLog" aria-live="polite"></ul>`;
  /* the checkpoint card sits in the control block, not the live card: on a phone the live card moves over the 3D view, where nothing takes a tap */
  if(!$("rdsCard")){const c=document.createElement("div");c.id="rdsCard";$("raidCtl").insertBefore(c,$("raidCtl").querySelector(".rdbtns"));}$("rdsCard").innerHTML="";}
function rdSkipBtn(){const b=$("raidSkip"),R=RS;if(!b||!R)return;b.style.display=R.phase==="cp"?"none":"";b.textContent=R.run.leg+1>=R.run.legs.length?"SKIP TO THE FINISH ▸▸":"SKIP TO THE CHECKPOINT ▸▸";}
/* drive the leg in the sim, a few pieces of ground a tick so the page keeps drawing; then its highlights */
function rdDriveLeg(){const R=RS;R.phase="drive";R.skip=false;$("rdsCard").innerHTML="";$("rdsCap").textContent="";rdSkipBtn();run.on=false;
  const step=()=>{if(RS!==R)return;const t0=performance.now();
    try{do SIM.raidAdvanceStage(R.s,R.run);while(R.run.status==="driving"&&!(R.gone!=null&&R.run.at>=R.gone)&&performance.now()-t0<14);}catch(e){console.error("[raid]",e);rdStop();toast("Something went wrong on the stage");return;}
    if(R.gone!=null&&R.run.at>=R.gone&&R.run.status==="driving")R.dead=true;
    const h=$("rdsHead");if(h)h.textContent=`Out on leg ${R.run.leg+1}… km ${rdKm(R.run.at)}`;
    if(R.run.status==="driving"&&!R.dead){R.timer=setTimeout(step,0);return;}
    rdPlayLeg();};
  R.timer=setTimeout(step,30);}
function rdPlayLeg(){const R=RS,run=R.run;R.legEnd=R.dead?R.gone:run.at;R.leg=run.leg;R.clips=SIM.raidLegHighlights(run.clips,run.leg,RAID_CLIPS_PER_LEG,[]).filter(c=>!R.dead||c.at<=R.gone);R.ci=-1;R.phase="play";rdSkipBtn();
  if(R.skip||!R.clips.length){rdEndLeg();return;}
  rdNextClip();R.raf=requestAnimationFrame(rdFrame);}
function rdNextClip(){const R=RS;R.ci++;const c=R.clips[R.ci];if(!c){rdEndLeg();return;}
  const p=c.poses,span=p[p.length-1].t-p[0].t;R.cid=++R.id;R.cStart=performance.now();R.ends0=null;R.endAt=0;R.cDur=1000*(c.broken?span/RAID_VIEW.slow:span)+(c.broken?RAID_BREAK_HOLD:0);
  const bk=c.broken,eased=R.run.stops.filter(st=>st.leg===R.leg&&st.at<=c.at).length,pace=SIM.raidEasedPace(R.run.paces[R.leg],Math.min(rdT().day.easeSteps,eased));
  $("rdsHead").textContent=`Leg ${R.leg+1} · km ${rdKm(c.at)} of ${rdKm(R.total)} · ${RAID_GROUND_W[c.ground]||""} · ${RAID_PACE_W[pace][0]}`;
  $("rdsCap").textContent=bk&&hasOwn(RAID_FAIL_W,bk.kind)?`Slow motion: ${RAID_FAIL_W[bk.kind].n.toLowerCase()}, ${bk.kind==="frame"?(bk.zone||"centre")+" of the frame":bk.kind==="fade"?"the hottest damper":RAID_CORNER[bk.corner]||"one corner"}.`
    :`Highlights from the stage, at true speed${R.run.weather&&SIM.raidWeatherOn(R.run.weather,c.at)?" · "+rdWxName(R.run.weather.kind).toLowerCase():""}${R.run.dark!==null&&c.at>=R.run.dark?" · night, lamps on":""}.`;
  if(bk)failFlash(220);}
function rdFrame(now){const R=RS;if(!R||R.phase!=="play")return;const c=R.clips[R.ci];if(!c)return;
  const p=c.poses,span=p[p.length-1].t-p[0].t,played=Math.min(span,(now-R.cStart)/1000*(c.broken?RAID_VIEW.slow:1));
  rdShow(Math.max(R.shown,c.at+played*c.speed),now);
  let st=null;if(ENGINE_VIS.setRaid)try{st=ENGINE_VIS.setRaid({on:true,stage:true,winter:rdWinter(R.s),ground:c.ground,cls:R.s.entry.build.cls,color:carPaint(),dims:R.dims,road:[c.road],lens:[c.road.length],lapLen:1e9,clip:p,clipId:R.cid,rate:c.broken?RAID_VIEW.slow:1,
    focus:c.broken?{corner:c.broken.corner,kind:c.broken.kind,zone:c.broken.zone||null}:null,coast:false,hot:null});}catch(e){st=null;}
  raidSnd(R.snd||(R.snd={}),st);
  const pz=p[Math.min(p.length-1,Math.floor(played*50))];run.on=true;run.load=0.45;run.rpm=raidRpm({lapSpeed:pz?pz.speed:c.speed});$("rpmLbl").textContent=Math.round(run.rpm/10)*10;
  let done=now-R.cStart>R.cDur+3000;   // never longer than this, whatever the view says
  if(st){if(c.broken){if(R.ends0==null)R.ends0=st.ends;if(!R.endAt&&st.ends>R.ends0)R.endAt=now+RAID_BREAK_HOLD;if(R.endAt&&now>=R.endAt)done=true;}else if(st.want&&now-R.cStart>400)done=true;}
  else if(now-R.cStart>=R.cDur)done=true;
  if(done){rdNextClip();if(R.phase!=="play")return;}
  R.raf=requestAnimationFrame(rdFrame);}
/* the card follows the stage to `upTo` metres: the numbers, the oil trace, and the log of what happened along the road */
function rdShow(upTo,now){const R=RS,run=R.run,tr=run.trace;R.shown=upTo;
  let i=0;const n=tr.distance.length;{let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi+1)>>1;if(tr.distance[m]<=upTo)lo=m;else hi=m-1;}i=lo;}
  const oil=tr.oil[i]-273.15,wear=tr.wear[i]*100,O=$("rdsO"),W=$("rdsW");
  $("rdsKm").textContent=rdKm(upTo);$("rdsLeg").textContent=Math.min(run.legs.length,(R.leg!=null?R.leg:run.leg)+1);
  if(O){O.textContent=raidN(oil);O.style.color=oil>=R.redC?"var(--crit)":oil>=R.warmC?"var(--warn)":"";}
  if(W){W.textContent=raidN(wear)+"%";W.style.color=wear>=100?"var(--crit)":wear>=50?"var(--warn)":"";}
  $("rdsFill").style.width=Math.min(100,100*upTo/R.total)+"%";$("testProg").style.width=Math.min(100,100*upTo/R.total)+"%";
  const due=[];
  while(R.logged<run.stops.length&&run.stops[R.logged].at<=upTo+1){const st=run.stops[R.logged++];due.push([st.at,`<li class="rd-hot">${rdStopTxt(st)}</li>`]);if(!R.quiet){buzz([40,30,60]);rdStopSnd(st);}}
  if(!R.dark&&run.dark!==null&&run.dark>0&&run.dark<=upTo+1){R.dark=true;due.push([run.dark,`<li class="rd-warm">km ${rdKm(run.dark,1)}: dark. Lamps on.</li>`]);}
  R.creaks=R.creaks||0;while(R.creaks<run.iceNotes.length&&run.iceNotes[R.creaks].at<=upTo+1){const n=run.iceNotes[R.creaks++];due.push([n.at,`<li class="rd-warm">${rdIceNote(n)}</li>`]);if(!R.quiet)sfx("icecreak");}
  const w=run.weather;if(!R.turned&&w&&SIM.raidWeatherOn(w,run.at)&&w.at<=upTo+1){R.turned=true;due.push([w.at,`<li class="rd-warm">km ${rdKm(w.at,1)}: ${rdWxName(w.kind).toLowerCase()} coming in. ${RAID_WX_W[w.kind][2]}</li>`]);}
  if(due.length){due.sort((a,b)=>a[0]-b[0]);const L=$("rdsLog");L.insertAdjacentHTML("beforeend",due.map(d=>d[1]).join(""));L.scrollTop=L.scrollHeight;}
  if(!now||now-R.hudT>120){R.hudT=now||0;const cv=$("rdsCv");if(cv&&i>0){const st=Math.max(1,Math.floor(i/240)),xs=[],ys=[];for(let k=0;k<=i;k+=st){xs.push(tr.distance[k]/1000);ys.push(tr.oil[k]-273.15);}
    raidPlot(cv,{xs,x0:0,x1:R.total/1000,lines:[{v:ys,col:"#d97757",w:2}],warm:R.warmC,limit:R.redC,small:true,marks:rdT().day.checkpoints.map(x=>({x:R.total*x/1000,t:""}))});}}}
/* what a stop sounds like as the card logs it (a break the view replays gets its clank from the view, raidSnd) */
function rdStopSnd(st){if(hasOwn(RAID_UNDER_W,st.kind))sfx("thunk");else if(st.kind==="ice")sfx("icecrack");else if(st.kind==="slide"){if(typeof foley==="function")foley("gravel");}
  else if(st.kind==="bogged"||st.kind==="hungUp")sfx("mudslap");else if(st.estimated)sfx("clank");}
/* the leg is over: catch the card up, then the checkpoint or the finish */
function rdEndLeg(){const R=RS;if(!R)return;cancelAnimationFrame(R.raf);R.quiet=true;rdShow(R.legEnd,0);R.quiet=false;run.on=false;
  if(R.dead)rdEngineOut();else if(R.run.status==="checkpoint")rdCheckpoint();else rdFinish();}
/* the engine let go: the raid is over (retired), with a lump of wear and a line in the log */
function rdEngineOut(){const R=RS,s=R.s,name=RAID_NAME[s.entry.raid][0],km=rdKm(R.gone);failFlash(400);buzz([80,60,160]);
  if(career()){addWear(1,rdHk()||undefined);logEvent(`The engine let go at km ${km} of day ${s.stage+1} of ${name}: retired`);}
  RDY.dead={raid:s.entry.raid,day:s.stage+1,km};rdKeep(null);RDY.view=null;RDY.picked.clear();rdStop();save();if(curTab==="events")evTabSet("setup",true);
  toast(`The engine let go at km ${km}: out of the raid`);}
function rdMostWorn(w){let best={part:"tire",index:0,damage:0};for(const part of ["tire","bottoming","axle","mount","frame"])w[part].forEach((f,index)=>{if(f.damage>best.damage)best={part,index,damage:f.damage};});return best;}
function rdCheckpoint(){const R=RS,run=R.run,n=run.leg+1,mine=run.time,field=[mine].concat(run.rivals.map(x=>x.splits[run.leg])).sort((a,b)=>a-b),pos=field.indexOf(mine)+1;
  R.phase="cp";rdSkipBtn();buzz([20,40,20]);RDY.cpPace=run.paces[run.leg];
  const oil=Math.max(...run.oil)-273.15,worst=rdMostWorn(run.wear),w=run.weather;let notes="";
  if(run.limped&&run.stops.filter(st=>st.leg===run.leg).length>=rdT().day.maxStopsPerLeg)notes+=`<p class="hint rd-hot">Too many stops: limped to the checkpoint.</p>`;
  if(w&&SIM.raidWeatherOn(w,run.at))notes+=`<p class="hint rd-warm">${rdWxName(w.kind)} since km ${rdKm(w.at)}. ${RAID_WX_W[w.kind][2]}</p>`;
  else if(w&&run.at<w.to){const f=SIM.raidForecastAt(w,run.at);notes+=`<p class="hint">Updated forecast: ${rdWxName(w.kind).toLowerCase()} now ${SIM.raidForecastWord(f.chance)} (${raidN(f.chance*100)}% chance, was ${raidN(w.chance*100)}%), between km ${rdKm(f.from)} and km ${rdKm(f.to)}.</p>`;}
  else if(w)notes+=`<p class="hint">The ${rdWxName(w.kind).toLowerCase()} in the forecast held off.</p>`;
  R.cpHtml=`<div class="rdcp"><b>Checkpoint ${n}</b><p class="rdcpt">On the clock: ${rdClock(mine)}. Running ${rdOrd(pos)} of ${field.length} in class here. Hottest oil ${raidN(oil)} °C (${oil<0?"cold and stiff":rdBandW(rdBand(oil,R.warmC,R.redC)).toLowerCase()}). ${worst.damage<0.005?"Nothing worn yet.":`Most worn: ${rdPartName(worst.part,worst.index).toLowerCase()} (${raidN(worst.damage*100)}%).`}</p>${notes}
    <div class="lbl"><span>Pace call · leg ${n+1}</span></div><div class="seg n3" id="rdsPace">${rdCpPaces()}</div><button class="btn pri" data-rdgo="1" style="width:100%;margin-top:8px">Drive on</button></div>`;
  $("rdsCard").innerHTML=R.cpHtml;scrollCtlIntoView("raidCtl");$("rdsHead").textContent=`Checkpoint ${n} · km ${rdKm(run.at)} of ${rdKm(R.total)}`;}
function rdCpPaces(){return rdT().paces.map(p=>`<button data-rdcp="${p}" class="${RDY.cpPace===p?"on":""}">${RAID_PACE_W[p][0]}</button>`).join("");}
$("raidCtl").addEventListener("click",e=>{const R=RS;if(!R)return;const p=e.target.closest("[data-rdcp]"),go=e.target.closest("[data-rdgo]");
  if(p&&R.phase==="cp"&&rdT().paces.includes(p.dataset.rdcp)){RDY.cpPace=p.dataset.rdcp;$("rdsPace").innerHTML=rdCpPaces();buzz(5);return;}
  if(go&&R.phase==="cp"){SIM.raidLeaveCheckpoint(R.run,RDY.cpPace);R.leg=R.run.leg;buzz(10);rdDriveLeg();}});
$("raidSkip").addEventListener("click",()=>{const R=RS;if(!R)return;if(R.phase==="drive")R.skip=true;else if(R.phase==="play"){R.ci=R.clips.length;rdEndLeg();}});
/* the stage is over: its record goes into the raid, then the results */
function rdFinish(){const R=RS;let late=R.run.late;try{SIM.raidFinishStage(R.s,R.run);}catch(e){console.error("[raid]",e);}
  const rec=R.s.results[R.s.results.length-1];if(rec&&!rec.stops.length&&!late)winFlash();
  if(career()&&rec){const pk={conserve:0.8,steady:1,push:1.4},p=rec.paces.reduce((a,x)=>a+(pk[x]||1),0)/Math.max(1,rec.paces.length),base=RAID_WEAR_DAY*p;
    const sump=(R.sump0+Math.max(0,Math.min(1,+R.s.under.sump||0)))/2,holes=rec.stops.filter(st=>st.kind==="sump").length,oil=base*RAID_SUMP_OIL*sump,hole=RAID_SUMP_HOLE*holes;
    addWear(+(base+oil+hole).toFixed(2),rdHk()||undefined);rdEwAdd(base+oil+hole);RDY.eng={day:R.s.results.length,base,oil,hole};}
  if(R.s.phase==="done")try{rdSettle(R.s);if(R.s.pay&&typeof crowdAfter==="function")crowdAfter("raid",{won:R.s.pay.place<=3});}catch(e){console.error("[raid]",e);}
  achCheck({type:"raidday",s:R.s});
  RDY.view="results";rdStop();if(curTab==="events")evTabSet("setup",true);}
/* back from the stage, whichever way it ended */
function rdStop(){const R=RS;if(R){clearTimeout(R.timer);cancelAnimationFrame(R.raf);}RS=null;
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("raidCtl").style.display="none";$("raidSpdB").style.display="";$("raidSkip").style.display="";$("raidSkip").textContent="SKIP ▸▸";if($("rdsCard"))$("rdsCard").innerHTML="";
  $("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRaid)ENGINE_VIS.setRaid({on:false});$("app").classList.remove("onstrip");}},1500);
  save();renderTest();}
/* ---------- Watch it for a raid team's round (raid plan step 8b, since 1.76.151.0) ----------
   The Team tab's Watch it (app/team-watch.js) opens the view (pcwOpen) and calls pcwRaidWatch once this file is in (LATE_FNS). The round
   kept only its recipe (pcwRaidRec, app/team-raid.js); it is made safe first (a save can hold anything), then the stage is driven again
   through the same sim, a few pieces of ground a tick, up to where a worn engine let go. Then up to PCW_RAID_CLIPS highlights a leg play
   in 3D (a clip that ends on a break in slow motion, as on a raid), and the result holds for PCW_RAID_HOLD ms. Watching moves nothing:
   no money, wear or records. */
const PCW_RAID_CLIPS=3,PCW_RAID_HOLD=3500;
function pcwRaidWatch(){const L=pcS().last;if(!pcwOk(L)||PCW||testing)return;const P=pcwOpen(L);try{pcwRaidGo(P);}catch(e){pcwFail(e);}}
/* the recipe, every id checked against the tables and every number kept in range; throws on one that can't be a raid */
function pcwRaidSafe(w){const T=rdT(),k=SIM.RAID_CLASSES.some(c=>c.id===w.cls)?w.cls:null,R=k&&typeof w.rid==="string"&&hasOwn(T.raids,w.rid)?T.raids[w.rid]:null;if(!R)throw new Error("not a raid round");
  const cl=(v,a,b)=>{v=+v;if(!isFinite(v))throw new Error("a number that isn't one");return Math.min(b,Math.max(a,v));},E=w.e&&typeof w.e==="object"?w.e:{};
  return{k,rid:w.rid,si:Math.max(0,Math.min(R.stages.length-1,Math.floor(cl(w.si,0,99)))),seed:Math.floor(cl(w.seed,0,2e9)),drv:hasOwn(RAID_DRV,w.drv)?w.drv:"veteran",pace:T.paces.includes(w.pace)?w.pace:"steady",
    b:raidSafeBuild(w.b,k),eng:{mass:cl(E.mass,1,20000),cost:0,power:cl(E.power,0,5e6),torque:cl(E.torque,0.3,3)},field:pcRaidFieldOf(w.f,k),gone:w.gone==null?null:cl(w.gone,0,1e7)};}
function pcwRaidGo(P){const w=pcwRaidSafe(P.w),state=SIM.raidEnterRaid(w.rid,w.b,w.drv,w.eng,{seed:w.seed,field:w.field});state.stage=w.si;
  const rr=SIM.raidStartStage(state,SIM.raidMorningTruck(state),w.pace),out=()=>w.gone!=null&&rr.at>=w.gone;
  Object.assign(P,{r:w,state,rr,total:SIM.raidStageKm(rr.spec)*1000,dims:raidViewDims({truck:rr.truck}),color:carPaint(),clips:[],ci:-1,cid:0,phase:"drive",hudT:0,timer:0,skip:false,dnf:false});
  pcwHudInit("km/h","leg","km");$("pcwN").innerHTML=pcwEv("",`${esc(RAID_NAME[w.rid][0])}, day ${w.si+1}: driving the stage again…`);
  const step=()=>{if(PCW!==P)return;const t0=performance.now();
    try{do{if(rr.status==="checkpoint")SIM.raidLeaveCheckpoint(rr,w.pace);else SIM.raidAdvanceStage(state,rr);}while(rr.status!=="finished"&&!out()&&performance.now()-t0<14);}catch(e){pcwFail(e);return;}
    $("pcwLap").textContent=rdKm(rr.at);
    if(rr.status!=="finished"&&!out()){P.timer=setTimeout(step,0);return;}
    P.dnf=rr.status!=="finished";
    for(let leg=0;leg<rr.legs.length;leg++)P.clips.push(...SIM.raidLegHighlights(rr.clips,leg,PCW_RAID_CLIPS,[]).filter(c=>!P.dnf||c.at<=w.gone));
    P.phase="play";pcwRaidNext(P);P.last=performance.now();requestAnimationFrame(pcwRaidStep);};
  P.timer=setTimeout(step,30);}
/* the clock at `at` metres into the stage, from the run's own clock marks */
function pcwRaidClock(rr,at){const A=rr.clock.at,T=rr.clock.time;let i=0;while(i<A.length-2&&A[i+1]<at)i++;const a0=A[i],a1=A[Math.min(A.length-1,i+1)];
  return a1>a0?T[i]+(T[Math.min(T.length-1,i+1)]-T[i])*Math.max(0,Math.min(1,(at-a0)/(a1-a0))):T[i];}
function pcwRaidNext(P){P.ci++;const c=P.clips[P.ci],now=performance.now();P.skip=false;
  if(!c){P.phase="end";P.endAt=now+PCW_RAID_HOLD;if(P.dnf)failFlash(300);else if(P.L.win){winFlash();buzz([30,40,30,40,90]);}return;}
  const p=c.poses,span=p[p.length-1].t-p[0].t;P.cid++;P.cStart=now;P.ends0=null;P.brkAt=0;P.cDur=1000*(c.broken?span/RAID_VIEW.slow:span)+(c.broken?RAID_BREAK_HOLD:0);if(c.broken)failFlash(220);}
function pcwRaidStep(){const P=PCW;if(!P||P.kind!=="raid"||P.phase==="drive")return;const now=performance.now(),dt=Math.min(0.1,(now-P.last)/1000);P.last=now;
  try{if(P.phase==="end"){run.on=false;const w=P.r;
      pcwHud(P,dt,true,0,String(P.dnf?Math.min(P.rr.legs.length,P.rr.leg+1):P.rr.legs.length),rdKm(P.dnf?w.gone:P.total),rdClock(P.rr.time),P.dnf?pcwEv("bad",`THE ENGINE LET GO · KM ${rdKm(w.gone)}`):pcwEv(P.L.win?"good":"",`FINISH · ${esc(String(P.L.txt||"").toUpperCase())}`));
      if(now>=P.endAt){pcwEnd();return;}requestAnimationFrame(pcwRaidStep);return;}
    if(P.skip){pcwRaidNext(P);requestAnimationFrame(pcwRaidStep);return;}
    const c=P.clips[P.ci],p=c.poses,span=p[p.length-1].t-p[0].t,played=Math.min(span,(now-P.cStart)/1000*(c.broken?RAID_VIEW.slow:1)),bk=c.broken;
    let st=null;if(ENGINE_VIS.setRaid)try{st=ENGINE_VIS.setRaid({on:true,stage:true,cls:P.r.k,color:P.color,dims:P.dims,road:[c.road],lens:[c.road.length],lapLen:1e9,clip:p,clipId:P.cid,rate:bk?RAID_VIEW.slow:1,
      focus:bk?{corner:bk.corner,kind:bk.kind,zone:bk.zone||null}:null,coast:false,hot:null});}catch(e){st=null;}
    raidSnd(P.snd||(P.snd={}),st);
    const pz=p[Math.min(p.length-1,Math.floor(played*50))],v=pz?pz.speed:c.speed,at=c.at+played*c.speed;run.on=true;run.load=0.45;run.rpm=raidRpm({lapSpeed:v});
    const msg=bk&&hasOwn(RAID_FAIL_W,bk.kind)?pcwEv("bad",`SLOW MOTION · ${esc(RAID_FAIL_W[bk.kind].n.toUpperCase())}`):`<div class="hl-c">${esc(RAID_GROUND_W[c.ground]||"Gravel")} · ${RAID_PACE_W[P.r.pace][0]} · round ${esc(String(P.L.round))}</div>`;
    pcwHud(P,dt,false,Math.round(v*3.6),String(c.leg+1),rdKm(at),rdClock(pcwRaidClock(P.rr,at)),msg);
    let done=now-P.cStart>P.cDur+3000;   // never longer than this, whatever the view says
    if(st){if(bk){if(P.ends0==null)P.ends0=st.ends;if(!P.brkAt&&st.ends>P.ends0)P.brkAt=now+RAID_BREAK_HOLD;if(P.brkAt&&now>=P.brkAt)done=true;}else if(st.want&&now-P.cStart>400)done=true;}
    else if(now-P.cStart>=P.cDur)done=true;
    if(done)pcwRaidNext(P);}catch(e){pcwFail(e);return;}
  requestAnimationFrame(pcwRaidStep);}
