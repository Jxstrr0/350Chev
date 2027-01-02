/* ===================== app/analytics.js: anonymous play counts (1.76.171.0, Kelbo, 11 December 2026) =====================
   Kelbo wants to see how the game is really played: where people start, which events they run and where they stop. This
   file sends short anonymous notes to PostHog (the studio's analytics service, stored in the United States) in its
   cookieless mode: nothing is stored on the phone for it, no id is made here, and PostHog throws the IP address away and
   tells visits apart with a code that changes every day. There is no SDK: each batch of notes is one small POST this file
   builds itself, so what leaves the phone is exactly what is written here. No screen recordings in the game.
     What a note may carry: its name, the game version, career or test cell, the open tab, the graphics tier, the kind of
   device, how smoothly it ran as one word (fps: smooth, okay or slow, on a finished event and on leaving; 1.76.241.0),
   and a few plain facts about what just happened (which event, did it break, the career week). anClean lets
   through numbers, true or false and short plain words only. Never a save, a backup, cloud or engine code, an engine or
   team name, or anything typed.
     Off on itch.io (ON_ITCH), off on any address but pew.longlight.games (a local copy, a preview), and off when the
   player switches it off in Settings, Help and about. That choice lives in pew2-analytics on this phone: like pew2-cloud
   it is not a save key (never in a backup code, a slot or the cloud copy; not in buMake or buWrite).
     anTrack(name, props)  queue a note (sent a moment later, several at once)
     anAch(x)              called by achCheck: a finished run, a dyno pull, a closed week, a shop step
     anTab(t)              called by showTab: the open tab, so the last note of a visit says where the player stopped
     anFps(c) / anRun()    the smooth, okay or slow word from the frame loop's counts; a run starts (app/feel.js)
     anOn / anSet          is it on; the Settings switch
   The privacy page (https://longlight.games/privacy.html) says all of this in plain words: keep the two in step. ===================== */
const AN_TOKEN="phc_pu8YscfDveLzvjrL9YFFZUVsnMKpKj5unJZwBQKvpbAP",   // PostHog's public project token: it can only send notes, never read them
  AN_URL="https://us.i.posthog.com/i/v0/e/",AN_HOST="pew.longlight.games",AN_KEY="pew2-analytics",
  AN_WAIT=1500,AN_MAX=400,   // notes go out together 1.5 s after the first; at most 400 a visit, so a loop can't flood the free plan
  AN_RUNS={drag:1,pull:1,bog:1,road:1,e24:1,salt:1,boat:1,hill:1,oval:1},AN_STEPS={team:1,sponsor:1,crew:1,loan:1,swap:1};
const AN_Q=[],AN_T0=Date.now();let AN_N=0,AN_TIMER=0,AN_TAB="",AN_BASE=null;
function anPref(){try{return localStorage.getItem(AN_KEY)==="off"?"off":"on";}catch(e){return"on";}}
function anOn(){return location.hostname===AN_HOST&&!ON_ITCH&&anPref()!=="off";}
/* only plain facts leave: a finite number, true or false, or a short word made of letters, digits, spaces and . : + - _ */
function anClean(p){const o={};if(!p||typeof p!=="object")return o;
  for(const k of Object.keys(p)){const v=p[k];if(!/^[a-z_]{1,24}$/.test(k))continue;
    if(typeof v==="boolean"||(typeof v==="number"&&isFinite(v)))o[k]=v;
    else if(typeof v==="string"&&/^[\w .:+-]{1,40}$/.test(v))o[k]=v;}
  return o;}
/* an address with everything after the path cut off, so nothing in a query or a # can ride along */
function anUrl(u){try{const x=new URL(u);return x.origin+x.pathname;}catch(e){return"";}}
/* the facts every note shares, worked out once: where the game is, the kind of device, how it was reached */
function anBase(){if(AN_BASE)return AN_BASE;const ua=navigator.userAgent||"",ref=anUrl(document.referrer);let tz="";
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
  let pwa=false;try{pwa=!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;}catch(e){}
  AN_BASE={distinct_id:"$posthog_cookieless",$cookieless_mode:true,$process_person_profile:false,$lib:"longlight-lite",token:AN_TOKEN,   // cookieless: PostHog makes the daily code itself
    $host:location.host,$pathname:location.pathname,$current_url:location.origin+location.pathname,
    $raw_user_agent:ua,$timezone:tz,$browser_language:navigator.language||"",   // PostHog needs the browser's own description to make the daily code, then drops it
    $device_type:/iPad|Tablet/i.test(ua)?"Tablet":/Mobi|iPhone|iPod|Android/i.test(ua)?"Mobile":"Desktop",
    $os:/iPhone|iPad|iPod/.test(ua)?"iOS":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/CrOS/.test(ua)?"Chrome OS":/Mac OS X/.test(ua)?"Mac OS X":/Linux/.test(ua)?"Linux":"",
    $browser:/Edg\//.test(ua)?"Microsoft Edge":/Firefox\/|FxiOS/.test(ua)?"Firefox":/Chrome\/|CriOS/.test(ua)?"Chrome":/Safari\//.test(ua)?"Safari":"",
    $screen_width:screen.width,$screen_height:screen.height,$viewport_width:innerWidth,$viewport_height:innerHeight,
    $referrer:ref||"$direct",$referring_domain:ref?new URL(ref).hostname:"$direct",
    site:AN_HOST,version:VERSION,pwa};
  return AN_BASE;}
