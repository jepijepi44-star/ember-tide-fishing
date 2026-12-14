# Ember Tide — a dusk fishing day

![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jepijepi44-star/ember-tide-fishing/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jepijepi44-star/ember-tide-fishing/reward.svg)

Entry for the make.fun bounty [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

One lake, one day, from first light to last. Cast far for deep, rare fish;
ignore the nibbles and strike only when the bobber plunges; then play the
tension — hold to reel, ease off when the fish runs, or the line snaps.
Three spots (Lantern Pier, Reed Shallows, The Deep Channel), three baits,
three rods to buy at the Lantern Shop, and twelve original species that
feed at different hours — perch at dawn, koi and moonfish at dusk, and
The Old King in the deep channel at last light.

## Play

Static files, no build step, no network: serve `game/` with any static
server (or run `node serve.ts`) and open it in a desktop browser.

- Hold & release Space / mouse: charge and cast
- Space / click on the plunge: strike
- Hold Space / mouse: reel (ease off while it runs)
- 1/2/3: change spot · Q: change bait · B: shop · L: catch log

## Layout

- `game/index.html` + `game/src/` — the game (`world.js` rules,
  `render.js` the painted lake, `fish-data.js` species/spots/gear,
  `audio.js` synthesized sound, `shots.js` screenshot scenes, `main.js` input)
- `main.ts` + `vendor/makefun-game.ts` — hands the game and screenshots in
  and writes the dossier, as the kit requires
- `screenshots/` — real renders of the game

MIT licensed.
