# Car bodies and wheels

On Full and Ultra the cars wear real bodies (since 1.76.194.0). Each one is a small file, `models/car-<name>.glb` (about 150 to 200 KB), fetched the
first time a car asks for it. Until it lands the old lofted shell is drawn, then the car is built again once. Lite never loads one and looks as it did.

Everything is ours: written as solids in Python and baked, no outside models.

## The pieces

| File | What it is |
|---|---|
| `tools/cars/carlib.py` | The kit: side view, plan view and section in, one body out. Bumpers, lamps, grilles, mirrors and handles are ready-made |
| `tools/cars/street.py` | fox, coupe (90s F-body), gbody, nova, hatch, truck, roadster, super |
| `tools/cars/race.py` | The race classes: modern, camaro69, c7 and willys (Pro Mod), prostock, tri55 and willys (gasser), funny, and rail (the dragster). The Willys passes `wz` and `pipe`, how far out its wheels and headers sit, because its fenders stand clear of the body |
| `tools/cars/work.py` | The working vehicles: square (a seventies short-box pickup, the street and modified mud trucks), mudder (the mud buggy's cab and nose), tractor |
| `tools/cars/salt.py` | The salt flats cars: liner (the streamliner, with a chisel or a needle nose), tank (the belly tank lakester), deuce (the '32 roadster) |
| `tools/cars/gear.py` | What bolts on, all in `models/car-gear.glb`: injector hats, scoops, the blower, the chute pack, the driver, a turbo's wheel |
| `tools/cars/wheels.py` | One slice of each wheel style, all in `models/car-wheels.glb` |
| `tools/cars/preview.py` | A quick studio picture without the game |
| `src/vis/car-shells.js` | Loads a body, fits it to the tyres and ride height, says which class wears which (`SCB_FOR`, `SC_ROAD`) |
| `src/vis/car-gear.js` | Puts the bolt-on pieces on a car, and paints the race classes' second colour (`SC_LIV`, in the paint's shader) |
| `src/vis/work-bodies.js` | The pulling truck, the tractor and the mud trucks: their bodies, tyre treads, cabs and running gear |
| `src/vis/salt-bodies.js` | The salt flats cars: their bodies, drivers, roll bars, and the blower, V8, trumpets and headers of an engine out in the open |
| `src/vis/car-wheels.js` | Repeats the slices round the wheel, turns the rim lip, barrel, bead lock and tyre |

## Making one

```
python3.11 -m pip install bpy scikit-image scipy pillow
python3.11 tools/cars/street.py nova             # bakes models/car-nova.glb, about 20 seconds
python3.11 tools/cars/preview.py nova out.png    # look at it
```

A body is a function that fills in a `Body`: curves for the hood line, belt, sill, half width and roof, the wheel openings, then
`window`, `lamp`, `zone` (a patch of another material), `seam` (a shut line), `bumper`, `mirror`, `handle` and `decal`. Copy the nearest car and
change the numbers. Units are metres, +x forward, y up from the ground, +z the car's right side. Only the right half is stored.

`meta` at the end says where the cabin sits (`cowl`, `roofF`, `roofR`, `deck`, the door glass start `dG0`, half the dash's width `dash`). The driver, the
cage, scoops, blowers, pipes and wings hang on those and on the body's own measured shape, so nothing needs placing by hand.

Piece names are material names in `sc_mats` (`src/vis/strip-cars.js`): paint, pane, seal, lens, head, tail, grille, black, chrome, satin, seam, well, amber.

To put a new body in the game, add its name to `SCB_FOR` in `src/vis/car-shells.js`, and to `SC_ROAD` if a road, hill or oval class should drive it.

## Trucks and tractors

`pullVehicle` (`src/vis/pull.js`) and `bogTruck` (`src/vis/bog-trucks.js`) build these from plain shapes. On Full and Ultra they ask `wk_body(name)`, and once the
body, the gear and the wheels have all landed `src/vis/work-bodies.js` fills the same bins instead. What the rest of the scene reads (`userData`: tips, hitch, wheels, wheelbase, livery
spots) keeps the same meaning. x = 0 is the rear axle, and the body is lifted as a whole: `wk_dress(bin, F, dx, lift, cut)`, where `cut` widens the wheel openings where they are.

A cab you can see into is a solid with panes on it, never a hollowed one: hollowing leaves an inner wall behind the glass. The inside is the paint's own back faces (`wk_liner`).

## Salt flats cars

`saltCarV2` (`src/vis/salt-cars.js`) builds each car from plain shapes. On Full and Ultra it asks `sb_body(body, look)`, and once the files are in `src/vis/salt-bodies.js`
draws the body, driver and roll bar instead; the wheels, axles and wing are still drawn in `salt-cars.js`. The altered is a street body and needs none of this.

- These have no hood or belt line, so `salt.py` hands the bake a solid of its own (`b.solid`, and the same one again as `b.lower`) instead of the curves.
- The livery is one picture a car (`SL_ATL` in `salt-cars.js`). A `decal` sheet in `salt.py` is named after its place there (`numB`, `cls`, `sp0` to `sp4`, `rail`, `tech`, `club`), and a
  letter more makes a second sheet of the same place (`sp0b`). Keep all four corners of a sheet on the body: one that misses it leaves a long white sliver.
- Anything thinner than about a centimetre is lost in the bake. The '32's grille bars are handed over as numbers (`meta.bars`) and drawn by the game.

## Smooth paint

Paint shows every bend as a dent, so:

- `flow` for the panel curves (belt, half width, side section, nose, tail): it spreads each bend out and carries on straight past its ends. `curve`
  keeps corners and is for the roof and hood lines. A `curve` that goes flat past its last point leaves a hard crease where the next panel starts.
- The panel's swell over a wheel (`flare`) runs along the car only. One that fades with the distance from the opening shows as dents.
- Each body file carries a table of its panel round each wheel as if it had no opening (`skin0`, `skin1`). `sc_bodyFit` slides the opening to suit the
  tyre and reads from it how deep the panel is, and which way it faces, where each point lands.

## Things that went wrong once

- Wheel openings are cut on a true circle and get a rolled edge of their own. Letting the solid's own edge show made them ragged.
- The game moves the openings to suit the tyre (`sc_bodyFit`). Keep lamps and trim at least 25 cm from the wheel opening or they stretch.
- The size of the stored numbers follows the longest body. A fixed size cut the truck's nose and tail flat and black.
- A cage, dash or shelf wider than the cabin pokes through the paint at the corners. `dash` is there for that.
- A thing that builds cars and keeps them must build them again when `SCB.n` moves on, or it keeps the old shell.
