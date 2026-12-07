// Topic K8R — FULL FILM V4 (clarity + motion + camera upgrade on the V3 cut): "Why This Man Built His House on Railway Tracks"
// (Clip Chief short k8r0QE9mYWo, 50.434s), rebuilt in our coded three.js
// system: variety character factory (demo10), SmoothDamp TRACKING camera
// (system-clip10), real physics accents, soft shadows, warm grade.
// The reference's OWN full voice track drives word captions + beats.
// Frames 0-149 are the delivered 5s demo, byte-for-byte the same code
// path; the timeline continues to 1513 frames (50.433s) in updateFull().
// Shots (30fps, 1513 frames): S1-S4 = demo (f0-149); S5 aerial descent
// f150-167; S6 arch push-through f168-196; S7 survey field f197-236;
// S8 refusal f237-287; S9 construction f288-384; S10 diagram f385-439;
// S11 arch push f440-454; S12 track-laying f455-479; S13 track walk
// f480-511; S14 aerial river f512-523; S15 loco emerge f524-536;
// S16 cutaway f537-569; S17 kitchen track f570-594; S18 coach interior
// f595-665; S19 serving window f666-695; S20 driver stop f696-749;
// S21 window service f750-824; S22 cafe staff f825-866; S23 platform
// f867-890; S24 timetable f891-929; S25 station front f930-992;
// S26 window close f993-1026; S27 aerial late f1027-1064; S28 the offer
// f1065-1184; S29 blast f1185-1209; S30 new line f1210-1267;
// S31 binoculars f1268-1331; S32 shock close f1332-1355; S33 tea again
// f1356-1413; S34 cab shout f1414-1445; S35 final wide f1446-1512.
// Deterministic: window.renderFrame(f) renders frame f of 0..1512.
import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, TOTAL = 1513;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35; // V3: slightly richer exposure
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
let mainBgTex = null, snowBgTex = null;
{ // gradient sky backdrop (screen-space): blue -> warm horizon
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(0.55, '#a8cbe8'); gr.addColorStop(0.8, '#dcebf2'); gr.addColorStop(1, '#f2e8ce');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t; mainBgTex = t;
}

