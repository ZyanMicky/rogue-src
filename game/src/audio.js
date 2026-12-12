// Tiny WebAudio synth: card snaps, hits, coins and victory chimes. No audio files.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur = 0.12, type = 'triangle', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration only */ }
}
export const sfx = {
  card: () => tone(660, 0.09, 'triangle', 0.1, 220),
  hit: () => tone(160, 0.16, 'sawtooth', 0.14, -90),
  block: () => tone(320, 0.12, 'square', 0.07),
  coin: () => { tone(990, 0.09); setTimeout(() => tone(1320, 0.13), 70); },
  hurt: () => tone(220, 0.2, 'sawtooth', 0.12, -120),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26), i * 150)),
};
