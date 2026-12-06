// SYSTEM CLIP10 — tracking camera + physics fix clip (train / bus / shop).
// Base factory + world reused from train-tires-demo10 (V12 variety system).
// Train Tires — 10s DEMO10: character-variety + emotion/beat-match upgrade
// (Timeless moments / Ricks Clips format). One design language, many
// identities: parametric egg-head factory (old+fat boss with glasses and
// wrinkles, distinct angry passengers), stronger emotions, and motion
// accents landing on the narration's word frames.
// Inked 3D world (three.js) + flat 2D canvas characters as unlit billboards.
// Deterministic: window.renderFrame(f) renders frame f of 0..299 (30 fps).
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 300;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.34; // V6: gentle contrast/warmth lift

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc3e8);

// warm golden daylight: strong warm key from upper right, warm bounce, cool kiss
const hemi = new THREE.HemisphereLight(0xffeec9, 0x9a7040, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffbe78, 3.05); // V7: a touch more key for deeper contrast
sun.position.set(5, 8, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -3;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xbfd6ff, 0.32);
fill.position.set(-5, 3, 6); scene.add(fill);
const bounce = new THREE.DirectionalLight(0xff9a3c, 0.55);
bounce.position.set(2, 1.2, 7); scene.add(bounce);

// tiny procedural environment so metals actually read as metal (warm sky / cool side)
{
  const env = new THREE.Scene();
  const mk = (c, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  mk(0xfff1cf, 30, 30, 0, 12, 0, 0, Math.PI / 2);   // warm bright sky above
  mk(0xffb35c, 30, 12, 14, 4, 0, -Math.PI / 2);     // golden wall, key side
  mk(0x7fa8d8, 30, 12, -14, 4, 0, Math.PI / 2);     // cool wall, fill side
  mk(0xd8b083, 30, 30, 0, 4, 14);                   // warm front
  mk(0x8a6a48, 30, 30, 0, -6, 0, 0, -Math.PI / 2);  // ground bounce
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.04).texture;
}

const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
scene.add(camera);
scene.fog = new THREE.FogExp2(0x0c1728, 0); // V10: density stays 0 except in S6 (raised in update)
let skyMesh = null, gradeMat = null, signalGroup = null, moonMesh = null, grainMesh = null;
const bldgs = [];

// ---------- helpers ----------
const INK = 0x241726;
function noiseTex(base, fleck, n = 2600, size = 512, patches = 0) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  // V6: soft large tonal patches first (worn dark patches + sun-bleached
  // spots) so the ground has broad variation under the fine speckle
  for (let i = 0; i < patches; i++) {
    const px = Math.random() * size, py = Math.random() * size, pr = 42 + Math.random() * 95;
    const pg = g.createRadialGradient(px, py, 4, px, py, pr);
    if (Math.random() > 0.45) { pg.addColorStop(0, 'rgba(70,45,20,0.17)'); pg.addColorStop(1, 'rgba(70,45,20,0)'); }
    else { pg.addColorStop(0, 'rgba(255,240,200,0.11)'); pg.addColorStop(1, 'rgba(255,240,200,0)'); }
    g.fillStyle = pg; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < n; i++) {
    g.fillStyle = fleck[Math.floor(Math.random() * fleck.length)];
    g.globalAlpha = 0.12 + Math.random() * 0.22;
    const r = 1 + Math.random() * 3.2;
    g.beginPath(); g.arc(Math.random() * size, Math.random() * size, r, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function inkEdges(mesh, color = INK, opacity = 0.55) {
  const e = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  mesh.add(e); return e;
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const seg = (f, a, b) => ease((f - a) / (b - a)); // eased 0..1 over frames a..b
// snap pulse: fast attack (4f), then hold — the format's pose language
function snapPulse(f, times) {
  let v = 0;
  for (const t0 of times) { if (f >= t0) v = Math.max(v, f - t0 < 4 ? (f - t0) / 4 : 1); }
  return v;
}

// ---------- world ----------
// sky backdrop: soft gradient + distant rooftops silhouette
{
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#7fb2e8'); gr.addColorStop(0.55, '#cfe3f7'); gr.addColorStop(1, '#f7e3b0');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,244,200,0.9)';
  g.beginPath(); g.arc(830, 88, 46, 0, 7); g.fill();
  // V8: 2-3 simple flat clouds (soft white ellipse clusters)
  g.fillStyle = 'rgba(255,255,255,0.85)';
  const cloud = (cx, cy, s) => { for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 19], [-25, 5, 18], [8, -9, 17]]) { g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, r * s, r * 0.55 * s, 0, 0, 7); g.fill(); } };
  cloud(180, 92, 1.15); cloud(520, 60, 0.85); cloud(700, 150, 0.7);
  g.fillStyle = '#8d9bb5';
  for (let i = 0; i < 9; i++) { const x = i * 120 - 20, h = 60 + (i % 3) * 34; g.fillRect(x, 512 - h - 120, 92, h + 120); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(46, 23), new THREE.MeshBasicMaterial({ map: t }));
  sky.position.set(0, 8.5, -9); scene.add(sky); skyMesh = sky;
}
{ // V8: moon + halo glow for the night shots (S5/S6), hidden by day
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const mg = x.createRadialGradient(128, 128, 30, 128, 128, 126);
  mg.addColorStop(0, 'rgba(210,226,255,0.55)'); mg.addColorStop(0.35, 'rgba(190,210,250,0.18)'); mg.addColorStop(1, 'rgba(190,210,250,0)');
  x.fillStyle = mg; x.fillRect(0, 0, 256, 256);
  x.beginPath(); x.arc(128, 128, 34, 0, 7); x.fillStyle = '#e8eefc'; x.fill();
  x.fillStyle = 'rgba(170,185,215,0.5)';
  x.beginPath(); x.arc(116, 118, 7, 0, 7); x.fill();
  x.beginPath(); x.arc(140, 140, 5, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  moonMesh.position.set(5.6, 6.4, -8.6); moonMesh.visible = false; scene.add(moonMesh);
}
{ // V8: distant building silhouettes whose tops peek above the train roof (day depth)
  const bCv = document.createElement('canvas'); bCv.width = 128; bCv.height = 256;
  const bx2 = bCv.getContext('2d');
  bx2.fillStyle = '#7787a3'; bx2.fillRect(0, 0, 128, 256);
  bx2.fillStyle = 'rgba(255,240,190,0.75)';
  for (let r = 0; r < 7; r++) for (let ci = 0; ci < 3; ci++) if ((r * 3 + ci) % 3 !== 1) bx2.fillRect(16 + ci * 36, 22 + r * 32, 18, 14);
  const bT = new THREE.CanvasTexture(bCv); bT.colorSpace = THREE.SRGBColorSpace;
  const bMat = new THREE.MeshBasicMaterial({ map: bT });
  const b1 = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5.6), bMat); b1.position.set(3.9, 2.8, -4); scene.add(b1); bldgs.push(b1);
  const b2 = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 6.4), bMat); b2.position.set(-0.9, 3.2, -5.5); scene.add(b2); bldgs.push(b2);
}
// ground: sand platform (front) + gravel bed (under train)
{
  const sandT = noiseTex('#d9ab5e', ['#b8894a', '#eec87e', '#9c743c', '#8a5f2c', '#f4dc9a'], 7800, 512, 16); sandT.repeat.set(6, 3);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(34, 9), new THREE.MeshStandardMaterial({ map: sandT, bumpMap: sandT, bumpScale: 0.6, roughness: 1, envMapIntensity: 0.12 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 5.4); sand.receiveShadow = true; scene.add(sand);
  const gravT = noiseTex('#6e5a49', ['#54432f', '#8d7860', '#3e3226', '#a08b6d', '#2e241a'], 10200, 512, 12); gravT.repeat.set(10, 2);
  const grav = new THREE.Mesh(new THREE.PlaneGeometry(34, 2.6), new THREE.MeshStandardMaterial({ map: gravT, bumpMap: gravT, bumpScale: 0.9, roughness: 1, envMapIntensity: 0.1 }));
  grav.rotation.x = -Math.PI / 2; grav.position.set(0, 0.01, 0.35); grav.receiveShadow = true; scene.add(grav);
  // scattered gravel stones on the track bed (real geometry, catches the key light)
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x7d6a54, roughness: 1, envMapIntensity: 0.1 });
  const stoneM2 = new THREE.MeshStandardMaterial({ color: 0x55452f, roughness: 1, envMapIntensity: 0.1 });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 130; i++) {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.02 + rnd() * 0.035), rnd() > 0.5 ? stoneM : stoneM2);
    s.position.set(-11 + rnd() * 22, 0.03, -0.55 + rnd() * 1.8);
    s.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); s.receiveShadow = true; scene.add(s);
  }
  // V8: darker ballast stones scattered between the rails
  const stoneM3 = new THREE.MeshStandardMaterial({ color: 0x38302a, roughness: 1, envMapIntensity: 0.08 });
  for (let i = 0; i < 46; i++) {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.02 + rnd() * 0.03), stoneM3);
    s.position.set(-10 + rnd() * 20, 0.025, 0.08 + rnd() * 0.55);
    s.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); s.receiveShadow = true; scene.add(s);
  }
  // sleepers + rails (track runs along X, train front face at z ~ 0.62)
  // V8: sleepers carry a wood-grain canvas texture (long dark grain streaks)
  const slpM = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#4a3826'; x.fillRect(0, 0, 256, 128);
    let sd = 13; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) {
      x.strokeStyle = rn() > 0.5 ? 'rgba(24,14,6,0.5)' : 'rgba(122,90,54,0.45)';
      x.lineWidth = 1 + rn() * 2.2;
      const gy = rn() * 128; x.beginPath(); x.moveTo(0, gy);
      x.bezierCurveTo(80, gy + (rn() * 8 - 4), 170, gy + (rn() * 8 - 4), 256, gy + (rn() * 6 - 3)); x.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  })();
  for (let x = -9; x <= 9; x += 0.72) box(0.34, 0.07, 1.7, slpM, x, 0.035, 0.35);
  const railM = new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.3, roughness: 0.4 });
  box(19, 0.09, 0.07, railM, 0, 0.1, 0.02); box(19, 0.09, 0.07, railM, 0, 0.1, 0.68);
}

