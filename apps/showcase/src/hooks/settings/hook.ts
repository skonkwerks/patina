import { use } from 'react';

import { SettingsContext } from './context.js';

/** The sample tracker's saved settings, and the save that replaces them. */
export const useSettings = () => {
  const value = use(SettingsContext);
  if (value === null) {
    throw new Error('useSettings is called outside SettingsProvider');
  }
  return value;
};
