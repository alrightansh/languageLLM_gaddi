// Lore (culture) and Ship log (about) panels, plus the facts shown during loading.
import { LEXICON } from '../data/lexicon.js';
import { G, esc, toast, $, pattu } from '../ui.js';
import { store } from '../store.js';
export const FACTS = [
  'Gaddi has <b>no person agreement</b> on verbs: “I eat”, “you eat” and “he eats” share the same verb form; only gender, number and respect matter.',
  'In Gaddi, <b>tʃɑtʃɑ</b> means <b>father</b>, not uncle.',
  'The Gaddi future is built from the <b>infinitive</b>: kʰɑ-ɳ-ɑ means both “to eat” and “(he) will eat”.',
  'Gaddi marks <b>respect</b> on verbs: an honoured person takes plural agreement, even if they are one person.',
  'The Gaddi homeland, Bharmaur in Chamba, is called <b>Gadderan</b>, and its 84 temples are known as Chaurasi.',
  'Each spring Gaddi shepherds walk their flocks up to the high Dhauladhar and Pir Panjal pastures, and back down to Kangra before winter.',
  'Gaddi was once written in <b>Ṭākrī</b>, the old script of the Himalayan hill states.',
  'The Gaddi word for language is <b>boli</b>: the third world of this voyage is named after it.',
];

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
      <div class="card"><h2>Chola and dora</h2><p>The classic Gaddi dress for men is the <b>chola</b>, a long coat of hand-woven wool, tied at the waist with the <b>dora</b>, a long black woollen rope wound many times around the body. Women wear the <b>luānchaṛī</b>, a long gathered dress, also bound with a dora, with silver jewellery. Wool is spun at home: that’s the wool ball in the Black Box, and the spindle (takli) is the shape of your ship.</p>
        <div class="wordrow">${['ʈopi', 'boŋɡɽi', 'bɑːli', 'kəɖoɭi', 'minɖi'].map(w => { const e = LEXICON.find(x => x.g === w); return e ? `<div class="wcard">${G(w)}<div class="mean">${esc(e.en)}</div></div>` : ''; }).join('')}</div></div>
      <div class="card"><h2>Manimahesh Jātrā</h2><p>Above Bharmaur lies the sacred lake of <b>Manimahesh</b> beneath Mount Kailash. Every year in late summer thousands walk to the lake for the Manimahesh Jātrā, one of the most important pilgrimages of the Gaddis, devoted to Shiva.</p></div>
      <div class="card"><h2>Songs and feasts</h2><p>Gaddi life is full of song: songs of the high pastures, wedding songs and devotional songs sung through the night at <b>nuālā</b>, a ritual feast in honour of Shiva. Dancing fills the fairs and weddings, and Gaddi has its own words for the dancers. If an elder in your family sings, record them in the Black Box.</p>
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
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.dump()], { type: 'application/json' })); a.download = 'gaddiverse-progress.json'; a.click(); };
    $('#rst').onclick = () => { if (confirm('Reset all progress, stars and settings on this device?')) { store.reset(); toast('Fresh start 🌱'); ctx.go(); } };
  });
  return `<section class="view stack">
    <div class="card"><h1>Ship log · about GADDIVERSE</h1>
      <p>A free, open, game-like voyage for learning Gaddi (गद्दी, Bharmauri), an endangered Western Pahari language of Himachal Pradesh. Built for Hindi, English and Pahadi speakers who want to go from first words to expert grammar.</p>
      <h3>How it works</h3>
      <ul><li><b>Lessons, dictionary, forge, translator, voice and lens</b> run fully in your browser. Progress and recordings stay on your device.</li>
        <li><b>Voice</b> uses your browser’s speech engines: Gaddi is read with a Hindi voice via Devanagari, and your speech is recognised with a Hindi model and compared sound-by-sound.</li>
        <li><b>Lens</b> uses TensorFlow.js COCO-SSD on-device object detection.</li>
        <li><b>Missions</b> are three mini-games (listening, grammar assembly, speaking) that feed the same spaced-repetition star chart as the lessons.</li></ul>
      <h3>Accuracy</h3>
      <p>All Gaddi words and sentences come from <i>A Grammar of Gaddi</i> (Kumari et al., UCL Press 2026, CC BY-NC 4.0), which documents the Palampur variety. Hindi glosses, Pahadi input mappings and machine-built sentences were added for this app and are marked as such. Varieties differ by valley: if your family says it differently, your family is right. Record it!</p>
      <h3>Licence</h3>
      <p>Language data adapted from the grammar under CC BY-NC 4.0 (non-commercial, attribution). three.js (MIT), TensorFlow.js (Apache-2.0). Fonts from Google Fonts (OFL).</p>
      <div class="row"><button class="btn ghost" id="exp">⬇ Export my progress</button><button class="btn ghost" id="rst">♻ Reset everything</button></div>
    </div>
  </section>`;
}
