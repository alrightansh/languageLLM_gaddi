// Voice: text-to-speech (Gaddi read through a Hindi voice via Devanagari), speech recognition,
// microphone level analysis, and recording.
import { toDeva, toRoman, devaToRoman, looseKey, similarity } from './translit.js';
import { store } from './store.js';

const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// Female, natural-sounding voices first. No browser ships a Himachali/Pahari voice, so Gaddi is
// read in Devanagari by the warmest female Hindi voice available (Pahari shares Hindi's sound system).
const FEMALE = /swara|kalpana|lekha|neerja|heera|veena|aditi|kajal|ananya|aarti|google (हिन्दी|hindi)|female|zira|samantha|karen|moira|tessa|fiona/i;
const MALE = /madhur|hemant|prabhat|rishi|ravi|arjun|male|david|mark|daniel|alex|fred|aaron/i;
function score(v) {
  let s = 0;
  if (FEMALE.test(v.name)) s += 10;
  if (MALE.test(v.name) && !/female/i.test(v.name)) s -= 20;
  if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 6;
  if (/google/i.test(v.name)) s += 3;
  if (/-IN$/i.test(v.lang)) s += 2;
  return s;
}
export function pickVoice(lang = 'hi') {
  const pref = store.get('voiceName');
  if (pref) { const v = voices.find(v => v.name === pref); if (v) return v; }
  const byLang = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(lang));
  return byLang.sort((a, b) => score(b) - score(a))[0] || null;
}
export const listVoices = () => voices.filter(v => /^(hi|en|pa|ne|mr)/i.test(v.lang));
export const ttsAvailable = () => !!synth;

let speakingCb = null;
export function onSpeaking(cb) { speakingCb = cb; }

// Speak Gaddi IPA. Falls back to the Roman spelling when no Hindi voice is installed.
export function speakGaddi(ipa, { rate } = {}) {
  if (!synth) return Promise.resolve(false);
  const hiVoice = pickVoice('hi');
  const text = hiVoice ? toDeva(ipa) : toRoman(ipa).replace(/ⁿ/g, 'n');
  return speakRaw(text, hiVoice || pickVoice('en'), hiVoice ? 'hi-IN' : 'en-IN', rate);
}

export function speakText(text, lang = 'en-IN', rate) {
  if (!synth) return Promise.resolve(false);
  return speakRaw(text, pickVoice(lang.slice(0, 2)), lang, rate);
}

function speakRaw(text, voice, lang, rate) {
  return new Promise(resolve => {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : lang;
    u.rate = rate || store.get('rate', 0.88);
    u.pitch = store.get('pitch', 1.08); // a touch brighter and softer than the default
    u.onstart = () => speakingCb && speakingCb(true);
    u.onend = u.onerror = () => { speakingCb && speakingCb(false); resolve(true); };
    synth.speak(u);
  });
}

// ── Speech recognition ──
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const sttAvailable = () => !!SR;

export function listen({ lang = 'hi-IN', interim, timeout = 8000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('Speech recognition is not supported in this browser. Try Chrome or Edge.'));
    const rec = new SR();
    rec.lang = lang; rec.interimResults = !!interim; rec.maxAlternatives = 5; rec.continuous = false;
    let done = false;
    const finish = (fn, v) => { if (!done) { done = true; clearTimeout(t); fn(v); } };
    const t = setTimeout(() => { try { rec.stop(); } catch { /* already stopped */ } }, timeout);
    rec.onresult = e => {
      const res = e.results[e.results.length - 1];
      const alts = Array.from(res).map(a => a.transcript.trim());
      if (interim) interim(alts[0], res.isFinal);
      if (res.isFinal) finish(resolve, alts);
    };
    rec.onerror = e => finish(reject, new Error(e.error === 'not-allowed' ? 'Microphone permission was denied.' : `Speech recognition error: ${e.error}`));
    rec.onend = () => finish(resolve, []);
    rec.start();
  });
}

// Compare what the recogniser heard with the target Gaddi word. Returns 0..1.
export function pronunciationScore(targetIpa, heardAlts) {
  const target = looseKey(toRoman(targetIpa));
  let best = 0, bestText = heardAlts[0] || '';
  for (const h of heardAlts) {
    const r = looseKey(/[ऀ-ॿ]/.test(h) ? devaToRoman(h) : h);
    const sc = similarity(target.replace(/ /g, ''), r.replace(/ /g, ''));
    if (sc > best) { best = sc; bestText = h; }
  }
  return { score: best, heard: bestText };
}

// ── Microphone level / spectrum ──
let audioCtx, analyser, micStream, freqData, timeData;
export async function startMic() {
  if (analyser) return analyser;
  micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const src = audioCtx.createMediaStreamSource(micStream);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.75;
  src.connect(analyser);
  freqData = new Uint8Array(analyser.frequencyBinCount);
  timeData = new Uint8Array(analyser.fftSize);
  return analyser;
}
export function stopMic() {
  if (micStream) micStream.getTracks().forEach(t => t.stop());
  if (audioCtx) audioCtx.close();
  analyser = audioCtx = micStream = null;
}
export const micStreamRef = () => micStream;
export function micLevels() {
  if (!analyser) return null;
  analyser.getByteFrequencyData(freqData);
  analyser.getByteTimeDomainData(timeData);
  let sum = 0;
  for (let i = 0; i < timeData.length; i++) { const v = (timeData[i] - 128) / 128; sum += v * v; }
  const rms = Math.sqrt(sum / timeData.length);
  const bands = [0, 0, 0, 0];
  const n = freqData.length;
  for (let i = 0; i < n; i++) bands[Math.min(3, Math.floor((i / n) * 8))] += freqData[i];
  return { rms, bands: bands.map((b, i) => b / ((i === 3 ? n * 5 / 8 : n / 8) * 255)), freq: freqData, time: timeData, pitch: estimatePitch(timeData, audioCtx.sampleRate) };
}

// Autocorrelation pitch estimate on the 8-bit time-domain buffer (good enough for a visual).
function estimatePitch(buf, sr) {
  const n = buf.length; let best = -1, bestCorr = 0;
  for (let lag = Math.floor(sr / 500); lag < Math.floor(sr / 70); lag++) {
    let c = 0;
    for (let i = 0; i < n - lag; i++) c += (buf[i] - 128) * (buf[i + lag] - 128);
    if (c > bestCorr) { bestCorr = c; best = lag; }
  }
  return best > 0 && bestCorr > 2000 ? sr / best : 0;
}

// ── Recording ──
export async function record(ms = 3000) {
  const stream = micStream || await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const stopped = new Promise(r => { rec.onstop = r; });
  rec.start();
  await new Promise(r => setTimeout(r, ms));
  rec.stop();
  await stopped;
  if (!micStream) stream.getTracks().forEach(t => t.stop());
  return new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
}

export function recorder() {
  let rec, chunks = [], stream;
  return {
    async start() {
      stream = micStream || await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(stream); chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.start();
    },
    stop() {
      return new Promise(res => {
        rec.onstop = () => { if (!micStream) stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); };
        rec.stop();
      });
    },
    get active() { return rec && rec.state === 'recording'; },
  };
}
