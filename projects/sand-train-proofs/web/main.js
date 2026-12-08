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
// ROUND 14 — FINAL BUILD (Abid's order): (1) THE CHARACTER IS THE "FINAL 2"
// CHARACTER — the L1 kit character system of the Tree full film (the "final 2"
// chat's delivered film, run #661 / bundle run "full3"): big round pale head,
// sack-silhouette body, tapered stick limbs, canvas face parts (eyes/brows/mouth/
// cheek/accessory planes) swapped per expression, 2-bone IK arms with grip
// solves, root yaw-to-camera. Its code was located in
// ~/workspace/tree-demo/fullfilm/head.txt and verified BYTE-IDENTICAL to the
// character section inside the uploaded final-film bundle
// (tree-demo/bundle_full/projects/tree-demo/web/index.html). Ported verbatim
// below (painters + rig), with costume extensions in the same idiom: engineer
// pinstripe overalls + cap + goggles prop + neckerchief prop; rival tallcap hat
// branch + scaled handlebar + gold uniform buttons; kitchen kid strands hair +
// striped-sock shins. The rounds 12-13 foziscribe port is REPLACED by this
// system. Driven by the round-11 motion spec (held pour from f0, held grin +
// gentle bob). (2) THE SAND STREAM is rebuilt on the particle-system skill:
// seeded continuous-emission ballistic grain columns + a landing dust burst
// (round 13's stream was 130 sparse bezier points — nearly invisible).
// (3) THE FULL FILM: shots 4-13 are built (cat, tender X-ray, summer race,
// autumn aerial + three hills with route graph, kitchen-socks cutaway, GRIP
// ✗/✓ beats, lever + sanding, the begging two-shot, cat ending) on the same
// scene/trains/caption system, word-timed from segments.json.
// Deterministic: window.renderFrame(f) renders frame f (0..1852).
// Implemented: ALL shots 1-13 (f0-1852, 0-61.7s). Audio: ../audio/original_audio.m4a as-is.
//
// ROUND 15 (Abid's order, breakdown-first): build/BREAKDOWN.md — measured from
// the reference at 0.5 s density — is the law for this build. (1) CAMERA:
// every shot is a keyframed/following track finished through finishCam()
// (continuous drift + camGuard, which pushes the camera out of both locos'
// boiler/cab volumes; round 14 froze 6 cameras and put shot 10's inside the
// blue boiler). (2) NECK/BODY: driveHead() drives the L1 rig's real neck
// joint (turn/nod/tilt + face parallax) on voice beats, with spine leans and
// ride vibration under it. (3) VEGETATION: 460 blade-textured grass tufts per
// crossed half with per-instance colour + wind sway, detail-2 leaf-cluster
// canopies (2600-cluster texture), a 150-blob forest wall and 340 canopy
// blobs on the ridge slopes. (4) Beat corrections from the breakdown: grin
// cracks at f1205 (was f958), GRIP X pops f1445 (was f1392), GRIP ✓ f1593
// (was f1558), 1 TON/$0 at f238/f268 (was f222/f244), route graph from f655
// (was f716), Subscribe pill from f1810, shot 4 restructured to the
// reference's four beats (cat / tender X-ray / race / "never answers" cab
// close), and shot 10's sun dimming no longer leaks into shots 11-13.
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
function skyTexture(stops) { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); for (const [o, c] of stops) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const skySummerTex = skyTexture([[0, '#7fb2e8'], [0.45, '#a8c8ec'], [0.75, '#dcebf7'], [1, '#f2e3c2']]); // warm summer sky (shots 1-4)
const skyAutumnTex = skyTexture([[0, '#77828c'], [0.45, '#9aa1a4'], [0.75, '#c2beb2'], [1, '#d8cfba']]); // grey autumn sky (shots 5-13)
scene.background = skySummerTex;
scene.fog = new THREE.Fog(0xd4e2dc, 68, 215); // round-8: MUCH weaker — distance haze only at the far ridge; the old 48/170 fog was half the "painting" wash
// ROUND 17 QUALITY (Abid's pick: "light rays, haze"): the haze comes back as a DEPTH tool, not a wash — near subjects (inside ~15 units) stay crisp, the mid ridge takes a blue-green veil and the far ridge layers behind it. Autumn tightens it further and the mist sprites (below) do the low layer.
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 240);
scene.add(camera);

// ---- LIGHT: one warm sun key (consistent direction), sky fill, warm bounce ----
const hemi = new THREE.HemisphereLight(0xffeec9, 0x8a6a44, 1.1); scene.add(hemi);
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
function mulberry32(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; } // seeded PRNG (particle-system skill)
function cnv(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; }
function toTex(cv, rep = 1) { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function noiseTex(base, fleck, n = 2400, size = 1024, rep = 1) { // ROUND 17 QUALITY: 1024 canvas (was 512) — hero surfaces carry real grain at phone size
  const [cv, g] = cnv(size, size); g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) { g.fillStyle = fleck[(srand() * fleck.length) | 0]; g.globalAlpha = 0.1 + srand() * 0.22; const r = 1 + srand() * 3; g.beginPath(); g.arc(srand() * size, srand() * size, r, 0, 7); g.fill(); }
  return toTex(cv, rep);
}
// brushed painted metal: vertical brush streaks + panel seams + rivet rows
// ROUND 17 QUALITY: 1024 canvas, denser brushing, plus WEAR — fine scratches,
// edge-polish flecks and grime settling low on the panels (a working engine is
// not showroom paint; the reference's gloss carries exactly this kind of life).
function metalTex16(base, dark, light, seams = [0.06, 0.38, 0.7, 0.97]) {
  const S = 512, [cv, g] = cnv(S, S);
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, light); gr.addColorStop(0.35, base); gr.addColorStop(1, dark);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.05 + srand() * 0.07; g.fillStyle = srand() > 0.5 ? light : dark; const x = srand() * S; g.fillRect(x, srand() * S * 0.4, 1 + srand() * 1.5, 30 + srand() * 130); }
  g.globalAlpha = 1;
  for (const sx of seams) { const x = sx * S; g.fillStyle = 'rgba(10,16,24,0.5)'; g.fillRect(x - 1.5, 0, 3, S); g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(x + 1.5, 0, 1.5, S);
    for (let y = 14; y < S; y += 30) { g.beginPath(); g.arc(x + 9, y, 3.2, 0, 7); g.fillStyle = 'rgba(12,18,26,0.65)'; g.fill(); g.beginPath(); g.arc(x + 8, y - 1, 1.3, 0, 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fill(); } }
  return toTex(cv, 1);
}
function metalTex(...a) { const S0 = _seed; metalTex16(...a); const S1 = _seed; _seed = S0; const o = metalTex17(...a); _seed = S1; return o; } // ROUND 17: srand-shield — the r16 painter runs on a throwaway canvas so the shared srand stream (which also lays out the whole procedural world) advances EXACTLY as round 16; the upgraded painter then draws from the same state and the stream is restored to the r16 value
function metalTex17(base, dark, light, seams = [0.06, 0.38, 0.7, 0.97]) {
  const S = 1024, [cv, g] = cnv(S, S);
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, light); gr.addColorStop(0.35, base); gr.addColorStop(1, dark);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.05 + srand() * 0.07; g.fillStyle = srand() > 0.5 ? light : dark; const x = srand() * S; g.fillRect(x, srand() * S * 0.4, 1 + srand() * 1.5, 30 + srand() * 130); }
  g.globalAlpha = 1;
  for (const sx of seams) { const x = sx * S; g.fillStyle = 'rgba(10,16,24,0.5)'; g.fillRect(x - 3, 0, 6, S); g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(x + 3, 0, 3, S);
    for (let y = 26; y < S; y += 56) { g.beginPath(); g.arc(x + 17, y, 6, 0, 7); g.fillStyle = 'rgba(12,18,26,0.65)'; g.fill(); g.beginPath(); g.arc(x + 15, y - 2, 2.4, 0, 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fill(); } }
  for (let i = 0; i < 300; i++) { g.globalAlpha = 0.05 + srand() * 0.10; g.strokeStyle = srand() > 0.6 ? light : dark; g.lineWidth = 0.8 + srand() * 1.4; // scratches
    const x = srand() * S, y = srand() * S, l = 8 + srand() * 48; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (srand() - 0.5) * 7, y + l); g.stroke(); }
  for (let i = 0; i < 110; i++) { g.globalAlpha = 0.05 + srand() * 0.08; g.fillStyle = '#1c1408'; const x = srand() * S; g.beginPath(); g.ellipse(x, S * (0.80 + srand() * 0.20), 10 + srand() * 34, 4 + srand() * 8, 0, 0, 7); g.fill(); } // grime low on the panels
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.06 + srand() * 0.09; g.fillStyle = '#8a5a28'; const x = srand() * S, y = S * (0.55 + srand() * 0.45); g.beginPath(); g.ellipse(x, y, 3 + srand() * 9, 2 + srand() * 5, srand() * 3, 0, 7); g.fill(); } // warm rust-kiss flecks near the frame line
  g.globalAlpha = 1;
  return toTex(cv, 1);
}
// real plank wood: long grain streaks + plank separators + knots
function woodTex16(base = '#8f6a3e', dark = '#654628', light = '#ad8550', planks = 5) { // round-10: default palette warmed a touch (the ref's wood sits in warm sun)
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = base; g.fillRect(0, 0, S, S);
  const ph = S / planks;
  for (let p = 0; p < planks; p++) { const y0 = p * ph;
    for (let i = 0; i < 130; i++) { g.globalAlpha = 0.06 + srand() * 0.12; g.strokeStyle = srand() > 0.45 ? dark : light; g.lineWidth = 0.8 + srand() * 1.8; g.beginPath(); const yy = y0 + srand() * ph; g.moveTo(0, yy); g.bezierCurveTo(S * 0.3, yy + (srand() - 0.5) * 5, S * 0.7, yy + (srand() - 0.5) * 5, S, yy); g.stroke(); }
    if (srand() > 0.35) { const kx = srand() * S, ky = y0 + ph * (0.3 + srand() * 0.4); for (let r = 7; r > 1; r -= 2) { g.globalAlpha = 0.25; g.strokeStyle = dark; g.lineWidth = 1.4; g.beginPath(); g.ellipse(kx, ky, r * 1.5, r, 0, 0, 7); g.stroke(); } }
    g.globalAlpha = 1; g.fillStyle = 'rgba(20,12,6,0.85)'; g.fillRect(0, y0 + ph - 2, S, 3); g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(0, y0, S, 2);
  }
  g.globalAlpha = 1; return toTex(cv, 1);
}
function woodTex(...a) { const S0 = _seed; woodTex16(...a); const S1 = _seed; _seed = S0; const o = woodTex17(...a); _seed = S1; return o; } // ROUND 17: srand-shield — the r16 painter runs on a throwaway canvas so the shared srand stream (which also lays out the whole procedural world) advances EXACTLY as round 16; the upgraded painter then draws from the same state and the stream is restored to the r16 value
function woodTex17(base = '#8f6a3e', dark = '#654628', light = '#ad8550', planks = 5) { // round-10: default palette warmed a touch (the ref's wood sits in warm sun)
  const S = 1024, [cv, g] = cnv(S, S); g.fillStyle = base; g.fillRect(0, 0, S, S); // ROUND 17 QUALITY: 1024 + denser grain
  const ph = S / planks;
  for (let p = 0; p < planks; p++) { const y0 = p * ph;
    for (let i = 0; i < 210; i++) { g.globalAlpha = 0.06 + srand() * 0.12; g.strokeStyle = srand() > 0.45 ? dark : light; g.lineWidth = 0.8 + srand() * 1.8; g.beginPath(); const yy = y0 + srand() * ph; g.moveTo(0, yy); g.bezierCurveTo(S * 0.3, yy + (srand() - 0.5) * 5, S * 0.7, yy + (srand() - 0.5) * 5, S, yy); g.stroke(); }
    if (srand() > 0.35) { const kx = srand() * S, ky = y0 + ph * (0.3 + srand() * 0.4); for (let r = 7; r > 1; r -= 2) { g.globalAlpha = 0.25; g.strokeStyle = dark; g.lineWidth = 1.4; g.beginPath(); g.ellipse(kx, ky, r * 1.5, r, 0, 0, 7); g.stroke(); } }
    g.globalAlpha = 1; g.fillStyle = 'rgba(20,12,6,0.85)'; g.fillRect(0, y0 + ph - 2, S, 3); g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(0, y0, S, 2);
  }
  g.globalAlpha = 1; return toTex(cv, 1);
}
// dark gravel ballast: hundreds of angular stones with lit/shadow faces
function gravelTex16(rep = 14) {
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = '#211e1a'; g.fillRect(0, 0, S, S);
  const cols = ['#3b372f', '#4a453c', '#57524a', '#2e2a24', '#655e52', '#443f36'];
  for (let i = 0; i < 1500; i++) { const x = srand() * S, y = srand() * S, r = 2.5 + srand() * 4.5, a = srand() * 3; // finer stones (round-7: no streaky slabs)
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[(srand() * cols.length) | 0];
    g.beginPath(); g.moveTo(-r, r * 0.6); g.lineTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r, r * 0.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,246,225,0.20)'; g.beginPath(); g.moveTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r * 0.2, 0); g.closePath(); g.fill(); g.restore(); }
  return toTex(cv, rep);
}
function gravelTex(...a) { const S0 = _seed; gravelTex16(...a); const S1 = _seed; _seed = S0; const o = gravelTex17(...a); _seed = S1; return o; } // ROUND 17: srand-shield — the r16 painter runs on a throwaway canvas so the shared srand stream (which also lays out the whole procedural world) advances EXACTLY as round 16; the upgraded painter then draws from the same state and the stream is restored to the r16 value
function gravelTex17(rep = 14) {
  const S = 1024, [cv, g] = cnv(S, S); g.fillStyle = '#211e1a'; g.fillRect(0, 0, S, S); // ROUND 17 QUALITY: 1024 + more stones
  const cols = ['#3b372f', '#4a453c', '#57524a', '#2e2a24', '#655e52', '#443f36'];
  for (let i = 0; i < 2400; i++) { const x = srand() * S, y = srand() * S, r = 3.5 + srand() * 6, a = srand() * 3; // finer stones (round-7: no streaky slabs)
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[(srand() * cols.length) | 0];
    g.beginPath(); g.moveTo(-r, r * 0.6); g.lineTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r, r * 0.5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,246,225,0.20)'; g.beginPath(); g.moveTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.4); g.lineTo(r * 0.2, 0); g.closePath(); g.fill(); g.restore(); }
  return toTex(cv, rep);
}
// dirt + grass mottled ground
function groundTex16() {
  const S = 512, [cv, g] = cnv(S, S); g.fillStyle = '#66713d'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { const x = srand() * S, y = srand() * S, r = 14 + srand() * 46; g.globalAlpha = 0.10 + srand() * 0.16; g.fillStyle = ['#79854a', '#59662f', '#7d6b42', '#8a7a4c', '#4f5e2c'][(srand() * 5) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.62, srand() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 2400; i++) { g.globalAlpha = 0.12 + srand() * 0.2; g.strokeStyle = ['#86a04e', '#5c7034', '#a8b06a'][(srand() * 3) | 0]; g.lineWidth = 1.1; const x = srand() * S, y = srand() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (srand() - 0.5) * 3, y - 3 - srand() * 4); g.stroke(); }
  g.globalAlpha = 1; return toTex(cv, 9);
}
function groundTex(...a) { const S0 = _seed; groundTex16(...a); const S1 = _seed; _seed = S0; const o = groundTex17(...a); _seed = S1; return o; } // ROUND 17: srand-shield — the r16 painter runs on a throwaway canvas so the shared srand stream (which also lays out the whole procedural world) advances EXACTLY as round 16; the upgraded painter then draws from the same state and the stream is restored to the r16 value
function groundTex17() {
  const S = 1024, [cv, g] = cnv(S, S); g.fillStyle = '#66713d'; g.fillRect(0, 0, S, S); // ROUND 17 QUALITY: 1024 + denser mottle/blades
  for (let i = 0; i < 380; i++) { const x = srand() * S, y = srand() * S, r = 20 + srand() * 70; g.globalAlpha = 0.10 + srand() * 0.16; g.fillStyle = ['#79854a', '#59662f', '#7d6b42', '#8a7a4c', '#4f5e2c'][(srand() * 5) | 0]; g.beginPath(); g.ellipse(x, y, r, r * 0.62, srand() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 3600; i++) { g.globalAlpha = 0.12 + srand() * 0.2; g.strokeStyle = ['#86a04e', '#5c7034', '#a8b06a'][(srand() * 3) | 0]; g.lineWidth = 1.4; const x = srand() * S, y = srand() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (srand() - 0.5) * 4, y - 4 - srand() * 6); g.stroke(); }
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
  cream: new THREE.MeshStandardMaterial({ map: (() => { const S0 = _seed; const t = noiseTex('#f2e3bb', ['#e6d3a3', '#f7ecd0', '#dcc793', '#efe0b4'], 2200); _seed = S0; return t; })() /* srand-shielded (r16's was a flat fill) */, roughness: 0.5, metalness: 0.12 }), // ROUND 17 QUALITY: the sand dome was a flat fill — now painted-metal grain
  sandTop: new THREE.MeshStandardMaterial({ map: (() => { const S0 = _seed; const t = noiseTex('#e8cf8f', ['#d9ba6f', '#f2ddaa', '#e0c078'], 2600); _seed = S0; return t; })() /* srand-shielded (r16's was a flat fill) */, roughness: 0.95 }), // ROUND 17: real sand grain on the dome top
  black: new THREE.MeshStandardMaterial({ map: (() => { const S0 = _seed; const t = metalTex('#26262c', '#101014', '#3d3d46', [0.12, 0.55, 0.9]); _seed = S0; return t; })() /* srand-shielded: r16's black was a flat fill with NO painter call — the brushed metal must leave the stream untouched */, roughness: 0.35, metalness: 0.6, envMapIntensity: 1.1 }), // round-10 gloss; ROUND 17: brushed dark metal instead of a flat fill (stack, roofs, handles)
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
  coal: new THREE.MeshStandardMaterial({ map: (() => { const S0 = _seed; const t = noiseTex('#17181d', ['#23242c', '#0c0d10', '#2e3038', '#1e2126'], 2600); _seed = S0; return t; })() /* srand-shielded (r16's was a flat fill) */, roughness: 0.95 }), // ROUND 17: coal gets a chunky dark grain, not a flat fill
};

