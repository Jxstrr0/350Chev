/* ===================== SAVE SAFETY 2 (1.76.177.0): the previous game, another tab, and saves that fail =====================
   The previous game: before a slot load, a restore, a wipe or a save that can't be read replaces the game, the old one is kept
   under "pew2-prev", and Settings › Saves shows it with Bring it back. Bringing it back swaps the two, so that can be undone too.
   One copy only, on this phone only: never in a backup code or the cloud copy.
     {v:1, at, why, save, slots?, legacy?}   a game. slots and legacy only when what replaced it replaced those too.
     {v:1, at, why, raw}                     text that couldn't be read as a game: it can be copied out, not brought back.
   Another tab: save() (app/state.js) won't write over a save this tab didn't write or read. It calls savOther() instead.
   The bar (#svBar) says so, and also when saving fails or the browser drops the 3D picture. */
const PREV_KEY="pew2-prev";
const PREV_WHY={slot:"Kept when you loaded a slot",restore:"Kept when you restored a backup",wipe:"Kept when you started over",back:"Swapped out when you brought the other one back",unread:"This one couldn't be read"};
function prevRead(){try{const p=JSON.parse(localStorage.getItem(PREV_KEY)||"null");if(!buObj(p)||p.v!==1)return null;
  if(typeof p.raw==="string")return p;   // only ever copied out as text, never shown or loaded
  cleanText(p);return buObj(p.save)&&buObj(p.save.cfg)?p:null;}catch(e){return null;}}
function prevClear(){try{localStorage.removeItem(PREV_KEY);}catch(e){}}
function prevStore(p){try{localStorage.setItem(PREV_KEY,JSON.stringify(Object.assign({v:1,at:Date.now()},p)));return true;}catch(e){return false;}}
/* the running game as a copy. A restore replaces the slots and the Legacy record as well, and a wipe can pay out Legacy points */
function prevMake(why,slots,legacy,d=buMake()){const p={why,save:d.save};if(slots)p.slots=d.slots;if(legacy)p.legacy=d.legacy;return p;}
/* true: go ahead. With no room for a copy the player decides */
function prevKeep(why,slots,legacy,go){if(!S||!S.mode)return true;   // no game yet: nothing to keep
  let ok=false;try{ok=prevStore(prevMake(why,slots,legacy));}catch(e){}
  return ok||sure("There's no room on this phone to keep a copy of your current game. Go ahead without one?","Go ahead",go);}
/* a save that can't be read is moved here before anything writes over it. Moved, not copied: it may not fit twice */
function prevUnread(raw){let had=null;try{had=localStorage.getItem(PREV_KEY);localStorage.removeItem("pew2-save");}catch(e){return;}
  if(prevStore({why:"unread",raw:String(raw)}))return;
  try{if(had!=null)localStorage.setItem(PREV_KEY,had);localStorage.setItem("pew2-save",raw);}catch(e){}}
let prevHtml=["",""];   // the row and the text it was made from: the Shop repaints it often
function prevRow(){let j="";try{j=localStorage.getItem(PREV_KEY)||"";}catch(e){}
  if(j===prevHtml[0])return prevHtml[1];const p=prevRead();prevHtml=[j,!p?"":`<div class="slot full"><div><h3>Previous game</h3><p>${p.raw!=null?"This save couldn't be read. Copy it before you clear it, in case it can be fixed.":slotSummary(Object.assign({},p.save,{savedAt:p.at}))+"<br>"+esc(typeof p.why==="string"&&hasOwn(PREV_WHY,p.why)?PREV_WHY[p.why]:"")}</p></div><div class="acts">${p.raw!=null?'<button class="pri" data-prev="copy">Copy it</button>':'<button class="pri" data-prev="back">Bring it back</button>'}<button class="del" data-prev="clear" aria-label="Clear the previous game">Clear</button></div></div>`];return prevHtml[1];}
function prevBack(){if(testing){toast("Let the run finish first");return;}
  const p=prevRead();if(!p||p.raw!=null||!buFullOk({v:BU_V,save:p.save,slots:p.slots||[],legacy:p.legacy})){toast("That game couldn't be read.");return;}
  const cur=buMake(),now=prevMake("back",!!p.slots,"legacy" in p,cur);
  if(!buWrite({save:p.save,slots:p.slots||cur.slots,legacy:"legacy" in p?p.legacy:cur.legacy})){toast("Couldn't write it. This phone's storage may be full.");return;}
  LG=null;const kept=prevStore(now);if(!kept)prevClear();
  applyLoaded(p.save,kept?"Previous game is back. The other one is kept in its place":"Previous game is back");}
$("slots").addEventListener("click",async e=>{const b=e.target.closest("[data-prev]");if(!b)return;const a=b.dataset.prev;
  if(a==="back")prevBack();
  else if(a==="clear"){if(sure("Clear the previous game? It can't be brought back after this.","Clear it")){prevClear();renderSaves();}}
  else{const p=prevRead();if(!p||p.raw==null)return;
    buSheet("Unreadable save",'<p class="hint" style="margin-top:0">Everything that was in the save, as text.</p><textarea class="code" id="prevRaw" readonly spellcheck="false" aria-label="The unreadable save"></textarea>');
    const ta=$("prevRaw");ta.value=p.raw;try{await navigator.clipboard.writeText(p.raw);toast("Copied");}catch(_){buSelect(ta);toast("Code selected. Long-press it and tap Copy.");}}});

/* ---- the bar: one message at a time, "tab" stays up over the others because nothing is saved until the player reloads ---- */
let svKind="",svQuiet=0;
function svBar(kind,text,btn,go,later){if(svKind==="tab"&&kind!=="tab")return;let bar=$("svBar");
  if(!bar){bar=document.createElement("div");bar.id="svBar";bar.setAttribute("role","status");
    bar.innerHTML='<span></span><button type="button" class="btn sm pri"></button><button type="button" class="pwalater">Later</button>';
    $("pops").prepend(bar);
    bar.children[2].addEventListener("click",()=>{svQuiet=Date.now();svHide(svKind);});}
  svKind=kind;bar.children[0].textContent=text;bar.children[1].textContent=btn;bar.children[1].onclick=go;bar.children[2].hidden=!later;
  bar.classList.add("on");}
function svHide(kind){if(svKind!==kind)return;svKind="";const b=$("svBar");if(b)b.classList.remove("on");}
function savOther(){savStale=true;svBar("tab","Your game moved on in another tab, so this one has stopped saving.","Reload",()=>location.reload(),false);}
addEventListener("storage",e=>{if(e.key==="pew2-save"&&e.newValue&&savSeen!==undefined&&e.newValue!==savSeen)savOther();});
/* saving failed (true) or works again (false): save() calls this. Later quiets it for five minutes */
function savFull(on){const l=$("autoLbl");if(l)l.textContent=on?"not saving":"autosave on";
  if(!on){svHide("full");return;}
  if(!S||!S.mode||Date.now()-svQuiet<3e5)return;
  svBar("full","Not saving: this phone's storage may be full. Make a backup code.","Saves",()=>{if(testing){toast("Let the run finish first");return;}svQuiet=Date.now();svHide("full");buOpenSaves();},true);}
/* a phone can take the 3D picture away (another app needed the memory). It often comes back by itself: say so only if it doesn't */
{let t=0;const gl=$("gl");
  gl.addEventListener("webglcontextlost",()=>{clearTimeout(t);t=setTimeout(()=>svBar("gl","The phone dropped the 3D picture. Your game is safe.","Reload",()=>location.reload(),true),2500);});
  gl.addEventListener("webglcontextrestored",()=>{clearTimeout(t);svHide("gl");});}
