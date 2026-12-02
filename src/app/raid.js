/* ===================== JACKPINE 500: the rally raid's test track (name picked by Kelbo, 2 December 2026) =====================
   A rally-raid truck round your own engine, from Bump Stop's sim (sim/raid*.js; the ride, the wear and the rigs come in
   sim-late.js). This file is the setup screen (class, the truck's parts, each axle's settings, the load), the break report,
   the chart and the records. The run itself, with its live card, is app/raid-run.js (app-late.js).
   What is kept in the save: S.env.raidCls (the class), S.env.raidB (one build per class: parts by slot, front and rear
   settings, the load), S.env.raidSpd (playback speed) and S.env.raidMode ("track", the washboard ladder, or "raid"). A save
   can come from anyone, so raidEnvFix rebuilds every build through raidSafeBuild before anything reads it, and every word on
   the report comes from the tables here, looked up by id.
   Raid plan steps 6b and 7: the raids themselves (the raid in progress, its fees, prizes and records) are app/raid-day.js (app-late.js). While a raid is on,
   its class and parts are locked here too (raidDayLock): the settings and the load can still change each morning. */
let RD=null;   // the run going on (app/raid-run.js)
const RAID_FEE=150;   // career: a day on the test track
/* career raids (raid plan step 7; app/raid-day.js runs them). How big each raid is sets its entry fee, its prize money and the
   rep it takes to enter (Bump Stop's tiers, data/career.ts, 2 December 2026, in PEW's rep). Money is a light 4x4's, times
   RAID_MONEY for the class (the same numbers as RAID_CLASS_MONEY in sim/raid-days.js). A raid is one week of the career
   (Kelbo, 2 December 2026): Close week waits until it ends, and the same raid runs again RAID_GAP weeks after you entered it. */
const RAID_TIER_OF={summerSprint:"regional",midsummerSprint:"regional",summerRaid:"regional",nationalRaid:"national",autumnRaid:"national",longOne:"long",winterSprint:"regional",winterRaid:"national"};
const RAID_TIERS={regional:{n:"Regional",fee:1000,prizes:[10000,7000,5000],rep:0,driverFee:0.6,repFor:[2,5,8]},   // repFor: finishing, a podium, a win
  national:{n:"National",fee:3000,prizes:[20000,13000,8500,4500],rep:60,driverFee:1,repFor:[3,7,12]},
  long:{n:"The big one",fee:7000,prizes:[50000,30000,18000,9000,4500],rep:120,driverFee:2,repFor:[5,12,20]}};
const RAID_MONEY={light4x4:1,heavy:3.5,sxs:0.6};
const RAID_CLS_REP={light4x4:0,sxs:10,heavy:40};   // the rep it takes to enter a raid in each class (the test track is open to every class)
const RAID_DRV_TERMS={mechanic:[1200,0],veteran:[2000,0],charger:[2400,10],gravelAce:[3200,30]};   // a hired driver's fee for a regional raid in a light 4x4, and the rep they want
const RAID_SPARE_PRICE={tire:300,shock:500,cv:400};   // spares used on a raid are bought again afterwards (light 4x4, times RAID_MONEY)
const RAID_GAP=4;
const raidCash=(v,k)=>Math.round(v*(RAID_MONEY[k]||1)/10)*10;
/* the raids', the teams' and the days' names (PEW's own; Kelbo said yes on 2 December 2026): here in the page, since the raid team
   series (app/team-raid.js) names its stages and rivals too */
const RAID_NAME={summerSprint:["Deadfall Sprint","Three short summer stages on logging roads, rock and an old burn. Where a new truck proves itself."],
  summerRaid:["Jackpine Classic","Five long summer days: eskers, rock country and hot haul roads. Damage piles up."],
  midsummerSprint:["Midsummer Dash","Three hot, quick days on eskers, fast gravel and the mine roads."],
  nationalRaid:["Treeline Crossing","Seven days across the middle of the north. The works teams turn up for this one."],
  autumnRaid:["Northern Lights Run","Five cold days at the end of the season, as the nights draw in: each day gets dark sooner, and the last runs all night."],
  longOne:["The Long Portage","Two weeks across the whole north, end to end, with a rest day halfway. Win it once and they remember your name."],
  winterSprint:["Freeze-Up Sprint","Three early-winter days at about -25 °C: ice roads over the lakes while the ice is still thin, and frost-heaved forest roads. Fit studded tyres."],
  winterRaid:["Ice Road Classic","Four late-winter days on thicker ice but longer lakes, out to the wind-scoured tundra. Studs, and a light truck if it's a heavy one."]};
const RAID_TEAM={brannigan:"Fireweed Racing",highbank:"Pine Marten Motorsport",privateer:"Privateer",hardpan:"Bull Moose Haulage",jackrabbit:"Whisky Jack Racing"};
const RAID_TAG={loggingRoads:"Logging roads",rockCountry:"Rock country",oldBurn:"The old burn",eskers:"Eskers and washboard",haulRoads:"Hot haul roads",minesRoad:"The mine roads",longGravel:"Long fast gravel",
  iceRoads:"Ice roads over the lakes",frostHeaves:"Frost-heaved forest roads",bigLake:"Across the big lake",tundra:"Wind-scoured tundra"};
