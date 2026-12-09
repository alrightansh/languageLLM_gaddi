// Small UI helpers shared by all views.
import { toDeva, toRoman } from './translit.js';
import { plain } from './data/sentences.js';
import { store } from './store.js';
import { speakGaddi } from './speech.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Script preference: which writing of Gaddi is shown big. 'deva' | 'ipa' | 'roman'
export const script = () => store.get('script', 'deva');

// Render a Gaddi word/sentence (IPA in) as a speakable chip with the three scripts.
export function G(ipa, { size = '', sub = true, say = true, cls = '' } = {}) {
  const p = plain(ipa);
  const forms = { deva: toDeva(p), ipa: ipa, roman: toRoman(p) };
  const main = script();
  const others = ['deva', 'ipa', 'roman'].filter(k => k !== main);
  return `<span class="gw ${size} ${cls}" ${say ? `data-say="${esc(p)}" tabindex="0" role="button" aria-label="Play ${esc(forms.roman)}"` : ''}>` +
    `<span class="gw-main ${main}">${esc(forms[main])}</span>` +
    (sub ? `<span class="gw-sub">${others.map(k => `<span class="${k}">${esc(forms[k])}</span>`).join('<i>·</i>')}</span>` : '') +
    `</span>`;
}
// Inline (in running text): main script only, tooltip with others.
export function gi(ipa) {
  const p = plain(ipa);
  const forms = { deva: toDeva(p), ipa, roman: toRoman(p) };
  return `<span class="gi" data-say="${esc(p)}" title="${esc(forms.ipa + ' · ' + forms.deva + ' · ' + forms.roman)}">${esc(forms[script()])}</span>`;
}
// Replace <g>…</g> markers inside lesson HTML.
export const richG = html => html.replace(/<g>(.*?)<\/g>/g, (_, x) => gi(x));

export function toast(msg, kind = '') {
  let box = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.innerHTML = msg;
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3200);
}

export function modal(html, { onClose } = {}) {
  const m = document.createElement('div');
  m.className = 'modal-back';
  m.innerHTML = `<div class="modal card" role="dialog" aria-modal="true"><button class="x" aria-label="Close">✕</button>${html}</div>`;
  const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); onClose && onClose(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) close(); });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  document.body.appendChild(m);
  return { el: m.querySelector('.modal'), close };
}

export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sample = (a, n) => shuffle(a).slice(0, n);

// Global "tap to hear" for every [data-say] element.
export function installSay() {
  const go = el => {
    el.classList.add('saying');
    speakGaddi(el.dataset.say).then(() => el.classList.remove('saying'));
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-say]'); if (el) go(el); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-say]')) { e.preventDefault(); go(e.target); } });
}

// Decorative pattu (Gaddi woollen shawl) band as inline SVG.
export const pattu = (cls = '') => `<div class="pattu ${cls}" aria-hidden="true"></div>`;