// ---------- train ----------
const train = new THREE.Group(); scene.add(train);
const FACE_Z = 0.62; // front face plane of the train side
{
  // red lower panel: warm vertical gradient + diagonal sun sweep + rivets + seams
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  const g = cv.getContext('2d');
  const vg = g.createLinearGradient(0, 0, 0, 256);
  // POLISH R2: deepened toward #b01e24 and below — richer, less bright/flat
  vg.addColorStop(0, '#bc2b21'); vg.addColorStop(0.45, '#a51820'); vg.addColorStop(1, '#660c12');
  g.fillStyle = vg; g.fillRect(0, 0, 1024, 256);
  const sweep = g.createLinearGradient(0, 256, 1024, 0);
  sweep.addColorStop(0, 'rgba(60,0,10,0.20)'); sweep.addColorStop(0.55, 'rgba(255,170,80,0)'); sweep.addColorStop(1, 'rgba(255,190,90,0.28)');
  g.fillStyle = sweep; g.fillRect(0, 0, 1024, 256);
  // V7 GLOSS: a STRONG diagonal light band sweeping the polished paint —
  // wide soft wash + a brighter narrow core, clearly visible across the red
  const gloss = g.createLinearGradient(0, 256, 1024, 0);
  gloss.addColorStop(0, 'rgba(255,226,182,0)'); gloss.addColorStop(0.34, 'rgba(255,226,182,0)');
  gloss.addColorStop(0.52, 'rgba(255,226,182,0.34)'); gloss.addColorStop(0.68, 'rgba(255,226,182,0)');
  gloss.addColorStop(1, 'rgba(255,226,182,0)');
  g.fillStyle = gloss; g.fillRect(0, 0, 1024, 256);
  const glossCore = g.createLinearGradient(0, 256, 1024, 0);
  glossCore.addColorStop(0, 'rgba(255,240,214,0)'); glossCore.addColorStop(0.47, 'rgba(255,240,214,0)');
  glossCore.addColorStop(0.55, 'rgba(255,240,214,0.30)'); glossCore.addColorStop(0.62, 'rgba(255,240,214,0)');
  glossCore.addColorStop(1, 'rgba(255,240,214,0)');
  g.fillStyle = glossCore; g.fillRect(0, 0, 1024, 256);
  // soft shading pass: V7 — deeper soft shadow pooling along the bottom
  const soft = g.createLinearGradient(0, 0, 0, 256);
  soft.addColorStop(0, 'rgba(255,200,140,0.17)'); soft.addColorStop(0.35, 'rgba(0,0,0,0)');
  soft.addColorStop(0.72, 'rgba(20,0,4,0.30)'); soft.addColorStop(1, 'rgba(12,0,3,0.56)');
  g.fillStyle = soft; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = 'rgba(255,215,150,0.35)'; g.fillRect(0, 0, 1024, 7); // top edge catch-light
  for (let x = 24; x < 1024; x += 48) for (const y of [42, 214]) { // rivets: dark seat + warm glint + V7 white-hot specular dot
    g.fillStyle = 'rgba(70,2,12,0.8)'; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,205,140,0.95)'; g.beginPath(); g.arc(x - 1.4, y - 1.6, 2.2, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,252,244,1)'; g.beginPath(); g.arc(x - 2.0, y - 2.2, 1.05, 0, 7); g.fill();
  }
  for (let x = 0; x <= 1024; x += 128) { // panel seams: V7 — crisp 1px dark line + bright catch line beside it
    g.strokeStyle = 'rgba(30,4,10,0.78)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    g.strokeStyle = 'rgba(255,190,130,0.34)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 2.5, 0); g.lineTo(x + 2.5, 256); g.stroke();
  }
  const redT = new THREE.CanvasTexture(cv); redT.colorSpace = THREE.SRGBColorSpace;
  const red = new THREE.Mesh(new THREE.BoxGeometry(15, 1.5, 1.1), new THREE.MeshStandardMaterial({ map: redT, roughness: 0.46, metalness: 0.08, envMapIntensity: 0.3 }));
  red.position.set(0, 1.32, 0); red.castShadow = true; train.add(red); inkEdges(red);
  // cream upper band: soft gradient so it shades instead of sitting flat
  const cv2 = document.createElement('canvas'); cv2.width = 1024; cv2.height = 256;
  const g2 = cv2.getContext('2d');
  const cg = g2.createLinearGradient(0, 0, 0, 256);
  cg.addColorStop(0, '#f4e7ba'); cg.addColorStop(0.6, '#e8d9a0'); cg.addColorStop(1, '#cbb37e');
  g2.fillStyle = cg; g2.fillRect(0, 0, 1024, 256);
  const cg2 = g2.createLinearGradient(0, 256, 1024, 0);
  cg2.addColorStop(0, 'rgba(120,80,30,0.16)'); cg2.addColorStop(1, 'rgba(255,190,90,0.20)');
  g2.fillStyle = cg2; g2.fillRect(0, 0, 1024, 256);
  g2.strokeStyle = 'rgba(90,64,32,0.4)'; g2.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 128) { g2.beginPath(); g2.moveTo(x, 0); g2.lineTo(x, 256); g2.stroke(); }
  const creamT = new THREE.CanvasTexture(cv2); creamT.colorSpace = THREE.SRGBColorSpace;
  const cream = new THREE.Mesh(new THREE.BoxGeometry(15, 1.25, 1.1), new THREE.MeshStandardMaterial({ map: creamT, roughness: 0.55, envMapIntensity: 0.35 }));
  cream.position.set(0, 2.7, 0); cream.castShadow = true; cream.receiveShadow = true; train.add(cream); inkEdges(cream);
  const goldM = new THREE.MeshStandardMaterial({ color: 0xeaa91c, roughness: 0.28, metalness: 0.65, emissive: 0x533d00, emissiveIntensity: 0.35, envMapIntensity: 1.0 });
  box(15, 0.09, 1.14, goldM, 0, 2.03, 0, train);
  const roofM = new THREE.MeshStandardMaterial({ color: 0x5a4a52, roughness: 0.8 });
  box(14.6, 0.22, 0.95, roofM, 0, 3.44, 0, train);
  const underM = new THREE.MeshStandardMaterial({ color: 0x2c222b, roughness: 0.9 });
  box(14.6, 0.34, 0.9, underM, 0, 0.4, 0, train);
  // windows on the cream band: REAL frames — BROWN frame boxes with DARK
  // GLASS (blue-grey gradient + diagonal sky-reflection streaks), as in
  // reference frame_0010; one variant is an open/dark window.
  const winFrameM = new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.65, envMapIntensity: 0.3 });
  function windowTex(variant) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 96;
    const x2 = c.getContext('2d');
    const wg = x2.createLinearGradient(0, 0, 0, 96);
    if (variant === 2) { wg.addColorStop(0, '#23272e'); wg.addColorStop(1, '#101216'); } // open, dark inside
    else { wg.addColorStop(0, '#46586a'); wg.addColorStop(0.5, '#2e3b49'); wg.addColorStop(1, '#1e2732'); } // POLISH R2: darker, richer glass (less pale blue)
    x2.fillStyle = wg; x2.fillRect(0, 0, 128, 96);
    if (variant !== 2) { // diagonal reflection streaks on the glass
      x2.save(); x2.beginPath(); x2.rect(0, 0, 128, 96); x2.clip();
      x2.translate(64, 48); x2.rotate(-0.5);
      // V6: brighter glass reflection — one strong sweep + a thin hot streak
      x2.fillStyle = 'rgba(215,232,248,0.40)'; x2.fillRect(-90, -52, 52, 130);
      x2.fillStyle = 'rgba(240,248,255,0.38)'; x2.fillRect(-34, -52, 9, 130);
      x2.fillStyle = 'rgba(215,232,248,0.20)'; x2.fillRect(-30, -52, 20, 130);
      x2.fillStyle = 'rgba(255,244,205,0.10)'; x2.fillRect(28, -52, 60, 130);
      x2.restore();
      if (variant === 1) { // faint passenger silhouette behind the glass
        x2.fillStyle = 'rgba(16,18,24,0.55)';
        x2.beginPath(); x2.arc(64, 54, 16, 0, 7); x2.fill();
        x2.beginPath(); x2.ellipse(64, 96, 29, 21, 0, 0, 7); x2.fill();
      }
    }
    x2.strokeStyle = 'rgba(46,29,14,0.85)'; x2.lineWidth = 6; // brown mullions
    x2.beginPath(); x2.moveTo(64, 0); x2.lineTo(64, 96); x2.moveTo(0, 48); x2.lineTo(128, 48); x2.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const winTex = [windowTex(0), windowTex(1), windowTex(2), windowTex(1), windowTex(0)];
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6;
    box(1.06, 0.78, 0.04, winFrameM, x, 2.78, FACE_Z - 0.02, train);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.64),
      new THREE.MeshBasicMaterial({ map: winTex[i % winTex.length] }));
    glass.position.set(x, 2.78, FACE_Z + 0.005); train.add(glass);
  }
  // door near the hero hub, with its own lit window
  box(0.95, 1.95, 0.04, winFrameM, 2.6, 1.85, FACE_Z - 0.02, train);
  box(0.8, 1.8, 0.05, new THREE.MeshStandardMaterial({ color: 0x9c0d22, roughness: 0.5, envMapIntensity: 0.4 }), 2.6, 1.85, FACE_Z - 0.01, train);
  const dGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.6), new THREE.MeshBasicMaterial({ map: winTex[1] }));
  dGlass.position.set(2.6, 2.28, FACE_Z + 0.03); train.add(dGlass);
}
// train's own wheels (disc + red/white hub), hero hub left empty at x = 0.28
const HUB_X = 0.28, HUB_Y = 0.52;
function trainWheel(x) {
  // reference pattern (frame_0004/0010): BLACK wheel, WHITE-WALL ring,
  // cream hub carrying a circle of RED DOTS
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 28),
    new THREE.MeshStandardMaterial({ color: 0x1c1a1e, roughness: 0.55, metalness: 0.4 }));
  disc.rotation.x = Math.PI / 2; grp.add(disc);
  const wall = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.05, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: 0.55, envMapIntensity: 0.4 }));
  wall.position.z = 0.045; grp.add(wall);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.13, 22),
    new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: 0.45 }));
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.02; grp.add(hub);
  const dotM = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4 });
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), dotM);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.09); grp.add(dot);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0x2e2a30, roughness: 0.45 }));
  cap.rotation.x = Math.PI / 2; cap.position.z = 0.02; grp.add(cap);
  grp.position.set(x, HUB_Y, 0.42); train.add(grp); return grp;
}
trainWheel(-3.4); trainWheel(-2.2); trainWheel(2.1); trainWheel(3.3);
{ // hero axle stub
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x8f959e, metalness: 0.8, roughness: 0.35 }));
  ax.rotation.x = Math.PI / 2; ax.position.set(HUB_X, HUB_Y, 0.5); train.add(ax);
  const bogie = box(1.5, 0.3, 0.5, new THREE.MeshStandardMaterial({ color: 0x241d24, roughness: 0.9 }), HUB_X, 0.32, 0.3, train);
  bogie.castShadow = false;
}

