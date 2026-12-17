# PROJECT.md — Gaddiverse

Reference and context for anyone (human or AI) working on this repo.

## Goal
A plain, friendly website for learning **Gaddi** (Bharmauri), a Western Pahari language of Himachal Pradesh, step by
step, "like how a kid is taught English". No games, no 3D, no camera or microphone. The owner knows Hindi, English and
Pahadi and wants to be able to learn anything and everything: a guided course first, then reference pages.

History: the repo started as "Gaddi Boli" (panels + three.js), then became an immersive WebGL voyage. In Dec 2026 the
owner asked for plain lessons instead; all of that was removed (see git history before commit `37421f0`).

## Hosting
- Live target: **gaddi.alrightansh.com**, a separate Cloudflare Worker (static assets) named `gaddiverse`, deployed
  from this repo by Workers Builds. Same pattern as the portfolio (`alrightansh/portfolio`, Astro on Cloudflare
  Workers, `alrightansh.com`). Steps the owner must do in the dashboard: see `DEPLOY.md`.
- `wrangler.jsonc` serves `./public`; no build step. `public/_headers` sets a strict CSP (`default-src 'none'`,
  `'self'` for scripts/styles/images), HSTS, `Permissions-Policy` with camera/microphone off.
- CSP rule for code: **no inline `<script>`, no `style="…"` attributes** in HTML or generated markup. Widths are set
  from JS (`paintBars()` reads `data-w`). No external fonts or CDNs: system fonts only.
- Ask the owner before anything irreversible (DNS, merging to `main`).

## Structure
```
public/index.html        header nav (desktop), bottom tab bar (mobile), main#app, footer
public/css/app.css       light, warm theme; unit colours --u1..--u5; mobile first, 600px and 960px breakpoints
public/js/app.js         hash router and views: home (lesson path), lesson (learn → read → check), words, phrases,
                         numbers, grammar guide (+ page), translate, about/settings, more (mobile)
public/js/course.js      UNITS (5) and STEPS (24): the kid-style course
public/js/ui.js          DOM helpers, gw()/gi() Gaddi word rendering, sentenceCard(), runQuiz() engine, paintBars()
public/js/speech.js      TTS only: Hindi voice reads Devanagari, English voice reads the Roman spelling as fallback
public/js/store.js       localStorage key `gaddiverse-v2`: `done` {stepId|g:grammarId: score}, autoplay, rate, ipa
public/js/translit.js    IPA → Devanagari / Roman, loose keys, similarity
public/js/translate.js   offline EN/HI/Pahadi → Gaddi (corpus → grammar parse via forge.js → gloss), Gaddi → EN/HI
public/js/forge.js       rule-based Gaddi clause generator used by the translator
public/js/data/*.js      lexicon (457), sentences (~140, numbered as in the book), lessons (grammar guide, 4 tiers),
                         numbers (1–100, ordinals, big numbers)
public/_headers, 404.html, favicon.svg
wrangler.jsonc, DEPLOY.md
```

## The course (public/js/course.js)
- Item formats: `words: [['ipa', 'emoji', 'simple English'?, 'Hindi'?], …]`, `nums: [1, 2, …]`, `sents: [example no.]`,
  optional `tip` (may contain `<b>` and `<a>`; `<g>…</g>` renders a tappable Gaddi word).
- Every `words` key must exist in LEXICON and every `sents` number in SENTENCES. Override the English when the
  lexicon gloss is technical (e.g. `hɑ` → "is (one thing)"). Avoid two words with the same meaning in one lesson:
  the quiz uses meanings as answers.
- Lesson flow: Learn (one flashcard at a time, auto-speak on Next, sticky Back/Next on phones) → Read (sentence cards
  with word-by-word gloss and a plain-language key) → Check (auto-generated: meaning, listen, "how do you say";
  sentence meaning/listen). 60 % marks the lesson done (a tick on the home page).
- Units: 1 First words · 2 My world · 3 Describing things · 4 Doing things · 5 First sentences.

## Source of truth for language data
Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, CC BY-NC 4.0,
doi:10.14324/111.9781800089938 (Palampur variety). Hindi glosses, Pahadi mappings, emoji and simple explanations are
app additions. Do not invent Gaddi words or sentences: add only what a source attests. Non-commercial licence applies.

Key grammar: SOV; agreement -ɑ/-i/-ɛ; indicative hɑ/hin; past tʰu/tʰi; infinitive root + -ɳɑ; prohibitive mət;
negators nɑ, ni, nətʰi; split ergativity in transitive perfect/perfective.

## Conventions
- Gaddi stored in IPA; displayed as Devanagari + simple Roman (IPA only if the setting is on).
- No AI features, no API keys, nothing leaves the device.
- Commits: no AI co-author trailers (owner preference).

## Testing
Playwright (headless Chromium) with the production CSP injected, desktop 1280×860 and Pixel 7: home → lesson 1 all
phases → quiz → finish; every route; grammar quiz incl. word-order question; translate; word search; zero console
errors. Also checked under `wrangler dev` (real `_headers`). `wrangler deploy --dry-run` validates the config.

## Ideas / next steps
- Native-speaker recordings for every word (replace Hindi TTS).
- More lessons as more vocabulary is sourced (greetings, clothes, festivals, farming, the seasonal migration).
- Offline install (PWA) once the content settles.
