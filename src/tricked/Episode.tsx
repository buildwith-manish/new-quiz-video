import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Box, enterStyle, FONT, glass, Lock, pop} from '../dontsay/ui';
import {useKitFonts} from '../kit/tokens';
import {QuizMatrixBadge} from '../quiz/components/hud';
import {clamp01} from '../quiz/components/fx/rand';
import {SfxTrack, type SfxEvent} from '../quiz/sound/SfxTrack';
import {createQuizTheme} from '../quiz/theme';
import {musicVolume} from './music';
import {cuesFor, episode, FPS, HOOK, scenes, type Scene} from './timeline';

export const CYAN = '#38E1FF';
export const NAVY = '#0A1540';
const TRAP = '#FF5A6E';
const INK = '#06102E';

const theme = createQuizTheme({variant: 'dontsay'});
type Ask = Extract<Scene, {kind: 'question'}>;

const Background: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 75% at 50% 45%, #15296B 0%, ${NAVY} 55%, #050A22 100%)`}}>
    {[0, 1].map((i) => (
      <div key={i} style={{position: 'absolute', width: 560, height: 560, borderRadius: '50%', left: (i ? 800 : -90) + 50 * Math.sin(t * 0.25 + i * 3), top: (i ? 320 : -180) + 36 * Math.cos(t * 0.2 + i), background: `radial-gradient(circle, ${CYAN}24, transparent 68%)`}} />
    ))}
  </AbsoluteFill>
);

const CARD = {x: 340, y: 316, w: 600, h: 250};

