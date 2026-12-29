import React from 'react';
import {Composition} from 'remotion';
import {FPS, PUZZLES, frames} from './data';
import {OddSample} from './Episode';

const Register: React.FC = () => (
  <Composition id="OddSample" component={OddSample} durationInFrames={PUZZLES.reduce((s, p) => s + frames(p.level), 0)} fps={FPS} width={2560} height={1440} />
);

export default Register;
