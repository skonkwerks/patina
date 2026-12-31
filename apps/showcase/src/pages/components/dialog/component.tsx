import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/dialog';

import { dialogDoc } from '../../../lib/docs/dialog.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const DialogPage = () => (
  <ComponentPage doc={dialogDoc} source={source} examples={examples} />
);
DialogPage.displayName = 'DialogPage';

export default DialogPage;
