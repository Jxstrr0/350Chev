
/* ===================== CLOUD BACKUP (1.76.159.0) =====================
   A copy of the backup code (app/savecode.js, the same PEW1: text Back up gives) kept online, so a career survives a lost
   phone or a cleared browser. Off until the player switches it on in Settings › Save › Cloud backup.
   Server: Longlight's cloud saves Worker at saves.longlight.games (source and tests in Jxstrr0/Kelbo.Website,
   .github/worker/saves.js). PUT /v1/pew/<cloud code> with {savedAt, code}; GET the same address brings it back.
   The cloud code: 16 letters and numbers made on this phone (about 79 bits, so nobody can guess one). It is the only key
   to the copy, so it lives in its own key, "pew2-cloud" = {code, on, last, fp, tryFp, old}, on this phone only, like the Passport
   stamp: never in a backup code, a slot or the save, and never sent in a body (the server files copies under a hash).
   Sending: save() (app/state.js) calls clSoon(); the copy goes up once things go quiet (CL_WAIT), at most once a minute
   or so, never during a run, and not at all when nothing changed since the last copy (fp, a fingerprint of the backup
   without its time). When the page is hidden a pending copy goes with keepalive if it is small enough to.
   Two phones on one code (1.76.177.0): the copy holds one game, and the last phone to send used to win, so an old phone could put
   week 10 back over week 30. Now a send looks first. When the copy up there isn't the one this phone last sent (its fingerprint
   matches neither fp nor tryFp, a send whose answer never came), nothing goes up: clErr is "newer" and the card shows both games
   with Get that game and Keep this one. A send as the page closes can't wait for an answer, so it only goes if a look
   in the last five minutes was fine. A look stops counting when one fails, and when the page has been put away and comes
   back (another phone may have played since); whatever still waits then goes the usual way, with a look first.
   Two phones in the same second (1.76.230.1): every send says which copy it means to replace (over: the receivedAt of the copy
   the look saw, the server's own time for it, or 0 for none). If another one is there by then the server writes nothing and
   answers 409, and the game looks again, once: another phone's game pauses it as above, this phone's own goes up over it.
   This phone's own means any of clOurs: the last copy, and sends whose answer never came, from this page, from one that closed
   or from another tab. A tab whose game moved on in another tab (savStale, app/state.js) sends nothing: the other tab does.
   Restoring: the code typed on another phone fetches the copy, which then goes through the Restore sheet like a pasted
   code: every check (buRead) and the same confirm. Only then does this phone take on the cloud code and back up to it.
   The itch.io copy (1.76.170.1): on itch every game runs from one shared address, so another itch game can read this
   one's storage, and could plant a cloud key of its own to have the save sent to a code it knows. So there (CL_ITCH)
   the key is never read or written, nothing is ever sent, and the card is Restore from cloud only: the code typed
   fetches the copy for the Restore sheet and is then forgotten.
   Tests: `node check-savecode.js` (the cloud checks at its end). */
const CL_URL="https://saves.longlight.games/v1/pew/",CL_KEY="pew2-cloud";
const CL_ABC="23456789ABCDEFGHJKMNPQRSTUVWXYZ";   // no 0, 1, I, L or O to misread
const CL_WAIT=15000,CL_RETRY=60000,CL_KEEPALIVE=60000;   // a keepalive request may carry about 64 KB at most
const CL_LOOKED=3e5;   // how long one look at the cloud is trusted when the page closes
const CL_ITCH=typeof ON_ITCH!=="undefined"&&ON_ITCH;   // app/state.js; not defined in the node checks
let CL=null,clTimer=0,clBusy=false,clErr="",clDirty=false,clForce=false,clOkAt=0,clOver,clThere=null;   // clOver: which copy the last look or send saw up there; clThere: the other phone's backup, while the player decides
const clHex=v=>typeof v==="string"?v.replace(/[^0-9a-f]/g,"").slice(0,32):"";
const clNum=v=>typeof v==="number"&&isFinite(v)&&v>=0&&v<=8.64e15;
const clAt=a=>a&&Number.isSafeInteger(a.receivedAt)&&a.receivedAt>0?a.receivedAt:undefined;   // none in a very old answer: that send goes without over
function clClean(t){const c=String(t==null?"":t).toUpperCase().replace(/[^0-9A-Z]/g,"");
  return c.length===16&&[...c].every(ch=>CL_ABC.includes(ch))?c:null;}
