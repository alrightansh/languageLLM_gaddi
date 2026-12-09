// Learning path, lessons and lesson quizzes.
import { TIERS, LESSONS, lessonById } from '../data/lessons.js';
import { SENTENCES, plain } from '../data/sentences.js';
import { LEXICON, PRONOUNS } from '../data/lexicon.js';
import { CARDINALS, smallHindi, hindiDigit } from '../data/numbers.js';
import { G, gi, richG, esc, shuffle, toast, $, $$, script } from '../ui.js';
import { speakGaddi, listen, sttAvailable, pronunciationScore } from '../speech.js';
import { toDeva, toRoman } from '../translit.js';
import { srs, completeLesson, lessonsDone, addXP } from '../store.js';

const SENT = Object.fromEntries(SENTENCES.map(s => [s.n, s]));
const LEX = new Map(LEXICON.map(e => [e.g, e]));
// Words used in lessons that live in other tables.
const EXTRA = {
  'pəndʒ': { en: 'five', hi: 'पाँच' }, behi: { en: 'sit (polite command)', hi: 'बैठिए' }, 'mindʒo': { en: 'to me / me (dative)', hi: 'मुझे' },
  'merɑ': { en: 'my (masc.)', hi: 'मेरा' }, mei: { en: 'I (ergative)', hi: 'मैंने' }, tinni: { en: 'he/she (ergative)', hi: 'उसने' },
  'terɑ': { en: 'your (masc.)', hi: 'तेरा' }, 'ho-ɭɭ-ɑ': { en: 'must be (epistemic)', hi: 'होगा' }, mu: { en: 'I (subject-oblique, future)', hi: 'मैं (भविष्य)' },
};
export const wordInfo = g => LEX.get(g) || (EXTRA[g] && { g, ...EXTRA[g] }) || (CARDINALS.find(c => c.g === g) && { g, en: String(CARDINALS.find(c => c.g === g).n), hi: smallHindi(CARDINALS.find(c => c.g === g).n) }) || null;

export function exampleHTML(s, { src = true } = {}) {
  if (!s) return '';
  return `<div class="ex">${src ? `<span class="src" title="Example from A Grammar of Gaddi">📗 ${s.n < 400 ? 'Grammar' : ''}</span>` : ''}
    ${G(s.g, { size: 'lg' })}
    <div class="gl">${esc(s.gl)}</div>
    <div class="tr">${esc(s.en)} <span class="deva">· ${esc(s.hi)}</span></div></div>`;
}

// ── path ──
export function pathView(ctx) {
  const done = lessonsDone();
  const total = LESSONS.length, n = Object.keys(done).length;
  return `<section class="view stack">
    <div class="card">
      <div class="row"><div><h1>The shepherd’s trail</h1>
      <p class="muted">Four tiers, ${total} lessons: from your first sounds to split ergativity. Each lesson ends with a quiz; finish it to rescue its words into your star chart.</p></div>
      <div class="spacer"></div><div class="ring" style="--p:${Math.round((n / total) * 100)}"><span>${n}/${total}<br><small>done</small></span></div></div>
    </div>
    ${TIERS.map(t => `<div class="card tier">
      <div class="tier-head"><div class="tier-badge" style="background:${t.color}">${t.id}</div>
        <div><h2 style="margin:0">${esc(t.name)} <span class="muted small">· ${esc(t.title)} · ${esc(t.level)}</span></h2><p class="muted" style="margin:0">${esc(t.blurb)}</p></div></div>
      <div class="trail">${LESSONS.filter(l => l.tier === t.id).map(l => `<a class="stone ${done[l.id] != null ? 'done' : ''}" href="#/lesson/${l.id}">
          ${done[l.id] != null ? `<span class="sc">${done[l.id]}%</span>` : ''}<span class="ic">${l.icon}</span><b>${esc(l.title)}</b></a>`).join('')}</div>
    </div>`).join('')}
  </section>`;
}

