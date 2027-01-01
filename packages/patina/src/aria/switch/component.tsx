'use client';

import {
  SwitchButton,
  SwitchField,
  type SwitchFieldProps,
  Text,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { choiceControlStyles } from '../../internal/field.js';
import { focusRing } from '../../internal/focus.js';
import { Spinner } from '../../spinner/index.js';

/** A switch: the shared choice control with a track for its mark, and a thumb that slides when on. */
export const switchStyles = tv({
  extend: choiceControlStyles,
  slots: {
    // Declared so the variants below can name them; their classes come from the choice control.
    button: '',
    description: '',
    mark: 'bg-control-border group-selected:bg-primary w-9 rounded-full px-0.5 transition-colors',
    thumb:
      'bg-surface group-selected:translate-x-4 flex h-4 w-4 items-center justify-center rounded-full shadow transition-transform',
    spinner: 'text-surface-foreground-muted',
  },
  variants: {
    // While its write is on its way, the switch is busy, not disabled: it keeps its full look.
    isPending: { true: { button: 'cursor-progress' } },
    // Pending words stand in for a description the switch does not show: said, but not seen, so the
    // switch keeps its height in a row.
    isDescriptionHidden: { true: { description: 'sr-only' } },
  },
});

export type SwitchProps = Omit<SwitchFieldProps, 'className' | 'children'> & {
  /** The visible label. It must not change with the state. */
  children: string;
  /** Help text below the label. It is replaced by `pendingText` while `isPending` is `true`. */
  description?: string;
  /** Additional class names for layout, such as margins. */
  className?: string;
} & (
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether a change is being saved. The switch displays a progress indicator and cannot be
         * changed.
         */
        isPending: boolean;
        /**
         * The text displayed instead of the description while `isPending` is `true`, such as
         * "Saving". Required with `isPending`.
         */
        pendingText: string;
      }
  );

/**
 * A setting that is either on or off and takes effect immediately. For a value that is submitted
 * with a form, use `Checkbox`.
 */
export const Switch = ({
  children,
  description,
  isPending = false,
  pendingText,
  className,
  ...rest
}: SwitchProps) => (
  <SwitchField
    {...rest}
    isReadOnly={isPending || rest.isReadOnly}
    className={switchStyles().root({ className })}
  >
    {({ isDisabled }) => {
      const styles = switchStyles({ isDisabled, isPending });
      return (
        <>
          <SwitchButton className={styles.button()}>
            {({ isFocusVisible }) => (
              <>
                <span
                  className={styles.mark({
                    className: focusRing({ isFocusVisible }),
                  })}
                >
                  <span className={styles.thumb()}>
                    {isPending && (
                      <Spinner size='sm' className={styles.spinner()} />
                    )}
                  </span>
                </span>
                <span className={styles.label()}>{children}</span>
              </>
            )}
          </SwitchButton>
          {/* While pending, the words that say so are the switch's description, in place of its own:
              shown where it has one, and only said where it has none, so the switch keeps its height. */}
          {isPending ? (
            <Text
              slot='description'
              className={styles.description({
                isDescriptionHidden: !description,
              })}
            >
              {pendingText}
            </Text>
          ) : (
            description && (
              <Text slot='description' className={styles.description()}>
                {description}
              </Text>
            )
          )}
        </>
      );
    }}
  </SwitchField>
);
