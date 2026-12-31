import { type ReactNode, useLayoutEffect } from 'react';

/** Copies the theme of the page around the frame to the frame's document. */
const copyTheme = () => {
  const from = window.parent.document.documentElement;
  const to = document.documentElement;
  for (const mode of ['light', 'dark']) {
    to.classList.toggle(mode, from.classList.contains(mode));
  }
  to.dataset.patinaTheme = from.dataset.patinaTheme;
};

/** The whole window of an example that runs in an `ExampleFrame`, in the theme of its page. */
export const ExampleWindow = ({ children }: { children: ReactNode }) => {
  // An effect, because the theme is on another document, which React does not render.
  useLayoutEffect(() => {
    copyTheme();
    const observer = new MutationObserver(copyTheme);
    observer.observe(window.parent.document.documentElement, {
      attributeFilter: ['class', 'data-patina-theme'],
    });
    return () => observer.disconnect();
  }, []);
  return children;
};
ExampleWindow.displayName = 'ExampleWindow';
