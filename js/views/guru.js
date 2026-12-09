// AI Guru chat (Claude, with the learner's own API key).
import { G, esc, toast, $, $$ } from '../ui.js';
import { listen, sttAvailable, speakText } from '../speech.js';
import { store } from '../store.js';
import * as ai from '../ai.js';

const PROMPTS = [
  'Teach me how to greet an elder and ask how they are, in Gaddi.',
  'Explain split ergativity in Gaddi with three examples, compared to Hindi.',
  'Quiz me: give me 5 English sentences to translate into Gaddi, one at a time.',
  'How do I say “Where is your village? My village is in Bharmaur.”',
  'Show me all the cases of the pronoun “I” in a table with Hindi equivalents.',
  'What is the subject-oblique and when do I use it?',
  'Correct my Gaddi: əũ kʰɑɳɑ kʰɑ-d-ɑ hin',
  'Tell me a very short story in simple Gaddi with a line-by-line gloss.',
];

// Tiny, safe markdown: escape first, then format.
function md(s) {
  let h = esc(s);
  h = h.replace(/```([\s\S]*?)```/g, (_, c) => `<pre><code>${c}</code></pre>`);
  h = h.replace(/(^\|.*\|$\n?)+/gm, tbl => {
    const rows = tbl.trim().split('\n').filter(r => !/^\|\s*:?-{2,}/.test(r));
    return `<table>${rows.map((r, i) => `<tr>${r.replace(/^\||\|$/g, '').split('|').map(c => i ? `<td>${c.trim()}</td>` : `<th>${c.trim()}</th>`).join('')}</tr>`).join('')}</table>`;
  });
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/^#{1,4} (.*)$/gm, '<b>$1</b>').replace(/^[-•] /gm, '• ');
  return h;
}

