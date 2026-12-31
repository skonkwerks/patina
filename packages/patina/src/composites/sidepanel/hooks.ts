import { type ReactNode, use, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { PanelOpening } from './action.js';
import {
  SidePanelTargetContext,
  usePanelState,
  useSidePanelActions,
  useSidePanelId,
} from './context.js';

/**
 * The title of the content and the element that opens the panel.
 */
export type SidePanelOpening = Readonly<{
  /** The title of the panel, which is also its accessible name. */
  title: string;
  /**
   * The element that receives focus when the panel closes, typically `event.target` of the press.
   */
  trigger: Element | null;
}>;

/**
 * The options of `close`.
 */
export type SidePanelClosing = Readonly<{
  /**
   * Whether the element that opened the panel is being removed, such as after its item is deleted.
   * Focus moves to the page heading instead. Defaults to `false`.
   */
  isOpenerRemoved?: boolean;
}>;

/** The value returned by `useSidePanel`. */
export type UseSidePanelResult<Surface> = Readonly<{
  /** The value passed to `open` or `toggle`, or `null` while the panel does not display this content. */
  surface: Surface | null;
  /** Whether the panel displays this content. Use it for `aria-expanded` of the button. */
  isShowing: boolean;
  /** The `id` of the panel, for `aria-controls` of the button. */
  panelId: string;
  /** The identifier of this hook instance, for `useCloseSidePanelWhenGone`. */
  openerId: string;
  /** Opens the panel with this content, replacing other content. */
  open: (surface: Surface, showing: SidePanelOpening) => void;
  /** Opens the panel with this content, or closes it when it displays this content. */
  toggle: (surface: Surface, showing: SidePanelOpening) => void;
  /** Closes the panel if it displays this content, including while `useSidePanelHold` is active. */
  close: (closing?: SidePanelClosing) => void;
  /** Renders the content into the panel while it displays this content. Call it in the returned JSX. */
  render: (content: ReactNode) => ReactNode;
}>;

/**
 * Displays content in the side panel of `AppShell`. The panel displays one content at a time. The
 * content remains part of the calling component, with its state and context. The panel closes when
 * the calling component is unmounted. `Surface` is the type of the value that identifies the
 * content, such as the item being edited, or `true` for a single content.
 */
export const useSidePanel = <
  Surface extends NonNullable<unknown>,
>(): UseSidePanelResult<Surface> => {
  const id = useId();
  const { activeId, token, isOpen } = usePanelState();
  const actions = useSidePanelActions();
  const { unregister } = actions;
  const panelId = useSidePanelId();
  const target = use(SidePanelTargetContext);
  // Each opening is a token, so the panel's state names which surface it shows: a refused opening
  // leaves the surface it shows, and a stale one is never shown. A counter, not a copy of state.
  const openings = useRef(0);
  // The surfaces of this opener's openings by token: the one shown and the latest asked for.
  const [surfaces, setSurfaces] = useState<ReadonlyMap<string, Surface>>(
    () => new Map(),
  );
  const isShowing = isOpen && activeId === id;
  const shownToken = activeId === id ? token : null;

  useEffect(() => () => unregister(id), [unregister, id]);

  const ask = (
    show: (opening: PanelOpening) => void,
    surface: Surface,
    { title, trigger }: SidePanelOpening,
  ) => {
    openings.current += 1;
    const opening = {
      id,
      token: `${id}:${String(openings.current)}`,
      title,
      trigger,
    };
    setSurfaces((current) => {
      const kept = new Map<string, Surface>();
      const shown = shownToken === null ? undefined : current.get(shownToken);
      if (shownToken !== null && shown !== undefined) {
        kept.set(shownToken, shown);
      }
      return kept.set(opening.token, surface);
    });
    show(opening);
  };

  return {
    surface: isShowing && token !== null ? (surfaces.get(token) ?? null) : null,
    isShowing,
    panelId,
    openerId: id,
    open: (surface: Surface, showing: SidePanelOpening) =>
      ask(actions.open, surface, showing),
    toggle: (surface: Surface, showing: SidePanelOpening) =>
      ask(actions.toggle, surface, showing),
    /**
     * Closes the panel from its own content, and only while it shows this opener's content. A
     * pending write's hold ends with it: the hold keeps a person and other openers from closing the
     * panel under the write, not the content from closing it once the write is done. Pass
     * `isOpenerRemoved` when the write removed the control that opened the panel (a Remove in the
     * panel's form): the focus then goes to the page's heading, even if that control leaves the
     * page only later, once its list is read again.
     */
    close: ({ isOpenerRemoved = false }: SidePanelClosing = {}) =>
      actions.end(id, isOpenerRemoved),
    render: (content: ReactNode) =>
      isShowing && target ? createPortal(content, target) : null,
  };
};

/**
 * Keeps the panel open while `isPending` is `true`, such as while a form is submitted. The user
 * cannot close the panel, and other content cannot replace it. The content can close it with
 * `close`.
 */
export const useSidePanelHold = (isPending: boolean) => {
  const { hold } = useSidePanelActions();
  useEffect(() => {
    hold(isPending);
    return () => hold(false);
  }, [hold, isPending]);
};

/**
 * Closes the panel when the displayed item no longer exists, such as after it is deleted
 * elsewhere. Set `isGone` when the data is loaded and does not contain the item. While
 * `useSidePanelHold` is active, the panel closes afterwards.
 */
export const useCloseSidePanelWhenGone = (
  panel: Readonly<{ openerId: string; isShowing: boolean }>,
  isGone: boolean,
) => {
  // `subjectGone` is made anew whenever the panel changes, so this runs again when a hold ends;
  // whether the panel closes is the reducer's rule.
  const { subjectGone } = useSidePanelActions();
  const { openerId, isShowing } = panel;
  useEffect(() => {
    if (isGone && isShowing) {
      subjectGone(openerId);
    }
  }, [isGone, isShowing, subjectGone, openerId]);
};
