// Sand Train — coded clone (Segment Zero reference, 61.7s, 720x1280, 30fps)
// ROUND 9 — METHOD CHANGE (Abid rejected round 8 at the method level):
// (1) the train now SEATS on the track — one datum (rail-head top) for the whole
//     scene: sleepers rest on the ballast, the rail stack (base/web/head) rests on
//     the sleepers, and every wheel's tread rests on the rail head with a flange
//     inside and a contact shadow at the touch point;
// (2) the characters are REAL 3D now — volumetric heads (face painted on a shell
//     hugging a white sphere, dark backing sphere for the ink rim), 3D torsos,
//     jointed 3D limbs, 3D caps. The engineer bends at a real spine joint for the
//     pour and holds a 3D cloth sack. No flat cards anywhere on the train.
// (3) the hills carry a detailed CGI grass/rock texture with slope-driven rock —
//     no flat olive slopes.
// ROUND 10 — face/head fixes on the round-9 rig + the reference-look pass: the pour
// head keeps its face (the spine bends, the head only tucks — ≈20° total), goggles
// sit on the cap's front band, the rival FITS his window (arch + trim read around
// him, centred face, hugging cap, a real pointing arm), grass is off the track bed,
// the hills wear a dense leaf-canopy skin (wall-to-wall forest, like the ref), and
// the loco paint is GLOSSY CGI metal. Seating, X-ray, captions, timing untouched.
// ROUND 11 — CHARACTER ONLY (Abid: full focus on the character; extract the exact
// motion + style and build the character separately, motion/toon/style SAME as the
// reference). Spec extracted from dense 30fps reference frames (QC.md round 11).
// Faces are now drawn in DISC SPACE through one shared spherical-projection painter
// (faceTexture) — the round-10 rival smear's root cause (a non-square shell patch +
// canvas-band drawing) is gone; the rival's face + tall flat-top cap are rebuilt to
// spec, the engineer's proportions are nudged to spec, the pour is RETIMED to the
// reference (a HELD pose, stream from f0 — no anticipation, no lean-in ramp), and
// the rival's laugh is retimed to a gentle ≈1 Hz bob with the grin held. Scene,
// trains, hills, captions, audio, cameras: exactly round 10.
// ROUND 12 — THE CHARACTER IS REPLACED by the best kit character (Abid: "sabhi
// kits me se dekho, jo sabse achha aur zyada motion wala character hai usko use
// karo, pehle proof frame do"). Survey verdict (QC.md round 12): the foziscribe-
// clips Character — real 3D ball head + bean body + stick limbs, ink hulls,
// 3-step toon ramp, canvas face decal, pose/face libraries, alive layer. It is
// R3F/Remotion, so it is RE-IMPLEMENTED faithfully in plain three.js in the
// character module below (design + rig + face system ported; engine unchanged).
// Driven by the round-11 motion spec; costumes unchanged. Everything else —
// scene, trains, hills, captions, audio, cameras — exactly round 11.
// ROUND 13 — three placement fixes on the kit character (Abid approved the kit
// direction from the round-12 proof): (1) the engineer's goggles move UP onto
// the cap's brown front band — the whole cap assembly rides high (dome rim
// ≈+0.55r, brim tucked at the band's base) so no dark band crosses the face and
// the calm half-lid eyes read below; (2) the mustard neckerchief is restored
// PROUD of the bean (round 12's ring + flap were buried inside the torso and
// never rendered visibly); (3) the rival's cap crown is rebuilt as a solid
// flat-top column on a skull-hugging slice — black reads clearly above his red
// band (round 12's offset shell dome read as a bald pale head). His face, the
// kit rig, scene, trains, hills, motion spec, captions: exactly round 12.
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
function woodTex(base = '#8f6a3e', dark = '#654628', light = '#ad8550', planks = 5) { // round-10: default palette warmed a touch (the ref's wood sits in warm sun)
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
  teal: new THREE.MeshStandardMaterial({ map: tealTex, roughness: 0.2, metalness: 0.6, envMapIntensity: 1.25 }), // round-10 GLOSS: the ref's paint is glossy CGI metal — a soft sky sheen rolling over curved panels, not matte
  tealDark: new THREE.MeshStandardMaterial({ map: navyTex, roughness: 0.28, metalness: 0.65, envMapIntensity: 1.15 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.95 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9973f, roughness: 0.3, metalness: 0.9 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xf2e3bb, roughness: 0.5, metalness: 0.12 }),
  sandTop: new THREE.MeshStandardMaterial({ color: 0xe8cf8f, roughness: 0.95 }),
  black: new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.35, metalness: 0.6, envMapIntensity: 1.1 }), // round-10 gloss
  steel: new THREE.MeshStandardMaterial({ color: 0xb9c1c9, roughness: 0.28, metalness: 0.92 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x646b73, roughness: 0.48, metalness: 0.85 }), // rail base/web — the bright head sits on top
  red: new THREE.MeshStandardMaterial({ map: redTex, roughness: 0.22, metalness: 0.55, envMapIntensity: 1.25 }), // round-10 GLOSS (see teal)
  redDark: new THREE.MeshStandardMaterial({ color: 0x6e1420, roughness: 0.32, metalness: 0.5, envMapIntensity: 1.1 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.9 }),
  woodDark: new THREE.MeshStandardMaterial({ map: woodTex('#5d4630', '#3f2d1a', '#77603e', 4), roughness: 0.95 }),
  woodRed: new THREE.MeshStandardMaterial({ map: woodTex('#9c4034', '#6e2a20', '#b85a48', 6), roughness: 0.85 }),
  roofBlue: new THREE.MeshStandardMaterial({ map: metalTex('#2c3e5d', '#182238', '#4a648f', [0.1, 0.5, 0.9]), roughness: 0.3, metalness: 0.5, envMapIntensity: 1.3 }), // round-10: the ref's cab roof mirrors the blue-purple sky — the glossiest panel on the loco
  copper: new THREE.MeshStandardMaterial({ map: copperTex(), roughness: 0.27, metalness: 0.9, emissive: 0xd96a16, emissiveIntensity: 0.22 }),
  pipeGlow: new THREE.MeshStandardMaterial({ color: 0xffe9a3, roughness: 0.3, emissive: 0xffc93c, emissiveIntensity: 1.6 }),
  domeXray: new THREE.MeshBasicMaterial({ color: 0xffd97a, transparent: true, opacity: 0.55, depthWrite: false }), // translucent glowing dome in X-ray (round-6b)
  xray: new THREE.MeshBasicMaterial({ color: 0x1273cc, transparent: true, opacity: 0.55, depthWrite: false }),
  xrayBody: new THREE.MeshBasicMaterial({ color: 0x0d6ad2, transparent: true, opacity: 0, depthWrite: false }), // round-7: body X-ray fades with k (was a hard material swap = pop); round-8: richer glass blue
  coal: new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.95 }),
};

