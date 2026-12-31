import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/board';

import { boardDoc } from '../../../lib/docs/board.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const BoardPage = () => (
  <ComponentPage doc={boardDoc} source={source} examples={examples} />
);
BoardPage.displayName = 'BoardPage';

export default BoardPage;