const RAID_VENUE="Jackpine test track",RAID_SEED=41,RAID_AIR=293.15;   // the same ground every run, so a change shows; 20 °C
const RAID_SLOT_N={frame:"Frame",frontSusp:"Front suspension",rearSusp:"Rear suspension",dampers:"Dampers",bumpStops:"Bump stops",antiRoll:"Anti-roll bars",axles:"Axles and CVs",wheels:"Wheels",tires:"Tyres",protection:"Protection",recovery:"Recovery kit"};
/* each axle's settings: [key, words, unit, SI to screen, digits]. The clicks only show when the fitted dampers have that adjuster */
const RAID_SET=[["springRate","Spring rate"," N/mm",v=>v/1000,0],["preload","Preload (lifts the truck)"," mm",v=>v*1000,0],["bumpStop","Bump stop length"," mm",v=>v*1000,0],["droopLimit","Limit strap (droop)"," mm",v=>v*1000,0],
  ["tirePressure","Tyre pressure"," kPa",v=>v/1000,0],["compLow","Low-speed compression"," clicks",v=>v,0],["compHigh","High-speed compression"," clicks",v=>v,0],["rebound","Rebound"," clicks",v=>v,0],["antiRoll","Anti-roll bar"," steps",v=>v,0]];
const RAID_CORNER=["front left","front right","rear left","rear right"];
/* the six ways a truck breaks, in words (Bump Stop's strings) */
const RAID_FAIL_W={
  fade:{n:"Damper fade",why:"The oil got too hot, so the damper stopped damping and the wheel started to skip.",tr:"Oil temperature crossing the red line, then wheel travel going wild."},
  bottoming:{n:"Bottomed out",why:"The spring and bump stop ran out of travel and the wheel hit metal to metal.",tr:"Wheel travel hitting the stop, with a spike in load."},
  mount:{n:"Cracked mount",why:"Hit after hit wore out a shock and spring mount until it cracked.",tr:"The mount's damage filling up over the laps."},
  axle:{n:"Snapped axle",why:"Too much torque through the axle or CV joint, worse at a steep angle or landing on a spinning wheel.",tr:"Joint angle and torque at the moment it let go."},
  tire:{n:"Cut tyre",why:"The tyre squashed onto a sharp rock and the casing gave.",tr:"How far the tyre squashed, and how sharp the hit was."},
  frame:{n:"Cracked frame",why:"The frame flexed one time too many and a crack opened.",tr:"The damage along the frame."}};
/* the fixes, by failure and target (RAID_FAILURES lists the targets); a bump-stop fix means opposite things for bottoming and a mount */
const RAID_FIX_W={damperSize:"Bigger dampers, or remote reservoirs",compression:"Fewer clicks of compression",lessRebound:"Fewer clicks of rebound (softer)",pace:"A slower pace: you'll call the pace in the raids",
  springRate:"Stiffer springs",spoolValve:"Spool-valve dampers: they firm up near the end of the travel",bumpStops:"Longer or hydraulic bump stops","mount:bumpStops":"Softer bump stops",rideHeight:"More ride height (preload)",
  mounts:"Stronger mounts (the suspension part)",limitStraps:"Shorter limit straps (less droop)",axles:"Stronger axles or CVs",tirePressure:"More tyre pressure",tireCasing:"A tougher casing",beadlocks:"Beadlocks",frame:"A stiffer frame",gussets:"Gussets"};
/* the break trace's channels: [words, unit] */
const RAID_CH_W={oilTemp:["Oil temperature","°C"],travel:["Wheel travel","cm"],load:["Strut load","kN"],hardStop:["Hard-stop force","kN"],tireSquash:["Tyre squash","cm"],edge:["Sharpness under the tyre","%"],
  jointAngle:["Joint angle","°"],jointTorque:["Torque","kN·m"],strengthUse:["Strength in use","%"],mountDamage:["Mount damage","%"],axleDamage:["Axle damage","%"],tireDamage:["Casing damage","%"],
  frameDamageFront:["Frame front damage","%"],frameDamageCentre:["Frame centre damage","%"],frameDamageRear:["Frame rear damage","%"],frameTwist:["Frame twist","kN·m"],frameFront:["Front crossmember load","kN"],frameRear:["Rear crossmember load","kN"]};
let raidChOn=0;   // which of the break's channels the chart shows
const raidN=(x,d)=>{const v=+x;return isFinite(v)?v.toFixed(d||0):"—";};   // a number from a result (it may come from a save): digits only
const raidKmh=x=>raidN(x,0);
function raidClsOf(k){return SIM.RAID_CLASSES.find(c=>c.id===k)||SIM.RAID_CLASSES[0];}
/* one class's build, made safe: the stock build, then whatever in `raw` names a real part that fits and real numbers;
   then the sim's own tidy pulls every setting onto its range and steps. Unknown slots, parts and keys are left behind. */