const clShow=c=>c.replace(/(.{4})(?=.)/g,"$1-");   // K7QF2MXP9WCDHT4R -> K7QF-2MXP-9WCD-HT4R
function clNew(){let out="";while(out.length<16){const b=crypto.getRandomValues(new Uint8Array(24));
  for(const x of b)if(x<248&&out.length<16)out+=CL_ABC[x%31];}return out;}   // 248 = 8 x 31: every letter equally likely
/* this phone's cloud settings, read once; anything odd in the key reads as "off, no code" */
function clState(){if(CL)return CL;let o=null;if(!CL_ITCH)try{o=JSON.parse(localStorage.getItem(CL_KEY)||"null");}catch(e){}   // the itch copy never reads the key: off, no code
  if(!o||typeof o!=="object"||Array.isArray(o))o={};
  CL={code:clClean(o.code),on:o.on===true,last:clNum(o.last)?o.last:0,fp:clHex(o.fp)};
  if(o.tryFp)CL.tryFp=clHex(o.tryFp);
  return CL;}
/* the fingerprint of every copy of this phone's that may be up there, newest first: what this page knows, and what another tab wrote in the key */
function clOurs(c){let k=null;try{k=JSON.parse(localStorage.getItem(CL_KEY)||"null");}catch(e){}
  if(!k||clClean(k.code)!==c.code)k={};
  return[...new Set([c.tryFp,k.tryFp,c.fp,k.fp].concat(c.old||[],Array.isArray(k.old)?k.old:[]).map(clHex).filter(Boolean))];}
/* sure: it is known which copy is up there, so the older ones are forgotten. Otherwise they are kept, another tab's too */
function clStore(sure){if(CL_ITCH)return;const c=clState(),old=sure?[]:clOurs(c).filter(f=>f!==c.fp&&f!==c.tryFp).slice(0,8);
  if(old.length)c.old=old;else delete c.old;
  try{localStorage.setItem(CL_KEY,JSON.stringify(clState()));}catch(e){}}
/* cyrb128 of the backup without its time: spots a change, nothing more (the server checks every copy on its own) */
function clFp(str){let h1=1779033703,h2=3144134277,h3=1013904242,h4=2773480762;
  for(let i=0;i<str.length;i++){const k=str.charCodeAt(i);h1=h2^Math.imul(h1^k,597399067);h2=h3^Math.imul(h2^k,2869860233);h3=h4^Math.imul(h3^k,951274213);h4=h1^Math.imul(h4^k,2716044179);}
  h1=Math.imul(h3^(h1>>>18),597399067);h2=Math.imul(h4^(h2>>>22),2869860233);h3=Math.imul(h1^(h3>>>17),951274213);h4=Math.imul(h2^(h4>>>19),2716044179);
  h1^=h2^h3^h4;h2^=h1;h3^=h1;h4^=h1;return[h1,h2,h3,h4].map(h=>(h>>>0).toString(16).padStart(8,"0")).join("");}
/* is there anything worth keeping? A game has been picked (the intro is behind us). */
const clProgress=()=>!!(S&&S.mode);
/* true when cloud backup is on and its last copy is newer than `days` (the backup reminder stays quiet then) */
function clFresh(days){const c=clState();return c.on&&!!c.code&&c.last>0&&Date.now()-c.last<days*864e5;}

