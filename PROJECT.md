# PROJECT.md — Gaddi Boli (गद्दी बोली)

Reference and context for anyone (human or AI) working on this repo.

## Goal
A warm, voice-first web app to learn **Gaddi** (Bharmauri), an endangered Western Pahari language of Himachal Pradesh, from beginner to expert. Target learner already knows Hindi, English and Pahadi. Hosted as a static site on GitHub Pages.

## Run / host
- No build step. Serve the folder: `python3 -m http.server 8000` → http://localhost:8000
- GitHub Pages: Settings → Pages → Deploy from branch → pick the branch, folder `/ (root)`. `.nojekyll` is present.
- All libraries are vendored in `vendor/` (three.js 0.170, TF.js 4.22, COCO-SSD 2.2.3, Anthropic SDK browser bundle). Only Google Fonts and COCO-SSD weights (storage.googleapis.com) load from the network.

## Structure
```
index.html            shell, importmap ("three" → vendor), nav
css/style.css         warm palette (terra, saffron, deodar green), pattu band, responsive
js/main.js            hash router, header stats, settings modal, XP/sfx
js/ui.js              G() Gaddi word chip (Devanagari/IPA/Roman + tap-to-hear), modal, toast
js/scene.js           three.js valley: Dhauladhar terrain, slate-roof house, deodars, smoke,
                      flock (= words learned), sheepdog, Devanagari embers, petals, time-of-day sky
js/orb.js             Voice Lab wool-ball orb reacting to the microphone
js/translit.js        IPA → Devanagari / Roman, loose phonetic keys, similarity
js/speech.js          TTS (Hindi voice reads Devanagari), STT hi-IN, mic analyser, recorder
js/store.js           localStorage progress, XP/levels/streak, SM-2 SRS, IndexedDB voice vault
js/forge.js           rule-based Gaddi clause generator (TAM, ergativity, subject-oblique, agreement)
js/translate.js       offline EN/HI/Pahadi → Gaddi (corpus → grammar parse → gloss) and Gaddi → EN/HI
js/ai.js              optional Claude "Guru" (user's own key, lazy-loaded SDK)
js/data/lexicon.js    ~460 words: g|en|hi|cat|pos|gen|src|note
js/data/sentences.js  ~130 authentic sentences with glosses
js/data/lessons.js    4 tiers, 24 lessons, quizzes (q / listen / speak / build)
js/data/numbers.js    cardinals 1–100, big numbers, ordinals, fractions, numberToGaddi()
js/views/*.js         home, learn (path/lesson/quiz), practice, tools (translate/forge/dictionary),
                      media (voice lab, lens), guru, misc (culture/about)
```

## Source of truth for language data
Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, CC BY-NC 4.0, doi:10.14324/111.9781800089938 (Palampur variety). Hindi glosses, Pahadi mappings and generated sentences are app additions. Non-commercial licence applies to the data.

Key grammar used by the engines: SOV; agreement -ɑ/-i/-ɛ (no person agreement); hierarchy Honorificity > Number > Gender; indicative hɑ/hin; past tʰu/tʰi/tʰijɛ; habitual V-d-AGR; progressive V-u/i + kər-d-AGR; perfect V-ur-AGR; future/infinitive V-ɳ-AGR with subject-oblique subject; split ergativity in transitive perfect/perfective (verb agrees with object); epistemic -ɭɭ-; imperative root+ɑ/i/ɛ, prohibitive mət; negators nɑ, ni, nətʰi.

## Translator pipeline (js/translate.js)
1. Corpus match (word overlap ≥ 0.72) → authentic sentence.
2. Parse (English or Hindi; Pahadi is first mapped to Hindi) → subject/object/verb/TAM/neg/question → `forge()`.
3. Fallback word-by-word gloss in input order, unknown words in [brackets].
Gaddi → EN/HI: morpheme-aware lookup + nearest authentic sentences.

## AI Guru (js/ai.js)
Model `claude-opus-5-5`, adaptive thinking (default), `output_config.effort: medium`, server-side refusal fallback (`betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default'`), system prompt = grammar summary + full lexicon + sentences with `cache_control`. Structured outputs (`json_schema`) for translation and camera scene naming. Key stored in localStorage `gaddi-guru-key`.

## Conventions
- Gaddi stored in IPA; `<g>…</g>` inside lesson HTML renders as a speakable inline word.
- Storage keys: `gaddi-boli-v1` (state), IndexedDB `gaddi-voice/clips`.
- Commits: no AI co-author trailers (owner preference).

## Testing
Headless Chromium smoke test (all routes, quiz, translate, forge, dictionary, flashcards, mobile). Node checks for `forge()` and `translate()` outputs. No test framework yet.

## Ideas / next steps
- Native-speaker audio for every word (replace Hindi TTS), varieties map (Chamba/Mandi/Kullu).
- Ṭākrī script toggle; PWA offline install; more lessons on compounds and reduplication.
- Community contributions of missing words (export from Voice Vault + form).
