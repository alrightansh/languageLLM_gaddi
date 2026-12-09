// Translate, Sentence Forge and Dictionary views.
import { translate, lookup, detect } from '../translate.js';
import { forge, SUBJECTS, OBJECTS, VERBS, TAMS, ADVERBS, QUESTIONS } from '../forge.js';
import { LEXICON, CATEGORIES } from '../data/lexicon.js';
import { SENTENCES, plain } from '../data/sentences.js';
import { numberToGaddi, ORDINALS, FRACTIONS, hindiDigit } from '../data/numbers.js';
import { G, gi, esc, toast, modal, $, $$ } from '../ui.js';
import { speakGaddi, speakText, listen, sttAvailable } from '../speech.js';
import { ipaKey } from '../translit.js';
import { srs, store } from '../store.js';
import * as ai from '../ai.js';
import { exampleHTML } from './learn.js';

const LANGS = [['auto', 'Auto'], ['en', 'English'], ['hi', 'हिन्दी'], ['pahadi', 'पहाड़ी'], ['gaddi', 'Gaddi → EN/HI']];
const STT_LANG = { en: 'en-IN', hi: 'hi-IN', pahadi: 'hi-IN', gaddi: 'hi-IN', auto: 'hi-IN' };
const SAMPLES = ['मैं कल शहर जाऊँगा', 'Ram is drinking water', 'माँ अब खाना बनाएगी', 'असां पाणी पींदे हन', 'Where did you go?', 'इस लड़के का हाथ ठंडा है', 'She has read this book', 'मत रो'];

