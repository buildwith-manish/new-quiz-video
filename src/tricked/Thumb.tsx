import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';

const INK = '#06102E';
const YELLOW = '#FFD60A';
const RED = '#FF2D55';

export const TrickedThumb: React.FC = () => {
  const [handle] = useState(() => delayRender('Anton font'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const face = new FontFace('ThumbAnton', `url(${staticFile('thumbs/anton.woff2')})`);
    face.load().then(() => {
      (document.fonts as FontFaceSet & {add(f: FontFace): void}).add(face);
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return null;
  const word = (size: number, color: string): React.CSSProperties => ({
    fontSize: size, lineHeight: 1.08, color, whiteSpace: 'nowrap', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 14px 0 ${INK}`,
  });
  return (
    <AbsoluteFill style={{fontFamily: 'ThumbAnton', background: 'radial-gradient(circle at 74% 55%, #2457D6 0%, #10246B 42%, #050A1C 80%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'repeating-conic-gradient(from 0deg at 74% 55%, rgba(255,255,255,0.08) 0deg 7deg, transparent 7deg 18deg)'}} />
      <div style={{position: 'absolute', left: 52, top: 58}}>
        <div style={word(156, '#fff')}>DON’T GET</div>
        <div style={word(214, YELLOW)}>TRICKED!</div>
        <div style={{display: 'inline-block', marginTop: 38, padding: '8px 34px 12px', borderRadius: 22, background: RED, border: '6px solid #fff', color: '#fff', fontSize: 62, boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>DON’T SAY MY ANSWER</div>
      </div>
      <div style={{position: 'absolute', right: 46, top: 136, width: 440, borderRadius: 40, background: '#fff', color: INK, textAlign: 'center', padding: '34px 24px 40px', boxSizing: 'border-box', transform: 'rotate(4deg)', boxShadow: '0 24px 46px rgba(0,0,0,0.55)'}}>
        <div style={{fontSize: 58, lineHeight: 1.15}}>NAME SOMETHING<br />IN A FRIDGE</div>
        <div style={{marginTop: 28, height: 190, borderRadius: 28, background: INK, color: YELLOW, fontSize: 138, lineHeight: '186px', letterSpacing: 10}}>???</div>
      </div>
      <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', right: 26, top: 20, width: 104, height: 104}} />
    </AbsoluteFill>
  );
};
