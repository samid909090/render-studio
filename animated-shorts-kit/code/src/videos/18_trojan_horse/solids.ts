// Trojan Horse solids — the story's own topic-built world (work.md "Topic first"):
// Troy's great wall along z = -64 (slab z [-64.7,-63.3], height 7), gate opening
// |x| < 1.8, two gate towers, the gate header the Trojans tear down (y 4.6..7 over
// the opening — registered for the whole film: checker-conservative, the camera
// never crosses it even after the staging demolishes it), city houses behind the
// wall, Greek camp tents on the plain. The whole world sits at z < -49, clear of
// every downtown skyline tower box (they end at z=-30), the grocery (z >= -14.2)
// and the downtown facades. The horse is a MOVING object (like the kit's
// cars/carts, which the checkers handle dynamically) — its static build scaffold
// at the build site IS registered below.
import {registerSolids} from '../../engine/check/solids_registry';
type Box = [number, number, number, number, number, number, string];
export const TROY_SOLIDS: {box: Box; logic?: boolean}[] = [
  {box: [-16, -1.8, 0, 7, -64.7, -63.3, 'troy wall W'], logic: true},
  {box: [1.8, 16, 0, 7, -64.7, -63.3, 'troy wall E'], logic: true},
  {box: [-4.6, -1.8, 0, 9.5, -65.3, -62.7, 'troy tower W'], logic: true},
  {box: [1.8, 4.6, 0, 9.5, -65.3, -62.7, 'troy tower E'], logic: true},
  {box: [-3.4, 3.4, 4.6, 7, -64.7, -63.3, 'troy gate header']},
  {box: [-11, -6, 0, 4.4, -74, -71.5, 'troy house W'], logic: true},
  {box: [6, 11, 0, 4.4, -74, -71.5, 'troy house E'], logic: true},
  {box: [-8, -3, 0, 5.2, -78.5, -75.5, 'troy temple'], logic: true},
  {box: [3.5, 8.5, 0, 3.6, -78.5, -76, 'troy house S'], logic: true},
  {box: [-8.6, -5.4, 0, 2.6, -52.6, -50.2, 'greek tent W'], logic: true},
  {box: [6.4, 9.6, 0, 2.6, -56.6, -54.2, 'greek tent E'], logic: true},
  {box: [-11.6, -8.4, 0, 2.6, -57.6, -55.2, 'greek tent W2'], logic: true},
  {box: [4.2, 7.0, 0, 1.1, -57.8, -56.5, 'build scaffold'], logic: true},
];
registerSolids('story:18_trojan_horse', TROY_SOLIDS);
export const SOLIDS: Box[] = TROY_SOLIDS.map((e) => e.box);
export const LOGIC_SOLIDS: Box[] = TROY_SOLIDS.filter((e) => e.logic).map((e) => e.box);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
