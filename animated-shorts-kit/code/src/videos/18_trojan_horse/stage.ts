// The Trojan Horse staging — 20 shots, one per script line, timed to the REAL N1 voice
// stem (86.406 s) through the whole-film speed graph in timeline.ts. Staging runs on the
// OLD (warped) clock; word beats are placed with wl() = the word's local OLD frame, so the
// hook freeze, the build slow-fast-slow and the night DEAD-STOP plateau (line 14) land
// exactly on the spoken words.
// World (topic-built, kit style — see solids.ts): Troy's wall along z=-64, gate |x|<1.8,
// city behind (z<-64.7), plain in front, Greek camp + horse build site at (2.0,-53.5).
// Cast (kit library looks + topic gear rendered in set.tsx): shopper2 = Odysseus,
// mechanic = builder chief, man = builder / soldier / guard, preacher = the old priest,
// magee = King Priam, youngman = Sinon / soldier, cop + rancher = soldiers / guards,
// woman / youngwoman / grandma / kid / baker / teacher / oldman = Trojans.
// The horse is BUILT with the kit assembly system: ASM_A (mechanic) and ASM_B (man) run
// in parallel across build1+build2; the belly door is a SCREW fix (the precision beat).
// Before the assembly, the mechanic carries a plank with createGrip (GRIP_CHECKS below).
import {TOTAL, shotAt, T, S, cl, sm01, warp, SHOT_REAL, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {createGrip} from '../../engine/chars/grip';
import {createAssembly, type PartState} from '../../engine/chars/assembly';
import type {FxEv} from './fx';
export {TOTAL, shotAt};
export type HorseSt = {p: V3; ry: number; door: number; mode: 'none' | 'frame' | 'parts' | 'full'; ladder: number};
export type PropSt = {kind: 'log' | 'plank'; p: V3; ry: number};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things;
  clock: number; nStoryCars: number; fx: FxEv[]; horse: HorseSt; parts: PartState[]; ropes: [V3, V3][];
  gateOpen: number; header: boolean; fires: boolean; props: PropSt[]};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wl = (shot: string, word: string, n = 1) => Math.round((warp(T(shot, word, n)) - warp(SHOT_REAL[shot])) * 30);
/** position + cumulative travelled distance along a pathAt key track (walkDist source) */
const track = (keys: Key[], lf: number) => {
  const [x, z] = pathAt(keys, lf);
  let dist = 0, px = keys[0][1], pz = keys[0][2];
  for (let g = keys[0][0] + 1; g <= Math.min(lf, keys[keys.length - 1][0]); g++) { const q = pathAt(keys, g); dist += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; }
  return {p: [x, 0, z] as V3, dist};
};
const O: V3 = [2.0, 0, -53.5];   // horse build-site origin (horse faces +x while built)

// ---- U2 grip: the mechanic carries a plank from the pile to the build site ----
export const plankGrip = createGrip({id: 'plank', grip: {o: [0, 0, 0]}, rest: {p: [5.2, 0.45, -50.8], ry: 0.3},
  hand: 'R', reachF: S('build1') + 2, reachDur: 8, graspDur: 6, liftDur: 8, carryOff: [0.3, 0.55, 0.3],
  placeAt: S('build1') + 36, placeP: [4.7, 0.45, -51.1], placeRy: 0.5, placeDur: 10});

