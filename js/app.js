// Gaddiverse: plain, step-by-step Gaddi lessons. Hash routes, one view at a time, no build step.
import { UNITS, STEPS, stepById } from './course.js';
import { LEXICON, CATEGORIES, PRONOUNS } from './data/lexicon.js';
import { SENTENCES, plain } from './data/sentences.js';
import { CARDINALS, ORDINALS, BIG, smallHindi, hindiDigit } from './data/numbers.js';
import { TIERS, LESSONS, lessonById } from './data/lessons.js';
import { translate, lookup } from './translate.js';
import { store } from './store.js';
import { pickVoice, ttsAvailable } from './speech.js';
import { $, $$, esc, shuffle, sample, gw, gi, richG, say, sayBtn, deva, rom, sentenceCard, installSay, paintBars, runQuiz } from './ui.js';

const app = $('#app');
const LEX = new Map(LEXICON.map(e => [e.g, e]));
const SENT = Object.fromEntries(SENTENCES.map(s => [s.n, s]));

// ── progress ──
const doneMap = () => store.get('done', {});
const isDone = id => doneMap()[id] != null;
const markDone = (id, pct) => store.update('done', d => ({ ...d, [id]: Math.max(pct, d[id] || 0) }), {});
const nextStep = () => STEPS.find(s => !isDone(s.id)) || null;

