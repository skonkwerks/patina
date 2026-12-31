import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/commandpalette';

import { commandPaletteDoc } from '../../../lib/docs/commandpalette.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CommandPalettePage = () => (
  <ComponentPage doc={commandPaletteDoc} source={source} examples={examples} />
);
CommandPalettePage.displayName = 'CommandPalettePage';

export default CommandPalettePage;