// ── lesson ──
function block(b) {
  if (b.p) return `<div class="blk">${richG(b.p)}</div>`;
  if (b.tip) return `<div class="blk tip">${richG(b.tip)}</div>`;
  if (b.table) {
    const { head, rows, g = [] } = b.table;
    return `<div class="blk tablewrap"><table class="t"><thead><tr>${head.map(h => `<th>${richG(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td>${g.includes(i) && c && c !== '—' ? c.split(/\s*\/\s*/).map(x => gi(x)).join(' / ') : richG(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (b.words) return `<div class="blk wordrow">${b.words.map(w => { const e = wordInfo(w); return `<div class="wcard">${G(w)}<div class="mean">${e ? esc(e.en) + (e.hi ? ` · <span class="deva">${esc(e.hi)}</span>` : '') : ''}</div></div>`; }).join('')}</div>`;
  if (b.ex) return `<div class="blk">${b.ex.map(n => exampleHTML(SENT[n])).join('')}</div>`;
  if (b.pattern) return `<div class="blk pattern"><div class="f">${esc(b.pattern.f)}</div><div style="margin-top:.6rem">${G(b.pattern.g)}</div><div class="muted">${esc(b.pattern.en)}</div></div>`;
  if (b.numbers) {
    const [a, z] = b.numbers;
    return `<div class="blk wordrow">${CARDINALS.filter(c => c.n >= a && c.n <= z).map(c => `<div class="wcard"><div class="mean"><b style="font-size:1.3rem">${c.n}</b> <span class="deva">${hindiDigit(c.n)}</span></div>${G(c.g)}</div>`).join('')}</div>`;
  }
  if (b.pronouns) {
    return `<div class="blk tablewrap"><table class="t"><thead><tr><th>Person</th>${PRONOUNS.cases.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${PRONOUNS.rows.concat(PRONOUNS.honorific).map(r => `<tr><td><b>${esc(r.en)}</b>${r.hi ? `<br><span class="deva muted">${esc(r.hi)}</span>` : ''}</td>${r.forms.map(f => `<td>${f === '—' ? '—' : f.split(/\s*[,/]\s*/).map(x => { const m = x.match(/^(\S+)(.*)$/); return gi(m[1]) + esc(m[2] || ''); }).join(', ')}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>`;
  }
  return '';
}

export function lessonView(ctx, id) {
  const l = lessonById(id);
  if (!l) return `<section class="view card"><h2>Lesson not found</h2><a class="btn" href="#/learn">Back to the trail</a></section>`;
  const tier = TIERS.find(t => t.id === l.tier);
  const i = LESSONS.indexOf(l);
  const next = LESSONS[i + 1];
  setTimeout(() => {
    $('#startQuiz').onclick = () => runQuiz(ctx, l, $('#quizBox'));
    $('#hearAll') && ($('#hearAll').onclick = async () => { for (const w of l.vocab || []) { await speakGaddi(w); await new Promise(r => setTimeout(r, 250)); } });
  });
  return `<section class="view stack lesson">
    <div class="card">
      <div class="row"><a class="chip" href="#/learn">← Trail</a><span class="badge" style="background:${tier.color};color:#fff">Tier ${tier.id} · ${esc(tier.level)}</span></div>
      <h2 style="margin-top:.8rem"><span style="font-size:2.2rem">${l.icon}</span> ${esc(l.title)}</h2>
      <p class="muted">${esc(l.summary)}</p>
      ${l.vocab && l.vocab.length ? `<div class="row"><button class="btn ghost sm" id="hearAll">🔊 Hear the key words</button></div>` : ''}
      <div class="pattu thin"></div>
      ${l.blocks.map(block).join('')}
    </div>
    <div class="card quiz" id="quizBox">
      <h3>Ready? ${l.quiz.length} questions</h3>
      <p class="muted">Pass to add ${l.vocab ? l.vocab.length : 0} words to your star chart.</p>
      <button class="btn big" id="startQuiz">Start the quiz ✨</button>
    </div>
    ${next ? `<div class="row"><span class="spacer"></span><a class="btn ghost" href="#/lesson/${next.id}">Next: ${next.icon} ${esc(next.title)} →</a></div>` : ''}
  </section>`;
}

// ── quiz engine ──
function runQuiz(ctx, l, box) {
  const qs = l.quiz.slice();
  let k = 0, score = 0;
  const show = () => {
    if (k >= qs.length) return finish();
    const q = qs[k];
    const bar = `<div class="qbar"><i style="width:${(k / qs.length) * 100}%"></i></div><div class="muted small">Question ${k + 1} of ${qs.length}</div>`;
    if (q.q || q.listen) {
      const order = shuffle(q.o.map((o, i) => ({ o, i })));
      box.innerHTML = `${bar}<div class="qtext">${q.listen ? `Listen: what does this mean? <button class="btn sm gold" id="play">🔊 Play</button>` : richG(q.q)}</div>
        <div class="opts">${order.map(x => `<button class="opt" data-i="${x.i}">${richG(x.o)}</button>`).join('')}</div><div id="fb"></div>`;
      if (q.listen) { const p = () => speakGaddi(q.listen); $('#play', box).onclick = p; setTimeout(p, 300); }
      $$('.opt', box).forEach(b => b.onclick = () => {
        const ok = +b.dataset.i === q.a;
        $$('.opt', box).forEach(o => { o.disabled = true; if (+o.dataset.i === q.a) o.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        if (ok) score++;
        feedback(ok, q.why || (q.listen ? `${gi(q.listen)} = ${esc(q.o[q.a])}` : ''));
      });
    } else if (q.speak) {
      box.innerHTML = `${bar}<div class="qtext">Say this word aloud: <span class="muted">(${esc(q.en)})</span></div>
        <div class="row">${G(q.speak, { size: 'xl' })}</div>
        <div class="row" style="margin-top:1rem"><button class="btn gold" id="hear">🔊 Hear it</button><button class="btn rec" id="mic">🎙️ Speak</button>
        <button class="btn ghost sm" id="selfok">I said it ✓</button></div><div id="heard" class="muted" style="margin-top:.6rem"></div><div id="fb"></div>`;
      $('#hear', box).onclick = () => speakGaddi(q.speak);
      $('#selfok', box).onclick = () => { score += 0.7; feedback(true, 'Self-checked. Try the microphone for an automatic score.'); };
      $('#mic', box).onclick = async e => {
        if (!sttAvailable()) { toast('Speech recognition needs Chrome or Edge. Use “I said it” instead.'); return; }
        e.target.classList.add('on');
        try {
          const alts = await listen({ lang: 'hi-IN', interim: t => { $('#heard', box).textContent = '… ' + t; } });
          const r = pronunciationScore(q.speak, alts);
          $('#heard', box).innerHTML = `Heard: <b>${esc(r.heard || '(nothing)')}</b> · match ${Math.round(r.score * 100)}%`;
          const ok = r.score >= 0.6;
          if (ok) score++;
          feedback(ok, ok ? 'Shābāsh! Clear pronunciation.' : 'Close. Listen again and try once more, or tap “I said it”.', !ok);
        } catch (err) { toast(err.message, 'bad'); }
        e.target.classList.remove('on');
      };
    } else if (q.build) {
      const s = SENT[q.build];
      const words = plain(s.g).split(/\s+/);
      const pool = shuffle(words.map((w, i) => ({ w, i })));
      const ans = [];
      box.innerHTML = `${bar}<div class="qtext">Build the Gaddi sentence: <br><span style="font-weight:600">“${esc(s.en)}”</span> <span class="deva muted">${esc(s.hi)}</span></div>
        <div class="tiles answer" id="ans"></div><div style="height:10px"></div><div class="tiles" id="pool"></div>
        <div class="row" style="margin-top:1rem"><button class="btn" id="check" disabled>Check</button><button class="btn ghost sm" id="hint">🔊 Hint</button></div><div id="fb"></div>`;
      const tileHTML = x => { const d = toDeva(x.w), r = toRoman(x.w); const main = script() === 'ipa' ? x.w : script() === 'roman' ? r : d; return `<span class="wtile" data-i="${x.i}">${esc(main)}<span class="s">${esc(script() === 'ipa' ? d : x.w)}</span></span>`; };
      const draw = () => {
        $('#ans', box).innerHTML = ans.map(tileHTML).join('');
        $('#pool', box).innerHTML = pool.filter(p => !ans.includes(p)).map(tileHTML).join('');
        $('#check', box).disabled = ans.length !== words.length;
        $$('#pool .wtile', box).forEach(t => t.onclick = () => { const p = pool.find(x => x.i === +t.dataset.i); ans.push(p); speakGaddi(p.w); draw(); });
        $$('#ans .wtile', box).forEach(t => t.onclick = () => { ans.splice(ans.findIndex(x => x.i === +t.dataset.i), 1); draw(); });
      };
      draw();
      $('#hint', box).onclick = () => speakGaddi(plain(s.g));
      $('#check', box).onclick = () => {
        const ok = ans.map(x => x.w).join(' ') === words.join(' ');
        if (ok) score++;
        $('#check', box).disabled = true;
        feedback(ok, `${exampleHTML(s, { src: false })}`);
      };
    }
  };
  const feedback = (ok, why, retry) => {
    const fb = $('#fb', box);
    if (ok) ctx.sfx('ok'); else ctx.sfx('no');
    fb.innerHTML = `<div class="why">${ok ? '✅ <b>Correct!</b>' : '🌱 <b>Not quite.</b>'} ${why || ''}</div>
      <div class="row" style="margin-top:1rem">${retry ? '<button class="btn ghost" id="again">Try again</button>' : ''}<button class="btn" id="next">${k + 1 < qs.length ? 'Next →' : 'Finish'}</button></div>`;
    $('#next', box).onclick = () => { k++; show(); };
    if (retry) $('#again', box).onclick = () => show();
    $('#next', box).focus();
  };
  const finish = () => {
    const pct = Math.round((score / qs.length) * 100);
    const pass = pct >= 60;
    if (pass) {
      completeLesson(l.id, pct);
      const vocab = (l.vocab || []).filter(w => wordInfo(w));
      srs.addMany(vocab);
      ctx.award(20 + Math.round(pct / 5));
      ctx.world && ctx.world.celebrate();
    }
    box.innerHTML = `<div class="center"><div style="font-size:4rem">${pass ? '✦' : '☄️'}</div><h2>${pass ? 'Shābāsh!' : 'Keep flying!'}</h2>
      <p class="score">${pct}%</p><p class="muted">${pass ? `Lesson complete. ${(l.vocab || []).length} words became stars in your chart.` : 'Score 60% or more to complete the lesson.'}</p>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="retry">Retry quiz</button><a class="btn alt" href="#/practice">Practice words</a><a class="btn" href="#/learn">Back to trail</a></div></div>`;
    $('#retry', box).onclick = () => runQuiz(ctx, l, box);
  };
  show();
}
