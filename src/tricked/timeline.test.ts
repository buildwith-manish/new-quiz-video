import {describe, expect, it} from 'vitest';
import {episode, FPS, scenes, totalFrames} from './timeline';

const all = [...episode.levels.flatMap((l) => l.rounds), ...episode.bonus];

describe('Don’t Get Tricked', () => {
  it('has 5 levels of 9 questions and 5 bonus rounds', () => {
    expect(episode.levels.map((l) => l.rounds.length)).toEqual([9, 9, 9, 9, 9]);
    expect(episode.bonus).toHaveLength(5);
  });
  it('uses the agreed timers', () => {
    expect(episode.levels.map((l) => l.timerSec)).toEqual([6, 6, 6, 6, 6]);
    expect(episode.bonusTimerSec).toBe(8);
  });
  it('has no banned word among the hidden answers', () => {
    for (const q of all.filter((x) => x.banned)) {
      for (const a of q.answers) expect(q.banned).not.toContain(a.toLowerCase());
    }
  });
  it('gives every round an answer, a reason, and every bonus a scoring rule', () => {
    expect(all.every((q) => q.answers.length > 0 && q.why)).toBe(true);
    expect(episode.bonus.every((b) => b.score && b.title)).toBe(true);
  });
  it('ranks cover 0 to 50 without gaps', () => {
    expect(episode.ranks).toHaveLength(5);
    expect(episode.ranks[0][0]).toBe(0);
    expect(episode.ranks[4][1]).toBe(all.length);
    episode.ranks.slice(1).forEach((r, i) => expect(r[0]).toBe(episode.ranks[i][1] + 1));
  });
  it('has contiguous scenes', () => {
    scenes.slice(1).forEach((s, i) => expect(s.from).toBe(scenes[i].from + scenes[i].frames));
    console.log('length', (totalFrames / FPS / 60).toFixed(2), 'min', totalFrames, 'frames');
  });
});
