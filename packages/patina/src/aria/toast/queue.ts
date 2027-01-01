'use client';

import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components';

import type { StatusTone } from '../../internal/statustone.js';

/**
 * The tones a toast takes: a success, or information. Toasts announce outcomes that need no action;
 * a failure or a warning is never a toast, but stays beside the control that started it or in its
 * dialog, so the other tones of `StatusTone` are left out.
 */
export type ToastTone = Extract<StatusTone, 'info' | 'success'>;

/**
 * The content of a toast.
 */
export type ToastContent = {
  /** The message, such as "Invoice sent". */
  title: string;
  /** Additional text under the title. */
  description?: string;
  /**
   * The status: `info` or `success`. Display errors with an `Alert` instead. Defaults to `info`.
   */
  tone?: ToastTone;
};

/** How many toasts show at once; the rest wait in the queue. */
const MAX_VISIBLE_TOASTS = 3;

/**
 * The default duration of a toast in milliseconds.
 */
export const DEFAULT_TOAST_TIMEOUT_MS = 5_000;

/**
 * The options of `showToast`.
 */
export type ShowToastOptions = {
  /** The duration in milliseconds until the toast is closed. Defaults to 5000. */
  timeout?: number;
};

/** The one queue the region renders. Any module can add to it; the shell shows it. */
export const toastQueue = new ToastQueue<ToastContent>({
  maxVisibleToasts: MAX_VISIBLE_TOASTS,
});

/**
 * Displays a toast. It can be called outside of React.
 */
export const showToast = (
  content: ToastContent,
  { timeout = DEFAULT_TOAST_TIMEOUT_MS }: ShowToastOptions = {},
): string => toastQueue.add(content, { timeout });
