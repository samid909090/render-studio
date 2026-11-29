// Trojan Horse light story: noon siege daylight, dawn discovery (line 7, real
// 25.348), day haul, evening celebration (line 13, real 52.456), then the night
// climax (lines 14-19) on the evening sun + the story MOOD window dimming the
// set's own materials while the torches come up. Callback (line 20) back to morning.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'noon'], [25.348, 'morning'], [49.586, 'day'], [52.456, 'evening'], [81.066, 'morning']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
/** night mood 0..1 — old frames: night shot starts 1680, callback starts 2411 */
export const MOOD = (f: number) => {
  if (f < 1650 || f > 2445) return 0;
  const inn = Math.min(1, (f - 1650) / 55), out = Math.min(1, (2445 - f) / 45);
  return 0.82 * Math.min(inn, out);
};
