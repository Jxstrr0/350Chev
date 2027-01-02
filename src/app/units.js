/* ===================== UNITS (1.76.231.0) =====================
   Everything is stored and simulated one way (bar, kg, Nm, metres, °C, and mph or km/h as each event was written). What a player reads is
   a display layer over that: text on the page that reads "120 kg" or "85 °C" is rewritten in place as it lands, and remembered, so
   switching back restores it. Nothing here reaches a save, a code, the physics or a stored number.
   Settings, Game has two switches:
   - Units (S.units): "" is Mixed, the game as written (kg and Nm with mph and feet at the strip); "us" and "metric" put it all one way.
   - Pressure (S.psi): bar or PSI. Picking US or Metric sets this too, and it can still be changed after.
   Left alone on purpose: horsepower, displacement, bore, stroke and other part sizes, compressor flow, hp a tonne, names of distances and tests (60 ft,
   1/4 mile, 0–60 mph, 0–100 km/h) and the signs painted in the 3D scenes.
   When writing code: a number with its unit after it, in one piece of text or as <b>120</b><i>kg</i>, needs nothing. A number whose
   unit is somewhere else (a label before it, a chart axis, a change like "+12") goes through uV, and its label through uL. A canvas asks
   uCtx for its context. A change in temperature is not a temperature: write "+12 °C", or uMinus before the number for a drop. */
const BAR_PSI=14.5038;
const pU=()=>S&&S.psi?"psi":"bar";
const bv=b=>{if(!(S&&S.psi))return b.toFixed(1);const v=b*BAR_PSI;return v.toFixed(v<100?1:0);};
/* at most ten numbers before a unit: with no limit, a very long name out of a save took minutes to read through (1.76.233.1) */
const P_NUM="\\d{1,3}(?:,\\d{3})+(?!\\d)(?:\\.\\d+)?|\\d+(?:\\.\\d+)?";   // "2,000" or "1,513.4" (thousands separator) or 1.5
const P_RE=new RegExp("((?:(?:"+P_NUM+")\\s?(?:–|-|\\/|of|to)\\s?){0,9})("+P_NUM+")(?:\\s?|-)bar\\b(?!s)","g");
const toPsiTxt=t=>t.replace(P_RE,m=>{const h=/-bar$/.test(m);return m.replace(/\s?-?bar$/,"").replace(new RegExp(P_NUM,"g"),n=>{const c=n.includes(","),v=+n.replace(/,/g,"")*BAR_PSI;return v<100?v.toFixed(1):c?Math.round(v).toLocaleString("en-CA"):v.toFixed(0);})+(h?"-psi":" psi");});

/* what each unit turns into: [new unit, times]. °C and L/100 km are not a plain multiple (uNum) */
const UNITS={
  us:{"kg":["lb",2.204623],"Nm":["lb-ft",.737562],"N·m":["lb-ft",.737562],"km/h":["mph",.621371],"km":["mi",.621371],"m":["ft",3.28084],"metres":["feet",3.28084],"°C":["°F",1.8],"L/100 km":["mpg",0],"kg/hp":["lb/hp",2.204623],"m/s":["ft/s",3.28084]},
  metric:{"mph":["km/h",1.609344],"mi":["km",1.609344],"ft":["m",.3048],"feet":["metres",.3048],"lb":["kg",.453592],"psi":["bar",1/BAR_PSI]}};
