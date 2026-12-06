// Topic K8R — 5s DEMO: "Why This Man Built His House on Railway Tracks"
// (Clip Chief short k8r0QE9mYWo), rebuilt in our coded three.js system:
// variety character factory (demo10), SmoothDamp TRACKING camera
// (system-clip10), real physics accents, soft shadows, warm grade.
// The reference's OWN voice (first 5.0s) drives word captions + beats.
// Shots (30fps, 150 frames):
//   S1 f0-34    tea pour, medium close (static tracking hold)
//   S2 f35-94   track chase — camera follows the blue coach toward the house
//   S3 f95-129  tea table wide — steam train passes behind the man
//   S4 f130-149 aerial arc over the house, train approaching on the diagonal
// Deterministic: window.renderFrame(f) renders frame f of 0..149.
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 150;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
{ // gradient sky backdrop (screen-space): blue -> warm horizon
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(0.55, '#a8cbe8'); gr.addColorStop(0.8, '#dcebf2'); gr.addColorStop(1, '#f2e8ce');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}

const hemi = new THREE.HemisphereLight(0xffeec9, 0x9a7040, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffbe78, 3.05);
sun.position.set(6, 9, 4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xbfd6ff, 0.32);
fill.position.set(-5, 3, 6); scene.add(fill);
const bounce = new THREE.DirectionalLight(0xff9a3c, 0.55);
bounce.position.set(2, 1.5, -6); scene.add(bounce);
{ // image-based ambience (same tiny gradient env as demo10) for standard materials
  const env = new THREE.Scene();
  const mk = (c, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  mk(0xfff2cf, 20, 10, 0, 8, 0, 0, Math.PI / 2);
  mk(0x8a5f30, 20, 10, 0, -4, 0, 0, -Math.PI / 2);
  mk(0xbcd7f0, 24, 12, 0, 3, -10);
  mk(0xffd9a0, 16, 10, 10, 3, 4, -Math.PI / 2.4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.04).texture;
}
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);
scene.add(camera);

// ---------- helpers ----------
const INK = 0x241726;
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const seg = (f, a, b) => ease((f - a) / (b - a));
function noiseTex(base, fleck, n = 2600, size = 512, patches = 0) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  let sd = 99; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < patches; i++) {
    const px = rnd() * size, py = rnd() * size, pr = 42 + rnd() * 95;
    const pg = g.createRadialGradient(px, py, 4, px, py, pr);
    const col = fleck[(rnd() * fleck.length) | 0];
    pg.addColorStop(0, col + 'cc'); pg.addColorStop(1, col + '00');
    g.fillStyle = pg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  for (let i = 0; i < n; i++) {
    const r = 1 + rnd() * 3.2;
    g.fillStyle = fleck[(rnd() * fleck.length) | 0];
    g.globalAlpha = 0.16 + rnd() * 0.3;
    g.beginPath(); g.arc(rnd() * size, rnd() * size, r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function inkEdges(mesh, color = INK, opacity = 0.4) {
  const e = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, 24),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  mesh.add(e); return e;
}
// soft radial sprite texture (steam puffs, wisps)
const puffTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const rg = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.38)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
// A deterministic steam emitter: puffs are a pure function of frame.
// emitterFn(f) -> [x,y,z] of the stack at frame f. Puffs trail behind
// (drift), rise, expand and fade over their life.
function makeSteam(n, interval, life, scale0, scale1, drift, tint = 0xffffff) {
  const grp = new THREE.Group();
  const sprites = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, color: tint, opacity: 0 }));
    grp.add(s); sprites.push(s);
  }
  return {
    group: grp,
    update(f, emitterFn) {
      for (let i = 0; i < n; i++) {
        const birth = i * interval;
        let age = (f - birth) % (n * interval); if (age < 0) age += n * interval;
        const bf = f - age; // frame at which this puff was born
        const [ex, ey, ez] = emitterFn(Math.max(0, bf));
        const u = age / life;
        const s = sprites[i];
        if (u > 1) { s.material.opacity = 0; continue; }
        s.position.set(ex + drift[0] * age, ey + drift[1] * age, ez + drift[2] * age);
        const sc = scale0 + (scale1 - scale0) * u;
        s.scale.set(sc, sc * 0.82, 1);
        s.material.opacity = 0.62 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) * (1 - u * 0.55);
      }
    }
  };
}
// thin cylinder stretched between two points (tea stream, rails helpers)
const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
function setBeam(mesh, ax, ay, az, bx, by, bz) {
  _dir.set(bx - ax, by - ay, bz - az);
  const len = _dir.length();
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.scale.set(1, len, 1);
  mesh.quaternion.setFromUnitVectors(_up, _dir.normalize());
}

