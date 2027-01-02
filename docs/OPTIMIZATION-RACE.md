# Handoff: the PEW optimization race

For the Prairie Engine Works project. Written 25 December 2026 by Claude, from a chat with Kelbo.
Baseline: `main` at `47706dc` (1.76.229.0). If `main` has moved, measure again before starting.

**Status, 26 December 2026: Phase 0 is done** (see "Phase 0 results"). No racers have started. They wait for
Kelbo's go-ahead on the baseline table.

## The job

Run up to **30 threads in total** (coordinator, judges and testers included) competing to make PEW
load faster and use less memory. The best measured result in each lane wins and ships.

**Three things may not change:** the physics numbers, how the game looks, and players' saves.

`CLAUDE.md` wins over this file wherever they disagree. Read it first, then `src/README.md`.

## Where it stands (measured 25 December 2026)

| Shipped file | Raw bytes | Gzip -9 bytes |
| --- | ---: | ---: |
| `index.html` | 2,584,030 | 786,700 |
| `scenes.js` | 842,135 | 278,659 |
| `app-late.js` | 337,678 | 114,661 |
| `sim-late.js` | 190,177 | 60,396 |
| **Total** | **3,954,020** | **1,240,416** |

| Folder | Bytes | Files |
| --- | ---: | ---: |
| `models/` | 13.0 MB | 66 |
| `sounds/` | 6.0 MB | 248 |
| `tex/` | 3.6 MB | 38 |

Source: `src/vis` 1.79 MB, `src/app` 1.55 MB, `src/sim` 0.85 MB, `src/css` 0.30 MB, `src/sound` 0.16 MB.

`node build.js --check`, `node check-savecode.js` (30 checks) and `node tools/sim-test.js`
(500 numbers) all passed on this commit.

Load time, memory and draw calls are under "Phase 0 results" below. Frame rate on a real phone is still unknown.
The folder sizes are what is in the repo, not what one visit downloads.

Already done, so don't redo it: event scenes, late app code and event physics load after the garage
is up; comments are stripped from shipped files; Ultra shadows were cut; the drag strip has a frame saver.

## Phase 0: build the scoreboard (done; kept here as the brief)

1. Add a measuring script in `tools/` that plays fixed scenarios in headless Chromium (Playwright,
   which `tools/make-icons.js` already uses; no new game dependency).
2. Scenarios: first visit, return visit, garage idle, a dyno pull, each of the ten events, and 20
   minutes of moving between tabs and events. Run them on Lite, Full and Ultra, upright phone size first.
3. Record for each:
   - bytes and requests before the garage is usable, and in total
   - time to garage, with CPU and network slowed to a fixed setting (median of 5 or more runs)
   - JS heap after a forced garbage collection, at the start and after the 20 minutes
   - draw calls, triangles, textures and geometries from three.js `renderer.info`
4. Save reference screenshots from a frozen clock, a fixed seed and fixed cameras. Compare baseline
   against baseline first, to learn how much the pictures differ with no change at all.
5. Commit the baseline numbers so every racer is judged against the same file.

**Measuring rules**
- Take timings one at a time on a quiet machine. Thirty threads timing at once gives noise.
- Headless Chromium usually draws in software, so its frame rate says nothing about a phone. Judge 3D
  work on draw calls, triangles and memory. Real frame rate comes from Kelbo's phone.

## Phase 0 results (1.76.229.0, measured 26 December 2026)

The script is `tools/scoreboard.js` (its header says how to run it) and every number is in
`tools/scoreboard-baseline.json`. All of it comes from a cloud browser set up as an upright iPhone 13, with 3D
drawn in software. **None of it comes from a real phone.** Counts, bytes and memory carry over to other machines.
Times only compare two builds on the same machine.

**Loading**, middle of five visits, CPU slowed 4 times, 1.6 Mbit/s with 150 ms delay:

| | Lite | Full | Ultra |
| --- | ---: | ---: | ---: |
| First visit, garage up | 11.3 s | 22.1 s | 20.6 s |
| First visit, everything in | 14.7 s | 29.1 s | 27.2 s |
| Next visit, garage up | 6.0 s | 10.1 s | 9.9 s |
| Downloaded before the garage | 1.7 MB | 3.0 MB | 3.0 MB |
| Downloads before the garage | 16 | 45 | 45 |
| Page in total | 1.9 MB | 3.7 MB | 3.7 MB |
| Offline copy, on top of that | 1.3 MB | 1.2 MB | 1.2 MB |

One first visit in five came in about 5 s quicker on Full and on Ultra (16 s), so those two need more runs before a
small gain counts. A next visit downloads nothing: all of its time is the phone working.

