// Train Tires — 13s style-match cut (Timeless moments / Ricks Clips format)
// Inked 3D world (three.js) + flat 2D canvas characters as unlit billboards.
// Deterministic: window.renderFrame(f) renders frame f of 0..389 (30 fps).
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 2188; // FULL FILM: 72.93s x 30fps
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
// dust puffs (real 3D spheres, soft)
const dusts = [];
{
  const dm = new THREE.MeshStandardMaterial({ color: 0xd8c39a, transparent: true, opacity: 0, roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09 + Math.random() * 0.08, 10, 8), dm.clone());
    d.position.set(HUB_X - 0.3 + Math.random() * 0.6, 0.16, 1.3 + Math.random() * 0.35);
    scene.add(d); dusts.push(d);
  }
}
// V8: sweat drops that fly off the worker's head on the rip surge
const flyDrops = [];
{
  const fm = new THREE.MeshBasicMaterial({ color: 0x8fd0f7 });
  for (let i = 0; i < 2; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.035 - i * 0.008, 8, 8), fm);
    d.visible = false; d.scale.y = 1.5; scene.add(d); flyDrops.push(d);
  }
}
// V8: little dust puffs kicked up by the boss's walk-off steps (S4)
const stepDusts = [];
{
  const dm = new THREE.MeshStandardMaterial({ color: 0xd8c39a, transparent: true, opacity: 0, roughness: 1 });
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), dm.clone());
    scene.add(d); stepDusts.push(d);
  }
}
// steam wisps at the train roof (living environment)
const wisps = [];
{
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.5, depthWrite: false }));
    s.position.set(-4.5 + i * 0.3, 3.7, 0.2); s.userData.ph = i * 1.7;
    scene.add(s); wisps.push(s);
  }
}
// foreground parallax: signal post the camera glides past
{
  signalGroup = new THREE.Group(); scene.add(signalGroup);
  const postM = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.7 });
  box(0.14, 2.6, 0.14, postM, -4.6, 1.3, 2.3, signalGroup);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x37e08b, emissive: 0x1d9e57, emissiveIntensity: 1.4 }));
  lamp.position.set(-4.6, 2.45, 2.3); signalGroup.add(lamp);
  box(0.5, 0.34, 0.1, postM, -4.6, 2.45, 2.22, signalGroup);
}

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
  if (mode === 'strain') { by = 164; inner = -13; outer = 4; arc = -4; len = 18; }  // inner ends UP (worried ∧), reference frame_0003 — never angry slabs
  else if (mode === 'shock') { by = 150; inner = -3; outer = -3; arc = -6; }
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
}
function drawHat(g, kind) {
  if (kind === 'none') return;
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
    g.beginPath();
    g.moveTo(204, shY - 2);
    g.quadraticCurveTo(256, shY - 22, 308, shY - 2);            // neckline dip
    g.quadraticCurveTo(332, shY + 4, 334, shY + 34);            // rounded right shoulder roll
    g.quadraticCurveTo(335, midY - 26, 324, midY);              // right side tapering to the waist
    g.quadraticCurveTo(330, midY + 44, 330, hemY - 8);          // waist flaring out to the hem
    g.quadraticCurveTo(256, hemY + 16, 182, hemY - 8);          // curved hem
    g.quadraticCurveTo(182, midY + 44, 188, midY);              // left side up from the hem
    g.quadraticCurveTo(177, midY - 26, 178, shY + 34);          // left waist taper
    g.quadraticCurveTo(180, shY + 4, 204, shY - 2);             // rounded left shoulder roll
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
  g.save();
  g.translate(256, 296); g.rotate(-o.lean * 0.55 * Math.PI / 180); g.translate(-256, -296);
  drawFace(g, o);
  drawHat(g, o.hat);
  g.restore();
  g.restore();
}

const worker = makeChar();
const boss = makeChar();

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
const blobWorker = blob(1.5), blobBoss = blob(1.5), blobWheel = blob(1.15), blobTire = blob(1.15);

// V7 CAST SHADOW: a soft dark SILHOUETTE blob thrown onto the train face
// behind each character (sun is upper-right, so it falls lower-left of the
// figure) — real depth between the flat cards and the backdrop, beyond the
// floor contact ellipse.
const castTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 160;
  const x = c.getContext('2d');
  x.save(); x.translate(64, 80); x.scale(1, 160 / 128);
  const rg = x.createRadialGradient(0, 0, 6, 0, 0, 62);
  // V9: bigger, softer throw — the alpha melts out over a wider radius
  rg.addColorStop(0, 'rgba(26,12,5,0.46)'); rg.addColorStop(0.45, 'rgba(26,12,5,0.24)'); rg.addColorStop(0.75, 'rgba(26,12,5,0.08)'); rg.addColorStop(1, 'rgba(26,12,5,0)');
  x.fillStyle = rg; x.beginPath(); x.arc(0, 0, 62, 0, 7); x.fill(); x.restore();
  return new THREE.CanvasTexture(c);
})();
function castShadow() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 3.05),
    new THREE.MeshBasicMaterial({ map: castTex, transparent: true, depthWrite: false }));
  m.position.set(0, 0.95, 0.68); m.rotation.z = -0.05; m.renderOrder = 1; scene.add(m); return m;
}
const castWorker = castShadow(), castBoss = castShadow();
// V9: the loose wheel/tire throws its own soft contact shade onto the
// train face where it leans/touches (smaller throw of the same texture)
const castWheel = castShadow(); castWheel.scale.setScalar(0.52);

// V9: TRAIN BASE SHADOW — a long soft occlusion band the train throws
// onto the ground along its base (dark at the wall, melting toward the
// viewer), grounding the whole consist like the reference's painting
const trainBaseShadow = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const x = c.getContext('2d');
  const lg = x.createLinearGradient(0, 0, 0, 128);
  lg.addColorStop(0, 'rgba(28,14,4,0.58)'); lg.addColorStop(0.45, 'rgba(28,14,4,0.26)'); lg.addColorStop(1, 'rgba(28,14,4,0)');
  x.fillStyle = lg; x.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(19, 1.25),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.012, 1.12); m.renderOrder = 1; scene.add(m); return m;
})();

// V9: warm LIGHT POOL texture — soft radial glow decal for night shots
const poolTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const rg = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  rg.addColorStop(0, 'rgba(255,196,110,0.85)'); rg.addColorStop(0.5, 'rgba(255,170,80,0.34)'); rg.addColorStop(1, 'rgba(255,160,70,0)');
  x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
function lightPool(w, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62),
    new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}

// ---------- S5: night steel train (grey, angry passengers, screech wheel) ----------
const nightTrain = new THREE.Group(); scene.add(nightTrain); nightTrain.visible = false;
const ntWheels = [];
let ntHero = null;
function angryWindowTex(v) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 96;
  const x = c.getContext('2d');
  const wg = x.createLinearGradient(0, 0, 0, 96);
  wg.addColorStop(0, '#ffe3a1'); wg.addColorStop(0.55, '#ffb45e'); wg.addColorStop(1, '#c96a24');
  x.fillStyle = wg; x.fillRect(0, 0, 128, 96);
  x.fillStyle = 'rgba(255,255,230,0.5)'; x.fillRect(0, 0, 128, 10);
  // passenger face (the format's face system, shrunk into the window)
  x.save(); x.translate(64, 52);
  x.beginPath(); x.moveTo(-21, -26); x.lineTo(21, -26); x.lineTo(21, 24); x.quadraticCurveTo(0, 34, -21, 24); x.closePath();
  x.fillStyle = '#fdfbf7'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK_HEX; x.stroke();
  x.strokeStyle = INK_HEX; x.fillStyle = INK_HEX; x.lineCap = 'round';
  if (v === 0) { // squeezed >_< eyes + open shout mouth
    x.lineWidth = 5;
    x.beginPath(); x.moveTo(-16, -6); x.lineTo(-5, 0); x.lineTo(-16, 6); x.stroke();
    x.beginPath(); x.moveTo(16, -6); x.lineTo(5, 0); x.lineTo(16, 6); x.stroke();
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(-13, -16); x.lineTo(-4, -12); x.stroke();
    x.beginPath(); x.moveTo(13, -16); x.lineTo(4, -12); x.stroke();
    x.beginPath(); x.ellipse(0, 16, 7, 10, 0, 0, 7); x.fillStyle = '#7a1f1f'; x.fill();
  } else if (v === 1) { // grey hair, half-lidded fury, flat mouth
    x.fillStyle = '#b9b9b4'; x.fillRect(-21, -26, 42, 9);
    x.lineWidth = 5;
    x.beginPath(); x.moveTo(-15, -4); x.lineTo(-4, -4); x.stroke();
    x.beginPath(); x.moveTo(4, -4); x.lineTo(15, -4); x.stroke();
    x.beginPath(); x.arc(-9, 3, 3, 0, 7); x.fill(); x.beginPath(); x.arc(9, 3, 3, 0, 7); x.fill();
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(-12, -15); x.lineTo(-3, -11); x.stroke();
    x.beginPath(); x.moveTo(12, -15); x.lineTo(3, -11); x.stroke();
    x.beginPath(); x.moveTo(-8, 18); x.lineTo(8, 18); x.stroke();
  } else { // hands clamped over ears, worried-angry
    x.beginPath(); x.arc(-24, 2, 8, 0, 7); x.fillStyle = '#fdfbf7'; x.fill(); x.lineWidth = 4; x.stroke();
    x.beginPath(); x.arc(24, 2, 8, 0, 7); x.fill(); x.stroke();
    x.lineWidth = 5;
    x.beginPath(); x.moveTo(-14, -2); x.quadraticCurveTo(-8, -7, -3, -2); x.stroke();
    x.beginPath(); x.moveTo(14, -2); x.quadraticCurveTo(8, -7, 3, -2); x.stroke();
    x.beginPath(); x.arc(-9, 6, 3.4, 0, 7); x.fillStyle = INK_HEX; x.fill();
    x.beginPath(); x.arc(9, 6, 3.4, 0, 7); x.fill();
    x.lineWidth = 5;
    x.beginPath(); x.moveTo(-9, 20); x.quadraticCurveTo(-3, 15, 2, 20); x.quadraticCurveTo(6, 24, 10, 19); x.stroke();
  }
  x.restore();
  x.strokeStyle = 'rgba(40,26,10,0.7)'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 96); x.moveTo(0, 48); x.lineTo(128, 48); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
{
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  const g = cv.getContext('2d');
  const vg = g.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, '#828fa1'); vg.addColorStop(0.45, '#59667a'); vg.addColorStop(1, '#39434f');
  g.fillStyle = vg; g.fillRect(0, 0, 1024, 256);
  const sweep = g.createLinearGradient(0, 256, 1024, 0);
  sweep.addColorStop(0, 'rgba(6,10,20,0.25)'); sweep.addColorStop(1, 'rgba(170,190,230,0.20)');
  g.fillStyle = sweep; g.fillRect(0, 0, 1024, 256);
  for (let x = 24; x < 1024; x += 48) for (const y of [42, 214]) {
    g.fillStyle = 'rgba(10,14,22,0.8)'; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill();
    g.fillStyle = 'rgba(190,205,235,0.8)'; g.beginPath(); g.arc(x - 1.4, y - 1.6, 1.7, 0, 7); g.fill();
  }
  for (let x = 0; x <= 1024; x += 128) {
    g.strokeStyle = 'rgba(8,12,20,0.6)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  const bodyT = new THREE.CanvasTexture(cv); bodyT.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(new THREE.BoxGeometry(17, 1.5, 1.1), new THREE.MeshStandardMaterial({ map: bodyT, roughness: 0.5, metalness: 0.25, envMapIntensity: 0.5 }));
  body.position.set(0, 1.32, 0); nightTrain.add(body); inkEdges(body, 0x10131c, 0.6);
  const band = new THREE.Mesh(new THREE.BoxGeometry(17, 1.25, 1.1), new THREE.MeshStandardMaterial({ color: 0x55534a, roughness: 0.7, envMapIntensity: 0.25 }));
  band.position.set(0, 2.7, 0); nightTrain.add(band); inkEdges(band, 0x10131c, 0.6);
  box(17, 0.09, 1.14, new THREE.MeshStandardMaterial({ color: 0x8a8074, roughness: 0.5, metalness: 0.4 }), 0, 2.03, 0, nightTrain);
  box(16.6, 0.22, 0.95, new THREE.MeshStandardMaterial({ color: 0x1f232b, roughness: 0.85 }), 0, 3.44, 0, nightTrain);
  box(16.6, 0.34, 0.9, new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.95 }), 0, 0.4, 0, nightTrain);
  const winFrameM = new THREE.MeshStandardMaterial({ color: 0x9a958a, roughness: 0.6 });
  const aTex = [angryWindowTex(0), angryWindowTex(1), angryWindowTex(2), angryWindowTex(1), angryWindowTex(0), angryWindowTex(2)];
  for (let i = 0; i < 9; i++) {
    const x = -6.8 + i * 1.7;
    box(1.06, 0.78, 0.04, winFrameM, x, 2.78, FACE_Z - 0.02, nightTrain);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.64), new THREE.MeshBasicMaterial({ map: aTex[i % aTex.length] }));
    glass.position.set(x, 2.78, FACE_Z + 0.005); nightTrain.add(glass);
  }
  // V9: each lit window spills a soft warm pool onto the ground below it
  for (let i = 0; i < 9; i++) {
    const p = lightPool(1.9, 0.34); p.position.set(-6.8 + i * 1.7, 0.02, 1.35); nightTrain.add(p);
  }
  const discM = new THREE.MeshStandardMaterial({ color: 0x232329, roughness: 0.5, metalness: 0.6 });
  for (const wx of [-6.1, -4.7, 4.9, 6.3]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 24), discM);
    d.rotation.x = Math.PI / 2; d.position.set(wx, HUB_Y, 0.42); nightTrain.add(d);
  }
  for (const wx of [-1.6, 2.2]) {
    const w = steelWheel(); w.position.set(wx, HUB_Y, 0.45); nightTrain.add(w); ntWheels.push(w);
    if (wx < 0) ntHero = w;
  }
}
// screech shake-lines at the hero wheel's rail contact
const shakeLines = new THREE.Group(); scene.add(shakeLines); shakeLines.visible = false;
{
  for (let i = 0; i < 6; i++) {
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.36 - i * 0.03, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    const a = -1.0 + i * 0.38;
    ln.position.set(Math.cos(a) * 0.34, Math.abs(Math.sin(a)) * 0.15 + 0.03, 0);
    ln.rotation.z = a + 0.5; shakeLines.add(ln);
  }
}

