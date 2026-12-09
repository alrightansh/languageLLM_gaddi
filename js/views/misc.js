// Home, Culture and About views.
import { LEXICON } from '../data/lexicon.js';
import { SENTENCES } from '../data/sentences.js';
import { LESSONS, TIERS } from '../data/lessons.js';
import { G, esc, toast, $, pattu } from '../ui.js';
import { speakGaddi } from '../speech.js';
import { store, srs, lessonsDone, levelFor } from '../store.js';
import { exampleHTML } from './learn.js';

const dayIndex = () => Math.floor(Date.now() / 864e5);
const FACTS = [
  'Gaddi has <b>no person agreement</b> on verbs: “I eat”, “you eat” and “he eats” share the same verb form; only gender, number and respect matter.',
  'In Gaddi, <b>tʃɑtʃɑ</b> means <b>father</b>, not uncle.',
  'The Gaddi future is built from the <b>infinitive</b>: kʰɑ-ɳ-ɑ means both “to eat” and “(he) will eat”.',
  'Gaddi marks <b>respect</b> on verbs: an honoured person takes plural agreement, even if they are one person.',
  'The Gaddi homeland, Bharmaur in Chamba, is called <b>Gadderan</b>, and its 84 temples are known as Chaurasi.',
  'Each spring Gaddi shepherds walk their flocks up to the high Dhauladhar and Pir Panjal pastures, and back down to Kangra before winter.',
  'Gaddi was once written in <b>Ṭākrī</b>, the old script of the Himalayan hill states.',
  'The Gaddi word for language is <b>boli</b>, so “Gaddi Boli” simply means “the Gaddi language”.',
];

export function homeView(ctx) {
  const xp = store.get('xp', 0), lvl = levelFor(xp);
  const daily = store.get('daily', { day: '', xp: 0 });
  const today = new Date().toISOString().slice(0, 10);
  const dxp = daily.day === today ? daily.xp : 0, goal = store.get('goal', 50);
  const words = LEXICON.filter(e => e.src.startsWith('WL') && !/grammar/.test(e.cat));
  const wotd = words[dayIndex() % words.length];
  const sotd = SENTENCES[(dayIndex() * 7) % SENTENCES.length];
  const done = lessonsDone();
  const next = LESSONS.find(l => done[l.id] == null) || LESSONS[0];
  const fact = FACTS[dayIndex() % FACTS.length];
  setTimeout(() => {
    $('#wotdAdd').onclick = () => { srs.add(wotd.g); toast('Word of the day joined your flock 🐑', 'good'); ctx.award(2); };
    $('#wotdSay').onclick = () => speakGaddi(wotd.g);
  });
  return `<section class="view">
    <div class="hero">
      <span class="endangered">⚠️ UNESCO: definitely endangered</span>
      <h1>Gaddi Boli <span class="deva">गद्दी बोली</span></h1>
      <p>Learn the language of the shepherds of the Dhauladhar, from first sounds to expert grammar, with your voice, your camera and an AI guru. Every word you master joins the flock in the valley.</p>
      <div class="row"><a class="btn big" href="#/lesson/${next.id}">${Object.keys(done).length ? 'Continue' : 'Start'}: ${next.icon} ${esc(next.title)}</a><a class="btn big gold" href="#/translate">🔁 Translate</a></div>
    </div>
    <div class="grid g3">
      <div class="card">
        <div class="muted small">Word of the day</div>
        <div class="wotd" style="margin:.4rem 0">${G(wotd.g, { size: 'xl' })}</div>
        <div style="font-size:1.2rem;font-weight:800">${esc(wotd.en)} <span class="deva muted">· ${esc(wotd.hi)}</span></div>
        ${wotd.note ? `<p class="muted small">${esc(wotd.note)}</p>` : ''}
        <div class="row"><button class="btn gold sm" id="wotdSay">🔊 Hear</button><button class="btn ghost sm" id="wotdAdd">🐑 Add to flock</button></div>
      </div>
      <div class="card">
        <div class="row"><div class="ring" style="--p:${Math.min(100, Math.round((dxp / goal) * 100))}"><span>${dxp}<br><small>/ ${goal} xp</small></span></div>
          <div><b style="font-size:1.1rem">${esc(lvl.name)}</b><div class="muted small">${xp} xp${lvl.next ? ` · ${lvl.next - xp} to next level` : ''}</div>
          <div class="muted small">🔥 ${store.get('streak', 0)}-day streak · 🐑 ${srs.count()} words · ⏰ ${srs.due().length} due</div></div></div>
        <div class="row" style="margin-top:1rem"><a class="btn alt sm" href="#/practice">Review flock</a><a class="btn ghost sm" href="#/voice">Voice Lab</a></div>
      </div>
      <div class="card"><div class="muted small">Did you know?</div><p style="font-size:1.05rem">${fact}</p><a class="chip" href="#/culture">More about Gaddi life →</a></div>
    </div>
    <div class="card" style="margin-top:18px"><div class="muted small">Sentence of the day · from the grammar</div>${exampleHTML(sotd)}</div>
    <div class="grid g4" style="margin-top:18px">
      ${[
        ['learn', '🧭', 'Learning trail', `${LESSONS.length} lessons in ${TIERS.length} tiers, beginner to expert`],
        ['forge', '⚒️', 'Sentence Forge', 'Assemble grammatical sentences and see why'],
        ['dictionary', '📖', 'Dictionary', `${LEXICON.length} words with Hindi, numbers to 100,000`],
        ['voice', '🎙️', 'Voice Lab', 'Shadowing, pitch trace and a vault for elders’ voices'],
        ['lens', '📷', 'Lens', 'Point your camera, see Gaddi words'],
        ['guru', '🪔', 'AI Guru', 'Chat, correct and converse in Gaddi'],
        ['practice', '🐑', 'Your flock', 'Spaced-repetition flashcards'],
        ['culture', '🏔️', 'Culture', 'Transhumance, dress, Manimahesh'],
      ].map(([r, e, t, d]) => `<a class="card tile" href="#/${r}"><span class="em">${e}</span><h3>${t}</h3><p>${d}</p></a>`).join('')}
    </div>
  </section>`;
}

