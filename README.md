# Gaddi Boli · गद्दी बोली

Learn **Gaddi**, the endangered language of the Gaddi shepherds of Himachal Pradesh (UNESCO: *definitely endangered*), from first sounds to expert grammar.

- 🧭 **24 lessons in 4 tiers**: sounds, family, pronouns, numbers → tense and aspect → split ergativity, agreement hierarchy, mood, causatives, clause linking
- 🔁 **Translator**: English, Hindi or Pahadi → Gaddi (and back), grounded in authentic sentences and Gaddi grammar rules
- ⚒️ **Sentence Forge**: build grammatical sentences and see why each ending appears
- 🎙️ **Voice Lab**: hear every word, speaking drills with pronunciation scores, shadowing, a pitch trace, and a Voice Vault to record elders
- 📷 **Lens**: point your camera at things and see their Gaddi names (on-device detection)
- 🪔 **AI Guru** (optional, your own Anthropic API key): tutor, conversation partner, free-text translation, camera scene naming
- 🐑 A living three.js Dhauladhar valley: every word you learn joins the flock

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
No build step; libraries are vendored in `vendor/`.

## Host on GitHub Pages
Repo **Settings → Pages → Build and deployment → Deploy from a branch** → choose the branch and `/ (root)` → Save. The site appears at `https://<user>.github.io/languageLLM_gaddi/`.

## Credits
Language data: Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, [CC BY-NC 4.0](https://doi.org/10.14324/111.9781800089938). Hindi glosses and Pahadi mappings added for this app. three.js (MIT), TensorFlow.js (Apache-2.0), Anthropic SDK (MIT).

See [PROJECT.md](PROJECT.md) for architecture and context.
