import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Box, enterStyle, FONT, glass, pop} from '../dontsay/ui';
import {useKitFonts} from '../kit/tokens';
import {QuizMatrixBadge} from '../quiz/components/hud';
import {clamp01} from '../quiz/components/fx/rand';
import {SfxTrack, type SfxEvent} from '../quiz/sound/SfxTrack';
import {createQuizTheme} from '../quiz/theme';
import {episode, FPS, scenes, type Scene} from './timeline';

export const CYAN = '#38E1FF';
export const NAVY = '#0A1540';
const TRAP = '#FF5A6E';
const INK = '#06102E';
/** Music placeholder: put a NEW track in public/tricked/ and set e.g. 'tricked/music.mp3'. null = no music. */
const MUSIC: string | null = null;

const theme = createQuizTheme({variant: 'dontsay'});
type Ask = Extract<Scene, {kind: 'question'}>;

const Background: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 75% at 50% 45%, #15296B 0%, ${NAVY} 55%, #050A22 100%)`}}>
    {[0, 1].map((i) => (
      <div key={i} style={{position: 'absolute', width: 560, height: 560, borderRadius: '50%', left: (i ? 800 : -90) + 50 * Math.sin(t * 0.25 + i * 3), top: (i ? 320 : -180) + 36 * Math.cos(t * 0.2 + i), background: `radial-gradient(circle, ${CYAN}24, transparent 68%)`}} />
    ))}
  </AbsoluteFill>
);

