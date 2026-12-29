import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {CYAN, NAVY} from './Episode';

const INK = '#06102E';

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
  const line: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center', lineHeight: 1, fontSize: 188, whiteSpace: 'nowrap', textShadow: '8px 9px 0 #02061A'};
  return (
    <AbsoluteFill style={{fontFamily: 'ThumbAnton', color: '#fff', background: `radial-gradient(ellipse 80% 75% at 50% 45%, #1B348A 0%, ${NAVY} 60%, #040820 100%)`}}>
      <div style={{...line, top: 26}}>DON’T GET</div>
      <div style={{...line, top: 228, color: CYAN}}>TRICKED!</div>
      <div style={{position: 'absolute', left: 290, top: 462, width: 700, height: 206, borderRadius: 44, background: '#fff', color: INK, transform: 'rotate(-2deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, boxShadow: '12px 14px 0 #02061A'}}>
        MY ANSWER: ?
      </div>
      <Img src={staticFile('brand/quiz-matrix-bulb.png')} style={{position: 'absolute', left: 30, top: 28, width: 130, height: 130}} />
    </AbsoluteFill>
  );
};
