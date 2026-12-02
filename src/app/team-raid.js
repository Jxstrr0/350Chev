/* ===================== TEAM SEASONS: the raid series (since 1.76.150.0; plugs into PC_KIND, app/team.js) =====================
   Rally raid plan step 8. A raid team runs one class of truck (side-by-side, light 4x4 or heavy truck: SIM.RAID_CLASSES)
   for eight rounds with your engine in it. Each round is one long stage from the summer raids (Kelbo, 2 December 2026: a
   round is one stage, so Close week stays quick on a phone): rounds 1–7 a different stage each time from the Deadfall Sprint,
   the Jackpine Classic, the Midsummer Dash, the Treeline Crossing and the Northern Lights Run (PC_RAID_DAYS), round 8 a
   stage of The Long Portage. Race day is text only: the team's truck (your Jackpine 500 build sheet for that class if it
   fits with this engine, else the stock truck) runs the stage through the raid sim (sim/raid-day.js, in sim-late.js) at the
   pace the race-morning map sets (Safe: Conserve, Race: Steady, Hero: Push), against the season's field: the class's works
   teams and privateers from the raids, filled up to PC_RAID_N with more privateers drawn at the signing. The stage's own
   trouble counts (roadside fixes, getting stuck, the sweep truck), plus a worn engine letting go part way along. The truck
   is rebuilt between rounds: only the engine wears, as in every series. Points as the oval's. Watch it (since 1.76.151.0) drives the
   stage again from the round's recipe (pcwRaidRec) and plays its highlights in 3D (pcwRaidGo in app/raid-day.js). */
Object.assign(PC_EVENTS,{
  raidsxs:{ev:"raid",cls:"sxs",n:"Side-by-side raid series",tier:0,rep:0,budget:[1500,3000],pay:[60000,80000],ban:false,tip:"Long stages in a light, long-travel buggy: a small engine that keeps cool and keeps going."},
  raidlight:{ev:"raid",cls:"light4x4",n:"Light 4x4 raid series",tier:1,rep:40,budget:[2500,5500],pay:[130000,170000],ban:false,tip:"The class the works teams fight over. The truck has to stay between 1,800 and 2,200 kg with your engine in it."},
  raidheavy:{ev:"raid",cls:"heavy",n:"Heavy truck raid series",tier:2,rep:120,budget:[6000,14000],pay:[280000,360000],ban:false,tip:"Ten-tonne trucks on long stages: torque low down, and a heavy engine is no trouble here."}});
/* the season's stages: [raid, day] from the summer raids for rounds 1–7, a day of The Long Portage for round 8 (stage counts:
   sim/raid-days.js RAID_RAIDS, checked on race day) */
const PC_RAID_DAYS={summerSprint:3,summerRaid:5,midsummerSprint:3,nationalRaid:7,autumnRaid:5},PC_RAID_FIN="longOne",PC_RAID_FIN_N=14;
const PC_RAID_POOL=[].concat(...Object.keys(PC_RAID_DAYS).map(id=>Array.from({length:PC_RAID_DAYS[id]},(_,i)=>[id,i])));
/* the class's rivals from the raids (sim/raid-days.js RAID_RIVALS, by id), and the size of a season's field without you */
const PC_RAID_FIELD={light4x4:["brannigan7","highbank11","privateer31","privateer47"],heavy:["hardpan501","highbank505","privateer512"],sxs:["jackrabbit301","highbank305","privateer318","privateer322"]},PC_RAID_N=8;
const PC_RAID_NUM={light4x4:[10,99],heavy:[500,599],sxs:[300,399]};   // the door numbers each class's privateers carry
/* race morning: the map sets the pace the team drives at; the driver's style picks the raid driver's way of driving */
const PC_RAID_PACE={safe:"conserve",race:"steady",hero:"push"},PC_RAID_DRV={steady:"veteran",hotshoe:"charger",rookie:"gravelAce",veteran:"veteran"};
const PC_RAID_PACE_W={conserve:"Conserve",steady:"Steady",push:"Push"},PC_RAID_ALT=350,PC_RAID_UP=0.4,PC_RAID_AIR=0.25;   // the north's height (m); the field's pace finds PC_FIELD_UP × UP a round, and the air's power (pcWx's k) to the AIR
/* the day for the team's next (or current) round */
function pcRaidDayOf(T){const s=T.seed>>>0;if(T.round>=PC_ROUNDS-1)return[PC_RAID_FIN,s%PC_RAID_FIN_N];return PC_RAID_POOL[(s+T.round*5)%PC_RAID_POOL.length];}
/* the stage's length and ground, once the raids' tables are in */
function pcRaidStageTxt(id,i){if(!SIM.simLateOk)return"";let sp=null;try{const R=SIM.raidDayTables().raids[id];sp=R&&R.stages[i];}catch(e){}if(!sp)return"";
  return`${Math.round(SIM.raidStageKm(sp))} km of ${(RAID_TAG[sp.tag]||"gravel").toLowerCase()}${id===PC_RAID_FIN?": the finale":""}`;}
