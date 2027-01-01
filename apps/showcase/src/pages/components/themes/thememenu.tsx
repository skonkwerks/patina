import { BUILT_IN_THEMES, ThemePicker } from '@skonkwerks/patina';

import { useThemeName } from '../../../hooks/theme.js';

/** The site's own theme, chosen from a menu with each theme's colors. */
const ThemeMenu = () => {
  const { theme, changeTheme } = useThemeName();
  return (
    <div className='flex items-center gap-3 text-sm'>
      <ThemePicker
        aria-label='Theme of the site'
        themes={BUILT_IN_THEMES}
        theme={theme}
        onThemeChange={changeTheme}
        hasSwatches
      />
      <span role='status'>
        {BUILT_IN_THEMES.find(({ id }) => id === theme)?.name}
      </span>
    </div>
  );
};
ThemeMenu.displayName = 'ThemeMenu';

export default ThemeMenu;