// ---------- props: steel wheel + rubber tire ----------
function steelWheel() {
  // Real flanged train wheel: lathed profile (flange, tread, dished face),
  // deep tapered spokes in a shadowed dish, protruding bolted hub.
  const grp = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xaebac9, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2, side: THREE.DoubleSide });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x454b54, metalness: 0.85, roughness: 0.48, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const pts = [];
  pts.push(new THREE.Vector2(0.0, -0.10));
  pts.push(new THREE.Vector2(0.13, -0.10));
  pts.push(new THREE.Vector2(0.13, -0.02));
  pts.push(new THREE.Vector2(0.265, -0.055)); // dish recess pulled in: THICK silver rim band
  pts.push(new THREE.Vector2(0.35, 0.085));   // rim front lip
  pts.push(new THREE.Vector2(0.475, 0.075));  // tread outer
  pts.push(new THREE.Vector2(0.485, 0.01));
  pts.push(new THREE.Vector2(0.52, -0.055));  // flange tip (back)
  pts.push(new THREE.Vector2(0.52, -0.10));
  pts.push(new THREE.Vector2(0.0, -0.10));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 44), steel);
  body.rotation.x = Math.PI / 2; grp.add(body);
  // bright turned edge on the tread — the reference's signature rim highlight
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.014, 8, 44),
    new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 0.9, roughness: 0.18, envMapIntensity: 1.5 }));
  edge.position.z = 0.045; grp.add(edge);
  // V7 METAL: a BIGGER, BRIGHTER specular ARC riding the upper-right rim
  // (polished metal catching the key light) + a thin white-hot core arc +
  // a dark shade arc low-left, so the rim reads round and metallic
  const arcHi = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.028, 8, 44, 2.15),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1.0, roughness: 0.06, envMapIntensity: 3.2 }));
  arcHi.position.z = 0.045; arcHi.rotation.z = -0.35; grp.add(arcHi);
  const arcHot = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.011, 8, 44, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1.0, roughness: 0.03, envMapIntensity: 4.0, emissive: 0x888888, emissiveIntensity: 0.35 }));
  arcHot.position.z = 0.052; arcHot.rotation.z = 0.15; grp.add(arcHot);
  const arcLo = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.019, 8, 44, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x333a44, metalness: 0.9, roughness: 0.5, envMapIntensity: 0.6 }));
  arcLo.position.z = 0.045; arcLo.rotation.z = -0.2 + Math.PI; grp.add(arcLo);
  // spokes: POLISH R2 — THINNER and LIGHTER steel (was a chunky dark star),
  // set into the dish; the thick shiny rim band stays as the signature.
  // V7 TWO-TONE: a slim bright edge cylinder rides the sun side of every
  // spoke, so each spoke reads as a lit metal bar, not a flat stick.
  const steelSpoke = new THREE.MeshStandardMaterial({ color: 0x939fae, metalness: 0.85, roughness: 0.42, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const spokeEdge = new THREE.MeshStandardMaterial({ color: 0xe2e9f2, metalness: 0.95, roughness: 0.2, envMapIntensity: 1.8, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.040, 0.28, 6), steelSpoke);
    sp.position.set(Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0.0);
    sp.rotation.z = a - Math.PI / 2; grp.add(sp);
    const tx = -Math.sin(a), ty = Math.cos(a); // tangential (sun-side) direction
    const se = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.27, 5), spokeEdge);
    se.position.set(Math.cos(a) * 0.205 + tx * 0.020, Math.sin(a) * 0.205 + ty * 0.020, 0.016);
    se.rotation.z = a - Math.PI / 2; grp.add(se);
  }
  // V8: GHOST SPOKES for roll motion-blur — two faint spoke sets at ±10°,
  // hidden unless the wheel is rolling (update() toggles userData.ghosts)
  const ghostM = new THREE.MeshStandardMaterial({ color: 0xc7d2de, metalness: 0.85, roughness: 0.4, envMapIntensity: 0.8, transparent: true, opacity: 0.32, side: THREE.DoubleSide });
  const ghosts = new THREE.Group();
  for (const off of [-0.175, 0.175]) for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + off;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.040, 0.28, 6), ghostM);
    sp.position.set(Math.cos(a) * 0.205, Math.sin(a) * 0.205, -0.01);
    sp.rotation.z = a - Math.PI / 2; ghosts.add(sp);
  }
  ghosts.visible = false; grp.add(ghosts); grp.userData.ghosts = ghosts;
  // V6: dish gets a radial metal grade (canvas texture) — lit hub ring,
  // dark mid-dish, brightening toward the rim — instead of one flat grey.
  // V7: a diagonal REFLECTED LIGHT BAND is swept across the dish face.
  const dishCv = document.createElement('canvas'); dishCv.width = dishCv.height = 128;
  const dg = dishCv.getContext('2d');
  const drg = dg.createRadialGradient(64, 64, 4, 64, 64, 64);
  drg.addColorStop(0, '#79828e'); drg.addColorStop(0.4, '#33373d');
  drg.addColorStop(0.78, '#59626d'); drg.addColorStop(1, '#98a4b4');
  dg.fillStyle = drg; dg.fillRect(0, 0, 128, 128);
  dg.save();
  dg.beginPath(); dg.arc(64, 64, 64, 0, 7); dg.clip();
  dg.translate(64, 64); dg.rotate(-0.6);
  const band = dg.createLinearGradient(-70, 0, 70, 0);
  band.addColorStop(0, 'rgba(235,242,250,0)'); band.addColorStop(0.42, 'rgba(235,242,250,0.26)');
  band.addColorStop(0.55, 'rgba(255,255,255,0.34)'); band.addColorStop(0.68, 'rgba(235,242,250,0)');
  band.addColorStop(1, 'rgba(235,242,250,0)');
  dg.fillStyle = band; dg.fillRect(-70, -70, 140, 140);
  dg.restore();
  const dishTex = new THREE.CanvasTexture(dishCv); dishTex.colorSpace = THREE.SRGBColorSpace;
  const dishShadow = new THREE.Mesh(new THREE.CircleGeometry(0.30, 32),
    new THREE.MeshStandardMaterial({ map: dishTex, metalness: 0.85, roughness: 0.34, envMapIntensity: 1.0 }));
  dishShadow.position.z = -0.048; grp.add(dishShadow);
  // hub: SMALLER protruding boss + bolt circle + cap glint
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.10, 0.16, 22), steel);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.03; grp.add(hub);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 8), steelDark);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0.105); grp.add(bolt);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: 0xf4f6f9, metalness: 0.9, roughness: 0.15, envMapIntensity: 1.6 }));
  cap.rotation.x = Math.PI / 2; cap.position.z = 0.11; grp.add(cap);
  grp.traverse(o => { o.castShadow = true; });
  return grp;
}
function rubberTire() {
  const grp = new THREE.Group();
  const tread = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.135, 14, 40),
    new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.95, envMapIntensity: 0.25 }));
  grp.add(tread);
  // (reference tire reads smooth at this scale — no tread blocks, just the
  // moulded sidewall ring below)
  // sidewall ring detail
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0x35353b, roughness: 0.9 }));
  sw.position.z = 0.115; grp.add(sw);
  const wall = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.05, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: 0.7 }));
  wall.position.z = 0.1; grp.add(wall);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 22),
    new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4 }));
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.08; grp.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: 0.4 }));
  cap.rotation.x = Math.PI / 2; cap.position.z = 0.08; grp.add(cap);
  grp.traverse(o => { o.castShadow = true; });
  return grp;
}
const wheel = steelWheel(); scene.add(wheel);
const tire = rubberTire(); scene.add(tire);
// ---------- characters (flat 2D canvas cards, unlit, pure-white faces) ----------
function makeChar(draw) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.875), mat);
  mesh.userData = { cv, tex, draw };
  scene.add(mesh); return mesh;
}
function limb(g, x1, y1, x2, y2, x3, y3, wdt, col) {
  g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x3, y3, wdt * 0.66, 0, 7); g.fill();
}
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
const INK_HEX = '#241726';
// HEAD (V11 RESHAPE): a true symmetric EGG, not a rounded box — the old
// outline (291 wide x 203 tall, near-straight sides, broad flat chin)
// read as a "dabba". New outline: width 239 x height 258 (w:h = 1:1.08),
// widest at the CHEEK line (~62% down, y=204), crown clearly narrower,
// chin a narrow rounded point. Both sides are continuous bezier curves
// through the widest point — no straight verticals, no flat bottom.
// Canvas span: head y 44..302. Features keep their absolute positions
// (eyes y208 sit right on the cheek line, as in the reference).
function headPath(g) {
  g.beginPath();
  g.moveTo(256, 44);                                        // crown top
  g.bezierCurveTo(314, 46, 368, 124, 375.5, 204);           // right crown -> cheek (widest)
  g.bezierCurveTo(371, 256, 316, 299, 256, 302);            // right cheek -> narrow chin
  g.bezierCurveTo(196, 299, 141, 256, 136.5, 204);          // chin -> left cheek
  g.bezierCurveTo(144, 124, 198, 46, 256, 44);              // left cheek -> crown
  g.closePath();
}
function drawEye(g, ex, o) {
  const ey = 208;
  if (o.blink) {
    g.strokeStyle = INK_HEX; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 16, ey + 2); g.lineTo(ex + 16, ey + 2); g.stroke();
    return;
  }
  // TALL narrow oval (height ~1.6x width), thin outline, NO lashes/flicks
  g.beginPath(); g.ellipse(ex, ey, 15, 24, 0, 0, 7);
  g.fillStyle = '#ffffff'; g.fill();
  g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
  // V9: EYE-SOCKET shade — a very soft warm shade pooling in the upper
  // eye under the lid line, so the eye sits IN the head, not on it
  g.save();
  g.beginPath(); g.ellipse(ex, ey, 14, 23, 0, 0, 7); g.clip();
  const esg = g.createLinearGradient(0, ey - 24, 0, ey + 8);
  esg.addColorStop(0, 'rgba(148,102,58,0.26)'); esg.addColorStop(1, 'rgba(148,102,58,0)');
  g.fillStyle = esg; g.fillRect(ex - 15, ey - 24, 30, 34);
  g.restore();
  // pupil: black tall oval, follows the gaze (look = x, lookY = y; -y = up)
  const px = ex + (o.look || 0) * 6, py = ey + 3 + (o.lookY || 0) * 9;
  g.beginPath(); g.ellipse(px, py, 7.5, 13, 0, 0, 7); g.fillStyle = INK_HEX; g.fill();
  g.beginPath(); g.arc(px + 2.5, py - 5, 2.6, 0, 7); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.arc(px - 3, py + 4.5, 1.4, 0, 7); g.fill(); // V8: smaller secondary shine
  // V8: soft lower-lid line under the oval
  g.strokeStyle = 'rgba(36,23,38,0.5)'; g.lineWidth = 3.5; g.lineCap = 'round';
  g.beginPath(); g.ellipse(ex, ey, 13.5, 22.5, 0, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
  // HEAVY upper lid: face-white cover + thick lid line hugging the oval top
  // (stays inside the oval's width — no corner flicks)
  const lid = o.lid == null ? 0.25 : o.lid;         // 0 = wide open, 0.55 = deadpan
  const lidY = ey - 22 + lid * 26;
  g.fillStyle = '#fdfbf7';
  g.fillRect(ex - 17, ey - 32, 34, lidY - (ey - 32));
  g.strokeStyle = INK_HEX; g.lineWidth = 11; g.lineCap = 'round'; // V8: slightly thicker upper lid
  g.beginPath(); g.moveTo(ex - 15, lidY); g.quadraticCurveTo(ex, lidY - 3, ex + 15, lidY); g.stroke();
}
function drawBrow(g, ex, side, o) {
  // SHORT brows, medium thickness, placed HIGH on the forehead
  const mode = o.brow || 'relaxed';
  let by = 168, inner = 0, outer = 0, arc = 0, len = 20; // V11: span trimmed so tips stay inside the egg's hair curve
  if (mode === 'strain') { by = 162; inner = -17; outer = 5; arc = -5; len = 18; }  // DEMO10: brows travel FURTHER (inner ends UP, worried ∧) — never angry slabs
  else if (mode === 'shock') { by = 143; inner = -4; outer = -4; arc = -8; }        // DEMO10: higher shock raise
  else if (mode === 'proud') { by = 158; inner = -7; outer = -3; arc = -9; len = 21; } // DEMO10: raised, arched, chin-up confidence
  else if (mode === 'stern') { by = 166; inner = 5; outer = -5; }    // centre down = boss deadpan stern
  else { by = 168; inner = -1; outer = 2; }
  const x1 = ex - len, x2 = ex + len;
  const yIn = by + inner, yOut = by + outer;
  // V8: TAPERED brow — thick at the inner (nose) end, thin at the outer
  // tail, drawn as two half-strokes of the same quadratic curve
  const yA = side < 0 ? yOut : yIn, yB = side < 0 ? yIn : yOut;
  const P0 = [x1, yA], C = [ex, by + arc], P2 = [x2, yB];
  const M = [0.25 * P0[0] + 0.5 * C[0] + 0.25 * P2[0], 0.25 * P0[1] + 0.5 * C[1] + 0.25 * P2[1]];
  const C1 = [(P0[0] + C[0]) / 2, (P0[1] + C[1]) / 2], C2 = [(C[0] + P2[0]) / 2, (C[1] + P2[1]) / 2];
  g.strokeStyle = INK_HEX; g.lineCap = 'round';
  const halves = [{ p: P0, c: C1, e: M, inner: side > 0 }, { p: M, c: C2, e: P2, inner: side < 0 }];
  for (const h of halves) {
    g.lineWidth = h.inner ? 12.5 : 6.5;
    g.beginPath(); g.moveTo(h.p[0], h.p[1]); g.quadraticCurveTo(h.c[0], h.c[1], h.e[0], h.e[1]); g.stroke();
  }
}
function drawFace(g, o) {
  // DEMO10 IDENTITY: per-character egg proportions — the same egg
  // construction, scaled per person (boss: wider + squatter = fat face;
  // defaults keep the approved worker proportions)
  g.save();
  g.translate(256, 190); g.scale(o.headSX || 1, o.headSY || 1); g.translate(-256, -190);
  headPath(g);
  g.fillStyle = '#fdfbf7'; g.fill();
  // V7 VOLUME (stronger): the head must read as a LIT BALL, not a white
  // card. A clearly visible soft warm shadow owns the left ~35% of the
  // face, a core shade pools low-left for curvature, a jaw shadow sits
  // under the chin line, a forehead light blooms from the upper-right,
  // and the cheek shades deepen. Features draw over this later.
  g.save(); headPath(g); g.clip();
  // V11: all shading re-derived from the EGG outline (span x 136..376, y 44..302)
  const side = g.createLinearGradient(134, 0, 230, 0);
  side.addColorStop(0, 'rgba(198,150,98,0.55)'); side.addColorStop(0.55, 'rgba(198,150,98,0.30)'); side.addColorStop(1, 'rgba(198,150,98,0)');
  g.fillStyle = side; g.fillRect(132, 40, 102, 266);
  const core = g.createRadialGradient(170, 244, 8, 170, 244, 94); // low-left curvature pool
  core.addColorStop(0, 'rgba(178,128,80,0.30)'); core.addColorStop(1, 'rgba(178,128,80,0)');
  g.fillStyle = core; g.fillRect(128, 146, 196, 160);
  const jaw = g.createLinearGradient(0, 230, 0, 304);
  jaw.addColorStop(0, 'rgba(178,132,88,0)'); jaw.addColorStop(0.75, 'rgba(178,132,88,0.26)'); jaw.addColorStop(1, 'rgba(168,122,78,0.46)');
  g.fillStyle = jaw; g.fillRect(130, 230, 252, 76);
  g.save(); g.translate(256, 300); g.scale(1, 0.22); // soft chin shadow band hugging the jaw line
  const chin = g.createRadialGradient(0, 0, 10, 0, 0, 106);
  chin.addColorStop(0, 'rgba(150,104,62,0.34)'); chin.addColorStop(1, 'rgba(150,104,62,0)');
  g.fillStyle = chin; g.beginPath(); g.arc(0, 0, 106, 0, 7); g.fill(); g.restore();
  const kiss = g.createRadialGradient(330, 80, 6, 330, 80, 126); // forehead light, upper-right
  kiss.addColorStop(0, 'rgba(255,253,242,0.34)'); kiss.addColorStop(1, 'rgba(255,253,242,0)');
  g.fillStyle = kiss; g.fillRect(206, 38, 176, 150);
  if (o.rosy) { // DEMO10: rosy cheeks (fat/warm identities)
    g.fillStyle = 'rgba(233,116,84,0.48)';
    g.beginPath(); g.ellipse(188, 248, 27, 16, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(324, 248, 27, 16, 0, 0, 7); g.fill();
  }
  g.fillStyle = 'rgba(230,158,102,0.23)'; // deeper cheek shades (on the cheek line)
  g.beginPath(); g.ellipse(190, 250, 22, 13, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(322, 250, 22, 13, 0, 0, 7); g.fill();
  g.restore();
  headPath(g);
  g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  // V7 INK: the outline runs a touch THICKER on the sun-opposite (left)
  // side — re-stroke just the left arc heavier, clipped to the left third
  g.save();
  g.beginPath(); g.rect(126, 36, 112, 274); g.clip(); // V11: clip follows the egg's left third
  headPath(g); g.lineWidth = 15.5; g.strokeStyle = INK_HEX; g.stroke();
  g.restore();
  // HAIR — BROWN bob/sideburn panels on BOTH sides of the face (front views
  // frame_0004/0010: panels frame the face from under the cap to jaw level,
  // curved inner edge). Boss: same panels in grey.
  g.save(); headPath(g); g.clip();
  const hg = g.createLinearGradient(0, 96, 0, 272);
  // V7: three-stop with DEEPER contrast — lighter top, richer mid held
  // longer, darker bottom edge
  hg.addColorStop(0, o.hairLight || o.hair); hg.addColorStop(0.30, o.hair); hg.addColorStop(0.78, o.hair); hg.addColorStop(1, o.hairDark || o.hair);
  g.fillStyle = hg;
  // V11: panels HUG THE EGG — the inner edge is a bezier that follows the
  // head's side curve (out to the cheek at y~212, curving in to the jaw),
  // ~44px inside the outline all the way down. Outer boundary runs past
  // the head edge and is clipped by headPath.
  const panelL = () => {
    g.beginPath();
    g.moveTo(216, 94);
    g.bezierCurveTo(192, 138, 183, 178, 182, 212);   // inner edge: crown -> cheek
    g.bezierCurveTo(181, 240, 192, 258, 209, 264);   // inner edge: cheek -> jaw
    g.lineTo(126, 272); g.lineTo(124, 90); g.closePath(); g.fill();
    g.strokeStyle = INK_HEX; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(216, 94);
    g.bezierCurveTo(192, 138, 183, 178, 182, 212);
    g.bezierCurveTo(181, 240, 192, 258, 209, 264); g.stroke();
    // V6: thin darker edge line just inside the ink edge
    g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = 2.6; g.globalAlpha = 0.6;
    g.beginPath(); g.moveTo(209, 98);
    g.bezierCurveTo(186, 140, 177, 180, 176, 212);
    g.bezierCurveTo(175, 238, 185, 254, 201, 260); g.stroke(); g.globalAlpha = 1;
  };
  const panelR = () => {
    g.beginPath();
    g.moveTo(296, 94);
    g.bezierCurveTo(320, 138, 329, 178, 330, 212);
    g.bezierCurveTo(331, 240, 320, 258, 303, 264);
    g.lineTo(386, 272); g.lineTo(388, 90); g.closePath(); g.fill();
    g.strokeStyle = INK_HEX; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(296, 94);
    g.bezierCurveTo(320, 138, 329, 178, 330, 212);
    g.bezierCurveTo(331, 240, 320, 258, 303, 264); g.stroke();
    // V6: thin darker edge line just inside the ink edge
    g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = 2.6; g.globalAlpha = 0.6;
    g.beginPath(); g.moveTo(303, 98);
    g.bezierCurveTo(326, 140, 335, 180, 336, 212);
    g.bezierCurveTo(337, 238, 327, 254, 311, 260); g.stroke(); g.globalAlpha = 1;
  };
  panelL(); panelR();
  // V8/V11: strand lines (3 thin strokes CURVING with each panel) + a
  // lighter sheen band across the top of each panel
  g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = 2.4; g.globalAlpha = 0.55; g.lineCap = 'round';
  g.beginPath(); g.moveTo(200, 102); g.quadraticCurveTo(176, 178, 196, 254); g.stroke();
  g.beginPath(); g.moveTo(186, 100); g.quadraticCurveTo(160, 178, 180, 256); g.stroke();
  g.beginPath(); g.moveTo(180, 102); g.quadraticCurveTo(152, 178, 170, 254); g.stroke();
  g.beginPath(); g.moveTo(312, 102); g.quadraticCurveTo(336, 178, 316, 254); g.stroke();
  g.beginPath(); g.moveTo(326, 100); g.quadraticCurveTo(352, 178, 332, 256); g.stroke();
  g.beginPath(); g.moveTo(332, 102); g.quadraticCurveTo(360, 178, 342, 254); g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,240,205,0.30)';
  g.beginPath(); g.ellipse(174, 110, 20, 7, -0.15, 0, 7); g.fill();
  g.beginPath(); g.ellipse(338, 110, 20, 7, 0.15, 0, 7); g.fill();
  // V7: extra contrast passes over the panels — a lit band across the top
  // and a deep shade pooled at the bottom edge (still inside the head clip)
  const hTop = g.createLinearGradient(0, 90, 0, 158);
  hTop.addColorStop(0, 'rgba(255,238,196,0.22)'); hTop.addColorStop(1, 'rgba(255,238,196,0)');
  g.fillStyle = hTop; g.fillRect(124, 90, 92, 68); g.fillRect(296, 90, 92, 68);
  const hBot = g.createLinearGradient(0, 200, 0, 272);
  hBot.addColorStop(0, 'rgba(52,28,6,0)'); hBot.addColorStop(1, 'rgba(52,28,6,0.32)');
  g.fillStyle = hBot; g.fillRect(124, 200, 92, 72); g.fillRect(296, 200, 92, 72);
  g.fillStyle = 'rgba(255,222,160,0.22)'; // warm top-light on the hair
  g.beginPath(); g.ellipse(172, 106, 17, 9, -0.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(340, 106, 17, 9, 0.3, 0, 7); g.fill();
  // V9: HAIR CAST SHADOW — where each panel meets the face, the hair
  // throws a soft blurred shade onto the skin (gradient strips hugging
  // the NEW curved inner edges), so the panels sit OVER the face
  const hsL = g.createLinearGradient(174, 0, 230, 0);
  hsL.addColorStop(0, 'rgba(96,58,24,0.10)'); hsL.addColorStop(0.25, 'rgba(96,58,24,0.40)'); hsL.addColorStop(1, 'rgba(96,58,24,0)');
  g.fillStyle = hsL; g.fillRect(172, 94, 60, 172);
  const hsR = g.createLinearGradient(338, 0, 282, 0);
  hsR.addColorStop(0, 'rgba(96,58,24,0.10)'); hsR.addColorStop(0.25, 'rgba(96,58,24,0.40)'); hsR.addColorStop(1, 'rgba(96,58,24,0)');
  g.fillStyle = hsR; g.fillRect(280, 94, 60, 172);
  g.restore();
  headPath(g); g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  drawEye(g, 202, o); drawEye(g, 310, o);
  drawBrow(g, 202, -1, o); drawBrow(g, 310, 1, o);
  // DEMO10 IDENTITY — OLD faces: forehead wrinkle lines + under-eye bags
  if (o.wrinkles) {
    g.strokeStyle = 'rgba(120,84,50,0.55)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(224, 132); g.quadraticCurveTo(256, 126, 288, 132); g.stroke();
    g.beginPath(); g.moveTo(230, 147); g.quadraticCurveTo(256, 142, 282, 147); g.stroke();
    g.strokeStyle = 'rgba(120,84,50,0.45)'; g.lineWidth = 3.5;
    g.beginPath(); g.ellipse(202, 241, 13, 6, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); // bag under left eye
    g.beginPath(); g.ellipse(310, 241, 13, 6, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); // bag under right eye
  }
  // DEMO10 IDENTITY — round GLASSES over the eyes (boss): rims, bridge,
  // temple arms running out to the hair panels, one glass glint
  if (o.glasses) {
    g.strokeStyle = INK_HEX; g.lineWidth = 6.5; g.lineCap = 'round';
    g.beginPath(); g.arc(202, 208, 31, 0, 7); g.stroke();
    g.beginPath(); g.arc(310, 208, 31, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(233, 202); g.quadraticCurveTo(256, 194, 279, 202); g.stroke(); // bridge
    g.beginPath(); g.moveTo(171, 203); g.lineTo(148, 196); g.stroke();  // left temple
    g.beginPath(); g.moveTo(341, 203); g.lineTo(364, 196); g.stroke();  // right temple
    g.strokeStyle = 'rgba(190,225,255,0.5)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(188, 222); g.lineTo(206, 192); g.stroke(); // glint slash on the left lens
  }
  // moustache: COMPACT (POLISH R2: shrunk ~25%), ~35% of face width,
  // tight above the small mouth (worker) / small grey (boss)
  if (o.moustache) {
    g.fillStyle = o.moustache;
    g.beginPath(); g.ellipse(228, 233, 27.5, 9.5, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(284, 233, 27.5, 9.5, 0.10, 0, 7); g.fill();
    // V6: two-tone — a lit top edge on each lobe
    g.fillStyle = 'rgba(255,226,175,0.42)';
    g.beginPath(); g.ellipse(228, 229.3, 21, 4.2, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(284, 229.3, 21, 4.2, 0.10, 0, 7); g.fill();
    // V9: MOUSTACHE SHADOW — a faint soft shade pooled directly under
    // the moustache (drawn before the mouth so the mouth stays crisp)
    g.save(); g.translate(256, 244); g.scale(1, 0.20);
    const msg = g.createRadialGradient(0, 0, 4, 0, 0, 62);
    msg.addColorStop(0, 'rgba(140,92,48,0.30)'); msg.addColorStop(1, 'rgba(140,92,48,0)');
    g.fillStyle = msg; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.restore();
  }
  // mouth — SMALL in every expression, never a wide teeth bar
  g.strokeStyle = INK_HEX; g.fillStyle = INK_HEX; g.lineCap = 'round';
  if (o.mouth === 'grit') { // compact teeth-grit on strain
    rr(g, 234, 248, 44, 17, 6);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(256, 250); g.lineTo(256, 263); g.stroke();
  } else if (o.mouth === 'o') {
    g.beginPath(); g.ellipse(256, 256, 9, 11, 0, 0, 7); g.fill();
  } else if (o.mouth === 'smile') { // proud smile, compact, small teeth strip
    g.beginPath(); g.arc(256, 244, 16, Math.PI * 0.08, Math.PI * 0.92); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; rr(g, 243, 243, 26, 7, 3); g.fill();
  } else if (o.mouth === 'grin') {
    g.lineWidth = 7; g.beginPath(); g.arc(256, 246, 14, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  } else if (o.mouth === 'flat') {
    g.lineWidth = 7; g.beginPath(); g.moveTo(242, 258); g.lineTo(270, 258); g.stroke();
  } else { // frown
    g.lineWidth = 7; g.beginPath(); g.arc(256, 270, 13, Math.PI + 0.5, -0.5); g.stroke();
  }
  // V8: expression detail — two short cheek lines under the eyes + a tiny chin line
  g.strokeStyle = 'rgba(36,23,38,0.55)'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(198, 244); g.quadraticCurveTo(209, 248, 219, 245); g.stroke(); // V11: inside the egg's cheek curve
  g.beginPath(); g.moveTo(314, 244); g.quadraticCurveTo(303, 248, 293, 245); g.stroke();
  g.beginPath(); g.moveTo(246, 276); g.quadraticCurveTo(256, 280, 266, 276); g.stroke();
  // sweat drop on the forehead (between the hair panels), strain beats only
  if (o.sweat > 0.05) {
    g.save(); g.translate(302, 134); g.scale(o.sweat * 0.66, o.sweat * 0.66); // V11: inside the curved panel edge
    g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(16, 5, 12, 16); g.quadraticCurveTo(7, 27, 0, 27);
    g.quadraticCurveTo(-7, 27, -12, 16); g.quadraticCurveTo(-16, 5, 0, -22);
    g.fillStyle = '#8fd0f7'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.ellipse(-4, 8, 3.2, 6, 0.25, 0, 7); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); // V8: drop highlight
    g.restore();
  }
  if (o.sweat > 0.55) { // V8: a second, smaller drop on the other temple in hard strain
    g.save(); g.translate(222, 122); g.scale(o.sweat * 0.4, o.sweat * 0.4); // V11: clear of the left panel curve
    g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(16, 5, 12, 16); g.quadraticCurveTo(7, 27, 0, 27);
    g.quadraticCurveTo(-7, 27, -12, 16); g.quadraticCurveTo(-16, 5, 0, -22);
    g.fillStyle = '#8fd0f7'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.restore();
  }
  // V7 RIM LIGHT (stronger): warm stroke just inside the sun-side (right) outline
  g.save();
  g.beginPath(); g.rect(250, 38, 132, 272); g.clip(); // V11: clip follows the egg's right side
  headPath(g); g.clip();
  headPath(g);
  g.strokeStyle = 'rgba(255,203,118,0.78)'; g.lineWidth = 6.5; g.stroke();
  g.restore();
  // V9 EDGE POLISH: a 1px soft warm-dark glow just outside the ink line
  // (shadowBlur halo) — takes the digital harshness off the outline
  g.save();
  g.shadowColor = 'rgba(43,20,26,0.50)'; g.shadowBlur = 7;
  headPath(g); g.lineWidth = 2.5; g.strokeStyle = 'rgba(36,23,38,0.6)'; g.stroke();
  g.restore();
  g.restore(); // DEMO10: close the identity head-scale transform
}
function drawHat(g, kind, o = {}) {
  if (kind === 'none') return;
  // DEMO10: the hat follows the same per-identity egg scale as the face
  g.save();
  g.translate(256, 190); g.scale(o.headSX || 1, o.headSY || 1); g.translate(-256, -190);
  if (kind === 'flatcap') {
    // SMALL DOMED cap, dark grey, SHORT brim — V11: narrowed and lifted
    // to sit on the EGG's crown curve (dome 164 wide, apex y36 just
    // above the crown top y44, base hugging the curve at y~98)
    g.save(); g.translate(256, 104); g.rotate(-0.04); g.translate(-256, -104);
    const cg = g.createLinearGradient(0, 34, 0, 100);
    // V6: three-stop dome shading — lit crown, mid, deep base
    cg.addColorStop(0, '#8b8b94'); cg.addColorStop(0.55, '#5d5d66'); cg.addColorStop(1, '#3f3f47');
    g.beginPath();
    g.moveTo(174, 98); g.quadraticCurveTo(182, 40, 256, 36);
    g.quadraticCurveTo(330, 40, 338, 98); g.closePath();
    g.fillStyle = cg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.save();
    g.beginPath();
    g.moveTo(174, 98); g.quadraticCurveTo(182, 40, 256, 36);
    g.quadraticCurveTo(330, 40, 338, 98); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(20,16,24,0.4)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(216, 38); g.quadraticCurveTo(219, 68, 217, 98); g.stroke();
    g.beginPath(); g.moveTo(296, 38); g.quadraticCurveTo(293, 68, 295, 98); g.stroke();
    g.beginPath(); g.moveTo(256, 37); g.quadraticCurveTo(257, 68, 256, 97); g.stroke(); // V8: centre seam line
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.beginPath(); g.ellipse(222, 48, 34, 8, -0.15, 0, 7); g.fill();
    g.restore();
    g.beginPath(); g.arc(256, 39, 5.5, 0, 7); // V8: small top button
    g.fillStyle = '#33323b'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(254, 37, 1.8, 0, 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fill();
    g.fillStyle = '#37333d'; g.fillRect(172, 92, 168, 11); // dark bottom band
    g.beginPath(); g.ellipse(256, 104, 94, 11, 0, 0, 7); // short brim
    // V6: brim gradient — lit top rolling into a dark underside
    const bg2 = g.createLinearGradient(0, 94, 0, 116);
    bg2.addColorStop(0, '#67676f'); bg2.addColorStop(1, '#2c2a33');
    g.fillStyle = bg2; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    // V8: stitch dashes along the brim
    g.strokeStyle = 'rgba(230,230,238,0.4)'; g.lineWidth = 2.2;
    g.beginPath();
    for (let sx = 178; sx <= 328; sx += 13) { g.moveTo(sx, 102); g.lineTo(sx + 6, 102); }
    g.stroke();
    // V9: CAP-BRIM SHADOW — a deeper, wider soft band across the
    // forehead under the brim (the reference's painted shadow)
    g.save(); g.translate(256, 118); g.scale(1, 0.17);
    const bsh = g.createRadialGradient(0, 0, 8, 0, 0, 104);
    bsh.addColorStop(0, 'rgba(24,14,24,0.46)'); bsh.addColorStop(0.6, 'rgba(24,14,24,0.22)'); bsh.addColorStop(1, 'rgba(24,14,24,0)');
    g.fillStyle = bsh; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.restore();
    g.restore();
  } else { // conductor peaked cap: green crown, gold band + badge, black brim
    // V11: crown narrowed (176 wide) and lifted onto the egg's crown curve
    const cg = g.createLinearGradient(0, 42, 0, 90);
    // V6: three-stop crown shading
    cg.addColorStop(0, '#2c8148'); cg.addColorStop(0.55, '#1e6335'); cg.addColorStop(1, '#12401f');
    rr(g, 176, 44, 160, 44, 10);
    g.fillStyle = cg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.13)'; // crown top-light
    g.beginPath(); g.ellipse(216, 54, 44, 7, -0.06, 0, 7); g.fill();
    g.fillStyle = '#f2b21e'; g.fillRect(178, 76, 156, 13);
    g.lineWidth = 4; g.strokeStyle = 'rgba(36,23,38,0.6)';
    g.beginPath(); g.moveTo(178, 76); g.lineTo(334, 76); g.moveTo(178, 89); g.lineTo(334, 89); g.stroke();
    g.beginPath(); g.arc(256, 62, 10, 0, 7); // gold badge
    g.fillStyle = '#f2b21e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(256, 62, 3.6, 0, 7); g.fillStyle = '#17512a'; g.fill();
    g.beginPath(); g.arc(252, 58, 2.2, 0, 7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); // V8: badge shine dot
    g.beginPath(); g.ellipse(256, 95, 92, 11, 0, 0, 7);
    // V6: brim gradient into a dark underside + soft shadow on the forehead
    const pbg = g.createLinearGradient(0, 84, 0, 107);
    pbg.addColorStop(0, '#1e4030'); pbg.addColorStop(1, '#08130c');
    g.fillStyle = pbg; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.save(); g.translate(256, 108); g.scale(1, 0.16);
    const psh = g.createRadialGradient(0, 0, 8, 0, 0, 112);
    psh.addColorStop(0, 'rgba(16,20,16,0.44)'); psh.addColorStop(0.6, 'rgba(16,20,16,0.20)'); psh.addColorStop(1, 'rgba(16,20,16,0)');
    g.fillStyle = psh; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill(); g.restore();
  }
  g.restore(); // DEMO10: close the identity head-scale transform
}
function drawChar(g, o) {
  g.clearRect(0, 0, 512, 640);
  g.save();
  g.translate(256, 620); g.rotate(o.lean * Math.PI / 180); g.scale(1 + (1 - o.squash) * 0.7, o.squash); g.translate(-256, -620); // V8: volume-preserving squash & stretch (widens as it squashes)
  // PROPORTIONS: V11 egg head spans y 36 (cap apex)..302 (chin); worker
  // jacket hem y~437, hips y~439, feet y~618. Boss coat is LONG (to the
  // knees): hem y~518, hips y~522.
  const hipY = o.longCoat ? 522 : 439;
  const hemY = o.longCoat ? 518 : 437;
  // LEGS: thin black sticks with a VISIBLE knee bend, rounded shoe blobs
  g.strokeStyle = '#1d1a24'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
  const hipYL = hipY, hipYR = hipY + 2;
  const footL = { x: 256 - o.spread + (o.stepA || 0), y: 618 - (o.footLA || 0) };
  const footR = { x: 256 + o.spread + (o.stepB || 0), y: 618 - (o.footLB || 0) };
  const kneeL = { x: (234 + footL.x) / 2 + (o.kneeA || 0), y: (hipYL + footL.y) / 2 };
  const kneeR = { x: (278 + footR.x) / 2 + (o.kneeB || 0), y: (hipYR + footR.y) / 2 };
  g.beginPath(); g.moveTo(234, hipYL); g.lineTo(kneeL.x, kneeL.y); g.lineTo(footL.x, footL.y); g.stroke();
  g.beginPath(); g.moveTo(278, hipYR); g.lineTo(kneeR.x, kneeR.y); g.lineTo(footR.x, footR.y); g.stroke();
  g.fillStyle = '#1d1a24';
  g.beginPath(); g.ellipse(footL.x - 3, 620 - (o.footLA || 0), 26, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(footR.x + 3, 620 - (o.footLB || 0), 26, 11, 0, 0, 7); g.fill();
  // V8: shoe finishing — a pale sole line under each shoe + a top highlight
  g.strokeStyle = 'rgba(240,230,210,0.5)'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(footL.x - 24, 626 - (o.footLA || 0)); g.lineTo(footL.x + 18, 626 - (o.footLA || 0)); g.stroke();
  g.beginPath(); g.moveTo(footR.x - 18, 626 - (o.footLB || 0)); g.lineTo(footR.x + 24, 626 - (o.footLB || 0)); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath(); g.ellipse(footL.x - 6, 614 - (o.footLA || 0), 12, 4, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(footR.x + 6, 614 - (o.footLB || 0), 12, 4, 0, 0, 7); g.fill();
  // dark blue-grey band between coat hem and legs
  g.fillStyle = '#2c3140';
  g.beginPath(); g.ellipse(256, hipY + 7, 66, 17, 0, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
  // Coat body — V11 RESHAPE: no more straight-cornered trapezoid. Rounded
  // shoulder rolls, a slight WAIST TAPER (sides pinch in at mid-height),
  // and a curved hem. Same treatment for the worker jacket and the boss's
  // long coat (hemY drives the length). Gradient shading darker at bottom.
  const coatPath = () => {
    const shY = 288, midY = (shY + hemY) / 2;
    // DEMO10 IDENTITY — BELLY (o.belly, boss ~26): the waist taper is
    // pushed OUT into a round stomach bulge peaking just below mid-height,
    // shoulders and hem widen a touch to carry the weight
    const bl = o.belly || 0;
    g.beginPath();
    g.moveTo(204 - bl * 0.3, shY - 2);
    g.quadraticCurveTo(256, shY - 22, 308 + bl * 0.3, shY - 2);            // neckline dip
    g.quadraticCurveTo(332 + bl * 0.5, shY + 4, 334 + bl * 0.5, shY + 34); // rounded right shoulder roll
    g.quadraticCurveTo(335 + bl * 0.6, midY - 26, 324 + bl, midY + 10);    // right side BULGING at the belly
    g.quadraticCurveTo(330 + bl * 0.8, midY + 44, 330 + bl * 0.7, hemY - 8); // belly easing to the hem
    g.quadraticCurveTo(256, hemY + 16, 182 - bl * 0.7, hemY - 8);          // curved hem
    g.quadraticCurveTo(182 - bl * 0.8, midY + 44, 188 - bl, midY + 10);    // left side up from the hem
    g.quadraticCurveTo(177 - bl * 0.6, midY - 26, 178 - bl * 0.5, shY + 34); // left belly taper
    g.quadraticCurveTo(180 - bl * 0.5, shY + 4, 204 - bl * 0.3, shY - 2);  // rounded left shoulder roll
    g.closePath();
  };
  coatPath();
  const cog = g.createLinearGradient(176, 0, 338, 0);
  cog.addColorStop(0, o.coat); cog.addColorStop(0.42, o.coatLight || o.coat); cog.addColorStop(1, o.coatDark || o.coat);
  g.fillStyle = cog; g.fill(); g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  // V7 INK: coat outline heavier on the sun-opposite (left) side, same trick
  g.save();
  g.beginPath(); g.rect(160, 262, 96, hemY - 238); g.clip();
  coatPath(); g.lineWidth = 15; g.strokeStyle = INK_HEX; g.stroke();
  g.restore();
  g.save(); coatPath(); g.clip();
  const vsh = g.createLinearGradient(0, 278, 0, hemY + 16);
  // V6: richer vertical grade — lit chest, deep pooled bottom
  vsh.addColorStop(0, 'rgba(255,246,214,0.17)'); vsh.addColorStop(0.45, 'rgba(255,246,214,0.02)'); vsh.addColorStop(1, 'rgba(42,14,0,0.50)');
  g.fillStyle = vsh; g.fillRect(170, 268, 172, hemY - 252);
  // V9: NECK SHADOW — the head's own shadow pooled soft and wide under
  // the chin onto the collar/scarf (deeper + broader than the V6 pass)
  g.save(); g.translate(256, 299); g.scale(1, 0.26);
  const csh = g.createRadialGradient(0, 0, 6, 0, 0, 96);
  csh.addColorStop(0, 'rgba(43,16,0,0.50)'); csh.addColorStop(0.55, 'rgba(43,16,0,0.26)'); csh.addColorStop(1, 'rgba(43,16,0,0)');
  g.fillStyle = csh; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.fill(); g.restore();
  // V6: soft cloth fold lines (two shade folds + one lit fold)
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(36,23,38,0.20)'; g.lineWidth = 4.5;
  g.beginPath(); g.moveTo(203, 326); g.quadraticCurveTo(210, (326 + hemY) / 2, 200, hemY - 26); g.stroke();
  g.beginPath(); g.moveTo(312, 330); g.quadraticCurveTo(303, (330 + hemY) / 2, 314, hemY - 30); g.stroke();
  g.strokeStyle = 'rgba(255,240,200,0.10)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(219, 330); g.quadraticCurveTo(224, (330 + hemY) / 2, 216, hemY - 30); g.stroke();
  g.strokeStyle = 'rgba(36,23,38,0.55)'; g.lineWidth = 5; // front placket
  g.beginPath(); g.moveTo(264, 322); g.lineTo(264, hemY - 4); g.stroke();
  // V8: stitch dashes running beside the placket
  g.strokeStyle = 'rgba(36,23,38,0.35)'; g.lineWidth = 3;
  g.beginPath();
  for (let sy = 330; sy < hemY - 12; sy += 15) { g.moveTo(276, sy); g.lineTo(276, sy + 8); }
  g.stroke();
  // V9: BODY SELF-SHADOW — the sun-opposite (left) arm throws a soft
  // diagonal shade across the jacket (a blurred gradient strip running
  // shoulder-to-hip, offset lower-left of the arm itself)
  g.save();
  g.translate(216, 330); g.rotate(0.42);
  const ash = g.createLinearGradient(-26, 0, 26, 0);
  ash.addColorStop(0, 'rgba(38,14,0,0)'); ash.addColorStop(0.5, 'rgba(38,14,0,0.24)'); ash.addColorStop(1, 'rgba(38,14,0,0)');
  g.fillStyle = ash; g.fillRect(-26, -8, 52, hemY - 322);
  g.restore();
  // V9: hem occlusion — a soft gradient pooling where the jacket meets
  // the belt/legs, grounding the coat's lower half
  const hog = g.createLinearGradient(0, hemY - 52, 0, hemY + 14);
  hog.addColorStop(0, 'rgba(30,10,0,0)'); hog.addColorStop(1, 'rgba(30,10,0,0.34)');
  g.fillStyle = hog; g.fillRect(170, hemY - 52, 172, 68);
  g.restore();
  // V7 RIM LIGHT (stronger): warm stroke just inside the coat's sun-side (right) edge
  g.save();
  g.beginPath(); g.rect(266, 262, 86, hemY - 238); g.clip();
  coatPath(); g.clip();
  coatPath();
  g.strokeStyle = 'rgba(255,203,118,0.62)'; g.lineWidth = 6.5; g.stroke();
  g.restore();
  // V9 EDGE POLISH: soft warm-dark halo hugging the coat outline
  g.save();
  g.shadowColor = 'rgba(43,20,26,0.45)'; g.shadowBlur = 7;
  coatPath(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(36,23,38,0.55)'; g.stroke();
  g.restore();
  if (o.goldButtons) { // boss: double-breasted gold buttons down the long coat
    g.fillStyle = '#f2b21e'; g.strokeStyle = INK_HEX; g.lineWidth = 3;
    for (const bx of [238, 282]) for (const by of [356, 396, 436, 476]) {
      g.beginPath(); g.arc(bx, by, 6.5, 0, 7); g.fill(); g.stroke();
    }
    // V8: shine dot on every gold button
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const bx of [238, 282]) for (const by of [356, 396, 436, 476]) {
      g.beginPath(); g.arc(bx - 2, by - 2, 2, 0, 7); g.fill();
    }
  } else {
    g.fillStyle = INK_HEX;
    for (const by of [346, 376, 406]) { g.beginPath(); g.arc(254, by, 6, 0, 7); g.fill(); }
    // V8: shiny buttons — a small highlight dot on each
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (const by of [346, 376, 406]) { g.beginPath(); g.arc(252, by - 2, 1.9, 0, 7); g.fill(); }
  }
  if (o.pockets) { // worker: two small flap pockets
    g.strokeStyle = 'rgba(36,23,38,0.62)'; g.lineWidth = 5;
    rr(g, 196, 388, 40, 30, 5); g.stroke();
    g.beginPath(); g.moveTo(196, 398); g.lineTo(236, 398); g.stroke();
    rr(g, 282, 388, 40, 30, 5); g.stroke();
    g.beginPath(); g.moveTo(282, 398); g.lineTo(322, 398); g.stroke();
    // V8: stitch dashes along the pocket flaps
    g.strokeStyle = 'rgba(36,23,38,0.4)'; g.lineWidth = 2.6;
    g.beginPath();
    for (const px of [200, 286]) for (let sx = px; sx <= px + 30; sx += 9) { g.moveTo(sx, 393); g.lineTo(sx + 5, 393); }
    g.stroke();
  }
  if (o.tie) { // boss: white shirt triangle + long gold tie
    g.beginPath(); g.moveTo(230, 300); g.lineTo(282, 300); g.lineTo(256, 356); g.closePath();
    g.fillStyle = '#f4f1e6'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath();
    g.moveTo(247, 304); g.lineTo(265, 304); g.lineTo(261, 372); g.lineTo(269, 452);
    g.lineTo(256, 472); g.lineTo(243, 452); g.lineTo(251, 372); g.closePath();
    g.fillStyle = '#f2b21e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    // V8: shaded tie knot at the collar + a soft centre shade down the blade
    g.beginPath(); g.moveTo(246, 300); g.lineTo(266, 300); g.lineTo(262, 320); g.lineTo(250, 320); g.closePath();
    g.fillStyle = '#d99a10'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK_HEX; g.stroke();
    g.strokeStyle = 'rgba(120,70,0,0.45)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(256, 330); g.lineTo(256, 440); g.stroke();
  }
  if (o.scarf) { // worker: red neckerchief — POLISH R2: BUNCHED KNOT at the
    // neck: wrap band + round knot + two short narrow tails (smaller overall)
    rr(g, 214, 292, 84, 22, 9);
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
    // V9: the chin's shadow spilling onto the scarf band's top edge
    g.save(); rr(g, 214, 292, 84, 22, 9); g.clip();
    const scg = g.createLinearGradient(0, 290, 0, 308);
    scg.addColorStop(0, 'rgba(40,4,6,0.42)'); scg.addColorStop(1, 'rgba(40,4,6,0)');
    g.fillStyle = scg; g.fillRect(212, 290, 88, 20);
    g.restore();
    // V8: TWO pointed scarf tails hanging under the knot
    g.beginPath(); g.moveTo(242, 322); g.lineTo(256, 322); g.lineTo(248, 352); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(256, 322); g.lineTo(270, 322); g.lineTo(264, 352); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(256, 316, 13, 0, 7); // the knot itself
    g.fillStyle = '#d02c36'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.ellipse(251, 311, 5.5, 3.5, -0.5, 0, 7); g.fill();
    // V8: two fold lines creasing the knot
    g.strokeStyle = 'rgba(90,10,16,0.55)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(249, 307); g.quadraticCurveTo(253, 316, 250, 325); g.stroke();
    g.beginPath(); g.moveTo(262, 307); g.quadraticCurveTo(259, 316, 263, 325); g.stroke();
    g.fillRect(226, 297, 52, 6);
  }
  // arms: thin sticks, shoulder -> drooped elbow -> hand target
  limb(g, 206, 308, (206 + o.handL[0]) / 2, (308 + o.handL[1]) / 2 + 24, o.handL[0], o.handL[1], 13, '#1d1a24');
  limb(g, 306, 308, (306 + o.handR[0]) / 2, (308 + o.handR[1]) / 2 + 24, o.handR[0], o.handR[1], 13, '#1d1a24');
  // V8: gripping fingers — 3 short bumps wrapping over the rim at the hand point
  const fingers = (hx, hy) => {
    g.fillStyle = '#1d1a24';
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(hx + i * 10, hy - 5 - (1 - Math.abs(i)) * 3, 6.2, 0, 7); g.fill(); }
  };
  if (o.gripL) fingers(o.handL[0], o.handL[1]);
  if (o.gripR) fingers(o.handR[0], o.handR[1]);
  if (o.heldCap) { // boss carries his peaked cap in his right hand (reference S4)
    g.save(); g.translate(o.handR[0], o.handR[1] + 6); g.rotate(0.45);
    rr(g, -54, -16, 108, 27, 9);
    g.fillStyle = '#1d5c33'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#f2b21e'; g.fillRect(-54, 0, 108, 9);
    g.beginPath(); g.ellipse(0, 17, 58, 9, 0, 0, 7);
    g.fillStyle = '#14291f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.restore();
  }
  // head counter-rotates against the body lean (reference: body leans hard,
  // head stays near-upright, so the brow geometry reads correctly)
  // DEMO10: o.headTilt adds an EMOTIONAL head tilt on top (worker chin-up
  // proud = negative, boss chin-down deadpan = positive); o.hunch pushes
  // the whole head forward + down and shortens the neck (old boss)
  g.save();
  g.translate(256, 296);
  g.rotate((-o.lean * 0.55 + (o.headTilt || 0) + (o.hunch ? 2.5 : 0)) * Math.PI / 180);
  g.translate(-256 + (o.hunch ? 5 : 0), -296 + (o.hunch ? 10 : 0));
  drawFace(g, o);
  drawHat(g, o.hat, o);
  g.restore();
  g.restore();
}

// soft contact blob shadows (the flat cards cast none — ground them like the reference)
const blobTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const rg = x.createRadialGradient(64, 64, 6, 64, 64, 62);
  // V9: softer radial falloff — dark core melting out to a transparent
  // edge, no hard ellipse rim
  rg.addColorStop(0, 'rgba(34,20,10,0.66)'); rg.addColorStop(0.45, 'rgba(34,20,10,0.36)'); rg.addColorStop(0.75, 'rgba(34,20,10,0.13)'); rg.addColorStop(1, 'rgba(34,20,10,0)');
  x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); return t;
})();
function blob(w) {
  // V6: longer, directionally slanted blob — the sun sits upper-right, so
  // the contact shadow stretches away to the lower-left (rotation.z spins
  // the plane in its own plane before it is laid flat)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.58, w * 0.54),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.set(-Math.PI / 2, 0, -0.30); m.position.y = 0.02; m.renderOrder = 2; scene.add(m); return m;
}
// warm golden grade wash over the whole frame (kept subtle so faces stay white)
{
  const c = document.createElement('canvas'); c.width = 256; c.height = 456;
  const x = c.getContext('2d');
  const og = x.createLinearGradient(0, 0, 256, 456);
  // V6: warmer wash (caption plane renders above this, so words stay crisp)
  og.addColorStop(0, 'rgba(255,166,60,0.20)'); og.addColorStop(0.5, 'rgba(255,140,40,0.06)'); og.addColorStop(1, 'rgba(120,50,10,0.13)');
  x.fillStyle = og; x.fillRect(0, 0, 256, 456);
  // V7 SUN WASH: a soft radial glow pouring from the upper-right corner
  const sun2 = x.createRadialGradient(238, 26, 8, 238, 26, 215);
  sun2.addColorStop(0, 'rgba(255,196,96,0.36)'); sun2.addColorStop(0.5, 'rgba(255,176,80,0.15)'); sun2.addColorStop(1, 'rgba(255,176,80,0)');
  x.fillStyle = sun2; x.fillRect(0, 0, 256, 456);
  // V7: darker-warm gradient pooling along the bottom edge (foreground)
  const bot = x.createLinearGradient(0, 330, 0, 456);
  bot.addColorStop(0, 'rgba(74,32,6,0)'); bot.addColorStop(1, 'rgba(64,26,4,0.30)');
  x.fillStyle = bot; x.fillRect(0, 330, 256, 126);
  const vg2 = x.createRadialGradient(128, 228, 120, 128, 228, 330); // V7: slightly deeper vignette
  vg2.addColorStop(0, 'rgba(40,16,0,0)'); vg2.addColorStop(1, 'rgba(40,16,0,0.33)');
  x.fillStyle = vg2; x.fillRect(0, 0, 256, 456);
  // V9 LIGHT LEAK: a soft warm streak bleeding diagonally in from the
  // top-right corner (day grade — the night tint cools it automatically)
  x.save(); x.translate(252, -6); x.rotate(0.62);
  const lk = x.createLinearGradient(-95, 0, 95, 0);
  lk.addColorStop(0, 'rgba(255,176,84,0)'); lk.addColorStop(0.5, 'rgba(255,176,84,0.20)'); lk.addColorStop(1, 'rgba(255,176,84,0)');
  x.fillStyle = lk; x.fillRect(-95, -30, 190, 210);
  x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const ov = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  ov.position.set(0, 0, -2.05); ov.renderOrder = 98; camera.add(ov); gradeMat = ov.material;
}
// V9 FILM GRAIN: a whisper of animated grain over the whole frame —
// four pre-baked speckle textures cycled by frame index (deterministic),
// kept very low so it reads as film texture, never as dirt. Captions
// render above it (capPlane bumped to renderOrder 100).
const grainMats = [];
{
  let gs = 1234567; const grnd = () => (gs = (gs * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 456;
    const x = c.getContext('2d');
    for (let i = 0; i < 5200; i++) {
      const v = grnd();
      x.fillStyle = v > 0.5 ? 'rgba(255,244,220,0.55)' : 'rgba(10,6,4,0.55)';
      x.fillRect((grnd() * 256) | 0, (grnd() * 456) | 0, 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    grainMats.push(new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.055, depthTest: false }));
  }
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), grainMats[0]);
  gm.position.set(0, 0, -2.03); gm.renderOrder = 99; camera.add(gm);
  grainMesh = gm;
  // (no caption plane in this clip)
}

// ================= SYSTEM CLIP10 — new stages, rig, physics =================
// Three stages in one scene: A = train (x~0, reused above), B = bus
// (x=+44), C = shop (x=-44). Hard cuts between scenes only; inside a
// scene ONE tracking camera follows the acting character.
scene.add(sun.target);
const BX = 44, SX = -44;
const std = (c, r = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, envMapIntensity: 0.25, ...extra });
function backdropPlane(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  draw(cv.getContext('2d'), 1024, 512);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

// ---------- STAGE B: bus stop ----------
const busStage = new THREE.Group(); scene.add(busStage);
{
  const roadT = noiseTex('#4c4a4e', ['#3a383c', '#5e5c60', '#2f2d31', '#6b696d'], 5200, 512, 8); roadT.repeat.set(8, 2);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(36, 10), new THREE.MeshStandardMaterial({ map: roadT, roughness: 1, envMapIntensity: 0.08 }));
  road.rotation.x = -Math.PI / 2; road.position.set(BX, 0, 0.6); road.receiveShadow = true; busStage.add(road);
  const walkT = noiseTex('#b9a888', ['#a08c66', '#cfc0a0', '#8f7c58'], 4200, 512, 10); walkT.repeat.set(8, 1);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.6), new THREE.MeshStandardMaterial({ map: walkT, roughness: 1, envMapIntensity: 0.1 }));
  walk.rotation.x = -Math.PI / 2; walk.position.set(BX, 0.02, 3.4); walk.receiveShadow = true; busStage.add(walk);
  box(36, 0.07, 0.3, std(0x8f8578, 1), BX, 0.035, 1.55, busStage).castShadow = false; // curb
  const bd = backdropPlane(46, 23, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7fb2e8'); gr.addColorStop(0.55, '#cfe3f7'); gr.addColorStop(1, '#f7e3b0');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    const cloud = (cx, cy, s) => { for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 19], [-25, 5, 18], [8, -9, 17]]) { g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, r * s, r * 0.55 * s, 0, 0, 7); g.fill(); } };
    cloud(220, 80, 1.1); cloud(640, 55, 0.85);
    g.fillStyle = '#93a5c0';
    for (let i = 0; i < 8; i++) { const x = i * 135 - 10, hh = 90 + (i % 3) * 46; g.fillRect(x, h - hh - 96, 104, hh + 96); }
    g.fillStyle = 'rgba(255,240,190,0.6)';
    for (let i = 0; i < 8; i++) for (let r2 = 0; r2 < 3; r2++) g.fillRect(i * 135 + 16, h - 200 + r2 * 44, 20, 15);
  });
  bd.position.set(BX, 8.5, -7.5); busStage.add(bd);
  // bus stop pole + sign
  const poleM = std(0x37474f, 0.7);
  box(0.09, 2.5, 0.09, poleM, BX - 3.1, 1.25, 2.6, busStage);
  const signCv = document.createElement('canvas'); signCv.width = signCv.height = 128;
  const sg = signCv.getContext('2d');
  sg.fillStyle = '#1d5c8f'; sg.beginPath(); sg.arc(64, 64, 60, 0, 7); sg.fill();
  sg.lineWidth = 7; sg.strokeStyle = '#fff'; sg.stroke();
  sg.fillStyle = '#fff'; sg.font = '900 44px Arial'; sg.textAlign = 'center'; sg.fillText('BUS', 64, 79);
  const signT = new THREE.CanvasTexture(signCv); signT.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide }));
  sign.position.set(BX - 3.1, 2.35, 2.6); busStage.add(sign);
}
// the bus: body subgroup rides the suspension, wheels stay on the road
const busG = new THREE.Group(); busG.position.set(BX, 0, 0.35); busStage.add(busG);
const busBody = new THREE.Group(); busG.add(busBody);
let busDoor = null;
{
  const bodyM = std(0xd97c22, 0.55); bodyM.envMapIntensity = 0.5;
  const creamM = std(0xf2e3c2, 0.6);
  const darkM = std(0x2a2320, 0.95);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xbfe0f2, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.38, envMapIntensity: 1.2, side: THREE.DoubleSide });
  const FZ = 0.64; // side-wall plane (local z)
  // lower side panels (door gap at local x 1.28..2.12)
  const lp1 = box(4.08, 0.85, 0.1, bodyM, -0.76, 0.775, FZ, busBody); inkEdges(lp1);
  const lp2 = box(0.68, 0.85, 0.1, bodyM, 2.46, 0.775, FZ, busBody); inkEdges(lp2);
  const stripe = box(5.6, 0.08, 0.03, creamM, 0, 1.235, FZ + 0.05, busBody); stripe.castShadow = false;
  // window band: pillars + glass (windows at x -2.2, -1.15, -0.1, 0.95)
  for (const wx of [-2.2, -1.15, -0.1, 0.95]) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.68), glassM);
    gl.position.set(wx, 1.63, FZ + 0.02); busBody.add(gl);
    box(0.97, 0.06, 0.05, creamM, wx, 2.0, FZ, busBody).castShadow = false;
    box(0.97, 0.06, 0.05, creamM, wx, 1.26, FZ, busBody).castShadow = false;
    box(0.06, 0.8, 0.05, creamM, wx - 0.485, 1.63, FZ, busBody).castShadow = false;
    box(0.06, 0.8, 0.05, creamM, wx + 0.485, 1.63, FZ, busBody).castShadow = false;
  }
  for (const px of [-2.72, -1.675, -0.625, 0.425, 1.24]) box(0.2, 0.78, 0.1, bodyM, px, 1.63, FZ, busBody);
  box(1.16, 0.78, 0.1, bodyM, 2.4, 1.63, FZ, busBody); // panel right of last window / above door head
  const top = box(5.6, 0.44, 0.1, bodyM, 0, 2.2, FZ, busBody); inkEdges(top);
  const roof = box(5.75, 0.13, 1.5, creamM, 0, 2.48, 0, busBody); inkEdges(roof);
  box(5.6, 0.3, 1.3, bodyM, 0, 0.2, 0, busBody); // skirt under the floor line
  // end caps + front face (+x = direction of travel)
  const capF = box(0.1, 2.1, 1.32, bodyM, 2.83, 1.38, 0, busBody); inkEdges(capF);
  box(0.1, 2.1, 1.32, bodyM, -2.83, 1.38, 0, busBody);
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), glassM);
  shield.rotation.y = Math.PI / 2; shield.position.set(2.89, 1.68, 0); busBody.add(shield);
  const hlM = std(0xffe9a8, 0.3, { emissive: 0xffca55, emissiveIntensity: 0.7 });
  for (const hz of [-0.42, 0.42]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hlM);
    hl.position.set(2.9, 0.72, hz); busBody.add(hl);
  }
  box(0.16, 0.16, 1.3, darkM, 2.86, 0.34, 0, busBody); // front bumper
  // interior: back wall, floor, seat backs (seen through the glass)
  box(5.5, 2.1, 0.08, std(0x274b52, 1), 0, 1.36, -0.52, busBody).castShadow = false;
  box(5.5, 0.06, 1.25, std(0x4c4238, 1), 0, 0.335, 0, busBody).castShadow = false;
  for (const sx of [-1.15, 0.95]) {
    box(0.8, 0.55, 0.12, std(0x7a3b2e, 0.9), sx, 0.95, -0.18, busBody).castShadow = false;
    box(0.8, 0.34, 0.4, std(0x8c4636, 0.9), sx, 0.55, -0.05, busBody).castShadow = false;
  }
  // doorway: dark inset + two steps (risers respected when boarding)
  box(0.86, 1.7, 0.55, std(0x14181d, 1), 1.7, 1.19, 0.3, busBody).castShadow = false;
  box(0.92, 0.07, 0.52, std(0x5c5348, 0.9), 1.7, 0.135, 0.82, busG); // step 1 (top y=0.17)
  box(0.92, 0.07, 0.34, std(0x6b6154, 0.9), 1.7, 0.045, 0.95, busG); // step 0 (top y=0.08)
  // sliding door (frame + glass so the boarded passenger still reads)
  busDoor = new THREE.Group(); busDoor.position.set(1.7, 0, FZ + 0.05); busBody.add(busDoor);
  const dp1 = box(0.84, 0.82, 0.05, bodyM, 0, 0.75, 0, busDoor); inkEdges(dp1); // lower panel (y 0.34..1.16)
  box(0.84, 0.14, 0.05, bodyM, 0, 1.97, 0, busDoor); // header (1.90..2.04)
  box(0.09, 0.74, 0.05, bodyM, -0.375, 1.53, 0, busDoor); // window stiles
  box(0.09, 0.74, 0.05, bodyM, 0.375, 1.53, 0, busDoor);
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.74), glassM);
  dg.position.set(0, 1.53, 0); busDoor.add(dg);
  // wheels (NOT in busBody — suspension moves the body, not the wheels)
  const tireM = std(0x1b1b1f, 0.95), hubM = std(0xc8ccd2, 0.35, { metalness: 0.7, roughness: 0.35 });
  for (const wx of [-1.85, 1.85]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.22, 24), tireM);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.37, 0.52); wh.castShadow = true; busG.add(wh);
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 18), hubM);
    hb.rotation.x = Math.PI / 2; hb.position.set(wx, 0.37, 0.52); busG.add(hb);
  }
}