// ROUND 9 SEATING DATUM — one number the whole scene agrees on: the top of the rail head.
// Ballast bed top = 0.01 · sleepers sit on it (top 0.14) · rail base/web/head stack on the
// sleepers (head top = RAIL_TOP) · every wheel's tread rests exactly on RAIL_TOP.
const RAIL_TOP = 0.305;
const tuftsMeshRef = {};
// ---- WORLD: 3 layers — foreground (tufts/post/rocks) / mid (locos, station, tree line) / background (hill, sky) ----
const shadowTex = blobTex();
let groundMat = null, ballastMat = null;
let applySeason = () => {}; // assigned inside the world block (round-14 season state)
let seasonName = 'summer'; // round-15: readable outside the world block (update() restores sun intensity per season every frame)
function contactShadow(parent, w, d, x, z, op = 0.5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.035, z); m.renderOrder = 1; parent.add(m); return m;
}
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 70), groundMat = new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, 8); ground.receiveShadow = true; scene.add(ground);
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(90, 11.5), ballastMat = new THREE.MeshStandardMaterial({ map: gravelTex(34), roughness: 1 }));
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
  const hillMats = [];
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
    hillMats.push(m.material);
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
  const leafTexC = textTex(1024, 1024, (g) => { const S0 = _seed; const dg = cnv(512, 512)[1]; paintLeafCanopy(dg, 512, 2600); const S1 = _seed; _seed = S0; g.fillStyle = '#466e2a'; g.fillRect(0, 0, 1024, 1024); paintLeafCanopy(g, 1024, 3400); _seed = S1; }); // ROUND 17 srand-shield (as metalTex): r16's (512,2600) consumption preserved, then the 1024/3400 quality paint runs // round-15: cluster count up (1500 -> 2600); ROUND 17 QUALITY: 1024 canvas + 3400 clusters — leaf clusters stay leaf-sized in close shots
  leafTexC.wrapS = leafTexC.wrapT = THREE.RepeatWrapping;
  const canopyGeo = new THREE.IcosahedronGeometry(1.55, 2);
  { const cp = canopyGeo.attributes.position; for (let i = 0; i < cp.count; i++) { const j = 0.80 + 0.24 * (0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 78.233)) + 0.16 * (0.5 + 0.5 * Math.sin(i * 39.7) * Math.sin(i * 11.31)) + 0.08 * Math.sin(i * 3.7) * Math.sin(i * 91.7); cp.setXYZ(i, cp.getX(i) * j, cp.getY(i) * j * 0.92, cp.getZ(i) * j); } canopyGeo.computeVertexNormals(); } // round-15: detail-2 crown + multi-frequency jitter — a leafy, broken silhouette instead of a smooth blob
  const leafD = new THREE.MeshStandardMaterial({ map: leafTexC, roughness: 1 }); // per-instance greens via setColorAt
  const NT = 88, NS = 76; // round-15: tree counts up again (was 64/54) — the reference hills are wall-to-wall forest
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
  const tuftTex = textTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); // round-15: a real blade fan — 110 tapered blades, dark at the root, sunlit at the tip, leaning both ways
    for (let i = 0; i < 110; i++) { const x = 18 + srand() * 220, lean = (srand() - 0.5) * 74, h = 120 + srand() * 128, wdt = 2.2 + srand() * 2.6, tone = srand();
      const gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, tone > 0.6 ? '#4c6128' : '#42551f'); gr.addColorStop(0.55, tone > 0.6 ? '#74924a' : '#67813c'); gr.addColorStop(1, tone > 0.6 ? '#b3c26e' : '#9db45e');
      g.strokeStyle = gr; g.lineWidth = wdt; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 258); g.quadraticCurveTo(x + lean * 0.3, 256 - h * 0.6, x + lean, 256 - h); g.stroke(); } });
  const tuftM = new THREE.MeshBasicMaterial({ map: tuftTex, transparent: true, alphaTest: 0.38, side: THREE.DoubleSide, depthWrite: false });
  tuftM.onBeforeCompile = (sh) => { // round-15: wind sway — tips bend, roots stay; phase comes from each instance's own position; uTime is driven per frame from update() (deterministic in f)
    sh.uniforms.uTime = { value: 0 }; tuftsMeshRef.shader = sh;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float tph = instanceMatrix[3][0] * 0.37 + instanceMatrix[3][2] * 0.53;
      #else
        float tph = 0.0;
      #endif
      float tsw = sin(uTime * 1.7 + tph) * 0.055 + sin(uTime * 3.1 + tph * 1.7) * 0.022;
      transformed.x += tsw * uv.y * uv.y; transformed.z += tsw * 0.6 * uv.y * uv.y;`);
  };
  tuftM.customProgramCacheKey = () => 'tuftSway15';
  const tuftGrp = new THREE.Group(); tuftsMeshRef.tufts = tuftGrp; scene.add(tuftGrp); // round-8: CROSSED plane pairs (X shape from every angle, not one flat card)
  const tuftPal = ['#5c7034', '#6d8a42', '#86a04e', '#4f662c', '#93a856', '#75904a'], tuftMeshes = [];
  for (const extra of [0, Math.PI / 2]) { const tufts = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 0.7), tuftM, 460); tuftGrp.add(tufts); tuftMeshes.push(tufts);
    _seed = 424242; // same placement for both crossed halves
    for (let i = 0; i < 460; i++) { const zone = srand(); let x, z, sc; // round-15: 460 tufts per half (was 130) in three zones — dense lineside bands, the station field, and big foreground tufts for near-camera parallax. All OFF the track bed (ballast spans z -3.95..7.55).
      if (zone < 0.55) { const side = i % 2 ? 1 : -1; x = -36 + srand() * 72; z = side < 0 ? -(4.35 + srand() * 2.6) : 7.95 + srand() * 2.6; sc = 0.7 + srand() * 0.9; }
      else if (zone < 0.8) { const side = i % 2 ? 1 : -1; x = -42 + srand() * 84; z = side < 0 ? -(7.2 + srand() * 5.5) : 10.6 + srand() * 6.5; sc = 0.9 + srand() * 1.1; }
      else { const side = i % 2 ? 1 : -1; x = -40 + srand() * 80; z = side < 0 ? -(12.5 + srand() * 6.5) : 17 + srand() * 8; sc = 1.3 + srand() * 1.1; }
      pv.set(x, 0.34 * sc, z); sv.set(sc, sc, sc); const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3 + extra, 0)); m4.compose(pv, qq, sv); tufts.setMatrixAt(i, m4);
      tufts.setColorAt(i, _tc.set(tuftPal[(srand() * tuftPal.length) | 0]).multiplyScalar(0.82 + srand() * 0.36)); }
    tufts.instanceColor.needsUpdate = true; }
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
  // ROUND 15 FOREST WALL + HILL FOLIAGE: the reference hills are wall-to-wall
  // leafy forest and the autumn valley is walled with canopy on both sides of
  // the tracks. Two instanced canopy meshes: (a) a lineside forest wall at
  // z +/-(11.5..18.5) — clear of every camera path (aerial cams ride at y>=10,
  // wall tops stay under ~6.2); (b) canopy blobs scattered ON the ridge slopes
  // so no slope reads as a bare painted plane over its leaf texture.
  const wallMesh = new THREE.InstancedMesh(canopyGeo, leafD, 150);
  for (let i = 0; i < 150; i++) { const side = i % 2 ? 1 : -1, x = -62 + srand() * 124, z = side * (11.5 + srand() * 7), sc = 0.9 + srand() * 0.8;
    pv.set(x, 1.85 * sc, z); sv.set(sc * (1.0 + srand() * 0.4), sc, sc * (1.0 + srand() * 0.4));
    const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3.1, 0)); m4.compose(pv, qq, sv); wallMesh.setMatrixAt(i, m4);
    wallMesh.setColorAt(i, _tc.set(treePal[(srand() * treePal.length) | 0])); }
  wallMesh.instanceColor.needsUpdate = true; wallMesh.castShadow = true; scene.add(wallMesh);
  const hillFol = new THREE.InstancedMesh(canopyGeo, leafD, 340);
  for (let i = 0; i < 340; i++) { const onA = i % 2 === 0, lx = -88 + srand() * 176, lz = 2 + srand() * 30, sc = 0.7 + srand() * 1.2;
    if (onA) pv.set(-lx, ridgeH(lx, lz, 0) + 0.45 * sc, -30 - lz); else pv.set(lx, ridgeH(lx, lz, 2.7) + 0.45 * sc, 31 + lz);
    sv.set(sc * (1.0 + srand() * 0.45), sc * 0.9, sc * (1.0 + srand() * 0.45));
    const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srand() * 3.1, 0)); m4.compose(pv, qq, sv); hillFol.setMatrixAt(i, m4);
    hillFol.setColorAt(i, _tc.set(treePal[(srand() * treePal.length) | 0]).multiplyScalar(0.9)); }
  hillFol.instanceColor.needsUpdate = true; scene.add(hillFol);
  // ROUND 14 SEASONS: shots 5-13 are a grey autumn morning (SPEC shot 5). One state
  // swap — instance colours, material tints, sky/fog/light. Summer = the exact round-13 look.
  const summerTreeCols = trees.instanceColor.array.slice(), summerBushCols = bushes.instanceColor.array.slice(), summerWallCols = wallMesh.instanceColor.array.slice(), summerFolCols = hillFol.instanceColor.array.slice();
  const autumnTreeCols = new Float32Array(summerTreeCols.length), autumnBushCols = new Float32Array(summerBushCols.length), autumnWallCols = new Float32Array(summerWallCols.length), autumnFolCols = new Float32Array(summerFolCols.length);
  { const rngA = mulberry32(20261207), palA = ['#b5561f', '#c96a24', '#a83e1c', '#d18a2d', '#8f5a1e', '#bf6a35', '#96652a', '#7d4a22'], cc = new THREE.Color();
    const fillA = (arr, k) => { for (let i = 0; i < arr.length; i += 3) { cc.set(palA[(rngA() * palA.length) | 0]).multiplyScalar(k); arr[i] = cc.r; arr[i + 1] = cc.g; arr[i + 2] = cc.b; } };
    fillA(autumnTreeCols, 1); fillA(autumnBushCols, 0.85); fillA(autumnWallCols, 1); fillA(autumnFolCols, 0.92); }
  let seasonCur = 'summer';
  applySeason = (name) => {
    seasonName = name; // round-15: update() reads this every frame to restore sun intensity
    if (name === seasonCur) return; seasonCur = name;
    const A = name === 'autumn';
    scene.background = A ? skyAutumnTex : skySummerTex;
    scene.fog.color.set(A ? 0xb2b8ba : 0xd4e2dc); scene.fog.near = A ? 38 : 68; scene.fog.far = A ? 148 : 215; // ROUND 17: autumn haze tighter (grey morning + rain mist); summer keeps the layered-ridge veil
    sun.color.set(A ? 0xdfe4ea : 0xffbe78); sun.intensity = A ? 2.1 : 3.1;
    hemi.intensity = A ? 0.8 : 1.1;
    for (const m of hillMats) m.color.set(A ? 0xd8b28e : 0xffffff);
    if (groundMat) groundMat.color.set(A ? 0xa08b6d : 0xffffff);
    if (ballastMat) ballastMat.color.set(A ? 0xbdb2a4 : 0xffffff);
    tuftM.color.set(A ? 0xc09a6a : 0xffffff);
    trees.instanceColor.array.set(A ? autumnTreeCols : summerTreeCols); trees.instanceColor.needsUpdate = true;
    bushes.instanceColor.array.set(A ? autumnBushCols : summerBushCols); bushes.instanceColor.needsUpdate = true;
    wallMesh.instanceColor.array.set(A ? autumnWallCols : summerWallCols); wallMesh.instanceColor.needsUpdate = true;
    hillFol.instanceColor.array.set(A ? autumnFolCols : summerFolCols); hillFol.instanceColor.needsUpdate = true;
  };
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
const cabInTex = (() => { const srand = mulberry32(17031); // ROUND 17: private RNG — zero footprint on the shared srand stream, so the procedural world layout stays byte-identical to round 16
  const [cv, g] = cnv(256, 256); g.fillStyle = '#262230'; g.fillRect(0, 0, 256, 256); // ROUND 17 QUALITY: the cab interior was a flat near-black fill — now dark steel panelling: brushed grain, panel seams with rivets, a warm spill low in the cab (firebox glow) and a soft lamp-warm pool behind the driver's head
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.05 + srand() * 0.08; g.fillStyle = srand() > 0.5 ? '#3a3444' : '#15121c'; const x = srand() * 256; g.fillRect(x, srand() * 256, 1 + srand() * 2, 14 + srand() * 60); }
  g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,0.6)'; for (const x of [2, 84, 168, 252]) g.fillRect(x, 0, 3, 256);
  g.fillStyle = 'rgba(255,255,255,0.13)'; for (const x of [5, 87, 171]) g.fillRect(x, 0, 1.5, 256);
  g.fillStyle = 'rgba(10,8,14,0.7)'; for (const x of [43, 126, 209]) for (let y = 16; y < 256; y += 34) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(128, 96, 8, 128, 96, 120); gr.addColorStop(0, 'rgba(255,196,110,0.20)'); gr.addColorStop(1, 'rgba(255,196,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const gr2 = g.createLinearGradient(0, 180, 0, 256); gr2.addColorStop(0, 'rgba(255,150,60,0)'); gr2.addColorStop(1, 'rgba(255,150,60,0.22)'); g.fillStyle = gr2; g.fillRect(0, 180, 256, 76);
  return toTex(cv, 1); })();
const cabInteriorM = new THREE.MeshStandardMaterial({ map: cabInTex, roughness: 0.95 }); // textured dark cab interior seen through the window hole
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
  // ROUND 17 QUALITY — GLOWING HEADLAMP (Abid's Quality list: "glowing lamps"): a brass
  // lamp box on the smokebox crown, an emissive lens, an additive halo, a real spotlight
  // down the track and a warm pool + faint beam cone ahead. Levels are driven per frame
  // at the end of update() from the season state (dim summer day -> strong autumn/dark).
  {
    const lampG = new THREE.Group(); lampG.position.set(3.30, 3.02, 0); body.add(lampG);
    const housing = box(0.26, 0.36, 0.32, M.brass, 0, 0, 0, lampG); inkEdges(housing, 0.25);
    box(0.30, 0.07, 0.36, M.black, 0, 0.21, 0, lampG); // cap
    box(0.30, 0.07, 0.36, M.black, 0, -0.21, 0, lampG); // base
    const lensM = new THREE.MeshStandardMaterial({ color: 0xffe9b8, roughness: 0.25, metalness: 0.1, emissive: 0xffbe5a, emissiveIntensity: 1.2 });
    const lens = cyl(0.115, 0.115, 0.05, lensM, 0.15, 0, 0, lampG, 20); lens.rotation.z = Math.PI / 2; lens.castShadow = false;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex('rgba(255,205,110,0.95)', 'rgba(255,160,50,0)'), transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.position.set(0.34, 0, 0); halo.scale.set(1.15, 1.15, 1); lampG.add(halo);
    const spot = new THREE.SpotLight(0xffc37a, 0, 30, 0.42, 0.65, 1.1); spot.position.set(3.48, 3.02, 0); body.add(spot);
    spot.target.position.set(13, 0.2, 0); body.add(spot.target);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), new THREE.MeshBasicMaterial({ map: blobTex('rgba(255,196,105,0.85)', 'rgba(255,170,60,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(8.6, RAIL_TOP + 0.012, 0); pool.renderOrder = 2; g.add(pool); // the warm spill pooled on the track ahead (group space: rides the loco, flattens on its own track)
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 1.35, 7.5, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffcf8a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    cone.rotation.z = Math.PI / 2 - 0.10; cone.position.set(6.9, 2.72, 0); cone.castShadow = false; body.add(cone); // the beam made faintly visible in haze/rain air
    parts.lamp = { lensM, halo, spot, pool, cone };
  }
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
  const interior = archWindow(1.34, 1.6, cabInteriorM); interior.position.set(-1.8, 2.42, o.winZ * (o.intK ?? 0.99)); if (o.winZ < 0) interior.rotation.y = Math.PI; body.add(interior);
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
const red = makeLoco({ main: M.red, dark: M.black, panel: M.redDark, wheel: M.red, spoke: 0xc03028, label: '1', pipeMat: M.copper, winZ: -0.99, intK: 0.94 }); // ROUND 16: red's cab backdrop sits a touch deeper (intK 0.94) — the rival's pull-back poses (shot-8 crack) swung his face planes behind the 0.99 backdrop and only his mouth rendered
red.group.position.set(-17, -0.043, 3.6); red.group.scale.setScalar(1.14); // round-9: the 1.14 scale would lift red's wheel bottoms 0.043 off the rail head (its local datum scales with it) — the group drops by exactly that so red's treads rest on RAIL_TOP too
{ // red tender with coal heap
  const t = new THREE.Group(); t.position.set(-5.6, 0, 0); red.group.add(t);
  const tb = box(3.4, 1.5, 1.95, M.red, 0, 1.45, 0, t); inkEdges(tb, 0.3);
  // ROUND 14 (shot 4b): the tender's insides for the X-ray beat — a coal box and a water tank, hidden until the shell fades
  const coalBoxIn = box(2.6, 0.9, 1.4, new THREE.MeshBasicMaterial({ color: 0xff8c2e, transparent: true, opacity: 0 }), 0, 1.6, 0, t); coalBoxIn.castShadow = false;
  const tankIn = cyl(0.55, 0.55, 2.6, new THREE.MeshBasicMaterial({ color: 0x53c8e8, transparent: true, opacity: 0 }), 0, 1.1, 0, t); tankIn.rotation.z = Math.PI / 2; tankIn.castShadow = false;
  red.tender = { grp: t, body: tb, coalBox: coalBoxIn, tank: tankIn, bodyMat: tb.material, xrayMat: new THREE.MeshStandardMaterial({ map: redTex, roughness: 0.4, metalness: 0.3, transparent: true, opacity: 0.32 }) };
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
// ---- EFFECTS (ROUND 14): particle systems built on the particle-system skill ----
// The skill's loop — per-particle state, forces composed per particle, semi-implicit
// integration, continuous emission with respawn, seeded RNG — expressed in closed form
// (p = o + v0·a + ½g·a²) so every particle is a PURE FUNCTION of the frame: the
// renderFrame(f) contract stays seek-safe and frame-exact, per the skill's own
// deliver-and-verify rules (seeded PRNG, fixed timestep, no Date.now()).
const _pointsVert = 'attribute float aSize; attribute float aAlpha; varying float vA; uniform float uPx; void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uPx / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }';
const _pointsFrag = 'varying float vA; uniform vec3 uCol; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uCol, smoothstep(0.5, 0.3, d) * vA); }';
function pointsSystem(n, seed, colHex, additive) {
  const rng = mulberry32(seed);
  const sd = [], pos = new Float32Array(n * 3), aSize = new Float32Array(n), aAlpha = new Float32Array(n);
  for (let i = 0; i < n; i++) sd.push({ ph: rng(), jx: rng() - 0.5, jy: rng() - 0.5, jz: rng() - 0.5, sz: 0.6 + rng() * 0.85, sp: 0.93 + rng() * 0.14 });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(aAlpha, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(colHex) }, uPx: { value: 1667 } },
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: _pointsVert, fragmentShader: _pointsFrag });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.visible = false; points.renderOrder = 6; scene.add(points);
  return { n, sd, geo, points };
}
class SandStream { // a continuous grain column: emitter -> ballistic arc -> target, respawn at the source
  constructor(n, seed, colHex = 0xf2dd9e, grain = 0.030) {
    Object.assign(this, pointsSystem(n, seed, colHex, false));
    const aSize = this.geo.attributes.aSize.array;
    for (let i = 0; i < n; i++) aSize[i] = grain * this.sd[i].sz;
  }
  update(f, emitters, strength = 1) {
    if (!emitters || !emitters.length || strength <= 0.01) { this.points.visible = false; return; }
    this.points.visible = true;
    const pos = this.geo.attributes.position.array, alp = this.geo.attributes.aAlpha.array, t = f / FPS, G = -3.4, E = emitters.length;
    const vs = emitters.map(em => ({ ox: em.o.x, oy: em.o.y, oz: em.o.z, vx: (em.t.x - em.o.x) / em.T, vy: (em.t.y - em.o.y - 0.5 * G * em.T * em.T) / em.T, vz: (em.t.z - em.o.z) / em.T, T: em.T }));
    for (let i = 0; i < this.n; i++) {
      const s = this.sd[i], em = vs[i % E], T = em.T * s.sp, age = (t + s.ph * T) % T, u = age / T;
      const spread = 0.016 + age * 0.11; // the column widens as it falls (cone spread, per the skill)
      pos[i * 3] = em.ox + s.jx * 0.03 + em.vx * age + s.jx * spread;
      pos[i * 3 + 1] = em.oy + em.vy * age + 0.5 * G * age * age + s.jy * spread * 0.4;
      pos[i * 3 + 2] = em.oz + s.jz * 0.03 + em.vz * age + s.jz * spread;
      alp[i] = strength * 0.95 * Math.min(1, u / 0.07) * Math.min(1, (1 - u) / 0.10);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aAlpha.needsUpdate = true;
  }
}
class DustPuff { // the landing burst: grains splash outward at the target and settle as dust
  constructor(n, seed) { Object.assign(this, pointsSystem(n, seed, 0xe9dcb2, false)); }
  update(f, centre, strength = 1) {
    if (!centre || strength <= 0.01) { this.points.visible = false; return; }
    this.points.visible = true;
    const pos = this.geo.attributes.position.array, alp = this.geo.attributes.aAlpha.array, siz = this.geo.attributes.aSize.array, t = f / FPS;
    for (let i = 0; i < this.n; i++) {
      const s = this.sd[i], L = 0.5 * s.sp, age = (t + s.ph * L) % L, u = age / L;
      const a = s.ph * 6.283 + s.jx * 2.0, vx = Math.cos(a) * (0.22 + 0.30 * s.sz), vz = Math.sin(a) * (0.22 + 0.30 * s.sz), vy = 0.30 + 0.30 * s.jy + 0.15;
      pos[i * 3] = centre.x + vx * age;
      pos[i * 3 + 1] = centre.y + vy * age - 0.55 * age * age;
      pos[i * 3 + 2] = centre.z + vz * age;
      siz[i] = 0.035 * (0.7 + u * 2.6); // the puff grows as it fades
      alp[i] = strength * 0.5 * (1 - u) * Math.min(1, u / 0.10);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aAlpha.needsUpdate = true; this.geo.attributes.aSize.needsUpdate = true;
  }
}
const pourStream = new SandStream(700, 112358, 0xf2dd9e, 0.031);   // shot 1a: sack -> dome (the hero stream)
const trickleStream = new SandStream(430, 314159, 0xf2dd9e, 0.026); // pipe dribbles / shot-11 sanding
const landDust = new DustPuff(110, 271828);
const sparkSys = { // wheel/rail spark fans (shots 7/8/10): short-life additive spits, gravity-tossed
  ...pointsSystem(240, 424242, 0xffb03a, true),
  update(f, origin, strength = 1) {
    if (!origin || strength <= 0.01) { this.points.visible = false; return; }
    this.points.visible = true;
    const pos = this.geo.attributes.position.array, alp = this.geo.attributes.aAlpha.array, siz = this.geo.attributes.aSize.array, t = f / FPS;
    for (let i = 0; i < this.n; i++) {
      const s = this.sd[i], life = 0.30 + s.sz * 0.22, age = (t + s.ph * 7.7) % life, u = age / life;
      const vx = s.jx * 4.4 * s.sp, vy = (0.9 + s.jy + 0.5) * 1.6 * s.sp, vz = s.jz * 2.0;
      pos[i * 3] = origin.x + vx * age;
      pos[i * 3 + 1] = origin.y + vy * age - 2.75 * age * age;
      pos[i * 3 + 2] = origin.z + vz * age;
      siz[i] = 0.020 * s.sz; alp[i] = strength * (1 - u);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aAlpha.needsUpdate = true; this.geo.attributes.aSize.needsUpdate = true;
  },
};
const rainSys = (() => { // drizzle/rain (shots 7/8/10/12/13): continuous fall, respawn at the top, wind slant
  const N = 850, rng = mulberry32(777123), pos = new Float32Array(N * 3), sd = [];
  for (let i = 0; i < N; i++) sd.push({ x: (rng() - 0.5) * 30, z: (rng() - 0.5) * 18, ph: rng(), sp: 0.85 + rng() * 0.45 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = textTex(32, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(13, 0, 6, 64); });
  const mat = new THREE.PointsMaterial({ map: tex, color: 0xdce8f2, size: 0.42, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.visible = false; points.renderOrder = 7; scene.add(points);
  return { points, update(f, cx, cz, k) {
    if (k <= 0.01) { points.visible = false; return; }
    points.visible = true; mat.opacity = 0.34 * k;
    const t = f / FPS;
    for (let i = 0; i < N; i++) { const s = sd[i], fall = (t * 8.5 * s.sp + s.ph * 13) % 13, y = 12.5 - fall;
      pos[i * 3] = cx + s.x + fall * 0.14; pos[i * 3 + 1] = y; pos[i * 3 + 2] = cz + s.z; }
    geo.attributes.position.needsUpdate = true;
  } };
})();
const domeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex('rgba(255,214,130,0.9)', 'rgba(255,170,60,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
domeGlow.position.set(1.25, 3.74, 0.58); domeGlow.scale.set(1.15, 0.8, 1); scene.add(domeGlow); // round-9: lifted with the dome

const domeLight = new THREE.PointLight(0xffc36a, 0, 6); domeLight.position.set(1.25, 3.92, 0.6); scene.add(domeLight);
const smokeTexC = blobTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0)');
const smokes = [];
for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); smokes.push(s); }
const domePuff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, color: 0xf3e2b8, transparent: true, opacity: 0, depthWrite: false })); // round-8: sand-dust puff where the stream lands (the ref shows a pale dust burst at the dome mouth)
domePuff.position.set(1.25, 3.80, 0.3); scene.add(domePuff); // round-9: at the lifted dome mouth
// ---- ROUND 17 QUALITY: LIGHT RAYS + MIST (Abid's Quality mode: "light rays, haze") ----
// Sun shafts: long additive planes aligned to the REAL sun direction (key light at
// (7,10,-5) -> shafts fall along (-0.53,-0.76,0.38)), hung from the canopy line behind
// the action so they read as god rays through the trees, never as lasers: soft-edged
// gradient texture, per-shaft opacity 0.05-0.10, a slow breathing + roll sway driven
// from f at the end of update(). Summer strength 1; the autumn aerial keeps a faint
// 0.3; hidden from shot 6 on (grey storm light).
const rayTexC = textTex(128, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,242,205,0.95)'); gr.addColorStop(0.55, 'rgba(255,238,196,0.55)'); gr.addColorStop(1, 'rgba(255,238,196,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  g.globalCompositeOperation = 'destination-in';
  const gr2 = g.createLinearGradient(0, 0, 128, 0); gr2.addColorStop(0, 'rgba(0,0,0,0)'); gr2.addColorStop(0.30, 'rgba(0,0,0,1)'); gr2.addColorStop(0.70, 'rgba(0,0,0,1)'); gr2.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr2; g.fillRect(0, 0, 128, 512);
});
const sunUp = new THREE.Vector3(0.53, 0.76, -0.38).normalize(); // up the shaft = back toward the sun
const rays = [];
{
  const raySpots = [ // [x, z, width, baseOpacity] — behind the summer action (hill-A foot / tree line) + two on the +z side for shot 3's reverse angle
    [-7.5, -8.5, 2.6, 0.10], [-3.0, -10.5, 1.7, 0.08], [1.5, -7.5, 2.2, 0.09], [5.5, -11.0, 1.5, 0.07], [9.0, -8.0, 2.4, 0.08], [-10.5, -12.0, 1.9, 0.06],
    [3.5, 11.5, 2.2, 0.07], [7.5, 12.5, 1.6, 0.06], [-4.5, 12.0, 1.9, 0.05]];
  raySpots.forEach(([x, z, w, op], i) => {
    const geo = new THREE.PlaneGeometry(w, 17); geo.translate(0, -8.5, 0); // origin at the shaft's top
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rayTexC, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.set(x, 11.8, z);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunUp);
    const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 0.83) % 1.6 - 0.8);
    m.quaternion.copy(q).multiply(roll);
    m.renderOrder = 3; m.castShadow = false; scene.add(m);
    rays.push({ m, base: op, ph: i * 1.37, q0: m.quaternion.clone() });
  });
}
// Low mist: big soft sprites lying along the autumn valley + far ridge feet, drifting
// slowly. Autumn only (update() gates them on the season state).
const mists = [];
{
  const mistSpots = [[-16, 3.0, -15, 24, 6.5, 0.075], [10, 2.6, -17, 28, 7.5, 0.06], [22, 3.4, 15, 22, 6.0, 0.07], [-24, 2.8, 16, 26, 7.0, 0.055], [0, 4.2, -24, 34, 9.0, 0.05], [-6, 4.0, 25, 30, 8.5, 0.045]];
  mistSpots.forEach(([x, y, z, sx, sy, op], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexC, color: 0xdfe9ec, transparent: true, opacity: 0, depthWrite: false }));
    s.position.set(x, y, z); s.scale.set(sx, sy, 1); s.visible = false; scene.add(s);
    mists.push({ s, base: op, x0: x, ph: i * 2.11 });
  });
}
// ROUND 8: dust motes DELETED — the additive points hanging in the air were the floating
// glowing dots that made every frame read as a blurred painting (Abid's verdict).

// ---- CHARACTERS — ROUND 14: THE "FINAL 2" CHARACTER (Abid's order: "final 2 me jo
// character hai wo sab ho"). The L1 kit character system from the Tree full film —
// located in ~/workspace/tree-demo/fullfilm/head.txt, verified byte-identical to the
// character section of the uploaded final-film bundle (bundle_full, run "full3").
// Ported VERBATIM below (SK skeleton, LOOKS/SHAPES, head/hat/eyes/brows/mouth/acc/
// cheek/body/limb/hand/foot painters, buildL1Char assembly, 2-bone IK l1SolveArm) —
// the same proportions (big round pale head, sack body, stick limbs), the same
// face-swap expression method, the same alive posing (grip solves, walk, yaw-to-
// camera). Costume extensions in the kit's own idiom: engineer = pinstripe
// overalls (pin flag in l1BodyTex) + cap + goggles/neckerchief prop planes; rival =
// 'tallcap' hat branch + scaled handlebar (stache flag) + gold uniform buttons
// (btnCol/noTie flags); kitchen kid = 'strands' hair + striped-sock shins.
// The rounds 12-13 foziscribe port is REPLACED. Motion: the round-11 reference
// spec (held pour from f0 + gentle bob; rival's held grin + ~1 Hz bob).
function partTex(w, h, draw) { return textTex(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); }); }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; }
const MAX_ANISO = 8;
const L1_INK = '#241726', L1_FACE = '#fdf9f6', L1_LIMB = '#3a2a2c', L1_SHADE = '#cfc3d6';
const SK = {T: 0.18, S: 0.18, FH: 0.035, HX: 0.06, NECK: 0.49, HC: 0.205, SX: 0.135, SY: 0.375, UA: 0.215, FA: 0.2, RX: 0.258, RY: 0.252, TOP: 0.56, BOT: 0.075};
const L1_OUT = 0.0135, L1_LIMB_INK = 0.0105;
const L1_LOOKS = {
  engineer: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#2b4a73', outfit: 'overalls', main: '#f0e6d2', second: '#3a6ea8', accent: '#d9a441', bigArms: false, mustache: false, pin: true, wide: 1.0, shoe: '#241a14'},
  rival:    {skin: '#f2d6bd', hair: '#17110d', hairStyle: 'part', hat: 'tallcap', hatCol: '#191b20', hatBand: '#b3232e', outfit: 'vest', main: '#a8232a', second: '#a8232a', accent: '#d9a441', pants: '#7c1620', bigArms: false, mustache: true, stache: 1.5, btnCol: '#e8a91c', noTie: true, wide: 1.12, shoe: '#1c1420'},
  kid:      {skin: '#f0d2b6', hair: '#3a2415', hairStyle: 'strands', hat: null, outfit: 'vest', main: '#2f7d7a', second: '#f4ead6', accent: '#d0532f', pants: '#d0532f', bigArms: false, mustache: false, wide: 0.92, shoe: '#b03030'},
};
const L1_SHAPES = {
  engineer: {w: 1.02, h: 0.98, jaw: 0.10, sq: 2.4, sk: 0.02, lean: 0.0, tilt: -0.10},
  rival:    {w: 1.08, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.05},
  kid:      {w: 0.95, h: 1.0, jaw: -0.02, sq: 2.3, sk: 0.03, lean: -0.02, tilt: -0.15},
};
const L1_EXPR = {neutral: {e: 'lid', b: 'flat', m: 'line'}, happy: {e: 'happy', b: 'up', m: 'smile'}, determined: {e: 'lid', b: 'angry', m: 'line'}, shock: {e: 'wide', b: 'up', m: 'gasp'}, startled: {e: 'wide', b: 'up', m: 'line'}};
const _l1cl = (x, a, b) => Math.min(b, Math.max(a, x));
/* rig.tsx ik(): 2-bone IK, returns [upper rotation, elbow rotation] */
function l1ik(tx, ty, sx, sy, L1, L2, bend) {
  const dx = tx - sx, dy = ty - sy, d = _l1cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base = Math.atan2(dx, -dy);
  const A = Math.acos(_l1cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const B = Math.acos(_l1cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base + bend * A, -bend * (Math.PI - B)];
}
/* charparts brush(): filled tapered stroke along a quadratic curve */
function l1brush(g, p0, c, p1, w0, wm, w1, col = L1_INK) {
  const N = 18, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const p of L.slice(1)) g.lineTo(p[0], p[1]); for (const p of R.reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
const _l1cache = new Map();
function l1mk(key, w, h, ax, ay, ppm, draw) {
  if (_l1cache.has(key)) return _l1cache.get(key);
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAX_ANISO;
  const p = {key, tex, w, h, ax, ay}; _l1cache.set(key, p); return p;
}
function l1poly(g, pts) { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); }
function l1ell(g, x, y, rx, ry, rot = 0) { g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2); }
function l1InkStroke(g, w = L1_OUT) { g.lineWidth = w; g.strokeStyle = L1_INK; g.stroke(); }
function l1FillInk(g, col, w = L1_OUT) { g.fillStyle = col; g.fill(); l1InkStroke(g, w); }
function l1InkUnder(g, pathFn, k = 1) { g.save(); g.translate(0.0025 * k, 0.0035 * k); g.beginPath(); pathFn(); g.lineWidth = L1_OUT * 0.6; g.strokeStyle = L1_INK; g.stroke(); g.fillStyle = L1_INK; g.fill(); g.restore(); }
function l1CelBand(g, pathFn, dx, dy, col = L1_SHADE) {
  g.save(); g.beginPath(); pathFn(); g.clip(); g.globalCompositeOperation = 'multiply';
  g.beginPath(); pathFn(); g.translate(dx, dy); pathFn(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
/* headPts() front view: superellipse ball with jaw widening + shear */
function l1HeadPts(who, rx, ry) {
  const S = L1_SHAPES[who], out = [], n = S.sq, N = 72, sk = S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h; x += sk * rx * (y / ry);
    out.push([x, y]);
  }
  return out;
}
function l1HeadTex(who) {
  const L = L1_LOOKS[who], rx = SK.RX, ry = SK.RY;
  return l1mk(`head:${who}:front`, rx * 2.8, ry * 3.0, rx * 1.4, ry * 1.6, 1150, (g) => {
    const hp = l1HeadPts(who, rx, ry), P = () => l1poly(g, hp);
    l1InkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = L1_FACE; g.fill();
    l1CelBand(g, P, 0.03, -0.035, '#ebe7ee');
    g.beginPath(); P(); l1InkStroke(g);
    /* hairFront (part/slick, under a hat): off-centre parting, swooped fringe, pointed sideburns */
    const hi = L.hairStyle === 'slick' ? 0.08 : 0.24, k = 1.03;
    const H = () => {
      g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI, Math.PI * 2);
      g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
      g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
      g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
      g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
      g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
      g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
      g.closePath();
    };
    if (L.hairStyle === 'strands') { /* KID (sand-train shot 9): three bare strands, no fringe */
      g.lineWidth = 0.010; g.strokeStyle = L.hair; g.lineCap = 'round';
      for (const sx of [-0.085, 0, 0.085]) { g.beginPath(); g.moveTo(sx, -ry * 0.86); g.quadraticCurveTo(sx * 1.8, -ry * 1.14, sx * 2.2, -ry * 0.92); g.stroke(); }
    } else {
    g.beginPath(); H(); g.fillStyle = L.hair; g.fill();
    l1CelBand(g, H, 0.03, 0.02, '#c9bccc');
    g.beginPath(); H(); l1InkStroke(g);
    g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)';
    l1brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, 'rgba(36,23,38,.55)');
    l1brush(g, [-rx * 0.05, -ry * 1.0], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, 'rgba(36,23,38,.55)');
    }
  });
}
function l1EyesTex(kind) {
  return l1mk(`eyes:${kind}:0`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * 0.075;
      if (kind === 'happy') { l1brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004); continue; }
      if (kind === 'wide') { /* shocked: tall white oval, pupil riding high (gaze up) */
        g.beginPath(); l1ell(g, x, 0.006, 0.029, 0.041); g.fillStyle = '#ffffff'; g.fill(); l1InkStroke(g, 0.0085);
        g.beginPath(); l1ell(g, x, -0.011, 0.013, 0.0165); g.fillStyle = L1_INK; g.fill();
        g.beginPath(); l1ell(g, x - 0.004, -0.017, 0.0045, 0.0055); g.fillStyle = '#ffffff'; g.fill();
        continue; }
      /* 'lid' — RC deadpan: tall black oval under a flat lid bar */
      g.save(); g.beginPath(); g.moveTo(x - 0.05, -0.006 + s * 0.002); g.lineTo(x + 0.05, -0.006 - s * 0.002); g.lineTo(x + 0.05, 0.06); g.lineTo(x - 0.05, 0.06); g.closePath(); g.clip();
      g.beginPath(); l1ell(g, x, 0.004, 0.0205, 0.03); g.fillStyle = L1_INK; g.fill(); g.restore();
      l1brush(g, [x - s * 0.031, -0.0075], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004);
    }
  });
}
function l1BrowsTex(kind) {
  return l1mk(`brows3:${kind}`, 0.36, 0.15, 0.18, 0.075, 1300, (g) => {
    for (const s of [-1, 1]) {
      const i = s * 0.022, o = s * 0.134, W0 = 0.029, WM = 0.026, W1 = 0.011;
      const b = (y0, cy, y1, w0 = W0) => l1brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
      if (kind === 'flat') b(0.01, -0.004, -0.004);
      else if (kind === 'up') b(0.002, -0.026, -0.002);
      else if (kind === 'angry') b(0.022, 0.002, -0.014, 0.028);
    }
  });
}
function l1MouthTex(kind) {
  return l1mk(`mouth2:${kind}:M`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    if (kind === 'smile') l1brush(g, [-0.03, -0.002], [0.0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (kind === 'gasp') { /* shocked open mouth: dark oval + tongue */
      g.beginPath(); l1ell(g, 0.004, 0.014, 0.0195, 0.029); g.fillStyle = '#59222d'; g.fill(); l1InkStroke(g, 0.009);
      g.save(); g.beginPath(); l1ell(g, 0.004, 0.014, 0.0195, 0.029); g.clip();
      g.beginPath(); l1ell(g, 0.004, 0.040, 0.0155, 0.011); g.fillStyle = '#c25a5a'; g.fill(); g.restore();
      g.beginPath(); l1ell(g, 0.004, 0.014, 0.0195, 0.029); l1InkStroke(g, 0.009);
    }
    /* ROUND 17 — SPEAKING + LAUGHING mouths (Abid: "bolna, hasna — most important").
       talk1/2/3 are the syllable flap in three apertures; 'laugh' is the wide
       open grin (teeth band on top, tongue low) the rival throws his head back with. */
    else if (kind === 'talk1') { g.beginPath(); l1ell(g, 0.004, 0.012, 0.0115, 0.0135); g.fillStyle = '#59222d'; g.fill(); l1InkStroke(g, 0.0085); }
    else if (kind === 'talk2') { g.beginPath(); l1ell(g, 0.004, 0.015, 0.0165, 0.024); g.fillStyle = '#59222d'; g.fill(); l1InkStroke(g, 0.0085);
      g.save(); g.beginPath(); l1ell(g, 0.004, 0.015, 0.0165, 0.024); g.clip(); g.beginPath(); l1ell(g, 0.004, 0.034, 0.0125, 0.009); g.fillStyle = '#c25a5a'; g.fill(); g.restore(); }
    else if (kind === 'talk3') { g.beginPath(); l1ell(g, 0.004, 0.017, 0.0215, 0.032); g.fillStyle = '#59222d'; g.fill(); l1InkStroke(g, 0.009);
      g.save(); g.beginPath(); l1ell(g, 0.004, 0.017, 0.0215, 0.032); g.clip(); g.beginPath(); l1ell(g, 0.004, 0.042, 0.0165, 0.012); g.fillStyle = '#c25a5a'; g.fill(); g.restore();
      g.beginPath(); l1ell(g, 0.004, 0.017, 0.0215, 0.032); l1InkStroke(g, 0.009); }
    else if (kind === 'laugh') { /* wide open grin: dark-red mouth stretched corner to corner, teeth band, tongue */
      const P = () => { g.moveTo(-0.052, -0.006); g.quadraticCurveTo(0, 0.016, 0.054, -0.008); g.quadraticCurveTo(0.040, 0.040, 0.004, 0.042); g.quadraticCurveTo(-0.038, 0.040, -0.052, -0.006); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#59222d'; g.fill();
      g.save(); g.beginPath(); P(); g.clip();
      g.fillStyle = '#fdf6ec'; g.fillRect(-0.056, -0.012, 0.114, 0.016); // teeth band
      g.strokeStyle = 'rgba(36,23,38,0.5)'; g.lineWidth = 0.0035; for (const tx of [-0.026, 0.002, 0.030]) { g.beginPath(); g.moveTo(tx, -0.011); g.lineTo(tx, 0.003); g.stroke(); }
      g.beginPath(); l1ell(g, 0.002, 0.040, 0.026, 0.011); g.fillStyle = '#c25a5a'; g.fill(); g.restore();
      g.beginPath(); P(); l1InkStroke(g, 0.009);
    }
    else l1brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);   /* 'line' */
  });
}
function l1AccTex(who) {
  const L = L1_LOOKS[who];
  return l1mk(`acc2:${who}`, 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    if (L.mustache) { const SS = L.stache ?? 1; g.save(); g.translate(0, 0.05); g.scale(SS, SS); g.translate(0, -0.05);
      const P = () => { g.moveTo(0, 0.045); g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065); g.quadraticCurveTo(-0.035, 0.062, 0, 0.07); g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065); g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045); g.closePath(); };
      g.beginPath(); P(); l1FillInk(g, L.hair, 0.007);
      /* DET3: strand texture — the flat fill read as a pasted blob */
      g.lineWidth = 0.0032; g.strokeStyle = 'rgba(0,0,0,0.38)';
      for (const sx of [-0.046, -0.022, 0.022, 0.046]) { g.beginPath(); g.moveTo(sx, 0.040); g.quadraticCurveTo(sx * 1.25, 0.052, sx * 1.45, 0.064); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.20)';
      for (const sx of [-0.030, 0.030]) { g.beginPath(); g.moveTo(sx, 0.037); g.quadraticCurveTo(sx * 1.2, 0.047, sx * 1.38, 0.056); g.stroke(); }
      g.restore();
    }
  });
}
function l1CheekTex(amp) {
  const q = Math.round(Math.min(1.8, Math.max(0, amp)) * 20) / 20, q1 = Math.min(q, 1), qx = Math.max(0, q - 1);
  return l1mk(`accCheek:${q.toFixed(2)}`, 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    for (const s of [-1, 1]) {
      const cx = s * (0.128 + 0.006 * qx), cy = 0.060 - 0.016 * q1 - 0.007 * qx;
      const rx = 0.028 + 0.017 * q1 + 0.015 * qx, ry = 0.016 + 0.012 * q1 + 0.011 * qx;
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 0.5, 0, 0, rx);
      gr.addColorStop(0, `rgba(228,104,92,${0.10 + 0.30 * q1 + 0.09 * qx})`); gr.addColorStop(0.62, `rgba(230,116,100,${0.06 + 0.17 * q1 + 0.05 * qx})`); gr.addColorStop(1, 'rgba(230,116,100,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    }
  });
}
function l1HatTex(who) {
  const L = L1_LOOKS[who]; if (!L.hat) return null;
  const rx = SK.RX, ry = SK.RY, col = L.hatCol, band = L.hatBand ?? L1_INK, by0 = -ry * 0.58, tilt = L1_SHAPES[who].tilt;
  return l1mk(`hat:${who}:front`, rx * 3.2, ry * 2.6, rx * 1.6, ry * 1.85, 1100, (g) => {
    const by = L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    if (L.hat === 'cap') {
      const C = () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      l1InkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); l1CelBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.35)';
      for (const a of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(0, by - 0.13); g.lineTo(a * rx * 1.4, by + 0.03); g.stroke(); }
      /* DET3: dashed stitch row following the dome, like a real sewn cap */
      g.setLineDash([0.011, 0.009]); g.lineWidth = 0.0032; g.strokeStyle = 'rgba(36,23,38,.5)';
      g.beginPath(); g.moveTo(-rx * 0.98, by - 0.008); g.quadraticCurveTo(0, by - 0.052, rx * 1.04, by - 0.010); g.stroke(); g.setLineDash([]); g.restore();
      g.beginPath(); C(); l1InkStroke(g);
      g.beginPath(); g.arc(0, by - 0.13, 0.016, 0, 7); l1FillInk(g, col, 0.006);
      g.beginPath(); g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); l1FillInk(g, col);
    } else if (L.hat === 'tallcap') { /* RIVAL: tall black flat-top cap, red band + gold buckle at its base */
      const CH = 0.30;
      const C = () => { g.moveTo(-rx * 0.88, by + 0.02); g.lineTo(-rx * 0.80, by - CH); g.lineTo(rx * 0.80, by - CH); g.lineTo(rx * 0.88, by + 0.02); g.closePath(); };
      l1InkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.058, rx * 2, 0.052);
      g.fillStyle = '#e8a91c'; g.fillRect(-0.020, by - 0.054, 0.040, 0.044);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(-rx * 0.5, by - CH + 0.02); g.lineTo(-rx * 0.52, by - 0.07); g.stroke(); g.restore();
      g.beginPath(); C(); l1InkStroke(g);
      g.beginPath(); l1ell(g, 0, by - CH, rx * 0.80, 0.024); l1FillInk(g, col);
      g.beginPath(); g.moveTo(-rx * 0.62, by + 0.02); g.quadraticCurveTo(0, by + 0.075, rx * 0.62, by + 0.02); g.quadraticCurveTo(0, by + 0.038, -rx * 0.62, by + 0.02); g.closePath(); l1FillInk(g, col);
    } else if (L.hat === 'boater') {
      const lens = (half) => { g.beginPath(); g.moveTo(-rx * 1.34, by - 0.012); g.quadraticCurveTo(0, by - 0.032 * 1.9, rx * 1.34, by - 0.012); g.quadraticCurveTo(0, by + 0.032 * 2.1, -rx * 1.34, by - 0.012); g.closePath(); l1FillInk(g, col); };
      lens(false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      l1InkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(122,59,34,.45)'; for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) { g.beginPath(); g.moveTo(x, by - 0.125); g.lineTo(x + 0.01, by - 0.062); g.stroke(); } g.restore();
      g.beginPath(); C(); l1InkStroke(g);
      g.beginPath(); l1ell(g, 0, by - 0.125, rx * 0.66, 0.026); l1FillInk(g, col);
      lens(true);
    }
  });
}
/* sack silhouette (body) — port of sackPts/sackFor/bodyDims, front view */
function l1SackPts(top, bot, S) {
  const N = 48, h = bot - top, side = (sgn) => {
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));
      w = Math.max(0, w);
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}
function l1BodyTex(who) {
  const L = L1_LOOKS[who], wd = (L.wide ?? 1) * 0.84;
  const wt = 0.36 * wd, wb = 0.41 * wd, top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1, ln = L1_SHAPES[who].lean;
  const sack = L.outfit === 'overalls'
    ? {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: 0, bk: 0}
    : {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr: 0, bk: 0};
  const pts = l1SackPts(top, bot, sack);
  return l1mk(`body:${who}:front`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 900, (g) => {
    const P = () => l1poly(g, pts);
    l1InkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const thin = 0.0075;
    const lineP = (pp, w = thin, col = L1_INK) => { g.beginPath(); g.moveTo(pp[0][0], pp[0][1]); for (const p of pp.slice(1)) g.lineTo(p[0], p[1]); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    if (L.outfit === 'overalls') {
      if (!L.pin) { for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)'); }
      g.fillStyle = L.second; g.fillRect(-0.5, -0.17, 1, bot + 0.1 + 0.17); lineP([[-0.5, -0.17], [0.5, -0.17]]);
      const strap = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = L1_INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      strap(-0.10, top + 0.19, -0.14, top + 0.0); strap(0.10, top + 0.19, 0.14, top + 0.0);
      g.beginPath(); g.rect(-0.12, top + 0.17, 0.24, 0.23); l1FillInk(g, L.second, thin);
      g.beginPath(); g.rect(-0.055, top + 0.23, 0.11, 0.08); g.setLineDash([0.008, 0.007]); g.lineWidth = 0.004; g.strokeStyle = '#e8c060'; g.stroke(); g.setLineDash([]);
      for (const x of [-0.10, 0.10]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); l1FillInk(g, L.accent, 0.005); }
      if (L.pin) { /* ENGINEER: white pinstripes over the blue overall cloth (bib + legs) */
        g.save(); g.beginPath(); g.rect(-0.5, -0.17, 1, bot + 0.27); g.rect(-0.12, top + 0.17, 0.24, 0.23); g.clip();
        g.lineWidth = 0.0045; g.strokeStyle = 'rgba(255,255,255,0.55)';
        for (let x = -0.3; x < 0.3; x += 0.028) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot + 0.1); g.stroke(); } g.restore(); }
      lineP([[0, -0.1], [0, bot]], 0.005, 'rgba(36,23,38,.45)');
    } else { /* vest: cream shirt, mustard vest, bow tie, trousers */
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.85);
      g.fillStyle = L.pants; g.fillRect(-0.5, -0.075, 1, bot + 0.1 + 0.075); lineP([[-0.5, -0.075], [0.5, -0.075]]);
      const V = () => { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); };
      g.beginPath(); V(); g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = L1_INK; g.stroke();
      g.save(); g.beginPath(); V(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      /* DET3: fabric folds — soft vertical shading strokes so the vest
         is cloth, not a flat card */
      g.lineWidth = 0.007; g.strokeStyle = 'rgba(36,23,38,0.16)';
      for (const fx of [-0.175, 0.175]) { g.beginPath(); g.moveTo(fx, top + 0.22); g.quadraticCurveTo(fx * 1.06, top + 0.34, fx * 0.94, -0.085); g.stroke(); }
      g.lineWidth = 0.005; g.strokeStyle = 'rgba(255,255,255,0.13)';
      for (const fx of [-0.145, 0.145]) { g.beginPath(); g.moveTo(fx, top + 0.24); g.quadraticCurveTo(fx * 1.05, top + 0.34, fx * 0.95, -0.085); g.stroke(); }
      /* DET3: stitched pocket flaps on the vest front */
      for (const px of [-0.128, 0.128]) {
        g.beginPath(); g.rect(px - 0.046, -0.150, 0.092, 0.034); g.fillStyle = L.main; g.fill(); g.lineWidth = 0.005; g.strokeStyle = L1_INK; g.stroke();
        g.beginPath(); g.rect(px - 0.038, -0.143, 0.076, 0.020); g.setLineDash([0.007, 0.006]); g.lineWidth = 0.0032; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); g.setLineDash([]);
      }
      /* DET3: the sheriff wears his badge on his chest too (it was
         only on the car doors) — gold star + shine dot */
      if (who === 'sheriff') {
        const bx2 = -0.128, by2 = top + 0.155;
        g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.011 : 0.027; const x = bx2 + Math.cos(a) * r, y = by2 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.closePath(); l1FillInk(g, '#c9a227', 0.0045);
        g.beginPath(); g.arc(bx2, by2, 0.008, 0, 7); g.fillStyle = '#5a6b46'; g.fill();
        g.beginPath(); g.arc(bx2 - 0.008, by2 - 0.010, 0.004, 0, 7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
      }
      for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); l1FillInk(g, L.btnCol ?? '#f4ead6', 0.004); }
      if (!L.noTie) {
      const bx = 0;
      g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); l1FillInk(g, L.accent, 0.006);
      g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); l1FillInk(g, L.accent, 0.006);
      g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); l1FillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; g.fillRect(-0.014, -0.069, 0.028, 0.018);
      /* DET3: trouser crease lines + centre seam (pants were a flat block) */
      lineP([[-0.085, -0.055], [-0.085, bot - 0.004]], 0.004, 'rgba(36,23,38,0.30)');
      lineP([[0.085, -0.055], [0.085, bot - 0.004]], 0.004, 'rgba(36,23,38,0.30)');
      lineP([[0, -0.055], [0, bot - 0.004]], 0.003, 'rgba(255,255,255,0.10)');
    }
    g.restore();
    l1CelBand(g, P, 0.035, -0.02);
    g.beginPath(); P(); l1InkStroke(g);
  });
}
/* limbs: tapered sticks (dark) / big bare arms (FACE) — one canvas, ink grown under fill */
const L1_LIMB_W = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062]};
function l1LimbTex(kind, len, skinCol) {
  const [w, w1] = L1_LIMB_W[kind], col = (kind === 'bigU' || kind === 'bigF') ? skinCol : L1_LIMB;
  const Wd = w + 0.13, H = len + 0.08;
  return l1mk(`limb:${kind}:${len.toFixed(3)}:${col}`, Wd, H, Wd / 2, 0.04, 900, (g) => {
    const seg = (grow, ox, oy, c) => {
      g.beginPath();
      g.moveTo(-w / 2 - grow + ox, oy); g.lineTo(w / 2 + grow + ox, oy); g.lineTo(w1 / 2 + grow + ox, len + oy); g.lineTo(-w1 / 2 - grow + ox, len + oy); g.closePath();
      g.fillStyle = c; g.fill();
      g.beginPath(); g.arc(ox, oy, w / 2 + grow, 0, 7); g.fill();
      g.beginPath(); g.arc(ox, len + oy, w1 / 2 + grow, 0, 7); g.fill();
    };
    seg(L1_LIMB_INK * 0.6, -L1_LIMB_INK * 0.38, L1_LIMB_INK * 0.6, L1_INK);
    seg(L1_LIMB_INK * 0.58, L1_LIMB_INK * 0.38, -L1_LIMB_INK * 0.55, L1_INK);
    seg(0, 0, 0, col);
    if (kind === 'fore') { /* DET3: shirt cuff band at the wrist — the forearm was a bare stick running straight into the fist */
      g.fillStyle = '#e8dfc8'; g.fillRect(-w1 / 2 - 0.003, len - 0.030, w1 + 0.006, 0.020);
      g.fillStyle = L1_INK; g.fillRect(-w1 / 2 - 0.003, len - 0.0325, w1 + 0.006, 0.004); g.fillRect(-w1 / 2 - 0.003, len - 0.0125, w1 + 0.006, 0.004);
    }
    if (kind === 'bigU') { g.beginPath(); l1ell(g, 0.012, len * 0.45, 0.058, 0.08); g.fillStyle = col; g.fill();
      g.save(); g.beginPath(); g.rect(-0.09, -0.05, 0.19, 0.115); g.clip(); seg(0.002, 0, 0, '#ece0c6');
      g.beginPath(); g.moveTo(-w / 2 - 0.004, 0.055); g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055); g.lineWidth = 0.008; g.strokeStyle = L1_INK; g.stroke(); g.restore(); }
    if (kind === 'bigF') { g.beginPath(); l1ell(g, 0.006, len * 0.4, 0.048, 0.062); g.fillStyle = col; g.fill(); }
  });
}
/* fist hand — kit grip hand: a ball fist centred on the grip point; finger-curl
   grooves added so the wrap over a rim/bar reads at crop size */
function l1HandTex(big, skinCol) {
  const r = big ? 0.048 : 0.03, col = big ? skinCol : L1_LIMB, Wd = r * 3.4 + 0.04, H = r * 3.4 + 0.1;
  return l1mk(`hand:fist:${big}:${col}`, Wd, H, Wd / 2, r * 1.7 + 0.02, 900, (g) => {
    g.beginPath(); g.arc(-0.004, 0.014, r + L1_LIMB_INK * 0.6, 0, 7); g.fillStyle = L1_INK; g.fill();
    g.beginPath(); g.arc(0.004, 0.002, r + L1_LIMB_INK * 0.58, 0, 7); g.fillStyle = L1_INK; g.fill();
    g.beginPath(); g.arc(0, 0.008, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = big ? 0.011 : L1_LIMB_INK; g.strokeStyle = L1_INK; g.stroke();
    g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,0.72)';
    for (const dx of [-0.52, 0, 0.52]) { g.beginPath(); g.arc(dx * r, 0.008 + r * 0.18, r * 0.44, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); }
    g.beginPath(); g.arc(-r * 0.72, 0.008 - r * 0.3, r * 0.34, Math.PI * 0.9, Math.PI * 1.7); g.stroke();   /* thumb curl */
    /* DET3: knuckle highlight so the fist reads as rounded fingers, not a ball */
    g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.beginPath(); g.arc(0, 0.008 - r * 0.12, r * 0.62, Math.PI * 1.15, Math.PI * 1.55); g.stroke();
  });
}
function l1FootTex(col) {
  return l1mk(`foot2:front:${col}:1`, 0.26, 0.12, 0.11, 0.05, 900, (g) => {
    const ps = [[-0.024, -0.002], [0.024, -0.002], [0.044, 0.026], [0.03, 0.034], [-0.03, 0.034], [-0.044, 0.026]];
    g.save(); g.translate(0.004, 0.006); g.beginPath(); l1poly(g, ps); g.fillStyle = L1_INK; g.fill(); g.restore();
    g.beginPath(); l1poly(g, ps); l1FillInk(g, col, L1_LIMB_INK);
    /* DET3: sole band + crossed laces — the shoe was a plain dark blob */
    g.save(); g.beginPath(); l1poly(g, ps); g.clip();
    g.fillStyle = 'rgba(18,10,8,0.88)'; g.fillRect(-0.05, 0.0245, 0.1, 0.013);
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(-0.05, 0.0225, 0.1, 0.0022);
    g.strokeStyle = 'rgba(244,234,214,0.8)'; g.lineWidth = 0.0038;
    for (const ly of [0.001, 0.0095]) {
      g.beginPath(); g.moveTo(-0.015, ly); g.lineTo(0.015, ly + 0.005); g.stroke();
      g.beginPath(); g.moveTo(0.015, ly); g.lineTo(-0.015, ly + 0.005); g.stroke();
    }
    g.restore();
    g.beginPath(); g.moveTo(0, -0.012); g.lineTo(0, 0.004); g.lineWidth = 0.025; g.strokeStyle = col; g.stroke();
  });
}
/* ---- assembly (rig.tsx Character, front view) ---- */
const _l1unit = new THREE.PlaneGeometry(1, 1);
const _l1mats = new Map();
function l1Mat(p, face) {
  const k = p.key + (face ? ':F' : ':B');
  if (!_l1mats.has(k)) { const m = new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: !face}); _l1mats.set(k, m); }
  return _l1mats.get(k);
}
function l1Part(p, o = {}) {
  const m = new THREE.Mesh(_l1unit, l1Mat(p, !!o.face));
  m.position.set(p.w / 2 - p.ax + (o.x || 0), p.ay - p.h / 2 + (o.y || 0), o.z || 0);
  m.scale.set(p.w, p.h, 1);
  return m;
}
function l1Arm(big, skinCol, z) {
  const ua = new THREE.Group();
  ua.add(l1Part(l1LimbTex(big ? 'bigU' : 'arm', SK.UA, skinCol), {z}));
  const fore = new THREE.Group(); fore.position.set(0, -SK.UA, 0); ua.add(fore);
  fore.add(l1Part(l1LimbTex(big ? 'bigF' : 'fore', SK.FA, skinCol), {z: z + 0.001}));
  const hand = new THREE.Group(); hand.position.set(0, -SK.FA, 0); fore.add(hand);
  hand.add(l1Part(l1HandTex(big, skinCol), {z: z + 0.002}));
  return {group: ua, fore, hand};
}
function l1Leg(L, s, lift, z, far) {
  const th = new THREE.Group();
  const thP = l1Part(l1LimbTex('leg', SK.T, L.skin), {z}); thP.scale.y *= (1 - lift); th.add(thP);
  th.rotation.z = s * 0.16 * (lift > 0.5 ? 1 : 0.22);
  const shin = new THREE.Group(); shin.position.set(0, -SK.T * (1 - lift), 0); th.add(shin);
  shin.add(l1Part(l1LimbTex('shin', SK.S, L.skin), {z: z + 0.001}));
  const foot = new THREE.Group(); foot.position.set(0, -SK.S, 0); shin.add(foot);
  foot.add(l1Part(l1FootTex(L.shoe ?? '#2a1d1a'), {z: z + 0.002}));
  return th;
}
/* solve one arm onto a target in the character (inner) frame — rig armIK/applyGrip core */
function l1SolveArm(arm, s, tx, ty, bend = 1) {
  const [a, b] = l1ik(s * tx, ty, SK.SX, SK.SY, SK.UA, SK.FA, bend);   /* rig solve(): ik always in canonical +SX frame; mirroring via s on tx + render rotation */
  arm.group.rotation.z = s * a; arm.fore.rotation.z = s * b; arm.hand.rotation.z = 0;
}
function buildL1Char(who, opts = {}) {
  const L = L1_LOOKS[who], S = opts.S ?? 1.3, big = !!L.bigArms, ex = L1_EXPR[opts.expr ?? 'neutral'];
  const seated = !!opts.seated, hipY = seated ? 0 : (SK.T + SK.S + SK.FH);
  const root = new THREE.Group();
  const inner = new THREE.Group(); inner.scale.set(S, S, S); root.add(inner);
  const hips = new THREE.Group(); hips.position.y = hipY; inner.add(hips);
  if (!seated) { /* kit blob contact shadow */
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false}));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; blob.scale.set(0.27, 0.15, 1); inner.add(blob);
  }
  const lift = seated ? 0.82 : 0;
  const legL = l1Leg(L, -1, lift, 0, true); legL.position.set(-SK.HX, 0, 0); hips.add(legL);
  const legR = l1Leg(L, 1, lift, 0.0004, false); legR.position.set(SK.HX, 0, 0.0004); hips.add(legR);
  const torso = new THREE.Group(); hips.add(torso);
  torso.add(l1Part(l1BodyTex(who), {z: 0.012}));
  /* V3 fix: big arms/hands take the look's OWN skin colour — passing L1_FACE
     (near-white) made the sheriff's arms read as white bandages in shot C */
  const armL = l1Arm(big, L.skin ?? L1_FACE, 0.02); armL.group.position.set(-SK.SX, SK.SY, 0.02); torso.add(armL.group);
  const armR = l1Arm(big, L.skin ?? L1_FACE, 0.026); armR.group.position.set(SK.SX, SK.SY, 0.026); torso.add(armR.group);
  const turn = opts.turn ?? 0.22, look = opts.look ?? 0.3;
  const neck = new THREE.Group(); neck.position.set(0, SK.NECK, 0.036); torso.add(neck);
  const headG = new THREE.Group(); headG.position.set(0, SK.HC, 0); neck.add(headG);
  headG.add(l1Part(l1HeadTex(who), {face: true}));
  const faceG = new THREE.Group(); faceG.position.set(0.16 * turn, 0, 0.002); faceG.scale.set(1 - 0.22 * Math.abs(turn), 1, 1); headG.add(faceG);
  const cheekAmp = opts.expr === 'happy' ? 0.55 : 0.12;
  faceG.add(l1Part(l1CheekTex(cheekAmp), {z: 0.0008, face: true}));
  faceG.add(l1Part(l1EyesTex(ex.e), {x: look * 0.024, y: -0.004, z: 0.001, face: true}));
  faceG.add(l1Part(l1BrowsTex(ex.b), {x: look * 0.014, y: 0.066, z: 0.0015, face: true}));
  faceG.add(l1Part(l1MouthTex(ex.m), {x: look * 0.016, y: -0.112, z: 0.001, face: true}));
  faceG.add(l1Part(l1AccTex(who), {z: 0.002, face: true}));
  const hat = l1HatTex(who); if (hat) headG.add(l1Part(hat, {z: 0.006}));
  headG.rotation.z = opts.headTilt ?? 0.03;
  return {group: root, inner, hips, armL, armR, headG, who, S};
}
const sackTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#c9a05e'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(90,64,28,0.4)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 16 + i * 28); g.lineTo(512, 10 + i * 28); g.stroke(); }
  g.strokeStyle = 'rgba(90,64,28,0.25)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); const x = srand() * 512; g.moveTo(x, 0); g.lineTo(x + 8, 256); g.stroke(); }
  g.fillStyle = '#4a3418'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('SAND', 256, 118); g.font = 'bold 38px Arial'; g.fillText('100 LBS', 256, 172);
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
sackTex3.wrapS = THREE.RepeatWrapping; sackTex3.offset.x = 0.25;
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
/* ---- face control (from the Tree film's build.js: ownFace/setExpr) ---- */
function ownFace(c) {
  c.userData = c.userData || {};
  const fg = c.headG.children.find(x => x.isGroup);
  for (const m of fg.children) if (m.isMesh) m.material = m.material.clone();
  c.userData.face = { g: fg, cheek: fg.children[0], eyes: fg.children[1], brows: fg.children[2], mouth: fg.children[3] };
  try { c.userData.face.cheek.material.map = l1CheekTex(0.42).tex; } catch (e) {}
  return c.userData.face;
}
function setExpr(c, e, b, m, cheekAmp) {
  const fp = c.userData.face; if (!fp) return;
  fp.eyes.material.map = l1EyesTex(e).tex;
  fp.brows.material.map = l1BrowsTex(b).tex;
  fp.mouth.material.map = l1MouthTex(m).tex; c.userData.mouthKey = m; // ROUND 17: keep the talk system's guard in sync with expression swaps
  if (cheekAmp != null) fp.cheek.material.map = l1CheekTex(cheekAmp).tex;
}
function setExprGuard(c, e, b, m, cheekAmp) { // swap only on change (the film's exprAt discipline)
  const key = e + '/' + b + '/' + m + '/' + (cheekAmp ?? '');
  if (c.userData.exprKey === key) return; c.userData.exprKey = key; setExpr(c, e, b, m, cheekAmp);
}
function blinkTick(c, f) { // the L1 blink: eyes-plane squash on a ~3.3 s clock — a held face is never a photo
  const p = f % 100, k = p === 61 ? 0.08 : (p === 60 || p === 62) ? 0.4 : 1;
  const fp = c.userData.face; if (!fp || !fp.eyes) return;
  if (fp.eyesBaseY == null) fp.eyesBaseY = fp.eyes.scale.y;
  fp.eyes.scale.y = fp.eyesBaseY * k;
}
/* ---- ROUND 17 SPEECH: the mouth moves WITH the voice ----
   Word windows are the Whisper word timings of segments.json (frames @30fps),
   each with a syllable count. speakOpen() turns a word into syllable bumps —
   the mouth opens per syllable and closes in the gaps, so the flap lands on
   the voice's own rhythm instead of flapping randomly. Only true dialogue
   beats get it (the narrator's lines stay on held faces — and shot 4d's
   engineer famously NEVER answers: his mouth stays shut on purpose). */
const RIV_BOAST = [[357, 359, 1], [359, 363, 1], [363, 366, 1], [366, 381, 4], [381, 390, 1], [390, 394, 1], [394, 400, 2], [400, 406, 1]]; // seg 4: "Is that a locomotive or a litter box?"
const RIV_BEG = [[1712, 1714, 1], [1714, 1723, 2], [1729, 1734, 1], [1734, 1739, 2], [1739, 1744, 1], [1744, 1756, 1]]; // seg 14: "Not begging, throw only some sand!"
const ENG_SORRY = [[1771, 1780, 2], [1787, 1791, 1], [1791, 1798, 1], [1798, 1801, 1], [1801, 1804, 1], [1804, 1807, 1], [1807, 1813, 1]]; // seg 15: "Sorry, the sand is for the cat."
function speakOpen(words, f) {
  for (const [a, b, syl] of words) {
    if (f >= a - 1 && f <= b + 1) {
      const u = (f - a) / Math.max(1, b - a);
      const env = Math.pow(Math.abs(Math.sin(u * syl * Math.PI)), 0.7); // one bump per syllable
      const edge = Math.min(1, (f - a + 1) / 2, (b + 1 - f) / 2);        // soft in/out at the word's edges
      return clamp01(env * Math.max(0, edge));
    }
  }
  return 0;
}
function mouthSet(c, kind) {
  const fp = c.userData.face; if (!fp) return;
  if (c.userData.mouthKey === kind) return; c.userData.mouthKey = kind;
  fp.mouth.material.map = l1MouthTex(kind).tex;
}
function talkTick(c, f, words, base) { // drive the mouth for one speaking character; returns openness 0..1
  const o = speakOpen(words, f);
  mouthSet(c, o < 0.18 ? base : o < 0.48 ? 'talk1' : o < 0.78 ? 'talk2' : 'talk3');
  const fp = c.userData.face;
  if (fp) { if (fp.mouthBaseSY == null) fp.mouthBaseSY = fp.mouth.scale.y; fp.mouth.scale.y = fp.mouthBaseSY * (1 + 0.13 * o); } // the jaw works a little under the flap
  return o;
}
const springBack = (f, t0, rate = 0.45, decay = 8) => f > t0 ? Math.sin((f - t0) * rate) * Math.exp(-(f - t0) / decay) : 0; // follow-through: a damped settle after a move lands
function armsRest(c, lift = 0.02) { l1SolveArm(c.armR, 1, 0.31, lift, 1); l1SolveArm(c.armL, -1, -0.31, lift, 1); }
function legsRestC(c) {
  const [a, b] = c.userData.legBase || [0, 0];
  c.hips.children[0].rotation.z = a; c.hips.children[1].rotation.z = b;
  c.hips.children[0].rotation.x = 0; c.hips.children[1].rotation.x = 0;
}
function walkPose(c, phase, amp = 0.30) {
  c.hips.children[0].rotation.z = Math.sin(phase) * amp;
  c.hips.children[1].rotation.z = -Math.sin(phase) * amp;
  c.hips.children[0].rotation.x = 0; c.hips.children[1].rotation.x = 0;
}
/* ---- costume props in the kit idiom (canvas planes on the rig) ---- */
function l1GogglesTex() { // brass goggles resting on the cap band — rings + cyan glass + strap + bridge
  return l1mk('goggles:eng', 0.36, 0.14, 0.18, 0.07, 1100, (g) => {
    g.lineWidth = 0.016; g.strokeStyle = L1_INK; g.beginPath(); g.moveTo(-0.175, 0); g.lineTo(0.175, 0); g.stroke();
    for (const s of [-1, 1]) { const x = s * 0.082;
      g.beginPath(); g.arc(x, 0, 0.052, 0, 7); g.fillStyle = '#bfe3ea'; g.fill();
      g.lineWidth = 0.013; g.strokeStyle = '#c9973f'; g.stroke();
      g.lineWidth = 0.006; g.strokeStyle = L1_INK; g.stroke();
      g.beginPath(); g.arc(x - 0.016, -0.016, 0.013, 0, 7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); }
    g.lineWidth = 0.011; g.strokeStyle = '#c9973f'; g.beginPath(); g.moveTo(-0.030, 0); g.lineTo(0.030, 0); g.stroke();
  });
}
function l1ScarfTex() { // mustard neckerchief: band + knot + hanging flap
  return l1mk('scarf:eng', 0.32, 0.26, 0.16, 0.035, 1000, (g) => {
    const P = () => { g.moveTo(-0.15, -0.028); g.quadraticCurveTo(0, 0.028, 0.15, -0.028); g.lineTo(0.145, 0.018); g.quadraticCurveTo(0, 0.075, -0.145, 0.018); g.closePath(); };
    l1InkUnder(g, P, 0.7);
    g.beginPath(); P(); l1FillInk(g, '#f2b705');
    const F = () => { g.moveTo(-0.052, 0.045); g.lineTo(0.052, 0.045); g.lineTo(0.012, 0.205); g.quadraticCurveTo(0, 0.222, -0.012, 0.205); g.closePath(); };
    l1InkUnder(g, F, 0.7);
    g.beginPath(); F(); l1FillInk(g, '#f2b705');
    g.beginPath(); g.arc(0, 0.038, 0.034, 0, 7); l1FillInk(g, '#d99a06');
  });
}
function l1SockTex() { // red-white striped sock in the 'shin' limb frame (kitchen kid, shot 9)
  const [w, w1] = L1_LIMB_W.shin, len = SK.S, Wd = w + 0.13, H = len + 0.08;
  return l1mk('sock:kid', Wd, H, Wd / 2, 0.04, 900, (g) => {
    const seg = (grow, ox, oy, c) => { g.beginPath(); g.moveTo(-w / 2 - grow + ox, oy); g.lineTo(w / 2 + grow + ox, oy); g.lineTo(w1 / 2 + grow + ox, len + oy); g.lineTo(-w1 / 2 - grow + ox, len + oy); g.closePath(); g.fillStyle = c; g.fill();
      g.beginPath(); g.arc(ox, oy, w / 2 + grow, 0, 7); g.fill(); g.beginPath(); g.arc(ox, len + oy, w1 / 2 + grow, 0, 7); g.fill(); };
    seg(L1_LIMB_INK * 0.6, -L1_LIMB_INK * 0.38, L1_LIMB_INK * 0.6, L1_INK);
    seg(L1_LIMB_INK * 0.58, L1_LIMB_INK * 0.38, -L1_LIMB_INK * 0.55, L1_INK);
    seg(0, 0, 0, '#f4ead6');
    g.fillStyle = '#c23b2e';
    for (let y = 0.014; y < len - 0.012; y += 0.052) { const hw = (w + (w1 - w) * (y / len)) / 2; g.fillRect(-hw, y, hw * 2, 0.024); }
  });
}
function dressEngineer(c) { // goggles on the cap band + neckerchief at the neck (both instances)
  const gog = l1Part(l1GogglesTex(), { z: 0.0068 }); gog.position.y += 0.148; c.headG.add(gog);
  const scarf = new THREE.Group(); scarf.position.set(0, 0.478, 0.016); c.hips.children[2].add(scarf); scarf.add(l1Part(l1ScarfTex(), {}));
  return scarf;
}
/* ---- adapters: the L1 rig behind this file's established character interface ----
   Landmarks (grp-local, standing): feet at 0, hips at 0.632, head centre at 1.744 —
   the round-11 landmarks, so shots 1–3 choreography carries over. */
function charAdapter(c) {
  const torso = c.hips.children[2];
  return { grp: c.group, char: c, spine: torso, torso: torso.children[0], headG: c.headG,
    armL: { grp: c.armL.group, foreG: c.armL.fore }, armR: { grp: c.armR.group, foreG: c.armR.fore },
    legL: c.hips.children[0], legR: c.hips.children[1],
    headBaseY: c.headG.position.y, hipBaseY: c.hips.position.y,
    headCentre: (SK.T + SK.S + SK.FH + SK.NECK + SK.HC) * c.S };
}
function makeEngineer() {
  const c = buildL1Char('engineer', { seated: false, expr: 'neutral', S: 1.6, turn: 0.12, look: 0.22, headTilt: 0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  scene.add(c.group);
  c.group.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(c.group); c.inner.position.y -= bb.min.y; // feet land exactly on grp-local 0
  const A = charAdapter(c);
  const scarf = dressEngineer(c);
  const sack = makeSack(); sack.scale.setScalar(0.625); A.spine.add(sack); // scale: torso-inner units -> the round-13 world size
  return { ...A, scarf, sack };
}
const ENG = makeEngineer();
function makeRival() {
  const c = buildL1Char('rival', { seated: false, expr: 'neutral', S: 1.26, turn: 0.06, look: -0.3, headTilt: -0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  setExpr(c, 'lid', 'angry', 'smile', 0.12); // the held mocking grin: half-lids, slanted sly brows, smile under the handlebar
  scene.add(c.group); c.group.visible = false;
  return charAdapter(c);
}
const RIV = makeRival();
function seatRival(bobY = 0) { // place RIV in red's cab window from red's ACTUAL transform (slope-safe, shots 6-8/11b/12)
  red.group.updateMatrixWorld(true);
  const wc = new THREE.Vector3(-1.95, 2.74, -1.045); red.group.localToWorld(wc); // window centre, red-group space (ROUND 16: z pulled 0.06 out of the cab — with the deeper backdrop his whole face stack now keeps clear of it in every pose, crack included)
  const th = red.group.rotation.z, upX = -Math.sin(th), upY = Math.cos(th), d = RIV.headCentre + bobY;
  RIV.grp.position.set(wc.x - upX * d, wc.y - upY * d, wc.z);
  RIV.grp.rotation.set(0, Math.PI, th);
}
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


// ---- ROUND 14 SETS & PROPS for shots 4-13 (hill pass, leaves, kitchen, cab lever, cat-open) ----
const SLOPE_A = Math.atan(0.25);
const slopeY = (x) => Math.max(0, x - 20) * 0.25; // the pass: rail-head height along the climb
const hillSet = (() => { // an inclined track section for the hill shots (6 / 11b), hidden otherwise
  const g = new THREE.Group(); scene.add(g);
  const tilt = new THREE.Group(); tilt.position.set(20, 0, 0); tilt.rotation.z = SLOPE_A; g.add(tilt);
  const bank = box(48, 0.5, 34, new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 1 }), 23, -0.55, 1.8, tilt); bank.castShadow = false;
  for (const tz of [0, 3.6]) {
    const strip = box(46, 0.3, 5.8, new THREE.MeshStandardMaterial({ map: gravelTex(20), roughness: 1 }), 23, -0.16, tz, tilt); strip.castShadow = false;
    for (const dz of [-0.72, 0.72]) { const r = box(46, 0.07, 0.13, M.steel, 23, 0.0, tz + dz, tilt); r.castShadow = false; }
  }
  const slopeCanopyGeo = new THREE.IcosahedronGeometry(1.55, 1);
  { const cp = slopeCanopyGeo.attributes.position; for (let i = 0; i < cp.count; i++) { const j = 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 78.233)); cp.setXYZ(i, cp.getX(i) * j, cp.getY(i) * j * 0.92, cp.getZ(i) * j); } slopeCanopyGeo.computeVertexNormals(); }
  const slopeLeafM = new THREE.MeshStandardMaterial({ map: noiseTex('#466e2a', ['#3f6b26', '#557f36', '#2c4f1c', '#8fae4a'], 2200), roughness: 1 });
  for (let i = 0; i < 7; i++) { // trees standing on the bank
    const tx = 4 + i * 6.5, tz = i % 2 ? 8.5 : -5.5, sc = 0.8 + (i % 3) * 0.3;
    cyl(0.09 * sc, 0.15 * sc, 2.3 * sc, M.woodDark, tx, 1.15 * sc, tz, tilt);
    const cn = new THREE.Mesh(slopeCanopyGeo, slopeLeafM); cn.position.set(tx, (2.3 + 1.15) * sc, tz); cn.scale.setScalar(sc); cn.castShadow = true; tilt.add(cn);
  }
  g.visible = false; return g;
})();
const leaves = (() => { // wet-leaf carpet for shot 8: instanced leaf cards on the ballast
  const N = 260, geo = new THREE.PlaneGeometry(0.17, 0.13);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, mat, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3(1, 1, 1), cc = new THREE.Color();
  const pal = ['#b5561f', '#c96a24', '#a83e1c', '#d18a2d', '#8f5a1e'];
  const rng = mulberry32(555111);
  for (let i = 0; i < N; i++) {
    pv.set(-9 + rng() * 17, 0.045 + rng() * 0.02, -1.6 + rng() * 8.4);
    e.set(-Math.PI / 2 + (rng() - 0.5) * 0.5, 0, rng() * 3.1); q.setFromEuler(e);
    m4.compose(pv, q, sv); im.setMatrixAt(i, m4); im.setColorAt(i, cc.set(pal[(rng() * pal.length) | 0]));
  }
  im.instanceColor.needsUpdate = true; im.visible = false; scene.add(im); return im;
})();
const blurDisc = (() => { // motion-blur disc over the spinning driver (shot 10)
  const tex = textTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(16,18,22,0.30)'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.strokeStyle = 'rgba(200,205,215,0.35)'; g.lineWidth = 7;
    for (let i = 0; i < 9; i++) { const a = i * 0.7; g.beginPath(); g.arc(128, 128, 40 + i * 10, a, a + 1.15); g.stroke(); } });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.98, 36), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.visible = false; m.renderOrder = 4; scene.add(m); return m;
})();
/* the kitchen set (shot 9) — its own corner of the world */
const kitchen = new THREE.Group(); kitchen.position.set(60, 0, -40); scene.add(kitchen);
let KID = null;
{
  const checkTex = textTex(512, 512, (g) => { const n = 8, s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#2f7d7a' : '#e9e4d8'; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(20,30,30,0.25)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); } });
  checkTex.wrapS = checkTex.wrapT = THREE.RepeatWrapping; checkTex.repeat.set(2, 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; kitchen.add(floor);
  const wall = box(10, 4.4, 0.2, new THREE.MeshStandardMaterial({ map: (() => { const S0 = _seed; const t = noiseTex('#eadfc6', ['#e0d0ae', '#f4ecd8', '#d5c298', '#e8dcbc'], 2400); _seed = S0; return t; })(), roughness: 0.95 }), 0, 2.2, -3.4, kitchen); wall.castShadow = false; // ROUND 17: plaster grain, not a flat fill (noiseTex srand-shielded: r16's wall was flat M.paper with no srand use — the grain must not shift the stream)
  const cabM = new THREE.MeshStandardMaterial({ map: woodTex('#efe3c8', '#d8c9a4', '#faf2dc', 3), roughness: 0.8 });
  for (let i = 0; i < 4; i++) { const cb = box(1.7, 1.9, 0.55, cabM, -3.3 + i * 1.85, 0.95, -3.05, kitchen); inkEdges(cb, 0.3); }
  const counter = box(7.6, 0.1, 0.75, M.woodDark, -0.35, 1.95, -3.0, kitchen);
  for (let i = 0; i < 3; i++) { const ub = box(1.7, 1.1, 0.4, cabM, -3.3 + i * 1.85, 3.3, -3.15, kitchen); inkEdges(ub, 0.3); }
  /* window with yellow curtains on the back wall */
  const winF = box(1.9, 1.5, 0.08, M.woodDark, 2.9, 2.9, -3.28, kitchen); winF.castShadow = false;
  const winG = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.26), new THREE.MeshBasicMaterial({ color: 0xbfe0ee })); winG.position.set(2.9, 2.9, -3.22); kitchen.add(winG);
  const curtM = new THREE.MeshStandardMaterial({ map: textTex(128, 128, (g) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 16) { g.fillStyle = 'rgba(160,110,10,0.35)'; g.fillRect(x, 0, 5, 128); g.fillStyle = 'rgba(255,240,180,0.4)'; g.fillRect(x + 8, 0, 4, 128); } }), roughness: 0.9 }); // ROUND 17: curtain fold stripes, not a flat fill
  box(0.42, 1.5, 0.06, curtM, 2.12, 2.9, -3.18, kitchen).castShadow = false;
  box(0.42, 1.5, 0.06, curtM, 3.68, 2.9, -3.18, kitchen).castShadow = false;
  box(2.0, 0.3, 0.06, curtM, 2.9, 3.62, -3.18, kitchen).castShadow = false;
  /* the red kettle on the counter */
  const ket = new THREE.Group(); ket.position.set(-1.9, 2.0, -3.0); kitchen.add(ket);
  const ketM = new THREE.MeshStandardMaterial({ color: 0xc23b2e, roughness: 0.35, metalness: 0.4 });
  cyl(0.16, 0.19, 0.3, ketM, 0, 0.15, 0, ket);
  const spout = cyl(0.02, 0.045, 0.22, ketM, 0.2, 0.24, 0, ket); spout.rotation.z = -0.7;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18, Math.PI), M.black); handle.position.set(0, 0.32, 0); ket.add(handle);
  /* the kid — the L1 character system again (SPEC: same system for every character) */
  const kidC = buildL1Char('kid', { seated: false, expr: 'shock', S: 1.3, turn: 0, look: 0, headTilt: 0.05 });
  ownFace(kidC); kidC.userData.legBase = [kidC.hips.children[0].rotation.z, kidC.hips.children[1].rotation.z];
  for (const legG of [kidC.hips.children[0], kidC.hips.children[1]]) { const shin = legG.children.find(x => x.type === 'Group'); const sm = shin.children.find(x => x.isMesh); if (sm) sm.material = l1Mat(l1SockTex(), false); }
  kidC.group.position.set(0, 0, 0.8); kitchen.add(kidC.group);
  kidC.group.updateMatrixWorld(true);
  const kbb = new THREE.Box3().setFromObject(kidC.group); kidC.inner.position.y -= kbb.min.y;
  KID = { grp: kidC.group, char: kidC, headG: kidC.headG };
}
/* the blue cab: lever + the seated engineer (ENG2) for shots 11-13 */
const lever = new THREE.Group(); lever.position.set(-1.60, 1.02, 0.42); blue.body.add(lever);
box(0.16, 0.1, 0.16, M.black, 0, 0.05, 0, lever);
const leverStick = new THREE.Group(); leverStick.position.set(0, 0.1, 0); lever.add(leverStick);
cyl(0.025, 0.025, 0.5, M.steel, 0, 0.25, 0, leverStick);
const lknob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), M.red); lknob.position.set(0, 0.52, 0); lknob.castShadow = true; leverStick.add(lknob);
const ENG2 = (() => {
  const c = buildL1Char('engineer', { seated: true, expr: 'neutral', S: 1.12, turn: 0.12, look: 0.18, headTilt: 0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  const scarf2 = dressEngineer(c);
  setExpr(c, 'lid', 'flat', 'line', 0.1);
  c.group.position.set(-1.98, 1.16, 0.97); c.group.rotation.y = 0.12; blue.body.add(c.group); c.group.visible = false; // ROUND 16: seated AT the window like the rival (z 0.28 left him 0.70 behind the cab backdrop plane, which rendered him invisible in shots 4d/11/12/13 — the window read as an empty black arch)
  const torso = c.hips.children[2];
  return { grp: c.group, char: c, headG: c.headG, spine: torso, scarf: scarf2 }; // ROUND 17: scarf exposed for follow-through on the lever pull
})();
/* the cat with its mouth open (shot 13) — the dome cat card, mouth painted over the muzzle */
const texCatOpen = (() => { const [cv, g] = cnv(512, 512); g.drawImage(texCat.image, 0, 0);
  g.fillStyle = '#59222d'; g.beginPath(); g.ellipse(256, 304, 27, 33, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1420'; g.stroke();
  g.fillStyle = '#c25a5a'; g.beginPath(); g.ellipse(256, 320, 15, 10, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const catOpen = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: texCatOpen, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; })();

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
let capPrev = '__', capPunchF = -100; // ROUND 17 HOOK: each fresh caption word lands with a scale punch (see update())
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
/* ROUND 14 overlay: route graph (shots 5-8), GRIP badges (shots 10/11), subscribe pill (shot 13) */
function graphTexture(hi) {
  return textTex(600, 230, (g) => {
    g.beginPath(); g.roundRect(6, 6, 588, 218, 26); g.fillStyle = 'rgba(13,24,38,0.94)'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.65)'; g.stroke();
    const base = 168, peaks = [[130, 62], [300, 46], [470, 72]], prof = [[26, base], [70, 120], [130, 62], [215, 128], [300, 46], [385, 122], [470, 72], [540, 118], [574, base]];
    if (hi >= 1 && hi <= 3) { const [cx] = peaks[hi - 1]; g.save(); g.beginPath(); g.rect(cx - 88, 0, 176, 230); g.clip();
      g.beginPath(); g.moveTo(26, 230); for (const [x, y] of prof) g.lineTo(x, y); g.lineTo(574, 230); g.closePath(); g.fillStyle = 'rgba(245,197,66,0.85)'; g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(prof[0][0], prof[0][1]); for (const [x, y] of prof.slice(1)) g.lineTo(x, y);
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.stroke();
    g.font = '900 40px Arial'; g.textAlign = 'center'; g.fillStyle = '#ffffff';
    peaks.forEach(([x], i) => g.fillText(String(i + 1), x, 208));
    const dot = (x, y, col) => { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = '#101c2c'; g.stroke(); };
    if (hi >= 1 && hi <= 3) { const [px, py] = peaks[hi - 1]; dot(px, py - 16, '#e23b3b'); dot(hi > 1 ? peaks[hi - 2][0] : 52, hi > 1 ? peaks[hi - 2][1] - 16 : 150, '#3f8fd2'); }
  });
}
const graphPlane = oPlane(440, 169, -60, 462); graphPlane.renderOrder = 3; graphPlane.visible = false;
const graphTexs = [null, graphTexture(1), graphTexture(2), graphTexture(3)];
function gripBadge(ok) {
  const p = oPlane(330, 118, 150, 292);
  p.material.map = textTex(660, 236, (g) => { g.beginPath(); g.roundRect(8, 8, 644, 220, 100); g.fillStyle = ok ? '#1d7a3a' : '#b3232e'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#fff'; g.font = '900 102px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ok ? 'GRIP ✓' : 'GRIP ✗', 330, 124); });
  p.visible = false; p.renderOrder = 3; return p;
}
const badgeGripV = gripBadge(true), badgeGripX = gripBadge(false);
const subPill = oPlane(430, 84, 0, 548);
subPill.material.map = textTex(860, 168, (g) => { g.beginPath(); g.roundRect(6, 6, 848, 156, 78); g.fillStyle = '#e62117'; g.fill(); g.fillStyle = '#fff'; g.font = '900 72px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Subscribe for more', 430, 88); });
subPill.visible = false; subPill.renderOrder = 3;
const CAPS = [[0, 'He poured'], [0.5, 'a ton'], [0.74, 'of sand'], [1.14, 'into a'], [1.52, 'brand new'], [1.98, 'locomotive'], [2.48, 'and ran'], [2.88, 'pipes from'], [3.48, 'it down'], [3.64, 'to his own'], [4.14, 'wheels.'], [4.7, 'You see,'], [5.12, 'engineers'], [5.34, 'here are'], [5.96, 'paid by'], [6.46, 'the ton,'], [6.92, 'and that'], [7.26, 'sand is a'], [7.92, 'ton'], [8.16, 'he hauls'], [8.6, 'for free.'], [9.3, 'The top'], [9.86, 'engineer leans'], [10.4, 'out of the'], [10.62, 'biggest engine'], [11.14, 'on the line.'], [11.9, 'Is that'], [12.3, 'a locomotive'], [12.9, 'or a litter'], [13.35, 'box?'],
  [13.6, ''],
  [13.94, 'His own engine'],
  [14.54, 'carries only coal'],
  [15.38, 'and water,'],
  [16.04, 'so all summer'],
  [16.7, 'he\'s first over'],
  [17.52, 'the pass,'],
  [17.96, ''],
  [18.16, 'and the man'],
  [18.46, 'with the sand'],
  [18.96, 'never answers.'],
  [19.84, ''],
  [20.14, 'Then one grey'],
  [20.9, 'autumn morning they'],
  [21.7, 'get the same'],
  [22.24, 'run, 40 cars'],
  [23.2, 'over three hills.'],
  [24.2, ''],
  [24.44, 'The first hill'],
  [24.9, 'is still dry,'],
  [25.7, 'so the big'],
  [26.08, 'engine storms up'],
  [26.94, 'and leaves the'],
  [27.46, 'litter box far'],
  [28.12, 'behind. On the'],
  [28.88, 'second it starts'],
  [29.56, 'to drizzle,'],
  [30.12, ''],
  [30.32, 'and his wheels'],
  [30.7, 'spin and spit'],
  [31.68, 'sparks,'],
  [32.12, ''],
  [32.34, 'but he just'],
  [32.68, 'grins because he'],
  [33.48, 'thinks she\'s too'],
  [34.36, 'strong for the'],
  [35.0, 'rails.'],
  [35.24, ''],
  [35.54, 'On the third,'],
  [36.06, ''],
  [36.34, 'wet leaves cover'],
  [36.92, 'the track,'],
  [37.54, 'and halfway up,'],
  [38.3, 'his wheels spin'],
  [38.84, 'faster than ever'],
  [39.7, 'while the trains'],
  [40.28, 'stand still.'],
  [40.98, ''],
  [41.4, 'Ever run across'],
  [41.94, 'a kitchen floor'],
  [42.54, 'and socks?'],
  [43.0, ''],
  [43.32, 'Your legs are'],
  [43.74, 'going, but you\'re'],
  [44.46, 'not. That\'s a'],
  [45.14, 'steel wheel on'],
  [46.0, 'a wet steel'],
  [46.62, 'rail, all that'],
  [47.48, 'power and nothing'],
  [48.5, 'to push against.'],
  [49.16, ''],
  [49.36, 'Behind him,'],
  [49.98, 'the man with'],
  [50.36, 'the sand pulls'],
  [50.94, 'a lever,'],
  [51.38, ''],
  [51.58, 'a trickle falls'],
  [52.12, 'in front of'],
  [52.56, 'every wheel,'],
  [53.36, 'and his 40'],
  [53.82, 'cars walk straight'],
  [54.7, 'up the hill'],
  [55.14, 'while the top'],
  [55.78, 'engineer slides back'],
  [56.74, 'down. Not begging,'],
  [57.62, 'throw only some'],
  [58.14, 'sand!'],
  [58.58, ''],
  [59.02, 'Sorry,'],
  [59.38, ''],
  [59.58, 'the sand is'],
  [60.02, 'for the cat.'] ];
function captionAt(t) { let s = ''; for (const [st, tx] of CAPS) if (t >= st) s = tx; return s; }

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
function setTenderXray(k) { const T = red.tender; if (!T) return; T.body.material = k > 0.03 ? T.xrayMat : T.bodyMat; T.coalBox.material.opacity = 0.85 * k; T.tank.material.opacity = 0.8 * k; }
function billboard(m) { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); }
/* ================= ROUND 15: camera rig + neck/body drivers =================
   Built to build/BREAKDOWN.md (the reference, measured at 0.5 s density).
   CAMERA LAW: the camera is never locked and never inside geometry. Every
   shot's camera is a keyframed track (camEval) or a train-following track,
   finished through finishCam(), which adds a small continuous drift (a held
   frame is a dead frame) and then runs camGuard(), which pushes the camera
   out of both locos' boiler/cab volumes — the round-14 shot-10 camera sat
   INSIDE the blue boiler; that class of failure is now structurally
   impossible, not just tuned away.
   NECK/BODY LAW: heads move on the L1 rig's real neck joint (the group that
   carries headG): driveHead() sets neck yaw (turn) + pitch (nod) + head roll
   and slides the face parts with the turn (the kit's own parallax), while the
   spine/hips carry leans, ride bob and effort. Beats come from BREAKDOWN.md. */
function pulse(f, c, w) { const d = (f - c) / w; return Math.exp(-d * d); } // a soft beat bump centred at frame c
const rideVib = (f, amp = 0.008) => amp * (Math.sin(f * 0.85) + 0.6 * Math.sin(f * 1.7 + 1.3)); // engine chuff vibration (~2-4 Hz)
function driveHead(c, yaw, pitch, roll, bob = 0) {
  const neck = c.headG.parent, fg = c.headG.children.find(x => x.isGroup);
  neck.rotation.y = yaw; neck.rotation.x = pitch;
  c.headG.rotation.set(0, 0, roll);
  if (fg) { if (fg.userData.baseX == null) fg.userData.baseX = fg.position.x; fg.position.x = fg.userData.baseX + yaw * 0.09; } // face slides with the turn (kit parallax)
  if (c.userData.headBaseY == null) c.userData.headBaseY = c.headG.position.y;
  c.headG.position.y = c.userData.headBaseY + bob;
}
function camEval(keys, f) { // keys: [[frame, [px,py,pz], [lx,ly,lz]], ...] — smoothstep between keys, clamped outside
  if (f <= keys[0][0]) return [new THREE.Vector3(...keys[0][1]), new THREE.Vector3(...keys[0][2])];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = ease((f - a[0]) / Math.max(1, b[0] - a[0])); return [V3(a[1], b[1], k), V3(a[2], b[2], k)]; }
  }
  const last = keys[keys.length - 1]; return [new THREE.Vector3(...last[1]), new THREE.Vector3(...last[2])];
}
const _cgA = new THREE.Vector3(), _cgB = new THREE.Vector3(), _cgC = new THREE.Vector3(), _cgP = new THREE.Vector3();
function camGuard(p) { // push p out of both locos: boiler = capsule around the boiler axis, cab = sphere
  for (const L of [blue, red]) {
    const s = L.group.scale.x;
    L.group.updateMatrixWorld(true);
    const a = L.group.localToWorld(_cgA.set(-0.9, 2.30, 0)), b = L.group.localToWorld(_cgB.set(3.6, 2.30, 0));
    const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
    let u = ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / Math.max(1e-6, abx * abx + aby * aby + abz * abz); u = Math.max(0, Math.min(1, u));
    _cgP.set(a.x + abx * u, a.y + aby * u, a.z + abz * u);
    const dx = p.x - _cgP.x, dy = p.y - _cgP.y, dz = p.z - _cgP.z, d = Math.hypot(dx, dy, dz), R = 1.34 * s;
    if (d < R) { if (d < 1e-4) p.y = _cgP.y + R; else { const k = R / d; p.set(_cgP.x + dx * k, _cgP.y + dy * k, _cgP.z + dz * k); } }
    const c = L.group.localToWorld(_cgC.set(-1.95, 2.27, 0));
    const ex = p.x - c.x, ey = p.y - c.y, ez = p.z - c.z, e = Math.hypot(ex, ey, ez), RC = 1.58 * s;
    if (e < RC && e > 1e-4) { const k = RC / e; p.set(c.x + ex * k, c.y + ey * k, c.z + ez * k); }
  }
  if (p.y < 0.5) p.y = 0.5;
  return p;
}
function finishCam(f, pos, look, drift = 1) { // drift: the camera breathes on every shot (amplitude scaled per shot); then the guard; then commit
  const p = pos.isVector3 ? pos.clone() : new THREE.Vector3(...pos);
  const l = look.isVector3 ? look.clone() : new THREE.Vector3(...look);
  if (drift > 0) { const a = 0.03 * drift;
    p.x += a * Math.sin(f * 0.021 + 1.7); p.y += 0.8 * a * Math.sin(f * 0.017 + 0.4); p.z += a * Math.sin(f * 0.019 + 3.1);
    l.x += 0.6 * a * Math.sin(f * 0.023); l.y += 0.5 * a * Math.sin(f * 0.026 + 2.0); }
  camGuard(p);
  camera.position.copy(p); camera.lookAt(l);
  sun.target.position.set(p.x * 0.3, 0, p.z * 0.3); // shadow frustum follows the action, sun DIRECTION unchanged
}
function engIdle(f, t) { // ROUND 14: the L1 film's alive layer — breath bob on the hips,
  // a whisper of sway, the face state for the beat, and the blink. A held pose is never a photo.
  const br = Math.sin(f * 0.115 + 2.7);
  ENG.char.hips.position.y = ENG.hipBaseY + 0.006 * br;
  ENG.grp.rotation.z = 0.010 * Math.sin(f * 0.09);
  if (f < 132) setExprGuard(ENG.char, 'lid', 'flat', 'line', 0.10); // the pour: calm half-lid smug (round-11 spec face)
  else setExprGuard(ENG.char, 'lid', 'up', 'smile', 0.30);          // the standing beats: a content smile
  blinkTick(ENG.char, f);
}
function update(f) {
  const t = f / FPS;
  setCaption(captionAt(t));
  if (capCurrent !== capPrev) { capPrev = capCurrent; capPunchF = f; } // ROUND 17 HOOK: a fresh word PUNCHES in (scale pop decaying over ~5 frames) instead of fading — the first word hits with the first voice beat at f0
  { const pk = 1 + 0.20 * Math.exp(-Math.max(0, f - capPunchF) / 5); capPlane.scale.set(pk, pk, 1); }
  if (tuftsMeshRef.shader) tuftsMeshRef.shader.uniforms.uTime.value = t; // round-15: grass wind clock (deterministic in f)
  blue.group.position.x = 0; cars.position.x = 0; setXray(0, f);
  ENG.grp.visible = true; ENG.sack.visible = true; RIV.grp.visible = false; tuftsMeshRef.tufts.visible = true;
  badgeTon.visible = badgeZero.visible = badgePaid.visible = false;
  renderer.toneMappingExposure = 1.18; applySeason('summer'); setTenderXray(0);
  blue.group.rotation.set(0, 0, 0); blue.group.position.y = 0; red.group.rotation.set(0, 0, 0); red.group.position.y = -0.043; red.group.position.x = -17; // round-15: red's home (shots that show him set x explicitly — chunk-seek safe)
  cars.rotation.set(0, 0, 0); cars.position.y = 0; wmPlane.position.x = -185;
  ENG.grp.rotation.set(0, 0, 0); ENG.grp.scale.setScalar(0.8); ENG.spine.rotation.set(0, 0, 0); ENG.torso.rotation.z = 0; // round-15: full pose reset — every shot poses from zero
  ENG.legL.rotation.z = 0; ENG.legR.rotation.z = 0; ENG.legR.position.y = 0; armsRest(ENG.char); legsRestC(ENG.char);
  RIV.spine.rotation.set(0, 0, 0); ENG2.spine.rotation.set(0, 0, 0);
  ENG2.grp.visible = false; catCard.visible = false; catOpen.visible = false;
  hillSet.visible = false; leaves.visible = false; blurDisc.visible = false;
  graphPlane.visible = false; badgeGripX.visible = badgeGripV.visible = false; subPill.visible = false;
  rainSys.update(f, 0, 0, 0); sparkSys.update(f, null, 0); pourStream.update(f, null, 0); trickleStream.update(f, null, 0); landDust.update(f, null, 0);
  leverStick.rotation.z = 0;
  domeGlow.material.opacity = 0; domeLight.intensity = 0; domePuff.material.opacity = 0;
  blue.nodes.forEach(nd => nd.material.emissiveIntensity = 1.1);
  blue.halos.forEach(hs => hs.material.opacity = 0);
  smokes.forEach(s => s.material.opacity = 0);
  if (f < 80) { // 1a SAND POUR — the pour pose HELD from f0 (round-11 retime), GRIP-LOCKED sack, stream measured from the sack mouth
    const [cp, cl] = camEval([[0, [-4.9, 4.35, 7.9], [1.0, 3.72, 0]], [30, [-4.15, 4.12, 6.6], [1.05, 3.70, 0]], [60, [-3.62, 3.86, 6.02], [1.12, 3.65, 0]], [79, [-3.5, 3.75, 5.9], [1.15, 3.62, 0]]], f); // BREAKDOWN 1a: slow push-in with a slight arc, never static — ROUND 17 HOOK ("hook harder"): the push now STARTS wide and drives ~25% tighter across the first 2 s, the engineer big in frame from f0; the same arc continues to the round-16 end key
    ENG.grp.position.set(0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); // feet on the steam-dome top (world 3.47 after the body lift)
    engIdle(f, t); // idle FIRST — the pose below overrides its channels
    // ROUND 11 RETIME — the extracted reference pour is a HELD POSE: he OPENS the shot
    // already pouring (sack tipped, stream running from f0), with only a gentle bob/sway.
    const bobA = Math.sin(f * 0.073 + 1.2), bobB = Math.sin(f * 0.11), bobC = Math.sin(f * 0.11 + 0.5);
    ENG.grp.position.y = 3.47 + 0.008 * bobA; // gentle bob (the reference sways a few px, nothing more)
    ENG.grp.position.x = 0.28; // the round-10 end position (body shifted toward the dome), held from f0
    ENG.grp.rotation.x = 0;
    ENG.grp.rotation.z = -0.20 + 0.012 * Math.sin(f * 0.09); // the held group lean toward the dome + idle sway
    ENG.spine.rotation.x = 0.34 + 0.015 * bobB; // the held spine bend with a breath of sway
    ENG.spine.rotation.z = -0.12;
    ENG.legL.rotation.z = 0.05; ENG.legL.position.y = 0;
    ENG.legR.rotation.z = -0.13; ENG.legR.position.y = -0.024; // the stepped foot on the dome's edge curve
    const tilt = 0.95 + 0.03 * bobC;
    ENG.sack.visible = true; ENG.sack.position.set(0.3625, 0.2925, 0.10); ENG.sack.rotation.z = tilt;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    l1SolveArm(ENG.char.armR, 1, 0.3625 + 0.15 * ct, 0.2925 + 0.15 * st, 1); // right hand -> sack top-right corner
    l1SolveArm(ENG.char.armL, -1, 0.3625 - 0.15 * ct, 0.2925 - 0.15 * st, 1); // left hand -> sack top-left corner
    // BREAKDOWN 1a neck beat: head pitched DOWN at the dome mouth the whole pour (he
    // watches the stream), chin tucked, one small nod on "into a" (f34).
    driveHead(ENG.char, -0.20, 0.16 + 0.07 * pulse(f, 36, 7), -0.22 + 0.01 * Math.sin(f * 0.13), 0.006 * bobB);
    ENG.torso.rotation.z = -0.10; // a little extra torso curl on top of the spine bend
    ENG.scarf.rotation.z = -0.5 + 0.06 * Math.sin((f - 7) * 0.13); // lagged follow-through
    syncRod(blue);
    const act = seg01(f, -6, 2); // round-11: the stream runs from f0 and is still running at the cut — ROUND 17 HOOK: the window is shifted so f0 ALREADY pours at ~85% (the old seg01(f,0,5) was exactly 0 at frame 0 — the first frame had no stream at all); full strength by f2
    // ROUND 14 STREAM (particle-system skill): 700 grains on gravity-integrated ballistic arcs.
    if (act > 0.02) {
      ENG.grp.updateMatrixWorld(true);
      const mth = ENG.sack.localToWorld(new THREE.Vector3(0, -0.63, 0)); // the sack's mouth, in world space (measured, not guessed)
      const tgt = new THREE.Vector3(1.25, 3.62, 0.12); // the dome mouth
      pourStream.update(f, [{ o: mth, t: tgt, T: 0.52 }], act);
      landDust.update(f, tgt, act);
      domeGlow.material.opacity = 0.16 * act * (0.8 + 0.2 * Math.sin(f * 0.6)); domeLight.intensity = 1.4 * act;
      const ps = 0.55 + 0.3 * Math.sin(f * 0.45) + 0.12 * Math.sin(f * 1.7); domePuff.scale.set(ps, ps * 0.72, 1); domePuff.material.opacity = 0.4 * act; }
    smokes.forEach((s, i) => { const ph = ((f * 0.55 + i * 13) % 52) / 52; s.position.set(2.95 + ph * 1.2, 4.12 + ph * 2.3, -ph * 0.5); const sc = 0.6 + ph * 1.7; s.scale.set(sc, sc, 1); s.material.opacity = 0.26 * (1 - ph); }); // smoke leaves the lifted stack top (world ≈4.05)
    finishCam(f, cp, cl, 0.7);
  } else if (f < 132) { // 1b WHEEL + PIPES — bulb nodes pulse in sequence (eased), slow push down the boiler side to the driver
    const [cp, cl] = camEval([[80, [4.0, 2.35, 5.5], [0.55, 0.92, 0]], [131, [3.7, 2.15, 5.0], [0.55, 0.92, 0]]], f);
    ENG.grp.visible = false; syncRod(blue);
    blue.nodes.forEach((nd, i) => { const on = seg01(f, 86 + i * 9, 100 + i * 9); nd.material.emissiveIntensity = 0.45 + on * 1.5; blue.halos[i].material.opacity = on * (0.16 + 0.07 * Math.sin(f * 0.5 + i * 1.3)); const hs = 0.3 + on * 0.14; blue.halos[i].scale.set(hs, hs, 1); });
    const dact = seg01(f, 88, 102) * (1 - seg01(f, 124, 131));
    if (dact > 0.02) { blue.body.updateMatrixWorld(true);
      const o1 = blue.body.localToWorld(new THREE.Vector3(1.8, 0.02, 0.8)), o2 = blue.body.localToWorld(new THREE.Vector3(-0.8, 0.02, 0.8));
      trickleStream.update(f, [{ o: o1, t: new THREE.Vector3(1.85, RAIL_TOP + 0.01, 0.72), T: 0.30 }, { o: o2, t: new THREE.Vector3(-0.75, RAIL_TOP + 0.01, 0.72), T: 0.30 }], dact); }
    finishCam(f, cp, cl, 0.5);
  } else if (f < 207) { // 2a AERIAL — train rolls off (eased), engineer standing, PAID badge
    const [cp, cl] = camEval([[132, [-3.5, 6.0, 9.0], [-1.5, 0.85, 1.2]], [206, [-10.5, 10.0, 15.0], [-1.5, 0.85, 1.2]]], f); // BREAKDOWN 2a: pull-back + rise over the station
    const roll = easeIO(clamp01((f - 150) / 56)) * 3.2; blue.group.position.x = -roll; cars.position.x = -roll;
    blue.wheels.forEach(w => w.userData.spin(-roll / 0.8)); cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-roll / 0.42); })); syncRod(blue);
    ENG.grp.position.set(0.15 - roll, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.armR.grp.rotation.z = 2.45 + 0.06 * Math.sin(f * 0.14); ENG.armR.foreG.rotation.z = -0.25; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1;
    driveHead(ENG.char, 0.30, 0.02, 0.03 * Math.sin(f * 0.1)); // BREAKDOWN 2a: head turned toward the cars he is showing
    ENG.scarf.rotation.z = -0.2 + 0.07 * Math.sin((f - 5) * 0.15);
    engIdle(f, t);
    badgePaid.visible = f >= 178; if (badgePaid.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 178, 190)); badgePaid.scale.set(bs, bs, 1); }
    smokes.forEach((s, i) => { const ph = ((f * 0.9 + i * 14) % 60) / 60; s.position.set(2.95 - roll + ph * 1.4, 4.07 + ph * 2.4, ph * -0.6); const sc = 0.7 + ph * 1.8; s.scale.set(sc, sc, 1); s.material.opacity = 0.5 * (1 - ph); });
    finishCam(f, cp, cl, 0.8);
  } else if (f < 273) { // 2b X-RAY — shimmer + scan sweep, engineer pointing
    const [cp, cl] = camEval([[207, [-6.4, 4.75, 8.7], [0.6, 3.05, 0]], [272, [-5.65, 4.5, 7.95], [0.7, 2.98, 0]]], f); // BREAKDOWN 2b: gentle push-in (round 14 held this camera perfectly still — the lock Abid rejected)
    setXray(seg01(f, 210, 228), f); tuftsMeshRef.tufts.visible = false;
    ENG.grp.position.set(0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    ENG.armR.grp.rotation.z = 2.45 + 0.08 * Math.sin(f * 0.3); ENG.armR.foreG.rotation.z = -0.3; ENG.armL.grp.rotation.z = 0.15; ENG.armL.foreG.rotation.z = -0.1;
    driveHead(ENG.char, -0.25, 0.05 + 0.08 * pulse(f, 265, 6), 0.04 * Math.sin(f * 0.12)); // head toward the pointing hand; small approving nod on "free." (f265)
    ENG.scarf.rotation.z = -0.15 + 0.05 * Math.sin((f - 4) * 0.14);
    engIdle(f, t); syncRod(blue);
    badgeTon.visible = f >= 238; if (badgeTon.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 238, 250)); badgeTon.scale.set(bs, bs, 1); } // BREAKDOWN: "1 TON" pops on "ton" (7.92 s = f238; round 14 popped it at f222)
    badgeZero.visible = f >= 258; if (badgeZero.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 258, 270)); badgeZero.scale.set(bs, bs, 1); } // ROUND 17 BEAT FIX: "$0" pops ON "for free." (8.60 s = f258 per BREAKDOWN 2b) — round 16's f268 sat 10 frames late, past the word
    finishCam(f, cp, cl, 0.8);
  } else if (f < 350) { // 3a RED ARRIVES — decelerating ease-out, rival in window
    const arr = easeOut(clamp01((f - 282) / 63)), rx = lerp(-17, -1.4, arr); red.group.position.x = rx; blue.group.position.x = 6.5;
    red.wheels.forEach(w => w.userData.spin(-(rx + 17) / 0.9));
    const [cp, cl] = camEval([[279, [9.8, 3.6, -7.0], [1.2, 2.3, 2.0]], [349, [2.5, 2.7, -3.6], [-2.6, 2.5, 3.2]]], f); // ROUND 16: the open key sat inside the blue loco's frame edge (only a teal sliver showed for the first second) — pulled up-front so the blue engine opens IN frame, foreground-left, as BREAKDOWN 3a specifies
    ENG.grp.visible = false;
    RIV.grp.visible = true; RIV.grp.position.set(rx - 2.22, 1.708 - 0.022 * pulse(f, 344, 6), 2.477); RIV.grp.scale.setScalar(1); RIV.grp.rotation.y = Math.PI; // L1 seat: head centre lands on the window centre; z inside the window hole — ROUND 17 PHYSICS: a squash dip as the big engine's stop lands (~f344), weight arriving before he settles
    driveHead(RIV.char, -0.24 + 0.10 * arr, 0.04, -0.03 + 0.015 * Math.sin(f * 0.11), 0.008 * Math.sin(f * 0.85)); // BREAKDOWN 3a: head turned toward the blue engineer, settling as the engine stops
    RIV.spine.rotation.x = -0.10 * (1 - arr) - 0.03 - 0.035 * pulse(f, 344, 6) + 0.02 * springBack(f, 350, 0.5, 7); // he leans OUT with the arrival, the stop SQUASHES him a touch, then a spring settle (follow-through, no linear stop)
    RIV.armL.grp.rotation.z = -0.4; RIV.armL.foreG.rotation.z = -0.2;
    RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85; // right forearm rests ON the sill
    syncRod(red);
    finishCam(f, cp, cl, 0.7);
  } else if (f < 407) { // 3b RIVAL CLOSE-UP — the mocking grin HELD; the laugh lives in the neck (round-11 retime from the extracted reference laugh)
    red.group.position.x = -1.4; blue.group.position.x = 6.5; red.wheels.forEach(w => w.userData.spin(0.2)); syncRod(red); // blue loco stays off-frame
    const [cp, cl] = camEval([[350, [1.9, 3.15, -4.4], [-3.55, 2.72, 2.55]], [380, [1.0, 2.92, -3.75], [-3.55, 2.72, 2.55]], [406, [1.0, 2.92, -3.75], [-3.55, 2.72, 2.55]]], f); // slow push-in the whole shot
    ENG.grp.visible = false;
    const laugh = 0.55 + 0.45 * Math.sin(f * 0.052); // slow envelope so the laugh breathes
    const lbob = Math.abs(Math.sin(f * 0.19)) * laugh; // ≈0.55 s bounce, enveloped
    // BREAKDOWN 3b: nod accents on "locomotive" (f366), "or a" (f381), "litter box?" (f399)
    const accents = 0.055 * (pulse(f, 366, 6) + pulse(f, 381, 6) + pulse(f, 399, 6));
    /* ROUND 17 — BOLNA + HASNA (Abid: "most important"): this is the rival's own line,
       so his MOUTH works with the voice — talkTick flaps it on the Whisper syllable
       timings of seg 4 — and on the three phrase accents the line breaks into a real
       LAUGH: head thrown back, mouth wide (teeth + tongue), shoulders shaking in
       short bursts. Between bursts he speaks through the held grin. */
    const chuckle = Math.pow(Math.max(0, Math.sin(f * 0.34)), 3) * (0.40 + 0.30 * Math.sin(f * 0.052));
    const L = clamp01(chuckle + 0.9 * (pulse(f, 366, 7) + pulse(f, 381, 7) + pulse(f, 399, 7))); // laugh amount 0..1
    if (L > 0.5) setExprGuard(RIV.char, 'happy', 'up', 'laugh', 0.55);
    else { setExprGuard(RIV.char, 'lid', 'angry', 'smile', 0.12); talkTick(RIV.char, f, RIV_BOAST, 'smile'); }
    RIV.grp.visible = true; RIV.grp.position.set(-3.62, 1.708 + 0.014 * lbob, 2.477); RIV.grp.scale.setScalar(1); RIV.grp.rotation.y = Math.PI; // L1 seat: face ≈0.60 of the window width, tall cap clears the arch
    driveHead(RIV.char, 0.08 * Math.sin(f * 0.09) * laugh, 0.10 * lbob + 0.02 + accents - 0.14 * L, -0.05 + 0.03 * Math.sin(f * 0.13) * laugh, 0.014 * lbob + 0.010 * L * Math.sin(f * 0.9)); // pitch term: -0.14*L throws the head BACK on the laugh bursts
    RIV.spine.rotation.x = 0.03 * lbob - 0.055 * L; // shoulders hunch back with the laugh
    RIV.spine.rotation.z = 0.038 * Math.sin(f * 0.9) * L; // ...and SHAKE side to side in the bursts
    RIV.armL.grp.rotation.z = -1.15 + 0.06 * Math.sin(f * 0.17) * laugh; // the pointing arm stays out of the window, wagging at the laugh's tempo
    RIV.armL.foreG.rotation.z = -0.2 + 0.04 * Math.sin(f * 0.17 + 0.7) * laugh;
    RIV.armR.grp.visible = false; // right arm stays inside the cab
    finishCam(f, cp, cl, 0.6);
  } else if (f < 433) { // 4a THE CAT IN THE DOME (BREAKDOWN shot 4, first beat: 13.6-14.4 s)
    blue.group.position.set(0, 0, 0);
    const [cp, cl] = camEval([[407, [3.3, 4.5, 4.6], [1.25, 3.68, 0.1]], [432, [2.85, 4.15, 3.85], [1.25, 3.68, 0.1]]], f);
    ENG.grp.position.set(0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    driveHead(ENG.char, -0.30, 0.18, 0.02); // he glances at the cat sitting in his sand dome
    engIdle(f, t);
    catCard.visible = true; catCard.position.set(1.25, 3.99 + 0.012 * Math.sin(f * 0.1), 0.22); catCard.scale.setScalar(0.8); billboard(catCard);
    syncRod(blue);
    finishCam(f, cp, cl, 0.6);
  } else if (f < 481) { // 4b THE RIVAL'S TENDER IN X-RAY: only coal and water inside (BREAKDOWN: 14.4-16.0 s)
    red.group.position.set(-6, -0.043, 3.6);
    cars.position.x = -60; // ROUND 16: blue's freight cars stand at x −7.6..−16.8 on the z=0 line — exactly on this shot's sight line to the tender; they are not in this beat, so they park off-stage (the preamble restores them next shot)
    const [cp, cl] = camEval([[433, [-12.4, 2.5, -6.4], [-12.38, 1.7, 3.6]], [480, [-12.35, 2.4, -5.7], [-12.38, 1.7, 3.6]]], f); // ROUND 16: the old track ran INTO the tender (camera ~0.2 from its corner, coal heap in the lens — the full-frame orange smear). Now a clean SIDE view of the glass tender, gentle push: coal heap + water tank read inside the shell
    ENG.grp.visible = false;
    setTenderXray(seg01(f, 440, 460) * (1 - seg01(f, 468, 480)));
    finishCam(f, cp, cl, 0.6);
  } else if (f < 547) { // 4c WIDE SUMMER RACE: red first over the pass, blue behind (BREAKDOWN: 16.0-18.2 s)
    const k = easeIO(clamp01((f - 481) / 65)), bx = lerp(-13, 1, k), rx = lerp(-9.5, 5, k);
    blue.group.position.x = bx; red.group.position.set(rx, -0.043, 3.6); cars.position.x = bx;
    blue.wheels.forEach(w => w.userData.spin(-(bx + 13) / 0.8)); red.wheels.forEach(w => w.userData.spin(-(rx + 9.5) / 0.9));
    cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx + 13) / 0.42); }));
    syncRod(blue); syncRod(red);
    ENG.grp.position.set(bx + 0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    driveHead(ENG.char, 0.05, 0.02, 0.01 * Math.sin(f * 0.1));
    engIdle(f, t);
    finishCam(f, [bx - 0.75, 6.5, -10.5], [bx + 1.95, 1.5, 1.8], 0.7); // wide tracking on the PAIR's midpoint from the −z side (ROUND 16: the old track aimed down red's boiler and filled the frame with it; the +z widenings landed in the lineside canopy, then in the engine barn's roof — the −z side is open grass all the way down the run)
  } else if (f < 604) { // 4d "NEVER ANSWERS" — tracking close on the blue cab (BREAKDOWN: 18.2-19.78 s; round 14 never showed this beat)
    const k = easeIO(clamp01((f - 547) / 56)), bx = 1 + 5 * k, rx = 10.5 + 5 * k; // ROUND 16: red runs a full engine-length further ahead (he IS first over the pass) — at the old offset his tender sat exactly on this camera's sight line and its coal heap blacked out the blue cab for the whole beat
    blue.group.position.x = bx; red.group.position.set(rx, -0.043, 3.6); cars.position.x = bx;
    blue.wheels.forEach(w => w.userData.spin(-(bx + 13) / 0.8)); red.wheels.forEach(w => w.userData.spin(-(rx + 4) / 0.9)); // spin phase continuous with 4c's end value
    cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx + 13) / 0.42); }));
    syncRod(blue); syncRod(red);
    ENG.grp.visible = false; ENG2.grp.visible = true;
    setExprGuard(ENG2.char, 'lid', 'flat', 'line', 0.1); blinkTick(ENG2.char, f);
    driveHead(ENG2.char, 0, 0.03, 0, 0.004 * Math.sin(f * 0.85)); // the stillness IS the joke: head HELD, only the ride moves him
    ENG2.spine.rotation.x = rideVib(f, 0.006);
    blue.group.updateMatrixWorld(true);
    const dp = blue.group.localToWorld(new THREE.Vector3(-1.52, 2.58, 1.03)); // the cat in the cab window beside him (the reference's two-window cab, approximated on our one-window cab)
    catCard.visible = true; catCard.position.copy(dp); catCard.scale.setScalar(0.42); billboard(catCard);
    finishCam(f, [bx - 4.35, 3.05, 5.4], [bx - 1.75, 2.55, 0.55], 0.6); // side tracking at cab height, at his speed
  } else if (f < 733) { // 5 — GREY AUTUMN AERIAL: both trains away on the same run (seg 6)
    applySeason('autumn');
    const k = clamp01((f - 604) / 128), bx = lerp(6, -26, k), rx = lerp(10, -22, k);
    blue.group.position.x = bx; red.group.position.set(rx, -0.043, 3.6); cars.position.x = bx;
    blue.wheels.forEach(w => w.userData.spin(-(bx - 6) / 0.8)); red.wheels.forEach(w => w.userData.spin(-(rx - 10) / 0.9));
    cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx - 6) / 0.42); }));
    syncRod(blue); syncRod(red);
    ENG.grp.position.set(bx + 0.15, 3.47, 0.15); ENG.grp.scale.setScalar(0.8); ENG.sack.visible = false;
    driveHead(ENG.char, 0.1, 0.02, 0.01 * Math.sin(f * 0.1));
    engIdle(f, t);
    smokes.forEach((s, i) => { const ph = ((f * 0.8 + i * 13) % 56) / 56, onRed = i >= 5;
      s.position.set((onRed ? rx + 3.3 : bx + 2.95) + ph * 1.6, 4.1 + ph * 2.6, (onRed ? 3.6 : 0) - ph * 0.7);
      const sc = 0.8 + ph * 2.0; s.scale.set(sc, sc, 1); s.material.opacity = 0.42 * (1 - ph); });
    if (f >= 660) { graphPlane.visible = true; graphPlane.material.map = graphTexs[1]; wmPlane.position.x = 200; } // BREAKDOWN: the route graph appears at ≈22.0 s (f660) and the hill markers build 23-24 s; ROUND 17 BEAT FIX: round 16's f655 sat 5 frames ahead of the breakdown's mark
    const [cp, cl] = camEval([[604, [17.5, 11.6, 14.4], [-6, 0.6, 1.8]], [732, [12.0, 10.4, 12.8], [-11, 0.6, 1.8]]], f); // high aerial behind them, pushing forward as they run away
    finishCam(f, cp, cl, 0.8);
  } else if (f < 853) { // 6 — HILL 1, still dry: the big engine storms up (seg 7)
    applySeason('autumn'); hillSet.visible = true;
    graphPlane.visible = true; graphPlane.material.map = graphTexs[1]; wmPlane.position.x = 200;
    const k = easeIO(clamp01((f - 733) / 119)), rx = lerp(24, 44, k), bx = rx - 16;
    red.group.position.set(rx, slopeY(rx) - 0.305, 3.6); red.group.rotation.z = SLOPE_A;
    blue.group.position.set(bx, slopeY(bx) - RAIL_TOP, 0); blue.group.rotation.z = SLOPE_A * seg01(bx, 19, 25);
    cars.position.set(bx, slopeY(bx - 7.6) - RAIL_TOP, 0); cars.rotation.z = SLOPE_A * seg01(bx, 19, 25);
    red.wheels.forEach(w => w.userData.spin(-(rx - 24) / 0.9)); blue.wheels.forEach(w => w.userData.spin(-(bx - 8) / 0.8));
    cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx - 8) / 0.42); }));
    syncRod(red); syncRod(blue);
    ENG.grp.visible = false;
    RIV.grp.visible = true; seatRival(rideVib(f, 0.010)); setExprGuard(RIV.char, 'lid', 'angry', 'smile', 0.15);
    driveHead(RIV.char, -0.15, 0.04 + 0.02 * Math.sin(f * 0.42 + 0.5), -0.02, 0.012 * Math.sin(f * 0.42)); // BREAKDOWN 6: grin held, head bobbing at the chuff rhythm, body leaning into the grade
    RIV.spine.rotation.x = 0.06;
    RIV.armL.grp.rotation.z = -0.5; RIV.armL.foreG.rotation.z = -0.2; RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85;
    if (f < 826) finishCam(f, [rx - 5.2, slopeY(rx) + 3.3, -3.6], [rx - 2.6, slopeY(rx) + 2.6, 3.3], 0.7); // (i) low side tracking at his speed
    else finishCam(f, [rx - 7.5, slopeY(rx) + 4.6, 11.0], [rx - 1.5, slopeY(rx) + 2.3, 2.6], 0.7); // (ii) BREAKDOWN 6: rear 3/4 — he storms away, the litter box far behind
  } else if (f < 1066) { // 7 — HILL 2: drizzle, spinning wheels, spark fans — and the grin is HELD (seg 8)
    applySeason('autumn');
    graphPlane.visible = true; graphPlane.material.map = graphTexs[2]; wmPlane.position.x = 200;
    const creep = seg01(f, 853, 950) * 0.8, rx = -1.4 + creep;
    red.group.position.set(rx, -0.043, 3.6);
    blue.group.position.x = -60; // BREAKDOWN 7: only the red engine is in this shot (round 14 left blue parked at the origin, in the camera's line)
    red.wheels.forEach(w => w.userData.spin(f * 0.55)); syncRod(red);
    rainSys.update(f, rx, 2.0, 0.5);
    sparkSys.update(f, new THREE.Vector3(rx + 1.14, RAIL_TOP + 0.02, 2.72), 0.85);
    ENG.grp.visible = false;
    RIV.grp.visible = true; seatRival(rideVib(f, 0.012));
    setExprGuard(RIV.char, 'lid', 'angry', 'smile', 0.15); // BREAKDOWN 7: the grin does NOT crack here — it cracks at "stand still" in shot 8 (round 14 cracked it at f958, a shot early)
    driveHead(RIV.char, -0.12, 0.03 - 0.10 * seg01(f, 972, 990) + 0.010 * Math.sin(f * 2.3), -0.02, 0.008 * Math.sin(f * 0.9)); // chin lifts smugly on "but he just grins" (32.4 s = f972); the rest is wheel-spin tremor
    RIV.spine.rotation.x = 0.04 + 0.006 * Math.sin(f * 2.3);
    RIV.armL.grp.rotation.z = -0.5; RIV.armL.foreG.rotation.z = -0.2; RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85;
    if (f < 906) finishCam(f, [rx - 8.5, 4.6, 10.8], [rx - 1, 2.4, 3.2], 0.7); // (i) rear tracking
    else { const push = segIO(f, 906, 1055) * 0.7; // (ii) BREAKDOWN 7: low side TRACKING with the creep + push-in (round 14 parked this camera for 7.1 s — the lock)
      finishCam(f, [rx + 3.6 - push, 1.25 + 0.012 * Math.sin(f * 2.3), -3.3], [rx - 0.9, 1.35, 2.95], 0.35); }
  } else if (f < 1242) { // 8 — HILL 3: wet leaves cover the track; wheels spin faster, the train stands still (seg 9)
    applySeason('autumn');
    graphPlane.visible = true; graphPlane.material.map = graphTexs[3]; wmPlane.position.x = 200;
    leaves.visible = true;
    red.group.position.set(-1.4, -0.043, 3.6);
    blue.group.position.x = -22; // far behind on its own track — visible small in the low approach phase, out of the tight phases
    red.wheels.forEach(w => w.userData.spin(f * 0.95)); syncRod(red);
    rainSys.update(f, -1.4, 2.0, 0.8);
    sparkSys.update(f, new THREE.Vector3(-0.26, RAIL_TOP + 0.02, 2.72), 0.5);
    ENG.grp.visible = false;
    RIV.grp.visible = true; seatRival();
    if (f < 1205) { setExprGuard(RIV.char, 'lid', 'angry', 'smile', 0.15); // the grin survives the leaves...
      driveHead(RIV.char, -0.12, 0.03, -0.02, 0.008 * Math.sin(f * 0.9)); }
    else { setExprGuard(RIV.char, 'wide', 'up', 'gasp', 0.35); // ...and CRACKS on "stand still." (40.3 s = f1209; set at f1205 so the close-up opens on it)
      driveHead(RIV.char, 0.05, -0.12, 0.05 * Math.sin(f * 0.5), -0.01); // head pulls BACK, small fast fear-tremble
      RIV.spine.rotation.x = -0.06; } // body presses back in the cab
    RIV.armL.grp.rotation.z = -0.5; RIV.armL.foreG.rotation.z = -0.2; RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.55; RIV.armR.foreG.rotation.z = -0.85;
    if (f < 1181) { const [cp, cl] = camEval([[1066, [5.6, 0.85, -1.8], [-1.2, 1.6, 3.4]], [1180, [4.2, 0.95, -1.2], [-1.2, 1.6, 3.4]]], f); finishCam(f, cp, cl, 0.5); } // (i) very low at track level, pushing in over the leaf carpet
    else if (f < 1205) { const [cp, cl] = camEval([[1181, [1.6, 1.05, -3.2], [-0.8, 1.15, 2.9]], [1204, [1.1, 1.1, -2.9], [-0.8, 1.15, 2.9]]], f); finishCam(f, cp, cl, 0.4); } // (ii) low side tracking on the spinning drivers
    else { const [cp, cl] = camEval([[1205, [0.6, 3.0, -3.4], [-3.6, 2.9, 2.5]], [1241, [0.2, 2.9, -3.0], [-3.6, 2.9, 2.5]]], f); finishCam(f, cp, cl, 0.5); } // (iii) cab close for the crack
  } else if (f < 1347) { // 9 — KITCHEN CUTAWAY: running in socks (segs 10-11)
    ENG.grp.visible = false;
    const tt = f / FPS;
    KID.grp.position.x = 0.55 * Math.sin(tt * 1.9);           // he slides in place...
    /* ROUND 17 PHYSICS — weight in the steps: the old bob was a weightless sine.
       Now the body DROPS fast and SQUASHES at each footfall (contact when |sin|
       bottoms out) and stretches on the push-off — anticipation/follow-through
       in the run cycle itself. */
    const sf = Math.abs(Math.sin(f * 0.55)), squash = Math.pow(1 - sf, 3);
    KID.grp.position.y = 0.022 * sf - 0.020 * squash; // ...on the spot, bobbing — with a landing dip
    if (KID.hipBase == null) KID.hipBase = KID.char.hips.position.y;
    KID.char.hips.position.y = KID.hipBase - 0.018 * squash;
    KID.char.inner.scale.y = 1.3 * (1 - 0.05 * squash); KID.char.inner.scale.x = 1.3 * (1 + 0.022 * squash); // squash & stretch volume
    KID.char.hips.children[2].rotation.x = 0.055 + 0.02 * Math.sin(f * 0.55 + 0.4); // he LEANS into the run (was bolt upright)
    walkPose(KID.char, f * 0.55, 0.38);                       // while his legs keep going
    const ph = f * 0.42;                                      // arms windmill, opposite phases
    l1SolveArm(KID.char.armR, 1, 0.34 * Math.sin(ph), 0.60 + 0.30 * Math.cos(ph), 1);
    l1SolveArm(KID.char.armL, -1, 0.34 * Math.sin(ph + Math.PI), 0.60 + 0.30 * Math.cos(ph + Math.PI), 1);
    KID.char.hips.children[2].rotation.z = 0.06 * Math.sin(tt * 1.9 + 0.6);
    // BREAKDOWN 9: head wobbles with the slide; he looks DOWN at his feet on "but you're" (f1325) and back up on "not." (f1334)
    driveHead(KID.char, 0.10 * Math.sin(tt * 1.9), 0.02 + 0.22 * seg01(f, 1325, 1332) * (1 - seg01(f, 1335, 1343)), 0.08 * Math.sin(tt * 3.8), 0.01 * Math.abs(Math.sin(f * 0.55)));
    if (f < 1294) setExprGuard(KID.char, 'wide', 'up', 'gasp', 0.3); else setExprGuard(KID.char, 'lid', 'flat', 'line', 0.1);
    blinkTick(KID.char, f);
    smokes.forEach((s, i) => { if (i > 1) return; const p2 = ((f * 0.7 + i * 21) % 44) / 44;
      s.position.set(58.1 + p2 * 0.2, 1.35 + p2 * 0.85, -42.85); const sc = 0.25 + p2 * 0.6; s.scale.set(sc, sc, 1); s.material.opacity = 0.35 * (1 - p2); });
    const [cp, cl] = camEval([[1242, [60.4, 1.75, -35.3], [60, 1.05, -40]], [1346, [60.3, 1.7, -35.95], [60, 1.05, -40]]], f); // the film's one near-hold — and even it pushes in (BREAKDOWN 9)
    finishCam(f, cp, cl, 0.3);
  } else if (f < 1480) { // 10 — GRIP ✗: a steel wheel on a wet steel rail, all that power, nothing to push against (seg 12)
    applySeason('autumn'); renderer.toneMappingExposure = 0.82; // the dark grade (sun dimming is applied in the end-of-update restore, so it can never leak into shots 11-13 as it did in round 14)
    blue.group.position.x = -60; // BREAKDOWN 10: only red's wheel is in this shot — round 14 left blue at the origin and put the camera INSIDE its boiler
    red.group.position.set(-1.4, -0.043, 3.6);
    red.wheels.forEach(w => w.userData.spin(f * 1.15)); syncRod(red);
    rainSys.update(f, -0.3, 2.6, 0.65);
    blurDisc.visible = true; blurDisc.position.set(-0.26, 1.216, 2.70); blurDisc.rotation.z = -f * 1.15;
    sparkSys.update(f, new THREE.Vector3(0.05, RAIL_TOP + 0.02, 2.70), 1.0);
    ENG.grp.visible = false;
    badgeGripX.visible = f >= 1445; if (badgeGripX.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 1445, 1457)); badgeGripX.scale.set(bs, bs, 1); } // BREAKDOWN 10: ✗ pops on "nothing" (48.16 s = f1445; round 14: f1392)
    const [cp, cl] = camEval([[1347, [-0.7, 1.35, 0.15], [-0.26, 1.18, 2.78]], [1479, [-0.45, 1.12, 0.5], [-0.26, 1.18, 2.78]]], f); // extreme wheel close-up: very slow push + slight downward tilt, clear of both locos
    finishCam(f, cp, cl, 0.25);
  } else if (f < 1711) { // 11 — THE SAND ANSWERS: lever, a trickle before every wheel, GRIP ✓, the pass (seg 13)
    applySeason('autumn');
    if (f < 1600) { // 11a cab close-tracking: the lever pull and the sanding
      const k = easeIO(clamp01((f - 1480) / 119)), bx = lerp(-2, 6, k);
      blue.group.position.x = bx; cars.position.x = bx;
      blue.wheels.forEach(w => w.userData.spin(-(bx + 2) / 0.8));
      cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx + 2) / 0.42); }));
      syncRod(blue);
      for (const p of blue.pipes) p.material = M.pipeGlow; for (const p of blue.pipesXray) p.visible = true;
      blue.nodes.forEach(nd => nd.material.emissiveIntensity = 1.8);
      ENG.grp.visible = false; ENG2.grp.visible = true;
      /* ROUND 17 PHYSICS + BEAT: the pull is retimed onto the word and given a
         human shape — ANTICIPATION (he hauls back, f1502-1516, pull goes negative),
         the THROW lands exactly on "pulls a lever" (50.66-51.16 s = f1520-1535),
         then a damped FOLLOW-THROUGH settle (the lever, his spine and his scarf
         all overshoot and ease out) before the partial recovery. Round 16's
         seg01(1520,1545) finished 10 frames AFTER the word ended, on a plain
         smoothstep — a robot ramp. */
      let pull = -0.16 * seg01(f, 1502, 1516) + seg01(f, 1516, 1536);
      if (f > 1536) pull += 0.09 * springBack(f, 1536, 0.5, 9) * (1 - seg01(f, 1562, 1592));
      pull -= 0.45 * seg01(f, 1562, 1592);
      leverStick.rotation.z = -0.55 * pull;
      l1SolveArm(ENG2.char.armR, 1, 0.339 + 0.10 * pull, 0.428 - 0.07 * pull, 1); // the hand rides the lever knob
      l1SolveArm(ENG2.char.armL, -1, -0.30, 0.10, 1);
      // BREAKDOWN 11 neck/body: he leans INTO the pull (spine pitch + roll) and looks
      // DOWN at the lever while it travels, then lifts his head to look forward.
      // (the negative wind-up leans him BACK first — the anticipation reads in the body)
      ENG2.spine.rotation.x = -0.10 * pull + rideVib(f, 0.005); ENG2.spine.rotation.z = -0.06 * pull;
      if (ENG2.scarf) ENG2.scarf.rotation.z = -0.35 * pull + (f > 1536 ? 0.13 * springBack(f, 1540, 0.42, 10) : 0); // the neckerchief trails the throw and settles a beat later (follow-through)
      driveHead(ENG2.char, -0.05, 0.03 + 0.24 * pull, 0.02 * Math.sin(f * 0.1));
      setExprGuard(ENG2.char, 'lid', 'flat', 'line', 0.1); blinkTick(ENG2.char, f);
      blue.group.updateMatrixWorld(true);
      const ems = [1.0, -1.35, 2.95].map(wx => ({ o: blue.group.localToWorld(new THREE.Vector3(wx, 1.15, 0.85)), t: blue.group.localToWorld(new THREE.Vector3(wx + 0.35, RAIL_TOP + 0.005, 0.72)), T: 0.34 }));
      trickleStream.update(f, ems, 0.9); // a trickle falls in front of EVERY wheel
      catCard.visible = true; const dp = blue.group.localToWorld(new THREE.Vector3(1.25, 3.98, 0.15)); catCard.position.copy(dp); catCard.scale.setScalar(0.8); billboard(catCard);
      badgeGripV.visible = f >= 1596; if (badgeGripV.visible) { const bs = 0.5 + 0.5 * easeOutBack(seg01(f, 1596, 1608)); badgeGripV.scale.set(bs, bs, 1); } // BREAKDOWN 11: ✓ pops at ≈53.2 s (f1596) — ROUND 17 BEAT FIX: round 16's f1593 sat 3 frames early of the breakdown's mark
      finishCam(f, [bx - 4.1, 3.1, 7.3 - 0.7 * segIO(f, 1480, 1599)], [bx - 0.9, 2.3, 0.4], 0.6); // side tracking at the cab, pushing in (ROUND 16: re-aimed AT the cab — the old aim centred the boiler and pushed the cab/engineer to the frame's dark edge during the lever beat)
    } else { // 11b wide: his 40 cars walk straight up the hill while the top engineer slides back down
      hillSet.visible = true;
      const k = easeIO(clamp01((f - 1600) / 110)), bx = lerp(24, 46, k), rx = lerp(44, 33, k);
      blue.group.position.set(bx, slopeY(bx) - RAIL_TOP, 0); blue.group.rotation.z = SLOPE_A;
      cars.position.set(bx, slopeY(bx - 7.6) - RAIL_TOP, 0); cars.rotation.z = SLOPE_A;
      red.group.position.set(rx, slopeY(rx) - 0.305, 3.6); red.group.rotation.z = SLOPE_A;
      blue.wheels.forEach(w => w.userData.spin(-(bx - 24) / 0.8)); red.wheels.forEach(w => w.userData.spin(f * 0.8));
      cars.children.forEach(c => c.children.forEach(ch => { if (ch.userData.spin) ch.userData.spin(-(bx - 24) / 0.42); }));
      syncRod(blue); syncRod(red);
      ENG.grp.visible = false; ENG2.grp.visible = true; setExprGuard(ENG2.char, 'lid', 'flat', 'line', 0.1); blinkTick(ENG2.char, f);
      driveHead(ENG2.char, 0.05, 0.02, 0, rideVib(f, 0.004));
      catCard.visible = true; blue.group.updateMatrixWorld(true); const dp = blue.group.localToWorld(new THREE.Vector3(1.25, 3.98, 0.15)); catCard.position.copy(dp); catCard.scale.setScalar(0.8); billboard(catCard);
      RIV.grp.visible = true; seatRival(0.01 * Math.sin(f * 0.21)); setExprGuard(RIV.char, 'wide', 'up', 'gasp', 0.3); // pleading
      driveHead(RIV.char, 0.10, -0.05, 0.05 * Math.sin(f * 0.21));
      RIV.armL.grp.rotation.z = -0.9; RIV.armL.foreG.rotation.z = -0.3; RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.9; RIV.armR.foreG.rotation.z = -0.3;
      const [cp, cl] = camEval([[1600, [20, 10.6, 19.0], [28.5, 1.8, 1.2]], [1710, [33, 11.0, 20.0], [38, 2.6, 1.8]]], f); // wide high side TRACKING with the climb (round 14 froze this camera; ROUND 16: raised + pulled out — a valley canopy crossed the old sight line at ~f1620 and ate the frame's right half for a second — and the open key now starts back far enough that the blue engine opens IN frame below instead of passing under the lens)
      finishCam(f, cp, cl, 0.8);
    }
  } else if (f < 1770) { // 12 — TWO-SHOT CABS: "Not begging, throw only some sand!" (seg 14)
    applySeason('autumn');
    blue.group.position.set(4.4, 0, 0); red.group.position.set(0.2, -0.043, 3.6);
    rainSys.update(f, 1.2, 1.8, 0.8);
    ENG.grp.visible = false; ENG2.grp.visible = true; setExprGuard(ENG2.char, 'lid', 'flat', 'line', 0.1); blinkTick(ENG2.char, f);
    // ROUND 17 PHYSICS: the head TURN now has momentum — it swings over ~18 frames and
    // overshoots a hair before settling (round 16 teleported it to -0.28 on f1711).
    driveHead(ENG2.char, -0.28 * segIO(f, 1711, 1729) - 0.05 * springBack(f, 1729, 0.45, 8), 0.02, 0); // BREAKDOWN 12: his head is TURNED to the rival, held deadpan
    RIV.grp.visible = true; seatRival(0.008 * Math.sin(f * 0.19)); setExprGuard(RIV.char, 'wide', 'up', 'gasp', 0.3);
    talkTick(RIV.char, f, RIV_BEG, 'talk1'); // ROUND 17 BOLNA: "Not begging, throw only some sand!" is HIS line — the mouth flaps on seg-14's syllables over the pleading face; between words it falls back to a small pleading open
    // BREAKDOWN 12: pleading head — side-to-side tilts plus a nod on each word ("throw" f1729, "only" f1734, "sand!" f1744)
    driveHead(RIV.char, -0.10, -0.04 + 0.055 * (pulse(f, 1729, 5) + pulse(f, 1734, 5) + pulse(f, 1744, 5)), 0.06 * Math.sin(f * 0.21));
    RIV.spine.rotation.x = -0.05; // leaning out toward him as he begs
    RIV.armL.grp.rotation.z = -0.9; RIV.armL.foreG.rotation.z = -0.3; RIV.armR.grp.visible = true; RIV.armR.grp.rotation.z = 0.9; RIV.armR.foreG.rotation.z = -0.3;
    const [cp, cl] = camEval([[1711, [-7.6, 3.0, 1.8], [0.2, 2.55, 1.8]], [1769, [-6.9, 2.95, 1.8], [0.3, 2.55, 1.8]]], f); // ROUND 16: the two cab windows face OPPOSITE sides (blue +z, red −z — they face each other across the gap), so no side camera can ever frame both men; the old −z track framed only red's boiler. The two-shot now sits IN the gap, ahead of the cabs, looking back between the trains: both windows read obliquely, both men visible, slight push-in
    finishCam(f, cp, cl, 0.6);
  } else { // 13 — "Sorry, the sand is for the cat." (seg 15)
    applySeason('autumn');
    blue.group.position.set(0, 0, 0);
    rainSys.update(f, 0.5, 0.8, 0.55);
    subPill.visible = f >= 1812; // BREAKDOWN 13: the Subscribe pill lands at ≈60.4 s (f1812), with the cat (round 14 showed it for the whole shot)
    if (f < 1807) { // 13a close on the blue driver
      ENG.grp.visible = false; ENG2.grp.visible = true; setExprGuard(ENG2.char, 'lid', 'flat', 'line', 0.12); blinkTick(ENG2.char, f);
      talkTick(ENG2.char, f, ENG_SORRY, 'line'); // ROUND 17 BOLNA: "Sorry, the sand is for the cat." is the engineer's OWN line — his mouth works on seg-15's syllables under the deadpan (the shake rides on top)
      // BREAKDOWN 13a: a slow head-shake "no" on "Sorry,", then the head turns down toward the dome as he delivers the line — ROUND 17 BEAT FIX: both moves now COMPLETE by the cut (f1807, below) instead of trailing to f1819
      const shake = -0.16 * Math.sin(seg01(f, 1771, 1798) * Math.PI * 2) * (1 - seg01(f, 1798, 1806));
      driveHead(ENG2.char, shake, 0.03 + 0.14 * seg01(f, 1792, 1806), 0.01);
      const [cp, cl] = camEval([[1771, [-0.2, 2.8, 5.4], [-1.9, 2.55, 0.5]], [1806, [-0.35, 2.75, 4.9], [-1.9, 2.55, 0.5]]], f); // ROUND 16: eased back a step — with the engineer back in his window (seat fix) the arch no longer needs to overfill the frame to read
      finishCam(f, cp, cl, 0.5);
    } else { // 13b the cat, in the sand dome — ROUND 17 BEAT FIX: the cut now lands ON "cat." (60.22 s = f1807, per BREAKDOWN 13; round 16 cut at f1820, 13 frames after the word) and the cat's mouth OPENS on the word: closed card f1807-1812, open card from f1813
      ENG.grp.visible = false;
      const catY = 4.02 + 0.012 * Math.sin(f * 0.1);
      if (f < 1813) { catCard.visible = true; catCard.position.set(1.25, catY, 0.22); catCard.scale.setScalar(1.05); billboard(catCard); }
      else { catOpen.visible = true; catOpen.position.set(1.25, catY, 0.22); catOpen.scale.setScalar(1.05); billboard(catOpen); }
      const [cp, cl] = camEval([[1807, [1.4, 3.85, 3.2], [1.25, 3.85, 0]], [1852, [1.35, 3.8, 2.75], [1.25, 3.85, 0]]], f); // slight push on the cat to the end card
      finishCam(f, cp, cl, 0.5);
    }
  }
  if (RIV.grp.visible) blinkTick(RIV.char, f); // the rival's grin is HELD (round-11 spec) but he blinks on the film's clock
  // round-15: sun intensity is RESTORED every frame from the season state — round 14's
  // shot-10 dimming (sun.intensity = 1.1) leaked into shots 11-13 and never recovered.
  sun.intensity = (seasonName === 'autumn' ? 2.1 : 3.1) * ((f >= 1347 && f < 1480) ? 0.52 : 1);
  /* ---- ROUND 17 QUALITY DRIVER: lamps, rays, mist — set from the frame's season
     state every frame (chunk-seek safe, like the sun restore above) ---- */
  const lampK = (f >= 1347 && f < 1480) ? 1.0 : (seasonName === 'autumn' ? 0.82 : 0.30); // shot 10's dark grade burns the lamp at full; grey autumn strong; bright summer just a warm glint
  for (const L of [blue, red]) { const lp = L.lamp; if (!lp) continue;
    lp.lensM.emissiveIntensity = 0.35 + 2.6 * lampK;
    lp.halo.material.opacity = lampK * (0.34 + 0.045 * Math.sin(f * 0.9 + L.group.position.x * 1.7)); // a living flicker, not a static sticker
    lp.spot.intensity = 55 * lampK;
    lp.pool.material.opacity = 0.17 * lampK;
    lp.cone.material.opacity = 0.055 * lampK; }
  const rayStr = f < 604 ? 1 : (f < 733 ? 0.30 : 0); // summer shafts; a faint breath through the autumn aerial; gone in the storm light
  for (const r of rays) { r.m.visible = rayStr > 0;
    if (r.m.visible) { r.m.material.opacity = r.base * rayStr * (0.72 + 0.28 * Math.sin(f * 0.045 + r.ph));
      r.m.quaternion.copy(r.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.035 * Math.sin(f * 0.03 + r.ph * 2.0))); } } // slow roll sway — the light breathes through the canopy
  const mistOn = seasonName === 'autumn';
  for (const ms of mists) { ms.s.visible = mistOn;
    if (mistOn) { ms.s.material.opacity = ms.base * (0.8 + 0.2 * Math.sin(f * 0.011 + ms.ph)); ms.s.position.x = ms.x0 + 1.3 * Math.sin(f * 0.004 + ms.ph); } } // the valley mist drifts, slowly
  if (ENG.grp.visible) billboard(ENG.grp);
}
window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.clear(); renderer.render(scene, camera); renderer.clearDepth(); renderer.render(oScene, oCam); };
window.renderFrame(0);
window.ready = true;
