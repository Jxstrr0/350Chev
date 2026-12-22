/* ===================== THE TACH =====================
   One round rev counter for the whole game: it comes up over the 3D view while something is being run (a dyno pull, a pass, a lap) and
   goes away with it. It lives in #rpmbox, which every run already shows and hides, and it is the one instrument that looks the same at
   every venue. The dial is drawn once per redline (tachFace); after that a frame only turns the needle, and only when it has moved.
   The numbers are thousands of rpm, the thick arc is past the redline, and the rim lights from 96% of it, like a shift light. */
const TACH={red:0,max:0,a:null,lit:null,nd:null,box:null,on:null,SWEEP:240,FROM:-120,MOVE:.4,LIGHT:.96};   // degrees, clockwise from the top; MOVE: the smallest turn worth drawing
const tachAng=rpm=>TACH.FROM+Math.max(0,Math.min(1.02,rpm/TACH.max))*TACH.SWEEP;
function tachFace(red){TACH.red=red;const step=red>9500?2000:1000,max=TACH.max=Math.ceil((red+400)/step)*step;
  const P=(deg,r)=>{const a=(deg-90)*Math.PI/180;return (60+r*Math.cos(a)).toFixed(2)+" "+(60+r*Math.sin(a)).toFixed(2);};
  const arc=(a,b,r)=>`M${P(a,r)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${P(b,r)}`;
  let t="",m="",n="";for(let v=0;v<=max;v+=step/4){const a=tachAng(v),big=v%step===0;if(big){t+=`M${P(a,53)}L${P(a,45)}`;n+=`<text x="${P(a,36).split(" ")[0]}" y="${P(a,36).split(" ")[1]}">${v/1000}</text>`;}else m+=`M${P(a,53)}L${P(a,49.5)}`;}
  $("tach").innerHTML=`<circle class="tf" cx="60" cy="60" r="58"/><path class="tr" d="${arc(tachAng(red),tachAng(max),50.5)}"/><path class="tm" d="${m}"/><path class="tt" d="${t}"/>${n}<path class="tn" d="M58.4 66L59.3 14h1.4L61.6 66z"/><circle class="th" cx="60" cy="60" r="5"/>`;
  TACH.nd=$("tach").querySelector(".tn");TACH.a=null;}
function tachTick(rpm){const b=TACH.box||(TACH.box=$("rpmbox")),on=b.style.display==="block";
  if(on!==TACH.on){TACH.on=on;document.documentElement.classList.toggle("revs",on);}   // html.revs: the HUD's buttons make room for it (ui-steel.css)
  if(!on||!S)return;if(S.cfg.redline!==TACH.red)tachFace(S.cfg.redline);
  const a=tachAng(rpm);if(TACH.a===null||Math.abs(a-TACH.a)>TACH.MOVE){TACH.a=a;TACH.nd.setAttribute("transform",`rotate(${a.toFixed(1)} 60 60)`);}
  const lit=rpm>TACH.red*TACH.LIGHT;if(lit!==TACH.lit){TACH.lit=lit;b.classList.toggle("lit",lit);}}
