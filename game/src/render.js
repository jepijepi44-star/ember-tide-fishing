// Ember Tide's look: a painted dusk lake, a lantern pier, fish you can read
// under the surface, and panels that stay out of the water.
import { W, H, WATER_Y, clockLabel, hourOf } from './world.js';
import { SPOTS, RODS, BAITS } from './fish-data.js';

const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
// Sky keyframes: dawn, morning, afternoon, ember dusk.
const SKY = [
  { h: 6,  top: '#3a4a7a', mid: '#c97b5a', low: '#f2b879', sun: '#ffd9a0', water: '#2e5a72', deep: '#16303f' },
  { h: 10, top: '#4a90c4', mid: '#8fc4e0', low: '#dcefe8', sun: '#fff3c4', water: '#2f7d96', deep: '#17465c' },
  { h: 15, top: '#3d7ab0', mid: '#7fb2d4', low: '#f0dcb0', sun: '#ffe9b0', water: '#2a6d8a', deep: '#143e54' },
  { h: 19, top: '#2c2a55', mid: '#a44a63', low: '#f08a4b', sun: '#ffb066', water: '#3a4a72', deep: '#141c33' },
];
function skyAt(h) {
  let i = 0;
  while (i < SKY.length - 2 && h > SKY[i + 1].h) i++;
  const a = SKY[i], b = SKY[i + 1], t = Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)));
  const out = {};
  for (const k of ['top', 'mid', 'low', 'sun', 'water', 'deep']) out[k] = mix(a[k], b[k], t);
  return out;
}

export function draw(ctx, g) {
  const sky = skyAt(hourOf(g));
  drawSky(ctx, g, sky);
  drawWater(ctx, g, sky);
  drawAmbientFish(ctx, g);
  drawPierAndFisher(ctx, g);
  drawLineAndBobber(ctx, g);
  drawFx(ctx, g);
  drawHud(ctx, g);
  if (g.phase === 'title') drawTitle(ctx, g);
  if (g.phase === 'caught') drawCatchCard(ctx, g);
  if (g.phase === 'shop') drawShop(ctx, g);
  if (g.phase === 'log') drawLog(ctx, g);
  if (g.phase === 'dayend') drawDayEnd(ctx, g);
}

function drawSky(ctx, g, sky) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top); grad.addColorStop(0.62, sky.mid); grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, WATER_Y);
  const t = (hourOf(g) - 6) / 13;
  const sx = lerp(180, 1080, t), sy = WATER_Y - 60 - Math.sin(t * Math.PI) * 240;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  glow.addColorStop(0, sky.sun); glow.addColorStop(0.3, 'rgba(255,210,150,0.35)'); glow.addColorStop(1, 'rgba(255,210,150,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = sky.sun; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  // far hills, then nearer tree line
  hill(ctx, 300, 46, 'rgba(46,52,86,0.75)', 0.9);
  hill(ctx, 348, 34, 'rgba(30,40,66,0.9)', 2.4);
  ctx.fillStyle = 'rgba(18,28,46,0.95)';
  for (let x = 0; x < W; x += 26) {
    const hh = 26 + 18 * Math.abs(Math.sin(x * 0.021 + g.spot * 2));
    ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 13, WATER_Y - hh); ctx.lineTo(x + 26, WATER_Y); ctx.fill();
  }
  // clouds drifting
  ctx.fillStyle = 'rgba(255,240,225,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + g.time * 7) % (W + 260)) - 130, cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.52, 0, 0, 7); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(20,26,44,0.75)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 389 + g.time * 26) % (W + 120)) - 60, by = 84 + i * 26 + Math.sin(g.time * 2 + i) * 5;
    const flap = Math.sin(g.time * 7 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 13, by + flap); ctx.stroke();
  }
}
function hill(ctx, base, amp, color, phase) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 32) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + phase)) - amp * 0.4 * Math.sin(x * 0.011 + phase * 2));
  ctx.lineTo(W, WATER_Y); ctx.fill();
}

