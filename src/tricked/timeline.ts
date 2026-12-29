/** Pure timeline: episodes/tricked.json -> ordered scenes with frame ranges. */
import raw from '../../episodes/tricked.json';

export const FPS = 60;
export type Question = {n: number; prompt: string; answers: string[]; why: string; banned?: string[]; rule?: string; title?: string; score?: 'same' | 'different'};
export const episode = raw as {
  title: string;
  levels: {name: string; timerSec: number; rounds: Question[]}[];
  bonusTimerSec: number;
  bonus: Question[];
  ranks: [number, number, string][];
};

export type Scene = {from: number; frames: number} & (
  | {kind: 'hook'}
  | {kind: 'level'; level: number}
  | {kind: 'question'; level: number; q: Question; bonus: boolean; timerAt: number; revealAt: number; timerSec: number}
  | {kind: 'ranks'}
);

const REVEAL_SEC = 3.2;
/** Reading time before the timer starts (seconds). No voiceover yet, so it follows the word count. */
export const readSec = (q: Question): number => {
  const text = [q.prompt, q.rule ?? '', ...(q.banned ?? [])].join(' ').trim();
  return Math.round(Math.max(1.4, text.split(/\s+/).length / 3.5 + 0.4) * 10) / 10;
};

const build = (): Scene[] => {
  const out: Scene[] = [];
  let from = 0;
  const push = (s: Record<string, unknown>, sec: number) => {
    const frames = Math.round(sec * FPS);
    out.push({...s, from, frames} as Scene);
    from += frames;
  };
  const ask = (q: Question, level: number, timerSec: number, bonus: boolean) => {
    const timerAt = readSec(q);
    push({kind: 'question', level, q, bonus, timerSec, timerAt, revealAt: timerAt + timerSec}, timerAt + timerSec + REVEAL_SEC);
  };
  push({kind: 'hook'}, 10);
  episode.levels.forEach((l, i) => {
    push({kind: 'level', level: i}, 3);
    l.rounds.forEach((q) => ask(q, i, l.timerSec, false));
    ask(episode.bonus[i], i, episode.bonusTimerSec, true);
  });
  push({kind: 'ranks'}, 12);
  return out;
};

export const scenes = build();
export const totalFrames = scenes.reduce((n, s) => n + s.frames, 0);
