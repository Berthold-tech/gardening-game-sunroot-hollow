// Sunroot Hollow — sound: tiny WebAudio synth, no audio files.
// Everything is generated: a pluck for planting, a splash for watering,
// a coin arpeggio for harvest, a soft chime when a season turns.
let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// Call from the first user gesture so the browser unlocks audio.
export function unlockAudio() {
  audioCtx();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { tone(320, 0.12, 'triangle', 0.18, 0, 520); },
  dig() { noiseBurst(0.08, 0.12, 500); },
  water() { noiseBurst(0.35, 0.2, 1400); tone(700, 0.2, 'sine', 0.05, 0.05, 420); },
  harvest() { tone(880, 0.1, 'sine', 0.2); tone(1318, 0.16, 'sine', 0.2, 0.08); },
  coin() { tone(1046, 0.09, 'square', 0.07); tone(1568, 0.14, 'square', 0.07, 0.07); },
  buy() { tone(660, 0.09, 'triangle', 0.16); tone(990, 0.13, 'triangle', 0.16, 0.07); },
  denied() { tone(180, 0.16, 'sawtooth', 0.1, 0, 120); },
  season() { tone(523, 0.18, 'sine', 0.16); tone(659, 0.18, 'sine', 0.16, 0.12); tone(784, 0.3, 'sine', 0.16, 0.24); },
  rain() { noiseBurst(0.6, 0.12, 900); },
  endDay() { tone(392, 0.14, 'triangle', 0.14); tone(330, 0.2, 'triangle', 0.14, 0.1); },
  gameOver() { tone(392, 0.25, 'triangle', 0.16); tone(311, 0.25, 'triangle', 0.16, 0.2); tone(262, 0.45, 'triangle', 0.16, 0.4); },
};
