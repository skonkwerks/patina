import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorarea';

import { colorAreaDoc } from '../../../lib/docs/colorarea.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorAreaPage = () => (
  <ComponentPage doc={colorAreaDoc} source={source} examples={examples} />
);
ColorAreaPage.displayName = 'ColorAreaPage';

export default ColorAreaPage;
