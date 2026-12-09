// GADDIVERSE: the illustrated 3D layer. Flat, cel-shaded shapes with ink outlines in a lilac/violet palette.
// Four scenes share one renderer: 'space' (landing + intro: drifting rocks, crystals, wool-green gems, the
// TAKLI pod) and three worlds you land on (hear: dusk lake under stars, build: red desert under blue sky,
// speak: violet night lake). Each world has three word particles to find, a beam and a dome.
import * as THREE from 'three';

export const WORLDS = {
  hear: {
    idx: 1, name: 'Huṇ', deva: 'हुण', gloss: 'to hear', title: 'Listen', sub: 'Every word begins with listening',
    q: 'Can you hear the words the hills still speak?',
    sky: ['#3626b8', '#7d5ce6', '#f2b7f0'], ground: '#2bb59b', ground2: '#1f8f86', fog: '#a98be8', ridge: ['#4a2a96', '#6a3fb8', '#8a5bd0'], rock: '#3b1f78', ink: '#1d0d45',
    particles: ['Lost sounds', 'Word stars', 'Echoes'],
  },
  build: {
    idx: 2, name: 'Baṇā', deva: 'बणा', gloss: 'to make', title: 'Build', sub: 'Grammar is your compass',
    q: 'Can you find your way through Gaddi grammar?',
    sky: ['#2552d9', '#5f8df2', '#bcd2ff'], ground: '#d9735a', ground2: '#b9573f', fog: '#e8a08a', ridge: ['#8c3a33', '#a84a3c', '#c25e47'], rock: '#8a3a32', ink: '#3a1410',
    particles: ['Word order', 'Agreement', 'Tense'],
  },
  speak: {
    idx: 3, name: 'Boli', deva: 'बोली', gloss: 'language, speech', title: 'Guard', sub: 'Keep Gaddi from fading',
    q: 'Can you keep Gaddi words from being replaced?',
    sky: ['#2a0f55', '#6a2aa8', '#d68cf2'], ground: '#6a3aa8', ground2: '#56309a', fog: '#9a5cd0', ridge: ['#2f1260', '#45197c', '#5e2a96'], rock: '#3a1670', ink: '#160530',
    particles: ['Borrowed words', 'Fading forms', 'True words'],
  },
};
export const KEYS = ['hear', 'build', 'speak'];