function raidSafeBuild(raw,cls){const b=SIM.raidStockBuild(cls),o=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
  const P=o.parts&&typeof o.parts==="object"?o.parts:{};
  for(const s of SIM.RAID_SLOTS){const id=hasOwn(P,s)?P[s]:null,p=typeof id==="string"?SIM.raidFindPart(id):null;if(p&&p.slot===s&&SIM.raidFitsClass(p,cls))b.parts[s]=id;}
  for(const a of ["front","rear"]){const A=o[a]&&typeof o[a]==="object"?o[a]:{};
    for(const k of Object.keys(b[a])){const v=hasOwn(A,k)?A[k]:null;if(typeof v==="number"&&isFinite(v))b[a][k]=v;}}
  if(o.load&&typeof o.load==="object"&&!Array.isArray(o.load))b.load={tools:o.load.tools,fuel:o.load.fuel};
  return SIM.raidTidyBuild(b);}
/* the class, a safe build for every class kept, the playback speed */
function raidEnvFix(){const e=S.env,ids=SIM.RAID_CLASSES.map(c=>c.id);if(!ids.includes(e.raidCls))e.raidCls=ids[0];
  const raw=e.raidB&&typeof e.raidB==="object"&&!Array.isArray(e.raidB)?e.raidB:{},B={};
  for(const id of ids)if(hasOwn(raw,id))B[id]=raidSafeBuild(raw[id],id);
  const L=raidLockNow();if(L){e.raidCls=L.cls;B[L.cls]=SIM.raidTidyBuild(Object.assign({},B[L.cls]||SIM.raidStockBuild(L.cls),{parts:Object.assign({},L.parts)}));}   // a raid is on: its truck
  if(!B[e.raidCls])B[e.raidCls]=SIM.raidStockBuild(e.raidCls);
  e.raidB=B;if(![1,2,4,8].includes(+e.raidSpd))e.raidSpd=2;if(e.raidMode!=="raid")e.raidMode="track";return e.raidCls;}
/* the raid in progress, if any: { cls, parts, name } (app/raid-day.js, once app-late.js is in) */
function raidLockNow(){return typeof raidDayLock==="function"?raidDayLock():null;}
const RAID_LOCK_T="Locked for the raid: retire from it (on Raids) to change the class or the parts";
/* your engine in this class's truck: { eng, truck, probs }. res: a simulate result for the engine (the setup screen uses `quick`) */
function raidTruckFor(k,res){const eng=SIM.raidEngineFit(k,res),truck=SIM.raidBuildTruck(S.env.raidB[k],eng);return{eng,truck,probs:SIM.raidCheckBuild(truck.build,eng,{})};}
function raidProbTxt(p,k){const c=raidClsOf(k);
  return p.kind==="tooHeavy"?`${Math.round(p.by).toLocaleString("en-CA")} kg too heavy for the ${c.name.toLowerCase()} class (${c.maxMass.toLocaleString("en-CA")} kg at most)`
    :p.kind==="tooLight"?`${Math.round(p.by).toLocaleString("en-CA")} kg too light for the ${c.name.toLowerCase()} class (${c.minMass.toLocaleString("en-CA")} kg at least)`:"over budget";}
const raidHp=w=>Math.round(w/745.7);
/* the Run button: certified (career), and a truck that is inside its class with this engine */
function raidGate(){if(career()&&!evCert()){toast("Certify this engine on the dyno first");return true;}
  const k=raidEnvFix();if(!quick)return false;try{const T=raidTruckFor(k,quick);if(T.probs.length){toast("Can't run: "+raidProbTxt(T.probs[0],k));return true;}}catch(e){}return false;}
/* where you stand: the best run per class (most laps lasted, then the fastest lap reached) */
function raidBest(k){const b=recBucket("raid")[k];return b&&typeof b==="object"&&isFinite(+b.laps)?b:null;}
function raidHint(){if(S.env.raidMode==="raid")return `<b>Jackpine 500 raids</b> · a few days of long stages in the jack pines. Your driver drives; you call the pace at each checkpoint and pick the jobs at each night's bivouac. Whatever is left worn carries into the next day.${career()?` In the career a raid takes the week: entry from ${fmt$(raidCash(RAID_TIERS.regional.fee,"sxs"))}, prizes for the top three to five, and bigger raids and classes open with rep.`:""}`;
  return `<b>${RAID_VENUE}</b> · a rally-raid truck built round your engine. The washboard ladder runs 600 m of washboard and 1.2 km of rough gravel, 5 km/h faster every lap from 40 km/h, until something gives. The report says what broke, why, and where to fix it. Then take the truck on a raid (Raids, above).`;}
/* the Run button's words: the ladder, or the raid's next step (app/raid-day.js) */
function raidRunLabel(){if(S.env.raidMode!=="raid")return "Onto the ladder · Jackpine 500";return typeof raidDayLabel==="function"?raidDayLabel():"Raids · loading…";}
/* the two halves of the event: the test track (the washboard ladder) and the raids */
function raidModeHtml(){const m=S.env.raidMode;return `<div class="seg n2"><button data-rdk="mode" data-rdv="track" class="${m!=="raid"?"on":""}">Test track<small>the washboard ladder</small></button><button data-rdk="mode" data-rdv="raid" class="${m==="raid"?"on":""}">Raids<small>days of long stages</small></button></div>`;}
/* the setup screen: the test track or the raids; the test track has the class, what your engine makes of the truck, the parts,
   each axle, the load, playback */