// ── numbers in English ──
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ord = n => n + ([11, 12, 13].includes(n % 100) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th');
const enNum = n => n === 100 ? 'one hundred' : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');

// A lesson's items as flashcards.
function stepItems(st) {
  if (st.nums) return st.nums.map(n => { const c = CARDINALS[n - 1]; return { ipa: c.g, pic: String(n), num: true, en: `${n} · ${enNum(n)}`, hi: smallHindi(n) === hindiDigit(n) ? hindiDigit(n) : `${smallHindi(n)} · ${hindiDigit(n)}` }; });
  return (st.words || []).map(([g, pic, en, hi]) => { const e = LEX.get(g); return { ipa: g, pic, en: en || e.en, hi: hi || e.hi, note: e.note }; });
}

// ── router ──
const ROUTES = [
  [/^$/, homeView, 'lessons'],
  [/^lesson\/([\w-]+)$/, lessonView, 'lessons'],
  [/^words$/, wordsView, 'words'],
  [/^phrases$/, phrasesView, 'phrases'],
  [/^numbers$/, numbersView, 'numbers'],
  [/^grammar$/, grammarView, 'grammar'],
  [/^grammar\/([\w-]+)$/, grammarLessonView, 'grammar'],
  [/^translate$/, translateView, 'translate'],
  [/^about$/, aboutView, 'about'],
  [/^more$/, moreView, 'more'],
];
function route() {
  const path = location.hash.replace(/^#\/?/, '');
  const hit = ROUTES.find(([re]) => re.test(path)) || ROUTES[0];
  const m = path.match(hit[0]) || [];
  window.speechSynthesis?.cancel();
  const page = hit[2], tab = ['grammar', 'translate', 'about', 'more'].includes(page) ? 'more' : page;
  document.body.dataset.page = page;
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === page));
  $$('[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  app.innerHTML = '';
  hit[1](app, m[1]);
  paintBars(app);
  window.scrollTo(0, 0);
  const h1 = $('h1', app);
  document.title = (h1 && path ? h1.textContent.trim() + ' · ' : '') + 'Gaddiverse · Learn Gaddi';
  app.focus({ preventScroll: true });
}

// ═════════ Home: the lesson path ═════════
function homeView(el) {
  const d = doneMap(), n = STEPS.filter(s => d[s.id] != null).length, nx = nextStep();
  el.innerHTML = `<section class="hero">
      <p class="eyebrow">Learn Gaddi · गद्दी सीखें</p>
      <h1>Learn Gaddi, one small step at a time.</h1>
      <p class="lead">Gaddi is the language of the Gaddi shepherds of Himachal Pradesh, and fewer people speak it every year.
      Learn it the way children learn a language: look at the picture, listen, say it out loud, then check yourself.</p>
      <div class="hero-cta">
        ${nx ? `<a class="btn primary big" href="#/lesson/${nx.id}">${n ? 'Continue' : 'Start'}: Lesson ${STEPS.indexOf(nx) + 1} · ${esc(nx.title)} ›</a>` : '<a class="btn primary big" href="#/phrases">You finished every lesson! Keep reading phrases ›</a>'}
      </div>
      <div class="progress"><div class="bar"><i data-w="${Math.round((n / STEPS.length) * 100)}"></i></div><span>${n} of ${STEPS.length} lessons done</span></div>
    </section>
    <ol class="how" aria-label="How each lesson works">
      <li><b>👀 Look</b><span>A picture and the Gaddi word.</span></li>
      <li><b>👂 Listen</b><span>Tap 🔊 to hear it.</span></li>
      <li><b>🗣️ Say it</b><span>Say it out loud yourself.</span></li>
      <li><b>✅ Check</b><span>A few easy questions.</span></li>
    </ol>
    ${UNITS.map(u => `<section class="unit u${u.id}">
      <div class="unit-head"><span class="unit-no">Unit ${u.id}</span><div><h2>${esc(u.title)}</h2><p>${esc(u.blurb)}</p></div></div>
      <ol class="steps">${STEPS.filter(s => s.unit === u.id).map(s => { const i = STEPS.indexOf(s) + 1, ok = d[s.id] != null;
        return `<li><a class="step ${ok ? 'done' : ''} ${nx === s ? 'next' : ''}" href="#/lesson/${s.id}">
          <span class="step-ic" aria-hidden="true">${s.icon}</span><span class="step-t"><small>Lesson ${i}</small>${esc(s.title)}</span>
          <span class="step-st">${ok ? '✓<span class="sr"> done</span>' : nx === s ? 'Next' : ''}</span></a></li>`; }).join('')}</ol>
    </section>`).join('')}
    <section class="more-links">
      <h2>Want more?</h2>
      <div class="cards">
        <a href="#/words"><b>📖 Words</b><span>Every Gaddi word in this app, with search.</span></a>
        <a href="#/phrases"><b>💬 Phrases</b><span>Real sentences for everyday life.</span></a>
        <a href="#/numbers"><b>🔢 Numbers</b><span>Count from 1 to 100 and beyond.</span></a>
        <a href="#/grammar"><b>📘 Grammar guide</b><span>How Gaddi works, explained in detail.</span></a>
        <a href="#/translate"><b>🔁 Translate</b><span>From English, Hindi or Pahadi to Gaddi.</span></a>
      </div>
    </section>`;
}

// ═════════ Lesson: learn → read → check ═════════
function lessonView(el, id) {
  const st = stepById(id);
  if (!st) { el.innerHTML = `<section class="page"><h1>Lesson not found</h1><a class="btn" href="#/">Back to lessons</a></section>`; return; }
  const no = STEPS.indexOf(st) + 1, unit = UNITS.find(u => u.id === st.unit), nxt = STEPS[no];
  const items = stepItems(st), sents = (st.sents || []).map(n => SENT[n]).filter(Boolean);
  const phases = [items.length && ['learn', 'Learn'], sents.length && ['read', 'Read'], ['check', 'Check']].filter(Boolean);
  let phase = phases[0][0], card = 0;
  const noun = st.nums ? 'Number' : 'Word';

  el.innerHTML = `<section class="page lesson u${st.unit}">
    <a class="back" href="#/">‹ All lessons</a>
    <header class="lesson-head"><span class="lesson-ic" aria-hidden="true">${st.icon}</span>
      <div><p class="eyebrow">Lesson ${no} of ${STEPS.length} · Unit ${unit.id}: ${esc(unit.title)}</p><h1>${esc(st.title)}</h1><p class="lead">${esc(st.intro)}</p></div></header>
    <nav class="phases" aria-label="Lesson parts">${phases.map(([k, t], i) => `<button data-ph="${k}"><span>${i + 1}</span>${t}</button>`).join('')}</nav>
    <div id="lb"></div>
    ${st.tip ? `<aside class="tip"><b>💡 Good to know</b><p>${richG(st.tip)}</p></aside>` : ''}
  </section>`;
  const lb = $('#lb', el);
  const go = p => { phase = p; draw(); $('.phases', el).scrollIntoView({ block: 'start' }); };
  $$('[data-ph]', el).forEach(b => b.onclick = () => go(b.dataset.ph));

  const draw = () => {
    $$('[data-ph]', el).forEach(b => b.classList.toggle('on', b.dataset.ph === phase));
    if (phase === 'learn') drawLearn();
    else if (phase === 'read') drawRead();
    else drawCheck();
    paintBars(lb);
  };
  const after = p => phases[phases.findIndex(x => x[0] === p) + 1];

  function drawLearn() {
    const it = items[card], last = card === items.length - 1, nx = after('learn');
    lb.innerHTML = `<div class="flash">
      <p class="flash-count">${noun} ${card + 1} of ${items.length}</p>
      <div class="flash-card">
        <div class="pic ${it.num ? 'num' : ''}" aria-hidden="true">${esc(it.pic)}</div>
        ${gw(it.ipa, { size: 'xl', btn: false })}
        ${sayBtn(it.ipa, 'big')}
        <p class="mean"><b>${esc(it.en)}</b><span lang="hi">${esc(it.hi)}</span></p>
      </div>
      <div class="flash-nav">
        <button class="btn" id="prev" ${card ? '' : 'disabled'}>‹ Back</button>
        <button class="btn primary" id="next">${last ? `${nx[1] === 'Read' ? 'Now read sentences' : 'Check yourself'} ›` : `Next ${noun.toLowerCase()} ›`}</button>
      </div>
      <div class="dots" aria-hidden="true">${items.map((_, i) => `<i class="${i === card ? 'on' : i < card ? 'seen' : ''}"></i>`).join('')}</div>
      <details class="all-words"><summary>See all ${items.length} ${noun.toLowerCase()}s</summary>
        <ul class="wlist">${items.map(x => `<li><span class="wl-pic" aria-hidden="true">${esc(x.pic)}</span>${gw(x.ipa)}<span class="wl-m"><b>${esc(x.en)}</b><span lang="hi">${esc(x.hi)}</span></span></li>`).join('')}</ul></details>
    </div>`;
    $('#prev', lb).onclick = () => { card--; drawLearn(); autoSay(); };
    $('#next', lb).onclick = () => { if (last) go(nx[0]); else { card++; drawLearn(); autoSay(); } };
  }
  const autoSay = () => { if (store.get('autoplay', true)) say(items[card].ipa); };

  function drawRead() {
    lb.innerHTML = `<div class="read"><h2>Read and listen</h2><p class="muted">Tap 🔊 to hear each sentence, then say it yourself. These are real sentences from Gaddi speakers.</p>
      ${sents.map(s => sentenceCard(s)).join('')}
      <div class="row end"><button class="btn primary" id="toCheck">Check yourself ›</button></div></div>`;
    $('#toCheck', lb).onclick = () => go('check');
  }

  function drawCheck() {
    lb.innerHTML = `<div class="quiz" id="qbox"></div>`;
    const qs = makeQuiz(items, sents);
    runQuiz($('#qbox', lb), qs, { onDone: (score, total) => {
      const pct = Math.round((score / total) * 100), pass = pct >= 60;
      if (pass) markDone(st.id, pct);
      $('#qbox', lb).innerHTML = `<div class="finish">
        <div class="finish-ic" aria-hidden="true">${pass ? '🌟' : '🌱'}</div>
        <h2>${pass ? 'Well done! Lesson complete.' : 'Good try! Practise a little more.'}</h2>
        <p class="score">${score} of ${total} right</p>
        <p class="muted">${pass ? 'This lesson now has a tick on your lesson list.' : 'Go back over the words, then try the questions again. You need 6 out of 10 to finish the lesson.'}</p>
        <div class="row center">
          <button class="btn" id="again">Try the questions again</button>
          ${phases[0][0] === 'learn' ? '<button class="btn" id="review">Look at the words again</button>' : ''}
          ${nxt ? `<a class="btn primary" href="#/lesson/${nxt.id}">Next lesson: ${esc(nxt.title)} ›</a>` : '<a class="btn primary" href="#/phrases">Keep going with Phrases ›</a>'}
        </div></div>`;
      $('#again', lb).onclick = () => drawCheck();
      const r = $('#review', lb); if (r) r.onclick = () => { card = 0; go('learn'); };
    } });
  }
  draw();
}

// Questions for a lesson: meaning, listening and "how do you say" for words; meaning and listening for sentences.
function makeQuiz(items, sents) {
  const qs = [];
  const optsFrom = (target, pool, fmt, same = (a, b) => a.en === b.en) => {
    const others = sample(pool.filter(x => x !== target && !same(x, target)), 3);
    return shuffle([target, ...others]).map(x => ({ html: fmt(x), ok: x === target }));
  };
  const word = x => `<span class="o-d" lang="hi">${esc(deva(x.ipa))}</span><span class="o-r">${esc(rom(x.ipa))}</span>`;
  const meaning = x => `<span class="o-pic" aria-hidden="true">${esc(x.pic)}</span><span class="o-en">${esc(x.en)}</span>`;
  if (items.length >= 4) {
    const targets = sample(items, Math.min(items.length, sents.length ? 7 : 8));
    targets.forEach((t, i) => {
      const kind = ['meaning', 'listen', 'say'][i % 3];
      if (kind === 'meaning') qs.push({ prompt: `<p>What does this word mean?</p><div class="q-word">${gw(t.ipa, { size: 'lg' })}</div>`, options: optsFrom(t, items, meaning) });
      if (kind === 'listen') qs.push({ prompt: '<p>Listen. Which word do you hear?</p>', say: t.ipa, options: optsFrom(t, items, word), explain: `${esc(t.pic)} ${esc(t.en)}` });
      if (kind === 'say') qs.push({ prompt: `<p>How do you say this in Gaddi?</p><div class="q-big"><span aria-hidden="true">${esc(t.pic)}</span> ${esc(t.en)}</div>`, options: optsFrom(t, items, word), explain: `Say it out loud: ${gi(t.ipa)}` });
    });
  }
  if (sents.length) {
    const pool = sents.length >= 4 ? sents : [...sents, ...sample(SENTENCES.filter(s => !sents.includes(s) && s.g.split(' ').length <= 6), 4 - sents.length)];
    const sTargets = items.length >= 4 ? sample(sents, Math.min(3, sents.length)) : shuffle(sents);
    sTargets.forEach((s, i) => {
      const fmtEn = x => `<span class="o-en">${esc(x.en)}</span>`;
      const fmtG = x => `<span class="o-d" lang="hi">${esc(deva(x.g))}</span><span class="o-r">${esc(rom(x.g))}</span>`;
      const same = (a, b) => a.en === b.en;
      if (i % 2 === 0) qs.push({ prompt: `<p>What does this sentence mean?</p><div class="q-word">${gw(s.g, { size: 'lg' })}</div>`, options: optsFrom(s, pool, fmtEn, same) });
      else qs.push({ prompt: `<p>Listen. Which sentence do you hear?</p><p class="muted">It means: “${esc(s.en)}”</p>`, say: plain(s.g), options: optsFrom(s, pool, fmtG, same) });
    });
  }
  return qs;
}

// ═════════ Words ═════════
const CAT_ORDER = ['people', 'body', 'animals', 'food', 'home', 'nature', 'place', 'time', 'quality', 'feeling', 'action', 'pronoun', 'question', 'grammar', 'culture', 'number'];
function wordsView(el) {
  let cat = store.get('wordsCat', 'all'), q = '', limit = 60;
  el.innerHTML = `<section class="page">
    <h1>Words</h1>
    <p class="lead">All ${LEXICON.length} Gaddi words in this app. Search in English, Hindi or Gaddi, or pick a topic. Tap 🔊 to hear a word.</p>
    <input class="search" id="q" type="search" placeholder="Search: dog, पानी, ghar…" aria-label="Search words" autocomplete="off">
    <div class="chips" role="tablist">${['all', ...CAT_ORDER.filter(c => CATEGORIES[c])].map(c => `<button class="chip" data-cat="${c}">${c === 'all' ? 'All' : `${CATEGORIES[c].icon} ${esc(CATEGORIES[c].en)}`}</button>`).join('')}</div>
    <p class="muted small" id="count"></p>
    <ul class="wlist big" id="list"></ul>
    <div class="row center"><button class="btn" id="more" hidden>Show more words</button></div>
  </section>`;
  const draw = () => {
    $$('[data-cat]', el).forEach(b => b.classList.toggle('on', b.dataset.cat === cat && !q));
    let list = q ? lookup(q, 80) : LEXICON.filter(e => cat === 'all' || e.cat === cat).slice().sort((a, b) => a.en.localeCompare(b.en));
    $('#count', el).textContent = q ? (list.length ? `${list.length} match${list.length === 1 ? '' : 'es'}` : 'No words found. Try another spelling, or search in English.') : `${list.length} words`;
    $('#list', el).innerHTML = list.slice(0, limit).map(e => `<li><span class="wl-pic" aria-hidden="true">${CATEGORIES[e.cat] ? CATEGORIES[e.cat].icon : '•'}</span>${gw(e.g)}
      <span class="wl-m"><b>${esc(e.en)}</b><span lang="hi">${esc(e.hi)}</span>${e.note ? `<small>${esc(e.note)}</small>` : ''}</span></li>`).join('');
    $('#more', el).hidden = list.length <= limit;
  };
  let t;
  $('#q', el).oninput = e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); limit = 60; draw(); }, 150); };
  $$('[data-cat]', el).forEach(b => b.onclick = () => { cat = b.dataset.cat; store.set('wordsCat', cat); q = ''; $('#q', el).value = ''; limit = 60; draw(); });
  $('#more', el).onclick = () => { limit += 60; draw(); };
  draw();
}

