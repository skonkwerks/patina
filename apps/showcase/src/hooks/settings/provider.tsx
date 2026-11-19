import { type ReactNode, useState } from 'react';

import { defaultSettings } from '../../lib/settings.js';
import { SettingsContext } from './context.js';

/**
 * Holds the sample tracker's saved settings for the visit, above every page, so what Save says it
 * saved is still there when the visitor comes back. A reload starts again from the defaults.
 */
export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState(defaultSettings);
  return (
    <SettingsContext value={{ settings, saveSettings: setSettings }}>
      {children}
    </SettingsContext>
  );
};
