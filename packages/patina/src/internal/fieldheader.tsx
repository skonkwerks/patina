'use client';

import type { ReactNode } from 'react';
import { Label, Text } from 'react-aria-components';

import { fieldStyles } from './field.js';
import { FieldContextBoundary } from './fieldcontextboundary.js';

/** U+2060 WORD JOINER: no line may break on either side of it. */
const WORD_JOINER = '\u2060';

/**
 * The header properties of every field with a label above its control. The label row holds the
 * label, `optionalText` and `info`; the `description` is below it. The React Aria contexts of the
 * field do not reach `info`, so a button there is not taken for a part of the field.
 */
export type FieldHeaderProps = {
  /**
   * Text after the label of an optional field, such as "(optional)". It is part of the accessible
   * name and does not affect validation. Not displayed without a visible `label`.
   */
  optionalText?: string;
  /**
   * A control next to the label, such as an `InfoButton` that opens a help panel. Do not use it in
   * a modal dialog or a side panel, where the help panel cannot be displayed.
   */
  info?: ReactNode;
  /** Help text below the label, associated with the control through `aria-describedby`. */
  description?: string;
};

type FieldHeaderPartsProps = FieldHeaderProps & {
  label?: string;
  /**
   * Draws the label without `label`, for React Aria to fill: a `ColorSlider` without one shows its
   * channel's name. By default the label is drawn when `label` is given and not empty.
   */
  hasLabel?: boolean;
  /**
   * The label's id, for a field that names its control itself (`ColorPicker`, `MultiSelect`); a
   * React Aria field gives its label an id through its context.
   */
  labelId?: string;
  /**
   * Inside the label, after its text and before `optionalText`: `Select`'s count, read with the
   * label.
   */
  count?: ReactNode;
  /** At the end of the label row: a slider's value, a text area's actions. */
  end?: ReactNode;
  /**
   * The description's id, for a field whose React Aria component has no description slot (a
   * slider) or that is not one React Aria field (`ColorPicker`, `MultiSelect`): the field lists it
   * in its control's `aria-describedby` itself. Without it, the description takes React Aria's
   * `description` slot, which the field wires to its control.
   */
  descriptionId?: string;
  /**
   * The pending sign of a field whose choices are read, at the end of the label's line: the
   * spinner and its words (`FieldPending`), from a `Select` or a `ComboBox` given `pendingText`.
   * Given whenever the field can be pending, and drawing nothing while it is not; the field wires
   * the words to its control itself, since they come and go after it mounts.
   */
  pending?: ReactNode;
  /** Draws the label disabled, with the field. */
  isDisabled?: boolean;
};

/**
 * The header of every field whose label stands above its control, defined once: the label row and
 * the description, in that order, rendered inside the React Aria field so that React Aria wires the
 * label and the description to the control through its slots. The field renders its control next,
 * and its error after the control. A single `Checkbox`, `Radio` or `Switch` has its label beside
 * its mark, and no header.
 *
 * The label row holds the label, its `count` and `optionalText` inside it, then `info`, then the
 * `pending` sign at the end of the label's line, and `end` at the row's far end; it is drawn when
 * there is a label, an `info`, an `end` or a `pending`. A label too long for the row wraps onto
 * further lines: `info` follows its last word, on whatever line it ends, and `pending` stands at
 * the end of its first line. The description is drawn only when there is one: a field's pending
 * sign stands in the label row, which is there anyway, so nothing is reserved for it and the
 * control never moves when it comes or goes.
 */
export const FieldHeader = ({
  label,
  hasLabel = label !== undefined && label !== '',
  labelId,
  count,
  optionalText,
  info,
  end,
  description,
  descriptionId,
  pending,
  isDisabled = false,
}: FieldHeaderPartsProps) => {
  const parts = fieldStyles({ isDisabled });
  const hasDescription = description !== undefined && description !== '';
  return (
    <>
      {(hasLabel ||
        info !== undefined ||
        end !== undefined ||
        pending !== undefined) && (
        <div className={parts.labelRow()}>
          <div className={parts.labelLine()}>
            {(hasLabel || info !== undefined) && (
              <div className={parts.labelText()}>
                {hasLabel && (
                  <Label id={labelId} className={parts.label()}>
                    {/* Without `label`, the children stay unset, so React Aria can fill the
                      label. */}
                    {label === undefined ? undefined : (
                      <>
                        {label}
                        {count}
                        {/* The space is its own text, outside the span, so that the accessible
                          name keeps it. */}
                        {optionalText !== undefined && ' '}
                        {optionalText !== undefined && (
                          <span className={parts.optional()}>
                            {optionalText}
                          </span>
                        )}
                      </>
                    )}
                  </Label>
                )}
                {info !== undefined && (
                  <>
                    {/* A word joiner, hidden from assistive technology, holds the info control
                      to the label's last word: Chromium breaks a line before an inline box even
                      in text that forbids breaks, but not before the joiner. */}
                    <span aria-hidden>{WORD_JOINER}</span>
                    <div className={parts.info()}>
                      <FieldContextBoundary>{info}</FieldContextBoundary>
                    </div>
                  </>
                )}
              </div>
            )}
            {pending}
          </div>
          {end !== undefined && <div className={parts.rowEnd()}>{end}</div>}
        </div>
      )}
      {hasDescription &&
        (descriptionId === undefined ? (
          <Text slot='description' className={parts.description()}>
            {description}
          </Text>
        ) : (
          <span id={descriptionId} className={parts.description()}>
            {description}
          </span>
        ))}
    </>
  );
};
