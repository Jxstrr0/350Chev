# Notes for Claude

Prairie Engine Works is a browser engine-builder by Longlight Interactive: pick a layout, choose every part down to the rod bolts, put it on the dyno, then race it at ten kinds of event, or run a career shop that supplies race teams a season at a time. One self-contained page (`index.html`, built from `src/`), live at https://pew.longlight.games/. The game as built is described in `docs/DESIGN.md`.

## Stack

- Plain HTML, CSS and classic (non-module) JavaScript in a few big `<script>` blocks. No package.json, no npm, no bundler, no CI. The two node scripts below are the only checks.
- three.js **r128** from CDN: `three.min.js` from cdnjs, plus the post-processing addons and the GLTFLoader from jsdelivr `three@0.128.0` (the `PEW_LIBS` list in `src/html/body.html`; a Lite phone loads them on demand). Google Fonts (Chakra Petch, Barlow, IBM Plex Mono). Cloudflare Web Analytics (`static.cloudflareinsights.com/beacon.min.js` in `src/html/end.html`, cookieless visit counts, Kelbo 2026-11-12). Nothing else external.
- Sound: a Web Audio synth plus 76 openly licensed recordings (engine loops, and blow-off, backfire, anti-lag and nitrous hiss one-shots) in `sounds/`, and 143 ElevenLabs announcer lines in `sounds/announcer/` (credits in `sounds/CREDITS.md`; keep that file in step with the folder).
- 3D models: a few CC0 glTF props in `models/` (the workshop, the pull track and the drag pits) (credits in `models/CREDITS.md`; keep it in step), Full and Ultra only, packed with `tools/pack-model.py` (Python with Pillow and numpy). The Cloudsplitter Peak props (`models/hill-*.glb`) are our own, built in Blender by `tools/blender/hill-props.py` (`pip install bpy` on Python 3.11, then run it). So are the engine's small parts (`models/eng-parts.glb`: bolts, studs, hose clamp, ignition coils, plug boot, wiring plug, oil filter, fuel injector, alternator, starter motor, water pump), from `tools/blender/engine-parts.py`, placed by `src/vis/engparts.js` where code drew a plain box. The engine itself, the rooms and the Lite props stay as code.
- Baked art: pictures rendered in Blender live in `tex/` (list and how to re-render in `tex/README.md`), every tier. The garage's reflection pictures come from `tools/blender/workshop-env.py`, the ground tiles (`gr-*.jpg`: asphalt, concrete, dirt, salt, grass, the shop floor) from `tools/blender/ground-bake.py`, the cast-iron, cast-aluminium, machined-aluminium and sprayed-paint skins laid over the engine's parts on Full / Ultra (`sf-*.jpg`, `heatPatchHi` in `src/vis/core.js`; `roomSkins` puts them on the workshop's painted and machined things, `skinPatch` on the cars' paint and wheels) from the same script, the soft contact shadows under furniture (`sh-contact.jpg`, `contactShadow` in `src/vis/core.js`) from `tools/blender/contact-shadow.py`, the far prairie horizon behind every outdoor venue (`hz-prairie.jpg`, drawn by `stripSkyMat` in `src/vis/strip.js`) from `tools/blender/horizon.py`, the smoke flipbook (`fx-smoke.jpg`, Full / Ultra, `stripFlipUse` in `src/vis/strip-run.js`) from `tools/blender/smoke-flipbook.py` (`pip install bpy pillow numpy` on Python 3.11).
- PWA: `manifest.webmanifest`, `icons/`, and the generated `sw.js`. Installed copies work offline.
- Node 16 or newer for the scripts (22 is what was last used). Nothing to install.

## Commands (repo root)

```
node build.js            # rebuild index.html, scenes.js, app-late.js, sim-late.js and sw.js from src/
node build.js --check    # exit 1 if either is stale, a script block does not compile, or a function is declared twice
node check-savecode.js   # 26 save-code checks: round trip, damaged and cut-off codes, storage full, old PEW2 codes, hidden markup, oversized codes, the engine guard, __proto__ keys, the career guard, the rally raid's leftovers, cloud codes, the cloud key and the Supporter key
node tools/sim-test.js   # 500 sim numbers (ten engines, the dyno and all ten events) against tools/sim-baseline.json
```

