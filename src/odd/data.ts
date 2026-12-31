import voice from './voice.json';
export const FPS = 60;
export const INTRO = 0.8;
export const REVEAL = 2.8;
/** Bonus rounds open with a rule card so viewers know the trick before the timer starts. */
export const BONUS_CARD = 2.2;
export const HOOK = 5; // intro before puzzle 1, seconds
export const LEVELS = [
  {cols: 3, rows: 3, timer: 6},
  {cols: 4, rows: 3, timer: 6},
  {cols: 4, rows: 4, timer: 7},
  {cols: 5, rows: 4, timer: 8},
  {cols: 6, rows: 4, timer: 10},
];
/** odd = fixed tile index, left to right then top to bottom. Chosen once at random, never changes between renders. */
export const PUZZLES = [
  // Level 1: 9 tiles, odd positions are all different
  {n: 1, level: 0, odd: 5}, {n: 2, level: 0, odd: 0}, {n: 3, level: 0, odd: 6}, {n: 4, level: 0, odd: 7}, {n: 5, level: 0, odd: 1}, {n: 6, level: 0, odd: 4}, {n: 7, level: 0, odd: 3}, {n: 8, level: 0, odd: 8}, {n: 9, level: 0, odd: 2},
  // Level 2: 12 tiles, odd positions are all different
  {n: 10, level: 1, odd: 2}, {n: 11, level: 1, odd: 0}, {n: 12, level: 1, odd: 3}, {n: 13, level: 1, odd: 7}, {n: 14, level: 1, odd: 1}, {n: 15, level: 1, odd: 9}, {n: 16, level: 1, odd: 11}, {n: 17, level: 1, odd: 4}, {n: 18, level: 1, odd: 10},
  // Level 3: 16 tiles, odd positions are all different
  {n: 19, level: 2, odd: 11}, {n: 20, level: 2, odd: 14}, {n: 21, level: 2, odd: 7}, {n: 22, level: 2, odd: 12}, {n: 23, level: 2, odd: 10}, {n: 24, level: 2, odd: 15}, {n: 25, level: 2, odd: 4}, {n: 26, level: 2, odd: 0}, {n: 27, level: 2, odd: 2},
  // Level 4: 20 tiles, odd positions are all different
  {n: 28, level: 3, odd: 13}, {n: 29, level: 3, odd: 0}, {n: 30, level: 3, odd: 7}, {n: 31, level: 3, odd: 1}, {n: 32, level: 3, odd: 16}, {n: 33, level: 3, odd: 17}, {n: 34, level: 3, odd: 14}, {n: 35, level: 3, odd: 15}, {n: 36, level: 3, odd: 12},
  // Level 5: 24 tiles, odd positions are all different
  {n: 37, level: 4, odd: 16}, {n: 38, level: 4, odd: 20}, {n: 39, level: 4, odd: 19}, {n: 40, level: 4, odd: 3}, {n: 41, level: 4, odd: 8}, {n: 42, level: 4, odd: 21}, {n: 43, level: 4, odd: 23}, {n: 44, level: 4, odd: 0}, {n: 45, level: 4, odd: 5},
];

export type Round = {
  key: string; label: string; title: string; done: string; bonus: boolean;
  /** Picture number: tiles use public/odd-cut/NNa.png, the odd tile NNb.png . */
  n: number; cols: number; rows: number; timer: number;
  /** Fixed odd tile indexes. */
  odd: number[]; mode?: 'vanish' | 'cups' | 'count' | 'pair' | 'scramble';
  /** bonus only: line on the rule card. */
  rule?: string;
};

const puzzleRounds = (level: number): Round[] =>
  PUZZLES.filter((p) => p.level === level).map((p) => ({
    key: `p${p.n}`, label: `Level ${level + 1}`, title: 'Spot the odd one out', done: 'There it is!', bonus: false,
    n: p.n, ...LEVELS[level], odd: [p.odd],
  }));

