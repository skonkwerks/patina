import { type ReactNode, useRef } from 'react';
import { FocusScope, useFocusRing } from 'react-aria';

import { useMessages } from '../../internal/messages.js';
import { addToBoard, DEFAULT_COLUMNS } from './layout.js';
import { PaletteCard } from './palettecard.js';
import { useStatus } from './status.js';
import { boardPaletteStyles } from './styles.js';
import type { BoardData, BoardEntry } from './types.js';

export type BoardPaletteProps = BoardData & {
  /** What the list is, for assistive technology: "Charts to add". */
  'aria-label': string;
  /** What it shows once every item is on the board, such as an `EmptyState`. */
  emptyState?: ReactNode;
  className?: string;
};

/**
 * The items that are not on a `Board`, given the same data as the board. Each is dragged to a place
 * on the board, or added by its button in the first place it fits. It stands wherever the app puts
 * it: beside the board, or in a side panel.
 */
export const BoardPalette = ({
  'aria-label': ariaLabel,
  items,
  layout,
  onLayoutChange,
  columns = DEFAULT_COLUMNS,
  emptyState,
  className,
}: BoardPaletteProps) => {
  const words = useMessages().board;
  const root = useRef<HTMLDivElement>(null);
  const { focusProps, isFocusVisible } = useFocusRing();
  const [status, say] = useStatus();
  const spare = items.filter(
    (item) => !layout.some((placement) => placement.id === item.id),
  );

  const add = (entry: BoardEntry) => {
    say(words.addedText(entry.title));
    onLayoutChange(addToBoard(layout, entry, { items, columns }));
  };
  const styles = boardPaletteStyles({ isFocusVisible });
  return (
    <div
      {...focusProps}
      ref={root}
      role='group'
      aria-label={ariaLabel}
      tabIndex={-1}
      className={styles.root({ className })}
    >
      {spare.length === 0 ? (
        emptyState
      ) : (
        <FocusScope>
          {/* `role='list'`: a list styled without markers keeps its list semantics in Safari. */}
          <ul role='list' className={styles.list()}>
            {spare.map((entry) => (
              <PaletteCard
                key={entry.id}
                entry={entry}
                onAdd={() => add(entry)}
                onLast={() => root.current?.focus()}
              />
            ))}
          </ul>
        </FocusScope>
      )}
      <span aria-live='polite' className='sr-only'>
        <span key={status.key}>{status.text}</span>
      </span>
    </div>
  );
};
BoardPalette.displayName = 'BoardPalette';
