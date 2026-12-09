// GADDIVERSE: experience controller. Loader → intro → orbit hub → missions → debrief → finale,
// plus the ship-systems panels (decoder, archive, manual, training, forge, black box, scanner, lore, log).
import { $, $$, esc, toast, modal, installSay, script, G } from './ui.js';
import { store, addXP, levelFor, srs } from './store.js';
import { LEXICON } from './data/lexicon.js';
import { toDeva } from './translit.js';
import { speakGaddi } from './speech.js';
import { cultureView, aboutView, FACTS } from './views/misc.js';
import { pathView, lessonView } from './views/learn.js';
import { practiceView } from './views/practice.js';
import { translateView, forgeView, dictionaryView } from './views/tools.js';
import { voiceView, lensView, leaveMedia } from './views/media.js';
import { sound } from './exp/sound.js';
import { PLANETS, HUB } from './exp/world.js';

const app = $('#app');
const KEYS = ['hear', 'build', 'speak'];
let world = null, missions = null, state = 'loading', hoverKey = null;
const setState = s => { state = s; document.body.dataset.state = s; };

// ── shared context for the panels (same API the views were written against) ──
function award(n, el) {
  addXP(n);
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight * 0.42, width: 0 };
  const p = document.createElement('div');
  p.className = 'xp-pop'; p.textContent = `+${n} XP`;
  p.style.left = (r.left + r.width / 2) + 'px'; p.style.top = r.top + 'px';
  document.body.appendChild(p); setTimeout(() => p.remove(), 1500);
  sound.xp(); stats();
}
const sfx = kind => (kind === 'ok' ? sound.ok() : kind === 'no' ? sound.no() : sound.xp());
const facade = { celebrate() { world && world.burst(world.ship.position, '#ffd27a', 200, 12); sound.ok(); }, setFlock() {}, setRoute() {}, setMood() {} };
const ctx = { award, sfx, go: () => route(), get world() { return world ? facade : null; } };

function stats() {
  const xp = store.get('xp', 0), lvl = levelFor(xp);
  $('#stats').innerHTML = `<span class="stat" title="Words rescued (your star chart)"><i>✦</i>${srs.count()}</span>
    <span class="stat" title="Day streak"><i>🔥</i>${store.get('streak', 0)}</span>
    <span class="stat" title="${esc(lvl.name)}"><i>XP</i>${xp}</span>`;
  const m = store.get('missions', {});
  $$('#mnav [data-m]').forEach(b => b.classList.toggle('done', !!(m[b.dataset.m] && m[b.dataset.m].done)));
  $('#mnav').classList.toggle('all', KEYS.every(k => m[k] && m[k].done));
  $$('.plabel').forEach(b => { const r = m[b.dataset.key]; b.querySelector('.pdone').textContent = r ? (r.done ? `✓ COMPLETE · BEST ${r.best}` : `${r.runs} RUN${r.runs > 1 ? 'S' : ''} · BEST ${r.best}`) : ''; });
}