// ═════════ Phrases ═════════
const TOPICS = [
  ['daily', '☀️ Everyday'], ['family', '👪 Family'], ['description', '🎨 Describing'], ['question', '❓ Questions'], ['negation', '🚫 Saying no'],
  ['command', '🙏 Asking someone'], ['feelings', '😊 Feelings'], ['weather', '🌦️ Weather'], ['place', '🗺️ Places'], ['animals', '🐑 Animals'],
  ['past', '⏪ Past'], ['future', '⏩ Future'], ['exclaim', '😮 Wow!'],
];
function phrasesView(el) {
  let topic = store.get('phraseTopic', 'daily');
  el.innerHTML = `<section class="page">
    <h1>Phrases</h1>
    <p class="lead">Real Gaddi sentences, sorted by topic. Listen, read the meaning, and open “Word by word” to see how each sentence is built.</p>
    <div class="chips">${TOPICS.map(([k, t]) => `<button class="chip" data-t="${k}">${t}</button>`).join('')}<button class="chip" data-t="all">All</button></div>
    <div id="plist" class="plist"></div>
    <p class="source">Sentences from <i>A Grammar of Gaddi</i> (Kumari et al., UCL Press 2026, CC BY-NC 4.0). Hindi added for this app.</p>
  </section>`;
  const draw = () => {
    $$('[data-t]', el).forEach(b => b.classList.toggle('on', b.dataset.t === topic));
    const list = SENTENCES.filter(s => topic === 'all' || s.tags.includes(topic)).sort((a, b) => a.g.split(' ').length - b.g.split(' ').length);
    $('#plist', el).innerHTML = list.map(s => sentenceCard(s)).join('');
  };
  $$('[data-t]', el).forEach(b => b.onclick = () => { topic = b.dataset.t; store.set('phraseTopic', topic); draw(); });
  draw();
}