/* a rival's name from its raid id (brannigan7: Fireweed Racing #7) */
function pcRaidRivalN(id){const m=/^([a-z]+)(\d+)$/.exec(id);return m?`${RAID_TEAM[m[1]]||"Privateer"} #${m[2]}`:"Privateer";}
/* the stage's field, as a list kept for Watch it: each rival's id, door number and pace on the day (the raids' own rivals keep their
   spread and risk; the season's privateers bring theirs), the field quicker a little every round and in dense air */
function pcRaidList(T,k,W){const base=SIM.raidRivalsIn(k),up=(1+PC_FIELD_UP*PC_RAID_UP*T.round)*Math.pow(W.k,PC_RAID_AIR),r4=v=>+(+v).toFixed(4);
  return T.rivals.map(rv=>{const b=base.find(x=>x.id===rv.id);return b?{id:b.id,pace:r4(b.pace/up)}:{id:"",num:rv.num,pace:r4((+rv.pace||1.05)/up),spread:rv.spread,risk:rv.risk};});}
/* the field the sim drives from that list: every number kept in range (a list can come from a save) */
function pcRaidFieldOf(list,k){const base=SIM.raidRivalsIn(k),tpl=base.find(x=>x.team==="privateer")||base[0],cl=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):d;};
  return(Array.isArray(list)?list:[]).slice(0,12).map((x,i)=>{x=x&&typeof x==="object"?x:{};const b=typeof x.id==="string"&&x.id?base.find(y=>y.id===x.id):null,pace=cl(x.pace,0.7,1.3,1.05);
    return b?Object.assign({},b,{pace}):Object.assign({},tpl,{id:"pc"+i,number:cl(x.num,1,999,0)|0,pace,spread:cl(x.spread,0.01,0.08,0.04),risk:cl(x.risk,0.05,0.6,0.25)});});}
/* the team's truck for this engine: your build sheet for the class when it fits, else the stock truck. {build, truck, own, probs} */
function pcRaidTruck(k,eng){const raw=S.env.raidB&&typeof S.env.raidB==="object"?S.env.raidB[k]:null,tries=raw?[[raidSafeBuild(raw,k),true],[SIM.raidStockBuild(k),false]]:[[SIM.raidStockBuild(k),false]];let last=null;
  for(const [b,own] of tries){const truck=SIM.raidBuildTruck(b,eng),probs=SIM.raidCheckBuild(truck.build,eng,{});last={build:b,truck,own,probs};if(!probs.length)return last;}
  return last;}
