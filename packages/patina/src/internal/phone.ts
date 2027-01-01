'use client';

import { createContext, useSyncExternalStore } from 'react';

/**
 * The window's width from which Patina lays out for a tablet or wider: 48rem (768 pixels), the
 * width of the `tablet:` variant `patina.css` defines for the classes that follow it. Both are
 * Patina's own, apart from the app's Tailwind breakpoints, so the shell's classes and the parts
 * that read the width here always agree.
 */
export const TABLET_UP = '(min-width: 48rem)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(TABLET_UP);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** Whether the window is narrower than a tablet, as a phone's is, kept current as it is resized. */
export const useIsNarrow = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(TABLET_UP).matches,
    () => false,
  );

/**
 * Whether the app lays out for a phone (`AppShell`'s `hasPhoneLayout`), and whether it does now,
 * the window being narrower than a tablet. Without it, as for an owner tool, a narrow window shows
 * less of the same layout.
 */
export type PhoneLayout = Readonly<{
  /** The app takes a phone's shape on a narrow window. */
  isEnabled: boolean;
  /** It does now: enabled, and the window narrower than a tablet. */
  isPhone: boolean;
}>;

/**
 * The shell's one classification, which the parts it holds read in place of the window: the page
 * and its header for their gutter and lines, a dialog for whether it opens as a sheet. Outside a
 * shell, or in one without the phone layout, nothing takes a phone's shape.
 */
export const PhoneLayoutContext = createContext<PhoneLayout>({
  isEnabled: false,
  isPhone: false,
});

/** The phone layout the shell provides, for an app that has it (`isEnabled`) or not. */
export const usePhoneLayout = (isEnabled: boolean): PhoneLayout => {
  const isNarrow = useIsNarrow();
  return { isEnabled, isPhone: isEnabled && isNarrow };
};
