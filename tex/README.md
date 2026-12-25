# Baked art

Pictures rendered in Blender for the game, all our own work (Longlight Interactive, CC0), apart from the MakeHuman people in the crowd pictures (CC0, below). Nothing here is drawn by
hand or downloaded: each file comes out of a script in `tools/blender/`, so a change is an edit to the script and a
re-run. Keep this list in step with the folder.

| File | What | Made by | Used in |
|---|---|---|---|
| `crowd.jpg` | The crowd: four people (two men, two women, younger and older) in six poses (seated, seated with a drink, standing, arms up, holding a card, hands on hips), bare-headed and in a ball cap; 168 x 512 px a person. Red = shirt or card, green = skin, blue = trousers below the shoulders and hair or cap above, each times the light; black = empty | `tools/blender/crowd-atlas.py`, then `crowd-pack.py` | `stripCrowdAtlas` in `src/vis/strip-venue.js` (Full / Ultra): the stands at the drag strip, pull, bog, boat ramp and ovals |
| `crowd-lite.jpg` | The same at half size | the same | `stripCrowdAtlas`, Lite |
| `env-workshop.jpg` | The career workshop seen from the engine stand, all the way round: what chrome and paint mirror | `tools/blender/rooms.py --mirror` | `envPanoUse` in `src/vis/core.js` |
| `env-testcell.jpg` | The same for the test cell | `tools/blender/rooms.py --mirror` | `envPanoUse` in `src/vis/core.js` |
| `fx-smoke.jpg` | One smoke puff over its life, 16 frames in a 4 x 4 grid: red = density, green = baked light (square root) | `tools/blender/smoke-flipbook.py` | `stripFlipUse` in `src/vis/fx.js`, Full / Ultra: the particle smoke at salt, road, ovals, pull, hill, pits, boat |
| `gr-asphalt.jpg` | Road asphalt from straight above, one seamless 1.9 m tile: about 60,000 crushed stones in black binder, worn flat on top | `tools/blender/ground-bake.py` | `bkAsph` in `src/vis/strip.js` (every tier): the drag strip, the road course, the hill road, the pits floor and the paved oval |
| `gr-asphalt-n.jpg` | The slope of that same patch (a normal map), so each stone catches the sun | `tools/blender/ground-bake.py` | `bkAsph`, Full / Ultra only |
| `gr-concrete.jpg` | Ground-smooth concrete, one seamless 2.3 m tile: sand and stone speckle in pale cement, air-bubble pits | `tools/blender/ground-bake.py` | `bkConc` in `src/vis/strip.js` (every tier) |
| `gr-dirt.jpg` | Packed track clay, one seamless 1.4 m tile: a lumpy bed with crumbs, loose clods and the odd pebble | `tools/blender/ground-bake.py` | `bkDirt` in `src/vis/strip.js` (every tier): the pull track and its worn infield, the dirt oval, the mud bog's dirt |
| `gr-dirt-n.jpg` | The slope of that same patch, so each clod catches the sun | `tools/blender/ground-bake.py` | `bkDirt`, Full / Ultra only |
| `gr-salt.jpg` | Salt-flat crust, one seamless 1.6 m tile: plates a hand or two across, low white ridges where they meet, loose crystals | `tools/blender/ground-bake.py` | `bkSalt` in `src/vis/strip.js` (every tier): the salt flats |
| `gr-salt-n.jpg` | The slope of that same patch, so the ridges catch the sun | `tools/blender/ground-bake.py` | `bkSalt`, Full / Ultra only |
| `gr-grass.jpg` | Mown grass from above, one seamless 1 m tile: a dense lawn of blades with soil and thatch in the gaps, grey only | `tools/blender/ground-bake.py` | `bkGrass` in `src/vis/strip.js` (every tier): the grass at the strip, road course, ovals, pull, bog and boat ramp |
| `gr-shop.jpg` | Power-trowelled workshop concrete, one seamless 2 m tile: sand speckle, trowel mottle, the odd pore | `tools/blender/ground-bake.py` | `MAT.concrete` (the career workshop floor) via `aaPatch` in `src/vis/core.js` (every tier) |
| `hz-prairie.jpg` | The far prairie all the way round from eye height, three degrees tall: shelterbelts, farmsteads, elevator towns, a low ridge; colour on top, coverage and distance haze below | `tools/blender/horizon.py` | `stripSkyMat` in `src/vis/strip.js` (every tier): behind every outdoor venue and in their reflections |
| `pic-engines.webp` | The 96 base engines, 168 x 128 each, 12 to a row | `tools/engine-pics.js` (the game's own 3D on Full, not Blender) | `picOf` in `src/app/pics.js` |
| `pic-parts.webp` | The parts you can see on the engine, one an option, the same size | the same | the same |
| `rl-shop0.jpg`, `rl-shop1.jpg`, `rl-shop2.jpg`, `rl-cell.jpg` | The light that falls on the floor of each garage size and of the test cell; square roots | `tools/blender/rooms.py` | `roomFloor` in `src/vis/room.js` (every tier) |
| `rm-block.jpg` | Painted concrete block, one seamless tile: red and green = slope, blue = shade | `block_tile` in `tools/blender/roomlib.py` | the rooms' walls, `roomMats` in `src/vis/room.js` (every tier) |
| `hz-range.jpg` | The mountains round the hill climb, all the way round, in three bands: the far snowy range, the near ridges and valley floor (colour, lit by the hill's sun), then red and green = their coverage, blue = haze on the near ones. Carved by running water in the script, not photographed | `tools/blender/mountains.py` (numpy and numba, no Blender; about a minute) | `hillSkyMat` in `src/vis/hill-land.js`, Full / Ultra |
| `hz-range-lite.jpg` | The same at half size | the same | the same, Lite |
| `sf-castiron.jpg` | The skin a sand mould leaves on cast iron, one seamless 60 mm tile: lumps a millimetre or two across, a gritty tooth, fused sand grains, gas pits; grey only | `tools/blender/ground-bake.py` | `heatPatchHi` in `src/vis/core.js` (Full / Ultra): iron and CGI blocks and heads, cast exhaust manifolds |
| `sf-castiron-n.jpg` | The slope of that same patch, so each lump catches the light | `tools/blender/ground-bake.py` | `heatPatchHi`, Full / Ultra |
| `sf-castalu.jpg` | The finer skin a metal mould leaves on cast aluminium, one seamless 60 mm tile: soft lumps, a satin tooth, the odd pore; grey only | `tools/blender/ground-bake.py` | `heatPatchHi` (Full / Ultra): cast aluminium blocks, heads and covers |
| `sf-castalu-n.jpg` | The slope of that same patch | `tools/blender/ground-bake.py` | `heatPatchHi`, Full / Ultra |
| `sf-machined.jpg` | Machined aluminium, one seamless 60 mm tile: straight tool marks just under a millimetre apart, a little chatter, a few handling scratches; goes on pulleys, brackets and other machined parts, the workshop's machined lips, and the cars' wheels and brake discs | `tools/blender/ground-bake.py` | `heatPatchHi`, `roomSkins`, `skinPatch`, Full / Ultra |
| `sf-machined-n.jpg` | The slope of that same patch | `tools/blender/ground-bake.py` | `heatPatchHi`, Full / Ultra |
| `sf-paint.jpg` | Sprayed enamel, one seamless 60 mm tile: orange peel and the odd dust nib; goes on painted parts and gloss or satin cam covers, the workshop's painted steel (the stand, the stripe), and the cars' paint | `tools/blender/ground-bake.py` | `heatPatchHi`, `roomSkins`, `skinPatch`, Full / Ultra |
| `sf-paint-n.jpg` | The slope of that same patch | `tools/blender/ground-bake.py` | `heatPatchHi`, Full / Ultra |
| `sh-contact.jpg` | Soft contact shadows, three cells: a box standing on the floor, a top on four legs, a drum; white = open floor | `tools/blender/contact-shadow.py` | `contactShadow` in `src/vis/core.js` (every tier): workshop furniture, the dyno bed, trophy plinths, the pits' cart and cooler |
| `sk-cumulus.jpg` | The sky over every outdoor venue: flat-bottomed prairie cumulus and thin high cirrus, all the way round and straight up; square roots. Top half: red = light from the day sun, green = light from the sky, blue = coverage; bottom half: red = light from the low race-night sun | `tools/blender/clouds.py` (plain Python with numba, no Blender; under a minute) | `skClouds` in `src/vis/strip.js` (`stripSkyMat`), Full / Ultra: every outdoor event but the hill and the salt flats, and their reflections |
| `sk-cumulus-lite.jpg` | The same at half width | the same | the same, Lite |
| `trees.jpg` | Five prairie trees side by side (an aspen, a clump of aspens, a Manitoba maple, two white spruces), 512 px tall. Top half: colour in even shade; bottom half: red = coverage, green and blue = which way the leaves face, so the game can light them | `tools/blender/trees.py` (about a minute) | `src/vis/trees.js`, Full / Ultra: every outdoor event but the hill |
| `trees-lite.jpg` | The same at half size | the same | `src/vis/trees.js`, Lite |

To re-render: `python3.11 -m pip install bpy pillow numpy`, then `python3.11 tools/blender/rooms.py` (every room, about
three minutes each on four cores; `shop0 cell --mirror` for the two reflection pictures) or `python3.11 tools/blender/ground-bake.py` (under a minute a surface; `--only asphalt`
does one), `contact-shadow.py`, `horizon.py`, `trees.py` or `smoke-flipbook.py` (a few minutes; `--preview DIR` writes a normal-looking copy), then `node build.js` so the service worker's media cache name picks up the new files.

The crowd people are MakeHuman people (CC0; base mesh, skins, eyes, hair, brows and lashes from the MakeHuman
system assets, clothes from the MakeHuman community repository listed in `tools/blender/mh-assets.json` with their
authors), built with MPFB 2.0.18 (MakeHuman's Blender add-on, GPL 3, a build tool only: none of its code is in the
game). To re-render: `python3.11 tools/blender/people-setup.py` once, then `python3.11 tools/blender/crowd-atlas.py --
/tmp/crowd-tiles` (about two minutes) and `python3 tools/blender/crowd-pack.py /tmp/crowd-tiles tex`. The game
paints each person's shirt, skin, trousers and hair or cap colours from the region shares, so four people make a
whole stand.

The two `env-*` pictures look washed out when opened directly: they store bright lights on a log curve that the game
undoes (see the top of the script). Add `--preview` to get a normal-looking PNG beside each one.

The `gr-*` ground pictures are mid grey on average on purpose. The game multiplies a venue's own ground colour by
`pixel * 2`, so grey means "no change" and the picture only adds the grain: lighter stones, darker gaps. That keeps
every venue's colour where it was and lets one asphalt picture serve the strip, the road course and the pits. Add
`--preview DIR` to get a 2x2 tiled copy of each (to check the seams) and a `-look.png` showing it on a road grey.
Concrete ships colour only: ground-smooth concrete has too little slope to survive JPEG without showing its
8-pixel blocks as facets. A new surface is a new builder in the script, a line in its `SURFACES` table and a line in `STRIP_BAKES` in
`src/vis/strip.js`.
