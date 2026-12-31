import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/textfilter';

import { textFilterDoc } from '../../../lib/docs/textfilter.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TextFilterPage = () => (
  <ComponentPage doc={textFilterDoc} source={source} examples={examples} />
);
TextFilterPage.displayName = 'TextFilterPage';

export default TextFilterPage;
