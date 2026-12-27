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
      /**
       * The visible label above the group, drawn as a field's (with `optionalText` and `info`),
       * for a group that stands with its own label and help, such as a setting that takes effect
       * at once. A choice that is a value of a form is a `RadioGroup`.
       */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /**
       * The group's accessible name, what the choice is about, for a group with no visible
       * label, such as one in a toolbar.
       */
      'aria-label': string;
    };

export type ToggleGroupProps = Omit<
  AriaToggleButtonGroupProps,
  'className' | 'selectionMode' | 'aria-label'
> &
  FieldHeaderProps &
  ToggleGroupNameProps & {
    /**
     * Single by default: one pressed at a time, never none. Multiple: any number, including none.
     * Inside a `Toolbar`, toggles that are each on or off by themselves are `IconToggle`s or
     * `Toggle`s in a `ToolbarGroup` instead: React Aria (3.54.0) renders a multiple group in a
     * toolbar as a `group` with an `aria-orientation`, which ARIA does not allow, and the
     * accessibility check fails.
     */
    selectionMode?: 'single' | 'multiple';
    /** The size of every toggle in the group. */
    size?: ToggleStyleProps['size'];
    /**
     * Layout only: the group's, or the whole field's when it has a label, a description or an
     * `info`.
     */
    className?: string;
  };

/**
 * A segmented group of toggles: the segments touch, only the outer corners are rounded, so the
 * group reads as one control. Single-choice unless told otherwise; assistive technology hears
 * which are pressed. With a `label`, a `description` or an `info`, the shared field header stands
 * above it, as a `RadioGroup`'s, the label naming the group (with the caller's `aria-labelledby`
 * after it) and the description describing it. Its element tree is the same either way, so a
 * header that comes or goes keeps the toggles, their focus and their choice.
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
