/** Pure timeline: episodes/tricked.json -> ordered scenes with frame ranges. */
import raw from '../../episodes/tricked.json';
import clips from './voiceClips.json';

export const FPS = 60;
export type Question = {n: number; prompt: string; ask: string; answers: string[]; why: string; say: string; banned?: string[]; rule?: string; title?: string; score?: 'same' | 'different'};
export const episode = raw as unknown as {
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

export const clipSec = clips as Record<string, number>;
const sec = (id: string): number => {
  /** A line with no recording gets an estimated length and stays silent. */
  return clipSec[id] ?? 2.5;
};
const pad = (n: number) => String(n).padStart(2, '0');
/** Clip ids for one round. */
export const voiceIds = (q: Question, level: number, bonus: boolean) =>
  bonus ? {read: `b${level + 1}_intro`, reveal: `b${level + 1}_reveal`} : {read: `q${pad(q.n)}_read`, reveal: `q${pad(q.n)}_reveal`};

export const READ_AT = 0.2;
/** Intro beats in seconds, stretched to fit the three intro clips. */
export const HOOK = (() => {
  const reveal = Math.max(4.6, sec('hook') + 0.3 + 3);
  const title = reveal + Math.max(2.2, sec('hook_reveal') + 0.4);
  return {reveal, title, total: title + Math.max(4.4, sec('hook_title') + 0.7)};
})();

export type Cue = {id: string; at: number};
/** When each clip starts, in seconds from the start of its scene. */
export const cuesFor = (s: Scene): Cue[] => allCues(s).filter((c) => c.id in clipSec);
const allCues = (s: Scene): Cue[] => {
  if (s.kind === 'hook') return [{id: 'hook', at: 0.1}, {id: 'hook_reveal', at: HOOK.reveal + 0.05}, {id: 'hook_title', at: HOOK.title + 0.15}];
  if (s.kind === 'level') return [{id: `l${s.level + 1}_intro`, at: 0.3}];
  if (s.kind === 'ranks') return [{id: 'scoreboard', at: 0.5}, {id: 'outro', at: 0.5 + sec('scoreboard') + 0.5}];
  const ids = voiceIds(s.q, s.level, s.bonus);
  return [{id: ids.read, at: READ_AT}, {id: ids.reveal, at: s.revealAt + 0.15}];
};

const build = (): Scene[] => {
  const out: Scene[] = [];
  let from = 0;
  const push = (s: Record<string, unknown>, seconds: number) => {
    const frames = Math.round(seconds * FPS);
    out.push({...s, from, frames} as Scene);
    from += frames;
  };
  const ask = (q: Question, level: number, timerSec: number, bonus: boolean) => {
    const ids = voiceIds(q, level, bonus);
    /** The countdown starts only once the question has been spoken. */
    const timerAt = READ_AT + sec(ids.read) + 0.25;
    const revealAt = timerAt + timerSec;
    push({kind: 'question', level, q, bonus, timerSec, timerAt, revealAt}, revealAt + Math.max(2.8, sec(ids.reveal) + 0.7));
  };
  push({kind: 'hook'}, HOOK.total);
  episode.levels.forEach((l, i) => {
    push({kind: 'level', level: i}, Math.max(3, sec(`l${i + 1}_intro`) + 0.8));
    l.rounds.forEach((q) => ask(q, i, l.timerSec, false));
    ask(episode.bonus[i], i, episode.bonusTimerSec, true);
  });
  push({kind: 'ranks'}, Math.max(12, sec('scoreboard') + sec('outro') + 3));
  return out;
};

export const scenes = build();
export const totalFrames = scenes.reduce((n, s) => n + s.frames, 0);
