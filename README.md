# GADDIVERSE · गद्दीवर्स — speak the unspoken

An illustrated WebGL voyage to learn **Gaddi**, the endangered language of the Gaddi shepherds of Himachal Pradesh. Ride the TAKLI pod to three worlds, find the word particle on each, and play:

| | World | Game |
|---|---|---|
| 1 | **Huṇ** · हुण “to hear” | **Star path**: hear a word, tap the star that carries it |
| 2 | **Baṇā** · बणा “to make” | **Compass**: stop the needle on the form that completes the sentence |
| 3 | **Boli** · बोली “language” | **Shield**: block look-alikes, let the true Gaddi word reach the crystal |

The full toolkit is one click away (Systems menu): translator (English / Hindi / Pahadi ⇄ Gaddi), ~460-word dictionary, 24 lessons from beginner to expert, spaced-repetition practice, sentence forge, voice lab, camera scanner and lore. Nothing leaves your device.

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
No build step; libraries are vendored in `vendor/`.

## Host on GitHub Pages
Repo **Settings → Pages → Build and deployment → Deploy from a branch** → choose the branch and `/ (root)` → Save. The site appears at `https://<user>.github.io/languageLLM_gaddi/`.

## Credits
Language data: Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL Press, [CC BY-NC 4.0](https://doi.org/10.14324/111.9781800089938). Hindi glosses and Pahadi mappings added for this app. three.js (MIT), TensorFlow.js (Apache-2.0). Experience structure follows Cyera's “Secure the Unknown” (Active Theory); no Cyera branding, copy, art or code is used, everything here is original.

See [PROJECT.md](PROJECT.md) for architecture and context.
