# Series banners (banners/)

One banner per team series (27), used across the top of team offers and season cards (`pcBan` in `src/app/team.js`) and on the
Events landing cards (`EV_BANNER` in `src/app/evhub.js`). Captured by Longlight Interactive from the game's own 3D event scenes
(Ultra graphics, the series' class set up in the Test cell, a frame picked from a run). No image generator was used.

- Files are named by the series key in `PC_EVENTS` (`src/app/team.js` and `team-pull.js`, `team-bog.js`, `team-hill.js`,
  `team-boat.js`), e.g. `street.webp` is Street drags and `btfh.webp` is Top Fuel Hydro.
- Each frame was cropped to 3:1, scaled to 960×320, toned down so the game's text reads over it (colour 0.45, brightness
  0.62, contrast 1.05, as Kelbo asked for the first set) and saved as WebP (quality 72).
- 1.76.168.0 (Kelbo, 9 December 2026): these replaced the first set, which was made with an AI image generator, so the game's
  listing can say its graphics are not AI-made.
