import React from 'react';
import {Composition, Still} from 'remotion';
import {Thumb} from '../video/Thumb';
import {FPS, TOTAL} from './data';
import {OddOneOut} from './Episode';

const Register: React.FC = () => (
  <>
    <Composition id="OddOneOut" component={OddOneOut} durationInFrames={TOTAL} fps={FPS} width={2560} height={1440} defaultProps={{voice: true}} />
    {/* Same look as DontSayThumb: red, GREEN, red apples, the odd one framed like the video's reveal. */}
    <Still id="OddOneOutThumb" component={Thumb} width={1280} height={720} defaultProps={{title: ['SPOT THE', 'ODD ONE', 'OUT'] as [string, string, string], images: ['odd-cut/01a.png', 'odd-cut/01b.png', 'odd-cut/01a.png'], odd: 1}} />
  </>
);

export default Register;
