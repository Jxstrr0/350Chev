/* ===================== TEAM SEASONS (career, since 1.76.33; the Pit Crew mode of 1.76.31-32 folded in) =====================
   The career shop is the engine supplier for one race team a season. Each season up to five teams call with an offer: a
   driver with a racing style, one series for the whole season (the drags: street, gasser, outlaw radial, pro stock, pro mod,
   funny car, top dragster; or the oval: Street Stock, Late Model, Open on clay or paved), a parts budget and a season fee.
   A series calls once the shop's rep reaches it and its dyno can read the power the field makes. The team's budget pays for
   the engine: the first build, then every engine change (a teardown charge plus any parts that cost more), freshen-up and
   rebuild after a breakage. The fee is the shop's: a retainer for each round raced, a bonus for a podium, a bigger one for
   the championship. After a season in the bottom half of the table, two of the next teams are ones the shop's stock engines
   can keep up with (PC_SLUMP), and a rebuild the budget can't cover is topped up by the shop. Each round has its own weather (pcWx: the calendar, then the day; the drags visit a different strip),
   and after round 4 a mid-season beat sets up round 5 (pcMidPick). A round runs every other week (T.due): race it from the race board (the Race tab) once it is due, or Close week races
   it with the season engine as it stands (a broken or missing engine sits it out). Race day is auto-simulated: SIM.dragPass
   in the team's car against the series' seven rival teams on a heads-up ladder, or SIM.ovalPass in a 25-lap feature
   against the eleven oval regulars. Every car scores points; the field finds a little more every round. After round 8 the
   championship pays its bonus and rep, and a top-two finish brings the same team back with 20% more money.
   Career rules: parts the shop hasn't unlocked can't be fitted, and a new engine needs a clean, certified pull (C().cert).
   Race morning (since 1.76.45): the team runs the Safe, Race or Hero map (PC_MAPS, T.map), a few % of power traded for
   reliability and wear. A season allows PC_ENGINES engines (the first build, every change, every rebuild after a breakage;
   a freshen-up is the same engine): the one past that starts the round from the back.
   Each kind of series (drag, oval, and the ones added since) plugs in through PC_KIND: its offer fields, its rivals, its
   venue and conditions, its rules, its race day and its points. A new kind is one entry there plus its PC_EVENTS rows.
   State: C().pc (pcS() fills it). Markup: #mkTeam on the race board, the Race tab's landing (#evHub in html/body.html); styles in css/ui-team.css. */
/* the series. rep: opens at this career rep. budget: the engine-size range (raised 15% and x1.5 for a season's upkeep);
   the drag field's power is budget/hpPer (12 unless set: the entry series is gentler). pay: the season fee range (the shop's money). tier: rep and pay scale */
const PC_EVENTS={
  street:{ev:"drag",body:"street",n:"Street drags",tier:0,rep:0,budget:[2500,4800],pay:[60000,80000],hpPer:16,tip:"Street tyres: much past 550 hp only spins them."},
  ostreet:{ev:"oval",cls:"street",n:"Street Stock oval",tier:0,rep:0,budget:[3000,6000],pay:[60000,80000]},
  gasser:{ev:"drag",body:"gasser",n:"Gasser drags",tier:1,rep:40,budget:[4000,9000],pay:[130000,170000],tip:"Short and nose-high on slicks; hooks up to about 1,000 hp."},
  olate:{ev:"oval",cls:"late",n:"Late Model oval",tier:1,rep:40,budget:[6000,10000],pay:[130000,170000]},
  outlaw:{ev:"drag",body:"outlaw",n:"Outlaw radial",tier:2,rep:120,budget:[7000,15000],pay:[280000,360000],tip:"Radials and a chute; takes 1,500 hp and more."},
  prostock:{ev:"drag",body:"prostock",n:"Pro stock",tier:2,rep:120,budget:[10000,18000],pay:[300000,380000],na:true,hpPer:18,tip:"No boost, no nitrous: the class is naturally aspirated."},
  oopen:{ev:"oval",cls:"open",n:"Open oval",tier:2,rep:120,budget:[9000,16000],pay:[280000,360000]},
  promod:{ev:"drag",body:"promod",n:"Pro mod",tier:3,rep:300,budget:[16000,36000],pay:[600000,780000],tip:"Big slicks and anything goes: it takes 2,000 hp to win."},
  funny:{ev:"drag",body:"funny",n:"Funny car",tier:4,rep:700,budget:[36000,54000],pay:[1200000,1600000],tip:"A short chassis and a flip-up body on huge slicks: blown alcohol makes 3,000 hp and up."},
  rail:{ev:"drag",body:"rail",n:"Top dragster",tier:5,rep:1500,budget:[60000,96000],pay:[2400000,3200000],hpPer:14,tip:"The long rail and the big wing: the most power the strip has ever seen."}};
/* styles: rel the reliability the driver asks for; skill the range drawn at the offer; wear on the engine per round;
   winK on the win and title bonus; learn the skill a rookie gains each round raced (up to cap); payK on the season fee */
const PC_STYLES={
  steady:{n:"Steady hand",d:"Smooth and consistent. Wants an engine that lasts.",rel:85,skill:[0.68,0.84],wear:0.8},
  hotshoe:{n:"Hot shoe",d:"Quick on the tree and flat out in the turns, and hard on parts.",skill:[0.76,0.95],wear:1.7},
  rookie:{n:"Rookie",d:"Still learning, so a mistake shouldn't cost an engine. Quicker every round, and the team pays 15% more for the gamble.",rel:80,skill:[0.4,0.6],wear:1.1,learn:0.03,cap:0.88,payK:1.15},
  veteran:{n:"Veteran",d:"Has seen it all, and pays a bigger bonus for a win.",skill:[0.8,0.95],wear:1,winK:1.5}};
/* the team's money (since 1.76.59): bud on the parts budget, pay on the season fee, w how often it's drawn. A shoestring
   team pays over the odds for an engine that does more with less; a well-funded one has parts money to burn but keeps more of
   the purse. The field's power doesn't move with it, so a shoestring budget has to buy the same power for less. */
const PC_PURSE={tight:{n:"Shoestring team",bud:0.75,pay:1.12,w:1,d:"A small parts budget, but they pay well for an engine that does more with less."},
  std:{n:"",bud:1,pay:1,w:2,d:""},
  rich:{n:"Well-funded team",bud:1.35,pay:0.9,w:1,d:"Money for the best parts, but they keep more of the purse."}};
/* team rules (since 1.76.59): about PC_RULE_P of the offers come with one thing the team insists on, on top of the class rules,
   drawn from the rules that suit the series (when). ok(c,res,n) checks the build on the bench; payK goes on the fee for the
   trouble; a rule with a number draws it from ns. It sits on the race-day checklist like a class rule. */
const PC_RULE_P=0.55,PC_PUMP=["r87","r91","r94","e85","flex","diesel","b100"];
const PC_RULES={
  pump:{when:E=>E.tier<=2&&E.ev!=="pull",payK:1.06,t:()=>"Pump fuel only (87 to 94, E85 or diesel): the team fills up at the station",ok:c=>PC_PUMP.includes(c.fuel)},
  carb:{when:E=>E.tier<=1&&["drag","oval","bog"].includes(E.ev),payK:1.1,t:()=>"Carburettor rules: no fuel injection",ok:c=>SIM.isTwoStroke(c)?c.tsFuel==="carb":c.intake==="carb"},
  iron:{when:E=>E.tier<=3&&["oval","bog","pull","hill"].includes(E.ev),payK:1.05,t:()=>"Spec rules: an iron block",ok:c=>["grey_iron","cgi","cgi_filled"].includes(c.blockMat)},
  na:{when:E=>E.tier<=1&&["drag","oval","hill"].includes(E.ev),payK:1.1,t:()=>"No power adders: no boost, no nitrous",ok:c=>pcIsNA(c)},
  turbo:{when:E=>!E.na&&["drag","hill","boat"].includes(E.ev),payK:1.05,t:()=>"The sponsor makes turbos: it runs on a turbo",ok:c=>/turbo|compound/.test(c.asp)},
  blower:{when:E=>E.tier>=1&&!E.na&&["drag","boat"].includes(E.ev),payK:1.05,t:()=>"A blower through the hood: Roots, screw or centrifugal",ok:c=>["roots","screw","centrifugal"].includes(c.asp)},
  v8:{when:E=>["drag","oval","bog"].includes(E.ev)||(E.ev==="boat"&&E.cls!=="outboard"),payK:1.05,t:()=>"The fans come for the sound: a V8",ok:c=>c.layout==="V8"||c.layout==="V8F"},
  small:{when:E=>E.tier<=2&&["drag","hill","oval"].includes(E.ev),payK:1.08,ns:[2.0,2.5,3.0],t:n=>`A small-engine team: ${n.toFixed(1)} L or less`,ok:(c,res,n)=>(res.Vd||res.VdEq||0)/1000<=n+0.005},
  rev:{when:E=>E.tier<=3&&["oval","bog"].includes(E.ev),payK:1.06,ns:[6000,6500,7000],t:n=>`A sealed rev limit: redline ${n.toLocaleString()} rpm or lower`,ok:(c,res,n)=>c.redline<=n},
  rel:{when:(E,T)=>T.style!=="steady"&&["oval","hill","boat","bog"].includes(E.ev),payK:1.06,t:()=>"Long race days: 92% reliability or better",ok:(c,res)=>Math.round(res.rel)>=92},
  alky:{when:E=>["drag","oval","hill"].includes(E.ev),payK:1.05,t:()=>"A fuel sponsor: it burns E85 or methanol",ok:c=>["e85","methanol","flex"].includes(c.fuel)}};
const pcRuleTxt=T=>{const A=T.rule&&hasOwn(PC_RULES,T.rule)&&PC_RULES[T.rule];return A?A.t(T.ruleN):"";};
/* the team rule on the race-day checklist, or null */
function pcRuleChk(T,res,cfg=S.cfg){const A=T.rule&&hasOwn(PC_RULES,T.rule)&&PC_RULES[T.rule];if(!A||!res)return null;return{ok:!!A.ok(cfg,res,T.ruleN),t:"Team rule: "+A.t(T.ruleN)};}
const PC_FIRST=["Dale","Marie","Tyler","Wes","Kim","Rhett","Jo","Sam","Lena","Cody","Ana","Reggie","Bo","Nora","Gus","Priya","Hank","Della","Arlo","June","Merle","Tess","Colt","Faye"];
const PC_LAST=["Kowalchuk","Lavoie","Sorensen","Bouchard","Nakamura","Dyck","Fehr","Okafor","Penner","Gauthier","Petrova","Thiessen","Lindqvist","Wiebe","Halvorsen","Sandhu","Friesen","Boychuk","Morin","Klassen","Yellowhorn","Strand","Ostrowski","Dubois"];
const PC_TEAM=["Racing","Motorsports","Speed Shop","Race Team","Performance","Garage","Competition"];
/* the season: 8 rounds, one every PC_GAP weeks, and up to PC_OFFERS offers that stay open PC_OPEN weeks. A team's budget is the
   engine-size money (the series' range, raised 15%) times PC_SEASON, so about a third is left for upkeep after a build of
   that size. An engine change costs PC_TEAR of the new build plus any parts that cost more; a freshen-up PC_FRESH of the
   engine and a rebuild after a breakage PC_FIX (the Tooling hall takes 25% off changes and rebuilds). Each round takes
   PC_WEAR reliability points times the style's wear (the Quality lab takes 30% off). */
const PC_ROUNDS=8,PC_GAP=2,PC_OFFERS=5,PC_OPEN=4,PC_RAISE=1.15,PC_SEASON=1.5,PC_TEAR=0.15,PC_FRESH=0.15,PC_FIX=0.3,PC_WEAR=4,PC_FIELD_UP=0.015;
const PC_PTS_DRAG={1:20,2:14,3:9,5:4,9:0},PC_PTS_OVAL=[20,16,13,11,9,8,7,6,5,4,3,2];
/* race morning (since 1.76.45): the map the team runs. k on the engine's torque (so its power), rel added to its reliability
   on the day, wear on the round's wear. like: the style that drives it best, sk the skill it adds there (a style it doesn't
   suit gives the same back: a hot shoe bored on Safe, a steady hand nervous on Hero) */
const PC_MAPS={safe:{n:"Safe",k:0.97,rel:6,wear:0.7,d:"Retarded a touch and rich: 3% down on power, easier on the parts."},
  race:{n:"Race",k:1,rel:0,wear:1,d:"The map it was certified on."},
  hero:{n:"Hero",k:1.04,rel:-8,wear:1.5,d:"Everything turned up: 4% more power, harder on everything."}};
const PC_MAP_LIKE={steady:"safe",hotshoe:"hero",rookie:"safe"},PC_MAP_SK=0.03;
/* the engines a season allows: the first build, a change and a rebuild after a breakage each use one (a freshen-up doesn't);
   the round a fourth goes in, the team starts from the back */
const PC_ENGINES=3;
/* the shop's pay, as shares of the season fee: a retainer each round raced, a bonus for a top-three round, a bigger one for
   the championship. Rep per round and for the title is scaled by the series tier (PC_REPK). */
