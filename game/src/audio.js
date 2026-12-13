// audio.js — tiny WebAudio lagoon: water hush, scent chime, gate snap, coin.
// Everything is synthesized; the game ships no sound files and loads nothing.

let ctx = null;
let master = null;

export function wakeAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  startWaterHush();
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function startWaterHush() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 2.4;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
}

export function scentChime(calm) {
  tone(calm ? 880 : 520, 0.18, "sine", 0.12, calm ? 1320 : 390);
}

export function gateSnap(caught) {
  tone(160, 0.16, "square", 0.16, 70);
  tone(1200, 0.1, "triangle", 0.1, 700);
  if (caught > 0) {
    const notes = [660, 880, 1100, 1320];
    notes.forEach((f, i) => setTimeout(() => tone(f, 0.22, "sine", 0.13), i * 85));
  }
}

export function coinTick() {
  tone(1560, 0.09, "square", 0.05, 1980);
}

export function scatterAlarm() {
  tone(340, 0.22, "sawtooth", 0.05, 210);
}

export function dayBell() {
  tone(523, 0.5, "sine", 0.14);
  setTimeout(() => tone(784, 0.7, "sine", 0.14), 180);
}
