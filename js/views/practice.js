// Practice: spaced-repetition flashcards (your flock), listening drill and speaking drill.
import { LEXICON } from '../data/lexicon.js';
import { G, esc, shuffle, sample, toast, $, $$ } from '../ui.js';
import { speakGaddi, listen, sttAvailable, pronunciationScore } from '../speech.js';
import { srs } from '../store.js';
import { wordInfo } from './learn.js';

const STARTER = ['pɑɳi', 'ɡʰər', 'əmmɑ', 'tʃɑtʃɑ', 'bʰɑi', 'roʈʈi', 'kʰɑ', 'piː', 'dʒɑ̥ɳ', 'kuɭi', 'ɡobru', 'kutr'];

export function practiceView(ctx) {
  const total = srs.count(), due = srs.due(), mastered = srs.mastered();
  setTimeout(() => {
    $$('[data-mode]').forEach(b => b.onclick = () => {
      $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
      const m = b.dataset.mode;
      const box = $('#pbox');
      if (m === 'cards') cards(ctx, box); else if (m === 'listen') listenDrill(ctx, box); else speakDrill(ctx, box);
    });
    $('#seed') && ($('#seed').onclick = () => { srs.addMany(STARTER.filter(w => wordInfo(w))); toast('12 starter words joined your flock 🐑', 'good'); ctx.go(); });
    cards(ctx, $('#pbox'));
  });
  return `<section class="view stack">
    <div class="card">
      <div class="row"><div><h1>Your flock</h1><p class="muted">Every word you learn becomes a sheep in the valley. Review them when they wander back (spaced repetition), and they’ll stay with you.</p></div>
        <div class="spacer"></div>
        <div class="row"><div class="ring" style="--p:${total ? Math.round((mastered / total) * 100) : 0}"><span>${mastered}<br><small>mastered</small></span></div>
        <div><div class="stat">🐑 ${total} words</div><div class="stat" style="margin-top:6px">⏰ ${due.length} due</div></div></div></div>
      ${total === 0 ? `<div class="tip">Your flock is empty. Finish a lesson, add words from the dictionary, or <button class="btn sm" id="seed">add 12 starter words</button></div>` : ''}
      <div class="seg" style="margin-top:.8rem"><button class="on" data-mode="cards">🃏 Flashcards</button><button data-mode="listen">👂 Listening</button><button data-mode="speak">🗣️ Speaking</button></div>
    </div>
    <div class="card" id="pbox"></div>
  </section>`;
}

function pool() {
  const mine = Object.keys(srs.all()).map(wordInfo).filter(Boolean);
  return mine.length >= 4 ? mine : LEXICON.filter(e => e.src.startsWith('WL')).slice(0, 60);
}

function cards(ctx, box) {
  let queue = srs.due().map(wordInfo).filter(Boolean);
  const fresh = !queue.length;
  if (fresh) queue = sample(pool(), 10);
  let i = 0, dir = 'g2m';
  const draw = () => {
    if (i >= queue.length) {
      box.innerHTML = `<div class="center"><div style="font-size:3.5rem">🌄</div><h2>All caught up!</h2><p class="muted">${fresh ? 'That was a free round.' : 'Your flock is safely home.'} Come back later for the next review.</p>
        <button class="btn" id="more">Another free round</button></div>`;
      $('#more', box).onclick = () => { queue = sample(pool(), 10); i = 0; draw(); };
      return;
    }
    const e = queue[i];
    const front = dir === 'g2m' ? G(e.g, { size: 'xl', say: false }) : `<div class="big">${esc(e.en)}</div><div class="deva" style="font-size:1.3rem">${esc(e.hi)}</div>`;
    const back = `${G(e.g, { size: 'xl', say: false })}<div class="big">${esc(e.en)}</div><div class="deva" style="font-size:1.2rem">${esc(e.hi)}</div>${e.note ? `<div class="muted small">${esc(e.note)}</div>` : ''}`;
    box.innerHTML = `<div class="row"><span class="muted small">Card ${i + 1} of ${queue.length}${fresh ? ' · free round' : ''}</span><span class="spacer"></span>
      <div class="seg"><button class="${dir === 'g2m' ? 'on' : ''}" data-d="g2m">Gaddi → meaning</button><button class="${dir === 'm2g' ? 'on' : ''}" data-d="m2g">Meaning → Gaddi</button></div></div>
      <div class="flash" id="flash" tabindex="0"><div class="flash-in"><div class="face">${front}<div class="muted small">tap to flip</div></div><div class="face back">${back}</div></div></div>
      <div class="grades" id="grades" style="visibility:hidden">
        <button class="btn ghost" data-q="0">😵 Again</button><button class="btn ghost" data-q="3">🤔 Hard</button><button class="btn alt" data-q="4">🙂 Good</button><button class="btn gold" data-q="5">🤩 Easy</button></div>`;
    const flash = $('#flash', box);
    const flip = () => { flash.classList.toggle('flipped'); $('#grades', box).style.visibility = 'visible'; if (flash.classList.contains('flipped')) speakGaddi(e.g); };
    flash.onclick = flip;
    flash.onkeydown = ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); flip(); } };
    if (dir === 'g2m') speakGaddi(e.g);
    $$('[data-d]', box).forEach(b => b.onclick = () => { dir = b.dataset.d; draw(); });
    $$('[data-q]', box).forEach(b => b.onclick = () => {
      const q = +b.dataset.q;
      srs.add(e.g); srs.grade(e.g, q);
      if (q >= 4) ctx.award(3, b);
      ctx.world && ctx.world.setFlock(6 + srs.mastered() * 2);
      i++; draw();
    });
    flash.focus();
  };
  draw();
}

