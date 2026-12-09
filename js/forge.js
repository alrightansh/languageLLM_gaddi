// Sentence Forge: a rule-based generator for Gaddi clauses, following the verb templates,
// split-ergative case system and agreement rules described in "A Grammar of Gaddi" (Ch. 3–5).
// Output is a learning aid: real speech varies, especially the free "Gend" -u/-i of the perfective.

export const SUBJECTS = [
  { id: '1sg', en: 'I', hi: 'मैं', hiErg: 'मैंने', nom: 'əũ', erg: 'mei', sobl: 'mu', num: 'sg', p: 1, genderable: true },
  { id: '2sg', en: 'you', hi: 'तू', hiErg: 'तूने', nom: 'tu', erg: 'tei', sobl: 'tu', num: 'sg', p: 2, genderable: true, soblNote: 'No subject-oblique form is recorded for “you (sg.)”; nominative used.' },
  { id: '3sg', en: 'he', enF: 'she', hi: 'वह', hiErg: 'उसने', nom: 'so', erg: 'tinni', sobl: 'tɛs', num: 'sg', p: 3, genderable: true },
  { id: '1pl', en: 'we', hi: 'हम', hiErg: 'हमने', nom: 'əsɛ', erg: 'ahɛ', sobl: 'su', num: 'pl', p: 1 },
  { id: '2hon', en: 'you (respectful)', hi: 'आप', hiErg: 'आपने', nom: 'tussɛ', erg: 'tussɛ', sobl: 'tussu', num: 'pl', hon: true, p: 2 },
  { id: '3pl', en: 'they', hi: 'वे', hiErg: 'उन्होंने', nom: 'ɑho', erg: 'tiɳje', sobl: 'ɑho', num: 'pl', p: 3, soblNote: 'No subject-oblique form is recorded for “they”; nominative used.' },
  { id: 'ram', en: 'Ram', hi: 'राम', hiErg: 'राम ने', nom: 'rɑm', erg: 'rəmmɛ', sobl: 'rəmmɑ', num: 'sg', gen: 'm', p: 3 },
  { id: 'sita', en: 'Sita', hi: 'सीता', hiErg: 'सीता ने', nom: 'sitɑ', erg: 'sitɛ', sobl: 'sitɑ', num: 'sg', gen: 'f', p: 3 },
  { id: 'mother', en: 'Mother', hi: 'माँ', hiErg: 'माँ ने', nom: 'əmmɑ', erg: 'əmme', sobl: 'əmme', num: 'sg', gen: 'f', p: 3 },
  { id: 'child', en: 'the child', hi: 'बच्चा', hiErg: 'बच्चे ने', nom: 'nikkɑ', erg: 'nikkɛ', sobl: 'nikke', num: 'sg', gen: 'm', p: 3 },
];

export const OBJECTS = [
  { id: 'none', en: '', hi: '', g: '', gen: 'm', num: 'sg' },
  { id: 'food', en: 'food', hi: 'खाना', g: 'kʰɑɳɑ', gen: 'm', num: 'sg' },
  { id: 'roti', en: 'the roti', hi: 'रोटी', g: 'roʈi', gen: 'f', num: 'sg' },
  { id: 'apple', en: 'an apple', hi: 'सेब', g: 'seb', gen: 'm', num: 'sg' },
  { id: 'mango', en: 'the mango', hi: 'आम', g: 'əmb', gen: 'm', num: 'sg' },
  { id: 'water', en: 'water', hi: 'पानी', g: 'pɑɳi', gen: 'm', num: 'sg' },
  { id: 'letter', en: 'a letter', hi: 'चिट्ठी', g: 'tʃiʈʈʰi', gen: 'f', num: 'sg' },
  { id: 'book', en: 'the book', hi: 'किताब', g: 'kitɑːb', gen: 'f', num: 'sg' },
  { id: 'newspaper', en: 'the newspaper', hi: 'अख़बार', g: 'əkhbɑr', gen: 'f', num: 'sg' },
  { id: 'song', en: 'a song', hi: 'गाना', g: 'ɡɑɳɑ', gen: 'm', num: 'sg' },
  { id: 'work', en: 'the work', hi: 'काम', g: 'kəm', gen: 'm', num: 'sg' },
  { id: 'clothes', en: 'the clothes', hi: 'कपड़े', g: 'tʃɛʈɛ', gen: 'm', num: 'pl' },
  { id: 'dogs', en: 'the dogs', hi: 'कुत्ते', g: 'kutʰɛ', gen: 'm', num: 'pl' },
  { id: 'house', en: 'the house', hi: 'घर', g: 'ɡʰər', gen: 'm', num: 'sg' },
  { id: 'what', en: 'what', hi: 'क्या', g: 'kɛ', gen: 'm', num: 'sg', wh: true },
];

