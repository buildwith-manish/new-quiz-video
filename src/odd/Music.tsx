/** Background music: a playful track for Levels 1-3, a tenser one from Level 4 to the end. Loops, crossfades, ducks under the voice. */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {musicVolumeAt} from '../quiz/sound/MusicTrack';
import {FPS, ROUNDS, STARTS, TOTAL, voiceCues} from './data';
import voice from './voice.json';

/** Both files are mastered at about -19 LUFS (voice is about -19.5). `sec` is the file length; change it if you replace a file. */
const MAIN = {src: 'music/odd-main.mp3', sec: 177.840000};
const FINAL = {src: 'music/odd-final.mp3', sec: 180.432000};
const FADE = Math.round(1.5 * FPS);

/** First frame of Level 4. */
const finalFrom = STARTS[ROUNDS.findIndex((r) => r.label === 'Level 4')];

/** [track, first frame, end frame]; the two overlap by FADE and crossfade. */
export const SECTIONS = [
  [MAIN, 0, finalFrom + FADE],
  [FINAL, finalFrom, TOTAL],
] as const;

const lengths = voice as Record<string, number>;
/** Absolute frames where a voice clip plays, so the music dips under it. */
const CUES = [
  ...('hook' in lengths ? [{id: 'hook', from: Math.round(0.2 * FPS)}] : []),
  ...ROUNDS.flatMap((r, i) => voiceCues(r).map((c) => ({id: c.id, from: STARTS[i] + Math.round(c.at * FPS)}))),
].map((c) => ({from: c.from, to: c.from + Math.round(lengths[c.id] * FPS)}));

export const Music: React.FC<{voice: boolean}> = ({voice: withVoice}) => (
  <>
    {SECTIONS.flatMap(([track, start, end], s) => {
      const len = Math.round(track.sec * FPS);
      return Array.from({length: Math.ceil((end - start) / len)}, (_, k) => {
        const from = start + k * len;
        return (
          <Sequence key={`${s}-${k}`} from={from} durationInFrames={Math.min(len, end - from)} layout="none">
            <Audio
              src={staticFile(track.src)}
              volume={(f) => {
                const at = from + f;
                const fadeIn = s === 0 ? 1 : Math.min(1, (at - start) / FADE);
                const fadeOut = s === SECTIONS.length - 1 ? 1 : Math.min(1, (end - at) / FADE);
                return musicVolumeAt(at, TOTAL, withVoice ? CUES : [], FPS) * Math.max(0, Math.min(fadeIn, fadeOut));
              }}
            />
          </Sequence>
        );
      });
    })}
  </>
);
