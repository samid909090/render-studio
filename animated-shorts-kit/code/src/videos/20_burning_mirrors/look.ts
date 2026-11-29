// Burning Mirrors light story: MORNING for the arrival and the building of the
// array, NOON from line 10 ("The sun climbed") through the burning and the retreat —
// the mirror beams only exist once the sun is high — then EVENING dusk for the fall
// of the city and the callback. TOD keys are REAL seconds (todAt reads rt).
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'morning'], [39.814, 'noon'], [68.520, 'evening']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