// ---------- TRACKING CAMERA (system-clip10 SmoothDamp chase, verbatim logic) ----------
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
    cam.pos[0] + Math.sin(t * 1.31) * 0.012,
    cam.pos[1] + Math.sin(t * 1.73 + 1.2) * 0.009,
    cam.pos[2]);
  camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
  camera.rotation.z += 0.01 * Math.sin(t * 0.45);
}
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
  if (o.moustacheXL) {
    // K8R TEA MAN: a HUGE black HANDLEBAR moustache — a thick sweeping
    // band across the whole lower face, ends curling UP into spirals
    // beside the cheeks (the reference man's signature). Covers the mouth.
    g.strokeStyle = o.moustacheXL; g.lineCap = 'round';
    g.lineWidth = 27;
    g.beginPath(); g.moveTo(184, 228); g.quadraticCurveTo(256, 258, 328, 228); g.stroke();
    g.lineWidth = 15; // curled-up ends
    g.beginPath(); g.arc(172, 220, 12.5, Math.PI * 0.35, Math.PI * 1.95); g.stroke();
    g.beginPath(); g.arc(340, 220, 12.5, Math.PI * 1.05, Math.PI * 2.65); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 6; // top sheen on the band
    g.beginPath(); g.moveTo(196, 219); g.quadraticCurveTo(256, 243, 316, 219); g.stroke();
    g.save(); g.translate(256, 246); g.scale(1, 0.20); // soft shade pooled under it
    const xsg = g.createRadialGradient(0, 0, 4, 0, 0, 66);
    xsg.addColorStop(0, 'rgba(140,92,48,0.28)'); xsg.addColorStop(1, 'rgba(140,92,48,0)');
    g.fillStyle = xsg; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.restore();
  }
  if (o.moustache && !o.moustacheXL) {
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
  if (o.mouth === 'none') { /* mouth hidden under the big moustache */ }
  else if (o.mouth === 'grit') { // compact teeth-grit on strain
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
  } else if (kind === 'yflat') {
    // K8R TEA MAN: big GOLDEN-YELLOW baker-boy cap — tall wide dome,
    // panel seams radiating from the top button, wide soft brim
    g.save(); g.translate(256, 104); g.rotate(-0.03); g.translate(-256, -104);
    const yg = g.createLinearGradient(0, 16, 0, 102);
    yg.addColorStop(0, '#f9d45e'); yg.addColorStop(0.55, '#efa916'); yg.addColorStop(1, '#c07f0a');
    g.beginPath();
    g.moveTo(166, 100); g.quadraticCurveTo(174, 24, 256, 18);
    g.quadraticCurveTo(338, 24, 346, 100); g.closePath();
    g.fillStyle = yg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.save();
    g.beginPath();
    g.moveTo(166, 100); g.quadraticCurveTo(174, 24, 256, 18);
    g.quadraticCurveTo(338, 24, 346, 100); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(122,72,4,0.55)'; g.lineWidth = 4.5;
    for (const bx of [198, 227, 285, 314]) { // panel seams fanning from the button
      g.beginPath(); g.moveTo(256, 24); g.quadraticCurveTo(bx + (256 - bx) * 0.25, 60, bx, 100); g.stroke();
    }
    g.beginPath(); g.moveTo(256, 24); g.lineTo(256, 100); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.beginPath(); g.ellipse(218, 36, 36, 9, -0.15, 0, 7); g.fill();
    g.restore();
    g.beginPath(); g.arc(256, 22, 6.5, 0, 7); // top button
    g.fillStyle = '#b97c08'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.ellipse(256, 105, 107, 12.5, 0, 0, 7); // wide brim
    const ybg = g.createLinearGradient(0, 94, 0, 118);
    ybg.addColorStop(0, '#e8a812'); ybg.addColorStop(1, '#9c6606');
    g.fillStyle = ybg; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.strokeStyle = 'rgba(255,240,200,0.45)'; g.lineWidth = 2.2;
    g.beginPath();
    for (let sx = 168; sx <= 332; sx += 14) { g.moveTo(sx, 103); g.lineTo(sx + 6, 103); }
    g.stroke();
    g.save(); g.translate(256, 118); g.scale(1, 0.17); // brim shadow on the forehead
    const ysh = g.createRadialGradient(0, 0, 8, 0, 0, 108);
    ysh.addColorStop(0, 'rgba(24,14,24,0.44)'); ysh.addColorStop(0.6, 'rgba(24,14,24,0.20)'); ysh.addColorStop(1, 'rgba(24,14,24,0)');
    g.fillStyle = ysh; g.beginPath(); g.arc(0, 0, 108, 0, 7); g.fill(); g.restore();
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
  if (o.bowtie) { // K8R TEA MAN: white shirt V + RED BOW TIE at the neck
    g.beginPath(); g.moveTo(226, 296); g.lineTo(286, 296); g.lineTo(256, 356); g.closePath();
    g.fillStyle = '#f4f1e6'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(256, 315); g.lineTo(212, 293); g.lineTo(217, 339); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(256, 315); g.lineTo(300, 293); g.lineTo(295, 339); g.closePath();
    g.fillStyle = '#c2262f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.strokeStyle = 'rgba(90,10,16,0.5)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(248, 306); g.lineTo(228, 314); g.stroke();
    g.beginPath(); g.moveTo(264, 306); g.lineTo(284, 314); g.stroke();
    g.beginPath(); g.arc(256, 315, 11, 0, 7);
    g.fillStyle = '#d02c36'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.ellipse(252, 310, 4.5, 3, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill();
  }
  if (o.scarf && !o.bowtie) { // worker: red neckerchief — POLISH R2: BUNCHED KNOT at the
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
  limb(g, 206, 308, (206 + o.handL[0]) / 2, (308 + o.handL[1]) / 2 + 24, o.handL[0], o.handL[1], 13, o.armCol || '#1d1a24');
  limb(g, 306, 308, (306 + o.handR[0]) / 2, (308 + o.handR[1]) / 2 + 24, o.handR[0], o.handR[1], 13, o.armCol || '#1d1a24');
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


// (factory cards from demo10 are unused here — the tea man has his own card)
worker.visible = false; boss.visible = false;

// ---------- K8R world ----------
function brickTexFn() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#c9b294'; x.fillRect(0, 0, 512, 256); // mortar
  let sd = 31; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cols = ['#a8503c', '#9c4832', '#b25a41', '#a04a34', '#8f4230'];
  const bh = 32, bw = 84;
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * bw / 2;
    for (let col = -1; col < 7; col++) {
      x.fillStyle = cols[(rnd() * cols.length) | 0];
      x.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
      x.fillStyle = 'rgba(255,220,180,0.10)';
      x.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, 5);
      x.fillStyle = 'rgba(40,10,0,0.13)';
      x.fillRect(col * bw + off + 2, row * bh + bh - 8, bw - 4, 6);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const brickTex = brickTexFn();
const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9, envMapIntensity: 0.15 });
const creamMat = new THREE.MeshStandardMaterial({ color: 0xe9ddc0, roughness: 0.8, envMapIntensity: 0.15 });
const roofMat = new THREE.MeshStandardMaterial({ color: 0x4a4d55, roughness: 0.95, envMapIntensity: 0.1 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x46586a, roughness: 0.22, metalness: 0.25, envMapIntensity: 0.7 });
function checkerTexFn() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#f4ecdc'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(198,38,47,0.78)';
  const s = 32;
  for (let i = 0; i < 8; i += 2) { x.fillRect(i * s, 0, s, 256); x.fillRect(0, i * s, 256, s); }
  x.fillStyle = 'rgba(120,10,16,0.16)';
  for (let i = 0; i < 8; i++) { x.fillRect(i * s, 0, 2, 256); x.fillRect(0, i * s, 256, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const checkerTex = checkerTexFn();
const grassTex = noiseTex('#77a647', ['#5d8a38', '#93bc5e', '#6b9a41', '#a8cc77', '#4e7a2e'], 5200, 512, 14);
const gravelTex = noiseTex('#6e5a49', ['#54432f', '#8d7860', '#3e3226', '#a08b6d'], 9000, 512, 10);

function makeWindow(parent, x, y, shutter) {
  const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
  box(0.68, 0.92, 0.07, creamMat, 0, 0, 0.02, g);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.78), glassMat);
  gl.position.set(0, 0, 0.06); g.add(gl);
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.72),
    new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.35 }));
  streak.position.set(-0.1, 0, 0.065); streak.rotation.z = 0.5; g.add(streak);
  box(0.05, 0.78, 0.02, creamMat, 0, 0, 0.07, g);
  box(0.54, 0.05, 0.02, creamMat, 0, 0, 0.07, g);
  if (shutter) {
    const sm = new THREE.MeshStandardMaterial({ color: 0x3f6e4e, roughness: 0.85 });
    box(0.22, 0.92, 0.03, sm, -0.47, 0, 0.02, g);
    box(0.22, 0.92, 0.03, sm, 0.47, 0, 0.02, g);
  }
  return g;
}
// The brick house with the railway ARCH through its middle. Local space:
// front face at z=0 (body extends to z=-1.6), arch centre x=+0.3.
function buildHouse() {
  const H = new THREE.Group();
  box(2.95, 3.1, 1.6, brickMat, -1.825, 1.55, -0.8, H);
  box(2.35, 3.1, 1.6, brickMat, 2.125, 1.55, -0.8, H);
  box(1.3, 1.3, 1.6, brickMat, 0.3, 2.45, -0.8, H); // lintel over the arch
  const dark = new THREE.MeshStandardMaterial({ color: 0x191009, roughness: 1 });
  box(1.26, 1.78, 0.1, dark, 0.3, 0.89, -1.5, H); // arch tunnel darkness
  box(1.5, 0.13, 0.06, creamMat, 0.3, 1.87, 0.03, H); // arch trim
  box(6.62, 0.09, 0.05, creamMat, 0, 1.6, 0.02, H); // string course band
  // roof: two slabs + gable triangles
  const s1 = box(6.95, 0.09, 1.85, roofMat, 0, 3.68, -0.22, H); s1.rotation.x = 0.80;
  const s2 = box(6.95, 0.09, 1.85, roofMat, 0, 3.68, -1.38, H); s2.rotation.x = -0.80;
  const triShape = new THREE.BufferGeometry();
  triShape.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0.8, 3.02, 0, -0.8, 3.02, 0, 0, 4.42, 0]), 3));
  triShape.computeVertexNormals();
  for (const gx of [-3.31, 3.31]) {
    const tri = new THREE.Mesh(triShape, new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9, side: THREE.DoubleSide }));
    tri.rotation.y = Math.PI / 2; tri.position.set(gx, 0, -0.8); tri.castShadow = true; H.add(tri);
  }
  for (const cx of [-2.2, 2.4]) { // chimneys with caps + pots
    box(0.44, 1.15, 0.44, brickMat, cx, 4.2, -0.8, H);
    box(0.58, 0.09, 0.58, creamMat, cx, 4.8, -0.8, H);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0x8a4a38, roughness: 0.9 }));
    pot.position.set(cx - 0.1, 4.95, -0.8); pot.castShadow = true; H.add(pot);
    const pot2 = pot.clone(); pot2.position.x = cx + 0.1; H.add(pot2);
  }
  makeWindow(H, -2.35, 2.2, true); // upper row (centres y=2.2)
  makeWindow(H, -1.05, 2.2, false);
  makeWindow(H, 1.65, 2.2, false);
  makeWindow(H, 2.75, 2.2, false);
  makeWindow(H, -2.35, 0.98, false); // lower row (door sits at x=-1.05)
  makeWindow(H, 1.65, 0.98, false);
  makeWindow(H, 2.75, 0.98, false);
  // blue front door (left block, lower)
  const doorM = new THREE.MeshStandardMaterial({ color: 0x2c4f9e, roughness: 0.6, envMapIntensity: 0.3 });
  box(0.76, 1.58, 0.07, doorM, -1.05, 0.79, 0.03, H);
  box(0.6, 0.62, 0.02, doorM, -1.05, 1.12, 0.07, H);
  box(0.6, 0.55, 0.02, doorM, -1.05, 0.42, 0.07, H);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8b25e, metalness: 0.7, roughness: 0.3 }));
  knob.position.set(-0.76, 0.79, 0.09); H.add(knob);
  // TV antenna (shot-3 skyline detail)
  const am = new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.6, metalness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 6), am);
  pole.position.set(1.15, 4.6, -0.8); H.add(pole);
  box(0.55, 0.03, 0.03, am, 1.15, 4.95, -0.8, H);
  box(0.4, 0.03, 0.03, am, 1.15, 4.78, -0.8, H);
  return H;
}
// railway track along local +X (rails at z=+-0.36), length L
function buildTrackX(L) {
  const T = new THREE.Group();
  const bal = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.7), new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1, envMapIntensity: 0.08 }));
  bal.rotation.x = -Math.PI / 2; bal.position.y = 0.015; bal.receiveShadow = true; T.add(bal);
  const slpM = new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 1 });
  const n = Math.floor(L / 0.55);
  for (let i = 0; i < n; i++) box(0.24, 0.05, 1.5, slpM, -L / 2 + 0.3 + i * 0.55, 0.045, 0, T);
  const railM = new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.55, roughness: 0.35, envMapIntensity: 0.7 });
  box(L, 0.075, 0.055, railM, 0, 0.1, -0.36, T);
  box(L, 0.075, 0.055, railM, 0, 0.1, 0.36, T);
  return T;
}
function tree(parent, x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.1 * s, 0.85 * s, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 1 }));
  trunk.position.y = 0.42 * s; trunk.castShadow = true; g.add(trunk);
  const lm = new THREE.MeshStandardMaterial({ color: 0x5d8a38, roughness: 1, envMapIntensity: 0.12 });
  const lm2 = new THREE.MeshStandardMaterial({ color: 0x6f9c44, roughness: 1, envMapIntensity: 0.12 });
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.52 * s, 10, 8), lm);
  b1.position.y = 1.15 * s; b1.castShadow = true; g.add(b1);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.36 * s, 9, 7), lm2);
  b2.position.set(0.3 * s, 1.45 * s, 0.08 * s); b2.castShadow = true; g.add(b2);
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 9, 7), lm);
  b3.position.set(-0.32 * s, 1.38 * s, -0.06 * s); g.add(b3);
  return g;
}
function hill(parent, x, z, r, h) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12),
    new THREE.MeshStandardMaterial({ color: 0x7fae56, roughness: 1, envMapIntensity: 0.1 }));
  m.scale.set(1, h / r, 1); m.position.set(x, 0, z); parent.add(m); return m;
}
function cloud(parent, x, y, z, s) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (const [dx, dy, sc] of [[0, 0, 1], [1.1, -0.08, 0.7], [-1.05, -0.05, 0.75], [0.4, 0.22, 0.6]]) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0.85, depthWrite: false }));
    sp.position.set(dx * s, dy * s, 0); sp.scale.set(2.6 * s * sc, 1.15 * s * sc, 1); g.add(sp);
  }
  return g;
}