const hemi = new THREE.HemisphereLight(0xffeec9, 0x9a7040, 1.18);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffbe78, 3.05);
sun.position.set(6, 9, 4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03; // V4: kills shadow acne on curved/brick surfaces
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
let CURF = 0; // V4: current frame, set by renderFrame — drives breathing/idle life in drawChar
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
  if (o.spiral) { // FULL-FILM ADD: dizzy spiral eyes (the official's shock close-up)
    g.strokeStyle = INK_HEX; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath();
    for (let a = 0; a < Math.PI * 5.4; a += 0.3) {
      const r = 1.2 + a * 1.02, sx = ex + Math.cos(a + ex) * r, sy = ey + Math.sin(a + ex) * r * 1.3;
      if (a === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
    }
    g.stroke();
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(ex - 15, ey - 21); g.quadraticCurveTo(ex, ey - 24, ex + 15, ey - 21); g.stroke();
    return;
  }
  if (o.blink) {
    g.strokeStyle = INK_HEX; g.lineWidth = 8.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 18, ey + 2); g.lineTo(ex + 18, ey + 2); g.stroke();
    return;
  }
  // V4 CLARITY: TALL narrow oval, BIGGER than V3 (rx 17, ry 27) with a
  // crisper outline and a bigger pupil — faces must read at distance,
  // features must never blur together. NO lashes/flicks.
  g.beginPath(); g.ellipse(ex, ey, 17, 27, 0, 0, 7);
  g.fillStyle = '#ffffff'; g.fill();
  g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
  // V9: EYE-SOCKET shade — a very soft warm shade pooling in the upper
  // eye under the lid line, so the eye sits IN the head, not on it
  g.save();
  g.beginPath(); g.ellipse(ex, ey, 16, 26, 0, 0, 7); g.clip();
  const esg = g.createLinearGradient(0, ey - 27, 0, ey + 8);
  esg.addColorStop(0, 'rgba(148,102,58,0.22)'); esg.addColorStop(1, 'rgba(148,102,58,0)');
  g.fillStyle = esg; g.fillRect(ex - 17, ey - 27, 34, 37);
  g.restore();
  // pupil: black tall oval, follows the gaze (look = x, lookY = y; -y = up)
  const px = ex + (o.look || 0) * 7, py = ey + 3 + (o.lookY || 0) * 10;
  g.beginPath(); g.ellipse(px, py, 8.6, 15, 0, 0, 7); g.fillStyle = INK_HEX; g.fill();
  g.beginPath(); g.arc(px + 3, py - 6, 3.1, 0, 7); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.arc(px - 3.5, py + 5, 1.7, 0, 7); g.fill(); // V8: smaller secondary shine
  // V8: soft lower-lid line under the oval
  g.strokeStyle = 'rgba(36,23,38,0.6)'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.ellipse(ex, ey, 15.5, 25.5, 0, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
  // HEAVY upper lid: face-white cover + thick lid line hugging the oval top
  // (stays inside the oval's width — no corner flicks)
  const lid = o.lid == null ? 0.25 : o.lid;         // 0 = wide open, 0.55 = deadpan
  const lidY = ey - 25 + lid * 29;
  g.fillStyle = o.skin || '#fdfbf7'; // V3: lid cover matches the character's own skin
  g.fillRect(ex - 19, ey - 35, 38, lidY - (ey - 35));
  g.strokeStyle = '#2e1f29'; g.lineWidth = 9.5; g.lineCap = 'round'; // V4: firmer lid line for clarity (still softened vs the old pure-ink stripe)
  g.beginPath(); g.moveTo(ex - 17, lidY); g.quadraticCurveTo(ex, lidY - 3, ex + 17, lidY); g.stroke();
}
function drawBrow(g, ex, side, o) {
  // SHORT brows, medium thickness, placed HIGH on the forehead
  const mode = o.brow || 'relaxed';
  let by = 168, inner = 0, outer = 0, arc = 0, len = 23; // V4: longer brows — expression must read at distance
  if (mode === 'strain') { by = 162; inner = -17; outer = 5; arc = -5; len = 18; }  // DEMO10: brows travel FURTHER (inner ends UP, worried ∧) — never angry slabs
  else if (mode === 'shock') { by = 143; inner = -4; outer = -4; arc = -8; }        // DEMO10: higher shock raise
  else if (mode === 'proud') { by = 158; inner = -7; outer = -3; arc = -9; len = 21; } // DEMO10: raised, arched, chin-up confidence
  else if (mode === 'stern') { by = 166; inner = 5; outer = -5; }    // centre down = boss deadpan stern
  else if (mode === 'happy') { by = 159; inner = -5; outer = -5; arc = -11; len = 21; } // V3: raised happy arcs
  else if (mode === 'worried') { by = 163; inner = -13; outer = 3; arc = -3; len = 19; } // V3: soft worry (inner ends up, gentler than strain)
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
    g.lineWidth = h.inner ? 14 : 7.5; // V4: thicker brow strokes
    g.beginPath(); g.moveTo(h.p[0], h.p[1]); g.quadraticCurveTo(h.c[0], h.c[1], h.e[0], h.e[1]); g.stroke();
  }
}
function drawHairStyle(g, o) {
  // V3 HAIR — every character their OWN hair: style + colour per identity,
  // drawn inside the egg clip with the same 3-stop light language as the
  // bob panels (lit top, rich mid, dark bottom edge). Styles: short
  // (back-and-sides), sidepart, slick, swept (grey, waved), curly (mop),
  // bald (side tufts only). 'bob' keeps the legacy panel path in drawFace.
  const hs = o.hairStyle || 'bob';
  g.save(); headPath(g); g.clip();
  const hg = g.createLinearGradient(0, 56, 0, 252);
  hg.addColorStop(0, o.hairLight || o.hair); hg.addColorStop(0.35, o.hair); hg.addColorStop(1, o.hairDark || o.hair);
  g.fillStyle = hg;
  const inkStroke = (w = 6) => { g.strokeStyle = INK_HEX; g.lineWidth = w; g.lineCap = 'round'; };
  const strands = (list, a = 0.5, w = 2.4) => {
    g.strokeStyle = o.hairDark || INK_HEX; g.lineWidth = w; g.globalAlpha = a; g.lineCap = 'round';
    for (const [x1, y1, cx, cy, x2, y2] of list) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke(); }
    g.globalAlpha = 1;
  };
  const sideShade = () => { // soft shade where the hair meets the skin
    const L = g.createLinearGradient(172, 0, 228, 0);
    L.addColorStop(0, 'rgba(96,58,24,0)'); L.addColorStop(0.45, 'rgba(96,58,24,0.30)'); L.addColorStop(1, 'rgba(96,58,24,0)');
    g.fillStyle = L; g.fillRect(170, 88, 58, 168);
    const R = g.createLinearGradient(340, 0, 284, 0);
    R.addColorStop(0, 'rgba(96,58,24,0)'); R.addColorStop(0.45, 'rgba(96,58,24,0.30)'); R.addColorStop(1, 'rgba(96,58,24,0)');
    g.fillStyle = R; g.fillRect(284, 88, 58, 168);
  };
  if (hs === 'short') {
    // SHORT back-and-sides: side panels ending at ear level, rounded bottoms
    for (const sgn of [-1, 1]) {
      g.beginPath();
      g.moveTo(256 + sgn * 38, 90);
      g.bezierCurveTo(256 + sgn * 74, 128, 256 + sgn * 90, 166, 256 + sgn * 93, 194);
      g.bezierCurveTo(256 + sgn * 94, 214, 256 + sgn * 82, 226, 256 + sgn * 64, 228);
      g.lineTo(256 + sgn * 134, 234); g.lineTo(256 + sgn * 136, 86);
      g.closePath(); g.fill();
      inkStroke(6);
      g.beginPath();
      g.moveTo(256 + sgn * 38, 90);
      g.bezierCurveTo(256 + sgn * 74, 128, 256 + sgn * 90, 166, 256 + sgn * 93, 194);
      g.bezierCurveTo(256 + sgn * 94, 214, 256 + sgn * 82, 226, 256 + sgn * 64, 228);
      g.stroke();
    }
    strands([[208, 100, 186, 148, 196, 206], [304, 100, 326, 148, 316, 206]]);
    sideShade();
  } else if (hs === 'sidepart' || hs === 'slick' || hs === 'swept') {
    // TOP MASS with its own hairline: sidepart has a parting notch,
    // slick sits low + straight, swept (grey) rides high with waves
    const line = hs === 'slick' ? 126 : (hs === 'swept' ? 106 : 116);
    g.beginPath();
    g.moveTo(146, 198);
    g.bezierCurveTo(144, 108, 190, 40, 256, 38);
    g.bezierCurveTo(322, 40, 368, 108, 366, 198);
    g.bezierCurveTo(332, 170, 302, line + 20, 264, line + 8);
    if (hs === 'sidepart') { g.lineTo(240, line - 10); g.lineTo(229, line + 13); }
    g.bezierCurveTo(212, line + 18, 180, 170, 146, 198);
    g.closePath(); g.fill();
    inkStroke(6);
    g.beginPath();
    g.moveTo(366, 198);
    g.bezierCurveTo(332, 170, 302, line + 20, 264, line + 8);
    if (hs === 'sidepart') { g.lineTo(240, line - 10); g.lineTo(229, line + 13); }
    g.bezierCurveTo(212, line + 18, 180, 170, 146, 198);
    g.stroke();
    for (const sgn of [-1, 1]) { // short side panels down to the ears
      g.beginPath();
      g.moveTo(256 + sgn * 102, 148); g.lineTo(256 + sgn * 130, 148); g.lineTo(256 + sgn * 128, 206);
      g.bezierCurveTo(256 + sgn * 114, 216, 256 + sgn * 104, 208, 256 + sgn * 102, 194);
      g.closePath(); g.fill();
    }
    if (hs === 'swept') strands([[198, 64, 236, 50, 270, 72], [216, 84, 252, 66, 290, 90], [194, 96, 224, 82, 248, 104]], 0.6, 3);
    else if (hs === 'slick') strands([[196, 68, 242, 96, 302, 82], [192, 96, 240, 120, 308, 104]], 0.5, 2.6);
    else strands([[240, 50, 216, 84, 208, 118], [270, 52, 294, 84, 306, 114], [256, 48, 254, 80, 256, 106]], 0.5, 2.6);
    g.fillStyle = 'rgba(255,240,205,0.26)';
    g.beginPath(); g.ellipse(214, 72, 34, 10, -0.2, 0, 7); g.fill();
    sideShade();
  } else if (hs === 'curly') {
    // CURLY MOP: a scalloped silhouette of bumps over the crown + sides
    const pts = [], N = 11;
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + (i / N) * Math.PI;
      pts.push([256 + Math.cos(a) * 107, 174 + Math.sin(a) * 117]);
    }
    const silhouette = () => {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1] + 46);
      for (let i = 0; i < N; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        g.quadraticCurveTo(mx + (mx - 256) * 0.18, my + (my - 174) * 0.18, x2, y2);
      }
      g.lineTo(pts[N][0], pts[N][1] + 46);
    };
    silhouette();
    g.bezierCurveTo(322, 152, 292, 140, 256, 142);
    g.bezierCurveTo(220, 140, 190, 152, pts[0][0], pts[0][1] + 46);
    g.closePath(); g.fill();
    inkStroke(6);
    silhouette();
    g.stroke();
    strands([[206, 92, 196, 116, 210, 132], [256, 74, 246, 100, 258, 120], [306, 92, 316, 116, 302, 132], [176, 140, 168, 164, 180, 184], [336, 140, 344, 164, 332, 184]], 0.55, 2.6);
    g.fillStyle = 'rgba(255,240,205,0.22)';
    g.beginPath(); g.ellipse(218, 84, 30, 9, -0.25, 0, 7); g.fill();
    sideShade();
  } else if (hs === 'bald') {
    // BALD: bare crown (a soft shine) + fluffy side tufts only
    for (const sgn of [-1, 1]) {
      for (const [dx, dy, r] of [[106, 178, 13], [112, 200, 17], [106, 222, 13]]) {
        g.beginPath(); g.arc(256 + sgn * dx, dy, r, 0, 7); g.fill();
      }
      inkStroke(4.5);
      g.beginPath();
      g.arc(256 + sgn * 110, 200, 23, sgn < 0 ? Math.PI * 0.42 : -Math.PI * 0.58, sgn < 0 ? Math.PI * 1.58 : Math.PI * 0.58);
      g.stroke();
    }
    strands([[164, 190, 156, 204, 166, 218], [348, 190, 356, 204, 346, 218]], 0.55, 2.2);
    g.fillStyle = 'rgba(255,252,240,0.20)';
    g.beginPath(); g.ellipse(256, 92, 44, 14, 0, 0, 7); g.fill();
  }
  g.restore();
}
function drawFace(g, o) {
  // DEMO10 IDENTITY: per-character egg proportions — the same egg
  // construction, scaled per person (boss: wider + squatter = fat face;
  // defaults keep the approved worker proportions)
  g.save();
  g.translate(256, 190); g.scale(o.headSX || 1, o.headSY || 1); g.translate(-256, -190);
  headPath(g);
  g.fillStyle = o.skin || '#fdfbf7'; g.fill(); // V3: per-character SKIN TONE
  // V7 VOLUME (stronger): the head must read as a LIT BALL, not a white
  // card. A clearly visible soft warm shadow owns the left ~35% of the
  // face, a core shade pools low-left for curvature, a jaw shadow sits
  // under the chin line, a forehead light blooms from the upper-right,
  // and the cheek shades deepen. Features draw over this later.
  g.save(); headPath(g); g.clip();
  // V11: all shading re-derived from the EGG outline (span x 136..376, y 44..302)
  const side = g.createLinearGradient(134, 0, 230, 0);
  side.addColorStop(0, 'rgba(198,150,98,0.40)'); side.addColorStop(0.55, 'rgba(198,150,98,0.20)'); side.addColorStop(1, 'rgba(198,150,98,0)'); // V4: lighter side shade — the face never sits in flat shade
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
  const kiss = g.createRadialGradient(330, 80, 6, 330, 80, 142); // forehead light, upper-right
  kiss.addColorStop(0, 'rgba(255,253,242,0.52)'); kiss.addColorStop(1, 'rgba(255,253,242,0)'); // V4: the face's own KEY LIGHT — stronger, wider
  g.fillStyle = kiss; g.fillRect(196, 34, 186, 160);
  const keyGlow = g.createRadialGradient(262, 196, 10, 262, 196, 118); // V4: warm key pool centred on the features
  keyGlow.addColorStop(0, 'rgba(255,244,214,0.20)'); keyGlow.addColorStop(1, 'rgba(255,244,214,0)');
  g.fillStyle = keyGlow; g.fillRect(140, 74, 236, 232);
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
  // FULL-FILM ADD: bald / beard identities can skip the bob panels
  // V3: non-bob styles go to the per-character hair drawer
  if (!o.noHair && o.hairStyle && o.hairStyle !== 'bob') {
    drawHairStyle(g, o);
  } else if (!o.noHair) {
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
  } // FULL-FILM ADD: end !noHair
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
  // V3 NOSE — every face its own nose (soft warm line-work, never a bar)
  if (o.nose && o.nose !== 'none') {
    g.strokeStyle = 'rgba(146,96,54,0.78)'; g.lineWidth = 4.5; g.lineCap = 'round'; // V4: crisper nose line
    if (o.nose === 'button') { g.beginPath(); g.arc(256, 226, 7, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); }
    else if (o.nose === 'long') { g.beginPath(); g.moveTo(252, 208); g.quadraticCurveTo(261, 226, 259, 233); g.quadraticCurveTo(253, 237, 248, 234); g.stroke(); }
    else if (o.nose === 'wide') {
      g.beginPath(); g.moveTo(241, 228); g.quadraticCurveTo(256, 237, 271, 228); g.stroke();
      g.fillStyle = 'rgba(146,96,54,0.55)';
      g.beginPath(); g.arc(244, 231, 2.4, 0, 7); g.fill();
      g.beginPath(); g.arc(268, 231, 2.4, 0, 7); g.fill();
    } else { // small hook
      g.beginPath(); g.moveTo(253, 214); g.quadraticCurveTo(260, 228, 258, 233); g.quadraticCurveTo(253, 236, 250, 233); g.stroke();
    }
  }
  // moustache: COMPACT (POLISH R2: shrunk ~25%), ~35% of face width,
  // tight above the small mouth (worker) / small grey (boss)
  if (o.moustacheXL) {
    // V3 TEA MAN — handlebar, but HUMAN-sized (Abid's order: the V2
    // version was a 27px BLACK BAND spanning cheek to cheek and read as
    // a black line across the face). Now: two soft lobes seated under
    // the nose, warm dark BROWN, slim tips curling up just past the
    // lobes — and the mouth stays visible below it.
    g.fillStyle = o.moustacheXL;
    g.beginPath(); g.ellipse(233, 237, 23, 8.5, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(279, 237, 23, 8.5, 0.10, 0, 7); g.fill();
    g.strokeStyle = o.moustacheXL; g.lineCap = 'round'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(213, 238); g.quadraticCurveTo(202, 236, 201, 226); g.stroke(); // left tip curl
    g.beginPath(); g.moveTo(299, 238); g.quadraticCurveTo(310, 236, 311, 226); g.stroke(); // right tip curl
    g.fillStyle = 'rgba(255,226,175,0.35)'; // lit top edge on each lobe
    g.beginPath(); g.ellipse(233, 233.5, 17, 3.6, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(279, 233.5, 17, 3.6, 0.10, 0, 7); g.fill();
    g.save(); g.translate(256, 250); g.scale(1, 0.20); // soft shade pooled under it
    const xsg = g.createRadialGradient(0, 0, 4, 0, 0, 58);
    xsg.addColorStop(0, 'rgba(140,92,48,0.25)'); xsg.addColorStop(1, 'rgba(140,92,48,0)');
    g.fillStyle = xsg; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.restore();
  }
  if (o.beard) {
    // FULL-FILM ADD: a BIG FULL BEARD (the surveyor/engineer) — a mass
    // from the cheek line sweeping down around the chin, clipped to the
    // egg; the mouth (drawn later) sits on top of it.
    g.save(); headPath(g); g.clip();
    const bgd = g.createLinearGradient(0, 210, 0, 318);
    bgd.addColorStop(0, o.beardLight || o.beard); bgd.addColorStop(1, o.beard);
    g.fillStyle = bgd;
    g.beginPath();
    g.moveTo(166, 200);
    g.bezierCurveTo(170, 272, 204, 316, 256, 318);
    g.bezierCurveTo(308, 316, 342, 272, 346, 200);
    g.bezierCurveTo(322, 234, 294, 244, 256, 244);
    g.bezierCurveTo(218, 244, 190, 234, 166, 200);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(88,38,6,0.35)'; g.lineWidth = 3; g.lineCap = 'round';
    for (const sx of [204, 230, 256, 282, 308]) {
      g.beginPath(); g.moveTo(sx, 256);
      g.quadraticCurveTo(sx + (256 - sx) * 0.08, 284, sx + (256 - sx) * 0.14, 300); g.stroke();
    }
    g.fillStyle = 'rgba(255,214,160,0.20)';
    g.beginPath(); g.ellipse(206, 226, 20, 8, -0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(306, 226, 20, 8, 0.4, 0, 7); g.fill();
    g.restore();
    g.fillStyle = o.beard; // moustache lobes over the beard's top edge
    g.beginPath(); g.ellipse(228, 238, 28, 10, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(284, 238, 28, 10, 0.10, 0, 7); g.fill();
  }
  if (o.moustache && !o.moustacheXL) {
    g.fillStyle = o.moustache;
    g.beginPath(); g.ellipse(229, 236, 25, 8.5, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(283, 236, 25, 8.5, 0.10, 0, 7); g.fill();
    // V6: two-tone — a lit top edge on each lobe
    g.fillStyle = 'rgba(255,226,175,0.42)';
    g.beginPath(); g.ellipse(229, 232.8, 19, 3.8, -0.10, 0, 7); g.fill();
    g.beginPath(); g.ellipse(283, 232.8, 19, 3.8, 0.10, 0, 7); g.fill();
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
    g.beginPath(); g.ellipse(256, 256, 10.5, 13, 0, 0, 7); g.fill(); // V4: bigger — reads at distance
  } else if (o.mouth === 'smile') { // proud smile, compact, small teeth strip
    g.beginPath(); g.arc(256, 244, 18, Math.PI * 0.08, Math.PI * 0.92); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; rr(g, 241, 243, 30, 8, 3); g.fill();
  } else if (o.mouth === 'grin') {
    g.lineWidth = 7.5; g.beginPath(); g.arc(256, 246, 16, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  } else if (o.mouth === 'flat') {
    g.lineWidth = 7.5; g.beginPath(); g.moveTo(240, 258); g.lineTo(272, 258); g.stroke();
  } else if (o.mouth === 'talk1') { // V3 TALKING: small open syllable shape
    g.beginPath(); g.ellipse(256, 255, 10, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(248, 250.5, 16, 3.8);
  } else if (o.mouth === 'talk2') { // V3 TALKING: wider open shape + tongue hint
    g.beginPath(); g.ellipse(256, 256, 11, 10.5, 0, 0, 7); g.fill();
    g.fillStyle = '#c96a72'; g.beginPath(); g.ellipse(256, 262, 7, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(247, 248.5, 18, 4);
  } else if (o.mouth === 'laugh') { // V3: open laugh — teeth strip + tongue
    g.beginPath(); g.arc(256, 246, 17, Math.PI * 0.05, Math.PI * 0.95); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; rr(g, 242, 245, 28, 7.5, 3); g.fill();
    g.fillStyle = '#c96a72'; g.beginPath(); g.ellipse(256, 259, 8, 3.8, 0, 0, 7); g.fill();
  } else if (o.mouth === 'smirk') { // V3: one-sided sly line
    g.lineWidth = 7; g.beginPath(); g.moveTo(241, 257); g.quadraticCurveTo(258, 260, 272, 250); g.stroke();
  } else { // frown
    g.lineWidth = 7.5; g.beginPath(); g.arc(256, 271, 15, Math.PI + 0.5, -0.5); g.stroke();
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
    const hc = o.hatCol || ['#8b8b94', '#5d5d66', '#3f3f47', '#37333d', '#67676f', '#2c2a33']; // V4: per-character cap colours
    const cg = g.createLinearGradient(0, 34, 0, 100);
    // V6: three-stop dome shading — lit crown, mid, deep base
    cg.addColorStop(0, hc[0]); cg.addColorStop(0.55, hc[1]); cg.addColorStop(1, hc[2]);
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
    g.fillStyle = hc[2]; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(254, 37, 1.8, 0, 7); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fill();
    g.fillStyle = hc[3]; g.fillRect(172, 92, 168, 11); // dark bottom band
    g.beginPath(); g.ellipse(256, 104, 94, 11, 0, 0, 7); // short brim
    // V6: brim gradient — lit top rolling into a dark underside
    const bg2 = g.createLinearGradient(0, 94, 0, 116);
    bg2.addColorStop(0, hc[4]); bg2.addColorStop(1, hc[5]);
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
  } else if (kind === 'tophat') {
    // FULL-FILM ADD: the OFFICIAL's tall black TOP HAT (drawn on the
    // tall canvas — it reaches above the normal head span)
    g.beginPath(); g.ellipse(256, 104, 120, 13, 0, 0, 7); // wide brim
    g.fillStyle = '#1d1d24'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    const tg = g.createLinearGradient(0, -64, 0, 100);
    tg.addColorStop(0, '#4c4c58'); tg.addColorStop(0.5, '#2b2b33'); tg.addColorStop(1, '#17171d');
    rr(g, 197, -62, 118, 162, 9);
    g.fillStyle = tg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.save(); rr(g, 197, -62, 118, 162, 9); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.beginPath(); g.ellipse(228, -10, 15, 58, 0.05, 0, 7); g.fill();
    g.fillStyle = '#701423'; g.fillRect(197, 70, 118, 24); // deep-red hat band
    g.restore();
    g.lineWidth = 4; g.strokeStyle = 'rgba(36,23,38,0.65)';
    g.beginPath(); g.moveTo(197, 70); g.lineTo(315, 70); g.moveTo(197, 94); g.lineTo(315, 94); g.stroke();
    g.save(); g.translate(256, 116); g.scale(1, 0.16); // brim shadow on the forehead
    const tsh = g.createRadialGradient(0, 0, 8, 0, 0, 112);
    tsh.addColorStop(0, 'rgba(16,12,16,0.42)'); tsh.addColorStop(1, 'rgba(16,12,16,0)');
    g.fillStyle = tsh; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill(); g.restore();
  } else if (kind === 'bowler') {
    // FULL-FILM ADD: BOWLER — neat black dome + curled brim
    g.beginPath(); g.ellipse(256, 103, 96, 11, 0, 0, 7);
    g.fillStyle = '#232329'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    const bg3 = g.createLinearGradient(0, 30, 0, 100);
    bg3.addColorStop(0, '#55555f'); bg3.addColorStop(0.6, '#2e2e36'); bg3.addColorStop(1, '#1b1b21');
    g.beginPath();
    g.moveTo(196, 100); g.quadraticCurveTo(198, 34, 256, 32);
    g.quadraticCurveTo(314, 34, 316, 100); g.closePath();
    g.fillStyle = bg3; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.20)';
    g.beginPath(); g.ellipse(224, 46, 30, 8, -0.15, 0, 7); g.fill();
    g.fillStyle = '#101014'; g.fillRect(196, 88, 120, 10);
  } else if (kind === 'ladyhat') {
    // FULL-FILM ADD: LADY'S wide-brim hat, cream, with a flower
    g.beginPath(); g.ellipse(256, 106, 128, 14, 0, 0, 7);
    g.fillStyle = '#efe3c2'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    const lg = g.createLinearGradient(0, 40, 0, 102);
    lg.addColorStop(0, '#f7ecd2'); lg.addColorStop(1, '#ddc491');
    g.beginPath();
    g.moveTo(204, 102); g.quadraticCurveTo(208, 46, 256, 44);
    g.quadraticCurveTo(304, 46, 308, 102); g.closePath();
    g.fillStyle = lg; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#c2262f'; g.fillRect(204, 88, 104, 13); // ribbon band
    g.fillStyle = '#e86a8a'; // little flower at the side
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      g.beginPath(); g.ellipse(316 + Math.cos(a) * 8, 84 + Math.sin(a) * 8, 7, 7, 0, 0, 7); g.fill();
    }
    g.beginPath(); g.arc(316, 84, 4.5, 0, 7); g.fillStyle = '#f2b21e'; g.fill();
  } else if (kind === 'driver') {
    // FULL-FILM ADD: DRIVER's peaked cap with GOGGLES pushed up on the crown
    const dg = g.createLinearGradient(0, 40, 0, 92);
    dg.addColorStop(0, '#4c5666'); dg.addColorStop(1, '#232a36');
    rr(g, 182, 46, 148, 42, 10);
    g.fillStyle = dg; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.ellipse(256, 96, 88, 10, 0, 0, 7);
    g.fillStyle = '#141a22'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.strokeStyle = '#8a5a26'; g.lineWidth = 9; // goggle strap
    g.beginPath(); g.moveTo(196, 52); g.quadraticCurveTo(256, 40, 316, 52); g.stroke();
    g.fillStyle = '#cfd8de'; g.strokeStyle = INK_HEX; g.lineWidth = 5;
    g.beginPath(); g.arc(228, 48, 14, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(284, 48, 14, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(70,110,140,0.55)';
    g.beginPath(); g.arc(228, 48, 9, 0, 7); g.fill();
    g.beginPath(); g.arc(284, 48, 9, 0, 7); g.fill();
  } else if (kind === 'staffhat') {
    // FULL-FILM ADD: STAFF white cap — soft puff top on a straight band
    const sg = g.createLinearGradient(0, 26, 0, 100);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#ddd5c2');
    g.beginPath();
    g.moveTo(200, 78); g.quadraticCurveTo(196, 30, 256, 28);
    g.quadraticCurveTo(316, 30, 312, 78); g.closePath();
    g.fillStyle = sg; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#f2ede0'; g.fillRect(196, 78, 120, 22);
    g.lineWidth = 6; g.strokeStyle = INK_HEX;
    g.beginPath(); g.moveTo(196, 78); g.lineTo(316, 78); g.moveTo(196, 100); g.lineTo(316, 100); g.stroke();
  } else if (kind === 'beret') {
    // V4: BERET (the photographer) — a soft slouchy disc tipped to one
    // side, a silhouette no other character has
    g.save(); g.translate(262, 92); g.rotate(0.10); g.translate(-262, -92);
    const bgd = g.createLinearGradient(0, 40, 0, 104);
    bgd.addColorStop(0, o.hatBand || '#8a4453'); bgd.addColorStop(1, '#5d2432');
    g.beginPath(); g.ellipse(262, 84, 106, 30, 0, 0, 7);
    g.fillStyle = bgd; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.ellipse(240, 72, 52, 13, -0.08, 0, 7); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill();
    g.beginPath(); g.moveTo(262, 56); g.lineTo(262, 44); g.strokeStyle = INK_HEX; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); // stalk
    g.save(); g.translate(262, 112); g.scale(1, 0.16); // soft forehead shade
    const bsh2 = g.createRadialGradient(0, 0, 8, 0, 0, 104);
    bsh2.addColorStop(0, 'rgba(24,14,24,0.34)'); bsh2.addColorStop(1, 'rgba(24,14,24,0)');
    g.fillStyle = bsh2; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.restore();
    g.restore();
  } else if (kind === 'trilby') {
    // V4: TRILBY (passenger 1) — narrow curled brim, pinched crown, band
    g.beginPath(); g.ellipse(256, 103, 100, 10, 0, 0, 7);
    g.fillStyle = '#4a423a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK_HEX; g.stroke();
    const tg2 = g.createLinearGradient(0, 34, 0, 100);
    tg2.addColorStop(0, '#8a7a66'); tg2.addColorStop(1, '#5d5041');
    g.beginPath();
    g.moveTo(200, 100); g.quadraticCurveTo(204, 40, 234, 36);
    g.lineTo(246, 58); g.lineTo(266, 58); g.lineTo(278, 36);
    g.quadraticCurveTo(308, 40, 312, 100); g.closePath();
    g.fillStyle = tg2; g.fill(); g.lineWidth = 9; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = '#2e4a6b'; g.fillRect(201, 86, 110, 12); // blue-grey band
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.ellipse(226, 48, 26, 7, -0.15, 0, 7); g.fill();
  } else if (kind === 'bandana') {
    // V4: BANDANA (worker 1) — a knotted headscarf: wrapped crown band +
    // a knot and two short tails at the side; hair shows below it
    const bc = o.hatBand || '#c2262f';
    g.save(); headPath(g); g.clip();
    const bgr = g.createLinearGradient(0, 40, 0, 128);
    bgr.addColorStop(0, bc); bgr.addColorStop(1, 'rgba(0,0,0,0.28)');
    g.fillStyle = bc;
    g.beginPath();
    g.moveTo(140, 128); g.bezierCurveTo(146, 52, 196, 34, 256, 34);
    g.bezierCurveTo(316, 34, 366, 52, 372, 128);
    g.bezierCurveTo(330, 108, 300, 118, 256, 116);
    g.bezierCurveTo(212, 118, 182, 108, 140, 128);
    g.closePath(); g.fillStyle = bgr; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.setLineDash([7, 6]);
    g.beginPath(); g.moveTo(150, 112); g.bezierCurveTo(200, 96, 312, 96, 362, 112); g.stroke(); g.setLineDash([]);
    g.restore();
    g.strokeStyle = INK_HEX; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(146, 124); g.bezierCurveTo(190, 104, 322, 104, 366, 124); g.stroke();
    g.fillStyle = bc; // knot + tails at the right side
    g.beginPath(); g.arc(352, 128, 13, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(346, 138); g.lineTo(358, 168); g.lineTo(342, 164); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(358, 138); g.lineTo(376, 162); g.lineTo(360, 168); g.closePath(); g.fill(); g.stroke();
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
  // V4 BREATH: a continuous sub-1% breathing squash on every PERSON
  // (o._ph is set only by drawPerson — the demo's own cast is exempt),
  // so no figure ever sits perfectly frozen for a whole shot
  const brSq = o._ph !== undefined ? 1 + Math.sin(CURF * 0.115 + o._ph * 1.37) * 0.005 : 1;
  const sqE = o.squash * brSq;
  g.translate(256, 620); g.rotate(o.lean * Math.PI / 180); g.scale(1 + (1 - sqE) * 0.7, sqE); g.translate(-256, -620); // V8: volume-preserving squash & stretch (widens as it squashes)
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
  // V4 NECK: a real skin neck between chin and collar (drawn under the
  // coat so the collar overlaps its base). When the head turns/tilts in
  // its group above, the neck stays planted and the turn READS — the
  // head no longer looks glued straight onto the coat.
  {
    const ng = g.createLinearGradient(0, 272, 0, 326);
    ng.addColorStop(0, 'rgba(120,72,36,0.55)'); // chin shadow pooled at the top
    ng.addColorStop(0.45, o.skin || '#fdfbf7'); ng.addColorStop(1, o.skin || '#fdfbf7');
    g.fillStyle = ng;
    g.beginPath();
    g.moveTo(233, 274); g.lineTo(279, 274); g.lineTo(283, 326); g.lineTo(229, 326);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(36,23,38,0.45)'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(233, 278); g.lineTo(229, 322); g.stroke();
    g.beginPath(); g.moveTo(279, 278); g.lineTo(283, 322); g.stroke();
  }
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
  if (o.vest) { // V4 WAISTCOAT over a shirt front (staff 3): two panels,
    // a shirt strip left open down the middle, buttons on the panel edge
    g.save(); coatPath(); g.clip();
    const vg = g.createLinearGradient(0, 282, 0, hemY);
    vg.addColorStop(0, o.vestLight || o.vest); vg.addColorStop(1, o.vest);
    g.fillStyle = vg;
    g.fillRect(168, 278, 76, hemY - 262);   // left panel
    g.fillRect(268, 278, 76, hemY - 262);   // right panel
    g.strokeStyle = 'rgba(36,23,38,0.65)'; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(244, 306); g.quadraticCurveTo(240, (306 + hemY) / 2, 243, hemY - 10); g.stroke();
    g.beginPath(); g.moveTo(268, 306); g.quadraticCurveTo(272, (306 + hemY) / 2, 269, hemY - 10); g.stroke();
    g.fillStyle = 'rgba(30,16,8,0.35)'; g.fillRect(168, hemY - 30, 176, 30); // pooled shade at the hem
    g.restore();
    g.fillStyle = INK_HEX;
    for (const by of [340, 372, 404]) { g.beginPath(); g.arc(252, by, 5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.7)';
    for (const by of [340, 372, 404]) { g.beginPath(); g.arc(250.5, by - 1.5, 1.6, 0, 7); g.fill(); }
  }
  if (o.apron) { // V4 APRON (cafe staff): neck strap, bib, waist band, pocket
    g.strokeStyle = o.apron; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(233, 334); g.lineTo(243, 304); g.stroke();
    g.beginPath(); g.moveTo(279, 334); g.lineTo(269, 304); g.stroke();
    const ag = g.createLinearGradient(0, 330, 0, hemY);
    ag.addColorStop(0, o.apron); ag.addColorStop(1, o.apronDark || o.apron);
    rr(g, 214, 330, 84, hemY - 336, 9);
    g.fillStyle = ag; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK_HEX; g.stroke();
    g.fillStyle = o.apronDark || o.apron; g.fillRect(210, hemY - 64, 92, 11); // waist band
    g.strokeStyle = 'rgba(36,23,38,0.5)'; g.lineWidth = 4;
    rr(g, 231, hemY - 100, 50, 30, 5); g.stroke(); // apron pocket
    g.strokeStyle = 'rgba(255,246,220,0.20)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(224, 344); g.lineTo(224, hemY - 76); g.stroke(); // lit fold
  }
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
    g.moveTo(247, 304); g.lineTo(265, 304); g.lineTo(261, 372); g.lineTo(269, hemY - 66);
    g.lineTo(256, hemY - 46); g.lineTo(243, hemY - 66); g.lineTo(251, 372); g.closePath();
    g.fillStyle = o.tieCol || '#f2b21e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK_HEX; g.stroke(); // V4: per-character tie colour, hem-relative length
    // V8: shaded tie knot at the collar + a soft centre shade down the blade
    g.beginPath(); g.moveTo(246, 300); g.lineTo(266, 300); g.lineTo(262, 320); g.lineTo(250, 320); g.closePath();
    g.fillStyle = o.tieCol || '#d99a10'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK_HEX; g.stroke();
    g.strokeStyle = 'rgba(40,30,10,0.4)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(256, 330); g.lineTo(256, hemY - 78); g.stroke();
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
  if (o.scarf && !o.bowtie) { // worker: neckerchief — POLISH R2: BUNCHED KNOT at the
    // neck: wrap band + round knot + two short narrow tails (smaller overall)
    const scarfC = o.scarfCol || '#c2262f'; // V4: per-character scarf colour
    rr(g, 214, 292, 84, 22, 9);
    g.fillStyle = scarfC; g.fill(); g.lineWidth = 7; g.strokeStyle = INK_HEX; g.stroke();
    // V9: the chin's shadow spilling onto the scarf band's top edge
    g.save(); rr(g, 214, 292, 84, 22, 9); g.clip();
    const scg = g.createLinearGradient(0, 290, 0, 308);
    scg.addColorStop(0, 'rgba(40,4,6,0.42)'); scg.addColorStop(1, 'rgba(40,4,6,0)');
    g.fillStyle = scg; g.fillRect(212, 290, 88, 20);
    g.restore();
    // V8: TWO pointed scarf tails hanging under the knot
    g.beginPath(); g.moveTo(242, 322); g.lineTo(256, 322); g.lineTo(248, 352); g.closePath();
    g.fillStyle = scarfC; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.moveTo(256, 322); g.lineTo(270, 322); g.lineTo(264, 352); g.closePath();
    g.fillStyle = scarfC; g.fill(); g.lineWidth = 6; g.strokeStyle = INK_HEX; g.stroke();
    g.beginPath(); g.arc(256, 316, 13, 0, 7); // the knot itself
    g.fillStyle = scarfC; g.fill(); g.lineWidth = 6.5; g.strokeStyle = INK_HEX; g.stroke();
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
  // V3 HANDS: a real SKIN hand at each wrist (was a plain dark dot) —
  // arms now end in hands, not stick tips
  const skinCol = o.skin || '#fdfbf7';
  for (const [hx, hy] of [o.handL, o.handR]) {
    g.beginPath(); g.arc(hx, hy, 10.5, 0, 7);
    g.fillStyle = skinCol; g.fill();
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(36,23,38,0.6)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(hx - 3, hy - 4, 4, 2.4, -0.5, 0, 7); g.fill();
  }
  // V3 GRIP: fingers WRAP the held object — three skin finger bumps
  // curving over the grip point + a thumb on the near side, ink-edged,
  // so the hand visibly HOLDS (teapot handle, mallet, tray, paper, cup)
  const fingers = (hx, hy) => {
    g.fillStyle = skinCol; g.strokeStyle = 'rgba(36,23,38,0.65)'; g.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      g.beginPath(); g.arc(hx + i * 9.5, hy + 4.5 - (1 - Math.abs(i)) * 2.5, 6.4, 0, 7); g.fill(); g.stroke();
    }
    g.beginPath(); g.arc(hx - 11, hy - 3, 5.6, 0, 7); g.fill(); g.stroke(); // thumb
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
  // V4 NECK MOVEMENT: the head group now also TURNS toward whoever or
  // whatever it addresses (o.headTurn, degrees of roll + a small shift
  // that way, pivoting on the neck at y296) and carries a whisper of
  // breathing tilt on persons — the neck is a moving part, not a weld.
  const hTurn = o.headTurn || 0;
  const brTilt = o._ph !== undefined ? Math.sin(CURF * 0.09 + o._ph * 1.37) * 0.35 : 0;
  g.save();
  g.translate(256, 296);
  g.rotate((-o.lean * 0.55 + (o.headTilt || 0) + hTurn + brTilt + (o.hunch ? 2.5 : 0)) * Math.PI / 180);
  g.translate(-256 + (o.hunch ? 5 : 0) + hTurn * 0.85, -296 + (o.hunch ? 10 : 0));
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
  x.fillStyle = '#b39d7d'; x.fillRect(0, 0, 512, 256); // mortar (V3: warmer + deeper)
  let sd = 31; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cols = ['#a8503c', '#9c4832', '#b25a41', '#a04a34', '#8f4230', '#b86347', '#96452e'];
  const bh = 32, bw = 84;
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * bw / 2;
    for (let col = -1; col < 7; col++) {
      const bx = col * bw + off + 2, by = row * bh + 2;
      x.fillStyle = cols[(rnd() * cols.length) | 0];
      x.fillRect(bx, by, bw - 4, bh - 4);
      const j = rnd(); // V3: per-brick value jitter — no two bricks alike
      x.fillStyle = j > 0.5 ? `rgba(255,225,190,${(j - 0.5) * 0.22})` : `rgba(30,8,0,${(0.5 - j) * 0.26})`;
      x.fillRect(bx, by, bw - 4, bh - 4);
      x.fillStyle = 'rgba(255,220,180,0.10)';
      x.fillRect(bx, by, bw - 4, 5);
      x.fillStyle = 'rgba(40,10,0,0.16)';
      x.fillRect(bx, by + bh - 8, bw - 4, 6);
      x.fillStyle = 'rgba(40,14,4,0.18)'; // V3: kiln speckle
      for (let sp = 0; sp < 7; sp++) x.fillRect(bx + 4 + rnd() * (bw - 14), by + 4 + rnd() * (bh - 12), 2.2, 1.6);
      x.fillStyle = 'rgba(255,230,200,0.13)';
      for (let sp = 0; sp < 4; sp++) x.fillRect(bx + 4 + rnd() * (bw - 14), by + 4 + rnd() * (bh - 12), 2, 1.4);
    }
  }
  x.fillStyle = 'rgba(60,36,16,0.20)'; // V3: mortar shadow under each course
  for (let row = 0; row < 8; row++) x.fillRect(0, row * bh + bh - 3, 512, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const brickTex = brickTexFn();
const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9, envMapIntensity: 0.15 });
const creamMat = new THREE.MeshStandardMaterial({ color: 0xe9ddc0, roughness: 0.8, envMapIntensity: 0.15 });
function roofTexFn() { // V4: real roof TILES — overlapping rows with per-tile tone drift
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#43464e'; x.fillRect(0, 0, 512, 512);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tones = ['#4c4f58', '#55585f', '#3e4048', '#5d6068', '#484b53'];
  const rh = 42, tw = 64;
  for (let ry = 0; ry * rh < 512 + rh; ry++) {
    const off = (ry % 2) * tw / 2;
    for (let tx = -1; tx * tw < 512 + tw; tx++) {
      x.fillStyle = tones[(rnd() * tones.length) | 0];
      x.beginPath();
      x.moveTo(tx * tw + off, ry * rh);
      x.lineTo(tx * tw + off + tw, ry * rh);
      x.lineTo(tx * tw + off + tw, ry * rh + rh - 8);
      x.quadraticCurveTo(tx * tw + off + tw / 2, ry * rh + rh + 4, tx * tw + off, ry * rh + rh - 8);
      x.closePath(); x.fill();
      x.strokeStyle = 'rgba(16,16,20,0.55)'; x.lineWidth = 3; x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(tx * tw + off + 4, ry * rh + 3, tw - 8, 5);
    }
    x.fillStyle = 'rgba(10,10,14,0.35)'; x.fillRect(0, ry * rh + rh - 9, 512, 6); // row shadow line
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  return t;
}
const roofMat = new THREE.MeshStandardMaterial({ map: roofTexFn(), roughness: 0.82, envMapIntensity: 0.22 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x5a728c, roughness: 0.1, metalness: 0.1, envMapIntensity: 1.25, clearcoat: 0.7, clearcoatRoughness: 0.12 }); // V4: real glass — reflection + slight blue tint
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
// V3 WOOD GRAIN — long streaks + knots, drawn once, shared by every
// wooden material (sleepers, trays, counters, benches, crates, barrels)
function woodTexFn() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#8a6844'; x.fillRect(0, 0, 256, 256);
  let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const y0 = rnd() * 256, dark = rnd() > 0.42;
    x.strokeStyle = dark ? `rgba(70,44,18,${0.10 + rnd() * 0.16})` : `rgba(214,178,128,${0.08 + rnd() * 0.12})`;
    x.lineWidth = 1 + rnd() * 2.4;
    x.beginPath(); x.moveTo(-6, y0);
    x.bezierCurveTo(80, y0 + (rnd() * 7 - 3.5), 170, y0 + (rnd() * 7 - 3.5), 262, y0 + (rnd() * 5 - 2.5));
    x.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const kx = 30 + rnd() * 196, ky = 30 + rnd() * 196;
    x.strokeStyle = 'rgba(60,36,14,0.4)'; x.lineWidth = 2;
    for (let r = 3; r < 11; r += 2.6) { x.beginPath(); x.ellipse(kx, ky, r * 1.5, r, 0, 0, 7); x.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const woodTex = woodTexFn();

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
  const slpM = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x8a6a4a, roughness: 1 }); // V3: grained sleepers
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
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x2c4f9e, roughness: 0.38, envMapIntensity: 0.65, clearcoat: 0.65, clearcoatRoughness: 0.25 }); // V4: painted coachwork — clearcoat sheen
  const body = box(1.5, 1.6, 4.6, blue, 0, 1.32, 0, C); inkEdges(body, INK, 0.3);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 4.6, 14, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.7 }));
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 2.12; roof.castShadow = true; C.add(roof);
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.56),
    new THREE.MeshStandardMaterial({ map: coachRearTex, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
  rear.position.set(0, 1.32, 2.318); C.add(rear); // V4: nudged off the body face — no z-fighting
  const sideM = new THREE.MeshStandardMaterial({ map: coachSideTex, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const sx of [-0.765, 0.765]) {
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
  const black = new THREE.MeshPhysicalMaterial({ color: 0x1d1f26, roughness: 0.4, metalness: 0.42, envMapIntensity: 0.7, clearcoat: 0.5, clearcoatRoughness: 0.3 }); // V4: boiler — polished metal sheen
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
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x2c4f9e, roughness: 0.38, envMapIntensity: 0.65, clearcoat: 0.65, clearcoatRoughness: 0.25 }); // V4: clearcoat coach paint
  const body = box(4.6, 1.6, 1.5, blue, 0, 1.32, 0, C); inkEdges(body, INK, 0.3);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 4.6, 14), new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.7 }));
  roof.rotation.z = Math.PI / 2; roof.scale.set(1, 0.42, 1); roof.position.y = 2.06; roof.castShadow = true; C.add(roof);
  const sideM = new THREE.MeshStandardMaterial({ map: coachSideTex, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 1.14), sideM);
  sp.position.set(0, 1.36, 0.765); C.add(sp); // V4: off the body face — no z-fighting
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
  const slpM = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x8a6a4a, roughness: 1 }); // V3: grained sleepers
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
    skin: '#f6dfba', nose: 'small', hairStyle: 'short',
    hair: '#463a2c', hairDark: '#241a10', hairLight: '#6e5a40', moustacheXL: '#4a3423',
    armCol: '#efe9da',
    handL: [192, 428], handR,
    brow: 'relaxed', mouth: 'flat', lid: 0.48, look: 0.3, lookY: 0.55, sweat: 0, blink,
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
  const cool = x.createRadialGradient(14, 430, 10, 14, 430, 200); // V3: cool shade pool, low-left
  cool.addColorStop(0, 'rgba(70,110,170,0.13)'); cool.addColorStop(1, 'rgba(70,110,170,0)');
  x.fillStyle = cool; x.fillRect(0, 230, 256, 226);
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
  // FULL-FILM: the remaining 150 words, same faster-whisper timings
  [152, 'through'], [158, 'their'], [163, 'home?'], [182, 'When'], [185, 'a'], [188, 'railway'],
  [194, 'company'], [208, 'announced'], [216, 'its'], [223, 'new'], [228, 'route,'], [242, 'he'],
  [244, 'refused'], [259, 'to'], [265, 'sell'], [269, 'his'], [275, 'land.'], [290, 'Instead,'],
  [301, 'he'], [310, 'built'], [314, 'a'], [320, 'house'], [325, 'with'], [329, 'a'],
  [332, 'giant'], [344, 'passage'], [357, 'through'], [367, 'the'], [371, 'middle.'], [386, 'Changing'],
  [392, 'the'], [398, 'route'], [404, 'would'], [409, 'cost'], [417, 'a'], [422, 'fortune,'],
  [441, 'so'], [448, 'the'], [456, 'company'], [465, 'simply'], [478, 'built'], [485, 'straight'],
  [494, 'through.'], [511, 'Soon,'], [528, 'trains'], [532, 'were'], [536, 'passing'], [544, 'between'],
  [554, 'his'], [562, 'kitchen'], [571, 'and'], [577, 'living'], [584, 'room,'], [597, 'and'],
  [604, 'he'], [608, 'noticed'], [617, 'something.'], [637, 'Passengers'], [649, 'had'], [656, 'nowhere'],
  [666, 'to'], [671, 'buy'], [676, 'breakfast,'], [698, 'so'], [704, 'he'], [710, 'convinced'],
  [719, 'a'], [725, 'driver'], [732, 'to'], [737, 'stop'], [746, 'and'], [753, 'started'],
  [762, 'selling'], [770, 'coffee'], [780, 'and'], [786, 'sandwiches'], [797, 'through'], [806, 'the'],
  [810, 'windows.'], [818, 'Then,'], [838, 'he'], [840, 'hired'], [847, 'staff,'], [865, 'built'],
  [868, 'a'], [872, 'platform,'], [890, 'and'], [892, 'turned'], [898, 'his'], [904, 'house'],
  [910, 'into'], [920, 'a'], [926, 'railway'], [934, 'station.'], [959, 'Business'], [967, 'was'],
  [979, 'booming,'], [1001, 'but'], [1005, 'now'], [1013, 'every'], [1027, 'train'], [1037, 'was'],
  [1043, 'running'], [1049, 'late.'], [1067, 'So,'], [1076, 'the'], [1079, 'company'], [1086, 'offered'],
  [1096, 'him'], [1101, 'a'], [1106, 'fortune'], [1118, 'to'], [1125, 'demolish'], [1139, 'his'],
  [1143, 'house.'], [1160, 'He'], [1162, 'accepted.'], [1184, 'Months'], [1193, 'later,'], [1203, 'on'],
  [1205, 'the'], [1208, 'first'], [1215, 'journey'], [1224, 'down'], [1231, 'a'], [1234, 'new'],
  [1240, 'railway'], [1249, 'line,'], [1265, 'the'], [1267, 'official'], [1276, 'spotted'], [1288, 'another'],
  [1302, 'house'], [1313, 'standing'], [1323, 'across'], [1339, 'the'], [1357, 'Unfortunately'],
  [1370, 'for'], [1379, 'the'], [1382, 'railway'], [1389, 'company,'], [1411, "he'd"], [1416, 'already'],
  [1422, 'bought'], [1432, 'the'], [1438, 'next'], [1447, 'piece'], [1453, 'of'], [1457, 'land.'],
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

