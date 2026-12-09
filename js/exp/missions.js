// The three missions (mini-games) and the warp flights between orbit and each world.
// 01 HUṆ  · HEAR EVERY WORD    — lane runner: hear a Gaddi word, fly through the gate with its meaning.
// 02 BAṆĀ · KNOW EVERY RULE    — orbital assembly: click floating word modules in Gaddi order (SOV, ergative, agreement).
// 03 BOLI · SPEAK THE UNSPOKEN — voice uplink: say the word; your voice powers a beacon on the snow world.
import { LEXICON } from '../data/lexicon.js';
import { SENTENCES, plain } from '../data/sentences.js';
import { forge, VERBS } from '../forge.js';
import { toDeva, toRoman } from '../translit.js';
import { speakGaddi, listen, sttAvailable, pronunciationScore, startMic, stopMic, micLevels, recorder } from '../speech.js';
import { srs, store } from '../store.js';
import { G, esc, shuffle, sample, script, $, $$ } from '../ui.js';
import { sound } from './sound.js';
import { HUB, PLANETS } from './world.js';

const ABORT = Symbol('abort');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const short = en => { const s = en.split(/[;(/]/)[0].trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const lexOf = g => LEXICON.find(e => e.g === g);
const WORD_CATS = new Set(['animals', 'nature', 'food', 'body', 'people', 'home', 'time', 'place', 'culture', 'quality', 'feeling']);
const WORDS = LEXICON.filter(e => WORD_CATS.has(e.cat) && /^(n|adj)$/.test(e.pos) && short(e.en).length <= 18 && !/\s/.test(e.g));

export function createMissions(world, { award }) {
  const { THREE, ship, shipCtl, planets } = world;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const gameEl = $('#game');
  let S = null; // current mission state

  // ── geometry of each mission's play space ──
  function stage(key) {
    const P = planets[key], r = P.r, p = P.pos, aspect = innerWidth / innerHeight;
    if (key === 'hear') { const O = p.clone().add(V(0, 0, r * 4)); const d = aspect < 1 ? 17 : 13; return { O, cam: O.clone().add(V(0, 4.6, d)), look: O.clone().add(V(0, 2.4, -30)), d }; }
    if (key === 'build') { const O = p.clone().add(V(0, 0, r * 3.2)); const d = aspect < 1 ? 22 : 15; return { O, cam: O.clone().add(V(0, 1.5, d)), look: O.clone().add(V(0, -0.5, -10)), d }; }
    if (aspect < 1) { const O = p.clone().add(V(-r * 0.6, r * 0.35, r * 3.2)); return { O, cam: O.clone().add(V(-1.5, 2.5, 18)), look: p.clone().lerp(O, 0.3), d: 18 }; }
    const O = p.clone().add(V(-r * 1.25, r * 0.3, r * 2.5));
    return { O, cam: O.clone().add(V(-3, 2.5, 13)), look: p.clone().lerp(O, 0.55), d: 13 };
  }

  // ── warp flight (shared by entry, exit and the finale) ──
  async function fly(fromCam, fromLook, toCam, toLook, shipTo, dur = 3.2, fov = 55) {
    shipCtl.mode = 'cine';
    const s0 = ship.position.clone(), mid = s0.clone().lerp(shipTo, 0.5).add(V(0, 10, 0));
    const c0 = fromCam.clone(), cm = fromCam.clone().lerp(toCam, 0.5).add(V(0, 14, 10)), l0 = fromLook.clone();
    const bez = (a, b, c, t) => a.clone().multiplyScalar((1 - t) * (1 - t)).add(b.clone().multiplyScalar(2 * (1 - t) * t)).add(c.clone().multiplyScalar(t * t));
    sound.launch(); sound.warp(1); world.setWarp(1); shipCtl.thrust = 1;
    const look = new THREE.Vector3(), prev = s0.clone(), f0 = world.cam.fov;
    await world.tween(dur, k => {
      const ks = clamp(k * 1.08, 0, 1);
      const sp = bez(s0, mid, shipTo, world.ease.io(ks));
      const dir = sp.clone().sub(prev); if (dir.lengthSq() > 1e-6) { look.copy(sp).sub(dir.normalize()); ship.lookAt(look); }
      prev.copy(sp); ship.position.copy(sp);
      world.cam.pos.copy(bez(c0, cm, toCam, k)); world.cam.look.lerpVectors(l0, toLook, world.ease.io(k)); world.cam.fov = f0 + (fov - f0) * k;
      if (k > 0.7) { world.setWarp(0); sound.warp(0); }
    }, 'io');
    world.shake(0.6); shipCtl.thrust = 0.4;
    const q0 = ship.quaternion.clone(), q1 = new THREE.Quaternion();
    await world.tween(0.5, k => ship.quaternion.slerpQuaternions(q0, q1, k));
    ship.rotation.set(0, 0, 0);
  }
  const toWorld = key => { const st = stage(key); return fly(world.cam.pos, world.cam.look, st.cam, st.look, st.O); };
  const toHub = () => fly(world.cam.pos, world.cam.look, HUB.pos, HUB.look, HUB.ship, 2.6, HUB.fov).then(() => { shipCtl.mode = 'hub'; });

  // ── HUD ──
  function hud(key, rounds) {
    const P = PLANETS[key];
    gameEl.innerHTML = `<div class="g-top">
        <div class="g-id"><span class="mono">MISSION ${P.idx} · ${P.name}</span><b>${P.title}</b></div>
        <div class="g-meta"><div class="shields" id="gShields" aria-label="Shields"></div><div class="mono" id="gRound"></div></div>
      </div>
      <div class="tx" id="tx" aria-live="polite"></div>
      <div class="g-bottom" id="gctl"></div>
      <button class="g-abort mono" id="gAbort" data-hover>✕ ABORT</button>`;
    gameEl.hidden = false; requestAnimationFrame(() => gameEl.classList.add('on'));
    $('#gAbort').onclick = () => abort();
    S.rounds = rounds; drawMeta();
  }
  function drawMeta() {
    if (!S) return;
    $('#gShields').innerHTML = [0, 1, 2].map(i => `<i class="${i < S.shields ? 'on' : ''}"></i>`).join('');
    $('#gRound').textContent = `${String(Math.min(S.round + 1, S.rounds)).padStart(2, '0')} / ${String(S.rounds).padStart(2, '0')}`;
  }
  const tx = html => { const el = $('#tx'); if (!el) return; el.classList.remove('in'); void el.offsetWidth; el.innerHTML = html; el.classList.add('in'); el.classList.toggle('compact', !!S && S.key !== 'speak'); };
  const ctl = html => { const el = $('#gctl'); if (el) el.innerHTML = html; };
  function hit() { S.shields--; drawMeta(); sound.no(); world.shake(1.2); document.body.classList.add('hit'); setTimeout(() => document.body.classList.remove('hit'), 350); }
  function good(g, xp, el) { S.correct++; if (g) { S.words.push(g); if (lexOf(g)) srs.add(g); } award(xp, el); }
  const wait = ms => new Promise((res, rej) => { const t = setTimeout(() => (S && !S.aborted ? res() : rej(ABORT)), ms); S.timers.push(t); });
  const check = () => { if (!S || S.aborted) throw ABORT; };
  function on(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); S.cleanup.push(() => target.removeEventListener(ev, fn, opt)); }
  function frame(fn) { S.cleanup.push(world.onFrame(fn)); }
  function own(obj) { world.scene.add(obj); S.cleanup.push(() => { world.scene.remove(obj); obj.traverse(o => { o.geometry && o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); }); return obj; }
  let abortResolve = null;
  const scaleShip = to => { const from = ship.scale.x; world.tween(0.6, k => ship.scale.setScalar(from + (to - from) * k)); };
  function abort() { if (!S || S.aborted) return; S.aborted = true; sound.click(); abortResolve && abortResolve(ABORT); }

  // ═════════ 01 · HEAR EVERY WORD ═════════
  async function hear() {
    const st = stage('hear'), O = st.O, aspect = innerWidth / innerHeight;
    const spacing = clamp(0.52 * aspect * st.d / 1.55, 2.3, 6.2), laneX = i => (i - 1) * spacing;
    const rounds = 10; hud('hear', rounds);
    scaleShip(clamp(spacing / 6.5, 0.4, 0.95));
    shipCtl.mode = 'game'; shipCtl.damp = 9; shipCtl.extraVel.set(0, 0, 22); world.setWarp(0.12);
    // camera drifts with the ship so it stays near centre; gates still line up on arrival
    frame(() => { const dx = ship.position.x - O.x; world.cam.pos.x = st.cam.x + dx * 0.65; world.cam.look.x = st.look.x + dx * 0.45; });
    let lane = 1;
    const setLane = l => { const n = clamp(l, 0, 2); if (n !== lane) { lane = n; sound.hover(); } shipCtl.target.set(O.x + laneX(lane), O.y, O.z); };
    setLane(1);
    on(window, 'keydown', e => {
      if (/^(ArrowLeft|a|A)$/.test(e.key)) setLane(lane - 1);
      else if (/^(ArrowRight|d|D)$/.test(e.key)) setLane(lane + 1);
      else if (/^[123]$/.test(e.key)) setLane(+e.key - 1);
      else if (/^(r|R)$/.test(e.key)) replay();
    });
    const canvas = world.renderer.domElement;
    on(canvas, 'pointermove', e => { if (e.pointerType === 'mouse') setLane(Math.floor((e.clientX / innerWidth) * 3)); });
    on(canvas, 'pointerdown', e => setLane(Math.floor((e.clientX / innerWidth) * 3)));
    let current = null;
    const replay = () => current && speakGaddi(current.g);
    ctl(`<div class="g-side"><button class="gbtn" id="hL" aria-label="Steer left">◀</button><button class="gbtn" id="hR" data-hover aria-label="Replay word">🔊<kbd>R</kbd></button></div>
      <div class="g-side"><button class="gbtn" id="hRt" aria-label="Steer right">▶</button></div>
      <p class="g-hint mono">STEER ◀ ▶ · A / D · MOUSE · TAP A LANE</p>`);
    $('#gctl').classList.add('split');
    $('#hL').onclick = () => setLane(lane - 1); $('#hRt').onclick = () => setLane(lane + 1); $('#hR').onclick = replay;

    const pool = WORDS.slice();
    const known = Object.keys(srs.all()).map(lexOf).filter(e => e && WORDS.includes(e));
    const used = new Set();
    for (S.round = 0; S.round < rounds && S.shields > 0; S.round++) {
      check(); drawMeta();
      let e = (known.length && Math.random() < 0.3 ? sample(known, 1)[0] : null) || sample(pool, 1)[0];
      while (used.has(e.g)) e = sample(pool, 1)[0];
      used.add(e.g); current = e;
      const same = pool.filter(x => x.cat === e.cat && short(x.en) !== short(e.en));
      const other = pool.filter(x => short(x.en) !== short(e.en));
      const dis = [];
      for (const x of shuffle(S.round > 3 && same.length > 3 ? same : other)) { if (!dis.some(d => short(d.en) === short(x.en))) dis.push(x); if (dis.length === 2) break; }
      const opts = shuffle([e, ...dis]);
      const answer = opts.indexOf(e);
      const audioOnly = S.round >= 5;
      tx(`<div class="mono tx-k">${audioOnly ? 'AUDIO-ONLY TRANSMISSION · DECODE BY EAR' : 'INCOMING TRANSMISSION'}</div>
        ${audioOnly ? '<div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' : G(e.g, { size: 'xl' })}
        <div class="tx-sub">Fly through its meaning</div>`);
      speakGaddi(e.g);
      await wait(700);
      // gates
      const T = S.round < 3 ? 6.4 : S.round < 6 ? 5.4 : 4.6, z0 = O.z - 54;
      const group = own(new THREE.Group());
      const gates = opts.map((o, i) => {
        const g = new THREE.Group(); g.position.set(O.x + laneX(i), O.y, 0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(spacing * 0.43, 0.07, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 2.6), transparent: true, opacity: 0, toneMapped: false }));
        const label = world.textSprite([{ t: short(o.en), f: '700 64px Manrope, sans-serif', c: '#ffffff' }, { t: o.hi.split(/[;,/]/)[0].trim(), f: '500 46px "Noto Sans Devanagari", sans-serif', c: '#ffd59a' }], { bg: 'rgba(6,8,26,0.62)', border: 'rgba(110,242,255,0.55)', pad: 34 });
        const k = (spacing * 0.7) / label.scale.x; label.scale.multiplyScalar(Math.min(k, (spacing * 0.5) / label.scale.y));
        label.material.opacity = 0;
        g.userData.gate = { lane: i, correct: o === e };
        g.add(ring, label); group.add(g); return { g, ring, label };
      });
      let t = 0, resolved = false;
      const result = await new Promise((res, rej) => {
        abortResolve = rej;
        const off = world.onFrame(dt => {
          t += dt; const k = t / T;
          group.position.z = z0 + (O.z - z0) * k + (k > 1 ? (k - 1) * 40 : 0);
          gates.forEach(({ ring, label }, i) => {
            const a = clamp(t / 0.6, 0, 1) * (resolved && i !== answer ? 0.35 : 1);
            ring.material.opacity = a; label.material.opacity = a;
            ring.rotation.z += dt * (i === lane ? 1.6 : 0.4);
            ring.scale.setScalar(i === lane && !resolved ? 1.06 : 1);
          });
          if (!resolved && k >= 1) { resolved = true; res(lane === answer); }
          if (k > 1.6) off();
        });
        S.cleanup.push(off);
      });
      abortResolve = null; check();
      if (result) {
        sound.ok(); world.burst(ship.position, '#ffd27a', 120, 10);
        gates[answer].ring.material.color.setRGB(3, 2.2, 0.6);
        good(e.g, 5);
      } else {
        hit(); world.burst(ship.position.clone().add(V(0, 0, -2)), '#ff5a36', 90, 7);
        gates[lane].ring.material.color.setRGB(3, 0.4, 0.3);
      }
      S.total++;
      tx(`<div class="mono tx-k ${result ? 'ok' : 'bad'}">${result ? '✓ DECODED' : '✕ SHIELD HIT'}</div>${G(e.g, { size: 'lg' })}<div class="tx-sub">= <b>${esc(short(e.en))}</b> · <span class="deva">${esc(e.hi)}</span></div>`);
      await wait(result ? 1300 : 2100);
      world.scene.remove(group);
    }
    shipCtl.extraVel.set(0, 0, 0); world.setWarp(0);
  }

  // ═════════ 02 · KNOW EVERY RULE ═════════
  function forgeRound(level) {
    const subs = ['1sg', '2sg', '3sg', '1pl', 'ram', 'sita', 'mother', 'child', '3pl'];
    const tr = VERBS.filter(v => v.tr && v.obj && v.obj !== 'none');
    const intr = VERBS.filter(v => !v.tr);
    const v = level === 1 && Math.random() < 0.4 ? sample(intr, 1)[0] : sample(tr, 1)[0];
    const subj = sample(subs, 1)[0];
    const gender = subj === 'sita' || subj === 'mother' ? 'f' : Math.random() < 0.3 ? 'f' : 'm';
    const tam = [sample(['hab', 'prog'], 1)[0], sample(['fut', 'prog', 'pastprog'], 1)[0], sample(['pfv', 'prf'], 1)[0], sample(['hab', 'pfv', 'fut'], 1)[0]][level];
    const spec = { subj, gender, verb: v.id, obj: v.tr ? v.obj : 'none', tam, neg: level === 3, q: 'none', adv: 'none' };
    const r = forge(spec);
    const words = r.words.map(w => w.g);
    const alt = [{ tam: tam === 'pfv' || tam === 'prf' ? 'hab' : 'pfv' }, { gender: gender === 'm' ? 'f' : 'm' }, { subj: sample(subs.filter(s => s !== subj), 1)[0] }, { tam: 'fut' }];
    const dis = [];
    for (const a of shuffle(alt)) for (const w of forge({ ...spec, ...a }).words) if (!words.includes(w.g) && !dis.includes(w.g)) dis.push(w.g);
    return { words, dis: dis.slice(0, level < 2 ? 2 : 3), en: r.en, hi: r.hi, ipa: r.ipa, gloss: r.words, notes: r.notes, forged: true };
  }
  function realRound() {
    const pool = SENTENCES.filter(s => { const n = s.g.split(/\s+/).length; return n >= 3 && n <= 6 && !/[()]/.test(s.g); });
    const s = sample(pool, 1)[0];
    const words = s.g.replace(/[,?.!]/g, '').split(/\s+/);
    const dis = sample(LEXICON.filter(e => !words.includes(e.g) && /^(n|v|adj)$/.test(e.pos) && !/\s/.test(e.g)), 3).map(e => e.g);
    return { words, dis, en: s.en, hi: s.hi, ipa: s.g, gloss: words.map((w, i) => ({ g: w, gl: (s.gl || '').split(/\s+/)[i] || '' })), notes: [`Authentic sentence ${s.n} from <i>A Grammar of Gaddi</i>.`], forged: false };
  }
  function moduleSprite(g, scale) {
    const p = plain(g), main = script() === 'roman' ? toRoman(p) : script() === 'ipa' ? g : toDeva(p);
    const sub = script() === 'deva' ? g : toDeva(p);
    const s = world.textSprite([{ t: main, f: `700 ${script() === 'deva' ? 70 : 60}px ${script() === 'deva' ? '"Noto Sans Devanagari"' : '"Gentium Book Plus", serif'}`, c: '#ffffff' }, { t: sub, f: `400 38px ${script() === 'deva' ? '"Gentium Book Plus", serif' : '"Noto Sans Devanagari"'}`, c: '#9fe9ff' }],
      { bg: 'rgba(10,12,40,0.72)', border: 'rgba(124,140,255,0.85)', pad: 40, w: 420, h: 220 });
    s.scale.multiplyScalar(scale / s.scale.x);
    return s;
  }
  async function build() {
    const st = stage('build'), O = st.O, aspect = innerWidth / innerHeight;
    const rounds = 5; hud('build', rounds);
    scaleShip(aspect < 1 ? 0.5 : 0.55);
    shipCtl.mode = 'game'; shipCtl.damp = 3; shipCtl.target.copy(O.clone().add(aspect < 1 ? V(0, -9, 0) : V(0, -5.2, 4)));
    const canvas = world.renderer.domElement;
    // Screen-space layout: modules fill the gap between the transmission panel and the rail, so they never hide behind HTML.
    const vcam = world.camera.clone(), ray = new THREE.Raycaster(), ndcV = new THREE.Vector2();
    const at = (px, py, dz = 0) => {
      vcam.aspect = innerWidth / innerHeight; vcam.fov = world.cam.fov; vcam.position.copy(st.cam); vcam.lookAt(st.look); vcam.updateProjectionMatrix(); vcam.updateMatrixWorld();
      ray.setFromCamera(ndcV.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1), vcam);
      return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -(O.z + dz)), V(0, 0, 0)) || O.clone();
    };
    const perPx = () => at(innerWidth / 2 + 50, innerHeight / 2).x - at(innerWidth / 2 - 50, innerHeight / 2).x;
    let mods = [], hovered = null, next = 0, cur = null;
    const rail = own(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1.4, 3), toneMapped: false, transparent: true, opacity: 0.8 })));
    function layout() {
      if (!S || !mods.length) return;
      const tb = $('#tx'), cb = $('#gctl'), k = perPx() / 100, ratio = mods[0].ratio;
      const top = (tb ? tb.offsetTop + tb.offsetHeight : 200) + 16;
      const ctlTop = cb && cb.children.length ? Math.min(...[...cb.children].filter(c => c.offsetHeight).map(c => c.getBoundingClientRect().top)) : innerHeight - 90;
      const railPx = ctlTop - 20, availW = Math.min(innerWidth - 32, 780), n = cur.words.length;
      const slotPx = Math.min(130, availW / n * 0.94), slotH = slotPx * ratio;
      const free = mods.filter(m => !m.placed && !m.gone), cols = aspect < 0.8 ? 2 : aspect < 1.3 ? 3 : 4;
      const rows = Math.max(1, Math.ceil(free.length / cols)), areaH = railPx - slotH - 22 - top;
      let modPx = Math.min(150, availW / cols * 0.88);
      if (rows * modPx * ratio * 1.16 > areaH) modPx = Math.max(56, areaH / rows / ratio / 1.16);
      const rowH = modPx * ratio * 1.16, y0 = top + Math.max(0, (areaH - rows * rowH) / 2) + rowH / 2;
      free.forEach((m, i) => {
        const r = Math.floor(i / cols), inRow = Math.min(cols, free.length - r * cols), c = i % cols;
        m.home.copy(at(innerWidth / 2 + (c - (inRow - 1) / 2) * (availW / cols), y0 + r * rowH, m.dz));
        m.base.set(modPx * k, modPx * k * ratio, 1);
      });
      mods.filter(m => m.placed).forEach(m => {
        m.home.copy(at(innerWidth / 2 + (m.slot - (n - 1) / 2) * slotPx * 1.04, railPx - slotH / 2 - 6, 0.3));
        m.base.set(slotPx * k, slotPx * k * ratio, 1);
      });
      rail.position.copy(at(innerWidth / 2, railPx)); rail.scale.x = availW * k;
      shipCtl.target.copy(aspect >= 1 ? at(Math.max(70, (innerWidth - availW) / 2 - 40), railPx + 26) : at(innerWidth - 46, railPx + 44));
    }
    on(window, 'resize', () => requestAnimationFrame(layout));
    const ndc = e => [(e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1];
    const pickMod = e => { const h = world.pick(...ndc(e), mods.filter(m => !m.placed && !m.gone).map(m => m.s)); return h && mods.find(m => m.s === h.object); };
    on(canvas, 'pointermove', e => { const m = pickMod(e); if (m !== hovered) { hovered = m; if (m) sound.hover(); document.body.classList.toggle('hovering', !!m); } });
    let clickRes = null;
    on(canvas, 'click', e => { const m = pickMod(e); if (m && clickRes) clickRes(m); });
    on(window, 'keydown', e => { if (e.key === 'h' || e.key === 'H') hint(); });
    const hint = () => { const m = mods.find(m => !m.placed && plain(m.g) === plain(cur.words[next])); if (m) { m.hint = 2.2; S.hints++; sound.hover(); } };
    frame((dt, time) => {
      const a = 1 - Math.exp(-dt * 7);
      mods.forEach((m, i) => {
        if (m.flying) return;
        if (m.gone) { m.s.material.opacity = Math.max(0, m.s.material.opacity - dt * 2.5); m.s.position.z -= dt * 6; return; }
        m.pos.lerp(m.home, a);
        const bob = m.placed ? 0 : 1;
        m.s.position.set(m.pos.x + Math.cos(time * 0.9 + i * 2) * 0.06 * bob, m.pos.y + Math.sin(time * 1.3 + i) * 0.12 * bob, m.pos.z);
        const kk = (m === hovered && !m.placed ? 1.1 : 1) * (m.hint > 0 ? 1 + Math.sin(time * 12) * 0.08 : 1);
        m.sc.lerp(m.base, a);
        m.s.scale.set(m.sc.x * kk, m.sc.y * kk, 1);
        if (m.hint > 0) m.hint -= dt;
        if (m.red > 0) { m.red -= dt; m.s.material.color.setRGB(1, 0.35, 0.3); m.s.position.x += Math.sin(time * 60) * 0.06; } else m.s.material.color.setRGB(1, 1, 1);
      });
    });
    for (S.round = 0; S.round < rounds && S.shields > 0; S.round++) {
      check(); drawMeta();
      cur = S.round < 4 ? forgeRound(S.round) : realRound(); S.cur = cur;
      next = 0; S.next = 0;
      tx(`<div class="mono tx-k">ASSEMBLE IN GADDI · ${cur.forged ? 'RULE ' + String(S.round + 1).padStart(2, '0') : 'AUTHENTIC SENTENCE'}</div>
        <div class="tx-en">${esc(cur.en)}</div><div class="tx-sub deva">${esc(cur.hi)}</div>`);
      ctl(`<button class="gbtn wide" id="bHint" data-hover>💡 Hint <kbd>H</kbd></button><p class="g-hint mono">CLICK THE MODULES IN GADDI ORDER · VERB COMES LAST</p>`);
      $('#bHint').onclick = hint;
      // spawn modules
      const all = shuffle([...cur.words.map(g => ({ g, real: true })), ...cur.dis.map(g => ({ g, real: false }))]);
      mods = all.map(w => {
        const s = own(moduleSprite(w.g, 1));
        s.material.opacity = 0; s.position.copy(O).add(V(0, 0, -30));
        const m = { ...w, s, ratio: s.scale.y / s.scale.x, dz: (Math.random() - 0.5) * 0.8, home: O.clone(), pos: O.clone(), base: s.scale.clone(), sc: s.scale.clone(), placed: false, gone: false, flying: true, hint: 0, red: 0, slot: -1 };
        s.userData.mod = m;
        return m;
      });
      layout();
      mods.forEach((m, i) => {
        const home = m.home.clone(), from = home.clone().add(V(0, 0, -30));
        m.sc.copy(m.base); m.s.scale.copy(m.base);
        world.tween(0.9 + i * 0.06, k => { m.s.position.lerpVectors(from, home, k); m.s.material.opacity = k; }, 'out').then(() => { m.pos.copy(m.s.position); m.flying = false; });
      });
      sound.whoosh(1, false);
      while (next < cur.words.length) {
        const m = await new Promise((res, rej) => { clickRes = res; abortResolve = rej; });
        clickRes = null; abortResolve = null; check();
        if (plain(m.g) === plain(cur.words[next])) {
          m.placed = true; m.slot = next; m.flying = false; m.pos.copy(m.s.position); sound.click();
          next++; S.next = next; layout();
        } else {
          m.red = 0.5; hit(); S.mistakes++;
          const inSentence = cur.words.some(w => plain(w) === plain(m.g));
          tx(`<div class="mono tx-k bad">✕ ${inSentence ? 'RIGHT WORD, WRONG PLACE' : 'THAT FORM DOES NOT FIT'}</div>
            <div class="tx-en">${esc(cur.en)}</div>
            <p class="tx-note">${inSentence ? 'Gaddi is <b>SOV</b>: subject first, then object, and the verb with its auxiliary at the very end.' : (cur.notes[0] || 'Check tense, gender agreement and the case of the subject.')}</p>`);
          layout();
          if (S.shields <= 0) break;
        }
      }
      if (S.shields <= 0) break;
      // solved: decoys dissolve, sentence stays on the rail
      mods.forEach(m => { if (!m.placed) m.gone = true; });
      S.total++; good(null, Math.max(4, 12 - S.hints * 2), null); S.hints = 0;
      cur.words.forEach(w => { const g = plain(w).split(' ')[0]; if (lexOf(g)) { srs.add(g); S.words.push(g); } });
      sound.ok(); world.burst(rail.position.clone(), '#a8b6ff', 160, 9);
      rail.material.color.setRGB(3, 2.4, 0.8);
      speakGaddi(plain(cur.ipa));
      tx(`<div class="mono tx-k ok">✓ SENTENCE LOCKED</div>${G(cur.ipa, { size: 'lg' })}
        <div class="gloss">${cur.gloss.map(w => `<span><b>${esc(w.g)}</b><em>${esc(w.gl)}</em></span>`).join('')}</div>
        <div class="tx-sub">${esc(cur.en)} · <span class="deva">${esc(cur.hi)}</span></div>
        ${cur.notes.length ? `<p class="tx-note">${cur.notes[0]}</p>` : ''}`);
      ctl(`<button class="gbtn wide primary" id="bNext" data-hover>${S.round + 1 < rounds ? 'Next transmission ▶' : 'Complete mission ▶'} <kbd>↵</kbd></button>`);
      layout();
      await new Promise((res, rej) => {
        abortResolve = rej;
        $('#bNext').onclick = () => res();
        const k = e => { if (e.key === 'Enter') { removeEventListener('keydown', k); res(); } };
        addEventListener('keydown', k); S.cleanup.push(() => removeEventListener('keydown', k));
      });
      abortResolve = null; check(); sound.click();
      rail.material.color.setRGB(1, 1.4, 3);
      mods.forEach(m => { world.scene.remove(m.s); m.s.material.map.dispose(); m.s.material.dispose(); });
      mods = [];
    }
    document.body.classList.remove('hovering');
  }

  // ═════════ 03 · SPEAK THE UNSPOKEN ═════════
  async function speak() {
    const st = stage('speak'), O = st.O, P = planets.speak;
    const rounds = 5; hud('speak', rounds);
    scaleShip(1.2);
    shipCtl.mode = 'game'; shipCtl.damp = 2; shipCtl.target.copy(O);
    // beacon sites on the visible face of the planet
    const toCam = st.cam.clone().sub(P.pos).normalize();
    const up = V(0, 1, 0), right = new THREE.Vector3().crossVectors(up, toCam).normalize(), up2 = new THREE.Vector3().crossVectors(toCam, right);
    const sites = [[-0.55, 0.35], [-0.15, 0.6], [0.3, 0.4], [0.05, 0.05], [-0.4, -0.15]].map(([a, b]) => {
      const n = toCam.clone().add(right.clone().multiplyScalar(a)).add(up2.clone().multiplyScalar(b)).normalize();
      const pos = P.pos.clone().add(n.clone().multiplyScalar(P.r * 1.005));
      const dot = own(new THREE.Sprite(new THREE.SpriteMaterial({ map: world.glowTex, color: '#6a8aa0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
      dot.position.copy(pos); dot.scale.setScalar(1.4);
      return { n, pos, dot, lit: false };
    });
    const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.4, 3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const beam = own(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 1, 12, 1, true), beamMat));
    let level = 0, target = sites[0];
    frame((dt, time) => {
      const L = micLevels();
      const v = L ? clamp(L.rms * 6, 0, 1) : 0;
      level += (v - level) * Math.min(1, dt * 10);
      const a = ship.position, b = target.pos, mid = a.clone().lerp(b, 0.5);
      beam.position.copy(mid); beam.scale.set(0.4 + level * 2.2, a.distanceTo(b), 0.4 + level * 2.2);
      beam.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
      beamMat.opacity = S.listening ? 0.15 + level * 0.9 : Math.max(0, beamMat.opacity - dt);
      P.u.uGlow.value = S.listening ? level * 1.4 : P.u.uGlow.value * 0.95;
      sites.forEach((s, i) => { if (s.lit) s.dot.scale.setScalar(3.2 + Math.sin(time * 3 + i) * 0.4); else if (s === target) s.dot.scale.setScalar(1.6 + Math.sin(time * 5) * 0.5 + level * 3); });
      shipCtl.thrust = 0.3 + level;
    });
    const wordsPool = LEXICON.filter(e => ['culture', 'people', 'nature', 'animals', 'home', 'food'].includes(e.cat) && !/\s/.test(e.g) && e.g.length <= 8);
    const sentPool = SENTENCES.filter(s => { const n = s.g.split(/\s+/).length; return n >= 2 && n <= 4 && !/[()!]/.test(s.g); });
    const stt = sttAvailable();
    let micOK = true;
    try { await startMic(); S.cleanup.push(stopMic); } catch { micOK = false; }
    check();
    for (S.round = 0; S.round < rounds; S.round++) {
      check(); drawMeta();
      target = sites[S.round];
      target.dot.material.color.set('#bff7ff');
      const item = S.round < 3 ? (e => ({ g: e.g, en: short(e.en), hi: e.hi, lex: e.g }))(sample(wordsPool, 1)[0])
        : (s => ({ g: s.g.replace(/[,?.]/g, ''), en: s.en, hi: s.hi, lex: null }))(sample(sentPool, 1)[0]);
      const p = plain(item.g);
      let tries = 0, done = false;
      tx(`<div class="mono tx-k">UPLINK ${String(S.round + 1).padStart(2, '0')} · SAY THIS ALOUD</div>${G(item.g, { size: 'xl' })}<div class="tx-sub">${esc(item.en)} · <span class="deva">${esc(item.hi)}</span></div><div class="heard mono" id="heard"></div>`);
      await Promise.race([speakGaddi(p), wait(3000)]);
      while (!done) {
        check();
        const mode = stt && micOK ? 'stt' : micOK ? 'rec' : 'self';
        ctl(`<button class="gbtn" id="sHear" data-hover aria-label="Hear it">🔊</button>
          <button class="gbtn transmit" id="sGo" data-hover>${mode === 'self' ? 'I said it' : '◉ TRANSMIT'} <kbd>SPACE</kbd></button>
          <button class="gbtn" id="sSkip" data-hover>Skip</button>
          <p class="g-hint mono">${mode === 'stt' ? 'TAP TRANSMIT, THEN SPEAK · YOUR VOICE POWERS THE BEACON' : mode === 'rec' ? 'TAP TRANSMIT, SPEAK FOR 3 SECONDS, THEN JUDGE YOUR PLAYBACK' : 'MICROPHONE OFF · SAY IT ALOUD, THEN CONFIRM'}</p>`);
        $('#sHear').onclick = () => speakGaddi(p);
        const act = await new Promise((res, rej) => {
          abortResolve = rej;
          $('#sGo').onclick = () => res('go'); $('#sSkip').onclick = () => res('skip');
          const k = e => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); removeEventListener('keydown', k); res('go'); } };
          addEventListener('keydown', k); S.cleanup.push(() => removeEventListener('keydown', k));
        });
        abortResolve = null; check();
        if (act === 'skip') { sound.click(); break; }
        let success = false;
        if (mode === 'stt') {
          $('#sGo').classList.add('live'); $('#sGo').innerHTML = '◉ LISTENING…';
          S.listening = true; sound.duck(0.12);
          let alts = [];
          try { alts = await listen({ lang: 'hi-IN', timeout: 7000, interim: x => { const h = $('#heard'); if (h) h.textContent = `RECEIVING: ${x}`; } }); }
          catch (err) { const h = $('#heard'); if (h) h.textContent = err.message; }
          S.listening = false; sound.duck(1); check();
          const { score, heard } = alts.length ? pronunciationScore(p, alts) : { score: 0, heard: '' };
          const pct = Math.round(score * 100);
          const h = $('#heard'); if (h) h.innerHTML = heard ? `HEARD “${esc(heard)}” · SIGNAL ${pct}%` : 'NO SIGNAL · TRY AGAIN, A LITTLE LOUDER';
          success = score >= 0.55;
        } else if (mode === 'rec') {
          const r = recorder(); $('#sGo').classList.add('live'); $('#sGo').innerHTML = '◉ RECORDING…';
          S.listening = true; sound.duck(0.12);
          await r.start(); await wait(3000); const blob = await r.stop();
          S.listening = false; sound.duck(1); check();
          const url = URL.createObjectURL(blob); const au = new Audio(url); au.play().catch(() => {});
          ctl(`<button class="gbtn" id="sPlay" data-hover>▶ Me</button><button class="gbtn" id="sHear2" data-hover>🔊 Gaddi</button><button class="gbtn primary" id="sYes" data-hover>✓ Matched</button><button class="gbtn" id="sNo" data-hover>↻ Again</button>`);
          $('#sPlay').onclick = () => { au.currentTime = 0; au.play(); }; $('#sHear2').onclick = () => speakGaddi(p);
          success = await new Promise((res, rej) => { abortResolve = rej; $('#sYes').onclick = () => res(true); $('#sNo').onclick = () => res(false); });
          abortResolve = null; URL.revokeObjectURL(url); check();
        } else success = true;
        tries++;
        if (success) {
          done = true; target.lit = true; target.dot.material.color.set('#ffffff');
          const pillar = own(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 9, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 2.6, 3), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
          pillar.position.copy(target.pos.clone().add(target.n.clone().multiplyScalar(4.5))); pillar.quaternion.setFromUnitVectors(V(0, 1, 0), target.n);
          world.burst(target.pos, '#bff7ff', 160, 6); sound.beacon();
          good(item.lex, 8);
          if (!item.lex) p.split(' ').forEach(w => { if (lexOf(w)) { srs.add(w); S.words.push(w); } });
          tx(`<div class="mono tx-k ok">✓ BEACON ${String(S.round + 1).padStart(2, '0')} LIT</div>${G(item.g, { size: 'lg' })}<div class="tx-sub">${esc(item.en)}</div><div class="heard mono">${$('#heard') ? $('#heard').innerHTML : ''}</div>`);
          ctl('');
          await wait(1800);
        } else {
          sound.no(); world.shake(0.4);
          if (tries >= 3) { const h = $('#heard'); if (h) h.innerHTML += ' · TAP 🔊, LISTEN, THEN TRY AGAIN OR SKIP'; }
        }
      }
      S.total++;
    }
    P.u.uGlow.value = 0;
  }

  // ── run a mission end to end ──
  async function run(key) {
    planets[key].ring.visible = false;
    S = { key, shields: 3, correct: 0, total: 0, round: 0, rounds: 0, words: [], t0: performance.now(), cleanup: [], timers: [], aborted: false, hints: 0, mistakes: 0, listening: false };
    document.body.dataset.state = 'travel';
    await toWorld(key);
    document.body.dataset.state = 'mission';
    let outcome = 'done';
    try { await ({ hear, build, speak })[key](); }
    catch (e) { if (e !== ABORT) { console.error(e); } outcome = S.aborted ? 'aborted' : 'error'; }
    if (outcome === 'done' && S.shields <= 0) outcome = 'failed';
    const res = { key, outcome, correct: S.correct, total: Math.max(S.total, S.correct), words: [...new Set(S.words)], shields: Math.max(0, S.shields), secs: Math.round((performance.now() - S.t0) / 1000) };
    S.cleanup.forEach(f => { try { f(); } catch { /* already gone */ } });
    S.timers.forEach(clearTimeout);
    S.aborted = true;
    gameEl.classList.remove('on'); setTimeout(() => { gameEl.hidden = true; gameEl.innerHTML = ''; }, 400);
    scaleShip(1.7); shipCtl.damp = 4; shipCtl.extraVel.set(0, 0, 0); world.setWarp(0); planets[key].u.uGlow.value = 0; planets[key].ring.visible = true;
    if (outcome !== 'aborted') {
      store.update('missions', m => {
        const prev = m[key] || {};
        return { ...m, [key]: { runs: (prev.runs || 0) + 1, best: Math.max(prev.best || 0, res.correct), done: prev.done || outcome === 'done' } };
      }, {});
    }
    S = null;
    return res;
  }

  return { run, toHub, fly, stage, abort, get active() { return !!S; }, get debug() { return S; } };
}
