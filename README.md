# GADDIVERSE · गद्दीवर्स — speak the unspoken

An immersive WebGL voyage to rescue **Gaddi**, the endangered language of the Gaddi shepherds of Himachal Pradesh (UNESCO: *definitely endangered*). Pilot **TAKLI-1**, a ship shaped like a shepherd's spindle, across three worlds:

| | World | Mission |
|---|---|---|
| 01 | **HUṆ** · हुण | **HEAR EVERY WORD**: hear a Gaddi word, fly through the gate with its meaning |
| 02 | **BAṆĀ** · बणा | **KNOW EVERY RULE**: assemble sentences in Gaddi order (SOV, ergative, agreement) |
| 03 | **BOLI** · बोली | **SPEAK THE UNSPOKEN**: say it aloud; your voice powers the beacon |

Every word you rescue becomes a star in your constellation. Ship systems hold the full toolkit:

- **DECODER**: English, Hindi or Pahadi → Gaddi (and back), grounded in authentic sentences and grammar rules
- **ARCHIVE**: ~460-word dictionary, numbers to 100,000
- **FLIGHT MANUAL**: 24 lessons in 4 tiers, beginner to expert (split ergativity, agreement hierarchy, mood, causatives)
- **TRAINING**: spaced-repetition flashcards, listening and speaking drills
- **FORGE**: build any sentence and see why each ending appears
- **BLACK BOX**: voice lab with pitch trace, shadowing and a vault to record elders
- **SCANNER**: point your camera at things and see their Gaddi names (on-device)
- **LORE**: Gaddi life, migration, dress, songs, sources

Generative soundtrack, bloom-lit 3D, custom cursor, keyboard and touch controls. Nothing leaves your device.

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
No build step; libraries are vendored in `vendor/`.

## Host on GitHub Pages
Repo **Settings → Pages → Build and deployment → Deploy from a branch** → choose the branch and `/ (root)` → Save. The site appears at `https://<user>.github.io/languageLLM_gaddi/`.

## Credits
Language data: Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, [CC BY-NC 4.0](https://doi.org/10.14324/111.9781800089938). Hindi glosses and Pahadi mappings added for this app. three.js (MIT), TensorFlow.js (Apache-2.0). Experience structure inspired by award-winning WebGL storytelling sites; all code, art and copy here are original.

See [PROJECT.md](PROJECT.md) for architecture and context.
