import React from 'react';
import {Img, staticFile} from 'remotion';
import {GOLD as CYAN, glass, pop} from '../dontsay/ui';
import {Round} from './data';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (1 - Math.cos(Math.PI * clamp01(v))) / 2;
const pic = (n: number) => staticFile(`odd-cut/${String(n).padStart(2, '0')}a.png`);
const ring: React.CSSProperties = {border: `5px solid ${CYAN}`, boxShadow: `0 0 36px ${CYAN}`, background: '#17284f'};

const Tile: React.FC<{n?: number; x: number; y: number; s: number; style?: React.CSSProperties}> = ({n, x, y, s, style}) => (
  <div style={{...glass(s * 0.2), position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.5, fontWeight: 800, color: CYAN, ...style}}>
    {n ? <Img src={pic(n)} style={{width: '82%', height: '82%', objectFit: 'contain'}} /> : '?'}
  </div>
);
const Caption: React.FC<{text: string; y?: number}> = ({text, y = 640}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontSize: 42, fontWeight: 800, color: '#FFD23F'}}>{text}</div>
);

// 1. What vanished?
const SEEN = [1, 2, 3, 7, 10, 21, 28, 38];
const AFTER = [28, 3, 38, 1, 21, 10, 2];
const GONE = 7;
// 2. Follow the cup: each entry swaps two positions.
const SWAPS = [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2], [0, 1], [0, 2], [1, 2], [0, 1], [0, 2]];
const SWAP_FROM = 2.2;
const SWAP_LEN = 0.6;
// 3. Flying count: 28 = bee (7 of them), 1 = apple, 5 = balloon.
const FLYERS = [28, 1, 5, 28, 1, 28, 5, 28, 1, 5, 28, 1, 28, 5, 1, 28];
// 4. Only one pair: 21 appears twice.
const PAIR = [2, 14, 21, 38, 5, 12, 29, 7, 33, 16, 44, 3, 21, 36, 10];
// 5. Scrambled picture: ORDER[slot] = piece shown there while mixed.
const ORDER = [5, 7, 0, 8, 2, 1, 3, 6, 4];
const PUZZLE_PIC = 44;

export const headlineFor = (r: Round, t: number, revealAt: number) => {
  if (t >= revealAt) return r.done;
  if (r.mode === 'vanish') return t < 4.8 ? 'Memorise these!' : 'Which one vanished?';
  if (r.mode === 'cups') return t < SWAP_FROM ? 'Watch the star' : t < SWAP_FROM + SWAPS.length * SWAP_LEN ? 'Follow it!' : 'Which cup: 1, 2 or 3?';
  if (r.mode === 'count') return t < 9 ? r.title : 'How many bees?';
  return r.title;
};

