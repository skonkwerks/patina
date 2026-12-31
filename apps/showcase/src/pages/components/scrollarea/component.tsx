import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/scrollarea';

import { scrollAreaDoc } from '../../../lib/docs/scrollarea.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ScrollAreaPage = () => (
  <ComponentPage doc={scrollAreaDoc} source={source} examples={examples} />
);
ScrollAreaPage.displayName = 'ScrollAreaPage';

export default ScrollAreaPage;
