import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/keyboard';

import { keyboardDoc } from '../../../lib/docs/keyboard.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const KeyboardPage = () => (
  <ComponentPage doc={keyboardDoc} source={source} examples={examples} />
);
KeyboardPage.displayName = 'KeyboardPage';

export default KeyboardPage;
