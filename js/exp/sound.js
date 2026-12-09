// Generative sound: no audio files. Ambient drone pad, warp whoosh, UI blips, chords and a beacon bell.
let ac = null, master = null, padBus = null, sfxBus = null, noiseBuf = null, windGain = null, warpGain = null, warpFilter = null;
let enabled = true, started = false, duck = 1;

export const sound = {
  get on() { return enabled; },
  get ctx() { return ac; },
  // Must be called from a user gesture.
  start(on = true) {
    enabled = on;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      master = ac.createGain(); master.gain.value = 0;
      master.connect(comp).connect(ac.destination);
      padBus = ac.createGain(); padBus.gain.value = 0.55; padBus.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    if (!started) { started = true; ambient(); }
    this.set(on);
  },
  set(on) {
    enabled = on;
    if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(on ? 0.9 * duck : 0, ac.currentTime, 0.4);
  },
  // Quieter while the microphone listens or a voice speaks.
  duck(v) { duck = v; if (ac && enabled) master.gain.setTargetAtTime(0.9 * duck, ac.currentTime, 0.15); },
  warp(v) { if (!ac) return; warpGain.gain.setTargetAtTime(v * 0.5, ac.currentTime, 0.3); warpFilter.frequency.setTargetAtTime(300 + v * 2400, ac.currentTime, 0.4); },
  whoosh(dur = 1.6, up = true) {
    if (!ok()) return;
    const t = ac.currentTime, src = noise(), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(up ? 200 : 3000, t); bp.frequency.exponentialRampToValueAtTime(up ? 3200 : 180, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp).connect(g).connect(sfxBus); src.start(t); src.stop(t + dur + 0.1);
    tone(up ? 70 : 140, dur, { type: 'sawtooth', gain: 0.08, to: up ? 140 : 60, lp: 600 });
  },
  hover() { if (ok()) tone(1400 + Math.random() * 300, 0.06, { gain: 0.04, type: 'sine' }); },
  click() { if (ok()) { tone(880, 0.08, { gain: 0.08, type: 'triangle' }); tone(1320, 0.1, { gain: 0.05, delay: 0.04 }); } },
  ok() { if (ok()) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.6, { gain: 0.09, delay: i * 0.06, type: 'triangle' })); },
  xp() { if (ok()) [783.99, 987.77].forEach((f, i) => tone(f, 0.3, { gain: 0.07, delay: i * 0.08 })); },
  no() { if (ok()) { tone(110, 0.4, { type: 'sawtooth', gain: 0.12, lp: 500, to: 80 }); tone(116, 0.4, { type: 'square', gain: 0.05, lp: 400 }); } },
  beacon() { if (ok()) [1, 2.76, 5.4, 8.93].forEach((m, i) => tone(392 * m, 2.2 - i * 0.4, { gain: 0.1 / (i + 1), type: 'sine' })); },
  type() { if (ok()) tone(2200 + Math.random() * 800, 0.025, { gain: 0.025, type: 'square', lp: 3000 }); },
  launch() { if (ok()) { this.whoosh(2.2, true); [196, 293.66, 392].forEach((f, i) => tone(f, 1.6, { gain: 0.06, delay: 0.3 + i * 0.12, type: 'triangle' })); } },
  finale() { if (ok()) [261.63, 329.63, 392, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, 3, { gain: 0.06, delay: i * 0.18, type: 'triangle' })); },
};

function ok() { return ac && enabled && ac.state === 'running'; }
function noise() { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
function tone(f, dur, { type = 'sine', gain = 0.1, delay = 0, to = null, lp = null } = {}) {
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  let n = o; if (lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; o.connect(f2); n = f2; }
  n.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
}

// A slow, warm drone in A (a nod to the drone under Himalayan folk song) with wind.
function ambient() {
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 2;
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.05; lfoG.gain.value = 260; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
  const g = ac.createGain(); g.gain.value = 0.0; g.gain.setTargetAtTime(0.12, ac.currentTime, 3);
  lp.connect(g).connect(padBus);
  [[55, 'sawtooth', 0.5], [110, 'sawtooth', 0.35], [164.81, 'triangle', 0.3], [220, 'triangle', 0.18], [261.63, 'sine', 0.12], [329.63, 'sine', 0.08]].forEach(([f, type, a], i) => {
    [-6, 6].forEach(det => {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = type; o.frequency.value = f; o.detune.value = det + (i % 2 ? 3 : -3);
      og.gain.value = a * 0.5; o.connect(og).connect(lp); o.start();
    });
  });
  // shimmering upper partial that breathes in and out
  const sh = ac.createOscillator(), shG = ac.createGain(), shL = ac.createOscillator(), shLG = ac.createGain();
  sh.type = 'sine'; sh.frequency.value = 659.25; shG.gain.value = 0; shL.frequency.value = 0.08; shLG.gain.value = 0.02;
  shL.connect(shLG).connect(shG.gain); sh.connect(shG).connect(padBus); sh.start(); shL.start();
  // wind
  const wn = noise(), wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 700; wf.Q.value = 0.6;
  const wl = ac.createOscillator(), wlg = ac.createGain(); wl.frequency.value = 0.07; wlg.gain.value = 400; wl.connect(wlg).connect(wf.frequency); wl.start();
  windGain = ac.createGain(); windGain.gain.value = 0.035; wn.connect(wf).connect(windGain).connect(padBus); wn.start();
  // warp rumble (silent until sound.warp())
  const wr = noise(); warpFilter = ac.createBiquadFilter(); warpFilter.type = 'lowpass'; warpFilter.frequency.value = 300;
  warpGain = ac.createGain(); warpGain.gain.value = 0; wr.connect(warpFilter).connect(warpGain).connect(sfxBus); wr.start();
}