const INK = '#1e0b40';
const rand = (a, b) => a + Math.random() * (b - a);
let seed = 7; const srand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export function createWorld(canvas, { low = false } = {}) {
  const small = low || matchMedia('(max-width: 760px)').matches || navigator.hardwareConcurrency <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 3000);

  // 3-band toon ramp: the "illustrated" look.
  const ramp = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });

  // Outline: inverted hull pushed along smoothed normals, plus crisp edge lines for inner "pen" detail.
  const hullMat = new Map();
  function outlineMat(color, w) {
    const k = color + w;
    if (!hullMat.has(k)) hullMat.set(k, new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color(color) }, w: { value: w } }, side: THREE.BackSide,
      vertexShader: 'attribute vec3 snormal; uniform float w; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * snormal); mv.xyz += n * w * (-mv.z) * 0.004; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
    }));
    return hullMat.get(k);
  }
  function smoothNormals(geo) {
    const pos = geo.attributes.position, n = geo.attributes.normal, map = new Map(), out = new Float32Array(pos.count * 3);
    const key = i => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    for (let i = 0; i < pos.count; i++) { const k = key(i); const v = map.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); map.set(k, v); }
    for (let i = 0; i < pos.count; i++) { const v = map.get(key(i)); const l = Math.hypot(...v) || 1; out.set([v[0] / l, v[1] / l, v[2] / l], i * 3); }
    geo.setAttribute('snormal', new THREE.BufferAttribute(out, 3));
    return geo;
  }
  function inked(geo, color, { ink = INK, w = 1.2, edges = 30, flat = true, mat = null } = {}) {
    if (flat && geo.index) geo = geo.toNonIndexed();
    geo.computeVertexNormals(); smoothNormals(geo);
    const g = new THREE.Group();
    const m = new THREE.Mesh(geo, mat || toon(color)); g.add(m);
    if (w) g.add(new THREE.Mesh(geo, outlineMat(ink, w)));
    if (edges) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.55 })));
    g.userData.body = m;
    return g;
  }
  function rockGeo(r = 1, detail = 0, jag = 0.28) {
    const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, cache = new Map();
    for (let i = 0; i < p.count; i++) {
      const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!cache.has(k)) cache.set(k, 1 + (srand() - 0.5) * jag * 2);
      const s = cache.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s);
    }
    return g;
  }
  const crystalGeo = (h = 2.4, r = 0.45) => { const g = new THREE.CylinderGeometry(r, r, h, 6, 1); const tip = new THREE.ConeGeometry(r, r * 1.3, 6); tip.translate(0, h / 2 + r * 0.65, 0); const b = new THREE.ConeGeometry(r, r * 0.6, 6); b.rotateX(Math.PI); b.translate(0, -h / 2 - r * 0.3, 0); return merge([g, tip, b]); };
  function merge(geos) {
    const parts = geos.map(g => (g.index ? g.toNonIndexed() : g));
    const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3);
    let o = 0; for (const g of parts) { pos.set(g.attributes.position.array, o); o += g.attributes.position.array.length; }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); return m;
  }

  // ── gradient backdrop (full-screen, behind everything) ──
  function skyDome(top, mid, horizon, { stars = false, glow = 0.35 } = {}) {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(horizon) }, g: { value: glow } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform float g; varying vec3 vp;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ float y = clamp(vp.y, -0.2, 1.0);
          vec3 col = mix(c, b, smoothstep(0.0, 0.22, y)); col = mix(col, a, smoothstep(0.18, 0.75, y));
          col += c * g * exp(-abs(y) * 14.0) * 0.5;
          col += (h(gl_FragCoord.xy) - 0.5) * 0.035;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), m); s.renderOrder = -10;
    const grp = new THREE.Group(); grp.add(s);
    if (stars) {
      const n = 260, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const th = rand(-Math.PI, Math.PI), ph = rand(0.08, 1.2), r = 1200; p.set([Math.sin(th) * Math.cos(ph) * r, Math.sin(ph) * r, -Math.cos(th) * Math.cos(ph) * r], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      grp.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false })));
    }
    return grp;
  }

  // ── the TAKLI pod: a round lander with a spindle shaft and a woollen band ──
  function pod() {
    const g = new THREE.Group();
    const body = inked(new THREE.SphereGeometry(1, 40, 28), '#caa6f7', { flat: false, edges: 0, w: 1.4 });
    g.add(body);
    const win = (t0, t1, p0, p1, col = '#4a1d8c') => { const w = inked(new THREE.SphereGeometry(col === '#e9d6ff' ? 1.008 : 1.016, 20, 10, t0, t1, p0, p1), col, { flat: false, edges: 0, w: 0, mat: toon(col, { side: THREE.DoubleSide }) }); g.add(w); return w; };
    const F = Math.PI / 2; // phi = π/2 faces +z (the camera)
    win(F - 0.62, 1.24, 0.86, 0.62, '#e9d6ff'); win(F - 0.55, 1.1, 0.9, 0.54); // main window with a pale frame
    win(F + 0.78, 0.5, 0.92, 0.5, '#5a2a9c'); win(F - 1.28, 0.5, 0.92, 0.5, '#5a2a9c');
    const band = (y, r, c = INK, t = 0.012) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 64), new THREE.MeshBasicMaterial({ color: c })); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); return m; };
    band(-0.42, Math.sqrt(1 - 0.42 * 0.42) + 0.004); band(-0.6, Math.sqrt(1 - 0.36) + 0.004); band(0.66, Math.sqrt(1 - 0.66 * 0.66) + 0.004);
    // woollen pattu stripe
    const st = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(1 - 0.51 * 0.51) + 0.01, 0.035, 6, 64), toon('#ffb35c')); st.rotation.x = Math.PI / 2; st.position.y = -0.51; g.add(st);
    const ring = band(-0.93, 0.36, '#5b5bf0', 0.06);
    const shaft = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), '#e9d6ff', { edges: 0, w: 1 }); shaft.position.y = 1.15; g.add(shaft);
    const whorl = inked(new THREE.SphereGeometry(0.1, 12, 8), '#ffb35c', { flat: false, edges: 0, w: 1 }); whorl.position.y = 1.42; g.add(whorl);
    g.userData.ring = ring;
    return g;
  }
  function gem(color = '#b8f58f', r = 1) { return inked(new THREE.DodecahedronGeometry(r, 0), color, { edges: 1, w: 1.1, ink: '#2b3d18' }); }
  function cube(color = '#b8f58f', r = 1) { return inked(new THREE.BoxGeometry(r, r, r), color, { edges: 1, w: 1.1, ink: '#2b3d18' }); }

  const scenes = {};
  const frameCbs = new Set();
  let active = 'space';

  // ═════ SPACE (landing + intro) ═════
  {
    const s = new THREE.Scene();
    s.add(skyDome('#2b0d52', '#5a2196', '#8a45c6', { glow: 0.2 }));
    s.add(new THREE.HemisphereLight('#f1dcff', '#5a2a8a', 1.6));
    const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(-4, 6, 8); s.add(sun);
    const drifters = [];
    const add = (o, p, spin, drift = 0.15) => { o.position.copy(p); o.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6)); o.userData.spin = spin; o.userData.base = p.clone(); o.userData.ph = rand(0, 6); o.userData.drift = drift; s.add(o); drifters.push(o); return o; };
    seed = 11;
    const clear = (x, y) => Math.abs(x) < 9 && Math.abs(y) < 4.2; // keep the headline readable
    for (let i = 0; i < 22; i++) {
      const r = rand(0.25, 1.1), dark = Math.random() < 0.6;
      const o = inked(rockGeo(r, 0, 0.3), dark ? '#3a1d6a' : '#7b45c4', { ink: '#1a0838' });
      let x = rand(-17, 17), y = rand(-9, 9); for (let k = 0; k < 20 && clear(x, y); k++) { x = rand(-17, 17); y = rand(-9, 9); }
      add(o, new THREE.Vector3(x, y, rand(-14, 2)), new THREE.Vector3(rand(-0.3, 0.3), rand(-0.3, 0.3), rand(-0.2, 0.2)));
    }
    for (let i = 0; i < 9; i++) {
      const c = inked(crystalGeo(rand(0.6, 1.4), rand(0.12, 0.2)), Math.random() < 0.5 ? '#f0b5f5' : '#d9b8ff', { ink: '#4a1a6a', w: 0.9 });
      let x = rand(-15, 15), y = rand(-8, 8); for (let k = 0; k < 20 && clear(x, y); k++) { x = rand(-15, 15); y = rand(-8, 8); }
      add(c, new THREE.Vector3(x, y, rand(-10, 3)), new THREE.Vector3(rand(-0.8, 0.8), rand(-0.8, 0.8), rand(-0.5, 0.5)));
    }
    for (let i = 0; i < 4; i++) add(i % 2 ? cube('#b8f58f', rand(0.35, 0.55)) : gem('#b8f58f', rand(0.35, 0.6)), new THREE.Vector3(rand(-12, 12), rand(-6, 6), rand(-6, 2)), new THREE.Vector3(rand(-0.5, 0.5), rand(-0.5, 0.5), 0));
    const bigGem = add(gem('#c2f79c', 1.2), new THREE.Vector3(-8.5, -6.4, 2), new THREE.Vector3(0.1, 0.25, 0), 0.05);
    // planet rim (bottom-left), striped like layered strata
    const planet = new THREE.Group();
    const pm = inked(new THREE.SphereGeometry(30, 64, 32), '#8b4fd1', { flat: false, edges: 0, w: 1.4 }); planet.add(pm);
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(30.02, 0.03, 4, 120, 2.2), new THREE.MeshBasicMaterial({ color: '#3d1a72' })); t.rotation.set(rand(-0.3, 0.3) + Math.PI / 2, rand(-0.3, 0.3), rand(0, 6)); planet.add(t); }
    planet.position.set(-26, -36, -12); s.add(planet);
    const P = pod(); P.scale.setScalar(2.1); s.add(P);
    scenes.space = { scene: s, pod: P, drifters, bigGem, planet,
      cam: { pos: new THREE.Vector3(0, 0, 22), look: new THREE.Vector3(0, 0, 0), fov: 45 } };
  }

  // ═════ WORLDS ═════
  function ridgeBand(R, a0, a1, base, amp, color, n = 90, ink = INK) {
    const shape = [], pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + (a1 - a0) * t;
      const h = base + amp * (0.55 * Math.abs(Math.sin(a * 3.1 + R)) + 0.3 * Math.abs(Math.sin(a * 7.3 + R * 0.3)) + 0.15 * Math.sin(a * 17 + R));
      shape.push([Math.sin(a) * R, h, -Math.cos(a) * R]);
    }
    const pos = [];
    for (let i = 0; i < n; i++) {
      const [x0, h0, z0] = shape[i], [x1, h1, z1] = shape[i + 1];
      pos.push(x0, -2, z0, x1, -2, z1, x1, h1, z1, x0, -2, z0, x1, h1, z1, x0, h0, z0);
      pts.push(new THREE.Vector3(x0, h0, z0), new THREE.Vector3(x1, h1, z1));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
    grp.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.7 })));
    return grp;
  }
  function island(w, d, h, color, ink) {
    const g = rockGeo(1, 1, 0.22); g.scale(w, h, d);
    const o = inked(g, color, { ink, w: 0.8, edges: 25 }); return o;
  }
  function buildWorld(key) {
    const W = WORLDS[key], s = new THREE.Scene();
    s.fog = new THREE.Fog(W.fog, 60, 640);
    s.add(skyDome(...W.sky, { stars: key !== 'build', glow: key === 'speak' ? 0.6 : 0.3 }));
    s.add(new THREE.HemisphereLight('#ffffff', W.ground2, 1.5));
    const sun = new THREE.DirectionalLight('#ffffff', 2.0); sun.position.set(-6, 8, 4); s.add(sun);
    // ground: lake / desert floor
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: W.ground })); gm.rotation.x = -Math.PI / 2; s.add(gm);
    seed = key.length * 101 + 7;
    W.ridge.forEach((c, i) => s.add(ridgeBand([620, 420, 260][i], -2.2, 2.2, [18, 6, -1][i], [90, 60, 34][i] * (key === 'build' ? 0.6 : 1), c, 120, W.ink)));
    // islands / mesas / rocks scattered on the floor
    for (let i = 0; i < 26; i++) {
      const a = rand(-1.5, 1.5), r = rand(18, 150);
      const o = key === 'build' && Math.random() < 0.5 ? inked(rockGeo(1, 0, 0.35), W.rock, { ink: W.ink }) : island(rand(3, 14), rand(2, 7), rand(0.4, 1.4), i % 3 ? W.rock : W.ground2, W.ink);
      if (key === 'build') o.scale.multiplyScalar(rand(1, 3));
      o.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r); o.rotation.y = rand(0, 6); s.add(o);
    }
    const extra = [];
    if (key === 'hear') {
      for (let i = 0; i < 9; i++) { // flat pink clouds
        const c = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#f3c3f2', fog: false }));
        const a = rand(-1.4, 1.4), r = rand(200, 400); c.scale.set(rand(18, 44), rand(3, 6), 1); c.position.set(Math.sin(a) * r, rand(10, 40), -Math.cos(a) * r); c.lookAt(0, c.position.y, 0); s.add(c); extra.push(c);
      }
    }
    if (key === 'speak') {
      for (let i = 0; i < 10; i++) { const o = inked(rockGeo(rand(1, 3), 0, 0.3), '#3a1670', { ink: '#12042a' }); const a = rand(-1.4, 1.4), r = rand(70, 170); o.position.set(Math.sin(a) * r, rand(20, 55), -Math.cos(a) * r); o.userData.spin = rand(-0.2, 0.2); s.add(o); extra.push(o); }
    }
    // three word particles
    const angs = [-0.62, 0.74, 0.05];
    const parts = W.particles.map((label, i) => {
      const o = i === 1 ? cube('#b8f58f', 1.6) : gem(i === 0 ? '#b8f58f' : '#f0b5f5', 1.1);
      const a = angs[i] + rand(-0.06, 0.06), r = [30, 26, 44][i];
      o.position.set(Math.sin(a) * r, 2.2, -Math.cos(a) * r);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22 }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(o.position.x, 0.05, o.position.z); s.add(sh);
      o.userData = { ...o.userData, label, i, base: o.position.clone(), shadow: sh }; s.add(o); return o;
    });
    const P = pod(); P.scale.setScalar(3.2); P.position.set(-8, 14, -40); s.add(P);
    // beam (cone) + dashed ring + dome, shown when a particle is activated
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 5.5, 14, 40, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { o: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float o; varying vec2 u; void main(){ gl_FragColor = vec4(1.0, 0.96, 1.0, o * (0.12 + 0.38 * u.y)); }',
    }));
    beam.visible = false; s.add(beam);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); pool.rotation.x = -Math.PI / 2; s.add(pool);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: '#d7a8ff', gradientMap: ramp, transparent: true, opacity: 0.55, depthWrite: false }));
    dome.scale.setScalar(0.001); dome.visible = false; s.add(dome);
    // game set-pieces
    let crystal = null;
    if (key === 'speak') { crystal = inked(crystalGeo(4.2, 0.9), '#f3c6fa', { ink: '#5a1a7a', w: 1.2 }); crystal.position.set(0, 2.6, -60); s.add(crystal); }
    scenes[key] = { scene: s, W, parts, pod: P, beam, pool, dome, extra, crystal,
      cam: { pos: new THREE.Vector3(0, 4.2, 0), look: new THREE.Vector3(0, 4, -40), fov: 55 } };
  }
  KEYS.forEach(buildWorld);

  // ── camera rig: target pose + look-around offset (mouse / drag) ──
  const rig = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 45, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, lookRange: 0, parallax: 0.6 };
  const mouse = { x: 0, y: 0, dragging: false };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }
    else if (mouse.dragging) { mouse.x = Math.max(-1, Math.min(1, mouse.x - e.movementX / innerWidth * 2.4)); }
  }, { passive: true });
  canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') mouse.dragging = true; });
  addEventListener('pointerup', () => { mouse.dragging = false; });

  function setScene(key) {
    active = key; const S = scenes[key];
    rig.pos.copy(S.cam.pos); rig.look.copy(S.cam.look); rig.fov = S.cam.fov; rig.yaw = rig.pitch = 0;
  }
  setScene('space');

  // ── tweens ──
  const tweens = new Set();
  const ease = { io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, lin: t => t, back: t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) };
  const tween = (dur, fn, e = 'io') => new Promise(res => tweens.add({ t: 0, dur, fn, e: ease[e] || e, res }));
  function pose(pos, look, dur = 1.6, e = 'io', fov = null) {
    const p0 = rig.pos.clone(), l0 = rig.look.clone(), f0 = rig.fov, f1 = fov ?? f0;
    return tween(dur, k => { rig.pos.lerpVectors(p0, pos, k); rig.look.lerpVectors(l0, look, k); rig.fov = f0 + (f1 - f0) * k; }, e);
  }

  // ── loop ──
  const clock = new THREE.Clock(); let running = false, throttle = 0, fc = 0;
  const tmp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    for (const tw of [...tweens]) { tw.t += dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(tw.e(k)); if (k >= 1) { tweens.delete(tw); tw.res(); } }
    if (throttle && (fc++ % throttle)) return;
    const S = scenes[active];
    // look-around
    rig.tyaw = -mouse.x * rig.lookRange; rig.tpitch = -mouse.y * rig.lookRange * 0.18;
    rig.yaw += (rig.tyaw - rig.yaw) * 0.05; rig.pitch += (rig.tpitch - rig.pitch) * 0.05;
    const dir = tmp.copy(rig.look).sub(rig.pos); dir.applyAxisAngle(up, rig.yaw); dir.y += rig.pitch * dir.length();
    camera.position.copy(rig.pos);
    if (active === 'space') { camera.position.x += mouse.x * rig.parallax; camera.position.y -= mouse.y * rig.parallax * 0.6; }
    camera.lookAt(dir.add(rig.pos));
    if (camera.fov !== rig.fov) { camera.fov = rig.fov; camera.updateProjectionMatrix(); }
    // animate
    if (active === 'space') {
      for (const o of S.drifters) { const sp = o.userData.spin; o.rotation.x += sp.x * dt; o.rotation.y += sp.y * dt; o.rotation.z += sp.z * dt; o.position.y = o.userData.base.y + Math.sin(t * 0.5 + o.userData.ph) * o.userData.drift * 2; o.position.x = o.userData.base.x + Math.cos(t * 0.3 + o.userData.ph) * o.userData.drift; }
      S.pod.rotation.y = Math.sin(t * 0.4) * 0.25; S.pod.position.y = (S.pod.userData.y ?? 0) + Math.sin(t * 0.8) * 0.15;
      S.planet.rotation.z = t * 0.01;
    } else {
      S.parts.forEach(o => { if (!o.userData.locked) { o.position.y = o.userData.base.y + Math.sin(t * 1.6 + o.userData.i) * 0.35; o.rotation.y += dt * 0.6; o.rotation.x = Math.sin(t * 0.7 + o.userData.i) * 0.3; } });
      if (!S.pod.userData.moving) { S.pod.position.y += Math.sin(t * 0.9) * 0.004; S.pod.rotation.y = Math.sin(t * 0.3) * 0.3; }
      S.extra.forEach(o => { if (o.userData.spin) { o.rotation.y += o.userData.spin * dt; o.rotation.x += o.userData.spin * dt * 0.5; } });
      if (S.crystal) S.crystal.rotation.y += dt * 0.15;
    }
    frameCbs.forEach(f => f(dt, t));
    renderer.render(S.scene, camera);
  }
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else if (!running) { running = true; clock.getDelta(); tick(); } });

  // ── helpers for the experience ──
  const v2 = new THREE.Vector3();
  function project(v) { v2.copy(v).project(camera); return { x: (v2.x + 1) / 2 * innerWidth, y: (1 - v2.y) / 2 * innerHeight, visible: v2.z < 1 && v2.z > -1 }; }
  const ray = new THREE.Raycaster();
  function pick(nx, ny, objs) { ray.setFromCamera({ x: nx, y: ny }, camera); return ray.intersectObjects(objs, true)[0] || null; }
  // Snapshot a world from its landing view, for the cockpit windows.
  function snapshot(key, w = 900, h = 640) {
    const S = scenes[key];
    const prev = active; active = key;
    const cam = new THREE.PerspectiveCamera(50, w / h, 0.1, 3000); cam.position.copy(S.cam.pos).add(new THREE.Vector3(0, 2, 6)); cam.lookAt(S.cam.look.clone().add(new THREE.Vector3(0, 3, 0)));
    S.pod.visible = false; S.parts.forEach(p => { p.visible = false; p.userData.shadow.visible = false; });
    const old = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    renderer.render(S.scene, cam);
    const url = canvas.toDataURL('image/jpeg', 0.86);
    renderer.setPixelRatio(old); resize();
    S.pod.visible = true; S.parts.forEach(p => { p.visible = true; p.userData.shadow.visible = true; });
    active = prev;
    return url;
  }
  // Beam the pod down onto a particle (find → activate).
  async function beamTo(key, part) {
    const S = scenes[key], P = S.pod, p = part.position;
    P.userData.moving = true;
    const from = P.position.clone(), to = new THREE.Vector3(p.x - 0.5, 14, p.z);
    await tween(1.6, k => { P.position.lerpVectors(from, to, k); P.position.y += Math.sin(k * Math.PI) * 3; P.rotation.z = Math.sin(k * Math.PI) * 0.2; }, 'io');
    S.beam.position.set(p.x, 7, p.z); S.beam.visible = true; S.pool.position.set(p.x, 0.06, p.z);
    await tween(0.7, k => { S.beam.material.uniforms.o.value = k; S.pool.material.opacity = k * 0.35; S.beam.scale.set(1, k, 1); S.beam.position.y = 14 - 7 * k; }, 'out');
  }
  async function secure(key, part) {
    const S = scenes[key], p = part.position;
    part.userData.locked = true;
    S.dome.position.set(p.x, 0, p.z); S.dome.visible = true;
    await tween(1.1, k => { S.dome.scale.setScalar(Math.max(0.001, k)); part.rotation.y += 0.05; }, 'back');
    await tween(0.6, k => { S.beam.material.uniforms.o.value = 1 - k; S.pool.material.opacity = 0.35 * (1 - k); });
    S.beam.visible = false;
  }
  function resetWorld(key) {
    const S = scenes[key];
    S.dome.visible = false; S.dome.scale.setScalar(0.001); S.beam.visible = false; S.pool.material.opacity = 0;
    S.pod.position.set(-8, 14, -40); S.pod.visible = true; S.pod.userData.moving = false; S.pod.rotation.set(0, 0, 0);
    S.parts.forEach(o => { o.userData.locked = false; });
  }

  return {
    THREE, renderer, camera, scenes, rig, mouse, ease, tween, pose, project, pick, snapshot, beamTo, secure, resetWorld,
    get active() { return active; }, setScene,
    onFrame(f) { frameCbs.add(f); return () => frameCbs.delete(f); },
    setThrottle(n) { throttle = n; },
    start() { if (!running) { running = true; clock.getDelta(); tick(); } },
    compile() { for (const k in scenes) renderer.compile(scenes[k].scene, camera); },
  };
}
