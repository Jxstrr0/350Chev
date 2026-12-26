<script>
/* ===================== Prairie Engine Works — app ===================== */
const SIM=ENGINE_SIM,{LAYOUTS,OPT,FORM,PRESETS}=SIM;
const $=id=>document.getElementById(id);
const esc=v=>String(v==null?"":v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
/* nothing from a save may reach the page as markup (1.76.142.1). A save, a slot, the Legacy record or a save code can come
   from anyone, and the screens write many of their values straight into the page. cleanText(o) walks one and, in every
   piece of text and every key, swaps < and > for look-alikes (so no tag can open), and swaps the double quote too when the
   text also holds an = (so nothing can close an attribute and start one of its own). A quote with no = is left alone:
   it can't do harm, and the engine fingerprints (cfgHash, kept in certs, wear and records) are full of them and must not
   change. Numbers, true/false and null pass through. It changes o and returns it; a save the game wrote itself comes
   through unchanged. A key named __proto__ is dropped (1.76.145.1): JSON keeps it as a plain key, but hydrate's
   Object.assign would turn it into a new parent for the game's objects. Kept on one line: check-savecode.js lifts it out of this file. */
function cleanText(o){const sw=s=>{if(s.indexOf("<")>=0||s.indexOf(">")>=0)s=s.replace(/[<>]/g,c=>c==="<"?"\u2039":"\u203A");return s.indexOf('"')>=0&&s.indexOf("=")>=0?s.replace(/"/g,"\u201D"):s;};if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];if(typeof v==="string")o[i]=sw(v);else if(v&&typeof v==="object")cleanText(v);}return o;}if(!o||typeof o!=="object")return o;for(const k of Object.keys(o)){if(k==="__proto__"){delete o[k];continue;}let v=o[k];if(typeof v==="string")v=o[k]=sw(v);else if(v&&typeof v==="object")cleanText(v);const k2=sw(k);if(k2!==k){delete o[k];o[k2]=v;}}return o;}
/* ---- helpers every event shares (drag, pull, bog, boat, salt, hill, oval, road, e24) ---- */
/* one bucket of records per event, created on first use */
function recBucket(k){const R=recs();if(!R[k]||typeof R[k]!=="object")R[k]={};return R[k];}
/* a class is locked while the career is short of its rep (0 = open) */
function clsLocked(T,k){const c=T[k];return c&&career()&&!dev()&&C().rep<c.rep?c.rep:0;}
/* which class this week's hook was in (one run a week per event) */
function wkCls(key){if(!career())return null;const w=C()[key]||{};return Object.keys(w).find(k=>w[k]===C().week)||null;}
/* an entry fee: 15% of the bottom purse, scaled by the class tier, rounded to $5 */
function evFee(purse,pay,tier){return Math.round(purse*(pay[tier]||1)*0.15/5)*5;}
/* the full-screen flash: a colour, then back to clear after ms */
function screenFlash(bg,ms){const f=$("flash");if(!f)return;f.style.background=bg;setTimeout(()=>f.style.background="rgba(238,90,94,0)",ms);}
function failFlash(ms,sev){screenFlash("rgba(238,90,94,.45)",ms||250);sfx("fail");buzz([80,40,120]);try{crackGlass(sev||CRACK.KIND[typeof run!=="undefined"&&run.failKind]||2);}catch(e){}}
/* Shop Glass PR 3: a failure cracks the glass. Cracks spread from just above the panel's lip in the 3D view's middle, drawn as
   random jagged arms (so no two look alike) that run out in ~250 ms, with a short shake and a white flash on the glass rims, then
   fade over ~1.4 s. Never takes a tap. Severity 1-3 from the failure's visual kind (FAIL_VISUAL in results.js): an engine that's
   gone (rod, crank) gets the big one, a steam or turbo failure a small one. Reduced motion: no shake, the crack just appears. */
const CRACK={KIND:{rod:3,crank:3,knock:2,valve:2,seize:2,steam:1,turbo:1},
  SEV:{1:{arms:4,len:.22,branch:1,ring:0},2:{arms:7,len:.4,branch:2,ring:1},3:{arms:11,len:.7,branch:3,ring:2}},SPREAD:250,HOLD:500,FADE:1400};
function crackGlass(sev){const app=$("app"),view=$("view");if(!app||!view)return;const P=CRACK.SEV[Math.max(1,Math.min(3,sev|0))]||CRACK.SEV[2];
  const ar=app.getBoundingClientRect(),vr=view.getBoundingClientRect(),W=ar.width,H=ar.height,D=Math.hypot(W,H);
  const ox=vr.left-ar.left+vr.width*(.5+(Math.random()-.5)*.3),oy=Math.max(20,vr.bottom-ar.top-vr.height*.18);
  const R=n=>Math.round(n*10)/10,paths=[];
  const arm=(x,y,ang,len,depth)=>{let d=`M${R(x)} ${R(y)}`;const segs=4+Math.floor(Math.random()*4);
    for(let i=1;i<=segs;i++){ang+=(Math.random()-.5)*.6;const l=len/segs*(.6+Math.random()*.8);x+=Math.cos(ang)*l;y+=Math.sin(ang)*l;d+=` L${R(x)} ${R(y)}`;
      if(depth>0&&Math.random()<.35)arm(x,y,ang+(Math.random()<.5?-1:1)*(.5+Math.random()*.6),len*.45,depth-1);}
    paths.push(d);};
  for(let i=0;i<P.arms;i++)arm(ox,oy,(i/P.arms)*Math.PI*2+Math.random()*.5,D*P.len*(.6+Math.random()*.5),P.branch);
  for(let k=1;k<=P.ring;k++){const r=D*.035*k*(1+Math.random()*.3);let d="";const n=P.arms+3;   // the spider-web ring round the strike
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=r*(.8+Math.random()*.4);d+=(i?" L":"M")+R(ox+Math.cos(a)*rr)+" "+R(oy+Math.sin(a)*rr);}paths.push(d);}
  let sv=$("crack");if(sv)sv.remove();
  sv=document.createElementNS("http://www.w3.org/2000/svg","svg");sv.id="crack";sv.setAttribute("viewBox",`0 0 ${R(W)} ${R(H)}`);sv.setAttribute("aria-hidden","true");
  sv.innerHTML=`<circle cx="${R(ox)}" cy="${R(oy)}" r="${3+P.ring*2}" class="ck-hit"/>`+paths.map(d=>`<path d="${d}" pathLength="1" class="ck-s"/><path d="${d}" pathLength="1"/>`).join("");
  app.appendChild(sv);sv.getBoundingClientRect();sv.classList.add("on");
  const de=document.documentElement;de.classList.add("glassflash");setTimeout(()=>de.classList.remove("glassflash"),220);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){app.classList.remove("shake");void app.offsetWidth;app.classList.add("shake");setTimeout(()=>app.classList.remove("shake"),320);}
  clearTimeout(crackGlass.t1);clearTimeout(crackGlass.t2);
  crackGlass.t1=setTimeout(()=>sv.classList.add("out"),CRACK.SPREAD+CRACK.HOLD);crackGlass.t2=setTimeout(()=>sv.remove(),CRACK.SPREAD+CRACK.HOLD+CRACK.FADE+100);}
function winFlash(){screenFlash("rgba(92,191,138,.35)",400);}
/* scroll the panel so an event's control strip sits above the tabs */
function scrollCtlIntoView(id){requestAnimationFrame(()=>{const pn=$("panel"),el=$(id);if(!pn||!el)return;const r=el.getBoundingClientRect(),pr=pn.getBoundingClientRect(),bot=Math.min(pr.bottom,tabsTop())-8;
  if(r.bottom>bot||r.top<pr.top)pn.scrollTo({top:pn.scrollTop+(r.height>bot-pr.top?r.top-pr.top-4:r.bottom-bot),behavior:calmScroll()});});}
/* a hold-to-drive button: pointer capture, Space/Enter on the button, and a click fallback for assistive tech
   (a click within 800 ms of a real pointer is the same press, so it is ignored). run() is the live run object;
   release(cancel) gets true on pointercancel. */
function holdBtn(b,run,press,release,onClick){
  const mark=()=>{const r=run();if(r)r.lastPtr=performance.now();};
  b.addEventListener("pointerdown",e=>{e.preventDefault();mark();try{b.setPointerCapture(e.pointerId);}catch(x){}press();});
  b.addEventListener("pointerup",()=>{mark();release(false);});
  b.addEventListener("pointercancel",()=>{mark();release(true);});
  b.addEventListener("contextmenu",e=>e.preventDefault());
  b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();press();}});
  b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();release(false);}});
  b.addEventListener("click",()=>{const r=run();if(!r||performance.now()-(r.lastPtr||0)<800)return;onClick(r);});}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt$=n=>(n<0?"-$":"$")+Math.round(Math.abs(n)).toLocaleString("en-CA");