/* race day on a raid stage: the team's truck and your engine against the season's field, ranked by stage time */
function pcRaidDay(T,sat,cfg,o){const E=PC_EVENTS[T.ev],k=E.cls,st=PC_STYLES[T.style],rs=pcRoundSeed(T),r=rnRng((rs^0x4A1D)>>>0),W=pcWx(T,true);
  const day=W.site&&W.site.id?[W.site.id,W.site.i]:pcRaidDayOf(T),Rd=SIM.raidDayTables().raids[day[0]],si=Math.min(Rd.stages.length-1,day[1]),pace=PC_RAID_PACE[T.map]||"steady";
  const list=pcRaidList(T,k,W),field=pcRaidFieldOf(list,k),lines=[`Round ${T.round+1}: ${pcWxTxt(W,false,T)}.`];
  /* the engine on the day, in the truck; sitting out, the stock truck stands in so the field's stage still runs */
  let res=null,rel=0,tk;
  if(!sat){res=pcMapRes(SIM.simulate(cfg,Object.assign({},S.env,stdCell(),pcWxEnv(W),{testType:"pull"})),o.M);rel=Math.max(0,res.rel-T.wear);tk=pcRaidTruck(k,SIM.raidEngineFit(k,res));}
  else tk={build:SIM.raidStockBuild(k),own:false,probs:[]};
  const eng=pcRaidEng(sat||tk.probs.length?SIM.raidRefEngine(k):SIM.raidEngineFit(k,res));
  const drv=PC_RAID_DRV[pcSub(T)?"rookie":T.style]||"veteran",seed=rs%1000000007,state=SIM.raidEnterRaid(day[0],tk.build,drv,eng,{seed,field});state.stage=si;
  const run=SIM.raidStartStage(state,SIM.raidMorningTruck(state),pace),len=SIM.raidStageKm(run.spec)*1000;
  const nm=`${RAID_NAME[day[0]][0]}, day ${si+1}`,km=Math.round(len/1000),tag=(RAID_TAG[run.spec.tag]||"gravel").toLowerCase();
  const rowsOf=me=>{const all=run.rivals.map((x,i)=>({n:T.rivals[i]?T.rivals[i].n:"A privateer",i,t:x.time}));if(me)all.push(me);   // run.rivals keeps the field's order, which is T.rivals'
    return all.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||(a.dnf?b.s-a.s:a.t-b.t)||(a.me?-1:b.me?1:0));};
  const top5=all=>"Top five: "+all.slice(0,5).map((x,i)=>`${i+1}. ${x.n} ${x.dnf?"DNF":rdClockP(x.t)}`).join(" · ");
  if(sat||tk.probs.length){const all=rowsOf(null),rpos=T.rivals.map((x,i)=>all.findIndex(y=>y.i===i)+1);
    lines.push(sat?`${nm}: sat this round out.`:`${nm}: the truck couldn't start. ${rdUpP(raidProbTxt(tk.probs[0],k))}.`);lines.push(top5(all));
    return sat?{place:99,of:all.length+1,broke:false,why:"",lines,best:null,rpos,sat:true,rel}:{place:all.length+1,of:all.length+1,broke:false,dnf:true,why:"Outside the class",lines,best:null,rpos,sat:false,rel};}
  /* a worn engine can let go along the stage: the hazard grows with wear and a hard driver (as on the hill) */
  const haz=(100-rel)/100*0.25*st.wear*pcLuckK(),gone=r()<haz?len*(0.15+0.8*r()):null;let n=0;
  while(run.status!=="finished"&&n++<4000){if(run.status==="checkpoint")SIM.raidLeaveCheckpoint(run,pace);else SIM.raidAdvanceStage(state,run);if(gone!=null&&run.at>=gone)break;}
  const dnf=gone!=null&&run.at>=gone&&run.status!=="finished";let rec=null,time=null;
  if(!dnf){rec=SIM.raidFinishStage(state,run);time=rec.time*(1+(0.85-o.sk)*0.05);}   // the driver's skill on the day: a few % either way
  const me={n:pcFirst(T)+" (yours)",me:true,i:-1,t:time,s:dnf?run.at:len,dnf};
  const all=rowsOf(me),place=all.indexOf(me)+1,rpos=T.rivals.map((x,i)=>all.findIndex(y=>!y.me&&y.i===i)+1),lead=all[0];
  const why=dnf?`The engine let go ${rdKmP(run.at)} km in, on the ${tag}${T.wear>8?" (it was due a freshen-up)":res.firstToFail?` (${res.firstToFail.toLowerCase()} was the weak link on the dyno)`:""}.`:"";
  lines.push(`${nm}: ${km} km of ${tag}${day[0]===PC_RAID_FIN?", the finale":""}. The ${raidClsOf(k).name.toLowerCase()}, truck #${T.num}, ${tk.own?"on your build sheet":"stock"}, at ${PC_RAID_PACE_W[pace]}.`);
  if(dnf)lines.push(`DNF, P${place} of ${all.length}. ${why}`);
  else lines.push(`Stage time ${rdClockP(time)}, P${place} of ${all.length}${place>1?`, ${rdGapP(time-lead.t)} off ${lead.n}`:all[1]&&!all[1].dnf?`, ${rdGapP(all[1].t-time)} clear`:""}.`);
  if(rec){const sp=rec.stops.length,peak=Math.max(...run.trace.oil)-273.15;
    lines.push(`${rec.late?"Towed out by the sweep truck: the stage's longest time":sp?`${sp} stop${sp>1?"s":""} at the roadside`:"A clean run, no stops"} · shock oil peaked at ${Math.round(peak)} °C${rec.fuelStops?` · ${rec.fuelStops} fuel stop${rec.fuelStops>1?"s":""}`:""}.`);}
  lines.push(top5(all));
  return{place,of:all.length,broke:dnf,dnf,why,lines,best:time,rpos,sat:false,rel,watch:pcwRaidRec(k,day[0],si,seed,drv,pace,tk.build,eng,list,dnf?gone:null,T.num)};}
