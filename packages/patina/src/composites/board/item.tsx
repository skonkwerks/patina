import { IconX } from '@tabler/icons-react';
import { type ReactNode, useId } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { HEADING_TAGS, type HeadingLevel } from '../../internal/heading.js';
import { useMessages } from '../../internal/messages.js';
import { ArrangeControl } from './arrangecontrol.js';
import { useBoardCell } from './context.js';
import { boardItemStyles } from './styles.js';

export type BoardItemProps = {
  /** What the item shows: a chart, a table, figures. It scrolls when it is taller than the item. */
  children: ReactNode;
  /**
   * Controls at the end of the title bar, such as an `ActionMenu`. They stay on a read-only board,
   * so an app leaves out those that change it.
   */
  actions?: ReactNode;
  /** The title's heading element, which keeps the page's outline correct: 2 by default. */
  level?: HeadingLevel;
  /**
   * Whether a person can take the item off the board: on by default. A `BoardPalette` lets them
   * bring it back.
   */
  allowsRemoving?: boolean;
};

/**
 * One item on a `Board`: its title, from the board's `items`, between the control that moves it and
 * its actions, its content under them, and the control that resizes it in the bottom corner. It is
 * what the board's `children` draws.
 */
export const BoardItem = ({
  children,
  actions,
  level = 2,
  allowsRemoving = true,
}: BoardItemProps) => {
  const words = useMessages().board;
  const { entry, arranging, isReadOnly, remove } = useBoardCell();
  const titleId = useId();
  const Heading = HEADING_TAGS[level];
  const styles = boardItemStyles({
    isArranging: arranging?.id === entry.id,
    isReadOnly,
  });
  const canRemove = allowsRemoving && !isReadOnly;
  return (
    <div role='group' aria-labelledby={titleId} className={styles.root()}>
      <div className={styles.header()}>
        {!isReadOnly && <ArrangeControl kind='move' />}
        <Heading id={titleId} className={styles.title()}>
          {entry.title}
        </Heading>
        {(actions !== undefined || canRemove) && (
          <div className={styles.actions()}>
            {actions}
            {canRemove && (
              <IconButton
                size='sm'
                aria-label={words.removeLabel(entry.title)}
                onPress={() => remove(entry.id)}
              >
                <IconX aria-hidden className='h-4 w-4' />
              </IconButton>
            )}
          </div>
        )}
      </div>
      <div className={styles.content()}>{children}</div>
      {!isReadOnly && (
        <div className={styles.resize()}>
          <ArrangeControl kind='resize' />
        </div>
      )}
    </div>
  );
};
BoardItem.displayName = 'BoardItem';
