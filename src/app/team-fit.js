/* ===================== OFFERS BUILT AROUND YOUR ENGINE (the race board, since 1.76.69) =====================
   Build any engine you like: once it holds a clean, certified pull, a team in a series it suits makes an offer for it, so
   an odd build still has a season to race. A series suits the engine when it passes the class rules, its reliability is
   at least what that kind of racing wants (PC_FIT_REL), it would run mid-pack or better on power (pcRead's words), and its
   parts fit what a team in that series spends. The series can be up to PC_FIT_UP tiers past the ones the shop's rep has
   opened (the dyno already had to read the engine). The best fit is offered (the highest tier, then the closest to the
   field), plus the best in up to two other kinds of racing. The pay is a normal offer's in that series; the field's power is set
   around the engine where the series allows it; the budget covers the build with room for upkeep; the driver's style and
   any team rule are ones the engine already meets.
   Nothing is saved: the offers are drawn from the certified engine and the season, so certifying the same build again
   draws the same teams, and a different engine draws different ones. Signing goes through pcSign like any offer. */
const PC_FIT_REL={drag:80,boat:80,pull:80,bog:85,oval:90,hill:90},PC_FIT_UP=1,PC_FIT_ROOM=1.3,PC_FIT_N=3;
/* a number from the build's hash string, for the seed */
function pcFitSeed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
/* the highest tier the shop's rep has opened, plus PC_FIT_UP */
const pcFitTop=()=>Math.max(0,...Object.values(PC_EVENTS).filter(E=>C().rep>=E.rep).map(E=>E.tier))+PC_FIT_UP;
/* the most a team in this series ever spends on parts in a season */
const pcFitCap=E=>Math.round(E.budget[1]*PC_RAISE*PC_SEASON*PC_PURSE.rich.bud/500)*500;
/* does the series suit the engine? {ok, why, T (the probe with the field set), d (how far from the middle of the field)} */
function pcFitTry(k,res,cfg){const E=PC_EVENTS[k],K=PC_KIND[E.ev],hp=res.peakHp,rel=Math.round(res.rel),cost=Math.round(res.cost),want=PC_FIT_REL[E.ev]||85;
  const T={ev:k,seed:1,name:""},pick=a=>a[0];
  K.make(T,E,E.budget[0],()=>0,pick);
  if(T.fieldHp!=null){const lo=T.fieldHp;K.make(T,E,E.budget[1],()=>0.999,pick);const hi=T.fieldHp;
    const R=K.range(Object.assign({},T,{fieldHp:1000}),E),mid=(R.lo+R.hi)/2/1000;T.fieldHp=Math.round(Math.max(lo,Math.min(hi,hp/mid)));}   // the engine in the middle of the field, where the series allows
  if(K.needHp(E)>dynoCap().hp*0.9)return{ok:false,why:`the ${E.n.toLowerCase()} field makes more power than your dyno reads`};   // the same dyno gate as the regular offers
  if(E.na&&!pcIsNA(cfg))return{ok:false,why:`${E.n} is naturally aspirated`};
  const bad=K.rules(T,E,res).find(x=>!x.ok);if(bad)return{ok:false,why:`${E.n}: ${bad.t}`};
  if(rel<want)return{ok:false,why:`${E.n} wants ${want}% reliability (it has ${rel}%)`};
  const R=K.range(T,E),m=(R.lo+R.hi)/2;if(hp<m*0.97)return{ok:false,back:true,why:`${Math.round(hp).toLocaleString()} hp would run near the back in ${E.n.toLowerCase()}`};
  if(cost*1.15>pcFitCap(E))return{ok:false,why:`its ${fmt$(cost)} of parts is more than a ${E.n.toLowerCase()} team spends`};
  return{ok:true,T,d:Math.abs(hp/m-1)};}
