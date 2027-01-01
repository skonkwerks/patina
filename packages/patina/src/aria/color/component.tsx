'use client';

import { type ReactNode, useId } from 'react';
import {
  Button as AriaButton,
  type Color,
  ColorPicker as AriaColorPicker,
  type ColorPickerProps as AriaColorPickerProps,
  Dialog as AriaDialog,
  DialogTrigger,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { useDescriptionId } from '../../internal/descriptionid.js';
import { fieldBoxStyles, fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import { Popover } from '../popover/index.js';
import { ColorArea } from './area.js';
import { ColorField } from './field.js';
import { ColorSlider } from './slider.js';
import { ColorSwatch } from './swatch.js';

export const colorPickerStyles = tv({
  slots: {
    value: 'flex min-w-0 items-center gap-2',
    // A swatch smaller than the control scale, inside the trigger's box.
    swatch: 'size-5',
    valueText: 'tabular-nums',
    popover: 'p-3',
    dialog: 'flex flex-col gap-3 outline-0',
    // The default content's slider and field are as wide as its color area.
    control: 'w-48',
  },
});

/** The trigger: the shared field box, as wide as what it shows. */
export const colorPickerTriggerStyles = tv({
  extend: fieldBoxStyles,
  base: 'hover:bg-surface-hover inline-flex h-8 cursor-pointer items-center self-start px-2',
});

export type ColorPickerProps = Omit<AriaColorPickerProps, 'children'> &
  (
    | {
        /** The visible label. Either `label` or `aria-label` is required. */
        label: string;
        'aria-label'?: undefined;
      }
    | {
        label?: undefined;
        /** The accessible name of a field without a visible label. */
        'aria-label': string;
      }
  ) &
  (
    | {
        /**
         * The controls in the popover, such as `ColorArea` and `ColorSlider`. Omit them to display
         * an area, a hue slider and a hexadecimal field.
         */
        children: ReactNode;
        hexFieldLabel?: undefined;
      }
    | {
        children?: undefined;
        /**
         * The label of the hexadecimal field in the default popover, such as "Hex". Required
         * without `children`.
         */
        hexFieldLabel: string;
      }
  ) &
  FieldHeaderProps & {
    /** Whether the field is disabled. Defaults to `false`. */
    isDisabled?: boolean;
    /** Additional class names for layout, such as margins. */
    className?: string;
  };

/** The color as the trigger writes it: hex, with the alpha only when the color is translucent. */
const colorText = (color: Color) =>
  color.toString(color.getChannelValue('alpha') < 1 ? 'hexa' : 'hex');

/**
 * A field that opens a popover for selecting a color.
 */
export const ColorPicker = ({
  label,
  'aria-label': ariaLabel,
  optionalText,
  info,
  description,
  children,
  hexFieldLabel,
  isDisabled = false,
  className,
  ...props
}: ColorPickerProps) => {
  const labelId = useId();
  const nameId = useId();
  const valueId = useId();
  const { descriptionId, 'aria-describedby': describedBy } =
    useDescriptionId(description);
  const styles = colorPickerStyles();
  return (
    <AriaColorPicker {...props}>
      {({ color }) => (
        <div className={fieldStyles().root({ className })}>
          <FieldHeader
            label={label}
            labelId={labelId}
            optionalText={optionalText}
            info={info}
            description={description}
            descriptionId={descriptionId}
            isDisabled={isDisabled}
          />
          <DialogTrigger>
            <AriaButton
              isDisabled={isDisabled}
              aria-labelledby={`${label === undefined ? nameId : labelId} ${valueId}`}
              aria-describedby={describedBy}
              className={(renderProps) => colorPickerTriggerStyles(renderProps)}
            >
              {label === undefined && (
                <span id={nameId} hidden>
                  {ariaLabel}
                </span>
              )}
              {/* The swatch takes the picker's color; React Aria names it for the color in words. */}
              <span id={valueId} className={styles.value()}>
                <ColorSwatch className={styles.swatch()} />
                <span className={styles.valueText()}>{colorText(color)}</span>
              </span>
            </AriaButton>
            <Popover placement='bottom start' className={styles.popover()}>
              <AriaDialog
                aria-label={label ?? ariaLabel}
                className={styles.dialog()}
              >
                {children ?? (
                  <>
                    <ColorArea
                      colorSpace='hsb'
                      xChannel='saturation'
                      yChannel='brightness'
                    />
                    <ColorSlider
                      colorSpace='hsb'
                      channel='hue'
                      className={styles.control()}
                    />
                    <ColorField
                      label={hexFieldLabel}
                      className={styles.control()}
                    />
                  </>
                )}
              </AriaDialog>
            </Popover>
          </DialogTrigger>
        </div>
      )}
    </AriaColorPicker>
  );
};
