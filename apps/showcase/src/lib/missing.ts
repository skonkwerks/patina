import { SITE_LOCALE } from './locale.js';

/** A required field: its label, and what is typed in it now. */
export type RequiredField = { label: string; value: string };

/** The labels of the required fields still empty, in the form's order. */
export const missingFields = (
  fields: readonly RequiredField[],
): readonly string[] =>
  fields
    .filter((field) => field.value.trim() === '')
    .map((field) => field.label);

const listed = new Intl.ListFormat(SITE_LOCALE, {
  style: 'long',
  type: 'conjunction',
});

/**
 * Why the submit button cannot be pressed yet, naming the fields still to set, such as "Set Name
 * and Email first", or nothing once every required field holds something.
 */
export const missingReason = (labels: readonly string[]): string | undefined =>
  labels.length === 0 ? undefined : `Set ${listed.format(labels)} first`;
