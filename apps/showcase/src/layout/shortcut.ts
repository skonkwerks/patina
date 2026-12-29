import { type RefObject, useEffect } from 'react';

/** The key that, with the platform's command modifier, takes the site's search. */
export const SHORTCUT_KEY = 'k';

/**
 * Whether the platform's command modifier is Command (Apple's systems) rather than Control: the
 * rule `CommandPalette` follows (`isApplePlatform` in its `shortcut.ts`), which the package does
 * not export.
 */
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);

/** The shortcut as this platform writes it: ⌘K on Apple's systems, Ctrl K elsewhere. */
export const shortcutText = () =>
  isApplePlatform()
    ? `⌘${SHORTCUT_KEY.toUpperCase()}`
    : `Ctrl ${SHORTCUT_KEY.toUpperCase()}`;

/**
 * Gives `field` the focus when the person presses the shortcut anywhere on the page, unless
 * something on the page already took the press or an overlay is open, and keeps the browser's own
 * use of the keys from running.
 *
 * An effect, because it subscribes to the document's key presses, which lie outside React.
 */
export const useFocusShortcut = (field: RefObject<HTMLInputElement | null>) => {
  useEffect(() => {
    const isApple = isApplePlatform();
    const onKeyDown = (event: KeyboardEvent) => {
      const hasModifier = isApple
        ? event.metaKey && !event.ctrlKey
        : event.ctrlKey && !event.metaKey;
      const isInOverlay =
        event.target instanceof Element &&
        event.target.closest('[role="dialog"], [role="alertdialog"]') !== null;
      if (
        event.defaultPrevented ||
        !hasModifier ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== SHORTCUT_KEY ||
        isInOverlay
      ) {
        return;
      }
      event.preventDefault();
      field.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [field]);
};