// ---------- tea table set ----------
function buildTableSet() {
  const T = new THREE.Group();
  const clothM = new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.9, envMapIntensity: 0.12 });
  const top = box(2.3, 0.07, 1.35, clothM, 0, 1.0, 0, T);
  top.material.map = checkerTex;
  const skirtM = clothM.clone(); skirtM.map = checkerTex.clone(); skirtM.map.repeat.set(4, 1); skirtM.map.needsUpdate = true;
  const sk1 = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.56), skirtM);
  sk1.position.set(0, 0.7, 0.675); T.add(sk1);
  const sk2 = sk1.clone(); sk2.position.z = -0.675; sk2.rotation.y = Math.PI; T.add(sk2);
  const sk3 = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.56), skirtM);
  sk3.position.set(1.15, 0.7, 0); sk3.rotation.y = Math.PI / 2; T.add(sk3);
  const sk4 = sk3.clone(); sk4.position.x = -1.15; sk4.rotation.y = -Math.PI / 2; T.add(sk4);
  const woodM = new THREE.MeshStandardMaterial({ color: 0x4c3a26, roughness: 0.95 });
  box(0.17, 0.62, 0.17, woodM, 0, 0.42, 0, T); // pedestal
  box(0.95, 0.09, 0.15, woodM, 0, 0.05, 0, T); // cross feet
  box(0.15, 0.09, 0.95, woodM, 0, 0.05, 0, T);
  const porc = new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.35, envMapIntensity: 0.5 });
  // cup + saucer (world target of the pour)
  const cup = new THREE.Group(); cup.position.set(0.6, 1.035, -0.3); T.add(cup);
  const sau = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.07, 0.02, 18), porc);
  sau.position.y = 0.01; sau.castShadow = true; cup.add(sau);
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.058, 0.105, 18, 1, true), porc);
  cp.position.y = 0.07; cp.castShadow = true; cup.add(cp);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.078, 18),
    new THREE.MeshStandardMaterial({ color: 0x9a5c22, roughness: 0.25 }));
  tea.rotation.x = -Math.PI / 2; tea.position.y = 0.105; cup.add(tea);
  const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI), porc);
  hnd.position.set(0.095, 0.07, 0); hnd.rotation.z = -Math.PI / 2; cup.add(hnd);
  // plate + layered cake (left of the man)
  const plate = new THREE.Group(); plate.position.set(-0.72, 1.035, -0.28); T.add(plate);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.022, 20), porc);
  pl.castShadow = true; plate.add(pl);
  const cakeM1 = new THREE.MeshStandardMaterial({ color: 0xe8d9b0, roughness: 0.8 });
  const cakeM2 = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.8 });
  box(0.17, 0.045, 0.17, cakeM1, 0, 0.035, 0, plate);
  box(0.15, 0.04, 0.15, cakeM2, 0, 0.077, 0, plate);
  box(0.13, 0.04, 0.13, cakeM1, 0, 0.117, 0, plate);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xb0202c, roughness: 0.3 }));
  cherry.position.set(0, 0.155, 0); plate.add(cherry);
  return { group: T, cup, plate };
}
function buildTeapot() {
  const P = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({ color: 0x2f6fb4, roughness: 0.32, metalness: 0.1, envMapIntensity: 0.7 });
  const blueD = new THREE.MeshStandardMaterial({ color: 0x1f4d80, roughness: 0.4, envMapIntensity: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14), blue);
  body.scale.set(1, 0.86, 1); body.position.set(0.03, -0.055, 0); body.castShadow = true; P.add(body); inkEdges(body, INK, 0.25);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.022, 14), blueD);
  lid.position.set(0.03, 0.032, 0); P.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), blueD);
  knob.position.set(0.03, 0.052, 0); P.add(knob);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.034, 0.14, 10), blue);
  spout.position.set(0.125, 0.005, 0); spout.rotation.z = -0.62; spout.castShadow = true; P.add(spout);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 18, Math.PI), blueD);
  handle.position.set(-0.075, -0.03, 0); handle.rotation.z = Math.PI / 2; P.add(handle);
  return P;
}
// ---------- trains ----------
function coachRearTexFn() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#2c4f9e'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#e9e2cc'; x.fillRect(28, 26, 200, 178);
  x.strokeStyle = '#241726'; x.lineWidth = 7; x.strokeRect(28, 26, 200, 178);
  x.beginPath(); x.moveTo(128, 26); x.lineTo(128, 204); x.stroke();
  for (const wx of [62, 160]) { // two arched windows
    x.fillStyle = '#2c3844';
    x.beginPath(); x.moveTo(wx, 150); x.lineTo(wx, 66); x.quadraticCurveTo(wx + 17, 44, wx + 34, 66); x.lineTo(wx + 34, 150); x.closePath(); x.fill();
    x.strokeStyle = '#e9e2cc'; x.lineWidth = 5; x.stroke();
    x.fillStyle = 'rgba(210,235,255,0.4)'; x.fillRect(wx + 6, 74, 8, 62);
  }
  x.fillStyle = '#f2b21e'; x.fillRect(14, 40, 7, 150); x.fillRect(235, 40, 7, 150); // gold handrails
  x.beginPath(); x.arc(128, 226, 13, 0, 7); x.fillStyle = '#c2262f'; x.fill(); // red tail lamp
  x.strokeStyle = '#241726'; x.lineWidth = 5; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function coachSideTexFn() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#2c4f9e'; x.fillRect(0, 0, 1024, 256);
  x.fillStyle = '#e9e2cc'; x.fillRect(0, 42, 1024, 128);
  x.fillStyle = '#f2b21e'; x.fillRect(0, 34, 1024, 8); x.fillRect(0, 170, 1024, 8);
  for (let i = 0; i < 5; i++) {
    const wx = 52 + i * 196;
    x.fillStyle = '#2c3844';
    x.beginPath(); x.moveTo(wx, 150); x.lineTo(wx, 66); x.quadraticCurveTo(wx + 40, 42, wx + 80, 66); x.lineTo(wx + 80, 150); x.closePath(); x.fill();
    x.strokeStyle = '#241726'; x.lineWidth = 6; x.stroke();
    x.fillStyle = 'rgba(210,235,255,0.35)'; x.fillRect(wx + 12, 76, 16, 62);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const coachRearTex = coachRearTexFn(), coachSideTex = coachSideTexFn();
// Coach: length along local Z, FRONT at -Z, rear face at +Z.
function makeCoach() {
  const C = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({ color: 0x2c4f9e, roughness: 0.5, envMapIntensity: 0.35 });
  const body = box(1.5, 1.6, 4.6, blue, 0, 1.32, 0, C); inkEdges(body, INK, 0.3);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 4.6, 14, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.7 }));
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 2.12; roof.castShadow = true; C.add(roof);
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.56),
    new THREE.MeshStandardMaterial({ map: coachRearTex, roughness: 0.5 }));
  rear.position.set(0, 1.32, 2.315); C.add(rear);
  const sideM = new THREE.MeshStandardMaterial({ map: coachSideTex, roughness: 0.5 });
  for (const sx of [-0.76, 0.76]) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 1.14), sideM);
    sp.position.set(sx, 1.36, 0); sp.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; C.add(sp);
  }
  box(1.3, 0.28, 4.3, new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.9 }), 0, 0.52, 0, C);
  const wheelM = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.6, metalness: 0.3 });
  for (const bz of [-1.5, 1.5]) for (const wx of [-0.56, 0.56]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), wheelM);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.3, bz); C.add(w);
  }
  return C;
}
// Steam locomotive: length along local X, FRONT at -X.
function makeLoco() {
  const L = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: 0x1d1f26, roughness: 0.55, metalness: 0.25, envMapIntensity: 0.4 });
  const black2 = new THREE.MeshStandardMaterial({ color: 0x26282f, roughness: 0.6, metalness: 0.2 });
  box(2.35, 0.2, 0.95, black2, 0, 0.44, 0, L); // frame
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.4, 18), black);
  boiler.rotation.z = Math.PI / 2; boiler.position.set(-0.38, 0.98, 0); boiler.castShadow = true; L.add(boiler); inkEdges(boiler, INK, 0.2);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 18), black2);
  face.rotation.z = Math.PI / 2; face.position.set(-1.1, 0.98, 0); L.add(face);
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.07, 0.44, 12), black);
  chim.position.set(-0.85, 1.52, 0); chim.castShadow = true; L.add(chim);
  const brass = new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: 0.65, roughness: 0.35, envMapIntensity: 0.8 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass);
  dome.position.set(-0.32, 1.3, 0); L.add(dome);
  const dome2 = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), black2);
  dome2.position.set(0.08, 1.31, 0); L.add(dome2);
  const cab = box(0.88, 1.18, 1.02, black2, 0.74, 1.08, 0, L); inkEdges(cab, INK, 0.3);
  box(0.98, 0.07, 1.12, black, 0.74, 1.7, 0, L); // cab roof
  const winM = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xcf8a3a, emissiveIntensity: 0.35, roughness: 0.4 });
  for (const sz of [-0.52, 0.52]) {
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.46), winM);
    wp.position.set(0.74, 1.28, sz); wp.rotation.y = sz > 0 ? 0 : Math.PI; L.add(wp);
  }
  const cow = box(0.52, 0.42, 0.92, new THREE.MeshStandardMaterial({ color: 0x8a2e2e, roughness: 0.7 }), -1.28, 0.26, 0, L);
  cow.rotation.z = 0.55;
  const wheelM = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.55, metalness: 0.35 });
  const hubM = new THREE.MeshStandardMaterial({ color: 0x9aa2ac, roughness: 0.4, metalness: 0.5 });
  for (const wz of [-0.5, 0.5]) for (const [wx, wr] of [[-0.72, 0.3], [0.02, 0.3], [0.74, 0.35]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 0.07, 16), wheelM);
    w.rotation.x = Math.PI / 2; w.position.set(wx, wr, wz); L.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 10), hubM);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, wr, wz); L.add(hub);
  }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.12, 10), brass);
  lamp.rotation.z = Math.PI / 2; lamp.position.set(-1.16, 1.28, 0); L.add(lamp);
  return L;
}

