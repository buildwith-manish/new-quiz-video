import React from 'react';
import {Composition, Still} from 'remotion';
import {OddThumb} from './Thumb';
import {FPS, TOTAL} from './data';
import {OddOneOut} from './Episode';

const Register: React.FC = () => (
  <>
    <Composition id="OddOneOut" component={OddOneOut} durationInFrames={TOTAL} fps={FPS} width={2560} height={1440} defaultProps={{voice: true}} />
    <Still id="OddOneOutThumb" component={OddThumb} width={1280} height={720} />
  </>
);

export default Register;
