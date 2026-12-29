import React from 'react';
import {Composition} from 'remotion';
import {FPS, PUZZLES, frames} from './data';
import {OddOneOut} from './Episode';

const Register: React.FC = () => (
  <Composition id="OddOneOut" component={OddOneOut} durationInFrames={PUZZLES.reduce((s, p) => s + frames(p.level), 0)} fps={FPS} width={2560} height={1440} />
);

export default Register;
