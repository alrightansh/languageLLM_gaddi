// The three world mini-games. Each runs inside #game over its 3D world and resolves with
// { correct, total, words } (or { skipped: true }).
//  hear  · Star path   — hear a Gaddi word, tap the star that carries it; the stars join into a constellation.
//  build · Compass     — the needle sweeps over four word forms; tap to stop on the one that completes the sentence.
//  speak · Shield      — words fly at the crystal; block the look-alikes, let the true Gaddi word through.
import { LEXICON } from '../data/lexicon.js';
import { forge, VERBS } from '../forge.js';
import { plain } from '../data/sentences.js';
import { toDeva, toRoman } from '../translit.js';
import { speakGaddi } from '../speech.js';
import { srs } from '../store.js';
import { esc, shuffle, sample, script, $ } from '../ui.js';
import { sound } from './sound.js';

const short = en => { const s = en.split(/[;(/,]/)[0].trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const lexOf = g => LEXICON.find(e => e.g === g);
const CATS = new Set(['animals', 'nature', 'food', 'body', 'people', 'home', 'time', 'place', 'culture', 'quality']);
const WORDS = LEXICON.filter(e => CATS.has(e.cat) && /^(n|adj)$/.test(e.pos) && short(e.en).length <= 14 && !/\s/.test(e.g) && e.g.length <= 8);
const show = g => { const p = plain(g); return script() === 'roman' ? toRoman(p) : script() === 'ipa' ? g : toDeva(p); };
const sub = g => { const p = plain(g); return script() === 'deva' ? toRoman(p) : toDeva(p); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const say = g => speakGaddi(plain(g)).catch(() => {});

export function createGames(world, { award }) {
  const el = $('#game');
  let cancel = null; // set by the running game; Skip calls it

  function frame(html, instr) {
    el.innerHTML = `<div class="g-instr" id="gInstr">${instr}</div>${html}<button class="g-skip" id="gSkip">Skip</button>`;
    el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
    return new Promise(res => { $('#gSkip').onclick = () => { sound.click(); cancel && cancel(); res({ skipped: true }); }; });
  }
  const instr = (html, cls = '') => { const i = $('#gInstr'); if (!i) return; i.className = 'g-instr ' + cls; i.innerHTML = html; i.classList.remove('pop'); void i.offsetWidth; i.classList.add('pop'); };
  function close() { cancel = null; el.classList.remove('on'); setTimeout(() => { if (!el.classList.contains('on')) { el.hidden = true; el.innerHTML = ''; } }, 500); }
  const learned = (R, g) => { if (lexOf(g)) { srs.add(g); if (!R.words.includes(g)) R.words.push(g); } };

  // ═════ HEAR · star path ═════
  async function hear() {
    const SPOTS = [[.16, .27], [.33, .1], [.48, .25], [.64, .12], [.82, .3], [.64, .53], [.42, .55], [.22, .48]];
    const n = 6;
    const pool = sample(WORDS, 40); const picks = [];
    for (const w of pool) if (!picks.some(p => short(p.en) === short(w.en) || p.g === w.g)) { picks.push(w); if (picks.length === n) break; }
    const spots = SPOTS.slice(0, 8).filter((_, i) => i !== 3 && i !== 6).slice(0, n);
    const R = { correct: 0, total: n, words: [] };
    const ui = frame(`<div class="stars" id="stars">
        <svg class="st-lines" id="stLines" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        ${picks.map((w, i) => `<button class="star" data-i="${i}" style="left:${spots[i][0] * 100}%;top:${spots[i][1] * 100}%"><i></i><span class="st-l"><b>${esc(show(w.g))}</b><small>${esc(sub(w.g))}</small></span></button>`).join('')}
        <div class="st-gems" id="stGems"></div>
      </div>
      <div class="g-prompt" id="gPrompt"></div>`, 'Connect the stars to bring the words home.');
    let done = false; cancel = () => { done = true; };
    const order = shuffle(picks.map((_, i) => i));
    const chain = [];
    const draw = () => {
      const pts = chain.map(i => spots[i]);
      $('#stLines').innerHTML = pts.slice(1).map((p, k) => `<line x1="${pts[k][0] * 100}" y1="${pts[k][1] * 100}" x2="${p[0] * 100}" y2="${p[1] * 100}" />`).join('') +
        (chain.length === n ? `<line class="close" x1="${pts[n - 1][0] * 100}" y1="${pts[n - 1][1] * 100}" x2="${pts[0][0] * 100}" y2="${pts[0][1] * 100}" />` : '');
    };
    const play = async () => {
      await wait(1600);
      instr('Tap the star that carries the word you hear.');
      for (let r = 0; r < n && !done; r++) {
        const t = order[r], w = picks[t], audioOnly = r >= 3;
        $('#gPrompt').innerHTML = `<button class="g-listen" id="gListen" aria-label="Play the word again"><i></i><i></i><i></i></button>
          <div><small>${audioOnly ? 'Listen only' : 'Listen for'}</small><b id="gMean">${audioOnly ? '· · ·' : esc(short(w.en))}</b></div>
          ${audioOnly ? '<button class="g-hint" id="gHint">Show meaning</button>' : ''}`;
        $('#gListen').onclick = () => say(w.g);
        const h = $('#gHint'); if (h) h.onclick = () => { $('#gMean').textContent = short(w.en); h.remove(); };
        say(w.g);
        let first = true;
        const hit = await new Promise(res => {
          cancel = () => { done = true; res(false); };
          el.querySelectorAll('.star').forEach(b => b.onclick = () => {
            const i = +b.dataset.i; if (chain.includes(i)) return;
            say(picks[i].g);
            if (i === t) { b.classList.add('on'); res(first); }
            else { first = false; sound.no(); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
          });
        });
        if (done) break;
        chain.push(t); draw();
        if (hit) { R.correct++; sound.ok(); award(8, el.querySelector(`.star[data-i="${t}"]`)); } else sound.xp();
        learned(R, w.g);
        await wait(700);
      }
      if (done) return;
      $('#gPrompt').innerHTML = '';
      $('#stGems').innerHTML = [[.35, .3], [.55, .32], [.47, .44]].map(([x, y], i) => `<i class="gemi" style="left:${x * 100}%;top:${y * 100}%;animation-delay:${i * .15}s"></i>`).join('');
      instr(R.correct >= 4 ? 'Success' : 'Constellation complete', 'big');
      sound.ok(); await wait(2200);
    };
    const res = await Promise.race([ui, play().then(() => R)]);
    close(); return res;
  }

  // ═════ BUILD · compass ═════
  function round(level) {
    const subs = ['1sg', '2sg', '3sg', '1pl', 'ram', 'sita', 'mother', 'child', '3pl'];
    for (let tries = 0; tries < 30; tries++) {
      const tr = VERBS.filter(v => v.tr && v.obj && v.obj !== 'none'), intr = VERBS.filter(v => !v.tr);
      const v = level === 0 && Math.random() < 0.5 ? sample(intr, 1)[0] : sample(tr, 1)[0];
      const subj = sample(subs, 1)[0];
      const gender = subj === 'sita' || subj === 'mother' ? 'f' : Math.random() < 0.3 ? 'f' : 'm';
      const tam = [sample(['hab', 'prog'], 1)[0], sample(['fut', 'pastprog', 'hab'], 1)[0], sample(['pfv', 'prf'], 1)[0]][level];
      const spec = { subj, gender, verb: v.id, obj: v.tr ? v.obj : 'none', tam, neg: false, q: 'none', adv: 'none' };
      const r = forge(spec), words = r.words.map(w => w.g);
      const alts = [{ gender: gender === 'm' ? 'f' : 'm' }, { tam: tam === 'pfv' || tam === 'prf' ? 'hab' : 'pfv' }, { tam: 'fut' }, { tam: 'pastprog' }, { subj: sample(subs.filter(s => s !== subj), 1)[0] }, { tam: 'hab', gender: gender === 'm' ? 'f' : 'm' }];
      // the slot to blank: the first word that changes across variants
      const variants = alts.map(a => forge({ ...spec, ...a }).words.map(w => w.g));
      let idx = -1;
      for (let i = words.length - 1; i >= 0; i--) if (variants.some(vw => vw.length === words.length && vw[i] !== words[i])) { idx = i; break; }
      if (idx < 0) continue;
      const opts = [words[idx]];
      for (const vw of variants) if (vw.length === words.length && !opts.includes(vw[idx])) opts.push(vw[idx]);
      if (opts.length < 3) continue;
      return { words, idx, opts: shuffle(opts.slice(0, 4)), answer: words[idx], en: r.en, notes: r.notes };
    }
    return null;
  }
  async function build() {
    const rounds = 3, R = { correct: 0, total: rounds, words: [] };
    const ui = frame(`<div class="g-sentence" id="gSent"></div>
      <div class="compass" id="compass">
        <div class="cp-base"><div class="cp-face"><svg viewBox="-100 -100 200 200" id="cpSvg"></svg><svg class="cp-needle" id="cpNeedle" viewBox="-100 -100 200 200"><polygon points="0,-66 8,0 -8,0" fill="#e2546a" stroke="#24103f" stroke-width="1.5"/><polygon points="0,52 8,0 -8,0" fill="#24103f"/></svg><span class="cp-pin"></span></div></div>
        <i class="cp-loop"></i>
      </div>
      <div class="cp-tap" id="cpTap">Tap to stop</div>
      <div class="cp-dots" id="cpDots">${'<i></i>'.repeat(rounds)}</div>`, 'Stop the needle on the word that completes the sentence.');
    let done = false, raf = 0; cancel = () => { done = true; cancelAnimationFrame(raf); };
    const play = async () => {
      await wait(1500);
      for (let r = 0; r < rounds && !done; r++) {
        let q = null; for (let t = 0; t < 5 && !q; t++) q = round(r);
        if (!q) { R.total = r; break; }
        const n = q.opts.length, seg = 360 / n;
        $('#gSent').innerHTML = `<small>${esc(q.en)}</small><div class="gs-line">${q.words.map((w, i) => i === q.idx ? '<span class="gs-blank">?</span>' : `<span data-say="${esc(plain(w))}">${esc(show(w))}</span>`).join(' ')}</div>`;
        const arc = (a0, a1, r0, r1) => { const p = (a, r) => [Math.sin(a * Math.PI / 180) * r, -Math.cos(a * Math.PI / 180) * r]; const [x0, y0] = p(a0, r1), [x1, y1] = p(a1, r1), [x2, y2] = p(a1, r0), [x3, y3] = p(a0, r0); return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
        $('#cpSvg').innerHTML = `<circle r="92" class="cp-rim"/><circle r="70" class="cp-in"/>` +
          q.opts.map((o, i) => { const a0 = i * seg + 4, a1 = (i + 1) * seg - 4, mid = (a0 + a1) / 2, tx = Math.sin(mid * Math.PI / 180) * 80, ty = -Math.cos(mid * Math.PI / 180) * 80;
            return `<path class="cp-seg" data-i="${i}" d="${arc(a0, a1, 70, 90)}"/><text x="${tx}" y="${ty}" class="cp-t" dominant-baseline="middle" text-anchor="middle">${esc(show(o))}</text>`; }).join('') +
          Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<line class="cp-tick" x1="${Math.sin(a) * 62}" y1="${-Math.cos(a) * 62}" x2="${Math.sin(a) * (i % 6 ? 58 : 52)}" y2="${-Math.cos(a) * (i % 6 ? 58 : 52)}"/>`; }).join('');
        instr('Stop the needle on the word that completes the sentence.');
        const speed = 120 + r * 50; let ang = Math.random() * 360, last = performance.now(), stopped = false;
        const spin = now => { if (stopped || done) return; ang = (ang + speed * (now - last) / 1000) % 360; last = now; $('#cpNeedle').style.transform = `rotate(${ang}deg)`; raf = requestAnimationFrame(spin); };
        raf = requestAnimationFrame(spin);
        await new Promise(res => {
          const stop = e => { if (e.type === 'keydown' && e.code !== 'Space' && e.key !== 'Enter') return; if (e.target.closest && e.target.closest('.g-skip, [data-say]')) return; e.preventDefault && e.type === 'keydown' && e.preventDefault(); stopped = true; off(); res(); };
          const off = () => { el.removeEventListener('pointerdown', stop); removeEventListener('keydown', stop); };
          el.addEventListener('pointerdown', stop); addEventListener('keydown', stop);
          cancel = () => { done = true; cancelAnimationFrame(raf); off(); res(); };
        });
        if (done) break;
        const i = Math.floor(((ang % 360) + 360) % 360 / seg), ok = q.opts[i] === q.answer, ai = q.opts.indexOf(q.answer);
        el.querySelector(`.cp-seg[data-i="${i}"]`).classList.add(ok ? 'good' : 'bad');
        if (!ok) el.querySelector(`.cp-seg[data-i="${ai}"]`).classList.add('good');
        $('#gSent').querySelector('.gs-blank').outerHTML = `<span class="gs-fill ${ok ? 'ok' : 'no'}" data-say="${esc(plain(q.answer))}">${esc(show(q.answer))}</span>`;
        $('#cpDots').children[r].classList.add(ok ? 'ok' : 'no');
        say(q.words.join(' '));
        if (ok) { R.correct++; sound.ok(); award(12, $('#compass')); instr('Correct', 'big'); } else { sound.no(); instr(`It was <b>${esc(show(q.answer))}</b>`, 'big'); }
        q.words.forEach(w => learned(R, w));
        await wait(2600);
      }
      if (done) return;
      instr(R.correct >= 2 ? 'Success' : 'Course set', 'big'); await wait(1400);
    };
    const res = await Promise.race([ui, play().then(() => R)]);
    cancelAnimationFrame(raf); close(); return res;
  }

  // ═════ SPEAK · shield ═════
  function targets(n) {
    const ok = WORDS.filter(e => { const h = e.hi.split(/[,/;]/)[0].trim(); return h && !/\s/.test(h) && h !== toDeva(plain(e.g)) && /^[a-z]+$/i.test(short(e.en)); });
    return sample(ok, n).map(e => {
      const hi = e.hi.split(/[,/;]/)[0].trim();
      const other = sample(WORDS.filter(x => x.g !== e.g && short(x.en).toLowerCase() !== short(e.en).toLowerCase() && x.hi.split(/[,/;]/)[0].trim() !== hi), 1)[0];
      return { e, items: shuffle([{ t: show(e.g), s: sub(e.g), good: true }, { t: hi, s: 'Hindi', good: false }, { t: short(e.en).toLowerCase(), s: 'English', good: false }, { t: show(other.g), s: `= ${short(other.en).toLowerCase()}`, good: false }]) };
    });
  }
  async function speak() {
    const S = world.scenes.speak, rounds = 3, list = targets(rounds);
    const R = { correct: 0, total: rounds * 4, words: [] };
    const ui = frame(`<div class="shield" id="shield"><svg viewBox="-100 -100 200 200"><circle r="80" class="sh-ring"/><path id="shArc" class="sh-arc"/></svg></div>
      <div class="orbs" id="orbs"></div>
      <div class="sh-target" id="shTarget"></div>
      <div class="sh-bar" id="shBar"><i></i></div>`, 'Move the shield to defend the crystal.');
    let done = false, raf = 0; cancel = () => { done = true; };
    // place the shield around the crystal on screen
    let cx = innerWidth / 2, cy = innerHeight / 2, rad = 120, aim = -Math.PI / 2;
    const place = () => { const c = world.project(S.crystal.position.clone().setY(3.2)); cx = c.x; cy = c.y; rad = Math.min(innerWidth, innerHeight) * 0.2; const sh = $('#shield'); if (sh) { sh.style.left = cx + 'px'; sh.style.top = cy + 'px'; sh.style.width = sh.style.height = rad * 2.5 + 'px'; } };
    const arcPath = a => { const w = 0.5, p = t => `${Math.cos(t) * 80} ${Math.sin(t) * 80}`; return `M${p(a - w)} A80 80 0 0 1 ${p(a + w)}`; };
    const move = e => { aim = Math.atan2(e.clientY - cy, e.clientX - cx); };
    addEventListener('pointermove', move); addEventListener('pointerdown', move);
    const keys = e => { if (e.key === 'ArrowLeft' || e.key === 'a') aim -= 0.35; if (e.key === 'ArrowRight' || e.key === 'd') aim += 0.35; };
    addEventListener('keydown', keys);
    let shown = aim;
    const orbs = [];
    let hp = 1;
    const loop = now => {
      if (done) return; raf = requestAnimationFrame(loop);
      place();
      let d = aim - shown; d = Math.atan2(Math.sin(d), Math.cos(d)); shown += d * 0.35;
      $('#shArc').setAttribute('d', arcPath(shown));
      for (const o of orbs) {
        if (o.dead) continue;
        const k = Math.min(1, (now - o.t0) / o.dur), r = o.r0 * (1 - k) + rad * 0.92 * k;
        const x = cx + Math.cos(o.a) * r, y = cy + Math.sin(o.a) * r;
        o.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        if (k >= 1) {
          let da = o.a - shown; da = Math.atan2(Math.sin(da), Math.cos(da));
          const blocked = Math.abs(da) < 0.62;
          o.dead = true; o.res(blocked);
        }
      }
    };
    const bar = v => { $('#shBar').firstElementChild.style.transform = `scaleX(${v})`; };
    const play = async () => {
      await wait(1400);
      raf = requestAnimationFrame(loop);
      for (let r = 0; r < rounds && !done; r++) {
        const { e, items } = list[r];
        $('#shTarget').innerHTML = `<small>Protect the Gaddi word for</small><b>${esc(short(e.en).toLowerCase())}</b>`;
        instr('Block the look-alikes. Let the true Gaddi word reach the crystal.');
        say(e.g);
        await wait(900);
        const res = await Promise.all(items.map((it, i) => new Promise(res => {
          setTimeout(() => {
            if (done) return res(null);
            const a = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.6 + (i % 2 ? Math.PI : 0);
            const o = document.createElement('div'); o.className = 'orb'; o.innerHTML = `<b>${esc(it.t)}</b><small>${esc(it.s)}</small>`;
            $('#orbs').appendChild(o);
            const obj = { el: o, a, r0: Math.hypot(innerWidth, innerHeight) * 0.6, t0: performance.now(), dur: 4200 - r * 500, res: blocked => {
              const right = it.good ? !blocked : blocked;
              o.classList.add(blocked ? 'blocked' : 'in', right ? 'right' : 'wrong');
              if (right) { R.correct++; sound.xp(); } else { sound.no(); hp = Math.max(0, hp - 0.12); }
              if (it.good) instr(blocked ? 'You blocked the Gaddi word' : 'The true word got through', blocked ? 'bad' : 'good');
              else if (!blocked) instr('A look-alike got through', 'bad');
              setTimeout(() => o.remove(), 700); res(right);
            } };
            orbs.push(obj);
          }, i * 1500);
        })));
        if (done) break;
        learned(R, e.g);
        bar((r + 1) / rounds);
        if (res.every(Boolean)) { award(15, $('#shield')); instr('Keep defending', 'good'); } else instr('Keep defending');
        await wait(1100);
      }
      if (done) return;
      instr(R.correct >= R.total * 0.6 ? 'Success' : 'Failed', 'big');
      R.correct >= R.total * 0.6 ? sound.ok() : sound.no();
      await wait(1800);
    };
    const res = await Promise.race([ui, play().then(() => R)]);
    done = true; cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', move); removeEventListener('keydown', keys);
    close(); return res;
  }

  return { hear, build, speak, run: key => ({ hear, build, speak })[key](), abort: () => cancel && cancel() };
}
