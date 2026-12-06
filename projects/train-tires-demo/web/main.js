// Train Tires — 13s style-match cut (Timeless moments / Ricks Clips format)
// Inked 3D world (three.js) + flat 2D canvas characters as unlit billboards.
// Deterministic: window.renderFrame(f) renders frame f of 0..389 (30 fps).
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 390;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc3e8);

// warm golden daylight: strong warm key from upper right, warm bounce, cool kiss
const hemi = new THREE.HemisphereLight(0xffeec9, 0x9a7040, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffbe78, 2.9);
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
let skyMesh = null, gradeMat = null, signalGroup = null;

// ---------- helpers ----------
const INK = 0x241726;
function noiseTex(base, fleck, n = 2600, size = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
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
  g.fillStyle = '#8d9bb5';
  for (let i = 0; i < 9; i++) { const x = i * 120 - 20, h = 60 + (i % 3) * 34; g.fillRect(x, 512 - h - 120, 92, h + 120); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(46, 23), new THREE.MeshBasicMaterial({ map: t }));
  sky.position.set(0, 8.5, -9); scene.add(sky); skyMesh = sky;
}
// ground: sand platform (front) + gravel bed (under train)
{
  const sandT = noiseTex('#d9ab5e', ['#b8894a', '#eec87e', '#9c743c', '#8a5f2c', '#f4dc9a'], 5200); sandT.repeat.set(6, 3);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(34, 9), new THREE.MeshStandardMaterial({ map: sandT, bumpMap: sandT, bumpScale: 0.6, roughness: 1, envMapIntensity: 0.12 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 5.4); sand.receiveShadow = true; scene.add(sand);
  const gravT = noiseTex('#6e5a49', ['#54432f', '#8d7860', '#3e3226', '#a08b6d', '#2e241a'], 7000); gravT.repeat.set(10, 2);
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
  // sleepers + rails (track runs along X, train front face at z ~ 0.62)
  const slpM = new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 });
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
  // soft shading pass: gentle top light roll-off + deep soft shadow pooling
  // along the bottom (kills the flat bright read)
  const soft = g.createLinearGradient(0, 0, 0, 256);
  soft.addColorStop(0, 'rgba(255,200,140,0.10)'); soft.addColorStop(0.35, 'rgba(0,0,0,0)');
  soft.addColorStop(0.75, 'rgba(20,0,4,0.16)'); soft.addColorStop(1, 'rgba(15,0,3,0.34)');
  g.fillStyle = soft; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = 'rgba(255,215,150,0.35)'; g.fillRect(0, 0, 1024, 7); // top edge catch-light
  for (let x = 24; x < 1024; x += 48) for (const y of [42, 214]) { // rivets: dark seat + warm glint
    g.fillStyle = 'rgba(70,2,12,0.75)'; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,205,140,0.95)'; g.beginPath(); g.arc(x - 1.4, y - 1.6, 1.7, 0, 7); g.fill();
  }
  for (let x = 0; x <= 1024; x += 128) { // panel seams: shadow line + highlight line
    g.strokeStyle = 'rgba(40,8,16,0.55)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    g.strokeStyle = 'rgba(255,180,120,0.20)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, 256); g.stroke();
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
      x2.fillStyle = 'rgba(215,232,248,0.24)'; x2.fillRect(-90, -52, 46, 130);
      x2.fillStyle = 'rgba(215,232,248,0.14)'; x2.fillRect(-30, -52, 20, 130);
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
  const steel = new THREE.MeshStandardMaterial({ color: 0xaebac9, metalness: 0.88, roughness: 0.38, envMapIntensity: 1.0, side: THREE.DoubleSide });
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
  // spokes: POLISH R2 — THINNER and LIGHTER steel (was a chunky dark star),
  // set into the dish; the thick shiny rim band stays as the signature
  const steelSpoke = new THREE.MeshStandardMaterial({ color: 0x939fae, metalness: 0.85, roughness: 0.42, envMapIntensity: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.040, 0.28, 6), steelSpoke);
    sp.position.set(Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0.0);
    sp.rotation.z = a - Math.PI / 2; grp.add(sp);
  }
  const dishShadow = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32),
    new THREE.MeshStandardMaterial({ color: 0x3a3e45, metalness: 0.7, roughness: 0.6, envMapIntensity: 0.5 }));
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
// HEAD: rounded EGG/BLOB (re-measured from front views frame_0004/0010):
// big corner radius all round, widest ~55% down, narrower at the chin.
// Canvas span: head y 96..295 = 199px of the 524px character = ~38%.
function headPath(g) {
  // POLISH R2: egg narrowed ~8% (x scaled 0.92 about centre 256)
  g.beginPath();
  g.moveTo(256, 94);
  g.bezierCurveTo(326, 94, 396, 128, 400, 188);   // right upper side
  g.bezierCurveTo(403, 238, 372, 280, 317, 291);  // right side curving in
  g.bezierCurveTo(285, 297, 227, 297, 195, 291);  // chin (narrower, rounded)
  g.bezierCurveTo(140, 280, 109, 238, 112, 188);  // left side curving in
  g.bezierCurveTo(115, 128, 186, 94, 256, 94);    // left upper side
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
  // pupil: black tall oval, follows the gaze (look = x, lookY = y; -y = up)
  const px = ex + (o.look || 0) * 6, py = ey + 3 + (o.lookY || 0) * 9;
  g.beginPath(); g.ellipse(px, py, 7.5, 13, 0, 0, 7); g.fillStyle = INK_HEX; g.fill();
  g.beginPath(); g.arc(px + 2.5, py - 5, 2.6, 0, 7); g.fillStyle = '#fff'; g.fill();
  // HEAVY upper lid: face-white cover + thick lid line hugging the oval top
  // (stays inside the oval's width — no corner flicks)
  const lid = o.lid == null ? 0.25 : o.lid;         // 0 = wide open, 0.55 = deadpan
  const lidY = ey - 22 + lid * 26;
  g.fillStyle = '#fdfbf7';
  g.fillRect(ex - 17, ey - 32, 34, lidY - (ey - 32));
  g.strokeStyle = INK_HEX; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ex - 15, lidY); g.quadraticCurveTo(ex, lidY - 3, ex + 15, lidY); g.stroke();
}
function drawBrow(g, ex, side, o) {
  // SHORT brows, medium thickness, placed HIGH on the forehead
  const mode = o.brow || 'relaxed';
  let by = 168, inner = 0, outer = 0, arc = 0, len = 22;
  if (mode === 'strain') { by = 164; inner = -13; outer = 4; arc = -4; len = 20; }  // inner ends UP (worried ∧), reference frame_0003 — never angry slabs
  else if (mode === 'shock') { by = 150; inner = -3; outer = -3; arc = -6; }
  else if (mode === 'stern') { by = 166; inner = 5; outer = -5; }    // centre down = boss deadpan stern
  else { by = 168; inner = -1; outer = 2; }
  const x1 = ex - len, x2 = ex + len;
  const yIn = by + inner, yOut = by + outer;
  g.strokeStyle = INK_HEX; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath();
  if (side < 0) { g.moveTo(x1, yOut); g.quadraticCurveTo(ex, by + arc, x2, yIn); }
  else { g.moveTo(x1, yIn); g.quadraticCurveTo(ex, by + arc, x2, yOut); }
  g.stroke();
}
function drawFace(g, o) {
  headPath(g);
  g.fillStyle = '#fdfbf7'; g.fill();
  g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  // HAIR — BROWN bob/sideburn panels on BOTH sides of the face (front views
  // frame_0004/0010: panels frame the face from under the cap to jaw level,
  // curved inner edge). Boss: same panels in grey.
  g.save(); headPath(g); g.clip();
  const hg = g.createLinearGradient(0, 96, 0, 272);
  hg.addColorStop(0, o.hair); hg.addColorStop(1, o.hairDark || o.hair);
  g.fillStyle = hg;
  // POLISH R2: panels FLAT against the head, mostly INSIDE the silhouette —
  // tall, flat-sided, only a gentle inner-edge curve (no earmuff bulge);
  // visible width cut ~35% (inner edge pulled in, outer edge on the outline)
  const panelL = () => {
    g.beginPath();
    g.moveTo(102, 104); g.lineTo(165, 100);
    g.quadraticCurveTo(157, 175, 161, 246);          // near-flat inner edge
    g.quadraticCurveTo(162, 258, 156, 260);
    g.lineTo(104, 256); g.closePath(); g.fill();
    g.strokeStyle = INK_HEX; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(165, 102);
    g.quadraticCurveTo(157, 175, 161, 246);
    g.quadraticCurveTo(161, 256, 157, 258); g.stroke();
  };
  const panelR = () => {
    g.beginPath();
    g.moveTo(410, 104); g.lineTo(347, 100);
    g.quadraticCurveTo(355, 175, 351, 246);
    g.quadraticCurveTo(350, 258, 356, 260);
    g.lineTo(408, 256); g.closePath(); g.fill();
    g.strokeStyle = INK_HEX; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(347, 102);
    g.quadraticCurveTo(355, 175, 351, 246);
    g.quadraticCurveTo(351, 256, 355, 258); g.stroke();
  };
  panelL(); panelR();
  g.fillStyle = 'rgba(255,222,160,0.22)'; // warm top-light on the hair
  g.beginPath(); g.ellipse(126, 108, 19, 11, -0.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(386, 108, 19, 11, 0.3, 0, 7); g.fill();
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
  // sweat drop on the forehead (between the hair panels), strain beats only
  if (o.sweat > 0.05) {
    g.save(); g.translate(324, 140); g.scale(o.sweat * 0.66, o.sweat * 0.66);
    g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(16, 5, 12, 16); g.quadraticCurveTo(7, 27, 0, 27);
    g.quadraticCurveTo(-7, 27, -12, 16); g.quadraticCurveTo(-16, 5, 0, -22);
    g.fillStyle = '#8fd0f7'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.restore();
  }
}
function drawHat(g, kind) {
  if (kind === 'none') return;
  if (kind === 'flatcap') {
    // SMALL DOMED cap, dark grey, SHORT brim, sits HIGH on the head
    // (re-measured frame_0003/0010: dome ~62% of head width, top y~54)
    g.save(); g.translate(256, 104); g.rotate(-0.04); g.translate(-256, -104);
    const cg = g.createLinearGradient(0, 50, 0, 106);
    cg.addColorStop(0, '#76767e'); cg.addColorStop(1, '#4c4c54');
    g.beginPath();
    g.moveTo(158, 102); g.quadraticCurveTo(166, 56, 256, 52);
    g.quadraticCurveTo(346, 56, 354, 102); g.closePath();
    g.fillStyle = cg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.save();
    g.beginPath();
    g.moveTo(158, 102); g.quadraticCurveTo(166, 56, 256, 52);
    g.quadraticCurveTo(346, 56, 354, 102); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(20,16,24,0.4)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(208, 54); g.quadraticCurveTo(212, 78, 210, 102); g.stroke();
    g.beginPath(); g.moveTo(304, 54); g.quadraticCurveTo(300, 78, 302, 102); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.beginPath(); g.ellipse(215, 66, 40, 10, -0.18, 0, 7); g.fill();
    g.restore();
    g.fillStyle = '#37333d'; g.fillRect(154, 96, 204, 11); // dark bottom band
    g.beginPath(); g.ellipse(256, 110, 106, 11, 0, 0, 7); // short brim
    g.fillStyle = '#55555e'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.restore();
  } else { // conductor peaked cap: green crown, gold band + badge, black brim
    const cg = g.createLinearGradient(0, 58, 0, 108);
    cg.addColorStop(0, '#22703c'); cg.addColorStop(1, '#17512a');
    rr(g, 142, 60, 228, 46, 10);
    g.fillStyle = cg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#f2b21e'; g.fillRect(144, 94, 224, 13);
    g.lineWidth = 4; g.strokeStyle = 'rgba(36,23,38,0.6)';
    g.beginPath(); g.moveTo(144, 94); g.lineTo(368, 94); g.moveTo(144, 107); g.lineTo(368, 107); g.stroke();
    g.beginPath(); g.arc(256, 80, 10, 0, 7); // gold badge
    g.fillStyle = '#f2b21e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(256, 80, 3.6, 0, 7); g.fillStyle = '#17512a'; g.fill();
    g.beginPath(); g.ellipse(256, 113, 128, 11, 0, 0, 7);
    g.fillStyle = '#14291f'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
  }
}
function drawChar(g, o) {
  g.clearRect(0, 0, 512, 640);
  g.save();
  g.translate(256, 620); g.rotate(o.lean * Math.PI / 180); g.scale(1, o.squash); g.translate(-256, -620);
  // PROPORTIONS (re-measured): head 38% / torso 27% / legs 35% of the
  // 524px character span. Worker jacket hem y~437, hips y~439, feet y~618.
  // Boss coat is LONG (to the knees): hem y~518, hips y~522.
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
  // dark blue-grey band between coat hem and legs
  g.fillStyle = '#2c3140';
  g.beginPath(); g.ellipse(256, hipY + 7, 66, 17, 0, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
  // Coat body: rounded trapezoid, gradient shading DARKER toward the bottom.
  const coatPath = () => {
    g.beginPath();
    g.moveTo(190, 288); g.quadraticCurveTo(256, 268, 322, 288);
    g.quadraticCurveTo(338, (288 + hemY) / 2, 330, hemY - 6); g.quadraticCurveTo(256, hemY + 14, 182, hemY - 6);
    g.quadraticCurveTo(174, (288 + hemY) / 2, 190, 288); g.closePath();
  };
  coatPath();
  const cog = g.createLinearGradient(176, 0, 338, 0);
  cog.addColorStop(0, o.coat); cog.addColorStop(0.42, o.coatLight || o.coat); cog.addColorStop(1, o.coatDark || o.coat);
  g.fillStyle = cog; g.fill(); g.lineWidth = 11; g.strokeStyle = INK_HEX; g.stroke();
  g.save(); coatPath(); g.clip();
  const vsh = g.createLinearGradient(0, 278, 0, hemY + 16);
  vsh.addColorStop(0, 'rgba(255,240,200,0.10)'); vsh.addColorStop(1, 'rgba(50,18,0,0.36)');
  g.fillStyle = vsh; g.fillRect(170, 268, 172, hemY - 252);
  g.strokeStyle = 'rgba(36,23,38,0.55)'; g.lineWidth = 5; // front placket
  g.beginPath(); g.moveTo(264, 322); g.lineTo(264, hemY - 4); g.stroke();
  g.restore();
  if (o.goldButtons) { // boss: double-breasted gold buttons down the long coat
    g.fillStyle = '#f2b21e'; g.strokeStyle = INK_HEX; g.lineWidth = 3;
    for (const bx of [238, 282]) for (const by of [356, 396, 436, 476]) {
      g.beginPath(); g.arc(bx, by, 6.5, 0, 7); g.fill(); g.stroke();
    }
  } else {
    g.fillStyle = INK_HEX;
    for (const by of [346, 376, 406]) { g.beginPath(); g.arc(254, by, 6, 0, 7); g.fill(); }
  }
  if (o.pockets) { // worker: two small flap pockets
    g.strokeStyle = 'rgba(36,23,38,0.62)'; g.lineWidth = 5;
    rr(g, 196, 388, 40, 30, 5); g.stroke();
    g.beginPath(); g.moveTo(196, 398); g.lineTo(236, 398); g.stroke();
    rr(g, 282, 388, 40, 30, 5); g.stroke();
    g.beginPath(); g.moveTo(282, 398); g.lineTo(322, 398); g.stroke();
  }
  if (o.tie) { // boss: white shirt triangle + long gold tie
    g.beginPath(); g.moveTo(230, 300); g.lineTo(282, 300); g.lineTo(256, 356); g.closePath();
    g.fillStyle = '#f4f1e6'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath();
    g.moveTo(247, 304); g.lineTo(265, 304); g.lineTo(261, 372); g.lineTo(269, 452);
    g.lineTo(256, 472); g.lineTo(243, 452); g.lineTo(251, 372); g.closePath();
    g.fillStyle = '#f2b21e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
  }
  if (o.scarf) { // worker: red neckerchief — POLISH R2: BUNCHED KNOT at the
    // neck: wrap band + round knot + two short narrow tails (smaller overall)
    rr(g, 214, 292, 84, 22, 9);
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(245, 322); g.lineTo(267, 322); g.lineTo(256, 350); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(256, 316, 13, 0, 7); // the knot itself
    g.fillStyle = '#d02c36'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.ellipse(251, 311, 5.5, 3.5, -0.5, 0, 7); g.fill();
    g.fillRect(226, 297, 52, 6);
  }
  // arms: thin sticks, shoulder -> drooped elbow -> hand target
  limb(g, 206, 308, (206 + o.handL[0]) / 2, (308 + o.handL[1]) / 2 + 24, o.handL[0], o.handL[1], 13, '#1d1a24');
  limb(g, 306, 308, (306 + o.handR[0]) / 2, (308 + o.handR[1]) / 2 + 24, o.handR[0], o.handR[1], 13, '#1d1a24');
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
  rg.addColorStop(0, 'rgba(30,16,8,0.55)'); rg.addColorStop(0.7, 'rgba(30,16,8,0.28)'); rg.addColorStop(1, 'rgba(30,16,8,0)');
  x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); return t;
})();
function blob(w) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.42),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.renderOrder = 2; scene.add(m); return m;
}
const blobWorker = blob(1.5), blobBoss = blob(1.5), blobWheel = blob(1.15), blobTire = blob(1.15);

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
{
  const concT = noiseTex('#5d646f', ['#49505c', '#767e8a', '#3a4049', '#8a919c'], 4200); concT.repeat.set(7, 2);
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
  const woodM = new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: 0.85 });
  const ironM = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.7, metalness: 0.4 });
  box(2.6, 0.09, 0.55, woodM, 0.7, 0.66, 0.85, platform);                    // bench seat (top 0.705)
  const bk = box(2.6, 0.46, 0.07, woodM, 0.7, 1.06, 0.6, platform); bk.rotation.x = -0.16; // bench back
  box(0.08, 0.48, 0.5, ironM, -0.45, 0.42, 0.85, platform);
  box(0.08, 0.48, 0.5, ironM, 1.85, 0.42, 0.85, platform);
  // clock on a pole (reference frames 24-26)
  box(0.09, 2.9, 0.09, ironM, -1.35, 1.63, 0.3, platform);
  const ccv = document.createElement('canvas'); ccv.width = ccv.height = 256;
  const cg2 = ccv.getContext('2d');
  cg2.beginPath(); cg2.arc(128, 128, 122, 0, 7); cg2.fillStyle = '#20242e'; cg2.fill();
  cg2.beginPath(); cg2.arc(128, 128, 108, 0, 7); cg2.fillStyle = '#f4efdd'; cg2.fill();
  cg2.strokeStyle = INK_HEX; cg2.fillStyle = INK_HEX;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    cg2.lineWidth = i % 3 === 0 ? 9 : 5;
    cg2.beginPath();
    cg2.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    cg2.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); cg2.stroke();
  }
  const hand = (a, len, w) => { cg2.lineWidth = w; cg2.lineCap = 'round'; cg2.beginPath(); cg2.moveTo(128, 128); cg2.lineTo(128 + Math.cos(a) * len, 128 + Math.sin(a) * len); cg2.stroke(); };
  hand(-Math.PI / 2 - 0.32, 58, 13);   // hour, just before 12
  hand(-Math.PI / 2 + 5.5, 88, 9);     // minute
  cg2.beginPath(); cg2.arc(128, 128, 11, 0, 7); cg2.fill();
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
  box(0.08, 2.8, 0.08, ironM, -4.4, 1.58, -0.5, platform);
}
// sleeping passengers — horizontal figures drawn on the same flat cards
function drawSleeper(g, o, f) {
  g.clearRect(0, 0, 512, 640);
  if (o.suitcase) { // head rests on a suitcase (reference frame_0025)
    rr(g, 40, 562, 152, 66, 10);
    g.fillStyle = '#8a5a2e'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(86, 562); g.lineTo(86, 590); g.moveTo(146, 562); g.lineTo(146, 590); g.stroke();
  } else {
    rr(g, 46, 556, 138, 74, 18);
    g.fillStyle = '#e8e2d2'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
  }
  // body capsule (coat) + trousers + shoes, lying left-to-right
  const bg = g.createLinearGradient(196, 0, 410, 0);
  bg.addColorStop(0, o.coatL); bg.addColorStop(1, o.coat);
  rr(g, 196, 544, 214, 82, 34);
  g.fillStyle = bg; g.fill(); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  g.strokeStyle = 'rgba(36,23,38,0.5)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(210, 585); g.lineTo(396, 585); g.stroke();
  rr(g, 404, 556, 62, 58, 18); g.fillStyle = '#2c3140'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
  g.fillStyle = '#1d1a24';
  g.beginPath(); g.ellipse(482, 576, 25, 10, 0.2, 0, 7); g.fill();
  g.beginPath(); g.ellipse(484, 604, 25, 10, -0.15, 0, 7); g.fill();
  // head (side-lying, face toward camera)
  rr(g, 62, 516, 148, 114, 34);
  g.fillStyle = '#fdfbf7'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  g.save(); rr(g, 62, 516, 148, 114, 34); g.clip();
  g.fillStyle = o.hair;
  if (o.style === 'cap') {
    g.beginPath(); g.moveTo(62, 552); g.quadraticCurveTo(70, 508, 136, 506); g.quadraticCurveTo(202, 508, 210, 552); g.closePath(); g.fill();
    g.fillStyle = '#55555e'; g.fillRect(62, 544, 148, 12);
  } else if (o.style === 'bun') {
    g.fillRect(62, 516, 148, 34);
    g.beginPath(); g.arc(94, 512, 21, 0, 7); g.fill();
  } else { // panel / grey: hair across the top of the head
    g.fillRect(62, 516, 148, 36);
  }
  g.restore();
  rr(g, 62, 516, 148, 114, 34); g.lineWidth = 10; g.strokeStyle = INK_HEX; g.stroke();
  // closed eyes (peaceful arcs) + small calm mouth
  g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(112, 570, 14, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(168, 570, 14, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.lineWidth = 6;
  g.beginPath(); g.arc(140, 592, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  if (o.zzz) { // drifting Zzz
    g.fillStyle = INK_HEX; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ph = (f * 0.045 + o.phase) % 1;
    for (let i = 0; i < 3; i++) {
      const lp = (ph + i / 3) % 1;
      g.globalAlpha = 0.25 + 0.65 * Math.sin(lp * Math.PI);
      g.font = `900 ${30 + lp * 30}px Arial, sans-serif`;
      g.fillText('Z', 96 + lp * 66, 486 - lp * 74);
    }
    g.globalAlpha = 1;
  }
}
const sleepers = [
  { x: -1.15, z: 2.9, s: 1.45, coat: '#5a3f8c', coatL: '#7558ad', hair: '#2e2a33', style: 'bun', suitcase: true, zzz: true, phase: 0.0 },
  { x: 0.55, z: 3.1, s: 1.35, coat: '#33549e', coatL: '#4a6fb5', hair: '#6e4520', style: 'cap', suitcase: false, zzz: false, phase: 0.3 },
  { x: 0.7, z: 0.85, s: 1.12, coat: '#2f7a4e', coatL: '#45a068', hair: '#8c8c88', style: 'grey', suitcase: false, zzz: true, phase: 0.55, bench: true },
  { x: 1.75, z: 2.6, s: 1.3, coat: '#9e3a2e', coatL: '#bd5545', hair: '#c78838', style: 'panel', suitcase: true, zzz: false, phase: 0.7 },
  { x: -0.9, z: 1.0, s: 0.72, coat: '#4a7a8c', coatL: '#639cb3', hair: '#5e3a1e', style: 'cap', suitcase: false, zzz: true, phase: 0.85 },
].map(o => { const mesh = makeChar(); mesh.visible = false; return { ...o, mesh }; });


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
  og.addColorStop(0, 'rgba(255,166,60,0.16)'); og.addColorStop(0.5, 'rgba(255,140,40,0.05)'); og.addColorStop(1, 'rgba(120,50,10,0.10)');
  x.fillStyle = og; x.fillRect(0, 0, 256, 456);
  const vg2 = x.createRadialGradient(128, 228, 120, 128, 228, 330); // gentle vignette
  vg2.addColorStop(0, 'rgba(40,16,0,0)'); vg2.addColorStop(1, 'rgba(40,16,0,0.20)');
  x.fillStyle = vg2; x.fillRect(0, 0, 256, 456);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const ov = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  ov.position.set(0, 0, -2.05); ov.renderOrder = 98; camera.add(ov); gradeMat = ov.material;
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
    [56,  { lean: -7, spread: 110, kneeA: -8, kneeB: 10, hL: [370, 402], hR: [402, 378], lid: 0.05, look: 0.5, sweat: 0.3, squash: 1.03, brow: 'shock', mouth: 'o' }, 2],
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
        wLean += s * 3.5; wSquash -= s * 0.012; wHL[1] += s * 5; wHR[1] += s * 5;
      }
    }
    if (f > 12) wSweat = Math.max(wSweat, 0.9);
  }
  const walking = (f >= 88 && f < 96) || (f >= 110 && f < 124) || (f >= 116 && f < 130);
  const stepPh = Math.sin(f * 0.85);
  const footLA = walking ? Math.max(0, stepPh) * 11 : 0;
  const footLB = walking ? Math.max(0, -stepPh) * 11 : 0;
  if (f >= 144 && f < 152) wHR[1] += Math.sin((f - 144) * 0.9) * 11; // proud pat on the tire
  const wBlink = (f % 43 === 27 || f % 43 === 28) && !(f >= 54 && f < 74); // POLISH R2: phase shifted so f150 (two-shot check frame) is OPEN-eyed
  drawChar(worker.userData.cv.getContext('2d'), {
    lean: wLean, squash: wSquash, spread: P.spread, kneeA: P.kneeA, kneeB: P.kneeB,
    stepA: 0, stepB: 0, footLA, footLB,
    coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
    hair: '#c68b4e', hairDark: '#a06a34', moustache: '#b06a28',
    handL: wHL, handR: wHR, brow: P.brow, mouth: P.mouth, lid: P.lid, look: P.look, lookY: P.lookY || 0, sweat: wSweat, blink: wBlink,
  });
  worker.userData.tex.needsUpdate = true;
  worker.position.set(wx, 0.94 + (walking ? Math.abs(Math.sin(f * 0.9)) * 0.03 : 0), 1.55);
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
  const bBlink = (f % 57 === 30 || f % 57 === 31) && !(f >= 55 && f < 76);
  const bHands = bWalking ? { L: [170, 440], R: [342, 440] }
    : f >= 192 ? { L: [196, 420], R: [330, 430] }
    : { L: [196, 392], R: [316, 392] };
  let bLean = 1 + Math.sin(t * 1.9) * 0.5, bSquash = 1;
  if (f >= 150 && f < 177) { bLean = 13; bSquash = 0.95; } // bends over the tires
  drawChar(boss.userData.cv.getContext('2d'), {
    lean: bLean, squash: bSquash, spread: 24, kneeA: 2, kneeB: -2,
    stepA: bStep, stepB: -bStep, footLA: bFootLA, footLB: bFootLB,
    coat: '#173a2a', coatLight: '#265239', coatDark: '#0e2117', scarf: false, tie: true, goldButtons: true, pockets: false, longCoat: true,
    hat: f >= 192 ? 'none' : 'conductor', heldCap: f >= 192,
    hair: '#a8a8a4', hairDark: '#7e7e7a', moustache: '#9a9a96',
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
  // dust on rip + on set-down
  dusts.forEach((d, i) => {
    const born = i < 4 ? 56 : 80;
    const age = (f - born) / 16;
    if (age >= 0 && age <= 1) {
      d.material.opacity = 0.34 * (1 - age);
      d.scale.setScalar(0.6 + age * 1.8);
      d.position.y = 0.16 + age * 0.35;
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
  const night = f >= 237;
  sun.intensity = night ? 0.7 : 2.9; sun.color.set(night ? 0x8fb0e8 : 0xffbe78);
  hemi.intensity = night ? 0.32 : 1.15;
  fill.intensity = night ? 0.1 : 0.32; bounce.intensity = night ? 0.08 : 0.55;
  scene.background.set(night ? 0x18263f : 0x9fc3e8);
  if (skyMesh) skyMesh.visible = !night;
  if (signalGroup) signalGroup.visible = !night;
  if (gradeMat) gradeMat.color.set(night ? 0x8fa3c8 : 0xffffff);
  train.visible = !night;
  nightTrain.visible = f >= 237 && f < 309;
  platform.visible = f >= 309;
  shakeLines.visible = f >= 237 && f < 282;
  wisps.forEach(s => { s.visible = f < 237; });
  sleepers.forEach(s => { s.mesh.visible = f >= 309; });
  if (night) { blobWorker.visible = blobBoss.visible = blobWheel.visible = blobTire.visible = false; }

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
      let cz = 4.75 - 0.2 * push;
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
    camera.lookAt(targetX + 0.35, lookY, 0.45);
    const shake = f >= 55 && f < 64 ? Math.exp(-(f - 55) / 3) * 0.012 * Math.sin(f * 2.3) : 0;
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
    blobWorker.position.x = wx; blobWorker.position.z = 1.55;
    blobBoss.position.x = bx; blobBoss.position.z = bz;
    blobWheel.position.x = wheel.position.x; blobWheel.position.z = wheel.position.z;
    blobWheel.material.opacity = Math.max(0.3, 0.95 - (wheel.position.y - 0.46) * 1.1);
    blobTire.position.x = tire.position.x; blobTire.position.z = tire.position.z;
    blobTire.material.opacity = Math.max(0.3, 0.95 - (tire.position.y - 0.5) * 1.1);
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
    worker.visible = true; boss.visible = true;
    worker.scale.setScalar(0.5); boss.scale.set(0.5, 0.5, 0.5);
    worker.position.set(1.3, 0.65, 0.3); boss.position.set(1.66, 0.65, 0.3);
    worker.rotation.y = Math.atan2(camera.position.x - 1.3, camera.position.z - 0.3);
    boss.rotation.y = Math.atan2(camera.position.x - 1.66, camera.position.z - 0.3);
    drawChar(worker.userData.cv.getContext('2d'), {
      lean: 1, squash: 1, spread: 30, kneeA: 0, kneeB: 0, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
      coat: '#d97c22', coatLight: '#e08a30', coatDark: '#a85a14', scarf: true, pockets: true, hat: 'flatcap',
      hair: '#c68b4e', hairDark: '#a06a34', moustache: '#b06a28',
      handL: [180, 450], handR: [336, 450], brow: 'relaxed', mouth: 'grin', lid: 0.3, look: -0.4, lookY: -0.3, sweat: 0, blink: f % 43 === 20,
    });
    worker.userData.tex.needsUpdate = true;
    drawChar(boss.userData.cv.getContext('2d'), {
      lean: 1, squash: 1, spread: 24, kneeA: 2, kneeB: -2, stepA: 0, stepB: 0, footLA: 0, footLB: 0,
      coat: '#173a2a', coatLight: '#265239', coatDark: '#0e2117', scarf: false, tie: true, goldButtons: true, pockets: false, longCoat: true, hat: 'conductor',
      hair: '#a8a8a4', hairDark: '#7e7e7a', moustache: '#9a9a96',
      handL: [196, 392], handR: [316, 392], brow: 'stern', mouth: 'flat', lid: 0.55, look: -0.8, lookY: 0.1, sweat: 0, blink: f % 57 === 30,
    });
    boss.userData.tex.needsUpdate = true;
    wheel.visible = false; tire.visible = false;
  }
  drawCaption(f);
}

window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