const UPGRADES=[
  {id:"dyno2",name:"Engine dyno",desc:"Reads to 1,000 hp / 10,000 rpm. The chassis dyno tops out at 400 hp.",price:18000},
  {id:"shop1",name:"Machine shop I",desc:"Forged 4032 pistons, 4340 rods and cranks, ARP bolts and studs, MLS gaskets, a baffled sump and the stronger pump and race fuels. The 2618 race pistons need Machine shop II.",price:14000},
  {id:"flow",name:"Flow bench",desc:"Variable valve timing and lift, individual throttles, tuned runners.",price:16000},
  {id:"boost",name:"Boost bench",desc:"Turbochargers, superchargers, intercoolers and the fuels that like them.",price:24000},
  {id:"bay1",name:"Second bay",desc:"Room for inline-5, inline-6, V8 (cross or flat-plane), flat-6 and three-rotor blocks.",price:36000},
  {id:"shop2",name:"Machine shop II",desc:"Billet cranks, titanium, 300M, coated bearings, dry sumps, exotic fuels \u2014 and the pulling parts: billet TBC pistons, drag-gap rings, 9/16 studs, compound turbos and 250 hp sticks.",price:60000,needs:"shop1"},
  {id:"dyno3",name:"Pro dyno cell",desc:"Reads to 2,000 hp / 12,500 rpm, with climate control: test hot, cold or at altitude. Certification still runs in the standard cell.",price:90000,needs:"dyno2"},
  {id:"bay2",name:"Race bay",desc:"V10, V12, four-rotor and Deltic blocks.",price:140000,needs:"bay1"},
  {id:"race",name:"Outlaw shop",desc:"Billet blocks and heads, 88 and 98 mm turbo frames, screw blowers, nitrous and aluminium rods \u2014 and the bore, stroke and boost limits that go with them. Opens every drag class past street, with bigger purses.",price:280000,needs:"shop2"},
  {id:"tool",name:"Tooling hall",desc:"Fixtures, jigs and a second mill. A team's engine changes and rebuilds cost 25% less of its budget. Opens at 300 rep; adds a little to weekly overhead.",price:250000,needs:"race",rep:300,oh:0.4},
  {id:"qlab",name:"Quality lab",desc:"CMM bench and a bore-gauge wall. Team engines wear 30% less each round. Opens at 700 rep.",price:450000,needs:"tool",rep:700,oh:0.4},
  {id:"acad",name:"Training academy",desc:"A classroom over the shop. Staff courses run a week shorter and teach 25% more. Opens at 700 rep.",price:800000,needs:"race",rep:700,oh:0.4},
  {id:"hall",name:"Showroom hall",desc:"A glass-fronted hall for finished engines. +5 rep a week, and a fourth team calls each season. Opens at the Legend tier (1,500 rep).",price:2500000,needs:"qlab",rep:1500,oh:0.3},
  {id:"dyno4",name:"Outlaw dyno cell",desc:"Reads to 3,500 hp. Nothing below it will hold a car making this kind of power.",price:240000,needs:"dyno3"},
  {id:"dyno5",name:"Monster dyno cell",desc:"Water-brake cell that reads to 15,000 hp / 14,000 rpm. Built for the four-figure-boost builds that overload the Outlaw cell.",price:400000,needs:"dyno4"}
];
const STAFF=[
  {id:"machinist",name:"Machinist",wage:350,desc:"Runs the mill and the hone. Parts cost −8%, machining R&D 25% faster."},
  {id:"tuner",name:"Calibration engineer",wage:420,desc:"Maps timing and fuel properly. +1 octane number of knock margin on every build."},
  {id:"dynotech",name:"Dyno technician",wage:300,desc:"Owns the test cell. Dyno pulls, endurance and over-rev runs pay no cell rent; you still buy the fuel."}
];
const RND=[
  {id:"peen",name:"Shot-peened rods",cost:9000,weeks:4,mach:true,desc:"Compressive surface stress on the beam. Every rod's fatigue limit +12%.",effect:{rodFat:1.12}},
  {id:"nitride",name:"Nitriding line",cost:14000,weeks:6,mach:true,desc:"In-house gas nitriding. Every crank's fatigue limit +15%.",effect:{crkFat:1.15}},
  {id:"forge",name:"Forging supplier deal",cost:8000,weeks:3,desc:"A supply contract for forged 4032 pistons and 4340 rods without the full machine shop.",unlock:["piston:forged_4032","rod:forged_4340"]},
  {id:"plating",name:"Bore plating process",cost:12000,weeks:5,mach:true,desc:"Ni-SiC plating in house. Unlocks the Nikasil aluminium block.",unlock:["blockMat:alu_nikasil"]},
  {id:"vvt",name:"Cam phaser licence",cost:10000,weeks:4,desc:"Licensed phaser hardware. Unlocks DOHC 4v + VVT ahead of the flow bench.",unlock:["head:dohc4v_vvt"]},
  {id:"calib",name:"Calibration suite",cost:7000,weeks:3,desc:"Knock sensing and a proper base map. +0.5 octane number of margin, permanently.",effect:{octane:0.5}},
  /* late projects: each one lets a shop-gated part through without the upgrade that normally carries it (app/state.js locked) */
  {id:"tirods",name:"Titanium rod programme",cost:16000,weeks:6,mach:true,desc:"Beams machined from Ti-6Al-4V bar, in house. Unlocks titanium rods.",unlock:["rod:titanium"]},
  {id:"inconel",name:"Exotic valve supplier",cost:11000,weeks:4,desc:"A nickel-superalloy supplier for the hot side. Unlocks Inconel valves.",unlock:["valveMat:inconel"]},
  {id:"drysump",name:"Dry-sump development",cost:13000,weeks:5,mach:true,desc:"A multi-stage pump and a pan of our own. Unlocks the high-volume dry sump.",unlock:["oilSystem:dry_hv"]},
  {id:"wmi",name:"Water-meth injection",cost:9000,weeks:3,desc:"Nozzle sizing and a tested controller. Unlocks water-methanol charge cooling.",unlock:["ic:wmi"]},
  {id:"fuelbench",name:"Fuel flow rig",cost:12000,weeks:4,desc:"An injector and pump flow bench. Unlocks the 2,200 cc injectors and the big belt-drive pump.",unlock:["injectors:i2200x4","fuelPump:mech_xl"]},
  {id:"lean",name:"Lean build cell",cost:15000,weeks:5,desc:"Kitting, fixtures and a build sheet for every job. Build cost −4% on every engine, permanently.",effect:{costFac:0.96}}
];
const PRESTIGE=[
  {id:"sign",name:"Illuminated shop sign",price:10000,rep:1,desc:"Your name over the door, lit. +1 rep a week."},
  {id:"trophy",name:"Trophy wall",price:30000,rep:2,desc:"A wall of certified builds and team plaques. +2 rep a week."},
  {id:"display",name:"Show engine plinth",price:60000,rep:4,desc:"A polished display engine in the front window. +4 rep a week and teams pay +3%."}
];
const REP_TIERS=[[0,"Backyard"],[40,"Local shop"],[120,"Known builder"],[300,"Regional supplier"],[700,"OEM partner"],[1500,"Legend"],[3000,"Dynasty"]];
const GOALS=[
  {id:"first",name:"Green flag",desc:"Race your first round as a team's engine supplier.",cash:1000,check:c=>!!c.pc&&c.pc.raced>0},
  {id:"hp200",name:"Two hundred",desc:"Certify a 200 hp engine.",cash:3000,check:c=>c.bestHp>=200},
  {id:"rel95",name:"Bulletproof",desc:"Certify an engine with reliability 95 or better.",cash:5000,check:c=>c.bestRel>=95},
  {id:"podium",name:"On the box",desc:"A top-three finish for your team in a round.",cash:3000,check:c=>!!c.pc&&c.pc.podiums>0},
  {id:"endur",name:"Hundred-hour man",desc:"Finish a 100 h endurance run in career with nothing broken.",cash:4000,check:c=>!!c.enduranceOk},
  {id:"boost",name:"Under pressure",desc:"Certify a boosted engine.",cash:6000,check:c=>!!c.boostedCert},
  {id:"rwin",name:"Race winner",desc:"Win a round with your team.",cash:5000,check:c=>!!c.pc&&c.pc.wins>0},
  {id:"season",name:"Full season",desc:"See a team through all eight rounds of a season.",cash:6000,check:c=>!!c.pc&&c.pc.seasons>0},
  {id:"hp500",name:"Five hundred",desc:"Certify a 500 hp engine.",cash:15000,check:c=>c.bestHp>=500},
  {id:"back",name:"Asked back",desc:"Finish a season in the top two, so the team calls you back.",cash:8000,check:c=>!!c.pc&&c.pc.backs>0},
  {id:"title",name:"Champions",desc:"Win a team championship.",cash:15000,check:c=>!!c.pc&&c.pc.titles>0},
  {id:"hp1000",name:"Four figures",desc:"Certify a 1,000 hp engine.",cash:40000,check:c=>c.bestHp>=1000},
  {id:"titles3",name:"Three-time champions",desc:"Win three team championships.",cash:40000,check:c=>!!c.pc&&c.pc.titles>=3}
];
const LOAN_STEP=10000,LOAN_MAX=50000,LOAN_RATE=0.02,LOAN_PAY=0.04,LOAN_MIN_PAY=250,FORECLOSE_AT=-25000;
/* the bank: every week-close takes the interest and a slice of the balance (LOAN_PAY, at least LOAN_MIN_PAY) out of cash.
   Nothing is added to the balance; a shop that cannot pay goes overdrawn, and below FORECLOSE_AT the bank takes it. */
function loanPay(){const l=C().loan||0;return l>0?Math.min(l,Math.max(LOAN_MIN_PAY,Math.round(l*LOAN_PAY/10)*10)):0;}
function loanRate(){return typeof lgLoanRate==="function"?lgLoanRate():LOAN_RATE;}   // app/legacy.js: the Good credit perk lowers it
function loanInt(){return Math.round((C().loan||0)*loanRate());}
function loanWeek(){const c=C();if(!(c.loan>0))return "";const i=loanInt(),p=loanPay();c.cash-=i+p;c.loan-=p;c.loanPaid=(c.loanPaid||0)+i+p;
  if(c.loan<=0){c.loan=0;achCheck({type:"loan"});}return ` · loan interest ${fmt$(i)} + repayment ${fmt$(p)}${c.loan>0?"":": loan cleared"}`;}
/* ===================== state ===================== */
let S=null,quick=null,combosNow=[];
const VERSION="1.76.229.0";
/* the itch.io copy (1.76.169.0, Kelbo, 9 December 2026): itch plays the uploaded game from its own address (html-classic.itch.zone)
   inside a frame. There the studio sign-in cannot reach (no cookies in another site's frame), the service worker would cache an
   upload that itch replaces, and the studio's own support links sit beside itch's Support button, so those step aside (app/supporter.js,
   app/pwa.js, app/rail.js). Saves there are kept apart from pew.longlight.games: a backup code moves one across. */
const ON_ITCH=/(^|\.)(itch\.zone|itch\.io|hwcdn\.net)$/.test(location.hostname);
(()=>{const set=()=>{const v=$("verLbl");if(v)v.textContent="v"+VERSION;};set();document.addEventListener("DOMContentLoaded",set);})();
/* a new career. cv:2 = the team-season career (1.76.33); a save from before it starts over (hydrate) */
function freshCareer(){return{cv:2,cash:20000,rep:0,week:1,owned:{},seed:Math.floor(Math.random()*1e9),cert:null,loan:0,log:[],goals:{},bestHp:0,bestRel:0,enduranceOk:false,boostedCert:false,staff:{},rnd:{},rndActive:null,unlocks:{},prestige:{},pc:null,rotW:1};}   // rotW: this career began with, or was moved over to, apex seal wear (rotKeep)
function applySoundQuality(){const q=S.soundQ||(S.layoutMode==="desktop"?"full":null)||(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?"lite":"full");ENGINE_SOUND.setQuality(q);document.querySelectorAll("#sqSeg button").forEach(b=>b.classList.toggle("on",b.dataset.sq===q));}
/* pressure units: everything is stored and simulated in bar. PSI is a display layer — text nodes that read "N bar"
   (also "A of B bar", "A–B bar", "A / B bar") are rewritten in place and remembered, so switching back restores them. */
