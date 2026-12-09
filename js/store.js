// Local persistence: settings, progress, spaced-repetition cards (localStorage) and
// voice recordings (IndexedDB). Nothing leaves the device.
const KEY = 'gaddi-boli-v1';
let state = {};
try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { state = {}; }
const listeners = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } listeners.forEach(f => f(state)); };

export const store = {
  get: (k, d) => (k in state ? state[k] : d),
  set(k, v) { state[k] = v; save(); },
  update(k, fn, d) { state[k] = fn(k in state ? state[k] : d); save(); },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { state = {}; save(); },
  dump: () => JSON.stringify(state, null, 2),
};

const today = () => new Date().toISOString().slice(0, 10);

export function addXP(n) {
  store.update('xp', x => x + n, 0);
  const t = today();
  const last = store.get('lastDay');
  if (last !== t) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    store.set('streak', last === y ? store.get('streak', 0) + 1 : 1);
    store.set('lastDay', t);
  }
  store.update('daily', d => (d.day === t ? { day: t, xp: d.xp + n } : { day: t, xp: n }), { day: t, xp: 0 });
}

export const levelFor = xp => {
  const tiers = [[0, 'Urnu (lamb)'], [150, 'Puhal (herding helper)'], [600, 'Gaddi (shepherd)'], [1500, 'Dhauladhar keeper'], [3500, 'Boli guardian']];
  let cur = tiers[0], next = null;
  for (let i = 0; i < tiers.length; i++) if (xp >= tiers[i][0]) { cur = tiers[i]; next = tiers[i + 1] || null; }
  return { name: cur[1], floor: cur[0], next: next && next[0], pct: next ? (xp - cur[0]) / (next[0] - cur[0]) : 1 };
};

// ── Spaced repetition (SM-2 style) ──
export const srs = {
  all: () => store.get('cards', {}),
  add(g) { store.update('cards', c => (c[g] ? c : { ...c, [g]: { e: 2.5, i: 0, r: 0, due: Date.now() } }), {}); },
  addMany(list) { list.forEach(g => srs.add(g)); },
  due() { const now = Date.now(); return Object.entries(srs.all()).filter(([, c]) => c.due <= now).map(([g]) => g); },
  grade(g, q) { // q: 0 again, 3 hard, 4 good, 5 easy
    store.update('cards', cards => {
      const c = { ...(cards[g] || { e: 2.5, i: 0, r: 0 }) };
      if (q < 3) { c.r = 0; c.i = 0; c.due = Date.now() + 60e3; }
      else {
        c.r += 1;
        c.i = c.r === 1 ? 1 : c.r === 2 ? 3 : Math.round(c.i * c.e);
        c.e = Math.max(1.3, c.e + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
        c.due = Date.now() + c.i * 864e5;
      }
      return { ...cards, [g]: c };
    }, {});
  },
  mastered() { return Object.values(srs.all()).filter(c => c.r >= 2).length; },
  count() { return Object.keys(srs.all()).length; },
};

export const lessonsDone = () => store.get('lessons', {});
export function completeLesson(id, score) {
  store.update('lessons', l => ({ ...l, [id]: Math.max(score, (l[id] || 0)) }), {});
}

// ── Voice vault (IndexedDB) ──
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('gaddi-voice', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('clips', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
export const vault = {
  async add(clip) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('clips', 'readwrite'); const q = tx.objectStore('clips').add({ ...clip, at: Date.now() }); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async list() { const d = await db(); return new Promise((res, rej) => { const q = d.transaction('clips').objectStore('clips').getAll(); q.onsuccess = () => res(q.result.reverse()); q.onerror = () => rej(q.error); }); },
  async remove(id) { const d = await db(); return new Promise(res => { const tx = d.transaction('clips', 'readwrite'); tx.objectStore('clips').delete(id); tx.oncomplete = res; }); },
};
