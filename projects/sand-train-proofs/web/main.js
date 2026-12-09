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
// blue boiler). (2) NECK/BODY: driveHead() drives the rig's real neck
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
//
// ROUND 18 — THE GOVERNING RULE (Abid, main-chat order; supersedes round 14's
// character choice): VOICE = the reference's own audio (unchanged); HOOK +
// TIMING + CAMERA = the reference's (BREAKDOWN.md; rounds 15-17 stand);
// STYLE + MATERIAL = OUR OWN coded line's — and THE CHARACTER IS THE
// FOZISCRIBE-KIT CHARACTER again (the rounds 12-13 port, recovered from the
// round-13 code): ball head + bean body + ink hulls + toon ramp + swapping
// face decal, built on the film's SK landmarks so every round 15-17 driver
// (cameras, neck beats, speech/laugh mouths, physics) drives it unchanged.
// The loco palette was verified byte-identical to rounds 12-13 (our line's
// own teal #2e7ea6 / red #a8232a — round 17 only raised texture resolution),
// so the reference-copied element was the character, and that is what changed.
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

// ---- CHARACTERS — ROUND 18: THE GOVERNING RULE (Abid, main-chat order; it
// SUPERSEDES the round-14 character choice). VOICE = the reference's own audio
// (unchanged). HOOK + TIMING + CAMERA = the reference's, exactly as in
// build/BREAKDOWN.md (the rounds 15-17 camera rig, beat map and Quality look
// all stay). STYLE + MATERIAL = OUR OWN — the look is NOT copied from the
// reference. THE CHARACTER = OUR foziscribe-kit character system (the rounds
// 12-13 port, recovered from the round-13 code): real 3D ball head + bean
// body + stick limbs, inverted-hull ink, 3-step toon ramp, canvas face decal
// whose faces SWAP through a blink. The round 14-17 "final 2" (L1) character
// is REPLACED WHOLE — engineer, rival, the seated second engineer and the
// kitchen kid are all kit builds now (the cat was never part of either
// character system and stays exactly as it was). The kit rig is built in the
// film's established inner landmark space (SK below: feet at grp-local 0,
// hips at 0.395, shoulders at (±0.135, 0.375), head centre at 1.09 x S), so
// every round 15-17 driver — camGuard cameras, driveHead neck beats,
// seatRival, the sack-grip and lever solves, the speech/laugh layers — drives
// the kit rig unchanged. Costumes stay ours: engineer navy cap with the
// goggles ON its brown band (round-13 fix) + mustard neckerchief proud of
// the bean + pinstripe overalls; rival tall black flat-top cap with red band
// and gold buckle (round-13 solid crown) + red uniform + handlebar; kid
// strands hair + striped-sock shins.
function partTex(w, h, draw) { return textTex(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); }); }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; }
const MAX_ANISO = 8;
/* ---- the landmark skeleton (SK): the film's established inner space ----
   Every round 15-17 driver is written against these numbers (shoulder
   pivots for the arm solve, neck/head stack for driveHead + seatRival,
   hip height for the leg swing), so the kit rig is built ON them. */
const SK = {T: 0.18, S: 0.18, FH: 0.035, HX: 0.06, NECK: 0.49, HC: 0.205, SX: 0.135, SY: 0.375, UA: 0.215, FA: 0.2, RX: 0.258, RY: 0.252, TOP: 0.56, BOT: 0.075};
const _kitCl = (x, a, b) => Math.min(b, Math.max(a, x));
/* 2-bone IK, returns [upper rotation, elbow rotation] (the solve the film's
   grip/lever/windmill beats were tuned with — shared math, kept) */