// ---------- STAGE C: shop ----------
const shopStage = new THREE.Group(); scene.add(shopStage);
let jarG = null, bagG = null, coinM = null;
{
  const floorT = noiseTex('#8a5f36', ['#74491f', '#a1763f', '#5f3c18', '#b0824c'], 5200, 512, 10); floorT.repeat.set(7, 3);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(36, 12), new THREE.MeshStandardMaterial({ map: floorT, roughness: 1, envMapIntensity: 0.08 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(SX, 0, 1.6); fl.receiveShadow = true; shopStage.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(36, 10), std(0xcaa06a, 1));
  wall.position.set(SX, 4.4, -1.9); wall.receiveShadow = true; shopStage.add(wall);
  box(36, 1.05, 0.08, std(0x8a5f36, 1), SX, 0.52, -1.84, shopStage).castShadow = false; // wainscot
  // shelves with stock jars
  const shelfM = std(0x6e4a26, 0.9);
  for (const sy of [2.25, 2.95]) {
    box(4.6, 0.07, 0.5, shelfM, SX - 0.4, sy, -1.55, shopStage);
    let seed = sy * 100 | 0; const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 6; i++) {
      const jm = std([0xb03040, 0x3f7a3a, 0xd9a03c, 0x7a4a8c, 0x3a6a9c, 0xc26a2a][i % 6], 0.5);
      const j = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), jm);
      j.position.set(SX - 2.3 + i * 0.72 + rn() * 0.1, sy + 0.155, -1.55); shopStage.add(j);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.035, 12), std(0xc9a227, 0.4, { metalness: 0.6 }));
      lid.position.set(j.position.x, sy + 0.29, -1.55); shopStage.add(lid);
    }
  }
  // hanging sign over the counter
  const sCv = document.createElement('canvas'); sCv.width = 512; sCv.height = 128;
  const s2 = sCv.getContext('2d');
  s2.fillStyle = '#3c2a16'; s2.fillRect(0, 0, 512, 128);
  s2.lineWidth = 6; s2.strokeStyle = '#e8c87a'; s2.strokeRect(8, 8, 496, 112);
  s2.fillStyle = '#f4dc9a'; s2.font = '900 52px Georgia, serif'; s2.textAlign = 'center'; s2.fillText('GENERAL STORE', 256, 82);
  const sT = new THREE.CanvasTexture(sCv); sT.colorSpace = THREE.SRGBColorSpace;
  const sgn = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: sT, side: THREE.DoubleSide }));
  sgn.position.set(SX - 0.4, 3.6, -1.8); shopStage.add(sgn);
  // counter: body + top slab (top surface y = 1.07)
  const cntM = std(0x7a4e24, 0.85);
  const cnt = box(5.6, 1.0, 0.85, cntM, SX, 0.5, 0.55, shopStage); inkEdges(cnt);
  const ctop = box(5.85, 0.07, 1.02, std(0x9a6a34, 0.7), SX, 1.035, 0.55, shopStage); inkEdges(ctop);
  box(5.0, 0.62, 0.04, std(0x5f3c18, 0.95), SX, 0.48, 0.99, shopStage).castShadow = false; // front inset panel
  // hanging lamp over the counter
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), std(0x2a2320, 0.8));
  cord.position.set(SX + 0.2, 3.6, 0.8); shopStage.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 20, 1, true), std(0x1e5c46, 0.5, { side: THREE.DoubleSide }));
  shade.position.set(SX + 0.2, 3.0, 0.8); shopStage.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), std(0xffe2a0, 0.3, { emissive: 0xffbe55, emissiveIntensity: 2.2 }));
  bulb.position.set(SX + 0.2, 2.88, 0.8); shopStage.add(bulb);
  // the JAR that slides (glass + jam + gold lid), origin at its base centre
  jarG = new THREE.Group(); shopStage.add(jarG);
  const jam = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.2, 16), std(0xb03040, 0.35));
  jam.position.y = 0.13; jarG.add(jam);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.3, 18),
    new THREE.MeshStandardMaterial({ color: 0xdcefe2, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.38, envMapIntensity: 1.4 }));
  glass.position.y = 0.15; jarG.add(glass);
  const jlid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.045, 18), std(0xc9a227, 0.35, { metalness: 0.7, roughness: 0.3 }));
  jlid.position.y = 0.32; jarG.add(jlid);
  jarG.traverse(o => { o.castShadow = true; });
  // the PAPER BAG (origin at the handle/top so it can hang from a hand)
  bagG = new THREE.Group(); shopStage.add(bagG);
  const bagBody = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.165, 0.34, 4), std(0xd9b078, 1));
  bagBody.rotation.y = Math.PI / 4; bagBody.position.y = -0.19; bagG.add(bagBody); inkEdges(bagBody, INK, 0.35);
  const fold = box(0.23, 0.05, 0.23, std(0xc49a5c, 1), 0, -0.015, 0, bagG);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.013, 8, 18, Math.PI), std(0xb0824c, 1));
  handle.position.y = 0.01; bagG.add(handle);
  bagG.traverse(o => { o.castShadow = true; });
  // the COIN (gold, origin at centre)
  coinM = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 20),
    std(0xe8bc3c, 0.3, { metalness: 0.85, roughness: 0.28, envMapIntensity: 1.4 }));
  coinM.castShadow = true; shopStage.add(coinM);
}