// ═════════ Numbers ═════════
function numbersView(el) {
  el.innerHTML = `<section class="page">
    <h1>Numbers</h1>
    <p class="lead">Tap any number to hear it in Gaddi.</p>
    <div class="numgrid">${CARDINALS.map(c => `<button class="numtile" data-say="${esc(c.g)}" aria-label="${c.n}"><b>${c.n}</b><span lang="hi">${esc(deva(c.g))}</span><small>${esc(rom(c.g))}</small></button>`).join('')}</div>
    <h2>First, second, third…</h2>
    <div class="numgrid">${ORDINALS.map(o => `<button class="numtile" data-say="${esc(o.g)}"><b>${ord(o.n)}</b><span lang="hi">${esc(deva(o.g))}</span><small>${esc(rom(o.g))}</small></button>`).join('')}</div>
    <h2>Big numbers</h2>
    <ul class="wlist big">${BIG.map(b => `<li><span class="wl-pic" aria-hidden="true">🔢</span>${gw(b.g)}<span class="wl-m"><b>${esc(b.en)}</b><span lang="hi">${esc(b.hi)}</span></span></li>`).join('')}</ul>
    <p class="source">Numbers from Appendix III of <i>A Grammar of Gaddi</i> (UCL Press 2026).</p>
  </section>`;
}

