import React from 'react';
import '@fontsource/titan-one/latin-400.css';
import '@fontsource/fredoka/latin-700.css';
import { Composition } from 'remotion';
import {
  PandaPopShortsOddEmoji,
  SHORTS_FPS,
  SHORTS_HEIGHT,
  SHORTS_TOTAL_FRAMES,
  SHORTS_WIDTH,
} from './shorts/PandaPopShortsOddEmoji';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PandaPopShorts-OddEmoji"
      component={PandaPopShortsOddEmoji}
      durationInFrames={SHORTS_TOTAL_FRAMES}
      fps={SHORTS_FPS}
      width={SHORTS_WIDTH}
      height={SHORTS_HEIGHT}
    />
  );
};