function listenDrill(ctx, box) {
  const P = pool();
  let n = 0, right = 0;
  const round = () => {
    const opts = sample(P, 4), ans = opts[Math.floor(Math.random() * 4)];
    box.innerHTML = `<h3>Listen and choose</h3><p class="muted">Round ${n + 1} · score ${right}/${n}</p>
      <div class="row"><button class="btn gold big" id="play">🔊 Play word</button><button class="btn ghost sm" id="slow">🐢 Slow</button></div>
      <div class="opts" style="margin-top:1rem">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.en)} <span class="deva muted">· ${esc(o.hi)}</span></button>`).join('')}</div><div id="fb"></div>`;
    const play = r => speakGaddi(ans.g, { rate: r });
    $('#play', box).onclick = () => play(); $('#slow', box).onclick = () => play(0.55);
    setTimeout(play, 250);
    $$('.opt', box).forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.i] === ans;
      $$('.opt', box).forEach(o => { o.disabled = true; if (opts[+o.dataset.i] === ans) o.classList.add('ok'); });
      if (!ok) b.classList.add('no'); else { right++; ctx.award(2, b); }
      ctx.sfx(ok ? 'ok' : 'no');
      n++;
      $('#fb', box).innerHTML = `<div class="why">${G(ans.g)} = <b>${esc(ans.en)}</b></div><div class="row" style="margin-top:1rem"><button class="btn" id="nx">Next →</button></div>`;
      $('#nx', box).onclick = round; $('#nx', box).focus();
    });
  };
  round();
}

function speakDrill(ctx, box) {
  const P = shuffle(pool());
  let i = 0;
  const round = () => {
    const e = P[i % P.length];
    box.innerHTML = `<h3>Say it like a shepherd</h3><p class="muted">Hear it, then speak. The recogniser listens with a Hindi model and compares the sounds.</p>
      <div class="center" style="margin:1rem 0">${G(e.g, { size: 'xl' })}<div class="muted">${esc(e.en)} · <span class="deva">${esc(e.hi)}</span></div></div>
      <div class="row" style="justify-content:center"><button class="btn gold" id="hear">🔊 Hear</button><button class="btn rec round" id="mic" aria-label="Speak">🎙️</button><button class="btn ghost" id="skip">Skip →</button></div>
      <div class="center" id="res" style="margin-top:1rem"></div>`;
    $('#hear', box).onclick = () => speakGaddi(e.g);
    $('#skip', box).onclick = () => { i++; round(); };
    $('#mic', box).onclick = async ev => {
      if (!sttAvailable()) { toast('Speech recognition needs Chrome or Edge.', 'bad'); return; }
      const b = ev.currentTarget; b.classList.add('on');
      try {
        const alts = await listen({ lang: 'hi-IN', interim: t => { $('#res', box).innerHTML = `<span class="muted">… ${esc(t)}</span>`; } });
        const r = pronunciationScore(e.g, alts);
        const pct = Math.round(r.score * 100);
        $('#res', box).innerHTML = `<div class="score" style="color:${pct >= 70 ? 'var(--good)' : pct >= 45 ? 'var(--saffron)' : 'var(--bad)'}">${pct}%</div><div class="muted">Heard: “${esc(r.heard || '…')}”</div>
          <div class="row" style="justify-content:center;margin-top:.6rem"><button class="btn" id="nx">Next word →</button></div>`;
        if (pct >= 70) { ctx.award(4); srs.add(e.g); }
        $('#nx', box).onclick = () => { i++; round(); };
      } catch (err) { toast(err.message, 'bad'); }
      b.classList.remove('on');
    };
  };
  round();
}