const uMinus="−\u2060";   // a minus sign and an invisible mark: the number after it is a drop, not a temperature below zero
const uTab=()=>S&&S.units&&Object.prototype.hasOwnProperty.call(UNITS,S.units)?UNITS[S.units]:null;
const uTo=u=>{const T=uTab(),r=T&&Object.prototype.hasOwnProperty.call(T,u)?T[u]:null;return r&&!(u==="psi"&&S.psi)?r:null;};   // PSI picked beside Metric: it stays
/* v in the player's unit, and that unit's name: for the places the text below can't work out */
function uV(v,u,change){const r=uTo(u);return !r||v==null?v:u==="°C"?v*1.8+(change?0:32):u==="L/100 km"?(v>0?235.215/v:0):v*r[1];}
const uL=u=>{const r=uTo(u);return r?r[0]:u;};
/* back again: what was typed in the player's unit, as the game keeps it */
function uBack(v,u){const r=uTo(u);return !r?v:u==="°C"?(v-32)/1.8:v/r[1];}
/* a wind, kept in m/s: mph in US units (the ft/s an engine's own speeds turn into says little about wind) */
function uWind(v){return uTo("m/s")?(v*2.23694).toFixed(1)+" mph":v+" m/s";}
/* one number as text. It keeps its decimals and gets a comma past 999; a short length or weight gains a decimal so it still says something */
function uNum(n,u,change){const c=n.includes(","),d=(n.split(".")[1]||"").length,was=+n.replace(/,/g,""),v=uV(was,u,change);
  const k=u==="psi"?(v<10?2:1):u==="L/100 km"?Math.min(d,1):!d&&v<10&&was&&/^(kg|m|ft|lb)$/.test(u)?1:d;
  return c||(was<1000&&v>=1000)?v.toLocaleString("en-CA",{minimumFractionDigits:k,maximumFractionDigits:k}):v.toFixed(k);}
const U_NAME="L ?\\/ ?1,?000 km|\\b0[–-]\\d+ (?:km\\/h|mph)|\\b(?:60|330|660|1,?000|1,320)[ -]ft\\b(?!-)";   // names, not measurements (so is the salt's "timed km" in U_LAB)
const U_CHG=/^ ?(?:a degree|hotter|cooler|off\b|out of|of crown|to exhaust|over the usual|spikes|under boost)/,U_ADD=/(?:adds|another) (?:about |roughly )?$/;
const U_RE={},U_LAB={};
for(const s in UNITS){const us=Object.keys(UNITS[s]).sort((a,b)=>b.length-a.length).map(u=>u.replace("/","\\/")).join("|");
  U_RE[s]=new RegExp("("+U_NAME+")|((?:^|[\\s(·,:])[+−-]\\u2060?)?((?<![\\d/.,])(?:(?:"+P_NUM+")(?:\\s?[–→-]\\s?|\\s?\\/\\s?|\\s(?:of|to|or)\\s)){0,9}(?:"+P_NUM+"))(\\s?|-)("+us+")(?![\\w/²³]|-(?:ft|lb))","g");
  U_LAB[s]=new RegExp("^([^\\d]{0,16}?)(?<![\\w/]|timed )("+us+")(?![\\w/²³-])");}
const U_ONE=new RegExp(P_NUM,"g"),U_ISNUM=new RegExp("^\\s*[+−-]?(?:"+P_NUM+")\\s*$");
/* a whole piece of text in the player's units */
function uText(t){t=String(t);if(S&&S.psi&&t.includes("bar"))t=toPsiTxt(t);
  if(!uTab()||!/\d/.test(t))return t;
  return t.replace(U_RE[S.units],(m,name,sign,nums,gap,u,at,all)=>{if(name||!uTo(u))return m;
    if(u==="mi"&&nums.includes("/"))return m;   // 1/8 mi, 1/4 mi
    sign=sign||"";let change=false,neg=false;
    if(u==="°C"){change=/[+\u2060]/.test(sign)||U_CHG.test(all.slice(at+m.length))||U_ADD.test(all.slice(0,at));neg=!change&&/[−-]$/.test(sign);}
    if(neg){const v=uNum("-"+nums.split(/[^\d.,]/)[0],u);return sign.slice(0,-1)+v.replace("-",sign.slice(-1))+gap+uTo(u)[0];}   // below zero can come out above it
    return sign+nums.replace(U_ONE,n=>uNum(n,u,change))+gap+uTo(u)[0];});}