**Memory in the garage** (graphics memory is what the page asked the browser for, worked out by the script):

| Minutes played | Lite | Full | Ultra |
| --- | ---: | ---: | ---: |
| 0 | 37 MB | 173 MB | 247 MB |
| 5 | 142 MB | 639 MB | 996 MB |
| 10 | 165 MB | 633 MB | 989 MB |
| 15 | 188 MB | 645 MB | 991 MB |
| 19 | 208 MB | 663 MB | 1,063 MB |
| JavaScript heap, 0 to 19 | 9 to 29 MB | 13 to 47 MB | 13 to 52 MB |

One lap is every tab, three engine swaps, a dyno pull and nine events (all but bracket night).

**Drawing**, the busiest frame of each scene, draw calls / thousand triangles:

| | Lite | Full | Ultra |
| --- | ---: | ---: | ---: |
| Garage, standing still | 63 / 82 | 125 / 279 | 146 / 317 |
| Dyno pull | 64 / 83 | 150 / 298 | 264 / 554 |
| Drag pass | 126 / 60 | 216 / 330 | 324 / 519 |
| Bracket night | 132 / 62 | 305 / 523 | 415 / 721 |
| Tractor pull | 81 / 34 | 198 / 351 | 313 / 588 |
| Mud bog | 66 / 22 | 126 / 200 | 201 / 345 |
| Road test | 48 / 27 | 92 / 147 | 138 / 236 |
| 24 Hours | 55 / 74 | 105 / 236 | 151 / 352 |
| Salt flats | 38 / 28 | 147 / 415 | 156 / 932 |
| Boats | 37 / 30 | 116 / 187 | 195 / 375 |
| Hill climb | 61 / 42 | 167 / 329 | 256 / 312 |
| Oval | 265 / 89 | 568 / 923 | 848 / 1,419 |

**Pictures.** Two runs with nothing changed differ in at most 0.2% of the pixels on Lite, 0.7% on Full and 1.2% on
Ultra (`noise` in the baseline file; every scene on Lite, six scenes on Full and Ultra). The reference pictures are in
the project's shared files, `pew-scoreboard/baseline-1.76.229.0/`, not in this repo. `scene --shots DIR` makes them
again. Make a fresh set of the baseline on your own machine before you compare.

### What the numbers say

- **Events stay in memory after you leave them.** This is the biggest thing here: one lap leaves the garage holding
  about four times what it started with, close to 1 GB on Ultra. Letting go of a world makes going back to it
  slower, so measure that too.
- **Some of it also grows on every visit.** On Lite each trip to the pull leaves about 4.6 MB behind, the salt flats
  3.3 MB and the bog 1.6 MB, with the same engine on the stand. Boats, hill, road and drag settle after the second
  visit. New kinds of engine add their own textures on top; whether that is a cache or a leak is not known.
- **Startup is mostly the graphics side**: waiting for shaders to compile, then painting textures in code
  (`buildMaps` in `src/vis/core.js`) and sending pictures to the graphics chip. The physics is well under a tenth of
  a second. Software 3D makes shaders look slower than they are on a phone.
- **Full and Ultra download 29 more files before the garage is up.** `models/venue-kit.glb` (496 KB) is an event
  file, yet it comes down during the first load.
- **The offline copy fetches `index.html` a second time** (`cache: "reload"` in `build.js`), 775 KB on a first visit.
- **The oval has about twice the draw calls of the next heaviest event**, on every tier.
- A garage standing still reuses its shadows and shading for some frames, so its count swings. Compare the busiest frame.

### Lane 8a is done (1.76.230.0, 26 December 2026)

The race itself is off (Kelbo, 26 December 2026); fixes go in one at a time. An event's world now leaves graphics memory after the
player leaves it (`src/vis/evrest.js`). After one lap of nine events, back in the garage for about 25 seconds, main then the fix, same
machine: Ultra 1,040 MB to about 260 MB (it starts at 245). The most it held at any moment on Ultra went from 1,040 MB to 421 MB. Going
back into an event took about 0.2 to 0.6 s longer in the cloud browser's software 3D (3.5 to 4.9 s before), and the picture there was the
same, pixel for pixel. This is a shorter lap than `soak`, which was not run again.

### The oval is done (1.76.232.0, 28 December 2026)

About 95% of its draw calls were the stock cars. Each piece of a car is now drawn once for the whole field (`src/vis/oval-field.js`).
Same scoreboard run, main then the change, busiest frame, draw calls / thousand triangles:

