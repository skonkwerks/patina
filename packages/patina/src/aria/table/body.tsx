'use client';

import { isValidElement, use } from 'react';
import { useIsSSR } from 'react-aria';
import {
  TableBody as AriaTableBody,
  type TableBodyProps as AriaTableBodyProps,
} from 'react-aria-components';

import {
  EmptyState,
  type EmptyStateProps,
  emptyStateStyles,
} from '../../emptystate/index.js';
import { PendingStatus } from '../../spinner/index.js';
import {
  BodyStatusContext,
  type TableEmptyState,
  TableLookContext,
} from './context.js';
import { tableFrameStyles } from './styles.js';

export type TableBodyProps<T extends object> = Omit<
  AriaTableBodyProps<T>,
  'className' | 'renderEmptyState'
>;

/** Whether a table's empty state is the `EmptyState` control's props, rather than content of the app's own. */
const isEmptyStateProps = (
  emptyState: TableEmptyState,
): emptyState is EmptyStateProps =>
  typeof emptyState === 'object' &&
  !isValidElement(emptyState) &&
  'title' in emptyState;

/** The table's empty state as drawn: the `EmptyState` control, or the app's own content where it stands. */
const drawEmptyState = (emptyState: TableEmptyState) =>
  isEmptyStateProps(emptyState) ? (
    <EmptyState {...emptyState} />
  ) : (
    <div className={emptyStateStyles().root()}>{emptyState}</div>
  );

/**
 * The rows of a `Table`.
 */
export const TableBody = <T extends object>(props: TableBodyProps<T>) => {
  const status = use(BodyStatusContext);
  const { isVirtualized } = use(TableLookContext);
  // A server has no size to tell which rows are in view, so a virtualized table draws none there. They
  // are left out rather than given to React Aria, which would still read them all, in a time that
  // grows with the square of their number.
  const isOnServer = useIsSSR();
  if (isVirtualized && isOnServer) {
    return <AriaTableBody />;
  }
  return (
    <AriaTableBody
      {...props}
      // After a failed read the body has no empty state at all: React Aria then renders no empty row,
      // where an empty one would be an empty row header, and the failure above the table says why.
      renderEmptyState={
        status === null || status.hasFailed
          ? undefined
          : () =>
              status.pendingText === undefined ? (
                drawEmptyState(status.emptyState)
              ) : (
                <PendingStatus
                  text={status.pendingText}
                  className={tableFrameStyles().pending()}
                />
              )
      }
    />
  );
};
