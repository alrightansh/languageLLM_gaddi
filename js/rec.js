// Recordings by Gaddi speakers, made on the Record page.
// Clips are kept on this device (IndexedDB) as small WAV files, play at once in the lessons here,
// and can be downloaded as one .zip (audio/manifest.json + audio/w/*.wav) to publish on the site.

const DB = 'gaddiverse-rec', OS = 'clips';
let keys = new Set();
let dbp = null;
function db() {
  if (!window.indexedDB) return Promise.reject(new Error('no IndexedDB'));
  dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(OS);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(OS, mode); const out = fn(t.objectStore(OS)); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); };

export const localKeys = () => keys;
export async function loadLocalKeys() { try { keys = new Set(await tx('readonly', s => s.getAllKeys())); } catch { keys = new Set(); } return keys; }
export const localClip = key => tx('readonly', s => s.get(key)).catch(() => null);
export async function saveClip(key, blob) { await tx('readwrite', s => s.put(blob, key)); keys.add(key); }
export async function deleteClip(key) { await tx('readwrite', s => s.delete(key)); keys.delete(key); }

// File name for a clip: a short stable hash of the Gaddi text (FNV-1a).
export function clipName(key) {
  let h = 0x811c9dc5;
  for (const ch of new TextEncoder().encode(key)) { h ^= ch; h = Math.imul(h, 0x01000193) >>> 0; }
  return 'w/' + h.toString(16).padStart(8, '0') + '.wav';
}

// ── recording ──
let stream = null;
export async function micOn() {
  stream ||= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  return stream;
}
export function micOff() { stream?.getTracks().forEach(t => t.stop()); stream = null; }
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext));

// Start recording; returns { stop(): Promise<Blob wav> }. Stops by itself after maxMs.
export async function startRecording(maxMs = 12000) {
  const s = await micOn();
  const mr = new MediaRecorder(s);
  const parts = [];
  mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const done = new Promise(res => { mr.onstop = () => res(new Blob(parts, { type: mr.mimeType })); });
  mr.start();
  const timer = setTimeout(() => mr.state === 'recording' && mr.stop(), maxMs);
  return {
    auto: done,
    async stop() { clearTimeout(timer); if (mr.state === 'recording') mr.stop(); return toWav(await done); },
  };
}

// Decode whatever the browser recorded, trim the silence at both ends, level it, and save as 22 kHz mono WAV.
export async function toWav(blob, rate = 22050) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const buf = await ac.decodeAudioData(await blob.arrayBuffer());
  ac.close?.();
  const n = buf.length, ch = buf.numberOfChannels, mono = new Float32Array(n);
  for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / ch; }
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(mono[i]));
  const thr = Math.max(0.02, peak * 0.08), pad = Math.round(buf.sampleRate * 0.15);
  let a = 0, z = n - 1;
  while (a < n && Math.abs(mono[a]) < thr) a++;
  while (z > a && Math.abs(mono[z]) < thr) z--;
  a = Math.max(0, a - pad); z = Math.min(n - 1, z + pad);
  const cut = mono.subarray(a, z + 1);
  const len = Math.max(1, Math.round(cut.length * rate / buf.sampleRate));
  const off = new OfflineAudioContext(1, len, rate);
  const src = off.createBufferSource(), b = off.createBuffer(1, cut.length, buf.sampleRate);
  b.copyToChannel(cut, 0); src.buffer = b; src.connect(off.destination); src.start();
  const out = (await off.startRendering()).getChannelData(0);
  const gain = peak > 0 ? Math.min(4, 0.9 / peak) : 1;
  const view = new DataView(new ArrayBuffer(44 + out.length * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); view.setUint32(4, 36 + out.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  w(36, 'data'); view.setUint32(40, out.length * 2, true);
  for (let i = 0; i < out.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, out[i] * gain)) * 0x7fff, true);
  return new Blob([view], { type: 'audio/wav' });
}

// ── export: one .zip with audio/manifest.json and audio/w/*.wav ──
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u8 => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) { // [{ name, data: Uint8Array }], stored (no compression)
  const enc = new TextEncoder(), chunks = [], central = [];
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true);
    h.setUint16(12, 0x5821, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, name.length, true);
    chunks.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x5821, true);
    c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + sz;
  }
  const cdSize = central.reduce((s, x) => s + x.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

// Build the download: published recordings stay in the manifest; this device's clips are added or replace them.
export async function exportZip(published, speaker) {
  const files = { ...published }, out = [];
  for (const key of keys) {
    const blob = await localClip(key);
    if (!blob) continue;
    const name = clipName(key);
    files[key] = name;
    out.push({ name: 'audio/' + name, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  const manifest = JSON.stringify({ speaker: speaker || '', files }, null, 1);
  out.unshift({ name: 'audio/manifest.json', data: new TextEncoder().encode(manifest + '\n') });
  return zip(out);
}
