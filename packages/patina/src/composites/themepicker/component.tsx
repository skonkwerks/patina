import { IconColorSwatch } from '@tabler/icons-react';
import { useId } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { Menu, MenuItem, MenuTrigger } from '../../aria/menu/index.js';
import { useSidebar } from '../sidebar/index.js';
import { themePickerStyles } from './styles.js';
import type { ThemeOption } from './themes.js';

export type ThemePickerProps<T extends string> = {
  /** The control's name, which stays the same whatever the theme, such as "Color theme". */
  'aria-label': string;
  /**
   * The themes the app offers, in the order the menu lists them: some or all of
   * `BUILT_IN_THEMES`, themes of the app's own, or both.
   */
  themes: readonly ThemeOption<T>[];
  /**
   * The theme in use; the app holds it, sets it as `data-patina-theme` on <html>, and remembers it
   * (`themeInUse` gives it from the person's choice and the app's default).
   */
  theme: NoInfer<T>;
  /** Called with the theme the person chose. */
  onThemeChange: (theme: T) => void;
  /** Layout only, such as `ms-auto` to stand at the end of a row; merged last. */
  className?: string;
};

/**
 * The color theme: an icon button, a color swatch, that opens a menu of the app's themes with the
 * one in use checked. Its name stays the same, shown as its tooltip on hover and focus; its
 * description is the theme in use, so it is said in words. In the sidebar's footer it steps aside
 * on the collapsed rail, as the theme mode does, since the theme is a rare choice; anywhere else
 * it always shows.
 */
export const ThemePicker = <T extends string>({
  'aria-label': label,
  themes,
  theme,
  onThemeChange,
  className,
}: ThemePickerProps<T>) => {
  const { isCollapsed } = useSidebar();
  const descriptionId = useId();
  if (isCollapsed) {
    return null;
  }
  const styles = themePickerStyles();
  return (
    <>
      <MenuTrigger>
        <IconButton
          aria-label={label}
          aria-describedby={descriptionId}
          hasTooltip
          className={className}
        >
          <IconColorSwatch aria-hidden className={styles.icon()} />
        </IconButton>
        <Menu
          aria-label={label}
          selectionMode='single'
          disallowEmptySelection
          selectedKeys={[theme]}
          onSelectionChange={(keys) => {
            const [chosen] = keys === 'all' ? [] : [...keys];
            const option = themes.find((candidate) => candidate.id === chosen);
            if (option !== undefined) {
              onThemeChange(option.id);
            }
          }}
        >
          {themes.map((option) => (
            <MenuItem key={option.id} id={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </Menu>
      </MenuTrigger>
      {/* The theme in use, in words, for assistive technology: the description. */}
      <span id={descriptionId} hidden>
        {themes.find((option) => option.id === theme)?.name ?? theme}
      </span>
    </>
  );
};
