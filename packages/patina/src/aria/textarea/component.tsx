'use client';

import { TextAreaBase, type TextAreaFieldProps } from './base.js';

export { textAreaInputStyles } from './base.js';

export type TextAreaProps = TextAreaFieldProps;

/**
 * A text field with several lines. To accept dropped text, use `TextDropArea`.
 */
export const TextArea = (props: TextAreaProps) => (
  <TextAreaBase {...props} renderInput={(input) => input} />
);