function kitIk(tx, ty, sx, sy, L1, L2, bend) {
  const dx = tx - sx, dy = ty - sy, d = _kitCl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base = Math.atan2(dx, -dy);
  const A = Math.acos(_kitCl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const B = Math.acos(_kitCl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base + bend * A, -bend * (Math.PI - B)];
}
/* solve one kit arm onto a target in the character (inner) frame */
function kitSolveArm(arm, s, tx, ty, bend = 1) {
  const [a, b] = kitIk(s * tx, ty, SK.SX, SK.SY, SK.UA, SK.FA, bend);   /* solve in canonical +SX frame; mirroring via s on tx + render rotation */
  arm.group.rotation.z = s * a; arm.fore.rotation.z = s * b; arm.hand.rotation.z = 0;
}
// ---- the kit's material system (toon.ts + shapes.tsx, ported — rounds 12-13) ----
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
// stock version of. ROUND 18 extensions, same idiom again: the speech and
// laugh mouths round 17 wrote for the old face planes ('gasp', 'talk1/2/3',
// 'laugh') drawn as kit mouths, and a NUMERIC blush (e.blush 0..1) so the
// film's cheek-amp beats (laugh flush, pleading) ride the decal.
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
    case 'gasp': { // ROUND 18 (round-17 speech beat, kit idiom): the shocked open mouth — dark-red oval, tongue low
      g.fillStyle = '#8e1f24'; g.beginPath(); g.ellipse(mx, my + 8, 27, 37, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 30, 16, 10, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 10; g.strokeStyle = '#1d1a24'; g.beginPath(); g.ellipse(mx, my + 8, 27, 37, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#1d1a24'; break; }
    case 'talk1': case 'talk2': case 'talk3': { // ROUND 18: the syllable flap in three apertures (round-17 talk1/2/3, kit idiom)
      const rx = e.mouth === 'talk1' ? 13 : e.mouth === 'talk2' ? 19 : 25, ry = e.mouth === 'talk1' ? 16 : e.mouth === 'talk2' ? 26 : 34;
      g.fillStyle = '#8e1f24'; g.beginPath(); g.ellipse(mx, my + 6, rx, ry, 0, 0, Math.PI * 2); g.fill();
      if (e.mouth !== 'talk1') { g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 6 + ry * 0.62, rx * 0.62, ry * 0.30, 0, 0, Math.PI * 2); g.fill(); }
      g.lineWidth = 9; g.strokeStyle = '#1d1a24'; g.beginPath(); g.ellipse(mx, my + 6, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#1d1a24'; break; }
    case 'laugh': { // ROUND 18: the rival's laugh (round-17 'laugh', kit idiom) — grinTeeth stretched wider and deeper, teeth separations, big tongue
      g.fillStyle = '#8e1f24'; g.beginPath();
      g.moveTo(mx - 102, my - 6); g.quadraticCurveTo(mx, my + 96, mx + 102, my - 6); g.quadraticCurveTo(mx, my + 38, mx - 102, my - 6); g.closePath(); g.fill();
      g.lineWidth = 10; g.strokeStyle = '#1d1a24'; g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath();
      g.moveTo(mx - 92, my - 4); g.quadraticCurveTo(mx, my + 33, mx + 92, my - 4); g.quadraticCurveTo(mx, my + 16, mx - 92, my - 4); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(29,26,36,0.55)'; g.lineWidth = 5;
      for (const tx of [-46, 0, 46]) { g.beginPath(); g.moveTo(mx + tx, my - 3); g.lineTo(mx + tx, my + 12); g.stroke(); }
      g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(mx, my + 46, 32, 13, 0, 0, Math.PI * 2); g.fill();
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
  if (e.blush > 0.03) { // ROUND 18: numeric blush (the kit's 'blush' extra, driven by the film's cheek-amp beats)
    g.fillStyle = `rgba(240,110,120,${0.5 * e.blush})`; g.beginPath(); g.ellipse(120, 300, 34, 18, 0, 0, Math.PI * 2); g.ellipse(392, 300, 34, 18, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d1a24'; }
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
function kidHair(grp, r) { // the kitchen kid's three bare strands (his round-14 look, in the kit's 3D idiom)
  const hairM = toonMat({ color: 0x3a2415 });
  for (const [dx, rz] of [[-0.34, 0.55], [0, 0.02], [0.34, -0.55]]) {
    const s = inked(new THREE.TorusGeometry(r * 0.60, r * 0.052, 6, 10, 1.2), hairM, 0.006, grp, r * dx, r * 0.80, 0);
    s.rotation.set(0.45, 0, rz + 1.05);
  }
}
// pinstripe overall texture for the bean body (canvas centre = chest, via texture offset;
// the capsule's u=0 faces +z exactly like the cylinder it replaces — verified in round 12 —
// so the same offset.x = 0.5 puts the straps/buttons on the chest)
const engTorsoTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#3a6ea8'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; for (let x = 16; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 250); g.stroke(); }
  g.fillStyle = 'rgba(217,217,217,0.92)'; g.fillRect(196, 34, 26, 196); g.fillRect(290, 34, 26, 196); // overall straps
  g.fillStyle = '#1c1420'; for (const y of [76, 126, 176]) { g.beginPath(); g.arc(256, y, 6, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); // flanks shade (canvas edges wrap to the torso's sides)
});
engTorsoTex3.wrapS = THREE.RepeatWrapping; engTorsoTex3.offset.x = 0.5; // cylinder u=0 faces +z; offset puts the canvas centre (straps/buttons) on the chest
// red uniform texture for the rival's bean body (same canvas-centre trick)
const rivTorsoTex3 = partTex(512, 256, (g) => {
  g.fillStyle = '#8e1f28'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(222, 0); g.lineTo(290, 0); g.lineTo(256, 52); g.closePath(); g.fill(); // white collar V
  g.fillStyle = '#b3232e'; g.beginPath(); g.moveTo(240, 6); g.lineTo(272, 6); g.lineTo(256, 42); g.closePath(); g.fill();
  g.fillStyle = '#e8a91c'; for (const y of [86, 132, 178, 224]) { g.beginPath(); g.arc(256, y, 9, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#1c1420'; g.stroke(); } // gold buttons
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
rivTorsoTex3.wrapS = THREE.RepeatWrapping; rivTorsoTex3.offset.x = 0.5;
// the kid's torso: cream shirt + teal vest with the shirt V at the chest + orange tie dot
// (his round-14 look — main #2f7d7a / second #f4ead6 / accent #d0532f — in the same idiom)
const kidTorsoTex = partTex(512, 256, (g) => {
  g.fillStyle = '#2f7d7a'; g.fillRect(0, 0, 512, 256); // teal vest all over
  g.fillStyle = '#f4ead6'; g.beginPath(); g.moveTo(204, 0); g.lineTo(308, 0); g.lineTo(256, 104); g.closePath(); g.fill(); // the shirt V at the chest
  g.fillStyle = '#d0532f'; g.beginPath(); g.moveTo(243, 4); g.lineTo(269, 4); g.lineTo(256, 46); g.closePath(); g.fill(); // orange tie
  g.fillStyle = '#e8a91c'; for (const y of [150, 200]) { g.beginPath(); g.arc(256, y, 7, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#1c1420'; g.stroke(); } // vest buttons
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
kidTorsoTex.wrapS = THREE.RepeatWrapping; kidTorsoTex.offset.x = 0.5;
// the kid's striped sock, painted for a capsule shin: horizontal canvas bands become rings
const kidSockTex = (() => { const t = partTex(128, 128, (g) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c23b2e'; for (let y = 6; y < 128; y += 42) g.fillRect(0, y, 128, 17); }); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; return t; })();
const kidSockM = toonMat({ map: kidSockTex });
const kidPantsM = toonMat({ color: 0xd0532f });
const kidShoeM = toonMat({ color: 0xb03030 });
const rivPantsM = toonMat({ color: 0x2a2126 });
function makeKitArm(sleeveMat, foreMat, handMat, handStyle = 'grip') { // the kit's two-segment stick arm,
  // rebuilt at the film's SK segment lengths (UA/FA) so the established solve targets land unchanged:
  // capsule hanging from the shoulder group, elbow group at its end, hand group in the elbow group.
  const grp = new THREE.Group();
  inked(new THREE.CapsuleGeometry(0.034, SK.UA - 0.068, 4, 10), sleeveMat, 0.010, grp, 0, -SK.UA / 2, 0);
  const fore = new THREE.Group(); fore.position.set(0, -SK.UA, 0); grp.add(fore);
  inked(new THREE.CapsuleGeometry(0.029, SK.FA - 0.058, 4, 10), foreMat, 0.009, fore, 0, -SK.FA / 2, 0);
  const hand = new THREE.Group(); hand.position.set(0, -SK.FA, 0); fore.add(hand);
  if (handStyle === 'point') { // pointing glove: fist + extended finger + thumb (round-10 design, kit finish)
    const fist = inked(new THREE.SphereGeometry(0.042, 12, 10), handMat, 0.008, hand, 0, -0.012, 0.003); fist.scale.set(0.9, 0.85, 1.1);
    inked(new THREE.CapsuleGeometry(0.012, 0.05, 4, 8), handMat, 0.005, hand, 0.007, -0.082, 0.003); // pointing finger
    inked(new THREE.SphereGeometry(0.019, 10, 8), handMat, 0.005, hand, 0.031, -0.032, 0.018); // thumb nub
  } else inked(new THREE.SphereGeometry(0.043, 14, 12), handMat, 0.009, hand, 0, -0.012, 0);
  return { group: grp, fore, hand };
}
function makeKitLeg(thighMat, shinMat, shoeMat) { // the kit's two-segment leg at SK lengths:
  // thigh + shin capsules, shoe ball at the end; the hip group hangs from the hips and the
  // shoe's sole lands at −(T+S+FH) — the standing contract the choreography already uses.
  const grp = new THREE.Group();
  inked(new THREE.CapsuleGeometry(0.036, SK.T - 0.072, 4, 10), thighMat, 0.009, grp, 0, -SK.T / 2, 0);
  const knee = new THREE.Group(); knee.position.set(0, -SK.T, 0); grp.add(knee);
  inked(new THREE.CapsuleGeometry(0.032, SK.S - 0.064, 4, 10), shinMat, 0.008, knee, 0, -SK.S / 2, 0);
  const foot = new THREE.Group(); foot.position.set(0, -SK.S, 0); knee.add(foot);
  const shoe = inked(new THREE.SphereGeometry(0.045, 14, 12), shoeMat, 0.008, foot, 0, -0.018, 0.022); shoe.scale.set(1.05, 0.5, 1.55);
  grp.userData.knee = knee;
  return grp;
}
/* ---- face control for the kit decal ----
   The film's expression language (eyes/brows/mouth triples + cheek amp, the
   vocabulary every round 15-17 beat is written in) is translated ONCE here
   into the kit painter's own spec; the decal then swaps through the kit
   blink. The rival's held face IS the round-13 spec face (sly eyes + sly
   brows + grinTeeth + handlebar) — it falls out of the same translation. */
const KIT_EXPR0 = {neutral: ['lid', 'flat', 'line'], happy: ['happy', 'up', 'smile'], determined: ['lid', 'angry', 'line'], shock: ['wide', 'up', 'gasp'], startled: ['wide', 'up', 'line']};
const KIT_LOOKS = { engineer: { wide: 1.0, look: [0.3, 0] }, rival: { wide: 1.12, look: [-0.6, 0] }, kid: { wide: 0.92, look: [0, 0] } };
function kitMouthFor(who, m) {
  if (m === 'line') return 'small';
  if (m === 'smile') return who === 'rival' ? 'grinTeeth' : 'smile';
  return m; // gasp / talk1 / talk2 / talk3 / laugh pass straight through to the painter's new cases
}
function kitSpecFor(who, look, e, b, m, amp) {
  return {
    eyes: e === 'lid' ? (who === 'rival' ? 'sly' : 'half') : e === 'happy' ? 'happy' : 'wide',
    brows: b === 'flat' ? 'flat' : b === 'up' ? 'up' : (who === 'rival' ? 'sly' : 'down'),
    mouth: kitMouthFor(who, m),
    look: look ?? [0, 0],
    moustache: who === 'rival',
    blush: Math.max(0, Math.min(1, ((amp ?? 0.12) - 0.18) / 0.37)), // calm faces (amp ≤0.15) stay clean; the laugh (0.55) flushes fully
  };
}
function applyKitFace(c) {
  const fp = c.userData.face; if (!fp || !c.userData.decal) return;
  c.userData.decal.material.map = kitFaceTexture(fp.spec, fp.blink);
}
function ownFace(c) {
  const [e, b, m] = KIT_EXPR0[c.userData.exprName ?? 'neutral'] ?? KIT_EXPR0.neutral;
  c.userData.face = { spec: kitSpecFor(c.userData.who, c.userData.lookBase, e, b, m, 0.12), blink: 0 };
  c.userData.mouthKey = m; c.userData.exprKey = null;
  applyKitFace(c);
  return c.userData.face;
}
function setExpr(c, e, b, m, cheekAmp) {
  const fp = c.userData.face; if (!fp) return;
  fp.spec = kitSpecFor(c.userData.who, c.userData.lookBase, e, b, m, cheekAmp ?? 0.12);
  c.userData.mouthKey = m; // keep the talk system's guard in sync with expression swaps
  applyKitFace(c);
}
function setExprGuard(c, e, b, m, cheekAmp) { // swap only on change (the film's exprAt discipline)
  const key = e + '/' + b + '/' + m + '/' + (cheekAmp ?? '');
  if (c.userData.exprKey === key) return; c.userData.exprKey = key; setExpr(c, e, b, m, cheekAmp);
}
function blinkTick(c, f) { // the kit blink on the film's ~3.3 s clock: the decal swaps through closed/half on f%100 = 60/61/62 — a held face is never a photo
  const fp = c.userData.face; if (!fp) return;
  const blink = kitBlink(f);
  if (blink === fp.blink) return; fp.blink = blink; applyKitFace(c);
}
/* ---- assembly: the kit Character on the film's SK landmarks ----
   root -> inner (scale S) -> hips (children [0]=legL [1]=legR [2]=torsoG, the
   order the pose helpers index) -> torsoG (bean first, then arms at the SK
   shoulder pivots, then the neck stack: neck at SK.NECK, headG at +SK.HC —
   driveHead's joint). Head centre lands at (T+S+FH+NECK+HC) x S grp-local,
   exactly the number seatRival and the adapter already use. */
function buildKitChar(who, opts = {}) {
  const S = opts.S ?? 1.3, seated = !!opts.seated;
  const root = new THREE.Group();
  const inner = new THREE.Group(); inner.scale.set(S, S, S); root.add(inner);
  const hips = new THREE.Group(); hips.position.y = seated ? 0 : (SK.T + SK.S + SK.FH); inner.add(hips);
  if (!seated) { /* kit blob contact shadow */
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.26, depthWrite: false}));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; blob.scale.set(0.27, 0.15, 1); inner.add(blob);
  }
  let legL, legR;
  if (who === 'kid') { legL = makeKitLeg(kidPantsM, kidSockM, kidShoeM); legR = makeKitLeg(kidPantsM, kidSockM, kidShoeM); }
  else if (who === 'rival') { legL = makeKitLeg(rivPantsM, rivPantsM, inkM); legR = makeKitLeg(rivPantsM, rivPantsM, inkM); }
  else { legL = makeKitLeg(inkM, inkM, inkM); legR = makeKitLeg(inkM, inkM, inkM); }
  legL.position.set(-SK.HX, 0, 0); legR.position.set(SK.HX, 0, 0.0004);
  if (seated) { for (const lg of [legL, legR]) { lg.rotation.x = -1.15; lg.userData.knee.rotation.x = 1.25; } } // folded under the cab seat (never read on camera — he is a window bust in every seated shot)
  else { legL.rotation.z = -0.035; legR.rotation.z = 0.035; } // the standing rest stance the pose helpers restore to
  hips.add(legL); hips.add(legR);
  const torsoG = new THREE.Group(); hips.add(torsoG);
  const beanMat = who === 'engineer' ? toonMat({ map: engTorsoTex3 }) : who === 'rival' ? toonMat({ map: rivTorsoTex3 }) : toonMat({ map: kidTorsoTex });
  const bean = inked(new THREE.CapsuleGeometry(0.21, 0.20, 8, 20), beanMat, 0.014, torsoG, 0, 0.24, 0);
  bean.scale.set(KIT_LOOKS[who].wide, 1, 0.9);
  let armL, armR;
  if (who === 'engineer') { const sleeveM = toonMat({ color: 0x3a6ea8 }); armL = makeKitArm(sleeveM, inkM, inkM); armR = makeKitArm(sleeveM, inkM, inkM); }
  else if (who === 'rival') { const sleeveM = toonMat({ color: 0x8e1f28 }), gloveM = toonMat({ color: 0xf4f1e8 }); armL = makeKitArm(sleeveM, sleeveM, gloveM, 'point'); armR = makeKitArm(sleeveM, sleeveM, gloveM); }
  else { const sleeveM = toonMat({ color: 0xf4ead6 }); armL = makeKitArm(sleeveM, inkM, inkM); armR = makeKitArm(sleeveM, inkM, inkM); }
  armL.group.position.set(-SK.SX, SK.SY, 0.02); torsoG.add(armL.group);
  armR.group.position.set(SK.SX, SK.SY, 0.026); torsoG.add(armR.group);
  const neck = new THREE.Group(); neck.position.set(0, SK.NECK, 0.036); torsoG.add(neck);
  const headG = new THREE.Group(); headG.position.set(0, SK.HC, 0); neck.add(headG);
  const faceG = new THREE.Group(); headG.add(faceG); // FIRST group child of headG — driveHead's face-parallax finds it here
  const decal = faceDecal(SK.RX, kitFaceTexture(kitSpecFor(who, KIT_LOOKS[who].look, 'lid', 'flat', 'line', 0.12), 0)); faceG.add(decal);
  inked(new THREE.SphereGeometry(SK.RX, 40, 28), skinM, 0.016, headG); // the ball head + ink rim
  if (who === 'engineer') engCap(headG, SK.RX);
  else if (who === 'rival') rivCap(headG, SK.RX);
  else kidHair(headG, SK.RX);
  headG.rotation.z = opts.headTilt ?? 0.03;
  const c = { group: root, inner, hips, armL, armR, headG, who, S };
  c.userData = { who, lookBase: KIT_LOOKS[who].look, decal, exprName: opts.expr ?? 'neutral' };
  if (who === 'engineer') { /* the mustard neckerchief, round-13 design at inner proportions:
       the ring clears the bean's neck curve all round, the knot sits on its front, and the
       flap hangs proud of the pinstripe (round 12's buried scarf is the failure this avoids) */
    const scarf = new THREE.Group(); scarf.position.set(0, 0.50, 0.02); torsoG.add(scarf);
    const scarfM = toonMat({ color: 0xf2b705 });
    const ring = inked(new THREE.TorusGeometry(0.160, 0.045, 10, 22), scarfM, 0.009, scarf); ring.rotation.x = Math.PI / 2;
    inked(new THREE.SphereGeometry(0.048, 12, 10), scarfM, 0.007, scarf, 0, -0.01, 0.19); // the knot, front centre
    const flap = inked(new THREE.BoxGeometry(0.10, 0.14, 0.025), scarfM, 0.007, scarf, 0.012, -0.10, 0.185); flap.rotation.x = 0.15;
    c.userData.scarf = scarf;
  }
  return c;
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
  fp.spec = { ...fp.spec, mouth: kitMouthFor(c.userData.who, kind) }; // ROUND 18: the flap swaps the kit decal's mouth (same guard discipline as the old mouth plane)
  applyKitFace(c);
}
function talkTick(c, f, words, base) { // drive the mouth for one speaking character; returns openness 0..1
  const o = speakOpen(words, f);
  mouthSet(c, o < 0.18 ? base : o < 0.48 ? 'talk1' : o < 0.78 ? 'talk2' : 'talk3');
  if (c.userData.decal) c.userData.decal.position.y = -0.010 * o; // the jaw works a little under the flap (the decal dips as the mouth opens wide)
  return o;
}
const springBack = (f, t0, rate = 0.45, decay = 8) => f > t0 ? Math.sin((f - t0) * rate) * Math.exp(-(f - t0) / decay) : 0; // follow-through: a damped settle after a move lands
function armsRest(c, lift = 0.02) { kitSolveArm(c.armR, 1, 0.31, lift, 1); kitSolveArm(c.armL, -1, -0.31, lift, 1); }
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
/* ---- adapters: the kit rig behind this file's established character interface ----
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
  const c = buildKitChar('engineer', { seated: false, expr: 'neutral', S: 1.6, headTilt: 0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  scene.add(c.group);
  c.group.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(c.group); c.inner.position.y -= bb.min.y; // feet land exactly on grp-local 0
  const A = charAdapter(c);
  const sack = makeSack(); sack.scale.setScalar(0.625); A.spine.add(sack); // scale: torso-inner units -> the round-13 world size
  return { ...A, scarf: c.userData.scarf, sack };
}
const ENG = makeEngineer();
function makeRival() {
  const c = buildKitChar('rival', { seated: false, expr: 'neutral', S: 1.26, headTilt: -0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  setExpr(c, 'lid', 'angry', 'smile', 0.12); // the held mocking grin — in kit spec: sly eyes + sly brows + grinTeeth under the handlebar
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
  /* the kid — the kit character system again (SPEC: same system for every character) */
  const kidC = buildKitChar('kid', { seated: false, expr: 'shock', S: 1.3, headTilt: 0.05 });
  ownFace(kidC); kidC.userData.legBase = [kidC.hips.children[0].rotation.z, kidC.hips.children[1].rotation.z];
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
  const c = buildKitChar('engineer', { seated: true, expr: 'neutral', S: 1.12, headTilt: 0.02 });
  ownFace(c); c.userData.legBase = [c.hips.children[0].rotation.z, c.hips.children[1].rotation.z];
  const scarf2 = c.userData.scarf;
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
   NECK/BODY LAW: heads move on the rig's real neck joint (the group that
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
    kitSolveArm(ENG.char.armR, 1, 0.3625 + 0.15 * ct, 0.2925 + 0.15 * st, 1); // right hand -> sack top-right corner
    kitSolveArm(ENG.char.armL, -1, 0.3625 - 0.15 * ct, 0.2925 - 0.15 * st, 1); // left hand -> sack top-left corner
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
    kitSolveArm(KID.char.armR, 1, 0.34 * Math.sin(ph), 0.60 + 0.30 * Math.cos(ph), 1);
    kitSolveArm(KID.char.armL, -1, 0.34 * Math.sin(ph + Math.PI), 0.60 + 0.30 * Math.cos(ph + Math.PI), 1);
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
      kitSolveArm(ENG2.char.armR, 1, 0.339 + 0.10 * pull, 0.428 - 0.07 * pull, 1); // the hand rides the lever knob
      kitSolveArm(ENG2.char.armL, -1, -0.30, 0.10, 1);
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
