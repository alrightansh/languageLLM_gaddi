# PROJECT.md — GADDIVERSE (गद्दीवर्स)

Reference and context for anyone (human or AI) working on this repo.

## Goal
An illustrated, game-like WebGL voyage to learn **Gaddi** (Bharmauri), an endangered Western Pahari language of Himachal Pradesh, from beginner to expert. You ride the TAKLI pod to three worlds, find a word particle on each, play one mini-game per world, and keep the full learning toolkit one click away. Target learner already knows Hindi, English and Pahadi. Static site on GitHub Pages.

**Reference experience.** The owner asked for the site to match Cyera's "Secure the Unknown" (secure-the-unknown.cyera.com, built by Active Theory) as closely as possible. That site was studied in a real browser on 2026-12-09 and its structure, pacing and interactions are mirrored here. Cyera's branding, text, art and code are NOT used: all copy, 3D models, colours-in-detail and code are original and about Gaddi.

Mirrored from the reference: purple loader with light ray and floating shards → landing headline over a drifting rock field + dark CTA → 4-beat auto-advancing intro (segmented progress bar, tap to advance, Skip) with orbit rings around the pod → fly into the pod → cockpit with three world windows (swipe/drag carousel, side-arrow cursor, dots, “Completed” pill) → white world card (question + Explore) → giant world title → “Find the particle” look-around (mouse/drag) with labelled particles → pod flies over and beams down → mission briefing card (Begin / Skip Game) → mini-game → dome + “… complete” card → three summary cards → “Explore other worlds”. Header: logo left, links + white button right.

## Experience flow (js/main.js)
States on `body[data-state]`: `loading` → `landing` → `intro` → `travel` → `cockpit` → `brief` → `explore` → `game` → `complete` → `summary` → `cockpit`. CSS in `css/exp.css` shows one `.layer` per state.

| # | World (window title) | Scene | Mini-game (js/exp/games.js) |
|---|---|---|---|
| 1 | Huṇ हुण “to hear” (Listen) | dusk lake under stars | **Star path**: a Gaddi word is spoken; tap the star carrying it. 6 stars, rounds 4–6 audio-only (hint button). Lines join into a constellation, gems appear. |
| 2 | Baṇā बणा “to make” (Build) | red desert, blue sky | **Compass**: a sentence from `forge()` with one word blanked (the last slot that varies); the needle sweeps over 3–4 forms; tap/Space to stop. 3 rounds, faster each time. |
| 3 | Boli बोली “language” (Guard) | violet night lake + crystal | **Shield**: words fly at the crystal; the shield arc follows the pointer (or ←/→). Block Hindi / English / wrong-meaning look-alikes, let the true Gaddi word through. 3 targets × 4 words. |

Correct words go into the SRS deck. `store.missions[key] = {done, runs, best, total}`; skipping a game still marks the world complete (as in the reference). Summary cards: what you practised + words, an authentic sentence from the grammar (tagged to the world), and a link into a panel (lessons / forge / voice lab).

Ship systems open as a slide-in panel from the header (Systems menu, Lessons, Translator) or hash routes: `#/translate`, `#/dictionary`, `#/learn`, `#/lesson/:id`, `#/practice`, `#/forge`, `#/voice`, `#/lens`, `#/culture`, `#/about`. Deep links skip to the cockpit.

## Run / host
- No build step. `python3 -m http.server 8000` → http://localhost:8000. `?debug` exposes `window.GADDIVERSE = { world, games, go(key) }` (go jumps into a world).
- GitHub Pages: Settings → Pages → Deploy from branch → branch, `/ (root)`. `.nojekyll` present.
- Vendored: three.js 0.170 (+ unused postprocessing addons), TF.js 4.22, COCO-SSD 2.2.3. Network only for Google Fonts and COCO-SSD weights.

