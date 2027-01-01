'use client';

import {
  type ReactNode,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import type { PanelOpening } from './action.js';
import {
  SidePanelContentContext,
  SidePanelTargetContext,
  usePanelState,
  useSidePanelActions,
  useSidePanelId,
} from './context.js';
import { isPanelHeld } from './state.js';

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
export type SidePanelClosing<Surface = unknown> = Readonly<{
  /**
   * The value of the content to close, as passed to `open` or `toggle`. The panel stays open when
   * it displays another value by then, such as after a request that did not hold the panel, and when
   * the value is `undefined`. Omit the property to close the displayed content.
   */
  surface?: Surface;
  /**
   * Whether the element that opened the panel is being removed, such as after its item is deleted.
   * Focus moves to the page heading instead. Defaults to `false`.
   */
  isOpenerRemoved?: boolean;
}>;

/** An opening the panel accepted, and the value it was opened with. */
type Opening<Surface> = Readonly<{ token: string; surface: Surface }>;

/** The value returned by `useSidePanel`. */
export type UseSidePanelResult<Surface> = Readonly<{
  /** The value passed to `open` or `toggle`, or `null` while the panel does not display this content. */
  surface: Surface | null;
  /**
   * Whether the panel displays content of this hook. Use it for `aria-expanded` of a single button.
   * With a button for each item, compare `surface` with the item instead.
   */
  isShowing: boolean;
  /**
   * Whether `useSidePanelHold` keeps the panel open, whichever content it displays. `open` and
   * `toggle` have no effect then. Use it to disable the buttons that open the panel.
   */
  isHeld: boolean;
  /** The `id` of the panel, for `aria-controls` of the button. */
  panelId: string;
  /** The identifier of this hook instance, for `useCloseSidePanelWhenGone`. */
  openerId: string;
  /**
   * Opens the panel with this content, replacing other content. No effect while `useSidePanelHold`
   * keeps the displayed content.
   */
  open: (surface: Surface, showing: SidePanelOpening) => void;
  /**
   * Opens the panel with this content, or closes it when it displays the same `surface`, compared
   * with `Object.is`. For items, pass a value that stays the same, such as the `id`.
   */
  toggle: (surface: Surface, showing: SidePanelOpening) => void;
  /** Closes the panel if it displays this content, including while `useSidePanelHold` is active. */
  close: (closing?: SidePanelClosing<Surface>) => void;
  /**
   * Renders the content into the panel while it displays this content. Call it in the returned JSX.
   * For items, set a `key` from `surface` on content with its own state, such as a form, so the
   * state of one item is not kept for the next.
   */
  render: (content: ReactNode) => ReactNode;
}>;

/**
 * Displays content in the side panel of `AppShell`. The panel displays one content at a time. The
 * content remains part of the calling component, with its state and context. The panel closes when
 * the calling component is unmounted. `open`, `toggle` and `close` are the same functions on every
 * render, so an effect can depend on them. `Surface` is the type of the value that identifies the
 * content, such as the item being edited, or `true` for a single content.
 */
export const useSidePanel = <
  Surface extends NonNullable<unknown>,
>(): UseSidePanelResult<Surface> => {
  const id = useId();
  const state = usePanelState();
  const { activeId, token, isOpen } = state;
  const actions = useSidePanelActions();
  const { unregister } = actions;
  const panelId = useSidePanelId();
  const target = use(SidePanelTargetContext);
  // Each opening is a token, so the panel's state names which one it shows, and a stale one is
  // never shown. A counter, not a copy of state.
  const openings = useRef(0);
  // This opener's last accepted opening: in state for what is rendered, and in a ref for `toggle`
  // and `close`, which may be called before the render that shows it, or from an earlier one.
  const [shown, setShown] = useState<Opening<Surface> | null>(null);
  const latest = useRef<Opening<Surface> | null>(null);
  const isShowing = isOpen && activeId === id;

  // In the layout phase, while the content still holds the focus it is about to lose.
  useLayoutEffect(() => () => unregister(id), [unregister, id]);

  // Made once, since they read only the refs and the panel's own actions: an effect may name one.
  const controls = useMemo(() => {
    const ask = (
      show: (opening: PanelOpening) => boolean,
      surface: Surface,
      { title, trigger }: SidePanelOpening,
    ) => {
      openings.current += 1;
      const opening = { token: `${id}:${String(openings.current)}`, surface };
      if (show({ id, token: opening.token, title, trigger })) {
        latest.current = opening;
        setShown(opening);
      }
    };
    const tokenOf = (surface: Surface | undefined) =>
      latest.current !== null && Object.is(latest.current.surface, surface)
        ? latest.current.token
        : null;
    return {
      open: (surface: Surface, showing: SidePanelOpening) =>
        ask(actions.open, surface, showing),
      toggle: (surface: Surface, showing: SidePanelOpening) =>
        ask(
          (opening) => actions.toggle(opening, tokenOf(surface)),
          surface,
          showing,
        ),
      close: (closing: SidePanelClosing<Surface> = {}) => {
        const { isOpenerRemoved = false } = closing;
        // Asked of the key, not the value: an item that turned out to be undefined closes nothing.
        if (!('surface' in closing)) {
          actions.end(id, isOpenerRemoved);
          return;
        }
        const ended = tokenOf(closing.surface);
        if (ended !== null) {
          actions.end(id, isOpenerRemoved, ended);
        }
      },
    };
  }, [actions, id]);

  return {
    ...controls,
    surface: isShowing && shown?.token === token ? shown.surface : null,
    isShowing,
    isHeld: isPanelHeld(state),
    panelId,
    openerId: id,
    render: (content) =>
      isShowing && target
        ? createPortal(
            <SidePanelContentContext value={token}>
              {content}
            </SidePanelContentContext>,
            target,
          )
        : null,
  };
};

/**
 * Keeps the panel open while `isPending` is `true`, such as while a form is submitted. The user
 * cannot close the panel, and other content cannot replace it. The content can close it with
 * `close`. Call it in the component that is rendered in the panel. The panel stays open until all
 * holds of the displayed content end. Content that is replaced while it is pending needs a `key`, so
 * that its hold does not apply to the next content.
 */
export const useSidePanelHold = (isPending: boolean) => {
  const key = useId();
  const token = use(SidePanelContentContext);
  const { hold } = useSidePanelActions();
  useEffect(
    () => (isPending ? hold({ key, token }) : undefined),
    [hold, isPending, key, token],
  );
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
  const { subjectGone } = useSidePanelActions();
  // Named by the effect, so it runs again when a hold ends.
  const isHeld = isPanelHeld(usePanelState());
  const { openerId, isShowing } = panel;
  useEffect(() => {
    if (isGone && isShowing && !isHeld) {
      subjectGone(openerId);
    }
  }, [isGone, isShowing, isHeld, subjectGone, openerId]);
};