/* the engine as the truck sees it, rounded so the recipe drives the same stage again */
const pcRaidEng=e=>({mass:+(+e.mass).toFixed(2),cost:0,power:+(+e.power).toFixed(1),torque:+(+e.torque).toFixed(5)});
/* Watch it (app/team-watch.js, app/raid-day.js): the round's recipe, so the same stage can be driven again; a few hundred bytes */
function pcwRaidRec(k,rid,si,seed,drv,pace,b,eng,list,gone,num){try{return{kind:"raid",cls:k,rid,si,seed,drv,pace,b:JSON.parse(JSON.stringify(b)),e:pcRaidEng(eng),
  f:list,gone:gone==null?null:Math.round(gone),num:num|0};}catch(e){return null;}}
/* words for numbers, the page's own (app/raid-day.js keeps the raids' screens' in app-late.js) */
const rdClockP=x=>{const s=Math.max(0,Math.round(+x||0)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=s%60;return`${h}:${String(m).padStart(2,"0")}:${String(z).padStart(2,"0")}`;};
const rdGapP=x=>{const s=Math.max(0,Math.round(+x||0));return s<3600?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:rdClockP(s);};
const rdKmP=m=>((+m||0)/1000).toFixed(1),rdUpP=t=>t.charAt(0).toUpperCase()+t.slice(1);
PC_KIND.raid={needHp:E=>SIM.RAID_ENGINE_REF[E.cls].power/745.7*1.1,
  make(T,E,base,r){T.num=2+Math.floor(r()*97);},
  rivals(T,E,r){const ids=PC_RAID_FIELD[E.cls]||[],out=ids.map(id=>({n:pcRaidRivalN(id),id,pts:0})),used=new Set(ids.map(id=>+id.replace(/\D/g,""))),R=PC_RAID_NUM[E.cls]||[10,99];
    while(out.length<PC_RAID_N){let num,g=0;do{num=R[0]+Math.floor(r()*(R[1]-R[0]+1));}while(used.has(num)&&g++<50);used.add(num);
      out.push({n:`Privateer #${num}`,id:"pc"+num,num,pace:+(0.97+0.11*r()).toFixed(3),spread:+(0.035+0.02*r()).toFixed(3),risk:+(0.2+0.14*r()).toFixed(3),pts:0});}
    return out;},
  back(n,T){n.num=T.num;},
  site:T=>{const d=pcRaidDayOf(T);return{n:`${RAID_NAME[d[0]][0]}, day ${d[1]+1}`,alt:PC_RAID_ALT,id:d[0],i:d[1]};},
  condTxt:W=>W.site&&W.site.id?pcRaidStageTxt(W.site.id,W.site.i):"",
  range(T,E){const hp=SIM.RAID_ENGINE_REF[E.cls].power/745.7;return{lo:hp*0.85,hi:hp*1.2};},
  but:()=>"",
  /* the truck has to come out inside its class with this engine in it (once the raids' tables are in) */
  rules(T,E,res){if(!res||!SIM.simLateOk)return[];let tk;try{tk=pcRaidTruck(E.cls,SIM.raidEngineFit(E.cls,res));}catch(e){return[];}const c=raidClsOf(E.cls);
    return[{ok:!tk.probs.length,lim:true,t:tk.probs.length?`The truck: ${raidProbTxt(tk.probs[0],E.cls)}`:`The truck: inside the ${c.name.toLowerCase()} class with this engine (${c.minMass.toLocaleString("en-CA")}–${c.maxMass.toLocaleString("en-CA")} kg)`}];},
  day:pcRaidDay,
  setupTxt(T){const k=PC_EVENTS[T.ev].cls,c=raidClsOf(k).name.toLowerCase(),own=S.env.raidB&&typeof S.env.raidB==="object"&&S.env.raidB[k];
    return own?`<b>Truck:</b> yours, from the Jackpine 500 build sheet for the ${esc(c)} (parts and tune), as long as it stays inside the class with this engine. The map sets the pace: Safe is Conserve, Race is Steady, Hero is Push.`
      :`<b>Truck:</b> the stock ${esc(c)}. Build one for this class on the Jackpine 500 test track and the team runs it. The map sets the pace: Safe is Conserve, Race is Steady, Hero is Push.`;},
  pts:pl=>PC_PTS_OVAL[pl-1]||0,placeTxt:o=>o.sat?"Sat out":o.dnf?`DNF (P${o.place} of ${o.of})`:o.place===1?"Won the stage":`P${o.place} of ${o.of}`,eff:o=>o.sat||o.dnf?99:o.place,
  fieldTxt(T,E){const hp=Math.round(SIM.RAID_ENGINE_REF[E.cls].power/745.7);return`The field's trucks make about ${hp} hp. Rounds 1–7 are stages from the summer raids, a different one each round; round 8 is a day of The Long Portage. The truck is rebuilt between rounds, so only the engine wears.`;},
  where:T=>`${raidClsOf(PC_EVENTS[T.ev].cls).name} · truck #${T.num}`};
