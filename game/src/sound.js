// sound.js — tiny WebAudio kitchen sounds: card snaps, chimes, a sad trombone-ish dip.
// No audio files, nothing loads over the network.
let ctx = null;
let enabled = true;

export const soundOn = () => enabled;
export function toggleSound() { enabled = !enabled; return enabled; }

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  deal: () => { tone(520, 0, 0.07, 'triangle', 0.07); tone(660, 0.06, 0.07, 'triangle', 0.07); },
  play: () => tone(340, 0, 0.09, 'triangle', 0.14),
  snap: () => { tone(220, 0, 0.08, 'square', 0.05); tone(440, 0.05, 0.1, 'triangle', 0.12); },
  winTrick: () => { tone(659, 0, 0.14); tone(880, 0.11, 0.2); },
  loseTrick: () => { tone(392, 0, 0.16); tone(311, 0.13, 0.22); },
  illegal: () => tone(160, 0, 0.14, 'square', 0.06),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.3, 'triangle', 0.14)),
  sad: () => [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.1)),
};
