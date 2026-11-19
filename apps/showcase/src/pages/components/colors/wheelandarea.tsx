import { useState } from 'react';

import { ColorArea, ColorWheel } from '@skonkwerks/patina';

import type { HeldColor } from './color.js';
import Shown from './shown.js';

/** A hue wheel around a saturation and brightness area, both editing one color. */
const C = () => {
  const [color, setColor] = useState<HeldColor>('#528FCC');
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='relative'>
        <ColorWheel aria-label='Hue' value={color} onChange={setColor} />
        {/* React Aria positions the area itself (relative), so a wrapper centers it. */}
        <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>
          <ColorArea
            aria-label='Saturation and brightness'
            colorSpace='hsb'
            xChannel='saturation'
            yChannel='brightness'
            value={color}
            onChange={setColor}
            className='w-24'
          />
        </div>
      </div>
      <Shown color={color} />
    </div>
  );
};
C.displayName = 'WheelAndArea';

export default C;
