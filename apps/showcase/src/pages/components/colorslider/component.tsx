import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorslider';

import { colorSliderDoc } from '../../../lib/docs/colorslider.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorSliderPage = () => (
  <ComponentPage doc={colorSliderDoc} source={source} examples={examples} />
);
ColorSliderPage.displayName = 'ColorSliderPage';

export default ColorSliderPage;