const PC_RETAIN=0.04,PC_RBONUS=[0.08,0.04,0.02],PC_CBONUS=[0.25,0.12,0.06],PC_CREP=[15,9,5],PC_REPK=[1,1.5,2.5,4,6,9];
function pcFresh(){return{v:3,season:1,s1:true,seed:Math.floor(Math.random()*1e9)+1,nid:1,offers:[],team:null,last:null,raced:0,slump:0,wins:0,podiums:0,titles:0,seasons:0,backs:0,clean:0,earned:0,nitro:0,drv:{}};}
const pcOkT=T=>!!T&&typeof T==="object"&&!!PC_EVENTS[T.ev]&&!!PC_STYLES[T.style]&&T.budget>0&&T.pay>0;
/* C().pc, made whole: a new career, or a damaged save, gets the missing pieces */
function pcS(){const c=C();if(!c.pc||typeof c.pc!=="object"||c.pc.v!==3)c.pc=pcFresh();const p=c.pc,f=pcFresh();
  for(const k in f)if(typeof f[k]==="number"&&(typeof p[k]!=="number"||!isFinite(p[k])))p[k]=f[k];
  if(!p.drv||typeof p.drv!=="object"||Array.isArray(p.drv))p.drv={};
  if(!Array.isArray(p.offers))p.offers=[];if(!p.offers.every(pcOkT))p.offers=p.offers.filter(pcOkT);
  delete p.log;   // the Race log fold went in 1.76.34: the team card's round list and the ledger carry it
  for(const key of ["team","team2"])if(p[key]!=null){const T=p[key];if(!pcOkT(T)||!Array.isArray(T.rivals)||typeof T.round!=="number")p[key]=null;
    else{for(const k of ["spent","pts","wear","cost"])if(typeof T[k]!=="number"||!isFinite(T[k]))T[k]=0;if(!Array.isArray(T.hist))T.hist=[];if(typeof T.due!=="number")T.due=c.week;}}
  if(!p.team&&p.team2){p.team=p.team2;p.team2=null;}   // the first slot is never empty while the second is full
  return p;}
function pcRand(){const p=pcS();p.seed=(p.seed*1664525+1013904223)>>>0;return p.seed/4294967296;}
/* two teams at once (since 1.76.53): from PC_TWO_REP the shop can supply a second team (p.team2), its rounds on the other
   weeks. pcTeam() is the one due next (the strip, the header, Close week and the rail follow it); pcBenchTeam() is the one whose
   season engine is on the bench, else the one due next. */
const PC_TWO_REP=300;
function pcTeams(){if(!career())return[];const p=pcS();return [p.team,p.team2].filter(Boolean);}
function pcTeam(){const t=pcTeams();return t.length?t.reduce((a,b)=>b.due<a.due?b:a):null;}
function pcBenchTeam(){const h=cfgHash(S.cfg);return pcTeams().find(T=>T.hash===h)||pcTeam();}
const pcSlots=()=>C().rep>=PC_TWO_REP||pcS().team2?2:1;
const pcFull=()=>pcTeams().length>=pcSlots();
const pcDueNow=()=>pcTeams().filter(T=>C().week>=T.due).sort((a,b)=>a.due-b.due);
/* a season over or walked away from: clear its slot, and the second team moves up to the first */
function pcDrop(T){const p=pcS();if(p.team===T){p.team=p.team2||null;p.team2=null;}else if(p.team2===T)p.team2=null;}
const pcFirst=T=>T.name.split(" ")[0];
const pcLeft=T=>Math.max(0,T.budget-(T.spent||0));   // an offer hasn't spent anything yet
const pcRoundSeed=T=>(T.seed+(T.round+1)*104729)>>>0;
const pcRepK=T=>PC_REPK[PC_EVENTS[T.ev].tier]||1;
const pcK=T=>PC_KIND[PC_EVENTS[T.ev].ev];   // the series kind's plug-in (T: a team, an offer, or a PC_EVENTS row's key holder)
/* the power a series' field makes, and whether the shop's dyno can read it: a series only calls once it can */
const pcHpPer=E=>E.hpPer||12;
function pcNeedHp(E){return PC_KIND[E.ev].needHp(E);}
function pcOpen(k){const E=PC_EVENTS[k];return C().rep>=E.rep&&pcNeedHp(E)<=dynoCap().hp*0.9;}
/* what keeps the next series shut: rep, or a dyno that can't read the field */
function pcNextTxt(){const ks=Object.keys(PC_EVENTS).filter(k=>!pcOpen(k));if(!ks.length)return "Every series is calling.";
  const k=ks.sort((a,b)=>PC_EVENTS[a].rep-PC_EVENTS[b].rep)[0],E=PC_EVENTS[k],why=C().rep<E.rep?`${E.rep} rep`:`a dyno that reads ${(Math.ceil(pcNeedHp(E)/0.9/100)*100).toLocaleString()} hp`;
  return `${E.n} calls at ${why}.`;}
/* a contract offer: the series leans to the top of what the shop's rep and dyno have opened. PC_TOP_P of the offers (since
   1.76.60) come from the top two tiers open; the rest from anything open */
const PC_TOP_P=0.85;
/* a new career's first season (Kelbo, 25 December 2026) only sees teams the starting shop can race for: skip is the entry series where
   its best stock engine came home last or close to it, power how near the middle of the field that engine has to be. p.s1 marks a career
   started since, so an older save keeps the mix it had */
const PC_SEASON1={skip:["ostreet","bstreet","hillopen","pstreet"],power:0.82,tries:60};
const pcSeason1=()=>{const p=pcS();return!!p.s1&&p.season===1&&!dev();};
/* is the best stock engine the shop can build for this team up to hp(the field's range)? */
function pcCanRace(T,hp){const e=pfList(T).find(x=>!x.miss.length);return!!e&&e.res.peakHp>=hp(pcK(T).range(T,PC_EVENTS[T.ev]));}
const pcSeason1Ok=T=>pcCanRace(T,R=>(R.lo+R.hi)/2*PC_SEASON1.power),pcSlumpOk=T=>pcCanRace(T,R=>R.lo+(R.hi-R.lo)*PC_SLUMP.at);
/* after a season in the bottom half of the table (p.slump, set at the season's end), n of the teams that call race where a stock engine the shop can
   build is at least this far up the field's power range (the field finds about 12% more by round 8), so a bad start has a way back. A top-half season sends the usual mix again */
const PC_SLUMP={n:2,at:0.78};
function pcMake(){const p=pcS(),r=pcRand,pick=a=>a[Math.floor(r()*a.length)];
  const s1=pcSeason1(),keys=Object.keys(PC_EVENTS).filter(k=>pcOpen(k)&&!(s1&&PC_SEASON1.skip.includes(k)));if(!keys.length)keys.push("street");
  const top=Math.max(...keys.map(k=>PC_EVENTS[k].tier));let pool=r()<PC_TOP_P?keys.filter(k=>PC_EVENTS[k].tier>=top-1):keys;
  /* variety (since 1.76.59), within that pool: a series already on the table is skipped, and a kind of racing not yet on it is preferred */
  const onK=new Set(p.offers.map(o=>o.ev)),onEv=new Set(p.offers.map(o=>PC_EVENTS[o.ev]&&PC_EVENTS[o.ev].ev));
  const fresh=pool.filter(k=>!onK.has(k));if(fresh.length)pool=fresh;const newEv=pool.filter(k=>!onEv.has(PC_EVENTS[k].ev));if(newEv.length&&r()<0.85)pool=newEv;
  let ek=pick(pool);
  let sk=pick(Object.keys(PC_STYLES)),name,n=0;const taken=new Set(p.offers.map(T=>T.name).concat(Object.keys(p.drv)));
  do{name=pick(PC_FIRST)+" "+pick(PC_LAST);}while(taken.has(name)&&n++<40);
  const ret=pcReturning(p,r,keys);if(ret){ek=ret.ek;sk=ret.style;name=ret.d.name;}   // a driver who raced your engines before
  const E=PC_EVENTS[ek],st=PC_STYLES[sk];
  const pw=Object.keys(PC_PURSE),pr=r()*pw.reduce((a,k)=>a+PC_PURSE[k].w,0);let pk="std";for(let a=0,i=0;i<pw.length;i++){a+=PC_PURSE[pw[i]].w;if(pr<a){pk=pw[i];break;}}
  const Pu=PC_PURSE[pk],asks=Object.keys(PC_RULES).filter(k=>PC_RULES[k].when(E,{style:sk})),ak=asks.length&&r()<PC_RULE_P?pick(asks):null,A=ak&&PC_RULES[ak];
  const f=r(),base=E.budget[0]+(E.budget[1]-E.budget[0])*f,budget=Math.round(base*PC_RAISE*PC_SEASON*Pu.bud/500)*500,pay=Math.round((E.pay[0]+(E.pay[1]-E.pay[0])*(0.6*f+0.4*r()))*(st.payK||1)*Pu.pay*(A?A.payK:1)*(ret&&ret.d.title?PC_LOYAL:1)/1000)*1000;
  const T={id:p.nid++,team:pick(PC_LAST)+" "+pick(PC_TEAM),name,style:sk,ev:ek,budget,pay,skill:+(st.skill[0]+(st.skill[1]-st.skill[0])*r()).toFixed(2),seed:Math.floor(r()*1e9)+1,back:false,exp:C().week+PC_OPEN};
  if(pk!=="std")T.purse=pk;if(A){T.rule=ak;if(A.ns)T.ruleN=pick(A.ns);}
  if(ret){T.skill=ret.skill;T.ret={season:ret.d.season,ev:ret.d.ev,pos:ret.d.pos,title:!!ret.d.title,grad:ret.d.style==="rookie"&&sk!=="rookie"};}
  PC_KIND[E.ev].make(T,E,base,r,pick);
  if(C().rep>=PC_RESCUE.rep&&!p.offers.some(o=>o.rescue)&&r()<PC_RESCUE.p)pcRescueMake(T,E,r);
  return T;}
/* drivers remember you (since 1.76.47). p.drv keeps every driver who finished a season on your engines (by name): their
   style, skill, series, finish and season. Now and then (PC_RET) one calls again, a season or more later: better by PC_RET_SK a
   season (up to PC_RET_CAP), a tier up where one is open, and a rookie no more (steady hand or hot shoe). A driver you took to
   a title pays PC_LOYAL more. A driver you walked out on (burnt) never calls again; a veteran retires after PC_RET_VET seasons
   with you. The list keeps the last PC_DRV_N. */
const PC_RET=0.15,PC_RET_SK=0.04,PC_RET_CAP=0.92,PC_LOYAL=1.1,PC_RET_VET=3,PC_DRV_N=24;
function pcReturning(p,r,keys){const busy=new Set(p.offers.map(T=>T.name)),c=Object.values(p.drv).filter(d=>!d.burnt&&d.season<p.season-1+(d.pos>2?1:0)&&!busy.has(d.name)&&!(d.style==="veteran"&&d.n>=PC_RET_VET)&&PC_EVENTS[d.ev]);
  if(!c.length||r()>=PC_RET)return null;const d=c[Math.floor(r()*c.length)],t0=PC_EVENTS[d.ev].tier,kind=PC_EVENTS[d.ev].ev;
  const up=keys.filter(k=>PC_EVENTS[k].tier===t0+1),same=keys.filter(k=>PC_EVENTS[k].tier===t0&&PC_EVENTS[k].ev===kind),pool=up.length?up:same.length?same:keys;
  const ek=pool.find(k=>PC_EVENTS[k].ev===kind)||pool[Math.floor(r()*pool.length)];
  const style=d.style==="rookie"?(r()<0.5?"steady":"hotshoe"):d.style,seasons=Math.max(1,p.season-d.season);
  return{d,ek,style,skill:+Math.min(PC_RET_CAP,Math.max(d.skill,PC_STYLES[style].skill[0])+PC_RET_SK*seasons).toFixed(2)};}
function pcRemember(T,pos,burnt){const p=pcS(),o=p.drv[T.name]||{};
  p.drv[T.name]={name:T.name,style:o.style==="veteran"?"veteran":T.style,skill:T.skill,ev:T.ev,season:p.season,pos:burnt?(o.pos||99):pos,title:!!o.title||pos===1,n:(o.n||0)+(burnt?0:1),burnt:!!o.burnt||!!burnt};
  const ks=Object.keys(p.drv);if(ks.length>PC_DRV_N)ks.sort((a,b)=>p.drv[a].season-p.drv[b].season).slice(0,ks.length-PC_DRV_N).forEach(k=>delete p.drv[k]);}
const pcRetTxt=T=>{const R=T.ret;if(!R)return"";const E=PC_EVENTS[R.ev];
  return`${esc(pcFirst(T))} raced your engines in season ${R.season}${E?` (${R.title?"champions":"P"+R.pos} in ${E.n.toLowerCase()})`:""}${R.grad?", and is a rookie no more":""}${R.title?". Loyal: the fee is 10% richer":""}.`;};
/* the rival shops in the series (since 1.76.47): the shop that races this kind of event (RIVALS evs: Hollis the strip and the
   oval, Marlow the hill, Tidewater the pull, the bog and the boats) builds the engine in one rival car (T.shop {id, i}).
   Each round says where it finished against yours; at the season's end finishing ahead of it in the table is a head-to-head
   win (rep, their rep down, the rivals' head-to-head count), behind it a loss. */
const PC_SHOP_REP=2;
const pcPoss=n=>/s$/.test(n)?n+"'":n+"'s",pcLow=t=>/^[A-Z][a-z]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
function pcShopPick(t,E){const v=RIVALS.find(x=>x.evs.includes(E.ev));if(!v||!t.rivals.length)return;const r=rnRng((t.seed^0x5809)>>>0),n=t.rivals.length;
  t.shop={id:v.id,i:Math.min(n-1,Math.floor(n*(0.5+0.5*r())))};}   // a car from the stronger end of the list where the list is ordered (the drags)