function raidEnvHtml(){raidEnvFix();if(S.env.raidMode==="raid")return raidModeHtml()+(typeof raidDayHtml==="function"?raidDayHtml():`<p class="hint">Loading the raids…</p>`);
  const e=S.env,k=raidEnvFix(),c=raidClsOf(k),b=e.raidB[k],q=quick&&quick.rpms?quick:null,best=raidBest(k),L=raidLockNow();
  let T=null;if(q)try{T=raidTruckFor(k,q);}catch(err){}
  const rig=SIM.RAID_RIGS.washboardLadder;
  let h=raidModeHtml()+`<div class="saltcls"><div><span>The ladder</span><b>${rig.maxLaps} laps</b><small>${Math.round(rig.startSpeed*3.6)} km/h, +${Math.round(rig.speedStep*3.6)} a lap</small></div><div><span>Your best</span><b>${best?(best.kind?"lap "+raidN(best.laps):"all "+raidN(best.laps)):"—"}</b><small>${best?raidKmh(best.kmh)+" km/h"+(best.kind&&hasOwn(RAID_FAIL_W,best.kind)?" · "+RAID_FAIL_W[best.kind].n.toLowerCase():" · nothing broke"):"no run yet"}</small></div><div><span>The truck</span><b>${T?Math.round(T.truck.mass).toLocaleString("en-CA")+" kg":"…"}</b><small>${T?raidHp(T.eng.power)+" hp · "+Math.round(100*T.truck.balance.front)+"% front":"your engine"}</small></div></div>`;
  h+=`<div class="lbl"><span>Class</span></div><div class="seg wide">${SIM.RAID_CLASSES.map(x=>`<button data-rdk="cls" data-rdv="${x.id}" class="${k===x.id?"on":""}">${x.name}<small>${x.minMass.toLocaleString("en-CA")}–${x.maxMass.toLocaleString("en-CA")} kg</small></button>`).join("")}</div>`;
  if(T){const pr=T.probs[0];h+=`<p class="hint">${c.info} Your engine goes in at ${Math.round(T.eng.mass)} kg and ${raidHp(T.eng.power)} hp${T.eng.torque!==1?`, with ${T.eng.torque>1?"more":"less"} pull than the class's test mule (×${T.eng.torque.toFixed(2)} at the wheels)`:""}. ${pr?`<b class="rdbad">Too ${pr.kind==="tooLight"?"light":"heavy"} to run: ${raidProbTxt(pr,k)}.</b> ${pr.kind==="tooHeavy"?"A lighter engine, a lighter class part, or less fuel.":"A heavier class, or more fuel and kit."}`:`The truck weighs in at ${Math.round(T.truck.mass).toLocaleString("en-CA")} kg: inside the class.`}</p>`;}
  h+=`<div class="lbl"><span>The truck</span></div>`;if(L)h+=`<p class="hint" style="margin-top:0"><b>Locked for the ${esc(L.name)}</b>: the class and the parts stay as entered until the raid ends. The settings and the load can still change.</p>`;
  for(const s of SIM.RAID_SLOTS){const ps=SIM.raidPartsFor(k,s),cur=SIM.raidFindPart(b.parts[s]);
    h+=`<details class="rdslot" data-rdslot="${s}"${RAID_OPEN.has(s)?" open":""}><summary><span>${RAID_SLOT_N[s]}</span><b>${cur?esc(cur.name):"—"}</b></summary><div class="seg wide">${ps.map(p=>`<button data-rdk="part" data-rds="${s}" data-rdv="${p.id}" class="${b.parts[s]===p.id?"on":""}">${esc(p.name)}<small>${p.mass&&p.mass[k]!=null?p.mass[k]+" kg":""}</small></button>`).join("")}</div>${cur?`<p class="hint">${esc(cur.info)}</p>`:""}</details>`;}
  h+=raidTuneHtml(k,b);
  h+=`<div class="lbl"><span>Playback</span></div><div class="seg n4">${[1,2,4,8].map(v=>`<button data-rdk="spd" data-rdv="${v}" class="${+e.raidSpd===v?"on":""}">${v}×<small>${v===1?"watch it":v===2?"steady":v===4?"quick":"quicker"}</small></button>`).join("")}</div>`;
  h+=`<p class="hint">The same washboard and gravel every run, so a change you make shows on the next one. A part change can move the weight: the class's window counts the whole truck, your engine too.</p>`;
  return h;}
/* each axle's settings, the fuel and where the tools ride: the test track's and each raid morning's */
function raidTuneHtml(k,b){let h=`<div class="lbl"><span>Tune</span></div>`;
  const damp=SIM.raidFindPart(b.parts.dampers),bars=SIM.raidFindPart(b.parts.antiRoll),kit=SIM.RAID_KITS[k],rg=kit.ranges;
  for(const a of ["front","rear"]){const A=b[a];
    h+=`<details class="rdaxle" data-rdend="${a}"${RAID_OPEN.has(a)?" open":""}><summary><span>${a==="front"?"Front axle":"Rear axle"}</span><b>${Math.round(A.springRate/1000)} N/mm · ${Math.round(A.tirePressure/1000)} kPa</b></summary>`;
    for(const [key,words,unit,sc,dg] of RAID_SET){let mn,mx,st;
      if(key==="compLow"||key==="compHigh"||key==="rebound"){const n=damp?damp.clicks[key]:0;if(!n)continue;mn=-n;mx=n;st=1;}
      else if(key==="antiRoll"){if(!bars||!bars.adjustable)continue;mn=-SIM.RAID_TUNE.antiRollPositions;mx=-mn;st=1;}
      else{const r=key==="tirePressure"?{min:SIM.raidMinPressure(b),max:rg.tirePressure.max,step:rg.tirePressure.step}:rg[key];mn=sc(r.min);mx=sc(r.max);st=sc(r.step);}
      const v=+sc(A[key]).toFixed(3),id=a+"."+key,shown=(v>0&&mx===-mn?"+":"")+v.toFixed(dg);
      h+=`<div class="env"><div class="lbl"><span>${words}</span><b id="rdt-${a}-${key}">${shown}${unit}</b></div><div class="srow"><button class="nud" data-rdnud="-1" data-rdt="${id}" aria-label="Less ${words.toLowerCase()}">−</button><input type="range" data-rdt="${id}" min="${+mn.toFixed(3)}" max="${+mx.toFixed(3)}" step="${+st.toFixed(3)}" value="${v}" aria-label="${words}"><button class="nud" data-rdnud="1" data-rdt="${id}" aria-label="More ${words.toLowerCase()}">+</button></div></div>`;}
    h+=`</details>`;}
  const ld=b.load||SIM.RAID_STOCK_LOAD;
  h+=`<div class="lbl"><span>Fuel</span></div><div class="seg n4">${SIM.RAID_FUEL_STEPS.map(f=>`<button data-rdk="fuel" data-rdv="${f}" class="${ld.fuel===f?"on":""}">${f===1?"Full":f===0.5?"Half":f*4+"/4"}<small>${Math.round(SIM.raidFuelMass(k,f))} kg</small></button>`).join("")}</div>`;
  h+=`<div class="lbl"><span>Tools and spares</span><b>${Math.round(SIM.RAID_CLASS_LOAD[k].tools)} kg</b></div><div class="rdspots">${SIM.RAID_SPOT_IDS.map(id=>`<button data-rdk="tools" data-rdv="${id}" class="${ld.tools===id?"on":""}" aria-label="Tools ${id.replace("-"," ")}">${ld.tools===id?"■":""}</button>`).join("")}</div><p class="hint">Where the tools ride, seen from above with the nose up the screen: weight up front loads the front springs, off to one side leans the truck.</p>`;
  return h;}
const RAID_OPEN=new Set();   // the part and axle folds left open, so a redraw keeps them
function raidBuildNow(){raidEnvFix();return S.env.raidB[S.env.raidCls];}
function raidSetChanged(){const sc=$("panel").scrollTop;renderEnv();$("panel").scrollTop=sc;save();}
$("envBox").addEventListener("toggle",e=>{const d=e.target;if(!d.matches||!d.matches("details.rdslot,details.rdaxle"))return;const id=d.dataset.rdslot||d.dataset.rdend;if(d.open)RAID_OPEN.add(id);else RAID_OPEN.delete(id);},true);
$("envBox").addEventListener("click",e=>{const btn=e.target.closest("[data-rdk]");if(!btn||S.env.testType!=="raid")return;if(testing){toast("Let the run finish first");return;}
  const k=btn.dataset.rdk,v=btn.dataset.rdv;raidEnvFix();const b=S.env.raidB[S.env.raidCls];
  if((k==="cls"||k==="part")&&raidLockNow()){toast(RAID_LOCK_T);return;}
  if(k==="mode"){S.env.raidMode=v==="raid"?"raid":"track";buzz(6);save();renderTest();return;}
  if(k==="cls"){if(!SIM.RAID_CLASSES.some(c=>c.id===v))return;S.env.raidCls=v;raidEnvFix();}
  else if(k==="part"){const s=btn.dataset.rds,p=SIM.raidFindPart(v);if(!p||p.slot!==s||!SIM.raidFitsClass(p,S.env.raidCls))return;b.parts[s]=v;S.env.raidB[S.env.raidCls]=SIM.raidTidyBuild(b);}
  else if(k==="fuel"){b.load=SIM.raidTidyLoad({tools:(b.load||SIM.RAID_STOCK_LOAD).tools,fuel:+v});}
  else if(k==="tools"){b.load=SIM.raidTidyLoad({tools:v,fuel:(b.load||SIM.RAID_STOCK_LOAD).fuel});}
  else if(k==="spd"){S.env.raidSpd=+v;if(RD&&!RD.finished)RD.speed=+v;}
  buzz(6);raidSetChanged();});
/* the axle sliders: the screen's value back to SI, then the sim's tidy snaps it onto its steps */
function raidSetVal(id,shown){const [a,key]=id.split("."),row=RAID_SET.find(x=>x[0]===key);if(!row||(a!=="front"&&a!=="rear"))return;
  const b=raidBuildNow(),unit=row[3](1);b[a][key]=shown/unit;S.env.raidB[S.env.raidCls]=SIM.raidTidyBuild(b);
  const nb=S.env.raidB[S.env.raidCls][a][key],lab=$("rdt-"+a+"-"+key),v=+row[3](nb).toFixed(3);
  if(lab)lab.textContent=(v>0&&(key==="compLow"||key==="compHigh"||key==="rebound"||key==="antiRoll")?"+":"")+v.toFixed(row[4])+row[2];return v;}
$("envBox").addEventListener("input",e=>{const r=e.target;if(!r.dataset||!r.dataset.rdt||r.type!=="range"||testing)return;raidSetVal(r.dataset.rdt,parseFloat(r.value));});
$("envBox").addEventListener("change",e=>{const r=e.target;if(!r.dataset||!r.dataset.rdt||testing)return;raidSetChanged();});
$("envBox").addEventListener("click",e=>{const n=e.target.closest("[data-rdnud]");if(!n||testing)return;const id=n.dataset.rdt,r=document.querySelector(`input[data-rdt="${id}"]`);if(!r)return;
  const v=Math.min(+r.max,Math.max(+r.min,+r.value+(+n.dataset.rdnud)*(+r.step)));raidSetVal(id,v);buzz(4);raidSetChanged();});
/* a fix on the report: open the part or the slider it names on the setup screen */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rdfix]");if(!b)return;const [kind,x,y]=b.dataset.rdfix.split(":");
  if(kind==="slot"&&SIM.RAID_SLOTS.includes(x))RAID_OPEN.add(x);else if(kind==="set"&&(x==="front"||x==="rear"))RAID_OPEN.add(x);else return;
  renderEnv();if(curTab==="events")evTabSet("setup",true);requestAnimationFrame(()=>{const inp=document.querySelector(`input[data-rdt="${x}.${y}"]`),el=kind==="slot"?document.querySelector(`details[data-rdslot="${x}"]`):inp&&inp.closest(".env");
    if(!el)return;el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});el.classList.remove("rdjump");void el.offsetWidth;el.classList.add("rdjump");setTimeout(()=>el.classList.remove("rdjump"),2400);});});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rdch]");if(!b)return;raidChOn=+b.dataset.rdch||0;document.querySelectorAll("[data-rdch]").forEach(x=>x.classList.toggle("on",x===b));const l=lastForChart();if(l&&l.raid)drawRaidTrace(l.raid);});