function drawWater(ctx, g, sky) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, sky.water); grad.addColorStop(1, sky.deep);
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  const t = (hourOf(g) - 6) / 13, sx = lerp(180, 1080, t);
  ctx.fillStyle = sky.sun;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 6.4, spread = 26 + i * 3.4;
    const x = sx + Math.sin(i * 12.9898) * spread + Math.sin(g.time * 1.7 + i) * 7;
    ctx.globalAlpha = 0.34 * (1 - i / 52);
    ctx.fillRect(x - (10 + i * 0.7), y, 20 + i * 1.4, 2.6);
  }
  ctx.globalAlpha = 1;
  // surface wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = WATER_Y + 5 + row * 13 + Math.sin(x * 0.02 + g.time * (1.4 + row * 0.3)) * 2.2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.5 - row * 0.11; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // light rays under the surface
  ctx.fillStyle = 'rgba(255,236,190,0.07)';
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + Math.sin(g.time * 0.4 + i) * 18;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 52, WATER_Y);
    ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H); ctx.fill();
  }
  // lake bed + reeds by spot
  ctx.fillStyle = 'rgba(10,22,30,0.55)';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - 16 * Math.sin(x * 0.006 + g.spot));
  ctx.lineTo(W, H); ctx.fill();
  if (g.spot === 1) drawReeds(ctx, g, 520, 90); else if (g.spot === 0) drawReeds(ctx, g, 1130, 60);
  if (g.spot === 2) { // channel marker buoy
    ctx.fillStyle = '#c94f35'; ctx.beginPath(); ctx.arc(1010, WATER_Y + 2 + Math.sin(g.time * 1.6) * 3, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2ede2'; ctx.fillRect(997, WATER_Y - 2 + Math.sin(g.time * 1.6) * 3, 26, 6);
  }
}
function drawReeds(ctx, g, x0, span) {
  ctx.strokeStyle = '#2e5a44'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = x0 + (i / 16) * span + Math.sin(i * 7.3) * 9;
    const sway = Math.sin(g.time * 1.3 + i) * 6, top = WATER_Y - 58 - (i % 5) * 13;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 46);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - 20, x + sway, top); ctx.stroke();
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x + sway - 3, top - 16, 6, 20);
  }
}

// Fish shapes: body, tail, fin, stripe, eye — coloured per species.
export function drawFish(ctx, s, x, y, len, dir, wiggle, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const hgt = len * 0.34, bend = Math.sin(wiggle) * len * 0.06;
  ctx.fillStyle = s.fin;                                  // tail
  ctx.beginPath(); ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * 0.85 + bend); ctx.lineTo(-len * 0.6, bend * 0.4);
  ctx.lineTo(-len * 0.68, hgt * 0.85 + bend); ctx.closePath(); ctx.fill();
  ctx.fillStyle = s.body;                                 // body
  ctx.beginPath(); ctx.moveTo(-len * 0.48, bend * 0.5);
  ctx.quadraticCurveTo(-len * 0.1, -hgt, len * 0.34, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.56, 0, len * 0.34, hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.1, hgt, -len * 0.48, bend * 0.5); ctx.fill();
  ctx.fillStyle = s.stripe;                               // lateral stripe
  ctx.beginPath(); ctx.ellipse(-len * 0.02, 0, len * 0.34, hgt * 0.3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = s.fin;                                  // dorsal + pectoral fins
  ctx.beginPath(); ctx.moveTo(-len * 0.16, -hgt * 0.72);
  ctx.quadraticCurveTo(len * 0.05, -hgt * 1.25, len * 0.2, -hgt * 0.6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(len * 0.12, hgt * 0.3);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.95 + bend, -len * 0.12, hgt * 0.55); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14202e';                              // eye
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.18, Math.max(2, len * 0.045), 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.24, Math.max(1, len * 0.018), 0, 7); ctx.fill();
  ctx.restore();
}

