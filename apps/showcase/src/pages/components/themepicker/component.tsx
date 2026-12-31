import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/themepicker';

import { themePickerDoc } from '../../../lib/docs/themepicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ThemePickerPage = () => (
  <ComponentPage doc={themePickerDoc} source={source} examples={examples} />
);
ThemePickerPage.displayName = 'ThemePickerPage';

export default ThemePickerPage;