const pcShop=T=>T.shop&&RIVALS.find(x=>x.id===T.shop.id)&&T.rivals[T.shop.i]?RIVALS.find(x=>x.id===T.shop.id):null;
function pcShopEnd(T,mult){const v=pcShop(T);if(!v)return null;const rv=T.rivals[T.shop.i],won=T.pts>=rv.pts,s=rivS(),c=C();
  if(won){s.hist.won++;if(!s.hist.beat||typeof s.hist.beat!=="object")s.hist.beat={};s.hist.beat[v.id]=(s.hist.beat[v.id]||0)+1;c.rep+=Math.round(PC_SHOP_REP*mult);s.r[v.id]=Math.max(0,s.r[v.id]-Math.max(2,s.r[v.id]*0.02));}
  else{s.hist.lost++;s.r[v.id]=Math.min(RIV_MAX,s.r[v.id]+Math.max(2,s.r[v.id]*0.02));}
  logEvent(won?`Your engines finished the season ahead of ${pcPoss(v.name)} (${rv.n})`:`${pcPoss(v.name)} engine (${rv.n}) finished the season ahead of yours`,won?"good":"bad");
  return{n:v.name,won,rep:won?Math.round(PC_SHOP_REP*mult):0};}
/* a rescue contract (since 1.76.46): a team whose engine supplier went bust calls with PC_RESCUE.rd rounds raced, near the
   back of the table. Join for the rest of the season: the fee is PC_RESCUE.pay richer, the budget is what's left of theirs.
   T.rfr: where the team finished each round so far (0 = first, 1 = last), so the points are the same at the offer and the signing */
const PC_RESCUE={rep:40,p:0.22,rd:3,pay:1.3,bud:0.8};
function pcRescueMake(T,E,r){T.rescue=PC_RESCUE.rd;T.pay=Math.round(T.pay*PC_RESCUE.pay/1000)*1000;T.budget=Math.round(T.budget*PC_RESCUE.bud/500)*500;
  T.rfr=[];for(let i=0;i<T.rescue;i++)T.rfr.push(+(0.5+0.5*r()).toFixed(3));T.rpts=pcRescueRounds(T,E,null).pts;}
/* the rounds before you joined: the team's places from T.rfr, the rivals' drawn on the season's own stream */
function pcRescueRounds(T,E,riv){const K=PC_KIND[E.ev],n=(riv||K.rivals(Object.assign({},T),E,rnRng((T.seed^0x7EA)>>>0))).length+1,slot=K.slot||(i=>i+1),r=rnRng((T.seed^0x5C0E)>>>0),out={pts:0,hist:[],riv:new Array(n-1).fill(0)};
  for(let j=0;j<T.rescue;j++){const me=Math.min(n-1,Math.floor(T.rfr[j]*n)),ids=[];for(let i=0;i<n-1;i++)ids.push(i);
    for(let i=ids.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[ids[i],ids[k]]=[ids[k],ids[i]];}ids.splice(me,0,-1);
    ids.forEach((id,pos)=>{const pl=slot(pos,n),pt=K.pts(pl);if(id<0){out.pts+=pt;out.hist.push({r:j+1,t:"Old supplier: "+K.placeTxt({place:pl,of:n,sat:false,broke:false}),pts:pt,k:""});}else out.riv[id]+=pt;});}
  return out;}
/* the Showroom hall brings a fourth team to the table. A passed offer leaves its slot empty until the week closes
   (p.passW, p.passN), so Pass is a choice and not a free reroll. */
function pcRefill(){const p=pcS();if(pcFull())return;const TT=pcTeams(),clash=o=>TT.some(T=>T.ev===o.ev||T.team===o.team||T.name===o.name);   // a second team: another series, another team and driver
  p.offers=p.offers.filter(T=>!(T.exp<C().week)&&!clash(T));
  const n=PC_OFFERS+(has("hall")&&!dev()?1:0)-(p.passW===C().week?p.passN:0);
  const s1=pcSeason1(),sl=!s1&&p.slump&&!dev();let ok=sl&&p.offers.length<n?p.offers.filter(T=>pcSlumpOk(T)).length:0;
  const no=o=>clash(o)||(s1&&!pcSeason1Ok(o))||(sl&&ok<PC_SLUMP.n&&!pcSlumpOk(o));
  while(p.offers.length<n){let o=pcMake();for(let i=0;i<(s1||sl?PC_SEASON1.tries:30)&&no(o);i++)o=pcMake();if(clash(o))break;p.offers.push(o);if(sl&&pcSlumpOk(o)){o.up=1;ok++;}}}
/* sign a contract: the season's rivals are fixed now, so the points table means something. Round 1 is next week. */
function pcSign(T){const p=pcS(),E=PC_EVENTS[T.ev],r=rnRng((T.seed^0x7EA)>>>0);
  const t=Object.assign({},T,{round:0,spent:0,pts:0,wear:0,cost:0,hash:null,cfg:null,broken:false,hist:[],w0:C().week,due:C().week+1,map:"race",engines:0});delete t.exp;
  t.rivals=PC_KIND[E.ev].rivals(t,E,r);
  pcShopPick(t,E);
  if(T.rescue){const R=pcRescueRounds(T,E,t.rivals);t.round=T.rescue;t.pts=R.pts;t.hist=R.hist;t.rivals.forEach((x,i)=>{x.pts=R.riv[i];});}
  const o1=p.team;if(o1){if(t.due%2===o1.due%2)t.due++;p.team2=t;}else p.team=t;   // the second team's rounds fall on the other weeks
  p.offers=[];if(E.tier>=4)p.nitro++;
  if(t.rescue)logEvent(`${t.team} were stranded after round ${t.rescue}: you take over their engines from round ${t.rescue+1}`,"");
  logEvent(`Signed with ${t.team} to supply ${E.n.toLowerCase()} engines: ${fmt$(t.budget)} parts budget, ${fmt$(t.pay)} season fee`,"good");achCheck({type:"team"});return t;}
/* race-day weather (since 1.76.35). The calendar sets the mean: career week 1 is early May, July is warmest (about 21 °C)
   and the mean never drops under 5 °C (the winter rounds run down south). Each round draws its own day around it, and the
   drags visit a different strip each round (PC_STRIPS, by altitude). The team card shows the forecast; race day lands
   within a couple of degrees of it. The field's power moves with the air, as density^PC_AIR_K: an atmospheric engine
   feels the air a little more than that and a blown one less, so the tune matters round to round. */
const PC_STRIPS=[{n:"Lakeshore Dragway",alt:180},{n:"Gopher Valley Dragway",alt:420},{n:"Prairie Sky Motorplex",alt:600},{n:"Red Butte Strip",alt:760},{n:"Coulee Raceway",alt:1050},{n:"Bow River Raceway",alt:1100}];
const PC_MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"],PC_AIR_K=0.8;
const pcWoy=w=>((w-1)+18)%52;
function pcRho(t,h,alt){const T=t+273.15,p=101325*Math.pow(1-2.25577e-5*alt,5.25588),pv=h/100*611.21*Math.exp((18.678-t/234.5)*(t/(257.14+t)));return(p-pv)/(287.05*T)+pv/(461.5*T);}
/* the weather for the team's next (or current) round, on race week T.due. day: race day itself, not the forecast */
function pcWx(T,day){const K=pcK(T),woy=pcWoy(T.due),c=Math.cos(2*Math.PI*(woy-28.5)/52),rs=pcRoundSeed(T),r=rnRng((rs^0x3A7E)>>>0);
  let t=Math.max(5,4+17*c)+rnGauss(r)*5,h=45+12*c+rnGauss(r)*15;const st=K.site?K.site(T,r):null;   // the venue: a strip, a hill; null for a series with one home
  if(day){const d=rnRng((rs^0x0DA7)>>>0);t+=rnGauss(d)*1.5;h+=rnGauss(d)*6;}
  const bt=pcMidOn(T)?T.mid:null;if(bt==="heat")t+=10;else if(bt==="rain"){t-=5;h+=25;}
  t=Math.round(Math.min(bt==="heat"?42:38,Math.max(-2,t)));h=Math.round(Math.min(92,Math.max(12,h)));const alt=st?st.alt:500;
  const W={t,h,alt,strip:st?st.n:"",site:st,mon:PC_MONTHS[Math.floor(woy*12/52)],k:Math.pow(pcRho(t,h,alt)/pcRho(20,40,500),PC_AIR_K)*(T.revCap&&T.round>=T.revRd?0.98:1)};
  if(K.cond)K.cond(T,W,rnRng((rs^0xC0D)>>>0),day);   // the kind's own conditions for the round (mud, water, track moisture), on their own stream
  return W;}
const pcWxEnv=W=>({ambientC:W.t,humidity:W.h,altitudeM:W.alt});
function pcWxTxt(W,fc,T){const d=Math.round((W.k-1)*100),feel=W.k<0.96?"thin air":W.k>1.04?"cool, dense air":W.t>=30?"a hot one":"",fld=Math.abs(d)>=2?`the field ${fc?"will be":"was"} ${d>0?"up":"down"} about ${Math.abs(d)}% on power`:"";
  const K=T?pcK(T):null,more=K&&K.condTxt?K.condTxt(W,fc):"";
  return`${W.strip?`${W.strip} (${W.alt.toLocaleString()} m), `:""}${W.t} °C, ${W.h}% humidity${feel||fld?": "+[feel,fld].filter(Boolean).join(", "):""}${more?`. ${more}`:""}`;}
/* the season's beats (since 1.76.35; a table drawn three times a season since 1.76.46). After rounds 2, 4 and 6 the season
   throws in something for the next round (PC_BEAT_AT; the finale is set for round 8). Each beat comes up once a season.
   T.mid is the beat, T.midRd the round index it lands on, T.beats the ones used. A beat's when(T) says whether it can come up now
   (kind: only these kinds of series; after: only after these rounds), now(T) does what happens the moment it is drawn, t(T) reads it out.
     showcase  double points and double the round bonus, for everyone
     ask       the driver wants something (by style); deliver it and the team pays PC_ASK of the season fee and rep
     away      (oval) the round visits the other surface
     tech      after a win: the series tears the engine down to check it; the team's budget pays and it goes back fresh
     rule      a rev limit from the next round to the end of the season, just under the season engine's redline; the field
               loses 2% too
     double    a double-header: the next round runs the same week, no time for a freshen-up
     rain      the round is rained out and runs a week late, on a cool, damp evening
     injury    the driver is hurt; a rookie fills in for two rounds
     heat      a heat wave: race day 10 °C over the usual
     finale    (drawn after round 6, for round 8) the season finale pays double points */
const PC_BEAT_AT=[2,4,6],PC_ASK=0.1,PC_TECH=0.12,PC_REV=0.94,PC_SUB_SK=0.5;
const PC_ASKS={steady:{t:"wants the engine at 90% reliability or better on race day"},hotshoe:{t:"wants more power: 5% over the season engine"},
  rookie:{t:"wants a fresh engine for the big one: freshen it up or build new"},veteran:{t:"says the team needs a podium this round"}};
const PC_BEATS={
  showcase:{w:2,t:T=>"It's the series' showcase: double points for every car, and double the round bonus."},
  ask:{w:3,now(T){if(T.style==="hotshoe")T.askHp=Math.round((T.hp||0)*1.05);},t:T=>`${pcFirst(T)} ${PC_ASKS[T.style].t}. Deliver and the team pays ${fmt$(Math.round(T.pay*PC_ASK/50)*50)}.`},
  away:{w:2,kind:["oval"],t:T=>`The series visits ${SIM.ovalTrack(pcTk(T)).n} for one round: a different surface, the same engine.`},
  tech:{w:3,when:T=>!!T.hist.length&&T.hist[T.hist.length-1].k==="good"&&T.hash!=null,
    now(T){T.techCost=Math.round(T.cost*PC_TECH*pcToolK()/50)*50;T.spent+=T.techCost;T.wear=0;},
    t:T=>`Tech tore the engine down after the win to check it was legal. It was: the team paid ${fmt$(T.techCost||0)} and it went back together fresh.`},
  rule:{w:1,when:T=>!T.revCap&&T.cfg&&T.cfg.redline>0,now(T){T.revCap=Math.max(3000,Math.floor(T.cfg.redline*PC_REV/100)*100);T.revRd=T.round;},
    t:T=>`Rule change: the series caps revs at ${T.revCap.toLocaleString()} rpm from round ${T.revRd+1} to the end of the season, to slow the quick cars. The field loses about 2%.`},
  double:{w:2,after:[2,4],now(T){T.due=C().week;T.dh=T.round;},t:T=>`A double-header: round ${T.midRd+1} runs this same week, straight after the last. No time to freshen it up in between.`},
  rain:{w:2,now(T){T.due++;},t:T=>`Round ${T.midRd+1} is rained out on the day and runs a week late, on a cool, damp evening.`},
  injury:{w:1,now(T){const r=rnRng((T.seed^0x1A7)>>>0);let n;do{n=PC_FIRST[Math.floor(r()*PC_FIRST.length)]+" "+PC_LAST[Math.floor(r()*PC_LAST.length)];}while(n===T.name);T.sub={n,until:T.round+2};},
    t:T=>`${pcFirst(T)} is hurt and sits out two rounds. ${T.sub?T.sub.n:"A rookie"} fills in for rounds ${T.midRd+1} and ${T.midRd+2}: green, but keen.`},
  heat:{w:2,t:T=>`A heat wave is forecast for round ${T.midRd+1}: race day will be about 10 °C over the usual.`},
  finale:{w:3,after:[6],now(T){T.midRd=PC_ROUNDS-1;},t:T=>"The season finale pays double points for every car, and double the round bonus."}};
