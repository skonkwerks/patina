import { useState } from 'react';

import {
  ColorField,
  ColorPicker,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
} from '@skonkwerks/patina';

import { type HeldColor, palette } from './color.js';
import Shown from './shown.js';

/** A picker with its default content, and one holding a named palette and a hex field. */
const C = () => {
  const [fill, setFill] = useState<HeldColor>('#1E66F5');
  const [label, setLabel] = useState<HeldColor>('#40A02B');
  return (
    <>
      <div className='flex flex-col gap-2'>
        <ColorPicker
          label='Fill'
          hexFieldLabel='Hex'
          value={fill}
          onChange={setFill}
        />
        <Shown color={fill} />
      </div>
      <div className='flex flex-col gap-2'>
        <ColorPicker label='Label color' value={label} onChange={setLabel}>
          <ColorSwatchPicker aria-label='Palette' className='w-48'>
            {palette.map(({ color, name }) => (
              <ColorSwatchPickerItem
                key={color}
                color={color}
                colorName={name}
              />
            ))}
          </ColorSwatchPicker>
          <ColorField label='Hex' className='w-48' />
        </ColorPicker>
        <Shown color={label} />
      </div>
    </>
  );
};
C.displayName = 'Pickers';

export default C;
