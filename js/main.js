// GADDIVERSE: experience controller.
// loader → landing → intro (4 beats around the pod) → cockpit (three world windows) →
// world card → explore & find the word particle → mission briefing → mini-game → complete → summary → cockpit.
// Ship systems (lessons, translator, dictionary, …) open as a panel over any state via #/routes.
import { $, $$, esc, toast, modal, installSay, script, G } from './ui.js';
import { store, addXP, levelFor, srs } from './store.js';
import { SENTENCES, plain } from './data/sentences.js';
import { cultureView, aboutView } from './views/misc.js';
import { pathView, lessonView } from './views/learn.js';
import { practiceView } from './views/practice.js';
import { translateView, forgeView, dictionaryView } from './views/tools.js';
import { voiceView, lensView, leaveMedia } from './views/media.js';
import { sound } from './exp/sound.js';
import { WORLDS, KEYS } from './exp/world.js';

const app = $('#app');
let world = null, games = null, state = 'loading', shots = {};
const setState = s => { state = s; document.body.dataset.state = s; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const V = (x, y, z) => new world.THREE.Vector3(x, y, z);

// ── shared context for the panels ──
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
const facade = { celebrate() { sound.ok(); }, setFlock() {}, setRoute() {}, setMood() {} };
const ctx = { award, sfx, go: () => route(), get world() { return world ? facade : null; } };

function stats() {
  const xp = store.get('xp', 0), lvl = levelFor(xp);
  $('#stats').innerHTML = `<span title="Words in your star chart">✦ ${srs.count()}</span><span title="${esc(lvl.name)}">${xp} XP</span>`;
}
const done = k => !!(store.get('missions', {})[k] || {}).done;

// ── ship systems (panels) ──
const SYSTEMS = {
  translate: ['01', 'Translator', 'English · हिन्दी · पहाड़ी ⇄ Gaddi', translateView],
  dictionary: ['02', 'Dictionary', 'Every word and number', dictionaryView],
  learn: ['03', 'Lessons', 'Beginner → expert', pathView],
  practice: ['04', 'Practice', 'Flashcards & drills', practiceView],
  forge: ['05', 'Sentence forge', 'Build any sentence and see why', forgeView],
  voice: ['06', 'Voice lab', 'Record & compare', voiceView],
  lens: ['07', 'Scanner', 'Camera → Gaddi words', lensView],
  culture: ['08', 'Lore', 'The Gaddi way of life', cultureView],
  about: ['09', 'About', 'Sources, export, reset', aboutView],
};
function route() {
  leaveMedia();
  const [name = '', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const key = name === 'lesson' ? 'learn' : name;
  const sys = SYSTEMS[key];
  if (!sys) { closePanelUI(); return; }
  const view = name === 'lesson' ? lessonView : sys[3];
  $('#pCode').textContent = sys[0]; $('#pName').textContent = sys[1]; $('#pSub').textContent = sys[2];
  try { app.innerHTML = view(ctx, arg && decodeURIComponent(arg)); }
  catch (e) { console.error(e); app.innerHTML = `<section class="view card"><h2>Something broke</h2><p class="muted">${esc(e.message)}</p></section>`; }
  document.body.classList.add('panel'); menu(false);
  $('#panel').scrollTop = 0;
  world && world.setThrottle(2);
  setTimeout(() => app.focus({ preventScroll: true }), 50);
  stats();
}
function closePanelUI() {
  document.body.classList.remove('panel');
  world && world.setThrottle(0);
  setTimeout(() => { if (!document.body.classList.contains('panel')) app.innerHTML = ''; }, 500);
  stats();
}
const closePanel = () => { if (location.hash && location.hash !== '#/') history.pushState(null, '', location.pathname + location.search + '#/'); closePanelUI(); };
function menu(open = !$('#sysmenu').classList.contains('on')) {
  $('#sysmenu').classList.toggle('on', open); $('#menuBtn').setAttribute('aria-expanded', String(open));
}

// ── settings ──
function settings() {
  const m = modal(`<h2>Settings</h2>
    <label class="lbl">Show Gaddi mainly in</label>
    <div class="seg" id="sScript">${[['deva', 'देवनागरी'], ['ipa', 'IPA (exact)'], ['roman', 'Roman']].map(([k, n]) => `<button data-v="${k}" class="${script() === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Daily goal</label>
    <div class="seg" id="sGoal">${[20, 50, 100, 200].map(g => `<button data-v="${g}" class="${store.get('goal', 50) === g ? 'on' : ''}">${g} XP</button>`).join('')}</div>
    <label class="lbl" style="margin-top:1rem">Graphics</label>
    <div class="seg" id="sGfx">${[['high', 'High'], ['low', 'Low (battery saver)']].map(([k, n]) => `<button data-v="${k}" class="${store.get('gfx', 'high') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <label class="toggle" style="margin-top:1rem"><input type="checkbox" id="sSound" ${store.get('sound', true) ? 'checked' : ''}> Sound & music</label>`);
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

// ── cursor: a soft dot that grows over anything clickable ──
function cursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.body.classList.add('fine');
  const c = $('#cursor'); let x = -99, y = -99, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest && e.target.closest('a, button, [data-say], .chip, .opt, .dcard, select, label, summary, .flash, .star');
    c.classList.toggle('big', !!t);
  });
  const tick = () => { cx += (x - cx) * 0.25; cy += (y - cy) * 0.25; c.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(tick); };
  tick();
}

// ── loader ──
async function load() {
  const bar = $('#ldBar'); let shown = 0, target = 0;
  const iv = setInterval(() => { shown += Math.max(0.3, (target - shown) * 0.1); shown = Math.min(shown, target); bar.style.transform = `scaleX(${shown / 100})`; }, 30);
  target = 20;
  await Promise.race([Promise.all(['500 64px "Inter Tight"', '400 20px "Inter Tight"', '500 46px "Noto Sans Devanagari"'].map(f => document.fonts.load(f).catch(() => {}))), wait(2500)]);
  target = 45; await frame();
  try {
    const { createWorld } = await import('./exp/world.js');
    world = createWorld($('#gl'), { low: store.get('gfx', 'high') === 'low' });
    target = 70; await frame();
    world.compile();
    KEYS.forEach(k => { shots[k] = world.snapshot(k); });
    world.setScene('space'); landingPose(true);
    world.start(); followRings();
    const { createGames } = await import('./exp/games.js');
    games = createGames(world, { award });
    if (/[?&]debug\b/.test(location.search)) window.GADDIVERSE = { world, games, go: enterWorld };
  } catch (e) { console.error(e); document.body.classList.add('nogl'); }
  target = 100;
  await new Promise(r => { const t = setInterval(() => { if (shown >= 99.5) { clearInterval(t); r(); } }, 40); });
  clearInterval(iv);
  $('#ldText').textContent = 'Ready';
  await wait(450);
}
const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

// ── landing & intro ──
function landingPose(now) {
  if (!world) return;
  const S = world.scenes.space; world.rig.lookRange = 0; world.rig.parallax = 0.6;
  const tall = innerWidth < innerHeight;
  const pos = V(0, -2.2, tall ? 30 : 22), look = V(0, tall ? 1.5 : -0.2, 0);
  S.pod.position.set(0, 0, -2); S.pod.userData.y = tall ? 9.5 : 6.6; S.pod.scale.setScalar(tall ? 2.4 : 2.9);
  if (now) { world.rig.pos.copy(pos); world.rig.look.copy(look); world.rig.fov = 45; return; }
  return world.pose(pos, look, 1.6, 'io', 45);
}
function landing() {
  setState('landing');
  if (world) { world.setScene('space'); landingPose(true); }
}
let introRun = 0;
function followRings() {
  const rings = $('#intro .rings'), S = world.scenes.space, c = new world.THREE.Vector3(), e = new world.THREE.Vector3();
  world.onFrame(() => {
    if (state !== 'intro' && state !== 'travel') return;
    c.copy(S.pod.position); const p = world.project(c);
    e.copy(world.camera.position).sub(c).normalize().cross(world.camera.up).normalize().multiplyScalar(2.1).add(c);
    const q = world.project(e), r = Math.hypot(q.x - p.x, q.y - p.y);
    rings.style.transform = `translate(${p.x}px, ${p.y}px) scale(${r / 150})`;
  });
}
async function intro() {
  const run = ++introRun;
  sound.start(store.get('sound', true)); sound.click(); sound.whoosh(1.8, true);
  setState('intro');
  if (world) world.pose(V(0, 0, 13.5), V(0, 0, 0), 1.8, 'io', 45);
  if (world) { const S = world.scenes.space; const y0 = S.pod.userData.y || 0, z0 = S.pod.position.z, s0 = S.pod.scale.x; world.tween(1.6, k => { S.pod.userData.y = y0 * (1 - k); S.pod.position.z = z0 * (1 - k); S.pod.scale.setScalar(s0 + (2.1 - s0) * k); }); }
  const beats = $$('#intro .beat'), segs = $$('#iProg i');
  segs.forEach(s => s.classList.remove('done', 'on'));
  // camera framing per beat: [camera pos, look, fov]
  const poses = [[V(0, 0, 13.5), V(0, 0, 0), 45], [V(5.6, 0.4, 12.5), V(4.4, 0.2, 0), 42], [V(-5.2, -0.6, 12), V(-4, 0, 0), 40], [V(0, 0, 17), V(0, 0, 0), 45]];
  let i = 0, next = null;
  const skip = () => { i = 99; next && next(); };
  $('#introSkip').onclick = e => { e.stopPropagation(); sound.click(); skip(); };
  $('#intro').onclick = e => { if (e.target.closest('#introSkip')) return; next && next(); };
  for (; i < beats.length; i++) {
    beats.forEach((b, j) => b.classList.toggle('on', j === i));
    segs.forEach((s, j) => { s.classList.toggle('done', j < i); s.classList.toggle('on', j === i); });
    $('#iProg').setAttribute('aria-valuenow', i + 1);
    $('#intro').dataset.beat = i;
    if (world) { const [p, l, f] = poses[i]; world.pose(p, l, 1.8, 'io', f); }
    if (i) sound.whoosh(1.2, i % 2 === 0);
    await new Promise(res => { next = res; setTimeout(res, 5200); });
    next = null;
    if (run !== introRun) return;
  }
  beats.forEach(b => b.classList.remove('on'));
  segs.forEach(s => s.classList.add('done'));
  await flyIntoPod();
  cockpit(true);
}
async function flyIntoPod() {
  setState('travel');
  if (!world) return;
  sound.launch();
  await world.pose(V(0, 0.4, 7), V(0, 0.3, 0), 1.2, 'in', 42);
  document.body.classList.add('flash');
  await world.pose(V(0, 0.3, 2.6), V(0, 0.3, 0), 0.7, 'in', 34);
  await wait(250);
  setTimeout(() => document.body.classList.remove('flash'), 400);
}

// ── cockpit: world carousel ──
let cur = 1;
function buildCockpit() {
  $('#ckTrack').innerHTML = KEYS.map((k, i) => { const W = WORLDS[k]; return `<div class="win" data-k="${k}" data-i="${i}">
      <div class="win-in" style="background-image:url(${shots[k] || ''})">
        <span class="done-pill">Completed</span>
        <h2>${W.title}</h2><p><b class="deva">${W.deva}</b> ${W.name} · “${W.gloss}”<br>${W.sub}</p>
        <button class="btn-dark sm win-go">Explore</button>
      </div>
      <span class="sr-only">${W.title}: ${W.sub}. World ${i + 1} of 3.</span></div>`; }).join('');
  $('#ckDots').innerHTML = KEYS.map((k, i) => `<button aria-label="World ${i + 1}: ${WORLDS[k].title}" data-i="${i}"></button>`).join('');
  $$('#ckDots button').forEach(b => b.onclick = () => select(+b.dataset.i));
  $$('.win').forEach(w => {
    w.onclick = e => {
      const i = +w.dataset.i;
      if (i !== cur) { select(i); return; }
      if (e.target.closest('.win-go')) enterWorld(w.dataset.k);
    };
  });
  // drag / swipe
  let x0 = null, moved = 0;
  const view = $('#ckView');
  view.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; });
  addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) { select(cur + (dx < 0 ? 1 : -1)); } });
  addEventListener('keydown', e => { if (state !== 'cockpit' || document.body.classList.contains('panel')) return; if (e.key === 'ArrowRight') select(cur + 1); if (e.key === 'ArrowLeft') select(cur - 1); if (e.key === 'Enter' && !e.target.closest('button,a')) enterWorld(KEYS[cur]); });
  // arrow cursor over the side windows
  const arrow = $('#ckArrow');
  view.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const side = e.clientX < innerWidth * 0.2 ? -1 : e.clientX > innerWidth * 0.8 ? 1 : 0;
    arrow.classList.toggle('on', !!side); arrow.textContent = side < 0 ? '←' : '→';
    arrow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    document.body.classList.toggle('arrowing', !!side);
  });
  view.addEventListener('pointerleave', () => { arrow.classList.remove('on'); document.body.classList.remove('arrowing'); });
  select(cur, true);
}
function select(i, silent) {
  cur = (i + 3) % 3;
  $$('.win').forEach(w => {
    let d = +w.dataset.i - cur; if (d > 1) d -= 3; if (d < -1) d += 3;
    w.style.setProperty('--d', d); w.classList.toggle('cur', d === 0);
    w.classList.toggle('done', done(w.dataset.k));
    w.setAttribute('aria-hidden', String(d !== 0));
  });
  $$('#ckDots button').forEach((b, j) => b.classList.toggle('on', j === cur));
  if (!silent) sound.whoosh(0.7, true);
}
function cockpit(first) {
  setState('cockpit');
  $('#cockpit').classList.remove('zoom');
  select(cur, true);
  if (world) { world.rig.lookRange = 0; }
  if (first && !store.get('welcomed')) { store.set('welcomed', true); setTimeout(() => toast('Tap any Gaddi word to hear it 🔊'), 900); }
}

