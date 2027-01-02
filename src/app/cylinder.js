/* ===== INSIDE THE CYLINDER (since 1.76.202.0) =====
   The pressure graph: one cylinder through its compression, burn and expansion, drawn from SIM.cycleTrace (sim/cycle.js) at one rpm of a
   dyno result. Two places: a strip under the dyno curve (the Cylinder chip), which runs with the revs during a pull and follows the
   finger when the curve is read by hand, and a card in Analysis with its own rpm slider and a pressure against volume view.
   In app-late.js: the page only calls cylMini and cylCard behind a typeof guard. */
const CY={rpm:4000,view:"deg",tr:null,t:0};
/* the last trace is kept: a redraw at the same rpm of the same result costs nothing */
function cylTrace(cfg,res,rpm){if(!res||!res.ignCurve||!res.ignCurve.length)return null;
  const i=dsNear(res.rpms,rpm);if(CY.tr&&CY.res===res&&CY.i===i)return CY.tr;
  try{CY.tr=SIM.cycleTrace(cfg,res,res.rpms[i]);CY.res=res;CY.i=i;}catch(e){console.error("[cylinder]",e);CY.tr=null;}
  return CY.tr;}
const cylDeg=d=>{const v=Math.round(Math.abs(d));return v+"° "+(d<0?"before":"after")+" top";};
/* a cleared canvas at the screen's sharpness and the theme's colours, for this file and turbomap.js; null while it is not on show */
function anaCv(cv){const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(devicePixelRatio,2),w=Math.round(W*dpr),h=Math.round(H*dpr);if(!W||!H)return null;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const x=cv.getContext("2d"),css=getComputedStyle(cv),tk=(n,d)=>css.getPropertyValue(n).trim()||d;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  return {x,W,H,INK:tk("--ink","#edeae1"),OR2:tk("--orange2","#ff8f4d"),GRID:tk("--grid","rgba(255,255,255,.07)"),PNL:tk("--panel","#1b1f23")};}
function cylDraw(cv,tr,view,top){const c=anaCv(cv);if(!c||!tr)return;
  const {x,W,H,INK,OR2,GRID}=c,soft=INK.startsWith("#1")?"rgba(19,21,25,.55)":"rgba(237,234,225,.55)";
  const pL=34,pR=10,pT=12,pB=22,cw=W-pL-pR,ch=H-pT-pB,pv=view==="pv",wide=tr.deg[tr.deg.length-1]>200;   // a rotary's stroke is 270 degrees of shaft, not 180
  const pmax=axisTop(Math.max(top||0,tr.peak,tr.ghost?tr.ghost.peak:0)),d0=wide?-150:-100,d1=wide?210:140;
  const X=pv?v=>pL+(v/1.02)*cw:d=>pL+(d-d0)/(d1-d0)*cw,Y=p=>pT+ch-p/pmax*ch;
  x.font="500 12px 'Barlow',sans-serif";x.textBaseline="middle";x.lineWidth=1;x.strokeStyle=GRID;x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--dim").trim()||"#9a9791";
  for(let i=0;i<=4;i++){const y=pT+ch*i/4;x.beginPath();x.moveTo(pL,y);x.lineTo(pL+cw,y);x.stroke();if(ch>90||i%2===0){x.textAlign="right";x.fillText(Math.round(pmax*(1-i/4)),pL-5,y);}}
  if(pv){x.textAlign="left";x.fillText("piston at the top",pL,H-9);x.textAlign="right";x.fillText("at the bottom",pL+cw,H-9);}
  else for(let d=Math.ceil(d0/(wide?60:30))*(wide?60:30);d<=d1;d+=wide?60:30){x.strokeStyle=d?GRID:soft;x.beginPath();x.moveTo(X(d),pT);x.lineTo(X(d),pT+ch);x.stroke();x.textAlign="center";x.fillText(d?(d>0?"+":"−")+Math.abs(d)+"°":"top",X(d),H-9);}
  x.save();x.beginPath();x.rect(pL,pT-6,cw,ch+6);x.clip();
  const path=(t,on)=>{x.beginPath();for(let i=0;i<t.bar.length;i++){const px=X(pv?t.vol[i]:t.deg[i]),py=Y(t.bar[i]);i?x.lineTo(px,py):x.moveTo(px,py);}if(on)on();};
  x.lineJoin="round";
  if(!pv){   // the burn: the stretch where the charge goes from lit to burnt
    const a=tr.burnt.findIndex(v=>v>.02),b=tr.burnt.findIndex(v=>v>.98),n=b<0?tr.deg.length-1:b;if(a>=0){x.fillStyle="rgba(242,106,27,.16)";x.beginPath();x.moveTo(X(tr.deg[a]),Y(0));for(let i=a;i<=n;i++)x.lineTo(X(tr.deg[i]),Y(tr.bar[i]));x.lineTo(X(tr.deg[n]),Y(0));x.fill();}
  }else path(tr,()=>{x.closePath();x.fillStyle="rgba(242,106,27,.16)";x.fill();});
  if(tr.ghost){x.setLineDash([4,4]);x.strokeStyle=soft;x.lineWidth=1.5;path(tr.ghost,()=>x.stroke());x.setLineDash([]);}
  x.strokeStyle="#f26a1b";x.lineWidth=2.4;path(tr,()=>x.stroke());
  const mark=(t,d,c,r)=>{let j=0;while(j<t.deg.length-1&&t.deg[j]<d)j++;x.fillStyle=c;x.beginPath();x.arc(X(pv?t.vol[j]:t.deg[j]),Y(t.bar[j]),r,0,7);x.fill();return [X(pv?t.vol[j]:t.deg[j]),Y(t.bar[j])];};
  if(tr.knockAt!=null)mark(tr.ghost,tr.knockAt,"#ee5a5e",4.5);
  const [mx,my]=mark(tr,tr.at,OR2,3.6);
  x.restore();
  x.font="700 13px 'Chakra Petch','Arial Narrow',sans-serif";x.fillStyle=OR2;x.textAlign="left";x.fillText(Math.round(tr.peak)+" bar",Math.min(mx+9,pL+cw-54),Math.max(pT+4,my-7));}
