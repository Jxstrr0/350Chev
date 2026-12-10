/* ---- engine codes: race a friend's engine in the other lane (1.76.170.0, Kelbo's pick from the itch.io review) ----
   An engine code is one engine as a line of text a player can send a friend: "PEWE1:" + the engine's settings that differ
   from the stock engine, as JSON, LZW-squeezed and base64url (buZip in app/savecode.js), + the same 6-character checksum
   as a backup code. A friend pastes it under Race a friend in Events > Drag, and the other lane runs that
   engine in a car the same as theirs (weight, tyres, gears, launch hardware from the engine), so the engines decide it
   (app/drag-run.js, dragStart).
   A code can come from anyone, so it is read like a save: a cut-off or edited code fails the checksum, and the engine
   inside goes through cfgGuard (app/state.js) before anything uses it. The friend's engine is kept in the save as
   S.friend {n: name, c: engine}, checked again by friendGuard whenever a save loads. Codes are the players' own data:
   they are read here, on the phone, and never sent anywhere. */
const ENG_V=1,ENG_PREFIX="PEWE"+ENG_V+":",ENG_MAX=24000,ENG_CFG_MAX=40000;   // ENG_CFG_MAX: the most a friend's engine may weigh as JSON (a real one with a full map is a few thousand characters)
const ENG_MSG={
  empty:"Paste a friend's engine code into the box first.",
  damaged:"That engine code is damaged or cut off. Copy the whole code again, from PEWE1: right to the end.",
  newer:"That engine code was made by a newer version of the game. Reload the page to update, then try again.",
  backup:"That's a backup code, not an engine code. Restore it in Settings > Saves.",
  notcode:"That doesn't look like an engine code. Engine codes start with \"PEWE1:\".",
  bad:"That code opened, but the engine inside doesn't look right."};
const engFail=k=>{const e=new Error(ENG_MSG[k]);e.eng=k;return e;};
function engName(n){return String(n==null?"":n).replace(/[\u0000-\u001F\u007F<>]/g,"").replace(/&/g,"+").replace(/\s+/g," ").trim().slice(0,28)||"A friend's engine";}
/* this engine as a code: only the settings that differ from stock, so the code stays short enough for a text message */
function engCode(){const D=SIM.DEFAULT_CFG,c={};for(const k of Object.keys(S.cfg))if(S.cfg[k]!==D[k])c[k]=S.cfg[k];
  const body=buZip(new TextEncoder().encode(JSON.stringify({v:ENG_V,n:engName(engineName()),c})));return ENG_PREFIX+body+buSum(body);}
/* a pasted code to {n, c, hp}, or an error with a message that is fine to show */
function engRead(text){
  const raw=String(text==null?"":text),s=raw.replace(/[\s\u200B-\u200D\u2060\uFEFF]+/g,"");
  if(!s)throw engFail("empty");
  if(/PEW\d+:/.test(s))throw engFail("backup");
  const m=/PEWE(\d+):/.exec(s);if(!m)throw engFail("notcode");
  if(m[1]!==String(ENG_V))throw engFail(+m[1]>ENG_V?"newer":"notcode");
  // the code up to the first space (words after it in a message are left out), or, for a code a chat app wrapped onto
  // several lines, the whole run with the breaks taken out: whichever passes the checksum
  const at=raw.indexOf(m[0]),tight=at<0?"":raw.slice(at+m[0].length).replace(/[^A-Za-z0-9_-][\s\S]*$/,""),loose=s.slice(m.index+m[0].length).replace(/[^A-Za-z0-9_-].*$/,"");
  const c=[tight,loose].find(x=>x.length>=7&&x.length<=ENG_MAX&&buSum(x.slice(0,-6))===x.slice(-6));
  if(!c)throw engFail("damaged");
  const body=c.slice(0,-6);
  let d;try{d=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(new Uint8Array(buUnzip(body))));}catch(e){throw engFail("damaged");}
  if(!d||typeof d!=="object"||Array.isArray(d)||d.v!==ENG_V||!d.c||typeof d.c!=="object"||Array.isArray(d.c))throw engFail("bad");
  const f={n:engName(d.n),c:Object.assign({},SIM.DEFAULT_CFG,cleanText(d.c))};
  if(!friendFix(f))throw engFail("bad");
  return f;}