/* draw a beat after round T.round (2, 4 or 6), for the next round; old saves (one beat after round 4) carry on as they were */
function pcMidPick(T){const used=T.beats||[],K=pcK(T),kind=PC_EVENTS[T.ev].ev,rd=T.round;
  const ks=Object.keys(PC_BEATS).filter(k=>{const B=PC_BEATS[k];return!used.includes(k)&&(!B.kind||B.kind.includes(kind)||(K.mids||[]).includes(k))&&(!B.after||B.after.includes(rd))&&(!B.when||B.when(T));});
  if(!ks.length)return null;const r=rnRng((T.seed^0x1D5E^(rd*7919))>>>0),tot=ks.reduce((a,k)=>a+PC_BEATS[k].w,0);let x=r()*tot;
  for(const k of ks){x-=PC_BEATS[k].w;if(x<0)return k;}return ks[ks.length-1];}
function pcBeat(T){const k=pcMidPick(T);if(!k)return null;T.mid=k;T.midRd=T.round;(T.beats=T.beats||[]).push(k);const B=PC_BEATS[k];if(B.now)B.now(T);return k;}
const pcMidRd=T=>T.midRd!=null?T.midRd:4;
const pcMidOn=T=>!!T.mid&&hasOwn(PC_BEATS,T.mid)&&T.round===pcMidRd(T);
const pcTk=T=>pcMidOn(T)&&T.mid==="away"?(T.track==="clay"?"paved":"clay"):T.track;
function pcMidTxt(T){const B=PC_BEATS[T.mid];return B?B.t(T):"";}
/* the driver on race day: a stand-in while the regular is hurt */
const pcSub=T=>T.sub&&T.round<T.sub.until?T.sub:null;
/* whether the driver's ask is met: steady and rookie by the engine going in, hot shoe by its power, veteran by the result */
function pcAskMet(T,o){if(T.style==="steady")return o.rel>=90;if(T.style==="hotshoe")return!!T.hp&&o.hp>=T.askHp;if(T.style==="rookie")return o.wear0===0;return o.podium;}
/* the engine's place in the field on power, for an offer or the season card */
function pcRead(T){const E=PC_EVENTS[T.ev],cert=C().cert,ok=!!(cert&&cert.ok&&cert.hash===cfgHash(S.cfg)),res=ok?cert.res:quick;if(!res)return"";
  const hp=Math.round(res.peakHp),{lo,hi}=pcK(T).range(T,E);
  const where=hp<lo*0.9?"well off the pace":hp<(lo+hi)/2*0.97?"near the back":hp<hi?"mid-pack":"up front";let but="";
  if(E.na&&!pcIsNA(S.cfg))but=", but it's blown or on nitrous, and the class is naturally aspirated";
  else but=pcK(T).but(T,E,res,hp)||"";
  return`Your ${ok?"certified":"uncertified"} ${hp.toLocaleString()} hp ${esc(engineName())} would run ${where} on power${but}.`;}
function pcIsNA(c){return c.asp==="na"&&(c.nitrous||"none")==="none";}
const pcToolK=()=>has("tool")&&!dev()?0.75:1;
/* what this build costs the season: the first build in full; a different build a teardown plus any parts that cost more;
   the season engine again costs nothing, or a rebuild if it broke.
   A rebuild the team can't afford still happens: the shop covers what the budget is short (own), never more than the round pays. It used to leave the
   team sitting out the rest of the season with no pay at all */
function pcNeed(T,cost,cfg=S.cfg){const same=T.hash!=null&&T.hash===cfgHash(cfg);
  if(same){if(!T.broken)return{kind:"none",need:0};const all=Math.round(T.cost*PC_FIX*pcToolK()),need=Math.min(all,pcLeft(T));return{kind:"fix",need,own:Math.min(all-need,Math.round(T.pay*PC_RETAIN))};}
  if(T.hash==null)return{kind:"build",need:cost};
  return{kind:"change",need:Math.round((cost*PC_TEAR+Math.max(0,cost-T.cost))*pcToolK())};}
/* what stands between this build and race day: a certified pull of a new build, the money left, the class rules, what the style asks for */
function pcChecks(T){const E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],h=cfgHash(S.cfg),same=T.hash!=null&&T.hash===h,cert=C().cert,certOk=!!(cert&&cert.ok&&cert.hash===h),o=[];
  let res=certOk?cert.res:quick;
  if(res&&same&&T.rotG)res=Object.assign({},res,{rel:Math.min(100,res.rel+T.rotG)});   // a rotary signed before seals wore (rotKeep, app/state.js)
  if(!res)return{ok:false,o:[{ok:false,t:"Certify this exact build on the dyno (Test tab)"}],res:null,cost:0,need:0,kind:"build"};
  const cost=Math.round(res.cost),nd=pcNeed(T,cost),left=pcLeft(T);
  if(!same)o.push({ok:certOk,t:certOk?"Certified on the dyno":cert&&cert.hash===h&&cert.why?`Not certified: ${cert.why}`:"Certify this exact build on the dyno (Test tab)"});
  if(nd.kind==="build")o.push({ok:nd.need<=left,t:`The build: parts ${fmt$(cost)} of ${fmt$(left)}${cost>left?` (${fmt$(cost-left)} over)`:""}`});
  else if(nd.kind==="change")o.push({ok:nd.need<=left,t:`Engine change: ${fmt$(nd.need)} of ${fmt$(left)} left${nd.need>left?` (${fmt$(nd.need-left)} short)`:""}`});
  else if(nd.kind==="fix")o.push({ok:true,wn:nd.own>0,t:nd.own>0?`Rebuild after the breakage: ${fmt$(nd.need+nd.own)}. The team has ${fmt$(left)} left, so your shop covers ${fmt$(nd.own)}`:`Rebuild after the breakage: ${fmt$(nd.need)} of ${fmt$(left)} left`});
  else o.push({ok:true,t:`The season engine${T.wear>0?`, worn: reliability −${Math.round(T.wear)}%`:", fresh"}`});
  if(nd.kind!=="none"){const n=(T.engines||0)+1;o.push({ok:true,wn:n>PC_ENGINES,t:n>PC_ENGINES?`Engine ${n}: the season allows ${PC_ENGINES}, so it starts this round from the back`:`Engine ${n} of the ${PC_ENGINES} the season allows`});}
  for(const x of pcK(T).rules(T,E,res))o.push(x);
  const ak=pcRuleChk(T,res);if(ak)o.push(ak);
  if(T.revCap&&T.round>=T.revRd)o.push({ok:true,wn:S.cfg.redline>T.revCap,t:`Series rev limit ${T.revCap.toLocaleString()} rpm${S.cfg.redline>T.revCap?`: the ${S.cfg.redline.toLocaleString()} rpm redline is held to it`:""}`});
  if(E.na)o.push({ok:pcIsNA(S.cfg),t:"Naturally aspirated, no nitrous"});
  if(st.rel)o.push({ok:Math.round(res.rel)>=st.rel,t:`Reliability ${Math.round(res.rel)}% (wants ${st.rel}%)`});
  return{ok:o.every(x=>x.ok),o,res,cost,need:nd.need,own:nd.own||0,kind:nd.kind};}
/* race day on the strip: the team's car with your engine (cfg) against the series' seven rivals (their power grows a little
   each round), then qualifying and an 8-car heads-up ladder (rnJudge, rnPairs: the race-night rules), run to the end so every
   car scores. Your car's pass is the real SIM.dragPass each round, so a launch, a manifold or a turbo can let go; on top of
   that the engine's reliability (less its wear) and the driver's style make a chance it breaks on any pass. sat: sitting out.
   o: the morning's call, {M: the map, sk: the driver's skill on it, back: a fresh engine past the allowance, seeded last} */
const pcMap=T=>PC_MAPS[T.map]||PC_MAPS.race;
function pcMapSk(T){const like=PC_MAP_LIKE[T.style],m=T.map||"race";if(!like||m==="race")return 0;return m===like?PC_MAP_SK:-PC_MAP_SK;}
/* the map on the engine: its torque (so its power) and its reliability for the day */
function pcMapRes(res,M){if(M.k!==1){for(const a of ["torque","naTorque","power","n2oTq"])if(Array.isArray(res[a]))res[a]=res[a].map(v=>v*M.k);res.peakHp*=M.k;res.peakTq*=M.k;}
  res.rel=Math.max(0,Math.min(100,res.rel+M.rel));return res;}
function pcDragDay(T,sat,cfg,o){const E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],rs=pcRoundSeed(T),r=rnRng((rs^0x5EED)>>>0),W=pcWx(T,true),env=Object.assign({},S.env,stdCell(),pcWxEnv(W)),up=(1+PC_FIELD_UP*T.round)*W.k;
  const res=pcMapRes(SIM.dragPrep(cfg,env),o.M),rel=Math.max(0,res.rel-T.wear),sk=o.sk,car=Object.assign(carVeh({body:E.body}),{redline:cfg.redline,auto:true,holdTime:1.0});car.mass=SIM.dragMass(car.mass,res.kg);car.tyreTemp=car.tyre==="street"?0.3:0.8;
  const field=T.rivals.map((rv,i)=>{const hp=Math.round(T.fieldHp*rv.k*up*(0.97+0.06*r())),ai=SIM.ovalAiRes(hp,(rs+i*7919)>>>0);
    const v=Object.assign(carVeh({body:E.body}),{redline:ai.redline,auto:true,noFail:true,holdTime:1.0});v.mass=SIM.dragMass(v.mass,ai.kg);v.tyreTemp=v.tyre==="street"?0.3:0.8;
    let q=null;try{q=SIM.dragPass(ai,v);}catch(e){}
    const lb=v.mass*2.2046,et=q&&q.et?q.et:+Math.min(39,5.825*Math.cbrt(lb/hp)).toFixed(3),mph=q&&q.mph?q.mph:+(234*Math.cbrt(hp/lb)).toFixed(1),sk=rv.sk;
    return{name:rv.n,car:rv.car,hp,mean:et,mph,sd:+(et*(0.003+0.006*(1-sk))).toFixed(3),rt:+(0.035+0.07*(1-sk*0.6-r()*0.4)).toFixed(3),rtSd:+(0.012+0.02*(1-sk)).toFixed(3),brk:+(0.012+0.04*r()).toFixed(3),red:+(0.01+0.035*r()).toFixed(3),dial:null};});
  const haz=(100-rel)/100*0.12*st.wear*pcLuckK(),rtM=0.035+0.07*(1-sk)-(T.style==="hotshoe"?0.012:0),rtSd=0.01+0.02*(1-sk),redK=0.008+0.03*(1-sk)+(T.style==="hotshoe"?0.012:0);
  const mine=()=>{if(sat)return{rt:0.5,et:null,broke:true,why:"Sat out."};let q=null;try{q=SIM.dragPass(res,Object.assign({},car));}catch(e){}
    const rt=r()<redK?-+(0.002+0.03*r()).toFixed(3):+Math.max(0.005,rtM+rnGauss(r)*rtSd).toFixed(3);
    if(!q||q.et==null||q.broke)return{rt,et:null,broke:true,why:q&&q.reasons&&q.reasons[0]?q.reasons[0]:"It didn't make it down the track."};
    if(r()<haz)return{rt,et:null,broke:true,why:`The engine let go${T.wear>8?" (it was due a freshen-up)":res.firstToFail?` (${res.firstToFail.toLowerCase()} was the weak link on the dyno)`:""}.`};
    return{rt,et:+(q.et*(1+rnGauss(r)*(0.002+0.006*(1-sk)))).toFixed(3),mph:q.mph,broke:false};};
  const f3=v=>v==null?"—":v.toFixed(3),rtTxt=v=>v<0?"red light":f3(v).replace(/^0/,"");
  const lines=[`Round ${T.round+1}: ${pcWxTxt(W,false,T)}.`],q0=mine(),Q=[q0].concat(field.map(f=>rnRivalPass(f,r,0))),places=new Array(8).fill(null);
  let out=q0.broke,broke=q0.broke&&!sat,why=sat?"":q0.why,best=q0.et,wp=sat?null:{rd:"Qualifying",me:q0};   // wp: the last pass it made, for Watch it
  const seeds=[0,1,2,3,4,5,6,7].sort((a,b)=>(Q[a].et==null?99:Q[a].et)-(Q[b].et==null?99:Q[b].et)||a-b);
  if(o.back&&!sat){seeds.splice(seeds.indexOf(0),1);seeds.push(0);}   // the engine past the allowance: seeded last whatever it ran
  const fq=`The field ran ${f3(Math.min(...Q.slice(1).map(x=>x.et||99)))} to ${f3(Math.max(...Q.slice(1).map(x=>x.et||0)))}.`;
  if(sat)lines.push(`Sat this round out. ${fq}`);else if(q0.broke)lines.push(`Qualifying: broke. ${q0.why}`);
  else lines.push(`Qualifying: ${f3(q0.et)} @ ${Math.round(q0.mph)} mph, seeded #${seeds.indexOf(0)+1} of 8${o.back?" (the extra engine starts from the back)":""}. ${fq}`);
  let pairs=rnPairs(seeds).map(([a,b])=>({a,b,win:null}));const RN=["Quarter-final","Semi-final","Final"],LOSE=[5,3,2];
  const solo=rv=>{const pa=rnRivalPass(rv,r,0);return Object.assign({x:pa.broke?402*pa.at:402,dq:false},pa);};
  for(let ri=0;ri<3;ri++){
    for(const m of pairs){
      if(m.a!==0&&m.b!==0){const j=rnJudge(solo(field[m.a-1]),solo(field[m.b-1]),false);m.win=j.w===0?m.a:m.b;}
      else{const oi=m.a===0?m.b:m.a,rv=field[oi-1];
        if(out){m.win=oi;if(!q0.broke)lines.push(`${RN[ri]} vs ${rv.name}: couldn't make the call, the engine was finished.`);}
        else{const me=mine(),op=solo(rv),j=rnJudge(Object.assign({x:me.broke?200:402,dq:false},me),op,false),won=j.w===0;
          if(me.et!=null)best=Math.min(best,me.et);
          const how=j.why==="red"?(me.rt<0?"red light":"they red-lit"):j.why==="dnf"||j.why==="dnf2"?(me.broke?"broke":"they broke"):`${rtTxt(me.rt)} / ${f3(me.et)} against ${rtTxt(op.rt)} / ${f3(op.et)}${j.holeshot?" (holeshot)":""}`;
          lines.push(`${RN[ri]} vs ${rv.name}: ${won?"won":"lost"}, ${how}.`);m.win=won?0:oi;wp={rd:RN[ri],me,op,rv,won};
          if(me.broke){broke=true;out=true;why=me.why;lines.push(me.why);}}}
      places[m.win===m.a?m.b:m.a]=LOSE[ri];}
    if(ri<2)pairs=rnNextPairs(pairs);else places[pairs[0].win]=1;}
  if(q0.broke)places[0]=9;
  return{place:places[0],of:8,broke,why,lines,best,rpos:T.rivals.map((x,i)=>places[i+1]),sat:!!sat,rel,watch:wp?pcwDragRec(T,E,cfg,wp,q0,field):null};}
