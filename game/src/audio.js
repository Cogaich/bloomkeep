// Willowlight Garden — procedural sound only (Web Audio API, no audio files):
// soft plucks for planting, a water shimmer, a harvest chime, a low bee hum
// that follows Bess's mood, and a seasonal pad. Everything is synthesised at
// run time, so the game ships zero sound assets and makes zero requests.

let ctx = null;
let master = null;
let humNodes = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, when) {
  const ac = ensure();
  if (!ac || !master) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq) {
  const ac = ensure();
  if (!ac || !master) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 2400;
  const gain = ac.createGain();
  gain.gain.value = vol || 0.15;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

/** One gentle pluck, pitched by the crop's growth stage.
 * Higher stages pluck higher: the ear learns the garden's progress. */
export function sfxPlant(stage) {
  tone(392 + stage * 40, 0.35, 'triangle', 0.22);
  tone(587 + stage * 40, 0.3, 'sine', 0.1, 0.05);
}

export function sfxWater() {
  noiseBurst(0.5, 0.16, 1800);
  tone(523, 0.25, 'sine', 0.08, 0.1);
}

export function sfxHarvest(golden) {
  tone(659, 0.3, 'triangle', 0.22);
  tone(880, 0.35, 'triangle', 0.2, 0.08);
  if (golden) tone(1318, 0.5, 'sine', 0.18, 0.16);
}

export function sfxCoin() {
  tone(988, 0.18, 'square', 0.08);
  tone(1318, 0.3, 'square', 0.07, 0.07);
}

export function sfxDay() {
  tone(330, 0.4, 'sine', 0.14);
  tone(440, 0.4, 'sine', 0.12, 0.12);
  tone(554, 0.5, 'sine', 0.12, 0.24);
}

export function sfxBee() {
  tone(220, 0.5, 'sawtooth', 0.05);
  tone(330, 0.5, 'sine', 0.06, 0.05);
}

/** Start/stop the low bee hum; its pitch follows Bess's mood. */
export function setHum(on, mood) {
  const ac = ensure();
  if (!ac || !master) return;
  if (!on) {
    if (humNodes) {
      try { humNodes.osc.stop(); } catch { /* already stopped */ }
      humNodes = null;
    }
    return;
  }
  if (humNodes) {
    humNodes.osc.frequency.value = 110 + mood * 0.6;
    return;
  }
  const osc = ac.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = 110 + mood * 0.6;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ac.createGain();
  gain.gain.value = 0.035;
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start();
  humNodes = { osc, gain };
}

export function resumeAudio() {
  const ac = ensure();
  if (ac && ac.state === 'suspended') ac.resume();
}
