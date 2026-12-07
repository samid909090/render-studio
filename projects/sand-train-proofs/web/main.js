// Sand Train — coded clone (Segment Zero reference, 61.7s, 720x1280, 30fps)
// ROUND 6 — Abid standard: direction / light / real textures / 3-layer depth /
// animation principles on every move / effects.
// Inked 3D world (three.js) + SEGMENTED 2D characters (head/torso/arms as
// separate pivoted layers on a billboard rig — no rigid cards).
// Deterministic: window.renderFrame(f) renders frame f (0..1852).
// Implemented: shots 1-3 (f0-406, 0-13.54s). Audio: ../audio/original_audio.m4a as-is.
import * as THREE from './lib/three.module.js';

const W = 720, H = 1280, FPS = 30, TOTAL = 1853;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18; // round-8: lower — the 1.32 wash read as glow/blur (Abid: painting-like)
renderer.autoClear = false;

const scene = new THREE.Scene();
{ // warm sky gradient backdrop (far layer base)
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256;
  const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#7fb2e8'); gr.addColorStop(0.45, '#a8c8ec'); gr.addColorStop(0.75, '#dcebf7'); gr.addColorStop(1, '#f2e3c2');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
scene.fog = new THREE.Fog(0xd8e4ee, 115, 250); // round-8: MUCH weaker — distance haze only at the far ridge; the old 48/170 fog was half the "painting" wash
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 240);
scene.add(camera);

// ---- LIGHT: one warm sun key (consistent direction), sky fill, warm bounce ----
scene.add(new THREE.HemisphereLight(0xffeec9, 0x8a6a44, 1.1));
const sun = new THREE.DirectionalLight(0xffbe78, 3.1);
sun.position.set(7, 10, -5); sun.castShadow = true; // key from upper right-front, same in every shot
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -6;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xbfd6ff, 0.35); fill.position.set(-6, 3, -6); scene.add(fill);
const fill2 = new THREE.DirectionalLight(0xffdfae, 0.8); fill2.position.set(-2, 4, 10); scene.add(fill2); // warm camera-side fill (round-7/8: +z faces — cab side, panels — must not fall to black)
const bounce = new THREE.DirectionalLight(0xff9a3c, 0.5); bounce.position.set(2, 1.2, -7); scene.add(bounce);
{ // procedural environment so metals read as metal
  const env = new THREE.Scene();
  const mk = (c, w, h, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  mk(0xfff1cf, 30, 30, 0, 12, 0, 0, Math.PI / 2); mk(0xffb35c, 30, 12, 14, 4, 0, -Math.PI / 2);
  mk(0x7fa8d8, 30, 12, -14, 4, 0, Math.PI / 2); mk(0xd8b083, 30, 30, 0, 4, 14); mk(0x8a6a48, 30, 30, 0, -6, 0, 0, -Math.PI / 2);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.04).texture;
}

// ---- helpers ----
const INK = 0x241726;
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };            // smoothstep
const easeIO = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }; // cubic in-out
const easeOut = v => 1 - Math.pow(1 - clamp01(v), 3);
const easeOutBack = v => { v = clamp01(v); const c = 1.70158; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const seg01 = (f, a, b) => ease((f - a) / (b - a));
const segIO = (f, a, b) => easeIO((f - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const V3 = (a, b, k) => new THREE.Vector3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
let _seed = 1234567; const srand = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647; // deterministic texture random
function cnv(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; }
function toTex(cv, rep = 1) { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function noiseTex(base, fleck, n = 2400, size = 512, rep = 1) {
  const [cv, g] = cnv(size, size); g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) { g.fillStyle = fleck[(srand() * fleck.length) | 0]; g.globalAlpha = 0.1 + srand() * 0.22; const r = 1 + srand() * 3; g.beginPath(); g.arc(srand() * size, srand() * size, r, 0, 7); g.fill(); }
  return toTex(cv, rep);
}
// brushed painted metal: vertical brush streaks + panel seams + rivet rows
function metalTex(base, dark, light, seams = [0.06, 0.38, 0.7, 0.97]) {
  const S = 512, [cv, g] = cnv(S, S);
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, light); gr.addColorStop(0.35, base); gr.addColorStop(1, dark);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.05 + srand() * 0.07; g.fillStyle = srand() > 0.5 ? light : dark; const x = srand() * S; g.fillRect(x, srand() * S * 0.4, 1 + srand() * 1.5, 30 + srand() * 130); }
  g.globalAlpha = 1;
  for (const sx of seams) { const x = sx * S; g.fillStyle = 'rgba(10,16,24,0.5)'; g.fillRect(x - 1.5, 0, 3, S); g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(x + 1.5, 0, 1.5, S);
    for (let y = 14; y < S; y += 30) { g.beginPath(); g.arc(x + 9, y, 3.2, 0, 7); g.fillStyle = 'rgba(12,18,26,0.65)'; g.fill(); g.beginPath(); g.arc(x + 8, y - 1, 1.3, 0, 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fill(); } }
  return toTex(cv, 1);
}
// real plank wood: long grain streaks + plank separators + knots
function woodTex(base = '#8a6844', dark = '#5f452a', light = '#a37f52', planks = 5) {
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = base; g.fillRect(0, 0, S, S);
  const ph = S / planks;
  for (let p = 0; p < planks; p++) { const y0 = p * ph;
    for (let i = 0; i < 130; i++) { g.globalAlpha = 0.06 + srand() * 0.12; g.strokeStyle = srand() > 0.45 ? dark : light; g.lineWidth = 0.8 + srand() * 1.8; g.beginPath(); const yy = y0 + srand() * ph; g.moveTo(0, yy); g.bezierCurveTo(S * 0.3, yy + (srand() - 0.5) * 5, S * 0.7, yy + (srand() - 0.5) * 5, S, yy); g.stroke(); }
    if (srand() > 0.35) { const kx = srand() * S, ky = y0 + ph * (0.3 + srand() * 0.4); for (let r = 7; r > 1; r -= 2) { g.globalAlpha = 0.25; g.strokeStyle = dark; g.lineWidth = 1.4; g.beginPath(); g.ellipse(kx, ky, r * 1.5, r, 0, 0, 7); g.stroke(); } }
    g.globalAlpha = 1; g.fillStyle = 'rgba(20,12,6,0.85)'; g.fillRect(0, y0 + ph - 2, S, 3); g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(0, y0, S, 2);
  }
  g.globalAlpha = 1; return toTex(cv, 1);
}
// dark gravel ballast: hundreds of angular stones with lit/shadow faces
function gravelTex(rep = 14) {
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = '#211e1a'; g.fillRect(0, 0, S, S);
  const cols = ['#3b372f', '#4a453c', '#57524a', '#2e2a24', '#655e52', '#443f36'];
  for (let i = 0; i < 1500; i++) { const x = srand() * S, y = srand() * S, r = 2.5 + srand() * 4.5, a = srand() * 3; // finer stones (round-7: no streaky slabs)
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[(srand() * cols.length) | 0];
    g.beginPath(); g.moveTo(-r, r * 0.6); g.lineTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r, r * 0.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,246,225,0.20)'; g.beginPath(); g.moveTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r * 0.2, 0); g.closePath(); g.fill(); g.restore(); }
  return toTex(cv, rep);
}
// dirt + grass mottled ground
function groundTex() {
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = '#66713d'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { const x = srand() * S, y = srand() * S, r = 14 + srand() * 46; g.globalAlpha = 0.10 + srand() * 0.16; g.fillStyle = ['#79854a', '#59662f', '#7d6b42', '#8a7a4c', '#4f5e2c'][(srand() * 5) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.62, srand() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 2400; i++) { g.globalAlpha = 0.12 + srand() * 0.2; g.strokeStyle = ['#86a04e', '#5c7034', '#a8b06a'][(srand() * 3) | 0]; g.lineWidth = 1.1; const x = srand() * S, y = srand() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (srand() - 0.5) * 3, y - 3 - srand() * 4); g.stroke(); }
  g.globalAlpha = 1; return toTex(cv, 9);
}
// ROUND 8: foliageTex() DELETED — the speckled canvas texture on flat planes WAS the
// painted-dot hill (Abid's verdict). Hills are displaced geometry now (see makeRidge).
// metallic copper gradient (runs along tube length)
function copperTex() {
  const [cv, g] = cnv(256, 32); const gr = g.createLinearGradient(0, 0, 0, 32);
  gr.addColorStop(0, '#5e2f14'); gr.addColorStop(0.28, '#c97a38'); gr.addColorStop(0.5, '#f2b06a'); gr.addColorStop(0.72, '#b4632a'); gr.addColorStop(1, '#4e2810');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 32);
  for (let i = 0; i < 130; i++) { g.globalAlpha = 0.08 + srand() * 0.1; g.fillStyle = srand() > 0.5 ? '#ffd9a0' : '#3c1e0a'; g.fillRect(srand() * 256, 0, 1 + srand() * 2, 32); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// soft radial blob (contact shadows, smoke, glows)
function blobTex(inner = 'rgba(0,0,0,0.55)', outer = 'rgba(0,0,0,0)') {
  const [cv, g] = cnv(128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function textTex(w, h, draw) { const [cv, g] = cnv(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent = scene, segN = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segN), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function inkEdges(mesh, op = 0.4) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: op })); mesh.add(e); return e; }

// ---- materials (every surface textured — no flat fills) ----
const tealTex = metalTex('#2e7ea6', '#174a66', '#57a7c9');
const redTex = metalTex('#a8232a', '#5e1116', '#c94a4a');
const navyTex = metalTex('#33506e', '#1b3049', '#5d82a8'); // round-8: lightened ~40% — the old navy fell to a featureless BLACK SLAB on the cab side at t=1.0
const M = {
  teal: new THREE.MeshStandardMaterial({ map: tealTex, roughness: 0.38, metalness: 0.5 }),
  tealDark: new THREE.MeshStandardMaterial({ map: navyTex, roughness: 0.45, metalness: 0.55 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.95 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9973f, roughness: 0.3, metalness: 0.9 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xf2e3bb, roughness: 0.5, metalness: 0.12 }),
  sandTop: new THREE.MeshStandardMaterial({ color: 0xe8cf8f, roughness: 0.95 }),
  black: new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.5, metalness: 0.5 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xb9c1c9, roughness: 0.28, metalness: 0.92 }),
  red: new THREE.MeshStandardMaterial({ map: redTex, roughness: 0.4, metalness: 0.35 }),
  redDark: new THREE.MeshStandardMaterial({ color: 0x6e1420, roughness: 0.5, metalness: 0.3 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.9 }),
  woodDark: new THREE.MeshStandardMaterial({ map: woodTex('#5d4630', '#3f2d1a', '#77603e', 4), roughness: 0.95 }),
  woodRed: new THREE.MeshStandardMaterial({ map: woodTex('#9c4034', '#6e2a20', '#b85a48', 6), roughness: 0.85 }),
  roofBlue: new THREE.MeshStandardMaterial({ map: metalTex('#2c3e5d', '#182238', '#4a648f', [0.1, 0.5, 0.9]), roughness: 0.6, metalness: 0.3 }),
  copper: new THREE.MeshStandardMaterial({ map: copperTex(), roughness: 0.27, metalness: 0.9, emissive: 0xd96a16, emissiveIntensity: 0.22 }),
  pipeGlow: new THREE.MeshStandardMaterial({ color: 0xffe9a3, roughness: 0.3, emissive: 0xffc93c, emissiveIntensity: 1.6 }),
  domeXray: new THREE.MeshBasicMaterial({ color: 0xffd97a, transparent: true, opacity: 0.55, depthWrite: false }), // translucent glowing dome in X-ray (round-6b)
  xray: new THREE.MeshBasicMaterial({ color: 0x1273cc, transparent: true, opacity: 0.55, depthWrite: false }),
  xrayBody: new THREE.MeshBasicMaterial({ color: 0x0d6ad2, transparent: true, opacity: 0, depthWrite: false }), // round-7: body X-ray fades with k (was a hard material swap = pop); round-8: richer glass blue
  coal: new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.95 }),
};