/* race day on the oval: the team's driver in the 25-lap feature from a drawn grid spot, against the series' eleven regulars
   (ovalRoster for the season, ovalCarRun for the night, the same cars and sim the oval night uses; their power grows a little
   each round and their luck is drawn fresh). The sim's own failures are on; wear and a hard driver add a worn-out failure. */
function pcOvalDay(T,sat,cfg,o){const E=PC_EVENTS[T.ev],k=E.cls,tk=pcTk(T),st=PC_STYLES[T.style],seed=pcRoundSeed(T),r=rnRng((seed^0x0A1)>>>0),W=pcWx(T,true),env=Object.assign({},S.env,stdCell(),pcWxEnv(W)),up=(1+PC_FIELD_UP*T.round)*W.k;
  const res=pcMapRes(SIM.ovalPrep(cfg,env),o.M),rel=Math.max(0,res.rel-T.wear);
  const roster=ovalRoster(k,T.seed>>>0).map(x=>Object.assign({},x,{hp:Math.round(x.hp*up),res:null,dnfH:false,dnfF:r()<0.08,dnfAt:r()}));
  const ids=roster.map(x=>x.i);if(!sat)ids.push("me");
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  if(o.back&&!sat){ids.splice(ids.indexOf("me"),1);ids.push("me");}   // the engine past the allowance: last on the grid
  const gm=ids.indexOf("me"),cars=[];ids.forEach((id,g)=>{if(id!=="me")cars.push(ovalCarRun(roster[id],k,seed,"feature",OVAL_FEAT,ovalGridOff(g),OVAL_HEAT,0.6,tk));});cars.forEach(c=>{c.cut=null;});
  const rows=cars.map(c=>c.dnf?{n:c.n,i:c.id,dnf:true,laps:c.cross.filter(x=>x<c.dnf.t).length}:{n:c.n,i:c.id,laps:OVAL_FEAT,time:c.fin});
  let pr=null;
  if(!sat){const L=SIM.ovalTrack(tk).len,veh={cls:k,track:tk,tyre:"med",grille:"mid",finalK:1,redline:cfg.redline,idle:SIM.isDiesel&&SIM.isDiesel(cfg)?720:Math.max(750,cfg.cam>70?1100:850),
      seed:(seed^0xBEEF)>>>0,laps:OVAL_FEAT,off:ovalGridOff(gm),night:SIM.ovalNight(seed,tk),moist:0.6,lap0:OVAL_HEAT};
    veh.gap=(s,t)=>{let g=Infinity;for(const c of cars){const a=ovalAt(c,t);if(!a)continue;const d=(((a.s-s)%L)+L)%L;if(d<g&&d>1.2)g=d;}return g;};
    if(r()<(100-rel)/100*0.3*st.wear*pcLuckK())veh.wornAt=Math.max(3,Math.round(OVAL_FEAT*(0.3+0.6*r())));
    pr=SIM.ovalPass(res,veh,o.sk,0.05).result();const meT=pr.laps.reduce((a,b)=>a+b,0);
    rows.push(pr.finished?{n:pcFirst(T)+" (yours)",me:true,laps:OVAL_FEAT,time:meT}:{n:pcFirst(T)+" (yours)",me:true,dnf:true,laps:pr.lapN||0});}
  rows.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||b.laps-a.laps||(a.dnf?0:a.time-b.time));
  const order={};rows.forEach((x,i)=>{if(!x.me)order[x.i]=i+1;});
  const lines=[`Round ${T.round+1}: ${pcWxTxt(W,false,T)}.`],top5="Top five: "+rows.slice(0,5).map((x,i)=>`${i+1}. ${x.n}`).join(" · ");
  const rpos=T.rivals.map(x=>order[x.i]);
  if(sat){lines.push(`${SIM.ovalTrack(tk).n}, 25-lap feature. Sat this round out.`);lines.push(top5);return{place:99,of:rows.length+1,broke:false,why:"",lines,best:null,rpos,sat:true,rel};}
  const place=rows.findIndex(x=>x.me)+1,broke=!pr.finished,why=broke?(pr.reasons&&pr.reasons[0])||"The engine let go.":"";
  lines.push(`${SIM.ovalTrack(tk).n}, 25-lap feature. Started P${gm+1} of ${rows.length}${o.back?" (the extra engine starts at the back)":""}${broke?`, out on lap ${(pr.lapN||0)+1}.`:`, finished P${place}.`}`);
  if(pr.best)lines.push(`Best lap ${pr.best.toFixed(2)} s · top ${Math.round(pr.maxKmh/1.609)} mph · ${pr.coolPeak} °C peak coolant.`);
  if(broke)lines.push(why);else if(pr.reasons&&pr.reasons.length)lines.push(pr.reasons[0]);
  lines.push(top5);
  return{place,of:rows.length,broke,why,lines,best:pr.best||null,rpos,sat:false,rel,watch:pcwOvalRec(T,k,tk,seed,roster,ids,pr)};}
/* the kinds of series. Each entry:
     needHp(E)               the field's power a series needs the shop's dyno to read before it calls
     make(T,E,base,r,pick)   the kind's own fields on a new offer (the drag field's power and car; the oval track and number)
     rivals(T,E,r)           the season's rivals, [{n, pts, ...}], fixed at the signing
     back(n,T)               the kind's fields carried to an asked-back offer
     site(T,r)?              the round's venue {n, alt} (a strip, a hill), drawn on the weather's stream; none: one home
     cond(T,W,r,day)?        the kind's own conditions added to the round's weather W; condTxt(W,fc)? reads them out
     range(T,E)              {lo, hi}: the field's power, for "where the engine would run"
     but(T,E,res,hp)         a class-rule note on that read (", but ..."), or ""
     rules(T,E,res,cfg)      the class rules on the race-day checklist, [{ok, t}] (cfg: the engine, the bench's when left out)
     day(T,sat,cfg,o)        race day: {place, of, broke, why, lines, best, rpos (each rival's place, by index), rbest? (each rival's distance), sat, rel}
     pts(place)              the points for a place; placeTxt(out) the result in a few words
     slot(i,n)?              the place of the car that finished i-th (from 0) of n, if places aren't 1..n (the drag ladder)
     eff(out)                the place that counts for the podium, bonus and rep (99: nothing)
     fieldTxt(T,E), where(T) the offer card's lines; mids? extra mid-season beats; setupTxt(T)? whose setup the team runs */
const PC_KIND={
  drag:{needHp:E=>E.budget[0]/pcHpPer(E)*0.9,
    make(T,E,base,r,pick){T.fieldHp=Math.round(Math.min(base/pcHpPer(E)*(0.9+0.2*r()),dynoCap().hp*0.9));T.car=pick(RN_CARS[E.body]||RN_CARS.street);},
    rivals(T,E,r){const drv=RN_DRV.filter(n=>n!==T.name),cars=(RN_CARS[E.body]||RN_CARS.street).slice(),ks=[0.86,0.93,0.97,1.0,1.03,1.08,1.15],take=a=>a.splice(Math.floor(r()*a.length),1)[0];
      return ks.map(k=>({n:take(drv),car:take(cars)||E.body,k,sk:+(0.45+0.5*r()).toFixed(2),pts:0}));},
    back(n,T){n.fieldHp=Math.round(Math.min(T.fieldHp*1.12,dynoCap().hp*0.95));n.car=T.car;},
    site:(T,r)=>PC_STRIPS[Math.floor(r()*PC_STRIPS.length)],
    range:T=>({lo:T.fieldHp*0.88,hi:T.fieldHp*1.15}),
    but:(T,E,res,hp)=>E.body==="street"&&hp>600?", though street tyres won't use much of it":"",
    rules:()=>[],
    day:pcDragDay,slot:i=>[1,2,3,3,5,5,5,5][i]||9,
    pts:pl=>PC_PTS_DRAG[pl]||0,placeTxt:o=>o.sat?"Sat out":RN_PLACE[o.place]||"Out early",eff:o=>o.sat?99:o.place,
    fieldTxt:T=>`The field makes about ${Math.round(T.fieldHp*0.88/10)*10}–${Math.round(T.fieldHp*1.15/10)*10} hp, and finds a little more every round.`,
    where:T=>esc(T.car)},
  oval:{needHp:E=>SIM.OVAL_CLASSES[E.cls].field.hp*1.1,
    make(T,E,base,r){T.track=r()<0.35?"paved":"clay";T.num=1+Math.floor(r()*98);},
    rivals:(T,E)=>ovalRoster(E.cls,T.seed>>>0).map(x=>({n:x.n,i:x.i,pts:0})),
    back(n,T){n.track=T.track;n.num=T.num;},
    range(T,E){const F=SIM.OVAL_CLASSES[E.cls].field;return{lo:F.hp-F.sd,hi:F.hp+F.sd};},
    but(T,E,res){const C0=SIM.OVAL_CLASSES[E.cls],ci=Math.round(SIM.ovalCi(res));return ci>C0.ci?`, but at ${ci} ci it's over the class's ${C0.ci}`:"";},
    rules(T,E,res){const C0=SIM.OVAL_CLASSES[E.cls],ci=Math.round(SIM.ovalCi(res));return C0.ci<9999?[{ok:ci<=C0.ci,lim:true,t:`Engine size ${ci} ci (the class takes ${C0.ci} ci and under)`}]:[];},
    day:pcOvalDay,
    pts:pl=>PC_PTS_OVAL[pl-1]||0,placeTxt:o=>o.sat?"Sat out":o.broke?`DNF (P${o.place} of ${o.of})`:o.place===1?"Won the feature":`P${o.place} of ${o.of}`,eff:o=>o.sat||o.broke?99:o.place,
    fieldTxt(T,E){const C0=SIM.OVAL_CLASSES[E.cls],d=C0.d.replace(/ · /g,", ");return`The field makes about ${C0.field.hp} hp. ${d.charAt(0).toUpperCase()+d.slice(1)}.`;},
    where:T=>`${SIM.ovalTrack(T.track).n} · car #${T.num}`,
    mids:["away"]}};
const pcPlaceTxt=(o,T)=>pcK(T).placeTxt(o);
const pcPts=(T,place)=>pcK(T).pts(place);
/* crew traits on race day (app/crew.js): lucky breaks less often, meticulous wears less, a whisperer's diesel or two-stroke pays more */
const pcLuckK=()=>crewT("lucky")?0.85:1;
const pcWearK=()=>(has("qlab")&&!dev()?0.7:1)*(crewT("meticulous")?0.9:1);
const pcPayK=res=>(career()&&C().prestige&&C().prestige.display?1.03:1)*crewFamK(res);
const pcFreshCost=T=>Math.round(T.cost*PC_FRESH*(crewT("owl")?0.8:1));
/* the series table: you and the rivals, by points (ties: you first, then the order they signed in) */
function pcTable(T){const v=pcShop(T);return[{n:pcFirst(T)+" (yours)",pts:T.pts,me:true}].concat(T.rivals.map((x,i)=>({n:x.n,pts:x.pts,shop:v&&i===T.shop.i?v.name:""}))).sort((a,b)=>b.pts-a.pts);}
/* why a round went as it did and what would help, in a line on the result card: the power against the field's. Quiet on a win, a breakage or a sat-out round */
function pcWhy(T,out,res,pl){if(!res||out.sat||out.broke||pl===1)return"";const hp=Math.round(res.peakHp),{lo,hi}=pcK(T).range(T,PC_EVENTS[T.ev]),r=x=>(Math.round(x/10)*10).toLocaleString("en-CA"),left=pcLeft(T),bud=left>0?` The team has ${fmt$(left)} left for parts.`:"";
  const f=`your ${hp.toLocaleString("en-CA")} hp against a field of about ${r(lo)} to ${r(hi)}`;
  return hp<(lo+hi)/2*0.97?`Short on power: ${f}. Look for more in Build.${bud}`:hp<hi?`Power is in the pack: ${f}. A little more in Build would bring the front in reach.${bud}`:"";}