const BAR_PSI=14.5038;
const pU=()=>S&&S.psi?"psi":"bar";
const bv=b=>{if(!(S&&S.psi))return b.toFixed(1);const v=b*BAR_PSI;return v.toFixed(v<100?1:0);};
const P_NUM="\\d{1,3}(?:,\\d{3})+(?!\\d)|\\d+(?:\\.\\d+)?";   // "2,000" (thousands separator) or 1.5
const P_RE=new RegExp("((?:(?:"+P_NUM+")\\s?(?:–|-|\\/|of|to)\\s?)*)("+P_NUM+")(?:\\s?|-)bar\\b(?!s)","g");
const toPsiTxt=t=>t.replace(P_RE,m=>{const h=/-bar$/.test(m);return m.replace(/\s?-?bar$/,"").replace(new RegExp(P_NUM,"g"),n=>{const c=n.includes(","),v=+n.replace(/,/g,"")*BAR_PSI;return v<100?v.toFixed(1):c?Math.round(v).toLocaleString("en-CA"):v.toFixed(0);})+(h?"-psi":" psi");});
function psiNode(n){const t=n.nodeValue;if(!t||t.indexOf("bar")<0){return;}if(n.__psi!==undefined&&t===n.__psi)return;const c=toPsiTxt(t);if(c!==t){n.__bar=t;n.nodeValue=c;n.__psi=c;}}
function psiWalk(root,on){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return p&&(p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||p.nodeName==="TEXTAREA")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});const ns=[];let n;while((n=w.nextNode()))ns.push(n);
  for(const x of ns){if(on)psiNode(x);else if(x.__bar!==undefined){if(x.nodeValue===x.__psi)x.nodeValue=x.__bar;delete x.__bar;delete x.__psi;}}}
