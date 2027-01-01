import { useState } from 'react';

import { BUILT_IN_THEMES, ThemePicker } from '@skonkwerks/patina';

const ColorThemeWithSwatches = () => {
  const [theme, setTheme] =
    useState<(typeof BUILT_IN_THEMES)[number]['id']>('patina');
  return (
    <div className='flex items-center gap-3 text-sm'>
      <ThemePicker
        aria-label='Theme of the example'
        hasSwatches
        themes={BUILT_IN_THEMES}
        theme={theme}
        onThemeChange={setTheme}
      />
      <span role='status'>Theme: {theme}</span>
    </div>
  );
};
ColorThemeWithSwatches.displayName = 'ColorThemeWithSwatches';

export default ColorThemeWithSwatches;