// ---------- characters (variety identities from the demo10 factory) ----------
const workerC = makeChar(), fatC = makeChar(), tallC = makeChar(), keeperC = makeChar(), womanC = makeChar();
const blobWorkerC = blob(1.5), blobWheelC = blob(1.15), blobFat = blob(1.5), blobWoman = blob(1.5);
const blobJar = blob(0.42), blobCoin = blob(0.16), blobBag = blob(0.5);
const CHAR_Y = 0.885; // card centre height when feet stand on y=0 (scale 1)
const PXW = 512 / 1.5; // canvas px per world unit at scale 1
function yawTo(mesh, x, z) { mesh.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); }
const ID_WORKER = {
  coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
  hair: '#c68b4e', hairDark: '#a06a34', hairLight: '#e2b06c', moustache: '#b06a28',
};
const ID_FATOLD = { // bus passenger: OLD + FAT, brown coat + flat cap (NOT the boss uniform)
  coat: '#6e4a26', coatLight: '#7d562c', coatDark: '#453014', scarf: false, pockets: false, hat: 'flatcap',
  hair: '#a8a8a4', hairDark: '#7e7e7a', hairLight: '#cfcfcb', moustache: '#9a9a96',
  glasses: true, wrinkles: true, belly: 36, hunch: true, headSX: 1.07, headSY: 0.97,
};
const ID_TALL = { // seated in the bus: tall thin, black hair, navy coat
  coat: '#2c3a5e', coatLight: '#3a4c78', coatDark: '#1a243e', scarf: false, pockets: false, hat: 'none',
  hair: '#26222a', hairDark: '#141116', hairLight: '#453f4c', moustache: null, headSX: 0.86, headSY: 1.14,
};
const ID_KEEPER = { // shopkeeper: medium build, cream apron over dark sleeves
  coat: '#ece1c8', coatLight: '#f6efdb', coatDark: '#c3ab84', scarf: false, pockets: true, hat: 'none',
  hair: '#2e2620', hairDark: '#1a1512', hairLight: '#57493a', moustache: '#3a2c1c',
};
const ID_WOMAN = { // customer: fat, rosy cheeks, plum dress-coat
  coat: '#9c3a5e', coatLight: '#b04a70', coatDark: '#742844', scarf: false, pockets: false, hat: 'none',
  hair: '#4a2c18', hairDark: '#2e1a0e', hairLight: '#6e4526', moustache: null, rosy: true, belly: 22, headSX: 1.13, headSY: 0.93,
};
function drawInto(mesh, opts) { drawChar(mesh.userData.cv.getContext('2d'), opts); mesh.userData.tex.needsUpdate = true; }
const blinkAt = (f, per, at) => (f % per === at || f % per === at + 1);

