// AI Guru: optional Claude-powered tutor, translator and camera describer.
// The learner pastes their own Anthropic API key; it stays in this browser (localStorage) and is
// sent only to api.anthropic.com. Every request is grounded in the app's Gaddi lexicon and the
// authentic sentences from "A Grammar of Gaddi", cached as a prompt prefix.
// Server-side refusal fallback ("fallbacks: default") is enabled on every request.

import { LEXICON } from './data/lexicon.js';
import { SENTENCES } from './data/sentences.js';

const KEY = 'gaddi-guru-key';
const MODEL = 'claude-opus-5-5';
const BETAS = ['server-side-fallback-2026-07-01'];

export const hasKey = () => !!localStorage.getItem(KEY);
export const setKey = k => localStorage.setItem(KEY, k.trim());
export const clearKey = () => localStorage.removeItem(KEY);

let client = null, clientKey = null, Anthropic = null;
async function getClient() {
  const k = localStorage.getItem(KEY);
  if (!k) throw new Error('Add your Anthropic API key in the Guru panel first.');
  if (!Anthropic) Anthropic = (await import('../vendor/anthropic-sdk.mjs')).default; // loaded only when Guru is used
  if (!client || clientKey !== k) { client = new Anthropic({ apiKey: k, dangerouslyAllowBrowser: true }); clientKey = k; }
  return client;
}

const GRAMMAR = `GADDI GRAMMAR ESSENTIALS (from Kumari et al. 2026, "A Grammar of Gaddi", UCL Press, CC BY-NC 4.0; variety of Palampur, Kangra, HP)
- Indo-Aryan (Western Pahari), ~181,000 speakers (2011), UNESCO "definitely endangered". Written in Devanagari (historically Takri).
- Word order SOV; postpositions; modifiers precede heads; wh-words stay in situ; polar questions add kɛ (initial or final).
- Vowels i e ɛ ə ɑ u o ɔ (+ nasal), length not contrastive. Consonants include retroflex ʈ ʈʰ ɖ ɖʰ ɳ ɭ ɽ, aspirates, tʃ tʃʰ dʒ dʒʰ.
- Nouns: masc/fem, sg/pl, direct vs oblique (often gemination + -ɑ/-ɛ: rɑm → rəmmɑ (obl), rəmmɛ (erg)).
- Case markers: -dʒo/-o DAT/ACC; -rɑ/-ri/-rɛ GEN (agrees with possessed); tʰɑũ/-hɔ ABL; -te/sɔɡi/hoɡɡi INS/with; məndʒ/mɑ 'in', pur 'on'.
- Pronouns (NOM/DAT/GEN/ERG/SOBL): 1sg əũ/mindʒo/merɑ/mei/mu; 2sg tu/tidʒdʒo/terɑ/tei; 3sg so (e near)/tessijo/serɑ/tinni/tessə; 1pl əsɛ/əsudʒo/indɑ/ahɛ/su; 2pl & 2hon tussɛ/tusijo/tundɛ/tussɛ/tussu; 3pl ɑho/tijẽdʒo/userɑ/tiɳje.
- Verb agreement: -ɑ masc.sg, -i fem.sg, -ɛ pl/honorific. Hierarchy Honorificity > Number > Gender. No person agreement.
- Indicative: hɑ (sg) / hin (pl). Past auxiliary tʰ-u / tʰ-i / tʰi-jɛ.
- Present habitual: V-d-AGR + hɑ/hin (rɑm roʈi kʰɑ-d-ɑ hɑ). With negation nɑ, hɑ is dropped.
- Progressive: V-u/-i ("Gend", free variation) + kər-d-AGR + hɑ (rɑm pɑɳi pi-u kər-d-ɑ hɑ 'Ram is drinking water').
- Perfective: V-u/-i/-ɛ; perfect: V-ur-AGR + hɑ; pluperfect: V-ur-AGR + tʰ-u.
- Future = infinitive: V-ɳ-AGR (+ optional hɑ); subject in subject-oblique form (mu, su, tussu, rəmmɑ, əmme) which blocks agreement → verb agrees with object, else default -ɑ.
- Split ergativity: transitive perfect/perfective → ergative subject (mei, tei, tinni, ahɛ, tiɳje, rəmmɛ), verb agrees with object.
- Epistemic: V-d-AGR ho-ɭɭ-AGR 'must be V-ing'. Inchoative: V-ɳ-ɑ ləɡ-ur-AGR. Ability: V-i sək-d-AGR.
- Imperative root+ɑ/i/ɛ (bəɖɖ-ɑ 'cut!', behi 'sit (polite)'); prohibitive mət/mətʰ. Negators nɑ, ni, nətʰi ('is not'), mət.
- Causatives -ɑ-/-ʋɑ- (pi → pi-ɑ → pil-ʋɑ). Light verbs kər 'do', di 'give', ɡɑ 'go'.
- Relative–correlative dʒes … so; conditional əɡər … tɑ; contrastive topic tɑ; focus hi 'only', bʰi 'also/even', sirf.
- Lexical traps for Hindi speakers: tʃɑtʃɑ = father; bərkʰɑ = rain AND elder brother; niɭɑ = green; kʰɑ also means 'bite'.`;

