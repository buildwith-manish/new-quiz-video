import {existsSync, readFileSync} from 'fs';
import {describe, expect, it} from 'vitest';
import {HOOK, ROUNDS, roundFrames, FPS, voiceCues} from './data';
import voice from './voice.json';

const V = voice as Record<string, number>;
const ids = readFileSync('public/voiceover-odd/lines.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',')[0]);

describe('Odd One Out voiceover', () => {
  it('has a recorded, measured clip for every line', () => {
    expect(ids.filter((id) => !V[id] || !existsSync(`public/voiceover-odd/${id}.mp3`))).toEqual([]);
  });
  it('fits the hook inside the intro', () => {
    expect(0.2 + V.hook).toBeLessThanOrEqual(HOOK);
  });
  it('never overlaps two lines or runs past its round', () => {
    for (const r of ROUNDS) {
      const cues = voiceCues(r);
      cues.forEach((c, i) => expect(c.at + V[c.id], c.id).toBeLessThanOrEqual(cues[i + 1]?.at ?? roundFrames(r) / FPS));
    }
  });
});