const tuftsMeshRef = {};
// ---- WORLD: 3 layers — foreground (tufts/post/rocks) / mid (locos, station, tree line) / background (hill, sky) ----
const shadowTex = blobTex();
function contactShadow(parent, w, d, x, z, op = 0.5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.035, z); m.renderOrder = 1; parent.add(m); return m;
}
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 70), new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, 8); ground.receiveShadow = true; scene.add(ground);
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(90, 11.5), new THREE.MeshStandardMaterial({ map: gravelTex(34), roughness: 1 }));
  ballast.rotation.x = -Math.PI / 2; ballast.position.set(0, 0.01, 1.8); ballast.receiveShadow = true; scene.add(ballast);
}
function makeTrack(z) {
  const g = new THREE.Group(); scene.add(g);
  for (const dz of [-0.72, 0.72]) { const r = box(90, 0.13, 0.1, M.steel, 0, 0.27, z + dz, g); r.castShadow = false; }
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.07, 2.05), new THREE.MeshStandardMaterial({ map: woodTex('#4a3a28', '#2e2114', '#63503a', 3), roughness: 1 }), 150);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 150; i++) { m4.setPosition(-41 + i * 0.55, 0.11, z); sl.setMatrixAt(i, m4); }
  sl.receiveShadow = true; g.add(sl); return g;
}
makeTrack(0); makeTrack(3.6);
{ // ROUND 8 grip detail: a dusting of spilled sand ON the rail heads under the blue drivers — the
  // sand system visibly reaches the rail. Subtle and static; wheel/rail contact geometry untouched (f0108 was PASS).
  const dustM = new THREE.MeshStandardMaterial({ color: 0xd9bd7f, roughness: 1 });
  for (const dz of [-0.72, 0.72]) { const d = box(3.8, 0.018, 0.13, dustM, 0.35, 0.342, dz); d.castShadow = false; }
}
{ // BACKGROUND layer — ROUND 8: REAL HILL GEOMETRY (Abid: the painted planes read as a painting).
  // Displaced ridge meshes with vertex-coloured grass/rock + detail texture, lit by the sun —
  // slopes shade directionally, nothing is a flat dotted card any more. Local space: +z runs
  // UPHILL away from the track (near edge z=0), the mesh is then rotated into place.
  const hillDetailTex = groundTex(); hillDetailTex.repeat.set(30, 12);
  const ridgeNoise = (x, z) => Math.sin(x * 0.11 + z * 0.043) * 0.5 + Math.sin(x * 0.031 - z * 0.09) * 0.9 + Math.sin((x + z) * 0.021) * 1.3; // smooth deterministic swell
  const ridgeH = (x, z, seed = 0) => { const u = clamp01(z / 46); const base = 21 * Math.pow(u, 1.35) * (0.78 + 0.3 * Math.sin(x * 0.017 + seed)); return base + ridgeNoise(x + seed * 13.7, z) * (0.35 + 2.4 * u) - 0.4; };
  function makeRidge(seed, hScale = 1) {
    const Wd = 190, Dp = 50, geo = new THREE.PlaneGeometry(Wd, Dp, 104, 30); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, Dp / 2);
    const pos = geo.attributes.position, cols = [];
    const cGrass = new THREE.Color('#46682c'), cGrass2 = new THREE.Color('#5d7d36'), cDry = new THREE.Color('#77813f'), cRock = new THREE.Color('#6f6257'), cRockD = new THREE.Color('#524a41'), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = ridgeH(x, z, seed) * hScale; pos.setY(i, h);
      const n = 0.5 + 0.5 * Math.sin(x * 0.23 + z * 0.31 + seed * 3) * Math.sin(x * 0.061 - z * 0.17);
      tmp.copy(cGrass).lerp(cGrass2, n); if (h > 13 * hScale) tmp.lerp(cDry, clamp01((h / hScale - 13) / 9) * 0.6); // sun-dried crests
      const rockiness = Math.max(0, Math.sin(x * 0.145 - z * 0.21 + seed) + Math.sin(x * 0.052 + z * 0.083) - 1.25); // patchy exposed rock
      if (rockiness > 0) tmp.lerp(rockiness > 0.45 ? cRockD : cRock, Math.min(1, rockiness * 1.6));
      tmp.multiplyScalar(0.82 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.53 + z * 0.77))); // fine value grain — no flat fills
      cols.push(tmp.r, tmp.g, tmp.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: hillDetailTex, vertexColors: true, roughness: 1 }));
    m.receiveShadow = true; scene.add(m); return m;
  }
  const hillA = makeRidge(0); hillA.position.set(0, 0, -30); hillA.rotation.y = Math.PI;       // backdrop for shots 1–2 (cameras on +z)
  const hillB = makeRidge(2.7); hillB.position.set(0, 0, 31);                                   // backdrop for shot 3 (cameras on −z)
  const hillC = makeRidge(5.1, 0.66); hillC.position.set(-54, 0, 0); hillC.rotation.y = -Math.PI / 2; // aerial side ridges
  const hillD = makeRidge(8.3, 0.66); hillD.position.set(54, 0, 0); hillD.rotation.y = Math.PI / 2;
  { // dirt track scar climbing hill A (geometry hugging the slope — was a painted tan slab on the old plane)
    const sg = new THREE.PlaneGeometry(2.6, 47, 1, 26); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 23.5);
    const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) { const lx = -9 + sp.getX(i), lz = sp.getZ(i); sp.setY(i, ridgeH(lx, lz, 0) + 0.07); }
    sg.computeVertexNormals();
    const scar = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: noiseTex('#6d5136', ['#7d5f3e', '#59422a', '#86704e'], 1500), roughness: 1 }));
    scar.position.set(0, 0, -30); scar.rotation.y = Math.PI; scar.receiveShadow = true; scene.add(scar);
  }
  // MID layer: tree line — ROUND 8: single cones are GONE. Each tree = a trunk + an irregular
  // displaced-icosahedron canopy (real geometry, sun-shaded), per-instance greens.
  const leafTexC = woodTex('#557f36', '#3c5c24', '#719a48', 3);
  const canopyGeo = new THREE.IcosahedronGeometry(1.55, 1);
  { const cp = canopyGeo.attributes.position; for (let i = 0; i < cp.count; i++) { const j = 0.78 + 0.34 * (0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 78.233)); cp.setXYZ(i, cp.getX(i) * j, cp.getY(i) * j * 0.82, cp.getZ(i) * j); } canopyGeo.computeVertexNormals(); }
  const leafD = new THREE.MeshStandardMaterial({ map: leafTexC, roughness: 1 }); // per-instance greens via setColorAt
  const NT = 64, NS = 36;
  const trees = new THREE.InstancedMesh(canopyGeo, leafD, NT + NS);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.15, 2.3, 6), M.woodDark, NT + NS);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  const treePal = ['#2f5c20', '#3d6b28', '#274d1a', '#466e2c', '#38542a', '#527a38'], _tc = new THREE.Color();
  const putTree = (idx, x, yBase, z, sc) => { const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3.1, 0));
    pv.set(x, yBase + 1.15 * sc, z); sv.set(sc, sc, sc); m4.compose(pv, qq, sv); trunks.setMatrixAt(idx, m4);
    pv.y = yBase + (2.3 + 1.15) * sc; sv.set(sc * (0.9 + srand() * 0.35), sc * 0.9, sc * (0.9 + srand() * 0.35)); m4.compose(pv, qq, sv); trees.setMatrixAt(idx, m4);
    trees.setColorAt(idx, _tc.set(treePal[(srand() * treePal.length) | 0])); };
  for (let i = 0; i < NT; i++) { const side = i % 2 ? 1 : -1; putTree(i, -42 + srand() * 84, 0, side * (17 + srand() * 10), 0.55 + srand() * 0.85); } // flat tree line at the hill foot
  for (let i = 0; i < NS; i++) { const onA = i % 2 === 0, lx = -70 + srand() * 140, lz = 6 + srand() * 26, sc = 0.6 + srand() * 0.9; // ON the slopes (y from the same ridge profile)
    if (onA) putTree(NT + i, -lx, ridgeH(lx, lz, 0) - 0.15, -30 - lz, sc); else putTree(NT + i, lx, ridgeH(lx, lz, 2.7) - 0.15, 31 + lz, sc); }
  trees.instanceColor.needsUpdate = true;
  trees.castShadow = true; trunks.castShadow = true; scene.add(trees, trunks);
  // FOREGROUND layer: grass tufts + rocks + a lineside post (near-camera parallax)
  const tuftTex = textTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { g.strokeStyle = ['#5c7034', '#75904a', '#86a04e'][(srand() * 3) | 0]; g.lineWidth = 3.4; g.beginPath(); const x = 14 + srand() * 100; g.moveTo(x, 128); g.quadraticCurveTo(x + (srand() - 0.5) * 22, 74, x + (srand() - 0.5) * 40, 14 + srand() * 44); g.stroke(); } });
  const tuftM = new THREE.MeshBasicMaterial({ map: tuftTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const tuftGrp = new THREE.Group(); tuftsMeshRef.tufts = tuftGrp; scene.add(tuftGrp); // round-8: CROSSED plane pairs (X shape from every angle, not one flat card)
  for (const extra of [0, Math.PI / 2]) { const tufts = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 0.7), tuftM, 130); tuftGrp.add(tufts);
    _seed = 424242; // same placement for both crossed halves
    for (let i = 0; i < 130; i++) { const side = i % 2 ? 1 : -1; const x = -30 + srand() * 60, z = 1.8 + side * (3.4 + srand() * 2.6), sc = 0.7 + srand() * 0.9;
      pv.set(x, 0.33, z); sv.set(sc, sc, sc); const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3 + extra, 0)); m4.compose(pv, qq, sv); tufts.setMatrixAt(i, m4); } }
  // ROUND 8 plants: low bushes — clustered displaced blobs in varied greens (geometry, not dots)
  const bushGeo = new THREE.IcosahedronGeometry(0.5, 1);
  { const bp = bushGeo.attributes.position; for (let i = 0; i < bp.count; i++) { const j = 0.8 + 0.32 * (0.5 + 0.5 * Math.sin(i * 39.7) * Math.sin(i * 11.3)); bp.setXYZ(i, bp.getX(i) * j, bp.getY(i) * j * 0.72, bp.getZ(i) * j); } bushGeo.computeVertexNormals(); }
  const bushes = new THREE.InstancedMesh(bushGeo, leafD, 110);
  for (let i = 0; i < 110; i++) { const kind = i % 3; let x, y, z;
    if (kind === 0) { const side = i % 2 ? 1 : -1; x = -34 + srand() * 68; z = side * (2.7 + srand() * 3.4); y = 0.1; } // lineside
    else if (kind === 1) { x = -20 + srand() * 44; z = 7 + srand() * 6; y = 0.1; } // around the station
    else { const onA = i % 2 === 0, lx = -60 + srand() * 120, lz = 3 + srand() * 18; if (onA) { x = -lx; z = -30 - lz; y = ridgeH(lx, lz, 0); } else { x = lx; z = 31 + lz; y = ridgeH(lx, lz, 2.7); } } // on the slopes
    const sc = 0.55 + srand() * 1.15; pv.set(x, y + 0.16 * sc, z); sv.set(sc * (0.9 + srand() * 0.5), sc, sc * (0.9 + srand() * 0.5));
    const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3.1, 0)); m4.compose(pv, qq, sv); bushes.setMatrixAt(i, m4);
    bushes.setColorAt(i, _tc.set(treePal[(srand() * treePal.length) | 0])); }
  bushes.instanceColor.needsUpdate = true; bushes.castShadow = true; scene.add(bushes);
  // ROUND 8 rocks: displaced detail-1 icosahedra, grey-brown rock texture — lineside, foreground, and on the slopes
  const rockGeo = new THREE.IcosahedronGeometry(1, 1);
  { const rp = rockGeo.attributes.position; for (let i = 0; i < rp.count; i++) { const j = 0.72 + 0.45 * (0.5 + 0.5 * Math.sin(i * 17.31) * Math.sin(i * 47.77)); rp.setXYZ(i, rp.getX(i) * j, rp.getY(i) * j * 0.78, rp.getZ(i) * j); } rockGeo.computeVertexNormals(); }
  const rockM = new THREE.MeshStandardMaterial({ map: noiseTex('#6b6259', ['#7d7468', '#59524a', '#867c6e', '#4a443d'], 2600), roughness: 1 });
  const rocks = new THREE.InstancedMesh(rockGeo, rockM, 34);
  for (let i = 0; i < 34; i++) { let x, y, z, sc;
    if (i < 14) { const side = i % 2 ? 1 : -1; x = -26 + srand() * 52; z = side * (2.5 + srand() * 3.6); sc = 0.14 + srand() * 0.3; y = 0.02; } // lineside stones
    else if (i < 20) { x = -14 + srand() * 30; z = 4.4 + srand() * 2.6; sc = 0.4 + srand() * 0.5; y = 0.05; contactShadow(scene, sc * 2.4, sc * 1.9, x, z, 0.45); } // big foreground rocks + contact shadow
    else { const onA = i % 2 === 0, lx = -56 + srand() * 112, lz = 4 + srand() * 22; sc = 0.3 + srand() * 0.8; if (onA) { x = -lx; z = -30 - lz; y = ridgeH(lx, lz, 0) - sc * 0.3; } else { x = lx; z = 31 + lz; y = ridgeH(lx, lz, 2.7) - sc * 0.3; } }
    pv.set(x, y + sc * 0.32, z); sv.set(sc * (0.85 + srand() * 0.5), sc, sc * (0.85 + srand() * 0.5));
    const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(srand() * 0.6, srand() * 3.1, srand() * 0.6)); m4.compose(pv, qq, sv); rocks.setMatrixAt(i, m4); }
  rocks.castShadow = true; rocks.receiveShadow = true; scene.add(rocks);
  const post = box(0.14, 1.7, 0.14, M.woodDark, -3.4, 0.85, 5.2); inkEdges(post, 0.3);
  const arm = box(0.7, 0.09, 0.09, M.woodDark, -3.15, 1.5, 5.2); inkEdges(arm, 0.3);
}
function makeShed(px = 3.4, pz = 8.6, ry = 0.12) { // SAND CREEK shed
  const g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = ry; scene.add(g);
  const body = box(4.6, 2.5, 2.6, M.wood, 0, 1.25, 0, g); inkEdges(body, 0.3);
  const roof = box(5.1, 0.16, 3.1, M.roofBlue, 0, 2.85, 0, g);
  const gable = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 4.7, 3, 1), M.roofBlue); gable.rotation.z = Math.PI / 2; gable.rotation.y = Math.PI / 2; gable.scale.set(1, 1, 0.62); gable.position.set(0, 2.9, 0); gable.castShadow = true; g.add(gable);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.62), new THREE.MeshBasicMaterial({ map: textTex(512, 110, (c) => { c.fillStyle = '#efe3c2'; c.fillRect(0, 0, 512, 110); c.strokeStyle = '#3a2c18'; c.lineWidth = 6; c.strokeRect(4, 4, 504, 102); c.fillStyle = '#2e2113'; c.font = 'bold 56px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAND CREEK', 256, 58); }) }));
  sign.position.set(0.4, 2.1, -1.36); sign.rotation.y = Math.PI; g.add(sign);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ map: textTex(220, 260, (c) => { c.fillStyle = '#20392e'; c.fillRect(0, 0, 220, 260); c.fillStyle = '#e8e2cc'; c.font = 'bold 26px monospace'; c.fillText('TRAINS', 18, 40); c.font = '20px monospace'; for (let i = 0; i < 6; i++) c.fillText((9 + i) + ':1' + i + '  ---', 18, 84 + i * 28); }) }));
  board.position.set(-1.3, 1.5, -1.33); board.rotation.y = Math.PI; g.add(board);
  for (let i = 0; i < 3; i++) { const b = cyl(0.26, 0.3, 0.72, M.wood, 2.8 + (i % 2) * 0.55, 0.36, -0.7 - (i > 1 ? 0.55 : 0), g); inkEdges(b, 0.25); }
  return g;
}
makeShed(5.5, 10.8, 0.35);
const shed2 = makeShed(12.5, -8.5, Math.PI + 0.1); shed2.scale.setScalar(0.9); // station shed right of the dome (round-7: pulled back — its roof slope filled the top-right of shot 1)
{ // red engine barn + water tower (shot 2 aerial)
  const barn = new THREE.Group(); barn.position.set(-15, 0, 10.5); barn.rotation.y = -0.35; scene.add(barn);
  const bb = box(6.4, 3.6, 4.4, M.woodRed, 0, 1.8, 0, barn); inkEdges(bb, 0.3);
  box(7, 0.18, 5, M.roofBlue, 0, 3.95, 0, barn);
  for (const dx of [-1.6, 1.6]) { const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.2, 20, 1, false, 0, Math.PI), M.black); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI; arch.position.set(dx, 1.05, -2.25); barn.add(arch); box(2.1, 1.05, 0.15, M.black, dx, 0.52, -2.25, barn); }
  for (const cx of [-2.2, 2.2]) { const ch = cyl(0.16, 0.2, 1.1, M.woodDark, cx, 4.5, 0.8, barn); } // barn chimneys
  const tower = new THREE.Group(); tower.position.set(-11, 0, 11.5); scene.add(tower);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.16, 3.4, 0.16, M.woodDark, dx * 0.9, 1.7, dz * 0.9, tower);
  const tank = cyl(1.35, 1.35, 2.1, M.woodDark, 0, 4.4, 0, tower); inkEdges(tank, 0.25);
  cyl(0.05, 1.5, 0.8, M.roofBlue, 0, 5.85, 0, tower);
}