// ── ship systems (panels) ──
const SYSTEMS = {
  translate: ['01', 'DECODER', 'English · हिन्दी · पहाड़ी ⇄ Gaddi', translateView],
  dictionary: ['02', 'ARCHIVE', 'Dictionary & numbers', dictionaryView],
  learn: ['03', 'FLIGHT MANUAL', 'Lessons, beginner → expert', pathView],
  practice: ['04', 'TRAINING', 'Star-chart flashcards & drills', practiceView],
  forge: ['05', 'FORGE', 'Build any sentence and see why', forgeView],
  voice: ['06', 'BLACK BOX', 'Voice lab & elders’ vault', voiceView],
  lens: ['07', 'SCANNER', 'Camera → Gaddi words', lensView],
  culture: ['08', 'LORE', 'The Gaddi way of life', cultureView],
  about: ['09', 'SHIP LOG', 'About, export, reset', aboutView],
};
function route() {
  leaveMedia();
  const [name = '', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const sysKey = name === 'lesson' ? 'learn' : name;
  const sys = SYSTEMS[sysKey];
  $$('#dock a').forEach(a => a.classList.toggle('on', a.dataset.r === sysKey));
  if (!sys) { closePanelUI(); return; }
  const view = name === 'lesson' ? lessonView : sys[3];
  $('#pCode').textContent = `SYS·${sys[0]}`; $('#pName').textContent = sys[1]; $('#pSub').textContent = sys[2];
  try { app.innerHTML = view(ctx, arg && decodeURIComponent(arg)); }
  catch (e) { console.error(e); app.innerHTML = `<section class="view card"><h2>System fault</h2><p class="muted">${esc(e.message)}</p></section>`; }
  document.body.classList.add('panel');
  $('#panel').scrollTop = 0;
  world && world.setThrottle(2);
  setTimeout(() => app.focus({ preventScroll: true }), 50);
  stats();
}
function closePanelUI() {
  document.body.classList.remove('panel');
  world && world.setThrottle(0);
  setTimeout(() => { if (!document.body.classList.contains('panel')) app.innerHTML = ''; }, 500);
  refreshConstellation();
  stats();
}
const closePanel = () => { if (location.hash && location.hash !== '#/') location.hash = '#/'; else closePanelUI(); };

// ── settings ──
function settings() {
  const m = modal(`<h2>Settings</h2>
    <label class="lbl">Show Gaddi mainly in</label>
    <div class="seg" id="sScript">${[['deva', 'देवनागरी'], ['ipa', 'IPA (exact)'], ['roman', 'Roman']].map(([k, n]) => `<button data-v="${k}" class="${script() === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Daily goal</label>
    <div class="seg" id="sGoal">${[20, 50, 100, 200].map(g => `<button data-v="${g}" class="${store.get('goal', 50) === g ? 'on' : ''}">${g} XP</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Graphics</label>
    <div class="seg" id="sGfx">${[['high', 'High'], ['low', 'Low (battery saver)']].map(([k, n]) => `<button data-v="${k}" class="${store.get('gfx', 'high') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="toggle" style="margin-top:1rem"><input type="checkbox" id="sSound" ${store.get('sound', true) ? 'checked' : ''}> Sound & music</label>
    <p class="muted small" style="margin-top:1rem">Voice and speed are in the <a href="#/voice">Black Box</a>. Export and reset are in the <a href="#/about">Ship log</a>.</p>`);
  const seg = (id, fn) => $$(`#${id} button`, m.el).forEach(b => b.onclick = () => { $$(`#${id} button`, m.el).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); });
  seg('sScript', v => { store.set('script', v); document.documentElement.dataset.script = v; if (document.body.classList.contains('panel')) route(); });
  seg('sGoal', v => store.set('goal', +v));
  seg('sGfx', v => { store.set('gfx', v); toast('Graphics change applies on reload.'); });
  $('#sSound', m.el).onchange = e => setSound(e.target.checked);
}
function setSound(on) {
  store.set('sound', on); sound.start(on);
  $('#soundBtn').classList.toggle('off', !on);
  $('#soundBtn').setAttribute('aria-pressed', String(on));
}

// ── custom cursor ──
function cursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.body.classList.add('fine');
  const c = $('#cursor'); let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; c.style.setProperty('--dx', x + 'px'); c.style.setProperty('--dy', y + 'px'); }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('down')); addEventListener('pointerup', () => c.classList.remove('down'));
  document.addEventListener('pointerover', e => {
    const t = e.target.closest && e.target.closest('a, button, [data-say], [data-hover], .chip, .opt, .dcard, .stone, .wtile, select, label, summary, .flash');
    c.classList.toggle('big', !!t);
    if (t && t.closest('#hud, #mnav, #dock, .plabel, #intro, #debrief, #finale')) sound.hover();
  });
  const tick = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.setProperty('--rx', cx + 'px'); c.style.setProperty('--ry', cy + 'px'); requestAnimationFrame(tick); };
  tick();
}

