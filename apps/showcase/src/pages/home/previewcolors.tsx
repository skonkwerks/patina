import { useState } from 'react';

import {
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Slider,
} from '@skonkwerks/patina';

import { palette, paletteName } from '../../lib/palette.js';
import PreviewCard from './previewcard.js';

/** The site's palette, saying which color is chosen, and a slider. */
const C = () => {
  const [chosen, setChosen] = useState('#179299');
  return (
    <PreviewCard
      title='Colors and ranges'
      href='/components/colors'
      linkLabel='Every color control'
    >
      <ColorSwatchPicker
        aria-label='Project color'
        value={chosen}
        onChange={(color) => setChosen(color.toString('hex'))}
      >
        {palette.map((swatch) => (
          <ColorSwatchPickerItem
            key={swatch.color}
            color={swatch.color}
            colorName={swatch.name}
          />
        ))}
      </ColorSwatchPicker>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        Chosen: {paletteName(chosen) ?? chosen}
      </p>
      <Slider label='Opacity' defaultValue={80} />
    </PreviewCard>
  );
};
C.displayName = 'PreviewColors';

export default C;
