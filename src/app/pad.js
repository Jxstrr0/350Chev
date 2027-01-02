/* ===================== CONTROLLER (1.76.235.0) =====================
   Any standard gamepad, from the first button pressed. In a run it presses the keys the run already knows, so a pad and a keyboard do the
   same things: A or the right trigger is Space (the big button), X or the left trigger is L (lift, or save on the oval), Y is P (purge),
   up and down are the arrow keys (boat trim, the salt's shift), Start pauses. Everywhere else the D-pad or left stick moves from button to
   button, A presses, B goes back, the shoulder buttons change tab, X runs the test and Start opens Settings. Polled only while a
   controller is connected, on the browser's own frames (RAF0, app/pause.js) so it works with the run paused. */
const PAD={on:false,was:{},rep:{}};
const PAD_RUN={0:" ",7:" ",2:"l",6:"l",3:"p",12:"ArrowUp",13:"ArrowDown"};
function padKey(key,down){document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{key,bubbles:true,cancelable:true}));}
function padRoot(){const m=modalTop();if(m)return m;for(const id of ["glPop","ffBox","lesBox","tourBox"]){const e=$(id);if(e&&e.getClientRects().length)return e;}return $("app");}
/* the nearest button that way: how far along counts once, how far off to the side twice */
function padMove(dx,dy){const root=padRoot(),L=focusables(root),a=document.activeElement;if(!L.length)return;
  if(!L.includes(a)){(L.find(e=>e.matches(".pri"))||L[0]).focus();return;}
  if(dx&&a.matches("input[type=range]")){nudgeSlider(a,dx);return;}
  const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bd=1e9;
  for(const e of L){if(e===a||e.contains(a))continue;const q=e.getBoundingClientRect(),gx=Math.max(q.left-r.right,r.left-q.right,0),gy=Math.max(q.top-r.bottom,r.top-q.bottom,0),x=q.left+q.width/2-cx,y=q.top+q.height/2-cy;
    if(dx?x*dx<=1||(gx===0&&gy>0):y*dy<=1||(gy===0&&gx>0))continue;
    const d=dx?gx+gy*2+Math.abs(y)*.3:gy+gx*2+Math.abs(x)*.3;if(d<bd){bd=d;best=e;}}
  if(best){best.focus({preventScroll:true});best.scrollIntoView({block:"nearest",inline:"nearest"});}}
/* a press often paints its list again, and the button that had the focus is gone: take the one now standing in its place */
function padPress(a){const r=a.getBoundingClientRect(),off=e=>{const q=e.getBoundingClientRect();return Math.abs(q.left-r.left)+Math.abs(q.top-r.top);};a.click();
  setTimeout(()=>{if(document.activeElement!==document.body||runKind())return;const L=focusables(padRoot());if(L.length)L.reduce((b,e)=>off(e)<off(b)?e:b).focus({preventScroll:true});},60);}
function padBack(){if(RC.open){rcClose();return;}if($("sheet").classList.contains("on")||setOn()||ASK.on||PZ.on){if(setOn()&&$("setPane").classList.contains("saves")&&!ASK.on&&!$("sheet").classList.contains("on"))$("setPrev").click();else padKey("Escape",true);return;}
  if(curTab==="events"&&!testing&&$("evBack").getClientRects().length)$("evBack").click();else padKey("Escape",true);}
function padTab(d){if(modalTop())return;const B=[...document.querySelectorAll("#tabs [data-tab]")].filter(b=>b.getClientRects().length),i=B.findIndex(b=>b.dataset.tab===curTab),b=B[(i+d+B.length)%B.length];if(b){b.click();b.focus({preventScroll:true});}}
function padMenu(i){document.documentElement.classList.add("padnav");
  if(i===0){const a=document.activeElement;if(!a||!padRoot().contains(a)||!a.matches(FOCUSABLE)||!a.getClientRects().length)padMove(0,1);else padPress(a);}
  else if(i===1)padBack();else if(i===2){if(!modalTop())padKey("r",true);}
  else if(i===4||i===5)padTab(i===4?-1:1);
  else if(i===9){if(PZ.on)pauseOff();else if(!modalTop()||setOn())$("setOpen").click();}
  else if(i>=12&&i<=15)padMove(i===14?-1:i===15?1:0,i===12?-1:i===13?1:0);}
function padLoop(){const p=[...navigator.getGamepads()].find(g=>g&&g.mapping==="standard");if(!p){PAD.on=false;padDrop();return;}RAF0(padLoop);
  if(document.hidden||!document.hasFocus())return;
  const now=NOW0(),dn={};p.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5)dn[i]=1;});
  const x=p.axes[0]||0,y=p.axes[1]||0;if(Math.max(Math.abs(x),Math.abs(y))>.6)dn[Math.abs(x)>Math.abs(y)?x<0?14:15:y<0?12:13]=1;
  const live=!PZ.on&&!!runKind()&&!modalTop();
  for(const i in dn)if(!PAD.was[i]){PAD.rep[i]=now+380;const k=live&&PAD_RUN[i];
    if(k){if(!Object.values(PAD.was).includes(k))padKey(k,true);dn[i]=k;}else if(live&&i==9)pauseOn();else padMenu(+i);}
  else{dn[i]=PAD.was[i];if(i>=12&&dn[i]===1&&now>PAD.rep[i]){PAD.rep[i]=now+110;padMenu(+i);}}
  const was=PAD.was;PAD.was=dn;for(const i in was)if(!dn[i]&&was[i]!==1&&!Object.values(dn).includes(was[i]))padKey(was[i],false);}
function padDrop(){for(const i in PAD.was)if(PAD.was[i]!==1)padKey(PAD.was[i],false);PAD.was={};}
window.addEventListener("gamepadconnected",()=>{if(PAD.on||!navigator.getGamepads)return;PAD.on=true;RAF0(padLoop);});
document.addEventListener("pointerdown",()=>document.documentElement.classList.remove("padnav"),true);
/* L on the hill is LIFT, and on the oval SAVE, as it is the lift on the strip (app/drag-run.js) */
{const hold=(e,on)=>{if(e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=="l"||typingIn(e.target))return;const k=runKind();
  if(k==="hill"&&typeof hillRelease==="function"){if(on)hillPress("lift");else hillRelease("lift");}else if(k==="oval"&&typeof ovalPress==="function"){if(on)ovalPress("save");else ovalRelease("save");}};
  document.addEventListener("keydown",e=>hold(e,true));document.addEventListener("keyup",e=>hold(e,false));}
