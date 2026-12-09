# Sponsor emblems (sponsors/)

The eleven sponsor brands' emblems, used by the sponsor logos (`spLogoCanvas` in `src/vis/scn.js`): the sponsor cards, the time
slip, the car decals. Drawn in code by `tools/draw-sponsors.js` (shapes written out as SVG paths, rendered with Playwright). No
image generator was used. The brands are fictional.

- Each emblem is the symbol only, on a transparent background, 256 px on the long side, saved as PNG. The brand name is drawn by
  the game in its display font.
- Files are named by the brand id in `SP_BRANDS` (`src/app/career.js`): `heron`, `coldwater`, `ironhorn`, `corvid`, `gopher`,
  `coulee` (Red Butte), `gripline`, `hollow` (Hollow Ridge), `moose` (Static Moose), `wildoat`, `northlight`.
- To change one: edit its drawing in `D` in `tools/draw-sponsors.js`, then run `node tools/draw-sponsors.js` (and
  `--sheet /tmp/s.png` for a preview of all eleven).
- 1.76.168.0 (Kelbo, 9 December 2026): these replaced the first set, which was made with an AI image generator, so the game's
  listing can say its graphics are not AI-made. Wild Oat now gets its name drawn beside it like the others.