// ---------- S6: night platform (slab, wall, bench, clock, lamp, sleepers) ----------
const platform = new THREE.Group(); scene.add(platform); platform.visible = false;
let dustMotes = null; const moteBase = []; // V10: S6 lamp dust (filled in the platform build below)
{
  const concT = noiseTex('#5d646f', ['#49505c', '#767e8a', '#3a4049', '#8a919c'], 5400, 512, 10); concT.repeat.set(7, 2);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(22, 0.18, 7.5), new THREE.MeshStandardMaterial({ map: concT, roughness: 1, envMapIntensity: 0.08 }));
  slab.position.set(0, 0.09, 2.4); slab.receiveShadow = true; platform.add(slab);
  const wall = box(22, 3.6, 0.3, new THREE.MeshStandardMaterial({ color: 0x2e3850, roughness: 0.95 }), 0, 1.98, -1.35, platform);
  wall.castShadow = false;
  box(22, 0.14, 0.34, new THREE.MeshStandardMaterial({ color: 0x8f8672, roughness: 0.8 }), 0, 3.72, -1.35, platform);
  for (let i = 0; i < 3; i++) { // dim platform posters
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.25),
      new THREE.MeshBasicMaterial({ color: [0x74506a, 0x4a6a7a, 0x77683f][i] }));
    p.position.set(-3.4 + i * 3.1, 2.15, -1.18); platform.add(p);
  }
  // V10: bench wood gets a real grain canvas (streaks + plank seam + lit top edges)
  const woodM = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#71451f'; x.fillRect(0, 0, 256, 128);
    let sd = 29; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 30; i++) {
      x.strokeStyle = rn() > 0.5 ? 'rgba(40,22,8,0.42)' : 'rgba(178,124,66,0.25)';
      x.lineWidth = 1 + rn() * 1.6;
      const gy = rn() * 128; x.beginPath(); x.moveTo(0, gy);
      x.bezierCurveTo(80, gy + (rn() * 6 - 3), 170, gy + (rn() * 6 - 3), 256, gy + (rn() * 4 - 2)); x.stroke();
    }
    x.fillStyle = 'rgba(26,14,5,0.5)'; x.fillRect(0, 62, 256, 3); // plank seam
    x.fillStyle = 'rgba(255,214,150,0.12)'; x.fillRect(0, 0, 256, 5); x.fillRect(0, 65, 256, 3); // lamp catch on plank tops
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  })();
  const ironM = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.7, metalness: 0.4 });
  box(2.6, 0.09, 0.55, woodM, 0.7, 0.66, 0.85, platform);                    // bench seat (top 0.705)
  const bk = box(2.6, 0.46, 0.07, woodM, 0.7, 1.06, 0.6, platform); bk.rotation.x = -0.16; // bench back
  box(0.08, 0.48, 0.5, ironM, -0.45, 0.42, 0.85, platform);
  box(0.08, 0.48, 0.5, ironM, 1.85, 0.42, 0.85, platform);
  // V10: the bench sleeper's soft shadow on the seat + the bench's own
  // shadow pool on the slab beneath it
  const seatSh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.55),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.5 }));
  seatSh.rotation.x = -Math.PI / 2; seatSh.position.set(0.7, 0.708, 0.87); seatSh.renderOrder = 2; platform.add(seatSh);
  const benchSh = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.25),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.8 }));
  benchSh.rotation.set(-Math.PI / 2, 0, -0.06); benchSh.position.set(0.62, 0.186, 0.95); benchSh.renderOrder = 2; platform.add(benchSh);
  // clock on a pole (reference frames 24-26)
  box(0.09, 2.9, 0.09, ironM, -1.35, 1.63, 0.3, platform);
  const ccv = document.createElement('canvas'); ccv.width = ccv.height = 256;
  const cg2 = ccv.getContext('2d');
  // V10: rich station clock — shaded metal rim, inner shadow, lamp-lit face
  const rimG = cg2.createLinearGradient(30, 20, 226, 236);
  rimG.addColorStop(0, '#4a5262'); rimG.addColorStop(0.45, '#20242e'); rimG.addColorStop(1, '#0e1118');
  cg2.beginPath(); cg2.arc(128, 128, 124, 0, 7); cg2.fillStyle = rimG; cg2.fill();
  const faceG = cg2.createRadialGradient(112, 104, 18, 128, 128, 112);
  faceG.addColorStop(0, '#faf5e4'); faceG.addColorStop(0.75, '#f1ead2'); faceG.addColorStop(1, '#ddd2b2');
  cg2.beginPath(); cg2.arc(128, 128, 109, 0, 7); cg2.fillStyle = faceG; cg2.fill();
  cg2.save(); cg2.beginPath(); cg2.arc(128, 128, 109, 0, 7); cg2.clip();
  const ish = cg2.createRadialGradient(128, 128, 84, 128, 128, 110); // inner shadow ring
  ish.addColorStop(0, 'rgba(74,60,32,0)'); ish.addColorStop(1, 'rgba(74,60,32,0.38)');
  cg2.fillStyle = ish; cg2.fillRect(18, 18, 220, 220);
  const warm = cg2.createLinearGradient(150, 0, 238, 0); // lamp glow washing in from the right
  warm.addColorStop(0, 'rgba(255,182,96,0)'); warm.addColorStop(1, 'rgba(255,182,96,0.20)');
  cg2.fillStyle = warm; cg2.fillRect(18, 18, 220, 220);
  cg2.restore();
  cg2.lineCap = 'round';
  cg2.strokeStyle = 'rgba(255,206,138,0.55)'; cg2.lineWidth = 5;
  cg2.beginPath(); cg2.arc(128, 128, 116, -0.9, 0.75); cg2.stroke(); // warm rim glint (lamp side)
  cg2.strokeStyle = 'rgba(168,202,255,0.30)';
  cg2.beginPath(); cg2.arc(128, 128, 116, Math.PI + 0.5, Math.PI + 1.5); cg2.stroke(); // cool glint, upper left
  cg2.strokeStyle = INK_HEX; cg2.fillStyle = INK_HEX;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    cg2.lineWidth = i % 3 === 0 ? 9 : 5;
    cg2.beginPath();
    cg2.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    cg2.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); cg2.stroke();
  }
  cg2.fillStyle = 'rgba(36,23,38,0.55)';
  for (let i = 0; i < 12; i++) { // minute dots between the hour ticks
    const a = (i + 0.5) * Math.PI / 6;
    cg2.beginPath(); cg2.arc(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94, 2.1, 0, 7); cg2.fill();
  }
  const hand = (a, len, w, dx = 0, dy = 0) => { cg2.lineWidth = w; cg2.lineCap = 'round'; cg2.beginPath(); cg2.moveTo(128 + dx, 128 + dy); cg2.lineTo(128 + dx + Math.cos(a) * len, 128 + dy + Math.sin(a) * len); cg2.stroke(); };
  cg2.strokeStyle = 'rgba(36,23,38,0.28)'; // V10: soft hand shadows first
  hand(-Math.PI / 2 - 0.32, 58, 13, 3.5, 4.5);
  hand(-Math.PI / 2 + 5.5, 88, 9, 3.5, 4.5);
  cg2.strokeStyle = INK_HEX;
  hand(-Math.PI / 2 - 0.32, 58, 13);   // hour, just before 12
  hand(-Math.PI / 2 + 5.5, 88, 9);     // minute
  cg2.strokeStyle = '#8c3b2e'; hand(-Math.PI / 2 + 2.4, 92, 3); // slim second hand
  const capG = cg2.createRadialGradient(124, 124, 1, 128, 128, 12);
  capG.addColorStop(0, '#5a6274'); capG.addColorStop(1, '#14161e');
  cg2.beginPath(); cg2.arc(128, 128, 11, 0, 7); cg2.fillStyle = capG; cg2.fill();
  const clockT = new THREE.CanvasTexture(ccv); clockT.colorSpace = THREE.SRGBColorSpace;
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: clockT, transparent: true }));
  clockFace.position.set(-1.35, 2.98, 0.37); platform.add(clockFace);
  // platform lamp: warm pool of light over the sleepers
  box(0.09, 3.0, 0.09, ironM, 1.45, 1.68, 1.6, platform);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45e, emissiveIntensity: 2.4 }));
  bulb.position.set(1.45, 3.28, 1.6); platform.add(bulb);
  const lampLight = new THREE.PointLight(0xffb45e, 26, 11, 1.7);
  lampLight.position.set(1.45, 3.2, 1.7); platform.add(lampLight);
  const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45e, emissiveIntensity: 1.8 }));
  bulb2.position.set(-4.4, 3.1, -0.5); platform.add(bulb2);
  // V9: soft warm light pools on the platform slab under both lamps
  const pool1 = lightPool(4.4, 0.5); pool1.position.set(1.45, 0.185, 1.6); platform.add(pool1);
  const pool2 = lightPool(3.2, 0.38); pool2.position.set(-4.4, 0.185, -0.5); platform.add(pool2);
  // V10: lamp heads — iron cap + collar over each bulb, a halo glow, a
  // visible cone of light falling to the pool, and a brighter pool core
  const coneTex = (() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 128;
    const x = c.getContext('2d');
    const lg = x.createLinearGradient(0, 0, 0, 128);
    lg.addColorStop(0, 'rgba(255,212,142,0.42)'); lg.addColorStop(0.55, 'rgba(255,192,112,0.13)'); lg.addColorStop(1, 'rgba(255,180,100,0)');
    x.fillStyle = lg; x.fillRect(0, 0, 16, 128);
    return new THREE.CanvasTexture(c);
  })();
  const lampHead = (bx, by, bz, s, op) => {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26 * s, 0.17 * s, 16), ironM);
    cap.position.set(bx, by + 0.19 * s, bz); platform.add(cap);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.075 * s, 0.09 * s, 10), ironM);
    collar.position.set(bx, by + 0.1 * s, bz); platform.add(collar);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.8 * s, 1.8 * s),
      new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 * op, fog: false }));
    halo.position.set(bx, by, bz + 0.03); halo.renderOrder = 4; platform.add(halo);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6 * s, by - 0.2, 24, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.55 * op, fog: false }));
    cone.position.set(bx, (by + 0.18) / 2 + 0.02, bz); cone.renderOrder = 3; platform.add(cone);
  };
  lampHead(1.45, 3.28, 1.6, 1, 1);
  lampHead(-4.4, 3.1, -0.5, 0.78, 0.8);
  const core1 = lightPool(2.1, 0.55); core1.position.set(1.45, 0.19, 1.6); platform.add(core1);
  const core2 = lightPool(1.5, 0.45); core2.position.set(-4.4, 0.19, -0.5); platform.add(core2);
  box(0.08, 2.8, 0.08, ironM, -4.4, 1.58, -0.5, platform);
  // ---------- V10: night depth + atmosphere for S6 ----------
  { // deep blue-teal night sky above the wall: gradient, faint stars, moon
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const x = c.getContext('2d');
    const ng = x.createLinearGradient(0, 0, 0, 256);
    ng.addColorStop(0, '#040814'); ng.addColorStop(0.55, '#0c1f36'); ng.addColorStop(1, '#1e3c55');
    x.fillStyle = ng; x.fillRect(0, 0, 1024, 256);
    let sd = 41; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 170; i++) { // faint stars (low alpha), spread over the visible band
      x.globalAlpha = 0.12 + rn() * 0.5;
      x.fillStyle = rn() > 0.25 ? '#dfe9fb' : '#ffe9c4';
      const r = rn() > 0.9 ? 1.9 : 1.1;
      x.beginPath(); x.arc(rn() * 1024, 40 + rn() * 210, r, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    const mh = x.createRadialGradient(449, 196, 4, 449, 196, 44); // moon halo
    mh.addColorStop(0, 'rgba(205,224,255,0.4)'); mh.addColorStop(1, 'rgba(205,224,255,0)');
    x.fillStyle = mh; x.fillRect(398, 146, 102, 100);
    const md = x.createRadialGradient(445, 192, 2, 449, 196, 11); // shaded moon disc (not flat)
    md.addColorStop(0, '#f2f6fe'); md.addColorStop(1, '#c3d2ea');
    x.beginPath(); x.arc(449, 196, 10.5, 0, 7); x.fillStyle = md; x.fill();
    x.fillStyle = 'rgba(150,170,205,0.5)';
    x.beginPath(); x.arc(445, 192, 2.4, 0, 7); x.fill();
    x.beginPath(); x.arc(454, 201, 1.8, 0, 7); x.fill();
    const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace;
    const skyP = new THREE.Mesh(new THREE.PlaneGeometry(26, 6), new THREE.MeshBasicMaterial({ map: t2, fog: false }));
    skyP.position.set(0, 6.35, -2.6); platform.add(skyP);
  }
  const fadeTex = dir => { // horizontal melt-to-darkness gradient for the far ends
    const c = document.createElement('canvas'); c.width = 256; c.height = 32;
    const x = c.getContext('2d');
    const fg = x.createLinearGradient(dir > 0 ? 0 : 256, 0, dir > 0 ? 256 : 0, 0);
    fg.addColorStop(0, 'rgba(4,8,17,0.62)'); fg.addColorStop(1, 'rgba(4,8,17,0)');
    x.fillStyle = fg; x.fillRect(0, 0, 256, 32);
    return new THREE.CanvasTexture(c);
  };
  for (const [fx, dir, op] of [[-7.4, 1, 1], [8.3, -1, 0.7]]) { // wall ends fade into the dark
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 3.9),
      new THREE.MeshBasicMaterial({ map: fadeTex(dir), transparent: true, depthWrite: false, opacity: op, fog: false }));
    fp.position.set(fx, 1.95, -1.13); fp.renderOrder = 1; platform.add(fp);
  }
  const nfTex = (() => { // soft dark pool that swallows the far slab ends
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const rg = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    rg.addColorStop(0, 'rgba(4,9,19,0.55)'); rg.addColorStop(1, 'rgba(4,9,19,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  for (const [fx, w, op] of [[-7.6, 9, 0.95], [8.6, 8, 0.7]]) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62),
      new THREE.MeshBasicMaterial({ map: nfTex, transparent: true, depthWrite: false, opacity: op, fog: false }));
    fp.rotation.x = -Math.PI / 2; fp.position.set(fx, 0.188, 2.3); fp.renderOrder = 1; platform.add(fp);
  }
  for (const sx of [-8, -4.8, -1.6, 1.6, 4.8, 8]) { // slab seams (offset, none dead-center) + a light catch-line beside each
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 7.3),
      new THREE.MeshBasicMaterial({ color: 0x0d1119, transparent: true, opacity: 0.38, depthWrite: false }));
    seam.rotation.x = -Math.PI / 2; seam.position.set(sx, 0.1825, 2.4); seam.renderOrder = 1; platform.add(seam);
    const warm = Math.abs(sx - 1.45) < 2.4; // seams near the lamp catch warm, the rest moon-cool
    const cat = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 7.3),
      new THREE.MeshBasicMaterial({ color: warm ? 0xffd9a0 : 0xaec6e8, transparent: true, opacity: warm ? 0.22 : 0.16, depthWrite: false }));
    cat.rotation.x = -Math.PI / 2; cat.position.set(sx - 0.04, 0.1835, 2.4); cat.renderOrder = 1; platform.add(cat);
  }
  { // dust motes drifting in the lamp light (positions driven per-frame in update, deterministic in f)
    let sd = 97; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const pos = [];
    const puff = (cx, cz, rx, ry, rz, n) => {
      for (let i = 0; i < n; i++) {
        const m = { x: cx + (rn() * 2 - 1) * rx, y: 0.35 + rn() * ry, z: cz + (rn() * 2 - 1) * rz, ph: rn() * 6.28 };
        moteBase.push(m); pos.push(m.x, m.y, m.z);
      }
    };
    puff(1.45, 1.6, 1.05, 2.7, 0.85, 40);
    puff(-4.4, -0.5, 0.7, 2.4, 0.6, 16);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const dc = document.createElement('canvas'); dc.width = dc.height = 32;
    const dx = dc.getContext('2d');
    const dg = dx.createRadialGradient(16, 16, 1, 16, 16, 15);
    dg.addColorStop(0, 'rgba(255,240,210,1)'); dg.addColorStop(1, 'rgba(255,240,210,0)');
    dx.fillStyle = dg; dx.fillRect(0, 0, 32, 32);
    dustMotes = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.05, map: new THREE.CanvasTexture(dc), transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2b0, fog: false }));
    dustMotes.renderOrder = 5; platform.add(dustMotes);
  }
}
// sleeping passengers — horizontal figures drawn on the same flat cards
// V11: sleeper head as an EGG too (was a rounded rect = same dabba read) —
// side-lying: crown at top (y514), widest at the cheek line y~588 (62%
// down), chin a narrow rounded point at the bottom (y632).
function sleeperHeadPath(g) {
  g.beginPath();
  g.moveTo(136, 514);
  g.bezierCurveTo(172, 516, 204, 548, 208, 588);   // right crown -> cheek (widest)
  g.bezierCurveTo(206, 616, 168, 630, 136, 632);   // right cheek -> narrow chin
  g.bezierCurveTo(104, 630, 66, 616, 64, 588);     // chin -> left cheek
  g.bezierCurveTo(68, 548, 100, 516, 136, 514);    // left cheek -> crown
  g.closePath();
}
function drawSleeper(g, o, f) {
  g.clearRect(0, 0, 512, 640);
  // ---------- pillow / suitcase under the head (kept from V10) ----------
  if (o.suitcase) { // head rests on a suitcase (reference frame_0024/0025/0026)
    rr(g, 40, 562, 152, 66, 10);
    g.fillStyle = o.caseCol || '#8a2e2e'; g.fill();
    g.save(); rr(g, 40, 562, 152, 66, 10); g.clip(); // lamp-lit top, shaded underside
    const sg2 = g.createLinearGradient(0, 562, 0, 628);
    sg2.addColorStop(0, 'rgba(255,226,170,0.28)'); sg2.addColorStop(1, 'rgba(30,18,10,0.32)');
    g.fillStyle = sg2; g.fillRect(40, 562, 152, 66);
    g.fillStyle = 'rgba(240,200,90,0.85)'; g.fillRect(78, 562, 9, 66); g.fillRect(140, 562, 9, 66); // brass straps
    g.restore();
    g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(86, 562); g.lineTo(86, 590); g.moveTo(146, 562); g.lineTo(146, 590); g.stroke();
  } else {
    rr(g, 46, 556, 138, 74, 18);
    g.fillStyle = '#e8e2d2'; g.fill();
    g.save(); rr(g, 46, 556, 138, 74, 18); g.clip(); // pillow shading + a soft crease
    const pg2 = g.createLinearGradient(0, 556, 0, 630);
    pg2.addColorStop(0, 'rgba(255,240,214,0.35)'); pg2.addColorStop(0.5, 'rgba(255,240,214,0)');
    pg2.addColorStop(1, 'rgba(38,30,52,0.30)');
    g.fillStyle = pg2; g.fillRect(46, 556, 138, 74);
    g.strokeStyle = 'rgba(90,78,60,0.35)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(58, 596); g.quadraticCurveTo(115, 588, 172, 598); g.stroke();
    g.restore();
    g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
  }
  if (o.style === 'bald') { // his cap sits on the ground beside his head
    g.save();
    g.beginPath(); g.moveTo(16, 622); g.quadraticCurveTo(22, 588, 52, 586); g.quadraticCurveTo(82, 588, 88, 622); g.closePath();
    g.fillStyle = '#5a5a64'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#43434c'; g.fillRect(8, 618, 88, 9);
    g.lineWidth = 5; g.strokeStyle = INK_HEX; g.strokeRect(8, 618, 88, 9);
    g.restore();
  }
  // ---------- LEGS: trouser volumes tapering to ink stick shins + shoe
  // blobs (the channels mix both — reference frame_0024 foreground man) --
  const legShade = (x, y, w, h, col) => {
    rr(g, x, y, w, h, h / 2); g.fillStyle = col; g.fill();
    g.save(); rr(g, x, y, w, h, h / 2); g.clip();
    const lg = g.createLinearGradient(0, y, 0, y + h);
    lg.addColorStop(0, 'rgba(255,226,170,0.22)'); lg.addColorStop(1, 'rgba(10,8,20,0.34)');
    g.fillStyle = lg; g.fillRect(x, y, w, h); g.restore();
    g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
  };
  if (!o.blanket) {
    legShade(348, 552, 106, 27, o.trousersDark);            // far leg (higher, darker)
    limb(g, 448, 566, 470, 568, 486, 570, 10, INK_HEX);      // far stick shin
    g.fillStyle = INK_HEX; g.beginPath(); g.ellipse(494, 570, 17, 9, 0.1, 0, 7); g.fill(); // far shoe
    legShade(344, 588, 110, 29, o.trousers);                 // near leg
    limb(g, 448, 602, 472, 604, 488, 605, 11, INK_HEX);      // near stick shin
    g.fillStyle = INK_HEX; g.beginPath(); g.ellipse(497, 605, 18, 10, -0.08, 0, 7); g.fill(); // near shoe
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(492, 601, 7, 3, -0.08, 0, 7); g.fill(); // shoe highlight
  }
  // ---------- TORSO: a real jacket shape (rounded shoulder, slight waist
  // taper, curved hem) — NOT a capsule/blanket tube ----------------------
  const torsoPath = () => {
    g.beginPath();
    g.moveTo(194, 554);
    g.quadraticCurveTo(282, 536, 376, 548);   // shoulder/back line (lamp-lit top)
    g.quadraticCurveTo(396, 582, 386, 614);   // hip end
    g.quadraticCurveTo(284, 632, 202, 624);   // curved hem
    g.quadraticCurveTo(186, 590, 194, 554);   // neck side
    g.closePath();
  };
  torsoPath();
  const tbg = g.createLinearGradient(196, 0, 400, 0);
  tbg.addColorStop(0, o.coatL); tbg.addColorStop(1, o.coat);
  g.fillStyle = tbg; g.fill();
  g.save(); torsoPath(); g.clip();
  const tvg = g.createLinearGradient(0, 540, 0, 630); // lamp light above, shade below
  tvg.addColorStop(0, 'rgba(255,226,170,0.30)'); tvg.addColorStop(0.45, 'rgba(255,226,170,0)');
  tvg.addColorStop(0.8, 'rgba(14,9,24,0.16)'); tvg.addColorStop(1, 'rgba(14,9,24,0.38)');
  g.fillStyle = tvg; g.fillRect(186, 536, 214, 96);
  const twf = g.createRadialGradient(390, 580, 4, 390, 580, 70); // warm lamp pool at the far end
  twf.addColorStop(0, 'rgba(255,182,102,0.18)'); twf.addColorStop(1, 'rgba(255,182,102,0)');
  g.fillStyle = twf; g.fillRect(316, 540, 84, 88);
  g.strokeStyle = 'rgba(168,202,255,0.45)'; g.lineWidth = 5; // cool moon rim on the top edge
  g.beginPath(); g.moveTo(226, 546); g.lineTo(378, 550); g.stroke();
  // collar + shirt V at the neck
  g.fillStyle = o.coatDark;
  g.beginPath(); g.moveTo(194, 550); g.lineTo(238, 546); g.lineTo(246, 576); g.lineTo(202, 586); g.closePath(); g.fill();
  g.fillStyle = '#f3ead8';
  g.beginPath(); g.moveTo(202, 558); g.lineTo(228, 556); g.lineTo(210, 584); g.closePath(); g.fill();
  // chest pocket with flap (reference: shirt/jacket pocket detail)
  g.strokeStyle = o.coatDark; g.lineWidth = 4.5;
  rr(g, 252, 560, 36, 24, 4); g.stroke();
  g.beginPath(); g.moveTo(252, 568); g.lineTo(288, 568); g.stroke();
  // button line along the front (lower) edge + shiny buttons
  g.strokeStyle = 'rgba(30,18,28,0.4)'; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(228, 602); g.quadraticCurveTo(300, 610, 366, 604); g.stroke();
  for (const bx of [252, 296, 340]) {
    g.fillStyle = o.coatDark; g.beginPath(); g.arc(bx, 605 - Math.abs(bx - 296) * 0.02, 5, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(bx - 1.5, 602 - Math.abs(bx - 296) * 0.02, 1.6, 0, 7); g.fill();
  }
  g.restore();
  torsoPath(); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  // arm resting along the body — ink stick limb + ball hand (channel style)
  limb(g, 222, 574, 282, 592, 332, 610, 11, INK_HEX);
  // ---------- BLANKET over the LEGS only (torso/head stay fully drawn) --
  if (o.blanket) {
    const blPath = () => {
      g.beginPath();
      g.moveTo(322, 550);
      g.quadraticCurveTo(404, 542, 478, 556);
      g.quadraticCurveTo(492, 584, 484, 616);
      g.quadraticCurveTo(404, 630, 330, 622);
      g.quadraticCurveTo(314, 586, 322, 550);
      g.closePath();
    };
    blPath();
    const blg = g.createLinearGradient(322, 0, 486, 0);
    blg.addColorStop(0, o.blanketL); blg.addColorStop(1, o.blanket);
    g.fillStyle = blg; g.fill();
    g.save(); blPath(); g.clip();
    const bvg = g.createLinearGradient(0, 544, 0, 628);
    bvg.addColorStop(0, 'rgba(255,226,170,0.30)'); bvg.addColorStop(0.42, 'rgba(255,226,170,0)');
    bvg.addColorStop(0.78, 'rgba(14,9,24,0.16)'); bvg.addColorStop(1, 'rgba(14,9,24,0.40)');
    g.fillStyle = bvg; g.fillRect(314, 542, 180, 88);
    for (const fx of [368, 414, 452]) { // fold curves with lit edges
      g.strokeStyle = 'rgba(28,16,32,0.34)'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(fx, 550); g.quadraticCurveTo(fx + 12, 586, fx + 3, 620); g.stroke();
      g.strokeStyle = 'rgba(255,240,210,0.20)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(fx + 7, 550); g.quadraticCurveTo(fx + 19, 586, fx + 10, 620); g.stroke();
    }
    g.strokeStyle = 'rgba(168,202,255,0.45)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(340, 550); g.lineTo(462, 554); g.stroke();
    g.restore();
    blPath(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    // shoes peek out from under the blanket
    g.fillStyle = INK_HEX;
    g.beginPath(); g.ellipse(494, 578, 16, 9, 0.12, 0, 7); g.fill();
    g.beginPath(); g.ellipse(496, 606, 17, 10, -0.08, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(493, 602, 6, 3, -0.08, 0, 7); g.fill();
  }
  // ---------- HEAD: the V11 EGG with the main characters' face system ---
  sleeperHeadPath(g);
  g.fillStyle = '#fdfbf7'; g.fill();
  g.save(); sleeperHeadPath(g); g.clip();
  // volume: warm side shade low-left + lamp top-light + cheek shades
  const sSide = g.createLinearGradient(62, 0, 118, 0);
  sSide.addColorStop(0, 'rgba(198,150,98,0.42)'); sSide.addColorStop(1, 'rgba(198,150,98,0)');
  g.fillStyle = sSide; g.fillRect(60, 512, 60, 122);
  const hg2 = g.createLinearGradient(0, 516, 0, 596);
  hg2.addColorStop(0, 'rgba(255,232,196,0.20)'); hg2.addColorStop(1, 'rgba(255,232,196,0)');
  g.fillStyle = hg2; g.fillRect(62, 516, 148, 90);
  for (const cx of [112, 168]) {
    const cg3 = g.createRadialGradient(cx, 592, 2, cx, 592, 19);
    cg3.addColorStop(0, 'rgba(238,148,118,0.23)'); cg3.addColorStop(1, 'rgba(238,148,118,0)');
    g.fillStyle = cg3; g.beginPath(); g.arc(cx, 592, 19, 0, 7); g.fill();
  }
  // ----- hair, in the main characters' panel system -----
  const hairGrad = g.createLinearGradient(0, 510, 0, 634);
  hairGrad.addColorStop(0, o.hairLight || o.hair); hairGrad.addColorStop(0.35, o.hair);
  hairGrad.addColorStop(0.8, o.hair); hairGrad.addColorStop(1, o.hairDark || o.hair);
  if (o.style === 'panel') {
    g.fillStyle = hairGrad;
    g.fillRect(58, 508, 156, 36); // crown band between the panels (bob top)
    const panel = (dir) => { // side panel hugging the egg, main-char style
      const cx = 136, s = dir;
      g.beginPath();
      g.moveTo(cx + s * 26, 510);
      g.bezierCurveTo(cx + s * 50, 540, cx + s * 56, 568, cx + s * 54, 596);
      g.bezierCurveTo(cx + s * 52, 616, cx + s * 42, 628, cx + s * 30, 632);
      g.lineTo(cx + s * 82, 636); g.lineTo(cx + s * 84, 506); g.closePath(); g.fill();
      g.strokeStyle = INK_HEX; g.lineWidth = 5.5;
      g.beginPath();
      g.moveTo(cx + s * 26, 510);
      g.bezierCurveTo(cx + s * 50, 540, cx + s * 56, 568, cx + s * 54, 596);
      g.bezierCurveTo(cx + s * 52, 616, cx + s * 42, 628, cx + s * 30, 632); g.stroke();
      g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = 2.2; g.globalAlpha = 0.55; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx + s * 36, 522); g.quadraticCurveTo(cx + s * 56, 574, cx + s * 42, 622); g.stroke();
      g.beginPath(); g.moveTo(cx + s * 46, 520); g.quadraticCurveTo(cx + s * 66, 574, cx + s * 52, 624); g.stroke();
      g.globalAlpha = 1;
    };
    panel(-1); panel(1);
    // hair cast shadow where the panels meet the face (V9 language)
    const hsL2 = g.createLinearGradient(96, 0, 128, 0);
    hsL2.addColorStop(0, 'rgba(96,58,24,0.34)'); hsL2.addColorStop(1, 'rgba(96,58,24,0)');
    g.fillStyle = hsL2; g.fillRect(94, 512, 36, 120);
    const hsR2 = g.createLinearGradient(176, 0, 144, 0);
    hsR2.addColorStop(0, 'rgba(96,58,24,0.34)'); hsR2.addColorStop(1, 'rgba(96,58,24,0)');
    g.fillStyle = hsR2; g.fillRect(142, 512, 36, 120);
  } else if (o.style === 'curly') {
    // red curly mop: scalloped bumps crowning the egg (reference frame_0024)
    g.fillStyle = hairGrad;
    const bumps = [[86, 528, 17], [106, 516, 18], [130, 511, 19], [154, 512, 18], [176, 518, 18], [194, 532, 16], [202, 556, 15], [200, 580, 14], [72, 554, 15], [70, 578, 14]];
    for (const [bx, by, br] of bumps) { g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill(); }
    g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = 2.4; g.globalAlpha = 0.6; g.lineCap = 'round';
    for (const [bx, by, br] of bumps.slice(0, 7)) {
      g.beginPath(); g.arc(bx, by, br * 0.55, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
    }
    g.globalAlpha = 1;
    const hsC = g.createLinearGradient(0, 540, 0, 574);
    hsC.addColorStop(0, 'rgba(80,30,10,0.28)'); hsC.addColorStop(1, 'rgba(80,30,10,0)');
    g.fillStyle = hsC; g.fillRect(62, 538, 148, 38);
  } else if (o.style === 'bald') {
    const shine = g.createRadialGradient(120, 528, 2, 120, 528, 30); // bare scalp sheen
    shine.addColorStop(0, 'rgba(255,255,255,0.5)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = shine; g.beginPath(); g.arc(120, 528, 30, 0, 7); g.fill();
  }
  g.restore();
  sleeperHeadPath(g); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  // cool moonlight rim along the head's top + left edges
  g.save();
  g.strokeStyle = 'rgba(168,202,255,0.32)'; g.lineWidth = 4.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(102, 522); g.quadraticCurveTo(136, 516, 168, 522); g.stroke();
  g.beginPath(); g.moveTo(67, 550); g.lineTo(67, 594); g.stroke();
  g.restore();
  // ----- peaceful face: soft brows, closed curved eyes, small mouth -----
  g.strokeStyle = INK_HEX; g.lineCap = 'round';
  g.lineWidth = 5.5; g.globalAlpha = 0.85; // relaxed sleeping brows
  g.beginPath(); g.moveTo(97, 555); g.quadraticCurveTo(112, 551, 127, 554); g.stroke();
  g.beginPath(); g.moveTo(153, 554); g.quadraticCurveTo(168, 551, 183, 555); g.stroke();
  g.globalAlpha = 1;
  g.lineWidth = 7; // closed eyes — the same peaceful arcs as the cast
  g.beginPath(); g.arc(112, 570, 14, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(168, 570, 14, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  if (o.glasses) { // round spectacles over the closed eyes (reference frame_0024)
    g.lineWidth = 5;
    g.beginPath(); g.arc(112, 572, 20, 0, 7); g.stroke();
    g.beginPath(); g.arc(168, 572, 20, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(132, 568); g.quadraticCurveTo(140, 564, 148, 568); g.stroke();
    g.beginPath(); g.moveTo(188, 568); g.quadraticCurveTo(198, 564, 205, 558); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 3;
    g.beginPath(); g.arc(112, 572, 16, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
    g.strokeStyle = INK_HEX;
  }
  if (o.moustache) { // tiny moustache above the mouth (bench sleeper)
    g.fillStyle = o.hairDark || '#3a3440';
    g.beginPath(); g.ellipse(126, 588, 13, 5.5, 0.18, 0, 7); g.fill();
    g.beginPath(); g.ellipse(154, 588, 13, 5.5, -0.18, 0, 7); g.fill();
  }
  if (o.snore) { // small open snore mouth
    g.fillStyle = INK_HEX; g.beginPath(); g.ellipse(140, 600, 6.5, 8.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(214,110,110,0.75)'; g.beginPath(); g.ellipse(140, 603, 3.6, 4.2, 0, 0, 7); g.fill();
  } else {
    g.lineWidth = 6; // small calm smile
    g.beginPath(); g.arc(140, o.moustache ? 596 : 592, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
  if (o.zzz) { // drifting Zzz — warm glowing letters with a soft halo (V10)
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ph = (f * 0.045 + o.phase) % 1;
    const halo = g.createRadialGradient(128, 452, 4, 128, 452, 92);
    halo.addColorStop(0, 'rgba(255,232,180,0.13)'); halo.addColorStop(1, 'rgba(255,232,180,0)');
    g.fillStyle = halo; g.fillRect(30, 356, 200, 190);
    g.save();
    g.shadowColor = 'rgba(255,224,168,0.95)'; g.shadowBlur = 15;
    g.fillStyle = '#fff3d4';
    for (let i = 0; i < 3; i++) {
      const lp = (ph + i / 3) % 1;
      g.globalAlpha = 0.3 + 0.7 * Math.sin(lp * Math.PI);
      g.font = `900 ${30 + lp * 30}px Arial, sans-serif`;
      g.fillText('Z', 96 + lp * 66, 486 - lp * 74);
      g.fillText('Z', 96 + lp * 66, 486 - lp * 74); // second pass deepens the glow
    }
    g.restore();
    g.globalAlpha = 1;
  }
}
const sleepers = [
  { x: -1.15, z: 2.9, s: 1.45, style: 'panel', glasses: true, hair: '#9a9a94', hairLight: '#c6c6be', hairDark: '#6e6e66', coat: '#e9e6da', coatL: '#f5f2e8', coatDark: '#a89f8c', blanket: '#5a3f8c', blanketL: '#7558ad', suitcase: true, caseCol: '#8a2e2e', zzz: true, phase: 0.0 },
  { x: 0.55, z: 3.1, s: 1.35, style: 'panel', hair: '#6e4520', hairLight: '#96683a', hairDark: '#4a2c12', coat: '#b05e1e', coatL: '#cf7c33', coatDark: '#7e4210', trousers: '#2e3d5c', trousersDark: '#232f47', suitcase: false, zzz: false, phase: 0.3 },
  { x: 0.7, z: 0.85, s: 1.12, style: 'panel', moustache: true, hair: '#2e2a33', hairLight: '#4c4654', hairDark: '#17131d', coat: '#2f7a4e', coatL: '#45a068', coatDark: '#1d5133', trousers: '#33383f', trousersDark: '#272b31', suitcase: false, zzz: true, phase: 0.55, bench: true },
  { x: 1.75, z: 2.6, s: 1.3, style: 'curly', snore: true, hair: '#b5502e', hairLight: '#d4764c', hairDark: '#823418', coat: '#c96a1e', coatL: '#e08a30', coatDark: '#8f4a10', trousers: '#4c4438', trousersDark: '#3a342a', suitcase: true, caseCol: '#8a5a2e', zzz: false, phase: 0.7 },
  { x: -0.9, z: 1.0, s: 0.72, style: 'bald', hair: '#000000', coat: '#4a7a8c', coatL: '#639cb3', coatDark: '#2f5566', blanket: '#3f7d8c', blanketL: '#579cae', suitcase: false, zzz: true, phase: 0.85 },
].map(o => {
  const mesh = makeChar(); mesh.visible = false;
  if (!o.bench) { // V10: the soft shadow each floor sleeper throws on the slab
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.05 * o.s, 0.85 * o.s),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.85 }));
    sh.rotation.set(-Math.PI / 2, 0, -0.12); sh.renderOrder = 2;
    sh.position.set(o.x - 0.14 * o.s, 0.187, o.z + 0.18 * o.s);
    platform.add(sh);
  }
  return { ...o, mesh };
});


// ---------- caption (HUD plane on the camera, one word at a time) ----------
const capCv = document.createElement('canvas'); capCv.width = 1024; capCv.height = 256;
const capTex = new THREE.CanvasTexture(capCv); capTex.colorSpace = THREE.SRGBColorSpace;
const capPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.325),
  new THREE.MeshBasicMaterial({ map: capTex, transparent: true, depthTest: false }));
capPlane.position.set(0, -0.56, -2.1); capPlane.renderOrder = 99;
camera.add(capPlane);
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
  capPlane.renderOrder = 100;
}
// CAPTION TIMING TABLE — the ONLY place caption timing lives.
// [startFrame, word] from ref_opening_20s_hearing/segments.json (word start
// seconds x 30, rounded). One word at a time, bottom-centre. If the final
// voice timings shift, edit THIS array only.
const CAPTIONS = [
  [0, 'He'], [5, 'Ripped'], [13, 'The'], [19, 'Steel'], [26, 'Wheels'], [31, 'Off'], [38, 'A'], [42, 'Train'],
  [58, 'Put'], [60, 'On'], [65, 'Rubber'], [71, 'Tires'], [90, 'And'], [92, 'Told'], [97, 'His'], [101, 'Boss'],
  [115, 'Now'], [118, 'Everyone'], [132, 'Can'], [140, 'Sleep'], [153, 'His'], [155, 'Boss'], [163, 'Looks'],
  [169, 'At'], [173, 'The'], [176, 'Tires'], [193, 'You'], [196, 'Mean'], [201, 'Rest'], [211, 'In'], [218, 'Peace'],
  [237, 'Every'], [244, 'Night'], [253, 'The'], [255, 'Steel'], [263, 'Wheel'], [269, 'Screams'], [280, 'So'],
  [293, 'Loud'], [302, 'That'], [308, 'Passengers'], [321, 'Get'], [330, 'Off'], [336, 'And'], [341, 'Sleep'],
  [350, 'On'], [356, 'The'], [359, 'Station'], [367, 'Floor'],
  [384, 'So'], [391, 'The'], [394, 'Boss'], [400, 'Lets'], [406, 'Him'], [410, 'Drive'], [416, 'One'], [424, 'Trip'],
  [437, 'But'], [440, 'If'], [443, 'A'], [446, 'Single'], [456, 'Passenger'], [469, 'Wakes'], [476, 'Up'], [490, 'The'],
  [491, 'Steel'], [500, 'Train\'s'], [512, 'Driver'], [520, 'Gets'], [526, 'His'], [532, 'Job'], [546, 'That'], [549, 'Driver'],
  [559, 'Tosses'], [572, 'Him'], [576, 'A'], [581, 'Bicycle'], [590, 'Pump'], [598, 'For'], [605, 'Your'], [610, 'First'],
  [619, 'Flat'], [631, 'But'], [633, 'He'], [636, 'Just'], [645, 'Fits'], [653, 'A'], [658, 'Wooden'], [665, 'Ring'],
  [673, 'Inside'], [683, 'Every'], [696, 'Tire'], [712, 'Both'], [716, 'Trains'], [725, 'Pull'], [733, 'Out'], [742, 'And'],
  [743, 'The'], [746, 'Steel'], [755, 'One'], [761, 'Screeches'], [773, 'So'], [784, 'Loud'], [792, 'It\'s'], [800, 'Passenger\'s'],
  [819, 'Stuff'], [823, 'Bread'], [833, 'In'], [838, 'Their'], [842, 'Ears'], [856, 'But'], [856, 'On'], [859, 'The'],
  [863, 'Tire'], [871, 'Train'], [884, 'Everyone\'s'], [899, 'Snoring'], [913, 'While'], [915, 'The'], [919, 'Boss'], [925, 'Tiptoes'],
  [941, 'Around'], [949, 'Checking'], [958, 'Their'], [965, 'Eyelids'], [982, 'So'], [989, 'The'], [991, 'Steel'], [999, 'Train\'s'],
  [1010, 'Driver'], [1021, 'Blasts'], [1039, 'His'], [1042, 'Horn'], [1054, 'A'], [1055, 'Baby'], [1061, 'Opens'], [1071, 'One'],
  [1081, 'Eye'], [1090, 'Then'], [1093, 'Closes'], [1103, 'It'], [1114, 'Then'], [1122, 'A'], [1124, 'Tire'], [1133, 'Goes'],
  [1139, 'Flat'], [1152, 'The'], [1153, 'Train'], [1160, 'Tips'], [1172, 'And'], [1175, 'The'], [1177, 'Boss'], [1184, 'Is'],
  [1189, 'So'], [1198, 'Sure'], [1206, 'They\'ll'], [1214, 'Wake'], [1219, 'That'], [1225, 'He'], [1228, 'Pulls'], [1234, 'Out'],
  [1241, 'A'], [1245, 'You\'re'], [1256, 'Fired'], [1268, 'Letter'], [1283, 'How'], [1284, 'Do'], [1286, 'You'], [1289, 'Spell'],
  [1294, 'Your'], [1300, 'Name'], [1310, 'But'], [1313, 'The'], [1316, 'Wooden'], [1323, 'Ring'], [1329, 'Holds'], [1340, 'It'],
  [1345, 'Up'], [1355, 'And'], [1357, 'Nobody'], [1368, 'Wakes'], [1387, 'So'], [1393, 'The'], [1395, 'Steel'], [1403, 'Train\'s'],
  [1414, 'Driver'], [1424, 'Points'], [1432, 'At'], [1437, 'The'], [1440, 'Flat'], [1446, 'Tire'], [1456, 'And'], [1464, 'Waves'],
  [1471, 'A'], [1476, 'Pillow'], [1489, 'Look'], [1499, 'It'], [1501, 'Fell'], [1505, 'Asleep'], [1513, 'Too'], [1529, 'But'],
  [1531, 'The'], [1534, 'Steel'], [1542, 'Train\'s'], [1553, 'Driver'], [1562, 'Is'], [1568, 'So'], [1576, 'Busy'], [1583, 'Waving'],
  [1594, 'His'], [1600, 'Pillow'], [1609, 'He'], [1616, 'Never'], [1627, 'Sees'], [1635, 'The'], [1640, 'Landslide'], [1655, 'Across'],
  [1662, 'Both'], [1672, 'Tracks'], [1693, 'So'], [1701, 'How'], [1706, 'Do'], [1709, 'You'], [1711, 'Stop'], [1718, 'A'],
  [1722, 'Train'], [1730, 'Without'], [1738, 'Waking'], [1748, 'A'], [1752, 'Baby'], [1765, 'Both'], [1769, 'Drivers'], [1781, 'Slam'],
  [1794, 'The'], [1801, 'Brakes'], [1815, 'The'], [1817, 'Steel'], [1825, 'Wheels'], [1831, 'Lock'], [1843, 'And'], [1850, 'Slide'],
  [1865, 'Like'], [1868, 'Socks'], [1877, 'On'], [1884, 'A'], [1886, 'Polished'], [1895, 'Floor'], [1910, 'But'], [1912, 'Rubber'],
  [1921, 'Grips'], [1928, 'Like'], [1936, 'Sneakers'], [1956, 'Three'], [1961, 'Times'], [1969, 'Harder'], [1983, 'So'], [1989, 'The'],
  [1991, 'Tire'], [1999, 'Train'], [2007, 'Stops'], [2016, 'One'], [2026, 'Step'], [2035, 'Short'], [2048, 'Baby\'s'], [2058, 'Still'],
  [2060, 'Asleep'], [2078, 'Just'], [2081, 'As'], [2087, 'The'], [2092, 'Steel'], [2100, 'Train'], [2108, 'Slides'], [2119, 'Right'],
  [2129, 'Past'], [2137, 'And'], [2145, 'Into'], [2154, 'The'], [2158, 'Mud'],
];
function drawCaption(f) {
  let word = '', age = 99;
  for (const [s, w] of CAPTIONS) if (f >= s) { word = w; age = f - s; }
  const g = capCv.getContext('2d');
  g.clearRect(0, 0, 1024, 256);
  if (word) {
    const pop = 0.88 + 0.12 * ease(age / 3);
    g.save(); g.translate(512, 140); g.scale(pop, pop);
    g.font = '900 124px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 26; g.strokeStyle = '#14100f'; g.lineJoin = 'round';
    g.strokeText(word, 0, 0); g.fillStyle = '#ffffff'; g.fillText(word, 0, 0);
    g.restore();
  }
  capTex.needsUpdate = true;
}

// ---------- animation (pure function of frame) ----------
function update(f) {
  const t = f / FPS;
  // WORKER timeline — pose-to-pose (held poses, 2–4 frame snap transitions,
  // hard leans) with a LIVING face: strain -> shock at the rip -> proud smile.
  const pull = snapPulse(f, [2, 18, 34, 48]);              // (kept for wheel shake)
  const rip = seg(f, 55, 60);                              // wheel breaks free
  const stumble = Math.sin(Math.min(1, Math.max(0, (f - 55) / 10)) * Math.PI) * (f >= 55 && f < 78 ? 1 : 0);
  const walkTo = seg(f, 78, 94), lift = seg(f, 96, 112), carry = seg(f, 112, 126), mount = seg(f, 126, 140);
  let wx = -0.34 + rip * -0.3 + stumble * -0.12 + walkTo * 1.05 + carry * -0.5 + Math.sin(t * 1.7) * 0.012;
  const POSE_KEYS = [
    // frame, pose, transition-frames-into-this-pose
    [0,   { lean: 17, spread: 162, kneeA: -7, kneeB: 22, hL: [368, 462], hR: [430, 452], lid: 0.15, look: -0.35, lookY: -0.6, sweat: 0, squash: 1, brow: 'strain', mouth: 'grit' }], // POLISH R2: +5° lean INTO the wheel, back leg straighter (kneeA) + longer (spread)
    [56,  { lean: -7, spread: 110, kneeA: -8, kneeB: 10, hL: [370, 402], hR: [402, 378], lid: 0.05, look: 0.5, sweat: 0.3, squash: 1.06, brow: 'shock', mouth: 'o' }, 2], // V8: stronger stretch on the rip surge
    [74,  { lean: 1, spread: 88, kneeA: -4, kneeB: 6, hL: [362, 396], hR: [392, 382], lid: 0.18, look: 0.3, sweat: 0, squash: 1, brow: 'shock', mouth: 'grin' }],
    [88,  { lean: 7, spread: 58, kneeA: 0, kneeB: 4, hL: [178, 428], hR: [346, 466], lid: 0.25, look: 0.1, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'grin' }],
    [96,  { lean: 3, spread: 44, kneeA: 2, kneeB: 2, hL: [170, 436], hR: [350, 426], lid: 0.25, look: 0.3, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'grin' }],
    [110, { lean: 13, spread: 118, kneeA: -13, kneeB: 15, hL: [332, 468], hR: [396, 382], lid: 0.20, look: 0.7, lookY: -0.35, sweat: 1, squash: 0.99, brow: 'strain', mouth: 'grit' }],
    [124, { lean: 5, spread: 64, kneeA: -4, kneeB: 6, hL: [330, 452], hR: [392, 368], lid: 0.20, look: 0.5, lookY: -0.35, sweat: 0.8, squash: 1, brow: 'strain', mouth: 'grit' }],
    [138, { lean: 14, spread: 114, kneeA: -15, kneeB: 17, hL: [392, 378], hR: [404, 466], lid: 0.24, look: 0.8, lookY: -0.35, sweat: 1, squash: 0.99, brow: 'strain', mouth: 'grit' }],
    [144, { lean: -2, spread: 46, kneeA: 0, kneeB: 2, hL: [164, 442], hR: [398, 374], lid: 0.22, look: -0.2, lookY: -0.55, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'smile' }],
    [150, { lean: -2, spread: 46, kneeA: 0, kneeB: 2, hL: [150, 430], hR: [398, 374], lid: 0.22, look: -0.5, lookY: -0.55, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'smile' }, 6],
    [168, { lean: 0, spread: 44, kneeA: 0, kneeB: 2, hL: [150, 444], hR: [384, 402], lid: 0.24, look: -0.7, lookY: -0.55, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'grin' }, 6],
    [196, { lean: -1, spread: 42, kneeA: 0, kneeB: 2, hL: [168, 452], hR: [372, 420], lid: 0.24, look: -0.7, lookY: -0.5, sweat: 0, squash: 1, brow: 'relaxed', mouth: 'smile' }, 5],
    [216, { lean: -3, spread: 38, kneeA: 1, kneeB: 1, hL: [182, 478], hR: [334, 478], lid: 0.32, look: -0.85, lookY: 0.35, sweat: 0, squash: 0.985, brow: 'strain', mouth: 'frown' }, 6],
    [236, { lean: -3, spread: 38, kneeA: 1, kneeB: 1, hL: [182, 478], hR: [334, 478], lid: 0.34, look: -0.9, lookY: 0.35, sweat: 0, squash: 0.985, brow: 'strain', mouth: 'frown' }, 6],
  ];
  function poseAt(fr) {
    let prev = POSE_KEYS[0][1], next = null, nf = 0, tr = 4;
    for (const k of POSE_KEYS) if (fr >= k[0]) prev = k[1];
    for (const k of POSE_KEYS) if (fr < k[0]) { next = k[1]; nf = k[0]; tr = k[2] || 4; break; }
    if (!next) return { ...prev };
    const u = ease(clamp01((fr - (nf - tr)) / tr));
    if (u <= 0) return { ...prev };
    const L = (a, b) => a + (b - a) * u;
    return {
      lean: L(prev.lean, next.lean), spread: L(prev.spread, next.spread),
      kneeA: L(prev.kneeA, next.kneeA), kneeB: L(prev.kneeB, next.kneeB),
      hL: [L(prev.hL[0], next.hL[0]), L(prev.hL[1], next.hL[1])],
      hR: [L(prev.hR[0], next.hR[0]), L(prev.hR[1], next.hR[1])],
      lid: L(prev.lid, next.lid), look: L(prev.look, next.look), lookY: L(prev.lookY || 0, next.lookY || 0),
      sweat: L(prev.sweat, next.sweat), squash: L(prev.squash, next.squash),
      brow: u < 0.5 ? prev.brow : next.brow, mouth: u < 0.5 ? prev.mouth : next.mouth,
    };
  }
  const P = poseAt(f);
  if (f >= 114) wx = 0.38 + (0.66 - 0.38) * seg(f, 114, 130); // S3/S4: step right to the two-shot mark
  let wLean = P.lean, wSquash = P.squash, wSweat = P.sweat;
  const wHL = [...P.hL], wHR = [...P.hR];
  if (f < 55) { // strain heave pulses at 4 / 20 / 36 — body rocks into the pull
    for (const t0 of [4, 20, 36]) {
      const age = f - t0;
      if (age >= 0 && age < 11) {
        const s = Math.sin(age / 11 * Math.PI);
        wLean += s * 3.5; wSquash -= s * 0.05; wHL[1] += s * 5; wHR[1] += s * 5; // V8: real ~5% squash on strain beats
      }
    }
    if (f > 12) wSweat = Math.max(wSweat, 0.9);
  }
  // V8 ANTICIPATION: a 5-frame crouch-dip right before the rip surge (f55)
  const dipRip = f >= 50 && f < 55 ? Math.sin((f - 50) / 5 * Math.PI) : 0;
  wSquash -= dipRip * 0.055; wLean += dipRip * 2;
  const walking = (f >= 88 && f < 96) || (f >= 110 && f < 124) || (f >= 116 && f < 130);
  const stepPh = Math.sin(f * 0.85);
  const footLA = walking ? Math.max(0, stepPh) * 11 : 0;
  const footLB = walking ? Math.max(0, -stepPh) * 11 : 0;
  if (f >= 144 && f < 152) wHR[1] += Math.sin((f - 144) * 0.9) * 11; // proud pat on the tire
  const wBlink = (f % 105 === 40 || f % 105 === 41) && f >= 78; // V8: blink ~every 3.5s (2-frame close), never during strain/shock
  drawChar(worker.userData.cv.getContext('2d'), {
    lean: wLean, squash: wSquash, spread: P.spread, kneeA: P.kneeA, kneeB: P.kneeB,
    stepA: 0, stepB: 0, footLA, footLB,
    coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
    hair: '#c68b4e', hairDark: '#a06a34', hairLight: '#e2b06c', moustache: '#b06a28',
    handL: wHL, handR: wHR, brow: P.brow, mouth: P.mouth, lid: P.lid, look: P.look, lookY: P.lookY || 0, sweat: wSweat, blink: wBlink,
    gripL: f < 55, gripR: f < 55 || (f >= 110 && f < 144), // V8: fingers wrap the wheel, then the tire
  });
  worker.userData.tex.needsUpdate = true;
  worker.position.set(wx, 0.94 - dipRip * 0.045 + (walking ? Math.abs(Math.sin(f * 0.9)) * 0.03 : 0), 1.55);
  worker.rotation.y = 0.06 * Math.sin(t * 0.8);

  // BOSS timeline: walks in f58-78 from the right; crosses BEHIND the worker
  // f100-118 to the LEFT mark (reference two-shot: boss left, worker right);
  // DEADPAN half-lidded by default, brief shock at the rip; bends over the
  // tires f150-176; cap OFF in hand for "rest in peace" f192+; turns and
  // walks off left f213-234.
  const bIn = seg(f, 58, 78);
  let bx = 2.4 - bIn * 1.28, bz = 1.5, bScaleX = 1;
  const cross = seg(f, 100, 118);
  if (f >= 100) { bx = 1.12 + (-0.78 - 1.12) * cross; bz = 1.5 - 0.45 * Math.sin(cross * Math.PI); }
  if (f >= 213) { bx = -0.78 - 2.6 * seg(f, 213, 234); bScaleX = -1; }
  const bWalking = (f >= 58 && f < 78) || (f >= 100 && f < 118) || (f >= 213 && f < 234);
  const bStep = bWalking ? Math.sin(f * 0.9) * 22 : 0;
  const bFootLA = bWalking ? Math.max(0, Math.sin(f * 0.9)) * 10 : 0;
  const bFootLB = bWalking ? Math.max(0, -Math.sin(f * 0.9)) * 10 : 0;
  let bFace = { brow: 'stern', mouth: 'flat', lid: 0.55, look: -0.7, lookY: 0.1 };
  if (f >= 55 && f < 76) bFace = { brow: 'shock', mouth: 'o', lid: 0.08, look: -0.6, lookY: 0 };
  else if (f >= 114 && f < 150) bFace = { brow: 'stern', mouth: 'flat', lid: 0.55, look: 0.8, lookY: 0.15 };
  else if (f >= 150 && f < 177) bFace = { brow: 'stern', mouth: 'flat', lid: 0.62, look: 0.9, lookY: 0.45 };
  else if (f >= 177 && f < 192) bFace = { brow: 'stern', mouth: 'flat', lid: 0.55, look: 0.8, lookY: 0.15 };
  else if (f >= 192 && f < 205) bFace = { brow: 'stern', mouth: 'o', lid: 0.5, look: 0.8, lookY: 0.1 };
  else if (f >= 205) bFace = { brow: 'stern', mouth: 'flat', lid: 0.55, look: 0.3, lookY: 0.1 };
  const bBlink = (f % 103 === 50 || f % 103 === 51) && (f < 55 || f >= 78); // V8: ~3.5s blink, skipped at the shock beat
  const bHands = bWalking ? { L: [170, 440], R: [342, 440] }
    : f >= 192 ? { L: [196, 420], R: [330, 430] }
    : { L: [196, 392], R: [316, 392] };
  let bLean = 1 + Math.sin(t * 1.9) * 0.5, bSquash = 1;
  if (f >= 145 && f < 150) { const d = Math.sin((f - 145) / 5 * Math.PI); bSquash -= d * 0.03; bLean += d * 2.5; } // V8: anticipation dip before the bend
  if (f >= 150 && f < 177) { bLean = 13; bSquash = 0.95; } // bends over the tires
  drawChar(boss.userData.cv.getContext('2d'), {
    lean: bLean, squash: bSquash, spread: 24, kneeA: 2, kneeB: -2,
    stepA: bStep, stepB: -bStep, footLA: bFootLA, footLB: bFootLB,
    coat: '#173a2a', coatLight: '#265239', coatDark: '#0e2117', scarf: false, tie: true, goldButtons: true, pockets: false, longCoat: true,
    hat: f >= 192 ? 'none' : 'conductor', heldCap: f >= 192,
    hair: '#a8a8a4', hairDark: '#7e7e7a', hairLight: '#cfcfcb', moustache: '#9a9a96',
    handL: bHands.L, handR: bHands.R, ...bFace, sweat: 0, blink: bBlink,
  });
  boss.userData.tex.needsUpdate = true;
  boss.position.set(bx, 0.94 + (bWalking ? Math.abs(Math.sin(f * 0.9)) * 0.03 : 0), bz);
  boss.scale.x = bScaleX;
  boss.visible = f >= 56 && f < 235;

  // STEEL WHEEL: staged FRONT-RIGHT of the worker (reference frame_0003),
  // ripped toward him, leaned by the train, then ROLLS through the
  // foreground (reference frame_0004); gone before the two-shot.
  wheel.visible = f < 114; wheel.scale.setScalar(1.07);
  if (wheel.userData.ghosts) wheel.userData.ghosts.visible = f >= 88 && f < 114; // V8: ghost-spoke blur only while it rolls
  if (f < 55) {
    wheel.position.set(HUB_X - 0.02, HUB_Y + 0.035 + Math.sin(f * 0.9) * 0.006 * pull, 1.50);
    wheel.rotation.z = Math.sin(f * 0.9) * 0.02 * pull; wheel.rotation.x = 0;
  } else if (f < 78) {
    const k = seg(f, 55, 62);
    wheel.position.set(0.26 - 0.59 * k, HUB_Y + 0.035 + 0.26 * k, 1.50 + 0.13 * k);
    wheel.rotation.z = -0.7 * k; wheel.rotation.x = 0;
  } else if (f < 88) {
    const k = seg(f, 78, 86);
    wheel.position.set(-0.33 - 0.6 * k, 0.815 - 0.12 * k, 1.63 - 0.58 * k);
    wheel.rotation.z = -0.7 - 0.5 * k; wheel.rotation.x = -0.18 * k;
  } else { // f88-113: rolls through the foreground, past the camera
    const k = seg(f, 88, 112);
    wheel.position.set(-0.93 + 4.6 * k, 0.555, 1.05 + 1.45 * k);
    wheel.rotation.z = -1.2 - 6.0 * k; wheel.rotation.x = 0;
    wheel.scale.setScalar(1.07 + 0.3 * Math.sin(k * Math.PI));
  }

  if (f < 96) {
    tire.position.set(1.78, 0.53, 1.05); tire.rotation.set(0, 0.15, 0.22);
  } else if (f < 126) {
    const k = lift, c = carry;
    tire.position.set(1.78 - 0.6 * k - 0.85 * c, 0.53 + 0.42 * k, 1.05 + 0.35 * k - 0.05 * c);
    tire.rotation.set(0, 0.15 * (1 - k), 0.22 * (1 - k));
  } else {
    const k = mount, bounce = Math.sin(Math.min(1, Math.max(0, (f - 138) / 8)) * Math.PI) * 0.03;
    tire.position.set(HUB_X, HUB_Y, FACE_Z + 0.62 - 0.44 * k);
    tire.rotation.set(0, 0, 0); tire.scale.setScalar(1 + bounce);
  }
  // TRAIN jolt when the wheel rips free
  const jolt = f >= 55 ? Math.exp(-(f - 55) / 7) * Math.sin((f - 55) * 1.4) : 0;
  train.position.y = jolt * 0.035; train.rotation.z = jolt * 0.006;
  // dust on rip (puffs at the wheel base, f50-66) + on tire set-down (f138+)
  dusts.forEach((d, i) => {
    const born = i < 4 ? 50 : 138;
    const age = (f - born) / 16;
    if (age >= 0 && age <= 1) {
      d.material.opacity = 0.34 * (1 - age);
      d.scale.setScalar(0.6 + age * 1.8);
      d.position.y = 0.16 + age * 0.35;
    } else d.material.opacity = 0;
  });
  // V8: two sweat drops fly off the worker's head on the rip surge
  flyDrops.forEach((d, i) => {
    const age = (f - 55 - i * 2) / 12;
    if (age >= 0 && age <= 1) {
      d.visible = true;
      const vx = 0.9 + i * 0.35, vy = 1.5 - i * 0.25;
      d.position.set(wx + 0.25 + vx * age * 1.1, 2.55 + vy * age * 1.1 - 2.4 * age * age, 1.62);
    } else d.visible = false;
  });
  // V8: dust puffs at the boss's feet on his walk-off steps
  stepDusts.forEach((d, i) => {
    const born = 215 + i * 7, age = (f - born) / 9;
    if (age >= 0 && age <= 1 && f < 237) {
      d.material.opacity = 0.3 * (1 - age);
      d.scale.setScalar(0.6 + age * 1.6);
      d.position.set(bx - 0.1 + i * 0.12, 0.1 + age * 0.12, bz);
    } else d.material.opacity = 0;
  });
  // steam wisps loop
  wisps.forEach(s => {
    const ph = (t * 0.35 + s.userData.ph) % 1;
    s.position.y = 3.7 + ph * 1.1; s.position.x = -4.5 + ph * 0.7;
    s.material.opacity = 0.45 * Math.sin(ph * Math.PI);
    s.scale.setScalar(0.7 + ph * 1.3);
  });
  // ---------- SHOT STRUCTURE (13s) ----------
  // S1 f0-56 rip - S2 f57-113 tire/proud - S3 f114-191 two-shot - S4 f192-236
  // boss walks off - S5 f237-308 night steel train - S6 f309-389 platform.
  // Cuts land on sentence boundaries; inside a shot the camera never parks.
  if (f < 390) {
  const night = f >= 237;
  sun.intensity = night ? 0.7 : 3.05; sun.color.set(night ? 0x8fb0e8 : 0xffbe78);
  hemi.intensity = night ? 0.32 : 1.15;
  fill.intensity = night ? 0.1 : 0.32; bounce.intensity = night ? 0.08 : 0.55;
  scene.background.set(night ? 0x18263f : 0x9fc3e8);
  if (skyMesh) skyMesh.visible = !night;
  if (moonMesh) moonMesh.visible = night; // V8
  if (scene.fog) scene.fog.density = f >= 309 ? 0.04 : 0; // V10: night-platform depth only
  bldgs.forEach(b => { b.visible = !night; }); // V8
  if (signalGroup) signalGroup.visible = !night;
  if (gradeMat) gradeMat.color.set(night ? 0x8fa3c8 : 0xffffff);
  // V9: cycle the grain texture by frame + cool it with the night grade
  if (grainMesh) { grainMesh.material = grainMats[f % 4]; grainMesh.material.color.set(night ? 0x8fa3c8 : 0xffffff); }
  trainBaseShadow.visible = !night; // V9: the day train's ground band
  train.visible = !night;
  nightTrain.visible = f >= 237 && f < 309;
  platform.visible = f >= 309;
  shakeLines.visible = f >= 237 && f < 282;
  wisps.forEach(s => { s.visible = f < 237; });
  sleepers.forEach(s => { s.mesh.visible = f >= 309; });
  if (night) { blobWorker.visible = blobBoss.visible = blobWheel.visible = blobTire.visible = false; castWorker.visible = castBoss.visible = castWheel.visible = false; }

  if (f < 237) {
    // CAMERA (day): dynamic angled 3/4 - low, off the worker's left side,
    // train body running diagonally up-right; never parked.
    camera.fov = 42; camera.updateProjectionMatrix();
    worker.visible = true; worker.scale.setScalar(1); tire.visible = true;
    let targetX, lookY = 1.40;
    if (f < 114) {
      // SINGLES: LOWER and CLOSER (re-measured) — worker fills ~72-78% of
      // frame height (was ~55%); diagonal 3/4 feel kept.
      targetX = wx * 0.8 + 0.02;
      lookY = 1.16;
      const push = seg(f, 0, 150);
      let cz = 4.75 - 0.2 * push - 0.13 * seg(f, 0, 56); // V8: gentle extra push-in across S1 (~3%)
      cz += Math.sin(Math.min(1, Math.max(0, (f - 55) / 12)) * Math.PI) * 0.3 * (f >= 55 && f < 80 ? 1 : 0); // pull-back for the stumble
      camera.position.set(
        targetX - 1.32 + 0.2 * push + Math.sin(t * 0.6) * 0.04,
        0.92 + 0.05 * push + Math.sin(t * 0.83) * 0.018,
        cz);
    } else if (f < 192) { // S3 two-shot: POLISH R2 — pulled BACK to the
      // reference frame_0010 framing: both full-body ~55% of frame height,
      // sandy ground below the feet, train band across the upper half
      const push = seg(f, 114, 191);
      targetX = -0.06; lookY = 1.30;
      camera.position.set(targetX - 1.35 + 0.15 * push + Math.sin(t * 0.6) * 0.04,
        1.30 + Math.sin(t * 0.83) * 0.02, 8.7 - 0.5 * push);
    } else { // S4: hold the worker as the boss departs left
      const push = seg(f, 192, 236);
      targetX = -0.06 + 0.3 * seg(f, 213, 236); lookY = 1.36;
      camera.position.set(targetX - 1.15 + Math.sin(t * 0.6) * 0.04,
        1.12 + Math.sin(t * 0.83) * 0.02, 6.7 - 0.3 * push);
    }
    // V8: barely-there handheld sway on day shots (±~2px, slow sine)
    camera.position.x += Math.sin(t * 1.31) * 0.009;
    camera.position.y += Math.sin(t * 1.73 + 1.2) * 0.007;
    camera.lookAt(targetX + 0.35, lookY, 0.45);
    const shake = (f >= 55 && f < 64 ? Math.exp(-(f - 55) / 3) * 0.012 * Math.sin(f * 2.3) : 0)
      + (f >= 138 && f < 145 ? Math.exp(-(f - 138) / 2.5) * 0.014 * Math.sin(f * 2.6) : 0); // V8: impact kick as the tire lands
    camera.rotation.z += 0.016 * Math.sin(t * 0.45) + shake;
    // Billboard the flat characters toward the camera (the format's 2D-in-3D
    // trick): faces always read while the world stays angled.
    const yawW = Math.atan2(camera.position.x - wx, camera.position.z - 1.55);
    worker.rotation.y = yawW;
    boss.rotation.y = Math.atan2(camera.position.x - bx, camera.position.z - bz);
    wheel.rotation.y = (f >= 55 && f < 96) ? yawW * 0.75 : 0;
    if (f >= 96 && f < 126) tire.rotation.y = yawW * 0.6;
    // contact blobs track their owners; fade/shrink as props lift
    blobWorker.visible = true; blobBoss.visible = boss.visible; blobWheel.visible = f < 114; blobTire.visible = true;
    blobWorker.position.x = wx - 0.10; blobWorker.position.z = 1.55;
    blobBoss.position.x = bx - 0.10; blobBoss.position.z = bz;
    blobWheel.position.x = wheel.position.x - 0.08; blobWheel.position.z = wheel.position.z;
    blobWheel.material.opacity = Math.max(0.3, 0.95 - (wheel.position.y - 0.46) * 1.1);
    blobTire.position.x = tire.position.x - 0.08; blobTire.position.z = tire.position.z;
    blobTire.material.opacity = Math.max(0.3, 0.95 - (tire.position.y - 0.5) * 1.1);
    // V9: cast shadows track their owners on the train face (lower-left,
    // against the upper-right sun) with a slight LAG behind the motion —
    // the throw trails a touch when a figure surges or strides, and the
    // boss's fades as he exits in S4
    const wLag = (f >= 55 && f < 95) ? 0.10 * Math.sin(Math.min(1, (f - 55) / 40) * Math.PI) : 0;
    castWorker.visible = true;
    castWorker.position.set(wx - 0.32 + wLag, 0.93, 0.68);
    castBoss.visible = boss.visible;
    castBoss.position.set(bx - 0.32 + (bWalking ? 0.09 : 0), 0.93, 0.68);
    castBoss.material.opacity = f >= 213 ? Math.max(0, 1 - seg(f, 213, 234)) : 1;
    // V9: the loose wheel's contact shade on the train face — strong
    // while it leans on the train, dissolving as it rolls away (f88+);
    // the mounted tire keeps a whisper of shade behind it in S3
    if (f < 96) {
      castWheel.visible = true;
      castWheel.position.set(wheel.position.x - 0.20, wheel.position.y + 0.42, 0.68);
      castWheel.material.opacity = f < 80 ? 0.9 : Math.max(0, 0.9 - seg(f, 80, 96) * 0.9);
    } else if (f < 192) {
      castWheel.visible = true;
      castWheel.position.set(HUB_X - 0.20, HUB_Y + 0.42, 0.68);
      castWheel.material.opacity = 0.4;
    } else castWheel.visible = false;
  } else if (f < 309) {
    // S5 NIGHT: grey steel train crawls right->left. Beat 1 (f237-261):
    // screech-wheel CLOSE-UP - camera low and tight on the hero wheel,
    // wheel large in the lower-centre/left, fully in frame, rail + shake
    // lines visible. Beat 2 (f262-308): camera rises so 2-3 lit windows
    // with angry faces sit large in the upper-middle while wheels/track
    // hold the lower third - no frame is empty train panel (reference
    // frame_0019 composition). Blend f258-274 between the two framings.
    camera.fov = 46; camera.updateProjectionMatrix();
    const k = seg(f, 237, 308);
    const ntx = 2.6 - 5.2 * k;
    nightTrain.position.x = ntx;
    ntWheels.forEach(w => { w.rotation.z = (2.6 - ntx) / 0.52; });
    ntHero.position.y = HUB_Y + Math.sin(f * 2.3) * 0.012 * (f < 273 ? 1 : 0.35); // screech vibration
    shakeLines.position.set(ntx - 1.6, 0.1, 1.05);
    shakeLines.children.forEach((ln, i) => { ln.material.opacity = (f + i) % 4 < 2 ? 0.85 : 0.25; });
    const heroX = ntx - 1.6;
    const vib = Math.sin(f * 2.3) * 0.008 * (f < 273 ? 1 : 0);
    const aPos = [heroX + 0.45, 1.28 + vib, 4.85], aLook = [heroX + 0.1, 1.3, 0.45]; // beat 1: wheel close-up, windows peeking at top
    const bPos = [ntx * 0.55 - 0.2, 1.82, 5.6], bLook = [ntx * 0.55 - 0.2, 1.9, 0.3]; // beat 2: faces upper-middle
    const m = seg(f, 258, 274);
    const L = (a, b) => a + (b - a) * m;
    camera.position.set(L(aPos[0], bPos[0]), L(aPos[1], bPos[1]), L(aPos[2], bPos[2]));
    camera.lookAt(L(aLook[0], bLook[0]), L(aLook[1], bLook[1]), L(aLook[2], bLook[2]));
    camera.position.y += Math.sin(f * 2.2) * 0.006 * (f < 262 ? 1 : 0.3); // V8: rumble as the night train passes
    camera.rotation.z += 0.01 * Math.sin(t * 0.5);
    worker.visible = false; boss.visible = false; wheel.visible = false; tire.visible = false;
  } else {
    // S6 NIGHT PLATFORM: slow push-in over the sleeping passengers; the
    // worker + boss watch from the far end (reference frame_0026).
    camera.fov = 55; camera.updateProjectionMatrix();
    const push = seg(f, 309, 389);
    camera.position.set(-0.3 + 0.3 * push + Math.sin(t * 0.5) * 0.04, 1.35 - 0.15 * push, 7.0 - 0.9 * push);
    camera.lookAt(0.1, 0.88, 0.5);
    camera.rotation.z += 0.008 * Math.sin(t * 0.4);
    sleepers.forEach(s => {
      drawSleeper(s.mesh.userData.cv.getContext('2d'), s, f);
      s.mesh.userData.tex.needsUpdate = true;
      s.mesh.position.set(s.x, (s.bench ? 0.705 : 0.18) + 0.9375 * s.s - 0.035, s.z);
      s.mesh.scale.setScalar(s.s);
      s.mesh.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z);
    });
    if (dustMotes) { // V10: slow dust drift inside the lamp cones (deterministic in f)
      const pa = dustMotes.geometry.attributes.position;
      for (let i = 0; i < moteBase.length; i++) {
        const m = moteBase[i];
        pa.array[i * 3] = m.x + Math.sin(f * 0.021 + m.ph) * 0.13;
        pa.array[i * 3 + 1] = m.y + Math.sin(f * 0.014 + m.ph * 1.7) * 0.16;
        pa.array[i * 3 + 2] = m.z + Math.cos(f * 0.017 + m.ph) * 0.09;
      }
      pa.needsUpdate = true;
    }
    worker.visible = true; boss.visible = true;
    worker.scale.setScalar(0.5); boss.scale.set(0.5, 0.5, 0.5);
    worker.position.set(1.3, 0.65, 0.3); boss.position.set(1.66, 0.65, 0.3);
    worker.rotation.y = Math.atan2(camera.position.x - 1.3, camera.position.z - 0.3);
    boss.rotation.y = Math.atan2(camera.position.x - 1.66, camera.position.z - 0.3);
    drawChar(worker.userData.cv.getContext('2d'), {
      lean: 1, squash: 1, spread: 30, kneeA: 0, kneeB: 0, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
      coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
      hair: '#c68b4e', hairDark: '#a06a34', hairLight: '#e2b06c', moustache: '#b06a28',
      handL: [180, 450], handR: [336, 450], brow: 'relaxed', mouth: 'grin', lid: 0.3, look: -0.4, lookY: -0.3, sweat: 0, blink: f % 105 === 40 || f % 105 === 41, // V8 blink cadence
    });
    worker.userData.tex.needsUpdate = true;
    drawChar(boss.userData.cv.getContext('2d'), {
      lean: 1, squash: 1, spread: 24, kneeA: 2, kneeB: -2, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
      coat: '#173a2a', coatLight: '#265239', coatDark: '#0e2117', scarf: false, tie: true, goldButtons: true, pockets: false, longCoat: true, hat: 'conductor',
      hair: '#a8a8a4', hairDark: '#7e7e7a', hairLight: '#cfcfcb', moustache: '#9a9a96',
      handL: [196, 392], handR: [316, 392], brow: 'stern', mouth: 'flat', lid: 0.55, look: -0.8, lookY: 0.1, sweat: 0, blink: f % 103 === 50 || f % 103 === 51, // V8 blink cadence
    });
    boss.userData.tex.needsUpdate = true;
    wheel.visible = false; tire.visible = false;
  }
  } else { fullUpdate(f); }
  drawCaption(f);
}


// ============================================================
// FULL FILM EXTENSION (frames 390..2187) — same V12 design system.
// Everything below is new; the approved demo timeline (f0..389) is
// untouched above. update() calls fullUpdate(f) for f >= 390.
// ============================================================

// ---------- shared character option bases ----------
const WORKER_OPTS = {
  coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
  hair: '#c68b4e', hairDark: '#a06a34', hairLight: '#e2b06c', moustache: '#b06a28',
};
const BOSS_OPTS = {
  coat: '#173a2a', coatLight: '#265239', coatDark: '#0e2117', scarf: false, tie: true, goldButtons: true,
  pockets: false, longCoat: true, hat: 'conductor',
  hair: '#a8a8a4', hairDark: '#7e7e7a', hairLight: '#cfcfcb', moustache: '#9a9a96',
};
const RIVAL_OPTS = { // steel train's driver: same design system, dark slate uniform, black hair, smug
  coat: '#2c3140', coatLight: '#3d4457', coatDark: '#191d27', scarf: false, pockets: true, hat: 'flatcap',
  hair: '#2a2530', hairDark: '#171219', hairLight: '#4a4256', moustache: '#2a2530',
};
function drawWorkerF(g, over) {
  drawChar(g, {
    lean: 0, squash: 1, spread: 44, kneeA: 0, kneeB: 2, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
    handL: [170, 440], handR: [342, 440], brow: 'relaxed', mouth: 'grin', lid: 0.25, look: 0, lookY: 0, sweat: 0, blink: false,
    ...WORKER_OPTS, ...over,
  });
}
function drawBossF(g, over) {
  drawChar(g, {
    lean: 1, squash: 1, spread: 24, kneeA: 2, kneeB: -2, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
    handL: [196, 392], handR: [316, 392], brow: 'stern', mouth: 'flat', lid: 0.55, look: 0, lookY: 0.1, sweat: 0, blink: false,
    ...BOSS_OPTS, ...over,
  });
}
function drawRivalF(g, over) {
  drawChar(g, {
    lean: 0, squash: 1, spread: 40, kneeA: 0, kneeB: 2, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
    handL: [172, 436], handR: [340, 436], brow: 'stern', mouth: 'grin', lid: 0.48, look: 0.4, lookY: 0, sweat: 0, blink: false,
    ...RIVAL_OPTS, ...over,
  });
}
const rival = makeChar(); rival.visible = false;

// ---------- BABY (tiny egg head, swaddle body, one-eye beat) ----------
function drawBaby(g, o) {
  g.clearRect(0, 0, 512, 640);
  const f = o.f || 0;
  // swaddle blanket body (bottom of the card)
  g.save();
  g.beginPath();
  g.moveTo(150, 640); g.quadraticCurveTo(140, 420, 196, 372);
  g.quadraticCurveTo(256, 344, 316, 372); g.quadraticCurveTo(372, 420, 362, 640);
  g.closePath();
  const bg = g.createLinearGradient(150, 0, 362, 0);
  bg.addColorStop(0, '#7fb0d8'); bg.addColorStop(0.5, '#a8cbe8'); bg.addColorStop(1, '#6d9ec6');
  g.fillStyle = bg; g.fill(); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  g.clip();
  g.strokeStyle = 'rgba(36,60,90,0.35)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(168, 500); g.quadraticCurveTo(256, 540, 348, 492); g.stroke(); // blanket fold
  g.beginPath(); g.moveTo(176, 566); g.quadraticCurveTo(256, 602, 340, 560); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(150, 372, 212, 26);
  g.restore();
  // BIG egg head (same bezier egg language as headPath, recentred)
  const hp = () => {
    g.beginPath();
    g.moveTo(256, 66);
    g.bezierCurveTo(322, 68, 382, 156, 390, 244);
    g.bezierCurveTo(386, 302, 322, 348, 256, 351);
    g.bezierCurveTo(190, 348, 126, 302, 122, 244);
    g.bezierCurveTo(130, 156, 190, 68, 256, 66);
    g.closePath();
  };
  hp(); g.fillStyle = '#fdfbf7'; g.fill();
  g.save(); hp(); g.clip();
  const side = g.createLinearGradient(120, 0, 210, 0);
  side.addColorStop(0, 'rgba(198,150,98,0.4)'); side.addColorStop(1, 'rgba(198,150,98,0)');
  g.fillStyle = side; g.fillRect(118, 60, 96, 296);
  const kiss = g.createRadialGradient(330, 100, 6, 330, 100, 120);
  kiss.addColorStop(0, 'rgba(255,253,242,0.32)'); kiss.addColorStop(1, 'rgba(255,253,242,0)');
  g.fillStyle = kiss; g.fillRect(210, 60, 185, 160);
  g.fillStyle = 'rgba(238,140,110,0.4)'; // big rosy baby cheeks
  g.beginPath(); g.ellipse(182, 272, 30, 18, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(330, 272, 30, 18, 0, 0, 7); g.fill();
  g.restore();
  hp(); g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  // single hair curl on the crown
  g.strokeStyle = '#6e4520'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.arc(256, 62, 17, Math.PI * 0.95, Math.PI * 1.95); g.stroke();
  g.beginPath(); g.arc(268, 52, 9, Math.PI * 1.1, Math.PI * 2.2); g.stroke();
  // eyes: closed arcs; the RIGHT eye opens by o.eyeOpen (0..1)
  g.strokeStyle = INK_HEX; g.fillStyle = INK_HEX; g.lineCap = 'round';
  g.lineWidth = 8;
  g.beginPath(); g.arc(198, 232, 19, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); // left eye: closed
  const eo = o.eyeOpen || 0;
  if (eo < 0.25) {
    g.beginPath(); g.arc(314, 232, 19, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  } else { // right eye open: tall oval + pupil looking toward the noise
    g.beginPath(); g.ellipse(314, 234, 15, 6 + 18 * eo, 0, 0, 7);
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.stroke();
    if (eo > 0.6) {
      g.beginPath(); g.ellipse(320, 238, 7, 12 * eo, 0, 0, 7); g.fillStyle = INK_HEX; g.fill();
      g.beginPath(); g.arc(322, 232, 2.4, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
    g.strokeStyle = INK_HEX; g.lineWidth = 9; // heavy lid line above the open eye
    g.beginPath(); g.moveTo(298, 216 - 8 * eo); g.quadraticCurveTo(314, 211 - 8 * eo, 330, 216 - 8 * eo); g.stroke();
  }
  // soft brows + tiny mouth
  g.lineWidth = 6; g.globalAlpha = 0.8;
  g.beginPath(); g.moveTo(182, 196); g.quadraticCurveTo(198, 191, 214, 195); g.stroke();
  g.beginPath(); g.moveTo(298, 195); g.quadraticCurveTo(314, 191, 330, 196); g.stroke();
  g.globalAlpha = 1;
  if (o.yawn) { g.beginPath(); g.ellipse(256, 292, 10, 13, 0, 0, 7); g.fill(); }
  else { g.lineWidth = 6.5; g.beginPath(); g.arc(256, 282, 12, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  if (o.zzz) { // drifting Zzz, same glow language as the sleepers
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ph = (f * 0.045 + 0.2) % 1;
    g.save(); g.shadowColor = 'rgba(255,224,168,0.95)'; g.shadowBlur = 14; g.fillStyle = '#fff3d4';
    for (let i = 0; i < 3; i++) {
      const lp = (ph + i / 3) % 1;
      g.globalAlpha = 0.3 + 0.7 * Math.sin(lp * Math.PI);
      g.font = `900 ${26 + lp * 26}px Arial, sans-serif`;
      g.fillText('Z', 350 + lp * 56, 190 - lp * 62);
    }
    g.restore(); g.globalAlpha = 1;
  }
}
const baby = makeChar(); baby.visible = false;

// ---------- seated passengers for the coach interiors ----------
// Same egg-head system, drawn seated: head + shoulders + torso on one card.
function drawPax(g, o) {
  g.clearRect(0, 0, 512, 640);
  const f = o.f || 0;
  // torso / shoulders (bottom of card)
  g.beginPath();
  g.moveTo(116, 640); g.quadraticCurveTo(120, 470, 196, 442);
  g.quadraticCurveTo(256, 428, 316, 442); g.quadraticCurveTo(392, 470, 396, 640);
  g.closePath();
  const tg = g.createLinearGradient(116, 0, 396, 0);
  tg.addColorStop(0, o.coat); tg.addColorStop(0.45, o.coatL || o.coat); tg.addColorStop(1, o.coatDark || o.coat);
  g.fillStyle = tg; g.fill(); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  g.save();
  g.beginPath();
  g.moveTo(116, 640); g.quadraticCurveTo(120, 470, 196, 442);
  g.quadraticCurveTo(256, 428, 316, 442); g.quadraticCurveTo(392, 470, 396, 640);
  g.closePath(); g.clip();
  const tv = g.createLinearGradient(0, 430, 0, 640);
  tv.addColorStop(0, 'rgba(255,240,200,0.16)'); tv.addColorStop(1, 'rgba(20,10,0,0.34)');
  g.fillStyle = tv; g.fillRect(110, 428, 292, 214);
  g.restore();
  // egg head (headPath geometry, shifted down so the chin meets the torso)
  g.save(); g.translate(0, 128);
  headPath(g); g.fillStyle = '#fdfbf7'; g.fill();
  g.save(); headPath(g); g.clip();
  const side = g.createLinearGradient(134, 0, 226, 0);
  side.addColorStop(0, 'rgba(198,150,98,0.45)'); side.addColorStop(1, 'rgba(198,150,98,0)');
  g.fillStyle = side; g.fillRect(132, 40, 98, 266);
  g.fillStyle = 'rgba(230,158,102,0.22)';
  g.beginPath(); g.ellipse(190, 250, 22, 13, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(322, 250, 22, 13, 0, 0, 7); g.fill();
  // side hair panels hugging the egg (simplified panel pair)
  const hg = g.createLinearGradient(0, 96, 0, 272);
  hg.addColorStop(0, o.hairLight || o.hair); hg.addColorStop(0.35, o.hair); hg.addColorStop(1, o.hairDark || o.hair);
  g.fillStyle = hg;
  g.beginPath(); g.ellipse(168, 182, 30, 88, 0.1, 0, 7); g.fill();
  g.beginPath(); g.ellipse(344, 182, 30, 88, -0.1, 0, 7); g.fill();
  g.fillRect(150, 44, 212, 52); // crown band
  g.restore();
  headPath(g); g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  // face variants (eye line y ~208+128 = 336 in card space; drawn in head space here)
  g.strokeStyle = INK_HEX; g.fillStyle = INK_HEX; g.lineCap = 'round';
  if (o.variant === 'sleep') {
    g.lineWidth = 8;
    g.beginPath(); g.arc(202, 202, 16, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.beginPath(); g.arc(310, 202, 16, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(184, 172); g.quadraticCurveTo(202, 168, 220, 171); g.stroke();
    g.beginPath(); g.moveTo(292, 171); g.quadraticCurveTo(310, 168, 328, 172); g.stroke();
    if (o.snore) { g.beginPath(); g.ellipse(256, 254, 8, 10, 0, 0, 7); g.fill(); }
    else { g.lineWidth = 6.5; g.beginPath(); g.arc(256, 244, 13, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  } else if (o.variant === 'annoyed') { // >_< squeezed eyes, shout mouth (screech!)
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(184, 196); g.lineTo(204, 206); g.lineTo(184, 216); g.stroke();
    g.beginPath(); g.moveTo(328, 196); g.lineTo(308, 206); g.lineTo(328, 216); g.stroke();
    g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(186, 178); g.lineTo(206, 186); g.stroke();
    g.beginPath(); g.moveTo(326, 178); g.lineTo(306, 186); g.stroke();
    g.beginPath(); g.ellipse(256, 252, 10, 13, 0, 0, 7); g.fillStyle = '#7a1f1f'; g.fill();
  } else { // awake / worried
    for (const ex of [202, 310]) {
      g.beginPath(); g.ellipse(ex, 208, 14, 22, 0, 0, 7);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.stroke();
      g.beginPath(); g.ellipse(ex + (o.look || 0) * 5, 211, 7, 12, 0, 0, 7); g.fillStyle = INK_HEX; g.fill();
      g.beginPath(); g.arc(ex + 2, 205, 2.2, 0, 7); g.fillStyle = '#fff'; g.fill(); g.fillStyle = INK_HEX;
    }
    g.lineWidth = 6.5;
    g.beginPath(); g.arc(256, 262, 12, Math.PI + 0.5, -0.5); g.stroke(); // frown
  }
  if (o.moustache) {
    g.fillStyle = o.moustache;
    g.beginPath(); g.ellipse(230, 236, 24, 8.5, -0.1, 0, 7); g.fill();
    g.beginPath(); g.ellipse(282, 236, 24, 8.5, 0.1, 0, 7); g.fill();
  }
  g.restore(); // un-translate head
  if (o.variant === 'bread') { // bread slices clamped over BOTH ears
    for (const bx of [128, 384]) {
      g.save(); g.translate(bx, 330); g.rotate(bx < 256 ? -0.12 : 0.12);
      rr(g, -34, -52, 68, 104, 26);
      g.fillStyle = '#eec27f'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#b57e35'; g.stroke();
      rr(g, -22, -40, 44, 80, 18);
      g.fillStyle = '#f7ddab'; g.fill();
      g.restore();
    }
  }
  if (o.zzz) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ph = (f * 0.045 + (o.phase || 0)) % 1;
    g.save(); g.shadowColor = 'rgba(255,224,168,0.95)'; g.shadowBlur = 13; g.fillStyle = '#fff3d4';
    for (let i = 0; i < 3; i++) {
      const lp = (ph + i / 3) % 1;
      g.globalAlpha = 0.3 + 0.7 * Math.sin(lp * Math.PI);
      g.font = `900 ${24 + lp * 24}px Arial, sans-serif`;
      g.fillText('Z', 356 + lp * 52, 130 - lp * 56);
    }
    g.restore(); g.globalAlpha = 1;
  }
}

// ---------- props ----------
function makePump() {
  const grp = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xc2262f, roughness: 0.45, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c2a33, roughness: 0.6, metalness: 0.4 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 12), red);
  body.position.y = 0.3; grp.add(body);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.07), dark);
  handle.position.y = 0.6; grp.add(handle);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), dark);
  shaft.position.y = 0.53; grp.add(shaft);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.12), dark);
  base.position.y = 0.025; grp.add(base);
  const hose = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 8, 20, Math.PI * 1.2), dark);
  hose.position.set(0.1, 0.1, 0); hose.rotation.z = -0.6; grp.add(hose);
  grp.traverse(m => { m.castShadow = true; });
  grp.visible = false; scene.add(grp); return grp;
}
const pump = makePump();

const letter = (() => { // "YOU'RE FIRED" letter card
  const c = document.createElement('canvas'); c.width = 256; c.height = 340;
  const x = c.getContext('2d');
  x.fillStyle = '#f7f2df'; x.fillRect(0, 0, 256, 340);
  x.strokeStyle = INK_HEX; x.lineWidth = 8; x.strokeRect(6, 6, 244, 328);
  x.fillStyle = '#8c1d18'; x.textAlign = 'center';
  x.font = '900 44px Arial'; x.fillText("YOU'RE", 128, 92);
  x.font = '900 58px Arial'; x.fillText('FIRED', 128, 158);
  x.strokeStyle = 'rgba(36,23,38,0.55)'; x.lineWidth = 4;
  for (const ly of [206, 240, 274]) { x.beginPath(); x.moveTo(38, ly); x.lineTo(218, ly); x.stroke(); }
  x.fillStyle = '#8c1d18'; x.beginPath(); x.arc(204, 300, 17, 0, 7); x.fill(); // wax seal
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.69),
    new THREE.MeshBasicMaterial({ map: t, transparent: false, side: THREE.DoubleSide }));
  m.visible = false; scene.add(m); return m;
})();

const pillow = (() => {
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xf2eee0, roughness: 0.95, envMapIntensity: 0.2 }));
  m.scale.set(1, 0.42, 0.62); m.castShadow = true; grp.add(m);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 6, 32),
    new THREE.MeshStandardMaterial({ color: 0xd8d2c0, roughness: 1 }));
  seam.rotation.x = Math.PI / 2; seam.scale.set(1, 0.62, 1); grp.add(seam);
  grp.visible = false; scene.add(grp); return grp;
})();

