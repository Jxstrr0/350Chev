/*pew-simlate 1.76.240.0*/
const dtShiftK=t=>drivetrain(t).shift/DRIVETRAIN.stock.shift,dtEtaK=t=>drivetrain(t).eta/DRIVETRAIN.stock.eta
const dtStress=(t,e,a)=>{if(e<=1.3)return false
t.dtO=Math.max(t.dtO||0,e)
t.dtS=(t.dtS||0)+(e-1.3)*a
return t.dtS>.12}
const DRAG_MARKS=[[18.288,"60 ft"],[100.584,"330 ft"],[201.168,"1/8 mi"],[304.8,"1000 ft"],[402.336,"1/4 mi"]]
const BURN_BOX_X=-8
function dragRun(t,e){const a=Object.assign({mass:1400,rearBias:.55,wheelbase:2.7,cgH:.5,tyre:"street",tyreDia:27,gears:4,first:2.9,top:1,final:3.7,launchRpm:3500,shiftRpm:0,auto:true,redline:7e3,idle:900,body:"street",chute:false,launchCtl:"none",twoStepRpm:0,launchRetard:0,transBrake:"none",burnout:false,tyreTemp:0,soakC:0,noFail:false},e||{})
const n=(TYRES[a.tyre]||TYRES.street).psi||16,o=a.tyrePsi>0?clamp((a.tyrePsi-n)/n,-.6,.6):0
const r=a.shocks==="soft"?1:a.shocks==="firm"?-1:0,i=1+.035*o
const s=o<0?Math.min(.07,-o*.25):-o*.18,l=clamp((-o-.25)/.25,0,1)
const h=t=>(1+s)*(1+.05*r*Math.exp(-t/.9)),c=t=>1+.22*r*Math.exp(-t/1.2)
const u=t.rpms,p=t.torque,d=u.length
const f=(t,e)=>{if(e<=u[0])return t[0]
if(e>=u[d-1])return t[d-1]
let a=1
while(u[a]<e)a++
const n=(e-u[a-1])/(u[a]-u[a-1])
return t[a-1]+n*(t[a]-t[a-1])}
const m=t=>{if(t<=u[0])return p[0]*Math.max(.3,t/u[0])
if(t>=u[d-1])return p[d-1]
let e=1
while(u[e]<t)e++
const a=(t-u[e-1])/(u[e]-u[e-1])
return p[e-1]+a*(p[e]-p[e-1])}
const g=gearRatios(a)
const M=drivetrain(a.dtId),b=a.shiftTime>0?+a.shiftTime:M.shift
const k=a.tyreDia*.0254/2*i,x=9.81,w=a.eta>0?+a.eta:M.eta,T=TYRES[a.tyre]||TYRES.street
let v=T.mu
if(e&&e.body&&!(e.wheelbase>0))a.wheelbase=(AERO[e.body]||AERO.street).wb
if(e&&e.body&&!(e.cgH>0)&&AERO[e.body]&&AERO[e.body].cgH)a.cgH=AERO[e.body].cgH
const y=clamp(+a.rideH||0,-60,100)
if(y)a.cgH=clamp(a.cgH+y/1e3,.2,.9)
const A=t.peakTq,F=A*1.8
const S=DRAG_SPIN.eng0+DRAG_SPIN.engL*((t.VdEq||t.Vd)/1e3),R=DRAG_SPIN.wheel*Math.pow(a.tyreDia/27,4)
const L=(a.drive==="awd"?4:2)*R,P=a.mass+(a.drive==="awd"?0:2*DRAG_SPIN.wheel*(a.body==="street"||a.drive==="fwd"?1:.45))/(k*k)
const _=T.slip||TYRES.street.slip
const C=t=>{const e=t/_.at
if(e<=1)return e*(2-e)
const a=(t-_.at)/_.fall
return _.gone+(1-_.gone)/(1+a*a)}
const E=AERO[a.body]||AERO.street,O=(a.cdA>0?a.cdA:E.cdA)*(1+.002*y),$=E.bite,D=.014,I=1.2,K=a.redline*1.02,H=a.shiftRpm||a.redline-200
const q=OPT.launchCtl[a.launchCtl]?a.launchCtl:"none",G=OPT.transBrake[a.transBrake]?a.transBrake:"none"
const N=q!=="none",B=q==="two_step_retard",V=G==="trans_brake",W=G==="line_lock"
const U=B?clamp(+a.launchRetard||0,0,35):0
const j=N&&a.twoStepRpm>0?Math.min(a.redline,a.twoStepRpm):a.launchRpm,Y=.96
const z=t.als&&t.als!=="off"&&OPT.als[t.als]&&t.aspKind==="turbo"?OPT.als[t.als]:null
const X=z?Math.max(2200,.35*a.redline):0
const Q=N||V||!!z
const J=a.n2o&&t.nitrous&&Array.isArray(t.n2oTq)&&t.n2oTq.length===d?t.nitrous:null
const Z=J?a.n2o.act||"window":"window"
const tt=J?clamp(+a.n2o.psi||950,300,1100):950
const et=clamp(Math.pow(tt/950,.85),.3,1.1)
const at=t.aspKind||"na",nt=+t.boostTarget||0
let ot=at!=="na"&&nt>0&&Array.isArray(t.naTorque)&&t.naTorque.length===d&&Array.isArray(t.boostCurve)&&t.boostCurve.length===d
let rt=null
if(ot){rt=new Array(d)
const e=[]
for(let a=0;a<d;a++){const n=t.boostCurve[a]
if(n>Math.max(.1,.15*nt)){rt[a]=Math.max(0,p[a]-t.naTorque[a])/n
e.push(a)}else rt[a]=null}if(!e.length)ot=false
else for(let a=0;a<d;a++)if(rt[a]==null){let n=e[0]
for(const t of e)if(Math.abs(t-a)<Math.abs(n-a))n=t
rt[a]=rt[n]*Math.max(0,t.naTorque[a])/Math.max(1,t.naTorque[n])}}const it=ot&&at==="turbo"
const st=Math.max.apply(null,p)*1.06
const lt=e=>ot?Math.max(0,f(t.boostCurve,e)):0
function ht(e){if(!ot)return m(e)
const a=m(e),n=lt(e),o=f(rt,e),r=vt.boost-n
if(r>=0)return Math.min(a+o*r,Math.max(st,a))
return Math.max(f(t.naTorque,e),a+o*r)}const ct=t.turboMm||54,ut=Math.max(.3,(t.VdEq||t.Vd||2e3)/1e3)
const pt=(.2+1*clamp((ct-46)/52,0,1.2))*(t.turboUnits===2&&!t.compound?.78:1)*clamp(Math.pow(2.5/ut,.3),.55,1.5)*(t.vgt?.72:1)
const dt=t.peakHpRpm||a.redline*.85
const ft=clamp(1-.7*(ct-46)/52,.25,1)*(t.turboUnits===2&&!t.compound?1.15:t.compound?1.1:1)*(t.vgt?1.2:1)
const mt=clamp(Math.pow(ut/2.5,.35),.75,1.5)
const gt=Math.pow(U/35,.85)
function Mt(t){if(!it)return null
const e=clamp(t/4500,.6,1.25)
let a=(N?.1+.75*gt:0)*ft*mt*e
if(V)a+=lt(t)/nt*(1+.2*gt)
if(z)a+=z.line*ft*mt*e
return nt*clamp(a,0,1)}function bt(){return clamp((N?.35:.2)+.8*gt+(V?.5:0)+(z?z.energy*.5:0),.2,z?1.6:1.3)}function kt(e,a,n,o){if(!ot){vt.boost=0
return}if(!it){const t=lt(a)*(vt.shiftT>0?1:clamp(n,0,1))
vt.boost+=(t-vt.boost)*(1-Math.exp(-e/.05))
return}let r=o!=null?o:lt(a)*Math.pow(clamp(n,0,1),1.5)
const i=z&&o==null&&n<.5&&a>X&&vt.phase!=="burnout"?nt*z.hold*clamp(a/(.7*dt),.4,1):0
if(i>r)r=i
r=Math.min(r,nt)
let s
if(r>vt.boost){const e=o!=null?bt():i>=r&&i>0?z.energy:clamp(a*Math.max(.15,n)/dt,.08,1.3)
s=pt/Math.pow(e,.75)
if(t.compound)s*=vt.boost>.5*nt?1.35:.7}else s=i>0?.9:.35
vt.boost+=(r-vt.boost)*(1-Math.exp(-e/Math.max(.03,s)))
vt.boost=clamp(vt.boost,0,nt)}const xt=it?t.egtLimitC||950:0
const wt=MANIFOLD_HEAT[t.exhaust]||null
const Tt=Array.isArray(t.egtCurve)&&t.egtCurve.length===d
const vt={t:0,clk:0,ro:null,thr:1,lifting:false,lifts:0,liftT:0,slip:0,grease:0,ww:0,N:0,x:a.burnout?BURN_BOX_X:0,v:0,rpm:a.burnout?1400:a.launchRpm,gear:1,phase:a.burnout?"burnout":"staged",spin:false,slipping:true,shiftT:0,load:a.burnout?.1:.25,done:false,wSpin:0,bite:0,marks:[],spinTime:0,limiterTime:0,overrev:0,shifts:[],bog:false,minRpm:a.launchRpm,trace:[],chuteOut:false,shutFt:0,trap:0,boost:0,boostTarget:nt,tyreTemp:clamp(+a.tyreTemp||0,0,1),burning:false,burnT:0,overcook:0,rolled:!a.burnout,rollIn:0,launch:{armed:false,twoStep:N,transBrake:V,held:0,retard:U,pops:0},armedT:0,egt:420+(+a.soakC||0),egtPeak:0,egtLine:0,turbDose:0,manDose:0,lineHeat:0,launchBoost:0,launchRpmAct:0,lift:0,liftMax:0,onBars:false,wheelieT:0,conv:false,failKind:null,failAt:Infinity,broke:null,risk:null,gripGain:0,boost0T:null,care:0,grip:Infinity}
vt.egtPeak=vt.egt
vt.tMetal=vt.egt
vt.mMetal=vt.egt
vt.als=0
vt.alsT=0
vt.alsDose=0
vt.alsBangs=0
function yt(e,a,n){if(!z)return false
const o=a?t.als==="air"?1:.8:0
vt.als+=(o-vt.als)*(1-Math.exp(-e/(a?.03:.12)))
if(!a)return false
if(n){vt.alsT+=e
vt.alsDose+=e*z.dose*clamp(vt.egt/Math.max(700,xt),.6,1.4)}if(Math.random()<e*(t.als==="air"?14:10)){vt.launch.pops=Math.max(vt.launch.pops,(t.als==="air"?.75:.6)+.25*Math.random())
vt.alsBangs++}return true}vt.n2oS=J?{line:clamp(a.n2o.line==null?.15:+a.n2o.line,0,1),psi:tt,on:false,onT:null,onMph:0,onGear:0,onX:0,frac:0,stage2:false,purging:false,purged:0,puff:0,event:null,cut:false,lineAtOn:0,popT:0}:null
vt.n2o=0
let At=0,Ft=0,St=0
function Rt(t,e,a){vt.launch.pops*=Math.exp(-t/.06)
St-=t
if(e>0&&St<=0){St=(.4+Math.random()*1.2)/e
vt.launch.pops=Math.max(vt.launch.pops,a*(.6+Math.random()*.4))}}function Lt(e,a,n){vt.egt+=(a-vt.egt)*(1-Math.exp(-e/n))
vt.egtPeak=Math.max(vt.egtPeak,vt.egt)
if(vt.phase==="run"||vt.phase==="shutdown")return
vt.egtLine=Math.max(vt.egtLine,vt.egt)
vt.tMetal+=(vt.egt-vt.tMetal)*(1-Math.exp(-e/(t.turbineMat==="inconel"?2.6:.7)))
if(it&&vt.tMetal>xt)vt.turbDose+=e*(vt.tMetal-xt)/50
vt.mMetal+=(vt.egt-vt.mMetal)*(1-Math.exp(-e/(wt&&wt.cast?2.2:1.4)))
if(wt&&vt.mMetal>wt.crackC)vt.manDose+=e*(vt.mMetal-wt.crackC)/60*(wt.cast?1.3:1)
if(vt.egt>850)vt.lineHeat+=e*(vt.egt-850)/100}function Pt(){if(vt.phase!=="run"||vt.gear>=a.gears||vt.shiftT>0)return
vt.shifts.push({rpm:Math.round(vt.rpm),gear:vt.gear,x:vt.x,t:vt.t,boost:+vt.boost.toFixed(2)})
vt.gear++
vt.shiftT=b
if(it)vt.launch.pops=Math.max(vt.launch.pops,.35*clamp(vt.boost/1.2,.3,1))}function _t(t){t=Math.min(1,t)
while(t>1e-9&&!vt.done){const e=Math.min(vt.phase==="run"?.002:.004,t)
t-=e
Ct(e)}return vt}function Ct(e){if(vt.done)return vt
if(J)Ht(e)
else if(t.nitrous&&Array.isArray(t.n2oTq)&&t.n2oTq.length===d)vt.n2o=vt.phase==="run"&&vt.shiftT<=0&&f(t.n2oTq,vt.rpm)>1?1:0
if(vt.phase==="shutdown"){vt.t+=e
const t=vt.chuteOut?O+9.2:O
const n=.62*T.mu*a.mass*x
const o=.5*I*t*vt.v*vt.v+D*a.mass*x+n
vt.v=Math.max(0,vt.v-o/a.mass*e)
vt.x+=vt.v*e
vt.shutFt=(vt.x-402.336)*3.28084
vt.rpm=Math.max(a.idle,vt.rpm-2600*e)
vt.load=0
kt(e,vt.rpm,0,null)
Lt(e,520,3)
Rt(e,0,0)
yt(e,!!z&&vt.rpm>X&&vt.t-(vt.trapT||0)<2.5,false)
if(vt.v<8||vt.t>40){vt.done=true
vt.phase="done"}return vt}if(vt.phase==="burnout"){if(vt.burning){vt.burnT+=e
vt.rpm+=(.62*a.redline+Math.sin(vt.burnT*23)*160-vt.rpm)*(1-Math.exp(-e/.15))
vt.load=.55
vt.spin=true
vt.tyreTemp=Math.min(1,vt.tyreTemp+e/3*(W?1:.6))
if(vt.burnT>4)vt.overcook=Math.min(.06,(vt.burnT-4)*.03)
if(!W){vt.v=Math.min(1.2,vt.v+e*.8)
vt.x=Math.min(-3,vt.x+vt.v*e)}Lt(e,780,2)}else{vt.rpm+=(1300-vt.rpm)*(1-Math.exp(-e/.3))
vt.load=.1
vt.spin=false
vt.v=Math.max(0,vt.v-e*3)
vt.x+=vt.v*e
Lt(e,560,3)}kt(e,vt.rpm,vt.load,null)
Rt(e,0,0)
vt.lift=0
return vt}const n=g[vt.gear-1]*a.final
if(vt.phase==="staged"){vt.t+=e
vt.spin=false
if(vt.rollIn>0){const t=Math.min(1,e/vt.rollIn)
vt.rollIn-=e
vt.x+=(0-vt.x)*t
vt.v=0
if(vt.rollIn<=0){vt.x=0
vt.rolled=true}}vt.tyreTemp=Math.max(0,vt.tyreTemp-e/120)
if(vt.launch.armed){vt.launch.held+=e
vt.armedT+=e
const t=N?(Math.random()-.5)*240:Math.sin(vt.t*9)*150
vt.rpm+=(j+t-vt.rpm)*(1-Math.exp(-e/.04))
vt.load=V?1:B?.45:.3
kt(e,j,vt.load,Mt(j))
Lt(e,690+(B?11.5*U:N?40:0)+(V?80:0)+(z?1.2*z.egtAdd:0),V?.9:1.1)
Rt(e,N?6+12*U/35:0,N?.45+.55*U/35:0)
yt(e,true,true)}else{vt.rpm=a.launchRpm+Math.sin(vt.t*60)*90
vt.load=.35
kt(e,vt.rpm,vt.load,null)
Lt(e,620,2.5)
Rt(e,0,0)
yt(e,false)}return vt}vt.t+=e
const o=60/(2*Math.PI),r=vt.v/k*o*n
const i=vt.shiftT>0
if(i){vt.shiftT-=e
if(vt.shiftT<=0&&!vt.conv){vt.slipping=true
vt.bite=DRAG_FOOT.shiftBite
vt.biteT=.35}}const s=DRAG_FOOT.pump*A*vt.rpm/a.redline
const u=t=>clamp((t*vt.grip*k/(n*w)+s)/Math.max(1,ht(vt.rpm)+s),DRAG_FOOT.min,1)
if(vt.lifting){vt.thr=Math.max(Math.min(vt.thr,u(DRAG_FOOT.hook),.9),vt.thr-DRAG_FOOT.down*e)
vt.liftT+=e}else{const t=1-vt.care*(1-u(DRAG_FOOT.squeeze))
vt.thr=Math.max(Math.min(t,vt.thr+(vt.lifts?DRAG_FOOT.up+DRAG_FOOT.grow*vt.thr:vt.roll)*e),vt.thr-DRAG_FOOT.down*e)}const p=vt.thr
vt.load=i?0:p
kt(e,vt.rpm,vt.load,null)
const m=!!z&&(i||p<.5)&&vt.rpm>X
Lt(e,(Tt?f(t.egtCurve,vt.rpm):850)+(m?z.egtAdd*1.6:0),m?.5:1.5)
Rt(e,0,0)
yt(e,m,true)
if(ot&&vt.boost0T==null&&vt.boost>=.75*nt)vt.boost0T=vt.t
if(vt.failKind&&vt.t>=vt.failAt){vt.broke=vt.failKind
vt.phase="done"
vt.done=true
vt.load=0
return vt}let M=i?0:ht(vt.rpm)
if(J&&!i&&vt.n2oS.frac<1)M-=(1-vt.n2oS.frac)*f(t.n2oTq,vt.rpm)
if(!i&&p<1)M=M*p-(1-p)*s
const b=vt.ww*n*o
if(vt.rpm>=K){vt.limiterTime+=e
M=(vt.conv?b/Y:!vt.slipping?b:0)>=K*.995?Math.min(0,M):M*.15}let y,R=false
if(i)y=0
else if(vt.conv){const t=clamp(b/Math.max(1,vt.rpm),0,1)
y=M*(t>=.85?1:Math.min(2.1,1+1.1*(1-t/.85)))*.97
R=b/Y>=vt.rpm-1}else{vt.bite=Math.min(1,vt.bite+e/vt.biteT)
const t=vt.gear===1?vt.floor:a.idle*1.4
if(vt.slipping&&vt.rpm<=b+15)vt.slipping=false
else if(!vt.slipping&&vt.rpm<t)vt.slipping=true
if(vt.slipping){y=Math.min(vt.bite*F,vt.care>0?vt.grip*k/(n*w)+(1-vt.care)*F:Infinity)
if(vt.rpm<t)y=Math.min(y,Math.max(0,M)*.96)}else{y=M
R=true}}if(a.dlCap>0&&!a.noFail&&!vt.failKind&&!i&&M>a.dlCap){vt.dlOver=(vt.dlOver||0)+e
if(vt.dlOver>.05){vt.failKind="driveline"
vt.failAt=vt.t}}if(a.dtCap>0&&!i){if(y>a.dtCap)y=a.dtCap
if(!a.noFail&&!vt.failKind&&dtStress(vt,M/a.dtCap,e)){vt.failKind="driveline"
vt.failAt=vt.t
vt.dtMsg=dtPart(vt.dtO)}}const q=v*(1+vt.gripGain)*h(vt.t)*(1-_.grease*vt.grease),G=a.mass*x
const Q=vt.F||0,Z=a.drive==="awd"?G*.98:a.drive==="fwd"?Math.max(.1*G,G*(1-a.rearBias)-Q*a.cgH/a.wheelbase):Math.min(G,G*a.rearBias+Q*a.cgH/a.wheelbase)
if(!vt.N)vt.N=a.drive==="awd"?G*.98:G*(a.drive==="fwd"?1-a.rearBias:a.rearBias)
vt.N+=(Z-vt.N)*(1-Math.exp(-e/DRAG_SPIN.squat))
const tt=vt.grip=$*q*vt.N
const et=L+(R?S*n*n*w:0),at=y*n*(y>0?w:1/w)
const rt=t=>{const e=t*k-vt.v
return e/Math.max(Math.abs(t)*k,vt.v,2.5)}
let it=rt(vt.ww),st=Math.sign(it)*tt*C(Math.min(1,Math.abs(it)))
{const t=.001,a=Math.min(1,Math.abs(it)+t),n=Math.max(0,tt*(C(a)-C(Math.min(1,Math.abs(it))))/t)*k/Math.max(Math.abs(vt.ww)*k,vt.v,2.5)
const o=e*(at-st*k)/(et+e*n*k)
vt.ww=Math.max(0,vt.ww+o)
st+=n*o
st=clamp(st,-tt,tt)
it=rt(vt.ww)}vt.F=st
vt.slip=Math.max(0,it)
vt.grease=vt.slip>_.at*1.6?Math.min(1,vt.grease+e*Math.max(0,vt.ww*k-vt.v)/DRAG_SPIN.smear):Math.max(0,vt.grease-e/1.5)
vt.spin=!i&&vt.slip>_.at*1.6&&vt.ww*k-vt.v>1
if(vt.spin)vt.spinTime+=e
if(l>0&&vt.v>6&&vt.v<45&&st>.5*tt){vt.shakeT=(vt.shakeT||0)+e*l
st*=1-.38*l*(.5+.5*Math.sin(vt.t*60))}const lt=st*a.cgH/(a.mass*x*a.wheelbase*Math.max(.05,1-a.rearBias))*c(vt.t)
vt.lift=clamp(lt,0,vt.v<60?2:1)
vt.liftMax=Math.max(vt.liftMax,lt)
vt.onBars=false
if(lt>=1&&vt.v<60){if(E.bars||a.wbar)vt.onBars=true
else{vt.wheelieT+=e
st*=1-Math.min(.3,.1+.25*(lt-1))}}const ct=.5*I*O*vt.v*vt.v+D*a.mass*x,ut=vt.x
At=(st-ct)/P
vt.v=Math.max(0,vt.v+At*e)
vt.x+=vt.v*e
const pt=vt.ww*n*o
if(vt.conv){const t=clamp(pt/Math.max(1,vt.rpm),0,1)
vt.rpm=Math.max(Math.min(j*(i?.85:1.06+.18*t),H*.97),pt/Y)
vt.slipping=false}else if(i)vt.rpm=Math.max(a.idle,vt.rpm-1500*e)
else if(vt.slipping){vt.rpm+=(M-y)/S*e*o
if(vt.rpm<pt){vt.rpm=pt
vt.slipping=false}}else vt.rpm=Math.max(a.idle,pt)
vt.rpm=Math.max(a.idle*.6,vt.rpm)
if(vt.rpm>K+40)vt.rpm=Math.min(vt.rpm,K+300)
if(vt.rpm>a.redline*1.06)vt.overrev=Math.max(vt.overrev,vt.rpm/a.redline)
if(!i&&vt.rpm<vt.minRpm&&vt.t<1){vt.minRpm=vt.rpm
if(vt.rpm<a.launchRpm*.45&&vt.rpm<.3*a.redline)vt.bog=true}const dt=t=>vt.t-e*clamp((vt.x-t)/Math.max(1e-6,vt.x-ut),0,1)
if(vt.ro==null){if(vt.x>=DRAG_ROLL)vt.ro=dt(DRAG_ROLL)}vt.clk=vt.ro==null?0:vt.t-vt.ro
if(a.auto&&!i&&vt.rpm>=H&&vt.gear<a.gears&&(!vt.slipping||pt>=H*.85)&&!(vt.spin&&vt.v/k*o*g[vt.gear]*a.final<.35*a.redline))Pt()
for(const t of vt.shifts)if(t.min==null||vt.t-t.t<.7)t.min=Math.min(t.min==null?99:t.min,vt.boost)
for(const t of[201.168,402.336])if(ut<t-DRAG_TRAP&&vt.x>=t-DRAG_TRAP)vt.trapT0=dt(t-DRAG_TRAP)
for(const[t,e]of DRAG_MARKS)if(vt.x>=t&&ut<t){const a=dt(t)
vt.marks.push({n:e,d:t,t:+(a-vt.ro).toFixed(3),mph:+((e==="1/8 mi"||e==="1/4 mi"?DRAG_TRAP/(a-vt.trapT0):vt.v)*2.23694).toFixed(1)})}if(vt.t-Ft>=.05){Ft=vt.t
vt.trace.push([+vt.t.toFixed(2),Math.round(vt.x),+(vt.v*2.23694).toFixed(1),Math.round(vt.rpm),vt.gear,vt.spin?1:0,+vt.boost.toFixed(2),+(vt.ww*k*2.23694).toFixed(1),Math.round(vt.egt),i?0:+p.toFixed(2),+(vt.n2o||0).toFixed(2),+vt.lift.toFixed(2)])}if(vt.x>=402.336){vt.trap=vt.v*2.23694
vt.trapRpm=vt.rpm
vt.trapGear=vt.gear
vt.trapT=vt.t
vt.lifting=false
vt.phase="shutdown"
vt.chuteOut=!!a.chute
vt.load=0}else if(vt.t>40){vt.done=true
vt.phase="done"
vt.load=.1}return vt}function Et(t){if(vt.phase!=="burnout")return
vt.burning=!!t
if(!t)vt.spin=false}function Ot(){if(vt.phase!=="burnout")return
vt.burning=false
vt.spin=false
vt.phase="staged"
vt.t=0
vt.v=0
vt.rollIn=Math.max(.3,Math.min(1.4,-vt.x*.16))
if(vt.x>=-.01){vt.rollIn=0
vt.rolled=true
vt.x=0}}function $t(){if(vt.phase!=="staged"||!Q||vt.launch.armed)return false
vt.launch.armed=true
return true}function Dt(t){if(vt.phase!=="run"){vt.lifting=false
return false}if(t&&!vt.lifting)vt.lifts++
vt.lifting=!!t
return true}function It(){if(vt.phase!=="staged")return
vt.launch.armed=false}function Kt(){const t=J.dry?clamp((J.leanRisk||0)*clamp(1+4*(et-1),.3,1.6)+(et>1.02?.04:0),0,.8):0
const e=clamp((J.backfire||0)*(vt.n2oS.line<.5?1.4:1)*(et<.9?1.2:1),0,.6)
return{lean:+t.toFixed(3),backfire:+e.toFixed(3)}}function Ht(e){const a=vt.n2oS
if(a.purging&&(vt.phase==="burnout"||vt.phase==="staged")){a.line=Math.min(1,a.line+e/.7)
a.purged+=e
a.psi=Math.max(300,a.psi-e*3)
a.puff=1}else{a.purging=false
a.puff=Math.max(0,a.puff-e/.3)
if(!a.on)a.line=Math.max(.15,a.line-e/45)}if(vt.phase!=="run"||a.cut){a.frac=0
vt.n2o=0
return}const n=vt.v*2.23694
const o=Z==="mph40"?n>=40:Z==="mph60"?n>=60:Z==="shift2"?vt.gear>=2&&vt.shiftT<=0:vt.rpm>=(J.winRpm||0)
if(o&&!a.on){a.on=true
a.onT=vt.t
a.onMph=n
a.onGear=vt.gear
a.onX=vt.x
a.lineAtOn=a.line
a.shifts0=vt.shifts.length
if(a.event==="lean"||a.event==="backfire"){vt.failKind=a.event
vt.failAt=vt.t+(a.event==="lean"?.35+Math.random()*.5:.04+Math.random()*.2)}else if(a.event==="panel")a.panelAt=vt.t+.05+Math.random()*.25}if(!a.on){a.frac=0
vt.n2o=0
return}if(a.panelAt!=null&&vt.t>=a.panelAt){a.cut=true
a.frac=0
vt.n2o=0
a.panelAt=null
vt.launch.pops=1
return}const r=vt.t-a.onT
a.line=Math.min(1,a.line+e/.5)
let i=et*(.35+.65*a.line)
if(Z!=="window"&&J.prog)i*=clamp(r/1,.25,1)
if(J.stageHp&&Z!=="window"){if(!a.stage2&&(vt.shifts.length>a.shifts0||r>1.2))a.stage2=true
if(!a.stage2)i*=J.stageHp[0]/J.shotHp}a.frac=i
vt.n2o=+(i*(f(t.n2oTq,vt.rpm)>1?1:0)).toFixed(3)}function qt(t){if(!J||vt.phase!=="burnout"&&vt.phase!=="staged")return false
vt.n2oS.purging=!!t
return true}function Gt(){if(vt.phase!=="staged")return
if(vt.rollIn>0){vt.rollIn=0
vt.x=0
vt.rolled=true}const t=vt.launch.armed
vt.launchBoost=vt.boost
vt.launchRpmAct=Math.round(vt.rpm)
vt.gripGain=T.heat*vt.tyreTemp*(W||!a.burnout?1:.6)-vt.overcook
vt.phase="run"
vt.slipping=true
vt.bite=0
vt.dump=false
vt.t=0
vt.v=0
vt.ww=0
vt.F=0
vt.N=0
vt.grip=Infinity
vt.grease=0
vt.shiftT=0
const e=clamp((vt.rpm-DRAG_FOOT.softRpm)/Math.max(500,DRAG_FOOT.hardAt*a.redline-DRAG_FOOT.softRpm),0,1)
vt.thr=V?1:DRAG_FOOT.soft+(1-DRAG_FOOT.soft)*e
vt.roll=(1-DRAG_FOOT.soft)/DRAG_FOOT.roll
vt.biteT=DRAG_FOOT.clutch-(DRAG_FOOT.clutch-.3)*e
vt.launch.armed=false
vt.launch.pops=0
if(V){vt.conv=true
vt.slipping=false}if(t&&N){vt.rpm=j
if(!V){vt.dump=true
vt.bite=.35
vt.biteT=.2}}vt.care=V||vt.dump?0:1-e
vt.floor=vt.dump?.85*j:Math.max(1.25*a.idle,.62*vt.rpm)
const n=it?clamp((vt.turbDose-.3)/1.8,0,.9):0
const o=wt?clamp((vt.manDose-.5)/2.5,0,.9):0
vt.risk={turbo:+n.toFixed(2),manifold:+o.toFixed(2)}
if(!a.noFail){const t=typeof a.rng==="function"?a.rng:Math.random
if(t()<n)vt.failKind="turbo"
else if(t()<o)vt.failKind="manifold"
if(vt.failKind)vt.failAt=.15+t()*.6}if(J){const t=Kt()
vt.risk.lean=t.lean
vt.risk.backfire=t.backfire
if(!a.noFail&&!vt.failKind){const e=typeof a.rng==="function"?a.rng:Math.random
if(e()<t.lean)vt.n2oS.event="lean"
else if(e()<t.backfire)vt.n2oS.event=e()<.5?"panel":"backfire"}}}function Nt(){const e=vt.marks.find(t=>t.n==="1/4 mi"),o=vt.marks.find(t=>t.n==="1/8 mi"),r=vt.marks.find(t=>t.n==="60 ft")
const i=[]
const s=t=>Math.round(t).toLocaleString("en-CA")
if(vt.broke||vt.risk&&(vt.risk.turbo>0||vt.risk.manifold>0)||vt.lineHeat>.8){const e=vt.armedT,a=`Held the ${B?"two-step":N?"two-step":V?"trans-brake":"anti-lag"} for ${e.toFixed(1)} s${B?" at "+Math.round(U)+"°":""}${V&&N?" on the trans-brake":""}`
const n=Math.round(Math.max(vt.egtLine,0)/5)*5,o=`turbine inlet hit ${s(n)} °C`
if(vt.broke==="manifold")i.push(`${a}: ${wt&&it?o:"the exhaust hit "+s(n)+" °C"}; the ${wt?wt.n+" cracked "+wt.where:"manifold cracked"}. About a second on the limiter is plenty: every one after that is heat the ${wt?wt.n:"manifold"} has to swallow.`)
else if(vt.broke==="turbo")i.push(`${a}: ${o}, past the ${(OPT.turbineMat[t.turbineMat]||OPT.turbineMat.cast_iron).name}'s ${s(xt)} °C limit. The turbine wheel let go the moment it saw full load. Less retard, a shorter hold, or an Inconel hot side.`)
else if(vt.risk&&(vt.risk.turbo>.02||vt.risk.manifold>.02))i.push(`${a}: ${it?o:"exhaust hit "+s(n)+" °C"}. It lived: but the odds of ${vt.risk.turbo>=vt.risk.manifold?"cooking the turbine":"cracking the "+(wt?wt.n:"manifold")} were ${Math.round(100*Math.max(vt.risk.turbo,vt.risk.manifold))}%, and the heat is wear either way.`)
else if(vt.lineHeat>.8)i.push(`${a}: the exhaust ran up to ${s(n)} °C on the line. Inside the limits, but that heat is wear.`)}if(it&&e&&!vt.broke){const e=vt.launchBoost,a=vt.boost0T
const n=t.turboUnits===2&&!t.compound?ct>=88?"pair of "+ct+" mm frames":"twin turbos":t.compound?"compound pair":ct>=88?ct+" mm frame":(t.turboSize||"")+" turbo"
if(e<.35*nt&&(a==null||a>.6)){const t=a!=null?` and took ${a.toFixed(1)} s to come on`:" and never came fully on"
if(!N&&!V)i.push(`Left the line on ${e.toFixed(1)} of ${nt.toFixed(1)} bar: the ${n} was asleep${t}. A two-step with launch retard, or a trans-brake, builds boost before the green.`)
else if(N&&!B&&!V)i.push(`Left on ${e.toFixed(1)} of ${nt.toFixed(1)} bar. A plain two-step holds the rpm but makes very little heat: launch retard is what lights a turbo on the line.`)
else i.push(`Held ${vt.armedT.toFixed(1)} s and still left on only ${e.toFixed(1)} of ${nt.toFixed(1)} bar: the ${n} is a lot of wheel to spin up at ${s(j)} rpm. More retard, a higher hold rpm, or a smaller frame.`)}const o=vt.shifts.filter(t=>t.boost>.3&&t.min!=null).map(t=>t.boost-t.min)
if(z&&vt.shifts.length)i.push(`${z.name} kept ${Bt()!=null?Bt().toFixed(1):"—"} of ${nt.toFixed(1)} bar through the shifts and fired for ${vt.alsT.toFixed(1)} s: the turbine paid for it with ${vt.alsDose.toFixed(1)} pass${vt.alsDose>=1.05?"es":""} of extra wear.`)
if(o.length&&o.reduce((t,e)=>t+e,0)/o.length>.3*nt)i.push(`Each shift dumped about ${(o.reduce((t,e)=>t+e,0)/o.length).toFixed(1)} bar and the ${n} had to build it again: that lag between gears is the price of a big frame.`)}if(a.burnout&&(a.tyre==="radial"||a.tyre==="slick")){if(vt.tyreTemp<.25&&vt.burnT<.5)i.push(`No burnout: cold ${T.n.toLowerCase()}s give away about ${Math.round(T.heat*100)}% of their grip. Hold the button in the water box for two or three seconds.`)
else if(vt.overcook>.01)i.push(`Burned out for ${vt.burnT.toFixed(1)} s: past about four seconds the rubber goes greasy and loses what the heat gave it.`)
else if(!W&&vt.burnT>1)i.push(`Without a line lock the burnout only half-worked: the car crept out of the box and the fronts took some of it.`)}if(vt.spinTime>.25)i.push(`Wheelspin for ${vt.spinTime.toFixed(1)} s: ${T.n.toLowerCase()}s can only plant about ${Math.round(Vt()/1e3)} kN. ${vt.lifts?"Leave":"Lift for a moment and they catch again: hold LIFT until the spin stops, then let go. Or leave"} at a lower rpm, on a stickier tyre, a taller first gear or more rear weight.`)
if(vt.lifts)i.push(`Pedalled it ${vt.lifts===1?"once":vt.lifts===2?"twice":vt.lifts+" times"}: ${vt.liftT.toFixed(1)} s off the throttle in all.`)
if((vt.shakeT||0)>.1)i.push(`Tyre shake for ${vt.shakeT.toFixed(1)} s: ${a.tyrePsi} psi is too soft for ${T.n.toLowerCase()}s (they're set up around ${n}); the sidewall winds up and lets go. A pound or two more.`)
if(vt.bog)i.push(`Bogged off the line: rpm fell to ${Math.round(vt.minRpm)}. Launch higher or shorten first gear.`)
if(vt.wheelieT>.15)i.push(`The front wheels were off the ground for ${vt.wheelieT.toFixed(1)} s: ${a.body==="gasser"?"a gasser has no wheelie bars":"a street shell has no wheelie bars"}, so the driver had to pedal it straight. Bolt on wheelie bars in the drag setup (about 10 kg), take some rear weight bias off, or pick a body with bars.`)
if(vt.limiterTime>.3)i.push(`${vt.limiterTime.toFixed(1)} s on the rev limiter. Shift sooner or lengthen the gearing.`)
if(vt.overrev>1.06)i.push(`Over-revved to ${Math.round(vt.overrev*a.redline).toLocaleString()} rpm on a shift.`)
const l=vt.shifts.filter(e=>e.rpm<t.peakHpRpm*.92)
if(l.length)i.push(`${l.length} shift${l.length>1?"s":""} well below peak power (${t.peakHpRpm.toLocaleString()} rpm): hold the gears longer.`)
if(e&&(vt.trapGear||vt.gear)<a.gears&&!l.length)i.push(`Crossed the line in ${vt.trapGear||vt.gear}${(vt.trapGear||vt.gear)===1?"st":(vt.trapGear||vt.gear)===2?"nd":(vt.trapGear||vt.gear)===3?"rd":"th"} of ${a.gears}: top gear never used; a shorter final drive would work the engine harder.`)
if(e&&vt.trapRpm&&vt.trapRpm<t.peakHpRpm*.85&&vt.trapGear===a.gears)i.push(`Ran out of gear: only ${Math.round(vt.trapRpm).toLocaleString()} rpm at the stripe. Lower (numerically higher) final drive.`)
if(!e&&!vt.broke)i.push("Did not reach the 1/4-mile mark.")
if(vt.broke==="driveline"&&vt.dtMsg)i.unshift(`${vt.dtMsg} at ${Math.round(vt.x)} m: the ${drivetrain(a.dtId).n} drivetrain is rated for ${Math.round(a.dtCap)} N·m and the engine put ${Math.round(vt.dtO*a.dtCap)} through it. The engine is fine. Fit a stronger drivetrain, or use less torque off the line.`)
else if(vt.broke==="driveline")i.unshift(`The driveline let go at ${Math.round(vt.x)} m: it is rated for ${Math.round(a.dlCap)} N·m and the engine put more than that through it. The engine is fine. A stronger gearbox and axle (Build → Swap), or less torque.`)
if(e&&e.mph>150&&!a.chute)i.push(`Trapped ${Math.round(e.mph)} mph with no parachute. Anything over 150 gets black-flagged at tech, and it took ${Math.round(vt.shutFt)} ft of brakes alone to pull up.`)
else if(vt.shutFt>1800)i.push(`Used ${Math.round(vt.shutFt)} ft of shutdown: more road than most strips give you.`)
if(e&&a.body==="street"&&e.mph>160)i.push("A full street body is its own parachute at this speed: a slicker shell is worth several mph of trap.")
if(J){const t=vt.n2oS,e=J.shotHp,a=t=>Math.round(t).toLocaleString("en-CA")
if(vt.broke==="lean")i.unshift(`The ${e} shot came in lean${tt>980?`: the bottle was at ${a(tt)} psi, more nitrous than the fuel table was written for`:""}. ${J.dry?"A dry kit is only as rich as the injectors and the pump behind it: ":""}a cylinder went lean on the bottle and melted the crown.`)
else if(vt.broke==="backfire")i.unshift(`Intake backfire: the ${J.plate?"plate":"nozzle"} had the intake full of fuel and nitrous, and a misfire lit it. It split the intake. Plates hate long runners, lean mixtures and a line full of gas.`)
else if(t.cut)i.push(`Intake backfire on the hit: the burst panel blew and the controller killed the shot. The pass was finished on the motor alone.`)
if(!t.on&&!vt.broke)i.push(Z==="window"?`The nitrous never came on: the window switch arms at ${a(J.winRpm)} rpm.`:`The nitrous never came on: it was set for ${Z==="shift2"?"after the 1-2 shift":Z==="mph40"?"40 mph":"60 mph"}.`)
else if(t.on&&t.lineAtOn<.5&&!vt.broke)i.push(`The line was not purged: the first of the shot was gas, not liquid, so the hit came in soft. Hold PURGE on the line until it spits white.`)
if(tt<880&&t.on)i.push(`Bottle at ${a(tt)} psi: a cool bottle flows ${Math.round((1-et)*100)}% less shot, and a different amount every pass. A heater blanket holds it near 950.`)
if(t.on&&Z!=="window"&&vt.spinTime<.1&&t.onGear<=1&&t.onMph<45)i.push(`The shot came on at ${Math.round(t.onMph)} mph and the tyres held it.`)
if(t.on&&vt.spinTime>.25&&t.onGear===1&&Z==="window")i.push(`The shot came on in first gear and spun the tyres: set it to come on after the 1-2 shift, or at 40 mph.`)}const h=vt.marks.find(t=>t.n==="1000 ft"),c=vt.marks.find(t=>t.n==="330 ft")
return{et:e?e.t:null,mph:e?e.mph:null,eighth:o||null,sixty:r||null,ft330:c||null,ft1000:h||null,marks:vt.marks,trace:vt.trace,shifts:vt.shifts,spinTime:+vt.spinTime.toFixed(2),limiterTime:+vt.limiterTime.toFixed(2),overrev:+vt.overrev.toFixed(3),bog:vt.bog,shutFt:Math.round(vt.shutFt),chute:!!a.chute,body:a.body,reasons:i,veh:a,ratios:g.map(t=>+t.toFixed(2)),ro:vt.ro!=null?+vt.ro.toFixed(3):null,lifts:vt.lifts,liftT:+vt.liftT.toFixed(2),launch:{ctl:q,brake:G,holdRpm:N?j:0,retard:U,held:+vt.armedT.toFixed(2),boost:+vt.launchBoost.toFixed(2),boostTarget:nt,rpm:vt.launchRpmAct,tyreTemp:+vt.tyreTemp.toFixed(2),burnT:+vt.burnT.toFixed(1),grip:+(vt.gripGain*100).toFixed(1),egtPeak:Math.round(vt.egtPeak),egtLine:Math.round(vt.egtLine),boostT:vt.boost0T!=null?+vt.boost0T.toFixed(2):null},heat:{egtPeak:Math.round(vt.egtPeak),egtLine:Math.round(vt.egtLine),turbDose:+vt.turbDose.toFixed(2),manDose:+vt.manDose.toFixed(2),risk:vt.risk,lineHeat:+vt.lineHeat.toFixed(2),abuse:+clamp(vt.lineHeat*.5+vt.alsDose,0,2.5).toFixed(2),limitC:xt||null,manifold:wt?wt.n:null},n2o:J?{kit:J.kind,shotHp:J.shotHp,act:Z,psi:Math.round(vt.n2oS.psi),psiK:+et.toFixed(3),on:vt.n2oS.on,onT:vt.n2oS.on?+vt.n2oS.onT.toFixed(2):null,onMph:Math.round(vt.n2oS.onMph),onGear:vt.n2oS.onGear,onFt:Math.round(vt.n2oS.onX*3.28084),purged:+vt.n2oS.purged.toFixed(1),lineAtOn:+vt.n2oS.lineAtOn.toFixed(2),cut:vt.n2oS.cut,risk:vt.risk?{lean:vt.risk.lean,backfire:vt.risk.backfire}:null}:null,broke:vt.broke,dtMsg:vt.dtMsg||undefined,liftMax:+vt.liftMax.toFixed(2),wheelieT:+vt.wheelieT.toFixed(2),als:z?{type:t.als,fired:+vt.alsT.toFixed(2),dose:+vt.alsDose.toFixed(2),bangs:vt.alsBangs,shiftMin:Bt()}:null}}function Bt(){const t=vt.shifts.filter(t=>t.min!=null).map(t=>t.min)
return t.length?+(t.reduce((t,e)=>t+e,0)/t.length).toFixed(2):null}function Vt(){const t=v*(1+vt.gripGain)*h(.3)
return $*t*a.mass*x*a.rearBias/Math.max(.3,1-t*a.cgH/a.wheelbase)}return{st:vt,step:_t,launch:Gt,shift:Pt,result:Nt,ratios:g,burn:Et,stage:Ot,arm:$t,disarm:It,pedal:Dt,slip:_,rw:k,canArm:Q,holdRpm:j,purge:qt,n2o:J}}function dragPass(t,e){if(e&&(e.driver||e.drive==="auto"))return dragAutoPass(t,e)
const a=dragRun(t,Object.assign({auto:true},e||{}))
if(a.st.phase==="burnout")a.stage()
while(a.st.phase==="staged"&&a.st.rollIn>0)a.step(.01)
if(a.canArm){const t=e&&e.holdTime!=null?+e.holdTime:1.2
if(t>0&&a.arm()){let e=0
while(e<t){a.step(.01)
e+=.01}}}if(a.n2o&&e.n2o.purge>0){a.purge(true)
let t=0
while(t<e.n2o.purge){a.step(.01)
t+=.01}a.purge(false)}a.launch()
while(!a.st.done)a.step(DRAG_TICK)
return a.result()}function dragFoot(t,e){const a=t.st,n=t.slip.at,o=e>0?e:.13
let r=0,i=false
return e=>{if(a.phase!=="run")return null
const s=a.lifting?a.slip>n*1.6:a.slip>n*1.7&&a.ww*t.rw-a.v>1&&a.shiftT<=0
if(s===i){r=0
return null}r+=e
if(r<(i?o*.5:o))return null
i=s
r=0
return s}}function dragDriver(t,e,a){const n=pullRng((t>>>0^760913463)>>>0)
const o=()=>{let t=0
while(!t)t=n()
return Math.sqrt(-2*Math.log(t))*Math.cos(6.283185307*n())}
const r=Object.assign({tyre:"street",gears:4,first:2.9,top:1,final:3.7,redline:7e3,auto:true,tyreDia:27,transBrake:"none"},a||{})
const i=r.tyre==="radial"||r.tyre==="slick",s=r.transBrake==="line_lock",l=r.redline
const h=clamp(.032+.006*o(),.02,.045)
const c={wait:.3+.4*n(),burn:i?(s?3.3:3.85)+.1*n():.9+.2*n(),settle:.5+.5*n(),purgeAt:.25+.3*n(),purge:.7+.1*n(),beat:.6+.6*n(),hold:1+.4*n(),rt:+h.toFixed(4),shift:[],ideal:[]}
c.react=.11+.05*n()
const u=Math.max(1,r.gears|0),p=gearRatios(r),d=Math.round(l)
const f=e&&e.rpms,m=e&&e.torque,g=f?f.length:0
const M=t=>{if(!g)return 1
if(t<=f[0])return m[0]
if(t>=f[g-1])return m[g-1]
let e=1
while(f[e]<t)e++
return m[e-1]+(t-f[e-1])/(f[e]-f[e-1])*(m[e]-m[e-1])}
for(let t=0;t<u-1;t++){const e=p[t+1]/p[t]
let a=d
for(let n=Math.round(.55*l);n<=d;n+=25)if(M(n)*p[t]<=M(n*e)*p[t+1]){a=n
break}const n=Math.round(a+.4*(d-a))
c.ideal.push(n)
c.shift.push(n)}let b=null,k=0,x=null,w=null,T=null,v=false,y=0
function A(t,e){if(e===null)return T==null?Infinity:T+c.beat+(t.canArm?c.hold:0)-k
return e!==e?Infinity:c.rt-e}function F(t,e,a){const n=t.st
k+=e
if(n.phase==="burnout"){if(n.burning){if(n.burnT>=c.burn){x=k
return"unburn"}return null}if(n.burnT>0)return x==null||k-x>=c.settle?"stage":null
return k>=c.wait?"burn":null}if(n.phase==="staged"){if(!n.rolled)return null
if(w==null)w=k
const e=n.n2oS
if(e&&!v){if(!e.purging){if(k-w>=c.purgeAt)return"purge"
return null}if(e.purged>=c.purge||A(t,a)<=c.hold+.1){v=true
return"unpurge"}return null}if(T==null)T=k
const o=A(t,a)
if(o<=0)return"go"
if(t.canArm&&!n.launch.armed&&o<=c.hold)return"arm"
return null}if(n.phase==="run"){if(!b)b=dragFoot(t,c.react)
const a=b(e)
if(a!=null)return a?"lift":"unlift"
if(n.lifting)return null
if(r.auto||n.gear>=u||n.shiftT>0)return null
const o=c.shift[n.gear-1],i=Math.max(0,n.rpm-(y||n.rpm))
y=n.rpm
if(n.rpm+i<o)return null
if(n.slipping&&!n.conv&&n.v/(Math.PI*r.tyreDia*.0254)*60*p[n.gear-1]*r.final<.85*o)return null
if(n.spin&&n.v/(Math.PI*r.tyreDia*.0254)*60*p[n.gear]*r.final<.35*l)return null
return"shift"}return null}function S(t,e){const a=t.st,n=a.n2oS
if(a.phase==="burnout")return a.burning?"burnout":a.burnT>0?"staging":"into the box"
if(a.phase==="staged"){if(!a.rolled)return"staging"
if(n&&n.purging)return"purging"
if(a.launch.armed)return a.launch.twoStep?"two-step "+Math.round(t.holdRpm):a.launch.transBrake?"on the trans-brake":"anti-lag armed"
return e===null?"staged":"waiting on the tree"}if(a.phase==="run"){const t=a.shifts[a.shifts.length-1]
if(t&&a.t-t.t<.6)return"shift "+t.gear+"→"+(t.gear+1)
if(n&&n.on&&!n.cut&&a.t-n.onT<.8)return"nitrous on"
if(a.t<.7&&!a.lifting)return"launch "+a.launchRpmAct
return a.lifting?"pedalling it":a.spin?"wheelspin":"flat out"}if(a.phase==="shutdown")return a.chuteOut?"chute out":"on the brakes"
return""}return{plan:c,tick:F,say:S}}function dragAutoPass(t,e){const a=dragRun(t,Object.assign({auto:true,burnout:true},e)),n=DRAG_TICK
const o=e.driver||dragDriver(e.seed,t,e),r=pullRng((e.seed>>>0^32485)>>>0)
let i=0,s=null,l=null,h=false
while(!a.st.done&&i<120){const t=a.st
if(e.tree&&s==null&&t.phase==="staged"&&t.rolled)s=i+1.2+1.8*r()+1.5
const c=!e.tree?null:s==null||i<s-1.5?NaN:i-s
const u=o.tick(a,n,c)
if(u==="burn")a.burn(true)
else if(u==="unburn")a.burn(false)
else if(u==="stage")a.stage()
else if(u==="purge")a.purge(true)
else if(u==="unpurge")a.purge(false)
else if(u==="arm")a.arm()
else if(u==="shift")a.shift()
else if(u==="lift")a.pedal(true)
else if(u==="unlift")a.pedal(false)
else if(u==="go"){if(e.tree){l=i-s
if(l<0)h=true
else if(e.transBrake==="trans_brake")l=Math.max(.001,l-.02)
l=+l.toFixed(3)}a.launch()}a.step(n)
i+=n}const c=a.result()
c.auto={rt:l,foul:h,plan:o.plan}
return c}function pullTrackK(t){if(!t)return{mu:1,sp:0,crr:1,sled:1,cut:0,dig:1}
const e=clamp(+t.moist,0,1)-.5,a=clamp(+t.cut||0,0,1)
return{mu:1+.17*e,sp:-.09*e,crr:1+1.2*e,sled:1+.1*e,cut:a,dig:1+a}}function pullRun(t,e){const a=PULL_CLASSES[e&&e.cls]||PULL_CLASSES.street,n=a.veh
const o=Object.assign({cls:a.id,mass:n.mass,ballast:0,wb:n.wb,cgH:n.cgH,front:n.front,hitch:n.hitchMax-2,tyre:n.tyres[0],tyreDia:n.tyreDia,gear:1,trans:"conv",drive:n.drive,kind:n.kind,redline:3200,idle:750,sled:a.sled,sledK:1,seed:1,noFail:false,flyK:n.flyK,ballPos:0,thrMax:1},e||{})
const r=pullPsi(o.kind),i=o.psi!=null&&isFinite(+o.psi)?clamp(+o.psi,r.min,r.max):r.def,s=(r.def-i)/r.def
const l=clamp(+o.thrMax||1,.4,1)
const h=t.rpms,c=t.torque,u=h.length,p=pullRng(o.seed)
const d=(t,e)=>{if(e<=h[0])return t[0]
if(e>=h[u-1])return t[u-1]
let a=1
while(h[a]<e)a++
const n=(e-h[a-1])/(h[a]-h[a-1])
return t[a-1]+n*(t[a]-t[a-1])}
const f=t=>t<=h[0]?c[0]*Math.max(.35,t/h[0]):d(c,t)
const m=PULL_TYRES[o.tyre]||PULL_TYRES.dot,g=9.81,M=o.tyreDia*.0254/2
const b=pullTrackK(o.track),k=m.sp+b.sp
const x=a.gears||(o.kind==="tractor"?PULL_TRACTOR_GEARS:PULL_TRUCK_GEARS)
const w=o.mph||(x[clamp(Math.round(o.gear),0,x.length-1)]||x[1])[1]
const T=o.redline*2*Math.PI/60/(w*.44704/M)
const v=o.trans!=="clutch",y=Math.min(.99,(v?.91:.95)*dtEtaK(o.dtId))
const A=Math.max(.5,(t.VdEq||t.Vd||2e3)/1e3)
const F=(.12+.07*A)*(o.flyK||1),S=(o.kind==="tractor"?2*260:4*32)*M*M*.6
const R=o.mass+o.ballast,L=.03*b.crr,P=.75-clamp(+o.ballPos||0,0,1)*(.75+o.wb)
const _=o.hitch*.0254
const C=(o.mass*g*o.front*o.wb+o.ballast*g*(o.wb+P))/o.wb
const E=v?clamp(.5*(t.peakTqRpm||o.redline*.55)+.25*o.redline,o.idle+300,o.redline*.8):clamp(.62*o.redline,o.idle+400,o.redline*.85)
const O=o.redline*1.04,$=.1*(t.peakTq||300)
const D=Object.assign({},o.sled),I=+o.sledK||1
const K=t.aspKind||"na",H=+t.boostTarget||0
let q=K!=="na"&&H>0&&Array.isArray(t.naTorque)&&t.naTorque.length===u&&Array.isArray(t.boostCurve)&&t.boostCurve.length===u
let G=null
if(q){G=new Array(u)
const e=[]
for(let a=0;a<u;a++){const n=t.boostCurve[a]
if(n>Math.max(.1,.15*H)){G[a]=Math.max(0,c[a]-t.naTorque[a])/n
e.push(a)}else G[a]=null}if(!e.length)q=false
else for(let a=0;a<u;a++)if(G[a]==null){let n=e[0]
for(const t of e)if(Math.abs(t-a)<Math.abs(n-a))n=t
G[a]=G[n]*Math.max(0,t.naTorque[a])/Math.max(1,t.naTorque[n])}}const N=q&&K==="turbo",B=Math.max.apply(null,c)*1.06
const V=t.turboMm||54
const W=(.25+1*clamp((V-46)/52,0,1.2))*(t.turboUnits===2&&!t.compound?.78:1)*clamp(Math.pow(2.5/A,.3),.55,1.5)*(t.vgt?.72:1)
const U=t.peakHpRpm||o.redline*.85
const j=e=>q?Math.max(0,d(t.boostCurve,e)):0
function Y(e){if(!q)return f(e)
const a=f(e),n=et.boost-j(e),o=d(G,e)
return n>=0?Math.min(a+o*n,Math.max(B,a)):Math.max(d(t.naTorque,e),a+o*n)}function z(e,a,n){if(!q){et.boost=0
return}const o=Math.min(H,j(a)*Math.pow(clamp(n,0,1),N?1.5:1))
let r=.05
if(N){r=o>et.boost?W/Math.pow(clamp(a*Math.max(.15,n)/U,.08,1.3),.75):.35
if(t.compound&&o>et.boost)r*=et.boost>.5*H?1.35:.7}et.boost=clamp(et.boost+(o-et.boost)*(1-Math.exp(-e/Math.max(.03,r))),0,H)}function X(t,e){let a=e*Y(t)-(1-e)*$*clamp(t/o.redline,.3,1)
if(t>o.redline)a=Math.min(a,e*Y(o.redline)*clamp((O-t)/(O-o.redline),0,1))
if(et.raOn&&!et.killed)a=Y(Math.min(t,o.redline))*(1+.9*et.ra)*clamp((o.redline*(1.08+.5*et.ra)-t)/(.05*o.redline),0,1)
return a}function Q(t){const e=Math.abs(t)
const a=e<k?Math.pow(Math.sin(Math.PI/2*e/k),.7):1-m.fall*Math.pow((e-k)/(1-k),.8)
return m.mu*b.mu*(1+.1*s)*a*(1-.25*et.dig*m.dig)*Math.sign(t||1)*(b.cut?1-.18*b.cut*clamp(et.x/D.travel,0,1):1)}const J=Array.isArray(t.egtCurve)&&t.egtCurve.length===u
const Z=Array.isArray(t.smokeCurve)&&t.smokeCurve.length===u
const tt=t.egtLimitC||(t.diesel?900:0)
const et={t:0,x:0,v:0,w:0,rpm:o.idle,thr:0,foot:0,slip:0,boxFrac:0,hop:0,hopAmp:0,lift:0,Nf:C,Nr:R*g-C,phase:"stage",full:false,done:false,boost:0,egt:430,egtPeak:430,smoke:0,smokeMax:0,dig:0,fSled:0,fTrac:0,maxV:0,peakSlip:0,stopT:0,spinT:0,sweetT:0,bogT:0,hopT:0,frontUpT:0,slipT:0,egtDose:0,broke:null,failKind:null,failAt:Infinity,stopWhy:null,trace:[],marks:[],markT:0,coupled:false,Twheel:0,sweet:[Math.max(.05,k-.08),k+.08],dist:0,distFt:0,raAt:Infinity,raOn:false,ra:0,raT:0,raWin:2,raX:null,killed:false,killT:null,killX:null}
if(!o.noFail&&t.fails&&t.fails.length){const e=(t.tests||[]).find(e=>e.name===t.fails[0])
et.failKind=e?e.id:"rod_tension"
et.failAt=1.5+p()*5}const at=1.2+p()*2.2
const nt=o.runaway||null,ot=pullRng((o.seed>>>0^625341585)>>>0)
if(nt&&!o.noFail&&t.diesel){if(nt.at!=null)et.raAt=+nt.at
else if(ot()<(+nt.p||0))et.raAt=2+ot()*7
et.raWin=nt.win||clamp(2.4-1.2*(+nt.p||0),1.5,2.4)}if(nt&&!o.noFail&&t.diesel&&/^(compressor_map|turbine_temp)$/.test(et.failKind||"")){et.raAt=Math.min(et.raAt,et.failAt)
et.failKind=null
et.failAt=Infinity}let rt=-1,it=0,st=0
function lt(e){et.foot+=(clamp(et.thr,0,1)>et.foot?1/.45:-1/.25)*e
et.foot=clamp(et.foot,0,1)
const a=et.killed?0:et.raOn?1:Math.min(et.foot,l)
if(et.phase==="stage"){et.t=0
et.rpm+=(o.idle+250*et.foot-et.rpm)*Math.min(1,e*4)
z(e,et.rpm,.05)
if(et.thr>.05)et.phase="pull"
return}et.t+=e
const n=et.killed?0:o.idle+(E-o.idle)*a
const r=et.w*T*60/(2*Math.PI)
et.coupled=r>=n
let i=et.coupled?r:et.rpm+(n-et.rpm)*Math.min(1,e/.25)
z(e,i,a)
let h=X(i,a),c
if(et.coupled)c=h*T*y
else{const t=clamp(r/Math.max(1,i),0,1)
const e=v?1+1.1*clamp(1-t/.85,0,1):1
c=Math.max(0,h)*e*T*(v?.86:.93)}if(o.dtCap>0&&c>0){const t=o.dtCap*T*y
if(c>t){if(!o.noFail&&dtStress(et,c/t,e))et.dtMsg=dtPart(et.dtO)
c=t}}if(et.killed){c=0
et.coupled=false
i=et.rpm*Math.max(0,1-e*2.5)}et.rpm=i
et.boxFrac=Math.pow(clamp(et.x/D.travel,0,1),D.ramp||1.15)
const u=g*D.mu*I*(D.base+D.box*et.boxFrac)*(1+.01*et.v)*b.sled
et.fSled=u
const p=et.acc||0
let f=(o.mass*g*o.front*o.wb+o.ballast*g*(o.wb+P)-2.2*u*_-R*p*o.cgH)/o.wb
const m=(c-st)/Math.max(e,1e-4)
st=c
et.lift=clamp(1-f/Math.max(1,C),0,1.5)
const k=clamp((et.lift-.55+.25*s)/.3,0,1)+clamp(m/(T*(t.peakTq||500)*6),0,.6)*(et.lift>.5?1:.3)
et.hopAmp+=(Math.min(1,k)-et.hopAmp)*Math.min(1,e*(k>et.hopAmp?6:1.5))
et.hop=et.hopAmp*Math.abs(Math.sin(et.t*2*Math.PI*(o.kind==="tractor"?1.6:2.3)))
f=Math.max(0,f*(1-.8*et.hop))
if(f<=1)et.frontUpT+=e
const x=R*g-f
et.Nf=f
et.Nr=x
const w=et.w*M,A=Math.max(Math.abs(w),Math.abs(et.v),1.2)
const O=(w-et.v)/A
et.slip=clamp(O,0,1)
const $=o.drive==="4x4"?x+.75*f:x
const K=Q(O)*$*(1-.4*et.hop)
et.fTrac=K
const G=S+(et.coupled?F*T*T:0)
et.w+=(c-K*M)/G*e
if(et.w<0)et.w=0
if(!et.coupled&&et.w*T*60/(2*Math.PI)>n)et.w=Math.min(et.w,n*2*Math.PI/60/T*1.001)
const B=L*R*g+u
let V=(K-B)/R
if(et.v<=0&&V<0)V=0
et.v=Math.max(0,et.v+V*e)
et.x+=et.v*e
et.acc=V
et.maxV=Math.max(et.maxV,et.v)
et.peakSlip=Math.max(et.peakSlip,et.slip)
if(et.slip>et.sweet[1]+.12)et.spinT+=e
else if(et.slip>=et.sweet[0]&&et.slip<=et.sweet[1])et.sweetT+=e
et.slipT+=e
if(et.slip>.5)et.dig=Math.min(1,et.dig+e*(et.slip-.5)*.6*b.dig*(1-.6*s))
else et.dig=Math.max(0,et.dig-e*et.v*.12)
if(et.hop>.3)et.hopT+=e
const W=(J?d(t.egtCurve,et.rpm):800)*(.5+.5*a)+40*a*clamp(et.t/12,0,1)
et.egt+=(W-et.egt)*(1-Math.exp(-e/4.5))
et.egtPeak=Math.max(et.egtPeak,et.egt)
if(tt&&et.egt>tt)et.egtDose+=e*(et.egt-tt)/60
et.smoke=Z?clamp(d(t.smokeCurve,et.rpm)*a*(q?1+.6*clamp(1-et.boost/Math.max(.1,H),0,1):1),0,1):0
et.smokeMax=Math.max(et.smokeMax,et.smoke)
if(a>.6)it+=e
if(et.rpm<E*.95&&a>.8&&et.v<.6&&et.t>1)et.bogT+=e
if(!et.raOn&&!et.killed&&it>=et.raAt){et.raOn=true
et.raX=et.x}if(et.raOn&&!et.killed){et.raT+=e
et.ra=clamp(et.raT/et.raWin,0,1)
if(et.raT>=et.raWin&&!et.broke){et.broke="runaway"
et.failKind="runaway"
et.stopWhy="broke"}}if(!o.noFail&&!et.broke){if(et.failKind&&it>=et.failAt)et.broke=et.failKind
else if(et.dtMsg)et.broke="driveline"
else if(o.wornAt&&it>=o.wornAt)et.broke="worn"
else if(et.egtDose>at)et.broke=N&&(t.egtLimitC||0)<=et.egt?"turbo":"piston"
if(et.broke){et.failKind=et.broke
et.stopWhy="broke"}}if(et.t-rt>=.1){rt=et.t
et.trace.push({t:+et.t.toFixed(1),x:+et.x.toFixed(2),v:+et.v.toFixed(2),rpm:Math.round(et.rpm),slip:+et.slip.toFixed(3),boxFrac:+et.boxFrac.toFixed(3),throttle:+a.toFixed(2),egt:Math.round(et.egt),boost:+(et.boost||0).toFixed(2),hop:+et.hop.toFixed(2)})
if(et.raOn)et.trace[et.trace.length-1].ra=+et.ra.toFixed(2)}et.thrNow=a
if(et.x>=PULL_FULL){et.x=PULL_FULL
et.full=true
et.stopWhy="full"
ht()
return}if(et.broke){ht()
return}if(et.killed&&et.v<.05&&et.t-et.killT>.3){et.stopWhy="killed"
ht()
return}if(et.t-et.markT>=.5){et.marks.push(et.x)
et.markT=et.t
if(et.marks.length>7)et.marks.shift()}if(!(et.raOn&&!et.killed)&&(et.v<.05&&et.t>1.5&&(et.stopT+=e)>1.2||et.t>4&&et.marks.length>=7&&et.x-et.marks[0]<.5)){et.stopWhy=et.slip>.4?"spun":a<.2?"lifted":"bogged"
ht()
return}if(et.v>=.05)et.stopT=0
if(et.t>90){et.stopWhy="time"
ht()}}function ht(){et.done=true
et.phase="done"
et.dist=et.x
et.distFt=et.x*3.28084}function ct(){if(et.done||et.killed||et.phase==="stage")return false
et.killed=true
et.killT=et.t
et.killX=et.x
et.killRpm=Math.round(et.rpm)
return true}function ut(t,e){if(e!=null)et.thr=clamp(+e||0,0,1)
t=Math.min(.25,Math.max(0,t))
while(t>1e-9&&!et.done){const e=Math.min(.001,t)
t-=e
lt(e)}et.distFt=et.x*3.28084
return et}function pt(){const t=Math.round(et.x*3.28084*10)/10,e=[]
const a=et.sweet,n=m.n.toLowerCase()
if(et.broke)e.push(et.broke==="runaway"?`It ran away on its own oil ${Math.round(et.raX*3.28084)} ft out and nobody pulled the kill switch: ${et.raWin.toFixed(1)} s later it went past ${Math.round(et.rpm).toLocaleString()} rpm and came apart. Disqualified.`:et.broke==="turbo"?`The turbine inlet sat at ${Math.round(et.egtPeak)} °C: past what the hot side takes for that long. It let go under the sled.`:et.broke==="piston"?`Exhaust held ${Math.round(et.egtPeak)} °C for seconds on end: a diesel crown can't shed that. A piston melted. Less fuel, more air (bigger turbo, intercooler), or shorter bursts.`:et.broke==="driveline"?`${et.dtMsg} ${Math.round(t)} ft down the track: the ${drivetrain(o.dtId).n} drivetrain is rated for ${Math.round(o.dtCap)} N·m and the sled asked for ${Math.round(et.dtO*o.dtCap)}. The engine is fine. Fit a stronger drivetrain, or feather the pedal.`:et.broke==="worn"?`Something tired let go ${Math.round(t)} ft down the track: the build was past its pass budget. Freshen it before the next hook.`:`The engine let go under load ${Math.round(t)} ft down the track: the dyno sheet already said it was past a limit.`)
if(et.full)e.push("Full pull: the box was still moving at 300 ft.")
if(et.killed&&et.raOn)e.push(`Ran away ${Math.round(et.raX*3.28084)} ft out: killed it ${et.raT.toFixed(1)} s later at ${et.killRpm.toLocaleString()} rpm. Good kill: the engine lives. Scored where it stopped.`)
else if(et.killed)e.push(`Killed it at ${Math.round(et.killX*3.28084)} ft: scored where it stopped.`)
if(o.track)e.push(`Track: ${pullTrackName(o.track)} (moisture ${Math.round(o.track.moist*100)}%, cut ${Math.round((o.track.cut||0)*100)}%).`)
if(et.spinT>1.5)e.push(`Spun the tyres for ${et.spinT.toFixed(1)} s past ${Math.round(100*(a[1]+.12))}% slip: ${n}s dig instead of bite. Feather the pedal to hold ${Math.round(a[0]*100)}–${Math.round(a[1]*100)}% slip, or a taller gear.`)
if(et.dig>.5)e.push("Dug in: the hole under the tyres cost grip for the rest of the pull.")
if(et.hopT>1)e.push(`Hopped for ${et.hopT.toFixed(1)} s: the ${o.hitch}" hitch lifts the front faster than ${Math.round(o.ballast)} kg of ${o.ballPos>.5?"ballast set back":"front weight"} holds it. Lower the hitch${o.ballPos>.2?", move the weight forward":" or hang more weight on the bracket"}${s>.15?`, or air the tyres up from ${i} psi: a soft sidewall winds up and bounces`:""}.`)
else if(et.frontUpT>.8)e.push(`Front wheels off the dirt for ${et.frontUpT.toFixed(1)} s: the chain is lifting the nose. More front ballast.`)
if(!et.full&&!et.broke&&et.stopWhy==="bogged")e.push(`Bogged to a stop at ${Math.round(et.rpm).toLocaleString()} rpm with the pedal down: the sled outweighed the engine. ${et.slip<.1?"The tyres still had grip: more torque, a lower gear, or a converter for the multiplication.":""}`)
if(!et.full&&et.stopWhy==="spun")e.push("Stopped with the tyres still turning: out of traction. More weight on the driven tyres, a hitch that plants them harder, or a bitier tyre.")
if(!et.full&&et.stopWhy==="lifted")e.push("Lifted with the truck nearly stopped: the sled won. Keep some pedal in to the end.")
if(et.sweetT>4&&!et.full)e.push(`${et.sweetT.toFixed(1)} s in the slip sweet spot: the tyres were working.`)
if(N&&q&&et.maxV>0){const t=et.trace.findIndex(t=>t.t>0)
if(t>=0&&et.boost<.6*H&&!et.broke)e.push(`Only ${et.boost.toFixed(1)} of ${H.toFixed(1)} bar at the stop: the turbo was falling off with the rpm.`)}if(l<1&&et.bogT>1.5&&!et.full&&!et.broke)e.push(`The throttle stop held it to ${Math.round(l*100)}% while it bogged: open the stop up if the tyres had grip to spare.`)
if(et.smokeMax>.7)e.push("Black smoke all the way: more fuel than air. It looks the part; it is also heat in the pistons.")
return{distM:+et.x.toFixed(2),distFt:t,full:et.full,maxMph:+(et.maxV*2.23694).toFixed(1),peakSlip:+et.peakSlip.toFixed(3),peakEgt:Math.round(et.egtPeak),broke:et.broke,failKind:et.broke?et.failKind:null,trace:et.trace,smokeMax:+et.smokeMax.toFixed(2),time:+et.t.toFixed(1),stopWhy:et.stopWhy,spinT:+et.spinT.toFixed(1),sweetT:+et.sweetT.toFixed(1),hopT:+et.hopT.toFixed(1),frontUpT:+et.frontUpT.toFixed(1),dig:+et.dig.toFixed(2),boxFrac:+et.boxFrac.toFixed(3),psi:i,thrMax:l,endRpm:Math.round(et.rpm),ratio:+T.toFixed(1),mphGear:w,sweet:a,reasons:e,cls:o.cls,dtMsg:et.dtMsg||undefined,veh:o,tyre:m.n,sledK:I,runaway:et.raOn?{ftAt:Math.round(et.raX*3.28084*10)/10,killed:et.killed,react:et.killed?+et.raT.toFixed(2):null,win:+et.raWin.toFixed(2),grenade:et.broke==="runaway"}:null,killed:et.killed,track:o.track||null}}return{st:et,step:ut,result:pt,kill:ct,ratio:T,sweet:et.sweet,full:PULL_FULL}}function pullPass(t,e,a){const n=pullRun(t,e)
let o=1
if(a==="auto"){const t=pullDriver(e&&e.seed)
while(!n.st.done){if(t.kill(n.st))n.kill()
n.step(.02,t.foot(n.st))}return n.result()}while(!n.st.done){if(a==="feather"){const t=n.st.slip,e=n.st.sweet
o=t>e[1]+.04?Math.max(0,o-.08):t<e[1]?Math.min(1,o+.05):o}n.step(.02,o)}return n.result()}function pullDriver(t,e){const a=pullRng((t>>>0^1540483477)>>>0),n=clamp(e==null?1:+e,0,1),o=(t,e)=>t+(e-t)*n
const r=o(.1+.12*a(),.45),i=o(.9+.2*a(),2),s=a(),l=o(.6+.4*s,.6+.2*s),h=a(),c=.5+.9*a()
const u=o(.4,.6),p=o(.3,.6)
let d=0,f=null
function m(t){if(t.done||t.raOn||t.killed)return 0
if(t.phase==="stage"){d=.55
return d}const e=t.slip,a=t.sweet,n=a[0]+r*(a[1]-a[0])
if(e>a[1]+.03)d-=(.05+.5*(e-a[1]))*i
else if(e>n&&t.v>.4)d-=.012*i
else d+=(t.t<1.2?.035:.025)*i
if(t.hop>.3||t.lift>.95)d-=.03
d=clamp(d,t.t>1?p:u,1)
return d}function g(t){if(!t.raOn||t.killed||t.done)return false
if(f==null)f=l+(h<(1-n)*(.06+.24*clamp((2.1-t.raWin)/.6,0,1))?c:0)
return t.raT>=f}return{foot:m,kill:g,react:()=>f}}function bogRun(t,e){const a=BOG_CLASSES[e&&e.cls]||BOG_CLASSES.street,n=a.veh
const o=Object.assign({cls:a.id,gear:1,tyre:n.tyres[n.tyres.length-1],redline:3200,idle:750,seed:1,noFail:false,night:null},e||{})
const r=o.night||bogNight(o.seed),i=r.len,s=r.cons,l=n.pitK||1
const h=t.rpms,c=t.torque,u=h.length,p=pullRng(o.seed)
const d=(t,e)=>{if(e<=h[0])return t[0]
if(e>=h[u-1])return t[u-1]
let a=1
while(h[a]<e)a++
const n=(e-h[a-1])/(h[a]-h[a-1])
return t[a-1]+n*(t[a]-t[a-1])}
const f=t=>t<=h[0]?c[0]*Math.max(.3,t/h[0]):d(c,t)
const m=BOG_TYRES[o.tyre]||BOG_TYRES.mt,g=9.81,M=n.tyreDia*.0254/2,b=a.gears
const k=clamp(Math.round(+o.gear||0),0,b.length-1),x=b[k][1]
const w=o.redline*2*Math.PI/60/(x*.44704/M)
const T=n.trans!=="clutch",v=T?.88:.93
const y=Math.max(.5,(t.VdEq||t.Vd||2e3)/1e3)
const A=.12+.07*y,F=4*(18+30*M)*M*M*.6
const S=n.mass+230*Math.min(1.6,y/5)
const R=t.peakTqRpm||o.redline*.55
const L=T?clamp(.45*R+.22*o.redline,o.idle+350,o.redline*.75):clamp(.5*o.redline,o.idle+500,o.redline*.8)
const P=clamp(Math.max(o.idle+450,.55*R),o.idle+300,o.redline*.7),_=o.idle*.62
const C=o.redline*1.03,E=.1*(t.peakTq||300)
const O=t.aspKind||"na",$=+t.boostTarget||0
let D=O!=="na"&&$>0&&Array.isArray(t.naTorque)&&t.naTorque.length===u&&Array.isArray(t.boostCurve)&&t.boostCurve.length===u
let I=null
if(D){I=new Array(u)
const e=[]
for(let a=0;a<u;a++){const n=t.boostCurve[a]
if(n>Math.max(.1,.15*$)){I[a]=Math.max(0,c[a]-t.naTorque[a])/n
e.push(a)}else I[a]=null}if(!e.length)D=false
else for(let a=0;a<u;a++)if(I[a]==null){let n=e[0]
for(const t of e)if(Math.abs(t-a)<Math.abs(n-a))n=t
I[a]=I[n]*Math.max(0,t.naTorque[a])/Math.max(1,t.naTorque[n])}}const K=D&&O==="turbo",H=Math.max.apply(null,c)*1.06,q=t.turboMm||54
const G=(.25+1*clamp((q-46)/52,0,1.2))*(t.turboUnits===2&&!t.compound?.78:1)*clamp(Math.pow(2.5/y,.3),.55,1.5)*(t.vgt?.72:1)
const N=t.peakHpRpm||o.redline*.85,B=e=>D?Math.max(0,d(t.boostCurve,e)):0
function V(e){if(!D)return f(e)
const a=f(e),n=ot.boost-B(e),o=d(I,e)
return n>=0?Math.min(a+o*n,Math.max(H,a)):Math.max(d(t.naTorque,e),a+o*n)}function W(e,a,n){if(!D){ot.boost=0
return}const o=Math.min($,B(a)*Math.pow(clamp(n,0,1),K?1.5:1))
let r=.05
if(K){r=o>ot.boost?G/Math.pow(clamp(a*Math.max(.15,n)/N,.08,1.3),.75):.35
if(t.compound&&o>ot.boost)r*=ot.boost>.5*$?1.35:.7}ot.boost=clamp(ot.boost+(o-ot.boost)*(1-Math.exp(-e/Math.max(.03,r))),0,$)}const U=t=>t>=P?1:clamp(.5+.5*(t-_)/Math.max(1,P-_),.25,1)
function j(t,e){let a=e*V(t)*U(t)-(1-e)*E*clamp(t/o.redline,.3,1)
if(t>o.redline)a=Math.min(a,e*V(o.redline)*clamp((C-t)/(C-o.redline),0,1))
return a}function Y(t,e,a,n){const o=Math.abs(t)
return Math.sign(t||1)*e*(o<a?Math.pow(Math.sin(Math.PI/2*o/a),.7):1-n*Math.pow(clamp((o-a)/(1-a),0,1),.8))}const z=Array.isArray(t.egtCurve)&&t.egtCurve.length===u
const X=t.egtLimitC||(t.diesel?900:960)
const Q=e=>{const a=(t.tests||[]).find(t=>t.id===e)
return a?a.util:0}
const J=Math.max(60,Math.min(t.peakHp||250,a.field.hp*1.4)*.7457),Z=(7+2.6*y)*1e3,tt=J*1e3*.5/62
const et=t.diesel?.42:.52
const at=[Math.max(.05,m.sp-.06),m.sp+.1],nt=m.sp+.28+.1*m.paddle
const ot={t:0,tPit:null,tOut:null,x:-n.runup,v:0,w:0,rpm:o.idle,thr:0,foot:0,slip:0,phase:"stage",done:false,cleared:false,boost:0,egt:420,egtPeak:420,egtDose:0,cool:88+9*clamp(Q("cooling"),0,1.2),coolPeak:0,hotT:0,radPack:0,pack:0,dig:0,sink:0,depth:0,mudKg:0,y:0,vy:0,air:false,airT:0,belly:0,hz:-1,hzHit:[],slaps:0,slapK:0,bogT:0,spinT:0,sweetT:0,packT:0,stuckT:0,limT:0,maxV:0,entryV:null,peakSlip:0,broke:null,failKind:null,failAt:Infinity,stopWhy:null,stalled:false,trace:[],Ft:0,Fd:0,ai:.6,coupled:false,sweet:at,bogBand:[Math.round(_),Math.round(P)]}
ot.coolPeak=ot.cool
if(!o.noFail&&t.fails&&t.fails.length){const e=(t.tests||[]).find(e=>e.name===t.fails[0])
ot.failKind=e?e.id:"rod_tension"
ot.failAt=1.2+p()*4.5}const rt=1+p()*2
const it=.95+.1*pullRng((o.seed>>>0^5370035)>>>0)()
let st=-1,lt=0,ht=0
function ct(t){for(let e=0;e<r.hz.length;e++){const a=r.hz[e]
if(Math.abs(t-a.x)<a.w/2)return e}return-1}function ut(e){ot.foot+=(clamp(ot.thr,0,1)>ot.foot?1/.3:-1/.2)*e
ot.foot=clamp(ot.foot,0,1)
const a=ot.stalled?0:ot.foot
if(ot.phase==="stage"){ot.t=0
ot.rpm+=(o.idle+300*ot.foot-ot.rpm)*Math.min(1,e*4)
W(e,ot.rpm,.05)
if(ot.thr>.05)ot.phase="runup"
return}ot.t+=e
ht+=e
const h=ot.x>=0&&ot.x<i
if(ot.x>=0&&ot.phase==="runup"){ot.phase="pit"
ot.tPit=ot.t
ot.entryV=ot.v
ot.slapK=1+ot.v/6}const c=h?ct(ot.x):-1,u=c>=0?r.hz[c]:null
let p=h?bogDepth(r,ot.x)*l:0
if(u&&u.kind==="rut")p+=u.h
ot.depth=p
if(c>=0&&ot.hzHit.indexOf(c)<0){ot.hzHit.push(c)
ot.hz=c
if(u.kind==="bump"){if(ot.v>2.5){ot.vy=Math.max(ot.vy,u.h*ot.v*.75)
ot.slapK=Math.max(ot.slapK,.6)}}else{ot.vy-=Math.min(1.2,.08*ot.v)
ot.slapK=Math.max(ot.slapK,.5+ot.v/10)}}const f=h?p*(.5+.38*(1-s))*(1-.3*clamp(ot.v/16,0,1))+ot.dig*.32*M:0
ot.sink+=(f-ot.sink)*Math.min(1,e*(f>ot.sink?7:3))
const b=clamp(ot.sink/M,0,1.6)
ot.vy-=g*e
ot.y+=ot.vy*e
if(ot.y<=0){if(ot.vy<-1.4){ot.slapK=Math.max(ot.slapK,Math.min(1.5,-ot.vy/3))
ot.slaps++}ot.y=0
ot.vy=ot.vy<-.5?-ot.vy*.22:0}ot.air=ot.y>.04
if(ot.air)ot.airT+=e
const k=n.clear-(u&&u.kind==="rut"?u.h*.9:0)-(u&&u.kind==="bump"&&ot.v<3?u.h*1.5:0)-ot.dig*.42*M
ot.belly=h?clamp(-k/.12,0,.9):0
ot.wade=h?clamp((ot.sink-n.clear)/.3,0,1):0
const x=S+ot.mudKg,y=x*g
const R=ot.w*w*60/(2*Math.PI)
if(!T&&!ot.locked&&R>=Math.max(o.idle+600,.38*o.redline))ot.locked=true
let C=T?o.idle+(L-o.idle)*a:!ot.locked?o.idle+(L-o.idle)*Math.max(a,.3):0
if(ot.stalled)C=0
ot.coupled=R>=C
let E=ot.coupled?R:ot.rpm+(C-ot.rpm)*Math.min(1,e/.2)
W(e,E,a)
let O=ot.stalled?0:j(E,a),$
if(ot.coupled)$=O*w*v
else{const t=clamp(R/Math.max(1,E),0,1),e=T?1+1*clamp(1-t/.85,0,1):1
$=Math.max(0,O)*e*w*(T?.84:.92)}ot.rpm=E
if(!T&&ot.coupled&&!ot.stalled&&ot.rpm<_&&ot.t>1){ot.stalled=true}if(ot.rpm>o.redline*1.005)ot.limT+=e
const D=ot.w*M,I=Math.max(Math.abs(D),Math.abs(ot.v),1),H=(D-ot.v)/I
ot.slip=clamp(H,0,1)
const q=ot.air?0:y*(1-ot.belly)*(1+clamp(-ot.vy,0,2)*.15),G=q*(1-n.front+n.front*n.drive)
let N,B=0
if(h){const t=(.84+.3*s)*clamp(1.15-.25*b,.7,1.1)
const e=Y(H,m.mu*t,m.sp,m.fall)*(1-.55*ot.pack)*(1-.32*ot.dig*m.dig)
const a=Math.max(0,D-ot.v)
B=m.paddle*170*(n.width/2)*clamp(b,.15,1.1)*Math.pow(a,1.55)*(ot.air?0:1)*(1-.4*ot.pack)
B=Math.min(B,G*.9)
N=(e*G+B)*it}else N=Y(H,.78,.13,.3)*G
ot.Ft=N
const V=h?130*b*(.5+s)*Math.min(25,Math.abs(D))*(n.width/2):0
const U=F+(ot.coupled&&!ot.stalled?A*w*w:0)
ot.w+=($-(N+V)*M)/U*e
if(ot.w<0)ot.w=0
if(!ot.coupled&&ot.w*w*60/(2*Math.PI)>C)ot.w=Math.min(ot.w,C*2*Math.PI/60/w*1.001)
if(ot.stalled)ot.w=Math.min(ot.w,ot.v/M)
const Q=h?.06+.42*b*(.5+.9*s):.03
const J=h?95*n.width*(ot.sink+.5*ot.wade*n.clear)*ot.v*ot.v*(.7+.6*s):0
const ut=(ot.air?.3:1)*Q*y+J+.62*y*ot.belly+.6*ot.v*ot.v
ot.Fd=ut
let dt=(N-ut)/x
if(ot.v<=0&&dt<0)dt=0
ot.v=Math.max(0,ot.v+dt*e)
ot.x+=ot.v*e
ot.acc=dt
ot.maxV=Math.max(ot.maxV,ot.v)
if(h)ot.peakSlip=Math.max(ot.peakSlip,ot.slip)
if(h){const t=D*D/M
ot.pack+=e*((1-ot.pack)*s*.9*(1-m.clean*.6)*(t<120?1:.35)-ot.pack*clamp((t-60)/220,0,2)*(.35+m.clean)*1.6)
ot.pack=clamp(ot.pack,0,1)
if(ot.pack>.45)ot.packT+=e
if(ot.slip>nt)ot.dig=Math.min(1,ot.dig+e*(ot.slip-nt)*1.5*m.dig*(.6+s))
else ot.dig=Math.max(0,ot.dig-e*ot.v*.09)
if(ot.slip>nt)ot.spinT+=e
else if(ot.slip>=at[0]&&ot.slip<=at[1]+.06)ot.sweetT+=e
ot.mudKg=Math.min(260,ot.mudKg+e*(6+14*s)*b*Math.min(2,Math.abs(D)/6))
ot.radPack=clamp(ot.radPack+e*(.015+.1*clamp(b,0,1.2)*clamp(Math.abs(D)/10,0,1.6))*(.5+s),0,1)}const ft=Math.max(0,O)*ot.rpm*2*Math.PI/60
const mt=.28+.72*clamp(ot.v/14,0,1)
ot.cool+=e*(et*ft-tt*(ot.cool-30)*mt*(1-.78*ot.radPack))/Z
ot.coolPeak=Math.max(ot.coolPeak,ot.cool)
if(ot.cool>122)ot.hotT+=e
else ot.hotT=Math.max(0,ot.hotT-e*.5)
const gt=(z?d(t.egtCurve,ot.rpm):t.diesel?720:800)*(.5+.5*a)+(ot.rpm<P&&a>.7?70:0)
ot.egt+=(gt-ot.egt)*(1-Math.exp(-e/3.5))
ot.egtPeak=Math.max(ot.egtPeak,ot.egt)
if(ot.egt>X)ot.egtDose+=e*(ot.egt-X)/60
if(a>.6)lt+=e
if(h&&ot.rpm<P&&a>.7)ot.bogT+=e
if(!o.noFail&&!ot.broke){if(ot.failKind&&lt>=ot.failAt)ot.broke=ot.failKind
else if(o.wornAt&&lt>=o.wornAt)ot.broke="worn"
else if(ot.hotT>1.4)ot.broke="head_lift"
else if(ot.egtDose>rt)ot.broke=K&&(t.egtLimitC||0)<=ot.egt?"turbo":t.diesel?"piston":"crown_temp"
if(ot.broke){ot.failKind=ot.broke
ot.stopWhy="broke"}}if(ot.t-st>=.1){st=ot.t
ot.trace.push({t:+ot.t.toFixed(1),x:+ot.x.toFixed(2),v:+ot.v.toFixed(2),rpm:Math.round(ot.rpm),slip:+ot.slip.toFixed(3),throttle:+a.toFixed(2),d:+ot.depth.toFixed(2),cool:Math.round(ot.cool),egt:Math.round(ot.egt),pack:+ot.pack.toFixed(2),dig:+ot.dig.toFixed(2),sink:+ot.sink.toFixed(2),y:+ot.y.toFixed(2),w:+ot.w.toFixed(1)})}ot.thrNow=a
if(ot.x>=i){ot.cleared=true
ot.tOut=ot.t
ot.stopWhy="cleared"
pt()
return}if(ot.broke){pt()
return}if(ot.stalled&&ot.v<.1){ot.stopWhy="stalled"
pt()
return}if(ot.phase==="pit"&&ot.v<.12){if((ot.stuckT+=e)>1.5){ot.stopWhy=ot.belly>.45?"highcentre":ot.dig>.45?"dug":ot.rpm<P&&a>.6?"bogged":a<.25?"lifted":ot.pack>.6?"packed":"stuck"
pt()
return}}else ot.stuckT=0
if(ot.phase==="runup"&&ot.t>25){ot.stopWhy="time"
pt()
return}if(ot.t>60){ot.stopWhy="time"
pt()}}function pt(){ot.done=true
ot.phase="done"
ot.distM=clamp(ot.x,0,i)}function dt(t,e){if(e!=null)ot.thr=clamp(+e||0,0,1)
t=Math.min(.25,Math.max(0,t))
while(t>1e-9&&!ot.done){const e=Math.min(.002,t)
t-=e
ut(e)}return ot}function ft(t){const e=t==null?1:t
if(ot.phase==="stage")return 1
if(ot.phase==="runup"){ot.ai=ot.slip>.22?Math.max(.5,ot.ai-.04):Math.min(1,ot.ai+.05)
return ot.ai}const a=at[1]+.04+.12*(1-e),n=ot.rpm<P*(1+.18*(1-e))
if(ot.slip>nt-.04*(1-e)&&!n)ot.ai=Math.max(.35,ot.ai-.05*(.5+e))
else if(n||ot.slip<a)ot.ai=Math.min(1,ot.ai+.06)
return ot.ai}function mt(){const t=[],e=m.n.toLowerCase(),a=ot.cleared?+(ot.tOut-ot.tPit).toFixed(2):null
const l=+clamp(ot.x,0,i).toFixed(2)
if(ot.broke)t.push(ot.broke==="head_lift"?`The water hit ${Math.round(ot.coolPeak)} °C with the radiator ${Math.round(ot.radPack*100)}% packed with mud: it lifted the head. A bigger radiator margin, or less time spinning in the deep end.`:ot.broke==="turbo"?`The turbine inlet sat at ${Math.round(ot.egtPeak)} °C, lugging in the mud: the hot side let go.`:ot.broke==="piston"||ot.broke==="crown_temp"?`Exhaust held ${Math.round(ot.egtPeak)} °C, loaded down in the mud below its band: a piston crown gave up.`:ot.broke==="worn"?`Something tired let go ${Math.round(l)} m into the pit: the build was past its pass budget.`:`The engine let go under load ${Math.round(l)} m into the pit: the dyno sheet already said it was past a limit.`)
if(ot.cleared)t.push(`Through the pit in ${a.toFixed(2)} s: ${i} m of ${r.name} mud.`)
if(ot.stopWhy==="bogged")t.push(`Bogged down at ${Math.round(ot.rpm).toLocaleString()} rpm: under the ${ot.bogBand[1].toLocaleString()} rpm band the engine can't hold its torque. A shorter gear keeps it up on the cam; more wheel speed in the deep end.`)
if(ot.stopWhy==="stalled")t.push(`Stalled: the clutch truck dragged the engine under ${Math.round(_)} rpm. Keep the wheels turning: let it spin rather than lug.`)
if(ot.stopWhy==="highcentre")t.push(`High-centred: the frame sat down on the mud with ${Math.round(n.clear*100)} cm of clearance and the tyres lost their load. Carry speed over the ridges and through the ruts.`)
if(ot.stopWhy==="dug")t.push(`Dug in: ${ot.spinT.toFixed(1)} s spinning past ${Math.round(nt*100)}% slip. The ${e}s dug a hole instead of driving; feather it to keep them on top.`)
if(ot.stopWhy==="packed")t.push(`The ${e}s packed solid with mud: too slow to throw it out. Some wheel speed cleans the lugs.`)
if(ot.stopWhy==="lifted")t.push("Lifted in the pit: the mud stopped it dead. In a bog you stay in it.")
if(ot.stopWhy==="stuck"&&!ot.broke)t.push(`Ran out of momentum ${l.toFixed(1)} m in: the mud's drag beat what the tyres could put down.`)
if(ot.entryV!=null)t.push(`Hit the mud at ${(ot.entryV*2.23694).toFixed(0)} mph after a ${n.runup} m run-up${ot.entryV<6?": not much momentum to carry":""}.`)
if(ot.packT>1.5&&ot.stopWhy!=="packed")t.push(`Lugs packed for ${ot.packT.toFixed(1)} s: ${s>.6?"sticky clay grabs a slow tyre":"slow wheels fill up"}.`)
if(ot.radPack>.6&&ot.broke!=="head_lift")t.push(`Radiator ${Math.round(ot.radPack*100)}% packed by the end · water ${Math.round(ot.coolPeak)} °C peak.`)
if(ot.airT>.3)t.push(`Airborne ${ot.airT.toFixed(1)} s off the ridges${ot.limT>.3?": on the limiter while the wheels were in the air":""}.`)
if(ot.sweetT>2&&!ot.cleared)t.push(`${ot.sweetT.toFixed(1)} s with the slip in the ${Math.round(at[0]*100)}–${Math.round(at[1]*100)}% band.`)
return{cleared:ot.cleared,pitT:a,distM:l,distFt:+(l*3.28084).toFixed(1),len:i,mud:r.name,cons:s,night:{len:i,cons:s,name:r.name,d0:r.d0,seed:r.seed,hz:r.hz},entryMph:ot.entryV!=null?+(ot.entryV*2.23694).toFixed(1):0,maxMph:+(ot.maxV*2.23694).toFixed(1),avgMph:ot.cleared?+(i/a*2.23694).toFixed(1):null,peakSlip:+ot.peakSlip.toFixed(3),peakEgt:Math.round(ot.egtPeak),coolPeak:Math.round(ot.coolPeak),radPack:+ot.radPack.toFixed(2),pack:+ot.pack.toFixed(2),dig:+ot.dig.toFixed(2),mudKg:Math.round(ot.mudKg),broke:ot.broke,failKind:ot.broke?ot.failKind:null,stopWhy:ot.stopWhy,time:+ot.t.toFixed(1),spinT:+ot.spinT.toFixed(1),sweetT:+ot.sweetT.toFixed(1),bogT:+ot.bogT.toFixed(1),airT:+ot.airT.toFixed(1),slaps:ot.slaps,trace:ot.trace,sweet:at,digS:+nt.toFixed(2),bogBand:ot.bogBand,ratio:+w.toFixed(1),mphGear:x,gearName:b[k][0],tyre:m.n,cls:o.cls,reasons:t,veh:{cls:o.cls,gear:k,tyre:o.tyre}}}return{st:ot,step:dt,auto:ft,result:mt,ratio:w,night:r,len:i,sweet:at,digS:nt,bogBand:ot.bogBand,runup:n.runup}}function bogPrep(t,e,a){return dragPrep(t,e,a)}function bogPass(t,e,a){const n=bogRun(t,e)
let o=0
while(!n.st.done&&o++<2e4)n.step(.02,n.auto(a))
return n.result()}function bogAiRes(t,e,a){const n=pullRng(a),o=e?3e3+Math.round(n()*6)*100:5600+Math.round(n()*14)*100,r=o*(e?.6:.64)*(.9+.2*n())
const i=[],s=[]
for(let t=1e3;t<=o+1;t+=250){i.push(t)
s.push(Math.max(.35,1-.95*Math.pow((t-r)/o,2)))}let l=0,h=0
for(let t=0;t<i.length;t++)if(s[t]*i[t]>l){l=s[t]*i[t]
h=t}const c=t*7121/l,u=s.map(t=>t*c)
return{rpms:i,torque:u,peakTq:c,peakTqRpm:Math.round(r),peakHp:t,peakHpRpm:i[h],redline:o,diesel:!!e,VdEq:e?6600:5700,fails:[],tests:[],aspKind:"na"}}function roadPrep(t,e){t=Object.assign({},DEFAULT_CFG,t||{})
const a=Object.assign({},e)
const n=OPT.asp[t.asp]||OPT.asp.na
a.aspKind=n.kind
a.compound=!!n.compound
a.turboUnits=n.kind==="turbo"?n.units||1:0
a.turboMm=n.kind==="turbo"||n.kind==="centrifugal"?TURBO_MM[t.turboSize]||54:0
a.boostTarget=n.kind==="na"?0:t.boost
if(!Array.isArray(a.naTorque)||a.naTorque.length!==a.rpms.length)a.naTorque=n.kind==="na"?a.torque.slice():a.torque.map((t,e)=>t*1.013/(1.013+Math.max(0,(a.boostCurve||[])[e]||0)))
a.redline=t.redline
a.idle=isDiesel(t)?700:t.cam>60?1100:850
return a}function roadCar(t,e){e=e||{}
const a=e.car&&e.car.swap?e.car:null
const n=a||CHASSIS[e.ch]||CHASSIS.coupe,o=ROAD_TYRES[e.tyre]||ROAD_TYRES[n.tyre]
const r=clamp(+t.kg||n.eng,a?5:40,a?9e3:900),i=r-n.eng
const s=n.mass+i+75
const l=clamp((n.front*n.mass+i*n.xE+75*.45)/s,a?.1:.3,a?.9:.75),h=l-n.front
const c=clamp(1-1.2*Math.abs(h),.82,1),u=Math.pow(s/(n.mass+75),-.12)
const p=n.tyreDia*.0254/2,d=a?n.drive==="awd"?.9:n.drive==="fwd"?.94:.93:n.drive==="awd"?.8:.85,f=n.ratios.slice()
const m=t.redline||7e3
const g=(t.peakHp||100)*745.7*d,M=n.rr*s*ROAD_G
let b=5,k=250
for(let t=0;t<50;t++){const t=(b+k)/2
if(.5*ROAD_RHO*n.cdA*t*t*t+M*t>g)k=t
else b=t}const x=b,w=Math.min(t.peakHpRpm||m*.85,m)
const T=f[f.length-1]
let v=(a?Math.max(w,m*1.05):w)*2*Math.PI/60*p/(x*T)
v=clamp(v,.9,6.5)
const y=v
v=clamp(v*clamp(+e.finalK||1,.6,1.6),.7,8)
const A=e.tyre in ROAD_TYRES?e.tyre:n.tyre,F=o.mu*roadWetMu(A,e.wet)
const S={sw:!!a,ch:e.ch in CHASSIS?e.ch:"coupe",C:n,tyre:A,mu:F,wet:clamp(+e.wet||0,0,1),m:s,front:l,dFront:h,kBal:c,kLoad:u,muLat:F*c*u*.97,muLong:F*u*1.12,rw:p,eta:d,gears:f,fd:v,fdAuto:y,redline:m,idle:t.idle||850,cdA:n.cdA,clA:n.clA,crr:M,h:n.cgH,wb:n.wb,drive:n.drive,brake:n.brake,shift:n.shift*(a?.6:1)*dtShiftK(e.dtId),engKg:r,vPow:x,bal:h>.025?"under":h<-.025?"over":"neutral"}
if(+e.dtCap>0)S.dtCap=+e.dtCap
return roadSetup(S,e.setup,+e.bump||0)}const WK={bal:.05,a:2.6,b:.3,d:.4}
const SU_K={bbBase:-.25,bbW:4,bbCl:.08,bbF:.18,bbR:.12,psStock:32,psSo:.45,psM:2500,psK:.05,psRr:.2,dfBal:.2,dfX:{rwd:.3,fwd:.25,awd:.12},rhCl:.25,rhH:.06,rhBot:.3,rhBump:.1,rhHi:.02}
function roadSetup(t,e,a){const n=clamp(t.dFront*8,-.6,.6)
t.bias=n
t.su=null
t.bi=n
const o=setupNorm(e)
if(!o)return t
const r=.6+.8*o.st/100,i=o.sp/100*r+WK.bal*o.wg/100,s=i+n+SU_K.dfBal*o.df/100
const l=1-125e-7*(Math.pow(o.st-65,2)-225)
t.muLat*=l*(1-.1*(Math.abs(s)-Math.abs(n)))
const h=o.wg/100*(WK.a+WK.b*Math.min(2,Math.max(0,t.clA)))
const c=Math.max(t.clA+h,Math.min(t.clA,-.1))
t.cdA=Math.max(.3,t.cdA+WK.d*(c-t.clA))
t.clA=c
if(i<0&&t.drive!=="fwd")t.tK=.1*Math.min(1,-i)
else if(i>0&&t.drive==="fwd")t.tK=.08*Math.min(1,i)
const u=SU_K
if(o.rh){const e=o.rh/100,n=Math.max(0,-e),r=Math.max(0,n-u.rhBot)/(1-u.rhBot)
t.clA+=-e*u.rhCl*(1+Math.min(2,Math.max(0,t.clA)))
t.h*=1+u.rhH*e
t.muLat*=(1-u.rhBump*clamp(a||0,0,1)*r*r)*(1-u.rhHi*Math.max(0,e))}if(o.bb){const e=clamp(u.bbBase+t.dFront*u.bbW-u.bbCl*clamp(t.clA,0,2),-.6,.2),a=t=>u.bbF*t*t+(t<0?u.bbR*t*t:0)
t.kB=1-(a(o.bb/100-e)-a(-e))}if(o.ps!==u.psStock){const e=(u.psStock-o.ps)/8,a=clamp(u.psSo-(t.m-1400)/u.psM,-.2,.7),n=1-u.psK*(Math.pow(e-a,2)-a*a)
t.muLat*=n
t.muLong*=n
t.crr*=1+u.psRr*e}if(o.df)t.kD=(u.dfX[t.drive]||u.dfX.rwd)*o.df/100
t.su=o
t.bi=clamp(s,-1,1)
return t}function roadEngine(t,e){const a=t.rpms,n=t.torque,o=a.length
const r=(t,e)=>{if(e<=a[0])return t[0]
if(e>=a[o-1])return t[o-1]
let n=0,r=o-1
while(r-n>1){const t=n+r>>1
if(a[t]<=e)n=t
else r=t}const i=(e-a[n])/(a[r]-a[n])
return t[n]+i*(t[r]-t[n])}
const i=t=>t<=a[0]?n[0]*Math.max(.35,t/a[0]):r(n,t)
const s=10,l=Math.ceil(e.redline*1.02/s)+2,h=new Float64Array(l)
for(let t=0;t<l;t++)h[t]=i(t*s)
const c=t=>{const e=t/s,a=e|0
if(a>=l-1)return i(t)
const n=e-a
return h[a]+(h[a+1]-h[a])*n}
const u=t.aspKind||"na",p=+t.boostTarget||0
let d=u!=="na"&&p>0&&Array.isArray(t.naTorque)&&t.naTorque.length===o&&Array.isArray(t.boostCurve)&&t.boostCurve.length===o
let f=null
if(d){f=new Array(o)
const e=[]
for(let a=0;a<o;a++){const o=t.boostCurve[a]
if(o>Math.max(.1,.15*p)){f[a]=Math.max(0,n[a]-t.naTorque[a])/o
e.push(a)}else f[a]=null}if(!e.length)d=false
else for(let a=0;a<o;a++)if(f[a]==null){let n=e[0]
for(const t of e)if(Math.abs(t-a)<Math.abs(n-a))n=t
f[a]=f[n]*Math.max(0,t.naTorque[a])/Math.max(1,t.naTorque[n])}}const m=d&&u==="turbo",g=Math.max.apply(null,n)*1.06,M=t.turboMm||54,b=Math.max(.5,(t.Vd||2e3)/1e3)
const k=(.25+1*clamp((M-46)/52,0,1.2))*(t.turboUnits===2&&!t.compound?.78:1)*clamp(Math.pow(2.5/b,.3),.55,1.5)
const x=t.peakHpRpm||e.redline*.85
const w=t=>{const e=new Float64Array(l)
for(let a=0;a<l;a++)e[a]=t(a*s)
return a=>{const n=a/s,o=n|0
if(o>=l-1)return t(a)
if(o<0)return e[0]
const r=n-o
return e[o]+(e[o+1]-e[o])*r}}
const T=d?w(e=>Math.max(0,r(t.boostCurve,e))):()=>0,v=d?w(t=>r(f,t)):null,y=d?w(e=>r(t.naTorque,e)):null
const A={trans:d,bss:T,tq:(t,a)=>{if(t>e.redline*1.005)return 0
if(!d)return c(t)
const n=c(t),o=a-T(t),r=v(t)
return o>=0?Math.min(n+r*o,Math.max(g,n)):Math.max(y(t),n+r*o)},steadyTq:t=>t>e.redline*1.005?0:c(t),boost:(e,a,n,o)=>{if(!d)return 0
const r=Math.min(p,T(n)*Math.pow(clamp(o,0,1),m?1.5:1))
let i=.05
if(m){i=r>e?k/Math.pow(clamp(n*Math.max(.15,o)/x,.08,1.3),.75):.35
if(t.compound&&r>e)i*=e>.5*p?1.35:.7}return clamp(e+(r-e)*(1-Math.exp(-a/Math.max(.03,i))),0,p)}}
if(e.dtCap>0){const t=A.tq,a=A.steadyTq
A.tq=(a,n)=>Math.min(t(a,n),e.dtCap)
A.steadyTq=t=>Math.min(a(t),e.dtCap)}return A}const rpmOf=(t,e,a)=>e/t.rw*t.gears[a]*t.fd*60/(2*Math.PI)
function bestGear(t,e,a,n){let o=t.gears.length-1,r=-1
const i=t.sw?tractionF(t,a,0)*t.rw/(t.fd*t.eta):0
for(let s=0;s<t.gears.length;s++){const l=rpmOf(t,a,s)
if(l>t.redline*(n||.995))continue
let h=e.steadyTq(Math.max(l,t.idle))*t.gears[s]
if(t.sw&&h>i)h=i
if(t.sw?h>=r:h>r){r=h
o=s}}return o}const gearPull=(t,e,a,n)=>{const o=rpmOf(t,a,n)
return o>t.redline?0:e.steadyTq(Math.max(o,t.idle))*t.gears[n]}
function tractionF(t,e,a){const n=.5*ROAD_RHO*t.clA*e*e,o=t.m*ROAD_G,r=t.muLong*Math.sqrt(Math.max(0,1-a*a))*(t.tK?1-t.tK*a:1)*(t.kD?1+t.kD*a:1),i=t.h/t.wb
if(t.drive==="awd")return r*(o+n)*.98
if(t.drive==="fwd")return r*(o*t.front+n*.45)/(1+r*i)
return r*(o*(1-t.front)+n*.55)/Math.max(.3,1-r*i)}function brakeF(t,e,a){const n=.5*ROAD_RHO*t.clA*e*e,o=t.m*ROAD_G
return Math.min(t.brake*o,t.muLong*(o+Math.max(0,n)))*Math.sqrt(Math.max(0,1-a*a))*(t.kB||1)}const mEff=(t,e)=>{const a=t.gears[e]*t.fd
return 1.04+(t.sw?6e-4:8e-4)*a*a}
const dragF=(t,e)=>.5*ROAD_RHO*t.cdA*e*e+t.crr
function roadRun(t,e){const a=roadCar(t,e),n=roadEngine(t,a),o=a.m
const r={car:a}
const i=clamp(Math.max(a.idle+1200,(t.peakTqRpm||3e3)*.75),a.idle+600,a.redline*.8)
let s=0,l=0,h=0,c=0,u=0,p=n.bss(i)*.35,d=0,f=null,m=null,g=null,M=null,b=null
const k=.01
while(h<60&&(M==null||g==null&&h<40)){let t=0,e
const r=rpmOf(a,s,c)
if(u>0){u-=k
e=r
if(u<=0)c++}else{const o=bestGear(a,n,s)
if(o>c&&s>1){u=a.shift}e=Math.max(r,c===0?i:a.idle)
t=n.tq(e,p)*a.gears[c]*a.fd*a.eta/a.rw
const l=tractionF(a,s,0)
if(t>l){const e=t/l-1,n=a.sw?.12+.035*s:0
if(e>n){d+=k
t=a.sw?l*(1-.08*Math.min(1,(e-n)/.6)):l}else t=l}}p=n.boost(p,k,e,u>0?.7:1)
const x=(t-dragF(a,s))/(o*mEff(a,c))
s=Math.max(0,s+x*k)
l+=s*k
h+=k
if(f==null&&s>=26.8224)f=h
if(m==null&&s>=27.7778)m=h
if(g==null&&s>=55.5556)g=h
if(b==null&&l>=201.168)b={t:h,kmh:s*3.6}
if(M==null&&l>=402.336)M={t:h,kmh:s*3.6,mph:s*2.23694}}r.zero60=f
r.zero100=m
r.zero200=g
r.quarter=M
r.eighth=b
r.spinT=+d.toFixed(2)
let x=0,w=a.gears.length-1,T="drag"
for(let t=5;t<250;t+=.1){let e=false,o=-1
for(let r=0;r<a.gears.length;r++){const i=rpmOf(a,t,r)
if(i>a.redline)continue
const s=n.steadyTq(Math.max(i,a.idle))*a.gears[r]*a.fd*a.eta/a.rw
if(s>dragF(a,t)){e=true
o=r}}if(!e)break
x=t
w=o}if(rpmOf(a,x+.15,w)>a.redline&&w===a.gears.length-1)T="redline"
r.top={kmh:+(x*3.6).toFixed(1),mph:+(x*2.23694).toFixed(1),gear:w+1,limit:T}
s=80/3.6
h=0
c=bestGear(a,n,s)
p=n.bss(rpmOf(a,s,c))*.15
u=0
while(s<120/3.6&&h<40){let t=0
const e=rpmOf(a,s,c)
if(u>0){u-=k
if(u<=0)c++}else{if(bestGear(a,n,s)>c)u=a.shift
t=Math.min(n.tq(e,p)*a.gears[c]*a.fd*a.eta/a.rw,tractionF(a,s,0))}p=n.boost(p,k,e,u>0?.7:1)
s+=(t-dragF(a,s))/(o*mEff(a,c))*k
h+=k}r.roll80120=s>=120/3.6?+h.toFixed(2):null
s=100/3.6
l=0
while(s>0){const t=(brakeF(a,s,0)+dragF(a,s))/o
l+=s*.002
s-=t*.002}r.brake100=+l.toFixed(1)
return r}function lapSim(t,e,a){const n=roadTrack(a),o=n.N,r=n.ds,i=roadCar(t,n.bump?Object.assign({},e,{bump:n.bump}):e),s=roadEngine(t,i),l=i.m
const h=new Float64Array(o)
let c=0
const u=.5*ROAD_RHO*i.clA/l
for(let t=0;t<o;t++){const e=Math.abs(n.k[t])
if(e<1e-6){h[t]=150
continue}const a=e-i.muLat*u
h[t]=a<=0?150:Math.min(150,Math.sqrt(i.muLat*ROAD_G/a))
if(h[t]<h[c])c=t}const p=t=>i.muLat*(ROAD_G+u*t*t)
const d=(t,e)=>Math.min(1,e*e*Math.abs(n.k[t])/p(e))
const f=Float64Array.from(h)
for(let t=0;t<2*o;t++){const e=((c-t)%o+o)%o,a=(e+1)%o
const n=f[a],s=d(a,n),h=(brakeF(i,n,s*.98)+dragF(i,n))/l
const u=Math.sqrt(n*n+2*h*r)
if(u<f[e])f[e]=u}const m={v:new Float32Array(o),g:new Uint8Array(o),rpm:new Float32Array(o),thr:new Float32Array(o),brk:new Float32Array(o),bst:new Float32Array(o),t:new Float64Array(o+1),ax:new Float32Array(o),ay:new Float32Array(o),lim:new Uint8Array(o)}
let g=f[c],M=bestGear(i,s,g),b=0,k=0,x=0,w=0
const T=(t,e)=>2*r/Math.max(.5,t+e)
for(let t=0;t<2*o;t++){const e=(c+t)%o,a=(e+1)%o,h=t>=o
const u=d(e,g),p=tractionF(i,g,Math.min(.995,u))
let v=Math.max(rpmOf(i,g,M),i.idle),y=0
if(b<=0){const t=bestGear(i,s,g),e=bestGear(i,s,g,.9)
if(t>M){b=i.shift
if(h)x++}else if(e<M&&gearPull(i,s,g,e)>1.12*gearPull(i,s,g,M)){M=e
v=Math.max(rpmOf(i,g,M),i.idle)}}if(b<=0)y=s.tq(v,k)*i.gears[M]*i.fd*i.eta/i.rw
const A=dragF(i,g)
let F=Math.min(y,p),S=Math.sqrt(Math.max(.25,g*g+2*(F-A)/(l*mEff(i,M))*r)),R=b>0?0:1,L=0
const P=F<y&&F===p
if(P&&h)w+=T(g,S)
if(S>f[a]){const t=l*mEff(i,M)*(f[a]*f[a]-g*g)/(2*r)+A
S=f[a]
if(t>=0)R=y>0?clamp(t/y,0,1):0
else{R=0
L=clamp(-t/Math.max(1,brakeF(i,g,0)),0,1)}}const _=T(g,S)
if(b>0){b-=_
if(b<=0)M=Math.min(i.gears.length-1,M+1)}k=s.boost(k,_,v,b>0?.7:R)
if(h){m.v[e]=g
m.g[e]=M+1
m.rpm[e]=v
m.thr[e]=R
m.brk[e]=L
m.bst[e]=k
m.ax[e]=(S-g)/_/ROAD_G
m.ay[e]=g*g*n.k[e]/ROAD_G
m.t[e]=_
m.lim[e]=P&&S<=f[a]+1e-9&&R>.5?1:0}g=S}let v=0
for(let t=0;t<o;t++){const e=m.t[t]
m.t[t]=v
v+=e}m.t[o]=v
const y=v
const A=n.sec.map(t=>m.t[Math.round(t*o)])
const F=[A[0],A[1]-A[0],y-A[1]]
let S=0,R=0
for(let t=0;t<o;t++)if(m.v[t]>S){S=m.v[t]
R=t*r}const L=n.corners.filter(t=>t.name).map(t=>{let e=999,a=t.s0
const i=Math.floor(t.s0/r),s=Math.ceil((t.s1<t.s0?t.s1+n.len:t.s1)/r)
for(let t=i;t<=s;t++){const n=t%o
if(m.v[n]<e){e=m.v[n]
a=n*r}}return{name:t.name,kmh:+(e*3.6).toFixed(1),s:a}})
let P=999
for(let t=0;t<o;t++)P=Math.min(P,m.v[t])
let _=0,C=0,E=0
for(let t=0;t<o;t++){_=Math.max(_,Math.abs(m.ay[t]))
C=Math.min(C,m.ax[t])
if(m.thr[t]>.98)E+=m.t[t+1]-m.t[t]}return{track:n.id,trackName:n.n,len:n.len,time:y,sectors:F,vmax:S*3.6,vmaxAt:R,vmin:P*3.6,apex:L,shifts:x,tractionT:+w.toFixed(2),fullPct:Math.round(100*E/y),ayPk:+_.toFixed(2),brakePk:+(-C).toFixed(2),trace:m,car:i,N:o,ds:r}}function roadTest(t,e,a){const n=roadRun(t,e)
n.lap=lapSim(t,e,a)
return n}const E24_THERM={cooling:1,crown_temp:1,valve_temp:1,turbine_temp:1,preignition_egt:1,detonation:1,compressor_map:1,als_heat:1,coolant_seal:1,head_lift:1,gasket_shear:1,oil_starvation:1,hot_clearance:1,vgt_vanes:1,carbon_seals:1}
const E24_WET={k:3,floor:.04}
const E24_TEAMS=["Coulee Racing","Big Sky Motorsport","Red Deer Autosport","Moose Jaw Speed","Brandon Garage","Medicine Hat Racing","Swift Current GT","Yorkton Engineering","Lethbridge Lightning","Prince Albert Racing","Estevan Oilpatch","Grain Belt Motorsport","Chinook Racing","Badlands Competition","Canola Speedworks","Saskatoon Sports Cars","Regina Rapid","Drumheller Racing","Wheatland Works","Qu'Appelle Valley","Cypress Hills GT","Battleford Bros","Kindersley Kustom","Weyburn Wheels"]
const E24_DRIVERS=["A. Lindqvist","J. Kowalchuk","M. Bélanger","R. Okafor","T. Nakamura","C. Running Rabbit","E. Petrenko","S. MacLeod","L. Dubois","K. Singh","B. Halvorsen","N. Wiebe"]
const e24Rng=t=>{let e=t>>>0
return()=>{e=e+1831565813>>>0
let t=e
t=Math.imul(t^t>>>15,t|1)
t^=t+Math.imul(t^t>>>7,t|61)
return((t^t>>>14)>>>0)/4294967296}}
const e24Gauss=t=>{let e=0
while(!e)e=t()
return Math.sqrt(-2*Math.log(e))*Math.cos(6.283185307*t())}
const e24Sm=(t,e,a)=>{const n=clamp((a-t)/(e-t),0,1)
return n*n*(3-2*n)}
function e24Amb(t){return 21+9*Math.cos(2*Math.PI*(e24Hour(t)-16)/24)}function e24Sky(t){const e=e24Hour(t),a=e>=12?e24Sm(21,22.4,e):1-e24Sm(4.4,5.9,e)
return{n:a,warm:Math.max(0,1-Math.abs(e-21.4)/1.1,1-Math.abs(e-5.3)/1),h:e,amb:e24Amb(t)}}const E24_CACHE={}
function enduroPrep(t,e,a,n,o){t=Object.assign({},DEFAULT_CFG,t||{})
const r=Object.assign({},DEFAULT_ENV,e||{})
const i=simulate(t,Object.assign({},r,{testType:"pull"}))
const s=roadPrep(t,i),l={ch:a&&a.ch||"coupe",tyre:"semi",finalK:a&&a.finalK||1}
if(a&&a.car)l.car=a.car
const h=t=>t===1?s:Object.assign({},s,{torque:s.torque.map(e=>e*t),naTorque:s.naTorque.map(e=>e*t)})
const c=i.rpms,u=i.fuel&&i.fuel.lph||c.map(()=>i.peakHp*.33),p=c.length
const d=t=>{if(t<=c[0])return u[0]*Math.max(.3,t/c[0])
if(t>=c[p-1])return u[p-1]
let e=0,a=p-1
while(a-e>1){const n=e+a>>1
if(c[n]<=t)e=n
else a=n}return u[e]+(u[a]-u[e])*(t-c[e])/(c[a]-c[e])}
const f=(t,e)=>{const a=t.trace
let n=0
for(let o=0;o<t.N;o++){const t=a.t[o+1]-a.t[o],r=a.thr[o]
n+=(r*e+.05*(1-r))*d(a.rpm[o])*t}return n/3600}
const m={}
let g=null
for(const t of o?["race"]:["push","race","save"]){const e=E24_MODES[t],a=lapSim(h(e.tq),l,n)
m[t]={lap:a.time,fuel:f(a,e.tq)*e.fuel}
if(t==="race")g=a}if(o){m.push={lap:m.race.lap*.988,fuel:m.race.fuel*1.09}
m.save={lap:m.race.lap*1.024,fuel:m.race.fuel*.88}}const M=lapSim(h(E24_MODES.race.tq),Object.assign({},l,{tyre:"sport"}),n)
const b=clamp(.8*g.ayPk,.6,1.35),k=e=>simulate(t,Object.assign({},r,{testType:"endurance",loadProfile:"track",hours:24,ambientC:e,gLat:b}))
const x=k(31),w=k(11)
const T=Math.min(-1,(M.time-m.race.lap)/(ROAD_TYRES.sport.mu-ROAD_TYRES.semi.mu))
const v=x.tests.map(t=>{const e=w.tests.find(e=>e.id===t.id)||t
return{id:t.id,name:t.name,sub:t.sub,uH:t.wearU||t.util,uC:e.wearU||e.util,th:!!E24_THERM[t.id]}})
if(a&&a.cool>1)v.forEach(t=>{if(t.id==="cooling"){t.uH=Math.max(t.uH,1.4*a.cool)
t.uC=Math.max(t.uC,1.25*a.cool)}})
if(a&&a.dl>0){const t=a.dl<=1?.75*a.dl:1.5*a.dl
v.push({id:"swap_driveline",name:"Gearbox & axle",sub:"swap driveline",uH:t,uC:t,th:false})}const y={cfg:t,ch:l.ch,track:n,len:g.len,modes:m,slope:T,tests:v,fails:i.fails.slice(),crit:x.fails.length>0,hp:i.peakHp,kg:i.kg,redline:t.redline,lifeHours:i.lifeHours,raceSpec:i.raceSpec,racePasses:i.racePasses,rel:i.rel,cost:i.cost,wet:!t.oilSystem||t.oilSystem==="wet",egtH:x.thermals.egtPeakC,egtC:w.thermals.egtPeakC,oilH:x.thermals.oilC,oilC:w.thermals.oilC,mass:g.car.m,vmax:g.vmax,gLat:b,critN:x.fails.slice()}
if(!o){y.lap=g
y.res=i}return y}function e24Rates(t,e,a){const n=E24_MODES[a]||E24_MODES.race,o=clamp((e-11)/20,-.6,1.6),r=new Array(t.tests.length)
let i=0,s=0,l=-1
for(let e=0;e<t.tests.length;e++){const a=t.tests[e],h=Math.max(0,a.uC+(a.uH-a.uC)*o)*(a.th?n.therm:n.mech)
r[e]=clamp(Math.pow(h*1.06/.82,7)/5e3,0,3)
if(a.id==="oil_starvation"&&t.wet)r[e]=Math.max(r[e]*E24_WET.k,E24_WET.floor*(a.th?n.therm:n.mech))
i+=r[e]
if(r[e]>s){s=r[e]
l=e}}return{r:r,sum:i,top:l,haz:E24_K*i}}function e24Ai(t,e,a){const n=t+"|"+e+"|"+a
if(E24_CACHE[n])return E24_CACHE[n]
const o=PRESETS.find(e=>e.id===t)
if(!o)return null
const r=Object.assign({},o.cfg)
if(!r.oilSystem||r.oilSystem==="wet")r.oilSystem="baffled"
const i=enduroPrep(r,null,{ch:E24_CLASSES[e].ch},a,true)
i.name=o.name
i.id=t
if(i.crit||i.fails.length)return null
return E24_CACHE[n]=i}function enduroClasses(t){const e="cls|"+t
if(E24_CACHE[e])return E24_CACHE[e]
const a={}
for(const e of E24_CLS_ORDER){const n=E24_CLASSES[e].pool.map(a=>e24Ai(a,e,t)).filter(Boolean).map(t=>t.modes.race.lap).sort((t,e)=>t-e)
const o=E24_CLASSES[e].k
a[e]={n:E24_CLASSES[e].n,med:(n[n.length>>1]||120)*o,best:(n[0]||110)*o,slow:(n[n.length-1]||130)*o}}return E24_CACHE[e]=a}function enduroClassOf(t,e){const a=enduroClasses(e),n=t.modes.race.lap
let o="stock",r=1e9
for(const t of E24_CLS_ORDER){const e=Math.abs(Math.log(n/a[t].med))
if(e<r){r=e
o=t}}return o}function enduroNew(t){const e=e24Rng(t.seed>>>0),a=t.track,n=roadTrack(a),o=enduroClassOf(t.me,a)
const r={v:1,track:a,len:n.len,t:0,dur:E24_DUR,seed:t.seed>>>0,r:e,scOn:t.sc!==false,sc:null,scN:0,cars:[],feed:[],seq:0,timed:[],done:false,lane:a==="gp"?31:25,myCls:o,plan:Object.assign({mode:"race",stint:0,fuel:"full",tyre:"medium",chg:"every",scPit:true},t.plan||{}),hourMark:1,lastSky:"day"}
const i=E24_TEAMS.slice(),s=t=>t.splice(Math.floor(e()*t.length),1)[0],l=new Set([55])
const h=t=>{let a
do{a=t==="proto"?1+Math.floor(e()*19):t==="gt"?20+Math.floor(e()*59):80+Math.floor(e()*19)}while(l.has(a))
l.add(a)
return a}
const c=()=>{const t=E24_DRIVERS.slice()
return[s(t),s(t),s(t)]}
const u=(t,e,a,n)=>Object.assign({i:r.cars.length,P:t,cls:e,me:!!a,laps:0,tLast:0,tNext:0,lapDur:0,fuel:E24_TANK,tyre:{c:"medium",km:0,cold:false,stops:0},mode:"race",dmg:t.tests.map(()=>0),out:false,fin:false,pits:0,pitT:0,fuelUsed:0,best:null,bestLap:0,last:null,drv:c(),drvI:0,drvT:0,drvPace:[1,1.003,1.006],stintT0:0,stintLaps:0,stintF:0,pace:1,traf:E24_CLS_ORDER.indexOf(e)===0?1:E24_CLS_ORDER.indexOf(e)===1?.6:.3,pend:null,pitIn:null,hist:[]},n||{})
const p=u(t.me,o,true,{no:t.number||55,team:t.name||"Prairie Engine Works",mode:r.plan.mode,drvPace:[1,1.0025,1.0065],pace:E24_CLASSES[o].k})
p.tyre.c=r.plan.tyre
p.fuel=r.plan.fuel==="full"?E24_TANK:null
p.stints=[]
p.lapLog=[]
p.posLog=[]
r.cars.push(p)
for(const t of E24_CLS_ORDER){const n=E24_CLASSES[t].pool.slice(),l=E24_FIELD[t]-(t===o?1:0)
for(let o=0;o<l&&n.length;o++){let o=null
while(!o&&n.length)o=e24Ai(s(n),t,a)
if(!o)break
const l=u(o,t,false,{no:h(t),team:s(i)||"Privateer",pace:E24_CLASSES[t].k*(1+clamp(e24Gauss(e)*.006,-.012,.014))})
l.aggr=e()<.25
l.mode=l.aggr?"push":"race"
l.dbl=t==="stock"&&e()<.5
l.tyre.c=t==="proto"&&e()<.4?"soft":"medium"
r.cars.push(l)}}const d=r.cars.map(t=>({c:t,t:t.P.modes.push.lap*t.pace*(1+Math.abs(e24Gauss(e))*.004)})).sort((t,e)=>t.t-e.t)
d.forEach((t,e)=>{const a=t.c
a.grid=e+1
a.tLast=-((d.length-e)*.9)})
if(!p.fuel)p.fuel=Math.min(E24_TANK,e24Need(r,p))
r.cars.forEach(t=>{t.tNext=t.tLast+e24Lap(r,t,0)*1.03
t.lapDur=t.tNext-t.tLast})
if(r.scOn){let t=1800+e()*3600
while(t<E24_DUR-1800){r.timed.push({t:t,k:"sc"})
t+=-Math.log(1-e()*.999)*3600/E24_SC_RATE+900}}for(let t=1;t<24;t++)r.timed.push({t:t*3600,k:"hour",h:t})
const f=t=>(t-E24_START+24)%24*3600
r.timed.push({t:f(21.4),k:"sky",s:"sunset"},{t:f(22.3),k:"sky",s:"night"},{t:f(4.8),k:"sky",s:"dawn"},{t:f(5.45),k:"sky",s:"sunrise"})
r.timed.sort((t,e)=>t.t-e.t)
e24Feed(r,0,"start",`Green flag: ${r.cars.length} cars, ${p.no} starts P${p.grid} (${E24_CLASSES[o].n} P${r.cars.filter(t=>t.cls===o&&t.grid<p.grid).length+1})`,true,true)
p.stints.push({drv:p.drv[0],c:p.tyre.c,t0:0,laps:0,fuel:0,modeT:{push:0,race:0,save:0}})
r.prevPos=e24Pos(r,p)
if(r.plan.auto){e24Chief(r,p,0)
p.tyre.c=r.plan.tyre
p.stints[0].c=p.tyre.c}return r}function e24Feed(t,e,a,n,o,r){t.feed.push({t:e,k:a,txt:n,me:!!o,n:++t.seq})
if(r)t.stopN=t.seq
if(t.feed.length>500)t.feed.splice(0,t.feed.length-500)}function e24Need(t,e){const a=e.P,n=a.modes[e.mode].fuel,o=a.modes[e.mode].lap*e.pace,r=t.plan
const i=Math.max(0,t.dur-e.tLast),s=r.stint>0?Math.min(r.stint*60,i+o):i+o
return Math.min(E24_TANK,(Math.ceil(s/o)+1.5)*n)}function e24Lap(t,e,a){const n=e.P,o=E24_MODES[e.mode],r=e24Sky(a),i=E24_TYRES[e.tyre.c]
const s=i.km*clamp(1-.012*(r.amb-20),.7,1.25)/o.tyre,l=e.tyre.km/s
const h=l<=1?1-.035*l:Math.max(.8,.965-.12*(l-1))
let c=n.modes[e.mode].lap+n.slope*(ROAD_TYRES.semi.mu*i.mu*h-ROAD_TYRES.semi.mu)
c*=(1+3e-4*e.fuel*.75)*(1+.008*r.n)*e.pace*e.drvPace[e.drvI%3]*(1+e24Gauss(t.r)*.0022)
c+=c*t.r()*.012*e.traf*(e.me?1:.9)
if(e.tyre.cold)c*=1.012
return c}function e24Order(t,e){return t.cars.filter(t=>!e||t.cls===e).sort((t,e)=>t.out-e.out||e.laps-t.laps||t.tLast-e.tLast)}function e24Pos(t,e){const a=e24Order(t),n=e24Order(t,e.cls)
return{all:a.indexOf(e)+1,cls:n.indexOf(e)+1,ahead:n[n.indexOf(e)-1]||null,behind:n[n.indexOf(e)+1]||null}}const e24Name=t=>`#${t.no} ${t.team}`
function e24Cross(t,e){const a=e.tNext,n=e.lapDur,o=e.P,r=e.me,i=e.pitIn,s=e.scLap
e.laps++
e.tLast=a
const l=!i&&!s&&!e.slow
if(l&&!e.tyre.cold&&(e.best==null||n<e.best)){e.best=n
e.bestLap=e.laps}e.last=n
e.slow=false
e.wasPit=!!i
e.scLap=false
e.tyre.cold=false
e.pitIn=null
const h=t.sc?.55:1,c=o.modes[e.mode].fuel*h
e.fuel=Math.max(0,e.fuel-c)
e.fuelUsed+=c
e.tyre.km+=t.len/1e3*(t.sc?.5:1)
const u=e24Sky(a),p=e24Rates(o,u.amb,e.mode),d=n/3600
for(let t=0;t<p.r.length;t++)e.dmg[t]+=p.r[t]*d*h
e.drvT+=n
e.stintLaps++
if(r){const o=e.stints[e.stints.length-1]
o.laps++
o.fuel+=c
o.modeT[e.mode]+=n
e.lapLog.push([Math.round(a),+n.toFixed(2),i?1:s||t.sc?2:0])}if(a>=t.dur){e.fin=true
e.tNext=Infinity
if(r)e24Feed(t,a,"flag",`Chequered flag: ${e.laps} laps`,true,true)
e24Check(t,e)
return}let f=null
for(let t=0;t<e.dmg.length;t++)if(e.dmg[t]>=1){f=t
break}if(f==null&&t.r()<1-Math.exp(-p.haz*d*h)){let e=t.r()*p.sum
f=0
while(f<p.r.length-1&&(e-=p.r[f])>0)f++}if(f!=null){const n=o.tests[f],i=E24_FIX[n.id],s=i?i[0]*clamp(1-e.dmg[f],0,1):.04
if(t.r()<s){const o=i?i[1]:12
e.pend={why:"fix",id:n.id,mins:o*(.8+.4*t.r()),what:i?i[2]:"it was found and fixed"}
e.dmg[f]=0
e.slow=true
e24Feed(t,a,r?"fail":"ai",r?`${n.name}: limping to the pits (${e.pend.what})`:`${e24Name(e)} (${E24_CLASSES[e.cls].n}) crawls to the pits: ${n.name.toLowerCase()}`,r,r||e.cls===t.myCls)}else{e.out=true
e.tNext=Infinity
e.dnf={t:a,id:n.id,name:n.name,sub:n.sub,h:a/3600}
e24Feed(t,a,r?"dnf":"ai",r?`RETIRED: ${n.name.toLowerCase()} let go after ${e.laps} laps`:`${e24Name(e)} (${E24_CLASSES[e.cls].n}) is out: ${n.name.toLowerCase()}`,r,true)
if(!r&&t.scOn&&!t.sc&&t.r()<.25)e24ScGo(t,a,"oil down at "+(t.r()<.5?"the hairpin":"turn "+(2+Math.floor(t.r()*6))))
e24Check(t,e)
return}}if(!e.pend){const n=u.n,o=E24_MODES[e.mode].err,i=e.tyre.km/(E24_TYRES[e.tyre.c].km/E24_MODES[e.mode].tyre)
const s=1-Math.exp(-(.022*(i>1?4:1))*d),l=1-Math.exp(-.02*o*(1+n)*d),h=1-Math.exp(-.007*o*(1+.5*n)*d),c=t.r()
if(c<s){e.pend={why:"punct",mins:0}
e.slow=true
e24Feed(t,a,r?"inc":"ai",r?"Puncture: three-wheeling back to the pits":`${e24Name(e)}: puncture`,r,r)}else if(c<s+l){const o=8+t.r()*30
e.offT=o
e24Feed(t,a,r?"inc":"ai",r?`${e.drv[e.drvI%3]} runs wide${n>.5?" in the dark":""}: ${Math.round(o)} s in the gravel`:`${e24Name(e)} off at ${t.r()<.5?"the hairpin":"the sweeper"}`,r,false)
if(t.scOn&&!t.sc&&o>30&&t.r()<.35)e24ScGo(t,a,"a car beached in the gravel")}else if(c<s+l+h){e.pend={why:"fix",mins:3+t.r()*7,what:"bodywork after contact"}
e24Feed(t,a,r?"inc":"ai",r?"Contact in traffic: the nose is hanging off":`${e24Name(e)}: contact, pitting for a nose`,r,r)}}if(r&&t.plan.auto)e24Chief(t,e,a)
let m=!!e.pend
const g=o.modes[e.mode].fuel,M=t.dur-a,b=o.modes[e.mode].lap*e.pace
const k=e.fuel>=(M/b+1)*g
if(g>E24_TANK){e.out=true
e.tNext=Infinity
e.dnf={t:a,id:null,name:"Out of fuel",sub:"a lap burns more than a full tank",h:a/3600}
e24Feed(t,a,r?"dnf":"ai",r?`RETIRED: it burns more than a ${E24_TANK} L tank in one lap`:`${e24Name(e)} is out: dry tank`,r,true)
e24Check(t,e)
return}if(e.fuel<g*1.25)m=true
if(r){const n=t.plan
if(n.box)m=true
if(!k&&n.stint>0&&a-e.stintT0>=n.stint*60-b*.5)m=true
if(!k&&t.sc&&n.scPit&&e.fuel<E24_TANK*.5&&a-e.stintT0>900)m=true}else if(!k&&t.sc&&e.fuel<E24_TANK*.45&&a-e.stintT0>900)m=true
let x=e24Lap(t,e,a)
if(e.offT){x+=e.offT
e.offT=0}if(m)x+=e24Stop(t,e,a)
if(t.sc&&a<t.sc.until){const n=t.cars.reduce((t,n)=>n!==e&&!n.out&&!n.fin&&n.tLast<=a&&(!t||n.tLast>t.tLast)?n:t,null),o=n?a-n.tLast:99
x=Math.max(x,t.sc.lapT-Math.min(t.sc.lapT*.6,.8*Math.max(0,o-1.4)))
e.scLap=true}e.lapDur=x
e.tNext=a+x
if(r)e24Check(t,e)}function e24Chief(t,e,a){const n=e.P,o=t.plan,r=E24_CHIEF,i=e24Sky(a),s=Math.max(0,t.dur-a),l=s/3600,h=n.modes
const c={push:e24Rates(n,i.amb,"push"),race:e24Rates(n,i.amb,"race"),save:e24Rates(n,i.amb,"save")}
const u=t=>{for(let a=0;a<c[t].r.length;a++)if(e.dmg[a]+c[t].r[a]*l>=r.wear)return false
return true}
let p="race",d="race",f=""
if(t.sc){p="save"
d="sc"
f="conserve behind the safety car"}else{const a=e24Pos(t,e),n=s/(h.race.lap*e.pace),o=(t,a)=>(t.laps-a.laps)*h.race.lap*e.pace+(a.tLast-t.tLast)
const i=t=>t&&!t.out&&!t.fin,l=i(a.ahead)?o(a.ahead,e):Infinity,m=i(a.behind)?o(e,a.behind):Infinity
const g=(h.save.lap-h.race.lap)*e.pace*n,M=(h.race.lap-h.push.lap)*e.pace*n
const b=(g*r.cruise+r.margin)*(e.chiefWhy==="cruise"?.6:1),k=r.margin*(e.chiefWhy==="push"?1.5:1)
if(!u("race")){p="save"
d="wear"
f="conserve, nursing a worn part to the flag"}else if(c.race.haz-c.save.haz>r.dSave){p="save"
d="hot"
f="conserve, it is running too close to the edge"}else if(m>b&&l>b){p="save"
d="cruise"
f="conserve, nobody close enough to race"}else if(u("push")&&c.push.haz-c.race.haz<r.dPush&&(l<M*r.reach+k||m<k)){p="push"
d="push"
f=m<k&&!(l<m)?"push, #"+a.behind.no+" is right behind":"push, #"+a.ahead.no+" is in reach"}else f="back to race pace"}if(d!==e.chiefWhy){if(e.chiefWhy!=null&&a>0)e24Feed(t,a,"chief","Crew chief: "+f,true,false)
e.chiefWhy=d}o.mode=p
e.mode=p
const m=h[p].fuel,g=Math.max(1,Math.floor(E24_TANK/m-1.25)),M=g*t.len/1e3,b=clamp(1-.012*(i.amb-20),.7,1.25)/E24_MODES[p].tyre
const k=t=>t<=1?1-.0175*t:(.9825+(t-1)*.965-.06*(t-1)*(t-1))/t
let x=null
for(const t in E24_TYRES)for(const a of["every","double"]){const o=E24_TYRES[t],i=a==="double"?2:1,s=M*i/(o.km*b)
if(a==="double"&&M/o.km>.8)continue
const l=h[p].lap*e.pace,c=Math.max(0,s-1)/s*g*i*l/3600
const u=(n.slope*ROAD_TYRES.semi.mu*(o.mu*k(s)-1)*g*i+22+.066*c*r.punct)/(g*i)
if(!x||u<x.cost)x={cost:u,ty:t,chg:a}}if(x){o.tyre=x.ty
o.chg=x.chg}o.stint=0
o.fuel="full"
o.scPit=true}function e24Stop(t,e,a){const n=e.me,o=t.plan,r=e.pend,i=[]
let s=0
if(r&&r.why==="fix"){s=r.mins*60
i.push(r.what)}const l=r&&r.why==="punct"||(n?o.chg==="every"||e.tyre.stops>=1:!e.dbl||e.tyre.stops>=1)||e.tyre.km/E24_TYRES[e.tyre.c].km>.8
const h=n?o.tyre:e.tyre.c
const c=n?o.fuel==="full"?E24_TANK:e24Need(t,e):E24_TANK
const u=e.P.modes[e.mode].fuel,p=Math.max(0,(t.dur-a)/(e.P.modes[e.mode].lap*e.pace)+1.5)*u
const d=Math.max(0,Math.min(E24_TANK,c,p+2)-e.fuel)
const f=e.drvT>=100*60||n&&o.box&&o.swap
const m=r&&r.why!=="box"?e.P.modes[e.mode].lap*e.pace*.45:0
const g=(Math.max(d/2.6,f?14:0,s)+(l?22:0)+4)*(n&&t.pitK?t.pitK:1),M=t.lane+g+m
e.fuel+=d
e.pits++
e.pitT+=M
e.tyre.stops++
if(l){e.tyre={c:h,km:0,cold:true,stops:0}
i.push(`${E24_TYRES[h].n.toLowerCase()} tyres`)}else i.push("tyres stay on")
if(d>.5)i.push(`${Math.round(d)} L`)
if(f){e.drvI++
e.drvT=0
i.push(`${e.drv[e.drvI%3]} in`)}e.pitIn={t:a,stat:g,total:M,fix:s>0}
e.pend=null
if(n){o.box=false
o.swap=false
e.stints[e.stints.length-1].t1=a
e.stints.push({drv:e.drv[e.drvI%3],c:e.tyre.c,t0:a+M,laps:0,fuel:0,modeT:{push:0,race:0,save:0}})
e24Feed(t,a,"pit",`Pit stop ${e.pits}: ${i.join(", ")} · ${Math.round(g)} s stationary`,true,true)}e.stintT0=a+M
e.stintLaps=0
return M}function e24ScGo(t,e,a){if(t.sc||e>t.dur-1200)return
const n=e24Order(t)[0]
t.sc={t0:e,until:e+(360+t.r()*540),lapT:(n?n.P.modes.race.lap:110)*1.45}
t.scN++
e24Feed(t,e,"sc",`SAFETY CAR: ${a}`,false,true)}function e24Check(t,e){if(!e.me)return
const a=e24Pos(t,e),n=t.prevPos
if(n&&!e.out&&a.cls!==n.cls){const o=a.cls<n.cls,r=o?a.behind:a.ahead
if(!e.wasPit&&!(r&&(r.pitIn||r.wasPit)))e24Feed(t,e.tLast,"pass",o?`Up to P${a.cls} in ${E24_CLASSES[e.cls].n}${r?": past "+e24Name(r):""}`:`Down to P${a.cls} in ${E24_CLASSES[e.cls].n}${r?": "+e24Name(r)+" gets by":""}`,true,false)}e.posLog.push([Math.round(e.tLast),a.all,a.cls])
t.prevPos=a}function e24Timed(t,e){const a=e.t
if(e.k==="sc"){if(t.scOn)e24ScGo(t,a,["debris on the back straight","a stranded car at the hairpin","oil at the esses","a crash in the sweeper","a deer on the track"][Math.floor(t.r()*5)])}else if(e.k==="scEnd"){if(t.sc){t.sc=null
e24Feed(t,a,"sc","Green flag: safety car in",false,true)}}else if(e.k==="hour"){const n=t.cars[0],o=e24Pos(t,n)
e24Feed(t,a,"hour",`Hour ${e.h}: ${n.out?"out":"P"+o.all+" overall, P"+o.cls+" in "+E24_CLASSES[n.cls].n+", "+n.laps+" laps"}`,false,false)}else if(e.k==="sky")e24Feed(t,a,"sky",{sunset:"Sunset: the sky goes orange over the canola",night:"Night: headlights on, the pits lit up",dawn:"First light in the east",sunrise:"Sunrise: the track rubbers back in"}[e.s],false,true)}function enduroStep(t,e,a,n){let o=0
const r=t.stopN||0
e=Math.min(e,t.dur+4*3600)
while(o<(a||1e9)&&!t.done){let a=null
for(const e of t.cars)if(!e.out&&!e.fin&&(!a||e.tNext<a.tNext))a=e
const i=t.sc&&t.sc.until,s=t.timed[0],l=a?a.tNext:Infinity,h=s?s.t:Infinity,c=i||Infinity
const u=Math.min(l,h,c)
if(!isFinite(u)){t.done=true
break}if(u>e){t.t=Math.max(t.t,e)
break}t.t=u
o++
if(c===u)e24Timed(t,{t:u,k:"scEnd"})
else if(h===u)e24Timed(t,t.timed.shift())
else e24Cross(t,a)
if(!t.cars.some(t=>!t.out&&!t.fin)){t.done=true
break}if(n&&(t.stopN||0)>r)break}return o}function enduroWhere(t,e){return t.cars.map(a=>{if(a.out)return{out:true,i:a.i}
if(a.fin)return{f:0,pit:false,i:a.i,fin:true}
const n=Math.max(.001,a.tNext-a.tLast),o=clamp((e-a.tLast)/n,0,1)
if(a.pitIn){const o=t.lane,r=a.pitIn.stat,i=e-a.tLast
if(i<r+o)return{f:0,pit:true,inLane:i<r?0:(i-r)/o,i:a.i,fix:a.pitIn.fix}
return{f:clamp((i-r-o)/Math.max(1,n-r-o),0,1),i:a.i}}return{f:o,i:a.i}})}function enduroResult(t){const e=e24Order(t),a=e.map((e,a)=>({i:e.i,no:e.no,team:e.team,cls:e.cls,eng:e.me?"":e.P.name||"",laps:e.laps,km:Math.round(e.laps*t.len/100)/10,best:e.best,pits:e.pits,out:e.out,dnf:e.dnf?{h:+e.dnf.h.toFixed(1),name:e.dnf.name}:null,me:e.me,pos:a+1}))
for(const t of E24_CLS_ORDER){const e=a.filter(e=>e.cls===t),n=e[0]
let o=0
for(const t of e){t.classified=!t.out&&n&&t.laps>=.7*n.laps
t.posCls=++o}}return a}function lsrFoot(){let t=1
return function(e,a){if(e.phase!=="run")return 1
const n=clamp((a||.02)/.02,0,12.5),o=.08
if(e.slip>o||t<1)t+=.6*(o-e.slip)*n
else t+=.05*n
if(e.light<.5)t-=.05*n
if(e.loose>.3)t*=Math.pow(e.loose>.5?.75:.88,n)
t=clamp(t,.04,1)
return t}}function boatRun(t,e){const a=BOAT_CLASSES[e&&e.cls]||BOAT_CLASSES.outboard,n=BOAT_HULLS[a.hull],o=a.drive==="jet"
const r=Object.assign({cls:a.id,pitch:a.pitch?a.pitch[2]:0,imp:a.imp||1,gear:a.gear[2],trim:0,redline:6e3,idle:800,seed:1,noFail:false,water:null},e||{})
const i=r.water||boatWater(r.seed),s=pullRng(r.seed),l=9.81,h=1e3
const c=t.rpms,u=t.torque,p=c.length
const d=(t,e)=>{if(e<=c[0])return t[0]
if(e>=c[p-1])return t[p-1]
let a=1
while(c[a]<e)a++
const n=(e-c[a-1])/(c[a]-c[a-1])
return t[a-1]+n*(t[a]-t[a-1])}
const f=t=>t<=c[0]?u[0]*Math.max(.3,t/c[0]):d(u,t)
const m=t.aspKind==="turbo"&&Array.isArray(t.naTorque)&&t.naTorque.length===p
const g=t.peakHpRpm||r.redline*.85,M=Math.max(.2,(t.VdEq||t.Vd||2e3)/1e3)
const b=clamp(+r.gear||a.gear[2],.3,4),k=r.redline*1.03,x=.1*(t.peakTq||300)
const w=.1+.07*M+.03/(b*b)
const T=Math.max(20,+t.kg||200),v=r.mass||a.hullKg+a.rigKg+90+T,y=v*l
const A=o?0:clamp(+r.pitch||a.pitch[2],a.pitch[0],a.pitch[1]),F=A*.0254
const S=o?0:a.Kq0*Math.pow(A/a.pitch[2],2),R=o?0:1.955*2*Math.PI*S/F
const L=BOAT_IMP[clamp(Math.round(+r.imp)||0,0,3)],P=L[2],_=a.A||.0042
const C=a.Tc0*y,E=12
const O=n.opt,$=boatTrimRange()
const D={t:0,x:0,v:0,rpm:r.idle,n:0,thr:0,foot:0,trim:clamp(+r.trim||0,$[0],$[1]),trimCmd:0,phase:"line",done:false,finished:false,rt:null,et:null,mph:null,marks:[],slip:0,blown:false,blowN:0,blowT:0,T:0,R:0,spool:0,pl:0,bow:0,alpha:0,Lr:0,LrMax:0,porp:0,porpT:0,walk:0,walkT:0,air:0,airT:0,hops:0,kick:0,hopV:0,cool:58,coolPeak:58,debris:null,dnf:null,broke:null,failKind:null,limT:0,peakRpm:0,maxV:0,trace:[],blowAt:[],humpT:null,planeT:null,vy:0,lastTr:-1,acc:0,doneT:null}
let I=Infinity,K=null,H=0,q=0,G=0,N=0
if(!r.noFail&&t.fails&&t.fails.length){const e=(t.tests||[]).find(e=>e.name===t.fails[0])
K=e?e.id:"rod_tension"
I=.5+s()*4.5}const B=(t.tests||[]).filter(t=>!t.slow).map(t=>({id:t.id,h:Math.max(0,(t.util||0)-.8)*.025})).filter(t=>t.h>0),V=B.reduce((t,e)=>t+e.h,0)
const W=pullRng((r.seed>>>0^7999981)>>>0)
let U=0
const j=-Math.log(Math.max(1e-9,W()))
const Y=.9+s()*.9
const z=!r.noFail&&s()<.035?{x:40+s()*230,kind:o?"grate":"weed"}:null
const X=pullRng((r.seed>>>0^24229)>>>0)
q=.4+X()*1.2
function Q(t,e,a){const o=t/n.vh,r=o<1?n.H*o*o:n.H*Math.exp(-Math.pow((o-1)/.75,2))
const i=boatSm(.6,1.6,o),s=n.pr?1-.6*boatSm(n.pr*.7,n.pr*1.25,t):1
const l=boatLerp(-2,O,boatSm(.8,2.2,o)),h=e-l
const c=1+(o<1.4?.06*Math.max(0,e+2):0)+.035*h*h*i
return(r*(1+.05*(e+2))+i*(n.p0+n.cw*t*t*s)*c*(1-.3*Math.min(1,a)))*(1+.25*D.porp+.15*D.walk)}function J(e){D.foot+=(D.thr>D.foot?1/.12:-1/.08)*e
D.foot=clamp(D.foot,0,1)
const a=!D.done&&!D.dnf&&!D.broke,s=a?D.foot:0
D.trim=clamp(D.trim+D.trimCmd*3.2*e,$[0],$[1])
D.t+=e
if(D.phase==="line"&&s>.15){D.phase="run"
D.rt=D.t}const l=D.phase!=="line"
let c=f(D.rpm)
if(m){D.spool+=(s*clamp(D.rpm/g,.2,1.1)-D.spool)*Math.min(1,e/.7)
const a=d(t.naTorque,D.rpm)
c=a+(c-a)*clamp(D.spool,0,1)}let u=s*c-(1-s)*x*clamp(D.rpm/r.redline,.3,1)
if(D.rpm>r.redline)u=Math.min(u,s*c*clamp((k-D.rpm)/(k-r.redline),0,1))
if(D.broke)u=-x*3
const p=D.rpm/60/b
D.n=p
if(l&&D.v>10&&i.chop>.02&&D.t>=q){const t=i.chop*(.3+.7*X())
q=D.t+(.25+X()*1.4)/(i.chop*(.5+D.v/25))
D.kick=Math.max(D.kick,2.6*t)
D.hopV=Math.max(D.hopV,t*(.4+D.v/60))
if(t>.22){G=Math.max(G,.05+.25*t)
D.hops++}}D.kick*=Math.exp(-e/.25)
D.hopV*=Math.exp(-e/.3)
if(G>0){G-=e
D.airT+=e}D.air=G>0?1:0
const M=D.debris&&!D.debris.cleared?o?.78:.9:1
const T=C*(1+Math.pow(D.v/E,2))*(1-.05*Math.max(0,D.trim))*(D.air?.08:1)*(1-.35*D.porp*(.5+.5*Math.sin(D.t*9)))*(D.debris&&o?.6:1)
let A,L
if(o){const t=P*p
A=h*_*t*Math.max(0,t-D.v)
L=p>.1?.5*h*_*t*Math.max(0,t*t-.6*D.v*D.v)/.85/(2*Math.PI*p):0
D.slip=t>.5?clamp(1-D.v/t,-.5,1):1}else{const t=F*p,e=t>.2?clamp(1-D.v/t,-.3,1):1
D.slip=e
A=R*p*p*Math.max(0,e)
L=S*p*p*(.45+.55*Math.max(0,e))}const J=A/Math.max(1,T)
if(!D.blown&&J>1&&l){D.blown=true
D.blowN++
if(D.blowAt.length<12)D.blowAt.push(+D.x.toFixed(1))}else if(D.blown&&(J<.86||!l))D.blown=false
if(D.blown){const t=T*(.62-.12*clamp(J-1,0,1))/Math.max(1,A)
A*=t
L*=Math.pow(t,.85)
D.blowT+=e}A*=M
D.T=A
const Z=L/b/.95
D.rpm+=(u-Z)/w*e*60/(2*Math.PI)
if(D.rpm<r.idle*.85&&!D.broke)D.rpm=r.idle*.85
if(D.rpm<0)D.rpm=0
if(D.rpm>r.redline*1.005&&(D.air||D.blown))D.limT+=e
D.peakRpm=Math.max(D.peakRpm,D.rpm)
const tt=D.v/n.vh
D.pl=boatSm(.6,1.6,tt)
const et=boatLerp(-2,O,boatSm(.8,2.2,tt)),at=Math.max(0,D.v+i.wind)
D.alpha=Math.max(0,D.trim-O+2.5+D.kick+2*D.porp*Math.sin(D.t*8))
D.Lr=D.pl*.6*at*at*n.Sl*D.alpha/(6*y)
D.LrMax=Math.max(D.LrMax,D.Lr)
const nt=et+1.6-.006*Math.max(0,D.v-20)
D.porp=clamp(D.porp+e*(D.pl>.7?1.3*(D.trim-nt)+.6*D.kick*.2:-2)-e*1.1*D.porp,0,1.4)
if(D.porp>.35)D.porpT+=e
if(n.walk){const t=D.trim-(et+.8),a=D.v/n.walk
D.walk=clamp(D.walk+e*((a>1?.9*t*a+.25*i.chop*a:-1.5)-.8*D.walk-1.2*(1-s)*D.walk),0,1.6)
if(D.walk>.3)D.walkT+=e}const ot=y*Q(D.v,D.trim,D.Lr)+.6*n.cdA*at*Math.abs(at)*(1+.1*D.walk)
D.R=ot+(D.dnf&&D.dnf!=="time"?2.5*y:0)
const rt=l||D.v>0?(A-D.R)/(v*1.05):0
const it=D.x,st=D.v,lt=D.t-e
D.v=Math.max(0,D.v+rt*e)
D.x+=D.v*e
D.acc=rt
D.maxV=Math.max(D.maxV,D.v)
if(D.humpT==null&&tt>1)D.humpT=D.t-(D.rt||0)
if(D.planeT==null&&D.pl>.95)D.planeT=D.t-(D.rt||0)
D.bow=(tt<1?7.5*Math.pow(tt,1.4):7.5*Math.exp(-Math.pow((tt-1)/.8,2)))*(1-.06*Math.max(0,-D.trim))+D.pl*D.alpha*.55
D.vy=D.hopV
D.cool+=e*((50+22*s-D.cool)*(D.debris&&!o?.02:.8)+(D.debris&&!o?7*s:0))
D.coolPeak=Math.max(D.coolPeak,D.cool)
if(s>.6)H+=e
if(z&&!D.debris&&D.x>=z.x)D.debris={x:+D.x.toFixed(1),kind:z.kind}
if(l&&D.marks.length<4&&D.x>=BOAT_SPLITS[D.marks.length][0])for(const[t,a]of BOAT_SPLITS)if(it<t&&D.x>=t){const n=(t-it)/Math.max(1e-6,D.x-it),o=lt+n*e-D.rt,r=st+n*(D.v-st)
D.marks.push({n:a,t:+o.toFixed(3),mph:+(r*2.23694).toFixed(1)})
if(a==="1000 ft"&&!D.dnf&&!D.broke){D.et=+o.toFixed(3)
D.mph=+(r*2.23694).toFixed(1)
D.finished=true}}if(a){if(D.Lr>1){if((N+=e)>.12){D.dnf="blowover"}}else N=Math.max(0,N-e)
if(D.walk>1.35)D.dnf="hooked"
if(D.v>25&&D.trim<O-4.5&&D.kick>1.2)D.dnf="stuffed"
if(!r.noFail&&!D.broke){if(K&&H>=I)D.broke=K
else if(r.wornAt&&H>=r.wornAt)D.broke="worn"
else if(D.limT>Y)D.broke="valve_float"
else if(D.cool>124)D.broke="head_lift"
else if(V>0&&s>.6&&(U+=V*e)>j){const t=W()*V
let e=0
D.broke=B[0].id
for(const a of B){e+=a.h
if(t<=e){D.broke=a.id
break}}}if(D.broke)D.failKind=D.broke}}if(D.t-D.lastTr>=.05){D.lastTr=D.t
D.trace.push({t:+D.t.toFixed(2),x:+D.x.toFixed(2),v:+D.v.toFixed(2),rpm:Math.round(D.rpm),slip:+D.slip.toFixed(3),thr:+s.toFixed(2),trim:+D.trim.toFixed(2),lr:+D.Lr.toFixed(2),b:D.blown?1:0,bow:+D.bow.toFixed(1),air:+D.air.toFixed(2)})}if(!D.done&&(D.finished||D.dnf||D.broke)){D.done=true
D.doneT=D.t}if(!D.done&&D.t>25){D.done=true
D.doneT=D.t
D.dnf=D.dnf||"time"}}function Z(t,e,a){if(e!=null)D.thr=clamp(+e||0,0,1)
if(a!=null)D.trimCmd=clamp(+a||0,-1,1)
t=Math.min(.25,Math.max(0,t))
while(t>1e-9){const e=Math.min(.005,t)
t-=e
J(e)}return D}function tt(t){const e=t==null?1:t
if(D.done)return{thr:0,trim:0}
if(D.phase==="line")return{thr:D.t>=(r.rt!=null?r.rt:.08)?1:0,trim:0}
const a=D.v/n.vh,o=boatLerp(-2,O,boatSm(.8,2.2,a)),i=o-.9+.25*Math.min(1,D.v/60)+.7*(1-e)
let s=D.foot
if(D.blown)s=Math.max(.3,s-.08*(.6+e))
else if(D.air)s=Math.max(.5,s-.08*e)
else s=Math.min(1,s+.04+.16*e*e*e)
if(D.t-D.rt<.05)s=1
if(D.rpm>r.redline*1.01)s=Math.min(s,.85)
if(D.Lr>.82||D.walk>.9)s=Math.min(s,.7)
let l=clamp((i-D.trim)*2,-1,1)
if(D.porp>.25||D.walk>.3||D.Lr>.7-.1*(1-e))l=-1
return{thr:s,trim:l}}function et(){const e=[],n=+Math.min(BOAT_FT,D.x).toFixed(1)
const s={blowover:"Blew over: the bow got light, air got under it and it went over backwards. Less trim at the top end, or a headwind is the time to back off.",hooked:"Hooked: the chine walk built until the hull caught a chine and spun. Trim in when it starts to rock side to side.",stuffed:"Stuffed it: trimmed all the way in at speed, the bow caught a wave and buried. Trim out once you're on plane.",time:"Never got going: stuck on the hump."}
if(D.broke)e.push(D.broke==="valve_float"&&D.limT<=Y?`The valves floated ${Math.round(n*3.28084)} ft down the course: the springs can't hold this redline under load. The dyno's reliability list shows it.`:D.broke==="valve_float"?`${D.limT.toFixed(1)} s bouncing off the limiter: every hop let the prop unload and the valves floated. Feather the throttle over the chop.`:D.broke==="head_lift"?`Water hit ${Math.round(D.coolPeak)} °C with the raw-water pickup choked by weed: it lifted the head.`:D.broke==="worn"?"Something tired let go: the engine was overdue a freshen.":`The ${(t.tests||[]).find(t=>t.id===D.broke)?(t.tests.find(t=>t.id===D.broke).name||"").toLowerCase()||"weakest part":"weakest part"} let go ${Math.round(n*3.28084)} ft down the course: a boat holds full load the whole way, with no coasting. The dyno's reliability list shows the part to strengthen, or run a safer map.`)
if(D.dnf&&s[D.dnf])e.push(s[D.dnf])
if(D.et!=null)e.push(`${D.et.toFixed(3)} s at ${D.mph.toFixed(1)} mph over 1,000 ft.`)
if(D.blowN)e.push(`The prop blew out ${D.blowN}× (${D.blowT.toFixed(1)} s loose)${D.blowAt[0]!=null&&D.blowAt[0]<60?" off the line: feather it until the hull gets moving":""}.`)
if(D.humpT!=null)e.push(`Over the hump in ${D.humpT.toFixed(2)} s${D.planeT!=null?`, on plane at ${D.planeT.toFixed(2)} s`:""}.`)
if(D.porpT>.3)e.push(`Porpoised ${D.porpT.toFixed(1)} s: trimmed out past what the hull would carry.`)
if(D.walkT>.3)e.push(`Chine-walked ${D.walkT.toFixed(1)} s.`)
if(D.LrMax>.75&&D.dnf!=="blowover")e.push(`The nose got light: ${Math.round(D.LrMax*100)}% of the way to a blowover.`)
if(D.hops)e.push(`${D.hops} hop${D.hops===1?"":"s"} off the ${i.name} water${D.limT>.2?` · ${D.limT.toFixed(1)} s on the limiter`:""}.`)
if(D.debris)e.push(D.debris.kind==="grate"?`Picked up a stick in the intake grate at ${Math.round(D.debris.x*3.28)} ft: the pump cavitated the rest of the way.`:`Picked up weed at ${Math.round(D.debris.x*3.28)} ft: it fouled the prop and choked the raw-water pickup (water ${Math.round(D.coolPeak)} °C).`)
const l=D.marks.find(t=>t.n==="1000 ft")
return{et:D.et,mph:D.mph,rt:D.rt!=null?+D.rt.toFixed(3):null,marks:D.marks,dist:n,distFt:Math.round(n*3.28084),dnf:D.dnf,broke:D.broke,failKind:D.broke?D.failKind:null,blowN:D.blowN,blowT:+D.blowT.toFixed(2),blowAt:D.blowAt,humpT:D.humpT!=null?+D.humpT.toFixed(2):null,planeT:D.planeT!=null?+D.planeT.toFixed(2):null,porpT:+D.porpT.toFixed(2),walkT:+D.walkT.toFixed(2),LrMax:+D.LrMax.toFixed(2),hops:D.hops,airT:+D.airT.toFixed(2),limT:+D.limT.toFixed(2),peakRpm:Math.round(D.peakRpm),coolPeak:Math.round(D.coolPeak),debris:D.debris,water:i,maxMph:+(D.maxV*2.23694).toFixed(1),slipEnd:l?+D.slip.toFixed(3):null,trace:D.trace,reasons:e,cls:r.cls,hull:a.hull,drive:a.drive,mass:Math.round(v),gear:+b.toFixed(2),pitch:A,imp:o?L[0]:null,trim0:+(+r.trim||0).toFixed(1),veh:{cls:r.cls,pitch:A,imp:r.imp,gear:b,trim:r.trim}}}return{st:D,step:Z,auto:tt,result:et,water:i,mass:v,Gr:b,jet:o,opt:O,hull:a.hull,Tc0:C}}function boatSm(t,e,a){const n=clamp((a-t)/(e-t),0,1)
return n*n*(3-2*n)}function boatLerp(t,e,a){return t+(e-t)*a}function boatGuess(t,e){const a=BOAT_CLASSES[e]||BOAT_CLASSES.outboard,n=a.field,o=n.mph*.44704*Math.pow(Math.max(50,t.peakHp||n.hp)/n.hp,1/3),r=t.peakHpRpm||5e3
if(a.drive==="jet"){const t=BOAT_IMP[2][2]
return{imp:2,gear:+clamp(r/60*t/(1.35*o),a.gear[0],a.gear[1]).toFixed(2)}}const i=a.gear[2]
return{pitch:Math.round(clamp(o/(r/60/i*.85)/.0254,a.pitch[0],a.pitch[1])),gear:i}}function boatPrep(t,e,a){return dragPrep(t,e,a)}function boatPass(t,e,a){const n=boatRun(t,e)
let o=0
while(!n.st.done&&o++<5e3){const t=n.auto(a)
n.step(.02,t.thr,t.trim)}return n.result()}function boatTune(t,e,a,n){const o=BOAT_CLASSES[e]||BOAT_CLASSES.outboard,r={seed:1,wind:0,chop:0,name:"glassy"},i=Object.assign({cls:o.id,noFail:true,water:r,seed:7},a||{})
let s=null
const l=e=>{const a=boatPass(t,Object.assign({},i,e),1)
const n=a.et!=null?a.et:99+(BOAT_FT-a.dist)/10
if(!s||n<s.sc)s=Object.assign({sc:n,et:a.et,mph:a.mph},e)}
const h=o.gear,c=t=>+(h[0]+(h[1]-h[0])*t).toFixed(2)
if(o.drive==="jet"){for(let t=0;t<4;t++)for(let e=0;e<=(n?3:5);e++)l({imp:t,gear:c(e/(n?3:5))})}else if(n){for(let t=o.pitch[0];t<=o.pitch[1];t+=4)l({pitch:t,gear:h[2]})}else{for(let t=0;t<=2;t++)for(let e=o.pitch[0];e<=o.pitch[1];e+=4)l({pitch:e,gear:c(t/2)})
const t=s
for(const e of[-2,2])if(t.pitch+e>=o.pitch[0]&&t.pitch+e<=o.pitch[1])l({pitch:t.pitch+e,gear:t.gear})
const e=s
for(const t of[-.15,.15]){const a=+(e.gear+t).toFixed(2)
if(a>=h[0]&&a<=h[1])l({pitch:e.pitch,gear:a})}}return s}const HILL_PR={small:2.7,medium:3,large:3.3,s66:4.4,huge:3.6,f88:3.9,f98:4.1}
const hillWrap=t=>{while(t>Math.PI)t-=2*Math.PI
while(t<-Math.PI)t+=2*Math.PI
return t}
function hillMix(t,e){const a=(t,a)=>t+(a-t)*e()
const n=()=>[a(13,21),a(150,178),1],o=()=>[a(200,480),a(10,38),0],r=()=>[a(80,190),a(22,70),0],i=()=>[a(32,65),a(45,100),0]
const s=e()
if(t==="forest")return s<.06?n():s<.26?i():s<.75?r():o()
if(t==="mixed")return s<.12?n():s<.32?i():s<.75?r():o()
if(t==="hairpins")return s<.55?n():s<.7?i():r()
if(t==="fast")return s<.5?o():s<.9?r():i()
if(t==="edge")return s<.18?n():s<.48?i():r()
if(t==="tech")return s<.12?n():s<.57?i():r()
return s<.3?n():s<.7?i():r()}const HILL_COURSE={}
function hillCourse(t){t=hillId(t)
if(HILL_COURSE[t])return HILL_COURSE[t]
const e=HILL_HILLS[t],a=e.secs
const n=pullRng(e.seed),o=[],r=[]
let i=a[0].bear,s=0
a.forEach((t,e)=>{const a=t.km*1e3,r=[],l={},h={}
t.names.forEach(t=>{l[t[0]]=t[1]
if(t[2])h[t[0]]=t[2]})
for(let a=0;a<t.cor;a++){let[o,s,c]=hillMix(t.mix,n),u=hillWrap(i-t.bear),p
if(c&&Math.abs(u)>.6){const t=-Math.sign(u)*(1.15+.5*n()),e=-Math.sign(u)
p=e*(Math.abs(u)+Math.abs(t))}else{if(c){o=18+14*n()
s=80+40*n()}let e=Math.abs(u)>.45&&n()<.82?-Math.sign(u):n()<.5?1:-1
p=e*s*Math.PI/180
if(Math.abs(hillWrap(i+p-t.bear))>1.75){e=-e
p=-p}if(Math.abs(hillWrap(i+p-t.bear))>1.75){const e=t.bear+Math.sign(hillWrap(i+p-t.bear))*(.6+.6*n())
p=hillWrap(e-i)}if(Math.abs(p)<.2)p=Math.sign(p||1)*.2}i+=p
if(h[a])o=h[a]
r.push({R:o,d:p,name:l[a]||"",si:e,hp:Math.abs(p)>2.4})}const c=r.reduce((t,e)=>t+e.R*Math.abs(e.d),0),u=r.map(e=>(e.hp?.7:1)*(.25+Math.pow(n(),1.6)*(t.mix==="fast"?2.2:1.4)))
let p=a-c
if(p<20*r.length){const t=(a-20*r.length)/c
r.forEach(e=>{e.R*=t})
p=20*r.length}const d=u.reduce((t,e)=>t+e,0)
r.forEach((t,a)=>{o.push(["s",p*u[a]/d,e])
o.push(["c",t.R,t.d,e,t,s++])})})
const l=[],h=[],c=[],u=[],p=[],d=[]
let f=0,m=0,g=a[0].bear,M=0,b=0
const k=[]
o.forEach(t=>{const e=t[0]==="c",a=e?t[1]*Math.abs(t[2]):t[1],n=e?Math.sign(t[2])/t[1]:0
if(e){const e=t[4]
r.push({i:t[5],s0:b,s1:b+a,R:+t[1].toFixed(1),deg:Math.round(t[2]*180/Math.PI),name:e.name,sec:t[3],hp:e.hp})}let o=M
while(o<a-1e-9){let a,r,i
if(!e){a=f+Math.cos(g)*o
r=m+Math.sin(g)*o
i=g}else{const e=t[1],s=Math.sign(n),l=f-Math.sin(g)*e*s,h=m+Math.cos(g)*e*s
i=g+o*n
a=l+Math.sin(i)*e*s
r=h-Math.cos(i)*e*s}l.push(a)
h.push(r)
c.push(i)
u.push(n)
p.push(t[e?3:2])
d.push(e?t[5]:-1)
o+=HILL_DS}M=o-a
if(!e){f+=Math.cos(g)*a
m+=Math.sin(g)*a}else{const e=t[1],o=Math.sign(n),r=f-Math.sin(g)*e*o,i=m+Math.cos(g)*e*o
g+=a*n
f=r+Math.sin(g)*e*o
m=i-Math.cos(g)*e*o}b+=a
k[t[e?3:2]]=b})
const x=l.length,w=x*HILL_DS
const T=new Float64Array(x),v=new Float32Array(x)
let y=e.alt0,A=0
a.forEach((t,e)=>{let a=A
while(a<x&&p[a]===e)a++
const o=Math.max(1,a-A),r=n()*6.28,i=[]
let s=0
for(let t=0;t<o;t++){const e=1+.3*Math.sin(r+t*HILL_DS/420)+.12*Math.sin(r*2+t*HILL_DS/130)
i.push(e)
s+=e}let l=y
for(let e=0;e<o;e++){T[A+e]=l
l+=(t.alt-y)*i[e]/s}y=t.alt
A=a})
for(let t=0;t<x;t++)v[t]=t<x-1?(T[t+1]-T[t])/HILL_DS:v[t-1]
r.forEach(t=>{t.i0=Math.floor(t.s0/HILL_DS)
t.i1=Math.min(x-1,Math.ceil(t.s1/HILL_DS))
t.iA=Math.min(x-1,Math.round((t.i0+t.i1)/2))
const o=a[t.sec],r=n(),i=!!t.name&&e.edge.indexOf(t.name)>=0
t.drop=i||r<o.drop
t.rail=t.drop&&!i&&n()<(t.hp?.7:.5)
t.alt=T[t.iA]
t.side=t.deg>0?1:-1})
let F=Infinity,S=-Infinity,R=Infinity,L=-Infinity
for(let t=0;t<x;t++){F=Math.min(F,l[t])
S=Math.max(S,l[t])
R=Math.min(R,h[t])
L=Math.max(L,h[t])}const P=a.map((t,n)=>({id:t.id,n:t.n,s0:n?k[n-1]:0,s1:k[n],alt0:n?a[n-1].alt:e.alt0,alt1:t.alt,cor:t.cor}))
HILL_COURSE[t]={id:t,n:e.n,len:w,ds:HILL_DS,N:x,x:Float64Array.from(l),y:Float64Array.from(h),h:Float64Array.from(c),k:Float64Array.from(u),z:T,grade:v,sec:Uint8Array.from(p),cor:Int16Array.from(d),corners:r,sections:P,box:[F,R,S,L],tree:e.tree,alts:hillAlts(t)}
return HILL_COURSE[t]}function hillPrep(t,e,a,n){t=Object.assign({},DEFAULT_CFG,t||{})
const o=n&&+n.dT||0,r=hillAlts(a)
const i=OPT.asp[t.asp]||OPT.asp.na,s=i.kind,l=Object.assign({},DEFAULT_ENV,e||{},{testType:"pull",humidity:n&&n.h!=null?+n.h:30})
const h=Object.assign({},l,{altitudeM:500,ambientC:20,humidity:40}),c=ambient(h)
const u=simulate(t,h),p=(u.tests||[]).find(t=>t.id==="compressor_map"),d=(u.tests||[]).find(t=>t.id==="cooling")
const f=!isDiesel(t)&&(isTwoStroke(t)?t.tsFuel==="carb":t.intake==="carb")
const m=(HILL_PR[t.turboSize]||3)*(i.compound?1.55:1),g=c.p+(+t.boost||0)*1e5
const M=r.map(e=>{const a=Object.assign({},l,{altitudeM:e,ambientC:hillAmbC(e)+o}),n=ambient(a),r=Object.assign({},t)
let i=""
if(s==="turbo"){let t=g
const e=(p?p.util:.5)*c.p/n.p
if(t>m*n.p){t=m*n.p
i="ratio"}if(e>1&&t>g/Math.pow(e,.85)){t=g/Math.pow(e,.85)
i="flow"}r.boost=Math.max(0,(t-n.p)/1e5)}else if(s!=="na")r.boost=(+t.boost||0)*Math.pow(n.p/c.p,.6)
if(f)r.lambda=+(t.lambda*Math.sqrt(n.rho/c.rho)).toFixed(3)
const h=simulate(r,a)
return{alt:e,rho:n.rho,p:n.p,T:n.T,ambC:a.ambientC,boost:s==="na"?0:r.boost,lambda:r.lambda,hp:h.peakHp,tq:h.peakTq,lim:i,res:h,prep:roadPrep(r,h)}})
const b=u.peakHp*.7457*.82*.62
return{hill:hillId(a),dT:o,cfg:t,kind:s,carb:f,efi:!f,ref:{hp:u.peakHp,rho:c.rho,p:c.p,boost:s==="na"?0:+t.boost||0,lambda:t.lambda},pts:M,refRes:u,coolQ:b/.62,radKw:b/Math.max(.05,d?d.util:.5),VdL:Math.max(.3,(u.Vd||2e3)/1e3),kg:u.kg,fails:u.fails||[],redline:t.redline}}const HILL_BUMP=.6
const hillVTop=t=>t<=100?Math.min(t,57):57+20*(1-Math.exp(-(t-100)/60))
function hillCar(t,e){e=e||{}
const a=HILL_CLASSES[e.cls]||HILL_CLASSES.open,n=HILL_AERO[e.aero]||HILL_AERO.none,o=HILL_TYRES[e.tyre]||HILL_TYRES.sport
const r=t.pts[0].prep,i=roadCar(r,{ch:e.ch,tyre:e.tyre in ROAD_TYRES?e.tyre:"semi"})
i.m=(i.m-75)*a.massK+75
i.crr=i.C.rr*i.m*ROAD_G
const s=o.mu*roadWetMu(e.tyre in HILL_TYRES?e.tyre:"sport",e.wet)
i.mu=s
i.muLat=s*i.kBal*i.kLoad*.97
i.muLong=s*i.kLoad*1.12
i.clA=i.C.clA+n.clA
i.cdA=i.C.cdA+n.cdA
i.tyre=e.tyre in HILL_TYRES?e.tyre:"sport"
i.aero=e.aero in HILL_AERO?e.aero:"none"
i.cls=e.cls in HILL_CLASSES?e.cls:"open"
const l=Math.min(r.peakHpRpm||i.redline*.85,i.redline),h=i.gears[i.gears.length-1],c=hillVTop(i.vPow)
i.fdAuto=clamp(l*2*Math.PI/60*i.rw/(c*h),.9,7.5)
i.fd=clamp(i.fdAuto*clamp(+e.finalK||1,.6,1.6),.7,9)
return roadSetup(i,e.setup,HILL_BUMP)}const hDrag=(t,e,a)=>.5*a*t.cdA*e*e+t.crr
function hTrac(t,e,a,n){const o=.5*n*t.clA*e*e,r=t.m*ROAD_G,i=t.muLong*Math.sqrt(Math.max(0,1-a*a))*(t.tK?1-t.tK*a:1)*(t.kD?1+t.kD*a:1),s=t.h/t.wb
if(t.drive==="awd")return i*(r+o)*.98
if(t.drive==="fwd")return i*(r*t.front+o*.45)/(1+i*s)
return i*(r*(1-t.front)+o*.55)/Math.max(.3,1-i*s)}const hBrake=(t,e,a,n)=>{const o=.5*n*t.clA*e*e,r=t.m*ROAD_G
return Math.min(t.brake*r,t.muLong*(r+Math.max(0,o)))*Math.sqrt(Math.max(0,1-a*a))*(t.kB||1)}
function hillCalls(t,e){const a=hillCourse(e),n=pullRng((t^24301)>>>0)
return a.corners.map(t=>{const e=n(),o=t.alt>a.tree
const r=e<(o?.22:.15)?"dusty":e<.78?"clean":"grippy"
const i=Math.sqrt(-2*Math.log(Math.max(1e-6,n())))*Math.cos(2*Math.PI*n())
return{call:r,gk:1+HILL_CALL[r]+.008*clamp(i,-2.4,2.4)}})}function hillPlan(t,e,a,n){const o=hillCourse(n),r=pullRng((a^42864)>>>0),i=clamp(e==null?.8:e,0,1),s=clamp((i-.8)/.2,0,1)
return o.corners.map((e,a)=>{const n=t[a].call
let o=n==="grippy"?1.03+.005*s:n==="dusty"?.962-.002*s:1
const l=i<=.8?1.4-i:.6*(1-s)
o+=(i-.8)*.02+.0065*s-(e.drop&&!e.rail?.012-.009*s:0)+.007*(r()-.5)*2*l
return+o.toFixed(4)})}function hillNew(t,e){const a=hillId(e.hill||t.hill),n=hillCourse(a),o=n.N,r=n.ds,i=hillCar(t,e),s=i.m,l=t.pts,h=l.length
const c=l.map(t=>roadEngine(t.prep,i)),u=e.seed>>>0||1,p=+t.dT||0
const d=e.calls||hillCalls(u,a),f=e.plan||hillPlan(d,.8,u,a),m=pullRng((u^255)>>>0)
let g=0,M=0
const b=l[0].alt,k=l[h-1].alt
const x=t=>{const e=clamp((t-b)/(k-b)*(h-1),0,h-1.0001)
g=e|0
M=e-g}
const w=t=>{x(t)
return l[g].rho+(l[g+1].rho-l[g].rho)*M}
const T=new Float32Array(o)
for(let t=0;t<o;t++)T[t]=w(n.z[t])
const v=new Float32Array(o)
for(let t=0;t<o;t++){const e=Math.abs(n.k[t])
if(e<1e-6){v[t]=95
continue}const a=e-i.muLat*.5*T[t]*i.clA/s
v[t]=a<=0?95:Math.min(95,Math.sqrt(i.muLat*ROAD_G/a))}const y=f.slice(),A=new Uint8Array(n.corners.length)
const F=new Float32Array(o)
let S=-1,R=-1,L=""
const P=520
const _=t=>{const e=Math.min(o-1,t+P)
for(let a=e;a>=t;a--){const t=n.cor[a],o=t>=0?v[a]*y[t]:v[a]
if(a===e){F[a]=o
continue}const l=F[a+1],h=Math.abs(n.k[a+1]),c=T[a+1],u=i.muLat*(ROAD_G+.5*c*i.clA*l*l/s),p=Math.min(.98,l*l*h/Math.max(.1,u))
const d=(hBrake(i,l,p,c)+hDrag(i,l,c))/s+ROAD_G*n.grade[a]
F[a]=Math.min(o,Math.sqrt(l*l+2*Math.max(.5,d)*r))}S=t
R=e}
const C={t:0,s:0,v:0,g:0,shiftLeft:0,b:new Float64Array(h),cool:88,coolPeak:88,derate:1,derateT:0,thr:0,brk:0,rpm:i.idle,alt:n.z[0],lat:0,latUse:0,off:null,kChk:0,d:0,dTgt:0,k:0,sec:0,splits:[],offs:[],moments:0,dnf:null,done:false,vmax:0,hpNow:l[0].hp,pf:1,dmg:0,trace:[],nextTr:0,e:0,ev:null,launch:0}
const E={car:i,T:n,calls:d,plan:y,st:C,E:c,prep:t}
const O=n.corners
const $=t=>{const e=c[g].tq(t,C.b[g]),a=c[g+1].tq(t,C.b[g+1])
return e+(a-e)*M}
E.step=function(e,a){if(C.done)return
const u=Math.min(o-2,Math.floor(C.s/r)),f=hillZ(n,C.s),b=w(f),k=c[g]
C.alt=f
if(a&&a.c!=null){let t=false
for(let e=C.k;e<O.length&&O[e].s0<C.s+P*r;e++)if(!A[e]&&Math.abs(y[e]-a.c)>1e-4){y[e]=a.c
t=true}if(t)S=-1}while(C.k<O.length&&C.s>=O[C.k].s0-2){A[C.k]=1
if(C.s<O[C.k].s1)break
C.k++}if(S<0||u<S||u>S+P/3)_(u)
if(C.off){const t=C.off
t.t-=e
C.thr=.2
C.brk=0
C.v=Math.max(t.t>t.T*.5?0:3,C.v-9*e)
C.dTgt=t.side*(t.t>1?7.5:0)
C.s+=C.v*e*.5
C.t+=e
C.d+=(C.dTgt-C.d)*Math.min(1,e*1.6)
if(t.t<=0){C.off=null
C.dTgt=0
C.g=0}return}const x=C.v,T=Math.abs(n.k[u]),R=i.muLat*(ROAD_G+.5*b*i.clA*x*x/s),L=Math.min(.995,x*x*T/Math.max(.1,R))
C.latUse=L
let E=Math.max(rpmOf(i,x,C.g),i.idle)
if(C.shiftLeft<=0){const t=bestGear(i,k,x),e=bestGear(i,k,x,.9)
if(t>C.g&&x>1)C.shiftLeft=i.shift
else if(e<C.g&&gearPull(i,k,x,e)>1.12*gearPull(i,k,x,C.g)){C.g=e
E=Math.max(rpmOf(i,x,C.g),i.idle)}}if(C.g===0&&x<8)E=Math.max(E,Math.min(i.redline*.8,Math.max(i.idle+1500,(l[0].prep.peakTqRpm||3500)*.8)))
const D=C.derate*(1-C.dmg)
const I=C.shiftLeft>0?0:$(E)*i.gears[C.g]*i.fd*i.eta/i.rw*D,K=hTrac(i,x,L,b),H=hDrag(i,x,b),q=s*ROAD_G*n.grade[u]
const G=s*mEff(i,C.g),N=C.s+Math.max(.5,x)*e,B=Math.min(o-1,Math.floor(N/r)),V=Math.min(o-1,B+1),W=N/r-B
const U=F[B]+(F[V]-F[B])*clamp(W,0,1)
let j=C.shiftLeft>0?0:1,Y=0,z=(Math.min(I,K)-H-q)/G
if(x+z*e>U){const t=(U-x)/e,a=t*G+H+q
if(a>=0){j=I>0?clamp(a/I,0,1):0
z=t}else{const e=-(hBrake(i,x,L*.98,b)+H+q)/s
Y=clamp(-a/Math.max(1,hBrake(i,x,0,b)),0,1)
j=0
z=Math.max(t,e)}}const X=Math.max(0,x+z*e)
C.s+=(x+X)/2*e
C.t+=e
C.v=X
C.thr=j
C.brk=Y
C.rpm=E
C.vmax=Math.max(C.vmax,X)
if(C.shiftLeft>0){C.shiftLeft-=e
if(C.shiftLeft<=0)C.g=Math.min(i.gears.length-1,C.g+1)}for(let t=0;t<h;t++)C.b[t]=c[t].boost(C.b[t],e,E,C.shiftLeft>0?.7:j)
const Q=$(E)*E*2*Math.PI/60/1e3*D
C.hpNow=(l[g].hp+(l[g+1].hp-l[g].hp)*M)*D
const J=hillAmbC(f)+p,Z=t.coolQ*clamp(Q*j/Math.max(1,t.ref.hp*.7457),0,1.6)
const tt=t.radKw*Math.max(0,C.cool-J)/85*Math.pow(b/t.ref.rho,.8)*clamp(.3+.7*x/30,.3,1.2)*(C.cool<86?.15:C.cool<92?.15+.85*(C.cool-86)/6:1)
C.cool+=(Z+.03*t.coolQ-tt)*e/(30+25*t.VdL)
C.coolPeak=Math.max(C.coolPeak,C.cool)
C.derate=C.cool>110?clamp(1-.025*(C.cool-110),.65,1):1
if(C.derate<.999)C.derateT+=e
if(C.cool>127){C.dnf={kind:"boil",s:C.s,t:C.t,name:n.sections[n.sec[u]].n}
C.done=true}C.stuckT=C.v<.5?(C.stuckT||0)+e:0
if(C.stuckT>20||C.t>1800){C.dnf={kind:C.stuckT>20?"stall":"time",s:C.s,t:C.t,name:n.sections[n.sec[u]].n}
C.done=true}const et=O[C.kChk]
if(et&&C.s>=et.s0+(et.s1-et.s0)*.5){C.kChk++
const t=v[et.iA]*d[et.i].gk,e=C.v/t-1
C.e=e
C.ev=null
if(e>.012&&e<=.03){C.moments++
C.v*=1-2.2*e
C.ev={kind:"moment",k:et.i,t:C.t}}else if(e>.03){const t=e>.065,a=t?et.drop?et.rail?"rail":"edge":"bank":"gravel"
if(a==="edge"){C.dnf={kind:"edge",s:C.s,t:C.t,name:et.name||n.sections[et.sec].n,k:et.i}
C.ev={kind:a,k:et.i,t:C.t}
C.done=true}else{const t=a==="gravel"?2.2+70*(e-.03):a==="rail"?9+6*m():7+4*m()
C.off={kind:a,T:t,t:t,side:-et.side,k:et.i,t0:C.t}
C.offs.push({kind:a,k:et.i,name:et.name,sec:et.sec,loss:+t.toFixed(1),at:Math.round(C.s)})
C.ev={kind:a,k:et.i,t:C.t}
if(a==="rail")C.dmg=Math.min(.15,C.dmg+.04)}}C.lastK=et.i}if(C.sec<n.sections.length&&C.s>=n.sections[C.sec].s1-1e-6){C.splits.push(+C.t.toFixed(3))
C.sec++}if(C.s>=C.nextTr){C.trace.push([Math.round(C.s),+(C.v*3.6).toFixed(1),Math.round(f),+C.cool.toFixed(1),+j.toFixed(2),+Y.toFixed(2),C.g+1,Math.round(C.hpNow)])
C.nextTr+=50}if(C.s>=n.len-r){C.s=n.len
C.done=true
while(C.splits.length<n.sections.length)C.splits.push(+C.t.toFixed(3))}}
E.result=function(){const e={time:C.dnf?null:+C.t.toFixed(3),dnf:C.dnf,splits:C.splits.slice(),offs:C.offs.slice(),moments:C.moments,vmax:+(C.vmax*3.6).toFixed(1),avgKmh:C.dnf?null:+(n.len/C.t*3.6).toFixed(1),coolPeak:Math.round(C.coolPeak),derateT:+C.derateT.toFixed(1),dmg:C.dmg,trace:C.trace,len:n.len,hp:l.map(t=>({alt:t.alt,hp:Math.round(t.hp),boost:+t.boost.toFixed(2),lambda:t.lambda,lim:t.lim})),refHp:Math.round(t.ref.hp),kind:t.kind,carb:t.carb,m:Math.round(i.m),fd:+i.fd.toFixed(2),fdAuto:+i.fdAuto.toFixed(2),cls:i.cls,tyre:i.tyre,aero:i.aero,ch:i.ch,drive:i.drive}
return e}
return E}function hillPass(t,e){const a=hillNew(t,e)
let n=0
const o=e.dt||.02
while(!a.st.done&&n++<12e4)a.step(o,null)
return Object.assign(a.result(),{calls:a.calls})}function hillAiPrep(t,e,a,n,o){const r=bogAiRes(t,false,a),i=pullRng((a^119)>>>0),s=ambient({altitudeM:500,ambientC:20,humidity:40}).rho
const l=o&&+o.dT||0,h=o&&o.h!=null?+o.h:30
const c=hillAlts(n).map(a=>{const n=ambient({altitudeM:a,ambientC:hillAmbC(a)+l,humidity:h}),o=n.rho/s
const i=e?a<3700?.97:.97-.22*(a-3700)/600:Math.pow(o,1.12)
const c=Object.assign({},r,{torque:r.torque.map(t=>t*i),peakHp:r.peakHp*i,peakTq:r.peakTq*i,kg:160+t*.12,aspKind:"na"})
return{alt:a,rho:n.rho,p:n.p,hp:c.peakHp,boost:0,lim:"",res:c,prep:roadPrep({asp:"na",redline:r.redline,cam:40},c)}})
return{hill:hillId(n),dT:l,kind:e?"turbo":"na",ref:{hp:t,rho:s},pts:c,coolQ:t*.7457*.82,radKw:t*.7457*.82*.62/(.3+.25*i()),VdL:3+3*i(),redline:r.redline}}function ovalGaussian(t){return Math.sqrt(-2*Math.log(Math.max(1e-9,t())))*Math.cos(2*Math.PI*t())}function ovalVlim(t,e){const a=ovalTrack(e),n=Math.tan(a.bank)
return Math.sqrt(a.R*OVAL_G*(n+t)/(1-t*n))}function ovalPrep(t,e,a){return dragPrep(t,e,a)}function ovalNew(t,e){const a=OVAL_CLASSES[e&&e.cls]||OVAL_CLASSES.street,n=a.veh
const o=Object.assign({cls:a.id,track:"clay",tyre:"med",grille:"mid",finalK:1,redline:6500,idle:850,seed:1,noFail:false,laps:25,off:0,night:null,moist:.5,lap0:0,skill:.88},e||{})
const r=ovalTrack(o.track),i=o.night||ovalNight(o.seed,r),s=r.len,l=r.R,h=r.ls,c=Math.PI*l,u=r.surf==="clay",p=i.amb!=null?i.amb:30
const d=t.rpms,f=t.torque,m=d.length,g=pullRng(o.seed),M=pullRng((o.seed>>>0^31249)>>>0)
const b=(t,e)=>{if(e<=d[0])return t[0]
if(e>=d[m-1])return t[m-1]
let a=1
while(d[a]<e)a++
const n=(e-d[a-1])/(d[a]-d[a-1])
return t[a-1]+n*(t[a]-t[a-1])}
const k=OVAL_TYRES[o.tyre]||OVAL_TYRES.med,x=OVAL_GRILLES[o.grille]||OVAL_GRILLES.mid
const w=Math.max(.5,(t.VdEq||t.Vd||2e3)/1e3),T=+t.kg||n.engRef
const v=n.mass+.35*(T-n.engRef),y=n.rf-2e-4*(T-n.engRef),A=n.tyreDia*.0254/2
const F=o.redline*2*Math.PI/60*A/(n.vTop*r.vTopK)/clamp(+o.finalK||1,.6,1.6),S=.9,R=o.redline,L=R*1.03
const P=.1*(t.peakTq||300),_=Math.max.apply(null,f),C=b(f,.45*R)/Math.max(1,_)
const E=.05+.3*Math.pow(clamp(1-C,0,1),1.5)
const O=n.cdA*x.cd,$=r.crr,D=.2
const I=t.aspKind||"na",K=+t.boostTarget||0
let H=I!=="na"&&K>0&&Array.isArray(t.naTorque)&&t.naTorque.length===m&&Array.isArray(t.boostCurve)&&t.boostCurve.length===m,q=null
if(H){q=new Array(m)
const e=[]
for(let a=0;a<m;a++){const n=t.boostCurve[a]
if(n>Math.max(.1,.15*K)){q[a]=Math.max(0,f[a]-t.naTorque[a])/n
e.push(a)}else q[a]=null}if(!e.length)H=false
else for(let a=0;a<m;a++)if(q[a]==null){let n=e[0]
for(const t of e)if(Math.abs(t-a)<Math.abs(n-a))n=t
q[a]=q[n]*Math.max(0,t.naTorque[a])/Math.max(1,t.naTorque[n])}}const G=H&&I==="turbo",N=_*1.06,B=t.turboMm||54
const V=(.25+1*clamp((B-46)/52,0,1.2))*(t.turboUnits===2&&!t.compound?.78:1)*clamp(Math.pow(2.5/w,.3),.55,1.5)*(t.vgt?.72:1)
const W=t.peakHpRpm||R*.85,U=e=>H?Math.max(0,b(t.boostCurve,e)):0
const j=t=>t<=d[0]?f[0]*Math.max(.3,t/d[0]):b(f,t)
function Y(e){if(!H)return j(e)
const a=j(e),n=ot.boost-U(e),o=b(q,e)
return n>=0?Math.min(a+o*n,Math.max(N,a)):Math.max(b(t.naTorque,e),a+o*n)}function z(e,a,n){if(!H){ot.boost=0
return}const o=Math.min(K,U(a)*Math.pow(clamp(n,0,1),G?1.5:1))
let r=.05
if(G){r=o>ot.boost?V/Math.pow(clamp(a*Math.max(.15,n)/W,.08,1.3),.75):.35
if(t.compound&&o>ot.boost)r*=ot.boost>.5*K?1.35:.7}ot.boost=clamp(ot.boost+(o-ot.boost)*(1-Math.exp(-e/Math.max(.03,r))),0,K)}const X=Array.isArray(t.egtCurve)&&t.egtCurve.length===m,Q=t.egtLimitC||(t.diesel?900:960)
const J=e=>{const a=(t.tests||[]).find(t=>t.id===e)
return a?a.util:0}
const Z=(7+2.6*w)*1e3,tt=n.kw*1e3*.5/62*.36*x.ua/clamp(.55+1*J("cooling"),.7,1.6),et=t.diesel?.42:.52
const at=(t.tests||[]).filter(t=>!t.slow).map(t=>({id:t.id,h:Math.max(0,(t.util||0)-.85)*.0012})).filter(t=>t.h>0),nt=at.reduce((t,e)=>t+e.h,0)
const ot={t:0,s:-Math.max(0,+o.off||0),v:Math.min(n.vTop*.45,20),rpm:o.idle*3,thr:0,tf:0,foot:0,boost:0,c:.98,cool:84+6*clamp(J("cooling"),0,1.2),coolPeak:0,hotT:0,radPack:0,egt:420,egtPeak:420,egtDose:0,wear:0,lap:0,laps:[],lapT0:0,cid:0,xi:1,aim:.98,over:0,slideK:0,vlimE:25,slideT:0,slides:0,spinT:0,wot:0,loadT:0,maxV:0,broke:null,failKind:null,failAt:Infinity,done:false,finish:null,mu:.7,vlim:25,vc:25,dirty:0,derate:1,derT:0,trace:[],bestLap:Infinity,last:0,spin:0,lugT:0,thrN:0,thrT:0,stopWhy:null,rpmCorner:0,rpmExit:0}
ot.coolPeak=ot.cool
if(!o.noFail&&t.fails&&t.fails.length){const e=(t.tests||[]).find(e=>e.name===t.fails[0])
ot.failKind=e?e.id:"rod_tension"
ot.failAt=o.laps*r.lapRef*(.12+.55*g())}const rt=25+g()*55
let it=g()*1,st=0,lt=-1,ht=0,ct=0,ut=0
const pt=n.brake*r.brakeK*OVAL_G,dt=clamp(o.skill,.2,1)
function ft(t){return gt(t)}const mt={}
function gt(t){if(mt[t]==null)mt[t]=ovalGaussian(M)
return mt[t]}function Mt(e){ot.t+=e
const a=(o.lap0||0)+Math.max(0,ot.s)/s,d=clamp(o.moist*i.wet*1.2,0,1)*Math.exp(-a/(6+8*i.fast))
const f=1-r.wearMu*Math.pow(clamp(ot.wear,0,1.3),1.3)
ot.mu=i.mu*n.mu/.7*(1+.1*d)*k.mu*f
if(!u)ot.mu*=1-.05*i.grease*(1-Math.exp(-a/12))
ot.vlim=ovalVlim(ot.mu,r)
const m=ot.mu*(1+.05*clamp(o.moist*i.wet*1.2,0,1)*Math.exp(-a/(6+8*i.fast))),M=m*v*OVAL_G*y/(1-m*D),w=$*v*OVAL_G
let T=.96
for(let t=0;t<3;t++){const t=T*ot.vlim,e=.5*1.15*O*t*t+w+v*(t*t/l)*r.scrub
T=Math.pow(Math.max(.02,1-Math.pow(Math.min(.999,e/M),2)),.25)}ot.vlimE=ot.vlim*T
const _=(ot.s%s+s)%s,C=(_+h/2)%s
let I=false,K=0,H=0
if(C>=h&&C<h+c){I=true
H=1}else if(C>=2*h+c){I=true
H=2}else K=C<h?h-C:2*h+c-C
const q=Math.max(0,Math.floor(ot.s/s))
if(ot.cid!==H){ot.cid=H
if(H){ot.xi=1+.02*ovalGaussian(g)
const t=ot.c*(1+((1-dt)*.028+.004*clamp((ot.c-.97)/.03,0,1))*ovalGaussian(g))
ot.aim=Math.min(t,1)
ot.over=Math.max(0,t-1)
if(ot.over>.003){ot.slides++
ot.slideT=.9
ot.slideK=clamp(ot.over/.012,.15,1)
ot.slideEv={t:ot.t,lap:q+1,over:ot.over}}ht=0
ct=0}}const N=o.gap?o.gap(ot.s,ot.t):Infinity
ot.dirty+=((N<18?clamp(1-N/18,0,1):0)-ot.dirty)*Math.min(1,e*2)
const B=ot.xi*ot.aim*(1-2.2*(ot.over>.003?ot.over:0))*(1-r.dirtyK*ot.dirty)
ot.vc=ot.vlimE*B
const V=I?ot.vc:Math.sqrt(ot.vc*ot.vc+2*pt*Math.max(0,K-4))
const W=Math.max(0,ot.v),U=W*F/A*60/(2*Math.PI)
ot.rpm=Math.max(U,o.idle*1.4)
const j=ot.rpm,J=ot.cool
z(e,j,ot.tf)
const ft=J>112?clamp(1-.04*(J-112),.5,1):1
ot.derate=ft
const mt=Y(j)*ft*(j>R?clamp((L-j)/(L-R),0,1):1)
const gt=Math.max(1,mt*F*S/A)
const Mt=I?W*W/l:0,bt=.5*1.15*O*W*W,kt=$*v*OVAL_G,xt=I?v*Mt*(r.scrub+(ot.slideT>0?.12*ot.slideK:0)):0
const wt=bt+kt+xt
const Tt=ot.mu*(1+.05*d),vt=Tt*v*OVAL_G*y/(1-Tt*D),yt=I?clamp(W/ot.vlim,0,1.2):0
let At=I?vt*Math.sqrt(Math.max(0,1-Math.pow(yt,4))):vt
if(ot.slideT>0){At*=1-clamp(6*ot.over,0,.5)*Math.min(1,ot.slideT/.5)
ot.slideT-=e}let Ft,St=0
const Rt=V-W
if(Rt<-.12){Ft=0
St=Math.min(pt*v,v*-Rt/Math.max(e,.15)*.9)}else Ft=clamp((wt+v*Rt/.35)/gt,0,1)
const Lt=At*(1.01+(1-dt)*.12)/gt
ot.thrN+=1
if(Ft>Lt)ot.thrT+=e
ot.thr=Math.min(Ft,Lt)
const Pt=e/(E+.12),_t=e/.06
ot.tf=ot.thr>ot.tf?Math.min(ot.thr,ot.tf+Pt):Math.max(ot.thr,ot.tf-_t)
let Ct=ot.tf*mt-(1-ot.tf)*P*clamp(j/R,.3,1)
if(j>R)Ct=Math.min(Ct,0)
const Et=Ct*F*S/A
let Ot=Et,$t=0
if(Et>At){$t=Et/Math.max(1,At)
Ot=At*(.86+.14/$t)
ot.spinT+=e*clamp($t-1,0,1)}ot.spin=$t
let Dt=(Ot-wt-St)/v
if(ot.v<=0&&Dt<0)Dt=0
ot.v=Math.max(1,ot.v+Dt*e)
ot.s+=ot.v*e
ot.acc=Dt
ot.maxV=Math.max(ot.maxV,ot.v)
if(I){ht+=yt
ct++
if(ct>5)ot.rpmCorner=j}else ot.rpmExit=Math.max(ot.rpmExit,j)
if(j<o.idle*2&&ot.tf>.6)ot.lugT+=e
ot.wear+=e*k.wear*.45*(5e-4+.0021*Math.pow(yt,4)+(ot.slideT>0?.004*ot.slideK:0)+.0018*clamp($t-1,0,1)+4e-4*(1-d))
const It=Math.max(0,Ct)*j*2*Math.PI/60,Kt=.28+.72*clamp(ot.v/16,0,1)
ot.radPack=clamp(ot.radPack+e*(ot.dirty*.0034*x.pk*r.dust+3e-4*x.pk*r.dust-(N>30?.004:6e-4)*(.4+ot.radPack)),0,.85)
ot.cool+=e*(et*It-tt*(ot.cool-p)*Kt*clamp((ot.cool-78)/14,.15,1)*(1-.6*ot.radPack))/Z
ot.coolPeak=Math.max(ot.coolPeak,ot.cool)
if(ot.cool>122)ot.hotT+=e
else ot.hotT=Math.max(0,ot.hotT-e*.5)
if(ot.cool>112)ot.derT+=e
const Ht=(X?b(t.egtCurve,j):t.diesel?720:800)*(.4+.6*ot.tf)
ot.egt+=(Ht-ot.egt)*(1-Math.exp(-e/6))
ot.egtPeak=Math.max(ot.egtPeak,ot.egt)
if(ot.egt>Q)ot.egtDose+=e*(ot.egt-Q)/60
if(ot.tf>.5)ut+=e
ot.loadT=ut
const qt=Math.floor(ot.s/s)
if(qt>ot.lap){const t=ot.t-ot.lapT0
ot.laps.push(+t.toFixed(3))
ot.lapT0=ot.t
ot.lap=qt
ot.last=t
if(ot.lap>1||(o.off||0)===0)ot.bestLap=Math.min(ot.bestLap,t)
if(ot.lap>=o.laps){ot.done=true
ot.finish=ot.t
ot.stopWhy="flag"}}if(!o.noFail&&!ot.broke){st+=nt*e*(ot.tf>.3?1:.3)
if(ot.failKind&&ut>=ot.failAt)ot.broke=ot.failKind
else if(o.wornAt&&ot.lap>=o.wornAt)ot.broke="worn"
else if(ot.hotT>2.2)ot.broke="head_lift"
else if(ot.egtDose>rt)ot.broke=G&&(t.egtLimitC||0)<=ot.egt?"turbo":t.diesel?"piston":"crown_temp"
else if(nt>0&&st>it*1+0){const t=g()*nt
let e=0,a=at[0].id
for(const n of at){e+=n.h
if(t<=e){a=n.id
break}}ot.broke=a
it=9}if(ot.broke){ot.failKind=ot.broke
ot.stopWhy="broke"
ot.done=true
ot.finish=null}}if(ot.t-lt>=.25){lt=ot.t
ot.trace.push([+ot.t.toFixed(2),+ot.s.toFixed(1),+ot.v.toFixed(1),Math.round(ot.rpm),Math.round(ot.cool),+ot.mu.toFixed(3),+ot.wear.toFixed(3)])}}function bt(t,e){if(e&&e.c!=null)ot.c=clamp(+e.c,.8,1.08)
else ot.c=kt(o.skill)
t=Math.min(.25,Math.max(0,t))
let a=Math.max(1,Math.ceil(t/.02))
const n=t/a
while(a-- >0&&!ot.done)Mt(n)
return ot}function kt(t){const e=t==null?.88:t,a=Math.max(0,Math.floor(ot.s/s))
const n=(1-clamp(e,.2,1))*.028,o=clamp((e-.75)/.15,0,1),r=106+11*o
let i=1-1.2*n-.006+.004*o+ft(a)*n*.5
if(ot.cool>r)i-=.006*(1-o)+(.0016+.0044*o)*(ot.cool-r)
if(ot.wear>.8)i-=.006
return clamp(i,.9,1.04)}function xt(){const t=[],e=ot.laps,a=e.length?Math.min.apply(null,e):null
if(ot.broke)t.push(ot.broke==="head_lift"?u?`The water hit ${Math.round(ot.coolPeak)} °C with the radiator ${Math.round(ot.radPack*100)}% clogged with clay: it lifted the head. A more open grille, or less time in the car ahead's dust.`:`The water hit ${Math.round(ot.coolPeak)} °C: a lap of mostly full throttle at these speeds gives it little rest, and it lifted the head. A more open grille, or SAVE on the straights.`:ot.broke==="turbo"?`The turbine inlet sat at ${Math.round(ot.egtPeak)} °C: the hot side let go.`:ot.broke==="piston"||ot.broke==="crown_temp"?`The exhaust ran at ${Math.round(ot.egtPeak)} °C: it burned a piston.`:"A part gave up under load.")
if(ot.derT>4)t.push(`${ot.derT.toFixed(0)} s above 112 °C with the engine pulling power to save itself.`)
if(ot.spinT>3)t.push(`${ot.spinT.toFixed(1)} s of wheelspin: more torque than the ${u?"clay":"asphalt"} would take at that gearing.`)
if(ot.lugT>3)t.push(`${ot.lugT.toFixed(1)} s lugging under ${Math.round(o.idle*2).toLocaleString()} rpm. A shorter gear would keep it on the cam.`)
if(ot.slides>0)t.push(`${ot.slides} slide${ot.slides===1?"":"s"}: pace past what the corner held.`)
return{laps:e,lapN:e.length,best:a,time:ot.finish,finished:ot.done&&!ot.broke,broke:ot.broke,failKind:ot.broke?ot.failKind:null,coolPeak:Math.round(ot.coolPeak),radPack:+ot.radPack.toFixed(2),wear:+ot.wear.toFixed(2),peakEgt:Math.round(ot.egtPeak),maxKmh:Math.round(ot.maxV*3.6),slides:ot.slides,spinT:+ot.spinT.toFixed(1),derT:+ot.derT.toFixed(1),lugT:+ot.lugT.toFixed(1),mu:+ot.mu.toFixed(3),reasons:t,ratio:+F.toFixed(2),mass:Math.round(v),tyre:k.n,grille:x.n,cls:o.cls,track:r.id,rpmCorner:Math.round(ot.rpmCorner),rpmExit:Math.round(ot.rpmExit),trace:ot.trace}}return{st:ot,step:bt,auto:kt,result:xt,night:i,G:F,mass:v,vc0:ovalVlim(i.mu*n.mu/.7*k.mu,r),track:r}}function ovalAiRes(t,e){const a=bogAiRes(t,false,e)
a.VdEq=5400+Math.round(pullRng(e^119)()*2e3)
a.kg=190
return a}function ovalPass(t,e,a,n){const o=ovalNew(t,Object.assign({},e,{skill:a==null?.88:a}))
let r=0
while(!o.st.done&&r++<2e5)o.step(n||.04,null)
return o}function ovalSetup(t,e){const a=OVAL_CLASSES[e.cls]||OVAL_CLASSES.street,n=a.veh,o=e.redline||6500,r=n.tyreDia*.0254/2,i=ovalTrack(e.track)
const s=o*2*Math.PI/60*r/(n.vTop*i.vTopK)/clamp(+e.finalK||1,.6,1.6),l=ovalNight(e.seed||1,i),h=OVAL_TYRES[e.tyre]||OVAL_TYRES.med
const c=ovalVlim(l.mu*n.mu/.7*h.mu,i),u=c*s/r*60/(2*Math.PI),p=clamp(u*1.15,0,o),d=o*2*Math.PI/60*r/s
const f=t.rpms,m=t.torque,g=t=>{if(t<=f[0])return m[0]
if(t>=f[f.length-1])return m[m.length-1]
let e=1
while(f[e]<t)e++
return m[e-1]+(m[e]-m[e-1])*(t-f[e-1])/(f[e]-f[e-1])}
return{ratio:s,vc:c,rpmC:u,rpmE:p,tqC:g(u),tqE:g(p),topKmh:d*3.6,topMs:d,redline:o,vTop:n.vTop*i.vTopK}}({e24Amb:e24Amb,e24Sky:e24Sky,enduroPrep:enduroPrep,e24Rates:e24Rates,e24AiPrep:e24Ai,enduroClasses:enduroClasses,enduroClassOf:enduroClassOf,enduroNew:enduroNew,e24Need:e24Need,e24Lap:e24Lap,e24Order:e24Order,e24Pos:e24Pos,enduroStep:enduroStep,enduroWhere:enduroWhere,enduroResult:enduroResult,hillCourse:hillCourse,hillPrep:hillPrep,hillCar:hillCar,hillCalls:hillCalls,hillPlan:hillPlan,hillNew:hillNew,hillPass:hillPass,hillAiPrep:hillAiPrep,dragRun:dragRun,dragPass:dragPass,dragDriver:dragDriver,pullTrackK:pullTrackK,pullRun:pullRun,pullPass:pullPass,pullDriver:pullDriver,bogRun:bogRun,bogPrep:bogPrep,bogPass:bogPass,bogAiRes:bogAiRes,roadPrep:roadPrep,roadCar:roadCar,roadRun:roadRun,lapSim:lapSim,roadTest:roadTest,lsrFoot:lsrFoot,boatRun:boatRun,boatGuess:boatGuess,boatPrep:boatPrep,boatPass:boatPass,boatTune:boatTune,ovalVlim:ovalVlim,ovalPrep:ovalPrep,ovalNew:ovalNew,ovalAiRes:ovalAiRes,ovalPass:ovalPass,ovalSetup:ovalSetup})
//# sourceURL=sim-late.js
