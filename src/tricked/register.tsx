import React from 'react';
import {Composition, Still} from 'remotion';
import {Tricked} from './Episode';
import {TrickedThumb} from './Thumb';
import {FPS, totalFrames} from './timeline';

/** Edit episodes/tricked.json for questions, sides, timers and ranks. */
const Register: React.FC = () => (
  <>
    <Composition id="Tricked" component={Tricked} durationInFrames={totalFrames} fps={FPS} width={2560} height={1440} defaultProps={{voice: true}} />
    <Still id="TrickedThumb" component={TrickedThumb} width={1280} height={720} />
  </>
);

export default Register;
