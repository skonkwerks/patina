'use client';

import { type RefObject, use } from 'react';
import { ComboBoxStateContext } from 'react-aria-components';

import {
  useShownErrorFollowsValue,
  type ValidationDependenciesProps,
} from '../../internal/shownerror.js';

type ShownErrorProps = ValidationDependenciesProps & {
  field: RefObject<HTMLDivElement | null>;
};

/**
 * Keeps the combo box's shown error true to what it judges, chosen from the list, typed, or set by
 * the application, controlled or not. React Aria commits a combo box's validation only when the
 * field is left, so without this, "Choose a region" would stand under a region just chosen with
 * Enter while the input keeps the focus. Its validation reads the chosen value and the typed text
 * (with `allowsCustomValue` the typed text is the value), so it follows both, and the values the
 * caller's `validate` also reads (`validationDependencies`): the chosen value and the typed text
 * are React Aria's own state, whose identity changes only when it does. They are read from React
 * Aria's state, which only a component inside the combo box can reach.
 */
const C = ({ field, validationDependencies = [] }: ShownErrorProps) => {
  const state = use(ComboBoxStateContext);
  useShownErrorFollowsValue(field, state?.value, [
    state?.inputValue,
    ...validationDependencies,
  ]);
  return null;
};

C.displayName = 'ComboBoxShownError';
export default C;
