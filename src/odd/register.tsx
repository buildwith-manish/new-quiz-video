import React from 'react';
import {Composition} from 'remotion';
import {FPS, TOTAL} from './data';
import {OddOneOut} from './Episode';

const Register: React.FC = () => (
  <Composition id="OddOneOut" component={OddOneOut} durationInFrames={TOTAL} fps={FPS} width={2560} height={1440} />
);

export default Register;