// ── a world: card → explore → find → brief → game → complete → summary ──
let W = null, busy = false;
const COPY = {
  hear: {
    card: 'Gaddi has no school of its own. It lives in voices: grandparents, shepherds, songs on the trail. Start where every speaker starts: by listening.',
    brief: ['Lost Sounds', 'Words that nobody hears are the first to vanish. Listen to each Gaddi word and tap the star that carries it, until the stars join into a constellation.'],
    done: ['Huṇ complete', 'Listening comes first. Every word you caught is now in your star chart for practice.'],
    feature: ['Learn by ear', 'Each word you heard is saved to your star chart. Spaced practice brings it back just before you forget it.'],
    further: ['Keep listening', 'Work through the lessons, from first sounds to expert grammar, and hear every example.', 'Open lessons', '#/learn'],
    tag: ['nature', 'daily', 'description'],
  },
  build: {
    card: 'Gaddi sits close to Hindi, but its rules are its own: the verb agrees with gender, number and respect, never with person, and the future grows out of the infinitive.',
    brief: ['Word Order', 'The verb comes last, and its ending carries the meaning. Watch the needle sweep across four forms and stop it on the one that completes the sentence.'],
    done: ['Baṇā complete', 'Endings tell you who, how many, how respected, and when. That is the compass of Gaddi grammar.'],
    feature: ['Rules, not lists', 'Every sentence here was built by the grammar engine, from the same rules the lessons teach.'],
    further: ['Build your own', 'Pick a subject, a verb and a tense, and the forge builds the Gaddi sentence and explains each ending.', 'Open the forge', '#/forge'],
    tag: ['perfect', 'progressive', 'ergative'],
  },
  speak: {
    card: 'Gaddi is considered endangered. Each time a borrowed word takes a Gaddi word’s place, a little of the language fades. Guard the words that are truly Gaddi.',
    brief: ['Borrowed Words', 'Hindi and English look-alikes are heading for the crystal. Move the shield to block them, and let the true Gaddi word through.'],
    done: ['Boli complete', 'A language lives while its own words are used. Say them at home, with elders, in the hills.'],
    feature: ['Real-time recall', 'Telling Gaddi from its neighbours under pressure is how words become yours.'],
    further: ['Speak it aloud', 'Record yourself in the voice lab, compare with the reference, and keep clips of elders in your private vault.', 'Open the voice lab', '#/voice'],
    tag: ['culture', 'blessing', 'family'],
  },
};
function steps(n) { $$('#steps i').forEach((d, i) => { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); }); }

