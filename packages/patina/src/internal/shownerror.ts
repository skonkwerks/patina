'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';

/** What every field whose shown error follows its value takes for a `validate` that reads more. */
export type ValidationDependenciesProps = {
  /**
   * Other values that `validate` reads, such as the first entry of a confirmed password. While an
   * error is displayed, the field is validated again when one of them changes. Values are compared by
   * identity.
   */
  validationDependencies?: readonly unknown[];
};

const NONE: readonly unknown[] = [];

/** Whether two lists hold the same values in the same order, each compared by identity. */
const isSame = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

/**
 * The value a field has now, for `useShownErrorFollowsValue`: the app's `value`, or, in a field the
 * app gives none, what the person last entered. Without it, an error in such a field stood until
 * the field lost the focus. When a press of the submit button took it, the error went away under
 * the pointer and the button moved up with it, so the release missed the button and nothing was
 * submitted. The field passes the `onChange` given here to React Aria in place of its own.
 */
export const useFollowedValue = <Value, Changed>(
  value: Value | undefined,
  onChange: ((next: Changed) => void) | undefined,
) => {
  const [entered, setEntered] = useState<{ value: Changed }>();
  return {
    followed: value === undefined ? entered?.value : value,
    onChange: (next: Changed) => {
      setEntered({ value: next });
      onChange?.(next);
    },
  };
};

/**
 * Keeps a field's shown error true to its value. React Aria shows the validation it last
 * committed. It commits on submit and on the input's native `change` event, which a browser fires
 * only when the person leaves a field they changed; a form reset clears the shown error instead.
 * So an error stood after a value set from code (an applied suggestion, an inserted subject, a
 * preset) and, in a text field, while the person typed the fix. While the field shows an error,
 * each change of its value (`useFollowedValue`) commits again; a field showing no error is left alone, so none
 * appears before the person has done anything.
 *
 * A `validate` can read more than the field's value, such as the other entry of a passphrase typed
 * twice. The values it reads are the field's `validationDependencies`, and a change of any of them
 * commits again in the same way, so an error the person fixed in the other field clears.
 *
 * A field that mounts is left alone: nothing it has committed can show yet, and a commit then would
 * clear a server error the person never fixed (a form's `validationErrors`, shown from the start),
 * which React Aria keeps until the person changes the field's value.
 *
 * A number field's `value` changes only when React Aria commits the typed text (on blur, Enter,
 * paste, or a step button), so there this clears the error for a value set from code, and the
 * field's own `ShownError` clears it for a typed fix, on the keystroke that makes it.
 *
 * A date or time field (and a date picker) has no visible input: its form value lives in a hidden
 * input that carries no `aria-invalid`, beside a second hidden input for the browser's autofill
 * (`form=""`, so it is never submitted). There the field's root says it shows an error
 * (`data-invalid`), and the commit goes to the form input. React Aria commits a date field when the
 * focus leaves it changed, and a date picker also when a date is chosen in its calendar.
 *
 * This relies on how the installed React Aria implements commits, not on its documented API: the
 * native `change` listener of its private `useFormValidation`, and the date fields' two hidden
 * inputs (react-aria 3.54.0, react-aria-components 1.23.0). Check it again when upgrading React
 * Aria: show an error, set the value from code, and see the error clear (the `SetFromCode` stories
 * of `DateField`, `TimeField`, `DatePicker` and `DateRangePicker` do this for the date fields), and
 * change a value `validate` reads (the `Contract/Validation dependencies` story does this for every
 * field).
 */
export const useShownErrorFollowsValue = (
  field: RefObject<HTMLElement | null>,
  value: unknown,
  validationDependencies: readonly unknown[] = NONE,
) => {
  // What the effect saw on its last run, committed or not, so an unchanged render commits nothing;
  // read and written only in the effect, and nothing renders from it.
  const seen = useRef<readonly unknown[] | null>(null);
  // No dependency list: the field's dependencies are a list of the caller's, compared by identity
  // here, as React compares an effect's.
  useEffect(() => {
    const now = [value, ...validationDependencies];
    const before = seen.current;
    seen.current = now;
    if (before === null || isSame(before, now)) {
      return;
    }
    const root = field.current;
    if (root === null) {
      return;
    }
    const shownInput =
      root.querySelector(
        'input[aria-invalid="true"], textarea[aria-invalid="true"]',
      ) ??
      (root.matches('[data-invalid]')
        ? root.querySelector('input:not([form=""])')
        : null);
    shownInput?.dispatchEvent(new Event('change'));
  });
};
