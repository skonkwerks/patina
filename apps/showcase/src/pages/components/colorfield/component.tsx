import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorfield';

import { colorFieldDoc } from '../../../lib/docs/colorfield.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorFieldPage = () => (
  <ComponentPage doc={colorFieldDoc} source={source} examples={examples} />
);
ColorFieldPage.displayName = 'ColorFieldPage';

export default ColorFieldPage;