export function cultureView() {
  return `<section class="view stack">
    <div class="culture-hero"><h1>The Gaddi way of life</h1><p style="max-width:640px">A language lives in its valleys, songs and seasons. Here is the world Gaddi words come from.</p></div>
    <div class="card">
      <h2>Who are the Gaddis?</h2>
      <p>The Gaddis are a pastoral community of Himachal Pradesh whose homeland is <b>Bharmaur</b> in Chamba district, known as <b>Gadderan</b> and often called <i>Shiv Bhumi</i>, the land of Shiva. Many Gaddi families now also live around Kangra, Palampur and Dharamshala, below the Dhauladhar range. The Gaddi variety taught in this app was recorded around Palampur.</p>
      <p>Traditionally the Gaddis are <b>transhumant shepherds</b>: they move their flocks of sheep and goats with the seasons, guarded by the big, brave <b>Gaddi dog</b> (Gaddi kuttā).</p>
      ${pattu()}
      <h2>A year with the flock</h2>
      <svg class="migr" viewBox="0 0 600 220" role="img" aria-label="Seasonal migration between Bharmaur and the Kangra valley">
        <defs><linearGradient id="mt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#b9aecb"/><stop offset="1" stop-color="#6e6372"/></linearGradient></defs>
        <rect width="600" height="220" rx="16" fill="#f6ecd9"/>
        <path d="M0 150 L70 70 L120 110 L190 30 L250 100 L300 60 L360 120 L420 40 L480 105 L540 65 L600 120 L600 220 L0 220Z" fill="url(#mt)" opacity=".9"/>
        <path d="M0 190 Q150 160 300 185 T600 180 L600 220 L0 220Z" fill="#7f9d4a"/>
        <path class="path" d="M110 175 C 180 120, 220 90, 300 70 S 430 60, 470 80" fill="none" stroke="#c4572e" stroke-width="4" stroke-linecap="round"/>
        <circle cx="110" cy="176" r="8" fill="#2f5d46"/><text x="60" y="208" font-size="14" font-weight="700" fill="#3a2a1f">Kangra valley (winter)</text>
        <circle cx="470" cy="80" r="8" fill="#5b4a8a"/><text x="400" y="30" font-size="14" font-weight="700" fill="#3a2a1f">High pastures (summer)</text>
        <text x="250" y="135" font-size="22">🐑🐑🐕</text>
      </svg>
      <div class="season" style="margin-top:1rem">
        <div class="card"><h3>🌸 Spring</h3><p>Flocks begin the climb from the warm lowlands, crossing the Dhauladhar passes as the snow melts.</p></div>
        <div class="card"><h3>☀️ Summer</h3><p>High meadows (<i>dhār</i>) of Bharmaur and beyond: lush grass, cold streams and long days.</p></div>
        <div class="card"><h3>🍂 Autumn</h3><p>The return journey, wool shearing, fairs and the great pilgrimage to Manimahesh.</p></div>
        <div class="card"><h3>❄️ Winter</h3><p>Flocks graze in the lower Kangra valley and foothills while the mountains sleep under snow.</p></div>
      </div>
    </div>
    <div class="grid g2">
      <div class="card"><h2>Chola and dora</h2><p>The classic Gaddi dress for men is the <b>chola</b>, a long coat of hand-woven wool, tied at the waist with the <b>dora</b>, a long black woollen rope wound many times around the body. Women wear the <b>luānchaṛī</b>, a long gathered dress, also bound with a dora, with silver jewellery. Wool is spun at home: that’s the yarn ball in the Voice Lab.</p>
        <div class="wordrow">${['ʈopi', 'boŋɡɽi', 'bɑːli', 'kəɖoɭi', 'minɖi'].map(w => { const e = LEXICON.find(x => x.g === w); return e ? `<div class="wcard">${G(w)}<div class="mean">${esc(e.en)}</div></div>` : ''; }).join('')}</div></div>
      <div class="card"><h2>Manimahesh Jātrā</h2><p>Above Bharmaur lies the sacred lake of <b>Manimahesh</b> beneath Mount Kailash. Every year in late summer thousands walk to the lake for the Manimahesh Jātrā, one of the most important pilgrimages of the Gaddis, devoted to Shiva.</p></div>
      <div class="card"><h2>Songs and feasts</h2><p>Gaddi life is full of song: songs of the high pastures, wedding songs and devotional songs sung through the night at <b>nuālā</b>, a ritual feast in honour of Shiva. Dancing fills the fairs and weddings, and Gaddi has its own words for the dancers. If an elder in your family sings, record them in the Voice Lab.</p>
        <div class="wordrow">${['ɡɑɳɑ', 'nətʃ', 'ɖəndɑs', 'dəŋɡi'].map(w => { const e = LEXICON.find(x => x.g === w); return e ? `<div class="wcard">${G(w)}<div class="mean">${esc(e.en)}</div></div>` : ''; }).join('')}</div></div>
      <div class="card"><h2>Why the language matters</h2><p>Gaddi words hold knowledge of pastures, weather, wool, animals and kinship that Hindi words cannot carry. The grammar’s authors found that kinship terms are among the first to fade. Speaking Gaddi at home, even a little, keeps the valley alive.</p></div>
    </div>
    <div class="card"><h2>Sources & further reading</h2><ul class="src-list">
      <li>Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026). <a href="https://doi.org/10.14324/111.9781800089938" target="_blank" rel="noopener"><i>A Grammar of Gaddi</i></a>. UCL Press, CC BY-NC 4.0. The basis of all language data in this app.</li>
      <li><a href="https://en.wikipedia.org/wiki/Gaddi_language" target="_blank" rel="noopener">Gaddi language</a> and <a href="https://en.wikipedia.org/wiki/Gaddi_people" target="_blank" rel="noopener">Gaddi people</a> (Wikipedia)</li>
      <li><a href="https://www.ethnologue.com/language/gbk/" target="_blank" rel="noopener">Ethnologue: Gaddi [gbk]</a> · <a href="https://glottolog.org/glottolog?search=gaddi" target="_blank" rel="noopener">Glottolog</a></li>
      <li>Census of India 2011, language tables (181,069 Gaddi mother-tongue speakers) · UNESCO Atlas of the World’s Languages in Danger (as “Bharmauri”)</li>
      <li><a href="https://en.wikipedia.org/wiki/Takri_script" target="_blank" rel="noopener">Ṭākrī script</a> · <a href="https://en.wikipedia.org/wiki/Bharmour" target="_blank" rel="noopener">Bharmaur</a> · <a href="https://en.wikipedia.org/wiki/Manimahesh_Lake" target="_blank" rel="noopener">Manimahesh Lake</a> · <a href="https://en.wikipedia.org/wiki/Gaddi_Kutta" target="_blank" rel="noopener">Gaddi Kutta</a></li>
      <li>Grierson, G. A. (1916). <i>Linguistic Survey of India</i>, vol. IX part IV (Pahari languages).</li>
    </ul></div>
  </section>`;
}

