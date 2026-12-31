/** Background music level per frame: quiet under the voice, a little fuller in the gaps. */
import {clipSec, cuesFor, FPS, scenes, totalFrames} from './timeline';

export const UNDER_VOICE = 0.13;
export const OPEN = 0.28;
const RAMP = 0.3 * FPS;

const spoken = scenes.flatMap((s) => cuesFor(s).map((c) => {
  const from = s.from + c.at * FPS;
  return [from, from + clipSec[c.id] * FPS];
}));

export const musicVolume = (frame: number, voice = true): number => {
  /** Frames to the nearest spoken line; 0 while someone is speaking. */
  let gap = RAMP;
  for (const [from, to] of voice ? spoken : []) gap = Math.min(gap, Math.max(0, from - frame, frame - to));
  const fade = Math.max(0, Math.min(1, frame / FPS, (totalFrames - frame) / (3 * FPS)));
  return (UNDER_VOICE + (OPEN - UNDER_VOICE) * (gap / RAMP)) * fade;
};