// ═════════ Grammar guide (the detailed lessons) ═════════
function grammarView(el) {
  el.innerHTML = `<section class="page">
    <h1>Grammar guide</h1>
    <p class="lead">When you have finished the lessons and want to know <i>why</i> Gaddi works the way it does. These pages go from sounds all the way to advanced grammar. Each one ends with a few questions.</p>
    ${TIERS.map(t => `<section class="tier"><h2>${esc(t.level)}</h2><p class="muted">${esc(t.blurb)}</p>
      <ul class="glist">${LESSONS.filter(l => l.tier === t.id).map(l => `<li><a href="#/grammar/${l.id}"><span aria-hidden="true">${l.icon}</span><span><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span>${isDone('g:' + l.id) ? '<em>✓</em>' : ''}</a></li>`).join('')}</ul></section>`).join('')}
  </section>`;
}
function block(b) {
  if (b.p) return `<p>${richG(b.p)}</p>`;
  if (b.tip) return `<aside class="tip"><p>${richG(b.tip)}</p></aside>`;
  if (b.table) {
    const { head, rows, g = [] } = b.table;
    return `<div class="tablewrap"><table><thead><tr>${head.map(h => `<th>${richG(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td>${g.includes(i) && c && c !== '—' ? c.split(/\s*\/\s*/).map(gi).join(' / ') : richG(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (b.words) return `<ul class="wlist">${b.words.map(w => { const e = LEX.get(w) || (CARDINALS.find(c => c.g === w) && { en: String(CARDINALS.find(c => c.g === w).n), hi: '' }); return `<li>${gw(w)}<span class="wl-m">${e ? `<b>${esc(e.en)}</b><span lang="hi">${esc(e.hi)}</span>` : ''}</span></li>`; }).join('')}</ul>`;
  if (b.ex) return b.ex.map(n => sentenceCard(SENT[n])).join('');
  if (b.pattern) return `<div class="pattern"><p class="pattern-f">${esc(b.pattern.f)}</p>${gw(b.pattern.g, { size: 'lg' })}<p class="muted">${esc(b.pattern.en)}</p></div>`;
  if (b.numbers) { const [a, z] = b.numbers; return `<div class="numgrid">${CARDINALS.filter(c => c.n >= a && c.n <= z).map(c => `<button class="numtile" data-say="${esc(c.g)}"><b>${c.n}</b><span lang="hi">${esc(deva(c.g))}</span><small>${esc(rom(c.g))}</small></button>`).join('')}</div>`; }
  if (b.pronouns) {
    return `<div class="tablewrap"><table><thead><tr><th>Person</th>${PRONOUNS.cases.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${PRONOUNS.rows.concat(PRONOUNS.honorific).map(r => `<tr><td><b>${esc(r.en)}</b>${r.hi ? `<br><span lang="hi">${esc(r.hi)}</span>` : ''}</td>${r.forms.map(f => `<td>${f === '—' ? '—' : f.split(/\s*[,/]\s*/).map(x => { const m = x.match(/^(\S+)(.*)$/); return gi(m[1]) + esc(m[2] || ''); }).join(', ')}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>`;
  }
  return '';
}
function grammarLessonView(el, id) {
  const l = lessonById(id);
  if (!l) { el.innerHTML = `<section class="page"><h1>Page not found</h1><a class="btn" href="#/grammar">Back to the grammar guide</a></section>`; return; }
  const i = LESSONS.indexOf(l), nxt = LESSONS[i + 1], tier = TIERS.find(t => t.id === l.tier);
  el.innerHTML = `<section class="page reading">
    <a class="back" href="#/grammar">‹ Grammar guide</a>
    <p class="eyebrow">${esc(tier.level)} · ${i + 1} of ${LESSONS.length}</p>
    <h1><span aria-hidden="true">${l.icon}</span> ${esc(l.title)}</h1>
    <p class="lead">${esc(l.summary)}</p>
    <div class="prose">${l.blocks.map(block).join('')}</div>
    <div class="quiz" id="gq"><h2>Check yourself</h2><p class="muted">${l.quiz.filter(q => !q.speak).length} questions about this page.</p><button class="btn primary" id="gStart">Start ›</button></div>
    ${nxt ? `<div class="row end"><a class="btn" href="#/grammar/${nxt.id}">Next: ${esc(nxt.title)} ›</a></div>` : ''}
  </section>`;
  const start = () => {
    const qs = l.quiz.filter(q => !q.speak).map(q => {
      if (q.build) { const s = SENT[q.build]; return { prompt: `<p>Put the words in order to say:</p><p class="q-big">“${esc(s.en)}”</p><p class="muted" lang="hi">${esc(s.hi)}</p>`, order: { words: plain(s.g).split(/\s+/) }, explain: sentenceCard(s, { details: false }) }; }
      const opts = q.o.map((o, k) => ({ html: richG(o), ok: k === q.a }));
      if (q.listen) return { prompt: '<p>Listen. What does it mean?</p>', say: q.listen, options: shuffle(opts), explain: `${gi(q.listen)} = ${esc(q.o[q.a])}` };
      return { prompt: `<p>${richG(q.q)}</p>`, options: shuffle(opts), explain: q.why ? richG(q.why) : '' };
    });
    runQuiz($('#gq', el), qs, { onDone: (score, total) => {
      const pct = Math.round((score / total) * 100);
      if (pct >= 60) markDone('g:' + l.id, pct);
      $('#gq', el).innerHTML = `<div class="finish"><div class="finish-ic" aria-hidden="true">${pct >= 60 ? '🌟' : '🌱'}</div><h2>${score} of ${total} right</h2>
        <p class="muted">${pct >= 60 ? 'Well done!' : 'Read the page again and have another go.'}</p>
        <div class="row center"><button class="btn" id="gAgain">Try again</button>${nxt ? `<a class="btn primary" href="#/grammar/${nxt.id}">Next page ›</a>` : ''}</div></div>`;
      $('#gAgain', el).onclick = start;
    } });
  };
  $('#gStart', el).onclick = start;
}

// ═════════ Translate ═════════
const LANGS = [['auto', 'Any language'], ['en', 'English'], ['hi', 'Hindi'], ['pahadi', 'Pahadi'], ['gaddi', 'Gaddi']];
const SAMPLES = ['The water is cold.', 'मेरी माँ खाना बनाती है', 'Children go to school.', 'बच्चा खुश है'];
function translateView(el) {
  let from = store.get('trFrom', 'auto');
  el.innerHTML = `<section class="page">
    <h1>Translate</h1>
    <p class="lead">Type a word or a short sentence in English, Hindi or Pahadi to see it in Gaddi, or type Gaddi to see what it means.</p>
    <div class="seg" role="group" aria-label="Language you type in">${LANGS.map(([k, n]) => `<button data-from="${k}">${n}</button>`).join('')}</div>
    <textarea id="trIn" rows="3" placeholder="Type here…" aria-label="Text to translate"></textarea>
    <div class="chips"><span class="muted small">Try:</span>${SAMPLES.map(s => `<button class="chip" data-sample="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div id="trOut" class="tr-out" aria-live="polite"></div>
    <p class="source">Exact matches come from real sentences in <i>A Grammar of Gaddi</i>. Other sentences are put together from the word list and grammar rules, so treat them as a helpful guess and check with a Gaddi speaker.</p>
  </section>`;
  const inp = $('#trIn', el), out = $('#trOut', el);
  const run = () => {
    $$('[data-from]', el).forEach(b => b.classList.toggle('on', b.dataset.from === from));
    const r = translate(inp.value, from);
    if (!r) { out.innerHTML = ''; return; }
    if (r.lang === 'gaddi') {
      out.innerHTML = `<h2>Meaning</h2><p class="tr-big">${esc(r.en)}</p><p lang="hi">${esc(r.hi)}</p>
        ${r.tokens ? `<div class="wbw-row">${r.tokens.map(t => `<span><b>${esc(t.src)}</b><em>${esc(t.en)}</em></span>`).join('')}</div>` : ''}`;
      return;
    }
    const label = { high: 'A real Gaddi sentence', medium: 'Built from grammar rules', low: 'Word-by-word guess' }[r.confidence];
    out.innerHTML = `<h2>In Gaddi <span class="badge ${r.confidence}">${label}</span></h2>
      <div class="tr-g">${gw(r.plain, { size: 'lg' })}</div>
      ${r.unknown && r.unknown.length ? `<p class="small">Not in the word list yet: ${r.unknown.map(u => `<b>${esc(u)}</b>`).join(', ')}</p>` : ''}
      ${r.matches && r.matches.length && r.method !== 'corpus' ? `<details><summary>Similar real sentences</summary>${r.matches.map(m => sentenceCard(m.s, { details: false })).join('')}</details>` : ''}`;
  };
  let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(run, 250); };
  $$('[data-from]', el).forEach(b => b.onclick = () => { from = b.dataset.from; store.set('trFrom', from); run(); });
  $$('[data-sample]', el).forEach(b => b.onclick = () => { inp.value = b.dataset.sample; run(); });
  run();
}

// ═════════ About and settings ═════════
function aboutView(el) {
  const hiVoice = ttsAvailable() && pickVoice('hi');
  el.innerHTML = `<section class="page reading">
    <h1>About Gaddiverse</h1>
    <p class="lead">A free, simple place to learn Gaddi (गद्दी), the language of the Gaddi people of the Dhauladhar mountains in Himachal Pradesh, India.</p>
    <div class="prose">
      <p>Gaddi is a Western Pahari language, close to Hindi and the other Pahari languages. It is mostly spoken, not written, and many young people now grow up without it. Every person who learns even a few words helps keep it alive.</p>
      <h2>How to learn with this site</h2>
      <ol><li>Do one lesson a day, in order. Each lesson takes about five minutes.</li><li>Always say the words out loud. Speaking is how a language sticks.</li><li>Use the words with family and friends who speak Gaddi, and ask them how they say things. Gaddi changes a little from valley to valley.</li></ol>
      <h2>Where the words come from</h2>
      <p>The words, sentences, numbers and grammar come from <a href="https://doi.org/10.14324/111.9781800089938" rel="noopener">A Grammar of Gaddi</a> by Kumari, Mehta, Nair, Nayak, Roy and Sharma (UCL Press 2026, CC BY-NC 4.0). Hindi meanings and the simple explanations were added for this site.</p>
      <p>The sound is your device’s Hindi voice reading the Gaddi word, so it is close but not perfect. A Gaddi speaker is always the best teacher.</p>
    </div>
    <h2 id="settings">Settings</h2>
    <div class="settings">
      <label class="set"><span><b>Read words out loud automatically</b><small>When you move to the next word card.</small></span><input type="checkbox" id="sAuto" ${store.get('autoplay', true) ? 'checked' : ''}></label>
      <label class="set"><span><b>Slow speech</b><small>Speak words more slowly.</small></span><input type="checkbox" id="sSlow" ${store.get('rate', 0.85) < 0.8 ? 'checked' : ''}></label>
      <label class="set"><span><b>Show phonetic spelling (IPA)</b><small>For linguists. Shows the exact sounds.</small></span><input type="checkbox" id="sIpa" ${store.get('ipa', false) ? 'checked' : ''}></label>
      <div class="set"><span><b>Voice</b><small>${hiVoice ? `Using “${esc(hiVoice.name)}”.` : ttsAvailable() ? 'No Hindi voice found on this device, so words are read with an English voice. Add a Hindi voice in your phone or computer settings for better sound.' : 'This browser cannot speak words aloud.'}</small></span>${sayBtn('pɑɳi')}</div>
      <div class="set"><span><b>Start over</b><small>Clears your ticks and settings on this device.</small></span><button class="btn" id="sReset">Reset progress</button></div>
    </div>
    <p class="source">Your progress is saved only in this browser. Nothing is sent anywhere.</p>
  </section>`;
  $('#sAuto', el).onchange = e => store.set('autoplay', e.target.checked);
  $('#sSlow', el).onchange = e => store.set('rate', e.target.checked ? 0.65 : 0.85);
  $('#sIpa', el).onchange = e => store.set('ipa', e.target.checked);
  $('#sReset', el).onclick = () => { if (confirm('Clear all your progress on this device?')) { store.reset(); route(); } };
}
function moreView(el) {
  el.innerHTML = `<section class="page"><h1>More</h1>
    <div class="cards">
      <a href="#/grammar"><b>📘 Grammar guide</b><span>How Gaddi works, explained in detail.</span></a>
      <a href="#/translate"><b>🔁 Translate</b><span>From English, Hindi or Pahadi to Gaddi.</span></a>
      <a href="#/numbers"><b>🔢 Numbers</b><span>Count from 1 to 100 and beyond.</span></a>
      <a href="#/about"><b>ℹ️ About and settings</b><span>Where the words come from, voice and speed.</span></a>
    </div></section>`;
}

// ── keyboard: arrows move between word cards ──
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowRight') $('#next')?.click();
  if (e.key === 'ArrowLeft') $('#prev')?.click();
});

installSay();
addEventListener('hashchange', route);
route();