/* the strip under the dyno curve. res: what the curve shows (null: nothing yet); upto: points drawn so far in a pull */
function cylMini(res,upto){const w=$("cylwrap");if(!w)return;
  const on=curves.cyl&&!!res&&!!res.ignCurve&&!trackEvt(S.env.testType);if(w.hidden===on)w.hidden=!on;if(!on)return;
  const live=upto!=null,now=performance.now();if(live&&upto<res.rpms.length&&now-CY.t<50&&now>=CY.t)return;CY.t=now;   // 20 drawings a second is plenty in a pull
  const cfg=S.last&&S.last.res===res?S.last.cfg:S.cfg,rpm=live?res.rpms[Math.max(0,Math.min(res.rpms.length,upto)-1)]:DS.rpm!=null?DS.rpm:res.peakTqRpm;
  const tr=cylTrace(cfg,res,rpm);cylDraw($("cylMini"),tr,"deg",Math.max(...res.pmaxCurve));
  $("cylCap").textContent=tr?`${tr.rpm.toLocaleString()} rpm: ${Math.round(tr.peak)} bar, ${cylDeg(tr.at)}${tr.retard>.3?`, spark pulled ${tr.retard.toFixed(1)}°`:""}`:"";}
/* the card in Analysis */
function cylSay(cfg,res,tr){const dsl=res.diesel,L=[],rot=isRot(cfg);
  L.push(`Peak <b>${Math.round(tr.peak)} bar</b> at <b>${cylDeg(tr.at)}</b>, half the charge burnt by ${cylDeg(tr.ca50)}.`);
  if(tr.ghostWhy==="asked")L.push(`The knock sensor is pulling <b>${tr.retard.toFixed(1)}°</b> here. The dashed line is the spark you asked for${tr.knockAt!=null?`; the red dot, ${cylDeg(tr.knockAt)}, is where the last of the charge would light by itself`:""}.`);
  else if(tr.ghostWhy==="best"){const d=tr.peak-tr.ghost.peak,n=Math.round(Math.abs(d));L.push(tr.ign>0?`The spark is ${tr.ign.toFixed(1)}° early, so the pressure lands sooner and <b>${n} bar</b> higher than at best timing (dashed), for no more torque.`:`The burn is ${(-tr.ign).toFixed(1)}° late against best timing (dashed): <b>${n} bar</b> easier on the parts, more heat out the exhaust.`);}
  else L.push(dsl?"A diesel burns as it injects, so the pressure climbs off the compression and holds.":"The spark is at best timing: the pressure peaks just after the piston turns, when it can push the crank hardest.");
  if(!dsl){const K=res.knockCurve,w=rot?-1:K.reduce((b,v,i)=>res.rpms[i]>=2000&&(b<0||v<K[b])?i:b,-1),m=K[dsNear(res.rpms,tr.rpm)];
    L.push(`Knock margin here ${m>=0?"+":"−"}${Math.abs(m).toFixed(1)} octane${w>=0&&res.rpms[w]!==tr.rpm?`, tightest at ${res.rpms[w].toLocaleString()} rpm (${K[w]>=0?"+":"−"}${Math.abs(K[w]).toFixed(1)})`:""}.`);}
  return L.join(" ");}
function cylCard(cfg,res){const sec=$("cylSec");if(!sec)return;const ok=!!(res&&res.ignCurve&&res.ignCurve.length>1);sec.hidden=!ok;if(!ok)return;
  const R=res.rpms,rg=$("cylRpm");rg.min=R[0];rg.max=R[R.length-1];CY.cfg=cfg;CY.card=res;
  if(!CY.set||CY.rpm>R[R.length-1])CY.rpm=res.peakTqRpm;rg.value=CY.rpm;
  cylCardDraw();}
function cylCardDraw(){const res=CY.card;if(!res)return;const tr=cylTrace(CY.cfg,res,CY.rpm);
  $("v-cylrpm").textContent=(tr?tr.rpm:CY.rpm).toLocaleString()+" rpm";document.querySelectorAll("#cylView button").forEach(b=>b.classList.toggle("on",b.dataset.cyv===CY.view));
  cylDraw($("cylBig"),tr,CY.view,Math.max(...res.pmaxCurve));$("cylTxt").innerHTML=tr?cylSay(CY.cfg,res,tr):"";}
$("cylRpm").addEventListener("input",e=>{CY.rpm=+e.target.value;CY.set=true;cylCardDraw();});
$("cylView").addEventListener("click",e=>{const b=e.target.closest("[data-cyv]");if(b){CY.view=b.dataset.cyv;cylCardDraw();}});
$("cylSec").addEventListener("click",e=>{const n=e.target.closest("[data-cyr]");if(!n||!CY.card)return;const R=CY.card.rpms;CY.rpm=clamp(CY.rpm+ +n.dataset.cyr*100,R[0],R[R.length-1]);CY.set=true;$("cylRpm").value=CY.rpm;cylCardDraw();});
window.addEventListener("resize",()=>{if(curTab==="analysis")cylCardDraw();});
if(curTab==="analysis")renderAnalysis();else if(curTab==="test")chartRedraw();   // this file landed after the tab was drawn