// ---- locos ----
function makeWheel(r, colorM, spokeHex = 0x2e7ea6) { // thin spokes + dark recessed disc + counterweight (ref wheels are open-spoked, not fan discs)
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.1, 10, 36), M.steel); g.add(tyre);
  const inner = cyl(r * 0.5, r * 0.5, 0.05, new THREE.MeshStandardMaterial({ color: 0x14222e, roughness: 0.9 }), 0, 0, -0.03, g); inner.rotation.x = Math.PI / 2; inner.castShadow = false;
  const spokeM = new THREE.MeshStandardMaterial({ color: new THREE.Color(spokeHex).offsetHSL(0, -0.02, 0.07), roughness: 0.35, metalness: 0.55 });
  for (let i = 0; i < 12; i++) { const s = box(r * 0.075, r * 1.82, 0.075, spokeM, 0, 0, 0.01, g); s.rotation.z = i * Math.PI / 12; }
  const cw = cyl(r * 0.52, r * 0.52, 0.06, spokeM, 0, 0, 0.015, g, 20); cw.rotation.x = Math.PI / 2; cw.position.y = -r * 0.3;
  const hub = cyl(r * 0.17, r * 0.17, 0.15, spokeM, 0, 0, 0, g); hub.rotation.x = Math.PI / 2;
  const pin = cyl(r * 0.08, r * 0.08, 0.2, M.steel, r * 0.55, 0, 0.05, g); pin.rotation.x = Math.PI / 2; g.userData.pin = pin;
  g.userData.spin = (a) => { g.rotation.z = a; pin.position.set(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0.05); };
  return g;
}
function pipeRun(points, mat, r = 0.055) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, r, 8), mat); m.castShadow = true; return m;
}
function archWindow(w, h, mat) { // window with ARCHED top (ref cabs) — shape geometry
  const s = new THREE.Shape(); const r = w / 2;
  s.moveTo(-r, -h / 2); s.lineTo(r, -h / 2); s.lineTo(r, h / 2 - r); s.absarc(0, h / 2 - r, r, 0, Math.PI, false); s.lineTo(-r, -h / 2);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), mat); return m;
}
function archPathAt(cx, cy, w, h) { const p = new THREE.Path(); const r = w / 2, y0 = cy - h / 2, yT = cy + h / 2 - r; // arched outline as a Path (for holes)
  p.moveTo(cx - r, y0); p.lineTo(cx + r, y0); p.lineTo(cx + r, yT); p.absarc(cx, yT, r, 0, Math.PI, false); p.lineTo(cx - r, y0); return p; }
