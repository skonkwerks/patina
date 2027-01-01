import { useSyncExternalStore } from 'react';

import {
  BUILT_IN_THEMES,
  GridList,
  GridListTile,
  ThemeSwatch,
} from '@skonkwerks/patina';

const DEFAULT_THEME = 'patina';

// The theme of the page is the attribute itself, so every selector on the page agrees.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-patina-theme'],
  });
  return () => observer.disconnect();
};
const currentTheme = () =>
  document.documentElement.dataset.patinaTheme ?? DEFAULT_THEME;

const ThemeSelector = () => {
  const theme = useSyncExternalStore(
    subscribe,
    currentTheme,
    () => DEFAULT_THEME,
  );
  return (
    <GridList
      aria-label='Color theme'
      layout='grid'
      className='grid w-full grid-cols-2 gap-3 p-3 sm:grid-cols-3'
      items={BUILT_IN_THEMES}
      emptyState={{ title: 'No themes' }}
      selectionMode='single'
      disallowEmptySelection
      selectedKeys={[theme]}
      onSelectionChange={(keys) => {
        const chosen = BUILT_IN_THEMES.find(
          ({ id }) => keys !== 'all' && keys.has(id),
        );
        if (chosen !== undefined) {
          document.documentElement.dataset.patinaTheme = chosen.id;
        }
      }}
    >
      {({ id, name }) => (
        <GridListTile textValue={name}>
          <ThemeSwatch theme={id} className='h-16' />
          <span className='font-medium'>{name}</span>
        </GridListTile>
      )}
    </GridList>
  );
};
ThemeSelector.displayName = 'ThemeSelector';

export default ThemeSelector;
