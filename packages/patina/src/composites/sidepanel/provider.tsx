'use client';

import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { focusPageHeading } from '../../header/index.js';
import type { PanelOpening, SidePanelAction } from './action.js';
import {
  type SidePanelActions,
  SidePanelActionsContext,
  SidePanelIdContext,
  SidePanelStateContext,
  SidePanelTargetContext,
} from './context.js';
import { sidePanelReducer } from './reducer.js';
import { initialPanelState } from './state.js';

/**
 * Whether the focus is on the page outside the panel. Before a closing, that means the person is
 * elsewhere on the page, where a panel closing beside them leaves the focus; after a closing gave
 * the focus, that it landed. A modal opened from the panel's content, such as a confirmation, stands
 * outside the page, so the focus in it counts as the panel's.
 */
const isFocusOnPage = (panel: HTMLElement | null) => {
  const active = document.activeElement;
  return Boolean(
    active && panel?.parentElement?.contains(active) && !panel.contains(active),
  );
};

/**
 * Gives the focus to the control that opened what the panel showed, or to the page's heading when
 * there is none to give it to: the opener is gone, or the panel's own write removed it (`opener` is
 * then null).
 */
const giveFocus = (opener: EventTarget | null) => {
  if (opener instanceof HTMLElement && opener.isConnected) {
    opener.focus();
  } else {
    focusPageHeading();
  }
};

export type SidePanelProviderProps = {
  /** The shell with its pages and a `SidePanel`. */
  children: ReactNode;
};

/**
 * Provides the state of the side panel. `AppShell` renders it. Render it once in a custom shell,
 * around the pages and the `SidePanel`.
 */
export const SidePanelProvider = ({ children }: SidePanelProviderProps) => {
  const [state, setState] = useState(initialPanelState);
  const panelId = useId();
  const [contentTarget, setContentTarget] = useState<HTMLElement | null>(null);
  // The state after every action so far, ahead of the render that shows it: an action taken later
  // in the same handler, or after an `await` in it, is decided on what the panel shows by then, not
  // on what it showed when the handler was made. Read and written by actions only, never in render.
  const latest = useRef(initialPanelState);

  // Made once: an action reads nothing of a render, so an effect may name one and not run again.
  const actions = useMemo((): SidePanelActions => {
    const send = (action: SidePanelAction) => {
      latest.current = sidePanelReducer(latest.current, action);
      setState(latest.current);
    };
    const isRefused = (action: SidePanelAction) =>
      sidePanelReducer(latest.current, action) === latest.current;
    // A closing gives the focus back in the same call, while the panel's content still holds it, so
    // it never falls to the document; unless the person is elsewhere on the page. While a modal
    // opened from the content is open, React Aria keeps the page inert and nothing on it takes the
    // focus: the closing then owes the focus, and gives it once the modal has left with the content
    // (below).
    const closing = (action: SidePanelAction, isOpenerRemoved = false) => {
      if (isRefused(action)) {
        return;
      }
      const panel = document.getElementById(panelId);
      const target = isOpenerRemoved ? null : latest.current.trigger;
      if (!isFocusOnPage(panel)) {
        giveFocus(target);
        if (!isFocusOnPage(panel)) {
          send({ type: 'OWE_FOCUS', payload: { target } });
        }
      }
      send(action);
    };
    const isShown = ({ token }: PanelOpening) =>
      latest.current.isOpen && latest.current.token === token;
    return {
      toggle: (opening, closes) => {
        const action: SidePanelAction = {
          type: 'TOGGLE',
          payload: { ...opening, closes },
        };
        // The control may be anywhere, the panel's own content included, so a closing gives the
        // focus back as any other does.
        if (latest.current.isOpen && latest.current.token === closes) {
          closing(action);
        } else {
          send(action);
        }
        return isShown(opening);
      },
      open: (opening) => {
        send({ type: 'OPEN', payload: opening });
        return isShown(opening);
      },
      close: () => closing({ type: 'CLOSE' }),
      end: (id, isOpenerRemoved, token) =>
        closing(
          { type: 'END', payload: { id, token, isOpenerRemoved } },
          isOpenerRemoved,
        ),
      subjectGone: (id) => closing({ type: 'SUBJECT_GONE', payload: { id } }),
      hold: (hold) => {
        send({ type: 'HOLD', payload: hold });
        return () => send({ type: 'RELEASE', payload: { key: hold.key } });
      },
      unregister: (id) => {
        const { isOpen, activeId, trigger } = latest.current;
        // Asked before the content leaves with its opener. The focus is given after, once it is
        // known whether the control that opened the panel left too.
        const isFocusLost =
          isOpen &&
          activeId === id &&
          document.activeElement !== document.body &&
          !isFocusOnPage(document.getElementById(panelId));
        send({ type: 'UNREGISTER', payload: { id } });
        if (isFocusLost) {
          send({ type: 'OWE_FOCUS', payload: { target: trigger } });
        }
      },
      focusGiven: () => send({ type: 'FOCUS_GIVEN' }),
      setContentTarget,
    };
  }, [panelId]);

  // React Aria lets go of the page once the modal's own effects are cleaned up, which happens
  // before this effect runs in the commit that removed the modal.
  const { focusOwed } = state;
  const { focusGiven } = actions;
  useEffect(() => {
    if (focusOwed !== null) {
      giveFocus(focusOwed.target);
      focusGiven();
    }
  }, [focusOwed, focusGiven]);

  return (
    <SidePanelIdContext value={panelId}>
      <SidePanelActionsContext value={actions}>
        <SidePanelStateContext value={state}>
          <SidePanelTargetContext value={contentTarget}>
            {children}
          </SidePanelTargetContext>
        </SidePanelStateContext>
      </SidePanelActionsContext>
    </SidePanelIdContext>
  );
};