// ── loader ──
async function load() {
  const pct = $('#ldPct'), bar = $('#ldBar'), line = $('#ldLine');
  let shown = 0, target = 0;
  const lines = ['Spinning up TAKLI-1', 'Charting three worlds', 'Tuning the Hindi voice to Gaddi', 'Warming the drone', 'Listening for the unspoken'];
  const iv = setInterval(() => {
    shown += Math.max(0.4, (target - shown) * 0.12); shown = Math.min(shown, target);
    pct.textContent = String(Math.floor(shown)).padStart(3, '0'); bar.style.transform = `scaleX(${shown / 100})`;
    line.textContent = lines[Math.min(lines.length - 1, Math.floor(shown / 21))] + '…';
  }, 30);
  $('#ldFact').innerHTML = FACTS[Math.floor(Date.now() / 864e5) % FACTS.length];
  target = 18;
  await Promise.race([Promise.all(['700 64px Manrope', '500 46px "Noto Sans Devanagari"', '600 54px "Noto Sans Devanagari"', '700 60px "Gentium Book Plus"'].map(f => document.fonts.load(f).catch(() => {}))), new Promise(r => setTimeout(r, 2500))]);
  target = 45;
  await frame();
  try {
    const { createWorld } = await import('./exp/world.js');
    const pickWords = cats => LEXICON.filter(e => cats.includes(e.cat) && !/\s/.test(e.g) && e.g.length < 9).slice(0, 18).map(e => e.g);
    world = createWorld($('#gl'), { toDeva, low: store.get('gfx', 'high') === 'low', ringWords: { hear: pickWords(['nature', 'animals']), build: pickWords(['grammar', 'pronoun', 'question']), speak: pickWords(['culture', 'people']) } });
    target = 70; await frame();
    const { createMissions } = await import('./exp/missions.js');
    missions = createMissions(world, { award });
    world.compile(); world.start();
    if (/[?&]debug\b/.test(location.search)) window.GADDIVERSE = { world, missions };
    target = 92; await frame();
    buildHub();
  } catch (e) {
    console.error(e);
    document.body.classList.add('nogl');
  }
  target = 100;
  await new Promise(r => { const t = setInterval(() => { if (shown >= 99.5) { clearInterval(t); r(); } }, 40); });
  clearInterval(iv); pct.textContent = '100';
  await new Promise(r => setTimeout(r, 350));
}
const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

// ── intro ──
function intro() {
  setState('intro');
  if (world) { world.cam.pos.set(0, 70, 560); world.cam.look.set(0, 0, -80); world.ship.position.set(0, -30, 260); world.shipCtl.mode = 'cine'; }
  return new Promise(res => {
    const go = on => { sound.start(on); store.set('sound', on); $('#soundBtn').classList.toggle('off', !on); res(); };
    $('#enterSound').onclick = () => go(true);
    $('#enterSilent').onclick = () => go(false);
  });
}
async function enterHub(first) {
  setState('travel');
  if (world) {
    sound.launch(); world.setWarp(0.8); sound.warp(0.8);
    const s0 = world.ship.position.clone();
    world.tween(3.2, k => { world.ship.position.lerpVectors(s0, HUB.ship, k); world.ship.rotation.set(0, 0, Math.sin(k * Math.PI) * 0.5); }, 'out');
    setTimeout(() => { world.setWarp(0); sound.warp(0); }, 1900);
    await world.pose(HUB.pos, HUB.look, first ? 3.6 : 2.4, 'io', HUB.fov);
    world.shipCtl.mode = 'hub';
  }
  setState('hub');
  stats();
  if (first && !store.get('welcomed')) { store.set('welcomed', true); setTimeout(() => toast('Choose a world. Tap any Gaddi word to hear it 🔊'), 600); }
}

