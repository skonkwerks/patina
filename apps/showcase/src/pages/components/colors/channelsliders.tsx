import { useState } from 'react';

import { ColorSlider } from '@skonkwerks/patina';

import type { HeldColor } from './color.js';
import Shown from './shown.js';

const CHANNELS = ['red', 'green', 'blue', 'alpha'] as const;

/** One slider per channel, with the alpha, all editing one color. */
const C = () => {
  const [color, setColor] = useState<HeldColor>('rgba(30, 102, 245, 0.8)');
  return (
    <div className='flex w-64 flex-col gap-3'>
      {CHANNELS.map((channel) => (
        <ColorSlider
          key={channel}
          colorSpace='rgb'
          channel={channel}
          hasValueOutput
          value={color}
          onChange={setColor}
        />
      ))}
      <Shown color={color} format='rgba' />
    </div>
  );
};
C.displayName = 'ChannelSliders';

export default C;
