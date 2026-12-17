// IPA ⇄ Devanagari ⇄ easy Roman for Gaddi, plus Devanagari → Roman for Hindi matching.

const CONS = {
  'pʰ': ['फ', 'ph'], 'bʰ': ['भ', 'bh'], 'tʰ': ['थ', 'th'], 'dʰ': ['ध', 'dh'], 'ʈʰ': ['ठ', 'ṭh'], 'ɖʰ': ['ढ', 'ḍh'],
  'kʰ': ['ख', 'kh'], 'ɡʰ': ['घ', 'gh'], 'gʰ': ['घ', 'gh'], 'tʃʰ': ['छ', 'chh'], 'dʒʰ': ['झ', 'jh'], 'cʰ': ['छ', 'chh'],
  'ɽʰ': ['ढ़', 'ṛh'], 'tʃ': ['च', 'ch'], 'dʒ': ['ज', 'j'],
  p: ['प', 'p'], b: ['ब', 'b'], t: ['त', 't'], d: ['द', 'd'], ʈ: ['ट', 'ṭ'], ɖ: ['ड', 'ḍ'], k: ['क', 'k'], ɡ: ['ग', 'g'], g: ['ग', 'g'],
  c: ['च', 'ch'], ǰ: ['ज', 'j'], f: ['फ़', 'f'], s: ['स', 's'], ʃ: ['श', 'sh'], h: ['ह', 'h'], ɦ: ['ह', 'h'], m: ['म', 'm'], n: ['न', 'n'],
  ɳ: ['ण', 'ṇ'], ŋ: ['ङ', 'ṅ'], ɲ: ['ञ', 'ñ'], ɽ: ['ड़', 'ṛ'], r: ['र', 'r'], ɾ: ['र', 'r'], l: ['ल', 'l'], ɭ: ['ळ', 'ḷ'],
  ʋ: ['व', 'v'], w: ['व', 'w'], v: ['व', 'v'], j: ['य', 'y'], y: ['य', 'y'], z: ['ज़', 'z'], ʒ: ['ज़', 'zh'], x: ['ख़', 'kh'], q: ['क़', 'q'],
};
// vowel: [independent, matra, roman]
const VOW = {
  'ɑː': ['आ', 'ा', 'aa'], 'aː': ['आ', 'ा', 'aa'], 'iː': ['ई', 'ी', 'ee'], 'uː': ['ऊ', 'ू', 'oo'], 'eː': ['ए', 'े', 'e'], 'ɛː': ['ऐ', 'ै', 'ai'],
  'oː': ['ओ', 'ो', 'o'], 'ɔː': ['औ', 'ौ', 'au'], 'əː': ['आ', 'ा', 'aa'],
  ɑ: ['आ', 'ा', 'aa'], a: ['आ', 'ा', 'aa'], ə: ['अ', '', 'a'], ᵊ: ['अ', '', 'a'], ɐ: ['अ', '', 'a'], i: ['इ', 'ि', 'i'], ɪ: ['इ', 'ि', 'i'],
  u: ['उ', 'ु', 'u'], ʊ: ['उ', 'ु', 'u'], e: ['ए', 'े', 'e'], ɛ: ['ऐ', 'ै', 'ai'], æ: ['ऐ', 'ै', 'ae'], o: ['ओ', 'ो', 'o'], ɔ: ['औ', 'ौ', 'au'], ɒ: ['औ', 'ौ', 'au'],
};
const CONS_KEYS = Object.keys(CONS).sort((a, b) => b.length - a.length);
const VOW_KEYS = Object.keys(VOW).sort((a, b) => b.length - a.length);
const NASAL = '̃';
const IGNORE = /[̥̪͡ˑʲ]/g; // devoicing ring, dental bridge, tie bar, half-long

function tokenize(src) {
  const s = src.normalize('NFD').replace(IGNORE, '').replace(/ː̃/g, '̃ː');
  const out = [];
  let i = 0;
  while (i < s.length) {
    let m = CONS_KEYS.find(k => s.startsWith(k, i));
    if (m) { out.push({ t: 'C', k: m }); i += m.length; continue; }
    m = VOW_KEYS.find(k => s.startsWith(k, i));
    if (m) {
      i += m.length;
      let nasal = false, long = false;
      while (s[i] === NASAL || s[i] === 'ː') { if (s[i] === NASAL) nasal = true; else long = true; i++; }
      if (long && VOW[m + 'ː']) m += 'ː';
      out.push({ t: 'V', k: m, nasal });
      continue;
    }
    if (s[i] === NASAL) { const last = out[out.length - 1]; if (last && last.t === 'V') last.nasal = true; i++; continue; }
    if (s[i] === 'ʰ') { out.push({ t: 'C', k: 'h' }); i++; continue; }
    if (s[i] === 'ː') { i++; continue; }
    out.push({ t: 'O', k: s[i] }); i++;
  }
  return out;
}