// ======================================================================
// FULL FILM EXTENSION (frames 150-1512). Everything below is additive:
// the demo's sets/functions above are untouched, and update() only calls
// updateFull() for f >= 150.
// ---------- person system (generalised makeChar: optional TALL canvas
// so the official's top hat fits; blob shadow glued under the feet) ----
const allPersons = [];
function makePerson(tall) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = tall ? 768 : 640;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ph = tall ? 2.25 : 1.875;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, ph),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  mesh.userData = { cv, tex, dy: tall ? 128 : 0, ph };
  const feetLocal = (620 + mesh.userData.dy - cv.height / 2) / cv.height * ph;
  const b = blob(1.35); b.position.set(0.04, -feetLocal + 0.015, 0.05); mesh.add(b);
  mesh.visible = false;
  scene.add(mesh); allPersons.push(mesh);
  return mesh;
}
function drawPerson(mesh, o) {
  const g = mesh.userData.cv.getContext('2d');
  g.clearRect(0, 0, 512, mesh.userData.cv.height);
  g.save(); g.translate(0, mesh.userData.dy);
  o._ph = allPersons.indexOf(mesh); // V4: per-person breathing phase
  drawChar(g, o);
  g.restore();
  mesh.userData.tex.needsUpdate = true;
}
function placePerson(mesh, x, groundY, z, s = 1) {
  const u = mesh.userData;
  const feetOff = (620 + u.dy - u.cv.height / 2) / u.cv.height * u.ph;
  // V3 BUILD: per-character height/width multipliers (tall, short, stocky)
  const hs = u.hS || 1, ws = u.wS || 1;
  mesh.scale.set(s * ws, s * hs, s);
  mesh.position.set(x, groundY + feetOff * s * hs, z);
}
function handLocal(mesh, hx, hy) {
  const u = mesh.userData;
  return [(hx - 256) / 512 * 1.5, (u.cv.height / 2 - (hy + u.dy)) / u.cv.height * u.ph, 0.07];
}
function holdProp(mesh, prop, hx, hy) {
  const [lx, ly, lz] = handLocal(mesh, hx, hy);
  prop.position.set(lx, ly, lz);
}
// foot-lock walk cycle: step phase is driven by DISTANCE walked, so a
// planted foot's backward speed matches the ground speed (no sliding)
function walkCycle(distWorld, strideLen = 0.37, liftWorld = 0.055) {
  const ph = distWorld / strideLen * Math.PI, PX = 341.3;
  return {
    stepA: Math.sin(ph) * strideLen / 2 * PX,
    stepB: Math.sin(ph + Math.PI) * strideLen / 2 * PX,
    footLA: Math.max(0, Math.sin(ph + Math.PI)) * liftWorld * PX,
    footLB: Math.max(0, Math.sin(ph)) * liftWorld * PX,
    bob: Math.abs(Math.cos(ph)) * 0.018,
    swing: Math.sin(ph),
  };
}
// V3 TALKING — the focus speaker's whole body talks: syllable mouth
// shapes, head nods/tilts, gesture-hand drift and a weight-shift lean,
// all pure functions of frame (deterministic, per-character seed)
function talkAt(f, seed = 0, amp = 1) {
  const ph = f + seed * 17;
  return {
    mouth: Math.sin(ph * 0.85) > -0.15 ? 'talk1' : 'talk2',
    headTilt: Math.sin(ph * 0.21) * 1.15 * amp,
    // V4: a real NOD riding the talk (sentence-beat pitch nod from the
    // NECK, ~2.4Hz envelope) + stronger gestures and weight shift, so a
    // talking figure moves head, shoulders, arms and torso together
    nod: Math.sin(ph * 0.42) * 1.5 * amp,
    gestR: Math.sin(ph * 0.33) * 14 * amp,
    gestL: Math.cos(ph * 0.27) * 11 * amp,
    leanW: Math.sin(ph * 0.16) * 1.15 * amp,
  };
}
const BASEPOSE = {
  lean: 0, squash: 1, spread: 26, kneeA: 2, kneeB: 2, stepA: 0, stepB: 0,
  footLA: 0, footLB: 0, brow: 'relaxed', mouth: 'flat', lid: 0.3, look: 0, lookY: 0,
  sweat: 0, blink: false, headTilt: 0, headTurn: 0, gripL: false, gripR: false,
  handL: [182, 432], handR: [330, 432],
};
function pose(base, over) { return Object.assign({}, BASEPOSE, base, over); }
// identities (one style, every face its own)
// V3 IDENTITIES — no two named characters share face + hair + build:
// own skin tone, own nose, own hair style/colour, own proportions
const ID_TEA = { coat: '#2e6e4e', coatLight: '#3f8a63', coatDark: '#1d4c33', bowtie: true, hat: 'yflat', skin: '#f6dfba', nose: 'small', hairStyle: 'short', hair: '#463a2c', hairDark: '#241a10', hairLight: '#6e5a40', moustacheXL: '#4a3423', armCol: '#efe9da' };
const ID_OFFICIAL = { coat: '#274d33', coatLight: '#356b47', coatDark: '#16301f', longCoat: true, goldButtons: true, tie: true, hat: 'tophat', skin: '#f1e6cf', nose: 'long', hairStyle: 'swept', hair: '#a8a4ae', hairDark: '#6e6a76', hairLight: '#d5d1dc', glasses: true, wrinkles: true, headSX: 0.92, headSY: 1.05, lid: 0.42 };
const ID_SURVEYOR = { coat: '#6e4a2e', coatLight: '#8a5f3a', coatDark: '#4c3018', scarf: true, hat: 'flatcap', hatCol: ['#a8895c', '#7d5f36', '#4e3a1e', '#43301a', '#8a6c42', '#33240f'], skin: '#eecfa3', nose: 'wide', hairStyle: 'curly', hair: '#c96a1e', hairDark: '#8a3f0c', hairLight: '#eda354', beard: '#c96a1e', beardLight: '#e07f2e' }; // V4: tweed-brown cap — his alone
const ID_WORKER1 = { coat: '#33549e', coatLight: '#4468b8', coatDark: '#223a70', pockets: true, hat: 'bandana', hatBand: '#2c6e4e', skin: '#f0d7ae', nose: 'small', hairStyle: 'sidepart', hair: '#4a3626', hairDark: '#2a1c10', hairLight: '#6e5138', moustache: '#5a4030' }; // V4: green bandana, knotted
const ID_WORKER2 = { coat: '#5d6068', coatLight: '#767a84', coatDark: '#3e4046', pockets: true, hat: 'none', skin: '#dfb285', nose: 'button', hairStyle: 'slick', hair: '#241d24', hairDark: '#100c12', hairLight: '#403a48', spread: 34 }; // V4: bare slicked head — no hat at all
const ID_DRIVER = { coat: '#33393f', coatLight: '#484f57', coatDark: '#1f2329', scarf: true, scarfCol: '#2c4f9e', hat: 'driver', skin: '#e8c69a', nose: 'long', hairStyle: 'short', hair: '#3a2c1c', hairDark: '#20160a', hairLight: '#5d4830', moustache: '#3d2c1c' }; // V4: blue scarf (surveyor keeps the red)
const ID_LADY = { coat: '#c98ab0', coatLight: '#dda6c6', coatDark: '#a05e86', hat: 'ladyhat', skin: '#fbeed9', nose: 'button', hairStyle: 'bob', hair: '#d8a83e', hairDark: '#a87c22', hairLight: '#f2cc72', rosy: true, lid: 0.22 };
const ID_BOWLER = { coat: '#3c3f4a', coatLight: '#525663', coatDark: '#26282f', hat: 'bowler', tie: true, tieCol: '#3a5a8c', skin: '#f3e2c4', nose: 'small', hairStyle: 'sidepart', hair: '#2c2620', hairDark: '#16120e', hairLight: '#4c4438', moustache: '#33261c' }; // V4: blue tie under the bowler
const ID_STAFF1 = { coat: '#e6dfcc', coatLight: '#f4efdf', coatDark: '#c4bba2', hat: 'staffhat', apron: '#8a5a34', apronDark: '#6b4223', skin: '#eed3a8', nose: 'small', hairStyle: 'slick', hair: '#4a3626', hairDark: '#2a1c10', hairLight: '#6e5138', armCol: '#e6dfcc' }; // V4: the only staff cap + a brown apron
const ID_STAFF2 = { coat: '#e6dfcc', coatLight: '#f4efdf', coatDark: '#c4bba2', hat: 'none', apron: '#b03a44', apronDark: '#8c2931', skin: '#f6d9b0', nose: 'button', hairStyle: 'curly', hair: '#7a4a26', hairDark: '#4c2c12', hairLight: '#a06a3a', rosy: true, belly: 17, armCol: '#e6dfcc', lid: 0.22 }; // V4: bare curly head + red apron
const ID_STAFF3 = { coat: '#f0ead8', coatLight: '#faf5e8', coatDark: '#d8cfb4', hat: 'none', vest: '#5d4630', vestLight: '#77603f', skin: '#e2b78d', nose: 'wide', hairStyle: 'short', hair: '#8a8578', hairDark: '#5d594e', hairLight: '#b3aea0', moustache: '#4a4038', armCol: '#f0ead8' }; // V4: grey short hair, brown WAISTCOAT over a white shirt
const ID_PASS1 = { coat: '#7a4a68', coatLight: '#96607f', coatDark: '#5c354c', hat: 'trilby', skin: '#ecd3ac', nose: 'wide', hairStyle: 'slick', hair: '#5d4830', hairDark: '#382712', hairLight: '#826644' }; // V4: trilby — no longer a second bowler
const ID_PASS2 = { coat: '#486a7a', coatLight: '#5d8496', coatDark: '#324c58', hat: 'none', scarf: true, scarfCol: '#7a4a68', skin: '#efe3cc', nose: 'long', hairStyle: 'bald', hair: '#b9b4ac', hairDark: '#7e7a72', hairLight: '#ddd8ce', wrinkles: true, hunch: true }; // V4: bare bald head + plum scarf
const ID_PHOTO = { coat: '#2e3138', coatLight: '#43474f', coatDark: '#1c1e24', hat: 'beret', hatBand: '#8a4453', skin: '#e6c491', nose: 'small', hairStyle: 'sidepart', hair: '#33241a', hairDark: '#1c1108', hairLight: '#54402c', moustache: '#3a2a1c' }; // V4: maroon beret

const pTea = makePerson(false);
const pOfficial = makePerson(true);
const pSurveyor = makePerson(false);
const pWorker1 = makePerson(false);
const pWorker2 = makePerson(false);
const pDriver = makePerson(false);
const pLady = makePerson(false);
const pBowler = makePerson(false);
const pStaff1 = makePerson(false);
const pStaff2 = makePerson(false);
const pStaff3 = makePerson(false);
const pPass1 = makePerson(false);
const pPass2 = makePerson(false);
const pPhoto = makePerson(false);
// V3 BUILDS — heights/widths differ like real people (placePerson reads these)
pWorker1.userData.hS = 1.05;                                  // tall + lean
pWorker2.userData.hS = 0.93; pWorker2.userData.wS = 1.08;     // short + stocky
pSurveyor.userData.hS = 0.98;
pLady.userData.hS = 0.95;
pStaff1.userData.hS = 1.04;                                   // tall + lean
pStaff2.userData.hS = 0.92; pStaff2.userData.wS = 1.09;       // short + round
pStaff3.userData.hS = 0.97; pStaff3.userData.wS = 1.03;
pPass2.userData.hS = 0.95;                                    // old, slightly stooped
pPhoto.userData.hS = 1.02;

// ---------- small props ----------
const woodMat2 = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 }); // V3: grained wood everywhere
const porcMat = new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.35, envMapIntensity: 0.5 });
function makeTray() {
  const T = new THREE.Group();
  box(0.34, 0.02, 0.24, woodMat2, 0, 0, 0, T);
  const bread = new THREE.MeshStandardMaterial({ color: 0xe8d9b0, roughness: 0.8 });
  const fill1 = new THREE.MeshStandardMaterial({ color: 0xc2262f, roughness: 0.7 });
  box(0.16, 0.025, 0.11, bread, -0.05, 0.025, 0, T);
  box(0.16, 0.018, 0.11, fill1, -0.05, 0.047, 0, T);
  box(0.16, 0.025, 0.11, bread, -0.05, 0.068, 0, T);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.026, 0.05, 12), porcMat);
  cup.position.set(0.1, 0.035, 0.02); cup.castShadow = true; T.add(cup);
  return T;
}
function makeMoneyBag() {
  const B = new THREE.Group();
  const sack = new THREE.MeshStandardMaterial({ color: 0x9a7c46, roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), sack);
  body.scale.set(1, 1.1, 1); body.position.y = 0.1; body.castShadow = true; B.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.07, 10), sack);
  neck.position.y = 0.25; B.add(neck);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xc2262f, roughness: 0.7 }));
  band.rotation.x = Math.PI / 2; band.position.y = 0.23; B.add(band);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 12),
    new THREE.MeshStandardMaterial({ color: 0xf2b21e, metalness: 0.7, roughness: 0.3 }));
  coin.position.set(0.02, 0.13, 0.12); coin.rotation.x = 0.4; B.add(coin);
  return B;
}
function makeChart() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320;
  const x = c.getContext('2d');
  x.fillStyle = '#efe8d2'; x.fillRect(0, 0, 256, 320);
  x.strokeStyle = '#8a7c5c'; x.lineWidth = 6; x.strokeRect(4, 4, 248, 312);
  x.strokeStyle = '#3a5a8c'; x.lineWidth = 7; x.beginPath();
  x.moveTo(20, 280); x.bezierCurveTo(90, 200, 150, 190, 236, 60); x.stroke();
  x.strokeStyle = '#c2262f'; x.lineWidth = 5; x.setLineDash([10, 8]);
  x.beginPath(); x.moveTo(20, 280); x.lineTo(236, 60); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#c2262f';
  for (const [fx, fy] of [[60, 232], [128, 160], [196, 104]]) { x.beginPath(); x.arc(fx, fy, 9, 0, 7); x.fill(); }
  x.fillStyle = '#241726'; x.font = '900 30px Arial'; x.fillText('ROUTE', 66, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
  return m;
}
function makeMallet() {
  const M = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.34, 8), woodMat2);
  handle.position.y = -0.1; M.add(handle);
  box(0.16, 0.09, 0.09, new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 0.9 }), 0, 0.1, 0, M);
  return M;
}
function makeFlagStake() {
  const S = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.15, 7),
    new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.8 }));
  pole.position.y = 0.57; pole.castShadow = true; S.add(pole);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.09, 7),
    new THREE.MeshStandardMaterial({ color: 0xc2262f, roughness: 0.8 }));
  band.position.y = 0.3; S.add(band);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xd42a32, roughness: 0.8, side: THREE.DoubleSide }));
  flag.position.set(0.16, 1.02, 0); S.add(flag);
  S.userData.flag = flag;
  return S;
}
function makeCupSmall() {
  const C = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.06, 12), porcMat);
  cup.castShadow = true; C.add(cup);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12),
    new THREE.MeshStandardMaterial({ color: 0x9a5c22, roughness: 0.3 }));
  tea.rotation.x = -Math.PI / 2; tea.position.y = 0.028; C.add(tea);
  return C;
}
// ---------- V3 set-dressing props (detail without clutter) ----------
function makeCrate(s = 0.5) {
  const G = new THREE.Group();
  box(s, s, s, woodMat2, 0, s / 2, 0, G);
  const edge = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x9a7c58, roughness: 0.9 });
  box(s * 1.02, s * 0.12, s * 1.02, edge, 0, s * 0.52, 0, G);
  box(s * 1.02, s * 0.12, s * 1.02, edge, 0, s * 0.08, 0, G);
  return G;
}
function makeBarrel() {
  const G = new THREE.Group();
  const bm = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xa8845c, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.52, 12), bm);
  b.position.y = 0.26; b.castShadow = true; G.add(b);
  const bandM = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.5, metalness: 0.5 });
  for (const by of [0.12, 0.4]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.014, 6, 18), bandM); t.rotation.x = Math.PI / 2; t.position.y = by; G.add(t); }
  return G;
}
function makeSackPile() {
  const G = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ color: 0xa8895a, roughness: 1 });
  for (const [sx, sy, sz, ss] of [[0, 0.13, 0, 1], [0.3, 0.12, 0.08, 0.85], [0.13, 0.36, 0.02, 0.8]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), sm);
    s.scale.set(ss, ss * 0.62, ss * 0.8); s.position.set(sx, sy, sz); s.castShadow = true; G.add(s);
  }
  return G;
}
function makePlantPot() {
  const G = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xa8503c, roughness: 0.9 }));
  pot.position.y = 0.09; pot.castShadow = true; G.add(pot);
  const lm = new THREE.MeshStandardMaterial({ color: 0x4e7a2e, roughness: 1 });
  for (const [dx, dy, dz, r] of [[0, 0.3, 0, 0.13], [0.08, 0.24, 0.03, 0.09], [-0.08, 0.25, -0.02, 0.09]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 7), lm); b.position.set(dx, dy, dz); G.add(b);
  }
  const fl = new THREE.MeshStandardMaterial({ color: 0xe86a8a, roughness: 0.8 });
  for (const [dx, dy, dz] of [[0.05, 0.36, 0.04], [-0.06, 0.33, -0.03]]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), fl); f.position.set(dx, dy, dz); G.add(f);
  }
  return G;
}
function makeLampPost() {
  const G = new THREE.Group();
  const pm = new THREE.MeshStandardMaterial({ color: 0x2c4632, roughness: 0.6, metalness: 0.3 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.6, 8), pm);
  pole.position.y = 1.3; pole.castShadow = true; G.add(pole);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xcf8a3a, emissiveIntensity: 0.7, roughness: 0.4 }));
  lamp.position.y = 2.68; G.add(lamp);
  box(0.3, 0.05, 0.3, pm, 0, 2.82, 0, G);
  return G;
}
function makeLuggage() {
  const G = new THREE.Group();
  const c1 = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x7a5a8c, roughness: 0.8 });
  const c2 = new THREE.MeshStandardMaterial({ color: 0x8a4a2c, roughness: 0.8 });
  box(0.52, 0.16, 0.34, c2, 0, 0.08, 0, G);
  box(0.44, 0.14, 0.3, c1, 0.02, 0.23, 0, G);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x3c3f4a, roughness: 0.8 }));
  hb.position.set(0.34, 0.08, 0.05); hb.castShadow = true; G.add(hb);
  return G;
}
function textBoard(lines, w, h, bg, fg, accent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(8, 8, c.width - 16, c.height - 16);
  x.fillStyle = fg; x.textAlign = 'center';
  lines.forEach((ln, i) => {
    x.font = `900 ${ln.size}px "Arial Black", Arial, sans-serif`;
    x.fillStyle = ln.color || fg;
    x.fillText(ln.text, c.width / 2, ln.y * c.height);
  });
  if (accent) { x.fillStyle = accent; x.fillRect(c.width * 0.18, c.height * 0.52, c.width * 0.64, c.height * 0.05); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); // V4: boards never z-fight their mounts
  return m;
}
function groundInto(set, w, d, x, z, repX, repY) {
  const gt = grassTex.clone(); gt.repeat.set(repX, repY); gt.needsUpdate = true;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: gt, roughness: 1, envMapIntensity: 0.1 }));
  g.rotation.x = -Math.PI / 2; g.position.set(x, 0, z); g.receiveShadow = true; set.add(g);
  return g;
}
function fenceInto(set, x0, x1, z, h = 0.85) {
  const F = new THREE.Group(); set.add(F);
  const fm = new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.85 });
  const n = Math.floor((x1 - x0) / 0.42);
  for (let i = 0; i <= n; i++) {
    const p = box(0.07, h, 0.03, fm, x0 + i * 0.42, h / 2, 0, F);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4), fm);
    tip.position.set(x0 + i * 0.42, h + 0.04, 0); tip.rotation.y = Math.PI / 4; F.add(tip);
  }
  box(x1 - x0, 0.06, 0.025, fm, (x0 + x1) / 2, h * 0.72, 0, F);
  box(x1 - x0, 0.06, 0.025, fm, (x0 + x1) / 2, h * 0.32, 0, F);
  F.position.z = z;
  return F;
}
function makeLocoTinted(c1, c2) {
  const L = makeLoco();
  L.traverse(m => {
    if (m.isMesh && m.material && m.material.color) {
      const hex = m.material.color.getHex();
      if (hex === 0x1d1f26) m.material = m.material.clone(), m.material.color.setHex(c1);
      else if (hex === 0x26282f) m.material = m.material.clone(), m.material.color.setHex(c2);
    }
  });
  return L;
}