// ---------- SET A: house front + tea table (shots 1 & 3) ----------
const setA = new THREE.Group(); scene.add(setA);
{
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(70, 44), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1, envMapIntensity: 0.1 }));
  grassTex.repeat.set(9, 6);
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -6); gnd.receiveShadow = true; setA.add(gnd);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.6), new THREE.MeshStandardMaterial({ map: noiseTex('#b89a68', ['#9c7c4c', '#d0b183', '#8a6a3e'], 3800, 512, 10), roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2; dirt.position.set(0, 0.008, -4.3); dirt.receiveShadow = true; setA.add(dirt);
  const house = buildHouse(); house.position.set(0, 0, -6.5); setA.add(house);
  const track = buildTrackX(34); track.position.set(0, 0, -3.1); setA.add(track);
  tree(setA, -5.4, -5.2, 1.35); tree(setA, 5.8, -4.8, 1.15); tree(setA, -6.8, -8.5, 1.7); tree(setA, 7.2, -9, 1.5);
  cloud(setA, -4.5, 6.8, -15, 1.7); cloud(setA, 4.2, 7.6, -17, 2.1); cloud(setA, 0.5, 8.6, -22, 2.6);
}
const tableSet = buildTableSet();
tableSet.group.position.set(-0.35, 0, -0.9); setA.add(tableSet.group);
const teapot = buildTeapot(); setA.add(teapot);
const streamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 1, 6),
  new THREE.MeshBasicMaterial({ color: 0xe8b264, transparent: true, opacity: 0.95 }));