let psiBusy=false;
new MutationObserver(ms=>{if(!S||!S.psi||psiBusy)return;psiBusy=true;try{for(const m of ms){if(m.type==="characterData")psiNode(m.target);else for(const a of m.addedNodes){if(a.nodeType===3)psiNode(a);else if(a.nodeType===1)psiWalk(a,true);}}}finally{psiBusy=false;}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
function applyPU(){psiWalk(document.body,!!(S&&S.psi));applyTheme();}
function applyTheme(){const t=S.theme||"dark";const eff=t==="auto"?(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):t;document.documentElement.setAttribute("data-theme",eff);
  document.querySelectorAll("#themeSeg button").forEach(b=>b.classList.toggle("on",b.dataset.theme===t));document.querySelectorAll("#hapSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.hap==="1")===(S.haptics!==false)));document.querySelectorAll("#puSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.pu==="psi")===!!S.psi));
  if(curTab==="test")drawChart(lastForChart(),null);else if(curTab==="events")chartRedraw();}
function buzz(ms){if(S.haptics===false||!navigator.vibrate)return;try{navigator.vibrate(ms);}catch(e){}}
function freshState(){return{mode:null,career:freshCareer(),cfg:Object.assign({},SIM.DEFAULT_CFG),env:Object.assign({},SIM.DEFAULT_ENV),blueprints:[],last:null,base:null,vol:60,sound:true,seen:false,name:null,heat:false,dragV:3,theme:"dark",haptics:true,viewMini:false,psi:false};}
/* what this tab last read or wrote as the save. Anything else in storage came from another tab, and is never written over (app/savesafe.js) */
let savSeen,savStale=false;
function savMark(){savStale=false;try{savSeen=localStorage.getItem("pew2-save");}catch(e){savSeen=undefined;}}
function savePut(j){try{localStorage.setItem("pew2-save",j);}catch(e){const p=prevRead();if(!p||p.raw!=null)throw e;prevClear();localStorage.setItem("pew2-save",j);}savSeen=j;}   // a full phone gives up the previous game's copy before this one
function save(){if(savStale)return;
  try{bhNote();}catch(e){}   // undo and recent builds (app/bench.js)
  try{const was=localStorage.getItem("pew2-save");if(savSeen!==undefined&&was!=null&&was!==savSeen){savOther();return;}}catch(e){}
  try{if(typeof lgSync==="function")lgSync();savePut(JSON.stringify(snapshot()));savFull(false);if(S.mode&&typeof buPersist==="function")buPersist();}catch(e){savFull(true);}if(typeof ppSync==="function")ppSync();if(typeof clSoon==="function")clSoon();}   // buPersist: app/savecode.js asks the browser to keep the storage, once; ppSync: app/passport.js keeps the Longlight Passport stamp
function slimRes(r){return{hash:r.hash,cfg:r.cfg,env:r.env,label:r.label,res:r.res};}
function snapshot(){return lentFix(Object.assign({},S,{last:S.last?slimRes(S.last):null,base:S.base?slimRes(S.base):null}));}
/* First Fire, a lesson and the daily brief borrow the bench. While one runs, what is written is the player's own game (its .back), so a
   crash or a closed page can't leave the borrowed engine in the save (app/help.js, app/glossary.js, app/daily.js) */
function lentFix(o){const f=(typeof ff!=="undefined"&&ff)||(typeof LS!=="undefined"&&LS)||null;
  if(f){const b=f.back;Object.assign(o,{mode:f.to,cfg:b.cfg,env:b.env,profileId:b.profileId,name:b.name,last:b.last?slimRes(b.last):null,base:null,sound:b.sound});
    if(b.picks)Object.assign(o,{evPick:b.picks[0],testPick:b.picks[1],evTab:b.evTab,advSec:b.advSec});}
  return typeof dySaveFix==="function"?dySaveFix(o):o;}
function hydrate(o){if(!o||!o.cfg)return false;cleanText(o);S=freshState();suC=null;Object.assign(S,o);delete S.bay;delete S.pit;
  /* 1.76.33: the career became team seasons. A career from before (no cv:2) starts over, and a Pit Crew game becomes a career;
     boot() applies the Legacy perks and tells the player once (S.careerNew) */
  const old=o.career&&typeof o.career==="object"?o.career:null,pit=o.mode==="pit",was=!!old&&old.cv!==2&&(o.mode==="career"||(+old.week||1)>1);
  S.career=old&&old.cv===2?Object.assign(freshCareer(),old):freshCareer();
  if(pit){S.mode="career";const P=o.pit&&typeof o.pit==="object"?o.pit:{};S.career.log=[{w:1,t:`Pit Crew record: ${Math.max(0,(+P.season||1)-1)} season${(+P.season||1)===2?"":"s"}, ${+P.titles||0} title${+P.titles===1?"":"s"}, ${+P.wins||0} round win${+P.wins===1?"":"s"}. Team seasons now run in the career, from the Race tab.`,k:"good"}];}
  if(pit||was)S.careerNew=pit?"pit":"reset";
  try{fuelMigrate();}catch(e){}
  S.cfg=Object.assign({},SIM.DEFAULT_CFG,o.cfg);S.env=Object.assign({},SIM.DEFAULT_ENV,o.env||{});
  try{cfgGuard(S.cfg);envGuard(S.env);}catch(e){S.cfg=Object.assign({},SIM.DEFAULT_CFG);S.env=Object.assign({},SIM.DEFAULT_ENV);}   // an engine the game can't run goes back to stock (below)
  if(S.dragOwn!==undefined)try{const e=Object.assign({},SIM.DEFAULT_ENV,S.dragOwn);envGuard(e);S.dragOwn={body:e.body};for(const k in BODY_SETUP.street)S.dragOwn[k]=e[k];}catch(e){delete S.dragOwn;}   // the Test cell's drag car, put aside for the street class (app/drag.js): the same check
  if(S.env.dragDrive!=="auto")S.env.dragDrive="you";S.blueprints=Array.isArray(o.blueprints)?o.blueprints.filter(b=>b&&typeof b==="object"&&b.cfg&&typeof b.cfg==="object"):[];
  {const f=freshCareer(),c=S.career;for(const k in f){const d=f[k];if(Array.isArray(d)?!Array.isArray(c[k]):typeof d==="number"?typeof c[k]!=="number"||!isFinite(c[k]):d&&typeof d==="object"&&(!c[k]||typeof c[k]!=="object"||Array.isArray(c[k])))c[k]=d;}}   // a list or number the shop needs, missing or of the wrong kind, stopped the game loading for good (1.76.177.0)
  try{raidGone();}catch(e){}   // what the rally raid left in a save is cleared (below)
  try{careerGuard();}catch(e){}
  try{if(!(o.dragV>=3))dragRemeasure();}catch(e){}   // race nights and engine bests from before the launch was rebuilt (below)
  try{if(old&&old.cv===2&&!old.rotW)rotKeep();}catch(e){}   // a career from before rotaries wore their seals (below)
  try{friendGuard();}catch(e){delete S.friend;}   // a friend's engine from an engine code (app/engcode.js) gets the same engine check   // a team, a result or a deal the game doesn't have is dropped (below)
  return true;}
/* the launch physics changed in 1.76.204.0, and street tyres and gentle launches again in 1.76.218.0, and the ETs with them. All-time records stay as they were set. An engine's own best is
   cleared, so the next pass is measured against the same track, and a race night in progress (its rivals are paced off an old
   time) is called off with the entry given back and the night free to enter again. */
function dragRemeasure(){S.dragV=3;const K=S.career&&typeof S.career==="object"?S.career:null;
  if(S.sbRecords&&typeof S.sbRecords==="object")delete S.sbRecords.eng;delete S.rnSb;if(!K)return;K.dragBest={};const N=K.rn;delete K.rn;
  if(!N||typeof N!=="object"||N.done||!(K.cash>-Infinity))return;const e=+N.entry;if(e>0&&e<1e6)K.cash+=e;
  if(K.rnDone&&typeof K.rnDone==="object")delete K.rnDone[N.fmt+(N.quick?"q":"")+":"+N.body];}
/* raidGone (1.76.156.0): the Jackpine 500 rally raid (1.76.146.0 to 1.76.155.0) was taken back out (Kelbo, 3 December
   2026). A save from those versions can still hold its leftovers: the raid set up as the event, a raid in progress, its
   truck settings, records, achievements, trophies, the lesson, a last result, and the career's raid weeks and engine
   wear. They are cleared here so nothing reads them. A raid team series contract or offer is dropped by careerGuard and
   the team code, as for any series the game doesn't have. A save with no raid in it comes through unchanged. */
const RAID_ACH=["rdlap","rdladder","rdday","rdfin","rdpod","rdwin","rdice","rdlong","rdclean"];
function raidGone(){const E=S.env;
  if(E.testType==="raid")E.testType=SIM.DEFAULT_ENV.testType;
  for(const k of Object.keys(E))if(/^raid[A-Z]/.test(k))delete E[k];
  delete S.raid;
  if(S.last&&typeof S.last==="object"&&((S.last.env&&S.last.env.testType==="raid")||(S.last.res&&typeof S.last.res==="object"&&"raid" in S.last.res)))S.last=null;
  if(S.ach&&typeof S.ach==="object")RAID_ACH.forEach(k=>delete S.ach[k]);
  if(S.lessonsDone&&typeof S.lessonsDone==="object")delete S.lessonsDone.raid;
  const K=S.career;
  for(const o of [S,K]){if(!o||typeof o!=="object")continue;
    const R=o===S?o.sbRecords:o.rec;if(R&&typeof R==="object"){delete R.raid;delete R.raids;}
    for(const t of ["trophies","sbTrophies"]){const T=o[t];if(T&&typeof T==="object"&&Array.isArray(T.log))T.log=T.log.filter(e=>!(e&&e.ev==="raid"));}}
  if(K&&typeof K==="object")for(const k of ["raid","raidWk","raidEw","raidBud","raidHk"])delete K[k];}
/* cfgGuard (1.76.142.2): a save, a slot or a backup code can come from anyone. An engine the game can't run (a bore of 0,
   a part that isn't in the parts table) used to stop the page at "Something went wrong while loading" for good, because
   the same save was read again on every visit. So every engine setting is checked wherever a save is read (hydrate):
     - a number has to be a real number inside CFG_BAND, a wide band round what the sliders and the stock engines use;
     - a part has to be one its parts table has;
     - and the finished engine has to get through one pull of the dyno maths without an error.
   A setting that fails goes back to the stock engine's; an engine that still can't run becomes the stock engine.
   Engines built in the game pass all three, so nobody's own build is changed. Returns true if anything was put back. */
const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const CFG_BAND=(()=>{const b={};   // setting -> [lowest, highest] its number may be
  const widen=(k,v)=>{if(typeof v!=="number"||!isFinite(v))return;const r=b[k]=b[k]||[v,v];if(v<r[0])r[0]=v;if(v>r[1])r[1]=v;};
  for(const f of FORM.flatMap(x=>x.fields))if(f.type==="slider"){widen(f.key,f.min);widen(f.key,f.max);}
  for(const p of PRESETS)for(const k in b)widen(k,p.cfg[k]);   // some stock engines sit outside the sliders (a 54 mm bore, a 1,500 rpm redline)
  for(const k in b){const r=b[k];b[k]=[r[0]>0?r[0]/2:r[0],r[1]*2];}   // then half the smallest to twice the biggest: room for billet parts and perks
  return b;})();
function cfgGuard(c){const D=SIM.DEFAULT_CFG;let fixed=false;
  const back=k=>{if(hasOwn(D,k))c[k]=D[k];else delete c[k];fixed=true;};   // put one setting back to stock (or drop it if stock has none)
  for(const k of Object.keys(c)){const v=c[k];
    if(hasOwn(OPT,k)){if(typeof v!=="string"||!hasOwn(OPT[k],v))back(k);}   // a part
    else if(hasOwn(CFG_BAND,k)||typeof D[k]==="number"){const r=CFG_BAND[k];if(typeof v!=="number"||!isFinite(v)||(r&&(v<r[0]||v>r[1])))back(k);}}   // a number
  if(!hasOwn(LAYOUTS,c.layout))back("layout");
  let runs=false;
  try{const r=SIM.simulate(Object.assign({},c),Object.assign({},SIM.DEFAULT_ENV,{testType:"pull"}));runs=!!r&&typeof r.peakHp==="number"&&isFinite(r.peakHp);}catch(e){}
  if(!runs){for(const k of Object.keys(c))delete c[k];Object.assign(c,D);fixed=true;}
  return fixed;}
/* the test and event settings (S.env) get the plain half of the same check: a number has to be a real number and a
   choice has to be text, or it goes back to the default. (A number typed into a box may arrive as text; that is left.) */
function envGuard(v){const D=SIM.DEFAULT_ENV;let fixed=false;
  for(const k of Object.keys(D)){const d=D[k],x=v[k];
    const ok=typeof d==="number"?(typeof x==="number"||(typeof x==="string"&&x.trim()!==""))&&isFinite(+x):typeof x===typeof d;
    if(!ok){v[k]=d;fixed=true;}}
  return fixed;}
/* careerGuard (1.76.145.1): a career that names something the game doesn't have (a team event, team rule or mid-season
   beat, a last result's event, a sponsor deal's goal) made the Market and Shop panels throw, and the Settings button builds
   the Shop first, so Settings (and with it Restore) stopped opening for good. Run at the end of hydrate: each id must be
   one of the table's own entries (an own-property test, so __proto__ and constructor don't count), or that team, result or
   deal is dropped. A career the game wrote itself only holds ids from these tables, so it comes through unchanged. */
function careerGuard(){const c=S.career;if(!c||typeof c!=="object")return;
  const own=(t,k)=>typeof k==="string"&&!!t&&hasOwn(t,k);
  const pc=c.pc;
  if(pc&&typeof pc==="object"){
    for(const k of["team","team2"]){const T=pc[k];
      if(T&&!(typeof T==="object"&&own(PC_EVENTS,T.ev)&&(!T.rule||own(PC_RULES,T.rule))&&(!T.mid||own(PC_BEATS,T.mid))))pc[k]=null;}
    if(pc.last&&!(typeof pc.last==="object"&&own(PC_EVENTS,pc.last.ev)))pc.last=null;
    /* before 1.76.221.1 a pull team's results could be written down with "NaN ft": the distance comes out, the place stays */
    const nan=t=>typeof t==="string"?t.replace(" · NaN ft",""):t;
    for(const T of[pc.team,pc.team2])if(T&&Array.isArray(T.hist))T.hist.forEach(h=>{if(h&&h.t)h.t=nan(h.t);});
    if(pc.last&&Array.isArray(pc.last.lines))pc.last.lines=pc.last.lines.map(nan);}
  const sp=c.spons;
  if(sp&&typeof sp==="object")for(const k of["active","offers"])if(Array.isArray(sp[k]))
    sp[k]=sp[k].filter(d=>d&&typeof d==="object"&&(!d.obl||Array.isArray(d.obl)&&d.obl.every(q=>q&&own(SP_OBL_TXT,q.k))));}
/* rotKeep (1.76.200.0): rotaries started to wear their apex seals, so most have fewer hours and a lower reliability than the
   day they were built. A career from before is moved over once (career.rotW), so nothing in it turns into a bomb overnight:
     - every rotary it knows keeps the wear it had as a share of its budget (40% worn stays 40% worn);
     - a rotary already signed for a team's season keeps the reliability it was signed with, as T.rotG points on top, until
       a different engine goes in (pcRun, pcChecks);
     - a certified rotary's slip shows its new reliability, so an offer is weighed on the number race day will use. */
function rotKeep(){const K=S.career,W=K.wear&&typeof K.wear==="object"?K.wear:{},done={},full=c=>Object.assign({},SIM.DEFAULT_CFG,c);let n=0;
  const look=c=>{if(!c||typeof c!=="object"||!SIM.isRotary(full(c)))return null;   // the engine as it runs now, its wear moved over the first time it is seen
    const h=cfgHash(full(c)),k=hKey(h);if(done[k])return done[k];
    const r=done[k]=SIM.simulate(full(c),Object.assign({},SIM.DEFAULT_ENV,{testType:"pull"}));
    if(W[k]>0){W[k]=+(W[k]*Math.min(1,wearBudget(r)/wearBudget(Object.assign({},r,{lifeHours:r.rotary.lifeBefore})))).toFixed(2);n++;}
    if(K.cert&&K.cert.hash===h&&K.cert.res){K.cert.res.rel=r.rel;K.cert.res.lifeHours=r.lifeHours;n++;}
    return r;};
  for(const c of [S.cfg,S.last&&S.last.cfg,S.base&&S.base.cfg,K.cert&&K.cert.cfg].concat(S.blueprints.map(b=>b.cfg)))look(c);
  for(const T of K.pc?[K.pc.team,K.pc.team2]:[]){const r=T&&look(T.cfg),g=r?Math.round((r.rotary.relBefore-r.rel)*10)/10:0;if(g>0){T.rotG=g;n++;}}
  if(n){K.log.unshift({w:K.week,t:"Rotaries now wear their apex seals. Yours keep the wear they had, and a rotary already signed for a season keeps its reliability until you change it.",k:""});K.log.length=Math.min(16,K.log.length);}}
/* fuel system: a build saved before injectors and pumps existed gets the smallest set that feeds it (SIM.fitFuel), so a
   600 hp save doesn't suddenly lean out. Certs, strip bests and wear are keyed by the cfg hash, so they follow
   it. In career a fitted part the shop hasn't unlocked comes with the build (an R&D-style unlock), so nothing certified
   turns up locked. Runs on the raw save inside hydrate(), before the cfg is merged with the defaults. */
function fuelFit(c){if(!c||typeof c!=="object"||(c.injectors&&c.fuelPump))return null;
  const full=Object.assign({},SIM.DEFAULT_CFG,c);if(!c.injectors)delete full.injectors;if(!c.fuelPump)delete full.fuelPump;const oh=cfgHash(full);
  const fit=SIM.fitFuel(full);if(!c.injectors)c.injectors=fit.injectors;if(!c.fuelPump)c.fuelPump=fit.fuelPump;
  return [oh,cfgHash(Object.assign({},SIM.DEFAULT_CFG,c)),c];}
function fuelMigrate(){const m={},fitted=[];
  for(const c of [S.cfg,S.last&&S.last.cfg,S.base&&S.base.cfg].concat(Array.isArray(S.blueprints)?S.blueprints.map(b=>b&&b.cfg):[])){try{const r=fuelFit(c);if(r){m[r[0]]=r[1];fitted.push(r[2]);}}catch(e){}}
  if(!fitted.length)return;
  if(S.last&&m[S.last.hash])S.last.hash=m[S.last.hash];
  const K=S.career;if(K.cert&&m[K.cert.hash])K.cert.hash=m[K.cert.hash];
  for(const fld of ["wear","dragBest"]){const w=K[fld];if(!w||typeof w!=="object")continue;
    for(const o in m)for(const [a,b] of [[o,m[o]],[hKey(o),hKey(m[o])]])if(a in w&&!(b in w)){w[b]=w[a];delete w[a];}}
  if(S.mode==="career")for(const c of fitted)for(const k of ["injectors","fuelPump"]){const o=OPT[k][c[k]];if(locked(o))(K.unlocks=K.unlocks||{})[o._id]=true;}}
function load(){S=freshState();savMark();const j=savSeen;if(!j)return;
  let ok=false;try{ok=hydrate(JSON.parse(j));}catch(e){}
  if(!ok)loadUnread(j);}
/* the save can't be read, or the game can't start with it: put it aside (app/savesafe.js) and start blank, instead of writing over it */
function loadUnread(j){S=freshState();if(j)prevUnread(j);savMark();setTimeout(()=>toast("Your save couldn't be read. It's kept under Settings, Saves"),1500);}
/* manual save slots, plus the older one-game "PEW2:" save codes (Restore still reads them; Back up codes are app/savecode.js) */
const SLOTS=3,slotKey=i=>"pew2-slot"+i;
function readSlot(i){try{const j=localStorage.getItem(slotKey(i));return j?cleanText(JSON.parse(j)):null;}catch(e){return null;}}
function writeSlot(i){try{const o=snapshot();o.savedAt=Date.now();localStorage.setItem(slotKey(i),JSON.stringify(o));return true;}catch(e){return false;}}
function clearSlot(i){try{localStorage.removeItem(slotKey(i));}catch(e){}}
/* A slot can be doctored like any save, and it is only read here, without hydrate's guards: so the row prints real numbers
   only and labels the engine after cfgGuard has had a copy of it (1.76.170.2; it used to read "wk undefined", "NaN L"). */
function slotSummary(o){if(!o||typeof o!=="object")return"Empty";const n=(v,d)=>typeof v==="number"&&isFinite(v)?v:d;
  const d=n(o.savedAt,0)>0&&o.savedAt<8e15?new Date(o.savedAt):null;let c=Object.assign({},SIM.DEFAULT_CFG,o.cfg&&typeof o.cfg==="object"?o.cfg:null);
  try{cfgGuard(c);}catch(e){c=Object.assign({},SIM.DEFAULT_CFG);}const when=d?d.toLocaleDateString("en-CA",{month:"short",day:"numeric"})+" "+d.toLocaleTimeString("en-CA",{hour:"2-digit",minute:"2-digit"}):"";
  const head=o.mode==="career"||o.mode==="pit"?(o.career?.cv===2?`Career · wk ${Math.max(1,Math.round(n(o.career?.week,1)))} · ${fmt$(n(o.career?.cash,0))}`:"Career (from before team seasons: loads as a new career)"):"Test cell";return`${head} · ${Array.isArray(o.blueprints)?o.blueprints.length:0} bp<br>${esc(cfgLbl(c))}${when?"<br>"+when:""}`;}
function decodeSave(t){t=(t||"").trim();if(t.startsWith("PEW2:"))t=t.slice(5);const o=JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,"")))));if(!o||!o.cfg)throw new Error("bad");return o;}
function renderSaves(){const box=$("slots");if(!box)return;let h="";for(let i=1;i<=SLOTS;i++){const o=readSlot(i);   // an empty slot is one slim row with only Save (1.76.159.0)
  h+=o?`<div class="slot full"><div><h3>Slot ${i}</h3><p>${slotSummary(o)}</p></div><div class="acts"><button class="pri" data-save="${i}" aria-label="Save over slot ${i}">Save</button><button data-load="${i}" aria-label="Load slot ${i}">Load</button><button class="del" data-clear="${i}" aria-label="Clear slot ${i}">Clear</button></div></div>`
    :`<div class="slot empty"><h3>Slot ${i}<small>empty</small></h3><div class="acts"><button class="pri" data-save="${i}" aria-label="Save to slot ${i}">Save</button></div></div>`;}box.innerHTML=h+prevRow();}
