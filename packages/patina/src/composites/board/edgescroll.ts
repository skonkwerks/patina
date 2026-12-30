/** How near the edge of what is seen, in pixels, a drag starts to scroll it. */
const EDGE = 48;

/** How far one frame scrolls, in pixels. */
const STEP = 10;

/** The nearest thing around an element that scrolls up and down: the page, when nothing else does. */
const scrollerOf = (element: HTMLElement): Element | null => {
  for (
    let parent = element.parentElement;
    parent !== null && parent !== element.ownerDocument.body;
    parent = parent.parentElement
  ) {
    const { overflowY } = getComputedStyle(parent);
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
  }
  return element.ownerDocument.scrollingElement;
};

/**
 * Scrolls while `handle`, which follows the pointer, is held near the top or bottom edge of what is
 * seen. Returns what stops it.
 */
export const scrollAtEdges = (handle: HTMLElement) => {
  const page = handle.ownerDocument;
  const view = page.defaultView;
  const scroller = scrollerOf(handle);
  if (view === null || scroller === null) {
    return () => undefined;
  }
  const isPage = scroller === page.scrollingElement;
  let frame = 0;
  const look = () => {
    const held = handle.getBoundingClientRect();
    const seen = isPage
      ? { top: 0, bottom: view.innerHeight }
      : scroller.getBoundingClientRect();
    if (held.top < seen.top + EDGE) {
      scroller.scrollTop -= STEP;
    } else if (held.bottom > seen.bottom - EDGE) {
      scroller.scrollTop += STEP;
    }
    frame = view.requestAnimationFrame(look);
  };
  frame = view.requestAnimationFrame(look);
  return () => view.cancelAnimationFrame(frame);
};