const clFpOf=d=>clFp(JSON.stringify(Object.assign({},d,{at:0})));
/* is the copy up there still the one this phone sent? true: yes, or there is none, or it is damaged (nothing to lose) */
async function clLook(c){clOkAt=0;const r=await fetch(CL_URL+c.code,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
  if(r.status===404){clOver=0;clOkAt=Date.now();return true;}
  if(!r.ok)throw new Error("cloud "+r.status);
  const a=await r.json();clOver=clAt(a);let d=null;try{const b=buRead(a&&a.code);d=b.kind==="full"?b.data:null;}catch(e){if(e&&e.bu==="newer")throw e;}   // made by a newer version of the game: not ours to replace, so the send waits (1.76.233.1)
  if(d){const f=clFpOf(d);if(f!==c.fp){if(!clOurs(c).includes(f)){clThere=d;return false;}
      c.fp=f;delete c.tryFp;delete c.old;}}   // a send whose answer never came, or another tab's: it is the last copy now
  clOkAt=Date.now();return true;}
function clSoon(){const c=clState();if(CL_ITCH||!c.on||!clProgress()||clErr==="newer")return;
  clDirty=true;if(!clTimer)clTimer=setTimeout(()=>clSend(false),CL_WAIT);}
async function clSend(leaving,again){clearTimeout(clTimer);clTimer=0;const c=clState();
  if(CL_ITCH||!c.on||!clProgress()||(!clDirty&&!clForce)||clErr==="newer")return;
  if(typeof savStale!=="undefined"&&savStale){clDirty=clForce=false;clRender();return;}   // another tab has the newer game, and backs it up
  if(!leaving&&(clBusy||(typeof testing!=="undefined"&&testing))){clTimer=setTimeout(()=>clSend(false),CL_WAIT);return;}   // never in the middle of a run
  let d,code;try{d=buMake();code=buCode(d);}catch(e){return;}
  const fp=clFpOf(d);
  if(fp===c.fp&&!clForce){clDirty=false;return;}
  if(leaving&&(code.length>CL_KEEPALIVE||clBusy||(c.tryFp&&c.tryFp!==fp)||Date.now()-clOkAt>CL_LOOKED))return;   // too big to go as the page closes, or not sure whose copy is up there: it goes next time
  if(!c.code){c.code=clNew();clStore();}
  clDirty=false;clBusy=true;const was=clForce;clForce=false;let moved=false;
  try{if(!leaving&&!await clLook(c)){clErr="newer";toast("Another phone has a different game in your cloud backup. See Settings, Saves");return;}
    c.tryFp=fp;clStore();
    const r=await fetch(CL_URL+c.code,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({savedAt:Date.now(),code,over:clOver}),keepalive:leaving,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
    if(r.status===409&&!again){moved=true;clOkAt=0;}   // another copy got there first, and nothing was written
    else if(r.status===413){clErr="big";}
    else if(!r.ok)throw new Error("cloud "+r.status);
    else{c.last=Date.now();c.fp=fp;delete c.tryFp;clErr="";clStore(true);clOver=clAt(await r.json().catch(()=>null));clOkAt=Date.now();}}
  catch(e){clDirty=true;clForce=was;clErr=navigator.onLine===false?"offline":"failed";if(!leaving)clTimer=setTimeout(()=>clSend(false),CL_RETRY);}
  finally{clBusy=false;clRender();}
  if(moved){clDirty=true;clForce=was;if(!leaving)await clSend(false,true);else if(!document.hidden)clSoon();}}   // look again, once; a second 409 waits for the usual retry
addEventListener("pagehide",()=>{if(clDirty)clSend(true);});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)clOkAt=0;if(clDirty){if(document.hidden)clSend(true);else clSoon();}});   // back again: the last look is old news, and a send that waited is timed again
addEventListener("online",()=>{if(clDirty)clSend(false);});

/* ---- Settings › Save › Cloud backup ---- */
function clAgo(t){const m=Math.round((Date.now()-t)/6e4);if(m<1)return"just now";if(m<60)return m+" min ago";
  const h=Math.round(m/60);if(h<24)return h+(h===1?" hour ago":" hours ago");
  return new Date(t).toLocaleDateString("en-CA",{month:"short",day:"numeric"});}
function clRender(){const box=$("clSeg");if(!box)return;const c=clState();
  if(CL_ITCH){box.hidden=true;$("clCodeBox").hidden=true;$("clNow").hidden=true;$("clLbl").textContent="restore only";
    $("clInfo").textContent="On itch.io every game shares one storage area, so this copy keeps no cloud code and doesn't back up by itself. Restore from cloud brings a game over from pew.longlight.games. To take this one there, use a backup code.";return;}
  box.querySelectorAll("button").forEach(b=>b.classList.toggle("on",(b.dataset.cl==="1")===c.on));
  $("clLbl").textContent=!c.on?"off":clErr==="offline"?"offline":clErr==="newer"?"paused":clErr?"not sent":c.last?"backed up "+clAgo(c.last):"on";
  $("clCodeBox").hidden=!c.code;if(c.code)$("clCode").textContent=clShow(c.code);
  const two=c.on&&clErr==="newer"&&!!clThere;$("clNow").hidden=!c.on||!clProgress()||two;$("clTwo").hidden=!two;
  $("clInfo").textContent=!c.on?(c.code?"Off. Your cloud code below still holds the last copy that went up."
      :"Keeps a copy of your backup code online, so it survives a lost phone. Only the game is sent, under a private cloud code, with nothing about you.")
    :clErr==="offline"?"Offline. It backs up once you're connected again."
    :two?`Backup is paused, because another phone sent a different game. In the cloud: ${buWhat(clThere.save)}${clNum(clThere.at)&&clThere.at?`, sent ${clAgo(clThere.at)}`:""}. On this phone: ${buWhat(snapshot())}. Which one do you want to keep?`
    :clErr==="big"?"This game is too big for cloud backup. Use Save backup file instead."
    :clErr?"The last copy didn't go through. It tries again by itself."
    :c.code?"Keep your cloud code somewhere safe, like a note or a screenshot. It's the only way to bring this game back on a new phone."
    :"It starts with your next save.";}
