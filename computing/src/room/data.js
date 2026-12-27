// ENIAC's room and one pair of its panels, made by tools/stage/eniac.py in Blender.
import rb from './room.bin?inline';
import rc from './room-c.webp?inline';
import rl from './room-l0.webp?inline';
import pb from './panel.bin?inline';
import pc from './panel-c.webp?inline';
import pl from './panel-l0.webp?inline';
export const room = { bin: rb, colour: rc, lights: [rl] };
export const panel = { bin: pb, colour: pc, lights: [pl] };