// root: citation root; ipfv/pfv/prf/fut/imp: stem overrides; en: [base, 3sg, past, pp, ing]; hi: [root, perfective m.sg]
export const VERBS = [
  { id: 'eat', g: 'kʰɑ', pfv: 'kʰə', tr: 1, en: ['eat', 'eats', 'ate', 'eaten', 'eating'], hi: ['खा', 'खाया'], obj: 'roti' },
  { id: 'drink', g: 'pi', tr: 1, en: ['drink', 'drinks', 'drank', 'drunk', 'drinking'], hi: ['पी', 'पिया'], obj: 'water' },
  { id: 'write', g: 'likʰ', tr: 1, en: ['write', 'writes', 'wrote', 'written', 'writing'], hi: ['लिख', 'लिखा'], obj: 'letter' },
  { id: 'read', g: 'pəɽ', tr: 1, en: ['read', 'reads', 'read', 'read', 'reading'], hi: ['पढ़', 'पढ़ा'], obj: 'book' },
  { id: 'see', g: 'her', tr: 1, en: ['see', 'sees', 'saw', 'seen', 'seeing'], hi: ['देख', 'देखा'], obj: 'dogs' },
  { id: 'buy', g: 'kʰərid', tr: 1, en: ['buy', 'buys', 'bought', 'bought', 'buying'], hi: ['ख़रीद', 'ख़रीदा'], obj: 'book' },
  { id: 'cut', g: 'bəɖ', imp: 'bəɖɖ', tr: 1, en: ['cut', 'cuts', 'cut', 'cut', 'cutting'], hi: ['काट', 'काटा'], obj: 'mango' },
  { id: 'make', g: 'bəɳɑ', tr: 1, en: ['make', 'makes', 'made', 'made', 'making'], hi: ['बना', 'बनाया'], obj: 'food' },
  { id: 'wash', g: 'dʰo', tr: 1, en: ['wash', 'washes', 'washed', 'washed', 'washing'], hi: ['धो', 'धोया'], obj: 'clothes' },
  { id: 'sing', g: 'ɡɑ', tr: 1, en: ['sing', 'sings', 'sang', 'sung', 'singing'], hi: ['गा', 'गाया'], obj: 'song' },
  { id: 'do', g: 'kər', tr: 1, en: ['do', 'does', 'did', 'done', 'doing'], hi: ['कर', 'किया'], obj: 'work' },
  { id: 'laugh', g: 'həs', tr: 0, en: ['laugh', 'laughs', 'laughed', 'laughed', 'laughing'], hi: ['हँस', 'हँसा'] },
  { id: 'wake', g: 'uʈʰ', tr: 0, en: ['wake up', 'wakes up', 'woke up', 'woken up', 'waking up'], hi: ['उठ', 'उठा'] },
  { id: 'walk', g: 'tʃəl', tr: 0, en: ['walk', 'walks', 'walked', 'walked', 'walking'], hi: ['चल', 'चला'] },
  { id: 'play', g: 'kʰel', tr: 0, en: ['play', 'plays', 'played', 'played', 'playing'], hi: ['खेल', 'खेला'] },
  { id: 'cry', g: 'ro', tr: 0, en: ['cry', 'cries', 'cried', 'cried', 'crying'], hi: ['रो', 'रोया'] },
  { id: 'sleep', g: 'so', fut: 'su', pfv: 'sut', prf: 'sut', tr: 0, en: ['sleep', 'sleeps', 'slept', 'slept', 'sleeping'], hi: ['सो', 'सोया'] },
  { id: 'go', g: 'ɡɑ', ipfv: 'ɡən', pfv: 'ɡ', prf: 'ɡətʃʰ', imp: 'ɡətʃtʃʰ', tr: 0, en: ['go', 'goes', 'went', 'gone', 'going'], hi: ['जा', 'गया'] },
  { id: 'dance', g: 'nətʃ', tr: 0, en: ['dance', 'dances', 'danced', 'danced', 'dancing'], hi: ['नाच', 'नाचा'] },
  { id: 'swim', g: 'tər', tr: 0, en: ['swim', 'swims', 'swam', 'swum', 'swimming'], hi: ['तैर', 'तैरा'] },
];

