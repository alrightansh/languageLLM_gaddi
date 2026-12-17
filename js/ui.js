// Small shared helpers: DOM, Gaddi word rendering, audio buttons, sentence cards.
import { toDeva, toRoman } from './translit.js';
import { plain } from './data/sentences.js';
import { store } from './store.js';
import { speakGaddi, hasRecording } from './speech.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const showIPA = () => store.get('ipa', false);
export const deva = ipa => toDeva(plain(ipa));
export const rom = ipa => toRoman(plain(ipa));
export const say = ipa => speakGaddi(plain(ipa));

// A speaker button. Any element with data-say plays that Gaddi text (see installSay).
// Green ring = a Gaddi speaker's recording; dashed ring = computer voice (approximate).
export const isRec = ipa => hasRecording(plain(ipa));
export const sayBtn = (ipa, cls = '') => { const r = isRec(ipa);
  return `<button class="say ${r ? 'rec' : 'tts'} ${cls}" data-say="${esc(ipa)}" aria-label="Listen${r ? '' : ' (computer voice)'}" title="${r ? 'Listen: Gaddi speaker' : 'Listen: computer voice, approximate'}">🔊</button>`; };
// One line saying honestly where the sound comes from.
export const voiceNote = ipa => isRec(ipa)
  ? '<p class="voice rec">🎙️ Recorded by a Gaddi speaker</p>'
  : '<p class="voice tts">Computer voice (Hindi), close but not true Gaddi. <a href="#/record">Help record it</a></p>';

// A Gaddi word or sentence: Devanagari, then how to say it in English letters.
export function gw(ipa, { size = '', btn = true } = {}) {
  return `<span class="gw ${size}">${btn ? sayBtn(ipa) : ''}<span class="gw-t"><span class="gw-d" lang="hi">${esc(deva(ipa))}</span>
    <span class="gw-r">${esc(rom(ipa))}${showIPA() ? ` <span class="ipa">/${esc(plain(ipa))}/</span>` : ''}</span></span></span>`;
}
// Inline word inside running text: tap to hear.
export const gi = ipa => `<button class="gi" data-say="${esc(ipa)}" title="Tap to hear"><span lang="hi">${esc(deva(ipa))}</span> <i>${esc(rom(ipa))}</i></button>`;
export const richG = html => String(html).replace(/<g>(.*?)<\/g>/g, (_, x) => gi(x));

export function installSay() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (!b) return;
    e.preventDefault();
    b.classList.add('playing');
    say(b.dataset.say).finally(() => b.classList.remove('playing'));
  });
}

// Plain-language key for the grammar labels shown under "word by word".
export const GLOSS_KEY = 'IND = is / are (a plain statement) · PST = past · FUT = future · PFV = finished action · IPFV = ongoing or usual action · PRF = has done · INF = “to …” form · NEG = not · Q = question · M / F = male / female · PL = many · SG = one · OBL = form used before a little word · ERG = the doer of a finished action · DAT = to, for · GEN = of · IMP = command · CAUS = make someone do · HON = respectful';

export function sentenceCard(s, { details = true } = {}) {
  if (!s) return '';
  const ws = s.g.split(/\s+/), gl = (s.gl || '').split(/\s+/);
  return `<article class="sent">
    ${gw(s.g, { size: 'lg' })}
    <p class="sent-en">${esc(s.en)}</p>
    <p class="sent-hi" lang="hi">${esc(s.hi)}</p>
    ${details && ws.length === gl.length ? `<details class="wbw"><summary>Word by word</summary>
      <div class="wbw-row">${ws.map((w, i) => `<span><b>${esc(rom(w))}</b><em>${esc(gl[i])}</em></span>`).join('')}</div>
      <p class="wbw-key">${GLOSS_KEY}</p></details>` : ''}
  </article>`;
}

// Fill widths for progress bars after render (no inline style attributes: the CSP blocks them).
export function paintBars(root = document) { $$('[data-w]', root).forEach(el => { el.style.width = el.dataset.w + '%'; }); }