// ---------- FOOT-LOCK WALK ----------
// True foot-lock: during a foot's STANCE phase its offset moves backward
// at exactly the body's ground speed (derivative = -1), so the planted
// foot never slides; during SWING it arcs forward with lift. `dist` is
// the total distance travelled (any monotonic function of time works —
// ease the distance and the feet stay locked through the ease too).
function walkState(dist, cycle, liftPx = 26) {
  let u = (dist % cycle) / cycle; if (u < 0) u += 1;
  const foot = ph => {
    let v = u + ph; if (v >= 1) v -= 1;
    if (v < 0.5) { const s = v / 0.5; return { off: (0.25 - 0.5 * s) * cycle, lift: 0 }; } // stance: +cycle/4 -> -cycle/4, slope -1
    const s = (v - 0.5) / 0.5; return { off: (-0.25 + 0.5 * s) * cycle, lift: Math.sin(s * Math.PI) }; // swing
  };
  const A = foot(0), B = foot(0.5);
  return {
    stepA: A.off * PXW, stepB: B.off * PXW,
    footLA: A.lift * liftPx, footLB: B.lift * liftPx,
    kneeA: A.lift * 16, kneeB: B.lift * 16,
    bob: -0.02 * (0.5 + 0.5 * Math.cos(u * Math.PI * 4)), // lowest at double support
    swing: Math.sin(u * Math.PI * 2),
  };
}
const IDLE_LEGS = { spread: 44, kneeA: 0, kneeB: 0, stepA: 0, stepB: 0, footLA: 0, footLB: 0 };

