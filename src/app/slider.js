/* ===================== app/slider.js: a finger on a slider (1.76.229.1) =====================
   Adapted from BurnRate src/app/slider.js (26 December 2026). A phone browser moves a slider the moment a finger lands on it, so
   scrolling the page from a slider used to change the engine, and cost it its certificate. Here every slider waits to see what the
   finger does:
     up or down   the page scrolls and the slider stays where it was
     sideways     the slider follows the finger, as before
     a tap        sets the slider when the finger lifts
   The mouse and the keyboard never come through here, and neither does the throttle (.thr), which revs the engine as it is touched and
   has no page under it to scroll. The browser is told the same thing by touch-action (css/style.css). */
(()=>{
  const SLOP=6;        // pixels a finger may wander and still be a tap
  let g=null;          // this touch: the slider, where it began, the value before and the value the browser wants
  const send=(el,type)=>el.dispatchEvent(new Event(type,{bubbles:true}));
  const take=t=>{t.what="drag";t.el.value=t.want;send(t.el,"input");};
  /* the browser sends its own last "change" just after the finger lifts, so the touch is forgotten a moment later */
  const done=t=>setTimeout(()=>{if(g!==t)return;g=null;if(t.what==="drag"&&!t.kept&&t.el.isConnected)send(t.el,"change");});
  document.addEventListener("pointerdown",e=>{if(!e.isPrimary)return;const el=e.target;
    g=e.pointerType==="touch"&&el.type==="range"&&!el.closest(".thr")?{el,x:e.clientX,y:e.clientY,was:el.value,want:el.value,what:"wait",kept:false}:null;},true);
  document.addEventListener("pointermove",e=>{if(!g||g.what!=="wait"||!e.isPrimary)return;
    const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y);if(Math.max(dx,dy)<SLOP)return;
    if(dx>dy)take(g);else g.what="scroll";},true);
  document.addEventListener("pointerup",e=>{if(g&&e.isPrimary&&g.what==="wait"&&g.want!==g.was)take(g);},true);
  document.addEventListener("pointercancel",e=>{if(g&&e.isPrimary&&g.what==="wait")g.what="scroll";},true);   // the browser took the finger to scroll
  for(const ev of ["touchend","touchcancel"])document.addEventListener(ev,()=>{if(g)done(g);},true);
  for(const ev of ["input","change"])document.addEventListener(ev,e=>{if(!g||e.target!==g.el)return;
    if(g.what==="drag"){if(ev==="change")g.kept=true;return;}
    if(ev==="input"&&g.what==="wait")g.want=g.el.value;
    g.el.value=g.was;e.stopImmediatePropagation();},true);
})();
