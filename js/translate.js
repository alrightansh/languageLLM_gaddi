// Offline translator: English / Hindi / Pahadi (Kangri-Chambeali) → Gaddi, and Gaddi → English/Hindi.
// Strategy, best first:
//   1. corpus  – the input matches an authentic sentence from the grammar → return it verbatim.
//   2. grammar – a simple clause is parsed (subject, object, verb, tense, negation, question)
//                and regenerated with the Sentence Forge rules (ergativity, agreement, SOV).
//   3. gloss   – word-by-word lookup in SOV order, unknown words flagged.
// It is a learning aid built on a ~460-word lexicon; unknown words are flagged for the learner.

import { LEXICON } from './data/lexicon.js';
import { SENTENCES, plain } from './data/sentences.js';
import { forge, VERBS, SUBJECTS } from './forge.js';
import { toDeva, toRoman, looseKey, ipaKey, devaToRoman, hasDeva, similarity } from './translit.js';

// ───────────────────────── indexes ─────────────────────────
const clean = s => s.replace(/\([^)]*\)/g, '').replace(/[!?.।]/g, '').trim().toLowerCase();
const EN = new Map(), HI = new Map(), HIV = new Map(), GK = new Map();
const put = (m, k, e) => { if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push(e); };
for (const e of LEXICON) {
  for (const part of e.en.split(/[;,/]/)) {
    const k = clean(part).replace(/^(to|a|an|the) /, '');
    put(EN, k, e);
  }
  for (const part of e.hi.split(/[;,/]/)) {
    const k = clean(part);
    put(HI, k, e);
    if (e.pos === 'v' && k.endsWith('ना')) put(HIV, k.slice(0, -2).split(' ').pop(), e);
  }
  put(GK, ipaKey(e.g.replace(/^-/, '')), e);
}
const pick = list => list && [...list].sort((a, b) => (a.src.startsWith('WL') ? 0 : 1) - (b.src.startsWith('WL') ? 0 : 1))[0];
const FUNC = ['aux', 'part', 'pron', 'post', 'conj'];
const pickG = list => list && [...list].sort((a, b) => (FUNC.includes(b.pos) ? 1 : 0) - (FUNC.includes(a.pos) ? 1 : 0))[0];

// English verb forms → base
const IRR = 'ate:eat eaten:eat drank:drink drunk:drink went:go gone:go saw:see seen:see wrote:write written:write came:come gave:give given:give took:take taken:take made:make said:say slept:sleep sat:sit stood:stand ran:run bought:buy brought:bring thought:think told:tell knew:know known:know got:get did:do done:do sang:sing sung:sing swam:swim cut:cut put:put fell:fall felt:feel found:find flew:fly flown:fly heard:hear held:hold kept:keep left:leave lost:lose met:meet paid:pay sold:sell sent:send spoke:speak spoken:speak threw:throw thrown:throw woke:wake understood:understand wore:wear fought:fight caught:catch taught:teach cooked:cook read:read lay:lie lain:lie died:die cried:cry tied:tie'
  .split(' ').reduce((m, p) => { const [a, b] = p.split(':'); m[a] = b; return m; }, {});
const PAST_FORMS = new Set(Object.keys(IRR).filter(k => !/en$|wn$|ne$|done|sung|drunk|swum|known|lain/.test(k)).concat(['read', 'cut', 'put']));
function enVerbBase(w) {
  if (IRR[w]) return IRR[w];
  const tries = [w];
  if (w.endsWith('ing')) tries.push(w.slice(0, -3), w.slice(0, -3) + 'e', w.slice(0, -4));
  if (w.endsWith('ied')) tries.push(w.slice(0, -3) + 'y');
  if (w.endsWith('ed')) tries.push(w.slice(0, -2), w.slice(0, -1), w.slice(0, -3));
  if (w.endsWith('ies')) tries.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) tries.push(w.slice(0, -2));
  if (w.endsWith('s')) tries.push(w.slice(0, -1));
  return tries.find(t => FORGE_BY_EN[t] || (EN.get(t) || []).some(e => e.pos === 'v')) || null;
}
const FORGE_BY_EN = Object.fromEntries(VERBS.map(v => [v.en[0].split(' ')[0], v]));
const FORGE_BY_HI = Object.fromEntries(VERBS.map(v => [v.hi[0], v]));
const FORGE_BY_G = Object.fromEntries(VERBS.map(v => [v.g, v]));

function enForms(base) {
  const ing = base.endsWith('e') && base !== 'see' ? base.slice(0, -1) + 'ing' : base + 'ing';
  const past = Object.keys(IRR).find(k => IRR[k] === base && PAST_FORMS.has(k)) || (base.endsWith('e') ? base + 'd' : base + 'ed');
  const pp = Object.keys(IRR).find(k => IRR[k] === base && !PAST_FORMS.has(k)) || past;
  const s3 = /(s|sh|ch|x|o)$/.test(base) ? base + 'es' : base + 's';
  return [base, s3, past, pp, ing];
}
// Build a forge verb record from a lexicon verb.
function verbRecord(e, enBase) {
  const f = FORGE_BY_G[e.g] || FORGE_BY_EN[enBase];
  if (f) return f;
  const root = e.g.replace(/ɳɑ$/, '').replace(/^-/, '');
  const hiRoot = clean(e.hi.split(/[;,/]/)[0]).replace(/ना$/, '');
  const base = enBase || clean(e.en.split(/[;,/]/)[0]).replace(/^to /, '');
  return { id: 'lex-' + root, g: root, tr: TRANSITIVE.has(base) ? 1 : 0, en: enForms(base), hi: [hiRoot, hiRoot + (/[ािीुूेैो]$/.test(hiRoot) ? 'या' : 'ा')] };
}
const TRANSITIVE = new Set(['eat', 'drink', 'write', 'read', 'see', 'buy', 'cut', 'make', 'wash', 'sing', 'do', 'hit', 'beat', 'hold', 'catch', 'kill', 'know', 'pull', 'rub', 'say', 'sew', 'throw', 'tie', 'wipe', 'cook', 'open', 'taste', 'want', 'touch', 'feed', 'swallow', 'paint', 'count', 'dig', 'give', 'hear', 'listen', 'take', 'change', 'meet', 'split', 'squeeze', 'look', 'bite', 'think', 'graze']);

