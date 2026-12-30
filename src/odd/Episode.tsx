import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useKitFonts} from '../kit/tokens';
import {Background, FONT, GOLD as CYAN, RED, glass, pop} from '../dontsay/ui';
import {BONUS_CARD, FPS, INTRO, ROUNDS, STARTS, roundFrames} from './data';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const RULES = {
  two: 'Two tiles are different. Find both!',
  rotate: 'Keep your eyes on every spin',
  flash: 'You get 3 seconds before they hide',
  mirror: 'One picture faces the wrong way',
  move: 'Track the odd one while it slides',
};

const RoundView: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame();
  const r = ROUNDS[i];
  const lead = r.bonus ? BONUS_CARD : 0;
  const t = frame / FPS - lead;
  const {cols, rows, timer, odd, mode, flash = 0} = r;
  const revealAt = INTRO + timer;
  const left = Math.min(timer, Math.max(0, revealAt - t));
  const k = t < revealAt ? 0 : pop(t, revealAt, 0.5, 0.28);
  const dim = clamp01(k);
  const gap = 14;
  const size = Math.min((1180 - gap * (cols - 1)) / cols, (560 - gap * (rows - 1)) / rows);
  const x0 = (1280 - cols * size - (cols - 1) * gap) / 2;
  const y0 = 124 + (560 - rows * size - (rows - 1) * gap) / 2;
  const id = String(r.n).padStart(2, '0');
  // Flash round: the pictures are covered after `flash` seconds and come back at the reveal.
  const coverAt = INTRO + flash;
  const cover = mode !== 'flash' ? 0 : t < coverAt ? 0 : t < revealAt ? clamp01((t - coverAt) / 0.18) : clamp01(1 - (t - revealAt) / 0.25);
  const headline = t >= revealAt ? r.done : mode === 'flash' ? (t < coverAt ? 'Look fast!' : 'Where was the odd one?') : r.title;
  const pill: React.CSSProperties = {...glass(999), position: 'absolute', top: 24, height: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700};
  if (t < 0) {
    const inK = pop(t + BONUS_CARD, 0, 0.5, 0.25);
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp01(-t / 0.2)}}>
        <div style={{...glass(48), width: 860, padding: '56px 40px', textAlign: 'center', transform: `scale(${0.85 + 0.15 * inK})`, opacity: clamp01(inK), border: `3px solid ${CYAN}`}}>
          <div style={{fontSize: 40, fontWeight: 800, color: '#FFD23F', letterSpacing: 4}}>{r.label.toUpperCase()}</div>
          <div style={{fontSize: 60, fontWeight: 800, marginTop: 18}}>{r.title}</div>
          <div style={{fontSize: 30, marginTop: 20, color: CYAN}}>{RULES[mode!]}</div>
        </div>
        <Audio src={staticFile('sfx/swish.wav')} volume={0.6} />
      </div>
    );
  }
  return (
    <>
      <div style={{...pill, left: 50, width: 190, fontSize: 28, color: r.bonus ? '#FFD23F' : '#fff'}}>{r.label}</div>
      <div style={{position: 'absolute', left: 260, right: 260, top: 28, textAlign: 'center', fontSize: 42, fontWeight: 700}}>{headline}</div>
      <div style={{...pill, right: 50, width: 190, fontSize: 32, color: left <= 3 ? RED : CYAN, fontVariantNumeric: 'tabular-nums'}}>{Math.ceil(left)}s</div>
      <div style={{position: 'absolute', left: 340, top: 94, width: 600, height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.14)'}}>
        <div style={{width: `${(left / timer) * 100}%`, height: '100%', borderRadius: 8, background: left <= 3 ? RED : CYAN}} />
      </div>
      {Array.from({length: cols * rows}, (_, c) => {
        const isOdd = odd.includes(c);
        const col = c % cols;
        const row = Math.floor(c / cols);
        const enter = pop(t, (col + row) * 0.035, 0.45, 0.2);
        const scale = (0.7 + 0.3 * enter) * (isOdd ? 1 + 0.22 * k : 1 - 0.04 * dim);
        // Moving grid: rows slide in opposite directions and the tiles bob; everything settles at the reveal.
        const calm = 1 - dim;
        const mx = mode === 'move' ? 78 * calm * Math.sin(t * 1.15 + row * 1.7) * (row % 2 ? 1 : -1) : 0;
        const my = mode === 'move' ? 6 * calm * Math.sin(t * 1.7 + c * 0.9) : 0;
        // Rotating tiles: each picture turns steadily, then eases to the nearest upright angle at the reveal.
        const spin = (c % 2 ? 1 : -1) * 55 * Math.min(t, revealAt) + c * 47;
        const upright = Math.round(spin / 360) * 360;
        const angle = mode === 'rotate' ? spin + (upright - spin) * dim : 0;
        const src = staticFile(`odd-cut/${id}${isOdd && mode !== 'mirror' ? 'b' : 'a'}.png`);
        const flipped = mode === 'mirror' && isOdd;
        const rot = mode === 'rotate';
        return (
          <div key={c} style={{
            ...glass(size * 0.2), position: 'absolute', width: size, height: size, boxSizing: 'border-box',
            left: x0 + col * (size + gap) + mx, top: y0 + row * (size + gap) + my,
            transform: `scale(${scale})`, zIndex: isOdd ? 2 : 1,
            opacity: clamp01(enter) * (isOdd ? 1 : 1 - 0.72 * dim),
            ...(isOdd && dim > 0 ? {border: `${5 * dim}px solid ${CYAN}`, boxShadow: `0 0 ${36 * dim}px ${CYAN}, 0 18px 44px rgba(0,0,0,0.5)`, background: '#17284f'} : {}),
          }}>
            <Img src={src} style={{
              position: 'absolute', inset: rot ? '14%' : '7%', width: rot ? '72%' : '86%', height: rot ? '72%' : '86%', objectFit: 'contain',
              opacity: 1 - cover, transform: `${flipped ? 'scaleX(-1) ' : ''}rotate(${angle}deg)`,
            }} />
            {cover > 0 && (
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 800, color: CYAN, opacity: cover * 0.9}}>?</div>
            )}
          </div>
        );
      })}
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={Math.round(((revealAt - s) + lead) * FPS)} durationInFrames={FPS}>
          <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
        </Sequence>
      ))}
      {mode === 'flash' && <Sequence from={Math.round((coverAt + lead) * FPS)}><Audio src={staticFile('sfx/swish.wav')} volume={0.6} /></Sequence>}
      <Sequence from={Math.round((revealAt + lead) * FPS)}><Audio src={staticFile('sfx/reveal-soft.wav')} /></Sequence>
    </>
  );
};

export const OddOneOut: React.FC = () => {
  useKitFonts();
  const t = useCurrentFrame() / FPS;
  const {width} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#060814'}}>
      <div style={{position: 'absolute', width: 1280, height: 720, transform: `scale(${width / 1280})`, transformOrigin: '0 0', overflow: 'hidden', color: '#fff', fontFamily: FONT}}>
        <Background t={t} accent={CYAN} />
        {ROUNDS.map((r, i) => (
          <Sequence key={r.key} from={STARTS[i]} durationInFrames={roundFrames(r)} layout="none">
            <RoundView i={i} />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
