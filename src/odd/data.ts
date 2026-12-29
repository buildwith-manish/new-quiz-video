export const FPS = 60;
export const INTRO = 0.8;
export const REVEAL = 2.8;
export const LEVELS = [
  {cols: 3, rows: 3, timer: 6},
  {cols: 4, rows: 3, timer: 6},
  {cols: 4, rows: 4, timer: 7},
  {cols: 5, rows: 4, timer: 8},
  {cols: 6, rows: 4, timer: 10},
];
/** odd = fixed tile index, left to right then top to bottom. One sample per level until approved. */
export const PUZZLES = [
  {n: 1, level: 0, odd: 5},
  {n: 10, level: 1, odd: 2},
  {n: 19, level: 2, odd: 11},
  {n: 28, level: 3, odd: 13},
  {n: 37, level: 4, odd: 16},
];
export const frames = (level: number) => Math.round((INTRO + LEVELS[level].timer + REVEAL) * FPS);
