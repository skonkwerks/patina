'use client';

import { useId, useRef, useState } from 'react';

import { Dialog } from '../../aria/dialog/index.js';
import { Popover } from '../../aria/popover/index.js';
import { CountAnnouncement } from '../../internal/countannouncement.js';
import { useMessages } from '../../internal/messages.js';
import { FilterEditor } from './editor.js';
import { FilterInput } from './input.js';
import { EMPTY_PROPERTY_FILTER_QUERY } from './query.js';
import { propertyFilterStyles } from './styles.js';
import type { FilterDraft } from './suggestions.js';
import { FilterTokens } from './tokens.js';
import type {
  PropertyFilterProperty,
  PropertyFilterQuery,
  PropertyFilterToken,
} from './types.js';

export type PropertyFilterProps = Readonly<{
  /** The visible label, such as "Filter invoices". */
  label: string;
  /** The properties by which the user can filter. */
  properties: readonly PropertyFilterProperty[];
  /** The current filters. */
  query: PropertyFilterQuery;
  /** Called when a filter is added, changed or removed, or when the operation changes. */
  onChange: (query: PropertyFilterQuery) => void;
  /**
   * The number of matches as text, such as "3 matches". Displayed after the field while there are
   * filters.
   */
  countText?: string;
  /** Placeholder text, such as "Status, customer or amount". It does not replace the label. */
  placeholder?: string;
}>;

/** What the editor holds, and the place of the filter it changes; none for a new one. */
type Editing = Readonly<{
  draft: FilterDraft;
  index: number | undefined;
}>;

/**
 * Filters the rows of a collection by their properties. The user types a filter, such as
 * `Status = Open`, with suggestions for the property, the operator and the value. Each filter is
 * displayed below the field, where it can be edited or removed. Pass it to the `filter` slot of
 * `Table`, with the properties from `useCollection`.
 */
export const PropertyFilter = ({
  label,
  properties,
  query,
  onChange,
  countText,
  placeholder,
}: PropertyFilterProps) => {
  const words = useMessages().propertyFilter;
  const countId = useId();
  const inputRow = useRef<HTMLDivElement>(null);
  /** What the editor opens beside: the box, or the chip of the filter it changes. */
  const anchor = useRef<HTMLElement | null>(null);
  const [editing, setEditing] = useState<Editing>();
  const styles = propertyFilterStyles();
  const shownCount = query.tokens.length > 0 ? countText : undefined;
  const add = (token: PropertyFilterToken) =>
    onChange({ ...query, tokens: [...query.tokens, token] });
  const apply = (token: PropertyFilterToken) => {
    if (editing?.index === undefined) {
      add(token);
    } else {
      onChange({
        ...query,
        tokens: query.tokens.map((each, index) =>
          index === editing.index ? token : each,
        ),
      });
    }
    setEditing(undefined);
  };
  return (
    <div className={styles.root()}>
      <div ref={inputRow} className={styles.inputRow()}>
        <FilterInput
          label={label}
          placeholder={placeholder}
          describedBy={shownCount === undefined ? undefined : countId}
          properties={properties}
          onAdd={add}
          onEdit={(draft) => {
            anchor.current = inputRow.current;
            setEditing({ draft, index: undefined });
          }}
        />
        {shownCount !== undefined && (
          <span id={countId} className={styles.count()}>
            {shownCount}
          </span>
        )}
        <CountAnnouncement text={shownCount} value={JSON.stringify(query)} />
      </div>
      {query.tokens.length > 0 && (
        <FilterTokens
          query={query}
          onChange={onChange}
          properties={properties}
          onEdit={(index, element) => {
            const draft = query.tokens[index];
            if (draft !== undefined) {
              anchor.current = element;
              setEditing({ draft, index });
            }
          }}
          onClear={() => {
            onChange(EMPTY_PROPERTY_FILTER_QUERY);
            // The filters go with the control that cleared them, so the focus moves to the box.
            inputRow.current?.querySelector('input')?.focus();
          }}
        />
      )}
      <Popover
        triggerRef={anchor}
        isOpen={editing !== undefined}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setEditing(undefined);
          }
        }}
        placement='bottom start'
        // React Aria's combo box cancels the focus given back to its text box, so it is given here.
        restoreFocus={({ defaultTarget }) => {
          defaultTarget?.focus();
          return defaultTarget;
        }}
      >
        {editing !== undefined && (
          <Dialog
            title={
              editing.index === undefined ? words.addTitle : words.editTitle
            }
            closeLabel={words.closeLabel}
            className={styles.editor()}
          >
            <FilterEditor
              initial={editing.draft}
              properties={properties}
              onApply={apply}
              onCancel={() => setEditing(undefined)}
            />
          </Dialog>
        )}
      </Popover>
    </div>
  );
};
PropertyFilter.displayName = 'PropertyFilter';
