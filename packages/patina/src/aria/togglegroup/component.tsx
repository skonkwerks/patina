'use client';

import { useId } from 'react';
import {
  ToggleButtonGroup as AriaToggleButtonGroup,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { useDescriptionId } from '../../internal/descriptionid.js';
import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import { GroupContext } from './context.js';
import type { ToggleStyleProps } from './styles.js';

/**
 * The group's frame: its toggles touch, in a row, or in a column when React Aria's orientation is
 * vertical (`orientation`, or a vertical `Toolbar` around it). Its segments read the orientation
 * from the same attribute, so what is drawn and what assistive technology hears agree.
 */
export const toggleGroupStyles = tv({
  base: 'group/segments inline-flex data-[orientation=vertical]:flex-col',
});

/** The group's name: a visible label, as a field's, or only an accessible name. */
type ToggleGroupNameProps =
  | {
      /** The visible label. Either `label` or `aria-label` is required. */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /** The accessible name of a group without a visible label. */
      'aria-label': string;
    };

export type ToggleGroupProps = Omit<
  AriaToggleButtonGroupProps,
  'className' | 'selectionMode' | 'aria-label'
> &
  FieldHeaderProps &
  ToggleGroupNameProps & {
    /**
     * Whether one or several options can be selected. With `single`, one option is always selected.
     * Do not use `multiple` in a `Toolbar`; use separate toggles in a `ToolbarGroup`. Defaults to
     * `single`.
     */
    selectionMode?: 'single' | 'multiple';
    /** The size of the toggles. */
    size?: ToggleStyleProps['size'];
    /** Additional class names for layout, such as margins. */
    className?: string;
  };

/**
 * A set of connected toggles for selecting one or several options that take effect immediately.
 */
export const ToggleGroup = ({
  label,
  optionalText,
  info,
  description,
  className,
  selectionMode = 'single',
  size,
  ...rest
}: ToggleGroupProps) => {
  const labelId = useId();
  const { descriptionId, 'aria-describedby': describedBy } = useDescriptionId(
    description,
    rest['aria-describedby'],
  );
  const isField =
    label !== undefined || description !== undefined || info !== undefined;
  return (
    // Without a header, the field's column takes no box of its own (`contents`), so the group
    // stands as if it were alone, as in a toolbar.
    <div className={isField ? fieldStyles().root({ className }) : 'contents'}>
      <FieldHeader
        label={label}
        labelId={labelId}
        optionalText={optionalText}
        info={info}
        description={description}
        descriptionId={descriptionId}
        isDisabled={rest.isDisabled}
      />
      <GroupContext value={{ isInGroup: true, size }}>
        <AriaToggleButtonGroup
          {...rest}
          aria-labelledby={
            label === undefined
              ? rest['aria-labelledby']
              : [labelId, rest['aria-labelledby']].filter(Boolean).join(' ')
          }
          aria-describedby={describedBy}
          selectionMode={selectionMode}
          disallowEmptySelection={selectionMode === 'single'}
          // In a field's column the group keeps its own width rather than stretching across it.
          className={toggleGroupStyles({
            className: isField ? 'self-start' : className,
          })}
        />
      </GroupContext>
    </div>
  );
};