export function guruView(ctx) {
  const hist = store.get('guruChat', []);
  let mode = 'tutor', busy = false, ctrl = null;
  setTimeout(() => {
    if (!ai.hasKey()) {
      $('#keySave').onclick = () => {
        const k = $('#keyIn').value.trim();
        if (!/^sk-ant-/.test(k)) return toast('That does not look like an Anthropic API key (sk-ant-…).', 'bad');
        ai.setKey(k); toast('Guru is awake 🪔', 'good'); ctx.go();
      };
      return;
    }
    const chat = $('#chat');
    const render = () => {
      chat.innerHTML = hist.length ? hist.map((m, i) => `<div class="msg ${m.role === 'user' ? 'user' : 'bot'}">${m.role === 'user' ? esc(m.content) : md(m.content)}${m.role !== 'user' ? `<div><button class="btn ghost sm" data-speak="${i}" style="margin-top:.4rem">🔊</button></div>` : ''}</div>`).join('')
        : `<div class="msg bot">रामराम! 🙏 I’m Guru, your Gaddi teacher. Ask me anything about Gaddi words, grammar or culture, or switch to <b>Conversation</b> mode and let’s talk in Gaddi.</div>`;
      chat.scrollTop = chat.scrollHeight;
      $$('[data-speak]').forEach(b => b.onclick = () => {
        const t = hist[+b.dataset.speak].content;
        const deva = (t.match(/[ऀ-ॿ][ऀ-ॿ\s।,?!]*/g) || []).join(' । ');
        speakText(deva || t.replace(/[*`#|]/g, ''), deva ? 'hi-IN' : 'en-IN');
      });
    };
    render();
    const send = async text => {
      text = (text || '').trim();
      if (!text || busy) return;
      busy = true; $('#send').disabled = true; $('#stop').hidden = false;
      hist.push({ role: 'user', content: text });
      $('#msgIn').value = '';
      render();
      const bubble = document.createElement('div');
      bubble.className = 'msg bot typing'; chat.appendChild(bubble);
      ctrl = new AbortController();
      try {
        const out = await ai.chat(hist.slice(-20).map(m => ({ role: m.role, content: m.content })), {
          mode, signal: ctrl.signal,
          onText: (_, full) => { bubble.innerHTML = md(full); chat.scrollTop = chat.scrollHeight; },
        });
        hist.push({ role: 'assistant', content: out });
        ctx.award(2);
      } catch (e) {
        hist.pop();
        toast(e.name === 'AbortError' || /abort/i.test(e.message) ? 'Stopped.' : (e.status === 401 ? 'The API key was rejected. Check it in the Guru settings.' : e.message), 'bad');
      }
      store.set('guruChat', hist.slice(-40));
      busy = false; $('#send').disabled = false; $('#stop').hidden = true;
      render();
    };
    $('#send').onclick = () => send($('#msgIn').value);
    $('#stop').onclick = () => ctrl && ctrl.abort();
    $('#msgIn').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } };
    $$('[data-p]').forEach(b => b.onclick = () => send(b.dataset.p));
    $$('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#clear').onclick = () => { hist.length = 0; store.set('guruChat', []); render(); };
    $('#forget').onclick = () => { if (confirm('Remove your API key from this browser?')) { ai.clearKey(); ctx.go(); } };
    $('#gMic').onclick = async e => {
      if (!sttAvailable()) return toast('Voice input needs Chrome or Edge.', 'bad');
      const b = e.currentTarget; b.classList.add('on');
      try { const a = await listen({ lang: store.get('sttLang', 'hi-IN'), interim: t => { $('#msgIn').value = t; } }); if (a[0]) $('#msgIn').value = a[0]; } catch (err) { toast(err.message, 'bad'); }
      b.classList.remove('on');
    };
  });

  if (!ai.hasKey()) {
    return `<section class="view stack">
      <div class="card">
        <h1>🪔 Guru, your AI teacher</h1>
        <p>Guru is powered by Claude and grounded in this app’s Gaddi dictionary, grammar rules and authentic sentences. It can hold a conversation in Gaddi, explain grammar, correct your sentences, translate free text and name things your camera sees.</p>
        <div class="pattu thin"></div>
        <label class="lbl" for="keyIn">Your Anthropic API key</label>
        <div class="row"><input type="password" id="keyIn" placeholder="sk-ant-…" style="flex:1" autocomplete="off"><button class="btn" id="keySave">Wake Guru</button></div>
        <p class="muted small" style="margin-top:.8rem">Get a key at <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a>. It is stored only in this browser and sent only to api.anthropic.com. Usage is billed to your Anthropic account. Requests opt into server-side refusal fallback, so a declined request is retried on Anthropic’s recommended fallback model.</p>
        <p class="muted small">Everything else in the app (lessons, translator, forge, voice, lens) works offline without a key.</p>
      </div>
      <div class="card"><h3>What you can ask</h3><div class="row">${PROMPTS.map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div></div>
    </section>`;
  }
  return `<section class="view stack">
    <div class="card">
      <div class="row"><h1 style="margin:0">🪔 Guru</h1><span class="spacer"></span>
        <div class="seg"><button class="on" data-mode="tutor">🎓 Tutor</button><button data-mode="convo">💬 Conversation (in Gaddi)</button></div></div>
      <div class="chat" id="chat" style="margin-top:1rem" aria-live="polite"></div>
      <div class="composer"><button class="btn rec round" id="gMic" aria-label="Speak" style="width:52px;height:52px;font-size:1.2rem">🎙️</button>
        <textarea id="msgIn" placeholder="Ask in English, हिन्दी, पहाड़ी or Gaddi…" aria-label="Message"></textarea>
        <button class="btn" id="send">Send</button><button class="btn ghost" id="stop" hidden>Stop</button></div>
      <div class="row" style="margin-top:.8rem">${PROMPTS.map(p => `<span class="chip" data-p="${esc(p)}">${esc(p)}</span>`).join('')}</div>
      <div class="row" style="margin-top:.8rem"><button class="btn ghost sm" id="clear">🧹 New chat</button><button class="btn ghost sm" id="forget">🔑 Remove key</button>
        <span class="muted small">Guru can make mistakes; forms it marks as inferred should be checked with a speaker.</span></div>
    </div>
  </section>`;
}