// ---------- SET E: house front + straight track (S6 push, S15 emerge,
// S33 tea again, S35 final) ----------
const setE = new THREE.Group(); scene.add(setE);
let locoE, coachE1, tableE, teapotE, streamE, steamE, cupSteamE;
{
  groundInto(setE, 60, 40, 0, -4, 8, 5);
  const house = buildHouse(); house.position.set(0, 0, -9.5); setE.add(house);
  const trk = buildTrackX(30); trk.rotation.y = Math.PI / 2; trk.position.set(0.3, 0, -2); setE.add(trk);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), new THREE.MeshStandardMaterial({ map: noiseTex('#b89a68', ['#9c7c4c', '#d0b183', '#8a6a3e'], 3800, 512, 10), roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2; dirt.position.set(0, 0.006, -5.4); dirt.receiveShadow = true; setE.add(dirt);
  tree(setE, -5.6, -6, 1.3); tree(setE, 6, -5.4, 1.15); tree(setE, -7.5, -11, 1.6); tree(setE, 7.6, -12, 1.45);
  cloud(setE, -4.5, 7, -18, 1.8); cloud(setE, 4.5, 7.8, -20, 2.2);
  locoE = makeLoco(); locoE.rotation.y = Math.PI / 2; setE.add(locoE);
  coachE1 = makeCoachSide(); coachE1.rotation.y = Math.PI / 2; setE.add(coachE1);
  steamE = makeSteam(7, 5, 30, 0.22, 0.95, [0.01, 0.032, 0.004]); setE.add(steamE.group);
  tableE = buildTableSet(); tableE.group.position.set(-1.7, 0, 0.9); tableE.group.rotation.y = 0.25; setE.add(tableE.group);
  teapotE = buildTeapot(); setE.add(teapotE);
  streamE = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 1, 6),
    new THREE.MeshBasicMaterial({ color: 0xe8b264, transparent: true, opacity: 0.95 }));
  setE.add(streamE);
  cupSteamE = makeSteam(3, 13, 38, 0.05, 0.17, [0.004, 0.017, 0]); setE.add(cupSteamE.group);
  // V3 dressing: flower pots by the door, a crate stack, far hill layer
  const potE1 = makePlantPot(); potE1.position.set(-2.6, 0, -8.2); setE.add(potE1);
  const potE2 = makePlantPot(); potE2.position.set(3.1, 0, -8.3); setE.add(potE2);
  const crateE = makeCrate(0.46); crateE.position.set(4.6, 0, -6.4); crateE.rotation.y = 0.4; setE.add(crateE);
  const crateE2 = makeCrate(0.34); crateE2.position.set(4.55, 0.46, -6.45); crateE2.rotation.y = 0.9; setE.add(crateE2);
  hill(setE, -20, -30, 17, 5); hill(setE, 19, -32, 19, 5.5);
}
// tea-man pour rig for set E (same choreography language as pourMan)
const TEA_E = { x: -1.62, y: 1.42, z: 0.28, s: 1.12 };
const CUP_E = { x: -0.95, y: 1.16, z: 1.32 };
function pourTeaE(f, nodFrame) {
  const breathe = Math.sin(f * 0.052) * 0.5;
  const handR = [428 + Math.sin(f * 0.33) * 3, 316 + Math.cos(f * 0.27) * 3.5];
  let headTilt = 0;
  if (nodFrame > 0 && f >= nodFrame && f < nodFrame + 12) headTilt = Math.sin((f - nodFrame) / 12 * Math.PI) * 2.4;
  drawPerson(pTea, pose(ID_TEA, {
    lean: 3 + breathe * 0.4, handL: [192, 428], handR,
    brow: 'relaxed', mouth: 'flat', lid: 0.48, look: 0.3, lookY: 0.55,
    blink: (f % 97 === 52 || f % 97 === 53), headTilt, gripR: true,
  }));
  pTea.scale.setScalar(TEA_E.s);
  pTea.position.set(TEA_E.x, TEA_E.y, TEA_E.z);
  const hx = TEA_E.x + (handR[0] - 256) / 512 * 1.68, hy = TEA_E.y + (320 - handR[1]) / 640 * 2.1;
  teapotE.position.set(hx + 0.01, hy - 0.02, TEA_E.z + 0.24);
  teapotE.rotation.z = -0.52 + Math.sin(f * 0.33 + 0.6) * 0.045;
  teapotE.rotation.y = -0.12;
  teapotE.updateMatrixWorld();
  _tip.set(0.175, 0.06, 0); teapotE.localToWorld(_tip);
  setBeam(streamE, _tip.x, _tip.y, _tip.z, CUP_E.x, CUP_E.y, CUP_E.z);
  cupSteamE.update(f, () => [CUP_E.x, CUP_E.y + 0.03, CUP_E.z]);
}

// ---------- SET F: survey field (S7) + refusal (S8) ----------
const setF = new THREE.Group(); scene.add(setF);
let stakesF = [];
{
  groundInto(setF, 46, 30, 0, -4, 7, 5);
  const rowM = new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 1 });
  const cropM = new THREE.MeshStandardMaterial({ color: 0x4e7a2e, roughness: 1 });
  for (let i = 0; i < 5; i++) { // crop rows running away from camera
    box(0.5, 0.07, 13, rowM, -3.6 + i * 1.8, 0.03, -3.4, setF);
    for (let j = 0; j < 9; j++) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), cropM);
      tuft.position.set(-3.6 + i * 1.8 + (j % 2 ? 0.08 : -0.08), 0.1, -9 + j * 1.35);
      tuft.scale.y = 0.7; setF.add(tuft);
    }
  }
  fenceInto(setF, -8.5, 8.5, -7.6);
  hill(setF, -16, -20, 13, 4); hill(setF, 15, -22, 15, 4.6);
  tree(setF, -8, -11, 1.3); tree(setF, 8.6, -10, 1.15); tree(setF, 3, -14, 1.5);
  cloud(setF, -4, 7.4, -20, 2); cloud(setF, 5, 8.4, -24, 2.6);
  for (let i = 0; i < 6; i++) { const st = makeFlagStake(); st.position.set(-3.4 + i * 1.55, 0, -1.6 - (i % 2) * 0.5); setF.add(st); stakesF.push(st); }
  const sacksF = makeSackPile(); sacksF.position.set(-5.6, 0, -3.4); setF.add(sacksF); // V3 dressing
  const barrelF = makeBarrel(); barrelF.position.set(5.9, 0, -3.1); setF.add(barrelF);
}
const malletF = makeMallet(); scene.add(malletF); malletF.visible = false;
const bagF = makeMoneyBag(); scene.add(bagF); bagF.visible = false;
const chartF = makeChart(); scene.add(chartF); chartF.visible = false;

// ---------- SET G: construction wide (S9) ----------
const setG = new THREE.Group(); scene.add(setG);
let buildG = {};
{
  groundInto(setG, 60, 36, 0, -5, 8, 5);
  fenceInto(setG, -11, 11, -9);
  hill(setG, -19, -24, 15, 5); hill(setG, 18, -26, 17, 5.5);
  tree(setG, -9, -13, 1.4); tree(setG, 10, -12, 1.25);
  cloud(setG, -5, 8, -24, 2.2); cloud(setG, 6, 9, -28, 2.8);
  const G = new THREE.Group(); G.position.set(0, 0, -8); setG.add(G); buildG.root = G;
  // two brick halves that RISE out of the ground (scaled in Y)
  const mkHalf = x => {
    const pivot = new THREE.Group(); pivot.position.set(x, 0, 0); G.add(pivot);
    const w = box(2.95, 3.1, 1.6, brickMat, 0, 1.55, -0.8, pivot);
    w.castShadow = true;
    return pivot;
  };
  buildG.halfL = mkHalf(-1.825); buildG.halfR = mkHalf(2.125);
  const linPivot = new THREE.Group(); linPivot.position.set(0.3, 1.8, 0); G.add(linPivot);
  box(1.3, 1.3, 1.6, brickMat, 0, 0.65, -0.8, linPivot);
  buildG.lintel = linPivot;
  // scaffolding: poles + planks around the build
  const scafM = new THREE.MeshStandardMaterial({ color: 0x8a6844, roughness: 0.95 });
  buildG.scaf = new THREE.Group(); G.add(buildG.scaf);
  for (const sx of [-3.6, -0.6, 2.4, 4.6]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.4, 7), scafM);
    p.position.set(sx, 2.2, 0.5); p.castShadow = true; buildG.scaf.add(p);
  }
  box(9, 0.07, 0.4, scafM, 0.5, 2.6, 0.5, buildG.scaf);
  box(9, 0.07, 0.4, scafM, 0.5, 4.25, 0.5, buildG.scaf);
  // timber roof trusses (triangles of beams) — drop in after the walls
  buildG.truss = new THREE.Group(); G.add(buildG.truss);
  const beamM = new THREE.MeshStandardMaterial({ color: 0x7a5c34, roughness: 0.95 });
  for (const tx of [-2.6, 0.3, 3.2]) {
    const t = new THREE.Group(); t.position.set(tx, 3.1, -0.8); buildG.truss.add(t);
    const b1 = box(0.09, 1.9, 0.09, beamM, -0.42, 0.62, 0, t); b1.rotation.z = 0.62;
    const b2 = box(0.09, 1.9, 0.09, beamM, 0.42, 0.62, 0, t); b2.rotation.z = -0.62;
    box(1.7, 0.09, 0.09, beamM, 0, 0.05, 0, t);
  }
  // finished house (fades in at the end of the build) + roof slabs
  buildG.done = buildHouse(); buildG.done.visible = false; G.add(buildG.done);
  const centre = makeFlagStake(); centre.position.set(0.3, 0, 2.2); setG.add(centre); buildG.centreStake = centre;
}

// ---------- SET H: the cost diagram (S10) ----------
const setH = new THREE.Group(); scene.add(setH);
let diagramCv, diagramTex;
{
  groundInto(setH, 40, 26, 0, -4, 6, 4);
  const house = buildHouse(); house.position.set(0, 0, -8.5); house.scale.setScalar(0.92); setH.add(house);
  tree(setH, -6.4, -7, 1.2); tree(setH, 6.8, -7.5, 1.3);
  diagramCv = document.createElement('canvas'); diagramCv.width = 1024; diagramCv.height = 768;
  diagramTex = new THREE.CanvasTexture(diagramCv); diagramTex.colorSpace = THREE.SRGBColorSpace;
  const page = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.45),
    new THREE.MeshStandardMaterial({ map: diagramTex, roughness: 0.9 }));
  page.position.set(0, 1.62, 1.6); page.rotation.x = -0.1; setH.add(page);
  const easelM = new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 0.95 });
  const l1 = box(0.09, 2.2, 0.09, easelM, -1.6, 0.7, 1.35, setH); l1.rotation.z = 0.3;
  const l2 = box(0.09, 2.2, 0.09, easelM, 1.6, 0.7, 1.35, setH); l2.rotation.z = -0.3;
}
function drawDiagram(f) {
  const x = diagramCv.getContext('2d');
  x.fillStyle = '#e9efdc'; x.fillRect(0, 0, 1024, 768);
  x.strokeStyle = 'rgba(90,120,160,0.35)'; x.lineWidth = 2;
  for (let ly = 64; ly < 768; ly += 44) { x.beginPath(); x.moveTo(0, ly); x.lineTo(1024, ly); x.stroke(); }
  x.strokeStyle = 'rgba(200,90,90,0.4)';
  x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 768); x.stroke();
  const ink = '#2c3440';
  const coins = (cx, cy, n) => {
    for (let i = 0; i < n; i++) {
      x.beginPath(); x.ellipse(cx, cy - i * 17, 30, 10, 0, 0, 7);
      x.fillStyle = '#e8b93e'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#9c7414'; x.stroke();
    }
  };
  // option 1: BRIDGE over a river (top-left), tall coin stack
  x.strokeStyle = ink; x.lineWidth = 7; x.lineCap = 'round';
  x.beginPath(); x.moveTo(90, 240); x.quadraticCurveTo(220, 160, 350, 240); x.stroke();
  x.beginPath(); x.moveTo(90, 240); x.lineTo(90, 300); x.moveTo(350, 240); x.lineTo(350, 300); x.stroke();
  x.strokeStyle = '#4a7ab0'; x.lineWidth = 6;
  for (let wv = 0; wv < 3; wv++) { x.beginPath(); x.moveTo(96 + wv * 6, 322 + wv * 4); x.quadraticCurveTo(160, 306 + wv * 4, 224, 322 + wv * 4); x.quadraticCurveTo(288, 338 + wv * 4, 344, 322 + wv * 4); x.stroke(); }
  coins(430, 330, 9);
  // option 2: TUNNEL through a hill (top-right), tall coin stack
  x.fillStyle = '#7fae56';
  x.beginPath(); x.moveTo(560, 330); x.quadraticCurveTo(690, 150, 820, 330); x.closePath(); x.fill();
  x.fillStyle = '#3a3230';
  x.beginPath(); x.moveTo(645, 330); x.lineTo(645, 268); x.quadraticCurveTo(690, 236, 735, 268); x.lineTo(735, 330); x.closePath(); x.fill();
  coins(890, 330, 8);
  // option 3: HOUSE with the arch (bottom-centre) — the cheap answer
  x.fillStyle = '#b25a41'; x.fillRect(352, 520, 120, 130); x.fillRect(552, 520, 120, 130); x.fillRect(472, 520, 80, 52);
  x.fillStyle = '#e9efdc'; x.beginPath(); x.moveTo(472, 650); x.lineTo(472, 592); x.quadraticCurveTo(512, 566, 552, 592); x.lineTo(552, 650); x.closePath(); x.fill();
  x.fillStyle = '#4a4d55';
  x.beginPath(); x.moveTo(336, 522); x.lineTo(512, 452); x.lineTo(688, 522); x.closePath(); x.fill();
  x.strokeStyle = '#5d4630'; x.lineWidth = 6;
  x.beginPath(); x.moveTo(400, 668); x.lineTo(624, 668); x.stroke();
  x.beginPath(); x.moveTo(392, 668); x.lineTo(392, 660); x.moveTo(632, 668); x.lineTo(632, 660); x.stroke();
  coins(716, 648, 3);
  x.fillStyle = ink; x.font = '900 44px "Arial Black", Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('BRIDGE?', 220, 120); x.fillText('TUNNEL?', 700, 120);
  // red X crosses over the two expensive options (appear on the beats)
  const cross = (cx, cy, s) => {
    x.strokeStyle = '#c2262f'; x.lineWidth = 16; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - s, cy - s); x.lineTo(cx + s, cy + s);
    x.moveTo(cx + s, cy - s); x.lineTo(cx - s, cy + s); x.stroke();
  };
  if (f >= 404) cross(220, 235, 95);
  if (f >= 417) cross(690, 245, 95);
  // the hand-drawn circle around the house, drawn live f424-438
  const u = clamp01((f - 424) / 14);
  if (u > 0) {
    x.strokeStyle = '#c2262f'; x.lineWidth = 13; x.lineCap = 'round';
    x.beginPath();
    x.ellipse(512, 566, 218, 138, -0.06, Math.PI * 0.7, Math.PI * 0.7 + u * Math.PI * 2);
    x.stroke();
    // pencil tip riding the ellipse end + a simple hand wedge
    const a = Math.PI * 0.7 + u * Math.PI * 2;
    const px = 512 + Math.cos(a) * 218, py = 566 + Math.sin(a) * 138;
    x.save(); x.translate(px, py); x.rotate(a + 2.2);
    x.fillStyle = '#e8b93e'; x.fillRect(-9, -120, 18, 120);
    x.fillStyle = '#f0d0a8'; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); x.lineTo(0, 26); x.closePath(); x.fill();
    x.fillStyle = '#2c3440'; x.beginPath(); x.moveTo(-3.5, 17); x.lineTo(3.5, 17); x.lineTo(0, 26); x.closePath(); x.fill();
    x.restore();
    x.fillStyle = '#d9a878'; // the hand gripping the pencil
    x.beginPath(); x.ellipse(px + 26, py - 66, 30, 20, 0.7, 0, 7); x.fill();
    x.lineWidth = 5; x.strokeStyle = '#241726'; x.stroke();
  }
  diagramTex.needsUpdate = true;
}

// ---------- SET I: arch works (S11 push, S12 laying, S13 walk) ----------
const setI = new THREE.Group(); scene.add(setI);
let locoI;
{
  groundInto(setI, 44, 32, 0, -4, 7, 5);
  const house = buildHouse(); house.position.set(0, 0, -7); setI.add(house);
  const trk = buildTrackX(30); trk.rotation.y = Math.PI / 2; trk.position.set(0.3, 0, 0); setI.add(trk);
  tree(setI, -6.4, -5, 1.3); tree(setI, 6.6, -5.5, 1.2); tree(setI, -8, 4, 1.4); tree(setI, 8.4, 3, 1.3);
  fenceInto(setI, -9, -3.4, 5.5); fenceInto(setI, 4.2, 9.4, 5.5);
  cloud(setI, -4, 7.4, -16, 1.9); cloud(setI, 5, 8.2, -19, 2.3);
  locoI = makeLoco(); locoI.visible = false; setI.add(locoI);
  // V3 dressing: spare rails + a sleeper stack waiting by the fence
  const railM2 = new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.55, roughness: 0.35, envMapIntensity: 0.7 });
  for (let i = 0; i < 3; i++) box(2.6, 0.06, 0.06, railM2, -4.6, 0.12 + i * 0.075, 3.4, setI);
  for (let i = 0; i < 4; i++) { const sl = box(1.4, 0.09, 0.3, woodMat2, 4.9, 0.05 + i * 0.095, 3.6, setI); sl.rotation.y = (i % 2) * 0.14 - 0.07; }
}
const barrowI = new THREE.Group(); // wheelbarrow for the track gang
{
  const bm = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.9 });
  const tray = box(0.62, 0.16, 0.4, bm, 0, 0.32, 0, barrowI); tray.rotation.z = 0.06;
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.7 }));
  wheel.rotation.x = Math.PI / 2; wheel.position.set(-0.3, 0.11, 0); barrowI.add(wheel);
  box(0.4, 0.04, 0.04, bm, 0.28, 0.2, 0.12, barrowI); box(0.4, 0.04, 0.04, bm, 0.28, 0.2, -0.12, barrowI);
  const rail = box(0.95, 0.05, 0.06, new THREE.MeshStandardMaterial({ color: 0xc6ccd4, metalness: 0.55, roughness: 0.35 }), 0, 0.44, 0, barrowI);
  rail.rotation.z = 0.05;
  barrowI.visible = false; scene.add(barrowI);
}