$("clSeg").addEventListener("click",e=>{const b=e.target.closest("[data-cl]");if(!b||CL_ITCH)return;const c=clState();
  c.on=b.dataset.cl==="1";clErr="";clThere=null;clStore();if(c.on){clDirty=true;clSend(false);}clRender();});
$("clNow").addEventListener("click",()=>{if(CL_ITCH)return;clForce=true;clDirty=true;clSend(false);$("clLbl").textContent="sending…";});
/* the other phone's game goes through the Restore sheet like any code (this phone's is kept as Previous game); keeping this one sends it up */
$("clGet").addEventListener("click",()=>{const c=clState();if(!clThere||CL_ITCH)return;clRestoreOpen();$("clIn").value=clShow(c.code);clFind(c.code,$("clErr"));});
$("clKeep").addEventListener("click",()=>{if(!clThere||CL_ITCH||!sure("Put this phone's game in the cloud? It replaces the other phone's copy there.","Keep this one"))return;
  const c=clState();c.fp=clFpOf(clThere);clThere=null;clErr="";clStore(true);clForce=clDirty=true;clSend(false);clRender();});
$("clCopy").addEventListener("click",async()=>{const c=clState();if(!c.code)return;
  try{await navigator.clipboard.writeText(clShow(c.code));toast("Cloud code copied");}catch(e){toast("Long-press the code to copy it");}});
$("clRestore").addEventListener("click",clRestoreOpen);
function clRestoreOpen(){
  buSheet("Restore from cloud",`<p class="hint" style="margin-top:0">Type the cloud code from your other phone (Settings › Save › Cloud backup there). It looks like K7QF-2MXP-9WCD-HT4R.</p>
<input class="clin" id="clIn" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" spellcheck="false" autocomplete="off" autocapitalize="characters" autocorrect="off" aria-label="Cloud code" aria-describedby="clErr">
<p class="hint buerr" id="clErr" role="alert"></p>
<div class="row"><button class="btn pri" id="clFind" style="flex:1">Find my game</button></div>`);
  const inp=$("clIn"),err=$("clErr");inp.addEventListener("input",()=>{err.textContent="";});
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clFind(inp.value,err);}});
  $("clFind").addEventListener("click",()=>clFind(inp.value,err));}
async function clFind(text,err){const code=clClean(text);
  if(!code){err.textContent="A cloud code has 16 letters and numbers, like K7QF-2MXP-9WCD-HT4R.";return;}
  if(typeof testing!=="undefined"&&testing){err.textContent=BU_MSG.busy;return;}
  err.textContent="Looking…";let data=null;
  try{const r=await fetch(CL_URL+code,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
    if(r.status===404){err.textContent="No game is saved under that code. Check it against the other phone.";return;}
    if(!r.ok)throw new Error("cloud "+r.status);
    data=await r.json();}
  catch(e){err.textContent=navigator.onLine===false?"You're offline. Connect and try again.":"The cloud didn't answer. Try again in a minute.";return;}
  const backup=data&&typeof data==="object"&&typeof data.code==="string"?data.code:"";
  err.textContent="";
  /* the copy is someone else's data until it passes every check: the Restore sheet reads it like a pasted code */
  buRestoreOpen();$("codeIn").value=backup;
  const kept=()=>{if(CL_ITCH)return;const c=clState();   // the itch copy forgets the code: nothing to keep in shared storage
    c.code=code;c.on=true;c.last=clNum(data.savedAt)?Math.min(data.savedAt,Date.now()):Date.now();c.fp=clFpOf(buRead(backup).data);delete c.tryFp;clThere=null;clErr="";clStore(true);clRender();};
  if(buRestore(backup||"\u0000",$("codeErr"),kept)===true)kept();}
clRender();