const isWordEnd = (toks, i) => i + 1 >= toks.length || toks[i + 1].t === 'O';

const HOMORGANIC = [[/न्(?=[टठडढतथदधचछजझ])/g, 'ं'], [/म्(?=[पफबभ])/g, 'ं'], [/ङ्(?=[कखगघ])/g, 'ं'], [/ण्(?=[टठडढ])/g, 'ं']];
const stripMorphs = s => s.replace(/([^\s-])-(?=[^\s-])/g, '$1');

export function toDeva(ipa) {
  if (!ipa) return '';
  const toks = tokenize(stripMorphs(ipa));
  let out = '';
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    if (tk.t === 'C') {
      out += CONS[tk.k][0];
      const nx = toks[i + 1];
      if (nx && nx.t === 'C') out += '्';
    } else if (tk.t === 'V') {
      const prev = toks[i - 1];
      let [ind, mat] = VOW[tk.k];
      if ((tk.k === 'i' || tk.k === 'ɪ') && isWordEnd(toks, i)) { ind = 'ई'; mat = 'ी'; }
      const v = prev && prev.t === 'C' ? mat : ind;
      const nas = tk.nasal ? ('िीेैोौईऐओऔ'.includes(v) && v ? 'ं' : 'ँ') : '';
      out += v + nas;
    } else {
      out += tk.k === '-' ? '' : tk.k;
    }
  }
  for (const [re, rep] of HOMORGANIC) out = out.replace(re, rep);
  return out.replace(/\s+/g, ' ').trim();
}

export function toRoman(ipa, keepHyphens = false) {
  if (!ipa) return '';
  const toks = tokenize(ipa);
  let out = '';
  for (const tk of toks) {
    if (tk.t === 'C') out += CONS[tk.k][1];
    else if (tk.t === 'V') out += VOW[tk.k][2] + (tk.nasal ? 'ⁿ' : '');
    else out += tk.k === '-' && !keepHyphens ? '' : tk.k;
  }
  return out.replace(/hh/g, 'h');
}

// Loose matching key: ASCII-ish skeleton used to compare user input with forms.
export function looseKey(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ⁿ/g, 'n').replace(/[ṭ]/g, 't').replace(/[ḍ]/g, 'd').replace(/[ṇ]/g, 'n').replace(/[ṛ]/g, 'r').replace(/[ḷ]/g, 'l').replace(/[ṅ]/g, 'n')
    .replace(/w/g, 'v').replace(/z/g, 'j').replace(/ph/g, 'f').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a')
    .replace(/(.)\1+/g, '$1').replace(/[^a-z ]/g, '').trim();
}

export const ipaKey = ipa => looseKey(toRoman(ipa));

// Devanagari → simple Roman (for Hindi words and speech-recognition output).
const DV_C = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h', क़: 'q', ख़: 'kh', ग़: 'g', ज़: 'z', ड़: 'r', ढ़: 'rh', फ़: 'f' };
const DV_V = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' };
const DV_M = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };

export function devaToRoman(str) {
  const s = str.normalize('NFC');
  let out = '';
  const chars = [...s];
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    if (chars[i + 1] === '़') { ch += '़'; i++; }
    if (DV_C[ch]) {
      out += DV_C[ch];
      const nx = chars[i + 1];
      if (nx === '्') { i++; continue; }
      if (nx && DV_M[nx]) { out += DV_M[nx]; i++; continue; }
      const endOfWord = !nx || !/[ऀ-ॿ]/.test(nx) || nx === 'ं' || nx === 'ँ';
      if (!endOfWord) out += 'a';
      continue;
    }
    if (DV_V[ch]) { out += DV_V[ch]; continue; }
    if (ch === 'ं' || ch === 'ँ') { out += 'n'; continue; }
    if (ch === 'ः' || ch === '्' || ch === '़') continue;
    out += ch === '।' ? '.' : ch;
  }
  return out;
}

export const hasDeva = s => /[ऀ-ॿ]/.test(s);

export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export const similarity = (a, b) => (!a && !b ? 1 : 1 - levenshtein(a, b) / Math.max(a.length, b.length));