// ───────────────────────── function words ─────────────────────────
const SUBJ = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
const NAMES = { ram: 'ram', 'राम': 'ram', sita: 'sita', 'सीता': 'sita' };
// A name not in the table: keep it, approximate the oblique/ergative stem.
function nameRecord(src) {
  const r = hasDeva(src) ? devaToRoman(src) : src.toLowerCase();
  const n = r.charAt(0).toUpperCase() + r.slice(1);
  return { id: 'name', gl: n, en: n, hi: src, nom: n, erg: n + 'ɛ', sobl: n, num: 'sg', gen: /[ai]$/.test(r) && !/aa?$/.test(r.slice(-1)) ? 'f' : 'm', p: 3, approx: true };
}
const EN_SUBJ = { i: '1sg', you: '2hon', he: '3sg', she: '3sg', it: '3sg', we: '1pl', they: '3pl' };
const EN_OBJ = { me: 'mindʒo', you: 'tusijo', him: 'tessijo', her: 'tessijo', it: 'tessijo', us: 'əsudʒo', them: 'tijẽdʒo' };
const EN_POSS = { my: 'mer', your: 'tund', his: 'ser', her: 'ser', its: 'ser', our: 'ind', their: 'user' };
const HI_SUBJ = { 'मैं': '1sg', 'मैंने': '1sg', 'तू': '2sg', 'तूने': '2sg', 'तुम': '2hon', 'तुमने': '2hon', 'आप': '2hon', 'आपने': '2hon', 'वह': '3sg', 'वो': '3sg', 'यह': '3sg', 'उसने': '3sg', 'इसने': '3sg', 'हम': '1pl', 'हमने': '1pl', 'वे': '3pl', 'उन्होंने': '3pl', 'इन्होंने': '3pl' };
const HI_OBJ = { 'मुझे': 'mindʒo', 'मुझको': 'mindʒo', 'तुझे': 'tidʒdʒo', 'तुम्हें': 'tusijo', 'आपको': 'tusijo', 'उसे': 'tessijo', 'उसको': 'tessijo', 'इसे': 'tessijo', 'हमें': 'əsudʒo', 'हमको': 'əsudʒo', 'उन्हें': 'tijẽdʒo', 'उनको': 'tijẽdʒo' };
const HI_POSS = { 'मेरा': 'mer', 'मेरी': 'mer', 'मेरे': 'mer', 'तेरा': 'ter', 'तेरी': 'ter', 'तेरे': 'ter', 'तुम्हारा': 'tund', 'तुम्हारी': 'tund', 'तुम्हारे': 'tund', 'आपका': 'tund', 'आपकी': 'tund', 'आपके': 'tund', 'उसका': 'ser', 'उसकी': 'ser', 'उसके': 'ser', 'हमारा': 'ind', 'हमारी': 'ind', 'हमारे': 'ind', 'उनका': 'user', 'उनकी': 'user', 'उनके': 'user' };
const POSS_END = { m: 'ɑ', f: 'i', pl: 'ɛ' };
const HI_POST = { 'को': ['-dʒo', 'DAT/ACC'], 'का': ['-rɑ', 'GEN.M'], 'की': ['-ri', 'GEN.F'], 'के': ['-rɛ', 'GEN.PL'], 'से': ['tʰɑũ', 'from/by'], 'में': ['məndʒ', 'in'], 'पर': ['pur', 'on'], 'साथ': ['sɔɡɡi', 'with'] };
const EN_POST = { to: ['-dʒo', 'to'], for: ['-dʒo', 'for'], of: ['-rɑ', 'of'], from: ['tʰɑũ', 'from'], in: ['məndʒ', 'in'], inside: ['məndʒ', 'inside'], on: ['pur', 'on'], at: ['pur', 'at'], with: ['sɔɡɡi', 'with'] };
const Q_EN = { why: 'why', where: 'where', when: 'when' };
const Q_HI = { 'क्यों': 'why', 'कहाँ': 'where', 'कहां': 'where', 'कब': 'when' };
const ADV = { today: ['ədʒ', 'today', 'आज'], now: ['əbbɛ', 'now', 'अब'], tomorrow: ['duttɛ', 'tomorrow', 'कल'], yesterday: ['iː', 'yesterday', 'कल'], 'आज': ['ədʒ', 'today', 'आज'], 'अब': ['əbbɛ', 'now', 'अब'], 'अभी': ['əbbɛ', 'now', 'अभी'], 'सुबह': ['bəɡɡə', 'in the morning', 'सुबह'], morning: ['bəɡɡə', 'in the morning', 'सुबह'], 'रात': ['rɑːti', 'at night', 'रात को'], night: ['rɑːti', 'at night', 'रात को'], 'बहुत': ['bəɖɑ', 'very', 'बहुत'], very: ['bəɖɑ', 'very', 'बहुत'], 'भी': ['bʰi', 'also', 'भी'], also: ['bʰi', 'also', 'भी'], too: ['bʰi', 'too', 'भी'], only: ['hi', 'only', 'ही'], 'ही': ['hi', 'only', 'ही'], here: ['eʈʰi', 'here', 'यहाँ'], 'यहाँ': ['eʈʰi', 'here', 'यहाँ'], 'यहां': ['eʈʰi', 'here', 'यहाँ'] };
const STOP_EN = new Set(['the', 'a', 'an', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'do', 'does', 'did', 'will', 'shall', 'would', 'has', 'have', 'had', 'not', "don't", "doesn't", "didn't", "won't", "isn't", "aren't", "can't", 'cannot', 'no', 'never', 'can', 'could', 'must', 'please', 'up']);
const STOP_HI = new Set(['है', 'हैं', 'हूँ', 'हूं', 'हो', 'था', 'थी', 'थे', 'रहा', 'रही', 'रहे', 'नहीं', 'न', 'ना', 'मत', 'ने', 'क्या', 'सकता', 'सकती', 'सकते', 'लगा', 'लगी', 'लगे', 'गया', 'गयी', 'गई', 'गए', 'चुका', 'चुकी']);

