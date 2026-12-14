// Tiny WebAudio voice for Ember Tide: plops, splashes, reel clicks, and a
// soft two-note chime when a fish lands. No audio files, all synthesized.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay, n = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  cast: () => noise(0.28, 0.05),
  plop: () => { tone(320, 0.16, 'sine', 0.14, 90); noise(0.12, 0.07); },
  nibble: () => tone(520, 0.07, 'sine', 0.05, 380),
  bite: () => { tone(880, 0.14, 'triangle', 0.16, 660); noise(0.2, 0.12); },
  reel: () => tone(1400 + Math.random() * 500, 0.03, 'square', 0.018),
  snap: () => { tone(1800, 0.22, 'sawtooth', 0.1, 240); noise(0.15, 0.08); },
  caught: (rarity) => { tone(523, 0.22, 'triangle', 0.13); tone(659, 0.22, 'triangle', 0.13, null, 0.11);
    tone(784, 0.34, 'triangle', 0.15, null, 0.22);
    if (rarity >= 4) tone(1046, 0.5, 'triangle', 0.16, null, 0.36); noise(0.3, 0.06); },
  coin: () => { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.16, 'square', 0.05, null, 0.07); },
  denied: () => tone(196, 0.18, 'triangle', 0.1, 147),
};