const hornGrp = (() => { // brass cab horn + blast rings
  const grp = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.8, envMapIntensity: 1.2 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 10), brass);
  pipe.rotation.z = Math.PI / 2 - 0.25; grp.add(pipe);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 16, 1, true), brass);
  bell.rotation.z = -Math.PI / 2 - 0.25; bell.position.set(0.24, 0.045, 0); grp.add(bell);
  grp.visible = false; scene.add(grp); return grp;
})();
const blastRings = [];
{
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    r.visible = false; scene.add(r); blastRings.push(r);
  }
}

const woodRing = (() => { // the wooden ring that saves the day
  const grp = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xa06a34, roughness: 0.9, envMapIntensity: 0.15 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.062, 12, 36), wood);
  grp.add(ring);
  const bandM = new THREE.MeshStandardMaterial({ color: 0x6e4520, roughness: 0.9 });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.066, 8, 36, 0.16), bandM);
    b.rotation.z = i * 2.1 + 0.4; grp.add(b);
  }
  grp.traverse(m => { m.castShadow = true; });
  grp.visible = false; scene.add(grp); return grp;
})();

// far track (for the steel train) + ground extension behind the hero track
const farWorld = new THREE.Group(); farWorld.visible = false; scene.add(farWorld);
{
  const gT = noiseTex('#c9a05e', ['#b8894a', '#eec87e', '#9c743c'], 5200, 512, 10); gT.repeat.set(8, 2);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(46, 7.5), new THREE.MeshStandardMaterial({ map: gT, roughness: 1, envMapIntensity: 0.1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, -0.012, -3.4); gnd.receiveShadow = true; farWorld.add(gnd);
  const slpM = new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 });
  for (let x = -14; x <= 16; x += 0.72) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 1.7), slpM);
    s.position.set(x, 0.035, -2.2); farWorld.add(s);
  }
  const railM = new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.3, roughness: 0.4 });
  for (const dz of [-2.53, -1.87]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(32, 0.09, 0.07), railM);
    r.position.set(1, 0.1, dz); farWorld.add(r);
  }
}

