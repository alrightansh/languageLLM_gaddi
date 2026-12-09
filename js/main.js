// Gaddi Boli: router, header, settings and shared context.
import { $, $$, esc, toast, modal, installSay, script } from './ui.js';
import { store, addXP, levelFor, srs } from './store.js';
import { homeView, cultureView, aboutView } from './views/misc.js';
import { pathView, lessonView } from './views/learn.js';
import { practiceView } from './views/practice.js';
import { translateView, forgeView, dictionaryView } from './views/tools.js';
import { voiceView, lensView, leaveMedia } from './views/media.js';
import { guruView } from './views/guru.js';

const app = $('#app');
let world = null;

// ── tiny sound effects (Web Audio, no files) ──
let actx;
function sfx(kind) {
  if (!store.get('sound', true)) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'ok' ? [659, 880, 1047] : kind === 'xp' ? [784, 988] : [220, 196];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      const t = actx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.4);
    });
  } catch { /* audio unavailable */ }
}

function award(n, el) {
  addXP(n);
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const p = document.createElement('div');
  p.className = 'xp-pop'; p.textContent = `+${n} xp`;
  p.style.left = (r.left + r.width / 2) + 'px'; p.style.top = (r.top) + 'px';
  document.body.appendChild(p); setTimeout(() => p.remove(), 1500);
  sfx('xp');
  stats();
}

function stats() {
  const xp = store.get('xp', 0), lvl = levelFor(xp);
  $('#stats').innerHTML = `<span class="stat" title="Day streak">🔥 ${store.get('streak', 0)}</span>
    <span class="stat" title="Words in your flock">🐑 ${srs.count()}</span>
    <span class="stat" title="${esc(lvl.name)}">⭐ ${xp} <span class="lv">${esc(lvl.name.split(' (')[0])}</span></span>`;
  world && world.setFlock(6 + srs.count() + srs.mastered() * 2);
}

const ctx = { award, sfx, go: () => route(), get world() { return world; } };

const ROUTES = {
  '': ['home', homeView], learn: ['learn', pathView], lesson: ['lesson', lessonView], practice: ['practice', practiceView],
  translate: ['translate', translateView], forge: ['forge', forgeView], dictionary: ['dictionary', dictionaryView],
  voice: ['voice', voiceView], lens: ['lens', lensView], guru: ['guru', guruView], culture: ['culture', cultureView], about: ['about', aboutView],
};
const BRIGHT = new Set(['home', 'culture']);

function route() {
  leaveMedia();
  const [name = '', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const [key, view] = ROUTES[name] || ROUTES[''];
  try { app.innerHTML = view(ctx, arg && decodeURIComponent(arg)); }
  catch (e) { console.error(e); app.innerHTML = `<section class="view card"><h2>Something went wrong</h2><p class="muted">${esc(e.message)}</p><a class="btn" href="#/">Home</a></section>`; }
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (key === 'lesson' ? 'learn' : key)));
  document.body.classList.toggle('dim', !BRIGHT.has(key));
  world && world.setRoute(key);
  scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  app.focus({ preventScroll: true });
  stats();
}

function settings() {
  const m = modal(`<h2>Settings</h2>
    <label class="lbl">Show Gaddi mainly in</label>
    <div class="seg" id="sScript">${[['deva', 'देवनागरी'], ['ipa', 'IPA (exact)'], ['roman', 'Roman']].map(([k, n]) => `<button data-v="${k}" class="${script() === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Valley light</label>
    <div class="seg" id="sMood">${[['', 'Follow my clock'], ['dawn', '🌅 Dawn'], ['day', '☀️ Day'], ['dusk', '🌇 Dusk'], ['night', '🌙 Night']].map(([k, n]) => `<button data-v="${k}" class="${store.get('mood', '') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Daily goal</label>
    <div class="seg" id="sGoal">${[20, 50, 100, 200].map(g => `<button data-v="${g}" class="${store.get('goal', 50) === g ? 'on' : ''}">${g} xp</button>`).join('')}</div>
    <label class="toggle" style="margin-top:1rem"><input type="checkbox" id="sSound" ${store.get('sound', true) ? 'checked' : ''}> Sound effects</label>
    <p class="muted small" style="margin-top:1rem">Voice and speed are in the <a href="#/voice">Voice Lab</a>. Data export and reset are in <a href="#/about">About</a>.</p>`);
  const seg = (id, fn) => $$(`#${id} button`, m.el).forEach(b => b.onclick = () => { $$(`#${id} button`, m.el).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); });
  seg('sScript', v => { store.set('script', v); document.documentElement.dataset.script = v; route(); });
  seg('sMood', v => { store.set('mood', v); world && world.setMood(v || null); });
  seg('sGoal', v => store.set('goal', +v));
  $('#sSound', m.el).onchange = e => store.set('sound', e.target.checked);
}

async function boot() {
  document.documentElement.dataset.script = script();
  installSay();
  $('#settingsBtn').onclick = settings;
  addEventListener('hashchange', route);
  route();
  try {
    const { initScene } = await import('./scene.js');
    world = initScene($('#world'));
    if (world) {
      if (store.get('mood')) world.setMood(store.get('mood'));
      const [name = ''] = location.hash.replace(/^#\/?/, '').split('/');
      world.setRoute((ROUTES[name] || ROUTES[''])[0]);
      stats();
    }
  } catch (e) { console.warn('3D scene unavailable', e); $('#world').classList.add('nogl'); }
  if (!store.get('welcomed')) {
    store.set('welcomed', true);
    setTimeout(() => toast('रामराम! Welcome to Gaddi Boli. Tap any Gaddi word to hear it 🔊'), 1200);
  }
}
boot();
