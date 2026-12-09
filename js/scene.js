// The living backdrop: a low-poly Dhauladhar valley with a slate-roofed Gaddi house, deodars,
// chimney smoke, a flock that grows with every word you master, a sheepdog, drifting
// Devanagari embers and a sky that follows your local time of day.
import * as THREE from 'three';

// ── tiny value-noise ──
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2; a *= 0.5; } return s; };
const ridge = (x, y) => { let s = 0, a = 0.55, f = 1; for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)) ** 2; f *= 2.1; a *= 0.5; } return s; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const HOUSE = new THREE.Vector3(-7, 0, -6);
export function height(x, z) {
  let h = (fbm(x * 0.025 + 3, z * 0.025) - 0.45) * 5;
  const d = Math.hypot(x - 2, z - 6);
  h *= 0.25 + 0.75 * smooth(16, 46, d);
  const m = smooth(-30, -120, z);
  h += m * (ridge(x * 0.011 + 7, z * 0.011) * 95 + 6);
  h += smooth(55, 150, Math.abs(x)) * fbm(x * 0.02, z * 0.02) * 30;
  const hd = Math.hypot(x - HOUSE.x, z - HOUSE.z);
  h = h * smooth(4, 10, hd) + (1 - smooth(4, 10, hd)) * 0.4;
  return h;
}

// Sky palettes by time of day.
const PALETTES = {
  dawn: { top: '#6d7fb8', mid: '#f2b48a', bot: '#ffd9a8', sun: '#ffcf8a', hemi: ['#ffd8b0', '#5a4636'], dir: '#ffc58f', fog: '#f0c7a0', dirI: 1.6, star: 0 },
  day: { top: '#5d97d6', mid: '#a9d2ec', bot: '#f6e8cf', sun: '#fff3d6', hemi: ['#dff0ff', '#6b5a3e'], dir: '#fff1d8', fog: '#d9e5ea', dirI: 2.2, star: 0 },
  dusk: { top: '#3b3f78', mid: '#e0785a', bot: '#ffc27a', sun: '#ff9a5a', hemi: ['#ffb08a', '#3d2c2a'], dir: '#ff9d6a', fog: '#d9937a', dirI: 1.5, star: 0.25 },
  night: { top: '#0b1026', mid: '#1f2a52', bot: '#3d3a5e', sun: '#c8d4ff', hemi: ['#5a6aa8', '#1a1420'], dir: '#9fb2ff', fog: '#2a2d4a', dirI: 0.5, star: 1 },
};
export function timeMood(h = new Date().getHours()) { return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }

const POSES = {
  home: [[0, 13, 48], [0, 16, -60]],
  learn: [[-26, 20, 34], [6, 8, -24]],
  lesson: [[-26, 20, 34], [6, 8, -24]],
  practice: [[12, 5, 22], [0, 2, 2]],
  translate: [[34, 22, 44], [-12, 24, -90]],
  forge: [[-2, 7, 14], [-7, 4, -6]],
  dictionary: [[20, 9, 28], [0, 3, -6]],
  voice: [[0, 26, 58], [0, 40, -100]],
  lens: [[4, 5, 12], [-7, 4, -6]],
  guru: [[-26, 10, 16], [-7, 5, -6]],
  culture: [[46, 34, 64], [-10, 30, -130]],
  about: [[0, 13, 48], [0, 16, -60]],
};

