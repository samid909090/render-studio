// Train Tires — 5s style-match demo (Timeless moments / Ricks Clips format)
// Inked 3D world (three.js) + flat 2D canvas characters as unlit billboards.
// Deterministic: window.renderFrame(f) renders frame f of 0..149 (30 fps).
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 150;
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
scene.add(new THREE.HemisphereLight(0xffeec9, 0x9a7040, 1.15));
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
  sky.position.set(0, 8.5, -9); scene.add(sky);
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
  vg.addColorStop(0, '#e03428'); vg.addColorStop(0.45, '#c00319'); vg.addColorStop(1, '#8f0213');
  g.fillStyle = vg; g.fillRect(0, 0, 1024, 256);
  const sweep = g.createLinearGradient(0, 256, 1024, 0);
  sweep.addColorStop(0, 'rgba(60,0,10,0.20)'); sweep.addColorStop(0.55, 'rgba(255,170,80,0)'); sweep.addColorStop(1, 'rgba(255,190,90,0.28)');
  g.fillStyle = sweep; g.fillRect(0, 0, 1024, 256);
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
  const red = new THREE.Mesh(new THREE.BoxGeometry(15, 1.5, 1.1), new THREE.MeshStandardMaterial({ map: redT, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.45 }));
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
  const goldM = new THREE.MeshStandardMaterial({ color: 0xffcf3f, roughness: 0.28, metalness: 0.65, emissive: 0x533d00, emissiveIntensity: 0.35, envMapIntensity: 1.0 });
  box(15, 0.09, 1.14, goldM, 0, 2.03, 0, train);
  const roofM = new THREE.MeshStandardMaterial({ color: 0x5a4a52, roughness: 0.8 });
  box(14.6, 0.22, 0.95, roofM, 0, 3.44, 0, train);
  const underM = new THREE.MeshStandardMaterial({ color: 0x2c222b, roughness: 0.9 });
  box(14.6, 0.34, 0.9, underM, 0, 0.4, 0, train);
  // windows on the cream band: WARM-LIT interiors (gradient + mullions + riders)
  const winFrameM = new THREE.MeshStandardMaterial({ color: 0xf3e9c4, roughness: 0.6, envMapIntensity: 0.3 });
  function windowTex(variant) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 96;
    const x2 = c.getContext('2d');
    const wg = x2.createLinearGradient(0, 0, 0, 96);
    wg.addColorStop(0, '#ffe3a1'); wg.addColorStop(0.55, '#ffb45e'); wg.addColorStop(1, '#c96a24');
    x2.fillStyle = wg; x2.fillRect(0, 0, 128, 96);
    x2.fillStyle = 'rgba(255,255,230,0.5)'; x2.fillRect(0, 0, 128, 12);
    if (variant === 1) { // passenger silhouette
      x2.fillStyle = 'rgba(70,32,14,0.85)';
      x2.beginPath(); x2.arc(64, 52, 17, 0, 7); x2.fill();
      x2.beginPath(); x2.ellipse(64, 96, 30, 22, 0, 0, 7); x2.fill();
    } else if (variant === 2) { // half curtain
      x2.fillStyle = 'rgba(146,44,32,0.8)'; x2.fillRect(0, 0, 128, 30);
      x2.fillStyle = 'rgba(90,20,10,0.35)'; for (let i = 0; i < 8; i++) x2.fillRect(6 + i * 16, 0, 5, 30);
    }
    x2.strokeStyle = 'rgba(60,30,10,0.65)'; x2.lineWidth = 5;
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
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 28),
    new THREE.MeshStandardMaterial({ color: 0x2e2a30, roughness: 0.5, metalness: 0.5 }));
  disc.rotation.x = Math.PI / 2; grp.add(disc);
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xb9bec8, roughness: 0.3, metalness: 0.85, envMapIntensity: 1.2 }));
  tyre.position.z = 0.03; grp.add(tyre);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.13, 20),
    new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4 }));
  hub.rotation.x = Math.PI / 2; grp.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 16),
    new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: 0.4 }));
  cap.rotation.x = Math.PI / 2; grp.add(cap);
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
  const steel = new THREE.MeshStandardMaterial({ color: 0xc3c9d2, metalness: 0.88, roughness: 0.34, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x62676f, metalness: 0.85, roughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const pts = [];
  pts.push(new THREE.Vector2(0.0, -0.10));
  pts.push(new THREE.Vector2(0.13, -0.10));
  pts.push(new THREE.Vector2(0.13, -0.02));
  pts.push(new THREE.Vector2(0.30, -0.055));  // dish recess (spokes sit in front of this)
  pts.push(new THREE.Vector2(0.36, 0.085));   // rim front lip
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
  // deep spokes: tapered, dark-shadowed, set INTO the dish
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.052, 0.30, 6), steelDark);
    sp.position.set(Math.cos(a) * 0.235, Math.sin(a) * 0.235, 0.0);
    sp.rotation.z = a - Math.PI / 2; grp.add(sp);
  }
  const dishShadow = new THREE.Mesh(new THREE.CircleGeometry(0.345, 32),
    new THREE.MeshStandardMaterial({ color: 0x3a3e45, metalness: 0.7, roughness: 0.6, envMapIntensity: 0.5 }));
  dishShadow.position.z = -0.048; grp.add(dishShadow);
  // hub: protruding boss + bolt circle + cap glint
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.17, 22), steel);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.03; grp.add(hub);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8), steelDark);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0.115); grp.add(bolt);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: 0xf4f6f9, metalness: 0.9, roughness: 0.15, envMapIntensity: 1.6 }));
  cap.rotation.x = Math.PI / 2; cap.position.z = 0.12; grp.add(cap);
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
    d.position.set(HUB_X - 0.3 + Math.random() * 0.6, 0.16, 1.0 + Math.random() * 0.3);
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
  const postM = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.7 });
  box(0.14, 2.6, 0.14, postM, -4.6, 1.3, 2.3);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x37e08b, emissive: 0x1d9e57, emissiveIntensity: 1.4 }));
  lamp.position.set(-4.6, 2.45, 2.3); scene.add(lamp);
  box(0.5, 0.34, 0.1, postM, -4.6, 2.45, 2.22);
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
  g.fillStyle = col; g.beginPath(); g.arc(x3, y3, wdt * 0.62, 0, 7); g.fill();
}
function drawFace(g, o) {
  // head: white ellipse, wider than tall, thick ink outline
  g.beginPath(); g.ellipse(256, 196, 148, 128, 0, 0, 7);
  g.fillStyle = '#ffffff'; g.fill();
  g.lineWidth = 15; g.strokeStyle = '#241726'; g.stroke();
  // HAIR: big side panels under the cap, clipped inside the head (reference:
  // brown hair covers both sides of the head down to jaw level)
  const hw = o.hairW == null ? 1 : o.hairW;
  g.save();
  g.beginPath(); g.ellipse(256, 196, 148, 128, 0, 0, 7); g.clip();
  const hg = g.createLinearGradient(0, 60, 0, 330);
  hg.addColorStop(0, o.hair); hg.addColorStop(1, o.hairDark || o.hair);
  g.fillStyle = hg;
  g.beginPath(); // left panel
  g.moveTo(96, 40); g.lineTo(184, 40); g.quadraticCurveTo(158, 150, 168, 250);
  g.quadraticCurveTo(172, 310, 144, 330); g.lineTo(96, 330); g.closePath(); g.fill();
  g.beginPath(); // right panel (slightly narrower — head turned a touch)
  g.moveTo(416, 40); g.lineTo(332, 40); g.quadraticCurveTo(352, 150, 344, 245);
  g.quadraticCurveTo(340, 305, 364, 330); g.lineTo(416, 330); g.closePath(); g.fill();
  if (hw < 1) { // boss: recede the panels toward the edges
    g.fillStyle = '#ffffff';
    g.fillRect(150, 40, (1 - hw) * 60, 290); g.fillRect(352 - (1 - hw) * 40, 40, 60, 290);
  }
  g.fillStyle = 'rgba(255,220,160,0.35)'; // warm top-light on the hair
  g.beginPath(); g.ellipse(140, 92, 42, 20, -0.4, 0, 7); g.fill();
  g.restore();
  g.beginPath(); g.ellipse(256, 196, 148, 128, 0, 0, 7); g.lineWidth = 15; g.strokeStyle = '#241726'; g.stroke();
  // eyes: white sclera ovals with ink outline, black pupils + glint (reference look)
  for (const ex of [208, 304]) {
    if (o.blink) { g.strokeStyle = '#241726'; g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 20, 210); g.lineTo(ex + 20, 210); g.stroke(); }
    else {
      const ry = o.brow === 'shock' ? 34 : 29;
      g.beginPath(); g.ellipse(ex, 210, 20, ry, 0, 0, 7);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = '#241726'; g.stroke();
      g.beginPath(); g.ellipse(ex + o.look * 5, 214, 9.5, 15, 0, 0, 7); g.fillStyle = '#241726'; g.fill();
      g.beginPath(); g.arc(ex + o.look * 5 + 4, 206, 3.6, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
  }
  // brows: thick, strongly angled on strain/stern, raised arcs on shock
  g.strokeStyle = '#241726'; g.lineWidth = 15; g.lineCap = 'round';
  if (o.brow === 'strain' || o.brow === 'stern') {
    g.beginPath(); g.moveTo(170, 136); g.lineTo(240, 160); g.stroke();
    g.beginPath(); g.moveTo(342, 136); g.lineTo(272, 160); g.stroke();
  } else if (o.brow === 'shock') {
    g.beginPath(); g.arc(208, 152, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(304, 152, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else {
    g.beginPath(); g.moveTo(174, 146); g.lineTo(238, 138); g.stroke();
    g.beginPath(); g.moveTo(338, 146); g.lineTo(274, 138); g.stroke();
  }
  // moustache
  if (o.moustache) {
    g.fillStyle = o.moustache;
    g.beginPath(); g.ellipse(232, 256, 30, 13, -0.25, 0, 7); g.fill();
    g.beginPath(); g.ellipse(280, 256, 30, 13, 0.25, 0, 7); g.fill();
  }
  // mouth
  g.strokeStyle = '#241726'; g.fillStyle = '#241726'; g.lineWidth = 9;
  if (o.mouth === 'grin') { g.beginPath(); g.arc(256, 268, 28, 0.25, Math.PI - 0.25); g.stroke(); }
  else if (o.mouth === 'beam') { g.beginPath(); g.arc(256, 264, 28, 0.15, Math.PI - 0.15); g.fill(); g.fillStyle = '#fff'; g.fillRect(234, 268, 44, 9); }
  else if (o.mouth === 'o') { g.beginPath(); g.ellipse(256, 276, 14, 18, 0, 0, 7); g.fill(); }
  else if (o.mouth === 'grimace') { g.fillStyle = '#fff'; g.fillRect(226, 280, 60, 16); g.strokeRect(226, 280, 60, 16); g.beginPath(); g.moveTo(246, 280); g.lineTo(246, 296); g.moveTo(266, 280); g.lineTo(266, 296); g.stroke(); }
  else { g.beginPath(); g.arc(256, 292, 22, Math.PI + 0.4, -0.4); g.stroke(); } // frown
  // sweat drop: on the forehead by the right brow, strain beats only
  if (o.sweat > 0.05) {
    g.save(); g.translate(378, 122); g.scale(o.sweat * 0.75, o.sweat * 0.75);
    g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(20, 8, 15, 20); g.quadraticCurveTo(9, 32, 0, 32);
    g.quadraticCurveTo(-9, 32, -15, 20); g.quadraticCurveTo(-20, 8, 0, -26);
    g.fillStyle = '#7ec8f7'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#241726'; g.stroke();
    g.restore();
  }
}
function drawHat(g, kind) {
  if (kind === 'flatcap') {
    g.fillStyle = '#4a4a52';
    g.beginPath(); g.ellipse(256, 96, 138, 52, 0, Math.PI, 0); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#241726'; g.stroke();
    g.save(); // panel seams + crown button
    g.beginPath(); g.ellipse(256, 96, 138, 52, 0, Math.PI, 0); g.clip();
    g.strokeStyle = 'rgba(20,16,24,0.5)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(196, 44); g.quadraticCurveTo(206, 72, 200, 98); g.stroke();
    g.beginPath(); g.moveTo(316, 44); g.quadraticCurveTo(306, 72, 312, 98); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath(); g.ellipse(210, 62, 52, 15, -0.25, 0, 7); g.fill();
    g.restore();
    g.fillStyle = '#33333b'; g.beginPath(); g.arc(256, 48, 8, 0, 7); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#241726'; g.stroke();
    g.fillStyle = '#3c3c44'; g.fillRect(150, 92, 212, 16);
    g.beginPath(); g.ellipse(256, 112, 152, 15, 0, 0, 7); g.fillStyle = '#4a4a52'; g.fill();
    g.lineWidth = 8; g.strokeStyle = '#241726'; g.stroke();
    g.fillStyle = 'rgba(20,16,24,0.45)'; g.fillRect(112, 112, 288, 5); // brim underside shadow
  } else { // conductor cap
    g.fillStyle = '#1e4634';
    g.beginPath(); g.ellipse(256, 92, 132, 56, 0, Math.PI, 0); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#241726'; g.stroke();
    g.fillStyle = '#f9c937'; g.fillRect(128, 84, 256, 13);
    g.fillStyle = '#14291f'; g.fillRect(140, 100, 232, 15);
  }
}
function drawChar(g, o) {
  g.clearRect(0, 0, 512, 640);
  g.save();
  g.translate(256, 620); g.rotate(o.lean * Math.PI / 180); g.scale(1, o.squash); g.translate(-256, -620);
  // legs
  g.strokeStyle = '#1d1a24'; g.lineWidth = 21; g.lineCap = 'round';
  const spread = o.spread, hipY = 512;
  g.beginPath(); g.moveTo(238, hipY); g.lineTo(238 - spread + o.stepA, 612); g.stroke();
  g.beginPath(); g.moveTo(274, hipY); g.lineTo(274 + spread + o.stepB, 612); g.stroke();
  g.fillStyle = '#1d1a24';
  g.beginPath(); g.ellipse(232 - spread + o.stepA, 618, 26, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(280 + spread + o.stepB, 618, 26, 11, 0, 0, 7); g.fill();
  // navy trouser band between coat hem and legs
  g.fillStyle = '#232a3d';
  g.beginPath(); g.ellipse(256, 512, 66, 20, 0, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#241726'; g.stroke();
  // LONG coat body (reference: coat reaches the hips), warm gradient shading
  const coatPath = () => {
    g.beginPath();
    g.moveTo(196, 326); g.quadraticCurveTo(256, 300, 316, 326);
    g.quadraticCurveTo(334, 410, 326, 500); g.quadraticCurveTo(256, 522, 186, 500);
    g.quadraticCurveTo(178, 410, 196, 326); g.closePath();
  };
  coatPath();
  const cog = g.createLinearGradient(180, 0, 336, 0);
  cog.addColorStop(0, o.coat); cog.addColorStop(0.45, o.coatLight || o.coat); cog.addColorStop(1, o.coatDark || o.coat);
  g.fillStyle = cog; g.fill(); g.lineWidth = 11; g.strokeStyle = '#241726'; g.stroke();
  g.save(); coatPath(); g.clip(); // front opening + pocket shading inside the coat
  g.strokeStyle = 'rgba(36,23,38,0.6)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(256, 356); g.lineTo(256, 508); g.stroke();
  g.fillStyle = 'rgba(255,225,160,0.12)'; g.fillRect(186, 320, 44, 190);
  g.restore();
  g.strokeStyle = 'rgba(36,23,38,0.55)'; g.lineWidth = 5;
  g.strokeRect(292, 428, 36, 34); // lower pocket
  g.beginPath(); g.moveTo(292, 440); g.lineTo(328, 440); g.stroke();
  g.fillStyle = '#241726';
  g.beginPath(); g.arc(244, 386, 6, 0, 7); g.fill(); g.beginPath(); g.arc(244, 424, 6, 0, 7); g.fill(); g.beginPath(); g.arc(244, 462, 6, 0, 7); g.fill();
  if (o.scarf) { // red scarf: wrap + hanging point
    g.beginPath(); g.moveTo(214, 318); g.lineTo(298, 318); g.lineTo(262, 392); g.lineTo(240, 356); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#241726'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(222, 322, 66, 9);
  }
  // arms (shoulder -> elbow -> hand target)
  limb(g, 200, 344, (200 + o.handL[0]) / 2, (344 + o.handL[1]) / 2 + 26, o.handL[0], o.handL[1], 20, '#1d1a24');
  limb(g, 312, 344, (312 + o.handR[0]) / 2, (344 + o.handR[1]) / 2 + 26, o.handR[0], o.handR[1], 20, '#1d1a24');
  drawFace(g, o);
  drawHat(g, o.hat);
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const ov = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  ov.position.set(0, 0, -2.05); ov.renderOrder = 98; camera.add(ov);
}
const WORDS = [[0, 'He'], [9, 'Rips'], [17, 'The'], [25, 'Steel'], [34, 'Wheels'], [43, 'Off'], [52, 'A'], [60, 'Train'], [72, 'Puts'], [84, 'On'], [96, 'Rubber'], [110, 'Tires!']];
function drawCaption(f) {
  let word = '', age = 99;
  for (const [s, w] of WORDS) if (f >= s) { word = w; age = f - s; }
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
  // WORKER timeline
  const pull = snapPulse(f, [2, 18, 34, 48]);              // strain pulses
  const rip = seg(f, 55, 60);                              // wheel breaks free
  const stumble = Math.sin(Math.min(1, Math.max(0, (f - 55) / 10)) * Math.PI) * (f >= 55 && f < 78 ? 1 : 0);
  const walkTo = seg(f, 78, 94), lift = seg(f, 96, 112), carry = seg(f, 112, 126), mount = seg(f, 126, 140);
  let wx = -0.62 + rip * -0.3 + stumble * -0.12 + walkTo * 1.05 + carry * -0.5 + Math.sin(t * 1.7) * 0.012;
  let wLean = -3 - pull * 5 + rip * -7 + lift * 6 + Math.sin(t * 2.1) * 0.7;
  let wExpr = { brow: 'strain', mouth: 'grimace', sweat: 0, look: 0.6, blink: f % 47 === 20 };
  if (f < 55) wExpr.sweat = (f > 14 && f % 18 < 12) ? 1 : 0.25;
  if (f >= 60 && f < 96) wExpr = { brow: 'shock', mouth: 'o', sweat: 0.4, look: 0.4, blink: f % 47 === 20 };
  if (f >= 96 && f < 126) { wExpr = { brow: 'strain', mouth: 'grimace', sweat: 1, look: 0.2, blink: false }; }
  if (f >= 126) wExpr = { brow: 'neutral', mouth: f >= 140 ? 'beam' : 'grin', sweat: 0, look: -0.2, blink: f % 47 === 20 };
  const walking = (f >= 78 && f < 94) || (f >= 112 && f < 126);
  const wStep = walking ? Math.sin(f * 0.9) * 26 : 0;
  const pat = f >= 140 ? Math.sin((f - 140) * 0.9) * 14 : 0;
  const wHands = f < 55 ? { L: [424, 336], R: [432, 462] }                       // gripping wheel
    : f < 78 ? { L: [396, 300], R: [420, 430] }                                  // holding freed wheel
    : f < 96 ? { L: [150, 420], R: [362, 420] }                                  // walking / reaching
    : f < 126 ? { L: [330, 470], R: [392, 380] }                                 // hefting tire
    : f < 140 ? { L: [392, 380], R: [404, 470] }                                 // pushing tire on
    : { L: [150, 430], R: [398, 372 + pat] };                                    // pat the tire
  drawChar(worker.userData.cv.getContext('2d'), {
    lean: wLean, squash: 1 - lift * 0.03 + rip * 0.01, spread: f < 78 ? 44 : 20,
    stepA: wStep, stepB: -wStep, coat: '#d18112', coatLight: '#dd8a1d', coatDark: '#a85f0c', scarf: true, hat: 'flatcap',
    hair: '#b06a28', hairDark: '#8a4d1a', hairW: 1, moustache: '#c77410', handL: wHands.L, handR: wHands.R, ...wExpr,
  });
  worker.userData.tex.needsUpdate = true;
  worker.position.set(wx, 0.94 + (walking ? Math.abs(Math.sin(f * 0.9)) * 0.03 : 0), 1.55);
  worker.rotation.y = 0.06 * Math.sin(t * 0.8);

  // BOSS timeline: walks in f58-78, stern; shocked at rip; impressed at end
  const bIn = seg(f, 58, 78);
  const bx = 2.4 - bIn * 1.28;
  const bWalking = f >= 58 && f < 78;
  const bStep = bWalking ? Math.sin(f * 0.9) * 26 : 0;
  let bExpr = { brow: 'stern', mouth: 'frown', sweat: 0, look: -0.7, blink: f % 53 === 31 };
  if (f >= 55 && f < 96) bExpr = { brow: 'shock', mouth: 'o', sweat: 0, look: -0.7, blink: false };
  if (f >= 126) bExpr = { brow: 'neutral', mouth: f >= 140 ? 'grin' : 'o', sweat: 0, look: -0.7, blink: f % 53 === 31 };
  const bHands = bWalking ? { L: [170, 440], R: [342, 440] }
    : f < 100 ? { L: [196, 392], R: [316, 392] }                                // arms crossed-ish
    : f < 126 ? { L: [120, 330], R: [316, 392] }                                // pointing
    : { L: [196, 392], R: [316, 392] };
  drawChar(boss.userData.cv.getContext('2d'), {
    lean: 1.5 + Math.sin(t * 1.9) * 0.6, squash: 1, spread: 22,
    stepA: bStep, stepB: -bStep, coat: '#1e4634', coatLight: '#2a5a40', coatDark: '#122e20', scarf: false, hat: 'conductor',
    hair: '#3a2c22', hairDark: '#241a12', hairW: 0.55, moustache: null, handL: bHands.L, handR: bHands.R, ...bExpr,
  });
  boss.userData.tex.needsUpdate = true;
  boss.position.set(bx, 0.94 + (bWalking ? Math.abs(Math.sin(f * 0.9)) * 0.03 : 0), 1.5);
  boss.visible = f >= 56;

  // STEEL WHEEL: on hub -> pulled -> free in hands -> leaned by the train
  if (f < 55) {
    wheel.position.set(HUB_X, HUB_Y + Math.sin(f * 0.9) * 0.006 * pull, FACE_Z + 0.18);
    wheel.rotation.z = Math.sin(f * 0.9) * 0.02 * pull;
  } else if (f < 78) {
    const k = seg(f, 55, 62);
    wheel.position.set(HUB_X - 0.55 * k, HUB_Y + 0.28 * k, FACE_Z + 0.2 + 0.75 * k);
    wheel.rotation.z = -0.7 * k;
  } else {
    const k = seg(f, 78, 86);
    wheel.position.set(-0.35 - 0.55 * k, HUB_Y + 0.28 - 0.06 * k, 1.35 - 0.35 * k);
    wheel.rotation.z = -0.7 - 0.5 * k; wheel.rotation.x = -0.18 * k;
  }
  // RUBBER TIRE: leaning at right -> hefted -> carried -> mounted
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
  // CAMERA: dynamic angled 3/4 close-up — low, off the worker's left side,
  // train body running diagonally up-right, slow push-in across the whole shot,
  // roll drift + impact shake; never parked, no cuts.
  const targetX = wx * 0.8 + 0.18;
  const push = seg(f, 0, 150);
  let cz = 5.75 - 0.8 * push;
  cz += Math.sin(Math.min(1, Math.max(0, (f - 55) / 12)) * Math.PI) * 0.35 * (f >= 55 && f < 80 ? 1 : 0); // pull-back for the stumble
  camera.position.set(
    targetX - 1.74 + 0.25 * push + Math.sin(t * 0.6) * 0.045,
    1.04 + 0.10 * push + Math.sin(t * 0.83) * 0.02,
    cz);
  camera.lookAt(targetX + 0.44, 1.3, 0.45);
  const shake = f >= 55 && f < 64 ? Math.exp(-(f - 55) / 3) * 0.012 * Math.sin(f * 2.3) : 0;
  camera.rotation.z += 0.016 * Math.sin(t * 0.45) + shake;
  // Billboard the flat characters toward the camera (the format's 2D-in-3D
  // trick): faces always read while the world stays angled. Hand-held props
  // yaw part-way with the worker; mounted props stay true to the train.
  const yawW = Math.atan2(camera.position.x - wx, camera.position.z - 1.55);
  worker.rotation.y = yawW;
  boss.rotation.y = Math.atan2(camera.position.x - bx, camera.position.z - 1.5);
  wheel.rotation.y = (f >= 55 && f < 96) ? yawW * 0.75 : 0;
  if (f >= 96 && f < 126) tire.rotation.y = yawW * 0.6;
  // contact blobs track their owners; fade/shrink as props lift
  blobWorker.position.x = wx; blobWorker.position.z = 1.55;
  blobBoss.position.x = bx; blobBoss.position.z = 1.5; blobBoss.visible = f >= 56;
  blobWheel.position.x = wheel.position.x; blobWheel.position.z = wheel.position.z;
  blobWheel.material.opacity = Math.max(0.3, 0.95 - (wheel.position.y - 0.46) * 1.1);
  blobTire.position.x = tire.position.x; blobTire.position.z = tire.position.z;
  blobTire.material.opacity = Math.max(0.3, 0.95 - (tire.position.y - 0.5) * 1.1);
  drawCaption(f);
}

window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
