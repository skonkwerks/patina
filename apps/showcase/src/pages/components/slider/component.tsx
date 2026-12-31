import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/slider';

import { sliderDoc } from '../../../lib/docs/slider.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SliderPage = () => (
  <ComponentPage doc={sliderDoc} source={source} examples={examples} />
);
SliderPage.displayName = 'SliderPage';

export default SliderPage;
