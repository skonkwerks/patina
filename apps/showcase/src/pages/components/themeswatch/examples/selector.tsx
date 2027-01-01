import { useState } from 'react';

import {
  BUILT_IN_THEMES,
  GridList,
  GridListTile,
  ThemeSwatch,
} from '@skonkwerks/patina';

const ThemeSelector = () => {
  const [theme, setTheme] = useState('patina');
  return (
    <GridList
      aria-label='Color theme'
      layout='grid'
      className='grid w-full grid-cols-2 gap-3 sm:grid-cols-3'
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
          setTheme(chosen.id);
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
