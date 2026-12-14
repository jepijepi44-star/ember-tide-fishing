// Ember Tide — a dusk fishing day. One lake, three spots, twelve species,
// from first light to last: cast far for rare fish, strike on the plunge,
// and play the tension while it runs. Keyboard and mouse (touch works too).
import { newDay, startAim, releaseCast, landCast, updateWait, strike,
         updateReel, afterCatch, buyRod, buyBait, tickFx, DAY_END } from './world.js';
import { draw } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let g = newDay(Number(params.get('seed')) || (Date.now() % 100000));
if (params.get('shot')) stageShot(g, params.get('shot'));

let holding = false, chargeHeld = false, reelClickT = 0, last = performance.now();

function press() {
  if (g.phase === 'title') { startAim(g); return; }
  if (g.phase === 'aim') chargeHeld = true;
  else if (g.phase === 'bite') { if (strike(g)) sfx.bite(); }
  else if (g.phase === 'wait') { /* striking at a nibble just lifts the bobber */ }
  else if (g.phase === 'reel') holding = true;
  else if (g.phase === 'caught') afterCatch(g);
  else if (g.phase === 'dayend') { const keep = { rod: g.rod, bait: g.bait, coins: g.coins,
    ownedRods: g.ownedRods, ownedBaits: g.ownedBaits };
    g = newDay(g.seed + 1); Object.assign(g, keep); startAim(g); }
}
function release() {
  if (g.phase === 'aim' && chargeHeld) { chargeHeld = false; releaseCast(g); sfx.cast(); }
  holding = false;
}

function key(e) {
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); if (!e.repeat) press(); return; }
  if (g.phase === 'shop') {
    const n = Number(k);
    if (n >= 1 && n <= 3) (buyRod(g, n - 1) ? sfx.coin() : sfx.denied());
    else if (n >= 4 && n <= 6) (buyBait(g, n - 4) ? sfx.coin() : sfx.denied());
    else if (k === 'b' || k === 'escape') g.phase = 'aim';
    return;
  }
  if (g.phase === 'log' && (k === 'l' || k === 'escape')) { g.phase = 'aim'; return; }
  if (g.phase !== 'aim') return;
  if (k >= '1' && k <= '3') { g.spot = Number(k) - 1; g.message = ''; }
  else if (k === 'q') { do g.bait = (g.bait + 1) % 3; while (!g.ownedBaits[g.bait]); }
  else if (k === 'b') g.phase = 'shop';
  else if (k === 'l') g.phase = 'log';
}
addEventListener('keydown', key);
addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
addEventListener('pointerup', release);

function update(dt) {
  tickFx(g, dt);
  if (params.get('shot')) return;               // staged scene holds still
  if (g.phase === 'aim' && chargeHeld) {
    g.power += dt * 0.85 * g.powerDir;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  }
  if (g.phase === 'cast') {
    g.castT += dt * 1.15;
    if (g.castT >= 1) { landCast(g); sfx.plop(); }
  }
  if (g.phase === 'wait') {
    const before = g.bobber ? g.bobber.dip : 0;
    updateWait(g, dt);
    if (g.phase === 'bite') sfx.bite();
    else if (g.bobber && g.bobber.dip > before) sfx.nibble();
    if (!g.hooked && g.clock >= DAY_END) g.phase = 'dayend';
  }
  if (g.phase === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) {                          // too slow: it spits the hook
      g.phase = 'aim'; g.bobber = null; g.hooked = null; g.power = 0;
      g.message = 'Too slow — it felt the hook and left.'; g.messageT = 3;
      if (g.clock >= DAY_END) g.phase = 'dayend';
    }
  }
  if (g.phase === 'reel') {
    if (holding) { reelClickT -= dt; if (reelClickT <= 0) { sfx.reel(); reelClickT = 0.09; } }
    const result = updateReel(g, dt, holding);
    if (result === 'caught') sfx.caught(g.lastCatch.species.rarity);
    else if (result === 'snap') sfx.snap();
    else if (result === 'escape') sfx.denied();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