// ---------- SET J: house cutaway interior (S16, S17) ----------
const setJ = new THREE.Group(); scene.add(setJ);
let locoJ, coachJ, panJ;
{
  const floorM = new THREE.MeshStandardMaterial({ map: noiseTex('#a87c4e', ['#8a6238', '#c49a64', '#77522c'], 3000, 512, 8), roughness: 0.9 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(15, 7), floorM);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -1); fl.receiveShadow = true; setJ.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xe9ddc0, roughness: 0.9 });
  box(15, 4.6, 0.15, wallM, 0, 2.3, -4.2, setJ); // back wall
  // centre passage walls (the arch interior, brick)
  box(0.15, 3.4, 3.4, brickMat, -1.05, 1.7, -2.4, setJ);
  box(0.15, 3.4, 3.4, brickMat, 1.65, 1.7, -2.4, setJ);
  box(2.85, 1.2, 3.4, brickMat, 0.3, 4.0, -2.4, setJ);
  const trk = buildTrackX(13); trk.rotation.y = Math.PI / 2; trk.position.set(0.3, 0, -1); setJ.add(trk);
  // KITCHEN (left): counter + stove + shelves of plates
  const counterM = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xa8845c, roughness: 0.85 }); // V3 grain
  box(3.4, 0.95, 0.8, counterM, -3.6, 0.48, -3.6, setJ);
  const stoveM = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.6, metalness: 0.3 });
  box(0.9, 0.85, 0.7, stoveM, -4.6, 0.43, -3.55, setJ);
  panJ = new THREE.Group(); panJ.position.set(-4.6, 0.9, -3.55); setJ.add(panJ);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.06, 16), stoveM);
  pan.castShadow = true; panJ.add(pan);
  box(0.3, 0.03, 0.05, stoveM, 0.32, 0.02, 0, panJ);
  const shelfM = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 }); // V3 grain
  for (const sy of [2.2, 2.9]) {
    box(2.6, 0.06, 0.4, shelfM, -3.7, sy, -3.95, setJ);
    for (let i = 0; i < 5; i++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 14), porcMat);
      plate.rotation.x = Math.PI / 2 - 0.25; plate.position.set(-4.75 + i * 0.52, sy + 0.15, -3.95); setJ.add(plate);
    }
  }
  const kettle = buildTeapot(); kettle.position.set(-2.9, 1.0, -3.6); kettle.scale.setScalar(0.8); setJ.add(kettle);
  // LIVING ROOM (right): armchair, fireplace, lamp, picture
  const chairM = new THREE.MeshStandardMaterial({ color: 0x8a3d34, roughness: 0.95 });
  box(0.95, 0.55, 0.85, chairM, 3.9, 0.28, -3.5, setJ);
  box(0.95, 0.95, 0.22, chairM, 3.9, 0.85, -3.85, setJ);
  box(0.2, 0.5, 0.8, chairM, 3.36, 0.6, -3.5, setJ); box(0.2, 0.5, 0.8, chairM, 4.44, 0.6, -3.5, setJ);
  box(1.1, 1.25, 0.35, brickMat, 5.9, 0.62, -3.9, setJ); // fireplace
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xff8a30, emissive: 0xff6a00, emissiveIntensity: 1.4 }));
  fire.position.set(5.9, 0.42, -3.71); setJ.add(fire); setJ.userData.fire = fire;
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.9, 8), stoveM);
  lampBase.position.set(2.6, 0.45, -3.2); setJ.add(lampBase);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 10, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf2d492, emissive: 0xcf9a3a, emissiveIntensity: 0.5, side: THREE.DoubleSide }));
  shade.position.set(2.6, 1.05, -3.2); setJ.add(shade);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.65),
    new THREE.MeshStandardMaterial({ map: noiseTex('#7fae56', ['#5d8a38', '#a8cc77'], 900, 256, 4), roughness: 0.9 }));
  pic.position.set(4.1, 2.6, -4.1); setJ.add(pic);
  box(0.98, 0.73, 0.04, counterM, 4.1, 2.6, -4.13, setJ);
  // roof beams across the top
  for (const bx of [-5, -2.5, 0, 2.5, 5]) box(0.18, 0.22, 6.4, counterM, bx, 4.55, -1.2, setJ);
  locoJ = makeLoco(); locoJ.rotation.y = Math.PI / 2; setJ.add(locoJ);
  coachJ = makeCoachSide(); coachJ.rotation.y = Math.PI / 2; setJ.add(coachJ);
}
const steamJ = makeSteam(6, 5, 28, 0.2, 0.85, [0.008, 0.03, 0]); setJ.add(steamJ.group);
const panSteamJ = makeSteam(3, 11, 34, 0.05, 0.16, [0.004, 0.016, 0]); setJ.add(panSteamJ.group);

// ---------- SET K: coach interior (S18) ----------
const setK = new THREE.Group(); scene.add(setK);
{
  const woodM = new THREE.MeshStandardMaterial({ map: noiseTex('#8a6238', ['#77522c', '#a87c4e'], 2600, 512, 8), roughness: 0.9 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 16), woodM);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -4); fl.receiveShadow = true; setK.add(fl);
  const wallKM = new THREE.MeshStandardMaterial({ color: 0x6e5138, roughness: 0.9 });
  box(0.12, 2.6, 16, wallKM, -2.25, 1.3, -4, setK);
  box(0.12, 2.6, 16, wallKM, 2.25, 1.3, -4, setK);
  const ceil = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 16, 12, 1, true, Math.PI * 0.15, Math.PI * 0.7),
    new THREE.MeshStandardMaterial({ color: 0xe9ddc0, roughness: 0.9, side: THREE.DoubleSide }));
  ceil.rotation.z = Math.PI / 2; ceil.rotation.y = Math.PI / 2; ceil.position.set(0, 1.15, -4); setK.add(ceil);
  // windows down the left wall (bright countryside planes)
  for (let i = 0; i < 4; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.95),
      new THREE.MeshStandardMaterial({ map: noiseTex('#a8cc77', ['#7fae56', '#dcebf2'], 500, 256, 6), roughness: 0.6 }));
    win.position.set(-2.18, 1.55, -0.5 - i * 3.1); win.rotation.y = Math.PI / 2; setK.add(win);
    box(0.06, 1.1, 1.26, wallKM, -2.2, 1.55, -0.5 - i * 3.1, setK);
  }
  // bench rows (backs + seats) both sides of the aisle
  const benchM = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb08a5e, roughness: 0.85 }); // V3 grain
  for (let r = 0; r < 4; r++) for (const sx of [-1.35, 1.35]) {
    box(1.25, 0.95, 0.14, benchM, sx, 0.75, -1.1 - r * 3.1, setK);
    box(1.25, 0.12, 0.62, benchM, sx, 0.5, -0.82 - r * 3.1, setK);
  }
  // hanging lamps
  for (let i = 0; i < 3; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xcf8a3a, emissiveIntensity: 0.9 }));
    lamp.position.set(0, 2.15, -1.6 - i * 3.4); setK.add(lamp);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), wallKM);
    rod.position.set(0, 2.36, -1.6 - i * 3.4); setK.add(rod);
  }
  // far end: the tea man's counter glimpsed through the end window
  const endWin = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xf2e3c2, emissive: 0x8a6a30, emissiveIntensity: 0.25 }));
  endWin.position.set(0, 1.5, -11.9); setK.add(endWin);
  box(4.6, 2.6, 0.12, wallKM, 0, 1.3, -12.05, setK).material = wallKM;
}

// ---------- SET L: serving room (S19) ----------
const setL = new THREE.Group(); scene.add(setL);
let coachL;
{
  const floorM2 = new THREE.MeshStandardMaterial({ map: noiseTex('#a87c4e', ['#8a6238', '#c49a64'], 2600, 512, 8), roughness: 0.9 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(11, 6), floorM2);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0.6, 0, 0); fl.receiveShadow = true; setL.add(fl);
  box(11, 3.6, 0.15, brickMat, 0.6, 1.8, -2.6, setL); // back wall
  // window opening (left) with the stopped coach outside
  box(1.9, 0.5, 0.2, brickMat, -1.8, 3.35, -2.6, setL);
  box(1.9, 0.9, 0.2, brickMat, -1.8, 0.45, -2.6, setL);
  box(0.18, 2, 0.2, brickMat, -2.8, 1.9, -2.6, setL);
  box(0.18, 2, 0.2, brickMat, -0.8, 1.9, -2.6, setL);
  coachL = makeCoachSide(); coachL.rotation.y = 0; coachL.position.set(-1.8, 0.1, -4.6); setL.add(coachL);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(11, 3), new THREE.MeshStandardMaterial({ color: 0x77a647, roughness: 1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0.6, -0.02, -4.4); setL.add(gnd);
  // serving hatch (right): dark opening + shelf
  const darkM = new THREE.MeshStandardMaterial({ color: 0x191009, roughness: 1 });
  box(1.5, 1.5, 0.1, darkM, 2.2, 1.85, -2.52, setL);
  box(1.7, 0.08, 0.4, woodMat2, 2.2, 1.06, -2.4, setL);
  // long counter in the foreground
  box(4.6, 0.09, 0.95, woodMat2, 0.4, 0.98, -0.7, setL);
  box(4.4, 0.9, 0.8, new THREE.MeshStandardMaterial({ color: 0x6e5138, roughness: 0.9 }), 0.4, 0.48, -0.7, setL);
  for (let i = 0; i < 3; i++) { const cp = makeCupSmall(); cp.position.set(-0.9 + i * 0.35, 1.03, -0.75); setL.add(cp); }
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xcfe4ee, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.45 }));
  jar.position.set(1.5, 1.13, -0.7); setL.add(jar);
}
const trayL = makeTray(); scene.add(trayL); trayL.visible = false;

// ---------- SET M: driver stop (S20) ----------
const setM = new THREE.Group(); scene.add(setM);
let locoM, coachM, crateM;
{
  groundInto(setM, 40, 26, 0, -4, 6, 4);
  const house = buildHouse(); house.position.set(-1.5, 0, -8.5); setM.add(house);
  const trk = buildTrackX(30); trk.position.set(0, 0, -2.6); setM.add(trk);
  tree(setM, -7.5, -6, 1.3); tree(setM, 8, -6.5, 1.2);
  cloud(setM, -4, 7.2, -17, 1.9); cloud(setM, 5, 8, -20, 2.3);
  locoM = makeLoco(); setM.add(locoM);
  coachM = makeCoachSide(); setM.add(coachM);
  crateM = box(0.55, 0.5, 0.55, woodMat2, 1.9, 0.25, -1.15, setM);
  const barrelM = makeBarrel(); barrelM.position.set(-2.9, 0, -0.9); setM.add(barrelM); // V3 dressing
  const sacksM = makeSackPile(); sacksM.position.set(3.1, 0, -0.6); setM.add(sacksM);
}
const steamM = makeSteam(7, 5, 30, 0.22, 0.95, [-0.01, 0.032, 0]); setM.add(steamM.group);
const trayM = makeTray(); scene.add(trayM); trayM.visible = false;

// ---------- SET N: window-service coach (S21, S26) ----------
const setN = new THREE.Group(); scene.add(setN);
let polesN = [], jarN;
{
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ map: noiseTex('#b89a68', ['#9c7c4c', '#d0b183'], 3200, 512, 8), roughness: 1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, 0.5); gnd.receiveShadow = true; setN.add(gnd);
  // open-window coach: lower panel + pillars + top band + roof
  const coachG = new THREE.Group(); coachG.position.set(0, 0, -2.2); setN.add(coachG);
  const blueM = new THREE.MeshPhysicalMaterial({ color: 0x2c4f9e, roughness: 0.42, envMapIntensity: 0.6, clearcoat: 0.6, clearcoatRoughness: 0.28 }); // V4: clearcoat coach paint
  const creamM2 = new THREE.MeshStandardMaterial({ color: 0xe9e2cc, roughness: 0.55 });
  box(7.6, 0.95, 1.4, blueM, 0, 0.72, 0, coachG);
  box(7.6, 0.5, 1.4, blueM, 0, 2.42, 0, coachG);
  box(7.6, 0.09, 1.4, new THREE.MeshStandardMaterial({ color: 0xf2b21e, roughness: 0.5 }), 0, 1.22, 0, coachG);
  for (const px of [-3.75, -1.28, 1.28, 3.75]) box(0.24, 0.95, 1.4, blueM, px, 1.7, 0, coachG);
  const roofN = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 7.6, 14), new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.7 }));
  roofN.rotation.z = Math.PI / 2; roofN.scale.set(1, 0.42, 1); roofN.position.y = 2.72; roofN.castShadow = true; coachG.add(roofN);
  const innerM = new THREE.MeshStandardMaterial({ color: 0x54432f, roughness: 1 });
  box(7.6, 2.2, 0.1, innerM, 0, 1.5, -0.72, coachG); // dark interior back
  const wheelMN = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.6, metalness: 0.3 });
  for (const wx of [-2.6, 2.6]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), wheelMN);
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.3, 0.4); coachG.add(w);
  }
  setN.userData.coach = coachG;
  // the house counter in the near foreground
  box(8.6, 0.09, 1.0, woodMat2, 0, 0.98, 1.55, setN);
  box(8.4, 0.92, 0.85, new THREE.MeshStandardMaterial({ color: 0x6e5138, roughness: 0.9 }), 0, 0.48, 1.55, setN);
  jarN = new THREE.Group(); jarN.position.set(1.15, 1.03, 1.5); setN.add(jarN);
  const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xd6ecf5, roughness: 0.05, transparent: true, opacity: 0.38, envMapIntensity: 1.4, clearcoat: 1 })); // V4: real glass jar
  jarGlass.position.y = 0.13; jarN.add(jarGlass);
  for (let i = 0; i < 6; i++) {
    const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10),
      new THREE.MeshStandardMaterial({ color: 0xf2b21e, metalness: 0.7, roughness: 0.3 }));
    cn.position.set((i % 3 - 1) * 0.045, 0.02 + Math.floor(i / 3) * 0.016, (i % 2) * 0.04 - 0.02); jarN.add(cn);
  }
  // three serving poles (long paddle boards from the counter to the windows)
  for (let i = 0; i < 3; i++) {
    const P = new THREE.Group();
    const pole = box(0.05, 0.03, 2.6, woodMat2, 0, 0, -1.1, P);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.02, 12), porcMat);
    plate.position.set(0, 0.03, -2.35); P.add(plate);
    const sw = new THREE.Group(); sw.position.set(0, 0.05, -2.35); P.add(sw);
    box(0.15, 0.022, 0.1, new THREE.MeshStandardMaterial({ color: 0xe8d9b0, roughness: 0.8 }), 0, 0.01, 0, sw);
    box(0.15, 0.016, 0.1, new THREE.MeshStandardMaterial({ color: 0xc2262f, roughness: 0.7 }), 0, 0.03, 0, sw);
    box(0.15, 0.022, 0.1, new THREE.MeshStandardMaterial({ color: 0xe8d9b0, roughness: 0.8 }), 0, 0.052, 0, sw);
    P.userData.food = sw;
    P.position.set(-2.5 + i * 2.5, 1.06, 1.5);
    setN.add(P); polesN.push(P);
  }
  for (let i = 0; i < 4; i++) { const cp = makeCupSmall(); cp.position.set(-2.2 + i * 0.4, 1.03, 1.45); setN.add(cp); }
}
// coins that arc from the windows into the jar (gravity parabolas)
const coinsN = [];
for (let i = 0; i < 5; i++) {
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.013, 12),
    new THREE.MeshStandardMaterial({ color: 0xf2b21e, metalness: 0.7, roughness: 0.3 }));
  cn.visible = false; scene.add(cn); coinsN.push(cn);
}

// ---------- SET O: cafe interior (S22) ----------
const setO = new THREE.Group(); scene.add(setO);
let coachO, panO;
{
  const floorM3 = new THREE.MeshStandardMaterial({ map: noiseTex('#a87c4e', ['#8a6238', '#c49a64'], 2600, 512, 8), roughness: 0.9 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), floorM3);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 0); fl.receiveShadow = true; setO.add(fl);
  const wallOM = new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.9 });
  box(12, 3.6, 0.15, wallOM, 0, 1.8, -2.6, setO);
  // three window openings with the stopped coach outside
  coachO = makeCoachSide(); coachO.position.set(0.5, 0.05, -4.9); setO.add(coachO);
  const gndO = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshStandardMaterial({ color: 0x77a647, roughness: 1 }));
  gndO.rotation.x = -Math.PI / 2; gndO.position.set(0, -0.02, -4.6); setO.add(gndO);
  for (const wx of [-3.1, 0.2, 3.5]) {
    box(0.16, 1.7, 0.2, wallOM, wx - 0.85, 1.95, -2.6, setO);
    box(0.16, 1.7, 0.2, wallOM, wx + 0.85, 1.95, -2.6, setO);
    box(1.86, 0.35, 0.2, wallOM, wx, 3.05, -2.6, setO);
    box(1.86, 0.3, 0.2, wallOM, wx, 0.95, -2.6, setO);
  }
  // shelves with jars (top-left) + mug shelf
  const shelfOM = new THREE.MeshStandardMaterial({ color: 0x8a6844, roughness: 0.9 });
  box(2.4, 0.06, 0.35, shelfOM, -3.6, 3.1, -2.35, setO);
  for (let i = 0; i < 4; i++) {
    const jr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xd8b25e, roughness: 0.4 }));
    jr.position.set(-4.5 + i * 0.55, 3.26, -2.35); setO.add(jr);
  }
  // the counter
  box(7.6, 0.09, 1.0, woodMat2, 0.2, 0.98, -0.6, setO);
  box(7.4, 0.92, 0.85, new THREE.MeshStandardMaterial({ color: 0x6e5138, roughness: 0.9 }), 0.2, 0.48, -0.6, setO);
  panO = new THREE.Group(); panO.position.set(-1.7, 1.05, -0.6); setO.add(panO);
  const pan2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.05, 14),
    new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.6, metalness: 0.3 }));
  panO.add(pan2);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.4 }));
  egg.scale.y = 0.5; egg.position.y = 0.04; panO.add(egg);
  for (let i = 0; i < 4; i++) { const cp = makeCupSmall(); cp.position.set(1.2 + i * 0.34, 1.03, -0.65); setO.add(cp); }
  const tp = buildTeapot(); tp.position.set(2.9, 1.06, -0.6); tp.scale.setScalar(0.85); setO.add(tp);
}
const panSteamO = makeSteam(3, 11, 34, 0.05, 0.15, [0.004, 0.015, 0]); setO.add(panSteamO.group);

// ---------- SET P: platform + timetable (S23, S24) ----------
const setP = new THREE.Group(); scene.add(setP);
let planksP = [], boardP;
{
  groundInto(setP, 44, 28, 0, -4, 7, 5);
  const house = buildHouse(); house.position.set(0, 0, -9); setP.add(house);
  const trk = buildTrackX(30); trk.position.set(0, 0, -3.4); setP.add(trk);
  // finished platform deck (right portion)
  const deckM = new THREE.MeshStandardMaterial({ map: noiseTex('#a87c4e', ['#8a6238', '#c49a64'], 2600, 512, 8), roughness: 0.9 });
  box(5.6, 0.22, 2.2, deckM, 2.6, 0.11, -1.6, setP);
  // the section still being built (left): loose planks that settle in S23
  for (let i = 0; i < 4; i++) {
    const pl = box(2.4, 0.07, 0.42, deckM, -2.2, 0.24, -2.35 + i * 0.5, setP);
    planksP.push(pl);
  }
  box(0.18, 0.2, 2.2, woodMat2, -3.3, 0.1, -1.6, setP);
  box(0.18, 0.2, 2.2, woodMat2, -1.1, 0.1, -1.6, setP);
  tree(setP, -7.5, -6, 1.3); tree(setP, 8.2, -6.5, 1.2);
  cloud(setP, -4, 7.4, -18, 2); cloud(setP, 5, 8.2, -21, 2.4);
  // TIMETABLE board on two posts
  const postM2 = new THREE.MeshStandardMaterial({ color: 0x2c4632, roughness: 0.8 });
  box(0.09, 2.3, 0.09, postM2, 1.35, 1.15, 0.6, setP);
  box(0.09, 2.3, 0.09, postM2, 2.65, 1.15, 0.6, setP);
  boardP = textBoard([
    { text: 'TIMETABLE', size: 44, y: 0.22 },
    { text: '—— —— ——', size: 40, y: 0.42 },
    { text: '☕ 10 min', size: 56, y: 0.64, color: '#a33b12' },
    { text: '—— —— ——', size: 40, y: 0.84 },
  ], 1.5, 1.7, '#f2ecd8', '#274d33', '#c2262f');
  boardP.position.set(2.0, 1.62, 0.62); setP.add(boardP);
  box(1.6, 0.12, 0.06, postM2, 2.0, 2.56, 0.6, setP);
  const lampP = makeLampPost(); lampP.position.set(-3.9, 0, 0.4); setP.add(lampP); // V3 dressing
  const lugP = makeLuggage(); lugP.position.set(4.3, 0.22, -1.7); setP.add(lugP);
}
const trayP = makeTray(); scene.add(trayP); trayP.visible = false;
const cupP = makeCupSmall(); scene.add(cupP); cupP.visible = false;