// a second full train side (the rival's steel train), wheels stored for spin
function makeSideTrain(bodyCol, bandCol, wheelType) {
  const grp = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  const g = cv.getContext('2d');
  const vg = g.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, bodyCol[0]); vg.addColorStop(0.45, bodyCol[1]); vg.addColorStop(1, bodyCol[2]);
  g.fillStyle = vg; g.fillRect(0, 0, 1024, 256);
  const sweep = g.createLinearGradient(0, 256, 1024, 0);
  sweep.addColorStop(0, 'rgba(10,10,20,0.22)'); sweep.addColorStop(1, 'rgba(200,215,240,0.20)');
  g.fillStyle = sweep; g.fillRect(0, 0, 1024, 256);
  for (let x = 24; x < 1024; x += 48) for (const y of [42, 214]) {
    g.fillStyle = 'rgba(12,14,20,0.8)'; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill();
    g.fillStyle = 'rgba(210,220,240,0.85)'; g.beginPath(); g.arc(x - 1.4, y - 1.6, 1.8, 0, 7); g.fill();
  }
  for (let x = 0; x <= 1024; x += 128) {
    g.strokeStyle = 'rgba(10,12,18,0.55)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  const bodyT = new THREE.CanvasTexture(cv); bodyT.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(new THREE.BoxGeometry(15, 1.5, 1.1), new THREE.MeshStandardMaterial({ map: bodyT, roughness: 0.5, metalness: 0.25, envMapIntensity: 0.5 }));
  body.position.set(0, 1.32, 0); body.castShadow = true; grp.add(body); inkEdges(body, 0x10131c, 0.6);
  const band = new THREE.Mesh(new THREE.BoxGeometry(15, 1.25, 1.1), new THREE.MeshStandardMaterial({ color: bandCol, roughness: 0.7, envMapIntensity: 0.25 }));
  band.position.set(0, 2.7, 0); band.castShadow = true; grp.add(band); inkEdges(band, 0x10131c, 0.6);
  const goldM = new THREE.MeshStandardMaterial({ color: 0x8a8074, roughness: 0.5, metalness: 0.4 });
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(15, 0.09, 1.14), goldM);
  stripe.position.set(0, 2.03, 0); grp.add(stripe);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.22, 0.95), new THREE.MeshStandardMaterial({ color: 0x1f232b, roughness: 0.85 }));
  roof.position.set(0, 3.44, 0); grp.add(roof);
  const under = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.34, 0.9), new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.95 }));
  under.position.set(0, 0.4, 0); grp.add(under);
  // windows with simple passenger silhouettes behind glass
  const winFrameM = new THREE.MeshStandardMaterial({ color: 0x6a655c, roughness: 0.6 });
  const glassCv = document.createElement('canvas'); glassCv.width = 128; glassCv.height = 96;
  const gx = glassCv.getContext('2d');
  const wg = gx.createLinearGradient(0, 0, 0, 96);
  wg.addColorStop(0, '#54687e'); wg.addColorStop(1, '#26313e');
  gx.fillStyle = wg; gx.fillRect(0, 0, 128, 96);
  gx.fillStyle = 'rgba(215,232,248,0.35)'; gx.fillRect(14, 0, 20, 96);
  gx.fillStyle = 'rgba(14,16,22,0.6)';
  gx.beginPath(); gx.arc(64, 52, 15, 0, 7); gx.fill();
  gx.beginPath(); gx.ellipse(64, 96, 27, 20, 0, 0, 7); gx.fill();
  gx.strokeStyle = 'rgba(40,30,16,0.8)'; gx.lineWidth = 6;
  gx.beginPath(); gx.moveTo(64, 0); gx.lineTo(64, 96); gx.moveTo(0, 48); gx.lineTo(128, 48); gx.stroke();
  const glassT = new THREE.CanvasTexture(glassCv); glassT.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.78, 0.04), winFrameM);
    fr.position.set(x, 2.78, 0.53); grp.add(fr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.64), new THREE.MeshBasicMaterial({ map: glassT }));
    gl.position.set(x, 2.78, 0.555); grp.add(gl);
  }
  const wheels = [];
  for (const wx of [-5.6, -4.4, 4.6, 5.8]) {
    const w = wheelType === 'steel' ? steelWheel() : rubberTire();
    w.position.set(wx, 0.52, 0.42); w.scale.setScalar(wheelType === 'steel' ? 1.0 : 1.02);
    grp.add(w); wheels.push(w);
  }
  grp.userData.wheels = wheels;
  grp.visible = false; scene.add(grp); return grp;
}
const steelTrain = makeSideTrain(['#828fa1', '#59667a', '#39434f'], 0x55534a, 'steel');
steelTrain.position.z = -2.2;

