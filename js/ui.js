// Small shared helpers: DOM, Gaddi word rendering, audio buttons and the "check yourself" quiz engine.
import { toDeva, toRoman } from './translit.js';
import { plain } from './data/sentences.js';
import { store } from './store.js';
import { speakGaddi } from './speech.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sample = (a, n) => shuffle(a).slice(0, n);

export const showIPA = () => store.get('ipa', false);
export const deva = ipa => toDeva(plain(ipa));
export const rom = ipa => toRoman(plain(ipa));
export const say = ipa => speakGaddi(plain(ipa));

// A speaker button. Any element with data-say plays that Gaddi text (see installSay).
export const sayBtn = (ipa, cls = '') => `<button class="say ${cls}" data-say="${esc(ipa)}" aria-label="Listen" title="Listen">🔊</button>`;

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

// ── "Check yourself" quiz ──
// Question: { prompt: html, say?: ipa, options?: [{ html, ok }], order?: { words: [ipa…], target: [ipa…] }, explain?: html }
export function runQuiz(box, questions, { onDone, title = 'Check yourself' } = {}) {
  let k = 0, score = 0;
  const next = () => { k++; k < questions.length ? show() : onDone(score, questions.length); if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); };
  const feedback = (ok, explain) => {
    if (ok) score++;
    const fb = $('.q-fb', box);
    fb.innerHTML = `<div class="q-result ${ok ? 'ok' : 'no'}">${ok ? '✅ <b>Yes, that’s right!</b>' : '🌱 <b>Not quite.</b> The right answer is marked in green.'}${explain ? `<div class="q-explain">${explain}</div>` : ''}</div>
      <button class="btn primary" id="qNext">${k + 1 < questions.length ? 'Next question ›' : 'See how you did ›'}</button>`;
    $('#qNext', box).onclick = next;
    $('#qNext', box).focus({ preventScroll: true });
    fb.scrollIntoView({ block: 'nearest' });
  };
  const show = () => {
    const q = questions[k];
    box.innerHTML = `<div class="q-top"><span class="q-title">${title}</span><span class="q-count">Question ${k + 1} of ${questions.length}</span></div>
      <div class="bar"><i data-w="${Math.round((k / questions.length) * 100)}"></i></div>
      <div class="q-prompt">${q.prompt}${q.say ? `<div class="q-say">${sayBtn(q.say, 'big')}</div>` : ''}</div>
      <div class="q-body"></div><div class="q-fb" aria-live="polite"></div>`;
    paintBars(box);
    if (q.say) setTimeout(() => say(q.say), 250);
    const body = $('.q-body', box);
    if (q.options) {
      body.innerHTML = `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${o.html}</button>`).join('')}</div>`;
      $$('.opt', body).forEach(b => b.onclick = () => {
        const o = q.options[+b.dataset.i];
        $$('.opt', body).forEach(x => { x.disabled = true; if (q.options[+x.dataset.i].ok) x.classList.add('ok'); });
        if (!o.ok) b.classList.add('no');
        feedback(o.ok, q.explain);
      });
    } else if (q.order) {
      const pool = shuffle(q.order.words.map((w, i) => ({ w, i })));
      const ans = [];
      const tile = x => `<button class="tile" data-i="${x.i}"><span lang="hi">${esc(deva(x.w))}</span><small>${esc(rom(x.w))}</small></button>`;
      body.innerHTML = `<div class="tiles answer" aria-label="Your sentence"></div><div class="tiles pool"></div><button class="btn primary" id="qCheck" disabled>Check</button>`;
      const draw = () => {
        $('.answer', body).innerHTML = ans.length ? ans.map(tile).join('') : '<span class="tiles-hint">Tap the words below in the right order</span>';
        $('.pool', body).innerHTML = pool.filter(p => !ans.includes(p)).map(tile).join('');
        $('#qCheck', body).disabled = ans.length !== q.order.words.length;
        $$('.pool .tile', body).forEach(t => t.onclick = () => { const p = pool.find(x => x.i === +t.dataset.i); ans.push(p); say(p.w); draw(); });
        $$('.answer .tile', body).forEach(t => t.onclick = () => { ans.splice(ans.findIndex(x => x.i === +t.dataset.i), 1); draw(); });
      };
      draw();
      $('#qCheck', body).onclick = () => {
        const ok = ans.map(x => x.w).join(' ') === q.order.words.join(' ');
        $('#qCheck', body).disabled = true;
        $$('.tile', body).forEach(t => { t.disabled = true; });
        feedback(ok, q.explain);
      };
    }
  };
  show();
}
