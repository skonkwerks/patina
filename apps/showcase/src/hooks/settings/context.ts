import { createContext } from 'react';

import type { Settings } from '../../lib/settings.js';

export type SettingsContextValue = Readonly<{
  settings: Settings;
  saveSettings: (settings: Settings) => void;
}>;

export const SettingsContext = createContext<SettingsContextValue | null>(null);