function applyLoaded(o,msg){if(testing){toast("Let the run finish first");return;}if(!hydrate(o)){toast("That save didn't read right.");return;}
  dy=null;   // a daily brief puts the old engine back when it ends: not into this game (First Fire and the lessons end before a button here acts: ffGuard, LS_WALK)
  savMark();svHide("tab");save();curTab="shop";bootSafe();toast(msg);}
const C=()=>S.career;
function rng(){C().seed=(C().seed*1664525+1013904223)>>>0;return C().seed/4294967296;}
const career=()=>S.mode==="career";
function dev(){return career()&&!!C().dev;}
function has(id){return !career()||dev()||!!C().owned[id];}
function locked(o){return career()&&!dev()&&o&&o.req&&!C().owned[o.req]&&!(C().unlocks&&o._id&&C().unlocks[o._id]);}
function staffed(id){return career()&&(dev()||!!(C().staff&&C().staff[id]&&crewOn(id)));}   // a person on a course is out of the shop (app/crew.js)
function shopBonus(){if(!career())return{};const b={octane:0,rodFat:1,crkFat:1,costFac:1};if(staffed("tuner"))b.octane+=1+0.15*crewL("tuner");if(staffed("machinist"))b.costFac*=0.92-0.01*crewL("machinist");b.costFac*=crewCostK();if(typeof lgCostK==="function")b.costFac*=lgCostK();
  for(const r of RND){if(C().rnd[r.id]&&r.effect){if(r.effect.octane)b.octane+=r.effect.octane;if(r.effect.rodFat)b.rodFat*=r.effect.rodFat;if(r.effect.crkFat)b.crkFat*=r.effect.crkFat;if(r.effect.costFac)b.costFac*=r.effect.costFac;}}return b;}
function syncShop(){S.env.shop=shopBonus();deltaCache.clear();}
function wages(){return career()?STAFF.reduce((a,st)=>a+(C().staff[st.id]?crewWage(st):0),0):0;}
function dynoCap(){if(!career())return{hp:15000,rpm:14000,n:"Test cell dyno"};return has("dyno5")?{hp:15000,rpm:14000,n:"Monster cell"}:has("dyno4")?{hp:3500,rpm:12500,n:"Outlaw cell"}:has("dyno3")?{hp:2000,rpm:12500,n:"Pro cell"}:has("dyno2")?{hp:1000,rpm:10000,n:"Engine dyno"}:{hp:400,rpm:8000,n:"Chassis dyno"};}
function repTier(){let t=REP_TIERS[0];for(const r of REP_TIERS)if(C().rep>=r[0])t=r;return t;}
function repTierIdx(){let i=0;REP_TIERS.forEach((r,k)=>{if(C().rep>=r[0])i=k;});return i;}
/* test-cell climate. Sandbox: whatever S.env says. Career: the standard cell (20 °C, 500 m), unless the Pro dyno
   cell's climate control is installed, in which case the career's own cell settings (C().cell). Only a pull in
   the standard cell certifies, and the strip runs in standard weather. */
const CELL_KEYS=["ambientC","altitudeM","coolantC","oilC"];
function stdCell(){const d=SIM.DEFAULT_ENV,o={};CELL_KEYS.forEach(k=>o[k]=d[k]);return o;}
function careerCell(){const c=C();if(!c.cell||typeof c.cell!=="object")c.cell=stdCell();return c.cell;}
function climateCtl(){return career()&&has("dyno3");}
function trackEvt(t){return t==="drag"||t==="pull_sled"||t==="salt"||t==="road"||t==="race24"||t==="bog"||t==="boat"||t==="hill"||t==="oval";}   // out on the strip or the dirt: the cell's climate control stays home
function simEnv(extra){return Object.assign({},S.env,career()?(climateCtl()&&!trackEvt(S.env.testType)?careerCell():stdCell()):{},extra||{});}
function stdEnv(extra){return Object.assign({},S.env,career()?stdCell():{},extra||{});}
function isStdCell(e){const d=SIM.DEFAULT_ENV;return CELL_KEYS.every(k=>+e[k]===+d[k]);}
/* the two-step rpm and launch retard are engine settings (S.cfg) but also sit in the drag setup, so the strip's sliders write them there */
const CFG_ENV_KEYS=["twoStepRpm","launchRetard"];let buildStale=false;
function envStore(k){return CFG_ENV_KEYS.includes(k)?S.cfg:career()&&CELL_KEYS.includes(k)?careerCell():S.env;}
function envHash(){const e=simEnv();return [e.ambientC,e.altitudeM,e.coolantC,e.oilC,e.shop?JSON.stringify(e.shop):""].join(",");}
const HASH_SKIP={cover:1,twoStepRpm:1,launchRetard:1};   // colour and the launch tune don't make it a different engine
const ROT_KEYS={ecc:1,rotPort:1,apexSeal:1,rotHousing:1,sidePlate:1,eshaft:1,oilMeter:1};   // Wankel parts: no part of a piston engine (and no change to its hash)
const isRot=c=>!!(c&&SIM.isRotary&&SIM.isRotary(c));
const TS_KEYS={cycle:1,scav:1,induct:1,tsFuel:1,xpipe:1,pipeRpm:1,ePort:1,tPort:1,pv:1,lube:1,premix:1,ccr:1};   // two-stroke parts: none of them part of a four-stroke's hash
const isTs=c=>!!(c&&SIM.isTwoStroke&&SIM.isTwoStroke(c));
const HASH_DEF={pipe:"stock",muffler:"stock",cat:"none",cutout:"none",turbine:"fixed",als:"off",runLen:100,hdrLen:100};   // the exhaust system and the pipe lengths at their defaults are the engine every older hash was made from
function cfgHash(c){const dsl=isCI(c.fuel),rot=isRot(c),ts=isTs(c);return JSON.stringify(Object.keys(c).filter(k=>!HASH_SKIP[k]&&!(!rot&&ROT_KEYS[k])&&!(!ts&&TS_KEYS[k])&&!(HASH_DEF[k]&&(!c[k]||c[k]===HASH_DEF[k]))&&!(k==="map"&&!c[k])&&!((k==="launchCtl"||k==="transBrake")&&(!c[k]||c[k]==="none"))&&!(!dsl&&(k==="dInj"||k==="dNoz"))&&!(k==="ethanolPct"&&c.fuel!=="flex")&&!(k==="gasSys"&&!isGasF(c.fuel))).sort().map(k=>c[k]));}
// fuel families: compression-ignition fuels (diesel, B100) vs everything with a spark plug
function isCI(f){const o=OPT.fuel[f];return !!(o&&o.ci);}
/* displacement for display: cc below a litre ("125 cc"), litres from 1.0 up. sp: the gap before "L" */
function fmtDisp(L,sp){return L<1?Math.round(L*1000)+" cc":L.toFixed(1)+(sp==null?" ":sp)+"L";}
function cfgLbl(cfg){return SIM.cfgLabel(cfg).replace(/(\d+\.\d+) L\b/,(m,v)=>+v<1?fmtDisp(presetDisp({cfg})):m);}   // SIM.cfgLabel prints litres; small engines read in cc
function fuelShort(f){const o=OPT.fuel[f];return !o?String(f):o.ci?(f==="b100"?"B100":"Diesel"):o.short||o.name.split(" ")[0];}
function isGasF(f){const o=OPT.fuel[f];return !!(o&&o.gas);}
const INJ_SHORT={rotary_ve:"VE",inline_mech:"P-pump",heui:"HEUI",cr_gen1:"CR",cr_piezo:"CR",unit_dd:"unit inj"};
function fuelBill(){if(!career()||dev())return 0;const fu=SIM.fuelOf(S.cfg)||SIM.OPT.fuel.r91;const hp=quick&&isFinite(quick.peakHp)?quick.peakHp:300;
  // WOT burn: ~0.32 L/hp/h on gasoline, more on low-energy fuels (per-litre energy vs pump gas)
  const lph=hp*(fu.ci?0.23*(42.8e6/fu.lhv):0.32*(44e6/fu.lhv))*(fu.gas?0.745/fu.dens:1);const t=S.env.testType;   // gas: litres of liquid propane / kg of CNG   // diesel ~0.23 L/hp/h at full load
  // endurance is an accelerated cycle, not real hours: cell burn ≈ 0.6·√hours (50 h → 4 h, 1,000 h → 19 h)
  const hours=t==="endurance"?0.6*Math.sqrt(S.env.hours)*({highway:.2,mixed:.45,track:.9}[S.env.loadProfile]||.45):t==="drag"?0.012:t==="pull_sled"?0.01:t==="bog"?0.012:t==="boat"?0.008:t==="salt"?0.03:t==="road"?0.03:t==="hill"?0.04:t==="oval"?0.03:t==="race24"?0:t==="overrev"?0.008:0.02;   // the 24 Hours bills its fuel by the litre after the flag
  return Math.round(lph*hours*fu.costL);}