// ---------- SET Q: station front (S25, S28) ----------
const setQ = new THREE.Group(); scene.add(setQ);
let locoQ, ladderQ, clockQ, cartQ, paperQ;
{
  groundInto(setQ, 48, 30, 0, -4, 7, 5);
  const house = buildHouse(); house.position.set(0, 0, -8.5); setQ.add(house);
  const trk = buildTrackX(32); trk.position.set(0, 0, -3.2); setQ.add(trk);
  const deckM2 = new THREE.MeshStandardMaterial({ map: noiseTex('#a87c4e', ['#8a6238', '#c49a64'], 2600, 512, 8), roughness: 0.9 });
  box(11, 0.22, 2.3, deckM2, -0.5, 0.11, -1.5, setQ); // platform deck
  // HALT sign over the arch
  const halt = textBoard([{ text: '☕ HALT', size: 92, y: 0.68 }], 1.7, 0.55, '#f2ecd8', '#274d33');
  halt.position.set(0.3, 3.35, -8.35); setQ.add(halt);
  box(0.07, 0.8, 0.07, woodMat2, -0.4, 3.0, -8.4, setQ);
  box(0.07, 0.8, 0.07, woodMat2, 1.0, 3.0, -8.4, setQ);
  // bunting strings across the front
  const buntCols = [0xc2262f, 0xf2b21e, 0x2c4f9e, 0x3f8a63, 0xe86a8a];
  for (const [bx, by, bl] of [[-4.6, 3.6, 4.6], [0.4, 3.75, 4.6]]) {
    for (let i = 0; i < 9; i++) {
      const u = i / 8, sag = Math.sin(u * Math.PI) * 0.34;
      const tri = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3),
        new THREE.MeshStandardMaterial({ color: buntCols[i % 5], roughness: 0.8, side: THREE.DoubleSide }));
      tri.position.set(bx + u * bl, by - sag, -7.6);
      tri.rotation.z = (u - 0.5) * 0.5;
      setQ.add(tri);
    }
  }
  // ladder leaning to the arch top + the clock being hung
  ladderQ = new THREE.Group(); ladderQ.position.set(1.35, 0, -7.55); ladderQ.rotation.z = -0.16; setQ.add(ladderQ);
  const ladM = new THREE.MeshStandardMaterial({ color: 0x8a6844, roughness: 0.9 });
  box(0.06, 3.4, 0.06, ladM, -0.22, 1.7, 0, ladderQ);
  box(0.06, 3.4, 0.06, ladM, 0.22, 1.7, 0, ladderQ);
  for (let i = 0; i < 6; i++) box(0.44, 0.05, 0.05, ladM, 0, 0.4 + i * 0.52, 0, ladderQ);
  clockQ = new THREE.Group(); clockQ.position.set(0.3, 3.95, -8.3); setQ.add(clockQ);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.5, metalness: 0.4 }));
  rim.rotation.x = Math.PI / 2; clockQ.add(rim);
  const faceC = document.createElement('canvas'); faceC.width = faceC.height = 128;
  const fx = faceC.getContext('2d');
  fx.fillStyle = '#f6f2e8'; fx.beginPath(); fx.arc(64, 64, 60, 0, 7); fx.fill();
  fx.strokeStyle = '#241726'; fx.lineWidth = 5;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; fx.beginPath(); fx.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); fx.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); fx.stroke(); }
  fx.lineWidth = 7; fx.lineCap = 'round';
  fx.beginPath(); fx.moveTo(64, 64); fx.lineTo(64, 30); fx.stroke();
  fx.beginPath(); fx.moveTo(64, 64); fx.lineTo(88, 74); fx.stroke();
  const faceT = new THREE.CanvasTexture(faceC); faceT.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.27, 20), new THREE.MeshBasicMaterial({ map: faceT }));
  face.position.z = 0.04; clockQ.add(face);
  locoQ = makeLoco(); locoQ.position.set(0.35, 0, -3.2); locoQ.rotation.y = Math.PI; setQ.add(locoQ);
  tree(setQ, -7.6, -6, 1.35); tree(setQ, 8.2, -6.5, 1.2);
  cloud(setQ, -4, 7.6, -19, 2); cloud(setQ, 5, 8.4, -22, 2.5);
  // the gold cart (S28): a chest of coins on a trolley
  cartQ = new THREE.Group(); cartQ.position.set(1.6, 0.22, -0.9); cartQ.visible = false; setQ.add(cartQ);
  box(1.15, 0.5, 0.7, new THREE.MeshStandardMaterial({ color: 0x6e4520, roughness: 0.8 }), 0, 0.32, 0, cartQ);
  box(1.2, 0.09, 0.75, new THREE.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 0.8 }), 0, 0.6, 0, cartQ);
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf2b21e, metalness: 0.65, roughness: 0.3, emissive: 0x6a4a00, emissiveIntensity: 0.25 });
  for (let i = 0; i < 14; i++) {
    const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10), goldM);
    cn.position.set(-0.45 + (i % 5) * 0.22, 0.66 + Math.floor(i / 5) * 0.035, -0.2 + (i % 3) * 0.18);
    cn.rotation.set((i % 3) * 0.3, 0, (i % 4) * 0.25); cartQ.add(cn);
  }
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), goldM);
  heap.scale.set(1.2, 0.4, 0.7); heap.position.y = 0.62; cartQ.add(heap);
  for (const wx of [-0.42, 0.42]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.6 }));
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.14, 0.3); cartQ.add(w);
  }
  box(0.05, 0.05, 0.7, woodMat2, -0.72, 0.42, 0, cartQ); box(0.05, 0.05, 0.7, woodMat2, 0.72, 0.42, 0, cartQ);
  // the demolition paper (house + red X)
  const pc = document.createElement('canvas'); pc.width = 256; pc.height = 320;
  const px2 = pc.getContext('2d');
  px2.fillStyle = '#f2ecd8'; px2.fillRect(0, 0, 256, 320);
  px2.fillStyle = '#b25a41'; px2.fillRect(48, 130, 160, 110);
  px2.fillStyle = '#4a4d55'; px2.beginPath(); px2.moveTo(32, 132); px2.lineTo(128, 70); px2.lineTo(224, 132); px2.closePath(); px2.fill();
  px2.fillStyle = '#e9efdc'; px2.fillRect(104, 176, 48, 64);
  px2.strokeStyle = '#c2262f'; px2.lineWidth = 17; px2.lineCap = 'round';
  px2.beginPath(); px2.moveTo(38, 78); px2.lineTo(218, 252); px2.moveTo(218, 78); px2.lineTo(38, 252); px2.stroke();
  px2.fillStyle = '#241726'; px2.font = '900 25px Arial'; px2.textAlign = 'center'; px2.fillText('DEMOLISH', 128, 292);
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
  paperQ = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5),
    new THREE.MeshStandardMaterial({ map: pt, roughness: 0.85, side: THREE.DoubleSide }));
  paperQ.visible = false; scene.add(paperQ);
  const lugQ = makeLuggage(); lugQ.position.set(-3.6, 0.22, -1.5); setQ.add(lugQ); // V3 dressing
  const crateQ = makeCrate(0.5); crateQ.position.set(4.6, 0.22, -1.6); setQ.add(crateQ);
  const barrelQ = makeBarrel(); barrelQ.position.set(5.25, 0.22, -1.9); setQ.add(barrelQ);
  hill(setQ, -21, -30, 17, 5); hill(setQ, 20, -33, 20, 6); // V3: far hill layer
}
const steamQ = makeSteam(7, 5, 30, 0.22, 0.95, [-0.01, 0.032, 0]); setQ.add(steamQ.group);

// ---------- SET R: demolition blast landscape (S29) ----------
const setR = new THREE.Group(); scene.add(setR);
{
  groundInto(setR, 70, 44, 0, -6, 9, 6);
  hill(setR, -14, -18, 13, 4.5); hill(setR, 12, -22, 16, 5.5); hill(setR, -2, -30, 22, 6);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 40), new THREE.MeshStandardMaterial({ color: 0x86aec9, roughness: 0.28, envMapIntensity: 0.7 }));
  river.rotation.x = -Math.PI / 2; river.rotation.z = 0.25; river.position.set(9, 0.015, -6); setR.add(river);
  tree(setR, -8, -10, 1.4); tree(setR, 6, -12, 1.2); tree(setR, -16, -6, 1.5); tree(setR, 16, -8, 1.35);
  cloud(setR, -5, 8, -26, 2.4); cloud(setR, 6, 9, -30, 3);
  // the old house, tiny on the far hill (gone under the dust in S29)
  const far = new THREE.Group(); far.position.set(-11.5, 3.9, -19); far.scale.setScalar(0.7); setR.add(far);
  const fh = buildHouse(); far.add(fh);
}
const dustR = makeSteam(9, 4, 46, 0.5, 3.4, [0.012, 0.02, 0], 0xb09a7c); setR.add(dustR.group);

// ---------- SET S: the new line opening (S30, S34) ----------
const setS = new THREE.Group(); scene.add(setS);
let locoS, coachS, flashS;
{
  groundInto(setS, 48, 30, 0, -4, 7, 5);
  const trk = buildTrackX(34); trk.position.set(0, 0, -2.4); setS.add(trk);
  box(3.2, 0.04, 2.4, woodMat2, 0, 0.03, -2.4, setS); // crossing planks
  hill(setS, -18, -22, 14, 4.5); hill(setS, 17, -24, 16, 5);
  tree(setS, -8.5, -7, 1.35); tree(setS, 9, -7.5, 1.25); tree(setS, -13, -3, 1.2);
  cloud(setS, -4, 7.6, -20, 2.1); cloud(setS, 5, 8.4, -23, 2.5);
  locoS = makeLocoTinted(0x1e6b3c, 0x2a7d47); setS.add(locoS);
  coachS = makeCoachSide(); setS.add(coachS);
  // bunting strung over the track + flags on the loco
  const buntCols2 = [0xc2262f, 0xf2b21e, 0x2c4f9e, 0x3f8a63];
  for (let i = 0; i < 11; i++) {
    const u = i / 10, sag = Math.sin(u * Math.PI) * 0.4;
    const tri = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32),
      new THREE.MeshStandardMaterial({ color: buntCols2[i % 4], roughness: 0.8, side: THREE.DoubleSide }));
    tri.position.set(-3.4 + u * 6.8, 4.35 - sag, -2.4); tri.rotation.z = (u - 0.5) * 0.45; setS.add(tri);
  }
  box(0.07, 4.5, 0.07, woodMat2, -3.5, 2.25, -2.4, setS);
  box(0.07, 4.5, 0.07, woodMat2, 3.5, 2.25, -2.4, setS);
  flashS = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, color: 0xfff6d8 }));
  flashS.scale.set(1.6, 1.6, 1); flashS.position.set(1.95, 1.75, 0.8); setS.add(flashS);
  const crateS = makeCrate(0.44); crateS.position.set(-4.4, 0, 0.6); setS.add(crateS); // V3 dressing
  const barrelS = makeBarrel(); barrelS.position.set(-5.1, 0, 0.2); setS.add(barrelS);
}
const steamS = makeSteam(7, 5, 30, 0.22, 0.95, [-0.012, 0.032, 0]); setS.add(steamS.group);
// photographer's tripod camera
const tripodS = new THREE.Group();
{
  const camM = new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 0.7 });
  box(0.34, 0.26, 0.3, camM, 0, 1.28, 0, tripodS);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), camM);
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.3, -0.2); tripodS.add(lens);
  box(0.2, 0.1, 0.2, new THREE.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 0.8 }), 0, 1.46, 0, tripodS);
  for (const [lx, lz, rz] of [[-0.16, 0.1, 0.24], [0.16, 0.1, -0.24], [0, -0.18, 0]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 6), woodMat2);
    leg.position.set(lx, 0.62, lz); leg.rotation.z = rz; leg.rotation.x = lz * 0.8; tripodS.add(leg);
  }
  tripodS.position.set(1.95, 0, 0.9); tripodS.rotation.y = Math.PI + 0.35;
  tripodS.visible = false; scene.add(tripodS);
}
// a long train for the S27 aerial (rides setC's diagonal track)
const longTrainC = new THREE.Group();
{
  const l = makeLoco(); longTrainC.add(l);
  for (let i = 0; i < 3; i++) { const c = makeCoachSide(); c.position.x = 4.05 + i * 4.7; longTrainC.add(c); }
  longTrainC.visible = false;
}
// a rowboat for the S14 river (positioned over setC's river)
const boatC = new THREE.Group();
{
  const hull = box(0.9, 0.22, 0.34, new THREE.MeshStandardMaterial({ color: 0x8a4a2c, roughness: 0.85 }), 0, 0.1, 0, boatC);
  hull.rotation.z = 0.03;
  box(0.7, 0.05, 0.26, woodMat2, 0, 0.2, 0, boatC);
  boatC.visible = false; scene.add(boatC);
}

// ---------- SET SNOW: the winter beat (T22, f1203-1209) ----------
const setSnow = new THREE.Group(); scene.add(setSnow);
let snowTrain;
{
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(70, 44), new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 1 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -6); gnd.receiveShadow = true; setSnow.add(gnd);
  const trk = buildTrackX(30); trk.position.set(0, 0.02, -6); setSnow.add(trk);
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 });
  const snowM = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.9 });
  for (const [tx, tz, ts] of [[-7, -10, 1.3], [6, -12, 1.5], [-13, -5, 1.1], [12, -6, 1.2], [-3, -16, 1.6], [9, -18, 1.4]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * ts, 0.13 * ts, 0.7 * ts, 6), trunkM);
    tr.position.set(tx, 0.35 * ts, tz); setSnow.add(tr);
    for (let lv = 0; lv < 3; lv++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((0.85 - lv * 0.2) * ts, 0.8 * ts, 8), snowM);
      cone.position.set(tx, (0.8 + lv * 0.55) * ts, tz); setSnow.add(cone);
    }
  }
  hill(setSnow, -16, -24, 15, 4); hill(setSnow, 14, -26, 17, 5);
  snowTrain = makeLocoTinted(0x27313d, 0x35424f); setSnow.add(snowTrain);
  setSnow.visible = false;
  const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 256;
  const x2 = c2.getContext('2d');
  const gr2 = x2.createLinearGradient(0, 0, 0, 256);
  gr2.addColorStop(0, '#9fb4c8'); gr2.addColorStop(0.6, '#c3d2de'); gr2.addColorStop(1, '#e8edf0');
  x2.fillStyle = gr2; x2.fillRect(0, 0, 64, 256);
  snowBgTex = new THREE.CanvasTexture(c2); snowBgTex.colorSpace = THREE.SRGBColorSpace;
}

// ---------- camera-space overlays: binocular mask + end fade ----------
let binoMesh, fadeMesh;
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 912;
  const x = c.getContext('2d');
  x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, 512, 912);
  x.globalCompositeOperation = 'destination-out';
  for (const cx of [140, 372]) { x.beginPath(); x.arc(cx, 470, 165, 0, 7); x.fill(); }
  x.fillRect(140, 370, 232, 200);
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = '#c8a24a'; x.lineWidth = 10;
  x.beginPath(); x.arc(140, 470, 167, 0.79, 5.49); x.stroke();
  x.beginPath(); x.arc(372, 470, 167, 2.35, 3.93, true); x.stroke();
  // pocket watch, lower-left (drawn in the mask's opaque corner)
  x.fillStyle = '#e8c86a'; x.beginPath(); x.arc(86, 800, 52, 0, 7); x.fill();
  x.fillStyle = '#f6f2e8'; x.beginPath(); x.arc(86, 800, 42, 0, 7); x.fill();
  x.strokeStyle = '#241726'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(86, 800); x.lineTo(86, 770); x.stroke();
  x.beginPath(); x.moveTo(86, 800); x.lineTo(106, 812); x.stroke();
  x.strokeStyle = '#8a6a1e'; x.lineWidth = 7;
  x.beginPath(); x.moveTo(86, 748); x.lineTo(86, 730); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  binoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 3.16),
    new THREE.MeshBasicMaterial({ map: t, transparent: false, alphaTest: 0.5, depthTest: false }));
  binoMesh.position.set(0, 0, -2.02); binoMesh.renderOrder = 97; binoMesh.visible = false;
  camera.add(binoMesh);
  fadeMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false }));
  fadeMesh.position.set(0, 0, -2.01); fadeMesh.renderOrder = 101;
  camera.add(fadeMesh);
}

// funnel silhouette for the binocular POV + a cab occluder panel
const funnelE = (() => {
  const G = new THREE.Group();
  const fm = new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.7 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.85, 14), fm);
  tube.position.y = 0.42; G.add(tube);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.22, 14), fm);
  rim.position.y = 0.92; G.add(rim);
  G.visible = false; scene.add(G); return G;
})();
const occluderM = box(1.05, 0.85, 0.06, new THREE.MeshStandardMaterial({ color: 0x1d1f26, roughness: 0.6 }), 0, -99, 0, scene);
occluderM.visible = false;

