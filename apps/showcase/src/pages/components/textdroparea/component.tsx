import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/textdroparea';

import { textDropAreaDoc } from '../../../lib/docs/textdroparea.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TextDropAreaPage = () => (
  <ComponentPage doc={textDropAreaDoc} source={source} examples={examples} />
);
TextDropAreaPage.displayName = 'TextDropAreaPage';

export default TextDropAreaPage;