/* the offer itself, drawn on the engine's own stream: a normal offer's pay, a budget that covers the build */
function pcFitMake(k,fit,res,cfg,r,i){const E=PC_EVENTS[k],pick=a=>a[Math.floor(r()*a.length)],rel=Math.round(res.rel),cost=Math.round(res.cost);
  const sks=Object.keys(PC_STYLES).filter(s=>!PC_STYLES[s].rel||rel>=PC_STYLES[s].rel),sk=pick(sks),st=PC_STYLES[sk];
  const p=pcS(),taken=new Set(p.offers.map(o=>o.name).concat(Object.keys(p.drv),pcTeams().map(o=>o.name)));let name,n=0;
  do{name=pick(PC_FIRST)+" "+pick(PC_LAST);}while(taken.has(name)&&n++<40);
  let ak=null,aN;const asks=Object.keys(PC_RULES).filter(a=>PC_RULES[a].when(E,{style:sk}));
  if(asks.length&&r()<PC_RULE_P){const a=pick(asks),A=PC_RULES[a],nn=A.ns?pick(A.ns):undefined;if(A.ok(cfg,res,nn)){ak=a;aN=nn;}}   // only a rule the engine already meets
  const f=r(),base=E.budget[0]+(E.budget[1]-E.budget[0])*f,draw=Math.round(base*PC_RAISE*PC_SEASON/500)*500;
  const budget=Math.min(pcFitCap(E),Math.max(draw,Math.ceil(cost*PC_FIT_ROOM/500)*500));
  const pay=Math.round((E.pay[0]+(E.pay[1]-E.pay[0])*(0.6*f+0.4*r()))*(st.payK||1)*(ak?PC_RULES[ak].payK:1)/1000)*1000;
  const T=Object.assign({},fit.T,{id:"fit"+i,team:pick(PC_LAST)+" "+pick(PC_TEAM),name,style:sk,ev:k,budget,pay,skill:+(st.skill[0]+(st.skill[1]-st.skill[0])*r()).toFixed(2),seed:Math.floor(r()*1e9)+1,back:false,fit:true,exp:C().week+PC_OPEN});
  if(ak){T.rule=ak;if(aN!=null)T.ruleN=aN;}
  const fh=T.fieldHp;PC_KIND[E.ev].make(T,E,base,r,pick);if(fh!=null)T.fieldHp=fh;   // the car, track or boat, keeping the field set around the engine
  return T;}
/* the offers for the certified bench engine: {list, why}. Kept until the engine, the season, the rep tier or the teams change */
let pcFitMemo=null;
function pcFitList(){const cert=C().cert,h=cfgHash(S.cfg);
  if(!cert||!cert.ok||cert.hash!==h||!cert.res)return{list:[],why:"cert"};
  const p=pcS(),top=pcFitTop(),TT=pcTeams(),key=[h,p.season,top,TT.map(T=>T.ev+T.team).join(),C().week].join("|");
  if(pcFitMemo&&pcFitMemo.key===key)return pcFitMemo.v;
  const res=cert.res,ks=Object.keys(PC_EVENTS).filter(k=>PC_EVENTS[k].tier<=top&&!TT.some(T=>T.ev===k)),tries=ks.map(k=>({k,f:pcFitTry(k,res,S.cfg)}));
  const ok=tries.filter(x=>x.f.ok).sort((a,b)=>PC_EVENTS[b.k].tier-PC_EVENTS[a.k].tier||a.f.d-b.f.d),pickd=[];
  for(const x of ok){if(pickd.length>=PC_FIT_N)break;if(!pickd.some(y=>PC_EVENTS[y.k].ev===PC_EVENTS[x.k].ev))pickd.push(x);}
  const r=rnRng((pcFitSeed(h)^Math.imul(p.season,7919))>>>0),list=pickd.map((x,i)=>pcFitMake(x.k,x.f,res,S.cfg,r,i));
  /* why nothing suits: what keeps it out of the easiest series it misses */
  let why="";if(!list.length){const m=tries.filter(x=>!x.f.ok).sort((a,b)=>PC_EVENTS[a.k].tier-PC_EVENTS[b.k].tier||!!b.f.back-!!a.f.back);
    why=m.length?m[0].f.why:"every series it suits is already on your books";}
  pcFitMemo={key,v:{list,why}};return pcFitMemo.v;}