// ROUND 9 SEATING DATUM — one number the whole scene agrees on: the top of the rail head.
// Ballast bed top = 0.01 · sleepers sit on it (top 0.14) · rail base/web/head stack on the
// sleepers (head top = RAIL_TOP) · every wheel's tread rests exactly on RAIL_TOP.
const RAIL_TOP = 0.305;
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
  // ROUND 9: a real rail stack, seated layer on layer (the old single pale bar floated above
  // the sleepers and crossed the wheels at mid-height — "train pahiye pe nahi hai").
  // Sleepers REST on the ballast (bottom 0.01 = bed top, top 0.14), dark and mostly buried.
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.13, 2.1), new THREE.MeshStandardMaterial({ map: woodTex('#40321f', '#291d0f', '#55452c', 3), roughness: 1 }), 150);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 150; i++) { m4.setPosition(-41 + i * 0.55, 0.075, z); sl.setMatrixAt(i, m4); }
  sl.receiveShadow = true; g.add(sl);
  for (const dz of [-0.72, 0.72]) { // base plate → web → head; the head's top face is RAIL_TOP
    const b = box(90, 0.03, 0.2, M.steelDark, 0, 0.155, z + dz, g); b.castShadow = false;
    const w = box(90, 0.08, 0.06, M.steelDark, 0, 0.21, z + dz, g); w.castShadow = false;
    const hd = box(90, 0.055, 0.13, M.steel, 0, RAIL_TOP - 0.0275, z + dz, g); hd.castShadow = false;
  }
  return g;
}
makeTrack(0); makeTrack(3.6);
{ // ROUND 8 grip detail: a dusting of spilled sand ON the rail heads under the blue drivers — the
  // sand system visibly reaches the rail. Subtle and static; wheel/rail contact geometry untouched (f0108 was PASS).
  const dustM = new THREE.MeshStandardMaterial({ color: 0xd9bd7f, roughness: 1 });
  for (const dz of [-0.72, 0.72]) { const d = box(3.8, 0.018, 0.13, dustM, -0.1, RAIL_TOP + 0.008, dz); d.castShadow = false; }
}
{ // BACKGROUND layer — hills are displaced GEOMETRY (round 8) with denser undulation.
  // ROUND 10 skin: a dense LEAF-CANOPY texture (varied leaf clusters, dark crevices,
  // sunlit dapples) multiplied by softened vertex tints — the reference hills are
  // wall-to-wall forest with no bare slope anywhere; round-9's strata/rock banding
  // read bare. Local space: +z runs UPHILL away from the track (near edge z=0), the
  // mesh is then rotated into place.
  // ROUND 10 — LEAF-CANOPY painter (shared by the hill skin and the tree canopies):
  // thousands of small leaf clusters in varied greens, deep shadow crevices between
  // them, yellow-green sunlit dapples on top. NOT uniform dots on a plane (the round-7
  // bokeh failure) and NOT bare banded slopes (the round-9 failure).
  const paintLeafCanopy = (g, S, clusters) => {
    for (let i = 0; i < clusters * 0.35; i++) { const x = srand() * S, y = srand() * S, r = 14 + srand() * 40; g.globalAlpha = 0.16 + srand() * 0.16; g.fillStyle = ['#223d16', '#1c3311', '#2a471b'][(srand() * 3) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, srand() * 3, 0, 7); g.fill(); } // deep crevice shade UNDER the clusters
    const mid = ['#3f6b26', '#4c782e', '#365e20', '#557f36', '#446f2a'], lit = ['#8fae4a', '#a9bd5e', '#7da33f', '#bcc668'];
    for (let i = 0; i < clusters; i++) { const x = srand() * S, y = srand() * S, r = 4 + srand() * 8; // one leaf cluster: dark base, mid body, sunlit top flecks
      g.globalAlpha = 0.5 + srand() * 0.3; g.fillStyle = '#2c4f1c'; g.beginPath(); g.ellipse(x, y + r * 0.3, r * 1.05, r * 0.8, 0, 0, 7); g.fill();
      g.globalAlpha = 0.55 + srand() * 0.35; g.fillStyle = mid[(srand() * mid.length) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.82, srand() * 3, 0, 7); g.fill();
      g.globalAlpha = 0.4 + srand() * 0.35; g.fillStyle = lit[(srand() * lit.length) | 0]; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.5, r * 0.36, 0, 0, 7); g.fill();
      if (srand() > 0.55) { g.globalAlpha = 0.35 + srand() * 0.3; g.fillStyle = lit[(srand() * lit.length) | 0]; g.beginPath(); g.ellipse(x + r * 0.3, y - r * 0.1, r * 0.3, r * 0.22, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < clusters * 1.6; i++) { const x = srand() * S, y = srand() * S, r = 1 + srand() * 2.4; g.globalAlpha = 0.25 + srand() * 0.3; g.fillStyle = srand() > 0.42 ? mid[(srand() * mid.length) | 0] : lit[(srand() * lit.length) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, srand() * 3, 0, 7); g.fill(); } // fine leaf speckle between clusters
    g.globalAlpha = 1;
  };
  const hillDetailTex = (() => { // round-10: dense leaf-canopy skin (see painter above); the strata bands and rock speckle are GONE
    const S = 1024, [cv, g] = cnv(S, S);
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#5d7a38'); gr.addColorStop(0.55, '#4f6d31'); gr.addColorStop(1, '#42602a');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    paintLeafCanopy(g, S, 3000);
    const t = toTex(cv, 1); t.repeat.set(48, 20); return t; // finer repeat: clusters land leaf-sized on the slope
  })();
  const ridgeNoise = (x, z) => Math.sin(x * 0.11 + z * 0.043) * 0.5 + Math.sin(x * 0.031 - z * 0.09) * 0.9 + Math.sin((x + z) * 0.021) * 1.3; // smooth deterministic swell
  const ridgeH = (x, z, seed = 0) => { const u = clamp01(z / 46); const base = 21 * Math.pow(u, 1.35) * (0.78 + 0.3 * Math.sin(x * 0.017 + seed)); return base + ridgeNoise(x + seed * 13.7, z) * (0.35 + 2.4 * u) + Math.sin(x * 0.33 + seed * 2.0) * Math.sin(z * 0.29 + seed) * 1.15 * u - 0.4; }; // round-9: mid-frequency undulation so slopes roll instead of sweeping smooth
  function makeRidge(seed, hScale = 1) {
    const Wd = 190, Dp = 50, geo = new THREE.PlaneGeometry(Wd, Dp, 150, 44); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, Dp / 2);
    const pos = geo.attributes.position, cols = [];
    const cGrass = new THREE.Color('#4d7031'), cGrass2 = new THREE.Color('#67853d'), cDry = new THREE.Color('#7f8747'), cRock = new THREE.Color('#776a5c'), cRockD = new THREE.Color('#554c42'), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = ridgeH(x, z, seed) * hScale; pos.setY(i, h);
      const n = 0.5 + 0.5 * Math.sin(x * 0.23 + z * 0.31 + seed * 3) * Math.sin(x * 0.061 - z * 0.17);
      tmp.copy(cGrass).lerp(cGrass2, n); if (h > 13 * hScale) tmp.lerp(cDry, clamp01((h / hScale - 13) / 9) * 0.3); // round-10: crest dryness halved — the ref forest stays green to the top
      const rockiness = Math.max(0, Math.sin(x * 0.145 - z * 0.21 + seed) + Math.sin(x * 0.052 + z * 0.083) - 1.25); // patchy exposed rock
      if (rockiness > 0) tmp.lerp(rockiness > 0.45 ? cRockD : cRock, Math.min(0.45, rockiness * 0.9)); // round-10: rock only TINTS now — under the dense leaf skin it reads as shadowed stone among trees, never a bare band (ref: wall-to-wall forest)
      const slope = Math.min(1, (Math.abs(ridgeH(x + 1.5, z, seed) - ridgeH(x - 1.5, z, seed)) + Math.abs(ridgeH(x, Math.min(z + 1.5, 49), seed) - ridgeH(x, Math.max(z - 1.5, 0), seed))) / 3);
      if (slope > 0.42) tmp.lerp(slope > 0.75 ? cRockD : cRock, Math.min(0.3, (slope - 0.42) * 0.9)); // round-10: steep-face rock capped at a tint (round-9's 0.8 left bare strata bands)
      tmp.multiplyScalar(0.82 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.53 + z * 0.77))); // fine value grain — no flat fills
      cols.push(tmp.r, tmp.g, tmp.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: hillDetailTex, vertexColors: true, roughness: 1, envMapIntensity: 0.35 })); // low env so the SUN shapes the slopes (IBL was flattening them)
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
  const leafTexC = textTex(512, 512, (g) => { g.fillStyle = '#466e2a'; g.fillRect(0, 0, 512, 512); paintLeafCanopy(g, 512, 1500); }); // round-10: canopies wear the SAME leaf-cluster skin as the hills (was wood-grain streaks)
  leafTexC.wrapS = leafTexC.wrapT = THREE.RepeatWrapping;
  const canopyGeo = new THREE.IcosahedronGeometry(1.55, 1);
  { const cp = canopyGeo.attributes.position; for (let i = 0; i < cp.count; i++) { const j = 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 78.233)); cp.setXYZ(i, cp.getX(i) * j, cp.getY(i) * j * 0.92, cp.getZ(i) * j); } canopyGeo.computeVertexNormals(); } // round-10: fuller, rounder crowns (less squashed, gentler jitter)
  const leafD = new THREE.MeshStandardMaterial({ map: leafTexC, roughness: 1 }); // per-instance greens via setColorAt
  const NT = 64, NS = 54; // round-9: more trees standing ON the slopes
  const trees = new THREE.InstancedMesh(canopyGeo, leafD, NT + NS);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.15, 2.3, 6), M.woodDark, NT + NS);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  const treePal = ['#2f5c20', '#3d6b28', '#274d1a', '#466e2c', '#38542a', '#527a38'], _tc = new THREE.Color();
  const putTree = (idx, x, yBase, z, sc) => { const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3.1, 0));
    pv.set(x, yBase + 1.15 * sc, z); sv.set(sc, sc, sc); m4.compose(pv, qq, sv); trunks.setMatrixAt(idx, m4);
    pv.y = yBase + (2.3 + 1.15) * sc; sv.set(sc * (1.0 + srand() * 0.35), sc * 1.0, sc * (1.0 + srand() * 0.35)); m4.compose(pv, qq, sv); trees.setMatrixAt(idx, m4); // round-10: fuller crowns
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
    for (let i = 0; i < 130; i++) { const side = i % 2 ? 1 : -1; const x = -30 + srand() * 60, z = side < 0 ? -(4.35 + srand() * 2.4) : 7.95 + srand() * 2.4, sc = 0.7 + srand() * 0.9; // round-10: tufts OFF the track bed entirely — the ballast strip spans z −3.95..7.55 and both bands now sit on the grass beyond it (the old far band poked up between the red loco's wheels at t=12.0)
      pv.set(x, 0.33, z); sv.set(sc, sc, sc); const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3 + extra, 0)); m4.compose(pv, qq, sv); tufts.setMatrixAt(i, m4); } }
  // ROUND 8 plants: low bushes — clustered displaced blobs in varied greens (geometry, not dots)
  const bushGeo = new THREE.IcosahedronGeometry(0.5, 1);
  { const bp = bushGeo.attributes.position; for (let i = 0; i < bp.count; i++) { const j = 0.8 + 0.32 * (0.5 + 0.5 * Math.sin(i * 39.7) * Math.sin(i * 11.3)); bp.setXYZ(i, bp.getX(i) * j, bp.getY(i) * j * 0.72, bp.getZ(i) * j); } bushGeo.computeVertexNormals(); }
  const bushes = new THREE.InstancedMesh(bushGeo, leafD, 150);
  for (let i = 0; i < 150; i++) { const kind = i < 110 ? i % 3 : 2; let x, y, z; // round-9: the extra 40 bushes all go ON the slopes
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
  const rocks = new THREE.InstancedMesh(rockGeo, rockM, 52);
  for (let i = 0; i < 52; i++) { let x, y, z, sc; // round-9: slope share up (32 of 52 sit on the hillsides)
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
function makeWheel(r, colorM, spokeHex = 0x2e7ea6, flip = false) { // ROUND 9: the tread's outer
  // radius is EXACTLY r (ring 0.92r + tube 0.08r), so a wheel centred at RAIL_TOP + r rests its
  // tread on the rail head — no sink, no float. A flange disc on the inner face dips just below
  // the head top beside the rail, the way a real wheel is kept on the track. All rotating parts
  // live in a spinner group; `flip` mirrors the wheel for the far side of the track (flange and
  // crank pin facing outward) and corrects the spin direction.
  const g = new THREE.Group(); if (flip) g.rotation.y = Math.PI;
  const spinner = new THREE.Group(); g.add(spinner);
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.08, 10, 36), M.steel); spinner.add(tyre);
  const flange = cyl(r * 1.04, r * 1.04, 0.03, M.steel, 0, 0, -0.055, spinner); flange.rotation.x = Math.PI / 2; flange.castShadow = false;
  const inner = cyl(r * 0.5, r * 0.5, 0.05, new THREE.MeshStandardMaterial({ color: 0x14222e, roughness: 0.9 }), 0, 0, -0.03, spinner); inner.rotation.x = Math.PI / 2; inner.castShadow = false;
  const spokeM = new THREE.MeshStandardMaterial({ color: new THREE.Color(spokeHex).offsetHSL(0, -0.02, 0.07), roughness: 0.35, metalness: 0.55 });
  for (let i = 0; i < 12; i++) { const s = box(r * 0.07, r * 1.7, 0.07, spokeM, 0, 0, 0.01, spinner); s.rotation.z = i * Math.PI / 12; }
  const cw = cyl(r * 0.52, r * 0.52, 0.06, spokeM, 0, 0, 0.015, spinner, 20); cw.rotation.x = Math.PI / 2; cw.position.y = -r * 0.3;
  const hub = cyl(r * 0.17, r * 0.17, 0.15, spokeM, 0, 0, 0, spinner); hub.rotation.x = Math.PI / 2;
  const pin = cyl(r * 0.08, r * 0.08, 0.2, M.steel, r * 0.55, 0, 0.06, spinner); pin.rotation.x = Math.PI / 2;
  g.userData.spinner = spinner; g.userData.pinR = r * 0.55;
  g.userData.spin = (a) => { spinner.rotation.z = a * (flip ? -1 : 1); };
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
  // ROUND 9 SEATING: the wheels sit in group space with their treads on RAIL_TOP; everything
  // the wheels CARRY lives in a body subgroup lifted so the frame/boiler rest on the axles
  // instead of sinking through them. The body↔wheel relationship the earlier rounds tuned is
  // preserved — what changed is that the whole machine now stands ON the rail, not in it.
  const body = new THREE.Group(); body.position.y = 0.32; g.add(body); parts.body = body;
  const frame = box(6.4, 0.24, 1.9, o.main, 0.1, 1.15, 0, body); parts.bodyMats.push(frame); // running board at the boiler's bottom edge, body colour like the reference (round-6b: was black at 0.86, cut the wheel's middle)
  const boiler = cyl(0.86, 0.86, 3.9, o.main, 1.15, 1.98, 0, body); boiler.rotation.z = Math.PI / 2; parts.bodyMats.push(boiler); parts.boiler = boiler;
  const smoke = cyl(0.87, 0.87, 1.0, o.dark, 2.95, 1.98, 0, body); smoke.rotation.z = Math.PI / 2; parts.bodyMats.push(smoke);
  const face = cyl(0.8, 0.8, 0.1, o.dark, 3.48, 1.98, 0, body); face.rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.875, 0.028, 8, 32), M.gold); band.rotation.y = Math.PI / 2; band.position.set(-0.4 + i * 1.05, 1.98, 0); body.add(band); }
  const rail = cyl(0.022, 0.022, 3.8, M.gold, 1.1, 2.35, 0.9, body); rail.rotation.z = Math.PI / 2;
  const stack = cyl(0.17, 0.24, 0.85, M.black, 2.95, 3.15, 0, body); cyl(0.3, 0.22, 0.22, M.black, 2.95, 3.62, 0, body);
  const steamDome = cyl(0.35, 0.39, 0.44, o.main, 0.15, 2.93, 0, body); parts.bodyMats.push(steamDome);
  const sdBand = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.035, 8, 24), M.gold); sdBand.rotation.x = Math.PI / 2; sdBand.position.set(0.15, 2.79, 0); body.add(sdBand);
  const sandDome = cyl(0.44, 0.48, 0.62, M.cream, 1.25, 2.95, 0, body); parts.sandDome = sandDome;
  const sdRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 26), M.gold); sdRim.rotation.x = Math.PI / 2; sdRim.position.set(1.25, 3.27, 0); body.add(sdRim);
  const sdBase = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.045, 8, 26), M.brass); sdBase.rotation.x = Math.PI / 2; sdBase.position.set(1.25, 2.68, 0); body.add(sdBase);
  const sandTop = cyl(0.4, 0.4, 0.07, M.sandTop, 1.25, 3.28, 0, body); parts.sandTop = sandTop;
  const bellG = new THREE.Group(); bellG.position.set(2.15, 2.6, 0.55); body.add(bellG);
  box(0.06, 0.6, 0.06, M.gold, -0.22, 0.2, 0, bellG); box(0.06, 0.6, 0.06, M.gold, 0.22, 0.2, 0, bellG); box(0.55, 0.06, 0.06, M.gold, 0, 0.5, 0, bellG);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.3, 0.42, 18, 1, true), M.gold); bell.position.y = 0.05; bell.castShadow = true; bellG.add(bell);
  cyl(0.1, 0.1, 0.08, M.gold, 0, 0.3, 0, bellG);
  const cab = box(1.9, 2.15, 1.95, o.main, -1.95, 1.95, 0, body); parts.bodyMats.push(cab); parts.cab = cab; inkEdges(cab, 0.3);
  { const rg = new THREE.CylinderGeometry(1.05, 1.05, 2.2, 14, 1, false, 0, Math.PI); rg.scale(0.28, 1, 1); // shallow barrel curve
    const roof = new THREE.Mesh(rg, M.roofBlue); roof.rotation.z = Math.PI / 2; roof.position.set(-1.95, 3.02, 0); roof.castShadow = true; body.add(roof); } // curved cab roof (round-6b: was a flat slab)
  // cab panel mouldings (red loco reads panelled in the ref)
  for (const px of [-2.55, -1.35]) { const pm = box(1.05, 0.78, 0.03, o.panel, px, 1.28, (o.winZ > 0 ? 1 : -1) * 0.99, body); pm.castShadow = false; } // round-8: mouldings moved fully BELOW the window hole (span y 0.89–1.67 vs hole bottom 1.795) — at the old y they blocked the hole's lower corners and read as the dark slab under the rival's face
  // ROUND 8: the window is a REAL OPENING — cab-side wall panel with an arched HOLE punched in it,
  // a near-black interior plate behind the hole, and a gold trim RING. A character standing in the
  // hole is occluded by the wall outside the arch → he reads as INSIDE the cab leaning out, not as
  // a card pasted onto a solid box (the round-7 t=12.0 failure).
  const holeCx = o.winZ > 0 ? 0.15 : -0.15; // shape-local x of the hole centre (panel is Y-flipped on −z faces, which mirrors x back)
  const wallShape = new THREE.Shape(); wallShape.moveTo(-0.95, -1.075); wallShape.lineTo(0.95, -1.075); wallShape.lineTo(0.95, 1.075); wallShape.lineTo(-0.95, 1.075); wallShape.closePath();
  wallShape.holes.push(archPathAt(holeCx, 0.47, 1.0, 1.25));
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(wallShape, 20), o.main); wall.position.set(-1.95, 1.95, o.winZ); if (o.winZ < 0) wall.rotation.y = Math.PI; wall.receiveShadow = true; body.add(wall); parts.win = wall;
  const interior = archWindow(1.34, 1.6, cabInteriorM); interior.position.set(-1.8, 2.42, o.winZ * 0.99); if (o.winZ < 0) interior.rotation.y = Math.PI; body.add(interior);
  const trimShape = archShapeAt(holeCx, 0.47, 1.18, 1.43); trimShape.holes.push(archPathAt(holeCx, 0.47, 1.0, 1.25));
  const winTrim = new THREE.Mesh(new THREE.ShapeGeometry(trimShape, 20), M.gold); winTrim.position.set(-1.95, 1.95, o.winZ * 1.006); if (o.winZ < 0) winTrim.rotation.y = Math.PI; body.add(winTrim);
  const sill = box(1.26, 0.07, 0.12, o.dark, -1.8, 1.78, o.winZ * 1.01, body); sill.castShadow = false; // sill ledge the rival's shoulders rest behind
  if (o.label) { const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.9), new THREE.MeshBasicMaterial({ map: textTex(144, 196, (c) => { c.clearRect(0, 0, 144, 196); c.fillStyle = '#e8a91c'; c.font = 'bold 150px Georgia,serif'; c.textAlign = 'center'; c.fillText(o.label, 72, 158); }), transparent: true })); lab.position.set(-1.82, 1.36, o.winZ * 1.045); if (o.winZ < 0) lab.rotation.y = Math.PI; body.add(lab); parts.label = lab; } // round-8: gold "1" back UNDER the window like the ref (round-7's left-panel spot fell out of the 3b frame / behind the moulding) — z pushed proud of the panel mouldings so it cannot be occluded
  const cow = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.7, 3, 1), new THREE.MeshStandardMaterial({ map: redTex, roughness: 0.35, metalness: 0.4, envMapIntensity: 1.15 })); // round-10 gloss cow.rotation.x = Math.PI / 2; cow.rotation.y = Math.PI; cow.scale.set(1, 0.75, 1); cow.position.set(3.6, 0.62, 0); cow.castShadow = true; body.add(cow);
  const cylBlock = cyl(0.34, 0.34, 2.0, o.main, 2.9, 0.62, 0, body); cylBlock.rotation.x = Math.PI / 2; parts.bodyMats.push(cylBlock);
  // ROUND 9: wheels CENTRED on the rails (z ±0.72, was ±0.82 — they rode beside the rails),
  // axles at RAIL_TOP + r so the tread rests on the head; far-side wheels flipped (flange in).
  const wPos = [[1.0, 0.8, RAIL_TOP + 0.8], [-1.35, 0.66, RAIL_TOP + 0.66], [2.95, 0.4, RAIL_TOP + 0.4]];
  for (const [wx, wr, wy] of wPos) for (const wz of [-0.72, 0.72]) { const w = makeWheel(wr, o.wheel, o.spoke, wz < 0); w.position.set(wx, wy, wz); g.add(w); parts.wheels.push(w);
    const cb = contactShadow(g, wr * 1.5, 0.36, wx, wz, 0.5); cb.position.y = RAIL_TOP + 0.007; } // dark touch patch where the tread meets the head
  const rod = box(2.6, 0.09, 0.06, M.steel, 0.35, 0.6, (o.winZ > 0 ? 1 : -1) * 0.86, g); parts.rod = rod; parts.rodZ = (o.winZ > 0 ? 1 : -1) * 0.86; // rod on the display side (red's is −z, facing the shot-3 camera — was fixed +z, i.e. on red's far side)
  const pipeMat = o.pipeMat || M.copper;
  // pipes live in the BODY group (their tops bolt to the lifted dome) but their feet must still
  // land at the rail — so the lower points are stretched down in body space: the mouths end at
  // body-local 0.02 = world 0.34, just above the rail head, exactly where they always landed.
  const p1 = pipeRun([[1.32, 2.78, 0.42], [1.58, 2.15, 0.8], [1.58, 1.35, 0.87], [1.66, 0.42, 0.85], [1.8, 0.02, 0.8]], pipeMat, 0.032); body.add(p1);
  const p2 = pipeRun([[1.08, 2.78, 0.42], [0.55, 2.0, 0.84], [-0.35, 1.3, 0.87], [-0.95, 0.42, 0.85], [-0.8, 0.02, 0.8]], pipeMat, 0.028); body.add(p2);
  parts.pipes = [p1, p2]; parts.pipeMat = pipeMat;
  // ROUND 8 X-ray overlay: BOLD cream pipe tubes (r 0.085/0.075 vs the copper 0.032) on the same
  // paths — in the ref X-ray the fat glowing pipe IS the hero element; the thin copper swap was unreadable.
  const px1 = pipeRun([[1.32, 2.78, 0.42], [1.58, 2.15, 0.8], [1.58, 1.35, 0.87], [1.66, 0.42, 0.85], [1.8, 0.02, 0.8]], M.pipeGlow, 0.085); px1.castShadow = false; px1.visible = false; body.add(px1);
  const px2 = pipeRun([[1.08, 2.78, 0.42], [0.55, 2.0, 0.84], [-0.35, 1.3, 0.87], [-0.95, 0.42, 0.85], [-0.8, 0.02, 0.8]], M.pipeGlow, 0.075); px2.castShadow = false; px2.visible = false; body.add(px2);
  parts.pipesXray = [px1, px2];
  parts.nodes = []; parts.halos = [];
  const haloTex = blobTex('rgba(255,190,80,0.85)', 'rgba(255,150,30,0)');
  for (const [nx, ny, nz] of [[1.59, 1.5, 0.88], [1.60, 1.05, 0.88], [1.64, 0.62, 0.87], [-0.30, 1.15, 0.88], [-0.80, 0.66, 0.87]]) {
    const nd = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), M.pipeGlow.clone()); nd.material.color.set(0xffc46a); nd.material.emissive.set(0xff9a1e); nd.position.set(nx, ny, nz); body.add(nd); parts.nodes.push(nd);
    const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); hs.position.set(nx, ny, nz + 0.06); hs.scale.set(0.42, 0.42, 1); body.add(hs); parts.halos.push(hs);
  }
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 4.9, 14, 4), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, wireframe: true, transparent: true, opacity: 0.35 }));
  wire.rotation.z = Math.PI / 2; wire.position.set(1.15, 1.98, 0); wire.visible = false; body.add(wire); parts.wire = wire;
  const inner = new THREE.Group();
  const core = cyl(0.42, 0.42, 3.4, M.xray, 1.15, 1.98, 0, inner); core.rotation.z = Math.PI / 2; core.castShadow = false;
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 28), new THREE.MeshBasicMaterial({ color: 0x35b6ff, transparent: true, opacity: 0.4 })); ring.rotation.y = Math.PI / 2; ring.position.set(0.1 + i * 0.75, 1.98, 0); inner.add(ring); }
  const firebox = box(0.8, 0.9, 0.9, new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: 0.5 }), 3.0, 1.9, 0, inner); firebox.castShadow = false;
  const scan = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 32), new THREE.MeshBasicMaterial({ color: 0xaef, transparent: true, opacity: 0 }));
  scan.rotation.y = Math.PI / 2; scan.position.set(0, 1.98, 0); inner.add(scan); parts.scan = scan;
  inner.visible = false; body.add(inner); parts.xrayInner = inner;
  contactShadow(g, 7.6, 3.4, 0.2, 0, 0.42); // grounded contact shadow under the loco
  g.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial) parts.xrayMats.push(m); });
  parts.xrayMats = parts.xrayMats.filter(m => !parts.nodes.includes(m) && !parts.pipes.includes(m) && !parts.pipesXray.includes(m)); // round-8: the bold X-ray pipe overlay must NOT be material-swapped away
  return parts;
}
// coupling rod MUST stay pinned through the driver + mid wheel crank pins (round-7 contact rule):
// rod centre/length/angle are solved from the pins' RENDERED positions every frame it is called.
function syncRod(P) { // rod rides on the crank pins of the two coupled wheels on the loco's
  // DISPLAY side (blue: +z, red: −z) — pin positions come from the wheels' spinner angles.
  const idx = P.rodZ > 0 ? [1, 3] : [0, 2], a = P.wheels[idx[0]], b = P.wheels[idx[1]]; if (!a || !b || !P.rod) return;
  const pinW = (w) => { const th = w.userData.spinner.rotation.z; return [w.position.x + Math.cos(th) * w.userData.pinR, w.position.y + Math.sin(th) * w.userData.pinR]; };
  const pa = pinW(a), pb = pinW(b);
  P.rod.position.set((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, P.rodZ);
  const dx = pb[0] - pa[0], dy = pb[1] - pa[1]; P.rod.rotation.z = Math.atan2(dy, dx); P.rod.scale.x = Math.hypot(dx, dy) / 2.6; }
const blue = makeLoco({ main: M.teal, dark: M.tealDark, panel: M.tealDark, wheel: M.teal, spoke: 0x2e7ea6, winZ: 0.99, pipeMat: M.copper });
const red = makeLoco({ main: M.red, dark: M.black, panel: M.redDark, wheel: M.red, spoke: 0xc03028, label: '1', pipeMat: M.copper, winZ: -0.99 });
red.group.position.set(-17, -0.043, 3.6); red.group.scale.setScalar(1.14); // round-9: the 1.14 scale would lift red's wheel bottoms 0.043 off the rail head (its local datum scales with it) — the group drops by exactly that so red's treads rest on RAIL_TOP too
{ // red tender with coal heap
  const t = new THREE.Group(); t.position.set(-5.6, 0, 0); red.group.add(t);
  const tb = box(3.4, 1.5, 1.95, M.red, 0, 1.45, 0, t); inkEdges(tb, 0.3);
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 + srand() * 0.16, 0), M.coal); c.position.set(-1.4 + srand() * 2.8, 2.25 + srand() * 0.22, -0.7 + srand() * 1.4); c.castShadow = true; t.add(c); }
  for (const [wx, wz] of [[-1.1, -0.72], [1.1, -0.72], [-1.1, 0.72], [1.1, 0.72]]) { const w = makeWheel(0.42, M.red, 0xa8232a, wz < 0); w.position.set(wx, RAIL_TOP + 0.42, wz); t.add(w); const cb = contactShadow(t, 0.63, 0.36, wx, wz, 0.5); cb.position.y = RAIL_TOP + 0.007; }
}
const cars = new THREE.Group(); scene.add(cars);
for (let i = 0; i < 3; i++) {
  const car = new THREE.Group(); car.position.set(-7.6 - i * 4.6, 0, 0); cars.add(car);
  const b = box(4.2, 2.0, 2.0, new THREE.MeshStandardMaterial({ map: woodTex('#9c5a30', '#6e3d1c', '#bd7c44', 6), roughness: 0.85 }), 0, 1.75, 0, car); inkEdges(b, 0.3);
  box(4.4, 0.14, 2.2, M.black, 0, 2.85, 0, car);
  for (const [wx, wz] of [[-1.4, -0.72], [1.4, -0.72], [-1.4, 0.72], [1.4, 0.72]]) { const w = makeWheel(0.42, M.black, 0x23242a, wz < 0); w.position.set(wx, RAIL_TOP + 0.42, wz); car.add(w); const cb = contactShadow(car, 0.63, 0.36, wx, wz, 0.5); cb.position.y = RAIL_TOP + 0.007; }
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
domeGlow.position.set(1.25, 3.74, 0.58); domeGlow.scale.set(1.15, 0.8, 1); scene.add(domeGlow); // round-9: lifted with the dome

const domeLight = new THREE.PointLight(0xffc36a, 0, 6); domeLight.position.set(1.25, 3.92, 0.6); scene.add(domeLight);
const smokeTexC = blobTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0)');
const smokes = [];
for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); smokes.push(s); }
const domePuff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, color: 0xf3e2b8, transparent: true, opacity: 0, depthWrite: false })); // round-8: sand-dust puff where the stream lands (the ref shows a pale dust burst at the dome mouth)
domePuff.position.set(1.25, 3.80, 0.3); scene.add(domePuff); // round-9: at the lifted dome mouth
// ROUND 8: dust motes DELETED — the additive points hanging in the air were the floating
// glowing dots that made every frame read as a blurred painting (Abid's verdict).

