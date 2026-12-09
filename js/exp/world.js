// GADDIVERSE: the 3D universe. Nebula sky (baked once into a cubemap), twinkling stars, a warm sun,
// three shader planets with orbiting rings of Gaddi words, the TAKLI-1 ship (shaped like a
// shepherd's drop spindle), engine trail, warp streaks, particle bursts and bloom.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<OCT;i++){ s+=a*snoise(p); p*=2.03; a*=0.5; } return s; }
`;

export const PLANETS = {
  hear: { idx: '01', name: 'HUṆ', deva: 'हुण', gloss: '“to hear”', title: 'HEAR EVERY WORD', sub: 'Catch Gaddi words by ear', pos: [-74, 8, -60], r: 16, type: 0, colors: ['#ff9e3d', '#6e1f10', '#ffe0a3'], atm: '#ff8a4c',
    words: ['pɑɳi', 'ɡʰər', 'bʰeɖ', 'kutr', 'əɡɡ', 'rukʰ', 'pʰul', 'surdʒ', 'tʃəndɳi', 'bəddəɭ', 'drɛ', 'həppəɽ', 'h̥iũ', 'pəkʰru', 'bəkri', 'nəɽ', 'səɽək', 'dʰũ'] },
  build: { idx: '02', name: 'BAṆĀ', deva: 'बणा', gloss: '“to make”', title: 'KNOW EVERY RULE', sub: 'Assemble sentences the Gaddi way', pos: [0, 20, -160], r: 22, type: 1, colors: ['#1d2150', '#6b5fd0', '#a8ecff'], atm: '#7c8cff',
    words: ['hɑ', 'hin', 'tʰu', 'tʰi', 'nɑ', 'mət', 'kɛ', '-dʒo', '-rɑ', 'pur', 'kər', 'bənɑ', 'likʰ', 'pəɽ', 'her', 'di', 'tɑ', 'bʰi'] },
  speak: { idx: '03', name: 'BOLI', deva: 'बोली', gloss: '“language, speech”', title: 'SPEAK THE UNSPOKEN', sub: 'Power the beacon with your voice', pos: [76, -2, -66], r: 18, type: 2, colors: ['#1f4766', '#d9ecf7', '#bff7ff'], atm: '#8fe9ff',
    words: ['əmmɑ', 'tʃɑtʃɑ', 'bʰɑi', 'kuɭi', 'ɡobru', 'boli', 'ɡɑɳɑ', 'bʰəɡɑn', 'ʈopi', 'nətʃ', 'dəŋɡi', 'ɖəndɑs', 'bɑːli', 'minɖi', 'dʒənɑni', 'məɳu', 'bʰənoi', 'proɳɑ'] },
};
// Orbit (hub) camera. Portrait screens get a wider, higher pose so all three worlds fit.
export const HUB = { pos: new THREE.Vector3(), look: new THREE.Vector3(), ship: new THREE.Vector3(), fov: 55, portrait: false };
export function updateHub() {
  const portrait = innerWidth / innerHeight < 0.85;
  HUB.portrait = portrait; HUB.fov = portrait ? 70 : 55;
  if (portrait) { HUB.pos.set(0, 64, 285); HUB.look.set(0, 0, -90); HUB.ship.set(0, 34, 200); }
  else { HUB.pos.set(0, 24, 100); HUB.look.set(0, 6, -80); HUB.ship.set(0, 10, 54); }
}
updateHub();

export function createWorld(canvas, { toDeva, ringWords = {}, low = false }) {
  const small = low || matchMedia('(max-width: 760px)').matches || navigator.hardwareConcurrency <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const DPR = Math.min(devicePixelRatio, small ? 1.25 : 1.75);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3000);
  const OCT = small ? 3 : 5;

  // ── nebula baked into a cubemap once ──
  const skyScene = new THREE.Scene();
  skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 64, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, defines: { OCT: 5 },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: NOISE + `varying vec3 vD;
      void main(){ vec3 d = normalize(vD);
        float n = fbm(d*1.6 + vec3(3.0)); float n2 = fbm(d*3.2 + vec3(11.0)); float n3 = fbm(d*7.0);
        vec3 col = vec3(0.006,0.007,0.02);
        col += vec3(0.20,0.05,0.28) * smoothstep(-0.1,0.9,n) * 0.55;
        col += vec3(0.95,0.38,0.14) * smoothstep(0.25,1.0,n2) * 0.22 * smoothstep(-0.6,0.4,d.x);
        col += vec3(0.08,0.32,0.62) * smoothstep(0.15,0.9,-n2) * 0.18;
        col *= 0.75 + 0.5*n3;
        float band = exp(-pow(d.y*2.6 - n*0.6, 2.0)) * 0.12;
        col += vec3(0.5,0.42,0.62) * band;
        gl_FragColor = vec4(col,1.0); }`,
  })));
  const cubeRT = new THREE.WebGLCubeRenderTarget(small ? 512 : 1024);
  cubeRT.texture.colorSpace = THREE.SRGBColorSpace;
  new THREE.CubeCamera(1, 1000, cubeRT).update(renderer, skyScene);
  scene.background = cubeRT.texture;

  // ── stars ──
  const starN = small ? 2500 : 6000;
  const sp = new Float32Array(starN * 3), ss = new Float32Array(starN), sph = new Float32Array(starN), sc = new Float32Array(starN * 3);
  const tint = [new THREE.Color('#ffffff'), new THREE.Color('#ffd6a8'), new THREE.Color('#a8c8ff'), new THREE.Color('#ffb0c8')];
  for (let i = 0; i < starN; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = 500 + Math.random() * 900, q = Math.sqrt(1 - u * u);
    sp.set([Math.cos(t) * q * r, u * r, Math.sin(t) * q * r], i * 3);
    ss[i] = Math.random() < 0.97 ? 1 + Math.random() * 2.2 : 4 + Math.random() * 4; sph[i] = Math.random() * 100;
    const c = tint[Math.random() < 0.7 ? 0 : 1 + Math.floor(Math.random() * 3)]; sc.set([c.r, c.g, c.b], i * 3);
  }
  const starG = new THREE.BufferGeometry();
  starG.setAttribute('position', new THREE.BufferAttribute(sp, 3)); starG.setAttribute('aS', new THREE.BufferAttribute(ss, 1));
  starG.setAttribute('aP', new THREE.BufferAttribute(sph, 1)); starG.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const starU = { uT: { value: 0 }, uPR: { value: DPR } };
  const stars = new THREE.Points(starG, new THREE.ShaderMaterial({
    uniforms: starU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `attribute float aS; attribute float aP; uniform float uT; uniform float uPR; varying vec3 vC; varying float vA;
      void main(){ vC = color; vA = 0.55 + 0.45*sin(uT*(0.6+fract(aP)*2.0) + aP);
        vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = aS*uPR*(900.0/-mv.z)*0.5; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(vC*a*a*vA*1.4, 1.0); }`,
  }));
  stars.frustumCulled = false;
  scene.add(stars);

  // ── sun ──
  const SUN = new THREE.Vector3(-620, 260, -900);
  const sunDir = SUN.clone().normalize();
  const glowTex = radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.8), toneMapped: false }));
  sunCore.position.copy(SUN);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffb36b', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
  sunGlow.scale.setScalar(420); sunGlow.position.copy(SUN);
  scene.add(sunCore, sunGlow);
  scene.add(new THREE.AmbientLight('#8890c0', 0.35));
  const sunLight = new THREE.DirectionalLight('#ffd9b0', 3.2); sunLight.position.copy(sunDir.clone().multiplyScalar(100)); scene.add(sunLight);
  const rimLight = new THREE.DirectionalLight('#7ef3ff', 1.2); rimLight.position.set(80, -40, 120); scene.add(rimLight);

  // ── planets ──
  const planetVS = `varying vec3 vO; varying vec3 vN; varying vec3 vW;
    void main(){ vO = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
  const planetFS = NOISE + `uniform float uT; uniform float uType; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uSun; uniform float uGlow; uniform float uLit;
    varying vec3 vO; varying vec3 vN; varying vec3 vW;
    void main(){
      vec3 p = normalize(vO); vec3 col; float spec = 0.0;
      if (uType < 0.5) {
        float n = fbm(p*2.2 + vec3(0.0, uT*0.01, 0.0));
        float lat = p.y + n*0.08;
        float band = sin(lat*34.0); float band2 = sin(lat*11.0 + n*2.0);
        col = mix(uB, uA, smoothstep(-0.3,0.3,band));
        col = mix(col, uC, smoothstep(0.55,0.95,band2)*0.65);
        float ang = atan(p.z,p.x);
        float dia = abs(fract(ang*5.0/3.14159 + abs(lat)*5.0) - 0.5);
        float eq = smoothstep(0.13,0.1,abs(lat));
        col = mix(col, uC*1.2, eq*step(dia,0.2));
        col *= 0.75 + 0.35*n;
      } else if (uType < 1.5) {
        float c = fbm(p*3.4); float f = fbm(p*9.0 + 4.0);
        col = mix(uA, uB, smoothstep(-0.45,0.55,c));
        col = mix(col, uA*0.6, smoothstep(0.1,0.5,f)*0.6);
        float cr = abs(snoise(p*6.0)); col += uC * smoothstep(0.03,0.0,cr) * 1.6;
        spec = 0.6;
      } else {
        float h = fbm(p*2.6 + 1.7); float r = fbm(p*8.0);
        col = mix(uA, uB*0.85, smoothstep(-0.15,0.35,h));
        col = mix(col, vec3(1.0), clamp(smoothstep(0.32,0.55,h+r*0.15) + smoothstep(0.62,0.9,abs(p.y)), 0.0, 1.0));
        spec = 0.4;
      }
      vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW); vec3 L = normalize(uSun);
      float diff = max(dot(N,L), 0.0); float term = smoothstep(-0.15, 0.25, dot(N,L));
      float rim = pow(1.0 - max(dot(N,V),0.0), 3.0);
      vec3 H = normalize(L+V); float sp = pow(max(dot(N,H),0.0), 40.0)*spec;
      vec3 lit = col*(0.05 + diff*1.15) + sp + rim*uC*(0.35 + term*0.6) + uGlow*rim*uC*1.5;
      lit += col * uLit * 0.35;
      gl_FragColor = vec4(lit, 1.0);
    }`;
  const atmFS = `uniform vec3 uC; uniform float uS; varying vec3 vNv; void main(){ float i = pow(clamp(-vNv.z, 0.0, 1.0), 1.7); gl_FragColor = vec4(uC * i * uS, 1.0); }`;
  const atmVS = `varying vec3 vNv; void main(){ vNv = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
  const planets = {};
  for (const [key, cfg] of Object.entries(PLANETS)) {
    const group = new THREE.Group(); group.position.set(...cfg.pos);
    const u = { uT: { value: 0 }, uType: { value: cfg.type }, uA: { value: new THREE.Color(cfg.colors[0]) }, uB: { value: new THREE.Color(cfg.colors[1]) }, uC: { value: new THREE.Color(cfg.colors[2]) }, uSun: { value: sunDir }, uGlow: { value: 0 }, uLit: { value: 0 } };
    const geo = cfg.type === 1 ? new THREE.IcosahedronGeometry(cfg.r, small ? 12 : 24) : new THREE.SphereGeometry(cfg.r, small ? 64 : 128, small ? 32 : 64);
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: planetVS, fragmentShader: planetFS, defines: { OCT } }));
    mesh.rotation.z = 0.25;
    const atm = new THREE.Mesh(new THREE.SphereGeometry(cfg.r * 1.18, 64, 32), new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(cfg.atm) }, uS: { value: 1.1 } }, vertexShader: atmVS, fragmentShader: atmFS, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    // ring of Gaddi words in orbit
    const ring = new THREE.Group();
    const words = ringWords[key] || cfg.words;
    words.forEach((w, i) => {
      const s = textSprite([{ t: toDeva(w.replace(/^-/, '')), f: '600 54px "Noto Sans Devanagari", sans-serif', c: '#fff' }], { glow: cfg.atm, h: 84 });
      const a = (i / words.length) * Math.PI * 2;
      s.position.set(Math.cos(a) * cfg.r * 1.85, Math.sin(a * 3) * 1.2, Math.sin(a) * cfg.r * 1.85);
      s.scale.multiplyScalar(cfg.r * 0.21); s.material.opacity = 0.8;
      ring.add(s);
    });
    ring.rotation.set(0.35 * (cfg.type - 1) + 0.2, 0, 0.3 - cfg.type * 0.2);
    // dust ring
    const dustN = 700, dp = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) { const a = Math.random() * Math.PI * 2, rr = cfg.r * (1.35 + Math.random() * 0.75); dp.set([Math.cos(a) * rr, (Math.random() - 0.5) * 0.6, Math.sin(a) * rr], i * 3); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: cfg.atm, size: 0.35, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, map: glowTex }));
    ring.add(dust);
    group.add(mesh, atm, ring);
    scene.add(group);
    planets[key] = { key, cfg, group, mesh, atm, ring, u, pos: group.position, r: cfg.r };
  }

  // constellation of rescued words (persists)
  const constellation = new THREE.Group(); scene.add(constellation);

  // ── TAKLI-1 ──
  const ship = new THREE.Group();
  const shaft = new THREE.LatheGeometry([[0, -2.1], [0.16, -1.9], [0.3, -1.0], [0.36, 0], [0.3, 0.9], [0.14, 1.7], [0.03, 2.3], [0, 2.4]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  shaft.rotateX(-Math.PI / 2);
  const hull = new THREE.MeshStandardMaterial({ color: '#e8dcc8', metalness: 0.55, roughness: 0.32 });
  const terra = new THREE.MeshStandardMaterial({ color: '#c4572e', metalness: 0.35, roughness: 0.45 });
  ship.add(new THREE.Mesh(shaft, hull));
  const whorl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.2, 48), terra); whorl.rotation.x = Math.PI / 2; whorl.position.z = 1.1;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.04, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.1, 0.35), toneMapped: false })); rim.position.z = 1.1;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.4, 2.6), toneMapped: false })); band.position.z = 0.98;
  const wingG = new THREE.BoxGeometry(2.6, 0.06, 0.7); wingG.translate(1.3, 0, 0);
  const wingL = new THREE.Mesh(wingG, hull); wingL.position.set(0.2, 0, 0.6); wingL.rotation.set(0, 0.35, -0.12);
  const wingR = wingL.clone(); wingR.position.x = -0.2; wingR.rotation.set(0, Math.PI - 0.35, 0.12);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 2.6, 3), toneMapped: false })); cockpit.position.set(0, 0.22, -0.6); cockpit.scale.set(1, 0.7, 1.6);
  const engine = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff9a3c', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  engine.position.z = 2.5; engine.scale.setScalar(1.6);
  ship.add(whorl, rim, band, wingL, wingR, cockpit, engine);
  ship.scale.setScalar(1.7);
  ship.position.copy(HUB.ship);
  scene.add(ship);
  const shipCtl = { mode: 'hub', target: HUB.ship.clone(), damp: 4, thrust: 0.4, bank: 0, extraVel: new THREE.Vector3() };

  // trail
  const TN = 320, tp = new Float32Array(TN * 3).fill(-9999), tc = new Float32Array(TN * 3), tv = new Float32Array(TN * 3), tl = new Float32Array(TN);
  const trailG = new THREE.BufferGeometry(); trailG.setAttribute('position', new THREE.BufferAttribute(tp, 3)); trailG.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const trail = new THREE.Points(trailG, new THREE.PointsMaterial({ size: 0.5, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  trail.frustumCulled = false; scene.add(trail);
  let ti = 0;
  const trailCol = new THREE.Color('#ff9a3c');

  // bursts
  const BN = 900, bp = new Float32Array(BN * 3).fill(-9999), bc = new Float32Array(BN * 3), bv = new Float32Array(BN * 3), bl = new Float32Array(BN), bcol = new Float32Array(BN * 3);
  const burstG = new THREE.BufferGeometry(); burstG.setAttribute('position', new THREE.BufferAttribute(bp, 3)); burstG.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  const bursts = new THREE.Points(burstG, new THREE.PointsMaterial({ size: 0.7, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  bursts.frustumCulled = false; scene.add(bursts);
  let bi = 0;

  // warp streaks (camera-attached)
  const WN = small ? 260 : 520, wp = new Float32Array(WN * 6), wseed = [];
  for (let i = 0; i < WN; i++) { const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 30; wseed.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * 200, l: 2 + Math.random() * 6 }); }
  const warpG = new THREE.BufferGeometry(); warpG.setAttribute('position', new THREE.BufferAttribute(wp, 3));
  const warpM = new THREE.LineBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const warpLines = new THREE.LineSegments(warpG, warpM); warpLines.frustumCulled = false;
  camera.add(warpLines); scene.add(camera);
  let warp = 0, warpTarget = 0;

  // ── post ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.5, 0.32);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ── camera rig & tweens ──
  const cam = { pos: new THREE.Vector3(0, 60, 520), look: new THREE.Vector3(0, 0, -80), fov: HUB.fov, parallax: 1 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -(e.clientY / innerHeight) * 2 + 1; }, { passive: true });
  const tweens = new Set();
  const ease = { io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, lin: t => t };
  function tween(dur, fn, e = 'io') { return new Promise(res => tweens.add({ t: 0, dur, fn, e: ease[e] || e, res })); }
  function pose(pos, look, dur = 2, e = 'io', fov) {
    const p0 = cam.pos.clone(), l0 = cam.look.clone(), f0 = cam.fov;
    return tween(dur, k => { cam.pos.lerpVectors(p0, pos, k); cam.look.lerpVectors(l0, look, k); if (fov) cam.fov = f0 + (fov - f0) * k; }, e);
  }
  let shakeAmt = 0;
  const frameFns = new Set();
  function resize() {
    updateHub();
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w * (small ? 0.35 : 0.5), h * (small ? 0.35 : 0.5));
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // ── loop ──
  const clock = new THREE.Clock();
  let throttle = 0, frame = 0, running = true, time = 0, maxDt = 0.05;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), fwd = new THREE.Vector3();
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); requestAnimationFrame(loop); } });
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), maxDt);
    time += dt; frame++;
    if (throttle && frame % throttle) return;
    for (const tw of tweens) { tw.t += dt / tw.dur; const k = Math.min(1, tw.t); tw.fn(tw.e(k)); if (k >= 1) { tweens.delete(tw); tw.res(); } }
    frameFns.forEach(f => f(dt, time));
    starU.uT.value = time;
    for (const p of Object.values(planets)) { p.u.uT.value = time; p.mesh.rotation.y += dt * 0.03; p.ring.rotation.y += dt * 0.05; }

    // ship
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3); pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    if (shipCtl.mode === 'hub') shipCtl.target.set(HUB.ship.x + pointer.sx * 9, HUB.ship.y + pointer.sy * 4 + Math.sin(time * 1.2) * 0.4, HUB.ship.z);
    if (shipCtl.mode !== 'cine') {
      const prevX = ship.position.x;
      ship.position.lerp(shipCtl.target, 1 - Math.exp(-shipCtl.damp * dt));
      const vx = (ship.position.x - prevX) / Math.max(dt, 1e-3);
      shipCtl.bank += (-vx * 0.06 - shipCtl.bank) * Math.min(1, dt * 6);
      ship.rotation.z = THREE.MathUtils.clamp(shipCtl.bank, -0.9, 0.9) + Math.sin(time * 1.7) * 0.04;
      if (shipCtl.mode === 'hub') { const k = Math.min(1, dt * 3); ship.rotation.x += (pointer.sy * 0.25 - 0.12 - ship.rotation.x) * k; ship.rotation.y += (-pointer.sx * 0.3 + 0.5 - ship.rotation.y) * k; }
    }
    whorl.rotation.y += dt * (2 + shipCtl.thrust * 10); rim.rotation.z += dt * 2;
    engine.scale.setScalar(1.1 + shipCtl.thrust * 1.6 + Math.random() * 0.25);
    // trail emission
    fwd.set(0, 0, 1).applyQuaternion(ship.quaternion);
    tmp.set(0, 0, 2.5).applyMatrix4(ship.matrixWorld);
    const emit = Math.round(2 + shipCtl.thrust * 5);
    for (let e = 0; e < emit; e++) {
      const i = ti++ % TN;
      tp.set([tmp.x + (Math.random() - 0.5) * 0.2, tmp.y + (Math.random() - 0.5) * 0.2, tmp.z], i * 3);
      tv.set([fwd.x * 5 + shipCtl.extraVel.x, fwd.y * 5 + shipCtl.extraVel.y, fwd.z * 5 + shipCtl.extraVel.z], i * 3);
      tl[i] = 1;
    }
    for (let i = 0; i < TN; i++) {
      if (tl[i] <= 0) continue;
      tl[i] -= dt * 1.6;
      tp[i * 3] += tv[i * 3] * dt; tp[i * 3 + 1] += tv[i * 3 + 1] * dt; tp[i * 3 + 2] += tv[i * 3 + 2] * dt;
      const a = Math.max(0, tl[i]); tc.set([trailCol.r * a, trailCol.g * a * 0.8, trailCol.b * a * 0.6], i * 3);
      if (tl[i] <= 0) tp[i * 3 + 1] = -9999;
    }
    trailG.attributes.position.needsUpdate = trailG.attributes.color.needsUpdate = true;
    // bursts
    for (let i = 0; i < BN; i++) {
      if (bl[i] <= 0) continue;
      bl[i] -= dt * 0.9;
      bv[i * 3 + 1] -= dt * 1.5;
      bp[i * 3] += bv[i * 3] * dt; bp[i * 3 + 1] += bv[i * 3 + 1] * dt; bp[i * 3 + 2] += bv[i * 3 + 2] * dt;
      const a = Math.max(0, bl[i]); bc.set([bcol[i * 3] * a, bcol[i * 3 + 1] * a, bcol[i * 3 + 2] * a], i * 3);
      if (bl[i] <= 0) bp[i * 3 + 1] = -9999;
    }
    burstG.attributes.position.needsUpdate = burstG.attributes.color.needsUpdate = true;

    // warp
    warp += (warpTarget - warp) * Math.min(1, dt * 2.5);
    warpM.opacity = Math.min(1, warp * 1.2);
    if (warp > 0.01) {
      for (let i = 0; i < WN; i++) {
        const s = wseed[i]; s.z += dt * (40 + warp * 420);
        if (s.z > 0) s.z = -200;
        const len = s.l * (1 + warp * 14);
        wp.set([s.x, s.y, s.z, s.x, s.y, s.z - len], i * 6);
      }
      warpG.attributes.position.needsUpdate = true;
    }
    bloom.strength = 0.8 + warp * 0.9;

    // camera
    const par = cam.parallax;
    tmp2.set(pointer.sx * 3 * par, pointer.sy * 1.6 * par, 0);
    camera.position.copy(cam.pos).add(tmp2);
    if (shakeAmt > 0.001) { camera.position.x += (Math.random() - 0.5) * shakeAmt; camera.position.y += (Math.random() - 0.5) * shakeAmt; shakeAmt *= Math.pow(0.02, dt); }
    camera.lookAt(cam.look);
    const f = cam.fov + warp * 18;
    if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
    composer.render(dt);
  }

  // ── helpers ──
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const api = {
    THREE, scene, camera, renderer, ship, shipCtl, planets, constellation, cam, pointer, glowTex, time: () => time,
    onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); },
    tween, pose, ease,
    setWarp(v) { warpTarget = v; },
    shake(a = 0.8) { shakeAmt = Math.max(shakeAmt, a); },
    setThrottle(n) { throttle = n; },
    set maxDt(v) { maxDt = v; }, // debug/testing only
    burst(pos, color = '#ffb347', n = 80, speed = 8) {
      const c = new THREE.Color(color);
      for (let k = 0; k < n; k++) {
        const i = bi++ % BN;
        const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.3 + Math.random()));
        bp.set([pos.x, pos.y, pos.z], i * 3); bv.set([v.x, v.y, v.z], i * 3); bl[i] = 0.6 + Math.random() * 0.6;
        bcol.set([c.r * 1.6, c.g * 1.6, c.b * 1.6], i * 3);
      }
    },
    pick(x, y, objects) { ndc.set(x, y); raycaster.setFromCamera(ndc, camera); return raycaster.intersectObjects(objects, true)[0] || null; },
    project(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, visible: p.z < 1 && p.z > -1 }; },
    textSprite,
    start() { requestAnimationFrame(loop); },
    compile() { renderer.compile(scene, camera); },
  };
  return api;
}

export function radialTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.45)')); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Text sprite. lines: [{t, f (css font), c (color)}]; opts: {bg, border, glow, pad, h}
export function textSprite(lines, { bg = null, border = null, glow = null, pad = 28, h = null, w = null } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const sizes = lines.map(l => { g.font = l.f; const m = g.measureText(l.t); return { w: m.width, h: parseInt(l.f.match(/(\d+)px/)[1], 10) * 1.25 }; });
  const W = Math.ceil(w || Math.max(...sizes.map(s => s.w)) + pad * 2), H = Math.ceil(h || sizes.reduce((a, s) => a + s.h, 0) + pad * 1.4);
  c.width = W; c.height = H;
  if (bg) {
    g.fillStyle = bg; roundRect(g, 4, 4, W - 8, H - 8, 22); g.fill();
    if (border) { g.strokeStyle = border; g.lineWidth = 4; g.stroke(); }
  }
  let y = (H - sizes.reduce((a, s) => a + s.h, 0)) / 2;
  lines.forEach((l, i) => {
    g.font = l.f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.c || '#fff';
    if (glow) { g.shadowColor = glow; g.shadowBlur = 18; }
    g.fillText(l.t, W / 2, y + sizes[i].h / 2); g.shadowBlur = 0; y += sizes[i].h;
  });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(W / 100, H / 100, 1);
  s.userData.canvas = c;
  return s;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
