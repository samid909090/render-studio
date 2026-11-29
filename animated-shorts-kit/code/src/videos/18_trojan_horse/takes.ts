// The Trojan Horse camera — every key anchored to SHOT_REAL / T(shot, word), so moves
// land on the REAL N1 voice words. Editing language (effect.md E-H): hook = F punch +
// hookZoom on "horse"; siege/problem = E tracks; build = H assemble orbit covered from
// BOTH sides of the horse; gate = the doorwayPass pair (camera stops at the threshold,
// CUT to inside — the camera NEVER crosses Troy's wall, CAMIN is a hard gate);
// night = G near-still over the warp's dead-stop plateau; army = cascade wide.
import {K, doorwayPass, cutOnActionTake, hookZoom, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  horseBuild: [[2, 2.6, -53.5], [2.7, 2.7, 1.3]],
  horsePlain: [[0, 2.6, -59], [2.7, 2.7, 1.3]],
  horseCity: [[0, 2.6, -68.5], [2.7, 2.7, 1.3]],
  gate: [[0, 2.3, -64], [1.9, 2.3, 0.6]],
  wall: [[0, 3.5, -64], [5, 3.5, 1]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'F-punch open: Odysseus presents the finished horse on the plain; hookZoom slams in on "horse"', keys: [
    K(R.hook, ['shopper2', 'prop:horsePlain'], 'FS', 32, 8, 44, {push: 1.04}),
    hookZoom(T('hook', 'horse'), 'prop:horsePlain', 'FS', 24, 6, 40)]},
  {name: 'siege', why: 'the wall fills the frame over the ram crew; settle on Odysseus, smug, as the line lands on "failed"', keys: [
    K(R.siege, 'prop:wall', 'FS', 0, 12, 46, {push: 1.03}),
    K(T('siege', 'failed'), 'shopper2', 'MS', 20, 8, 42, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.06})]},
  {name: 'odysseus', why: 'campfire council: Odysseus sells the gift idea, arc in on "gifts"', keys: [
    K(R.odysseus, ['shopper2', 'prop:horseBuild'], 'FS', -32, 8, 44, {push: 1.04}),
    K(T('odysseus', "gifts'"), 'shopper2', 'MCU', -14, 6, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08})]},
  {name: 'build1', why: 'H assemble from the door side (mechanic + grip plank + first parts), then arc round to the far side for the second builder', keys: [
    K(R.build1, ['mechanic', 'prop:horseBuild'], 'FS', 52, 9, 44, {push: 1.04}),
    K(T('build1', 'taller'), ['man', 'prop:horseBuild'], 'FS', -128, 9, 44, {move: 'arc', lead: 0.25, dur: 1.2, push: 1.05})]},
  {name: 'build2', why: 'assemble continues: the belly door screw beat covered tight from the door side', keys: [
    K(R.build2, 'prop:horseBuild', 'FS', 38, 10, 44, {push: 1.05}),
    K(T('build2', 'belly'), 'prop:horseBuild', 'MCU', 58, 5, 40, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.1})]},
  {name: 'climb', why: 'track the climbers up the ladder into the belly; settle on Odysseus holding his breath with them', keys: [
    K(R.climb, ['youngman', 'prop:horseBuild'], 'FS', 48, 8, 44, {push: 1.04, track: 5}),
    K(T('climb', 'breath'), 'shopper2', 'MS', 30, 7, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06})]},
  {name: 'dawn', why: 'dawn wide: the king and the first Trojans before the abandoned horse; in on the woman at the last word', keys: [
    K(R.dawn, ['magee', 'prop:horsePlain'], 'FS', 18, 9, 44, {push: 1.04}),
    K(T('dawn', 'horse'), 'woman', 'MCU', 148, 7, 40, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'sinon', why: 'E-track ahead of the dragged prisoner, then arc to the king judging him', keys: [
    K(R.sinon, 'youngman', 'MS', 24, 8, 42, {push: 1.04, track: 5}),
    K(T('sinon', 'Sinon'), 'magee', 'MS', -32, 7, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06})]},
  {name: 'sinon2', why: 'close on the weeping lie; swing to the king softening at "fall"', keys: [
    K(R.sinon2, 'youngman', 'MCU', -25, 6, 40, {push: 1.08}),
    K(T('sinon2', "fall'"), 'magee', 'MS', 42, 7, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'priest', why: 'two-shot of priest + king, punch in on the priest at "fear" — the warning nobody takes', keys: [
    K(R.priest, ['preacher', 'magee'], 'FS', 55, 8, 44, {push: 1.04}),
    K(T('priest', 'fear'), 'preacher', 'MCU', 30, 6, 40, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.09})]},
  {name: 'drunk', why: 'celebration wide around the horse, arc in on the grinning king at "victory"', keys: [
    K(R.drunk, ['woman', 'prop:horsePlain'], 'FS', 25, 9, 44, {push: 1.04}),
    K(T('drunk', 'victory'), 'magee', 'MS', 172, 8, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06})]},
  ...doorwayPass('gate',
    K(R.gate, ['man', 'rancher'], 'FS', -18, 8, 44, {track: 5}),
    K(R.celebrate, ['woman', 'prop:horseCity'], 'FS', 168, 9, 44, {push: 1.05}),
    'the haul: camera tracks the haulers to the gate threshold and STOPS; cut to the celebration already inside'),
  {name: 'night', why: 'G dead air: near-still on the horse in the sleeping city while the warp plateau holds the silence', keys: [
    K(R.night, 'prop:horseCity', 'FS', 165, 8, 44, {push: 1.02})]},
  {name: 'door', why: 'from the door side (+x): the belly door swings open on "opened", arc in on the first soldier', keys: [
    K(R.door, 'prop:horseCity', 'FS', 96, 7, 44, {push: 1.04}),
    K(T('door', 'opened'), 'youngman', 'MS', 82, 6, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08})]},
  {name: 'descend', why: 'track the climb-down on the door side; settle on Odysseus in the street at "streets"', keys: [
    K(R.descend, ['youngman', 'prop:horseCity'], 'FS', 86, 8, 44, {push: 1.04, track: 4}),
    K(T('descend', 'streets'), 'shopper2', 'MS', 62, 7, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06})]},
  {name: 'opengates', why: 'from inside the city: the soldiers heave the gate leafs open, widen to the gate itself on "open"', keys: [
    K(R.opengates, ['shopper2', 'youngman'], 'FS', 178, 8, 44, {push: 1.04}),
    K(T('opengates', 'open'), 'prop:gate', 'FS', 172, 10, 44, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.06})]},
  {name: 'army', why: 'cascade wide from inside: the army pours through the open gate, countable in frame', keys: [
    K(R.army, 'prop:gate', 'WS', 178, 12, 46, {push: 1.05})]},
  cutOnActionTake('army2', K(T('army', 'poured'), 'prop:horseCity', 'WS', 150, 10, 46, {push: 1.05}),
    'cut on the pour: the stream swings past the horse inside the city'),
  {name: 'fell', why: 'the fallen city wide around the horse', keys: [
    K(R.fell, 'prop:horseCity', 'WS', 148, 11, 46, {push: 1.04})]},
  cutOnActionTake('fell2', K(T('fell', 'night'), 'magee', 'MS', -58, 8, 42, {push: 1.06}),
    'cut in on the king at "night" — no camera travel across the temple'),
  {name: 'callback', why: 'callback: one slow push on the horse at dawn; nobody speaks, narration only', keys: [
    K(R.callback, ['shopper2', 'prop:horseCity'], 'MS', 102, 7, 42, {push: 1.04}),
    K(T('callback', 'beware'), 'prop:horseCity', 'FS', 86, 8, 44, {move: 'dolly', lead: 0.3, dur: 1.4, push: 1.08, track: 5})]},
];
export const KICKS: Kick[] = [
  {t: T('hook', 'horse'), a: 0.3, z: 0.02},
  {t: T('build2', 'belly'), a: 0.35, z: 0.025},
  {t: T('door', 'opened'), a: 0.4, z: 0.03},
  {t: T('opengates', 'open'), a: 0.3, z: 0.02},
];
export const WHIPS: Whip[] = [
  {t: R.gate, s: 1},
  {t: R.army, s: -1},
];
export const FLASHES: Flash[] = [
  {t: T('hook', 'horse'), a: 0.2},
  {t: T('door', 'opened'), a: 0.22},
  {t: T('army', 'poured'), a: 0.18},
];
