// Voice. A real Gaddi speaker's recording always comes first:
//   1. recordings made on this device with the Record page (IndexedDB, see rec.js)
//   2. published recordings: audio/manifest.json → audio/w/*.wav
// Only when a word has no recording does a computer voice read it (a Hindi voice reading the Devanagari),
// and the site labels that sound as approximate. No browser ships a Gaddi voice.

import { toDeva, toRoman } from './translit.js';
import { store } from './store.js';
import { localKeys, localClip } from './rec.js';

const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// ── published recordings ──
let PUB = {}, SPEAKER = '';
export async function loadRecordings() {
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
    if (r.ok) { const m = await r.json(); PUB = m.files || {}; SPEAKER = m.speaker || ''; }
  } catch { /* offline or missing: computer voice only */ }
}
export const publishedRecordings = () => PUB;
export const speakerCredit = () => SPEAKER;
export const hasRecording = key => !!PUB[key] || localKeys().has(key);
export const recordingCount = () => new Set([...Object.keys(PUB), ...localKeys()]).size;
export const ttsOn = () => store.get('tts', true);

// Natural female voices first. Gaddi is read in Devanagari by the warmest female Hindi voice available.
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
export const ttsAvailable = () => !!synth;

const slow = () => store.get('rate', 0.85) < 0.8;
let audio = null, audioUrl = null;
export function stopSpeaking() {
  synth?.cancel();
  if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
  if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
}
function playSrc(src, isBlob) {
  stopSpeaking();
  return new Promise(resolve => {
    const a = new Audio(src);
    audio = a; if (isBlob) audioUrl = src;
    a.playbackRate = slow() ? 0.8 : 1;
    a.onended = a.onerror = () => resolve(true);
    a.play().catch(() => resolve(false));
  });
}

// Speak a Gaddi word or sentence (plain IPA). Resolves when the sound ends.
export async function speakGaddi(key) {
  if (localKeys().has(key)) {
    const blob = await localClip(key);
    if (blob) return playSrc(URL.createObjectURL(blob), true);
  }
  if (PUB[key]) return playSrc('audio/' + PUB[key], false);
  if (!synth || !ttsOn()) return false;
  const hiVoice = pickVoice('hi');
  const text = hiVoice ? toDeva(key) : toRoman(key).replace(/ⁿ/g, 'n');
  return speakRaw(text, hiVoice || pickVoice('en'), hiVoice ? 'hi-IN' : 'en-IN');
}

function speakRaw(text, voice, lang) {
  stopSpeaking();
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : lang;
    u.rate = store.get('rate', 0.85);
    u.pitch = 1.08; // a touch brighter and softer than the default
    // Some browsers never fire onend; never let "Play the lesson" get stuck waiting.
    const t = setTimeout(() => resolve(true), 1500 + text.length * 160);
    u.onend = u.onerror = () => { clearTimeout(t); resolve(true); };
    synth.speak(u);
  });
}