// ---------- FULL-FILM animation (f >= 150) ----------
function hideAllFull() {
  setA.visible = setB.visible = setC.visible = false;
  setE.visible = setF.visible = setG.visible = setH.visible = setI.visible = false;
  setJ.visible = setK.visible = setL.visible = setM.visible = setN.visible = false;
  setO.visible = setP.visible = setQ.visible = setR.visible = setS.visible = false;
  man.visible = false; blobTable.visible = false; blobMan.visible = false;
  for (const p of allPersons) p.visible = false;
  malletF.visible = bagF.visible = chartF.visible = false;
  trayL.visible = trayM.visible = trayP.visible = cupP.visible = false;
  barrowI.visible = false; paperQ.visible = false; tripodS.visible = false;
  longTrainC.visible = false; boatC.visible = false; funnelE.visible = false;
  occluderM.visible = false; cartQ.visible = false;
  for (const cn of coinsN) cn.visible = false;
  binoMesh.visible = false; fadeMesh.material.opacity = 0;
  locoI.visible = false;
  if (typeof setSnow !== 'undefined') setSnow.visible = false;
  if (mainBgTex) scene.background = mainBgTex;
  setC.rotation.y = 0; setC.position.set(0, 0, 0);
  // per-shot state resets (branches set what they need AFTER this runs)
  for (const p of allPersons) p.rotation.y = 0;
  locoE.visible = true; coachE1.visible = true;
  tableE.group.visible = true; teapotE.visible = true; streamE.visible = true;
  occluderM.scale.set(1, 1, 1);
}
function updateFull(f) {
  hideAllFull();
  if (f < 168) {
    // S5: the demo's aerial arc CONTINUES (same target formula to f149,
    // then bending down toward the house front) — no camera jump at 150
    setC.visible = true;
    consistC.visible = true;
    consistC.position.x = 12.5 - (f - 130) * 0.142;
    for (let i = 0; i < puffsC.length; i++) {
      const age = (f * 1.0 + i * 7) % 30, u = age / 30;
      const s = puffsC[i];
      s.position.set(-0.85 + age * 0.055, 1.82 + age * 0.05, 0);
      const sc = 0.3 + age * 0.045; s.scale.set(sc, sc * 0.8, 1);
      s.material.opacity = 0.55 * (1 - u);
    }
    const cam = trackCam(130, f, i => {
      const k = i - 130;
      let r = 26 - k * 0.1, lat = -5.5 + k * 0.42, h = 13 - k * 0.04;
      if (k > 20) { const d = k - 20; r -= d * d * 0.008; lat -= d * 0.25; h -= d * 0.16; }
      return { des: [0.3 - 0.408 * r + 0.916 * lat, h, -6.7 + 0.913 * r + 0.401 * lat], lk: [0.2, 1.0, -7] };
    }, 0.5, 0.35);
    applyCam(f, cam);
  } else if (f < 197) {
    // S6: descend to the track axis and push THROUGH the arch as the
    // loco comes out to meet the camera
    setE.visible = true;
    tableE.group.visible = false; teapotE.visible = false; streamE.visible = false;
    const u = (f - 168) / 28, lz = -11.5 + 8.0 * Math.pow(u, 1.4);
    locoE.position.set(0.3, 0, lz);
    coachE1.position.set(0.3, 0, lz - 4.9);
    steamE.update(f, () => [0.3, 2.05, lz + 0.85]);
    const cam = trackCam(168, f, i => {
      const v = (i - 168) / 28;
      return {
        des: [-1.6 + 1.9 * ease(v), 3.2 - 1.85 * ease(v), 8.8 - 3.4 * ease(v)],
        lk: [0.3, 1.4 - 0.1 * v, -8],
      };
    }, 0.42, 0.3);
    applyCam(f, cam);
  } else if (f < 237) {
    // S7: survey field — the surveyor walks the line hammering stakes,
    // the camera TRACKS him; the official watches with his route chart
    setF.visible = true;
    const stops = [[197, -3.2], [206, -1.85], [215, -1.85], [219, -0.3], [228, -0.3], [232, 1.25], [237, 1.25]];
    let sx = -3.2, walked = 0;
    for (let s = 0; s < stops.length - 1; s++) {
      const [f0, x0] = stops[s], [f1, x1] = stops[s + 1];
      if (f >= f0 && f <= f1) { const w = seg(f, f0, f1); sx = x0 + (x1 - x0) * w; walked += Math.abs(x1 - x0) * w; }
      else if (f > f1) walked += Math.abs(x1 - x0);
    }
    const hammering = (f >= 206 && f < 215) || (f >= 219 && f < 228) || f >= 232;
    const stakeIdx = f < 219 ? 1 : (f < 232 ? 2 : 3);
    if (hammering) stakesF[stakeIdx].scale.y = 1 - 0.16 * seg(f, f < 219 ? 206 : (f < 232 ? 219 : 232), (f < 219 ? 214 : (f < 232 ? 227 : 240)));
    const wc = walkCycle(walked);
    const swing = hammering ? Math.sin((f % 9) / 9 * Math.PI) : 0;
    pSurveyor.visible = true;
    drawPerson(pSurveyor, pose(ID_SURVEYOR, {
      lean: hammering ? 6 + swing * 5 : 2, squash: 1 - (hammering ? swing * 0.03 : 0),
      stepA: wc.stepA, stepB: wc.stepB, footLA: wc.footLA, footLB: wc.footLB,
      handL: [190, 420], handR: hammering ? [352, 268 + swing * 66] : [330 + wc.swing * 14, 428],
      brow: 'stern', mouth: 'flat', lid: 0.4, look: 0.4, lookY: 0.4,
      // V4: walking head — stabilised against the bob (counter-tilt from
      // the neck) and turned a touch toward the line he is marking
      headTilt: hammering ? 0 : Math.sin(walked * 8.49) * -0.8, headTurn: hammering ? 0 : 2.5,
      blink: f % 89 === 40, gripR: hammering,
    }));
    placePerson(pSurveyor, sx, hammering ? 0 : wc.bob, -1.15, 1.02);
    if (hammering) { pSurveyor.add(malletF); malletF.visible = true; holdProp(pSurveyor, malletF, 352, 268 + swing * 66); malletF.rotation.z = -0.5 + swing * 0.9; }
    for (let i = 0; i < stakesF.length; i++) stakesF[i].userData.flag.rotation.y = Math.sin(f * 0.28 + i * 1.7) * 0.22;
    pOfficial.visible = true;
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      lean: 1, handL: [238, 372], handR: [322, 428], brow: 'stern', mouth: 'flat', lid: 0.45, look: 0.7, lookY: 0.2,
      blink: f % 103 === 61, gripL: true, headTilt: Math.sin(f * 0.07) * 0.5, headTurn: 3.5, // V4: head turned to watch the surveyor work
    }));
    placePerson(pOfficial, -2.9, 0, -2.5, 1.0);
    pOfficial.add(chartF); chartF.visible = true; holdProp(pOfficial, chartF, 238, 372); chartF.rotation.x = -0.15;
    pTea.visible = true;
    drawPerson(pTea, pose(ID_TEA, {
      lean: 2, handL: [298, 356], handR: [214, 356], brow: 'stern', mouth: 'flat', lid: 0.5, look: -0.5,
      blink: f % 97 === 20,
    }));
    placePerson(pTea, 3.7, 0, -6.6, 0.82);
    const cam = trackCam(197, f, () => ({ des: [sx + 0.5, 1.55, 3.65], lk: [sx + 0.1, 1.0, -1.5] }), 0.36, 0.26); // V4: slight pull-back — walker + official keep their margins
    applyCam(f, cam);
  } else if (f < 288) {
    // S8: the refusal — a money bag offered, arms folded, head shaken
    setF.visible = true;
    pOfficial.visible = true; pTea.visible = true;
    const offer = seg(f, 240, 248);
    const tk8 = talkAt(f, 3); // V3: the official TALKS his offer — whole body
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      lean: 2 + offer * 2 + (f < 268 ? tk8.leanW : 0),
      handL: f < 268 ? [200 + tk8.gestL, 424 + Math.abs(tk8.gestL) * 0.6] : [200, 430],
      handR: [318 + offer * 26, 386 - offer * 8],
      brow: f < 268 ? 'relaxed' : 'stern', mouth: f < 268 ? tk8.mouth : 'frown', lid: 0.4, look: 0.75, lookY: 0.15,
      blink: f % 103 === 30, gripR: true, headTilt: f < 268 ? tk8.headTilt + tk8.nod : 0, headTurn: 4.5, // V4: turned to the man he is pitching + nodding through the pitch
    }));
    placePerson(pOfficial, -1.2, 0, -1.5, 1.02); pOfficial.rotation.y = 0.32;
    pOfficial.add(bagF); bagF.visible = true; holdProp(pOfficial, bagF, 318 + offer * 26, 386 - offer * 8);
    bagF.position.y -= 0.16; bagF.rotation.z = 0.1 + Math.sin(f * 0.22) * 0.045; // V3: carried weight sways with a lag
    const fold = seg(f, 246, 254);
    const shake = (f >= 254 && f < 278) ? Math.sin((f - 254) * 0.55) * 3.2 : 0;
    drawPerson(pTea, pose(ID_TEA, {
      lean: 2, handL: [192 + fold * 106, 428 - fold * 72], handR: [330 - fold * 116, 428 - fold * 72],
      brow: 'proud', mouth: 'flat', lid: 0.52, look: f < 254 ? 0.2 + Math.sin(f * 0.05) * 0.07 : 0.85, lookY: 0.1,
      headTilt: shake, headTurn: -4, blink: f % 97 === 55, // V4: head turned to the official throughout the refusal
    }));
    placePerson(pTea, 0.85, 0, -1.35, 1.02); pTea.rotation.y = -0.3;
    const cam = trackCam(237, f, i => ({ des: [-0.15, 1.6, 5.6 - (i - 237) * 0.008], lk: [-0.15, 1.05, -1.4] }), 0.34, 0.24);
    applyCam(f, cam);
  } else if (f < 385) {
    // S9: construction time-lapse — walls rise, trusses drop, roof lands
    setG.visible = true;
    const k = f - 288;
    const rise = seg(k, 6, 34);
    buildG.halfL.scale.y = Math.max(0.001, rise); buildG.halfR.scale.y = Math.max(0.001, rise);
    buildG.lintel.scale.y = Math.max(0.001, seg(k, 30, 40));
    buildG.truss.visible = k >= 44;
    buildG.truss.position.y = 2.3 * (1 - seg(k, 44, 58));
    buildG.scaf.visible = k >= 4 && k < 74;
    buildG.centreStake.visible = k < 8;
    if (k >= 72) {
      buildG.done.visible = true;
      buildG.halfL.visible = buildG.halfR.visible = buildG.lintel.visible = false;
      buildG.truss.visible = false;
      const pop = 0.97 + 0.03 * seg(k, 72, 79);
      buildG.done.scale.setScalar(pop);
    } else {
      buildG.done.visible = false;
      buildG.halfL.visible = buildG.halfR.visible = buildG.lintel.visible = true;
    }
    pTea.visible = true;
    drawPerson(pTea, pose(ID_TEA, {
      lean: 2, handL: [298, 356], handR: [214, 356], brow: 'proud', mouth: 'smile', lid: 0.4, look: 0.5, lookY: -0.2,
      blink: f % 97 === 12,
    }));
    placePerson(pTea, -1.7, 0, -1.6, 0.88);
    pSurveyor.visible = true;
    drawPerson(pSurveyor, pose(ID_SURVEYOR, {
      lean: 3, handL: [190, 425], handR: [335, 420], brow: 'relaxed', mouth: 'grin', lid: 0.35, look: 0.5, lookY: -0.3,
      blink: f % 89 === 44,
    }));
    placePerson(pSurveyor, 1.7, 0, -2.0, 0.88);
    if (k >= 16 && k < 66) { // a worker up on the scaffold, hammering
      pWorker1.visible = true;
      const sw2 = Math.sin((f % 11) / 11 * Math.PI);
      drawPerson(pWorker1, pose(ID_WORKER1, {
        lean: 5 + sw2 * 4, handL: [200, 430], handR: [348, 280 + sw2 * 60],
        brow: 'stern', mouth: 'flat', lid: 0.42, look: 0.3, lookY: 0.3, gripR: true, blink: f % 83 === 21,
      }));
      placePerson(pWorker1, 1.8, 2.64, -7.45, 0.8);
      pWorker1.add(malletF); malletF.visible = true; holdProp(pWorker1, malletF, 348, 280 + sw2 * 60); malletF.rotation.z = -0.5 + sw2 * 0.9;
    }
    const cam = trackCam(288, f, i => ({ des: [0, 2.6, 9.7 - (i - 288) * 0.008], lk: [0, 1.6, -7.6] }), 0.4, 0.28); // V4: whole build + both watchers in frame
    applyCam(f, cam);
  } else if (f < 440) {
    // S10: the cost diagram — crosses land on the beats, the circle is drawn
    setH.visible = true;
    drawDiagram(f);
    const cam = trackCam(385, f, () => ({ des: [0, 2.05, 13.6], lk: [0.1, 1.3, 0.2] }), 0.34, 0.24); // V4: the whole diagram board with margin on every side
    applyCam(f, cam);
  } else if (f < 455) {
    // S11: dolly forward THROUGH the arch toward the track gang
    setI.visible = true;
    pWorker1.visible = true; pWorker2.visible = true; barrowI.visible = true;
    const wk = walkCycle((f - 440) * 0.028);
    drawPerson(pWorker1, pose(ID_WORKER1, {
      lean: 7, stepA: wk.stepA, stepB: wk.stepB, footLA: wk.footLA, footLB: wk.footLB,
      handL: [215, 372], handR: [300, 372], brow: 'stern', mouth: 'flat', lid: 0.42, look: 0, lookY: 0.3, blink: f % 83 === 9,
    }));
    placePerson(pWorker1, 1.35, wk.bob, 3.7, 0.95);
    barrowI.position.set(0.72, 0, 3.35); barrowI.rotation.y = 0.5;
    drawPerson(pWorker2, pose(ID_WORKER2, {
      lean: 16, squash: 0.94, handL: [225, 430], handR: [290, 430], brow: 'strain', mouth: 'grit', lid: 0.4, look: 0, lookY: 0.7, blink: f % 91 === 33,
    }));
    placePerson(pWorker2, -0.75, 0, 4.3, 0.95);
    const cam = trackCam(440, f, i => ({ des: [0.3, 1.32, -8.3 + (i - 440) * 0.13], lk: [0.35, 0.95, 3.6] }), 0.3, 0.22);
    applyCam(f, cam);
  } else if (f < 480) {
    // S12: laying rails inside the arch; the tea man watches from his door
    setI.visible = true;
    pWorker1.visible = true; pWorker2.visible = true; pTea.visible = true; barrowI.visible = true;
    const sw = Math.sin((f % 10) / 10 * Math.PI);
    drawPerson(pWorker1, pose(ID_WORKER1, {
      lean: 13 + sw * 4, squash: 0.93, handL: [215, 445], handR: [345, 300 + sw * 74],
      brow: 'strain', mouth: 'grit', lid: 0.4, look: 0.1, lookY: 0.75, gripR: true, blink: f % 83 === 51,
    }));
    placePerson(pWorker1, 0.85, 0, -5.1, 0.95);
    pWorker1.add(malletF); malletF.visible = true; holdProp(pWorker1, malletF, 345, 300 + sw * 74); malletF.rotation.z = -0.6 + sw * 1.0;
    drawPerson(pWorker2, pose(ID_WORKER2, {
      lean: 15, squash: 0.92, handL: [222, 448], handR: [296, 448], brow: 'strain', mouth: 'flat', lid: 0.42, look: 0, lookY: 0.75, blink: f % 91 === 17,
    }));
    placePerson(pWorker2, 1.35, 0, -4.2, 0.95);
    barrowI.position.set(1.9, 0, -3.2); barrowI.rotation.y = -0.4;
    drawPerson(pTea, pose(ID_TEA, {
      lean: 5, handL: [298, 356], handR: [214, 356], brow: 'relaxed', mouth: 'flat', lid: 0.5, look: 0.55, lookY: 0.2, blink: f % 97 === 71,
    }));
    placePerson(pTea, -1.55, 0, -6.5, 0.95);
    const cam = trackCam(455, f, () => ({ des: [2.3, 1.5, 1.6], lk: [0.3, 0.7, -5.6] }), 0.34, 0.24);
    applyCam(f, cam);
  } else if (f < 512) {
    // S13: the gang walks the finished track toward camera; camera retreats
    setI.visible = true;
    const dist = (f - 480) * 0.052;
    const wz = -6.2 + dist;
    const wc = walkCycle(dist);
    // V3 GAITS: every build walks its own way (foot-lock in all cases)
    const drawWalker = (mesh, id, x, z, ph, gait) => {
      const w = walkCycle(dist + ph, gait.stride, gait.lift);
      mesh.visible = true;
      drawPerson(mesh, pose(id, {
        lean: 3 + (gait.sway ? w.swing * gait.sway : 0), stepA: w.stepA, stepB: w.stepB, footLA: w.footLA, footLB: w.footLB,
        handL: [190 + w.swing * 16, 430], handR: [322 - w.swing * 16, 430],
        brow: 'relaxed', mouth: 'grin', lid: 0.35, look: 0, lookY: 0.02, blink: f % 89 === 26,
        // V4: the neck stabilises the head against the gait bob and the
        // head rides a touch forward — a walker, not a gliding cut-out
        headTilt: -w.swing * 1.15, headTurn: 1.5,
      }));
      placePerson(mesh, x, w.bob * (gait.bobK || 1), z, 1.0);
    };
    drawWalker(pSurveyor, ID_SURVEYOR, 0.3, wz, 0, { stride: 0.37, lift: 0.055 });
    drawWalker(pWorker1, ID_WORKER1, -0.85, wz - 0.7, 0.19, { stride: 0.45, lift: 0.062 }); // tall: long stride
    drawWalker(pWorker2, ID_WORKER2, 1.45, wz - 0.7, 0.37, { stride: 0.29, lift: 0.038, sway: 2.6, bobK: 1.7 }); // short + stocky: waddle
    const cam = trackCam(480, f, i => ({ des: [0.3, 1.05, 6.6 + (i - 480) * 0.088], lk: [0.3, 0.95, -6.2 + (i - 480) * 0.052] }), 0.34, 0.24);
    applyCam(f, cam);
  } else if (f < 524) {
    // S14: aerial — the house by the river (setC turned around so the
    // river reads on the LEFT, as in the reference)
    setC.visible = true;
    setC.rotation.y = Math.PI; setC.position.set(0, 0, -14);
    consistC.visible = false;
    boatC.visible = true; boatC.position.set(-14.6, 0.05, -3.2); boatC.rotation.y = 0.5;
    const cam = trackCam(512, f, i => ({ des: [5.6 - (i - 512) * 0.05, 8.6, -17.6 + (i - 512) * 0.04], lk: [-0.4, 0.6, -6.5] }), 0.45, 0.3);
    applyCam(f, cam);
  } else if (f < 537) {
    // S15: the first train bursts out of the arch at the camera
    setE.visible = true;
    tableE.group.visible = false; teapotE.visible = false; streamE.visible = false;
    const u = (f - 524) / 12, lz = -11.2 + 9.6 * (u * u * 0.5 + u * 0.5);
    locoE.position.set(0.3, 0, lz);
    coachE1.position.set(0.3, 0, lz - 4.9);
    steamE.update(f, () => [0.3, 2.05, lz + 0.85]);
    const cam = trackCam(524, f, () => ({ des: [0.3, 1.35, 5.4], lk: [0.3, 1.15, -8] }), 0.3, 0.22);
    applyCam(f, cam);
  } else if (f < 570) {
    // S16: cutaway — a train passes between the kitchen and living room
    setJ.visible = true;
    const lz = -6.8 + (f - 537) * 0.30;
    locoJ.position.set(0.3, 0, lz);
    coachJ.position.set(0.3, 0, lz - 4.9);
    steamJ.update(f, () => [0.3, 2.0, lz + 0.85]);
    setJ.userData.fire.material.emissiveIntensity = 1.25 + Math.sin(f * 0.9) * 0.3;
    if (f >= 552) { // the cook appears at his stove as the camera pushes in
      pTea.visible = true;
      const stir = f * 0.35;
      drawPerson(pTea, pose(ID_TEA, {
        lean: 4, handL: [205, 415], handR: [300 + Math.cos(stir) * 13, 385 + Math.sin(stir) * 10],
        brow: 'relaxed', mouth: 'flat', lid: 0.45, look: 0.3, lookY: 0.4, blink: f % 97 === 63,
      }));
      placePerson(pTea, -3.2, 0, -2.75, 0.92);
      panSteamJ.update(f, () => [-4.6, 1.0, -3.55]);
    }
    const cam = trackCam(537, f, i => {
      const v = (i - 537) / 32;
      return { des: [0.2, 2.05, 16.6 - 1.6 * v], lk: [0.2, 1.4, -3.0] }; // V4: full cutaway width, nothing clipped
    }, 0.36, 0.26);
    applyCam(f, cam);
  } else if (f < 595) {
    // S17: tracking along the kitchen — he cooks, the train slides past,
    // a neighbour peeks in from the living room
    setJ.visible = true;
    const cz = -5.5 + (f - 570) * 0.42;
    coachJ.position.set(0.3, 0, cz);
    locoJ.position.set(0.3, 0, cz + 5.6);
    pTea.visible = true;
    const stir = f * 0.35;
    drawPerson(pTea, pose(ID_TEA, {
      lean: 4, handL: [205, 415], handR: [300 + Math.cos(stir) * 13, 385 + Math.sin(stir) * 10],
      brow: 'relaxed', mouth: f >= 584 ? 'smile' : 'flat', lid: 0.45, look: f >= 584 ? 0.6 : 0.3, lookY: 0.4, blink: f % 97 === 31,
    }));
    placePerson(pTea, -4.15, 0, -2.75, 0.92);
    panSteamJ.update(f, () => [-4.6, 1.0, -3.55]);
    pBowler.visible = true;
    drawPerson(pBowler, pose(ID_BOWLER, {
      lean: 7, handL: [200, 430], handR: [318, 430], brow: 'shock', mouth: 'o', lid: 0.15, look: -0.8, lookY: 0.1, blink: f % 101 === 47,
    }));
    placePerson(pBowler, 0.9, 0, -3.05, 0.92);
    const cam = trackCam(570, f, i => {
      const v = (i - 570) / 24;
      return { des: [-2.7 + 4.5 * v, 1.85, 4.2], lk: [-3.9 + 5.5 * seg(v, 0.35, 1), 1.15, -3.3] };
    }, 0.2, 0.16);
    applyCam(f, cam);
  } else if (f < 666) {
    // S18: inside the coach — passengers chat, the lady makes her point
    setK.visible = true;
    const seat = (mesh, id, x, z, s, over) => {
      mesh.visible = true;
      drawPerson(mesh, pose(id, Object.assign({
        squash: 0.8, spread: 20, handL: [205, 400], handR: [308, 400],
        brow: 'relaxed', mouth: 'flat', lid: 0.35, look: 0, lookY: 0.1, blink: f % 95 === 41,
      }, over)));
      placePerson(mesh, x, 0.42, z, s);
    };
    const chat = Math.sin(f * 0.22) * 1.6;
    const tkB = talkAt(f, 5), tkL = talkAt(f, 9); // V3: they actually TALK to each other
    seat(pBowler, ID_BOWLER, -0.92, -0.92, 0.98, {
      headTilt: chat * 0.5 + (f % 60 < 26 ? tkB.headTilt + tkB.nod : 0), mouth: (f % 60 < 26) ? tkB.mouth : 'flat',
      look: 0.55, lean: (f % 60 < 26 ? tkB.leanW : 0), handR: (f % 60 < 26) ? [300 + tkB.gestR, 392] : [300, 392],
      headTurn: (f % 60 < 26) ? 4.5 : 2.5, // V4: turned to the lady he is chatting with
    });
    seat(pLady, ID_LADY, 0.92, -0.92, 0.98, {
      headTilt: -chat * 0.5 + (f % 60 >= 26 ? tkL.headTilt + tkL.nod : 0), mouth: (f % 60 >= 26) ? tkL.mouth : 'grin', look: -0.55, brow: 'proud',
      lean: (f % 60 >= 26 ? tkL.leanW : 0),
      headTurn: (f % 60 >= 26) ? -4.5 : -2.5, // V4: turned back to him on her lines
      handR: f >= 630 ? [352, 318 + Math.sin(f * 0.3) * 7] : [308, 400], // she gestures her point
    });
    seat(pPass1, ID_PASS1, -1.3, -4.0, 0.94, { look: 0.4, lid: 0.42 });
    seat(pPass2, ID_PASS2, 1.3, -4.0, 0.94, { look: -0.3, mouth: 'grin', lid: 0.4 });
    seat(pWorker2, ID_WORKER2, -1.3, -7.1, 0.9, { look: 0.2, lid: 0.5 });
    const cam = trackCam(595, f, i => {
      const v = (i - 595) / 70;
      // V4: pulled back + lifted — ALL five passengers, whole window band
      // and seated bodies in frame together, nobody cropped to a head
      return { des: [0, 1.9 - 0.1 * v, 6.8 - 2.3 * v], lk: [0, 1.02, -3.4] };
    }, 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 696) {
    // S19: at his serving window with a tray of sandwiches — the idea lands
    setL.visible = true;
    pTea.visible = true;
    const tk19 = talkAt(f, 7); // V3: he talks the idea through as it lands
    drawPerson(pTea, pose(ID_TEA, {
      lean: 2 + tk19.leanW * 0.6, handL: [206, 356], handR: [308, 356],
      brow: f >= 676 ? 'proud' : 'relaxed', mouth: f >= 676 ? 'smile' : tk19.mouth,
      lid: 0.42, look: 0.35, lookY: 0.15, blink: f % 97 === 77, gripL: true, gripR: true,
      headTilt: (f >= 676 && f < 688) ? Math.sin((f - 676) / 12 * Math.PI) * 2.2 : tk19.headTilt * 0.7 + tk19.nod * 0.8, // V4: nod rides the idea pitch
    }));
    placePerson(pTea, 0.1, 0, 0.3, 1.0);
    pTea.add(trayL); trayL.visible = true; holdProp(pTea, trayL, 257, 368); trayL.rotation.x = -0.12 + Math.sin(f * 0.3) * 0.018; // carried sway
    pLady.visible = true;
    drawPerson(pLady, pose(ID_LADY, {
      squash: 0.92, handL: [210, 410], handR: [300, 410], brow: 'relaxed', mouth: 'grin', lid: 0.25, look: 0.4, blink: f % 95 === 15,
    }));
    placePerson(pLady, -1.85, 0.5, -4.35, 0.92);
    const cam = trackCam(666, f, i => {
      const v = (i - 666) / 29;
      return { des: [-0.5 + 1.1 * v, 1.85, 4.15], lk: [-0.1 + 0.4 * v, 1.2, 0.2] }; // V4: push IN — he is talking; his face carries the beat
    }, 0.36, 0.26);
    applyCam(f, cam);
  } else if (f < 750) {
    // S20: he convinces the DRIVER — the loco brakes to a stop beside him
    setM.visible = true;
    const u = Math.min(1, (f - 696) / 30), decel = 1 - Math.pow(1 - u, 3);
    const lx = -14 + 15.35 * decel;
    locoM.position.set(lx, 0, -2.6);
    coachM.position.set(lx + 4.05, 0, -2.6);
    if (u < 1) steamM.update(f, () => [lx - 0.85, 2.05, -2.6]);
    pTea.visible = true;
    const tk20 = talkAt(f, 11); // V3: the tea man talks the driver round
    drawPerson(pTea, pose(ID_TEA, {
      lean: 3 + (f < 733 ? tk20.leanW : 0), handL: [206, 356], handR: [308, 356], brow: 'proud',
      mouth: f < 733 ? tk20.mouth : 'grin', lid: 0.42, look: 0.6, lookY: -0.25, gripL: true, gripR: true,
      blink: f % 97 === 23, headTilt: (f >= 740) ? Math.sin((f - 740) / 9 * Math.PI) * 2 : (f < 733 ? tk20.headTilt + tk20.nod : 0),
      headTurn: -3, // V4: turned up to the driver on the footplate
    }));
    placePerson(pTea, 1.9, 0.5, -1.15, 1.0);
    pTea.add(trayM); trayM.visible = true; holdProp(pTea, trayM, 257, 368); trayM.rotation.x = -0.12 + Math.sin(f * 0.3) * 0.018; // carried sway
    pDriver.visible = true;
    const convinced = f >= 733;
    drawPerson(pDriver, pose(ID_DRIVER, {
      lean: 6, squash: 0.66, handL: [215, 430], handR: [305, 425],
      brow: convinced ? 'proud' : 'stern', mouth: convinced ? 'grin' : 'flat', lid: 0.38, look: -0.4, lookY: 0.35,
      blink: f % 93 === 51, headTilt: (f >= 738 && f < 749) ? Math.sin((f - 738) / 11 * Math.PI) * 3 : ((f >= 714 && f < 722) ? Math.sin((f - 714) / 8 * Math.PI) * 1.6 : 0), // V3: a listening nod mid-pitch
      headTurn: -3.5, // V4: head turned down to the man pitching him
    }));
    placePerson(pDriver, lx + 0.74, 0.95, -1.9, 0.78);
    occluderM.visible = true;
    occluderM.position.set(lx + 0.74, 0.62, -1.97);
    const cam = trackCam(696, f, i => {
      const uu = Math.min(1, (i - 696) / 30), dd = 1 - Math.pow(1 - uu, 3);
      const lxi = -14 + 15.35 * dd;
      return { des: [Math.max(-2.4, lxi * 0.55 + 1.2), 1.62, 3.35], lk: [lxi * 0.62 + 1.1, 1.15, -2.3] }; // V4: a touch closer — the pitch is a face-to-face beat
    }, 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 825) {
    // S21: selling through the windows — poles serve each window in turn,
    // passengers take the food, coins ARC into the jar (gravity)
    setN.visible = true;
    const serve = [[758, 778], [782, 802], [802, 822]];
    const pax = [[pLady, ID_LADY, -2.5], [pBowler, ID_BOWLER, 0], [pPass1, ID_PASS1, 2.5]];
    pax.forEach(([mesh, id, wx], i) => {
      const [s0, s1] = serve[i];
      const active = f >= s0 && f < s1;
      mesh.visible = true;
      drawPerson(mesh, pose(id, {
        squash: 0.9, lean: active ? 4 : 1, handL: [210, 415],
        handR: active ? [330, 330] : [305, 415],
        brow: 'relaxed', mouth: active ? 'grin' : 'flat', lid: 0.3, look: 0, lookY: 0.35, gripR: active, blink: f % 95 === 61,
      }));
      placePerson(mesh, wx, 0.55, active ? -2.18 : -2.38, 0.94);
      const pole = polesN[i];
      const ext = f < s0 ? 0 : (f < s0 + 8 ? seg(f, s0, s0 + 8) : (f < s1 - 6 ? 1 : 1 - seg(f, s1 - 6, s1)));
      pole.position.z = 1.5 - ext * 0.68;
      pole.userData.food.visible = !(f >= s0 + 9 && f < s1 + 30);
    });
    const launches = [[770, -2.5], [794, 0], [812, 2.5]];
    launches.forEach(([lf, wx], i) => {
      const cn = coinsN[i], age = f - lf;
      if (age >= 0 && age < 17) {
        const uu = age / 16;
        cn.visible = true;
        cn.position.set(wx + (1.15 - wx) * uu, 1.72 + (1.32 - 1.72) * uu + 4 * uu * (1 - uu) * 0.5, -1.35 + 2.85 * uu);
        cn.rotation.x = age * 0.7; cn.rotation.z = age * 0.4;
      }
    });
    const cam = trackCam(750, f, i => {
      const v = (i - 750) / 74;
      return { des: [-3.3 + 6.4 * v, 1.95, 3.6], lk: [-2.7 + 6.4 * v, 1.32, -2.2] }; // V4: whole window band + the served passenger's body
    }, 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 867) {
    // S22: he hires STAFF — a working cafe behind the counter
    setO.visible = true;
    const flip = (f >= 838 && f < 846) ? Math.sin((f - 838) / 8 * Math.PI) : 0;
    panO.rotation.x = -flip * 2.4;
    panSteamO.update(f, () => [-1.7, 1.16, -0.6]);
    pStaff1.visible = true;
    drawPerson(pStaff1, pose(ID_STAFF1, {
      lean: 4, handL: [205, 420], handR: [318, 356 - flip * 26], brow: 'relaxed',
      mouth: (f >= 838 && f < 846) ? 'grin' : talkAt(f, 4).mouth, headTilt: talkAt(f, 4).headTilt * 0.6 + talkAt(f, 4).nod * 0.6, // V4: nod while he chats over the counter
      lid: 0.35, look: 0.2, lookY: 0.4, blink: f % 91 === 13, gripR: true,
    }));
    placePerson(pStaff1, -1.7, 0.35, -1.22, 1.03);
    pStaff2.visible = true;
    const pour = Math.sin(f * 0.16) * 4;
    drawPerson(pStaff2, pose(ID_STAFF2, {
      lean: 3, handL: [215, 380], handR: [315, 352 + pour], brow: 'relaxed', mouth: 'grin', lid: 0.28, look: 0.1, lookY: 0.45, blink: f % 95 === 71,
    }));
    placePerson(pStaff2, 0.55, 0.35, -1.22, 1.03);
    pStaff3.visible = true;
    drawPerson(pStaff3, pose(ID_STAFF3, {
      lean: 3, handL: [200, 425], handR: [322 + Math.cos(f * 0.3) * 10, 385 + Math.sin(f * 0.3) * 8],
      brow: 'relaxed', mouth: (f % 70 < 30) ? talkAt(f, 6).mouth : 'flat', lid: 0.38, look: 0, lookY: 0.4, blink: f % 89 === 37,
    }));
    placePerson(pStaff3, 2.7, 0, -1.55, 0.97);
    // passengers waiting in the train outside the cafe windows
    const wpax = [[pPass1, ID_PASS1, -3.0], [pBowler, ID_BOWLER, 0.3], [pLady, ID_LADY, 3.6]];
    for (const [mesh, id, wx] of wpax) {
      mesh.visible = true;
      drawPerson(mesh, pose(id, { squash: 0.92, handL: [210, 415], handR: [305, 415], brow: 'relaxed', mouth: 'grin', lid: 0.3, look: 0, lookY: 0.2, blink: f % 95 === 53 }));
      placePerson(mesh, wx, 0.72, -4.02, 0.9);
    }
    const cam = trackCam(825, f, i => {
      const v = (i - 825) / 41;
      return { des: [-0.9 + 2.4 * v, 1.95, 3.8], lk: [-0.5 + 2.2 * v, 1.2, -1.6] }; // V4: all three staff + counter in frame
    }, 0.36, 0.26);
    applyCam(f, cam);
  } else if (f < 891) {
    // S23: the platform goes up; a tray of coffees comes out
    setP.visible = true;
    planksP.forEach((pl, i) => {
      const u = seg(f, 867 + i * 4, 877 + i * 4);
      pl.position.y = 0.55 + i * 0.09 - (0.31 + i * 0.09) * u;
      pl.rotation.z = (1 - u) * (i % 2 ? -0.16 : 0.13);
    });
    pWorker1.visible = true;
    const sw = Math.sin((f % 10) / 10 * Math.PI);
    drawPerson(pWorker1, pose(ID_WORKER1, {
      lean: 8 + sw * 4, handL: [205, 425], handR: [346, 296 + sw * 70], brow: 'strain', mouth: 'grit', lid: 0.4, look: 0.2, lookY: 0.5, gripR: true, blink: f % 83 === 29,
    }));
    placePerson(pWorker1, -1.55, 0.22, -1.35, 0.95);
    pWorker1.add(malletF); malletF.visible = true; holdProp(pWorker1, malletF, 346, 296 + sw * 70); malletF.rotation.z = -0.6 + sw * 1.0;
    pWorker2.visible = true;
    drawPerson(pWorker2, pose(ID_WORKER2, {
      lean: 13, squash: 0.94, handL: [222, 440], handR: [298, 440], brow: 'strain', mouth: 'flat', lid: 0.42, look: 0, lookY: 0.7, blink: f % 91 === 63,
    }));
    placePerson(pWorker2, -2.75, 0.22, -1.5, 0.95);
    pStaff2.visible = true;
    const wx2 = 3.9 - Math.max(0, f - 872) * 0.075, wdist = Math.max(0, f - 872) * 0.075;
    const wc = walkCycle(wdist, 0.27, 0.034); // V3: short careful steps under a full tray
    drawPerson(pStaff2, pose(ID_STAFF2, {
      lean: 2, stepA: wc.stepA, stepB: wc.stepB, footLA: wc.footLA, footLB: wc.footLB,
      handL: [206, 356], handR: [308, 356], brow: 'relaxed', mouth: 'grin', lid: 0.28, look: -0.3, blink: f % 95 === 81,
      gripL: true, gripR: true,
      headTilt: Math.sin(wdist * 11.6) * -0.7, headTurn: -2, // V4: neck counter-bobs under the tray; head turned to where she is walking
    }));
    placePerson(pStaff2, wx2, 0.22 + wc.bob, -0.55, 0.95);
    pStaff2.add(trayP); trayP.visible = true; holdProp(pStaff2, trayP, 257, 368); trayP.rotation.x = -0.1 + Math.sin(f * 0.26) * 0.015; // carried sway
    const cam = trackCam(867, f, () => ({ des: [0.6, 1.75, 3.4], lk: [-1.1, 0.75, -1.7] }), 0.34, 0.24);
    applyCam(f, cam);
  } else if (f < 930) {
    // S24: the official, the TIMETABLE, and a ten-minute coffee stop
    setP.visible = true;
    pOfficial.visible = true;
    const sip = (f >= 898 && f < 908) ? Math.sin((f - 898) / 10 * Math.PI) : 0;
    const point = seg(f, 910, 918) * (1 - seg(f, 924, 929));
    const tk24 = talkAt(f, 8); // V3: he presents the stop, talking
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      lean: 1 + (sip > 0 ? 0 : tk24.leanW * 0.7), handL: [256 - point * 62, 380 - point * 40], handR: [322, 372 - sip * 88],
      brow: 'proud', mouth: sip > 0 ? 'flat' : tk24.mouth, lid: 0.4, look: -0.4 + point * 0.3, lookY: 0.1 - sip * 0.2,
      headTilt: -sip * 3 + (sip > 0 ? 0 : tk24.headTilt * 0.6 + tk24.nod * 0.7), blink: f % 103 === 87, gripR: true,
      headTurn: point > 0.4 ? -6 : -1.5, // V4: he turns his whole head to the timetable as he points it out
    }));
    placePerson(pOfficial, 3.15, 0, 0.55, 1.0); pOfficial.rotation.y = -0.25;
    pOfficial.add(cupP); cupP.visible = true; holdProp(pOfficial, cupP, 322, 372 - sip * 88);
    const cam = trackCam(891, f, i => {
      const v = clamp01((i - 916) / 13);
      return { des: [2.4 + 2.2 * v, 1.62, 6.9 - 0.5 * v], lk: [2.4 + 1.6 * v, 1.3, 0.2] };
    }, 0.36, 0.26);
    applyCam(f, cam);
  } else if (f < 993) {
    // S25: the house is a STATION now — HALT sign, bunting, a clock going
    // up, a queue on the platform, the train in the arch
    setQ.visible = true;
    locoQ.position.set(0.35, 0, -8.25); locoQ.rotation.y = Math.PI / 2;
    steamQ.update(f, () => [0.35, 2.05, -7.4]);
    const queue = [[pLady, ID_LADY, -2.7], [pBowler, ID_BOWLER, -1.9], [pPass1, ID_PASS1, -1.12], [pPass2, ID_PASS2, -0.35]];
    for (const [mesh, id, qx] of queue) {
      mesh.visible = true;
      drawPerson(mesh, pose(id, {
        lean: 1, handL: [200, 428], handR: [315, 428], brow: 'relaxed', mouth: 'grin', lid: 0.32, look: 0.25, lookY: -0.1,
        blink: (f + (qx * 37 | 0)) % 95 === 41, headTilt: Math.sin(f * 0.1 + qx * 3) * 0.8,
      }));
      placePerson(mesh, qx, 0.22, -1.45, 0.92);
    }
    pWorker1.visible = true;
    if (f < 978) { // up the ladder with the clock
      const reach = seg(f, 940, 972);
      drawPerson(pWorker1, pose(ID_WORKER1, {
        lean: 4, handL: [215, 380], handR: [330, 300 - reach * 30], brow: 'stern', mouth: 'flat', lid: 0.4, look: 0.2, lookY: -0.4, blink: f % 83 === 67,
      }));
      placePerson(pWorker1, 1.66, 2.05, -7.45, 0.85);
      clockQ.position.set(1.15 - reach * 0.85, 3.3 + reach * 0.65, -8.3);
      clockQ.rotation.z = (1 - reach) * 0.2;
    } else {
      drawPerson(pWorker1, pose(ID_WORKER1, {
        lean: 2, handL: [200, 428], handR: [315, 428], brow: 'proud', mouth: 'grin', lid: 0.35, look: 0.3, blink: f % 83 === 67,
      }));
      placePerson(pWorker1, 2.3, 0.22, -6.6, 0.9);
      clockQ.position.set(0.3, 3.95, -8.3); clockQ.rotation.z = 0;
    }
    const cam = trackCam(930, f, i => ({ des: [0.2, 1.95, 5.4 - (i - 930) * 0.006], lk: [0.1, 1.35, -6.2] }), 0.38, 0.26); // V4: station front, queue and HALT sign all keep their margins
    applyCam(f, cam);
  } else if (f < 1027) {
    // S26: business booming — a passenger raises his cup
    setN.visible = true;
    for (const pole of polesN) { pole.position.z = 1.5; pole.userData.food.visible = false; }
    const drink = (f >= 1002 && f < 1022) ? Math.sin((f - 1002) / 20 * Math.PI) : 0;
    pOfficial.visible = true;
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      squash: 0.92, lean: 2, handL: [215, 415], handR: [318, 380 - drink * 92],
      brow: 'proud', mouth: 'grin', lid: 0.42, look: 0.1, lookY: 0.15 - drink * 0.25, headTilt: -drink * 3.5, gripR: true, blink: f % 103 === 19,
    }));
    placePerson(pOfficial, 0, 0.55, -2.3, 0.97);
    pOfficial.add(cupP); cupP.visible = true; holdProp(pOfficial, cupP, 318, 380 - drink * 92);
    pLady.visible = true;
    drawPerson(pLady, pose(ID_LADY, { squash: 0.92, handL: [210, 415], handR: [305, 415], brow: 'relaxed', mouth: 'grin', lid: 0.26, look: 0.3, blink: f % 95 === 47 }));
    placePerson(pLady, -0.95, 0.55, -2.35, 0.94);
    pPass1.visible = true;
    drawPerson(pPass1, pose(ID_PASS1, { squash: 0.92, handL: [210, 415], handR: [305, 415], brow: 'relaxed', mouth: 'flat', lid: 0.38, look: -0.3, blink: f % 91 === 71 }));
    placePerson(pPass1, 0.95, 0.55, -2.35, 0.94);
    const cam = trackCam(993, f, () => ({ des: [0.3, 1.78, 5.0], lk: [0.3, 1.42, -2.3] }), 0.32, 0.22); // V4: all three window passengers whole, not cropped
    applyCam(f, cam);
  } else if (f < 1065) {
    // S27: aerial — every train now stops, and every train runs late
    setC.visible = true;
    consistC.visible = true;
    consistC.position.x = 0.8;
    for (let i = 0; i < puffsC.length; i++) {
      const age = (f * 0.55 + i * 7) % 30, u = age / 30;
      const s = puffsC[i];
      s.position.set(-0.85 + age * 0.04, 1.82 + age * 0.045, 0);
      const sc = 0.3 + age * 0.04; s.scale.set(sc, sc * 0.8, 1);
      s.material.opacity = 0.5 * (1 - u);
    }
    if (!longTrainC.parent) scene.add(longTrainC);
    longTrainC.visible = true;
    longTrainC.position.set(-3.54, 0, 1.88); longTrainC.rotation.y = -1.994;
    longTrainC.children[0].visible = false; // consistC's loco leads; these are the extra coaches
    const cam = trackCam(1027, f, i => ({ des: [-8.6 + (i - 1027) * 0.03, 10.2, 10.6 - (i - 1027) * 0.02], lk: [0.5, 0.8, -6.2] }), 0.45, 0.3);
    applyCam(f, cam);
  } else if (f < 1185) {
    // S28: a fortune in gold to demolish the house — and he accepts
    setQ.visible = true;
    cartQ.visible = true;
    locoQ.position.set(0.35, 0, -8.25); locoQ.rotation.y = Math.PI / 2;
    steamQ.update(f, () => [0.35, 2.05, -7.4]);
    const stepIn = seg(f, 1146, 1158);
    const offX = 0.55 + stepIn * 0.55, teaX = 2.55 - stepIn * 0.55;
    pOfficial.visible = true; pSurveyor.visible = true; pTea.visible = true;
    const hasPaper = f < 1125;
    const tk28 = talkAt(f, 2); // V3: the official talks through the offer
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      lean: 2 + (f < 1125 ? tk28.leanW : 0), handL: f < 1125 ? [205 + tk28.gestL, 428] : [205, 428], handR: hasPaper ? [330, 372] : [338, 392],
      brow: 'stern', mouth: f < 1125 ? tk28.mouth : (f >= 1162 ? 'grin' : 'flat'), lid: 0.44, look: 0.7, lookY: 0.2, blink: f % 103 === 41,
      gripR: true, headTilt: f < 1125 ? tk28.headTilt + tk28.nod : 0, headTurn: 4, // V4: turned to the tea man for the whole negotiation
    }));
    placePerson(pOfficial, offX, 0.22, -0.75, 1.0); pOfficial.rotation.y = 0.3;
    drawPerson(pSurveyor, pose(ID_SURVEYOR, {
      lean: 3, handL: [195, 425], handR: [320, 425], brow: 'stern', mouth: 'flat', lid: 0.42, look: 0.6 + Math.sin(f * 0.04) * 0.1, blink: f % 89 === 23,
    }));
    placePerson(pSurveyor, -0.35, 0.22, -1.35, 0.98); pSurveyor.rotation.y = 0.35;
    const shake = (f >= 1160 && f < 1178);
    drawPerson(pTea, pose(ID_TEA, {
      lean: 2, handL: [200, 428],
      handR: hasPaper ? [310, 428] : (shake ? [338, 392] : [322, 380]),
      brow: f >= 1178 ? 'proud' : 'relaxed', mouth: f >= 1178 ? 'smile' : (f >= 1125 ? 'flat' : 'grin'),
      lid: 0.46, look: hasPaper ? -0.5 : 0.1, lookY: (f >= 1125 && f < 1160) ? 0.55 : 0.1,
      headTilt: (f >= 1125 && f < 1160) ? 5 : 0, headTurn: -4, blink: f % 97 === 91, gripR: f >= 1125, // V4: head held turned to the official
    }));
    placePerson(pTea, teaX, 0.22, -0.75, 1.0); pTea.rotation.y = -0.3;
    paperQ.visible = true;
    if (hasPaper) { pOfficial.add(paperQ); holdProp(pOfficial, paperQ, 330, 372); }
    else { pTea.add(paperQ); holdProp(pTea, paperQ, 322, 380); }
    paperQ.rotation.x = -0.2;
    const cam = trackCam(1065, f, i => ({ des: [1.5, 1.75, 5.45 - (i - 1065) * 0.005], lk: [1.35, 1.0, -0.9] }), 0.38, 0.26); // V4: closer — the offer is talked, faces carry it
    applyCam(f, cam);
  } else if (f < 1203) {
    // S29: months later — the old house VISIBLE on the far hill explodes
    setR.visible = true;
    dustR.group.scale.setScalar(2.8);
    if (f >= 1188) dustR.update(f - 1188, () => [-11.5, 5.4, -19]);
    const cam = trackCam(1185, f, () => ({ des: [-5.5, 4.2, 6.0], lk: [-11.5, 3.8, -19] }), 0.4, 0.28);
    applyCam(f, cam);
  } else if (f < 1210) {
    // S29b SNOW (reference T22): a winter beat — snow field, a train passes
    setSnow.visible = true;
    if (snowBgTex) scene.background = snowBgTex;
    snowTrain.position.set(-6 + (f - 1203) * 1.8, 0, -6);
    snowTrain.rotation.y = Math.PI / 2;
    const cam = trackCam(1203, f, () => ({ des: [0, 2.2, 7.5], lk: [0, 1.2, -8] }), 0.3, 0.22);
    applyCam(f, cam);
  } else if (f < 1268) {
    // S30: the first journey down the NEW line — flags, bunting, a photo
    setS.visible = true;
    tripodS.visible = true;
    const u = (f - 1210) / 57, lx = 3.6 - 6.4 * (u * 0.85 + 0.15 * u * u);
    locoS.position.set(lx, 0, -2.4);
    coachS.position.set(lx + 4.45, 0, -2.4);
    steamS.update(f, () => [lx - 0.85, 2.05, -2.4]);
    flashS.material.opacity = (f >= 1238 && f < 1241) ? 0.95 : Math.max(0, 0.8 - (f - 1241) * 0.2) * (f >= 1241 ? 1 : 0);
    pPhoto.visible = true;
    drawPerson(pPhoto, pose(ID_PHOTO, {
      lean: 8, handL: [225, 395], handR: [300, 380], brow: 'stern', mouth: 'flat', lid: 0.4, look: -0.5, lookY: 0.1, gripL: true, gripR: true, blink: f % 93 === 57,
    }));
    placePerson(pPhoto, 2.5, 0, 0.95, 0.95); pPhoto.rotation.y = -0.5;
    const wave = (mesh, id, x, z, s, ph) => {
      mesh.visible = true;
      drawPerson(mesh, pose(id, {
        lean: 1, handL: [195, 428], handR: [345, 268 + Math.sin(f * 0.32 + ph) * 16],
        brow: 'proud', mouth: 'grin', lid: 0.28, look: -0.2, blink: (f + ph * 10 | 0) % 95 === 31,
      }));
      placePerson(mesh, x, 0, z, s);
    };
    wave(pLady, ID_LADY, -3.5, 0.7, 0.92, 0);
    wave(pPass1, ID_PASS1, -2.55, 0.9, 0.9, 1.6);
    wave(pPass2, ID_PASS2, 4.35, 0.75, 0.9, 3.1);
    wave(pBowler, ID_BOWLER, 5.2, 0.5, 0.92, 4.4);
    const cam = trackCam(1210, f, i => {
      const uu = (i - 1210) / 57, lxi = 3.6 - 6.4 * (uu * 0.85 + 0.15 * uu * uu);
      return { des: [lxi * 0.55 + 0.6, 1.9, 7.5], lk: [lxi, 1.2, -2.2] }; // V4: crowd + loco + photographer all with margin
    }, 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 1332) {
    // S31: through the official's BINOCULARS — another house on the tracks
    setE.visible = true;
    tableE.group.visible = false; teapotE.visible = false; streamE.visible = false;
    locoE.visible = false; coachE1.visible = false;
    binoMesh.visible = true;
    funnelE.visible = true; funnelE.position.set(0.3, 0, 1.15);
    const cam = trackCam(1268, f, i => ({ des: [0.3, 1.5, 3.6 - (i - 1268) * 0.012], lk: [0.3, 1.35, -9] }), 0.36, 0.26);
    applyCam(f, cam);
  } else if (f < 1356) {
    // S32: the official's face — spiral eyes, hands to his cheeks
    setS.visible = true;
    locoS.position.set(-6.5, 0, -2.4); coachS.position.set(-2, 0, -2.4);
    occluderM.visible = true;
    occluderM.scale.set(7.5, 6.5, 1); occluderM.position.set(0.5, 1.6, 0.1);
    pOfficial.visible = true;
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      spiral: true, handL: [212, 246], handR: [300, 246], brow: 'shock', mouth: 'o', lid: 0,
      look: 0, lookY: 0, blink: false, headTilt: Math.sin(f * 0.5) * 0.7,
    }));
    placePerson(pOfficial, 0.5, -1.41, 0.85, 2.15);
    const cam = trackCam(1332, f, () => ({ des: [0.5, 1.32, 3.6], lk: [0.5, 1.25, 0.8] }), 0.3, 0.22);
    applyCam(f, cam);
  } else if (f < 1414) {
    // S33: tea again — a new house, the same man, a train coming through
    setE.visible = true;
    tableE.group.visible = true; teapotE.visible = true; streamE.visible = true;
    pTea.visible = true;
    pourTeaE(f, 0);
    const lz = -13.5 + (f - 1356) * 0.055;
    locoE.position.set(0.3, 0, lz);
    coachE1.position.set(0.3, 0, lz - 4.9);
    steamE.update(f, () => [0.3, 2.05, lz + 0.85]);
    const cam = trackCam(1356, f, i => ({ des: [-0.55, 1.95, 5.9 - (i - 1356) * 0.008], lk: [-0.35, 1.25, -3.2] }), 0.38, 0.26);
    applyCam(f, cam);
  } else if (f < 1446) {
    // S34: the official leans from the cab, shouting — too late
    setS.visible = true;
    locoS.position.set(-1.2, 0, -2.4);
    coachS.position.set(3.25, 0, -2.4);
    steamS.update(f, () => [-2.05, 2.05, -2.4]);
    pOfficial.visible = true;
    drawPerson(pOfficial, pose(ID_OFFICIAL, {
      lean: 9, squash: 0.7, handL: [220, 430], handR: [332 + Math.sin(f * 0.6) * 7, 268],
      brow: 'stern', mouth: 'o', lid: 0.12, look: -0.5, lookY: 0.2, blink: false, gripR: true,
    }));
    placePerson(pOfficial, -0.46, 0.58, -1.45, 0.85);
    occluderM.visible = true;
    occluderM.position.set(-0.46, 0.6, -1.54);
    const cam = trackCam(1414, f, () => ({ des: [-0.15, 1.72, 1.7], lk: [-0.45, 1.2, -2.3] }), 0.32, 0.22);
    applyCam(f, cam);
  } else {
    // S35: the last piece of land — tea in the foreground, the train
    // comes through his house, and the light goes down
    setE.visible = true;
    tableE.group.visible = true; teapotE.visible = true; streamE.visible = true;
    pTea.visible = true;
    pourTeaE(f, 0);
    const u = (f - 1446) / 66, lz = -12.5 + 10.3 * (u * 0.6 + 0.4 * u * u);
    locoE.position.set(0.3, 0, lz);
    coachE1.position.set(0.3, 0, lz - 4.9);
    steamE.update(f, () => [0.3, 2.05, lz + 0.85]);
    fadeMesh.material.opacity = seg(f, 1484, 1512) * 0.94;
    const cam = trackCam(1446, f, () => ({ des: [0.7, 2.2, 8.9], lk: [-0.1, 1.2, -4.2] }), 0.38, 0.26); // V4: the final composition breathes — house, track and man all whole
    applyCam(f, cam);
  }
  drawCaption(f);
  grainMesh.material = grainMats[f % 4];
}