// ---------- coach interiors (steel = harsh, tire = calm) ----------
function makeInterior(kind) {
  const grp = new THREE.Group();
  const steel = kind === 'steel';
  const wallM = new THREE.MeshBasicMaterial({ color: steel ? 0x6a6156 : 0xe3cd96 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.4), wallM);
  wall.position.set(0, 2.5, -1.5); grp.add(wall);
  // window band: bright rectangles with sky streaks
  const winCv = document.createElement('canvas'); winCv.width = 128; winCv.height = 96;
  const wx2 = winCv.getContext('2d');
  const wg = wx2.createLinearGradient(0, 0, 0, 96);
  wg.addColorStop(0, '#a8cbe8'); wg.addColorStop(1, '#e8d9a8');
  wx2.fillStyle = wg; wx2.fillRect(0, 0, 128, 96);
  wx2.fillStyle = 'rgba(255,255,255,0.5)';
  wx2.beginPath(); wx2.ellipse(34, 26, 20, 8, 0, 0, 7); wx2.fill();
  wx2.beginPath(); wx2.ellipse(92, 18, 15, 6, 0, 0, 7); wx2.fill();
  const winT = new THREE.CanvasTexture(winCv); winT.colorSpace = THREE.SRGBColorSpace;
  const frameM = new THREE.MeshStandardMaterial({ color: steel ? 0x4a4a52 : 0x7a5230, roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const x = -3.6 + i * 2.4;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.06), frameM);
    fr.position.set(x, 3.35, -1.44); grp.add(fr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.98), new THREE.MeshBasicMaterial({ map: winT }));
    gl.position.set(x, 3.35, -1.4); grp.add(gl);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), new THREE.MeshStandardMaterial({ color: steel ? 0x4c4438 : 0x8a6a44, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1); grp.add(floor);
  // seat backs (two rows) — passengers sit behind the front row
  const seatM = new THREE.MeshStandardMaterial({ color: steel ? 0x44454e : 0x7a3b2e, roughness: 0.85 });
  const seatTopM = new THREE.MeshStandardMaterial({ color: steel ? 0x5a5b66 : 0x9c4a34, roughness: 0.85 });
  for (const sx of [-2.7, -0.9, 0.9, 2.7]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 0.16), seatM);
    sb.position.set(sx, 0.62, 0.95); sb.castShadow = true; grp.add(sb);
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.1, 0.2), seatTopM);
    st.position.set(sx, 1.17, 0.95); grp.add(st);
    const sb2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 0.16), seatM);
    sb2.position.set(sx, 0.62, 2.15); grp.add(sb2);
  }
  const lamp = new THREE.PointLight(steel ? 0xffc98a : 0xffd9a0, 14, 12, 1.6);
  lamp.position.set(0, 3.6, 1.6); grp.add(lamp);
  grp.visible = false; scene.add(grp); return grp;
}
const interiorSteel = makeInterior('steel');
const interiorTire = makeInterior('tire');
// passenger cards for the interiors (redrawn per-scene with variants)
const paxSteel = [], paxTire = [];
{
  const defsS = [
    { hair: '#3a3230', hairLight: '#5a504c', hairDark: '#241e1c', coat: '#5a6a7a', coatL: '#74879a', coatDark: '#3c4a58' },
    { hair: '#8a8a86', hairLight: '#b2b2ae', hairDark: '#5f5f5b', coat: '#7a4a3a', coatL: '#9c6250', coatDark: '#543126', moustache: '#8a8a86' },
    { hair: '#6e4520', hairLight: '#96683a', hairDark: '#4a2c12', coat: '#4a5d3a', coatL: '#63794e', coatDark: '#33402a' },
    { hair: '#26222b', hairLight: '#453f4f', hairDark: '#141118', coat: '#6a3a5a', coatL: '#8a4f78', coatDark: '#482740' },
  ];
  const defsT = [
    { hair: '#6e4520', hairLight: '#96683a', hairDark: '#4a2c12', coat: '#3a6a8c', coatL: '#4f89b3', coatDark: '#274a63' },
    { hair: '#9a9a94', hairLight: '#c6c6be', hairDark: '#6e6e66', coat: '#8c3a3a', coatL: '#ad4f4f', coatDark: '#632828', moustache: '#9a9a94' },
    { hair: '#2e2a33', hairLight: '#4c4654', hairDark: '#17131d', coat: '#b07a2e', coatL: '#cf9a45', coatDark: '#7d5518' },
    { hair: '#b5502e', hairLight: '#d4764c', hairDark: '#823418', coat: '#4a7a4e', coatL: '#639c66', coatDark: '#335433' },
  ];
  for (let i = 0; i < 4; i++) {
    const ms = makeChar(); ms.visible = false;
    ms.position.set(-2.7 + i * 1.8, 1.62, 0.35); ms.scale.setScalar(0.68);
    paxSteel.push({ mesh: ms, def: defsS[i], phase: i * 0.23 });
    const mt = makeChar(); mt.visible = false;
    mt.position.set(-2.7 + i * 1.8, 1.62, 0.35); mt.scale.setScalar(0.68);
    paxTire.push({ mesh: mt, def: defsT[i], phase: i * 0.31 + 0.1 });
  }
}

