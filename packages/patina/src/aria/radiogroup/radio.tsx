'use client';

import {
  RadioButton,
  RadioField,
  type RadioFieldProps,
  Text,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { choiceControlStyles } from '../../internal/field.js';
import { focusRing } from '../../internal/focus.js';
import { RadioMark } from '../../internal/radiomark.js';

/**
 * A radio choice: the shared choice control, whose mark is the shared radio mark (`radioMarkStyles`):
 * a circle with a control's edge that shows a dot when chosen.
 */
export const radioStyles = tv({ extend: choiceControlStyles });

export type RadioProps = Omit<RadioFieldProps, 'className' | 'children'> & {
  /** The visible label. */
  children: string;
  /** Help text below the label. */
  description?: string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * An option of a `RadioGroup`.
 */
export const Radio = ({
  children,
  description,
  className,
  ...rest
}: RadioProps) => (
  <RadioField {...rest} className={radioStyles().root({ className })}>
    {({ isDisabled }) => {
      const styles = radioStyles({ isDisabled });
      return (
        <>
          <RadioButton className={styles.button()}>
            {({ isFocusVisible, isSelected }) => (
              <>
                <RadioMark
                  isSelected={isSelected}
                  className={styles.mark({
                    className: focusRing({ isFocusVisible }),
                  })}
                />
                <span className={styles.label()}>{children}</span>
              </>
            )}
          </RadioButton>
          {description && (
            <Text slot='description' className={styles.description()}>
              {description}
            </Text>
          )}
        </>
      );
    }}
  </RadioField>
);
