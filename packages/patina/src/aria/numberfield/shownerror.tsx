'use client';

import { use, useEffect, useRef } from 'react';
import {
  type NumberFieldProps,
  NumberFieldStateContext,
} from 'react-aria-components';

type ShownErrorProps = Pick<
  NumberFieldProps,
  'validate' | 'minValue' | 'maxValue' | 'step' | 'commitBehavior'
>;

/** Whether a number is a whole number of steps from the least, allowing for floating point. */
const isOnStep = (value: number, step: number, minValue = 0) => {
  const steps = (value - minValue) / step;
  const tolerance = 4 * Number.EPSILON * Math.max(1, Math.abs(steps));
  return Math.abs(steps - Math.round(steps)) <= tolerance;
};

/**
 * Whether leaving the field would leave no error for a typed number. By default React Aria moves a
 * number into its bounds and onto its step as it commits it, so only the field's `validate` can
 * refuse it, judged here on the number within its bounds; with `commitBehavior='validate'` it keeps
 * the number as typed, and one out of its bounds or between its steps is an error.
 */
const isFixed = (
  typed: number,
  { validate, minValue, maxValue, step, commitBehavior }: ShownErrorProps,
) => {
  if (Number.isNaN(typed)) {
    return false;
  }
  const value = Math.min(
    maxValue ?? Number.POSITIVE_INFINITY,
    Math.max(minValue ?? Number.NEGATIVE_INFINITY, typed),
  );
  if (
    commitBehavior === 'validate' &&
    (value !== typed ||
      (step !== undefined && !isOnStep(typed, step, minValue)))
  ) {
    return false;
  }
  const reason = validate?.(value);
  return (
    reason === undefined ||
    reason === null ||
    typeof reason === 'boolean' ||
    reason.length === 0
  );
};

/**
 * Clears the number field's shown error on the keystroke that fixes it. React Aria commits a typed
 * number, and judges it, only when the field is left. A press on the submit button leaves the
 * field, so the error went as the press began, the button moved up from under the pointer, and the
 * press was lost. Only the shown error is cleared here: the value is still committed, formatted and
 * judged when the field is left, so the text and the caret are not touched while the person types.
 * The typed number is React Aria's own state, which only a component inside the field can reach.
 */
const C = (rules: ShownErrorProps) => {
  const state = use(NumberFieldStateContext);
  const typed = state?.numberValue ?? Number.NaN;
  // The number the effect last saw, so only a change of it clears an error; nothing renders from it.
  const seen = useRef(typed);
  // No dependency list: `validate` is often made anew on every render, and `seen` tells a change.
  useEffect(() => {
    if (state === null || Object.is(seen.current, typed)) {
      return;
    }
    seen.current = typed;
    if (state.displayValidation.isInvalid && isFixed(typed, rules)) {
      state.resetValidation();
    }
  });
  return null;
};

C.displayName = 'NumberFieldShownError';
export default C;