export const TAMS = [
  { id: 'hab', en: 'Present habitual', hi: 'सामान्य वर्तमान (खाता है)', desc: 'imperfective -d- + indicative' },
  { id: 'prog', en: 'Present progressive', hi: 'अपूर्ण वर्तमान (खा रहा है)', desc: 'V-Gend + kər-d- + indicative' },
  { id: 'pastprog', en: 'Past progressive', hi: 'अपूर्ण भूत (खा रहा था)', desc: 'V-Gend + kər-d- + tʰu/tʰi/tʰijɛ' },
  { id: 'fut', en: 'Future', hi: 'भविष्य (खाएगा)', desc: 'subject-oblique + V-ɳ-AGR' },
  { id: 'pfv', en: 'Simple past (perfective)', hi: 'सामान्य भूत (खाया)', desc: 'V-u/i/ɛ; ergative if transitive' },
  { id: 'prf', en: 'Present perfect', hi: 'आसन्न भूत (खाया है)', desc: 'V-ur-AGR + indicative; ergative if transitive' },
  { id: 'pluprf', en: 'Past perfect', hi: 'पूर्ण भूत (खाया था)', desc: 'V-ur-AGR + past auxiliary' },
  { id: 'epis', en: 'Presumptive (must be …-ing)', hi: 'संभाव्य (खा रहा होगा)', desc: 'V-d-AGR + ho-ɭɭ-AGR' },
  { id: 'incho', en: 'Inchoative (beginning to)', hi: 'आरंभ (खाने लगा है)', desc: 'V-ɳ-ɑ/ɛ + ləɡ-ur-AGR' },
  { id: 'can', en: 'Ability (can)', hi: 'सकना (खा सकता है)', desc: 'V-i + sək-d-AGR' },
  { id: 'imp', en: 'Command', hi: 'आज्ञा (खाओ)', desc: 'root + ɑ/i/ɛ' },
];

export const ADVERBS = [
  { id: 'none', g: '', en: '', hi: '' },
  { id: 'today', g: 'ədʒ', en: 'today', hi: 'आज' },
  { id: 'now', g: 'əbbɛ', en: 'now', hi: 'अब' },
  { id: 'tomorrow', g: 'duttɛ', en: 'tomorrow', hi: 'कल' },
  { id: 'yesterday', g: 'iː', en: 'yesterday', hi: 'कल' },
  { id: 'night', g: 'rɑːti', en: 'at night', hi: 'रात को' },
  { id: 'morning', g: 'bəɡɡə', en: 'in the morning', hi: 'सुबह' },
];

export const QUESTIONS = [
  { id: 'none', en: 'Statement' }, { id: 'yn', en: 'Yes / no question (kɛ)' }, { id: 'why', en: 'Why? (kəjo)', g: 'kəjo', w: 'why', hi: 'क्यों' },
  { id: 'where', en: 'Where? (kəɖi)', g: 'kəɖi', w: 'where', hi: 'कहाँ' }, { id: 'when', en: 'When? (kəɳe)', g: 'kəɳe', w: 'when', hi: 'कब' },
];

const AGR = { m: 'ɑ', f: 'i', pl: 'ɛ' };
const PFV = { m: 'u', f: 'i', pl: 'ɛ' };
const PAST = { m: 'tʰ-u', f: 'tʰ-i', pl: 'tʰi-jɛ' };
const IND = { sg: 'hɑ', pl: 'hin' };
const LAB = { m: 'M', f: 'F', pl: 'PL' };

// Feature bundle → agreement slot, applying Honorificity > Number > Gender.
export const slot = ({ gen = 'm', num = 'sg', hon = false }) => (hon || num === 'pl' ? 'pl' : gen === 'f' ? 'f' : 'm');

