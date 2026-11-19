import { useState } from 'react';

import { parsePreference } from '../lib/preference.js';
import { readStorage, type StorageKey, writeStorage } from '../lib/storage.js';

/**
 * A device preference that behaves like `useState` over a storage key: read once and validated,
 * written on every change. Unavailable storage or an invalid value falls back to `fallback`.
 */
export const useStoredPreference = <T>(
  key: StorageKey,
  fallback: T,
  isValid: (value: unknown) => value is T,
) => {
  const [value, setValue] = useState<T>(() =>
    parsePreference(readStorage(key), fallback, isValid),
  );
  const update = (next: T) => {
    writeStorage(key, JSON.stringify(next));
    setValue(next);
  };
  return [value, update] as const;
};