// ---- CHARACTERS — ROUND 12: THE FOZISCRIBE KIT CHARACTER, PORTED (Abid's order:
// "sabhi kits me se dekho — jo sabse achha aur zyada motion wala character hai usko
// use karo, pehle proof frame do"). The kit survey (QC.md round 12) picked the
// foziscribe-clips Character (lab copy: foziscribe-lab/unpacked/engine/src/kit/):
// a REAL 3D toon person — ball head + capsule BEAN body + capsule stick limbs,
// inverted-hull ink on every part, a 3-step toon light ramp, and a canvas FACE
// DECAL wrapped on a shell over the head's front, driven by a pose library, a
// face library (faces SWAP through a blink; an idle blink every ~3.3 s so a held
// face is never a photo) and an "alive" layer (breathing, sway, micro-motion).
// rick-clips' Character3D (and its inkbeat twin) is the same family but adult-
// proportioned, painted and heavier; the riccky7 rig is a textured cut-out CARD
// rig and the Stick3D cast is PNG sprites — flat pasted images, exactly what
// Abid rejected in rounds 8–11. ROUTE: the kit is R3F/Remotion and cannot run
// in this plain three.js renderFrame engine, so its DESIGN + rig structure +
// face system are re-implemented faithfully in plain three.js below — same
// proportions chain, same decal geometry, same painter idiom, same blink rules.
// The rig keeps this file's existing interface (grp / spine / headG / armL /
// armR / legL / legR / faceMat / sack + aimArm) and the round-11 landmarks
// (feet at grp-local 0, shoulders at spine-local (±0.30, 0.52), head centre at
// grp 1.74), so ALL shot choreography, cameras and the round-11 motion retime
// (held pour from f0, rival's held grin + gentle bob) carry over untouched.
// Costumes stay ours — engineer cap+goggles / neckerchief / pinstripe, rival
// tall cap / red uniform — rebuilt in the kit's toon+ink language.
function partTex(w, h, draw) { return textTex(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); }); }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; }
// ---- the kit's material system (toon.ts + shapes.tsx, ported) ----
const KIT_INK = 0x1d1a24; // the kit's ink (theme.ts INK '#1d1a24')
let _toonGrad = null;
function toonGradient() { // three-step light ramp gives the flat cartoon look
  if (_toonGrad) return _toonGrad;
  const data = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
  _toonGrad = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  _toonGrad.minFilter = THREE.NearestFilter; _toonGrad.magFilter = THREE.NearestFilter; _toonGrad.needsUpdate = true;
  return _toonGrad;
}
function toonMat(opts) { return new THREE.MeshToonMaterial({ gradientMap: toonGradient(), ...opts }); }
const skinM = toonMat({ color: 0xf4f1ea }); // the kit's SKIN.white
const inkM = toonMat({ color: 0x23202b }); // dark stick-limb tone, kit finish
const kitInkMat = new THREE.MeshBasicMaterial({ color: KIT_INK, side: THREE.BackSide });
// the kit's Inked: the shape, plus a slightly bigger back-face copy in solid ink.
// Fill casts the shadow; the hull never does. Returns the wrapping group.
function inked(geo, mat, ink, parent, x = 0, y = 0, z = 0) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); if (parent) parent.add(grp);
  const fill = new THREE.Mesh(geo, mat); fill.castShadow = true; grp.add(fill);
  if (ink > 0) { geo.computeBoundingSphere(); const r = geo.boundingSphere.radius, k = 1 + ink / Math.max(r, 0.05);
    const hull = new THREE.Mesh(geo, kitInkMat); hull.scale.setScalar(k); grp.add(hull); }
  return grp;
}
// ---- the kit's FACE system (Face.tsx, ported): a face is drawn in 2D on a
// 512 canvas and wrapped onto the front of the head like a sticker. Faces SWAP
// (never morph) through a blink. Extensions for our cast, in the same idiom:
// eyes 'sly', brows 'sly', mouth 'grinTeeth', and the handlebar moustache — the
// features the round-11 spec measured on the rival, which the kit has no
// stock version of.
function drawKitFace(g, e, blink) {
  const S = 512;
  g.clearRect(0, 0, S, S);
  g.strokeStyle = '#1d1a24'; g.fillStyle = '#1d1a24'; g.lineCap = 'round'; g.lineJoin = 'round';
  const [lx, ly] = e.look ?? [0, 0];
  const eyeY = 230, eyeX = [176, 336];
  const eyes = blink >= 1 ? 'closed' : blink > 0 ? 'half' : e.eyes;
  eyeX.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
    g.lineWidth = 14; g.beginPath();
    switch (eyes) {
      case 'open': case 'side':
        g.ellipse(x + lx * 12, eyeY + ly * 10, 26, 34, 0, 0, Math.PI * 2); g.fill(); break;
      case 'wide':
        g.fillStyle = '#ffffff'; g.ellipse(x, eyeY, 44, 52, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#1d1a24'; g.beginPath(); g.arc(x + lx * 14, eyeY + ly * 14, 13, 0, Math.PI * 2); g.fill(); break;
      case 'happy':
        g.arc(x, eyeY + 14, 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break;
      case 'half':
        g.ellipse(x, eyeY + 10, 28, 16, 0, 0, Math.PI); g.fill();
        g.beginPath(); g.moveTo(x - 34, eyeY + 8); g.lineTo(x + 34, eyeY + 8); g.stroke(); break;
      case 'closed':
        g.arc(x, eyeY - 6, 30, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); break;
      case 'angry':
        g.moveTo(x - 30, eyeY - 16 + (side < 0 ? -10 : 10)); g.lineTo(x + 30, eyeY - 16 + (side < 0 ? 10 : -10));
        g.lineTo(x + 18 * side, eyeY + 26); g.lineTo(x - 18 * side, eyeY + 26); g.closePath(); g.fill(); break;
      case 'sad':
        g.ellipse(x, eyeY + 8, 24, 28, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 8, eyeY - 2, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d1a24'; break;
      case 'dizzy': {
        g.lineWidth = 9;
        for (let a = 0; a < Math.PI * 5; a += 0.15) { const r = 3 + a * 2.6, px = x + Math.cos(a * side) * r, py = eyeY + Math.sin(a * side) * r; if (a === 0) g.moveTo(px, py); else g.lineTo(px, py); }
        g.stroke(); break; }
      case 'star': {
        g.fillStyle = '#f4c430';
        for (let k = 0; k < 10; k++) { const r = k % 2 === 0 ? 46 : 20, a = -Math.PI / 2 + (k * Math.PI) / 5, px = x + Math.cos(a) * r, py = eyeY + Math.sin(a) * r; if (k === 0) g.moveTo(px, py); else g.lineTo(px, py); }
        g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#1d1a24'; break; }
      case 'x':
        g.moveTo(x - 26, eyeY - 26); g.lineTo(x + 26, eyeY + 26); g.moveTo(x + 26, eyeY - 26); g.lineTo(x - 26, eyeY + 26); g.stroke(); break;
      case 'sly': // rival: lid line slanting down toward the nose, half-disc pupil under it, gaze from look
        g.moveTo(x - 34, eyeY + (side < 0 ? -8 : 6)); g.lineTo(x + 34, eyeY + (side < 0 ? 6 : -8)); g.stroke();
        g.beginPath(); g.ellipse(x + lx * 10, eyeY + 13, 24, 15, 0, 0, Math.PI); g.fill(); break;
    }
    const b = e.brows ?? 'flat';
    if (b === 'sly') { // asymmetric scheming slashes (round-11 spec): viewer-left descends toward the centre, viewer-right raised
      g.lineWidth = 15; g.beginPath();
      if (side < 0) { g.moveTo(x - 42, eyeY - 84); g.lineTo(x + 38, eyeY - 64); } else { g.moveTo(x - 38, eyeY - 70); g.lineTo(x + 42, eyeY - 92); }
      g.stroke();
    } else if (b !== 'none') {
      g.lineWidth = 13; g.beginPath();
      const by = eyeY - 70;
      const tilt = b === 'down' ? 16 : b === 'worried' ? -16 : 0;
      const lift = b === 'up' ? -16 : b === 'raised1' && i === 1 ? -22 : 0;
      g.moveTo(x - 32, by + lift - tilt * side * -1); g.lineTo(x + 32, by + lift + tilt * side * -1); g.stroke();
    }
  });
  const mx = 256, my = 360;
  g.lineWidth = 14; g.beginPath();
  switch (e.mouth) {
    case 'smile': g.arc(mx, my - 30, 50, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); break;
    case 'grin':
      g.moveTo(mx - 62, my - 10); g.quadraticCurveTo(mx, my + 80, mx + 62, my - 10); g.closePath(); g.fill();
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 22, 26, 12, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d1a24'; break;
    case 'o': g.ellipse(mx, my + 6, 22, 30, 0, 0, Math.PI * 2); g.fill(); break;
    case 'flat': g.moveTo(mx - 40, my); g.lineTo(mx + 40, my); g.stroke(); break;
    case 'small': g.arc(mx, my - 18, 24, Math.PI * 0.25, Math.PI * 0.75); g.stroke(); break;
    case 'frown': g.arc(mx, my + 40, 44, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); break;
    case 'wavy':
      g.moveTo(mx - 50, my);
      for (let k = 1; k <= 4; k++) g.quadraticCurveTo(mx - 50 + k * 25 - 12.5, my + (k % 2 ? -14 : 14), mx - 50 + k * 25, my);
      g.stroke(); break;
    case 'smirk': g.moveTo(mx - 36, my + 6); g.quadraticCurveTo(mx + 10, my + 14, mx + 44, my - 16); g.stroke(); break;
    case 'shout':
      g.ellipse(mx, my + 14, 46, 44, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 38, 26, 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d1a24'; break;
    case 'teeth':
      g.fillStyle = '#ffffff'; g.rect(mx - 50, my - 16, 100, 34); g.fill(); g.stroke();
      g.beginPath(); g.lineWidth = 6; g.moveTo(mx - 50, my + 1); g.lineTo(mx + 50, my + 1); g.stroke(); g.fillStyle = '#1d1a24'; break;
    case 'grinTeeth': { // the rival's open grin (round-11 spec): dark-red interior, white teeth band across the top, tongue hint
      g.fillStyle = '#8e1f24'; g.beginPath();
      g.moveTo(mx - 88, my - 4); g.quadraticCurveTo(mx, my + 80, mx + 88, my - 4); g.quadraticCurveTo(mx, my + 32, mx - 88, my - 4); g.closePath(); g.fill();
      g.lineWidth = 9; g.strokeStyle = '#1d1a24'; g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath();
      g.moveTo(mx - 79, my - 2); g.quadraticCurveTo(mx, my + 27, mx + 79, my - 2); g.quadraticCurveTo(mx, my + 13, mx - 79, my - 2); g.closePath(); g.fill();
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 36, 26, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1d1a24'; g.strokeStyle = '#1d1a24'; break; }
  }
  if (e.moustache) { // the handlebar (round-11 spec): the face's dominant feature, tips curling up at the edges
    g.fillStyle = '#1d1a24';
    g.beginPath(); g.ellipse(188, my - 58, 88, 25, -0.32, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(324, my - 58, 88, 25, 0.32, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(256, my - 50, 94, 27, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(128, my - 84, 17, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(384, my - 84, 17, 0, Math.PI * 2); g.fill();
  }
  for (const x of e.extras ?? []) {
    if (x === 'blush') { g.fillStyle = 'rgba(240,110,120,0.45)'; g.beginPath(); g.ellipse(120, 300, 34, 18, 0, 0, Math.PI * 2); g.ellipse(392, 300, 34, 18, 0, 0, Math.PI * 2); g.fill(); }
    if (x === 'sweat') { g.fillStyle = '#7cc7ff'; g.strokeStyle = '#1d1a24'; g.lineWidth = 6; g.beginPath(); g.moveTo(420, 110); g.quadraticCurveTo(450, 170, 420, 180); g.quadraticCurveTo(390, 170, 420, 110); g.fill(); g.stroke(); }
    if (x === 'tear') { g.fillStyle = '#7cc7ff'; g.beginPath(); g.ellipse(176, 300, 12, 24, 0, 0, Math.PI * 2); g.ellipse(336, 300, 12, 24, 0, 0, Math.PI * 2); g.fill(); }
    if (x === 'vein') { g.strokeStyle = '#d33'; g.lineWidth = 8; g.beginPath(); [[400, 70], [440, 110]].forEach(([cx, cy]) => { g.moveTo(cx - 14, cy - 4); g.quadraticCurveTo(cx, cy, cx - 4, cy - 14); g.moveTo(cx + 14, cy + 4); g.quadraticCurveTo(cx, cy, cx + 4, cy + 14); }); g.stroke(); }
    g.strokeStyle = '#1d1a24'; g.fillStyle = '#1d1a24';
  }
}
const _kitFaceCache = new Map();
function kitFaceTexture(e, blink) {
  const key = JSON.stringify(e) + '|' + blink, hit = _kitFaceCache.get(key);
  if (hit) return hit;
  const [cv, g] = cnv(512, 512); drawKitFace(g, e, blink);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  _kitFaceCache.set(key, tex); return tex;
}
function kitBlink(f) { const p = f % 100; return p === 61 ? 1 : (p === 60 || p === 62) ? 0.5 : 0; } // the kit's idle blink (timeline.ts faceAt) — a held face is never a photo
function faceDecal(r, tex) { // the kit's FaceDecal: a slice of a sphere just outside the head, carrying the drawn face
  const w = Math.PI * 0.62, h = Math.PI * 0.62;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 48, 32, Math.PI / 2 - w / 2, w, Math.PI / 2 - h / 2 + 0.05, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  m.castShadow = false; return m;
}
// our cast, in the kit's expression language. The engineer's calm face IS the
// kit's half-lid + tiny-mouth pairing (the round-11 spec face); the rival's
// features are the spec's, drawn by the kit painter's custom cases above.
const ENG_CALM = { eyes: 'half', mouth: 'small', brows: 'flat' };
const ENG_SMILE = { eyes: 'open', mouth: 'smile', brows: 'flat' };
const RIV_FACE = { eyes: 'sly', mouth: 'grinTeeth', brows: 'sly', look: [-0.6, 0], moustache: true };
function makeKitHead(r, expr0, capBuild) { // ball head + ink rim + face decal (+ costume cap). grp origin at the head centre
  const grp = new THREE.Group();
  inked(new THREE.SphereGeometry(r, 40, 28), skinM, 0.03, grp);
  const decal = faceDecal(r, kitFaceTexture(expr0, 0)); grp.add(decal);
  if (capBuild) capBuild(grp, r);
  return { grp, faceMat: decal.material };
}
function engCap(grp, r) { // navy cap + brown front band + brim + brass goggles ON the band, kit finish.
  // ROUND 13: the whole assembly rides HIGH — round 12's dome (rim dragged to the eye line by its −0.1
  // forward tip) plus the wide low brim (centre +0.24r, front edge dipping to ≈+0.03r) formed a dark band
  // across the face with the goggle rings sitting in it ON the eyes. Now: dome rim ≈+0.55r (thetaLength
  // 1.62→1.25, centre +0.16r→+0.22r, tip removed), a brown band (round-11 spec) wraps the dome's base at
  // 0.43–0.58r, the brim is smaller and tucked at the band's base (its plane passes ≈+0.38r over the face
  // front — above the brows), and the goggles are mounted ON the band at +0.52r. Eyes (decal ≈+0.05r) and
  // brows (≈+0.33r) stay fully visible below.
  const navy = toonMat({ color: 0x2b4a73 });
  inked(new THREE.SphereGeometry(r * 1.06, 24, 12, 0, Math.PI * 2, 0, 1.25), navy, 0.02, grp, 0, r * 0.22, 0); // dome, rim ≈ +0.55r
  inked(new THREE.CylinderGeometry(r * 1.035, r * 1.035, r * 0.15, 24, 1, true), toonMat({ color: 0x6e452a, side: THREE.DoubleSide }), 0.012, grp, 0, r * 0.50, 0); // the front band (brown, round-11 spec)
  const brim = inked(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.035, 20, 1, false, -0.95, 1.9), navy, 0.012, grp, 0, r * 0.44, r * 0.30); brim.rotation.x = 0.10; brim.scale.set(1, 1, 1.2);
  const brass = toonMat({ color: 0xc9973f });
  for (const dx of [-0.33, 0.33]) { const ring = inked(new THREE.TorusGeometry(r * 0.19, r * 0.05, 8, 18), brass, 0.01, grp, r * dx, r * 0.52, r * 0.99); ring.rotation.set(-0.08, dx < 0 ? -0.32 : 0.32, 0);
    const lens = mesh(new THREE.CircleGeometry(r * 0.17, 18), new THREE.MeshStandardMaterial({ color: 0xbfe3ea, roughness: 0.15, metalness: 0.4 }), r * dx, r * 0.52, r * 1.0, grp); lens.rotation.set(-0.08, dx < 0 ? -0.32 : 0.32, 0); }
  const bridge = inked(new THREE.BoxGeometry(r * 0.42, r * 0.06, r * 0.04), brass, 0.008, grp, 0, r * 0.52, r * 1.03); bridge.rotation.x = -0.08; // goggle bridge, on the band
}
function rivCap(grp, r) { // tall black flat-top cap + red band + gold buckle + brim — the round-11 spec design, kit finish.
  // ROUND 13: round 12's crown was a shell dome centred +0.75r up with its rim floating at ≈+0.87r — from the
  // window it read as a PALE BALD HEAD above the band (rim off the skull, black lost against the dark window
  // interior). Rebuilt so the black cannot miss: a skull-hugging slice brings black down to ≈+0.60r with no
  // skin gap, the red band wraps its base, and the crown is one SOLID flat-top column (closed cylinder) whose
  // top stays at ≈1.52r — the round-11/12 arch clearance is unchanged. The face is NOT touched.
  const black = toonMat({ color: 0x191b20 });
  inked(new THREE.SphereGeometry(r * 1.03, 24, 12, 0, Math.PI * 2, 0, 0.95), black, 0.02, grp, 0, 0, 0); // skull hugger: black to ≈+0.60r, hugging the head
  inked(new THREE.CylinderGeometry(r * 1.04, r * 1.04, r * 0.24, 24, 1, true), toonMat({ color: 0xb3232e, side: THREE.DoubleSide }), 0.012, grp, 0, r * 0.62, 0); // red band at the crown's base
  inked(new THREE.BoxGeometry(r * 0.22, r * 0.17, r * 0.05), toonMat({ color: 0xd9a441 }), 0.008, grp, 0, r * 0.62, r * 1.05); // gold buckle
  inked(new THREE.CylinderGeometry(r * 0.90, r * 0.99, r * 0.78, 24), black, 0.02, grp, 0, r * 1.13, 0); // the tall flat-top crown — one solid read, top ≈1.52r
  const brim = inked(new THREE.CylinderGeometry(r * 0.80, r * 0.80, 0.035, 20, 1, false, -0.95, 1.9), black, 0.012, grp, 0, r * 0.52, r * 0.28); brim.rotation.x = 0.22; brim.scale.set(1, 1, 1.1); // short peak under the band
}
function makeKitArm(sleeveMat, foreMat, handMat, handStyle = 'grip') { // the kit's two-segment stick arm:
  // capsule hanging from the shoulder group, elbow group at its end, hand in the elbow group.
  // Segment lengths 0.32 / 0.30 are the kit's (upper / fore at limb scale 1).
  const grp = new THREE.Group();
  inked(new THREE.CapsuleGeometry(0.06, 0.32, 4, 10), sleeveMat, 0.02, grp, 0, -0.16, 0);
  const foreG = new THREE.Group(); foreG.position.set(0, -0.32, 0); grp.add(foreG);
  inked(new THREE.CapsuleGeometry(0.05, 0.30, 4, 10), foreMat, 0.018, foreG, 0, -0.15, 0);
  if (handStyle === 'point') { // pointing glove: fist + extended finger + thumb (round-10 design, kit finish)
    const fist = inked(new THREE.SphereGeometry(0.07, 12, 10), handMat, 0.015, foreG, 0, -0.30, 0.005); fist.scale.set(0.9, 0.85, 1.1);
    inked(new THREE.CapsuleGeometry(0.02, 0.085, 4, 8), handMat, 0.008, foreG, 0.012, -0.405, 0.005); // pointing finger
    inked(new THREE.SphereGeometry(0.032, 10, 8), handMat, 0.008, foreG, 0.052, -0.345, 0.03); // thumb nub
  } else inked(new THREE.SphereGeometry(0.072, 14, 12), handMat, 0.015, foreG, 0, -0.30, 0);
  return { grp, foreG };
}
function makeKitLeg(limbMat, shoeMat) { // the kit's two-segment leg: thigh + shin capsules, shoe ball at the end.
  // The hip group sits at grp-local y 0.74 and the shoe's sole lands exactly at −0.74 —
  // the contract the shot choreography already uses (feet on the dome top).
  const grp = new THREE.Group();
  inked(new THREE.CapsuleGeometry(0.052, 0.36, 4, 10), limbMat, 0.018, grp, 0, -0.18, 0);
  const kneeG = new THREE.Group(); kneeG.position.set(0, -0.36, 0); grp.add(kneeG);
  inked(new THREE.CapsuleGeometry(0.046, 0.34, 4, 10), limbMat, 0.016, kneeG, 0, -0.17, 0);
  const shoe = inked(new THREE.SphereGeometry(0.08, 14, 12), shoeMat, 0.014, kneeG, 0, -0.34, 0.045); shoe.scale.set(1.05, 0.5, 1.55);
  return grp;
}
// pinstripe overall texture for the bean body (canvas centre = chest, via texture offset;
// the capsule's u=0 faces +z exactly like the cylinder it replaces — verified — so the
// same offset.x = 0.5 puts the straps/buttons on the chest)
const engTorsoTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#3a6ea8'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; for (let x = 16; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 250); g.stroke(); }
  g.fillStyle = 'rgba(217,217,217,0.92)'; g.fillRect(196, 34, 26, 196); g.fillRect(290, 34, 26, 196); // overall straps
  g.fillStyle = '#1c1420'; for (const y of [76, 126, 176]) { g.beginPath(); g.arc(256, y, 6, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); // flanks shade (canvas edges wrap to the torso's sides)
});
engTorsoTex3.wrapS = THREE.RepeatWrapping; engTorsoTex3.offset.x = 0.5; // cylinder u=0 faces +z; offset puts the canvas centre (straps/buttons) on the chest
const sackTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#c9a05e'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(90,64,28,0.4)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 16 + i * 28); g.lineTo(512, 10 + i * 28); g.stroke(); }
  g.strokeStyle = 'rgba(90,64,28,0.25)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); const x = srand() * 512; g.moveTo(x, 0); g.lineTo(x + 8, 256); g.stroke(); }
  g.fillStyle = '#4a3418'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('SAND', 256, 118); g.font = 'bold 38px Arial'; g.fillText('100 LBS', 256, 172);
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
sackTex3.wrapS = THREE.RepeatWrapping; sackTex3.offset.x = 0.25; // a sphere's front (+z) samples u=0.25 — the label lands on the sack's chest
function makeSack() { // a real cloth sack: lumpy rounded body + tied neck. Grp origin = top centre; the mouth the stream is measured from sits at local (0,−0.63,0), as before.
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.30, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const j = 1 + 0.045 * Math.sin(i * 12.9898) * Math.sin(i * 78.233); pos.setXYZ(i, pos.getX(i) * j, pos.getY(i) * j, pos.getZ(i) * j); }
  geo.computeVertexNormals();
  const b = mesh(geo, new THREE.MeshStandardMaterial({ map: sackTex3, roughness: 0.95 }), 0, -0.33, 0, g); b.scale.set(1, 1.05, 0.62);
  const tieM = new THREE.MeshStandardMaterial({ color: 0xa8823f, roughness: 0.95 });
  mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.13, 12), tieM, 0, -0.015, 0, g);
  const knot = mesh(new THREE.TorusGeometry(0.065, 0.026, 8, 14), tieM, 0, 0.05, 0, g); knot.rotation.x = 1.2;
  return g;
}
function makeEngineer() { // the kit Character, built to our round-11 landmarks
  const grp = new THREE.Group(); scene.add(grp);
  const legL = makeKitLeg(inkM, inkM); legL.position.set(-0.13, 0.74, 0); grp.add(legL);
  const legR = makeKitLeg(inkM, inkM); legR.position.set(0.14, 0.74, 0); grp.add(legR);
  // the kit's body group (lean/tilt live here) — our spine joint, same place as before
  const spine = new THREE.Group(); spine.position.set(0, 0.76, 0); grp.add(spine);
  // the BEAN body: a capsule in pinstripe, toon-shaded + inked (kit proportions chain:
  // bean r 0.28 / len 0.31 puts the shoulders and head centre on the old landmarks)
  const torso = inked(new THREE.CapsuleGeometry(0.28, 0.31, 8, 20), toonMat({ map: engTorsoTex3 }), 0.025, spine, 0, 0.323, 0);
  torso.scale.set(1, 1, 0.9);
  const scarf = new THREE.Group(); scarf.position.set(0, 0.60, 0.01); spine.add(scarf);
  const scarfM = toonMat({ color: 0xf2b705 }); // mustard neckerchief — ROUND 13: restored PROUD of the bean.
  // Round 12's ring (R 0.155 + tube 0.05 → 0.205 outer) was SMALLER than the bean's radius at neck height
  // (≈0.25) and its flap hung at z 0.15, inside the chest (front ≈0.25) — the whole scarf was buried in the
  // torso and never read on screen. Now the ring (outer 0.303) clears the bean all round, a knot ball sits
  // on the ring's front, and the flap hangs ON the chest (front face proud of the pinstripe).
  const ring = inked(new THREE.TorusGeometry(0.235, 0.068, 10, 22), scarfM, 0.015, scarf); ring.rotation.x = Math.PI / 2;
  inked(new THREE.SphereGeometry(0.078, 12, 10), scarfM, 0.012, scarf, 0, -0.01, 0.27); // the knot, front centre
  const flap = inked(new THREE.BoxGeometry(0.16, 0.22, 0.04), scarfM, 0.012, scarf, 0.02, -0.16, 0.245); flap.rotation.x = 0.15;
  const headG = new THREE.Group(); headG.position.set(0, 0.66, 0.01); spine.add(headG); // pivot AT the neck
  const hd = makeKitHead(0.34, ENG_CALM, engCap); hd.grp.position.set(0, 0.32, 0); headG.add(hd.grp);
  const sleeveM = toonMat({ color: 0x3a6ea8 }); // cream shirt reads at the shoulders in the ref; the sleeves are overall blue here as before
  const armL = makeKitArm(sleeveM, inkM, inkM); armL.grp.position.set(-0.30, 0.52, 0.06); spine.add(armL.grp);
  const armR = makeKitArm(sleeveM, inkM, inkM); armR.grp.position.set(0.30, 0.52, 0.06); spine.add(armR.grp);
  armL.grp.rotation.x = -0.30; armL.foreG.rotation.x = -0.22; armR.grp.rotation.x = -0.30; armR.foreG.rotation.x = -0.22; // hands live slightly forward of the chest, where the sack hangs
  const sack = makeSack(); sack.position.set(0.3, 0.13, 0.16); spine.add(sack); // pose is DRIVEN by the hands in shot 1a (grip solve in update)
  contactShadow(grp, 0.95, 0.5, 0, 0, 0.4).position.y = 0.02;
  return { grp, spine, headG, faceMat: hd.faceMat, torso, scarf, armL, armR, legL, legR, sack };
}
const ENG = makeEngineer();
// ---- rival: the kit Character's upper body in the arched window (bust: bean + arms + head) ----
// red uniform texture for the bean body (canvas centre = chest, via texture offset)
const rivTorsoTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#8e1f28'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(222, 0); g.lineTo(290, 0); g.lineTo(256, 52); g.closePath(); g.fill(); // white collar V
  g.fillStyle = '#b3232e'; g.beginPath(); g.moveTo(240, 6); g.lineTo(272, 6); g.lineTo(256, 42); g.closePath(); g.fill();
  g.fillStyle = '#e8a91c'; for (const y of [86, 132, 178, 224]) { g.beginPath(); g.arc(256, y, 9, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#1c1420'; g.stroke(); } // gold buttons
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
rivTorsoTex3.wrapS = THREE.RepeatWrapping; rivTorsoTex3.offset.x = 0.5;
function makeRival() {
  const grp = new THREE.Group(); scene.add(grp);
  const torso = inked(new THREE.CapsuleGeometry(0.30, 0.12, 8, 20), toonMat({ map: rivTorsoTex3 }), 0.025, grp, 0, 0.30, 0);
  torso.scale.set(1, 1, 0.62); // round-10: NARROWER + shallower in spirit — the chest sits INSIDE the window opening, wall occludes it outside the arch
  const headG = new THREE.Group(); headG.position.set(0, 0.44, 0.012); grp.add(headG); // pivot AT the neck
  const hd = makeKitHead(0.36, RIV_FACE, rivCap); hd.grp.position.set(0, 0.42, 0); headG.add(hd.grp); // head r 0.36 (round-11 seat math: face ≈0.60 of the window width, spec cap clears the arch)
  const rivSleeveM = toonMat({ color: 0x8e1f28 });
  const gloveM = toonMat({ color: 0xf4f1e8 });
  const armL = makeKitArm(rivSleeveM, rivSleeveM, gloveM, 'point'); armL.grp.position.set(-0.38, 0.40, 0.03); grp.add(armL.grp); // the pointing arm (fist + finger)
  const armR = makeKitArm(rivSleeveM, rivSleeveM, gloveM); armR.grp.position.set(0.38, 0.40, 0.03); grp.add(armR.grp);
  grp.visible = false;
  return { grp, headG, faceMat: hd.faceMat, armL, armR };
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
  const dx = tx - sx, dy = ty - sy, L1 = 0.32, L2 = 0.30; // round-12: L2 follows the kit arm's fore length (0.30) — the hand ball sits at the forearm's end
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
function engIdle(f, t) { // ROUND 12: the kit's ALIVE layer (Character.tsx) — breathing, sway,
  // and face SWAPS through the kit's idle blink. A held pose is never a photo.
  const T = (f / FPS) * Math.PI * 2, seed = 2.7;
  const breathe = Math.sin(T / 2.6 + seed); // the kit's breath rate/depth
  ENG.torso.scale.set(1 + breathe * 0.012, 1 + breathe * 0.02, 0.9 * (1 + breathe * 0.012)); // the bean breathes (kit numbers; 0.9 = the bean's base depth squash)
  ENG.headG.position.y = 0.66 + 0.008 * breathe; // head rides the breath (pivot base 0.66, round-11)
  ENG.grp.rotation.z = 0.012 * Math.sin(f * 0.09);
  ENG.faceMat.map = kitFaceTexture(f < 132 ? ENG_CALM : ENG_SMILE, kitBlink(f)); // calm for the pour, smile for the standing beats; blink from the kit's clock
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
  if (f < 80) { // 1a SAND POUR — the pour pose HELD from f0 (round-11 retime), GRIP-LOCKED sack, stream measured from the sack mouth
    const k = segIO(f, 0, 79); // camera: cubic ease-in-out push-in with a slight arc (parallax across the 3 layers)
    camPos = V3([-4.5, 4.2, 7.2], [-3.5, 3.75, 5.9], k); camPos.y += Math.sin(k * Math.PI) * 0.14; // round-9: camera lifted with the re-seated loco
    camLook = V3([1.0, 3.72, 0], [1.15, 3.62, 0], k);
    ENG.grp.position.set(0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); // feet on the steam-dome top (world 3.47 after the body lift)
    engIdle(f, t); // idle FIRST — the pose below overrides its channels
    // ROUND 11 RETIME — the extracted reference pour is a HELD POSE (frames30_eng f001–f095):
    // he OPENS the shot already pouring (sack tipped, stream running from f0), with NO
    // anticipation crouch and NO lean-in ramp, and the shot cuts away mid-stream. The
    // anticipation block and the 58-frame `pe` ramp are DELETED. What remains is the
    // round-10 eye-approved pour pose, held, with only a gentle bob/sway over it.
    const bobA = Math.sin(f * 0.073 + 1.2), bobB = Math.sin(f * 0.11), bobC = Math.sin(f * 0.11 + 0.5);
    ENG.grp.position.y = 3.47 + 0.008 * bobA; // gentle bob (the reference sways a few px, nothing more)
    ENG.grp.position.x = 0.28; // the round-10 end position (body shifted toward the dome), held from f0
    ENG.grp.rotation.x = 0;
    ENG.grp.rotation.z = -0.20 + 0.012 * Math.sin(f * 0.09); // the held group lean toward the dome + idle sway
    ENG.spine.rotation.x = 0.34 + 0.015 * bobB; // the held spine bend (round-10 value) with a breath of sway
    ENG.spine.rotation.z = -0.12;
    // stance: left foot flat on the dome top, right foot stepped down the dome's edge curve (feet follow the surface)
    ENG.legL.rotation.z = 0.05; ENG.legL.position.y = 0.74; // round-11: leg pivots follow the shorter legs (0.8→0.74)
    ENG.legR.rotation.z = -0.13; ENG.legR.position.y = 0.702;
    // sack pose — HELD at the round-10 end pose (grip centre + ≈54° tilt), swaying a touch;
    // both hands are IK-solved onto its top corners every frame, so the grip cannot drift
    const gx = 0.58, gy = 1.10;
    const tilt = 0.95 + 0.03 * bobC;
    ENG.sack.visible = true; ENG.sack.position.set(gx, gy - 0.76, 0.16); ENG.sack.rotation.z = tilt; // spine-local (spine sits at grp y 0.76 since round 11); z forward of the chest
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    aimArm(ENG.armR, 0.3, 0.52, gx + 0.24 * ct, gy - 0.76 + 0.24 * st, -1); // right hand -> sack top-right corner (spine-local targets)
    aimArm(ENG.armL, -0.3, 0.52, gx - 0.24 * ct, gy - 0.76 - 0.24 * st, -1); // left hand -> sack top-left corner
    ENG.headG.rotation.z = -0.22 + 0.01 * Math.sin(f * 0.13); // held neck roll into the pour (round-10 value) + a whisper of sway
    ENG.headG.rotation.x = 0.02;                 // round-10: the SPINE does the bending; the head only tucks its chin — face stays readable, eyes down at the dome
    ENG.headG.rotation.y = -0.20;                // neck: head turned toward the dome, held
    ENG.torso.rotation.z = -0.10; // a little extra torso curl on top of the spine bend
    ENG.scarf.rotation.z = -0.5 + 0.06 * Math.sin((f - 7) * 0.13); // lagged follow-through (held-pose value)
    syncRod(blue);
    // sand stream: starts EXACTLY at the posed sack's mouth (measured, not guessed) and lands in the dome mouth
    const act = seg01(f, 0, 5); // round-11: the stream runs from f0 and is still running at the cut (the reference opens mid-pour and cuts away mid-stream — no fade-in from nothing, no fade-out)
    sandPts.visible = act > 0.02;
    if (sandPts.visible) { const pos = sandPts.geometry.attributes.position.array, ph = sandPts.userData.ph;
      ENG.grp.updateMatrixWorld(true);
      const mth = ENG.sack.localToWorld(new THREE.Vector3(0, -0.63, 0)); // the sack's mouth, in world space
      const x0 = mth.x, y0 = mth.y, z0 = mth.z, x1 = 1.25, y1 = 3.60, z1 = 0.12, cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + 0.10, cz = (z0 + z1) / 2; // round-9: the dome mouth sits at world 3.60 after the body lift
      for (let i = 0; i < ph.length; i++) { const p = (ph[i] + f * 0.05) % 1;
        pos[i * 3] = lerp(lerp(x0, cx, p), lerp(cx, x1, p), p) + Math.sin(i * 7.3) * 0.028;
        pos[i * 3 + 1] = lerp(lerp(y0, cy, p), lerp(cy, y1, p), p);
        pos[i * 3 + 2] = lerp(lerp(z0, cz, p), lerp(cz, z1, p), p) + Math.cos(i * 5.1) * 0.028; }
      sandPts.geometry.attributes.position.needsUpdate = true;
      domeGlow.material.opacity = 0.16 * act * (0.8 + 0.2 * Math.sin(f * 0.6)); domeLight.intensity = 1.4 * act; // round-8: glow halved (crisper image)
      const ps = 0.55 + 0.3 * Math.sin(f * 0.45) + 0.12 * Math.sin(f * 1.7); domePuff.scale.set(ps, ps * 0.72, 1); domePuff.material.opacity = 0.4 * act; }
    smokes.forEach((s, i) => { const ph = ((f * 0.55 + i * 13) % 52) / 52; s.position.set(2.95 + ph * 1.2, 4.12 + ph * 2.3, -ph * 0.5); const sc = 0.6 + ph * 1.7; s.scale.set(sc, sc, 1); s.material.opacity = 0.26 * (1 - ph); }); // smoke leaves the lifted stack top (world ≈4.05)
  } else if (f < 132) { // 1b WHEEL + PIPES — bulb nodes pulse in sequence (eased), slow push
    const k = segIO(f, 80, 131); camPos = V3([4.0, 2.35, 5.5], [3.7, 2.15, 5.0], k); camLook = [0.55, 0.92, 0]; // round-9: aimed at the re-seated driver (centre 1.105) with the tread/rail contact kept low in frame — this is the seating proof shot
    ENG.grp.visible = false; syncRod(blue);
    blue.nodes.forEach((nd, i) => { const on = seg01(f, 86 + i * 9, 100 + i * 9); nd.material.emissiveIntensity = 0.45 + on * 1.5; blue.halos[i].material.opacity = on * (0.16 + 0.07 * Math.sin(f * 0.5 + i * 1.3)); const hs = 0.3 + on * 0.14; blue.halos[i].scale.set(hs, hs, 1); }); // round-8: halos shrunk — additive glow washes read as blur
    // round-8 grip: sand DRIBBLES from both pipe mouths onto the rail head while the bulbs fire
    const dact = seg01(f, 88, 102) * (1 - seg01(f, 124, 131));
    sandPts.visible = dact > 0.02;
    if (sandPts.visible) { const pos = sandPts.geometry.attributes.position.array, ph = sandPts.userData.ph;
      for (let i = 0; i < ph.length; i++) { const ex = ph[i] < 0.55 ? 1.8 : -0.8, p = (ph[i] * 7.3 + f * 0.055) % 1;
        pos[i * 3] = ex + Math.sin(i * 9.1) * 0.035; pos[i * 3 + 1] = lerp(0.37, 0.312, p); pos[i * 3 + 2] = 0.72 + Math.cos(i * 6.7) * 0.02; } // falls from the pipe mouth (world 0.34) onto the rail head (top 0.305, centre z 0.72)
      sandPts.geometry.attributes.position.needsUpdate = true; }
  } else if (f < 207) { // 2a AERIAL — train rolls off (eased), engineer standing, PAID badge
    const k = segIO(f, 141, 206); camPos = V3([-3.5, 6.0, 9.0], [-10.5, 10.0, 15.0], k); camLook = [-1.5, 0.85, 1.2];
    const roll = easeIO(clamp01((f - 150) / 56)) * 3.2; blue.group.position.x = -roll; cars.position.x = -roll;
    blue.wheels.forEach(w => w.userData.spin(-roll / 0.8)); cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-roll / 0.42); })); syncRod(blue);
    ENG.grp.position.set(0.15 - roll, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.spine.rotation.set(0, 0, 0); ENG.headG.rotation.x = 0; // spine straight again after the pour
    ENG.armR.grp.rotation.z = 2.45 + 0.06 * Math.sin(f * 0.14); ENG.armR.foreG.rotation.z = -0.25; ENG.sack.rotation.z = 0; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1; ENG.headG.rotation.z = 0.03 * Math.sin(f * 0.1); ENG.headG.rotation.y = 0.05; ENG.legL.rotation.z = 0; ENG.legR.rotation.z = 0; ENG.legR.position.y = 0.74; // round-11: leg pivot follows the shorter legs ENG.grp.rotation.x = 0; ENG.torso.rotation.z = 0;
    ENG.scarf.rotation.z = -0.2 + 0.07 * Math.sin((f - 5) * 0.15);
    engIdle(f, t);
    badgePaid.visible = f >= 178; if (badgePaid.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 178, 190)); badgePaid.scale.set(bs, bs, 1); } // eased scale-in, no pop (round-7)
    smokes.forEach((s, i) => { const ph = ((f * 0.9 + i * 14) % 60) / 60; s.position.set(2.95 - roll + ph * 1.4, 4.07 + ph * 2.4, ph * -0.6); const sc = 0.7 + ph * 1.8; s.scale.set(sc, sc, 1); s.material.opacity = 0.5 * (1 - ph); });
  } else if (f < 273) { // 2b X-RAY — shimmer + scan sweep, engineer pointing
    camPos = [-6.4, 4.75, 8.7]; camLook = [0.6, 3.05, 0];
    setXray(seg01(f, 210, 228), f); tuftsMeshRef.tufts.visible = false;
    ENG.grp.position.set(0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.spine.rotation.set(0, 0, 0); ENG.headG.rotation.x = 0;
    ENG.armR.grp.rotation.z = 2.45 + 0.08 * Math.sin(f * 0.3); ENG.armR.foreG.rotation.z = -0.3; ENG.sack.visible = false; ENG.sack.rotation.z = 0; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1; ENG.headG.rotation.z = 0.04 * Math.sin(f * 0.12); ENG.headG.rotation.y = -0.25; ENG.legL.rotation.z = 0; ENG.legR.rotation.z = 0; ENG.legR.position.y = 0.74; // round-11: leg pivot follows the shorter legs ENG.grp.rotation.x = 0; ENG.torso.rotation.z = 0;
    ENG.scarf.rotation.z = -0.15 + 0.05 * Math.sin((f - 4) * 0.14);
    engIdle(f, t); syncRod(blue);
    badgeTon.visible = f >= 222; if (badgeTon.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 222, 234)); badgeTon.scale.set(bs, bs, 1); } // eased scale-in (round-7)
    badgeZero.visible = f >= 244; if (badgeZero.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 244, 256)); badgeZero.scale.set(bs, bs, 1); }
  } else if (f < 350) { // 3a RED ARRIVES — decelerating ease-out (anticipation/settle), rival in window
    const rx = lerp(-17, -1.4, easeOut(clamp01((f - 282) / 63))); red.group.position.x = rx; blue.group.position.x = 6.5;
    red.wheels.forEach(w => w.userData.spin(-(rx + 17) / 0.9));
    camPos = V3([6.5, 3.3, -5.5], [2.5, 2.7, -3.6], segIO(f, 279, 349)); camLook = V3([0, 2.2, 2.5], [-2.6, 2.5, 3.2], segIO(f, 279, 349)); // round-9: lifted with the re-seated red loco
    ENG.grp.visible = false;
    RIV.grp.visible = true; RIV.grp.position.set(rx - 2.05, 2.24, 2.477); RIV.grp.scale.setScalar(0.82); RIV.grp.rotation.y = Math.PI; // z 2.477 puts him BETWEEN the window wall (2.471) and the dark interior (2.483) — inside the opening; y lifted so his shoulders rest on the re-seated sill (round-11: seat −0.05 with the smaller spec head)
    RIV.headG.rotation.z = -0.04 + 0.02 * Math.sin(f * 0.15); RIV.headG.rotation.y = 0.10 * Math.sin(f * 0.11); RIV.headG.rotation.x = 0; // round-11: in the reference wide shot he is essentially STILL, grinning in the window — the old 0.4 rad/f sway was a shake; slowed to a drift
    RIV.armL.grp.rotation.z = -0.4; RIV.armL.foreG.rotation.z = -0.2;
    RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85; // right forearm rests ON the sill (round-7)
    syncRod(red);
  } else if (f < 407) { // 3b RIVAL CLOSE-UP — the mocking grin HELD with a gentle ≈1 Hz head bob + slow tilt sway + pointing arm out (round-11 retime from the extracted reference laugh)
    red.group.position.x = -1.4; blue.group.position.x = 6.5; red.wheels.forEach(w => w.userData.spin(0.2)); syncRod(red); // blue loco stays off-frame (round-6d: any alongside position occludes the rival from a +x camera)
    camPos = V3([1.9, 3.15, -4.4], [1.0, 2.92, -3.75], segIO(f, 350, 380)); camLook = [-3.3, 2.72, 2.55]; // closer (round-7: rival head ~20% of frame height, was ~12%); round-9: lifted with the re-seated cab
    ENG.grp.visible = false;
    const laugh = 0.55 + 0.45 * Math.sin(f * 0.052); // slow envelope so the laugh breathes
    // ROUND 11 RETIME — the extracted reference laugh (frames30_rival f025–f067) is a HELD
    // mocking grin with a GENTLE ≈1 Hz head bob and a slow tilt sway — not a shake. The old
    // sin(f·0.85) bob ran at ≈4 Hz. The grin itself never opens/closes (no face swap).
    const lbob = Math.abs(Math.sin(f * 0.19)) * laugh; // ≈0.55 s bounce, enveloped
    RIV.grp.visible = true; RIV.grp.position.set(-3.45, 2.26 + 0.012 * lbob, 2.477); RIV.grp.scale.setScalar(0.95); RIV.grp.rotation.y = Math.PI; // round-11: seat 2.32→2.26 for the smaller spec head (face ≈0.60 of the window width, taller cap clears the arch); z inside the window hole (see 3a note)
    RIV.headG.rotation.z = -0.05 + 0.03 * Math.sin(f * 0.13) * laugh; // slow tilt sway
    RIV.headG.rotation.y = 0.08 * Math.sin(f * 0.09) * laugh; // a slow drift of a turn, not a wag
    RIV.headG.rotation.x = 0.05 * lbob; // the head NODS gently with the bob
    RIV.headG.position.y = 0.44 + 0.02 * lbob;
    RIV.armL.grp.rotation.z = -1.15 + 0.06 * Math.sin(f * 0.17) * laugh; // the pointing arm stays out of the window (round-10 build), wag slowed to the laugh's tempo
    RIV.armL.foreG.rotation.z = -0.2 + 0.04 * Math.sin(f * 0.17 + 0.7) * laugh; // elbow works with the wag
    RIV.armR.grp.visible = false; // right arm stays inside the cab (round-6b: dangling glove read as a floating ball)
  } else { // beyond implemented shots: hold last composition (shots 4-13 per SPEC)
    red.group.position.x = -1.4; blue.group.position.x = 6.5; camPos = [1.0, 2.92, -3.75]; camLook = [-3.3, 2.72, 2.55];
    ENG.grp.visible = false; RIV.grp.visible = true; RIV.grp.position.set(-3.45, 2.26, 2.477); RIV.grp.scale.setScalar(0.95); RIV.grp.rotation.y = Math.PI; RIV.armR.grp.visible = false; syncRod(red); // round-11: same seat/scale as 3b
  }
  if (RIV.grp.visible) RIV.faceMat.map = kitFaceTexture(RIV_FACE, kitBlink(f)); // the rival's grin is HELD (round-11) but his blink runs on the kit's clock
  camera.position.copy(typeof camPos[0] === 'number' ? new THREE.Vector3(...camPos) : camPos);
  camera.lookAt(typeof camLook[0] === 'number' ? new THREE.Vector3(...camLook) : camLook);
  if (ENG.grp.visible) billboard(ENG.grp);
  sun.target.position.set(camera.position.x * 0.3, 0, camera.position.z * 0.3); // shadow frustum follows the action, sun DIRECTION unchanged
}
window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.clear(); renderer.render(scene, camera); renderer.clearDepth(); renderer.render(oScene, oCam); };
window.renderFrame(0);
window.ready = true;
