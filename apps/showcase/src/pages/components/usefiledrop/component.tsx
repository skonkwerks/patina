import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/usefiledrop';

import { useFileDropDoc } from '../../../lib/docs/usefiledrop.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const UseFileDropPage = () => (
  <ComponentPage doc={useFileDropDoc} source={source} examples={examples} />
);
UseFileDropPage.displayName = 'UseFileDropPage';

export default UseFileDropPage;