// landslide: rock pile across BOTH tracks + dust slab
const landslide = new THREE.Group(); landslide.visible = false; scene.add(landslide);
{
  const rockM = new THREE.MeshStandardMaterial({ color: 0x7d7268, roughness: 1 });
  const rockM2 = new THREE.MeshStandardMaterial({ color: 0x5d5348, roughness: 1 });
  const rockM3 = new THREE.MeshStandardMaterial({ color: 0x96887a, roughness: 1 });
  let sd = 31; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pile = (cz) => {
    for (let i = 0; i < 16; i++) {
      const r = 0.22 + rn() * 0.5;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r), [rockM, rockM2, rockM3][i % 3]);
      const px = (rn() * 2 - 1) * 0.85, pz = cz + (rn() * 2 - 1) * 0.55;
      const py = r * 0.55 + (Math.abs(px) < 0.4 && rn() > 0.4 ? r * 0.85 : 0);
      rock.position.set(px, py, pz);
      rock.rotation.set(rn() * 3, rn() * 3, rn() * 3);
      rock.castShadow = true; rock.receiveShadow = true; landslide.add(rock);
    }
  };
  pile(0.35); pile(-2.2);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x8a6f4d, roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2; dirt.position.set(0, 0.015, -0.9); landslide.add(dirt);
  landslide.position.set(7.5, 0, 0);
}
// mud patch for the finale
const mud = new THREE.Group(); mud.visible = false; scene.add(mud);
{
  const patch = new THREE.Mesh(new THREE.CircleGeometry(2.3, 24),
    new THREE.MeshStandardMaterial({ color: 0x5a4026, roughness: 0.65, envMapIntensity: 0.35 }));
  patch.rotation.x = -Math.PI / 2; patch.position.set(11.8, 0.02, -2.2); mud.add(patch);
  const patch2 = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20),
    new THREE.MeshStandardMaterial({ color: 0x6b4e2e, roughness: 0.6, envMapIntensity: 0.4 }));
  patch2.rotation.x = -Math.PI / 2; patch2.position.set(13.4, 0.025, -1.9); mud.add(patch2);
  for (let i = 0; i < 7; i++) { // splash blobs (scaled in the finale)
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.07, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x54391f, roughness: 0.7 }));
    s.position.set(10.6 + (i % 4) * 0.55, 0.1, -2.6 + (i % 3) * 0.4);
    s.userData.i = i; mud.add(s); mud.userData['splash' + i] = s;
  }
}
// brake sparks + slide smoke for the steel train
const sparks = [];
{
  const sm = new THREE.MeshBasicMaterial({ color: 0xffc94d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.03), sm.clone());
    s.visible = false; scene.add(s); sparks.push(s);
  }
}
const slideSmoke = [];
{
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.14 + i * 0.03, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xcfc8bc, transparent: true, opacity: 0, roughness: 1 }));
    s.visible = false; scene.add(s); slideSmoke.push(s);
  }
}


// ---------- stage management for the continuation ----------
function resetStage(f, t) {
  // day lighting defaults (scenes override as needed)
  sun.intensity = 3.05; sun.color.set(0xffbe78);
  hemi.intensity = 1.15; fill.intensity = 0.32; bounce.intensity = 0.55;
  scene.background.set(0x9fc3e8);
  if (skyMesh) skyMesh.visible = true;
  if (moonMesh) moonMesh.visible = false;
  if (scene.fog) scene.fog.density = 0;
  bldgs.forEach(b => { b.visible = true; });
  if (signalGroup) signalGroup.visible = true;
  if (gradeMat) gradeMat.color.set(0xffffff);
  if (grainMesh) { grainMesh.material = grainMats[f % 4]; grainMesh.material.color.set(0xffffff); }
  trainBaseShadow.visible = true;
  // hide everything the continuation owns; scenes re-enable what they use
  train.visible = false; train.position.set(0, 0, 0); train.rotation.set(0, 0, 0);
  nightTrain.visible = false; platform.visible = false;
  steelTrain.visible = false; steelTrain.position.set(0, 0, -2.2); steelTrain.rotation.set(0, 0, 0);
  farWorld.visible = false;
  interiorSteel.visible = false; interiorTire.visible = false;
  worker.visible = false; boss.visible = false; rival.visible = false; baby.visible = false;
  wheel.visible = false; tire.visible = false;
  sleepers.forEach(s => { s.mesh.visible = false; });
  paxSteel.forEach(p => { p.mesh.visible = false; });
  paxTire.forEach(p => { p.mesh.visible = false; });
  pump.visible = false; letter.visible = false; pillow.visible = false;
  hornGrp.visible = false; blastRings.forEach(r => { r.visible = false; });
  woodRing.visible = false; landslide.visible = false; mud.visible = false;
  sparks.forEach(s => { s.visible = false; });
  slideSmoke.forEach(s => { s.visible = false; });
  blobWorker.visible = blobBoss.visible = blobWheel.visible = blobTire.visible = false;
  castWorker.visible = castBoss.visible = castWheel.visible = false;
  shakeLines.visible = false;
  wisps.forEach(s => { s.visible = false; });
}
function setCam(x, y, z, lx, ly, lz, fov) {
  camera.fov = fov || 42; camera.updateProjectionMatrix();
  camera.position.set(x, y, z); camera.lookAt(lx, ly, lz);
}
function showBlob(blob, x, z, op) {
  blob.visible = true; blob.position.x = x; blob.position.z = z;
  if (op != null) blob.material.opacity = op;
}
function showCast(cast, x, y) { cast.visible = true; cast.position.set(x, y == null ? 0.93 : y, 0.68); cast.material.opacity = 1; }
function yawTo(mesh, x, z) { mesh.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); }
function spinWheels(grp, dist) { grp.userData.wheels.forEach(w => { w.rotation.z = -dist / 0.52; }); }

