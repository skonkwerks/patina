import { tv } from 'tailwind-variants';

/**
 * The shell: the sidebar, the scrolling main area, and the side panel side by side, filling the
 * height it is given (the app gives `html`, `body` and its root element the full height).
 */
export const appShellStyles = tv({
  slots: {
    root: 'flex h-full',
    // `relative`: a visually hidden part in the page (React Aria's, or an app's `sr-only` text) is
    // placed against the main area and scrolls inside it; against the page it would stretch the
    // window's own scroll below the shell, from its place far down a long page.
    main: 'relative min-h-0 min-w-0 flex-1 overflow-auto',
  },
});
