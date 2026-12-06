// Synthesized sound for The Last Light of Gullrock: no audio files, everything
// is WebAudio oscillators and filtered noise made on the fly. Ambience follows
// the scene (harbour waves outside, fire crackle in the cottage, wind in the
// lamp room); short effects answer every click, pickup and puzzle step.

let ctx = null;
let master = null;
let ambienceNodes = [];
let muted = false;

export function audioReady() { return ctx !== null; }
export function isMuted() { return muted; }

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06; // brownish noise: surf and wind, not hiss
    data[i] = last * 3.2;
  }
  return buf;
}

function stopAmbience() {
  for (const n of ambienceNodes) { try { n.stop(); } catch { /* already stopped */ } }
  ambienceNodes = [];
}

// scene: 'dock' | 'cottage' | 'lamp' | 'end'
export function setAmbience(scene) {
  if (!ctx) return;
  stopAmbience();
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  if (scene === 'cottage') {
    filter.type = 'lowpass'; filter.frequency.value = 420;
    gain.gain.value = 0.05; lfo.frequency.value = 0.7; lfoGain.gain.value = 0.02;
  } else if (scene === 'lamp') {
    filter.type = 'bandpass'; filter.frequency.value = 640; filter.Q.value = 0.6;
    gain.gain.value = 0.11; lfo.frequency.value = 0.13; lfoGain.gain.value = 0.05;
  } else {
    filter.type = 'lowpass'; filter.frequency.value = 520;
    gain.gain.value = 0.13; lfo.frequency.value = 0.09; lfoGain.gain.value = 0.06;
  }
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
  ambienceNodes = [src, lfo];
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(880, 0.07, 'triangle', 0.08, 660); },
  step() { tone(140 + Math.random() * 40, 0.06, 'sine', 0.035, 90); },
  pickup() { tone(660, 0.12, 'triangle', 0.14); tone(990, 0.18, 'triangle', 0.14, null, 0.09); },
  unlock() { tone(320, 0.09, 'square', 0.06); tone(520, 0.14, 'square', 0.06, null, 0.1); },
  creak() { tone(180, 0.35, 'sawtooth', 0.045, 120); },
  match() { tone(1400, 0.16, 'sawtooth', 0.05, 300); tone(523, 0.3, 'sine', 0.08, null, 0.12); },
  pour() { tone(420, 0.4, 'sine', 0.07, 240); },
  crank() { for (let i = 0; i < 5; i++) tone(240 + i * 30, 0.08, 'square', 0.05, null, i * 0.13); },
  rope() { tone(300, 0.25, 'triangle', 0.09, 180); },
  gull() { tone(1250, 0.22, 'sawtooth', 0.05, 900); tone(1250, 0.18, 'sawtooth', 0.04, 950, 0.28); },
  cat() { tone(720, 0.28, 'sine', 0.1, 980); },
  denied() { tone(220, 0.16, 'triangle', 0.1, 185); },
  beacon() {
    [392, 523, 659, 784].forEach((f, i) => tone(f, 0.7, 'triangle', 0.15, null, i * 0.16));
    tone(1046, 1.4, 'sine', 0.12, null, 0.68);
  },
};