| | Lite | Full | Ultra |
| --- | ---: | ---: | ---: |
| Before | 265 / 89 | 568 / 923 | 848 / 1,419 |
| After | 46 / 89 | 121 / 923 | 180 / 1,419 |

In other views a few more triangles are drawn than before (3% to 9% on Full and Ultra at night, up to 12% on Lite with twelve cars), because a car half in view is
drawn whole. The time the page itself spends on a frame fell by 25% to 45% in the cloud browser. A real phone has not been timed. The pictures
differ by no more than two runs of the old build do. The baseline file still holds the 1.76.229.0 numbers.

### The opening is done (1.76.233.0, 28 December 2026)

The garage is no longer drawn before it is ready, and the wait for its files goes to linking shaders and painting textures
(`src/vis/opening.js`). Same machine, processor slowed four times, middle run, old build (1.76.230.1) then the change:

| | Lite | Full | Ultra |
| --- | ---: | ---: | ---: |
| Next visit, garage up (s) | 6.33 to 4.65 | 9.65 to 8.91 | 10.12 to 8.75 |
| Next visit, page busy (s) | 5.4 to 2.5 | 8.7 to 4.0 | 9.3 to 4.0 |
| First visit, garage up (s) | 10.56 to 10.66 | 15.79 to 15.75 | not timed |
| Graphics memory in the garage (MB) | 37 to 27 | 171 to 144 | 245 to 209 |

Checked again on top of 1.76.232.0 on Lite: 5.66 to 4.60 s, busy 5.1 to 2.5 s. A first visit is held up by the download, so it did not move. The garage looks the same: the pictures differ by no more than two
runs of the old build do. Much of what is left is this browser drawing in software, which a phone does not do. A real phone has not
been timed. Faster noise tables for the painted textures were tried and came out slower, so they are not in.

### A quicker first visit (1.76.239.0, 2 January 2027)

Three changes, all to the order of things: the background files wait for the garage, the room's files are asked for from the end of
the page, and eleven painted surfaces are made while the page is still downloading. Old build (1.76.238.0) then the change, same
machine, one at a time, slowed phone as in `scoreboard.js load`:

| First visit, garage up (s) | Before | After |
| --- | ---: | ---: |
| Lite, one after the other | 10.9, 10.7 | 9.3, 9.4 |
| Lite, `scoreboard.js load` | 10.6, 10.9, 10.5 | 8.7, 9.0 |
| Full, one visit each | 15.7 | 14.8 |

A next visit did not move (5.3 to 5.7 s before, 5.2 and 5.4 after): its files are on the phone already.
The eleven surfaces were compared pixel by pixel with ones painted the old way: identical. On Lite about 6 of the 9.4 seconds are the
page itself coming down (808 KB gzipped), so the next real step is a smaller page. A real phone has not been timed.

### Squeezed code (1.76.240.0, 2 January 2027, with Kelbo's yes)

Names inside functions are short and spare spaces are gone (`tools/shrink.js`); before, only the comments went. Gzipped:

| File | 1.76.239.0 | 1.76.240.0 |
| --- | --- | --- |
| `index.html` | 803 KB | 743 KB |
| `scenes.js` | 281 KB | 255 KB |
| `app-late.js` | 123 KB | 120 KB |
| `sim-late.js` | 60 KB | 52 KB |

First visit on the slowed test phone, old and new one after the other (seconds to the garage):

| | 1.76.239.0 | 1.76.240.0 |
| --- | --- | --- |
| Lite, four pairs | 9.4, 9.5, 9.7, 10.0 | 9.1, 9.0, 9.2, 9.4 |
| Lite, processor slowed half as much, four pairs | 9.4, 9.5, 9.4, 9.4 | 8.9, 8.9, 9.0, 9.1 |
| Full, three pairs | 15.6, 17.0, 15.6 | 14.9, 15.0, 14.7 |
| Full, `scoreboard.js load` | 14.4, 15.9, 17.2 | 16.3, 15.4, 16.1 |

So about half a second on Lite. Full is too noisy here to promise a number, and a next visit loads its files from the phone. An
earlier set of three Lite runs showed no gain, so read a single run with care. A real phone has not been timed.
Pictures, draw calls and memory matched the old version on Lite, Full and Ultra. To compare two builds picture by picture,
`scoreboard.js` now rolls its pretend dice from the frame alone: it used to roll them by function name, and squeezing changes those.
Scene counts in `tools/scoreboard-baseline.json` can be off by a draw call or two because of it.

### Changes to the plan below