// ── hub: planets, labels, constellation ──
let constGroup = null, lastConstCount = -1;
function buildHub() {
  const labels = $('#plabels');
  labels.innerHTML = KEYS.map(k => { const P = PLANETS[k]; return `<button class="plabel" data-key="${k}" data-hover>
      <span class="mono">${P.idx} · ${P.name} · <span class="deva">${P.deva}</span> <span class="gl">${P.gloss}</span></span>
      <b>${P.title}</b><small>${P.sub}</small><em class="mono">LAUNCH MISSION ▸</em><span class="pdone mono"></span></button>`; }).join('');
  $$('.plabel', labels).forEach(b => {
    b.onclick = () => launch(b.dataset.key);
    b.onmouseenter = () => { hoverKey = b.dataset.key; }; b.onmouseleave = () => { hoverKey = null; };
  });
  const labelW = {};
  const measure = () => $$('.plabel', labels).forEach(b => { labelW[b.dataset.key] = b.offsetWidth; });
  measure(); document.fonts.ready.then(measure);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); if (state === 'hub') { world.ship.position.copy(HUB.ship); world.pose(HUB.pos, HUB.look, 0.8, 'io', HUB.fov); } }, 200); });
  const v = new world.THREE.Vector3();
  world.onFrame(() => {
    if (state !== 'hub') return;
    for (const k of KEYS) {
      const P = world.planets[k], el = labels.querySelector(`[data-key="${k}"]`);
      v.copy(P.pos); v.y += P.r * 1.25;
      const p = world.project(v), hw = (labelW[k] || 160) / 2;
      const x = Math.max(hw + 6, Math.min(innerWidth - hw - 6, p.x));
      el.style.transform = `translate(${x}px, ${p.y}px) translate(-50%, -100%)`;
      el.style.opacity = p.visible ? 1 : 0;
      const hot = hoverKey === k;
      el.classList.toggle('hot', hot);
      P.u.uGlow.value += ((hot ? 0.9 : 0) - P.u.uGlow.value) * 0.1;
      P.ring.rotation.y += hot ? 0.01 : 0;
    }
  });
  const canvas = $('#gl');
  const meshes = KEYS.map(k => world.planets[k].mesh);
  const keyOf = m => KEYS.find(k => world.planets[k].mesh === m);
  canvas.addEventListener('pointermove', e => {
    if (state !== 'hub' || e.pointerType !== 'mouse') return;
    const h = world.pick((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, meshes);
    const k = h ? keyOf(h.object) : null;
    if (k !== hoverKey) { hoverKey = k; if (k) sound.hover(); document.body.classList.toggle('hovering', !!k); }
  });
  canvas.addEventListener('click', e => {
    if (state !== 'hub') return;
    const h = world.pick((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, meshes);
    if (h) launch(keyOf(h.object));
  });
  refreshConstellation();
}
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function refreshConstellation() {
  if (!world) return;
  const words = Object.keys(srs.all());
  if (words.length === lastConstCount) return;
  lastConstCount = words.length;
  const T = world.THREE;
  if (constGroup) { world.constellation.remove(constGroup); constGroup.traverse(o => { o.geometry && o.geometry.dispose(); if (o.material) { o.material.map && o.material.map !== world.glowTex && o.material.map.dispose(); o.material.dispose(); } }); }
  constGroup = new T.Group();
  const pos = words.map(w => { const a = hash(w) * Math.PI * 1.1 - Math.PI * 0.55, b = hash(w + '·') * 0.5 + 0.12, r = 340 + hash('r' + w) * 60; return new T.Vector3(Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r + 20, -Math.cos(a) * Math.cos(b) * r - 120); });
  if (pos.length) {
    const g = new T.BufferGeometry().setFromPoints(pos);
    constGroup.add(new T.Points(g, new T.PointsMaterial({ color: '#ffe0a8', size: 9, map: world.glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
    const seg = []; pos.forEach((p, i) => { if (i) { seg.push(pos[i - 1], p); } });
    if (seg.length) constGroup.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg), new T.LineBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false })));
    words.slice(-24).forEach((w, j) => {
      const i = words.length - Math.min(24, words.length) + j;
      const s = world.textSprite([{ t: toDeva(w.replace(/-/g, '')), f: '600 44px "Noto Sans Devanagari", sans-serif', c: '#ffe6bf' }], { glow: '#ffb347', pad: 14 });
      s.scale.multiplyScalar(5); s.position.copy(pos[i]).add(new T.Vector3(0, 9, 0)); s.material.opacity = 0.7;
      constGroup.add(s);
    });
  }
  world.constellation.add(constGroup);
}

