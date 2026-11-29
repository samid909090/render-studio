// Helper (not part of the film): print the assembly snap/seat frames as REAL seconds
// for the SFX mix — assemble sounds must land on the TRUE staging landing times.
import {SNAP_FRAMES} from './stage';
import {realOf} from '../../engine/core/clock';
for (const s of SNAP_FRAMES) console.log(`${s.partId} old=${s.f} real=${realOf(s.f / 30).toFixed(3)} kind=${s.kind}`);
