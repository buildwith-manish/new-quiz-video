import React from 'react';
import {Composition, Still} from 'remotion';
import {DontSay} from '../dontsay/Episode';
import {FPS, totalFrames} from '../dontsay/timeline';
import {Thumb} from './Thumb';

/** The video. Edit episodes/dontsay.json; nothing else needs to change. */
const Register: React.FC = () => (
  <>
    <Composition id="DontSay" component={DontSay} durationInFrames={totalFrames} fps={FPS} width={2560} height={1440} />
    <Still id="DontSayThumb" component={Thumb} width={1280} height={720} defaultProps={{title: ["DON’T SAY", 'SAME AS ME', ''] as [string, string, string], joiner: '?', images: ['thumbs/pizza.png', 'thumbs/sundae.png']}} />
  </>
);

export default Register;
