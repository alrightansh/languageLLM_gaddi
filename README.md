# Gaddiverse · Learn Gaddi

Simple, step-by-step lessons for **Gaddi** (गद्दी), the language of the Gaddi people of Himachal Pradesh. It is taught
the way a child learns a first language: look at a picture, hear the word, say it out loud, then hear it in real
sentences. No tests and no games.

- **24 lessons in 5 units**: first words, family, numbers, body, colours, animals, food, home, nature, places,
  describing words, feelings, time, action words, questions, and first sentences.
- **Words**: all 457 words, searchable in English, Hindi or Gaddi.
- **Phrases**: real Gaddi sentences by topic, with a word-by-word breakdown.
- **Numbers**: 1 to 100, ordinals and big numbers. Tap to hear.
- **Grammar guide**: the detailed lessons, for going deeper.
- **Translate**: English, Hindi or Pahadi to Gaddi.

Every word has Devanagari, a simple English-letter spelling, the meaning in English and Hindi, and a 🔊 button.
"Play the lesson" reads each word twice with a pause for you to repeat it.

**Voice:** there is no Gaddi computer voice anywhere, and no openly licensed recordings of Gaddi words were found.
Recordings by Gaddi speakers always play first (green ring on 🔊). Until a word is recorded, a Hindi computer voice
reads it and the site says so. Gaddi speakers can record words on the **Record** page (`#/record`) and send the
.zip; see [DEPLOY.md](DEPLOY.md) for publishing it.

Illustrations are original flat, outlined SVGs of Gaddi people and Himachal scenes, drawn by `tools/art.py`. The look
(big uppercase type, typewriter text, paper and yellow) takes its cue from adhocstudio.com, but the code, words and
art are all our own. Fonts (Inter Tight, Courier Prime, Caveat; SIL OFL) are self-hosted in `fonts/`.
Progress is saved in the browser only.

Live at **https://gaddiverse.alrightansh.com** (GitHub Pages; see [DEPLOY.md](DEPLOY.md)).

## Run locally

```sh
python3 -m http.server 8000   # http://localhost:8000
```

No build step and no dependencies.

## Sources

Words, sentences, numbers and grammar: Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), *A Grammar of Gaddi*, UCL
Press, CC BY-NC 4.0, https://doi.org/10.14324/111.9781800089938. Hindi meanings and simple explanations were added
for this site.
