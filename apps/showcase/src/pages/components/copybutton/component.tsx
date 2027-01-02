import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/copybutton';

import { copyButtonDoc } from '../../../lib/docs/copybutton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CopyButtonPage = () => (
  <ComponentPage doc={copyButtonDoc} source={source} examples={examples} />
);
CopyButtonPage.displayName = 'CopyButtonPage';

export default CopyButtonPage;