function testCost(){if(dev()||(PO&&S.env.testType==="pull_sled"))return 0;if(S.env.testType==="oval")return ovalCost();if(S.env.testType==="salt")return saltFee()+fuelBill();if(S.env.testType==="race24")return career()?E24_FEE:0;if(S.env.testType==="boat")return boatFee()+fuelBill();const tt=S.env.testType,cell=career()&&!(staffed("dynotech")&&(tt==="pull"||tt==="endurance"||tt==="overrev"))?({pull:75,endurance:450,overrev:150,drag:rnLive()?0:250,pull_sled:150,road:ROAD_FEE,bog:bogFee(S.env.bogCls),hill:hillFee(S.env.hillCls)}[S.env.testType]||75):0;return cell+fuelBill();}
/* act: {label, fn, sub} puts a button on the toast (Undo), with a quieter second line, and leaves it up longer */
function toast(msg,act){const t=$("toast"),ms=act?6000:2600;t.textContent=msg;t.classList.toggle("act",!!act);
  if(act){const w=document.createElement("span"),b=document.createElement("button");w.textContent=msg;if(act.sub){const s=document.createElement("small");s.textContent=act.sub;w.append(s);}
    b.type="button";b.textContent=act.label;b.addEventListener("click",()=>{t.classList.remove("on");toast.until=0;act.fn();});t.replaceChildren(w,b);}
  t.classList.add("on");toastPlace();clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),ms);toast.until=Date.now()+ms;}
/* the toast and the achievement banner share the foot of the screen. Phone: the toast sits just above whatever is docked there
   (the tab bar, or the results sheet, measured: it can be taller than its peek line) and the banner stacks above the toast.
   Desktop: the toast sits at the top of the view and the banner drops below it. Neither ever hides the other.
   A portrait phone (max-width 600px) puts the banner at the top of the 3D view instead (style.css), clear of the list being read. */
function toastPlace(){const t=$("toast"),a=$("achToast");if(!t||!a)return;
  if(!toastPlace.raf&&(t.classList.contains("on")||a.classList.contains("on")))toastPlace.raf=requestAnimationFrame(()=>{toastPlace.raf=0;toastPlace();});   // follow the dock while either is showing (the sheet can resize under them)
  if(document.documentElement.classList.contains("desk")){t.style.removeProperty("--tbot");a.style.removeProperty("--abot");
    const th=t.classList.contains("on")?Math.round(t.getBoundingClientRect().height):0;a.style.setProperty("--atop",Math.max(140,84+th+10)+"px");return;}
  const app=$("app"),tabs=$("tabs");if(!app||!tabs)return;const ab=app.getBoundingClientRect().bottom;
  let top=tabs.getBoundingClientRect().top;if(sideOn()){const r=$("rail");top=r&&r.offsetParent?r.getBoundingClientRect().top:ab;}if(typeof railTop==="function"){const r=railTop();if(r<top)top=r;}
  if(curTab==="events"){const d=$("runDock"),r=d&&d.offsetParent?d.getBoundingClientRect():null;if(r&&r.height&&r.top<top&&r.bottom>top-80)top=r.top;}   // and clear of the run button docked over it
  const tb=Math.max(0,Math.round(ab-top))+14,th=t.classList.contains("on")?Math.round(t.getBoundingClientRect().height):38;
  t.style.setProperty("--tbot",tb+"px");a.style.setProperty("--abot",(tb+th+8)+"px");a.style.removeProperty("--atop");}
window.addEventListener("resize",()=>{try{toastPlace();}catch(e){}});
/* a toast that waits for the one on screen to finish (the goal toast must not hide the sale toast) */
function toastAfter(msg){setTimeout(()=>toast(msg),Math.max(0,(toast.until||0)-Date.now())+250);}

/* ===================== live compute ===================== */
/* stress heat-map: zones on the 3D engine tinted by the worst utilisation of the tests that live there */
const ZONE_OF={rod_tension:1,rod_buckling:1,rod_bolts:1,crank_fatigue:1,bearing_load:1,oil_film:1,
  detonation:2,preignition_egt:2,piston_speed:2,crown_temp:2,crown_pressure:2,hot_clearance:2,slap_blowby:2,ring_gap:2,bore_distortion:2,wall_thickness:2,
  head_lift:3,gasket_shear:3,valve_float:3,valve_piston:3,cooling:3,valve_temp:4,turbine_temp:5,compressor_map:5,oil_starvation:6,torsional:7};
ZONE_OF.fuel_delivery=2;ZONE_OF.cold_start=2;ZONE_OF.vgt_vanes=5;ZONE_OF.als_heat=5;
Object.assign(ZONE_OF,{apex_seal:2,housing_chatter:2,carbon_seals:2,coolant_seal:3,eshaft:1,oil_metering:6,seal_wear:2});   // rotary tests
Object.assign(ZONE_OF,{ts_seize:2,port_wear:2,crank_seals:1,pipe_crack:4,plug_foul:3,scav_air:5});   // two-stroke tests
const ZONE_NAME_TS={2:"Barrels, pistons & ports",3:"Heads & spark plugs",4:"Expansion chambers",5:"Scavenge air: blower & turbo",6:"Premix & oil pump"};
const ZONE_NAME_ROT={1:"Eccentric shaft & rotor bearings",2:"Rotors, apex seals & housings",3:"Hot lobe, plugs & coolant seals",7:"Front cover, OMP & pulley"};
const ZONE_NAME={1:"Crankcase & rotating assembly",2:"Cylinders & pistons",3:"Head, gasket & valvetrain",4:"Exhaust",5:"Turbocharger",6:"Sump & oiling",7:"Front drive & damper"};
function heatZones(){if(!quick)return null;const worst={};for(const t of quick.tests){const z=ZONE_OF[t.id];if(!z)continue;if(t.id==="turbine_temp"||t.id==="compressor_map"){if(S.cfg.asp==="na")continue;}
    if(!worst[z]||t.util>worst[z])worst[z]=t.util;}
  return Object.keys(worst).map(z=>{const u=worst[z];let c,a,pulse=false;if(u>1){c=[0.95,0.18,0.12];a=0.62;pulse=true;}else if(u>0.8){c=[1,0.66,0.15];a=0.28+0.3*(u-0.8)/0.2;}else{c=[0.25,0.85,0.5];a=0.10+0.18*Math.max(0,(u-0.4)/0.4);}
    return{zone:+z,r:c[0],g:c[1],b:c[2],amount:a,pulse};});}