function drawAmbientFish(ctx, g) {
  // A few residents drift by so the water reads alive before any cast.
  const seeds = [[0.13, 560, 54], [0.37, 622, 74], [0.61, 540, 46], [0.83, 648, 88], [0.52, 668, 60]];
  const palette = ['#7fb2cc', '#e8843c', '#7fae8e', '#c9a86a', '#8e94b8'];
  seeds.forEach(([off, y, len], i) => {
    const speed = 14 + i * 5, dir = i % 2 ? -1 : 1;
    let x = (off * (W + 240) + g.time * speed * dir) % (W + 240);
    if (x < 0) x += W + 240;
    x -= 120;
    drawFish(ctx, { body: palette[i], fin: palette[i], stripe: 'rgba(255,255,255,0.35)' },
      x, y + Math.sin(g.time * 1.2 + i * 2) * 8, len, dir, g.time * 6 + i * 3, 0.5);
  });
  // The fish that is about to bite circles the bobber.
  if ((g.phase === 'wait' || g.phase === 'bite') && g.hooked && g.bobber) {
    const a = g.time * 1.9, r = g.phase === 'bite' ? 26 : 74 - Math.min(40, g.time % 5 * 8);
    const fx = g.bobber.x + Math.cos(a) * r, fy = WATER_Y + 64 + Math.sin(a * 1.3) * 20;
    drawFish(ctx, g.hooked, fx, fy, 58 + g.hooked.rarity * 9, Math.cos(a) > 0 ? -1 : 1, g.time * 9, 0.92);
  }
  // The hooked fish, fighting at the end of the line.
  if (g.phase === 'reel' && g.hooked) {
    const fx = lerp(400, 1160, g.lineOut), fy = WATER_Y + 58 + Math.sin(g.time * 5.2) * 26;
    const len = 62 + Math.min(120, g.fightKg * 11);
    drawFish(ctx, g.hooked, fx, fy, len, -1, g.time * (g.running ? 17 : 10));
    if (g.running) { ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 7; i++) { ctx.beginPath();
        ctx.arc(fx - 30 - i * 13, fy - 14 + Math.sin(g.time * 9 + i) * 8, 3.4, 0, 7); ctx.fill(); } }
  }
}

function rodTip(g) {
  const bend = g.phase === 'reel' ? g.tension * 46 : g.phase === 'aim' ? g.power * 16 : 6;
  return { x: 318 + 96 - bend * 0.7, y: 252 + bend };
}
function drawPierAndFisher(ctx, g) {
  // pier deck + posts
  ctx.fillStyle = '#5a4230'; ctx.fillRect(0, 372, 356, 18);
  ctx.fillStyle = '#6e5240';
  for (let x = 4; x < 356; x += 44) ctx.fillRect(x, 372, 38, 6);
  ctx.fillStyle = '#463322';
  for (const x of [36, 150, 264, 330]) ctx.fillRect(x, 390, 15, 150);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (const x of [43, 157, 271, 337]) { ctx.beginPath();
    ctx.ellipse(x, WATER_Y + 8, 22 + Math.sin(g.time * 2 + x) * 4, 5, 0, 0, 7); ctx.stroke(); }
  // lantern post (lit as dusk falls)
  ctx.fillStyle = '#3a2c20'; ctx.fillRect(58, 252, 8, 122);
  const lit = hourOf(g) > 16.5 || hourOf(g) < 7;
  if (lit) { const gl = ctx.createRadialGradient(62, 240, 4, 62, 240, 92);
    gl.addColorStop(0, 'rgba(255,190,90,0.85)'); gl.addColorStop(1, 'transparent');
    ctx.fillStyle = gl; ctx.fillRect(-40, 140, 210, 210); }
  ctx.fillStyle = lit ? '#ffcf7d' : '#c9b896';
  ctx.fillRect(50, 226, 24, 30);
  ctx.strokeStyle = '#2c2016'; ctx.lineWidth = 3; ctx.strokeRect(50, 226, 24, 30);
  ctx.beginPath(); ctx.moveTo(44, 226); ctx.lineTo(62, 210); ctx.lineTo(80, 226); ctx.stroke();
  // bucket + tackle box
  ctx.fillStyle = '#7a4a35'; ctx.beginPath();
  ctx.moveTo(120, 372); ctx.lineTo(128, 336); ctx.lineTo(168, 336); ctx.lineTo(176, 372); ctx.fill();
  ctx.fillStyle = '#31556b'; ctx.fillRect(196, 344, 58, 28);
  ctx.fillStyle = '#f0b429'; ctx.fillRect(196, 356, 58, 5);
  // the fisher, silhouette with a warm coat
  const fx = 292, fy = 372, lean = g.phase === 'reel' ? -g.tension * 9 : 0;
  ctx.strokeStyle = '#26303e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, fy - 62); ctx.lineTo(fx - 8, fy); ctx.stroke();        // legs
  ctx.beginPath(); ctx.moveTo(fx + 4, fy - 62); ctx.lineTo(fx + 16, fy); ctx.stroke();
  ctx.strokeStyle = '#b8542e'; ctx.lineWidth = 21;                                       // coat
  ctx.beginPath(); ctx.moveTo(fx, fy - 58); ctx.lineTo(fx + 8 + lean, fy - 118); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(fx + 12 + lean, fy - 134, 14, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#31556b'; ctx.beginPath();                                            // hat
  ctx.ellipse(fx + 12 + lean, fy - 144, 23, 7, -0.12, 0, 7); ctx.fill();
  ctx.fillRect(fx + 1 + lean, fy - 160, 22, 15);
  const tip = rodTip(g), hand = { x: fx + 34 + lean, y: fy - 104 };
  ctx.strokeStyle = '#b8542e'; ctx.lineWidth = 11;                                       // arm
  ctx.beginPath(); ctx.moveTo(fx + 8 + lean, fy - 112); ctx.lineTo(hand.x, hand.y); ctx.stroke();
  ctx.strokeStyle = g.rod === 2 ? '#e08a3c' : g.rod === 1 ? '#8a5a34' : '#a8894f';        // rod, bent by tension
  ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(hand.x - 26, hand.y + 14);
  ctx.quadraticCurveTo(hand.x + 58, hand.y - 44, tip.x, tip.y); ctx.stroke();
}

function drawLineAndBobber(ctx, g) {
  const tip = rodTip(g);
  ctx.strokeStyle = 'rgba(245,248,255,0.85)'; ctx.lineWidth = 1.7;
  if (g.phase === 'cast') {
    const t = g.castT, x = lerp(g.castFrom.x, g.castTo.x, t);
    const y = lerp(g.castFrom.y, g.castTo.y, t) - Math.sin(t * Math.PI) * 190;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 40, x, y); ctx.stroke();
    bobber(ctx, x, y);
  } else if (g.bobber && (g.phase === 'wait' || g.phase === 'bite')) {
    const bob = Math.sin(g.time * 2.6) * 3, by = g.bobber.y + bob + g.bobber.dip;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.max(tip.y, by) + 66, g.bobber.x, by); ctx.stroke();
    bobber(ctx, g.bobber.x, by);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(g.bobber.x, WATER_Y + 7, 20 + Math.sin(g.time * 3) * 5, 5, 0, 0, 7); ctx.stroke();
  } else if (g.phase === 'reel' && g.hooked) {
    const fx = lerp(400, 1160, g.lineOut), fy = WATER_Y + 44 + Math.sin(g.time * 5.2) * 26;
    ctx.strokeStyle = g.tension > 0.78 ? '#ff7a5c' : 'rgba(245,248,255,0.9)';
    ctx.lineWidth = 1.4 + g.tension * 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, lerp(tip.y, fy, 0.4) + (1 - g.tension) * 60, fx - 40, fy); ctx.stroke();
  } else if (g.phase === 'aim') {
    const sway = Math.sin(g.time * 2.2) * 7;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + 16 + sway, tip.y + 92); ctx.stroke();
    bobber(ctx, tip.x + 16 + sway, tip.y + 98);
  }
}
function bobber(ctx, x, y) {
  ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f7f2e6'; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2c2016'; ctx.fillRect(x - 1.5, y - 15, 3, 8);
}

