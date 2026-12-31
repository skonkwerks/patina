import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/taggroup';

import { tagGroupDoc } from '../../../lib/docs/taggroup.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TagGroupPage = () => (
  <ComponentPage doc={tagGroupDoc} source={source} examples={examples} />
);
TagGroupPage.displayName = 'TagGroupPage';

export default TagGroupPage;