/* pay day: the retainer and a top-three bonus; points for every car; rep by the finish (more at the bigger series), less for a broken engine */
function pcSettle(T,chk,out,res,auto){const p=pcS(),E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],mult=pcRepK(T),K=pcK(T);
  const pl=K.eff(out),podium=pl<=3?pl-1:null;
  const mid=pcMidOn(T)?T.mid:null,dbl=mid==="showcase"||mid==="finale"?2:1;
  const pts=out.sat?0:K.pts(out.place)*dbl;T.pts+=pts;
  T.rivals.forEach((x,i)=>{const pos=out.rpos[i];x.pts+=pos?K.pts(pos)*dbl:0;});
  const k=pcPayK(res);let fee=out.sat?0:Math.round(T.pay*PC_RETAIN*k/50)*50;const bonus=podium!=null?Math.round(T.pay*PC_RBONUS[podium]*(pl===1?(st.winK||1):1)*k*dbl/50)*50:0;
  const base=out.sat?0:pl<=3?[4,3,2][pl-1]:pl<=Math.floor(out.of/2)?1:0;let rep=out.broke&&pl!==1?-Math.round(2*mult):Math.round(base*mult);
  if(mid==="ask"){const met=!out.sat&&pcAskMet(T,{rel:out.rel||0,hp:res?res.peakHp:0,wear0:T.wear,podium:podium!=null}),ap=met?Math.round(T.pay*PC_ASK*k/50)*50:0;
    fee+=ap;rep+=met?Math.round(2*mult):-Math.round(mult);out.lines.push(met?`${pcFirst(T)} got what they asked for: ${fmt$(ap)} from the team.`:`${pcFirst(T)} didn't get what they asked for.`);}
  const sv=pcShop(T);if(sv&&!out.sat){const rp=out.rpos[T.shop.i],rv=T.rivals[T.shop.i];if(rp)out.lines.push(`${pcPoss(sv.name)} engine (${rv.n}): ${pcLow(K.placeTxt({place:rp,of:out.of,sat:false,broke:false,best:out.rbest?out.rbest[T.shop.i]:null}))}, ${rp>out.place?"behind yours":rp<out.place?"ahead of yours":"level with yours"}.`);}
  if(!out.sat&&st.learn&&!pcSub(T))T.skill=+Math.min(st.cap||0.9,T.skill+st.learn).toFixed(2);
  C().cash+=fee+bonus;C().rep=Math.max(0,C().rep+rep);p.earned+=fee+bonus;
  if(!out.sat){p.raced++;if(pl===1)p.wins++;if(podium!=null)p.podiums++;T.wear+=PC_WEAR*st.wear*pcMap(T).wear*pcWearK();}
  if(out.broke){T.broken=true;T.breaks=(T.breaks||0)+1;}
  const txt=pcPlaceTxt(out,T),rd=T.round+1;T.hist.push({r:rd,t:txt,pts,k:pl===1?"good":out.broke?"bad":""});
  p.last={team:T.team,name:T.name,ev:T.ev,eng:auto?(T.eng||engineName()):engineName(),round:rd,season:p.season,txt,lines:out.lines,broke:out.broke,spent:chk?chk.need:0,own:chk&&chk.own||0,fee,bonus,rep,pts,win:pl===1,pl,auto:!!auto,w:C().week};
  const tip=pcWhy(T,out,res,pl);if(tip)p.last.tip=tip;
  if(out.watch)p.last.watch=out.watch;   // a few numbers to replay the race in 3D (app/team-watch.js)
  logEvent(`Team round ${rd} (${T.team}, ${E.n.toLowerCase()}): ${txt.toLowerCase()}: ${pts} pts, ${fmt$(fee+bonus)}, ${rep>=0?"+":""}${rep} rep`,pl===1?"good":out.broke?"bad":"");
  if(!out.sat){spEvent("team",{win:pl===1,finish:podium!=null});crewWork("team",{win:pl===1});}
  T.round++;T.due=C().week+PC_GAP;
  if(T.round<PC_ROUNDS&&PC_BEAT_AT.includes(T.round)&&T.midRd!==T.round&&!(T.beats==null&&T.mid)&&pcBeat(T)){p.last.mid=pcMidTxt(T);logEvent(`${T.team}: ${p.last.mid}`,"");}
  {const O=pcTeams().find(x=>x!==T);if(O&&O.due===T.due&&T.dh!==T.round&&T.round<PC_ROUNDS)T.due++;}   // two teams: a rained-out round can't land on the other team's week
  if(T.round>=PC_ROUNDS)pcSeasonEnd(T);
  achCheck({type:"team"});
  // a goal met by this round pays on top: note it on the result card, so the header and the card agree
  {const r0=C().rep,c0=C().cash;checkGoals();if(C().rep!==r0||C().cash!==c0)p.last.goal={cash:C().cash-c0,rep:C().rep-r0};}}
/* the end of round 8: the championship bonus and rep, then next season's offers (a top-two team asks you back with more money) */
function pcSeasonEnd(T){const p=pcS(),st=PC_STYLES[T.style],mult=pcRepK(T),tab=pcTable(T),pos=tab.findIndex(x=>x.me)+1;
  const bonus=pos<=3?Math.round(T.pay*PC_CBONUS[pos-1]*(pos===1?(st.winK||1):1)*pcPayK(null)/50)*50:0,rep=Math.round((pos<=3?PC_CREP[pos-1]:pos<=tab.length/2?2:0)*mult);
  const clean=!T.breaks&&T.hist.every(h=>h.t!=="Sat out");C().cash+=bonus;C().rep+=rep;p.earned+=bonus;p.seasons++;p.slump=pos>tab.length/2?1:0;if(pos===1)p.titles++;if(pos<=2)p.backs++;if(clean)p.clean++;
  if(pos===1)(C().pcTitles=C().pcTitles||[]).push({ev:T.ev,team:T.team,season:p.season,w:C().week});
  p.last.end={pos,of:tab.length,bonus,rep,pts:T.pts,top:tab.slice(0,5),spent:T.spent,budget:T.budget,back:pos<=2,clean,shop:pcShopEnd(T,mult)};
  logEvent(`Season ${p.season} with ${T.team}: ${pos===1?"CHAMPIONS":"P"+pos+" of "+tab.length}: ${fmt$(bonus)} title bonus, +${rep} rep`,pos===1?"good":"");
  pcRemember(T,pos,false);
  pcDrop(T);p.season++;p.offers=[];p.passN=0;
  if(pos<=2){const n={id:p.nid++,team:T.team,name:T.name,style:T.style,ev:T.ev,budget:Math.round(T.budget*1.2/500)*500,pay:Math.round(T.pay*1.2/1000)*1000,skill:T.skill,seed:Math.floor(pcRand()*1e9)+1,back:true,exp:C().week+PC_OPEN};
    for(const k of ["purse","rule","ruleN"])if(T[k]!=null)n[k]=T[k];
    pcK(T).back(n,T);p.offers.push(n);}
  pcRefill();}
/* race day: pay for the build (or the change, or the rebuild), then run it. sat: sit the round out with no points.
   auto: Close week ran it, with the season engine as it stands (no new build, no freshen-up). */
