import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useKitFonts} from '../kit/tokens';
import {FONT} from '../dontsay/ui';

const YELLOW = '#FFD60A';
const ODD = 5;

const word = (size: number, color: string): React.CSSProperties => ({
  fontSize: size, lineHeight: 0.98, fontWeight: 900, color, letterSpacing: -3, whiteSpace: 'nowrap',
  WebkitTextStroke: '14px #050A1C', paintOrder: 'stroke fill', textShadow: '0 12px 0 #050A1C, 0 20px 36px rgba(0,0,0,0.6)',
});

export const OddThumb: React.FC = () => {
  useKitFonts();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 74% 50%, #1D5CC9 0%, #0C2159 38%, #050A1C 78%)', fontFamily: FONT, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'repeating-conic-gradient(from 0deg at 74% 50%, rgba(255,255,255,0.07) 0deg 7deg, transparent 7deg 18deg)'}} />
      <div style={{position: 'absolute', left: 46, top: 62}}>
        <div style={word(108, '#fff')}>SPOT THE</div>
        <div style={word(150, YELLOW)}>ODD</div>
        <div style={word(150, YELLOW)}>ONE OUT</div>
        <div style={{display: 'inline-block', marginTop: 38, padding: '14px 30px', borderRadius: 20, background: '#FF2D55', color: '#fff', fontSize: 40, fontWeight: 900, border: '5px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>CAN YOU PASS LEVEL 5?</div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 100, display: 'grid', gridTemplateColumns: 'repeat(3, 162px)', gap: 14, transform: 'rotate(3deg)'}}>
        {Array.from({length: 9}, (_, i) => (
          <div key={i} style={{width: 162, height: 162, borderRadius: 34, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 28px rgba(0,0,0,0.45)'}}>
            <Img src={staticFile(`odd-cut/20${i === ODD ? 'b' : 'a'}.png`)} style={{width: '94%', height: '94%', objectFit: 'contain'}} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', right: 26, top: 24, padding: '10px 26px', borderRadius: 999, background: YELLOW, color: '#050A1C', fontSize: 34, fontWeight: 900, transform: 'rotate(5deg)', boxShadow: '0 10px 22px rgba(0,0,0,0.5)'}}>45 PUZZLES</div>
    </AbsoluteFill>
  );
};