export function aboutView(ctx) {
  setTimeout(() => {
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.dump()], { type: 'application/json' })); a.download = 'gaddi-boli-progress.json'; a.click(); };
    $('#rst').onclick = () => { if (confirm('Reset all progress, flock and settings on this device?')) { store.reset(); toast('Fresh start 🌱'); ctx.go(); } };
  });
  return `<section class="view stack">
    <div class="card"><h1>About Gaddi Boli</h1>
      <p>A free, open learning app for Gaddi (गद्दी, Bharmauri), an endangered Western Pahari language of Himachal Pradesh. Built for Hindi, English and Pahadi speakers who want to go from first words to expert grammar.</p>
      <h3>How it works</h3>
      <ul><li><b>Lessons, dictionary, forge, translator, voice and lens</b> run fully in your browser. Progress and recordings stay on your device.</li>
        <li><b>Voice</b> uses your browser’s speech engines: Gaddi is read with a Hindi voice via Devanagari, and your speech is recognised with a Hindi model and compared sound-by-sound.</li>
        <li><b>Lens</b> uses TensorFlow.js COCO-SSD on-device object detection.</li>
        <li><b>Guru</b> (optional) calls Claude with your own API key, grounded in the app’s dictionary and grammar.</li></ul>
      <h3>Accuracy</h3>
      <p>All Gaddi words and sentences come from <i>A Grammar of Gaddi</i> (Kumari et al., UCL Press 2026, CC BY-NC 4.0), which documents the Palampur variety. Hindi glosses, Pahadi input mappings and machine-built sentences were added for this app and are marked as such. Varieties differ by valley: if your family says it differently, your family is right. Record it!</p>
      <h3>Licence</h3>
      <p>Language data adapted from the grammar under CC BY-NC 4.0 (non-commercial, attribution). three.js (MIT), TensorFlow.js (Apache-2.0), Anthropic SDK (MIT).</p>
      <div class="row"><button class="btn ghost" id="exp">⬇ Export my progress</button><button class="btn ghost" id="rst">♻ Reset everything</button></div>
    </div>
  </section>`;
}
