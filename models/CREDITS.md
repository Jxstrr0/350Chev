# Model credits

3D models used by the workshop (`src/vis/models.js`), the pull track (`PULL_PROPS` in `src/vis/pull.js`), the drag pits (`PITS_MODELS` in `src/vis/pits.js`) Pikes Peak (`hillModels` in `src/vis/hill.js`), the salt-flat people (`folkBuild` in `src/vis/salt-event.js`) and the pit crew (`pitsCrew3d` in `src/vis/pits.js`) on Full and Ultra graphics. Lite never loads them.
Each downloaded one is packed for the game with `tools/pack-model.py`: textures cut to 256 px (normal maps 128 px) and vertex data quantized. The `hill-*` files are our own, modelled in Blender by `tools/blender/hill-props.py` (flat colours, no textures); edit that script and re-run it to change them.
Keep this file in step with the folder: every model listed with its source, author and licence.

| File | Model | Author | Source | Licence |
|---|---|---|---|---|
| `welding-cart.glb` | Portable Welding Cart | Georgii Gorbunov | [Poly Haven](https://polyhaven.com/a/portable_welding_cart) | CC0 |
| `jerrycan.glb` | Metal Jerrycan Green | Ulan Cabanilla | [Poly Haven](https://polyhaven.com/a/metal_jerrycan_green) | CC0 |
| `propane-tank.glb` | Propane Tank | Slinc | [Poly Haven](https://polyhaven.com/a/propane_tank) | CC0 |
| `extinguisher.glb` | Korean Fire Extinguisher 01 | UM JOORIN | [Poly Haven](https://polyhaven.com/a/korean_fire_extinguisher_01) | CC0 |
| `spray-paint.glb` | Spray Paint Bottles | James Ray Cock | [Poly Haven](https://polyhaven.com/a/spray_paint_bottles) | CC0 |
| `lube-spray.glb` | Lubricant Spray | James Ray Cock | [Poly Haven](https://polyhaven.com/a/lubricant_spray) | CC0 |
| `generator.glb` | Portable Generator | James Ray Cock | [Poly Haven](https://polyhaven.com/a/portable_generator) | CC0 |
| `plastic-crate.glb` | Plastic Crate 01 | PierreB3D | [Poly Haven](https://polyhaven.com/a/plastic_crate_01) | CC0 |
| `barrel.glb` | Barrel 03 | Serhii Khromov | [Poly Haven](https://polyhaven.com/a/barrel_03) | CC0 |
| `toolbox.glb` | Metal Toolbox | Mateusz Sadek | [Poly Haven](https://polyhaven.com/a/metal_toolbox) | CC0 |
| `hand-truck.glb` | Hand Truck | Mutanzom3D | [Poly Haven](https://polyhaven.com/a/hand_truck) | CC0 |
| `plastic-jerrycan.glb` | Plastic Jerrycan | Ulan Cabanilla | [Poly Haven](https://polyhaven.com/a/plastic_jerrycan) | CC0 |
| `old-tyre.glb` | Old Tyre | MP | [Poly Haven](https://polyhaven.com/a/old_tyre) | CC0 |
| `hill-summit.glb` | Summit visitor centre | Longlight Interactive | `tools/blender/hill-props.py` | CC0 |
| `hill-start.glb` | Start gantry and timing hut | Longlight Interactive | `tools/blender/hill-props.py` | CC0 |
| `hill-marshal.glb` | Corner marshal post | Longlight Interactive | `tools/blender/hill-props.py` | CC0 |
| `hill-rock.glb` | Granite boulder | Longlight Interactive | `tools/blender/hill-props.py` | CC0 |
| `eng-parts.glb` | The engine's small parts: flange bolt, stud and nut, pulley bolt, rivet, AN nut, hose clamp, two ignition coils, plug boot, wiring plug, oil filter, fuel injector, alternator, starter motor, water pump, power steering pump, distributor and cap, canister coil (geometry only) | Longlight Interactive | `tools/blender/engine-parts.py` | CC0 |
| `cast-ohv.glb` | Engine castings: pushrod cylinder head and rocker cover | Longlight Interactive | `tools/castings/ohv.py` | CC0 |
| `cast-vee.glb` | Engine castings: V block, bell flange, mount pad, timing cover, plenum, throttle body, carburettor manifold | Longlight Interactive | `tools/castings/vee.py` | CC0 |
| `cast-inline.glb` | Engine castings: inline block, bell flange, mount pad, timing cover, plenums, carburettor log, throttle bodies, trumpet | Longlight Interactive | `tools/castings/inline.py` | CC0 |
| `cast-dohc.glb` | Engine castings: twin-cam cylinder head, cam cover, chain case | Longlight Interactive | `tools/castings/dohc.py` | CC0 |
| `cast-sohc.glb` | Engine castings: single-cam cylinder head, cam cover, belt case | Longlight Interactive | `tools/castings/sohc.py` | CC0 |
| `cast-hemi.glb` | Engine castings: billet hemi cylinder head, cover, plug rail | Longlight Interactive | `tools/castings/hemi.py` | CC0 |
| `cast-boxer.glb` | Engine castings: flat-engine crankcase, cylinders, bell flange, breather, plenum, carburettor manifold, throttle body, trumpet | Longlight Interactive | `tools/castings/boxer.py` | CC0 |
| `cast-rotary.glb` | Engine castings: rotor housing, side housings, inlet flange, front cover | Longlight Interactive | `tools/castings/rotary.py` | CC0 |
| `cast-two.glb` | Engine castings: two-stroke cases, covers, cylinders, fins, heads, cylinder block, reed block, carburettor, throttle body, trumpet | Longlight Interactive | `tools/castings/two.py` | CC0 |
| `cast-detroit.glb` | Engine castings: two-stroke diesel block, front cover, heads, rocker covers, Roots blower | Longlight Interactive | `tools/castings/detroit.py` | CC0 |
| `cast-deltic.glb` | Engine castings: Deltic crankcases, cylinder banks, gear case, scavenge blower | Longlight Interactive | `tools/castings/deltic.py` | CC0 |
| `car-fox.glb`, `car-coupe.glb`, `car-gbody.glb`, `car-nova.glb`, `car-hatch.glb`, `car-truck.glb`, `car-roadster.glb`, `car-super.glb` | Car bodies: the skin, glass, lamps, bumpers and trim of the street cars | Longlight Interactive | `tools/cars/street.py` | CC0 |
| `car-modern.glb`, `car-camaro69.glb`, `car-c7.glb`, `car-willys.glb`, `car-prostock.glb`, `car-tri55.glb`, `car-funny.glb`, `car-rail.glb` | Car bodies: the Pro Mod, Pro Stock, gasser, funny car and dragster shells | Longlight Interactive | `tools/cars/race.py` | CC0 |
| `car-square.glb`, `car-mudder.glb`, `car-tractor.glb` | The mud trucks' square pickup, the mud buggy's fibreglass, the pulling tractor | Longlight Interactive | `tools/cars/work.py` | CC0 |
| `car-linerc.glb`, `car-linern.glb`, `car-tank.glb`, `car-deuce.glb` | The salt flats cars: streamliner with a chisel and with a needle nose, belly tank lakester, '32 roadster | Longlight Interactive | `tools/cars/salt.py` | CC0 |
| `car-gear.glb` | What bolts on to a race car: injector hats, scoops, blower, chute pack, driver, turbo wheel | Longlight Interactive | `tools/cars/gear.py` | CC0 |
| `car-wheels.glb` | One slice of each wheel style: drag, five-spoke, bead lock, wire, road, steel, truck, rally | Longlight Interactive | `tools/cars/wheels.py` | CC0 |
| `cast-pan.glb` | Engine castings: oil pans | Longlight Interactive | `tools/castings/pan.py` | CC0 |
| `cast-exh.glb` | Engine castings: exhaust manifolds, outlets, heat shield, header flange | Longlight Interactive | `tools/castings/exh.py` | CC0 |
| `cast-blow.glb` | Engine castings: supercharger cases, noses, lid, manifold, injector hat | Longlight Interactive | `tools/castings/blow.py` | CC0 |
| `folk.glb` | Salt-flat people: four MakeHuman bodies standing, hands on hips and sitting, with a cap that comes and goes (game colours painted per person) | MakeHuman community (bodies, clothes, hair) / Longlight Interactive (poses, pack) | [MakeHuman](http://www.makehumancommunity.org/) through MPFB, `tools/blender/people-models.py` | CC0 |
| `pit-crew.glb` | Two pit crew, kneeling with a tyre gauge and leaning on the car, with their own textures and a bending spine | MakeHuman community (bodies, clothes, hair, textures) / Longlight Interactive (poses, pack) | [MakeHuman](http://www.makehumancommunity.org/) through MPFB, `tools/blender/people-models.py` | CC0 |
| `venue-kit.glb` | The things round a track: grandstand bay, press box, light tower and mast, tyre wall, barn, grain elevator, dock, boathouse, reeds, timing tower, floodlight pole, gantry, transporter, trailers, parked race car, pickup, ambulance, bleacher, pit garage, concession, canopy, golf cart, toilet, flag, speaker, tyre stack, bin, table | Longlight Interactive | `tools/blender/venue-kit.py` | CC0 |

CC0 needs no credit, but we give it anyway. A CC-BY model must be listed here with its author and a link, and the same line goes in the game's credits.

## The rooms (our own)

`room-shop0.bin`, `room-shop1.bin`, `room-shop2.bin` (the garage in its three sizes, with every machine it can hold), `room-cell.bin` (the test cell) and `room-trophy.bin` (the trophy room): modelled and lit in Blender by `tools/blender/rooms.py`, our own work (Longlight Interactive, CC0). Shapes whose corners carry their paint and the light on them, packed with gzip; read by `src/vis/room.js` on every tier, Lite included.
