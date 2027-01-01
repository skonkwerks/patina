'use client';

import { createContext, use } from 'react';

import type { PanelOpening } from './action.js';
import type { PanelHold, PanelState } from './state.js';

export type SidePanelActions = Readonly<{
  /**
   * Opens the opener's content, or closes the panel when it shows the opening with the token
   * `closes`. Says whether the opening is now what the panel shows.
   */
  toggle: (opening: PanelOpening, closes: string | null) => boolean;
  /** Shows the opener's content, whatever the panel showed before; false when it was refused. */
  open: (opening: PanelOpening) => boolean;
  /** A person closes the panel, by its close control or Escape. */
  close: () => void;
  /**
   * The opener's content closes itself, as a form does once its write has succeeded;
   * `isOpenerRemoved` says the write removed the control that opened it, and `token` ends only that
   * opening.
   */
  end: (id: string, isOpenerRemoved: boolean, token?: string) => void;
  /** The opener's subject is gone from its list. */
  subjectGone: (id: string) => void;
  /** Keeps the panel for a pending write, until the function it returns is called. */
  hold: (hold: PanelHold) => () => void;
  /** The focus a closing owed was given. */
  focusGiven: () => void;
  /** An opener left the page. */
  unregister: (id: string) => void;
  /** The panel's body element while it is open, which an opener's content is rendered into. */
  setContentTarget: (element: HTMLElement | null) => void;
}>;

export const SidePanelStateContext = createContext<PanelState | null>(null);
export const SidePanelActionsContext = createContext<SidePanelActions | null>(
  null,
);
/** The panel's body element while it is open, or null. */
export const SidePanelTargetContext = createContext<HTMLElement | null>(null);
/** The token of the opening whose content this is rendered in, or null outside the panel. */
export const SidePanelContentContext = createContext<string | null>(null);
/** The panel's element id, which an opener names in `aria-controls`. */
export const SidePanelIdContext = createContext<string | null>(null);

const required = <T>(value: T | null, name: string): T => {
  if (value === null) {
    throw new Error(
      `${name} needs a SidePanelProvider (or an AppShell) above it`,
    );
  }
  return value;
};

/** The panel's whole state, with its openers and its focus mechanics: for the family alone. */
export const usePanelState = (): PanelState =>
  required(use(SidePanelStateContext), 'The side panel');

export const useSidePanelActions = (): SidePanelActions =>
  required(use(SidePanelActionsContext), 'The side panel');

export const useSidePanelId = (): string =>
  required(use(SidePanelIdContext), 'The side panel');