// ── missions ──
let busy = false;
async function launch(key) {
  if (busy || !missions) return;
  busy = true; hoverKey = null; document.body.classList.remove('hovering');
  if (document.body.classList.contains('panel')) closePanel();
  sound.click(); setState('travel');
  $$('#mnav [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === key));
  const res = await missions.run(key);
  busy = false;
  if (res.outcome === 'aborted') { await backToHub(); return; }
  debrief(res);
}
async function backToHub() {
  setState('travel'); $$('#mnav [data-m]').forEach(b => b.classList.remove('on'));
  await missions.toHub();
  refreshConstellation(); setState('hub'); stats();
}
function debrief(res) {
  setState('debrief');
  const P = PLANETS[res.key], m = store.get('missions', {});
  const allDone = KEYS.every(k => m[k] && m[k].done);
  const nextKey = KEYS[(KEYS.indexOf(res.key) + 1) % 3];
  const acc = res.total ? Math.round((res.correct / res.total) * 100) : 0;
  const title = res.outcome === 'done' ? (res.correct ? 'MISSION COMPLETE' : 'FLIGHT LOGGED') : res.outcome === 'failed' ? 'SHIELDS DOWN' : 'MISSION INTERRUPTED';
  $('#debrief').innerHTML = `<div class="db-in">
    <div class="mono db-k">${P.idx} · ${P.name} · DEBRIEF</div>
    <h2 class="db-title">${title}</h2>
    <div class="db-stats">
      <div><b>${res.correct}<small>/${res.total}</small></b><span class="mono">${res.key === 'speak' ? 'BEACONS LIT' : res.key === 'build' ? 'SENTENCES' : 'WORDS DECODED'}</span></div>
      <div><b>${acc}<small>%</small></b><span class="mono">ACCURACY</span></div>
      <div><b>${res.shields}<small>/3</small></b><span class="mono">SHIELDS</span></div>
      <div><b>${Math.floor(res.secs / 60)}:${String(res.secs % 60).padStart(2, '0')}</b><span class="mono">FLIGHT TIME</span></div>
    </div>
    ${res.words.length ? `<div class="mono db-k" style="margin-top:1.4rem">RESCUED INTO YOUR STAR CHART · TAP TO HEAR</div><div class="db-words">${res.words.slice(0, 18).map(w => `<span class="db-w">${G(w, { sub: false })}</span>`).join('')}</div>` : ''}
    <div class="db-actions">
      ${allDone && !store.get('finaleSeen') ? '<button class="cta" id="dbFinale" data-hover>✦ All three worlds answered. See the finale</button>' : ''}
      <button class="cta ${allDone && !store.get('finaleSeen') ? 'ghost' : ''}" id="dbNext" data-hover>Next world: ${PLANETS[nextKey].title} ▸</button>
      <button class="cta ghost" id="dbAgain" data-hover>↻ Fly again</button>
      <button class="cta ghost" id="dbHub" data-hover>Return to orbit</button>
    </div></div>`;
  if (res.outcome === 'done') { sound.ok(); world.burst(world.ship.position, '#ffd27a', 220, 14); }
  const leave = () => { $('#debrief').classList.add('out'); setTimeout(() => $('#debrief').classList.remove('out'), 600); };
  $('#dbNext').onclick = () => { leave(); launch(nextKey); };
  $('#dbAgain').onclick = () => { leave(); launch(res.key); };
  $('#dbHub').onclick = () => { leave(); backToHub(); };
  const f = $('#dbFinale'); if (f) f.onclick = () => { leave(); finale(); };
}
async function finale() {
  setState('travel');
  store.set('finaleSeen', true);
  refreshConstellation();
  await missions.fly(world.cam.pos, world.cam.look, new world.THREE.Vector3(0, 90, 420), new world.THREE.Vector3(0, 40, -200), new world.THREE.Vector3(0, 30, 250), 3.6, HUB.fov + 5);
  world.shipCtl.mode = 'cine';
  sound.finale();
  KEYS.forEach((k, i) => setTimeout(() => { const P = world.planets[k]; world.burst(P.pos, P.cfg.atm, 260, 14); world.tween(1.2, t => { P.u.uLit.value = t; }); }, i * 450));
  const xp = store.get('xp', 0);
  $('#finale').innerHTML = `<div class="fn-in">
    <div class="mono db-k">TRANSMISSION COMPLETE · ALL WORLDS ANSWERED</div>
    <h2 class="fn-title">Speak the<br><em>unspoken.</em></h2>
    <p class="fn-p">Every word you rescued is a star now. Gaddi lives as long as it is spoken: at home, with elders, in the hills. Keep flying, keep speaking.</p>
    <div class="db-stats"><div><b>${srs.count()}</b><span class="mono">STARS RESCUED</span></div><div><b>${xp}</b><span class="mono">XP</span></div><div><b>${store.get('streak', 0)}</b><span class="mono">DAY STREAK</span></div></div>
    <div class="db-actions"><button class="cta" id="fnHub" data-hover>Keep exploring ▸</button><a class="cta ghost" href="#/dictionary" id="fnArc" data-hover>Open the archive</a><button class="cta ghost" id="fnShare" data-hover>Share the voyage</button></div></div>`;
  setState('finale');
  $('#fnHub').onclick = async () => { KEYS.forEach(k => { world.planets[k].u.uLit.value = 0; }); await backToHub(); };
  $('#fnArc').onclick = () => { KEYS.forEach(k => { world.planets[k].u.uLit.value = 0; }); world.shipCtl.mode = 'hub'; world.ship.position.copy(HUB.ship); world.pose(HUB.pos, HUB.look, 1.5, 'io', HUB.fov); setState('hub'); };
  $('#fnShare').onclick = async () => {
    const data = { title: 'GADDIVERSE', text: `I rescued ${srs.count()} words of Gaddi, an endangered Himalayan language. Speak the unspoken:`, url: location.href.split('#')[0] };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(`${data.text} ${data.url}`); toast('Link copied ✦', 'good'); } } catch { /* cancelled */ }
  };
}