async function enterWorld(key) {
  if (busy) return; busy = true;
  sound.click(); sound.whoosh(1.4, true);
  W = { key, res: null };
  const D = WORLDS[key], C = COPY[key];
  $('#cockpit').classList.add('zoom');
  await wait(700);
  if (world) {
    world.resetWorld(key); world.setScene(key);
    const S = world.scenes[key];
    world.rig.pos.copy(S.cam.pos).add(V(0, 30, 40)); world.rig.look.copy(S.cam.look); world.rig.fov = 55; world.rig.lookRange = 0;
  }
  $('#briefCard').innerHTML = `<div class="cw-img" style="background-image:url(${shots[key] || ''})"></div>
    <h3>${esc(D.q)}</h3><p>${esc(C.card)}</p><button class="btn-light" id="briefGo">Explore</button>`;
  setState('brief'); steps(0);
  busy = false;
  await new Promise(r => { $('#briefGo').onclick = r; });
  sound.click();
  explore(key);
}
async function explore(key) {
  const D = WORLDS[key], S = world && world.scenes[key];
  $('#giant').textContent = D.title;
  $('#mission').classList.remove('on');
  setState('explore'); document.body.classList.add('giant-on');
  if (world) await world.pose(S.cam.pos, S.cam.look, 2.6, 'out', 55);
  document.body.classList.remove('giant-on');
  if (!world) { brief(key); return; }
  world.rig.lookRange = innerWidth < innerHeight ? 0.9 : 0.62;
  document.body.classList.add('finding');
  // labels for the three particles
  $('#plabels').innerHTML = S.parts.map((p, i) => `<button class="plabel ${i === 1 ? 'target' : ''}" data-i="${i}"><span>${esc(p.userData.label)}</span></button>`).join('') +
    `<button class="sr-only" id="activate">Activate the word particle and open the mission briefing</button>`;
  const v = new world.THREE.Vector3();
  const off = world.onFrame(() => {
    S.parts.forEach((p, i) => {
      const el = $(`#plabels [data-i="${i}"]`); if (!el) return;
      v.copy(p.position); v.y += 2.4;
      const q = world.project(v);
      el.style.transform = `translate(${q.x}px, ${q.y}px)`;
      el.style.opacity = q.visible ? 1 : 0;
    });
  });
  const target = S.parts[1];
  await new Promise(res => {
    const hit = i => { if (i === 1) res(); else { sound.no(); toast('This particle is quiet. Look for the glowing cube.'); } };
    $$('#plabels .plabel').forEach(b => b.onclick = () => hit(+b.dataset.i));
    $('#activate').onclick = () => res();
    const canvasClick = e => {
      if (state !== 'explore') return;
      const h = world.pick(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, S.parts);
      if (h) { let o = h.object; while (o && !S.parts.includes(o)) o = o.parent; if (o) hit(S.parts.indexOf(o)); }
    };
    $('#gl').addEventListener('click', canvasClick);
    W.cleanup = () => $('#gl').removeEventListener('click', canvasClick);
  });
  W.cleanup(); off();
  document.body.classList.remove('finding');
  sound.ok();
  world.rig.lookRange = 0; world.mouse.x = 0;
  const p = target.position;
  const camTo = V(p.x * 0.45 - 6, 6, p.z * 0.45 + 10);
  world.pose(camTo, V(p.x + 3, 5, p.z), 1.8, 'io', 55);
  await world.beamTo(key, target);
  brief(key);
}
async function brief(key) {
  const C = COPY[key];
  $('#mission').innerHTML = `<div class="cw-img sm" style="background-image:url(${shots[key] || ''})"><i class="gemi"></i></div>
    <h3>${esc(C.brief[0])}</h3><p>${esc(C.brief[1])}</p>
    <button class="btn-dark" id="mGo">Begin</button>`;
  $('#mission').classList.add('on');
  $('#mSkipGame') && $('#mSkipGame').remove();
  const sk = document.createElement('button'); sk.className = 'skipgame'; sk.id = 'mSkipGame'; sk.textContent = 'Skip Game'; $('#explore').appendChild(sk);
  const choice = await new Promise(r => { $('#mGo').onclick = () => r('go'); sk.onclick = () => r('skip'); });
  sk.remove(); sound.click();
  $('#mission').classList.remove('on');
  let res = { skipped: true };
  if (choice === 'go') {
    setState('game'); steps(1);
    if (world) {
      const S = world.scenes[key]; S.beam.visible = false; S.pool.visible = false; S.pod.visible = false; S.parts.forEach(o => { o.visible = false; o.userData.shadow.visible = false; });
      const tall = innerWidth < innerHeight;
      if (key === 'hear') await world.pose(V(0, 3, 0), V(0, 34, -60), 1.6, 'io', 60);
      if (key === 'build') await world.pose(V(0, 9, 8), V(0, 0, -16), 1.6, 'io', 50);
      if (key === 'speak') await world.pose(tall ? V(0, 7, -36) : V(0, 4.4, -47), S.crystal.position.clone().setY(3.6), 1.6, 'io', 50);
    }
    res = games ? await games.run(key) : { skipped: true };
  }
  complete(key, res);
}
async function complete(key, res) {
  const C = COPY[key], S = world && world.scenes[key];
  const m = store.get('missions', {}), prev = m[key] || { runs: 0, best: 0 };
  const score = res.skipped ? 0 : res.correct;
  store.set('missions', { ...m, [key]: { done: true, runs: prev.runs + 1, best: Math.max(prev.best, score), total: res.total || prev.total || 0 } });
  steps(2); setState('complete');
  if (world) {
    const p = S.parts[1].position;
    world.pose(V(p.x - 9, 5, p.z + 14), V(p.x + 1, 3, p.z), 1.6, 'io', 55);
    S.beam.visible = true; S.pool.visible = true; S.pod.visible = true; S.parts.forEach(o => { o.visible = true; o.userData.shadow.visible = true; });
    world.secure(key, S.parts[1]);
  }
  sound.beacon();
  const scoreLine = res.skipped ? '' : `<p class="score">${res.correct} / ${res.total} correct</p>`;
  $('#complete').innerHTML = `<article class="card-w done-card">${icon(key)}<h3>${esc(C.done[0])}</h3>${scoreLine}<p>${esc(C.done[1])}</p></article>`;
  await wait(3600);
  summary(key, res);
}
function icon(key) {
  if (key === 'hear') return `<svg class="ico" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="50" cy="50" r="40" stroke-dasharray="3 4"/><path d="M20 60 L35 30 L52 44 L70 22 L82 55 L60 72 L38 70 Z"/></g><g fill="currentColor"><circle cx="20" cy="60" r="3"/><circle cx="35" cy="30" r="3"/><circle cx="52" cy="44" r="3"/><circle cx="70" cy="22" r="3"/><circle cx="82" cy="55" r="3"/><circle cx="60" cy="72" r="3"/><circle cx="38" cy="70" r="3"/></g></svg>`;
  if (key === 'build') return `<svg class="ico" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="30" stroke-dasharray="2 4"/><path d="M50 14 L57 50 L50 86 L43 50 Z"/></g><circle cx="50" cy="50" r="4" fill="currentColor"/></svg>`;
  return `<svg class="ico" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="50" cy="50" r="40" stroke-dasharray="3 4"/><circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="16"/><path d="M50 10 v80 M10 50 h80"/></g><path d="M50 50 L78 30" stroke="currentColor" stroke-width="2.5"/></svg>`;
}
function summary(key, res) {
  const C = COPY[key];
  const pool = SENTENCES.filter(s => (s.tags || []).some(t => C.tag.includes(t)) && s.g.length < 70);
  const s = pool.length ? pool[Math.floor(Math.random() * pool.length)] : SENTENCES[0];
  const words = (res.words || []).slice(0, 8);
  const allDone = KEYS.every(done);
  $('#summary').innerHTML = `<div class="sum-row">
      <article class="card-w sum-card"><div class="sum-ico">${icon(key)}</div><h3>${esc(C.feature[0])}</h3><p>${esc(C.feature[1])}</p>
        ${words.length ? `<div class="sum-words">${words.map(w => G(w, { sub: false })).join('')}</div>` : ''}</article>
      <article class="card-w sum-card quote"><div class="q-g">${G(s.g)}</div><p class="q-en">“${esc(s.en)}”</p><p class="q-hi deva">${esc(s.hi)}</p>
        <div class="q-src"><span class="q-av" aria-hidden="true">ग</span><div><b>A Grammar of Gaddi</b><small>UCL Press 2026 · example ${esc(s.n)}</small></div></div></article>
      <article class="card-w sum-card further"><h3>${esc(C.further[0])}</h3><p>${esc(C.further[1])}</p><a class="btn-dark sm" href="${C.further[3]}">${esc(C.further[2])}</a></article>
    </div>
    <button class="btn-dark" id="sumBack">${allDone ? 'All three worlds complete · Back to the pod' : 'Explore other worlds'} <i class="arr">→</i></button>`;
  setState('summary');
  $('#sumBack').onclick = () => {
    sound.click(); sound.whoosh(1.2, false);
    const n = KEYS.findIndex(k => !done(k));
    cur = n >= 0 ? n : KEYS.indexOf(key);
    if (world) world.setScene('space');
    cockpit();
  };
}

