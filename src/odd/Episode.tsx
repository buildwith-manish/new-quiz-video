import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useKitFonts} from '../kit/tokens';
import {Background, FONT, GOLD as CYAN, RED, glass, pop} from '../dontsay/ui';
import {FPS, INTRO, LEVELS, PUZZLES, frames} from './data';

const Puzzle: React.FC<{i: number}> = ({i}) => {
  const t = useCurrentFrame() / FPS;
  const {n, level, odd} = PUZZLES[i];
  const {cols, rows, timer} = LEVELS[level];
  const revealAt = INTRO + timer;
  const left = Math.min(timer, Math.max(0, revealAt - t));
  const k = t < revealAt ? 0 : pop(t, revealAt, 0.5, 0.28);
  const dim = Math.min(1, Math.max(0, k));
  const gap = 14;
  const size = Math.min((1180 - gap * (cols - 1)) / cols, (560 - gap * (rows - 1)) / rows);
  const x0 = (1280 - cols * size - (cols - 1) * gap) / 2;
  const y0 = 124 + (560 - rows * size - (rows - 1) * gap) / 2;
  const id = String(n).padStart(2, '0');
  const pill: React.CSSProperties = {...glass(999), position: 'absolute', top: 24, height: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700};
  return (
    <>
      <div style={{...pill, left: 50, width: 190, fontSize: 28}}>Level {level + 1}</div>
      <div style={{position: 'absolute', left: 260, right: 260, top: 28, textAlign: 'center', fontSize: 42, fontWeight: 700}}>
        {t < revealAt ? 'Spot the odd one out' : 'There it is!'}
      </div>
      <div style={{...pill, right: 50, width: 190, fontSize: 32, color: left <= 3 ? RED : CYAN, fontVariantNumeric: 'tabular-nums'}}>{Math.ceil(left)}s</div>
      <div style={{position: 'absolute', left: 340, top: 94, width: 600, height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.14)'}}>
        <div style={{width: `${(left / timer) * 100}%`, height: '100%', borderRadius: 8, background: left <= 3 ? RED : CYAN}} />
      </div>
      {Array.from({length: cols * rows}, (_, c) => {
        const isOdd = c === odd;
        const enter = pop(t, ((c % cols) + Math.floor(c / cols)) * 0.035, 0.45, 0.2);
        const scale = (0.7 + 0.3 * enter) * (isOdd ? 1 + 0.22 * k : 1 - 0.04 * dim);
        return (
          <div key={c} style={{
            ...glass(size * 0.2), position: 'absolute', width: size, height: size, boxSizing: 'border-box',
            left: x0 + (c % cols) * (size + gap), top: y0 + Math.floor(c / cols) * (size + gap),
            transform: `scale(${scale})`, zIndex: isOdd ? 2 : 1,
            opacity: Math.min(1, Math.max(0, enter)) * (isOdd ? 1 : 1 - 0.72 * dim),
            ...(isOdd && dim > 0 ? {border: `${5 * dim}px solid ${CYAN}`, boxShadow: `0 0 ${36 * dim}px ${CYAN}, 0 18px 44px rgba(0,0,0,0.5)`, background: '#17284f'} : {}),
          }}>
            <Img src={staticFile(`odd-cut/${id}${isOdd ? 'b' : 'a'}.png`)} style={{position: 'absolute', inset: '7%', width: '86%', height: '86%', objectFit: 'contain'}} />
          </div>
        );
      })}
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={Math.round((revealAt - s) * FPS)} durationInFrames={FPS}>
          <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={Math.round(revealAt * FPS)}><Audio src={staticFile('sfx/reveal-soft.wav')} /></Sequence>
    </>
  );
};

export const OddSample: React.FC = () => {
  useKitFonts();
  const t = useCurrentFrame() / FPS;
  const {width} = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#060814'}}>
      <div style={{position: 'absolute', width: 1280, height: 720, transform: `scale(${width / 1280})`, transformOrigin: '0 0', overflow: 'hidden', color: '#fff', fontFamily: FONT}}>
        <Background t={t} accent={CYAN} />
        {PUZZLES.map((p, i) => {
          const start = from;
          from += frames(p.level);
          return (
            <Sequence key={p.n} from={start} durationInFrames={frames(p.level)} layout="none">
              <Puzzle i={i} />
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
