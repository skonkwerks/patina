'use client';

import { IconSearch, IconX } from '@tabler/icons-react';
import {
  type KeyboardEvent,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import {
  ComboBox,
  ComboBoxStateContext,
  Group,
  Input,
  type Key,
  ListBox,
  ListBoxItem,
  useFilter,
  useLocale,
} from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/index.js';
import {
  listBoxEmptyStyles,
  ListBoxSection,
} from '../../aria/listbox/index.js';
import { Popover } from '../../aria/popover/index.js';
import { fieldStyles } from '../../internal/field.js';
import { FieldHeader } from '../../internal/fieldheader.js';
import { useMessages } from '../../internal/messages.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import {
  propertyFilterFieldStyles,
  propertyFilterOptionStyles,
  propertyFilterStyles,
} from './styles.js';
import {
  type FilterDraft,
  type Suggestion,
  type SuggestionAction,
  suggestionsFor,
} from './suggestions.js';
import type { PropertyFilterProperty, PropertyFilterToken } from './types.js';

/** A suggestion's option: its text, and what an operator's symbol means after it. */
const SuggestionOption = ({ id, text, description }: Suggestion) => {
  const styles = propertyFilterStyles();
  return (
    <ListBoxItem
      id={id}
      textValue={description === undefined ? text : `${text} ${description}`}
      className={({ isFocused, isFocusVisible }) =>
        propertyFilterOptionStyles({ isFocused, isFocusVisible }).base()
      }
    >
      <span className={styles.optionText()}>{text}</span>
      {description !== undefined && (
        <span className={styles.optionDescription()}>{description}</span>
      )}
    </ListBoxItem>
  );
};

/**
 * The text box. It reaches the combo box's state, which only a component inside one can: a press
 * and typing open the suggestions, Enter without a focused suggestion adds what is typed,
 * and a filter made closes them.
 */
const TypedInput = ({
  placeholder,
  completed,
  onEnter,
}: {
  placeholder: string | undefined;
  /** How many filters were made: a change closes the suggestions. */
  completed: number;
  onEnter: () => void;
}) => {
  const state = use(ComboBoxStateContext);
  const close = useEffectEvent(() => state?.close());
  useEffect(() => {
    if (completed > 0) {
      close();
    }
  }, [completed]);
  const open = () => {
    if (state?.isOpen === false) {
      state.open(null, 'manual');
    }
  };
  return (
    <Input
      placeholder={placeholder}
      className={propertyFilterStyles().input()}
      onClick={open}
      onChange={open}
      onKeyDown={(event: KeyboardEvent) => {
        if (
          event.key === 'Enter' &&
          !event.nativeEvent.isComposing &&
          (state?.isOpen !== true || state.selectionManager.focusedKey === null)
        ) {
          // Enter makes a filter; it does not submit a form around the table.
          event.preventDefault();
          onEnter();
        }
      }}
    />
  );
};

export type FilterInputProps = Readonly<{
  label: string;
  placeholder: string | undefined;
  describedBy: string | undefined;
  properties: readonly PropertyFilterProperty[];
  onAdd: (token: PropertyFilterToken) => void;
  /** Opens the editor for a value that is not typed. */
  onEdit: (draft: FilterDraft) => void;
}>;

/** The box a filter is typed in, with what may come next suggested under it. */
export const FilterInput = ({
  label,
  placeholder,
  describedBy,
  properties,
  onAdd,
  onEdit,
}: FilterInputProps) => {
  const words = useMessages().propertyFilter;
  const { locale } = useLocale();
  const comparison = useFilter({ sensitivity: 'base' });
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(0);
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const { typed, entered, groups, emptyText } = suggestionsFor(
    text,
    properties,
    {
      locale,
      words,
      comparison,
    },
  );

  const act = (action: SuggestionAction | undefined) => {
    if (action === undefined) {
      return;
    }
    if (action.type === 'type') {
      setText(action.text);
      return;
    }
    setText('');
    setCompleted((count) => count + 1);
    if (action.type === 'add') {
      onAdd(action.token);
    } else {
      onEdit(action.draft);
    }
  };
  const choose = (key: Key | null) => {
    // React Aria gives null for text that is no option's, as when the focus leaves: it stays typed.
    if (key !== null) {
      act(
        [typed, ...groups.flatMap(({ options }) => options)].find(
          (option) => option?.id === key,
        )?.action,
      );
    }
  };

  const styles = propertyFilterStyles();
  return (
    <ComboBox
      ref={field}
      aria-describedby={describedBy}
      // Nothing stays chosen: a suggestion becomes the next part of the text, or a filter.
      value={null}
      onChange={choose}
      inputValue={text}
      onInputChange={setText}
      // Given as `items`, they are made for the text already: React Aria filters them no further.
      items={groups}
      // The text box opens the suggestions itself: React Aria's own ways open them again on any change
      // of the text, also when making a filter clears it.
      menuTrigger='manual'
      allowsCustomValue
      allowsEmptyCollection
      className={fieldStyles().root({ className: styles.field() })}
    >
      <FieldHeader label={label} />
      <Group
        className={(renderProps) => propertyFilterFieldStyles(renderProps)}
      >
        <IconSearch aria-hidden className={styles.icon()} />
        <TypedInput
          placeholder={placeholder}
          completed={completed}
          onEnter={() => act(entered)}
        />
        {text !== '' && (
          <IconButton
            // Not the combo box's own button, which opens its list.
            slot={null}
            size='sm'
            aria-label={words.clearTextLabel}
            onPress={() => {
              setText('');
              field.current?.querySelector('input')?.focus();
            }}
          >
            <IconX aria-hidden className='size-4' />
          </IconButton>
        )}
      </Group>
      <Popover className={styles.popover()}>
        <ListBox
          ref={setList}
          className={styles.list()}
          renderEmptyState={() => (
            <p className={listBoxEmptyStyles()}>{emptyText}</p>
          )}
        >
          {typed !== undefined && <SuggestionOption {...typed} />}
          {groups.map(({ id, title, options }) => (
            <ListBoxSection key={id} id={id} title={title} items={options}>
              {(option) => <SuggestionOption {...option} />}
            </ListBoxSection>
          ))}
        </ListBox>
        <ScrollBars scroller={list} layer='overlay' />
      </Popover>
    </ComboBox>
  );
};
FilterInput.displayName = 'FilterInput';