setA.add(streamMesh);
const cupSteam = makeSteam(3, 13, 38, 0.05, 0.17, [0.004, 0.017, 0]);
setA.add(cupSteam.group);
const blobTable = blob(2.3); blobTable.position.set(-0.35, 0.02, -0.8);
const blobMan = blob(1.25); blobMan.position.set(-0.33, 0.021, -1.4);
// shot-3 passing train (loco + 2 side coaches), travels right -> left
function makeCoachSide() {
  const C = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({ color: 0x2c4f9e, roughness: 0.5, envMapIntensity: 0.35 });
  const body = box(4.6, 1.6, 1.5, blue, 0, 1.32, 0, C); inkEdges(body, INK, 0.3);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 4.6, 14), new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.7 }));
  roof.rotation.z = Math.PI / 2; roof.scale.set(1, 0.42, 1); roof.position.y = 2.06; roof.castShadow = true; C.add(roof);
  const sideM = new THREE.MeshStandardMaterial({ map: coachSideTex, roughness: 0.5 });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 1.14), sideM);
  sp.position.set(0, 1.36, 0.76); C.add(sp);
  box(4.3, 0.28, 1.3, new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.9 }), 0, 0.52, 0, C);
  const wheelM = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.6, metalness: 0.3 });
  for (const bz of [-0.56, 0.56]) for (const wx of [-1.5, 1.5]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), wheelM);
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.3, bz); C.add(w);
  }
  return C;
}
const trainA = new THREE.Group(); setA.add(trainA);
const locoA = makeLoco(); trainA.add(locoA);
const coachA1 = makeCoachSide(); trainA.add(coachA1);
const coachA2 = makeCoachSide(); trainA.add(coachA2);
const frontX = f => 3.4 - 0.30 * Math.max(0, f - 95);
const steamA = makeSteam(7, 5, 30, 0.22, 0.9, [-0.012, 0.03, 0]);
setA.add(steamA.group);