export function forge({ subj, gender = 'm', verb, obj = 'none', tam = 'hab', neg = false, q = 'none', adv = 'none' }) {
  // subj / verb / obj may be ids from the tables above or ready-made objects (used by the translator).
  const S = typeof subj === 'object' ? subj : SUBJECTS.find(s => s.id === subj);
  const V = typeof verb === 'object' ? verb : VERBS.find(v => v.id === verb);
  let O = (typeof obj === 'object' ? obj : OBJECTS.find(o => o.id === obj)) || OBJECTS[0];
  if (!V.tr) O = OBJECTS[0];
  const A = (typeof adv === 'object' ? adv : ADVERBS.find(a => a.id === adv)) || ADVERBS[0];
  const Q = QUESTIONS.find(x => x.id === q);
  const sGen = S.gen || gender;
  const sFeat = { gen: sGen, num: S.num, hon: !!S.hon };
  const oFeat = { gen: O.gen, num: O.num };
  const hasObj = O.id !== 'none';
  const notes = [];
  const words = []; // { g, gl } items, pushed in surface order
  const W = (g, gl) => g && words.push({ g, gl });

  // ── Case of the subject (split ergativity / subject-oblique) ──
  const ergative = V.tr && hasObj && (tam === 'pfv' || tam === 'prf' || tam === 'pluprf');
  const subjObl = tam === 'fut';
  let subjForm = S.nom, subjGl = (S.gl || S.id).toUpperCase();
  let controller = sFeat;
  if (tam === 'imp') {
    if (S.p !== 2) notes.push('Commands are addressed to “you”; switched the subject to second person.');
  } else if (ergative) {
    subjForm = S.erg; subjGl += '.ERG';
    controller = oFeat;
    notes.push('<b>Split ergativity:</b> a transitive verb in the perfective/perfect puts the subject in the <b>ergative</b>, and the case-marked subject cannot control agreement, so the verb agrees with the <b>object</b>.');
  } else if (subjObl) {
    subjForm = S.sobl; subjGl += '.SOBL';
    controller = hasObj ? oFeat : { gen: 'm', num: 'sg' };
    notes.push('<b>Subject-oblique:</b> the subject of an unrealised (future) event appears in its oblique stem and <b>blocks agreement</b>' + (hasObj ? ', so the infinitive-shaped verb agrees with the object.' : '; with no object the verb takes default masculine singular -ɑ.'));
    if (S.soblNote) notes.push(S.soblNote);
  } else {
    notes.push('The subject is <b>nominative</b> (unmarked) and controls agreement.');
  }
  if (S.hon) notes.push('<b>Hierarchy:</b> Honorificity &gt; Number &gt; Gender. The respectful subject triggers the plural ending.');
  const c = slot(controller);
  const sC = slot(sFeat);

  // ── Assemble clause: [kɛ] SUBJ [ADV] [OBJ] [WH] [NEG] VERB … ──
  if (q === 'yn') { W('kɛ', 'Q'); notes.push('<b>Yes/no question:</b> the particle kɛ is added at the start (it may also go at the end).'); }
  if (tam !== 'imp') W(subjForm, subjGl);
  W(A.g, A.en.toUpperCase());
  if (hasObj) W(O.g, O.wh ? 'what' : O.en.replace(/^(the|a|an) /, ''));
  if (O.wh) notes.push('<b>Wh-in-situ:</b> kɛ ‘what’ stays in the object position.');
  if (Q.g) { W(Q.g, Q.w); notes.push(`<b>Wh-in-situ:</b> ${Q.g} ‘${Q.w}’ sits just before the verb.`); }

  const negWord = tam === 'imp' ? 'mət' : 'nɑ';
  if (neg) W(negWord, tam === 'imp' ? 'PROH' : 'NEG');
  const root = V.g;
  const gl = V.en[0].split(' ')[0];
  let tail = [];
  switch (tam) {
    case 'hab': {
      W(`${V.ipfv || root}-d-${AGR[sC]}`, `${gl}-IPFV-${LAB[sC]}`);
      if (!neg) tail.push([IND[S.num], 'IND.' + (S.num === 'pl' ? 'PL' : 'SG')]);
      else notes.push('With <b>nɑ</b> in the present habitual, the indicative hɑ/hin must be dropped.');
      break;
    }
    case 'prog': case 'pastprog': {
      const gend = hasObj && O.gen === 'f' ? 'i' : 'u';
      W(`${V.pfv || root}-${gend}`, `${gl}-PFV.${gend === 'u' ? 'ma' : 'fe'}`);
      W(`kər-d-${AGR[sC]}`, `do-IPFV-${LAB[sC]}`);
      if (tam === 'prog') tail.push([IND[S.num], 'IND']); else tail.push([PAST[sC], 'PST-' + LAB[sC]]);
      notes.push('<b>Progressive</b> = main verb with the free “Gend” ending (-u/-i) + the helper kər- ‘do’ in the imperfective, which agrees with the subject.');
      break;
    }
    case 'fut': {
      W(`${V.fut || root}-ɳ-${AGR[c]}`, `${gl}-INF-${LAB[c]}`);
      tail.push([IND[c === 'pl' ? 'pl' : 'sg'], 'IND']);
      notes.push('<b>Future</b> = root + -ɳ (same as the infinitive) + agreement; the indicative hɑ is optional.');
      break;
    }
    case 'pfv': {
      const ctl = ergative ? c : sC;
      W(`${V.pfv || root}-${PFV[ctl]}`, `${gl}-PFV.${LAB[ctl]}`);
      if (ergative && O.gen === 'f' && O.num === 'sg') notes.push('Speakers also use -u here: in the perfective, -u/-i vary freely (the “Gend” feature).');
      break;
    }
    case 'prf': case 'pluprf': {
      const ctl = ergative ? c : sC;
      W(`${V.prf || root}-ur-${AGR[ctl]}`, `${gl}-PRF-${LAB[ctl]}`);
      const num = ctl === 'pl' ? 'pl' : 'sg';
      tail.push(tam === 'prf' ? [IND[num], 'IND'] : [PAST[ctl], 'PST-' + LAB[ctl]]);
      break;
    }
    case 'epis': {
      W(`${V.ipfv || root}-d-${AGR[sC]}`, `${gl}-IPFV-${LAB[sC]}`);
      W(`ho-ɭɭ-${AGR[sC]}`, `be-EPIS-${LAB[sC]}`);
      notes.push('<b>Epistemic mood</b> (-ɭɭ-) marks doubt or presumption: “must be / would be”.');
      break;
    }
    case 'incho': {
      W(`${V.fut || root}-ɳ-${sC === 'pl' ? 'ɛ' : 'ɑ'}`, `${gl}-INF-${sC === 'pl' ? 'PL' : 'SG'}`);
      W(`ləɡ-ur-${AGR[sC]}`, `begin-PRF-${LAB[sC]}`);
      tail.push([IND[S.num], 'IND']);
      notes.push('<b>Inchoative</b> = V-ɳ-ɑ/ɛ + the perfect of ləɡ- ‘begin to happen’.');
      break;
    }
    case 'can': {
      W(`${V.pfv || root}-i`, `${gl}-PFV.fe`);
      W(`sək-d-${AGR[sC]}`, `can-IPFV-${LAB[sC]}`);
      if (!neg) tail.push([IND[S.num], 'IND']);
      break;
    }
    case 'imp': {
      const s2 = S.p === 2 ? sC : 'm';
      const ir = V.imp || root;
      W(ir.endsWith('ɑ') && s2 === 'm' ? ir : `${ir}-${AGR[s2]}`, `${gl}-IMP.${LAB[s2]}`);
      if (neg) notes.push('<b>Prohibitive:</b> mət (or mətʰ) before the imperative.');
      break;
    }
  }
  tail.forEach(([g, gl2]) => W(g, gl2));

  const ipa = words.map(w => w.g).join(' ');
  return { ipa, words, notes, en: english({ S, sGen, V, O, A, Q, tam, neg, q, hasObj }), hi: hindi({ S, sGen, V, O, A, Q, tam, neg, q, hasObj, ergative }) };
}

