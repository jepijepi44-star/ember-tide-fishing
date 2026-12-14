// Ember Tide's rules: the day clock, casting, the wait, the bite, and the
// fight on the line. Rendering reads this state; input pokes it.
import { SPECIES, SPOTS, RODS, BAITS } from './fish-data.js';

export const W = 1280, H = 720, WATER_Y = 408;
export const DAY_START = 6 * 60, DAY_END = 19 * 60;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newDay(seed = 1) {
  return {
    rng: makeRng(seed), seed,
    phase: 'title',           // title aim cast wait bite reel caught shop log dayend
    clock: DAY_START,         // minutes
    spot: 0, rod: 0, bait: 0,
    ownedRods: [true, false, false], ownedBaits: [true, false, false],
    coins: 0, catches: [], totalValue: 0, biggest: null,
    power: 0, powerDir: 1, angle: 0.72,
    bobber: null, castT: 0, castFrom: null, castTo: null,
    waitT: 0, nibbleT: 0, biteT: 0, hooked: null,
    tension: 0, lineOut: 0, fishStamina: 1, runT: 0, running: false,
    message: '', messageT: 0, splash: [], ripples: [], time: 0,
    lastCatch: null, escaped: 0, snapped: 0,
  };
}

export const hourOf = (g) => g.clock / 60;
export function clockLabel(g) {
  const h = Math.floor(g.clock / 60), m = Math.floor(g.clock % 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}

// Which species can bite here, now, on this bait — weighted by rarity.
export function biteTable(g) {
  const h = hourOf(g), bait = BAITS[g.bait].id;
  return SPECIES.filter(s =>
    s.spots.includes(g.spot) && h >= s.hours[0] && h <= s.hours[1] && s.bait.includes(bait));
}

export function pickSpecies(g) {
  const table = biteTable(g);
  if (!table.length) return null;
  const weights = table.map(s => Math.pow(0.42, s.rarity - 1) * (0.7 + g.castDepth * 0.6 * (s.rarity / 5)));
  let r = g.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < table.length; i++) { r -= weights[i]; if (r <= 0) return table[i]; }
  return table[table.length - 1];
}

export function rollWeight(g, s) {
  const t = Math.pow(g.rng(), 1.6);            // small fish are common
  return +(s.kg[0] + (s.kg[1] - s.kg[0]) * t).toFixed(2);
}

// --- casting -------------------------------------------------------------
export function startAim(g) { g.phase = 'aim'; g.power = 0; g.powerDir = 1; }

export function releaseCast(g) {
  const rod = RODS[g.rod];
  const dist = (240 + g.power * 620) * rod.range;
  g.castFrom = { x: 318, y: 300 };
  g.castTo = { x: Math.min(1220, 330 + dist), y: WATER_Y + 6 };
  g.castDepth = Math.min(1, dist / 900);
  g.castT = 0; g.phase = 'cast';
}

export function landCast(g) {
  g.bobber = { x: g.castTo.x, y: WATER_Y + 4, dip: 0 };
  g.phase = 'wait';
  g.waitT = 1.6 + g.rng() * 4.5;
  g.nibbleT = 0.8 + g.rng() * 2;
  g.hooked = pickSpecies(g);
  splash(g, g.bobber.x, 10);
  g.clock = Math.min(DAY_END, g.clock + 26 + g.rng() * 20);
}

export function splash(g, x, n) {
  for (let i = 0; i < n; i++)
    g.splash.push({ x: x + (g.rng() - 0.5) * 26, y: WATER_Y + 2,
      vx: (g.rng() - 0.5) * 90, vy: -(40 + g.rng() * 130), life: 0.55 + g.rng() * 0.3 });
  g.ripples.push({ x, r: 4, life: 1.6 });
}

// --- the wait and the bite ----------------------------------------------
export function updateWait(g, dt) {
  if (!g.hooked) { g.message = 'Nothing feeds here on this bait… try another spot, bait, or hour.'; return; }
  g.nibbleT -= dt; g.waitT -= dt;
  if (g.nibbleT <= 0 && g.waitT > 0.4) {           // a nibble: dip, but do not strike
    g.bobber.dip = 5; g.nibbleT = 0.9 + g.rng() * 2.2;
    g.ripples.push({ x: g.bobber.x, r: 3, life: 1.1 });
  }
  if (g.waitT <= 0) {
    g.phase = 'bite'; g.biteT = 0.85; g.bobber.dip = 16;
    splash(g, g.bobber.x, 16);
  }
}

