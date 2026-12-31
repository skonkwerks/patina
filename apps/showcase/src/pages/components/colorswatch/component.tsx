import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorswatch';

import { colorSwatchDoc } from '../../../lib/docs/colorswatch.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorSwatchPage = () => (
  <ComponentPage doc={colorSwatchDoc} source={source} examples={examples} />
);
ColorSwatchPage.displayName = 'ColorSwatchPage';

export default ColorSwatchPage;
