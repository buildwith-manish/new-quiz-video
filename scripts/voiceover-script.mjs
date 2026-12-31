#!/usr/bin/env node
/** Writes public/voiceover/lines.csv (id,text) and docs/voiceover.txt (same lines with [emotion] tags, for ElevenLabs)
 *  from episodes/tricked.json. Clip id = file name (public/voiceover/<id>.mp3). */
import fs from 'fs';

const root = new URL('..', import.meta.url).pathname;
const ep = JSON.parse(fs.readFileSync(`${root}episodes/tricked.json`, 'utf8'));
const pad = (n) => String(n).padStart(2, '0');
const lines = [];
/** parts: [tag, text] pairs spoken as one clip. */
const add = (id, ...parts) => lines.push({id, parts});

add('hook', ['excited', 'Quick test. Name a color!']);
add('hook_reveal', ['excited', 'Blue!'], ['teasing', 'Gotcha.']);
add('hook_title', ['confident', "Don't Get Tricked! I picked. You dodge. Go!"]);

const CARD = ['Level one. Warm up!', 'Level two. Banned!', 'Level three. Filters!', 'Level four. Speed run!', 'Level five. Final boss!'];
const TAG = ['cheerful', 'confident', 'curious', 'excited', 'dramatic'];
ep.levels.forEach((level, i) => {
  add(`l${i + 1}_intro`, [TAG[i], CARD[i]]);
  for (const q of level.rounds) {
    add(`q${pad(q.n)}_read`, [TAG[i], q.ask]);
    add(`q${pad(q.n)}_reveal`, ['excited', `${q.answers[0]}!`], ['playful', q.say]);
  }
  const b = ep.bonus[i];
  add(`b${i + 1}_intro`, ['excited', b.ask]);
  add(`b${i + 1}_reveal`, ['excited', `${b.answers.join(', ')}!`], ['playful', b.say]);
});

add('scoreboard', ['warm', 'Score time! Forty-eight or more? Untrickable.']);
add('outro', ['cheerful', 'Comment your score and rank!']);

const csv = (s) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
fs.mkdirSync(`${root}public/voiceover`, {recursive: true});
fs.writeFileSync(`${root}public/voiceover/lines.csv`, 'id,text\n' + lines.map((l) => `${l.id},${csv(l.parts.map((p) => p[1]).join(' '))}`).join('\n') + '\n');
fs.writeFileSync(`${root}docs/voiceover.txt`, lines.map((l) => l.parts.map(([tag, text]) => `[${tag}] ${text}`).join(' ')).join('\n') + '\n');
console.log(`${lines.length} lines`);