// ── boot ──
async function boot() {
  document.documentElement.dataset.script = script();
  installSay(); cursor();
  $('#settingsBtn').onclick = settings;
  $('#soundBtn').onclick = () => setSound(!store.get('sound', true));
  $('#soundBtn').classList.toggle('off', !store.get('sound', true));
  $('#pClose').onclick = closePanel;
  $('#menuBtn').onclick = e => { e.stopPropagation(); menu(); };
  $('#sysmenu').innerHTML = Object.entries(SYSTEMS).map(([k, [, name, sub]]) => `<a href="#/${k}" role="menuitem"><b>${name}</b><small>${sub}</small></a>`).join('');
  document.addEventListener('click', e => { if (!e.target.closest('#sysmenu, #menuBtn')) menu(false); });
  $('#brand').onclick = e => { e.preventDefault(); closePanel(); if (['explore', 'brief', 'summary', 'complete'].includes(state)) { if (world) world.setScene('space'); cockpit(); } else if (state === 'cockpit') { introRun++; landing(); } };
  $('#begin').onclick = () => intro();
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('panel') && !document.querySelector('.modal-back')) closePanel(); });
  addEventListener('hashchange', route);
  setState('loading');
  await load();
  buildCockpit();
  $('#loader').classList.add('gone');
  stats();
  const deep = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (deep && (SYSTEMS[deep] || deep === 'lesson')) {
    cockpit(); route();
    addEventListener('pointerdown', () => sound.start(store.get('sound', true)), { once: true });
    return;
  }
  landing();
}
boot();