/* the report's top: what broke, where, on which lap and at what speed */
function raidVerdict(res){const r=res.raid,bk=r.broken,cn=esc(raidClsOf(r.cls).name.toLowerCase());
  const stats=`<div class="vstats"><div><b>${raidN(r.laps)}</b><span>lap${+r.laps===1?"":"s"} of ${raidN(r.maxLaps)}</span></div><div><b>${raidKmh(r.topKmh)}</b><span>top km/h</span></div><div><b>${raidN(r.mass)}</b><span>kg</span></div><div><b>${raidN(r.hp)}</b><span>hp</span></div><div><b>${raidN(r.hotC)}</b><span>hottest oil °C</span></div><div><b>${raidN(r.bottoms)}</b><span>bottom-out${+r.bottoms===1?"":"s"}</span></div></div>`;
  if(bk&&hasOwn(RAID_FAIL_W,bk.kind)){const W=RAID_FAIL_W[bk.kind],where=bk.kind==="frame"?(["front","centre","rear"].includes(bk.zone)?bk.zone+" of the frame":"the frame"):RAID_CORNER[+bk.corner]||"one corner";
    return `<div class="verdict fail"><div style="flex:1"><div class="big">${W.n} · ${where}</div><p>Lap ${raidN(bk.lap)} at ${raidKmh(bk.kmh)} km/h, in the ${cn}. ${W.why}${r.pb?` · <b>Your best in this class</b>`:""}</p>${stats}</div></div>`;}
  return `<div class="verdict pass"><div style="flex:1"><div class="big">All ${raidN(r.laps)} laps · nothing broke</div><p>Up to ${raidKmh(r.topKmh)} km/h in the ${cn} without breaking. The washboard ladder has nothing left to find: this truck is ready for rougher ground.</p>${stats}</div></div>`;}