export function strike(g) {
  if (g.phase !== 'bite') return false;
  const s = g.hooked;
  g.phase = 'reel';
  g.lineOut = Math.max(0.35, (g.bobber.x - 330) / 900);
  g.tension = 0.35; g.fishStamina = 1;
  g.runT = 0.6 + g.rng() * 1.2; g.running = false;
  g.fightKg = rollWeight(g, s);
  return true;
}

// --- the fight: hold to reel, ease off when it runs ----------------------
export function updateReel(g, dt, holding) {
  const s = g.hooked, rod = RODS[g.rod];
  g.runT -= dt;
  if (g.runT <= 0) {
    g.running = !g.running;
    g.runT = g.running ? 0.7 + g.rng() * 1.1 : 0.9 + g.rng() * 1.6;
  }
  const pull = s.fight * (0.55 + g.fightKg / 14);
  if (holding) {
    g.lineOut -= dt * (0.125 / (0.6 + pull)) * (g.running ? 0.25 : 1);
    g.tension += dt * (g.running ? 1.2 : 0.58) * pull / rod.grip;
    g.fishStamina -= dt * 0.06 * (g.running ? 0.4 : 1);
  } else {
    g.tension -= dt * 0.55;
    if (g.running) g.lineOut += dt * 0.14 * pull;
    g.fishStamina = Math.min(1, g.fishStamina + dt * 0.015);
  }
  g.tension = Math.max(0, g.tension);
  if (g.tension >= 1) { g.snapped++; return endFight(g, 'snap'); }
  if (g.lineOut >= 1.15) { g.escaped++; return endFight(g, 'escape'); }
  if (g.lineOut <= 0.02 || g.fishStamina <= 0) return landFish(g);
  return null;
}

function endFight(g, how) {
  g.phase = 'aim'; g.bobber = null; g.hooked = null; g.power = 0;
  g.message = how === 'snap' ? 'The line snapped! Ease off when it runs.' : 'It shook the hook and was gone…';
  g.messageT = 3;
  if (g.clock >= DAY_END) g.phase = 'dayend';
  return how;
}

export function landFish(g) {
  const s = g.hooked;
  const value = Math.max(1, Math.round(s.price * g.fightKg));
  const c = { species: s, kg: g.fightKg, value, at: clockLabel(g), spot: SPOTS[g.spot].name };
  g.catches.push(c); g.totalValue += value; g.coins += value;
  if (!g.biggest || c.kg > g.biggest.kg) g.biggest = c;
  g.lastCatch = c; g.phase = 'caught'; g.bobber = null;
  splash(g, 360, 22);
  return 'caught';
}

export function afterCatch(g) {
  g.phase = g.clock >= DAY_END ? 'dayend' : 'aim';
  g.power = 0; g.hooked = null;
}

// --- shop -----------------------------------------------------------------
export function buyRod(g, i) {
  if (g.ownedRods[i]) { g.rod = i; return true; }
  if (g.coins < RODS[i].cost) return false;
  g.coins -= RODS[i].cost; g.ownedRods[i] = true; g.rod = i; return true;
}
export function buyBait(g, i) {
  if (g.ownedBaits[i]) { g.bait = i; return true; }
  if (g.coins < BAITS[i].cost) return false;
  g.coins -= BAITS[i].cost; g.ownedBaits[i] = true; g.bait = i; return true;
}

export function tickFx(g, dt) {
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;
  for (const p of g.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; }
  g.splash = g.splash.filter(p => p.life > 0 && p.y < WATER_Y + 26);
  for (const r of g.ripples) { r.r += dt * 46; r.life -= dt; }
  g.ripples = g.ripples.filter(r => r.life > 0);
  if (g.bobber && g.bobber.dip > 0) g.bobber.dip = Math.max(0, g.bobber.dip - dt * 26);
}