// Pahadi (Kangri / Chambeali) → Hindi, approximate everyday words. Gaddi is a close relative, so many are cognate.
export const PAHADI = {
  'असां': 'हम', 'असें': 'हम', 'असे': 'हम', 'तुसां': 'आप', 'तुसें': 'आप', 'तुसे': 'आप', 'मिंजो': 'मुझे', 'मिजो': 'मुझे', 'तिंजो': 'तुझे', 'तिजो': 'तुझे', 'तिसजो': 'उसे', 'तिन्नी': 'उसने', 'तिन्हां': 'उन्होंने', 'तिसदा': 'उसका', 'तिसदी': 'उसकी', 'साड़ा': 'हमारा', 'तुहाड़ा': 'आपका',
  'कुथु': 'कहाँ', 'कुत्थू': 'कहाँ', 'कुथी': 'कहाँ', 'कदूं': 'कब', 'कधी': 'कब', 'कजो': 'क्यों', 'कजे': 'क्यों', 'कियां': 'कैसे', 'किञ्यां': 'कैसे', 'कुण': 'कौन', 'के': 'क्या', 'क्ये': 'क्या',
  'अज्ज': 'आज', 'अज': 'आज', 'कल्ल': 'कल', 'भ्यागा': 'सुबह', 'भ्याग': 'सुबह', 'संझा': 'शाम', 'हुण': 'अब', 'हुन': 'अब', 'इथी': 'यहाँ', 'इत्थू': 'यहाँ', 'उथी': 'वहाँ',
  'ग्रां': 'गाँव', 'जागत': 'लड़का', 'मुंडू': 'लड़का', 'कुड़ी': 'लड़की', 'जागती': 'लड़की', 'बापू': 'पिता', 'बब्बा': 'पिता', 'अम्मा': 'माँ', 'ईजा': 'माँ', 'ब्वारी': 'बहू', 'पाणी': 'पानी', 'खरा': 'अच्छा', 'बड्डा': 'बड़ा', 'निक्का': 'छोटा', 'भेड्डां': 'भेड़ें', 'बकरू': 'बकरी', 'धार': 'पहाड़',
  'हा': 'है', 'हन': 'हैं', 'हिन': 'हैं', 'नी': 'नहीं', 'नि': 'नहीं', 'मत्त': 'मत',
  'जाणा': 'जाना', 'औणा': 'आना', 'खाणा': 'खाना', 'पीणा': 'पीना', 'दिक्खणा': 'देखना', 'दिखणा': 'देखना', 'गलाणा': 'बोलना', 'सौणा': 'सोना', 'बौणा': 'बैठना', 'करना': 'करना', 'करणा': 'करना', 'लिखणा': 'लिखना', 'पढ़णा': 'पढ़ना', 'चलणा': 'चलना',
  'गलांदा': 'बोलता', 'गलांदी': 'बोलती', 'गलाया': 'बोला', 'दिक्खेया': 'देखा', 'गेया': 'गया', 'गेई': 'गई', 'आया': 'आया', 'खाया': 'खाया', 'कित्ता': 'किया', 'कीता': 'किया', 'पीत्ता': 'पिया',
};
function pahadiToHindi(word) {
  if (PAHADI[word]) return PAHADI[word];
  return word.replace(/णी$/, 'नी').replace(/णे$/, 'ने').replace(/ंदा$/, 'ता').replace(/ंदी$/, 'ती').replace(/ंदे$/, 'ते').replace(/दा$/, 'ता').replace(/दी$/, 'ती').replace(/णा$/, 'ना').replace(/ला$/, 'गा').replace(/ली$/, 'गी');
}

// Hindi verb token → { root, kind }
const HI_IRR = { 'गया': ['जा', 'pfv'], 'गयी': ['जा', 'pfv'], 'गई': ['जा', 'pfv'], 'गए': ['जा', 'pfv'], 'गये': ['जा', 'pfv'], 'किया': ['कर', 'pfv'], 'की': ['कर', 'pfv'], 'किए': ['कर', 'pfv'], 'किये': ['कर', 'pfv'], 'लिया': ['ले', 'pfv'], 'दिया': ['दे', 'pfv'], 'पिया': ['पी', 'pfv'], 'हुआ': ['हो', 'pfv'], 'सोया': ['सो', 'pfv'], 'रोया': ['रो', 'pfv'], 'धोया': ['धो', 'pfv'], 'खाया': ['खा', 'pfv'], 'गाया': ['गा', 'pfv'], 'आया': ['आ', 'pfv'], 'बनाया': ['बना', 'pfv'] };
const HI_SUF = [['ूँगा', 'fut'], ['ूँगी', 'fut'], ['ूंगा', 'fut'], ['ूंगी', 'fut'], ['ऊँगा', 'fut'], ['ऊंगा', 'fut'], ['ऊँगी', 'fut'], ['ेंगे', 'fut'], ['ेंगी', 'fut'], ['एँगे', 'fut'], ['एंगे', 'fut'], ['ेगा', 'fut'], ['ेगी', 'fut'], ['एगा', 'fut'], ['एगी', 'fut'], ['ता', 'ipfv'], ['ती', 'ipfv'], ['ते', 'ipfv'], ['ने', 'inf'], ['ना', 'inf'], ['नी', 'inf'], ['या', 'pfv'], ['यी', 'pfv'], ['ये', 'pfv'], ['िए', 'imp'], ['इए', 'imp'], ['ो', 'imp'], ['ओ', 'imp'], ['ा', 'pfv'], ['ी', 'pfv'], ['े', 'pfv'], ['ई', 'pfv'], ['ए', 'pfv'], ['', 'bare']];
function hiVerb(tok) {
  if (HI_IRR[tok]) return { root: HI_IRR[tok][0], kind: HI_IRR[tok][1] };
  for (const [suf, kind] of HI_SUF) {
    if (suf && !tok.endsWith(suf)) continue;
    const root = suf ? tok.slice(0, -suf.length) : tok;
    if (root && (FORGE_BY_HI[root] || HIV.has(root))) return { root, kind };
  }
  return null;
}
function hiVerbRecord(root) {
  if (FORGE_BY_HI[root]) return FORGE_BY_HI[root];
  const e = pick(HIV.get(root));
  if (!e) return null;
  const base = clean(e.en.split(/[;,/]/)[0]).replace(/^to /, '');
  return verbRecord(e, base);
}

