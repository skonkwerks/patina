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
import { ScrollBars } from '../../scrollbars/bars.js';
import {
  multiSelectListBoxStyles,
  multiSelectStyles,
  multiSelectTriggerStyles,
} from './styles.js';

export type MultiSelectOption = { id: string; label: string };

export type MultiSelectProps = (
  | {
      /** The field's visible label, such as "Tags": it names the trigger and the list. */
      label: string;
      'aria-label'?: undefined;
    }
  | {
      label?: undefined;
      /** The field's name without a visible label, for a field in a toolbar. */
      'aria-label': string;
    }
) &
  FieldHeaderProps & {
    /** What the closed trigger shows: the caller's summary of the choice, or of an empty one. */
    summary: string;
    /** The accessible name of the search field inside. */
    searchLabel: string;
    /** What the list says when the search matches no option. */
    noMatchesLabel: string;
    /** The name of the button under the list that empties the choice. */
    clearLabel: string;
    /** Why Clear cannot be pressed while nothing is chosen, such as "Nothing is chosen". */
    clearDisabledReason: string;
    /** The choices, in the order the list shows them. */
    options: readonly MultiSelectOption[];
    /**
     * The chosen options' ids, as React Aria's `Selection`. The object `onSelectionChange` gives is
     * stored and passed back unchanged, so React Aria keeps its range anchor; arrays for actions or
     * the summary are derived from it separately. `onSelectionChange` never gives `'all'`: select
     * all gives an explicit set of every option's id, or, under a search, the earlier choice plus
     * the options shown, so an option the search hides is never chosen by it. A caller's `'all'` is
     * read as every option's id.
     */
    selectedKeys: Selection;
    /**
     * Called with the chosen options' ids, never `'all'`: select all gives every option's id, or
     * under a search those it shows, added to the earlier choice.
     */
    onSelectionChange: (keys: Selection) => void;
    /** Whether the choice is locked, such as while a write that uses it is pending. */
    isDisabled?: boolean;
    /** Layout only: the field's place and width in its parent. */
    className?: string;
  };

/**
 * Choose any number of options from a list that can be searched, under the shared field header: a
 * button that says what is chosen, opening a popover with a search field over a multiple-selection
 * list, and Clear under the list, which empties the choice with one press. Clear is always there,
 * so pressing it never takes the focus away: while nothing is chosen, it says why it cannot be
 * pressed. The search only narrows what the list shows; the choice is the caller's, unchanged. The
 * button is named by the label and described by the `description`, which the field wires itself, as
 * it is not one React Aria field.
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
              className={(renderProps) => multiSelectListBoxStyles(renderProps)}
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
