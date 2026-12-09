// Voice Lab centrepiece: a ball of hand-spun wool (Gaddi shepherds spin their own yarn)
// whose strands swell and shimmer with your voice. Low frequencies push the core,
// high frequencies ruffle the outer strands.
import * as THREE from 'three';

export function createOrb(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // inner felt core with displaced vertices
  const coreG = new THREE.IcosahedronGeometry(1.7, 5);
  const base = coreG.attributes.position.array.slice();
  const core = new THREE.Mesh(coreG, new THREE.MeshStandardMaterial({ color: '#c4572e', roughness: 0.9, flatShading: true, emissive: '#5a1d0c', emissiveIntensity: 0.4 }));
  scene.add(core);

  // yarn strands: tilted great circles
  const strands = new THREE.Group();
  const palette = ['#f3ece0', '#e8a33d', '#c4572e', '#2f5d46', '#efe3cf', '#5b4a8a'];
  for (let i = 0; i < 46; i++) {
    const pts = [];
    const r = 1.85 + Math.random() * 0.35;
    for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 3) * 0.05)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.035 + Math.random() * 0.02, 5, true),
      new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.8 }));
    tube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    tube.userData = { band: i % 4, rs: (Math.random() - 0.5) * 0.4 };
    strands.add(tube);
  }
  scene.add(strands);

  // spindle (takli) through the ball
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 8), new THREE.MeshStandardMaterial({ color: '#7a4a2c', roughness: 0.6 }));
  spindle.rotation.z = 0.5;
  scene.add(spindle);

  scene.add(new THREE.HemisphereLight('#fff3e0', '#40261a', 1.6));
  const key = new THREE.PointLight('#ffcf8a', 40, 30); key.position.set(4, 4, 6); scene.add(key);
  const rim = new THREE.PointLight('#8aa8ff', 20, 30); rim.position.set(-5, -2, -3); scene.add(rim);

  let levels = null, alive = true, t = 0, energy = 0;
  function resize() {
    const w = container.clientWidth, h = container.clientHeight || w;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  const pos = coreG.attributes.position;
  function frame() {
    if (!alive) return;
    t += 0.016;
    const L = levels && levels();
    const rms = L ? L.rms : 0, b = L ? L.bands : [0, 0, 0, 0];
    energy += (Math.min(1, rms * 4) - energy) * 0.2;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
      const n = Math.sin(x * 3 + t * 2) * Math.cos(y * 3 - t) * Math.sin(z * 3 + t * 1.3);
      const k = 1 + n * (0.04 + b[0] * 0.5 + energy * 0.25);
      pos.setXYZ(i, x * k, y * k, z * k);
    }
    pos.needsUpdate = true; coreG.computeVertexNormals();
    core.material.emissiveIntensity = 0.3 + energy * 2;
    strands.children.forEach(s => {
      const u = s.userData;
      s.rotation.y += 0.002 + u.rs * 0.01 + b[u.band] * 0.05;
      s.scale.setScalar(1 + b[u.band] * 0.45 + energy * 0.12);
    });
    strands.rotation.y += 0.003; spindle.rotation.y += 0.05 + energy * 0.3;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
  return {
    setSource(fn) { levels = fn; },
    destroy() { alive = false; ro.disconnect(); renderer.dispose(); renderer.domElement.remove(); },
  };
}