Run the first three before every commit. Run `node tools/sim-test.js` whenever `src/sim/` changes: it lists every number that moved. If the move was meant, `node tools/sim-test.js --update` and paste the list into the commit message; if it was not, you just found a bug. To play a local copy: `python3 -m http.server` in the repo root and open it in a browser. The service worker only registers on a real host (or with `?sw=1`), so local testing is never cached.

## Source and build

- **Edit `src/`, never `index.html`, `scenes.js`, `app-late.js`, `sim-late.js` or `sw.js`.** All five are generated: `node build.js` concatenates the files listed in `src/manifest.txt`, byte for byte, then writes `sw.js`. Every check runs on that plain build; then, as the last step, `tools/shrink.js` takes the comments out of the four files a browser downloads (since 1.76.145.0, about a fifth less on a first visit). It keeps every newline, so line N of a shipped file is line N of the plain build, and `--check` still names the src file and line. Code, strings, template literals and regexes pass through untouched; a line it can't read safely stops the build with its line number (usually a regex right after a `)` or `}`: rewrite that line).
- `scenes.js` is the nine event scenes (the manifest lines marked `scenes.js:`). They are not in the page: it fetches the file in the background once the garage is up and runs it inside the `ENGINE_VIS` closure (`src/vis/scn.js`), so a first visit downloads about a quarter less. When the page's 3D code calls a new scene function, add its name to `SCN_NAMES` in `src/vis/scn.js`; the build says so if you forget.
- `app-late.js` is app code the garage does not need at first paint (the manifest lines marked `app-late.js:`; so far the glossary and the 17 lessons, `src/app/glossary.js`, since 1.76.136.0, the trophy room and photo mode, `src/app/trophy.js` and `src/app/photo.js`, since 1.76.137.0, the drag pass and race nights as they are run, `src/app/drag-run.js`, since 1.76.140.0, the pull, bog, salt, boat and hill runs, `src/app/<event>-run.js`, since 1.76.141.0, and the oval, road test and 24 Hours runs since 1.76.142.0). The page fetches it once the garage is up and runs it as a classic script, so it shares the app's top-level names (`src/app/late.js`). The page may only call its functions through `LATE_FNS` in `src/app/late.js` (stand-ins that say "Loading…" and make the call once it lands) or behind a `typeof` guard; the build stops on anything else, and on a top-level name declared on both sides. An event whose run code is there is listed in `LATE_EVTS` (`src/app/simlate.js`): its setup screen waits for this file as well as `sim-late.js` ("Loading the track…"). An event file is split the same way as the physics: what the setup screen, results, records and career read stays in `app/<event>.js`, the run goes to `app/<event>-run.js`.
- `sim-late.js` is event physics the garage does not need (the manifest lines marked `sim-late.js:`, `src/sim/<event>-run.js`: the 24 Hours race and the hill climb runs since 1.76.138.0, the drag, pull, bog, road, boat and oval runs and the salt auto driver since 1.76.139.0; the tables the setup screens, the garage and the team cards read stay in `sim/<event>.js`, and so does the salt run, which the class records time). The app fetches it first of the background files (`src/app/simlate.js`) and `SIM.simLateRun` runs it inside the `ENGINE_SIM` closure (`src/sim/tunemap.js`), so it sees every physics name. The functions it exports are listed in `SIM_LATE` there; until it lands they are stand-ins that throw and `SIM.simLateOk` is false, so each way into those events checks `simNeeds(t)` / `simTeamNeeds()` first (the setup screen says "Loading the track…", Race, Close week and Watch it wait up to 8 s, the swap section in Build shows its road numbers as "—" until then). The build stops if the page's physics uses a name from it or declares one twice. A new event moved there needs its `S.env.testType` in `SIMLATE_EVTS` and, for a team series, its kind in `SIMLATE_PC`. Swap stays in the page: Build reads it.
- Commit `src/`, `index.html`, `scenes.js`, `app-late.js`, `sim-late.js` and `sw.js` together.
- `src/README.md` has the file map (which file holds what) and the merge-conflict and `--absorb` workflows. Read it before moving code or adding a file.
- `src/` files are slices of one page, so a file may open or close mid-IIFE. `node --check` on one file means nothing; test the built page.
- A new `src/` file must go into `src/manifest.txt` at the right position, or the build refuses to run.
- To find code, grep `src/`: `grep -rn "function dragPass" src/`.