const Mark: React.FC<{ok: boolean; k: number}> = ({ok, k}) => (
  <svg width={76} height={76} viewBox="0 0 24 24" style={{position: 'absolute', right: -22, top: -26, transform: `scale(${k})`}}>
    <circle cx={12} cy={12} r={11.5} fill={ok ? CYAN : TRAP} />
    <path d={ok ? 'M6.5 12.5l3.6 3.6 7.4-7.8' : 'M8 8l8 8M16 8l-8 8'} fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** One of the two answer cards. `since` = seconds after the reveal (negative before it). */
const Card: React.FC<{t: number; side: 'A' | 'B'; text: string; ok: boolean; since: number; size: number}> = ({t, side, text, ok, since, size}) => {
  const revealed = since >= 0;
  const k = pop(since, 0, 0.55, 0.32);
  const gone = revealed ? clamp01((since - 0.15) / 0.55) : 0;
  const shake = revealed && !ok ? Math.sin(since * 46) * 22 * Math.max(0, 1 - since / 0.6) : 0;
  const lit = revealed && ok;
  const transform = lit
    ? `translateY(${-16 * k}px) scale(${1 + 0.09 * k})`
    : `translateX(${shake}px) scale(${1 - 0.07 * gone})`;
  return (
    <div style={{position: 'absolute', left: side === 'A' ? 90 : 670, top: 306, width: 520, height: 260, zIndex: lit ? 2 : 1, ...enterStyle(t, side === 'A' ? 0.25 : 0.36, 40)}}>
      <div style={{position: 'absolute', inset: 0, transform, opacity: 1 - 0.68 * (ok ? 0 : gone)}}>
        <div
          style={{
            ...glass(44),
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px 30px 0',
            fontSize: size, fontWeight: 800, lineHeight: 1.08,
            ...(lit ? {background: 'linear-gradient(180deg, #F2FDFF, #9EEBFF)', color: INK, boxShadow: `0 0 0 6px ${CYAN}, 0 28px 70px ${CYAN}66`} : null),
            ...(revealed && !ok ? {borderColor: TRAP} : null),
          }}
        >
          {text}
        </div>
        <div style={{position: 'absolute', left: 22, top: 20, width: 58, height: 58, borderRadius: 18, background: lit ? INK : CYAN, color: lit ? CYAN : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800}}>{side}</div>
        {revealed && <Mark ok={ok} k={pop(since, 0.08, 0.4, 0.35)} />}
      </div>
    </div>
  );
};

const QuestionScene: React.FC<{s: Ask; t: number}> = ({s, t}) => {
  const {q} = s;
  const since = t - s.revealAt;
  const left = Math.min(s.timerSec, s.revealAt - t);
  const rule = q.banned ? `Banned: ${q.banned.join(', ')}` : q.rule;
  const a = q.side === 'A' ? q.correct : q.trap;
  const b = q.side === 'B' ? q.correct : q.trap;
  /** Same size on both cards, so the type never hints at the answer. */
  const longest = Math.max(a.length, b.length);
  const size = longest <= 5 ? 92 : longest <= 9 ? 72 : 56;
  return (
    <>
      <Box x={56} y={44} w={330} h={52} style={{...glass(26), fontSize: 24, fontWeight: 700, gap: 10}}>
        <span style={{color: CYAN}}>Level {s.level + 1}</span>
        {episode.levels[s.level].name}
      </Box>
      <Box x={404} y={44} w={150} h={52} style={{...glass(26), fontSize: 24, fontWeight: 800, ...(s.bonus ? {background: CYAN, color: INK} : null)}}>
        {s.bonus ? 'Bonus' : `${q.n} / 45`}
      </Box>
      <Box x={90} y={118} w={1100} h={rule ? 112 : 158} style={{padding: '0 20px', fontSize: q.prompt.length <= 30 ? 58 : 44, fontWeight: 800, lineHeight: 1.12, ...enterStyle(t, 0.05)}}>
        {q.prompt}
      </Box>
      {rule && (
        <Box x={90} y={230} w={1100} h={46} style={enterStyle(t, 0.18)}>
          <div style={{...glass(23, '255,90,110'), padding: '7px 26px', fontSize: 26, fontWeight: 700}}>{rule}</div>
        </Box>
      )}
      <Card t={t} side="A" text={a} ok={q.side === 'A'} since={since} size={size} />
      <Card t={t} side="B" text={b} ok={q.side === 'B'} since={since} size={size} />
      {since < 0 ? (
        <div style={{opacity: clamp01((t - s.timerAt + 0.3) / 0.3)}}>
          <div style={{position: 'absolute', left: 170, top: 624, width: 840, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
            <div style={{width: `${clamp01(left / s.timerSec) * 100}%`, height: '100%', borderRadius: 9, background: left <= 3 ? TRAP : CYAN}} />
          </div>
          <Box x={1030} y={600} w={80} h={66} style={{fontSize: 56, fontWeight: 800, color: left <= 3 ? TRAP : CYAN, fontVariantNumeric: 'tabular-nums'}}>{Math.ceil(left)}</Box>
        </div>
      ) : (
        <Box x={140} y={602} w={1000} h={68} style={{...glass(34), fontSize: 32, fontWeight: 700, ...enterStyle(since, 0.3, 26)}}>
          {q.why}
        </Box>
      )}
    </>
  );
};

const Hook: React.FC<{t: number}> = ({t}) => (
  <>
    <Box x={90} y={140} w={1100} h={250} style={{flexDirection: 'column', fontSize: 112, fontWeight: 800, lineHeight: 1.05, ...enterStyle(t, 0.1, 40)}}>
      <div>Don’t Get</div>
      <div style={{color: CYAN}}>Tricked!</div>
    </Box>
    <Box x={140} y={440} w={1000} h={60} style={{fontSize: 38, fontWeight: 700, ...enterStyle(t, 1)}}>Two cards. One is a trap.</Box>
    <Box x={140} y={510} w={1000} h={60} style={{fontSize: 32, fontWeight: 600, opacity: 0.85}}>
      <div style={enterStyle(t, 2)}>One point for every right card. 50 to win.</div>
    </Box>
  </>
);

const LevelCard: React.FC<{t: number; level: number}> = ({t, level}) => (
  <Box x={240} y={170} w={800} h={380} style={{...glass(56), flexDirection: 'column', gap: 24, ...enterStyle(t, 0, 50)}}>
    <div style={{fontSize: 36, fontWeight: 700, color: CYAN}}>Level {level + 1}</div>
    <div style={{fontSize: 92, fontWeight: 800}}>{episode.levels[level].name}</div>
    <div style={{fontSize: 30, fontWeight: 600, opacity: 0.85}}>{episode.levels[level].timerSec} second timer</div>
  </Box>
);

const Ranks: React.FC<{t: number}> = ({t}) => (
  <>
    <Box x={140} y={70} w={1000} h={90} style={{fontSize: 60, fontWeight: 800, ...enterStyle(t, 0)}}>Your score out of 50</Box>
    {episode.ranks.map(([lo, hi, name], i) => (
      <Box key={name} x={290} y={190 + i * 90} w={700} h={76} style={{...glass(28), justifyContent: 'space-between', padding: '0 36px', fontSize: 34, fontWeight: 800, ...enterStyle(t, 0.4 + i * 0.25)}}>
        <span>{name}</span>
        <span style={{color: CYAN, fontVariantNumeric: 'tabular-nums'}}>
          {lo}–{hi}
        </span>
      </Box>
    ))}
    <Box x={140} y={650} w={1000} h={44} style={{fontSize: 28, fontWeight: 600, ...enterStyle(t, 2)}}>Comment your score and rank.</Box>
  </>
);

const sfxFor = (s: Scene): SfxEvent[] => {
  if (s.kind !== 'question') return [{sfx: 'swoosh-soft', at: 0, volume: 0.5}];
  const out: SfxEvent[] = [{sfx: 'swoosh-soft', at: 0, volume: 0.45}];
  for (let left = 3; left >= 1; left--) out.push({sfx: left === 1 ? 'tick-urgent' : 'tick', at: s.revealAt - left, volume: 0.6});
  out.push({sfx: 'reveal-soft', at: s.revealAt}, {sfx: 'thump', at: s.revealAt + 0.15, volume: 0.35});
  return out;
};

export const Tricked: React.FC = () => {
  useKitFonts();
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const s = scenes.find((x) => frame < x.from + x.frames) ?? scenes[scenes.length - 1];
  const t = (frame - s.from) / FPS;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <div style={{position: 'absolute', width: 1280, height: 720, transform: `scale(${width / 1280})`, transformOrigin: '0 0', overflow: 'hidden', color: '#fff', fontFamily: FONT}}>
        <Background t={frame / FPS} />
        <div style={{position: 'absolute', inset: 0}}>
          {s.kind === 'hook' && <Hook t={t} />}
          {s.kind === 'level' && <LevelCard t={t} level={s.level} />}
          {s.kind === 'question' && <QuestionScene key={s.from} s={s} t={t} />}
          {s.kind === 'ranks' && <Ranks t={t} />}
        </div>
        {(s.kind === 'hook' || s.kind === 'ranks') && <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', left: 36, top: 30, width: 96, height: 96}} />}
      </div>
      {(s.kind === 'question' || s.kind === 'level') && (
        <div style={{position: 'absolute', right: 112, top: 96}}>
          <QuizMatrixBadge theme={theme} frame={frame} since={scenes[1].from / FPS} height={45} quiz="QUIZ" matrix="MATRIX" />
        </div>
      )}
      {scenes.map((x) => (
        <Sequence key={x.from} from={x.from} durationInFrames={x.frames} layout="none">
          <SfxTrack events={sfxFor(x)} fps={FPS} />
        </Sequence>
      ))}
      {MUSIC && <Audio src={staticFile(MUSIC)} loop volume={0.18} />}
    </AbsoluteFill>
  );
};
