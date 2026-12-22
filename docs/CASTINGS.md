# Engine castings: how to make a family

How the engine's blocks, heads, covers and intakes get real shapes on Full and Ultra (since 1.76.182.0). Lite keeps the plain boxes and downloads nothing.
Done so far: **ohv** (pushrod head and rocker cover, any layout, spark ignition), **vee** (crankcase, water jackets, bell flange, mount pads, timing cover, plenum, throttle body and carburettor manifold of every V), **inline** (the same for every single-bank four-stroke: crankcase, water jacket, bell flange, mount pads, the pushrod timing cover, log and drum plenums, carburettor log, throttle bodies and trumpets) **dohc** (twin-cam head, cam cover and chain case, any layout, petrol or diesel), **sohc** (the same three for one cam a bank) and **hemi** (the billet hemi head, its cover and the machined rail along the crown). The parts every engine shares: **pan** (steel, finned aluminium and dry-sump oil pans), **exh** (cast manifolds, outlets, heat shield, header flanges) and **blow** (Roots and screw cases, noses, lid, manifold and hat). Then **boxer** (crankcase, cylinders, bell flange, breather, plenum on its feet, carburettor manifold and standing throttle bodies of every flat engine), **rotary** (rotor housings, side housings, inlet flanges and front cover) and **two** (petrol two-strokes: cases and covers, jugs, heads, fins, the cast block of a three, a V4 or a V6, reed blocks, slide carburettors and throttle bodies). Last, **detroit** (the uniflow two-stroke diesels: block with its air box, front cover, heads, rocker covers, Roots blower) and **deltic** (crankcases, cylinder banks, phasing-gear case, scavenge blower). Every engine in the game now has its castings.

## The idea

1. A script in `tools/castings/<family>.py` describes each part as rounded solids that melt into each other (`castlib.py`). It writes one file, `models/cast-<family>.glb`.
2. `src/vis/castings.js` fetches a family the first time an engine needs it, then rebuilds the engine once. Until then, or offline, the plain boxes are drawn.
3. A small file per family, `src/vis/cast-<family>.js`, says which engines it is for and places the parts.

A long casting is made of **slices**: one cylinder's length, repeated, with an **end** piece on the front and the same piece mirrored on the rear. So one slice does a V6, a V8 and a V12.

Every part carries **guides**: positions along x, y and z that the game moves to where this engine has them. Only what lies between two guides stretches. Put a guide each side of a round thing (plug, bolt boss, freeze plug), give both the same spacing times the bore, and it stays round on any engine.

## Add a family (touches only your own files, plus the lines listed)

1. `tools/castings/<family>.py`: copy the shape of `vee.py`. Units: 1 = the bore. x along the crank (front = +x), y up, z out to the exhaust side.
2. Bake: `python3.11 -m pip install bpy scikit-image`, then `python3.11 tools/castings/<family>.py`. A few seconds.
3. Look at it: `python3.11 tools/castings/preview.py cast-<family>.glb out.png part:x:y:z:sx:rx ...`.
4. `src/vis/cast-<family>.js`: `castReg(slot, family, when(c), draw(B, c, F))`, parts placed with `castPut`, long ones with `castRow`, a block's two halves with `castBlock` and `castJacket`.
5. One line in `src/manifest.txt` after the other `vis/cast-` files, one row in `models/CREDITS.md`, one in `src/README.md`, the family's name in the list at the top of this page, then the usual version bump and build.

### Slots

Every slot's `c` holds the whole engine: `cfg, L, head, pushrod, sohc, dohc, vvt, intake, asp, diesel, bore, stroke, per, n, bspace, bankLen, blockKey` (`DCTX`, set in `buildEngineMesh`). On top of that:

