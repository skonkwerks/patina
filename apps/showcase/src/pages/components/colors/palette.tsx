import { useState } from 'react';

import { ColorSwatchPicker, ColorSwatchPickerItem } from '@skonkwerks/patina';

import { type HeldColor, palette, textOf } from './color.js';

/** A palette of named swatches, one of them chosen, saying which. */
const C = () => {
  const [chosen, setChosen] = useState<HeldColor>('#179299');
  const hex = textOf(chosen).toLowerCase();
  const name = palette.find(({ color }) => color === hex)?.name;
  return (
    <div className='flex flex-col gap-2'>
      <ColorSwatchPicker
        aria-label='Project color'
        value={chosen}
        onChange={setChosen}
      >
        {palette.map(({ color, name: colorName }) => (
          <ColorSwatchPickerItem
            key={color}
            color={color}
            colorName={colorName}
          />
        ))}
      </ColorSwatchPicker>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        Chosen: {name ?? textOf(chosen)}
      </p>
    </div>
  );
};
C.displayName = 'Palette';

export default C;