// ---- U3 assembly: the horse, built by two men in parallel (absolute old frames) ----
export const ASM_A = createAssembly([
  {id: 'legFR', from: {p: [4.3, 0.5, -51.2], ry: 0}, target: {p: [3.7, 1.0, -52.75], ry: 0}, fix: 'slide', slideAxis: [0, 0, 1], slideDist: 0.3, moveDur: 8, grip: {o: [0, 0.2, 0]}},
  {id: 'sideR', from: {p: [4.3, 1.0, -51.2], ry: 0}, target: {p: [2.0, 3.0, -52.55], ry: 0}, fix: 'snap', moveDur: 8, grip: {o: [0, 0.3, 0]}},
  {id: 'door', from: {p: [3.9, 1.0, -51.4], ry: 0}, target: {p: [2.0, 2.0, -52.5], ry: 0}, fix: 'screw', moveDur: 8, grip: {o: [0, 0.05, 0]}, screw: {turns: 3, pitch: 0.01, looseTilt: 0.22, driveDur: 22}},
], {startF: S('build1') + 44, gap: 0});
export const ASM_B = createAssembly([
  {id: 'legBL', from: {p: [-0.4, 0.5, -55.8], ry: 0}, target: {p: [0.3, 1.0, -54.25], ry: 0}, fix: 'slide', slideAxis: [0, 0, -1], slideDist: 0.3, moveDur: 10, grip: {o: [0, 0.2, 0]}},
  {id: 'top', from: {p: [-0.4, 1.0, -55.8], ry: 0}, target: {p: [2.0, 4.12, -53.5], ry: 0}, fix: 'snap', moveDur: 10, grip: {o: [0, 0.3, 0]}},
  {id: 'head', from: {p: [0.2, 1.0, -56.2], ry: 0}, target: {p: [5.35, 4.55, -53.5], ry: 0}, fix: 'snap', moveDur: 10, grip: {o: [0, 0.2, 0]}},
  {id: 'wheelF', from: {p: [-0.2, 0.55, -56], ry: 0}, target: {p: [3.7, 0.55, -52.35], ry: 0}, fix: 'slide', slideAxis: [0, 0, 1], slideDist: 0.35, moveDur: 10, grip: {o: [0, 0, 0]}},
], {startF: S('build1') + 6, gap: 2});
export const SNAP_FRAMES: {partId: string; f: number; kind: string}[] =
  [...ASM_A.snapFrames(), ...ASM_B.snapFrames()] as {partId: string; f: number; kind: string}[];
export const GRIP_CHECKS = [{grip: plankGrip, who: 'mechanic', hand: 'R' as const}];