let SYSTEM_CACHE = null;
function systemBlocks(extra) {
  if (!SYSTEM_CACHE) {
    const lex = LEXICON.map(e => `${e.g} = ${e.en} = ${e.hi}${e.gen ? ' (' + e.gen + ')' : ''}${e.note ? ' — ' + e.note : ''}`).join('\n');
    const sen = SENTENCES.map(s => `${s.g} | ${s.en}`).join('\n');
    SYSTEM_CACHE = `You are "Guru", a warm, patient Gaddi language teacher inside the Gaddi Boli learning app. The learner already speaks Hindi, English and Pahari (Kangri-type). Gaddi is endangered: be encouraging and celebrate the culture of the Gaddi shepherds of Bharmaur and the Dhauladhar.

Ground every Gaddi form in the reference material below. When you must go beyond it, build forms with the grammar rules and say clearly that the form is inferred and should be checked with a native speaker. Never invent cultural facts.

Write Gaddi in IPA as used in the book, followed by Devanagari in brackets when helpful. Compare with Hindi and Pahari to make points stick. Keep answers short and conversational unless asked for depth; use small tables or bullet lists for paradigms.

${GRAMMAR}

LEXICON (Gaddi = English = Hindi):
${lex}

AUTHENTIC SENTENCES (Gaddi with morpheme hyphens | English):
${sen}`;
  }
  const blocks = [{ type: 'text', text: SYSTEM_CACHE, cache_control: { type: 'ephemeral' } }];
  if (extra) blocks.push({ type: 'text', text: extra });
  return blocks;
}

function refusalText(msg) {
  return msg.stop_reason === 'refusal' ? 'Guru could not answer that one. Try rephrasing your question about Gaddi.' : null;
}

// Streaming chat. history: [{role, content}] ; onText(deltaText, fullText)
export async function chat(history, { onText, signal, mode } = {}) {
  const c = await getClient();
  const extra = mode === 'convo'
    ? 'Conversation practice mode: reply mostly in simple Gaddi (IPA + Devanagari) with a short English/Hindi gloss underneath, then ask the learner a follow-up question in Gaddi. Gently correct mistakes in their last message first.'
    : null;
  const stream = c.beta.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: 'default',
    output_config: { effort: 'medium' },
    system: systemBlocks(extra),
    messages: history,
  }, { signal });
  let full = '';
  stream.on('text', t => { full += t; onText && onText(t, full); });
  const msg = await stream.finalMessage();
  return refusalText(msg) || full || msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
}

async function structured(content, schema, extra) {
  const c = await getClient();
  const msg = await c.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    system: systemBlocks(extra),
    messages: [{ role: 'user', content }],
  });
  const r = refusalText(msg);
  if (r) throw new Error(r);
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return JSON.parse(text);
}

const TRANSLATION_SCHEMA = {
  type: 'object',
  properties: {
    gaddi_ipa: { type: 'string', description: 'Gaddi sentence in IPA, morpheme hyphens allowed' },
    gaddi_devanagari: { type: 'string' },
    word_gloss: { type: 'array', items: { type: 'object', properties: { gaddi: { type: 'string' }, meaning: { type: 'string' } }, required: ['gaddi', 'meaning'], additionalProperties: false } },
    english: { type: 'string' },
    hindi: { type: 'string' },
    notes: { type: 'string', description: 'Short grammar notes: case, agreement, tense choices' },
    confidence: { type: 'string', enum: ['attested', 'rule-based', 'guess'] },
  },
  required: ['gaddi_ipa', 'gaddi_devanagari', 'word_gloss', 'english', 'hindi', 'notes', 'confidence'],
  additionalProperties: false,
};

export function aiTranslate(text, from) {
  const dir = from === 'gaddi' ? 'from Gaddi into English and Hindi' : `from ${({ en: 'English', hi: 'Hindi', pahadi: 'Pahari (Kangri/Chambeali)' })[from] || 'the given language'} into Gaddi`;
  return structured(`Translate ${dir}. Give the most natural Gaddi, apply ergativity, subject-oblique and agreement rules, and mark confidence honestly ("attested" only if it matches the reference sentences or lexicon).\n\nText: ${text}`, TRANSLATION_SCHEMA);
}

const SCENE_SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { type: 'object', properties: { english: { type: 'string' }, hindi: { type: 'string' }, gaddi_ipa: { type: 'string' }, gaddi_devanagari: { type: 'string' }, in_lexicon: { type: 'boolean' } }, required: ['english', 'hindi', 'gaddi_ipa', 'gaddi_devanagari', 'in_lexicon'], additionalProperties: false } },
    sentence_ipa: { type: 'string', description: 'One simple Gaddi sentence describing the scene' },
    sentence_english: { type: 'string' },
  },
  required: ['items', 'sentence_ipa', 'sentence_english'],
  additionalProperties: false,
};

// dataUrl: "data:image/jpeg;base64,...."
export function describeScene(dataUrl) {
  const [, media, data] = dataUrl.match(/^data:(image\/\w+);base64,(.*)$/) || [];
  return structured([
    { type: 'image', source: { type: 'base64', media_type: media || 'image/jpeg', data } },
    { type: 'text', text: 'Name up to 6 everyday things visible in this camera photo in Gaddi (prefer words from the lexicon; set in_lexicon accordingly), and give one simple Gaddi sentence about the scene.' },
  ], SCENE_SCHEMA);
}
