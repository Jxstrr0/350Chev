/* ===================== THE TACH =====================
   One round rev counter for the whole game: it comes up over the 3D view while something is being run (a dyno pull, a pass, a lap) and
   goes away with it. It lives in #rpmbox, which every run already shows and hides, and it is the one instrument that looks the same at
   every venue. The dial is drawn once per redline (tachFace); after that a frame only turns the needle (#tachN, its own element, so the dial isn't painted again), and only when it has moved.
   The numbers are thousands of rpm, the thick arc is past the redline, and the rim lights from 96% of it, like a shift light. */
const TACH={red:0,max:0,a:null,box:null,on:null,txt:"",at:0,SWEEP:240,FROM:-120,MOVE:.4,LIGHT:.96};   // degrees, clockwise from the top; MOVE: the smallest turn worth drawing
const tachAng=rpm=>TACH.FROM+Math.max(0,Math.min(1.02,rpm/TACH.max))*TACH.SWEEP;
function tachFace(red){TACH.red=red;const step=red>9500?2000:1000,max=TACH.max=Math.ceil((red+400)/step)*step;
  const P=(deg,r)=>{const a=(deg-90)*Math.PI/180;return (60+r*Math.cos(a)).toFixed(2)+" "+(60+r*Math.sin(a)).toFixed(2);};
  const arc=(a,b,r)=>`M${P(a,r)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${P(b,r)}`;
  let t="",m="",n="";for(let v=0;v<=max;v+=step/4){const a=tachAng(v),big=v%step===0;if(big){t+=`M${P(a,53)}L${P(a,45)}`;const [x,y]=P(a,36).split(" ");n+=`<text x="${x}" y="${y}">${v/1000}</text>`;}else m+=`M${P(a,53)}L${P(a,49.5)}`;}
  $("tach").innerHTML=`<circle class="tf" cx="60" cy="60" r="58"/><path class="tr" d="${arc(tachAng(red),tachAng(max),50.5)}"/><path class="tm" d="${m}"/><path class="tt" d="${t}"/>${n}<circle class="th" cx="60" cy="60" r="5"/>`;
  TACH.a=null;}
function tachTick(rpm){const b=TACH.box||(TACH.box=$("rpmbox")),on=b.style.display==="block";
  if(on!==TACH.on){TACH.on=on;document.documentElement.classList.toggle("revs",on);}   // html.revs: the HUD's buttons make room for it (ui-steel.css)
  if(!on||!S)return;if(S.cfg.redline!==TACH.red)tachFace(S.cfg.redline);
  const a=tachAng(rpm);if(TACH.a===null||Math.abs(a-TACH.a)>TACH.MOVE){TACH.a=a;$("tachN").style.transform=`rotate(${a.toFixed(1)}deg)`;}
  b.classList.toggle("lit",rpm>TACH.red*TACH.LIGHT);}
/* the figure in the dial, called by every run's frame loop: written about ten times a second, and only when it changed. label: words in its place (the endurance cell's hours) */
function tachNum(rpm,label){const now=performance.now(),t=label||String(Math.round(rpm/10)*10);if(t===TACH.txt||(!label&&now-TACH.at<90))return;TACH.txt=t;TACH.at=now;$("rpmLbl").textContent=t;}
