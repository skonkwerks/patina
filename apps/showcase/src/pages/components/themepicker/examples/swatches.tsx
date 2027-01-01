import { useSyncExternalStore } from 'react';

import { BUILT_IN_THEMES, themeInUse, ThemePicker } from '@skonkwerks/patina';

// The theme of the page is the attribute itself, so every theme control on the page agrees.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-patina-theme'],
  });
  return () => observer.disconnect();
};
const currentTheme = () =>
  themeInUse(
    BUILT_IN_THEMES,
    document.documentElement.dataset.patinaTheme ?? null,
    'patina',
  );

const ColorThemeWithSwatches = () => {
  const theme = useSyncExternalStore<ReturnType<typeof currentTheme>>(
    subscribe,
    currentTheme,
    () => 'patina',
  );
  return (
    <div className='flex items-center gap-3 text-sm'>
      <ThemePicker
        aria-label='Theme'
        hasSwatches
        themes={BUILT_IN_THEMES}
        theme={theme}
        onThemeChange={(next) => {
          document.documentElement.dataset.patinaTheme = next;
        }}
      />
      <span role='status'>Theme: {theme}</span>
    </div>
  );
};
ColorThemeWithSwatches.displayName = 'ColorThemeWithSwatches';

export default ColorThemeWithSwatches;
