// Staged scenes for screenshots (?shot=cover|bite|catch|shop): real game
// state, posed at the moment that shows the game best. Never used in play.
import { SPECIES } from './fish-data.js';
import { splash } from './world.js';

const byId = (id) => SPECIES.find(s => s.id === id);

export function stageShot(g, name) {
  if (name === 'cover') {
    // Dusk, deep channel, a Copper Salmon running hard against a bent rod.
    g.clock = 18 * 60 + 24; g.spot = 2; g.rod = 1; g.bait = 2; g.coins = 214;
    g.catches = fakeCatches(); g.totalValue = 386;
    g.phase = 'reel'; g.hooked = byId('salmon'); g.fightKg = 4.6;
    g.lineOut = 0.62; g.tension = 0.71; g.running = true; g.time = 7.3;
    splash(g, 880, 14);
  } else if (name === 'bite') {
    // Morning at the pier: bobber plunging, Ember Perch on it, "!" up.
    g.clock = 8 * 60 + 10; g.spot = 0; g.coins = 48;
    g.catches = fakeCatches().slice(0, 2); g.totalValue = 63;
    g.phase = 'bite'; g.hooked = byId('perch'); g.biteT = 0.7; g.time = 4.1;
    g.bobber = { x: 872, y: 412, dip: 15 };
    splash(g, 872, 18);
  } else if (name === 'catch') {
    // The Lantern Koi card over a golden evening, log numbers in the HUD.
    g.clock = 18 * 60 + 41; g.spot = 0; g.bait = 1; g.coins = 327;
    g.catches = fakeCatches(); g.totalValue = 512;
    g.phase = 'caught'; g.time = 9.6;
    g.lastCatch = { species: byId('koi'), kg: 2.31, value: 139, at: '18:41', spot: 'Lantern Pier' };
    g.catches.push(g.lastCatch);
    splash(g, 360, 16);
  } else if (name === 'shop') {
    // Mid-afternoon shop: rods, baits, and the coins to dream with.
    g.clock = 15 * 60 + 5; g.spot = 1; g.coins = 640;
    g.catches = fakeCatches().slice(0, 4); g.totalValue = 294;
    g.ownedBaits = [true, true, false]; g.bait = 1;
    g.phase = 'shop'; g.time = 5.8;
  }
  return g;
}

function fakeCatches() {
  return [
    { species: byId('perch'), kg: 0.62, value: 9, at: '6:48', spot: 'Lantern Pier' },
    { species: byId('trout'), kg: 1.44, value: 37, at: '8:02', spot: 'Reed Shallows' },
    { species: byId('pike'), kg: 2.87, value: 98, at: '11:20', spot: 'Reed Shallows' },
    { species: byId('bream'), kg: 1.12, value: 20, at: '16:05', spot: 'Lantern Pier' },
    { species: byId('catfish'), kg: 2.4, value: 38, at: '17:12', spot: 'The Deep Channel' },
  ];
}