// ---------- SET B: track chase (shot 2) ----------
const setB = new THREE.Group(); scene.add(setB);
const coachZ = f => -16 - Math.max(0, f - 35) * 0.295;
let coachB;
{
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(36, 84), new THREE.MeshStandardMaterial({ map: grassTex.clone(), roughness: 1, envMapIntensity: 0.1 }));
  gnd.material.map.repeat.set(5, 12); gnd.material.map.needsUpdate = true;
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -26); gnd.receiveShadow = true; setB.add(gnd);
  for (let i = 0; i < 6; i++) { // mow stripes
    const st = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 84), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x86b45e : 0x77a647, roughness: 1 }));
    st.rotation.x = -Math.PI / 2; st.position.set(-8.75 + i * 3.2, 0.004, -26); setB.add(st);
  }
  const bal = box(2.6, 0.06, 80, new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1 }), 0, 0.02, -26, setB);
  bal.castShadow = false;
  const slpM = new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 1 });
  for (let z = 6; z > -58; z -= 0.55) box(1.5, 0.05, 0.24, slpM, 0, 0.055, z, setB);
  const railM = new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.55, roughness: 0.35, envMapIntensity: 0.7 });
  box(0.055, 0.075, 80, railM, -0.36, 0.1, -26, setB);
  box(0.055, 0.075, 80, railM, 0.36, 0.1, -26, setB);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 80), new THREE.MeshStandardMaterial({ color: 0xc9b294, roughness: 1 }));
  path.rotation.x = -Math.PI / 2; path.position.set(2.35, 0.006, -26); setB.add(path);
  const poleM = new THREE.MeshStandardMaterial({ color: 0x4c3a26, roughness: 0.95 });
  for (let z = 2; z > -58; z -= 9) { // telegraph poles, left
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 7), poleM);
    p.position.set(-2.7, 1.8, z); p.castShadow = true; setB.add(p);
    box(0.78, 0.06, 0.06, poleM, -2.7, 3.28, z, setB);
    box(0.6, 0.06, 0.06, poleM, -2.7, 3.02, z, setB);
  }
  const postM = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.8 });
  const capM = new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.7 });
  for (let z = 4; z > -56; z -= 2.3) for (const px of [-2.0, 2.0]) { // lineside posts
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.58, 7), postM);
    p.position.set(px, 0.29, z); setB.add(p);
    box(0.11, 0.06, 0.11, capM, px, 0.6, z, setB);
  }
  tree(setB, -6, -8, 1.4); tree(setB, 7, -14, 1.2); tree(setB, -8, -22, 1.7); tree(setB, 6, -30, 1.3);
  tree(setB, -5.5, -38, 1.1); tree(setB, 8, -44, 1.5); tree(setB, -9, -50, 1.4); tree(setB, 5, -52, 1.2);
  hill(setB, -17, -56, 16, 5); hill(setB, 19, -60, 20, 6); hill(setB, 0, -72, 28, 7);
  const houseB = buildHouse(); houseB.position.set(0, 0, -40.5); setB.add(houseB);
  cloud(setB, -6, 8.5, -20, 2); cloud(setB, 5, 9.5, -35, 2.4); cloud(setB, -3, 10.5, -52, 3);
  coachB = makeCoach(); setB.add(coachB);
}
const steamB = makeSteam(8, 5, 34, 0.3, 1.2, [0.006, 0.034, 0.03], 0xf4f6f8);
setB.add(steamB.group);
const smokeHouseB = makeSteam(4, 11, 48, 0.25, 0.95, [0.009, 0.024, 0], 0xe9e9e9);
setB.add(smokeHouseB.group);

