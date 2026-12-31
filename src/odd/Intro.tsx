import React from 'react';
import {Audio, Img, Sequence, staticFile} from 'remotion';
import {glass, pop} from '../dontsay/ui';
import {FPS} from './data';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const COLS = 6;
const ODD = 10; // the purple balloon
const FIND = 1.7; // it lights up
const TITLE = 2.7; // the wall gives way to the title

const Sfx: React.FC<{at: number; name: string; volume: number}> = ({at, name, volume}) => (
  <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`sfx-odd/${name}.wav`)} volume={volume} /></Sequence>
);

// Cold open: find the purple balloon, then the title, then into puzzle 1.
export const Intro: React.FC<{t: number; length: number}> = ({t, length}) => {
  const found = t < FIND ? 0 : clamp01(pop(t, FIND, 0.5, 0.28));
  const leave = clamp01((t - TITLE) / 0.3);
  const out = clamp01((length - t) / 0.3);
  const word = (text: string, at: number, color: string, size: number) => {
    const k = pop(t, at, 0.45, 0.3);
    return <div style={{fontSize: size, fontWeight: 900, lineHeight: 1.05, color, opacity: clamp01(k * 2), transform: `scale(${1.5 - 0.5 * k})`, textShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{text}</div>;
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      {leave < 1 && Array.from({length: COLS * 3}, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const inK = pop(t, (col + row) * 0.06, 0.4, 0.3);
        const hit = i === ODD;
        return (
          <div key={i} style={{...glass(34), position: 'absolute', left: 133 + col * 172, top: 170 + row * 172, width: 154, height: 154, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: clamp01(inK * 2) * (hit ? 1 : 1 - 0.75 * found) * (1 - leave), transform: `scale(${inK * (hit ? 1 + 0.25 * found : 1 - 0.3 * leave)})`, zIndex: hit ? 1 : 0, ...(hit && found > 0 ? {background: '#17284f'} : {})}}>
            <Img src={staticFile(`odd-cut/05${hit ? 'a' : 'b'}.png`)} style={{width: '80%', height: '80%', objectFit: 'contain'}} />
          </div>
        );
      })}
      {t < TITLE && <div style={{position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center', fontSize: 54, fontWeight: 800, color: t < FIND ? '#fff' : '#FFD23F', opacity: 1 - leave}}>{t < FIND ? 'Can you find it?' : 'Too easy?'}</div>}
      {t >= TITLE && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center'}}>
          {word('SPOT THE', TITLE + 0.05, '#fff', 110)}
          {word('ODD ONE OUT', TITLE + 0.3, '#FFD23F', 150)}
          <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 56}}>
            {['45 puzzles', '5 bonus games', '5 levels'].map((s, i) => (
              <div key={s} style={{...glass(999), padding: '18px 36px', fontSize: 36, fontWeight: 700, color: '#fff', transform: `scale(${pop(t, TITLE + 0.8 + i * 0.18, 0.4, 0.3)})`}}>{s}</div>
            ))}
          </div>
        </div>
      )}
      <Sfx at={0.05} name="swoosh-soft" volume={0.5} />
      <Sfx at={FIND} name="reveal" volume={0.5} />
      <Sfx at={TITLE + 0.05} name="whoosh" volume={0.45} />
      <Sfx at={TITLE + 0.35} name="thump" volume={0.6} />
      <Sfx at={TITLE + 0.8} name="pop" volume={0.35} />
      <Sfx at={length - 0.3} name="swish" volume={0.4} />
    </div>
  );
};