function pcRun(T,chk,sat,auto){let cfg=auto?Object.assign({},SIM.DEFAULT_CFG,T.cfg):S.cfg;const fresh=!!(chk&&chk.kind!=="none"),undo={spent:T.spent,wear:T.wear,broken:T.broken,engines:T.engines||0};
  if(fresh){T.spent+=chk.need;C().cash-=chk.own||0;T.wear=0;T.broken=false;T.engines=(T.engines||0)+1;if(chk.kind!=="fix"){delete T.rotG;T.hash=cfgHash(S.cfg);T.cost=chk.cost;T.cfg=Object.assign({},S.cfg);T.eng=engineName();}}
  if(T.revCap&&T.round>=T.revRd&&cfg.redline>T.revCap)cfg=Object.assign({},cfg,{redline:T.revCap});   // the series' rev limit (a beat)
  const sub=pcSub(T),mp=pcMap(T),o={M:T.rotG?Object.assign({},mp,{rel:mp.rel+T.rotG}):mp,sk:sub?PC_SUB_SK:Math.max(0.2,Math.min(0.98,T.skill+pcMapSk(T))),back:fresh&&T.engines>PC_ENGINES};
  let res=null,out;try{res=sat?null:SIM.simulate(cfg,stdEnv({testType:"pull"}));out=pcK(T).day(T,sat,cfg,o);}
  catch(e){console.error(e);if(fresh){Object.assign(T,undo);C().cash+=chk.own||0;}return false;}
  if(!sat&&sub)out.lines.splice(1,0,`${sub.n} drove in place of ${pcFirst(T)}.`);
  else if(!sat&&T.map&&T.map!=="race")out.lines.splice(1,0,`On the ${pcMap(T).n} map${pcMapSk(T)>0?`: ${pcFirst(T)} loves it`:pcMapSk(T)<0?`: ${pcFirst(T)} isn't happy on it`:""}.`);
  if(res&&(T.hp==null||(chk&&(chk.kind==="build"||chk.kind==="change"))))T.hp=Math.round(res.peakHp);   // the season engine's power, for a hot shoe's ask
  pcSettle(T,chk,out,res,auto);return true;}
function pcRace(sat,T,b){T=T||pcTeam();if(!T||testing)return;if(C().week<T.due){toast(`Round ${T.round+1} is race week ${T.due}`);return;}
  if(simTeamNeeds()&&simWait(()=>pcRace(sat,T,b),"Loading the race…"))return;   // the series' physics is still on its way (app/simlate.js)
  const chk=sat?null:pcChecks(T);if(chk&&!chk.ok){toast("Not ready: "+(chk.o.find(x=>!x.ok)||{}).t);return;}
  if(b){b.disabled=true;b.textContent="Race day…";}
  setTimeout(()=>{if(!pcRun(T,chk,sat,false)){toast("Race day was rained out: try again");pcRender();return;}
    if(tourStep===TOUR.length-1)tourEnd();   // the tour's last step was to race this
    save();hud();renderShop();const L=pcS().last;toast(L.end?`SEASON OVER · ${L.end.pos===1?"CHAMPIONS":"P"+L.end.pos}`:`ROUND ${L.round} · ${L.txt.toUpperCase()}`);buzz(L.win||(L.end&&L.end.pos===1)?[30,40,30]:20);
    const c=$("pcLast");if(c&&c.scrollIntoView)c.scrollIntoView({block:"start",behavior:"smooth"});},40);}
/* Close week: a round due this week and not yet raced runs now, with the season engine (or sits out without one) */
function pcDue(){return pcDueNow().map(pcDue1).join("\n\n");}
function pcDue1(T){const ok=T.hash!=null&&!T.broken,n=T.round+1,wait=pcWaiting1(T);
  /* a new build, change or rebuild that is ready on the bench only goes in through Race round: Close week never spends the budget for you */
  const pend=wait?` The ${wait} on the bench is ready, but only Race round ${n} on the Race tab puts it in: Cancel, then tap Race round ${n}.`:"";
  return ok?`Round ${n} for ${T.team} is this week.${pend} Close the week and race it with the season engine as it stands${T.wear>0?` (worn ${Math.round(T.wear)}%)`:""}?`
    :`Round ${n} for ${T.team} is this week and ${T.hash==null?"there's no engine built for it":"the season engine is broken"}.${pend} Close the week and sit it out?`;}
/* what is waiting on the bench for this team and ready to race ("new build", "engine change", "rebuild"), or "" */
function pcWaiting1(T){if(pcBenchTeam()!==T)return "";let c;try{c=pcChecks(T);}catch(e){return "";}
  return c.ok&&c.kind&&c.kind!=="none"?({build:"new build",change:"engine change",fix:"rebuild"}[c.kind]||"new build"):"";}
function pcWeek(){const o=[],two=pcTeams().length>1;
  const run=T=>{const ok=T.hash!=null&&!T.broken&&T.cfg;if(!pcRun(T,null,!ok,true))return false;
    const L=pcS().last;o.push((two||L.end?L.team+": ":"")+`round ${L.round}, ${L.txt.toLowerCase()}`+(L.end?`; season over, ${L.end.pos===1?"champions":"P"+L.end.pos}`:""));return true;};
  for(const T of pcDueNow())if(run(T)&&T.dh===T.round&&T.round<PC_ROUNDS&&C().week>=T.due)run(T);   // a double-header: the second round runs the same week
  const t=o.join(" · ");return t?t[0].toUpperCase()+t.slice(1):"";}
/* the weeks Close week can skip to race week: two or more until the round, none due now (career.js closeWeeks) */
function pcSkip(){const T=pcTeam();if(!T)return 0;const n=T.due-C().week;return n>=2?n:0;}
function pcWeekAfter(){if(!career())return;pcRefill();}
/* the Race tab's dot: a round due this week, or teams calling */
function pcWaiting(){if(!career())return "";const p=pcS(),d=pcDueNow();if(d.length)return d.map(T=>`Round ${T.round+1}${pcTeams().length>1?" for "+T.team:""} is due this week`).join(" · ");if(pcFull())return "";return p.offers.length?`${p.offers.length} team${p.offers.length===1?"":"s"} calling`:"";}
/* the strip at the top of the race board: the engine's state for the team, and when the next round is */
function pcStrip(){const T=pcBenchTeam(),cert=C().cert,h=cfgHash(S.cfg),certOk=!!(cert&&cert.ok&&cert.hash===h);
  if(!T)return{cls:certOk?"ok":"none",txt:certOk?"Certified":"Not certified",tip:certOk?"Certified on the dyno: it can race the events and go to a team.":"Run a dyno pull in Test to certify this build.",when:"No team",whenTip:"Sign a team below"};
  const c=pcChecks(T),N=pcTeam(),due=C().week>=N.due,wk=N.due-C().week,two=pcTeams().length>1;
  const hard=c.res?pcHard(T,c.res):[],why=c.o.find(x=>!x.ok),wait=C().week>=T.due?pcWaiting1(T):"";
  const note=wait?`${two?T.team+": ":""}Race round ${T.round+1} puts the ${wait} in. Close week ${T.hash==null||T.broken?"sits the round out":"races the season engine as it stands"}.`:"";
  return{note,cls:c.ok?"ok":hard.length||c.need>pcLeft(T)?"bad":"none",txt:c.ok?"Ready":hard.length?pcHardWord(hard):c.need>pcLeft(T)?"Over budget":"Not ready",why:c.ok||!why?"":(two?T.team+": ":"")+(hard.length?hard[0].t:why.t),tip:(two?T.team+": ":"")+((c.o.find(x=>!x.ok)||{}).t||"Ready for race day"),
    when:due?`R${N.round+1} this week`:`R${N.round+1} in ${wk} wk`,whenTip:`${two?N.team+": ":""}Round ${N.round+1} of ${PC_ROUNDS} · race week ${N.due}`};}
const pcFieldTxt=T=>pcK(T).fieldTxt(T,PC_EVENTS[T.ev]);
const pcWhere=T=>pcK(T).where(T);
/* the series banner across the top of an offer or a team's card (banners/<PC_EVENTS key>.webp, credits in banners/CREDITS.md) */
function pcBan(T){return PC_EVENTS[T.ev]?`<div class="pcban"><img src="banners/${T.ev}.webp" alt="" loading="lazy" decoding="async" data-miss="up"></div>`:"";}
/* a picture that can't be loaded takes itself out (data-miss="self": the event cards' banners, app/evhub.js) or its frame (data-miss="up": pcBan).
   One listener for the page, on the way down (an error doesn't bubble), since the page's security policy runs no onerror attributes */
document.addEventListener("error",e=>{const t=e.target,w=t&&t.tagName==="IMG"&&t.dataset?t.dataset.miss:"";if(w==="self")t.remove();else if(w==="up"&&t.parentNode)t.parentNode.remove();},true);
/* a row that opens (1.76.214.0, Kelbo, 22 December 2026: the race board at a glance): a team that calls, the car show, a signed team's
   standings. The board is repainted often, so the ones the player opened are kept by key in pcOpen1. One team is open at a time */
const pcOpen1=new Set();
const pcFold=(key,sum,body,cls)=>`<details class="pcrow ${cls||""}" data-pcrow="${esc(key)}"${pcOpen1.has(key)?" open":""}><summary>${sum}<span class="chev"></span></summary><div class="pcin">${body}</div></details>`;
$("mkTeam").addEventListener("toggle",e=>{const d=e.target,k=d.dataset&&d.dataset.pcrow;if(!k||!d.isConnected)return;
  if(!d.open)pcOpen1.delete(k);else{pcOpen1.add(k);if(d.classList.contains("team"))$("mkTeam").querySelectorAll("details.team[open]").forEach(x=>{if(x!==d)x.open=false;});}
  const o=d.open&&k[0]==="o"&&d.querySelector("[data-pcfits]"),t=o&&(pcS().offers.find(x=>"o"+x.id===k));if(t)o.textContent=pfOfferTxt(t);
  if(tourStep>=0){if(t)tourOffer(d);tourPlace();}},true);
function pcOffer(T){const E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],k=pcPayK(null),bad=quick?pcHard(T,quick):[];
  const sum=`<span class="pcth">${pcBan(T)}</span><span class="pcs"><b>${esc(T.team)}</b><small>${E.n} · ${fmt$(T.pay)}${T.rescue?" · rescue":T.back?" · asking you back":T.up?" · good fit":""}</small>${quick?`<small class="${bad.length?"no":"ok"}">${bad.length?"✗ "+esc(bad[0].t.replace(/^Team rule: /,"")):"✓ Your engine is legal"}</small>`:""}</span>`;
  return pcFold("o"+T.id,sum,`<div class="client">Driver ${esc(T.name)} · ${pcWhere(T)}</div>
    ${T.ret?`<p class="hint pcret" data-nofold>${pcRetTxt(T)}</p>`:""}${T.rescue?`<p class="pcmid"><b>Rescue.</b> Their engine supplier went bust after round ${T.rescue}. Take over for rounds ${T.rescue+1} to ${PC_ROUNDS}: they have ${T.rpts} pts and are near the back. The fee is ${Math.round((PC_RESCUE.pay-1)*100)}% richer for the trouble; the budget is what's left of theirs.</p>`:""}
    <p class="pcst"><b>${st.n}.</b> ${st.d}${st.rel?` Asks for ${st.rel}% reliability.`:""}</p>${T.purse&&PC_PURSE[T.purse]?`<p class="pcst"><b>${PC_PURSE[T.purse].n}.</b> ${PC_PURSE[T.purse].d}</p>`:""}${T.rule&&PC_RULES[T.rule]?`<p class="pcmid"><b>Team rule.</b> ${esc(pcRuleTxt(T))}. They pay ${Math.round((PC_RULES[T.rule].payK-1)*100)}% more on the fee for it.</p>`:""}<p class="hint">${pcFieldTxt(T)}${E.tip?" "+E.tip:""}</p>${pcRead(T)?`<p class="hint pcread" data-nofold>${pcRead(T)}</p>`:""}${pcRulesHtml(T)}
    ${T.fit?"":`<p class="hint" data-nofold data-pcfits>${pcOpen1.has("o"+T.id)?pfOfferTxt(T):""}</p>`}
    <p class="mkline"><span>Parts budget <b>${fmt$(T.budget)}</b></span><span>A round raced <b>${fmt$(Math.round(T.pay*PC_RETAIN*k/50)*50)}</b></span><span>Title <b>${fmt$(Math.round(T.pay*PC_CBONUS[0]*(st.winK||1)*k/50)*50)}</b></span></p>
    <p class="hint">${T.rescue?`${PC_ROUNDS-T.rescue} rounds left`:`${PC_ROUNDS} rounds`}, one every ${PC_GAP} weeks. The budget pays for the engine. You are paid a share of the fee each round you race, and more for podiums and the title. ${T.fit?"Open while this engine is the certified one.":`Offer open till week ${T.exp}.`}</p>
    <div class="row"><button class="btn sm" data-pcsign="${T.id}">Sign with ${esc(T.team)}</button>${T.fit?"":`<button class="btn sm ghost" data-pcpass="${T.id}">Pass</button>`}</div>`,"team");}
/* the hard rules a build must meet to race for a team at all: the series' class rules (displacement, cubic inches, the pull
   classes' tech), a naturally aspirated class, the team's own rule. All checked against the engine on the bench (res: its
   live estimate or certified pull). Each is {ok,t,lim}: lim marks a size limit, so a broken one reads "over class limit". */
function pcHardAll(T,res,cfg=S.cfg){const E=PC_EVENTS[T.ev],o=[];if(!E||!res)return o;
  try{for(const x of pcK(T).rules(T,E,res,cfg))o.push(x);}catch(e){}
  if(E.na)o.push({ok:pcIsNA(cfg),t:"Naturally aspirated, no nitrous"});
  try{const ak=pcRuleChk(T,res,cfg);if(ak)o.push(ak);}catch(e){}
  return o;}
const pcHard=(T,res)=>pcHardAll(T,res).filter(x=>!x.ok);
const pcHardWord=bad=>bad.some(x=>x.lim)?"Over class limit":"Not class legal";
/* the class rules on an offer and at the top of a team's card, each ticked or crossed for the bench engine, so a limit shows
   before signing, building and paying for a pull (a play-tester certified a 3.8 L engine for a 3.3 L class). Never folded. */
function pcRulesHtml(T){if(!quick)return"";const r=pcHardAll(T,quick);if(!r.length)return"";const bad=r.some(x=>!x.ok);
  return`<div class="pcrules${bad?" bad":""}" data-nofold><b>Class rules</b> <small>against the engine on your bench</small>${r.map(x=>`<div class="${x.ok?"ok":"no"}">${x.ok?"✓":"✗"} ${esc(x.t)}</div>`).join("")}${bad&&pcTeams().includes(T)?PF_BTN:""}</div>`;}
/* asked once per build before a certifying pull is paid for: this build can't race for the signed team */
let pcLimAsked=null;
function pcLimitGate(cost){if(!career()||!quick)return true;const T=pcBenchTeam();if(!T)return true;const bad=pcHard(T,quick);if(!bad.length)return true;
  const h=cfgHash(S.cfg);if(pcLimAsked===h)return true;
  if(!sure(`This build can't race for ${T.team} (${PC_EVENTS[T.ev].n}):\n${bad.map(x=>"✗ "+x.t).join("\n")}\n\nThe pull costs ${fmt$(cost)} either way. It can still certify the engine for the Events, but not for this team. Pull anyway?`,"Pull anyway"))return false;
  pcLimAsked=h;return true;}
/* the one-line class warning on Build and Test while a team is signed: red when the bench build breaks a rule, quiet when a size limit is met */
function pcLimitLine(){if(!career()||!quick)return{bad:false,html:""};const T=pcBenchTeam();if(!T)return{bad:false,html:""};
  const all=pcHardAll(T,quick),bad=all.filter(x=>!x.ok),lim=all.filter(x=>x.ok&&x.lim);
  if(bad.length)return{bad:true,lim:bad.some(x=>x.lim),html:`<b>✗ ${pcHardWord(bad)}</b> for ${esc(T.team)} (${esc(PC_EVENTS[T.ev].n)}): ${esc(bad.map(x=>x.t).join("; "))}. It can't race there as built. ${PF_BTN}`};
  return{bad:false,html:lim.length?`✓ ${esc(T.team)}'s class: ${esc(lim.map(x=>x.t).join("; "))}.`:""};}
/* where the driver's ask stands with the engine on the bench (the veteran's podium can't be known till race day) */
function pcMidNow(T,c){if(T.mid!=="ask"||!c.res)return"";const same=T.hash!=null&&T.hash===cfgHash(S.cfg),wear=same?T.wear:0,ok=x=>x?"✓ ":"✗ ";
  if(T.style==="steady"){const r=Math.round(c.res.rel-wear);return`<i>${ok(r>=90)}Now ${r}%${same&&T.wear>0?" with the wear":""}.</i>`;}
  if(T.style==="hotshoe"){const hp=Math.round(c.res.peakHp);return`<i>${ok(hp>=T.askHp)}The bench engine makes ${hp.toLocaleString()} hp of the ${T.askHp.toLocaleString()} wanted.</i>`;}
  if(T.style==="rookie")return`<i>${ok(!same||!T.wear)}${same&&T.wear?"The season engine is worn: freshen it up.":"Fresh."}</i>`;return"";}
function pcTeamCard(T){const E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],c=pcChecks(T),rd=T.round+1,left=pcLeft(T),h=cfgHash(S.cfg),same=T.hash!=null&&T.hash===h,due=C().week>=T.due;
  const fresh=pcFreshCost(T),tab=pcTable(T),pos=tab.findIndex(x=>x.me)+1,W=pcWx(T,false);
  const about=`<p class="pcst"><b>${st.n}.</b> ${st.d}${st.rel?` Asks for ${st.rel}% reliability.`:""}</p>${T.rule&&PC_RULES[T.rule]?`<p class="hint"><b>Team rule:</b> ${esc(pcRuleTxt(T))}.</p>`:""}<p class="hint">${pcFieldTxt(T)}${E.tip?" "+E.tip:""}</p>${pcK(T).setupTxt?`<p class="hint" data-nofold>${pcK(T).setupTxt(T)}</p>`:""}`;
  let s=`<div class="card pcr job">${pcBan(T)}<h3>${esc(T.team)}<span>Round ${rd} of ${PC_ROUNDS} · ${due?"this week":`week ${T.due}`}</span></h3><div class="client">${esc(T.name)} · ${E.n} · ${pcWhere(T)}</div>
    ${pcRulesHtml(T)}${pcRead(T)?`<p class="hint pcread" data-nofold>${pcRead(T)}</p>`:""}
    <p class="hint pcwx" data-nofold>Round ${rd} forecast, ${W.mon}: ${pcWxTxt(W,true,T)}.</p>${pcMidOn(T)?`<p class="pcmid"><b>This round.</b> ${esc(pcMidTxt(T))}${pcMidNow(T,c)}</p>`:""}${pcSub(T)?`<p class="hint">${esc(pcSub(T).n)} drives in place of ${esc(pcFirst(T))}, who is hurt.</p>`:""}
    <div class="pcbud"><div class="pcbar"><i style="width:${Math.min(100,T.spent/T.budget*100).toFixed(1)}%"></i></div><p class="mkline"><span>Budget <b>${fmt$(T.budget)}</b></span><span>Spent <b>${fmt$(T.spent)}</b></span><span>Left <b>${fmt$(left)}</b></span></p></div>`;
  if(T.hash!=null)s+=`<p class="hint">Season engine: ${fmt$(T.cost)} of parts${T.broken?`. <b class="pcbad">Broken in the last round: it needs a ${fmt$(Math.round(T.cost*PC_FIX*pcToolK()))} rebuild${Math.round(T.cost*PC_FIX*pcToolK())>left?", and your shop covers what the budget can't, up to one round's pay":""}.</b>`:T.wear>0?`, reliability down ${Math.round(T.wear)}% from wear. A freshen-up costs ${fmt$(fresh)}.`:", fresh."}${same?"":" The bench has a different build: racing it counts as an engine change."}</p>`;
  else s+=`<p class="hint">Build the engine for the season and certify it on the dyno. Whatever is left of the budget pays for freshen-ups, rebuilds and changes later.</p>`;
  s+=`<div class="pcchk">${c.o.map(x=>`<div class="${x.wn?"wn":x.ok?"ok":"no"}">${x.wn?"!":x.ok?"✓":"✗"} ${esc(x.t)}</div>`).join("")}</div>${pcMapHtml(T)}
    ${due?"":`<p class="hint">Round ${rd} is race week ${T.due}: ${pcSkip()?"To race week gets you there in one tap (1 wk at the top closes just one, for the event nights)":"close the week to get there"}. Close week on race week races it with the season engine as it stands.</p>`}
    ${due&&!c.ok?`<p class="hint pcbad" data-nofold>Can't race yet: ${esc(c.o.filter(x=>!x.ok&&!x.wn).map(x=>x.t).join("; "))}.</p>${c.res&&pcHard(T,c.res).length?`<div class="row">${PF_BTN}</div>`:""}`:""}
    <div class="row">${due?`<button class="btn${c.ok?" pri":" ghost"}" data-pcgo ${c.ok?"":"disabled"}>Race round ${rd}</button>`:`<button class="btn pri" data-pcweek>${pcSkip()?"To race week":"Close week"}</button>`}`;
  if(same&&!T.broken&&T.wear>0)s+=`<button class="btn sm" data-pcfresh ${fresh>left||T.dh===T.round?"disabled":""}>${T.dh===T.round?"No time to freshen up":`Freshen up · ${fmt$(fresh)}`}</button>`;
  if(T.hash!=null&&!same)s+=`<button class="btn sm ghost" data-pcback>Put the season engine back</button>`;
  if(due&&!c.ok)s+=`<button class="btn sm ghost" data-pcsit>Sit out round ${rd}</button>`;
  s+=`<button class="btn sm ghost" data-pcdrop>Walk away</button></div>
    ${pcFold("s"+T.seed,`<span class="pcs"><b>Standings</b><small>P${pos} of ${tab.length} · ${T.pts} pts</small></span>`,`<div class="pctab">${tab.map((x,i)=>`<div class="${x.me?"me":x.shop?"shop":""}"><span>${i+1}</span><span>${esc(x.n)}${x.shop?` <em>${esc(x.shop)}</em>`:""}</span><b>${x.pts}</b></div>`).join("")}</div>
    ${pcShop(T)?`<p class="hint">${esc(pcShop(T).name)} build the engine in ${esc(pcPoss(T.rivals[T.shop.i].n))} car. Finish the season ahead of it for a head-to-head win.</p>`:""}
    ${T.hist.length?`<div class="pcl">${T.hist.map(x=>`<div class="${esc(x.k)}">R${x.r}: ${esc(x.t)} · ${x.pts} pts</div>`).join("")}</div>`:""}`)}${pcFold("a"+T.seed,`<span class="pcs"><b>The team and the field</b><small>${st.n}</small></span>`,about)}`;
  return s+`</div>`;}
/* race morning: the map for the next round, and how this driver gets on with each */
const PC_MAP_TXT={steady:"drives best on Safe and gets nervous on Hero",hotshoe:"loves Hero and gets bored on Safe",rookie:"is steadier on Safe and out of their depth on Hero",veteran:"has seen it all: any map suits"};
function pcMapHtml(T){const m=PC_MAPS[T.map]?T.map:"race";
  return`<div class="pcmap"><div class="lbl"><span>Race-morning map</span></div><div class="seg n3">${Object.entries(PC_MAPS).map(([k,M])=>`<button data-pcmap="${k}" class="${m===k?"on":""}" aria-pressed="${m===k}">${M.n}<small>${M.k===1?"as certified":`${M.k>1?"+":"−"}${Math.round(Math.abs(M.k-1)*100)}% hp · ${M.rel>0?"+":"−"}${Math.abs(M.rel)} rel`}</small></button>`).join("")}</div>
    <p>${PC_MAPS[m].d} ${esc(pcFirst(T))} ${PC_MAP_TXT[T.style]||""}.${m!=="race"?" Close week races on it too.":""}</p></div>`;}
/* the engine tag over the garage reads the team state ("READY FOR ROUND n"), so a race day, a signing or a walk-out redraws it */
function pcTag(){const t=$("tag");if(t&&quick&&!(document.activeElement&&document.activeElement.id==="nameIn"))t.innerHTML=engineCard(S.cfg,quick,{editable:true});}
function pcRender(){if(!$("mkTeam")||!career())return;const p=pcS();pcRefill();const T=p.team;pcTag();
  $("pcStats").innerHTML=`<span>Season <b>${p.season}</b></span><span><b>${p.raced}</b> raced</span><span><b>${p.wins}</b> won</span><span><b>${p.titles}</b> title${p.titles===1?"":"s"}</span><span><b>${fmt$(p.earned)}</b> team pay</span>`;
  const TT=pcTeams();
  $("pcJob").innerHTML=TT.length?`<div class="sec"><h2>Your team${TT.length>1?"s":""}</h2>${TT.map((x,i)=>`<div data-pct="${i}">${pcTeamCard(x)}</div>`).join("")}</div>`:"";
  const L=p.last;let lh="";
  if(L){lh=`<div class="card pcres${L.win?" win":L.broke?" bad":""}"><h3>${esc(L.txt)}<span>season ${L.season} · round ${L.round}</span></h3><div class="client">${esc(L.team)} · ${esc(L.name)} · ${PC_EVENTS[L.ev].n} · ${esc(L.eng)}${L.auto?(L.txt==="Sat out"?" · at Close week":" · raced at Close week"):""}</div>
    ${L.tip?`<p class="pcmid"><b>Why.</b> ${esc(L.tip)}</p>`:""}<div class="pcl">${L.lines.map(x=>`<div>${esc(x)}</div>`).join("")}</div>
    <p class="mkline"><span>Points <b>${L.pts}</b></span>${L.spent?`<span>Engine work <b>${fmt$(L.spent)}</b></span>`:""}${L.own?`<span>Your share of the rebuild <b>${fmt$(-L.own)}</b></span>`:""}<span>Pay <b>${fmt$(L.fee+L.bonus)}</b></span><span>Rep for the round <b>${L.rep>=0?"+":""}${L.rep}</b></span>${L.goal?`<span>Goal bonus <b>${L.goal.cash?"+"+fmt$(L.goal.cash):""}${L.goal.cash&&L.goal.rep?" · ":""}${L.goal.rep?"+"+L.goal.rep+" rep":""}</b></span>`:""}</p>`;
    const X=L.end;if(X)lh+=`<div class="pcend${X.pos===1?" win":""}"><h3>${X.pos===1?"Champions!":`Season over: P${X.pos} of ${X.of}`}</h3>
      <div class="pctab">${X.top.map((x,i)=>`<div class="${x.me?"me":""}"><span>${i+1}</span><span>${esc(x.n)}</span><b>${x.pts}</b></div>`).join("")}</div>
      <p class="mkline"><span>Title bonus <b>${fmt$(X.bonus)}</b></span><span>Rep <b>+${X.rep}</b></span><span>Spent <b>${fmt$(X.spent)}</b> of ${fmt$(X.budget)}</span></p>
      ${X.shop?`<p class="hint">${X.shop.won?`Ahead of ${esc(pcPoss(X.shop.n))} engine in the table: a head-to-head win, +${X.shop.rep} rep.`:`${esc(pcPoss(X.shop.n))} engine finished ahead of yours.`}</p>`:""}
      ${X.back?`<p class="hint">${esc(L.team)} wants you back next season, with more money.</p>`:""}</div>`;
    if(L.mid&&!X)lh+=`<p class="pcmid"><b>Next up.</b> ${esc(L.mid)}</p>`;
    lh+=`<div class="row">${pcwOk(L)?`<button class="btn sm" data-pcwatch>▶ Watch it</button>`:""}<button class="btn sm ghost" data-pcok>OK</button></div></div>`;}
  $("pcLast").innerHTML=lh;
  const full=pcFull();$("pcOfSec").style.display=full?"none":"";$("pcCnt").textContent=p.offers.length;
  $("pcNext").textContent=(T?`A second team: from ${PC_TWO_REP} rep the shop can supply two at once, in another series, its rounds on the weeks between ${T.team}'s. Each has its own budget and season engine; Put the season engine back swaps them on the bench.`
    :`Season ${p.season}: pick a team to supply for ${PC_ROUNDS} rounds. ${p.slump&&p.offers.some(o=>o.up)?"After a hard season, look for the ones marked good fit: a stock engine from your shop can keep up there. ":""}${pcNextTxt()}`)+(p.passW===C().week&&p.passN?` A passed team's place fills when the week closes.`:"");
  $("pcRoster").innerHTML=full||!p.offers.length?"":`<div class="card pclist">${p.offers.map(pcOffer).join("")}</div>`;
  pcShowRender();pcFitRender();tourAgain();
}
/* the header's week line, and the build cost in the results bar in red when it is more than the team has left */
function pcHud(){if(!career())return;const T=pcBenchTeam();let over=false,t=`Week ${C().week}`;
  if(T){const nd=pcNeed(T,quick?Math.round(quick.cost):0),left=pcLeft(T);over=nd.need>left;const TT=pcTeams().sort((a,b)=>a.due-b.due),two=TT.length>1;t+=" · "+TT.map(x=>`R${x.round+1}${two?"":"/"+PC_ROUNDS} ${C().week>=x.due?"this week":"wk "+x.due}`).join(" · ");}
  else t+=" · no team";
  $("weekLbl").textContent=t+(dev()?" · dev":"");if(typeof RL!=="undefined"&&RL)RL.over=over;
  /* the class limit, at the top of Build and on Test above the run button */
  const L=pcLimitLine();
  for(const id of ["clsBuild","clsTest"]){const el=$(id);if(!el)continue;el.hidden=!L.html||(id==="clsTest"&&!L.bad);el.classList.toggle("bad",L.bad);if(el._h!==L.html){el._h=L.html;el.innerHTML=L.html;}}}