// ---------- PHYSICS (pure functions / deterministic frame-stepped sims) ----------
const GRAV = 10.9; // world units / s^2 (≈9.8 m/s^2 at this film's scale)
// Bouncing fall: frame-stepped from the drop frame — returns height,
// time since last impact (for squash) and whether it has settled.
function bounceSim(f, f0, y0, floorY, e) {
  let y = y0, vy = 0, lastHit = -99, settled = false;
  const dt = 1 / FPS;
  for (let i = f0; i <= f; i++) {
    if (i > f0 && !settled) {
      vy -= GRAV * dt; y += vy * dt;
      if (y <= floorY) {
        y = floorY; lastHit = i;
        vy = -vy * e;
        if (Math.abs(vy) < 0.55) { vy = 0; settled = true; }
      }
    }
  }
  return { y, settled, hitAge: f - lastHit };
}
// Friction slide on a surface: position + speed at time t (seconds).
function slideState(x0, v0, decel, t) {
  const ts = v0 / decel;
  if (t >= ts) return { x: x0 + v0 * v0 / (2 * decel), v: 0, stopped: true };
  return { x: x0 + v0 * t - 0.5 * decel * t * t, v: v0 - decel * t, stopped: false };
}
// Damped-spring dip (bus suspension): starts at frame f0, amplitude A.
function springDip(f, f0, A) {
  const n = f - f0; if (n < 0) return 0;
  return -A * Math.exp(-n / 11) * Math.sin(n * 0.24);
}

// ---------- TRACKING CAMERA ----------
// Critically-damped spring (SmoothDamp) chase: the camera has a TARGET
// (the acting character / prop) and eases toward the desired framing
// with look-ahead along the target's velocity. Simulated from the scene
// start on every call, so renderFrame(f) stays a pure function of f.
function springStep(cur, vel, tgt, smoothTime) {
  const dt = 1 / FPS, om = 2 / Math.max(0.05, smoothTime);
  const x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const out = [0, 0, 0], nv = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const ch = cur[i] - tgt[i];
    const tmp = (vel[i] + om * ch) * dt;
    nv[i] = (vel[i] - om * tmp) * e;
    out[i] = tgt[i] + (ch + tmp) * e;
  }
  return [out, nv];
}
function trackCam(sceneStart, f, targetFn, stPos = 0.42, stLook = 0.27) {
  let pos = null, look = null, pv = [0, 0, 0], lv = [0, 0, 0];
  for (let i = sceneStart; i <= f; i++) {
    const tg = targetFn(i);
    if (!pos) { pos = [...tg.des]; look = [...tg.lk]; }
    [pos, pv] = springStep(pos, pv, tg.des, stPos);
    [look, lv] = springStep(look, lv, tg.lk, stLook);
  }
  return { pos, look };
}
function applyCam(f, cam) {
  const t = f / FPS;
  camera.position.set(
    cam.pos[0] + Math.sin(t * 1.31) * 0.012,   // handheld life (±~2px)
    cam.pos[1] + Math.sin(t * 1.73 + 1.2) * 0.009,
    cam.pos[2]);
  camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
  camera.rotation.z += 0.01 * Math.sin(t * 0.45);
}

// ---------- SCENE A (f0-101): train platform — rip + roll, camera on the worker ----------
function workerAX(lf) {
  if (lf < 31) return -0.34;
  if (lf < 40) return -0.34 - 0.24 * seg(lf, 31, 40);        // stumble back
  if (lf < 46) return -0.58;
  if (lf < 94) return -0.58 + 1.97 * ease((lf - 46) / 48);   // foot-locked walk to the wheel
  return 1.39;
}
function heaveEnv(lf) {
  let e = 0;
  for (const t0 of [6, 16, 25]) { const a = lf - t0; if (a >= 0 && a < 9) e = Math.max(e, Math.sin(a / 9 * Math.PI)); }
  if (lf >= 31 && lf < 42) e = Math.max(e, Math.exp(-(lf - 31) / 4));
  return e;
}
// the freed wheel: ballistic pop (gravity), rim bounces (e=0.38, vx loss),
// then rolling WITHOUT slipping (omega = v/r) against friction until stop.
function wheelA(lf) {
  const R = HUB_Y + 0.036;
  if (lf < 31) return { x: 0.26, y: R, rotZ: 0, vx: 0, stopF: -1 };
  let x = 0.26, y = R, vx = 2.05, vy = 2.35, th = 0, om = 0, grounded = false, stopF = -1;
  const dt = 1 / FPS;
  for (let i = 31; i < lf; i++) {
    vy -= GRAV * dt; x += vx * dt; y += vy * dt;
    if (y <= R) {
      y = R;
      if (vy < 0) { vy = -vy * 0.38; vx *= 0.86; if (Math.abs(vy) < 0.5) { vy = 0; grounded = true; } }
    }
    if (grounded) { om = vx / (HUB_Y + 0.036); vx = Math.max(0, vx - 1.5 * dt); if (vx === 0 && stopF < 0) stopF = i; }
    th += om * dt;
  }
  return { x, y, rotZ: -th, vx, stopF };
}
const dustA = [];
{
  const dm = new THREE.MeshStandardMaterial({ color: 0xd8c39a, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.03, 10, 8), dm.clone());
    scene.add(d); dustA.push(d);
  }
}
const tgA = lf => {
  const wx = workerAX(lf), wh = wheelA(lf), ef = heaveEnv(lf);
  const ahead = lf >= 31 ? Math.min(0.55, Math.max(0, (wh.x - wx)) * 0.22) : 0;
  const roll = seg(lf, 31, 45) * (1 - seg(lf, 82, 101));
  return { des: [wx - 1.2 + ahead * 0.25, 1.5, 4.5 - 0.3 * ef + 0.25 * roll], lk: [wx + 0.12 + ahead * 0.45, 1.08, 1.3] };
};
function updateA(f) {
  const lf = f;
  const wx = workerAX(lf), wh = wheelA(lf);
  // wheel
  wheel.position.set(wh.x, wh.y, 1.50);
  wheel.rotation.z = wh.rotZ + (lf < 31 ? Math.sin(lf * 0.9) * 0.02 * heaveEnv(lf) : 0);
  wheel.rotation.x = wh.stopF > 0 && lf > wh.stopF ? 0.05 * Math.sin((lf - wh.stopF) * 0.45) * Math.exp(-(lf - wh.stopF) / 10) : 0;
  if (wheel.userData.ghosts) wheel.userData.ghosts.visible = lf >= 31 && wh.vx > 0.4;
  wheel.scale.setScalar(1.07);
  const jolt = lf >= 31 ? Math.exp(-(lf - 31) / 7) * Math.sin((lf - 31) * 1.4) : 0;
  train.position.y = jolt * 0.03;
  blobWheelC.position.set(wh.x - 0.08, 0.02, 1.5);
  blobWheelC.material.opacity = Math.max(0.3, 0.95 - (wh.y - (HUB_Y + 0.036)) * 1.2);
  dustA.forEach((d, i) => {
    const born = i < 3 ? 31 : 44, age = (lf - born) / 14;
    if (age >= 0 && age <= 1) {
      d.visible = true; d.material.opacity = 0.26 * (1 - age); d.scale.setScalar(0.6 + age * 1.7);
      d.position.set(wheelA(born).x + (i - 1) * 0.16, 0.15 + age * 0.3, 1.55);
    } else { d.material.opacity = 0; d.visible = false; }
  });
  // worker pose by phase
  let o;
  const base = { ...ID_WORKER, spread: 120, ...IDLE_LEGS, spread: 120, squash: 1, sweat: 0, blink: false };
  if (lf < 31) { // strain: anticipation crouch, then three heaves on the wheel
    const crouch = lf < 5 ? Math.sin(lf / 5 * Math.PI * 0.5) : 1;
    let lean = 10 + 7 * crouch, squash = 1 - 0.06 * (1 - crouch) - 0.02, sweat = Math.min(1, lf / 20);
    for (const t0 of [6, 16, 25]) { const a = lf - t0; if (a >= 0 && a < 9) { const s = Math.sin(a / 9 * Math.PI); lean += 5 * s; squash -= 0.045 * s; } }
    o = { ...base, lean, squash, spread: 162, kneeA: -7, kneeB: 22, handL: [368, 462], handR: [430, 452], gripL: true, gripR: true, brow: 'strain', mouth: 'grit', lid: 0.15, look: -0.35, lookY: -0.6, sweat };
  } else if (lf < 46) { // shock + backpedal stumble (foot-locked, reversed)
    const dist = Math.abs(wx - (-0.34));
    const ws = walkState(dist, 0.5, 18);
    const shock = lf < 40;
    o = { ...base, lean: shock ? -7 : 1, squash: shock ? 1.05 : 1, spread: 95, stepA: -ws.stepA, stepB: -ws.stepB, footLA: ws.footLA, footLB: ws.footLB, kneeA: ws.kneeA, kneeB: ws.kneeB, handL: shock ? [370, 402] : [330, 430], handR: shock ? [402, 378] : [300, 430], brow: shock ? 'shock' : 'relaxed', mouth: shock ? 'o' : 'grin', lid: shock ? 0 : 0.18, look: 0.5, lookY: 0, sweat: 0.4 };
    workerC.position.y = CHAR_Y + ws.bob;
  } else if (lf < 94) { // walk to the wheel — true foot-lock from travelled distance
    const dist = wx - (-0.58);
    const ws = walkState(dist, 0.62, 30);
    o = { ...base, lean: 5 + ws.swing * 1.2, squash: 1, spread: 30, stepA: ws.stepA, stepB: ws.stepB, footLA: ws.footLA, footLB: ws.footLB, kneeA: ws.kneeA, kneeB: ws.kneeB, handL: [215 - ws.swing * 13, 445], handR: [300 + ws.swing * 13, 445], brow: 'relaxed', mouth: 'grin', lid: 0.2, look: 0.45, lookY: -0.1, sweat: 0.15, blink: blinkAt(lf, 105, 70) };
    workerC.position.y = CHAR_Y + ws.bob;
  } else { // bend + grip the freed wheel (anticipation -> effort)
    const k = seg(lf, 94, 101);
    o = { ...base, lean: 3 + 11 * k, squash: 1 - 0.045 * k, spread: 74, kneeA: -4, kneeB: 8, handL: [300 + 70 * k, 430 + 34 * k], handR: [330 + 100 * k, 430 + 22 * k], gripL: k > 0.8, gripR: k > 0.8, brow: k > 0.5 ? 'strain' : 'relaxed', mouth: k > 0.5 ? 'grit' : 'grin', lid: 0.16, look: 0.55, lookY: 0.3, sweat: 0.3 * k };
    workerC.position.y = CHAR_Y;
  }
  if (lf < 31 || lf >= 46) { if (!(lf >= 46 && lf < 94)) workerC.position.y = CHAR_Y; }
  drawInto(workerC, o);
  workerC.position.x = wx; workerC.position.z = 1.55;
  blobWorkerC.position.set(wx - 0.1, 0.02, 1.55);
  const cam = trackCam(0, lf, tgA, 0.40, 0.26);
  applyCam(lf, cam);
  yawTo(workerC, wx, 1.55);
  wheel.rotation.y = Math.atan2(camera.position.x - wh.x, camera.position.z - 1.5) * 0.6;
}

