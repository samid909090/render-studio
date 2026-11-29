// Burning Mirrors camera — every key anchored to SHOT_REAL / T(shot, word) so
// moves land on the REAL N1 voice words. E-H language per effect.md: hook = F
// punch (the smoking sail teaser + glint), fleet = E wide arrival, oldman =
// calm intro track, array/aimed = the HERO ASSEMBLE covered from the sea side
// (the row glinting) and the wall side, climbed/smoke = G tension (the warp
// slows, then the plateau freezes the world — the camera holds with it),
// flame/burning = the payoff, retreat = crane/pull-up cascade wide so the
// turning fleet can be COUNTED, geometry = dry ECU punch, fell/callback =
// evening slow push. Geography changes are line-boundary CUTS only — no camera
// path ever crosses the wall (CAMIN law): wall-top shots stay on their side,
// sea shots stay over the water.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {OFF} from './world';
const ox = OFF.x, oz = OFF.z;
export const PROPS: Props = {
  arrayRow: [[ox + 0, 5.45, oz - 6.2], [2.9, 0.65, 0.45]],
  archWall: [[ox + 0.4, 5.35, oz - 5.45], [0.55, 0.85, 0.45]],
  sailPoint: [[ox + 0.5, 2.1, oz - 17], [1.7, 1.1, 0.6]],
  fleetWide: [[ox + 0, 1.1, oz - 26], [6.5, 1.2, 4.5]],
  bench: [[ox - 3.5, 0.75, oz + 2.5], [0.95, 0.55, 0.55]],
  yardWide: [[ox + 0, 0.9, oz + 2.2], [3.25, 0.8, 1.8]],
  clawTop: [[ox - 11.5, 6.2, oz - 6], [1.3, 1.2, 0.6]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'F-punch teaser from the sea: OPEN on the nearest sail already smoking (the beams arriving), dolly up to the glinting row with Archimedes above it on "fire", hold his MCU on "sunlight" (v2: the first cut opened on the wall face from sea level — the row read as lollipops and he was hidden behind the discs)', keys: [
    K(R.hook, 'prop:sailPoint', 'MS', 178, 7, 42, {push: 1.08}),
    K(T('hook', 'fire'), ['magee', 'prop:arrayRow'], 'MS', 168, 25, 44, {move: 'dolly', lead: 0.3, dur: 0.8, push: 1.06}),
    K(T('hook', 'sunlight.'), 'magee', 'MCU', 18, 10, 40, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.08})]},
  {name: 'fleet', why: 'E wide arrival: the whole fleet rowing in under the walls', keys: [
    K(R.fleet, 'prop:fleetWide', 'WS', 168, 11, 46, {push: 1.04}),
    K(T('fleet', 'city.'), 'prop:fleetWide', 'WS', 152, 13, 46, {move: 'arc', lead: 0.3, dur: 1.1, push: 1.05})]},
  {name: 'oldman', why: 'the intro: track with him along the wall, then hold as he looks down at the fleet and up at the sun', keys: [
    K(R.oldman, 'magee', 'MS', 14, 8, 42, {push: 1.05, track: 5}),
    K(T('oldman', 'age.'), 'magee', 'MCU', 4, 9, 40, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.08})]},
  {name: 'laughed', why: 'deck level with the laughing Romans, the claw swinging on the wall behind them mid-line', keys: [
    K(R.laughed, ['banker', 'rancher'], 'FS', 168, 8, 44, {push: 1.04}),
    K(T('laughed', 'machines.'), 'banker', 'MS', 178, 7, 42, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'building', why: 'quiet idea beat: bench-level close on the polishing hands and the half-built frame', keys: [
    K(R.building, 'prop:bench', 'MS', 12, 10, 42, {push: 1.06}),
    K(T('building', 'building.'), 'magee', 'MCU', -10, 7, 40, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.08})]},
  {name: 'ordered', why: 'the bustle wide: carriers crossing the yard with disc and shield, Archimedes directing', keys: [
    K(R.ordered, 'prop:yardWide', 'WS', 96, 12, 46, {push: 1.03}),
    K(T('ordered', 'brought'), 'magee', 'MS', 168, 7, 42, {move: 'dolly', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'array', why: 'HERO ASSEMBLE from the sea side: the row growing disc by disc, glint per landing', keys: [
    K(R.array, 'prop:arrayRow', 'FS', 183, 16, 44, {push: 1.04}),
    K(T('array', 'row.'), 'prop:arrayRow', 'FS', 168, 14, 44, {move: 'arc', lead: 0.3, dur: 1.2, push: 1.06})]},
  {name: 'aimed', why: 'wall side, tight on his hands: the last discs seat, the pin screws home, the row tilts onto one point', keys: [
    K(R.aimed, 'magee', 'MS', 6, 7, 42, {push: 1.05, track: 4}),
    K(T('aimed', 'point'), 'prop:arrayRow', 'FS', 176, 9, 44, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.07})]},
  {name: 'squinted', why: 'the admiral ECU: squinting up at the wall, the question', keys: [
    K(R.squinted, 'banker', 'MCU', 14, 8, 40, {push: 1.06}),
    K(T('squinted', "'What"), 'banker', 'CU', 4, 7, 38, {move: 'dolly', lead: 0.3, dur: 0.8, push: 1.1})]},
  {name: 'climbed', why: 'G tension from the sea: the row drinking the light, one long held glint — the camera barely breathes', keys: [
    K(R.climbed, 'prop:arrayRow', 'FS', 172, 12, 44, {push: 1.03})]},
  {name: 'smoke', why: 'the quietest beat: tight on the sail as the thread of smoke is born; the plateau freezes the world', keys: [
    K(R.smoke, 'prop:sailPoint', 'MS', 186, 8, 42, {push: 1.04}),
    K(T('smoke', 'smoke.'), 'prop:sailPoint', 'MCU', 178, 7, 40, {move: 'dolly', lead: 0.3, dur: 0.7, push: 1.06})]},
  {name: 'flame', why: 'the burst: the curl of flame blooms on the sail, punch on "flame"', keys: [
    K(R.flame, 'prop:sailPoint', 'MS', 172, 8, 42, {push: 1.05}),
    K(T('flame', 'flame.'), 'prop:sailPoint', 'MCU', 182, 7, 40, {move: 'dolly', lead: 0.25, dur: 0.7, push: 1.12})]},
  {name: 'burning', why: 'confusion at deck level: sailors leaping clear, the admiral staring at the empty sky', keys: [
    K(R.burning, ['banker', 'prop:sailPoint'], 'FS', 160, 9, 44, {push: 1.04}),
    K(T('burning', 'thrown.'), 'banker', 'MS', 170, 7, 42, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'sky', why: 'awe wide: wall, row, beams, burning sail in one frame — the fire that fell from the sky', keys: [
    K(R.sky, ['prop:arrayRow', 'prop:sailPoint'], 'WS', 174, 13, 46, {push: 1.05})]},
  {name: 'retreat', why: 'cascade crane/pull-up: the fleet turns and rows backwards — wide enough to COUNT the turning ships', keys: [
    K(R.retreat, 'prop:fleetWide', 'WS', 170, 12, 46, {push: 1.03}),
    K(T('retreat', 'backwards,'), 'prop:fleetWide', 'WS', 158, 16, 48, {move: 'arc', lead: 0.3, dur: 1.3, push: 1.06})]},
  {name: 'swore', why: 'on the fleeing deck: the admiral looks back at the wall and swears it was the gods', keys: [
    K(R.swore, 'banker', 'MS', 14, 8, 42, {push: 1.05}),
    K(T('swore', 'gods.'), 'banker', 'MCU', 6, 7, 40, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'geometry', why: 'the dry punch ECU: Archimedes, the row over his shoulder, one shrug', keys: [
    K(R.geometry, 'magee', 'MCU', 8, 7, 40, {push: 1.07}),
    K(T('geometry', 'geometry.'), 'magee', 'CU', 2, 6, 38, {move: 'dolly', lead: 0.3, dur: 0.7, push: 1.1})]},
  {name: 'fell', why: 'dusk wide: the whole harbour in evening amber, his slow walk along the wall', keys: [
    K(R.fell, ['magee', 'prop:arrayRow'], 'WS', 8, 10, 46, {push: 1.03, track: 4})]},
  {name: 'callback', why: 'callback: one slow push — the man and his row in evening light; narration only', keys: [
    K(R.callback, ['magee', 'prop:arrayRow'], 'MS', 14, 10, 42, {push: 1.05}),
    K(T('callback', 'works.'), 'magee', 'MCU', 10, 7, 40, {move: 'dolly', lead: 0.3, dur: 1.2, push: 1.07})]},
];
export const KICKS: Kick[] = [
  {t: T('hook', 'fire'), a: 0.4, z: 0.03},
  {t: T('flame', 'flame.'), a: 0.5, z: 0.04},
  {t: T('burning', "burning'"), a: 0.35, z: 0.025},
  {t: T('geometry', 'geometry.'), a: 0.3, z: 0.02},
];
export const WHIPS: Whip[] = [
  {t: R.flame, s: 1},
  {t: R.retreat, s: -1},
];
export const FLASHES: Flash[] = [
  {t: T('hook', 'sunlight.'), a: 0.35},
  {t: T('flame', 'flame.'), a: 0.4},
  {t: R.sky, a: 0.18},
];
