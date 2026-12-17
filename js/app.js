// Gaddiverse: plain, step-by-step Gaddi lessons. Hash routes, one view at a time, no build step.
import { UNITS, STEPS, stepById } from './course.js';
import { LEXICON, CATEGORIES, PRONOUNS } from './data/lexicon.js';
import { SENTENCES, plain } from './data/sentences.js';
import { CARDINALS, ORDINALS, BIG, smallHindi, hindiDigit } from './data/numbers.js';
import { TIERS, LESSONS, lessonById } from './data/lessons.js';
import { translate, lookup } from './translate.js';
import { store } from './store.js';
import { pickVoice, ttsAvailable, ttsOn, loadRecordings, recordingCount, speakerCredit, publishedRecordings, stopSpeaking } from './speech.js';
import { loadLocalKeys, localKeys, canRecord, startRecording, saveClip, deleteClip, exportZip, micOff } from './rec.js';
import { $, $$, esc, gw, gi, richG, say, sayBtn, voiceNote, isRec, deva, rom, sentenceCard, installSay, paintBars } from './ui.js';

const app = $('#app');
const LEX = new Map(LEXICON.map(e => [e.g, e]));
const SENT = Object.fromEntries(SENTENCES.map(s => [s.n, s]));

// ── progress ──
const doneMap = () => store.get('done', {});
const isDone = id => doneMap()[id] != null;
const markDone = id => store.update('done', d => ({ ...d, [id]: 1 }), {});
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
  [/^record$/, recordView, 'about'],
  [/^more$/, moreView, 'more'],
];
function route() {
  const path = location.hash.replace(/^#\/?/, '');
  const hit = ROUTES.find(([re]) => re.test(path)) || ROUTES[0];
  const m = path.match(hit[0]) || [];
  stopSpeaking(); stopPlay(); micOff();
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
  motion(app);
}

// ── header state and gentle motion (parallax, reveal); off with reduced motion ──
const topBar = $('#top');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let io = null;
function onScroll() {
  const hero = $('.h-hero', app);
  const over = !!hero && scrollY < hero.offsetHeight - 72;
  topBar.classList.toggle('over', over);
  if (reduceMotion.matches) return;
  const art = hero && $('.h-hero-art', hero);
  if (art && over) art.style.transform = `translate3d(0, ${Math.round(scrollY * 0.28)}px, 0) scale(${(1 + scrollY / 3000).toFixed(3)})`;
  const sc = $('.h-scene', app);
  if (sc) { const r = sc.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2))); $('.h-scene-art', sc).style.transform = `translate3d(0, ${Math.round(k * r.height * -0.08)}px, 0) scale(1.18)`; } }
}
function motion(root) {
  onScroll();
  if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.display, .stack, .unit, .cards, .h-band, .lesson-head', root).forEach(x => { x.classList.add('rv'); io.observe(x); });
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
addEventListener('resize', onScroll);

// ═════════ Home: the lesson path ═════════
const UNIT_ART = { 1: 'A grandmother and a child greet each other', 2: 'A Gaddi family outside their house', 3: 'A big sheep and a small lamb in a meadow', 4: 'A shepherd walks his flock up a mountain path', 5: 'Two friends talk over tea by the hearth' };
function voiceBanner() {
  if (recordingCount() > 0) return '';
  return `<aside class="banner"><b>🎙️ About the sound</b><p>No Gaddi speaker has recorded these words yet, so for now a computer Hindi voice reads them. It is close, but it is not true Gaddi.
    Do you speak Gaddi, or know someone who does? <a href="#/record">Record the words</a> and every learner will hear a real Gaddi voice.</p></aside>`;
}
// A block button: label box + arrow box.
const bb = (href, label, cls = '') => `<a class="bb ${cls}" href="${href}"><span class="bb-t">${label}</span><span class="bb-i" aria-hidden="true">↗</span></a>`;
const ticker = (words, n = 8) => { const one = Array.from({ length: n }, () => words.map(w => `<span>${w}</span>`).join('')).join(''); return `<div class="marquee" aria-hidden="true"><div class="mq-track">${one}${one}</div></div>`; };
const pad2 = n => String(n).padStart(2, '0');

function featureWords() {
  const all = STEPS.flatMap(st => stepItems(st));
  const want = ['sheep', 'water', 'mother', 'dog', 'mountain', 'sun'];
  const picks = want.map(w => all.find(x => x.en.toLowerCase() === w || x.en.toLowerCase().startsWith(w + ','))).filter(Boolean);
  return (picks.length >= 3 ? picks : all).slice(0, 3);
}

function homeView(el) {
  const d = doneMap(), n = STEPS.filter(s => d[s.id] != null).length, nx = nextStep();
  const cta = nx ? { href: `#/lesson/${nx.id}`, label: n ? `Continue · Lesson ${STEPS.indexOf(nx) + 1}` : 'Start lesson 1' } : { href: '#/phrases', label: 'Keep going · Phrases' };
  const fw = featureWords();
  el.innerHTML = `<section class="h-hero">
      <img class="h-hero-art" src="img/hero-cine.svg" alt="A young Gaddi shepherd in a white chola and cap holds a lamb, with his Gaddi dog, an elder and a woman in a ghundu, below the Dhauladhar at dusk" width="1600" height="1000">
      <div class="h-hero-in">
        <h1 class="h-logo"><span class="mark big">Gaddiverse</span><span class="sr"> · Learn Gaddi, step by step</span></h1>
        <div class="h-hero-foot">
          <p class="h-hero-lines">Learn Gaddi<br>one small step at a time<br><span lang="hi">गद्दी सीखो</span></p>
          ${bb(cta.href, cta.label, 'yellow')}
          <i class="tick" aria-hidden="true"></i>
        </div>
      </div>
    </section>

    <section class="h-band">
      <div class="h-band-l">
        <span class="h-band-ic" aria-hidden="true">🐑</span>
        <p class="mono up">One small lesson a day<br>${n} of ${STEPS.length} learned</p>
        <div class="bar thin"><i data-w="${Math.round((n / STEPS.length) * 100)}"></i></div>
      </div>
      ${bb(cta.href, cta.label, 'dark')}
      <p class="h-band-h" aria-hidden="true"><span>Say it</span> <span>out loud</span></p>
    </section>

    ${voiceBanner()}

    <section class="h-intro wrap">
      <div class="h-intro-t">
        <p class="eyebrow">Spoken in the Dhauladhar</p>
        <h2 class="display"><span class="no" aria-hidden="true">01</span>A language of shepherds, still spoken.</h2>
        <p class="mono h-intro-p">Gaddi is the language of the Gaddi people of Bharmour and the Kangra valley in Himachal Pradesh. It lives on the high pastures, in the songs and at the hearth, and fewer children grow up with it each year. Here you learn it the way a child does: look, listen, and say it out loud. Tap a card to hear it.</p>
      </div>
      <div class="stack" aria-label="Three Gaddi words">
        ${fw.map((x, i) => `<button class="wcard c${i + 1}" data-say="${esc(x.ipa)}"><span class="wc-top mono">${pad2(i + 1)} · Gaddi</span><span class="wc-pic" aria-hidden="true">${esc(x.pic)}</span>
          <span class="wc-d" lang="hi">${esc(deva(x.ipa))}</span><span class="wc-r mono">${esc(rom(x.ipa))}</span><span class="wc-m">${esc(x.en)}</span><span class="wc-say" aria-hidden="true">🔊</span></button>`).join('')}
      </div>
    </section>

    ${ticker(['Gaddiverse', 'गद्दी', 'Learn Gaddi'])}

    <section class="h-course wrap" id="course">
      <p class="eyebrow">The course</p>
      <h2 class="display"><span class="no" aria-hidden="true">02</span>24 lessons. 5 units. No tests.</h2>
      <p class="mono h-course-p">Every lesson is pictures and sound: look at the word, hear it, say it after the voice, then hear it again in real sentences. Tick a lesson when you feel you know it.</p>
      ${UNITS.map(u => `<article class="unit u${u.id}">
        <figure class="unit-art"><img src="img/unit${u.id}.svg" alt="${esc(UNIT_ART[u.id])}" width="600" height="340" loading="lazy"></figure>
        <div class="unit-t">
          <p class="eyebrow">Unit ${pad2(u.id)}</p>
          <h3>${esc(u.title)}</h3>
          <p class="mono">${esc(u.blurb)}</p>
          <ol class="steps">${STEPS.filter(s => s.unit === u.id).map(s => { const i = STEPS.indexOf(s) + 1, ok = d[s.id] != null;
            return `<li><a class="step ${ok ? 'done' : ''} ${nx === s ? 'next' : ''}" href="#/lesson/${s.id}">
              <span class="step-no mono">${pad2(i)}</span><span class="step-ic" aria-hidden="true">${s.icon}</span><span class="step-t">${esc(s.title)}</span>
              <span class="step-st">${ok ? '✓<span class="sr"> learned</span>' : nx === s ? 'Next' : ''}</span></a></li>`; }).join('')}</ol>
        </div>
      </article>`).join('')}
    </section>

    <section class="h-scene">
      <img class="h-scene-art" src="img/pasture.svg" alt="" width="1600" height="900" loading="lazy">
      <div class="h-scene-in wrap">
        <h2 class="display huge">Hear real Gaddi voices</h2>
        <p class="h-scene-hand"><span class="no light" aria-hidden="true">03</span><span class="hand">help us keep it spoken</span></p>
        <p class="mono h-scene-p">${recordingCount() ? `${recordingCount()} words already have a Gaddi speaker’s voice.` : 'No computer can speak Gaddi, and no recordings could be found.'} Until a word is recorded, a Hindi computer voice stands in and every card says so. If you speak Gaddi, record the words in your own voice on this site and every learner will hear you.</p>
        ${bb('#/record', 'Record Gaddi', 'blue')}
      </div>
      <div class="h-scene-tick">
        ${ticker(['Listen', 'Say it', 'Use it'], 6)}
        <p class="mono up h-scene-lines">Look · Listen · Say it<br>No tests, no games<br>Just Gaddi</p>
      </div>
    </section>

    <section class="h-more wrap">
      <p class="eyebrow">Keep going</p>
      <h2 class="display">Everything else</h2>
      <div class="cards">
        <a href="#/words"><span class="mono">01</span><b>Words</b><span>Every Gaddi word here, with search.</span></a>
        <a href="#/phrases"><span class="mono">02</span><b>Phrases</b><span>Real sentences for everyday life.</span></a>
        <a href="#/numbers"><span class="mono">03</span><b>Numbers</b><span>Count from 1 to 100 and beyond.</span></a>
        <a href="#/grammar"><span class="mono">04</span><b>Grammar</b><span>How Gaddi works, explained in detail.</span></a>
        <a href="#/translate"><span class="mono">05</span><b>Translate</b><span>From English, Hindi or Pahadi to Gaddi.</span></a>
        <a href="#/record"><span class="mono">06</span><b>Record</b><span>For Gaddi speakers: give the words your voice.</span></a>
      </div>
    </section>`;
}

// ═════════ Lesson: learn → sentences → review ═════════
// "Play the lesson": the voice says each word twice with a pause to repeat, card by card, like a picture book read aloud.
let playToken = 0;
const stopPlay = () => { playToken++; };
const wait = ms => new Promise(r => setTimeout(r, ms));

function lessonView(el, id) {
  const st = stepById(id);
  if (!st) { el.innerHTML = `<section class="page"><h1>Lesson not found</h1><a class="btn" href="#/">Back to lessons</a></section>`; return; }
  const no = STEPS.indexOf(st) + 1, unit = UNITS.find(u => u.id === st.unit), nxt = STEPS[no];
  const items = stepItems(st), sents = (st.sents || []).map(n => SENT[n]).filter(Boolean);
  const phases = [items.length && ['learn', 'Look and listen'], sents.length && ['read', 'Sentences'], ['review', 'Review']].filter(Boolean);
  let phase = phases[0][0], card = 0, playing = false;
  const noun = st.nums ? 'Number' : 'Word';

  el.innerHTML = `<section class="page lesson u${st.unit}">
    <a class="back" href="#/">‹ All lessons</a>
    <header class="lesson-head">
      <div class="lesson-t"><p class="eyebrow">Lesson ${no} of ${STEPS.length} · Unit ${unit.id}: ${esc(unit.title)}</p>
        <h1><span aria-hidden="true">${st.icon}</span> ${esc(st.title)}</h1><p class="lead">${esc(st.intro)}</p></div>
      <img class="lesson-art" src="img/unit${st.unit}.svg" alt="" width="600" height="340">
    </header>
    <nav class="phases" aria-label="Lesson parts">${phases.map(([k, t], i) => `<button data-ph="${k}"><span>${i + 1}</span>${t}</button>`).join('')}</nav>
    <div id="lb"></div>
    ${st.tip ? `<aside class="tip"><b>💡 Good to know</b><p>${richG(st.tip)}</p></aside>` : ''}
  </section>`;
  const lb = $('#lb', el);
  const go = p => { stopPlay(); playing = false; phase = p; draw(); $('.phases', el).scrollIntoView({ block: 'start' }); };
  $$('[data-ph]', el).forEach(b => b.onclick = () => go(b.dataset.ph));
  const after = p => phases[phases.findIndex(x => x[0] === p) + 1];

  const draw = () => {
    $$('[data-ph]', el).forEach(b => b.classList.toggle('on', b.dataset.ph === phase));
    if (phase === 'learn') drawLearn();
    else if (phase === 'read') drawRead();
    else drawReview();
  };

  function drawLearn(cue = '') {
    const it = items[card], last = card === items.length - 1, nx = after('learn');
    lb.innerHTML = `<div class="flash">
      <div class="flash-top"><p class="flash-count">${noun} ${card + 1} of ${items.length}</p>
        <button class="btn ${playing ? '' : 'soft'}" id="play">${playing ? '⏸ Stop' : '▶ Play the lesson'}</button></div>
      <div class="flash-card">
        <div class="pic ${it.num ? 'num' : ''}" aria-hidden="true">${esc(it.pic)}</div>
        ${gw(it.ipa, { size: 'xl', btn: false })}
        ${sayBtn(it.ipa, 'big')}
        <p class="cue ${cue ? 'on' : ''}" aria-live="polite">${cue || 'Tap 🔊, listen, then say it out loud.'}</p>
        <p class="mean"><b>${esc(it.en)}</b><span lang="hi">${esc(it.hi)}</span></p>
        ${voiceNote(it.ipa)}
      </div>
      <div class="flash-nav">
        <button class="btn" id="prev" ${card ? '' : 'disabled'}>‹ Back</button>
        <button class="btn primary" id="next">${last ? `${nx[1]} ›` : `Next ${noun.toLowerCase()} ›`}</button>
      </div>
      <div class="dots" aria-hidden="true">${items.map((_, i) => `<i class="${i === card ? 'on' : i < card ? 'seen' : ''}"></i>`).join('')}</div>
    </div>`;
    $('#prev', lb).onclick = () => { stopPlay(); playing = false; card--; drawLearn(); autoSay(); };
    $('#next', lb).onclick = () => { stopPlay(); playing = false; if (last) go(nx[0]); else { card++; drawLearn(); autoSay(); } };
    $('#play', lb).onclick = () => { if (playing) { stopPlay(); stopSpeaking(); playing = false; drawLearn(); } else playLesson(); };
  }
  const autoSay = () => { if (store.get('autoplay', true)) say(items[card].ipa); };

  async function playLesson() {
    const tok = ++playToken; playing = true;
    if (card === items.length - 1) card = 0;
    $('.phases', el).scrollIntoView({ block: 'start' });
    for (; card < items.length; card++) {
      drawLearn('👂 Listen…');
      await say(items[card].ipa); await wait(500); if (tok !== playToken) return;
      drawLearn('🗣️ Your turn: say it!'); await wait(2400); if (tok !== playToken) return;
      drawLearn('👂 Once more…');
      await say(items[card].ipa); await wait(1100); if (tok !== playToken) return;
      if (card === items.length - 1) break;
    }
    playing = false; drawLearn('🌟 Well done! Play again, or go on to the next part.');
  }

  function drawRead() {
    lb.innerHTML = `<div class="read"><h2>Hear it in sentences</h2><p class="muted">These are real sentences from Gaddi speakers. Tap 🔊 to hear each one, then say it yourself. Open “Word by word” to see how it is built.</p>
      ${sents.map(s => sentenceCard(s)).join('')}
      <div class="row end"><button class="btn primary" id="toRev">Review ›</button></div></div>`;
    $('#toRev', lb).onclick = () => go('review');
  }

  function drawReview() {
    lb.innerHTML = `<div class="review">
      <h2>Review</h2><p class="muted">Everything from this lesson on one page. Tap any picture to hear it again.</p>
      ${items.length ? `<div class="rgrid">${items.map(x => `<button class="rcard" data-say="${esc(x.ipa)}"><span class="rc-pic ${x.num ? 'num' : ''}" aria-hidden="true">${esc(x.pic)}</span>
        <span class="rc-d" lang="hi">${esc(deva(x.ipa))}</span><span class="rc-r">${esc(rom(x.ipa))}</span><span class="rc-m">${esc(x.en)}</span>${isRec(x.ipa) ? '' : '<span class="rc-v" title="Computer voice">≈</span>'}</button>`).join('')}</div>` : ''}
      ${sents.length ? `<h3>Sentences</h3>${sents.map(s => sentenceCard(s, { details: false })).join('')}` : ''}
      <div class="finish">
        ${isDone(st.id) ? '<p class="done-note">✓ You have learned this lesson.</p>' : '<button class="btn primary big" id="learned">✓ I have learned this lesson</button>'}
        <div class="row center">
          ${phases[0][0] === 'learn' ? '<button class="btn" id="again">Look and listen again</button>' : ''}
          ${nxt ? `<a class="btn ${isDone(st.id) ? 'primary' : ''}" id="nextLesson" href="#/lesson/${nxt.id}">Next lesson: ${esc(nxt.title)} ›</a>` : '<a class="btn" href="#/phrases">Keep going with Phrases ›</a>'}
        </div>
      </div></div>`;
    const l = $('#learned', lb); if (l) l.onclick = () => { markDone(st.id); drawReview(); $('.finish', lb).scrollIntoView({ block: 'nearest' }); };
    const a = $('#again', lb); if (a) a.onclick = () => { card = 0; go('learn'); };
  }
  draw();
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
    <p class="lead">When you have finished the lessons and want to know <i>why</i> Gaddi works the way it does. These pages go from sounds all the way to advanced grammar, with real examples you can listen to.</p>
    ${TIERS.map(t => `<section class="tier"><h2>${esc(t.level)}</h2><p class="muted">${esc(t.blurb)}</p>
      <ul class="glist">${LESSONS.filter(l => l.tier === t.id).map(l => `<li><a href="#/grammar/${l.id}"><span aria-hidden="true">${l.icon}</span><span><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span></a></li>`).join('')}</ul></section>`).join('')}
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
    ${nxt ? `<div class="row end"><a class="btn primary" href="#/grammar/${nxt.id}">Next: ${esc(nxt.title)} ›</a></div>` : '<div class="row end"><a class="btn" href="#/grammar">Back to the grammar guide</a></div>'}
  </section>`;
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
  const hiVoice = ttsAvailable() && pickVoice('hi'), nRec = recordingCount(), who = speakerCredit();
  el.innerHTML = `<section class="page reading">
    <h1>About Gaddiverse</h1>
    <p class="lead">A free, simple place to learn Gaddi (गद्दी), the language of the Gaddi people of the Dhauladhar mountains in Himachal Pradesh, India.</p>
    <div class="prose">
      <p>Gaddi is a Western Pahari language, close to Hindi and the other Pahari languages. It is mostly spoken, not written, and many young people now grow up without it. Every person who learns even a few words helps keep it alive.</p>
      <h2>How to learn with this site</h2>
      <ol><li>Do one lesson a day, in order. Each lesson takes about five minutes.</li><li>Press “Play the lesson” and say every word out loud after the voice. Speaking is how a language sticks.</li><li>Use the words with family and friends who speak Gaddi, and ask them how they say things. Gaddi changes a little from valley to valley.</li></ol>
      <h2>About the voice</h2>
      <p>${nRec ? `${nRec} ${nRec === 1 ? 'word or sentence has' : 'words and sentences have'} been recorded by a Gaddi speaker${who ? ` (${esc(who)})` : ''}. They have a green ring around the 🔊 button.` : 'No Gaddi speaker has recorded the words yet.'}
        Anything not recorded yet is read by your device’s Hindi computer voice. It is close but not true Gaddi, so the site always marks it as an approximate sound.</p>
      <p><a class="btn" href="#/record">🎙️ Record Gaddi words</a></p>
      <h2>Where the words come from</h2>
      <p>The words, sentences, numbers and grammar come from <a href="https://doi.org/10.14324/111.9781800089938" rel="noopener">A Grammar of Gaddi</a> by Kumari, Mehta, Nair, Nayak, Roy and Sharma (UCL Press 2026, CC BY-NC 4.0). Hindi meanings and the simple explanations were added for this site. The pictures were drawn for this site.</p>
    </div>
    <h2 id="settings">Settings</h2>
    <div class="settings">
      <label class="set"><span><b>Say each word when it appears</b><small>When you move to the next word card.</small></span><input type="checkbox" id="sAuto" ${store.get('autoplay', true) ? 'checked' : ''}></label>
      <label class="set"><span><b>Slow speech</b><small>Play words more slowly.</small></span><input type="checkbox" id="sSlow" ${store.get('rate', 0.85) < 0.8 ? 'checked' : ''}></label>
      <label class="set"><span><b>Use the computer voice when there is no recording</b><small>Turn off to hear only real Gaddi speakers.</small></span><input type="checkbox" id="sTts" ${ttsOn() ? 'checked' : ''}></label>
      <label class="set"><span><b>Show phonetic spelling (IPA)</b><small>For linguists. Shows the exact sounds.</small></span><input type="checkbox" id="sIpa" ${store.get('ipa', false) ? 'checked' : ''}></label>
      <div class="set"><span><b>Computer voice</b><small>${hiVoice ? `Using “${esc(hiVoice.name)}”.` : ttsAvailable() ? 'No Hindi voice found on this device, so an English voice is used. Add a Hindi voice in your phone or computer settings for a closer sound.' : 'This browser cannot speak words aloud.'}</small></span>${sayBtn('pɑɳi')}</div>
      <div class="set"><span><b>Start over</b><small>Clears your ticks and settings on this device.</small></span><button class="btn" id="sReset">Reset progress</button></div>
    </div>
    <p class="source">Your progress is saved only in this browser. Nothing is sent anywhere.</p>
  </section>`;
  $('#sAuto', el).onchange = e => store.set('autoplay', e.target.checked);
  $('#sSlow', el).onchange = e => store.set('rate', e.target.checked ? 0.65 : 0.85);
  $('#sTts', el).onchange = e => store.set('tts', e.target.checked);
  $('#sIpa', el).onchange = e => store.set('ipa', e.target.checked);
  $('#sReset', el).onclick = () => { if (confirm('Clear all your progress on this device?')) { store.reset(); route(); } };
}

// ═════════ Record: Gaddi speakers give the words their voice ═════════
function recordSets() {
  const seen = new Set(), add = (list, x) => { const k = plain(x.ipa); if (!seen.has(k)) { seen.add(k); list.push({ ...x, key: k }); } };
  const lessons = []; STEPS.forEach(st => stepItems(st).forEach(x => add(lessons, x)));
  const sentences = []; STEPS.forEach(st => (st.sents || []).forEach(n => SENT[n] && add(sentences, { ipa: SENT[n].g, en: SENT[n].en, hi: SENT[n].hi, pic: '💬' })));
  SENTENCES.forEach(s => add(sentences, { ipa: s.g, en: s.en, hi: s.hi, pic: '💬' }));
  const numbers = []; CARDINALS.forEach(c => add(numbers, { ipa: c.g, en: String(c.n), hi: hindiDigit(c.n), pic: String(c.n), num: true })); ORDINALS.forEach(o => add(numbers, { ipa: o.g, en: ord(o.n), hi: '', pic: ord(o.n), num: true }));
  const words = []; LEXICON.slice().sort((a, b) => a.en.localeCompare(b.en)).forEach(e => add(words, { ipa: e.g, en: e.en, hi: e.hi, pic: CATEGORIES[e.cat]?.icon || '•' }));
  return { lessons: ['Lesson words', lessons], sentences: ['Sentences', sentences], numbers: ['Numbers', numbers], words: ['All other words', words] };
}
function recordView(el) {
  const sets = recordSets();
  let set = store.get('recSet', 'lessons'), limit = 40, active = null;
  el.innerHTML = `<section class="page">
    <a class="back" href="#/about">‹ About</a>
    <div class="rec-head"><div>
      <h1>Record Gaddi</h1>
      <p class="lead">This page is for people who speak Gaddi. Record the words in your own voice, so that everyone who learns here hears real Gaddi instead of a computer.</p>
    </div><img class="rec-art" src="img/unit5.svg" alt="" width="600" height="340"></div>
    <ol class="rec-steps">
      <li><b>Find a quiet place.</b> Hold the phone or sit near the computer.</li>
      <li><b>Tap ● Record, say the word once, clearly, the way you would at home,</b> then tap ■ Stop. Tap ▶ to check it. Record again if you like.</li>
      <li><b>When you are done, tap “Download recordings”</b> and send the file to the people who run this site. Your recordings also play in the lessons on this device straight away.</li>
    </ol>
    ${canRecord() ? '' : '<p class="banner">This browser cannot record sound. Try Chrome, Edge, Firefox or Safari on a phone or computer.</p>'}
    <label class="field"><span>Your name and village, to thank you on the site (optional)</span><input id="who" type="text" maxlength="80" autocomplete="off" placeholder="e.g. Kamla Devi, Bharmour"></label>
    <div class="chips">${Object.entries(sets).map(([k, [t, l]]) => `<button class="chip" data-set="${k}">${t} <small>${l.length}</small></button>`).join('')}</div>
    <p class="muted small" id="recCount"></p>
    <ul class="rlist" id="rlist"></ul>
    <div class="row center"><button class="btn" id="rMore" hidden>Show more</button></div>
    <div class="rec-bar"><span id="recTotal"></span><button class="btn primary" id="dl">⬇ Download recordings</button></div>
    <p class="source">The download is a .zip with an <code>audio</code> folder. To publish it, unzip it into the site’s main folder (next to <code>index.html</code>) and push. See DEPLOY.md.</p>
  </section>`;
  const who = $('#who', el); who.value = store.get('recSpeaker', '');
  who.oninput = () => store.set('recSpeaker', who.value.trim());
  const row = x => { const mine = localKeys().has(x.key), pub = !!publishedRecordings()[x.key];
    return `<li class="rrow ${mine || pub ? 'has' : ''}" data-k="${esc(x.key)}">
      <span class="rr-pic ${x.num ? 'num' : ''}" aria-hidden="true">${esc(x.pic)}</span>
      <span class="rr-t"><span class="rr-d" lang="hi">${esc(deva(x.ipa))}</span><span class="rr-r">${esc(rom(x.ipa))}</span><span class="rr-m">${esc(x.en)}${x.hi ? ` · <span lang="hi">${esc(x.hi)}</span>` : ''}</span></span>
      <span class="rr-st">${mine ? '✓ Recorded here' : pub ? '✓ On the site' : ''}</span>
      <span class="rr-b"><button class="btn rec-btn" data-act="rec">${mine ? '● Record again' : '● Record'}</button><button class="btn" data-act="play" ${mine || pub ? '' : 'disabled'} aria-label="Play">▶</button>${mine ? '<button class="btn" data-act="del" aria-label="Delete my recording">✕</button>' : ''}</span>
    </li>`; };
  const totals = () => {
    const n = localKeys().size, list = sets[set][1], done = list.filter(x => localKeys().has(x.key) || publishedRecordings()[x.key]).length;
    $('#recCount', el).textContent = `${done} of ${list.length} recorded`;
    $('#recTotal', el).textContent = n ? `${n} recorded on this device` : 'Nothing recorded on this device yet';
    $('#dl', el).disabled = !n;
  };
  const draw = () => {
    $$('[data-set]', el).forEach(b => b.classList.toggle('on', b.dataset.set === set));
    const [, list] = sets[set];
    $('#rlist', el).innerHTML = list.slice(0, limit).map(row).join('');
    $('#rMore', el).hidden = list.length <= limit;
    totals();
  };
  const redrawRow = key => { const li = $(`.rrow[data-k="${CSS.escape(key)}"]`, el), x = sets[set][1].find(i => i.key === key); if (li && x) li.outerHTML = row(x); totals(); };
  // Stop the clip being recorded, save it, and play it back.
  const finish = async () => {
    if (!active) return;
    const a = active; active = null;
    const b = $(`.rrow[data-k="${CSS.escape(a.key)}"] [data-act="rec"]`, el);
    if (b) { b.disabled = true; b.textContent = 'Saving…'; }
    try { const wav = await a.rec.stop(); await saveClip(a.key, wav); redrawRow(a.key); say(a.key); }
    catch { if (b) { b.textContent = 'Could not save. Try again'; b.disabled = false; b.classList.remove('on'); } }
  };
  $$('[data-set]', el).forEach(b => b.onclick = async () => { await finish(); set = b.dataset.set; store.set('recSet', set); limit = 40; draw(); });
  $('#rMore', el).onclick = async () => { await finish(); limit += 40; draw(); };
  $('#rlist', el).onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const key = b.closest('.rrow').dataset.k;
    if (b.dataset.act === 'play') { say(key); return; }
    if (b.dataset.act === 'del') { if (confirm('Delete your recording of this word?')) { await deleteClip(key); redrawRow(key); } return; }
    if (active) { const same = active.key === key; await finish(); if (same) return; }
    stopSpeaking();
    try {
      const rec = await startRecording(12000);
      active = { key, rec };
      b.textContent = '■ Stop'; b.classList.add('on');
      rec.auto.then(() => { if (active && active.rec === rec) finish(); });
    } catch { alert('The microphone is not available. Please allow microphone access for this site and try again.'); }
  };
  $('#dl', el).onclick = async () => {
    const btn = $('#dl', el); btn.disabled = true; btn.textContent = 'Preparing…';
    const mine = store.get('recSpeaker', ''), pub = speakerCredit();
    const credit = [pub, mine].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join('; ');
    const blob = await exportZip(publishedRecordings(), credit);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gaddi-recordings.zip'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    btn.textContent = '⬇ Download recordings'; btn.disabled = false;
  };
  draw();
}

function moreView(el) {
  el.innerHTML = `<section class="page"><h1>More</h1>
    <div class="cards">
      <a href="#/grammar"><b>📘 Grammar guide</b><span>How Gaddi works, explained in detail.</span></a>
      <a href="#/translate"><b>🔁 Translate</b><span>From English, Hindi or Pahadi to Gaddi.</span></a>
      <a href="#/numbers"><b>🔢 Numbers</b><span>Count from 1 to 100 and beyond.</span></a>
      <a href="#/record"><b>🎙️ Record Gaddi</b><span>For Gaddi speakers: give the words your voice.</span></a>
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
Promise.all([loadRecordings(), loadLocalKeys()]).finally(route);
