// BURNING MIRRORS staging — 19 shots, one per script line, timed to the REAL N1
// voice stem (77.858 s) through the whole-film speed graph in timeline.ts.
// Staging runs on the OLD (warped) clock: word beats use wl() = the word's local
// OLD frame, so the hook freeze, the smoke DEAD-STOP plateau and the flame burst
// land exactly on the spoken words.
// Cast (kit library): magee = Archimedes (elder inventor look — white hair,
// glasses, mustache; his signature is the calm), banker = the Roman admiral,
// mechanic = Greek wall-keeper / claw crank, youngman + woman = citizen carriers
// (U2 grips), man/kid/shopper = citizens, rancher/shopper2/oldman/preacher =
// Roman sailors and marines. Topic-built world in world.tsx: harbour wall (top
// y=4.4 — wall/ship people are inCar, the FLOOR-gate exemption for standing on
// a structure), five galleys, the yard. The MIRROR ARRAY is the hero build:
// five bronze discs mounted one by one by createAssembly (slide/snap) plus the
// central aiming PIN screwed home (U3 pinch) — snapFrames() are the SFX clicks.
import {TOTAL, shotAt, T, S, cl, sm01, warp, SHOT_REAL, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {createGrip} from '../../engine/chars/grip';
import {createAssembly, type PartState} from '../../engine/chars/assembly';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {ShipP} from './world';
import {OFF} from './world';
import type {FxEv} from './fx';
export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things;
  clock: number; nStoryCars: number; fx: FxEv[];
  ships: ShipP[]; parts: PartState[]; ghostRow: boolean; fixedDiscs: boolean;
  discTilt: number; beamK: number; claw: number;
  benchDisc: number | null; frameBuilt: boolean;
  carryDisc: {p: V3; ry: number} | null; carryShield: {p: V3; ry: number} | null;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (x: number, a: number, b: number) => sm01(cl((x - a) / Math.max(1, b - a)));
const wl = (shot: string, word: string, n = 1) => Math.round((warp(T(shot, word, n)) - warp(SHOT_REAL[shot])) * 30);
const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const track = (keys: Key[], lf: number) => {
  const [x, z] = pathAt(keys, lf);
  let d = 0, px = keys[0][1], pz = keys[0][2];
  const end = Math.min(lf, keys[keys.length - 1][0]);
  for (let g = keys[0][0] + 1; g <= end; g++) { const q = pathAt(keys, g); d += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; }
  return {p: [x, keys[0][3] ?? 0, z] as V3, dist: d};
};

// ---------- world constants (local coords) ----------
const WALL_Y = 4.4;
const ROW_Z = -6.2, ROW_Y = 5.5;
const DISC_X = [-1.7, -0.85, 0, 0.85, 1.7];            // the five assembled discs
const FIXED_X = [-2.55, 2.55];                          // end discs, mounted off-screen
const ARCH_STANCE_Z = -5.45;
const CRATE: V3 = [3.3, 4.78, -5.5];
const SAIL_PT: V3 = [0.5, 2.3, -17];                    // nearest ship's sail centre
const SHIP_HOME: {x: number; z: number; ry: number}[] = [
  {x: 0, z: -17, ry: 0}, {x: -11, z: -24, ry: 0.14}, {x: 10, z: -25, ry: -0.12},
  {x: -5, z: -33, ry: 0.06}, {x: 6, z: -34, ry: -0.05},
];
const DECK = 0.96;
const onShip = (s: ShipP, lx: number, lz: number): V3 => {
  const c = Math.cos(s.ry), sn = Math.sin(s.ry);
  return [s.p[0] + lx * c + lz * sn, DECK, s.p[2] - lx * sn + lz * c];
};

// ---------- U3 ASSEMBLY: the mirror row (discs slide/snap home; the aiming pin screws) ----------
export const ASM = createAssembly([
  ...DISC_X.map((x, i) => ({
    id: `disc${i + 1}`,
    from: {p: [CRATE[0] - (i % 2) * 0.12, CRATE[1], CRATE[2] + (i - 2) * 0.1] as V3, ry: 0.3},
    target: {p: [x, ROW_Y, ROW_Z] as V3, ry: 0},
    fix: (i % 2 ? 'snap' : 'slide') as 'slide' | 'snap',
    grip: {o: [0, 0, 0] as V3}, moveDur: 6,
  })),
  {id: 'pin', from: {p: [CRATE[0] + 0.15, CRATE[1] + 0.05, CRATE[2] - 0.15] as V3, ry: 0},
   target: {p: [0, 4.78, -6.05] as V3, ry: 0}, fix: 'screw' as const, grip: {o: [0, 0.04, 0] as V3},
   moveDur: 6, screw: {turns: 3, pitch: 0.01, looseTilt: 0.22, driveDur: 26}},
], {startF: S('array') + 2, gap: 1});
const ASM_SCHED = ASM.schedule();
const partX = (id: string) => id === 'pin' ? 0 : DISC_X[Number(id.slice(4)) - 1];
/** Archimedes' walk along the row, choreographed off the assembly schedule */
const archKeys = (): Key[] => {
  const ks: Key[] = [[S('array'), 3.0, ARCH_STANCE_Z]];
  for (const sc of ASM_SCHED) {
    ks.push([sc.fixF - 4, partX(sc.partId) + 0.1, ARCH_STANCE_Z]);
    ks.push([sc.seatF + 5, partX(sc.partId) + 0.1, ARCH_STANCE_Z]);
  }
  ks.push([S('squinted') + 30, 0.6, ARCH_STANCE_Z]);
  return ks.filter((k, i) => i === 0 || k[0] > ks[i - 1][0]);
};
const ARCH_KEYS = archKeys();

// ---------- U2 GRIPS: the citizens carry a disc and a polished shield across the yard ----------
const ORD = S('ordered');
export const DISCG = createGrip({id: 'yarddisc', grip: {o: [0, 0, 0]}, rest: {p: [-3.55, 0.38, 3.75], ry: 0.4},
  reachF: ORD + 6, reachDur: 10, graspDur: 6, liftDur: 8, carryOff: [0.05, 0.55, 0.3],
  placeAt: ORD + 118, placeP: [2.95, 0.38, 0.9], placeRy: 0.2, placeDur: 10});
export const SHIELDG = createGrip({id: 'yardshield', grip: {o: [0, 0, 0]}, rest: {p: [-2.95, 0.36, 4.35], ry: -0.3},
  reachF: ORD + 20, reachDur: 10, graspDur: 6, liftDur: 8, carryOff: [0.05, 0.55, 0.3],
  placeAt: ORD + 126, placeP: [3.6, 0.36, 2.1], placeRy: 0, placeDur: 10});
export const GRIP_CHECKS = [{grip: DISCG, who: 'youngman', hand: 'R' as const},
                            {grip: SHIELDG, who: 'woman', hand: 'R' as const}];

const shipsAt = (mode: string, lf: number, len: number, s: {name: string}): ShipP[] => {
  const u = sm01(cl(lf / Math.max(1, len - 1)));
  const mk = (i: number, o: Partial<ShipP> = {}): ShipP => {
    const h = SHIP_HOME[i];
    let z = h.z, ry = h.ry;
    if (mode === 'arrive') z = h.z - 13 * (1 - u);
    if (mode === 'retreat') { const v = sm01(cl(lf / (len * 0.95))); z = h.z - 36 * v; ry = h.ry + Math.PI * sm01(cl(lf / (len * 0.5))); }
    if (mode === 'mid') { z = h.z - 36 * 0.55; ry = h.ry + Math.PI; }
    if (mode === 'far') { z = h.z - 36; ry = h.ry + Math.PI; }
    return {p: [h.x, 0, z], ry, ...o};
  };
  switch (s.name) {
    case 'hook': return [mk(0, {smoke: 0.75, flame: 0.3}), mk(1), mk(2), mk(3), mk(4)];
    case 'fleet': return [mk(0, {row: 0.9}), mk(1, {row: 0.9}), mk(2, {row: 0.9}), mk(3, {row: 0.8}), mk(4, {row: 0.8})];
    case 'smoke': return [mk(0, {smoke: 0.15 + 0.4 * ramp(lf, wl('smoke', 'sail'), len)}), mk(1), mk(2), mk(3), mk(4)];
    case 'flame': { const fA = wl('flame', 'flame'); return [mk(0, {smoke: 0.85, flame: ramp(lf, fA, fA + 26) * 0.85}), mk(1), mk(2), mk(3), mk(4)]; }
    case 'burning': return [mk(0, {smoke: 1, flame: 0.9}), mk(1, {smoke: 0.25}), mk(2), mk(3), mk(4)];
    case 'sky': return [mk(0, {smoke: 1, flame: 1}), mk(1, {smoke: 0.5, flame: 0.4}), mk(2), mk(3), mk(4)];
    case 'retreat': return [mk(0, {smoke: 0.7, flame: 0.25, row: 1}), mk(1, {smoke: 0.5, flame: 0.2, row: 1}), mk(2, {row: 1}), mk(3, {row: 0.9}), mk(4, {row: 0.9})];
    case 'swore': return [mk(0, {smoke: 0.6, row: 0.6}), mk(1, {smoke: 0.4, row: 0.6}), mk(2, {row: 0.6}), mk(3, {row: 0.5}), mk(4, {row: 0.5})];
    default: return [mk(0), mk(1), mk(2), mk(3), mk(4)];
  }
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, len = s.len, P: PersonP[] = [];
  let fx: FxEv[] = [];
  let ghostRow = false, fixedDiscs = false, discTilt = 0, beamK = 0, claw = 0;
  let benchDisc: number | null = null, frameBuilt = false;
  let carryDisc: Stage['carryDisc'] = null, carryShield: Stage['carryShield'] = null;
  const A = S(s.name);
  const mode = s.name === 'fleet' ? 'arrive' : s.name === 'retreat' ? 'retreat'
    : s.name === 'swore' ? 'mid' : (s.name === 'geometry' || s.name === 'fell' || s.name === 'callback') ? 'far' : 'home';
  const ships = shipsAt(mode, lf, len, s);
  const near = ships[0];
  // the assembly is fed Archimedes' REAL position (in array/aimed he walks the
  // row on the schedule-choreographed track; elsewhere a nominal wall stance)
  const archTrackP = (s.name === 'array' || s.name === 'aimed')
    ? track(ARCH_KEYS.map((k) => [k[0] - A, k[1], k[2], WALL_Y] as unknown as Key), lf).p
    : [0, WALL_Y, ARCH_STANCE_Z] as V3;
  const asm = ASM.at(f, archTrackP, Math.PI);
  const archWall = (o: Partial<PersonP> = {}): PersonP => ({who: 'magee', p: [0.6, WALL_Y, ARCH_STANCE_Z], act: 'idle', expr: 'smug', inCar: true, emo: 0.6, gaze: [SAIL_PT[0], 2.0, SAIL_PT[2]], ...o});

  switch (s.name) {
    case 'hook': {
      // F-punch teaser: the finished row glinting, the nearest sail ALREADY smoking
      ghostRow = true; discTilt = 1; beamK = 0.55;
      const fA = wl('hook', 'fire');
      P.push(archWall({p: [1.3, WALL_Y, ARCH_STANCE_Z], ...seq(lf, [[0, 'present', 'determined'], [fA, 'point', 'determined']]), talk: true, emo: 1.0, gaze: [SAIL_PT[0], 2.2, SAIL_PT[2]]}));
      P.push({who: 'mechanic', p: [-2.9, WALL_Y, -5.5], act: 'idle', expr: 'proud', inCar: true, bg: true, gaze: [SAIL_PT[0], 2, SAIL_PT[2]]});
      fx = [{kind: 'glint', p: [0, ROW_Y + 0.1, ROW_Z - 0.1], t0: A + fA, dur: 14, big: 1.6}];
      break;
    }
    case 'fleet': {
      // E wide: the fleet rows in; Archimedes watches from the wall, small
      P.push(archWall({p: [-1.5, WALL_Y, ARCH_STANCE_Z], expr: 'worried', emo: 0.7, neckPitch: 0.3, gaze: [0, 1.5, -30]}));
      const ad = onShip(near, 1.8, 0.4), s1 = onShip(near, -1.6, -0.3);
      P.push({who: 'banker', p: ad, act: 'idle', expr: 'smug', inCar: true, emo: 0.7, gaze: [0, 5, -6]});
      P.push({who: 'rancher', p: s1, act: 'pull', expr: 'determined', inCar: true, bg: true, gaze: [0, 5, -6]});
      break;
    }
    case 'oldman': {
      // the intro: he walks the wall, stops, looks DOWN at the fleet, then UP at the sun
      const w = track([[0, -2.6, ARCH_STANCE_Z, WALL_Y], [52, 0.4, ARCH_STANCE_Z, WALL_Y]] as unknown as Key[], lf);
      const up = wl('oldman', 'age.');
      P.push({who: 'magee', p: lf < 52 ? w.p : [0.4, WALL_Y, ARCH_STANCE_Z], act: lf < 52 ? 'walk' : 'idle',
        walkDist: w.dist, expr: 'determined', inCar: true, emo: 0.8, talk: true,
        neckPitch: lf < 52 ? 0 : lf < up - 20 ? -0.55 : 0.55, gaze: lf < up - 20 ? [0, 1, -24] : [3, 9, -30]});
      P.push({who: 'mechanic', p: [-3.4, WALL_Y, -5.5], act: 'idle', expr: 'neutral', inCar: true, bg: true, gaze: [0.4, 5.4, ARCH_STANCE_Z]});
      break;
    }
    case 'laughed': {
      // Romans laugh on deck; mid-line the CLAW swings on the wall and the laugh dies
      const mA = wl('laughed', 'machines.');
      const ad = onShip(near, 1.6, 0.3), s1 = onShip(near, -1.4, -0.4), s2 = onShip(near, 3.1, -0.5);
      P.push({who: 'banker', p: ad, ...seq(lf, [[0, 'bounce', 'grin'], [mA, 'idle', 'worried']]), inCar: true, emo: 1.0, gaze: [-11.5, 6.5, -6]});
      P.push({who: 'rancher', p: s1, ...seq(lf, [[0, 'cheer', 'happy'], [mA, 'idle', 'surprised']]), inCar: true, bg: true, emo: 0.9, gaze: [-11.5, 6.5, -6]});
      P.push({who: 'shopper2', p: s2, ...seq(lf, [[0, 'bounce', 'happy'], [mA, 'idle', 'worried']]), inCar: true, bg: true, emo: 0.9, gaze: [-11.5, 6.5, -6]});
      claw = lf < mA ? 0.12 : ramp(lf, mA, mA + 40);
      P.push({who: 'mechanic', p: [-10.2, WALL_Y, -5.6], act: lf >= mA ? 'pull' : 'idle', expr: 'determined', inCar: true, bg: true, gaze: [-11.5, 6.8, -6]});
      break;
    }
    case 'building': {
      // the quiet idea beat: Archimedes at the yard bench, polishing a disc (pinch),
      // the half-built mirror frame beside him
      benchDisc = f * 0.01; frameBuilt = true;
      P.push({who: 'magee', p: [-3.5, 0, 1.55], act: 'think', expr: 'neutral', emo: 0.7, talk: true,
        neckPitch: -0.6, chestLean: 0.26, pinchR: true, gaze: [-3.5, 0.62, 2.5]});
      P.push({who: 'youngman', p: [-2.2, 0, 1.3], act: 'idle', expr: 'worried', emo: 0.7, gaze: [-3.5, 0.8, 2.5]});
      break;
    }
    case 'ordered': {
      // rising bustle: two citizens CARRY a disc and a shield across the yard (U2 grips)
      const yk: Key[] = [[24, -3.3, 3.55], [112, 2.4, 1.1]];
      const yw = track(yk, lf);
      const yFace = lf < 26 ? Math.PI : lf > 110 ? Math.PI / 2 : Math.PI / 2;
      const yg = DISCG.at(f, yw.p, yFace);
      const yP: PersonP = {who: 'youngman', p: yw.p, act: lf >= 24 && lf <= 112 ? 'walk' : 'idle', walkDist: yw.dist,
        expr: 'determined', emo: 0.8, gaze: [2.4, 0.8, 1.1]};
      if (yg.holdProp) yP.holdProp = yg.holdProp;
      P.push(yP);
      carryDisc = {p: yg.p, ry: yg.ry};
      const wk: Key[] = [[40, -2.9, 4.2], [118, 3.3, 2.3]];
      const ww = track(wk, lf);
      const wg = SHIELDG.at(f, ww.p, Math.PI / 2);
      const wP: PersonP = {who: 'woman', p: ww.p, act: lf >= 40 && lf <= 118 ? 'walk' : 'idle', walkDist: ww.dist,
        expr: 'neutral', emo: 0.7, gaze: [3.3, 0.8, 2.3]};
      if (wg.holdProp) wP.holdProp = wg.holdProp;
      P.push(wP);
      carryShield = {p: wg.p, ry: wg.ry};
      P.push({who: 'magee', p: [-0.6, 0, 0.6], ...seq(lf, [[0, 'present', 'proud'], [wl('ordered', 'brought'), 'point', 'proud']]), talk: true, emo: 0.9, gaze: 'cam'});
      const kw = track([[0, 4.6, 4.6], [70, -1.5, 4.9], [140, 4.6, 4.6]] as Key[], lf);
      P.push({who: 'kid', p: kw.p, act: 'walk', walkDist: kw.dist * 1.4, expr: 'happy', bg: true, gaze: [-0.6, 1.2, 0.6]});
      P.push({who: 'man', p: [1.8, 0, 3.9], act: 'idle', expr: 'neutral', bg: true, gaze: [-0.6, 1.2, 0.6]});
      break;
    }
    case 'array':
    case 'aimed': {
      // THE HERO ASSEMBLE: Archimedes walks the row as the assembly system mounts
      // disc after disc; in 'aimed' the seated discs tilt onto the target point and
      // the aiming pin screws home (pinch). Glints fire on the true seat frames.
      fixedDiscs = true;
      discTilt = s.name === 'array' ? 0.15 : ramp(lf, 16, len - 18);
      const w = track(ARCH_KEYS.map((k) => [k[0] - A, k[1], k[2], WALL_Y] as unknown as Key), lf);
      const M: PersonP = {who: 'magee', p: w.p, act: 'walk', walkDist: w.dist, expr: 'determined', inCar: true,
        emo: 0.9, neckPitch: -0.15, gaze: [0, ROW_Y, ROW_Z]};
      if (asm.holdProp) { M.holdProp = asm.holdProp; M.fingerR = asm.holdProp.curl; M.act = 'idle'; }
      if (asm.pinch) M.pinchR = true;
      if (asm.active) { const ax = partX(asm.active); M.gaze = [ax, ROW_Y - 0.2, ROW_Z]; }
      P.push(M);
      P.push({who: 'mechanic', p: [3.9, WALL_Y, -5.35], ...seq(lf, [[0, 'present', 'proud'], [50, 'idle', 'happy']]), inCar: true, bg: true, gaze: [0, ROW_Y, ROW_Z]});
      fx = ASM_SCHED.filter((sc) => sc.seatF >= A && sc.seatF < A + len).map((sc) => ({
        kind: 'glint' as const, p: [partX(sc.partId), ROW_Y + 0.15, ROW_Z - 0.12] as V3, t0: sc.seatF, dur: 11, big: 1.1}));
      break;
    }
    case 'squinted': {
      // the admiral ECU: squinting at the wall, the question in the same narrator voice
      const ad = onShip(near, 1.7, 0.35);
      const qA = wl('squinted', "'What");
      P.push({who: 'banker', p: ad, ...seq(lf, [[0, 'idle', 'worried'], [qA, 'point', 'surprised']]), talk: lf >= qA, inCar: true, emo: 1.0,
        neckYaw: Math.sin(lf * 0.06) * 0.3, gaze: [0, 5.6, -6.2]});
      P.push({who: 'rancher', p: onShip(near, -1.5, -0.4), act: 'idle', expr: 'neutral', inCar: true, bg: true, gaze: [0, 5.6, -6.2]});
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], expr: 'smug', emo: 0.5}));
      fixedDiscs = true; discTilt = 1;
      break;
    }
    case 'climbed': {
      // G tension: the sun climbs (0.60x warp), the row drinks the light — glints
      // swell, the beams are born faint. Near-silence. He looks UP at the sun.
      fixedDiscs = true; discTilt = 1;
      beamK = 0.38 * ramp(lf, 6, len - 4);
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], expr: 'determined', emo: 0.75, neckPitch: 0.6, breath: 0.5, gaze: [6, 12, -26]}));
      fx = [{kind: 'glint', p: [-0.85, ROW_Y + 0.12, ROW_Z - 0.1], t0: A + Math.round(len * 0.4), dur: 16, big: 1.3},
            {kind: 'glint', p: [0.85, ROW_Y + 0.12, ROW_Z - 0.1], t0: A + Math.round(len * 0.7), dur: 16, big: 1.5}];
      break;
    }
    case 'smoke': {
      // THE QUIETEST BEAT: a thread of smoke on the nearest sail. The warp plateau
      // freezes the world on "smoke" (dead-stop) — nobody moves, nothing sounds.
      fixedDiscs = true; discTilt = 1; beamK = 0.45;
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], expr: 'smug', emo: 0.65, breath: 0.3}));
      const ad = onShip(near, 1.7, 0.35);
      P.push({who: 'banker', p: ad, act: 'idle', expr: 'worried', inCar: true, emo: 0.8, gaze: [SAIL_PT[0], 2.6, SAIL_PT[2]]});
      P.push({who: 'rancher', p: onShip(near, -1.5, -0.4), act: 'idle', expr: 'surprised', inCar: true, bg: true, gaze: [SAIL_PT[0], 2.6, SAIL_PT[2]]});
      break;
    }
    case 'flame': {
      // the payoff burst: thread -> curl of flame (fx in world.tsx via ship flame)
      fixedDiscs = true; discTilt = 1; beamK = 0.75;
      const fA = wl('flame', 'flame');
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], ...seq(lf, [[0, 'idle', 'smug'], [fA, 'point', 'proud']]), emo: 0.95, gaze: [SAIL_PT[0], 2.4, SAIL_PT[2]]}));
      P.push({who: 'banker', p: onShip(near, 1.7, 0.35), act: 'idle', expr: 'shock', inCar: true, emo: 1.0, gaze: [SAIL_PT[0], 2.6, SAIL_PT[2]]});
      fx = [{kind: 'glint', p: [SAIL_PT[0], SAIL_PT[1] + 0.4, SAIL_PT[2]], t0: A + fA, dur: 13, big: 1.8}];
      break;
    }
    case 'burning': {
      // confusion, cartoon-light: sailors leap clear over the side (splash), the
      // admiral stares at the empty sky — no arrow has flown
      fixedDiscs = true; discTilt = 1; beamK = 0.8;
      const jA = wl('burning', "burning'");
      const jump = (lx: number, lz: number, who: 'rancher' | 'shopper2', dly: number) => {
        const u = cl((lf - jA - dly) / 16);
        const base = onShip(near, lx, lz);
        if (u >= 1) return null;
        const p: V3 = [base[0], DECK + Math.sin(u * Math.PI) * 0.85 - u * u * 0.5, base[2] - u * 2.4];
        return {who, p, act: 'bounce' as const, expr: 'shock' as const, inCar: true, bg: true, emo: 1.0, gaze: [SAIL_PT[0], 3, SAIL_PT[2]]} as PersonP;
      };
      const j1 = jump(-1.5, -0.4, 'rancher', 0), j2 = jump(3.0, -0.5, 'shopper2', 7);
      if (j1) P.push(j1); if (j2) P.push(j2);
      P.push({who: 'banker', p: onShip(near, 1.7, 0.35), ...seq(lf, [[0, 'idle', 'shock'], [jA + 18, 'point', 'shock']]), talk: true, inCar: true, emo: 1.0, gaze: [2, 8, -20]});
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], expr: 'smug', emo: 0.6}));
      fx = [{kind: 'splash', p: [near.p[0] - 1.5, 0.05, near.p[2] - 2.9], t0: A + jA + 15, dur: 16, n: 8},
            {kind: 'splash', p: [near.p[0] + 3.0, 0.05, near.p[2] - 3.0], t0: A + jA + 22, dur: 16, n: 8}];
      break;
    }
    case 'sky': {
      // awe wide: the beams converge, the bright point blooms on the sail
      fixedDiscs = true; discTilt = 1; beamK = 1.0;
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], act: 'present', expr: 'proud', emo: 0.9, gaze: [SAIL_PT[0], 2.4, SAIL_PT[2]]}));
      P.push({who: 'banker', p: onShip(near, 1.7, 0.35), act: 'idle', expr: 'shock', inCar: true, emo: 1.0, gaze: [2, 9, -22]});
      break;
    }
    case 'retreat': {
      // the cascade: ship after ship turns its face away and rows backwards
      fixedDiscs = true; discTilt = 1; beamK = Math.max(0, 0.7 - 0.45 * ramp(lf, len * 0.4, len));
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], act: 'present', expr: 'proud', emo: 0.85, gaze: [0, 2, -34]}));
      P.push({who: 'banker', p: onShip(near, 1.7, 0.35), act: 'idle', expr: 'worried', inCar: true, emo: 0.9, gaze: [0, 5.5, -6]});
      P.push({who: 'rancher', p: onShip(near, -1.5, -0.4), act: 'pull', expr: 'tired', inCar: true, bg: true, gaze: [0, 5.5, -6]});
      break;
    }
    case 'swore': {
      // the Romans swear it was the gods — the admiral looks back at the wall
      fixedDiscs = true; discTilt = 1;
      P.push({who: 'banker', p: onShip(near, 1.7, 0.35), ...seq(lf, [[0, 'idle', 'shock'], [wl('swore', 'swore'), 'present', 'surprised']]), talk: true, inCar: true, emo: 1.0, gaze: [0, 5.6, -6]});
      P.push({who: 'rancher', p: onShip(near, -1.5, -0.4), act: 'idle', expr: 'worried', inCar: true, bg: true, gaze: [0, 5.6, -6]});
      P.push({who: 'oldman', p: onShip(ships[1], 0.5, 0), act: 'idle', expr: 'surprised', inCar: true, bg: true, gaze: [0, 5.6, -6]});
      break;
    }
    case 'geometry': {
      // the dry punch ECU: "only geometry." — a small shrug, the row behind him
      fixedDiscs = true; discTilt = 1;
      const gA = wl('geometry', 'geometry.');
      P.push(archWall({p: [0.15, WALL_Y, ARCH_STANCE_Z], ...seq(lf, [[0, 'idle', 'smug'], [gA, 'shrug', 'smug']]), talk: true, emo: 0.95, gaze: 'cam'}));
      break;
    }
    case 'fell': {
      // dusk wide (EVENING tod): he walks the wall slowly; the city will fall, the mirrors won't be forgotten
      fixedDiscs = true; discTilt = 1;
      const w = track([[0, -3.2, ARCH_STANCE_Z, WALL_Y], [len - 8, 2.6, ARCH_STANCE_Z, WALL_Y]] as unknown as Key[], lf);
      P.push({who: 'magee', p: w.p, act: 'walk', walkDist: w.dist, expr: 'sad', inCar: true, emo: 0.6, breath: 0.4, gaze: [0, 2, -40]});
      break;
    }
    case 'callback': {
      // callback: Archimedes + the mirror row in evening light; narration only, nobody speaks
      fixedDiscs = true; discTilt = 1;
      P.push(archWall({p: [0.9, WALL_Y, ARCH_STANCE_Z], expr: 'happy', emo: 0.7, breath: 0.6, gaze: 'cam'}));
      P.push({who: 'mechanic', p: [-2.6, WALL_Y, -5.5], act: 'idle', expr: 'happy', inCar: true, bg: true, gaze: [0.9, 5.4, ARCH_STANCE_Z]});
      fx = [{kind: 'glint', p: [0, ROW_Y + 0.1, ROW_Z - 0.1], t0: A + wl('callback', 'works.'), dur: 15, big: 1.2}];
      break;
    }
    default: {
      P.push(archWall({}));
    }
  }
  autoGaze(P, []);
  // the world lives at map offset (-300, +300) — shift people, gazes, holds, fx
  const sh = (v: V3): V3 => [v[0] + OFF.x, v[1], v[2] + OFF.z];
  for (const p of P) {
    p.p = sh(p.p);
    if (Array.isArray(p.gaze)) p.gaze = sh(p.gaze as V3);
    if (p.holdProp) p.holdProp = {...p.holdProp, p: sh(p.holdProp.p)};
  }
  const shipsW = ships.map((sp) => ({...sp, p: sh(sp.p)}));
  for (const e of fx) e.p = sh(e.p);
  const partsW = s.name === 'hook' ? [] : asm.parts.map((q) => ({...q, p: sh(q.p)}));
  return {
    people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0,
    fx, ships: shipsW, parts: partsW, ghostRow, fixedDiscs, discTilt, beamK, claw,
    benchDisc, frameBuilt,
    carryDisc: carryDisc ? {p: sh(carryDisc.p), ry: carryDisc.ry} : null,
    carryShield: carryShield ? {p: sh(carryShield.p), ry: carryShield.ry} : null,
  };
}
