/* ===== folds: Settings in the shared Longlight menu layout (1.76.162.0) =====
   Kelbo, 8 December 2026: every Longlight game's settings share one layout, each in its own look. Settings opens on a Saves card
   (On this phone, Backup code, Cloud backup, each with its state, and a "Safe in N places" / "Only on this phone" badge); a tap
   opens the Saves page (#set-save: slots, backup code, cloud backup, Start over) in the same pane, with ‹ Settings to go back
   (mSavesView). Below the card, folds in the shared order: Sound, Display, Controls, Game, Help and about, one open at a time
   (<details class="setfold" data-fold>, the open one remembered in S.folds; a fresh or older save starts with all closed), each
   headed by a one-line summary. accReveal() also opens the fold around a target. */
let mSavesView=()=>{};
(()=>{
  let busy=false;
  const cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):"";
  const set=(id,t)=>{const el=$(id);if(el&&el.textContent!==t)el.textContent=t;};
  function mPlaces(){let n=1;const c=typeof clState==="function"?clState():null;if(c&&c.on&&c.code&&!clErr)n++;
    if(S&&typeof S.bkAt==="number"&&S.bkAt>0&&Date.now()-S.bkAt<30*864e5)n++;return n;}
  function savesFill(){if(!S)return;let n=0;for(let i=1;i<=SLOTS;i++)if(readSlot(i))n++;
    const au=$("autoLbl");set("mSvPhone",`${cap(au?au.textContent:"autosave on")} · ${n} of ${SLOTS} slots`);
    const t=typeof S.bkAt==="number"&&S.bkAt>0?S.bkAt:0,d=t?Math.floor((Date.now()-t)/864e5):-1;
    set("mSvCode",!t?"Not made yet":d<1?"Made today":d<2?"Made yesterday":`Made ${d} days ago`);
    const c=typeof clState==="function"?clState():{on:false},cl=$("mSvCloud");
    if(cl){const lb=$("clLbl");const itch=typeof CL_ITCH!=="undefined"&&CL_ITCH;   // the itch copy: Restore from cloud only (app/cloud.js)
      set("mSvCloud",itch?"Restore only on itch.io":c.on?cap(lb?lb.textContent:"on"):"Off · keeps a free copy online");cl.className=itch?"":c.on&&!clErr?"ok":"warn";}
    const k=mPlaces(),b=$("mBadge");if(b){b.textContent=k>1?`Safe in ${k} places`:"Only on this phone";b.className="mbadge "+(k>1?"ok":"warn");}}
  function foldSums(){if(!S)return;
    set("setSumSound",`${S.sound===false?"off":"on"} · ${S.vol}%`);
    const g=document.querySelector("#gfxSeg button.on");
    set("setSumDisplay",`${cap(S.theme||"dark")}${g&&g.firstChild?" · "+g.firstChild.textContent.trim():""}`);
    set("setSumControls",`haptics ${S.haptics===false?"off":"on"} · camera ${S.followCam===false?"stays":"follows"}`);
    set("setSumGame",`${S.mode==="career"?"Career":"Test cell"} · ${S.psi?"PSI":"bar"}${S.dev?" · dev":""}`);
    set("mVer",`Prairie Engine Works ${VERSION} · © ${new Date().getFullYear()} Kelbo / Longlight Interactive`);
    savesFill();}
  function foldApply(){if(!S)return;const f=S.folds||{};busy=true;let one=false;
    document.querySelectorAll("#setBody .setfold").forEach(d=>{d.open=!one&&!!f[d.dataset.fold];if(d.open)one=true;});
    setTimeout(()=>{busy=false;},0);foldSums();}
  mSavesView=function(on,part){const p=$("setPane");p.classList.toggle("saves",!!on);$("set-save").hidden=!on;$("setPrev").hidden=!on;
    set("setTitle",on?"Saves":"Settings");foldSums();
    const body=$("setBody");if(!on){body.scrollTop=0;return;}
    const want={phone:"On this phone",code:"Backup code",cloud:"Cloud backup"}[part];let el=null;
    if(want)document.querySelectorAll("#set-save .svh b").forEach(b=>{if(!el&&b.textContent===want)el=b.parentNode;});
    setTimeout(()=>{if(el&&part!=="phone")el.scrollIntoView({block:"start"});else body.scrollTop=0;},30);};
  $("setBody").addEventListener("toggle",e=>{const d=e.target;if(busy||!d.classList||!d.classList.contains("setfold")||!S)return;
    if(d.open){busy=true;document.querySelectorAll("#setBody .setfold[open]").forEach(x=>{if(x!==d)x.open=false;});setTimeout(()=>{busy=false;},0);
      S.folds={[d.dataset.fold]:1};}
    else if(S.folds&&S.folds[d.dataset.fold])S.folds={};
    save();},true);
  $("setBody").addEventListener("click",e=>{const r=e.target.closest("[data-msv]");if(r)mSavesView(true,r.dataset.msv);});
  $("setPrev").addEventListener("click",()=>mSavesView(false));
  $("setOpen").addEventListener("click",()=>setTimeout(()=>{mSavesView(false);foldApply();},0));
  for(const ev of ["click","input"])$("setBody").addEventListener(ev,()=>setTimeout(foldSums,30));
  if(typeof accReveal==="function"){const ar=accReveal;accReveal=function(el){if(el&&el.closest&&el.closest("#set-save"))mSavesView(true);
    const f=el&&el.closest&&el.closest(".setfold");if(f&&!f.open)f.open=true;return ar.apply(this,arguments);};}
})();