- **Drop lanes 3 and 4** (physics tables and speed). There is almost nothing to win at startup.
- **Split lane 8 in two**: 8a, let go of an event's world after you leave; 8b, what the pull, bog, salt flats and
  new engines leave behind. Run these first.
- That makes 9 lanes and 18 racers. With 4 judges, 2 breakers and the coordinator it is 25 threads, 26 with Phase 0.
- Lane 9 needn't wait: the "Machine first" work is finished and in this baseline.
- `scene` and `soak` can share a machine. `load` must run alone. Judges time both builds on one machine.

## Phase 1: the race (up to 20 racers)

Ten lanes, two racers each. The two work separately and don't read each other's branch.

| Lane | Target | Mostly in |
| --- | --- | --- |
| 1. Page weight | Move more out of `index.html`; find dead code | `src/manifest.txt`, `build.js` |
| 2. Startup | Work done before the garage appears | `src/app/boot.js`, `src/html/` |
| 3. Physics tables | How big tables such as `opt.js` and `presets.js` ship and parse | `src/sim/` |
| 4. Physics speed | Faster pulls and events with identical numbers | `src/sim/` |
| 5. Models | Smaller `.glb` files, shared geometry | `models/`, `tools/pack-model.py` |
| 6. Textures | Size on disk and on the GPU | `tex/`, `src/vis/core.js` |
| 7. Drawing | Draw calls, batching, wasted frames | `src/vis/` |
| 8. Leaks | Geometry, textures, listeners and audio never freed | `src/vis/`, `src/sound/` |
| 9. Interface | CSS size, needless repaints and rebuilds | `src/css/`, `src/app/` |
| 10. Sound and cache | When sounds load and decode; what the service worker keeps | `src/sound/`, `build.js` |

Each racer:
1. Profiles first and names the biggest cost in its lane.
2. Makes one change at a time, on its own `claude/opt-<lane>-<a or b>` branch and git worktree.
3. Edits `src/`, never the five generated files, then rebuilds.
4. Hands in the before and after numbers, the commands to repeat them, and what might break.

"Nothing worth doing here" is a good result. Don't invent a win.

## Phase 2: judging (4 judges, 2 breakers)

A judge never judges its own work, and reruns every number instead of trusting the report.

**Out straight away if:**
- any of the three checks fails
- any of the 500 sim numbers moves; never run `--update` during this race
- `check-savecode.js` is edited to make it pass, or an old save, slot, backup or cloud code won't load
- the screenshots differ by more than the baseline's own noise, or a judge can see a difference
- Lite gets worse to make Full or Ultra better
- offline play, the itch copy or the "New version ready" bar breaks
- it adds a dependency, an outside address or a loosened page security policy

**Winner in each lane:** the biggest repeatable gain on that lane's main number, with no other number
clearly worse. On a near tie, the smaller and simpler change wins.

The two breakers then attack the winners: slow network, a dropped connection mid-load, updating from an
old installed copy, going offline, no WebGL, rotating the phone, and long sessions.

## Phase 3: merging (the coordinator)

- Merge winners **one at a time**, rerunning the checks and the scoreboard after each. Two good changes
  can cancel out or clash.
- Each winner is its own small PR with a version bump, per `CLAUDE.md`.
- Rebuild the generated files after every rebase. Never hand-merge them.
- **Merging to `main` puts it live.** Pause after the first winner ships so Kelbo can try it on his phone.

Then run another round, dropping any lane whose last round gained less than about 2%. Stop when no lane
has a real win left.

## Ask Kelbo first

- Upgrading three.js from r128.
- Any visible change, however small, and removing any feature, sound or model.
- Changing the save format or any storage key.

## Watch for

- **Interface work moves fast.** The "Machine first" refresh (1.76.225.0 to 1.76.229.0, 25 December) is finished
  and in the baseline. Still check for open PRs and other PEW threads before touching `src/app/`, `src/css/` or
  `src/vis/`.
- Keep one clone per machine and use git worktrees, so 30 threads don't all download the repo at once.
- If fewer than 30 threads are available, run lanes 1, 2, 5, 7 and 8 first.

## Thread count

1 coordinator + 2 scoreboard + 20 racers + 4 judges + 2 breakers = 29, with 1 spare.

## When it's done

Give Kelbo a plain summary: a before and after table, what shipped, what was tried and dropped, and how
to check it on his phone. Then update the measured numbers in this file.

## Message to start it

> Read `CLAUDE.md`, then `docs/OPTIMIZATION-RACE.md` on the branch `claude/optimization-race-handoff`.
> You are the coordinator. Check `main` for newer work, then do Phase 0 only and show me the baseline
> table before you start any racers. Use up to 30 threads in total.