// ---------- animation (pure function of frame) ----------
function hideFullOnly() {
  // V2 FIX (black opening): the full-film sets/persons/props are created
  // visible=true at the origin — the same space as the demo's tea set.
  // V1 only hid them inside updateFull(), so on frames 0-149 they sat on
  // top of the tea scene and the S1/S2 camera was INSIDE their walls
  // (near-black dark-brown frames, captions only). Hide them here too.
  setE.visible = setF.visible = setG.visible = setH.visible = setI.visible = false;
  setJ.visible = setK.visible = setL.visible = setM.visible = setN.visible = false;
  setO.visible = setP.visible = setQ.visible = setR.visible = setS.visible = false;
  setSnow.visible = false;
  for (const p of allPersons) p.visible = false;
  malletF.visible = bagF.visible = chartF.visible = false;
  trayL.visible = trayM.visible = trayP.visible = cupP.visible = false;
  barrowI.visible = false; paperQ.visible = false; tripodS.visible = false;
  longTrainC.visible = false; boatC.visible = false; funnelE.visible = false;
  occluderM.visible = false; cartQ.visible = false;
  for (const cn of coinsN) cn.visible = false;
  binoMesh.visible = false; fadeMesh.material.opacity = 0;
  locoI.visible = false; locoE.visible = false; coachE1.visible = false;
  if (mainBgTex) scene.background = mainBgTex;
  setC.rotation.y = 0; setC.position.set(0, 0, 0);
}
function update(f) {
  if (f >= 150) { updateFull(f); return; } // FULL FILM: frames 0-149 run the demo path below
  hideFullOnly();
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
window.renderFrame = f => { CURF = Math.max(0, Math.min(TOTAL - 1, f | 0)); update(CURF); renderer.render(scene, camera); };
window.renderFrame(0);
window.ready = true;
