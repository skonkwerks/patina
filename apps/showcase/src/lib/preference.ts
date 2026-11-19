/**
 * A stored preference, read back: the parsed value when it is valid, and `fallback` when nothing is
 * stored, the text is not JSON, or the value fails `isValid` (written by an older build, or by
 * hand).
 */
export const parsePreference = <T>(
  stored: string | null,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T => {
  if (stored === null) {
    return fallback;
  }
  try {
    const value: unknown = JSON.parse(stored);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

export const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';
