/** The custom property that says how much room the tray, and what is under it, takes at the bottom. */
const TRAY_OFFSET = '--tray-offset';

/**
 * A ref for the shell's tray, private to the family: while the tray has something in it, it sets
 * `--tray-offset` on the document's root element to the window's height below the tray's top, the
 * tab bar under it on a phone included, as the side panel sets `--side-panel-offset`. The
 * notification area, which React Aria renders into the document's body, stands above it.
 */
export const publishTrayOffset = (tray: HTMLElement | null) => {
  if (!tray) {
    return undefined;
  }
  const root = tray.ownerDocument.documentElement;
  const publish = () => {
    const { top, height } = tray.getBoundingClientRect();
    root.style.setProperty(
      TRAY_OFFSET,
      height > 0 ? `${root.clientHeight - top}px` : '0px',
    );
  };
  const observer = new ResizeObserver(publish);
  observer.observe(tray);
  // The page above it changes size with the window, while the tray keeps its own.
  if (tray.previousElementSibling) {
    observer.observe(tray.previousElementSibling);
  }
  return () => {
    observer.disconnect();
    root.style.removeProperty(TRAY_OFFSET);
  };
};
