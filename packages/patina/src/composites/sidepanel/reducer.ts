import { produce } from 'immer';

import type { SidePanelAction } from './action.js';
import { initialPanelState, isPanelHeld, type PanelState } from './state.js';

/**
 * The side panel's rules, in one place: one thing shown at a time; the opener's control closes what
 * it opened; an opener closes only its own content; and a held panel keeps what it shows until its
 * content ends it. An action the rules refuse returns the same state, which is how the provider
 * knows it was refused: a refusal returns `state` itself, and `produce` returns it too when its
 * recipe changes nothing.
 */
export const sidePanelReducer = (
  state: PanelState,
  action: SidePanelAction,
): PanelState => {
  const isShown = (id: string) => state.isOpen && state.activeId === id;
  switch (action.type) {
    case 'TOGGLE':
    case 'OPEN': {
      if (isPanelHeld(state)) {
        return state;
      }
      // The control that opened the panel closes it; another control replaces its content.
      if (
        action.type === 'TOGGLE' &&
        state.isOpen &&
        state.token === action.payload.closes
      ) {
        return produce(state, (draft) => {
          draft.isOpen = false;
        });
      }
      const { id, token, title, trigger } = action.payload;
      return produce(state, (draft) => {
        draft.activeId = id;
        draft.token = token;
        draft.title = title;
        draft.trigger = trigger;
        draft.isOpen = true;
      });
    }
    case 'CLOSE':
      if (isPanelHeld(state) || !state.isOpen) {
        return state;
      }
      return produce(state, (draft) => {
        draft.isOpen = false;
      });
    case 'END': {
      // The content that holds the panel may end it: its write is done. Its hold keeps nothing
      // once the panel is closed or shows another opening, and leaves with the content.
      const { id, token } = action.payload;
      if (!isShown(id) || (token !== undefined && token !== state.token)) {
        return state;
      }
      return produce(state, (draft) => {
        draft.isOpen = false;
      });
    }
    case 'SUBJECT_GONE':
      // A form with a pending write stays until its write ends.
      if (isPanelHeld(state) || !isShown(action.payload.id)) {
        return state;
      }
      return produce(state, (draft) => {
        draft.isOpen = false;
      });
    case 'HOLD':
      return { ...state, holds: [...state.holds, action.payload] };
    case 'RELEASE':
      return {
        ...state,
        holds: state.holds.filter(({ key }) => key !== action.payload.key),
      };
    case 'UNREGISTER':
      // Only the shown opener leaving closes the panel; any other is not shown.
      if (state.activeId !== action.payload.id) {
        return state;
      }
      return { ...initialPanelState, holds: state.holds };
    case 'OWE_FOCUS':
      return produce(state, (draft) => {
        draft.focusOwed = action.payload;
      });
    case 'FOCUS_GIVEN':
      return produce(state, (draft) => {
        draft.focusOwed = null;
      });
    default:
      return state;
  }
};