// ───────── Translate ─────────
export function translateView(ctx) {
  let from = store.get('trFrom', 'auto');
  setTimeout(() => {
    const inp = $('#trIn');
    const run = () => {
      const r = translate(inp.value, from);
      $('#trOut').innerHTML = r ? resultHTML(r) : '<p class="muted">Type or speak something in English, Hindi or Pahadi.</p>';
      $('#detected').textContent = r && from === 'auto' ? `Detected: ${({ en: 'English', hi: 'Hindi', pahadi: 'Pahadi', gaddi: 'Gaddi' })[r.lang]}` : '';
      const add = $('#addFlock');
      if (add) add.onclick = () => { const ws = (r.ipa || '').split(/\s+/).map(w => w.split('-')[0]).filter(w => LEXICON.some(e => e.g === w)); srs.addMany(ws); toast(`${ws.length} words added to your flock 🐑`, 'good'); };
      const sp = $('#speakOut'); if (sp) sp.onclick = () => speakGaddi(r.plain);
      const ask = $('#askAI'); if (ask) ask.onclick = () => aiTranslate(inp.value, r.lang);
    };
    let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(run, 250); };
    $$('[data-from]').forEach(b => b.onclick = () => { from = b.dataset.from; store.set('trFrom', from); $$('[data-from]').forEach(x => x.classList.toggle('on', x === b)); run(); });
    $$('[data-sample]').forEach(b => b.onclick = () => { inp.value = b.dataset.sample; run(); });
    $('#trMic').onclick = async e => {
      if (!sttAvailable()) return toast('Voice input needs Chrome or Edge.', 'bad');
      const b = e.currentTarget; b.classList.add('on');
      try {
        const lang = from === 'auto' ? (store.get('sttLang', 'hi-IN')) : STT_LANG[from];
        const alts = await listen({ lang, interim: x => { inp.value = x; } });
        if (alts[0]) { inp.value = alts[0]; run(); }
      } catch (err) { toast(err.message, 'bad'); }
      b.classList.remove('on');
    };
    $('#sttLang').onchange = e => store.set('sttLang', e.target.value);
    run();
  });
  return `<section class="view stack">
    <div class="card">
      <h1>Translate</h1>
      <p class="muted">English, Hindi or Pahadi in, Gaddi out (and back). Authentic sentences from the grammar are matched first; otherwise the sentence is rebuilt with Gaddi grammar rules.</p>
      <div class="seg">${LANGS.map(([k, n]) => `<button data-from="${k}" class="${k === from ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div style="margin-top:1rem;position:relative">
        <textarea id="trIn" placeholder="e.g. मेरी माँ खाना बनाती है · We will write a letter tomorrow · तुसां कुथु जांदे?" aria-label="Text to translate"></textarea>
      </div>
      <div class="row" style="margin-top:.6rem">
        <button class="btn rec sm" id="trMic">🎙️ Speak</button>
        <select id="sttLang" style="width:auto" aria-label="Voice input language" title="Voice input language (Auto mode)">
          <option value="hi-IN" ${store.get('sttLang', 'hi-IN') === 'hi-IN' ? 'selected' : ''}>हिन्दी / पहाड़ी</option><option value="en-IN" ${store.get('sttLang') === 'en-IN' ? 'selected' : ''}>English</option></select>
        <span class="muted small" id="detected"></span>
      </div>
      <div class="row" style="margin-top:.8rem"><span class="muted small">Try:</span>${SAMPLES.map(s => `<span class="chip" data-sample="${esc(s)}">${esc(s)}</span>`).join('')}</div>
    </div>
    <div class="card tr-out" id="trOut"></div>
    <div class="card" id="aiOut" hidden></div>
  </section>`;
}

function resultHTML(r) {
  if (r.lang === 'gaddi') {
    return `<div class="row"><h3 style="margin:0">Meaning</h3><span class="badge ${r.method === 'corpus' ? 'high' : 'low'}">${r.method === 'corpus' ? 'from the grammar' : 'word by word'}</span></div>
      <p style="font-size:1.3rem;font-weight:700">${esc(r.en)}</p><p class="deva" style="font-size:1.2rem">${esc(r.hi)}</p>
      ${r.tokens ? `<div class="gloss">${r.tokens.map(t => `<span><b>${esc(t.src)}</b>${esc(t.en)}</span>`).join('')}</div>` : ''}
      ${r.matches && r.matches.length ? `<h3 style="margin-top:1.2rem">Closest authentic sentences</h3>${r.matches.map(m => exampleHTML(m.s)).join('')}` : ''}`;
  }
  const badge = { high: 'Authentic sentence', medium: 'Rule-based', low: 'Rough gloss' }[r.confidence];
  const gloss = Array.isArray(r.gloss) ? r.gloss : null;
  return `<div class="row"><h3 style="margin:0">Gaddi</h3><span class="badge ${r.confidence}">${badge}</span><span class="spacer"></span>
      <button class="btn gold sm" id="speakOut">🔊 Speak</button><button class="btn ghost sm" id="addFlock">🐑 Add words</button>${ai.hasKey() ? '<button class="btn alt sm" id="askAI">🪔 Ask Guru</button>' : ''}</div>
    <div style="margin:.8rem 0 .4rem">${G(r.ipa)}</div>
    ${gloss ? `<div class="gloss">${gloss.map(w => `<span><b>${esc(w.g)}</b><em>${esc(w.gl)}</em></span>`).join('')}</div>` : typeof r.gloss === 'string' ? `<div class="gloss"><span><em>${esc(r.gloss)}</em></span></div>` : ''}
    ${r.back ? `<p class="muted small" style="margin-top:.8rem">Back-translation: “${esc(r.back.en)}” · <span class="deva">${esc(r.back.hi)}</span></p>` : ''}
    ${r.source ? `<p class="muted small">📗 ${esc(r.source.en)} — <i>A Grammar of Gaddi</i> (UCL Press 2026)</p>` : ''}
    ${r.unknown && r.unknown.length ? `<p class="small">Not in the dictionary yet: ${r.unknown.map(u => `<span class="unk">${esc(u)}</span>`).join(', ')} ${ai.hasKey() ? '' : '· add an API key in <a href="#/guru">Guru</a> for AI help'}</p>` : ''}
    ${r.notes && r.notes.length ? `<details ${r.method !== 'corpus' ? 'open' : ''}><summary><b>Why it looks like this</b></summary><ul class="notes">${r.notes.map(n => `<li>${n}</li>`).join('')}</ul></details>` : ''}
    ${r.matches && r.matches.length && r.method !== 'corpus' ? `<details><summary><b>Similar authentic sentences</b></summary>${r.matches.map(m => exampleHTML(m.s)).join('')}</details>` : ''}`;
}

async function aiTranslate(text, lang) {
  const box = $('#aiOut'); box.hidden = false;
  box.innerHTML = `<div class="row"><div class="spinner"></div><span>Guru is thinking about the best Gaddi…</span></div>`;
  try {
    const r = await ai.aiTranslate(text, lang);
    box.innerHTML = `<div class="row"><h3 style="margin:0">🪔 Guru’s translation</h3><span class="badge ${r.confidence === 'attested' ? 'high' : r.confidence === 'rule-based' ? 'medium' : 'low'}">${esc(r.confidence)}</span></div>
      <div style="margin:.8rem 0">${G(r.gaddi_ipa)}</div>
      <div class="gloss">${r.word_gloss.map(w => `<span><b>${esc(w.gaddi)}</b>${esc(w.meaning)}</span>`).join('')}</div>
      <p style="margin-top:.8rem">${esc(r.english)} · <span class="deva">${esc(r.hindi)}</span></p><p class="muted small">${esc(r.notes)}</p>`;
  } catch (e) { box.innerHTML = `<p class="unk">${esc(e.message)}</p>`; }
}

// ───────── Sentence Forge ─────────
export function forgeView(ctx) {
  const st = store.get('forge', { subj: 'ram', gender: 'm', verb: 'eat', obj: 'roti', tam: 'pfv', neg: false, q: 'none', adv: 'none' });
  const sel = (id, list, label, fmt) => `<div><label class="lbl" for="f-${id}">${label}</label><select id="f-${id}" data-k="${id}">${list.map(x => `<option value="${x.id}" ${st[id] === x.id ? 'selected' : ''}>${fmt(x)}</option>`).join('')}</select></div>`;
  setTimeout(() => {
    const draw = () => {
      const r = forge(st);
      const v = VERBS.find(x => x.id === st.verb);
      $('#f-obj').disabled = !v.tr;
      $('#forgeOut').innerHTML = `<div class="ftiles">${r.words.map((w, i) => `<div class="ftile" style="animation-delay:${i * 60}ms">${G(w.g, { sub: false })}<div class="glo">${esc(w.gl)}</div></div>`).join('')}</div>
        ${G(r.ipa, { size: 'lg' })}
        <p style="font-size:1.15rem;margin-top:.8rem"><b>${esc(r.en)}</b><br><span class="deva">${esc(r.hi)}</span></p>
        <div class="row" style="justify-content:center"><button class="btn gold" id="fSay">🔊 Speak</button><button class="btn ghost" id="fRand">🎲 Surprise me</button></div>`;
      $('#forgeNotes').innerHTML = r.notes.map(n => `<li>${n}</li>`).join('');
      $('#fSay').onclick = () => speakGaddi(plain(r.ipa));
      $('#fRand').onclick = () => {
        const pick = a => a[Math.floor(Math.random() * a.length)];
        const v = pick(VERBS), tam = pick(TAMS.filter(t => t.id !== 'imp' || Math.random() < 0.3)).id;
        const adv = tam === 'fut' ? pick(['tomorrow', 'now', 'none']) : ['pfv', 'pluprf'].includes(tam) ? pick(['yesterday', 'none']) : pick(['today', 'now', 'morning', 'night', 'none']);
        Object.assign(st, { subj: pick(SUBJECTS).id, verb: v.id, obj: v.obj && Math.random() < 0.75 ? v.obj : pick(OBJECTS.slice(1, -1)).id, tam, neg: Math.random() < 0.2, q: tam !== 'imp' && Math.random() < 0.3 ? pick(QUESTIONS.slice(1)).id : 'none', adv: tam === 'imp' ? 'none' : adv, gender: Math.random() < 0.5 ? 'm' : 'f' });
        $$('select[data-k]').forEach(s => { s.value = st[s.dataset.k]; }); $('#f-neg').checked = st.neg; $$('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === st.gender));
        store.set('forge', st); draw(); ctx.sfx('ok');
      };
    };
    $$('select[data-k]').forEach(s => s.onchange = () => { st[s.dataset.k] = s.value; store.set('forge', st); draw(); });
    $('#f-neg').onchange = e => { st.neg = e.target.checked; store.set('forge', st); draw(); };
    $$('[data-g]').forEach(b => b.onclick = () => { st.gender = b.dataset.g; $$('[data-g]').forEach(x => x.classList.toggle('on', x === b)); store.set('forge', st); draw(); });
    draw();
  });
  return `<section class="view stack">
    <div class="card">
      <h1>Sentence Forge ⚒️</h1>
      <p class="muted">Pick the pieces and watch Gaddi grammar assemble the sentence: ergative subjects, subject-oblique futures, agreement with the right controller, SOV order. This is where advanced learners play.</p>
      <div class="forge-controls">
        ${sel('subj', SUBJECTS, 'Who', s => `${s.en} · ${s.hi}`)}
        <div><label class="lbl">Speaker gender (I / you / he-she)</label><div class="seg"><button data-g="m" class="${st.gender === 'm' ? 'on' : ''}">♂ masc.</button><button data-g="f" class="${st.gender === 'f' ? 'on' : ''}">♀ fem.</button></div></div>
        ${sel('verb', VERBS, 'Does what', v => `${v.en[0]} · ${v.hi[0]}ना · ${v.g}`)}
        ${sel('obj', OBJECTS, 'To what', o => o.id === 'none' ? '— nothing —' : `${o.en} · ${o.hi} · ${o.g} (${o.num === 'pl' ? 'pl' : o.gen})`)}
        ${sel('tam', TAMS, 'Tense / aspect / mood', t => `${t.en}`)}
        ${sel('adv', ADVERBS, 'When', a => a.id === 'none' ? '—' : `${a.en} · ${a.g}`)}
        ${sel('q', QUESTIONS, 'Sentence type', x => x.en)}
        <div><label class="lbl">Negate</label><label class="toggle"><input type="checkbox" id="f-neg" ${st.neg ? 'checked' : ''}> nɑ / mət</label></div>
      </div>
    </div>
    <div class="card forge-out" id="forgeOut"></div>
    <div class="card"><h3>What the grammar is doing</h3><ul class="notes" id="forgeNotes"></ul>
      <p class="muted small">Rules from <i>A Grammar of Gaddi</i> ch. 3–5. Generated sentences follow those rules; real speech varies (for example the perfective -u/-i alternate freely), so check new combinations with a speaker.</p></div>
  </section>`;
}

// ───────── Dictionary ─────────
export function dictionaryView(ctx) {
  let cat = 'all', q = '';
  setTimeout(() => {
    const draw = () => {
      let list = q ? lookup(q, 80) : LEXICON;
      if (cat !== 'all') list = list.filter(e => e.cat === cat);
      $('#dcount').textContent = `${list.length} words`;
      $('#dgrid').innerHTML = list.slice(0, 240).map(e => `<div class="dcard" data-g="${esc(e.g)}" tabindex="0"><span class="cat">${(CATEGORIES[e.cat] || {}).icon || ''}</span>${G(e.g, { say: false })}<div class="en">${esc(e.en)}</div><div class="hi">${esc(e.hi)}</div></div>`).join('') || '<p class="muted">No match. Try English, Hindi (Devanagari) or Gaddi.</p>';
      $$('.dcard').forEach(c => { c.onclick = () => detail(ctx, c.dataset.g); c.onkeydown = ev => ev.key === 'Enter' && detail(ctx, c.dataset.g); });
    };
    let t; $('#dq').oninput = e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value; draw(); }, 150); };
    $$('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    $('#dmic').onclick = async ev => {
      if (!sttAvailable()) return toast('Voice search needs Chrome or Edge.', 'bad');
      ev.currentTarget.classList.add('on');
      try { const a = await listen({ lang: store.get('sttLang', 'hi-IN') }); if (a[0]) { $('#dq').value = q = a[0]; draw(); } } catch (err) { toast(err.message, 'bad'); }
      ev.currentTarget.classList.remove('on');
    };
    const numIn = $('#numIn');
    const numDraw = () => { const n = +numIn.value; $('#numOut').innerHTML = n >= 1 && n <= 100000 ? `${G(numberToGaddi(n), { size: 'lg' })} <span class="muted">${n} · ${hindiDigit(n)}</span>` : '<span class="muted">1 – 100,000</span>'; };
    numIn.oninput = numDraw; numDraw();
    draw();
  });
  return `<section class="view stack wide">
    <div class="card">
      <div class="row"><h1 style="margin:0">Dictionary</h1><span class="muted" id="dcount"></span></div>
      <div class="row" style="margin:.8rem 0"><input type="search" id="dq" placeholder="Search in English, हिन्दी or Gaddi (paani, पानी, pɑɳi)…" style="flex:1" aria-label="Search the dictionary"><button class="btn rec sm" id="dmic">🎙️</button></div>
      <div class="cats"><span class="chip on" data-cat="all">✨ All</span>${Object.entries(CATEGORIES).map(([k, c]) => `<span class="chip" data-cat="${k}">${c.icon} ${esc(c.en)}</span>`).join('')}</div>
    </div>
    <div class="grid g2">
      <div class="card"><h3>🔢 Number converter</h3><div class="row"><input type="number" id="numIn" value="47" min="1" max="100000" style="width:140px"><div id="numOut"></div></div></div>
      <div class="card"><h3>Ordinals & fractions</h3><div class="row">${ORDINALS.slice(0, 6).map(o => `<span class="chip">${o.n}. ${gi(o.g)}</span>`).join('')}${FRACTIONS.map(f => `<span class="chip">${esc(f.en)} ${gi(f.g)}</span>`).join('')}</div></div>
    </div>
    <div class="card"><div class="dict-grid" id="dgrid"></div></div>
  </section>`;
}

function detail(ctx, g) {
  const e = LEXICON.find(x => x.g === g);
  if (!e) return;
  const key = ipaKey(e.g);
  const ex = SENTENCES.filter(s => plain(s.g).split(/\s+/).some(w => ipaKey(w).startsWith(key) && key.length >= 2)).slice(0, 4);
  const m = modal(`<div class="center" style="padding-top:.6rem">${G(e.g, { size: 'xl' })}</div>
    <h2 class="center" style="margin-top:.6rem">${esc(e.en)}</h2><p class="center deva" style="font-size:1.3rem">${esc(e.hi)}</p>
    <div class="row" style="justify-content:center">${e.pos ? `<span class="badge">${esc(e.pos)}</span>` : ''}${e.gen ? `<span class="badge">${e.gen === 'f' ? 'feminine' : 'masculine'}</span>` : ''}<span class="badge">${esc((CATEGORIES[e.cat] || {}).en || e.cat)}</span><span class="badge" title="Source in A Grammar of Gaddi">📗 ${esc(e.src)}</span></div>
    ${e.note ? `<p class="tip" style="margin-top:1rem">${esc(e.note)}</p>` : ''}
    <div class="row" style="justify-content:center;margin:1rem 0"><button class="btn gold" id="mSay">🔊 Hear</button><button class="btn ghost" id="mSlow">🐢 Slowly</button><button class="btn alt" id="mAdd">🐑 Add to flock</button></div>
    ${ex.length ? `<h3>In sentences</h3>${ex.map(s => exampleHTML(s)).join('')}` : ''}`);
  $('#mSay', m.el).onclick = () => speakGaddi(e.g);
  $('#mSlow', m.el).onclick = () => speakGaddi(e.g, { rate: 0.5 });
  $('#mAdd', m.el).onclick = () => { srs.add(e.g); toast('Added to your flock 🐑', 'good'); };
  speakGaddi(e.g);
}
