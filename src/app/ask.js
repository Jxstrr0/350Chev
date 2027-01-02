/* ===================== ASK FIRST: the game's own "are you sure" card (1.76.235.0) =====================
   sure(msg, yes) stands where the browser's confirm() stood. confirm() stops and waits; a card can't, so sure() shows it and returns
   false, and the handler gives up as if the player had said no. Yes presses the same button again, and this time sure() says true for
   that message. So nothing a handler does before it asks may matter, and the message must read the same both times.
   go: what Yes runs in place of that second press, for code that isn't a button's own handler. A chain of questions works the same way:
   every yes so far is kept until the chain ends. The first paragraph of msg is the heading; yes is the button ("Load it", "Yes"). */
const ASK={yes:new Set(),busy:false,on:false,back:null};
function askTarget(){const e=window.event,t=e&&e.type==="click"&&e.target&&e.target.closest?e.target.closest("button,a,[role=button]")||e.target:null;if(!t)return null;
  /* a board that repaints itself may swap the button for a new one while the card is up: find it again by its id or its data- names */
  const sel=t.id?"#"+CSS.escape(t.id):[...t.attributes].filter(a=>a.name.startsWith("data-")).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join("");
  return()=>{const b=t.isConnected?t:sel?document.querySelector(sel):null;if(b)b.click();};}
function sure(msg,yes,go){msg=String(msg);if(ASK.busy&&ASK.yes.has(msg))return true;
  const again=go||askTarget();if(!again)return confirm(msg);   // no button to press again: the browser asks
  ASK.more=true;askShow(msg,yes||"Yes",()=>{ASK.yes.add(msg);ASK.busy=true;ASK.more=false;try{again();}finally{ASK.busy=false;if(!ASK.more)ASK.yes.clear();}});
  return false;}
function askShow(msg,yes,fn){let w=$("ask");
  if(!w){w=document.createElement("div");w.id="ask";w.className="popcard";w.hidden=true;w.setAttribute("role","alertdialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-labelledby","askT");w.setAttribute("aria-describedby","askP");
    w.innerHTML='<div class="pcbox"><h2 id="askT"></h2><p id="askP"></p><div class="row"><button type="button" class="btn" id="askNo">Cancel</button><button type="button" class="btn pri" id="askYes"></button></div></div>';
    $("app").appendChild(w);w.addEventListener("click",e=>{if(e.target===w||e.target.id==="askNo")askClose(false);else if(e.target.id==="askYes")askClose(true);});}
  const q=msg.match(/^([^?\n]{1,90}\?)\s*([\s\S]*)$/);   // "Clear slot 2?" on its own, or the question and then what it means
  $("askT").textContent=q?q[1]:"Are you sure?";$("askP").textContent=q?q[2]:msg;$("askP").hidden=!!q&&!q[2];$("askYes").textContent=yes;
  ASK.fn=fn;if(!ASK.on)ASK.back=document.activeElement;ASK.on=true;w.hidden=false;$("askNo").focus({preventScroll:true});}
function askClose(ok){if(!ASK.on)return;const f=ASK.fn,b=ASK.back;ASK.on=false;ASK.fn=ASK.back=null;$("ask").hidden=true;
  if(b&&b.isConnected)b.focus({preventScroll:true});if(ok)f();else ASK.yes.clear();}
/* the card on top of everything that is open, for Tab, the arrow keys' stand-ins on a controller and Esc (app/pad.js) */
const MODALS=[["ask",e=>!e.hidden],["paused",e=>!e.hidden],["lgOver",e=>e.style.display!=="none"],["phSheet",e=>!e.hidden],["rcard",e=>!e.hidden],["sheet",e=>e.classList.contains("on")],["setPane",e=>e.classList.contains("on")],["intro",e=>e.style.display!=="none"]];
function modalTop(){for(const [id,f] of MODALS){const e=$(id);if(e&&f(e))return e;}return null;}
const FOCUSABLE='button:not([disabled]),a[href],input:not([type=hidden]):not([disabled]),select,textarea,summary,[tabindex]:not([tabindex="-1"])';
function focusables(root){return [...root.querySelectorAll(FOCUSABLE)].filter(e=>{if(!e.getClientRects().length)return false;const c=getComputedStyle(e);return c.visibility!=="hidden"&&c.pointerEvents!=="none";});}
document.addEventListener("keydown",e=>{
  if(ASK.on&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();askClose(false);return;}
  if(e.key==="Tab"){const m=modalTop();if(!m)return;const L=focusables(m);if(!L.length)return;const i=L.indexOf(document.activeElement),n=e.shiftKey?-1:1;   // Tab stays on the card that is open
    if(i<0||i+n<0||i+n>=L.length){e.preventDefault();L[i<0?0:(i+n+L.length)%L.length].focus();}return;}
  if(ASK.on&&!["Enter"," "].includes(e.key)){e.stopImmediatePropagation();}
},true);