function drawFx(ctx, g) {
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (const p of g.splash) { ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (const r of g.ripples) { ctx.globalAlpha = Math.min(0.7, r.life * 0.5);
    ctx.beginPath(); ctx.ellipse(r.x, WATER_Y + 7, r.r, r.r * 0.22, 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (g.phase === 'bite') {
    ctx.fillStyle = '#ffd23c'; ctx.font = '900 64px Georgia, serif'; ctx.textAlign = 'center';
    const pop = 1 + Math.sin(g.time * 18) * 0.08;
    ctx.save(); ctx.translate(g.bobber.x, WATER_Y - 74); ctx.scale(pop, pop);
    ctx.strokeStyle = '#7a3a10'; ctx.lineWidth = 7; ctx.strokeText('!', 0, 0); ctx.fillText('!', 0, 0);
    ctx.restore();
  }
}

// --- HUD and panels --------------------------------------------------------
function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(16,22,36,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(240,180,90,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size = 20, color = '#f2ead8', align = 'left', weight = '600') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px Georgia, serif`; ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

function drawHud(ctx, g) {
  if (g.phase === 'title') return;
  panel(ctx, 18, 16, 470, 96, 0.78);
  text(ctx, `🕐 ${clockLabel(g)}   ${SPOTS[g.spot].name}`, 38, 50, 25, '#ffd9a0', 'left', '700');
  text(ctx, `🎣 ${g.catches.length} caught   🪙 ${g.coins} coins   day value ${g.totalValue}`, 38, 82, 19);
  text(ctx, `${RODS[g.rod].name} · ${BAITS[g.bait].name}`, 38, 104, 16, '#b9c6d8');
  // day progress arc
  const t = (g.clock - 360) / 780;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(1216, 62, 34, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  ctx.strokeStyle = '#f0a04b';
  ctx.beginPath(); ctx.arc(1216, 62, 34, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * t)); ctx.stroke();
  text(ctx, '☀', 1216, 70, 22, '#ffd9a0', 'center');

  if (g.phase === 'aim') {
    panel(ctx, 430, 636, 420, 58, 0.78);
    text(ctx, 'HOLD Space / mouse to charge — release to cast', 640, 662, 19, '#f2ead8', 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(470, 672, 340, 12);
    ctx.fillStyle = g.power > 0.85 ? '#ff7a5c' : '#f0a04b';
    ctx.fillRect(470, 672, 340 * g.power, 12);
    text(ctx, '1/2/3 spot · Q bait · B shop · L log', 640, 712, 15, '#b9c6d8', 'center');
  }
  if (g.phase === 'wait') text(ctx, '…watch the bobber. Strike only on the big dip!', 640, 676, 21, '#f2ead8', 'center');
  if (g.phase === 'bite') text(ctx, 'STRIKE! Space / click!', 640, 676, 30, '#ffd23c', 'center', '900');
  if (g.phase === 'reel') {
    panel(ctx, 390, 596, 500, 104, 0.82);
    text(ctx, g.running ? 'IT RUNS — ease off!' : 'HOLD to reel it in', 640, 626, 22,
      g.running ? '#ff9a7a' : '#f2ead8', 'center', '800');
    text(ctx, 'line tension', 420, 652, 15, '#b9c6d8');
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(420, 660, 440, 16);
    const grad = ctx.createLinearGradient(420, 0, 860, 0);
    grad.addColorStop(0, '#7fc46a'); grad.addColorStop(0.65, '#f0c04b'); grad.addColorStop(1, '#e23b2e');
    ctx.fillStyle = grad; ctx.fillRect(420, 660, 440 * Math.min(1, g.tension), 16);
    ctx.strokeStyle = '#fff'; ctx.strokeRect(420 + 440 * 0.82, 657, 2, 22);
    text(ctx, `distance ${Math.round(g.lineOut * 60)} m`, 860, 652, 15, '#b9c6d8', 'right');
  }
  if (g.messageT > 0 && g.message)
    text(ctx, g.message, 640, 150, 23, '#ffe1b0', 'center', '700');
}

function drawTitle(ctx, g) {
  panel(ctx, 330, 120, 620, 430, 0.86);
  text(ctx, 'EMBER TIDE', 640, 205, 72, '#ffd9a0', 'center', '900');
  text(ctx, 'one lake, one day, from first light to last', 640, 244, 21, '#b9c6d8', 'center');
  const lines = [
    'Hold & release to cast — farther is deeper, and deeper is rarer.',
    'Nibbles tease; strike only when the bobber plunges.',
    'Reel with a held hand, ease off when the fish runs,',
    'or the line will sing… and snap.',
    'Three spots, three baits, twelve species. Sell the day,',
    'buy a better rod, and mind the clock: dusk is golden.',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 298 + i * 30, 19, '#f2ead8', 'center'));
  text(ctx, 'Click or press Space to start the day', 640, 512, 24, '#ffd23c', 'center', '800');
}

function drawCatchCard(ctx, g) {
  const c = g.lastCatch; if (!c) return;
  panel(ctx, 760, 120, 440, 330, 0.9);
  text(ctx, 'CAUGHT!', 980, 172, 34, '#ffd23c', 'center', '900');
  drawFish(ctx, c.species, 980, 248, 210, 1, g.time * 8);
  text(ctx, c.species.name, 980, 330, 32, '#f2ead8', 'center', '800');
  text(ctx, '★'.repeat(c.species.rarity) + '☆'.repeat(5 - c.species.rarity), 980, 362, 22, '#f0a04b', 'center');
  text(ctx, `${c.kg.toFixed(2)} kg · worth ${c.value} coins`, 980, 396, 21, '#b9c6d8', 'center');
  text(ctx, `${c.at} at ${c.spot} · catch #${g.catches.length}`, 980, 424, 16, '#8fa2ba', 'center');
  text(ctx, 'Space / click to cast again', 980, 480, 18, '#ffd9a0', 'center');
}

function drawShop(ctx, g) {
  panel(ctx, 290, 96, 700, 500, 0.92);
  text(ctx, '🏮 The Lantern Shop', 640, 152, 36, '#ffd9a0', 'center', '900');
  text(ctx, `🪙 ${g.coins} coins — your catch sells as you land it`, 640, 184, 18, '#b9c6d8', 'center');
  text(ctx, 'RODS', 350, 228, 18, '#f0a04b', 'left', '800');
  RODS.forEach((r, i) => {
    const y = 258 + i * 44, owned = g.ownedRods[i];
    text(ctx, `${i + 1}. ${r.name}`, 350, y, 21, g.rod === i ? '#ffd23c' : '#f2ead8');
    text(ctx, owned ? (g.rod === i ? 'in hand' : 'owned') : `${r.cost} coins`, 930, y, 19,
      owned ? '#7fc46a' : g.coins >= r.cost ? '#ffd9a0' : '#8fa2ba', 'right');
    text(ctx, r.blurb, 382, y + 20, 15, '#8fa2ba');
  });
  text(ctx, 'BAITS', 350, 412, 18, '#f0a04b', 'left', '800');
  BAITS.forEach((b, i) => {
    const y = 442 + i * 44, owned = g.ownedBaits[i];
    text(ctx, `${i + 4}. ${b.name}`, 350, y, 21, g.bait === i ? '#ffd23c' : '#f2ead8');
    text(ctx, owned ? (g.bait === i ? 'on the hook' : 'owned') : `${b.cost} coins`, 930, y, 19,
      owned ? '#7fc46a' : g.coins >= b.cost ? '#ffd9a0' : '#8fa2ba', 'right');
    text(ctx, b.blurb, 382, y + 20, 15, '#8fa2ba');
  });
  text(ctx, 'Press 1–6 to buy / equip · B or Esc to close', 640, 578, 17, '#b9c6d8', 'center');
}

function drawLog(ctx, g) {
  panel(ctx, 330, 84, 620, 540, 0.92);
  text(ctx, '📖 Catch Log', 640, 138, 36, '#ffd9a0', 'center', '900');
  if (!g.catches.length) text(ctx, 'Nothing yet. The lake is patient; be patient back.', 640, 220, 19, '#b9c6d8', 'center');
  g.catches.slice(-11).forEach((c, i) => {
    const y = 186 + i * 36;
    drawFish(ctx, c.species, 420, y - 7, 62, 1, i * 2.2);
    text(ctx, c.species.name, 472, y, 19);
    text(ctx, `${c.kg.toFixed(2)} kg`, 700, y, 18, '#b9c6d8');
    text(ctx, `${c.value} 🪙`, 800, y, 18, '#ffd9a0');
    text(ctx, c.at, 890, y, 16, '#8fa2ba', 'right');
  });
  text(ctx, `${g.catches.length} fish · day value ${g.totalValue} coins` +
    (g.biggest ? ` · biggest ${g.biggest.species.name} ${g.biggest.kg.toFixed(2)} kg` : ''),
    640, 592, 18, '#f2ead8', 'center');
  text(ctx, 'L or Esc to close', 640, 618, 15, '#8fa2ba', 'center');
}

function drawDayEnd(ctx, g) {
  panel(ctx, 320, 110, 640, 480, 0.92);
  text(ctx, '🌇 Last Light', 640, 180, 48, '#ffd9a0', 'center', '900');
  text(ctx, 'The lanterns come on. Here is what the day was worth:', 640, 220, 19, '#b9c6d8', 'center');
  const rows = [
    ['Fish caught', `${g.catches.length}`],
    ['Total value', `${g.totalValue} coins`],
    ['Coins in pocket', `${g.coins}`],
    ['Biggest catch', g.biggest ? `${g.biggest.species.name}, ${g.biggest.kg.toFixed(2)} kg` : '—'],
    ['Lines snapped', `${g.snapped}`],
    ['Fish that escaped', `${g.escaped}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 430, 272 + i * 40, 21, '#b9c6d8');
    text(ctx, v, 850, 272 + i * 40, 21, '#f2ead8', 'right', '700');
  });
  const verdict = g.totalValue >= 1800 ? 'A legendary day. The Old King tips his fin.'
    : g.totalValue >= 900 ? 'A fine day on the water.'
    : g.totalValue >= 400 ? 'Supper, and a story or two.'
    : 'The lake kept its secrets today.';
  text(ctx, verdict, 640, 528, 21, '#ffd23c', 'center', '700');
  text(ctx, 'Space / click for a new day', 640, 566, 18, '#b9c6d8', 'center');
}