## Deploy

GitHub Pages serves the repo root from `main` (`.nojekyll` keeps Jekyll out of it). No deploy workflow: merging into `main` is the deploy. (`.github/workflows/publish-release.yml` only publishes a GitHub Release for each new `VERSION`, which is where the studio site gets this game's version number; free, no keys.) Allow a minute or two, then reload the live site. Installed copies show the "New version ready" bar because the service worker's cache name carries the version and a content hash.

## Versions

- Every release bumps `const VERSION="x.y.z.w";` in `src/app/state.js` (major.minor.feature.hotfix). The build folds it into the `sw.js` cache name, which is what shows installed copies the "New version ready" bar.
- A gameplay or feature change bumps the third number; a fix to the last release bumps the fourth.
- The merge commit into `main` is titled `x.y.z.w: summary`.

## Code conventions the code follows

- Tuning numbers live in tables, not inline: engine parts and layouts in `src/sim/opt.js` (`LAYOUTS`, `OPT`, `FORM`, `DEFAULT_CFG`), base engines in `src/sim/presets.js`, each event's classes and tyres at the top of its `src/sim/<event>.js`, career tables (`UPGRADES`, `STAFF`, `RND`, `PRESTIGE`, `GOALS`, `REP_TIERS`) at the top of `src/app/state.js`, team-season tables (`PC_EVENTS`, `PC_STYLES`, pay shares) at the top of `src/app/team.js`.
- The sim (`ENGINE_SIM`) never touches the DOM or three.js, and it runs in plain node (see below). The 3D code (`ENGINE_VIS`) reads the engine config; the app glues them.
- Three graphics tiers, `lite`, `full`, `ultra` (`src/app/perf.js`); Lite is the phone default and Ultra-only code is behind checks, so Lite must keep working after any 3D change.
- All localStorage access is wrapped in try/catch. Five keys: `pew2-save`, `pew2-slot1` to `pew2-slot3`, `pew2-legacy`. Plus `pew2-passport`, the Longlight Passport stamp (`src/app/passport.js`, 1.76.143.0): rebuilt from the save on every save, so it is not a save key and stays out of `buMake`/`buWrite`. Plus `pew2-cloud`, this phone's cloud backup settings and cloud code (`src/app/cloud.js`, 1.76.159.0): never in a backup code, a slot or the save, and never sent. Plus `pew2-supporter`, this phone's saved Longlight Supporter answer (`src/app/supporter.js`, 1.76.161.0): not a save key, never in a backup code. `passport-stamp.html` at the repo root is the studio kit's bridge page: change nothing in it but its key (its script is allowed by fingerprint).
- Comments in plain English at the top of each file say what it holds. Keep that up when adding one.

## Testing the sim in node

The physics (`ENGINE_SIM`) runs in plain node. Cut the bundle out of the built page; it already ends with `module.exports = ENGINE_SIM`, so don't add another export. Then hand it `sim-late.js`, as the page does, or the event runs throw:

```
node -e 'const h=require("fs").readFileSync("index.html","utf8"),i=h.indexOf("Prairie Engine Works v2 — physics core");
require("fs").writeFileSync("/tmp/sim.js",h.slice(h.lastIndexOf("<script>",i)+8,h.indexOf("</script>",i)))'
node -e 'const SIM=require("/tmp/sim.js"); SIM.simLateRun(require("fs").readFileSync("sim-late.js","utf8")); console.log(Object.keys(SIM))'
```

When changing physics, run `node tools/sim-test.js` (it covers every event, not just the one you meant to change) and put what moved in the commit message. For a closer look at one event, load the sim as above and compare before and after by hand.

## Save codes

- **Back up** / **Restore** (Shop, Saves) in `src/app/savecode.js`. A code is `PEW1:` + the five localStorage keys as JSON, LZW-squeezed, base64url, + a 6-character checksum. Restore checks the whole code before writing anything. Older one-game `PEW2:` codes still load. `PEW2:` is taken, so the next format is `PEW3:`.
- A save can come from anyone, so nothing in one may reach the page as markup (1.76.142.1). `cleanText` (`src/app/state.js`) runs wherever a save is read (`hydrate`, `readSlot`, the Legacy record, `buStored`, `buWrite`): it swaps `<` and `>` in every text and key, and a double quote when the text also holds an `=`. Engine fingerprints (`cfgHash`) are full of quotes and must pass unchanged, which is why a quote alone is left. A new place that reads a stored save must call it; new screens still `esc()` what they write.
- A save can also hold an engine the game can't run (1.76.142.2). `cfgGuard` and `envGuard` (`src/app/state.js`) run at the end of `hydrate`: a number has to be real and inside `CFG_BAND` (a wide band round the sliders and the stock engines), a part has to be in its table, and the engine has to get through one dyno pull; what fails goes back to the stock engine's. `bootSafe` (`src/app/boot.js`) is the net behind it: if starting with the loaded engine throws, the game starts once more on the stock engine instead of stopping at the loading screen. A new engine setting needs nothing here unless stock engines use values outside its slider.
- A save can also name a team, a result or a sponsor deal the game doesn't have (1.76.145.1). That made the Market and Shop panels throw, and the Settings button (and with it Restore) stopped opening. `careerGuard` (`src/app/state.js`) runs at the end of `hydrate`: a team (`pc.team`, `pc.team2`) whose event, rule or mid-season beat isn't one of `PC_EVENTS`, `PC_RULES` or `PC_BEATS`'s own entries, a last result (`pc.last`) whose event isn't, and a sponsor deal with a goal that isn't in `SP_OBL_TXT`, are dropped. Ids are looked up with `hasOwn`, so `__proto__` and `constructor` never count as an entry; a new table a save can name gets a line there, and a new lookup by a saved id uses `hasOwn` (as `oblTxt`, `pcRuleTxt`, `pcRuleChk` and `pcMidOn` do). `cleanText` also drops any key named `__proto__`. The Settings button opens even if building the Shop throws (it falls back to the Saves buttons), so a player can always reach Restore.
- A code may unpack to 16 MB at most (`BU_UNZIP_MAX`, `buUnzip`); past that it reads as damaged.
- The service worker (`SW_TEMPLATE` in `build.js`) saves a media file once, under its plain address, and checks a library against the page's integrity fingerprint before saving or serving it (`SRI`, `sound`).
- A new localStorage key must be added to `buMake` and `buWrite`, or backups will not carry it. `check-savecode.js` runs `savecode.js` in node with a pretend localStorage.
- Players may paste their codes to debug a car. That is their personal data: decode and run it locally only, never send it to an outside service, and don't commit it.

## Where things live

- `src/manifest.txt`: the build order. `src/README.md`: the full file map.
- `src/sim/`: physics. `opt.js` tables and the build form; `simulate.js` and `tests.js` the dyno model, loads, tests and reliability; `combos.js` part interactions; `presets.js` the 96 base engines; one file per event (`drag`, `pull`, `bog`, `road`, `e24`, `salt`, `boat`, `swap`, `hill`, `oval`; the runs themselves are in `<event>-run.js` (all but swap), which go into `sim-late.js`); `tunemap.js` the tune map and the export object.
- `src/sound/`: the synth (`profile.js`, `synth.js`) and the recordings module (`samples.js`).
- `src/vis/`: three.js. Engine mesh and garage, one scene per event, photo mode, trophy room, the Ultra extras.
- `src/app/`: the UI and game. `state.js` (career tables, state, save, VERSION), one file per tab and event, `savecode.js`, `help.js` (tour and First Fire), `glossary.js` (glossary and 17 lessons), `trophy.js`, `photo.js` and the event runs `drag-run.js`, `pull-run.js`, `bog-run.js`, `salt-run.js`, `boat-run.js`, `hill-run.js`, `oval-run.js`, `road-run.js`, `e24-run.js` (all in `app-late.js`), `late.js` (its loader), `simlate.js` (the `sim-late.js` loader and its gates), `pwa.js`, `perf.js`, `boot.js`.
- `src/css/`: `style.css` plus one `ui-*.css` per feature lane.
- `docs/DESIGN.md`: the game as built.
- `src/vis/models.js` and `models/`: the glTF props for the workshop, the pull track (`PULL_PROPS` in `src/vis/pull.js`) and the drag pits (`PITS_MODELS` in `src/vis/pits.js`), Full / Ultra, and `tools/pack-model.py`, which packs a downloaded model for them.
- `tex/` and `tools/blender/`: baked art and the Blender scripts that render it (`envPanoUse` in `src/vis/core.js` loads the reflection pictures; `bakeUni` there loads a ground tile for the `bk*` shader helpers and `STRIP_BAKES` table in `src/vis/strip.js`).
- `tools/sim-test.js` and `tools/sim-baseline.json`: the sim regression check (see Commands).
- `tools/make-icons.js`: renders `icons/` (needs Playwright; run by hand, output is committed).

## How Kelbo works

- Beginner-plus coder who tests on his phone on the live site. End every task with a plain-language summary of what changed and how to test it on a phone.
- Work on a `claude/...` branch and open a pull request into `main`. Once the three checks pass and the PR shows green, merge it yourself: Kelbo has given standing permission. Never push straight to `main`.
- Commit subject: `Area: what changed` (for example `Strip: converter flash stays under the shift point`). Explain the why in the body.
- Keep pull requests small enough to read on a phone. When a physics number moves, say what moved and by how much.
- Real design decisions get asked, not guessed.
- The site and the game use the name Kelbo only, never a real name. Studio name: Longlight Interactive.

## Current status (1.76.167.0, December 2026)

- Built and live: the whole loop, in two modes (Test cell, Career). 19 layouts, 56 part tables (268 options), 96 base engines, three dyno tests, ten event types with classes and rivals, career built around team seasons (supply a race team for 8 rounds across 27 series in six kinds of racing, two teams at once from 300 rep; five varied offers with shoestring or well-funded budgets and team rules since 1.76.59.0, leaning to the top series opened since 1.76.60.0; offers built around the certified engine since 1.76.69.0; class rules shown on offers, Build and Test before a pull is paid for since 1.76.110.0; the old Pit Crew mode folded in, selling to buyers removed in 1.76.33.0), season beats, rescue contracts, returning drivers, Watch it replays (drag, oval, and since 1.76.100.0 pull, bog, boat and hill), a crew chief who can call the 24 Hours strategy (since 1.76.102.0), car show and sound-off, a career dev mode in Settings (+$100,000, +100 rep, skip week), certification, crate engine sales, rival feuds, sponsors, crew, R&D, prestige, rival shops, Legacy, achievements, trophy room, photo mode, door cars with open windows and a cabin on Full/Ultra, sound synth with real recordings, a qualifying slip stamped with your seed and the lane result, a burnout › stage › launch strip over the drag button (since 1.76.124.0), a drag announcer (Hassan since 1.76.125.0, 143 ElevenLabs lines in `sounds/announcer/`, matchup calls stitched from parts, since 1.76.87.0), offline PWA, save codes with backup files and a backup reminder. A strip frame saver on Full and Ultra (since 1.76.144.0, `evGov` in `src/vis/loop.js`) eases the drag strip's contact shading and resolution while it can't hold the frame rate. Comments are taken out of the shipped files (since 1.76.145.0, `tools/shrink.js`: the page went from about 849 KB to 698 KB gzipped). A save that names a team, a result or a sponsor deal the game doesn't have no longer locks Settings (1.76.145.1, `careerGuard`; see Save codes). First-load diet (since 1.76.136.0): the glossary, lessons, trophy room, photo mode and every event's run comes in `app-late.js`, the event runs in `sim-late.js`, both fetched once the garage is up.
- The rally raid is gone (1.76.156.0). From 1.76.146.0 to 1.76.155.0 (2 and 3 December 2026) Bump Stop's rally raid was built into PEW as an eleventh event, the Jackpine 500, with raids, raid team series and two ambience beds. Kelbo had it taken back out on 3 December 2026 because it didn't fit the game: the code, sounds, tests and docs went back to how they were at 1.76.145.1. A save from those versions still loads: `raidGone` (`src/app/state.js`, run in `hydrate` before `careerGuard`) clears what the raid left (the raid set up as the event goes back to the dyno, a raid in progress, its truck settings, records, achievements, trophies, the lesson, a last result, and the career's raid weeks and wear), and a raid team contract or offer is dropped like any series the game doesn't have. Don't bring the raid back without Kelbo asking.
- A Support Longlight link sits at the foot of the results rail (1.76.157.0, Kelbo, 8 December 2026: one on every game's results screen; `src/app/rail.js`, `.rlsup`). It opens the studio's tip page, https://longlight.games/support.html, in a new tab. Nothing depends on it.
- Cloud backup (1.76.159.0, Kelbo, 8 December 2026: cloud saves in every game, and tidier save screens). Settings › Save is four parts: On this phone (autosave, slots, the storage line), Backup code, Cloud backup and Start over. Cloud backup is off until the player switches it on; then the PEW1: backup code goes to Longlight's shared cloud saves Worker, `https://saves.longlight.games/v1/pew/<cloud code>` (source and tests in `Jxstrr0/Kelbo.Website` `.github/worker/saves.js`), a few seconds after the game goes quiet, and only when something changed. Restore from cloud fetches it and runs it through the Restore sheet, so every save check runs. The cloud code is in `pew2-cloud` only.
- Longlight Supporter perks (1.76.161.0, Kelbo, 8 December 2026): `src/app/supporter.js` asks `https://account.longlight.games/api/me` (a yes or no, never an email) and keeps a yes in `pew2-supporter` on this phone (60 days while signed out; a signed-in "no" clears it). Supporters get the Pearl clay, Lilac and Midnight purple paints (`PAINTS` in `src/app/test.js`, the fourth field marks them; a car already wearing one keeps it), a Longlight Supporter banner high on the garage's left wall (`MAT.llBanner`, `VIS_SUP`, `ENGINE_VIS.setSupporter`), a round Supporter stamp in the build sheet's corner and a Supporter stamp chip in photo mode's Look row (`phoStamp`, `src/app/photo.js`), and a badge on the start screen and in Settings (`[data-supline]`); everyone sees "Thanks to everyone who supports Longlight." in Settings. Looks only: never gate anything that is free.
- One settings layout in every Longlight game (1.76.162.0, Kelbo, 8 December 2026: the same layout everywhere, each game keeping its own look). Settings opens on a Saves card (On this phone, Backup code, Cloud backup, each with its state, and a "Safe in N places" or "Only on this phone" badge); tapping a row opens the Saves page in the same sheet, with a ‹ Settings button back. Under it the folds come in the shared order Sound, Display, Controls, Game, Help and about, one open at a time, each closed fold saying what is set; the foot has the version and credit line. All in `src/app/folds.js` (`mSavesView`). Keep new settings in one of those folds. PEW has no pause screen, so only Settings changed.
- One start screen layout in every Longlight game (1.76.163.0, Kelbo, 8 December 2026: the same order everywhere, each game keeping its own look; Kelbo chose that it opens on every launch, not only the first). `#intro`: a first visit picks Career (the big button) or Test cell, as before (`app/help.js` runs them, First Fire first). After that it opens on one big Continue with where you are, the other mode as this game's extra, then the row every game shares, **Saves** (a dot for how safe the game is, the Settings Saves card's count), **Settings** and **Help** (Settings with Help and about open), in that order, and the studio foot (`introPaint`, `src/app/boot.js`). Settings opens over it (`html.pewhome`, kept in step with the intro's display). Keep new start-screen buttons out of the shared row.
- Why support lines (1.76.164.0, Kelbo, 8 December 2026): three quiet lines, each one link to https://longlight.games/support.html, never shown to a Supporter (`whyLink`, `whyPaint`, `whyWinTake` in `src/app/supporter.js`, painted with `supPaint`). The start screen's foot says "Longlight is one person on the prairies…", the foot of Settings says "Enjoying this?…" in place of the bare Support Longlight link (a Supporter sees that link), and the results card after a run that put a win in the trophy room says "Nice run!…", at most once a visit (a flag, nothing stored). Keep them short and never pushy.
- Rendered crowds (1.76.165.0, Kelbo, 8 December 2026: people up to On the Record's quality). Every grandstand crowd (drag strip, pull, bog, boat ramp, ovals) is drawn from `tex/crowd.jpg` (`tex/crowd-lite.jpg` on Lite): four MakeHuman people (CC0) in six poses, with and without a cap, rendered by `tools/blender/crowd-atlas.py` and packed by `crowd-pack.py` (setup: `people-setup.py`; see `tex/README.md`). Each channel is one region's share times the light, so the shader still gives every spectator their own shirt, skin, trousers and hair or cap colours (`stripCrowdAtlas`, `stripCrowdMat`, `venueCrowd` in `src/vis/strip-venue.js`). Black is empty (a JPEG has no alpha).
- 3D people (1.76.166.0, Kelbo, 8 December 2026, the same upgrade), Full and Ultra only: the salt flats' walkers, officials and sitters are `models/folk.glb` (four MakeHuman bodies standing, hands on hips or sitting, one InstancedMesh per body and pose, colours per person through `aReg` and instance colours; `folkBuild` in `src/vis/salt-event.js`, the box people stay as the stand-in), and the two race-night pit crew are `models/pit-crew.glb` (skinned, a hips and a spine joint, so they still bend and sway; `pitsCrew3d` in `src/vis/pits.js`). Both come from `tools/blender/people-models.py` (`python people-models.py folk crew` in the bpy venv). Lite draws the code people and downloads neither.
- Its own look and words (1.76.167.0, Kelbo, 8 December 2026: "less Claude", after comparing the games with the top itch.io ones). The interface left the Longlight studio colours: the accent is engine-enamel orange `#f26a1b` (`--orange`; `--orange2` `#ff8f4d`, light theme `#a33f06`), the page gunmetal `#131519` with warm-paper text `#f0ece2`, and the secondary accent coolant teal `#4fc1b0` (was lilac), in the CSS and in every chart drawn in `src/app/`. Clay and purple are Kelbo's studio colours: they stay only on studio pieces (the Supporter badge `.llbadge`, the Passport button, the Supporter paints and stamp). The start screen keeps the shared order but is shop gear: work-order cards with an orange edge and Saves · Settings · Help as three steel keys (`#intro` rules at the end of `style.css`); the sign-in link is in Settings only. Player text has no em-dashes (about 550 went to colons or full stops); write new text without them, plainly, in a prairie mechanic's voice.
- Known loose ends: none flagged beyond `docs/DESIGN.md`'s list.
- What to test on a phone after any change: the loading bar finishes and the garage renders on Lite; Build, Test (a dyno pull) and one event run with touch; in Career, sign a team, certify, race a round and Close week; the results rail opens as a sheet; Back up and Restore round trip; portrait and landscape; no console errors on desktop.

## Longlight brand (studio pieces only)

This game keeps its own look. Its fonts, colours and art style stay as they
are, and game screens are never restyled to match the studio. The Longlight
brand applies only to studio pieces: the studio logo or splash, the
"Longlight Interactive" credit line, the studio block on a credits or about
screen, and any link back to the studio site.

- **Logo:** the horizon lockup, a half-set clay sun on a long horizon line
  with LONGLIGHT above INTERACTIVE. Use the official files from the studio
  site's press kit (https://longlight.games/press.html; the
  files are `assets/press/longlight-logo-dark` and `longlight-logo-light`,
  SVG plus 2x PNG, in `Jxstrr0/Kelbo.Website`). Copy them into this repo;
  never hotlink, redraw or recolour them, or swap the letters for live text.
- **Colours, inside studio pieces only:** Clay `#D97757`, Purple `#7B3FC4`,
  Slate `#141413`, Ivory `#FAF9F5`, Lilac `#B48CE8`. Nothing else in the
  logo or the studio block.
- **Font, inside studio pieces only:** Space Grotesk 500/700. If a studio
  piece uses it, self-host it; don't add a new font host or outside request.
- **Name:** always "Longlight Interactive" in full. Credit line:
  "© year Kelbo / Longlight Interactive" (the studio isn't a registered
  business yet). Never Kelbo's real name or initials.
- **Studio site:** https://longlight.games/

## Studio catalogue

`LONGLIGHT-STUDIO.md` (repo root) covers every Longlight game: looks, names
already taken, storage and cache prefixes (kept apart from the old shared origin), a reuse map and
improvement ideas. Read it before pitching new ideas, names or looks, and
before building a system another Longlight game may already have. This file
wins where the two disagree. Don't edit the copy here: the master is
`.github/LONGLIGHT-STUDIO.md` in Jxstrr0/Kelbo.Website; it gets recopied.
