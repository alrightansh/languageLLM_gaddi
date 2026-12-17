// Local persistence: settings and lesson ticks in localStorage. Nothing leaves the device.

const KEY = 'gaddiverse-v2';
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