/* the report's sheet: what the trace shows, where to fix it, against the last run, lap by lap */
function raidSheet(res){const r=res.raid,bk=r.broken,W=bk&&hasOwn(RAID_FAIL_W,bk.kind)?RAID_FAIL_W[bk.kind]:null;let h=`<div class="sec"><h2>Break report</h2>`;
  const ch=r.trace&&Array.isArray(r.trace.ch)?r.trace.ch.filter(c=>c&&hasOwn(RAID_CH_W,c.id)):[];
  if(W){h+=`<p class="hint" style="margin-top:0"><b>The trace</b> · the last 3 seconds before it let go: ${W.tr.charAt(0).toLowerCase()+W.tr.slice(1)}</p>`;
    h+=`<canvas id="rdTr" class="rdtr" role="img" aria-label="The last 3 seconds before the break, against the limit"></canvas>`;
    if(ch.length>1)h+=`<div class="seg n4 rdch">${ch.map((c,i)=>`<button data-rdch="${i}" class="${i===Math.min(raidChOn,ch.length-1)?"on":""}">${RAID_CH_W[c.id][0]}<small>${RAID_CH_W[c.id][1]}</small></button>`).join("")}</div>`;}
  const fx=Array.isArray(r.fixes)?r.fixes.filter(f=>f&&typeof f.t==="string"&&(hasOwn(RAID_FIX_W,f.t)||hasOwn(RAID_FIX_W,(bk&&bk.kind)+":"+f.t))).slice(0,3):[];
  if(fx.length){h+=`<div class="lbl"><span>Where to fix it</span></div><div class="rdfixes">${fx.map(f=>{const w=RAID_FIX_W[(bk&&bk.kind)+":"+f.t]||RAID_FIX_W[f.t],j=raidJumpOk(f.j);
    return j?`<button class="btn sm ghost" data-rdfix="${j}">${w}<small>${raidJumpTxt(j)}</small></button>`:`<p class="hint">${w}</p>`;}).join("")}</div>`;}
  const was=r.was;if(was&&isFinite(+was.laps)){const d=(+r.laps)-(+was.laps),wb=was.kind&&hasOwn(RAID_FAIL_W,was.kind)?RAID_FAIL_W[was.kind].n.toLowerCase():null;
    h+=`<p class="hint"><b>${d>0?"Better":d<0?"Worse":"Same"}</b> · last run: ${wb?`${wb} on lap ${raidN(was.laps)}`:`lasted all ${raidN(was.laps)} laps`}. ${d>0?`This one went ${d} lap${d===1?"":"s"} further.`:d<0?`This one broke ${-d} lap${d===-1?"":"s"} sooner.`:bk?"This one broke on the same lap.":""}</p>`;}
  const rows=Array.isArray(r.lapRows)?r.lapRows.slice(-16):[];
  if(rows.length)h+=`<div class="rtop rdlaps"><span>Lap by lap</span>${rows.map(l=>`<div><b>${raidN(l.lap)}</b><span>${raidKmh(l.kmh)} km/h</span><span style="color:${+l.oil>=+r.redC?"var(--crit)":+l.oil>=+r.warmC?"var(--warn)":""}">${raidN(l.oil)} °C</span><span>${+l.bot?raidN(l.bot)+" bottom-out"+(+l.bot===1?"":"s"):""}</span><span>${raidN(l.dmg)}% worn</span></div>`).join("")}</div>`;
  return h+`</div>`;}
