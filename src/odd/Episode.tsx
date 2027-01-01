import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useKitFonts} from '../kit/tokens';
import {Background, FONT, GOLD as CYAN, RED, glass, pop} from '../dontsay/ui';
import {BonusStage, headlineFor} from './Bonus';
import {Intro} from './Intro';
import {Music} from './Music';
import {FPS, HOOK, INTRO, ROUNDS, STARTS, cardSec, roundFrames, voiceCues, hasVoice} from './data';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const RoundView: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame();
  const r = ROUNDS[i];
  const lead = cardSec(r);
  const t = frame / FPS - lead;
  const {cols, rows, timer, odd} = r;
  const revealAt = INTRO + timer;
  const left = Math.min(timer, Math.max(0, revealAt - t));
  const k = t < revealAt ? 0 : pop(t, revealAt, 0.5, 0.28);
  const dim = clamp01(k);
  const gap = 14;
  const size = Math.min((1180 - gap * (cols - 1)) / cols, (560 - gap * (rows - 1)) / rows);
  const x0 = (1280 - cols * size - (cols - 1) * gap) / 2;
  const y0 = 124 + (560 - rows * size - (rows - 1) * gap) / 2;
  const id = String(r.n).padStart(2, '0');
  const headline = headlineFor(r, t, revealAt);
  const pill: React.CSSProperties = {...glass(999), position: 'absolute', top: 24, height: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700};
  if (t < 0) {
    const inK = pop(t + lead, 0, 0.5, 0.25);
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp01(-t / 0.2)}}>
        <div style={{...glass(48), width: 860, padding: '56px 40px', textAlign: 'center', transform: `scale(${0.85 + 0.15 * inK})`, opacity: clamp01(inK)}}>
          <div style={{fontSize: 40, fontWeight: 800, color: '#FFD23F', letterSpacing: 4}}>{r.label.toUpperCase()}</div>
          <div style={{fontSize: 60, fontWeight: 800, marginTop: 18}}>{r.title}</div>
          <div style={{fontSize: 30, marginTop: 20, color: CYAN}}>{r.rule}</div>
        </div>
        <Audio src={staticFile('sfx-odd/swish.wav')} volume={0.6} />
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
      {r.bonus ? <BonusStage r={r} t={t} revealAt={revealAt} /> : Array.from({length: cols * rows}, (_, c) => {
        const isOdd = odd.includes(c);
        const col = c % cols;
        const row = Math.floor(c / cols);
        const enter = pop(t, (col + row) * 0.035, 0.45, 0.2);
        const scale = (0.7 + 0.3 * enter) * (isOdd ? 1 + 0.22 * k : 1 - 0.04 * dim);
        return (
          <div key={c} style={{
            ...glass(size * 0.2), position: 'absolute', width: size, height: size, boxSizing: 'border-box',
            left: x0 + col * (size + gap), top: y0 + row * (size + gap),
            transform: `scale(${scale})`, zIndex: isOdd ? 2 : 1,
            opacity: clamp01(enter) * (isOdd ? 1 : 1 - 0.72 * dim),
            ...(isOdd && dim > 0 ? {boxShadow: '0 18px 44px rgba(0,0,0,0.5)', background: '#17284f'} : {}),
          }}>
            <Img src={staticFile(`odd-cut/${id}${isOdd ? 'b' : 'a'}.png`)} style={{position: 'absolute', inset: '7%', width: '86%', height: '86%', objectFit: 'contain'}} />
          </div>
        );
      })}
      {[3, 2, 1].map((s) => (
        <Sequence key={s} from={Math.round(((revealAt - s) + lead) * FPS)} durationInFrames={FPS}>
          <Audio src={staticFile('sfx-odd/pop.wav')} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={Math.round((revealAt + lead) * FPS)}><Audio src={staticFile('sfx-odd/reveal-soft.wav')} volume={0.6} /></Sequence>
    </>
  );
};

export const OddOneOut: React.FC<{voice?: boolean}> = ({voice = true}) => {
  useKitFonts();
  const t = useCurrentFrame() / FPS;
  const {width} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#060814'}}>
      <div style={{position: 'absolute', width: 1280, height: 720, transform: `scale(${width / 1280})`, transformOrigin: '0 0', overflow: 'hidden', color: '#fff', fontFamily: FONT}}>
        <Background t={t} accent={CYAN} frame={false} />
        <Music voice={voice} />
        <Sequence durationInFrames={Math.round(HOOK * FPS)} layout="none">
          <Intro t={t} length={HOOK} />
          {voice && hasVoice('hook') && <Sequence from={Math.round(0.2 * FPS)} layout="none"><Audio src={staticFile('voiceover-odd/hook.mp3')} /></Sequence>}
        </Sequence>
        {ROUNDS.map((r, i) => (
          <Sequence key={r.key} from={STARTS[i]} durationInFrames={roundFrames(r)} layout="none">
            <RoundView i={i} />
            {voice && voiceCues(r).map((c) => (
              <Sequence key={c.id} from={Math.round(c.at * FPS)} layout="none">
                <Audio src={staticFile(`voiceover-odd/${c.id}.mp3`)} />
              </Sequence>
            ))}
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