// Noun → forge object / subject record (oblique and ergative stems approximated: final -ɑ → -ɛ, else + ɛ).
function nounRecord(e, en, hi) {
  const g = e.g.split(' ')[0];
  const obl = g.endsWith('ɑ') ? g.slice(0, -1) + 'ɛ' : g.endsWith('i') || g.endsWith('ɛ') ? g : g + 'ɛ';
  return { id: 'n-' + g, en: en || clean(e.en.split(/[;,/]/)[0]), hi: hi || clean(e.hi.split(/[;,/]/)[0]), g, nom: g, erg: obl, sobl: g.endsWith('ɑ') ? g : obl, gen: e.gen || 'm', num: /s$/.test(en || '') && !/ss$/.test(en || '') ? 'pl' : 'sg', p: 3, gl: (en || e.en).split(/[;,/ ]/)[0], approx: true };
}

// ───────────────────────── corpus matching ─────────────────────────
const words = s => clean(s).split(/[\s,]+/).filter(Boolean);
function overlap(a, b) {
  const A = new Set(a), B = new Set(b);
  let n = 0; A.forEach(x => { if (B.has(x)) n++; });
  return (2 * n) / (A.size + B.size || 1);
}
export function corpusMatches(text, lang, k = 3) {
  const w = words(text);
  return SENTENCES.map(s => {
    const target = lang === 'gaddi' ? words(toRoman(plain(s.g))).map(looseKey) : words(lang === 'en' ? s.en : s.hi);
    const src = lang === 'gaddi' ? w.map(x => looseKey(hasDeva(x) ? devaToRoman(x) : /[ɑəɛɔʈɖɳɭɽʃʒ]/.test(x) ? toRoman(x) : x)) : w;
    return { s, score: overlap(src, target) };
  }).sort((a, b) => b.score - a.score).slice(0, k);
}

// ───────────────────────── language detection ─────────────────────────
const IPA_RE = /[ɑəɛɔʈɖɳɭɽʃʒɡʰː̃]/;
export function detect(text) {
  if (IPA_RE.test(text)) return 'gaddi';
  const w = words(text);
  if (!w.length) return 'en';
  if (hasDeva(text)) {
    const pah = w.filter(x => PAHADI[x] && !HI.has(x) && !HI_SUBJ[x]).length;
    const gad = w.filter(x => GK.has(looseKey(devaToRoman(x))) && !HI.has(x) && !HI_SUBJ[x] && !STOP_HI.has(x)).length;
    if (pah > 0 && pah >= gad) return 'pahadi';
    if (gad > w.length / 2) return 'gaddi';
    return 'hi';
  }
  const en = w.filter(x => EN.has(x) || STOP_EN.has(x) || EN_SUBJ[x] || EN_OBJ[x] || enVerbBase(x)).length;
  const gad = w.filter(x => GK.has(looseKey(x))).length;
  return gad > en ? 'gaddi' : 'en';
}