function anSend(beacon){clearTimeout(AN_TIMER);AN_TIMER=0;if(!AN_Q.length)return;
  const body=JSON.stringify({api_key:AN_TOKEN,batch:AN_Q.splice(0),sent_at:new Date().toISOString()});
  try{if(beacon&&navigator.sendBeacon){navigator.sendBeacon(AN_URL,new Blob([body],{type:"text/plain"}));return;}   // the page is going away: a beacon outlives it
    fetch(AN_URL,{method:"POST",body,headers:{"Content-Type":"text/plain"},keepalive:true,credentials:"omit"}).catch(()=>{});}catch(e){}}   // offline or blocked: the notes are dropped, never kept
function anTrack(name,props){try{if(!anOn()||AN_N>=AN_MAX||!/^\$?[a-z_]{1,32}$/.test(name))return;AN_N++;
    const p=Object.assign(anClean(props),anBase());
    if(S&&S.mode){p.mode=S.mode==="career"?"career":"sandbox";if(p.mode==="career"&&S.career&&isFinite(S.career.week))p.week=+S.career.week;}
    if(AN_TAB)p.tab=AN_TAB;if(S&&typeof perfTier==="function")p.tier=perfTier();
    p.played_s=Math.round((Date.now()-AN_T0)/1000);
    AN_Q.push({event:name,properties:p,timestamp:new Date().toISOString()});
    if(!AN_TIMER)AN_TIMER=setTimeout(anSend,AN_WAIT);}catch(e){}}
/* how smoothly it ran, as one word. c is [slow, okay, smooth]: how many one-second samples of frames the game was drawing anyway
   fell in each band, judged against what it was trying to draw (vis/loop.js smoTick: smooth is 85% of that and up, slow under
   55%). The word is the band the middle sample is in; under five samples says nothing. No frame count ever leaves. */
function anFps(c){if(!Array.isArray(c))return"";const a=+c[0]||0,b=+c[1]||0,n=a+b+(+c[2]||0);if(n<5)return"";const m=(n-1)>>1;return m<a?"slow":m<a+b?"okay":"smooth";}
function anSmooth(run){try{return anFps(ENGINE_VIS.smooth(run));}catch(e){return"";}}
function anRun(){anSmooth(true);}   // a run (or a replay) starts: its seconds are counted from here
/* achCheck hears about everything that finishes (app/results.js): turn the ones worth counting into notes */
function anAch(x){if(!x||typeof x.type!=="string")return;const t=x.type,first=typeof ff!=="undefined"&&!!ff;
  if(AN_RUNS[t]===1){const p={event:t,failed:!!x.failed,first_fire:first};
    if(typeof x.place==="number")p.place=x.place;else if(x.r&&x.r.night&&typeof x.r.night.place==="number")p.place=x.r.night.place;
    const w=anSmooth(true);if(w)p.fps=w;
    anTrack("event_finished",p);}
  else if(t==="dyno")anTrack("dyno_pull",{test:x.env&&x.env.testType,failed:!!(x.failing||(x.res&&x.res.fails&&x.res.fails.length)),first_fire:first});
  else if(t==="week")anTrack("week_closed");
  else if(AN_STEPS[t]===1)anTrack("shop_step",{step:t});}
function anTab(t){if(t===AN_TAB)return;const was=AN_TAB;AN_TAB=t;if(was)anTrack("tab_opened");}   // the first one is the tab the game opened on: every note carries it anyway
/* the Settings switch (Help and about): On is the default; Off is remembered on this phone and nothing more is sent */
function anSet(on){if(ON_ITCH)return;try{if(on)localStorage.removeItem(AN_KEY);else{AN_Q.length=0;localStorage.setItem(AN_KEY,"off");}}catch(e){}anPaint();}
function anPaint(){const b=$("anBlock");if(!b)return;b.hidden=ON_ITCH;const on=anPref()!=="off";
  document.querySelectorAll("#anSeg button").forEach(x=>x.classList.toggle("on",(x.dataset.an==="1")===on));}
(()=>{const seg=$("anSeg");if(seg)seg.addEventListener("click",e=>{const b=e.target.closest("[data-an]");if(b)anSet(b.dataset.an==="1");});anPaint();
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="https://longlight.games/support"]');   // the Support Longlight and why-support links
    if(a)anTrack("support_tapped",{from:a.dataset.why||"rail"});},true);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")anSend(true);});   // a phone often never says goodbye: send what is waiting whenever the game is put away
  window.addEventListener("pagehide",()=>{const w=anSmooth(false);anTrack("$pageleave",w?{fps:w}:{});anSend(true);});
  anTrack("$pageview",{});})();
