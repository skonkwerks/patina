'use client';

import { IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react';
import { useId } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { useMessages } from '../../internal/messages.js';
import { useSidebar } from '../sidebar/index.js';
import { themeModeStyles } from './styles.js';

/**
 * The modes: `system` follows the operating system.
 */
export type ThemeModeValue = 'system' | 'light' | 'dark';

/** Each mode and the one a press moves to: system, light, dark, then system again. */
const NEXT: Readonly<Record<ThemeModeValue, ThemeModeValue>> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

/** Each mode's icon. The button shows the one a press moves to, not the mode in use. */
const ICONS = { system: IconDeviceDesktop, light: IconSun, dark: IconMoon };

export type ThemeModeProps = {
  /** The accessible name of the button, such as "Light or dark". */
  'aria-label': string;
  /**
   * The current mode. The application applies it by setting the class name `light` or `dark` on the
   * `html` element.
   */
  mode: ThemeModeValue;
  /** Called with the next mode when the button is pressed. */
  onModeChange: (mode: ThemeModeValue) => void;
  /** The name of the system mode. */
  systemLabel: string;
  /** The name of the light mode. */
  lightLabel: string;
  /** The name of the dark mode. */
  darkLabel: string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * An icon button that switches between the system, light and dark modes. The icon represents the
 * next mode. In a collapsed `Sidebar`, it is hidden.
 */
export const ThemeMode = ({
  'aria-label': label,
  mode,
  onModeChange,
  systemLabel,
  lightLabel,
  darkLabel,
  className,
}: ThemeModeProps) => {
  const { isCollapsed } = useSidebar();
  const descriptionId = useId();
  const words = useMessages().themeMode;
  if (isCollapsed) {
    return null;
  }
  const styles = themeModeStyles();
  const Icon = ICONS[NEXT[mode]];
  const modeLabels = {
    system: systemLabel,
    light: lightLabel,
    dark: darkLabel,
  };
  return (
    <>
      <IconButton
        aria-label={label}
        aria-describedby={descriptionId}
        hasTooltip
        className={className}
        onPress={() => onModeChange(NEXT[mode])}
      >
        <Icon aria-hidden className={styles.icon()} />
      </IconButton>
      {/* The mode in use and the next, in words, for assistive technology: the description. */}
      <span id={descriptionId} hidden>
        {words.modeText(modeLabels[mode], modeLabels[NEXT[mode]])}
      </span>
    </>
  );
};
