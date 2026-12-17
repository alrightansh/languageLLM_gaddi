// The step-by-step course: taught the way children learn a first language.
// Look at a picture, hear the word, say it out loud, then see it in real sentences. No tests.
// Every word is a key into LEXICON (IPA, from "A Grammar of Gaddi", UCL Press 2026); every sentence is a
// numbered example from the same book (SENTENCES). Numbers come from its Appendix III (CARDINALS).
// Item formats:  words: [['ipa', 'emoji'], …]   nums: [1, 2, …]   sents: [example numbers]

export const UNITS = [
  { id: 1, title: 'First words', blurb: 'Yes and no, you and me, family, numbers, body and colours.' },
  { id: 2, title: 'My world', blurb: 'Animals, food, home, nature, places and bigger numbers.' },
  { id: 3, title: 'Describing things', blurb: 'Big and small, how you feel, and talking about time.' },
  { id: 4, title: 'Doing things', blurb: 'Action words and question words.' },
  { id: 5, title: 'First sentences', blurb: '“Is” and “are”, saying no, asking, joining and everyday talk.' },
];

export const STEPS = [
  // ── Unit 1 · First words ──
  {
    id: 'first-words', unit: 1, icon: '👋', title: 'Yes, no and wow!',
    intro: 'Your very first Gaddi words. Tap 🔊 and say each word out loud after you hear it.',
    words: [['hɑ̃', '✅'], ['nɑ', '❌', 'no, not'], ['ʈʰiːk', '👍', 'right, OK'], ['ʃɑbɑʃ', '👏'], ['vɑh', '😮'], ['ərɛ', '🙋']],
    sents: [227, 228, 230],
    tip: 'Gaddi is written here in Devanagari, the same letters used for Hindi. The line under each word shows how to say it in English letters. A small <b>ⁿ</b> means the sound goes through your nose, like the ँ in हाँ.',
  },
  {
    id: 'me-and-you', unit: 1, icon: '🙋', title: 'Me and you',
    intro: 'Words for people: I, you, he or she, we and they.',
    words: [['əũ', '🙋'], ['tusɛ', '🫵', 'you'], ['so', '🧍', 'he, she', 'वह'], ['əse', '👫'], ['o', '👥', 'they', 'वे'], ['e', '👇', 'this', 'यह']],
    sents: [186, 220, 112],
    tip: '<b>so</b> means both “he” and “she”. Gaddi does not need two different words here.',
  },
  {
    id: 'family', unit: 1, icon: '👪', title: 'My family',
    intro: 'Mother, father, brother, sister and the people around you.',
    words: [['əmmɑ', '👩'], ['bɑpu', '👨'], ['bʰɑi', '👦'], ['bɛːn', '👧'], ['ɡobru', '🧒', 'boy'], ['kuɭi', '👧', 'girl'], ['nikke', '👶', 'children'], ['dʒənɑni', '👩‍🦱'], ['mɑɳu', '🧔'], ['buɖʰɑ', '👴'], ['nɑ̃', '🏷️']],
    sents: [115, 185, 88],
  },
  {
    id: 'numbers-10', unit: 1, icon: '🔟', title: 'Numbers 1 to 10',
    intro: 'Count on your fingers in Gaddi.',
    nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    tip: 'You may also hear <b>əkk</b> (one), <b>doi</b> (two) and <b>trɑi</b> (three). Gaddi is spoken a little differently from valley to valley.',
  },
  {
    id: 'body', unit: 1, icon: '🖐️', title: 'My body',
    intro: 'Head, eyes, ears, nose… point to each one as you say it.',
    words: [['hɛr', '🙆'], ['hɑkʰr', '👁️'], ['kən', '👂'], ['nək', '👃'], ['mũ', '👄'], ['dənd', '🦷'], ['dʒib', '👅'], ['hərɑɭ', '💇'], ['hətʰ', '✋'], ['pɛr', '🦶'], ['ɖʰiɖ', '🫃'], ['piʈʰ', '🔙']],
    sents: [85, 100],
  },
  {
    id: 'colours', unit: 1, icon: '🎨', title: 'Colours',
    intro: 'Red, green, yellow, black and white.',
    words: [['lɑɭ', '🔴'], ['niɭɑ', '🟢'], ['piũɭɑ', '🟡'], ['kɑɭɑ', '⚫'], ['hətʃtʃʰɑ', '⚪'], ['rɑŋɡə', '🎨'], ['tʃitrəmitʃitrɑ', '🌈'], ['pʰikkɑ', '🌫️', 'pale']],
    sents: [167],
    tip: 'Colour words change their last sound to match the thing: <b>kɑɭɑ</b> for a boy or male word, <b>kɑɭi</b> for a girl or female word, <b>kɑɭe</b> for many.',
  },

  // ── Unit 2 · My world ──
  {
    id: 'animals', unit: 2, icon: '🐑', title: 'Animals',
    intro: 'The Gaddi are shepherds, so animals matter a lot. Start with the ones you see every day.',
    words: [['kutr', '🐕'], ['billi', '🐈', 'cat'], ['ɡɑː', '🐄'], ['bʰeɖ', '🐑', 'sheep'], ['urnu', '🐏', 'lamb'], ['bəkri', '🐐', 'goat'], ['ɡʰoɖa', '🐎'], ['pəkʰru', '🐦'], ['mətʃʰli', '🐟'], ['bəndər', '🐒'], ['hɑtʰi', '🐘'], ['bɑɡʰ', '🐅'], ['kiɽɑ', '🐍'], ['kukkəɖ', '🐓'], ['kukɖi', '🐔']],
    sents: [136, 157, 158, 200],
    tip: 'Many animal words have a male and a female form: <b>billa</b> / <b>billi</b> (cat), <b>bəkra</b> / <b>bəkri</b> (goat), <b>urnu</b> / <b>urni</b> (lamb).',
  },
  {
    id: 'food', unit: 2, icon: '🍎', title: 'Food and drink',
    intro: 'Water, roti, rice, fruit and the taste of things.',
    words: [['pɑɳi', '💧'], ['roʈʈi', '🫓', 'roti (bread)'], ['tʃəuɭ', '🍚'], ['dɛ̃i', '🥣'], ['ɑːnɖɑ', '🥚'], ['pʰəɭ', '🍇'], ['ɑm', '🥭'], ['kelɑ', '🍌'], ['seb', '🍎'], ['luːɳ', '🧂'], ['kʰənɖ', '🍬'], ['teɭi', '🫗'], ['kʰɑɳɑ', '🍛'], ['miʈʈʰɑ', '🍯']],
    sents: [89, 148, 153],
  },
  {
    id: 'home', unit: 2, icon: '🏠', title: 'At home',
    intro: 'Things in and around the house.',
    words: [['ɡʰər', '🏠'], ['kɑmrɑ', '🚪'], ['dɑri', '🪟'], ['kursi', '🪑'], ['ʈebl', '🪵'], ['kitɑːb', '📕'], ['ɡʰəɽi', '⏰', 'clock, watch'], ['bottəl', '🍾'], ['kərdi', '🔪'], ['kʰinnu', '⚽'], ['pɛsɑ', '💰'], ['tʃiʈʈʰi', '✉️'], ['bəũkʰri', '🧹']],
    sents: [106, 120, 144],
  },
  {
    id: 'nature', unit: 2, icon: '🏔️', title: 'Nature and weather',
    intro: 'Sun, moon, mountains, rivers and snow: the world of the high pastures.',
    words: [['surdʒ', '☀️'], ['tʃəndɳi', '🌙'], ['tɑrɑ', '⭐'], ['əmbər', '🌌'], ['bəddəɭ', '☁️'], ['bjɑr', '🌬️'], ['h̥iũ', '❄️', 'snow, ice'], ['pɑɽ', '⛰️'], ['drɛ', '🏞️'], ['rukʰ', '🌳'], ['pʰul', '🌸'], ['pəttər', '🍃'], ['əɡɡ', '🔥'], ['nəɽ', '🪨'], ['ɡʰɑ', '🌱']],
    sents: [101, 180, 196],
  },
  {
    id: 'places', unit: 2, icon: '🗺️', title: 'Places and where things are',
    intro: 'Village, town, school, here, there, near and far.',
    words: [['ɡrɑ̃ː', '🏘️'], ['serɑ', '🏙️', 'town'], ['bədʒɑr', '🛒'], ['skul', '🏫'], ['səɽək', '🛣️'], ['ɡəɖɖi', '🚗'], ['eʈʰi', '📍'], ['oɽi', '👉'], ['neɽɛ', '🤏'], ['duːr', '🔭'], ['ɑːndər', '📥'], ['bɑr', '📤']],
    sents: [152, 135, 76],
  },
  {
    id: 'numbers-100', unit: 2, icon: '💯', title: 'Numbers 11 to 100',
    intro: 'Count from 11 to 20, then in tens up to 100.',
    nums: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    tip: 'All the numbers from 1 to 100 are on the <a href="#/numbers">Numbers</a> page. Tap any number to hear it.',
  },

  // ── Unit 3 · Describing things ──
  {
    id: 'opposites', unit: 3, icon: '↕️', title: 'Big and small',
    intro: 'Describing words come in pairs: big and small, hot and cold, new and old.',
    words: [['bəɽɑ', '🐘'], ['nikkɑ', '🐭', 'small', 'छोटा'], ['ləmbɑ', '🦒'], ['tʃʰoʈʈɑ', '🐜', 'short'], ['kʰərɑ', '😊', 'good', 'अच्छा'], ['burɑ', '😠'], ['nəuʋɑ', '✨', 'new'], ['purɑɳɑ', '🏚️', 'old'], ['tətti', '🔥'], ['hiɭɭɑ', '🧊'], ['sɑf', '🧼'], ['ɡəndɑ', '🐷'], ['ɡirkɑ', '🏋️'], ['ɡoɭ', '⭕']],
    sents: [215, 169, 171],
    tip: 'Most describing words change their ending: <b>bəɽɑ</b> (big, for a male word), <b>bəɽi</b> (female), <b>bəɽe</b> (many).',
  },
  {
    id: 'feelings', unit: 3, icon: '😊', title: 'How do you feel?',
    intro: 'Happy, sad, hungry, thirsty, tired.',
    words: [['kʰuʃ', '😊'], ['udɑːs', '😢'], ['bukkʰɑ', '😋'], ['trihəɳɑ', '🥤'], ['kʰidʒi', '🥱'], ['bimɑr', '🤒'], ['ɖər', '😨'], ['tʰɛɭ', '💪'], ['kəmzor', '🥀']],
    sents: [103, 141, 143],
  },
  {
    id: 'time', unit: 3, icon: '🕰️', title: 'Today, tomorrow and days',
    intro: 'Words for time: now, today, morning, night and the days of the week.',
    words: [['əbbɛ', '⏱️'], ['ədʒ', '📅'], ['duttɛ', '➡️'], ['iː', '⬅️'], ['bəɡɡə', '🌅'], ['səndʒer', '🌇'], ['rɑːt', '🌃'], ['dɛʈɑ', '🌞'], ['bəɽi', '🗓️'], ['tuɑr', '📆'], ['suɑr', '📆'], ['breb', '📆']],
    sents: [186, 179, 115],
    tip: 'Notice that <b>iː</b> (yesterday) and <b>duttɛ</b> (tomorrow) are two different words. In Hindi both are “कल”.',
  },

  // ── Unit 4 · Doing things ──
  {
    id: 'actions-1', unit: 4, icon: '🏃', title: 'Action words 1',
    intro: 'Eat, drink, see, listen, speak, go. Act each one out as you say it.',
    words: [['kʰɑ', '🍽️', 'eat', 'खाना'], ['piː', '🥛'], ['dekʰ', '👀'], ['her', '🔍', 'look'], ['sun', '👂'], ['bəl', '🗣️'], ['tʃəl', '🚶', 'walk, go', 'चलना'], ['kʰɛl', '⚽'], ['pəɽ', '📖'], ['likʰ', '✍️'], ['ro', '😭'], ['həs', '😂']],
    sents: [94, 102, 89],
    tip: 'These are the short, basic forms. Add <b>-ɳɑ</b> to say “to do it”: <b>kʰɑ</b> → <b>kʰɑɳɑ</b> (to eat), <b>tʃəl</b> → <b>tʃəlɳɑ</b> (to walk).',
  },
  {
    id: 'actions-2', unit: 4, icon: '🧍', title: 'Action words 2',
    intro: 'Sit, stand, wake up, open, give, buy, sing, fly, swim.',
    words: [['bɛhɑ', '🪑'], ['kʰəɽ', '🧍'], ['uʈʰ', '🌄', 'wake up, get up'], ['ɖʰɛ', '🛌'], ['khol', '📂'], ['di', '🎁'], ['leɳɑ', '🤲', 'take'], ['bənɑ', '🍳'], ['dʰu', '🧺'], ['kʰərid', '🛍️'], ['ɡiɳ', '🔢'], ['ɡɑ', '🎤'], ['nətʃ', '💃'], ['uɖər', '🕊️'], ['tər', '🏊', 'swim']],
    sents: [139, 195, 221],
  },
  {
    id: 'questions', unit: 4, icon: '❓', title: 'Question words',
    intro: 'What, who, where, when and how.',
    words: [['kɛ', '❓', 'what'], ['kun', '🕵️'], ['kərɑ', '📍'], ['kənɛ', '⏳'], ['kĩjɑ', '🤔']],
    sents: [221, 222, 185, 81],
    tip: '<b>kɛ</b> means “what”. Put it at the start of a sentence and it turns the sentence into a yes-or-no question, like “क्या” in Hindi.',
  },

  // ── Unit 5 · First sentences ──
  {
    id: 'is-are', unit: 5, icon: '🟰', title: '“Is”, “are” and “was”',
    intro: 'The little words that join a thing to what it is like.',
    words: [['hɑ', '1️⃣', 'is (one thing)'], ['hin', '🔢', 'are (many, or to show respect)'], ['tʰu', '⏪', 'was (for a male)'], ['tʰi', '⏪', 'was (for a female)']],
    sents: [101, 103, 169, 176],
    tip: 'Gaddi puts <b>hɑ</b> (is) at the <b>end</b>: <b>pɑːɳi heɭɑ hɑ</b> is word for word “water cold is”. Use <b>hin</b> for many things, or to show respect.',
  },
  {
    id: 'saying-no', unit: 5, icon: '🚫', title: 'Saying no',
    intro: 'How to say “not” and “don’t”.',
    words: [['nɑ', '❌', 'no, not'], ['ni', '🙅'], ['nətʰi', '🚫'], ['mət', '✋', 'don’t']],
    sents: [252, 253, 256, 254],
    tip: 'Use <b>mət</b> for “don’t!” when you tell someone not to do something. <b>nətʰi</b> means “is not”.',
  },
  {
    id: 'polite', unit: 5, icon: '🙏', title: 'Come in, sit down',
    intro: 'Short sentences for welcoming people and asking them to do things.',
    sents: [227, 228, 226, 108, 111, 204],
    tip: 'When you ask someone to do something, the action word often ends in <b>-ɑ</b>: <b>bəɖɖ-ɑ</b> (cut!), <b>her-ɑ</b> (look!).',
  },
  {
    id: 'joining', unit: 5, icon: '🔗', title: 'And, but, with, in, on',
    intro: 'Little words that join words and sentences together.',
    words: [['ətɛ', '➕'], ['pər', '↔️'], ['site', '🤝'], ['mɑ', '📦'], ['məndʒ', '📥', 'inside'], ['pur', '🔝', 'on'], ['tʰɑũ', '🛫', 'from'], ['-dʒo', '🎯', 'to, for'], ['-rɑ', '🔑', 'of (’s)']],
    sents: [240, 242, 157, 152],
    tip: '<b>-dʒo</b> (to, for) and <b>-rɑ</b> (of) stick to the end of a word: <b>serɑ-dʒo</b> “to the town”, <b>ɡobru-rɑ</b> “the boy’s”.',
  },
  {
    id: 'helpers', unit: 5, icon: '✨', title: 'Very, also, only, all',
    intro: 'Small words that make your sentences say more.',
    words: [['bəɖɑ', '🔝'], ['bʰi', '➕', 'also'], ['hi', '☝️', 'just'], ['sirf', '1️⃣'], ['dʒɑdɑ', '📈'], ['tʰoɽe', '🤏', 'a little'], ['səb', '💯'], ['kutʃ', '🫘', 'some']],
    sents: [120, 267, 269],
  },
  {
    id: 'everyday', unit: 5, icon: '☀️', title: 'Everyday Gaddi',
    intro: 'Real sentences about a normal day. Listen to each one, then say it with the speaker.',
    sents: [135, 186, 115, 183, 241, 189, 220],
    tip: 'Well done! You have finished the course. Keep going with the <a href="#/phrases">Phrases</a>, the <a href="#/words">Words</a> list and the <a href="#/grammar">Grammar guide</a>.',
  },
];

export const stepById = id => STEPS.find(s => s.id === id);
