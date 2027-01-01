/**
 * The one module that touches browser storage, so every other module stays free of direct storage
 * access. Storage can be unavailable (a private window, blocked site data) or full, so every access
 * is guarded: a failed read is "nothing stored" and a failed write is skipped.
 *
 * Every key is registered here. `patina.theme.mode` and `patina.theme.name` are also read by
 * `public/thememode.js`, which `index.html` loads before any module.
 */
export type StorageKey =
  /** The theme mode the visitor chose: `system`, `light` or `dark`, stored as written. */
  | 'patina.theme.mode'
  /** The color theme the visitor chose, by its `data-patina-theme` id, stored as written. */
  | 'patina.theme.name'
  /** Whether the sidebar is the collapsed rail, as JSON. */
  | 'patina.sidebar.collapsed'
  /** How the list of every component is arranged, as JSON: `name` or `group`. */
  | 'patina.components.arrangement'
  /** The dashboard page's sample board, as the visitor arranged it, as JSON. */
  | 'patina.sample.board'
  /** The sample tracker's dashboard, as the visitor arranged it, as JSON. */
  | 'patina.tracker.board'
  /** The clock chosen in the sample time range picker: `local` or `UTC`. */
  | 'patina.sample.timezone';

/**
 * Where a value lives: `local` for a device preference, `session` for state that belongs to this
 * tab's session, which survives navigation and reloads but not a tab opened anew.
 */
type StorageArea = 'local' | 'session';

// Reached inside each guarded access: merely naming the storage can throw where site data is blocked.
const storageOf = (area: StorageArea) =>
  area === 'session' ? sessionStorage : localStorage;

export const readStorage = (
  key: StorageKey,
  area: StorageArea = 'local',
): string | null => {
  try {
    return storageOf(area).getItem(key);
  } catch {
    return null;
  }
};

export const writeStorage = (
  key: StorageKey,
  value: string,
  area: StorageArea = 'local',
): void => {
  try {
    storageOf(area).setItem(key, value);
  } catch {
    // Nothing to do: the value simply does not persist.
  }
};
