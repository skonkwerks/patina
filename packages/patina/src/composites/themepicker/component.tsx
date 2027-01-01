'use client';

import { IconColorSwatch } from '@tabler/icons-react';
import { useId } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { Menu, MenuItem, MenuTrigger } from '../../aria/menu/index.js';
import { ThemeSwatch } from '../../themeswatch/index.js';
import { useSidebar } from '../sidebar/index.js';
import { themePickerStyles } from './styles.js';
import type { ThemeOption } from './themes.js';

export type ThemePickerProps<T extends string> = {
  /** The accessible name of the button, such as "Color theme". */
  'aria-label': string;
  /** The available themes: `BUILT_IN_THEMES`, custom themes, or both. */
  themes: readonly ThemeOption<T>[];
  /**
   * The `id` of the current theme. The application sets it as `data-patina-theme` on the `html`
   * element.
   */
  theme: NoInfer<T>;
  /** Called with the `id` of the selected theme. */
  onThemeChange: (theme: T) => void;
  /**
   * Whether each theme in the menu displays a `ThemeSwatch` after its name. Requires the CSS file of
   * every theme in `themes`. Defaults to `false`.
   */
  hasSwatches?: boolean;
  /** The number of colors in each swatch, from `1` to `10`. Defaults to `5`. */
  colorCount?: number;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * An icon button that opens a menu of color themes. In a collapsed `Sidebar`, it is hidden.
 */
export const ThemePicker = <T extends string>({
  'aria-label': label,
  themes,
  theme,
  onThemeChange,
  hasSwatches = false,
  colorCount,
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
            <MenuItem key={option.id} id={option.id} textValue={option.name}>
              {option.name}
              {hasSwatches && (
                <ThemeSwatch
                  theme={option.id}
                  colorCount={colorCount}
                  className={styles.swatch()}
                />
              )}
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
