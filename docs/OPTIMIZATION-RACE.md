# Handoff: the PEW optimization race

For the Prairie Engine Works project. Written 25 December 2026 by Claude, from a chat with Kelbo.
Baseline: `main` at `47706dc` (1.76.229.0). If `main` has moved, measure again before starting.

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

**Not measured yet:** load time, memory, draw calls and frame rate. Phase 0 has to get these.
The folder sizes are what is in the repo, not what one visit downloads.

Already done, so don't redo it: event scenes, late app code and event physics load after the garage
is up; comments are stripped from shipped files; Ultra shadows were cut; the drag strip has a frame saver.

## Phase 0: build the scoreboard (2 threads, nobody else starts)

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

- **Minifying the code.** `tools/shrink.js` keeps every line break on purpose, so a line number in a
  shipped file matches the plain build. Minifying would shrink the files but lose that. Measure it and
  report the saving, but don't ship it without his yes.
- Upgrading three.js from r128.
- Any visible change, however small, and removing any feature, sound or model.
- Changing the save format or any storage key.

## Watch for

- **Interface work is moving fast.** The "Machine first" refresh shipped 1.76.225.0 to 1.76.229.0 on
  25 December. Check for open PRs and other PEW threads before touching `src/app/`, `src/css/` or
  `src/vis/`, and leave lane 9 until last if that work is still going.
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