/* a fix's jump, checked: "slot:<slot>" or "set:<end>:<setting>" */
function raidJumpOk(j){if(typeof j!=="string")return null;const [k,x,y]=j.split(":");
  if(k==="slot"&&SIM.RAID_SLOTS.includes(x))return "slot:"+x;if(k==="set"&&(x==="front"||x==="rear")&&RAID_SET.some(s=>s[0]===y))return `set:${x}:${y}`;return null;}
function raidJumpTxt(j){const [k,x,y]=j.split(":");return k==="slot"?`Goes to the ${RAID_SLOT_N[x].toLowerCase()} part`:`Goes to the ${x} axle's ${RAID_SET.find(s=>s[0]===y)[1].toLowerCase()} slider`;}
/* a line chart: x from x0 to x1; lines [{v (one per x), col, w, dash}]; warm and limit as dashed level lines */
function raidPlot(cv,o){const css=getComputedStyle(document.documentElement),INK=css.getPropertyValue("--ink").trim()||"#edeae1",soft=INK.startsWith("#1")?"rgba(20,20,19,.45)":"rgba(237,234,225,.45)";
  const dpr=Math.min(devicePixelRatio,2),W=cv.clientWidth,H=cv.clientHeight;
  if(!W||!H){if(window.ResizeObserver&&!cv._rdWait){const ro=cv._rdWait=new ResizeObserver(()=>{if(!cv.clientWidth)return;ro.disconnect();cv._rdWait=null;raidPlot(cv,o);});ro.observe(cv);}return;}   // drawn in a pane that is hidden: draw it when it showsif(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const F=getComputedStyle(document.body).fontFamily,sm=o.small;
  const padL=sm?30:40,padR=10,padT=sm?8:24,padB=sm?16:26,cw=W-padL-padR,ch=H-padT-padB;let lo=Infinity,hi=-Infinity;
  for(const L of o.lines)for(const v of L.v)if(isFinite(v)){if(v<lo)lo=v;if(v>hi)hi=v;}
  for(const v of [o.warm,o.limit])if(v!=null&&isFinite(v)){lo=Math.min(lo,v);hi=Math.max(hi,v);}
  if(!isFinite(lo)){lo=0;hi=1;}if(o.zero)lo=Math.min(0,lo);const pad=(hi-lo)*0.08||1;lo-=o.zero&&lo===0?0:pad;hi+=pad;
  const X=t=>padL+cw*(t-o.x0)/((o.x1-o.x0)||1),Y=v=>padT+ch*(1-(v-lo)/(hi-lo));
  x.font=(sm?9:10)+"px "+F;x.strokeStyle=css.getPropertyValue("--grid").trim()||"rgba(255,255,255,.07)";x.lineWidth=1;
  const step=Math.pow(10,Math.floor(Math.log10((hi-lo)/3||1))),st=(hi-lo)/step>8?step*2:step;
  for(let v=Math.ceil(lo/st)*st;v<=hi;v+=st){const py=Y(v);x.beginPath();x.moveTo(padL,py);x.lineTo(W-padR,py);x.stroke();x.fillStyle=soft;x.textAlign="right";x.fillText(+v.toFixed(2),padL-4,py+3);}
  if(o.marks){x.strokeStyle=soft;x.setLineDash([1,4]);for(const m of o.marks){const px=X(m.x);x.beginPath();x.moveTo(px,padT);x.lineTo(px,padT+ch);x.stroke();if(m.t&&!sm){x.fillStyle=soft;x.textAlign="center";x.fillText(m.t,px,H-8);}}x.setLineDash([]);}
  if(o.xlab&&!sm){x.fillStyle=soft;x.textAlign="right";x.fillText(o.xlab,W-padR,H-8);}
  const lvl=(v,col,txt)=>{if(v==null||!isFinite(v))return;x.strokeStyle=col;x.setLineDash([5,4]);x.lineWidth=1.2;x.beginPath();x.moveTo(padL,Y(v));x.lineTo(W-padR,Y(v));x.stroke();x.setLineDash([]);if(txt&&!sm){x.fillStyle=col;x.textAlign="left";x.fillText(txt,padL+4,Y(v)-4);}};
  lvl(o.warm,"rgba(232,193,74,.9)",o.warmT);lvl(o.limit,"rgba(238,90,94,.95)",o.limitT);
  for(const L of o.lines){x.strokeStyle=L.col;x.lineWidth=L.w||2;x.setLineDash(L.dash||[]);x.beginPath();let on=false;const n=L.v.length;
    for(let i=0;i<n;i++){const v=L.v[i];if(!isFinite(v)){on=false;continue;}const px=X(o.xs?o.xs[i]:o.x0+(o.x1-o.x0)*i/Math.max(1,n-1)),py=Y(v);on?x.lineTo(px,py):x.moveTo(px,py);on=true;}x.stroke();x.setLineDash([]);}
  if(o.title&&!sm){x.textAlign="left";x.font="11px "+F;let tx=padL+4;for(const [t,col] of o.title){x.fillStyle=col;x.fillText(t,tx,13);tx+=x.measureText(t).width+12;}}}