$("mkTeam").addEventListener("click",e=>{if(!career())return;const p=pcS(),ct=e.target.closest("[data-pct]"),T=ct?pcTeams()[+ct.dataset.pct]||null:null;
  const go=e.target.closest("[data-pcgo]");if(go&&T){pcRace(false,T,go);return;}
  if(e.target.closest("[data-pcweek]")){closeWeeks(pcSkip()||1);return;}   // the strip's Close week / To race week, on the card too (since 1.76.60)
  const g=e.target.closest("[data-pcsign]");if(g){if(pcFull())return;const o=p.offers.find(x=>x.id==g.dataset.pcsign)||pcFitFind(g.dataset.pcsign);if(!o)return;const t=pcSign(o);pfPick=null;if(tourStep<0&&quick&&pfMiss(t,S.cfg,quick).length){S.bOpen="Base engines";syncOpenSec();tabScroll.build=0;}save();hud();renderShop();showTab("build");toast(`Signed with ${t.team} · round 1 is week ${t.due}`);if(tourStep>=0)setTimeout(()=>tourAdvance(0),60);return;}
  const ps=e.target.closest("[data-pcpass]");if(ps){if(pcFull())return;const n0=p.offers.length;p.offers=p.offers.filter(x=>x.id!=ps.dataset.pcpass);if(p.offers.length===n0)return;
    if(p.passW!==C().week){p.passW=C().week;p.passN=0;}p.passN++;save();pcRender();toast("Passed · another team calls when the week closes");return;}
  if(!T){if(e.target.closest("[data-pcok]")){p.last=null;save();pcRender();}return;}
  const mp=e.target.closest("[data-pcmap]");if(mp){if(!PC_MAPS[mp.dataset.pcmap]||T.map===mp.dataset.pcmap)return;T.map=mp.dataset.pcmap;save();pcRender();return;}
  if(e.target.closest("[data-pcfresh]")){const f=pcFreshCost(T);if(f>pcLeft(T)||T.hash!==cfgHash(S.cfg)||T.dh===T.round)return;T.spent+=f;T.wear=0;save();hud();pcRender();toast(`Freshened up · ${fmt$(f)}`);return;}
  if(e.target.closest("[data-pcback]")){if(testing||!T.cfg){toast("Let the run finish first");return;}benchPut(T.cfg,{name:T.eng,msg:"The season engine is back on the stand."});return;}
  if(e.target.closest("[data-pcsit]")){if(!sure(`Sit out round ${T.round+1}? No points and no retainer for it.`,"Sit out"))return;pcRace(true,T);return;}
  if(e.target.closest("[data-pcdrop]")){if(!sure(`Walk away from ${T.team}? The season ends here with no title bonus, it costs ${Math.round(3*pcRepK(T))} rep, and ${pcFirst(T)} won't call again.`,"Walk away"))return;C().rep=Math.max(0,C().rep-Math.round(3*pcRepK(T)));logEvent(`Walked away from ${T.team} after ${T.round} round${T.round===1?"":"s"}`,"bad");pcRemember(T,99,true);pcDrop(T);p.season++;p.offers=[];p.passN=0;pcRefill();save();hud();renderShop();return;}
  if(e.target.closest("[data-pcok]")){p.last=null;save();pcRender();}});