function archShapeAt(cx, cy, w, h) { const s = new THREE.Shape(); const r = w / 2, y0 = cy - h / 2, yT = cy + h / 2 - r; // arched outline as a Shape
  s.moveTo(cx - r, y0); s.lineTo(cx + r, y0); s.lineTo(cx + r, yT); s.absarc(cx, yT, r, 0, Math.PI, false); s.lineTo(cx - r, y0); return s; }
const cabInteriorM = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 1 }); // near-black cab interior seen through the window hole
function makeLoco(o) { // o: {main, dark, wheel, label, winZ, pipeMat}
  const g = new THREE.Group(); scene.add(g);
  const parts = { group: g, wheels: [], bodyMats: [], xrayMats: [] };
  const frame = box(6.4, 0.24, 1.9, o.main, 0.1, 1.15, 0, g); parts.bodyMats.push(frame); // running board at the boiler's bottom edge, body colour like the reference (round-6b: was black at 0.86, cut the wheel's middle)
  const boiler = cyl(0.86, 0.86, 3.9, o.main, 1.15, 1.98, 0, g); boiler.rotation.z = Math.PI / 2; parts.bodyMats.push(boiler); parts.boiler = boiler;
  const smoke = cyl(0.87, 0.87, 1.0, o.dark, 2.95, 1.98, 0, g); smoke.rotation.z = Math.PI / 2; parts.bodyMats.push(smoke);
  const face = cyl(0.8, 0.8, 0.1, o.dark, 3.48, 1.98, 0, g); face.rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.875, 0.028, 8, 32), M.gold); band.rotation.y = Math.PI / 2; band.position.set(-0.4 + i * 1.05, 1.98, 0); g.add(band); }
  const rail = cyl(0.022, 0.022, 3.8, M.gold, 1.1, 2.35, 0.9, g); rail.rotation.z = Math.PI / 2;
  const stack = cyl(0.17, 0.24, 0.85, M.black, 2.95, 3.15, 0, g); cyl(0.3, 0.22, 0.22, M.black, 2.95, 3.62, 0, g);
  const steamDome = cyl(0.35, 0.39, 0.44, o.main, 0.15, 2.93, 0, g); parts.bodyMats.push(steamDome);
  const sdBand = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.035, 8, 24), M.gold); sdBand.rotation.x = Math.PI / 2; sdBand.position.set(0.15, 2.79, 0); g.add(sdBand);
  const sandDome = cyl(0.44, 0.48, 0.62, M.cream, 1.25, 2.95, 0, g); parts.sandDome = sandDome;
  const sdRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 26), M.gold); sdRim.rotation.x = Math.PI / 2; sdRim.position.set(1.25, 3.27, 0); g.add(sdRim);
  const sdBase = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.045, 8, 26), M.brass); sdBase.rotation.x = Math.PI / 2; sdBase.position.set(1.25, 2.68, 0); g.add(sdBase);
  const sandTop = cyl(0.4, 0.4, 0.07, M.sandTop, 1.25, 3.28, 0, g); parts.sandTop = sandTop;
  const bellG = new THREE.Group(); bellG.position.set(2.15, 2.6, 0.55); g.add(bellG);
  box(0.06, 0.6, 0.06, M.gold, -0.22, 0.2, 0, bellG); box(0.06, 0.6, 0.06, M.gold, 0.22, 0.2, 0, bellG); box(0.55, 0.06, 0.06, M.gold, 0, 0.5, 0, bellG);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.3, 0.42, 18, 1, true), M.gold); bell.position.y = 0.05; bell.castShadow = true; bellG.add(bell);
  cyl(0.1, 0.1, 0.08, M.gold, 0, 0.3, 0, bellG);
  const cab = box(1.9, 2.15, 1.95, o.main, -1.95, 1.95, 0, g); parts.bodyMats.push(cab); parts.cab = cab; inkEdges(cab, 0.3);
  { const rg = new THREE.CylinderGeometry(1.05, 1.05, 2.2, 14, 1, false, 0, Math.PI); rg.scale(0.28, 1, 1); // shallow barrel curve
    const roof = new THREE.Mesh(rg, M.roofBlue); roof.rotation.z = Math.PI / 2; roof.position.set(-1.95, 3.02, 0); roof.castShadow = true; g.add(roof); } // curved cab roof (round-6b: was a flat slab)
  // cab panel mouldings (red loco reads panelled in the ref)
  for (const px of [-2.55, -1.35]) { const pm = box(1.05, 0.78, 0.03, o.panel, px, 1.28, (o.winZ > 0 ? 1 : -1) * 0.99, g); pm.castShadow = false; } // round-8: mouldings moved fully BELOW the window hole (span y 0.89–1.67 vs hole bottom 1.795) — at the old y they blocked the hole's lower corners and read as the dark slab under the rival's face
  // ROUND 8: the window is a REAL OPENING — cab-side wall panel with an arched HOLE punched in it,
  // a near-black interior plate behind the hole, and a gold trim RING. A character standing in the
  // hole is occluded by the wall outside the arch → he reads as INSIDE the cab leaning out, not as
  // a card pasted onto a solid box (the round-7 t=12.0 failure).
  const holeCx = o.winZ > 0 ? 0.15 : -0.15; // shape-local x of the hole centre (panel is Y-flipped on −z faces, which mirrors x back)
  const wallShape = new THREE.Shape(); wallShape.moveTo(-0.95, -1.075); wallShape.lineTo(0.95, -1.075); wallShape.lineTo(0.95, 1.075); wallShape.lineTo(-0.95, 1.075); wallShape.closePath();
  wallShape.holes.push(archPathAt(holeCx, 0.47, 1.0, 1.25));
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(wallShape, 20), o.main); wall.position.set(-1.95, 1.95, o.winZ); if (o.winZ < 0) wall.rotation.y = Math.PI; wall.receiveShadow = true; g.add(wall); parts.win = wall;
  const interior = archWindow(1.34, 1.6, cabInteriorM); interior.position.set(-1.8, 2.42, o.winZ * 0.99); if (o.winZ < 0) interior.rotation.y = Math.PI; g.add(interior);
  const trimShape = archShapeAt(holeCx, 0.47, 1.18, 1.43); trimShape.holes.push(archPathAt(holeCx, 0.47, 1.0, 1.25));
  const winTrim = new THREE.Mesh(new THREE.ShapeGeometry(trimShape, 20), M.gold); winTrim.position.set(-1.95, 1.95, o.winZ * 1.006); if (o.winZ < 0) winTrim.rotation.y = Math.PI; g.add(winTrim);
  const sill = box(1.26, 0.07, 0.12, o.dark, -1.8, 1.78, o.winZ * 1.01, g); sill.castShadow = false; // sill ledge the rival's shoulders rest behind
  if (o.label) { const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.9), new THREE.MeshBasicMaterial({ map: textTex(144, 196, (c) => { c.clearRect(0, 0, 144, 196); c.fillStyle = '#e8a91c'; c.font = 'bold 150px Georgia,serif'; c.textAlign = 'center'; c.fillText(o.label, 72, 158); }), transparent: true })); lab.position.set(-1.82, 1.36, o.winZ * 1.045); if (o.winZ < 0) lab.rotation.y = Math.PI; g.add(lab); parts.label = lab; } // round-8: gold "1" back UNDER the window like the ref (round-7's left-panel spot fell out of the 3b frame / behind the moulding) — z pushed proud of the panel mouldings so it cannot be occluded
  const cow = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.7, 3, 1), new THREE.MeshStandardMaterial({ map: redTex, roughness: 0.6 })); cow.rotation.x = Math.PI / 2; cow.rotation.y = Math.PI; cow.scale.set(1, 0.75, 1); cow.position.set(3.6, 0.55, 0); cow.castShadow = true; g.add(cow);
  const cylBlock = cyl(0.34, 0.34, 2.0, o.main, 2.9, 0.62, 0, g); cylBlock.rotation.x = Math.PI / 2; parts.bodyMats.push(cylBlock);
  const wPos = [[1.0, 0.8, 0.8], [-1.35, 0.66, 0.66], [2.95, 0.4, 0.4]];
  for (const [wx, wr, wy] of wPos) for (const wz of [-0.82, 0.82]) { const w = makeWheel(wr, o.wheel, o.spoke); w.position.set(wx, wy, wz); g.add(w); parts.wheels.push(w); }
  const rod = box(2.6, 0.09, 0.06, M.steel, 0.35, 0.6, 1.0, g); parts.rod = rod;
  const pipeMat = o.pipeMat || M.copper;
  const p1 = pipeRun([[1.32, 2.78, 0.42], [1.58, 2.15, 0.8], [1.58, 1.35, 0.87], [1.66, 0.55, 0.85], [1.8, 0.34, 0.8]], pipeMat, 0.032); g.add(p1);
  const p2 = pipeRun([[1.08, 2.78, 0.42], [0.55, 2.0, 0.84], [-0.35, 1.3, 0.87], [-0.95, 0.55, 0.85], [-0.8, 0.34, 0.8]], pipeMat, 0.028); g.add(p2);
  parts.pipes = [p1, p2]; parts.pipeMat = pipeMat;
  // ROUND 8 X-ray overlay: BOLD cream pipe tubes (r 0.085/0.075 vs the copper 0.032) on the same
  // paths — in the ref X-ray the fat glowing pipe IS the hero element; the thin copper swap was unreadable.
  const px1 = pipeRun([[1.32, 2.78, 0.42], [1.58, 2.15, 0.8], [1.58, 1.35, 0.87], [1.66, 0.55, 0.85], [1.8, 0.34, 0.8]], M.pipeGlow, 0.085); px1.castShadow = false; px1.visible = false; g.add(px1);
  const px2 = pipeRun([[1.08, 2.78, 0.42], [0.55, 2.0, 0.84], [-0.35, 1.3, 0.87], [-0.95, 0.55, 0.85], [-0.8, 0.34, 0.8]], M.pipeGlow, 0.075); px2.castShadow = false; px2.visible = false; g.add(px2);
  parts.pipesXray = [px1, px2];
  parts.nodes = []; parts.halos = [];
  const haloTex = blobTex('rgba(255,190,80,0.85)', 'rgba(255,150,30,0)');
  for (const [nx, ny, nz] of [[1.59, 1.5, 0.88], [1.60, 1.05, 0.88], [1.64, 0.62, 0.87], [-0.30, 1.15, 0.88], [-0.80, 0.66, 0.87]]) {
    const nd = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), M.pipeGlow.clone()); nd.material.color.set(0xffc46a); nd.material.emissive.set(0xff9a1e); nd.position.set(nx, ny, nz); g.add(nd); parts.nodes.push(nd);
    const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); hs.position.set(nx, ny, nz + 0.06); hs.scale.set(0.42, 0.42, 1); g.add(hs); parts.halos.push(hs);
  }
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 4.9, 14, 4), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, wireframe: true, transparent: true, opacity: 0.35 }));
  wire.rotation.z = Math.PI / 2; wire.position.set(1.15, 1.98, 0); wire.visible = false; g.add(wire); parts.wire = wire;
  const inner = new THREE.Group();
  const core = cyl(0.42, 0.42, 3.4, M.xray, 1.15, 1.98, 0, inner); core.rotation.z = Math.PI / 2; core.castShadow = false;
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 28), new THREE.MeshBasicMaterial({ color: 0x35b6ff, transparent: true, opacity: 0.4 })); ring.rotation.y = Math.PI / 2; ring.position.set(0.1 + i * 0.75, 1.98, 0); inner.add(ring); }
  const firebox = box(0.8, 0.9, 0.9, new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: 0.5 }), 3.0, 1.9, 0, inner); firebox.castShadow = false;
  const scan = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 32), new THREE.MeshBasicMaterial({ color: 0xaef, transparent: true, opacity: 0 }));
  scan.rotation.y = Math.PI / 2; scan.position.set(0, 1.98, 0); inner.add(scan); parts.scan = scan;
  inner.visible = false; g.add(inner); parts.xrayInner = inner;
  contactShadow(g, 7.6, 3.4, 0.2, 0, 0.42); // grounded contact shadow under the loco
  g.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial) parts.xrayMats.push(m); });
  parts.xrayMats = parts.xrayMats.filter(m => !parts.nodes.includes(m) && !parts.pipes.includes(m) && !parts.pipesXray.includes(m)); // round-8: the bold X-ray pipe overlay must NOT be material-swapped away
  return parts;
}
// coupling rod MUST stay pinned through the driver + mid wheel crank pins (round-7 contact rule):
// rod centre/length/angle are solved from the pins' RENDERED positions every frame it is called.
const _pv = new THREE.Vector3();
function syncRod(P) { const a = P.wheels[1], b = P.wheels[3]; if (!a || !b || !P.rod) return;
  const pa = _pv.copy(a.userData.pin.position).applyEuler(a.rotation).add(a.position).clone();
  const pb = b.userData.pin.position.clone().applyEuler(b.rotation).add(b.position);
  P.rod.position.set((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, 0.93);
  const dx = pb.x - pa.x, dy = pb.y - pa.y; P.rod.rotation.z = Math.atan2(dy, dx); P.rod.scale.x = Math.hypot(dx, dy) / 2.6; }
const blue = makeLoco({ main: M.teal, dark: M.tealDark, panel: M.tealDark, wheel: M.teal, spoke: 0x2e7ea6, winZ: 0.99, pipeMat: M.copper });
const red = makeLoco({ main: M.red, dark: M.black, panel: M.redDark, wheel: M.red, spoke: 0xc03028, label: '1', pipeMat: M.copper, winZ: -0.99 });
red.group.position.set(-17, 0, 3.6); red.group.scale.setScalar(1.14);
{ // red tender with coal heap
  const t = new THREE.Group(); t.position.set(-5.6, 0, 0); red.group.add(t);
  const tb = box(3.4, 1.5, 1.95, M.red, 0, 1.45, 0, t); inkEdges(tb, 0.3);
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 + srand() * 0.16, 0), M.coal); c.position.set(-1.4 + srand() * 2.8, 2.25 + srand() * 0.22, -0.7 + srand() * 1.4); c.castShadow = true; t.add(c); }
  for (const [wx, wz] of [[-1.1, -0.82], [1.1, -0.82], [-1.1, 0.82], [1.1, 0.82]]) { const w = makeWheel(0.42, M.red, 0xa8232a); w.position.set(wx, 0.42, wz); t.add(w); }
}
const cars = new THREE.Group(); scene.add(cars);
for (let i = 0; i < 3; i++) {
  const car = new THREE.Group(); car.position.set(-7.6 - i * 4.6, 0, 0); cars.add(car);
  const b = box(4.2, 2.0, 2.0, new THREE.MeshStandardMaterial({ map: woodTex('#9c5a30', '#6e3d1c', '#bd7c44', 6), roughness: 0.85 }), 0, 1.75, 0, car); inkEdges(b, 0.3);
  box(4.4, 0.14, 2.2, M.black, 0, 2.85, 0, car);
  for (const [wx, wz] of [[-1.4, -0.82], [1.4, -0.82], [-1.4, 0.82], [1.4, 0.82]]) { const w = makeWheel(0.42, M.black, 0x23242a); w.position.set(wx, 0.42, wz); car.add(w); }
}