function applyGfx(){const q=S.gfx||deskGfx()||(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?"lite":"full");ENGINE_VIS.setQuality(q);document.documentElement.dataset.gfx=q;document.querySelectorAll("#gfxSeg button").forEach(b=>b.classList.toggle("on",b.dataset.gfx===q));applyGlass();if(typeof monIdle==="function")monIdle();}
/* Shop Glass (css/ui-glass.css): S.glass false, or perf.js giving it up on a phone that still stutters at Lite, puts html.noglass (solid panels, no blur) */
function applyGlass(){const off=S.glass===false||!!(typeof PERF!=="undefined"&&PERF.noglass&&S.glass!==true);document.documentElement.classList.toggle("noglass",off);document.querySelectorAll("#glassSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.glass==="1")===!off));}
/* Shop Glass PR 3: the glass takes on the light of the scene that's up (the garage when no event scene is showing). --glass-tint
   tints the panel glows, rims, bead and picks; it eases from one venue's light to the next over VENUE_TINT_MS.
   Called from rvSync (runview.js), which already watches the scene come and go. */
const VENUE_TINT={garage:[242,106,27],drag:[232,168,104],dragNight:[132,160,240],pull_sled:[214,150,82],bog:[156,124,80],salt:[196,212,232],
  road:[118,186,136],hill:[146,178,222],oval:[232,120,72],boat:[78,168,212],race24:[196,112,156]};
function glassVenue(){if(!S)return;const de=document.documentElement,tt=S.env&&S.env.testType;let k=de.classList.contains("onevent")?tt:"garage";
  if(k==="drag"&&S.night)k="dragNight";const to=VENUE_TINT[k]||VENUE_TINT.garage;if(glassVenue.to===to)return;glassVenue.to=to;
  const from=(glassVenue.cur||VENUE_TINT.garage).slice(),t0=performance.now(),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;cancelAnimationFrame(glassVenue.raf);
  const step=now=>{const k=calm?1:Math.min(1,(now-t0)/VENUE_TINT_MS),e=k*k*(3-2*k);glassVenue.cur=from.map((f,i)=>Math.round(f+(to[i]-f)*e));
    de.style.setProperty("--glass-tint",glassVenue.cur.join(","));if(k<1)glassVenue.raf=requestAnimationFrame(step);};
  step(t0);}
const VENUE_TINT_MS=800;   // how long the glass takes to change light
/* Shop Glass PR 3: the glass warms with the revs. tick() hands in the shown rpm; ~15 times a second it eases --glass-heat (0 at
   idle, 1 at redline) and writes it only when it moves by more than 0.02, so a steady idle or a stopped engine costs nothing.
   html.redheat over 0.9 swaps the glow to the warning red with a pulse. */
const HEAT={HZ:15,EASE:.45,STEP:.02,RED:.9,IDLE:900,t:0,v:0,w:-1};
function glassHeat(now,rpm,red){if(!S||now-HEAT.t<1000/HEAT.HZ)return;HEAT.t=now;
  const tgt=rpm>0&&red>HEAT.IDLE?Math.max(0,Math.min(1,(rpm-HEAT.IDLE)/(red-HEAT.IDLE))):0;HEAT.v+=(tgt-HEAT.v)*HEAT.EASE;if(tgt===0&&HEAT.v<.01)HEAT.v=0;
  if(Math.abs(HEAT.v-HEAT.w)<=HEAT.STEP&&!(HEAT.v===0&&HEAT.w!==0))return;HEAT.w=HEAT.v;const de=document.documentElement;
  de.style.setProperty("--glass-heat",HEAT.v.toFixed(2));de.classList.toggle("redheat",HEAT.v>HEAT.RED);}
$("glassSeg").addEventListener("click",e=>{const b=e.target.closest("[data-glass]");if(!b)return;S.glass=b.dataset.glass==="1";applyGlass();save();toast(S.glass?"GLASS ON · frosted panels":"GLASS OFF · solid panels");});
(()=>{const cs=$("rcSeg");if(cs&&!$("nightSeg"))cs.insertAdjacentHTML("afterend",`<div class="lbl"><span>Night racing</span></div><div class="seg n2" id="nightSeg"><button data-night="0">Day<small>afternoon at the strip</small></button><button data-night="1">Night<small>under the lights</small></button></div>`);})();
function applyNight(){document.querySelectorAll("#nightSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.night==="1")===!!S.night));}
$("nightSeg").addEventListener("click",e=>{const b=e.target.closest("[data-night]");if(!b)return;S.night=b.dataset.night==="1";applyNight();save();toast(S.night?"NIGHT RACING · strip lights on":"DAY RACING");});
function applyCam(){document.querySelectorAll("#camSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.cam==="1")===(S.followCam!==false)));}
$("camSeg").addEventListener("click",e=>{const b=e.target.closest("[data-cam]");if(!b)return;S.followCam=b.dataset.cam==="1";applyCam();save();});
function applyXray(){$("xrayBtn").classList.toggle("on",!!S.xray);ENGINE_VIS.setXray(!!S.xray);}
$("gfxSeg").addEventListener("click",e=>{const b=e.target.closest("[data-gfx]");if(!b)return;S.gfx=b.dataset.gfx;applyGfx();save();toast(S.gfx==="ultra"?"ULTRA · bloom + ambient occlusion":S.gfx==="full"?"FULL GRAPHICS · bloom on":"LITE GRAPHICS");});
$("xrayBtn").addEventListener("click",()=>{S.xray=!S.xray;applyXray();save();toast(S.xray?(isRot(S.cfg)?"X-RAY · rotors and eccentric shaft live":isTs(S.cfg)?"X-RAY · pistons opening the ports live":"X-RAY · crank, rods and pistons live"):"X-RAY OFF");});
function applyHeat(){$("heatBtn").classList.toggle("on",!!S.heat);ENGINE_VIS.setHeat(S.heat?heatZones():null);}
function zoneSheet(z){if(!quick||!ZONE_NAME[z])return;const rows=quick.tests.filter(t=>ZONE_OF[t.id]===z&&!((t.id==="turbine_temp"||t.id==="compressor_map")&&S.cfg.asp==="na")).sort((a,b)=>b.util-a.util);
  $("sheetTitle").textContent=(isRot(S.cfg)&&ZONE_NAME_ROT[z])||(isTs(S.cfg)&&ZONE_NAME_TS[z])||ZONE_NAME[z];
  $("sheetBody").innerHTML=rows.map(t=>`<div class="opt"><b>${t.name}</b><small class="${t.util>1?"critc":t.util>0.8?"warnc":""}">${Math.round(t.util*100)}% of limit</small><div class="bar" style="margin:6px 0"><i style="width:${Math.min(100,t.util*80)}%;background:${t.util>1?"var(--crit)":t.util>0.8?"var(--warn)":"var(--good)"}"></i></div><p>${t.physics||""}</p>${t.fix?`<p style="color:var(--muted)">${t.fix}</p>`:""}</div>`).join("")||"<p class='hint'>Nothing measured here.</p>";
  $("sheet").classList.add("on");$("scrim").classList.add("on");}
$("tag").addEventListener("change",e=>{if(e.target.id==="nameIn"){S.name=e.target.value.trim()||null;save();}});
$("tag").addEventListener("keydown",e=>{if(e.target.id==="nameIn"&&e.key==="Enter")e.target.blur();});
$("soloSeg").addEventListener("click",e=>{const b=e.target.closest("[data-solo]");if(!b)return;if(b.dataset.solo==="rebuild"){ENGINE_SOUND.rebuild();toast("SOUND GRAPH REBUILT");return;}
  ENGINE_SOUND.solo(b.dataset.solo);document.querySelectorAll("#soloSeg button").forEach(x=>x.classList.toggle("on",x.dataset.solo===b.dataset.solo));toast(`SOLO · ${b.textContent.toUpperCase()}`);});
setInterval(()=>{const el=$("sdPeak");if(!el||!setOn())return;const pk=ENGINE_SOUND.peak();el.textContent=pk?`${pk.hz} Hz @ ${pk.db} dB · low ${pk.lo} dB · ${pk.state} ${pk.sr/1000}k`:"—";},400);
/* frame rate: S.showFps puts a readout in the view; S.fpsCap 60 has ENGINE_VIS (and tick) skip the extra vsyncs of a 90/120 Hz screen */
function applyFps(){const cap=S.fpsCap==null?(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?60:0):(S.fpsCap===60?60:0);   /* phones default to the 60 cap (a 120 Hz screen otherwise spends its battery on the garage); the toggle stores 0 or 60 and wins once touched */ENGINE_VIS.setFpsCap(cap);ENGINE_VIS.setSaver(S.fpsSaver!==0);document.querySelectorAll("#savSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.sav==="1")===(S.fpsSaver!==0)));$("fpsHud").classList.toggle("on",!!S.showFps);document.querySelectorAll("#fpsSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.fps==="1")===!!S.showFps));document.querySelectorAll("#capSeg button").forEach(b=>b.classList.toggle("on",+b.dataset.cap===cap));fpsShow();}
function fpsShow(){const f=ENGINE_VIS.fps(),r=Math.round(f.fps);if(S.showFps)$("fpsHud").innerHTML=r?`<b class="${r<30?"crit":r<50?"warn":""}">${r}</b> fps <i>· ${f.ms.toFixed(1)} ms</i>`:"— fps";if(setOn()){$("fpsLbl").textContent=r?`${r} fps · ${f.ms.toFixed(1)} ms`:"—";const v=ENGINE_VIS.saver();$("savLbl").textContent=v.lite?"Full and Ultra":!v.on?"off":v.half||v.strip>0?"holding the frame rate":"full effects";}}   /* the saver's line: whether a governor is easing off right now (Ultra garage: floor reflection and contact shading; Full / Ultra drag strip: contact shading and resolution) */
setInterval(fpsShow,500);
$("fpsSeg").addEventListener("click",e=>{const b=e.target.closest("[data-fps]");if(!b)return;S.showFps=b.dataset.fps==="1";applyFps();save();});
$("savSeg").addEventListener("click",e=>{const b=e.target.closest("[data-sav]");if(!b)return;S.fpsSaver=b.dataset.sav==="1"?1:0;applyFps();save();toast(S.fpsSaver?"FRAME SAVER · AUTO":"FRAME SAVER · OFF");});
$("capSeg").addEventListener("click",e=>{const b=e.target.closest("[data-cap]");if(!b)return;S.fpsCap=+b.dataset.cap===60?60:0;applyFps();save();toast(S.fpsCap?"CAPPED AT 60 FPS":"FRAME RATE · DISPLAY MAX");});
function renderDev(){$("devBox").style.display=career()?"":"none";if(!career())return;document.querySelectorAll("#devSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.dev==="1")===dev()));$("devRow").style.display=dev()?"":"none";}
$("devSeg").addEventListener("click",e=>{const b=e.target.closest("[data-dev]");if(!b||!career())return;C().dev=b.dataset.dev==="1";toast(C().dev?"DEV MODE ON: everything unlocked, tests free":"Dev mode off");renderDev();hud();recompute();save();renderBuild();renderPresets();renderShop();renderTest();});
$("devCash").addEventListener("click",()=>{if(!career())return;C().cash+=1e5;hud();save();toast("+$100,000");});
$("devRep").addEventListener("click",()=>{if(!career())return;C().rep+=100;hud();save();toast("+100 rep");});
$("devWeek").addEventListener("click",()=>{if(!career()||typeof advanceWeek!=="function")return;if(simTeamNeeds()&&simWait(()=>$("devWeek").click(),"Loading the race…"))return;advanceWeek();save();hud();renderShop();recompute();});
$("sqSeg").addEventListener("click",e=>{const b=e.target.closest("[data-sq]");if(!b)return;S.soundQ=b.dataset.sq;applySoundQuality();save();});
/* recorded engine layer: Synth / Real recordings / Blend (default Real) + the credits sheet */
function applySoundSrc(){const m=S.soundSrc||"real";if(typeof ENGINE_SAMPLES!=="undefined")ENGINE_SAMPLES.setMode(m);document.querySelectorAll("#srcSeg button").forEach(b=>b.classList.toggle("on",b.dataset.src===m));}
$("srcSeg").addEventListener("click",e=>{const b=e.target.closest("[data-src]");if(!b)return;S.soundSrc=b.dataset.src;applySoundSrc();save();toast(`ENGINE VOICE · ${b.firstChild.textContent.toUpperCase()}`);});
setInterval(()=>{const el=$("srcLbl");if(!el||!setOn()||typeof ENGINE_SAMPLES==="undefined")return;const t=ENGINE_SAMPLES.stats();
  el.textContent=t.mode==="synth"?"synth only":t.set?`${t.setName}${t.set2?" + "+t.set2Name:""} · ${Math.round(t.cover*100)}% recorded`:t.errors&&!t.decoded?"recordings unavailable · synth":t.slow&&t.mode!=="real"?"slow connection · synth":"loads when sound starts";},500);
function sndCredits(){
  const L=(typeof ENGINE_SAMPLES!=="undefined"&&ENGINE_SAMPLES.credits)||[];$("sheetTitle").textContent="Sound credits";
  $("sheetBody").innerHTML=`<p class="hint">Real recordings used by the Real and Blend sound modes: engine loops, plus blow-off, backfire and anti-lag bangs and the nitrous hiss. All are openly licensed. Engine clips were trimmed, looped, level-matched, converted to mono MP3 and are pitch-shifted live; the bangs were cut, faded and level-matched. Full list: <a href="sounds/CREDITS.md" target="_blank" rel="noopener" style="color:var(--orange)">sounds/CREDITS.md</a>.</p><p class="hint">Drag announcer: the voice of Ed, the Late Night Announcer, generated with ElevenLabs text to speech for Longlight Interactive; lines written for the game.</p><p class="hint">Ambience and crowd: venue beds and crowd reactions generated with ElevenLabs sound effects for Longlight Interactive.</p><p class="hint">Foley: the workshop tools, dyno rollers, parachute, gravel, rooster tail and mud, generated with ElevenLabs sound effects for Longlight Interactive.</p>`
    +L.map(c=>`<div class="opt"><div class="oh"><b>${esc(c.title)}</b><span class="tag">${esc(c.license)}</span></div><p>${esc(c.use)} · by ${esc(c.author)} · <a href="${esc(c.src)}" target="_blank" rel="noopener" style="color:var(--orange)">source</a>${c.licUrl?` · <a href="${esc(c.licUrl)}" target="_blank" rel="noopener" style="color:var(--orange)">license</a>`:""}${c.mods?`<br><small>${esc(c.mods)}</small>`:""}</p></div>`).join("");
  $("sheet").classList.add("on");$("scrim").classList.add("on");}
$("sndCredBtn").addEventListener("click",sndCredits);
$("themeSeg").addEventListener("click",e=>{const b=e.target.closest("[data-theme]");if(!b)return;S.theme=b.dataset.theme;applyTheme();save();});
$("puSeg").addEventListener("click",e=>{const b=e.target.closest("[data-pu]");if(!b)return;S.psi=b.dataset.pu==="psi";applyPU();save();});
$("hapSeg").addEventListener("click",e=>{const b=e.target.closest("[data-hap]");if(!b)return;S.haptics=b.dataset.hap==="1";applyTheme();save();if(S.haptics)buzz(12);});
if(window.matchMedia)window.matchMedia("(prefers-color-scheme: light)").addEventListener?.("change",()=>{if(S.theme==="auto")applyTheme();});
$("heatBtn").addEventListener("click",()=>{S.heat=!S.heat;applyHeat();pinsSync();save();toast(S.heat?"HEAT-MAP ON · TAP A ZONE":"HEAT-MAP OFF");});
(()=>{let d=null;const gl=$("gl");gl.addEventListener("pointerdown",e=>{d={x:e.clientX,y:e.clientY,t:performance.now()};},{passive:true});
  gl.addEventListener("pointerup",e=>{if(!d||!S.heat||e.button)return;const mv=Math.hypot(e.clientX-d.x,e.clientY-d.y),dt=performance.now()-d.t;d=null;if(mv>9||dt>400)return;const z=ENGINE_VIS.zoneAt(e.clientX,e.clientY);if(z)zoneSheet(z);},{passive:true});})();
/* ---- engine card: name + headline numbers + status, reused everywhere an engine is shown. The card over the 3D view (editable)
   leaves the headline numbers out: the results bar under it has them (app/rail.js, 1.76.219.0) ---- */
const ASP_SYM={na:"NA",turbo:"T",twin_turbo:"TT",roots:"SC",centrifugal:"SC",screw:"SCREW",compound:"CT"};
function engineName(){return S.name||autoName();}
function autoName(){const p=PRESETS.find(x=>x.soundProfile&&x.soundProfile===S.profileId)||null;return p?p.name:`Custom ${isRot(S.cfg)?LAYOUTS[S.cfg.layout].n+"-rotor":isTs(S.cfg)?"two-stroke "+S.cfg.layout:S.cfg.layout} ${quick?fmtDisp(quick.Vd/1000,""):""}`;}
const ROT_PORT_SHORT={side:"side port",sidex:"side exhaust",street:"street port",bridge:"bridge port",peri:"peri port"};
function engineSpecLine(cfg,res){const L=LAYOUTS[cfg.layout];const asp=cfg.asp==="na"?"NA":(ASP_SYM[cfg.asp]||cfg.asp.toUpperCase())+(cfg.asp!=="na"?" "+cfg.boost.toFixed(1)+"bar":"");
  if(isTs(cfg))return `<b>2T ${cfg.layout==="D18"?"Deltic":cfg.layout}</b><i>·</i>${fmtDisp(res.Vd/1000,"")}<i>·</i>${cfg.bore.toFixed(0)}×${cfg.stroke.toFixed(0)}<i>·</i>${{loop:"loop",cross:"cross",uniflow:"uniflow"}[cfg.scav]||"loop"}<i>·</i>${cfg.xpipe==="chamber"&&!isCI(cfg.fuel)?"pipe "+(cfg.pipeRpm/1000).toFixed(1)+"k":cfg.induct==="blower"?"blown":cfg.induct}<i>·</i>${asp}<i>·</i>${fuelShort(cfg.fuel)}${isCI(cfg.fuel)?" "+(INJ_SHORT[cfg.dInj]||"VE"):""}`;
  if(isRot(cfg))return `<b>${L.n}-rotor</b><i>·</i>${fmtDisp(res.Vd/1000,"")}<i>·</i>${ROT_PORT_SHORT[cfg.rotPort]||"side port"}<i>·</i>${cfg.cr.toFixed(1)}:1<i>·</i>${asp}<i>·</i>${fuelShort(cfg.fuel)}`;
  return `<b>${cfg.layout}</b><i>·</i>${fmtDisp(res.Vd/1000,"")}<i>·</i>${cfg.bore.toFixed(0)}×${cfg.stroke.toFixed(0)}<i>·</i>${cfg.cr.toFixed(1)}:1<i>·</i>${asp}<i>·</i>${fuelShort(cfg.fuel)}${isCI(cfg.fuel)?" "+(INJ_SHORT[cfg.dInj]||"VE"):""}`;}
function engineStatus(cfg,res){const h=cfgHash(cfg);
  if(res.fails&&res.fails.length)return (S.ranH||[]).includes(h)?{cls:"bad",txt:"Breaks"}:{cls:"",txt:"Not run yet",nr:true};
  if(career()){const T=pcBenchTeam();if(T&&h===cfgHash(S.cfg)){const k=pcChecks(T),hard=pcHard(T,res);if(hard.length)return{cls:"bad",txt:pcHardWord(hard)};if(k.need>pcLeft(T))return{cls:"bad",txt:"Over budget"};if(k.ok)return{cls:"ok",txt:`Ready for round ${T.round+1}`};}
    const c=C().cert;if(c&&c.hash===h&&c.ok)return{cls:"ok",txt:"Certified"};return{cls:"",txt:"Not certified"};}
  return{cls:"ok",txt:""};}   // the test cell has nothing to certify, so a sound engine wears no status
function engineCard(cfg,res,o){o=o||{};const st=engineStatus(cfg,res);const name=o.name||engineName();
  const nums=`<b>${Math.round(res.peakHp)}</b>hp<i>·</i><b>${Math.round(res.peakTq)}</b>Nm<i>·</i>rel <b>${st.nr?"—":Math.round(res.rel)}</b><i>·</i><b>${fmt$(res.cost)}</b>`;
  return `<div class="ecard ${o.cls||""}"><div class="nm">${o.editable?`<input id="nameIn" value="${name.replace(/"/g,"&quot;")}" maxlength="24" aria-label="Engine name">`:name}</div>${st.txt?`<span class="badge ${st.cls}">${st.txt}</span>`:""}${o.editable?"":`<div class="spec">${nums}</div>`}<div class="spec">${engineSpecLine(cfg,res)}</div>${launchLine(cfg)?`<div class="spec"><b>Launch</b><i>·</i>${launchLine(cfg,true)}</div>`:""}</div>`;}
/* phones: slider and env input events ask for one recompute per animation frame (recomputeSoon); the label writes stay synchronous, the
   after-work (delta chips, power window) runs once the sim has caught up, and a commit (change / pointerup / Enter) flushes at once */
let rcRaf=0,rcAfter=new Map();
function recomputeSoon(key,fn){if(fn)rcAfter.set(key,fn);if(!rcRaf)rcRaf=requestAnimationFrame(()=>{rcRaf=0;recompute();});}
function recomputeFlush(){if(rcRaf){cancelAnimationFrame(rcRaf);rcRaf=0;recompute();}}
let prevQuick=null;
function recompute(){
  if(rcRaf){cancelAnimationFrame(rcRaf);rcRaf=0;}   // a direct call covers the pending frame
  altFuelFill(S.cfg);   // flex needs a blend and a gas fuel a gas system before the engine is run
  prevQuick=quick;
  quick=SIM.simulate(S.cfg,simEnv({testType:"pull"}));
  if(prevQuick&&prevQuick!==quick&&typeof railFlash==="function")railFlash(prevQuick,quick);   // what the change did, beside each number (app/rail.js)
  combosNow=SIM.combos(S.cfg,simEnv({testType:"pull"}),quick);
  if(S.heat)applyHeat();
  if(document.activeElement&&document.activeElement.id==="nameIn"){/* don't clobber while typing */}else $("tag").innerHTML=engineCard(S.cfg,quick,{editable:true});
  if(career())pcHud();
  if(typeof tabBadges==="function")tabBadges();
  fuelHdr();
  if(typeof swapRender==="function"&&$("swapAcc"))swapRender();   // the swap fit follows the engine
  if(typeof rnBuildWarn==="function")rnBuildWarn();   // the race-night warning on Build follows it (app/drag.js)
  if(typeof dyCls==="function")dyCls();   // so does the daily brief's rule line (app/daily.js)
  if(typeof railSched==="function")railSched();   // the results rail follows it too (app/rail.js)
  if(typeof monIdle==="function")monIdle();   // so does the garage monitor (app/test.js), only when its picture changed
  if(rcAfter.size){const a=[...rcAfter.values()];rcAfter.clear();a.forEach(f=>f());}   // what recomputeSoon callers queued
}
function hud(){
  if(typeof tabBadges==="function")tabBadges();
  if(career()){const hk=$("evHubKick");if(hk)hk.textContent=`Week ${C().week} · ${fmt$(C().cash)} · Rep ${C().rep}`;   /* the race board's top line (app/evhub.js): the header with the cash is under it */
    $("cashLbl").textContent=fmt$(C().cash);$("cashLbl").style.color=C().cash<0?"var(--crit)":"";$("repLbl").textContent=`Rep ${C().rep} · ${repTier()[1]}`;pcHud();}
  // the first-fire lesson borrows the test cell: say so, or a player who picked Career thinks the tap did not take
  else{const lesson=typeof ff!=="undefined"&&ff,day=!lesson&&typeof dy!=="undefined"&&dy;$("cashLbl").textContent=lesson?"First fire":day?"Daily brief":"Test cell";$("cashLbl").style.color="var(--chalk)";$("repLbl").textContent=lesson?(lesson.to==="career"?"practice engine, then your career":"practice engine"):day?dyHud():"physics bench";$("weekLbl").textContent=lesson?"Lesson":day?"Daily #"+day.B.n:"";
    if(day)dyCls();else for(const id of ["clsBuild","clsTest"])if($(id))$(id).hidden=true;}   // the daily brief (app/daily.js) puts its rule line where a career's class limit goes
  if(typeof lgHud==="function")lgHud();
}

