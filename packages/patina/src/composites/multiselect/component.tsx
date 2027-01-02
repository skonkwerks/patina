'use client';

import { IconChevronDown } from '@tabler/icons-react';
import { useId, useState } from 'react';
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger,
  type Key,
  ListBox,
  type Selection,
} from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { listBoxEmptyStyles, ListBoxItem } from '../../aria/listbox/index.js';
import { Popover } from '../../aria/popover/index.js';
import { SearchField } from '../../aria/searchfield/index.js';
import { useDescriptionId } from '../../internal/descriptionid.js';
import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import { lookOf } from '../../internal/looks.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import {
  multiSelectListBoxStyles,
  multiSelectStyles,
  multiSelectTriggerStyles,
} from './styles.js';

/** An option of a `MultiSelect`. */
export type MultiSelectOption = {
  /** A unique identifier, used in `selectedKeys`. */
  id: string;
  /** The display text, which is also searched. */
  label: string;
};

export type MultiSelectProps = (
  | {
      /** The visible label, which is also the accessible name of the list. */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /** The accessible name. Required without a visible `label`. */
      'aria-label': string;
    }
) &
  FieldHeaderProps & {
    /** The text of the closed field, such as the names or the number of the selected options. */
    summary: string;
    /** The accessible name of the search field. */
    searchLabel: string;
    /** The text displayed when no option matches the search. */
    noMatchesLabel: string;
    /** The label of the button that clears the selection. */
    clearLabel: string;
    /** The explanation on the clear button when nothing is selected. */
    clearDisabledReason: string;
    /** The options, in display order. */
    options: readonly MultiSelectOption[];
    /**
     * The `id`s of the selected options, or `all`. Store the value from `onSelectionChange`
     * unchanged.
     */
    selectedKeys: Selection;
    /**
     * Called with the `id`s of the selected options. The value is never `all`: selecting all
     * options during a search adds only those displayed.
     */
    onSelectionChange: (keys: Selection) => void;
    /** Whether the field is disabled. Defaults to `false`. */
    isDisabled?: boolean;
    /** Additional class names for layout, such as a width. */
    className?: string;
  };

/**
 * Selects any number of options from a searchable list in a popover. The closed field displays a
 * summary of the selection, and a button clears it. The search filters the displayed options and
 * does not affect the selection.
 */
export const MultiSelect = ({
  label,
  optionalText,
  info,
  description,
  summary,
  searchLabel,
  noMatchesLabel,
  clearLabel,
  clearDisabledReason,
  options,
  selectedKeys,
  onSelectionChange,
  isDisabled = false,
  className,
  'aria-label': ariaLabel,
}: MultiSelectProps) => {
  const [query, setQuery] = useState('');
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const labelId = useId();
  const nameId = useId();
  const summaryId = useId();
  const shown = options.filter((option) =>
    option.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  // The list is always given an explicit set, never 'all': React Stately turns 'all' into the keys of
  // the collection it holds, which is only the options the search shows, so unchoosing one option
  // after select all would silently unchoose every hidden one. A select-all selection carries no
  // range anchor, so building these sets loses nothing React Aria keeps.
  const chosen: Set<Key> =
    selectedKeys === 'all'
      ? new Set<Key>(options.map((option) => option.id))
      : selectedKeys;
  const isEmpty = chosen.size === 0;
  const changeSelection = (keys: Selection) => {
    if (keys !== 'all') {
      onSelectionChange(keys);
      return;
    }
    // Select all chooses every option, or under a search only what the search shows, added to the
    // earlier choice: an option the search hides is never acted on.
    const added = shown.length < options.length ? shown : options;
    onSelectionChange(
      new Set<Key>([...chosen, ...added.map((option) => option.id)]),
    );
  };
  const { descriptionId, 'aria-describedby': describedBy } =
    useDescriptionId(description);
  const name = label ?? ariaLabel;
  const styles = multiSelectStyles();
  return (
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
        {/* The trigger's accessible name is the field's name, read first, then the visible summary. */}
        <AriaButton
          isDisabled={isDisabled}
          aria-labelledby={`${label === undefined ? nameId : labelId} ${summaryId}`}
          aria-describedby={describedBy}
          className={(renderProps) => multiSelectTriggerStyles(renderProps)}
        >
          {label === undefined && (
            <span id={nameId} hidden>
              {ariaLabel}
            </span>
          )}
          <span id={summaryId} className={styles.summary()}>
            {summary}
          </span>
          <IconChevronDown className={styles.chevron()} aria-hidden />
        </AriaButton>
        <Popover className={styles.popover()}>
          <AriaDialog aria-label={name} className={styles.dialog()}>
            <SearchField
              aria-label={searchLabel}
              value={query}
              onChange={setQuery}
              autoFocus
            />
            <ListBox
              ref={setList}
              aria-label={name}
              selectionMode='multiple'
              // Escape closes the popover, keeping the choice; by default the list would clear it first.
              escapeKeyBehavior='none'
              selectedKeys={chosen}
              onSelectionChange={changeSelection}
              renderEmptyState={() => (
                <p className={listBoxEmptyStyles()}>{noMatchesLabel}</p>
              )}
              items={shown}
              className={(renderProps) =>
                multiSelectListBoxStyles(lookOf(renderProps))
              }
            >
              {(option) => (
                // The shared option: in a multiple choice, it shows the checkbox `Checkbox` draws.
                <ListBoxItem id={option.id}>{option.label}</ListBoxItem>
              )}
            </ListBox>
            <ScrollBars scroller={list} layer='overlay' />
            <Button
              variant='ghost'
              size='sm'
              className={styles.clear()}
              disabledReason={isEmpty ? clearDisabledReason : undefined}
              // A deliberate reset is the one place a new selection is made here.
              onPress={() => onSelectionChange(new Set())}
            >
              {clearLabel}
            </Button>
          </AriaDialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
};
