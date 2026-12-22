# Car bodies and wheels

On Full and Ultra the cars wear real bodies (since 1.76.194.0). Each one is a small file, `models/car-<name>.glb` (about 120 to 155 KB), fetched the
first time a car asks for it. Until it lands the old lofted shell is drawn, then the car is built again once. Lite never loads one and looks as it did.

Everything is ours: written as solids in Python and baked, no outside models.

## The pieces

| File | What it is |
|---|---|
| `tools/cars/carlib.py` | The kit: side view, plan view and section in, one body out. Bumpers, lamps, grilles, mirrors and handles are ready-made |
| `tools/cars/street.py` | fox, coupe (90s F-body), gbody, nova, hatch, truck, roadster, super |
| `tools/cars/race.py` | The race classes: modern, camaro69, c7 and willys (Pro Mod), prostock, tri55 and willys (gasser), funny. The Willys passes `wz` and `pipe`, how far out its wheels and headers sit, because its fenders stand clear of the body |
| `tools/cars/wheels.py` | One slice of each wheel style, all in `models/car-wheels.glb` |
| `tools/cars/preview.py` | A quick studio picture without the game |
| `src/vis/car-shells.js` | Loads a body, fits it to the tyres and ride height, says which class wears which (`SCB_FOR`, `SC_ROAD`) |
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

## Things that went wrong once

- Wheel openings are cut on a true circle and get a rolled edge of their own. Letting the solid's own edge show made them ragged.
- The game moves the openings to suit the tyre (`sc_bodyFit`). Keep lamps and trim at least 25 cm from the wheel opening or they stretch.
- The size of the stored numbers follows the longest body. A fixed size cut the truck's nose and tail flat and black.
- A cage, dash or shelf wider than the cabin pokes through the paint at the corners. `dash` is there for that.
- A thing that builds cars and keeps them must build them again when `SCB.n` moves on, or it keeps the old shell.
