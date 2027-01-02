'use client';

import { useSyncExternalStore } from 'react';

import { useDivider } from '../../internal/divider.js';
import { useSplitPanes } from './context.js';
import { splitPaneDividerStyles } from './styles.js';

/**
 * The divider before the pane `paneId`, a separator with a value, as the ARIA practices' window
 * splitter: named by the pane before it, whose share of the two it states. React Aria has no such
 * component, so it is built on its hooks (`useDivider`).
 */
export const SplitPaneDivider = ({ paneId }: Readonly<{ paneId: string }>) => {
  const { store, orientation, stackBelow, onResize } = useSplitPanes();
  const { dividers } = useSyncExternalStore(
    store.subscribe,
    store.read,
    store.readOnServer,
  );
  const state = dividers.get(paneId);
  const { dividerProps, isHovered, isFocusVisible, isMoving } = useDivider({
    axis: orientation === 'horizontal' ? 'x' : 'y',
    onMoveStart: () => {
      store.start(paneId);
    },
    onMove: (delta) => {
      store.moveBy(delta);
      onResize('move');
    },
    onMoveEnd: () => onResize('end'),
    onStep: (delta) => {
      store.stepBy(paneId, delta);
      onResize('end');
    },
    onMoveTo: (edge) => {
      store.moveTo(paneId, edge);
      onResize('end');
    },
    onToggle: () => {
      if (store.toggle(paneId)) {
        onResize('end');
      }
    },
  });
  const styles = splitPaneDividerStyles({
    orientation,
    stackBelow,
    isFocusVisible,
    isActive: isHovered || isMoving || isFocusVisible,
  });
  return (
    <div
      {...dividerProps}
      // eslint-disable-next-line no-restricted-syntax -- Exception to React Aria first, approved by the owner on 2027-01-01 (see the comment above).
      role='separator'
      tabIndex={0}
      aria-orientation={
        orientation === 'horizontal' ? 'vertical' : 'horizontal'
      }
      aria-labelledby={state?.controls}
      aria-controls={state?.controls}
      aria-valuenow={state?.value ?? 0}
      aria-valuemin={state?.min ?? 0}
      aria-valuemax={state?.max ?? 100}
      data-moving={isMoving || undefined}
      className={styles.root()}
    >
      <div className={styles.line()} />
      <div className={styles.grip()} />
    </div>
  );
};