// ---- EFFECTS: sand stream (arc), dome glow, steam, dust motes ----
const sandPts = (() => {
  const n = 130, pos = new Float32Array(n * 3), ph = [];
  for (let i = 0; i < n; i++) ph.push(srand());
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf0dca6, size: 0.07, transparent: true, opacity: 0.95 }));
  pts.userData = { ph, n }; scene.add(pts); return pts;
})();
const domeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex('rgba(255,214,130,0.9)', 'rgba(255,170,60,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
domeGlow.position.set(1.25, 3.42, 0.58); domeGlow.scale.set(1.15, 0.8, 1); scene.add(domeGlow);

const domeLight = new THREE.PointLight(0xffc36a, 0, 6); domeLight.position.set(1.25, 3.6, 0.6); scene.add(domeLight);
const smokeTexC = blobTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0)');
const smokes = [];
for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); smokes.push(s); }
const domePuff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, color: 0xf3e2b8, transparent: true, opacity: 0, depthWrite: false })); // round-8: sand-dust puff where the stream lands (the ref shows a pale dust burst at the dome mouth)
domePuff.position.set(1.25, 3.48, 0.3); scene.add(domePuff);
// ROUND 8: dust motes DELETED — the additive points hanging in the air were the floating
// glowing dots that made every frame read as a blurred painting (Abid's verdict).