export const BonusStage: React.FC<{r: Round; t: number; revealAt: number}> = ({r, t, revealAt}) => {
  const done = t >= revealAt;
  const k = done ? pop(t, revealAt, 0.5, 0.28) : 0;

  if (r.mode === 'vanish') {
    const grid = (i: number, count: number) => ({x: 640 + ((i % 4) - (Math.min(4, count - Math.floor(i / 4) * 4) - 1) / 2) * 224, y: 270 + Math.floor(i / 4) * 224});
    if (done) return (<><Tile n={GONE} x={640} y={380} s={340 * k} style={ring} /><Caption text="The house!" /></>);
    const list = t < 4.8 ? SEEN : AFTER;
    const covered = t >= 4.8 && t < 5.8;
    return <>{list.map((n, i) => <Tile key={i} n={covered ? undefined : n} {...grid(i, list.length)} s={204} />)}</>;
  }

  if (r.mode === 'cups') {
    const at = [0, 1, 2];
    const lift = [0, 0, 0];
    const arc = [0, 0, 0];
    const slot = [0, 1, 2].map((p) => p);
    SWAPS.forEach(([a, b], i) => {
      const q = ease((t - SWAP_FROM - i * SWAP_LEN) / SWAP_LEN);
      if (q <= 0) return;
      const ca = slot.indexOf(a);
      const cb = slot.indexOf(b);
      at[ca] = a + (b - a) * q;
      at[cb] = b + (a - b) * q;
      if (q < 1) {
        arc[ca] = -80 * Math.sin(Math.PI * q);
        arc[cb] = 80 * Math.sin(Math.PI * q);
      } else {
        slot[ca] = b;
        slot[cb] = a;
      }
    });
    // Cup 1 holds the star: shown at the start and again at the reveal.
    lift[1] = done ? clamp01(k) : 1 - ease((t - 1.4) / 0.5);
    const x = (p: number) => 340 + p * 300;
    return (
      <>
        {lift[1] > 0.02 && <Img src={pic(21)} style={{position: 'absolute', left: x(at[1]) - 65, top: 420, width: 130, height: 130}} />}
        {[0, 1, 2].map((c) => (
          <svg key={c} width={210} height={230} viewBox="0 0 210 230" style={{position: 'absolute', left: x(at[c]) - 105, top: 320 + arc[c] - 160 * lift[c], zIndex: arc[c] > 0 ? 2 : 1, filter: done && c === 1 ? `drop-shadow(0 0 20px ${CYAN})` : 'drop-shadow(0 14px 18px rgba(0,0,0,0.5))'}}>
            <path d="M48 12H162L198 218H12Z" fill="#FF4D5E" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
            <path d="M34 90H176M25 140H185" stroke="#fff" strokeOpacity={0.55} strokeWidth={10} />
          </svg>
        ))}
        {[0, 1, 2].map((p) => <div key={p} style={{position: 'absolute', left: x(p) - 40, width: 80, top: 575, textAlign: 'center', fontSize: 44, fontWeight: 800, color: CYAN}}>{p + 1}</div>)}
      </>
    );
  }

  if (r.mode === 'count') {
    if (done) return (<>{Array.from({length: 7}, (_, i) => <Tile key={i} n={28} x={160 + i * 160} y={380} s={145 * k} style={ring} />)}<Caption text="7 bees!" y={520} /></>);
    return (
      <>
        {FLYERS.map((n, i) => {
          const q = (t - i * 0.42) / 2.6;
          if (q < 0 || q > 1) return null;
          const dir = i % 2 ? -1 : 1;
          return <Img key={i} src={pic(n)} style={{position: 'absolute', width: 130, height: 130, left: 575 + dir * (q - 0.5) * 1480, top: 140 + (i % 4) * 138 + 14 * Math.sin(q * 12)}} />;
        })}
      </>
    );
  }

  if (r.mode === 'pair') {
    return (
      <>
        {PAIR.map((n, i) => {
          const hit = done && n === 21;
          return <Tile key={i} n={n} x={280 + (i % 5) * 180} y={212 + Math.floor(i / 5) * 180} s={164 * (hit ? 1 + 0.12 * k : 1)} style={hit ? ring : {opacity: done ? 0.25 : 1}} />;
        })}
      </>
    );
  }

  // scramble
  const s = 176;
  const gap = 10 * (1 - clamp01(k));
  const left = 640 - (3 * s + 2 * gap) / 2;
  return (
    <>
      {ORDER.map((piece, slot) => {
        const q = done ? clamp01(k) : 0;
        const col = (slot % 3) + ((piece % 3) - (slot % 3)) * q;
        const row = Math.floor(slot / 3) + (Math.floor(piece / 3) - Math.floor(slot / 3)) * q;
        return (
          <div key={piece} style={{position: 'absolute', left: left + col * (s + gap), top: 122 + row * (s + gap), width: s, height: s, overflow: 'hidden', background: '#26386b', borderRadius: 14 * (1 - q), transform: `rotate(${((piece % 3) + 1) * 90 * (1 - q)}deg)`}}>
            <Img src={pic(PUZZLE_PIC)} style={{position: 'absolute', width: 3 * s, height: 3 * s, maxWidth: 'none', left: -(piece % 3) * s, top: -Math.floor(piece / 3) * s}} />
          </div>
        );
      })}
      {done && <Caption text="It’s a parrot!" y={662} />}
    </>
  );
};
