/* ===== THE COMPRESSOR MAP (since 1.76.201.0) =====
   Analysis, for a turbo or centrifugal build: the wheel's own map (sim/compressor.js) with the line this engine walked over it on its
   last pull. Up is pressure ratio, across is air in lb/min corrected to sea level. The lighter the island, the cooler the squeeze.
   In app-late.js: the page only calls tmapCard behind a typeof guard. */
const TM={res:null};
function tmapCard(res){const s=$("tmapSec");if(!s)return;const on=!!(res&&res.cmp&&res.cmp.x.length>1);s.hidden=!on;TM.res=on?res:null;if(!on)return;
  tmapDraw($("tmapCv"),res);$("tmapTxt").innerHTML=tmapSay(res);}
function tmapSay(res){const m=res.cmp,i=dsNear(res.rpms,res.peakHpRpm),L=[],st=m.compound?Math.sqrt:v=>v;
  L.push(`At peak power the ${m.units>1?"turbos move":"wheel moves"} <b>${Math.round(m.x[i]*m.flow)} lb/min</b> at <b>${st(m.pr[i]).toFixed(1)} to 1</b>${m.compound?" a stage":`, ${Math.round(m.eta[i]*100)}% efficient`}.`);
  if(m.util>1)L.push("It asks for more air than the wheel can pass, so the boost sags and the charge comes out hot. A bigger wheel fixes it.");
  else if(m.util>.9)L.push("That is close to choke: there is little left in this wheel.");
  if(m.surgeTo>1500)L.push(`Until <b>${m.surgeTo.toLocaleString()} rpm</b> the line runs up against surge, where the engine can't swallow enough air to hold the boost you asked for. A smaller wheel, or less boost, brings it in sooner.`);
  if(m.util<=.9&&m.surgeTo<=1500&&!m.compound)L.push("The line stays between surge and choke the whole way: the wheel fits the engine.");
  if(m.compound)L.push("The small turbo carries the low revs, so the pair stays out of surge.");
  return L.join(" ");}
function tmapDraw(cv,res){const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(devicePixelRatio,2);if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const x=cv.getContext("2d"),css=getComputedStyle(cv),tk=(n,d)=>css.getPropertyValue(n).trim()||d,INK=tk("--ink","#edeae1"),OR2=tk("--orange2","#ff8f4d"),GRID=tk("--grid","rgba(255,255,255,.07)"),PNL=tk("--panel","#1b1f23");
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const m=res.cmp,st=m.compound?Math.sqrt:v=>v,pr=m.pr.map(st),top=Math.max(2.4,Math.max(...pr)*1.18),xm=Math.max(1.08,Math.max(...m.x)*1.06);
  const pL=34,pR=10,pT=12,pB=34,cw=W-pL-pR,ch=H-pT-pB,X=v=>pL+v/xm*cw,Y=p=>pT+ch-(p-1)/(top-1)*ch;
  /* the islands: three steps of efficiency, laid down in small tiles between surge and choke */
  const q=3;for(let py=pT;py<pT+ch;py+=q){const p=1+(pT+ch-py-q/2)/ch*(top-1),a=SIM.cmpSurge(p,m.sk),b=SIM.cmpChoke(p),x0=X(a),x1=Math.min(pL+cw,X(b));
    for(let px=x0;px<x1;px+=q){const e=SIM.cmpEta((px+q/2-pL)/cw*xm,p,m.sk);x.fillStyle=e>.745?"rgba(79,193,176,.42)":e>.71?"rgba(79,193,176,.27)":e>.66?"rgba(79,193,176,.15)":"rgba(79,193,176,.07)";x.fillRect(px,py,Math.min(q,x1-px),Math.min(q,pT+ch-py));}}
  x.font="500 11px 'Barlow',sans-serif";x.textBaseline="middle";x.lineWidth=1;x.fillStyle="#9a9484";x.strokeStyle=GRID;
  const sp=top>5?2:top>2.9?1:.5;for(let p=1;p<=top;p+=sp){x.beginPath();x.moveTo(pL,Y(p));x.lineTo(pL+cw,Y(p));x.stroke();x.textAlign="right";x.fillText(p.toFixed(sp<1?1:0),pL-5,Y(p));}
  const fl=m.flow*xm,sf=[5,10,20,25,50,100].find(s=>fl/s<=7)||200;for(let f=0;f<=fl;f+=sf){const px=X(f/m.flow);x.beginPath();x.moveTo(px,pT);x.lineTo(px,pT+ch);x.stroke();x.textAlign="center";x.fillText(f,px,pT+ch+10);}
  x.textAlign="right";x.fillText("air, lb/min",pL+cw,H-7);x.textAlign="left";x.fillText("pressure ratio up the side",pL,H-7);
  const edge=(f,c)=>{x.strokeStyle=c;x.lineWidth=1.6;x.beginPath();for(let i=0;i<=40;i++){const p=1+(top-1)*i/40;i?x.lineTo(X(f(p)),Y(p)):x.moveTo(X(f(p)),Y(p));}x.stroke();};
  x.save();x.beginPath();x.rect(pL,pT,cw,ch);x.clip();edge(p=>SIM.cmpSurge(p,m.sk),"#ee5a5e");edge(SIM.cmpChoke,"#e2b24a");
  x.strokeStyle="#f26a1b";x.lineWidth=2.6;x.lineJoin="round";x.beginPath();pr.forEach((p,i)=>i?x.lineTo(X(m.x[i]),Y(p)):x.moveTo(X(m.x[i]),Y(p)));x.stroke();x.restore();
  const word=(t,px,py,c,al)=>{x.textAlign=al;x.lineWidth=3.5;x.strokeStyle=PNL;x.strokeText(t,px,py);x.fillStyle=c;x.fillText(t,px,py);};
  const pw=1+(top-1)*.9;word("surge",Math.max(pL+34,X(SIM.cmpSurge(pw,m.sk))-6),Y(pw),"#ee5a5e","right");word("choke",Math.min(pL+cw-2,X(SIM.cmpChoke(pw))-6),Y(1+(top-1)*.1),"#e2b24a","right");
  const R=res.rpms,stp=R[R.length-1]>5000?2000:1000;for(let i=0;i<R.length;i++){const pk=R[i]===res.peakHpRpm;if(R[i]%stp&&!pk)continue;x.fillStyle=pk?OR2:INK;x.beginPath();x.arc(X(m.x[i]),Y(pr[i]),pk?4.5:3,0,7);x.fill();
    if(pk||Math.abs(R[i]-res.peakHpRpm)>stp*.4)word((R[i]/1000).toFixed(R[i]%1000?1:0)+"k",X(m.x[i])+(pk?0:7),Y(pr[i])+(pk?-12:9),pk?OR2:INK,pk?"center":"left");}}
window.addEventListener("resize",()=>{if(curTab==="analysis"&&TM.res)tmapDraw($("tmapCv"),TM.res);});