/* the friend's engine goes through the same check as a saved engine; false if nothing usable is left */
function friendFix(f){if(!f||typeof f!=="object"||!f.c||typeof f.c!=="object"||Array.isArray(f.c))return false;
  f.n=engName(f.n);f.c=Object.assign({},SIM.DEFAULT_CFG,f.c);cfgGuard(f.c);
  /* cfgGuard checks the settings it knows and leaves the rest, so a code could carry millions of characters of junk beside
     the engine; kept in the save, that fills the phone's storage and every later save fails (1.76.170.2) */
  try{if(JSON.stringify(f.c).length>ENG_CFG_MAX)return false;}catch(e){return false;}
  try{const r=SIM.simulate(Object.assign({},f.c),Object.assign({},SIM.DEFAULT_ENV,{testType:"pull"}));f.hp=Math.round(r.peakHp)||0;f.kg=Math.round(r.kg)||0;}catch(e){return false;}
  return true;}
function friendGuard(){if(S.friend==null)return;const f=S.friend;
  if(!friendFix(f)){delete S.friend;return;}
  S.friend={n:f.n,c:f.c,hp:f.hp,kg:f.kg};}   // only what the game keeps: anything else that rode along in a save is left behind
const friendReady=()=>!!(S.friend&&S.friend.c);
/* "Race a friend" on the drag setup (test & tune only, not on race nights): the friend's engine once one is loaded, a box
   to paste a code, and Share my engine. Loading one puts it in the other lane at once; Other lane (Advanced > Driveline)
   switches between it, a time trial and the stock heads-up rival. */
function friendLaneHtml(){const F=S.friend,L=F&&LAYOUTS[F.c.layout],on=S.env.race==="friend";
  const paste=`<textarea id="frIn" rows="2" placeholder="PEWE1:…" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="A friend's engine code"></textarea>
    <div class="frbtns"><button type="button" class="btn sm" data-fr="load">Load their engine</button><button type="button" class="btn sm pri" data-fr="share">Share my engine</button></div>`;
  return `<div class="lbl"><span>Race a friend</span></div><div class="frlane">${F?`<div class="frcar${on?" on":""}"><div><b>${esc(F.n)}</b><span>${F.hp.toLocaleString("en-CA")} hp${L?" · "+esc(L.name):""} · ${on?"in the other lane, in a car like yours":"loaded"}</span></div>${on?"":`<button type="button" class="btn sm" data-fr="race">Race them</button>`}<button type="button" class="btn sm ghost" data-fr="clear">Clear</button></div>
    <details class="frmore"><summary>Load another engine, or share mine</summary>${paste}</details>`
    :`<p class="hint">Got an engine code from a friend? Paste it here: their engine runs in the other lane, in a car like yours, so it's engine against engine.</p>${paste}`}
    <p class="hint" id="frMsg" aria-live="polite"></p></div>`;}
async function friendShare(){let code="";try{code=engCode();}catch(e){toast("Couldn't make a code for this engine");return;}
  const text=`My engine for Prairie Engine Works: ${engName(engineName())}. Paste it under Race a friend in Events > Drag.\n${code}`;
  if(navigator.share&&!ON_ITCH){try{await navigator.share({text});return;}catch(e){if(e&&e.name==="AbortError")return;}}
  try{await navigator.clipboard.writeText(text);toast("Engine code copied. Send it to a friend.");return;}catch(e){}
  const ta=$("frIn");if(ta){ta.value=code;try{ta.select();}catch(e){}}const m=$("frMsg");if(m)m.textContent="Your engine code is in the box: copy it and send it to a friend.";}
document.addEventListener("click",e=>{const b=e.target.closest("[data-fr]");if(!b)return;const a=b.dataset.fr;
  if(testing){toast("Let the run finish first");return;}
  if(a==="share"){friendShare();return;}
  if(a==="clear"){delete S.friend;if(S.env.race==="friend")S.env.race="heads";save();renderEnv();return;}
  if(a==="race"){if(friendReady()){S.env.race="friend";save();renderEnv();}return;}
  if(a==="load"){const m=$("frMsg");let f;try{f=engRead(($("frIn")||{}).value);}catch(err){if(m)m.textContent=err.eng?err.message:ENG_MSG.bad;return;}
    S.friend={n:f.n,c:f.c,hp:f.hp,kg:f.kg};S.env.race="friend";save();renderEnv();toast(`${f.n} is in the other lane`);}});