// ───────────────────────── to Gaddi ─────────────────────────
function parseEnglish(text) {
  const raw = text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ?]/g, ' ');
  const isQ = /\?\s*$/.test(text) || (/^(do|does|did|is|are|am|was|were|will|can|have|has)\s+(?!not\b)\w/.test(raw.trim()));
  const caps = new Set(text.split(/\s+/).slice(1).filter(x => /^[A-Z][a-z]/.test(x)).map(x => x.toLowerCase().replace(/[^a-z]/g, '')));
  const w = raw.replace(/\?/g, '').split(/\s+/).filter(Boolean);
  const P = { tokens: [], neg: false, q: 'none', tam: null, subj: null, obj: null, verb: null, adv: null, extras: [] };
  let aux = [], verbIdx = -1;
  const lc = w.join(' ');
  if (/\b(not|n't|never|no)\b|n't\b/.test(lc)) P.neg = true;
  for (let i = 0; i < w.length; i++) {
    let x = w[i];
    if (/n't$/.test(x)) { aux.push(x.replace(/n't$/, '') || x); continue; }
    if (Q_EN[x]) { P.q = Q_EN[x]; continue; }
    if (x === 'what') { P.whatObj = true; continue; }
    if (['will', 'shall', 'am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'has', 'have', 'had', 'can', 'could', 'must', 'be', 'been', 'being'].includes(x)) { aux.push(x); continue; }
    if (STOP_EN.has(x)) continue;
    if ((NAMES[x] || caps.has(x)) && !EN_SUBJ[x]) {
      const rec = NAMES[x] ? { ...SUBJ[NAMES[x]] } : nameRecord(x);
      if (!P.subj && verbIdx < 0) P.subj = rec; else if (!P.obj) P.obj = { ...rec, g: rec.nom }; continue;
    }
    if (!P.subj && EN_SUBJ[x] && verbIdx < 0) { P.subj = { ...SUBJ[EN_SUBJ[x]] }; if (x === 'she') P.subjGen = 'f'; if (x === 'you') P.youSg = true; continue; }
    if (EN_OBJ[x] && verbIdx >= 0) { P.extras.push({ g: EN_OBJ[x], src: x, gl: x.toUpperCase() + '.DAT', known: true, after: 'obj' }); continue; }
    if (EN_POSS[x] && w[i + 1]) { P.poss = EN_POSS[x]; P.possSrc = x; continue; }
    if (ADV[x]) { if (!P.adv && ['today', 'now', 'tomorrow', 'yesterday', 'morning', 'night'].includes(x)) P.adv = { id: x, g: ADV[x][0], en: ADV[x][1], hi: ADV[x][2] }; else P.extras.push({ g: ADV[x][0], src: x, gl: x, known: true }); continue; }
    if (EN_POST[x] && w[i + 1]) { P.pendingPost = EN_POST[x]; continue; }
    // verb?
    const two = x + ' ' + (w[i + 1] || '');
    const base = verbIdx < 0 ? (EN.has(two) && EN.get(two).some(e => e.pos === 'v') ? two : enVerbBase(x)) : null;
    if (base && verbIdx < 0 && (P.subj || i > 0 || aux.length || !EN.has(x) || (EN.get(x) || []).every(e => e.pos === 'v'))) {
      const e = pick((EN.get(base) || []).filter(e => e.pos === 'v'));
      const f = FORGE_BY_EN[base.split(' ')[0]];
      P.verb = f || (e && verbRecord(e, base));
      if (P.verb) {
        verbIdx = i; if (base.includes(' ')) i++;
        P.vform = x;
        continue;
      }
    }
    // noun / adjective
    const e = pick(EN.get(x) || EN.get(x.replace(/s$/, '')) || EN.get(x.replace(/es$/, '')));
    if (e && e.pos === 'n') {
      const rec = nounRecord(e, x);
      if (P.pendingPost) { P.extras.push({ g: (P.poss ? P.poss + POSS_END[rec.gen === 'f' ? 'f' : 'm'] + ' ' : '') + rec.g + (P.pendingPost[0].startsWith('-') ? P.pendingPost[0] : ' ' + P.pendingPost[0]), src: (P.possSrc ? P.possSrc + ' ' : '') + x, gl: x + ' ' + P.pendingPost[1], known: true }); P.pendingPost = null; P.poss = null; P.possSrc = null; continue; }
      if (P.poss) { rec.g = P.poss + POSS_END[rec.num === 'pl' ? 'pl' : rec.gen === 'f' ? 'f' : 'm'] + ' ' + rec.g; rec.nom = rec.g; rec.en = P.possSrc + ' ' + rec.en; P.poss = null; P.possSrc = null; }
      if (!P.subj && verbIdx < 0) P.subj = rec; else if (!P.obj) P.obj = rec; else P.extras.push({ g: rec.g, src: x, gl: x, known: true });
      continue;
    }
    if (e) { P.extras.push({ g: e.g, src: x, gl: clean(e.en.split(/[;,/]/)[0]), known: true, pos: e.pos }); continue; }
    if (x === 'what') continue;
    P.extras.push({ g: x, src: x, gl: '?', known: false });
  }
  // tense / aspect from auxiliaries + verb form
  const a = aux.join(' '), vf = P.vform || '';
  if (/\b(can|could)\b/.test(a)) P.tam = 'can';
  else if (/\b(will|shall)\b/.test(a)) P.tam = 'fut';
  else if (/\bhad\b/.test(a) && !/ing$/.test(vf)) P.tam = 'pluprf';
  else if (/\b(has|have)\b/.test(a) && !/ing$/.test(vf)) P.tam = 'prf';
  else if (/\bmust\b/.test(a) && /ing$/.test(vf)) P.tam = 'epis';
  else if (/ing$/.test(vf) && /\b(was|were)\b/.test(a)) P.tam = 'pastprog';
  else if (/ing$/.test(vf)) P.tam = 'prog';
  else if (/\bdid\b/.test(a) || PAST_FORMS.has(vf) || (/ed$/.test(vf) && !/\b(do|does)\b/.test(a))) P.tam = 'pfv';
  else if (!P.subj && !isQ && P.verb && (verbIdx === 0 || /^(do not|don't|please|never)\b/.test(raw.trim()))) P.tam = 'imp';
  else P.tam = 'hab';
  if (P.tam === 'imp') P.subj = { ...SUBJ['2sg'] };
  if (isQ && P.q === 'none' && !P.whatObj) P.q = 'yn';
  if (P.youSg && P.tam !== 'imp') P.subj = { ...SUBJ['2hon'] };
  P.copula = !P.verb && /\b(is|am|are|was|were)\b/.test(a) ? (/\b(was|were)\b/.test(a) ? 'past' : 'pres') : null;
  return P;
}

function parseHindi(text, pahadi) {
  let w = text.replace(/[।|!.,]/g, ' ').replace(/\?/g, ' ? ').split(/\s+/).filter(Boolean);
  const notes = [];
  if (pahadi) {
    const conv = w.map(x => (x === '?' ? x : pahadiToHindi(x)));
    const changed = w.map((x, i) => x !== conv[i] ? `${x} → ${conv[i]}` : null).filter(Boolean);
    if (changed.length) notes.push('Pahadi read as: ' + changed.join(', '));
    w = conv;
  }
  const isQ = w.includes('?');
  w = w.filter(x => x !== '?');
  const P = { tokens: [], neg: false, q: 'none', tam: null, subj: null, obj: null, verb: null, adv: null, extras: [], notes, erg: false };
  let vinfo = null, hasHai = false, hasTha = false, rah = false, sak = false, lag = false, mat = false;
  const AUXW = new Set(['है', 'हैं', 'हूँ', 'हूं', 'हो', 'था', 'थी', 'थे', 'रहा', 'रही', 'रहे', 'ने', 'को', 'का', 'की', 'के', 'से', 'में', 'पर']);
  let mainV = -1;
  for (let j = w.length - 1; j >= 0; j--) { if (AUXW.has(w[j]) || /^सक|^लग[ाीे]$|^चुक/.test(w[j])) continue; const v = hiVerb(w[j]); if (v && hiVerbRecord(v.root)) { mainV = j; break; } if (!HI_SUBJ[w[j]]) break; }
  if (w.some(x => ['रही', 'थी'].includes(x)) || (mainV >= 0 && /(ती|गी|ूँगी|ूंगी|ऊँगी)$/.test(w[mainV]))) P.subjGen = 'f';
  for (let i = 0; i < w.length; i++) {
    const x = w[i], nx = w[i + 1];
    if (i === 0 && x === 'क्या' && isQ) { P.q = 'yn'; continue; }
    if (x === 'क्या') { P.whatObj = true; continue; }
    if (Q_HI[x]) { P.q = Q_HI[x]; continue; }
    if (['नहीं', 'न', 'ना'].includes(x)) { P.neg = true; continue; }
    if (x === 'मत') { P.neg = true; mat = true; continue; }
    if (['है', 'हैं', 'हूँ', 'हूं', 'हो'].includes(x) && vinfo) { hasHai = true; continue; }
    if (['है', 'हैं', 'हूँ', 'हूं'].includes(x)) { hasHai = true; continue; }
    if (['था', 'थी', 'थे'].includes(x)) { hasTha = true; continue; }
    if (['रहा', 'रही', 'रहे'].includes(x)) { rah = true; continue; }
    if (/^सक/.test(x)) { sak = true; continue; }
    if (/^लग[ाीे]$/.test(x) && vinfo) { lag = true; continue; }
    if (x === 'ने') { P.erg = true; continue; }
    if (HI_SUBJ[x] && !P.subj) { P.subj = { ...SUBJ[HI_SUBJ[x]] }; if (/ने$/.test(x)) P.erg = true; continue; }
    if (HI_OBJ[x]) { if (i === 0 && !P.subj) P.datSubj = { g: HI_OBJ[x], src: x }; else P.extras.push({ g: HI_OBJ[x], src: x, gl: 'DAT', known: true }); continue; }
    if (HI_POSS[x] && nx) { P.poss = HI_POSS[x]; P.possSrc = x; continue; }
    if (ADV[x]) { if (!P.adv && ['आज', 'अब', 'अभी', 'सुबह', 'रात'].includes(x)) P.adv = { id: x, g: ADV[x][0], en: ADV[x][1], hi: ADV[x][2] }; else P.extras.push({ g: ADV[x][0], src: x, gl: ADV[x][1], known: true }); continue; }
    if (x === 'कल') { P.adv = { id: 'kal', g: '', en: '', hi: 'कल', kal: true }; continue; }
    if (HI_POST[x]) {
      const last = P.extras[P.extras.length - 1];
      if (P.lastNoun) { const n = P.lastNoun; n.post = HI_POST[x]; }
      else if (last) { last.g += HI_POST[x][0].startsWith('-') ? HI_POST[x][0] : ' ' + HI_POST[x][0]; }
      continue;
    }
    P.lastNoun = null;
    // verb: prefer the last verb-looking token; nouns like खाना are nouns unless sentence-final-ish
    if (i === mainV) { P.verb = hiVerbRecord(hiVerb(x).root); vinfo = hiVerb(x); continue; }
    if (NAMES[x] || (!HI.has(x) && !P.subj && i < mainV && i === 0)) {
      const rec = NAMES[x] ? { ...SUBJ[NAMES[x]] } : nameRecord(x);
      if (nx === 'ने') { P.erg = true; i++; }
      if (!P.subj) P.subj = rec; else if (!P.obj) P.obj = { ...rec, g: rec.nom };
      continue;
    }
    const cand = HI.get(x) || [];
    const nounE = pick(cand.filter(e => e.pos === 'n')) || pick(cand) || (i < mainV && /ना$/.test(x) ? null : null);
    if (nounE && nounE.pos === 'n') {
      const rec = nounRecord(nounE, null, x);
      if (P.poss) { rec.g = P.poss + POSS_END[rec.gen === 'f' ? 'f' : 'm'] + ' ' + rec.g; rec.nom = rec.g; rec.hi = P.possSrc + ' ' + rec.hi; P.poss = null; }
      const nextIsPost = HI_POST[nx] || nx === 'ने';
      if (nx === 'ने' && !P.subj) { P.subj = rec; continue; }
      if (nextIsPost && nx !== 'को') { P.extras.push({ g: rec.g + (HI_POST[nx][0].startsWith('-') ? HI_POST[nx][0] : ' ' + HI_POST[nx][0]), src: x + ' ' + nx, gl: rec.en + ' ' + HI_POST[nx][1], known: true }); i++; continue; }
      if (!P.subj && !vinfo && !P.datSubj) P.subj = rec;
      else if (!P.obj) { P.obj = rec; if (nx === 'को') { rec.dat = true; i++; } }
      else P.extras.push({ g: rec.g, src: x, gl: rec.en, known: true });
      continue;
    }
    if (nounE) { P.extras.push({ g: nounE.g, src: x, gl: clean(nounE.en.split(/[;,/]/)[0]), known: true, pos: nounE.pos }); continue; }
    P.extras.push({ g: x, src: x, gl: '?', known: false });
  }
  if (P.erg && P.subj && P.subj.id === '3sg' && !P.subjGen) P.subjGen = 'm';
  if (P.adv && P.adv.kal) {
    P.adv = vinfo && vinfo.kind === 'fut' ? { id: 'tomorrow', g: 'duttɛ', en: 'tomorrow', hi: 'कल' } : { id: 'yesterday', g: 'iː', en: 'yesterday', hi: 'कल' };
  }
  const kind = vinfo ? vinfo.kind : null;
  P.vkind = kind;
  if (sak) P.tam = 'can';
  else if (lag) P.tam = 'incho';
  else if (rah) P.tam = hasTha ? 'pastprog' : 'prog';
  else if (kind === 'fut') P.tam = 'fut';
  else if (kind === 'ipfv') P.tam = 'hab';
  else if (kind === 'imp' || mat || (kind === 'bare' && !P.subj)) P.tam = 'imp';
  else if (kind === 'pfv') P.tam = hasHai ? 'prf' : hasTha ? 'pluprf' : 'pfv';
  else P.tam = 'hab';
  if (P.tam === 'imp' && (!P.subj || P.subj.p !== 2)) { if (P.subj && !P.obj) P.obj = null; P.subj = { ...SUBJ[P.subj && P.subj.hon ? '2hon' : '2sg'] }; }
  if (isQ && P.q === 'none' && !P.whatObj) P.q = 'yn';
  P.copula = !P.verb && (hasHai || hasTha) ? (hasTha ? 'past' : 'pres') : null;
  return P;
}

function render(P) {
  const notes = [...(P.notes || [])];
  // Copular sentence: SUBJ PRED (NEG) hɑ/hin/tʰu…
  if (P.copula && P.subj) {
    const s = P.subj, pl = s.num === 'pl' || s.hon;
    const pred = [P.obj && P.obj.nom, ...P.extras.map(x => x.g)].filter(Boolean);
    const aux = P.copula === 'past' ? (pl ? 'tʰijɛ' : (P.subjGen === 'f' || s.gen === 'f') ? 'tʰi' : 'tʰu') : pl ? 'hin' : 'hɑ';
    const out = [P.q === 'yn' ? 'kɛ' : '', s.nom, P.adv && P.adv.g, ...pred, P.neg ? 'ni' : '', aux].filter(Boolean);
    notes.push('Copular sentence: the predicate comes before the indicative ' + (P.copula === 'past' ? 'past auxiliary.' : 'hɑ/hin.') + (P.neg ? ' Negation ni sits before the auxiliary (or use nətʰi “is not”).' : ''));
    return { ipa: out.join(' '), method: 'grammar', notes, unknown: P.extras.filter(x => !x.known).map(x => x.src) };
  }
  if (!P.verb) return null;
  if (P.datSubj) {
    // Dative experiencer + infinitive = obligation ("I have to …"); the verb agrees with the object.
    const o = P.obj, a = o ? (o.num === 'pl' ? 'ɛ' : o.gen === 'f' ? 'i' : 'ɑ') : 'ɑ';
    const ipa = [P.datSubj.g, P.adv && P.adv.g, ...P.extras.map(x => x.known ? x.g : `[${x.src}]`), o && o.nom, P.neg ? 'nɑ' : '', `${P.verb.fut || P.verb.g}-ɳ-${a}`, o && o.num === 'pl' ? 'hin' : 'hɑ'].filter(Boolean).join(' ');
    notes.push('<b>Dative subject + infinitive</b> expresses obligation (“I have to …”). The experiencer takes -dʒo and the verb agrees with the object (pattern inferred from the grammar; check with a speaker).');
    return { ipa, method: 'grammar', notes, unknown: P.extras.filter(x => !x.known).map(x => x.src) };
  }
  if (!P.subj && P.tam !== 'imp') {
    const k = P.extras.findIndex(x => x.known && ['n', 'adj'].includes(x.pos));
    if (k === 0) { const x = P.extras.splice(0, 1)[0]; P.subj = { id: 'x', gl: x.gl, en: x.gl, hi: x.src, nom: x.g, erg: x.g.replace(/ɑ$/, 'ɛ'), sobl: x.g, num: 'sg', gen: 'm', p: 3, approx: true }; }
  }
  const subj = P.subj || (P.tam === 'imp' ? SUBJ['2sg'] : SUBJ['3sg']);
  if (!P.subj && P.tam !== 'imp') notes.push('No subject found; assumed “he/she”.');
  let obj = 'none';
  if (P.obj) obj = { ...P.obj, g: P.obj.dat ? P.obj.nom + '-dʒo' : P.obj.nom };
  if (P.whatObj) obj = { id: 'what', en: 'what', hi: 'क्या', g: 'kɛ', gen: 'm', num: 'sg', wh: true };
  const verb = P.verb.tr || obj === 'none' ? P.verb : { ...P.verb, tr: 1 };
  const r = forge({ subj, gender: P.subjGen || subj.gen || 'm', verb: obj !== 'none' && !verb.tr ? { ...verb, tr: 1 } : verb, obj, tam: P.tam, neg: P.neg, q: P.q, adv: P.adv || 'none' });
  // splice extras (dative pronouns, PPs, adjectives, unknowns) before the object/verb
  if (P.extras.length) {
    const ex = P.extras.map(x => x.known ? x.g : `[${x.src}]`);
    const words = r.words.map(w => w.g);
    let vi = (P.q === 'yn' ? 1 : 0) + (P.tam === 'imp' ? 0 : 1) + (P.adv && P.adv.g ? 1 : 0);
    words.splice(Math.min(vi, words.length - 1), 0, ...ex);
    r.ipa = words.join(' ');
  }
  if (subj.approx && ['pfv', 'prf', 'pluprf', 'fut'].includes(P.tam)) notes.push('Ergative/oblique noun stems are approximated (real stems may geminate, e.g. rɑm → rəmmɛ).');
  return { ipa: r.ipa, method: 'grammar', notes: notes.concat(r.notes), gloss: r.words, back: { en: r.en, hi: r.hi }, unknown: P.extras.filter(x => !x.known).map(x => x.src) };
}

function glossOnly(text, lang) {
  const w = lang === 'en' ? words(text) : text.replace(/[।?!.,]/g, ' ').split(/\s+/).filter(Boolean).map(x => lang === 'pahadi' ? pahadiToHindi(x) : x);
  const toks = w.map(x => {
    if (lang === 'en' && STOP_EN.has(x)) return null;
    if (lang !== 'en' && STOP_HI.has(x)) return { g: { 'है': 'hɑ', 'हैं': 'hin', 'था': 'tʰu', 'थी': 'tʰi', 'थे': 'tʰijɛ', 'नहीं': 'nɑ', 'न': 'nɑ', 'मत': 'mət', 'क्या': 'kɛ' }[x] || null, src: x, known: true };
    const e = pick(lang === 'en' ? EN.get(x) || EN.get(x.replace(/s$/, '')) : HI.get(x) || HIV.get(x));
    return e ? { g: e.g, src: x, known: true } : { g: `[${x}]`, src: x, known: false };
  }).filter(t => t && t.g);
  return { ipa: toks.map(t => t.g).join(' '), method: 'gloss', notes: ['Word-by-word gloss: grammar could not be parsed, so endings and word order are not adjusted.'], unknown: toks.filter(t => !t.known).map(t => t.src) };
}

// ───────────────────────── from Gaddi ─────────────────────────
const G_SUFFIXES = [['urɑ', 'PRF.M'], ['uri', 'PRF.F'], ['urɛ', 'PRF.PL'], ['dɑ', 'IPFV.M'], ['di', 'IPFV.F'], ['dɛ', 'IPFV.PL'], ['ɳɑ', 'FUT/INF.M'], ['ɳi', 'FUT/INF.F'], ['ɳɛ', 'FUT/INF.PL'], ['ɭɭɑ', 'EPIS'], ['dʒo', 'DAT'], ['jo', 'DAT'], ['rɑ', 'GEN.M'], ['ri', 'GEN.F'], ['rɛ', 'GEN.PL'], ['u', 'PFV.M'], ['i', 'PFV.F'], ['ɛ', 'PL/ERG'], ['ɑ', 'M']]
  .map(([s, l]) => [ipaKey(s), l]);
const MORPH = { d: 'IPFV', ur: 'PRF', 'ɳ': 'FUT', 'ɭɭ': 'EPIS', 'ɑ': 'M', i: 'F', 'ɛ': 'PL', u: 'PFV', 'dʒo': 'DAT', o: 'DAT', 'rɑ': 'GEN', ri: 'GEN.F', 'rɛ': 'GEN.PL', 'tʰɑũ': 'ABL', te: 'INS', hi: 'only' };
GK.set('ram', [{ g: 'rɑm', en: 'Ram', hi: 'राम', pos: 'n', src: 'name' }]);
GK.set('sita', [{ g: 'sitɑ', en: 'Sita', hi: 'सीता', pos: 'n', src: 'name' }]);
function fromGaddi(text) {
  const w = text.replace(/[।?!.,]/g, ' ').split(/\s+/).filter(Boolean);
  const out = w.map(x => {
    let tag = '';
    if (/-/.test(x) && IPA_RE.test(x)) { const [r, ...m] = x.split('-'); tag = m.map(s => MORPH[s] || s).join('.'); x = r; }
    const roman = hasDeva(x) ? devaToRoman(x) : IPA_RE.test(x) ? toRoman(x) : x;
    const k = looseKey(roman);
    let e = pickG(GK.get(k));
    if (!e) for (const [kk, l] of G_SUFFIXES) { if (kk && k.endsWith(kk) && k.length > kk.length + 1 && GK.has(k.slice(0, -kk.length))) { e = pickG(GK.get(k.slice(0, -kk.length))); tag = tag || l; break; } }
    const en = e ? clean(e.en.split(/[;]/)[0]) : '?', hi = e ? clean(e.hi.split(/[;]/)[0]) : '?';
    return { src: x, en: en + (tag ? ` (${tag})` : ''), hi, known: !!e, g: e && e.g };
  });
  return { en: out.map(t => t.en).join(' · '), hi: out.map(t => t.hi).join(' · '), tokens: out };
}

// ───────────────────────── public API ─────────────────────────
export function translate(text, from = 'auto') {
  text = (text || '').trim();
  if (!text) return null;
  const lang = from === 'auto' ? detect(text) : from;
  const res = { lang, input: text };
  if (lang === 'gaddi') {
    const m = corpusMatches(text, 'gaddi');
    Object.assign(res, fromGaddi(text), { matches: m.filter(x => x.score > 0.25) });
    if (m[0] && m[0].score > 0.75) { res.method = 'corpus'; res.en = m[0].s.en; res.hi = m[0].s.hi; res.source = m[0].s; }
    else res.method = 'gloss';
    return res;
  }
  const cl = lang === 'pahadi' ? 'hi' : lang;
  const m = corpusMatches(lang === 'pahadi' ? text.split(/\s+/).map(pahadiToHindi).join(' ') : text, cl);
  res.matches = m.filter(x => x.score > 0.3);
  if (m[0] && m[0].score >= 0.72) {
    Object.assign(res, { ipa: m[0].s.g, method: 'corpus', source: m[0].s, notes: ['Authentic sentence from “A Grammar of Gaddi”.'], gloss: m[0].s.gl });
  } else {
    let r = null;
    try { r = render(lang === 'en' ? parseEnglish(text) : parseHindi(text, lang === 'pahadi')); } catch (err) { console.warn('translate parse failed', err); }
    Object.assign(res, r || glossOnly(text, lang));
  }
  res.plain = plain(res.ipa);
  res.deva = toDeva(res.plain.replace(/[[\]]/g, ''));
  res.roman = toRoman(res.plain);
  res.confidence = res.method === 'corpus' ? 'high' : res.method === 'grammar' ? (res.unknown && res.unknown.length ? 'low' : 'medium') : 'low';
  return res;
}

// Quick lexicon search in any language, used by the dictionary and camera lens.
export function lookup(q, limit = 30) {
  q = (q || '').trim().toLowerCase();
  if (!q) return [];
  const k = looseKey(hasDeva(q) ? devaToRoman(q) : q);
  return LEXICON.map(e => {
    let s = 0;
    const ens = e.en.toLowerCase().split(/[;,/]/).map(clean);
    if (ens.includes(q)) s = 10; else if (ens.some(x => x.startsWith(q))) s = 6; else if (e.en.toLowerCase().includes(q)) s = 3;
    if (hasDeva(q)) { const his = e.hi.split(/[;,/]/).map(clean); if (his.includes(q)) s = Math.max(s, 10); else if (e.hi.includes(q)) s = Math.max(s, 5); }
    const gk = ipaKey(e.g);
    if (gk === k) s = Math.max(s, 9); else if (k.length > 1 && gk.startsWith(k)) s = Math.max(s, 5); else if (k.length > 2 && similarity(gk, k) > 0.7) s = Math.max(s, 2);
    return { e, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map(x => x.e);
}
export const findByEnglish = w => pick(EN.get(clean(w)));