export function initScene(canvas) {
  const small = matchMedia('(max-width: 720px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' }); }
  catch (e) { canvas.classList.add('nogl'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 900);
  camera.position.set(0, 13, 48);
  const look = new THREE.Vector3(0, 16, -60);
  const camTarget = { pos: camera.position.clone(), look: look.clone() };

  // ── sky dome ──
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0.3, 0.25, -1).normalize() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top, mid, bot, sun, sunDir; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h > 0.12 ? mix(mid, top, smoothstep(0.12, 0.6, h)) : mix(bot, mid, smoothstep(-0.05, 0.12, h));
        float s = max(dot(vP, sunDir), 0.0); c += sun * (pow(s, 600.0) * 2.0 + pow(s, 12.0) * 0.35);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky);

  // stars
  const starG = new THREE.BufferGeometry();
  const sp = [];
  for (let i = 0; i < 700; i++) { const t = Math.random() * Math.PI * 2, p = Math.random() * 0.9 + 0.08; sp.push(Math.cos(t) * Math.cos(p) * 700, Math.sin(p) * 700, Math.sin(t) * Math.cos(p) * 700); }
  starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starM = new THREE.PointsMaterial({ color: '#fff6e0', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  scene.add(new THREE.Points(starG, starM));

  // ── light ──
  const hemi = new THREE.HemisphereLight('#fff', '#553', 1.2);
  const sunL = new THREE.DirectionalLight('#fff', 2);
  sunL.position.set(60, 80, 40);
  scene.add(hemi, sunL);
  scene.fog = new THREE.Fog('#d9e5ea', 70, 430);

  // ── terrain ──
  const SX = small ? 90 : 140, SZ = small ? 80 : 120;
  const tg = new THREE.PlaneGeometry(420, 360, SX, SZ);
  tg.rotateX(-Math.PI / 2);
  tg.translate(0, 0, -110);
  const pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  const tgn = tg.toNonIndexed();
  tgn.computeVertexNormals();
  const cols = [], P = tgn.attributes.position, N = tgn.attributes.normal;
  const grass = new THREE.Color('#7f9d4a'), grass2 = new THREE.Color('#a3a858'), rock = new THREE.Color('#8a7864'), rock2 = new THREE.Color('#6e6372'), snow = new THREE.Color('#f7f4ef'), c = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) {
    const y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, ny = (N.getY(i) + N.getY(i + 1) + N.getY(i + 2)) / 3;
    const x = P.getX(i), z = P.getZ(i);
    c.copy(grass).lerp(grass2, noise(x * 0.08, z * 0.08));
    if (y > 9 || ny < 0.8) c.copy(rock).lerp(rock2, smooth(10, 45, y));
    if (y > 46 + noise(x * 0.05, z * 0.05) * 14 && ny > 0.55) c.copy(snow);
    for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
  }
  tgn.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const terrain = new THREE.Mesh(tgn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  scene.add(terrain);

  // ── deodars (instanced, three stacked cones) ──
  const treeN = small ? 110 : 220;
  const trunkM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 2, 5), new THREE.MeshLambertMaterial({ color: '#5a3d2b' }), treeN);
  const tiers = [0, 1, 2].map(k => new THREE.InstancedMesh(new THREE.ConeGeometry(1.6 - k * 0.45, 2.4 - k * 0.4, 7), new THREE.MeshLambertMaterial({ color: k === 2 ? '#3f6b4c' : '#2f5d46', flatShading: true }), treeN));
  const dummy = new THREE.Object3D();
  let placed = 0, guard = 0;
  while (placed < treeN && guard++ < 6000) {
    const x = (Math.random() - 0.5) * 240, z = -Math.random() * 150 + 30;
    const hh = height(x, z);
    const dCenter = Math.hypot(x - 2, z - 8);
    if (dCenter < 20 || hh > 30 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 9) continue;
    if (noise(x * 0.04, z * 0.04) < 0.42) continue;
    const s = 0.9 + Math.random() * 1.1;
    dummy.position.set(x, hh + s, z); dummy.rotation.set(0, Math.random() * 6, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
    trunkM.setMatrixAt(placed, dummy.matrix);
    tiers.forEach((t, k) => { dummy.position.set(x, hh + s * (1.6 + k * 1.15), z); dummy.updateMatrix(); t.setMatrixAt(placed, dummy.matrix); });
    placed++;
  }
  [trunkM, ...tiers].forEach(m => { m.count = placed; m.instanceMatrix.needsUpdate = true; scene.add(m); });

  // ── Gaddi house: stone base, timber upper storey, slate roof ──
  const house = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: '#9b8f80', flatShading: true });
  const wood = new THREE.MeshLambertMaterial({ color: '#7a4a2c' });
  const slate = new THREE.MeshLambertMaterial({ color: '#4c4d5c', flatShading: true });
  const lime = new THREE.MeshLambertMaterial({ color: '#efe3cf' });
  const base = new THREE.Mesh(new THREE.BoxGeometry(7, 3, 5), stone); base.position.y = 1.5;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.4, 5.4), lime); upper.position.y = 4.2;
  const beams = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.35, 5.6), wood); beams.position.y = 3.05;
  const beams2 = beams.clone(); beams2.position.y = 5.45;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 4), slate); roof.position.y = 6.9; roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), stone); chim.position.set(1.8, 7.6, 0.4);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2, 0.1), wood); door.position.set(0, 1, 2.52);
  const winMat = new THREE.MeshBasicMaterial({ color: '#ffcf7a' });
  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.1), winMat); win1.position.set(-2, 4.2, 2.72);
  const win2 = win1.clone(); win2.position.x = 2;
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.15, 1.2), wood); balcony.position.set(0, 3.2, 3.2);
  house.add(base, upper, beams, beams2, roof, chim, door, win1, win2, balcony);
  house.position.copy(HOUSE); house.position.y = height(HOUSE.x, HOUSE.z) - 0.2; house.rotation.y = 0.35;
  scene.add(house);
  const hearth = new THREE.PointLight('#ffb35c', 0, 18, 1.6);
  hearth.position.set(HOUSE.x, house.position.y + 4.2, HOUSE.z + 4);
  scene.add(hearth);

  // chimney smoke
  const smokeTex = radialTexture('rgba(240,235,228,0.9)', 'rgba(240,235,228,0)');
  const smoke = [];
  for (let i = 0; i < 18; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.t = i / 18; scene.add(s); smoke.push(s);
  }
  const chimTop = new THREE.Vector3(); chim.getWorldPosition(chimTop);
  house.updateMatrixWorld(true); chim.getWorldPosition(chimTop); chimTop.y += 1;

  // ── sheep flock (instanced body + head) ──
  const MAXS = 180;
  const woolG = new THREE.IcosahedronGeometry(0.85, 1); woolG.scale(1.35, 0.95, 1);
  const wool = new THREE.InstancedMesh(woolG, new THREE.MeshLambertMaterial({ color: '#f3ece0', flatShading: true }), MAXS);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 7, 5), new THREE.MeshLambertMaterial({ color: '#3a2e2a' }), MAXS);
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.55, 0.5), new THREE.MeshLambertMaterial({ color: '#3a2e2a' }), MAXS);
  scene.add(wool, heads, legs);
  const sheep = [];
  for (let i = 0; i < MAXS; i++) {
    const a = Math.random() * 6.28, r = 3 + Math.random() * 12;
    sheep.push({ x: 6 + Math.cos(a) * r, z: 4 + Math.sin(a) * r * 0.6, h: Math.random() * 6.28, sp: 0, t: Math.random() * 10, s: 0.75 + Math.random() * 0.35, graze: Math.random() * 5 });
  }
  let flockN = 6;
  // sheepdog
  const dog = new THREE.Group();
  const dogM = new THREE.MeshLambertMaterial({ color: '#1f1a1a', flatShading: true });
  const dogB = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 0.5), dogM); dogB.position.y = 0.75;
  const dogH = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.45), dogM); dogH.position.set(0.85, 1.15, 0);
  const dogChest = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.46), new THREE.MeshLambertMaterial({ color: '#e8dccb' })); dogChest.position.set(0.65, 0.75, 0);
  const dogL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.4), dogM); dogL.position.y = 0.25;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), dogM); tail.position.set(-0.85, 1, 0); tail.rotation.z = 0.6;
  dog.add(dogB, dogH, dogChest, dogL, tail);
  scene.add(dog);
  const dogS = { x: 0, z: 10, h: 0 };

  // ── drifting Devanagari embers ──
  const GLYPHS = 'अआइउएओकखगघचछजटठडणतदधनपबभमयरलळवसहड़'.split('');
  const embers = [];
  for (let i = 0; i < (small ? 14 : 28); i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyphTexture(GLYPHS[i % GLYPHS.length]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.userData = { t: Math.random(), x: (Math.random() - 0.5) * 60, z: -Math.random() * 40 + 10, sp: 0.02 + Math.random() * 0.03 };
    s.scale.setScalar(1.6);
    scene.add(s); embers.push(s);
  }

  // ── celebration petals (marigold) ──
  const PET = 400;
  const petG = new THREE.BufferGeometry();
  const petP = new Float32Array(PET * 3), petV = new Float32Array(PET * 3), petC = new Float32Array(PET * 3);
  const petCols = ['#ffb000', '#ff7b00', '#e8a33d', '#c4572e', '#fff1c1'].map(h => new THREE.Color(h));
  for (let i = 0; i < PET; i++) { const cc = petCols[i % petCols.length]; petC.set([cc.r, cc.g, cc.b], i * 3); petP[i * 3 + 1] = -999; }
  petG.setAttribute('position', new THREE.BufferAttribute(petP, 3));
  petG.setAttribute('color', new THREE.BufferAttribute(petC, 3));
  const petals = new THREE.Points(petG, new THREE.PointsMaterial({ size: 0.7, vertexColors: true, map: radialTexture('#fff', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false }));
  petals.frustumCulled = false;
  scene.add(petals);
  let petLife = 0;

  // ── mood ──
  let mood = null, forced = false;
  function setMood(m) {
    mood = m; const p = PALETTES[m];
    skyU.top.value.set(p.top); skyU.mid.value.set(p.mid); skyU.bot.value.set(p.bot); skyU.sun.value.set(p.sun);
    skyU.sunDir.value.set(m === 'night' ? -0.4 : m === 'dawn' ? -0.6 : m === 'dusk' ? 0.7 : 0.2, m === 'day' ? 0.5 : 0.12, -1).normalize();
    hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]);
    sunL.color.set(p.dir); sunL.intensity = p.dirI;
    sunL.position.copy(skyU.sunDir.value).multiplyScalar(100).setY(Math.max(30, skyU.sunDir.value.y * 160));
    scene.fog.color.set(p.fog);
    starM.opacity = p.star;
    hearth.intensity = m === 'night' ? 30 : m === 'dusk' ? 14 : 0;
    winMat.color.set(m === 'night' || m === 'dusk' ? '#ffc35c' : '#c9b48f');
    document.documentElement.dataset.mood = m;
  }
  setMood(timeMood());

  // ── interaction ──
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 70 : 55; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // ── loop ──
  const clock = new THREE.Clock();
  let running = true, elapsed = 0;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
  const tmpV = new THREE.Vector3();
  function step(dt) {
    elapsed += dt;
    // camera glide
    camera.position.lerp(camTarget.pos, 1 - Math.pow(0.12, dt));
    look.lerp(camTarget.look, 1 - Math.pow(0.12, dt));
    tmpV.copy(look).add(new THREE.Vector3(mouse.x * 6, -mouse.y * 3, 0));
    camera.position.y += Math.sin(elapsed * 0.3) * 0.004;
    camera.lookAt(tmpV);

    // flock
    let cx = 0, cz = 0;
    for (let i = 0; i < flockN; i++) { cx += sheep[i].x; cz += sheep[i].z; }
    cx /= flockN || 1; cz /= flockN || 1;
    for (let i = 0; i < flockN; i++) {
      const s = sheep[i];
      s.t += dt;
      s.graze -= dt;
      if (s.graze < 0) { s.graze = 3 + Math.random() * 6; s.sp = Math.random() < 0.55 ? 0 : 0.6 + Math.random() * 1.2; s.h += (Math.random() - 0.5) * 2; }
      // cohesion toward flock centre + meadow bounds
      const toC = Math.atan2(cz - s.z, cx - s.x);
      const dC = Math.hypot(cx - s.x, cz - s.z);
      if (dC > 9) s.h += Math.sin(toC - s.h) * dt * 1.5;
      if (Math.hypot(s.x - 3, s.z - 6) > 22) s.h += Math.sin(Math.atan2(6 - s.z, 3 - s.x) - s.h) * dt * 3;
      const dh = Math.hypot(s.x - HOUSE.x, s.z - HOUSE.z);
      if (dh < 6) s.h += Math.sin(Math.atan2(s.z - HOUSE.z, s.x - HOUSE.x) - s.h) * dt * 4;
      s.x += Math.cos(s.h) * s.sp * dt; s.z += Math.sin(s.h) * s.sp * dt;
      const y = height(s.x, s.z);
      const bob = s.sp ? Math.abs(Math.sin(s.t * 8)) * 0.12 : 0;
      dummy.position.set(s.x, y + 0.85 * s.s + bob, s.z); dummy.rotation.set(0, -s.h, 0); dummy.scale.setScalar(s.s); dummy.updateMatrix();
      wool.setMatrixAt(i, dummy.matrix);
      dummy.position.set(s.x, y + 0.3 * s.s, s.z); dummy.updateMatrix(); legs.setMatrixAt(i, dummy.matrix);
      const graze = s.sp === 0 ? 0.35 + Math.sin(s.t * 2) * 0.15 : 0;
      dummy.position.set(s.x + Math.cos(s.h) * 1.1 * s.s, y + (1.15 - graze * 1.6) * s.s, s.z + Math.sin(s.h) * 1.1 * s.s); dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
    }
    wool.count = heads.count = legs.count = flockN;
    wool.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = legs.instanceMatrix.needsUpdate = true;

    // dog circles the flock
    const ang = elapsed * 0.25;
    const tx = cx + Math.cos(ang) * 13, tz = cz + Math.sin(ang) * 8;
    const dh = Math.atan2(tz - dogS.z, tx - dogS.x);
    dogS.x += Math.cos(dh) * dt * 3.2; dogS.z += Math.sin(dh) * dt * 3.2; dogS.h = dh;
    dog.position.set(dogS.x, height(dogS.x, dogS.z), dogS.z); dog.rotation.y = -dogS.h;
    tail.rotation.z = 0.6 + Math.sin(elapsed * 12) * 0.3;

    // smoke
    for (const s of smoke) {
      s.userData.t = (s.userData.t + dt * 0.07) % 1;
      const t = s.userData.t;
      s.position.set(chimTop.x + t * 6 + Math.sin(t * 9 + elapsed) * 0.4, chimTop.y + t * 12, chimTop.z - t * 2);
      s.scale.setScalar(0.8 + t * 5);
      s.material.opacity = Math.sin(t * Math.PI) * 0.5;
    }
    // embers
    for (const e of embers) {
      const u = e.userData; u.t = (u.t + dt * u.sp) % 1;
      e.position.set(u.x + Math.sin(u.t * 6 + u.z) * 2, 2 + u.t * 26, u.z);
      e.material.opacity = Math.sin(u.t * Math.PI) * (mood === 'night' ? 0.9 : mood === 'day' ? 0.35 : 0.65);
    }
    // petals
    if (petLife > 0) {
      petLife -= dt;
      for (let i = 0; i < PET; i++) {
        petV[i * 3 + 1] -= 9 * dt; petV[i * 3] *= 0.99; petV[i * 3 + 2] *= 0.99;
        petP[i * 3] += petV[i * 3] * dt + Math.sin(elapsed * 3 + i) * 0.02; petP[i * 3 + 1] += petV[i * 3 + 1] * dt * 0.35; petP[i * 3 + 2] += petV[i * 3 + 2] * dt;
      }
      petG.attributes.position.needsUpdate = true;
      petals.material.opacity = Math.min(1, petLife);
    }
  }
  function loop() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    step(reduce ? dt * 0.25 : dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  loop();
  setInterval(() => { const m = timeMood(); if (m !== mood && !forced) setMood(m); }, 60e3);

  return {
    setRoute(name) { const p = POSES[name] || POSES.home; camTarget.pos.set(...p[0]); camTarget.look.set(...p[1]); },
    setFlock(n) { flockN = Math.max(3, Math.min(MAXS, n)); },
    setMood(m) { forced = !!m; setMood(m || timeMood()); },
    celebrate() {
      const o = camera.position.clone().add(new THREE.Vector3(0, 0, -14).applyQuaternion(camera.quaternion));
      for (let i = 0; i < PET; i++) {
        petP.set([o.x + (Math.random() - 0.5) * 4, o.y + 6 + Math.random() * 4, o.z + (Math.random() - 0.5) * 4], i * 3);
        petV.set([(Math.random() - 0.5) * 14, 6 + Math.random() * 10, (Math.random() - 0.5) * 14], i * 3);
      }
      petLife = 4;
    },
  };
}

function radialTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glyphTexture(ch) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,190,90,0.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.font = '600 64px "Noto Sans Devanagari", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fff4dc'; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