const NOHORSE: HorseSt = {p: [0, 0, -94], ry: 0, door: 0, mode: 'none', ladder: 0};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, len = s.len, P: PersonP[] = [];
  let fx: FxEv[] = [], horse: HorseSt = NOHORSE, parts: PartState[] = [], ropes: [V3, V3][] = [], props: PropSt[] = [];
  let gateOpen = 0, header = true, fires = false;
  const A = S(s.name);
  const dustAtSnaps = (y = 1.2) => { for (const sf of SNAP_FRAMES) if (sf.f >= A && sf.f < A + len) fx.push({kind: 'dust', p: [O[0], y, O[2]], t0: sf.f}); };
  switch (s.name) {
    case 'hook': {
      const hA = wl('hook', 'horse');
      horse = {p: [0, 0, -59], ry: -Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      P.push({who: 'shopper2', p: [1.7, 0, -56.6], ...seq(lf, [[0, 'present', 'proud'], [hA + 10, 'point', 'proud']]), talk: true, gaze: 'cam', emo: 1.0});
      P.push({who: 'mechanic', p: [3.0, 0, -57.2], act: 'idle', expr: 'happy', gaze: [0, 2.5, -59]});
      P.push({who: 'man', p: [-2.8, 0, -57], act: 'idle', expr: 'happy', gaze: [0, 2.5, -59]});
      fx = [{kind: 'ring', p: [0, 0, -59], t0: A + hA, max: 3.4, dur: 16}, {kind: 'dust', p: [0, 0, -59], t0: A + hA}];
      break;
    }
    case 'siege': {
      const ram = Math.sin(lf * 0.22) * 0.35;
      P.push({who: 'man', p: [-1.15, 0, -62 + ram * 0.4], act: 'pull', expr: 'angry', emo: 0.9, gaze: [0, 2, -64]});
      P.push({who: 'cop', p: [1.15, 0, -62 + ram * 0.4], act: 'pull', expr: 'angry', emo: 0.9, gaze: [0, 2, -64]});
      P.push({who: 'youngman', p: [-5.2, 0, -60.6], act: 'point', pointUp: true, expr: 'angry', gaze: [0, 3, -64]});
      P.push({who: 'rancher', p: [5.4, 0, -60.8], act: 'idle', expr: 'angry', gaze: [0, 2, -64]});
      P.push({who: 'shopper2', p: [0, 0, -58.2], act: 'cross', expr: 'smug', emo: 0.8, gaze: [0, 2.5, -64]});
      props = [{kind: 'log', p: [0, 0.85, -62 + ram * 0.4], ry: 0}];
      fx = [{kind: 'dust', p: [0, 0.4, -63.2], t0: A + 30}, {kind: 'dust', p: [0, 0.4, -63.2], t0: A + 85}];
      break;
    }
    case 'odysseus': {
      const wA = wl('odysseus', "'Walls");
      horse = {p: O, ry: 0, door: 0, mode: 'frame', ladder: 0};
      P.push({who: 'shopper2', p: [-0.7, 0, -52.4], ...seq(lf, [[0, 'present', 'proud'], [wA, 'point', 'determined']]), talk: true, gaze: [2.0, 2.2, -53.5], emo: 1.0});
      P.push({who: 'mechanic', p: [0.9, 0, -51.5], act: 'idle', expr: 'neutral', gaze: [-0.7, 1.2, -52.4]});
      P.push({who: 'man', p: [-2.3, 0, -51.7], act: 'idle', expr: 'neutral', gaze: [-0.7, 1.2, -52.4]});
      P.push({who: 'youngman', p: [1.6, 0, -54.6], act: 'idle', expr: 'happy', gaze: [-0.7, 1.2, -52.4]});
      break;
    }
    case 'build1': {
      horse = {p: O, ry: 0, door: 0, mode: 'parts', ladder: 0};
      const mk: Key[] = [[0, 5.2, -50.8], [18, 5.0, -50.9], [36, 4.3, -51.4], [50, 3.4, -51.9], [len, 3.4, -51.9]];
      const mt = track(mk, lf), mp: PersonP = {who: 'mechanic', p: mt.p, walkDist: mt.dist, stride: 0.76,
        ...seq(lf, [[0, 'idle', 'neutral'], [4, 'walk', 'neutral'], [50, 'idle', 'neutral']]), gaze: [O[0], 1.6, O[2]], emo: 0.7};
      const g = plankGrip.at(f, mt.p, 0);
      const aA = ASM_A.at(f, mt.p, 0);
      mp.holdProp = (f < S('build1') + 48) ? g.holdProp : aA.holdProp;
      if (aA.pinch) mp.pinchR = true;
      P.push(mp);
      const bp: PersonP = {who: 'man', p: [0.1, 0, -55.3], act: 'pull', expr: 'neutral', gaze: [O[0], 1.6, O[2]], emo: 0.6};
      const aB = ASM_B.at(f, bp.p, 0); bp.holdProp = aB.holdProp; if (aB.pinch) bp.pinchR = true;
      P.push(bp);
      parts = [...aA.parts, ...aB.parts];
      P.push({who: 'shopper2', p: [2.0, 0, -50.6], ...seq(lf, [[0, 'present', 'proud'], [60, 'point', 'proud']]), talk: true, gaze: [O[0], 2.4, O[2]], emo: 0.9});
      dustAtSnaps();
      break;
    }
    case 'build2': {
      horse = {p: O, ry: 0, door: 0, mode: 'parts', ladder: 0};
      const mp: PersonP = {who: 'mechanic', p: [3.4, 0, -51.9], act: 'pull', expr: 'neutral', gaze: [O[0], 1.8, O[2]], emo: 0.7};
      const aA = ASM_A.at(f, mp.p, 0); mp.holdProp = aA.holdProp; if (aA.pinch) mp.pinchR = true;
      P.push(mp);
      const bp: PersonP = {who: 'man', p: [0.1, 0, -55.3], act: 'pull', expr: 'neutral', gaze: [O[0], 1.8, O[2]], emo: 0.6};
      const aB = ASM_B.at(f, bp.p, 0); bp.holdProp = aB.holdProp; if (aB.pinch) bp.pinchR = true;
      P.push(bp);
      parts = [...aA.parts, ...aB.parts];
      P.push({who: 'shopper2', p: [2.0, 0, -50.6], act: 'present', expr: 'proud', gaze: 'cam', emo: 0.9});
      dustAtSnaps(2.0);
      fx.push({kind: 'ring', p: [O[0], 0, O[2]], t0: A + len - 14, max: 2.6, dur: 14});
      break;
    }
    case 'climb': {
      horse = {p: O, ry: 0, door: 1, mode: 'full', ladder: 1};
      const climbY = (delay: number, top: number) => cl((lf - delay) / 95) * top;
      P.push({who: 'youngman', p: [2.0, climbY(0, 1.55), -52.1], act: 'pull', expr: 'determined', inCar: true, gaze: [2.0, 2.2, -53.5], emo: 0.8});
      P.push({who: 'cop', p: [2.85, climbY(45, 1.15), -51.7], act: 'pull', expr: 'neutral', inCar: true, gaze: [2.0, 2.2, -53.5]});
      P.push({who: 'man', p: [3.1, 0, -51.5], act: 'idle', expr: 'neutral', gaze: [2.0, 2.0, -52.4]});
      P.push({who: 'shopper2', p: [0.1, 0, -51], act: 'present', expr: 'proud', gaze: [2.0, 2.0, -52.4], emo: 0.85});
      P.push({who: 'mechanic', p: [1.2, 0, -51.3], act: 'idle', expr: 'neutral', gaze: [2.0, 2.0, -52.4]});
      break;
    }
    case 'dawn': {
      horse = {p: [0, 0, -59], ry: Math.PI, door: 0, mode: 'full', ladder: 0};
      const wk: Key[] = [[0, 0.8, -62.6], [110, 1.8, -60.3], [len, 1.8, -60.3]];
      const wt = track(wk, lf);
      P.push({who: 'woman', p: wt.p, walkDist: wt.dist, ...seq(lf, [[0, 'walk', 'surprised'], [110, 'idle', 'surprised']]), gaze: [0, 3, -59], emo: 0.95});
      P.push({who: 'magee', p: [0, 0, -61.9], act: 'present', expr: 'surprised', gaze: [0, 3, -59], emo: 0.95});
      P.push({who: 'grandma', p: [-2.3, 0, -60.5], act: 'idle', expr: 'surprised', gaze: [0, 3, -59]});
      P.push({who: 'kid', p: [2.9, 0, -58], ...seq(lf, [[0, 'idle', 'surprised'], [70, 'cheer', 'grin']]), gaze: [0, 3, -59], emo: 0.9});
      P.push({who: 'oldman', p: [-3.2, 0, -59.2], act: 'idle', expr: 'worried', gaze: [0, 3, -59]});
      P.push({who: 'preacher', p: [4.4, 0, -62.3], act: 'idle', expr: 'worried', gaze: [0, 3, -59], emo: 0.8});
      fx = [{kind: 'dust', p: [-7, 0, -53], t0: A + 20}, {kind: 'dust', p: [8, 0, -55], t0: A + 40}];
      break;
    }
    case 'sinon': {
      horse = {p: [3.4, 0, -61.2], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      const sk: Key[] = [[0, -3.4, -61.6], [80, -1.1, -59.9], [len, -1.1, -59.9]];
      const st = track(sk, lf);
      P.push({who: 'youngman', p: st.p, walkDist: st.dist, ...seq(lf, [[0, 'tiredWalk', 'sad'], [80, 'idle', 'sad']]), sweat: true, gaze: [0.7, 1.2, -58.4], emo: 0.95});
      P.push({who: 'man', p: [st.p[0] - 0.85, 0, st.p[2] + 0.25], act: lf < 80 ? 'walk' : 'idle', expr: 'angry', gaze: [st.p[0], 1, st.p[2]]});
      P.push({who: 'rancher', p: [st.p[0] + 0.85, 0, st.p[2] + 0.25], act: lf < 80 ? 'walk' : 'idle', expr: 'angry', gaze: [st.p[0], 1, st.p[2]]});
      P.push({who: 'magee', p: [0.7, 0, -58.4], act: 'idle', expr: 'worried', gaze: [st.p[0], 1, st.p[2]], emo: 0.85});
      break;
    }
    case 'sinon2': {
      horse = {p: [3.4, 0, -61.2], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      P.push({who: 'youngman', p: [-0.9, 0, -59.6], ...seq(lf, [[0, 'idle', 'sad'], [30, 'slump', 'sad']]), talk: true, sweat: lf > 40, gaze: [0.7, 1.2, -58.4], emo: 1.0});
      P.push({who: 'magee', p: [0.7, 0, -58.4], act: 'idle', expr: 'worried', gaze: [-0.9, 1, -59.6], emo: 0.8});
      P.push({who: 'preacher', p: [-2.5, 0, -58.9], act: 'idle', expr: 'worried', gaze: [-0.9, 1, -59.6]});
      break;
    }
    case 'priest': {
      horse = {p: [3.4, 0, -61.2], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      const cA = wl('priest', "'I", 1);
      P.push({who: 'preacher', p: [0.2, 0, -59.3], ...seq(lf, [[0, 'idle', 'worried'], [cA, 'point', 'angry']]), talk: lf >= cA, pointUp: lf >= cA, gaze: [3.4, 3.4, -61.2], emo: 1.0});
      P.push({who: 'magee', p: [-1.5, 0, -58.6], act: 'idle', expr: 'sad', gaze: [0.2, 1.2, -59.3]});
      P.push({who: 'woman', p: [1.9, 0, -58.5], act: 'idle', expr: 'happy', gaze: [0.2, 1.2, -59.3]});
      P.push({who: 'grandma', p: [-2.7, 0, -59.7], act: 'idle', expr: 'neutral', gaze: [0.2, 1.2, -59.3]});
      P.push({who: 'kid', p: [2.8, 0, -59.8], act: 'idle', expr: 'happy', gaze: [0.2, 1.2, -59.3]});
      P.push({who: 'youngman', p: [-0.9, 0, -60.6], act: 'slump', expr: 'sad', gaze: [0.2, 1.2, -59.3]});
      break;
    }
    case 'drunk': {
      horse = {p: [0, 0, -59], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      P.push({who: 'woman', p: [2.6, 0, -57.6], ...seq(lf, [[0, 'bounce', 'happy'], [50, 'cheer', 'grin']]), emo: 0.9, gaze: [0, 3, -59]});
      P.push({who: 'youngwoman', p: [-2.7, 0, -57.8], ...seq(lf, [[0, 'cheer', 'grin'], [55, 'bounce', 'happy']]), emo: 0.9, gaze: [0, 3, -59]});
      P.push({who: 'kid', p: [1.9, 0, -61.3], act: 'cheer', expr: 'grin', emo: 0.9, gaze: [0, 3, -59]});
      P.push({who: 'baker', p: [-2.0, 0, -61.6], act: 'bounce', expr: 'happy', gaze: [0, 3, -59]});
      P.push({who: 'grandma', p: [3.4, 0, -61], act: 'idle', expr: 'happy', gaze: [0, 3, -59]});
      P.push({who: 'magee', p: [0, 0, -56.6], act: 'proud', expr: 'grin', gaze: [0, 3, -59], emo: 0.85});
      break;
    }
    case 'gate': {
      header = lf < wl('gate', 'fit') + 6;
      const hk: Key[] = [[0, 0, -59], [len, 0, -60.7]];
      const [hx, hz] = pathAt(hk, lf);
      horse = {p: [hx, 0, hz], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      const haul = (who: PersonP['who'], dx: number, dz: number, expr: PersonP['expr']) => {
        const kk: Key[] = [[0, dx, -59 + dz], [len, dx, -60.7 + dz]];
        const tt = track(kk, lf);
        P.push({who, p: tt.p, walkDist: tt.dist, act: 'tiredWalk', expr, sweat: lf > 30, gaze: [dx, 1, -65], emo: 0.9});
      };
      haul('man', -1.05, -3.15, 'tired'); haul('rancher', 1.05, -3.15, 'tired');
      haul('woman', -2.35, -0.4, 'happy'); haul('youngwoman', 2.35, -0.4, 'happy');
      P.push({who: 'magee', p: [-3.4, 0, -61.6], act: 'present', expr: 'proud', gaze: [0, 3, hz], emo: 0.85});
      ropes = [[-0.45, 1.7, hz - 2.35], [-1.05, 1.0, hz - 2.9], [0.45, 1.7, hz - 2.35], [1.05, 1.0, hz - 2.9],
               [-0.95, 2.2, hz - 0.2], [-2.3, 1.0, hz - 0.35], [0.95, 2.2, hz - 0.2], [2.3, 1.0, hz - 0.35]]
        .reduce<[V3, V3][]>((acc, _v, i, arr) => { if (i % 2 === 0) acc.push([arr[i] as V3, arr[i + 1] as V3]); return acc; }, []);
      fx = [{kind: 'dust', p: [0, 4.8, -64], t0: A + wl('gate', 'fit')}, {kind: 'dust', p: [0, 0.2, -63.4], t0: A + wl('gate', 'fit') + 4},
            {kind: 'dust', p: [hx, 0, hz - 1], t0: A + 20}];
      break;
    }
    case 'celebrate': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      gateOpen = 0.35;
      P.push({who: 'woman', p: [2.9, 0, -67], ...seq(lf, [[0, 'bounce', 'happy'], [55, 'cheer', 'grin']]), emo: 0.9, gaze: [0, 3, -68.5]});
      P.push({who: 'youngwoman', p: [-2.9, 0, -67.6], ...seq(lf, [[0, 'cheer', 'grin'], [60, 'bounce', 'happy']]), emo: 0.9, gaze: [0, 3, -68.5]});
      P.push({who: 'kid', p: [1.9, 0, -70.6], act: 'cheer', expr: 'grin', emo: 0.9, gaze: [0, 3, -68.5]});
      P.push({who: 'grandma', p: [-2.0, 0, -70.8], act: 'idle', expr: 'happy', gaze: [0, 3, -68.5]});
      P.push({who: 'baker', p: [3.2, 0, -70.2], act: 'bounce', expr: 'happy', gaze: [0, 3, -68.5]});
      P.push({who: 'magee', p: [0, 0, -72.6], act: 'proud', expr: 'grin', gaze: [0, 3, -68.5], emo: 0.85});
      break;
    }
    case 'night': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 0, mode: 'full', ladder: 0};
      gateOpen = 0.35;
      P.push({who: 'man', p: [3.4, 0, -71.2], act: 'slump', expr: 'tired', neckPitch: -0.65, breath: 0.4, gaze: [2.7, 0.4, -64]});
      P.push({who: 'rancher', p: [-2.8, 0, -70.6], act: 'slump', expr: 'tired', neckPitch: -0.65, breath: 0.4, gaze: [-2.8, 0.4, -72]});
      break;
    }
    case 'door': {
      const dA = wl('door', 'opened');
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: cl((lf - dA) / 26), mode: 'full', ladder: cl((lf - dA) / 26)};
      gateOpen = 0.35;
      P.push({who: 'youngman', p: [1.06, 1.35 + 0.25 * cl((lf - dA) / 26), -68.5], act: 'idle', expr: 'determined', inCar: true, gaze: [4, 1, -68.5], emo: 0.85});
      P.push({who: 'man', p: [3.4, 0, -71.2], act: 'slump', expr: 'tired', neckPitch: -0.65, gaze: [2.7, 0.4, -64]});
      P.push({who: 'rancher', p: [-2.8, 0, -70.6], act: 'slump', expr: 'tired', neckPitch: -0.65, gaze: [-2.8, 0.4, -72]});
      fx = [{kind: 'dust', p: [1.1, 0.1, -68.5], t0: A + dA + 24}];
      break;
    }
    case 'descend': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 1, mode: 'full', ladder: 1};
      gateOpen = 0.35;
      const down = (delay: number) => 1.9 * (1 - cl((lf - delay) / 55));
      P.push({who: 'shopper2', p: [1.35, down(0), -67.9], act: lf > 58 ? 'idle' : 'pull', expr: 'determined', inCar: lf <= 58, gaze: [0, 1.4, -65], emo: 0.9});
      P.push({who: 'youngman', p: [1.3, down(28), -69.1], act: 'pull', expr: 'determined', inCar: true, gaze: [0, 1.4, -65]});
      P.push({who: 'cop', p: [1.3, down(56), -68.5], act: 'pull', expr: 'neutral', inCar: true, gaze: [0, 1.4, -65]});
      P.push({who: 'man', p: [3.4, 0, -71.2], act: 'slump', expr: 'tired', neckPitch: -0.65, gaze: [2.7, 0.4, -64]});
      P.push({who: 'rancher', p: [-2.8, 0, -70.6], act: 'slump', expr: 'tired', neckPitch: -0.65, gaze: [-2.8, 0.4, -72]});
      break;
    }
    case 'opengates': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 1, mode: 'full', ladder: 0};
      const gA = wl('opengates', 'open');
      gateOpen = 0.35 + 0.65 * cl((lf - gA) / 32);
      P.push({who: 'shopper2', p: [-1.15, 0, -65.9], ...seq(lf, [[0, 'idle', 'determined'], [gA, 'pull', 'determined']]), gaze: [0, 1.6, -63], emo: 0.95});
      P.push({who: 'youngman', p: [1.15, 0, -65.9], ...seq(lf, [[0, 'idle', 'determined'], [gA, 'pull', 'determined']]), gaze: [0, 1.6, -63], emo: 0.9});
      P.push({who: 'cop', p: [0, 0, -67.4], act: 'point', expr: 'angry', gaze: [0, 1.2, -63.5]});
      P.push({who: 'baker', p: [2.4, 0, -65.5], act: 'slump', expr: 'tired', neckPitch: -0.7, gaze: [2.4, 0.4, -64]});
      P.push({who: 'teacher', p: [-2.5, 0, -65.6], act: 'slump', expr: 'tired', neckPitch: -0.7, gaze: [-2.5, 0.4, -64]});
      fx = [{kind: 'dust', p: [0, 0.2, -64.2], t0: A + gA + 28}];
      break;
    }
    case 'army': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 1, mode: 'full', ladder: 0};
      gateOpen = 1; fires = true;
      const pour = (who: PersonP['who'], x: number, x1: number, z1: number, delay: number, z0: number) => {
        const kk: Key[] = Math.abs(x1 - x) > 0.3
          ? [[delay, x, z0], [delay + 58, x, -65.6], [delay + 105, x1, z1]]
          : [[delay, x, z0], [delay + 105, x1, z1]];
        const tt = track(kk, lf);
        P.push({who, p: tt.p, walkDist: tt.dist, act: lf >= delay ? 'walk' : 'idle', expr: 'angry', pace: 1.25, gaze: [x1, 1.2, z1 - 3], emo: 0.85});
      };
      pour('youngman', -1.45, -2.3, -72.5, 0, -57.5); pour('cop', 1.45, 2.3, -72.5, 10, -56.3); pour('man', -1.5, -1.6, -70.0, 22, -55.6);
      pour('mechanic', 1.5, 1.7, -70.2, 34, -54.7); pour('rancher', -1.4, -2.7, -69.6, 46, -53.9);
      P.push({who: 'shopper2', p: [0, 0, -72.6], act: 'present', expr: 'proud', gaze: 'cam', emo: 0.9});
      fx = [{kind: 'dust', p: [0, 0.2, -64], t0: A + 40}, {kind: 'dust', p: [-8, 0.4, -72.5], t0: A + 90}];
      break;
    }
    case 'fell': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 1, mode: 'full', ladder: 0};
      gateOpen = 1; fires = true;
      P.push({who: 'shopper2', p: [2.6, 0, -66.8], act: 'present', expr: 'proud', gaze: [0, 3, -68.5], emo: 0.9});
      P.push({who: 'cop', p: [-2.6, 0, -70.4], act: 'idle', expr: 'angry', gaze: [0, 2, -68.5]});
      P.push({who: 'magee', p: [-3.6, 0, -67.2], act: 'slump', expr: 'sad', emo: 0.95, gaze: [0, 2.4, -68.5]});
      P.push({who: 'woman', p: [3.7, 0, -70.8], act: 'idle', expr: 'sad', emo: 0.9, gaze: [0, 2.4, -68.5]});
      P.push({who: 'preacher', p: [4.1, 0, -66.6], act: 'idle', expr: 'sad', emo: 0.9, gaze: [0, 2.4, -68.5]});
      fx = [{kind: 'dust', p: [8, 0.4, -72.5], t0: A + 30}, {kind: 'dust', p: [-8, 0.4, -72.5], t0: A + 70}];
      break;
    }
    case 'callback': {
      horse = {p: [0, 0, -68.5], ry: Math.PI / 2, door: 1, mode: 'full', ladder: 0};
      gateOpen = 1;
      P.push({who: 'shopper2', p: [2.7, 0, -66.4], act: 'idle', expr: 'proud', gaze: [0, 3, -68.5], emo: 0.7});
      P.push({who: 'youngman', p: [-2.5, 0, -66.6], act: 'idle', expr: 'happy', gaze: [0, 3, -68.5]});
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0, fx, horse, parts, ropes, gateOpen, header, fires, props};
}