/** One mini game after each level. */
export const BONUS: Round[] = [
  {key: 'b1', label: 'Bonus 1', title: 'What vanished?', done: 'Here it is!', rule: 'Memorise 8 pictures. One will disappear.', bonus: true, mode: 'vanish', timer: 10, n: 0, cols: 1, rows: 1, odd: []},
  {key: 'b2', label: 'Bonus 2', title: 'Follow the star', done: 'Found it!', rule: 'It hides under a cup. Do not blink!', bonus: true, mode: 'cups', timer: 11, n: 0, cols: 1, rows: 1, odd: []},
  {key: 'b3', label: 'Bonus 3', title: 'Count the bees', done: 'Counted!', rule: 'Only the bees. Ignore everything else.', bonus: true, mode: 'count', timer: 10, n: 0, cols: 1, rows: 1, odd: []},
  {key: 'b4', label: 'Bonus 4', title: 'Find the only pair', done: 'There they are!', rule: 'Just one picture appears twice.', bonus: true, mode: 'pair', timer: 10, n: 0, cols: 1, rows: 1, odd: []},
  {key: 'b5', label: 'Bonus 5', title: 'What is this picture?', done: 'Solved!', rule: 'Guess before the pieces fall into place.', bonus: true, mode: 'scramble', timer: 8, n: 0, cols: 1, rows: 1, odd: []},
];

export const ROUNDS: Round[] = [0, 1, 2, 3, 4].flatMap((l) => [...puzzleRounds(l), BONUS[l]]);
// Voice clips (public/voiceover-odd). A round only stretches when its line needs the room.
const VOICE = voice as Record<string, number>;
/** Clip length, or 0 when it has not been recorded: that line is skipped and the default timing stays. */
const len = (id: string) => VOICE[id] ?? 0;
export const hasVoice = (id: string) => id in VOICE;
export const VOICE_REVEAL_DELAY = 0.3;
const idOf = (r: Round) => (r.bonus ? r.key : `q${String(r.n).padStart(2, '0')}`);
export const cardSec = (r: Round) => (r.bonus ? Math.max(BONUS_CARD, len(`${r.key}_intro`) + 0.2) : 0);
export const revealSec = (r: Round) => Math.max(REVEAL, VOICE_REVEAL_DELAY + len(`${idOf(r)}_reveal`) + 0.15);
export const roundFrames = (r: Round) => Math.round((cardSec(r) + INTRO + r.timer + revealSec(r)) * FPS);

/** Voice cues for one round, in seconds from the round's start. */
export const voiceCues = (r: Round) => allCues(r).filter((c) => hasVoice(c.id));
const allCues = (r: Round): {id: string; at: number}[] => {
  const lead = cardSec(r);
  const reveal = {id: `${idOf(r)}_reveal`, at: lead + INTRO + r.timer + VOICE_REVEAL_DELAY};
  if (r.bonus) {
    const ask = ({vanish: 5.8, cups: 8.2, count: 9} as Record<string, number>)[r.mode as string];
    return [{id: `${r.key}_intro`, at: 0.1}, ...(ask ? [{id: `${r.key}_ask`, at: lead + ask}] : []), reveal];
  }
  const level = r.n > 1 && (r.n - 1) % 9 === 0 ? `l${(r.n - 1) / 9 + 1}_intro` : null;
  const readAt = level ? 0.1 + len(level) + 0.1 : 0.15;
  return [...(level ? [{id: level, at: 0.1}] : []), {id: `${idOf(r)}_read`, at: readAt}, reveal];
};
export const STARTS = ROUNDS.reduce<number[]>((a, r, i) => [...a, i ? a[i - 1] + roundFrames(ROUNDS[i - 1]) : Math.round(HOOK * FPS)], []);
export const TOTAL = STARTS[ROUNDS.length - 1] + roundFrames(ROUNDS[ROUNDS.length - 1]);