/* a canvas: its words come out in the player's units, and a unit on its own (an axis) is renamed */
function uCtx(x){if(x.uOn)return x;x.uOn=true;for(const k of ["fillText","strokeText","measureText"]){const f=x[k];x[k]=function(t,...a){return f.call(this,uTo(t)?uL(t):uText(t),...a);};}return x;}

/* the page. __u0 is a text node as the game wrote it, __u1 as it reads now; __u on an element is the unit of the number in it, for one
   that is written again and again beside a unit that isn't (a speedo) */
function uSet(n,t){const was=n.nodeValue;if(t===was)return;n.__u0=was;n.nodeValue=n.__u1=t;}
/* the number a unit on its own belongs to: just before it, or just before the element it is in */
function uNumOf(n){let p=n.previousSibling||(n.parentNode&&n.parentNode.previousSibling);while(p&&p.nodeType===3&&!p.nodeValue.trim())p=p.previousSibling;
  if(p&&p.nodeType===1)p=p.firstChild;return p&&p.nodeType===3&&(U_ISNUM.test(p.nodeValue)||/^\s*[–—-]\s*$/.test(p.nodeValue))?p:null;}
function uOne(p,u){if(p.nodeValue!==p.__u1&&U_ISNUM.test(p.nodeValue))uSet(p,p.nodeValue.replace(U_ONE,n=>uNum(n,u)));}
function uNode(n){const t=n.nodeValue;if(!t||t===n.__u1)return;
  if(uTab()){const box=n.parentNode;if(box&&box.__u&&U_ISNUM.test(t)){uOne(n,box.__u);return;}
    const m=U_LAB[S.units].exec(t),p=m&&uTo(m[2])&&uNumOf(n);
    if(p){p.parentNode.__u=m[2];uOne(p,m[2]);uSet(n,m[1]+uL(m[2])+uText(t.slice(m[0].length)));return;}}
  uSet(n,uText(t));}
function uWalk(root,on){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return p&&(p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||p.nodeName==="TEXTAREA")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});const ns=[];let n;while((n=w.nextNode()))ns.push(n);
  for(const x of ns){if(on){uNode(x);continue;}delete x.parentNode.__u;if(x.__u0!==undefined){if(x.nodeValue===x.__u1)x.nodeValue=x.__u0;delete x.__u0;delete x.__u1;}}}
let uBusy=false;
const U_MO=new MutationObserver(ms=>{if(!S||!(S.psi||uTab())||uBusy)return;uBusy=true;
  try{for(const m of ms){if(m.type==="characterData")uNode(m.target);else for(const a of m.addedNodes){if(!a.isConnected)continue;if(a.nodeType===3)uNode(a);else if(a.nodeType===1)uWalk(a,true);}}}finally{uBusy=false;}});
U_MO.observe(document.documentElement,{childList:true,subtree:true,characterData:true});
/* put the page in the units now picked: back to what the game wrote, then forward again */
function applyUnits(){uWalk(document.body,false);if(S.psi||uTab())uWalk(document.body,true);U_MO.takeRecords();
  document.querySelectorAll("#unSeg button").forEach(b=>b.classList.toggle("on",b.dataset.un===(uTab()?S.units:"")));applyTheme();}
/* after a switch: draw again what puts its own numbers in (uV), then the rest */
function unitsPicked(){if(!testing){renderEnv();if(S.last)renderTest();}renderBuild();railSched();applyUnits();save();}
$("puSeg").addEventListener("click",e=>{const b=e.target.closest("[data-pu]");if(!b)return;S.psi=b.dataset.pu==="psi";unitsPicked();});
$("unSeg").addEventListener("click",e=>{const b=e.target.closest("[data-un]");if(!b)return;const u=b.dataset.un;if(u===(S.units||""))return;
  S.units=u;if(u)S.psi=u==="us";unitsPicked();});
