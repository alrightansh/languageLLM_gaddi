// Voice: text-to-speech only. Gaddi is read by a Hindi voice via Devanagari (or an English voice from the Roman spelling).

import { toDeva, toRoman } from './translit.js';
import { store } from './store.js';

const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// Natural female voices first. No browser ships a Gaddi voice, so Gaddi is read in Devanagari
// by the warmest female Hindi voice available.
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
    u.rate = rate || store.get('rate', 0.85);
    u.pitch = 1.08; // a touch brighter and softer than the default
    u.onstart = () => speakingCb && speakingCb(true);
    u.onend = u.onerror = () => { speakingCb && speakingCb(false); resolve(true); };
    synth.speak(u);
  });
}