// ---------- SET C: aerial (shot 4) ----------
const setC = new THREE.Group(); scene.add(setC);
const consistC = new THREE.Group();
let puffsC = [];
{
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(130, 105), new THREE.MeshStandardMaterial({ map: grassTex.clone(), roughness: 1, envMapIntensity: 0.1 }));
  gnd.material.map.repeat.set(14, 11); gnd.material.map.needsUpdate = true;
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -8); gnd.receiveShadow = true; setC.add(gnd);
  let sd = 47; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const patchCols = [0x6f9c44, 0x86b45e, 0x5d8a38, 0x93bc5e];
  for (let i = 0; i < 9; i++) { // field patchwork
    const p = new THREE.Mesh(new THREE.CircleGeometry(5 + rnd() * 8, 20),
      new THREE.MeshStandardMaterial({ color: patchCols[i % 4], roughness: 1 }));
    p.rotation.x = -Math.PI / 2;
    p.position.set(-30 + rnd() * 60, 0.006 + i * 0.0012, -38 + rnd() * 52);
    setC.add(p);
  }
  const river = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 78), new THREE.MeshStandardMaterial({ color: 0x86aec9, roughness: 0.28, metalness: 0.08, envMapIntensity: 0.7 }));
  river.rotation.x = -Math.PI / 2; river.rotation.z = 0.32; river.position.set(16, 0.015, -10); setC.add(river);
  hill(setC, -27, -32, 18, 6); hill(setC, 25, -36, 20, 7); hill(setC, -31, 10, 16, 5); hill(setC, 29, 12, 18, 5.5); hill(setC, 0, -52, 30, 8);
  const houseC = buildHouse(); houseC.position.set(0, 0, -7); setC.add(houseC);
  const trackC = new THREE.Group();
  trackC.position.set(0.3, 0, -6.7); trackC.rotation.y = -1.994; setC.add(trackC);
  trackC.add(buildTrackX(26));
  const locoC = makeLoco(); consistC.add(locoC);
  const coachC1 = makeCoachSide(); coachC1.position.x = 4.05; consistC.add(coachC1);
  const coachC2 = makeCoachSide(); coachC2.position.x = 8.75; consistC.add(coachC2);
  trackC.add(consistC);
  for (let i = 0; i < 5; i++) { // aerial steam sprites, parented to the consist
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }));
    consistC.add(s); puffsC.push(s);
  }
  tree(setC, -6.5, -12, 1.5); tree(setC, 6.8, -13, 1.3); tree(setC, -9, -2, 1.2); tree(setC, 9.5, -4, 1.6);
  tree(setC, -13, -20, 1.8); tree(setC, 12, -24, 1.4); tree(setC, -4, -22, 1.1); tree(setC, 4.5, -26, 1.3);
  tree(setC, -16, 4, 1.4); tree(setC, 18, 2, 1.5); tree(setC, -8, 8, 1.2); tree(setC, 10, 10, 1.1);
}

// ---------- the tea man ----------
const man = makeChar();
const MAN_X = -0.35, MAN_Y = 1.384, MAN_Z = -1.78;
man.scale.setScalar(1.12);
man.position.set(MAN_X, MAN_Y, MAN_Z);
blobWorker.visible = blobBoss.visible = blobWheel.visible = blobTire.visible = false; // demo10 leftovers
const CUP = { x: 0.36, y: 1.15, z: -1.2 }; // cup rim point (world)
function handWorld(hx, hy) {
  return [MAN_X + (hx - 256) / 512 * 1.68, MAN_Y + (320 - hy) / 640 * 2.1];
}
const _tip = new THREE.Vector3();
function pourMan(f, nodFrame) {
  const breathe = Math.sin(f * 0.052) * 0.5;
  const handR = [428 + Math.sin(f * 0.33) * 3, 316 + Math.cos(f * 0.27) * 3.5];
  let headTilt = 0;
  if (nodFrame > 0 && f >= nodFrame && f < nodFrame + 12) headTilt = Math.sin((f - nodFrame) / 12 * Math.PI) * 2.4;
  const blink = (f % 97 === 52 || f % 97 === 53);
  drawChar(man.userData.cv.getContext('2d'), {
    lean: 3 + breathe * 0.4, squash: 1, spread: 26, kneeA: 2, kneeB: 2,
    stepA: 0, stepB: 0, footLA: 0, footLB: 0,
    coat: '#2e6e4e', coatLight: '#3f8a63', coatDark: '#1d4c33', bowtie: true, pockets: false, hat: 'yflat',
    hair: '#3a3542', hairDark: '#1d1924', hairLight: '#554e60', moustacheXL: '#241d24',
    armCol: '#efe9da',
    handL: [192, 428], handR,
    brow: 'relaxed', mouth: 'none', lid: 0.48, look: 0.3, lookY: 0.55, sweat: 0, blink,
    headTilt,
    gripL: false, gripR: true,
  });
  man.userData.tex.needsUpdate = true;
  const [hx, hy] = handWorld(handR[0], handR[1]);
  teapot.position.set(hx + 0.01, hy - 0.02, -1.56);
  teapot.rotation.z = -0.52 + Math.sin(f * 0.33 + 0.6) * 0.045;
  teapot.rotation.y = -0.12;
  teapot.updateMatrixWorld();
  _tip.set(0.175, 0.06, 0); teapot.localToWorld(_tip);
  setBeam(streamMesh, _tip.x, _tip.y, _tip.z, CUP.x, CUP.y, CUP.z);
  cupSteam.update(f, () => [CUP.x, CUP.y + 0.03, CUP.z]);
}

// ---------- caption (HUD, one word at a time — reference style/position) ----------
const capCv = document.createElement('canvas'); capCv.width = 1024; capCv.height = 256;
const capTex = new THREE.CanvasTexture(capCv); capTex.colorSpace = THREE.SRGBColorSpace;
const capPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.29),
  new THREE.MeshBasicMaterial({ map: capTex, transparent: true, depthTest: false }));
