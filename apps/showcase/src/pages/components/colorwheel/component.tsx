import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorwheel';

import { colorWheelDoc } from '../../../lib/docs/colorwheel.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorWheelPage = () => (
  <ComponentPage doc={colorWheelDoc} source={source} examples={examples} />
);
ColorWheelPage.displayName = 'ColorWheelPage';

export default ColorWheelPage;