/** A hidden answer: locked until the reveal, then it springs forward. */
const Hidden: React.FC<{t: number; since: number; text: string; x: number; y: number; w: number; h: number; size: number; delay: number}> = ({t, since, text, x, y, w, h, size, delay}) => {
  const shown = since >= 0;
  const k = pop(since, 0, 0.55, 0.32);
  return (
    <Box x={x} y={y} w={w} h={h} style={enterStyle(t, 0.25 + delay, 40)}>
      {shown ? (
        <div style={{width: '100%', height: '100%', borderRadius: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px', background: 'linear-gradient(180deg, #F2FDFF, #9EEBFF)', color: INK, fontSize: size, fontWeight: 800, lineHeight: 1.08, transform: `scale(${0.75 + 0.29 * k})`, boxShadow: `0 0 0 6px ${CYAN}, 0 28px 70px ${CYAN}66`}}>
          {text}
        </div>
      ) : (
        <div style={{...glass(44), width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <Lock size={Math.min(84, h * 0.36)} />
          <div style={{fontSize: 26, fontWeight: 700, opacity: 0.8}}>My answer</div>
        </div>
      )}
    </Box>
  );
};

const QuestionScene: React.FC<{s: Ask; t: number}> = ({s, t}) => {
  const {q} = s;
  const since = t - s.revealAt;
  const left = Math.min(s.timerSec, s.revealAt - t);
  const rule = q.banned ? `Banned: ${q.banned.join(', ')}` : q.rule;
  const count = q.answers.length;
  return (
    <>
      <Box x={56} y={44} w={330} h={52} style={{...glass(26), fontSize: 24, fontWeight: 700, gap: 10}}>
        <span style={{color: CYAN}}>Level {s.level + 1}</span>
        {episode.levels[s.level].name}
      </Box>
      <Box x={404} y={44} w={150} h={52} style={{...glass(26), fontSize: 24, fontWeight: 800, ...(s.bonus ? {background: CYAN, color: INK} : null)}}>
        {s.bonus ? 'Bonus' : `${q.n} / 45`}
      </Box>
      <Box x={90} y={118} w={1100} h={rule || q.score ? 112 : 158} style={{padding: '0 20px', fontSize: q.prompt.length <= 34 ? 56 : 44, fontWeight: 800, lineHeight: 1.12, ...enterStyle(t, 0.05)}}>
        {q.prompt}
      </Box>
      {(rule || q.score) && (
        <Box x={90} y={232} w={1100} h={46} style={enterStyle(t, 0.18)}>
          <div style={{...glass(23, rule ? '255,90,110' : '56,225,255'), padding: '7px 26px', fontSize: 26, fontWeight: 700}}>{rule ?? `${q.title}: ${q.score === 'same' ? 'same' : 'different'} = 1 point`}</div>
        </Box>
      )}
      {q.answers.map((a, i) =>
        count === 1 ? (
          <Hidden key={a} t={t} since={since} text={a} {...CARD} size={a.length <= 7 ? 108 : 84} delay={0} />
        ) : (
          <Hidden key={a} t={t} since={since - i * 0.35} text={a} x={640 - (count * 360 - 30) / 2 + i * 360} y={CARD.y} w={330} h={CARD.h} size={a.length <= 6 ? 66 : 52} delay={i * 0.1} />
        ),
      )}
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

/** Intro: a practice round first (ask, count, trick), then the title and the stakes. Beats are in timeline.ts. */
const Hook: React.FC<{t: number}> = ({t}) => {
  const since = t - HOOK.reveal;
  if (t < HOOK.title) {
    const left = Math.ceil(HOOK.reveal - t);
    const out = clamp01((t - (HOOK.title - 0.25)) / 0.25);
    return (
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `scale(${1 + 0.08 * out})`}}>
        <Box x={90} y={70} w={1100} h={50} style={{fontSize: 34, fontWeight: 700, color: CYAN, ...enterStyle(t, 0)}}>Quick test. Say it out loud.</Box>
        <Box x={90} y={140} w={1100} h={140} style={{fontSize: 82, fontWeight: 800, ...enterStyle(t, 0.2, 30)}}>Name a color.</Box>
        <Hidden t={t} since={since} text="Blue" {...CARD} size={128} delay={0.1} />
        {since < 0 ? (
          t > HOOK.reveal - 3 && (
            <Box key={left} x={540} y={595} w={200} h={90} style={{fontSize: 80, fontWeight: 800, color: CYAN, transform: `scale(${1.5 - 0.5 * pop(t, Math.max(0.4, HOOK.reveal - left), 0.35, 0.3)})`}}>{Math.min(3, left)}</Box>
          )
        ) : (
          <Box x={240} y={604} w={800} h={70} style={{...glass(35, '255,90,110'), fontSize: 36, fontWeight: 800, ...enterStyle(since, 0.45, 30)}}>Said blue? You got tricked.</Box>
        )}
      </div>
    );
  }
  const u = t - HOOK.title;
  const word = (text: string, at: number, y: number, color: string) => (
    <Box x={90} y={y} w={1100} h={150} style={{fontSize: 146, fontWeight: 800, color, lineHeight: 1, opacity: clamp01(pop(u, at, 0.3, 0) * 1.5), transform: `scale(${2.2 - 1.2 * pop(u, at, 0.5, 0.25)})`}}>{text}</Box>
  );
  return (
    <>
      {word('Don’t Get', 0, 105, '#fff')}
      {word('Tricked!', 0.3, 255, CYAN)}
      <Box x={90} y={440} w={1100} h={60} style={{fontSize: 38, fontWeight: 700, ...enterStyle(u, 0.9)}}>I’ve already picked. Don’t say what I say.</Box>
      {['45 questions', '5 bonus rounds', '50 points'].map((label, i) => (
        <Box key={label} x={190 + i * 310} y={546} w={280} h={76} style={{...glass(38, '56,225,255'), fontSize: 32, fontWeight: 800, ...enterStyle(u, 1.5 + i * 0.25, 40)}}>{label}</Box>
      ))}
    </>
  );
};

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
  if (s.kind === 'hook') {
    return [
      ...[3, 2, 1].map((n): SfxEvent => ({sfx: n === 1 ? 'tick-urgent' : 'tick', at: HOOK.reveal - n, volume: 0.6})),
      {sfx: 'reveal-soft', at: HOOK.reveal},
      {sfx: 'thump', at: HOOK.reveal + 0.45, volume: 0.5},
      {sfx: 'whoosh', at: HOOK.title - 0.2, volume: 0.6},
      {sfx: 'thump', at: HOOK.title + 0.3, volume: 0.6},
    ];
  }
  if (s.kind !== 'question') return [{sfx: 'swoosh-soft', at: 0, volume: 0.5}];
  const out: SfxEvent[] = [{sfx: 'swoosh-soft', at: 0, volume: 0.45}];
  for (let left = 3; left >= 1; left--) out.push({sfx: left === 1 ? 'tick-urgent' : 'tick', at: s.revealAt - left, volume: 0.6});
  out.push({sfx: 'reveal-soft', at: s.revealAt, volume: 0.45});
  return out;
};

export const Tricked: React.FC<{voice?: boolean}> = ({voice = true}) => {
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
        {((s.kind === 'hook' && t >= HOOK.title) || s.kind === 'ranks') && <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', left: 36, top: 30, width: 96, height: 96}} />}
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
      {voice && scenes.map((x) =>
        cuesFor(x).map((c) => (
          <Sequence key={c.id} name={c.id} from={x.from + Math.round(c.at * FPS)} layout="none">
            <Audio src={staticFile(`voiceover/${c.id}.mp3`)} />
          </Sequence>
        )),
      )}
      <Audio name="music" src={staticFile('tricked/music.mp3')} loop loopVolumeCurveBehavior="extend" volume={(f) => musicVolume(f, voice)} />
    </AbsoluteFill>
  );
};
