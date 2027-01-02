/*pew-late 1.76.241.0*/
const FEEL={ev:"",size:.7,on:false,gear:0,ended:true,hitT:0,end:null,noise:null,wind:null,windT:0,bnT:0}
function feelCtx(){const e=ambCtx()
return e&&foleyLvl()?e:null}function feelNoise(e){if(!FEEL.noise||FEEL.noise.sampleRate!==e.sampleRate){const t=e.createBuffer(1,e.sampleRate*2,e.sampleRate),n=t.getChannelData(0)
for(let e=0;e<n.length;e++)n[e]=Math.random()*2-1
FEEL.noise=t}const t=e.createBufferSource()
t.buffer=FEEL.noise
t.loop=true
return t}function feelThump(e,t,n,a,s,o){const i=feelCtx()
if(!i)return
const r=i.currentTime+.005,l=foleyOut(i)
const d=(e,t,a,s)=>{const o=i.createOscillator(),d=i.createGain()
o.type=e
o.frequency.setValueAtTime(t,r)
o.frequency.exponentialRampToValueAtTime(a,r+n)
d.gain.setValueAtTime(1e-4,r)
d.gain.exponentialRampToValueAtTime(s,r+.006)
d.gain.exponentialRampToValueAtTime(1e-4,r+n)
o.connect(d)
d.connect(l)
o.start(r)
o.stop(r+n+.02)
o.onended=()=>d.disconnect()}
d("sine",e,t,a)
d("triangle",e*2.7,t*2.7,a*.32)
if(s){const e=feelNoise(i),t=i.createBiquadFilter(),a=i.createGain(),d=Math.min(.16,n*.5)
t.type="bandpass"
t.frequency.value=o||700
t.Q.value=.8
a.gain.setValueAtTime(s,r)
a.gain.exponentialRampToValueAtTime(1e-4,r+d)
e.connect(t)
t.connect(a)
a.connect(l)
e.start(r,Math.random())
e.stop(r+d+.02)
e.onended=()=>a.disconnect()}}function feelWhoosh(e){const t=feelCtx()
if(!t)return
const n=t.currentTime,a=feelNoise(t),s=t.createBiquadFilter(),o=t.createGain()
s.type="bandpass"
s.Q.value=.9
s.frequency.setValueAtTime(2600,n)
s.frequency.exponentialRampToValueAtTime(320,n+.6)
o.gain.setValueAtTime(1e-4,n)
o.gain.exponentialRampToValueAtTime(e,n+.07)
o.gain.exponentialRampToValueAtTime(1e-4,n+.65)
a.connect(s)
s.connect(o)
o.connect(foleyOut(t))
a.start(n,Math.random())
a.stop(n+.7)
a.onended=()=>o.disconnect()}const feelKick=(e,t)=>{if(ENGINE_VIS.kick)ENGINE_VIS.kick(e,t)}
function feelHit(e,t){const n=performance.now()
if(e==="land")repNote("h",e,t)
t=Math.max(.15,Math.min(1,t==null?FEEL.size:t))
if(e!=="launch"&&n-FEEL.hitT<(e==="land"?400:120))return
FEEL.hitT=n
if(e==="launch"){feelThump(92,36,.34,.5*t,.45*t,520)
feelKick(.55*t,t)}else if(e==="shift"){feelThump(120,62,.11,.24*t,.35*t,1100)
feelKick(.16*t,.22*t)}else if(e==="land"){feelThump(84,40,.2,.4*t,.35*t,420)
feelKick(.5*t,0)}}function feelStart(e,t){repStart(e,t)
if(typeof anRun==="function")anRun()
Object.assign(FEEL,{ev:e,size:Math.max(.3,Math.min(1,t==null?.7:t)),on:false,gear:0,ended:false})
feelBanner(null)}function feelFrame(e){repFelt(e)
if(e.on&&!FEEL.on&&!FEEL.ended){feelHit("launch")
FEEL.gear=e.gear||0}FEEL.on=!!e.on
if(e.on&&e.gear&&e.gear!==FEEL.gear){const t=e.gear>FEEL.gear&&FEEL.gear>0
FEEL.gear=e.gear
if(t&&!(e.spd>2)){feelHit("shift")
if(FEEL.ev==="drag")buzz([12])}}feelWind(e.v||0)}function feelWind(e){const t=performance.now()
if(t-FEEL.windT<100)return
FEEL.windT=t
const n=feelCtx(),a=Math.min(.5,.4*Math.pow(e/85,1.7))
let s=FEEL.wind
if(s&&(!n||s.c!==n)){feelWindStop()
s=null}if(!n||!s&&a<.01)return
if(!s){s=FEEL.wind={c:n,s:feelNoise(n),f:n.createBiquadFilter(),g:n.createGain(),t:0}
s.f.type="lowpass"
s.f.Q.value=.6
s.g.gain.value=0
s.s.connect(s.f)
s.f.connect(s.g)
s.g.connect(foleyOut(n))
s.s.start(n.currentTime,Math.random())}const o=n.currentTime
s.g.gain.cancelScheduledValues(o)
s.g.gain.setTargetAtTime(a,o,.15)
s.g.gain.setTargetAtTime(0,o+.35,.2)
s.f.frequency.setTargetAtTime(350+Math.min(140,e)*13,o,.15)
clearTimeout(s.t)
s.t=setTimeout(feelWindStop,1600)}function feelWindStop(){const e=FEEL.wind
if(!e)return
FEEL.wind=null
clearTimeout(e.t)
try{e.s.stop()
e.s.disconnect()
e.g.disconnect()}catch(e){}}function feelEnd(e){if(FEEL.ended)return
FEEL.ended=true
FEEL.end=e
repNote("e",e)
if(!e.broke){const t=e.tone==="win",n=t||e.tone==="good"
feelWhoosh(n?.7:.45)
if(t){feelThump(96,34,.42,.55,.5,480)
setTimeout(()=>feelThump(128,46,.3,.34,.3,700),150)}else if(n)feelThump(92,38,.34,.42,.35,520)
else feelThump(70,40,.24,.26,.15,360)
feelKick(t?.7:n?.45:.2,t?.8:n?.5:.15)
if(n)winFlash()
buzz(t?[30,40,30,40,90]:n?[30,40,60]:[40])
if(e.big&&(career()||dyOn()))feelBanner(e)}if(e.crowd)crowdAfter(FEEL.ev,Object.assign({delay:.12},e.crowd))}function feelCrowd(e,t){if(FEEL.ended&&FEEL.ev===e)return
FEEL.ended=true
crowdAfter(e,t)}function feelBanner(e){let t=$("feelBn")
clearTimeout(FEEL.bnT)
if(t)t.remove()
if(!e)return
t=document.createElement("div")
t.id="feelBn"
t.className=e.tone
t.dataset.ev=FEEL.ev
t.setAttribute("role","status")
const n=document.createElement("b")
n.textContent=e.big
t.appendChild(n)
if(e.sub){const n=document.createElement("span")
n.textContent=e.sub
t.appendChild(n)}$("view").appendChild(t)
FEEL.bnT=setTimeout(()=>{t.classList.add("out")
FEEL.bnT=setTimeout(()=>t.remove(),260)},1700)}const feelSec=e=>Math.abs(e).toFixed(3)+" s"
const feelPlace=(e,t)=>({tone:e===1?"win":e<=3?"good":"even",big:e===1?"YOU WON":ordN(e).toUpperCase()+" PLACE",sub:e===1?t>2?`beat ${t-1} others`:"":`of ${t}`})
const REP_DEEP={tree:1,launch:1,otree:1,me:1,opp:1,cars:1,order:1}
const REP_HOLD=new Set(["g","gear","color","tyreIn","redline","num","rt","ort","et","mph","oet","omph","win","won","meEt","meMph","oppEt","oppMph","amb","len","cons","night","chutes","chuteMask","slap","hp","ballast","pdial","odial","cut","gone"])
const REP_PRE=new Set(["burnout","staged","stage","tree"]),REP_MAX=2400,REP_LEAD=2.2
let REC=null
function repStart(e,t){if(!PCW)REC=null
if(PCW||!PCW_FN[e])return
REC={ev:e,size:t,tt:S.env.testType,F:[],N:[],t:0,step:1/30,live:null,end:null,slap:0,ff:null,n2o:null,on:true,was:S.last,res:null}}const repOn=()=>!!(REC&&REC.on&&testing&&!PCW)
function repNote(...e){if(!repOn()||REC.N.length>=400)return
const t=REC.N[REC.N.length-1]
if(e[1]==="fail"&&t&&t[1]==="x"&&t[0]===REC.t)return
REC.N.push([REC.t,...e])}const repFelt=e=>{if(repOn())REC.ff=e}
function repCopy(e){const t=Object.assign({},e)
for(const e in REP_DEEP){const n=t[e]
if(Array.isArray(n))t[e]=n.map(e=>e&&typeof e==="object"?Object.assign({},e):e)
else if(n&&typeof n==="object"&&e!=="opp")t[e]=Object.assign({},n)}if(t.opp&&t.opp.x!=null)t.opp=Object.assign({},t.opp)
return t}function repTake(e){const t=REC
t.t+=+e.dt||0
t.slap=Math.max(t.slap,+e.slap||0)
const n=t.F,a=n[n.length-1],s=!!e.pre||REP_PRE.has(e.phase)
if(a&&t.t-a.t<t.step-1e-4&&a.o.phase===e.phase&&!!a.o.failed===!!e.failed&&!!a.o.done===!!e.done)return
const o=repCopy(e)
if(t.slap)o.slap=t.slap
t.slap=0
n.push({t:t.t,o:o,r:run.rpm,l:run.load,f:t.ff,n:t.n2o})
if(t.live==null){if(!s)t.live=t.t
else while(n.length>2&&n[1].t<t.t-REP_LEAD-.5)n.shift()}if(n.length>REP_MAX){t.step*=2
t.F=n.filter((e,t)=>{if(t%2===0||t===n.length-1)return true
if(e.o.slap)n[t-1].o.slap=Math.max(n[t-1].o.slap||0,e.o.slap)
return false})}}for(const e in PCW_FN){const t=PCW_FN[e],n=ENGINE_VIS[t]
if(!n)continue
ENGINE_VIS[t]=function(t){const a=n.call(ENGINE_VIS,t)
if(t&&t.on!==false&&repOn()&&REC.ev===e)repTake(t)
return a}}{const e=ENGINE_VIS.stripN2O
ENGINE_VIS.stripN2O=function(t){e.call(ENGINE_VIS,t)
if(repOn())REC.n2o=t?Object.assign({},t):null}}function repOk(){const e=REC
if(!e||testing||PCW)return false
if(e.on){e.on=false
if(S.last!==e.was)e.res=S.last
e.was=null}return!!(e.res&&e.res===S.last&&e.live!=null&&e.F.length>20&&e.tt===S.env.testType&&!ff&&!LS&&!PO&&!rnLive())}function repMix(e,t,n){const a=Object.assign({},e)
if(!t||n<=0)return a
for(const s in e){const o=e[s],i=t[s]
if(typeof o==="number"&&typeof i==="number"){if(o!==i&&!REP_HOLD.has(s)&&(Math.abs(i-o)<60||s==="rpm"))a[s]=o+(i-o)*n}else if(REP_DEEP[s]&&o&&i){if(Array.isArray(o)){if(s==="cars"&&o.length===i.length)a[s]=o.map((e,t)=>repMix(e,i[t],n))}else if(s!=="opp"||o.x!=null)a[s]=repMix(o,i,n)}}return a}const repMph=e=>Math.round(uV(e*2.23694,"mph")),repKmh=e=>Math.round(uV(e*3.6,"km/h"))
const REP_HUD={pull:e=>[[uL("ft"),uV(e.x*3.28084,"ft").toFixed(0)],[uL("mph"),uV(e.v*2.23694,"mph").toFixed(1)],["slip",Math.round(100*Math.min(1,e.slip||0))+"%"]],bog:e=>[[uL("km/h"),repKmh(e.v)],[uL("m")+" in",e.x>0?uV(Math.min(e.len,e.x),"m").toFixed(1):"–"],["slip",Math.round(100*Math.min(1,e.slip||0))+"%"]],boat:e=>[[uL("mph"),repMph(e.me.v)],[uL("ft"),Math.round(uV(Math.max(0,e.me.x)*3.28084,"ft"))],["race",e.opp&&e.opp.x>e.me.x+1?"behind":"ahead"]],salt:e=>[[uL("mph"),repMph(e.v)],["rpm",Math.round(e.rpm/50)*50],[uL("mi")+" run",uV(Math.max(0,e.x)/1609.344,"mi").toFixed(2)]],road:e=>[[uL("km/h"),repKmh(e.v)],["gear",(e.g||0)+1],["rpm",Math.round(e.rpm/50)*50]],hill:e=>[[uL("km/h"),repKmh(e.v)],["gear",e.g||1],[uL("km")+" to go",uV(Math.max(0,e.course.len-e.s)/1e3,"km").toFixed(1)]],oval:e=>{const t=e.cars.findIndex(e=>e.me),n=e.cars[t]||{s:0,v:0},a=Math.PI*2*e.track.R+2*e.track.ls
return[[uL("km/h"),repKmh(n.v)],["place",e.cars.filter((e,a)=>a!==t&&!e.gone&&e.s>n.s).length+1],["lap",Math.max(1,Math.floor(n.s/a)+1)]]}}
function repPlay(){if(!repOk())return
const e=REC,t=e.F,n=t[t.length-1].t,a=Math.max(t[0].t,e.live-REP_LEAD),s=n-a
const o={kind:"own",ev:e.ev,R:e,t:a,t0:a,tEnd:n+1.2,i:0,ni:0,size:e.size,hudT:0,spds:s>40?[1,2,4,8]:[1,.5],speed:1,name:engineName(),what:RC_KICK[e.tt]||"Run"}
while(s/o.speed>50&&o.speed<8)o.speed*=2
while(o.ni<e.N.length&&e.N[o.ni][0]<a)o.ni++
pcwOpen(o,e.ev==="drag")
if(e.ev==="drag"){ENGINE_VIS.stripRace(null)
shudStart()}else{const n=REP_HUD[e.ev](t[0].o)
pcwHudInit(n[0][0],n[1][0],n[2][0])}feelStart(e.ev,o.size)
if(e.ev==="road")FEEL.on=true
run.on=true
o.last=performance.now()
requestAnimationFrame(repStep)}function repStep(){const e=PCW
if(!e||e.kind!=="own")return
const t=performance.now(),n=Math.min(.1,(t-e.last)/1e3)*e.speed
e.last=t
try{const t=e.R,a=t.F,s=a.length
e.t+=n
let o=0
while(e.i<s-2&&a[e.i+1].t<=e.t){e.i++
o=Math.max(o,a[e.i].o.slap||0)}const i=a[e.i],r=a[e.i+1]||i,l=r.t>i.t?Math.max(0,Math.min(1,(e.t-i.t)/(r.t-i.t))):0,d=repMix(l>=1?r.o:i.o,r.o,l),h=e.t>=a[s-1].t
Object.assign(d,{dt:n,slap:o,tv:PCW_TV,cam:"auto",skip:false,noPost:true})
while(e.ni<t.N.length&&t.N[e.ni][0]<=e.t){const[n,a,s,o]=t.N[e.ni++]
if(a==="x"){e.failed=true
failFlash(300)}else if(a!=="e"&&e.t-n>.5*e.speed)continue
else if(a==="s")sfx(s)
else if(a==="f")foley(s,o)
else if(a==="h")feelHit(s,o)
else if(a==="e"){e.cross=e.cross||e.t
feelEnd(s)}}if(e.ev==="drag"){ENGINE_VIS.stripN2O(i.n)
if(soundReady)ENGINE_SOUND.nitrous(i.n&&d.phase==="run"&&!d.failed?i.n.n2o:0)}ENGINE_VIS[PCW_FN[e.ev]](d)
run.rpm=i.r+(r.r-i.r)*l
run.load=i.l
if(i.f)feelFrame(Object.assign({},i.f,{on:i.f.on&&!h,spd:e.speed}))
if((e.hudT+=n/e.speed)>.08||h){e.hudT=0
repHud(e,d)}if(e.t>=e.tEnd){pcwEnd()
return}}catch(e){pcwFail(e)
return}requestAnimationFrame(repStep)}function repHud(e,t){const n=e.R,a=Math.max(0,(e.cross||e.t)-n.live),s=e.failed?"Broke":e.cross?"Finish":e.what
if(e.ev!=="drag"){const n=REP_HUD[e.ev](t),o=e.ev==="boat"?t.meEt:null
pcwHud(e,1,true,n[0][1],n[1][1],n[2][1],o!=null?o.toFixed(3):a>=60?Math.floor(a/60)+":"+(a%60).toFixed(1).padStart(4,"0"):a.toFixed(1),`<div class="hl-c">${esc(s)} · ${esc(e.name)}</div>`)
return}if(!SH)return
const o=[["et",t.et!=null?"ET":"Clock",t.et!=null?t.et.toFixed(3):(t.phase==="run"||t.phase==="shutdown"?a:0).toFixed(2)+"<i>s</i>",""],["mph",(t.mph!=null?"Trap ":"")+uL("mph"),t.mph!=null?uV(+t.mph,"mph").toFixed(1):String(repMph(t.v)),""]]
if(t.race){const e=(t.x-t.ox)*3.28084
o.push(t.foul?["gap","Gap","RED","bad"]:["gap","Gap "+uL("ft"),(e>=0?"+":"−")+Math.abs(Math.round(uV(e,"ft"))),e>=0?"good":"bad"])}shudRow(o)
shudSet("cap",SH.cap,esc(s)+" · "+esc(e.name))
const i=Math.min(1,run.rpm/Math.max(1,t.redline||7e3))
shudSet("rpm",SH.rpm,`${t.phase==="run"?"G"+t.gear+" · ":""}${(Math.round(run.rpm/10)*10).toLocaleString("en-CA")} rpm`)
shudSet("bar",SH.bi,`scaleX(${i.toFixed(3)})`,"transform")
shudSet("lim",SH.bar,i>.965?"shr lim":"shr","cls")}$("repBtn").addEventListener("click",()=>{if(repOk())repPlay()})
const CLIP_MAX=26,CLIP_SIDE=720,CLIP_BPS=5e6
const CLIP_TYPES=["video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1.42E01F,opus","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
let CLIP=null,clipUrl=null
const clipType=()=>typeof MediaRecorder==="function"&&MediaRecorder.isTypeSupported&&HTMLCanvasElement.prototype.captureStream?CLIP_TYPES.find(e=>MediaRecorder.isTypeSupported(e))||null:null
function clipLabel(){const e=$("pcwClip"),t=!!CLIP
e.textContent=t?"Filming…":clipType()?"Make a clip":"Save a picture"
e.disabled=t
$("pcwSpd").disabled=$("pcwSkip").disabled=t}function clipCanvas(e){const t=Math.min(CLIP_SIDE/Math.min(e.width,e.height),1280/Math.max(e.width,e.height)),n=e=>2*Math.round(e*t/2)
const a=document.createElement("canvas")
a.width=n(e.width)
a.height=n(e.height)
return a}function clipCells(){const e=e=>[...document.querySelectorAll(e)]
return(SH?SH.nodes.map(e=>[e.lastChild.textContent,e.firstChild.textContent]).filter(e=>e[0]):e("#pcwLive .rdh>div").map(e=>[e.querySelector("b").textContent,e.querySelector("i").textContent])).slice(0,4)}function clipDraw(e,t,n,a){const s=e.width,o=e.height,i=Math.min(s,o)/720,r=Math.min(s/n.width,o/n.height),l=n.width*r,d=n.height*r
const h='"Chakra Petch",sans-serif',c='Barlow,"Helvetica Neue",Arial,sans-serif'
if(l<s-2||d<o-2){t.fillStyle="#131519"
t.fillRect(0,0,s,o)}t.drawImage(n,(s-l)/2,(o-d)/2,l,d)
let p=t.createLinearGradient(0,0,0,120*i)
p.addColorStop(0,"rgba(13,15,18,.72)")
p.addColorStop(1,"rgba(13,15,18,0)")
t.fillStyle=p
t.fillRect(0,0,s,120*i)
p=t.createLinearGradient(0,o-170*i,0,o)
p.addColorStop(0,"rgba(13,15,18,0)")
p.addColorStop(.45,"rgba(13,15,18,.7)")
p.addColorStop(1,"rgba(13,15,18,.86)")
t.fillStyle=p
t.fillRect(0,o-170*i,s,170*i)
const u=28*i
t.textBaseline="alphabetic"
t.textAlign="left"
t.fillStyle="#f0ece2"
t.font=`700 ${32*i}px ${h}`
t.fillText(phoFit(t,a.name,s-2*u),u,50*i)
t.fillStyle="#c9c6bd"
t.font=`500 ${21*i}px ${c}`
t.fillText(phoFit(t,a.what,s-2*u),u,80*i)
const f=clipCells(),g=(s-2*u)/Math.max(3,f.length)
f.forEach(([e,n],a)=>{t.fillStyle="#fff"
t.font=`700 ${44*i}px ${h}`
t.fillText(phoFit(t,e,g-10*i),u+a*g,o-78*i)
t.fillStyle="#c9c6bd"
t.font=`500 ${20*i}px ${c}`
t.fillText(phoFit(t,n,g-10*i),u+a*g,o-52*i)})
t.fillStyle="#f26a1b"
t.font=`600 ${20*i}px ${c}`
t.fillText("Prairie Engine Works",u,o-20*i)
t.textAlign="right"
t.fillStyle="#c9c6bd"
t.fillText("pew.longlight.games",s-u,o-20*i)
const m=FEEL.ended?FEEL.end:null
if(m&&(m.big||m.broke)){const e=o*.3,n=m.broke?"BROKE":m.big
t.textAlign="center"
t.font=`700 ${84*i}px ${h}`
const a=Math.min(s-2*u,t.measureText(n).width+70*i)
t.fillStyle="rgba(19,21,25,.88)"
t.fillRect((s-a)/2,e-84*i,a,(m.sub&&!m.broke?150:116)*i)
t.fillStyle=m.broke||m.tone==="bad"?"#ee5a5e":m.tone==="win"?"#5cbf8a":"#f0ece2"
t.fillText(phoFit(t,n,s-2*u),s/2,e)
if(m.sub&&!m.broke){t.fillStyle="#c9c6bd"
t.font=`600 ${28*i}px ${c}`
t.fillText(phoFit(t,m.sub,a-20*i),s/2,e+42*i)}}t.textAlign="left"}const clipName=(e,t)=>`prairie-${phoSlug(e.name)}-${phoSlug(e.what)}.${t}`
function clipShot(){const e=PCW
ENGINE_VIS.onDraw(t=>{ENGINE_VIS.onDraw(null)
const n=clipCanvas(t)
clipDraw(n,n.getContext("2d"),t,e)
phoSave(n,clipName(e,"png"),e.name,true)})}function clipSound(e,t){const n=ENGINE_SOUND.sampleHost(),a=n&&n.ctx
if(!a)return
for(const s of[n.out,ambOut(a),foleyOut(a)])if(s)try{if(t)s.connect(e)
else s.disconnect(e)}catch(e){}}function clipMake(){if(!PCW||CLIP)return
if(!clipType()){clipShot()
return}pcwAgain()
const e=PCW
if(!e)return
if(e.speed!==1){e.speed=1
pcwSpdText()}CLIP={P:e,parts:[],c:null,rec:null,t:0,audio:null}
clipLabel()
ENGINE_VIS.onDraw(clipFrame)}function clipFrame(e){const t=CLIP,n=t&&t.P
if(!t||PCW!==n){clipEnd(true)
return}if(n.tEnd==null)return
if(!t.c){if(n.tEnd-n.t>CLIP_MAX+4){n.pre=0
n.t=n.tEnd-CLIP_MAX}t.c=clipCanvas(e)
t.x=t.c.getContext("2d")}clipDraw(t.c,t.x,e,n)
if(t.rec)return
try{const e=t.c.captureStream(30),n=ambCtx()
if(n&&n.state==="running"){t.audio=n.createMediaStreamDestination()
clipSound(t.audio,true)
t.audio.stream.getAudioTracks().forEach(t=>e.addTrack(t))}t.type=clipType()
t.rec=new MediaRecorder(e,{mimeType:t.type,videoBitsPerSecond:CLIP_BPS,audioBitsPerSecond:128e3})
t.stream=e
t.rec.ondataavailable=e=>{if(e.data&&e.data.size)t.parts.push(e.data)}
t.rec.onerror=()=>clipEnd(true,"The recorder stopped. Try the clip again.")
t.rec.start()
t.cap=performance.now()}catch(e){console.warn("Clip:",e)
clipEnd(true,"This browser couldn't film that")
return}}function clipPause(e){const t=CLIP&&CLIP.rec
if(t)try{if(e&&t.state==="recording")t.pause()
else if(!e&&t.state==="paused")t.resume()}catch(e){}}function clipEnd(e,t){const n=CLIP
if(!n)return
CLIP=null
ENGINE_VIS.onDraw(null)
clipLabel()
if(t)toast(t)
const a=()=>{if(n.audio)clipSound(n.audio,false)
if(n.stream)n.stream.getTracks().forEach(e=>e.stop())}
if(!n.rec||n.rec.state==="inactive"){a()
return}n.rec.onstop=()=>{a()
if(e)return
const t=(n.rec.mimeType||n.type).split(";")[0],s=new Blob(n.parts,{type:t})
if(s.size<2e3){toast("The clip came out empty. Try it again.")
return}clipShow(s,n.P,t)}
try{n.rec.stop()}catch(e){a()}}function clipShow(e,t,n){const a=clipName(t,n==="video/mp4"?"mp4":"webm"),s=typeof File==="function"&&navigator.canShare&&navigator.canShare({files:[new File([e],a,{type:n})]})
if(clipUrl)URL.revokeObjectURL(clipUrl)
clipUrl=URL.createObjectURL(e)
$("sheetTitle").textContent="Your clip"
$("sheetBody").innerHTML=`<video id="clipVid" playsinline controls loop muted></video><div class="row clipact">${s?`<button class="btn pri" id="clipShare">Share</button>`:""}<button class="btn${s?"":" pri"}" id="clipSave">Save</button></div><p class="hint">${s?"On an iPhone, Share then Save Video puts it in Photos. ":""}The clip is only on this device. It goes when you make another or close the game.</p>`
const o=$("clipVid")
o.src=clipUrl
const i=o.play()
if(i&&i.catch)i.catch(()=>{})
if(s)$("clipShare").addEventListener("click",()=>fileSave(e,a,t.name,true,"Clip"))
$("clipSave").addEventListener("click",()=>fileSave(e,a,t.name,false,"Clip"))
$("sheet").classList.add("on")
$("scrim").classList.add("on")}$("pcwClip").addEventListener("click",()=>clipMake())
const HOTLAP={}
function soakFor(e){const t=HOTLAP[e]
if(!t)return 0
return Math.max(0,(t.egt-420)*.6*Math.exp(-(Date.now()-t.t)/9e4))}function oppX(e){const t=DR&&DR.race,n=oppT(e)
if(!t)return 0
const a=t.trace
if(n<=0||!a.length)return 0
let s=1
while(s<a.length&&a[s][0]<n)s++
const o=a[Math.max(0,s-1)],i=a[Math.min(a.length-1,s)]
const r=i[0]>o[0]?(n-o[0])/(i[0]-o[0]):0
return o[1]+(i[1]-o[1])*Math.max(0,Math.min(1,r))}function dragStepsShow(){const e=$("dragSteps")
if(!e)return
const t=DR&&DR.d&&!DR.failed?DR.d.st:null,n=t&&t.phase
const a=!t?0:n==="burnout"?t.burning||!(t.burnT>0)?1:2:n==="staged"?t.rolled?3:2:0
if(e.dataset.k===String(a))return
e.dataset.k=a
e.style.visibility=a?"":"hidden"
e.querySelectorAll("i").forEach((e,t)=>{e.className=t+1<a?"done":t+1===a?"on":""})}function dragBtnText(e,t){dragStepsShow()
const n=$("dragBtn")
if(DR&&DR.auto&&!DR.failed&&DR.d&&/^(burnout|staged|run)$/.test(DR.d.st.phase)){e="AUTO"
t="auto driver on it: tap to take over"}const a=e+"|"+(t||"")
if(n.dataset.k===a)return
n.dataset.k=a
n.innerHTML=e+(t?`<small style="display:block;font-size:12px;letter-spacing:.5px;margin-top:2px">${t}</small>`:"")}function dragTopBy(e){const t=recs()
if(!Array.isArray(t.topBy[e]))t.topBy[e]=[]
return t.topBy[e]}function engBest(e){return career()?(C().dragBest||{})[e]:recs().eng[e]}function dragPbCheck(e){if(ff||dyOn()||!e||DR.failed||DR.race&&DR.race.foul||career()&&e.mph>150&&!DR.veh.chute)return null
const t=allBest(),n=engBest(DR.hk)
if(t<Infinity&&e.t<t)return{kind:2,was:t}
if(n!=null&&e.t<n)return{kind:1,was:n}
return null}function pbPass(e,t){if(ff||dyOn()||t||e.et==null||e.race&&e.race.foul||career()&&e.mph>150&&!e.chute)return
const n=recs(),a=DR.hk
const s=DR.veh&&DR.veh.body||"street",o=Object.assign({et:e.et,mph:e.mph,body:s},recTag())
n.top.push(o)
n.top.sort((e,t)=>e.et-t.et)
if(n.top.length>5)n.top.length=5
const i=dragTopBy(s)
i.push(o)
i.sort((e,t)=>e.et-t.et)
if(i.length>5)i.length=5
if(career()){const t=C().dragBest=C().dragBest||{}
if(!(t[a]<=e.et))t[a]=e.et
if(!(C().bestEt<=e.et))C().bestEt=e.et}else{const t=n.eng
if(!(t[a]<=e.et)){delete t[a]
t[a]=e.et
const n=Object.keys(t)
if(n.length>24)delete t[n[0]]}}const r=DR.pb
if(!r)return
e.pb={was:r.was,all:r.kind>1}
const l=etFix(e.et,r.was)
setTimeout(()=>{const t=career()?$("toast").textContent:""
toast(`${r.kind>1?"PERSONAL BEST":"ENGINE PB"} · ${e.et.toFixed(l)} s (was ${r.was.toFixed(l)})`)
buzz([20,40,20,40,60])
if(t)setTimeout(()=>toast(t),2700)},0)}function dragBreak(){if(DR&&DR.failKind==="driveline"){if(!DR.dl){DR.dl=true
sfx("fail")
buzz([80,40,120])
toast(DR.d&&DR.d.st&&DR.d.st.dtMsg?DR.d.st.dtMsg.toUpperCase()+" · the engine is fine":"DRIVELINE LET GO · the engine is fine")}return}DR.failed=true
run.fail=true
run.failKind=DR.failKind
failFlash()}function shudFrame(e,t,n){if(!SH||!DR||!DR.d)return
const a=DR.race,s=DR.night,o=DR.d,i=e.phase,r=i==="burnout"||i==="staged",l=[]
const d=i==="shutdown"||i==="done"?e.marks.find(e=>e.n==="1/4 mi"):null,h=!!(a&&a.foul)
const c=a?a.green!=null&&!h:!r,p=[n>=0,n>=.5,n>=1].map(e=>a&&e&&!c&&!h)
l.push(["tree",h?"RED LIGHT":a&&a.rt0!=null?"RT "+a.rt0.toFixed(3):a?"TREE":"STAGE",`<div class="shbulbs"><i class="pz${e.rolled&&i!=="burnout"?" on":""}"></i>${p.map(e=>`<i class="a${e?" on":""}"></i>`).join("")}<i class="${h?"r on":"g"+(c?" on":"")}"></i></div>`,h?"bad":""])
if(r){const t=e.tyreTemp
l.push(["tyre","Tyre heat",`${Math.round(t*100)}<i>%</i><u><s style="transform:scaleX(${Math.min(1,t).toFixed(2)})"></s></u>`,e.overcook>.02?"warn":t<.4?"info":"good"])
if(i==="staged"&&o.canArm){const t=e.boostTarget
if(t>0)l.push(["boost","Boost",`${bv(e.boost)}<i>/${bv(t)}</i>`,e.boost>=t*.9?"hot":""])
l.push(["egt","EGT",`${Math.round(e.egt)}<i>°C</i>`,e.egt>950?"bad":e.egt>850?"warn":""])}}else{if(a){const n=oppX(t),o=(e.x-n)*3.281
let i=null
if(d&&!h){if(s&&s.verdict&&s.verdict.margin!=null)i=s.verdict.win?s.verdict.margin:-s.verdict.margin
else if(!s&&a.et!=null&&n>=402.336)i=a.et+a.rt-(d.t+Math.max(0,a.rt0||0))}l.push(i!=null?["gap","Margin",(i>=0?"+":"−")+Math.abs(i).toFixed(3).replace(/^0(?=\.)/,"")+"<i>s</i>",i>=0?"good":"bad"]:["gap","vs "+esc(shOpp(a.name)),h?"RED":d&&o<0?"—":(o>=0?"+":"")+Math.round(o)+"<i>ft</i>",h||o<0?"bad":"good"])}l.push(["et",d?"ET":"Clock",d?d.t.toFixed(3):e.clk.toFixed(2)+"<i>s</i>",e.spin&&!d?"bad":""])
l.push(["mph",(d?"Trap ":"")+uL("mph"),String(Math.round(uV(d?d.mph:e.v*2.237,"mph"))),""])
if(e.boostTarget>0)l.push(["boost","Boost",`${bv(e.boost)}<i>${pU()}</i>`,e.als>.2?"hot":""])}const u=e.n2oS
if(u){if(r){const e=Math.round(u.psi*(.55+.45*u.line))
l.push(["n2o",u.purging?"Purging":u.line>=.5?"N2O purged":"N2O · purge",`${e}<i>psi</i><u><s style="transform:scaleX(${Math.min(1,u.psi/1100).toFixed(2)})"></s></u>`,u.purging?"info":u.line>=.5?"good":"warn"])}else l.push(["n2o","Nitrous",u.cut?"CUT":i==="run"?e.n2o>.05?"ON":u.on?"WINDOW":"ARMED":"OFF",u.cut?"bad":i==="run"&&e.n2o>.05?"info":i==="run"?"":"dim"])}if(DR.res.als&&DR.res.als!=="off"){const t=e.als>.2
l.push(["als","Anti-lag",t?"ON":(i==="staged"||i==="run")&&(e.launch.armed||i==="run")?"ARMED":"OFF",t?"hot":"dim"])}shudRow(l)
let f=""
if(s){f=`${s.label} · vs ${esc(a.name)}`
if(s.dialP!=null)f+=` · dial ${s.dialP.toFixed(2)} vs ${s.dialO.toFixed(2)}`
if(i==="staged"&&a.hcP!=null&&a.otree0==null)f+=a.hcP>0?` · you go ${a.hcP.toFixed(2)} s after them`:a.hcO>0?` · ${a.hcO.toFixed(2)} s head start`:""}else if(a)f=`Heads-up · vs ${esc(a.name)}`
let g=""
if(DR.failed)g=`<em class="l">${DR.failKind==="manifold"?"MANIFOLD CRACKED":DR.failKind==="turbo"?"TURBO GONE":DR.failKind==="backfire"?"INTAKE BACKFIRE":DR.failKind==="lean"?"MELTED A PISTON":"BROKE"}</em>`
else if(i==="burnout")g=e.burning?`burning · ${e.burnT.toFixed(1)} s${e.burnT>4?" · too long, it's going greasy":e.burnT>2.5?" · that's about right":""}`:e.burnT>0?"tap to roll into the beams":"in the water box"+(DR.veh.transBrake==="line_lock"?" · line lock on":" · no line lock: it will creep")
else if(i==="staged")g=!e.rolled?"rolling into the beams":e.launch.armed?(e.launch.twoStep?"on the two-step":e.launch.transBrake?"on the trans-brake":"ALS armed: foot on the throttle")+` · ${e.launch.held.toFixed(1)} s`:a?n<0?"wait for the ambers":n<1.5?"…":`<em class="o">GO</em>`:"time trial: leave when you like"
else if(i==="run"){const t=e.marks.slice(-1)[0]
g=e.lifting?e.spin?"lifted: wait for it":`<em class="w">HOOKED</em> back on it`:e.spin?`<em class="l">SPIN</em>`:e.onBars?"on the bars":t?`${t.n} ${t.t.toFixed(2)} s`:`gear ${e.gear}`}else if(i==="shutdown")g=(e.chuteOut?"chute out · ":"on the brakes · ")+Math.round(e.shutFt)+" ft"
if(DR.auto&&!DR.failed&&(r||i==="run")){const e=DR.drv.say(o,dragTree(t))
if(e)g="Auto · "+e}if(!DR.failed&&(i==="shutdown"||i==="done")){let e=null
if(s&&s.verdict&&s.stage>=2)e=!!s.verdict.win
else if(a&&!s)e=!h&&!!d&&(a.et==null||d.t+Math.max(0,a.rt0||0)<a.et+a.rt)
if(e!=null)g=`<em class="${e?"w":"l"}">${e?"WIN":"LOSS"}</em>`+(g?" · "+g:"")}shudSet("cap",SH.cap,f&&g?g+" · "+f:f||g)
const m=DR.veh.redline||8e3,b=Math.max(0,run.rpm||0),v=Math.min(1,b/m)
shudSet("rpm",SH.rpm,`${i==="run"?"G"+e.gear+" · ":""}${(Math.round(b/10)*10).toLocaleString("en-CA")} rpm`)
shudSet("bar",SH.bi,`scaleX(${v.toFixed(3)})`,"transform")
shudSet("lim",SH.bar,v>.965?"shr lim":"shr","cls")}function dhudOppMarks(e){if(!e||!e.trace||!e.trace.length)return null
const t=e.trace,n=e.k||1
const a=a=>{for(let s=1;s<t.length;s++)if(t[s][1]>=a){const o=t[s-1],i=t[s],r=Math.max(.001,(i[0]-o[0])*n),l=i[1]>o[1]?(a-o[1])/(i[1]-o[1]):0
return{t:+((o[0]+(i[0]-o[0])*l)*n-(e.ro||0)).toFixed(3),mph:+((i[1]-o[1])/r*2.23694).toFixed(1)}}return null}
return{sixty:a(18.288),ft330:a(100.584),eighth:a(201.168),ft1000:a(304.8),et:e.et!=null?e.et:null,mph:e.et!=null?e.mph:null}}let DPREV
function dragPrev(){if(DPREV===undefined){const e=S.last
DPREV=e&&e.env&&e.env.testType==="drag"&&e.res&&e.res.drag&&!e.res.dragFailed&&e.res.drag.et!=null?{m:dragMarks(e.res.drag),mode:S.mode,car:S.career}:null}return DPREV&&DPREV.mode===S.mode&&DPREV.car===S.career?DPREV.m:null}function slipCanvas(e){const t=e.res.drag,n=e.res,a=slipData(t,n),s=1080,o=1350,i=document.createElement("canvas")
i.width=s
i.height=o
const r=uCtx(i.getContext("2d"))
const l=(e,t)=>`${t||600} ${e}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,d=(e,t)=>`${t||500} ${e}px "IBM Plex Mono",Menlo,Consolas,monospace`
const h="#2d2b36",c="#6b6772",p="#f4f1e6",u=140,f=940,g=64,m=o-64,b=!!a.R
{const e=r.createRadialGradient(s/2,o/2,200,s/2,o/2,900)
e.addColorStop(0,"#23262c")
e.addColorStop(1,"#121417")
r.fillStyle=e
r.fillRect(0,0,s,o)}r.save()
r.shadowColor="rgba(0,0,0,.55)"
r.shadowBlur=40
r.shadowOffsetY=16
r.fillStyle=p
r.beginPath()
r.moveTo(u,g)
for(let e=u;e<f;e+=20){r.lineTo(e+10,g-10)
r.lineTo(Math.min(f,e+20),g)}r.lineTo(f,m)
for(let e=f;e>u;e-=20){r.lineTo(e-10,m+10)
r.lineTo(Math.max(u,e-20),m)}r.closePath()
r.fill()
r.restore()
{const e=r.createLinearGradient(0,g,0,m)
e.addColorStop(0,"rgba(0,0,0,.05)")
e.addColorStop(.15,"rgba(0,0,0,0)")
e.addColorStop(.88,"rgba(0,0,0,0)")
e.addColorStop(1,"rgba(0,0,0,.06)")
r.fillStyle=e
r.fillRect(u,g,f-u,m-g)}const v=e=>{r.save()
r.strokeStyle="rgba(45,43,54,.45)"
r.setLineDash([10,8])
r.lineWidth=2
r.beginPath()
r.moveTo(u+40,e)
r.lineTo(f-40,e)
r.stroke()
r.restore()}
const k=(e,t,n)=>{r.font=t
let a=String(e)
while(a.length>3&&r.measureText(a).width>n)a=a.slice(0,-2)+"…"
return a}
r.textAlign="center"
r.fillStyle=h
{let e=58
r.font=l(e,700)
while(e>34&&r.measureText("SECTION LINE DRAGWAY").width>f-u-80){e-=2
r.font=l(e,700)}}r.fillText("SECTION LINE DRAGWAY",s/2,150)
r.fillStyle=c
r.font=d(26)
r.fillText(k(("1/4 MILE · "+a.round).toUpperCase(),d(26),f-u-80),s/2,196)
r.fillText(a.date,s/2,232)
v(262)
r.fillStyle=h
r.fillText(k(a.car,d(32,500),f-u-80),s/2,312)
r.fillStyle=c
r.font=d(23)
r.fillText(k(a.spec,d(23),f-u-80),s/2,350)
v(380)
const w=b?650:f-60,y=f-60
let S=436
r.font=d(22)
r.textAlign="right"
const T=(e,t)=>{r.beginPath()
r.arc(e,S-8,9,0,7)
r.fillStyle=t?"#e8392a":"#cfcabd"
if(t){r.save()
r.shadowColor="#ff5a3c"
r.shadowBlur=14
r.fill()
r.restore()}else r.fill()}
r.fillStyle=c
r.font=d(18)
r.fillText("RIGHT LANE",w,S-30)
if(b)r.fillText("LEFT LANE",y,S-30)
r.fillStyle=h
r.font=d(24,600)
r.fillText("YOU",w,S)
if(b&&a.win!=null)T(w-r.measureText("YOU").width-20,a.win===true)
if(b){const e=k(a.opp.toUpperCase(),d(24,600),190)
r.font=d(24,600)
r.fillStyle=h
r.fillText(e,y,S)
if(a.win!=null)T(y-r.measureText(e).width-20,a.win===false)}S+=58
for(const e of a.rows){const t=e[3]==="et",n=e[3]==="mph"
if(t){r.strokeStyle="rgba(45,43,54,.3)"
r.lineWidth=2
r.beginPath()
r.moveTo(u+40,S-42)
r.lineTo(f-40,S-42)
r.stroke()
S+=6}r.textAlign="left"
r.fillStyle=c
r.font=d(28)
r.fillText(e[0],u+50,S)
r.textAlign="right"
r.fillStyle=n?c:h
r.font=d(t?44:32,t?600:500)
r.fillText(e[1],w,S)
if(b){r.fillText(e[2]==null?"—":e[2],y,S)}S+=t?62:n?60:52}v(S-18)
S+=44
r.textAlign="left"
r.font=l(54,700)
r.fillStyle=a.win===true?"#1d7a4a":a.win===false||a.verdict==="RED LIGHT"||a.verdict==="BROKE"?"#b3261a":h
r.fillText(a.verdict,u+50,S)
{const e=r.measureText(a.verdict).width
r.font=d(26)
r.fillStyle=c
if(u+50+e+30+r.measureText(a.margin).width>f-50){r.textAlign="left"
r.fillText(k(a.margin,d(26),f-u-100),u+50,S+40)}else{r.textAlign="right"
r.fillText(a.margin,f-50,S)}}let R=S
{const e=e=>String(e||"").replace(/<[^>]+>/g,"")
const n=[e(launchSlip(t)),t.shifts.length?"shifts "+t.shifts.map(e=>e.rpm.toLocaleString("en-CA")).join(" · "):""].filter(Boolean).join(" · ")
r.textAlign="left"
r.font=d(21)
r.fillStyle=c
const a=t.pb?1:2
let s=S+48,o="",i=0
for(const e of n.split(" ")){const t=o?o+" "+e:e
if(r.measureText(t).width>f-u-100){r.fillText(o,u+50,s)
s+=30
o=e
if(++i>=a){o=""
break}}else o=t}if(o&&i<a)r.fillText(o,u+50,s)
R=s}if(t.pb&&t.et!=null){const e=etFix(t.et,+t.pb.was),n=t.pb.all?"PERSONAL BEST":"ENGINE BEST",a=(+t.pb.was).toFixed(e),s=t.et.toFixed(e)
r.save()
r.translate(u+190,Math.min(m-150,R+72))
r.rotate(-.1)
r.globalAlpha=.88
r.strokeStyle=r.fillStyle="#d0402e"
r.lineWidth=5
r.strokeRect(-125,-44,250,88)
r.textAlign="center"
let o=34
do{r.font=l(o,700)
o-=2}while(r.measureText(n).width>220&&o>18)
r.fillText(n,0,-6)
r.font=d(28,600)
const i=r.measureText(a).width,h=r.measureText(s).width,c=-(i+18+h)/2
r.textAlign="left"
r.fillText(a,c,32)
r.fillText(s,c+i+18,32)
r.lineWidth=3
r.beginPath()
r.moveTo(c-4,22)
r.lineTo(c+i+4,22)
r.stroke()
r.restore()}r.textAlign="left"
r.fillStyle=c
r.font=d(22)
r.fillText(career()?"WEEK "+C().week+" · PRAIRIE ENGINE WORKS":dyOn()?"DAILY BRIEF #"+dy.B.n+" · PRAIRIE ENGINE WORKS":"TEST CELL · PRAIRIE ENGINE WORKS",u+50,m-58)
r.textAlign="center"
r.font=l(24,600)
r.fillText("THANK YOU FOR RACING",s/2,m-20)
spSlipDraw(r,f+60,m-4)
return i}function friendLane(e,t){const n=S.friend
if(!n)return null
const a=Object.assign({},n.c)
const s=SIM.dragPrep(a,e),o=SIM.launchTech(a),i=s.kg||n.kg||t.engKg
const r=Object.assign({},t,{mass:t.mass+(i-(t.engKg||0)),engKg:Math.round(i),redline:a.redline,shiftRpm:t.shiftRpm>0?Math.min(t.shiftRpm,a.redline):0,launchRpm:o.launchCtl!=="none"?o.twoStepRpm:Math.min(S.env.launchRpm,a.redline),launchCtl:o.launchCtl,twoStepRpm:o.twoStepRpm,launchRetard:o.launchRetard,transBrake:o.transBrake,n2o:undefined})
if(s.nitrous&&s.n2oTq)r.n2o=n2oVeh(e)
return{c:a,res:s,veh:r,name:n.n}}function dragStart(){$("app").classList.add("onstrip")
const e=stdEnv()
const t=SIM.dragPrep(S.cfg,e)
const n=dragVeh()
if(t.nitrous&&t.n2oTq)n.n2o=n2oVeh(e)
rnPrep(n,t,e)
const a=wearInfo(t)
if(a&&a.w>0){const e=1-.05*Math.min(1,a.w)
t.torque=t.torque.map(t=>t*e)
if(t.naTorque)t.naTorque=t.naTorque.map(t=>t*e)
t.power=t.power.map(t=>t*e)
t.peakTq*=e
t.peakHp*=e
t.wornBy=Math.round((1-e)*100)}const s=testSnap(),o=hKey(s.h),i=soakFor(o)
const r=SIM.dragRun(t,Object.assign({},n,{burnout:true,soakC:i}))
DR={d:r,res:t,env:e,veh:n,hk:o,soak:i,snap:s,last:performance.now(),failed:false,downAt:null,lastPtr:0}
DR.hw=stripHw(s.cfg)
if(DR.hw.diesel)DR.hw.smoke=+Math.min(1,(t.smoke||0)/60).toFixed(2)
if(dragAuto()){DR.auto=true
DR.drv=SIM.dragDriver(Math.floor(Math.random()*4294967296),t,n)
DR.vt=DR.last}const l=e.race==="daily"&&typeof dyRival==="function"?dyRival():null
if(l){DR.race={trace:oppTrace(l.trace,Infinity,6,(l.stock||30)+40),k:dy.B.rk,ro:(l.ro||0)*dy.B.rk,rt:dy.B.rt,et:l.et,mph:l.mph,foul:false,rt0:null,tree0:null,green:null,name:dy.B.rival,daily:true}
DR.race.look=rivalLook(dy.B.rival,"",n.body,stripHw(l.c))
DR.race.fx=oppFx(l.trace,l.veh)}const d=!l&&e.race==="friend"&&friendReady()?friendLane(e,n):null
if(d){const e=SIM.dragPass(d.res,Object.assign({},d.veh,{auto:true,holdTime:1.1,noFail:true,dtCap:0,soakC:0,tyreTemp:d.veh.transBrake==="line_lock"?.85:.36}))
DR.race={trace:oppTrace(e.trace,Infinity,d.veh.chute?9:6,(e.et||30)+40),k:1,ro:e.ro||0,rt:.05+Math.random()*.1,et:e.et!=null?+e.et.toFixed(3):null,mph:e.mph,foul:false,rt0:null,tree0:null,green:null,name:d.name,friend:true}
DR.race.look=rivalLook(d.name,"",n.body,stripHw(d.c))
DR.race.fx=oppFx(e.trace,d.veh)}else if(!l&&(e.race==="heads"||e.race==="friend")){const e=SIM.dragPass(t,Object.assign({},n,{auto:true,mass:n.mass*(.97+Math.random()*.06),holdTime:.9+Math.random()*.5,noFail:true,dtCap:0,soakC:0,tyreTemp:n.transBrake==="line_lock"?.85:.36}))
const a=.965+Math.random()*.075
DR.race={trace:oppTrace(e.trace,Infinity,n.chute?9:6,(e.et||30)+40),k:a,ro:(e.ro||0)*a,rt:.03+Math.random()*.16,et:e.et!=null?+(e.et*a).toFixed(3):null,mph:e.mph,foul:false,rt0:null,tree0:null,green:null,name:["Lane 2","Northwind","Halcyon GT","Coulee","Prairie Fire"][Math.floor(Math.random()*5)]}
DR.race.look=rivalLook(DR.race.name,"",n.body,DR.hw)
DR.race.fx=oppFx(e.trace,n)}n2oStart()
dragLiftBtn()
ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace(null)
if(e.race==="night")rnRace()
annPass()
if(!document.documentElement.classList.contains("desk"))setTimeout(()=>{try{$("dragCtl").scrollIntoView({block:"start",behavior:"smooth"})}catch(e){}},60)
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("dragCtl").style.display=""
$("dragBtn").dataset.k=""
dragBtnText("HOLD TO BURN OUT","tap to skip straight to the line")
$("dragBtn").disabled=false
$("dragLive").innerHTML=""
shudStart()
$("testProg").classList.remove("done")
sfx("start")
feelStart("drag",.45+(t.peakHp||0)/1500)
DR.breakAt=a&&a.w>=1?2+Math.random()*4:Infinity
DR.failKind=failKindOf(t,e)||"rod"
DR.lv=0
DR.lox=0
const h=()=>{if(!DR||DR.finished)return
const e=performance.now()
const a=(e-DR.last)/1e3
DR.last=e
const s=DR.auto?dragAutoStep(e):r.step(a)
const o=DR.race
{const t=!!s.done,n=!!DR.failed
DR.hudOn=t!==DR.hudD||s.phase!==DR.hudPh||n!==DR.hudF||e-(DR.hudT||0)>=100
if(DR.hudOn){DR.hudT=e
DR.hudD=t
DR.hudPh=s.phase
DR.hudF=n}}if(o&&s.phase==="staged"&&s.rolled&&o.tree0==null)o.tree0=e+1200+Math.random()*1800
if(s.phase==="staged"&&s.rolled)annStaged()
else if(s.phase==="run")annSpin(s)
const i=o&&o.tree0!=null?(e-o.tree0)/1e3:-1
if(o&&i>=1.5&&o.green==null)o.green=o.tree0+1500
if(s.broke&&!DR.failed){DR.failKind=s.broke
dragBreak()}if(s.chuteOut&&!DR.chuteFx){DR.chuteFx=true
if(typeof foley==="function")foley("chute")}if(s.phase==="run"&&!DR.failed&&(s.t>DR.breakAt||s.overrev>1.12&&t.overrev&&!t.overrev.survived)){dragBreak()
s.done=true
s.phase="done"}if(DR.pb===undefined&&(s.phase==="shutdown"||s.phase==="done")){DR.pb=dragPbCheck(s.marks.find(e=>e.n==="1/4 mi"))
if(DR.pb)ENGINE_VIS.stripPb(DR.pb.kind)}if(DR.night)rnFrame(e,s,i)
feelFrame({on:s.phase==="run"&&!DR.failed,v:s.v,gear:s.gear})
if(!FEEL.ended&&(s.phase==="shutdown"||s.phase==="done"))dragMoment(s)
if(DR.failed||s.phase==="shutdown"||s.phase==="done")annResult(s)
{const t=s.phase==="burnout"||s.phase==="staged"&&!s.rolled
const r=o?t?s.x:oppX(e):0
const l=a>0?Math.max(0,(r-DR.lox)/a):0
const d=a>0?(s.v-DR.lv)/a:0
DR.lv=s.v
DR.lox=r
const h=s.phase==="shutdown"||s.phase==="done"?s.marks.find(e=>e.n==="1/4 mi"):null
let c=null
if(o&&!DR.night){const t=o.et!=null&&r>=402.336
c={ort:o.green!=null&&(e-o.green)/1e3>=o.rt?o.rt:undefined,oet:t?o.et:undefined,omph:t?o.mph:undefined,win:s.phase==="shutdown"||s.phase==="done"?!DR.failed&&!o.foul&&!!h&&(o.et==null||h.t+Math.max(0,o.rt0||0)<o.et+o.rt):undefined}}ENGINE_VIS.setStrip(Object.assign({on:true,et:h?h.t:undefined,mph:h?h.mph:undefined,dt:a,x:s.x,v:s.v,ox:r,ov:l,acc:d,spin:s.spin,phase:s.phase,chute:s.chuteOut,race:!!o,foul:!!(o&&o.foul),body:n.body,wbar:!!n.wbar,tyreIn:n.tyreDia,color:carPaint(),hw:DR.hw,opp:o?o.look:undefined,tree:{staged:!!s.rolled&&s.phase!=="burnout",a1:i>=0,a2:i>=.5,a3:i>=1,green:!!(o&&o.green!=null)},shifting:s.shiftT>0,boost:s.boost,boostTarget:s.boostTarget,rpm:s.rpm,redline:n.redline,gear:s.gear,launch:{armed:!!s.launch.armed,twoStep:s.launch.twoStep,transBrake:s.launch.transBrake,held:s.launch.held,retard:s.launch.retard,pops:s.launch.pops},tyreTemp:s.tyreTemp,burnout:s.phase==="burnout",lift:s.lift,onBars:!!s.onBars,brake:s.phase==="shutdown",failed:!!DR.failed,failKind:DR.failed?DR.failKind:null,night:!!(S.night||DR.night),rt:o?o.rt0:null},o?oppDyn(e,r,s):null,c))}if(s.phase==="burnout"){const e=n.transBrake==="line_lock"
if(DR.hudOn)$("dragLive").innerHTML=`<div class="peak" style="grid-column:1/-1"><b>${Math.round(s.tyreTemp*100)}<i>% tyre heat</i></b><span>${s.burning?"burning · "+s.burnT.toFixed(1)+" s"+(s.burnT>4?" · too long, it's going greasy":s.burnT>2.5?" · that's about right":""):s.burnT>0?"tap to roll into the beams":"in the water box"}${e?" · line lock on":" · no line lock: it will creep"}</span></div>`
if(s.burning)dragBtnText("BURNING…","let go when the smoke rolls")
else if(s.burnT>0)dragBtnText("TAP TO STAGE","or hold to burn some more")
else dragBtnText("HOLD TO BURN OUT","tap to skip straight to the line")}else if(s.phase==="staged"){const e=s.boostTarget
let t=""
if(o){const e=[i>=0,i>=.5,i>=1,i>=1.5]
t+=`<div class="peak" style="grid-column:1/-1"><b style="letter-spacing:6px">${e.slice(0,3).map(e=>e?"🟠":"⚫").join("")}${e[3]?"🟢":"⚫"}</b><span>${!s.rolled?"rolling into the beams":i<0?"staged: wait for the ambers":i<1.5?"…":"GO"}</span></div>`}else t+=`<div class="peak" style="grid-column:1/-1"><b>${s.rolled?"STAGED":"…"}</b><span>${s.rolled?"time trial: leave when you like":"rolling into the beams"}</span></div>`
if(r.canArm)t+=`<div class="peak"><b>${e>0?bv(s.boost):"—"}<i>${e>0?pU():""}</i></b><span>${e>0?"of "+bv(e)+" on the line":"no boost to build"}</span></div><div class="peak"><b>${s.launch.held.toFixed(1)}<i>s</i></b><span>${s.launch.armed?s.launch.twoStep?"on the two-step":s.launch.transBrake?"on the trans-brake":"ALS armed: foot on the throttle":"not armed"}</span></div><div class="peak"><b style="color:${s.egt>950?"var(--crit)":s.egt>850?"var(--warn)":""}">${Math.round(s.egt)}<i>°C</i></b><span>turbine inlet</span></div>`
if(DR.hudOn)$("dragLive").innerHTML=t
if(!s.rolled)dragBtnText("ROLLING IN…")
else if(r.canArm)dragBtnText(s.launch.armed?"RELEASE ON GREEN":"HOLD · RELEASE ON GREEN",s.launch.armed?s.launch.twoStep?`two-step ${r.holdRpm.toLocaleString()} rpm`:s.launch.transBrake?"on the brake":`ALS armed · ${r.holdRpm.toLocaleString()} rpm`:"arm it on the ambers: every second holding is heat")
else dragBtnText("LAUNCH",o?"tap on the green":"tap to go")}run.on=true
run.rpm=DR.failed?Math.max(0,run.rpm-380):s.rpm
run.load=DR.failed?0:s.load
tachNum(run.rpm)
if(s.phase==="run"||s.phase==="shutdown"||s.phase==="done"){$("testProg").style.width=Math.min(100,100*s.x/402.336)+"%"
const t=s.marks.slice(-1)[0]
let a=""
if(o){const t=oppX(e)
const n=(s.x-t)*3.281
a=`<div class="peak" style="grid-column:1/-1"><b style="color:${o.foul?"var(--crit)":n>=0?"var(--good)":"var(--crit)"}">${o.foul?"RED LIGHT":(n>=0?"+":"")+Math.round(n)+"<i>ft</i>"}</b><span>${esc(o.name)} · RT ${o.rt0!=null?o.rt0.toFixed(3):"—"}</span></div>`}if(DR.hudOn)$("dragLive").innerHTML=a+`<div class="peak"><b>${s.clk.toFixed(2)}<i>s</i></b><span>${Math.round(s.x*3.281)} ft · gear ${s.gear}${s.spin?' · <span style="color:var(--crit)">SPIN</span>':""}</span></div><div class="peak"><b>${Math.round(s.v*2.237)}<i>mph</i></b><span>${s.phase==="shutdown"?s.chuteOut?"chute out · "+Math.round(s.shutFt)+" ft":"on the brakes · "+Math.round(s.shutFt)+" ft":t?t.n+" "+t.t.toFixed(2)+" s":"—"}</span></div>${s.boostTarget>0?`<div class="peak"><b>${s.boost.toFixed(1)}<i>bar</i></b><span>boost${s.als>.2?' · <span style="color:var(--orange)">ALS</span>':""}${s.onBars?" · on the bars":""}</span></div>`:""}${DR.res.als&&DR.res.als!=="off"&&s.phase==="run"?`<div class="peak" style="grid-column:1/-1"><b style="font-size:15px;color:var(--orange)">ALS armed</b><span>boost held through shifts · ${Math.round(s.egt)} °C at the turbine</span></div>`:""}`
if(DR.failed)dragBtnText(DR.failKind==="manifold"?"MANIFOLD CRACKED":DR.failKind==="turbo"?"TURBO GONE":DR.failKind==="backfire"?"INTAKE BACKFIRE":DR.failKind==="lean"?"MELTED A PISTON":"BROKE")
else if(s.phase==="shutdown"){if(DR.pb&&ENGINE_VIS.stripPb().shot==="crowd")dragBtnText(DR.pb.kind>1?"PERSONAL BEST":"ENGINE PB","tap to go back to the car")
else dragBtnText(s.chuteOut?"CHUTE OUT":"SHUT DOWN")}else dragRunBtn(s,n)}if(DR.n2o)n2oFrame(s,a)
if(DR.night)rnHud(s)
if(DR.hudOn&&DR.auto&&!DR.failed&&s.phase!=="done"){const t=DR.drv.say(r,dragTree(e))
if(t)$("dragLive").insertAdjacentHTML("afterbegin",`<div class="peak dauto" style="grid-column:1/-1;padding:6px 10px"><span style="margin:0">Auto · <b>${t}</b>: tap to take over</span></div>`)}shudFrame(s,e,i)
if(!s.done||DR.failed&&run.rpm>0)requestAnimationFrame(h)
else dragFinish()}
requestAnimationFrame(h)}function dragMoment(e){const t=DR.race,n=DR.night,a=e.marks.find(e=>e.n==="1/4 mi"),s=DR.failed||!!e.broke
let o,i=null,r="",l=""
if(n){const e=n.stage>=2?n.verdict:null
if(e){o=!!e.win
i=e.margin
r={red:o?"they red-lit":"red light",line:o?"they crossed the centreline":"over the centreline",dnf:o?"they broke":"no time",dnf2:"neither car finished",bo:o?"they broke out":"broke out",bo2:"both broke out"}[e.why]||""
if(o&&n.stage===4)l="WON THE NIGHT"}}else if(t){const e=a&&!t.foul?a.t+Math.max(0,t.rt0||0):null,n=t.et!=null?t.et+t.rt:null
o=!s&&e!=null&&(n==null||e<n)
if(e!=null&&n!=null)i=n-e
r=t.foul?"red light":n==null?"they broke":""}const d=DR.pb,h={broke:s,tone:o===true?"win":d?"good":o===false?"bad":"even",crowd:{broke:s,won:o,close:i!=null&&Math.abs(i)<.05,pb:!!d}}
if(o!=null){h.big=l||(o?"WIN":"LOSS")
h.sub=r||(i!=null?"by "+feelSec(i):"")
if(o===false)h.tone="bad"}feelEnd(h)}function dragStage(){const e=DR.d
e.stage()
buzz([12])}function dragTree(e){const t=DR.race
return!t?null:t.tree0==null||e<t.tree0?NaN:(e-(t.tree0+1500))/1e3}function dragAutoStep(e){const t=DR.d,n=SIM.DRAG_TICK
let a=t.st
if(e-DR.vt>1e3)DR.vt=e-1e3
while(DR.auto&&!a.done&&DR.vt+n*1e3<=e){const e=DR.vt+n*1e3
const s=DR.failed?null:DR.drv.tick(t,n,dragTree(e))
if(s)dragAutoDo(s,e)
a=t.step(n)
DR.vt=e}return a}function dragAutoDo(e,t){const n=DR.d
if(e==="burn")n.burn(true)
else if(e==="unburn")n.burn(false)
else if(e==="stage")dragStage()
else if(e==="purge")n2oPurge(true)
else if(e==="unpurge")n2oPurge(false)
else if(e==="arm"){if(n.arm())buzz([20])}else if(e==="shift")n.shift()
else if(e==="lift"||e==="unlift")n.pedal(e==="lift")
else if(e==="go"){const e=DR.last
dragGo(t)
DR.last=e}}function dragTakeOver(){const e=DR.d,t=e.st,n=DR.race
DR.auto=false
DR.took=t.phase==="run"?Math.round(t.x*3.28084):t.phase
DR.tookPre=t.phase==="burnout"||t.phase==="staged"&&(!n||n.tree0==null||performance.now()<n.tree0)
if(t.burning)e.burn(false)
DR.downAt=null
if(t.launch.armed)e.disarm()
if(t.lifting)e.pedal(false)
if(t.n2oS&&t.n2oS.purging)n2oPurge(false)
$("dragBtn").dataset.k=""
toast(t.phase==="run"?DR.veh.auto?"You have it: the box shifts, hold to lift if it spins":"You have it: tap to shift":t.phase==="burnout"?"You have it: hold to burn out, tap to stage":"You have it: "+(e.canArm?"hold to arm, let go on the green":DR.race?"tap on the green":"tap to go"))
buzz([20])}function dragGo(e){const t=DR.d
if(t.st.phase!=="staged")return
const n=DR.race
if(n&&n.green==null&&n.tree0!=null&&e>=n.tree0+1500)n.green=n.tree0+1500
if(n){if(n.green==null){n.foul=true
n.rt0=n.tree0!=null?+((e-(n.tree0+1500))/1e3).toFixed(3):-9.999}else{let t=(e-n.green)/1e3
if(DR.veh.transBrake==="trans_brake")t=Math.max(.001,t-.02)
n.rt0=+t.toFixed(3)}}annLight(n)
if(n&&n.foul){screenFlash("rgba(238,90,94,.3)",260)
if(career()||dyOn())feelBanner({tone:"bad",big:"RED LIGHT",sub:"left before the green"})}t.launch()
DR.last=e
buzz([30])}function dragPress(){if(!DR||!DR.d||DR.failed)return
const e=DR.d,t=e.st,n=performance.now()
if(DR.auto&&(t.phase==="burnout"||t.phase==="staged"||t.phase==="run")){dragTakeOver()
return}if(t.phase==="burnout"){DR.downAt=n
e.burn(true)
buzz([15])
return}if(t.phase==="staged"){if(!t.rolled)return
if(e.canArm){if(e.arm())buzz([20])
return}dragGo(n)
return}if(t.phase==="shutdown"&&DR.pb){ENGINE_VIS.skipCut()
return}if(t.phase==="shutdown"&&DR.night&&DR.night.cheer){ENGINE_VIS.skipCut()
return}if(t.phase==="run"){if(DR.veh.auto)dragLift(true)
else e.shift()}}function dragRelease(e){if(!DR||!DR.d)return
const t=DR.d,n=t.st,a=performance.now()
if(n.lifting&&!DR.auto&&DR.veh.auto){dragLift(false)
return}if(n.phase==="burnout"&&DR.downAt!=null){const n=a-DR.downAt
DR.downAt=null
t.burn(false)
if(n<300&&!e)dragStage()
return}if(n.phase==="staged"&&n.launch.armed){if(e){t.disarm()
return}dragGo(a)}}(()=>{const e=$("dragBtn")
holdBtn(e,()=>DR,dragPress,dragRelease,()=>{if(!DR.d)return
const e=DR.d.st
if(DR.auto&&!DR.failed&&(e.phase==="burnout"||e.phase==="staged"||e.phase==="run")){dragTakeOver()
return}if(e.phase==="burnout")dragStage()
else if(e.phase==="staged"){if(e.rolled)dragGo(performance.now())}else if(e.phase==="run"){if(DR.veh.auto){dragLiftTap()}else DR.d.shift()}else if(e.phase==="shutdown"&&DR.pb)ENGINE_VIS.skipCut()})})()
function dragLift(e){if(!DR||!DR.d||DR.auto||DR.failed&&e)return
const t=DR.d.st
if(e===t.lifting)return
if(DR.d.pedal(e)&&e)buzz([10])}function dragLiftTap(){dragLift(true)
setTimeout(()=>dragLift(false),250)}function dragRunBtn(e,t){const n=$("dragBtn"),a=$("dragLift")
if(e.spin&&!DR.spun&&!DR.auto)buzz([14])
DR.spun=e.spin
const s=e.lifting?[e.spin?"LIFTING":"HOOKED: LET GO",e.spin?"still spinning":"back on the throttle"]:e.spin||!t.auto?["HOLD TO LIFT","tyres are spinning: hold until they catch"]:["FLAT OUT","nothing to press: hold to lift only if the tyres spin"]
if(t.auto)dragBtnText(s[0],s[1])
else{dragBtnText(e.gear<t.gears?"SHIFT ▲":"FLAT OUT")
if(a&&a.dataset.k!==s[0]+s[1]){a.dataset.k=s[0]+s[1]
a.textContent=s[0]+(e.spin&&!e.lifting?" · tyres are spinning":"")}}const o=DR.auto?"":e.lifting?e.spin?"lift":"hook":e.spin?"spin":t.auto?"go":"",i=t.auto?n:a
if(i&&i.dataset.grip!==o)i.dataset.grip=o}function dragLiftBtn(){let e=$("dragLift")
$("dragBtn").dataset.grip=""
const t=DR&&!DR.veh.auto
if(!t){if(e)e.style.display="none"
return}if(!e){e=document.createElement("button")
e.id="dragLift"
e.className="btn"
$("dragBtn").insertAdjacentElement("afterend",e)
holdBtn(e,()=>DR,()=>dragLift(true),()=>dragLift(false),dragLiftTap)}e.style.display=""
e.dataset.k=e.dataset.grip=""
e.textContent="HOLD TO LIFT · once it's moving"}document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target)||e.key.toLowerCase()!=="l"||holdKind()!=="drag"||!DR||DR.auto)return
e.preventDefault()
dragLift(true)})
document.addEventListener("keyup",e=>{if(e.key.toLowerCase()==="l"&&DR&&DR.d&&DR.d.st.lifting&&!DR.auto)dragLift(false)})
function dragNotes(e,t,n){if(e.et==null||e.broke)return
const a=e.launch,s=a.ctl!=="none",o=s?n.twoStepRpm:n.launchRpm,i=e=>e.toLocaleString("en-CA")
const r=e=>SIM.dragPass(t,Object.assign({},n,{auto:true,noFail:true,burnout:false,tyreTemp:a.tyreTemp*(a.brake==="line_lock"?1:.6),holdTime:Math.min(a.held||0,1.5),launchRpm:s?n.launchRpm:e,twoStepRpm:s?e:n.twoStepRpm}))
e.tips=[]
const l=r(o)
if(l.et==null)return
let d=l.et,h=o
for(const e of[-800,800])for(let t=1;t<3;t++){const a=Math.round((o+e*t)/100)*100
if(a<(s?2e3:1e3)||a>n.redline-300)break
const i=r(a)
if(i.et==null||i.et>=d)break
d=i.et
h=a}if(!s&&e.spinTime>.5&&o>1200&&h!==1200){const e=r(1200)
if(e.et!=null&&e.et<d){d=e.et
h=1200}}if(l.et-d>=.03)e.tipRpm=h
if(l.et-d>=.03)e.tips.push(`Launch rpm: this car wants about ${i(h)}, not ${i(o)}. That is worth ${(l.et-d).toFixed(2)} s here: ${h<o?"it leaves with less wheelspin":"it was falling below its power off the line"}.`)
if(e.lifts&&!(e.auto&&e.auto.took==null)&&e.ft330&&l.ft330){const t=l.ft330.t-e.ft330.t
if(Math.abs(t)>=.02)e.tips.push(t>0?`Good foot: lifting when it spun was worth ${t.toFixed(2)} s by 330 ft over staying in it.`:`Lifting cost ${(-t).toFixed(2)} s by 330 ft: only lift while the tyres are really spinning, and get straight back in it.`)}}function n2oVeh(e){const t=n2oBottleNow(e)
const n=(S.env.n2oHeater||"on")==="on"
const a=n?t.psi+Math.round((Math.random()-.5)*16):t.psi+Math.round((Math.random()-.5)*50)
return{act:S.env.n2oAct||"window",psi:a,line:.15,purge:1}}function n2oStart(){let e=$("n2oPurge")
const t=!!(DR.d&&DR.d.n2o)
if(!t){if(e)e.style.display="none"
DR.n2o=null
return}if(!e){e=document.createElement("button")
e.id="n2oPurge"
e.className="btn sm"
e.style.cssText="width:100%;min-height:44px;margin-top:8px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none"
$("dragBtn").insertAdjacentElement("afterend",e)
const t=()=>n2oPurge(false)
e.addEventListener("pointerdown",t=>{t.preventDefault()
try{e.setPointerCapture(t.pointerId)}catch(e){}n2oPurge(true)})
e.addEventListener("pointerup",t)
e.addEventListener("pointercancel",t)
e.addEventListener("lostpointercapture",t)
e.addEventListener("contextmenu",e=>e.preventDefault())}e.style.display=""
e.dataset.k=""
DR.n2o={hiss:0,cut:false,ended:false,shotWas:0}
if(soundReady)ENGINE_SOUND.nitrous(0)}function n2oPurge(e){if(!DR||!DR.n2o||!DR.d)return
if(DR.d.purge(e)&&e){DR.n2o.hiss=0
buzz([10])}}function n2oFrame(e,t){const n=e.n2oS,a=DR.n2o,s=$("n2oPurge")
if(!n)return
const o=e.phase==="burnout"||e.phase==="staged"
if(n.purging){a.hiss-=t
if(a.hiss<=0){sfx("purge")
a.hiss=.55}}if(s){s.style.display=o&&!DR.auto?"":"none"
const e=Math.round(n.psi*(.55+.45*n.line)),t=(n.purging?"P":"")+e
if(s.dataset.k!==t){s.dataset.k=t
s.innerHTML=n.purging?`PURGING · ${e} psi at the solenoid`:`HOLD TO PURGE · ${e} psi${n.line<.5?" · line full of gas":" · line purged"}`}}const i=$("dragLive")
if(o)i.insertAdjacentHTML("beforeend",`<div class="peak"><b style="color:${n.line>=.5?"var(--good)":"var(--warn)"}">${Math.round(n.psi*(.55+.45*n.line))}<i>psi</i></b><span>nitrous · ${n.purging?"purging":n.line>=.5?"purged":"purge the line"} · bottle ${Math.round(n.psi)}</span></div>`)
else if(e.phase==="run")i.insertAdjacentHTML("beforeend",`<div class="peak"><b style="color:${e.n2o>.05?"var(--info)":""}">${n.cut?"CUT":e.n2o>.05?"ON":n.on?"window":"armed"}</b><span>nitrous${n.on&&!n.cut?" · "+Math.round(n.psi)+" psi":""}</span></div>`)
ENGINE_VIS.stripN2O({purge:n.purging?1:n.puff,n2o:e.n2o,cut:n.cut,phase:e.phase})
if(soundReady)ENGINE_SOUND.nitrous(e.phase==="run"&&!DR.failed?e.n2o:0)
if(n.cut&&!a.cut){a.cut=true
sfx("intakeBang")
toast("BACKFIRE · burst panel blew, shot's off")
buzz([60,30,60])}if(DR.failed&&DR.failKind==="backfire"&&!a.bang){a.bang=true
sfx("intakeBang")}if(e.done&&!a.ended){a.ended=true
if((S.env.n2oHeater||"on")!=="on"&&n.on){N2OB.cooled=N2OB.cooled*Math.exp(-(Date.now()-N2OB.t)/12e5)+1.8
N2OB.t=Date.now()}if(soundReady)ENGINE_SOUND.nitrous(null)
ENGINE_VIS.stripN2O(null)
if(s)s.style.display="none"}}document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target)||e.key.toLowerCase()!=="p"||e.repeat)return
if(holdKind()==="drag"&&DR&&DR.n2o){if(!DR.auto)n2oPurge(true)
e.preventDefault()
return}if(!testing&&n2oKit()&&$("intro").style.display==="none"){ENGINE_VIS.purge(.8)
sfx("purge")
e.preventDefault()}})
document.addEventListener("keyup",e=>{if(e.key.toLowerCase()==="p"&&DR&&DR.n2o&&!DR.auto)n2oPurge(false)})
function dragFinish(){const{d:e,res:t,env:n,snap:a}=DR
const s=e.result()
if(DR.drv)s.auto=DR.took!=null?{took:DR.took,pre:!!DR.tookPre}:{}
const o=DR.failed
if(!o)try{dragNotes(s,t,DR.veh)}catch(e){}const i=testSame(a)
const r=()=>{if(testing)return
const e=ENGINE_VIS.stripBusy?ENGINE_VIS.stripBusy():0
if(e>0){setTimeout(r,Math.min(1e3,e*1e3+60))
return}ENGINE_VIS.setStrip({on:false})
$("app").classList.remove("onstrip")}
setTimeout(r,2200)
testing=false
run.on=false
run.fail=false
run.rpm=0
$("rpmbox").style.display="none"
$("dragCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
if(!o)sfx("bov")
if(DR.race){const e=DR.race
const t=s.et!=null&&!e.foul?s.et+Math.max(0,e.rt0||0):null
const n=e.et!=null?e.et+e.rt:null
const a=!o&&t!=null&&(n==null||t<n)
s.race={name:e.name,rt:e.rt0,oppRt:+e.rt.toFixed(3),oppEt:e.et,oppMph:e.mph,foul:e.foul,won:a,margin:t!=null&&n!=null?+(n-t).toFixed(3):null}
if(e.friend)s.race.friend=true}if(o&&!s.broke&&(DR.failKind==="turbo"||DR.failKind==="manifold"))s.broke=DR.failKind
if(s.race)s.race.om=dhudOppMarks(DR.race)
s.at=Date.now()
shudStop(2200)
if(DR.night&&i){rnAfterPass(s,o)
annNight(DR.night.stage)}if(s.heat)HOTLAP[DR.hk]={t:Date.now(),egt:Math.max(600,s.heat.egtLine||0)}
if(i)pbPass(s,o)
feelCrowd("drag",{broke:o,won:s.race?s.race.won:undefined,close:!!(s.race&&s.race.margin!=null&&Math.abs(s.race.margin)<.05),pb:!!s.pb})
if(DR.veh&&DR.veh.dlCap)s.swap=swapTag()
{const e=dragPrev()
if(!o&&s.et!=null){if(e)s.prev=e
DPREV={m:dragMarks(s),mode:S.mode,car:S.career}}}t.drag=s
t.dragFailed=o
t.dragFailKind=o?DR.failKind:null
S.last={hash:a.h,cfg:a.cfg,env:n,res:t}
if(typeof dyAfterPass==="function")dyAfterPass(s,o)
const l=s.heat?s.heat.abuse:0
if(career()&&i){addWear(1+l,DR.hk)
const e=DR.hk
C().dragBest=C().dragBest||{}
if(o){C().cert=null
C().rep=Math.max(0,C().rep-2)
if(DR.failKind==="manifold"||DR.failKind==="turbo")logEvent(`Strip: ${DR.failKind==="turbo"?"cooked the turbo":"cracked the exhaust manifold"} on the line: held the ${s.launch&&s.launch.ctl!=="none"?"two-step":"brake"} ${s.launch?s.launch.held.toFixed(1):"?"} s`,"bad")
toast(DR.failKind==="turbo"?"COOKED THE TURBO · pass over":DR.failKind==="manifold"?"CRACKED MANIFOLD · pass over":`BROKE ON THE PASS · ${String(DR.failKind).toUpperCase()}`)}else if(s.et!=null&&s.mph>150&&!s.chute){C().rep=Math.max(0,C().rep-1)
logEvent(`Strip: ${s.et.toFixed(2)} s @ ${s.mph} mph: BLACK-FLAGGED, no parachute`,"bad")
toast("BLACK-FLAGGED · no parachute over 150 mph")}else if(DR.night){}else if(s.race&&!s.race.won){if(!dragStreetOnly())C().rep=Math.max(0,C().rep-1)
logEvent(`Strip: ${s.et!=null?s.et.toFixed(2)+" s":"DNF"}: ${s.race.foul?"red light":"lost to "+s.race.name+" by "+Math.abs(s.race.margin||0).toFixed(3)+" s"}`,"bad")
toast(s.race.foul?"RED LIGHT · entry gone":`LOST by ${Math.abs(s.race.margin||0).toFixed(3)} s`)}else if(s.et!=null){const t=(s.et<7?400:s.et<8?250:s.et<9?150:s.et<10?80:s.et<11?40:s.et<13?20:0)*(s.race?1.5:1)
const n=dragStreetOnly()?0:(s.et<8?3:s.et<10?2:s.et<12?1:0)+(s.race?1:0)
C().cash+=t
C().rep+=n
logEvent(`Strip: ${s.et.toFixed(2)} s @ ${s.mph} mph: ${s.race?"beat "+s.race.name+", ":""}purse ${fmt$(t)}`,t>0?"good":"")
if(!C().dragBest[e]||s.et<C().dragBest[e])C().dragBest[e]=s.et
if(s.et<(C().bestEt||99))C().bestEt=s.et
toast(`${s.et.toFixed(2)} s @ ${Math.round(s.mph)} mph · ${fmt$(t)} purse`)}if(!o)spEvent("drag",{win:!DR.night&&!!(s.race&&s.race.won)&&!s.race.friend&&!(s.mph>150&&!s.chute)})
hud()
checkGoals()}else if(s.broke!=="driveline")toast(o?DR.failKind==="turbo"?"COOKED THE TURBO":DR.failKind==="manifold"?"CRACKED MANIFOLD":"BROKE ON THE PASS":s.et!=null?`${s.et.toFixed(2)} s @ ${Math.round(s.mph)} mph`:"Did not finish")
achCheck({type:"drag",r:s,failed:o,res:t,env:n})
if(s.swap)swapAfter(s)
save()
recompute()
renderTest()
revealVerdict()}function rnOppTrace(e,t){return oppTrace(e.trace,t.broke?t.at*e.et0:Infinity,t.broke?2.5:e.lock.chute?9:6,e.et0+40)}function oppTrace(e,t,n,a){const s=[]
let o=null,i=null
for(const n of e){if(n[0]>t)break
s.push(n)
i=o
o=n}if(!o)return[[.05,0],[1,0]]
let r=o[2]!=null?o[2]/2.23694:i?(o[1]-i[1])/Math.max(.01,o[0]-i[0]):10,l=o[1],d=o[0]
while(r>1&&d<a){d+=.1
r=Math.max(0,r-n*.1)
l+=r*.1
s.push([+d.toFixed(2),+l.toFixed(1)])}return s}function rnPrep(e,t,n){rnVeh(e)
const a=rnLive()
if(!a)return
n.race="night"
const s=1-(a.air[a.stage]||0)*(t.aspKind==="turbo"?.4:1)
if(s!==1){t.torque=t.torque.map(e=>e/s)
if(t.naTorque)t.naTorque=t.naTorque.map(e=>e/s)
t.peakTq/=s}}function rnRace(){const e=rnLive()
if(!e)return
const t=rnOppIdx(e),n=e.field[t-1],a=rnRivalAt(e,e.stage,t),s=e.fmt==="bracket"&&e.stage>=2
const o=a.et!=null?a.et/e.et0:n.mean/e.et0
DR.race={trace:rnOppTrace(e,a),k:o,ro:(e.ro0||0)*o,rt:a.rt,et:a.et,mph:a.mph,foul:false,rt0:null,tree0:null,green:null,name:n.name,ofoul:a.rt<0}
DR.night={stage:e.stage,label:rnStageName(e,e.stage),opp:t,op:a,dialP:s?e.dial:null,dialO:s?a.dial:null,verdict:null}
DR.race.look=rivalLook(n.name,n.car,e.body,null)
DR.race.fx=rnOppFx(e,n,a)
if(s){const t=rnTreeOffsets(e.dial,a.dial)
DR.race.hcP=t.p
DR.race.hcO=t.o}}function rnFrame(e,t,n){const a=DR.race,s=DR.night
if(!a||!s)return
if(a.hcP!=null&&a.tree0!=null&&a.otree0==null){a.otree0=a.tree0+a.hcO*1e3
a.tree0+=a.hcP*1e3
a.ogreen=a.otree0+1500}else if(a.hcP==null&&a.tree0!=null&&a.ogreen==null)a.ogreen=a.tree0+1500
const o=a.ogreen!=null?a.ogreen:a.green,i=a.otree0!=null?(e-a.otree0)/1e3:n,r=oppX(e),l=o!=null&&(e-o)/1e3>=a.rt||a.ofoul&&r>.3
if(s.verdict==null&&(t.phase==="shutdown"||t.phase==="done")&&t.t>0){s.verdict=rnJudgePass(s,t)
if(s.stage>=2&&s.verdict.win&&s.stage===4){s.cheer=true
ENGINE_VIS.stripWin&&ENGINE_VIS.stripWin()
buzz([30,40,30,40,90])}}ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace({round:s.label,nightK:rnNightK(s.stage),pdial:s.dialP,odial:s.dialO,otree:a.otree0!=null?{a1:i>=0,a2:i>=.5,a3:i>=1,green:i>=1.5}:undefined,ort:l?a.rt:undefined,ofoul:!!(a.ofoul&&l),oet:a.et!=null&&r>=402.336?a.et:undefined,omph:a.et!=null&&r>=402.336?a.mph:undefined,win:s.verdict&&s.stage>=2?!!s.verdict.win:undefined})}function rnJudgePass(e,t){const n=DR.race,a=t.marks.find(e=>e.n==="1/4 mi"),s=(SIM.AERO[DR.veh.body]||{}).bars||DR.veh.wbar
const o=rnRng(rnHash(e.label+":"+(n.rt0||0)+":"+Math.round(t.x)))
const i=Math.min(.8,(s?0:Math.max(0,(t.wheelieT-.35)*1.2))+Math.max(0,((t.shakeT||0)-.25)*1))
const r=!DR.failed&&!n.foul&&i>0&&o()<i
const l={rt:n.rt0,et:DR.failed||!a?null:a.t,dial:e.dialP,dq:r,x:t.x},d={rt:n.rt,et:n.et,dial:e.dialO,dq:false,x:e.op.broke?402*e.op.at:402}
const h=rnJudge(l,d,e.dialP!=null)
return{win:h.w===0,why:h.why,margin:h.margin,holeshot:!!h.holeshot&&h.w===0,dq:r,a:l,b:d}}function rnLabelWhy(e,t,n){const a=e.a,s=e.b,o=e.margin!=null?e.margin.toFixed(3):""
switch(e.why){case"red":return e.win?`${t} red-lit (${s.rt.toFixed(3)}): the round is yours`:a.rt!=null&&s.rt!=null&&s.rt<0?`Both red: you went first (${a.rt.toFixed(3)})`:`Red light (${a.rt!=null?a.rt.toFixed(3):"early"}): you left before the green`
case"line":return e.win?`${t} crossed the centreline`:`Crossed the centreline: ${e.dq?"pedalling it":"disqualified"}; the round goes the other way`
case"dnf":return e.win?`${t} broke: a single, and you made a clean pass`:`Didn't make it to the stripe: ${t} takes the round`
case"dnf2":return e.win?"Neither car finished: you got further":"Neither car finished: they got further"
case"bo":return e.win?`${t} broke out by ${o} (ran ${s.et.toFixed(3)} on a ${s.dial.toFixed(2)})`:`Broke out by ${o}: ran ${a.et.toFixed(3)} on a ${a.dial.toFixed(2)} dial`
case"bo2":return e.win?`Both broke out: yours was smaller by ${o}`:`Both broke out: theirs was smaller by ${o}`
default:return n?`${e.win?"Won":"Lost"} on the package by ${o}: RT ${a.rt.toFixed(3)}, ${(a.et-a.dial>=0?"+":"")+(a.et-a.dial).toFixed(3)} on the dial vs ${s.rt.toFixed(3)}, ${(s.et-s.dial>=0?"+":"")+(s.et-s.dial).toFixed(3)}`:e.win?e.holeshot?`Holeshot win by ${o}: they ran ${s.et.toFixed(3)}, quicker than your ${a.et.toFixed(3)}, but your ${a.rt.toFixed(3)} light beat their ${s.rt.toFixed(3)}`:`Won by ${o} to the stripe`:s.et>a.et?`Holeshot by ${t}: you were quicker on the clock but their ${s.rt.toFixed(3)} light beat your ${a.rt.toFixed(3)}; lost by ${o}`:`Lost by ${o} to the stripe`}}function rnAfterPass(e,t){const n=rnLive(),a=DR.night
if(!n||!a||a.stage!==n.stage)return
const s=DR.d.st,o=DR.race,i=n.field[a.opp-1]
if(a.verdict==null)a.verdict=rnJudgePass(a,s)
const r=a.verdict,l=career()&&e.et!=null&&e.mph>150&&!e.chute
const d={stage:n.stage,rt:o.rt0,et:t?null:e.et,mph:t?null:e.mph,sixty:e.sixty?e.sixty.t:null,spin:e.spinTime,shake:+(s.shakeT||0).toFixed(2),foul:!!o.foul,dq:r.dq,dial:a.dialP,tune:{launch:DR.veh.launchRpm,first:DR.veh.first,final:DR.veh.final,psi:DR.veh.tyrePsi||null,shocks:DR.veh.shocks||"medium"}}
n.passes.push(d)
n.last=d
const h=n.fmt==="bracket",c=i.name
let p,u=null,f=t||l
if(n.stage<2){n.q[n.stage][0]=d
for(let e=1;e<8;e++)n.q[n.stage][e]=rnRivalAt(n,n.stage,e)
p=t?"Broke on the qualifying pass: out of the night":l?"Black-flagged at tech: no parachute over 150 mph":`${d.et!=null?d.et.toFixed(3)+" @ "+Math.round(d.mph):"no time"}${h?"":": "+(d.et!=null?"it counts toward your seed":"keep the other run")}`
n.hist.push({stage:n.stage,label:a.label,opp:a.opp,p:d,o:a.op,text:p})
if(!f&&!h&&d.et!=null)a.seed=rnSeeds(n).indexOf(0)+1
if(f){rnFinish(n,9)}else if(++n.stage===2){n.seeds=rnSeeds(n)
if(h)n.dial=rnSuggest(n)
n.rounds=[rnPairs(n.seeds).map(([e,t])=>({a:e,b:t,win:null}))]
rnResolve(n,0)}}else{const e=n.stage-2,s=n.rounds[e].find(e=>e.a===0||e.b===0)
u=!f&&r.win
if(f&&!r.win)u=false
p=t?`Broke: ${c} takes the round`:l?"Black-flagged at tech: no parachute over 150 mph":rnLabelWhy(r,c,h)
const o=s.a===0?"pa":"pb",i=s.a===0?"pb":"pa"
s[o]=d
s[i]=a.op
s.win=u?0:a.opp
s.why=r.why
s.margin=r.margin
s.text=p
n.hist.push({stage:n.stage,label:a.label,opp:a.opp,p:d,o:a.op,win:u,text:p})
if(u)n.won++
if(!u||f){for(let t=e;t<3;t++){rnResolve(n,t)
if(t<2&&!n.rounds[t+1])n.rounds[t+1]=rnNextPairs(n.rounds[t])}rnFinish(n,e===0?5:e===1?3:2)}else if(e===2)rnFinish(n,1)
else{n.stage++
n.rounds[e+1]=rnNextPairs(n.rounds[e])
rnResolve(n,e+1)
if(h)n.dial=n.dial||rnSuggest(n)}}e.night={fmt:n.fmt,stage:d.stage,seed:a.seed||null,label:a.label,opp:c,car:i.car,win:u,text:p,dialP:a.dialP,dialO:a.dialO,oppRt:a.op.rt,oppEt:a.op.et,oppMph:a.op.mph,oppBroke:!!a.op.broke,place:n.done?n.place:null}
if(e.race){e.race.won=u===true
if(r.margin!=null)e.race.margin=(u==null?r.win:u)?r.margin:-r.margin}rnSetN(n)
const g=n.done?`${RN_PLACE[n.place].toUpperCase()}${n.paid?" · "+fmt$(n.paid):""}`:d.stage<2?`${a.label} · ${d.et!=null?d.et.toFixed(3):"NO TIME"}`:`${u?"WON":"OUT"} · ${a.label}`
setTimeout(()=>{if(e.pb)setTimeout(()=>toast(g),2800)
else toast(g)},0)}function rnFinish(e,t){if(e.done)return
e.done=true
e.place=t
e.out=t!==1
const n=e.street?t===1?2:t===2?1:0:e.won+(t===1?2:0)+(e.fmt==="elim"&&e.seeds&&e.seeds[0]===0?1:0),a=Math.round(e.purse*RN_PAY[t]/50)*50
e.paid=a
e.rep=n
const s=(e.passes||[]).filter(e=>e.et!=null).reduce((e,t)=>e&&e.et<=t.et?e:t,null)
e.best=s?{et:s.et,mph:s.mph}:null
const o=recs()
o.nightsRun=(o.nightsRun||0)+1
if(t===1)o.nightsWon=(o.nightsWon||0)+1
if(e.quick){o.brRun=(o.brRun||0)+1
if(t===1)o.brWon=(o.brWon||0)+1}if(!(o.bestFinish<=t))o.bestFinish=t
const i=SIM.AERO[e.body].n,r=e.hist[e.hist.length-1]
if(career()){C().cash+=a
C().rep+=n
logEvent(`Race night · ${i} ${e.fmt==="bracket"?"bracket":"heads-up"}: ${t===1?"WON: beat "+rnPart(e,r.opp).name+" in the final":e.left?"left the night":RN_PLACE[t].toLowerCase()+(r&&r.text?", "+r.text.split(": ")[0].toLowerCase():"")}${s?", best "+s.et.toFixed(2):""}: purse ${fmt$(a)}${n?", +"+n+" rep":""}`,t<=2?"good":a>0?"":"bad")
spEvent("night",{win:t===1,finish:t>1&&t<=3,noCount:!!e.left&&t===9})
hud()
checkGoals()}}function rnLeave(){const e=rnLive()
if(!e||testing)return
if(!sure(e.stage<2?"Leave the night? Your entry is gone and you go home without a seed.":"Leave the night? You forfeit this round and take the purse for going out here.","Leave"))return
if(e.stage>=2){const t=e.stage-2,n=e.rounds[t].find(e=>e.a===0||e.b===0)
n.win=n.a===0?n.b:n.a
n.why="left"
n.text="Didn't come to the line"
e.hist.push({stage:e.stage,label:rnStageName(e,e.stage),opp:n.win,win:false,text:"Left the night: forfeit"})
e.left=true
for(let n=t;n<3;n++){rnResolve(e,n)
if(n<2&&!e.rounds[n+1])e.rounds[n+1]=rnNextPairs(e.rounds[n])}rnFinish(e,t===0?5:t===1?3:2)}else{e.left=true
e.hist.push({stage:e.stage,label:rnStageName(e,e.stage),text:"Left the night"})
rnFinish(e,9)}rnSetN(e)
save()
renderTest()
toast("Loaded up and went home")}function rnRunBtn(){const e=rnCur(),t=$("runTest")
if(testing)return
if(!e){if(RN_FMT[S.env.dragFmt]){t.textContent=S.env.dragQuick?`Enter bracket night${career()?" · entry":""}`:`Enter the night · ${RN_FMT[S.env.dragFmt].toLowerCase()}${career()?" · entry":""}`
$("dynoHint").innerHTML=`<b>${S.env.dragQuick?"Bracket night":"Race night"}</b> · ${career()?"the entry is charged when you go in; ":""}${S.env.dragQuick?"straight to round one, no time trials; up to three rounds.":`two ${S.env.dragFmt==="bracket"?"time trials":"qualifying passes"}, then up to three rounds.`} Space or the big button drives every pass, same as a single run.`}return}if(e.done){t.textContent="Close the night"
$("dynoHint").innerHTML=""
return}const n=rnOppIdx(e),a=fuelBill()
t.textContent=`Stage · ${rnStageName(e,e.stage).toLowerCase().replace(/^./,e=>e.toUpperCase())} vs ${e.field[n-1].name.split(" ")[0]}${career()&&a?" · fuel "+fmt$(a):""}`
$("dynoHint").innerHTML=e.fmt==="bracket"?`<b>Bracket</b> · your dial ${e.stage>=2?e.dial.toFixed(2):"— set after the time trials"}. Leave on the green of <i>your</i> tree; a red light loses outright.`:`<b>Heads-up</b> · first to the stripe. Your reaction time counts: a good light is under 0.100.`}function rnHud(e){const t=DR.night,n=DR.race
if(!t)return
const a=$("dragLive")
let s=`${t.label} · vs ${esc(n.name)}`
if(t.dialP!=null)s+=` · dial ${t.dialP.toFixed(2)} vs ${t.dialO.toFixed(2)}`
if(e.phase==="staged"&&n.hcP!=null&&n.otree0==null)s+=n.hcP>0?` · you go ${n.hcP.toFixed(2)} s after them`:n.hcO>0?` · ${n.hcO.toFixed(2)} s head start`:""
if(t.verdict&&t.stage>=2)s+=` · <b style="color:${t.verdict.win?"var(--good)":"var(--crit)"}">${t.verdict.win?"WIN":"LOSS"}</b>`
if(DR.hudOn)a.insertAdjacentHTML("afterbegin",`<div class="peak rnhud" style="grid-column:1/-1;padding:6px 10px"><span style="margin:0">${s}</span></div>`)
if(t.cheer&&e.phase==="shutdown"&&ENGINE_VIS.stripPb().shot==="crowd")dragBtnText("WON THE NIGHT","tap to go back to the car")}function rnTuneSet(e,t,n){t=Math.min(n.hi,Math.max(n.lo,t))
if(e==="launch"){t=Math.round(t/100)*100
if(SIM.launchTech(S.cfg).launchCtl!=="none")S.cfg.twoStepRpm=t
else S.env.launchRpm=t}else if(e==="psi")S.env.tyrePsi=+t.toFixed(1)
else S.env[e]=+t.toFixed(2)}$("envBox").addEventListener("input",e=>{const t=e.target,n=t.dataset&&t.dataset.rnr,a=rnCur()
if(!n||!a||a.done||testing)return
rnTuneSet(n,parseFloat(t.value),rnTuneLim(a,n))
const s=rnTuneLim(a,n),o=$("rnv-"+n)
if(o)o.textContent=n==="launch"?s.v.toLocaleString():n==="psi"?s.v.toFixed(1)+" psi":s.v.toFixed(2)+":1"})
$("envBox").addEventListener("click",e=>{const t=e.target.closest("[data-rn]")
if(!t)return
const n=t.dataset.rn,a=rnCur()
if(n==="done"){rnSetN(null)
save()
renderTest()
return}if(n==="leave"){rnLeave()
return}if(!a||a.done||testing)return
if(n==="tune"){const e=t.dataset.k,n=rnTuneLim(a,e)
rnTuneSet(e,n.v+n.step*+t.dataset.d,n)
buzz(3)}else if(n==="shock"){S.env.shocks=t.dataset.k}else if(n==="dial"){a.dial=+(a.dial+.01*+t.dataset.d).toFixed(2)
rnSetN(a)}else if(n==="dialsug"){a.dial=rnSuggest(a)
rnSetN(a)}else if(n==="freshen"){const e=rnFreshCost(quick)
if(!career())return
if(C().cash<e){toast("Not enough cash for a freshen")
return}C().cash-=e
wearFresh()
logEvent(`Freshened ${engineName()} between rounds: ${fmt$(e)}`)
hud()
toast("Rings, bearings and a hone: like new")}save()
const s=$("panel").scrollTop
renderEnv()
$("panel").scrollTop=s})
async function shareSlip(e){try{await document.fonts.ready}catch(e){}const t=slipCanvas(e)
const n=await new Promise(e=>t.toBlob(e,"image/png"))
const a=window.claude&&window.claude.use?await window.claude.use("downloads"):null
if(a){try{await a.save({filename:"timing-slip.png",data:n})
toast("Slip saved")}catch(e){if(e&&e.code!=="declined")toast("Couldn't save the slip here")}return}const s=new File([n],"timing-slip.png",{type:"image/png"})
if(navigator.share&&navigator.canShare&&navigator.canShare({files:[s]})){try{await navigator.share({files:[s],title:"Timing slip"})
return}catch(e){}}const o=document.createElement("a")
o.href=URL.createObjectURL(n)
o.download="timing-slip.png"
o.click()
setTimeout(()=>URL.revokeObjectURL(o.href),5e3)}function pullRunBtn(){if(testing)return
const e=$("runTest")
if(PO)e.textContent="Hook up · PULL-OFF · sled +15%"
else if(pullFmt()==="series"){const t=pullSerPeek(S.env.pullCls)
e.textContent=e.textContent.replace("truck pull",`series round ${t.round+1} of ${PULL_SER_N}`)}}function pullBtnText(e,t){const n=$("pullBtn")
const a=e+"|"+(t||"")
if(n.dataset.k===a)return
n.dataset.k=a
n.innerHTML=e+(t?`<small style="display:block;font-size:12px;letter-spacing:.5px;margin-top:2px">${t}</small>`:"")}function pullBreak(e){PR.failed=true
PR.failKind=e
if(e==="driveline"&&PR.p&&PR.p.st&&PR.p.st.dtMsg)toast(PR.p.st.dtMsg.toUpperCase()+" · the engine is fine")
run.fail=true
run.failKind=FAIL_VISUAL[e]||(e==="turbo"?"turbo":e==="piston"?"knock":"rod")
failFlash()}function pullStart(){$("app").classList.add("onstrip")
const e=pullEnvFix(),t=stdEnv(wxEnv("pull_sled"))
const n=SIM.dragPrep(S.cfg,t)
const a=wearInfo(n)
if(a&&a.w>0){const e=1-.05*Math.min(1,a.w)
n.torque=n.torque.map(t=>t*e)
if(n.naTorque)n.naTorque=n.naTorque.map(t=>t*e)
n.power=n.power.map(t=>t*e)
n.peakTq*=e
n.peakHp*=e
n.wornBy=Math.round((1-e)*100)}const s=testSnap(),o=hKey(s.h),i=pullVeh(e),r=PO?PO.fseed:pullSeed(e)
if(career()&&!PO&&pullFmt()==="night")(C().pullWk=C().pullWk||{})[e]=C().week
i.seed=career()?r+7919*(C().pullHooks=(C().pullHooks||0)+1)>>>0:Math.floor(Math.random()*1e9)
if(a&&a.w>=1)i.wornAt=2+Math.random()*4
const l=PO?{fmt:PO.fmt,field:PO.field,track:poTrack(),draw:null,n:PO.field.length+1}:pullEvent(e,r,true)
if(l.track)i.track=l.track
if(PO){i.sledK=1.15
PO.r1.poRan=true}const d=SIM.pullRunaway?SIM.pullRunaway(n,s.cfg,a?a.w:0):{p:0}
if(d.p>0)i.runaway={p:d.p}
if(window.PULL_FORCE_RA===false)delete i.runaway
else if(window.PULL_FORCE_RA!=null)i.runaway={p:1,at:+window.PULL_FORCE_RA}
const h=SIM.pullRun(n,i),c=l.field
PR={p:h,res:n,env:t,veh:i,k:e,hk:o,field:c,fseed:r,snap:s,ev:l,fmt:l.fmt,po:!!PO,trk:l.track,last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,lead:Math.max(...c.map(e=>e.ft)),kind:SIM.PULL_CLASSES[e].veh.kind}
if(S.env.pullDrive==="auto"){PR.auto=true
PR.drv=SIM.pullDriver(i.seed)
PR.goAt=performance.now()+900}ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("pullCtl").style.display=""
$("pullBtn").dataset.k=""
if(PR.auto)pullBtnText("AUTO","hooked up: tap to drive it yourself")
else pullBtnText("HOLD TO PULL","let go to ease off: keep the slip in the green")
$("pullBtn").disabled=false
$("testProg").classList.remove("done")
sfx("start")
feelStart("pull",.9)
pullHud(h.st)
scrollCtlIntoView("pullCtl")
const p=()=>{if(!PR||PR.finished)return
const t=performance.now()
const n=Math.min(.25,(t-PR.last)/1e3)
PR.last=t
let a=h.st
if(!PR.auto)a=h.step(n,PR.down&&!PR.failed?1:0)
else if(a.phase==="stage"&&t<PR.goAt)a=h.step(n,0)
else{let e=n
while(e>1e-9&&!a.done&&PR.auto){const t=Math.min(.02,e)
e-=t
if(PR.drv.kill(a))pullKill()
a=h.step(t,PR.failed?0:PR.drv.foot(a))}if(e>1e-9&&!a.done)a=h.step(e,PR.down&&!PR.failed?1:0)}if(a.broke&&!PR.failed)pullBreak(a.broke)
if(a.raOn&&!PR.raSeen&&!a.killed&&!a.done&&!PR.failed){PR.raSeen=true
sfx("runaway")
buzz([120,60,120,60,120])
pullHud(a,true)
const e=$("panel"),t=$("killBtn").getBoundingClientRect(),n=e.getBoundingClientRect(),s=Math.min(n.bottom,tabsTop())-8
if(t.bottom>s||t.top<n.top)e.scrollTop+=t.bottom>s?t.bottom-s:t.top-n.top-4}if(a.done&&PR.doneAt==null){PR.doneAt=t
const e=a.x*3.28084,n=!!a.full,s=PR.failed||!!a.broke,o=PR.field.filter(e=>e.full),i=e-(PR.po?Math.max(...o.map(e=>e.po||0)):PR.lead),r=PR.po||!n?i>0:!o.length
feelEnd({broke:s,tone:r?"win":n?"good":"even",big:n?"FULL PULL":e.toFixed(1)+" ft",sub:r?PR.po?"you won the pull-off":"out front":n?PR.po?"":"pull-off next":(-i).toFixed(1)+" ft off the lead",crowd:{broke:s,full:n}})}if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:true,phase:a.phase,x:a.x,v:a.v,boxFrac:a.boxFrac,slip:a.slip,hop:a.hop,smoke:a.smoke||0,rpm:PR.failed||PR.killed?run.rpm:a.rpm,vehicle:PR.kind,full:a.full,night:!!S.night,cls:e,distFt:a.x*3.28084,dt:n,throttle:a.foot,boost:a.boost,sweet:a.sweet,failed:PR.failed,failKind:PR.failed?run.failKind:null,hitch:i.hitch,ballast:i.ballast,tyre:i.tyre,hp:PR.res&&PR.res.peakHp||0,track:PR.trk||undefined,runaway:a.raOn&&!a.killed&&!PR.failed?Math.max(.2,a.ra):0,killed:!!a.killed})
pullHud(a)
feelFrame({on:a.phase!=="stage"&&!a.done&&!PR.failed,v:a.v})
run.on=true
if(PR.failed||PR.killed)run.rpm=Math.max(0,run.rpm-380)
else if(a.done)run.rpm+=(i.idle-run.rpm)*Math.min(1,n*3)
else run.rpm=a.rpm
run.load=PR.failed||a.done?0:a.foot
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*a.x/SIM.PULL_FULL)+"%"
const s=a.full?2600:1800
if(!a.done||t-PR.doneAt<s&&!PR.skip||PR.failed&&run.rpm>0&&!PR.skip)requestAnimationFrame(p)
else pullFinish()}
requestAnimationFrame(p)}function pullHud(e,t){if(!PR||!hudDue(PR,e,t))return
const n=e.x*3.28084,a=e.sweet,s=Math.round(a[0]*100),o=Math.round(a[1]*100),i=Math.round(e.slip*100)
const r=PR.failed?"broke":e.full?"full":""
const l=PR.failed?PR.failKind==="runaway"?"GRENADED":"BROKE":e.killed?e.done?"killed":"KILLED: rolling":e.raOn?"RUNAWAY":e.full?"FULL PULL":e.done?e.stopWhy==="spun"?"spun out":e.stopWhy==="lifted"?"lifted":"stopped":e.phase==="stage"?"hooked to the sled":Math.round(e.v*2.237)+" mph"
const d=PR.field.map(e=>`<i class="mk${e.ft===PR.lead?" lead":""}" style="left:${Math.min(99.5,e.ft/3)}%"></i>`).join("")
const h=PR.res.boostTarget||0
const c=e.raOn&&!e.killed&&!e.done&&!PR.failed,p=PR.veh.redline
$("pullLive").innerHTML=`${PR.po?`<div class="ph pobanner"><b>PULL-OFF</b>the sled is heavier: +15% on the box</div>`:""}${c?`<div class="ph rawarn"><div class="ph-lbl" style="margin-top:0"><span><b>RUNAWAY</b> · ${Math.round(e.rpm/10)*10} rpm</span><span>redline ${p}</span></div><div class="ph-bar"><i class="fill ra" style="width:${Math.min(100,Math.round(100*(e.rpm-p*.8)/(p*.75)))}%"></i><i class="mk lead" style="left:${Math.round(100*.2/.75)}%"></i></div><div class="ph-lbl"><span>pedal does nothing: hit KILL${document.documentElement.classList.contains("desk")?" (K)":""}</span><span><b>${Math.max(0,e.raWin-e.raT).toFixed(1)} s</b></span></div></div>`:""}<div class="ph"><div class="ph-top ${r}"><b>${n.toFixed(1)}<i>ft</i></b><span>${l}${e.phase!=="stage"&&!e.done?"<br>"+e.t.toFixed(1)+" s":""}</span></div>\n    <div class="ph-bar"><i class="fill" style="width:${Math.min(100,n/3)}%"></i>${d}</div><div class="ph-lbl"><span>0</span><span>leader <b>${PR.lead>=300?"FULL":PR.lead.toFixed(1)+" ft"}</b></span><span>300 ft</span></div>${PR.trk?`<div class="ph-lbl"><span>Track <b>${pullTrkName(PR.trk)}</b></span><span>${PR.po?"re-worked":"draw "+ordN((PR.ev.draw||0)+1)+" of "+PR.ev.n}</span></div>`:""}</div>\n    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheel slip <b>${i}%</b></span><span>sweet ${s}–${o}%</span></div>\n    <div class="ph-bar"><i class="sw" style="left:${s}%;width:${o-s}%"></i><i class="nd ${e.slip>a[1]+.1?"hot":e.slip>=a[0]&&e.slip<=a[1]+.02?"ok":""}" style="left:${Math.min(99,i)}%"></i>${PR.auto?`<i class="pd" style="width:${Math.round(e.foot*100)}%"></i>`:""}</div>${PR.auto?`<div class="ph-lbl"><span>Auto · pedal <b>${Math.round(e.foot*100)}%</b></span><span>${e.raOn&&!e.killed&&!e.done?"going for KILL":e.done?"":e.slip>a[1]+.03?"backing off":e.slip<a[0]?"leaning in":"holding it"}</span></div>`:""}\n    <div class="ph-lbl"><span>Sled box <b>${Math.round(e.boxFrac*100)}%</b> to the pan</span><span>${e.hop>.3?`<b style="color:var(--warn)">HOPPING</b>`:e.lift>.85?`<b style="color:var(--warn)">front light</b>`:""}</span></div>\n    <div class="ph-bar"><i class="fill" style="width:${Math.round(e.boxFrac*100)}%"></i></div></div>\n    <div class="ph-row"><div class="peak"><b>${Math.round(e.rpm/10)*10}</b><span>rpm</span></div><div class="peak"><b>${h>0?bv(e.boost):"—"}<i>${h>0?pU():""}</i></b><span>boost</span></div><div class="peak"><b style="color:${e.egt>900?"var(--crit)":e.egt>780?"var(--warn)":""}">${Math.round(e.egt)}<i>°C</i></b><span>EGT</span></div></div>`
const u=$("killBtn")
if(u.style.display!==(c?"":"none"))u.style.display=c?"":"none"
if(PR.failed)pullBtnText(PR.failKind==="runaway"?"GRENADED · DQ":PR.failKind==="turbo"?"TURBO GONE":PR.failKind==="piston"?"MELTED A PISTON":"BROKE","tap to skip")
else if(e.killed)pullBtnText(e.done?`KILLED · ${uV(n,"ft").toFixed(1)} ${uL("ft").toUpperCase()}`:"KILLED","good kill: tap to skip")
else if(c)pullBtnText("RUNAWAY","the pedal does nothing: hit the kill switch")
else if(e.done)pullBtnText(e.full?"FULL PULL!":`${uV(n,"ft").toFixed(1)} ${uL("ft").toUpperCase()}`,"tap to skip")
else if(PR.auto)pullBtnText("AUTO",e.phase==="stage"?"hooked up: tap to drive it yourself":"auto driver on it: tap to take over")
else if(e.phase==="stage")pullBtnText("HOLD TO PULL","let go to ease off: keep the slip in the green")
else if(PR.down)pullBtnText(e.slip>a[1]+.1?"SPINNING: EASE OFF":"ON IT",e.slip>a[1]+.1?"let go a moment, then back on":"hold the slip in the green")
else pullBtnText("EASED OFF","hold to get back on it")}function pullPress(){if(!PR||PR.finished)return
const e=PR.p.st
if(e.done||PR.failed){pullSkip()
return}if(PR.auto){PR.auto=false
PR.took=e.phase==="stage"?0:e.x*3.28084
toast(e.raOn&&!e.killed?"You have it: hit KILL":"You have it: hold to pull")}PR.down=true
if(e.phase==="stage")buzz([20])}function pullRelease(){if(!PR)return
PR.down=false}function pullKill(){if(!PR||PR.finished||!PR.p)return false
const e=PR.p.st
if(!e.raOn||e.killed||e.done||PR.failed||!PR.p.kill())return false
PR.killed=true
run.rpm=0
run.load=0
sfx("kill")
buzz([90])
screenFlash("rgba(240,236,226,.3)",160)
pullHud(e,true)
return true}function pullRedraw(){const e=lastForChart()
if(S.env.testType==="pull_sled"&&e&&e.pull)drawPullTrace(e.pull)}function pullSkip(){if(!PR||PR.finished)return
if(ENGINE_VIS.pullSkip)ENGINE_VIS.pullSkip()
PR.skip=true}function pullFinish(){if(!PR||PR.finished)return
PR.finished=true
const{p:e,res:t,env:n,k:a,snap:s}=PR
const o=e.result()
if(PR.drv)o.auto=PR.took!=null?{took:Math.round(PR.took*10)/10}:{}
const i=PR.failed
const r=SIM.PULL_CLASSES[a]
const l=testSame(s)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:false})
$("app").classList.remove("onstrip")}},2200)
testing=false
run.on=false
run.fail=false
run.rpm=0
$("rpmbox").style.display="none"
$("pullCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const d=!!PR.po,h=PO,c=PR.field.filter(e=>e.full)
if(!d&&o.full&&!i&&c.length){const e=pullRand(PR.fseed+99)
c.forEach(t=>{t.po=Math.round((232+e()*58)*10)/10})
PO={k:a,r1:o,res:t,env:n,field:PR.field,fseed:PR.fseed,ev:PR.ev,fmt:PR.fmt,veh:PR.veh,hash:PR.snap.h,snap:PR.snap,hk:PR.hk,n:c.length}}else if(d)PO=null
const p={k:a,res:t,env:n,field:d?h.field:PR.field,isPO:d,first:d?h.r1:o,po:d?i?0:o.distFt:null,failed:i,failKind:PR.failKind,fmt:PR.fmt,ev:PR.ev,veh:PR.veh,fseed:PR.fseed,pending:!!PO&&!d,snap:PR.snap,hk:PR.hk}
feelCrowd("pull",{broke:i,full:o.full&&!i})
PR.p=null
pullSettle(o,p)}$("killBtn").addEventListener("pointerdown",e=>{e.preventDefault()
pullKill()})
$("killBtn").addEventListener("click",()=>pullKill());(()=>{const e=$("pullBtn")
holdBtn(e,()=>PR,pullPress,pullRelease,e=>{if(!e.p)return
if(e.p.st.done||e.failed)pullSkip()})})()
function bogBtnText(e,t){const n=$("bogBtn")
const a=e+"|"+(t||"")
if(n.dataset.k===a)return
n.dataset.k=a
n.innerHTML=e+(t?`<small style="display:block;font-size:12px;letter-spacing:.5px;margin-top:2px">${t}</small>`:"")}function bogBreak(e){BR.failed=true
BR.failKind=e
run.fail=true
run.failKind=FAIL_VISUAL[e]||(e==="turbo"?"turbo":e==="piston"?"knock":"rod")
failFlash()}function bogStart(){$("app").classList.add("onstrip")
const e=bogEnvFix(),t=stdEnv()
const n=SIM.bogPrep(S.cfg,t)
const a=wearInfo(n)
if(a&&a.w>0){const e=1-.05*Math.min(1,a.w)
n.torque=n.torque.map(t=>t*e)
if(n.naTorque)n.naTorque=n.naTorque.map(t=>t*e)
n.power=n.power.map(t=>t*e)
n.peakTq*=e
n.peakHp*=e
n.wornBy=Math.round((1-e)*100)}const s=testSnap(),o=hKey(s.h),i=bogVeh(e),r=bogSeed(e),l=bogNight(r),d=bogField(e,r)
if(career())(C().bogWk=C().bogWk||{})[e]=C().week
i.seed=career()?r+7919*(C().bogRuns=(C().bogRuns||0)+1)>>>0:Math.floor(Math.random()*1e9)
i.night=l
if(a&&a.w>=1)i.wornAt=1.5+Math.random()*4
const h=SIM.bogRun(n,i),c=SIM.BOG_CLASSES[e],p=c.veh.pitK||1
const u=d.slice().sort(bogCmp)[0]
BR={p:h,res:n,env:t,veh:i,k:e,hk:o,snap:s,seed:r,night:l,field:d,lead:u,pitK:p,pit:{seed:l.seed,len:l.len,cons:l.cons,depth:l.depth,hz:l.hz,pitK:p},auto:S.env.bogDrive==="auto",last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,slaps:0,hz:0,slapT:0,color:BOG_COLORS[e]}
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("bogCtl").style.display=""
$("bogBtn").dataset.k=""
$("bogBtn").disabled=false
bogBtnText(BR.auto?"START THE RUN":"HOLD TO DRIVE",BR.auto?"the driver takes it from here":"hold for throttle · let go to feather the wheelspin")
$("testProg").classList.remove("done")
sfx("start")
feelStart("bog",.75)
bogHud(h.st)
scrollCtlIntoView("bogCtl")
const f=()=>{if(!BR||BR.finished)return
const t=performance.now()
const n=Math.min(.25,(t-BR.last)/1e3)
BR.last=t
const a=h.st
let s=n
while(s>1e-6&&!a.done){const e=Math.min(.02,s)
s-=e
h.step(e,bogThr(a))}if(a.broke&&!BR.failed)bogBreak(a.broke)
if(a.done&&BR.doneAt==null){BR.doneAt=t
const e=BR.failed||!!a.broke,n=a.cleared&&!e,s=n?a.tOut-a.tPit:null,o=Math.max(0,a.x),i={me:true,cleared:n,t:s,m:o,broke:e},r=!e&&!BR.field.some(e=>bogCmp(e,i)<0)
feelEnd({broke:e,tone:r?"win":n?"good":"even",big:n?"THROUGH":o.toFixed(1)+" m",sub:n?s.toFixed(2)+" s in the mud"+(r?", the quickest":""):r?"the furthest in":{stalled:"stalled",highcentre:"high-centred",dug:"dug in",bogged:"bogged down",packed:"packed up",lifted:"lifted"}[a.stopWhy]||"stuck",crowd:{broke:e,cleared:n}})}let o=0
if(a.phase==="pit"&&BR.ph!=="pit")o=1
if(a.hzHit.length>BR.hz){BR.hz=a.hzHit.length
o=Math.max(o,.8)}if(a.slaps>BR.slaps){BR.slaps=a.slaps
o=Math.max(o,.9)}if(o&&typeof foley==="function")foley("mud",{gain:.6+.4*o})
if(o){sfx("mudslap")
if(!a.done)feelHit("land",.5*o)}else if(a.phase==="pit"&&!a.done&&a.slip>.2&&t-BR.slapT>Math.max(140,520-600*a.slip)){BR.slapT=t
sfx("mudslap")}BR.ph=a.phase
const r=Math.max(-50,a.x),l=SIM.bogDepth(BR.night,r)*BR.pitK,d=SIM.bogDepth(BR.night,r-3.6)*BR.pitK
if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:true,phase:a.phase,x:a.x,v:a.v,wspd:a.w*SIM.BOG_CLASSES[e].veh.tyreDia*.0254/2,slip:a.slip,sink:a.sink,y:a.y,vy:a.vy,dFront:l,dRear:d,rpm:BR.failed?run.rpm:a.rpm,throttle:a.foot,smoke:BR.res.diesel?Math.min(1,(BR.res.smoke||0)/60):.1,cls:e,tyre:i.tyre,color:BR.color,night:!!S.night,len:BR.night.len,cons:BR.night.cons,pit:BR.pit,mudKg:a.mudKg,pack:a.pack,slap:o,cleared:a.cleared,failed:BR.failed,belly:a.belly,dig:a.dig,why:a.stopWhy,rw:SIM.BOG_CLASSES[e].veh.tyreDia*.0254/2,dt:n})
bogHud(a)
feelFrame({on:a.phase!=="stage"&&!a.done&&!BR.failed,v:a.v})
run.on=true
if(BR.failed)run.rpm=Math.max(0,run.rpm-380)
else if(a.done||a.stalled)run.rpm=a.stalled?Math.max(0,run.rpm-260):run.rpm+(i.idle-run.rpm)*Math.min(1,n*3)
else run.rpm=a.rpm
run.load=BR.failed||a.done?0:a.foot
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*Math.max(0,a.x)/BR.night.len)+"%"
const c=a.cleared?2400:1800
if(!a.done||t-BR.doneAt<c&&!BR.skip||BR.failed&&run.rpm>0&&!BR.skip)requestAnimationFrame(f)
else bogFinish()}
requestAnimationFrame(f)}function bogThr(e){if(!BR.auto)return BR.down&&!BR.failed?1:0
if(e.phase==="stage")return BR.go?1:0
return BR.failed?0:BR.p.auto(1)}function bogHud(e,t){if(!BR||!hudDue(BR,e,t))return
const n=BR.night.len,a=Math.max(0,e.x),s=e=>Math.min(100,100*e/n)
const o=BR.failed?"broke":e.cleared?"full":""
const i=BR.failed?"BROKE":e.cleared?"THROUGH!":e.done?{stalled:"stalled",highcentre:"high-centred",dug:"dug in",bogged:"bogged down",packed:"packed up",lifted:"lifted"}[e.stopWhy]||"stuck":e.phase==="stage"?"at the line":e.phase==="runup"?`${Math.round(-e.x)} m to the mud`:Math.round(e.v*2.237)+" mph"
const r=e.tPit!=null?(e.cleared?e.tOut:e.t)-e.tPit:0,l=e.cleared?`${r.toFixed(2)}<i>s</i>`:`${a.toFixed(1)}<i>m</i>`
const d=BR.field.map(e=>`<i class="mk${e===BR.lead?" lead":""}" style="left:${Math.min(99.5,s(e.cleared?n:e.m))}%"></i>`).join("")
const h=e.sweet,c=Math.round(e.slip*100),p=Math.round(BR.p.digS*100),u=e.bogBand,f=BR.veh.redline,g=Math.min(100,Math.round(100*e.rpm/(f*1.05))),m=Math.round(100*u[1]/(f*1.05))
const b=e.phase==="pit"?e.depth:0,v=BR.lead
$("bogLive").innerHTML=`<div class="ph"><div class="ph-top ${o}"><b>${l}</b><span>${i}${e.phase==="pit"&&!e.done?"<br>"+r.toFixed(1)+" s in the mud":""}</span></div>\n    <div class="ph-bar"><i class="fill" style="width:${s(a)}%"></i>${d}</div><div class="ph-lbl"><span>0</span><span>leader <b>${v?bogScore(v):"—"}</b></span><span>${n} m</span></div>\n    <div class="ph-lbl"><span>Mud <b>${esc(BR.night.name)}</b></span><span>${e.phase==="pit"?`depth <b>${Math.round(b*100)} cm</b>`:`${SIM.BOG_CLASSES[BR.k].n}`}</span></div></div>\n    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheelspin <b>${c}%</b></span><span>${e.pack>.5?`<b style="color:var(--warn)">LUGS PACKED</b>`:e.dig>.4?`<b style="color:var(--crit)">DIGGING</b>`:e.belly>.3?`<b style="color:var(--crit)">ON THE FRAME</b>`:e.air?`<b style="color:var(--info)">AIRBORNE</b>`:`dig past ${p}%`}</span></div>\n    <div class="ph-bar"><i class="sw" style="left:${Math.round(h[0]*100)}%;width:${Math.round((h[1]-h[0])*100)}%"></i><i class="mk" style="left:${p}%"></i><i class="nd ${e.slip>BR.p.digS?"hot":e.slip>=h[0]&&e.slip<=h[1]+.06?"ok":""}" style="left:${Math.min(99,c)}%"></i></div>\n    <div class="ph-lbl"><span>rpm <b style="color:${e.phase==="pit"&&e.rpm<u[1]?"var(--crit)":""}">${Math.round(e.rpm/10)*10}</b></span><span>${e.stalled?`<b style="color:var(--crit)">STALLED</b>`:e.phase==="pit"&&e.rpm<u[1]?`<b style="color:var(--warn)">BOGGING</b>`:`bog under ${u[1].toLocaleString()}`}</span></div>\n    <div class="ph-bar"><i class="zone" style="left:0;width:${m}%"></i><i class="fill" style="width:${g}%"></i></div></div>\n    <div class="ph-row"><div class="peak"><b>${Math.round(e.v*2.237)}</b><span>mph</span></div><div class="peak"><b style="color:${e.cool>118?"var(--crit)":e.cool>108?"var(--warn)":""}">${Math.round(e.cool)}<i>°C</i></b><span>water</span></div><div class="peak"><b style="color:${e.egt>900?"var(--crit)":e.egt>800?"var(--warn)":""}">${Math.round(e.egt)}<i>°C</i></b><span>EGT</span></div></div>`
if(BR.failed)bogBtnText(BR.failKind==="head_lift"?"COOKED IT":BR.failKind==="turbo"?"TURBO GONE":BR.failKind==="piston"||BR.failKind==="crown_temp"?"MELTED A PISTON":"GRENADED","tap to skip")
else if(e.done)bogBtnText(e.cleared?`THROUGH · ${r.toFixed(2)} S`:`${a.toFixed(1)} M`,"tap to skip")
else if(BR.auto)bogBtnText(e.phase==="stage"?"START THE RUN":"AUTO DRIVER",e.phase==="stage"?"the driver takes it from here":"tap to skip to the result")
else if(e.phase==="stage")bogBtnText("HOLD TO DRIVE","hold for throttle · let go to feather the wheelspin")
else if(BR.down)bogBtnText(e.phase==="runup"?"BUILD SPEED":e.slip>BR.p.digS?"DIGGING: FEATHER":e.rpm<u[1]?"BOGGING: STAY IN IT":"IN THE MUD",e.phase==="runup"?"momentum is free":e.slip>BR.p.digS?"let go a moment, then back on":"keep the wheels turning")
else bogBtnText("FEATHERED","hold to get back on it")}function bogPress(){if(!BR||BR.finished)return
const e=BR.p.st
if(e.done||BR.failed){bogSkip()
return}if(BR.auto){if(e.phase==="stage"){BR.go=true
buzz([20])}else bogSkip()
return}BR.down=true
if(e.phase==="stage")buzz([20])}function bogRelease(){if(!BR)return
BR.down=false}function bogSkip(){if(!BR||BR.finished)return
const e=BR.p,t=e.st
if(t.phase==="stage"&&!BR.auto)return
if(!t.done){let n=0
while(!t.done&&n++<2e4)e.step(.02,BR.auto?e.auto(1):BR.down?1:e.auto(1))
if(t.broke&&!BR.failed)bogBreak(t.broke)}if(ENGINE_VIS.bogSkip)ENGINE_VIS.bogSkip()
BR.skip=true
if(BR.doneAt==null)BR.doneAt=performance.now()-2e3}function bogFinish(){if(!BR||BR.finished)return
BR.finished=true
const{p:e,res:t,env:n,k:a,snap:s,hk:o}=BR
const i=e.result()
const r=BR.failed,l=SIM.BOG_CLASSES[a]
const d=testSame(s)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:false})
$("app").classList.remove("onstrip")}},2200)
testing=false
run.on=false
run.fail=false
run.rpm=0
$("rpmbox").style.display="none"
$("bogCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const h={n:engineName().slice(0,26),me:true,cleared:i.cleared&&!r,t:i.pitT,m:i.distM,broke:r}
const c=BR.field.map(e=>Object.assign({},e)).concat([h]).sort(bogCmp)
i.field=c
i.place=c.indexOf(h)+1
i.of=c.length
i.clsName=l.n
i.tier=l.tier
i.auto=BR.auto
i.cleared=h.cleared
if(r){i.broke=i.broke||BR.failKind
i.failKind=i.failKind||BR.failKind}if(d)bogPb(i,r)
feelCrowd("bog",{broke:r,cleared:i.cleared})
t.bog=i
t.bogFailed=r
t.bogFailKind=r?BR.failKind:null
S.last={hash:s.h,cfg:s.cfg,env:n,res:t}
const p=ordN(i.place)+" of "+i.of,u=i.cleared?`THROUGH · ${i.pitT.toFixed(2)} s`:`${i.distM.toFixed(1)} m`
if(career()&&d){addWear(.5+Math.min(1,i.time/25)*.5+(i.coolPeak>115?.4:0),o)
if(r){C().cert=null
C().rep=Math.max(0,C().rep-2)
logEvent(`Mud bog: ${l.n}: ${i.broke==="head_lift"?"cooked it":i.broke==="turbo"?"turbo let go":"grenaded"} ${i.distM.toFixed(0)} m into the pit`,"bad")
toast(`GRENADED IN THE MUD · ${i.distM.toFixed(0)} m`)}else{const e=Math.round((BOG_PURSE[i.place-1]||0)*(BOG_PAY[l.tier]||1)/10)*10,t=(BOG_REP[i.place-1]||0)+(i.cleared?1:0)
i.purse=e
i.rep=t
C().cash+=e
C().rep+=t
logEvent(`Mud bog: ${l.n}: ${u}, ${p}${e?", purse "+fmt$(e):""}`,i.place<=3?"good":"")
toast(`${u} · ${ordN(i.place)}${e?" · "+fmt$(e):""}`)}spEvent("bog",{win:!r&&i.place===1,finish:!r&&i.place>1&&i.place<=3})
hud()
checkGoals()}else toast(r?`GRENADED IN THE MUD · ${i.distM.toFixed(0)} m`:`${u} · ${p}`)
if(!career())delete BOG_SB[Object.keys(SIM.BOG_CLASSES).indexOf(a)+1]
achCheck({type:"bog",r:i,failed:r})
BR.p=null
save()
recompute()
renderTest()
revealVerdict()}function bogPb(e,t){if(ff||t)return
const n=recBucket("bog"),a=n[e.cls]
const s=!a||e.cleared&&(!a.c||e.pitT<a.t)||!e.cleared&&!a.c&&e.distM>a.m
if(!s)return
n[e.cls]=Object.assign({c:!!e.cleared,t:e.cleared?e.pitT:null,m:e.distM,len:e.len},recTag())
if(a){e.pb={was:a.c?a.t.toFixed(2)+" s":a.m.toFixed(1)+" m"}
setTimeout(()=>toast(`CLASS BEST · ${e.cleared?e.pitT.toFixed(2)+" s":e.distM.toFixed(1)+" m"} (was ${e.pb.was})`),2700)}}function bogRedraw(){const e=lastForChart()
if(S.env.testType==="bog"&&e&&e.bog)drawBogTrace(e.bog)}(()=>{const e=$("bogBtn")
holdBtn(e,()=>BR,bogPress,bogRelease,e=>{if(!e.p)return
bogPress()
setTimeout(bogRelease,60)})})()
const SU_TRY=[[1,25],[1,-25],[5,25],[5,-25],[2,25],[2,-25],[4,-3],[4,3],[6,-20],[0,20],[0,-20],[3,-15],[3,15],[6,20]],SU_TRY_HILL=9
function suTipCands(e,t){const n=SU_F.map(t=>e&&e[t[4]]!=null?e[t[4]]:t[1])
return SU_TRY.slice(0,t||SU_TRY.length).map(([e,t])=>{const a=n.slice()
a[e]=Math.min(SU_F[e][3],Math.max(SU_F[e][2],a[e]+t))
return a[e]===n[e]?null:{i:e,d:t,v:a}}).filter(Boolean)}const suTipBest=(e,t)=>{let n=null
for(const a of e)if(a.gain>=t&&(!n||a.gain>n.gain))n=a
return n?{i:n.i,d:n.d,v:n.v,gain:+n.gain.toFixed(2)}:{none:true}}
function suTipRoad(e,t,n,a){try{const s=suTipCands(t.setup)
for(const o of s)o.gain=a-SIM.lapSim(e,Object.assign({},t,{setup:suOf(o.v)}),n).time
return suTipBest(s,.03)}catch(e){return null}}function suTipHill(e,t,n){const a=suTipCands(n.setup,SU_TRY_HILL),s=e=>SIM.hillPass(t,Object.assign({},n,{seed:5},e)).time
let o=null,i=0
const r=()=>{try{if(o==null)o=s({})
else{const e=a[i++],t=s({setup:suOf(e.v)})
e.gain=o!=null&&t!=null?o-t:-1}}catch(t){e.tip=null
return}if(o==null){e.tip=null
return}if(i<a.length){setTimeout(r,30)
return}e.tip=suTipBest(a,.2)
const t=$("suTipBox")
if(t)t.outerHTML=suTipHtml(e,true)}
e.tip=undefined
setTimeout(r,2200)}function roadMapDraw(e,t,n,a){if(!e)return
const s=cvBox(e),o=Math.min(devicePixelRatio||1,2),i=s.W,r=s.H
if(e.width!==Math.round(i*o)){e.width=Math.round(i*o)
e.height=Math.round(r*o)}const l=e.getContext("2d")
l.setTransform(o,0,0,o,0,0)
l.clearRect(0,0,i,r)
const d=Math.min((i-12)/t.size[0],(r-12)/t.size[1]),h=e=>[i/2+t.x[e]*d,r/2-t.y[e]*d]
const c=s.ink
l.lineJoin="round"
l.strokeStyle=c
l.globalAlpha=.22
l.lineWidth=5
l.beginPath()
for(let e=0;e<t.N;e+=2){const t=h(e)
e?l.lineTo(t[0],t[1]):l.moveTo(t[0],t[1])}l.closePath()
l.stroke()
l.globalAlpha=.75
l.lineWidth=1.6
l.stroke()
l.globalAlpha=1
const p=h(0),u=t.h[0]
l.strokeStyle="#f26a1b"
l.lineWidth=2
l.beginPath()
l.moveTo(p[0]-Math.sin(u)*6,p[1]-Math.cos(u)*6)
l.lineTo(p[0]+Math.sin(u)*6,p[1]+Math.cos(u)*6)
l.stroke()
if(a!=null){const e=Math.floor((a/t.ds%t.N+t.N)%t.N),n=h(e)
l.fillStyle="#9fd3ff"
l.globalAlpha=.8
l.beginPath()
l.arc(n[0],n[1],3.5,0,7)
l.fill()
l.globalAlpha=1}if(n!=null){const e=Math.floor((n/t.ds%t.N+t.N)%t.N),a=h(e)
l.fillStyle="#f26a1b"
l.beginPath()
l.arc(a[0],a[1],4,0,7)
l.fill()
l.strokeStyle="#131519"
l.lineWidth=1.2
l.stroke()}}function roadHudInit(){const e=$("roadLive")
e.innerHTML=`<div class="rdh"><div class="rd-spd"><b id="rdV">0</b><i>km/h</i></div><div class="rd-g"><b id="rdG">–</b><i>gear</i></div><div class="rd-lt"><b id="rdT">0:00.0</b><i id="rdTi">lap</i></div><canvas id="rdMap" class="rd-map"></canvas></div>\n  <div class="ph-bar rd-rpm"><i class="fill" id="rdR"></i><i class="mk" style="left:${Math.round(100*(RT.redline*.9)/(RT.redline*1.04))}%"></i></div><div class="ph-lbl" style="margin-top:4px"><span id="rdRpm">0 rpm</span><span id="rdPd"></span></div>\n  <div class="rd-sec" id="rdS"></div>`}function roadHud(e){if(!RT)return
const t=$("rdV")
if(!t)return
t.textContent=Math.round(e.v*3.6)
$("rdG").textContent=e.g||"–"
$("rdT").textContent=fmtLap(Math.max(0,e.lapT))
$("rdTi").textContent=e.pre?"flying start":e.done?"lap":"lap time"
$("rdR").style.width=Math.min(100,100*e.rpm/(RT.redline*1.04))+"%"
$("rdR").style.background=e.rpm>RT.redline*.97?"linear-gradient(90deg,rgba(238,90,94,.4),rgba(238,90,94,.9))":""
$("rdRpm").textContent=`${(Math.round(e.rpm/10)*10).toLocaleString("en-CA")} rpm${RT.boostT>0?` · ${bv(e.bst)} ${pU()}`:""}`
$("rdPd").innerHTML=e.brk>.05?`<b style="color:var(--crit)">BRAKE ${Math.round(e.brk*100)}%</b>`:`throttle <b>${Math.round(e.thr*100)}%</b>${e.lim?` · <b style="color:var(--warn)">grip</b>`:""}`
const n=RT.lap.sectors,a=RT.secCut,s=RT.best&&RT.best.sec
let o=""
for(let t=0;t<3;t++){const i=!e.pre&&e.lapT>=a[t+1]-1e-6,r=n[t],l=s&&i?r-s[t]:null
o+=`<div class="${i?"on":""}"><span>S${t+1}</span><b>${i?r.toFixed(2):t===0||!e.pre&&e.lapT>=a[t]?"…":"—"}</b>${l!=null?`<i class="${l<=0?"up":"dn"}">${l<=0?"−":"+"}${Math.abs(l).toFixed(2)}</i>`:""}</div>`}$("rdS").innerHTML=o
roadMapDraw($("rdMap"),RT.T,e.s,RT.ghost)}function roadBtnText(){const e=$("roadSkip")
if(e)e.textContent=RT&&RT.finished?"…":"SKIP ▸▸"
const t=$("roadSpd")
if(t&&RT)t.textContent=RT.speed+"×"}function roadGhostRec(e){const t=Math.max(.5,Math.ceil(e.time/240*2)/2),n=[t]
for(let a=0;a<e.time;a+=t)n.push(Math.round(roadAt(e,a).s))
n.push(Math.round(e.N*e.ds))
return n}function roadGhostAt(e,t){const n=e&&e.gh
if(!Array.isArray(n)||n.length<3||!(t>=0)||t>=e.t)return null
const a=n[0],s=t/a,o=Math.floor(s),i=n[1+o],r=n[2+o]
if(i==null)return null
return r==null?i:i+(r-i)*(s-o)}function roadStart(){const e=stdEnv(wxEnv("road")),t=roadOpt(),n=S.env.roadTrk,a=testSnap()
const s=SIM.simulate(a.cfg,e)
if(s.fails.length){testing=false
toast(`It wouldn't last a lap: ${String(s.fails[0]).toLowerCase()} on the dyno first`)
if(career()){C().cash+=testCost()
hud()}renderTest()
return}$("app").classList.add("onstrip")
if(t.dtCap>0&&s.peakTq/t.dtCap>1.3){t.dtBrk=true
t.dtMsg=SIM.dtPart(s.peakTq/t.dtCap)}const o=SIM.roadPrep(a.cfg,s),i=SIM.roadRun(o,t),r=SIM.lapSim(o,t,n),l=SIM.roadTrack(n)
const d=recBucket("road")[roadKey(t.rk||t.ch,n)]||null,h=[0,r.sectors[0],r.sectors[0]+r.sectors[1],r.time]
RT={suVis:SIM.setupVis(t.setup),brk:swapRoadBreak(r,l,t),res:s,env:e,opt:t,trk:n,snap:a,run:i,lap:r,T:l,best:d,secCut:h,t:-3.5,speed:+S.env.roadSpd||2,cam:S.env.roadCam||"auto",last:performance.now(),finished:false,skip:false,redline:a.cfg.redline,boostT:o.boostTarget||0,lastPtr:0,bst:0,slip:0}
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("roadCtl").style.display=""
roadHudInit()
roadBtnText()
$("testProg").classList.remove("done")
sfx("start")
feelStart("road",.5)
FEEL.on=true
scrollCtlIntoView("roadCtl")
const c=()=>{if(!RT||RT.finished)return
const e=performance.now(),t=Math.min(.1,(e-RT.last)/1e3)
RT.last=e
RT.t+=t*RT.speed
const n=RT.lap,a=RT.t<0,s=roadAt(n,RT.t),o=RT.t>=n.time
RT.ghost=a?null:roadGhostAt(RT.best,RT.t)
s.pre=a
s.done=o
s.lapT=a?0:Math.min(RT.t,n.time)
RT.bst=s.bst
RT.slip=s.lim&&s.v<30?.6:s.lim&&s.v<45?.3:0
if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:true,su:RT.suVis,track:RT.T,s:s.s,v:s.v,g:s.g,rpm:s.rpm,thr:s.thr,brk:s.brk,ax:s.ax,ay:s.ay,slip:RT.slip,ch:RT.opt.ch,ghost:RT.ghost,night:!!S.night,cam:RT.cam,pre:a&&RT.t>-2.2,dt:t*RT.speed})
roadHud(s)
feelFrame({on:!o,v:s.v,gear:s.g+1,spd:RT.speed})
run.on=true
run.rpm=s.rpm
run.load=Math.max(.05,s.thr)
tachNum(s.rpm)
$("testProg").style.width=Math.min(100,100*Math.max(0,RT.t)/n.time)+"%"
if(o&&!RT.crossed){RT.crossed=true
const e=RT.best,t=e&&n.time<e.t&&!ff&&!RT.brk
feelEnd({tone:t?"good":"even",big:fmtLap(n.time,2),sub:t?"lap record":e&&!RT.brk?"+"+(n.time-e.t).toFixed(2)+" s on your best":""})}if(RT.brk&&!RT.brkHit&&!a&&RT.t>=RT.brk.t){RT.brkHit=true
RT.skip=true
sfx("fail")
buzz([80,40,120])
toast(RT.opt.dtMsg?RT.opt.dtMsg.toUpperCase()+" · the engine is fine":"DRIVELINE LET GO · the engine is fine")}if(RT.skip||RT.t>=n.time+1.6*RT.speed)roadFinish()
else requestAnimationFrame(c)}
requestAnimationFrame(c)}function roadSkip(){if(!RT||RT.finished)return
RT.skip=true}(()=>{$("roadSkip").addEventListener("click",()=>roadSkip())
$("roadSpd").addEventListener("click",()=>{if(!RT)return
RT.speed=RT.speed>=4?1:RT.speed*2
S.env.roadSpd=RT.speed
roadBtnText()
save()})
$("roadCamB").addEventListener("click",()=>{const e=ROAD_CAMS.map(e=>e[0])
const t=RT?RT.cam:S.env.roadCam
const n=e[(e.indexOf(t)+1)%e.length]
S.env.roadCam=n
if(RT)RT.cam=n
$("roadCamB").textContent="Cam · "+ROAD_CAMS.find(e=>e[0]===n)[1]
save()})})()
function roadFinish(){if(!RT||RT.finished)return
RT.finished=true
const{res:e,env:t,opt:n,trk:a,run:s,lap:o,snap:i}=RT
const r=testSame(i)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:false})
$("app").classList.remove("onstrip")}},RT.skip?250:1600)
testing=false
run.on=false
run.rpm=0
$("rpmbox").style.display="none"
$("roadCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const l=n.car||SIM.CHASSIS[n.ch],d=o.car,h=o.trace,c={d:[],v:[],thr:[],brk:[],g:[]}
for(let e=0;e<o.N;e+=4){c.d.push(Math.round(e*o.ds))
c.v.push(+(h.v[e]*3.6).toFixed(1))
c.thr.push(+h.thr[e].toFixed(2))
c.brk.push(+h.brk[e].toFixed(2))
c.g.push(h.g[e])}const p={ch:n.ch,chName:l.n,tyre:n.tyre,tyreName:SIM.ROAD_TYRES[n.tyre].n,trk:a,trkName:o.trackName,len:Math.round(o.len),finalK:n.finalK,fd:+d.fd.toFixed(2),fdAuto:+d.fdAuto.toFixed(2),gears:d.gears.length,m:Math.round(d.m),front:+d.front.toFixed(3),bal:d.bal,su:n.setup||null,suBal:+d.bi.toFixed(2),engKg:Math.round(d.engKg),drive:d.drive,zero60:s.zero60,zero100:s.zero100,zero200:s.zero200,quarter:s.quarter,roll:s.roll80120,brake100:s.brake100,top:s.top,spinT:s.spinT,lapT:+o.time.toFixed(3),sectors:o.sectors.map(e=>+e.toFixed(3)),vmax:+o.vmax.toFixed(1),vmin:+o.vmin.toFixed(1),apex:o.apex,shifts:o.shifts,fullPct:o.fullPct,ayPk:o.ayPk,brakePk:o.brakePk,tracT:o.tractionT,trace:c}
if(n.sw){p.swap=swapTag()
if(RT.brk)p.swapBroke=RT.brk}else if(RT.brk&&n.dtMsg)p.dtBroke={msg:n.dtMsg,t:RT.brk.t,corner:RT.brk.corner}
if(!p.swapBroke&&!p.dtBroke)p.tip=suTipRoad(SIM.roadPrep(i.cfg,e),n,a,o.time)
if(!ff&&r&&!p.swapBroke&&!p.dtBroke){const e=recBucket("road"),t=roadKey(n.rk||n.ch,a),s=e[t]
if(!s||p.lapT<s.t){e[t]=Object.assign({t:p.lapT,sec:p.sectors.slice(),z:p.zero100,ch:n.ch,trk:a,gh:roadGhostRec(o)},n.sw?{sw:n.sw}:{},recTag())
if(s){p.pb={was:s.t}
setTimeout(()=>toast(`LAP RECORD · ${fmtLap(p.lapT,2)} (was ${fmtLap(s.t,2)})`),2700)}else p.pb={first:true}}}p.wx=wxSnap("road")
e.road=p
S.last={hash:i.h,cfg:i.cfg,env:t,res:e}
const u=`${p.trkName} ${fmtLap(p.lapT)} · 0–100 ${p.zero100!=null?p.zero100.toFixed(1)+" s":"—"} · top ${Math.round(p.top.kmh)} km/h`
if(career()&&r){addWear(.35,hKey(i.h))
logEvent(`Track day in ${roadCarTxt(n)}: ${u}`,p.pb&&p.pb.was?"good":"")
if(!ff){const e=rivS().hist&&rivS().hist.won||0
spEvent("road",{ch:n.ch,trk:a,sw:!!n.sw,t:p.swapBroke||p.dtBroke?null:p.lapT,record:!!(p.pb&&p.pb.was)})
p.rivBeat=(rivS().hist&&rivS().hist.won||0)>e}hud()
checkGoals()}if(r&&!ff)achCheck({type:"road",r:p,failed:!!(p.swapBroke||p.dtBroke)})
toast(`${fmtLap(p.lapT)} · ${p.trkName}`)
if(p.swap)swapAfter(p)
RT.lap=null
save()
recompute()
renderTest()
revealVerdict()}function roadRedraw(){const e=lastForChart()
if(S.env.testType==="road"&&e&&e.road)drawRoadTrace(e.road)}document.addEventListener("click",e=>{const t=e.target.closest("[data-e24k]")
if(!t)return
const n=t.dataset.e24k,a=t.dataset.e24v
const s=n==="e24Stint"?+a:n==="e24SC"?a==="true":a
if(n==="e24Trk"&&ER)return
S.env[n]=s
e24EnvFix()
if(ER&&!ER.finished){const e=ER.R.plan,t=ER.R.cars[0],a={e24Mode:"mode",e24Stint:"stint",e24Fuel:"fuel",e24Tyre:"tyre",e24Chg:"chg"}[n]
if(n==="e24Drive"){e.auto=s==="auto"
if(e.auto)ER.took=null
else if(ER.took==null)ER.took=ER.R.t
toast(e.auto?"The crew chief has the pit wall":"You have the pit wall")}else if(a&&e.auto){e.auto=false
ER.took=ER.R.t
toast("You have the pit wall")}if(a){e[a]=s
if(a==="mode"&&!t.out)t.mode=s}e24StratRender()
e24Hud()}else if(S.env.testType==="race24")renderEnv()
save()
buzz(6)})
let e24Snap=null
function e24Click(){const e=e24Gate()
if(e){toast(e)
return}const t=SIM.simulate(S.cfg,stdEnv({testType:"pull"}))
if(t.fails.length){toast(`Scrutineering says no: ${String(t.fails[0]).toLowerCase()} on the dyno`)
return}testing=true
e24Snap=testSnap()
abStop()
renderTest()
ensureSound()
ENGINE_VIS.setStrip({on:false})
ENGINE_VIS.stripRace&&ENGINE_VIS.stripRace(null)
if(ENGINE_VIS.setPull)ENGINE_VIS.setPull({on:false})
if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:false})
if(ENGINE_VIS.setBog)ENGINE_VIS.setBog({on:false})
if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat({on:false})
if(!E24W.done[S.env.e24Trk])toast("Scrutineering the field…")
e24Warm(S.env.e24Trk,e24Go)}function e24Go(){if(!testing||ER)return
const e=e24EnvFix(),t=e.e24Trk,n=roadOpt()
let a
const s=e24Snap||testSnap()
e24Snap=null
try{a=e24Prep(t,s.cfg)}catch(e){testing=false
renderTest()
toast("The car would not pass scrutineering")
return}const o=career()?rnHash([C().seed,C().week,"e24",t].join(":")):rnHash(Date.now()+":"+Math.random())
const i=SIM.enduroNew({track:t,me:a,seed:o,sc:e.e24SC,number:55,name:"Prairie Engine Works",plan:{mode:e.e24Mode,stint:+e.e24Stint,fuel:e.e24Fuel,tyre:e.e24Tyre,chg:e.e24Chg,scPit:true,auto:e.e24Drive==="auto"}})
if(career()&&crewPitK()!==1)i.pitK=crewPitK()
const r=rivE24Car(i)
if(career()){if(!dev())C().cash-=E24_FEE
const e=e24C()
e.next=C().week+E24_GAP
e.live={w:C().week,trk:t,ch:n.ch}
logEvent(`24 Hours of Prairie Sky: entered in ${roadCarTxt(n)} at ${e24TrkName(t)}: ${dev()?"free (dev)":fmt$(E24_FEE)+" entry"}`)
hud()
save()}ER={R:i,P:a,opt:n,trk:t,snap:s,T:SIM.roadTrack(t),L:a.lap,speed:+e.e24Spd,cam:e.e24Cam,last:performance.now(),lastVis:0,lastHud:0,feedN:0,jump:false,toEnd:0,finished:false,field:null,flash:0,pits:0,rv:r,chief:e.e24Drive==="auto",took:null,sg:""}
renderEnv()
$("app").classList.add("onstrip")
ENGINE_VIS.setAutoRotate(false)
$("e24Ctl").style.display=""
$("e24Side").style.display=""
e24HudInit()
e24StratRender()
e24FeedRender()
e24Hud()
$("testProg").classList.remove("done")
sfx("start")
feelStart("e24")
buzz([20,30,20])
toast(`GREEN FLAG · ${e24TrkName(t).toUpperCase()}`)
requestAnimationFrame(()=>{const e=$("panel"),t=$("e24Ctl").getBoundingClientRect(),n=e.getBoundingClientRect()
if(!deskOn()&&(t.top<n.top||t.top>n.top+n.height*.5))e.scrollTo({top:e.scrollTop+t.top-n.top-6,behavior:calmScroll()})})
ER.last=performance.now()
requestAnimationFrame(e24Frame)}function e24Frame(e){if(!ER||ER.finished)return
const t=ER.R,n=t.cars[0]
const a=Math.min(.1,Math.max(0,(e-ER.last)/1e3))
ER.last=e
const s=performance.now()
if(ER.toEnd&&e>=ER.toEnd){while(performance.now()-s<11&&!t.done)SIM.enduroStep(t,t.dur+14400,300)}else if(ER.jump){const e=t.stopN||0
while(performance.now()-s<9&&!t.done){SIM.enduroStep(t,t.dur+14400,150,true)
if((t.stopN||0)>e){ER.jump=false
e24SpdRender()
break}}}else if(!ER.toEnd){const e=t.t+a*ER.speed
while(performance.now()-s<9&&!t.done&&t.t<e){if(!SIM.enduroStep(t,e,150))break}}if((n.out||n.fin)&&!ER.toEnd){ER.toEnd=e+(n.out?1800:900)
ER.jump=false
if(n.out&&n.dnf&&n.dnf.id){failFlash()}e24SpdRender()
e24StratRender()}if(t.done){e24Hud()
e24FeedRender()
e24Finish()
return}if(e-ER.lastHud>150){ER.lastHud=e
e24Hud()
const n=t.plan,a=n.auto?n.mode+n.tyre+n.chg:""
if(a!==ER.sg){ER.sg=a
if(a)e24StratRender()}}if(n.pits!==ER.pits){ER.pits=n.pits
e24StratRender()}const o=t.feed[t.feed.length-1]
if(o&&o.n!==ER.feedN)e24FeedRender()
const i=ER.speed>=600||ER.jump||ER.toEnd?110:ER.speed>=60?70:0
if(e-ER.lastVis>=i*.9){e24Vis(Math.min(.1,(e-(ER.lastVis||e))/1e3)||a)
ER.lastVis=e}$("testProg").style.width=Math.min(100,100*t.t/t.dur)+"%"
requestAnimationFrame(e24Frame)}function e24CamMode(){return ER.cam==="auto"?ER.speed>1||ER.jump||ER.toEnd?"tower":"auto":ER.cam}function e24Vis(e){if(!ENGINE_VIS.setRoad)return
const t=ER.R,n=t.t,a=SIM.enduroWhere(t,n),s=ER.L,o=SIM.e24Sky(n),i=t.cars[0],r=a[0]
const l=!!(r.pit||r.out||r.fin)
let d={s:0,v:0,g:1,rpm:900,thr:0,brk:0,ax:0,ay:0}
if(!l){d=roadAt(s,r.f*s.time)
d.v*=s.time/Math.max(1,i.lapDur)}if(!ER.field)ER.field=t.cars.slice(1).map((e,t)=>({cls:Math.max(0,SIM.E24_CLS_ORDER.indexOf(e.cls)),k:t,s:0,d:0,pit:false,slot:t+1,hide:false}))
for(let e=1;e<t.cars.length;e++){const t=ER.field[e-1],n=a[e]
t.hide=!!n.out
t.pit=!!(n.pit||n.fin)
if(!t.pit&&!t.hide){t.s=roadAt(s,n.f*s.time).s
t.d=[-2.7,2.7,-1.3,1.3][e%4]}}const h=ER.speed>1||ER.jump||ER.toEnd
ENGINE_VIS.setRoad({on:true,track:ER.T,s:d.s,v:h?0:d.v,g:d.g,rpm:d.rpm,thr:d.thr,brk:h?0:d.brk,ax:h?0:d.ax,ay:h?0:d.ay,slip:0,ch:ER.opt.ch,night:o.n>.45,sky:o.n,warm:o.warm,dawn:o.h<12,cam:e24CamMode(),pre:false,dt:h?.05:e,pit:l,field:ER.field,minMs:h?(S.gfx||(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?"lite":"full"))==="lite"?140:110:0})
const c=!h&&!l&&!i.out
run.on=c
run.rpm=c?d.rpm:0
run.load=c?Math.max(.05,d.thr):0
$("rpmbox").style.display=c?"block":"none"
if(c)tachNum(d.rpm)}function e24HudInit(){$("e24Hud").innerHTML=`<div class="e24h"><div class="e24c"><b id="e24Clk">14:00</b><i id="e24El">race 0:00</i></div><div class="e24p"><b id="e24P">P–</b><i id="e24Pc">—</i></div>\n  <div class="e24gp"><span>ahead <b id="e24Ga">—</b></span><span>behind <b id="e24Gb">—</b></span></div><canvas id="e24Map" class="e24map" aria-label="Track map"></canvas></div>\n  <div class="ph-bar e24prog"><i class="fill" id="e24Pr"></i><i class="mk" style="left:33.3%"></i><i class="mk" style="left:66.6%"></i></div><div id="e24Sc" class="e24sc" hidden>SAFETY CAR</div>\n  <div class="e24g"><div><span>Laps</span><b id="e24Lp">0</b><i id="e24Lt">—</i></div>\n  <div><span>Fuel</span><b id="e24Fu">—</b><i id="e24Fl">—</i><div class="ph-bar"><i class="fill" id="e24Fb"></i></div></div>\n  <div><span>Tyres</span><b id="e24Ty">—</b><i id="e24Tl">—</i><div class="ph-bar"><i class="fill" id="e24Tb"></i></div></div>\n  <div><span>Engine</span><b id="e24En">—</b><i id="e24Et">—</i></div>\n  <div class="e24hz"><span data-s="Risk">Failure risk</span><b id="e24Hz">—</b><i id="e24Hw">—</i><div class="ph-bar"><i class="fill" id="e24Hb"></i></div></div>\n  <div><span>Track</span><b id="e24Am">—</b><i id="e24Sk">—</i></div></div>`
e24SpdRender()}function e24SpdRender(){const e=$("e24Spd")
if(!e||!ER)return
const t=ER.R,n=t.cars[0],a=n.out||n.fin
e.innerHTML=a?`<button class="btn pri" data-e24a="end" style="flex:1">${ER.toEnd?"Running the race to the flag…":"Skip to flag ▸▸"}</button>`:E24_SPEEDS.map(e=>`<button class="btn ${!ER.jump&&ER.speed===e?"on":""}" data-e24s="${e}">${e===1?"1×":e+"×"}</button>`).join("")+`<button class="btn pri e24nx${ER.jump?" on":""}" data-e24a="next">${ER.jump?"Running…":"Next event ▸▸"}</button><button class="btn e24cam" data-e24a="cam">Cam · ${E24_CAMS.find(e=>e[0]===ER.cam)[1]}</button>`}function e24StratRender(){const e=$("e24Side")
if(!e||!ER)return
const t=ER.R,n=t.cars[0],a=n.out||n.fin
e.innerHTML=`<div class="sec e24strat"><h2>Strategy <span class="cnt">${a?"race over":`stint ${n.stints.length} · ${n.drv[n.drvI%3]}`}</span></h2>${a?`<p class="hint">${n.out?n.dnf&&n.dnf.id?"Out of the race. The rest of the field runs to the flag.":"Retired. The rest of the field runs to the flag.":"Chequered flag. The field is finishing its last laps."}</p>`:e24StratHtml(true,ER.P)+`<div class="row e24act"><button class="btn${t.plan.box?" on":""}" data-e24a="box">${t.plan.box?"Boxing this lap":"Box this lap"}</button><button class="btn" data-e24a="swap">Box · swap driver</button><button class="btn danger" data-e24a="retire">Retire</button></div>`}</div>\n    <div class="sec e24feedsec"><h2>Race feed <span class="cnt" id="e24FeedCnt"></span></h2><div class="e24feed" id="e24Feed"></div></div>`
e24FeedRender(true)}const E24_FEEDK={chief:"pit",pit:"pit",pass:"pass",fail:"warn",inc:"warn",dnf:"crit",ai:"aif",sc:"sc",sky:"sky",hour:"hour",start:"sky",flag:"sky"}
function e24FeedRender(e){const t=$("e24Feed")
if(!t||!ER)return
const n=ER.R.feed,a=n[n.length-1]
if(!e&&a&&a.n===ER.feedN)return
ER.feedN=a?a.n:0
t.innerHTML=n.slice(-40).reverse().map(e=>`<div class="e24f ${E24_FEEDK[e.k]||""}${e.me?" me":""}"><time>${SIM.e24Clock(e.t)}</time><span>${esc(e.txt)}</span></div>`).join("")
const s=$("e24FeedCnt")
if(s)s.textContent=n.length+" events"}document.addEventListener("click",e=>{const t=e.target.closest("[data-e24s]"),n=e.target.closest("[data-e24a]")
if(!ER||ER.finished||!t&&!n)return
if(t){ER.speed=+t.dataset.e24s
ER.jump=false
S.env.e24Spd=ER.speed
e24SpdRender()
save()
buzz(6)
return}const a=n.dataset.e24a,s=ER.R
if(a==="next"){ER.jump=!ER.jump
e24SpdRender()}else if(a==="cam"){const e=E24_CAMS.map(e=>e[0])
ER.cam=e[(e.indexOf(ER.cam)+1)%e.length]
S.env.e24Cam=ER.cam
e24SpdRender()
save()}else if(a==="box"){s.plan.box=!s.plan.box
s.plan.swap=false
e24StratRender()}else if(a==="swap"){s.plan.box=true
s.plan.swap=true
e24StratRender()
toast("Driver change at the next stop")}else if(a==="retire"){if(!sure("Retire the car? The engine comes home in one piece, but there is no prize money.","Retire"))return
const e=s.cars[0]
if(e.out||e.fin)return
e.out=true
e.tNext=Infinity
e.dnf={t:s.t,id:null,name:"Retired by the team",h:s.t/3600}
s.feed.push({t:s.t,k:"dnf",txt:`Retired by the team after ${e.laps} laps`,me:true,n:++s.seq})
e24StratRender()}else if(a==="end"){ER.toEnd=performance.now()
e24SpdRender()}buzz(6)})
function e24Finish(){if(!ER||ER.finished)return
ER.finished=true
const e=ER.R,t=e.cars[0],n=ER.P,a=ER.trk,s=ER.opt,o=ER.snap,i=!o||testSame(o),r=o?o.cfg:S.cfg
const l=SIM.enduroResult(e),d=l.find(e=>e.me),h=t.cls,c=l.filter(e=>e.cls===h),p=Math.min(24,(t.dnf?t.dnf.t:e.dur)/3600)
const u=[],f=t.lapLog,g=Math.max(1,Math.ceil(f.length/360))
for(let e=0;e<f.length;e+=g)u.push(f[e])
const m=t.stints.filter(e=>e.laps>0).map(e=>{const n=e.modeT,a=Object.keys(n).sort((e,t)=>n[t]-n[e])[0]
return{drv:e.drv,c:e.c,laps:e.laps,fuel:Math.round(e.fuel),t0:Math.round(e.t0),t1:Math.round(e.t1!=null?e.t1:t.tLast),mode:a}})
const b=f.filter(e=>!e[2]).map(e=>e[1]),v=b.length?b.reduce((e,t)=>e+t,0)/b.length:null
const k={trk:a,trkName:e24TrkName(a),len:Math.round(e.len),ch:s.ch,chName:(s.car||SIM.CHASSIS[s.ch]).n,swap:s.sw?swapTag():undefined,cls:h,clsName:e24Cls(h),pos:d.pos,posCls:d.posCls,of:l.length,ofCls:c.length,laps:t.laps,km:d.km,classified:!!d.classified,dnf:t.dnf?{h:+t.dnf.h.toFixed(1),id:t.dnf.id,name:t.dnf.name}:null,best:t.best,bestLap:t.bestLap,avg:v,pits:t.pits,pitT:Math.round(t.pitT),fuel:Math.round(t.fuelUsed),stints:m,trace:u,sc:e.scN,field:l.map(e=>({no:e.no,team:e.team,cls:e.cls,eng:e.eng,laps:e.laps,best:e.best!=null?+e.best.toFixed(2):null,out:e.out,dnf:e.dnf,me:e.me,cl:e.classified,pc:e.posCls})),clsBest:Math.min(...c.filter(e=>e.best!=null).map(e=>e.best)),win:c[0]?c[0].laps:0,hrs:+p.toFixed(1)}
if(ER.chief||e.plan.auto)k.chief=e.plan.auto?ER.chief&&ER.took==null?"all":"end":Math.round(ER.took||0)
{const e={crowd:{won:k.classified&&k.posCls===1,classified:k.classified},broke:!k.classified,tone:"even"}
if(k.classified)Object.assign(e,feelPlace(k.posCls,k.ofCls),{sub:k.posCls===1?"in class":"in class, of "+k.ofCls})
feelEnd(e)}if(career()&&!ff&&i){const e=e24C()
e.live=null
e.runs=(e.runs||0)+1
const n=SIM.E24_CLASSES[h],a=SIM.fuelOf(r)||SIM.OPT.fuel.r91
const s=k.classified?(n.prize[k.posCls-1]||0)+3e3:0,i=Math.round(t.fuelUsed*(a.costL||1.5)*.35)
let c=k.classified?(n.rep[k.posCls-1]||6)+(k.pos===1?10:0):0
if(k.dnf&&k.dnf.id&&k.dnf.id!=="swap_driveline"){C().cert=null
c-=2}C().cash+=s-i
C().rep=Math.max(0,C().rep+c)
k.prize=s
k.fuelBill=i
k.rep=c
addWear(+(p/40*({push:1.6,race:1.25,save:.95}[m.length?m[m.length-1].mode:"race"]||1.25)).toFixed(2),o?hKey(o.h):undefined)
logEvent(`24 Hours of Prairie Sky: ${k.dnf?k.dnf.id?"out after "+k.dnf.h+" h: "+k.dnf.name.toLowerCase():"retired after "+k.dnf.h+" h":k.classified?`${ordN(k.posCls)} in ${k.clsName}, ${ordN(k.pos)} overall`:"not classified"}: ${k.laps} laps${s?", "+fmt$(s)+" prize":""}, fuel ${fmt$(i)}${c?", "+(c>0?"+":"")+c+" rep":""}`,k.classified&&k.posCls<=3?"good":k.dnf&&k.dnf.id?"bad":"")
const u=ER.rv&&l.find(e=>e.i===ER.rv.i),f=e=>e.classified?ordN(e.posCls)+" in class":"not classified"
spEvent("endurance",Object.assign({finish:k.classified&&k.posCls<=3,win:k.classified&&k.posCls===1},u?{ahead:l.indexOf(d)<l.indexOf(u),rvTxt:`you ${f(d)}, ${ER.rv.n} ${f(u)}`}:{}))
hud()
checkGoals()}if(!ff&&i){const e=recBucket("e24"),t=roadKey(s.rk||s.ch,a),n=e[t]
if(!n||k.km>n.km){e[t]=Object.assign({km:k.km,laps:k.laps,pc:k.classified?k.posCls:null,cls:h,ch:s.ch,trk:a},s.sw?{sw:s.sw}:{},recTag())
k.pb=n?{was:n.km}:{first:true}}const o=recs()
o.e24Runs=(o.e24Runs||0)+1
if(k.classified&&!(o.e24Best<=k.posCls))o.e24Best=k.posCls
achCheck({type:"e24",r:k})
if(k.swap)swapAfter(k)}const w=Object.assign(stdEnv(),{testType:"race24"})
const y=Object.assign({},n.res,{e24:k})
S.last=o?{hash:o.h,cfg:o.cfg,env:w,res:y}:{hash:cfgHash(S.cfg),cfg:Object.assign({},S.cfg),env:w,res:y}
testing=false
run.on=false
run.rpm=0
$("rpmbox").style.display="none"
$("e24Ctl").style.display="none"
$("e24Side").style.display="none"
$("e24Side").innerHTML=""
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setRoad)ENGINE_VIS.setRoad({on:false})
$("app").classList.remove("onstrip")}},1400)
toast(k.dnf?k.dnf.id?`OUT · ${k.dnf.name.toUpperCase()}`:"RETIRED":k.classified?`${ordN(k.posCls).toUpperCase()} IN ${k.clsName.toUpperCase()} · ${k.laps} LAPS`:`NOT CLASSIFIED · ${k.laps} LAPS`)
ER=null
save()
recompute()
renderTest()
revealVerdict()}const SALT_COLORS={altered:2911034,roadster:12002845,lakester:14263595,streamliner:1918855}
function saltNum(e){let t=2166136261
const n="lsrnum|"+e.id+"|"+(career()?C().name||"":"sandbox")
for(let e=0;e<n.length;e++){t^=n.charCodeAt(e)
t=Math.imul(t,16777619)}t>>>=0
return t%10<3?String(10+(t>>>4)%90):String(100+(t>>>4)%900)}function saltBtnText(e,t){const n=$("saltBtn")
const a=e+"|"+(t||"")
if(n.dataset.k===a)return
n.dataset.k=a
n.innerHTML=e+(t?`<small style="display:block;font-size:12px;letter-spacing:.5px;margin-top:2px">${t}</small>`:"")}function saltBreak(e){if(e==="driveline"){if(!SR.dl){SR.dl=true
sfx("fail")
buzz([80,40,120])
toast("DRIVELINE LET GO · the engine is fine")}return}SR.failed=true
SR.failKind=e
run.fail=true
run.failKind=FAIL_VISUAL[e]||(e==="turbo"?"turbo":e==="piston"?"knock":e==="steam"?"steam":"rod")
failFlash()}function saltStart(){$("app").classList.add("onstrip")
const e=saltEnvFix(),t=stdEnv(),n=saltRes()
const a=Object.assign({},n)
const s=wearInfo(a)
if(s&&s.w>0){const e=1-.05*Math.min(1,s.w)
a.torque=n.torque.map(t=>t*e)
a.peakTq=n.peakTq*e
a.peakHp=n.peakHp*e
a.wornBy=Math.round((1-e)*100)}const o=testSnap(),i=saltVeh(e),r=hKey(o.h)
i.seed=Math.floor(Math.random()*1e9)
if(s&&s.w>=1)i.wornAt=8+Math.random()*30
const l=SIM.lsrRun(a,i),d=SIM.lsrClass(S.cfg,a,e),h=saltMeet()
if(ENGINE_VIS.saltLook)ENGINE_VIS.saltLook({color:carPaint(),num:saltNum(h),cls:d.key,cfg:S.cfg})
if(h.imp&&(h.imp.key!==d.key||h.imp.hk!==r)){toast("Left impound: that record attempt is void")
h.imp=null}const c=!!h.imp
SR={p:l,res:a,env:t,veh:i,k:e,hk:r,snap:o,cls:d,rec:saltRecord(d.key),backup:c,last:performance.now(),down:false,failed:false,failKind:null,doneAt:null,lastPtr:0,warp:1,auto:S.env.saltDrive==="auto",foot:SIM.lsrFoot(),color:SALT_COLORS[e]}
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("saltCtl").style.display=""
$("saltBtn").dataset.k=""
$("saltBtn").disabled=false
$("saltShiftBtn").style.display=!SR.auto&&i.shift==="manual"?"":"none"
saltWarpUi()
saltBtnText(SR.auto?"START THE PUSH":"HOLD TO RUN",SR.auto?"the driver takes it from here":"push off · hold for throttle, let go to feather")
$("testProg").classList.remove("done")
sfx("start")
feelStart("salt",.6)
saltHud(l.st)
scrollCtlIntoView("saltCtl")
const p={x0:l.x0,x1:l.x1,k0:l.k0,k1:l.k1,xEnd:l.xEnd}
const u=()=>{if(!SR||SR.finished)return
const t=performance.now()
const n=Math.min(.25,(t-SR.last)/1e3)
SR.last=t
const a=l.st
const s=a.phase==="run"||a.phase==="shutdown"?SR.warp:1
let o=n*s
while(o>1e-6&&!a.done){const e=Math.min(.02,o)
o-=e
l.step(e,saltThr(a,e))}if(a.broke&&!SR.failed)saltBreak(a.broke)
if((a.chuteOut||a.drogueOut)&&!SR.chuteFx){SR.chuteFx=true
if(typeof foley==="function")foley("chute")}if(a.phase==="spin"&&!SR.spun){SR.spun=true
buzz([60,30,60])
sfx("fail")}if(a.tOut!=null&&!SR.miled){SR.miled=true
saltMoment(a)}if(a.done&&SR.doneAt==null){SR.doneAt=t
buzz([40])}if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:true,phase:a.phase,x:a.x,v:a.v,acc:a.acc,slip:Math.max(0,a.slip),rpm:SR.failed?run.rpm:a.rpm,throttle:a.foot,body:e,aero:i.aero,color:SR.color,chute:a.chuteOut||a.drogueOut,chutes:i.chute==="dual"?2:i.chute==="single"?1:0,chuteMask:i.chute==="dual"?(a.drogueOut?1:0)|(a.chuteOut?2:0):a.chuteOut?1:0,chuteBlown:a.chuteBlown,night:!!S.night,failed:SR.failed,smoke:SR.res.diesel?Math.min(1,(SR.res.smoke||0)/60)*a.foot:0,course:p,lightness:1-Math.min(1,a.light),dt:n*s})
saltHud(a)
feelFrame({on:a.phase==="run"&&!SR.failed,v:a.v,gear:a.gear,spd:s})
run.on=true
if(SR.failed)run.rpm=Math.max(0,run.rpm-380)
else if(a.done)run.rpm+=(i.idle-run.rpm)*Math.min(1,n*3)
else run.rpm=a.rpm
run.load=SR.failed||a.done?0:a.phase==="run"?a.foot:.1
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*a.x/l.xEnd)+"%"
if(!a.done||t-SR.doneAt<2200&&!SR.skip)requestAnimationFrame(u)
else saltFinish()}
requestAnimationFrame(u)}function saltThr(e,t){if(!SR.auto)return SR.down&&!SR.failed?1:0
if(e.phase==="stage")return SR.go?1:0
return SR.foot(e,t)}function saltWarpUi(){document.querySelectorAll("#saltWarp [data-warp]").forEach(e=>e.classList.toggle("on",+e.dataset.warp===(SR?SR.warp:1)))}function saltHud(e,t){if(!SR||!hudDue(SR,e,t))return
const n=SR.p,a=e.v*2.23694,s=e.x/SIM.LSR_MILE,o=n.xEnd,i=e=>Math.min(100,100*e/o)
const r=SR.failed?"broke":e.phase==="spin"?"broke":e.tOut!=null&&!SR.failed?"full":""
const l=SR.failed?"BROKE":e.phase==="spin"?"SPUN":e.phase==="stage"?"on the line":e.phase==="push"?"push truck":e.phase==="run"?e.x<n.x0?`${((n.x0-e.x)/SIM.LSR_MILE).toFixed(2)} mi to the clocks`:"IN THE MILE":e.phase==="shutdown"?e.chuteWait?"coasting to chute speed":e.chuteBlown?"chute tore off":e.chuteOut?"chute out":e.drogueOut?"drogue out":"shut off":"stopped"
const d=e.tIn!=null&&e.tOut==null&&e.t>e.tIn?`${(SIM.LSR_MILE*Math.min(1,(e.x-n.x0)/SIM.LSR_MILE)/Math.max(.01,e.t-e.tIn)*uV(2.23694,"mph")).toFixed(1)} avg`:e.mileMph!=null?`<b>${uV(e.mileMph,"mph").toFixed(3)}</b>`:"—"
const h=SR.rec,c=SR.backup?"backup run":"record"
const p=Math.round(e.light*100),u=Math.round(Math.max(0,e.slip)*100),f=Math.min(100,Math.round(e.loose*100))
$("saltLive").innerHTML=`<div class="ph"><div class="ph-top ${r}"><b>${a.toFixed(1)}<i>mph</i></b><span>${l}<br>${e.phase==="stage"?SR.cls.key:s.toFixed(2)+" mi · gear "+(e.gear+1)}</span></div>\n    <div class="ph-bar"><i class="zone" style="left:${i(n.x0)}%;width:${i(n.x1)-i(n.x0)}%"></i><i class="fill" style="width:${i(e.x)}%"></i>${[1,2,3,4,5,6].filter(e=>e*SIM.LSR_MILE<o).map(e=>`<i class="mk" style="left:${i(e*SIM.LSR_MILE)}%"></i>`).join("")}</div>\n    <div class="ph-lbl"><span>start</span><span>mile ${d}</span><span>${c} <b>${h?uV(h.mph,"mph").toFixed(3):"—"}</b></span></div></div>\n    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>Wheelspin <b>${u}%</b></span><span>${f>30?`<b style="color:var(--crit)">LOOSE ${f}%</b>`:p<55&&e.phase==="run"?`<b style="color:var(--warn)">FRONT LIGHT ${p}%</b>`:`front ${p}%`}</span></div>\n    <div class="ph-bar"><i class="sw" style="left:0;width:13%"></i><i class="nd ${u>22?"hot":u<=13?"ok":""}" style="left:${Math.min(99,u*2)}%"></i></div></div>\n    <div class="ph-row"><div class="peak"><b>${Math.round(e.rpm/10)*10}</b><span>rpm</span></div><div class="peak"><b style="color:${e.coolC>118?"var(--crit)":e.coolC>108?"var(--warn)":""}">${Math.round(e.coolC)}<i>°C</i></b><span>water</span></div><div class="peak"><b style="color:${e.egt>950?"var(--crit)":e.egt>880?"var(--warn)":""}">${Math.round(e.egt)}<i>°C</i></b><span>EGT</span></div></div>`
if(SR.failed)saltBtnText(SR.failKind==="steam"?"BLEW THE HEAD GASKET":SR.failKind==="turbo"?"TURBO GONE":SR.failKind==="piston"?"MELTED A PISTON":"BROKE","tap to skip")
else if(e.phase==="spin")saltBtnText("SPUN","tap to skip")
else if(e.done)saltBtnText(e.mileMph!=null?`${uV(e.mileMph,"mph").toFixed(3)} ${uL("mph").toUpperCase()}`:"NO TIME","tap to skip")
else if(SR.auto)saltBtnText(e.phase==="stage"?"START THE PUSH":"AUTO DRIVER",e.phase==="stage"?"the driver takes it from here":"tap to skip to the result")
else if(e.phase==="stage")saltBtnText("HOLD TO RUN","push off · hold for throttle, let go to feather")
else if(e.phase==="push")saltBtnText("PUSHING","hold: the clutch goes out at 27 mph")
else if(e.phase==="shutdown")saltBtnText(e.chuteOut?"CHUTE OUT":e.drogueOut?"DROGUE OUT":e.chuteWait?"COASTING":"SHUT OFF",e.chuteOut?"tap to skip":e.chuteWait?"chute comes out at its rated speed":"tap for the chute")
else if(SR.down)saltBtnText(e.loose>.3?"LOOSE: LIFT":e.light<.5?"FRONT LIGHT: LIFT":u>15?"SPINNING: FEATHER":"FLAT OUT",SR.veh.shift==="manual"?"SHIFT with ↑ or G":"let go to feather")
else saltBtnText("FEATHERED","hold to get back on it")}function saltPress(){if(!SR||SR.finished)return
const e=SR.p.st
if(e.done||SR.failed||e.phase==="spin"){saltSkip()
return}if(SR.auto){if(e.phase==="stage"){SR.go=true
buzz([20])}else saltSkip()
return}if(e.phase==="shutdown"){if(!e.chuteOut&&!e.chuteWait)SR.p.chute()
else saltSkip()
return}SR.down=true
if(e.phase==="stage")buzz([20])}function saltRelease(){if(!SR)return
SR.down=false}function saltShift(){if(!SR||SR.finished||!SR.p)return
SR.p.shift()
buzz([8])}function saltSkip(){if(!SR||SR.finished)return
const e=SR.p,t=e.st
if(t.phase==="stage"&&!SR.auto)return
if(!t.done){e.autoShift()
const n=SR.auto?SR.foot:SIM.lsrFoot()
let a=0
while(!t.done&&a++<2e4)e.step(.02,n(t,.02))
if(t.broke&&!SR.failed)saltBreak(t.broke)}if(ENGINE_VIS.saltSkip)ENGINE_VIS.saltSkip()
SR.skip=true
if(SR.doneAt==null)SR.doneAt=performance.now()-2e3}(()=>{const e=$("saltBtn")
holdBtn(e,()=>SR,saltPress,saltRelease,e=>{if(!e.p)return
saltPress()
setTimeout(saltRelease,60)})
$("saltShiftBtn").addEventListener("pointerdown",e=>{e.preventDefault()
saltShift()})
$("saltWarp").addEventListener("click",e=>{const t=e.target.closest("[data-warp]")
if(!t||!SR)return
SR.warp=+t.dataset.warp
saltWarpUi()
buzz(6)})
document.addEventListener("keydown",e=>{if(!SR||SR.finished||e.repeat||e.ctrlKey||e.metaKey||e.altKey||typingIn(e.target))return
if(e.key==="ArrowUp"||e.key.toLowerCase()==="g"){e.preventDefault()
saltShift()}})})()
function saltMoment(e){const t=e.mileMph
if(SR.failed||t==null){buzz([20,30,20])
return}const n=SR.backup&&saltMeet().imp,a=n?(n.mph+t)/2:t,s=SR.rec,o=s?a-s.mph:0,i=!!n&&o>0
feelEnd({tone:i?"win":o>0?"good":"even",big:i?"NEW RECORD":t.toFixed(1)+" mph",sub:i?a.toFixed(1)+" mph over two runs":o>0?"over the record: back it up":s?(-o).toFixed(1)+" mph off the record":"",crowd:{record:i}})}function saltFinish(){if(!SR||SR.finished)return
SR.finished=true
const{p:e,res:t,env:n,k:a,cls:s,hk:o,snap:i}=SR
const r=e.result()
const l=SR.failed,d=SIM.LSR_BODIES[a]
const h=testSame(i)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setSalt)ENGINE_VIS.setSalt({on:false})
$("app").classList.remove("onstrip")}},2200)
testing=false
run.on=false
run.fail=false
run.rpm=0
$("rpmbox").style.display="none"
$("saltCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const c=saltBook(),p=saltMeet(),u=saltRecord(s.key),f=r.noChuteFast
const g=h&&r.mileMph!=null&&!f&&!(r.brokeX!=null&&r.brokeX<r.x1)
r.cls=s
r.rec=u?{mph:u.mph,holder:u.holder,year:u.year,mine:!!u.mine}:null
r.clsName=d.n
r.courseName=SIM.LSR_COURSES[r.course].n
r.dq=f
r.valid=g
r.backup=SR.backup
p.runs++
if(g&&(!p.best[s.key]||r.mileMph>p.best[s.key]))p.best[s.key]=r.mileMph
r.meetBest=p.best[s.key]||null
r.meetRuns=p.runs
let m="run"
if(SR.backup&&p.imp){const e=p.imp.mph
if(g){const t=(e+r.mileMph)/2
r.avg=+t.toFixed(3)
r.firstMph=e
if(u&&t>u.mph){m="record"
c.rec[s.key]=Object.assign({mph:+t.toFixed(3),runs:[e,r.mileMph],was:u.mph,wasHolder:u.holder},recTag())}else m="backupslow"}else m="backupfail"
p.imp=null}else if(g&&u&&r.mileMph>u.mph){m="impound"
p.imp={key:s.key,hk:o,mph:r.mileMph}}r.outcome=m
feelCrowd("salt",{broke:l,record:m==="record"})
const b=c.pb[s.key]
if(g&&(!b||r.mileMph>b.mph)){c.pb[s.key]=Object.assign({mph:r.mileMph,km:r.kmMph,peak:r.peakMph},recTag())
r.pb=b?{was:b.mph}:{first:true}}if(l){r.broke=r.broke||SR.failKind
r.failKind=r.failKind||SR.failKind}if(SR.veh&&SR.veh.bodyObj){r.swap=swapTag()
setTimeout(()=>swapAfter(r),0)}t.salt=r
t.saltFailed=l
t.saltFailKind=l?SR.failKind:null
S.last={hash:i.h,cfg:i.cfg,env:n,res:t}
const v=r.mileMph!=null?r.mileMph.toFixed(3)+" mph":"no time"
if(career()&&h){addWear(1+Math.min(1.5,r.time/60),o)
let e=0,t=0
if(l){C().cert=null
t-=2
logEvent(`Salt: ${s.key}: ${r.broke==="steam"?"cooked it":r.broke==="turbo"?"turbo let go":"broke"} at ${r.trace.length?(r.trace[r.trace.length-1].x/SIM.LSR_MILE).toFixed(1):"0"} mi`,"bad")}if(r.stopWhy==="spun"){e-=800
t-=1
logEvent(`Salt: ${s.key}: spun at ${Math.round(r.peakMph)} mph, $800 in body repairs`,"bad")}if(r.offEnd||r.chute.blown){e-=500}if(m==="record"){const n=r.avg>=200&&!C().club200
e+=Math.round(SALT_PURSE[a]*(1+r.avg/300)/10)*10
t+=SALT_REP[a]+(n?15:0)
if(n)C().club200=C().week
r.purse=e
r.club=n
logEvent(`RECORD · ${s.key} at ${r.avg.toFixed(3)} mph (was ${r.rec.mph.toFixed(3)} mph)${n?": into the 200 MPH Club":""}`,"good")}else if(m==="impound")logEvent(`Salt: ${s.key}: ${v}, over the record. Impounded for a backup run`,"good")
else if(!l&&r.stopWhy!=="spun")logEvent(`Salt: ${s.key}: ${v}${r.pb&&!r.pb.first?" (class best)":""}`,"")
if(r.pb&&!r.pb.first&&m!=="record")t+=1
C().cash+=e
C().rep=Math.max(0,C().rep+t)
r.cash=e
r.repD=t
spEvent("salt",{record:m==="record",k:s.key,mph:g?r.mileMph:null})
hud()
checkGoals()}toast(m==="record"?`NEW RECORD · ${uV(r.avg,"mph").toFixed(3)} ${uL("mph").toUpperCase()}`:m==="impound"?`${v} · OVER THE RECORD: IMPOUND`:l?"BROKE ON THE SALT":r.stopWhy==="spun"?"SPUN ON THE SALT":f?`${v} · NOT ACCEPTED: NO CHUTE`:`${v}`)
achCheck({type:"salt",r:r,failed:l})
SR.p=null
save()
recompute()
renderTest()
revealVerdict()}function saltRedraw(){const e=lastForChart()
if(S.env.testType==="salt"&&e&&e.salt)drawSaltTrace(e.salt)}const HILL_C={lift:.962,steady:1,push:1.035}
function hillHudInit(){$("hillLive").innerHTML=`<div class="rdh hlh"><div class="rd-spd"><b id="hlV">0</b><i>km/h</i></div><div class="rd-g"><b id="hlG">–</b><i>gear</i></div><div class="rd-lt"><b id="hlT">0:00.00</b><i id="hlTi">clock</i></div><div class="rd-lt"><b id="hlA">2,862</b><i>metres</i></div></div>\n  <div class="ph-bar hl-bar"><i class="fill" id="hlF"></i>${SIM.hillCourse().sections.slice(0,-1).map(e=>`<i class="mk" style="left:${(100*e.s1/SIM.hillCourse().len).toFixed(2)}%"></i>`).join("")}<i class="mk lead" id="hlL" style="left:0"></i></div>\n  <div class="ph-lbl" style="margin-top:4px"><span id="hlSec">Engineer's</span><span id="hlD"></span></div>\n  <div class="hl-next" id="hlN"></div><div class="hl-meters" id="hlM"></div>`}function hillLeadS(e){const t=HC.lead
if(!t||!t.splits||!t.splits.length)return null
const n=SIM.hillCourse(),a=n.sections
let s=0
for(let n=0;n<t.splits.length;n++){const o=t.splits[n]
if(e<=o){const t=(e-s)/Math.max(.01,o-s)
return a[n].s0+(a[n].s1-a[n].s0)*t}s=o}return n.len}function hillCornerTxt(e,t){const n=e.deg>0?"left":"right",a=e.hp?"hairpin":e.R<40?"tight":e.R<110?"":"fast",s=t&&t.call
return`<b>${e.name?esc(e.name):a?a[0].toUpperCase()+a.slice(1)+" "+n:n[0].toUpperCase()+n.slice(1)}</b><span>${e.name?(a?a+" ":"")+n+" · ":""}R ${Math.round(e.R)} m${e.drop?e.rail?" · drop, railed":` · <em class="dr">DROP · no rail</em>`:""}</span><i class="call ${s}">${s==="dusty"?"DUSTY: lift":s==="grippy"?"GRIPPY: push":"clean"}</i>`}function hillHud(){if(!HC)return
const e=HC.run.st,t=HC.run.T,n=$("hlV")
if(!n)return
n.textContent=Math.round(e.v*3.6)
$("hlG").textContent=e.off?"–":e.g+1
$("hlT").textContent=fmtHill(e.t)
$("hlA").textContent=Math.round(e.alt).toLocaleString("en-CA")
$("hlTi").textContent=HC.pre>0?"on the line":e.done?e.dnf?"DNF":"summit":"clock"
$("hlF").style.width=(100*e.s/t.len).toFixed(2)+"%"
const a=hillLeadS(e.t)
if(a!=null)$("hlL").style.left=(100*Math.min(1,a/t.len)).toFixed(2)+"%"
const s=t.sections[Math.min(t.sections.length-1,e.sec)]
$("hlSec").innerHTML=`<b>${esc(s.n)}</b> · ${(e.s/1e3).toFixed(2)} km`
const o=HC.lead,i=e.splits.length
let r=""
if(o&&o.splits&&i&&o.splits[i-1]!=null){const t=e.splits[i-1]-o.splits[i-1]
r=`split ${i} <b style="color:${t<=0?"var(--good)":"var(--crit)"}">${t<=0?"−":"+"}${Math.abs(t).toFixed(2)}</b> vs ${esc(o.n)}`}$("hlD").innerHTML=r
const l=t.corners,d=l[Math.min(l.length-1,e.k)],h=l[Math.min(l.length-1,e.k+1)],c=e.ev&&e.t-e.ev.t<2.5?e.ev:null
let p=""
if(e.dnf)p=`<div class="hl-ev bad">${hillDnfWord(e.dnf.kind)} · ${esc(e.dnf.name)}</div>`
else if(e.off)p=`<div class="hl-ev bad">${e.off.kind==="rail"?"INTO THE GUARDRAIL":e.off.kind==="bank"?"INTO THE BANK":"OFF · GRAVEL"} · +${e.off.T.toFixed(1)} s</div>`
else if(c&&c.kind==="moment")p=`<div class="hl-ev warn">MOMENT! · ${esc(l[c.k].name||"held it")}</div>`
else if(e.done)p=`<div class="hl-ev good">SUMMIT · ${fmtHill(e.t)}</div>`
else p=`<div class="hl-c">${hillCornerTxt(d,HC.run.calls[d.i])}</div>${h!==d?`<div class="hl-c dim">${hillCornerTxt(h,HC.run.calls[h.i])}</div>`:""}`
const u=p
if($("hlN").dataset.k!==u){$("hlN").dataset.k=u
$("hlN").innerHTML=u}const f=Math.round(100*e.hpNow/HC.prep.ref.hp),g=e.cool,m=HC.auto?"auto":HC.push?"push":HC.lift?"lift":"steady"
$("hlM").innerHTML=`<div class="peak"><b>${Math.round(e.hpNow)}</b><span>hp · ${f}% of shop</span></div><div class="peak"><b style="color:${g>112?"var(--crit)":g>104?"var(--warn)":""}">${Math.round(g)}<i>°C</i></b><span>water${e.derate<.999?" · derate":""}</span></div><div class="peak"><b class="hl-mode ${m}">${m==="auto"?"AUTO":m.toUpperCase()}</b><span>${HC.auto?"tap to take over":"commitment"}</span></div>`
hillBtnText()}function hillBtnText(){const e=$("hillPush"),t=$("hillLift")
if(!e||!HC||!HC.run)return
const n=HC.run.st,a=(HC.auto?"a":"m")+(n.done?"d":"")+(HC.push?"p":"")+(HC.lift?"l":"")
if(e.dataset.k===a)return
e.dataset.k=a
if(n.done){e.innerHTML=`SUMMIT<small>tap to skip</small>`
t.innerHTML=`—<small>&nbsp;</small>`}else if(HC.auto){e.innerHTML=`AUTO DRIVER<small>tap to take over</small>`
t.innerHTML=`LIFT<small>take over</small>`}else{e.innerHTML=`PUSH<small>${HC.push?"committed":"hold into grippy corners"}</small>`
t.innerHTML=`LIFT<small>${HC.lift?"easing it in":"hold into dusty ones"}</small>`}e.classList.toggle("on",!!HC.push)
t.classList.toggle("on",!!HC.lift)
const s=$("hillSpdB")
if(s)s.textContent=HC.speed+"×"}function hillCtl(){if(!HC||HC.auto)return null
return{c:HC.push?HILL_C.push:HC.lift?HILL_C.lift:HILL_C.steady}}function hillTakeOver(){if(!HC||!HC.auto||HC.run.st.done)return
HC.auto=false
HC.took=Math.round(HC.run.st.s)
buzz([20])
toast("You have it: hold PUSH or LIFT into each corner")}function hillStart(){const e=hillEnvFix(),t=hillOpt(),n=testSnap(),a=stdEnv()
let s
try{s=hillPrepFor(n.cfg)}catch(e){testing=false
renderTest()
toast("The engine wouldn't run at altitude")
return}if(s.fails.length){testing=false
toast(`It wouldn't make the summit: ${String(s.fails[0]).toLowerCase()} on the dyno first`)
if(career()){C().cash+=testCost()
hud()}renderTest()
return}$("app").classList.add("onstrip")
const o=hillSeed(e),i=wxField(hillWithRv(e,hillField(e,o,true)),e),r=SIM.hillCalls(o)
if(career())(C().hillWk=C().hillWk||{})[e]=C().week
const l=career()?o+7919*(C().hillRuns=(C().hillRuns||0)+1)>>>0:Math.floor(Math.random()*1e9)
const d=SIM.hillNew(s,Object.assign({seed:l,calls:r,plan:SIM.hillPlan(r,1,l)},t))
const h=i.filter(e=>e.t!=null).sort(hillCmp)[0]||null
HC={suVis:SIM.setupVis(t.setup),run:d,prep:s,opt:t,k:e,snap:n,env:a,seed:o,field:i,lead:h,auto:S.env.hillDrive!=="you",took:null,speed:+S.env.hillSpd||4,cam:S.env.hillCam||"auto",push:false,lift:false,pre:2.5,last:performance.now(),finished:false,skip:false,doneAt:null,lastPtr:0,acc:0,color:carPaint()}
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("hillCtl").style.display=""
hillHudInit()
$("hillPush").dataset.k=""
hillHud()
$("testProg").classList.remove("done")
sfx("start")
feelStart("hill",.6)
scrollCtlIntoView("hillCtl")
let c=0
const p=()=>{if(!HC||HC.finished)return
const e=performance.now(),t=Math.min(.1,(e-HC.last)/1e3)
HC.last=e
const n=HC.run.st
if(HC.pre>0)HC.pre-=t
else if(!n.done){HC.acc+=t*HC.speed
let e=0
while(HC.acc>=.02&&!n.done&&e++<800){HC.run.step(.02,hillCtl())
HC.acc-=.02}if(e>=800)HC.acc=0}if(n.done&&HC.doneAt==null){HC.doneAt=e
if(n.dnf){failFlash(300)
feelEnd({broke:true,crowd:{broke:true,edge:n.dnf.kind==="edge"}})}else hillMoment(n)}if(n.ev&&n.ev!==HC.lastEv){HC.lastEv=n.ev
if(n.ev.kind!=="moment"){buzz([60,30,60])
sfx("mudslap")
feelHit("land",.8)
if(n.ev.kind!=="rail"&&typeof foley==="function")foley("gravel")}else buzz([25])}if(ENGINE_VIS.setHill)ENGINE_VIS.setHill({on:true,su:HC.suVis,course:HC.run.T,s:n.s,v:n.v,d:n.d,g:n.g+1,rpm:n.rpm,thr:n.thr,brk:n.brk,lat:n.latUse,off:n.off?n.off.kind:null,dnf:n.dnf?n.dnf.kind:null,ev:n.ev&&n.t-n.ev.t<1?n.ev.kind:null,ch:HC.opt.ch,aero:HC.opt.aero,color:HC.color,cam:HC.cam,pre:HC.pre>0,done:n.done,night:false,dt:t*(HC.pre>0||n.done?1:HC.speed)})
if((c+=t)>.08||n.done){c=0
hillHud()}feelFrame({on:HC.pre<=0&&!n.done,v:n.v,gear:n.g+1,spd:HC.speed})
run.on=true
run.rpm=n.done?run.rpm+(HC.run.car.idle-run.rpm)*Math.min(1,t*3):HC.pre>0?HC.run.car.idle+800*Math.max(0,Math.sin(e/180)):n.rpm
run.load=n.done?0:Math.max(.05,n.thr)
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*n.s/HC.run.T.len)+"%"
if(n.done&&(HC.skip||e-HC.doneAt>(n.dnf?2200:2600)))hillFinish()
else requestAnimationFrame(p)}
requestAnimationFrame(p)}function hillPress(e){if(!HC||HC.finished)return
const t=HC.run.st
if(t.done){hillSkip()
return}if(HC.auto){hillTakeOver()
if(e==="lift")HC.lift=true
return}if(e==="lift"){HC.lift=true
HC.push=false}else{HC.push=true
HC.lift=false}buzz(6)
hillBtnText()}function hillRelease(e){if(!HC)return
if(e==="lift")HC.lift=false
else HC.push=false
hillBtnText()}function hillSkip(){if(!HC||HC.finished)return
const e=HC.run.st
HC.pre=0
if(!HC.auto&&HC.took==null&&e.s>1)HC.handed=Math.round(e.s)
let t=0
while(!e.done&&t++<12e4)HC.run.step(.02,null)
HC.skip=true
if(HC.doneAt==null)HC.doneAt=performance.now()-3e3}(()=>{const e=(e,t)=>{const n=$(e)
holdBtn(n,()=>HC,()=>hillPress(t),()=>hillRelease(t),()=>{hillPress(t)
setTimeout(()=>hillRelease(t),400)})}
e("hillPush","push")
e("hillLift","lift")
$("hillSkip").addEventListener("click",()=>hillSkip())
$("hillSpdB").addEventListener("click",()=>{if(!HC)return
HC.speed=HC.speed>=8?1:HC.speed*2
S.env.hillSpd=HC.speed
hillBtnText()
$("hillSpdB").textContent=HC.speed+"×"
save()})
$("hillCamB").addEventListener("click",()=>{const e=HILL_CAMS.map(e=>e[0]),t=HC?HC.cam:S.env.hillCam,n=e[(e.indexOf(t)+1)%e.length]
S.env.hillCam=n
if(HC)HC.cam=n
$("hillCamB").textContent="Cam · "+HILL_CAMS.find(e=>e[0]===n)[1]
save()})})()
function hillMoment(e){const t={t:e.t,me:true},n=feelPlace(1+HC.field.filter(e=>hillCmp(e,t)<0).length,HC.field.length+1),a=recBucket("hill")[HC.k]
if(a&&e.t<a.t&&!ff){if(n.tone==="even")n.tone="good"
n.sub+=" · class record"}feelEnd(Object.assign(n,{crowd:{}}))}function hillFinish(){if(!HC||HC.finished)return
HC.finished=true
const{run:e,prep:t,opt:n,k:a,snap:s,env:o,field:i}=HC,r=SIM.HILL_CLASSES[a],l=testSame(s)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setHill)ENGINE_VIS.setHill({on:false})
$("app").classList.remove("onstrip")}},HC.skip?300:1800)
testing=false
run.on=false
run.rpm=0
$("rpmbox").style.display="none"
$("hillCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const d=e.result(),h=e.T
const c={n:engineName().slice(0,26),me:true,t:d.time,dnf:d.dnf?d.dnf.kind:null,splits:d.splits,hp:Math.round(t.ref.hp),turbo:t.kind==="turbo",ch:n.ch}
const p=i.map(e=>Object.assign({},e)).concat([c]).sort(hillCmp)
Object.assign(d,{field:p,place:p.indexOf(c)+1,of:p.length,clsName:r.n,tier:r.tier,auto:HC.auto&&HC.took==null,took:HC.took,handed:HC.handed||null,chName:SIM.CHASSIS[n.ch].n,tyreName:SIM.HILL_TYRES[n.tyre].n,aeroName:SIM.HILL_AERO[n.aero].n,secNames:h.sections.map(e=>e.n),lead:HC.lead?{n:HC.lead.n,t:HC.lead.t,splits:HC.lead.splits}:null})
if(d.dnf)d.place=p.indexOf(c)+1
feelCrowd("hill",{broke:!!d.dnf,edge:!!(d.dnf&&d.dnf.kind==="edge")})
d.suBal=+SIM.hillCar(t,n).bi.toFixed(2)
if(!d.dnf)suTipHill(d,t,n)
if(l&&!d.dnf&&!ff){const e=recBucket("hill"),t=e[a]
if(!t||d.time<t.t){e[a]=Object.assign({t:d.time,splits:d.splits.slice(),ch:n.ch},recTag())
d.pb=t?{was:t.t}:{first:true}
if(t)setTimeout(()=>toast(`CLASS RECORD · ${fmtHill(d.time)} (was ${fmtHill(t.t)})`),2700)}}d.wx=wxSnap("hill")
const u=Object.assign({},t.refRes,{hill:d})
S.last={hash:s.h,cfg:s.cfg,env:o,res:u}
const f=ordN(d.place)+" of "+d.of,g=d.dnf?d.dnf.kind==="edge"?"over the edge at "+d.dnf.name:d.dnf.kind==="boil"?"boiled over in "+d.dnf.name:d.dnf.kind==="stall"?"couldn't climb the grade":"flagged off in "+d.dnf.name:fmtHill(d.time)
if(career()&&l){addWear(.6+(d.coolPeak>112?.4:0)+(d.dmg>0?.3:0),hKey(s.h))
if(d.dnf){C().rep=Math.max(0,C().rep-(d.dnf.kind==="edge"?2:1))
logEvent(`Cloudsplitter Peak: ${r.n}: DNF, ${g}`,"bad")
toast(`DNF · ${g}`)}else{const e=Math.round((HILL_PURSE[d.place-1]||0)*(HILL_PAY[r.tier]||1)/10)*10,t=(HILL_REP[d.place-1]||0)+1
d.purse=e
d.rep=t
C().cash+=e
C().rep+=t
logEvent(`Cloudsplitter Peak: ${r.n}: ${g}, ${f}${e?", purse "+fmt$(e):""}`,d.place<=3?"good":"")
toast(`${g} · ${ordN(d.place)}${e?" · "+fmt$(e):""}`)}spEvent("hill",{win:!d.dnf&&d.place===1,finish:!d.dnf&&d.place>1&&d.place<=3,record:!!(d.pb&&d.pb.was),k:a,t:d.dnf?null:d.time})
hud()
checkGoals()}else toast(d.dnf?`DNF · ${g}`:`${g} · ${f}`)
if(!career())delete HILL_SB[Object.keys(SIM.HILL_CLASSES).indexOf(a)+1]
achCheck({type:"hill",r:d})
HC.run=null
HC.prep=null
save()
recompute()
renderTest()
revealVerdict()}function hillRedraw(){const e=lastForChart()
if(S.env.testType==="hill"&&e&&e.hill)drawHillChart(e.hill)}const ovalLabel=e=>(e||ovalTk())==="clay"?"Dirt oval":"Paved oval"
function ovalSortRows(e){return e.sort((e,t)=>(e.dnf?1:0)-(t.dnf?1:0)||t.laps-e.laps||(e.dnf?0:e.time-t.time)||(e.me?-1:t.me?1:0))}function ovalWarm(e,t,n){if(!t||!t.grid||t.stage!=="feature")return
const a=ovalRoster(e,t.seed),s=t.grid.map((e,t)=>[e,t]).filter(e=>e[0]!=="me")
let o=0
const i=()=>{if(o>=s.length||testing||t.stage!=="feature")return
const[r,l]=s[o++]
try{ovalCarRun(a[r],e,t.seed,"feature",OVAL_FEAT,ovalGridOff(l),OVAL_HEAT,.6,n)}catch(e){}setTimeout(i,50)}
i()}function ovalHeatB(e,t,n){const a=ovalRoster(e,t),s=ovalSplit(t).b,o=s.slice()
const i=o.map((s,o)=>ovalCarRun(a[s],e,t,"heatB",OVAL_HEAT,ovalGridOff(o),0,.9,n))
const r=Math.min(...i.filter(e=>!e.dnf).map(e=>e.fin))
return ovalSortRows(i.map(e=>Object.assign({id:e.id},ovalCutAt(e,r,OVAL_HEAT)))).map(e=>e.id)}function ovalSplit(e){const t=pullRand((e^24087)>>>0),n=[0,1,2,3,4,5,6,7,8,9,10]
for(let e=n.length-1;e>0;e--){const a=Math.floor(t()*(e+1));[n[e],n[a]]=[n[a],n[e]]}return{a:n.slice(0,7),b:n.slice(7)}}function ovalHint(){const e=ovalTT().surf==="asphalt",t=ovalLabel()
return career()?`<b>${t}</b> · ${fmt$(ovalFee("street"))}–${fmt$(ovalFee("open"))} entry for the night: a ${OVAL_HEAT}-lap heat, then the ${OVAL_FEAT}-lap feature from the grid the heat sets. Needs a certified engine; one night a week, in one class, on either track. Opens at ${OVAL_REP} rep: ${SIM.OVAL_CLASSES.street.n} ${SIM.OVAL_CLASSES.street.rep}, ${SIM.OVAL_CLASSES.late.n} ${SIM.OVAL_CLASSES.late.rep}, ${SIM.OVAL_CLASSES.open.n} ${SIM.OVAL_CLASSES.open.rep}. Purses by finish, up to ${fmt$(OVAL_FPURSE[0]*OVAL_PAY[3])} in the feature. ${e?"Heat and the long straights are the hard part: there is little dust, but the engine works flat out.":"Heat and radiator dust are the hard part: running in the car ahead's dirt clogs the grille."}`:`<b>${t}</b> · a heat race, then the feature. It is one gear and a lot of throttle: hold <b>PUSH</b> to attack, <b>SAVE</b> to cool the engine and the tyres. <b>Space</b> pushes. Class by cubic inches.`}function ovalRunBtn(){if(S.env.testType!=="oval"||testing)return
const e=ovalEnvFix(),t=ovalNight(e),n=$("runTest")
if(n.disabled)return
const a=testCost()
if(career()&&(t.stage==="done"||t.stage==="heat"&&ovalOther(e))){n.textContent=`Night over · next night wk ${C().week+1}`
$("dynoHint").innerHTML=ovalHint()
return}const s=t.stage==="feature"?`Take the green · feature, from ${ordN(t.gridMe+1)}`:"Take the green · heat race"
n.textContent=s+(a?" · "+fmt$(a)+(fuelBill()>=50&&fuelBill()<a?" (fuel "+fmt$(fuelBill())+")":""):"")
$("dynoHint").innerHTML=ovalHint()}function ovalHudInit(){$("ovalLive").innerHTML=`<div class="rdh hlh"><div class="rd-spd"><b id="ovV">0</b><i>km/h</i></div><div class="rd-g"><b id="ovP">–</b><i id="ovPi">place</i></div><div class="rd-lt"><b id="ovLap">0/${OV.laps}</b><i>lap</i></div><div class="rd-lt"><b id="ovT">0:00.0</b><i id="ovTi">clock</i></div></div>\n  <div class="ph-bar hl-bar"><i class="fill" id="ovF"></i><i class="mk lead" id="ovL" style="left:0"></i></div>\n  <div class="ph-lbl" style="margin-top:4px"><span id="ovA">—</span><span id="ovB"></span></div>\n  <div class="hl-next" id="ovN"></div><div class="hl-meters" id="ovM"></div>`}function ovalRanks(e){const t=OV.p.st,n=OV.L,a=[{me:true,key:ovalMeProg(),c:null,t:OV.meCut?OV.meCut.t:0}]
OV.cars.forEach(t=>{const n=ovalAt(t,e)
if(!n){a.push({key:-1e9+(t.dnf?t.dnf.lap:0),c:t,out:true,t:0})
return}a.push({key:t.cut&&e>=t.cut.t?t.cut.s+.001*(1-t.cut.t/1e4):n.s,c:t,s:n.s,v:n.v,t:t.cut?t.cut.t:0})})
a.sort((e,t)=>t.key-e.key)
return a}function ovalMeProg(){const e=OV.p.st
return OV.meCut?Math.min(e.s,OV.meCut.s)+.001*(1-OV.meCut.t/1e4):e.s}function ovalHud(e){if(!OV||!$("ovV"))return
const t=OV.p.st,n=t.t,a=e.findIndex(e=>e.me)+1,s=OV.laps,o=OV.L
$("ovV").textContent=Math.round(t.v*3.6)
$("ovP").textContent=a||"–"
$("ovPi").textContent=`of ${OV.cars.length+1}`
$("ovLap").textContent=`${Math.min(s,t.lap+1)}/${s}`
$("ovT").textContent=fmtOvRace(n)
$("ovTi").textContent=OV.pre>0?"on the grid":t.done?t.broke?"out":"flag":OV.stageName
$("ovF").style.width=(100*Math.min(1,Math.max(0,t.s)/(s*o))).toFixed(2)+"%"
const i=e[0]
$("ovL").style.left=(100*Math.min(1,Math.max(0,i.me?t.s:i.s||0)/(s*o))).toFixed(2)+"%"
const r=a>1?e[a-2]:null,l=a<e.length?e[a]:null,d=Math.max(8,t.v),h=(e,n)=>Math.abs((e.me?t.s:e.s||0)-(n.me?t.s:n.s||0))/d
$("ovA").innerHTML=r&&!r.out?`<b>#${r.c?r.c.num:"—"}</b> ${r.c?esc(r.c.n):""} <b style="color:var(--crit)">+${h(e[a-1],r).toFixed(1)}s</b>`:`<b>leading</b>`
$("ovB").innerHTML=l&&!l.out?`<b>#${l.c?l.c.num:"—"}</b> <b style="color:var(--good)">−${h(e[a-1],l).toFixed(1)}s</b>`:""
const c=OV.feed.slice(-2).map(e=>`<div class="hl-c">${e}</div>`).join("")
let p=t.broke?`<div class="hl-ev bad">${ovalFailWord(t.broke)}</div>`:t.done?`<div class="hl-ev good">CHEQUERED · ${ordN(a)}</div>`:OV.pre>0?`<div class="hl-ev">GREEN IN ${Math.ceil(OV.pre)}…</div>`:c||`<div class="hl-c dim">Green flag. ${OV.stage==="heat"?"Eight laps":"Twenty-five laps"} to go.</div>`
if($("ovN").dataset.k!==p){$("ovN").dataset.k=p
$("ovN").innerHTML=p}const u=t.cool,f=Math.round(100*Math.min(1.2,t.wear)),g=OV.auto?"auto":OV.push?"push":OV.save?"save":"steady"
$("ovM").innerHTML=`<div class="peak"><b style="color:${u>112?"var(--crit)":u>104?"var(--warn)":""}">${Math.round(u)}<i>°C</i></b><span>water${t.derate<.999?" · derate":""}${t.radPack>.35?" · clogged":""}</span></div><div class="peak"><b style="color:${f>80?"var(--crit)":f>55?"var(--warn)":""}">${f}<i>%</i></b><span>tyres worn</span></div><div class="peak"><b class="hl-mode ${g==="push"?"push":g==="save"?"lift":g==="auto"?"auto":""}">${g.toUpperCase()}</b><span>${OV.auto?"tap to take over":t.slideT>0?"SLIDING":"pace"}</span></div>`
ovalBtnText()}function ovalBtnText(){const e=$("ovalPush"),t=$("ovalSave")
if(!e||!OV||!OV.p)return
const n=OV.p.st,a=(OV.auto?"a":"m")+(n.done?"d":"")+(OV.push?"p":"")+(OV.save?"s":"")
if(e.dataset.k===a)return
e.dataset.k=a
if(n.done){e.innerHTML=`${n.broke?"OUT":"FLAG"}<small>tap to skip</small>`
t.innerHTML=`—<small>&nbsp;</small>`}else if(OV.auto){e.innerHTML=`AUTO DRIVER<small>tap to take over</small>`
t.innerHTML=`SAVE<small>take over</small>`}else{e.innerHTML=`PUSH<small>${OV.push?"attacking":"hold to attack the corners"}</small>`
t.innerHTML=`SAVE<small>${OV.save?"easing it":"hold to cool the engine"}</small>`}e.classList.toggle("on",!!OV.push)
t.classList.toggle("on",!!OV.save)
const s=$("ovalSpdB")
if(s)s.textContent=OV.speed+"×"}function ovalTakeOver(){if(!OV||!OV.auto||OV.p.st.done)return
OV.auto=false
OV.took=Math.round(OV.p.st.lap)
buzz([20])
toast("You have it: hold PUSH to attack, SAVE to cool it")}function ovalPress(e){if(!OV||OV.finished)return
const t=OV.p.st
if(t.done){ovalSkip()
return}if(OV.auto){ovalTakeOver()
if(e==="save")OV.save=true
return}if(e==="save"){OV.save=true
OV.push=false}else{OV.push=true
OV.save=false}buzz(6)
ovalBtnText()}function ovalRelease(e){if(!OV)return
if(e==="save")OV.save=false
else OV.push=false
ovalBtnText()}function ovalStart(){const e=ovalEnvFix(),t=S.env,n=SIM.OVAL_CLASSES[e],a=ovalNight(e),s=a.stage==="feature"?"feature":"heat",o=stdEnv()
let i
try{i=SIM.ovalPrep(S.cfg,o)}catch(e){testing=false
renderTest()
toast("The engine wouldn't run")
return}const r=wearInfo(i)
if(r&&r.w>0){const e=1-.05*Math.min(1,r.w)
i.torque=i.torque.map(t=>t*e)
if(i.naTorque)i.naTorque=i.naTorque.map(t=>t*e)
i.power=i.power.map(t=>t*e)
i.peakTq*=e
i.peakHp*=e
i.wornBy=Math.round((1-e)*100)}$("app").classList.add("onstrip")
const l=ovalTk(),d=testSnap(),h=hKey(d.h),c=ovalRoster(e,a.seed),p=s==="heat"?OVAL_HEAT:OVAL_FEAT,u=SIM.ovalTrack(l).len
let f,g,m
if(s==="heat"){const t=ovalSplit(a.seed),n=t.a.slice(),s=pullRand((a.seed^27165)>>>0)
n.push("me")
for(let e=n.length-1;e>0;e--){const t=Math.floor(s()*(e+1));[n[e],n[t]]=[n[t],n[e]]}m=n
g=n.indexOf("me")
f=[]
n.forEach((t,n)=>{if(t!=="me")f.push(ovalCarRun(c[t],e,a.seed,"heat",p,ovalGridOff(n),0,.9,l))})}else{m=a.grid.slice()
g=m.indexOf("me")
f=[]
m.forEach((t,n)=>{if(t!=="me")f.push(ovalCarRun(c[t],e,a.seed,"feature",p,ovalGridOff(n),OVAL_HEAT,.6,l))})}f.forEach(e=>{e.cut=null})
if(career()&&s==="heat"){a.hash=hKey(cfgHash(S.cfg))}const b=Math.min(...f.filter(e=>!e.dnf&&e.fin!=null).map(e=>e.fin))
const v={cls:e,track:l,tyre:t.ovalTyre,grille:t.ovalGrille,finalK:+t.ovalFinal,redline:S.cfg.redline,idle:SIM.isDiesel&&SIM.isDiesel(S.cfg)?720:Math.max(750,S.cfg.cam>70?1100:850),seed:career()?a.seed+7919*(C().ovalRuns=(C().ovalRuns||0)+1)>>>0:Math.floor(Math.random()*1e9),laps:p,off:ovalGridOff(g),night:SIM.ovalNight(a.seed,l),moist:s==="heat"?.9:.6,lap0:s==="heat"?0:OVAL_HEAT,skill:t.ovalDrive!=="you"?1:.9}
if(r&&r.w>=1)v.wornAt=Math.max(2,Math.round(p*(.3+.5*Math.random())))
v.gap=(e,t)=>{let n=Infinity
for(let a=0;a<f.length;a++){const s=ovalAt(f[a],t)
if(!s)continue
const o=((s.s-e)%u+u)%u
if(o<n&&o>1.2)n=o}return n}
const k=SIM.ovalNew(i,v)
let w=parseInt(h,36)%97+2
while(c.some(e=>e.num===w))w=w%98+1
OV={p:k,res:i,env:o,veh:v,k:e,tk:l,L:u,stage:s,stageName:s==="heat"?"heat":"feature",snap:d,hk:h,night:a,laps:p,cars:f,order:m,gridMe:g,winT:b,flagged:false,cutDone:false,meCut:null,auto:t.ovalDrive!=="you",took:null,push:false,save:false,speed:+t.ovalSpd||4,cam:t.ovalCam||"auto",pre:3,last:performance.now(),finished:false,skip:false,doneAt:null,acc:0,feed:[],posLaps:[],lapSeen:0,meNum:w,color:carPaint(),roster:c}
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("ovalCtl").style.display=""
ovalHudInit()
$("ovalPush").dataset.k=""
$("testProg").classList.remove("done")
sfx("start")
feelStart("oval",.6)
scrollCtlIntoView("ovalCtl")
let y=0
const T=()=>{if(!OV||OV.finished)return
const e=performance.now(),t=Math.min(.1,(e-OV.last)/1e3)
OV.last=e
const n=OV.p.st
if(OV.pre>0)OV.pre-=t
else if(!n.done){OV.acc+=t*OV.speed
let e=0
while(OV.acc>=.02&&!n.done&&e++<800){OV.p.step(.02,ovalCtl())
OV.acc-=.02
ovalWatch()}if(e>=800)OV.acc=0}if(n.done&&OV.doneAt==null){OV.doneAt=e
if(n.broke){failFlash(300)
feelEnd({broke:true,crowd:{broke:true}})}else{const e=ovalRanks(n.t).findIndex(e=>e.me)+1
feelEnd(Object.assign(feelPlace(e,OV.cars.length+1),{crowd:{won:e===1}}))}}const a=n.t,s=ovalRanks(a),o=OV.L,i=n.done?(e-OV.doneAt)/1e3:0
const r=n.done?OV.meCut?OV.meCut.s+(n.broke?0:20)*i:n.s+(n.broke?0:20*i):n.s
const l=[{me:true,s:r,v:n.done?n.broke?Math.max(0,n.v-8*i):20:n.v,color:OV.color,num:OV.meNum,n:engineName().slice(0,12),groove:1.6,slide:n.slideT>0?Math.min(1,n.slideT+.2):0,thr:n.tf,brk:n.thr<.02&&n.acc<-2?1:0,spin:Math.min(1,Math.max(0,n.spin-1))}]
OV.cars.forEach(e=>{const t=OV.pre>0?{s:-ovalGridOff(OV.order.indexOf(e.id)),v:0}:ovalAt(e,a)
l.push(t?{s:t.s,v:t.v,color:e.color,num:e.num,n:e.n,groove:e.groove,thr:.6,brk:0}:{gone:true,s:0,v:0,color:e.color})})
if(OV.pre>0){l[0].s=-OV.veh.off
l[0].v=0}const d=s.filter(e=>!e.out).slice(0,12).map(e=>e.me?{num:OV.meNum,n:"YOU",me:true}:{num:e.c.num,n:e.c.n.split(" ").pop()})
if(ENGINE_VIS.setOval)ENGINE_VIS.setOval({on:true,track:SIM.ovalTrack(OV.tk),cars:l,pre:OV.pre>0,done:n.done&&i>.4,flag:n.done?"checker":OV.pre>0?"yellow":n.lap>=OV.laps-1?"white":"green",cam:OV.cam,night:!!S.night,lastLap:n.lap>=OV.laps-1,toFlag:(OV.laps*o-n.s)/Math.max(10,n.v),order:d,boardHead:OV.stage==="heat"?"HEAT RACE":"FEATURE",dt:t*(OV.pre>0||n.done?1:OV.speed)})
if((y+=t)>.1||n.done){y=0
ovalHud(s)}feelFrame({on:OV.pre<=0&&!n.done,v:n.v,spd:OV.speed})
run.on=true
run.rpm=n.done?run.rpm+(OV.veh.idle-run.rpm)*Math.min(1,t*3):OV.pre>0?OV.veh.idle+900*Math.max(0,Math.sin(e/200)):n.rpm
run.load=n.done?0:Math.max(.05,n.tf)
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*Math.max(0,n.s)/(OV.laps*o))+"%"
if(n.done&&(OV.skip||e-OV.doneAt>(n.broke?2600:3400)))ovalFinish()
else requestAnimationFrame(T)}
requestAnimationFrame(T)}function ovalFlag(e){OV.cars.forEach(t=>ovalCutAt(t,e,OV.laps))
OV.winT=e
OV.cutDone=true}function ovalWatch(){const e=OV.p.st,t=OV.L
if(!OV.cutDone&&!e.done&&isFinite(OV.winT)&&e.t>=OV.winT){OV.flagged=true
ovalFlag(OV.winT)}if(e.lap>OV.lapSeen){OV.lapSeen=e.lap
const t=ovalRanks(e.t),n=t.findIndex(e=>e.me)+1,a=OV.posLaps.length?OV.posLaps[OV.posLaps.length-1]:OV.gridMe+1
OV.posLaps.push(n)
const s=e.laps[e.laps.length-1],o=Math.min.apply(null,e.laps),i=n>1?t[n-2]:null,r=i&&!i.out?Math.abs(e.s-(i.s||e.s))/Math.max(8,e.v):null
OV.feed.push(`<b>L${e.lap}</b> · <b>P${n}</b>${n<a?` <span style="color:var(--good)">▲${a-n}</span>`:n>a?` <span style="color:var(--crit)">▼${n-a}</span>`:""} · ${s.toFixed(2)}${s<=o+1e-6?' <b style="color:var(--good)">best</b>':""}${r!=null?` · +${r.toFixed(1)} s to P${n-1}`:""}`)
if(OV.feed.length>8)OV.feed.shift()
if(OV.flagged&&!e.done){e.done=true
e.finish=e.t
e.stopWhy="flag"}}if(e.done&&!e.broke&&!OV.meCut)OV.meCut={t:e.t,s:e.lap*t}
if(e.done&&!OV.cutDone)ovalFlag(e.broke?OV.winT:Math.min(OV.winT,e.t))}function ovalSkip(){if(!OV||OV.finished)return
const e=OV.p,t=e.st
OV.pre=0
if(!OV.auto&&OV.took==null&&t.lap>0)OV.handed=t.lap
let n=0
while(!t.done&&n++<2e5){e.step(.04,OV.auto?null:ovalCtl())
ovalWatch()}OV.skip=true
if(OV.doneAt==null)OV.doneAt=performance.now()-4e3}(()=>{const e=(e,t)=>{const n=$(e)
holdBtn(n,()=>OV,()=>ovalPress(t),()=>ovalRelease(t),()=>{ovalPress(t)
setTimeout(()=>ovalRelease(t),400)})}
e("ovalPush","push")
e("ovalSave","save")
$("ovalSkip").addEventListener("click",()=>ovalSkip())
$("ovalSpdB").addEventListener("click",()=>{if(!OV)return
OV.speed=OV.speed>=8?1:OV.speed*2
S.env.ovalSpd=OV.speed
ovalBtnText()
$("ovalSpdB").textContent=OV.speed+"×"
save()})
$("ovalCamB").addEventListener("click",()=>{const e=OVAL_CAMS.map(e=>e[0]),t=OV?OV.cam:S.env.ovalCam,n=e[(e.indexOf(t)+1)%e.length]
S.env.ovalCam=n
if(OV)OV.cam=n
$("ovalCamB").textContent="Cam · "+OVAL_CAMS.find(e=>e[0]===n)[1]
save()})
document.addEventListener("keydown",e=>{if(e.defaultPrevented||!OV||OV.finished||$("ovalCtl").style.display==="none"||typingIn(e.target)||e.ctrlKey||e.metaKey||e.altKey)return
if(e.key===" "||e.key==="Spacebar"){e.preventDefault()
if(!e.repeat&&!OV.spaceHeld){OV.spaceHeld=true
OV.lastPtr=performance.now()
ovalPress("push")}}})
document.addEventListener("keyup",e=>{if(!OV||!OV.spaceHeld)return
if(e.key===" "||e.key==="Spacebar"){OV.spaceHeld=false
ovalRelease("push")}})})()
function ovalFinish(){if(!OV||OV.finished)return
OV.finished=true
const{p:e,res:t,env:n,k:a,tk:s,stage:o,snap:i,hk:r,night:l,laps:d}=OV,h=SIM.ovalTrack(s),c=SIM.OVAL_CLASSES[a],p=testSame(i),u=e.st,f=e.result(),g=!!u.broke
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setOval)ENGINE_VIS.setOval({on:false})
$("app").classList.remove("onstrip")}},OV.skip?300:1800)
testing=false
run.on=false
run.rpm=0
$("rpmbox").style.display="none"
$("ovalCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const m=u.lap,b=g?null:u.t
const v=Math.min(...OV.cars.filter(e=>!e.dnf&&e.fin!=null).map(e=>e.fin),!g&&m>=d?u.t:Infinity)
const k=OV.cars.map(e=>{const t=ovalCutAt(e,v,d)
return{n:e.n,num:e.num,hp:e.hp,id:e.id,laps:t.laps,time:t.time,dnf:t.dnf,best:e.best}})
const w={n:engineName().slice(0,26),num:OV.meNum,me:true,id:"me",laps:m,time:b,dnf:g,best:isFinite(u.bestLap)?u.bestLap:null}
k.push(w)
ovalSortRows(k)
const y=k.indexOf(w)+1
Object.assign(f,{stage:o,cls:a,clsName:c.n,tier:c.tier,place:y,of:k.length,field:k,N:d,lapsDone:m,auto:OV.auto&&OV.took==null,took:OV.took,gridMe:OV.gridMe+1,posLaps:OV.posLaps.slice(),finished:!g,tyreName:SIM.OVAL_TYRES[n.ovalTyre]?SIM.OVAL_TYRES[n.ovalTyre].n:"",track:s,trackName:h.n,surf:h.surf,night:SIM.ovalNight(l.seed,s).name,ci:Math.round(SIM.ovalCi(t)),final:+(OV.veh.finalK||1).toFixed(2),muStart:+SIM.ovalNight(l.seed,s).mu.toFixed(2),dnfLap:g?m+1:null})
f.time=b
f.best=w.best
feelCrowd("oval",{broke:g,won:y===1&&!g})
const T=ordN(y)+" of "+k.length,R=g?`DNF · lap ${m+1}`:`${ordN(y)}`
if(p&&career()){addWear((o==="heat"?.4:.9)+(f.coolPeak>112?.4:0),r)
if(g){C().cert=null
C().rep=Math.max(0,C().rep-(o==="feature"?2:1))
logEvent(`${ovalLabel(s)} ${o}: ${c.n}: ${f.broke==="head_lift"?"cooked it":"engine failed"} on lap ${m+1}`,"bad")
toast(`OUT · ${ovalFailWord(f.broke)}`)}else{const e=o==="heat"?OVAL_HPURSE:OVAL_FPURSE,t=Math.round((e[y-1]||0)*(OVAL_PAY[c.tier]||1)/10)*10,n=o==="heat"?y===1?1:0:(OVAL_FREP[y-1]||0)+1
f.purse=t
f.rep=n
C().cash+=t
C().rep+=n
logEvent(`${ovalLabel(s)} ${o}: ${c.n}: ${ordN(y)} of ${k.length}${t?", purse "+fmt$(t):""}`,y<=3?"good":"")
toast(`${o==="heat"?"Heat":"Feature"} · ${ordN(y)}${t?" · "+fmt$(t):""}`)}spEvent("oval",{win:!g&&o==="feature"&&y===1,finish:!g&&o==="feature"&&y>1&&y<=3,heat:o==="heat"})
hud()
checkGoals()}else toast(g?`OUT · ${ovalFailWord(f.broke)}`:`${o==="heat"?"Heat":"Feature"} · ${T}`)
if(o==="heat"){l.heat={place:y,of:k.length,dnf:g,time:b,best:f.best,purse:f.purse||0}
const e=ovalHeatB(a,l.seed,s),t=k.map(e=>e.id),n=[]
for(let a=0;a<Math.max(t.length,e.length);a++){if(a<t.length)n.push(t[a])
if(a<e.length)n.push(e[a])}l.grid=n
l.gridMe=n.indexOf("me")
l.stage="feature"
l.hash=hKey(cfgHash(S.cfg))
f.nextGrid=l.gridMe+1
if(!g)setTimeout(()=>toast(`Heat ${ordN(y)}: feature starts ${ordN(l.gridMe+1)}`),2800)
setTimeout(()=>ovalWarm(a,l,s),1500)}else{l.feat={place:y,of:k.length,dnf:g,time:b,best:f.best,purse:f.purse||0}
l.stage="done"}if(p&&!ff&&!g){const e=ovalRecs(s),t=e[a]||{}
const n=Object.assign({},t)
if(f.best&&(!t.lap||f.best<t.lap)){n.lap=+f.best.toFixed(3)
f.pb={lap:t.lap||null}
if(t.lap)setTimeout(()=>toast(`CLASS BEST LAP · ${f.best.toFixed(2)} s (was ${t.lap.toFixed(2)})`),2700)}if(o==="feature"){n.best=Math.min(t.best||99,y)
if(y===1)n.wins=(t.wins||0)+1
n.feats=(t.feats||0)+1}e[a]=Object.assign(n,recTag())}t.oval=f
t.ovalFailed=g
t.ovalFailKind=g?f.broke:null
S.last={hash:i.h,cfg:i.cfg,env:n,res:t}
achCheck({type:"oval",r:f,failed:g})
if(o==="feature"&&!career())delete OVAL_SB[ovalBK(a,s)]
OV.p=null
save()
recompute()
renderTest()
revealVerdict()}function ovalRedraw(){const e=lastForChart()
if(S.env.testType==="oval"&&e&&e.oval)drawOvalChart(e.oval)}const BOAT_COLORS=[1918855,12002845,2911034,15253834,7028111,952970,14241423,9342606]
function boatIdle(){return SIM.isDiesel(S.cfg)?650:Math.max(750,S.cfg.cam>70?1100:850)}function boatVeh(e){const t=S.env
return{cls:e,pitch:t.boatPitch,imp:t.boatImp,gear:t.boatGear,trim:t.boatTrim,redline:S.cfg.redline,idle:boatIdle()}}function boatSetN(e){if(career())C().boatN=e
else S.boatSb=e}function boatGauss(e){let t=0
while(!t)t=e()
return Math.sqrt(-2*Math.log(t))*Math.cos(6.283185307*e())}function boatNew(e){const t=Object.keys(SIM.BOAT_CLASSES).indexOf(e)+1
const n=career()?((C().boatSeed||(C().boatSeed=Math.floor(Math.random()*1e9)+1))^C().week*7919^t*104729)>>>0:Math.floor(Math.random()*1e9)+1>>>0
const a=SIM.BOAT_CLASSES[e],s=a.field,o=pullRand((n^85635239)>>>0),i=BOAT_DRV.slice(),r=(BOAT_HN[e]||BOAT_HN.outboard).slice(),l=e=>e.splice(Math.floor(o()*e.length),1)[0],d=[]
for(let e=0;e<7;e++){const t=+(.55+.45*o()).toFixed(2)
d.push({name:l(i),boat:l(r),hp:Math.round(Math.max(s.hp*.6,s.hp+boatGauss(o)*s.sd)),dsl:o()<s.dsl,skill:t,rs:n+(e+1)*977>>>0,rt:+(.035+.12*(1-t)+.05*o()).toFixed(3),red:o()<.025,col:BOAT_COLORS[e%BOAT_COLORS.length]})}const h=[0,1,2,3,4,5,6,7]
for(let e=7;e>0;e--){const t=Math.floor(o()*(e+1));[h[e],h[t]]=[h[t],h[e]]}const c=[[0,1,2,3].map(e=>({a:h[e*2],b:h[e*2+1],win:null}))]
return{v:1,cls:e,seed:n,stage:0,field:d,rounds:c,rp:{},passes:[],done:false,place:null,wk:career()?C().week:null}}const boatRivC=new Map
function boatRival(e,t){const n=e.seed+":"+t
let a=boatRivC.get(n)
if(a)return a
const s=e.field[t-1],o=SIM.BOAT_CLASSES[e.cls]
const i=SIM.bogAiRes(s.hp,s.dsl,s.rs)
i.kg=Math.round((s.dsl?420:130)+s.hp*(s.dsl?.9:.07))
if(o.field.red){const e=pullRand(s.rs^119)
i.redline=o.field.red[0]+Math.round(e()*(o.field.red[1]-o.field.red[0])/100)*100}const r={redline:i.redline,idle:s.dsl?650:850}
let l=s.set
if(!l){const t=SIM.boatGuess(i,e.cls)
l=s.set={gear:t.gear,trim:+(.4*(s.skill-.7)).toFixed(1)}
if(t.pitch!=null)l.pitch=t.pitch
if(t.imp!=null)l.imp=t.imp}a={res:i,veh:Object.assign({cls:e.cls},r,l)}
if(boatRivC.size>40)boatRivC.clear()
boatRivC.set(n,a)
return a}function boatRivalPass(e,t,n,a){const s=t+":"+n,o=e.field[n-1]
if(e.rp[s]&&!a)return e.rp[s]
const i=boatRival(e,n),r=SIM.boatPass(i.res,Object.assign({},i.veh,{seed:(e.seed^t*131+n*7)>>>0,water:boatWaterAt(e,t),rt:o.red&&t===0?0:o.rt,noFail:true}),o.skill)
const l=o.red&&t===0,d={rt:l?-.02:r.rt,et:r.et,mph:r.mph,dnf:r.dnf||null}
if(!r.dnf&&r.et!=null&&pullRand((e.seed^t*977+n)>>>0)()<.04)d.dnf="broke",d.et=null
e.rp[s]=d
return a?Object.assign({trace:r.trace,cut:d.dnf==="broke"?.3+.5*pullRand(e.seed^n)():null},d):d}function boatTot(e){return e.rt!=null&&e.rt<0?Infinity:e.et==null?1e6+(e.dist?-e.dist:0):e.rt+e.et}function boatJudge(e,t){const n=e.rt!=null&&e.rt<0,a=t.rt!=null&&t.rt<0
if(n&&a)return e.rt<t.rt?"b":"a"
if(n)return"b"
if(a)return"a"
const s=boatTot(e),o=boatTot(t)
return s<=o?"a":"b"}function boatResolve(e,t){for(const n of e.rounds[t]){if(n.win!=null||n.a===0||n.b===0)continue
const a=boatRivalPass(e,t,n.a),s=boatRivalPass(e,t,n.b)
n.pa=a
n.pb=s
n.win=boatJudge(a,s)==="a"?n.a:n.b}}function boatNext(e){const t=e.rounds[e.stage],n=t.map(e=>e.win),a=[]
for(let e=0;e<n.length;e+=2)a.push({a:n[e],b:n[e+1],win:null})
return a}function boatBtnText(e,t){const n=$("boatBtn")
const a=e+"|"+(t||"")
if(n.dataset.k===a)return
n.dataset.k=a
n.innerHTML=e+(t?`<small>${t}</small>`:"")}function boatBreak(e){BT.failed=true
BT.failKind=e
run.fail=true
run.failKind=FAIL_VISUAL[e]||"rod"
failFlash()}function boatStart(){$("app").classList.add("onstrip")
const e=boatEnvFix()
let t=boatLive()
if(!t||t.cls!==e){t=boatNew(e)
boatSetN(t)
if(career())(C().boatWk=C().boatWk||{})[e]=C().week}const n=stdEnv(),a=SIM.boatPrep(S.cfg,n)
const s=wearInfo(a)
if(s&&s.w>0){const e=1-.05*Math.min(1,s.w)
a.torque=a.torque.map(t=>t*e)
if(a.naTorque)a.naTorque=a.naTorque.map(t=>t*e)
a.power=a.power.map(t=>t*e)
a.peakTq*=e
a.peakHp*=e
a.wornBy=Math.round((1-e)*100)}boatResolve(t,t.stage)
const o=boatMyMatch(t),i=o.a===0?o.b:o.a,r=t.stage,l=boatWaterAt(t,r),d=boatRivalPass(t,r,i,true),h=t.field[i-1]
const c=testSnap(),p=hKey(c.h),u=boatVeh(e)
u.water=l
u.seed=career()?(t.seed^r*7919+(C().boatRuns=(C().boatRuns||0)+1))>>>0:Math.floor(Math.random()*1e9)
if(s&&s.w>=1)u.wornAt=.6+Math.random()*3
const f=SIM.boatRun(a,u),g=SIM.BOAT_CLASSES[e]
BT={p:f,res:a,env:n,veh:u,k:e,hk:p,snap:c,N:t,stage:r,water:l,oi:i,opp:d,of:h,auto:S.env.boatDrive==="auto",took:null,t0:performance.now(),green:null,last:performance.now(),down:false,tc:0,foul:false,failed:false,failKind:null,doneAt:null,lastPtr:0,hops:0,blown:false,color:16742938,label:BOAT_RND[r],ox:0,ov:0,oDone:false}
BT.green=BT.t0+3e3
ENGINE_VIS.setAutoRotate(false)
$("rpmbox").style.display="block"
$("boatCtl").style.display=""
$("boatBtn").dataset.k=""
$("boatBtn").disabled=false
$("testProg").classList.remove("done")
sfx("start")
feelStart("boat",.75)
boatHud()
scrollCtlIntoView("boatCtl")
const m=()=>{if(!BT||BT.finished)return
const e=performance.now()
const t=Math.min(.25,(e-BT.last)/1e3)
BT.last=e
const n=f.st
if(e>=BT.green){let a=Math.min(t,(e-BT.green)/1e3)
while(a>1e-6&&n.t<60){const e=Math.min(.02,a)
a-=e
const t=boatCtl(n)
f.step(e,t.thr,t.trim)}}else if(BT.down&&!BT.foul&&!BT.auto){BT.foul=true
buzz([60,30,60])}if(n.broke&&!BT.failed)boatBreak(n.broke)
if(n.hops>BT.hops){BT.hops=n.hops
sfx("mudslap")
if(!n.done)feelHit("land",.45)}if(!BT.rooster&&n.v>1){BT.rooster=true
if(typeof foley==="function")foley("rooster")}if(n.blown&&!BT.blown)buzz([12])
BT.blown=n.blown
const a=e<BT.green?0:n.t,s=boatOppAt(a)
BT.ox=s.x
BT.ov=s.v
BT.oDone=s.done
if(n.done&&BT.doneAt==null&&(BT.oDone||n.t-n.doneT>1.2)){BT.doneAt=e
const t=boatWinNow()
const a=BT.opp,s=BT.failed,o=!BT.foul&&n.et!=null&&!n.dnf&&a.et!=null?Math.abs(n.rt+n.et-a.rt-a.et):null
feelEnd({broke:s,tone:t?"win":"bad",big:t?BT.stage===2?"WON THE NIGHT":"WIN":"LOSS",sub:BT.foul?"red light":a.rt<0?"they red-lit":o!=null?"by "+feelSec(o):n.et==null||n.dnf?"no time":"they didn't finish",crowd:{broke:s,won:t&&!s}})}if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat(boatVisFrame(e,t))
boatHud()
feelFrame({on:e>=BT.green&&!n.done&&!BT.failed&&n.v>.3,v:n.v})
run.on=true
if(BT.failed)run.rpm=Math.max(0,run.rpm-380)
else run.rpm=n.rpm
run.load=BT.failed||n.done?0:n.foot
tachNum(run.rpm)
$("testProg").style.width=Math.min(100,100*n.x/SIM.BOAT_FT)+"%"
if(BT.doneAt==null||e-BT.doneAt<2600&&!BT.skip)requestAnimationFrame(m)
else boatFinish()}
requestAnimationFrame(m)}function boatCtl(e){if(BT.failed)return{thr:0,trim:0}
if(BT.auto){const e=BT.p.auto(1)
return e}return{thr:BT.down?1:0,trim:BT.tc}}function boatOppAt(e){const t=BT.opp.trace||[]
if(e<=0||!t.length)return{x:0,v:0,done:false,bow:0,pl:0}
const n=BT.opp.dnf&&BT.opp.cut!=null?t[Math.min(t.length-1,Math.floor(t.length*BT.opp.cut))].t:Infinity
let a=1
const s=Math.min(e,n)
while(a<t.length&&t[a].t<s)a++
const o=t[a-1],i=t[Math.min(a,t.length-1)],r=i.t>o.t?Math.max(0,Math.min(1,(s-o.t)/(i.t-o.t))):0
let l=o.x+(i.x-o.x)*r,d=o.v+(i.v-o.v)*r
const h=t[t.length-1]
if(e>n){const t=e-n,a=Math.max(0,d-t*9)
l+=(d+a)/2*Math.min(t,d/9)
d=a}else if(e>h.t){const t=e-h.t,n=Math.max(0,h.v-t*12)
l=h.x+(h.v+n)/2*Math.min(t,h.v/12)
d=n}return{x:l,v:d,done:e>=Math.min(n,h.t)}}function boatWinNow(){const e=BT.p.st
const t={rt:BT.foul?-.01:e.rt,et:BT.failed||e.dnf?null:e.et,dist:e.x}
return boatJudge(t,BT.opp)==="a"}function boatVisFrame(e,t){const n=BT.p.st,a=BT.opp,s=e<BT.green?0:n.t,o=(e-BT.t0)/1e3,i=e<BT.green
const r={pre:o>.6,stage:o>1,amb:i?Math.max(0,Math.min(3,Math.floor((o-1.5)/.5)+1)):0,green:!i,redMe:BT.foul,redOpp:!!(a.rt!=null&&a.rt<0)}
const l=boatOppAt(s),d=SIM.BOAT_CLASSES[BT.k]
return{on:true,phase:i?"tree":n.done?"done":"run",cls:BT.k,hull:d.hull,drive:d.drive,dt:t,night:!!S.night,water:BT.water,tree:r,me:{x:n.x,v:n.v,rpm:BT.failed?run.rpm:n.rpm,thr:n.foot,trim:n.trim,bow:n.bow,pl:n.pl,slip:n.slip,blown:n.blown,air:n.air,porp:n.porp,walk:n.walk,lr:n.Lr,hop:n.hopV,flip:n.dnf==="blowover",hook:n.dnf==="hooked",stuff:n.dnf==="stuffed",failed:BT.failed,color:BT.color,smoke:BT.res.diesel?.5:.08},opp:{x:l.x,v:l.v,bow:l.v>1?Math.max(0,6.5*Math.exp(-Math.pow((l.v/9-1)/.8,2)))+2:0,pl:Math.min(1,Math.max(0,l.v/9-.6)),thr:l.done?0:s>(a.rt||0)?1:0,color:BT.of.col,name:BT.of.name,flip:a.dnf==="blowover"&&l.done},finish:n.finished,meEt:n.et,meMph:n.mph,oppEt:l.done?a.et:null,oppMph:l.done?a.mph:null,won:BT.doneAt!=null?boatWinNow():null,skip:!!BT.skip}}function boatHud(){if(!BT)return
const e=BT.p.st,t=performance.now(),n=t<BT.green,a=SIM.BOAT_FT,s=e=>Math.min(100,100*Math.max(0,e)/a)
const o=n?0:Math.max(0,e.t-(e.rt||e.t)),i=BT.failed||e.dnf||BT.foul?"broke":e.finished?"full":""
const r=BT.failed?"BROKE":BT.foul?"RED LIGHT":e.dnf?{blowover:"blew over",hooked:"hooked",stuffed:"stuffed it",time:"stuck on the hump"}[e.dnf]||"DNF":e.finished?`${e.mph.toFixed(1)} mph`:n?t>BT.t0+1500?"ambers…":"staged":e.phase==="line"?"GREEN!":Math.round(e.v*2.237)+" mph"
const l=e.finished?`${e.et.toFixed(3)}<i>s</i>`:`${Math.round(e.x*3.28084)}<i>ft</i>`
const d=e.T/Math.max(1,BT.p.Tc0*(1+Math.pow(e.v/12,2))),h=Math.min(100,Math.round(d/1.4*100)),c=SIM.boatTrimRange(),p=e=>Math.round(100*(e-c[0])/(c[1]-c[0]))
const u=e.v/SIM.BOAT_HULLS[BT.p.hull].vh,f=u<.8?-2:u>2.2?BT.p.opt:-2+(BT.p.opt+2)*Math.min(1,Math.max(0,(u-.8)/1.4))
const g=e.dnf?"":e.Lr>.75?`<b style="color:var(--crit)">NOSE LIGHT</b>`:e.walk>.4?`<b style="color:var(--crit)">CHINE WALK</b>`:e.porp>.3?`<b style="color:var(--warn)">PORPOISING</b>`:e.blown?`<b style="color:var(--crit)">BLOWN OUT</b>`:e.air?`<b style="color:var(--info)">AIRBORNE</b>`:e.debris?`<b style="color:var(--warn)">${e.debris.kind==="grate"?"STICK IN THE GRATE":"WEED"}</b>`:`blowout past 100%`
$("boatLive").innerHTML=`<div class="ph"><div class="ph-top ${i}"><b>${l}</b><span>${BT.label} · vs ${esc(BT.of.name)}<br>${r}</span></div>\n    <div class="ph-bar"><i class="fill" style="width:${s(e.x)}%"></i><i class="mk lead" style="left:${s(BT.ox)}%"></i></div><div class="ph-lbl"><span>0</span><span>${esc(BT.of.boat)} <b>${Math.round(BT.ox*3.28084)} ft</b></span><span>1,000 ft</span></div>\n    <div class="ph-lbl"><span>Water <b>${esc(BT.water.name)}</b></span><span>${BT.water.wind>=0?"head":"tail"}wind <b>${Math.abs(BT.water.wind).toFixed(1)} m/s</b></span></div></div>\n    <div class="ph"><div class="ph-lbl" style="margin-top:0"><span>${BT.p.jet?"Pump":"Prop"} load <b>${Math.round(d*100)}%</b></span><span>${g}</span></div>\n    <div class="ph-bar"><i class="zone" style="left:${Math.round(100/1.4)}%;width:${100-Math.round(100/1.4)}%"></i><i class="fill${e.blown?" ra":""}" style="width:${h}%"></i></div>\n    <div class="ph-lbl"><span>Trim <b>${e.trim>=0?"+":""}${e.trim.toFixed(1)}°</b></span><span>${u<1?"in for the hump":"out with speed"}</span></div>\n    <div class="ph-bar"><i class="sw" style="left:${Math.max(0,p(f-.6))}%;width:${p(f+.6)-p(f-.6)}%"></i><i class="nd ${e.porp>.3||e.walk>.3||e.Lr>.7?"hot":Math.abs(e.trim-f)<.7?"ok":""}" style="left:${Math.min(99,Math.max(1,p(e.trim)))}%"></i></div></div>\n    <div class="ph-row"><div class="peak"><b>${Math.round(e.v*2.237)}</b><span>mph</span></div><div class="peak"><b>${Math.round(e.slip*100)}<i>%</i></b><span>slip</span></div><div class="peak"><b style="color:${e.cool>100?"var(--crit)":e.cool>80?"var(--warn)":""}">${Math.round(e.cool)}<i>°C</i></b><span>water</span></div></div>`
const m=$("boatTrimIn"),b=$("boatTrimOut")
if(m){m.classList.toggle("on",BT.tc<0)
b.classList.toggle("on",BT.tc>0)}if(BT.failed)boatBtnText("BROKE","tap to skip")
else if(BT.doneAt!=null||e.done){const t=BT.doneAt!=null?boatWinNow():null
boatBtnText(t===true?"WIN":t===false?"LOSS":e.finished?`${e.et.toFixed(3)} S`:"DNF","tap to skip")}else if(BT.auto)boatBtnText(n?"AUTO DRIVER":"AUTO",n?"it leaves on the green":"tap throttle or trim to take over")
else if(n)boatBtnText(BT.foul?"RED LIGHT":"WAIT FOR THE GREEN",BT.foul?"you left early: run it out":"then hold for throttle")
else if(BT.down)boatBtnText(e.blown?"BLOWN OUT: FEATHER":e.air?"AIRBORNE: LIFT":u<1.1?"THROUGH THE HUMP":"ON PLANE",e.blown?"ease off until it hooks up":"trim out with speed")
else boatBtnText(e.phase==="line"?"GO!":"FEATHERED","hold for throttle")}function boatTakeOver(){if(!BT||!BT.auto)return
const e=BT.p.st
BT.auto=false
BT.took=e.phase==="line"?0:Math.round(e.x*3.28084)
BT.down=e.foot>.5
toast("You have it")}function boatPress(){if(!BT||BT.finished)return
const e=BT.p.st,t=performance.now()
if(e.done||BT.failed||BT.doneAt!=null){boatSkip()
return}if(BT.auto){if(t<BT.green){toast("The auto driver has the light")
return}boatTakeOver()}BT.down=true
if(t<BT.green&&!BT.foul){BT.foul=true
buzz([60,30,60])}}function boatRelease(){if(!BT)return
BT.down=false}function boatTrim(e){if(!BT||BT.finished)return
if(BT.auto){if(performance.now()<BT.green)return
boatTakeOver()}BT.tc=e}function boatSkip(){if(!BT||BT.finished)return
const e=BT.p,t=e.st
if(!t.done){if(performance.now()<BT.green)BT.green=performance.now()
let n=0
while(!t.done&&n++<3e3){const t=BT.auto?e.auto(1):{thr:BT.down?1:e.auto(1).thr,trim:BT.tc}
e.step(.02,t.thr,t.trim)}if(t.broke&&!BT.failed)boatBreak(t.broke)}if(ENGINE_VIS.boatSkip)ENGINE_VIS.boatSkip()
BT.skip=true
if(BT.doneAt==null)BT.doneAt=performance.now()-2600}function boatFinish(){if(!BT||BT.finished)return
BT.finished=true
const{p:e,res:t,env:n,k:a,snap:s,hk:o,N:i,stage:r,oi:l}=BT
const d=e.result(),h=BT.failed,c=SIM.BOAT_CLASSES[a],p=testSame(s)
setTimeout(()=>{if(!testing){if(ENGINE_VIS.setBoat)ENGINE_VIS.setBoat({on:false})
$("app").classList.remove("onstrip")}},2200)
testing=false
run.on=false
run.fail=false
run.rpm=0
$("rpmbox").style.display="none"
$("boatCtl").style.display="none"
$("testProg").classList.add("done")
setTimeout(()=>{$("testProg").style.width="0"},700)
ENGINE_VIS.setAutoRotate(null)
const u={rt:BT.foul?-.01:d.rt,et:h||d.dnf?null:d.et,mph:d.mph,dist:d.dist,dnf:h?"broke":d.dnf}
const f=BT.opp,g=boatJudge(u,f)==="a"
feelCrowd("boat",{broke:h,won:g&&!h})
const m=boatMyMatch(i)
if(m){m.win=g?0:l
m.pa=m.a===0?u:f
m.pb=m.a===0?f:u}d.match={label:BT.label,stage:r,opp:BT.of.name,boat:BT.of.boat,hp:BT.of.hp,oppRt:f.rt,oppEt:f.et,oppMph:f.mph,oppDnf:f.dnf,won:g,foul:BT.foul,margin:u.et!=null&&f.et!=null&&!BT.foul&&!(f.rt<0)?+(boatTot(u)-boatTot(f)).toFixed(3):null}
d.clsName=c.n
d.tier=c.tier
d.auto=BT.auto||BT.took!=null?{took:BT.took}:null
d.at=Date.now()
if(h){d.broke=d.broke||BT.failKind
d.failKind=d.failKind||BT.failKind}i.passes.push({stage:r,et:u.et,mph:u.mph,rt:u.rt,dnf:u.dnf||null,won:g})
let b=null
if(!g||h)b=r===2?2:r===1?3:5
else if(r===2)b=1
if(b){i.done=true
i.place=b}else{const e=boatNext(i)
i.stage++
i.rounds[i.stage]=e}if(i.stage<3&&!i.done)boatResolve(i,i.stage)
d.night={place:b,stage:r,label:BT.label,cls:a,done:i.done}
if(p)boatPb(d,h||BT.foul)
t.boat=d
t.boatFailed=h
t.boatFailKind=h?BT.failKind:null
S.last={hash:s.h,cfg:s.cfg,env:n,res:t}
const v=u.et!=null?`${u.et.toFixed(3)} @ ${Math.round(u.mph)}`:h?"broke":"DNF"
if(career()&&p){addWear(.45+.15*c.tier,o)
if(h){C().cert=null
C().rep=Math.max(0,C().rep-2)
logEvent(`Boat drags: ${c.n}: ${d.broke==="valve_float"?"floated the valves":"let go"} ${d.distFt} ft down the river`,"bad")
toast(`BROKE ON THE RIVER · ${d.distFt} ft`)}else toast(`${BT.label} · ${g?"WIN":"LOSS"} · ${v}`)
if(b){const e=Math.round(c.purse*(BOAT_PAY[b]||0)/10)*10,t=BOAT_REPS[b]||0
i.purse=e
d.purse=e
d.rep=t
C().cash+=e
C().rep+=t
logEvent(`Boat drags: ${c.n}: ${BOAT_PLACE[b].toLowerCase()}${e?", purse "+fmt$(e):""}`,b<=2?"good":"")
if(e)setTimeout(()=>toast(`${BOAT_PLACE[b]} · ${fmt$(e)}`),2700)
spEvent("boat",{win:b===1,finish:b===2||b===3})}hud()
checkGoals()}else toast(h?`BROKE ON THE RIVER · ${d.distFt} ft`:`${BT.label} · ${g?"WIN":"LOSS"} · ${v}`)
achCheck({type:"boat",r:d,failed:h,place:b})
BT.p=null
save()
recompute()
renderTest()
revealVerdict()}function boatPb(e,t){if(ff||t||e.et==null)return
const n=recBucket("boat"),a=n[e.cls]
if(a&&!(e.et<a.et)){if(e.mph>(a.top||0))a.top=e.mph
return}n[e.cls]=Object.assign({et:e.et,mph:e.mph,top:Math.max(e.mph,a&&a.top||0)},recTag())
if(a){e.pb={was:a.et.toFixed(3)}
setTimeout(()=>toast(`CLASS BEST · ${e.et.toFixed(3)} s (was ${e.pb.was})`),3200)}}function boatShop(){const e=boatEnvFix(),t=e+"|"+cfgHash(S.cfg)
if(boatShopC.has(t))return boatShopC.get(t)
const n=SIM.boatPrep(S.cfg,stdEnv())
const a=SIM.boatTune(n,e,{redline:S.cfg.redline,idle:boatIdle(),trim:S.env.boatTrim})
if(boatShopC.size>20)boatShopC.clear()
boatShopC.set(t,a)
return a}$("envBox").addEventListener("click",e=>{if(e.target.closest("[data-boatleave]")){const e=boatLive()
if(!e||testing)return
if(!sure("Leave the night? You forfeit this round.","Leave"))return
e.done=true
e.place=[5,3,2][e.stage]||5
e.purse=0
save()
renderTest()
return}if(e.target.closest("[data-boatshop]")){const t=boatEnvFix(),n=t+"|"+cfgHash(S.cfg),a=SIM.BOAT_CLASSES[t]
if(!boatShopC.has(n)){const t=e.target.closest("[data-boatshop]")
t.textContent="Prop shop is running the numbers…"
t.disabled=true
setTimeout(()=>{boatShop()
renderEnv()},30)
return}const s=boatShopC.get(n)
if(s){if(a.drive==="jet")S.env.boatImp=s.imp
else S.env.boatPitch=s.pitch
S.env.boatGear=s.gear
boatEnvFix()
renderEnv()
save()
toast("Fitted · "+boatShopTxt(s,a).split(" → ")[0])}return}const t=e.target.closest("[data-tk]")
if(!t)return
const n=t.dataset.tk,a=t.dataset.tv
if(n==="boatCls"){const e=clsLocked(SIM.BOAT_CLASSES,a)
if(e){toast(`${SIM.BOAT_CLASSES[a].n} opens at ${e} rep`)
return}if(a!==S.env.boatCls){S.env.boatPitch=null
S.env.boatGear=null
S.env.boatImp=null}}S.env[n]=n==="boatImp"?+a:a
boatEnvFix()
renderEnv()
save()
buzz(6)
evPickRender()})
function boatRunBtn(){const e=boatLive(),t=$("runTest")
if(testing)return
const n=S.env.boatCls
if(e&&e.cls===n){const n=boatMyMatch(e),a=n?n.a===0?n.b:n.a:null
t.textContent=`To the line · ${BOAT_RND[e.stage].toLowerCase()}${a?" vs "+e.field[a-1].name.split(" ").pop():""}`}else{const e=testCost()
t.textContent=`Enter the boat drags${e?" · "+fmt$(e):""}`}}function boatRedraw(){const e=lastForChart()
if(S.env.testType==="boat"&&e&&e.boat)drawBoatTrace(e.boat)}(()=>{const e=$("boatBtn"),t=$("boatTrimIn"),n=$("boatTrimOut")
holdBtn(e,()=>BT,boatPress,boatRelease,e=>{if(!e.p)return
boatPress()
setTimeout(boatRelease,60)});[[t,-1],[n,1]].forEach(([e,t])=>{e.addEventListener("pointerdown",n=>{n.preventDefault()
try{e.setPointerCapture(n.pointerId)}catch(e){}boatTrim(t)});["pointerup","pointercancel"].forEach(n=>e.addEventListener(n,()=>{if(BT&&BT.tc===t)BT.tc=0}))
e.addEventListener("contextmenu",e=>e.preventDefault())})
document.addEventListener("keydown",e=>{if(!BT||BT.finished||$("boatCtl").style.display==="none"||e.ctrlKey||e.metaKey||e.altKey)return
if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault()
if(!e.repeat)boatTrim(e.key==="ArrowUp"?1:-1)}})
document.addEventListener("keyup",e=>{if(!BT)return
if(e.key==="ArrowUp"||e.key==="ArrowDown"){if(BT.tc===(e.key==="ArrowUp"?1:-1))BT.tc=0}})})()
const TROPHY_LOG_MAX=240,TROPHY_RET_MAX=24,TR_STANDS=6
const trF=(e,t)=>e==null||!isFinite(e)?"—":(+e).toFixed(t)
const trCls=(e,t)=>e&&e[t]&&e[t].n||t||""
const trHill=e=>trCls(SIM.HILL_CLASSES,e),trCh=e=>e&&SIM.CHASSIS&&SIM.CHASSIS[e.ch]?SIM.CHASSIS[e.ch].n:""
const TROPHY_EV=[{k:"drag",n:"Drag racing",shape:"cup",types:["drag"],win:e=>{const t=e.r,n=t&&t.night
if(e.failed||!n||n.place!==1)return null
const a=(SIM.AERO[t.body]||{}).n||""
return{t:"Won the night",what:`${RN_FMT[n.fmt]||"Race night"} at Section Line Dragway: beat ${n.opp||"the field"} in the final.`,nums:[["ET",t.et!=null?trF(t.et,3)+" s":"—"],["Trap",t.mph!=null?Math.round(t.mph)+" mph":"—"],["Reaction",t.race&&t.race.rt!=null?trF(t.race.rt,3):"—"],["Class",a]],veh:a,u:"d"+(t.at||Date.now())}}},{k:"pull",n:"Truck & tractor pull",shape:"wrench",types:["pull"],win:e=>{const t=e.r
if(e.failed||t.poPending||t.dq||t.place!==1)return null
return{t:`${t.clsName||"Pull"}: first`,what:`Longest pull of the night${t.pullOff!=null?", settled in a pull-off":""}${t.of?" against "+(t.of-1)+" others":""}.`,nums:[["Distance",t.full?"FULL · 300 ft":trF(t.distFt,1)+" ft"],["Pull-off",t.pullOff!=null?trF(t.pullOff,1)+" ft":"—"],["Gear",t.gearName||"—"],["Field",t.of||"—"]],veh:t.clsName||""}},extra:e=>{const t=e.r,n=t&&t.ser
if(e.failed||!n||!n.done||!n.champMe)return null
return{t:"Series champion",shape:"title",what:`${t.clsName||"Pulling"} series, season ${n.season}: ${n.pts} points over ${n.n} rounds.`,nums:[["Points",(n.stand.find(e=>e.me)||{}).pts||"—"],["Season",n.season],["Rounds",n.n]],veh:t.clsName||"",u:"ps"+n.season+(t.cls||"")}}},{k:"salt",n:"Bitterwater",shape:"salt",types:["salt"],win:e=>{const t=e.r
if(e.failed||!t||t.outcome!=="record")return null
return{t:`Class record · ${t.cls&&t.cls.key||""}`,what:`Two-way average over the mile on the ${t.courseName||"salt"}${t.rec?`, beating ${trF(t.rec.mph,3)} mph`:""}.${t.club?" Into the 200 MPH Club.":""}`,nums:[["Record",trF(t.avg,3)+" mph"],["Runs",t.firstMph!=null?trF(t.firstMph,1)+" / "+trF(t.mileMph,1):"—"],["Peak",t.peakMph!=null?Math.round(t.peakMph)+" mph":"—"],["Body",t.clsName||"—"]],veh:t.clsName||""}}},{k:"bog",n:"Mud bog",shape:"boot",types:["bog"],win:e=>{const t=e.r
if(e.failed||t.place!==1)return null
return{t:`${t.clsName||"Mud bog"}: first`,what:t.cleared?"Through the pit quickest of the night.":"Farthest into the pit of the night.",nums:[["Result",t.cleared?trF(t.pitT,2)+" s":trF(t.distM,1)+" m"],["Field",t.of||"—"],["Driver",t.auto?"auto":"you"]],veh:t.clsName||""}}},{k:"road",n:"Road course",shape:"wheel",types:["road"],win:e=>{const t=e.r
if(e.failed||!t||t.lapT==null||!(t.rivBeat||t.pb&&t.pb.was))return null
return{t:t.rivBeat?`Head-to-head · ${t.trkName||"the circuit"}`:`Lap record · ${t.trkName||"the circuit"}`,tier:t.rivBeat?"gold":"silver",what:t.rivBeat?`Beat a rival's posted lap at ${t.trkName||"the circuit"} in ${t.chName||"their car"}.`:`A new best around ${t.trkName||"the circuit"} in ${t.chName||"the car"}, ${trF(t.pb.was-t.lapT,2)} s under the old mark.`,nums:[["Lap",fmtLap(t.lapT,2)],["0–100",t.zero100!=null?trF(t.zero100,1)+" s":"—"],["Top",t.top&&t.top.kmh?Math.round(t.top.kmh)+" km/h":"—"],["Tyres",t.tyreName||"—"]],veh:t.chName||""}}},{k:"e24",n:"24 Hours of Prairie Sky",shape:"tallcup",types:["e24"],win:e=>{const t=e.r
if(!t||!t.classified||!(t.posCls<=3))return null
return{t:t.posCls===1?`Class win · ${t.clsName}`:`${ordN(t.posCls)} in ${t.clsName}`,tier:t.posCls===1?"gold":t.posCls===2?"silver":"bronze",what:`${t.laps} laps of ${t.trkName}, ${ordN(t.pos)} overall of ${t.of}.`,nums:[["Distance",Math.round(t.km||0).toLocaleString("en-CA")+" km"],["Laps",t.laps],["Best lap",fmtLap(t.bestLap!=null?t.bestLap:t.best,2)],["Pits",t.pits!=null?t.pits:"—"]],veh:t.chName||""}}},{k:"pikes",n:"Cloudsplitter Peak",shape:"peak",types:["pikes","hill","hillclimb","pikes_peak"],win:e=>{const t=e.r
if(!t||t.dnf||t.place!==1)return null
return{t:`${t.clsName||"Cloudsplitter Peak"}: King of the Mountain`,what:`To the summit in ${fmtHill(t.time)}, quickest of ${t.of}.`,nums:[["Time",fmtHill(t.time)],["Average",t.avgKmh!=null?t.avgKmh+" km/h":"—"],["Field",t.of||"—"],["Driver",t.auto?"auto":"you"]],veh:t.chName||""}}},{k:"oval",n:"Dirt oval",shape:"cup",types:["oval"],win:e=>{const t=e.r
if(e.failed||!t||t.stage!=="feature"||t.place!==1)return null
return{t:`${t.clsName||"Dirt oval"} feature: first`,what:`Won the ${t.N}-lap feature on ${t.night} ${t.surf==="asphalt"?"asphalt":"clay"} from ${ordN(t.gridMe)} on the grid, against ${t.of-1} others.`,nums:[["Time",fmtOvRace(t.time)],["Best lap",fmtOv(t.best)+" s"],["Started",ordN(t.gridMe)],["Field",t.of]],veh:t.clsName||"",u:"ovf"+(t.at||Date.now())}},extra:e=>{const t=e.r
if(e.failed||!t||t.stage!=="heat"||t.place!==1)return null
return{t:`${t.clsName||"Dirt oval"} heat: first`,tier:"bronze",what:`Won the ${t.N}-lap heat, which put the car on the front row for the feature.`,nums:[["Time",fmtOvRace(t.time)],["Best lap",fmtOv(t.best)+" s"],["Field",t.of]],veh:t.clsName||"",u:"ovh"+(t.at||Date.now())}}},{k:"boat",n:"Boat drags",shape:"prop",types:["boat","boatdrag","boat_drag"]},{k:"team",n:"Team championships",shape:"title",types:["team"],win:()=>{if(!career())return null
const e=pcS().last,t=e&&e.end
if(!t||t.pos!==1)return null
const n=PC_EVENTS[e.ev]
return{t:`${n.n} champions`,what:`Supplied ${e.team} and ${e.name} to the ${n.n.toLowerCase()} title, season ${e.season}.`,nums:[["Points",t.pts],["Title bonus",fmt$(t.bonus)],["Budget used",`${fmt$(t.spent)} of ${fmt$(t.budget)}`]],veh:n.n,u:"tm"+e.season+e.ev}}},{k:"spon",n:"Sponsors",shape:"pennant",types:["sponsor"],win:()=>{if(!career())return null
const e=spS(),t=e.active[e.active.length-1]
if(!t)return null
const n=spBrand(t.b),a=tropBook()
if(a.log.some(e=>e.ev==="spon"&&e.brand===n.id))return null
return{t:n.name,brand:n.id,slot:"pennant",what:`${n.tag}: signed for ${t.weeks} weeks${t.ret?", "+fmt$(t.ret)+" a week":""}.`,nums:[["Signed",e.hist.signed],["Completed",e.hist.done],["Earned",fmt$(e.hist.earned||0)]]}}}]
function tropEv(e){return TROPHY_EV.find(t=>t.k===e)||{k:e,n:String(e||"Event").replace(/^./,e=>e.toUpperCase()),shape:"obelisk"}}function tropEvOf(e){return TROPHY_EV.find(t=>t.types&&t.types.includes(e))||null}function tropGeneric(e){const t=e.r
if(!t||e.failed||!(t.place===1||t.won===true||t.win===true))return null
const n=[]
if(t.et!=null)n.push(["Time",trF(t.et,3)+" s"])
else if(t.time!=null)n.push(["Time",trF(t.time,2)+" s"])
if(t.mph!=null)n.push(["Speed",Math.round(t.mph)+" mph"])
if(t.of)n.push(["Field",t.of])
return{t:`${t.clsName||"Event"}: first`,what:"First of the field.",nums:n,veh:t.clsName||t.car||""}}function tropBook(){if(ff)return{v:1,log:[],retired:[]}
const e=career(),t=e?C():S,n=e?"trophies":"sbTrophies"
let a=t[n]
if(!a||typeof a!=="object"||!Array.isArray(a.log)){a=t[n]={v:1,log:[],retired:[]}
tropSeed(a)}if(!Array.isArray(a.retired))a.retired=[]
return a}function tropStamp(e,t){const n={d:t&&t.d||Date.now()}
if(t&&t.w!=null)n.w=t.w
else if(!t&&career())n.w=C().week
return Object.assign(e,n)}function tropSeed(e){if(ff)return
const t=recs(),n=e.log,a=tropSeed.cut||0
let s=0
const o=(e,t)=>{if(t&&t.d&&a&&t.d>=a)return
const o=Object.assign({id:"s"+ ++s,seed:true,eng:t&&t.n||""},e)
if(t&&t.d)o.d=t.d
if(t&&t.w!=null)o.w=t.w
n.push(o)}
const i=(t.nightsWon||0)-(tropSeed.night?1:0)
if(i>0)o({ev:"drag",t:i>1?`Won the night ×${i}`:"Won the night",x:i,what:`Race nights won at Section Line Dragway${t.nightsRun?`: ${t.nightsWon} of ${t.nightsRun} entered`:""}, before the trophy room kept dates.`,nums:[["Won",i],["Entered",t.nightsRun||"—"]]},{});(Array.isArray(t.pullTitles)?t.pullTitles:[]).forEach(e=>o({ev:"pull",shape:"title",t:"Series champion",what:`${trCls(SIM.PULL_CLASSES,e.k)} series, season ${e.season}.`,nums:[["Points",e.pts],["Season",e.season]],veh:trCls(SIM.PULL_CLASSES,e.k)},e))
if(t.pull&&typeof t.pull==="object")Object.keys(t.pull).forEach(e=>{const n=t.pull[e]
if(n&&n.full)o({ev:"pull",tier:"silver",t:`Full pull · ${trCls(SIM.PULL_CLASSES,e)}`,what:"Dragged the sled the whole 300 ft.",nums:[["Distance","300 ft"]],veh:trCls(SIM.PULL_CLASSES,e)},n)})
if(t.bog&&typeof t.bog==="object")Object.keys(t.bog).forEach(e=>{const n=t.bog[e]
if(n&&n.c)o({ev:"bog",tier:"silver",t:`Through the pit · ${trCls(SIM.BOG_CLASSES,e)}`,what:"Cleared the whole pit.",nums:[["Best",trF(n.t,2)+" s"]],veh:trCls(SIM.BOG_CLASSES,e)},n)})
if(t.hill&&typeof t.hill==="object")Object.keys(t.hill).forEach(e=>{const n=t.hill[e]
if(n&&n.t)o({ev:"pikes",tier:"silver",t:`To the summit · ${trHill(e)}`,what:"Ran Cloudsplitter Peak clean, bottom to top.",nums:[["Best",fmtHill(n.t)]],veh:trCh(n)},n)})
if(t.lsr&&t.lsr.rec)Object.keys(t.lsr.rec).forEach(e=>{const n=t.lsr.rec[e]
if(n&&n.mph)o({ev:"salt",t:`Class record · ${e}`,what:`Two-way average over the mile${n.was?`, beating ${trF(n.was,3)} mph`:""}.`,nums:[["Record",trF(n.mph,3)+" mph"],["Runs",Array.isArray(n.runs)?n.runs.map(e=>trF(e,1)).join(" / "):"—"]]},n)})
if(t.e24Best&&t.e24Best<=3)o({ev:"e24",tier:t.e24Best===1?"gold":t.e24Best===2?"silver":"bronze",t:t.e24Best===1?"Class win":`${ordN(t.e24Best)} in class`,what:"Best class finish at the 24 Hours of Prairie Sky.",nums:[["Best",ordN(t.e24Best)],["Starts",t.e24Runs||"—"]]},{})
if(career()){const e=spS()
e.active.forEach(t=>{const n=spBrand(t.b)
o({ev:"spon",slot:"pennant",brand:n.id,t:n.name,what:`${n.tag}: on the car now.`,nums:[["Signed",e.hist.signed],["Earned",fmt$(e.hist.earned||0)]]},{w:t.w0!=null?t.w0:C().week})})}e.seeded=Date.now()}function tropHook(e){if(!e||ff||!S||!S.mode)return
if(e.type==="retro"){tropBook()
return}const t=tropEvOf(e.type),n=!!t
let a=null,s=null
const o=career(),i=o?C():S,r=!(i[o?"trophies":"sbTrophies"]&&Array.isArray(i[o?"trophies":"sbTrophies"].log))
if(r){tropSeed.cut=Date.now()-15e3
tropSeed.night=e.type==="drag"&&e.r&&e.r.night&&e.r.night.place===1}const l=tropBook()
tropSeed.cut=0
tropSeed.night=false
try{a=t&&t.win?t.win(e):(!n||!t.win)&&e.r?tropGeneric(e):null
s=t&&t.extra?t.extra(e):null}catch(e){a=null}const d=t?t.k:e.type
let h=0
for(const e of[a,s]){if(!e)continue
if(e.u&&l.log.some(t=>t.u===e.u))continue
const t=tropStamp(Object.assign({id:"t"+Date.now().toString(36)+h++,ev:d,eng:engineName().slice(0,28),h:cfgHash(S.cfg)},e))
l.log.push(t)
if(l.log.length>TROPHY_LOG_MAX)l.log.splice(l.log.findIndex(e=>e.seed)>=0?l.log.findIndex(e=>e.seed):0,1)
if(t.slot!=="pennant"&&d!=="dd"){setTimeout(()=>toast(`TROPHY ROOM · ${t.t}`),5600)
if(typeof rcTrophy==="function")rcTrophy(t)}}if(h){tropCountSync()
if(TR.open)tropRefresh()}}const TR_TIER_ACH={gold:"gold",silver:"silver",bronze:"bronze"}
function trWhen(e){if(!e)return""
const t=e.w!=null?"Week "+e.w:"",n=e.d?new Date(e.d).toLocaleDateString("en-CA",{year:"numeric",month:"short",day:"numeric"}):""
return[t,n].filter(Boolean).join(" · ")||(e.seed?"before the trophy room":"")}function tropItems(){const e=tropBook(),t=recs(),n=career(),a=[]
const s=e.log.slice().sort((e,t)=>(t.shape==="title")-(e.shape==="title")||(t.d||0)-(e.d||0))
for(const e of s){const t=tropEv(e.ev)
a.push({id:"L"+e.id,slot:e.slot||"shelf",shape:e.shape||t.shape,tier:e.tier||"gold",col:e.brand?spBrand(e.brand).c1:null,col2:e.brand?spBrand(e.brand).c2:null,card:{kick:t.n,title:e.t,what:e.what||"",when:trWhen(e),nums:e.nums||[],veh:e.veh||"",eng:e.eng||"",ic:"trophy",tier:e.tier||"gold"}})}const o=(e,t,n,s,o,i,r,l)=>a.push({id:"R"+e,slot:"slip",lines:[t.toUpperCase(),n,s,i&&i.n?i.n:"",trWhen(i)],card:{kick:"Record · "+t,title:n+(s?" "+s:""),what:o,when:trWhen(i),nums:r||[],veh:l||"",eng:i&&i.n||"",ic:"flag",tier:"silver",slip:true}})
const i=t.top&&t.top[0]
if(i)o("et","Quickest ET",trF(i.et,3),"s @ "+Math.round(i.mph)+" mph","The quickest clean quarter mile.",i,[["ET",trF(i.et,3)+" s"],["Trap",Math.round(i.mph)+" mph"],["Top 5",t.top.map(e=>trF(e.et,2)).join(" · ")]])
const r=t.hp||(n&&C().bestHp>0?{v:Math.round(C().bestHp)}:null)
if(r)o("hp",n?"Top certified":"Top pulled",Number(r.v).toLocaleString("en-CA"),"hp","The most power on a clean dyno pull.",r,[["Peak",Number(r.v).toLocaleString("en-CA")+" hp"]])
const l=t.rel||(n&&C().bestRel>0?{v:C().bestRel}:null)
if(l)o("rel","Best reliability",String(l.v),l.hp?"rel @ "+l.hp+" hp":"rel","The toughest engine off the dyno.",l,[["Reliability",l.v],["At",l.hp?l.hp+" hp":"—"]])
if(t.pull&&typeof t.pull==="object")Object.keys(t.pull).forEach(e=>{const n=t.pull[e]
if(n)o("p"+e,"Pull · "+trCls(SIM.PULL_CLASSES,e),n.full?"FULL":trF(n.ft,1),n.full?"300 ft":"ft","Longest pull in the class.",n,[["Distance",n.full?"300 ft: full pull":trF(n.ft,1)+" ft"]],trCls(SIM.PULL_CLASSES,e))})
if(t.bog&&typeof t.bog==="object")Object.keys(t.bog).forEach(e=>{const n=t.bog[e]
if(n)o("b"+e,"Bog · "+trCls(SIM.BOG_CLASSES,e),n.c?trF(n.t,2):trF(n.m,1),n.c?"s through":"m","Best run in the class.",n,[[n.c?"Through":"Got to",n.c?trF(n.t,2)+" s":trF(n.m,1)+" m"]],trCls(SIM.BOG_CLASSES,e))})
if(t.lsr&&t.lsr.pb)Object.keys(t.lsr.pb).forEach(e=>{const n=t.lsr.pb[e]
if(n&&n.mph)o("s"+e,"Salt · "+e,trF(n.mph,2),"mph","Best timed mile in the class.",n,[["Mile",trF(n.mph,3)+" mph"],["Kilo",n.km!=null?trF(n.km,2)+" mph":"—"],["Peak",n.peak!=null?Math.round(n.peak)+" mph":"—"]])})
if(t.road&&typeof t.road==="object")Object.keys(t.road).forEach(e=>{const n=t.road[e],a=n&&SIM.CHASSIS[n.ch],s=n&&SIM.ROAD_TRACKS[n.trk]
if(n&&n.t&&a&&s)o("r"+e,"Lap · "+s.n,fmtLap(n.t,2),"","Best lap for the car on this circuit.",n,[["Lap",fmtLap(n.t,2)],["0–100",n.z!=null?trF(n.z,1)+" s":"—"]],a.n)})
if(t.hill&&typeof t.hill==="object")Object.keys(SIM.HILL_CLASSES).forEach(e=>{const n=t.hill[e]
if(n&&n.t)o("h"+e,"Cloudsplitter Peak · "+trHill(e),fmtHill(n.t),"","Quickest run to the summit in the class.",n,[["Time",fmtHill(n.t)],["Car",trCh(n)||"—"]],trCh(n))})
if(t.oval&&typeof t.oval==="object")Object.keys(SIM.OVAL_CLASSES).forEach(e=>{const n=t.oval[e]
if(n&&n.lap)o("o"+e,"Dirt oval · "+trCls(SIM.OVAL_CLASSES,e),trF(n.lap,2),"s lap","Quickest lap in the class.",n,[["Lap",trF(n.lap,2)+" s"],["Feature wins",n.wins||0],["Best finish",n.best?ordN(n.best):"—"]],trCls(SIM.OVAL_CLASSES,e))})
if(t.e24&&typeof t.e24==="object")Object.keys(t.e24).forEach(e=>{const n=t.e24[e],a=n&&SIM.CHASSIS[n.ch],s=n&&SIM.ROAD_TRACKS[n.trk]
if(n&&n.km&&a&&s)o("e"+e,"24 h · "+s.n,Math.round(n.km).toLocaleString("en-CA"),"km","Longest distance in 24 hours.",n,[["Distance",Math.round(n.km).toLocaleString("en-CA")+" km"],["Laps",n.laps],["Finish",n.pc?ordN(n.pc)+" in class":"DNF"]],a.n)})
const d=S.ach||{}
for(const e of ACH){const t=d[e.id]
if(!t)continue
a.push({id:"A"+e.id,slot:"medal",tier:TR_TIER_ACH[e.tier]||"bronze",card:{kick:"Achievement · "+ACH_TIER[e.tier],title:e.name,what:e.desc,when:achWhen(t),nums:[],ic:e.ic,tier:e.tier}})}if(n){for(const e of GOALS){const t=C().goals[e.id]
if(t)a.push({id:"G"+e.id,slot:"cert",card:{kick:"Shop goal",title:e.name,what:e.desc,when:"Week "+t,nums:[["Bonus",fmt$(e.cash)],["Rep","+"+(e.rep!=null?e.rep:10)]],ic:"tick",tier:"silver"}})}}return a}function tropEngines(){const e=tropBook()
return e.retired.map(e=>({id:"E"+e.id,name:String(e.name||"Engine").slice(0,26),sub:`${Math.round(e.hp||0).toLocaleString("en-CA")} hp · ${e.label||""}`.slice(0,34),cfg:Object.assign({},SIM.DEFAULT_CFG,e.cfg),layout:LAYOUTS[e.cfg.layout]||LAYOUTS[SIM.DEFAULT_CFG.layout],src:e}))}function tropBest(e,t){const n=recs(),a=[],s=n=>n&&(n.n===e||t&&n.h===t)
const o=(n.top||[]).filter(s)[0]
if(o)a.push(["Quickest ET",trF(o.et,3)+" s @ "+Math.round(o.mph)+" mph"])
if(n.pull)Object.keys(n.pull).forEach(e=>{const t=n.pull[e]
if(s(t))a.push(["Pull · "+trCls(SIM.PULL_CLASSES,e),t.full?"full pull":trF(t.ft,1)+" ft"])})
if(n.bog)Object.keys(n.bog).forEach(e=>{const t=n.bog[e]
if(s(t))a.push(["Bog · "+trCls(SIM.BOG_CLASSES,e),t.c?trF(t.t,2)+" s":trF(t.m,1)+" m"])})
if(n.lsr&&n.lsr.pb)Object.keys(n.lsr.pb).forEach(e=>{const t=n.lsr.pb[e]
if(s(t))a.push(["Salt · "+e,trF(t.mph,2)+" mph"])})
if(n.road)Object.keys(n.road).forEach(e=>{const t=n.road[e],o=t&&SIM.ROAD_TRACKS[t.trk]
if(s(t)&&o)a.push(["Lap · "+o.n,fmtLap(t.t,2)])})
if(n.hill)Object.keys(n.hill).forEach(e=>{const t=n.hill[e]
if(s(t)&&t.t)a.push(["Cloudsplitter Peak · "+trHill(e),fmtHill(t.t)])})
const i=tropBook().log.filter(n=>!n.seed&&n.slot!=="pennant"&&(n.h===t||n.eng===e)).length
if(i)a.unshift(["Trophies",i])
return a.slice(0,6)}function tropRetire(){if(testing){toast("Let the run finish first")
return}const e=tropBook(),t=cfgHash(S.cfg),n=engineName(),a=career()&&C().cert&&C().cert.ok&&C().cert.hash===t?C().cert.res:null,s=a||quick||{}
const o={id:Date.now().toString(36),name:n.slice(0,40),cfg:Object.assign({},S.cfg),h:t,hp:Math.round(s.peakHp||0),tq:Math.round(s.peakTq||0),rel:s.rel,label:cfgLbl(S.cfg),best:tropBest(n,t),cert:!!a}
tropStamp(o)
const i=e.retired.findIndex(e=>e.h===t)
if(i>=0){o.id=e.retired[i].id
e.retired.splice(i,1)
e.retired.unshift(o)
toast("Plaque updated: it was already on a stand")}else{if(e.retired.length>=TROPHY_RET_MAX){toast(`The room holds ${TROPHY_RET_MAX} retired engines: take one down first`)
return}e.retired.unshift(o)
toast(`RETIRED · ${o.name} goes on a stand`)}if(career())logEvent(`Retired ${o.name} to the trophy room: ${o.hp.toLocaleString("en-CA")} hp`,"good")
save()
tropCountSync()
if(TR.open){tropRefresh()
setTimeout(()=>tropPick("E"+o.id),300)}}function tropLoad(e){const t=tropBook(),n=t.retired.find(t=>t.id===e)
if(!n)return
if(testing){toast("Let the run finish first")
return}const a=()=>benchPut(n.cfg,{name:n.name,msg:`${n.name} is on the stand.`})
tropClose()
showTab("build")
if(!lockEngine(n.cfg,n.name,a))a()}function tropFront(e){const t=tropBook(),n=t.retired.findIndex(t=>t.id===e)
if(n<0)return
const[a]=t.retired.splice(n,1)
t.retired.unshift(a)
save()
tropRefresh()
setTimeout(()=>tropPick("E"+e),300)}function tropRemove(e){const t=tropBook(),n=t.retired.findIndex(t=>t.id===e)
if(n<0)return
if(!sure(`Take ${t.retired[n].name} out of the trophy room? The engine is gone from the room for good (your current build is untouched).`,"Take it out"))return
t.retired.splice(n,1)
save()
tropRefresh()
tropCard(null)
tropCountSync()}const TR={open:false,sel:null,list:false,map:{},gl:false,hint:false}
function tropCounts(){const e=tropBook()
return{shelf:e.log.filter(e=>(e.slot||"shelf")==="shelf").length,eng:e.retired.length}}function tropCountSync(){if(!S||!S.mode||ff)return
try{const e=tropCounts(),t=e.shelf?`${e.shelf} on the shelf`:"empty shelf"
document.querySelectorAll(".trN").forEach(e=>e.textContent=t)}catch(e){}}function tropOpen(){if(testing){toast("Let the run finish first")
return}if(typeof tdIsOpen!=="undefined"&&tdIsOpen)tdClose()
TR.open=true
TR.sel=null
document.documentElement.classList.add("troom")
$("troom").hidden=false
tropCard(null)
TR.gl=!!(typeof visReady!=="undefined"&&visReady&&ENGINE_VIS.setTrophy)
try{ENGINE_VIS.resize()}catch(e){}tropRefresh()
if(!TR.gl)tropListShow(true)
else tropListShow(TR.list)
setTimeout(()=>{if(TR.open)try{ENGINE_VIS.resize()}catch(e){}},60)
if(TR.gl&&!TR.list&&!TR.hint&&ENGINE_VIS.trophyState().walk){TR.hint=true
toast(tropCounts().eng?"Swipe along the shelves · swipe up for your engines":"Swipe along the shelves and round to the side walls")}$("trBack").focus({preventScroll:true})}function tropClose(){if(!TR.open)return
TR.open=false
$("troom").hidden=true
document.documentElement.classList.remove("troom")
if(TR.gl)ENGINE_VIS.setTrophy({on:false})
else try{ENGINE_VIS.resize()}catch(e){}}function tropRefresh(){const e=tropItems(),t=tropEngines(),n=career()
TR.map={}
e.forEach(e=>TR.map[e.id]=e)
t.forEach(e=>TR.map[e.id]={id:e.id,eng:e})
const a=tropCounts(),s=e.filter(e=>e.slot==="medal").length,o=e.filter(e=>e.slot==="slip").length
$("trSub").textContent=`${n?"Career · week "+C().week:"Test cell"} · ${a.shelf} troph${a.shelf===1?"y":"ies"} · ${o} slip${o===1?"":"s"} · ${s} medal${s===1?"":"s"}${a.eng?" · "+a.eng+" retired":""}`
const i=$("trNote")
i.hidden=n&&a.shelf>0
i.innerHTML=!n?`<b>Test cell shelf.</b> Practice wins, test-cell records and your achievements. Goals, sponsors and team titles hang in the career room.`:`<b>Empty shelf: go win something.</b> Race nights, pull and bog wins, salt records, 24 h podiums and Dyno day milestones land here.`
if(TR.gl)TR.gl=ENGINE_VIS.setTrophy({on:true,items:e,engines:t,onPick:tropPick})!==false
tropListRender(e,t)
if(TR.sel&&TR.map[TR.sel])tropCard(TR.sel)}function tropPick(e){if(!TR.open)return
if(!e||!TR.map[e]){tropCard(null)
if(TR.gl)ENGINE_VIS.trophyFocus(null)
return}tropCard(e)
if(TR.gl&&!TR.list)ENGINE_VIS.trophyFocus(e)}function tropCard(e){const t=$("trCard")
TR.sel=e||null
$("troom").classList.toggle("crd",!!(e&&TR.map[e]))
if(!e||!TR.map[e]){t.hidden=true
t.innerHTML=""
return}const n=TR.map[e]
let a=""
if(n.eng){const t=n.eng.src,s=t.best||[]
a=`<div class="trk">Retired engine${t.cert?" · certified":""} · ${esc(trWhen(t))}</div><h3>${esc(t.name)}</h3><p>${esc(t.label||"")}</p><div class="trnums">${[["Peak",Math.round(t.hp||0).toLocaleString("en-CA")+" hp"],["Torque",Math.round(t.tq||0).toLocaleString("en-CA")+" Nm"],["Reliability",t.rel!=null?t.rel:"—"]].concat(s).map(([e,t])=>`<div><span>${esc(e)}</span><b>${esc(t)}</b></div>`).join("")}</div>\n      <div class="trbtns"><button class="btn sm pri" data-tra="load" data-id="${esc(t.id)}">Load this build</button>${tropBook().retired.indexOf(t)>=TR_STANDS?`<button class="btn sm ghost" data-tra="front" data-id="${esc(t.id)}">Put on a stand</button>`:""}<button class="btn sm ghost" data-tra="share" data-id="${esc(e)}">Share plaque</button><button class="btn sm ghost" data-tra="remove" data-id="${esc(t.id)}">Take down</button><button class="btn sm ghost" data-tra="close">Close</button></div>`}else{const t=n.card
a=`<div class="trk t-${esc(t.tier||"gold")}">${esc(t.kick)}${t.when?" · "+esc(t.when):""}</div><h3>${esc(t.title)}</h3>${t.what?`<p>${esc(t.what)}</p>`:""}${t.nums&&t.nums.length?`<div class="trnums">${t.nums.map(([e,t])=>`<div><span>${esc(e)}</span><b>${esc(t)}</b></div>`).join("")}</div>`:""}\n      ${t.veh||t.eng?`<p class="trveh">${t.veh?`<span>Vehicle</span> ${esc(t.veh)}`:""}${t.veh&&t.eng?" · ":""}${t.eng?`<span>Engine</span> ${esc(t.eng)}`:""}</p>`:""}\n      <div class="trbtns"><button class="btn sm pri" data-tra="share" data-id="${esc(e)}">Share plaque</button><button class="btn sm ghost" data-tra="close">Close</button></div>`}t.innerHTML=a+`<i class="hsheen" aria-hidden="true"></i>`
t.classList.add("holo")
t.dataset.tier=n.eng?"eng":n.card&&n.card.tier||"gold"
t.dataset.holo=""
t.hidden=false
if(typeof holoWire==="function")holoWire(t)}function tropListShow(e){TR.list=!!e
$("trList").hidden=!e
$("trListBtn").setAttribute("aria-pressed",String(!!e))
$("trListBtn").textContent=e&&TR.gl?"Room":"List"
$("trListBtn").hidden=!TR.gl
$("troom").classList.toggle("lst",!!e)}function tropListRender(e,t){const n=(e,t,n,a)=>`<div class="trsec"><h4>${e}<span>${t.length}</span></h4>${t.length?`<div class="trgrid">${t.map(n).join("")}</div>`:`<p class="hint">${a}</p>`}</div>`
const a=e=>{const t=e.card
return`<button class="trc t-${esc(t.tier||"gold")}" data-trp="${esc(e.id)}"><svg viewBox="0 0 24 24"><path d="${ACH_ICONS[t.ic]||ACH_ICONS.trophy}"/></svg><b>${esc(t.title)}</b><small>${esc(t.kick)}${t.when?" · "+esc(t.when):""}</small></button>`}
const s=t=>e.filter(e=>e.slot===t),o=e.filter(e=>e.slot==="shelf"||e.slot==="pennant")
const i=tropBook(),r=cfgHash(S.cfg),l=i.retired.some(e=>e.h===r)
let d=`<div class="trret"><button class="btn sm info" data-tra="retire">${l?"Update this build's plaque":"Retire this build to the room"}</button><small>${esc(engineName())}: a snapshot of the build, its peak and best results, on an engine stand. Up to ${TR_STANDS} on stands, the rest listed.</small></div>`
d+=n("Trophies",o,a,"Empty shelf: go win something: a race night, a pull, a bog, a salt record or a 24 h podium.")
d+=n("Record slips",s("slip"),a,"No records yet: a dyno pull or a pass on the strip starts the wall.")
d+=n("Engines on stands",t,e=>`<button class="trc eng" data-trp="${esc(e.id)}"><svg viewBox="0 0 24 24"><path d="${ACH_ICONS.gauge}"/></svg><b>${esc(e.name)}</b><small>${esc(e.sub)}${i.retired.indexOf(e.src)>=TR_STANDS?" · in storage":""}</small></button>`,"No retired engines: retire a build you're proud of.")
d+=n("Medals",s("medal"),a,"No achievements yet.")
if(career())d+=n("Shop goals",s("cert"),a,"No goals completed yet.")
$("trList").innerHTML=d}async function tropShareCanvas(e,t,n){const a=await new Promise(t=>e.toBlob(t,"image/png"))
if(!a){toast("Couldn't make the picture here")
return}const s=window.claude&&window.claude.use?await window.claude.use("downloads"):null
if(s){try{await s.save({filename:t,data:a})
toast("Picture saved")}catch(e){if(e&&e.code!=="declined")toast("Couldn't save the picture here")}return}const o=new File([a],t,{type:"image/png"})
if(navigator.share&&navigator.canShare&&navigator.canShare({files:[o]})){try{await navigator.share({files:[o],title:n})
return}catch(e){}}const i=document.createElement("a")
i.href=URL.createObjectURL(a)
i.download=t
i.click()
setTimeout(()=>URL.revokeObjectURL(i.href),5e3)}const TR_TIER_COL={gold:"#d9a93a",silver:"#c9ced6",bronze:"#b06a34"}
function tropPlaqueCanvas(e){const t=TR.map[e]
if(!t)return null
const n=1080,a=1350,s=document.createElement("canvas")
s.width=n
s.height=a
const o=uCtx(s.getContext("2d"))
const i=(e,t)=>`${t||600} ${e}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,r=(e,t)=>`${t||500} ${e}px "IBM Plex Mono",Menlo,Consolas,monospace`
let l,d,h,c,p,u,f="gold",g="trophy"
if(t.eng){const e=t.eng.src
l="RETIRED ENGINE"
d=e.name
h=e.label||""
c=trWhen(e)
p=[["Peak",Math.round(e.hp||0).toLocaleString("en-CA")+" hp"],["Torque",Math.round(e.tq||0).toLocaleString("en-CA")+" Nm"],["Reliability",e.rel!=null?String(e.rel):"—"]].concat(e.best||[])
u=""
g="gauge"}else{const e=t.card
l=e.kick.toUpperCase()
d=e.title
h=e.what
c=e.when
p=e.nums||[]
u=[e.veh,e.eng].filter(Boolean).join(" · ")
f=e.tier||"gold"
g=e.ic||"trophy"}{const e=o.createRadialGradient(n/2,a/2,200,n/2,a/2,900)
e.addColorStop(0,"#2a2420")
e.addColorStop(1,"#120f0c")
o.fillStyle=e
o.fillRect(0,0,n,a)}const m=120,b=960,v=150,k=1200
o.save()
o.shadowColor="rgba(0,0,0,.6)"
o.shadowBlur=40
o.shadowOffsetY=16
o.fillStyle="#3b2617"
o.fillRect(m-30,v-30,b-m+60,k-v+60)
o.restore()
{const e=o.createLinearGradient(0,v,0,k)
e.addColorStop(0,"#e3c27a")
e.addColorStop(.5,"#c59a4a")
e.addColorStop(1,"#a77b33")
o.fillStyle=e
o.fillRect(m,v,b-m,k-v)}o.strokeStyle="rgba(59,38,23,.7)"
o.lineWidth=4
o.strokeRect(m+22,v+22,b-m-44,k-v-44)
const w=(e,t,n)=>{o.font=t
e=String(e==null?"":e)
while(e.length>3&&o.measureText(e).width>n)e=e.slice(0,-2)+"…"
return e}
const y="#2a1d12",S="#4e3a22"
o.textAlign="center"
o.save()
o.translate(n/2-60,v+70)
o.scale(5,5)
o.fillStyle=TR_TIER_COL[f]||TR_TIER_COL.gold
o.strokeStyle=y
o.lineWidth=.9
try{const e=new Path2D(ACH_ICONS[g]||ACH_ICONS.trophy)
o.stroke(e)}catch(e){}o.restore()
o.fillStyle=S
o.fillText(w(l,r(28,600),b-m-120),n/2,v+250)
o.font=r(28,600)
o.fillStyle=y
{let e=72
o.font=i(e,700)
while(e>44&&o.measureText(String(d)).width>b-m-110){e-=4
o.font=i(e,700)}o.fillText(w(d,i(e,700),b-m-110),n/2,v+340)}o.fillStyle=S
const T=String(h||"").split(" ")
let R="",E=v+410
o.font=i(32,500)
for(const e of T){const t=R?R+" "+e:e
if(o.measureText(t).width>b-m-140){o.fillText(R,n/2,E)
E+=42
R=e
if(E>v+500)break}else R=t}if(R&&E<=v+500)o.fillText(R,n/2,E)
E=Math.max(E+70,v+560)
o.textAlign="left"
for(const[e,t]of p.slice(0,8)){o.fillStyle=S
o.font=r(28)
o.fillText(w(String(e).toUpperCase(),r(28),300),m+70,E)
o.textAlign="right"
o.fillStyle=y
o.fillText(w(t,r(34,600),440),b-70,E)
o.textAlign="left"
o.strokeStyle="rgba(59,38,23,.35)"
o.setLineDash([8,8])
o.lineWidth=2
o.beginPath()
o.moveTo(m+70,E+18)
o.lineTo(b-70,E+18)
o.stroke()
o.setLineDash([])
E+=62}o.textAlign="center"
o.fillStyle=S
if(u)o.fillText(w(u,i(30,600),b-m-120),n/2,k-130)
o.fillText(w(c||"",r(26),b-m-120),n/2,k-86)
o.fillStyle="#e8c27a"
o.font=i(34,700)
o.fillText("PRAIRIE ENGINE WORKS · TROPHY ROOM",n/2,a-50)
return s}function tropPhotoCanvas(){const e=1080,t=1350,n=document.createElement("canvas")
n.width=e
n.height=t
const a=uCtx(n.getContext("2d"))
a.fillStyle="#1b1611"
a.fillRect(0,0,e,t)
a.fillStyle="#f4f1e6"
a.fillRect(60,60,e-120,t-120)
const s=TR.gl&&ENGINE_VIS.trophyShot?ENGINE_VIS.trophyShot():null,o=e-180,i=980
if(s&&s.width){const e=Math.max(o/s.width,i/s.height),t=o/e,n=i/e
a.drawImage(s,(s.width-t)/2,(s.height-n)/2,t,n,90,90,o,i)}else{a.fillStyle="#2c3b34"
a.fillRect(90,90,o,i)
a.fillStyle="#e8c27a"
a.font='700 64px "Chakra Petch","Arial Narrow",sans-serif'
a.textAlign="center"
a.fillText("TROPHY ROOM",e/2,560)}const r=tropBook(),l=tropCounts(),d=Object.keys(S.ach||{}).length
a.textAlign="center"
a.fillStyle="#2a1d12"
a.font='700 46px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif'
a.fillText("PRAIRIE ENGINE WORKS",e/2,1140)
a.fillStyle="#6b6772"
a.font='500 28px "IBM Plex Mono",Menlo,monospace'
a.fillText(`${l.shelf} troph${l.shelf===1?"y":"ies"} · ${d} medal${d===1?"":"s"} · ${r.retired.length} retired engine${r.retired.length===1?"":"s"}`,e/2,1195)
a.fillText(career()?"Career · week "+C().week:"Test cell",e/2,1240)
return n}document.addEventListener("click",e=>{if(!TR.open)return
const t=e.target.closest("[data-trp]")
if(t){tropCard(t.dataset.trp)
if(TR.gl&&window.matchMedia&&!deskOn())tropListShow(false)
if(TR.gl&&!TR.list)ENGINE_VIS.trophyFocus(t.dataset.trp)
return}const n=e.target.closest("[data-tra]")
if(!n)return
const a=n.dataset.tra,s=n.dataset.id
if(a==="close"){tropPick(null)}else if(a==="load")tropLoad(s)
else if(a==="front")tropFront(s)
else if(a==="remove")tropRemove(s)
else if(a==="retire")tropRetire()
else if(a==="share"){(async()=>{try{await document.fonts.ready}catch(e){}const e=tropPlaqueCanvas(s)
if(e)tropShareCanvas(e,"trophy-plaque.png","Trophy plaque")})()}})
$("trBack").addEventListener("click",tropClose)
$("trListBtn").addEventListener("click",()=>tropListShow(!TR.list))
$("trPhoto").addEventListener("click",async()=>{try{await document.fonts.ready}catch(e){}tropShareCanvas(tropPhotoCanvas(),"trophy-room.png","Trophy room")})
document.addEventListener("keydown",e=>{if(!TR.open)return
if(e.key!=="Escape"){e.stopPropagation()
return}e.preventDefault()
e.stopPropagation()
if(TR.sel)tropPick(null)
else tropClose()},true)
{const e=renderRecords
renderRecords=function(){e()
tropCountSync()}
const t=renderShop
renderShop=function(){t.apply(this,arguments)
tropCountSync()}}tropCountSync()
const PHO={on:false,scene:"",light:"asis",back:"garage",vig:true,cap:false,big:true,spin:false,stamp:false,open:true,busy:false,poll:0,from:null}
const PHO_ICON={cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>',doc:'<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'}
const PHO_GRADE={golden:{col:"rgba(255,150,60,.42)",op:"soft-light"},night:{col:"rgba(28,52,140,.55)",op:"multiply"}}
const phoCanShare=()=>{try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(["x"])],"a.png",{type:"image/png"})]}))}catch(e){return false}}
function phoBuild(){const e=$("view")
if(!e||$("phUi"))return
const t=(e,t)=>`<div class="phchips" data-ph="${e}">${t.map(([e,t])=>`<button type="button" data-v="${e}" aria-pressed="false">${t}</button>`).join("")}</div>`
const n=document.createElement("div")
n.id="phUi"
n.hidden=true
n.innerHTML=`<div id="phPad" aria-hidden="true"></div><div id="phGrade"></div><div id="phVig"></div>\n    <div class="phtop"><div class="phh">Photo mode<small id="phHint"></small></div><button type="button" class="phx" id="phX" aria-label="Exit photo mode">${PHO_ICON.x}</button></div>\n    <div class="phdock" role="group" aria-label="Photo controls"><div class="phbody" id="phBody">\n      <div class="phrow"><span class="phl">Light</span>${t("light",[["asis","As is"],["studio","Studio"],["golden","Golden"],["night","Night"]])}</div>\n      <div class="phrow" id="phRowBack"><span class="phl">Backdrop</span>${t("back",[["garage","Garage"],["grey","Grey"],["white","White"],["black","Black"],["dusk","Dusk"]])}</div>\n      <div class="phrow"><span class="phl">Look</span><div class="phchips" data-ph="opt"><button type="button" data-o="vig" aria-pressed="true">Vignette</button><button type="button" data-o="cap" aria-pressed="false">Caption</button><button type="button" data-o="spin" id="phSpin" aria-pressed="false">Spin</button><button type="button" data-o="big" aria-pressed="true">2×</button><button type="button" data-o="stamp" id="phStamp" aria-pressed="false" aria-label="Supporter stamp" hidden>Stamp</button></div></div>\n    </div><div class="phact"><button type="button" class="phpri" id="phShot">Save photo</button><button type="button" id="phShare" hidden>Share</button><button type="button" id="phSheetBtn">Build sheet</button><button type="button" id="phMore" aria-expanded="true" aria-controls="phBody">Look ▾</button></div></div>`
e.appendChild(n)
const a=document.createElement("button")
a.type="button"
a.id="phBtn"
a.setAttribute("aria-label","Photo mode")
a.innerHTML=PHO_ICON.cam
e.appendChild(a)
const s=$("viewTray")
if(s){const e=(e,t,n)=>{const a=document.createElement("button")
a.type="button"
a.id=e
a.className="act"
a.innerHTML=t+"<span>"+n+"</span>"
s.appendChild(a)}
e("phTray",PHO_ICON.cam,"Photo mode")
e("phSheetTray",PHO_ICON.doc,"Build sheet")}const o=document.createElement("div")
o.id="phSheet"
o.hidden=true
o.setAttribute("role","dialog")
o.setAttribute("aria-modal","true")
o.setAttribute("aria-label","Build sheet")
o.innerHTML=`<div id="phSheetBox"><img id="phSheetImg" alt="Build sheet card"><p id="phSheetNote"></p><div class="phsb"><button type="button" class="phpri" id="phSheetSave">Download PNG</button><button type="button" id="phSheetShare" hidden>Share</button><button type="button" id="phSheetClose">Close</button></div></div>`
document.body.appendChild(o)
phoWire()}function phoSync(){const e=ENGINE_VIS.photoState?ENGINE_VIS.photoState():{scene:""}
PHO.scene=e.scene
const t=!!e.scene&&e.scene!=="x"
document.querySelectorAll('#phUi [data-ph="light"] button').forEach(e=>{const t=e.dataset.v===PHO.light
e.classList.toggle("on",t)
e.setAttribute("aria-pressed",t)})
document.querySelectorAll('#phUi [data-ph="back"] button').forEach(e=>{const t=e.dataset.v===PHO.back
e.classList.toggle("on",t)
e.setAttribute("aria-pressed",t)})
const n=phoSup()
if(!n)PHO.stamp=false
$("phStamp").hidden=!n
const a={vig:PHO.vig,cap:PHO.cap,spin:PHO.spin,big:PHO.big,stamp:PHO.stamp}
document.querySelectorAll("#phUi [data-o]").forEach(e=>{const t=!!a[e.dataset.o]
e.classList.toggle("on",t)
e.setAttribute("aria-pressed",t)})
$("phRowBack").hidden=t
$("phSpin").hidden=t
$("phHint").textContent=t?"Drag to look around the action · pinch or scroll to zoom · two fingers slide · double-tap resets":"Drag to orbit · pinch or scroll to zoom · two fingers slide · double-tap resets"
$("phVig").style.display=PHO.vig?"":"none"
const s=t?PHO_GRADE[PHO.light]:null,o=$("phGrade")
o.style.background=s?s.col:"none"
o.style.mixBlendMode=s?s.op:"normal"
$("phMore").setAttribute("aria-expanded",PHO.open)
$("phMore").textContent=PHO.open?"Look ▾":"Look ▴"
$("phBody").hidden=!PHO.open
$("phShare").hidden=!phoCanShare()}function phoOpen(){if(PHO.on||!ENGINE_VIS.photoStart)return
if(typeof TR!=="undefined"&&TR.open){toast("Leave the trophy room first")
return}const e=ENGINE_VIS.photoStart()
if(!e.ok){toast("Photo mode isn't available in this view")
return}PHO.on=true
PHO.from=document.activeElement
PHO.light="asis"
PHO.back="garage"
PHO.spin=false
if(!$("viewTray").hidden)viewTray(false)
document.documentElement.classList.add("photo")
$("phUi").hidden=false
$("phUi").classList.remove("hush")
window.dispatchEvent(new Event("resize"))
ENGINE_VIS.resize()
phoSync()
setTimeout(()=>$("phUi").classList.add("hush"),60)
PHO.poll=setInterval(phoSync,900)
$("phShot").focus({preventScroll:true})}function phoClose(){if(!PHO.on)return
PHO.on=false
clearInterval(PHO.poll)
phoSheetClose()
document.documentElement.classList.remove("photo")
$("phUi").hidden=true
ENGINE_VIS.resize()
ENGINE_VIS.photoStop()
window.dispatchEvent(new Event("resize"))
const e=PHO.from
PHO.from=null
try{if(e&&e.isConnected&&e.offsetParent&&e.focus)e.focus({preventScroll:true})
else $("viewBtn").focus({preventScroll:true})}catch(e){}}const phoSup=()=>{try{return typeof supYes==="function"&&supYes()}catch(e){return false}}
function phoStamp(e,t,n,a){e.save()
e.translate(t,n)
e.rotate(-.21)
e.globalAlpha=.9
e.strokeStyle="#b48ce8"
e.fillStyle="#b48ce8"
e.lineWidth=Math.max(2,a*.07)
e.beginPath()
e.arc(0,0,a,0,Math.PI*2)
e.stroke()
e.lineWidth=Math.max(1,a*.025)
e.beginPath()
e.arc(0,0,a*.8,0,Math.PI*2)
e.stroke()
e.textAlign="center"
e.textBaseline="middle"
const s=e=>`700 ${Math.round(a*e)}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`
e.font=s(.25)
e.fillText("LONGLIGHT",0,-a*.2)
e.font=s(.2)
e.fillText("SUPPORTER",0,a*.1)
e.font=s(.3)
e.fillText("★",0,a*.44)
e.restore()}function phoGrade(){const e=PHO.scene&&PHO.scene!=="x"?PHO_GRADE[PHO.light]:null
return e}function phoCompose(e){const t=e.width,n=e.height,a=document.createElement("canvas")
a.width=t
a.height=n
const s=a.getContext("2d")
s.drawImage(e,0,0)
const o=phoGrade()
if(o){s.save()
s.globalCompositeOperation=o.op
s.fillStyle=o.col
s.fillRect(0,0,t,n)
s.restore()}if(PHO.vig){s.save()
s.translate(t/2,n/2)
s.scale(t/2*Math.SQRT2,n/2*Math.SQRT2)
const e=s.createRadialGradient(0,0,0,0,0,1)
e.addColorStop(0,"rgba(0,0,0,0)")
e.addColorStop(.52,"rgba(0,0,0,0)")
e.addColorStop(1,"rgba(0,0,0,.55)")
s.fillStyle=e
s.fillRect(-1,-1,2,2)
s.restore()}if(PHO.cap){const e=Math.max(1,Math.round(Math.min(t,n)/900*10)),a=e*3.2
s.save()
s.textBaseline="alphabetic"
s.shadowColor="rgba(0,0,0,.7)"
s.shadowBlur=e*1.5
s.fillStyle="rgba(255,255,255,.92)"
s.font=`700 ${e*2.6}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`
s.fillText(phoFit(s,engineName().toUpperCase(),t-a*2),a,n-a-e*2.4)
s.fillStyle="rgba(255,255,255,.7)"
s.font=`500 ${e*2}px Barlow,Arial,sans-serif`
s.fillText("Prairie Engine Works",a,n-a)
s.restore()}if(PHO.stamp&&phoSup()){const e=Math.min(t,n)*.085
phoStamp(s,t-e*1.35,n-e*1.35,e)}return a}async function phoShot(e){if(PHO.busy||!PHO.on)return
PHO.busy=true
const t=$(e?"phShare":"phShot")
t.disabled=true
try{await new Promise(e=>requestAnimationFrame(e))
const t=ENGINE_VIS.photoGrab(PHO.big?2:1)
if(!t){toast("Nothing to photograph in this view")
return}const n=phoCompose(t),a=(new Date).toISOString().slice(0,16).replace(/[-:T]/g,"")
await phoSave(n,`prairie-${phoSlug(engineName())}-${PHO.scene&&PHO.scene!=="x"?PHO.scene:"engine"}-${a}.png`,engineName(),e)}catch(e){toast("Couldn't take the picture here")}finally{PHO.busy=false
t.disabled=false}}function phoWire(){const e=$("phPad"),t={p:new Map,dist:0,cx:0,cy:0,pan:false,tap:null,lt:0,lx:0,ly:0}
const n=()=>{const[e,n]=[...t.p.values()]
return{d:Math.hypot(e.x-n.x,e.y-n.y),cx:(e.x+n.x)/2,cy:(e.y+n.y)/2}}
e.addEventListener("pointerdown",a=>{if(a.pointerType==="mouse"&&a.button>2)return
try{e.setPointerCapture(a.pointerId)}catch(e){}t.p.set(a.pointerId,{x:a.clientX,y:a.clientY,x0:a.clientX,y0:a.clientY,t0:performance.now()})
t.pan=a.pointerType==="mouse"&&(a.button===1||a.button===2||a.shiftKey)
if(t.p.size===2){const e=n()
t.dist=e.d
t.cx=e.cx
t.cy=e.cy}a.preventDefault()})
e.addEventListener("pointermove",e=>{const a=t.p.get(e.pointerId)
if(!a)return
const s=e.clientX-a.x,o=e.clientY-a.y
a.x=e.clientX
a.y=e.clientY
if(t.p.size===1)ENGINE_VIS.photoView(t.pan?{pan:[s,o]}:{orbit:[s,o]})
else if(t.p.size===2){const e=n()
ENGINE_VIS.photoView({zoom:t.dist>0&&e.d>0?t.dist/e.d:1,pan:[e.cx-t.cx,e.cy-t.cy]})
t.dist=e.d
t.cx=e.cx
t.cy=e.cy}})
const a=e=>{const n=t.p.get(e.pointerId)
if(!n)return
t.p.delete(e.pointerId)
if(t.p.size<2)t.dist=0
if(e.type==="pointerup"&&e.pointerType!=="mouse"&&Math.hypot(e.clientX-n.x0,e.clientY-n.y0)<10&&performance.now()-n.t0<300){const n=performance.now()
if(n-t.lt<380&&Math.hypot(e.clientX-t.lx,e.clientY-t.ly)<40){ENGINE_VIS.photoView({reset:true})
t.lt=0}else{t.lt=n
t.lx=e.clientX
t.ly=e.clientY}}}
e.addEventListener("pointerup",a)
e.addEventListener("pointercancel",a)
e.addEventListener("wheel",e=>{e.preventDefault()
ENGINE_VIS.photoView({zoom:Math.max(.5,Math.min(2,1+e.deltaY*(e.ctrlKey?.01:.0012)))})},{passive:false})
e.addEventListener("dblclick",()=>ENGINE_VIS.photoView({reset:true}))
e.addEventListener("contextmenu",e=>e.preventDefault())
$("phX").addEventListener("click",phoClose)
$("phShot").addEventListener("click",()=>phoShot(false))
$("phShare").addEventListener("click",()=>phoShot(true))
$("phSheetBtn").addEventListener("click",()=>phoSheet())
$("phMore").addEventListener("click",()=>{PHO.open=!PHO.open
phoSync()})
$("phUi").addEventListener("click",e=>{const t=e.target.closest("[data-ph] button")
if(!t||!PHO.on)return
const n=t.parentElement.dataset.ph
if(n==="light"){PHO.light=t.dataset.v
ENGINE_VIS.photoLight(PHO.light)}else if(n==="back"){PHO.back=t.dataset.v
ENGINE_VIS.photoBack(PHO.back)}else{const e=t.dataset.o
PHO[e]=!PHO[e]
if(e==="spin")ENGINE_VIS.photoSpin(PHO.spin)}phoSync()})
$("phBtn").addEventListener("click",phoOpen)
$("phTray").addEventListener("click",phoOpen)
$("phSheetTray").addEventListener("click",()=>{if(!$("viewTray").hidden)viewTray(false)
phoSheet()})
$("phSheetClose").addEventListener("click",phoSheetClose)
$("phSheetSave").addEventListener("click",()=>phoSheetSave(false))
$("phSheetShare").addEventListener("click",()=>phoSheetSave(true))
$("phSheet").addEventListener("pointerdown",e=>{if(e.target===$("phSheet"))phoSheetClose()})
window.addEventListener("keydown",e=>{if(!$("phSheet").hidden){e.stopPropagation()
if(e.key==="Escape"){e.preventDefault()
phoSheetClose()}else if(e.key==="Tab"){const t=[...$("phSheet").querySelectorAll("button:not([hidden]):not(:disabled)")]
if(!t.length)return
const n=t.indexOf(document.activeElement),a=e.shiftKey?n<=0?t.length-1:n-1:n<0||n===t.length-1?0:n+1
e.preventDefault()
t[a].focus()}return}if(!PHO.on)return
e.stopPropagation()
if(e.key==="Escape"){e.preventDefault()
phoClose()
return}if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return
const t=e.key,n=e.shiftKey?60:24
if(t==="ArrowLeft"){ENGINE_VIS.photoView({orbit:[-n,0]})
e.preventDefault()}else if(t==="ArrowRight"){ENGINE_VIS.photoView({orbit:[n,0]})
e.preventDefault()}else if(t==="ArrowUp"){ENGINE_VIS.photoView({orbit:[0,-n]})
e.preventDefault()}else if(t==="ArrowDown"){ENGINE_VIS.photoView({orbit:[0,n]})
e.preventDefault()}else if(t==="+"||t==="="){ENGINE_VIS.photoView({zoom:.88})}else if(t==="-"||t==="_"){ENGINE_VIS.photoView({zoom:1.14})}else if(t==="0"){ENGINE_VIS.photoView({reset:true})}else if(t==="Tab"){const t=[...$("phUi").querySelectorAll("button:not([hidden]):not(:disabled)")]
if(!t.length)return
const n=t.indexOf(document.activeElement),a=e.shiftKey?n<=0?t.length-1:n-1:n<0||n===t.length-1?0:n+1
e.preventDefault()
t[a].focus()}},true)}const PHS={url:"",canvas:null,from:null}
const phoN=e=>Math.round(e).toLocaleString("en-CA")
function phoParts(e){const t=["layout","asp","rotHousing","apexSeal","head","blockMat","piston","rod","crank","ic","nitrous","intake","exhaust","cooling"],n=[]
const a={}
for(const e of FORM)for(const t of e.fields)if(t.type==="seg"||t.type==="swatch")a[t.key]=t
for(const s of t){const t=a[s]
if(!t||t.showIf&&!t.showIf(e))continue
const o=OPT[t.optTable||t.key],i=o&&o[e[s]]
if(!i)continue
const r=i.name||String(e[s])
if(/^(none|no |off)/i.test(r)&&(s==="ic"||s==="nitrous"))continue
let l=r
if(s==="asp"&&e.asp!=="na")l=r+" · "+bv(e.boost)+" "+pU()
n.push([t.labelIf&&t.labelIf(e)||t.label,l])}return n}async function phoSheetCanvas(){const e=1200,t=1600,n=document.createElement("canvas")
n.width=e
n.height=t
const a=uCtx(n.getContext("2d"))
try{await Promise.race([Promise.all(['700 40px "Chakra Petch"','600 30px "Chakra Petch"',"500 24px Barlow","600 24px Barlow"].map(e=>document.fonts.load(e))),new Promise(e=>setTimeout(e,1500))])}catch(e){}const s=(e,t)=>`${t||600} ${e}px "Chakra Petch","Barlow Condensed","Arial Narrow",sans-serif`,o=(e,t)=>`${t||500} ${e+3}px Barlow,"Helvetica Neue",Arial,sans-serif`
const i="#f0ece2",r="#a8a295",l="#f26a1b",d="#ff8f4d",h="#2f343a",c="#1b1e22",p=60,u=e-60
const f=quick,g=S.cfg,m=engineName(),b=cfgHash(g)
a.fillStyle="#131519"
a.fillRect(0,0,e,t)
{const t=a.createLinearGradient(0,0,0,300)
t.addColorStop(0,"rgba(242,106,27,.16)")
t.addColorStop(1,"rgba(242,106,27,0)")
a.fillStyle=t
a.fillRect(0,0,e,300)}a.fillStyle=l
a.fillRect(p,44,6,92)
a.textAlign="left"
a.textBaseline="alphabetic"
a.fillStyle=d
a.font=o(24,600)
a.fillText("Prairie Engine Works · Build sheet",p+24,70)
a.fillStyle=i
{const e=u-p-24-(phoSup()?150:0)
let t=64
a.font=s(t,700)
while(t>36&&a.measureText(m).width>e){t-=4
a.font=s(t,700)}a.fillText(phoFit(a,m,e),p+24,126)}a.fillStyle=r
a.font=o(24)
a.fillText(phoFit(a,cfgLbl(g),u-p),p,170)
if(phoSup())phoStamp(a,u-72,96,62)
const v=p,k=192,w=u-p,y=480
let T=null
try{T=ENGINE_VIS.photoShot?ENGINE_VIS.photoShot(1620,Math.round(1620*y/w)):null}catch(e){T=null}a.save()
a.beginPath()
a.roundRect?a.roundRect(v,k,w,y,10):a.rect(v,k,w,y)
a.clip()
if(T&&T.width){a.drawImage(T,0,0,T.width,T.height,v,k,w,y)}else{a.fillStyle=c
a.fillRect(v,k,w,y)
a.fillStyle=r
a.font=s(34,600)
a.textAlign="center"
a.fillText("No 3D view on this device",e/2,k+y/2)
a.textAlign="left"}a.restore()
a.strokeStyle=h
a.lineWidth=2
a.strokeRect(v,k,w,y)
const R=OPT.asp[g.asp],E=OPT.fuel[g.fuel]
const x=[["Peak power",phoN(f.peakHp)+" hp","@ "+phoN(f.peakHpRpm)+" rpm",1],["Peak torque",phoN(f.peakTq)+" Nm","@ "+phoN(f.peakTqRpm)+" rpm",0],["Displacement",f.Vd<1e3?Math.round(f.Vd)+" cc":(f.Vd/1e3).toFixed(1)+" L",phoN(f.Vd*.0610237)+" cu in",0],["Redline",phoN(g.redline||0)+" rpm","",0],["Aspiration",g.asp==="na"?"NA":R&&R.name?R.name:ASP_SYM[g.asp]||g.asp.toUpperCase(),g.asp==="na"?"Naturally aspirated":bv(g.boost)+" "+pU()+" boost",0],["Fuel",fuelShort(g.fuel),E&&E.name?E.name:"",0],["Weight",phoN(f.kg)+" kg","",0],["Reliability",isFinite(f.rel)?String(Math.round(f.rel)):"—","of 100",0]]
const $=(u-p)/4,L=692
x.forEach((e,t)=>{const n=p+t%4*$,l=L+Math.floor(t/4)*122
a.fillStyle=c
a.fillRect(n+(t%4?6:0),l,$-(t%4?6:0),112)
const h=n+(t%4?6:0)+16
a.fillStyle=r
a.font=o(18,600)
a.fillText(e[0],h,l+30)
a.fillStyle=e[3]?d:i
{let t=44
a.font=s(t,700)
while(t>26&&a.measureText(e[1]).width>$-44){t-=2
a.font=s(t,700)}a.fillText(phoFit(a,e[1],$-40),h,l+72)}a.fillStyle=r
a.font=o(18)
a.fillText(phoFit(a,e[2],$-40),h,l+100)})
const M=946,P=270,O=70,I=70,B=34,A=34,N=p+O,F=u-I,H=M+B,D=M+P-A
a.fillStyle=c
a.fillRect(p,M,u-p,P)
{const e=f.rpms,t=e.length,n=Math.floor(e[0]/1e3)*1e3,s=Math.ceil(e[t-1]/1e3)*1e3,d=uV(1,"Nm"),h=Math.max(50,Math.ceil(Math.max(...f.torque)*d*1.1/50)*50)/d,c=Math.max(50,Math.ceil(Math.max(...f.power)*1.1/50)*50)
const p=e=>N+(e-n)/Math.max(1,s-n)*(F-N),u=e=>D-e/h*(D-H),g=e=>D-e/c*(D-H)
a.lineWidth=1
a.font=o(16)
for(let e=0;e<=4;e++){const t=D-e*(D-H)/4
a.strokeStyle="rgba(255,255,255,.08)"
a.beginPath()
a.moveTo(N,t)
a.lineTo(F,t)
a.stroke()
a.textAlign="right"
a.fillStyle=l
a.fillText(phoN(h*d*e/4),N-8,t+5)
a.textAlign="left"
a.fillStyle=i
a.fillText(phoN(c*e/4),F+8,t+5)}const m=Math.max(1e3,Math.ceil((s-n)/6/1e3)*1e3)
a.textAlign="center"
a.fillStyle=r
for(let e=n;e<=s;e+=m){a.strokeStyle="rgba(255,255,255,.05)"
a.beginPath()
a.moveTo(p(e),H)
a.lineTo(p(e),D)
a.stroke()
a.fillText(e/1e3+"k",p(e),D+22)}const b=(n,s,o)=>{a.strokeStyle=o
a.lineWidth=4
a.lineJoin="round"
a.beginPath()
for(let o=0;o<t;o++){const t=p(e[o]),i=s(n[o])
o?a.lineTo(t,i):a.moveTo(t,i)}a.stroke()}
a.fillStyle="rgba(242,106,27,.12)"
a.beginPath()
a.moveTo(p(e[0]),D)
for(let n=0;n<t;n++)a.lineTo(p(e[n]),u(f.torque[n]))
a.lineTo(p(e[t-1]),D)
a.closePath()
a.fill()
b(f.torque,u,l)
b(f.power,g,i)
const v=(e,t,n,s)=>{a.fillStyle="#131519"
a.strokeStyle=s
a.lineWidth=4
a.beginPath()
a.arc(p(e),n(t),9,0,Math.PI*2)
a.fill()
a.stroke()}
v(f.peakHpRpm,f.peakHp,g,i)
v(f.peakTqRpm,f.peakTq,u,l)
a.textAlign="left"
a.font=o(18,600)
a.fillStyle=l
a.fillText("Torque, "+uL("Nm"),N+8,M+24)
a.fillStyle=i
a.fillText("Power, hp",N+190,M+24)
a.textAlign="right"
a.fillStyle=r
a.fillText("rpm",F,M+24)}const V=1262,G=(u-p-40)/2,_=p+G+40
a.textAlign="left"
a.fillStyle=d
a.font=o(20,600)
a.fillText("Key parts",p,V)
a.fillText("Results",_,V)
a.fillStyle=h
a.fillRect(p,V+10,G,2)
a.fillRect(_,V+10,G,2)
const U=(e,t,n,l,d)=>{a.textAlign="left"
a.fillStyle=r
a.font=o(19)
a.fillText(phoFit(a,n,d*.42),e,t)
a.textAlign="right"
a.fillStyle=i
a.font=s(25,600)
a.fillText(phoFit(a,l,d*.56),e+d,t)}
phoParts(g).slice(0,7).forEach((e,t)=>U(p,V+46+t*32,e[0],e[1],G))
let q=[]
try{q=tropBest(m,b)}catch(e){q=[]}let K=0
try{K=tropBook().log.filter(e=>!e.seed&&e.slot!=="pennant"&&(e.h===b||e.eng===m)).length}catch(e){}if(!q.length){a.textAlign="left"
a.fillStyle=r
a.font=s(25,500)
a.fillText("No event results for this build yet.",_,V+46)
a.font=s(22,500)
a.fillText("Take it to the strip, the pull or the salt.",_,V+80)}else q.slice(0,6).forEach((e,t)=>U(_,V+46+t*32,e[0],String(e[1]),G))
if(K)U(_,V+46+Math.min(q.length,6)*32,"Trophies",String(K),G)
a.fillStyle=h
a.fillRect(p,t-62,u-p,2)
a.textAlign="left"
a.fillStyle=r
a.font=o(18)
a.fillText((career()?"Career · week "+C().week:"Test cell")+" · "+(new Date).toLocaleDateString("en-CA"),p,t-28)
a.textAlign="right"
a.fillStyle=d
a.font=s(22,700)
a.fillText("Prairie Engine Works",u,t-28)
return n}async function phoSheet(){if(PHS.busy)return
PHS.busy=true
try{if(!quick){toast("Nothing to sheet yet")
return}toast("Building the sheet…")
await new Promise(e=>requestAnimationFrame(e))
const e=await phoSheetCanvas()
PHS.canvas=e
const t=await new Promise(t=>e.toBlob(t,"image/png"))
if(!t){toast("Couldn't make the sheet here")
return}if(PHS.url)URL.revokeObjectURL(PHS.url)
PHS.url=URL.createObjectURL(t)
$("phSheetImg").src=PHS.url
$("phSheetNote").textContent="1200 × 1600 PNG"
$("phSheetShare").hidden=!phoCanShare()
PHS.from=document.activeElement
$("phSheet").hidden=false
$("phSheetSave").focus({preventScroll:true})}catch(e){toast("Couldn't make the sheet here")}finally{PHS.busy=false}}function phoSheetClose(){if($("phSheet").hidden)return
$("phSheet").hidden=true
$("phSheetImg").removeAttribute("src")
if(PHS.url){URL.revokeObjectURL(PHS.url)
PHS.url=""}PHS.canvas=null
const e=PHS.from
PHS.from=null
try{if(e&&e.isConnected&&e.focus)e.focus({preventScroll:true})}catch(e){}}async function phoSheetSave(e){if(!PHS.canvas)return
await phoSave(PHS.canvas,`prairie-${phoSlug(engineName())}-build-sheet.png`,engineName()+" · build sheet",e)}phoBuild()
const GLOSSARY=[["lambda","Lambda (λ) and AFR","=λ|lambda|air-fuel ratio|air/fuel ratio|=AFR","Lambda is the air actually in the cylinder divided by the air needed to burn the fuel completely. 1.0 is chemically exact, below 1 is rich, above 1 is lean. AFR is the same thing as a mass ratio (about 14.7:1 for petrol at λ 1).","A rich petrol engine runs cooler and knocks less; a lean one makes heat. A diesel always runs lean, and how low its full-load λ can go is set by the smoke limit.","smoke,egt,knock"],["bmep","BMEP","=BMEP|brake mean effective pressure","Brake mean effective pressure is the average pressure on the pistons through the whole cycle that would give the engine's measured torque. It is torque normalised for engine size, so it compares a 1.0 L and a 12 L fairly.","It is the best single number for how hard an engine is working. High BMEP means high loads on pistons, rods and bearings, and it is how boost shows up in your stress report.","imep,fmep,pmax"],["imep","IMEP","=IMEP|indicated mean effective pressure","Indicated mean effective pressure is what the gas actually pushes on the pistons, before friction and pumping losses are taken off. Brake pressure is IMEP minus those losses.","The gap between IMEP and BMEP is the engine wasting work on friction and breathing.","bmep,fmep,pmep"],["fmep","FMEP","=FMEP|friction mean effective pressure","Friction mean effective pressure is the rubbing loss of rings, bearings, valvetrain and oil pump, expressed as a pressure. It rises with rpm and with thick, cold oil.","Friction is why a tight, high-revving build loses power at the top, and why oil grade and ring choice show up in the dyno numbers.","bmep,pmep"],["pmep","PMEP","=PMEP|pumping mean effective pressure|pumping loss","Pumping mean effective pressure is the work the engine spends dragging air in past a throttle and pushing exhaust out. A throttled petrol engine at part load pays a lot; an open diesel pays little.","It is a big part of why diesels use less fuel at light load, and why restrictive manifolds cost power.","imep,fmep"],["mbt","MBT timing","=MBT|minimum advance for best torque|best torque timing","MBT is the spark timing that gives the most torque, just early enough that peak pressure lands about 14 degrees after top dead centre. Earlier than that raises the peak pressure and the knock risk without adding torque.","The ignition slider is measured against MBT: pull it back to protect a knocking engine, and the game shows the torque you gave up.","knock,injtiming"],["knock","Knock (detonation)","knock|knocking|detonation|pre-ignition|preignition","Knock is the end gas igniting by itself, before the flame front reaches it. The sharp pressure spike hammers pistons and can melt crowns and ring lands in seconds. Heat, boost, compression and low octane all bring it on, and it is worst at low rpm, where the end gas has the most time to light.","It is the hard ceiling on petrol power. The Detonation margin test tells you how close you are, and the fixes are octane, an intercooler, retarded timing, a richer mixture or lower compression.","octane,mbt,crown,egt"],["cylpress","Cylinder pressure","cylinder pressure|peak pressure","Cylinder pressure is what pushes the piston down. It climbs as the piston squeezes the charge, jumps as the charge burns, and falls as the piston runs away from it.","Inside the cylinder, in Analysis, draws it by crank angle and by volume at any rpm. The peak is what the head studs, rods and bearings have to hold; the area inside the work loop is the torque.","mbt,knock,imep"],["octane","Octane (RON / MON)","octane|=RON|=MON|octane number|octane rating","Octane is a petrol's resistance to knock. RON is measured gently and MON under hotter, harder conditions; North American pump labels average the two. Higher is not more energy, only more resistance to self-ignition.","Each fuel in the game has an octane number, and the engine reports the octane it requires. Ethanol, methanol and race fuel buy knock margin that lets you run more boost and compression.","knock,cetane,cr"],["cetane","Cetane number","cetane","Cetane is the opposite of octane: how quickly a diesel fuel ignites after injection. Higher cetane means shorter ignition delay, a smoother burn and easier cold starts.","Low-cetane fuel makes a diesel start hard and clatter. It appears in Analysis in place of the octane line.","octane,coldstart,injtiming"],["cr","Compression ratio","compression ratio|static compression|=CR","The static compression ratio is the cylinder volume with the piston at the bottom divided by the volume at the top. More compression extracts more work from the fuel but raises the heat and the knock risk.","Petrol engines are limited by knock, so boost wants lower compression. A diesel needs 14 to 24:1 just to light the fuel by the heat of compression.","ecr,knock,boost"],["ecr","Effective compression","effective compression|dynamic compression|effective CR|=ECR","Effective compression ratio counts only from the moment the intake valve closes, so a long cam with a late closing gives less than the static figure. Boost multiplies it again, since the cylinder is filled above atmospheric pressure.","This is the figure that actually decides knock and cylinder pressure, which is why big cams let you run more static compression.","cr,boost,knock"],["ve","Volumetric efficiency","volumetric efficiency|=VE","Volumetric efficiency is how much air an engine actually draws compared with the air its displacement could hold at atmospheric pressure. Good heads and tuned runners can pass 100 percent; a turbo takes it far beyond.","Power is air first, so VE is the heart of the dyno curve. Cam, valves, runners, intake and exhaust all move it. Tuned runners and headers only work once the air is moving fast, so they do little low down, and VE falls off as the valves run out of time at high rpm.","boost,bmep"],["boost","Boost","boost|boost pressure","Boost is how far above atmospheric pressure a turbo or blower pushes the intake air. 1 bar of boost roughly doubles the air in the cylinder.","More air burns more fuel for more power, and also more heat and pressure on everything downstream. Boost is why detonation, head lift and the gasket show up as limits.","pr,spool,ic,wastegate"],["pr","Pressure ratio","pressure ratio|=PR","Pressure ratio is the absolute pressure after the compressor divided by the pressure before it. 1 bar of boost at sea level is a ratio of about 2.0.","Compressors are rated by flow at a pressure ratio. Ask for more ratio than the compressor can give and its efficiency collapses and the air comes out hot.","boost,inducer,compmap"],["inducer","Inducer","inducer|inducer diameter","The inducer is the inlet side of a compressor wheel, where air enters. A bigger inducer swallows more air, so it is the number people quote for turbo frame size.","A bigger inducer moves more air at high boost but is slower to spin up. This is the trade between the small, medium and large turbo frames.","exducer,spool,compmap"],["exducer","Exducer","exducer","The exducer is the outer edge of a wheel, where flow leaves a compressor or enters a turbine. Its diameter sets the speed at the tips and, for the turbine, how much exhaust energy it can catch.","Along with the inducer it describes a wheel's size and trim. Bigger wheels flow more but take more exhaust energy to turn.","inducer,spool"],["spool","Spool and lag","spool|spool-up|turbo lag","Spool is a turbo getting up to speed on exhaust energy. Lag is the wait between pressing the throttle and the boost arriving; big wheels and low rpm make it longer.","A big turbo makes more peak power but arrives later. Diesels spool earlier because they push full exhaust flow with no throttle.","boost,inducer,compound"],["wastegate","Wastegate","wastegate|waste gate","A wastegate is a valve that lets exhaust bypass the turbine so boost stops rising at the set pressure. Without it the turbo would keep speeding up until something broke.","It holds boost to your slider setting and protects the turbo's speed limit.","boost,bov,spool"],["bov","Blow-off valve","blow-off valve|blowoff valve|=BOV|diverter valve","A blow-off valve vents boost from the intake when the throttle snaps shut, so the compressor is not slammed against a closed throttle. That stops compressor surge and the fluttering sound.","It protects the compressor wheel and keeps the turbo spinning for quicker re-boost.","wastegate,compmap"],["compound","Compound turbos","compound turbos|compound turbo|compound|triple turbo|triple-turbo|series turbos","Compound turbos run in series: a big low-pressure turbo feeds a small high-pressure turbo. The small one spools quickly and the big one carries the flow, so the pressure ratios multiply.","This is how diesel pulling trucks reach several bar of boost. It makes enormous cylinder pressure and demands a stout head, studs and gasket.","boost,pr,spool,pmax"],["ic","Intercooler","intercooler|charge cooler|charge-air cooler|aftercooler|ice tank","An intercooler cools the compressed intake air. Cooler air is denser, so more of it fits in the cylinder, and it also lowers the temperature the cylinder starts from.","Cooling the charge is the cheapest knock margin you can buy, and it lifts power at the same boost.","boost,knock,ve"],["compmap","Compressor map","compressor map|compressor flow|surge","A compressor map plots how much air a compressor moves at each pressure ratio and how efficient it is there. Too little flow at high ratio and the air stalls on the blades and flutters back: that is surge. Too much and it chokes.","Analysis draws your wheel's map with the engine's line on it. A big wheel on a small engine rides the surge line at low rpm and can't build boost; a small one runs into choke up top.","pr,inducer,bov"],["pmax","Peak cylinder pressure","peak cylinder pressure|cylinder pressure|firing pressure|=Pmax","The highest pressure reached in the cylinder during combustion, normally a few degrees after top dead centre. Boost and compression raise it directly.","It loads the crown, gasket, studs, head, bearings and rod. Many failures in the stress report are really this number passing a part's limit.","bmep,headlift,gasket,crown"],["egt","Exhaust gas temperature","exhaust gas temperature|=EGT","EGT is how hot the gas is as it leaves the cylinders. It rises when the mixture is lean or the timing is late, because the heat is still being released as the exhaust valve opens.","High EGT cooks exhaust valves, manifolds and turbine wheels. A diesel's EGT is the direct limit on how much fuel it can burn.","lambda,turbine,valvetemp"],["crown","Crown temperature","crown temperature|piston crown|crown temp|crown strength","The piston crown is the top face the flame touches. It is cooled mostly through the rings and from underneath by oil, so it runs far hotter than the block around it.","Past roughly the point where aluminium softens, crowns melt or hammer into a ring land. Oil squirters, forged alloys and cooler charge all bring it down.","ringland,knock,squirters"],["squirters","Piston cooling jets","oil squirters|piston cooling jets|piston squirters|squirters","Small oil nozzles in the block that spray the underside of each piston. The oil carries heat away from the crown that the rings alone cannot.","Cheap and effective protection for a boosted or high-load build, and a normal feature on diesels.","crown,oilstarve"],["ringland","Ring land","ring land|ringland|top land","The ring lands are the ridges of piston metal between the ring grooves. The top land carries the top ring and is the thinnest, hottest, most fragile part of the piston.","Knock and heat break ring lands first. When the ring land fails, compression and oil control go with it.","crown,ringgap,knock"],["ringgap","Ring end gap","ring end gap|ring gap|end gap","Each piston ring is split, and the gap at the split closes up as the ring heats. Too small and the ends butt together and the ring scuffs the bore; too large and gas leaks past.","Power adders need looser gaps because the rings run hotter. The Ring end gap test checks that the hot gap has not closed.","ringland,blowby"],["slap","Piston slap","piston slap|cold slap|slap","Piston slap is the knock of a piston rocking in its bore when the engine is cold and the piston has not yet expanded to fit. Forged pistons are fitted looser, so they slap more when cold.","A loose fit that is right when hot is noisy and wearing when cold. The Cold slap test balances it against blow-by.","blowby,ringgap,forged"],["blowby","Blow-by","blow-by|blowby","Blow-by is combustion gas that leaks past the rings into the crankcase. It costs power, dilutes the oil and pressurises the case.","Loose pistons and big ring gaps raise it. A little is normal; a lot means lost compression and fouled oil.","slap,ringgap"],["rodratio","Rod ratio","rod ratio|rod/stroke|rod-to-stroke","Rod ratio is the connecting rod's length divided by the stroke. A longer rod swings less side to side, lowering the push on the cylinder wall and lingering a little longer near top dead centre.","Long rods are kinder to piston skirts and bores; short rods make a more compact engine. It is a modest, not a dramatic, effect.","pistonspeed,slap"],["pistonspeed","Piston speed","mean piston speed|piston speed","Mean piston speed is how fast the piston moves on average: twice the stroke times rpm. Everything that scales with inertia, friction and ring wear scales with it.","Roughly 25 m/s is where production engines top out and racing engines push past. It is why long strokes limit redline.","rodratio,redline,fmep"],["bearingfilm","Bearing oil film","hydrodynamic film|oil film|bearing film|bearing specific load|bearing load","A crank bearing never touches the shaft when it works: spinning drags a wedge of oil between them that carries the load. It is thin, and oil thickness and temperature change it.","Heavy cylinder pressure squeezes the film out. When it breaks down the bearing wipes, one of the quickest ways to destroy an engine.","oilstarve,pmax,oilgrade"],["oilstarve","Oil starvation","oil starvation|oil pickup|aeration","Oil starvation is the pump drawing air instead of oil, from sloshing in hard cornering or braking, or from oil foamed by the crank. Pressure collapses and the bearings are unprotected within seconds.","Baffled sumps and dry sumps exist to prevent it. It matters most for race builds at high g.","bearingfilm,drysump"],["drysump","Dry sump","dry sump|dry-sump","A dry-sump system pumps oil out of a shallow pan into a remote tank and feeds the engine from there. The oil stays deaerated and available whatever the car does.","It protects race engines from starvation and lets the engine sit lower.","oilstarve"],["oilgrade","Oil grade","oil grade|oil viscosity|viscosity","Viscosity grades such as 5W-30 describe how thick the oil is cold and hot. Thin oil flows easily and wastes less; thick oil holds a film under load but drags.","It trades friction against bearing protection, and cold flow against hot film strength.","bearingfilm,fmep"],["valvefloat","Valve float","valve float|valvetrain limit","Valve float is the valve springs being too soft to pull the valve closed as fast as the cam lets it go, so the valve lags the cam and bounces. The engine loses power and can crash a valve into the piston.","It sets the usable redline of a valvetrain. Stiffer springs, lighter valves and a gentler cam push the limit up.","valvepiston,springs"],["springs","Valve springs","valve springs|beehive","Valve springs close the valves against the cam's motion. Stiffer ones hold the valves under control to a higher rpm but add friction and wear the cam.","Fitting a stiffer spring is the standard cure for valve float.","valvefloat"],["valvepiston","Valve-to-piston clearance","valve-to-piston|valve to piston|valve/piston","With big lift and overlap the open valves reach into the space where the piston arrives at top dead centre. The clearance between them is a few millimetres.","A float, a broken belt or a too-wild cam closes that gap, and the result is bent valves and holed pistons.","valvefloat,cam"],["valvetemp","Exhaust valve temperature","exhaust valve temp|exhaust valve temperature|valve temperature","The exhaust valve passes all of the hot gas and has only its seat and stem to shed heat, so it runs near its material limit.","Lean mixtures, late timing and boost cook valves. Sodium-filled or nickel alloys raise the limit.","egt,lambda"],["pipelen","Runner and header length","runner length|header length","Every time a valve shuts or opens it sends a pressure wave down the pipe, and the wave comes back. If it returns just before the valve closes, it pushes a little more air in (intake) or pulls more burnt gas out (headers). A shorter pipe brings it back sooner, which suits higher rpm.","Shorter pipes move torque up the revs, longer ones move it down. Neither is free: what you gain at one rpm you give up at another. Most engines come close to right for their cam, so expect a few percent.","ve,cam"],["cam","Cam duration and overlap","cam duration|overlap|valve overlap","Cam duration is how long the valves stay open; overlap is when intake and exhaust are both open at once. Long cams favour high rpm breathing and idle rough at low rpm.","A wild cam moves the powerband upwards and lowers effective compression, which is why it changes both the dyno and the knock picture.","ve,ecr,valvepiston"],["headlift","Head lift and clamp margin","head lift|head clamp|clamp margin|clamp load","Cylinder pressure pushes the head up and the studs hold it down. If the pressure force exceeds the clamp load, the head lifts a hair and gas escapes past the gasket.","Boost and compression raise the force. Better studs and a stiff deck raise the clamp.","gasket,studs,pmax"],["studs","Head studs and fasteners","head studs|studs|head bolts|head fasteners|torque-to-yield","Head studs clamp the head to the block. Studs stretch evenly and hold more load than bolts, which are turned into the block and tend to distort it. Torque-to-yield bolts are single use.","They set the head's clamp margin. Boosted and high-pressure builds need studs.","headlift,gasket"],["gasket","Head gasket and MLS","head gasket|gasket|=MLS|multi-layer steel|multilayer steel","The head gasket seals combustion, coolant and oil between head and block. Composite gaskets are cheap; multi-layer steel (MLS) uses stacked steel sheets that take more pressure and heat.","Cylinder pressure and head lift are measured against the gasket's sealing limit.","firering,headlift,studs"],["firering","Fire ring","fire ring|o-ring|receiver groove|o-ringed|copper gasket","A fire ring is a wire or groove that sinks into the block or head to ring each cylinder, so the gasket is not the only thing sealing very high pressure. Copper gaskets work the same way.","It is the answer for outlaw boost and nitrous power where a normal gasket would blow out.","gasket,headlift"],["cgi","CGI (compacted graphite iron)","=CGI|compacted graphite iron|compacted graphite","CGI is cast iron with graphite in short, blunt flakes. It is roughly 75 percent stronger and 35 percent stiffer than grey iron, so the block can be lighter or stand higher pressure.","It is the modern diesel block material: high cylinder pressure without enormous mass.","pmax,blockmat,billet"],["nikasil","Nikasil bore plating","nikasil|Ni-SiC|bore plating|plated bore","A thin nickel and silicon carbide coat plated on an aluminium bore. It is very hard, runs the rings well and lets an aluminium block do without iron liners.","It saves weight and conducts heat better than a liner, but needs a machine shop that can do the plating.","blockmat"],["blockmat","Block material","block material|grey iron|aluminium block|iron block","The block is the foundation: grey iron is cheap, damped and heavy; aluminium is light and conducts heat but is weaker and expands; CGI sits between them in stiffness and strength.","Stiffness keeps bores round under load and strength carries cylinder pressure. Heavy blocks cost weight on a launch.","cgi,nikasil"],["forged","Forged 2618 and 4032","2618|4032|forged piston|forged pistons","Forged pistons are pressed from billet alloy. 2618 is strong and tough and expands a lot, so it needs a looser fit and rattles cold; 4032 holds a tighter fit with a little less strength.","2618 is the choice for nitrous, boost and race builds; 4032 is the quieter street forging. This choice trades slap against strength.","slap,crown,billet"],["billet","Billet","billet","A billet part is machined from a solid block of alloy rather than cast or forged. It is the strongest and most consistent, with no cast porosity, and the most expensive.","It is how outlaw builds go past what any casting can take, and what lifts the limits on bore and cylinder pressure.","forged,cgi"],["torsional","Torsional vibration and damper","torsional|torsional vibration|harmonic damper|damper|harmonic balancer","A crank is a long spring and twists a little with every firing pulse. At some rpm the twist builds into a resonance. A torsional damper is a weighted rubber or fluid ring that absorbs it.","Without the right damper a crank can fatigue and break at the resonant rpm. Cylinder count and stroke decide where it sits.","firing,crankfatigue"],["crankfatigue","Crank bending fatigue","crank bending fatigue|crank fatigue","A crank bends a little with each combustion pulse. Do that millions of times and a crack grows from the fillet where a journal meets a web.","Forged and nitrided cranks resist it. It is the failure of long endurance runs rather than single pulls.","torsional,forged"],["firing","Firing order","firing order|firing interval","The firing order is the sequence in which the cylinders fire. Even spacing gives a smooth engine; uneven spacing gives a lumpy idle and the characteristic burble.","It sets smoothness, exhaust pulse spacing and exhaust note.","crossplane,smoothness"],["crossplane","Crossplane and flatplane","crossplane|cross-plane|flatplane|flat-plane|flat plane","A crossplane V8 crank has throws at 90 degrees, giving the deep, rumbly note and balanced shaking forces. A flatplane has all throws in one plane: revvier and lighter, with a higher-pitched sound and more vibration.","The choice changes sound, the smoothness score, and the firing pulses seen by the exhaust.","firing,smoothness"],["smoke","Smoke limit","smoke limit|smoke|black smoke|=Smoke","The smoke limit is the least air a diesel can burn its fuel in without soot. Past it, fuel burns badly and the exhaust goes black, so the fuelling is held at a minimum lambda.","It is the real power limit of a diesel. More air (boost) lets you burn more fuel inside the limit.","lambda,egt,boost"],["injtiming","Injection timing","injection timing|injection advance|pump timing","When in the compression stroke the diesel fuel is injected, in degrees before top dead centre. Earlier means a higher peak pressure and a hotter, noisier burn; later gives less pressure but more smoke and heat.","It is the diesel's equivalent of the ignition slider: more advance trades torque and cold-start ability against peak pressure.","mbt,pmax,cetane"],["commonrail","Common rail","common rail|common-rail","A common-rail diesel keeps fuel at very high pressure in a shared rail, and electronic injectors open when told to. The pressure is independent of rpm, and the fuel can be split into several injections.","It makes the quiet, clean, strong diesels of the last twenty years, and good low-rpm torque.","heui,ppump,vepump"],["heui","HEUI","=HEUI|hydraulic electronic unit injector","Hydraulic electronic unit injectors are electronically controlled injectors boosted by high-pressure engine oil. Each one multiplies the oil pressure into fuel pressure at the nozzle.","They give common-rail-style control from an older design, as on the 7.3 Power Stroke.","commonrail"],["ppump","P-pump","P-pump|P pump|=P7100|inline pump|inline mechanical","An inline injection pump with one plunger per cylinder, driven by the engine and set by a mechanical governor. It is rugged and easy to tune for large fuel flow.","The classic pulling and high-power pump: a simple mechanism with lots of fuelling headroom.","vepump,commonrail"],["vepump","VE pump","VE pump|rotary pump|rotary injection pump|distributor pump","A rotary distributor-type diesel injection pump: one plunger pumps for all the cylinders and a rotor spins to deal the fuel out in turn. Compact, cheap and lower in pressure.","Fine for small diesels and light duty; it caps how much fuel a build can use.","ppump"],["nozzles","Injector nozzles and sticks","nozzles|nozzle|sticks|injector sticks|injector nozzles","The nozzle is the tip of a diesel injector, with tiny holes that atomise fuel into the cylinder. Bigger holes (pullers call a set of injectors 'sticks' by size) flow more fuel for more power and more smoke.","Nozzle size caps how much fuel can go in during the available time, and with it the power.","commonrail,smoke"],["glow","Glow plugs","glow plugs|glow plug|intake heater|grid heater","Glow plugs are small electric heaters in each diesel cylinder that warm the chamber for starting, since cold air at the end of compression may not be hot enough to light the fuel.","They matter for the cold-start test and for racing in the cold.","coldstart,cetane"],["coldstart","Cold start","cold start|cold-start|cold starting","Starting at low temperature is hard for any engine: fuel will not vaporise, oil is thick and the battery weak. A diesel must also get its cylinder air hot enough to ignite the fuel by compression alone.","The cold-start test checks this. Compression, glow plugs, cetane and oil grade help.","glow,cetane,cloud"],["cloud","Cloud point","cloud point|gel point|waxing","The cloud point is the temperature at which wax first appears in diesel fuel. It plugs filters well before the fuel is solid, and biodiesel clouds at a higher temperature than mineral diesel.","It is a fuel limit in the cold; B100 is the worst case.","b100,coldstart"],["b100","B100 (biodiesel)","=B100|biodiesel","B100 is pure biodiesel made from vegetable oil or fat. It has high cetane and lubricity but a little less energy per litre and a higher cloud point than petroleum diesel.","It starts easily and smokes less, but it gels sooner at cold sites.","cetane,cloud"],["nitrous","Nitrous oxide","nitrous oxide|nitrous|N₂O|N2O","Nitrous oxide is a liquid that splits at combustion heat to release oxygen: by weight about 36 percent oxygen, against 23 for air. More oxygen allows more fuel burned and more power, and the evaporating liquid also chills the charge.","The game models bottle pressure, jetting, fuel match and timing. A shot too big for the engine breaks pistons faster than any other power adder.","wetdry,bottle,purge"],["wetdry","Wet and dry nitrous","wet kit|dry kit|nitrous wet|nitrous dry|wet shot|dry shot|, wet|, dry|wet nitrous|dry nitrous","A dry kit sprays only nitrous and relies on the engine's own injectors to add fuel. A wet kit sprays fuel with the nitrous through the same plate or nozzle. In the game the kind is part of each kit's name.","A wet kit's fuel comes from its own jet, so it is easy to match to the shot but can pool in the intake; a dry kit needs the injectors and pump to keep up.","directport,progressive,nitrous"],["directport","Direct port","direct port|direct-port|nozzle per runner","A direct-port kit has a nozzle and a fuel jet in every intake runner, so every cylinder gets an identical share. It can carry very large shots.","Even distribution is what makes 250 to 700 horsepower shots survivable.","wetdry,progressive"],["progressive","Progressive controller","progressive|progressive controller|ramped","A progressive controller pulses the nitrous solenoids and ramps the shot in over a second or two instead of slamming it on all at once.","It lets the tyres hook up and spares the pistons the full-shot shock, which is why strong launches use it.","directport,holeshot"],["purge","Purge","purge|nitrous purge","Purging opens the nitrous line to the air for a moment to flush out gas bubbles that formed while the car sat. This puts liquid at the solenoid so the first spray is full strength.","Skip it and the first part of the shot is weak and lean in fuel; it is also the cloud and the hiss on the line.","bottle,nitrous"],["bottle","Bottle pressure","bottle pressure|bottle temperature|bottle heater","The vapour pressure of a nitrous bottle follows its temperature: about 900 to 1,000 psi is the target. Lower pressure delivers less nitrous through the same jets, higher delivers more.","A cold bottle makes a weak shot and an over-warm one makes a violent one. The game shows the bottle pressure and warns when it is off.","nitrous,purge"],["twostep","Two-step","two-step|two step|2-step","A two-step is a second rev limiter, set lower than the real one, that you use only on the line. It holds rpm steady while you wait for the green.","It lets the engine sit at the rpm where boost or nitrous is ready, for a consistent launch.","launchretard,transbrake"],["launchretard","Launch retard","launch retard|retarded timing|timing retard","On a two-step with launch retard, the ignition timing is pulled far back while holding rpm. The late burn heats the exhaust and builds boost on a turbo car without making much torque.","It spools the turbo on the line, at the cost of exhaust heat.","twostep,egt,boost"],["transbrake","Trans-brake","trans-brake|trans brake|transbrake","A trans-brake is a transmission feature that locks the output so the car stays still in gear with the engine loaded against the converter, and releases at a button press.","The driver can hold rpm and boost at the line, and it gives the hardest, most consistent launch.","twostep,linelock,launchretard"],["linelock","Line lock","line lock|line-lock","A line lock clamps the front brakes only, while the rear wheels spin free, so the driver can do a burnout to heat the slicks without moving the car.","Hot tyres grip better; the burnout is part of the launch in the game.","transbrake,sixty"],["sixty","60 foot time","60 ft|60-foot|60 foot|sixty-foot","The elapsed time over the first 60 feet of the track. It is purely launch: grip, power at the line and driver, and it governs a large share of the final ET.","A tenth lost here is about a tenth to a tenth-and-a-half lost in the quarter mile.","et,holeshot,rt"],["et","Elapsed time (ET)","=ET|elapsed time|quarter mile","Elapsed time is how long a pass takes from the car leaving the line to crossing the finish, measured at 1/8 or 1/4 mile.","It is the number the strip is judged on, and the one a drag team lives by.","trap,sixty,breakout"],["trap","Trap speed","trap speed|=Trap","The speed measured through the last stretch before the finish line. Elapsed time depends on launch and traction; trap speed depends almost purely on power and aero.","If ET is slow but trap speed is high, the car has power but lost it at the line. The reverse means it cannot pull at the top.","et,sixty"],["pedal","Pedalling","pedalling|pedalled it|pedal it","Pedalling is lifting off the throttle for a moment when the tyres break loose, so they slow down and grip again, then getting straight back in it.","On street tyres with a strong engine it can save half a second. A lift with no wheelspin only costs time.","sixty,et"],["rt","Reaction time","reaction time|=RT","Reaction time is the time between the last bulb lighting and the car leaving the line. Zero is a perfect launch, and a negative one is a red light foul.","On the tree it can decide close races, and nothing the engine does will repair it.","holeshot,breakout"],["holeshot","Holeshot","holeshot|hole shot","A holeshot is winning the race by leaving the line sooner, even though the other car is quicker over the full distance.","A good reaction time can beat an engine that is a tenth quicker.","rt,et"],["breakout","Breakout","breakout|break out|broke out","In bracket racing, running quicker than the number you dialled in is a breakout and loses the race, unless the other car did something worse.","It is why consistency matters more than outright speed there.","dialin,package"],["dialin","Dial-in","dial-in|dial in|dial-ins","A dial-in is the elapsed time you tell the timers you expect to run. A slower car gets a head start worth the difference between dial-ins.","It lets cars of very different speeds race fairly, so the winner is the one who gets closest to the number without going under.","breakout,package"],["package","Race package","race package|your package","The package is the whole combination: engine, converter, tyres, gearing and weight. Bracket racers tune it to run the same time every pass.","Changing any one part changes everything else, which is why a repeatable setup beats a faster, jumpier one.","dialin,breakout"],["sled","Pulling sled","pulling sled|sled","The sled is a trailer with a heavy box that slides forward along its length as it is dragged, so the load grows the farther the truck pulls. The winner goes farthest.","The sled pull tests drag a sled down 300 feet of track; it is the whole point of the Pulling class.","weightbox,pan,fullpull"],["weightbox","Weight box","weight box|weightbox","On a pulling sled the weight box is the heavy block that rolls toward the front as the sled moves, shifting load onto the pan and making the pull harder.","It makes the sled harder the farther you go, so late in the pull torque and traction are all that matter.","sled,pan"],["pan","Sled pan","sled pan|drag pan|the pan","The pan is the flat skid under the front of the sled. As the weight box moves forward, it presses the pan into the dirt, so friction rises to stop the truck.","The pan is why a pull always ends: the load rises until the engine, the tyres, or both give up.","sled,weightbox"],["fullpull","Full pull","full pull|full-pull|full 300","A full pull is dragging the sled the full 300 ft length of the track. Anyone who does that goes to a pull-off.","In the game FULL marks a completed pull; stopping short ends in a distance in feet.","pulloff,sled"],["pulloff","Pull-off","pull-off|pull off|pulloff","If more than one truck makes a full pull, the sled is made heavier and the tied trucks go again. The winner is whoever goes farthest.","Pull-offs reward the truck that does not break after several full-power efforts.","fullpull"],["hitch","Hitch height","hitch height|hitch|drawbar","Where the sled is attached to the truck. A high hitch lifts the front end under load, taking weight off the steering axle and helping the rear tyres by weight transfer; too high, and the truck stands up.","It is one of the main chassis settings in the game's pull setup.","slip,sled"],["slip","Tyre slip and sweet spot","slip sweet spot|sweet spot|tyre slip|wheel slip|slip band","Slip is how much faster the tyre turns than the truck moves. A little slip gives the most traction; too much spins and digs in. The sweet spot is the narrow band where pull is greatest.","Time spent in the band is shown on the pull sheet. Gearing and throttle control keep you in it.","hitch,sled"],["sae","SAE J1349 correction","SAE J1349|SAE|correction factor|corrected hp|corrected power","SAE J1349 is a standard formula for correcting a power reading to a reference temperature and pressure (25 °C and 99 kPa dry air), so a dyno run on a hot day can be compared with a cold one.","The dyno reports raw and SAE-corrected power. Certification uses the corrected number.","densalt"],["densalt","Density altitude","density altitude|air density","Density altitude is the height at which standard air has the same density as today's air. Heat, humidity and elevation all thin the air and raise it.","Thin air means less oxygen and less power for an engine without boost, which is why altitude, on the hill climb or a high dyno cell, punishes naturally aspirated engines.","sae,boost"],["reliability","Reliability score","reliability","The shop's score for how much margin an engine has: how far every stress limit sits from what the engine actually does. It sets whether a build certifies and how likely it is to let go on race day.","Some team drivers ask for a minimum score, and a team engine's wear comes straight off it.","freshen,smoothness"],["smoothness","Smoothness","smoothness","Smoothness is the score for how little the engine shakes and how even its torque is. It depends on cylinder count, layout, firing order and balance.","It shapes the sound and the vibration through the car; a race engine gives some of it up for power.","firing,crossplane"],["freshen","Passes to freshen","passes to freshen|freshen-up|freshen up","Racing engines wear with every pass. 'Passes to freshen' is how many hard passes an engine can make before the teardown that replaces its parts.","A team engine wears every round and needs a freshen-up from the team's budget, which is a trade against power.","reliability,et"],["torque","Torque and power","torque and horsepower|torque curve|power curve|torque peak","Torque is the twisting force the crank delivers; horsepower is torque times rpm, divided by a constant. An engine that holds torque to high rpm makes more power.","Diesels and trucks live on torque low down, and sports cars on horsepower high up. The dyno plots both.","bmep,ve"],["dyno","Dynamometer","dyno|dynamometer|dyno cell","A dynamometer holds the engine against a brake and measures torque as the speed climbs. A pull is a full-throttle sweep through the rpm range.","Certification in career happens on the dyno, and the dyno's own capacity limits what you can certify.","sae,torque"],["redline","Redline","redline|rev limit","The redline is the highest rpm the engine is set to run. Beyond it the valvetrain floats and piston speeds, rod loads and friction climb sharply.","It trades peak power rpm against the life and the valve float margin of the build.","valvefloat,pistonspeed"],["turbine","Turbine inlet temperature","turbine temp|turbine inlet|turbine inlet temp|hot-side|hot side","The exhaust temperature at the turbine wheel. Wheels are cast iron, nickel alloys or ceramics, and each has a temperature past which it creeps and fails.","Hot-side material limits how hot the engine can run under boost.","egt,wastegate"],["twostroke","Two-stroke","two-stroke|two-strokes|2-stroke","A two-stroke fires every cylinder on every turn of the crank. There are no intake and exhaust strokes: the piston itself uncovers ports in the cylinder wall near the bottom of its travel, the exhaust blows down, and fresh charge pushed up the transfer ports from the crankcase (or by a blower) sweeps the rest out.","Twice the power strokes and no valvetrain make it light and strong for its size; the price is the charge that escapes straight out of the exhaust, and a narrower band.","scavenge,pipe,premix"],["scavenge","Scavenging, delivery and trapping","scavenging|delivery ratio|trapping efficiency|short-circuits|short-circuit|loop-scavenged|uniflow","Scavenging is clearing the burnt gas out of a two-stroke's cylinder with fresh charge. The delivery ratio is how much fresh charge is pushed through per swept volume; the trapping efficiency is the share of it still inside when the exhaust port closes. The rest short-circuits out of the exhaust.","Loop scavenging aims the charge away from the exhaust; uniflow (Detroit, Napier) sweeps it straight up the bore and out of valves at the top, which traps the most but needs a blower.","twostroke,pipe"],["pipe","Expansion chamber","expansion chamber|expansion chambers|tuned pipe|on the pipe","A two-stroke exhaust built as a long diverging cone, a belly and a converging cone. The diverging cone sends back a suction wave that pulls the cylinder empty; the converging cone sends back a pressure wave that pushes escaping charge back in just before the port closes.","It only works at the rpm it is cut for, which is why a racing two-stroke 'comes on the pipe' with a hit. A hot pipe carries its waves faster, so lean running moves the tune up and rich running moves it down.","twostroke,scavenge"],["premix","Premix","premix|premix ratio","Two-stroke oil mixed into the fuel, at ratios from about 20:1 to 100:1. On a crankcase-scavenged engine there is no oil in the crankcase; the bearings, rings and skirt are oiled by what the mixture leaves behind.","Rich ratios smoke and foul plugs; lean ones free up a little friction and then seize the piston. An oil-injection pump meters by load instead.","twostroke"],["powervalve","Power valve","power valve|power valves|YPVS|RAVE","A guillotine or drum in a two-stroke's exhaust port that lowers the port roof at low rpm and lifts it on the pipe, so a racing port timing still pulls from low down.","It widens the band of a peaky two-stroke without giving up the top end.","pipe,twostroke"]]
const GL={on:true,re:null,ci:new Map,cs:new Map,cache:new Map,mo:null,pop:null,pin:false,timer:0,roots:["tab-analysis","marketBox","raceMore","testExtra","verdict","stressList","sheetBody","dynoHint"]}
const GL_BLK="p,li,.combo,.opt,.req,.stx,.verdict,.card,.buyer,.goal,.rec,.peak,.log > div,#tele > div,#notes > div,.lbl"
const GL_ESC=e=>e.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")
function glBuild(){const e=new Set
GL.ci.clear()
GL.cs.clear()
GLOSSARY.forEach((t,n)=>t[2].split("|").forEach(t=>{const a=t[0]==="=",s=a?t.slice(1):t
if(!s)return;(a?GL.cs:GL.ci).set(a?s:s.toLowerCase(),n)
e.add(s)}))
GL.re=new RegExp("(?<![\\p{L}\\p{N}_])(?:"+[...e].sort((e,t)=>t.length-e.length).map(GL_ESC).join("|")+")(?![\\p{L}\\p{N}_])","giu")}function glMatch(e){let t=GL.cache.get(e)
if(t)return t
if(!GL.re)glBuild()
t=[]
GL.re.lastIndex=0
let n
while(n=GL.re.exec(e)){let a=n.index
const s=n[0],o=GL.cs.has(s)?GL.cs.get(s):GL.ci.get(s.toLowerCase())
if(o==null)continue
while(a<n.index+s.length&&!/[\p{L}\p{N}]/u.test(e[a]))a++
t.push([a,n.index+s.length,o])}if(GL.cache.size>5e3)GL.cache.clear()
GL.cache.set(e,t)
return t}function glScan(e){if(!GL.on||!e||!e.isConnected)return
if(e.nodeType===1&&e.closest("[data-nogl],#glPop,.glb,.kbd"))return
const t=e=>{if(!e||e.closest(".gl,input,textarea,select,a,kbd,script,style,svg,canvas,[data-nogl],.glb,.kbd,h1,h2"))return true
const t=e.closest("button")
return!!t&&!e.closest(".stx")}
const n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,{acceptNode:e=>e.nodeValue.length<3||e.__u0!==undefined||t(e.parentElement)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT})
const a=[]
let s
while(s=n.nextNode())a.push(s)
if(!a.length)return
const o=new Map,i=e=>{let t=o.get(e)
if(!t){t=new Set
e.querySelectorAll(".gl").forEach(e=>t.add(+e.dataset.gi))
o.set(e,t)}return t}
for(const e of a){const t=e.nodeValue,n=glMatch(t)
if(!n.length||!e.parentNode)continue
const a=e.parentElement,s=a.closest(".combo,.opt,.req,.buyer,.card,.goal,.rec,.verdict")||a.closest(GL_BLK)||a,o=i(s)
const r=n.filter(e=>!o.has(e[2])&&(o.add(e[2]),true))
if(!r.length)continue
const l=document.createDocumentFragment()
let d=0
for(const[e,n,a]of r){if(e>d)l.appendChild(document.createTextNode(t.slice(d,e)))
const s=document.createElement("span")
s.className="gl"
s.dataset.g=GLOSSARY[a][0]
s.dataset.gi=a
s.tabIndex=0
s.setAttribute("role","button")
s.setAttribute("aria-label",GLOSSARY[a][1]+": explain")
s.textContent=t.slice(e,n)
l.appendChild(s)
d=n}if(d<t.length)l.appendChild(document.createTextNode(t.slice(d)))
e.parentNode.replaceChild(l,e)}if(GL.mo)GL.mo.takeRecords()}function glScanAll(){for(const e of GL.roots){const t=$(e)
if(t)glScan(t)}}function glUnwrap(){document.querySelectorAll(".gl").forEach(e=>e.replaceWith(document.createTextNode(e.textContent)))}function glApply(){const e=!S||S.gloss!==false
document.querySelectorAll("#glSeg button").forEach(t=>t.classList.toggle("on",t.dataset.gl==="1"===e))
if(e===GL.on&&GL.mo){if(e)glScanAll()
return}GL.on=e
glPopClose()
if(e){glScanAll()}else glUnwrap()}let glQ=0
GL.q=new Set
GL.mo=new MutationObserver(e=>{if(!GL.on)return
for(const t of e)for(const e of t.addedNodes){const t=e.nodeType===1?e:e.parentElement
if(t&&!t.closest(".gl"))GL.q.add(t)}if(GL.q.size&&!glQ)glQ=requestAnimationFrame(()=>{glQ=0
const e=[...GL.q]
GL.q.clear()
for(const t of e)glScan(t)})})
GL.roots.forEach(e=>{const t=$(e)
if(t)GL.mo.observe(t,{childList:true,subtree:true})})
function glRel(e){return e[5].split(",").map(e=>GLOSSARY.find(t=>t[0]===e)).filter(Boolean)}function glPopOpen(e,t,n){const a=GLOSSARY.find(t=>t[0]===e)
if(!a)return
const s=$("glPop")
GL.pin=!!n
GL.anchor=t
s.innerHTML=`<div class="gh"><b>${a[1]}</b><button class="gx" aria-label="Close">✕</button></div><p>${a[3]}</p><p class="gw"><em>Here</em> ${a[4]}</p><div class="grel">${glRel(a).slice(0,4).map(e=>`<button class="gchip" data-gj="${e[0]}">${e[1].replace(/ \(.*/,"")}</button>`).join("")}</div><button class="gmore" data-gb="${a[0]}">Open in the glossary ›</button>`
s.hidden=false
s.dataset.id=e
glPlace(t)}function glPlace(e){const t=$("glPop")
if(!e||!e.isConnected){glPopClose()
return}const n=$("app").getBoundingClientRect(),a=e.getClientRects()[0]||e.getBoundingClientRect(),s=t.offsetWidth,o=t.offsetHeight
let i=Math.max(8,Math.min(n.width-s-8,a.left-n.left+a.width/2-s/2)),r=a.bottom-n.top+8
if(r+o>n.height-8)r=Math.max(8,a.top-n.top-o-8)
if(deskOn()&&e.closest("#panel")){const e=$("panel").getBoundingClientRect()
i=Math.max(8,e.left-n.left-s-12)
r=Math.max(8,Math.min(n.height-o-8,a.top-n.top-8))}t.style.left=Math.round(i)+"px"
t.style.top=Math.round(r)+"px"}function glPopClose(){const e=$("glPop")
if(!e)return
e.hidden=true
GL.pin=false
GL.anchor=null
clearTimeout(GL.timer)}document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".gl,#glPop")
if(!t)return
if(t.matches(".gl")){e.preventDefault()
e.stopPropagation()
const n=!$("glPop").hidden&&GL.anchor===t&&GL.pin
if(n)glPopClose()
else glPopOpen(t.dataset.g,t,true)
return}const n=e.target.closest("[data-gj]"),a=e.target.closest("[data-gb]")
if(e.target.closest(".gx")){glPopClose()
return}if(n){glPopOpen(n.dataset.gj,GL.anchor,true)
return}if(a){const e=a.dataset.gb
glPopClose()
glBrowse(e)}},true)
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("glPop").hidden){glPopClose()
e.stopImmediatePropagation()
e.preventDefault()
return}if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("gl")){e.preventDefault()
e.stopImmediatePropagation()
glPopOpen(e.target.dataset.g,e.target,true)}},true)
document.addEventListener("pointerdown",e=>{if($("glPop").hidden)return
if(!e.target.closest(".gl,#glPop"))glPopClose()},true)
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return
const t=e.target.closest&&e.target.closest(".gl")
clearTimeout(GL.timer)
if(t){if(GL.pin&&GL.anchor!==t)return
if(!$("glPop").hidden&&GL.anchor===t)return
GL.timer=setTimeout(()=>glPopOpen(t.dataset.g,t,false),230)}})
document.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse"||GL.pin)return
const t=e.target.closest&&e.target.closest(".gl,#glPop")
if(!t)return
const n=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".gl,#glPop")
if(n)return
clearTimeout(GL.timer)
GL.timer=setTimeout(glPopClose,260)})
$("panel").addEventListener("scroll",()=>{if(!$("glPop").hidden)glPopClose()},{passive:true})
$("sheetBody").addEventListener("scroll",()=>{if(!$("glPop").hidden)glPopClose()},{passive:true})
window.addEventListener("resize",()=>{if(!$("glPop").hidden)glPlace(GL.anchor)})
function glRow(e,t){return`<div class="gle${t?" open":""}" id="gle-${e[0]}"><button class="glh" data-ge="${e[0]}" aria-expanded="${!!t}"><b>${e[1]}</b><span>${e[3].split(/(?<=\.)\s/)[0]}</span></button><div class="glx"><p>${e[3]}</p><p class="gw"><em>Here</em> ${e[4]}</p><div class="grel">${glRel(e).map(e=>`<button class="gchip" data-gt="${e[0]}">${e[1].replace(/ \(.*/,"")}</button>`).join("")}</div></div></div>`}function glList(e,t){const n=(e||"").toLowerCase().split(/\s+/).filter(Boolean)
const a=GLOSSARY.filter(e=>{const t=(e[1]+" "+e[2].replace(/[=|]/g," ")+" "+e[3]).toLowerCase()
return n.every(e=>t.includes(e))}).sort((e,t)=>e[1].localeCompare(t[1]))
$("glList").innerHTML=a.map(e=>glRow(e,e[0]===t)).join("")||`<p class="hint">Nothing matches “${e.replace(/[<>&]/g,"")}”. Try a shorter word.</p>`
$("glCnt").textContent=a.length===GLOSSARY.length?`${GLOSSARY.length} terms`:`${a.length} of ${GLOSSARY.length} terms`}function glBrowse(e){if(e===undefined&&$("sheet").classList.contains("on")&&$("sheetBody").querySelector(".glb")){closeSheet()
return}glPopClose()
$("sheetTitle").textContent="Glossary"
$("sheetBody").innerHTML=`<div class="glb"><input type="search" id="glQ" placeholder="Search terms: lambda, boost, sled…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search the glossary"><div class="hint" id="glCnt"></div><div id="glList"></div></div>`
$("sheet").classList.add("on")
$("scrim").classList.add("on")
glList("",e)
const t=$("glQ")
t.addEventListener("input",()=>glList(t.value))
t.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()})
if(e){const t=$("gle-"+e)
if(t)requestAnimationFrame(()=>t.scrollIntoView({block:"start"}))}else if(deskOn())t.focus({preventScroll:true})}$("sheetBody").addEventListener("click",e=>{const t=e.target.closest(".glb [data-ge]"),n=e.target.closest(".glb [data-gt]")
if(t){const e=t.parentElement,n=!e.classList.contains("open")
e.classList.toggle("open",n)
t.setAttribute("aria-expanded",n)
return}if(n){const e=n.dataset.gt
$("glQ").value=""
glList("",e)
const t=$("gle-"+e)
if(t)t.scrollIntoView({block:"start"})}})
const LESSONS=[{id:"diesel",name:"Diesel 101",sub:"compression, smoke limit, fuel system",preset:"c59_12v",env:{testType:"pull"},steps:[{tab:"build",sel:"#tag,#rlHead",title:"No spark, just heat",text:"This is a 5.9 litre inline-six diesel. It has no spark plugs: it squeezes air until it is hot enough to light the fuel the instant it is sprayed in. Everything on these steps follows from that."},{tab:"build",sel:"#r-cr",up:1,lbl:1,title:"Compression ratio",text:"A diesel runs 14 to 24:1. Higher compression lights the fuel more easily and extracts more work, but it raises cylinder pressure and stress on the block."},{tab:"build",sel:"#r-lambda",up:1,lbl:1,title:"The smoke limit",text:"A diesel always runs with spare air. Lambda here is the full-load mixture: push it lower for more fuel and power, and the exhaust turns black."},{tab:"build",sel:'[data-k="dInj"]',up:1,lbl:1,title:"How the fuel arrives",text:"Rotary VE pump, inline P-pump, HEUI or common rail. Each trades cost and simplicity against pressure and control. Nozzle size caps how much fuel can go in."},{tab:"build",sel:"#r-timing",up:1,lbl:1,title:"Injection timing",text:"When the fuel is injected before top dead centre. Earlier is more peak pressure and a harder knock; later cuts pressure but raises smoke and exhaust heat."},{tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Air is power",text:"Fit a turbo and more fuel fits inside the smoke limit. Diesels spool early because they push full exhaust flow with no throttle, which is why they love boost."},{tab:"test",sel:"#rlRun",title:"Run it on the dyno",text:"Arm the dyno and pull. The torque curve of a diesel peaks low and is flat. Check the stress report afterwards: peak cylinder pressure and exhaust temperature are the first limits."},{tab:"analysis",sel:"#tele",title:"Read the telemetry",text:"Analysis shows cetane instead of octane, smoke, peak cylinder pressure and the temperatures. Cold sites need glow plugs and good cetane for the cold start."}]},{id:"nitrous",name:"Nitrous 101",sub:"kits, bottle, timing, the line",preset:"n2o632",env:{testType:"drag"},steps:[{tab:"build",sel:'[data-k="nitrous"]',up:1,lbl:1,title:"A bottle of oxygen",text:"Nitrous oxide splits in the cylinder and gives up extra oxygen, so more fuel burns. Dry kits add nitrous only, wet kits add their own fuel, direct port feeds every runner, and a progressive controller ramps the shot in, as on this 632 big-block."},{tab:"build",sel:'[data-info="fuel"]',up:1,title:"Octane matters more",text:"The extra oxygen makes the cylinder hotter and faster, so knock margin gets thin. High-octane or alcohol fuel protects pistons that a shot would otherwise melt."},{tab:"build",sel:"#r-timing",up:1,lbl:1,title:"Retard the timing",text:"Nitrous burns fast. Pull a few degrees of ignition timing back for a bigger shot. The Detonation margin test in the stress report shows whether you went far enough."},{tab:"build",sel:'[data-k="launchCtl"]',up:1,lbl:1,title:"Launch control",text:"A two-step holds rpm on the line, launch retard builds boost while holding it, and a trans-brake keeps the car still until you release. They are strip-only and add no power by themselves."},{tab:"events",sel:"#evHead",title:"Take it to the strip",text:"Events holds the strip, the sled, the salt, the road and the 24 Hours. Drag strip is the 1/4 mile. Your nitrous kit only arrives when the throttle is wide open, and it comes on at the point you choose below."},{tab:"events",sel:'#envBox [data-ek="n2oHeater"]',up:1,lbl:1,title:"Bottle pressure and purge",text:"The shot is jetted for about 950 psi, so a heater keeps passes the same. On the line, hold PURGE (or press P) until it spits white so the first spray is liquid."},{tab:"events",sel:"#runTest",title:"Stage and launch",text:"Stage the car and launch on the green. A strong launch counts for more than top-end power, and a shot that comes on too early only spins the tyres."},{tab:"events",sel:"#dynoHint",title:"Read the timing slip",text:"After a pass, the slip lists reaction time, 60 ft, the eighth and quarter mile ET with trap speed. If the 60 ft is slow but the trap speed is high, the power is there and the launch is the problem."}]},{id:"pulling",name:"Pulling 101",sub:"the sled, hitch, tyres and throttle",preset:"smoker26",env:{testType:"pull_sled"},steps:[{tab:"events",sel:"#evHead",title:"The sled pull",text:"Truck pull lives on the Events tab. A truck drags a sled down 300 feet of dirt. A heavy box slides forward as it goes, pressing the sled's pan into the track, so the load grows every foot. Farthest wins; a full pull gets a pull-off."},{tab:"events",sel:'#envBox [data-pk="pullCls"]',up:1,lbl:1,title:"Pick a class",text:"Each class has its own weight limit, tyres and rules. Your build has to be legal for the class, and the legal line is shown under each button."},{tab:"events",sel:'#envBox [data-pk="pullGear"]',up:1,lbl:1,title:"Choose a gear",text:"A tall gear carries speed into the heavy end of the track; a short one gives more pull but digs the tyres if you stay flat on it."},{tab:"events",sel:'#envBox [data-pk="pullTyre"]',up:1,lbl:1,title:"Tyres and slip",text:"Some slip is good: there is a sweet spot where the tyres pull hardest. Too little and the engine bogs, too much and the tyres dig a hole. The pull sheet reports the time you spent in that band."},{tab:"events",sel:"#er-pullHitch",up:0,wrap:".envgrid",title:"Hitch height and ballast",text:"Under Truck setup, in Weight. A higher hitch plants the rear tyres but lifts the nose. Past a point the front hops and grip goes with it. Weight on the front bracket holds the nose down; set back, it plants the rear instead. Tyre pressure, in Tyres, trades bite for hop. The throttle stop, in Gears, keeps a big engine from digging."},{tab:"build",sel:'[data-k="dNoz"]',up:1,lbl:1,title:"Fuel and sticks",text:"Pulling diesels live on large injector nozzles and compound turbos. The smoke limit is not a rule here; the limits are cylinder pressure, the head gasket and the pump."},{tab:"events",sel:"#runTest",title:"Hold the throttle",text:"Start the pull and hold the button (or Space) for throttle. Ease off when the tyres spin to stay in the sweet spot; the engine must keep pulling as the sled gets heavier."},{tab:"events",sel:"#dynoHint",title:"Read the pull sheet",text:"The sheet lists distance, setup, tyre slip and the reasons the pull ended. If the truck stopped bogged, you need torque or gear; if it spun, you need grip or less throttle."}]},{id:"bracket",name:"Bracket night 101",sub:"dial-in, breakouts, tyres, the tree",preset:"sbc350",env:{testType:"drag",dragFmt:"bracket",dragQuick:true},steps:[{tab:"events",sel:"#evHead",title:"Consistent beats quick",text:"Bracket racing is not won by the fastest car. Before the round you dial in the ET you expect. The slower dial leaves first, and the first car to the stripe wins, unless it ran quicker than its dial. That is a breakout, and it loses."},{tab:"events",sel:'#envBox [data-ek="dragFmt"]',up:1,lbl:1,title:"Three ways to race",text:"Test & tune is one pass. Eliminations is a heads-up ladder where a quick light beats a quick car. Bracket is the dial-in night. The Bracket night tile above skips the time trials and goes straight to round one, up to three rounds."},{tab:"events",sel:'#envBox [data-ek="tyre"]',up:1,lbl:1,title:"Grip is repeatability",text:"Street radial, drag radial or slick. A tyre that spins one pass in three gives you a different ET each round, and your dial is worthless. Pick the grip that lets the car do the same thing every time."},{tab:"events",sel:"#er-launchRpm",wrap:".env",title:"Launch rpm",text:"Where the clutch lets go. Too high and the tyres spin, too low and the engine bogs. You are chasing a number you can repeat, so find a launch rpm you can hit every pass. The slip tells you when a different one would be quicker."},{tab:"events",sel:'#envBox [data-ek="dragDrive"]',up:2,title:"You drive, or Auto",text:"Auto stages and leaves on the green with a sharp light, never red, and drives every pass of the night. Drive it yourself and you tap on the green of your own tree, because the slower dial leaves first."},{tab:"events",sel:"#er-mass",wrap:".env",title:"Weight",text:"Under Car setup, in Body. Car weight is the car with a typical 230 kg V8 in it; a heavier engine adds the difference and a lighter one saves it. Car weight and the share on the rear tyres (in Launch) both change the ET. For a dial it matters less how light the car is than that it stays the same between rounds."},{tab:"events",sel:"#er-tyrePsi",wrap:".env",title:"Pressure and shocks",text:"Under Car setup, in Tyres, with the shocks in Launch. They are what a tuner changes between rounds: soft shocks bite harder and lift the nose, firm ones keep it flat but may spin."},{tab:"events",sel:"#runTest",title:"Enter the night",text:"Tap to enter. Leave on the green of your own tree. A red light loses outright, and running quicker than your dial is a breakout. Entry is free in the sandbox."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the slip",text:"After each round the slip shows your ET against your dial, your rival's ET and dial, and who went through. Ran a hair over your dial is a good round. Ran under it, and you broke out and lost, however quick it was."}]},{id:"salt",name:"Salt flats 101",sub:"thin air, gearing, body, chutes",preset:"2jzgte",env:{testType:"salt"},steps:[{tab:"events",sel:"#evHead",title:"A mile at full speed",text:"Salt flats is a top-speed run. You roll to the line, push off, and hold the throttle while the clocks time one mile that starts well down the course. Salt grips about half as well as a prepped strip, so the wheels let go early."},{tab:"events",sel:"#envBox .evr[data-r=About] .hint",title:"Thin air costs power",text:"Bitterwater is high and warm, so the engine makes less than it did on the dyno. A boosted engine gets most of it back. A naturally aspirated one does not."},{tab:"events",sel:'#envBox [data-sk="saltBody"]',up:1,lbl:1,title:"Pick a body",text:"From the altered, with its street body and big radiator, to the streamliner with its wheels enclosed. Less drag is more top speed, but the streamliner is the twitchy one."},{tab:"events",sel:'#envBox [data-sk="saltCourse"]',up:1,lbl:1,title:"Short or long course",text:"The short course has a one-mile run-up and the long one four. A longer run-up gives the car more road to climb to its top speed before the clocks start."},{tab:"events",sel:"#er-saltTop",wrap:".env",title:"Top gear",text:"Under Car setup, in Gears. This is the road speed at redline in top gear. Too short and you hit the limiter early. Too tall and the engine never reaches its power. The Suggest gearing button below it picks one for this engine and body."},{tab:"events",sel:'#envBox [data-sk="saltChute"]',up:1,lbl:1,title:"The parachute",text:"Under Car setup, in Body. With no chute the tech inspector caps you at 175 mph. A single chute is rated for 300 mph, and a drogue plus main chute for 503 mph. Fit what the speed you expect needs."},{tab:"events",sel:"#runTest",title:"Roll to the line",text:"Hold the button for the push, then keep holding for throttle. Let go to feather it if the wheels spin. The chute comes out after the timed mile."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the run",text:"The result shows your speed through the timed mile and how the run ended. If it topped out on the limiter, gear taller. If it was still climbing at the clocks, try the long course. If it spun, ease the throttle."}]},{id:"bog",name:"Mud bog 101",sub:"class, torque, gear, wheelspin",preset:"godzilla73",env:{testType:"bog"},steps:[{tab:"events",sel:"#evHead",title:"Through, or stuck",text:"Mud bog is a truck and a pit of mud. If you get through, the stopwatch scores the time. If you stick, the distance you reached is your score. The wheels have to keep turning."},{tab:"events",sel:'#envBox [data-bk="bogCls"]',up:1,lbl:1,title:"Pick a class",text:"Street 4×4, Modified or Open. Each is a different truck with its own tyres, drivetrain and weight, and the line under the buttons says what you have."},{tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Torque, not top speed",text:"The pit loads the wheels hard at low speed, so what counts is torque at low revs. Big displacement or boost holds the engine up in its band when the mud grabs the tyres."},{tab:"events",sel:'#envBox [data-bk="bogGear"]',up:1,lbl:1,title:"Choose a gear",text:"Under Truck setup. A tall gear carries more speed into the mud but bogs sooner in the deep end. A short gear keeps the engine up in its band, and spins the wheels more easily."},{tab:"events",sel:'#envBox [data-bk="bogTyre"]',up:1,lbl:1,title:"Tyres",text:"Under Truck setup. Lugs bite, then the clay packs into them and they stop biting. Sticky clay grabs a slow tyre and packs it solid, so speed through the pit keeps the lugs clean."},{tab:"events",sel:"#runTest",title:"Hold for throttle",text:"Carry speed off the run-up, then keep the wheels turning in the mud. A little wheelspin cleans the lugs, too much digs a hole. Hold the button (or Space) for throttle and let go to feather."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the run",text:"A run that stuck early needs a shorter gear or less wheelspin. A truck that dug a hole needed the throttle feathered. A clean run through is scored on time, so a taller gear is the next thing to try."}]},{id:"boat",name:"Boat drags 101",sub:"class, prop pitch, gear, trim",preset:"merc25",env:{testType:"boat"},steps:[{tab:"events",sel:"#evHead",title:"1,000 feet of river",text:"Boat drags are heads-up over a thousand feet of water. Wait for the green, then hold for throttle. The engine turns a prop, and a prop slips, so it behaves nothing like a car."},{tab:"events",sel:'#envBox [data-tk="boatCls"]',up:1,lbl:1,title:"Pick a class",text:"A stock outboard V-bottom, a jet boat with a pump instead of a prop, a blown Pro Eliminator or a Top Fuel hydro. The class sets the hull, the drive and the limit on the engine."},{tab:"events",sel:"#er-boatPitch",wrap:".env",title:"Prop pitch",text:"Under Boat setup. Pitch is how far one turn of the prop would push the boat with no slip. More pitch is more top speed and more load, so the engine revs lower and the prop slips more off the line."},{tab:"events",sel:"#er-boatGear",wrap:".env",title:"Lower-unit gear",text:"Under Boat setup. The gear in the lower unit turns engine revs into prop revs. It works against pitch: between them they decide where the engine sits in its rev range down the course."},{tab:"events",sel:"#er-boatTrim",wrap:".env",title:"Trim at the start",text:"Under Boat setup. Trim in (negative) to get over the hump, then out once the hull is on the plane. Too far out and the boat porpoises, walks, or blows over."},{tab:"events",sel:"#runTest",title:"Wait for the green",text:"Enter the drags, wait for the green, then hold for throttle. If the prop blows out off the line, feather it. Trim in for the hump and out once the boat is planing."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the pass",text:"The result shows your time over the course. A lazy start with a strong finish usually means too much pitch for the launch. A quick start that stops pulling means too little. Change one thing and run again."}]},{id:"road",name:"Road test 101",sub:"tyres, circuit, chassis, final drive",preset:"k20a",env:{testType:"road"},steps:[{tab:"events",sel:"#evHead",title:"Your engine in a car",text:"The road test puts your engine into the chassis you pick. It measures 0–100, the quarter mile, 80–120 and top speed on a straight, then runs one flying lap of the circuit and plays it back."},{tab:"events",sel:'#envBox [data-rk="roadTyre"]',up:1,lbl:1,title:"Tyres",text:"Eco, street, sport and semi-slick. The number is the grip, so more of it means a quicker corner and a better launch. Sport is the stock fitment."},{tab:"events",sel:'#envBox [data-rk="roadTrk"]',up:1,lbl:1,title:"Pick a circuit",text:"Coulee Park is short and tight, Prairie Sky Raceway is long with 12 turns, and Grain Exchange is a walled downtown street circuit that rewards torque and brakes. The same car laps differently on each, and each keeps its own best."},{tab:"events",sel:'#envBox [data-rk="roadCh"]',up:1,lbl:1,title:"Pick the chassis",text:"Under Car setup, in Car. A 1,000 kg roadster, a front-drive hatch, a muscle car, a pickup. The note under About says what the engine adds and how the weight balances front to back."},{tab:"events",sel:"#er-suSp",wrap:".envgrid",title:"Setup",text:"Under Car setup, in Corners. Stiffer at one end and that end loses grip first: a stiff front pushes wide, a stiff rear comes round. The diff and brake bias are here too. Tyre pressure is in Tyres, the wing and ride height in Aero. Watch the lap time against stock as you slide them."},{tab:"events",sel:"#er-roadFinal",wrap:".env",title:"Final drive",text:"Under Car setup, in Gears. A shorter ratio pulls harder out of corners. A taller one runs out the straight. The note under About shows where top gear lands against the power peak."},{tab:"events",sel:"#runTest",title:"Roll out",text:"Start the test. The straight-line runs happen first, then the lap. Space skips the lap playback if you only want the numbers."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the lap",text:"The straight-line numbers show whether the engine is strong. The lap shows whether the car can use it. A quick straight with a slow lap points at grip or balance, not power."}]},{id:"hill",name:"Cloudsplitter Peak 101",sub:"thin air, class, tyres, final drive",preset:"4g63",env:{testType:"hill"},steps:[{tab:"events",sel:"#evHead",title:"Up the mountain",text:"Cloudsplitter Peak is a 19.99 km hill climb with 156 turns. It runs from 2,862 m to 4,302 m, so the air gets steadily thinner as you climb and the engine gets weaker."},{tab:"events",sel:"#envBox .evr[data-r=About] .hint",title:"The power you lose",text:"This line shows what the engine makes at the shop, at the start line and on the summit. An atmospheric engine's power follows the air down. Boost holds more of it."},{tab:"events",sel:'#envBox [data-hk="hillCls"]',up:1,lbl:1,title:"Pick a class",text:"Open is a street car on street tyres with no aero. Time Attack adds semi-slicks and a wing. Cloudsplitter Peak Open and Unlimited allow slicks and big aero."},{tab:"events",sel:'#envBox [data-hk="hillTyre"]',up:1,lbl:1,title:"Tyres",text:"The tyres on offer depend on the class. Grip decides how hard you can push through the 156 turns. In You drive, dusty corners want a LIFT."},{tab:"events",sel:'#envBox [data-hk="hillCh"]',up:1,lbl:1,title:"Pick the car",text:"Under Car setup, in Car. A 1,000 kg roadster up to a 2,100 kg pickup, with rear, front or all-wheel drive. The note under About updates with its weight and gearing."},{tab:"events",sel:"#er-hillFinal",wrap:".env",title:"Final drive",text:"Under Car setup, in Gears. A shorter ratio pulls harder out of the many slow corners. A taller one runs out of revs on the fast sections. The note under About shows the speed it is geared for."},{tab:"events",sel:"#runTest",title:"To the line",text:"Start the climb. Auto reads the corner calls for you. In You drive, hold PUSH into grippy corners and LIFT into dusty ones. Too fast is a moment, or a trip through the gravel."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the climb",text:"The result shows your time for the climb. If the engine is weak up high, boost or a shorter gear helps. If you lose time in the corners, look at the tyres, the car and the suspension."}]},{id:"oval",name:"Dirt oval 101",sub:"class, one gear, tyres, grille",preset:"sbc350",env:{testType:"oval"},steps:[{tab:"events",sel:"#evHead",title:"Heat race, then feature",text:"The oval is a heat race and then the feature, on the clay 3/8 mile or the paved half-mile (pick the track first). Clay starts tacky and dries out slick as the laps pile up; pavement grips steadily and rewards gearing, top end and cooling. The rivals' lap times come from the same sim you drive."},{tab:"events",sel:'#envBox [data-ok="ovalCls"]',up:1,lbl:1,title:"Class by cubic inches",text:"Street Stock takes up to 360 ci, Late Model up to 430, and Open has no limit. Your engine's size decides which class it can enter."},{tab:"events",sel:"#er-ovalFinal",wrap:".env",title:"One gear",text:"Under Car setup. The car has no gearbox to speak of: engine speed is road speed times the rear end. The corner exit wants torque, not peak power. A taller ratio trades exit for the straight."},{tab:"events",sel:'#envBox [data-ok="ovalTyre"]',up:1,lbl:1,title:"Tyres and the track",text:"Soft tyres bite early and fade late. Hard ones last and bite less. The track dries out (or greases up) as the laps pile up, so match the tyre to how long the race is."},{tab:"events",sel:'#envBox [data-ok="ovalGrille"]',up:1,lbl:1,title:"Grille",text:"Under Car setup. An open grille cools best but adds drag and clogs with dirt. Taping it up is slippery on the straight, and the engine runs hot."},{tab:"events",sel:"#runTest",title:"Take the green",text:"Hold PUSH to attack and SAVE to cool the engine and the tyres. Space pushes. If the heat is already safe, save the engine for the feature."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the night",text:"The heat sets the feature grid, so a good heat gets you a good start. Watch the lap times fall off as the tyres fade and the track changes. That is when to SAVE."}]},{id:"race24",name:"24 Hours 101",sub:"circuit, engine mode, stints, tyres",preset:"gt3r",env:{testType:"race24",e24Drive:"you"},steps:[{tab:"events",sel:"#evHead",title:"A day and a night",text:"The 24 Hours puts your engine in the road-test car against twenty others in three classes. A full day and night runs in accelerated time. Pace matters, and so does making it to the end."},{tab:"events",sel:'#envBox [data-e24k="e24Trk"]',up:1,lbl:1,title:"Pick a circuit",text:"Coulee Park is a short-course 24. Prairie Sky Raceway is the 24 Hours itself, on a 4.48 km lap."},{tab:"events",sel:'#envBox [data-e24k="e24Mode"]',up:1,lbl:1,title:"Engine mode",text:"Push uses everything the engine has. Race short-shifts at 96% torque. Conserve cruises lean at 92%. Over a whole day, the gentler modes are how an engine lasts."},{tab:"events",sel:'#envBox [data-e24k="e24Stint"]',up:1,lbl:1,title:"Stint length",text:"How long a driver stays out between stops: to the fuel, 45, 60 or 90 minutes. Short stints are light, but every stop costs time in the pits."},{tab:"events",sel:'#envBox [data-e24k="e24Tyre"]',up:1,lbl:1,title:"Tyres",text:"Soft is 3.5% quicker and lasts 170 km. Medium is the base and lasts 270. Hard is 3.5% slower and lasts 420. The longer the stint, the more a hard tyre is worth."},{tab:"events",sel:'#envBox [data-e24k="e24Fuel"]',up:1,lbl:1,title:"Fuel at the stops",text:"Under Strategy. A full tank is 100 L and goes further. Just enough for the stint is lighter, so the car is quicker."},{tab:"events",sel:'#envBox [data-e24k="e24Chg"]',up:1,lbl:1,title:"Tyre changes",text:"Under Strategy. Fresh rubber at every stop, or a double stint that skips the change at every other stop and saves 22 seconds. It pays only if the tyre can last."},{tab:"events",sel:'#envBox [data-e24k="e24Drive"]',up:1,title:"The pit wall",text:"You call it, or hand the strategy to the crew chief. The chief picks the tyres, conserves behind the safety car and when nobody is close, and pushes only when the engine is safe. Tap any choice during the race to take over."},{tab:"events",sel:"#runTest",title:"Take the green",text:"Set the strategy, then start. Watch it at 1× or time-lapse to the next event."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the result",text:"The result ranks the car among the twenty. If it lost places in the night, look at the engine mode and the tyres. If the engine failed, back off the mode."}]},{id:"racenight",name:"Race night 101",sub:"heads-up ladder, the tree, launch, tyres",preset:"ls3",env:{testType:"drag",dragFmt:"elim"},steps:[{tab:"events",sel:"#evHead",title:"Heads-up is the quick car",text:"A race night on the strip. Heads-up eliminations is the simplest form of drag racing: both cars leave on the same green, and the first one to the stripe wins. No dial-in, no breakout. Quick helps, but a slow light throws it away."},{tab:"events",sel:'#envBox [data-ek="dragFmt"]',up:1,lbl:1,title:"Eliminations",text:"Two qualifying passes seed an eight-car ladder: quarter-final, semi, final. The rivals come from your own body class. One of them is the car to beat, and the rest are spread either side of what you run, so the ladder is only as hard as your qualifying number."},{tab:"events",sel:'#envBox [data-ek="tyre"]',up:1,lbl:1,title:"Grip first",text:"Street radial, drag radial or slick. A heads-up round is won in the first sixty feet: a tyre that spins on the launch gives the lane next to you a car length you will not get back."},{tab:"events",sel:"#er-launchRpm",wrap:".env",title:"Launch rpm",text:"Where the clutch lets go. Too high and the tyres spin, too low and the engine bogs off the line. Find the rpm the tyre will take and leave there every round. If it spins anyway, hold the button to lift until the tyres catch, then let go."},{tab:"build",sel:'[data-k="launchCtl"]',up:1,lbl:1,title:"Two-step and transbrake",text:"In the Build tab, under Launch control. A two-step holds the engine at a set rpm on the line so every launch is the same, and a transbrake loads the driveline against the brake. With either fitted, the launch rpm comes from the two-step setting, which you can tune here or in the drag setup."},{tab:"events",sel:'#envBox [data-ek="dragDrive"]',up:2,title:"The tree",text:"Auto stages and leaves on the green with a good, human reaction time, every pass of the night. Drive it yourself and you tap on the green of your own tree. Leave before it and the light is red: an automatic loss, however quick the car is."},{tab:"events",sel:"#runTest",title:"Enter the night",text:"Tap to enter. Qualify, then take each round as it comes. A car in the other lane can break on the line or go red, and so can you. Entry is free in the sandbox; a career night costs an entry fee and pays out by the round."},{tab:"events",sel:"#dynoHint,#verdict",title:"Read the ladder",text:"The slip shows your reaction time and ET against the rival's, and who went through. Lost on a holeshot: your light was slow, so work on the launch. Lost on ET: the car is slow, so it is back to the Build tab. Wins pay cash and rep, and the brands notice race nights."}]},{id:"analysis",name:"Analysis 101",sub:"stress report, telemetry, combos, notes, records",preset:"k20a",env:{testType:"pull"},steps:[{tab:"test",sel:"#rlRun",title:"Pull first",text:"Everything in Analysis reads from the last dyno pull, so arm the dyno and pull. Below the curve, the Stress report lists every check the engine passed or failed: compressor flow, fuel delivery, detonation margin, crown strength, bearing load. Tap a line for the physics behind it."},{tab:"analysis",sel:"#combos",up:1,title:"Material and combo interactions",text:"Parts do not act alone. A forged piston with loose clearance, an aluminium head on an iron block, a long rod on a short stroke: each pairing has a note here on what it gains and what it costs. The count on the heading is how many are active in this build."},{tab:"analysis",sel:"#teleFold",title:"Telemetry",text:"The last pull, line by line: the power band, peak cylinder pressure, piston crown temperature, peak exhaust temperature, crankcase and air box pressure, seizure margin, idle, dry weight and unit cost. When a stress check fails, this is where you see by how much."},{tab:"analysis",sel:"#notes",up:1,title:"Engineer's notes",text:"Plain-language advice from the shop's engineer on this build: what is holding the power back, what will break first, and what one change would do the most. Read these before buying parts."},{tab:"analysis",sel:"#recBox",up:1,title:"Records",text:"Your best dyno numbers and your best runs at every event, kept per class. The trophy room button opens the full list. A new record here is also what the brands and the local paper notice."},{tab:"analysis",sel:"#achFold",title:"Achievements",text:"Milestones across building, racing, team seasons and the career, grouped by area. Each one says what it wants. The ones for the salt, the oval and the road course are the hardest to reach."}]},{id:"swap",name:"Engine swap 101",sub:"pick a car, the fit report, fixes, where it runs",preset:"coyote",env:{testType:"road",swapV:"miata"},steps:[{tab:"build",sel:"#swapAcc",title:"Put the engine in a car",text:"The Swap section fits your engine into a car of your choosing instead of the event's stock car. A five-litre V8 in a Miata is the classic swap, and this lesson starts there."},{tab:"build",sel:"#swapBody",title:"Groups and cars",text:"Cars come in groups: muscle, compact and light, trucks, heavy iron and the oddballs. In the sandbox every car is yours; in the career you buy one, and the car comes with you from engine to engine."},{tab:"build",sel:"#swapBody",title:"The fit report",text:"Length, width, height, mass, radiator and driveline rating of the car against the engine. A red line is a problem: too long for the bay, too heavy on the nose, a driveline that will not take the torque. Each one lists the fix and what it costs, from a tunnel notch to a stronger axle. A swap that does not fit still runs, but badly."},{tab:"build",sel:"#swapBody",title:"What the swap predicts",text:"Below the report: 0 to 100, the quarter mile, top speed and power to weight for this engine in this car, from the same physics as the events. Compare it with the stock event car before you commit money to fixes."},{tab:"events",sel:"#evHead",title:"Where it runs",text:"A swapped car runs the strip and race nights, the salt, the road course, the hill and the 24 Hours. The sled pull and the bog keep their class trucks, and boats stay boats. Pick the road course and run it to see the swap in a result."},{tab:"events",sel:"#runTest",title:"Run it",text:"The result is the swapped car's, and the verdict says if the driveline survived. A broken driveline is the fix report telling you what it already told you."}]},{id:"boost",name:"Turbos and blowers 101",sub:"aspiration, sizing, boost, cooling, fuel",preset:"2jzgte",env:{testType:"pull"},steps:[{tab:"build",sel:'[data-k="asp"]',up:1,lbl:1,title:"Ways to force air in",text:"A single turbo, twin turbos, a Roots blower, a centrifugal, a twin-screw, or a turbo and blower compounded. Turbos run on exhaust energy and spool late; blowers are belt-driven, instant and cost power to turn. This 2JZ runs a pair of parallel turbos."},{tab:"build",sel:'[data-k="turboSize"]',up:1,lbl:1,title:"Sizing",text:"A small turbo spools early and runs out of flow up top; a large one makes the big number and does nothing below 4,000 rpm. The stress report's Compressor flow line tells you when the turbo has run out of map."},{tab:"build",sel:"#r-boost",up:1,lbl:1,title:"Boost",text:"Pressure above atmospheric, in bar. More boost is more air, more power and more heat and cylinder pressure, all at once. Every half bar wants more fuel, a stronger bottom end and a colder charge."},{tab:"build",sel:'[data-k="ic"]',up:1,lbl:1,title:"Cool the charge",text:"Compressed air is hot air. An air-to-air core, a water-to-air core, an ice tank for the strip, a race water-to-air, water-methanol injection, or staged water that also cools the exhaust. A colder charge is denser and further from detonation, so the intercooler decides how much boost the fuel can stand."},{tab:"build",sel:'[data-info="fuel"]',up:1,title:"Fuel and octane",text:"Boost raises cylinder pressure, and pressure is what makes the charge knock. Pump fuel runs out of octane around a bar; E85, race fuel and methanol take more boost before they detonate. The Detonation margin line in the stress report is the number to watch."},{tab:"build",sel:"#r-lambda",up:1,lbl:1,title:"Mixture under boost",text:"Boosted engines run rich at full load, around 0.80 to 0.85 lambda, because the extra fuel cools the chamber. Lean it out for power and the detonation margin goes first, then the pistons."},{tab:"build",sel:'[data-k="injectors"]',up:1,lbl:1,title:"Feed it",text:"Injectors and the pump have to supply the fuel the boost demands. Past about 90% injector duty the engine leans out at the top of the pull, which is where it is hottest. The Fuel delivery line in the stress report says how much is in hand."},{tab:"test",sel:"#rlRun",title:"Pull and read the stress report",text:"Arm the dyno and pull. Then read Compressor flow, Fuel delivery and Detonation margin together: a boosted engine is limited by whichever of the three runs out first."}]},{id:"rotary",name:"Rotaries 101",sub:"rotor, eccentricity, ports, seals, housings",preset:"13b_fc",env:{testType:"pull"},steps:[{tab:"build",sel:"#tag,#rlHead",title:"No pistons",text:"This is a 13B, a two-rotor Wankel. A triangular rotor turns inside a figure-eight housing and each face does intake, compression, power and exhaust in turn. Three power pulses per rotor turn, no valves, and it revs like nothing with pistons."},{tab:"build",sel:"#r-bore",up:1,lbl:1,title:"Rotor width",text:"Where a piston engine has bore and stroke, a rotary has rotor width B and generating radius R. Width is the depth of the housing: wider rotors are more displacement per face and heavier."},{tab:"build",sel:"#r-ecc",up:1,lbl:1,title:"Eccentricity",text:"How far the rotor centre is offset from the shaft. Together with the radius it sets the chamber volume and the shape of the housing. More eccentricity is more displacement and more seal load at the apex."},{tab:"build",sel:'[data-k="rotPort"]',up:1,lbl:1,title:"Porting",text:"Side ports idle and make torque; street and bridge ports open earlier and flow more; a peripheral port is a race engine that barely idles. Porting is the rotary's camshaft."},{tab:"build",sel:'[data-k="apexSeal"]',up:1,lbl:1,title:"Apex seals",text:"The three seals at the rotor tips are the rotary's weak point. Stock three-piece, two-piece, ceramic or billet: harder seals take boost and rpm and cost more, and a broken one takes the housing with it."},{tab:"build",sel:'[data-k="rotHousing"]',up:1,lbl:1,title:"Housing surface",text:"The seals run on the housing's inner surface. Chrome is stock, nikasil is tougher and ceramic is tougher again. Match the housing to the seals and the rpm you plan to use."},{tab:"build",sel:'[data-k="oilMeter"]',up:1,lbl:1,title:"Oil for the seals",text:"The apex seals need oil in the chamber. The stock metering pump, an electronic pump, premix in the fuel, or the pump plus premix. More oil is more seal life and more smoke. The seals scrape round on a film thinner than their own roughness, so they always wear: short oil, a hot housing, knock and high revs each make it quicker."},{tab:"build",sel:"#r-redline",up:1,lbl:1,title:"Redline",text:"No valves to float, so a rotary's limit is seal speed and housing heat. The port timing decides where the power lives; set the redline a little past it."},{tab:"test",sel:"#rlRun",title:"Pull it",text:"Arm the dyno and pull. The curve is flat and the number is low for the displacement, which is normal: a rotary makes its power with rpm. Check the seal and housing lines in the stress report. Apex seal wear gives the hours left in a set of seals and what is using them up."}]},{id:"twostroke",name:"Two-strokes 101",sub:"scavenging, ports, power valve, the pipe",preset:"ktm250sx",env:{testType:"pull"},steps:[{tab:"build",sel:'[data-k="cycle"]',up:1,lbl:1,title:"Every revolution fires",text:"This is a 250 cc motocross single. A two-stroke fires every turn of the crank, with no valves: the piston uncovers ports in the cylinder wall, and the crankcase pumps the next charge in. Twice the firing of a four-stroke from the same displacement, if the ports and the pipe agree."},{tab:"build",sel:'[data-k="scav"]',up:1,lbl:1,title:"Scavenging",text:"How the fresh charge pushes the spent one out. Loop scavenging is the modern norm; cross scavenging is old and simple; uniflow is a diesel's trick with exhaust valves in the head."},{tab:"build",sel:"#r-ePort",up:1,lbl:1,title:"Exhaust port",text:"The exhaust port timing in degrees of crank. A higher port opens earlier and flows more up top, and loses the bottom. This is the two-stroke's cam."},{tab:"build",sel:"#r-tPort",up:1,lbl:1,title:"Transfer ports",text:"The transfers bring the charge up from the crankcase. They open after the exhaust and must close before it, so the two timings work together: transfers too close to the exhaust and the fresh charge goes straight out the pipe."},{tab:"build",sel:'[data-k="pv"]',up:1,lbl:1,title:"Power valve",text:"A valve that lowers the exhaust port at low rpm and raises it at high rpm, so the engine has both a bottom end and a top. Without it, you choose one."},{tab:"build",sel:'[data-k="induct"]',up:1,lbl:1,title:"Induction",text:"Piston-port is the simplest; reeds stop the charge blowing back out of the carburettor; a disc valve times the intake exactly; a blower feeds a big uniflow diesel."},{tab:"build",sel:'[data-k="xpipe"]',up:1,lbl:1,title:"The expansion chamber",text:"A two-stroke's exhaust is part of the engine. The pipe's diverging cone pulls the charge out, and the reflected wave from the converging cone stuffs the escaping charge back in before the port closes. A straight pipe or a muffler gives that up."},{tab:"build",sel:"#r-pipeRpm",up:1,lbl:1,title:"Tune the pipe",text:"The rpm where the pipe's return wave lands on time. Above and below it the pipe works against you, which is why a two-stroke comes on the pipe so suddenly. Tune it near the exhaust port's power peak."},{tab:"build",sel:'[data-k="lube"]',up:1,lbl:1,title:"Oil",text:"No sump: the crankcase is the pump. Premix oil in the fuel at a ratio, or an injection pump that meters it. Lean premix wears the bearings; rich premix smokes and fouls plugs."},{tab:"build",sel:"#r-cr",up:1,lbl:1,title:"Trapped compression",text:"Compression only starts once the exhaust port closes, so the trapped ratio is what the engine sees. It is lower than a four-stroke's number for the same chamber."},{tab:"test",sel:"#rlRun",title:"Pull it",text:"Arm the dyno and pull. Look for the step in the curve where the pipe comes in and how narrow the band above it is. Lowering the exhaust port or retuning the pipe widens it at the cost of the peak."}]}]
let LS=null
const LS_WALK=["#modeBox button","#replayTour","#resetGame","#foreclose [data-restart]","#slots button","#importSave","#exportSave","#bkFileSave","#bkFileLoad","#clSeg button","#clNow","#clGet","#clRestore"].join(",")
function lsEl(e){const t=document.querySelectorAll(e.sel)
let n=[...t].find(e=>e.offsetParent)||t[0]
if(!n)return null
if(e.wrap)n=n.closest(e.wrap)||n
for(let t=0;t<(e.up||0)&&n.parentElement;t++)n=n.parentElement
return n}function lsRect(e){const t=lsEl(e)
if(!t||!t.offsetParent&&getComputedStyle(t).position!=="fixed")return null
let n=t.getBoundingClientRect()
if(e.lbl&&t.previousElementSibling&&t.previousElementSibling.classList.contains("lbl")&&t.previousElementSibling.offsetParent){const e=t.previousElementSibling.getBoundingClientRect()
n={left:Math.min(e.left,n.left),right:Math.max(e.right,n.right),top:e.top,bottom:n.bottom,width:0,height:0}
n.width=n.right-n.left
n.height=n.bottom-n.top}return n.width&&n.height?n:null}function lsPlace(){if(!LS)return
const e=LS.L.steps[LS.i]
if(!e)return
const t=$("app").getBoundingClientRect(),n=$("lesSpot"),a=$("lesBox"),s=tabsTop()-t.top
let o=lsRect(e)
if(o){const n=$("panel").getBoundingClientRect(),a=e.sel==="#dragBtn"||e.sel==="#pullBtn"||!$("panel").contains(lsEl(e))
const i=a?o.top:Math.max(o.top,n.top),r=a?o.bottom:Math.min(o.bottom,t.top+s)
o=r-i>=Math.min(28,o.height*.5)?{left:o.left,width:o.width,top:i,bottom:r,height:r-i}:null}const i=a.offsetHeight||150
if(o){n.style.display=""
n.style.left=o.left-t.left-6+"px"
n.style.top=o.top-t.top-6+"px"
n.style.width=o.width+12+"px"
n.style.height=o.height+12+"px"
const e=o.bottom-t.top+14,r=o.top-t.top-14-i
const l=e+i<s-8?e:r>=8?r:null
if(l!=null){a.style.top=l+"px"
a.style.bottom="auto"}else{a.style.top="auto"
a.style.bottom=t.height-s+10+"px"}}else{n.style.display="none"
a.style.top="auto"
a.style.bottom=t.height-s+10+"px"}deskBox(a,o)}function lsShow(e){if(!LS)return
LS.i=e
const t=LS.L,n=t.steps[e]
if(!n){lsEnd(false)
return}glPopClose()
if((n.tab==="test"||n.tab==="events")&&S.env.testType!==t.env.testType&&!testing)pickTest(t.env.testType)
if(n.tab==="events"&&trackEvt(S.env.testType))evhubSet(evCur())
if(curTab!==n.tab)showTab(n.tab)
accReveal(document.querySelector(n.sel))
anaReveal(document.querySelector(n.sel))
if(n.sel.startsWith("#swap")&&typeof swapRender==="function")swapRender()
const a=e===t.steps.length-1
$("lesStep").textContent=`${t.name} · ${e+1} of ${t.steps.length}`
$("lesTitle").textContent=n.title
$("lesText").textContent=n.text
$("lesSkip").style.display=a?"none":""
$("lesKeep").style.display=a?"":"none"
$("lesNext").textContent=a?"Back to my engine":"Next"
glScan($("lesText"))
const s=lsEl(n)||document.querySelector(n.sel)
if(s&&$("panel").contains(s)&&n.sel.charAt(0)!=="."){setTimeout(()=>{if(!LS||LS.i!==e)return
const t=$("panel").getBoundingClientRect(),a=lsRect(n)||s.getBoundingClientRect()
$("panel").scrollTop+=a.top-t.top-t.height*.32
lsPlace()
setTimeout(lsPlace,380)
setTimeout(lsPlace,700)},60)}requestAnimationFrame(()=>requestAnimationFrame(lsPlace))}function lsAsk(e){const t=LESSONS.find(t=>t.id===e)
if(!t||LS)return
const n=career()
$("sheetTitle").textContent=t.name
$("sheetBody").innerHTML=`<p class="hint" style="margin-top:0">${t.name} runs in the test cell on a scratch engine${n?", so you will switch out of Career for a few minutes. Your shop, cash and team are not touched":""}. Your current build is saved first and put back when you finish or skip${n?" and you return to Career":""}. You can also keep the lesson's engine at the end.</p><div class="row" style="margin-top:12px"><button class="btn sm ghost" id="lesCancel" style="flex:1">Not now</button><button class="btn pri" id="lesGo" style="flex:2">Start ${t.name}</button></div>`
$("sheet").classList.add("on")
$("scrim").classList.add("on")
$("lesCancel").addEventListener("click",closeSheet)
$("lesGo").addEventListener("click",()=>{closeSheet()
lsStart(e)})}function lsMenu(){$("sheetTitle").textContent="Lessons"
$("sheetBody").innerHTML=`<p class="hint" style="margin-top:0">Short guided tours of the real controls. Each runs on a scratch engine and puts your own build back when it ends. Skip any time.</p>`+LESSONS.map(e=>`<div class="opt les"><div class="lsx"><div class="oh"><b>${e.name}</b><span class="tag">${e.steps.length} steps</span></div><p>${e.sub}</p></div><button class="btn sm pri" data-les="${e.id}">${S.lessonsDone&&S.lessonsDone[e.id]?"Replay":"Start"}</button></div>`).join("")
$("sheet").classList.add("on")
$("scrim").classList.add("on")}function lsStart(e){if(LS||typeof ff!=="undefined"&&ff)return
if(typeof dy!=="undefined"&&dy&&!dyLeave(true))return
if(testing){toast("Let the dyno finish first")
return}const t=LESSONS.find(t=>t.id===e),n=PRESETS.find(e=>e.id===t.preset)
if(!t||!n)return
closeSheet()
if(tourStep>=0){tourStep=-1
$("tour").hidden=true}if($("intro").style.display!=="none"){$("intro").style.display="none"
introStage(false,true)}LS={L:t,i:0,to:S.mode||"sandbox",back:{picks:[S.evPick,S.testPick],evTab:S.evTab,advSec:S.advSec,cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name,last:S.last,tab:curTab,idle:run.idle,sound:S.sound,tabs:Object.assign({},tabScroll,{[curTab]:$("panel").scrollTop})}}
tabScroll.build=0
S.cfg=Object.assign({},SIM.DEFAULT_CFG,n.cfg,t.cfg||{})
S.env=Object.assign({},SIM.DEFAULT_ENV,t.env)
S.profileId=n.soundProfile
S.name=n.name
S.last=null
curTab="build"
resetBase()
if(S.mode!=="sandbox"){S.mode="sandbox"
boot()}else{afterCfgChange(true)
hud()
showTab("build")}$("les").hidden=false
lsShow(0)}function lsEnd(e){if(!LS)return
if(testing){toast("Let the dyno finish first")
return}const t=LS
LS=null
$("les").hidden=true
const n=t.back
if(t.i>=t.L.steps.length-1){S.lessonsDone=Object.assign({},S.lessonsDone,{[t.L.id]:true})}const a={cfg:S.cfg,env:S.env,profileId:S.profileId,name:S.name}
run.idle=n.idle
$("idleBtn").classList.toggle("on",run.idle)
if(n.picks){S.evPick=n.picks[0]
S.testPick=n.picks[1]}if(!e){S.evTab=n.evTab
S.advSec=n.advSec}Object.assign(S,e?{cfg:a.cfg,env:a.env,profileId:a.profileId,name:a.name,last:null}:{cfg:n.cfg,env:n.env,profileId:n.profileId,name:n.name,last:n.last},{mode:t.to})
curTab=e?"build":n.tab
let s=e?"Kept the lesson engine":"Your build is back"
if(career()&&presetLocked(S.cfg)){S.cfg=n.cfg
S.env=n.env
S.profileId=n.profileId
S.name=n.name
S.last=n.last
s=e?"Career bay can't fit that engine yet. Your own build is back":s
e=false
curTab=n.tab}if(S.sound!==n.sound){S.sound=n.sound
$("sndBtn").classList.toggle("on",S.sound)
if(!S.sound)ENGINE_SOUND.stop()}resetBase()
save()
boot()
if(!e){Object.assign(tabScroll,n.tabs)
$("panel").scrollTop=n.tabs[curTab]||0}toast(s)}function lsSafeSave(){if(LS)save()}$("lesNext").addEventListener("click",()=>{if(!LS)return
if(LS.i>=LS.L.steps.length-1)lsEnd(false)
else lsShow(LS.i+1)})
$("lesSkip").addEventListener("click",()=>lsEnd(false))
$("lesKeep").addEventListener("click",()=>lsEnd(true))
$("sheetBody").addEventListener("click",e=>{const t=e.target.closest("[data-les]")
if(t)lsAsk(t.dataset.les)});[$("panel"),$("setPane")].forEach(e=>e.addEventListener("click",e=>{if(!LS)return
const t=e.target.closest(LS_WALK)
if(!t)return
if(testing){e.stopPropagation()
toast("Let the dyno finish first")
return}lsEnd(false)},true))
document.addEventListener("visibilitychange",()=>{if(document.hidden)lsSafeSave()})
window.addEventListener("pagehide",lsSafeSave)
window.addEventListener("resize",()=>{if(LS)lsPlace()})
$("panel").addEventListener("scroll",()=>{if(LS)lsPlace()},{passive:true})
const TM={res:null}
function tmapCard(e){const t=$("tmapSec")
if(!t)return
const n=!!(e&&e.cmp&&e.cmp.x.length>1)
t.hidden=!n
TM.res=n?e:null
if(!n)return
tmapDraw($("tmapCv"),e)
$("tmapTxt").innerHTML=tmapSay(e)}function tmapSay(e){const t=e.cmp,n=dsNear(e.rpms,e.peakHpRpm),a=[],s=t.compound?Math.sqrt:e=>e
a.push(`At peak power the ${t.units>1?"turbos move":"wheel moves"} <b>${Math.round(t.x[n]*t.flow)} lb/min</b> at <b>${s(t.pr[n]).toFixed(1)} to 1</b>${t.compound?" a stage":`, ${Math.round(t.eta[n]*100)}% efficient`}.`)
if(t.util>1)a.push("It asks for more air than the wheel can pass, so the boost sags and the charge comes out hot. A bigger wheel fixes it.")
else if(t.util>.9)a.push("That is close to choke: there is little left in this wheel.")
if(t.surgeTo>1500)a.push(`Until <b>${t.surgeTo.toLocaleString()} rpm</b> the line runs up against surge, where the engine can't swallow enough air to hold the boost you asked for. A smaller wheel, or less boost, brings it in sooner.`)
if(t.util<=.9&&t.surgeTo<=1500&&!t.compound)a.push("The line stays between surge and choke the whole way: the wheel fits the engine.")
if(t.compound)a.push("The small turbo carries the low revs, so the pair stays out of surge.")
return a.join(" ")}function tmapDraw(e,t){const n=anaCv(e)
if(!n)return
const{x:a,W:s,H:o,INK:i,OR2:r,GRID:l,PNL:d}=n
const h=t.cmp,c=h.compound?Math.sqrt:e=>e,p=h.pr.map(c),u=Math.max(2.4,Math.max(...p)*1.18),f=Math.max(1.08,Math.max(...h.x)*1.06)
const g=34,m=10,b=12,v=34,k=s-g-m,w=o-b-v,y=e=>g+e/f*k,S=e=>b+w-(e-1)/(u-1)*w
const T=3
for(let e=b;e<b+w;e+=T){const t=1+(b+w-e-T/2)/w*(u-1),n=SIM.cmpSurge(t,h.sk),s=SIM.cmpChoke(t),o=y(n),i=Math.min(g+k,y(s))
for(let n=o;n<i;n+=T){const s=SIM.cmpEta((n+T/2-g)/k*f,t,h.sk)
a.fillStyle=s>.745?"rgba(79,193,176,.42)":s>.71?"rgba(79,193,176,.27)":s>.66?"rgba(79,193,176,.15)":"rgba(79,193,176,.07)"
a.fillRect(n,e,Math.min(T,i-n),Math.min(T,b+w-e))}}a.font="500 12px 'Barlow',sans-serif"
a.textBaseline="middle"
a.lineWidth=1
a.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--dim").trim()||"#9a9791"
a.strokeStyle=l
const R=u>5?2:u>2.9?1:.5
for(let e=1;e<=u;e+=R){a.beginPath()
a.moveTo(g,S(e))
a.lineTo(g+k,S(e))
a.stroke()
a.textAlign="right"
a.fillText(e.toFixed(R<1?1:0),g-5,S(e))}const E=h.flow*f,x=[5,10,20,25,50,100].find(e=>E/e<=7)||200
for(let e=0;e<=E;e+=x){const t=y(e/h.flow)
a.beginPath()
a.moveTo(t,b)
a.lineTo(t,b+w)
a.stroke()
a.textAlign="center"
a.fillText(e,t,b+w+10)}a.textAlign="right"
a.fillText("air, lb/min",g+k,o-7)
a.textAlign="left"
a.fillText("pressure ratio up the side",g,o-7)
const $=(e,t)=>{a.strokeStyle=t
a.lineWidth=1.6
a.beginPath()
for(let t=0;t<=40;t++){const n=1+(u-1)*t/40
t?a.lineTo(y(e(n)),S(n)):a.moveTo(y(e(n)),S(n))}a.stroke()}
a.save()
a.beginPath()
a.rect(g,b,k,w)
a.clip()
$(e=>SIM.cmpSurge(e,h.sk),"#ee5a5e")
$(SIM.cmpChoke,"#e2b24a")
a.strokeStyle="#f26a1b"
a.lineWidth=2.6
a.lineJoin="round"
a.beginPath()
p.forEach((e,t)=>t?a.lineTo(y(h.x[t]),S(e)):a.moveTo(y(h.x[t]),S(e)))
a.stroke()
a.restore()
const C=(e,t,n,s,o)=>{a.textAlign=o
a.lineWidth=3.5
a.strokeStyle=d
a.strokeText(e,t,n)
a.fillStyle=s
a.fillText(e,t,n)}
const L=1+(u-1)*.9
C("surge",Math.max(g+34,y(SIM.cmpSurge(L,h.sk))-6),S(L),"#ee5a5e","right")
C("choke",Math.min(g+k-2,y(SIM.cmpChoke(L))-6),S(1+(u-1)*.1),"#e2b24a","right")
const M=t.rpms,P=M[M.length-1]>5e3?2e3:1e3
for(let e=0;e<M.length;e++){const n=M[e]===t.peakHpRpm
if(M[e]%P&&!n)continue
a.fillStyle=n?r:i
a.beginPath()
a.arc(y(h.x[e]),S(p[e]),n?4.5:3,0,7)
a.fill()
if(n||Math.abs(M[e]-t.peakHpRpm)>P*.4)C((M[e]/1e3).toFixed(M[e]%1e3?1:0)+"k",y(h.x[e])+(n?0:7),S(p[e])+(n?-12:9),n?r:i,n?"center":"left")}}window.addEventListener("resize",()=>{if(curTab==="analysis"&&TM.res)tmapDraw($("tmapCv"),TM.res)})
const CY={rpm:4e3,view:"deg",tr:null,t:0}
function cylTrace(e,t,n){if(!t||!t.ignCurve||!t.ignCurve.length)return null
const a=dsNear(t.rpms,n)
if(CY.tr&&CY.res===t&&CY.i===a)return CY.tr
try{CY.tr=SIM.cycleTrace(e,t,t.rpms[a])
CY.res=t
CY.i=a}catch(e){console.error("[cylinder]",e)
CY.tr=null}return CY.tr}const cylDeg=e=>{const t=Math.round(Math.abs(e))
return t+"° "+(e<0?"before":"after")+" top"}
function anaCv(e){const t=e.clientWidth,n=e.clientHeight,a=Math.min(devicePixelRatio,2),s=Math.round(t*a),o=Math.round(n*a)
if(!t||!n)return null
if(e.width!==s||e.height!==o){e.width=s
e.height=o}const i=e.getContext("2d"),r=getComputedStyle(e),l=(e,t)=>r.getPropertyValue(e).trim()||t
i.setTransform(a,0,0,a,0,0)
i.clearRect(0,0,t,n)
return{x:i,W:t,H:n,INK:l("--ink","#edeae1"),OR2:l("--orange2","#ff8f4d"),GRID:l("--grid","rgba(255,255,255,.07)"),PNL:l("--panel","#1b1f23")}}function cylDraw(e,t,n,a){const s=anaCv(e)
if(!s||!t)return
const{x:o,W:i,H:r,INK:l,OR2:d,GRID:h}=s,c=l.startsWith("#1")?"rgba(19,21,25,.55)":"rgba(237,234,225,.55)"
const p=34,u=10,f=12,g=22,m=i-p-u,b=r-f-g,v=n==="pv",k=t.deg[t.deg.length-1]>200
const w=axisTop(Math.max(a||0,t.peak,t.ghost?t.ghost.peak:0)),y=k?-150:-100,S=k?210:140
const T=v?e=>p+e/1.02*m:e=>p+(e-y)/(S-y)*m,R=e=>f+b-e/w*b
o.font="500 12px 'Barlow',sans-serif"
o.textBaseline="middle"
o.lineWidth=1
o.strokeStyle=h
o.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--dim").trim()||"#9a9791"
for(let e=0;e<=4;e++){const t=f+b*e/4
o.beginPath()
o.moveTo(p,t)
o.lineTo(p+m,t)
o.stroke()
if(b>90||e%2===0){o.textAlign="right"
o.fillText(Math.round(w*(1-e/4)),p-5,t)}}if(v){o.textAlign="left"
o.fillText("piston at the top",p,r-9)
o.textAlign="right"
o.fillText("at the bottom",p+m,r-9)}else for(let e=Math.ceil(y/(k?60:30))*(k?60:30);e<=S;e+=k?60:30){o.strokeStyle=e?h:c
o.beginPath()
o.moveTo(T(e),f)
o.lineTo(T(e),f+b)
o.stroke()
o.textAlign="center"
o.fillText(e?(e>0?"+":"−")+Math.abs(e)+"°":"top",T(e),r-9)}o.save()
o.beginPath()
o.rect(p,f-6,m,b+6)
o.clip()
const E=(e,t)=>{o.beginPath()
for(let t=0;t<e.bar.length;t++){const n=T(v?e.vol[t]:e.deg[t]),a=R(e.bar[t])
t?o.lineTo(n,a):o.moveTo(n,a)}if(t)t()}
o.lineJoin="round"
if(!v){const e=t.burnt.findIndex(e=>e>.02),n=t.burnt.findIndex(e=>e>.98),a=n<0?t.deg.length-1:n
if(e>=0){o.fillStyle="rgba(242,106,27,.16)"
o.beginPath()
o.moveTo(T(t.deg[e]),R(0))
for(let n=e;n<=a;n++)o.lineTo(T(t.deg[n]),R(t.bar[n]))
o.lineTo(T(t.deg[a]),R(0))
o.fill()}}else E(t,()=>{o.closePath()
o.fillStyle="rgba(242,106,27,.16)"
o.fill()})
if(t.ghost){o.setLineDash([4,4])
o.strokeStyle=c
o.lineWidth=1.5
E(t.ghost,()=>o.stroke())
o.setLineDash([])}o.strokeStyle="#f26a1b"
o.lineWidth=2.4
E(t,()=>o.stroke())
const x=(e,t,n,a)=>{let s=0
while(s<e.deg.length-1&&e.deg[s]<t)s++
o.fillStyle=n
o.beginPath()
o.arc(T(v?e.vol[s]:e.deg[s]),R(e.bar[s]),a,0,7)
o.fill()
return[T(v?e.vol[s]:e.deg[s]),R(e.bar[s])]}
if(t.knockAt!=null)x(t.ghost,t.knockAt,"#ee5a5e",4.5)
const[$,C]=x(t,t.at,d,3.6)
o.restore()
o.font="700 13px 'Chakra Petch','Arial Narrow',sans-serif"
o.fillStyle=d
o.textAlign="left"
o.fillText(Math.round(t.peak)+" bar",Math.min($+9,p+m-54),Math.max(f+4,C-7))}function cylMini(e,t){const n=$("cylwrap")
if(!n)return
const a=curves.cyl&&!!e&&!!e.ignCurve&&!trackEvt(S.env.testType)
if(n.hidden===a)n.hidden=!a
if(!a)return
const s=t!=null,o=performance.now()
if(s&&t<e.rpms.length&&o-CY.t<50&&o>=CY.t)return
CY.t=o
const i=S.last&&S.last.res===e?S.last.cfg:S.cfg,r=s?e.rpms[Math.max(0,Math.min(e.rpms.length,t)-1)]:DS.rpm!=null?DS.rpm:e.peakTqRpm
const l=cylTrace(i,e,r)
cylDraw($("cylMini"),l,"deg",Math.max(...e.pmaxCurve))
$("cylCap").textContent=l?`${l.rpm.toLocaleString()} rpm: ${Math.round(l.peak)} bar, ${cylDeg(l.at)}${l.retard>.3?`, spark pulled ${l.retard.toFixed(1)}°`:""}`:""}function cylSay(e,t,n){const a=t.diesel,s=[],o=isRot(e)
s.push(`Peak <b>${Math.round(n.peak)} bar</b> at <b>${cylDeg(n.at)}</b>, half the charge burnt by ${cylDeg(n.ca50)}.`)
if(n.ghostWhy==="asked")s.push(`The knock sensor is pulling <b>${n.retard.toFixed(1)}°</b> here. The dashed line is the spark you asked for${n.knockAt!=null?`; the red dot, ${cylDeg(n.knockAt)}, is where the last of the charge would light by itself`:""}.`)
else if(n.ghostWhy==="best"){const e=n.peak-n.ghost.peak,t=Math.round(Math.abs(e))
s.push(n.ign>0?`The spark is ${n.ign.toFixed(1)}° early, so the pressure lands sooner and <b>${t} bar</b> higher than at best timing (dashed), for no more torque.`:`The burn is ${(-n.ign).toFixed(1)}° late against best timing (dashed): <b>${t} bar</b> easier on the parts, more heat out the exhaust.`)}else s.push(a?"A diesel burns as it injects, so the pressure climbs off the compression and holds.":"The spark is at best timing: the pressure peaks just after the piston turns, when it can push the crank hardest.")
if(!a){const e=t.knockCurve,a=o?-1:e.reduce((n,a,s)=>t.rpms[s]>=2e3&&(n<0||a<e[n])?s:n,-1),i=e[dsNear(t.rpms,n.rpm)]
s.push(`Knock margin here ${i>=0?"+":"−"}${Math.abs(i).toFixed(1)} octane${a>=0&&t.rpms[a]!==n.rpm?`, tightest at ${t.rpms[a].toLocaleString()} rpm (${e[a]>=0?"+":"−"}${Math.abs(e[a]).toFixed(1)})`:""}.`)}return s.join(" ")}function cylCard(e,t){const n=$("cylSec")
if(!n)return
const a=!!(t&&t.ignCurve&&t.ignCurve.length>1)
n.hidden=!a
if(!a)return
const s=t.rpms,o=$("cylRpm")
o.min=s[0]
o.max=s[s.length-1]
CY.cfg=e
CY.card=t
if(!CY.set||CY.rpm>s[s.length-1])CY.rpm=t.peakTqRpm
o.value=CY.rpm
cylCardDraw()}function cylCardDraw(){const e=CY.card
if(!e)return
const t=cylTrace(CY.cfg,e,CY.rpm)
$("v-cylrpm").textContent=(t?t.rpm:CY.rpm).toLocaleString()+" rpm"
document.querySelectorAll("#cylView button").forEach(e=>e.classList.toggle("on",e.dataset.cyv===CY.view))
cylDraw($("cylBig"),t,CY.view,Math.max(...e.pmaxCurve))
$("cylTxt").innerHTML=t?cylSay(CY.cfg,e,t):""}$("cylRpm").addEventListener("input",e=>{CY.rpm=+e.target.value
CY.set=true
cylCardDraw()})
$("cylView").addEventListener("click",e=>{const t=e.target.closest("[data-cyv]")
if(t){CY.view=t.dataset.cyv
cylCardDraw()}})
$("cylSec").addEventListener("click",e=>{const t=e.target.closest("[data-cyr]")
if(!t||!CY.card)return
const n=CY.card.rpms
CY.rpm=clamp(CY.rpm+ +t.dataset.cyr*100,n[0],n[n.length-1])
CY.set=true
$("cylRpm").value=CY.rpm
cylCardDraw()})
window.addEventListener("resize",()=>{if(curTab==="analysis")cylCardDraw()})
if(curTab==="analysis")renderAnalysis()
else if(curTab==="test")chartRedraw()
const RUNS_KEY="pew2-runs",RUNS_MAX=30,RUNS_SHOW=4
const RG={d:null,all:false,pin:null}
const RUN_ENV={ambientC:["Air"," °C"],altitudeM:["Altitude"," m"],coolantC:["Coolant"," °C"],oilC:["Oil"," °C"],humidity:["Humidity","%"]}
function rlogReads(e){const t=e=>Array.isArray(e)&&e.length>1&&e.every(Number.isFinite)
try{if(!e||![e.n,e.at,e.hp,e.nm,e.rel,e.d].every(Number.isFinite)||!t(e.r)||!t(e.p)||!t(e.q)||e.p.length!==e.r.length||e.q.length!==e.r.length)return false
if(!e.env||typeof e.env!=="object"||!Array.isArray(e.w)||!e.w.every(e=>typeof e==="string")||![e.shown,e.out].every(e=>typeof e==="string"))return false
if(!Number.isFinite(e.from)||e.name!=null&&typeof e.name!=="string"||!Object.keys(RUN_ENV).every(t=>Number.isFinite(e.env[t])))return false
cfgHash(e.cfg)
bhFromBase(e)
presetLocked(e.cfg)
rlogWords(e,{cfg:SIM.DEFAULT_CFG,env:SIM.DEFAULT_ENV})
return true}catch(e){return false}}function rlogRead(){let e=null
try{e=JSON.parse(localStorage.getItem(RUNS_KEY)||"null")}catch(e){}const t=e&&e.v===1&&Array.isArray(e.l)?cleanText(e.l).filter(rlogReads).slice(0,RUNS_MAX):[]
return RG.d={n:Math.max(0,...t.map(e=>e.n)),l:t}}const rlogAll=()=>(RG.d||rlogRead()).l
const rlogEnvKeys=(e,t)=>Object.keys(RUN_ENV).filter(n=>+e[n]!==+t[n])
const rlogNum=e=>(+e).toLocaleString("en-CA")
function rlogWords(e,t){const n=bhEach(e.cfg,t.cfg),a=bhKeys(e.cfg,t.cfg)
if(a.includes("map"))n.push("Tune map")
else if(a.length&&!n.length)n.push("Tune")
return n.concat(rlogEnvKeys(e.env,t.env).map(n=>`${RUN_ENV[n][0]} ${rlogNum(e.env[n])} to ${rlogNum(t.env[n])}${RUN_ENV[n][1]}`))}function rlogOut(e,t){const n=e.testType,a=n==="endurance"&&t.endurance,s=n==="overrev"&&t.overrev
const o=a&&a.failedAtHour!=null?`Endurance: failed at ${a.failedAtHour} h`:s&&!s.survived?"Over-rev: broke":t.fails.length?"Broke: "+t.fails[0]:""
return{bad:!!o,out:o||(a?`Endurance: survived ${e.hours} h`:s?"Over-rev: survived":"")}}function rlogAdd(e,t,n){if(benchLent())return
const a=rlogRead(),s=cfgHash(e)===cfgHash(S.cfg),o=e=>e.map(e=>Math.round(e*10)/10)
const i={n:a.n+1,at:Date.now(),t:t.testType,cfg:JSON.parse(JSON.stringify(e)),env:{},name:s?S.name:null,prof:s?S.profileId:null,shown:s?engineName():cfgLbl(e),hp:n.peakHp,nm:n.peakTq,rel:n.rel,...rlogOut(t,n),r:n.rpms.slice(),p:o(n.power),q:o(n.torque),w:[],from:0,d:0}
for(const e in RUN_ENV)i.env[e]=+t[e]
const r=e=>bhKeys(e.cfg,i.cfg).length+rlogEnvKeys(e.env,i.env).length
let l=null,d=Infinity
for(const e of a.l)if(!bhSwap(e,i)&&r(e)<d){l=e
d=r(e)}if(l){i.w=rlogWords(l,i)
i.from=l.n
i.d=i.hp-l.hp}const h=a.l[0]
if(h&&h===l&&!d&&h.t===i.t&&h.out===i.out&&Math.abs(i.d)<.5){h.at=i.at}else{a.n=i.n
a.l.unshift(i)
a.l.length=Math.min(a.l.length,RUNS_MAX)}try{localStorage.setItem(RUNS_KEY,JSON.stringify({v:1,l:a.l}))}catch(e){}}const rlogOn=e=>!!(curves.base&&S.base&&S.base.res&&S.base.res.run===e.n&&S.base.res.peakHp===e.hp)
function rlogRow(e,t,n){const a=rlogOn(e),s=cfgHash(e.cfg)===cfgHash(S.cfg),o=career()&&presetLocked(e.cfg)
const i=e.from&&n[t+1]&&e.from!==n[t+1].n?` from run ${e.from}`:""
const r=!e.from?e.shown:!e.w.length?`Same engine as run ${e.from}`:e.w.length>2?`${e.w.length} changes${i}`:e.w.join(", ")+i
const l=[e.bad?`<i>${esc(e.out)}</i>`:esc(e.out),e.rel>0?`rel ${Math.round(e.rel)}`:"",`${rlogNum(Math.round(e.nm))} Nm`].filter(Boolean).join(" · ")
const d=Math.round(e.d),h=rlogEnvKeys(e.env,SIM.DEFAULT_ENV)
const c=!a?"":`<div class="rgmore"><canvas id="runCv" aria-hidden="true"></canvas>${e.w.length>2?`<ul>${e.w.map(e=>`<li>${esc(e)}</li>`).join("")}</ul>`:""}<p>${!s&&lastForChart()?"Dashed is this run, solid is the engine on the stand.<br>":""}${esc([e.from?e.shown:bhFromBase(e)===""?"Base engine":"",...h.map(t=>`${RUN_ENV[t][0].toLowerCase()} ${rlogNum(e.env[t])}${RUN_ENV[t][1]}`),clAgo(e.at)].filter(Boolean).join(" · "))}</p>`+(s?'<span class="tag on">On the stand</span>':`<button class="btn sm${o?" lkb":""}" data-runload="${e.n}">${o?`Needs ${esc(o)}`:"Load this build"}</button>`)+"</div>"
return`<div class="rgr${a?" on":""}"><button class="rgh" data-run="${e.n}" aria-expanded="${a}"><span class="rgn">${e.n}</span><span class="rgw"><b>${esc(r)}</b><small>${l}</small></span>`+`<span class="rgp"><b>${rlogNum(Math.round(e.hp))} hp</b>${e.from?`<small class="${d>0?"up":d<0?"dn":""}">${d>0?"+":d<0?"−":"±"}${rlogNum(Math.abs(d))} hp</small>`:""}</span></button>${c}</div>`}function rlogPaint(){const e=$("runLog"),t=rlogAll()
e.hidden=!t.length||benchLent()||trackEvt(S.env.testType)
if(e.hidden)return
const n=RG.all?t.length:Math.max(RUNS_SHOW,t.findIndex(rlogOn)+1)
$("runRows").innerHTML=t.slice(0,n).map((e,n)=>rlogRow(e,n,t)).join("")+(t.length>n||RG.all&&t.length>RUNS_SHOW?`<button class="btn sm ghost" id="runMore">${RG.all?"Show fewer":`Show all ${t.length}`}</button>`:"")
if($("runCv")&&!testing)drawChart(lastForChart(),null,$("runCv"))}function rlogTap(e){if(testing){toast("Let the run finish first")
return}if(rlogOn(e)){S.base=RG.pin
RG.pin=null
curves.base=!!S.base}else{if(S.base&&!(S.base.res&&S.base.res.run))RG.pin=S.base
S.base={cfg:e.cfg,env:Object.assign({testType:e.t},e.env),label:"run "+e.n,res:{run:e.n,rpms:e.r,power:e.p,torque:e.q,peakHp:e.hp,peakTq:e.nm,rel:e.rel}}
curves.base=true}$("baseChip").classList.toggle("on",curves.base)
save()
renderTest()
const t=$("runRows").querySelector(`[data-run="${e.n}"]`)
if(t)t.focus({preventScroll:true})}$("runRows").addEventListener("click",e=>{const t=e.target.closest("button")
if(!t)return
if(t.id==="runMore"){RG.all=!RG.all
rlogPaint()
return}const n=rlogAll().find(e=>e.n===+(t.dataset.run||t.dataset.runload))
if(!n)return
if(t.dataset.run){rlogTap(n)
return}benchLoad(n,`The build from run ${n.n} is on the stand.`)})
$("curveChips").addEventListener("click",()=>rlogPaint())
window.__pewLate=1
//# sourceURL=app-late.js