// ---------- SCENE B (f102-201): bus stop — old fat man boards ----------
function fatBX(lb) { return lb < 60 ? BX - 0.19 + 1.89 * ease(lb / 60) : BX + 1.7; }
function fatBZ(lb) {
  if (lb < 64) return 2.35;
  if (lb < 78) return 2.35 - 1.10 * seg(lb, 64, 78);
  if (lb < 86) return 1.25 - 0.43 * seg(lb, 78, 86);
  return 0.82;
}
function fatFeetY(lb) { return 0.17 * seg(lb, 68, 76) + 0.17 * seg(lb, 78, 86); }
const tgB = lb => {
  const mx = fatBX(lb), mz = fatBZ(lb);
  const vel = lb < 60 ? (fatBX(Math.min(60, lb + 1)) - fatBX(lb)) * FPS : 0;
  const board = seg(lb, 58, 86);
  return { des: [mx - 1.35 + vel * 0.3, 1.52, mz + 2.3 - 0.55 * board], lk: [mx + vel * 0.35, 1.1 - 0.06 * board, mz - 0.5] };
};
function updateB(lb) {
  const mx = fatBX(lb), mz = fatBZ(lb), fy = fatFeetY(lb);
  // door + suspension (body dips on the step, then again as his weight lands inside)
  const doorOpen = clamp01(seg(lb, 52, 66) - seg(lb, 88, 97));
  busDoor.position.x = 1.7 + 0.82 * doorOpen;
  busBody.position.y = springDip(lb, 76, 0.02) + springDip(lb, 84, 0.055);
  busBody.rotation.z = springDip(lb, 84, 0.006);
  // fat old man
  let o;
  if (lb < 60) {
    const dist = 1.89 * ease(lb / 60);
    const ws = walkState(dist, 0.54, 20);
    const settle = seg(lb, 56, 60); // feet settle as he arrives (ease-out speed ~0)
    o = { ...ID_FATOLD, lean: 6 + ws.swing, squash: 1, spread: 30 + (44 - 30) * settle, stepA: ws.stepA * (1 - settle), stepB: ws.stepB * (1 - settle), footLA: ws.footLA * (1 - settle), footLB: ws.footLB * (1 - settle), kneeA: ws.kneeA, kneeB: ws.kneeB, handL: [172, 438 + ws.swing * 6], handR: [340, 438 - ws.swing * 6], brow: 'relaxed', mouth: 'flat', lid: 0.35, look: 0.5, lookY: 0, sweat: 0, blink: blinkAt(lb, 103, 20) };
    fatC.position.y = fy + CHAR_Y + ws.bob * (1 - settle);
  } else if (lb < 64) {
    o = { ...ID_FATOLD, lean: 5, squash: 1, ...IDLE_LEGS, handL: [176, 436], handR: [336, 436], brow: 'relaxed', mouth: 'flat', lid: 0.38, look: 0.25, lookY: 0.25, sweat: 0, blink: false };
    fatC.position.y = fy + CHAR_Y;
  } else if (lb < 86) { // step UP: foot to step 1, foot to the bus floor — risers respected
    const liftR = lb >= 66 && lb < 76 ? Math.sin((lb - 66) / 10 * Math.PI) * 48 : 0;
    const liftL = lb >= 76 && lb < 86 ? Math.sin((lb - 76) / 10 * Math.PI) * 48 : 0;
    o = { ...ID_FATOLD, lean: 9, squash: 0.99, spread: 30, kneeA: liftL * 0.35, kneeB: liftR * 0.35, stepA: 6, stepB: -6, footLA: liftL, footLB: liftR, handL: [190, 418], handR: [330, 414], brow: 'strain', mouth: 'flat', lid: 0.3, look: 0.15, lookY: 0.45, sweat: 0.25, blink: false };
    fatC.position.y = fy + CHAR_Y;
  } else {
    const dip = lb < 90 ? 0.985 : 1;
    o = { ...ID_FATOLD, lean: 4, squash: dip, ...IDLE_LEGS, handL: [180, 440], handR: [332, 440], brow: 'relaxed', mouth: 'grin', lid: 0.35, look: 0, lookY: 0, sweat: 0, blink: blinkAt(lb, 103, 92) };
    fatC.position.y = fy + CHAR_Y;
  }
  drawInto(fatC, o);
  fatC.position.x = mx; fatC.position.z = mz;
  blobFat.position.set(mx - 0.1, fy + 0.02, mz);
  blobFat.material.opacity = lb > 86 ? 0.4 : 0.9;
  // tall thin man, seated inside, seen through the window glass
  drawInto(tallC, { ...ID_TALL, lean: 1, squash: 1, ...IDLE_LEGS, handL: [196, 436], handR: [322, 436], brow: 'stern', mouth: 'flat', lid: 0.5, look: -0.3, lookY: 0.05, sweat: 0, blink: blinkAt(lb, 97, 30) });
  tallC.position.set(BX + 0.95, 1.26, 0.6);
  tallC.scale.setScalar(0.85);
  const cam = trackCam(102, 102 + lb, i => tgB(i - 102), 0.30, 0.22);
  applyCam(102 + lb, cam);
  yawTo(fatC, mx, mz); yawTo(tallC, BX + 0.95, 0.6);
}

// ---------- SCENE C (f202-299): shop — jar slide, coin drop, bag carry ----------
const KEEPER_X = SX - 0.85, WOMAN_X0 = SX + 1.15, BAG_X = SX + 0.92;
function jarState(lc) {
  const x0 = SX - 0.55;
  if (lc < 14) return { x: x0, v: 0, moving: false };
  const s = slideState(x0, 2.6, 3.1, (lc - 14) / FPS);
  return { x: s.x, v: s.v, moving: !s.stopped };
}
function coinState(lc) {
  if (lc < 32) return { y: 1.078, rot: 0, squash: 1, settled: false, falling: false };
  const s = bounceSim(lc, 32, 1.058, 0.05, 0.48);
  let settleF = -1;
  for (let i = 32; i <= 299; i++) { if (bounceSim(i, 32, 1.058, 0.05, 0.48).settled) { settleF = i; break; } }
  let rot = (lc - 32) * 0.33;
  if (s.settled && settleF > 0) { const target = Math.round(rot / Math.PI) * Math.PI; rot = target + (rot - target) * (1 - seg(lc, settleF, settleF + 8)); }
  return { y: s.y, rot, squash: s.hitAge <= 1 ? 0.5 : 1, settled: s.settled, falling: true };
}
function womanX(lc) { return lc < 64 ? WOMAN_X0 : WOMAN_X0 + 1.05 * ease((lc - 64) / 33); }
// her right-hand canvas target across the scene (reach -> lift -> carry)
function womanHandR(lc) {
  const L2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  if (lc < 40) return [318, 430];
  if (lc < 48) return L2([318, 430], [340, 168], seg(lc, 40, 48));
  if (lc < 56) return L2([340, 168], [348, 322], seg(lc, 48, 56));
  let h = [348, 336 + 14 * seg(lc, 52, 58)]; // the bag's weight pulls the arm down
  if (lc >= 64) { const ws = walkState(womanX(lc) - WOMAN_X0, 0.54, 24); h = [h[0] + ws.swing * 4, h[1] + Math.abs(ws.swing) * 5]; }
  return h;
}
function bagState(lc) {
  const flipSgn = lc < 57 ? -1 : 1;
  if (lc < 46) return { x: BAG_X, y: 1.43, z: 0.78, rot: 0, carried: false };
  const hr = womanHandR(lc);
  const hx = womanX(lc) + (hr[0] - 256) / PXW * (lc < 64 ? flipSgn : 1);
  const hy = CHAR_Y + (320 - hr[1]) / PXW - 0.01;
  const k = seg(lc, 48, 54);
  const z = 0.78 + (1.88 - 0.78) * seg(lc, 48, 58);
  let rot = 0;
  if (lc >= 64) { const dist = womanX(lc) - WOMAN_X0; const u = ((dist % 0.54) + 0.54) % 0.54 / 0.54; rot = -0.12 * Math.sin(u * Math.PI * 2 - 0.7); }
  return { x: BAG_X + (hx - BAG_X) * k, y: 1.43 + (hy - 1.43) * k, z, rot, carried: lc >= 52 };
}
const tgC = lc => {
  if (lc < 12) return { des: [KEEPER_X - 1.25, 1.52, 4.3], lk: [KEEPER_X + 0.15, 1.08, 0.35] };
  if (lc < 40) { const jx = jarState(lc).x; return { des: [jx - 0.85, 1.44, 3.55], lk: [jx, 1.14, 0.5] }; }
  const wx = womanX(lc);
  const vel = lc >= 64 ? (womanX(Math.min(97, lc + 1)) - womanX(lc)) * FPS : 0;
  return { des: [wx - 1.2 + vel * 0.3, 1.55, 4.35], lk: [wx + 0.05 + vel * 0.35, 1.1, 1.1] };
};
function updateC(lc) {
  const js = jarState(lc), cs = coinState(lc), bs = bagState(lc), wx = womanX(lc);
  // jar: friction slide across the counter (tilt fights the deceleration)
  jarG.position.set(js.x, 1.07, 0.55);
  jarG.rotation.z = js.moving ? -0.05 * (js.v / 2.6) - 0.025 * Math.sin(lc * 2.2) * (js.v / 2.6)
    : (lc > 39 && lc < 48 ? 0.018 * Math.sin((lc - 39) * 1.4) * Math.exp(-(lc - 39) / 3) : 0);
  blobJar.position.set(js.x, 1.075, 0.55);
  // coin: gravity fall, two bounces with squash, settles flat
  coinM.position.set(SX + 0.12 + Math.min(0.1, Math.max(0, (lc - 32)) * 0.004), cs.y, cs.falling ? 1.14 : 0.92);
  coinM.rotation.x = cs.rot;
  coinM.scale.set(cs.squash < 1 ? 1.15 : 1, cs.squash, cs.squash < 1 ? 1.15 : 1);
  blobCoin.position.set(coinM.position.x, 0.02, coinM.position.z);
  blobCoin.material.opacity = clamp01(0.9 - (cs.y - 0.05) * 0.55);
  blobCoin.visible = lc >= 30;
  // bag
  bagG.position.set(bs.x, bs.y, bs.z);
  bagG.rotation.z = bs.rot;
  blobBag.position.set(bs.x, bs.carried ? 0.02 : 1.075, bs.z);
  // shopkeeper
  let kHandR = [352, 252], kLean = 2, kLook = 0.4;
  if (lc >= 10 && lc < 15) { const k = seg(lc, 10, 15); kHandR = [352 + 24 * k, 252 - 8 * k]; kLean = 2 + 5 * k; }
  else if (lc >= 15 && lc < 24) { const k = seg(lc, 15, 24); kHandR = [376 - 54 * k, 244 + 52 * k]; kLean = 7 - 5 * k; }
  else if (lc >= 24) { kHandR = [322, 296]; kLean = 2.5; }
  kLook = lc < 40 ? Math.max(-0.2, Math.min(0.8, (js.x - KEEPER_X) * 0.55)) : 0.75;
  drawInto(keeperC, { ...ID_KEEPER, lean: kLean, squash: 1, ...IDLE_LEGS, handL: [205, 395], handR: kHandR, brow: 'relaxed', mouth: lc >= 10 && lc < 17 ? 'o' : 'grin', lid: 0.22, look: kLook, lookY: 0.1, sweat: 0, blink: blinkAt(lc, 107, 44) });
  keeperC.position.set(KEEPER_X, CHAR_Y, 0.0);
  // customer: reach, lift (arm dips under the weight), turn, walk off
  const flip = lc < 57 ? -1 : lc < 64 ? -1 + 2 * seg(lc, 57, 64) : 1;
  let wo;
  if (lc < 64) {
    wo = { ...ID_WOMAN, lean: lc >= 52 ? -3 : 0, squash: lc >= 52 ? 0.99 : 1, ...IDLE_LEGS, spread: 40, handL: [190, 445], handR: womanHandR(lc), brow: 'relaxed', mouth: lc >= 48 ? 'smile' : 'grin', lid: 0.25, look: 0.55, lookY: lc >= 40 && lc < 56 ? 0.25 : 0, sweat: 0, blink: blinkAt(lc, 101, 12) };
    womanC.position.y = CHAR_Y;
  } else {
    const dist = wx - WOMAN_X0;
    const ws = walkState(dist, 0.54, 24);
    wo = { ...ID_WOMAN, lean: 4.5 - 3, squash: 0.99, spread: 30, stepA: ws.stepA, stepB: ws.stepB, footLA: ws.footLA, footLB: ws.footLB, kneeA: ws.kneeA, kneeB: ws.kneeB, handL: [196 - ws.swing * 10, 445], handR: womanHandR(lc), brow: 'relaxed', mouth: 'smile', lid: 0.25, look: 0.55, lookY: 0.1, sweat: 0, blink: blinkAt(lc, 101, 80) };
    womanC.position.y = CHAR_Y + ws.bob;
  }
  drawInto(womanC, wo);
  womanC.position.x = wx; womanC.position.z = 1.7;
  womanC.scale.x = flip;
  blobWoman.position.set(wx - 0.1, 0.02, 1.7);
  const cam = trackCam(202, 202 + lc, i => tgC(i - 202), 0.32, 0.24);
  applyCam(202 + lc, cam);
  yawTo(keeperC, KEEPER_X, 0.0);
  womanC.rotation.y = Math.atan2(camera.position.x - wx, camera.position.z - 1.7);
}

// ---------- main ----------
function update(f) {
  const sc = f < 102 ? 0 : f < 202 ? 1 : 2;
  const stageX = sc === 0 ? 0 : sc === 1 ? BX : SX;
  sun.position.set(stageX + 5, 8, 4);
  sun.target.position.set(stageX, 0, 0); sun.target.updateMatrixWorld();
  train.visible = sc === 0; wheel.visible = sc === 0; tire.visible = false;
  if (skyMesh) skyMesh.visible = sc === 0;
  if (moonMesh) moonMesh.visible = false;
  bldgs.forEach(b => { b.visible = sc === 0; });
  busStage.visible = sc === 1; shopStage.visible = sc === 2;
  workerC.visible = sc === 0; fatC.visible = sc === 1; tallC.visible = sc === 1;
  keeperC.visible = sc === 2; womanC.visible = sc === 2;
  blobWorkerC.visible = sc === 0; blobWheelC.visible = sc === 0;
  blobFat.visible = sc === 1; blobWoman.visible = sc === 2;
  blobJar.visible = sc === 2; blobCoin.visible = sc === 2; blobBag.visible = sc === 2;
  dustA.forEach(d => { d.visible = sc === 0; });
  if (grainMesh) grainMesh.material = grainMats[f % 4];
  camera.fov = 42; camera.updateProjectionMatrix();
  if (sc === 0) updateA(f); else if (sc === 1) updateB(f - 102); else updateC(f - 202);
}
window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
