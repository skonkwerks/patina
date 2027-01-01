'use client';

import { IconX } from '@tabler/icons-react';
import { type ReactNode, useId, useState } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { ChartMenuContext } from '../../internal/chartmenu.js';
import { HEADING_TAGS, type HeadingLevel } from '../../internal/heading.js';
import { useMessages } from '../../internal/messages.js';
import { ArrangeControl } from './arrangecontrol.js';
import { useBoardCell } from './context.js';
import { boardItemStyles } from './styles.js';

export type BoardItemProps = {
  /** The content. It scrolls when it is taller than the item. */
  children: ReactNode;
  /** A control next to the title, such as an `InfoButton`. */
  info?: ReactNode;
  /** Badges after the title and `info`, such as a status `Chip`. */
  badges?: ReactNode;
  /**
   * Controls at the end of the title bar, such as an `ActionMenu`. They are also displayed on a
   * read-only board.
   */
  actions?: ReactNode;
  /**
   * Whether the view and zoom controls of the chart in the item are collapsed into a menu in the
   * title bar. The item must contain a single chart. Defaults to `false`.
   */
  hasChartMenu?: boolean;
  /** The heading level of the title, from 1 to 4. Defaults to 2. */
  level?: HeadingLevel;
  /** Whether the user can remove the item from the board. Defaults to `true`. */
  allowsRemoving?: boolean;
};

/**
 * The frame of an item on a `Board`: a title bar with the move control, title and actions, the
 * content, and the resize control. The title is that of the entry in `items`.
 */
export const BoardItem = ({
  children,
  info,
  badges,
  actions,
  hasChartMenu = false,
  level = 2,
  allowsRemoving = true,
}: BoardItemProps) => {
  const words = useMessages().board;
  const { entry, arranging, isReadOnly, remove } = useBoardCell();
  const titleId = useId();
  const [menuElement, setMenuElement] = useState<HTMLElement | null>(null);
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
        <div className={styles.titleRow()}>
          <div className={styles.titleGroup()}>
            <Heading id={titleId} className={styles.title()}>
              {entry.title}
            </Heading>
            {Boolean(info) && <span className={styles.info()}>{info}</span>}
          </div>
          {Boolean(badges) && <span className={styles.badges()}>{badges}</span>}
        </div>
        {(actions !== undefined || hasChartMenu || canRemove) && (
          <div className={styles.actions()}>
            {actions}
            {hasChartMenu && (
              <span ref={setMenuElement} className={styles.chartMenu()} />
            )}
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
      <div className={styles.content()}>
        <ChartMenuContext
          value={
            hasChartMenu
              ? {
                  element: menuElement,
                  label: words.chartMenuLabel(entry.title),
                }
              : undefined
          }
        >
          {children}
        </ChartMenuContext>
      </div>
      {!isReadOnly && (
        <div className={styles.resize()}>
          <ArrangeControl kind='resize' />
        </div>
      )}
    </div>
  );
};
BoardItem.displayName = 'BoardItem';