// N1 DEAL (f390-488): boss grants ONE trip, warns about a single waking passenger
function sceneDeal(f, t) {
  train.visible = true;
  const wx = 0.66, bx = -0.78;
  worker.visible = true; boss.visible = true;
  worker.position.set(wx, 0.94, 1.55); boss.position.set(bx, 0.94, 1.5);
  const warn = f >= 437; // "But if a single passenger wakes up..."
  const wag = warn ? Math.sin((f - 437) * 0.55) * 14 : 0;
  drawWorkerF(worker.userData.cv.getContext('2d'), warn
    ? { brow: 'strain', mouth: 'flat', lid: 0.3, look: -0.7, lookY: -0.2, sweat: 0.7, handL: [168, 448], handR: [330, 452] }
    : { brow: 'relaxed', mouth: 'smile', lid: 0.22, look: -0.6, lookY: -0.3, handL: [164, 442], handR: [336, 448] });
  worker.userData.tex.needsUpdate = true;
  drawBossF(boss.userData.cv.getContext('2d'), warn
    ? { brow: 'stern', mouth: 'o', lid: 0.5, look: 0.85, lookY: 0, handL: [196, 392], handR: [352, 268 + wag] } // one finger UP, wagging the warning
    : { brow: 'stern', mouth: 'flat', lid: 0.55, look: 0.8, lookY: 0.1, handL: [196, 392], handR: [368, 330] }); // points at the train: "one trip"
  boss.userData.tex.needsUpdate = true;
  showBlob(blobWorker, wx - 0.10, 1.55); showBlob(blobBoss, bx - 0.10, 1.5);
  showCast(castWorker, wx - 0.32); showCast(castBoss, bx - 0.32);
  tire.visible = true; tire.position.set(HUB_X, HUB_Y, FACE_Z + 0.62); tire.rotation.set(0, 0, 0); tire.scale.setScalar(1);
  showBlob(blobTire, HUB_X - 0.08, 1.24, 0.9);
  const push = seg(f, 390, 488);
  setCam(-1.41 + 0.15 * push + Math.sin(t * 0.6) * 0.04, 1.30 + Math.sin(t * 0.83) * 0.02, 8.7 - 0.5 * push, 0.29, 1.30, 0.45);
  camera.rotation.z += 0.016 * Math.sin(t * 0.45);
  yawTo(worker, wx, 1.55); yawTo(boss, bx, 1.5);
}

// N2a RIVAL INTRO (f489-545): the steel train's driver — smug, arms crossed
function sceneRivalIntro(f, t) {
  farWorld.visible = true;
  steelTrain.visible = true; steelTrain.position.set(1.5, 0, -2.2);
  train.visible = true;
  const rx = 0.9;
  rival.visible = true; rival.position.set(rx, 0.94, 1.5);
  drawRivalF(rival.userData.cv.getContext('2d'), {
    brow: 'stern', mouth: 'grin', lid: 0.5, look: -0.7, lookY: 0.05,
    handL: [300, 372], handR: [214, 372], // arms crossed over the chest
  });
  rival.userData.tex.needsUpdate = true;
  showBlob(blobBoss, rx - 0.10, 1.5); // reuse a blob + cast for the rival
  castBoss.visible = true; castBoss.position.set(rx - 0.3, 0.93, -1.5); castBoss.material.opacity = 0.7;
  const push = seg(f, 489, 545);
  setCam(rx - 1.5 + Math.sin(t * 0.6) * 0.04, 1.24, 5.6 - 0.3 * push, rx + 0.1, 1.32, 0.6);
  camera.rotation.z += 0.014 * Math.sin(t * 0.45);
  yawTo(rival, rx, 1.5);
}

// N2b PUMP TOSS (f546-630): rival tosses a bicycle pump; worker catches it, puzzled
function scenePump(f, t) {
  farWorld.visible = true;
  steelTrain.visible = true; steelTrain.position.set(1.5, 0, -2.2);
  train.visible = true;
  const rx = 1.05, wx = -0.85;
  rival.visible = true; rival.position.set(rx, 0.94, 1.5);
  worker.visible = true; worker.position.set(wx, 0.94, 1.55);
  const tossed = f >= 559, caught = f >= 598;
  drawRivalF(rival.userData.cv.getContext('2d'), caught
    ? { brow: 'stern', mouth: 'grin', lid: 0.5, look: -0.8, handL: [300, 372], handR: [214, 372] } // back to crossed arms, smug
    : { brow: 'stern', mouth: 'grin', lid: 0.45, look: -0.7, handL: [180, 430], handR: tossed ? [392, 300] : [330, 420] });
  rival.userData.tex.needsUpdate = true;
  drawWorkerF(worker.userData.cv.getContext('2d'), caught
    ? { brow: 'strain', mouth: 'flat', lid: 0.28, look: 0.75, lookY: 0.35, sweat: 0.5, handL: [196, 428], handR: [318, 428] } // holding the pump, staring at it
    : { brow: 'shock', mouth: 'o', lid: 0.1, look: 0.8, lookY: -0.3, handL: [150, 380], handR: [356, 380] }); // hands up to catch
  worker.userData.tex.needsUpdate = true;
  showBlob(blobWorker, wx - 0.10, 1.55); showBlob(blobBoss, rx - 0.10, 1.5);
  showCast(castWorker, wx - 0.32); castBoss.visible = true; castBoss.position.set(rx - 0.3, 0.93, -1.5); castBoss.material.opacity = 0.7;
  pump.visible = true;
  if (!tossed) { pump.position.set(rx + 0.42, 0.62, 1.62); pump.rotation.z = 0.5; }
  else if (!caught) { // parabolic arc rival -> worker, spinning
    const k = seg(f, 559, 598);
    pump.position.set(rx + 0.42 + (wx + 0.05 - rx - 0.42) * k, 0.62 + Math.sin(k * Math.PI) * 1.15 + (0.85 - 0.62) * k, 1.6);
    pump.rotation.z = 0.5 + k * 5.5;
  } else { pump.position.set(wx + 0.05, 0.82, 1.66); pump.rotation.z = 1.25; }
  const push = seg(f, 546, 630);
  setCam(-0.25 + Math.sin(t * 0.6) * 0.04, 1.26, 7.3 - 0.3 * push, 0.1, 1.3, 0.6);
  camera.rotation.z += 0.014 * Math.sin(t * 0.45);
  yawTo(worker, wx, 1.55); yawTo(rival, rx, 1.5);
}

// N3 WOODEN RING (f631-711): close-up — worker fits the wooden ring inside the tire
function sceneRing(f, t) {
  train.visible = true;
  tire.visible = true;
  const tx = 0.15, ty = 1.05;
  tire.position.set(tx, ty, 1.7); tire.rotation.set(0, 0, 0); tire.scale.setScalar(1.3);
  woodRing.visible = true;
  const fit = seg(f, 645, 690);
  const click = f >= 690 && f < 698 ? Math.sin((f - 690) / 8 * Math.PI) * 0.03 : 0;
  woodRing.position.set(tx + (1 - fit) * 1.3, ty + (1 - fit) * 0.12, 1.95);
  woodRing.scale.setScalar(1.5 + click);
  woodRing.rotation.z = (1 - fit) * 0.8;
  worker.visible = true; worker.position.set(-0.8, 0.78, 1.4); worker.scale.setScalar(0.88);
  const done = f >= 690;
  drawWorkerF(worker.userData.cv.getContext('2d'), done
    ? { brow: 'relaxed', mouth: 'smile', lid: 0.22, look: 0.7, lookY: -0.1, handL: [330, 420], handR: [404, 420], gripL: true, gripR: true }
    : { brow: 'strain', mouth: 'grit', lid: 0.2, look: 0.75, lookY: -0.15, sweat: 0.55, handL: [330, 420], handR: [404, 420], gripL: true, gripR: true });
  worker.userData.tex.needsUpdate = true;
  showBlob(blobWorker, -0.9, 1.4);
  const push = seg(f, 631, 711);
  setCam(tx - 0.5 + Math.sin(t * 0.6) * 0.03, 1.25, 4.5 - 0.3 * push, 0, 1.05, 1.2);
  camera.rotation.z += 0.012 * Math.sin(t * 0.45);
  yawTo(worker, -0.8, 1.4);
  worker.scale.setScalar(0.88);
}

// N4 DEPARTURE (f712-759): both trains pull out side by side
function sceneDepart(f, t) {
  farWorld.visible = true;
  if (f < 736) { // beat 1: the TIRE train pulls out — smooth, quiet, tires spinning
    train.visible = true;
    const k = seg(f, 712, 735); const acc = k * k;
    const hx = -1.2 + 3.2 * acc;
    train.position.x = hx;
    tire.visible = true; // the hero tire spinning on the front hub
    tire.position.set(hx + HUB_X, HUB_Y, FACE_Z + 0.62);
    tire.rotation.z = -f * 0.22;
    setCam(hx + 0.4 + Math.sin(t * 0.7) * 0.04, 1.35, 6.4, hx + 0.7, 1.25, 0.3);
    camera.position.y += Math.sin(f * 1.4) * 0.006; // gentle rolling rumble
  } else { // beat 2: the STEEL train pulls out — screeching, rival smug in his cab
    steelTrain.visible = true;
    const k = seg(f, 736, 759); const acc = k * k;
    const sx = -2.4 + 3.6 * acc;
    steelTrain.position.set(sx, 0, -2.2);
    spinWheels(steelTrain, sx * 1.4 + f * 0.02);
    rival.visible = true;
    rival.position.set(sx - 5.2, 1.98, -1.52); rival.scale.setScalar(0.92);
    drawRivalF(rival.userData.cv.getContext('2d'), { brow: 'stern', mouth: 'grin', lid: 0.5, look: 0.5, handL: [200, 430], handR: [316, 430] });
    rival.userData.tex.needsUpdate = true;
    shakeLines.visible = true; // screech marks at the steel wheels
    shakeLines.position.set(sx - 4.9, 0.35, -1.55);
    shakeLines.children.forEach((ln, i) => { ln.material.opacity = (f + i) % 4 < 2 ? 0.65 : 0.18; ln.scale.setScalar(1.3); });
    setCam(sx - 5.9 + Math.sin(t * 0.7) * 0.04, 1.7, 3.4, sx - 5.0, 1.6, -1.8);
    camera.position.y += Math.sin(f * 1.9) * 0.012; // harsh steel rumble
    rival.rotation.y = Math.atan2(camera.position.x - rival.position.x, camera.position.z + 1.52);
  }
  camera.rotation.z += 0.01 * Math.sin(t * 0.5);
}

// N5 BREAD EARS (f760-883): steel train interior — screech, passengers stuff bread in their ears
function sceneBread(f, t) {
  interiorSteel.visible = true;
  trainBaseShadow.visible = false; if (signalGroup) signalGroup.visible = false;
  bldgs.forEach(b => { b.visible = false; });
  const stuffed = f >= 823; // "stuff bread in their ears" lands ~f823
  paxSteel.forEach((p, i) => {
    p.mesh.visible = true;
    const g = p.mesh.userData.cv.getContext('2d');
    drawPax(g, {
      ...p.def, f,
      variant: stuffed ? 'bread' : 'annoyed',
      phase: p.phase,
    });
    p.mesh.userData.tex.needsUpdate = true;
    p.mesh.position.y = 1.62 + Math.sin(f * 2.1 + i * 1.7) * 0.008; // screech vibration
    p.mesh.rotation.y = Math.atan2(0 - p.mesh.position.x, (6.1 - 0.35 * seg(f, 760, 883)) - 0.35);
  });
  shakeLines.visible = true;
  shakeLines.position.set(-2.4, 2.6, -0.9);
  shakeLines.children.forEach((ln, i) => { ln.material.opacity = (f + i) % 4 < 2 ? 0.7 : 0.2; ln.scale.setScalar(1.6); });
  const push = seg(f, 760, 883);
  setCam(Math.sin(t * 0.6) * 0.05, 1.85, 6.1 - 0.35 * push, 0, 1.68, 0);
  camera.position.x += Math.sin(f * 2.1) * 0.012; // the whole coach shudders
  camera.position.y += Math.sin(f * 2.7) * 0.008;
  camera.rotation.z += 0.006 * Math.sin(t * 0.5);
}

// N6 SNORING + TIPTOE (f884-981): tire train interior — everyone snoring, boss checks eyelids
function sceneTiptoe(f, t) {
  interiorTire.visible = true;
  trainBaseShadow.visible = false; if (signalGroup) signalGroup.visible = false;
  bldgs.forEach(b => { b.visible = false; });
  paxTire.forEach((p, i) => {
    if (i === 2) { p.mesh.visible = false; return; } // the baby sits in this seat instead
    p.mesh.visible = true;
    const g = p.mesh.userData.cv.getContext('2d');
    drawPax(g, { ...p.def, f, variant: 'sleep', zzz: i % 2 === 0, snore: i === 1, phase: p.phase });
    p.mesh.userData.tex.needsUpdate = true;
    p.mesh.rotation.y = Math.atan2((0.1 + 0.1 * seg(f, 884, 981)) - p.mesh.position.x, (8.2 - 0.3 * seg(f, 884, 981)) - 0.35);
  });
  // baby sleeps in the seat at x=0.9 — the one the boss will check
  baby.visible = true;
  baby.position.set(0.9, 1.8, 0.45); baby.scale.setScalar(0.62);
  drawBaby(baby.userData.cv.getContext('2d'), { f, zzz: true, eyeOpen: 0 });
  baby.userData.tex.needsUpdate = true;
  baby.rotation.y = Math.atan2((0.1 + 0.1 * seg(f, 884, 981)) - 0.9, (8.2 - 0.3 * seg(f, 884, 981)) - 0.45);
  // boss tiptoes down the FRONT aisle (in front of the seat rows, full body in
  // frame), then leans in toward the baby to check its eyelid
  boss.visible = true;
  const walk = seg(f, 890, 952);
  const bx = -1.05 + walk * 1.35;
  const leanCheck = seg(f, 952, 968);
  const tipBob = f < 952 ? Math.abs(Math.sin(f * 0.55)) * 0.045 : 0;
  boss.position.set(bx, 0.8 + tipBob, 2.9); boss.scale.setScalar(0.85);
  drawBossF(boss.userData.cv.getContext('2d'), {
    brow: 'stern', mouth: 'flat', lid: 0.62, look: 0.75, lookY: 0.4,
    lean: 2 + leanCheck * 9, squash: 1 - leanCheck * 0.03,
    handL: [188, 420], handR: [330 + leanCheck * 46, 408 - leanCheck * 30],
    stepA: f < 952 ? Math.sin(f * 0.55) * 16 : 0, stepB: f < 952 ? -Math.sin(f * 0.55) * 16 : 0,
    footLA: f < 952 ? Math.max(0, Math.sin(f * 0.55)) * 7 : 0, footLB: f < 952 ? Math.max(0, -Math.sin(f * 0.55)) * 7 : 0,
  });
  boss.userData.tex.needsUpdate = true;
  boss.rotation.y = Math.atan2((0.1 + 0.1 * seg(f, 884, 981)) - bx, (8.2 - 0.3 * seg(f, 884, 981)) - 2.9);
  const push = seg(f, 884, 981);
  setCam(0.1 + 0.1 * push + Math.sin(t * 0.5) * 0.03, 1.85, 8.2 - 0.3 * push, 0.1, 1.6, 0, 46);
  camera.rotation.z += 0.006 * Math.sin(t * 0.45);
}

// N7a HORN BLAST (f982-1053): rival leans from his cab and blasts the horn
function sceneHorn(f, t) {
  farWorld.visible = true;
  steelTrain.visible = true; steelTrain.position.set(0.8, 0, -2.2);
  const rx = -0.6;
  rival.visible = true;
  rival.position.set(rx, 1.98, -1.52); rival.scale.setScalar(0.98);
  const blast = f >= 1018 && f < 1052;
  drawRivalF(rival.userData.cv.getContext('2d'), blast
    ? { brow: 'shock', mouth: 'o', lid: 0.12, look: 0.6, handL: [196, 420], handR: [356, 330] }
    : { brow: 'stern', mouth: 'grin', lid: 0.48, look: 0.6, handL: [196, 430], handR: [340, 380] });
  rival.userData.tex.needsUpdate = true;
  hornGrp.visible = true;
  hornGrp.position.set(rx + 0.52, 2.62, -1.45); hornGrp.rotation.y = 0.3;
  if (blast) {
    blastRings.forEach((r, i) => {
      const age = ((f - 1018) / 10 + i / 3) % 1;
      r.visible = true;
      r.position.set(rx + 0.85, 2.68, -1.42);
      r.scale.setScalar(0.4 + age * 2.4);
      r.material.opacity = 0.75 * (1 - age);
      r.rotation.y = 0.3;
    });
  }
  const push = seg(f, 982, 1053);
  setCam(rx - 0.7 + Math.sin(t * 0.6) * 0.04, 2.0, 4.6 - 0.3 * push, rx + 0.35, 2.1, -1.2);
  camera.rotation.z += 0.012 * Math.sin(t * 0.45);
  if (blast) { camera.position.x += Math.sin(f * 2.4) * 0.01; } // horn shudder
  rival.rotation.y = Math.atan2(camera.position.x - rx, camera.position.z + 1.52);
}

// N7b BABY EYE (f1054-1121): the baby opens ONE eye... then closes it
function sceneBabyEye(f, t) {
  interiorTire.visible = true;
  trainBaseShadow.visible = false; if (signalGroup) signalGroup.visible = false;
  bldgs.forEach(b => { b.visible = false; });
  paxTire.forEach((p, i) => {
    p.mesh.visible = true;
    const g = p.mesh.userData.cv.getContext('2d');
    drawPax(g, { ...p.def, f, variant: 'sleep', zzz: i === 0, phase: p.phase });
    p.mesh.userData.tex.needsUpdate = true;
    p.mesh.rotation.y = Math.atan2(2.42 - p.mesh.position.x, 3.45 - 0.35);
  });
  baby.visible = true;
  baby.position.set(2.5, 1.78, 0.45); baby.scale.setScalar(0.8);
  const open = seg(f, 1061, 1078) * (1 - seg(f, 1093, 1110)); // opens ~f1061-78, closes ~f1093-1110
  drawBaby(baby.userData.cv.getContext('2d'), { f, eyeOpen: open, zzz: open < 0.3 });
  baby.userData.tex.needsUpdate = true;
  baby.rotation.y = Math.atan2(2.42 - 2.5, 3.45 - 0.45);
  setCam(2.42 + Math.sin(t * 0.5) * 0.03, 1.95, 3.45, 2.47, 1.8, 0.25, 46);
  camera.rotation.z += 0.005 * Math.sin(t * 0.4);
}