const pcFitFind=id=>pcFull()?null:pcFitList().list.find(T=>T.id===id)||null;
function pcFitRender(){const sec=$("pcFitSec");if(!sec)return;if(pcFull()){sec.style.display="none";return;}sec.style.display="";
  const F=pcFitList(),res=C().cert&&C().cert.res;
  sec.querySelector("h2").hidden=F.why==="cert";
  if(F.why==="cert"){$("pcFitTxt").textContent="Or build any engine you like and certify it on the dyno: a team it suits will call.";$("pcFit").innerHTML="";return;}
  const eng=`${Math.round(res.peakHp).toLocaleString()} hp, ${Math.round(res.rel)}% reliable`;
  $("pcFitTxt").textContent=F.list.length?`Teams that want your certified ${engineName()} (${eng}) as it is. The pay is the series' usual; the budget covers this build. The offer stays while this engine is the certified one.`
    :`Nothing suits your certified ${engineName()} (${eng}) yet: ${F.why}. Teams want ${PC_FIT_REL.drag}% reliability on the strip, the water and the pull, ${PC_FIT_REL.bog}% in the bog, ${PC_FIT_REL.oval}% on the oval and the hill.`;
  $("pcFit").innerHTML=F.list.length?`<div class="card pclist">${F.list.map(T=>pcOffer(T)).join("")}</div>`:"";}

/* ===================== BASE ENGINES THE SIGNED TEAM CAN RACE (Build, since 1.76.212.0, Kelbo, 22 December 2026) =====================
   The other way round: a team is signed, so which stock engine can it race? With a team on the books Base engines opens on the ones
   that pass as they come, strongest first, then the ones a single thing keeps out, with what it is. Engines the shop can't build yet
   are left out. Available and All bring the whole list back. Each engine gets the same dyno pull as a blueprint card (bpSim, cached). */
let pfPick=null;   // null: the bench's team, a number: that one of pcTeams(), -1: the player asked for the whole list. This visit only
const PF_BTN='<button type="button" class="btn sm" data-pfgo>Show engines that fit</button>',PF_NEAR=8;
function pfTeam(){if(!career()||(tourStep>=0&&tourStep!==1)||pfPick===-1)return null;return pcTeams()[pfPick]||pcBenchTeam();}   // the tour's Build step (1) uses this list too
/* everything that keeps an engine from racing for the team, in a few words each */
function pfMiss(T,cfg,res){const st=PC_STYLES[T.style],cap=dynoCap(),cost=Math.round(res.cost),rel=Math.round(res.rel),nd=pcNeed(T,cost,cfg),left=pcLeft(T);
  const o=pcHardAll(T,res,cfg).filter(x=>!x.ok).map(x=>x.t.replace(/^Team rule: /,""));
  if(res.fails.length)o.push("Breaks on a dyno pull");
  if(res.peakHp>cap.hp||cfg.redline>cap.rpm)o.push(`Too much for your dyno (${cap.hp.toLocaleString("en-CA")} hp, ${cap.rpm.toLocaleString("en-CA")} rpm)`);
  if(st.rel&&rel<st.rel)o.push(`Reliability ${rel}%, and ${pcFirst(T)} wants ${st.rel}%`);
  if(nd.need>left)o.push(`${nd.kind==="change"?"The engine change costs":"Parts cost"} ${fmt$(nd.need)}, and ${fmt$(left)} is left`);
  return o;}
function pfList(T){return PRESETS.map((p,i)=>({p,i})).filter(e=>!presetLocked(e.p.cfg)).map(e=>{const cfg=Object.assign({},SIM.DEFAULT_CFG,e.p.cfg);altFuelFill(cfg);
  const res=bpSim(cfg,simEnv({testType:"pull"}));return Object.assign(e,{res,miss:pfMiss(T,cfg,res)});}).sort((a,b)=>b.res.peakHp-a.res.peakHp);}