capPlane.position.set(0, -0.30, -2.1); capPlane.renderOrder = 100;
camera.add(capPlane);
let gradeMat, grainMesh;
{ // warm golden grade wash (captions render above it)
  const c = document.createElement('canvas'); c.width = 256; c.height = 456;
  const x = c.getContext('2d');
  const og = x.createLinearGradient(0, 0, 256, 456);
  og.addColorStop(0, 'rgba(255,166,60,0.20)'); og.addColorStop(0.5, 'rgba(255,140,40,0.06)'); og.addColorStop(1, 'rgba(120,50,10,0.13)');
  x.fillStyle = og; x.fillRect(0, 0, 256, 456);
  const sun2 = x.createRadialGradient(238, 26, 8, 238, 26, 215);
  sun2.addColorStop(0, 'rgba(255,196,96,0.36)'); sun2.addColorStop(0.5, 'rgba(255,176,80,0.15)'); sun2.addColorStop(1, 'rgba(255,176,80,0)');
  x.fillStyle = sun2; x.fillRect(0, 0, 256, 456);
  const bot = x.createLinearGradient(0, 330, 0, 456);
  bot.addColorStop(0, 'rgba(74,32,6,0)'); bot.addColorStop(1, 'rgba(64,26,4,0.30)');
  x.fillStyle = bot; x.fillRect(0, 330, 256, 126);
  const vg2 = x.createRadialGradient(128, 228, 120, 128, 228, 330);
  vg2.addColorStop(0, 'rgba(40,16,0,0)'); vg2.addColorStop(1, 'rgba(40,16,0,0.33)');
  x.fillStyle = vg2; x.fillRect(0, 0, 256, 456);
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
}
// word timings from the reference's own audio (faster-whisper, start s x 30)
const CAPTIONS = [
  [0, 'This'], [7, 'man'], [13, 'built'], [20, 'a'], [25, 'house'],
  [32, 'directly'], [45, 'across'], [59, 'a'], [65, 'railway'], [74, 'track'],
  [94, 'But'], [99, 'why'], [109, 'would'], [113, 'anyone'], [122, 'want'],
  [130, 'a'], [133, 'train'], [143, 'running'],
];
function drawCaption(f) {
  let word = '', age = 99;
  for (const [s, w] of CAPTIONS) if (f >= s) { word = w; age = f - s; }
  const g = capCv.getContext('2d');
  g.clearRect(0, 0, 1024, 256);
  if (word) {
    const pop = 0.88 + 0.12 * ease(age / 3);
    g.save(); g.translate(512, 140); g.scale(pop, pop);
    g.font = '900 104px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 24; g.strokeStyle = '#14100f'; g.lineJoin = 'round';
    g.strokeText(word, 0, 0); g.fillStyle = '#ffffff'; g.fillText(word, 0, 0);
    g.restore();
  }
  capTex.needsUpdate = true;
}

// ---------- animation (pure function of frame) ----------
function update(f) {
  const inA = f < 35 || (f >= 95 && f < 130);
  setA.visible = inA;
  setB.visible = f >= 35 && f < 95;
  setC.visible = f >= 130;
  man.visible = inA;
  blobTable.visible = inA; blobMan.visible = inA;
  { // train parked by the same formula on every frame (never at origin)
    const fx0 = frontX(f);
    locoA.position.set(fx0 + 1.35, 0, -3.1);
    coachA1.position.set(fx0 + 5.2, 0, -3.1);
    coachA2.position.set(fx0 + 10.15, 0, -3.1);
  }
  if (f < 35) { // S1: tea pour, close — tracking hold on the man
    const cam = trackCam(0, f, () => ({ des: [-0.05, 1.74, 2.28], lk: [-0.14, 1.38, -1.5] }), 0.3, 0.22);
    applyCam(f, cam);
    pourMan(f, 25);
  } else if (f < 95) { // S2: chase the coach down the track toward the house
    const cz = coachZ(f);
    coachB.position.set(0, Math.sin(f * 0.9) * 0.012, cz);
    coachB.rotation.z = Math.sin(f * 0.5) * 0.004;
    steamB.update(f, bf => [0.2, 2.78, coachZ(bf) - 2.9]);
    smokeHouseB.update(f, () => [2.4, 5.05, -41.3]);
    const cam = trackCam(35, f, i => {
      const czi = coachZ(i);
      return { des: [0.15, 1.62, czi + 11.5 - (i - 35) * 0.035], lk: [0, 1.25, czi - 3] };
    }, 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 130) { // S3: tea wide — the steam train passes behind him
    steamA.update(f, bf => [frontX(bf) + 0.5, 1.82, -3.1]);
    const shakeEnv = (f >= 108 && f <= 128) ? Math.sin((f - 108) / 20 * Math.PI) : 0;
    tableSet.group.position.y = Math.sin(f * 2.3) * 0.007 * shakeEnv;
    const cam = trackCam(95, f, () => ({ des: [0.2, 2.3, 7.6], lk: [0.05, 1.3, -3.0] }), 0.3, 0.22);
    applyCam(f, cam);
    pourMan(f, 122);
  } else { // S4: aerial — camera high on the track axis, arcing gently; train below the house
    consistC.position.x = 12.5 - (f - 130) * 0.142;
    for (let i = 0; i < puffsC.length; i++) {
      const age = (f * 1.0 + i * 7) % 30, u = age / 30;
      const s = puffsC[i];
      s.position.set(-0.85 + age * 0.055, 1.82 + age * 0.05, 0);
      const sc = 0.3 + age * 0.045; s.scale.set(sc, sc * 0.8, 1);
      s.material.opacity = 0.55 * (1 - u);
    }
    const cam = trackCam(130, f, i => {
      const k = i - 130, r = 26 - k * 0.1, lat = -5.5 + k * 0.42;
      return {
        des: [0.3 - 0.408 * r + 0.916 * lat, 13 - k * 0.04, -6.7 + 0.913 * r + 0.401 * lat],
        lk: [0.2, 1.0, -7],
      };
    }, 0.5, 0.35);
    applyCam(f, cam);
  }
  drawCaption(f);
  grainMesh.material = grainMats[f % 4];
}
window.renderFrame = f => { update(Math.max(0, Math.min(TOTAL - 1, f | 0))); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