// ---- SEGMENTED CHARACTERS: head / torso / arms / legs as separate pivoted layers ----
function partTex(w, h, draw) { return textTex(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); }); }
function part(tex, w, h, px, py, parent, pivotTop = true) { // plane with pivot at its top-centre (or centre)
  const geo = new THREE.PlaneGeometry(w, h); if (pivotTop) geo.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(px, py, 0); m.renderOrder = 6; parent.add(m); return m;
}
function inkHeadBase(g, cx, cy, r) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 11; g.strokeStyle = '#1c1420'; g.stroke(); }
function capBlueDraw(g, cx, cy, r) {
  g.fillStyle = '#2b4a73'; g.beginPath(); g.arc(cx, cy - r * 0.12, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1c1420'; g.stroke();
  g.fillStyle = '#223d61'; g.beginPath(); g.ellipse(cx + r * 0.18, cy - r * 0.62, r * 1.12, r * 0.2, 0.06, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#8a6420'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy - r * 0.12, r * 1.0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  for (const dx of [-r * 0.34, r * 0.3]) { g.beginPath(); g.arc(cx + dx, cy - r * 0.78, r * 0.21, 0, 7); g.fillStyle = '#bfe3ea'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#8a6420'; g.stroke(); }
}
function engFace(g, cx, cy, r, blink) {
  g.strokeStyle = '#1c1420'; g.lineCap = 'round';
  if (blink) { g.lineWidth = 8; for (const dx of [-r * 0.36, r * 0.36]) { g.beginPath(); g.arc(cx + dx, cy + r * 0.02, r * 0.16, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); } }
  else { g.lineWidth = 9; for (const dx of [-r * 0.36, r * 0.36]) { g.beginPath(); g.moveTo(cx + dx - r * 0.2, cy + r * 0.02); g.lineTo(cx + dx + r * 0.2, cy + r * 0.06); g.stroke(); g.beginPath(); g.arc(cx + dx, cy + r * 0.14, r * 0.07, 0, 7); g.fillStyle = '#1c1420'; g.fill(); } }
  g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + r * 0.3, r * 0.2, Math.PI * 0.25, Math.PI * 0.7); g.stroke();
}
const engHeadOpen = partTex(256, 256, (g) => { inkHeadBase(g, 128, 138, 104); capBlueDraw(g, 128, 138, 104); engFace(g, 128, 138, 104, false); });
const engHeadBlink = partTex(256, 256, (g) => { inkHeadBase(g, 128, 138, 104); capBlueDraw(g, 128, 138, 104); engFace(g, 128, 138, 104, true); });
const engTorsoTex = partTex(220, 240, (g) => {
  g.fillStyle = '#3a6ea8'; g.beginPath(); g.roundRect(30, 6, 160, 226, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1c1420'; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3.4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 160 / 6, 14); g.lineTo(30 + i * 160 / 6, 224); g.stroke(); }
  g.fillStyle = '#d9d9d9'; g.fillRect(52, 60, 14, 150); g.fillRect(154, 60, 14, 150); // overall straps shading
});
const engScarfTex = partTex(160, 110, (g) => {
  g.fillStyle = '#f2b705'; g.beginPath(); g.moveTo(16, 8); g.lineTo(144, 8); g.lineTo(96, 62); g.lineTo(112, 102); g.lineTo(66, 78); g.lineTo(52, 104); g.lineTo(48, 56); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke();
});
// round-7: arms are TWO segments (upper + forearm on an elbow pivot) — hands can bend, reach and grip
const engArmUpTex = partTex(90, 150, (g) => {
  g.fillStyle = '#3a6ea8'; g.beginPath(); g.roundRect(24, 2, 42, 72, 12); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke();
  g.strokeStyle = '#1c1420'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(45, 66); g.lineTo(45, 140); g.stroke();
});
const engArmForeTex = partTex(90, 170, (g) => {
  g.strokeStyle = '#1c1420'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(45, 8); g.lineTo(45, 128); g.stroke();
  g.beginPath(); g.arc(45, 146, 17, 0, 7); g.fillStyle = '#1c1420'; g.fill();
});
function makeArm2(upTex, foreTex, parent, sx, sy, z) { // shoulder group -> upper arm; elbow group at its end -> forearm + hand
  const grp = new THREE.Group(); grp.position.set(sx, sy, z); parent.add(grp);
  part(upTex, 0.2, 0.34, 0, 0, grp);
  const foreG = new THREE.Group(); foreG.position.set(0, -0.32, 0.004); grp.add(foreG);
  part(foreTex, 0.2, 0.38, 0, 0, foreG);
  return { grp, foreG };
}
const engLegTex = partTex(100, 300, (g) => { // ONE leg (round-7: legs are separate groups — stance + knee-level offsets per foot)
  g.strokeStyle = '#1c1420'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(50, 8); g.lineTo(46, 262); g.stroke();
  g.fillStyle = '#1c1420'; g.beginPath(); g.ellipse(38, 278, 25, 10, 0, 0, 7); g.fill();
});
const sackTex = partTex(220, 260, (g) => {
  g.save(); g.translate(110, 128); g.rotate(0.1);
  g.fillStyle = '#c9a05e'; g.beginPath(); g.roundRect(-84, -112, 168, 224, 18); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1c1420'; g.stroke();
  g.strokeStyle = 'rgba(90,64,28,0.5)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-78, -70 + i * 28); g.lineTo(78, -76 + i * 28); g.stroke(); }
  g.fillStyle = '#4a3418'; g.font = 'bold 52px Arial'; g.textAlign = 'center'; g.fillText('SAND', 0, -16); g.font = 'bold 30px Arial'; g.fillText('100 LBS', 0, 30); g.restore();
});
function makeEngineer() {
  const grp = new THREE.Group(); scene.add(grp);
  const legL = new THREE.Group(); legL.position.set(-0.13, 0.8, -0.002); grp.add(legL); part(engLegTex, 0.26, 0.8, 0, 0, legL);
  const legR = new THREE.Group(); legR.position.set(0.14, 0.8, 0.002); grp.add(legR); part(engLegTex, 0.26, 0.8, 0, 0, legR);
  const torso = part(engTorsoTex, 0.58, 0.63, 0, 1.4, grp);
  const scarf = part(engScarfTex, 0.42, 0.29, 0.02, 1.42, grp); scarf.position.z = 0.012;
  const headG = new THREE.Group(); headG.position.set(0, 1.38, 0.01); grp.add(headG); // pivot AT the neck — head tilts/turns from here (round-7)
  const headGeo = new THREE.PlaneGeometry(0.8, 0.8); headGeo.translate(0, 0.3, 0);
  const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ map: engHeadOpen, transparent: true, depthWrite: false, side: THREE.DoubleSide })); head.renderOrder = 7; headG.add(head);
  const armL = makeArm2(engArmUpTex, engArmForeTex, grp, -0.3, 1.34, -0.01);
  const armR = makeArm2(engArmUpTex, engArmForeTex, grp, 0.3, 1.34, 0.005);
  const sack = part(sackTex, 0.52, 0.62, 0.3, 0.95, grp); sack.position.z = 0.02; // pose is DRIVEN by the hands in shot 1a (grip solve in update)
  contactShadow(grp, 0.95, 0.5, 0, 0, 0.4).position.y = 0.02;
  return { grp, headG, head, torso, scarf, armL, armR, legL, legR, sack };
}
const ENG = makeEngineer();
// ---- rival: sly laughing lean-out (REDRAWN — tilted head, raised brow, curled moustache, wide grin) ----
const rivalHeadTex = partTex(320, 320, (g) => {
  g.save(); g.translate(160, 168); g.rotate(-0.1); // baked-in sly tilt
  inkHeadBase(g, 0, 0, 128);
  g.fillStyle = '#191b20'; g.beginPath(); g.arc(0, -14, 130, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1c1420'; g.stroke(); // cap dome
  g.fillStyle = '#b3232e'; g.fillRect(-126, -38, 252, 30); g.lineWidth = 7; g.strokeRect(-126, -38, 252, 30); // red band
  g.fillStyle = '#e8a91c'; g.fillRect(-14, -38, 28, 30);
  g.fillStyle = '#23262e'; g.beginPath(); g.ellipse(10, -72, 142, 24, 0.04, 0, 7); g.fill(); g.stroke(); // brim
  g.strokeStyle = '#1c1420'; g.lineCap = 'round';
  g.lineWidth = 13; g.beginPath(); g.moveTo(-84, -2); g.quadraticCurveTo(-52, 12, -22, 4); g.stroke(); // LEFT brow lowered (sly)
  g.lineWidth = 13; g.beginPath(); g.moveTo(24, -22); g.quadraticCurveTo(56, -34, 86, -20); g.stroke(); // RIGHT brow raised high
  g.lineWidth = 9; g.beginPath(); g.moveTo(-76, 26); g.lineTo(-28, 30); g.stroke(); g.beginPath(); g.arc(-52, 38, 7.5, 0, 7); g.fillStyle = '#1c1420'; g.fill(); // left half-lid eye, pupil low-left
  g.lineWidth = 9; g.beginPath(); g.moveTo(28, 28); g.lineTo(76, 24); g.stroke(); g.beginPath(); g.arc(52, 36, 7.5, 0, 7); g.fillStyle = '#1c1420'; g.fill(); // round-8: right eye now matches the left — half-lid sly (was a wide-open arc that read mask-like)
  g.fillStyle = '#1c1420'; // handlebar moustache — round-8: SHRUNK to ref proportion (span ±93 ≈ face width; round-7's ±122 span wider than the face was the "mask")
  g.beginPath(); g.ellipse(0, 64, 48, 18, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 56, 56, 32, 13, s * 0.35, 0, 7); g.fill(); g.beginPath(); g.arc(s * 84, 44, 9, 0, 7); g.fill(); g.beginPath(); g.arc(s * 88, 37, 5, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(0, 94, 32, 16, 0, 0, Math.PI); g.fillStyle = '#8e1f24'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1420'; g.stroke(); // open grin (slightly smaller)
  g.fillStyle = '#fff'; g.fillRect(-24, 74, 48, 9); // teeth under moustache
  g.restore();
});
const rivalShoulderTex = partTex(340, 200, (g) => {
  g.fillStyle = '#8e1f28'; g.beginPath(); g.moveTo(40, 14); g.lineTo(300, 14); g.lineTo(322, 196); g.lineTo(18, 196); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1c1420'; g.stroke();
  g.fillStyle = '#e8a91c'; for (const y of [70, 116, 162]) { g.beginPath(); g.arc(196, y, 8, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(140, 14); g.lineTo(200, 14); g.lineTo(186, 52); g.lineTo(152, 52); g.closePath(); g.fill(); g.stroke(); // white collar V
  g.fillStyle = '#b3232e'; g.beginPath(); g.moveTo(158, 20); g.lineTo(182, 20); g.lineTo(170, 48); g.closePath(); g.fill();
});
const rivalArmUpTex = partTex(90, 150, (g) => {
  g.fillStyle = '#8e1f28'; g.beginPath(); g.roundRect(23, 2, 44, 76, 12); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke();
  g.strokeStyle = '#1c1420'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(45, 70); g.lineTo(45, 140); g.stroke();
});
const rivalArmForeTex = partTex(90, 170, (g) => {
  g.strokeStyle = '#1c1420'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(45, 8); g.lineTo(45, 124); g.stroke();
  g.beginPath(); g.arc(45, 144, 18, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke(); // white glove hand
});
function makeRival() {
  const grp = new THREE.Group(); scene.add(grp);
  const shoulders = part(rivalShoulderTex, 1.06, 0.4, 0, 0.5, grp); // bottom lands exactly on the sill (round-6b: was 0.5, hung below it)
  const headG = new THREE.Group(); headG.position.set(0, 0.44, 0.012); grp.add(headG);
  const headGeo = new THREE.PlaneGeometry(1.04, 1.04); headGeo.translate(0, 0.36, 0);
  const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ map: rivalHeadTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); head.renderOrder = 7; headG.add(head);
  const armL = makeArm2(rivalArmUpTex, rivalArmForeTex, grp, -0.48, 0.44, 0.006);
  const armR = makeArm2(rivalArmUpTex, rivalArmForeTex, grp, 0.48, 0.44, -0.004);
  grp.visible = false;
  return { grp, headG, head, armL, armR };
}
const RIV = makeRival();
// cat (shots 4+; fur stripes added per standard)
const texCat = partTex(512, 512, (g) => {
  g.fillStyle = '#191a1e'; for (const dx of [-62, 62]) { g.beginPath(); g.moveTo(256 + dx - 30, 190); g.lineTo(256 + dx, 96); g.lineTo(256 + dx + 32, 186); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1420'; g.stroke(); g.fillStyle = '#e58aa5'; g.beginPath(); g.moveTo(256 + dx - 13, 172); g.lineTo(256 + dx + 1, 122); g.lineTo(256 + dx + 15, 170); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(256, 250, 118, 0, 7); g.fillStyle = '#191a1e'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1c1420'; g.stroke();
  g.strokeStyle = '#3d3f46'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(196 + i * 30, 158, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } // forehead fur stripes
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(256 + s * 104, 226 + i * 26, 12, s > 0 ? Math.PI * 0.6 : Math.PI * 1.4, s > 0 ? Math.PI * 1.4 : Math.PI * 0.6, s < 0); g.stroke(); } // cheek stripes
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(256, 292, 58, 44, 0, 0, 7); g.fill();
  for (const dx of [-48, 48]) { g.beginPath(); g.arc(256 + dx, 238, 19, 0, 7); g.fillStyle = '#b9d94a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke(); g.beginPath(); g.ellipse(256 + dx, 238, 4, 12, 0, 0, 7); g.fillStyle = '#1c1420'; g.fill(); }
  g.fillStyle = '#e58aa5'; g.beginPath(); g.moveTo(246, 282); g.lineTo(266, 282); g.lineTo(256, 294); g.closePath(); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(256 + s * 56, 278 + i * 10); g.lineTo(256 + s * 118, 268 + i * 14); g.stroke(); }
});
const catCard = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: texCat, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; })();

// ---- overlay (captions / watermark / badges / warm vignette grade) ----
const oScene = new THREE.Scene();
const oCam = new THREE.OrthographicCamera(-360, 360, 640, -640, 0.1, 10); oCam.position.z = 5;
function oPlane(w, h, x, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.position.set(x, y, 0); oScene.add(m); return m; }
{ // warm golden vignette — light falls off softly from the sun side, like the ref grade
  const vt = textTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 220, 120, 256, 256, 360); gr.addColorStop(0, 'rgba(255,190,90,0)'); gr.addColorStop(0.75, 'rgba(255,170,70,0.03)'); gr.addColorStop(1, 'rgba(120,50,10,0.11)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }); // round-8: vignette halved — it was part of the soft glow wash
  const v = oPlane(720, 1280, 0, 0); v.material.map = vt; v.renderOrder = 1;
}
const capCv = document.createElement('canvas'); capCv.width = 1024; capCv.height = 150;
const capTex = new THREE.CanvasTexture(capCv); capTex.colorSpace = THREE.SRGBColorSpace;
const capPlane = oPlane(680, 100, 0, -232); capPlane.material.map = capTex; capPlane.renderOrder = 3;
let capCurrent = '__';
function setCaption(txt) {
  if (txt === capCurrent) return; capCurrent = txt;
  const g = capCv.getContext('2d'); g.clearRect(0, 0, 1024, 150);
  if (txt) { g.font = '900 84px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 17; g.strokeStyle = '#111'; g.lineJoin = 'round'; g.strokeText(txt, 512, 76); g.fillStyle = '#fff'; g.fillText(txt, 512, 76); }
  capTex.needsUpdate = true;
}
const wmPlane = oPlane(310, 40, -185, 486); wmPlane.renderOrder = 3;
wmPlane.material.map = textTex(620, 80, (g) => { g.clearRect(0, 0, 620, 80); g.font = '600 44px Arial'; g.fillStyle = 'rgba(255,255,255,0.92)'; g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 5; g.textBaseline = 'middle'; g.fillText('∅ SEGMENT ZERO', 6, 42); });
function badgePlane(txt, bg, fg, icon) {
  const p = oPlane(300, 104, 55, 268);
  p.material.map = textTex(600, 208, (g) => { g.beginPath(); g.roundRect(8, 8, 584, 192, 88); g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = icon; g.stroke(); if (icon === 'sand') { g.fillStyle = '#e8c96a'; g.beginPath(); g.moveTo(70, 150); g.quadraticCurveTo(140, 62, 210, 150); g.closePath(); g.fill(); } g.fillStyle = fg; g.font = '900 96px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, icon === 'sand' ? 385 : 300, 108); });
  p.visible = false; p.renderOrder = 3; return p;
}
const badgeTon = badgePlane('1 TON', '#101c2c', '#ffffff', 'sand');
badgeTon.position.set(150, 292, 0); // right of the engineer, clear of his head (round-6b: was 55,268, covered his face)
const badgeZero = badgePlane('$0', '#101c2c', '#ffffff', '#3fb9ff'); badgeZero.position.set(55, 148, 0);
const badgePaid = badgePlane('PAID', '#1d7a3a', '#ffffff', '#7ee2a0'); badgePaid.position.set(150, 330, 0);
const CAPS = [[0, 'He poured'], [0.5, 'a ton'], [0.74, 'of sand'], [1.14, 'into a'], [1.52, 'brand new'], [1.98, 'locomotive'], [2.48, 'and ran'], [2.88, 'pipes from'], [3.48, 'it down'], [3.64, 'to his own'], [4.14, 'wheels.'], [4.7, 'You see,'], [5.12, 'engineers'], [5.34, 'here are'], [5.96, 'paid by'], [6.46, 'the ton,'], [6.92, 'and that'], [7.26, 'sand is a'], [7.92, 'ton'], [8.16, 'he hauls'], [8.6, 'for free.'], [9.3, 'The top'], [9.86, 'engineer leans'], [10.4, 'out of the'], [10.62, 'biggest engine'], [11.14, 'on the line.'], [11.9, 'Is that'], [12.3, 'a locomotive'], [12.9, 'or a litter'], [13.35, 'box?']];
function captionAt(t) { let s = ''; for (const [st, tx] of CAPS) if (t >= st) s = tx; if (t > 13.6) s = ''; return s; }

// two-bone IK for the segmented arms (round-7): the HAND lands exactly on the target — grip cannot drift.
// arm convention: rotation.z = atan2(dx, -dy) aims the downward-hanging arm at the target; sgn picks the elbow side.
function aimArm(arm, sx, sy, tx, ty, sgn) {
  const dx = tx - sx, dy = ty - sy, L1 = 0.32, L2 = 0.38;
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.005);
  const alpha = Math.atan2(dx, -dy);
  const A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const E = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
  arm.grp.rotation.z = alpha + sgn * A;
  arm.foreG.rotation.z = -sgn * (Math.PI - E);
}
// ---- animation ----
const xrayMats = new Map();
function setXray(k, f) {
  M.xrayBody.opacity = 0.62 * k; // eased fade-in, no pop (round-7); round-8: slightly denser glass
  for (const m of blue.xrayMats) { if (!xrayMats.has(m)) xrayMats.set(m, m.material); m.material = k > 0.03 ? M.xrayBody : xrayMats.get(m); }
  blue.wire.visible = false; // ROUND 8: the wireframe cylinder is GONE for good — its big triangles were the "wireframe mess" (parent verdict on f0240). The X-ray is now smooth translucent SOLID surfaces only.
  blue.xrayInner.visible = k > 0.03;
  if (k > 0.03) { blue.scan.material.opacity = 0.6 * k; blue.scan.position.x = -0.7 + ((f - 207) % 54) / 54 * 3.6; }
  for (const p of blue.pipes) p.material = k > 0.03 ? M.pipeGlow : blue.pipeMat;
  for (const p of blue.pipesXray) p.visible = k > 0.03; // round-8: bold cream pipe path drawn through the glass loco
  blue.sandDome.material = k > 0.03 ? M.domeXray : M.cream;
}
function billboard(m) { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); }
const BLINK_ENG = f => (f >= 52 && f <= 54) || (f >= 226 && f <= 228);
function engIdle(f, t) { // breathing + sway — never a frozen pose
  ENG.torso.scale.y = 1 + 0.018 * Math.sin(f * 0.21);
  ENG.headG.position.y = 1.38 + 0.01 * Math.sin(f * 0.21 + 0.6);
  ENG.grp.rotation.z = 0.012 * Math.sin(f * 0.09);
  ENG.head.material.map = BLINK_ENG(f) ? engHeadBlink : engHeadOpen;
}
function update(f) {
  const t = f / FPS;
  setCaption(captionAt(t));
  blue.group.position.x = 0; cars.position.x = 0; setXray(0, f);
  ENG.grp.visible = true; ENG.sack.visible = true; RIV.grp.visible = false; tuftsMeshRef.tufts.visible = true;
  badgeTon.visible = badgeZero.visible = badgePaid.visible = false;
  sandPts.visible = false; domeGlow.material.opacity = 0; domeLight.intensity = 0; domePuff.material.opacity = 0;
  blue.nodes.forEach(nd => nd.material.emissiveIntensity = 1.1);
  blue.halos.forEach(hs => hs.material.opacity = 0);
  smokes.forEach(s => s.material.opacity = 0);
  // (round-8: dust-mote drift block removed with the motes themselves)
  let camPos, camLook;
  if (f < 80) { // 1a SAND POUR — anticipation lean-back → forward bow, GRIP-LOCKED sack, stream measured from the sack mouth (round-7)
    const k = segIO(f, 0, 79); // camera: cubic ease-in-out push-in with a slight arc (parallax across the 3 layers)
    camPos = V3([-4.5, 3.9, 7.2], [-3.5, 3.4, 5.9], k); camPos.y += Math.sin(k * Math.PI) * 0.14;
    camLook = V3([1.0, 3.4, 0], [1.15, 3.3, 0], k);
    ENG.grp.position.set(0.15, 3.15, 0.15); ENG.grp.scale.setScalar(0.8);
    engIdle(f, t); // idle FIRST — the pose below overrides its channels
    const anti = segIO(f, 0, 13);                    // anticipation: crouch + lean back
    const pour = clamp01((f - 13) / 58);
    const pe = ease(pour);
    ENG.grp.position.y = 3.15 - 0.05 * anti * (1 - pour);
    ENG.grp.position.x = 0.15 + 0.13 * pe; // round-8: his whole body shifts toward the dome as the bow deepens
    ENG.grp.rotation.x = 0;
    ENG.grp.rotation.z = 0.10 * anti * (1 - pe) - 0.36 * pe + 0.012 * Math.sin(f * 0.09); // round-8: bow DOUBLED+ (was −0.16 ≈ 9°, did not read) — now ≈ −21° at the group, ~25° with the torso pitch below
    // stance: left foot flat on the dome top, right foot stepped down the dome's edge curve (feet follow the surface)
    ENG.legL.rotation.z = 0.05; ENG.legL.position.y = 0.8;
    ENG.legR.rotation.z = -0.13; ENG.legR.position.y = 0.762;
    // sack pose (grip centre + tilt) — both hands are then IK-solved onto its top corners, so the grip cannot drift or float
    const gx = lerp(0.30, 0.58, pe), gy = lerp(0.94, 1.10, pe) - 0.04 * anti * (1 - pe); // round-8: sack carried UP and OVER the dome mouth
    const tilt = lerp(0.05, 0.95, pe) - 0.12 * anti * (1 - pe); // round-8: sack tips to ≈54° (was 0.72 — still read as "holding a sack"); mouth ends above the dome opening
    ENG.sack.visible = true; ENG.sack.position.set(gx, gy, 0.02); ENG.sack.rotation.z = tilt;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    aimArm(ENG.armR, 0.3, 1.34, gx + 0.26 * ct, gy + 0.26 * st, -1); // right hand -> sack top-right corner
    aimArm(ENG.armL, -0.3, 1.34, gx - 0.26 * ct, gy - 0.26 * st, -1); // left hand -> sack top-left corner
    ENG.headG.rotation.z = 0.07 * anti - 0.40 * pe;   // round-8: neck pitches hard down into the pour (was −0.17) — he watches the stream land
    ENG.headG.rotation.y = -0.28 * pe;                // neck: head TURNS toward the dome
    ENG.torso.rotation.z = -0.24 * pe; // round-8: torso pitch adds to the group bow (total ≈25° forward)
    ENG.scarf.rotation.z = -0.1 - 0.4 * pe + 0.06 * Math.sin((f - 7) * 0.13); // lagged follow-through
    syncRod(blue);
    // sand stream: starts EXACTLY at the posed sack's mouth (measured, not guessed) and lands in the dome mouth
    const act = seg01(f, 12, 20) * (1 - seg01(f, 70, 79));
    sandPts.visible = act > 0.02;
    if (sandPts.visible) { const pos = sandPts.geometry.attributes.position.array, ph = sandPts.userData.ph;
      ENG.grp.updateMatrixWorld(true);
      const mth = ENG.sack.localToWorld(new THREE.Vector3(0, -0.63, 0)); // the sack's mouth, in world space
      const x0 = mth.x, y0 = mth.y, z0 = mth.z, x1 = 1.25, y1 = 3.37, z1 = 0.12, cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + 0.10, cz = (z0 + z1) / 2;
      for (let i = 0; i < ph.length; i++) { const p = (ph[i] + f * 0.05) % 1;
        pos[i * 3] = lerp(lerp(x0, cx, p), lerp(cx, x1, p), p) + Math.sin(i * 7.3) * 0.028;
        pos[i * 3 + 1] = lerp(lerp(y0, cy, p), lerp(cy, y1, p), p);
        pos[i * 3 + 2] = lerp(lerp(z0, cz, p), lerp(cz, z1, p), p) + Math.cos(i * 5.1) * 0.028; }
      sandPts.geometry.attributes.position.needsUpdate = true;
      domeGlow.material.opacity = 0.16 * act * (0.8 + 0.2 * Math.sin(f * 0.6)); domeLight.intensity = 1.4 * act; // round-8: glow halved (crisper image)
      const ps = 0.55 + 0.3 * Math.sin(f * 0.45) + 0.12 * Math.sin(f * 1.7); domePuff.scale.set(ps, ps * 0.72, 1); domePuff.material.opacity = 0.4 * act; }
    smokes.forEach((s, i) => { const ph = ((f * 0.55 + i * 13) % 52) / 52; s.position.set(2.95 + ph * 1.2, 3.95 + ph * 2.3, -ph * 0.5); const sc = 0.6 + ph * 1.7; s.scale.set(sc, sc, 1); s.material.opacity = 0.26 * (1 - ph); });
  } else if (f < 132) { // 1b WHEEL + PIPES — bulb nodes pulse in sequence (eased), slow push
    const k = segIO(f, 80, 131); camPos = V3([4.0, 2.3, 5.5], [3.7, 2.1, 5.0], k); camLook = [0.55, 0.6, 0]; // pulled back/up (round-7: cylinder block smaller in frame)
    ENG.grp.visible = false; syncRod(blue);
    blue.nodes.forEach((nd, i) => { const on = seg01(f, 86 + i * 9, 100 + i * 9); nd.material.emissiveIntensity = 0.45 + on * 1.5; blue.halos[i].material.opacity = on * (0.16 + 0.07 * Math.sin(f * 0.5 + i * 1.3)); const hs = 0.3 + on * 0.14; blue.halos[i].scale.set(hs, hs, 1); }); // round-8: halos shrunk — additive glow washes read as blur
    // round-8 grip: sand DRIBBLES from both pipe mouths onto the rail head while the bulbs fire
    const dact = seg01(f, 88, 102) * (1 - seg01(f, 124, 131));
    sandPts.visible = dact > 0.02;
    if (sandPts.visible) { const pos = sandPts.geometry.attributes.position.array, ph = sandPts.userData.ph;
      for (let i = 0; i < ph.length; i++) { const ex = ph[i] < 0.55 ? 1.8 : -0.8, p = (ph[i] * 7.3 + f * 0.055) % 1;
        pos[i * 3] = ex + Math.sin(i * 9.1) * 0.035; pos[i * 3 + 1] = lerp(0.38, 0.345, p); pos[i * 3 + 2] = 0.76 + Math.cos(i * 6.7) * 0.02; } // lands on the rail head (z 0.72 ± rail width), not beside it
      sandPts.geometry.attributes.position.needsUpdate = true; }
  } else if (f < 207) { // 2a AERIAL — train rolls off (eased), engineer standing, PAID badge
    const k = segIO(f, 141, 206); camPos = V3([-3.5, 6.0, 9.0], [-10.5, 10.0, 15.0], k); camLook = [-1.5, 0.6, 1.2];
    const roll = easeIO(clamp01((f - 150) / 56)) * 3.2; blue.group.position.x = -roll; cars.position.x = -roll;
    blue.wheels.forEach(w => w.userData.spin(-roll / 0.8)); cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-roll / 0.42); })); syncRod(blue);
    ENG.grp.position.set(0.15 - roll, 3.15, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.armR.grp.rotation.z = 2.45 + 0.06 * Math.sin(f * 0.14); ENG.armR.foreG.rotation.z = -0.25; ENG.sack.rotation.z = 0; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1; ENG.headG.rotation.z = 0.03 * Math.sin(f * 0.1); ENG.headG.rotation.y = 0.05; ENG.legL.rotation.z = 0; ENG.legR.rotation.z = 0; ENG.legR.position.y = 0.8; ENG.grp.rotation.x = 0; ENG.torso.rotation.z = 0;
    ENG.scarf.rotation.z = -0.2 + 0.07 * Math.sin((f - 5) * 0.15);
    engIdle(f, t);
    badgePaid.visible = f >= 178; if (badgePaid.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 178, 190)); badgePaid.scale.set(bs, bs, 1); } // eased scale-in, no pop (round-7)
    smokes.forEach((s, i) => { const ph = ((f * 0.9 + i * 14) % 60) / 60; s.position.set(2.95 - roll + ph * 1.4, 3.9 + ph * 2.4, ph * -0.6); const sc = 0.7 + ph * 1.8; s.scale.set(sc, sc, 1); s.material.opacity = 0.5 * (1 - ph); });
  } else if (f < 273) { // 2b X-RAY — shimmer + scan sweep, engineer pointing
    camPos = [-6.4, 4.4, 8.7]; camLook = [0.6, 2.85, 0];
    setXray(seg01(f, 210, 228), f); tuftsMeshRef.tufts.visible = false;
    ENG.grp.position.set(0.15, 3.15, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.armR.grp.rotation.z = 2.45 + 0.08 * Math.sin(f * 0.3); ENG.armR.foreG.rotation.z = -0.3; ENG.sack.visible = false; ENG.sack.rotation.z = 0; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1; ENG.headG.rotation.z = 0.04 * Math.sin(f * 0.12); ENG.headG.rotation.y = -0.25; ENG.legL.rotation.z = 0; ENG.legR.rotation.z = 0; ENG.legR.position.y = 0.8; ENG.grp.rotation.x = 0; ENG.torso.rotation.z = 0;
    ENG.scarf.rotation.z = -0.15 + 0.05 * Math.sin((f - 4) * 0.14);
    engIdle(f, t); syncRod(blue);
    badgeTon.visible = f >= 222; if (badgeTon.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 222, 234)); badgeTon.scale.set(bs, bs, 1); } // eased scale-in (round-7)
    badgeZero.visible = f >= 244; if (badgeZero.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 244, 256)); badgeZero.scale.set(bs, bs, 1); }
  } else if (f < 350) { // 3a RED ARRIVES — decelerating ease-out (anticipation/settle), rival in window
    const rx = lerp(-17, -1.4, easeOut(clamp01((f - 282) / 63))); red.group.position.x = rx; blue.group.position.x = 6.5;
    red.wheels.forEach(w => w.userData.spin(-(rx + 17) / 0.9));
    camPos = V3([6.5, 3.0, -5.5], [2.5, 2.4, -3.6], segIO(f, 279, 349)); camLook = V3([0, 1.9, 2.5], [-2.6, 2.2, 3.2], segIO(f, 279, 349));
    ENG.grp.visible = false;
    RIV.grp.visible = true; RIV.grp.position.set(rx - 2.05, 1.97, 2.477); RIV.grp.scale.setScalar(0.82); RIV.grp.rotation.y = Math.PI; // round-8: z 2.477 puts him BETWEEN the window wall (2.471) and the dark interior (2.483) — inside the opening, not on the cab face
    RIV.headG.rotation.z = -0.04 + 0.03 * Math.sin(f * 0.4); RIV.headG.rotation.y = 0.15 * Math.sin(f * 0.23); // neck turn as he arrives (round-7)
    RIV.armL.grp.rotation.z = -0.4; RIV.armL.foreG.rotation.z = -0.2;
    RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85; // right forearm rests ON the sill (round-7)
    syncRod(red);
  } else if (f < 407) { // 3b RIVAL CLOSE-UP — LAUGHING lean-out: head bob + shoulder shake + pointing wag (all eased, looping envelope)
    red.group.position.x = -1.4; blue.group.position.x = 6.5; red.wheels.forEach(w => w.userData.spin(0.2)); syncRod(red); // blue loco stays off-frame (round-6d: any alongside position occludes the rival from a +x camera)
    camPos = V3([1.9, 2.85, -4.4], [1.0, 2.62, -3.75], segIO(f, 350, 380)); camLook = [-3.3, 2.45, 2.55]; // closer (round-7: rival head ~20% of frame height, was ~12%)
    ENG.grp.visible = false;
    const laugh = 0.55 + 0.45 * Math.sin(f * 0.052); // slow envelope so the laugh breathes
    RIV.grp.visible = true; RIV.grp.position.set(-3.45, 1.94 + 0.018 * Math.abs(Math.sin(f * 0.85)) * laugh, 2.477); RIV.grp.scale.setScalar(1.15); RIV.grp.rotation.y = Math.PI; // round-8: shoulders bottom (1.94 + 0.1*1.15 = 2.055) rests ON the new sill (window bottom 2.05); z inside the window hole (see 3a note)
    RIV.headG.rotation.z = -0.06 + 0.055 * Math.sin(f * 0.85) * laugh;
    RIV.headG.rotation.y = 0.1 * Math.sin(f * 0.42) * laugh; // neck turns as he laughs (round-7)
    RIV.headG.position.y = 0.44 + 0.028 * Math.abs(Math.sin(f * 0.85)) * laugh;
    RIV.armL.grp.rotation.z = -1.35 + 0.1 * Math.sin(f * 0.6) * laugh; // round-8: pointing arm reaches out at SILL height like the ref (was −2.15: the glove ball floated up beside his head — the "lever sticking out of his head")
    RIV.armL.foreG.rotation.z = -0.2 + 0.06 * Math.sin(f * 0.6 + 0.7) * laugh; // elbow works with the wag
    RIV.armR.grp.visible = false; // right arm stays inside the cab (round-6b: dangling glove read as a floating ball)
  } else { // beyond implemented shots: hold last composition (shots 4-13 per SPEC)
    red.group.position.x = -1.4; blue.group.position.x = 6.5; camPos = [1.0, 2.62, -3.75]; camLook = [-3.3, 2.45, 2.55];
    ENG.grp.visible = false; RIV.grp.visible = true; RIV.grp.position.set(-3.45, 1.94, 2.477); RIV.grp.scale.setScalar(1.15); RIV.grp.rotation.y = Math.PI; RIV.armR.grp.visible = false; syncRod(red);
  }
  camera.position.copy(typeof camPos[0] === 'number' ? new THREE.Vector3(...camPos) : camPos);
  camera.lookAt(typeof camLook[0] === 'number' ? new THREE.Vector3(...camLook) : camLook);
  if (ENG.grp.visible) billboard(ENG.grp);
  sun.target.position.set(camera.position.x * 0.3, 0, camera.position.z * 0.3); // shadow frustum follows the action, sun DIRECTION unchanged
}
window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.clear(); renderer.render(scene, camera); renderer.clearDepth(); renderer.render(oScene, oCam); };
window.renderFrame(0);
window.ready = true;
