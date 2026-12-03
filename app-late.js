/*pew-late 1.76.155.0*/








const HOTLAP={};
function soakFor(h){const x=HOTLAP[h];if(!x)return 0;return Math.max(0,(x.egt-420)*0.6*Math.exp(-(Date.now()-x.t)/90000));}
function oppX(now){const R=DR&&DR.race,g0=R&&(R.ogreen!=null?R.ogreen:R.green);if(!R||g0==null)return 0;const tt=((now-g0)/1000-R.rt)/R.k;const tr=R.trace;if(tt<=0||!tr.length)return 0;let i=1;while(i<tr.length&&tr[i][0]<tt)i++;const a=tr[Math.max(0,i-1)],b=tr[Math.min(tr.length-1,i)];const f=b[0]>a[0]?(tt-a[0])/(b[0]-a[0]):0;return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,f));}

function dragStepsShow(){const el=$("dragSteps");if(!el)return;const st=DR&&DR.d&&!DR.failed?DR.d.st:null,ph=st&&st.phase;
  const k=!st?0:ph==="burnout"?(st.burning||!(st.burnT>0)?1:2):ph==="staged"?(st.rolled?3:2):0;
  if(el.dataset.k===String(k))return;el.dataset.k=k;el.hidden=!k;el.querySelectorAll("i").forEach((x,j)=>{x.className=j+1<k?"done":j+1===k?"on":"";});}
function dragBtnText(t,sub){dragStepsShow();const b=$("dragBtn");if(DR&&DR.auto&&!DR.failed&&DR.d&&/^(burnout|staged|run)$/.test(DR.d.st.phase)){t="AUTO";sub="auto driver on it — tap to take over";}const k=t+"|"+(sub||"");if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=t+(sub?`<small style="display:block;font-size:12px;letter-spacing:.5px;opacity:.75;margin-top:2px">${sub}</small>`:"");}

function dragTopBy(b){const R=recs();if(!Array.isArray(R.topBy[b]))R.topBy[b]=[];return R.topBy[b];}
function engBest(h){return career()?(C().dragBest||{})[h]:recs().eng[h];}

function dragPbCheck(q){if(ff||!q||DR.failed||(DR.race&&DR.race.foul)||(career()&&q.mph>150&&!DR.veh.chute))return null;const all=allBest(),eb=engBest(DR.hk);
  if(all<Infinity&&q.t<all)return{kind:2,was:all};if(eb!=null&&q.t<eb)return{kind:1,was:eb};return null;}
function pbPass(r,failed){if(ff||failed||r.et==null||(r.race&&r.race.foul)||(career()&&r.mph>150&&!r.chute))return;const R=recs(),h=DR.hk;
  const body=(DR.veh&&DR.veh.body)||"street",e=Object.assign({et:r.et,mph:r.mph,body},recTag());
  R.top.push(e);R.top.sort((a,b)=>a.et-b.et);if(R.top.length>5)R.top.length=5;
  const B=dragTopBy(body);B.push(e);B.sort((a,b)=>a.et-b.et);if(B.length>5)B.length=5;
  if(career()){const m=C().dragBest=C().dragBest||{};if(!(m[h]<=r.et))m[h]=r.et;if(!(C().bestEt<=r.et))C().bestEt=r.et;}
  else{const m=R.eng;if(!(m[h]<=r.et)){delete m[h];m[h]=r.et;const k=Object.keys(m);if(k.length>24)delete m[k[0]];}}
  const pb=DR.pb;if(!pb)return;r.pb={was:pb.was,all:pb.kind>1};const f=etFix(r.et,pb.was);

  setTimeout(()=>{const prev=career()?$("toast").textContent:"";toast(`${pb.kind>1?"PERSONAL BEST":"ENGINE PB"} · ${r.et.toFixed(f)} s (was ${pb.was.toFixed(f)})`);buzz([20,40,20,40,60]);if(prev)setTimeout(()=>toast(prev),2700);},0);}
function dragBreak(){if(DR&&DR.failKind==="driveline"){if(!DR.dl){DR.dl=true;sfx("fail");buzz([80,40,120]);toast(DR.d&&DR.d.st&&DR.d.st.dtMsg?DR.d.st.dtMsg.toUpperCase()+" · the engine is fine":"DRIVELINE LET GO · the engine is fine");}return;}
  DR.failed=true;run.fail=true;run.failKind=DR.failKind;failFlash();}
function shudFrame(st,now,dtT){if(!SH||!DR||!DR.d)return;const R=DR.race,n=DR.night,d=DR.d,ph=st.phase,pre=ph==="burnout"||ph==="staged",c=[];
  const m4=ph==="shutdown"||ph==="done"?st.marks.find(m=>m.n==="1/4 mi"):null,foul=!!(R&&R.foul);

  const green=R?R.green!=null&&!foul:!pre,amb=[dtT>=0,dtT>=0.5,dtT>=1.0].map(x=>R&&x&&!green&&!foul);
  c.push(["tree",foul?"RED LIGHT":R&&R.rt0!=null?"RT "+R.rt0.toFixed(3):R?"TREE":"STAGE",
    `<div class="shbulbs"><i class="pz${st.rolled&&ph!=="burnout"?" on":""}"></i>${amb.map(x=>`<i class="a${x?" on":""}"></i>`).join("")}<i class="${foul?"r on":"g"+(green?" on":"")}"></i></div>`,foul?"bad":""]);
  if(pre){const tt=st.tyreTemp;c.push(["tyre","Tyre heat",`${Math.round(tt*100)}<i>%</i><u><s style="transform:scaleX(${Math.min(1,tt).toFixed(2)})"></s></u>`,st.overcook>0.02?"warn":tt<0.4?"info":"good"]);
    if(ph==="staged"&&d.canArm){const bT=st.boostTarget;if(bT>0)c.push(["boost","Boost",`${bv(st.boost)}<i>/${bv(bT)}</i>`,st.boost>=bT*0.9?"hot":""]);
      c.push(["egt","EGT",`${Math.round(st.egt)}<i>°C</i>`,st.egt>950?"bad":st.egt>850?"warn":""]);}}
  else{if(R){const ox=oppX(now),gap=(st.x-ox)*3.281;let mg=null;
      if(m4&&!foul){if(n&&n.verdict&&n.verdict.margin!=null)mg=n.verdict.win?n.verdict.margin:-n.verdict.margin;else if(!n&&R.et!=null&&ox>=402.336)mg=(R.et+R.rt)-(m4.t+Math.max(0,R.rt0||0));}
      c.push(mg!=null?["gap","Margin",(mg>=0?"+":"−")+Math.abs(mg).toFixed(3).replace(/^0(?=\.)/,"")+"<i>s</i>",mg>=0?"good":"bad"]:["gap","vs "+esc(shOpp(R.name)),foul?"RED":m4&&gap<0?"—":(gap>=0?"+":"")+Math.round(gap)+"<i>ft</i>",foul||gap<0?"bad":"good"]);}
    c.push(["et",m4?"ET":"Clock",m4?m4.t.toFixed(3):st.t.toFixed(2)+"<i>s</i>",st.spin&&!m4?"bad":""]);
    c.push(["mph",m4?"Trap mph":"mph",String(Math.round(m4?m4.mph:st.v*2.237)),""]);
    if(st.boostTarget>0)c.push(["boost","Boost",`${bv(st.boost)}<i>${pU()}</i>`,st.als>0.2?"hot":""]);}
  const z=st.n2oS;if(z){if(pre){const lp=Math.round(z.psi*(0.55+0.45*z.line));c.push(["n2o",z.purging?"Purging":z.line>=0.5?"N2O purged":"N2O · purge",`${lp}<i>psi</i><u><s style="transform:scaleX(${Math.min(1,z.psi/1100).toFixed(2)})"></s></u>`,z.purging?"info":z.line>=0.5?"good":"warn"]);}
    else c.push(["n2o","Nitrous",z.cut?"CUT":ph==="run"?(st.n2o>0.05?"ON":z.on?"WINDOW":"ARMED"):"OFF",z.cut?"bad":ph==="run"&&st.n2o>0.05?"info":ph==="run"?"":"dim"]);}
  if(DR.res.als&&DR.res.als!=="off"){const on=st.als>0.2;c.push(["als","Anti-lag",on?"ON":(ph==="staged"||ph==="run")&&(st.launch.armed||ph==="run")?"ARMED":"OFF",on?"hot":"dim"]);}
  shudRow(c);

  let s="";if(n){s=`${n.label} · vs ${esc(R.name)}`;if(n.dialP!=null)s+=` · dial ${n.dialP.toFixed(2)} vs ${n.dialO.toFixed(2)}`;
    if(ph==="staged"&&R.hcP!=null&&R.otree0==null)s+=R.hcP>0?` · you go ${R.hcP.toFixed(2)} s after them`:R.hcO>0?` · ${R.hcO.toFixed(2)} s head start`:"";}
  else if(R)s=`Heads-up · vs ${esc(R.name)}`;
  let h="";
  if(DR.failed)h=`<em class="l">${DR.failKind==="manifold"?"MANIFOLD CRACKED":DR.failKind==="turbo"?"TURBO GONE":DR.failKind==="backfire"?"INTAKE BACKFIRE":DR.failKind==="lean"?"MELTED A PISTON":"BROKE"}</em>`;
  else if(ph==="burnout")h=st.burning?`burning · ${st.burnT.toFixed(1)} s${st.burnT>4?" · too long, it's going greasy":st.burnT>2.5?" · that's about right":""}`:st.burnT>0?"tap to roll into the beams":"in the water box"+(DR.veh.transBrake==="line_lock"?" · line lock on":" · no line lock — it will creep");
  else if(ph==="staged")h=!st.rolled?"rolling into the beams":st.launch.armed?(st.launch.twoStep?"on the two-step":st.launch.transBrake?"on the trans-brake":"ALS armed — foot on the throttle")+` · ${st.launch.held.toFixed(1)} s`:R?(dtT<0?"staged — wait for the ambers":dtT<1.5?"…":`<em class="o">GO</em>`):"time trial — leave when you like";
  else if(ph==="run"){const m=st.marks.slice(-1)[0];h=st.spin?`<em class="l">SPIN</em>`:st.onBars?"on the bars":m?`${m.n} ${m.t.toFixed(2)} s`:`gear ${st.gear}`;}
  else if(ph==="shutdown")h=(st.chuteOut?"chute out · ":"on the brakes · ")+Math.round(st.shutFt)+" ft";
  if(DR.auto&&!DR.failed&&(pre||ph==="run")){const w=DR.drv.say(d,dragTree(now));if(w)h="Auto · "+w;}
  if(!DR.failed&&(ph==="shutdown"||ph==="done")){let w=null;if(n&&n.verdict&&n.stage>=2)w=!!n.verdict.win;else if(R&&!n)w=!foul&&!!m4&&(R.et==null||m4.t+Math.max(0,R.rt0||0)<R.et+R.rt);
    if(w!=null)h=`<em class="${w?"w":"l"}">${w?"WIN":"LOSS"}</em>`+(h?" · "+h:"");}
  shudSet("cap",SH.cap,s&&h?s+" · "+h:s||h);
  const rl=DR.veh.redline||8000,rpm=Math.max(0,run.rpm||0),f=Math.min(1,rpm/rl);
  shudSet("rpm",SH.rpm,`${ph==="run"?"G"+st.gear+" · ":""}${(Math.round(rpm/10)*10).toLocaleString("en-CA")} rpm`);
  shudSet("bar",SH.bi,`scaleX(${f.toFixed(3)})`,"transform");shudSet("lim",SH.bar,f>0.965?"shr lim":"shr","cls");}

function dhudOppMarks(R){if(!R||!R.trace||!R.trace.length)return null;const tr=R.trace,k=R.k||1;
  const at=x=>{for(let i=1;i<tr.length;i++)if(tr[i][1]>=x){const a=tr[i-1],b=tr[i],dt=Math.max(1e-3,(b[0]-a[0])*k),f=b[1]>a[1]?(x-a[1])/(b[1]-a[1]):0;return{t:+((a[0]+(b[0]-a[0])*f)*k).toFixed(3),mph:+((b[1]-a[1])/dt*2.23694).toFixed(1)};}return null;};
  return{sixty:at(18.288),ft330:at(100.584),eighth:at(201.168),ft1000:at(304.8),et:R.et!=null?R.et:null,mph:R.et!=null?R.mph:null};}
let DPREV;function dragPrev(){if(DPREV===undefined){const l=S.last;DPREV=l&&l.env&&l.env.testType==="drag"&&l.res&&l.res.drag&&!l.res.dragFailed&&l.res.drag.et!=null?{m:dragMarks(l.res.drag),mode:S.mode,car:S.career}:null;}
  return DPREV&&DPREV.mode===S.mode&&DPREV.car===S.career?DPREV.m:null;}

function slipCanvas(l){const r=l.res.drag,res=l.res,D=slipData(r,res),W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  const F=(sz,w)=>`${w||600} ${sz}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,M=(sz,w)=>`${w||500} ${sz}px "IBM Plex Mono",Menlo,Consolas,monospace`;
  const ink="#2d2b36",ink2="#6b6772",paper="#f4f1e6",L=140,Rt=940,T=64,B=H-64,two=!!D.R;
  {const g=x.createRadialGradient(W/2,H/2,200,W/2,H/2,900);g.addColorStop(0,"#23262c");g.addColorStop(1,"#121417");x.fillStyle=g;x.fillRect(0,0,W,H);}

  x.save();x.shadowColor="rgba(0,0,0,.55)";x.shadowBlur=40;x.shadowOffsetY=16;x.fillStyle=paper;x.beginPath();x.moveTo(L,T);
  for(let xx=L;xx<Rt;xx+=20){x.lineTo(xx+10,T-10);x.lineTo(Math.min(Rt,xx+20),T);}x.lineTo(Rt,B);for(let xx=Rt;xx>L;xx-=20){x.lineTo(xx-10,B+10);x.lineTo(Math.max(L,xx-20),B);}x.closePath();x.fill();x.restore();
  {const g=x.createLinearGradient(0,T,0,B);g.addColorStop(0,"rgba(0,0,0,.05)");g.addColorStop(.15,"rgba(0,0,0,0)");g.addColorStop(.88,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.06)");x.fillStyle=g;x.fillRect(L,T,Rt-L,B-T);}
  const dash=y=>{x.save();x.strokeStyle="rgba(45,43,54,.45)";x.setLineDash([10,8]);x.lineWidth=2;x.beginPath();x.moveTo(L+40,y);x.lineTo(Rt-40,y);x.stroke();x.restore();};
  const fit=(t,font,max)=>{x.font=font;let s=String(t);while(s.length>3&&x.measureText(s).width>max)s=s.slice(0,-2)+"…";return s;};
  x.textAlign="center";x.fillStyle=ink;{let fs=58;x.font=F(fs,700);while(fs>34&&x.measureText("SECTION LINE DRAGWAY").width>Rt-L-80){fs-=2;x.font=F(fs,700);}}x.fillText("SECTION LINE DRAGWAY",W/2,150);
  x.fillStyle=ink2;x.font=M(26);x.fillText(fit(("1/4 MILE · "+D.round).toUpperCase(),M(26),Rt-L-80),W/2,196);x.fillText(D.date,W/2,232);dash(262);
  x.fillStyle=ink;x.fillText(fit(D.car,M(32,500),Rt-L-80),W/2,312);x.fillStyle=ink2;x.font=M(23);x.fillText(fit(D.spec,M(23),Rt-L-80),W/2,350);dash(380);

  const cx1=two?650:Rt-60,cx2=Rt-60;let y=436;x.font=M(22);x.textAlign="right";
  const lamp=(cx,on)=>{x.beginPath();x.arc(cx,y-8,9,0,7);x.fillStyle=on?"#e8392a":"#cfcabd";if(on){x.save();x.shadowColor="#ff5a3c";x.shadowBlur=14;x.fill();x.restore();}else x.fill();};
  x.fillStyle=ink2;x.font=M(18);x.fillText("RIGHT LANE",cx1,y-30);if(two)x.fillText("LEFT LANE",cx2,y-30);
  x.fillStyle=ink;x.font=M(24,600);x.fillText("YOU",cx1,y);if(two&&D.win!=null)lamp(cx1-x.measureText("YOU").width-20,D.win===true);
  if(two){const t=fit(D.opp.toUpperCase(),M(24,600),190);x.font=M(24,600);x.fillStyle=ink;x.fillText(t,cx2,y);if(D.win!=null)lamp(cx2-x.measureText(t).width-20,D.win===false);}
  y+=58;for(const row of D.rows){const big=row[3]==="et",sub=row[3]==="mph";if(big){x.strokeStyle="rgba(45,43,54,.3)";x.lineWidth=2;x.beginPath();x.moveTo(L+40,y-42);x.lineTo(Rt-40,y-42);x.stroke();y+=6;}
    x.textAlign="left";x.fillStyle=ink2;x.font=M(28);x.fillText(row[0],L+50,y);x.textAlign="right";x.fillStyle=sub?ink2:ink;x.font=M(big?44:32,big?600:500);x.fillText(row[1],cx1,y);if(two){x.fillText(row[2]==null?"—":row[2],cx2,y);}
    y+=big?62:sub?60:52;}
  dash(y-18);y+=44;x.textAlign="left";x.font=F(54,700);x.fillStyle=D.win===true?"#1d7a4a":D.win===false||D.verdict==="RED LIGHT"||D.verdict==="BROKE"?"#b3261a":ink;x.fillText(D.verdict,L+50,y);
  {const vw=x.measureText(D.verdict).width;x.font=M(26);x.fillStyle=ink2;
    if(L+50+vw+30+x.measureText(D.margin).width>Rt-50){x.textAlign="left";x.fillText(fit(D.margin,M(26),Rt-L-100),L+50,y+40);}else{x.textAlign="right";x.fillText(D.margin,Rt-50,y);}}

  let ly=y;{const plain=h=>String(h||"").replace(/<[^>]+>/g,"");const t=[plain(launchSlip(r)),r.shifts.length?"shifts "+r.shifts.map(s=>s.rpm.toLocaleString("en-CA")).join(" · "):""].filter(Boolean).join(" · ");
    x.textAlign="left";x.font=M(21);x.fillStyle=ink2;const mx=r.pb?1:2;let yy=y+48,cur="",ln=0;for(const w of t.split(" ")){const s=cur?cur+" "+w:w;if(x.measureText(s).width>Rt-L-100){x.fillText(cur,L+50,yy);yy+=30;cur=w;if(++ln>=mx){cur="";break;}}else cur=s;}if(cur&&ln<mx)x.fillText(cur,L+50,yy);ly=yy;}
  if(r.pb&&r.et!=null){const f=etFix(r.et,+r.pb.was),t1=r.pb.all?"PERSONAL BEST":"ENGINE BEST",was=(+r.pb.was).toFixed(f),now=r.et.toFixed(f);
    x.save();x.translate(L+190,Math.min(B-150,ly+72));x.rotate(-0.1);x.globalAlpha=0.88;x.strokeStyle=x.fillStyle="#d0402e";x.lineWidth=5;x.strokeRect(-125,-44,250,88);x.textAlign="center";
    let fs=34;do{x.font=F(fs,700);fs-=2;}while(x.measureText(t1).width>220&&fs>18);x.fillText(t1,0,-6);x.font=M(28,600);const ww=x.measureText(was).width,wn=x.measureText(now).width,x0=-(ww+18+wn)/2;x.textAlign="left";x.fillText(was,x0,32);x.fillText(now,x0+ww+18,32);
    x.lineWidth=3;x.beginPath();x.moveTo(x0-4,22);x.lineTo(x0+ww+4,22);x.stroke();x.restore();}
  x.textAlign="left";x.fillStyle=ink2;x.font=M(22);x.fillText(career()?"WEEK "+C().week+" · PRAIRIE ENGINE WORKS":"TEST CELL · PRAIRIE ENGINE WORKS",L+50,B-58);
  x.textAlign="center";x.font=F(24,600);x.fillText("THANK YOU FOR RACING",W/2,B-20);
  spSlipDraw(x,Rt+60,B-4);
  return c;}
function dragStart(){
  $("app").classList.add("onstrip");
  const env=stdEnv();const res=SIM.dragPrep(S.cfg,env);const veh=dragVeh();
  if(res.nitrous&&res.n2oTq)veh.n2o=n2oVeh(env);
  rnPrep(veh,res,env);
  const wi=wearInfo(res);if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=res.torque.map(t=>t*f);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t*f);res.power=res.power.map(t=>t*f);res.peakTq*=f;res.peakHp*=f;res.wornBy=Math.round((1-f)*100);}
  const snap=testSnap(),hk=hKey(snap.h),soak=soakFor(hk);
  const d=SIM.dragRun(res,Object.assign({},veh,{burnout:true,soakC:soak}));DR={d,res,env,veh,hk,soak,snap,last:performance.now(),failed:false,downAt:null,lastPtr:0};DR.hw=stripHw(snap.cfg);if(DR.hw.diesel)DR.hw.smoke=+Math.min(1,(res.smoke||0)/60).toFixed(2);
  if(dragAuto()){DR.auto=true;DR.drv=SIM.dragDriver(Math.floor(Math.random()*4294967296),res,veh);DR.vt=DR.last;}
  if(env.race==="heads"){

    const opp=SIM.dragPass(res,Object.assign({},veh,{auto:true,mass:veh.mass*(0.97+Math.random()*0.06),holdTime:0.9+Math.random()*0.5,noFail:true,dtCap:0,soakC:0,tyreTemp:veh.transBrake==="line_lock"?0.85:0.36}));const k=0.965+Math.random()*0.075;
    DR.race={trace:oppTrace(opp.trace,Infinity,veh.chute?9:6,(opp.et||30)+40),k,rt:0.03+Math.random()*0.16,et:opp.et!=null?+(opp.et*k).toFixed(3):null,mph:opp.mph,foul:false,rt0:null,tree0:null,green:null,name:["Lane 2","Northwind","Halcyon GT","Coulee","Prairie Fire"][Math.floor(Math.random()*5)]};
    DR.race.look=rivalLook(DR.race.name,"",veh.body,DR.hw);DR.race.fx=oppFx(opp.trace,veh,rnHash(DR.race.name+":"+DR.race.k));}
  n2oStart();
  ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace(null);
  if(env.race==="night")rnRace();
  annPass();

  if(!document.documentElement.classList.contains("desk"))setTimeout(()=>{try{$("dragCtl").scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}},60);
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("dragCtl").style.display="";$("dragBtn").dataset.k="";dragBtnText("HOLD TO BURN OUT","tap to skip straight to the line");$("dragBtn").disabled=false;$("dragLive").innerHTML="";shudStart();
  $("testProg").classList.remove("done");sfx("start");

  DR.breakAt=(wi&&wi.w>=1)?(2+Math.random()*4):Infinity;
  DR.failKind=failKindOf(res,env)||"rod";
  DR.lv=0;DR.lox=0;
  const step=()=>{const now=performance.now();const dt=(now-DR.last)/1000;DR.last=now;const st=DR.auto?dragAutoStep(now):d.step(dt);const R=DR.race;
    {const dn=!!st.done,fl=!!DR.failed;DR.hudOn=dn!==DR.hudD||st.phase!==DR.hudPh||fl!==DR.hudF||now-(DR.hudT||0)>=100;if(DR.hudOn){DR.hudT=now;DR.hudD=dn;DR.hudPh=st.phase;DR.hudF=fl;}}
    if(R&&st.phase==="staged"&&st.rolled&&R.tree0==null)R.tree0=now+1200+Math.random()*1800;
    if(st.phase==="staged"&&st.rolled)annStaged();else if(st.phase==="run")annSpin(st);
    const dtT=R&&R.tree0!=null?(now-R.tree0)/1000:-1;if(R&&dtT>=1.5&&R.green==null)R.green=R.tree0+1500;
    if(st.broke&&!DR.failed){DR.failKind=st.broke;dragBreak();}
    if(st.chuteOut&&!DR.chuteFx){DR.chuteFx=true;if(typeof foley==="function")foley("chute");}
    if(st.phase==="run"&&!DR.failed&&(st.t>DR.breakAt||(st.overrev>1.12&&res.overrev&&!res.overrev.survived))){dragBreak();st.done=true;st.phase="done";}
    if(DR.pb===undefined&&(st.phase==="shutdown"||st.phase==="done")){DR.pb=dragPbCheck(st.marks.find(m=>m.n==="1/4 mi"));if(DR.pb)ENGINE_VIS.stripPb(DR.pb.kind);}
    if(DR.night)rnFrame(now,st,dtT);
    if(DR.failed||st.phase==="shutdown"||st.phase==="done")annResult(st);
    {const pre=st.phase==="burnout"||(st.phase==="staged"&&!st.rolled);const ox=R?(pre?st.x:oppX(now)):0;const ov=dt>0?Math.max(0,(ox-DR.lox)/dt):0;const acc=dt>0?(st.v-DR.lv)/dt:0;DR.lv=st.v;DR.lox=ox;
      const m4=st.phase==="shutdown"||st.phase==="done"?st.marks.find(m=>m.n==="1/4 mi"):null;

      let hx=null;if(R&&!DR.night){const fin=R.et!=null&&ox>=402.336;hx={ort:R.green!=null&&(now-R.green)/1000>=R.rt?R.rt:undefined,oet:fin?R.et:undefined,omph:fin?R.mph:undefined,
        win:st.phase==="shutdown"||st.phase==="done"?!DR.failed&&!R.foul&&!!m4&&(R.et==null||m4.t+Math.max(0,R.rt0||0)<R.et+R.rt):undefined};}
      ENGINE_VIS.setStrip(Object.assign({on:true,et:m4?m4.t:undefined,mph:m4?m4.mph:undefined,dt,x:st.x,v:st.v,ox,ov,acc,spin:st.spin,phase:st.phase,chute:st.chuteOut,race:!!R,foul:!!(R&&R.foul),body:veh.body,wbar:!!veh.wbar,tyreIn:veh.tyreDia,color:carPaint(),hw:DR.hw,opp:R?R.look:undefined,
        tree:{staged:!!st.rolled&&st.phase!=="burnout",a1:dtT>=0,a2:dtT>=0.5,a3:dtT>=1.0,green:!!(R&&R.green!=null)},
        shifting:st.shiftT>0,boost:st.boost,boostTarget:st.boostTarget,rpm:st.rpm,redline:veh.redline,gear:st.gear,
        launch:{armed:!!st.launch.armed,twoStep:st.launch.twoStep,transBrake:st.launch.transBrake,held:st.launch.held,retard:st.launch.retard,pops:st.launch.pops},
        tyreTemp:st.tyreTemp,burnout:st.phase==="burnout",lift:st.lift,onBars:!!st.onBars,brake:st.phase==="shutdown",failed:!!DR.failed,failKind:DR.failed?DR.failKind:null,night:!!(S.night||DR.night),rt:R?R.rt0:null},R?oppDyn(now,ox,st):null,hx));}
    if(st.phase==="burnout"){const ll=veh.transBrake==="line_lock";
      if(DR.hudOn)$("dragLive").innerHTML=`<div class="peak" style="grid-column:1/-1"><b>${Math.round(st.tyreTemp*100)}<i>% tyre heat</i></b><span>${st.burning?"burning · "+st.burnT.toFixed(1)+" s"+(st.burnT>4?" · too long, it's going greasy":st.burnT>2.5?" · that's about right":""):st.burnT>0?"tap to roll into the beams":"in the water box"}${ll?" · line lock on":" · no line lock — it will creep"}</span></div>`;
      if(st.burning)dragBtnText("BURNING…","let go when the smoke rolls");else if(st.burnT>0)dragBtnText("TAP TO STAGE","or hold to burn some more");else dragBtnText("HOLD TO BURN OUT","tap to skip straight to the line");}
    else if(st.phase==="staged"){const bT=st.boostTarget;let h="";
      if(R){const bulbs=[dtT>=0,dtT>=0.5,dtT>=1.0,dtT>=1.5];h+=`<div class="peak" style="grid-column:1/-1"><b style="letter-spacing:6px">${bulbs.slice(0,3).map(b=>b?"🟠":"⚫").join("")}${bulbs[3]?"🟢":"⚫"}</b><span>${!st.rolled?"rolling into the beams":dtT<0?"staged — wait for the ambers":dtT<1.5?"…":"GO"}</span></div>`;}
      else h+=`<div class="peak" style="grid-column:1/-1"><b>${st.rolled?"STAGED":"…"}</b><span>${st.rolled?"time trial — leave when you like":"rolling into the beams"}</span></div>`;
      if(d.canArm)h+=`<div class="peak"><b>${bT>0?bv(st.boost):"—"}<i>${bT>0?pU():""}</i></b><span>${bT>0?"of "+bv(bT)+" on the line":"no boost to build"}</span></div><div class="peak"><b>${st.launch.held.toFixed(1)}<i>s</i></b><span>${st.launch.armed?(st.launch.twoStep?"on the two-step":st.launch.transBrake?"on the trans-brake":"ALS armed — foot on the throttle"):"not armed"}</span></div><div class="peak"><b style="color:${st.egt>950?"var(--crit)":st.egt>850?"var(--warn)":""}">${Math.round(st.egt)}<i>°C</i></b><span>turbine inlet</span></div>`;
      if(DR.hudOn)$("dragLive").innerHTML=h;
      if(!st.rolled)dragBtnText("ROLLING IN…");else if(d.canArm)dragBtnText(st.launch.armed?"RELEASE ON GREEN":"HOLD · RELEASE ON GREEN",st.launch.armed?(st.launch.twoStep?`two-step ${d.holdRpm.toLocaleString()} rpm`:st.launch.transBrake?"on the brake":`ALS armed · ${d.holdRpm.toLocaleString()} rpm`):"arm it on the ambers — every second holding is heat");else dragBtnText("LAUNCH",R?"tap on the green":"tap to go");}
    run.on=true;run.rpm=DR.failed?Math.max(0,run.rpm-380):st.rpm;run.load=DR.failed?0:st.load;
    $("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    if(st.phase==="run"||st.phase==="shutdown"||st.phase==="done"){$("testProg").style.width=Math.min(100,100*st.x/402.336)+"%";
      const m=st.marks.slice(-1)[0];let lane="";if(R){const ox=oppX(now);
        const gap=(st.x-ox)*3.281;lane=`<div class="peak" style="grid-column:1/-1"><b style="color:${R.foul?"var(--crit)":gap>=0?"var(--good)":"var(--crit)"}">${R.foul?"RED LIGHT":(gap>=0?"+":"")+Math.round(gap)+"<i>ft</i>"}</b><span>${R.name} · RT ${R.rt0!=null?R.rt0.toFixed(3):"—"}</span></div>`;}
      if(DR.hudOn)$("dragLive").innerHTML=lane+`<div class="peak"><b>${st.t.toFixed(2)}<i>s</i></b><span>${Math.round(st.x*3.281)} ft · gear ${st.gear}${st.spin?" · <span style=\"color:var(--crit)\">SPIN</span>":""}</span></div><div class="peak"><b>${Math.round(st.v*2.237)}<i>mph</i></b><span>${st.phase==="shutdown"?(st.chuteOut?"chute out · "+Math.round(st.shutFt)+" ft":"on the brakes · "+Math.round(st.shutFt)+" ft"):m?m.n+" "+m.t.toFixed(2)+" s":"—"}</span></div>${st.boostTarget>0?`<div class="peak"><b>${st.boost.toFixed(1)}<i>bar</i></b><span>boost${st.als>0.2?' · <span style="color:var(--orange)">ALS</span>':""}${st.onBars?" · on the bars":""}</span></div>`:""}${DR.res.als&&DR.res.als!=="off"&&st.phase==="run"?`<div class="peak" style="grid-column:1/-1"><b style="font-size:15px;color:var(--orange)">ALS armed</b><span>boost held through shifts · ${Math.round(st.egt)} °C at the turbine</span></div>`:""}`;
      if(DR.failed)dragBtnText(DR.failKind==="manifold"?"MANIFOLD CRACKED":DR.failKind==="turbo"?"TURBO GONE":DR.failKind==="backfire"?"INTAKE BACKFIRE":DR.failKind==="lean"?"MELTED A PISTON":"BROKE");
      else if(st.phase==="shutdown"){if(DR.pb&&ENGINE_VIS.stripPb().shot==="crowd")dragBtnText(DR.pb.kind>1?"PERSONAL BEST":"ENGINE PB","tap to go back to the car");else dragBtnText(st.chuteOut?"CHUTE OUT":"SHUT DOWN");}
      else if(!veh.auto)dragBtnText(st.gear<veh.gears?"SHIFT ▲":"FLAT OUT");else dragBtnText("RUNNING");}
    if(DR.n2o)n2oFrame(st,dt);
    if(DR.night)rnHud(st);
    if(DR.hudOn&&DR.auto&&!DR.failed&&st.phase!=="done"){const w=DR.drv.say(d,dragTree(now));if(w)$("dragLive").insertAdjacentHTML("afterbegin",`<div class="peak dauto" style="grid-column:1/-1;padding:6px 10px"><span style="margin:0">Auto · <b>${w}</b> — tap to take over</span></div>`);}
    shudFrame(st,now,dtT);
    if(!st.done||(DR.failed&&run.rpm>0))requestAnimationFrame(step);else dragFinish();};
  requestAnimationFrame(step);
}


function dragStage(){const d=DR.d;d.stage();buzz([12]);}
function dragTree(t){const R=DR.race;return!R?null:R.tree0==null||t<R.tree0?NaN:(t-(R.tree0+1500))/1000;}
function dragAutoStep(now){const d=DR.d,H=SIM.DRAG_TICK;let st=d.st;if(now-DR.vt>1000)DR.vt=now-1000;
  while(DR.auto&&!st.done&&DR.vt+H*1000<=now){const vt=DR.vt+H*1000;const a=DR.failed?null:DR.drv.tick(d,H,dragTree(vt));if(a)dragAutoDo(a,vt);st=d.step(H);DR.vt=vt;}
  return st;}
function dragAutoDo(a,vt){const d=DR.d;
  if(a==="burn")d.burn(true);else if(a==="unburn")d.burn(false);else if(a==="stage")dragStage();else if(a==="purge")n2oPurge(true);else if(a==="unpurge")n2oPurge(false);
  else if(a==="arm"){if(d.arm())buzz([20]);}else if(a==="shift")d.shift();else if(a==="go"){const l=DR.last;dragGo(vt);DR.last=l;}}
function dragTakeOver(){const d=DR.d,st=d.st,R=DR.race;DR.auto=false;DR.took=st.phase==="run"?Math.round(st.x*3.28084):st.phase;
  DR.tookPre=st.phase==="burnout"||st.phase==="staged"&&(!R||R.tree0==null||performance.now()<R.tree0);
  if(st.burning)d.burn(false);DR.downAt=null;if(st.launch.armed)d.disarm();if(st.n2oS&&st.n2oS.purging)n2oPurge(false);$("dragBtn").dataset.k="";
  toast(st.phase==="run"?(DR.veh.auto?"You have it — the box shifts itself":"You have it — tap to shift"):st.phase==="burnout"?"You have it — hold to burn out, tap to stage":"You have it — "+(d.canArm?"hold to arm, let go on the green":DR.race?"tap on the green":"tap to go"));buzz([20]);}
function dragGo(now){const d=DR.d;if(d.st.phase!=="staged")return;const R=DR.race;
  if(R&&R.green==null&&R.tree0!=null&&now>=R.tree0+1500)R.green=R.tree0+1500;
  if(R){if(R.green==null){R.foul=true;R.rt0=R.tree0!=null?+((now-(R.tree0+1500))/1000).toFixed(3):-9.999;}
    else{let rt=(now-R.green)/1000;if(DR.veh.transBrake==="trans_brake")rt=Math.max(0.001,rt-0.020);
      R.rt0=+rt.toFixed(3);}}
  annLight(R);
  d.launch();DR.last=now;buzz([30]);}
function dragPress(){if(!DR||!DR.d||DR.failed)return;const d=DR.d,st=d.st,now=performance.now();
  if(DR.auto&&(st.phase==="burnout"||st.phase==="staged"||st.phase==="run")){dragTakeOver();return;}
  if(st.phase==="burnout"){DR.downAt=now;d.burn(true);buzz([15]);return;}
  if(st.phase==="staged"){if(!st.rolled)return;if(d.canArm){if(d.arm())buzz([20]);return;}dragGo(now);return;}
  if(st.phase==="shutdown"&&DR.pb){ENGINE_VIS.skipCut();return;}
  if(st.phase==="shutdown"&&DR.night&&DR.night.cheer){ENGINE_VIS.skipCut();return;}
  if(st.phase==="run")d.shift();}
function dragRelease(cancel){if(!DR||!DR.d)return;const d=DR.d,st=d.st,now=performance.now();
  if(st.phase==="burnout"&&DR.downAt!=null){const held=now-DR.downAt;DR.downAt=null;d.burn(false);if(held<300&&!cancel)dragStage();return;}
  if(st.phase==="staged"&&st.launch.armed){if(cancel){d.disarm();return;}dragGo(now);}}
(()=>{const b=$("dragBtn");
  holdBtn(b,()=>DR,dragPress,dragRelease,()=>{if(!DR.d)return;const st=DR.d.st;
    if(DR.auto&&!DR.failed&&(st.phase==="burnout"||st.phase==="staged"||st.phase==="run")){dragTakeOver();return;}
    if(st.phase==="burnout")dragStage();else if(st.phase==="staged"){if(st.rolled)dragGo(performance.now());}else if(st.phase==="run")DR.d.shift();else if(st.phase==="shutdown"&&DR.pb)ENGINE_VIS.skipCut();});})();
function n2oVeh(env){const b=n2oBottleNow(env);const heat=(S.env.n2oHeater||"on")==="on";
  const psi=heat?b.psi+Math.round((Math.random()-0.5)*16):b.psi+Math.round((Math.random()-0.5)*50);
  return{act:S.env.n2oAct||"window",psi,line:0.15,purge:1};}
function n2oStart(){let b=$("n2oPurge");const on=!!(DR.d&&DR.d.n2o);
  if(!on){if(b)b.style.display="none";DR.n2o=null;return;}
  if(!b){b=document.createElement("button");b.id="n2oPurge";b.className="btn sm";b.style.cssText="width:100%;min-height:44px;margin-top:8px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none";
    $("dragBtn").insertAdjacentElement("afterend",b);
    const up=()=>n2oPurge(false);b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(x){}n2oPurge(true);});b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("contextmenu",e=>e.preventDefault());}
  b.style.display="";b.dataset.k="";DR.n2o={hiss:0,cut:false,ended:false,shotWas:0};if(soundReady)ENGINE_SOUND.nitrous(0);}
function n2oPurge(on){if(!DR||!DR.n2o||!DR.d)return;if(DR.d.purge(on)&&on){DR.n2o.hiss=0;buzz([10]);}}
function n2oFrame(st,dt){const z=st.n2oS,N=DR.n2o,b=$("n2oPurge");if(!z)return;
  const pre=st.phase==="burnout"||st.phase==="staged";
  if(z.purging){N.hiss-=dt;if(N.hiss<=0){sfx("purge");N.hiss=0.55;}}
  if(b){b.style.display=pre&&!DR.auto?"":"none";const lp=Math.round(z.psi*(0.55+0.45*z.line)),k=(z.purging?"P":"")+lp;if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=z.purging?`PURGING · ${lp} psi at the solenoid`:`HOLD TO PURGE · ${lp} psi${z.line<0.5?" · line full of gas":" · line purged"}`;}}
  const live=$("dragLive");
  if(pre)live.insertAdjacentHTML("beforeend",`<div class="peak"><b style="color:${z.line>=0.5?"var(--good)":"var(--warn)"}">${Math.round(z.psi*(0.55+0.45*z.line))}<i>psi</i></b><span>nitrous · ${z.purging?"purging":z.line>=0.5?"purged":"purge the line"} · bottle ${Math.round(z.psi)}</span></div>`);
  else if(st.phase==="run")live.insertAdjacentHTML("beforeend",`<div class="peak"><b style="color:${st.n2o>0.05?"var(--info)":""}">${z.cut?"CUT":st.n2o>0.05?"ON":z.on?"window":"armed"}</b><span>nitrous${z.on&&!z.cut?" · "+Math.round(z.psi)+" psi":""}</span></div>`);
  ENGINE_VIS.stripN2O({purge:z.purging?1:z.puff,n2o:st.n2o,cut:z.cut,phase:st.phase});
  if(soundReady)ENGINE_SOUND.nitrous(st.phase==="run"&&!DR.failed?st.n2o:0);
  if(z.cut&&!N.cut){N.cut=true;sfx("intakeBang");toast("BACKFIRE · burst panel blew, shot's off");buzz([60,30,60]);}
  if(DR.failed&&DR.failKind==="backfire"&&!N.bang){N.bang=true;sfx("intakeBang");}
  if(st.done&&!N.ended){N.ended=true;if((S.env.n2oHeater||"on")!=="on"&&z.on){N2OB.cooled=N2OB.cooled*Math.exp(-(Date.now()-N2OB.t)/1200000)+1.8;N2OB.t=Date.now();}if(soundReady)ENGINE_SOUND.nitrous(null);ENGINE_VIS.stripN2O(null);if(b)b.style.display="none";}}



document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target)||e.key.toLowerCase()!=="p"||e.repeat)return;
  if(holdKind()==="drag"&&DR&&DR.n2o){if(!DR.auto)n2oPurge(true);e.preventDefault();return;}
  if(!testing&&n2oKit()&&$("intro").style.display==="none"){ENGINE_VIS.purge(0.8);sfx("purge");e.preventDefault();}});
document.addEventListener("keyup",e=>{if(e.key.toLowerCase()==="p"&&DR&&DR.n2o&&!DR.auto)n2oPurge(false);});
function dragFinish(){
  const {d,res,env,snap}=DR;const r=d.result();if(DR.drv)r.auto=DR.took!=null?{took:DR.took,pre:!!DR.tookPre}:{};const failed=DR.failed;const same=testSame(snap);
  const leave=()=>{if(testing)return;const b=ENGINE_VIS.stripBusy?ENGINE_VIS.stripBusy():0;if(b>0){setTimeout(leave,Math.min(1000,b*1000+60));return;}ENGINE_VIS.setStrip({on:false});$("app").classList.remove("onstrip");};
  setTimeout(leave,2200);
  testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$("dragCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);if(!failed)sfx("bov");
  if(DR.race){const R=DR.race;const mine=r.et!=null&&!R.foul?r.et+Math.max(0,R.rt0||0):null;const theirs=R.et!=null?R.et+R.rt:null;
    const won=!failed&&mine!=null&&(theirs==null||mine<theirs);r.race={name:R.name,rt:R.rt0,oppRt:+R.rt.toFixed(3),oppEt:R.et,oppMph:R.mph,foul:R.foul,won,margin:mine!=null&&theirs!=null?+(theirs-mine).toFixed(3):null};}
  if(failed&&!r.broke&&(DR.failKind==="turbo"||DR.failKind==="manifold"))r.broke=DR.failKind;
  if(r.race)r.race.om=dhudOppMarks(DR.race);r.at=Date.now();shudStop(2200);
  if(DR.night&&same){rnAfterPass(r,failed);annNight(DR.night.stage);}
  if(r.heat)HOTLAP[DR.hk]={t:Date.now(),egt:Math.max(600,r.heat.egtLine||0)};
  if(same)pbPass(r,failed);
  if(typeof crowdAfter==="function")crowdAfter("drag",{broke:failed,won:r.race?r.race.won:undefined,close:!!(r.race&&r.race.margin!=null&&Math.abs(r.race.margin)<0.05),pb:!!r.pb});
  if(DR.veh&&DR.veh.dlCap)r.swap=swapTag();
  {const pv=dragPrev();if(!failed&&r.et!=null){if(pv)r.prev=pv;DPREV={m:dragMarks(r),mode:S.mode,car:S.career};}}
  res.drag=r;res.dragFailed=failed;res.dragFailKind=failed?DR.failKind:null;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const abuse=r.heat?r.heat.abuse:0;
  if(career()&&same){addWear(1+abuse,DR.hk);const h=DR.hk;C().dragBest=C().dragBest||{};
    if(failed){C().cert=null;C().rep=Math.max(0,C().rep-2);if(DR.failKind==="manifold"||DR.failKind==="turbo")logEvent(`Strip: ${DR.failKind==="turbo"?"cooked the turbo":"cracked the exhaust manifold"} on the line — held the ${r.launch&&r.launch.ctl!=="none"?"two-step":"brake"} ${r.launch?r.launch.held.toFixed(1):"?"} s`,"bad");toast(DR.failKind==="turbo"?"COOKED THE TURBO · pass over":DR.failKind==="manifold"?"CRACKED MANIFOLD · pass over":`BROKE ON THE PASS · ${String(DR.failKind).toUpperCase()}`);}
    else if(r.et!=null&&r.mph>150&&!r.chute){C().rep=Math.max(0,C().rep-1);logEvent(`Strip: ${r.et.toFixed(2)} s @ ${r.mph} mph — BLACK-FLAGGED, no parachute`,"bad");toast("BLACK-FLAGGED · no parachute over 150 mph");}
    else if(DR.night){}
    else if(r.race&&!r.race.won){C().rep=Math.max(0,C().rep-1);logEvent(`Strip: ${r.et!=null?r.et.toFixed(2)+" s":"DNF"} — ${r.race.foul?"red light":"lost to "+r.race.name+" by "+Math.abs(r.race.margin||0).toFixed(3)+" s"}`,"bad");toast(r.race.foul?"RED LIGHT · entry gone":`LOST by ${Math.abs(r.race.margin||0).toFixed(3)} s`);}
    else if(r.et!=null){const purse=(r.et<7?400:r.et<8?250:r.et<9?150:r.et<10?80:r.et<11?40:r.et<13?20:0)*(r.race?1.5:1);const rep=(r.et<8?3:r.et<10?2:r.et<12?1:0)+(r.race?1:0);C().cash+=purse;C().rep+=rep;logEvent(`Strip: ${r.et.toFixed(2)} s @ ${r.mph} mph — ${r.race?"beat "+r.race.name+", ":""}purse ${fmt$(purse)}`,purse>0?"good":"");if(!C().dragBest[h]||r.et<C().dragBest[h])C().dragBest[h]=r.et;if(r.et<(C().bestEt||99))C().bestEt=r.et;toast(`${r.et.toFixed(2)} s @ ${Math.round(r.mph)} mph · ${fmt$(purse)} purse`);}
    if(!failed)spEvent("drag",{win:!DR.night&&!!(r.race&&r.race.won)});
    hud();checkGoals();}
  else if(r.broke!=="driveline")toast(failed?(DR.failKind==="turbo"?"COOKED THE TURBO":DR.failKind==="manifold"?"CRACKED MANIFOLD":"BROKE ON THE PASS"):r.et!=null?`${r.et.toFixed(2)} s @ ${Math.round(r.mph)} mph`:"Did not finish");
  achCheck({type:"drag",r,failed,res,env});if(r.swap)swapAfter(r);
  save();recompute();renderTest();
  revealVerdict();
}

function rnOppTrace(N,op){return oppTrace(N.trace,op.broke?op.at*N.et0:Infinity,op.broke?2.5:N.lock.chute?9:6,N.et0+40);}

function oppTrace(tr,cut,dec,tEnd){const out=[];let last=null,prev=null;
  for(const p of tr){if(p[0]>cut)break;out.push(p);prev=last;last=p;}
  if(!last)return[[0.05,0],[1,0]];let v=last[2]!=null?last[2]/2.23694:prev?(last[1]-prev[1])/Math.max(0.01,last[0]-prev[0]):10,x=last[1],t=last[0];
  while(v>1&&t<tEnd){t+=0.1;v=Math.max(0,v-dec*0.1);x+=v*0.1;out.push([+t.toFixed(2),+x.toFixed(1)]);}return out;}


function rnPrep(veh,res,env){rnVeh(veh);const N=rnLive();if(!N)return;env.race="night";const a=1-(N.air[N.stage]||0)*(res.aspKind==="turbo"?0.4:1);
  if(a!==1){res.torque=res.torque.map(t=>t/a);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t/a);res.peakTq/=a;}}

function rnRace(){const N=rnLive();if(!N)return;const i=rnOppIdx(N),rv=N.field[i-1],op=rnRivalAt(N,N.stage,i),br=N.fmt==="bracket"&&N.stage>=2;
  const k=op.et!=null?op.et/N.et0:rv.mean/N.et0;
  DR.race={trace:rnOppTrace(N,op),k,rt:op.rt,et:op.et,mph:op.mph,foul:false,rt0:null,tree0:null,green:null,name:rv.name,ofoul:op.rt<0};
  DR.night={stage:N.stage,label:rnStageName(N,N.stage),opp:i,op,dialP:br?N.dial:null,dialO:br?op.dial:null,verdict:null};
  DR.race.look=rivalLook(rv.name,rv.car,N.body,null);DR.race.fx=rnOppFx(N,rv,op);
  if(br){const h=rnTreeOffsets(N.dial,op.dial);DR.race.hcP=h.p;DR.race.hcO=h.o;}}

function rnFrame(now,st,dtT){const R=DR.race,n=DR.night;if(!R||!n)return;
  if(R.hcP!=null&&R.tree0!=null&&R.otree0==null){R.otree0=R.tree0+R.hcO*1000;R.tree0+=R.hcP*1000;R.ogreen=R.otree0+1500;}
  else if(R.hcP==null&&R.tree0!=null&&R.ogreen==null)R.ogreen=R.tree0+1500;
  const g0=R.ogreen!=null?R.ogreen:R.green,dO=R.otree0!=null?(now-R.otree0)/1000:dtT,ox=oppX(now),left=g0!=null&&(now-g0)/1000>=R.rt||(R.ofoul&&ox>0.3);
  if(n.verdict==null&&(st.phase==="shutdown"||st.phase==="done")&&st.t>0){n.verdict=rnJudgePass(n,st);
    if(n.stage>=2&&n.verdict.win&&n.stage===4){n.cheer=true;ENGINE_VIS.stripWin&&ENGINE_VIS.stripWin();buzz([30,40,30,40,90]);}}
  ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace({round:n.label,nightK:rnNightK(n.stage),pdial:n.dialP,odial:n.dialO,otree:R.otree0!=null?{a1:dO>=0,a2:dO>=0.5,a3:dO>=1.0,green:dO>=1.5}:undefined,
    ort:left?R.rt:undefined,ofoul:!!(R.ofoul&&left),oet:R.et!=null&&ox>=402.336?R.et:undefined,omph:R.et!=null&&ox>=402.336?R.mph:undefined,win:n.verdict&&n.stage>=2?!!n.verdict.win:undefined});}
function rnJudgePass(n,st){const R=DR.race,q=st.marks.find(m=>m.n==="1/4 mi"),bars=(SIM.AERO[DR.veh.body]||{}).bars||DR.veh.wbar;
  const rr=rnRng(rnHash(n.label+":"+(R.rt0||0)+":"+Math.round(st.x)));const pq=Math.min(0.8,(bars?0:Math.max(0,(st.wheelieT-0.35)*1.2))+Math.max(0,((st.shakeT||0)-0.25)*1.0));
  const dq=!DR.failed&&!R.foul&&pq>0&&rr()<pq;
  const a={rt:R.rt0,et:DR.failed||!q?null:q.t,dial:n.dialP,dq,x:st.x},b={rt:R.rt,et:R.et,dial:n.dialO,dq:false,x:n.op.broke?402*n.op.at:402};
  const j=rnJudge(a,b,n.dialP!=null);return{win:j.w===0,why:j.why,margin:j.margin,holeshot:!!j.holeshot&&j.w===0,dq,a,b};}
function rnLabelWhy(v,name,br){const A=v.a,B=v.b,m=v.margin!=null?v.margin.toFixed(3):"";
  switch(v.why){
    case "red":return v.win?`${name} red-lit (${B.rt.toFixed(3)}) — the round is yours`:A.rt!=null&&B.rt!=null&&B.rt<0?`Both red — you went first (${A.rt.toFixed(3)})`:`Red light (${A.rt!=null?A.rt.toFixed(3):"early"}) — you left before the green`;
    case "line":return v.win?`${name} crossed the centreline`:`Crossed the centreline — ${v.dq?"pedalling it":"disqualified"}; the round goes the other way`;
    case "dnf":return v.win?`${name} broke — a single, and you made a clean pass`:`Didn't make it to the stripe — ${name} takes the round`;
    case "dnf2":return v.win?"Neither car finished — you got further":"Neither car finished — they got further";
    case "bo":return v.win?`${name} broke out by ${m} (ran ${B.et.toFixed(3)} on a ${B.dial.toFixed(2)})`:`Broke out by ${m} — ran ${A.et.toFixed(3)} on a ${A.dial.toFixed(2)} dial`;
    case "bo2":return v.win?`Both broke out — yours was smaller by ${m}`:`Both broke out — theirs was smaller by ${m}`;
    default:return br?`${v.win?"Won":"Lost"} on the package by ${m} — RT ${A.rt.toFixed(3)}, ${(A.et-A.dial>=0?"+":"")+(A.et-A.dial).toFixed(3)} on the dial vs ${B.rt.toFixed(3)}, ${(B.et-B.dial>=0?"+":"")+(B.et-B.dial).toFixed(3)}`
      :v.win?(v.holeshot?`Holeshot win by ${m} — they ran ${B.et.toFixed(3)}, quicker than your ${A.et.toFixed(3)}, but your ${A.rt.toFixed(3)} light beat their ${B.rt.toFixed(3)}`:`Won by ${m} to the stripe`)
      :(B.et>A.et?`Holeshot by ${name} — you were quicker on the clock but their ${B.rt.toFixed(3)} light beat your ${A.rt.toFixed(3)}; lost by ${m}`:`Lost by ${m} to the stripe`);}}

function rnAfterPass(r,failed){const N=rnLive(),n=DR.night;if(!N||!n||n.stage!==N.stage)return;const st=DR.d.st,R=DR.race,rv=N.field[n.opp-1];
  if(n.verdict==null)n.verdict=rnJudgePass(n,st);const v=n.verdict,bf=career()&&r.et!=null&&r.mph>150&&!r.chute;
  const p={stage:N.stage,rt:R.rt0,et:failed?null:r.et,mph:failed?null:r.mph,sixty:r.sixty?r.sixty.t:null,spin:r.spinTime,shake:+(st.shakeT||0).toFixed(2),foul:!!R.foul,dq:v.dq,dial:n.dialP,
    tune:{launch:DR.veh.launchRpm,first:DR.veh.first,final:DR.veh.final,psi:DR.veh.tyrePsi||null,shocks:DR.veh.shocks||"medium"}};
  N.passes.push(p);N.last=p;const br=N.fmt==="bracket",opName=rv.name;let text,win=null,out=failed||bf;
  if(N.stage<2){N.q[N.stage][0]=p;for(let i=1;i<8;i++)N.q[N.stage][i]=rnRivalAt(N,N.stage,i);
    text=failed?"Broke on the qualifying pass — out of the night":bf?"Black-flagged at tech — no parachute over 150 mph":`${p.et!=null?p.et.toFixed(3)+" @ "+Math.round(p.mph):"no time"}${br?"":" — "+(p.et!=null?"it counts toward your seed":"keep the other run")}`;
    N.hist.push({stage:N.stage,label:n.label,opp:n.opp,p,o:n.op,text});
    if(!out&&!br&&p.et!=null)n.seed=rnSeeds(N).indexOf(0)+1;
    if(out){rnFinish(N,9);}
    else if(++N.stage===2){N.seeds=rnSeeds(N);if(br)N.dial=rnSuggest(N);N.rounds=[rnPairs(N.seeds).map(([a,b])=>({a,b,win:null}))];rnResolve(N,0);}}
  else{const ri=N.stage-2,m=N.rounds[ri].find(x=>x.a===0||x.b===0);win=!out&&v.win;if(out&&!v.win)win=false;
    text=failed?`Broke — ${opName} takes the round`:bf?"Black-flagged at tech — no parachute over 150 mph":rnLabelWhy(v,opName,br);
    const pp=m.a===0?"pa":"pb",po=m.a===0?"pb":"pa";m[pp]=p;m[po]=n.op;m.win=win?0:n.opp;m.why=v.why;m.margin=v.margin;m.text=text;
    N.hist.push({stage:N.stage,label:n.label,opp:n.opp,p,o:n.op,win,text});
    if(win)N.won++;
    if(!win||out){for(let k=ri;k<3;k++){rnResolve(N,k);if(k<2&&!N.rounds[k+1])N.rounds[k+1]=rnNextPairs(N.rounds[k]);}rnFinish(N,ri===0?5:ri===1?3:2);}
    else if(ri===2)rnFinish(N,1);
    else{N.stage++;N.rounds[ri+1]=rnNextPairs(N.rounds[ri]);rnResolve(N,ri+1);if(br)N.dial=N.dial||rnSuggest(N);}}
  r.night={fmt:N.fmt,stage:p.stage,seed:n.seed||null,label:n.label,opp:opName,car:rv.car,win,text,dialP:n.dialP,dialO:n.dialO,oppRt:n.op.rt,oppEt:n.op.et,oppMph:n.op.mph,oppBroke:!!n.op.broke,place:N.done?N.place:null};
  if(r.race){r.race.won=win===true;if(v.margin!=null)r.race.margin=win?v.margin:-v.margin;}
  rnSetN(N);const msg=N.done?`${RN_PLACE[N.place].toUpperCase()}${N.paid?" · "+fmt$(N.paid):""}`:p.stage<2?`${n.label} · ${p.et!=null?p.et.toFixed(3):"NO TIME"}`:`${win?"WON":"OUT"} · ${n.label}`;
  setTimeout(()=>{if(r.pb)setTimeout(()=>toast(msg),2800);else toast(msg);},0);}
function rnFinish(N,place){if(N.done)return;N.done=true;N.place=place;N.out=place!==1;
  const rep=N.won+(place===1?2:0)+(N.fmt==="elim"&&N.seeds&&N.seeds[0]===0?1:0),paid=Math.round(N.purse*RN_PAY[place]/50)*50;N.paid=paid;N.rep=rep;
  const best=(N.passes||[]).filter(p=>p.et!=null).reduce((a,p)=>a&&a.et<=p.et?a:p,null);N.best=best?{et:best.et,mph:best.mph}:null;
  const R=recs();R.nightsRun=(R.nightsRun||0)+1;if(place===1)R.nightsWon=(R.nightsWon||0)+1;if(N.quick){R.brRun=(R.brRun||0)+1;if(place===1)R.brWon=(R.brWon||0)+1;}if(!(R.bestFinish<=place))R.bestFinish=place;
  const cls=SIM.AERO[N.body].n,last=N.hist[N.hist.length-1];
  if(career()){C().cash+=paid;C().rep+=rep;logEvent(`Race night · ${cls} ${N.fmt==="bracket"?"bracket":"heads-up"}: ${place===1?"WON — beat "+(rnPart(N,last.opp).name)+" in the final":(N.left?"left the night":RN_PLACE[place].toLowerCase()+(last&&last.text?", "+last.text.split(" — ")[0].toLowerCase():""))}${best?", best "+best.et.toFixed(2):""} — purse ${fmt$(paid)}${rep?", +"+rep+" rep":""}`,place<=2?"good":paid>0?"":"bad");spEvent("night",{win:place===1,finish:place>1&&place<=3,noCount:!!N.left&&place===9});hud();checkGoals();}}
function rnLeave(){const N=rnLive();if(!N||testing)return;if(!confirm(N.stage<2?"Leave the night? Your entry is gone and you go home without a seed.":"Leave the night? You forfeit this round and take the purse for going out here."))return;
  if(N.stage>=2){const ri=N.stage-2,m=N.rounds[ri].find(x=>x.a===0||x.b===0);m.win=m.a===0?m.b:m.a;m.why="left";m.text="Didn't come to the line";N.hist.push({stage:N.stage,label:rnStageName(N,N.stage),opp:m.win,win:false,text:"Left the night — forfeit"});
    N.left=true;for(let k=ri;k<3;k++){rnResolve(N,k);if(k<2&&!N.rounds[k+1])N.rounds[k+1]=rnNextPairs(N.rounds[k]);}rnFinish(N,ri===0?5:ri===1?3:2);}
  else{N.left=true;N.hist.push({stage:N.stage,label:rnStageName(N,N.stage),text:"Left the night"});rnFinish(N,9);}
  rnSetN(N);save();renderTest();toast("Loaded up and went home");}
function rnRunBtn(){const N=rnCur(),b=$("runTest");if(testing)return;
  if(!N){if(RN_FMT[S.env.dragFmt]){b.textContent=S.env.dragQuick?`Enter bracket night${career()?" · entry":""}`:`Enter the night · ${RN_FMT[S.env.dragFmt].toLowerCase()}${career()?" · entry":""}`;$("dynoHint").innerHTML=`<b>${S.env.dragQuick?"Bracket night":"Race night"}</b> · ${career()?"the entry is charged when you go in; ":""}${S.env.dragQuick?"straight to round one, no time trials; up to three rounds.":`two ${S.env.dragFmt==="bracket"?"time trials":"qualifying passes"}, then up to three rounds.`} Space or the big button drives every pass, same as a single run.`;}return;}
  if(N.done){b.textContent="Close the night";$("dynoHint").innerHTML="";return;}
  const i=rnOppIdx(N),fb=fuelBill();b.textContent=`Stage · ${rnStageName(N,N.stage).toLowerCase().replace(/^./,c=>c.toUpperCase())} vs ${N.field[i-1].name.split(" ")[0]}${career()&&fb?" · fuel "+fmt$(fb):""}`;
  $("dynoHint").innerHTML=N.fmt==="bracket"?`<b>Bracket</b> · your dial ${N.stage>=2?N.dial.toFixed(2):"— set after the time trials"}. Leave on the green of <i>your</i> tree; a red light loses outright.`:`<b>Heads-up</b> · first to the stripe. Your reaction time counts — a good light is under 0.100.`;}
function rnHud(st){const n=DR.night,R=DR.race;if(!n)return;const L=$("dragLive");let s=`${n.label} · vs ${esc(R.name)}`;
  if(n.dialP!=null)s+=` · dial ${n.dialP.toFixed(2)} vs ${n.dialO.toFixed(2)}`;
  if(st.phase==="staged"&&R.hcP!=null&&R.otree0==null)s+=R.hcP>0?` · you go ${R.hcP.toFixed(2)} s after them`:R.hcO>0?` · ${R.hcO.toFixed(2)} s head start`:"";
  if(n.verdict&&n.stage>=2)s+=` · <b style="color:${n.verdict.win?"var(--good)":"var(--crit)"}">${n.verdict.win?"WIN":"LOSS"}</b>`;
  if(DR.hudOn)L.insertAdjacentHTML("afterbegin",`<div class="peak rnhud" style="grid-column:1/-1;padding:6px 10px"><span style="margin:0">${s}</span></div>`);
  if(n.cheer&&st.phase==="shutdown"&&ENGINE_VIS.stripPb().shot==="crowd")dragBtnText("WON THE NIGHT","tap to go back to the car");}
function rnTuneSet(k,v,m){v=Math.min(m.hi,Math.max(m.lo,v));
  if(k==="launch"){v=Math.round(v/100)*100;if(SIM.launchTech(S.cfg).launchCtl!=="none")S.cfg.twoStepRpm=v;else S.env.launchRpm=v;}
  else if(k==="psi")S.env.tyrePsi=+v.toFixed(1);else S.env[k]=+v.toFixed(2);}
$("envBox").addEventListener("input",e=>{const r=e.target,k=r.dataset&&r.dataset.rnr,N=rnCur();if(!k||!N||N.done||testing)return;
  rnTuneSet(k,parseFloat(r.value),rnTuneLim(N,k));const m=rnTuneLim(N,k),o=$("rnv-"+k);
  if(o)o.textContent=k==="launch"?m.v.toLocaleString():k==="psi"?m.v.toFixed(1)+" psi":m.v.toFixed(2)+":1";});
$("envBox").addEventListener("click",e=>{const b=e.target.closest("[data-rn]");if(!b)return;const a=b.dataset.rn,N=rnCur();
  if(a==="done"){rnSetN(null);save();renderTest();return;}
  if(a==="leave"){rnLeave();return;}
  if(!N||N.done||testing)return;
  if(a==="tune"){const k=b.dataset.k,m=rnTuneLim(N,k);rnTuneSet(k,m.v+m.step*+b.dataset.d,m);
    buzz(3);}
  else if(a==="shock"){S.env.shocks=b.dataset.k;}
  else if(a==="dial"){N.dial=+(N.dial+0.01*+b.dataset.d).toFixed(2);rnSetN(N);}
  else if(a==="dialsug"){N.dial=rnSuggest(N);rnSetN(N);}
  else if(a==="freshen"){const c=rnFreshCost(quick);if(!career())return;if(C().cash<c){toast("Not enough cash for a freshen");return;}C().cash-=c;C().wear[hKey(cfgHash(S.cfg))]=0;logEvent(`Freshened ${engineName()} between rounds — ${fmt$(c)}`);hud();toast("Rings, bearings and a hone — like new");}
  save();const sc=$("panel").scrollTop;renderEnv();$("panel").scrollTop=sc;});
async function shareSlip(l){try{await document.fonts.ready;}catch(e){}const c=slipCanvas(l);
  const blob=await new Promise(r=>c.toBlob(r,"image/png"));

  const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
  if(dl){try{await dl.save({filename:"timing-slip.png",data:blob});toast("Slip saved");}catch(e){if(e&&e.code!=="declined")toast("Couldn't save the slip here");}return;}
  const file=new File([blob],"timing-slip.png",{type:"image/png"});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"Timing slip"});return;}catch(e){}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="timing-slip.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}




function pullRunBtn(){if(testing)return;const b=$("runTest");if(PO)b.textContent="Hook up · PULL-OFF · sled +15%";else if(pullFmt()==="series"){const s=pullSerPeek(S.env.pullCls);b.textContent=b.textContent.replace("truck pull",`series round ${s.round+1} of ${PULL_SER_N}`);}}
function pullBtnText(t,sub){const b=$("pullBtn");const k=t+"|"+(sub||"");if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=t+(sub?`<small style="display:block;font-size:12px;letter-spacing:.5px;opacity:.75;margin-top:2px">${sub}</small>`:"");}
function pullBreak(kind){PR.failed=true;PR.failKind=kind;if(kind==="driveline"&&PR.p&&PR.p.st&&PR.p.st.dtMsg)toast(PR.p.st.dtMsg.toUpperCase()+" · the engine is fine");run.fail=true;run.failKind=FAIL_VISUAL[kind]||(kind==="turbo"?"turbo":kind==="piston"?"knock":"rod");failFlash();}
function pullStart(){
  $("app").classList.add("onstrip");
  const k=pullEnvFix(),env=stdEnv(wxEnv("pull_sled"));const res=SIM.dragPrep(S.cfg,env);
  const wi=wearInfo(res);if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=res.torque.map(t=>t*f);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t*f);res.power=res.power.map(t=>t*f);res.peakTq*=f;res.peakHp*=f;res.wornBy=Math.round((1-f)*100);}
  const snap=testSnap(),hk=hKey(snap.h),veh=pullVeh(k),fseed=PO?PO.fseed:pullSeed(k);if(career()&&!PO&&pullFmt()==="night")(C().pullWk=C().pullWk||{})[k]=C().week;veh.seed=career()?(fseed+7919*(C().pullHooks=(C().pullHooks||0)+1))>>>0:Math.floor(Math.random()*1e9);
  if(wi&&wi.w>=1)veh.wornAt=2+Math.random()*4;
  const ev=PO?{fmt:PO.fmt,field:PO.field,track:poTrack(),draw:null,n:PO.field.length+1}:pullEvent(k,fseed,true);
  if(ev.track)veh.track=ev.track;if(PO)veh.sledK=1.15;
  const ra=SIM.pullRunaway?SIM.pullRunaway(res,snap.cfg,wi?wi.w:0):{p:0};if(ra.p>0)veh.runaway={p:ra.p};if(window.PULL_FORCE_RA===false)delete veh.runaway;else if(window.PULL_FORCE_RA!=null)veh.runaway={p:1,at:+window.PULL_FORCE_RA};
  const p=SIM.pullRun(res,veh),field=ev.field;
  PR={p,res,env,veh,k,hk,field,fseed,snap,ev,fmt:ev.fmt,po:!!PO,trk:ev.track,last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,lead:Math.max(...field.map(f=>f.ft)),kind:SIM.PULL_CLASSES[k].veh.kind};
  if(S.env.pullDrive==="auto"){PR.auto=true;PR.drv=SIM.pullDriver(veh.seed);PR.goAt=performance.now()+900;}
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("pullCtl").style.display="";$("pullBtn").dataset.k="";if(PR.auto)pullBtnText("AUTO","hooked up — tap to drive it yourself");else pullBtnText("HOLD TO PULL","let go to ease off — keep the slip in the green");$("pullBtn").disabled=false;
  $("testProg").classList.remove("done");sfx("start");pullHud(p.st);

  scrollCtlIntoView("pullCtl");
  const step=()=>{if(!PR||PR.finished)return;const now=performance.now();const dt=Math.min(0.25,(now-PR.last)/1000);PR.last=now;
    let st=p.st;
    if(!PR.auto)st=p.step(dt,PR.down&&!PR.failed?1:0);
    else if(st.phase==="stage"&&now<PR.goAt)st=p.step(dt,0);
    else{let left=dt;while(left>1e-9&&!st.done&&PR.auto){const h=Math.min(0.02,left);left-=h;if(PR.drv.kill(st))pullKill();st=p.step(h,PR.failed?0:PR.drv.foot(st));}
      if(left>1e-9&&!st.done)st=p.step(left,PR.down&&!PR.failed?1:0);}
    if(st.broke&&!PR.failed)pullBreak(st.broke);
    if(st.raOn&&!PR.raSeen&&!st.killed&&!st.done&&!PR.failed){PR.raSeen=true;sfx("runaway");buzz([120,60,120,60,120]);
      pullHud(st,true);const pn=$("panel"),kb=$("killBtn").getBoundingClientRect(),pr=pn.getBoundingClientRect(),bot=Math.min(pr.bottom,tabsTop())-8;if(kb.bottom>bot||kb.top<pr.top)pn.scrollTop+=kb.bottom>bot?kb.bottom-bot:kb.top-pr.top-4;}
    if(st.done&&PR.doneAt==null){PR.doneAt=now;if(st.full&&!PR.failed){winFlash();buzz([30,40,30,40,90]);}else buzz([40]);}
    if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:true,phase:st.phase,x:st.x,v:st.v,boxFrac:st.boxFrac,slip:st.slip,hop:st.hop,smoke:st.smoke||0,rpm:PR.failed||PR.killed?run.rpm:st.rpm,vehicle:PR.kind,full:st.full,night:!!S.night,cls:k,distFt:st.x*3.28084,
      dt,throttle:st.foot,boost:st.boost,sweet:st.sweet,failed:PR.failed,failKind:PR.failed?run.failKind:null,hitch:veh.hitch,ballast:veh.ballast,tyre:veh.tyre,hp:PR.res&&PR.res.peakHp||0,track:PR.trk||undefined,runaway:st.raOn&&!st.killed&&!PR.failed?Math.max(0.2,st.ra):0,killed:!!st.killed});
    pullHud(st);
    run.on=true;
    if(PR.failed||PR.killed)run.rpm=Math.max(0,run.rpm-380);else if(st.done)run.rpm+=(veh.idle-run.rpm)*Math.min(1,dt*3);else run.rpm=st.rpm;
    run.load=PR.failed||st.done?0:st.foot;
    $("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*st.x/SIM.PULL_FULL)+"%";
    const hold=st.full?2600:1800;
    if(!st.done||(now-PR.doneAt<hold&&!PR.skip)||(PR.failed&&run.rpm>0&&!PR.skip))requestAnimationFrame(step);else pullFinish();};
  requestAnimationFrame(step);
}

function pullHud(st,force){if(!PR||!hudDue(PR,st,force))return;const ft=st.x*3.28084,sw=st.sweet,lo=Math.round(sw[0]*100),hi=Math.round(sw[1]*100),sp=Math.round(st.slip*100);
  const stat=PR.failed?"broke":st.full?"full":"";
  const say=PR.failed?(PR.failKind==="runaway"?"GRENADED":"BROKE"):st.killed?(st.done?"killed":"KILLED — rolling"):st.raOn?"RUNAWAY":st.full?"FULL PULL":st.done?(st.stopWhy==="spun"?"spun out":st.stopWhy==="lifted"?"lifted":"stopped"):st.phase==="stage"?"hooked to the sled":Math.round(st.v*2.237)+" mph";
  const marks=PR.field.map(f=>`<i class="mk${f.ft===PR.lead?" lead":""}" style="left:${Math.min(99.5,f.ft/3)}%"></i>`).join("");
  const bT=PR.res.boostTarget||0;
  const raOn=st.raOn&&!st.killed&&!st.done&&!PR.failed,rl=PR.veh.redline;
  $("pullLive").innerHTML=`${PR.po?`<div class="ph pobanner"><b>PULL-OFF</b>the sled is heavier — +15% on the box</div>`:""}${raOn?`<div class="ph rawarn"><div class="ph-lbl" style="margin-top:0"><span><b>RUNAWAY</b> · ${Math.round(st.rpm/10)*10} rpm</span><span>redline ${rl}</span></div><div class="ph-bar"><i class="fill ra" style="width:${Math.min(100,Math.round(100*(st.rpm-rl*0.8)/(rl*0.75)))}%"></i><i class="mk lead" style="left:${Math.round(100*0.2/0.75)}%"></i></div><div class="ph-lbl"><span>pedal does nothing — hit KILL${document.documentElement.classList.contains("desk")?" (K)":""}</span><span><b>${Math.max(0,st.raWin-st.raT).toFixed(1)} s</b></span></div></div>`:""}<div class="ph"><div class="ph-top ${stat}"><b>${ft.toFixed(1)}<i>ft</i></b><span>${say}${st.phase!=="stage"&&!st.done?"<br>"+st.t.toFixed(1)+" s":""}</span></div>
    <div class="ph-bar"><i class="fill" style="width:${Math.min(100,ft/3)}%"></i>${marks}</div><div class="ph-lbl"><span>0</span><span>leader <b>${PR.lead>=300?"FULL":PR.lead.toFixed(1)+" ft"}</b></span><span>300 ft</span></div>${PR.trk?`<div class="ph-lbl"><span>Track <b>${pullTrkName(PR.trk)}</b></span><span>${PR.po?"re-worked":"draw "+ordN((PR.ev.draw||0)+1)+" of "+PR.ev.n}</span></div>`:""}</div>
    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheel slip <b>${sp}%</b></span><span>sweet ${lo}–${hi}%</span></div>
    <div class="ph-bar"><i class="sw" style="left:${lo}%;width:${hi-lo}%"></i><i class="nd ${st.slip>sw[1]+0.1?"hot":st.slip>=sw[0]&&st.slip<=sw[1]+0.02?"ok":""}" style="left:${Math.min(99,sp)}%"></i>${PR.auto?`<i class="pd" style="width:${Math.round(st.foot*100)}%"></i>`:""}</div>${PR.auto?`<div class="ph-lbl"><span>Auto · pedal <b>${Math.round(st.foot*100)}%</b></span><span>${st.raOn&&!st.killed&&!st.done?"going for KILL":st.done?"":st.slip>sw[1]+0.03?"backing off":st.slip<sw[0]?"leaning in":"holding it"}</span></div>`:""}
    <div class="ph-lbl"><span>Sled box <b>${Math.round(st.boxFrac*100)}%</b> to the pan</span><span>${st.hop>0.3?`<b style="color:var(--warn)">HOPPING</b>`:st.lift>0.85?`<b style="color:var(--warn)">front light</b>`:""}</span></div>
    <div class="ph-bar"><i class="fill" style="width:${Math.round(st.boxFrac*100)}%"></i></div></div>
    <div class="ph-row"><div class="peak"><b>${Math.round(st.rpm/10)*10}</b><span>rpm</span></div><div class="peak"><b>${bT>0?bv(st.boost):"—"}<i>${bT>0?pU():""}</i></b><span>boost</span></div><div class="peak"><b style="color:${st.egt>900?"var(--crit)":st.egt>780?"var(--warn)":""}">${Math.round(st.egt)}<i>°C</i></b><span>EGT</span></div></div>`;
  const kb=$("killBtn");if(kb.style.display!==(raOn?"":"none"))kb.style.display=raOn?"":"none";
  if(PR.failed)pullBtnText(PR.failKind==="runaway"?"GRENADED · DQ":PR.failKind==="turbo"?"TURBO GONE":PR.failKind==="piston"?"MELTED A PISTON":"BROKE","tap to skip");
  else if(st.killed)pullBtnText(st.done?`KILLED · ${ft.toFixed(1)} FT`:"KILLED","good kill — tap to skip");
  else if(raOn)pullBtnText("RUNAWAY","the pedal does nothing — hit the kill switch");
  else if(st.done)pullBtnText(st.full?"FULL PULL!":`${ft.toFixed(1)} FT`,"tap to skip");
  else if(PR.auto)pullBtnText("AUTO",st.phase==="stage"?"hooked up — tap to drive it yourself":"auto driver on it — tap to take over");
  else if(st.phase==="stage")pullBtnText("HOLD TO PULL","let go to ease off — keep the slip in the green");
  else if(PR.down)pullBtnText(st.slip>sw[1]+0.1?"SPINNING — EASE OFF":"ON IT",st.slip>sw[1]+0.1?"let go a moment, then back on":"hold the slip in the green");
  else pullBtnText("EASED OFF","hold to get back on it");}
function pullPress(){if(!PR||PR.finished)return;const st=PR.p.st;if(st.done||PR.failed){pullSkip();return;}if(PR.auto){PR.auto=false;PR.took=st.phase==="stage"?0:st.x*3.28084;toast(st.raOn&&!st.killed?"You have it — hit KILL":"You have it — hold to pull");}PR.down=true;if(st.phase==="stage")buzz([20]);}
function pullRelease(){if(!PR)return;PR.down=false;}

function pullKill(){if(!PR||PR.finished||!PR.p)return false;const st=PR.p.st;if(!st.raOn||st.killed||st.done||PR.failed||!PR.p.kill())return false;
  PR.killed=true;run.rpm=0;run.load=0;sfx("kill");buzz([90]);screenFlash("rgba(240,236,226,.3)",160);pullHud(st,true);return true;}
function pullRedraw(){const l=lastForChart();if(S.env.testType==="pull_sled"&&l&&l.pull)drawPullTrace(l.pull);}
function pullSkip(){if(!PR||PR.finished)return;if(ENGINE_VIS.pullSkip)ENGINE_VIS.pullSkip();PR.skip=true;}
function pullFinish(){
  if(!PR||PR.finished)return;PR.finished=true;const {p,res,env,k,snap}=PR;const r=p.result();if(PR.drv)r.auto=PR.took!=null?{took:Math.round(PR.took*10)/10}:{};const failed=PR.failed;const C0=SIM.PULL_CLASSES[k];const same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:false});$("app").classList.remove("onstrip");}},2200);
  testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$("pullCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);

  const isPO=!!PR.po,P0=PO,fulls=PR.field.filter(f=>f.full);
  if(!isPO&&r.full&&!failed&&fulls.length){const rr=pullRand(PR.fseed+99);fulls.forEach(f=>{f.po=Math.round((232+rr()*58)*10)/10;});
    PO={k,r1:r,res,env,field:PR.field,fseed:PR.fseed,ev:PR.ev,fmt:PR.fmt,veh:PR.veh,hash:PR.snap.h,snap:PR.snap,hk:PR.hk,n:fulls.length};}
  else if(isPO)PO=null;
  const ctx={k,res,env,field:isPO?P0.field:PR.field,isPO,first:isPO?P0.r1:r,po:isPO?(failed?0:r.distFt):null,failed,failKind:PR.failKind,fmt:PR.fmt,ev:PR.ev,veh:PR.veh,fseed:PR.fseed,pending:!!PO&&!isPO,snap:PR.snap,hk:PR.hk};
  if(typeof crowdAfter==="function")crowdAfter("pull",{broke:failed,full:r.full&&!failed});
  PR.p=null;pullSettle(r,ctx);
}
$("killBtn").addEventListener("pointerdown",e=>{e.preventDefault();pullKill();});
$("killBtn").addEventListener("click",()=>pullKill());
(()=>{const b=$("pullBtn");
  holdBtn(b,()=>PR,pullPress,pullRelease,r=>{if(!r.p)return;if(r.p.st.done||r.failed)pullSkip();});})();

function bogBtnText(t,sub){const b=$("bogBtn");const k=t+"|"+(sub||"");if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=t+(sub?`<small style="display:block;font-size:12px;letter-spacing:.5px;opacity:.75;margin-top:2px">${sub}</small>`:"");}
function bogBreak(kind){BR.failed=true;BR.failKind=kind;run.fail=true;run.failKind=FAIL_VISUAL[kind]||(kind==="turbo"?"turbo":kind==="piston"?"knock":"rod");failFlash();}
function bogStart(){
  $("app").classList.add("onstrip");
  const k=bogEnvFix(),env=stdEnv();const res=SIM.bogPrep(S.cfg,env);
  const wi=wearInfo(res);if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=res.torque.map(t=>t*f);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t*f);res.power=res.power.map(t=>t*f);res.peakTq*=f;res.peakHp*=f;res.wornBy=Math.round((1-f)*100);}
  const snap=testSnap(),hk=hKey(snap.h),veh=bogVeh(k),seed=bogSeed(k),night=bogNight(seed),field=bogField(k,seed);
  if(career())(C().bogWk=C().bogWk||{})[k]=C().week;
  veh.seed=career()?(seed+7919*(C().bogRuns=(C().bogRuns||0)+1))>>>0:Math.floor(Math.random()*1e9);veh.night=night;if(wi&&wi.w>=1)veh.wornAt=1.5+Math.random()*4;
  const p=SIM.bogRun(res,veh),C0=SIM.BOG_CLASSES[k],pitK=C0.veh.pitK||1;
  const lead=field.slice().sort(bogCmp)[0];
  BR={p,res,env,veh,k,hk,snap,seed,night,field,lead,pitK,pit:{seed:night.seed,len:night.len,cons:night.cons,depth:night.depth,hz:night.hz,pitK},auto:S.env.bogDrive==="auto",last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,slaps:0,hz:0,slapT:0,color:BOG_COLORS[k]};
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("bogCtl").style.display="";$("bogBtn").dataset.k="";$("bogBtn").disabled=false;
  bogBtnText(BR.auto?"START THE RUN":"HOLD TO DRIVE",BR.auto?"the driver takes it from here":"hold for throttle · let go to feather the wheelspin");
  $("testProg").classList.remove("done");sfx("start");bogHud(p.st);
  scrollCtlIntoView("bogCtl");
  const step=()=>{if(!BR||BR.finished)return;const now=performance.now();const dt=Math.min(0.25,(now-BR.last)/1000);BR.last=now;const st=p.st;
    let left=dt;while(left>1e-6&&!st.done){const d=Math.min(0.02,left);left-=d;p.step(d,bogThr(st));}
    if(st.broke&&!BR.failed)bogBreak(st.broke);
    if(st.done&&BR.doneAt==null){BR.doneAt=now;if(st.cleared&&!BR.failed){winFlash();buzz([30,40,30,40,90]);}else buzz([40]);}

    let slap=0;if(st.phase==="pit"&&BR.ph!=="pit")slap=1;if(st.hzHit.length>BR.hz){BR.hz=st.hzHit.length;slap=Math.max(slap,0.8);}if(st.slaps>BR.slaps){BR.slaps=st.slaps;slap=Math.max(slap,0.9);}
    if(slap&&typeof foley==="function")foley("mud",{gain:0.6+0.4*slap});
    if(slap)sfx("mudslap");else if(st.phase==="pit"&&!st.done&&st.slip>0.2&&now-BR.slapT>Math.max(140,520-600*st.slip)){BR.slapT=now;sfx("mudslap");}
    BR.ph=st.phase;
    const x=Math.max(-50,st.x),dF=SIM.bogDepth(BR.night,x)*BR.pitK,dR=SIM.bogDepth(BR.night,x-3.6)*BR.pitK;
    if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:true,phase:st.phase,x:st.x,v:st.v,wspd:st.w*SIM.BOG_CLASSES[k].veh.tyreDia*0.0254/2,slip:st.slip,sink:st.sink,y:st.y,vy:st.vy,dFront:dF,dRear:dR,rpm:BR.failed?run.rpm:st.rpm,throttle:st.foot,
      smoke:BR.res.diesel?Math.min(1,(BR.res.smoke||0)/60):0.1,cls:k,tyre:veh.tyre,color:BR.color,night:!!S.night,len:BR.night.len,cons:BR.night.cons,pit:BR.pit,mudKg:st.mudKg,pack:st.pack,slap,cleared:st.cleared,failed:BR.failed,belly:st.belly,dig:st.dig,why:st.stopWhy,rw:SIM.BOG_CLASSES[k].veh.tyreDia*0.0254/2,dt});
    bogHud(st);
    run.on=true;
    if(BR.failed)run.rpm=Math.max(0,run.rpm-380);else if(st.done||st.stalled)run.rpm=st.stalled?Math.max(0,run.rpm-260):run.rpm+(veh.idle-run.rpm)*Math.min(1,dt*3);else run.rpm=st.rpm;
    run.load=BR.failed||st.done?0:st.foot;
    $("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*Math.max(0,st.x)/BR.night.len)+"%";
    const hold=st.cleared?2400:1800;
    if(!st.done||(now-BR.doneAt<hold&&!BR.skip)||(BR.failed&&run.rpm>0&&!BR.skip))requestAnimationFrame(step);else bogFinish();};
  requestAnimationFrame(step);
}

function bogThr(st){if(!BR.auto)return BR.down&&!BR.failed?1:0;if(st.phase==="stage")return BR.go?1:0;return BR.failed?0:BR.p.auto(1);}

function bogHud(st,force){if(!BR||!hudDue(BR,st,force))return;const L=BR.night.len,x=Math.max(0,st.x),pc=v=>Math.min(100,100*v/L);
  const stat=BR.failed?"broke":st.cleared?"full":"";
  const say=BR.failed?"BROKE":st.cleared?"THROUGH!":st.done?({stalled:"stalled",highcentre:"high-centred",dug:"dug in",bogged:"bogged down",packed:"packed up",lifted:"lifted"}[st.stopWhy]||"stuck"):st.phase==="stage"?"at the line":st.phase==="runup"?`${Math.round(-st.x)} m to the mud`:Math.round(st.v*2.237)+" mph";
  const pitT=st.tPit!=null?(st.cleared?st.tOut:st.t)-st.tPit:0,big=st.cleared?`${pitT.toFixed(2)}<i>s</i>`:`${x.toFixed(1)}<i>m</i>`;
  const marks=BR.field.map(f=>`<i class="mk${f===BR.lead?" lead":""}" style="left:${Math.min(99.5,pc(f.cleared?L:f.m))}%"></i>`).join("");
  const sw=st.sweet,sp=Math.round(st.slip*100),dg=Math.round(BR.p.digS*100),band=st.bogBand,rl=BR.veh.redline,rpmP=Math.min(100,Math.round(100*st.rpm/(rl*1.05))),bandP=Math.round(100*band[1]/(rl*1.05));
  const d=st.phase==="pit"?st.depth:0,lead=BR.lead;
  $("bogLive").innerHTML=`<div class="ph"><div class="ph-top ${stat}"><b>${big}</b><span>${say}${st.phase==="pit"&&!st.done?"<br>"+pitT.toFixed(1)+" s in the mud":""}</span></div>
    <div class="ph-bar"><i class="fill" style="width:${pc(x)}%"></i>${marks}</div><div class="ph-lbl"><span>0</span><span>leader <b>${lead?bogScore(lead):"—"}</b></span><span>${L} m</span></div>
    <div class="ph-lbl"><span>Mud <b>${esc(BR.night.name)}</b></span><span>${st.phase==="pit"?`depth <b>${Math.round(d*100)} cm</b>`:`${SIM.BOG_CLASSES[BR.k].n}`}</span></div></div>
    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheelspin <b>${sp}%</b></span><span>${st.pack>0.5?`<b style="color:var(--warn)">LUGS PACKED</b>`:st.dig>0.4?`<b style="color:var(--crit)">DIGGING</b>`:st.belly>0.3?`<b style="color:var(--crit)">ON THE FRAME</b>`:st.air?`<b style="color:var(--info)">AIRBORNE</b>`:`dig past ${dg}%`}</span></div>
    <div class="ph-bar"><i class="sw" style="left:${Math.round(sw[0]*100)}%;width:${Math.round((sw[1]-sw[0])*100)}%"></i><i class="mk" style="left:${dg}%"></i><i class="nd ${st.slip>BR.p.digS?"hot":st.slip>=sw[0]&&st.slip<=sw[1]+0.06?"ok":""}" style="left:${Math.min(99,sp)}%"></i></div>
    <div class="ph-lbl"><span>rpm <b style="color:${st.phase==="pit"&&st.rpm<band[1]?"var(--crit)":""}">${Math.round(st.rpm/10)*10}</b></span><span>${st.stalled?`<b style="color:var(--crit)">STALLED</b>`:st.phase==="pit"&&st.rpm<band[1]?`<b style="color:var(--warn)">BOGGING</b>`:`bog under ${band[1].toLocaleString()}`}</span></div>
    <div class="ph-bar"><i class="zone" style="left:0;width:${bandP}%"></i><i class="fill" style="width:${rpmP}%"></i></div></div>
    <div class="ph-row"><div class="peak"><b>${Math.round(st.v*2.237)}</b><span>mph</span></div><div class="peak"><b style="color:${st.cool>118?"var(--crit)":st.cool>108?"var(--warn)":""}">${Math.round(st.cool)}<i>°C</i></b><span>water</span></div><div class="peak"><b style="color:${st.egt>900?"var(--crit)":st.egt>800?"var(--warn)":""}">${Math.round(st.egt)}<i>°C</i></b><span>EGT</span></div></div>`;
  if(BR.failed)bogBtnText(BR.failKind==="head_lift"?"COOKED IT":BR.failKind==="turbo"?"TURBO GONE":BR.failKind==="piston"||BR.failKind==="crown_temp"?"MELTED A PISTON":"GRENADED","tap to skip");
  else if(st.done)bogBtnText(st.cleared?`THROUGH · ${pitT.toFixed(2)} S`:`${x.toFixed(1)} M`,"tap to skip");
  else if(BR.auto)bogBtnText(st.phase==="stage"?"START THE RUN":"AUTO DRIVER",st.phase==="stage"?"the driver takes it from here":"tap to skip to the result");
  else if(st.phase==="stage")bogBtnText("HOLD TO DRIVE","hold for throttle · let go to feather the wheelspin");
  else if(BR.down)bogBtnText(st.phase==="runup"?"BUILD SPEED":st.slip>BR.p.digS?"DIGGING — FEATHER":st.rpm<band[1]?"BOGGING — STAY IN IT":"IN THE MUD",st.phase==="runup"?"momentum is free":st.slip>BR.p.digS?"let go a moment, then back on":"keep the wheels turning");
  else bogBtnText("FEATHERED","hold to get back on it");}
function bogPress(){if(!BR||BR.finished)return;const st=BR.p.st;if(st.done||BR.failed){bogSkip();return;}
  if(BR.auto){if(st.phase==="stage"){BR.go=true;buzz([20]);}else bogSkip();return;}
  BR.down=true;if(st.phase==="stage")buzz([20]);}
function bogRelease(){if(!BR)return;BR.down=false;}

function bogSkip(){if(!BR||BR.finished)return;const p=BR.p,st=p.st;if(st.phase==="stage"&&!BR.auto)return;
  if(!st.done){let n=0;while(!st.done&&n++<20000)p.step(0.02,BR.auto?p.auto(1):BR.down?1:p.auto(1));if(st.broke&&!BR.failed)bogBreak(st.broke);}
  if(ENGINE_VIS.bogSkip)ENGINE_VIS.bogSkip();BR.skip=true;if(BR.doneAt==null)BR.doneAt=performance.now()-2000;}
function bogFinish(){
  if(!BR||BR.finished)return;BR.finished=true;const {p,res,env,k,snap,hk}=BR;const r=p.result();const failed=BR.failed,C0=SIM.BOG_CLASSES[k];const same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:false});$("app").classList.remove("onstrip");}},2200);
  testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$("bogCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const me={n:engineName().slice(0,26),me:true,cleared:r.cleared&&!failed,t:r.pitT,m:r.distM,broke:failed};
  const rows=BR.field.map(f=>Object.assign({},f)).concat([me]).sort(bogCmp);
  r.field=rows;r.place=rows.indexOf(me)+1;r.of=rows.length;r.clsName=C0.n;r.tier=C0.tier;r.auto=BR.auto;r.cleared=me.cleared;
  if(failed){r.broke=r.broke||BR.failKind;r.failKind=r.failKind||BR.failKind;}
  if(same)bogPb(r,failed);
  if(typeof crowdAfter==="function")crowdAfter("bog",{broke:failed,cleared:r.cleared});
  res.bog=r;res.bogFailed=failed;res.bogFailKind=failed?BR.failKind:null;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const pl=ordN(r.place)+" of "+r.of,sc=r.cleared?`THROUGH · ${r.pitT.toFixed(2)} s`:`${r.distM.toFixed(1)} m`;
  if(career()&&same){addWear(0.5+Math.min(1,r.time/25)*0.5+(r.coolPeak>115?0.4:0),hk);
    if(failed){C().cert=null;C().rep=Math.max(0,C().rep-2);logEvent(`Mud bog: ${C0.n} — ${r.broke==="head_lift"?"cooked it":r.broke==="turbo"?"turbo let go":"grenaded"} ${r.distM.toFixed(0)} m into the pit`,"bad");toast(`GRENADED IN THE MUD · ${r.distM.toFixed(0)} m`);}
    else{const purse=Math.round((BOG_PURSE[r.place-1]||0)*(BOG_PAY[C0.tier]||1)/10)*10,rep=(BOG_REP[r.place-1]||0)+(r.cleared?1:0);r.purse=purse;r.rep=rep;C().cash+=purse;C().rep+=rep;
      logEvent(`Mud bog: ${C0.n} — ${sc}, ${pl}${purse?", purse "+fmt$(purse):""}`,r.place<=3?"good":"");toast(`${sc} · ${ordN(r.place)}${purse?" · "+fmt$(purse):""}`);}
    spEvent("bog",{win:!failed&&r.place===1,finish:!failed&&r.place>1&&r.place<=3});
    hud();checkGoals();}
  else toast(failed?`GRENADED IN THE MUD · ${r.distM.toFixed(0)} m`:`${sc} · ${pl}`);
  if(!career())delete BOG_SB[Object.keys(SIM.BOG_CLASSES).indexOf(k)+1];
  achCheck({type:"bog",r,failed});
  BR.p=null;save();recompute();renderTest();
  revealVerdict();
}

function bogPb(r,failed){if(ff||failed)return;const P=recBucket("bog"),was=P[r.cls];
  const better=!was||(r.cleared&&(!was.c||r.pitT<was.t))||(!r.cleared&&!was.c&&r.distM>was.m);if(!better)return;
  P[r.cls]=Object.assign({c:!!r.cleared,t:r.cleared?r.pitT:null,m:r.distM,len:r.len},recTag());
  if(was){r.pb={was:was.c?was.t.toFixed(2)+" s":was.m.toFixed(1)+" m"};setTimeout(()=>toast(`CLASS BEST · ${r.cleared?r.pitT.toFixed(2)+" s":r.distM.toFixed(1)+" m"} (was ${r.pb.was})`),2700);}}
function bogRedraw(){const l=lastForChart();if(S.env.testType==="bog"&&l&&l.bog)drawBogTrace(l.bog);}
(()=>{const b=$("bogBtn");
  holdBtn(b,()=>BR,bogPress,bogRelease,r=>{if(!r.p)return;bogPress();setTimeout(bogRelease,60);});})();




const SU_TRY=[[1,25],[1,-25],[5,25],[5,-25],[2,25],[2,-25],[4,-3],[4,3],[6,-20],[0,20],[0,-20],[3,-15],[3,15],[6,20]],SU_TRY_HILL=9;
function suTipCands(su,n){const b=SU_F.map(f=>su&&su[f[4]]!=null?su[f[4]]:f[1]);
  return SU_TRY.slice(0,n||SU_TRY.length).map(([i,d])=>{const v=b.slice();v[i]=Math.min(SU_F[i][3],Math.max(SU_F[i][2],v[i]+d));return v[i]===b[i]?null:{i,d,v};}).filter(Boolean);}
const suTipBest=(L,min)=>{let w=null;for(const c of L)if(c.gain>=min&&(!w||c.gain>w.gain))w=c;return w?{i:w.i,d:w.d,v:w.v,gain:+w.gain.toFixed(2)}:{none:true};};
function suTipRoad(prep,opt,trk,t0){try{const L=suTipCands(opt.setup);for(const c of L)c.gain=t0-SIM.lapSim(prep,Object.assign({},opt,{setup:suOf(c.v)}),trk).time;return suTipBest(L,0.03);}catch(e){return null;}}
function suTipHill(r,prep,opt){const L=suTipCands(opt.setup,SU_TRY_HILL),pass=o=>SIM.hillPass(prep,Object.assign({},opt,{seed:5},o)).time;let t0=null,k=0;
  const step=()=>{try{if(t0==null)t0=pass({});else{const c=L[k++],t=pass({setup:suOf(c.v)});c.gain=t0!=null&&t!=null?t0-t:-1;}}catch(e){r.tip=null;return;}
    if(t0==null){r.tip=null;return;}if(k<L.length){setTimeout(step,30);return;}r.tip=suTipBest(L,0.2);const box=$("suTipBox");if(box)box.outerHTML=suTipHtml(r,true);};
  r.tip=undefined;setTimeout(step,2200);}
function roadMapDraw(cv,T,s,gs){if(!cv)return;const B=cvBox(cv),dpr=Math.min(devicePixelRatio||1,2),W=B.W,H=B.H;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const sc=Math.min((W-12)/T.size[0],(H-12)/T.size[1]),P=i=>[W/2+T.x[i]*sc,H/2-T.y[i]*sc];
  const ink=B.ink;x.lineJoin="round";x.strokeStyle=ink;x.globalAlpha=.22;x.lineWidth=5;x.beginPath();for(let i=0;i<T.N;i+=2){const p=P(i);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);}x.closePath();x.stroke();
  x.globalAlpha=.75;x.lineWidth=1.6;x.stroke();x.globalAlpha=1;
  const p0=P(0),h0=T.h[0];x.strokeStyle="#d97757";x.lineWidth=2;x.beginPath();x.moveTo(p0[0]-Math.sin(h0)*6,p0[1]-Math.cos(h0)*6);x.lineTo(p0[0]+Math.sin(h0)*6,p0[1]+Math.cos(h0)*6);x.stroke();
  if(gs!=null){const i=Math.floor(((gs/T.ds)%T.N+T.N)%T.N),p=P(i);x.fillStyle="#9fd3ff";x.globalAlpha=.8;x.beginPath();x.arc(p[0],p[1],3.5,0,7);x.fill();x.globalAlpha=1;}
  if(s!=null){const i=Math.floor(((s/T.ds)%T.N+T.N)%T.N),p=P(i);x.fillStyle="#d97757";x.beginPath();x.arc(p[0],p[1],4,0,7);x.fill();x.strokeStyle="#141413";x.lineWidth=1.2;x.stroke();}}
function roadHudInit(){const L=$("roadLive");L.innerHTML=`<div class="rdh"><div class="rd-spd"><b id="rdV">0</b><i>km/h</i></div><div class="rd-g"><b id="rdG">–</b><i>gear</i></div><div class="rd-lt"><b id="rdT">0:00.0</b><i id="rdTi">lap</i></div><canvas id="rdMap" class="rd-map"></canvas></div>
  <div class="ph-bar rd-rpm"><i class="fill" id="rdR"></i><i class="mk" style="left:${Math.round(100*(RT.redline*0.9)/(RT.redline*1.04))}%"></i></div><div class="ph-lbl" style="margin-top:4px"><span id="rdRpm">0 rpm</span><span id="rdPd"></span></div>
  <div class="rd-sec" id="rdS"></div>`;}
function roadHud(f){if(!RT)return;const v=$("rdV");if(!v)return;
  v.textContent=Math.round(f.v*3.6);$("rdG").textContent=f.g||"–";$("rdT").textContent=fmtLap(Math.max(0,f.lapT));$("rdTi").textContent=f.pre?"flying start":f.done?"lap":"lap time";
  $("rdR").style.width=Math.min(100,100*f.rpm/(RT.redline*1.04))+"%";$("rdR").style.background=f.rpm>RT.redline*0.97?"linear-gradient(90deg,rgba(238,90,94,.4),rgba(238,90,94,.9))":"";
  $("rdRpm").textContent=`${(Math.round(f.rpm/10)*10).toLocaleString("en-CA")} rpm${RT.boostT>0?` · ${bv(f.bst)} ${pU()}`:""}`;$("rdPd").innerHTML=f.brk>0.05?`<b style="color:var(--crit)">BRAKE ${Math.round(f.brk*100)}%</b>`:`throttle <b>${Math.round(f.thr*100)}%</b>${f.lim?` · <b style="color:var(--warn)">grip</b>`:""}`;
  const sec=RT.lap.sectors,cut=RT.secCut,best=RT.best&&RT.best.sec;let h="";
  for(let k=0;k<3;k++){const done=!f.pre&&f.lapT>=cut[k+1]-1e-6,t=sec[k],d=best&&done?t-best[k]:null;
    h+=`<div class="${done?"on":""}"><span>S${k+1}</span><b>${done?t.toFixed(2):k===0||(!f.pre&&f.lapT>=cut[k])?"…":"—"}</b>${d!=null?`<i class="${d<=0?"up":"dn"}">${d<=0?"−":"+"}${Math.abs(d).toFixed(2)}</i>`:""}</div>`;}
  $("rdS").innerHTML=h;roadMapDraw($("rdMap"),RT.T,f.s,RT.ghost);}
function roadBtnText(){const b=$("roadSkip");if(b)b.textContent=RT&&RT.finished?"…":"SKIP ▸▸";const s=$("roadSpd");if(s&&RT)s.textContent=RT.speed+"×";}

function roadGhostRec(L){const gd=Math.max(0.5,Math.ceil(L.time/240*2)/2),o=[gd];for(let t=0;t<L.time;t+=gd)o.push(Math.round(roadAt(L,t).s));o.push(Math.round(L.N*L.ds));return o;}
function roadGhostAt(B,t){const g=B&&B.gh;if(!Array.isArray(g)||g.length<3||!(t>=0)||t>=B.t)return null;const gd=g[0],x=t/gd,i=Math.floor(x),a=g[1+i],b=g[2+i];if(a==null)return null;return b==null?a:a+(b-a)*(x-i);}
function roadStart(){
  const env=stdEnv(wxEnv("road")),opt=roadOpt(),trk=S.env.roadTrk,snap=testSnap();
  const res=SIM.simulate(snap.cfg,env);
  if(res.fails.length){testing=false;toast(`It wouldn't last a lap — ${String(res.fails[0]).toLowerCase()} on the dyno first`);if(career()){C().cash+=testCost();hud();}renderTest();return;}
  $("app").classList.add("onstrip");
  if(opt.dtCap>0&&res.peakTq/opt.dtCap>1.3){opt.dtBrk=true;opt.dtMsg=SIM.dtPart(res.peakTq/opt.dtCap);}
  const prep=SIM.roadPrep(snap.cfg,res),run0=SIM.roadRun(prep,opt),lap=SIM.lapSim(prep,opt,trk),T=SIM.roadTrack(trk);
  const best=recBucket("road")[roadKey(opt.rk||opt.ch,trk)]||null,secCut=[0,lap.sectors[0],lap.sectors[0]+lap.sectors[1],lap.time];
  RT={suVis:SIM.setupVis(opt.setup),brk:swapRoadBreak(lap,T,opt),res,env,opt,trk,snap,run:run0,lap,T,best,secCut,t:-3.5,speed:+S.env.roadSpd||2,cam:S.env.roadCam||"auto",last:performance.now(),finished:false,skip:false,redline:snap.cfg.redline,boostT:prep.boostTarget||0,lastPtr:0,bst:0,slip:0};
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("roadCtl").style.display="";roadHudInit();roadBtnText();
  $("testProg").classList.remove("done");sfx("start");
  scrollCtlIntoView("roadCtl");
  const step=()=>{if(!RT||RT.finished)return;const now=performance.now(),dt=Math.min(0.1,(now-RT.last)/1000);RT.last=now;
    RT.t+=dt*RT.speed;const L=RT.lap,pre=RT.t<0,f=roadAt(L,RT.t),done=RT.t>=L.time;RT.ghost=pre?null:roadGhostAt(RT.best,RT.t);
    f.pre=pre;f.done=done;f.lapT=pre?0:Math.min(RT.t,L.time);
    RT.bst=f.bst;RT.slip=f.lim&&f.v<30?0.6:f.lim&&f.v<45?0.3:0;
    if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:true,su:RT.suVis,track:RT.T,s:f.s,v:f.v,g:f.g,rpm:f.rpm,thr:f.thr,brk:f.brk,ax:f.ax,ay:f.ay,slip:RT.slip,ch:RT.opt.ch,ghost:RT.ghost,night:!!S.night,cam:RT.cam,pre:pre&&RT.t>-2.2,dt:dt*RT.speed});
    roadHud(f);run.on=true;run.rpm=f.rpm;run.load=Math.max(0.05,f.thr);$("rpmLbl").textContent=Math.round(f.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*Math.max(0,RT.t)/L.time)+"%";
    if(done&&!RT.crossed){RT.crossed=true;buzz([20,30,20]);}
    if(RT.brk&&!RT.brkHit&&!pre&&RT.t>=RT.brk.t){RT.brkHit=true;RT.skip=true;sfx("fail");buzz([80,40,120]);toast(RT.opt.dtMsg?RT.opt.dtMsg.toUpperCase()+" · the engine is fine":"DRIVELINE LET GO · the engine is fine");}
    if(RT.skip||RT.t>=L.time+1.6*RT.speed)roadFinish();else requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function roadSkip(){if(!RT||RT.finished)return;RT.skip=true;}
(()=>{$("roadSkip").addEventListener("click",()=>roadSkip());
  $("roadSpd").addEventListener("click",()=>{if(!RT)return;RT.speed=RT.speed>=4?1:RT.speed*2;S.env.roadSpd=RT.speed;roadBtnText();save();});
  $("roadCamB").addEventListener("click",()=>{const ids=ROAD_CAMS.map(c=>c[0]);const cur=RT?RT.cam:S.env.roadCam;const nx=ids[(ids.indexOf(cur)+1)%ids.length];S.env.roadCam=nx;if(RT)RT.cam=nx;$("roadCamB").textContent="Cam · "+ROAD_CAMS.find(c=>c[0]===nx)[1];save();});})();
function roadFinish(){
  if(!RT||RT.finished)return;RT.finished=true;const {res,env,opt,trk,run:a,lap,snap}=RT;const same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:false});$("app").classList.remove("onstrip");}},RT.skip?250:1600);
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("roadCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const C0=opt.car||SIM.CHASSIS[opt.ch],car=lap.car,tr=lap.trace,dec={d:[],v:[],thr:[],brk:[],g:[]};
  for(let i=0;i<lap.N;i+=4){dec.d.push(Math.round(i*lap.ds));dec.v.push(+(tr.v[i]*3.6).toFixed(1));dec.thr.push(+tr.thr[i].toFixed(2));dec.brk.push(+tr.brk[i].toFixed(2));dec.g.push(tr.g[i]);}
  const r={ch:opt.ch,chName:C0.n,tyre:opt.tyre,tyreName:SIM.ROAD_TYRES[opt.tyre].n,trk,trkName:lap.trackName,len:Math.round(lap.len),finalK:opt.finalK,fd:+car.fd.toFixed(2),fdAuto:+car.fdAuto.toFixed(2),gears:car.gears.length,
    m:Math.round(car.m),front:+car.front.toFixed(3),bal:car.bal,su:opt.setup||null,suBal:+car.bi.toFixed(2),engKg:Math.round(car.engKg),drive:car.drive,
    zero60:a.zero60,zero100:a.zero100,zero200:a.zero200,quarter:a.quarter,roll:a.roll80120,brake100:a.brake100,top:a.top,spinT:a.spinT,
    lapT:+lap.time.toFixed(3),sectors:lap.sectors.map(x=>+x.toFixed(3)),vmax:+lap.vmax.toFixed(1),vmin:+lap.vmin.toFixed(1),apex:lap.apex,shifts:lap.shifts,fullPct:lap.fullPct,ayPk:lap.ayPk,brakePk:lap.brakePk,tracT:lap.tractionT,trace:dec};
  
  if(opt.sw){r.swap=swapTag();if(RT.brk)r.swapBroke=RT.brk;}else if(RT.brk&&opt.dtMsg)r.dtBroke={msg:opt.dtMsg,t:RT.brk.t,corner:RT.brk.corner};
  if(!r.swapBroke&&!r.dtBroke)r.tip=suTipRoad(SIM.roadPrep(snap.cfg,res),opt,trk,lap.time);
  if(!ff&&same&&!r.swapBroke&&!r.dtBroke){const RR=recBucket("road"),k=roadKey(opt.rk||opt.ch,trk),was=RR[k];if(!was||r.lapT<was.t){RR[k]=Object.assign({t:r.lapT,sec:r.sectors.slice(),z:r.zero100,ch:opt.ch,trk,gh:roadGhostRec(lap)},opt.sw?{sw:opt.sw}:{},recTag());if(was){r.pb={was:was.t};setTimeout(()=>toast(`LAP RECORD · ${fmtLap(r.lapT,2)} (was ${fmtLap(was.t,2)})`),2700);}else r.pb={first:true};}}
  r.wx=wxSnap("road");res.road=r;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const line=`${r.trkName} ${fmtLap(r.lapT)} · 0–100 ${r.zero100!=null?r.zero100.toFixed(1)+" s":"—"} · top ${Math.round(r.top.kmh)} km/h`;

  if(career()&&same){addWear(0.35,hKey(snap.h));logEvent(`Track day in ${roadCarTxt(opt)}: ${line}`,r.pb&&r.pb.was?"good":"");
    if(!ff){const won0=(rivS().hist&&rivS().hist.won)||0;spEvent("road",{ch:opt.ch,trk,sw:!!opt.sw,t:r.swapBroke||r.dtBroke?null:r.lapT,record:!!(r.pb&&r.pb.was)});r.rivBeat=((rivS().hist&&rivS().hist.won)||0)>won0;}
    hud();checkGoals();}
  if(same&&!ff)achCheck({type:"road",r,failed:!!(r.swapBroke||r.dtBroke)});
  toast(`${fmtLap(r.lapT)} · ${r.trkName}`);
  if(r.swap)swapAfter(r);
  RT.lap=null;save();recompute();renderTest();revealVerdict();
}
function roadRedraw(){const l=lastForChart();if(S.env.testType==="road"&&l&&l.road)drawRoadTrace(l.road);}



document.addEventListener("click",e=>{const b=e.target.closest("[data-e24k]");if(!b)return;const k=b.dataset.e24k,raw=b.dataset.e24v;
  const v=k==="e24Stint"?+raw:k==="e24SC"?raw==="true":raw;
  if(k==="e24Trk"&&ER)return;
  S.env[k]=v;e24EnvFix();
  if(ER&&!ER.finished){const pl=ER.R.plan,me=ER.R.cars[0],key={e24Mode:"mode",e24Stint:"stint",e24Fuel:"fuel",e24Tyre:"tyre",e24Chg:"chg"}[k];
    if(k==="e24Drive"){pl.auto=v==="auto";if(pl.auto)ER.took=null;else if(ER.took==null)ER.took=ER.R.t;toast(pl.auto?"The crew chief has the pit wall":"You have the pit wall");}
    else if(key&&pl.auto){pl.auto=false;ER.took=ER.R.t;toast("You have the pit wall");}
    if(key){pl[key]=v;if(key==="mode"&&!me.out)me.mode=v;}e24StratRender();e24Hud();}
  else if(S.env.testType==="race24")renderEnv();
  save();buzz(6);});

let e24Snap=null;
function e24Click(){const gate=e24Gate();if(gate){toast(gate);return;}
  const res=SIM.simulate(S.cfg,stdEnv({testType:"pull"}));if(res.fails.length){toast(`Scrutineering says no — ${String(res.fails[0]).toLowerCase()} on the dyno`);return;}
  testing=true;e24Snap=testSnap();abStop();renderTest();ensureSound();
  ENGINE_VIS.setStrip({on:false});ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace(null);if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:false});if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:false});if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:false});if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat({on:false});
  if(!E24W.done[S.env.e24Trk])toast("Scrutineering the field…");
  e24Warm(S.env.e24Trk,e24Go);}
function e24Go(){if(!testing||ER)return;const e=e24EnvFix(),trk=e.e24Trk,opt=roadOpt();let P;
  const snap=e24Snap||testSnap();e24Snap=null;
  try{P=e24Prep(trk,snap.cfg);}catch(err){testing=false;renderTest();toast("The car would not pass scrutineering");return;}
  const seed=career()?rnHash([C().seed,C().week,"e24",trk].join(":")):rnHash(Date.now()+":"+Math.random());
  const R=SIM.enduroNew({track:trk,me:P,seed,sc:e.e24SC,number:55,name:"Prairie Engine Works",plan:{mode:e.e24Mode,stint:+e.e24Stint,fuel:e.e24Fuel,tyre:e.e24Tyre,chg:e.e24Chg,scPit:true,auto:e.e24Drive==="auto"}});
  if(career()&&crewPitK()!==1)R.pitK=crewPitK();
  const rv=rivE24Car(R);
  if(career()){if(!dev())C().cash-=E24_FEE;const g=e24C();g.next=C().week+E24_GAP;g.live={w:C().week,trk,ch:opt.ch};logEvent(`24 Hours of Prairie Sky: entered in ${roadCarTxt(opt)} at ${e24TrkName(trk)} — ${dev()?"free (dev)":fmt$(E24_FEE)+" entry"}`);hud();save();}
  ER={R,P,opt,trk,snap,T:SIM.roadTrack(trk),L:P.lap,speed:+e.e24Spd,cam:e.e24Cam,last:performance.now(),lastVis:0,lastHud:0,feedN:0,jump:false,toEnd:0,finished:false,field:null,flash:0,pits:0,rv,chief:e.e24Drive==="auto",took:null,sg:""};
  renderEnv();$("app").classList.add("onstrip");ENGINE_VIS.setAutoRotate(false);$("e24Ctl").style.display="";$("e24Side").style.display="";e24HudInit();e24StratRender();e24FeedRender();e24Hud();
  $("testProg").classList.remove("done");sfx("start");buzz([20,30,20]);toast(`GREEN FLAG · ${e24TrkName(trk).toUpperCase()}`);
  requestAnimationFrame(()=>{const pn=$("panel"),r=$("e24Ctl").getBoundingClientRect(),pr=pn.getBoundingClientRect();if(!deskOn()&&(r.top<pr.top||r.top>pr.top+pr.height*0.5))pn.scrollTo({top:pn.scrollTop+r.top-pr.top-6,behavior:calmScroll()});});
  ER.last=performance.now();requestAnimationFrame(e24Frame);}
function e24Frame(now){if(!ER||ER.finished)return;const R=ER.R,me=R.cars[0];
  const dt=Math.min(0.1,Math.max(0,(now-ER.last)/1000));ER.last=now;const t0=performance.now();
  if(ER.toEnd&&now>=ER.toEnd){while(performance.now()-t0<11&&!R.done)SIM.enduroStep(R,R.dur+14400,300);}
  else if(ER.jump){const n0=R.stopN||0;while(performance.now()-t0<9&&!R.done){SIM.enduroStep(R,R.dur+14400,150,true);if((R.stopN||0)>n0){ER.jump=false;e24SpdRender();break;}}}
  else if(!ER.toEnd){const target=R.t+dt*ER.speed;while(performance.now()-t0<9&&!R.done&&R.t<target){if(!SIM.enduroStep(R,target,150))break;}}
  if((me.out||me.fin)&&!ER.toEnd){ER.toEnd=now+(me.out?1800:900);ER.jump=false;if(me.out&&me.dnf&&me.dnf.id){failFlash();}e24SpdRender();e24StratRender();}
  if(R.done){e24Hud();e24FeedRender();e24Finish();return;}
  if(now-ER.lastHud>150){ER.lastHud=now;e24Hud();const pl=R.plan,sg=pl.auto?pl.mode+pl.tyre+pl.chg:"";if(sg!==ER.sg){ER.sg=sg;if(sg)e24StratRender();}}
  if(me.pits!==ER.pits){ER.pits=me.pits;e24StratRender();}
  const lf=R.feed[R.feed.length-1];if(lf&&lf.n!==ER.feedN)e24FeedRender();
  const visMs=ER.speed>=600||ER.jump||ER.toEnd?110:ER.speed>=60?70:0;
  if(now-ER.lastVis>=visMs*0.9){e24Vis(Math.min(0.1,(now-(ER.lastVis||now))/1000)||dt);ER.lastVis=now;}
  $("testProg").style.width=Math.min(100,100*R.t/R.dur)+"%";
  requestAnimationFrame(e24Frame);}
function e24CamMode(){return ER.cam==="auto"?(ER.speed>1||ER.jump||ER.toEnd?"tower":"auto"):ER.cam;}

function e24Vis(dt){if(!ENGINE_VIS.setRoad)return;const R=ER.R,t=R.t,W=SIM.enduroWhere(R,t),L=ER.L,sky=SIM.e24Sky(t),me=R.cars[0],w0=W[0];
  const inPit=!!(w0.pit||w0.out||w0.fin);let f={s:0,v:0,g:1,rpm:900,thr:0,brk:0,ax:0,ay:0};
  if(!inPit){f=roadAt(L,w0.f*L.time);f.v*=L.time/Math.max(1,me.lapDur);}
  if(!ER.field)ER.field=R.cars.slice(1).map((c,k)=>({cls:Math.max(0,SIM.E24_CLS_ORDER.indexOf(c.cls)),k,s:0,d:0,pit:false,slot:k+1,hide:false}));
  for(let k=1;k<R.cars.length;k++){const o=ER.field[k-1],w=W[k];o.hide=!!w.out;o.pit=!!(w.pit||w.fin);if(!o.pit&&!o.hide){o.s=roadAt(L,w.f*L.time).s;o.d=[-2.7,2.7,-1.3,1.3][k%4];}}
  const fast=ER.speed>1||ER.jump||ER.toEnd;
  ENGINE_VIS.setRoad({on:true,track:ER.T,s:f.s,v:fast?0:f.v,g:f.g,rpm:f.rpm,thr:f.thr,brk:fast?0:f.brk,ax:fast?0:f.ax,ay:fast?0:f.ay,slip:0,ch:ER.opt.ch,night:sky.n>0.45,sky:sky.n,warm:sky.warm,dawn:sky.h<12,cam:e24CamMode(),pre:false,dt:fast?0.05:dt,pit:inPit,field:ER.field,minMs:fast?((S.gfx||(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?"lite":"full"))==="lite"?140:110):0});
  const live=!fast&&!inPit&&!me.out;run.on=live;run.rpm=live?f.rpm:0;run.load=live?Math.max(0.05,f.thr):0;$("rpmbox").style.display=live?"block":"none";if(live)$("rpmLbl").textContent=Math.round(f.rpm/10)*10;}

function e24HudInit(){$("e24Hud").innerHTML=`<div class="e24h"><div class="e24c"><b id="e24Clk">14:00</b><i id="e24El">race 0:00</i></div><div class="e24p"><b id="e24P">P–</b><i id="e24Pc">—</i></div>
  <div class="e24gp"><span>ahead <b id="e24Ga">—</b></span><span>behind <b id="e24Gb">—</b></span></div><canvas id="e24Map" class="e24map" aria-label="Track map"></canvas></div>
  <div class="ph-bar e24prog"><i class="fill" id="e24Pr"></i><i class="mk" style="left:33.3%"></i><i class="mk" style="left:66.6%"></i></div><div id="e24Sc" class="e24sc" hidden>SAFETY CAR</div>
  <div class="e24g"><div><span>Laps</span><b id="e24Lp">0</b><i id="e24Lt">—</i></div>
  <div><span>Fuel</span><b id="e24Fu">—</b><i id="e24Fl">—</i><div class="ph-bar"><i class="fill" id="e24Fb"></i></div></div>
  <div><span>Tyres</span><b id="e24Ty">—</b><i id="e24Tl">—</i><div class="ph-bar"><i class="fill" id="e24Tb"></i></div></div>
  <div><span>Engine</span><b id="e24En">—</b><i id="e24Et">—</i></div>
  <div class="e24hz"><span data-s="Risk">Failure risk</span><b id="e24Hz">—</b><i id="e24Hw">—</i><div class="ph-bar"><i class="fill" id="e24Hb"></i></div></div>
  <div><span>Track</span><b id="e24Am">—</b><i id="e24Sk">—</i></div></div>`;e24SpdRender();}
function e24SpdRender(){const b=$("e24Spd");if(!b||!ER)return;const R=ER.R,me=R.cars[0],end=me.out||me.fin;
  b.innerHTML=end?`<button class="btn pri" data-e24a="end" style="flex:1">${ER.toEnd?"Running the race to the flag…":"Skip to flag ▸▸"}</button>`
    :E24_SPEEDS.map(s=>`<button class="btn ${!ER.jump&&ER.speed===s?"on":""}" data-e24s="${s}">${s===1?"1×":s+"×"}</button>`).join("")+`<button class="btn pri e24nx${ER.jump?" on":""}" data-e24a="next">${ER.jump?"Running…":"Next event ▸▸"}</button><button class="btn e24cam" data-e24a="cam">Cam · ${E24_CAMS.find(c=>c[0]===ER.cam)[1]}</button>`;}
function e24StratRender(){const el=$("e24Side");if(!el||!ER)return;const R=ER.R,me=R.cars[0],end=me.out||me.fin;
  el.innerHTML=`<div class="sec e24strat"><h2>Strategy <span class="cnt">${end?"race over":`stint ${me.stints.length} · ${me.drv[me.drvI%3]}`}</span></h2>${end?`<p class="hint">${me.out?(me.dnf&&me.dnf.id?"Out of the race. The rest of the field runs to the flag.":"Retired. The rest of the field runs to the flag."):"Chequered flag. The field is finishing its last laps."}</p>`:e24StratHtml(true,ER.P)+`<div class="row e24act"><button class="btn${R.plan.box?" on":""}" data-e24a="box">${R.plan.box?"Boxing this lap":"Box this lap"}</button><button class="btn" data-e24a="swap">Box · swap driver</button><button class="btn danger" data-e24a="retire">Retire</button></div>`}</div>
    <div class="sec e24feedsec"><h2>Race feed <span class="cnt" id="e24FeedCnt"></span></h2><div class="e24feed" id="e24Feed"></div></div>`;e24FeedRender(true);}
const E24_FEEDK={chief:"pit",pit:"pit",pass:"pass",fail:"warn",inc:"warn",dnf:"crit",ai:"aif",sc:"sc",sky:"sky",hour:"hour",start:"sky",flag:"sky"};
function e24FeedRender(force){const el=$("e24Feed");if(!el||!ER)return;const F=ER.R.feed,lf=F[F.length-1];if(!force&&lf&&lf.n===ER.feedN)return;ER.feedN=lf?lf.n:0;
  el.innerHTML=F.slice(-40).reverse().map(f=>`<div class="e24f ${E24_FEEDK[f.k]||""}${f.me?" me":""}"><time>${SIM.e24Clock(f.t)}</time><span>${esc(f.txt)}</span></div>`).join("");const c=$("e24FeedCnt");if(c)c.textContent=F.length+" events";}
document.addEventListener("click",e=>{const s=e.target.closest("[data-e24s]"),a=e.target.closest("[data-e24a]");if(!ER||ER.finished||(!s&&!a))return;
  if(s){ER.speed=+s.dataset.e24s;ER.jump=false;S.env.e24Spd=ER.speed;e24SpdRender();save();buzz(6);return;}
  const k=a.dataset.e24a,R=ER.R;
  if(k==="next"){ER.jump=!ER.jump;e24SpdRender();}
  else if(k==="cam"){const ids=E24_CAMS.map(c=>c[0]);ER.cam=ids[(ids.indexOf(ER.cam)+1)%ids.length];S.env.e24Cam=ER.cam;e24SpdRender();save();}
  else if(k==="box"){R.plan.box=!R.plan.box;R.plan.swap=false;e24StratRender();}
  else if(k==="swap"){R.plan.box=true;R.plan.swap=true;e24StratRender();toast("Driver change at the next stop");}
  else if(k==="retire"){if(!confirm("Retire the car? The engine comes home in one piece, but there is no prize money."))return;const me=R.cars[0];if(me.out||me.fin)return;me.out=true;me.tNext=Infinity;me.dnf={t:R.t,id:null,name:"Retired by the team",h:R.t/3600};
    R.feed.push({t:R.t,k:"dnf",txt:`Retired by the team after ${me.laps} laps`,me:true,n:++R.seq});e24StratRender();}
  else if(k==="end"){ER.toEnd=performance.now();e24SpdRender();}
  buzz(6);});

function e24Finish(){if(!ER||ER.finished)return;ER.finished=true;const R=ER.R,me=R.cars[0],P=ER.P,trk=ER.trk,opt=ER.opt,snap=ER.snap,same=!snap||testSame(snap),cfg0=snap?snap.cfg:S.cfg;
  const all=SIM.enduroResult(R),mine=all.find(x=>x.me),cls=me.cls,inCls=all.filter(x=>x.cls===cls),hrs=Math.min(24,(me.dnf?me.dnf.t:R.dur)/3600);
  const dec=[],LL=me.lapLog,step=Math.max(1,Math.ceil(LL.length/360));for(let i=0;i<LL.length;i+=step)dec.push(LL[i]);
  const stints=me.stints.filter(s=>s.laps>0).map(s=>{const mt=s.modeT,mm=Object.keys(mt).sort((a,b)=>mt[b]-mt[a])[0];return{drv:s.drv,c:s.c,laps:s.laps,fuel:Math.round(s.fuel),t0:Math.round(s.t0),t1:Math.round(s.t1!=null?s.t1:me.tLast),mode:mm};});
  const lapsGreen=LL.filter(l=>!l[2]).map(l=>l[1]),avg=lapsGreen.length?lapsGreen.reduce((a,b)=>a+b,0)/lapsGreen.length:null;
  const r={trk,trkName:e24TrkName(trk),len:Math.round(R.len),ch:opt.ch,chName:(opt.car||SIM.CHASSIS[opt.ch]).n,swap:opt.sw?swapTag():undefined,cls,clsName:e24Cls(cls),pos:mine.pos,posCls:mine.posCls,of:all.length,ofCls:inCls.length,laps:me.laps,km:mine.km,
    classified:!!mine.classified,dnf:me.dnf?{h:+me.dnf.h.toFixed(1),id:me.dnf.id,name:me.dnf.name}:null,best:me.best,bestLap:me.bestLap,avg,pits:me.pits,pitT:Math.round(me.pitT),fuel:Math.round(me.fuelUsed),
    stints,trace:dec,sc:R.scN,field:all.map(x=>({no:x.no,team:x.team,cls:x.cls,eng:x.eng,laps:x.laps,best:x.best!=null?+x.best.toFixed(2):null,out:x.out,dnf:x.dnf,me:x.me,cl:x.classified,pc:x.posCls})),
    clsBest:Math.min(...inCls.filter(x=>x.best!=null).map(x=>x.best)),win:inCls[0]?inCls[0].laps:0,hrs:+hrs.toFixed(1)};
  if(ER.chief||R.plan.auto)r.chief=R.plan.auto?(ER.chief&&ER.took==null?"all":"end"):Math.round(ER.took||0);
  if(typeof crowdAfter==="function")crowdAfter("e24",{won:r.classified&&r.posCls===1,classified:r.classified});
  
  if(career()&&!ff&&same){const g=e24C();g.live=null;g.runs=(g.runs||0)+1;const K=SIM.E24_CLASSES[cls],fu=SIM.fuelOf(cfg0)||SIM.OPT.fuel.r91;
    const prize=r.classified?(K.prize[r.posCls-1]||0)+3000:0,fuelBill=Math.round(me.fuelUsed*(fu.costL||1.5)*0.35);let rep=r.classified?(K.rep[r.posCls-1]||6)+(r.pos===1?10:0):0;
    if(r.dnf&&r.dnf.id&&r.dnf.id!=="swap_driveline"){C().cert=null;rep-=2;}
    C().cash+=prize-fuelBill;C().rep=Math.max(0,C().rep+rep);r.prize=prize;r.fuelBill=fuelBill;r.rep=rep;
    addWear(+(hrs/40*({push:1.6,race:1.25,save:0.95}[stints.length?stints[stints.length-1].mode:"race"]||1.25)).toFixed(2),snap?hKey(snap.h):undefined);
    logEvent(`24 Hours of Prairie Sky: ${r.dnf?(r.dnf.id?"out after "+r.dnf.h+" h — "+r.dnf.name.toLowerCase():"retired after "+r.dnf.h+" h"):r.classified?`${ordN(r.posCls)} in ${r.clsName}, ${ordN(r.pos)} overall`:"not classified"} — ${r.laps} laps${prize?", "+fmt$(prize)+" prize":""}, fuel ${fmt$(fuelBill)}${rep?", "+(rep>0?"+":"")+rep+" rep":""}`,r.classified&&r.posCls<=3?"good":r.dnf&&r.dnf.id?"bad":"");
    const rx=ER.rv&&all.find(x=>x.i===ER.rv.i),cp=x=>x.classified?ordN(x.posCls)+" in class":"not classified";
    spEvent("endurance",Object.assign({finish:r.classified&&r.posCls<=3,win:r.classified&&r.posCls===1},rx?{ahead:all.indexOf(mine)<all.indexOf(rx),rvTxt:`you ${cp(mine)}, ${ER.rv.n} ${cp(rx)}`}:{}));hud();checkGoals();}
  
  if(!ff&&same){const E=recBucket("e24"),k=roadKey(opt.rk||opt.ch,trk),was=E[k];if(!was||r.km>was.km){E[k]=Object.assign({km:r.km,laps:r.laps,pc:r.classified?r.posCls:null,cls,ch:opt.ch,trk},opt.sw?{sw:opt.sw}:{},recTag());r.pb=was?{was:was.km}:{first:true};}
    const RR=recs();RR.e24Runs=(RR.e24Runs||0)+1;if(r.classified&&!(RR.e24Best<=r.posCls))RR.e24Best=r.posCls;
    achCheck({type:"e24",r});if(r.swap)swapAfter(r);}
  const env=Object.assign(stdEnv(),{testType:"race24"});const res=Object.assign({},P.res,{e24:r});
  S.last=snap?{hash:snap.h,cfg:snap.cfg,env,res}:{hash:cfgHash(S.cfg),cfg:Object.assign({},S.cfg),env,res};
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("e24Ctl").style.display="none";$("e24Side").style.display="none";$("e24Side").innerHTML="";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:false});$("app").classList.remove("onstrip");}},1400);
  toast(r.dnf?(r.dnf.id?`OUT · ${r.dnf.name.toUpperCase()}`:"RETIRED"):r.classified?`${ordN(r.posCls).toUpperCase()} IN ${r.clsName.toUpperCase()} · ${r.laps} LAPS`:`NOT CLASSIFIED · ${r.laps} LAPS`);
  ER=null;save();recompute();renderTest();revealVerdict();}

const SALT_COLORS={altered:0x2c6b3a,roadster:0xb7261d,lakester:0xd9a52b,streamliner:0x1d4787};

function saltNum(meet){let h=2166136261;const s="lsrnum|"+meet.id+"|"+(career()?C().name||"":"sandbox");for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h>>>=0;return h%10<3?String(10+(h>>>4)%90):String(100+(h>>>4)%900);}
function saltBtnText(t,sub){const b=$("saltBtn");const k=t+"|"+(sub||"");if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=t+(sub?`<small style="display:block;font-size:12px;letter-spacing:.5px;opacity:.75;margin-top:2px">${sub}</small>`:"");}
function saltBreak(kind){if(kind==="driveline"){if(!SR.dl){SR.dl=true;sfx("fail");buzz([80,40,120]);toast("DRIVELINE LET GO · the engine is fine");}return;}
  SR.failed=true;SR.failKind=kind;run.fail=true;run.failKind=FAIL_VISUAL[kind]||(kind==="turbo"?"turbo":kind==="piston"?"knock":kind==="steam"?"steam":"rod");failFlash();}
function saltStart(){
  $("app").classList.add("onstrip");
  const k=saltEnvFix(),env=stdEnv(),base=saltRes();
  const res=Object.assign({},base);const wi=wearInfo(res);
  if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=base.torque.map(t=>t*f);res.peakTq=base.peakTq*f;res.peakHp=base.peakHp*f;res.wornBy=Math.round((1-f)*100);}
  const snap=testSnap(),veh=saltVeh(k),hk=hKey(snap.h);veh.seed=Math.floor(Math.random()*1e9);if(wi&&wi.w>=1)veh.wornAt=8+Math.random()*30;
  const p=SIM.lsrRun(res,veh),cls=SIM.lsrClass(S.cfg,res,k),meet=saltMeet();
  if(ENGINE_VIS.saltLook)ENGINE_VIS.saltLook({color:carPaint(),num:saltNum(meet),cls:cls.key,cfg:S.cfg});   
  if(meet.imp&&(meet.imp.key!==cls.key||meet.imp.hk!==hk)){toast("Left impound — that record attempt is void");meet.imp=null;}
  const backup=!!meet.imp;
  SR={p,res,env,veh,k,hk,snap,cls,rec:saltRecord(cls.key),backup,last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,warp:1,auto:S.env.saltDrive==="auto",foot:SIM.lsrFoot(),color:SALT_COLORS[k]};
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("saltCtl").style.display="";$("saltBtn").dataset.k="";$("saltBtn").disabled=false;
  $("saltShiftBtn").style.display=!SR.auto&&veh.shift==="manual"?"":"none";saltWarpUi();
  saltBtnText(SR.auto?"START THE PUSH":"HOLD TO RUN",SR.auto?"the driver takes it from here":"push off · hold for throttle, let go to feather");
  $("testProg").classList.remove("done");sfx("start");saltHud(p.st);
  scrollCtlIntoView("saltCtl");
  const course={x0:p.x0,x1:p.x1,k0:p.k0,k1:p.k1,xEnd:p.xEnd};
  const step=()=>{if(!SR||SR.finished)return;const now=performance.now();const rdt=Math.min(0.25,(now-SR.last)/1000);SR.last=now;const st=p.st;
    const wp=st.phase==="run"||st.phase==="shutdown"?SR.warp:1;let left=rdt*wp;
    while(left>1e-6&&!st.done){const d=Math.min(0.02,left);left-=d;p.step(d,saltThr(st,d));}
    if(st.broke&&!SR.failed)saltBreak(st.broke);
    if((st.chuteOut||st.drogueOut)&&!SR.chuteFx){SR.chuteFx=true;if(typeof foley==="function")foley("chute");}
    if(st.phase==="spin"&&!SR.spun){SR.spun=true;buzz([60,30,60]);sfx("fail");}
    if(st.tOut!=null&&!SR.miled){SR.miled=true;buzz([20,30,20]);}
    if(st.done&&SR.doneAt==null){SR.doneAt=now;buzz([40]);}
    if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:true,phase:st.phase,x:st.x,v:st.v,acc:st.acc,slip:Math.max(0,st.slip),rpm:SR.failed?run.rpm:st.rpm,throttle:st.foot,body:k,aero:veh.aero,color:SR.color,
      chute:st.chuteOut||st.drogueOut,chutes:veh.chute==="dual"?2:veh.chute==="single"?1:0,chuteMask:veh.chute==="dual"?(st.drogueOut?1:0)|(st.chuteOut?2:0):(st.chuteOut?1:0),chuteBlown:st.chuteBlown,night:!!S.night,failed:SR.failed,smoke:SR.res.diesel?Math.min(1,(SR.res.smoke||0)/60)*st.foot:0,course,lightness:1-Math.min(1,st.light),dt:rdt*wp});
    saltHud(st);
    run.on=true;
    if(SR.failed)run.rpm=Math.max(0,run.rpm-380);else if(st.done)run.rpm+=(veh.idle-run.rpm)*Math.min(1,rdt*3);else run.rpm=st.rpm;
    run.load=SR.failed||st.done?0:(st.phase==="run"?st.foot:0.1);
    $("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*st.x/p.xEnd)+"%";
    if(!st.done||(now-SR.doneAt<2200&&!SR.skip))requestAnimationFrame(step);else saltFinish();};
  requestAnimationFrame(step);
}

function saltThr(st,dt){if(!SR.auto)return SR.down&&!SR.failed?1:0;if(st.phase==="stage")return SR.go?1:0;return SR.foot(st,dt);}
function saltWarpUi(){document.querySelectorAll("#saltWarp [data-warp]").forEach(b=>b.classList.toggle("on",+b.dataset.warp===(SR?SR.warp:1)));}

function saltHud(st,force){if(!SR||!hudDue(SR,st,force))return;const p=SR.p,mph=st.v*2.23694,mi=st.x/SIM.LSR_MILE,xe=p.xEnd,pc=x=>Math.min(100,100*x/xe);
  const stat=SR.failed?"broke":st.phase==="spin"?"broke":st.tOut!=null&&!SR.failed?"full":"";
  const say=SR.failed?"BROKE":st.phase==="spin"?"SPUN":st.phase==="stage"?"on the line":st.phase==="push"?"push truck":st.phase==="run"?(st.x<p.x0?`${((p.x0-st.x)/SIM.LSR_MILE).toFixed(2)} mi to the clocks`:"IN THE MILE"):st.phase==="shutdown"?(st.chuteWait?"coasting to chute speed":st.chuteBlown?"chute tore off":st.chuteOut?"chute out":st.drogueOut?"drogue out":"shut off"):"stopped";
  const split=st.tIn!=null&&st.tOut==null&&st.t>st.tIn?`${(SIM.LSR_MILE*Math.min(1,(st.x-p.x0)/SIM.LSR_MILE)/Math.max(0.01,st.t-st.tIn)*2.23694).toFixed(1)} avg`:st.mileMph!=null?`<b>${st.mileMph.toFixed(3)}</b>`:"—";
  const rec=SR.rec,need=SR.backup?"backup run":"record";
  const lt=Math.round(st.light*100),sp=Math.round(Math.max(0,st.slip)*100),loose=Math.min(100,Math.round(st.loose*100));
  $("saltLive").innerHTML=`<div class="ph"><div class="ph-top ${stat}"><b>${mph.toFixed(1)}<i>mph</i></b><span>${say}<br>${st.phase==="stage"?SR.cls.key:mi.toFixed(2)+" mi · gear "+(st.gear+1)}</span></div>
    <div class="ph-bar"><i class="zone" style="left:${pc(p.x0)}%;width:${pc(p.x1)-pc(p.x0)}%"></i><i class="fill" style="width:${pc(st.x)}%"></i>${[1,2,3,4,5,6].filter(m=>m*SIM.LSR_MILE<xe).map(m=>`<i class="mk" style="left:${pc(m*SIM.LSR_MILE)}%"></i>`).join("")}</div>
    <div class="ph-lbl"><span>start</span><span>mile ${split}</span><span>${need} <b>${rec?rec.mph.toFixed(3):"—"}</b></span></div></div>
    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheelspin <b>${sp}%</b></span><span>${loose>30?`<b style="color:var(--crit)">LOOSE ${loose}%</b>`:lt<55&&st.phase==="run"?`<b style="color:var(--warn)">FRONT LIGHT ${lt}%</b>`:`front ${lt}%`}</span></div>
    <div class="ph-bar"><i class="sw" style="left:0;width:13%"></i><i class="nd ${sp>22?"hot":sp<=13?"ok":""}" style="left:${Math.min(99,sp*2)}%"></i></div></div>
    <div class="ph-row"><div class="peak"><b>${Math.round(st.rpm/10)*10}</b><span>rpm</span></div><div class="peak"><b style="color:${st.coolC>118?"var(--crit)":st.coolC>108?"var(--warn)":""}">${Math.round(st.coolC)}<i>°C</i></b><span>water</span></div><div class="peak"><b style="color:${st.egt>950?"var(--crit)":st.egt>880?"var(--warn)":""}">${Math.round(st.egt)}<i>°C</i></b><span>EGT</span></div></div>`;
  if(SR.failed)saltBtnText(SR.failKind==="steam"?"BLEW THE HEAD GASKET":SR.failKind==="turbo"?"TURBO GONE":SR.failKind==="piston"?"MELTED A PISTON":"BROKE","tap to skip");
  else if(st.phase==="spin")saltBtnText("SPUN","tap to skip");
  else if(st.done)saltBtnText(st.mileMph!=null?`${st.mileMph.toFixed(3)} MPH`:"NO TIME","tap to skip");
  else if(SR.auto)saltBtnText(st.phase==="stage"?"START THE PUSH":"AUTO DRIVER",st.phase==="stage"?"the driver takes it from here":"tap to skip to the result");
  else if(st.phase==="stage")saltBtnText("HOLD TO RUN","push off · hold for throttle, let go to feather");
  else if(st.phase==="push")saltBtnText("PUSHING","hold — the clutch goes out at 27 mph");
  else if(st.phase==="shutdown")saltBtnText(st.chuteOut?"CHUTE OUT":st.drogueOut?"DROGUE OUT":st.chuteWait?"COASTING":"SHUT OFF",st.chuteOut?"tap to skip":st.chuteWait?"chute comes out at its rated speed":"tap for the chute");
  else if(SR.down)saltBtnText(st.loose>0.3?"LOOSE — LIFT":st.light<0.5?"FRONT LIGHT — LIFT":sp>15?"SPINNING — FEATHER":"FLAT OUT",SR.veh.shift==="manual"?"SHIFT with ↑ or G":"let go to feather");
  else saltBtnText("FEATHERED","hold to get back on it");}
function saltPress(){if(!SR||SR.finished)return;const st=SR.p.st;if(st.done||SR.failed||st.phase==="spin"){saltSkip();return;}
  if(SR.auto){if(st.phase==="stage"){SR.go=true;buzz([20]);}else saltSkip();return;}
  if(st.phase==="shutdown"){if(!st.chuteOut&&!st.chuteWait)SR.p.chute();else saltSkip();return;}
  SR.down=true;if(st.phase==="stage")buzz([20]);}
function saltRelease(){if(!SR)return;SR.down=false;}
function saltShift(){if(!SR||SR.finished||!SR.p)return;SR.p.shift();buzz([8]);}

function saltSkip(){if(!SR||SR.finished)return;const p=SR.p,st=p.st;if(st.phase==="stage"&&!SR.auto)return;
  if(!st.done){p.autoShift();const f=SR.auto?SR.foot:SIM.lsrFoot();let n=0;while(!st.done&&n++<20000)p.step(0.02,f(st,0.02));
    if(st.broke&&!SR.failed)saltBreak(st.broke);}
  if(ENGINE_VIS.saltSkip)ENGINE_VIS.saltSkip();SR.skip=true;if(SR.doneAt==null)SR.doneAt=performance.now()-2000;}
(()=>{const b=$("saltBtn");
  holdBtn(b,()=>SR,saltPress,saltRelease,r=>{if(!r.p)return;saltPress();setTimeout(saltRelease,60);});
  $("saltShiftBtn").addEventListener("pointerdown",e=>{e.preventDefault();saltShift();});
  $("saltWarp").addEventListener("click",e=>{const w=e.target.closest("[data-warp]");if(!w||!SR)return;SR.warp=+w.dataset.warp;saltWarpUi();buzz(6);});
  document.addEventListener("keydown",e=>{if(!SR||SR.finished||e.repeat||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target))return;if(e.key==="ArrowUp"||e.key.toLowerCase()==="g"){e.preventDefault();saltShift();}});})();
function saltFinish(){
  if(!SR||SR.finished)return;SR.finished=true;const {p,res,env,k,cls,hk,snap}=SR;const r=p.result();const failed=SR.failed,B=SIM.LSR_BODIES[k];const same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:false});$("app").classList.remove("onstrip");}},2200);
  testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$("saltCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const L=saltBook(),meet=saltMeet(),rec=saltRecord(cls.key),dq=r.noChuteFast;
  const valid=same&&r.mileMph!=null&&!dq&&!(r.brokeX!=null&&r.brokeX<r.x1);
  r.cls=cls;r.rec=rec?{mph:rec.mph,holder:rec.holder,year:rec.year,mine:!!rec.mine}:null;r.clsName=B.n;r.courseName=SIM.LSR_COURSES[r.course].n;r.dq=dq;r.valid=valid;r.backup=SR.backup;
  meet.runs++;if(valid&&(!meet.best[cls.key]||r.mileMph>meet.best[cls.key]))meet.best[cls.key]=r.mileMph;r.meetBest=meet.best[cls.key]||null;r.meetRuns=meet.runs;

  let outcome="run";
  if(SR.backup&&meet.imp){const a=meet.imp.mph;if(valid){const avg=(a+r.mileMph)/2;r.avg=+avg.toFixed(3);r.firstMph=a;
      if(rec&&avg>rec.mph){outcome="record";L.rec[cls.key]=Object.assign({mph:+avg.toFixed(3),runs:[a,r.mileMph],was:rec.mph,wasHolder:rec.holder},recTag());}
      else outcome="backupslow";}
    else outcome="backupfail";
    meet.imp=null;}
  else if(valid&&rec&&r.mileMph>rec.mph){outcome="impound";meet.imp={key:cls.key,hk,mph:r.mileMph};}
  r.outcome=outcome;
  if(typeof crowdAfter==="function")crowdAfter("salt",{broke:failed,record:outcome==="record"});

  const pb=L.pb[cls.key];if(valid&&(!pb||r.mileMph>pb.mph)){L.pb[cls.key]=Object.assign({mph:r.mileMph,km:r.kmMph,peak:r.peakMph},recTag());r.pb=pb?{was:pb.mph}:{first:true};}
  if(failed){r.broke=r.broke||SR.failKind;r.failKind=r.failKind||SR.failKind;}
  if(SR.veh&&SR.veh.bodyObj){r.swap=swapTag();setTimeout(()=>swapAfter(r),0);}
  res.salt=r;res.saltFailed=failed;res.saltFailKind=failed?SR.failKind:null;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const mphTxt=r.mileMph!=null?r.mileMph.toFixed(3)+" mph":"no time";
  if(career()&&same){addWear(1+Math.min(1.5,r.time/60),hk);let cash=0,rep=0;
    if(failed){C().cert=null;rep-=2;logEvent(`Salt: ${cls.key} — ${r.broke==="steam"?"cooked it":r.broke==="turbo"?"turbo let go":"broke"} at ${(r.trace.length?(r.trace[r.trace.length-1].x/SIM.LSR_MILE).toFixed(1):"0")} mi`,"bad");}
    if(r.stopWhy==="spun"){cash-=800;rep-=1;logEvent(`Salt: ${cls.key} — spun at ${Math.round(r.peakMph)} mph, $800 in body repairs`,"bad");}
    if(r.offEnd||r.chute.blown){cash-=500;}
    if(outcome==="record"){const club=r.avg>=200&&!C().club200;cash+=Math.round(SALT_PURSE[k]*(1+r.avg/300)/10)*10;rep+=SALT_REP[k]+(club?15:0);if(club)C().club200=C().week;r.purse=cash;r.club=club;
      logEvent(`RECORD · ${cls.key} at ${r.avg.toFixed(3)} mph (was ${r.rec.mph.toFixed(3)})${club?" — into the 200 MPH Club":""}`,"good");}
    else if(outcome==="impound")logEvent(`Salt: ${cls.key} — ${mphTxt}, over the record. Impounded for a backup run`,"good");
    else if(!failed&&r.stopWhy!=="spun")logEvent(`Salt: ${cls.key} — ${mphTxt}${r.pb&&!r.pb.first?" (class best)":""}`,"");
    if(r.pb&&!r.pb.first&&outcome!=="record")rep+=1;
    C().cash+=cash;C().rep=Math.max(0,C().rep+rep);r.cash=cash;r.repD=rep;spEvent("salt",{record:outcome==="record",k:cls.key,mph:valid?r.mileMph:null});hud();checkGoals();}
  toast(outcome==="record"?`NEW RECORD · ${r.avg.toFixed(3)} MPH`:outcome==="impound"?`${mphTxt} · OVER THE RECORD — IMPOUND`:failed?"BROKE ON THE SALT":r.stopWhy==="spun"?"SPUN ON THE SALT":dq?`${mphTxt} · NOT ACCEPTED — NO CHUTE`:`${mphTxt}`);
  achCheck({type:"salt",r,failed});
  SR.p=null;save();recompute();renderTest();
  revealVerdict();
}
function saltRedraw(){const l=lastForChart();if(S.env.testType==="salt"&&l&&l.salt)drawSaltTrace(l.salt);}


const HILL_C={lift:0.962,steady:1.0,push:1.035};

function hillHudInit(){$("hillLive").innerHTML=`<div class="rdh hlh"><div class="rd-spd"><b id="hlV">0</b><i>km/h</i></div><div class="rd-g"><b id="hlG">–</b><i>gear</i></div><div class="rd-lt"><b id="hlT">0:00.00</b><i id="hlTi">clock</i></div><div class="rd-lt"><b id="hlA">2,862</b><i>metres</i></div></div>
  <div class="ph-bar hl-bar"><i class="fill" id="hlF"></i>${SIM.hillCourse().sections.slice(0,-1).map(s=>`<i class="mk" style="left:${(100*s.s1/SIM.hillCourse().len).toFixed(2)}%"></i>`).join("")}<i class="mk lead" id="hlL" style="left:0"></i></div>
  <div class="ph-lbl" style="margin-top:4px"><span id="hlSec">Engineer's</span><span id="hlD"></span></div>
  <div class="hl-next" id="hlN"></div><div class="hl-meters" id="hlM"></div>`;}
function hillLeadS(t){const L=HC.lead;if(!L||!L.splits||!L.splits.length)return null;const T=SIM.hillCourse(),S0=T.sections;let pt=0;
  for(let i=0;i<L.splits.length;i++){const st=L.splits[i];if(t<=st){const f=(t-pt)/Math.max(0.01,st-pt);return S0[i].s0+(S0[i].s1-S0[i].s0)*f;}pt=st;}return T.len;}
function hillCornerTxt(c,call){const dir=c.deg>0?"left":"right",kind=c.hp?"hairpin":c.R<40?"tight":c.R<110?"":"fast",cl=call&&call.call;
  return `<b>${c.name?esc(c.name):kind?kind[0].toUpperCase()+kind.slice(1)+" "+dir:dir[0].toUpperCase()+dir.slice(1)}</b><span>${c.name?(kind?kind+" ":"")+dir+" · ":""}R ${Math.round(c.R)} m${c.drop?c.rail?" · drop, railed":` · <em class="dr">DROP · no rail</em>`:""}</span><i class="call ${cl}">${cl==="dusty"?"DUSTY — lift":cl==="grippy"?"GRIPPY — push":"clean"}</i>`;}
function hillHud(){if(!HC)return;const st=HC.run.st,T=HC.run.T,v=$("hlV");if(!v)return;
  v.textContent=Math.round(st.v*3.6);$("hlG").textContent=st.off?"–":st.g+1;$("hlT").textContent=fmtHill(st.t);$("hlA").textContent=Math.round(st.alt).toLocaleString("en-CA");
  $("hlTi").textContent=HC.pre>0?"on the line":st.done?(st.dnf?"DNF":"summit"):"clock";
  $("hlF").style.width=(100*st.s/T.len).toFixed(2)+"%";const ls=hillLeadS(st.t);if(ls!=null)$("hlL").style.left=(100*Math.min(1,ls/T.len)).toFixed(2)+"%";
  const sec=T.sections[Math.min(T.sections.length-1,st.sec)];$("hlSec").innerHTML=`<b>${esc(sec.n)}</b> · ${(st.s/1000).toFixed(2)} km`;
  const L=HC.lead,ns=st.splits.length;let gap="";if(L&&L.splits&&ns&&L.splits[ns-1]!=null){const d=st.splits[ns-1]-L.splits[ns-1];gap=`split ${ns} <b style="color:${d<=0?"var(--good)":"var(--crit)"}">${d<=0?"−":"+"}${Math.abs(d).toFixed(2)}</b> vs ${esc(L.n)}`;}
  $("hlD").innerHTML=gap;

  const K=T.corners,c0=K[Math.min(K.length-1,st.k)],c1=K[Math.min(K.length-1,st.k+1)],ev=st.ev&&st.t-st.ev.t<2.5?st.ev:null;
  let nx="";if(st.dnf)nx=`<div class="hl-ev bad">${hillDnfWord(st.dnf.kind)} · ${esc(st.dnf.name)}</div>`;
  else if(st.off)nx=`<div class="hl-ev bad">${st.off.kind==="rail"?"INTO THE GUARDRAIL":st.off.kind==="bank"?"INTO THE BANK":"OFF · GRAVEL"} · +${st.off.T.toFixed(1)} s</div>`;
  else if(ev&&ev.kind==="moment")nx=`<div class="hl-ev warn">MOMENT! · ${esc(K[ev.k].name||"held it")}</div>`;
  else if(st.done)nx=`<div class="hl-ev good">SUMMIT · ${fmtHill(st.t)}</div>`;
  else nx=`<div class="hl-c">${hillCornerTxt(c0,HC.run.calls[c0.i])}</div>${c1!==c0?`<div class="hl-c dim">${hillCornerTxt(c1,HC.run.calls[c1.i])}</div>`:""}`;
  const nk=nx;if($("hlN").dataset.k!==nk){$("hlN").dataset.k=nk;$("hlN").innerHTML=nk;}
  const pc=Math.round(100*st.hpNow/HC.prep.ref.hp),cc=st.cool,mode=HC.auto?"auto":HC.push?"push":HC.lift?"lift":"steady";
  $("hlM").innerHTML=`<div class="peak"><b>${Math.round(st.hpNow)}</b><span>hp · ${pc}% of shop</span></div><div class="peak"><b style="color:${cc>112?"var(--crit)":cc>104?"var(--warn)":""}">${Math.round(cc)}<i>°C</i></b><span>water${st.derate<0.999?" · derate":""}</span></div><div class="peak"><b class="hl-mode ${mode}">${mode==="auto"?"AUTO":mode.toUpperCase()}</b><span>${HC.auto?"tap to take over":"commitment"}</span></div>`;
  hillBtnText();}
function hillBtnText(){const p=$("hillPush"),l=$("hillLift");if(!p||!HC||!HC.run)return;const st=HC.run.st,k=(HC.auto?"a":"m")+(st.done?"d":"")+(HC.push?"p":"")+(HC.lift?"l":"");if(p.dataset.k===k)return;p.dataset.k=k;
  if(st.done){p.innerHTML=`SUMMIT<small>tap to skip</small>`;l.innerHTML=`—<small>&nbsp;</small>`;}
  else if(HC.auto){p.innerHTML=`AUTO DRIVER<small>tap to take over</small>`;l.innerHTML=`LIFT<small>take over</small>`;}
  else{p.innerHTML=`PUSH<small>${HC.push?"committed":"hold into grippy corners"}</small>`;l.innerHTML=`LIFT<small>${HC.lift?"easing it in":"hold into dusty ones"}</small>`;}
  p.classList.toggle("on",!!HC.push);l.classList.toggle("on",!!HC.lift);
  const s=$("hillSpdB");if(s)s.textContent=HC.speed+"×";}
function hillCtl(){if(!HC||HC.auto)return null;return{c:HC.push?HILL_C.push:HC.lift?HILL_C.lift:HILL_C.steady};}
function hillTakeOver(){if(!HC||!HC.auto||HC.run.st.done)return;HC.auto=false;HC.took=Math.round(HC.run.st.s);buzz([20]);toast("You have it — hold PUSH or LIFT into each corner");}
function hillStart(){
  const k=hillEnvFix(),opt=hillOpt(),snap=testSnap(),env=stdEnv();let prep;
  try{prep=hillPrepFor(snap.cfg);}catch(err){testing=false;renderTest();toast("The engine wouldn't run at altitude");return;}
  if(prep.fails.length){testing=false;toast(`It wouldn't make the summit — ${String(prep.fails[0]).toLowerCase()} on the dyno first`);if(career()){C().cash+=testCost();hud();}renderTest();return;}
  $("app").classList.add("onstrip");
  const seed=hillSeed(k),field=wxField(hillWithRv(k,hillField(k,seed,true)),k),calls=SIM.hillCalls(seed);if(career())(C().hillWk=C().hillWk||{})[k]=C().week;
  const rs=career()?(seed+7919*(C().hillRuns=(C().hillRuns||0)+1))>>>0:Math.floor(Math.random()*1e9);
  const run=SIM.hillNew(prep,Object.assign({seed:rs,calls,plan:SIM.hillPlan(calls,1,rs)},opt));
  const lead=field.filter(f=>f.t!=null).sort(hillCmp)[0]||null;
  HC={suVis:SIM.setupVis(opt.setup),run,prep,opt,k,snap,env,seed,field,lead,auto:S.env.hillDrive!=="you",took:null,speed:+S.env.hillSpd||4,cam:S.env.hillCam||"auto",push:false,lift:false,pre:2.5,last:performance.now(),finished:false,skip:false,doneAt:null,lastPtr:0,acc:0,color:carPaint()};
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("hillCtl").style.display="";hillHudInit();$("hillPush").dataset.k="";hillHud();
  $("testProg").classList.remove("done");sfx("start");
  scrollCtlIntoView("hillCtl");
  let hudT=0;
  const step=()=>{if(!HC||HC.finished)return;const now=performance.now(),dt=Math.min(0.1,(now-HC.last)/1000);HC.last=now;const st=HC.run.st;
    if(HC.pre>0)HC.pre-=dt;else if(!st.done){HC.acc+=dt*HC.speed;let n=0;while(HC.acc>=0.02&&!st.done&&n++<800){HC.run.step(0.02,hillCtl());HC.acc-=0.02;}if(n>=800)HC.acc=0;}
    if(st.done&&HC.doneAt==null){HC.doneAt=now;if(st.dnf){failFlash(300);}else{winFlash();buzz([30,40,30,40,90]);}}
    if(st.ev&&st.ev!==HC.lastEv){HC.lastEv=st.ev;if(st.ev.kind!=="moment"){buzz([60,30,60]);sfx("mudslap");if(st.ev.kind!=="rail"&&typeof foley==="function")foley("gravel");}else buzz([25]);}
    if(ENGINE_VIS.setHill)ENGINE_VIS.setHill({on:true,su:HC.suVis,course:HC.run.T,s:st.s,v:st.v,d:st.d,g:st.g+1,rpm:st.rpm,thr:st.thr,brk:st.brk,lat:st.latUse,off:st.off?st.off.kind:null,dnf:st.dnf?st.dnf.kind:null,ev:st.ev&&st.t-st.ev.t<1?st.ev.kind:null,
      ch:HC.opt.ch,aero:HC.opt.aero,color:HC.color,cam:HC.cam,pre:HC.pre>0,done:st.done,night:false,dt:dt*(HC.pre>0||st.done?1:HC.speed)});
    if((hudT+=dt)>0.08||st.done){hudT=0;hillHud();}
    run.on=true;run.rpm=st.done?run.rpm+(HC.run.car.idle-run.rpm)*Math.min(1,dt*3):HC.pre>0?HC.run.car.idle+800*Math.max(0,Math.sin(now/180)):st.rpm;run.load=st.done?0:Math.max(0.05,st.thr);$("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*st.s/HC.run.T.len)+"%";
    if(st.done&&(HC.skip||now-HC.doneAt>(st.dnf?2200:2600)))hillFinish();else requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function hillPress(which){if(!HC||HC.finished)return;const st=HC.run.st;if(st.done){hillSkip();return;}
  if(HC.auto){hillTakeOver();if(which==="lift")HC.lift=true;return;}
  if(which==="lift"){HC.lift=true;HC.push=false;}else{HC.push=true;HC.lift=false;}buzz(6);hillBtnText();}
function hillRelease(which){if(!HC)return;if(which==="lift")HC.lift=false;else HC.push=false;hillBtnText();}

function hillSkip(){if(!HC||HC.finished)return;const st=HC.run.st;HC.pre=0;if(!HC.auto&&HC.took==null&&st.s>1)HC.handed=Math.round(st.s);let n=0;while(!st.done&&n++<120000)HC.run.step(0.02,null);HC.skip=true;if(HC.doneAt==null)HC.doneAt=performance.now()-3000;}
(()=>{const bind=(id,w)=>{const b=$(id);
  holdBtn(b,()=>HC,()=>hillPress(w),()=>hillRelease(w),()=>{hillPress(w);setTimeout(()=>hillRelease(w),400);});};
  bind("hillPush","push");bind("hillLift","lift");
  $("hillSkip").addEventListener("click",()=>hillSkip());
  $("hillSpdB").addEventListener("click",()=>{if(!HC)return;HC.speed=HC.speed>=8?1:HC.speed*2;S.env.hillSpd=HC.speed;hillBtnText();$("hillSpdB").textContent=HC.speed+"×";save();});
  $("hillCamB").addEventListener("click",()=>{const ids=HILL_CAMS.map(c=>c[0]),cur=HC?HC.cam:S.env.hillCam,nx=ids[(ids.indexOf(cur)+1)%ids.length];S.env.hillCam=nx;if(HC)HC.cam=nx;$("hillCamB").textContent="Cam · "+HILL_CAMS.find(c=>c[0]===nx)[1];save();});})();
function hillFinish(){
  if(!HC||HC.finished)return;HC.finished=true;const {run:R0,prep,opt,k,snap,env,field}=HC,C0=SIM.HILL_CLASSES[k],same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setHill)ENGINE_VIS.setHill({on:false});$("app").classList.remove("onstrip");}},HC.skip?300:1800);
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("hillCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const r=R0.result(),T=R0.T;
  const me={n:engineName().slice(0,26),me:true,t:r.time,dnf:r.dnf?r.dnf.kind:null,splits:r.splits,hp:Math.round(prep.ref.hp),turbo:prep.kind==="turbo",ch:opt.ch};
  const rows=field.map(f=>Object.assign({},f)).concat([me]).sort(hillCmp);
  Object.assign(r,{field:rows,place:rows.indexOf(me)+1,of:rows.length,clsName:C0.n,tier:C0.tier,auto:HC.auto&&HC.took==null,took:HC.took,handed:HC.handed||null,chName:SIM.CHASSIS[opt.ch].n,tyreName:SIM.HILL_TYRES[opt.tyre].n,aeroName:SIM.HILL_AERO[opt.aero].n,
    secNames:T.sections.map(s=>s.n),lead:HC.lead?{n:HC.lead.n,t:HC.lead.t,splits:HC.lead.splits}:null});
  if(r.dnf)r.place=rows.indexOf(me)+1;
  if(typeof crowdAfter==="function")crowdAfter("hill",{broke:!!r.dnf,edge:!!(r.dnf&&r.dnf.kind==="edge")});
  r.suBal=+SIM.hillCar(prep,opt).bi.toFixed(2);if(!r.dnf)suTipHill(r,prep,opt);
  if(same&&!r.dnf&&!ff){const RR=recBucket("hill"),was=RR[k];if(!was||r.time<was.t){RR[k]=Object.assign({t:r.time,splits:r.splits.slice(),ch:opt.ch},recTag());r.pb=was?{was:was.t}:{first:true};if(was)setTimeout(()=>toast(`CLASS RECORD · ${fmtHill(r.time)} (was ${fmtHill(was.t)})`),2700);}}
  r.wx=wxSnap("hill");const res=Object.assign({},prep.refRes,{hill:r});S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const pl=ordN(r.place)+" of "+r.of,sc=r.dnf?(r.dnf.kind==="edge"?"over the edge at "+r.dnf.name:r.dnf.kind==="boil"?"boiled over in "+r.dnf.name:r.dnf.kind==="stall"?"couldn't climb the grade":"flagged off in "+r.dnf.name):fmtHill(r.time);
  if(career()&&same){addWear(0.6+(r.coolPeak>112?0.4:0)+(r.dmg>0?0.3:0),hKey(snap.h));
    if(r.dnf){C().rep=Math.max(0,C().rep-(r.dnf.kind==="edge"?2:1));logEvent(`Cloudsplitter Peak: ${C0.n} — DNF, ${sc}`,"bad");toast(`DNF · ${sc}`);}
    else{const purse=Math.round((HILL_PURSE[r.place-1]||0)*(HILL_PAY[C0.tier]||1)/10)*10,rep=(HILL_REP[r.place-1]||0)+1;r.purse=purse;r.rep=rep;C().cash+=purse;C().rep+=rep;
      logEvent(`Cloudsplitter Peak: ${C0.n} — ${sc}, ${pl}${purse?", purse "+fmt$(purse):""}`,r.place<=3?"good":"");toast(`${sc} · ${ordN(r.place)}${purse?" · "+fmt$(purse):""}`);}
    spEvent("hill",{win:!r.dnf&&r.place===1,finish:!r.dnf&&r.place>1&&r.place<=3,record:!!(r.pb&&r.pb.was),k,t:r.dnf?null:r.time});hud();checkGoals();}
  else toast(r.dnf?`DNF · ${sc}`:`${sc} · ${pl}`);
  if(!career())delete HILL_SB[Object.keys(SIM.HILL_CLASSES).indexOf(k)+1];
  achCheck({type:"hill",r});
  HC.run=null;HC.prep=null;save();recompute();renderTest();revealVerdict();
}
function hillRedraw(){const l=lastForChart();if(S.env.testType==="hill"&&l&&l.hill)drawHillChart(l.hill);}




const RAID_SIMRATE=40,RAID_FRAME_MAX=4000,RAID_SKIP_MS=24;


const RAID_VIEW={poses:4,clip:2.5,replay:2.6,slow:0.38,stageMs:1400,holdMs:1500,coastMs:900,brake:8,maxMs:11000};
const RAID_SOLID=["solidAxleCoil","solidAxleLeaf","beamLeaf","beamCoil","coilLink","leafAxle","rearBeamLeaf","rearBeamCoil"];

function raidViewDims(T){const R=T.truck.ride,W=T.truck.wear,p=T.truck.build.parts;
  return{a:R.cgToFront,b:R.cgToRear,track:R.track,rF:W.front.axle.wheelRadius,rR:W.rear.axle.wheelRadius,solidF:RAID_SOLID.includes(p.frontSusp),solidR:RAID_SOLID.includes(p.rearSusp),
    bead:/bead/i.test(p.wheels||""),bump:[R.front.bumpTravel,R.rear.bumpTravel]};}


function raidSnd(o,st){if(!o||!st)return;const t=+st.thumps||0,b=+st.brks||0;
  if(o.t==null||t<o.t||b<o.b){o.t=t;o.b=b;return;}
  if(t>o.t){o.t=t;sfx("thunk");}if(b>o.b){o.b=b;sfx("clank");}}

function raidView(now){const V=RD.view,R=RD.r;if(!V||!ENGINE_VIS.setRaid)return null;
  const hot=R.s.oilTemp.map(t=>Math.max(0,Math.min(1.2,(t-RAID_AIR)/Math.max(1,RD.redC+273.15-RAID_AIR))));
  const st=ENGINE_VIS.setRaid({on:true,cls:RD.k,color:carPaint(),dims:V.dims,road:R.road,lens:V.lens,lapLen:V.lap,clip:V.clip,clipId:V.id,rate:V.rate,focus:V.focus,coast:V.coast,hot});
  raidSnd(V.snd||(V.snd={}),st);
  if(st&&!V.seen){V.seen=true;V.stageUntil=now+RAID_VIEW.stageMs;}
  if(st&&st.want&&!R.done&&now>=V.stageUntil&&R.poses&&R.poses.count>10){V.clip=SIM.raidLastPoses(R.poses,RAID_VIEW.clip);V.id++;V.rate=1;}
  return st;}
function raidHudInit(){$("raidLive").innerHTML=`<div class="rdh rdlh"><div class="rd-spd"><b id="rdlV">0</b><i>km/h</i></div><div class="rd-g"><b id="rdlL">1</b><i id="rdlLi">lap</i></div><div class="rd-lt"><b id="rdlO">20</b><i>hottest oil °C</i></div><div class="rd-lt"><b id="rdlW">0%</b><i>worst wear</i></div></div>
  <canvas id="rdlCv" class="rdlcv" aria-label="The hottest damper's oil temperature so far, against its red line" role="img"></canvas><div class="ph-lbl" style="margin-top:4px"><span id="rdlP"></span><span id="rdlD"></span></div>`;}
function raidHud(){if(!RD||!RD.r)return;const r=RD.r,s=r.s,v=$("rdlV");if(!v)return;let hot=0;for(const t of s.oilTemp)if(t>hot)hot=t;
  const red=RD.redC,hc=hot-273.15,w=SIM.raidWorstDamage(r.run.w);
  v.textContent=Math.round(r.lapSpeed*3.6*(r.rig.pieces[r.piece]?r.rig.pieces[r.piece].pace:1));$("rdlL").textContent=r.lap;$("rdlLi").textContent=`lap of ${r.rig.maxLaps}`;
  const o=$("rdlO");o.textContent=Math.round(hc);o.style.color=hc>=red?"var(--crit)":hc>=RD.warmC?"var(--warn)":"";
  const ww=$("rdlW");ww.textContent=Math.round(w*100)+"%";ww.style.color=w>=0.8?"var(--crit)":w>=0.5?"var(--warn)":"";
  $("rdlP").innerHTML=r.done?(r.run.w.broken?`<b>Broke</b> · ${esc((RAID_FAIL_W[r.run.w.broken.kind]||{n:"something gave"}).n)}`:"<b>All laps done</b>"):`<b>${r.piece===0?"Washboard":"Rough gravel"}</b> · ${((r.run.w.distance-r.lapStart)/1000).toFixed(2)} km into the lap`;
  $("rdlD").textContent=`${(r.run.w.distance/1000).toFixed(1)} km`;
  const H=r.history,cv=$("rdlCv");if(cv&&H.oil.length>1){const n=H.oil.length,st=Math.max(1,Math.floor(n/240)),xs=[],oil=[];for(let i=0;i<n;i+=st){xs.push(H.distance[i]/1000);oil.push(H.oil[i]-273.15);}
    xs.push(r.run.w.distance/1000);oil.push(hc);
    raidPlot(cv,{xs,x0:0,x1:Math.max(2,xs[xs.length-1]),lines:[{v:oil,col:"#d97757",w:2}],warm:RD.warmC,limit:red,small:true});}
  const b=$("raidSpdB");if(b)b.textContent=RD.speed+"×";}

function raidRpm(r){const id=S.cfg.idle||850,red=S.cfg.redline||6000,f=Math.min(1,r.lapSpeed/33);return id+(red-id)*(0.3+0.45*f);}
function raidStart(){
  const k=raidEnvFix(),c=raidClsOf(k),snap=testSnap(),refund=()=>{if(career()){C().cash+=testCost();hud();}};let res,T;
  try{res=SIM.simulate(snap.cfg,stdEnv({testType:"pull"}));}catch(err){testing=false;refund();renderTest();toast("The engine wouldn't run");return;}
  if(res.fails&&res.fails.length){testing=false;refund();toast(`It wouldn't make a lap: ${String(res.fails[0]).toLowerCase()} on the dyno first`);renderTest();return;}
  try{T=raidTruckFor(k,res);}catch(err){testing=false;refund();renderTest();toast("That truck can't be built");console.error("[raid]",err);return;}
  if(T.probs.length){testing=false;refund();toast("Can't run: "+raidProbTxt(T.probs[0],k));renderTest();return;}
  const rig=SIM.RAID_RIGS.washboardLadder,r=SIM.raidStartLaps(T.truck.ride,T.truck.wear,rig,RAID_SEED,{airTemp:RAID_AIR,poses:RAID_VIEW.poses});
  const dm=T.truck.ride.front.damper,t0=performance.now(),lens=rig.pieces.map(p=>p.length),b=T.truck.ride.cgToRear;
  
  const view={id:0,clip:[{t:0,distance:b,piece:0,x:b,speed:0,ground:0,z:0,pitch:0,roll:0,wheelZ:[0,0,0,0]}],rate:1,focus:null,coast:false,dims:raidViewDims(T),lens,lap:lens.reduce((s,x)=>s+x,0),stageUntil:t0+RAID_VIEW.stageMs,seen:false,endAt:0};
  RD={k,cls:c,snap,res,T,rig,r,speed:+S.env.raidSpd||2,last:t0,finished:false,skip:false,doneAt:null,acc:0,warmC:dm.warmFrom-273.15,redC:dm.redLine-273.15,was:raidBest(k),view};
  $("app").classList.add("onstrip");
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("raidCtl").style.display="";raidHudInit();raidHud();
  $("testProg").classList.remove("done");sfx("start");scrollCtlIntoView("raidCtl");
  let hudT=0;
  const step=()=>{if(!RD||RD.finished)return;const now=performance.now(),dt=Math.min(0.1,(now-RD.last)/1000);RD.last=now;const R=RD.r,V=RD.view;
    if(!R.done&&(RD.skip||!V.seen||now>=V.stageUntil)){if(RD.skip){const t0=performance.now();while(!R.done&&performance.now()-t0<RAID_SKIP_MS)SIM.raidAdvanceLaps(R,2000);}
      else{RD.acc+=dt*RAID_SIMRATE*RD.speed*500;const n=Math.min(RAID_FRAME_MAX,Math.floor(RD.acc));if(n>0){SIM.raidAdvanceLaps(R,n);RD.acc-=n;}if(RD.acc>RAID_FRAME_MAX)RD.acc=0;}}
    if(R.done&&RD.doneAt==null){RD.doneAt=now;const bk=R.run.w.broken;
      if(bk){failFlash(300);V.clip=SIM.raidLastPoses(R.poses,RAID_VIEW.replay);V.rate=RAID_VIEW.slow;V.focus={corner:bk.corner,kind:bk.kind,zone:bk.zone||null};}
      else{winFlash();buzz([30,40,30,40,90]);V.clip=SIM.raidLastPoses(R.poses,1.2);V.rate=1;V.coast=true;}
      if(V.clip.length<2)V.clip=[V.clip[V.clip.length-1]||{t:0,distance:b,piece:0,x:b,speed:0,ground:0,z:0,pitch:0,roll:0,wheelZ:[0,0,0,0]}];V.id++;V.ends0=null;}
    const vs=raidView(now);
    if(R.done&&vs&&V.ends0==null)V.ends0=vs.ends;
    if(R.done&&vs&&!V.endAt&&(V.coast||vs.ends>V.ends0))V.endAt=now+(V.coast?1000*(1.2+V.clip[V.clip.length-1].speed/RAID_VIEW.brake)+RAID_VIEW.coastMs:RAID_VIEW.holdMs);
    if(R.lap!==RD.lapSeen){if(RD.lapSeen&&!R.done)buzz(8);RD.lapSeen=R.lap;}
    if((hudT+=dt)>0.12||R.done){hudT=0;raidHud();}
    run.on=!R.done;run.rpm=R.done?run.rpm*0.9:raidRpm(R);run.load=R.done?0:0.45;$("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*R.lap/R.rig.maxLaps)+"%";
    const shown=V.seen?(V.endAt&&now>=V.endAt)||now-RD.doneAt>RAID_VIEW.maxMs:now-RD.doneAt>1600;
    if(R.done&&(RD.skipEnd||shown))raidFinish();else requestAnimationFrame(step);};
  requestAnimationFrame(step);
}

function raidSkip(){if(!RD||RD.finished)return;if(RD.r.done){RD.skipEnd=true;return;}RD.skip=true;}
(()=>{$("raidSkip").addEventListener("click",()=>raidSkip());
  $("raidSpdB").addEventListener("click",()=>{if(!RD)return;RD.speed=RD.speed>=8?1:RD.speed*2;S.env.raidSpd=RD.speed;$("raidSpdB").textContent=RD.speed+"×";save();});})();

function raidPlan(id,b,T){const end=b.corner>=2?"rear":"front",ride=T.ride[end],wear=T.wear[end],WS=SIM.RAID_WARM_SHARE,K=273.15,share=l=>({warm:l*WS,limit:l});
  switch(id){
    case "oilTemp":return{sc:v=>v-K,warm:ride.damper.warmFrom-K,limit:ride.damper.redLine-K};
    case "travel":return{sc:v=>v*100,warm:(ride.bumpTravel-ride.bumpStopLength)*100,limit:ride.bumpTravel*100};
    case "load":return Object.assign({sc:v=>v/1000},share(wear.mount.ultimate/1000));
    case "hardStop":return Object.assign({sc:v=>v/1000},share(wear.bottoming.ultimate/1000));
    case "tireSquash":return{sc:v=>v*100,warm:wear.tire.bruiseFrom*100,limit:wear.tire.pinchAt*100};
    case "edge":return{sc:v=>v*100,warm:wear.tire.sharpEdge*100,limit:null};
    case "jointAngle":return Object.assign({sc:v=>v*180/Math.PI},share(wear.axle.maxAngle*180/Math.PI));
    case "jointTorque":case "frameFront":case "frameRear":return{sc:v=>v/1000,warm:null,limit:null};
    case "frameTwist":return Object.assign({sc:v=>v/1000},share(T.wear.frame.centre.ultimate/1000));
    default:return Object.assign({sc:v=>v*100},share(100));}}

function raidTraceKeep(tr,b,T){if(!tr||!tr.channels)return null;const F=SIM.RAID_FAILURES[b.kind],ids=(F.corner.length?F.corner:F.frame).filter(id=>Array.isArray(tr.channels[id]));
  return{dt:0.02,ch:ids.map(id=>{const p=raidPlan(id,b,T),v=tr.channels[id].filter((_,i)=>i%2===0).map(x=>+(+p.sc(x).toPrecision(4)));
    return{id,v,warm:p.warm!=null?+p.warm.toPrecision(4):null,limit:p.limit!=null?+p.limit.toPrecision(4):null};})};}

function raidHistKeep(H){const n=H.distance.length,m=Math.min(n,300),o={d:[],oil:[],wear:[]};
  for(let i=0;i<m;i++){const a=Math.floor(i*n/m),z=Math.max(a+1,Math.floor((i+1)*n/m));let oil=-Infinity,w=0;
    for(let j=a;j<z;j++){if(H.oil[j]>oil)oil=H.oil[j];if(H.wear[j]>w)w=H.wear[j];}
    o.d.push(Math.round(H.distance[z-1]));o.oil.push(+(oil-273.15).toFixed(1));o.wear.push(+(w*100).toFixed(1));}
  return o;}


function raidFixOk(t,end,b){const d=SIM.raidFindPart(b.parts.dampers),all=SIM.raidPartsFor(b.cls,"dampers"),set=b[end],c=d.clicks;
  if(t==="damperSize")return all.some(p=>p.heat>d.heat);
  if(t==="compression"){if(c.compHigh>0)return set.compHigh>-c.compHigh;if(c.compLow>0)return set.compLow>-c.compLow;return all.some(p=>p.clicks.compLow>0||p.clicks.compHigh>0);}
  if(t==="lessRebound"){if(c.rebound>0)return set.rebound>-c.rebound;return all.some(p=>p.clicks.rebound>0);}
  if(t==="spoolValve")return !d.spool&&all.some(p=>p.spool!==undefined);
  return true;}

function raidFixJump(t,end,b){const c=SIM.raidFindPart(b.parts.dampers).clicks,sl=k=>`set:${end}:${k}`;
  switch(t){
    case "damperSize":case "spoolValve":return "slot:dampers";
    case "compression":return c.compHigh>0?sl("compHigh"):c.compLow>0?sl("compLow"):"slot:dampers";
    case "lessRebound":return c.rebound>0?sl("rebound"):"slot:dampers";
    case "springRate":return sl("springRate");case "bumpStops":return sl("bumpStop");case "rideHeight":return sl("preload");case "limitStraps":return sl("droopLimit");case "tirePressure":return sl("tirePressure");
    case "mounts":return "slot:"+(end==="front"?"frontSusp":"rearSusp");case "axles":return "slot:axles";case "tireCasing":return "slot:tires";case "beadlocks":return "slot:wheels";
    case "frame":case "gussets":return "slot:frame";}
  return "";}
function raidFixList(b,build){const end=b.corner>=2?"rear":"front";
  return SIM.RAID_FAILURES[b.kind].fixes.filter(t=>raidFixOk(t,end,build)).slice(0,3).map(t=>({t,j:raidFixJump(t,end,build)}));}
function raidFinish(){
  if(!RD||RD.finished)return;RD.finished=true;const {k,cls,snap,res,T,rig}=RD,same=testSame(snap),L=SIM.raidLapResult(RD.r),bk=L.broken,build=T.truck.build;
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRaid)ENGINE_VIS.setRaid({on:false});$("app").classList.remove("onstrip");}},1800);
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("raidCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const laps=L.laps,lastLap=laps[laps.length-1],K=273.15,dmgOf=l=>{let m=0;for(const a of Object.values(l.damage))for(const x of a)if(x>m)m=x;return m;};
  const r={cls:k,rig:"washboardLadder",laps:laps.length,maxLaps:rig.maxLaps,topKmh:lastLap?+(lastLap.speed*3.6).toFixed(1):0,mass:Math.round(T.truck.mass),hp:raidHp(T.eng.power),
    hotC:Math.round(laps.reduce((m,l)=>Math.max(m,...l.peakTemp),0)-K),bottoms:laps.reduce((n,l)=>n+l.bottomOuts,0),warmC:Math.round(RD.warmC),redC:Math.round(RD.redC),
    lapRows:laps.map(l=>({lap:l.lap,kmh:+(l.speed*3.6).toFixed(1),oil:Math.round(Math.max(...l.peakTemp)-K),bot:l.bottomOuts,dmg:Math.round(dmgOf(l)*100),end:Math.round(l.endDistance)})),
    hist:raidHistKeep(L.history),broken:bk?{kind:bk.kind,corner:bk.corner,zone:bk.zone,lap:L.brokenLap,kmh:+(bk.speed*3.6).toFixed(1),fatigue:!!bk.fatigue}:null,
    trace:bk?raidTraceKeep(L.trace,bk,T.truck):null,fixes:bk?raidFixList(bk,build):[],was:RD.was?{laps:+RD.was.laps,kind:RD.was.kind||null}:null};
  raidChOn=0;
  const score=x=>(+x.laps)+(x.kind?0:0.5);
  if(same&&!ff){const P=recBucket("raid"),was=raidBest(k),me={laps:r.laps,kmh:r.broken?r.broken.kmh:r.topKmh,kind:bk?bk.kind:null};
    if(!was||score(me)>score(was)||(score(me)===score(was)&&me.kmh>+was.kmh)){P[k]=Object.assign(me,recTag());r.pb=true;}}
  const res2=Object.assign({},res,{raid:r});S.last={hash:snap.h,cfg:snap.cfg,env:stdEnv(),res:res2};
  const W=bk?RAID_FAIL_W[bk.kind]:null,sc=bk?`${W.n} on lap ${r.broken.lap} at ${Math.round(r.broken.kmh)} km/h`:`all ${r.laps} laps, nothing broke`;
  if(career()&&same){addWear(0.3,hKey(snap.h));logEvent(`${RAID_VENUE}: ${cls.name}, ${sc}`,bk?"":"good");hud();}
  toast(bk?sc:`Lasted ${sc}`);
  if(same)achCheck({type:"raid",r});
  RD.r=null;save();recompute();renderTest();revealVerdict();
}























const RAID_FREE=["summerSprint","summerRaid","midsummerSprint","nationalRaid","autumnRaid","longOne","winterSprint","winterRaid"];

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

const RAID_WX_W={thaw:["Thaw","The gravel goes soft: long, soft ruts, less grip, and the driver slows down, the heavy truck most. The ruts work the springs more than the dampers, so the oil runs cool: it costs time more than parts.","The gravel goes soft and the driver eases off."],
  dust:["Dust storm","The driver can't see the road ahead, so most ruts and holes come up unseen and are hit at speed, like at night outside the lamps, and the wind is hot. Slower, but harder on the truck: think about Conserve.","Dust everywhere: the driver can't see the ruts."],
  whiteout:["Whiteout","Blowing snow and hardly any view: the driver slows down, drifts and heaves hit harder, the wind is colder, and the tightest corner comes up unseen.","Blowing snow: the driver can hardly see."]};
const RAID_FUEL_W={1:"a full tank",0.75:"three-quarters of a tank",0.5:"half a tank",0.25:"a quarter of a tank"};
const RAID_WEAR_DAY=0.2;






const RAID_SUMP_OIL=1.5,RAID_SUMP_HOLE=0.5,RAID_ENG_JOB={hours:2,cost:250,cut:0.5,from:0.3},RAID_ENG_RISK=[0.12,0.9,0.6];
const rdHk=()=>career()&&typeof C().raidHk==="string"&&/^[0-9a-z]{1,12}$/.test(C().raidHk)?C().raidHk:null;

function rdEngW(){const hk=rdHk();if(!hk)return null;const b=Number.isFinite(C().raidBud)&&C().raidBud>=1&&C().raidBud<=1e4?C().raidBud:10,W=C().wear&&typeof C().wear==="object"?C().wear:{};
  const p=Number.isFinite(+W[hk])&&+W[hk]>=0?+W[hk]:0;return{passes:+p.toFixed(2),budget:b,w:Math.min(1.5,p/b)};}

const rdEw=()=>career()&&Number.isFinite(C().raidEw)&&C().raidEw>=0&&C().raidEw<1e4?C().raidEw:0;
function rdEwAdd(n){if(career())C().raidEw=+(rdEw()+n).toFixed(2);}

function rdEngRisk(e){return e&&e.w>=1?Math.min(RAID_ENG_RISK[2],RAID_ENG_RISK[0]+RAID_ENG_RISK[1]*(e.w-1)):0;}

function rdEngGone(s,len){const e=rdEngW(),p=rdEngRisk(e);if(!p)return null;
  const r=rnRng((Math.imul(SIM.raidSeedOf(s)>>>0,2654435761)^Math.imul(s.stage+1,40503)^Math.round(e.passes*100))>>>0);return r()<p?len*(0.1+0.85*r()):null;}

function rdEngJobOk(s){return !!rdEngW()&&rdEw()>=RAID_ENG_JOB.from&&!SIM.raidIsMarathonNight(s);}
const rdEngCut=()=>Math.min(rdEngW().passes,rdEw()*RAID_ENG_JOB.cut);
const rdEngJob=()=>({kind:"engine",part:"engine",index:0,hours:RAID_ENG_JOB.hours,cost:RAID_ENG_JOB.cost,spare:null});
function rdEngHtml(s){const e=rdEngW();if(!e)return "";const p=rdEngRisk(e),c=e.w>=1?"rd-hot":e.w>0.6?"rd-warm":"rd-cool",sump=+s.under.sump||0;
  let h=`<p class="hint ${c}">Engine: ${raidN(e.passes,1)} of ${e.budget} passes of wear (${Math.round(e.w*100)}%).${p?` Past its budget: about a ${Math.round(p*100)}% chance it lets go today, and that ends the raid.`:""}</p>`;
  if(sump>=0.05)h+=`<p class="hint rd-warm">The dented oil pan leaks: between top-ups the engine runs low on oil, so today wears it about ${Math.round(RAID_SUMP_OIL*sump*100)}% more.</p>`;
  return h;}
const RAID_CLIPS_PER_LEG=7,RAID_BREAK_HOLD=1800;
const RDY={pace:"steady",cpPace:"steady",picked:new Set(),view:null,late:false,retire:0,ok:null,engJob:false,eng:null,dead:null};
let RS=null;


const rdClock=x=>{const s=Math.max(0,Math.round(+x||0)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=s%60;return `${h}:${String(m).padStart(2,"0")}:${String(z).padStart(2,"0")}`;};
const rdGap=x=>{const s=Math.max(0,Math.round(+x||0));return s<3600?`+${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:"+"+rdClock(s);};
const rdLost=x=>rdGap(x).slice(1);
const rdOrd=n=>{const t=n%100,o=n%10;return n+(t>=11&&t<=13?"th":o===1?"st":o===2?"nd":o===3?"rd":"th");};
const rdKm=(m,d)=>raidN((+m||0)/1000,d||0);
const rdUp=t=>t.charAt(0).toUpperCase()+t.slice(1);

const rdBand=(v,warm,hot)=>v>=hot?"rd-hot":v>=warm?"rd-warm":"rd-cool";
const rdBandW=c=>c==="rd-hot"?"Over the limit":c==="rd-warm"?"Warm":"Normal";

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
  const W=ok(raw.wear)?raw.wear:{};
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
  const P=raw.pay;
  if(ph==="done"&&ok(P)&&int(P.place,1,99)&&int(P.of,1,99)&&P.place<=P.of&&num(P.time,0,1e8)&&num(P.purse,0,1e8)&&num(P.rep,0,1e4)&&num(P.restock,0,1e8))s.pay={place:P.place,of:P.of,time:P.time,purse:P.purse,rep:P.rep,restock:P.restock};
  return s;}

function rdHeld(){return career()?C().raid:S.raid;}
function rdKeep(v){if(career())C().raid=v;else S.raid=v;RDY.ok=v||null;}
function raidDayFix(){const raw=rdHeld();if(raw==null)return null;if(!SIM.simLateOk)return null;if(RDY.ok&&RDY.ok===raw)return raw;
  let s=null;try{s=raidSafeDay(raw);}catch(e){s=null;}
  rdKeep(s);return s;}

function raidDayLock(){const s=raidDayFix();if(!s||s.phase==="done")return null;return{cls:s.entry.build.cls,parts:s.entry.build.parts,name:RAID_NAME[s.entry.raid][0]};}


function rdTierOf(id){return RAID_TIERS[RAID_TIER_OF[id]]||RAID_TIERS.regional;}
function rdFees(id,k,dv){const T=rdTierOf(id),d=RAID_DRV_TERMS[dv]||[0,0];return dev()?{fee:0,driver:0}:{fee:raidCash(T.fee,k),driver:raidCash(d[0]*T.driverFee,k)};}
function rdLastWk(id){const W=C().raidWk,w=W&&typeof W==="object"&&hasOwn(W,id)?W[id]:null;return typeof w==="number"&&isFinite(w)?w:null;}
function rdNextRun(id){const w=rdLastWk(id);return w===null?0:w+RAID_GAP;}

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

function rdMoneyHtml(id,k,dv){const T=rdTierOf(id),f=rdFees(id,k,dv),rk=T.repFor;
  return `<p class="hint">${T.n} raid · entry ${fmt$(f.fee)}, ${RAID_DRV[dv][0]} ${fmt$(f.driver)}${dev()?" (free in dev mode)":""}. Prizes: ${T.prizes.map((p,i)=>`${rdOrd(i+1)} ${fmt$(raidCash(p,k))}`).join(", ")}. Rep: +${rk[0]} to finish, +${rk[1]} on the podium, +${rk[2]} for a win. The bivouac's parts come out of the shop's cash, the spares used are bought again at the end, and each day wears the engine.</p>`;}
function rdRecLine(id,k){const o=recBucket("raids")[id+":"+k];if(!o||typeof o!=="object"||!(+o.runs>0))return "";const b=Math.round(+o.best)||0,w=Math.round(+o.wins)||0,n=Math.round(+o.runs);
  return `<p class="hint">Your best here in this class: ${b?rdOrd(b):"—"}${+o.time>0?` in ${rdClock(+o.time)}`:""} · ${n} ${n===1?"finish":"finishes"}${w?`, ${w} ${w===1?"win":"wins"}`:""}.</p>`;}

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


function raidDayHtml(){if(!SIM.simLateOk)return `<p class="hint">Loading the raids…</p>`;
  const s=raidDayFix();
  if(RS)return `<p class="hint"><b>Day ${RS.run.stage+1} under way</b> · the live card above follows the truck. Pace calls come at each checkpoint.</p>`;
  if(!s)return rdEntryHtml();
  if(RDY.view==="results"&&s.results.length)return rdResultsHtml(s);
  if(s.phase==="morning")return rdMorningHtml(s);
  if(s.phase==="bivouac")return rdBivouacHtml(s);
  return rdFinalHtml(s);}

function raidDayLabel(){if(!SIM.simLateOk)return "Raids · loading…";const s=raidDayFix();
  if(RS)return "Stage in progress";if(!s){const id=rdRaidPick(),f=career()?rdFees(id,raidEnvFix(),rdDrvPick()):null;return `Enter the raid · ${RAID_NAME[id][0]}${f&&f.fee+f.driver?" · "+fmt$(f.fee+f.driver):""}`;}
  if(RDY.view==="results"&&s.results.length)return s.phase==="done"?"Final results":SIM.raidIsMarathonNight(s)?"To the marathon bivouac":"To the bivouac";
  if(s.phase==="morning")return `Start day ${s.stage+1} · ${RAID_TAG[SIM.raidOf(s).stages[s.stage].tag]||"the stage"}`;
  if(s.phase==="bivouac")return "Done for the night";
  return "Enter another raid";}
function rdSegs(raid){return raid.stages.reduce((a,st)=>a.concat(st.segments),[]);}

function rdRaidOutlook(truck,raid){const all=rdSegs(raid),pass=1-SIM.raidGuardShare(truck),through=SIM.raidUnderOutlook(truck,all,"steady"),g=rdGuards(truck);let h="";
  if(through/Math.max(0.01,pass)<0.8)h+=`<p class="hint rd-cool">Fast and smooth: hardly a rock reaches the underside, so guards are mostly weight here.</p>`;
  else{const n=raidN(through,through<10?1:0);h+=`<p class="hint ${rdBand(through,1,3)}">Rocky: about ${n} rock hits expected ${g?`to get past ${g}`:"on the underside, with no guards,"} over the raid at Steady.</p>`;}
  const o=SIM.raidStuckOutlook(truck,all,"steady");
  if(o.stuck<0.15)h+=`<p class="hint rd-cool">Firm ground: little chance of getting stuck, so a recovery kit is mostly weight here.</p>`;
  else h+=`<p class="hint ${rdBand(o.tows,0.1,0.3)}">Soft or rocky in places: about a ${rdChance(o.stuck)}% chance of getting stuck over the raid at Steady, and ${rdChance(o.tows)}% that ${SIM.raidHasKit(truck)?"it's past what your recovery kit can do":"the shovel can't do it and the sweep truck tows the truck out (a lost stage)"}.</p>`;
  return h;}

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

const RAID_ICE_W={quiet:["rd-cool","Quiet"],creaking:["rd-warm","Booms and creaks"],cracks:["rd-hot","Cracks"]};
function rdIceHtml(spec,truck,drv){if(!spec.ice)return "";
  const rows=rdT().paces.map(p=>{const r=SIM.raidIceAtPace(spec,truck,drv,p),w=RAID_ICE_W[r.band];return `<li class="${w[0]}">${RAID_PACE_W[p][0]}: ${raidN(r.use*100)}% of what the ice holds · ${w[1]}</li>`;}).join("");
  return `<div class="lbl"><span>Lake ice</span></div><p class="hint" style="margin-top:0">${raidN(spec.ice.cm)} cm at the thinnest, somewhere on each lake (the roadbook doesn't say where). The truck weighs ${raidN(truck.runMass/1000,1)} t. Near the speed of the slow wave it pushes through the water under the ice, the ice bends more.</p><ul class="rdlist">${rows}</ul><p class="hint">Creaking is the warning. If it cracks, the truck stops, backs off onto thick ice and takes the shore track round, on packed snow, for the rest of that lake.</p>`;}
function rdIceNote(n){return `km ${rdKm(n.at,1)}: the ice boomed and creaked under the truck (${raidN(n.use*100)}% of what it holds), and held.`;}
function rdWinter(s){const r=SIM.raidOf(s);return !!(r&&r.season==="winter");}

function raidDayCharges(){if(!SIM.simLateOk)return false;const s=raidDayFix();return !!s&&s.phase==="morning"&&RDY.view!=="results";}
function rdRetireHtml(){const armed=Date.now()-RDY.retire<3000;return `<button class="btn sm ghost rdretire" data-rdd="retire">${armed?"Tap again to retire":"Retire from the raid"}</button>`;}

function rdTable(title,rows,rec,s){const lead=rows.length?rows[0].time:0;
  return `<div class="rtop rdtab"><span>${title}</span>${rows.map((r,i)=>{const rv=rec?rec.rivals.find(x=>x.id===r.who):null,tr=rv&&rv.trouble&&hasOwn(RAID_TROUBLE,rv.trouble.kind)?`${RAID_TROUBLE[rv.trouble.kind]}, lost ${rdLost(rv.trouble.lost)}`:"";
    return `<div class="${r.who==="you"?"me":""}"><b>${i+1}</b><span class="nm">${esc(rdEntrant(r.who,s))}${tr||(rv&&rv.late)?`<small>${[tr,rv&&rv.late?"towed in":""].filter(Boolean).join(" · ")}</small>`:""}</span><span>${i===0?rdClock(r.time):rdGap(r.time-lead)}</span></div>`;}).join("")}</div>`;}

function rdStopTxt(st){const km=raidN(st.at/1000,1),lost=rdLost(st.lost);
  if(hasOwn(RAID_UNDER_W,st.kind))return `km ${km}: a rock got under the truck and dented the ${RAID_UNDER_W[st.kind]}. The crew patched it. ${lost} lost.`;
  if(st.kind==="bogged"||st.kind==="hungUp"){const how=RAID_STUCK_W[st.kind],dep=rdDepth(+st.depth||0);
    return st.fix==="sweep"?`km ${km}: ${how}, ${dep}: too deep for anything on the truck. Nobody hurt; the crew waited for the sweep truck, which towed it out. The stage is lost.`:`km ${km}: ${how}, ${dep}. ${RAID_OUT_W[st.fix]||""} ${lost} lost.`;}
  if(st.kind==="ice")return `km ${km}: the ice cracked under the truck. The crew backed off onto thick ice and took the shore track. ${lost} lost.`;
  if(st.kind==="slide")return `km ${km}: too fast for the grip, the truck slid wide into a snowbank. Nobody hurt; the crew got it out. ${lost} lost.`;
  const W=hasOwn(RAID_FAIL_W,st.kind)?RAID_FAIL_W[st.kind]:null,where=st.kind==="fade"?"":st.kind==="frame"?`, ${st.zone||"centre"} of the frame`:`, ${RAID_CORNER[st.corner]||"one corner"}`;
  return `km ${km}: ${W?W.n:"Trouble"}${where}. ${RAID_STOP_FIX[st.fix]||""} ${lost} lost.${st.estimated?" (No replay: it happened off camera.)":""}`;}

function rdStopWhy(stops,build){const seen=new Set();let h="";
  for(const st of stops){if(!hasOwn(RAID_FAIL_W,st.kind)||seen.has(st.kind))continue;seen.add(st.kind);const W=RAID_FAIL_W[st.kind],end=st.corner>=2?"rear":"front";
    const fx=SIM.RAID_FAILURES[st.kind].fixes.find(t=>t!=="pace"&&raidFixOk(t,end,build)),j=fx?raidFixJump(fx,end,build):"",w=fx?RAID_FIX_W[st.kind+":"+fx]||RAID_FIX_W[fx]:"";
    h+=`<p class="hint"><b>${W.n}</b>: ${W.why}${w?` Next time: ${w.charAt(0).toLowerCase()+w.slice(1)}${j.startsWith("set:")?` (the ${end} axle's settings, which you can change tomorrow morning)`:j?" (a part: after the raid)":""}.`:""}</p>`;}
  
  const studs=/^studded/.test(String(build&&build.parts&&build.parts.tires||""));
  if(stops.some(st=>st.kind==="slide"))h+=`<p class="hint"><b>Into the snowbank</b>: the tightest corner on ice or snow came up faster than the tyres could grip. Next time: ${studs?"one pace call lower on the ice and snow legs":"studded tyres (a part: after the raid), or Steady on the ice and snow legs"}.</p>`;
  if(stops.some(st=>st.kind==="ice"))h+=`<p class="hint"><b>The ice cracked</b>: the truck was too heavy for the ice at that speed. Next time: Conserve on the ice legs (the lake's slow wave bends it most near a steady speed), or a lighter truck: fewer spares, less fuel, lighter parts.</p>`;
  return h;}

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

function rdFinalHtml(s){const t=SIM.raidStandings(s),pos=t.findIndex(x=>x.who==="you")+1,mine=t[pos-1],P=s.pay;let h="";
  if(P&&career())h=`<ul class="rdlist"><li class="${P.purse?"rd-cool":""}">Prize: ${P.purse?fmt$(P.purse):"none (prizes go to the top "+rdTierOf(s.entry.raid).prizes.length+")"}</li><li>Rep: +${raidN(P.rep)}</li>${P.restock?`<li>Spares bought again: ${fmt$(P.restock)}</li>`:""}</ul>`;
  return `<div class="rdhead">${RAID_NAME[s.entry.raid][0]}: final results</div><p class="hint" style="margin-top:0"><b>You finished ${rdOrd(pos)} of ${t.length} in class</b>, in ${rdClock(mine.time)}, with ${RAID_DRV[s.entry.driver][0]} driving.</p>`+h+rdRecLine(s.entry.raid,s.entry.build.cls)+rdTable("Overall",t,null,s);}


function rdRedraw(){const pn=$("panel"),sc=pn?pn.scrollTop:0;renderTest();if(pn)pn.scrollTop=sc;}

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
  const wi=career()?wearInfo(res):null;if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.peakHp*=f;res.peakTq*=f;res.power=res.power.map(t=>t*f);res.torque=res.torque.map(t=>t*f);}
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
  
  if(!$("rdsCard")){const c=document.createElement("div");c.id="rdsCard";$("raidCtl").insertBefore(c,$("raidCtl").querySelector(".rdbtns"));}$("rdsCard").innerHTML="";}
function rdSkipBtn(){const b=$("raidSkip"),R=RS;if(!b||!R)return;b.style.display=R.phase==="cp"?"none":"";b.textContent=R.run.leg+1>=R.run.legs.length?"SKIP TO THE FINISH ▸▸":"SKIP TO THE CHECKPOINT ▸▸";}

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
  let done=now-R.cStart>R.cDur+3000;
  if(st){if(c.broken){if(R.ends0==null)R.ends0=st.ends;if(!R.endAt&&st.ends>R.ends0)R.endAt=now+RAID_BREAK_HOLD;if(R.endAt&&now>=R.endAt)done=true;}else if(st.want&&now-R.cStart>400)done=true;}
  else if(now-R.cStart>=R.cDur)done=true;
  if(done){rdNextClip();if(R.phase!=="play")return;}
  R.raf=requestAnimationFrame(rdFrame);}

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

function rdStopSnd(st){if(hasOwn(RAID_UNDER_W,st.kind))sfx("thunk");else if(st.kind==="ice")sfx("icecrack");else if(st.kind==="slide"){if(typeof foley==="function")foley("gravel");}
  else if(st.kind==="bogged"||st.kind==="hungUp")sfx("mudslap");else if(st.estimated)sfx("clank");}

function rdEndLeg(){const R=RS;if(!R)return;cancelAnimationFrame(R.raf);R.quiet=true;rdShow(R.legEnd,0);R.quiet=false;run.on=false;
  if(R.dead)rdEngineOut();else if(R.run.status==="checkpoint")rdCheckpoint();else rdFinish();}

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

function rdFinish(){const R=RS;let late=R.run.late;try{SIM.raidFinishStage(R.s,R.run);}catch(e){console.error("[raid]",e);}
  const rec=R.s.results[R.s.results.length-1];if(rec&&!rec.stops.length&&!late)winFlash();
  if(career()&&rec){const pk={conserve:0.8,steady:1,push:1.4},p=rec.paces.reduce((a,x)=>a+(pk[x]||1),0)/Math.max(1,rec.paces.length),base=RAID_WEAR_DAY*p;
    const sump=(R.sump0+Math.max(0,Math.min(1,+R.s.under.sump||0)))/2,holes=rec.stops.filter(st=>st.kind==="sump").length,oil=base*RAID_SUMP_OIL*sump,hole=RAID_SUMP_HOLE*holes;
    addWear(+(base+oil+hole).toFixed(2),rdHk()||undefined);rdEwAdd(base+oil+hole);RDY.eng={day:R.s.results.length,base,oil,hole};}
  if(R.s.phase==="done")try{rdSettle(R.s);if(R.s.pay&&typeof crowdAfter==="function")crowdAfter("raid",{won:R.s.pay.place<=3});}catch(e){console.error("[raid]",e);}
  achCheck({type:"raidday",s:R.s});
  RDY.view="results";rdStop();if(curTab==="events")evTabSet("setup",true);}

function rdStop(){const R=RS;if(R){clearTimeout(R.timer);cancelAnimationFrame(R.raf);}RS=null;
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("raidCtl").style.display="none";$("raidSpdB").style.display="";$("raidSkip").style.display="";$("raidSkip").textContent="SKIP ▸▸";if($("rdsCard"))$("rdsCard").innerHTML="";
  $("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRaid)ENGINE_VIS.setRaid({on:false});$("app").classList.remove("onstrip");}},1500);
  save();renderTest();}






const PCW_RAID_CLIPS=3,PCW_RAID_HOLD=3500;
function pcwRaidWatch(){const L=pcS().last;if(!pcwOk(L)||PCW||testing)return;const P=pcwOpen(L);try{pcwRaidGo(P);}catch(e){pcwFail(e);}}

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
    let done=now-P.cStart>P.cDur+3000;
    if(st){if(bk){if(P.ends0==null)P.ends0=st.ends;if(!P.brkAt&&st.ends>P.ends0)P.brkAt=now+RAID_BREAK_HOLD;if(P.brkAt&&now>=P.brkAt)done=true;}else if(st.want&&now-P.cStart>400)done=true;}
    else if(now-P.cStart>=P.cDur)done=true;
    if(done)pcwRaidNext(P);}catch(e){pcwFail(e);return;}
  requestAnimationFrame(pcwRaidStep);}


const ovalLabel=t=>(t||ovalTk())==="clay"?"Dirt oval":"Paved oval";

function ovalSortRows(rows){return rows.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||b.laps-a.laps||(a.dnf?0:a.time-b.time)||(a.me?-1:b.me?1:0));}

function ovalWarm(k,n,tk){if(!n||!n.grid||n.stage!=="feature")return;const R=ovalRoster(k,n.seed),q=n.grid.map((id,g)=>[id,g]).filter(x=>x[0]!=="me");let i=0;
  const nx=()=>{if(i>=q.length||testing||n.stage!=="feature")return;const[id,g]=q[i++];try{ovalCarRun(R[id],k,n.seed,"feature",OVAL_FEAT,ovalGridOff(g),OVAL_HEAT,0.6,tk);}catch(e){}setTimeout(nx,50);};nx();}

function ovalHeatB(k,seed,tk){const R=ovalRoster(k,seed),ids=ovalSplit(seed).b,g=ids.slice();const cars=g.map((id,gi)=>ovalCarRun(R[id],k,seed,"heatB",OVAL_HEAT,ovalGridOff(gi),0,0.9,tk));
  const win=Math.min(...cars.filter(c=>!c.dnf).map(c=>c.fin));return ovalSortRows(cars.map(c=>Object.assign({id:c.id},ovalCutAt(c,win,OVAL_HEAT)))).map(r=>r.id);}
function ovalSplit(seed){const r=pullRand((seed^0x5E17)>>>0),ids=[0,1,2,3,4,5,6,7,8,9,10];for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}return{a:ids.slice(0,7),b:ids.slice(7)};}
function ovalHint(){const pv=ovalTT().surf==="asphalt",lb=ovalLabel();return career()?`<b>${lb}</b> · ${fmt$(ovalFee("street"))}–${fmt$(ovalFee("open"))} entry for the night: a ${OVAL_HEAT}-lap heat, then the ${OVAL_FEAT}-lap feature from the grid the heat sets. Needs a certified engine; one night a week, in one class, on either track. Opens at ${OVAL_REP} rep: ${SIM.OVAL_CLASSES.street.n} ${SIM.OVAL_CLASSES.street.rep}, ${SIM.OVAL_CLASSES.late.n} ${SIM.OVAL_CLASSES.late.rep}, ${SIM.OVAL_CLASSES.open.n} ${SIM.OVAL_CLASSES.open.rep}. Purses by finish, up to ${fmt$(OVAL_FPURSE[0]*OVAL_PAY[3])} in the feature. ${pv?"Heat and the long straights are the hard part: there is little dust, but the engine works flat out.":"Heat and radiator dust are the hard part: running in the car ahead's dirt clogs the grille."}`
  :`<b>${lb}</b> · a heat race, then the feature. It is one gear and a lot of throttle: hold <b>PUSH</b> to attack, <b>SAVE</b> to cool the engine and the tyres. <b>Space</b> pushes. Class by cubic inches.`;}

function ovalRunBtn(){if(S.env.testType!=="oval"||testing)return;const k=ovalEnvFix(),n=ovalNight(k),b=$("runTest");if(b.disabled)return;const cost=testCost();
  if(career()&&(n.stage==="done"||(n.stage==="heat"&&ovalOther(k)))){b.textContent=`Night over · next night wk ${C().week+1}`;$("dynoHint").innerHTML=ovalHint();return;}
  const txt=n.stage==="feature"?`Take the green · feature, from ${ordN(n.gridMe+1)}`:"Take the green · heat race";
  b.textContent=txt+(cost?" · "+fmt$(cost)+(fuelBill()>=50&&fuelBill()<cost?" (fuel "+fmt$(fuelBill())+")":""):"");$("dynoHint").innerHTML=ovalHint();}

function ovalHudInit(){$("ovalLive").innerHTML=`<div class="rdh hlh"><div class="rd-spd"><b id="ovV">0</b><i>km/h</i></div><div class="rd-g"><b id="ovP">–</b><i id="ovPi">place</i></div><div class="rd-lt"><b id="ovLap">0/${OV.laps}</b><i>lap</i></div><div class="rd-lt"><b id="ovT">0:00.0</b><i id="ovTi">clock</i></div></div>
  <div class="ph-bar hl-bar"><i class="fill" id="ovF"></i><i class="mk lead" id="ovL" style="left:0"></i></div>
  <div class="ph-lbl" style="margin-top:4px"><span id="ovA">—</span><span id="ovB"></span></div>
  <div class="hl-next" id="ovN"></div><div class="hl-meters" id="ovM"></div>`;}
function ovalRanks(t){const me=OV.p.st,L=OV.L,out=[{me:true,key:ovalMeProg(),c:null,t:OV.meCut?OV.meCut.t:0}];
  OV.cars.forEach(c=>{const a=ovalAt(c,t);if(!a){out.push({key:-1e9+(c.dnf?c.dnf.lap:0),c,out:true,t:0});return;}out.push({key:c.cut&&t>=c.cut.t?c.cut.s+1e-3*(1-c.cut.t/1e4):a.s,c,s:a.s,v:a.v,t:c.cut?c.cut.t:0});});
  out.sort((x,y)=>y.key-x.key);return out;}
function ovalMeProg(){const st=OV.p.st;return OV.meCut?Math.min(st.s,OV.meCut.s)+1e-3*(1-OV.meCut.t/1e4):st.s;}
function ovalHud(rk){if(!OV||!$("ovV"))return;const st=OV.p.st,t=st.t,pos=rk.findIndex(r=>r.me)+1,N=OV.laps,L=OV.L;
  $("ovV").textContent=Math.round(st.v*3.6);$("ovP").textContent=pos||"–";$("ovPi").textContent=`of ${OV.cars.length+1}`;
  $("ovLap").textContent=`${Math.min(N,st.lap+1)}/${N}`;$("ovT").textContent=fmtOvRace(t);$("ovTi").textContent=OV.pre>0?"on the grid":st.done?(st.broke?"out":"flag"):OV.stageName;
  $("ovF").style.width=(100*Math.min(1,Math.max(0,st.s)/(N*L))).toFixed(2)+"%";
  const leader=rk[0];$("ovL").style.left=(100*Math.min(1,Math.max(0,leader.me?st.s:(leader.s||0))/(N*L))).toFixed(2)+"%";
  const ahead=pos>1?rk[pos-2]:null,behind=pos<rk.length?rk[pos]:null,vv=Math.max(8,st.v),gp=(a,b)=>Math.abs((a.me?st.s:a.s||0)-(b.me?st.s:b.s||0))/vv;
  $("ovA").innerHTML=ahead&&!ahead.out?`<b>#${ahead.c?ahead.c.num:"—"}</b> ${ahead.c?esc(ahead.c.n):""} <b style="color:var(--crit)">+${gp(rk[pos-1],ahead).toFixed(1)}s</b>`:`<b>leading</b>`;
  $("ovB").innerHTML=behind&&!behind.out?`<b>#${behind.c?behind.c.num:"—"}</b> <b style="color:var(--good)">−${gp(rk[pos-1],behind).toFixed(1)}s</b>`:"";
  const fd=OV.feed.slice(-2).map(x=>`<div class="hl-c">${x}</div>`).join("");
  let nx=st.broke?`<div class="hl-ev bad">${ovalFailWord(st.broke)}</div>`:st.done?`<div class="hl-ev good">CHEQUERED · ${ordN(pos)}</div>`:OV.pre>0?`<div class="hl-ev">GREEN IN ${Math.ceil(OV.pre)}…</div>`:fd||`<div class="hl-c dim">Green flag. ${OV.stage==="heat"?"Eight laps":"Twenty-five laps"} to go.</div>`;
  if($("ovN").dataset.k!==nx){$("ovN").dataset.k=nx;$("ovN").innerHTML=nx;}
  const cc=st.cool,wr=Math.round(100*Math.min(1.2,st.wear)),mode=OV.auto?"auto":OV.push?"push":OV.save?"save":"steady";
  $("ovM").innerHTML=`<div class="peak"><b style="color:${cc>112?"var(--crit)":cc>104?"var(--warn)":""}">${Math.round(cc)}<i>°C</i></b><span>water${st.derate<0.999?" · derate":""}${st.radPack>0.35?" · clogged":""}</span></div><div class="peak"><b style="color:${wr>80?"var(--crit)":wr>55?"var(--warn)":""}">${wr}<i>%</i></b><span>tyres worn</span></div><div class="peak"><b class="hl-mode ${mode==="push"?"push":mode==="save"?"lift":mode==="auto"?"auto":""}">${mode.toUpperCase()}</b><span>${OV.auto?"tap to take over":st.slideT>0?"SLIDING":"pace"}</span></div>`;
  ovalBtnText();}
function ovalBtnText(){const p=$("ovalPush"),l=$("ovalSave");if(!p||!OV||!OV.p)return;const st=OV.p.st,k=(OV.auto?"a":"m")+(st.done?"d":"")+(OV.push?"p":"")+(OV.save?"s":"");if(p.dataset.k===k)return;p.dataset.k=k;
  if(st.done){p.innerHTML=`${st.broke?"OUT":"FLAG"}<small>tap to skip</small>`;l.innerHTML=`—<small>&nbsp;</small>`;}
  else if(OV.auto){p.innerHTML=`AUTO DRIVER<small>tap to take over</small>`;l.innerHTML=`SAVE<small>take over</small>`;}
  else{p.innerHTML=`PUSH<small>${OV.push?"attacking":"hold to attack the corners"}</small>`;l.innerHTML=`SAVE<small>${OV.save?"easing it":"hold to cool the engine"}</small>`;}
  p.classList.toggle("on",!!OV.push);l.classList.toggle("on",!!OV.save);const s=$("ovalSpdB");if(s)s.textContent=OV.speed+"×";}
function ovalTakeOver(){if(!OV||!OV.auto||OV.p.st.done)return;OV.auto=false;OV.took=Math.round(OV.p.st.lap);buzz([20]);toast("You have it — hold PUSH to attack, SAVE to cool it");}
function ovalPress(which){if(!OV||OV.finished)return;const st=OV.p.st;if(st.done){ovalSkip();return;}
  if(OV.auto){ovalTakeOver();if(which==="save")OV.save=true;return;}
  if(which==="save"){OV.save=true;OV.push=false;}else{OV.push=true;OV.save=false;}buzz(6);ovalBtnText();}
function ovalRelease(which){if(!OV)return;if(which==="save")OV.save=false;else OV.push=false;ovalBtnText();}

function ovalStart(){
  const k=ovalEnvFix(),e=S.env,C0=SIM.OVAL_CLASSES[k],n=ovalNight(k),stage=n.stage==="feature"?"feature":"heat",env=stdEnv();
  let res;try{res=SIM.ovalPrep(S.cfg,env);}catch(err){testing=false;renderTest();toast("The engine wouldn't run");return;}
  const wi=wearInfo(res);if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=res.torque.map(t=>t*f);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t*f);res.power=res.power.map(t=>t*f);res.peakTq*=f;res.peakHp*=f;res.wornBy=Math.round((1-f)*100);}
  $("app").classList.add("onstrip");
  const tk=ovalTk(),snap=testSnap(),hk=hKey(snap.h),roster=ovalRoster(k,n.seed),laps=stage==="heat"?OVAL_HEAT:OVAL_FEAT,L=SIM.ovalTrack(tk).len;let cars,gridMe,order;
  if(stage==="heat"){const sp=ovalSplit(n.seed),ids=sp.a.slice(),r=pullRand((n.seed^0x6A1D)>>>0);ids.push("me");for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
    order=ids;gridMe=ids.indexOf("me");cars=[];ids.forEach((id,g)=>{if(id!=="me")cars.push(ovalCarRun(roster[id],k,n.seed,"heat",laps,ovalGridOff(g),0,0.9,tk));});}
  else{order=n.grid.slice();gridMe=order.indexOf("me");cars=[];order.forEach((id,g)=>{if(id!=="me")cars.push(ovalCarRun(roster[id],k,n.seed,"feature",laps,ovalGridOff(g),OVAL_HEAT,0.6,tk));});}
  cars.forEach(c=>{c.cut=null;});
  if(career()&&stage==="heat"){n.hash=hKey(cfgHash(S.cfg));}
  const winAi=Math.min(...cars.filter(c=>!c.dnf&&c.fin!=null).map(c=>c.fin));
  const veh={cls:k,track:tk,tyre:e.ovalTyre,grille:e.ovalGrille,finalK:+e.ovalFinal,redline:S.cfg.redline,idle:SIM.isDiesel&&SIM.isDiesel(S.cfg)?720:Math.max(750,S.cfg.cam>70?1100:850),seed:career()?(n.seed+7919*(C().ovalRuns=(C().ovalRuns||0)+1))>>>0:Math.floor(Math.random()*1e9),laps,off:ovalGridOff(gridMe),night:SIM.ovalNight(n.seed,tk),
    moist:stage==="heat"?0.9:0.6,lap0:stage==="heat"?0:OVAL_HEAT,skill:e.ovalDrive!=="you"?1:0.9};
  if(wi&&wi.w>=1)veh.wornAt=Math.max(2,Math.round(laps*(0.3+0.5*Math.random())));
  veh.gap=(s,t)=>{let g=Infinity;for(let i=0;i<cars.length;i++){const a=ovalAt(cars[i],t);if(!a)continue;const d=(((a.s-s)%L)+L)%L;if(d<g&&d>1.2)g=d;}return g;};
  const p=SIM.ovalNew(res,veh);
  let meNum=(parseInt(hk,36)%97)+2;while(roster.some(q=>q.num===meNum))meNum=meNum%98+1;
  OV={p,res,env,veh,k,tk,L,stage,stageName:stage==="heat"?"heat":"feature",snap,hk,night:n,laps,cars,order,gridMe,winT:winAi,flagged:false,cutDone:false,meCut:null,auto:e.ovalDrive!=="you",took:null,push:false,save:false,speed:+e.ovalSpd||4,cam:e.ovalCam||"auto",pre:3,last:performance.now(),finished:false,skip:false,doneAt:null,acc:0,feed:[],posLaps:[],lapSeen:0,meNum,color:carPaint(),roster};
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("ovalCtl").style.display="";ovalHudInit();$("ovalPush").dataset.k="";
  $("testProg").classList.remove("done");sfx("start");
  scrollCtlIntoView("ovalCtl");
  let hudT=0;
  const step=()=>{if(!OV||OV.finished)return;const now=performance.now(),dt=Math.min(0.1,(now-OV.last)/1000);OV.last=now;const st=OV.p.st;
    if(OV.pre>0)OV.pre-=dt;
    else if(!st.done){OV.acc+=dt*OV.speed;let nn=0;while(OV.acc>=0.02&&!st.done&&nn++<800){OV.p.step(0.02,ovalCtl());OV.acc-=0.02;ovalWatch();}if(nn>=800)OV.acc=0;}
    if(st.done&&OV.doneAt==null){OV.doneAt=now;if(st.broke){failFlash(300);}else{winFlash();buzz([30,40,30,40,90]);}}
    const t=st.t,rk=ovalRanks(t),L2=OV.L,after=st.done?(now-OV.doneAt)/1000:0;
    const meS=st.done?(OV.meCut?OV.meCut.s+(st.broke?0:20)*after:st.s+(st.broke?0:20*after)):st.s;
    const carsV=[{me:true,s:meS,v:st.done?(st.broke?Math.max(0,st.v-8*after):20):st.v,color:OV.color,num:OV.meNum,n:engineName().slice(0,12),groove:1.6,slide:st.slideT>0?Math.min(1,st.slideT+0.2):0,thr:st.tf,brk:st.thr<0.02&&st.acc<-2?1:0,spin:Math.min(1,Math.max(0,st.spin-1))}];
    OV.cars.forEach(c=>{const a=OV.pre>0?{s:-ovalGridOff(OV.order.indexOf(c.id)),v:0}:ovalAt(c,t);carsV.push(a?{s:a.s,v:a.v,color:c.color,num:c.num,n:c.n,groove:c.groove,thr:0.6,brk:0}:{gone:true,s:0,v:0,color:c.color});});
    if(OV.pre>0){carsV[0].s=-OV.veh.off;carsV[0].v=0;}
    const top=rk.filter(r=>!r.out).slice(0,12).map(r=>r.me?{num:OV.meNum,n:"YOU",me:true}:{num:r.c.num,n:r.c.n.split(" ").pop()});
    if(ENGINE_VIS.setOval)ENGINE_VIS.setOval({on:true,track:SIM.ovalTrack(OV.tk),cars:carsV,pre:OV.pre>0,done:st.done&&after>0.4,flag:st.done?"checker":OV.pre>0?"yellow":st.lap>=OV.laps-1?"white":"green",cam:OV.cam,night:!!S.night,lastLap:st.lap>=OV.laps-1,toFlag:(OV.laps*L2-st.s)/Math.max(10,st.v),order:top,boardHead:OV.stage==="heat"?"HEAT RACE":"FEATURE",dt:dt*(OV.pre>0||st.done?1:OV.speed)});
    if((hudT+=dt)>0.1||st.done){hudT=0;ovalHud(rk);}
    run.on=true;run.rpm=st.done?run.rpm+(OV.veh.idle-run.rpm)*Math.min(1,dt*3):OV.pre>0?OV.veh.idle+900*Math.max(0,Math.sin(now/200)):st.rpm;run.load=st.done?0:Math.max(0.05,st.tf);$("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*Math.max(0,st.s)/(OV.laps*L2))+"%";
    if(st.done&&(OV.skip||now-OV.doneAt>(st.broke?2600:3400)))ovalFinish();else requestAnimationFrame(step);};
  requestAnimationFrame(step);
}

function ovalFlag(Tw){OV.cars.forEach(c=>ovalCutAt(c,Tw,OV.laps));OV.winT=Tw;OV.cutDone=true;}
function ovalWatch(){const st=OV.p.st,L=OV.L;
  if(!OV.cutDone&&!st.done&&isFinite(OV.winT)&&st.t>=OV.winT){OV.flagged=true;ovalFlag(OV.winT);}
  if(st.lap>OV.lapSeen){OV.lapSeen=st.lap;const rk=ovalRanks(st.t),pos=rk.findIndex(r=>r.me)+1,prev=OV.posLaps.length?OV.posLaps[OV.posLaps.length-1]:OV.gridMe+1;OV.posLaps.push(pos);
    const lt=st.laps[st.laps.length-1],best=Math.min.apply(null,st.laps),ah=pos>1?rk[pos-2]:null,gp=ah&&!ah.out?Math.abs(st.s-(ah.s||st.s))/Math.max(8,st.v):null;
    OV.feed.push(`<b>L${st.lap}</b> · <b>P${pos}</b>${pos<prev?` <span style="color:var(--good)">▲${prev-pos}</span>`:pos>prev?` <span style="color:var(--crit)">▼${pos-prev}</span>`:""} · ${lt.toFixed(2)}${lt<=best+1e-6?" <b style=\"color:var(--good)\">best</b>":""}${gp!=null?` · +${gp.toFixed(1)} s to P${pos-1}`:""}`);if(OV.feed.length>8)OV.feed.shift();
    if(OV.flagged&&!st.done){st.done=true;st.finish=st.t;st.stopWhy="flag";}}
  if(st.done&&!st.broke&&!OV.meCut)OV.meCut={t:st.t,s:st.lap*L};
  if(st.done&&!OV.cutDone)ovalFlag(st.broke?OV.winT:Math.min(OV.winT,st.t));}
function ovalSkip(){if(!OV||OV.finished)return;const p=OV.p,st=p.st;OV.pre=0;if(!OV.auto&&OV.took==null&&st.lap>0)OV.handed=st.lap;let n=0;while(!st.done&&n++<200000){p.step(0.04,OV.auto?null:ovalCtl());ovalWatch();}OV.skip=true;if(OV.doneAt==null)OV.doneAt=performance.now()-4000;}
(()=>{const bind=(id,w)=>{const b=$(id);
  holdBtn(b,()=>OV,()=>ovalPress(w),()=>ovalRelease(w),()=>{ovalPress(w);setTimeout(()=>ovalRelease(w),400);});};
  bind("ovalPush","push");bind("ovalSave","save");
  $("ovalSkip").addEventListener("click",()=>ovalSkip());
  $("ovalSpdB").addEventListener("click",()=>{if(!OV)return;OV.speed=OV.speed>=8?1:OV.speed*2;S.env.ovalSpd=OV.speed;ovalBtnText();$("ovalSpdB").textContent=OV.speed+"×";save();});
  $("ovalCamB").addEventListener("click",()=>{const ids=OVAL_CAMS.map(c=>c[0]),cur=OV?OV.cam:S.env.ovalCam,nx=ids[(ids.indexOf(cur)+1)%ids.length];S.env.ovalCam=nx;if(OV)OV.cam=nx;$("ovalCamB").textContent="Cam · "+OVAL_CAMS.find(c=>c[0]===nx)[1];save();});
  document.addEventListener("keydown",e=>{if(e.defaultPrevented||!OV||OV.finished||$("ovalCtl").style.display==="none"||typingIn(e.target)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key===" "||e.key==="Spacebar"){e.preventDefault();if(!e.repeat&&!OV.spaceHeld){OV.spaceHeld=true;OV.lastPtr=performance.now();ovalPress("push");}}});
  document.addEventListener("keyup",e=>{if(!OV||!OV.spaceHeld)return;if(e.key===" "||e.key==="Spacebar"){OV.spaceHeld=false;ovalRelease("push");}});})();

function ovalFinish(){
  if(!OV||OV.finished)return;OV.finished=true;const {p,res,env,k,tk,stage,snap,hk,night:n,laps:N}=OV,TT=SIM.ovalTrack(tk),C0=SIM.OVAL_CLASSES[k],same=testSame(snap),st=p.st,r=p.result(),failed=!!st.broke;
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setOval)ENGINE_VIS.setOval({on:false});$("app").classList.remove("onstrip");}},OV.skip?300:1800);
  testing=false;run.on=false;run.rpm=0;$("rpmbox").style.display="none";$("ovalCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const meLaps=st.lap,meT=failed?null:st.t;
  const win=Math.min(...OV.cars.filter(c=>!c.dnf&&c.fin!=null).map(c=>c.fin),(!failed&&meLaps>=N)?st.t:Infinity);
  const rows=OV.cars.map(c=>{const q=ovalCutAt(c,win,N);return{n:c.n,num:c.num,hp:c.hp,id:c.id,laps:q.laps,time:q.time,dnf:q.dnf,best:c.best};});
  const me={n:engineName().slice(0,26),num:OV.meNum,me:true,id:"me",laps:meLaps,time:meT,dnf:failed,best:isFinite(st.bestLap)?st.bestLap:null};
  rows.push(me);ovalSortRows(rows);const place=rows.indexOf(me)+1;
  Object.assign(r,{stage,cls:k,clsName:C0.n,tier:C0.tier,place,of:rows.length,field:rows,N,lapsDone:meLaps,auto:OV.auto&&OV.took==null,took:OV.took,gridMe:OV.gridMe+1,posLaps:OV.posLaps.slice(),finished:!failed,tyreName:SIM.OVAL_TYRES[env.ovalTyre]?SIM.OVAL_TYRES[env.ovalTyre].n:"",track:tk,trackName:TT.n,surf:TT.surf,night:SIM.ovalNight(n.seed,tk).name,ci:Math.round(SIM.ovalCi(res)),final:+(OV.veh.finalK||1).toFixed(2),muStart:+(SIM.ovalNight(n.seed,tk).mu).toFixed(2),dnfLap:failed?meLaps+1:null});
  r.time=meT;r.best=me.best;
  if(typeof crowdAfter==="function")crowdAfter("oval",{broke:failed,won:place===1&&!failed});
  const pl=ordN(place)+" of "+rows.length,sc=failed?`DNF · lap ${meLaps+1}`:`${ordN(place)}`;

  if(same&&career()){addWear((stage==="heat"?0.4:0.9)+(r.coolPeak>112?0.4:0),hk);
    if(failed){C().cert=null;C().rep=Math.max(0,C().rep-(stage==="feature"?2:1));logEvent(`${ovalLabel(tk)} ${stage}: ${C0.n} — ${r.broke==="head_lift"?"cooked it":"engine failed"} on lap ${meLaps+1}`,"bad");toast(`OUT · ${ovalFailWord(r.broke)}`);}
    else{const tab=stage==="heat"?OVAL_HPURSE:OVAL_FPURSE,purse=Math.round((tab[place-1]||0)*(OVAL_PAY[C0.tier]||1)/10)*10,rep=stage==="heat"?(place===1?1:0):((OVAL_FREP[place-1]||0)+1);r.purse=purse;r.rep=rep;C().cash+=purse;C().rep+=rep;
      logEvent(`${ovalLabel(tk)} ${stage}: ${C0.n} — ${ordN(place)} of ${rows.length}${purse?", purse "+fmt$(purse):""}`,place<=3?"good":"");toast(`${stage==="heat"?"Heat":"Feature"} · ${ordN(place)}${purse?" · "+fmt$(purse):""}`);}
    spEvent("oval",{win:!failed&&stage==="feature"&&place===1,finish:!failed&&stage==="feature"&&place>1&&place<=3,heat:stage==="heat"});hud();checkGoals();}
  else toast(failed?`OUT · ${ovalFailWord(r.broke)}`:`${stage==="heat"?"Heat":"Feature"} · ${pl}`);

    if(stage==="heat"){n.heat={place,of:rows.length,dnf:failed,time:meT,best:r.best,purse:r.purse||0};
    const bIds=ovalHeatB(k,n.seed,tk),aIds=rows.map(q=>q.id),g=[];
    for(let i=0;i<Math.max(aIds.length,bIds.length);i++){if(i<aIds.length)g.push(aIds[i]);if(i<bIds.length)g.push(bIds[i]);}
    n.grid=g;n.gridMe=g.indexOf("me");n.stage="feature";n.hash=hKey(cfgHash(S.cfg));r.nextGrid=n.gridMe+1;
    if(!failed)setTimeout(()=>toast(`Heat ${ordN(place)} — feature starts ${ordN(n.gridMe+1)}`),2800);
    setTimeout(()=>ovalWarm(k,n,tk),1500);}
  else{n.feat={place,of:rows.length,dnf:failed,time:meT,best:r.best,purse:r.purse||0};n.stage="done";}

  if(same&&!ff&&!failed){const RR=ovalRecs(tk),was=RR[k]||{};const nw=Object.assign({},was);
    if(r.best&&(!was.lap||r.best<was.lap)){nw.lap=+r.best.toFixed(3);r.pb={lap:was.lap||null};if(was.lap)setTimeout(()=>toast(`CLASS BEST LAP · ${r.best.toFixed(2)} s (was ${was.lap.toFixed(2)})`),2700);}
    if(stage==="feature"){nw.best=Math.min(was.best||99,place);if(place===1)nw.wins=(was.wins||0)+1;nw.feats=(was.feats||0)+1;}
    RR[k]=Object.assign(nw,recTag());}
  res.oval=r;res.ovalFailed=failed;res.ovalFailKind=failed?r.broke:null;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  achCheck({type:"oval",r,failed});
  if(stage==="feature"&&!career())delete OVAL_SB[ovalBK(k,tk)];
  OV.p=null;save();recompute();renderTest();
  revealVerdict();
}
function ovalRedraw(){const l=lastForChart();if(S.env.testType==="oval"&&l&&l.oval)drawOvalChart(l.oval);}


const BOAT_COLORS=[0x1d4787,0xb7261d,0x2c6b3a,0xe8c14a,0x6b3d8f,0x0e8a8a,0xd94e8f,0x8e8e8e];
function boatIdle(){return SIM.isDiesel(S.cfg)?650:Math.max(750,S.cfg.cam>70?1100:850);}
function boatVeh(k){const e=S.env;return{cls:k,pitch:e.boatPitch,imp:e.boatImp,gear:e.boatGear,trim:e.boatTrim,redline:S.cfg.redline,idle:boatIdle()};}
function boatSetN(n){if(career())C().boatN=n;else S.boatSb=n;}
function boatGauss(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307*r());}
function boatNew(k){const ix=Object.keys(SIM.BOAT_CLASSES).indexOf(k)+1;
  const seed=career()?(((C().boatSeed||(C().boatSeed=Math.floor(Math.random()*1e9)+1))^(C().week*7919)^(ix*104729))>>>0):(Math.floor(Math.random()*1e9)+1)>>>0;
  const C0=SIM.BOAT_CLASSES[k],F=C0.field,r=pullRand((seed^0x51AB0A7)>>>0),names=BOAT_DRV.slice(),hulls=(BOAT_HN[k]||BOAT_HN.outboard).slice(),pick=a=>a.splice(Math.floor(r()*a.length),1)[0],field=[];
  for(let i=0;i<7;i++){const skill=+(0.55+0.45*r()).toFixed(2);field.push({name:pick(names),boat:pick(hulls),hp:Math.round(Math.max(F.hp*0.6,F.hp+boatGauss(r)*F.sd)),dsl:r()<F.dsl,skill,
    rs:(seed+(i+1)*977)>>>0,rt:+(0.035+0.12*(1-skill)+0.05*r()).toFixed(3),red:r()<0.025,col:BOAT_COLORS[i%BOAT_COLORS.length]});}
  const d=[0,1,2,3,4,5,6,7];for(let i=7;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]];}
  const rounds=[[0,1,2,3].map(m=>({a:d[m*2],b:d[m*2+1],win:null}))];
  return{v:1,cls:k,seed,stage:0,field,rounds,rp:{},passes:[],done:false,place:null,wk:career()?C().week:null};}

const boatRivC=new Map();
function boatRival(N,i){const key=N.seed+":"+i;let R=boatRivC.get(key);if(R)return R;const f=N.field[i-1],C0=SIM.BOAT_CLASSES[N.cls];
  const res=SIM.bogAiRes(f.hp,f.dsl,f.rs);res.kg=Math.round((f.dsl?420:130)+f.hp*(f.dsl?0.9:0.07));
  if(C0.field.red){const rr=pullRand(f.rs^0x77);res.redline=C0.field.red[0]+Math.round(rr()*(C0.field.red[1]-C0.field.red[0])/100)*100;}
  const base={redline:res.redline,idle:f.dsl?650:850};let set=f.set;
  if(!set){const b=SIM.boatGuess(res,N.cls);set=f.set={gear:b.gear,trim:+(0.4*(f.skill-0.7)).toFixed(1)};if(b.pitch!=null)set.pitch=b.pitch;if(b.imp!=null)set.imp=b.imp;}
  R={res,veh:Object.assign({cls:N.cls},base,set)};if(boatRivC.size>40)boatRivC.clear();boatRivC.set(key,R);return R;}

function boatRivalPass(N,stage,i,keepTrace){const k=stage+":"+i,f=N.field[i-1];if(N.rp[k]&&!keepTrace)return N.rp[k];
  const R=boatRival(N,i),q=SIM.boatPass(R.res,Object.assign({},R.veh,{seed:(N.seed^(stage*131+i*7))>>>0,water:boatWaterAt(N,stage),rt:f.red&&stage===0?0:f.rt,noFail:true}),f.skill);
  const red=f.red&&stage===0,out={rt:red?-0.02:q.rt,et:q.et,mph:q.mph,dnf:q.dnf||null};
  if(!q.dnf&&q.et!=null&&pullRand((N.seed^(stage*977+i))>>>0)()<0.04)out.dnf="broke",out.et=null;
  N.rp[k]=out;return keepTrace?Object.assign({trace:q.trace,cut:out.dnf==="broke"?0.3+0.5*pullRand(N.seed^i)():null},out):out;}
function boatTot(p){return p.rt!=null&&p.rt<0?Infinity:p.et==null?1e6+(p.dist?-p.dist:0):p.rt+p.et;}

function boatJudge(a,b){const ra=a.rt!=null&&a.rt<0,rb=b.rt!=null&&b.rt<0;if(ra&&rb)return a.rt<b.rt?"b":"a";if(ra)return "b";if(rb)return "a";
  const ta=boatTot(a),tb=boatTot(b);return ta<=tb?"a":"b";}
function boatResolve(N,ri){for(const m of N.rounds[ri]){if(m.win!=null||m.a===0||m.b===0)continue;const pa=boatRivalPass(N,ri,m.a),pb=boatRivalPass(N,ri,m.b);m.pa=pa;m.pb=pb;m.win=boatJudge(pa,pb)==="a"?m.a:m.b;}}
function boatNext(N){const prev=N.rounds[N.stage],w=prev.map(m=>m.win),out=[];for(let i=0;i<w.length;i+=2)out.push({a:w[i],b:w[i+1],win:null});return out;}
function boatBtnText(t,sub){const b=$("boatBtn");const k=t+"|"+(sub||"");if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=t+(sub?`<small>${sub}</small>`:"");}
function boatBreak(kind){BT.failed=true;BT.failKind=kind;run.fail=true;run.failKind=FAIL_VISUAL[kind]||"rod";failFlash();}
function boatStart(){
  $("app").classList.add("onstrip");
  const k=boatEnvFix();let N=boatLive();
  if(!N||N.cls!==k){N=boatNew(k);boatSetN(N);if(career())(C().boatWk=C().boatWk||{})[k]=C().week;}
  const env=stdEnv(),res=SIM.boatPrep(S.cfg,env);
  const wi=wearInfo(res);if(wi&&wi.w>0){const f=1-0.05*Math.min(1,wi.w);res.torque=res.torque.map(t=>t*f);if(res.naTorque)res.naTorque=res.naTorque.map(t=>t*f);res.power=res.power.map(t=>t*f);res.peakTq*=f;res.peakHp*=f;res.wornBy=Math.round((1-f)*100);}
  boatResolve(N,N.stage);
  const m=boatMyMatch(N),oi=m.a===0?m.b:m.a,stage=N.stage,water=boatWaterAt(N,stage),opp=boatRivalPass(N,stage,oi,true),of=N.field[oi-1];
  const snap=testSnap(),hk=hKey(snap.h),veh=boatVeh(k);veh.water=water;veh.seed=career()?(N.seed^(stage*7919+(C().boatRuns=(C().boatRuns||0)+1)))>>>0:Math.floor(Math.random()*1e9);if(wi&&wi.w>=1)veh.wornAt=0.6+Math.random()*3;
  const p=SIM.boatRun(res,veh),C0=SIM.BOAT_CLASSES[k];
  BT={p,res,env,veh,k,hk,snap,N,stage,water,oi,opp,of,auto:S.env.boatDrive==="auto",took:null,t0:performance.now(),green:null,last:performance.now(),down:false,tc:0,foul:false,failed:false,failKind:null,doneAt:null,lastPtr:0,hops:0,blown:false,color:0xff7a1a,
    label:BOAT_RND[stage],ox:0,ov:0,oDone:false};
  BT.green=BT.t0+3000;
  ENGINE_VIS.setAutoRotate(false);$("rpmbox").style.display="block";$("boatCtl").style.display="";$("boatBtn").dataset.k="";$("boatBtn").disabled=false;
  $("testProg").classList.remove("done");sfx("start");boatHud();
  scrollCtlIntoView("boatCtl");
  const step=()=>{if(!BT||BT.finished)return;const now=performance.now();const dt=Math.min(0.25,(now-BT.last)/1000);BT.last=now;const st=p.st;
    if(now>=BT.green){let left=Math.min(dt,(now-BT.green)/1000);while(left>1e-6&&st.t<60){const d=Math.min(0.02,left);left-=d;const c=boatCtl(st);p.step(d,c.thr,c.trim);}}
    else if(BT.down&&!BT.foul&&!BT.auto){BT.foul=true;buzz([60,30,60]);}
    if(st.broke&&!BT.failed)boatBreak(st.broke);
    if(st.hops>BT.hops){BT.hops=st.hops;sfx("mudslap");}
    if(!BT.rooster&&st.v>1){BT.rooster=true;if(typeof foley==="function")foley("rooster");}
    if(st.blown&&!BT.blown)buzz([12]);BT.blown=st.blown;
    const og=now<BT.green?0:st.t,o=boatOppAt(og);BT.ox=o.x;BT.ov=o.v;BT.oDone=o.done;
    if(st.done&&BT.doneAt==null&&(BT.oDone||st.t-st.doneT>1.2)){BT.doneAt=now;const w=boatWinNow();if(w===true){winFlash();buzz([30,40,30,40,90]);}else buzz([40]);}
    if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat(boatVisFrame(now,dt));
    boatHud();
    run.on=true;
    if(BT.failed)run.rpm=Math.max(0,run.rpm-380);else run.rpm=st.rpm;
    run.load=BT.failed||st.done?0:st.foot;
    $("rpmLbl").textContent=Math.round(run.rpm/10)*10;
    $("testProg").style.width=Math.min(100,100*st.x/SIM.BOAT_FT)+"%";
    if(BT.doneAt==null||(now-BT.doneAt<2600&&!BT.skip))requestAnimationFrame(step);else boatFinish();};
  requestAnimationFrame(step);
}

function boatCtl(st){if(BT.failed)return{thr:0,trim:0};if(BT.auto){const a=BT.p.auto(1);return a;}return{thr:BT.down?1:0,trim:BT.tc};}

function boatOppAt(t){const tr=BT.opp.trace||[];if(t<=0||!tr.length)return{x:0,v:0,done:false,bow:0,pl:0};
  const cut=BT.opp.dnf&&BT.opp.cut!=null?tr[Math.min(tr.length-1,Math.floor(tr.length*BT.opp.cut))].t:Infinity;
  let i=1;const tt=Math.min(t,cut);while(i<tr.length&&tr[i].t<tt)i++;const a=tr[i-1],b=tr[Math.min(i,tr.length-1)],f=b.t>a.t?Math.max(0,Math.min(1,(tt-a.t)/(b.t-a.t))):0;
  let x=a.x+(b.x-a.x)*f,v=a.v+(b.v-a.v)*f;const end=tr[tr.length-1];
  if(t>cut){const dt=t-cut,v1=Math.max(0,v-dt*9);x+=(v+v1)/2*Math.min(dt,v/9);v=v1;}
  else if(t>end.t){const dt=t-end.t,v1=Math.max(0,end.v-dt*12);x=end.x+(end.v+v1)/2*Math.min(dt,end.v/12);v=v1;}
  return{x,v,done:t>=Math.min(cut,end.t)};}
function boatWinNow(){const st=BT.p.st;const me={rt:BT.foul?-0.01:st.rt,et:BT.failed||st.dnf?null:st.et,dist:st.x};return boatJudge(me,BT.opp)==="a";}

function boatVisFrame(now,dt){const st=BT.p.st,o=BT.opp,og=now<BT.green?0:st.t,tl=(now-BT.t0)/1000,pre=now<BT.green;
  const tree={pre:tl>0.6,stage:tl>1.0,amb:pre?Math.max(0,Math.min(3,Math.floor((tl-1.5)/0.5)+1)):0,green:!pre,redMe:BT.foul,redOpp:!!(o.rt!=null&&o.rt<0)};
  const oo=boatOppAt(og),C0=SIM.BOAT_CLASSES[BT.k];
  return{on:true,phase:pre?"tree":st.done?"done":"run",cls:BT.k,hull:C0.hull,drive:C0.drive,dt,night:!!S.night,water:BT.water,tree,
    me:{x:st.x,v:st.v,rpm:BT.failed?run.rpm:st.rpm,thr:st.foot,trim:st.trim,bow:st.bow,pl:st.pl,slip:st.slip,blown:st.blown,air:st.air,porp:st.porp,walk:st.walk,lr:st.Lr,hop:st.hopV,flip:st.dnf==="blowover",hook:st.dnf==="hooked",stuff:st.dnf==="stuffed",failed:BT.failed,color:BT.color,smoke:BT.res.diesel?0.5:0.08},
    opp:{x:oo.x,v:oo.v,bow:oo.v>1?Math.max(0,6.5*Math.exp(-Math.pow((oo.v/9-1)/0.8,2)))+2:0,pl:Math.min(1,Math.max(0,(oo.v/9-0.6))),thr:oo.done?0:og>(o.rt||0)?1:0,color:BT.of.col,name:BT.of.name,flip:o.dnf==="blowover"&&oo.done},
    finish:st.finished,meEt:st.et,meMph:st.mph,oppEt:oo.done?o.et:null,oppMph:oo.done?o.mph:null,won:BT.doneAt!=null?boatWinNow():null,skip:!!BT.skip};}

function boatHud(){if(!BT)return;const st=BT.p.st,now=performance.now(),pre=now<BT.green,L=SIM.BOAT_FT,pc=v=>Math.min(100,100*Math.max(0,v)/L);
  const t=pre?0:Math.max(0,st.t-(st.rt||st.t)),stat=BT.failed||st.dnf||BT.foul?"broke":st.finished?"full":"";
  const say=BT.failed?"BROKE":BT.foul?"RED LIGHT":st.dnf?({blowover:"blew over",hooked:"hooked",stuffed:"stuffed it",time:"stuck on the hump"}[st.dnf]||"DNF"):st.finished?`${st.mph.toFixed(1)} mph`:pre?(now>BT.t0+1500?"ambers…":"staged"):st.phase==="line"?"GREEN!":Math.round(st.v*2.237)+" mph";
  const big=st.finished?`${st.et.toFixed(3)}<i>s</i>`:`${Math.round(st.x*3.28084)}<i>ft</i>`;
  const ratio=st.T/Math.max(1,BT.p.Tc0*(1+Math.pow(st.v/12,2))),lp=Math.min(100,Math.round(ratio/1.4*100)),tr=SIM.boatTrimRange(),tp=v=>Math.round(100*(v-tr[0])/(tr[1]-tr[0]));
  const f=st.v/(SIM.BOAT_HULLS[BT.p.hull].vh),opt=f<0.8?-2:f>2.2?BT.p.opt:-2+(BT.p.opt+2)*Math.min(1,Math.max(0,(f-0.8)/1.4));
  const warn=st.dnf?"":st.Lr>0.75?`<b style="color:var(--crit)">NOSE LIGHT</b>`:st.walk>0.4?`<b style="color:var(--crit)">CHINE WALK</b>`:st.porp>0.3?`<b style="color:var(--warn)">PORPOISING</b>`:st.blown?`<b style="color:var(--crit)">BLOWN OUT</b>`:st.air?`<b style="color:var(--info)">AIRBORNE</b>`:st.debris?`<b style="color:var(--warn)">${st.debris.kind==="grate"?"STICK IN THE GRATE":"WEED"}</b>`:`blowout past 100%`;
  $("boatLive").innerHTML=`<div class="ph"><div class="ph-top ${stat}"><b>${big}</b><span>${BT.label} · vs ${esc(BT.of.name)}<br>${say}</span></div>
    <div class="ph-bar"><i class="fill" style="width:${pc(st.x)}%"></i><i class="mk lead" style="left:${pc(BT.ox)}%"></i></div><div class="ph-lbl"><span>0</span><span>${esc(BT.of.boat)} <b>${Math.round(BT.ox*3.28084)} ft</b></span><span>1,000 ft</span></div>
    <div class="ph-lbl"><span>Water <b>${esc(BT.water.name)}</b></span><span>${BT.water.wind>=0?"head":"tail"}wind <b>${Math.abs(BT.water.wind).toFixed(1)} m/s</b></span></div></div>
    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>${BT.p.jet?"Pump":"Prop"} load <b>${Math.round(ratio*100)}%</b></span><span>${warn}</span></div>
    <div class="ph-bar"><i class="zone" style="left:${Math.round(100/1.4)}%;width:${100-Math.round(100/1.4)}%"></i><i class="fill${st.blown?" ra":""}" style="width:${lp}%"></i></div>
    <div class="ph-lbl"><span>Trim <b>${st.trim>=0?"+":""}${st.trim.toFixed(1)}°</b></span><span>${f<1?"in for the hump":"out with speed"}</span></div>
    <div class="ph-bar"><i class="sw" style="left:${Math.max(0,tp(opt-0.6))}%;width:${tp(opt+0.6)-tp(opt-0.6)}%"></i><i class="nd ${st.porp>0.3||st.walk>0.3||st.Lr>0.7?"hot":Math.abs(st.trim-opt)<0.7?"ok":""}" style="left:${Math.min(99,Math.max(1,tp(st.trim)))}%"></i></div></div>
    <div class="ph-row"><div class="peak"><b>${Math.round(st.v*2.237)}</b><span>mph</span></div><div class="peak"><b>${Math.round(st.slip*100)}<i>%</i></b><span>slip</span></div><div class="peak"><b style="color:${st.cool>100?"var(--crit)":st.cool>80?"var(--warn)":""}">${Math.round(st.cool)}<i>°C</i></b><span>water</span></div></div>`;
  const tIn=$("boatTrimIn"),tOut=$("boatTrimOut");if(tIn){tIn.classList.toggle("on",BT.tc<0);tOut.classList.toggle("on",BT.tc>0);}
  if(BT.failed)boatBtnText("BROKE","tap to skip");
  else if(BT.doneAt!=null||st.done){const w=BT.doneAt!=null?boatWinNow():null;boatBtnText(w===true?"WIN":w===false?"LOSS":st.finished?`${st.et.toFixed(3)} S`:"DNF","tap to skip");}
  else if(BT.auto)boatBtnText(pre?"AUTO DRIVER":"AUTO",pre?"it leaves on the green":"tap throttle or trim to take over");
  else if(pre)boatBtnText(BT.foul?"RED LIGHT":"WAIT FOR THE GREEN",BT.foul?"you left early — run it out":"then hold for throttle");
  else if(BT.down)boatBtnText(st.blown?"BLOWN OUT — FEATHER":st.air?"AIRBORNE — LIFT":f<1.1?"THROUGH THE HUMP":"ON PLANE",st.blown?"ease off until it hooks up":"trim out with speed");
  else boatBtnText(st.phase==="line"?"GO!":"FEATHERED","hold for throttle");}
function boatTakeOver(){if(!BT||!BT.auto)return;const st=BT.p.st;BT.auto=false;BT.took=st.phase==="line"?0:Math.round(st.x*3.28084);BT.down=st.foot>0.5;toast("You have it");}
function boatPress(){if(!BT||BT.finished)return;const st=BT.p.st,now=performance.now();if(st.done||BT.failed||BT.doneAt!=null){boatSkip();return;}
  if(BT.auto){if(now<BT.green){toast("The auto driver has the light");return;}boatTakeOver();}
  BT.down=true;if(now<BT.green&&!BT.foul){BT.foul=true;buzz([60,30,60]);}}
function boatRelease(){if(!BT)return;BT.down=false;}
function boatTrim(d){if(!BT||BT.finished)return;if(BT.auto){if(performance.now()<BT.green)return;boatTakeOver();}BT.tc=d;}

function boatSkip(){if(!BT||BT.finished)return;const p=BT.p,st=p.st;
  if(!st.done){if(performance.now()<BT.green)BT.green=performance.now();let n=0;while(!st.done&&n++<3000){const c=BT.auto?p.auto(1):{thr:BT.down?1:p.auto(1).thr,trim:BT.tc};p.step(0.02,c.thr,c.trim);}if(st.broke&&!BT.failed)boatBreak(st.broke);}
  if(ENGINE_VIS.boatSkip)ENGINE_VIS.boatSkip();BT.skip=true;if(BT.doneAt==null)BT.doneAt=performance.now()-2600;}
function boatFinish(){
  if(!BT||BT.finished)return;BT.finished=true;const {p,res,env,k,snap,hk,N,stage,oi}=BT;const r=p.result(),failed=BT.failed,C0=SIM.BOAT_CLASSES[k],same=testSame(snap);
  setTimeout(()=>{if(!testing){if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat({on:false});$("app").classList.remove("onstrip");}},2200);
  testing=false;run.on=false;run.fail=false;run.rpm=0;$("rpmbox").style.display="none";$("boatCtl").style.display="none";$("testProg").classList.add("done");setTimeout(()=>{$("testProg").style.width="0";},700);ENGINE_VIS.setAutoRotate(null);
  const me={rt:BT.foul?-0.01:r.rt,et:failed||r.dnf?null:r.et,mph:r.mph,dist:r.dist,dnf:failed?"broke":r.dnf};
  const op=BT.opp,won=boatJudge(me,op)==="a";
  if(typeof crowdAfter==="function")crowdAfter("boat",{broke:failed,won:won&&!failed});
  const mm=boatMyMatch(N);if(mm){mm.win=won?0:oi;mm.pa=mm.a===0?me:op;mm.pb=mm.a===0?op:me;}
  r.match={label:BT.label,stage,opp:BT.of.name,boat:BT.of.boat,hp:BT.of.hp,oppRt:op.rt,oppEt:op.et,oppMph:op.mph,oppDnf:op.dnf,won,foul:BT.foul,margin:me.et!=null&&op.et!=null&&!BT.foul&&!(op.rt<0)?+(boatTot(me)-boatTot(op)).toFixed(3):null};
  r.clsName=C0.n;r.tier=C0.tier;r.auto=BT.auto||BT.took!=null?{took:BT.took}:null;r.at=Date.now();
  if(failed){r.broke=r.broke||BT.failKind;r.failKind=r.failKind||BT.failKind;}
  N.passes.push({stage,et:me.et,mph:me.mph,rt:me.rt,dnf:me.dnf||null,won});
  let place=null;if(!won||failed)place=stage===2?2:stage===1?3:5;else if(stage===2)place=1;
  if(place){N.done=true;N.place=place;}else{const nx=boatNext(N);N.stage++;N.rounds[N.stage]=nx;}
  if(N.stage<3&&!N.done)boatResolve(N,N.stage);
  r.night={place,stage,label:BT.label,cls:k,done:N.done};
  if(same)boatPb(r,failed||BT.foul);
  res.boat=r;res.boatFailed=failed;res.boatFailKind=failed?BT.failKind:null;S.last={hash:snap.h,cfg:snap.cfg,env,res};
  const sc=me.et!=null?`${me.et.toFixed(3)} @ ${Math.round(me.mph)}`:failed?"broke":"DNF";
  if(career()&&same){addWear(0.45+0.15*C0.tier,hk);
    if(failed){C().cert=null;C().rep=Math.max(0,C().rep-2);logEvent(`Boat drags: ${C0.n} — ${r.broke==="valve_float"?"floated the valves":"let go"} ${r.distFt} ft down the river`,"bad");toast(`BROKE ON THE RIVER · ${r.distFt} ft`);}
    else toast(`${BT.label} · ${won?"WIN":"LOSS"} · ${sc}`);
    if(place){const purse=Math.round(C0.purse*(BOAT_PAY[place]||0)/10)*10,rep=BOAT_REPS[place]||0;N.purse=purse;r.purse=purse;r.rep=rep;C().cash+=purse;C().rep+=rep;
      logEvent(`Boat drags: ${C0.n} — ${BOAT_PLACE[place].toLowerCase()}${purse?", purse "+fmt$(purse):""}`,place<=2?"good":"");if(purse)setTimeout(()=>toast(`${BOAT_PLACE[place]} · ${fmt$(purse)}`),2700);
      spEvent("boat",{win:place===1,finish:place===2||place===3});}
    hud();checkGoals();}
  else toast(failed?`BROKE ON THE RIVER · ${r.distFt} ft`:`${BT.label} · ${won?"WIN":"LOSS"} · ${sc}`);
  achCheck({type:"boat",r,failed,place});
  BT.p=null;save();recompute();renderTest();
  revealVerdict();
}

function boatPb(r,bad){if(ff||bad||r.et==null)return;const P=recBucket("boat"),was=P[r.cls];
  if(was&&!(r.et<was.et)){if(r.mph>(was.top||0))was.top=r.mph;return;}
  P[r.cls]=Object.assign({et:r.et,mph:r.mph,top:Math.max(r.mph,was&&was.top||0)},recTag());
  if(was){r.pb={was:was.et.toFixed(3)};setTimeout(()=>toast(`CLASS BEST · ${r.et.toFixed(3)} s (was ${r.pb.was})`),3200);}}
function boatShop(){const k=boatEnvFix(),key=k+"|"+cfgHash(S.cfg);if(boatShopC.has(key))return boatShopC.get(key);const res=SIM.boatPrep(S.cfg,stdEnv());
  const b=SIM.boatTune(res,k,{redline:S.cfg.redline,idle:boatIdle(),trim:S.env.boatTrim});if(boatShopC.size>20)boatShopC.clear();boatShopC.set(key,b);return b;}
$("envBox").addEventListener("click",e=>{
  if(e.target.closest("[data-boatleave]")){const N=boatLive();if(!N||testing)return;if(!confirm("Leave the night? You forfeit this round."))return;N.done=true;N.place=[5,3,2][N.stage]||5;N.purse=0;save();renderTest();return;}
  if(e.target.closest("[data-boatshop]")){const k=boatEnvFix(),key=k+"|"+cfgHash(S.cfg),C0=SIM.BOAT_CLASSES[k];
    if(!boatShopC.has(key)){const b=e.target.closest("[data-boatshop]");b.textContent="Prop shop is running the numbers…";b.disabled=true;setTimeout(()=>{boatShop();renderEnv();},30);return;}
    const s=boatShopC.get(key);if(s){if(C0.drive==="jet")S.env.boatImp=s.imp;else S.env.boatPitch=s.pitch;S.env.boatGear=s.gear;boatEnvFix();renderEnv();save();toast("Fitted · "+boatShopTxt(s,C0).split(" → ")[0]);}return;}
  const b=e.target.closest("[data-tk]");if(!b)return;const k=b.dataset.tk,v=b.dataset.tv;
  if(k==="boatCls"){const l=clsLocked(SIM.BOAT_CLASSES,v);if(l){toast(`${SIM.BOAT_CLASSES[v].n} opens at ${l} rep`);return;}if(v!==S.env.boatCls){S.env.boatPitch=null;S.env.boatGear=null;S.env.boatImp=null;}}
  S.env[k]=k==="boatImp"?+v:v;boatEnvFix();renderEnv();save();buzz(6);evPickRender();});
function boatRunBtn(){const N=boatLive(),b=$("runTest");if(testing)return;const k=S.env.boatCls;
  if(N&&N.cls===k){const m=boatMyMatch(N),oi=m?(m.a===0?m.b:m.a):null;b.textContent=`To the line · ${BOAT_RND[N.stage].toLowerCase()}${oi?" vs "+N.field[oi-1].name.split(" ").pop():""}`;}
  else{const c=testCost();b.textContent=`Enter the boat drags${c?" · "+fmt$(c):""}`;}}
function boatRedraw(){const l=lastForChart();if(S.env.testType==="boat"&&l&&l.boat)drawBoatTrace(l.boat);}
(()=>{const b=$("boatBtn"),tI=$("boatTrimIn"),tO=$("boatTrimOut");
  holdBtn(b,()=>BT,boatPress,boatRelease,r=>{if(!r.p)return;boatPress();setTimeout(boatRelease,60);});
  [[tI,-1],[tO,1]].forEach(([el,d])=>{el.addEventListener("pointerdown",e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(x){}boatTrim(d);});
    ["pointerup","pointercancel"].forEach(ev=>el.addEventListener(ev,()=>{if(BT&&BT.tc===d)BT.tc=0;}));el.addEventListener("contextmenu",e=>e.preventDefault());});
  
  document.addEventListener("keydown",e=>{if(!BT||BT.finished||$("boatCtl").style.display==="none"||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();if(!e.repeat)boatTrim(e.key==="ArrowUp"?1:-1);}});
  document.addEventListener("keyup",e=>{if(!BT)return;if(e.key==="ArrowUp"||e.key==="ArrowDown"){if(BT.tc===(e.key==="ArrowUp"?1:-1))BT.tc=0;}});})();










const TROPHY_LOG_MAX=240,TROPHY_RET_MAX=24,TR_STANDS=6;
const trF=(v,d)=>v==null||!isFinite(v)?"—":(+v).toFixed(d);
const trCls=(T,k)=>T&&T[k]&&T[k].n||k||"";
const trHill=k=>trCls(SIM.HILL_CLASSES,k),trCh=e=>e&&SIM.CHASSIS&&SIM.CHASSIS[e.ch]?SIM.CHASSIS[e.ch].n:"";
const TROPHY_EV=[
  {k:"drag",n:"Drag racing",shape:"cup",types:["drag"],win:x=>{const r=x.r,nt=r&&r.night;if(x.failed||!nt||nt.place!==1)return null;const car=(SIM.AERO[r.body]||{}).n||"";
    return{t:"Won the night",what:`${RN_FMT[nt.fmt]||"Race night"} at Section Line Dragway — beat ${nt.opp||"the field"} in the final.`,nums:[["ET",r.et!=null?trF(r.et,3)+" s":"—"],["Trap",r.mph!=null?Math.round(r.mph)+" mph":"—"],["Reaction",r.race&&r.race.rt!=null?trF(r.race.rt,3):"—"],["Class",car]],veh:car,u:"d"+(r.at||Date.now())};}},
  {k:"pull",n:"Truck & tractor pull",shape:"wrench",types:["pull"],win:x=>{const r=x.r;if(x.failed||r.poPending||r.dq||r.place!==1)return null;
    return{t:`${r.clsName||"Pull"} — first`,what:`Longest pull of the night${r.pullOff!=null?", settled in a pull-off":""}${r.of?" against "+(r.of-1)+" others":""}.`,nums:[["Distance",r.full?"FULL · 300 ft":trF(r.distFt,1)+" ft"],["Pull-off",r.pullOff!=null?trF(r.pullOff,1)+" ft":"—"],["Gear",r.gearName||"—"],["Field",r.of||"—"]],veh:r.clsName||""};},
    extra:x=>{const r=x.r,s=r&&r.ser;if(x.failed||!s||!s.done||!s.champMe)return null;return{t:"Series champion",shape:"title",what:`${r.clsName||"Pulling"} series, season ${s.season} — ${s.pts} points over ${s.n} rounds.`,nums:[["Points",(s.stand.find(q=>q.me)||{}).pts||"—"],["Season",s.season],["Rounds",s.n]],veh:r.clsName||"",u:"ps"+s.season+(r.cls||"")};}},
  {k:"salt",n:"Bitterwater",shape:"salt",types:["salt"],win:x=>{const r=x.r;if(x.failed||!r||r.outcome!=="record")return null;
    return{t:`Class record · ${r.cls&&r.cls.key||""}`,what:`Two-way average over the mile on the ${r.courseName||"salt"}${r.rec?`, beating ${trF(r.rec.mph,3)} mph`:""}.${r.club?" Into the 200 MPH Club.":""}`,nums:[["Record",trF(r.avg,3)+" mph"],["Runs",r.firstMph!=null?trF(r.firstMph,1)+" / "+trF(r.mileMph,1):"—"],["Peak",r.peakMph!=null?Math.round(r.peakMph)+" mph":"—"],["Body",r.clsName||"—"]],veh:r.clsName||""};}},
  {k:"bog",n:"Mud bog",shape:"boot",types:["bog"],win:x=>{const r=x.r;if(x.failed||r.place!==1)return null;
    return{t:`${r.clsName||"Mud bog"} — first`,what:r.cleared?"Through the pit quickest of the night.":"Farthest into the pit of the night.",nums:[["Result",r.cleared?trF(r.pitT,2)+" s":trF(r.distM,1)+" m"],["Field",r.of||"—"],["Driver",r.auto?"auto":"you"]],veh:r.clsName||""};}},
  {k:"road",n:"Road course",shape:"wheel",types:["road"],win:x=>{const r=x.r;if(x.failed||!r||r.lapT==null||!(r.rivBeat||(r.pb&&r.pb.was)))return null;
    return{t:r.rivBeat?`Head-to-head · ${r.trkName||"the circuit"}`:`Lap record · ${r.trkName||"the circuit"}`,tier:r.rivBeat?"gold":"silver",what:r.rivBeat?`Beat a rival's posted lap at ${r.trkName||"the circuit"} in ${r.chName||"their car"}.`:`A new best around ${r.trkName||"the circuit"} in ${r.chName||"the car"}, ${trF(r.pb.was-r.lapT,2)} s under the old mark.`,nums:[["Lap",fmtLap(r.lapT,2)],["0–100",r.zero100!=null?trF(r.zero100,1)+" s":"—"],["Top",r.top&&r.top.kmh?Math.round(r.top.kmh)+" km/h":"—"],["Tyres",r.tyreName||"—"]],veh:r.chName||""};}},
  {k:"e24",n:"24 Hours of Prairie Sky",shape:"tallcup",types:["e24"],win:x=>{const r=x.r;if(!r||!r.classified||!(r.posCls<=3))return null;
    return{t:r.posCls===1?`Class win · ${r.clsName}`:`${ordN(r.posCls)} in ${r.clsName}`,tier:r.posCls===1?"gold":r.posCls===2?"silver":"bronze",what:`${r.laps} laps of ${r.trkName}, ${ordN(r.pos)} overall of ${r.of}.`,nums:[["Distance",Math.round(r.km||0).toLocaleString("en-CA")+" km"],["Laps",r.laps],["Best lap",fmtLap(r.bestLap!=null?r.bestLap:r.best,2)],["Pits",r.pits!=null?r.pits:"—"]],veh:r.chName||""};}},
  {k:"pikes",n:"Cloudsplitter Peak",shape:"peak",types:["pikes","hill","hillclimb","pikes_peak"],win:x=>{const r=x.r;if(!r||r.dnf||r.place!==1)return null;
    return{t:`${r.clsName||"Cloudsplitter Peak"} — King of the Mountain`,what:`To the summit in ${fmtHill(r.time)}, quickest of ${r.of}.`,nums:[["Time",fmtHill(r.time)],["Average",r.avgKmh!=null?r.avgKmh+" km/h":"—"],["Field",r.of||"—"],["Driver",r.auto?"auto":"you"]],veh:r.chName||""};}},
  {k:"oval",n:"Dirt oval",shape:"cup",types:["oval"],win:x=>{const r=x.r;if(x.failed||!r||r.stage!=="feature"||r.place!==1)return null;
    return{t:`${r.clsName||"Dirt oval"} feature — first`,what:`Won the ${r.N}-lap feature on ${r.night} ${r.surf==="asphalt"?"asphalt":"clay"} from ${ordN(r.gridMe)} on the grid, against ${r.of-1} others.`,nums:[["Time",fmtOvRace(r.time)],["Best lap",fmtOv(r.best)+" s"],["Started",ordN(r.gridMe)],["Field",r.of]],veh:r.clsName||"",u:"ovf"+(r.at||Date.now())};},
    extra:x=>{const r=x.r;if(x.failed||!r||r.stage!=="heat"||r.place!==1)return null;return{t:`${r.clsName||"Dirt oval"} heat — first`,tier:"bronze",what:`Won the ${r.N}-lap heat, which put the car on the front row for the feature.`,nums:[["Time",fmtOvRace(r.time)],["Best lap",fmtOv(r.best)+" s"],["Field",r.of]],veh:r.clsName||"",u:"ovh"+(r.at||Date.now())};}},
  {k:"boat",n:"Boat drags",shape:"prop",types:["boat","boatdrag","boat_drag"]},
  {k:"raid",n:"Rally raids",shape:"tallcup",types:["raidday"],win:x=>{const s=x.s,P=s&&s.pay;if(!P||s.phase!=="done"||!(P.place<=3)||typeof RAID_NAME==="undefined"||!hasOwn(RAID_NAME,s.entry.raid))return null;const cls=raidClsOf(s.entry.build.cls).name;
    return{t:P.place===1?`${RAID_NAME[s.entry.raid][0]} · class win`:`${RAID_NAME[s.entry.raid][0]} · ${ordN(P.place)}`,tier:P.place===1?"gold":P.place===2?"silver":"bronze",what:`${ordN(P.place)} of ${P.of} in the ${cls.toLowerCase()} class, over ${s.results.length} days.`,
      nums:[["Time",rdClock(P.time)],["Days",s.results.length],["Field",P.of],["Prize",P.purse?fmt$(P.purse):"—"]],veh:cls,u:"rd"+SIM.raidSeedOf(s)+s.entry.raid};}},
  {k:"team",n:"Team championships",shape:"title",types:["team"],win:()=>{if(!career())return null;const L=pcS().last,X=L&&L.end;if(!X||X.pos!==1)return null;const E=PC_EVENTS[L.ev];
    return{t:`${E.n} champions`,what:`Supplied ${L.team} and ${L.name} to the ${E.n.toLowerCase()} title, season ${L.season}.`,nums:[["Points",X.pts],["Title bonus",fmt$(X.bonus)],["Budget used",`${fmt$(X.spent)} of ${fmt$(X.budget)}`]],veh:E.n,u:"tm"+L.season+L.ev};}},
  {k:"spon",n:"Sponsors",shape:"pennant",types:["sponsor"],win:()=>{if(!career())return null;const s=spS(),a=s.active[s.active.length-1];if(!a)return null;const b=spBrand(a.b),T=tropBook();if(T.log.some(e=>e.ev==="spon"&&e.brand===b.id))return null;
    return{t:b.name,brand:b.id,slot:"pennant",what:`${b.tag} — signed for ${a.weeks} weeks${a.ret?", "+fmt$(a.ret)+" a week":""}.`,nums:[["Signed",s.hist.signed],["Completed",s.hist.done],["Earned",fmt$(s.hist.earned||0)]]};}}
];
function tropEv(k){return TROPHY_EV.find(e=>e.k===k)||{k,n:String(k||"Event").replace(/^./,c=>c.toUpperCase()),shape:"obelisk"};}
function tropEvOf(type){return TROPHY_EV.find(e=>e.types&&e.types.includes(type))||null;}

function tropGeneric(x){const r=x.r;if(!r||x.failed||!(r.place===1||r.won===true||r.win===true))return null;const n=[];
  if(r.et!=null)n.push(["Time",trF(r.et,3)+" s"]);else if(r.time!=null)n.push(["Time",trF(r.time,2)+" s"]);if(r.mph!=null)n.push(["Speed",Math.round(r.mph)+" mph"]);if(r.of)n.push(["Field",r.of]);
  return{t:`${r.clsName||"Event"} — first`,what:"First of the field.",nums:n,veh:r.clsName||r.car||""};}
function tropBook(){if(ff)return{v:1,log:[],retired:[]};const cr=career(),o=cr?C():S,k=cr?"trophies":"sbTrophies";let T=o[k];
  if(!T||typeof T!=="object"||!Array.isArray(T.log)){T=o[k]={v:1,log:[],retired:[]};tropSeed(T);}
  if(!Array.isArray(T.retired))T.retired=[];return T;}
function tropStamp(e,src){const o={d:src&&src.d||Date.now()};if(src&&src.w!=null)o.w=src.w;else if(!src&&career())o.w=C().week;return Object.assign(e,o);}

function tropSeed(T){if(ff)return;const R=recs(),L=T.log,cut=tropSeed.cut||0;let id=0;const add=(e,src)=>{if(src&&src.d&&cut&&src.d>=cut)return;const o=Object.assign({id:"s"+(++id),seed:true,eng:src&&src.n||""},e);if(src&&src.d)o.d=src.d;if(src&&src.w!=null)o.w=src.w;L.push(o);};
  const nw=(R.nightsWon||0)-(tropSeed.night?1:0);if(nw>0)add({ev:"drag",t:nw>1?`Won the night ×${nw}`:"Won the night",x:nw,what:`Race nights won at Section Line Dragway${R.nightsRun?` — ${R.nightsWon} of ${R.nightsRun} entered`:""}, before the trophy room kept dates.`,nums:[["Won",nw],["Entered",R.nightsRun||"—"]]},{});
  (Array.isArray(R.pullTitles)?R.pullTitles:[]).forEach(p=>add({ev:"pull",shape:"title",t:"Series champion",what:`${trCls(SIM.PULL_CLASSES,p.k)} series, season ${p.season}.`,nums:[["Points",p.pts],["Season",p.season]],veh:trCls(SIM.PULL_CLASSES,p.k)},p));
  if(R.pull&&typeof R.pull==="object")Object.keys(R.pull).forEach(k=>{const e=R.pull[k];if(e&&e.full)add({ev:"pull",tier:"silver",t:`Full pull · ${trCls(SIM.PULL_CLASSES,k)}`,what:"Dragged the sled the whole 300 ft.",nums:[["Distance","300 ft"]],veh:trCls(SIM.PULL_CLASSES,k)},e);});
  if(R.bog&&typeof R.bog==="object")Object.keys(R.bog).forEach(k=>{const e=R.bog[k];if(e&&e.c)add({ev:"bog",tier:"silver",t:`Through the pit · ${trCls(SIM.BOG_CLASSES,k)}`,what:"Cleared the whole pit.",nums:[["Best",trF(e.t,2)+" s"]],veh:trCls(SIM.BOG_CLASSES,k)},e);});
  if(R.hill&&typeof R.hill==="object")Object.keys(R.hill).forEach(k=>{const e=R.hill[k];if(e&&e.t)add({ev:"pikes",tier:"silver",t:`To the summit · ${trHill(k)}`,what:"Ran Cloudsplitter Peak clean, bottom to top.",nums:[["Best",fmtHill(e.t)]],veh:trCh(e)},e);});
  if(R.lsr&&R.lsr.rec)Object.keys(R.lsr.rec).forEach(k=>{const e=R.lsr.rec[k];if(e&&e.mph)add({ev:"salt",t:`Class record · ${k}`,what:`Two-way average over the mile${e.was?`, beating ${trF(e.was,3)} mph`:""}.`,nums:[["Record",trF(e.mph,3)+" mph"],["Runs",Array.isArray(e.runs)?e.runs.map(v=>trF(v,1)).join(" / "):"—"]]},e);});
  if(R.e24Best&&R.e24Best<=3)add({ev:"e24",tier:R.e24Best===1?"gold":R.e24Best===2?"silver":"bronze",t:R.e24Best===1?"Class win":`${ordN(R.e24Best)} in class`,what:"Best class finish at the 24 Hours of Prairie Sky.",nums:[["Best",ordN(R.e24Best)],["Starts",R.e24Runs||"—"]]},{});
  if(career()){const s=spS();s.active.forEach(a=>{const b=spBrand(a.b);add({ev:"spon",slot:"pennant",brand:b.id,t:b.name,what:`${b.tag} — on the car now.`,nums:[["Signed",s.hist.signed],["Earned",fmt$(s.hist.earned||0)]]},{w:a.w0!=null?a.w0:C().week});});
    }
  T.seeded=Date.now();}

function tropHook(x){if(!x||ff||!S||!S.mode)return;
  if(x.type==="retro"){tropBook();return;}
  const ev=tropEvOf(x.type),known=!!ev;let e=null,more=null;
  const cr=career(),o=cr?C():S,fresh=!(o[cr?"trophies":"sbTrophies"]&&Array.isArray(o[cr?"trophies":"sbTrophies"].log));
  if(fresh){tropSeed.cut=Date.now()-15000;tropSeed.night=x.type==="drag"&&x.r&&x.r.night&&x.r.night.place===1;}
  const T=tropBook();tropSeed.cut=0;tropSeed.night=false;
  try{e=ev&&ev.win?ev.win(x):(!known||!ev.win)&&x.r?tropGeneric(x):null;more=ev&&ev.extra?ev.extra(x):null;}catch(err){e=null;}
  const k=ev?ev.k:x.type;let n=0;
  for(const z of [e,more]){if(!z)continue;if(z.u&&T.log.some(q=>q.u===z.u))continue;
    const ent=tropStamp(Object.assign({id:"t"+Date.now().toString(36)+(n++),ev:k,eng:engineName().slice(0,28),h:cfgHash(S.cfg)},z));T.log.push(ent);
    if(T.log.length>TROPHY_LOG_MAX)T.log.splice(T.log.findIndex(q=>q.seed)>=0?T.log.findIndex(q=>q.seed):0,1);
    if(ent.slot!=="pennant"&&k!=="dd"){setTimeout(()=>toast(`TROPHY ROOM · ${ent.t}`),5600);if(typeof rcTrophy==="function")rcTrophy(ent);}}
  if(n){tropCountSync();if(TR.open)tropRefresh();}}

const TR_TIER_ACH={gold:"gold",silver:"silver",bronze:"bronze"};
function trWhen(e){if(!e)return"";const w=e.w!=null?"Week "+e.w:"",d=e.d?new Date(e.d).toLocaleDateString("en-CA",{year:"numeric",month:"short",day:"numeric"}):"";return [w,d].filter(Boolean).join(" · ")||(e.seed?"before the trophy room":"");}
function tropItems(){const T=tropBook(),R=recs(),cr=career(),items=[];
  const log=T.log.slice().sort((a,b)=>(b.shape==="title")-(a.shape==="title")||(b.d||0)-(a.d||0));
  for(const e of log){const ev=tropEv(e.ev);
    items.push({id:"L"+e.id,slot:e.slot||"shelf",shape:e.shape||ev.shape,tier:e.tier||"gold",col:e.brand?(spBrand(e.brand).c1):null,col2:e.brand?(spBrand(e.brand).c2):null,
      card:{kick:ev.n,title:e.t,what:e.what||"",when:trWhen(e),nums:e.nums||[],veh:e.veh||"",eng:e.eng||"",ic:"trophy",tier:e.tier||"gold"}});}
  
  const slip=(id,kick,big,unit,sub,e,nums,veh)=>items.push({id:"R"+id,slot:"slip",lines:[kick.toUpperCase(),big,unit,e&&e.n?e.n:"",trWhen(e)],card:{kick:"Record · "+kick,title:big+(unit?" "+unit:""),what:sub,when:trWhen(e),nums:nums||[],veh:veh||"",eng:e&&e.n||"",ic:"flag",tier:"silver",slip:true}});
  const top=R.top&&R.top[0];if(top)slip("et","Quickest ET",trF(top.et,3),"s @ "+Math.round(top.mph)+" mph","The quickest clean quarter mile.",top,[["ET",trF(top.et,3)+" s"],["Trap",Math.round(top.mph)+" mph"],["Top 5",R.top.map(q=>trF(q.et,2)).join(" · ")]]);
  const hp=R.hp||(cr&&C().bestHp>0?{v:Math.round(C().bestHp)}:null);if(hp)slip("hp",cr?"Top certified":"Top pulled",Number(hp.v).toLocaleString("en-CA"),"hp","The most power on a clean dyno pull.",hp,[["Peak",Number(hp.v).toLocaleString("en-CA")+" hp"]]);
  const rel=R.rel||(cr&&C().bestRel>0?{v:C().bestRel}:null);if(rel)slip("rel","Best reliability",String(rel.v),rel.hp?"rel @ "+rel.hp+" hp":"rel","The toughest engine off the dyno.",rel,[["Reliability",rel.v],["At",rel.hp?rel.hp+" hp":"—"]]);
  if(R.pull&&typeof R.pull==="object")Object.keys(R.pull).forEach(k=>{const e=R.pull[k];if(e)slip("p"+k,"Pull · "+trCls(SIM.PULL_CLASSES,k),e.full?"FULL":trF(e.ft,1),e.full?"300 ft":"ft","Longest pull in the class.",e,[["Distance",e.full?"300 ft — full pull":trF(e.ft,1)+" ft"]],trCls(SIM.PULL_CLASSES,k));});
  if(R.bog&&typeof R.bog==="object")Object.keys(R.bog).forEach(k=>{const e=R.bog[k];if(e)slip("b"+k,"Bog · "+trCls(SIM.BOG_CLASSES,k),e.c?trF(e.t,2):trF(e.m,1),e.c?"s through":"m","Best run in the class.",e,[[e.c?"Through":"Got to",e.c?trF(e.t,2)+" s":trF(e.m,1)+" m"]],trCls(SIM.BOG_CLASSES,k));});
  if(R.lsr&&R.lsr.pb)Object.keys(R.lsr.pb).forEach(k=>{const e=R.lsr.pb[k];if(e&&e.mph)slip("s"+k,"Salt · "+k,trF(e.mph,2),"mph","Best timed mile in the class.",e,[["Mile",trF(e.mph,3)+" mph"],["Kilo",e.km!=null?trF(e.km,2)+" mph":"—"],["Peak",e.peak!=null?Math.round(e.peak)+" mph":"—"]]);});
  if(R.road&&typeof R.road==="object")Object.keys(R.road).forEach(k=>{const e=R.road[k],c=e&&SIM.CHASSIS[e.ch],t=e&&SIM.ROAD_TRACKS[e.trk];if(e&&e.t&&c&&t)slip("r"+k,"Lap · "+t.n,fmtLap(e.t,2),"","Best lap for the car on this circuit.",e,[["Lap",fmtLap(e.t,2)],["0–100",e.z!=null?trF(e.z,1)+" s":"—"]],c.n);});
  if(R.hill&&typeof R.hill==="object")Object.keys(SIM.HILL_CLASSES).forEach(k=>{const e=R.hill[k];if(e&&e.t)slip("h"+k,"Cloudsplitter Peak · "+trHill(k),fmtHill(e.t),"","Quickest run to the summit in the class.",e,[["Time",fmtHill(e.t)],["Car",trCh(e)||"—"]],trCh(e));});
  if(R.oval&&typeof R.oval==="object")Object.keys(SIM.OVAL_CLASSES).forEach(k=>{const e=R.oval[k];if(e&&e.lap)slip("o"+k,"Dirt oval · "+trCls(SIM.OVAL_CLASSES,k),trF(e.lap,2),"s lap","Quickest lap in the class.",e,[["Lap",trF(e.lap,2)+" s"],["Feature wins",e.wins||0],["Best finish",e.best?ordN(e.best):"—"]],trCls(SIM.OVAL_CLASSES,k));});
  if(R.e24&&typeof R.e24==="object")Object.keys(R.e24).forEach(k=>{const e=R.e24[k],c=e&&SIM.CHASSIS[e.ch],t=e&&SIM.ROAD_TRACKS[e.trk];if(e&&e.km&&c&&t)slip("e"+k,"24 h · "+t.n,Math.round(e.km).toLocaleString("en-CA"),"km","Longest distance in 24 hours.",e,[["Distance",Math.round(e.km).toLocaleString("en-CA")+" km"],["Laps",e.laps],["Finish",e.pc?ordN(e.pc)+" in class":"DNF"]],c.n);});
  
  const A=S.ach||{};for(const a of ACH){const e=A[a.id];if(!e)continue;items.push({id:"A"+a.id,slot:"medal",tier:TR_TIER_ACH[a.tier]||"bronze",card:{kick:"Achievement · "+ACH_TIER[a.tier],title:a.name,what:a.desc,when:achWhen(e),nums:[],ic:a.ic,tier:a.tier}});}
  if(cr){for(const g of GOALS){const w=C().goals[g.id];if(w)items.push({id:"G"+g.id,slot:"cert",card:{kick:"Shop goal",title:g.name,what:g.desc,when:"Week "+w,nums:[["Bonus",fmt$(g.cash)],["Rep","+"+(g.rep!=null?g.rep:10)]],ic:"tick",tier:"silver"}});}}
  return items;}
function tropEngines(){const T=tropBook();return T.retired.map(e=>({id:"E"+e.id,name:String(e.name||"Engine").slice(0,26),sub:`${Math.round(e.hp||0).toLocaleString("en-CA")} hp · ${e.label||""}`.slice(0,34),cfg:Object.assign({},SIM.DEFAULT_CFG,e.cfg),layout:LAYOUTS[e.cfg.layout]||LAYOUTS[SIM.DEFAULT_CFG.layout],src:e}));}

function tropBest(name,h){const R=recs(),out=[],mine=e=>e&&(e.n===name||(h&&e.h===h));
  const t=(R.top||[]).filter(mine)[0];if(t)out.push(["Quickest ET",trF(t.et,3)+" s @ "+Math.round(t.mph)+" mph"]);
  if(R.pull)Object.keys(R.pull).forEach(k=>{const e=R.pull[k];if(mine(e))out.push(["Pull · "+trCls(SIM.PULL_CLASSES,k),e.full?"full pull":trF(e.ft,1)+" ft"]);});
  if(R.bog)Object.keys(R.bog).forEach(k=>{const e=R.bog[k];if(mine(e))out.push(["Bog · "+trCls(SIM.BOG_CLASSES,k),e.c?trF(e.t,2)+" s":trF(e.m,1)+" m"]);});
  if(R.lsr&&R.lsr.pb)Object.keys(R.lsr.pb).forEach(k=>{const e=R.lsr.pb[k];if(mine(e))out.push(["Salt · "+k,trF(e.mph,2)+" mph"]);});
  if(R.road)Object.keys(R.road).forEach(k=>{const e=R.road[k],t2=e&&SIM.ROAD_TRACKS[e.trk];if(mine(e)&&t2)out.push(["Lap · "+t2.n,fmtLap(e.t,2)]);});
  if(R.hill)Object.keys(R.hill).forEach(k=>{const e=R.hill[k];if(mine(e)&&e.t)out.push(["Cloudsplitter Peak · "+trHill(k),fmtHill(e.t)]);});
  const wins=tropBook().log.filter(e=>!e.seed&&e.slot!=="pennant"&&(e.h===h||e.eng===name)).length;if(wins)out.unshift(["Trophies",wins]);
  return out.slice(0,6);}
function tropRetire(){if(testing){toast("Let the run finish first");return;}
  const T=tropBook(),h=cfgHash(S.cfg),name=engineName(),cert=career()&&C().cert&&C().cert.ok&&C().cert.hash===h?C().cert.res:null,q=cert||quick||{};
  const snap={id:Date.now().toString(36),name:name.slice(0,40),cfg:Object.assign({},S.cfg),h,hp:Math.round(q.peakHp||0),tq:Math.round(q.peakTq||0),rel:q.rel,label:cfgLbl(S.cfg),best:tropBest(name,h),cert:!!cert};
  tropStamp(snap);const i=T.retired.findIndex(e=>e.h===h);
  if(i>=0){snap.id=T.retired[i].id;T.retired.splice(i,1);T.retired.unshift(snap);toast("Plaque updated — it was already on a stand");}
  else{if(T.retired.length>=TROPHY_RET_MAX){toast(`The room holds ${TROPHY_RET_MAX} retired engines — take one down first`);return;}T.retired.unshift(snap);toast(`RETIRED · ${snap.name} goes on a stand`);}
  if(career())logEvent(`Retired ${snap.name} to the trophy room — ${snap.hp.toLocaleString("en-CA")} hp`,"good");
  save();tropCountSync();if(TR.open){tropRefresh();setTimeout(()=>tropPick("E"+snap.id),300);}}
function tropLoad(id){const T=tropBook(),e=T.retired.find(x=>x.id===id);if(!e)return;if(testing){toast("Let the run finish first");return;}
  if(career()&&presetLocked(e.cfg)){toast(`Needs the ${presetLocked(e.cfg)} upgrade`);return;}
  S.cfg=Object.assign({},SIM.DEFAULT_CFG,e.cfg);S.profileId=null;S.name=e.name||null;afterCfgChange(true);tropClose();showTab("build");toast(`LOADED · ${e.name}`);}
function tropFront(id){const T=tropBook(),i=T.retired.findIndex(x=>x.id===id);if(i<0)return;const [e]=T.retired.splice(i,1);T.retired.unshift(e);save();tropRefresh();setTimeout(()=>tropPick("E"+id),300);}
function tropRemove(id){const T=tropBook(),i=T.retired.findIndex(x=>x.id===id);if(i<0)return;if(!confirm(`Take ${T.retired[i].name} out of the trophy room? The engine is gone from the room for good (your current build is untouched).`))return;T.retired.splice(i,1);save();tropRefresh();tropCard(null);tropCountSync();}

const TR={open:false,sel:null,list:false,map:{},gl:false};
function tropCounts(){const T=tropBook();return{shelf:T.log.filter(e=>(e.slot||"shelf")==="shelf").length,eng:T.retired.length};}
function tropCountSync(){if(!S||!S.mode||ff)return;try{const c=tropCounts(),t=c.shelf?`${c.shelf} on the shelf`:"empty shelf";document.querySelectorAll(".trN").forEach(b=>b.textContent=t);}catch(e){}}
function tropOpen(){if(testing){toast("Let the run finish first");return;}if(typeof tdIsOpen!=="undefined"&&tdIsOpen)tdClose();
  TR.open=true;TR.sel=null;document.documentElement.classList.add("troom");$("troom").hidden=false;tropCard(null);
  TR.gl=!!(typeof visReady!=="undefined"&&visReady&&ENGINE_VIS.setTrophy);
  try{ENGINE_VIS.resize();}catch(e){}
  tropRefresh();if(!TR.gl)tropListShow(true);else tropListShow(TR.list);
  setTimeout(()=>{if(TR.open)try{ENGINE_VIS.resize();}catch(e){}},60);
  $("trBack").focus({preventScroll:true});}
function tropClose(){if(!TR.open)return;TR.open=false;$("troom").hidden=true;document.documentElement.classList.remove("troom");if(TR.gl)ENGINE_VIS.setTrophy({on:false});else try{ENGINE_VIS.resize();}catch(e){}}
function tropRefresh(){const items=tropItems(),eng=tropEngines(),cr=career();TR.map={};items.forEach(i=>TR.map[i.id]=i);eng.forEach(e=>TR.map[e.id]={id:e.id,eng:e});
  const c=tropCounts(),med=items.filter(i=>i.slot==="medal").length,sl=items.filter(i=>i.slot==="slip").length;
  $("trSub").textContent=`${cr?"Career · week "+C().week:"Test cell"} · ${c.shelf} troph${c.shelf===1?"y":"ies"} · ${sl} slip${sl===1?"":"s"} · ${med} medal${med===1?"":"s"}${c.eng?" · "+c.eng+" retired":""}`;
  const note=$("trNote");note.hidden=cr&&c.shelf>0;
  note.innerHTML=!cr?`<b>Test cell shelf.</b> Practice wins, test-cell records and your achievements. Goals, sponsors and team titles hang in the career room.`:`<b>Empty shelf — go win something.</b> Race nights, pull and bog wins, salt records, 24 h podiums and Dyno day milestones land here.`;
  if(TR.gl)TR.gl=ENGINE_VIS.setTrophy({on:true,items,engines:eng,onPick:tropPick})!==false;
  tropListRender(items,eng);if(TR.sel&&TR.map[TR.sel])tropCard(TR.sel);}
function tropPick(id){if(!TR.open)return;if(!id||!TR.map[id]){tropCard(null);if(TR.gl)ENGINE_VIS.trophyFocus(null);return;}tropCard(id);if(TR.gl&&!TR.list)ENGINE_VIS.trophyFocus(id);}
function tropCard(id){const box=$("trCard");TR.sel=id||null;$("troom").classList.toggle("crd",!!(id&&TR.map[id]));if(!id||!TR.map[id]){box.hidden=true;box.innerHTML="";return;}const it=TR.map[id];let h="";
  if(it.eng){const e=it.eng.src,b=e.best||[];
    h=`<div class="trk">Retired engine${e.cert?" · certified":""} · ${esc(trWhen(e))}</div><h3>${esc(e.name)}</h3><p>${esc(e.label||"")}</p><div class="trnums">${[["Peak",Math.round(e.hp||0).toLocaleString("en-CA")+" hp"],["Torque",Math.round(e.tq||0).toLocaleString("en-CA")+" Nm"],["Reliability",e.rel!=null?e.rel:"—"]].concat(b).map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
      <div class="trbtns"><button class="btn sm pri" data-tra="load" data-id="${esc(e.id)}">Load this build</button>${tropBook().retired.indexOf(e)>=TR_STANDS?`<button class="btn sm ghost" data-tra="front" data-id="${esc(e.id)}">Put on a stand</button>`:""}<button class="btn sm ghost" data-tra="share" data-id="${esc(id)}">Share plaque</button><button class="btn sm ghost" data-tra="remove" data-id="${esc(e.id)}">Take down</button><button class="btn sm ghost" data-tra="close">Close</button></div>`;}
  else{const c=it.card;h=`<div class="trk t-${esc(c.tier||"gold")}">${esc(c.kick)}${c.when?" · "+esc(c.when):""}</div><h3>${esc(c.title)}</h3>${c.what?`<p>${esc(c.what)}</p>`:""}${c.nums&&c.nums.length?`<div class="trnums">${c.nums.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`:""}
      ${c.veh||c.eng?`<p class="trveh">${c.veh?`<span>Vehicle</span> ${esc(c.veh)}`:""}${c.veh&&c.eng?" · ":""}${c.eng?`<span>Engine</span> ${esc(c.eng)}`:""}</p>`:""}
      <div class="trbtns"><button class="btn sm pri" data-tra="share" data-id="${esc(id)}">Share plaque</button><button class="btn sm ghost" data-tra="close">Close</button></div>`;}
  box.innerHTML=h+`<i class="hsheen" aria-hidden="true"></i>`;box.classList.add("holo");box.dataset.tier=it.eng?"eng":(it.card&&it.card.tier)||"gold";box.dataset.holo="";box.hidden=false;if(typeof holoWire==="function")holoWire(box);}
function tropListShow(on){TR.list=!!on;$("trList").hidden=!on;$("trListBtn").setAttribute("aria-pressed",String(!!on));$("trListBtn").textContent=on&&TR.gl?"Room":"List";$("trListBtn").hidden=!TR.gl;$("troom").classList.toggle("lst",!!on);}
function tropListRender(items,eng){const sec=(t,L,f,empty)=>`<div class="trsec"><h4>${t}<span>${L.length}</span></h4>${L.length?`<div class="trgrid">${L.map(f).join("")}</div>`:`<p class="hint">${empty}</p>`}</div>`;
  const card=i=>{const c=i.card;return `<button class="trc t-${esc(c.tier||"gold")}" data-trp="${esc(i.id)}"><svg viewBox="0 0 24 24"><path d="${ACH_ICONS[c.ic]||ACH_ICONS.trophy}"/></svg><b>${esc(c.title)}</b><small>${esc(c.kick)}${c.when?" · "+esc(c.when):""}</small></button>`;};
  const by=s=>items.filter(i=>i.slot===s),shelf=items.filter(i=>i.slot==="shelf"||i.slot==="pennant");
  const T=tropBook(),h=cfgHash(S.cfg),on=T.retired.some(e=>e.h===h);
  let o=`<div class="trret"><button class="btn sm info" data-tra="retire">${on?"Update this build's plaque":"Retire this build to the room"}</button><small>${esc(engineName())} — a snapshot of the build, its peak and best results, on an engine stand. Up to ${TR_STANDS} on stands, the rest listed.</small></div>`;
  o+=sec("Trophies",shelf,card,"Empty shelf — go win something: a race night, a pull, a bog, a salt record or a 24 h podium.");
  o+=sec("Record slips",by("slip"),card,"No records yet — a dyno pull or a pass on the strip starts the wall.");
  o+=sec("Engines on stands",eng,e=>`<button class="trc eng" data-trp="${esc(e.id)}"><svg viewBox="0 0 24 24"><path d="${ACH_ICONS.gauge}"/></svg><b>${esc(e.name)}</b><small>${esc(e.sub)}${T.retired.indexOf(e.src)>=TR_STANDS?" · in storage":""}</small></button>`,"No retired engines — retire a build you're proud of.");
  o+=sec("Medals",by("medal"),card,"No achievements yet.");
  if(career())o+=sec("Shop goals",by("cert"),card,"No goals completed yet.");
  $("trList").innerHTML=o;}

async function tropShareCanvas(c,fn,title){const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob){toast("Couldn't make the picture here");return;}
  const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
  if(dl){try{await dl.save({filename:fn,data:blob});toast("Picture saved");}catch(e){if(e&&e.code!=="declined")toast("Couldn't save the picture here");}return;}
  const file=new File([blob],fn,{type:"image/png"});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title});return;}catch(e){}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
const TR_TIER_COL={gold:"#d9a93a",silver:"#c9ced6",bronze:"#b06a34"};
function tropPlaqueCanvas(id){const it=TR.map[id];if(!it)return null;const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  const F=(sz,w)=>`${w||600} ${sz}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,M=(sz,w)=>`${w||500} ${sz}px "IBM Plex Mono",Menlo,Consolas,monospace`;
  let k,t,what,when,nums,foot,tier="gold",ic="trophy";
  if(it.eng){const e=it.eng.src;k="RETIRED ENGINE";t=e.name;what=e.label||"";when=trWhen(e);nums=[["Peak",Math.round(e.hp||0).toLocaleString("en-CA")+" hp"],["Torque",Math.round(e.tq||0).toLocaleString("en-CA")+" Nm"],["Reliability",e.rel!=null?String(e.rel):"—"]].concat(e.best||[]);foot="";ic="gauge";}
  else{const cd=it.card;k=cd.kick.toUpperCase();t=cd.title;what=cd.what;when=cd.when;nums=cd.nums||[];foot=[cd.veh,cd.eng].filter(Boolean).join(" · ");tier=cd.tier||"gold";ic=cd.ic||"trophy";}
  {const g=x.createRadialGradient(W/2,H/2,200,W/2,H/2,900);g.addColorStop(0,"#2a2420");g.addColorStop(1,"#120f0c");x.fillStyle=g;x.fillRect(0,0,W,H);}
  const L=120,R=960,T=150,B=1200;x.save();x.shadowColor="rgba(0,0,0,.6)";x.shadowBlur=40;x.shadowOffsetY=16;x.fillStyle="#3b2617";x.fillRect(L-30,T-30,R-L+60,B-T+60);x.restore();
  {const g=x.createLinearGradient(0,T,0,B);g.addColorStop(0,"#e3c27a");g.addColorStop(.5,"#c59a4a");g.addColorStop(1,"#a77b33");x.fillStyle=g;x.fillRect(L,T,R-L,B-T);}
  x.strokeStyle="rgba(59,38,23,.7)";x.lineWidth=4;x.strokeRect(L+22,T+22,R-L-44,B-T-44);
  const fit=(s,font,max)=>{x.font=font;s=String(s==null?"":s);while(s.length>3&&x.measureText(s).width>max)s=s.slice(0,-2)+"…";return s;};
  const ink="#2a1d12",ink2="#4e3a22";x.textAlign="center";
  x.save();x.translate(W/2-60,T+70);x.scale(5,5);x.fillStyle=TR_TIER_COL[tier]||TR_TIER_COL.gold;x.strokeStyle=ink;x.lineWidth=0.9;try{const p=new Path2D(ACH_ICONS[ic]||ACH_ICONS.trophy);x.stroke(p);}catch(e){}x.restore();
  x.fillStyle=ink2;x.fillText(fit(k,M(28,600),R-L-120),W/2,T+250);x.font=M(28,600);
  x.fillStyle=ink;{let fz=72;x.font=F(fz,700);while(fz>44&&x.measureText(String(t)).width>R-L-110){fz-=4;x.font=F(fz,700);}x.fillText(fit(t,F(fz,700),R-L-110),W/2,T+340);}
  x.fillStyle=ink2;const words=String(what||"").split(" ");let line="",y=T+410;x.font=F(32,500);for(const w of words){const tt=line?line+" "+w:w;if(x.measureText(tt).width>R-L-140){x.fillText(line,W/2,y);y+=42;line=w;if(y>T+500)break;}else line=tt;}if(line&&y<=T+500)x.fillText(line,W/2,y);
  y=Math.max(y+70,T+560);x.textAlign="left";
  for(const [a,b] of nums.slice(0,8)){x.fillStyle=ink2;x.font=M(28);x.fillText(fit(String(a).toUpperCase(),M(28),300),L+70,y);x.textAlign="right";x.fillStyle=ink;x.fillText(fit(b,M(34,600),440),R-70,y);x.textAlign="left";
    x.strokeStyle="rgba(59,38,23,.35)";x.setLineDash([8,8]);x.lineWidth=2;x.beginPath();x.moveTo(L+70,y+18);x.lineTo(R-70,y+18);x.stroke();x.setLineDash([]);y+=62;}
  x.textAlign="center";x.fillStyle=ink2;if(foot)x.fillText(fit(foot,F(30,600),R-L-120),W/2,B-130);x.fillText(fit(when||"",M(26),R-L-120),W/2,B-86);
  x.fillStyle="#e8c27a";x.font=F(34,700);x.fillText("PRAIRIE ENGINE WORKS · TROPHY ROOM",W/2,H-50);return c;}
function tropPhotoCanvas(){const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  x.fillStyle="#1b1611";x.fillRect(0,0,W,H);x.fillStyle="#f4f1e6";x.fillRect(60,60,W-120,H-120);
  const shot=TR.gl&&ENGINE_VIS.trophyShot?ENGINE_VIS.trophyShot():null,pw=W-180,ph=980;
  if(shot&&shot.width){const s=Math.max(pw/shot.width,ph/shot.height),sw=pw/s,sh=ph/s;x.drawImage(shot,(shot.width-sw)/2,(shot.height-sh)/2,sw,sh,90,90,pw,ph);}
  else{x.fillStyle="#2c3b34";x.fillRect(90,90,pw,ph);x.fillStyle="#e8c27a";x.font='700 64px "Chakra Petch","Arial Narrow",sans-serif';x.textAlign="center";x.fillText("TROPHY ROOM",W/2,560);}
  const T=tropBook(),c2=tropCounts(),med=Object.keys(S.ach||{}).length;x.textAlign="center";x.fillStyle="#2a1d12";x.font='700 46px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif';
  x.fillText("PRAIRIE ENGINE WORKS",W/2,1140);x.fillStyle="#6b6772";x.font='500 28px "IBM Plex Mono",Menlo,monospace';
  x.fillText(`${c2.shelf} troph${c2.shelf===1?"y":"ies"} · ${med} medal${med===1?"":"s"} · ${T.retired.length} retired engine${T.retired.length===1?"":"s"}`,W/2,1195);
  x.fillText(career()?"Career · week "+C().week:"Test cell",W/2,1240);return c;}

document.addEventListener("click",e=>{if(!TR.open)return;
  const p=e.target.closest("[data-trp]");if(p){tropCard(p.dataset.trp);if(TR.gl&&window.matchMedia&&!deskOn())tropListShow(false);if(TR.gl&&!TR.list)ENGINE_VIS.trophyFocus(p.dataset.trp);return;}
  const a=e.target.closest("[data-tra]");if(!a)return;const k=a.dataset.tra,id=a.dataset.id;
  if(k==="close"){tropPick(null);}else if(k==="load")tropLoad(id);else if(k==="front")tropFront(id);else if(k==="remove")tropRemove(id);else if(k==="retire")tropRetire();
  else if(k==="share"){(async()=>{try{await document.fonts.ready;}catch(err){}const c=tropPlaqueCanvas(id);if(c)tropShareCanvas(c,"trophy-plaque.png","Trophy plaque");})();}});
$("trBack").addEventListener("click",tropClose);
$("trListBtn").addEventListener("click",()=>tropListShow(!TR.list));
$("trPhoto").addEventListener("click",async()=>{try{await document.fonts.ready;}catch(e){}tropShareCanvas(tropPhotoCanvas(),"trophy-room.png","Trophy room");});
document.addEventListener("keydown",e=>{if(!TR.open)return;if(e.key!=="Escape"){e.stopPropagation();return;}e.preventDefault();e.stopPropagation();if(TR.sel)tropPick(null);else tropClose();},true);
{const f=renderRecords;renderRecords=function(){f();tropCountSync();};const g=renderShop;renderShop=function(){g.apply(this,arguments);tropCountSync();};}
tropCountSync();









const PHO={on:false,scene:"",light:"asis",back:"garage",vig:true,cap:false,big:true,spin:false,open:true,busy:false,poll:0,from:null};
const PHO_ICON={cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  doc:'<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};

const PHO_GRADE={golden:{col:"rgba(255,150,60,.42)",op:"soft-light"},night:{col:"rgba(28,52,140,.55)",op:"multiply"}};
const phoCanShare=()=>{try{return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(["x"])],"a.png",{type:"image/png"})]}));}catch(e){return false;}};
function phoBuild(){
  const v=$("view");if(!v||$("phUi"))return;
  const chips=(k,a)=>`<div class="phchips" data-ph="${k}">${a.map(([x,t])=>`<button type="button" data-v="${x}" aria-pressed="false">${t}</button>`).join("")}</div>`;
  const ui=document.createElement("div");ui.id="phUi";ui.hidden=true;
  ui.innerHTML=`<div id="phPad" aria-hidden="true"></div><div id="phGrade"></div><div id="phVig"></div>
    <div class="phtop"><div class="phh">Photo mode<small id="phHint"></small></div><button type="button" class="phx" id="phX" aria-label="Exit photo mode">${PHO_ICON.x}</button></div>
    <div class="phdock" role="group" aria-label="Photo controls"><div class="phbody" id="phBody">
      <div class="phrow"><span class="phl">Light</span>${chips("light",[["asis","As is"],["studio","Studio"],["golden","Golden"],["night","Night"]])}</div>
      <div class="phrow" id="phRowBack"><span class="phl">Backdrop</span>${chips("back",[["garage","Garage"],["grey","Grey"],["white","White"],["black","Black"],["dusk","Dusk"]])}</div>
      <div class="phrow"><span class="phl">Look</span><div class="phchips" data-ph="opt"><button type="button" data-o="vig" aria-pressed="true">Vignette</button><button type="button" data-o="cap" aria-pressed="false">Caption</button><button type="button" data-o="spin" id="phSpin" aria-pressed="false">Spin</button><button type="button" data-o="big" aria-pressed="true">2×</button></div></div>
    </div><div class="phact"><button type="button" class="phpri" id="phShot">Save photo</button><button type="button" id="phShare" hidden>Share</button><button type="button" id="phSheetBtn">Build sheet</button><button type="button" id="phMore" aria-expanded="true" aria-controls="phBody">Look ▾</button></div></div>`;
  v.appendChild(ui);
  const fab=document.createElement("button");fab.type="button";fab.id="phBtn";fab.setAttribute("aria-label","Photo mode");fab.innerHTML=PHO_ICON.cam;v.appendChild(fab);
  const tr=$("viewTray");
  if(tr){const mk=(id,ic,t)=>{const b=document.createElement("button");b.type="button";b.id=id;b.className="act";b.innerHTML=ic+"<span>"+t+"</span>";tr.appendChild(b);};
    mk("phTray",PHO_ICON.cam,"Photo mode");mk("phSheetTray",PHO_ICON.doc,"Build sheet");}
  const sh=document.createElement("div");sh.id="phSheet";sh.hidden=true;sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");sh.setAttribute("aria-label","Build sheet");
  sh.innerHTML=`<div id="phSheetBox"><img id="phSheetImg" alt="Build sheet card"><p id="phSheetNote"></p><div class="phsb"><button type="button" class="phpri" id="phSheetSave">Download PNG</button><button type="button" id="phSheetShare" hidden>Share</button><button type="button" id="phSheetClose">Close</button></div></div>`;
  document.body.appendChild(sh);
  phoWire();
}
function phoSync(){
  const st=ENGINE_VIS.photoState?ENGINE_VIS.photoState():{scene:""};PHO.scene=st.scene;const venue=!!st.scene&&st.scene!=="x";
  document.querySelectorAll('#phUi [data-ph="light"] button').forEach(b=>{const on=b.dataset.v===PHO.light;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);});
  document.querySelectorAll('#phUi [data-ph="back"] button').forEach(b=>{const on=b.dataset.v===PHO.back;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);});
  const o={vig:PHO.vig,cap:PHO.cap,spin:PHO.spin,big:PHO.big};
  document.querySelectorAll('#phUi [data-o]').forEach(b=>{const on=!!o[b.dataset.o];b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);});
  $("phRowBack").hidden=venue;$("phSpin").hidden=venue;
  $("phHint").textContent=venue?"Drag to look around the action · pinch or scroll to zoom · two fingers slide · double-tap resets":"Drag to orbit · pinch or scroll to zoom · two fingers slide · double-tap resets";
  $("phVig").style.display=PHO.vig?"":"none";
  const g=venue?PHO_GRADE[PHO.light]:null,ge=$("phGrade");ge.style.background=g?g.col:"none";ge.style.mixBlendMode=g?g.op:"normal";
  $("phMore").setAttribute("aria-expanded",PHO.open);$("phMore").textContent=PHO.open?"Look ▾":"Look ▴";$("phBody").hidden=!PHO.open;
  $("phShare").hidden=!phoCanShare();
}
function phoOpen(){
  if(PHO.on||!ENGINE_VIS.photoStart)return;
  if(typeof TR!=="undefined"&&TR.open){toast("Leave the trophy room first");return;}
  const r=ENGINE_VIS.photoStart();if(!r.ok){toast("Photo mode isn't available in this view");return;}
  PHO.on=true;PHO.from=document.activeElement;PHO.light="asis";PHO.back="garage";PHO.spin=false;
  if(!$("viewTray").hidden)viewTray(false);
  document.documentElement.classList.add("photo");$("phUi").hidden=false;$("phUi").classList.remove("hush");
  window.dispatchEvent(new Event("resize"));ENGINE_VIS.resize();
  phoSync();setTimeout(()=>$("phUi").classList.add("hush"),60);
  PHO.poll=setInterval(phoSync,900);
  $("phShot").focus({preventScroll:true});
}
function phoClose(){
  if(!PHO.on)return;
  PHO.on=false;clearInterval(PHO.poll);phoSheetClose();
  document.documentElement.classList.remove("photo");$("phUi").hidden=true;
  ENGINE_VIS.resize();ENGINE_VIS.photoStop();
  window.dispatchEvent(new Event("resize"));
  const f=PHO.from;PHO.from=null;try{if(f&&f.isConnected&&f.offsetParent&&f.focus)f.focus({preventScroll:true});else $("viewBtn").focus({preventScroll:true});}catch(e){}
}
function phoGrade(){const g=PHO.scene&&PHO.scene!=="x"?PHO_GRADE[PHO.light]:null;return g;}

function phoCompose(cv){
  const w=cv.width,h=cv.height,out=document.createElement("canvas");out.width=w;out.height=h;const x=out.getContext("2d");x.drawImage(cv,0,0);
  const g=phoGrade();if(g){x.save();x.globalCompositeOperation=g.op;x.fillStyle=g.col;x.fillRect(0,0,w,h);x.restore();}
  if(PHO.vig){x.save();x.translate(w/2,h/2);x.scale(w/2*Math.SQRT2,h/2*Math.SQRT2);const gr=x.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(.52,"rgba(0,0,0,0)");gr.addColorStop(1,"rgba(0,0,0,.55)");x.fillStyle=gr;x.fillRect(-1,-1,2,2);x.restore();}
  if(PHO.cap){const u=Math.max(1,Math.round(Math.min(w,h)/900*10)),pad=u*3.2;x.save();x.textBaseline="alphabetic";x.shadowColor="rgba(0,0,0,.7)";x.shadowBlur=u*1.5;
    x.fillStyle="rgba(255,255,255,.92)";x.font=`700 ${u*2.6}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`;x.fillText(phoFit(x,engineName().toUpperCase(),w-pad*2),pad,h-pad-u*2.4);
    x.fillStyle="rgba(255,255,255,.7)";x.font=`500 ${u*1.7}px "IBM Plex Mono",Menlo,Consolas,monospace`;x.fillText("PRAIRIE ENGINE WORKS",pad,h-pad);x.restore();}
  return out;
}
async function phoShot(share){
  if(PHO.busy||!PHO.on)return;PHO.busy=true;const b=$(share?"phShare":"phShot");b.disabled=true;
  try{await new Promise(r=>requestAnimationFrame(r));
    const cv=ENGINE_VIS.photoGrab(PHO.big?2:1);if(!cv){toast("Nothing to photograph in this view");return;}
    const out=phoCompose(cv),st=new Date().toISOString().slice(0,16).replace(/[-:T]/g,"");
    await phoSave(out,`prairie-${phoSlug(engineName())}-${PHO.scene&&PHO.scene!=="x"?PHO.scene:"engine"}-${st}.png`,engineName(),share);}
  catch(e){toast("Couldn't take the picture here");}
  finally{PHO.busy=false;b.disabled=false;}
}

function phoWire(){
  const pad=$("phPad"),G={p:new Map(),dist:0,cx:0,cy:0,pan:false,tap:null,lt:0,lx:0,ly:0};
  const two=()=>{const [a,b]=[...G.p.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};};
  pad.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button>2)return;try{pad.setPointerCapture(e.pointerId);}catch(_){}
    G.p.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:performance.now()});G.pan=e.pointerType==="mouse"&&(e.button===1||e.button===2||e.shiftKey);
    if(G.p.size===2){const t=two();G.dist=t.d;G.cx=t.cx;G.cy=t.cy;}e.preventDefault();});
  pad.addEventListener("pointermove",e=>{const o=G.p.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
    if(G.p.size===1)ENGINE_VIS.photoView(G.pan?{pan:[dx,dy]}:{orbit:[dx,dy]});
    else if(G.p.size===2){const t=two();ENGINE_VIS.photoView({zoom:G.dist>0&&t.d>0?G.dist/t.d:1,pan:[t.cx-G.cx,t.cy-G.cy]});G.dist=t.d;G.cx=t.cx;G.cy=t.cy;}});
  const up=e=>{const o=G.p.get(e.pointerId);if(!o)return;G.p.delete(e.pointerId);if(G.p.size<2)G.dist=0;
    
    if(e.type==="pointerup"&&e.pointerType!=="mouse"&&Math.hypot(e.clientX-o.x0,e.clientY-o.y0)<10&&performance.now()-o.t0<300){const n=performance.now();
      if(n-G.lt<380&&Math.hypot(e.clientX-G.lx,e.clientY-G.ly)<40){ENGINE_VIS.photoView({reset:true});G.lt=0;}else{G.lt=n;G.lx=e.clientX;G.ly=e.clientY;}}};
  pad.addEventListener("pointerup",up);pad.addEventListener("pointercancel",up);
  pad.addEventListener("wheel",e=>{e.preventDefault();ENGINE_VIS.photoView({zoom:Math.max(.5,Math.min(2,1+e.deltaY*(e.ctrlKey?0.01:0.0012)))});},{passive:false});
  pad.addEventListener("dblclick",()=>ENGINE_VIS.photoView({reset:true}));
  pad.addEventListener("contextmenu",e=>e.preventDefault());
  $("phX").addEventListener("click",phoClose);
  $("phShot").addEventListener("click",()=>phoShot(false));$("phShare").addEventListener("click",()=>phoShot(true));
  $("phSheetBtn").addEventListener("click",()=>phoSheet());
  $("phMore").addEventListener("click",()=>{PHO.open=!PHO.open;phoSync();});
  $("phUi").addEventListener("click",e=>{const b=e.target.closest("[data-ph] button");if(!b||!PHO.on)return;const k=b.parentElement.dataset.ph;
    if(k==="light"){PHO.light=b.dataset.v;ENGINE_VIS.photoLight(PHO.light);}
    else if(k==="back"){PHO.back=b.dataset.v;ENGINE_VIS.photoBack(PHO.back);}
    else{const o=b.dataset.o;PHO[o]=!PHO[o];if(o==="spin")ENGINE_VIS.photoSpin(PHO.spin);}
    phoSync();});
  $("phBtn").addEventListener("click",phoOpen);$("phTray").addEventListener("click",phoOpen);
  $("phSheetTray").addEventListener("click",()=>{if(!$("viewTray").hidden)viewTray(false);phoSheet();});
  $("phSheetClose").addEventListener("click",phoSheetClose);$("phSheetSave").addEventListener("click",()=>phoSheetSave(false));$("phSheetShare").addEventListener("click",()=>phoSheetSave(true));
  $("phSheet").addEventListener("pointerdown",e=>{if(e.target===$("phSheet"))phoSheetClose();});
  
  window.addEventListener("keydown",e=>{
    if(!$("phSheet").hidden){e.stopPropagation();if(e.key==="Escape"){e.preventDefault();phoSheetClose();}
      else if(e.key==="Tab"){const f=[...$("phSheet").querySelectorAll("button:not([hidden]):not(:disabled)")];if(!f.length)return;const i=f.indexOf(document.activeElement),n=e.shiftKey?(i<=0?f.length-1:i-1):(i<0||i===f.length-1?0:i+1);e.preventDefault();f[n].focus();}return;}
    if(!PHO.on)return;e.stopPropagation();
    if(e.key==="Escape"){e.preventDefault();phoClose();return;}
    if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    const k=e.key,s=e.shiftKey?60:24;
    if(k==="ArrowLeft"){ENGINE_VIS.photoView({orbit:[-s,0]});e.preventDefault();}else if(k==="ArrowRight"){ENGINE_VIS.photoView({orbit:[s,0]});e.preventDefault();}
    else if(k==="ArrowUp"){ENGINE_VIS.photoView({orbit:[0,-s]});e.preventDefault();}else if(k==="ArrowDown"){ENGINE_VIS.photoView({orbit:[0,s]});e.preventDefault();}
    else if(k==="+"||k==="="){ENGINE_VIS.photoView({zoom:.88});}else if(k==="-"||k==="_"){ENGINE_VIS.photoView({zoom:1.14});}else if(k==="0"){ENGINE_VIS.photoView({reset:true});}
    else if(k==="Tab"){const f=[...$("phUi").querySelectorAll("button:not([hidden]):not(:disabled)")];if(!f.length)return;const i=f.indexOf(document.activeElement),n=e.shiftKey?(i<=0?f.length-1:i-1):(i<0||i===f.length-1?0:i+1);e.preventDefault();f[n].focus();}
  },true);
}

const PHS={url:"",canvas:null,from:null};
const phoN=v=>Math.round(v).toLocaleString("en-CA");
function phoParts(cfg){
  const want=["layout","asp","rotHousing","apexSeal","head","blockMat","piston","rod","crank","ic","nitrous","intake","exhaust","cooling"],rows=[];
  const F={};for(const sec of FORM)for(const f of sec.fields)if(f.type==="seg"||f.type==="swatch")F[f.key]=f;
  for(const k of want){const f=F[k];if(!f||(f.showIf&&!f.showIf(cfg)))continue;const t=OPT[f.optTable||f.key],o=t&&t[cfg[k]];if(!o)continue;const nm=o.name||String(cfg[k]);if(/^(none|no |off)/i.test(nm)&&(k==="ic"||k==="nitrous"))continue;
    let v=nm;if(k==="asp"&&cfg.asp!=="na")v=nm+" · "+bv(cfg.boost)+" "+pU();rows.push([(f.labelIf&&f.labelIf(cfg))||f.label,v]);}
  return rows;
}
async function phoSheetCanvas(){
  const W=1200,H=1600,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  try{await Promise.race([Promise.all(['700 40px "Chakra Petch"','600 30px "Chakra Petch"','500 24px "IBM Plex Mono"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  const F=(sz,w)=>`${w||600} ${sz}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,M=(sz,w)=>`${w||500} ${sz}px "IBM Plex Mono",Menlo,Consolas,monospace`;
  const INK="#faf9f5",MUTE="#a8a295",ORG="#d97757",ORG2="#e8956f",LINE="#2e2d2b",PNL="#1c1b19",L=60,R=W-60;
  const q=quick,cfg=S.cfg,name=engineName(),h=cfgHash(cfg);
  x.fillStyle="#141413";x.fillRect(0,0,W,H);
  {const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,"rgba(217,119,87,.16)");g.addColorStop(1,"rgba(217,119,87,0)");x.fillStyle=g;x.fillRect(0,0,W,300);}
  x.fillStyle=ORG;x.fillRect(L,44,6,92);
  x.textAlign="left";x.textBaseline="alphabetic";x.fillStyle=ORG2;x.font=M(24,600);x.fillText("PRAIRIE ENGINE WORKS · BUILD SHEET",L+24,70);
  x.fillStyle=INK;{let fz=64;x.font=F(fz,700);while(fz>36&&x.measureText(name).width>R-L-24){fz-=4;x.font=F(fz,700);}x.fillText(phoFit(x,name,R-L-24),L+24,126);}
  x.fillStyle=MUTE;x.font=M(24);x.fillText(phoFit(x,cfgLbl(cfg),R-L),L,170);
  
  const PX=L,PY=192,PW=R-L,PH2=480;let shot=null;try{shot=ENGINE_VIS.photoShot?ENGINE_VIS.photoShot(1620,Math.round(1620*PH2/PW)):null;}catch(e){shot=null;}
  x.save();x.beginPath();x.roundRect?x.roundRect(PX,PY,PW,PH2,10):x.rect(PX,PY,PW,PH2);x.clip();
  if(shot&&shot.width){x.drawImage(shot,0,0,shot.width,shot.height,PX,PY,PW,PH2);}else{x.fillStyle=PNL;x.fillRect(PX,PY,PW,PH2);x.fillStyle=MUTE;x.font=F(34,600);x.textAlign="center";x.fillText("No 3D view on this device",W/2,PY+PH2/2);x.textAlign="left";}
  x.restore();x.strokeStyle=LINE;x.lineWidth=2;x.strokeRect(PX,PY,PW,PH2);
  
  const asp=OPT.asp[cfg.asp],fu=OPT.fuel[cfg.fuel];
  const st=[["PEAK POWER",phoN(q.peakHp)+" hp","@ "+phoN(q.peakHpRpm)+" rpm",1],["PEAK TORQUE",phoN(q.peakTq)+" Nm","@ "+phoN(q.peakTqRpm)+" rpm",0],["DISPLACEMENT",q.Vd<1000?Math.round(q.Vd)+" cc":(q.Vd/1000).toFixed(1)+" L",phoN(q.Vd*0.0610237)+" cu in",0],["REDLINE",phoN(cfg.redline||0)+" rpm","",0],
    ["ASPIRATION",cfg.asp==="na"?"NA":(asp&&asp.name?asp.name:(ASP_SYM[cfg.asp]||cfg.asp.toUpperCase())),cfg.asp==="na"?"Naturally aspirated":bv(cfg.boost)+" "+pU()+" boost",0],["FUEL",fuelShort(cfg.fuel),fu&&fu.name?fu.name:"",0],["WEIGHT",phoN(q.kg)+" kg","",0],["RELIABILITY",isFinite(q.rel)?String(Math.round(q.rel)):"—","of 100",0]];
  const cw=(R-L)/4,SY=692;
  st.forEach((s,i)=>{const cx=L+(i%4)*cw,cy=SY+Math.floor(i/4)*122;x.fillStyle=PNL;x.fillRect(cx+(i%4?6:0),cy,cw-(i%4?6:0),112);
    const tx=cx+(i%4?6:0)+16;x.fillStyle=MUTE;x.font=M(18,600);x.fillText(s[0],tx,cy+30);x.fillStyle=s[3]?ORG2:INK;{let fz=44;x.font=F(fz,700);while(fz>26&&x.measureText(s[1]).width>cw-44){fz-=2;x.font=F(fz,700);}x.fillText(phoFit(x,s[1],cw-40),tx,cy+72);}x.fillStyle=MUTE;x.font=M(18);x.fillText(phoFit(x,s[2],cw-40),tx,cy+100);});
  
  const CY=946,CH=270,padL=70,padR=70,padT=34,padB=34,cx0=L+padL,cx1=R-padR,cy0=CY+padT,cy1=CY+CH-padB;
  x.fillStyle=PNL;x.fillRect(L,CY,R-L,CH);
  {const rp=q.rpms,n=rp.length,r0=Math.floor(rp[0]/1000)*1000,r1=Math.ceil(rp[n-1]/1000)*1000,tmax=Math.max(50,Math.ceil(Math.max(...q.torque)*1.1/50)*50),pmax=Math.max(50,Math.ceil(Math.max(...q.power)*1.1/50)*50);
    const X=r=>cx0+(r-r0)/Math.max(1,r1-r0)*(cx1-cx0),YT=v=>cy1-v/tmax*(cy1-cy0),YP=v=>cy1-v/pmax*(cy1-cy0);
    x.lineWidth=1;x.font=M(16);for(let i=0;i<=4;i++){const y=cy1-i*(cy1-cy0)/4;x.strokeStyle="rgba(255,255,255,.08)";x.beginPath();x.moveTo(cx0,y);x.lineTo(cx1,y);x.stroke();
      x.textAlign="right";x.fillStyle=ORG;x.fillText(phoN(tmax*i/4),cx0-8,y+5);x.textAlign="left";x.fillStyle=INK;x.fillText(phoN(pmax*i/4),cx1+8,y+5);}
    const st2=Math.max(1000,Math.ceil((r1-r0)/6/1000)*1000);x.textAlign="center";x.fillStyle=MUTE;for(let r=r0;r<=r1;r+=st2){x.strokeStyle="rgba(255,255,255,.05)";x.beginPath();x.moveTo(X(r),cy0);x.lineTo(X(r),cy1);x.stroke();x.fillText((r/1000)+"k",X(r),cy1+22);}
    const line=(arr,Y,col)=>{x.strokeStyle=col;x.lineWidth=4;x.lineJoin="round";x.beginPath();for(let i=0;i<n;i++){const px=X(rp[i]),py=Y(arr[i]);i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();};
    x.fillStyle="rgba(217,119,87,.12)";x.beginPath();x.moveTo(X(rp[0]),cy1);for(let i=0;i<n;i++)x.lineTo(X(rp[i]),YT(q.torque[i]));x.lineTo(X(rp[n-1]),cy1);x.closePath();x.fill();
    line(q.torque,YT,ORG);line(q.power,YP,INK);
    const dot=(r,v,Y,col)=>{x.fillStyle="#141413";x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.arc(X(r),Y(v),9,0,Math.PI*2);x.fill();x.stroke();};
    dot(q.peakHpRpm,q.peakHp,YP,INK);dot(q.peakTqRpm,q.peakTq,YT,ORG);
    x.textAlign="left";x.font=M(18,600);x.fillStyle=ORG;x.fillText("TORQUE  Nm",cx0+8,CY+24);x.fillStyle=INK;x.fillText("POWER  hp",cx0+190,CY+24);x.textAlign="right";x.fillStyle=MUTE;x.fillText("RPM",cx1,CY+24);}
  
  const BY=1262,half=(R-L-40)/2,rx=L+half+40;
  x.textAlign="left";x.fillStyle=ORG2;x.font=M(20,600);x.fillText("KEY PARTS",L,BY);x.fillText("RESULTS",rx,BY);x.fillStyle=LINE;x.fillRect(L,BY+10,half,2);x.fillRect(rx,BY+10,half,2);
  const row=(cx,y,k,v,w)=>{x.textAlign="left";x.fillStyle=MUTE;x.font=M(19);x.fillText(phoFit(x,k.toUpperCase(),w*0.42),cx,y);x.textAlign="right";x.fillStyle=INK;x.font=F(25,600);x.fillText(phoFit(x,v,w*0.56),cx+w,y);};
  phoParts(cfg).slice(0,7).forEach((r,i)=>row(L,BY+46+i*32,r[0],r[1],half));
  let res=[];try{res=tropBest(name,h);}catch(e){res=[];}
  let wins=0;try{wins=tropBook().log.filter(e=>!e.seed&&e.slot!=="pennant"&&(e.h===h||e.eng===name)).length;}catch(e){}
  if(!res.length){x.textAlign="left";x.fillStyle=MUTE;x.font=F(25,500);x.fillText("No event results for this build yet.",rx,BY+46);x.font=F(22,500);x.fillText("Take it to the strip, the pull or the salt.",rx,BY+80);}
  else res.slice(0,6).forEach((r,i)=>row(rx,BY+46+i*32,r[0],String(r[1]),half));
  if(wins)row(rx,BY+46+Math.min(res.length,6)*32,"Trophies",String(wins),half);
  
  x.fillStyle=LINE;x.fillRect(L,H-62,R-L,2);x.textAlign="left";x.fillStyle=MUTE;x.font=M(18);x.fillText((career()?"Career · week "+C().week:"Test cell")+" · "+new Date().toLocaleDateString("en-CA"),L,H-28);
  x.textAlign="right";x.fillStyle=ORG2;x.font=F(22,700);x.fillText("PRAIRIE ENGINE WORKS",R,H-28);
  return c;
}
async function phoSheet(){
  if(PHS.busy)return;PHS.busy=true;
  try{if(!quick){toast("Nothing to sheet yet");return;}
    toast("Building the sheet…");await new Promise(r=>requestAnimationFrame(r));
    const c=await phoSheetCanvas();PHS.canvas=c;
    const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob){toast("Couldn't make the sheet here");return;}
    if(PHS.url)URL.revokeObjectURL(PHS.url);PHS.url=URL.createObjectURL(blob);
    $("phSheetImg").src=PHS.url;$("phSheetNote").textContent="1200 × 1600 PNG";$("phSheetShare").hidden=!phoCanShare();
    PHS.from=document.activeElement;$("phSheet").hidden=false;$("phSheetSave").focus({preventScroll:true});}
  catch(e){toast("Couldn't make the sheet here");}
  finally{PHS.busy=false;}
}
function phoSheetClose(){if($("phSheet").hidden)return;$("phSheet").hidden=true;$("phSheetImg").removeAttribute("src");if(PHS.url){URL.revokeObjectURL(PHS.url);PHS.url="";}PHS.canvas=null;
  const f=PHS.from;PHS.from=null;try{if(f&&f.isConnected&&f.focus)f.focus({preventScroll:true});}catch(e){}}
async function phoSheetSave(share){if(!PHS.canvas)return;await phoSave(PHS.canvas,`prairie-${phoSlug(engineName())}-build-sheet.png`,engineName()+" · build sheet",share);}
phoBuild();








const GLOSSARY=[
["lambda","Lambda (λ) and AFR","=λ|lambda|air-fuel ratio|air/fuel ratio|=AFR","Lambda is the air actually in the cylinder divided by the air needed to burn the fuel completely. 1.0 is chemically exact, below 1 is rich, above 1 is lean. AFR is the same thing as a mass ratio (about 14.7:1 for petrol at λ 1).","A rich petrol engine runs cooler and knocks less; a lean one makes heat. A diesel always runs lean, and how low its full-load λ can go is set by the smoke limit.","smoke,egt,knock"],
["bmep","BMEP","=BMEP|brake mean effective pressure","Brake mean effective pressure is the average pressure on the pistons through the whole cycle that would give the engine's measured torque. It is torque normalised for engine size, so it compares a 1.0 L and a 12 L fairly.","It is the best single number for how hard an engine is working. High BMEP means high loads on pistons, rods and bearings, and it is how boost shows up in your stress report.","imep,fmep,pmax"],
["imep","IMEP","=IMEP|indicated mean effective pressure","Indicated mean effective pressure is what the gas actually pushes on the pistons, before friction and pumping losses are taken off. Brake pressure is IMEP minus those losses.","The gap between IMEP and BMEP is the engine wasting work on friction and breathing.","bmep,fmep,pmep"],
["fmep","FMEP","=FMEP|friction mean effective pressure","Friction mean effective pressure is the rubbing loss of rings, bearings, valvetrain and oil pump, expressed as a pressure. It rises with rpm and with thick, cold oil.","Friction is why a tight, high-revving build loses power at the top, and why oil grade and ring choice show up in the dyno numbers.","bmep,pmep"],
["pmep","PMEP","=PMEP|pumping mean effective pressure|pumping loss","Pumping mean effective pressure is the work the engine spends dragging air in past a throttle and pushing exhaust out. A throttled petrol engine at part load pays a lot; an open diesel pays little.","It is a big part of why diesels use less fuel at light load, and why restrictive manifolds cost power.","imep,fmep"],
["mbt","MBT timing","=MBT|minimum advance for best torque|best torque timing","MBT is the spark timing that gives the most torque, just early enough that peak pressure lands a few degrees after top dead centre. Earlier than that adds knock risk without adding torque.","The ignition slider is measured against MBT: pull it back to protect a knocking engine, and the game shows the torque you gave up.","knock,injtiming"],
["knock","Knock (detonation)","knock|knocking|detonation|pre-ignition|preignition","Knock is the end gas igniting by itself, before the flame front reaches it. The sharp pressure spike hammers pistons and can melt crowns and ring lands in seconds. Heat, boost, compression and low octane all bring it on.","It is the hard ceiling on petrol power. The Detonation margin test tells you how close you are, and the fixes are octane, an intercooler, retarded timing, a richer mixture or lower compression.","octane,mbt,crown,egt"],
["octane","Octane (RON / MON)","octane|=RON|=MON|octane number|octane rating","Octane is a petrol's resistance to knock. RON is measured gently and MON under hotter, harder conditions; North American pump labels average the two. Higher is not more energy, only more resistance to self-ignition.","Each fuel in the game has an octane number, and the engine reports the octane it requires. Ethanol, methanol and race fuel buy knock margin that lets you run more boost and compression.","knock,cetane,cr"],
["cetane","Cetane number","cetane","Cetane is the opposite of octane: how quickly a diesel fuel ignites after injection. Higher cetane means shorter ignition delay, a smoother burn and easier cold starts.","Low-cetane fuel makes a diesel start hard and clatter. It appears in Analysis in place of the octane line.","octane,coldstart,injtiming"],
["cr","Compression ratio","compression ratio|static compression|=CR","The static compression ratio is the cylinder volume with the piston at the bottom divided by the volume at the top. More compression extracts more work from the fuel but raises the heat and the knock risk.","Petrol engines are limited by knock, so boost wants lower compression. A diesel needs 14 to 24:1 just to light the fuel by the heat of compression.","ecr,knock,boost"],
["ecr","Effective compression","effective compression|dynamic compression|effective CR|=ECR","Effective compression ratio counts only from the moment the intake valve closes, so a long cam with a late closing gives less than the static figure. Boost multiplies it again, since the cylinder is filled above atmospheric pressure.","This is the figure that actually decides knock and cylinder pressure, which is why big cams let you run more static compression.","cr,boost,knock"],
["ve","Volumetric efficiency","volumetric efficiency|=VE","Volumetric efficiency is how much air an engine actually draws compared with the air its displacement could hold at atmospheric pressure. Good heads and tuned runners can pass 100 percent; a turbo takes it far beyond.","Power is air first, so VE is the heart of the dyno curve. Cam, valves, runners, intake and exhaust all move it, and it falls off as the valves run out of time at high rpm.","boost,bmep"],
["boost","Boost","boost|boost pressure","Boost is how far above atmospheric pressure a turbo or blower pushes the intake air. 1 bar of boost roughly doubles the air in the cylinder.","More air burns more fuel for more power, and also more heat and pressure on everything downstream. Boost is why detonation, head lift and the gasket show up as limits.","pr,spool,ic,wastegate"],
["pr","Pressure ratio","pressure ratio|=PR","Pressure ratio is the absolute pressure after the compressor divided by the pressure before it. 1 bar of boost at sea level is a ratio of about 2.0.","Compressors are rated by flow at a pressure ratio. Ask for more ratio than the compressor can give and its efficiency collapses and the air comes out hot.","boost,inducer,compmap"],
["inducer","Inducer","inducer|inducer diameter","The inducer is the inlet side of a compressor wheel, where air enters. A bigger inducer swallows more air, so it is the number people quote for turbo frame size.","A bigger inducer moves more air at high boost but is slower to spin up. This is the trade between the small, medium and large turbo frames.","exducer,spool,compmap"],
["exducer","Exducer","exducer","The exducer is the outer edge of a wheel, where flow leaves a compressor or enters a turbine. Its diameter sets the speed at the tips and, for the turbine, how much exhaust energy it can catch.","Along with the inducer it describes a wheel's size and trim. Bigger wheels flow more but take more exhaust energy to turn.","inducer,spool"],
["spool","Spool and lag","spool|spool-up|turbo lag","Spool is a turbo getting up to speed on exhaust energy. Lag is the wait between pressing the throttle and the boost arriving; big wheels and low rpm make it longer.","A big turbo makes more peak power but arrives later. Diesels spool earlier because they push full exhaust flow with no throttle.","boost,inducer,compound"],
["wastegate","Wastegate","wastegate|waste gate","A wastegate is a valve that lets exhaust bypass the turbine so boost stops rising at the set pressure. Without it the turbo would keep speeding up until something broke.","It holds boost to your slider setting and protects the turbo's speed limit.","boost,bov,spool"],
["bov","Blow-off valve","blow-off valve|blowoff valve|=BOV|diverter valve","A blow-off valve vents boost from the intake when the throttle snaps shut, so the compressor is not slammed against a closed throttle. That stops compressor surge and the fluttering sound.","It protects the compressor wheel and keeps the turbo spinning for quicker re-boost.","wastegate,compmap"],
["compound","Compound turbos","compound turbos|compound turbo|compound|triple turbo|triple-turbo|series turbos","Compound turbos run in series: a big low-pressure turbo feeds a small high-pressure turbo. The small one spools quickly and the big one carries the flow, so the pressure ratios multiply.","This is how diesel pulling trucks reach several bar of boost. It makes enormous cylinder pressure and demands a stout head, studs and gasket.","boost,pr,spool,pmax"],
["ic","Intercooler","intercooler|charge cooler|charge-air cooler|aftercooler|ice tank","An intercooler cools the compressed intake air. Cooler air is denser, so more of it fits in the cylinder, and it also lowers the temperature the cylinder starts from.","Cooling the charge is the cheapest knock margin you can buy, and it lifts power at the same boost.","boost,knock,ve"],
["compmap","Compressor map","compressor map|compressor flow|surge","A compressor map plots how much air a compressor moves at each pressure ratio and how efficient it is there. Too little flow at high ratio causes surge; too much chokes it.","The Compressor flow test in the stress report is this check: does your turbo sit in its efficient island for the air and boost you asked for.","pr,inducer,bov"],
["pmax","Peak cylinder pressure","peak cylinder pressure|cylinder pressure|firing pressure|=Pmax","The highest pressure reached in the cylinder during combustion, normally a few degrees after top dead centre. Boost and compression raise it directly.","It loads the crown, gasket, studs, head, bearings and rod. Many failures in the stress report are really this number passing a part's limit.","bmep,headlift,gasket,crown"],
["egt","Exhaust gas temperature","exhaust gas temperature|=EGT","EGT is how hot the gas is as it leaves the cylinders. It rises when the mixture is lean or the timing is late, because the heat is still being released as the exhaust valve opens.","High EGT cooks exhaust valves, manifolds and turbine wheels. A diesel's EGT is the direct limit on how much fuel it can burn.","lambda,turbine,valvetemp"],
["crown","Crown temperature","crown temperature|piston crown|crown temp|crown strength","The piston crown is the top face the flame touches. It is cooled mostly through the rings and from underneath by oil, so it runs far hotter than the block around it.","Past roughly the point where aluminium softens, crowns melt or hammer into a ring land. Oil squirters, forged alloys and cooler charge all bring it down.","ringland,knock,squirters"],
["squirters","Piston cooling jets","oil squirters|piston cooling jets|piston squirters|squirters","Small oil nozzles in the block that spray the underside of each piston. The oil carries heat away from the crown that the rings alone cannot.","Cheap and effective protection for a boosted or high-load build, and a normal feature on diesels.","crown,oilstarve"],
["ringland","Ring land","ring land|ringland|top land","The ring lands are the ridges of piston metal between the ring grooves. The top land carries the top ring and is the thinnest, hottest, most fragile part of the piston.","Knock and heat break ring lands first. When the ring land fails, compression and oil control go with it.","crown,ringgap,knock"],
["ringgap","Ring end gap","ring end gap|ring gap|end gap","Each piston ring is split, and the gap at the split closes up as the ring heats. Too small and the ends butt together and the ring scuffs the bore; too large and gas leaks past.","Power adders need looser gaps because the rings run hotter. The Ring end gap test checks that the hot gap has not closed.","ringland,blowby"],
["slap","Piston slap","piston slap|cold slap|slap","Piston slap is the knock of a piston rocking in its bore when the engine is cold and the piston has not yet expanded to fit. Forged pistons are fitted looser, so they slap more when cold.","A loose fit that is right when hot is noisy and wearing when cold. The Cold slap test balances it against blow-by.","blowby,ringgap,forged"],
["blowby","Blow-by","blow-by|blowby","Blow-by is combustion gas that leaks past the rings into the crankcase. It costs power, dilutes the oil and pressurises the case.","Loose pistons and big ring gaps raise it. A little is normal; a lot means lost compression and fouled oil.","slap,ringgap"],
["rodratio","Rod ratio","rod ratio|rod/stroke|rod-to-stroke","Rod ratio is the connecting rod's length divided by the stroke. A longer rod swings less side to side, lowering the push on the cylinder wall and lingering a little longer near top dead centre.","Long rods are kinder to piston skirts and bores; short rods make a more compact engine. It is a modest, not a dramatic, effect.","pistonspeed,slap"],
["pistonspeed","Piston speed","mean piston speed|piston speed","Mean piston speed is how fast the piston moves on average: twice the stroke times rpm. Everything that scales with inertia, friction and ring wear scales with it.","Roughly 25 m/s is where production engines top out and racing engines push past. It is why long strokes limit redline.","rodratio,redline,fmep"],
["bearingfilm","Bearing oil film","hydrodynamic film|oil film|bearing film|bearing specific load|bearing load","A crank bearing never touches the shaft when it works: spinning drags a wedge of oil between them that carries the load. It is thin, and oil thickness and temperature change it.","Heavy cylinder pressure squeezes the film out. When it breaks down the bearing wipes, one of the quickest ways to destroy an engine.","oilstarve,pmax,oilgrade"],
["oilstarve","Oil starvation","oil starvation|oil pickup|aeration","Oil starvation is the pump drawing air instead of oil, from sloshing in hard cornering or braking, or from oil foamed by the crank. Pressure collapses and the bearings are unprotected within seconds.","Baffled sumps and dry sumps exist to prevent it. It matters most for race builds at high g.","bearingfilm,drysump"],
["drysump","Dry sump","dry sump|dry-sump","A dry-sump system pumps oil out of a shallow pan into a remote tank and feeds the engine from there. The oil stays deaerated and available whatever the car does.","It protects race engines from starvation and lets the engine sit lower.","oilstarve"],
["oilgrade","Oil grade","oil grade|oil viscosity|viscosity","Viscosity grades such as 5W-30 describe how thick the oil is cold and hot. Thin oil flows easily and wastes less; thick oil holds a film under load but drags.","It trades friction against bearing protection, and cold flow against hot film strength.","bearingfilm,fmep"],
["valvefloat","Valve float","valve float|valvetrain limit","Valve float is the valve springs being too soft to pull the valve closed as fast as the cam lets it go, so the valve lags the cam and bounces. The engine loses power and can crash a valve into the piston.","It sets the usable redline of a valvetrain. Stiffer springs, lighter valves and a gentler cam push the limit up.","valvepiston,springs"],
["springs","Valve springs","valve springs|beehive","Valve springs close the valves against the cam's motion. Stiffer ones hold the valves under control to a higher rpm but add friction and wear the cam.","Fitting a stiffer spring is the standard cure for valve float.","valvefloat"],
["valvepiston","Valve-to-piston clearance","valve-to-piston|valve to piston|valve/piston","With big lift and overlap the open valves reach into the space where the piston arrives at top dead centre. The clearance between them is a few millimetres.","A float, a broken belt or a too-wild cam closes that gap, and the result is bent valves and holed pistons.","valvefloat,cam"],
["valvetemp","Exhaust valve temperature","exhaust valve temp|exhaust valve temperature|valve temperature","The exhaust valve passes all of the hot gas and has only its seat and stem to shed heat, so it runs near its material limit.","Lean mixtures, late timing and boost cook valves. Sodium-filled or nickel alloys raise the limit.","egt,lambda"],
["cam","Cam duration and overlap","cam duration|overlap|valve overlap","Cam duration is how long the valves stay open; overlap is when intake and exhaust are both open at once. Long cams favour high rpm breathing and idle rough at low rpm.","A wild cam moves the powerband upwards and lowers effective compression, which is why it changes both the dyno and the knock picture.","ve,ecr,valvepiston"],
["headlift","Head lift and clamp margin","head lift|head clamp|clamp margin|clamp load","Cylinder pressure pushes the head up and the studs hold it down. If the pressure force exceeds the clamp load, the head lifts a hair and gas escapes past the gasket.","Boost and compression raise the force. Better studs and a stiff deck raise the clamp.","gasket,studs,pmax"],
["studs","Head studs and fasteners","head studs|studs|head bolts|head fasteners|torque-to-yield","Head studs clamp the head to the block. Studs stretch evenly and hold more load than bolts, which are turned into the block and tend to distort it. Torque-to-yield bolts are single use.","They set the head's clamp margin. Boosted and high-pressure builds need studs.","headlift,gasket"],
["gasket","Head gasket and MLS","head gasket|gasket|=MLS|multi-layer steel|multilayer steel","The head gasket seals combustion, coolant and oil between head and block. Composite gaskets are cheap; multi-layer steel (MLS) uses stacked steel sheets that take more pressure and heat.","Cylinder pressure and head lift are measured against the gasket's sealing limit.","firering,headlift,studs"],
["firering","Fire ring","fire ring|o-ring|receiver groove|o-ringed|copper gasket","A fire ring is a wire or groove that sinks into the block or head to ring each cylinder, so the gasket is not the only thing sealing very high pressure. Copper gaskets work the same way.","It is the answer for outlaw boost and nitrous power where a normal gasket would blow out.","gasket,headlift"],
["cgi","CGI (compacted graphite iron)","=CGI|compacted graphite iron|compacted graphite","CGI is cast iron with graphite in short, blunt flakes. It is roughly 75 percent stronger and 35 percent stiffer than grey iron, so the block can be lighter or stand higher pressure.","It is the modern diesel block material: high cylinder pressure without enormous mass.","pmax,blockmat,billet"],
["nikasil","Nikasil bore plating","nikasil|Ni-SiC|bore plating|plated bore","A thin nickel and silicon carbide coat plated on an aluminium bore. It is very hard, runs the rings well and lets an aluminium block do without iron liners.","It saves weight and conducts heat better than a liner, but needs a machine shop that can do the plating.","blockmat"],
["blockmat","Block material","block material|grey iron|aluminium block|iron block","The block is the foundation: grey iron is cheap, damped and heavy; aluminium is light and conducts heat but is weaker and expands; CGI sits between them in stiffness and strength.","Stiffness keeps bores round under load and strength carries cylinder pressure. Heavy blocks cost weight on a launch.","cgi,nikasil"],
["forged","Forged 2618 and 4032","2618|4032|forged piston|forged pistons","Forged pistons are pressed from billet alloy. 2618 is strong and tough and expands a lot, so it needs a looser fit and rattles cold; 4032 holds a tighter fit with a little less strength.","2618 is the choice for nitrous, boost and race builds; 4032 is the quieter street forging. This choice trades slap against strength.","slap,crown,billet"],
["billet","Billet","billet","A billet part is machined from a solid block of alloy rather than cast or forged. It is the strongest and most consistent, with no cast porosity, and the most expensive.","It is how outlaw builds go past what any casting can take, and what lifts the limits on bore and cylinder pressure.","forged,cgi"],
["torsional","Torsional vibration and damper","torsional|torsional vibration|harmonic damper|damper|harmonic balancer","A crank is a long spring and twists a little with every firing pulse. At some rpm the twist builds into a resonance. A torsional damper is a weighted rubber or fluid ring that absorbs it.","Without the right damper a crank can fatigue and break at the resonant rpm. Cylinder count and stroke decide where it sits.","firing,crankfatigue"],
["crankfatigue","Crank bending fatigue","crank bending fatigue|crank fatigue","A crank bends a little with each combustion pulse. Do that millions of times and a crack grows from the fillet where a journal meets a web.","Forged and nitrided cranks resist it. It is the failure of long endurance runs rather than single pulls.","torsional,forged"],
["firing","Firing order","firing order|firing interval","The firing order is the sequence in which the cylinders fire. Even spacing gives a smooth engine; uneven spacing gives a lumpy idle and the characteristic burble.","It sets smoothness, exhaust pulse spacing and exhaust note.","crossplane,smoothness"],
["crossplane","Crossplane and flatplane","crossplane|cross-plane|flatplane|flat-plane|flat plane","A crossplane V8 crank has throws at 90 degrees, giving the deep, rumbly note and balanced shaking forces. A flatplane has all throws in one plane: revvier and lighter, with a higher-pitched sound and more vibration.","The choice changes sound, the smoothness score, and the firing pulses seen by the exhaust.","firing,smoothness"],
["smoke","Smoke limit","smoke limit|smoke|black smoke|=Smoke","The smoke limit is the least air a diesel can burn its fuel in without soot. Past it, fuel burns badly and the exhaust goes black, so the fuelling is held at a minimum lambda.","It is the real power limit of a diesel. More air (boost) lets you burn more fuel inside the limit.","lambda,egt,boost"],
["injtiming","Injection timing","injection timing|injection advance|pump timing","When in the compression stroke the diesel fuel is injected, in degrees before top dead centre. Earlier means a higher peak pressure and a hotter, noisier burn; later gives less pressure but more smoke and heat.","It is the diesel's equivalent of the ignition slider: more advance trades torque and cold-start ability against peak pressure.","mbt,pmax,cetane"],
["commonrail","Common rail","common rail|common-rail","A common-rail diesel keeps fuel at very high pressure in a shared rail, and electronic injectors open when told to. The pressure is independent of rpm, and the fuel can be split into several injections.","It makes the quiet, clean, strong diesels of the last twenty years, and good low-rpm torque.","heui,ppump,vepump"],
["heui","HEUI","=HEUI|hydraulic electronic unit injector","Hydraulic electronic unit injectors are electronically controlled injectors boosted by high-pressure engine oil. Each one multiplies the oil pressure into fuel pressure at the nozzle.","They give common-rail-style control from an older design, as on the 7.3 Power Stroke.","commonrail"],
["ppump","P-pump","P-pump|P pump|=P7100|inline pump|inline mechanical","An inline injection pump with one plunger per cylinder, driven by the engine and set by a mechanical governor. It is rugged and easy to tune for large fuel flow.","The classic pulling and high-power pump: a simple mechanism with lots of fuelling headroom.","vepump,commonrail"],
["vepump","VE pump","VE pump|rotary pump|rotary injection pump|distributor pump","A rotary distributor-type diesel injection pump: one plunger pumps for all the cylinders and a rotor spins to deal the fuel out in turn. Compact, cheap and lower in pressure.","Fine for small diesels and light duty; it caps how much fuel a build can use.","ppump"],
["nozzles","Injector nozzles and sticks","nozzles|nozzle|sticks|injector sticks|injector nozzles","The nozzle is the tip of a diesel injector, with tiny holes that atomise fuel into the cylinder. Bigger holes (pullers call a set of injectors 'sticks' by size) flow more fuel for more power and more smoke.","Nozzle size caps how much fuel can go in during the available time, and with it the power.","commonrail,smoke"],
["glow","Glow plugs","glow plugs|glow plug|intake heater|grid heater","Glow plugs are small electric heaters in each diesel cylinder that warm the chamber for starting, since cold air at the end of compression may not be hot enough to light the fuel.","They matter for the cold-start test and for racing in the cold.","coldstart,cetane"],
["coldstart","Cold start","cold start|cold-start|cold starting","Starting at low temperature is hard for any engine: fuel will not vaporise, oil is thick and the battery weak. A diesel must also get its cylinder air hot enough to ignite the fuel by compression alone.","The cold-start test checks this. Compression, glow plugs, cetane and oil grade help.","glow,cetane,cloud"],
["cloud","Cloud point","cloud point|gel point|waxing","The cloud point is the temperature at which wax first appears in diesel fuel. It plugs filters well before the fuel is solid, and biodiesel clouds at a higher temperature than mineral diesel.","It is a fuel limit in the cold; B100 is the worst case.","b100,coldstart"],
["b100","B100 (biodiesel)","=B100|biodiesel","B100 is pure biodiesel made from vegetable oil or fat. It has high cetane and lubricity but a little less energy per litre and a higher cloud point than petroleum diesel.","It starts easily and smokes less, but it gels sooner at cold sites.","cetane,cloud"],
["nitrous","Nitrous oxide","nitrous oxide|nitrous|N₂O|N2O","Nitrous oxide is a liquid that splits at combustion heat to release oxygen: by weight about 36 percent oxygen, against 23 for air. More oxygen allows more fuel burned and more power, and the evaporating liquid also chills the charge.","The game models bottle pressure, jetting, fuel match and timing. A shot too big for the engine breaks pistons faster than any other power adder.","wetdry,bottle,purge"],
["wetdry","Wet and dry nitrous","wet kit|dry kit|nitrous wet|nitrous dry|wet shot|dry shot|, wet|, dry|wet nitrous|dry nitrous","A dry kit sprays only nitrous and relies on the engine's own injectors to add fuel. A wet kit sprays fuel with the nitrous through the same plate or nozzle. In the game the kind is part of each kit's name.","A wet kit's fuel comes from its own jet, so it is easy to match to the shot but can pool in the intake; a dry kit needs the injectors and pump to keep up.","directport,progressive,nitrous"],
["directport","Direct port","direct port|direct-port|nozzle per runner","A direct-port kit has a nozzle and a fuel jet in every intake runner, so every cylinder gets an identical share. It can carry very large shots.","Even distribution is what makes 250 to 700 horsepower shots survivable.","wetdry,progressive"],
["progressive","Progressive controller","progressive|progressive controller|ramped","A progressive controller pulses the nitrous solenoids and ramps the shot in over a second or two instead of slamming it on all at once.","It lets the tyres hook up and spares the pistons the full-shot shock, which is why strong launches use it.","directport,holeshot"],
["purge","Purge","purge|nitrous purge","Purging opens the nitrous line to the air for a moment to flush out gas bubbles that formed while the car sat. This puts liquid at the solenoid so the first spray is full strength.","Skip it and the first part of the shot is weak and lean in fuel; it is also the cloud and the hiss on the line.","bottle,nitrous"],
["bottle","Bottle pressure","bottle pressure|bottle temperature|bottle heater","The vapour pressure of a nitrous bottle follows its temperature: about 900 to 1,000 psi is the target. Lower pressure delivers less nitrous through the same jets, higher delivers more.","A cold bottle makes a weak shot and an over-warm one makes a violent one. The game shows the bottle pressure and warns when it is off.","nitrous,purge"],
["twostep","Two-step","two-step|two step|2-step","A two-step is a second rev limiter, set lower than the real one, that you use only on the line. It holds rpm steady while you wait for the green.","It lets the engine sit at the rpm where boost or nitrous is ready, for a consistent launch.","launchretard,transbrake"],
["launchretard","Launch retard","launch retard|retarded timing|timing retard","On a two-step with launch retard, the ignition timing is pulled far back while holding rpm. The late burn heats the exhaust and builds boost on a turbo car without making much torque.","It spools the turbo on the line, at the cost of exhaust heat.","twostep,egt,boost"],
["transbrake","Trans-brake","trans-brake|trans brake|transbrake","A trans-brake is a transmission feature that locks the output so the car stays still in gear with the engine loaded against the converter, and releases at a button press.","The driver can hold rpm and boost at the line, and it gives the hardest, most consistent launch.","twostep,linelock,launchretard"],
["linelock","Line lock","line lock|line-lock","A line lock clamps the front brakes only, while the rear wheels spin free, so the driver can do a burnout to heat the slicks without moving the car.","Hot tyres grip better; the burnout is part of the launch in the game.","transbrake,sixty"],
["sixty","60 foot time","60 ft|60-foot|60 foot|sixty-foot","The elapsed time over the first 60 feet of the track. It is purely launch: grip, power at the line and driver, and it governs a large share of the final ET.","A tenth lost here is about a tenth to a tenth-and-a-half lost in the quarter mile.","et,holeshot,rt"],
["et","Elapsed time (ET)","=ET|elapsed time|quarter mile","Elapsed time is how long a pass takes from the car leaving the line to crossing the finish, measured at 1/8 or 1/4 mile.","It is the number the strip is judged on, and the one a drag team lives by.","trap,sixty,breakout"],
["trap","Trap speed","trap speed|=Trap","The speed measured through the last stretch before the finish line. Elapsed time depends on launch and traction; trap speed depends almost purely on power and aero.","If ET is slow but trap speed is high, the car has power but lost it at the line. The reverse means it cannot pull at the top.","et,sixty"],
["rt","Reaction time","reaction time|=RT","Reaction time is the time between the last bulb lighting and the car leaving the line. Zero is a perfect launch, and a negative one is a red light foul.","On the tree it can decide close races, and nothing the engine does will repair it.","holeshot,breakout"],
["holeshot","Holeshot","holeshot|hole shot","A holeshot is winning the race by leaving the line sooner, even though the other car is quicker over the full distance.","A good reaction time can beat an engine that is a tenth quicker.","rt,et"],
["breakout","Breakout","breakout|break out|broke out","In bracket racing, running quicker than the number you dialled in is a breakout and loses the race, unless the other car did something worse.","It is why consistency matters more than outright speed there.","dialin,package"],
["dialin","Dial-in","dial-in|dial in|dial-ins","A dial-in is the elapsed time you tell the timers you expect to run. A slower car gets a head start worth the difference between dial-ins.","It lets cars of very different speeds race fairly, so the winner is the one who gets closest to the number without going under.","breakout,package"],
["package","Race package","race package|your package","The package is the whole combination: engine, converter, tyres, gearing and weight. Bracket racers tune it to run the same time every pass.","Changing any one part changes everything else, which is why a repeatable setup beats a faster, jumpier one.","dialin,breakout"],
["sled","Pulling sled","pulling sled|sled","The sled is a trailer with a heavy box that slides forward along its length as it is dragged, so the load grows the farther the truck pulls. The winner goes farthest.","The sled pull tests drag a sled down 300 feet of track; it is the whole point of the Pulling class.","weightbox,pan,fullpull"],
["weightbox","Weight box","weight box|weightbox","On a pulling sled the weight box is the heavy block that rolls toward the front as the sled moves, shifting load onto the pan and making the pull harder.","It makes the sled harder the farther you go, so late in the pull torque and traction are all that matter.","sled,pan"],
["pan","Sled pan","sled pan|drag pan|the pan","The pan is the flat skid under the front of the sled. As the weight box moves forward, it presses the pan into the dirt, so friction rises to stop the truck.","The pan is why a pull always ends: the load rises until the engine, the tyres, or both give up.","sled,weightbox"],
["fullpull","Full pull","full pull|full-pull|full 300","A full pull is dragging the sled the full 300 ft length of the track. Anyone who does that goes to a pull-off.","In the game FULL marks a completed pull; stopping short ends in a distance in feet.","pulloff,sled"],
["pulloff","Pull-off","pull-off|pull off|pulloff","If more than one truck makes a full pull, the sled is made heavier and the tied trucks go again. The winner is whoever goes farthest.","Pull-offs reward the truck that does not break after several full-power efforts.","fullpull"],
["hitch","Hitch height","hitch height|hitch|drawbar","Where the sled is attached to the truck. A high hitch lifts the front end under load, taking weight off the steering axle and helping the rear tyres by weight transfer; too high, and the truck stands up.","It is one of the main chassis settings in the game's pull setup.","slip,sled"],
["slip","Tyre slip and sweet spot","slip sweet spot|sweet spot|tyre slip|wheel slip|slip band","Slip is how much faster the tyre turns than the truck moves. A little slip gives the most traction; too much spins and digs in. The sweet spot is the narrow band where pull is greatest.","Time spent in the band is shown on the pull sheet. Gearing and throttle control keep you in it.","hitch,sled"],
["sae","SAE J1349 correction","SAE J1349|SAE|correction factor|corrected hp|corrected power","SAE J1349 is a standard formula for correcting a power reading to a reference temperature and pressure (25 °C and 99 kPa dry air), so a dyno run on a hot day can be compared with a cold one.","The dyno reports raw and SAE-corrected power. Certification uses the corrected number.","densalt"],
["densalt","Density altitude","density altitude|air density","Density altitude is the height at which standard air has the same density as today's air. Heat, humidity and elevation all thin the air and raise it.","Thin air means less oxygen and less power for an engine without boost, which is why altitude, on the hill climb or a high dyno cell, punishes naturally aspirated engines.","sae,boost"],
["reliability","Reliability score","reliability","The shop's score for how much margin an engine has: how far every stress limit sits from what the engine actually does. It sets whether a build certifies and how likely it is to let go on race day.","Some team drivers ask for a minimum score, and a team engine's wear comes straight off it.","freshen,smoothness"],
["smoothness","Smoothness","smoothness","Smoothness is the score for how little the engine shakes and how even its torque is. It depends on cylinder count, layout, firing order and balance.","It shapes the sound and the vibration through the car; a race engine gives some of it up for power.","firing,crossplane"],
["freshen","Passes to freshen","passes to freshen|freshen-up|freshen up","Racing engines wear with every pass. 'Passes to freshen' is how many hard passes an engine can make before the teardown that replaces its parts.","A team engine wears every round and needs a freshen-up from the team's budget, which is a trade against power.","reliability,et"],
["torque","Torque and power","torque and horsepower|torque curve|power curve|torque peak","Torque is the twisting force the crank delivers; horsepower is torque times rpm, divided by a constant. An engine that holds torque to high rpm makes more power.","Diesels and trucks live on torque low down, and sports cars on horsepower high up. The dyno plots both.","bmep,ve"],
["dyno","Dynamometer","dyno|dynamometer|dyno cell","A dynamometer holds the engine against a brake and measures torque as the speed climbs. A pull is a full-throttle sweep through the rpm range.","Certification in career happens on the dyno, and the dyno's own capacity limits what you can certify.","sae,torque"],
["redline","Redline","redline|rev limit","The redline is the highest rpm the engine is set to run. Beyond it the valvetrain floats and piston speeds, rod loads and friction climb sharply.","It trades peak power rpm against the life and the valve float margin of the build.","valvefloat,pistonspeed"],
["turbine","Turbine inlet temperature","turbine temp|turbine inlet|turbine inlet temp|hot-side|hot side","The exhaust temperature at the turbine wheel. Wheels are cast iron, nickel alloys or ceramics, and each has a temperature past which it creeps and fails.","Hot-side material limits how hot the engine can run under boost.","egt,wastegate"],
["twostroke","Two-stroke","two-stroke|two-strokes|2-stroke","A two-stroke fires every cylinder on every turn of the crank. There are no intake and exhaust strokes: the piston itself uncovers ports in the cylinder wall near the bottom of its travel, the exhaust blows down, and fresh charge pushed up the transfer ports from the crankcase (or by a blower) sweeps the rest out.","Twice the power strokes and no valvetrain make it light and strong for its size; the price is the charge that escapes straight out of the exhaust, and a narrower band.","scavenge,pipe,premix"],
["scavenge","Scavenging, delivery and trapping","scavenging|delivery ratio|trapping efficiency|short-circuits|short-circuit|loop-scavenged|uniflow","Scavenging is clearing the burnt gas out of a two-stroke's cylinder with fresh charge. The delivery ratio is how much fresh charge is pushed through per swept volume; the trapping efficiency is the share of it still inside when the exhaust port closes. The rest short-circuits out of the exhaust.","Loop scavenging aims the charge away from the exhaust; uniflow (Detroit, Napier) sweeps it straight up the bore and out of valves at the top, which traps the most but needs a blower.","twostroke,pipe"],
["pipe","Expansion chamber","expansion chamber|expansion chambers|tuned pipe|on the pipe","A two-stroke exhaust built as a long diverging cone, a belly and a converging cone. The diverging cone sends back a suction wave that pulls the cylinder empty; the converging cone sends back a pressure wave that pushes escaping charge back in just before the port closes.","It only works at the rpm it is cut for, which is why a racing two-stroke 'comes on the pipe' with a hit. A hot pipe carries its waves faster, so lean running moves the tune up and rich running moves it down.","twostroke,scavenge"],
["premix","Premix","premix|premix ratio","Two-stroke oil mixed into the fuel, at ratios from about 20:1 to 100:1. On a crankcase-scavenged engine there is no oil in the crankcase; the bearings, rings and skirt are oiled by what the mixture leaves behind.","Rich ratios smoke and foul plugs; lean ones free up a little friction and then seize the piston. An oil-injection pump meters by load instead.","twostroke"],
["powervalve","Power valve","power valve|power valves|YPVS|RAVE","A guillotine or drum in a two-stroke's exhaust port that lowers the port roof at low rpm and lifts it on the pipe, so a racing port timing still pulls from low down.","It widens the band of a peaky two-stroke without giving up the top end.","pipe,twostroke"],
["washboard","Washboard","washboard|corrugations|corrugated","Washboard is a gravel road worn into ripples across the track, a hand-width to a metre apart, by traffic bouncing over it. At speed every ripple is a hit on every wheel, many times a second.","It is how the Jackpine test track breaks trucks on purpose: the ladder runs each lap faster over the same washboard until a damper cooks or a part gives up, and the break report says which.","bumpstop,damperfade,rebound"],
["bumpstop","Bump stop and bottoming","bump stop|bump stops|bottomed out|bottoming out|bottom out","The bump stop is the stiff cushion at the top of a wheel's travel. A wheel that uses all its travel lands on it; one that goes past it bottoms out, metal to metal.","Every bump-stop hit is a spike of load into the mounts, the frame and the underside, and a thunk you can hear. Longer stops, more spring or more preload keep a heavy truck off them; the trace shows each hit.","washboard,rebound,unsprung"],
["damperfade","Damper fade","damper fade|shock fade|faded damper","A damper turns the wheel's movement into heat in its oil. Over a long rough stretch the oil gets hotter than it can shed, thins out, and the damper stops damping: the wheel skips and the truck wallows. That is fade.","The hottest oil is on the live card and the break report. A bigger damper body holds more oil and sheds more heat, softer compression makes less heat, and a slower pace call gives it time to cool.","rebound,bypass,washboard"],
["rebound","Compression and rebound damping","rebound|compression damping|low-speed compression|high-speed compression","Compression damping slows the wheel going up into the truck; rebound damping slows it coming back down. Low-speed clicks set how the truck leans and pitches; high-speed clicks set how it takes sharp hits.","Too much compression slams every ripple into the frame and heats the oil; too little lets the wheel bottom. Too much rebound packs the wheel down over washboard; too little lets the truck bounce.","damperfade,bumpstop,bypass"],
["unsprung","Unsprung mass","unsprung mass|unsprung weight|unsprung","Unsprung mass is everything the springs don't carry: wheels, tyres, brakes, hubs and most of a solid axle. The lighter it is, the faster a wheel can follow the ground and come back down.","A heavy wheel or a solid axle hits harder and wears the mounts sooner. Independent suspension and light wheels let a truck run faster over washboard.","bumpstop,washboard"],
["bypass","Bypass damper","bypass shock|bypass shocks|bypass damper|bypass dampers","A bypass damper has tubes up its side that let oil skip round the piston in the middle of its travel, so it rides soft there and stiffens toward the ends.","It takes small ripples softly and still catches a big landing before the bump stop. Its larger body also carries more oil, so it fades later.","damperfade,rebound"],
["bivouac","Bivouac","bivouac|bivouacs|marathon bivouac","The bivouac is the night camp at the end of a raid day, where the crew works on the truck. The hours are short, so you pick which jobs get done. On a marathon night the crew may not touch it.","What isn't fixed tonight starts tomorrow worn. A cooked shock, a dented oil pan and a tired engine all want the same few hours.","roadbook,oilpan"],
["roadbook","Roadbook","roadbook|road book","The roadbook is the morning's notes for a stage: its length, the ground, the rough sections, the checkpoints, the weather on the way and, in winter, the lake ice.","Read it before you set the pace and the axles for the day: what kind of ground, how far between checkpoints, where it gets dark or icy.","pacecall,bivouac"],
["pacecall","Pace call","pace call|pace calls","You don't drive in a raid: a hired driver does, at the pace you call for each leg. Conserve spares the truck, Steady is the middle, Push is quicker and harder on everything.","You can change it at every checkpoint. Push while the truck is fresh and the ground smooth; conserve when the oil is hot or a part is worn.","roadbook,damperfade"],
["oilpan","Oil pan and skid plates","oil pan|oil pans|skid plates|full armour","The oil pan is the bowl under the engine that holds its oil, and on most trucks the lowest thing under the middle, so a rock that gets under the truck hits it first. Skid plates and full armour are steel underneath to take that hit instead.","A dented pan holds less oil, so the engine runs low between top-ups and wears faster every day it stays dented; a holed pan costs a lump of wear at once. Armour is heavy, which counts against the class's weight window.","bivouac,reliability"],
["studded","Studded tyres","studded tyres|studded tyre|studded","Studded tyres have small hard metal pins in the tread that bite into ice and packed snow.","On a winter raid a truck on plain tyres slides wide at a pace a studded one holds. Studs don't stop lake ice cracking: the morning's ice note says how thick it is.","pacecall,roadbook"],
];


const GL={on:true,re:null,ci:new Map(),cs:new Map(),cache:new Map(),mo:null,pop:null,pin:false,timer:0,roots:["tab-analysis","tab-market","testExtra","verdict","stressList","sheetBody","dynoHint"]};
const GL_BLK="p,li,.combo,.opt,.req,.stx,.verdict,.card,.buyer,.goal,.rec,.peak,.log > div,#tele > div,#notes > div,.lbl";
const GL_ESC=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&");
function glBuild(){const alts=new Set();GL.ci.clear();GL.cs.clear();
  GLOSSARY.forEach((g,i)=>g[2].split("|").forEach(a=>{const sens=a[0]==="=",w=sens?a.slice(1):a;if(!w)return;(sens?GL.cs:GL.ci).set(sens?w:w.toLowerCase(),i);alts.add(w);}));
  GL.re=new RegExp("(?<![\\p{L}\\p{N}_])(?:"+[...alts].sort((a,b)=>b.length-a.length).map(GL_ESC).join("|")+")(?![\\p{L}\\p{N}_])","giu");}
function glMatch(txt){let r=GL.cache.get(txt);if(r)return r;if(!GL.re)glBuild();r=[];GL.re.lastIndex=0;let m;
  while((m=GL.re.exec(txt))){let s=m.index;const w=m[0],i=GL.cs.has(w)?GL.cs.get(w):GL.ci.get(w.toLowerCase());if(i==null)continue;
    while(s<m.index+w.length&&!/[\p{L}\p{N}]/u.test(txt[s]))s++;r.push([s,m.index+w.length,i]);}
  if(GL.cache.size>5000)GL.cache.clear();GL.cache.set(txt,r);return r;}
function glScan(root){if(!GL.on||!root||!root.isConnected)return;
  if(root.nodeType===1&&root.closest("[data-nogl],#glPop,.glb,.kbd"))return;
  const bad=p=>{if(!p||p.closest(".gl,input,textarea,select,a,kbd,script,style,svg,canvas,[data-nogl],.glb,.kbd,h1,h2"))return true;const b=p.closest("button");return !!b&&!p.closest(".stx");};
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.length<3||n.__bar!==undefined||bad(n.parentElement)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const ns=[];let n;while((n=w.nextNode()))ns.push(n);if(!ns.length)return;
  const seen=new Map(),seenOf=b=>{let s=seen.get(b);if(!s){s=new Set();b.querySelectorAll(".gl").forEach(x=>s.add(+x.dataset.gi));seen.set(b,s);}return s;};
  for(const t of ns){const txt=t.nodeValue,ms=glMatch(txt);if(!ms.length||!t.parentNode)continue;const par=t.parentElement,blk=par.closest(".combo,.opt,.req,.buyer,.card,.goal,.rec,.verdict")||par.closest(GL_BLK)||par,sn=seenOf(blk);
    const use=ms.filter(m=>!sn.has(m[2])&&(sn.add(m[2]),true));if(!use.length)continue;
    const f=document.createDocumentFragment();let at=0;
    for(const [s,e,i] of use){if(s>at)f.appendChild(document.createTextNode(txt.slice(at,s)));const sp=document.createElement("span");sp.className="gl";sp.dataset.g=GLOSSARY[i][0];sp.dataset.gi=i;sp.tabIndex=0;sp.setAttribute("role","button");sp.setAttribute("aria-label",GLOSSARY[i][1]+": explain");sp.textContent=txt.slice(s,e);f.appendChild(sp);at=e;}
    if(at<txt.length)f.appendChild(document.createTextNode(txt.slice(at)));t.parentNode.replaceChild(f,t);}
  if(GL.mo)GL.mo.takeRecords();}
function glScanAll(){for(const id of GL.roots){const r=$(id);if(r)glScan(r);}}
function glUnwrap(){document.querySelectorAll(".gl").forEach(s=>s.replaceWith(document.createTextNode(s.textContent)));}
function glApply(){const on=!S||S.gloss!==false;document.querySelectorAll("#glSeg button").forEach(b=>b.classList.toggle("on",(b.dataset.gl==="1")===on));
  if(on===GL.on&&GL.mo){if(on)glScanAll();return;}GL.on=on;glPopClose();if(on){glScanAll();}else glUnwrap();}
let glQ=0;GL.q=new Set();
GL.mo=new MutationObserver(ms=>{if(!GL.on)return;for(const m of ms)for(const a of m.addedNodes){const e=a.nodeType===1?a:a.parentElement;if(e&&!e.closest(".gl"))GL.q.add(e);}
  if(GL.q.size&&!glQ)glQ=requestAnimationFrame(()=>{glQ=0;const q=[...GL.q];GL.q.clear();for(const e of q)glScan(e);});});
GL.roots.forEach(id=>{const r=$(id);if(r)GL.mo.observe(r,{childList:true,subtree:true});});

function glRel(g){return g[5].split(",").map(id=>GLOSSARY.find(x=>x[0]===id)).filter(Boolean);}
function glPopOpen(id,anchor,pin){const g=GLOSSARY.find(x=>x[0]===id);if(!g)return;const p=$("glPop");GL.pin=!!pin;GL.anchor=anchor;
  p.innerHTML=`<div class="gh"><b>${g[1]}</b><button class="gx" aria-label="Close">✕</button></div><p>${g[3]}</p><p class="gw"><em>Here</em> ${g[4]}</p><div class="grel">${glRel(g).slice(0,4).map(r=>`<button class="gchip" data-gj="${r[0]}">${r[1].replace(/ \(.*/,"")}</button>`).join("")}</div><button class="gmore" data-gb="${g[0]}">Open in the glossary ›</button>`;
  p.hidden=false;p.dataset.id=id;glPlace(anchor);}
function glPlace(a){const p=$("glPop");if(!a||!a.isConnected){glPopClose();return;}const app=$("app").getBoundingClientRect(),r=a.getClientRects()[0]||a.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;
  let left=Math.max(8,Math.min(app.width-w-8,r.left-app.left+r.width/2-w/2)),top=r.bottom-app.top+8;if(top+h>app.height-8)top=Math.max(8,r.top-app.top-h-8);
  if(deskOn()&&a.closest("#panel")){const pl=$("panel").getBoundingClientRect();left=Math.max(8,pl.left-app.left-w-12);top=Math.max(8,Math.min(app.height-h-8,r.top-app.top-8));}
  p.style.left=Math.round(left)+"px";p.style.top=Math.round(top)+"px";}
function glPopClose(){const p=$("glPop");if(!p)return;p.hidden=true;GL.pin=false;GL.anchor=null;clearTimeout(GL.timer);}
document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest(".gl,#glPop");if(!x)return;
  if(x.matches(".gl")){e.preventDefault();e.stopPropagation();const open=!$("glPop").hidden&&GL.anchor===x&&GL.pin;if(open)glPopClose();else glPopOpen(x.dataset.g,x,true);return;}
  const j=e.target.closest("[data-gj]"),b=e.target.closest("[data-gb]");
  if(e.target.closest(".gx")){glPopClose();return;}
  if(j){glPopOpen(j.dataset.gj,GL.anchor,true);return;}
  if(b){const id=b.dataset.gb;glPopClose();glBrowse(id);}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("glPop").hidden){glPopClose();e.stopImmediatePropagation();e.preventDefault();return;}
  if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("gl")){e.preventDefault();e.stopImmediatePropagation();glPopOpen(e.target.dataset.g,e.target,true);}},true);
document.addEventListener("pointerdown",e=>{if($("glPop").hidden)return;if(!e.target.closest(".gl,#glPop"))glPopClose();},true);
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const a=e.target.closest&&e.target.closest(".gl");clearTimeout(GL.timer);
  if(a){if(GL.pin&&GL.anchor!==a)return;if(!$("glPop").hidden&&GL.anchor===a)return;GL.timer=setTimeout(()=>glPopOpen(a.dataset.g,a,false),230);}});
document.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse"||GL.pin)return;const f=e.target.closest&&e.target.closest(".gl,#glPop");if(!f)return;const to=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".gl,#glPop");if(to)return;clearTimeout(GL.timer);GL.timer=setTimeout(glPopClose,260);});
$("panel").addEventListener("scroll",()=>{if(!$("glPop").hidden)glPopClose();},{passive:true});$("sheetBody").addEventListener("scroll",()=>{if(!$("glPop").hidden)glPopClose();},{passive:true});
window.addEventListener("resize",()=>{if(!$("glPop").hidden)glPlace(GL.anchor);});

function glRow(g,open){return `<div class="gle${open?" open":""}" id="gle-${g[0]}"><button class="glh" data-ge="${g[0]}" aria-expanded="${!!open}"><b>${g[1]}</b><span>${g[3].split(/(?<=\.)\s/)[0]}</span></button><div class="glx"><p>${g[3]}</p><p class="gw"><em>Here</em> ${g[4]}</p><div class="grel">${glRel(g).map(r=>`<button class="gchip" data-gt="${r[0]}">${r[1].replace(/ \(.*/,"")}</button>`).join("")}</div></div></div>`;}
function glList(q,open){const t=(q||"").toLowerCase().split(/\s+/).filter(Boolean);
  const hit=GLOSSARY.filter(g=>{const hay=(g[1]+" "+g[2].replace(/[=|]/g," ")+" "+g[3]).toLowerCase();return t.every(w=>hay.includes(w));}).sort((a,b)=>a[1].localeCompare(b[1]));
  $("glList").innerHTML=hit.map(g=>glRow(g,g[0]===open)).join("")||`<p class="hint">Nothing matches “${q.replace(/[<>&]/g,"")}”. Try a shorter word.</p>`;
  $("glCnt").textContent=hit.length===GLOSSARY.length?`${GLOSSARY.length} terms`:`${hit.length} of ${GLOSSARY.length} terms`;}
function glBrowse(open){if(open===undefined&&$("sheet").classList.contains("on")&&$("sheetBody").querySelector(".glb")){closeSheet();return;}
  glPopClose();$("sheetTitle").textContent="Glossary";
  $("sheetBody").innerHTML=`<div class="glb"><input type="search" id="glQ" placeholder="Search terms: lambda, boost, sled…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search the glossary"><div class="hint" id="glCnt"></div><div id="glList"></div></div>`;
  $("sheet").classList.add("on");$("scrim").classList.add("on");glList("",open);
  const q=$("glQ");q.addEventListener("input",()=>glList(q.value));q.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet();});
  if(open){const el=$("gle-"+open);if(el)requestAnimationFrame(()=>el.scrollIntoView({block:"start"}));}else if(deskOn())q.focus({preventScroll:true});}
$("sheetBody").addEventListener("click",e=>{const h=e.target.closest(".glb [data-ge]"),c=e.target.closest(".glb [data-gt]");
  if(h){const r=h.parentElement,on=!r.classList.contains("open");r.classList.toggle("open",on);h.setAttribute("aria-expanded",on);return;}
  if(c){const id=c.dataset.gt;$("glQ").value="";glList("",id);const el=$("gle-"+id);if(el)el.scrollIntoView({block:"start"});}});


const LESSONS=[
 {id:"diesel",name:"Diesel 101",sub:"compression, smoke limit, fuel system",preset:"c59_12v",env:{testType:"pull"},steps:[
  {tab:"build",sel:".strip",title:"No spark, just heat",text:"This is a 5.9 litre inline-six diesel. It has no spark plugs: it squeezes air until it is hot enough to light the fuel the instant it is sprayed in. Everything on these steps follows from that."},
  {tab:"build",sel:"#r-cr",up:1,lbl:1,title:"Compression ratio",text:"A diesel runs 14 to 24:1. Higher compression lights the fuel more easily and extracts more work, but it raises cylinder pressure and stress on the block."},
  {tab:"build",sel:"#r-lambda",up:1,lbl:1,title:"The smoke limit",text:"A diesel always runs with spare air. Lambda here is the full-load mixture: push it lower for more fuel and power, and the exhaust turns black."},
  {tab:"build",sel:'[data-k="dInj"]',up:1,lbl:1,title:"How the fuel arrives",text:"Rotary VE pump, inline P-pump, HEUI or common rail. Each trades cost and simplicity against pressure and control. Nozzle size caps how much fuel can go in."},
  {tab:"build",sel:"#r-timing",up:1,lbl:1,title:"Injection timing",text:"When the fuel is injected before top dead centre. Earlier is more peak pressure and a harder knock; later cuts pressure but raises smoke and exhaust heat."},
  {tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Air is power",text:"Fit a turbo and more fuel fits inside the smoke limit. Diesels spool early because they push full exhaust flow with no throttle, which is why they love boost."},
  {tab:"test",sel:"#rlRun",title:"Run it on the dyno",text:"Arm the dyno and pull. The torque curve of a diesel peaks low and is flat. Check the stress report afterwards: peak cylinder pressure and exhaust temperature are the first limits."},
  {tab:"analysis",sel:"#tele",title:"Read the telemetry",text:"Analysis shows cetane instead of octane, smoke, peak cylinder pressure and the temperatures. Cold sites need glow plugs and good cetane for the cold start."}]},
 {id:"nitrous",name:"Nitrous 101",sub:"kits, bottle, timing, the line",preset:"n2o632",env:{testType:"drag"},steps:[
  {tab:"build",sel:'[data-k="nitrous"]',up:1,lbl:1,title:"A bottle of oxygen",text:"Nitrous oxide splits in the cylinder and gives up extra oxygen, so more fuel burns. Dry kits add nitrous only, wet kits add their own fuel, direct port feeds every runner, and a progressive controller ramps the shot in, as on this 632 big-block."},
  {tab:"build",sel:'[data-info="fuel"]',up:1,title:"Octane matters more",text:"The extra oxygen makes the cylinder hotter and faster, so knock margin gets thin. High-octane or alcohol fuel protects pistons that a shot would otherwise melt."},
  {tab:"build",sel:"#r-timing",up:1,lbl:1,title:"Retard the timing",text:"Nitrous burns fast. Pull a few degrees of ignition timing back for a bigger shot. The Detonation margin test in the stress report shows whether you went far enough."},
  {tab:"build",sel:'[data-k="launchCtl"]',up:1,lbl:1,title:"Launch control",text:"A two-step holds rpm on the line, launch retard builds boost while holding it, and a trans-brake keeps the car still until you release. They are strip-only and add no power by themselves."},
  {tab:"events",sel:'#evHead',title:"Take it to the strip",text:"Events holds the strip, the sled, the salt, the road and the 24 Hours. Drag strip is the 1/4 mile. Your nitrous kit only arrives when the throttle is wide open, and it comes on at the point you choose below."},
  {tab:"events",sel:'#envBox [data-ek="n2oHeater"]',up:1,lbl:1,title:"Bottle pressure and purge",text:"The shot is jetted for about 950 psi, so a heater keeps passes the same. On the line, hold PURGE (or press P) until it spits white so the first spray is liquid."},
  {tab:"events",sel:"#runTest",title:"Stage and launch",text:"Stage the car and launch on the green. A strong launch counts for more than top-end power, and a shot that comes on too early only spins the tyres."},
  {tab:"events",sel:"#dynoHint",title:"Read the timing slip",text:"After a pass, the slip lists reaction time, 60 ft, the eighth and quarter mile ET with trap speed. If the 60 ft is slow but the trap speed is high, the power is there and the launch is the problem."}]},
 {id:"pulling",name:"Pulling 101",sub:"the sled, hitch, tyres and throttle",preset:"smoker26",env:{testType:"pull_sled"},steps:[
  {tab:"events",sel:'#evHead',title:"The sled pull",text:"Truck pull lives on the Events tab. A truck drags a sled down 300 feet of dirt. A heavy box slides forward as it goes, pressing the sled's pan into the track, so the load grows every foot. Farthest wins; a full pull gets a pull-off."},
  {tab:"events",sel:'#envBox [data-pk="pullCls"]',up:1,lbl:1,title:"Pick a class",text:"Each class has its own weight limit, tyres and rules. Your build has to be legal for the class, and the legal line is shown under each button."},
  {tab:"events",sel:'#envBox [data-pk="pullGear"]',up:1,lbl:1,title:"Choose a gear",text:"A tall gear carries speed into the heavy end of the track; a short one gives more pull but digs the tyres if you stay flat on it."},
  {tab:"events",sel:'#envBox [data-pk="pullTyre"]',up:1,lbl:1,title:"Tyres and slip",text:"Some slip is good: there is a sweet spot where the tyres pull hardest. Too little and the engine bogs, too much and the tyres dig a hole. The pull sheet reports the time you spent in that band."},
  {tab:"events",sel:"#er-pullHitch",up:0,wrap:".envgrid",title:"Hitch height and ballast",text:"Under Advanced. A higher hitch plants the rear tyres but lifts the nose. Past a point the front hops and grip goes with it. Weight on the front bracket holds the nose down; set back, it plants the rear instead. Tyre pressure trades bite for hop, and a throttle stop keeps a big engine from digging."},
  {tab:"build",sel:'[data-k="dNoz"]',up:1,lbl:1,title:"Fuel and sticks",text:"Pulling diesels live on large injector nozzles and compound turbos. The smoke limit is not a rule here; the limits are cylinder pressure, the head gasket and the pump."},
  {tab:"events",sel:"#runTest",title:"Hold the throttle",text:"Start the pull and hold the button (or Space) for throttle. Ease off when the tyres spin to stay in the sweet spot; the engine must keep pulling as the sled gets heavier."},
  {tab:"events",sel:"#dynoHint",title:"Read the pull sheet",text:"The sheet lists distance, setup, tyre slip and the reasons the pull ended. If the truck stopped bogged, you need torque or gear; if it spun, you need grip or less throttle."}]},
 
 {id:"bracket",name:"Bracket night 101",sub:"dial-in, breakouts, tyres, the tree",preset:"sbc350",env:{testType:"drag",dragFmt:"bracket",dragQuick:true},steps:[
  {tab:"events",sel:'#evHead',title:"Consistent beats quick",text:"Bracket racing is not won by the fastest car. Before the round you dial in the ET you expect. The slower dial leaves first, and the first car to the stripe wins, unless it ran quicker than its dial. That is a breakout, and it loses."},
  {tab:"events",sel:'#envBox [data-ek="dragFmt"]',up:1,lbl:1,title:"Three ways to race",text:"Test & tune is one pass. Eliminations is a heads-up ladder where a quick light beats a quick car. Bracket is the dial-in night. The Bracket night tile above skips the time trials and goes straight to round one, up to three rounds."},
  {tab:"events",sel:'#envBox [data-ek="tyre"]',up:1,lbl:1,title:"Grip is repeatability",text:"Street radial, drag radial or slick. A tyre that spins one pass in three gives you a different ET each round, and your dial is worthless. Pick the grip that lets the car do the same thing every time."},
  {tab:"events",sel:"#er-launchRpm",wrap:".env",title:"Launch rpm",text:"Where the clutch lets go. Too high and the tyres spin, too low and the engine bogs. You are chasing a number you can repeat, so find a launch rpm you can hit every pass."},
  {tab:"events",sel:'#envBox [data-ek="dragDrive"]',up:2,title:"You drive, or Auto",text:"Auto stages and leaves on the green with a sharp light, never red, and drives every pass of the night. Drive it yourself and you tap on the green of your own tree, because the slower dial leaves first."},
  {tab:"events",sel:"#er-mass",wrap:".env",title:"Weight",text:"Under Advanced, in Car. Car weight is the car with a typical 230 kg V8 in it; a heavier engine adds the difference and a lighter one saves it. Car weight and the rear weight split both change the ET. For a dial it matters less how light the car is than that it stays the same between rounds."},
  {tab:"events",sel:"#er-tyrePsi",wrap:".env",title:"Pressure and shocks",text:"Under Advanced, in Driveline. Tyre pressure and the shocks are what a tuner changes between rounds: soft shocks bite harder and lift the nose, firm ones keep it flat but may spin."},
  {tab:"events",sel:"#runTest",title:"Enter the night",text:"Tap to enter. Leave on the green of your own tree. A red light loses outright, and running quicker than your dial is a breakout. Entry is free in the sandbox."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the slip",text:"After each round the slip shows your ET against your dial, your rival's ET and dial, and who went through. Ran a hair over your dial is a good round. Ran under it, and you broke out and lost, however quick it was."}]},
 {id:"salt",name:"Salt flats 101",sub:"thin air, gearing, body, chutes",preset:"2jzgte",env:{testType:"salt"},steps:[
  {tab:"events",sel:'#evHead',title:"A mile at full speed",text:"Salt flats is a top-speed run. You roll to the line, push off, and hold the throttle while the clocks time one mile that starts well down the course. Salt grips about half as well as a prepped strip, so the wheels let go early."},
  {tab:"events",sel:"#envBox>p.hint",title:"Thin air costs power",text:"Bitterwater is high and warm, so the engine makes less than it did on the dyno. A boosted engine gets most of it back. A naturally aspirated one does not."},
  {tab:"events",sel:'#envBox [data-sk="saltBody"]',up:1,lbl:1,title:"Pick a body",text:"From the altered, with its street body and big radiator, to the streamliner with its wheels enclosed. Less drag is more top speed, but the streamliner is the twitchy one."},
  {tab:"events",sel:'#envBox [data-sk="saltCourse"]',up:1,lbl:1,title:"Short or long course",text:"The short course has a one-mile run-up and the long one four. A longer run-up gives the car more road to climb to its top speed before the clocks start."},
  {tab:"events",sel:"#er-saltTop",wrap:".env",title:"Top gear",text:"Under Advanced, in Gearing. This is the road speed at redline in top gear. Too short and you hit the limiter early. Too tall and the engine never reaches its power. The Suggest gearing button below it picks one for this engine and body."},
  {tab:"events",sel:'#envBox [data-sk="saltChute"]',up:1,lbl:1,title:"The parachute",text:"Under Advanced, in Body. With no chute the tech inspector caps you at 175 mph. A single chute is rated for 300, and a drogue plus main chute for 503. Fit what the speed you expect needs."},
  {tab:"events",sel:"#runTest",title:"Roll to the line",text:"Hold the button for the push, then keep holding for throttle. Let go to feather it if the wheels spin. The chute comes out after the timed mile."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the run",text:"The result shows your speed through the timed mile and how the run ended. If it topped out on the limiter, gear taller. If it was still climbing at the clocks, try the long course. If it spun, ease the throttle."}]},
 {id:"bog",name:"Mud bog 101",sub:"class, torque, gear, wheelspin",preset:"godzilla73",env:{testType:"bog"},steps:[
  {tab:"events",sel:'#evHead',title:"Through, or stuck",text:"Mud bog is a truck and a pit of mud. If you get through, the stopwatch scores the time. If you stick, the distance you reached is your score. The wheels have to keep turning."},
  {tab:"events",sel:'#envBox [data-bk="bogCls"]',up:1,lbl:1,title:"Pick a class",text:"Street 4×4, Modified or Open. Each is a different truck with its own tyres, drivetrain and weight, and the line under the buttons says what you have."},
  {tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Torque, not top speed",text:"The pit loads the wheels hard at low speed, so what counts is torque at low revs. Big displacement or boost holds the engine up in its band when the mud grabs the tyres."},
  {tab:"events",sel:'#envBox [data-bk="bogGear"]',up:1,lbl:1,title:"Choose a gear",text:"Under Advanced. A tall gear carries more speed into the mud but bogs sooner in the deep end. A short gear keeps the engine up in its band, and spins the wheels more easily."},
  {tab:"events",sel:'#envBox [data-bk="bogTyre"]',up:1,lbl:1,title:"Tyres",text:"Under Advanced. Lugs bite, then the clay packs into them and they stop biting. Sticky clay grabs a slow tyre and packs it solid, so speed through the pit keeps the lugs clean."},
  {tab:"events",sel:"#runTest",title:"Hold for throttle",text:"Carry speed off the run-up, then keep the wheels turning in the mud. A little wheelspin cleans the lugs, too much digs a hole. Hold the button (or Space) for throttle and let go to feather."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the run",text:"A run that stuck early needs a shorter gear or less wheelspin. A truck that dug a hole needed the throttle feathered. A clean run through is scored on time, so a taller gear is the next thing to try."}]},
 {id:"boat",name:"Boat drags 101",sub:"class, prop pitch, gear, trim",preset:"merc25",env:{testType:"boat"},steps:[
  {tab:"events",sel:'#evHead',title:"1,000 feet of river",text:"Boat drags are heads-up over a thousand feet of water. Wait for the green, then hold for throttle. The engine turns a prop, and a prop slips, so it behaves nothing like a car."},
  {tab:"events",sel:'#envBox [data-tk="boatCls"]',up:1,lbl:1,title:"Pick a class",text:"A stock outboard V-bottom, a jet boat with a pump instead of a prop, a blown Pro Eliminator or a Top Fuel hydro. The class sets the hull, the drive and the limit on the engine."},
  {tab:"events",sel:"#er-boatPitch",wrap:".env",title:"Prop pitch",text:"Under Advanced. Pitch is how far one turn of the prop would push the boat with no slip. More pitch is more top speed and more load, so the engine revs lower and the prop slips more off the line."},
  {tab:"events",sel:"#er-boatGear",wrap:".env",title:"Lower-unit gear",text:"Under Advanced. The gear in the lower unit turns engine revs into prop revs. It works against pitch: between them they decide where the engine sits in its rev range down the course."},
  {tab:"events",sel:"#er-boatTrim",wrap:".env",title:"Trim at the start",text:"Under Advanced. Trim in (negative) to get over the hump, then out once the hull is on the plane. Too far out and the boat porpoises, walks, or blows over."},
  {tab:"events",sel:"#runTest",title:"Wait for the green",text:"Enter the drags, wait for the green, then hold for throttle. If the prop blows out off the line, feather it. Trim in for the hump and out once the boat is planing."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the pass",text:"The result shows your time over the course. A lazy start with a strong finish usually means too much pitch for the launch. A quick start that stops pulling means too little. Change one thing and run again."}]},
 {id:"road",name:"Road test 101",sub:"tyres, circuit, chassis, final drive",preset:"k20a",env:{testType:"road"},steps:[
  {tab:"events",sel:'#evHead',title:"Your engine in a car",text:"The road test puts your engine into the chassis you pick. It measures 0–100, the quarter mile, 80–120 and top speed on a straight, then runs one flying lap of the circuit and plays it back."},
  {tab:"events",sel:'#envBox [data-rk="roadTyre"]',up:1,lbl:1,title:"Tyres",text:"Eco, street, sport and semi-slick. The number is the grip, so more of it means a quicker corner and a better launch. Sport is the stock fitment."},
  {tab:"events",sel:'#envBox [data-rk="roadTrk"]',up:1,lbl:1,title:"Pick a circuit",text:"Coulee Park is short and tight, Prairie Sky Raceway is long with 12 turns, and Grain Exchange is a walled downtown street circuit that rewards torque and brakes. The same car laps differently on each, and each keeps its own best."},
  {tab:"events",sel:'#envBox [data-rk="roadCh"]',up:1,lbl:1,title:"Pick the chassis",text:"Under Advanced, in Chassis. A 1,000 kg roadster, a front-drive hatch, a muscle car, a pickup. The line under it says what the engine adds and how the weight balances front to back."},
  {tab:"events",sel:"#er-suSt",wrap:".su-grid",title:"Setup",text:"Under Advanced, in Suspension. Stiffer at one end and that end loses grip first: a stiff front pushes wide, a stiff rear comes round. A steeper wing adds downforce, and top speed pays for it. The diff, brake bias, tyre pressure and ride height sit below: watch the lap time against stock as you slide them."},
  {tab:"events",sel:"#er-roadFinal",wrap:".env",title:"Final drive",text:"Under Advanced, in Drive & view. A shorter ratio pulls harder out of corners. A taller one runs out the straight. The line under the chassis shows where top gear lands against the power peak."},
  {tab:"events",sel:"#runTest",title:"Roll out",text:"Start the test. The straight-line runs happen first, then the lap. Space skips the lap playback if you only want the numbers."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the lap",text:"The straight-line numbers show whether the engine is strong. The lap shows whether the car can use it. A quick straight with a slow lap points at grip or balance, not power."}]},
 {id:"hill",name:"Cloudsplitter Peak 101",sub:"thin air, class, tyres, final drive",preset:"4g63",env:{testType:"hill"},steps:[
  {tab:"events",sel:'#evHead',title:"Up the mountain",text:"Cloudsplitter Peak is a 19.99 km hill climb with 156 turns. It runs from 2,862 m to 4,302 m, so the air gets steadily thinner as you climb and the engine gets weaker."},
  {tab:"events",sel:"#envBox>p.hint",title:"The power you lose",text:"This line shows what the engine makes at the shop, at the start line and on the summit. An atmospheric engine's power follows the air down. Boost holds more of it."},
  {tab:"events",sel:'#envBox [data-hk="hillCls"]',up:1,lbl:1,title:"Pick a class",text:"Open is a street car on street tyres with no aero. Time Attack adds semi-slicks and a wing. Cloudsplitter Peak Open and Unlimited allow slicks and big aero."},
  {tab:"events",sel:'#envBox [data-hk="hillTyre"]',up:1,lbl:1,title:"Tyres",text:"The tyres on offer depend on the class. Grip decides how hard you can push through the 156 turns. In You drive, dusty corners want a LIFT."},
  {tab:"events",sel:'#envBox [data-hk="hillCh"]',up:1,lbl:1,title:"Pick the car",text:"Under Advanced, in Car. A 1,000 kg roadster up to a 2,100 kg pickup, with rear, front or all-wheel drive. The line at the top of Setup updates with its weight and gearing."},
  {tab:"events",sel:"#er-hillFinal",wrap:".env",title:"Final drive",text:"Under Advanced, in Drive & view. A shorter ratio pulls harder out of the many slow corners. A taller one runs out of revs on the fast sections. The line at the top of Setup shows the speed it is geared for."},
  {tab:"events",sel:"#runTest",title:"To the line",text:"Start the climb. Auto reads the corner calls for you. In You drive, hold PUSH into grippy corners and LIFT into dusty ones. Too fast is a moment, or a trip through the gravel."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the climb",text:"The result shows your time for the climb. If the engine is weak up high, boost or a shorter gear helps. If you lose time in the corners, look at the tyres, the car and the suspension."}]},
 {id:"oval",name:"Dirt oval 101",sub:"class, one gear, tyres, grille",preset:"sbc350",env:{testType:"oval"},steps:[
  {tab:"events",sel:'#evHead',title:"Heat race, then feature",text:"The oval is a heat race and then the feature, on the clay 3/8 mile or the paved half-mile (pick the track first). Clay starts tacky and dries out slick as the laps pile up; pavement grips steadily and rewards gearing, top end and cooling. The rivals' lap times come from the same sim you drive."},
  {tab:"events",sel:'#envBox [data-ok="ovalCls"]',up:1,lbl:1,title:"Class by cubic inches",text:"Street Stock takes up to 360 ci, Late Model up to 430, and Open has no limit. Your engine's size decides which class it can enter."},
  {tab:"events",sel:"#er-ovalFinal",wrap:".env",title:"One gear",text:"Under Advanced, in Rear end. The car has no gearbox to speak of: engine speed is road speed times the rear end. The corner exit wants torque, not peak power. A taller ratio trades exit for the straight."},
  {tab:"events",sel:'#envBox [data-ok="ovalTyre"]',up:1,lbl:1,title:"Tyres and the track",text:"Soft tyres bite early and fade late. Hard ones last and bite less. The track dries out (or greases up) as the laps pile up, so match the tyre to how long the race is."},
  {tab:"events",sel:'#envBox [data-ok="ovalGrille"]',up:1,lbl:1,title:"Grille",text:"Under Advanced. An open grille cools best but adds drag and clogs with dirt. Taping it up is slippery on the straight, and the engine runs hot."},
  {tab:"events",sel:"#runTest",title:"Take the green",text:"Hold PUSH to attack and SAVE to cool the engine and the tyres. Space pushes. If the heat is already safe, save the engine for the feature."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the night",text:"The heat sets the feature grid, so a good heat gets you a good start. Watch the lap times fall off as the tyres fade and the track changes. That is when to SAVE."}]},
 {id:"race24",name:"24 Hours 101",sub:"circuit, engine mode, stints, tyres",preset:"gt3r",env:{testType:"race24",e24Drive:"you"},steps:[
  {tab:"events",sel:'#evHead',title:"A day and a night",text:"The 24 Hours puts your engine in the road-test car against twenty others in three classes. A full day and night runs in accelerated time. Pace matters, and so does making it to the end."},
  {tab:"events",sel:'#envBox [data-e24k="e24Trk"]',up:1,lbl:1,title:"Pick a circuit",text:"Coulee Park is a short-course 24. Prairie Sky Raceway is the 24 Hours itself, on a 4.48 km lap."},
  {tab:"events",sel:'#envBox [data-e24k="e24Mode"]',up:1,lbl:1,title:"Engine mode",text:"Push uses everything the engine has. Race short-shifts at 96% torque. Conserve cruises lean at 92%. Over a whole day, the gentler modes are how an engine lasts."},
  {tab:"events",sel:'#envBox [data-e24k="e24Stint"]',up:1,lbl:1,title:"Stint length",text:"How long a driver stays out between stops: to the fuel, 45, 60 or 90 minutes. Short stints are light, but every stop costs time in the pits."},
  {tab:"events",sel:'#envBox [data-e24k="e24Tyre"]',up:1,lbl:1,title:"Tyres",text:"Soft is 3.5% quicker and lasts 170 km. Medium is the base and lasts 270. Hard is 3.5% slower and lasts 420. The longer the stint, the more a hard tyre is worth."},
  {tab:"events",sel:'#envBox [data-e24k="e24Fuel"]',up:1,lbl:1,title:"Fuel at the stops",text:"Under Advanced. A full tank is 100 L and goes further. Just enough for the stint is lighter, so the car is quicker."},
  {tab:"events",sel:'#envBox [data-e24k="e24Chg"]',up:1,lbl:1,title:"Tyre changes",text:"Under Advanced. Fresh rubber at every stop, or a double stint that skips the change at every other stop and saves 22 seconds. It pays only if the tyre can last."},
  {tab:"events",sel:'#envBox [data-e24k="e24Drive"]',up:1,title:"The pit wall",text:"You call it, or hand the strategy to the crew chief. The chief picks the tyres, conserves behind the safety car and when nobody is close, and pushes only when the engine is safe. Tap any choice during the race to take over."},
  {tab:"events",sel:"#runTest",title:"Take the green",text:"Set the strategy, then start. Watch it at 1× or time-lapse to the next event."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the result",text:"The result ranks the car among the twenty. If it lost places in the night, look at the engine mode and the tyres. If the engine failed, back off the mode."}]},
 {id:"racenight",name:"Race night 101",sub:"heads-up ladder, the tree, launch, tyres",preset:"ls3",env:{testType:"drag",dragFmt:"elim"},steps:[
  {tab:"events",sel:'#evHead',title:"Heads-up is the quick car",text:"A race night on the strip. Heads-up eliminations is the simplest form of drag racing: both cars leave on the same green, and the first one to the stripe wins. No dial-in, no breakout. Quick helps, but a slow light throws it away."},
  {tab:"events",sel:'#envBox [data-ek="dragFmt"]',up:1,lbl:1,title:"Eliminations",text:"Two qualifying passes seed an eight-car ladder: quarter-final, semi, final. The rivals come from your own body class. One of them is the car to beat, and the rest are spread either side of what you run, so the ladder is only as hard as your qualifying number."},
  {tab:"events",sel:'#envBox [data-ek="tyre"]',up:1,lbl:1,title:"Grip first",text:"Street radial, drag radial or slick. A heads-up round is won in the first sixty feet: a tyre that spins on the launch gives the lane next to you a car length you will not get back."},
  {tab:"events",sel:"#er-launchRpm",wrap:".env",title:"Launch rpm",text:"Where the clutch lets go. Too high and the tyres spin, too low and the engine bogs off the line. Find the highest rpm the tyre will take and leave there every round."},
  {tab:"build",sel:'[data-k="launchCtl"]',up:1,lbl:1,title:"Two-step and transbrake",text:"In the Build tab, under Launch control. A two-step holds the engine at a set rpm on the line so every launch is the same, and a transbrake loads the driveline against the brake. With either fitted, the launch rpm comes from the two-step setting, which you can tune here or in the drag setup."},
  {tab:"events",sel:'#envBox [data-ek="dragDrive"]',up:2,title:"The tree",text:"Auto stages and leaves on the green with a good, human reaction time, every pass of the night. Drive it yourself and you tap on the green of your own tree. Leave before it and the light is red: an automatic loss, however quick the car is."},
  {tab:"events",sel:"#runTest",title:"Enter the night",text:"Tap to enter. Qualify, then take each round as it comes. A car in the other lane can break on the line or go red, and so can you. Entry is free in the sandbox; a career night costs an entry fee and pays out by the round."},
  {tab:"events",sel:"#dynoHint,#verdict",title:"Read the ladder",text:"The slip shows your reaction time and ET against the rival's, and who went through. Lost on a holeshot: your light was slow, so work on the launch. Lost on ET: the car is slow, so it is back to the Build tab. Wins pay cash and rep, and the brands notice race nights."}]},
 {id:"raid",name:"Rally raid 101",sub:"class, the truck, the axles, the ladder",preset:"godzilla73",env:{testType:"raid",raidMode:"track"},steps:[
  {tab:"events",sel:'#evHead',title:"Break it on purpose",text:"The Jackpine 500 builds a rally-raid truck round your engine and runs it over the test track's washboard. Each lap is quicker than the last until something gives, and the break report says what and why."},
  {tab:"events",sel:'#envBox [data-rdk="cls"]',up:1,lbl:1,title:"Pick a class",text:"Side-by-side, light 4x4 or heavy truck. Each class has a weight window: your engine plus the truck has to land inside it, so a big iron V8 may want a lighter frame, and a small engine may need armour."},
  {tab:"events",sel:'#envBox details[data-rdslot="dampers"]',title:"The parts",text:"Every part of the chassis is a choice. Dampers matter most here: a bigger body holds more oil and fades later. Bump stops, tyres and wheels decide how hard each hit lands."},
  {tab:"events",sel:'#envBox details[data-rdend="front"]',title:"Set up each axle",text:"Spring rate, preload, bump stop length, tyre pressure and the damper clicks, front and rear. A heavy engine up front wants more spring and longer stops; washboard wants softer high-speed compression."},
  {tab:"events",sel:'#envBox [data-rdk="fuel"]',up:1,lbl:1,title:"Fuel and spares",text:"Fuel and the tool box weigh too, and where the tools sit moves the balance. A full tank for a long raid day, less for the test track."},
  {tab:"events",sel:"#runTest",title:"Run the ladder",text:"The driver runs the washboard faster each lap. Watch the hottest oil on the live card: once it crosses the red line, fade is close. Every thunk is a corner on its bump stop. Skip jumps to the end and replays the break."},
  {tab:"events",sel:"#verdict",title:"Read the break report",text:"The report names the part, the corner and the lap, draws the trace that crossed its limit, and gives a fix button that jumps to the setting or the part. Change one thing and run it again."},
  {tab:"events",sel:'#envBox [data-rdk="mode"]',up:1,title:"Then the raids",text:"Raids swaps the test track for raids of several days: long stages, a pace call at each checkpoint, the bivouac at night and damage that carries over. In a career a raid takes the week."}]},
 {id:"analysis",name:"Analysis 101",sub:"stress report, telemetry, combos, notes, records",preset:"k20a",env:{testType:"pull"},steps:[
  {tab:"test",sel:"#rlRun",title:"Pull first",text:"Everything in Analysis reads from the last dyno pull, so arm the dyno and pull. Below the curve, the Stress report lists every check the engine passed or failed: compressor flow, fuel delivery, detonation margin, crown strength, bearing load. Tap a line for the physics behind it."},
  {tab:"analysis",sel:"#combos",up:1,title:"Material and combo interactions",text:"Parts do not act alone. A forged piston with loose clearance, an aluminium head on an iron block, a long rod on a short stroke: each pairing has a note here on what it gains and what it costs. The count on the heading is how many are active in this build."},
  {tab:"analysis",sel:"#teleFold",title:"Telemetry",text:"The last pull, line by line: the power band, peak cylinder pressure, piston crown temperature, peak exhaust temperature, crankcase and air box pressure, seizure margin, idle, dry weight and unit cost. When a stress check fails, this is where you see by how much."},
  {tab:"analysis",sel:"#notes",up:1,title:"Engineer's notes",text:"Plain-language advice from the shop's engineer on this build: what is holding the power back, what will break first, and what one change would do the most. Read these before buying parts."},
  {tab:"analysis",sel:"#recBox",up:1,title:"Records",text:"Your best dyno numbers and your best runs at every event, kept per class. The trophy room button opens the full list. A new record here is also what the brands and the local paper notice."},
  {tab:"analysis",sel:"#achFold",title:"Achievements",text:"Milestones across building, racing, team seasons and the career, grouped by area. Each one says what it wants. The ones for the salt, the oval and the road course are the hardest to reach."}]},
 {id:"swap",name:"Engine swap 101",sub:"pick a car, the fit report, fixes, where it runs",preset:"coyote",env:{testType:"road",swapV:"miata"},steps:[
  {tab:"build",sel:"#swapAcc",title:"Put the engine in a car",text:"The Swap section fits your engine into a car of your choosing instead of the event's stock car. A five-litre V8 in a Miata is the classic swap, and this lesson starts there."},
  {tab:"build",sel:"#swapBody",title:"Groups and cars",text:"Cars come in groups: muscle, compact and light, trucks, heavy iron and the oddballs. In the sandbox every car is yours; in the career you buy one, and the car comes with you from engine to engine."},
  {tab:"build",sel:"#swapBody",title:"The fit report",text:"Length, width, height, mass, radiator and driveline rating of the car against the engine. A red line is a problem: too long for the bay, too heavy on the nose, a driveline that will not take the torque. Each one lists the fix and what it costs, from a tunnel notch to a stronger axle. A swap that does not fit still runs, but badly."},
  {tab:"build",sel:"#swapBody",title:"What the swap predicts",text:"Below the report: 0 to 100, the quarter mile, top speed and power to weight for this engine in this car, from the same physics as the events. Compare it with the stock event car before you commit money to fixes."},
  {tab:"events",sel:'#evHead',title:"Where it runs",text:"A swapped car runs the strip and race nights, the salt, the road course, the hill and the 24 Hours. The sled pull and the bog keep their class trucks, and boats stay boats. Pick the road course and run it to see the swap in a result."},
  {tab:"events",sel:"#runTest",title:"Run it",text:"The result is the swapped car's, and the verdict says if the driveline survived. A broken driveline is the fix report telling you what it already told you."}]},
 {id:"boost",name:"Turbos and blowers 101",sub:"aspiration, sizing, boost, cooling, fuel",preset:"2jzgte",env:{testType:"pull"},steps:[
  {tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Ways to force air in",text:"A single turbo, twin turbos, a Roots blower, a centrifugal, a twin-screw, or a turbo and blower compounded. Turbos run on exhaust energy and spool late; blowers are belt-driven, instant and cost power to turn. This 2JZ runs a pair of parallel turbos."},
  {tab:"build",sel:'[data-k="turboSize"]',up:1,lbl:1,title:"Sizing",text:"A small turbo spools early and runs out of flow up top; a large one makes the big number and does nothing below 4,000 rpm. The stress report's Compressor flow line tells you when the turbo has run out of map."},
  {tab:"build",sel:"#r-boost",up:1,lbl:1,title:"Boost",text:"Pressure above atmospheric, in bar. More boost is more air, more power and more heat and cylinder pressure, all at once. Every half bar wants more fuel, a stronger bottom end and a colder charge."},
  {tab:"build",sel:'[data-k="ic"]',up:1,lbl:1,title:"Cool the charge",text:"Compressed air is hot air. An air-to-air core, a water-to-air core, an ice tank for the strip, a race water-to-air, water-methanol injection, or staged water that also cools the exhaust. A colder charge is denser and further from detonation, so the intercooler decides how much boost the fuel can stand."},
  {tab:"build",sel:'[data-info="fuel"]',up:1,title:"Fuel and octane",text:"Boost raises cylinder pressure, and pressure is what makes the charge knock. Pump fuel runs out of octane around a bar; E85, race fuel and methanol take more boost before they detonate. The Detonation margin line in the stress report is the number to watch."},
  {tab:"build",sel:"#r-lambda",up:1,lbl:1,title:"Mixture under boost",text:"Boosted engines run rich at full load, around 0.80 to 0.85 lambda, because the extra fuel cools the chamber. Lean it out for power and the detonation margin goes first, then the pistons."},
  {tab:"build",sel:'[data-k="injectors"]',up:1,lbl:1,title:"Feed it",text:"Injectors and the pump have to supply the fuel the boost demands. Past about 90% injector duty the engine leans out at the top of the pull, which is where it is hottest. The Fuel delivery line in the stress report says how much is in hand."},
  {tab:"test",sel:"#rlRun",title:"Pull and read the stress report",text:"Arm the dyno and pull. Then read Compressor flow, Fuel delivery and Detonation margin together: a boosted engine is limited by whichever of the three runs out first."}]},
 {id:"rotary",name:"Rotaries 101",sub:"rotor, eccentricity, ports, seals, housings",preset:"13b_fc",env:{testType:"pull"},steps:[
  {tab:"build",sel:".strip",title:"No pistons",text:"This is a 13B, a two-rotor Wankel. A triangular rotor turns inside a figure-eight housing and each face does intake, compression, power and exhaust in turn. Three power pulses per rotor turn, no valves, and it revs like nothing with pistons."},
  {tab:"build",sel:"#r-bore",up:1,lbl:1,title:"Rotor width",text:"Where a piston engine has bore and stroke, a rotary has rotor width B and generating radius R. Width is the depth of the housing: wider rotors are more displacement per face and heavier."},
  {tab:"build",sel:"#r-ecc",up:1,lbl:1,title:"Eccentricity",text:"How far the rotor centre is offset from the shaft. Together with the radius it sets the chamber volume and the shape of the housing. More eccentricity is more displacement and more seal load at the apex."},
  {tab:"build",sel:'[data-k="rotPort"]',up:1,lbl:1,title:"Porting",text:"Side ports idle and make torque; street and bridge ports open earlier and flow more; a peripheral port is a race engine that barely idles. Porting is the rotary's camshaft."},
  {tab:"build",sel:'[data-k="apexSeal"]',up:1,lbl:1,title:"Apex seals",text:"The three seals at the rotor tips are the rotary's weak point. Stock three-piece, two-piece, ceramic or billet: harder seals take boost and rpm and cost more, and a broken one takes the housing with it."},
  {tab:"build",sel:'[data-k="rotHousing"]',up:1,lbl:1,title:"Housing surface",text:"The seals run on the housing's inner surface. Chrome is stock, nikasil is tougher and ceramic is tougher again. Match the housing to the seals and the rpm you plan to use."},
  {tab:"build",sel:'[data-k="oilMeter"]',up:1,lbl:1,title:"Oil for the seals",text:"The apex seals need oil in the chamber. The stock metering pump, an electronic pump, premix in the fuel, or the pump plus premix. More oil is more seal life and more smoke."},
  {tab:"build",sel:"#r-redline",up:1,lbl:1,title:"Redline",text:"No valves to float, so a rotary's limit is seal speed and housing heat. The port timing decides where the power lives; set the redline a little past it."},
  {tab:"test",sel:"#rlRun",title:"Pull it",text:"Arm the dyno and pull. The curve is flat and the number is low for the displacement, which is normal: a rotary makes its power with rpm. Check the seal and housing lines in the stress report."}]},
 {id:"twostroke",name:"Two-strokes 101",sub:"scavenging, ports, power valve, the pipe",preset:"ktm250sx",env:{testType:"pull"},steps:[
  {tab:"build",sel:'[data-k="cycle"]',up:1,lbl:1,title:"Every revolution fires",text:"This is a 250 cc motocross single. A two-stroke fires every turn of the crank, with no valves: the piston uncovers ports in the cylinder wall, and the crankcase pumps the next charge in. Twice the firing of a four-stroke from the same displacement, if the ports and the pipe agree."},
  {tab:"build",sel:'[data-k="scav"]',up:1,lbl:1,title:"Scavenging",text:"How the fresh charge pushes the spent one out. Loop scavenging is the modern norm; cross scavenging is old and simple; uniflow is a diesel's trick with exhaust valves in the head."},
  {tab:"build",sel:"#r-ePort",up:1,lbl:1,title:"Exhaust port",text:"The exhaust port timing in degrees of crank. A higher port opens earlier and flows more up top, and loses the bottom. This is the two-stroke's cam."},
  {tab:"build",sel:"#r-tPort",up:1,lbl:1,title:"Transfer ports",text:"The transfers bring the charge up from the crankcase. They open after the exhaust and must close before it, so the two timings work together: transfers too close to the exhaust and the fresh charge goes straight out the pipe."},
  {tab:"build",sel:'[data-k="pv"]',up:1,lbl:1,title:"Power valve",text:"A valve that lowers the exhaust port at low rpm and raises it at high rpm, so the engine has both a bottom end and a top. Without it, you choose one."},
  {tab:"build",sel:'[data-k="induct"]',up:1,lbl:1,title:"Induction",text:"Piston-port is the simplest; reeds stop the charge blowing back out of the carburettor; a disc valve times the intake exactly; a blower feeds a big uniflow diesel."},
  {tab:"build",sel:'[data-k="xpipe"]',up:1,lbl:1,title:"The expansion chamber",text:"A two-stroke's exhaust is part of the engine. The pipe's diverging cone pulls the charge out, and the reflected wave from the converging cone stuffs the escaping charge back in before the port closes. A straight pipe or a muffler gives that up."},
  {tab:"build",sel:"#r-pipeRpm",up:1,lbl:1,title:"Tune the pipe",text:"The rpm where the pipe's return wave lands on time. Above and below it the pipe works against you, which is why a two-stroke comes on the pipe so suddenly. Tune it near the exhaust port's power peak."},
  {tab:"build",sel:'[data-k="lube"]',up:1,lbl:1,title:"Oil",text:"No sump: the crankcase is the pump. Premix oil in the fuel at a ratio, or an injection pump that meters it. Lean premix wears the bearings; rich premix smokes and fouls plugs."},
  {tab:"build",sel:"#r-cr",up:1,lbl:1,title:"Trapped compression",text:"Compression only starts once the exhaust port closes, so the trapped ratio is what the engine sees. It is lower than a four-stroke's number for the same chamber."},
  {tab:"test",sel:"#rlRun",title:"Pull it",text:"Arm the dyno and pull. Look for the step in the curve where the pipe comes in and how narrow the band above it is. Lowering the exhaust port or retuning the pipe widens it at the cost of the peak."}]}
];
let LS=null;
const LS_WALK=["#modeBox button","#replayTour","#resetGame","#foreclose [data-restart]","#slots button","#importSave","#exportSave","#bkFileSave","#bkFileLoad"].join(",");
function lsEl(st){const all=document.querySelectorAll(st.sel);let el=[...all].find(e=>e.offsetParent)||all[0];if(!el)return null;if(st.wrap)el=el.closest(st.wrap)||el;for(let i=0;i<(st.up||0)&&el.parentElement;i++)el=el.parentElement;return el;}
function lsRect(st){const el=lsEl(st);if(!el||!el.offsetParent&&getComputedStyle(el).position!=="fixed")return null;let r=el.getBoundingClientRect();
  if(st.lbl&&el.previousElementSibling&&el.previousElementSibling.classList.contains("lbl")){const a=el.previousElementSibling.getBoundingClientRect();r={left:Math.min(a.left,r.left),right:Math.max(a.right,r.right),top:a.top,bottom:r.bottom,width:0,height:0};r.width=r.right-r.left;r.height=r.bottom-r.top;}
  return r.width&&r.height?r:null;}
function lsPlace(){if(!LS)return;const st=LS.L.steps[LS.i];if(!st)return;const app=$("app").getBoundingClientRect(),spot=$("lesSpot"),box=$("lesBox"),tabT=tabsTop()-app.top;let r=lsRect(st);
  if(r){const pr=$("panel").getBoundingClientRect(),fixed=st.sel==="#dragBtn"||st.sel==="#pullBtn"||!$("panel").contains(lsEl(st));const top=fixed?r.top:Math.max(r.top,pr.top),bot=fixed?r.bottom:Math.min(r.bottom,app.top+tabT);r=bot-top>=Math.min(28,r.height*0.5)?{left:r.left,width:r.width,top,bottom:bot,height:bot-top}:null;}
  const boxH=box.offsetHeight||150;
  if(r){spot.style.display="";spot.style.left=(r.left-app.left-6)+"px";spot.style.top=(r.top-app.top-6)+"px";spot.style.width=(r.width+12)+"px";spot.style.height=(r.height+12)+"px";
    const below=r.bottom-app.top+14,above=r.top-app.top-14-boxH;const top=below+boxH<tabT-8?below:above>=8?above:null;
    if(top!=null){box.style.top=top+"px";box.style.bottom="auto";}else{box.style.top="auto";box.style.bottom=(app.height-tabT+10)+"px";}}
  else{spot.style.display="none";box.style.top="auto";box.style.bottom=(app.height-tabT+10)+"px";}
  deskBox(box,r);}
function lsShow(i){if(!LS)return;LS.i=i;const L=LS.L,st=L.steps[i];if(!st){lsEnd(false);return;}glPopClose();
  if((st.tab==="test"||st.tab==="events")&&S.env.testType!==L.env.testType&&!testing)pickTest(L.env.testType);
  if(st.tab==="events"&&trackEvt(S.env.testType))evhubSet(evCur());
  if(curTab!==st.tab)showTab(st.tab);
  accReveal(document.querySelector(st.sel));anaReveal(document.querySelector(st.sel));if(st.sel.startsWith("#swap")&&typeof swapRender==="function")swapRender();
  const last=i===L.steps.length-1;
  $("lesStep").textContent=`${L.name} · ${i+1} of ${L.steps.length}`;$("lesTitle").textContent=st.title;$("lesText").textContent=st.text;
  $("lesSkip").style.display=last?"none":"";$("lesKeep").style.display=last?"":"none";$("lesNext").textContent=last?"Back to my engine":"Next";
  glScan($("lesText"));
  const t2=lsEl(st)||document.querySelector(st.sel);if(t2&&$("panel").contains(t2)&&st.sel.charAt(0)!=="."){setTimeout(()=>{if(!LS||LS.i!==i)return;const pr=$("panel").getBoundingClientRect(),tr=(lsRect(st)||t2.getBoundingClientRect());$("panel").scrollTop+=(tr.top-pr.top)-pr.height*0.32;lsPlace();setTimeout(lsPlace,380);setTimeout(lsPlace,700);},60);}
  requestAnimationFrame(()=>requestAnimationFrame(lsPlace));}
function lsAsk(id){const L=LESSONS.find(x=>x.id===id);if(!L||LS)return;const car=career();
  $("sheetTitle").textContent=L.name;
  $("sheetBody").innerHTML=`<p class="hint" style="margin-top:0">${L.name} runs in the test cell on a scratch engine${car?", so you will switch out of Career for a few minutes. Your shop, cash and team are not touched":""}. Your current build is saved first and put back when you finish or skip${car?" and you return to Career":""}. You can also keep the lesson's engine at the end.</p><div class="row" style="margin-top:12px"><button class="btn sm ghost" id="lesCancel" style="flex:1">Not now</button><button class="btn pri" id="lesGo" style="flex:2">Start ${L.name}</button></div>`;
  $("sheet").classList.add("on");$("scrim").classList.add("on");
  $("lesCancel").addEventListener("click",closeSheet);$("lesGo").addEventListener("click",()=>{closeSheet();lsStart(id);});}
function lsMenu(){$("sheetTitle").textContent="Lessons";
  $("sheetBody").innerHTML=`<p class="hint" style="margin-top:0">Short guided tours of the real controls. Each runs on a scratch engine and puts your own build back when it ends. Skip any time.</p>`+LESSONS.map(L=>`<div class="opt les"><div class="lsx"><div class="oh"><b>${L.name}</b><span class="tag">${L.steps.length} steps</span></div><p>${L.sub}</p></div><button class="btn sm pri" data-les="${L.id}">${S.lessonsDone&&S.lessonsDone[L.id]?"Replay":"Start"}</button></div>`).join("");
  $("sheet").classList.add("on");$("scrim").classList.add("on");}
function lsStart(id){if(LS||(typeof ff!=="undefined"&&ff))return;if(testing){toast("Let the dyno finish first");return;}
  const L=LESSONS.find(x=>x.id===id),p=PRESETS.find(x=>x.id===L.preset);if(!L||!p)return;closeSheet();if(tourStep>=0){tourStep=-1;$("tour").hidden=true;}
  LS={L,i:0,to:S.mode||"sandbox",back:{picks:[S.evPick,S.testPick],evTab:S.evTab,advSec:S.advSec,cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name,last:S.last,tab:curTab,idle:run.idle,sound:S.sound,tabs:Object.assign({},tabScroll,{[curTab]:$("panel").scrollTop})}};tabScroll.build=0;
  S.cfg=Object.assign({},SIM.DEFAULT_CFG,p.cfg,L.cfg||{});S.env=Object.assign({},SIM.DEFAULT_ENV,L.env);S.profileId=p.soundProfile;S.name=p.name;S.last=null;curTab="build";resetBase();
  if(S.mode!=="sandbox"){S.mode="sandbox";boot();}else{afterCfgChange(true);hud();showTab("build");}
  $("les").hidden=false;lsShow(0);}
function lsEnd(keep){if(!LS)return;if(testing){toast("Let the dyno finish first");return;}const f=LS;LS=null;$("les").hidden=true;const b=f.back;
  if(f.i>=f.L.steps.length-1){S.lessonsDone=Object.assign({},S.lessonsDone,{[f.L.id]:true});}
  const mine={cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name};
  run.idle=b.idle;$("idleBtn").classList.toggle("on",run.idle);
  if(b.picks){S.evPick=b.picks[0];S.testPick=b.picks[1];}
  if(!keep){S.evTab=b.evTab;S.advSec=b.advSec;}
  Object.assign(S,keep?{cfg:mine.cfg,env:mine.env,profileId:mine.profileId,name:mine.name,last:null}:{cfg:b.cfg,env:b.env,profileId:b.profileId,name:b.name,last:b.last},{mode:f.to});curTab=keep?"build":b.tab;
  let note=keep?"Kept the lesson engine":"Your build is back";
  if(career()&&presetLocked(S.cfg)){S.cfg=b.cfg;S.env=b.env;S.profileId=b.profileId;S.name=b.name;S.last=b.last;note=keep?"Career bay can't fit that engine yet. Your own build is back":note;keep=false;curTab=b.tab;}
  if(S.sound!==b.sound){S.sound=b.sound;$("sndBtn").classList.toggle("on",S.sound);if(!S.sound)ENGINE_SOUND.stop();}
  resetBase();save();boot();if(!keep){Object.assign(tabScroll,b.tabs);$("panel").scrollTop=b.tabs[curTab]||0;}toast(note);}
function lsSafeSave(){if(!LS)return;const keep={mode:S.mode,cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name,last:S.last,sound:S.sound},b=LS.back;
  Object.assign(S,{mode:LS.to,cfg:b.cfg,env:b.env,profileId:b.profileId,name:b.name,last:b.last,sound:b.sound});save();Object.assign(S,keep);}
$("lesNext").addEventListener("click",()=>{if(!LS)return;if(LS.i>=LS.L.steps.length-1)lsEnd(false);else lsShow(LS.i+1);});
$("lesSkip").addEventListener("click",()=>lsEnd(false));$("lesKeep").addEventListener("click",()=>lsEnd(true));
$("sheetBody").addEventListener("click",e=>{const b=e.target.closest("[data-les]");if(b)lsAsk(b.dataset.les);});
[$("panel"),$("setPane")].forEach(el=>el.addEventListener("click",e=>{if(!LS)return;const b=e.target.closest(LS_WALK);if(!b)return;if(testing){e.stopPropagation();toast("Let the dyno finish first");return;}lsEnd(false);},true));
document.addEventListener("visibilitychange",()=>{if(document.hidden)lsSafeSave();});window.addEventListener("pagehide",lsSafeSave);
window.addEventListener("resize",()=>{if(LS)lsPlace();});$("panel").addEventListener("scroll",()=>{if(LS)lsPlace();},{passive:true});
;window.__pewLate=1;
//# sourceURL=app-late.js
