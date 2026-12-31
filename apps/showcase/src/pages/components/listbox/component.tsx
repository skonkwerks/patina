import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/listbox';

import { listBoxDoc } from '../../../lib/docs/listbox.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ListBoxPage = () => (
  <ComponentPage doc={listBoxDoc} source={source} examples={examples} />
);
ListBoxPage.displayName = 'ListBoxPage';

export default ListBoxPage;
