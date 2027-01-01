'use client';

import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { GridListItem } from '../../aria/gridlist/index.js';
import { IconButton } from '../../aria/iconbutton/index.js';
import {
  InlineMetadata,
  type InlineMetadataItem,
} from '../../inlinemetadata/index.js';
import type { OpenAction } from '../../internal/openaction.js';
import { gridListRowStyles } from './styles.js';

export type GridListRowProps = {
  /** A unique identifier in the list. */
  id: string;
  /** An `IconButton` with `slot="drag"`, for a list with `dragAndDropHooks`. */
  dragHandle?: ReactNode;
  /** The title, which is also the accessible name of the row. */
  title: string;
  /** A `RowTile` before the title. Set it on all rows of a list or on none. */
  media?: ReactNode;
  /** Status labels after the title, such as `Chip`. */
  badges?: ReactNode;
  /** Values displayed under the title as `InlineMetadata`. */
  metadata?: readonly InlineMetadataItem[];
  /** A second line of values. */
  secondaryMetadata?: readonly InlineMetadataItem[];
  /** A line of text under the values. It is truncated. */
  description?: string;
  /** Content aligned to the end, before the actions, such as a price. */
  endContent?: ReactNode;
  /**
   * Displays a chevron button that opens the page of the item. Set `onAction` of the `GridList` to
   * the same action.
   */
  openAction?: OpenAction;
  /** Buttons at the end of the row. Place an `ActionMenu` last. */
  actions?: ReactNode;
  /**
   * Whether space for an action menu is reserved in a row without `actions`. Set it when only some
   * rows have a menu, so that `endContent` is aligned. Defaults to `false`.
   */
  hasActionSpace?: boolean;
  /** Content below the row, such as an `Alert`. */
  children?: ReactNode;
};

/**
 * A `GridListItem` with a standard layout for a title, status, metadata and actions.
 */
export const GridListRow = ({
  id,
  dragHandle,
  title,
  media,
  badges,
  metadata,
  secondaryMetadata,
  description,
  endContent,
  openAction,
  actions,
  hasActionSpace = false,
  children,
}: GridListRowProps) => {
  const styles = gridListRowStyles({ hasActionSpace });
  return (
    <GridListItem id={id} textValue={title}>
      <div className={styles.root()}>
        <div className={styles.main()}>
          {dragHandle}
          {media}
          <div className={styles.text()}>
            <div className={styles.heading()}>
              <span className={styles.title()}>{title}</span>
              {badges}
            </div>
            {metadata && metadata.length > 0 && (
              <InlineMetadata items={metadata} />
            )}
            {secondaryMetadata && secondaryMetadata.length > 0 && (
              <InlineMetadata items={secondaryMetadata} />
            )}
            {description && (
              <p className={styles.description()}>{description}</p>
            )}
          </div>
          {endContent && (
            <span className={styles.endContent()}>{endContent}</span>
          )}
          {(openAction || actions || hasActionSpace) && (
            <div className={styles.actions()}>
              {actions}
              {openAction && (
                <IconButton
                  aria-label={openAction.label}
                  onPress={openAction.onPress}
                >
                  <IconChevronRight aria-hidden className={styles.openIcon()} />
                </IconButton>
              )}
            </div>
          )}
        </div>
        {children}
      </div>
    </GridListItem>
  );
};