// N8 FLAT + TIP (f1122-1244): a tire goes flat, the train tips, boss pulls the letter
function sceneFlat(f, t) {
  train.visible = true;
  const roll = seg(f, 1122, 1150);
  const hx = -1.6 + roll * 1.9;
  train.position.x = hx;
  const flat = seg(f, 1139, 1156);
  const tip = seg(f, 1160, 1184);
  train.rotation.x = tip * 0.055;
  train.position.y = -tip * 0.07 + (f >= 1156 && f < 1184 ? Math.sin(f * 1.9) * 0.006 * (1 - tip) : 0);
  // the doomed tire rides the hero hub, spinning, then squash-flat
  tire.visible = true;
  tire.position.set(hx + HUB_X, HUB_Y - flat * 0.13, FACE_Z + 0.62);
  tire.rotation.z = -roll * 5.5 * (1 - flat);
  tire.scale.set(1 + flat * 0.18, 1 - flat * 0.42, 1);
  showBlob(blobTire, hx + HUB_X - 0.08, 1.24, 0.9);
  woodRing.visible = flat > 0.4; // the ring peeks through as the rubber sags
  woodRing.position.set(hx + HUB_X, HUB_Y - flat * 0.05, FACE_Z + 0.82);
  woodRing.scale.setScalar(1.12);
  // boss steps out at the door once the train has stopped, letter in hand
  if (f >= 1184) {
    boss.visible = true;
    const bx = hx + 1.85;
    boss.position.set(bx, 0.94, 1.55);
    const pull = seg(f, 1228, 1242);
    drawBossF(boss.userData.cv.getContext('2d'), {
      brow: 'stern', mouth: pull > 0.3 ? 'o' : 'flat', lid: 0.5, look: -0.8, lookY: 0.05,
      handL: [196, 400], handR: [322 + pull * 14, 402 - pull * 10],
    });
    boss.userData.tex.needsUpdate = true;
    showBlob(blobBoss, bx - 0.10, 1.55); showCast(castBoss, bx - 0.32);
    boss.rotation.y = Math.atan2((hx + 0.1) - bx, (7.6 - 0.5 * seg(f, 1122, 1244)) - 1.55);
    if (pull > 0.05) {
      letter.visible = true;
      letter.position.set(bx + 0.52, 1.62, 1.68);
      letter.rotation.y = Math.atan2((hx + 0.1) - (bx + 0.52), (7.6 - 0.5 * seg(f, 1122, 1244)) - 1.68);
      letter.rotation.z = -0.08;
    }
  }
  const push = seg(f, 1122, 1244);
  setCam(hx + 0.1 + Math.sin(t * 0.6) * 0.04, 1.3, 7.6 - 0.5 * push, hx + 0.45, 1.28, 0.45);
  camera.rotation.z += 0.014 * Math.sin(t * 0.45) + tip * 0.01;
}

// N9a LETTER (f1245-1309): "You're fired! ... How do you spell your name?"
function sceneLetter(f, t) {
  train.visible = true;
  train.rotation.x = 0.055; train.position.y = -0.07; // still tipped from the flat
  tire.visible = true;
  tire.position.set(HUB_X, HUB_Y - 0.13, FACE_Z + 0.62); tire.scale.set(1.18, 0.58, 1);
  woodRing.visible = true; woodRing.position.set(HUB_X, HUB_Y - 0.05, FACE_Z + 0.82); woodRing.scale.setScalar(1.12);
  const bx = 1.85, wx = 0.62;
  boss.visible = true; boss.position.set(bx, 0.94, 1.55);
  worker.visible = true; worker.position.set(wx, 0.94, 1.6);
  const ask = f >= 1283; // "How do you spell your name?"
  drawBossF(boss.userData.cv.getContext('2d'), ask
    ? { brow: 'stern', mouth: 'o', lid: 0.5, look: -0.85, lookY: 0.05, handL: [196, 400], handR: [336, 392] }
    : { brow: 'stern', mouth: 'flat', lid: 0.52, look: -0.85, lookY: 0.05, handL: [196, 400], handR: [336, 392] });
  boss.userData.tex.needsUpdate = true;
  drawWorkerF(worker.userData.cv.getContext('2d'), ask
    ? { brow: 'strain', mouth: 'flat', lid: 0.3, look: 0.8, lookY: -0.2, sweat: 0.4, handL: [168, 446], handR: [330, 450] } // puzzled gulp
    : { brow: 'strain', mouth: 'frown', lid: 0.32, look: 0.8, lookY: 0.1, sweat: 0.65, handL: [168, 446], handR: [330, 450] });
  worker.userData.tex.needsUpdate = true;
  letter.visible = true;
  letter.position.set(bx + 0.52, 1.62, 1.68); letter.rotation.z = -0.08;
  letter.rotation.y = Math.atan2(0.15 - (bx + 0.52), (6.9 - 0.4 * seg(f, 1245, 1309)) - 1.68);
  showBlob(blobBoss, bx - 0.10, 1.55); showBlob(blobWorker, wx - 0.10, 1.6);
  showCast(castBoss, bx - 0.32); showCast(castWorker, wx - 0.32);
  const push = seg(f, 1245, 1309);
  setCam(0.15 + Math.sin(t * 0.6) * 0.04, 1.32, 6.9 - 0.4 * push, 0.55, 1.3, 0.5);
  camera.rotation.z += 0.014 * Math.sin(t * 0.45);
  yawTo(boss, bx, 1.55); yawTo(worker, wx, 1.6);
}

// N9b RING HOLDS (f1310-1353): the wooden ring holds the flat tire up — nobody wakes
function sceneRingHolds(f, t) {
  train.visible = true;
  const recover = seg(f, 1313, 1340);
  train.rotation.x = 0.055 * (1 - recover);
  train.position.y = -0.07 * (1 - recover);
  tire.visible = true;
  tire.position.set(HUB_X, HUB_Y - 0.13 + recover * 0.08, FACE_Z + 0.62);
  tire.scale.set(1.18 - recover * 0.08, 0.58 + recover * 0.24, 1); // ring holds a working shape
  woodRing.visible = true;
  woodRing.position.set(HUB_X, HUB_Y - 0.05 + recover * 0.03, FACE_Z + 0.84);
  woodRing.scale.setScalar(1.12 + Math.sin(Math.min(1, recover) * Math.PI) * 0.05);
  showBlob(blobTire, HUB_X - 0.08, 1.24, 0.9);
  const push = seg(f, 1310, 1353);
  setCam(HUB_X - 0.6 + Math.sin(t * 0.6) * 0.03, 1.15, 5.4 - 0.3 * push, HUB_X + 0.1, 0.85, 0.6);
  camera.rotation.z += 0.012 * Math.sin(t * 0.45);
}


// N10 PILLOW (f1354-1608): rival points at the flat tire, waves a pillow — "it fell asleep too!"
function scenePillow(f, t, wave2) {
  farWorld.visible = true;
  train.visible = true;
  tire.visible = true; // the flat tire, held by its ring, foreground
  tire.position.set(HUB_X, HUB_Y - 0.05, FACE_Z + 0.62); tire.scale.set(1.1, 0.82, 1);
  woodRing.visible = true; woodRing.position.set(HUB_X, HUB_Y - 0.02, FACE_Z + 0.82); woodRing.scale.setScalar(1.12);
  // the rival has climbed down and stands beside the flat tire on the near
  // side — pointing at it with one hand, waving a pillow with the other
  const rx = 1.35;
  rival.visible = true;
  rival.position.set(rx, 0.94, 1.5); rival.scale.setScalar(1);
  const wave = Math.sin((f - (wave2 ? 1489 : 1354)) * 0.5);
  drawRivalF(rival.userData.cv.getContext('2d'), {
    brow: wave2 ? 'shock' : 'stern', mouth: wave2 ? 'smile' : 'grin',
    lid: wave2 ? 0.2 : 0.42, look: -0.5, lookY: 0.1,
    handL: [150, 330], // pointing down-left at the flat tire
    handR: [380, 190 + wave * 20], // arm raised high, waving the pillow
  });
  rival.userData.tex.needsUpdate = true;
  pillow.visible = true;
  pillow.scale.setScalar(0.62);
  pillow.position.set(rx + 0.38, 1.6 + wave * 0.06, 1.58);
  pillow.rotation.set(-0.25, 0, wave * 0.25);
  showBlob(blobBoss, rx - 0.10, 1.5); // rival's ground blob (boss blob mesh reused)
  const push = seg(f, wave2 ? 1489 : 1354, wave2 ? 1608 : 1488);
  setCam(0.9 + Math.sin(t * 0.6) * 0.04, 1.42, 7.6 - 0.4 * push, 0.9, 1.3, 0.8);
  camera.rotation.z += 0.012 * Math.sin(t * 0.45);
  yawTo(rival, rx, 1.5);
}

// N11a LANDSLIDE (f1609-1692): rocks across BOTH tracks — the rival never sees them
function sceneLandslide(f, t) {
  farWorld.visible = true;
  if (f < 1651) { // beat 1: the landslide itself — rocks heaped across BOTH tracks
    landslide.visible = true;
    const push = seg(f, 1609, 1650);
    setCam(7.5 + Math.sin(t * 0.5) * 0.05, 1.5, 7.2 - 0.5 * push, 7.5, 0.95, -0.7);
  } else { // beat 2: ...and the rival never sees it — still waving his pillow
    train.visible = true;
    const k = seg(f, 1651, 1692);
    train.position.x = -1.2 + k * 0.7; // the tire train rolls on, ahead of him
    tire.visible = true;
    tire.position.set(train.position.x + HUB_X, HUB_Y - 0.05, FACE_Z + 0.62); tire.scale.set(1.1, 0.82, 1);
    tire.rotation.z = -f * 0.1;
    woodRing.visible = true; woodRing.position.set(train.position.x + HUB_X, HUB_Y - 0.02, FACE_Z + 0.82); woodRing.scale.setScalar(1.12);
    const rx = 1.35;
    rival.visible = true;
    rival.position.set(rx, 0.94, 1.5); rival.scale.setScalar(1);
    const wave = Math.sin((f - 1651) * 0.5);
    drawRivalF(rival.userData.cv.getContext('2d'), { brow: 'stern', mouth: 'grin', lid: 0.45, look: -0.4, handL: [200, 430], handR: [380, 190 + wave * 20] });
    rival.userData.tex.needsUpdate = true;
    pillow.visible = true;
    pillow.scale.setScalar(0.62);
    pillow.position.set(rx + 0.38, 1.6 + wave * 0.06, 1.58);
    pillow.rotation.set(-0.25, 0, wave * 0.25);
    showBlob(blobBoss, rx - 0.10, 1.5);
    setCam(0.9 + Math.sin(t * 0.6) * 0.04, 1.42, 7.6, 0.9, 1.3, 0.8);
    yawTo(rival, rx, 1.5);
  }
  camera.rotation.z += 0.01 * Math.sin(t * 0.45);
}

// N11b THE QUESTION (f1693-1764): "How do you stop a train without waking a baby?"
function sceneBabyQ(f, t) {
  interiorTire.visible = true;
  trainBaseShadow.visible = false; if (signalGroup) signalGroup.visible = false;
  bldgs.forEach(b => { b.visible = false; });
  paxTire.forEach((p, i) => {
    p.mesh.visible = true;
    const g = p.mesh.userData.cv.getContext('2d');
    drawPax(g, { ...p.def, f, variant: 'sleep', zzz: i === 1, phase: p.phase });
    p.mesh.userData.tex.needsUpdate = true;
    p.mesh.rotation.y = Math.atan2(2.42 - p.mesh.position.x, (3.5 - 0.35 * seg(f, 1693, 1764)) - 0.35);
  });
  baby.visible = true;
  baby.position.set(2.5, 1.78, 0.45); baby.scale.setScalar(0.85);
  drawBaby(baby.userData.cv.getContext('2d'), { f, eyeOpen: 0, zzz: true });
  baby.userData.tex.needsUpdate = true;
  baby.rotation.y = Math.atan2(2.42 - 2.5, (3.5 - 0.35 * seg(f, 1693, 1764)) - 0.45);
  const push = seg(f, 1693, 1764);
  setCam(2.42 + Math.sin(t * 0.5) * 0.03, 1.98, 3.5 - 0.35 * push, 2.47, 1.82, 0.25, 46);
  camera.rotation.z += 0.005 * Math.sin(t * 0.4);
}

// shared race choreography: returns [heroX, steelX] for any frame in the finale arc
function racePos(f) {
  // tire train: cruises, brakes smoothly from f1909, stops one step short (front at x=6.3)
  let hx;
  if (f < 1909) hx = -11.3 + seg(f, 1765, 1909) * 1.6;         // rolling toward the rocks
  else hx = -9.7 + (1 - Math.pow(1 - seg(f, 1909, 2010), 2)) * 8.5; // smooth ease-out stop at -1.2
  // steel train: brakes at f1765 too, but locked wheels SLIDE — long shallow decel into the mud
  let sx;
  if (f < 1909) sx = -12.6 + seg(f, 1765, 1909) * 2.6;
  else if (f < 2047) sx = -10 + seg(f, 1909, 2047) * 6.4;      // sliding, catching up
  else sx = -3.6 + (1 - Math.pow(1 - seg(f, 2047, 2152), 3)) * 8.1; // past the tire train, into the mud at 4.5
  return [hx, sx];
}

// N12a STEEL SLIDE (f1765-1908): both slam the brakes — steel wheels lock and slide, sparking
function sceneSteelSlide(f, t) {
  farWorld.visible = true;
  landslide.visible = true;
  train.visible = true; steelTrain.visible = true;
  const [hx, sx] = racePos(f);
  // TRACK SWAP for this shot: the steel train runs on the NEAR track (z=0) so
  // its slide is fully visible; the tire train runs behind it on the far track
  train.position.set(hx, 0, -2.2); steelTrain.position.set(sx, 0, 0);
  const slide = seg(f, 1801, 1908);
  steelTrain.userData.wheels.forEach(w => { w.rotation.z = -f * 0.05 * (1 - slide); }); // wheels lock up
  tire.visible = false;
  // sparks + smoke at the locked steel wheels (now on the near track)
  if (slide > 0.05) {
    sparks.forEach((s, i) => {
      const wx = sx + [-5.6, -4.4, 4.6, 5.8][i % 4];
      s.visible = (f + i * 2) % 3 !== 0;
      s.position.set(wx + Math.sin(f * 3.1 + i * 2.4) * 0.3, 0.16 + (i % 3) * 0.05, 0.55);
      s.rotation.z = Math.sin(f * 2.2 + i) * 0.9;
      s.material.opacity = 0.85 * slide * ((f + i) % 3 !== 0 ? 1 : 0);
    });
    slideSmoke.forEach((s, i) => {
      const age = ((f - 1801) / 26 + i / 6) % 1;
      s.visible = true;
      s.position.set(sx + 4.9 + i * 0.3 - age * 1.6, 0.3 + age * 0.5, 0.5);
      s.material.opacity = 0.26 * (1 - age) * slide;
      s.scale.setScalar(0.7 + age * 1.8);
    });
  }
  // tight tracking shot on the steel train's FRONT wheels — locked, sparking,
  // smoking as they slide (the rival is up in the cab, out of this frame)
  setCam(sx + 5.2 + Math.sin(t * 0.6) * 0.05, 1.35, 6.5, sx + 5.0, 0.9, 0);
  camera.position.x += Math.sin(f * 1.8) * 0.01;
  camera.rotation.z += 0.01 * Math.sin(t * 0.45);
}

// N12b RUBBER GRIP (f1909-2046): rubber grips like sneakers — the tire train stops one step short
function sceneRubberStop(f, t) {
  farWorld.visible = true;
  landslide.visible = true;
  train.visible = true; steelTrain.visible = true;
  const [hx, sx] = racePos(f);
  train.position.set(hx, 0, 0); steelTrain.position.set(sx, 0, -2.2);
  steelTrain.userData.wheels.forEach(w => { w.rotation.z = -f * 0.012; }); // still sliding behind
  if (seg(f, 1909, 2047) > 0.1) { // faint sparks continue on the steel train
    sparks.forEach((s, i) => {
      if (i > 4) return;
      const wx = sx + [-5.6, -4.4, 4.6, 5.8][i % 4];
      s.visible = (f + i * 2) % 3 !== 0;
      s.position.set(wx + Math.sin(f * 3.1 + i * 2.4) * 0.3, 0.16, -1.72);
      s.material.opacity = 0.5 * ((f + i) % 3 !== 0 ? 1 : 0);
    });
  }
  const stopped = seg(f, 2007, 2035);
  const push = seg(f, 1909, 2046);
  // framed on the train's nose: at the stop (hx=-1.2, nose at x=6.3) the
  // landslide rocks (x=7.5) sit just inside the right edge — "one step short"
  setCam(hx + 2.2 + Math.sin(t * 0.5) * 0.04, 1.6, 11.5 - 0.5 * push, hx + 5.6, 1.15, -0.2, 46);
  camera.position.y += Math.sin(f * 1.5) * 0.006 * (1 - stopped); // rolling rumble settles
  camera.rotation.z += 0.01 * Math.sin(t * 0.45);
}

// N13 FINAL (f2047-2187): steel train slides past into the MUD — baby still asleep
function sceneFinal(f, t) {
  farWorld.visible = true;
  landslide.visible = true;
  const [hx, sx] = racePos(f);
  if (f < 2136) { // beat 1: the steel train slides right past and into the MUD
    mud.visible = true;
    train.visible = true; train.position.set(hx, 0, 0);
    steelTrain.visible = true; steelTrain.position.set(sx, 0, -2.2);
    const sink = seg(f, 2085, 2158);
    steelTrain.position.y = -0.16 * sink;
    steelTrain.rotation.z = 0.05 * sink;
    steelTrain.rotation.x = 0.03 * sink;
    if (sink > 0.1) { // mud splash as the nose ploughs in
      for (let i = 0; i < 7; i++) {
        const s = mud.userData['splash' + i];
        if (s) { const sc = 0.5 + sink * (1 + (i % 3) * 0.4); s.scale.set(sc, sc * (0.5 + sink * 0.5), sc); }
      }
    }
    // rival pops out of the cab, dazed
    rival.visible = true;
    rival.position.set(sx - 5.2, 1.98 - 0.16 * sink, -1.52); rival.scale.setScalar(0.92);
    drawRivalF(rival.userData.cv.getContext('2d'), { brow: 'shock', mouth: 'o', lid: 0.1, look: 0.2, sweat: 0.9, handL: [180, 430], handR: [336, 430] });
    rival.userData.tex.needsUpdate = true;
    setCam(sx + 4.2 + Math.sin(t * 0.5) * 0.05, 1.6, 9.8, sx + 5.4, 1.3, -1.4);
    rival.rotation.y = Math.atan2(camera.position.x - rival.position.x, camera.position.z + 1.52);
  } else { // beat 2: the tire train, stopped one step short — baby still asleep
    train.visible = true; train.position.set(hx, 0, 0);
    baby.visible = true;
    baby.position.set(hx + 1.7, 2.35, 0.78); baby.scale.setScalar(0.52);
    drawBaby(baby.userData.cv.getContext('2d'), { f, eyeOpen: 0, zzz: true });
    baby.userData.tex.needsUpdate = true;
    if (f < 2161) { // (a) the stop itself: nose + the rocks it stopped short of
      setCam(hx + 3.2 + Math.sin(t * 0.5) * 0.04, 1.7, 9.6, hx + 5.4, 1.35, -0.2);
      baby.rotation.y = Math.atan2(camera.position.x - baby.position.x, camera.position.z - 0.78);
    } else { // (b) final image: close on the baby, asleep in the window
      const push = seg(f, 2161, 2187);
      setCam(hx + 1.75 + Math.sin(t * 0.5) * 0.02, 2.3, 4.6 - 0.4 * push, hx + 1.7, 2.3, 0.7);
      baby.rotation.y = Math.atan2(camera.position.x - baby.position.x, camera.position.z - 0.78);
      if (f >= 2170) { // gentle settle into the last frames
        if (gradeMat) gradeMat.color.setScalar(1 - (f - 2170) / 17 * 0.25);
      }
    }
  }
  camera.rotation.z += 0.008 * Math.sin(t * 0.4);
}

// ---------- continuation dispatcher ----------
function fullUpdate(f) {
  const t = f / FPS;
  resetStage(f, t);
  if (f < 489) sceneDeal(f, t);
  else if (f < 546) sceneRivalIntro(f, t);
  else if (f < 631) scenePump(f, t);
  else if (f < 712) sceneRing(f, t);
  else if (f < 760) sceneDepart(f, t);
  else if (f < 884) sceneBread(f, t);
  else if (f < 982) sceneTiptoe(f, t);
  else if (f < 1054) sceneHorn(f, t);
  else if (f < 1122) sceneBabyEye(f, t);
  else if (f < 1245) sceneFlat(f, t);
  else if (f < 1310) sceneLetter(f, t);
  else if (f < 1354) sceneRingHolds(f, t);
  else if (f < 1489) scenePillow(f, t, false);
  else if (f < 1609) scenePillow(f, t, true);
  else if (f < 1693) sceneLandslide(f, t);
  else if (f < 1765) sceneBabyQ(f, t);
  else if (f < 1909) sceneSteelSlide(f, t);
  else if (f < 2047) sceneRubberStop(f, t);
  else sceneFinal(f, t);
}

window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
