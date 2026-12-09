// Voice Lab (microphone: yarn orb, pitch trace, shadowing, voice vault) and Lens (camera word finder).
import { SENTENCES, plain } from '../data/sentences.js';
import { LEXICON } from '../data/lexicon.js';
import { G, esc, toast, sample, $, $$ } from '../ui.js';
import { speakGaddi, listen, sttAvailable, pronunciationScore, startMic, stopMic, micLevels, recorder, listVoices } from '../speech.js';
import { findByEnglish } from '../translate.js';
import { srs, vault, store } from '../store.js';
import * as ai from '../ai.js';

let cleanup = [];
export function leaveMedia() { cleanup.forEach(f => { try { f(); } catch { /* ignore */ } }); cleanup = []; }

// ───────── Voice Lab ─────────
export function voiceView(ctx) {
  setTimeout(async () => {
    const { createOrb } = await import('../orb.js');
    const orb = createOrb($('#orb'));
    cleanup.push(() => orb.destroy());
    const cv = $('#pitch'), g = cv.getContext('2d');
    const trace = [];
    let raf = 0, on = false;
    const drawTrace = () => {
      const L = micLevels();
      const w = cv.width = cv.clientWidth * devicePixelRatio, h = cv.height = cv.clientHeight * devicePixelRatio;
      g.clearRect(0, 0, w, h);
      if (L) {
        trace.push(L.pitch && L.rms > 0.02 ? L.pitch : 0); if (trace.length > 220) trace.shift();
        // waveform
        g.strokeStyle = 'rgba(196,87,46,.35)'; g.lineWidth = 1.5 * devicePixelRatio; g.beginPath();
        for (let i = 0; i < L.time.length; i += 4) { const x = (i / L.time.length) * w, y = h / 2 + ((L.time[i] - 128) / 128) * h * 0.45; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
        // pitch dots
        g.fillStyle = '#2f5d46';
        trace.forEach((p, i) => { if (!p) return; const x = (i / 220) * w, y = h - ((Math.min(400, p) - 70) / 330) * h; g.beginPath(); g.arc(x, y, 2.6 * devicePixelRatio, 0, 6.3); g.fill(); });
        $('#lvl').style.width = Math.min(100, L.rms * 400) + '%';
        $('#hz').textContent = L.pitch && L.rms > 0.02 ? Math.round(L.pitch) + ' Hz' : '—';
      }
      raf = requestAnimationFrame(drawTrace);
    };
    $('#micBtn').onclick = async () => {
      if (on) { stopMic(); on = false; cancelAnimationFrame(raf); $('#micBtn').textContent = '🎙️ Wake the orb'; $('#micBtn').classList.remove('on'); orb.setSource(null); return; }
      try { await startMic(); on = true; orb.setSource(micLevels); drawTrace(); $('#micBtn').textContent = '⏹ Stop listening'; $('#micBtn').classList.add('on'); }
      catch (e) { toast('Microphone permission is needed for the Voice Lab.', 'bad'); }
    };
    cleanup.push(() => { cancelAnimationFrame(raf); stopMic(); });

    // shadowing
    const pool = SENTENCES.filter(s => plain(s.g).split(' ').length <= 6);
    let cur = sample(pool, 1)[0];
    const showShadow = () => {
      $('#shTarget').innerHTML = `${G(cur.g, { size: 'lg' })}<div class="muted">${esc(cur.en)} · <span class="deva">${esc(cur.hi)}</span></div>`;
      $('#shRes').innerHTML = '';
    };
    showShadow();
    $('#shNew').onclick = () => { cur = sample(pool, 1)[0]; showShadow(); };
    $('#shHear').onclick = () => speakGaddi(plain(cur.g));
    $('#shSlow').onclick = () => speakGaddi(plain(cur.g), { rate: 0.55 });
    const rec = recorder();
    $('#shGo').onclick = async e => {
      const b = e.currentTarget; b.classList.add('on');
      try {
        await rec.start();
        const alts = sttAvailable() ? await listen({ lang: 'hi-IN', timeout: 9000 }) : await new Promise(r => setTimeout(() => r([]), 4000));
        const blob = await rec.stop();
        const url = URL.createObjectURL(blob);
        const r = alts.length ? pronunciationScore(plain(cur.g), alts) : null;
        $('#shRes').innerHTML = `${r ? `<div class="score">${Math.round(r.score * 100)}%</div><div class="muted">Heard: “${esc(r.heard)}”</div>` : '<p class="muted">Recorded (no speech recogniser in this browser).</p>'}
          <div class="row" style="justify-content:center;margin-top:.6rem"><audio controls src="${url}"></audio><button class="btn ghost sm" id="shSave">💾 Keep in vault</button></div>`;
        if (r && r.score >= 0.65) ctx.award(5);
        $('#shSave').onclick = async () => { await vault.add({ label: plain(cur.g), kind: 'shadowing', speaker: store.get('myName', 'me'), blob }); toast('Saved to your Voice Vault', 'good'); drawVault(); };
      } catch (err) { toast(err.message || 'Microphone error', 'bad'); }
      b.classList.remove('on');
    };

    // vault
    const vr = recorder();
    $('#vRec').onclick = async e => {
      const b = e.currentTarget;
      if (vr.active) {
        const blob = await vr.stop(); b.classList.remove('on'); b.textContent = '⏺ Record';
        await vault.add({ label: $('#vLabel').value || 'Untitled', kind: $('#vKind').value, speaker: $('#vSpeaker').value || '', blob });
        $('#vLabel').value = ''; toast('Saved to your Voice Vault 🎙️', 'good'); drawVault(); ctx.award(5);
      } else {
        try { await vr.start(); b.classList.add('on'); b.textContent = '⏹ Stop & save'; } catch { toast('Microphone permission is needed.', 'bad'); }
      }
    };
    const drawVault = async () => {
      const clips = await vault.list().catch(() => []);
      $('#vList').innerHTML = clips.length ? clips.map(c => {
        const url = URL.createObjectURL(c.blob);
        return `<div class="clip"><div style="min-width:160px"><b>${esc(c.label)}</b><div class="muted small">${esc(c.kind)}${c.speaker ? ' · ' + esc(c.speaker) : ''} · ${new Date(c.at).toLocaleDateString()}</div></div>
          <audio controls src="${url}" preload="none"></audio><a class="btn ghost sm" href="${url}" download="gaddi-${c.id}-${esc(c.label.replace(/[^\wऀ-ॿ-]+/g, '_'))}.webm">⬇</a><button class="btn ghost sm" data-del="${c.id}" aria-label="Delete">🗑</button></div>`;
      }).join('') : '<p class="muted">No recordings yet. Ask an elder to say a proverb, a song, or the names of things around the house, and keep them here.</p>';
      $$('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Delete this recording?')) { await vault.remove(+b.dataset.del); drawVault(); } });
    };
    drawVault();

    // voice settings
    const vs = $('#voiceSel');
    const fill = () => { const vv = listVoices(); vs.innerHTML = `<option value="">Automatic (best Hindi voice)</option>` + vv.map(v => `<option ${store.get('voiceName') === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join(''); };
    fill(); setTimeout(fill, 800);
    vs.onchange = () => store.set('voiceName', vs.value || null);
    $('#rate').oninput = e => { store.set('rate', +e.target.value); $('#rateV').textContent = (+e.target.value).toFixed(2) + '×'; };
    $('#rateTest').onclick = () => speakGaddi('əsɛ ɡəddi boli bol-d-ɛ hin');
  });
  return `<section class="view stack wide">
    <div class="grid g2">
      <div class="card center">
        <h1>Voice Lab</h1>
        <p class="muted">The wool ball spins with your voice. Low hums swell the core, bright sounds ruffle the yarn.</p>
        <div id="orb" class="orb"></div>
        <button class="btn big" id="micBtn">🎙️ Wake the orb</button>
        <div class="row" style="margin-top:1rem;justify-content:center"><div style="width:200px;height:10px;border-radius:9px;background:var(--wool);overflow:hidden"><i id="lvl" style="display:block;height:100%;width:0;background:linear-gradient(90deg,var(--saffron),var(--terra))"></i></div><b id="hz">—</b></div>
        <canvas id="pitch" class="pitch" style="margin-top:.8rem" aria-label="Pitch trace"></canvas>
        <p class="muted small">Green dots trace your pitch (melody); the red line is your raw waveform.</p>
      </div>
      <div class="stack">
        <div class="card">
          <h2>Shadowing</h2><p class="muted">Hear an authentic sentence, then say it back. You get a match score and your own recording to compare.</p>
          <div id="shTarget" class="center" style="margin:1rem 0"></div>
          <div class="row" style="justify-content:center"><button class="btn gold" id="shHear">🔊 Hear</button><button class="btn ghost" id="shSlow">🐢</button><button class="btn rec" id="shGo">🎙️ Shadow it</button><button class="btn ghost" id="shNew">↻ New</button></div>
          <div id="shRes" class="center" style="margin-top:1rem"></div>
        </div>
        <div class="card">
          <h3>Voice settings</h3>
          <label class="lbl" for="voiceSel">Voice</label><select id="voiceSel"></select>
          <label class="lbl" for="rate" style="margin-top:.8rem">Speed <span id="rateV">${store.get('rate', 0.85).toFixed(2)}×</span></label>
          <div class="row"><input type="range" id="rate" min="0.4" max="1.3" step="0.05" value="${store.get('rate', 0.85)}" style="flex:1"><button class="btn ghost sm" id="rateTest">Test</button></div>
          <p class="muted small">Gaddi has no synthetic voice yet. The app reads the Devanagari spelling with a Hindi voice, which is close but not perfect. Real voices in the vault below are the gold standard.</p>
        </div>
      </div>
    </div>
    <div class="card">
      <h2>🎙️ Voice Vault <span class="muted small">· saved only on this device</span></h2>
      <p class="muted">Gaddi is endangered. Every recording of a grandparent’s words is a treasure. Record words, proverbs, songs and stories; download them to share with archives or family.</p>
      <div class="row"><input type="text" id="vLabel" placeholder="What is said (e.g. a song, a word, a story)" style="flex:2;min-width:200px"><input type="text" id="vSpeaker" placeholder="Speaker (e.g. Nani, Bharmaur)" style="flex:1;min-width:150px">
        <select id="vKind" style="width:auto"><option>word</option><option>sentence</option><option>song</option><option>story</option><option>proverb</option></select><button class="btn rec" id="vRec">⏺ Record</button></div>
      <div id="vList" style="margin-top:1rem"></div>
    </div>
  </section>`;
}

// ───────── Lens ─────────
const COCO = { person: 'person', bird: 'bird', cat: 'cat', dog: 'dog', horse: 'horse', sheep: 'sheep', cow: 'cow', book: 'book', knife: 'knife', banana: 'banana', apple: 'apple', chair: 'chair', bottle: 'bottle', clock: 'clock', car: 'car', 'dining table': 'table', 'wine glass': 'glass', cup: 'glass', 'potted plant': 'flower', truck: 'car', bus: 'car', bed: 'bed', couch: 'chair', bench: 'chair', 'cell phone': 'phone', bowl: 'bowl', orange: 'fruit', sandwich: 'bread', broccoli: 'vegetable', carrot: 'vegetable' };
const HI = { person: 'व्यक्ति', bird: 'पक्षी', cat: 'बिल्ली', dog: 'कुत्ता', horse: 'घोड़ा', sheep: 'भेड़', cow: 'गाय', book: 'किताब', knife: 'चाकू', banana: 'केला', apple: 'सेब', chair: 'कुर्सी', bottle: 'बोतल', clock: 'घड़ी', car: 'गाड़ी', cup: 'कप', bed: 'बिस्तर', 'cell phone': 'फ़ोन', laptop: 'लैपटॉप', tv: 'टीवी', bowl: 'कटोरा', 'dining table': 'मेज़', 'potted plant': 'पौधा', umbrella: 'छाता', backpack: 'बस्ता', 'teddy bear': 'खिलौना', scissors: 'कैंची', spoon: 'चम्मच', keyboard: 'कीबोर्ड', mouse: 'माउस', remote: 'रिमोट', vase: 'फूलदान', toothbrush: 'टूथब्रश', handbag: 'थैला' };
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }

export function lensView(ctx) {
  setTimeout(() => {
    const video = $('#lensVideo'), overlay = $('#lensOverlay');
    let stream = null, model = null, timer = 0, facing = 'environment', seen = new Map();
    const start = async () => {
      try {
        if (stream) stream.getTracks().forEach(t => t.stop());
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: false });
        video.srcObject = stream; await video.play();
        $('#lensPh').hidden = true;
        $('#lensStatus').textContent = 'Loading the object finder (≈ 5 MB, first time only)…';
        if (!model) {
          try {
            await loadScript('vendor/tf.min.js'); await loadScript('vendor/coco-ssd.min.js');
            model = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' });
          } catch (e) { $('#lensStatus').textContent = 'Object finder unavailable offline. Use “Ask Guru” to name things with AI.'; return; }
        }
        $('#lensStatus').textContent = 'Point at everyday things: people, a cup, a book, a dog, a chair, fruit…';
        loop();
      } catch (e) { toast('Camera permission is needed for the Lens.', 'bad'); }
    };
    const loop = async () => {
      if (!stream || !model) return;
      if (video.readyState >= 2) {
        const preds = await model.detect(video, 6, 0.55).catch(() => []);
        draw(preds);
      }
      timer = setTimeout(loop, 450);
    };
    const draw = preds => {
      const vw = video.videoWidth, vh = video.videoHeight, cw = overlay.clientWidth, ch = overlay.clientHeight;
      const s = Math.max(cw / vw, ch / vh), ox = (cw - vw * s) / 2, oy = (ch - vh * s) / 2;
      overlay.innerHTML = preds.map(p => {
        const [x, y, w, h] = p.bbox; const key = COCO[p.class]; const e = key && findByEnglish(key);
        const L = ox + x * s, T = oy + y * s;
        if (e && !seen.has(e.g)) { seen.set(e.g, e); drawSeen(); }
        return `<div class="lens-box" style="left:${L}px;top:${T}px;width:${w * s}px;height:${h * s}px"></div>
          <div class="lens-tag" style="left:${L + (w * s) / 2}px;top:${Math.max(40, T)}px" ${e ? `data-say="${esc(e.g)}"` : ''}>${e ? G(e.g, { sub: false, say: false }) : `<b>${esc(HI[p.class] || p.class)}</b>`}<small>${esc(p.class)}${e ? '' : ' · not in Gaddi list yet'}</small></div>`;
      }).join('');
    };
    const drawSeen = () => {
      $('#lensSeen').innerHTML = [...seen.values()].map(e => `<div class="wcard">${G(e.g)}<div class="mean">${esc(e.en)} · <span class="deva">${esc(e.hi)}</span></div><button class="btn ghost sm" data-add="${esc(e.g)}" style="margin-top:.4rem">🐑 Add</button></div>`).join('');
      $$('[data-add]').forEach(b => b.onclick = () => { srs.add(b.dataset.add); toast('Added to your flock', 'good'); ctx.award(2, b); });
    };
    $('#lensStart').onclick = start;
    $('#lensFlip').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; start(); };
    $('#lensAsk').onclick = async () => {
      if (!ai.hasKey()) { toast('Add your API key in Guru to use AI scene naming.'); location.hash = '#/guru'; return; }
      if (!stream) return toast('Start the camera first.');
      const c = document.createElement('canvas'); const sc = Math.min(1, 1024 / video.videoWidth);
      c.width = video.videoWidth * sc; c.height = video.videoHeight * sc; c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      const box = $('#lensAI'); box.hidden = false; box.innerHTML = '<div class="row"><div class="spinner"></div> Guru is looking…</div>';
      try {
        const r = await ai.describeScene(c.toDataURL('image/jpeg', 0.8));
        box.innerHTML = `<h3>🪔 Guru sees</h3><div class="wordrow">${r.items.map(i => `<div class="wcard">${G(i.gaddi_ipa)}<div class="mean">${esc(i.english)} · <span class="deva">${esc(i.hindi)}</span>${i.in_lexicon ? '' : ' · <i>inferred</i>'}</div></div>`).join('')}</div>
          <div class="ex" style="margin-top:1rem">${G(r.sentence_ipa, { size: 'lg' })}<div class="tr">${esc(r.sentence_english)}</div></div>`;
      } catch (e) { box.innerHTML = `<p class="unk">${esc(e.message)}</p>`; }
    };
    cleanup.push(() => { clearTimeout(timer); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; });
  });
  return `<section class="view stack wide">
    <div class="card"><div class="row"><div><h1 style="margin:0">Lens 📷</h1><p class="muted" style="margin:.2rem 0 0">Point your camera at the world and see it in Gaddi. Object detection runs on your device; nothing is uploaded unless you ask Guru.</p></div></div></div>
    <div class="grid g2">
      <div>
        <div class="lens-wrap"><video id="lensVideo" playsinline muted></video><div id="lensOverlay" style="position:absolute;inset:0"></div>
          <div class="ph" id="lensPh"><div><div style="font-size:3rem">📷</div><p>Your camera, your valley.</p><button class="btn big" id="lensStartPh" onclick="document.getElementById('lensStart').click()">Start camera</button></div></div></div>
        <div class="row" style="margin-top:.8rem"><button class="btn" id="lensStart">▶ Start camera</button><button class="btn ghost" id="lensFlip">🔄 Flip</button><button class="btn alt" id="lensAsk">🪔 Ask Guru about this scene</button></div>
        <p class="muted small" id="lensStatus"></p>
      </div>
      <div class="stack">
        <div class="card"><h3>Words you’ve spotted</h3><div class="wordrow" id="lensSeen"><p class="muted">Found words appear here.</p></div></div>
        <div class="card" id="lensAI" hidden></div>
      </div>
    </div>
  </section>`;
}