## Structure
```
index.html          layers: canvas#gl, loader, header (+ systems menu), landing, intro, cockpit, brief, explore,
                    game, complete, summary, panel(#app), corner (sound, settings, stats), cursor
css/exp.css         experience look: lilac/violet palette, Inter Tight, white cards, all layers and games
css/style.css       tokens + panel/view styles (dark violet glass) used by the toolkit views
js/main.js          state machine, loader, intro beats + rings that track the pod, cockpit carousel,
                    world flow (card → explore → brief → game → complete → summary), panels router, settings
js/exp/world.js     three.js: toon ramp + inverted-hull ink outlines + edge lines; scenes 'space', 'hear',
                    'build', 'speak'; TAKLI pod; ridges/islands/rocks; particles, beam, dome; camera rig with
                    look-around; snapshot() renders each world for the cockpit windows
js/exp/games.js     the three mini-games (DOM/SVG over the 3D world)
js/exp/sound.js     Web Audio synth (drone, whoosh, blips, chords, bell)
js/ui.js, speech.js, store.js, forge.js, translate.js, translit.js, orb.js, data/*, views/*   learning engine
```

## Source of truth for language data
Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, CC BY-NC 4.0, doi:10.14324/111.9781800089938 (Palampur variety). Hindi glosses, Pahadi mappings and generated sentences are app additions. Non-commercial licence applies to the data.

Key grammar used by the engines: SOV; agreement -ɑ/-i/-ɛ (no person agreement); hierarchy Honorificity > Number > Gender; indicative hɑ/hin; past tʰu/tʰi/tʰijɛ; habitual V-d-AGR; progressive V-u/i + kər-d-AGR; perfect V-ur-AGR; future/infinitive V-ɳ-AGR with subject-oblique subject; split ergativity in transitive perfect/perfective (verb agrees with object); epistemic -ɭɭ-; imperative root+ɑ/i/ɛ, prohibitive mət; negators nɑ, ni, nətʰi.

## Translator pipeline (js/translate.js)
1. Corpus match (word overlap ≥ 0.72) → authentic sentence.
2. Parse (English or Hindi; Pahadi is first mapped to Hindi) → subject/object/verb/TAM/neg/question → `forge()`.
3. Fallback word-by-word gloss in input order, unknown words flagged.
Gaddi → EN/HI: morpheme-aware lookup + nearest authentic sentences.

## Conventions
- Gaddi stored in IPA; `<g>…</g>` inside lesson HTML renders as a speakable inline word.
- Storage keys: `gaddi-boli-v1` (state incl. `missions`, `finaleSeen`, `gfx`, `sound`), IndexedDB `gaddi-voice/clips`.
- No AI features, no API keys, nothing leaves the device.
- Commits: no AI co-author trailers (owner preference).
- Games are HTML/SVG over the canvas; the 3D world only supplies backdrop and set pieces (the speak crystal is projected to place the shield).
- Sound/settings/stats sit bottom-right so they never cover a game's Skip button (bottom-left).
- `world.pose()` tweens the camera rig; `rig.lookRange` enables mouse/drag look-around (explore only).

## Performance notes
- No postprocessing. Mobile / ≤4 cores / Graphics Low: DPR ≤ 1.25. Panels throttle the 3D loop to every 2nd frame; hidden tabs stop it.

## Testing
Playwright-core + Chrome (SwiftShader WebGL): landing → intro (all 4 beats) → cockpit → each world via `GADDIVERSE.go(key)` → find (`#activate`) → Begin → game → Skip → complete → summary → back; `#/learn` panel; desktop 1440×810 and phone 390×844.

## Ideas / next steps
- Native-speaker audio for every word (replace Hindi TTS), varieties map (Chamba/Mandi/Kullu).
- Ṭākrī script toggle; PWA offline install; leaderboard-free "daily mission" seed.
- Community contributions of missing words (export from the Black Box vault).

## Deployment
- Live: https://gaddiverse.alrightansh.com (GitHub Pages from branch `claude/pensive-euler-v8hgd1`, root; switch to `main` after merge).
- DNS: Cloudflare CNAME `gaddiverse` -> `alrightansh.github.io`, DNS only. `CNAME` file in repo root.