// ── boot ──
async function boot() {
  document.documentElement.dataset.script = script();
  installSay();
  cursor();
  $('#settingsBtn').onclick = settings;
  $('#soundBtn').onclick = () => setSound(!store.get('sound', true));
  $('#soundBtn').classList.toggle('off', !store.get('sound', true));
  $('#pClose').onclick = closePanel;
  $('#brand').onclick = e => { e.preventDefault(); if (state === 'hub' || state === 'finale') closePanel(); };
  $$('#mnav [data-m]').forEach(b => b.onclick = () => { if (state === 'hub') launch(b.dataset.m); });
  $('#mnavFinale').onclick = () => { if (state === 'hub') finale(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('panel') && !document.querySelector('.modal-back')) closePanel(); });
  addEventListener('hashchange', route);
  $('#dock').innerHTML = Object.entries(SYSTEMS).map(([k, [code, name]]) => `<a href="#/${k}" data-r="${k}" data-hover><span class="mono">${code}</span><b>${name}</b></a>`).join('');
  setState('loading');
  await load();
  $('#loader').classList.add('gone');
  stats();
  // Deep link straight into a system: skip the intro ceremony.
  const deep = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (deep && (SYSTEMS[deep] || deep === 'lesson')) {
    if (world) { world.cam.pos.copy(HUB.pos); world.cam.look.copy(HUB.look); world.cam.fov = HUB.fov; world.ship.position.copy(HUB.ship); world.shipCtl.mode = 'hub'; }
    setState('hub'); route();
    addEventListener('pointerdown', () => sound.start(store.get('sound', true)), { once: true });
    return;
  }
  await intro();
  await enterHub(true);
}
boot();
