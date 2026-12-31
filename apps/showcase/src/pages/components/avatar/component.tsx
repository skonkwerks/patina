import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/avatar';

import { avatarDoc } from '../../../lib/docs/avatar.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const AvatarPage = () => (
  <ComponentPage doc={avatarDoc} source={source} examples={examples} />
);
AvatarPage.displayName = 'AvatarPage';

export default AvatarPage;
