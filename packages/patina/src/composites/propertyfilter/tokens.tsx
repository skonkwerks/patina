'use client';

import { useId, useRef } from 'react';
import { useLocale } from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { ListBoxItem } from '../../aria/listbox/index.js';
import { Select } from '../../aria/select/index.js';
import { Tag, TagGroup } from '../../aria/taggroup/index.js';
import { useMessages } from '../../internal/messages.js';
import { joinLabels, tokenText, valueText } from './format.js';
import { propertyFilterStyles } from './styles.js';
import type { PropertyFilterProperty, PropertyFilterQuery } from './types.js';

/** One filter, which a press opens in the editor beside it. */
const FilterTag = ({
  id,
  text,
  onEdit,
}: {
  id: string;
  text: string;
  onEdit: (anchor: HTMLElement | null) => void;
}) => {
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <Tag id={id} textValue={text} onAction={() => onEdit(anchor.current)}>
      <span ref={anchor}>{text}</span>
    </Tag>
  );
};

/** The filters of the query, what joins them, and the button that clears them. */
export const FilterTokens = ({
  query,
  onChange,
  properties,
  onEdit,
  onClear,
}: Readonly<{
  query: PropertyFilterQuery;
  onChange: (query: PropertyFilterQuery) => void;
  properties: readonly PropertyFilterProperty[];
  /** Opens the editor for the filter at a place, beside its chip. */
  onEdit: (index: number, anchor: HTMLElement | null) => void;
  onClear: () => void;
}>) => {
  const words = useMessages().propertyFilter;
  const { locale } = useLocale();
  const hintId = useId();
  const styles = propertyFilterStyles();
  const format = { locale, joinText: joinLabels(locale) };
  // A filter has no identity but its place, which an edit keeps: the focus goes back to it.
  const items = query.tokens.map((token, index) => {
    const property = properties.find(({ key }) => key === token.propertyKey);
    return {
      id: String(index),
      index,
      text: tokenText(
        property,
        token.operator,
        valueText(property, token.value, format),
      ),
    };
  });
  return (
    <div className={styles.tokensRow()}>
      {items.length > 1 && (
        <Select
          aria-label={words.operationLabel}
          className={styles.operation()}
          items={[
            { id: 'and', label: words.allLabel },
            { id: 'or', label: words.anyLabel },
          ]}
          value={query.operation}
          onChange={(key) =>
            onChange({ ...query, operation: key === 'or' ? 'or' : 'and' })
          }
        >
          {({ label }) => <ListBoxItem>{label}</ListBoxItem>}
        </Select>
      )}
      <span id={hintId} hidden>
        {words.editText}
      </span>
      <TagGroup
        aria-label={words.filtersLabel}
        aria-describedby={hintId}
        className={styles.tokens()}
        items={items}
        onRemove={(keys) => {
          const tokens = query.tokens.filter(
            (_, index) => !keys.has(String(index)),
          );
          if (tokens.length === 0) {
            onClear();
          } else {
            onChange({ ...query, tokens });
          }
        }}
      >
        {({ id, index, text }) => (
          <FilterTag
            id={id}
            text={text}
            onEdit={(anchor) => onEdit(index, anchor)}
          />
        )}
      </TagGroup>
      <Button size='sm' variant='ghost' onPress={onClear}>
        {words.clearFiltersLabel}
      </Button>
    </div>
  );
};
FilterTokens.displayName = 'FilterTokens';