/* on an open offer: how many of the shop's stock engines could race for this team, so nobody signs for a class they can't build for */
function pfOfferTxt(T){const n=pfList(T).filter(e=>!e.miss.length).length;return n?`Your shop can build ${n} stock engine${n===1?"":"s"} that can race here as ${n===1?"it comes":"they come"}.`:"No stock engine your shop can build fits as it comes: you would have to change one, or grow the shop.";}
/* what the team needs, in one line */
function pfNeeds(T,mid){const E=PC_EVENTS[T.ev],st=PC_STYLES[T.style],lim=quick&&pcHardAll(T,quick).map(x=>/the class takes ([^)]+)/.exec(x.t)).find(Boolean),o=[];
  if(lim)o.push(lim[1]);if(E.na)o.push("no boost or nitrous");if(st.rel)o.push(`reliability ${st.rel}% or better`);o.push(T.hash==null?`${fmt$(pcLeft(T))} for parts`:`${fmt$(pcLeft(T))} left for an engine change`);
  const r=pcRuleTxt(T);return`${E.n}: ${o.join(", ")}. ${r?r+". ":""}The field makes about ${mid.toLocaleString("en-CA")} hp.`;}
function pfChips(T){const h=career()&&(tourStep<0||T)?pcTeams().map((t,i)=>`<button class="chip${t===T?" on":""}" data-pf="${i}">Fits ${esc(t.team)}</button>`).join(""):"";if($("pfChips")._h!==h)$("pfChips").innerHTML=$("pfChips")._h=h;}
function pfRender(T){const R=pcK(T).range(T,PC_EVENTS[T.ev]),mid=Math.round((R.lo+R.hi)/20)*10,all=pfList(T),fit=all.filter(e=>!e.miss.length),near=all.filter(e=>e.miss.length===1);
  const gap=hp=>{const d=Math.round(hp-mid);return Math.abs(d)<=mid*0.03?"level with the field":`${Math.abs(d).toLocaleString("en-CA")} ${d>0?"over":"under"} the field`;};
  const row=e=>`<button class="prow" data-p="${e.i}" data-id="${e.p.id}">${picOf(e.p.id)}<span class="pn"><b>${e.p.name}</b><small>${esc(e.miss[0]||`${e.p.cfg.layout} · rel ${Math.round(e.res.rel)} · ${fmt$(Math.round(e.res.cost))}`)}</small></span><span class="pm"><b>${Math.round(e.res.peakHp).toLocaleString("en-CA")} hp</b>${e.miss.length?"":gap(e.res.peakHp)}</span></button>`;
  const group=(t,n,es)=>es.length?`<h3 class="sbf">${t} <small>${n}</small></h3><div class="plist">${es.map(row).join("")}</div>`:"";
  $("pReset").hidden=true;$("pAvail").hidden=false;$("pMore").hidden=true;$("presetCnt").textContent="";$("presetSum").textContent=`${fit.length} fit ${T.team}`;
  $("pAvail").querySelectorAll("[data-pa]").forEach(b=>b.classList.remove("on"));
  $("pfHint").hidden=false;$("pfHint").textContent=pfNeeds(T,mid);
  $("presets").innerHTML=(fit.length?group("Ready to race",fit.length,fit):`<p class="hint">Nothing your shop can build fits as it comes${near.length?". These are one change away":""}.</p>`)+group("One thing in the way",near.length>PF_NEAR?`strongest ${PF_NEAR} of ${near.length}`:near.length,near.slice(0,PF_NEAR));}
$("pAvail").addEventListener("click",e=>{const b=e.target.closest("[data-pf]");if(!b)return;pfPick=+b.dataset.pf;renderPresets();});
/* Show engines that fit: on the class warning (Build and Test) and on the team card */
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("[data-pfgo]"))return;if(testing){toast("Let the run finish first");return;}
  const c=e.target.closest("[data-pct]");pfPick=c?+c.dataset.pct:null;S.bOpen="Base engines";syncOpenSec();save();tabScroll.build=0;if(curTab==="build")$("panel").scrollTop=0;showTab("build");if(curTab==="build")accIntoView();});
function accIntoView(){const pn=$("panel");pn.scrollTop+=$("presetAcc").getBoundingClientRect().top-pn.getBoundingClientRect().top-12;}