// ── English rendering ──
function english({ S, sGen, V, O, A, Q, tam, neg, q, hasObj }) {
  const subj = S.id === '3sg' && sGen === 'f' ? S.enF : S.en;
  const subjCap = subj.charAt(0).toUpperCase() + subj.slice(1);
  const third = S.p === 3 && S.num === 'sg';
  const be = S.id === '1sg' ? 'am' : (S.num === 'pl' || S.p === 2) ? 'are' : 'is';
  const was = (S.num === 'pl' || S.p === 2) ? 'were' : 'was';
  const have = third ? 'has' : 'have';
  const [base, s3, past, pp, ing] = V.en;
  const obj = hasObj && !O.wh ? ' ' + O.en : '';
  const adv = A.en ? ' ' + A.en : '';
  let aux, main;
  switch (tam) {
    case 'hab': aux = third ? 'does' : 'do'; main = base; if (!neg && !q.match(/yn|why|where|when/) && !O.wh) { aux = ''; main = third ? s3 : base; } break;
    case 'prog': aux = be; main = ing; break;
    case 'pastprog': aux = was; main = ing; break;
    case 'fut': aux = 'will'; main = base; break;
    case 'pfv': aux = 'did'; main = base; if (!neg && !q.match(/yn|why|where|when/) && !O.wh) { aux = ''; main = past; } break;
    case 'prf': aux = have; main = pp; break;
    case 'pluprf': aux = 'had'; main = pp; break;
    case 'epis': aux = 'must'; main = 'be ' + ing; break;
    case 'incho': aux = be; main = 'beginning to ' + base; break;
    case 'can': aux = 'can'; main = base; break;
    case 'imp': return (neg ? "Don't " + base : base.charAt(0).toUpperCase() + base.slice(1)) + obj + adv + '!';
  }
  const n = neg ? (aux === 'can' ? 'not' : ' not').trim() : '';
  if (O.wh || Q.w || q === 'yn') {
    const wh = O.wh ? 'What' : Q.w ? Q.w.charAt(0).toUpperCase() + Q.w.slice(1) : '';
    const parts = [wh, wh ? aux : aux.charAt(0).toUpperCase() + aux.slice(1), subj, n, main, obj.trim(), adv.trim()].filter(Boolean);
    return parts.join(' ').replace(/\s+/g, ' ') + '?';
  }
  return [subjCap, aux, n, main].filter(Boolean).join(' ') + obj + adv + '.';
}

