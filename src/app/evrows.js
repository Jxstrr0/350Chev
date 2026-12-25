/* ===================== EVENT SETUP AS A SHORT LIST (1.76.225.0) =====================
   The Race tab of every event is a list: what the choice is, what it is set to, and a tap that opens the choices under it, one row at a
   time. The car stands at the track above it (app/stage.js), so the list stays short enough to leave it in sight.
   Nothing here builds a setting. Each event still writes its own (pullEnvHtml, bogEnvHtml, ...), envFold moves the car's settings to the Car
   setup tab, and evRows gathers what is left into rows, so a setting added to an event turns up by itself: a label with its buttons is a row
   named by the label. What must be seen without a tap stays out of the rows: the facts strip, a ladder, a warning, a note with a button.
   EVR.k is the open row, kept through the redraw that follows every choice; it is not saved. */
var EVR={t:"",k:""};   // var: renderEnv can run before this line on boot
/* labels that share a row; the row is named by the value */
const EVR_JOIN={Camera:"View",Playback:"View"},EVR_24={"Engine mode":"Strategy","Stint length":"Strategy","Fuel at the stops":"Strategy",Tyres:"Strategy","Tyre changes":"Strategy"};
const evrWord=b=>b?(b.firstChild.textContent||"").trim():"";
/* the picks in a group of settings, as one line: every lit button, then every slider's figure */
function evrPicks(els,max){const o=[];for(const n of els){for(const b of n.querySelectorAll(".seg:not(.advchips) button.on"))o.push(evrWord(b));for(const b of n.querySelectorAll("b[data-enum]"))o.push(b.textContent.trim());}
  return o.filter(Boolean).slice(0,max).join(" · ");}
function evrWx(t){const d=wxOn(t)&&wxDay(t);if(!d)return"Standard day";return`${d.t} °C · ${d.rain?wxRain(d.rain):t==="pull_sled"?(d.dirt>0.05?"damp dirt":d.dirt<-0.05?"dry dirt":"good dirt"):"dry"}`;}
function evRows(t){const box=$("envBox");if(EVR.t!==t){EVR.t=t;EVR.k="";}
  const rows=[],row=k=>{let r=rows.find(x=>x.k===k);if(!r)rows.push(r={k,n:[],v:""});return r;},top=[],car=box.querySelector(":scope > [data-dgcar]");if(car)car.remove();
  const adv=box.querySelector(":scope > .advf");let g=null;   // g: the row a note straight after a group belongs to
  for(const n of [...box.children]){if(n===adv)continue;
    if(n.matches(".lbl")){const nx=n.nextElementSibling;if(!nx||!nx.matches(".seg")){top.push(n);g=null;continue;}
      const l=n.textContent.trim(),k=(t==="race24"&&EVR_24[l])||EVR_JOIN[l]||l;g=row(k);if(k===l)n.classList.add("evrl");g.n.push(n);}
    else if(n.matches(".seg")&&g)g.n.push(n);
    else if(n.matches(".segbodynote")&&g)g.n.push(n);
    else if(n.matches(".drvrow")){g=null;rows.push({k:"drv",el:n});}
    else if(n.matches(".wxday")){g=null;const r=row("Weather");r.n.push(n);r.v=evrWx(t);}
    else if(n.matches(".e24scr")&&!n.querySelector(".e24spin")){g=null;const r=row("Scrutineering"),h=n.querySelector("b"),z=n.querySelector("p b.good,p b.warn,p b.crit");r.n.push(n);r.v=h.textContent.split("·").pop().trim()+(z?` · fails ${z.textContent}`:"");r.bad=!!n.querySelector("p.crit");}
    else if(n.matches("svg")||(n.matches("p.hint,.hint")&&!n.querySelector(".chip,.btn")&&!/--warn/.test(n.getAttribute("style")||"")))((t==="drag"||t==="pull_sled")&&g&&n.matches(".hint")?g:row("About")).n.push(n);
    else if(g&&n.matches(".frlane"))g.n.push(n);
    else{top.push(n);g=null;}}
  const at=k=>k==="About"?3:k==="View"?2:k==="Weather"?1:0;rows.sort((a,b)=>at(a.k)-at(b.k));
  const L=document.createElement("div");L.className="evrs";
  for(const r of rows){if(r.el){L.appendChild(r.el);continue;}
    const bad=r.n.map(n=>n.querySelector&&n.matches(".hint")&&n.querySelector('b[style*="--crit"]')).find(Boolean),open=EVR.k===r.k,d=document.createElement("div");
    const v=r.k==="About"?EVH[evCur()].v:r.v||evrPicks(r.n,4)||EV_NAME[evCur()];
    d.className="evr"+(open?" open":"");d.dataset.r=r.k;
    d.innerHTML=`<button type="button" class="evrh" aria-expanded="${open}"><span>${esc(r.k)}</span><b${bad||r.bad?' class="bad"':""}>${esc(v)}${bad?`<small>${esc(bad.textContent)}</small>`:""}</b><i aria-hidden="true"></i></button><div class="evrb"></div>`;
    const b=d.lastElementChild;r.n.forEach(n=>b.appendChild(n));L.appendChild(d);}
  /* the first row is the way into Car setup, with what the car is running. The strip says it in its own words (dragRaceHtml) */
  if(adv){const c=document.createElement("button");c.type="button";c.className="evrh evcar";c.dataset.dgcar="";
    c.innerHTML=`<span>${evCarWord(t).split(" ")[0]}</span><b>${esc(car?car.dataset.dgcar:evrPicks([adv.querySelector(".advsec")||adv],3))}</b><i aria-hidden="true"></i>`;L.insertBefore(c,L.firstChild);}
  top.forEach(n=>box.insertBefore(n,adv));box.insertBefore(L,adv);
  if(EVR.k&&!rows.some(r=>r.k===EVR.k))EVR.k="";}
/* open a row (the one that was open closes), or close it */
function evRowSet(k,on){EVR.k=on?k:"";document.querySelectorAll("#envBox .evr").forEach(d=>{const o=d.dataset.r===EVR.k;d.classList.toggle("open",o);d.firstElementChild.setAttribute("aria-expanded",String(o));});
  stgLay();
  if(on&&!sideOn()&&!deskOn()){const d=[...document.querySelectorAll("#envBox .evr")].find(x=>x.dataset.r===k);if(d)requestAnimationFrame(()=>{const p=$("panel"),r=d.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollTo({top:Math.max(0,p.scrollTop+r.top-q.top-8),behavior:calmScroll()});});}}
$("envBox").addEventListener("click",e=>{const h=e.target.closest(".evrh");if(!h||testing)return;const d=h.parentElement;evRowSet(d.dataset.r,!d.classList.contains("open"));buzz(4);});