| Slot | Asked in | `c` also holds |
|---|---|---|
| `case` | engine.js | caseBot, caseTop, caseW |
| `bank` | bank.js | zs, bankW, skirt, barrelH |
| `head` | bank.js | as `bank`, plus headKey, headH, headY, headW |
| `cover` | bank.js | as `head`, plus coverH, covY, covW, covL. Asked for every head type: draw the cover and its bolts, the filler, coils and plug tubes stay |
| `camcase` | bank.js | as `cover`, plus tcTop, tcBot, camY, camZ (0 with one cam). The chain or belt case on the front of a bank with its cam overhead, sprocket housings included |
| `front` | accessories.js (V), bank.js (inline) | tTop, and tBot on a V. The timing cover of a cam-in-block engine |
| `plenum`, `carb` | intake.js | V: y, and len, w, h (plenum). Inline: also z; drum (the round short-runner one) and tb (draw a throttle body) on `plenum`, logY on `carb` |
| `itb` | intake.js | inline only, once a cylinder: x, y, z (the port on the head's face, out is -z) |
| `stack` | intake.js | V and flat, once a cylinder: x, y, z, the foot of an upright throttle body |
| `rotary` | engine.js | rotaries only, once for the whole stack: n, rw, plateT, Hh, Hw, bspace, stackLen, rx(i), px(i), port, portY, portZ, sideKey |
| `twoCase`, `twoBank`, `twoCyl`, `twoIn` | engine.js | two-strokes only: dsl, big (cast in a block), finned, vee, a, caseR, caseW, y1 (the deck), tsf; from `twoBank` on also zs, y0, ey (the exhaust port's middle); `twoCyl` x; `twoIn` port, iy, iz |
| `pan` | engine.js | panTop, panH, panKey, caseW, oil (`wet`, `baffled`, `dry`). Keep the floor at panTop - panH: the stand's pads meet it there |
| `twoHead`, `twoBlow` | engine.js | the uniflow diesels: head and rocker cover on `twoBank`'s context (which also carries airLo and airHi, the air box's foot and top); blower len, y, z |
| `delCases`, `delBank` | engine.js | the Deltic: caseR, Rt (middle to a crank), half, corners (the cranks); a bank zs (the outside), halfH |
| `manifold` | exhaust.js (and engine.js for the diesels) | portY, exhZ, zs, tub (the tubular kind), outs (the x of every outlet), turbo, stack (the pipes stand up out of the log: no outlets drawn) |
| `hflange` | exhaust.js | once a port of a tubular header: x, portY, exhZ, zs |
| `blower`, `bloLid`, `bloBase`, `bloHat` | intake.js | case and nose: screw, x, y, z, len, w, h, foot. Lid: len, w, tall. Manifold under it: y, len, w. Hat: x, y, z |

When two families want the same slot, the later line in `src/manifest.txt` draws it, so a special one (a diesel V block) goes after the general one and nobody edits `cast-vee.js` to make room. Still keep `when` narrow. What your draw returns (or `true`) stays in `B.cast[slot]` for the passes that come after. The `case` draw returns where the block's lettering goes, `{mark:{x,y,z,w,h}, castNo:{x,y,z}}`, or `false` for either to leave it off.

A slot not asked for on your engines (a boxer case or intake) needs one `if(!castDraw(...)){ the plain shapes }` where the plain shapes are drawn. Put it round those shapes only, so two families working at once do not meet.

### Things that catch you out

- **The cylinders are not centred.** The first starts at the bank's rear face (`-bankLen/2`); the spare 0.46 of a bore is all at the front. So the front end piece is stretched and the rear one is squeezed nearly flat. `castRow` lays the slices and both ends out for you; you give it the guides.
- **A rear end that shows.** Give `castRow` a `cut`: how much of the first slice's rear wall the rear end takes over. It then keeps its true shape instead of being squeezed (`cast-dohc.js`).
- **Painted parts chip along their edges**, and a rounded casting is all edge to the shader. Covers carry a low chip number (the last one in `coverFinish`, `core.js`); more than about 0.15 shows as white specks on black.
- **Two cases on a V** cross at the crank. Keep that part of the outline round about the crank's axis and stand one a hair proud.
- **Seams.** Parts that meet name the seam (`seam=`), and must share lim's y and z, the cell size and the same solid there. The outline is then locked and they overlap by a hair.
- **Close the solid** where it will be seen. A face lying on the edge of `lim` is left open, which saves triangles where parts bury into each other.
- **Things bolted on stay where they were**: port flanges, plug boots, coils, sensors, the oil filter, the lettering. Keep your faces within a few hundredths of a bore of the old box, or they float. The old box sizes are in the code you wrap.
- **Bolts** belong to the part (`hw`), and the ones the plain shape had must be skipped with it.
- A deck you can see (round heads on a square block) must be closed: stop the solid below the edge of `lim`. Left open, its corners bake into spikes.
- **Texture on a bent pipe** smears where it turns if it is laid on flat. `castRunner` runs it along the pipe instead, and takes more rings (`segs`) for a long arch.
- Do not give a casting the polished finish (`palu`): on a rough shape it breaks up into black and white specks.
- Do not draw a thing twice: if the detail pass already hangs a motor or a sensor on, leave it off the casting.
- The material is the engine's own (iron, aluminium, the cover paint). A part never brings its own colours.
- The baked shade (dark corners) rides in the fraction of the `zone` attribute; `heatPatchHi` in `core.js` reads it.

### Budget

- About 700 triangles for a slice, 350 to 850 for the rest, the same file for Full and Ultra. An Ultra-only file was tried: it looked the same and cost 10 to 15% more a frame.
- 142 KB for both first families (baked again with the inline one), 110 KB for the inline one. Aim for under 100 KB a family. Since the inline family `castlib.py` lets corners that nearly agree share one normal, a quarter fewer to store and draw.
- The bolts, studs, clamps and rivets are drawn a hundred at a time, so they carry only what shows from an arm's length (1.76.186.0: a `hex` bolt is 68 triangles, a stud 102, a clamp 192; they were 266, 342 and 528). Keep new ones that light.
- A pipe is drawn with `TUBEB` (`core.js`): rings only where it bends. A fine `TUBE` along a straight run is pure waste.
- Measured on the small-block in the garage (software renderer, so relative only): a frame takes about 12 to 25% longer than with boxes, a rebuild about a quarter less time, and there are 40 to 50% fewer corners to work out, because `mergeGeos` now shares them.
- The inline family, measured the same way on a four and a straight six: about 5 to 8% longer a frame on Full, about 3% on Ultra. The timing itself wanders by a few per cent.
- The twin-cam parts (48 KB, 560 triangles a slice), timed on top of the inline block: about 5% longer a frame on Full, on a four and a straight six (middle of five or six runs each; single runs wandered by 10%). So an inline twin-cam costs roughly 10 to 13% more than plain boxes in all.
- Boxer 89 KB, rotary 94 KB, two-strokes 170 KB (17 parts for two kinds of engine; only a two-stroke fetches it). Timed the same way on Full against the plain shapes, middle of three runs: a flat four about 11% longer, a two-stroke V6 about 25% longer (it was the plainest engine in the game, and a frame of it is still quicker than a flat four's), a rotary no different in the one pair taken.
- Detroit 103 KB (13 parts), Deltic 121 KB (6 parts). Timed the same way: an eight-V-ninety-two about 20% longer, the Deltic about 25% (it went from plain cylinders to 70,000 triangles). Both were among the plainest engines, and a frame of either is still quicker than a flat four's.
- The shared parts (pan, exhaust and superchargers, 191 KB in three files, fetched only when an engine needs them), 1.76.192.0, on Full in a software browser, middle of four runs each, old and new in turn: the small-block level (787 against 790 ms), a supercharged V8 about 6% longer (802 against 759 ms). Never timed on a phone.

### Check before merging

Look at the family's stock engines on Full, close up and from the rear, then one very long stroke and one very big bore, X-ray, and a blown, a turbo and a diesel version if they exist. Lite must look the same as before.