// ── Hindi rendering (parallel sentence for Hindi speakers) ──
function hindi({ S, sGen, V, O, A, Q, tam, neg, q, hasObj, ergative }) {
  const [root, pfvM] = V.hi;
  const sl = slot({ gen: sGen, num: S.num, hon: S.hon });
  const g = sl === 'f' ? 'f' : 'm';
  const pl = sl === 'pl';
  const end = (m, f, p) => (pl ? p : g === 'f' ? f : m);
  const hai = S.id === '1sg' ? 'हूँ' : S.id === '2sg' ? 'है' : pl ? 'हैं' : 'है';
  const tha = end('था', 'थी', 'थे');
  const nahi = neg ? (tam === 'imp' ? 'मत' : 'नहीं') : '';
  const obj = hasObj ? (O.wh ? 'क्या' : O.hi) : '';
  const vowelRoot = /[ािीुूेैोौ]$/.test(root);
  const pfvF = pfvM.replace(/ा$/, 'ी').replace(/या$/, 'यी');
  const pfvP = pfvM.replace(/ा$/, 'े').replace(/या$/, 'ए');
  let subj = S.hi, verb;
  switch (tam) {
    case 'hab': verb = `${root}${end('ता', 'ती', 'ते')}${neg ? '' : ' ' + hai}`; break;
    case 'prog': verb = `${root} ${end('रहा', 'रही', 'रहे')} ${hai}`; break;
    case 'pastprog': verb = `${root} ${end('रहा', 'रही', 'रहे')} ${tha}`; break;
    case 'fut': {
      const k = S.id === '1sg' ? (g === 'f' ? 'ūgī' : 'ūgā') : S.num === 'pl' || S.hon ? 'eṅge' : g === 'f' ? 'egī' : 'egā';
      const V1 = { 'ūgā': ['ऊँगा', 'ूँगा'], 'ūgī': ['ऊँगी', 'ूँगी'], 'egā': ['एगा', 'ेगा'], 'egī': ['एगी', 'ेगी'], 'eṅge': ['एँगे', 'ेंगे'] };
      verb = root + V1[k][vowelRoot ? 0 : 1]; break;
    }
    case 'pfv': case 'prf': case 'pluprf': {
      let ctl = sl;
      if (ergative) { subj = S.hiErg; ctl = slot({ gen: O.gen, num: O.num }); }
      const form = ctl === 'pl' ? pfvP : ctl === 'f' ? pfvF : pfvM;
      const ctlPl = ctl === 'pl';
      const aux = tam === 'prf' ? (ergative ? (ctlPl ? 'हैं' : 'है') : hai) : tam === 'pluprf' ? (ctl === 'pl' ? 'थे' : ctl === 'f' ? 'थी' : 'था') : '';
      verb = (form + (aux ? ' ' + aux : '')); break;
    }
    case 'epis': verb = `${root} ${end('रहा', 'रही', 'रहे')} ${end('होगा', 'होगी', 'होंगे')}`; break;
    case 'incho': verb = `${root}ने ${end('लगा', 'लगी', 'लगे')} ${hai}`; break;
    case 'can': verb = `${root} ${end('सकता', 'सकती', 'सकते')}${neg ? '' : ' ' + hai}`; break;
    case 'imp': verb = S.hon ? `${root}${vowelRoot ? 'इए' : 'िए'}` : `${root}${vowelRoot ? 'ओ' : 'ो'}`; subj = ''; break;
  }
  const parts = [q === 'yn' ? 'क्या' : '', subj, A.hi, obj, Q.hi || '', nahi, verb].filter(Boolean);
  return parts.join(' ') + (q !== 'none' || O.wh ? '?' : tam === 'imp' ? '!' : '।');
}