/* the report's trace: the last 3 seconds before the break, one channel at a time, against its warm and limit lines */
function drawRaidTrace(r){const cv=$("rdTr"),tr=r&&r.trace,ch=tr&&Array.isArray(tr.ch)?tr.ch.filter(c=>c&&hasOwn(RAID_CH_W,c.id)&&Array.isArray(c.v)):[];if(!cv||!ch.length)return;
  const c=ch[Math.min(raidChOn,ch.length-1)],n=c.v.length,w=RAID_CH_W[c.id],dt=+tr.dt||0.02,v=c.v.map(Number);
  raidPlot(cv,{x0:-(n-1)*dt,x1:0,lines:[{v,col:"#d97757",w:2.4}],warm:c.warm!=null?+c.warm:null,limit:c.limit!=null?+c.limit:null,warmT:"warm",limitT:"limit",xlab:"seconds before the break",
    title:[[`${w[0]} (${w[1]})`,"#d97757"]],marks:[{x:0,t:"break"}]});}
/* the big chart (under the setup): the hottest damper oil and the worst wear over the whole run, a tick at each lap */
function drawRaidChart(r){if(!r)return;const H=r.hist;if(!H||!Array.isArray(H.oil)||!H.oil.length)return;const xs=Array.isArray(H.d)?H.d.map(d=>+d/1000):H.oil.map((_,i)=>i),oil=H.oil.map(Number),wr=Array.isArray(H.wear)?H.wear.map(Number):[];
  const top=+r.redC,sc=isFinite(top)&&top>0?top/100:1;
  raidPlot(chart,{xs,x0:xs[0],x1:xs[xs.length-1],lines:[{v:oil,col:"#d97757",w:2.2},{v:wr.map(w=>w*sc),col:"rgba(120,169,221,.9)",w:1.6,dash:[4,3]}],warm:+r.warmC,limit:top,warmT:"warm",limitT:"red line",xlab:"km",
    title:[["hottest damper oil (°C)","#d97757"],["worst wear (to scale)","rgba(120,169,221,.95)"]],marks:(Array.isArray(r.lapRows)?r.lapRows:[]).map(l=>({x:+l.end/1000,t:""})).filter(m=>isFinite(m.x))});}
function raidRedraw(){const l=lastForChart();if(S.env.testType==="raid"&&l&&l.raid){drawRaidChart(l.raid);drawRaidTrace(l.raid);}}
function raidRecHtml(){const P=recBucket("raid"),ks=SIM.RAID_CLASSES.map(c=>c.id).filter(k=>raidBest(k));if(!ks.length)return "";
  return `<div class="rtop rdrec2"><span>${RAID_VENUE} · washboard ladder, best per class</span>${ks.map(k=>{const e=P[k],kd=e.kind&&hasOwn(RAID_FAIL_W,e.kind)?RAID_FAIL_W[e.kind].n.toLowerCase():"nothing broke";
    return `<div><b>▲</b><span class="et">${e.kind?"lap "+raidN(e.laps):"all "+raidN(e.laps)}</span><span>${raidKmh(e.kmh)} km/h</span><span class="nm" title="${esc(e.n)}">${esc(raidClsOf(k).name)} · ${kd}</span><span>${e.w!=null?"wk "+raidN(e.w):e.d?new Date(+e.d).toLocaleDateString("en-CA",{month:"short",day:"numeric"}):""}</span></div>`;}).join("")}</div>`;}
