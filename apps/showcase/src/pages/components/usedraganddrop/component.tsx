import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/usedraganddrop';

import { useDragAndDropDoc } from '../../../lib/docs/usedraganddrop.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const UseDragAndDropPage = () => (
  <ComponentPage doc={useDragAndDropDoc} source={source} examples={examples} />
);
UseDragAndDropPage.displayName = 'UseDragAndDropPage';

export default UseDragAndDropPage;
