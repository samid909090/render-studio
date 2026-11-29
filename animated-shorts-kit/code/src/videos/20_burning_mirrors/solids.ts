// Burning Mirrors solids — the story's own topic-built world (work.md "Topic
// first"): Syracuse's harbour wall (slab z[-6.9,-5.1], top 4.4), its sea-side
// parapet, the two end towers, the mirror-row post rail, the city houses, the
// yard workbench and crates, and the claw's A-frame base. The whole world sits
// at map offset (-300, +300) — a pocket clear of downtown, the grocery, the
// z<0 story worlds and the +300/-300 river. Ships are MOVING objects (like the
// kit's cars) and are not registered; every camera path keeps clear of them.
// LOGIC flags: the PS person check is a 2D footprint test, so structures the
// cast stands ON (the wall, its towers) or works ABOVE floor level (parapet,
// post rail, claw frame, wall crate) are registered for CAMIN (they block
// cameras) but NOT as logic solids — the 16_flying_thunder wall pattern.
// Ground furniture (houses, bench, yard crates) IS logic: nobody walks
// through those. Registered in LOCAL coords, then shifted by OFF (shared
// array refs, the 17_straw_boats pattern) so the registry sees world coords.
import {registerSolids} from '../../engine/check/solids_registry';
type Box = [number, number, number, number, number, number, string];
const OFF = {x: -300, z: 300};   // == world.tsx OFF (kept literal: checkers import data only)

const ENTRIES: {box: Box; logic?: boolean}[] = [
  {box: [-22, 22, 0, 4.4, -6.9, -5.1, 'syracuse harbour wall']},
  {box: [-22, 22, 4.4, 5.0, -6.9, -6.54, 'wall parapet']},
  {box: [-20.7, -17.3, 0, 6.2, -7.6, -4.4, 'west wall tower']},
  {box: [17.3, 20.7, 0, 6.2, -7.6, -4.4, 'east wall tower']},
  // the mirror-row mount posts as they actually stand (set.tsx: Bx 0.09 wide
  // at each disc x, y 4.4-5.5, z -6.2) — seven thin posts, NOT a solid rail:
  // Archimedes works in the gaps between them, so his face is genuinely clear.
  {box: [-2.61, -2.49, 4.4, 5.5, -6.27, -6.13, 'mirror post W2']},
  {box: [-1.76, -1.64, 4.4, 5.5, -6.27, -6.13, 'mirror post W1']},
  {box: [-0.91, -0.79, 4.4, 5.5, -6.27, -6.13, 'mirror post WL']},
  {box: [-0.06, 0.06, 4.4, 5.5, -6.27, -6.13, 'mirror post C']},
  {box: [0.79, 0.91, 4.4, 5.5, -6.27, -6.13, 'mirror post ER']},
  {box: [1.64, 1.76, 4.4, 5.5, -6.27, -6.13, 'mirror post E1']},
  {box: [2.49, 2.61, 4.4, 5.5, -6.27, -6.13, 'mirror post E2']},
  {box: [-13.4, -10.6, 4.4, 6.6, -6.4, -5.6, 'claw A-frame']},
  {box: [-15.3, -10.7, 0, 3.6, 12.7, 16.3, 'house W2'], logic: true},
  {box: [-8.8, -4.2, 0, 4.4, 13.7, 17.3, 'house W1'], logic: true},
  {box: [-0.3, 4.3, 0, 3.2, 13.0, 16.6, 'house C'], logic: true},
  {box: [6.7, 11.3, 0, 4.8, 13.8, 17.4, 'house E1'], logic: true},
  {box: [13.7, 18.3, 0, 3.4, 12.8, 16.4, 'house E2'], logic: true},
  {box: [-4.5, -2.5, 0, 0.47, 2.05, 2.95, 'workbench'], logic: true},
  {box: [-4.95, -4.25, 0, 1.38, 3.45, 4.15, 'yard crates W'], logic: true},
  {box: [3.1, 3.7, 0, 0.6, 0.1, 0.7, 'yard crate E'], logic: true},
  {box: [2.85, 3.85, 4.4, 4.86, -5.9, -5.2, 'mirror crate on wall']},
];
export const SOLIDS: Box[] = ENTRIES.map((e) => e.box);
export const LOGIC_SOLIDS: Box[] = ENTRIES.filter((e) => e.logic).map((e) => e.box);
registerSolids('burningmirrors:harbour', ENTRIES);
for (const b of SOLIDS) { b[0] += OFF.x; b[1] += OFF.x; b[4] += OFF.z; b[5] += OFF.z; }
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
