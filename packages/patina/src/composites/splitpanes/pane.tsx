'use client';

import {
  type CSSProperties,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';

import { useSplitPanes } from './context.js';
import { SplitPaneDivider } from './divider.js';
import type { SplitPaneSize } from './rules.js';
import { splitPaneContentStyles, splitPaneStyles } from './styles.js';

/** The minimum size of a pane, in pixels, unless it says otherwise. */
const MIN_SIZE = 80;

/**
 * How much of the room left a pane takes, and how much it gives up where there is too little: first
 * the panes without a size, then those of a percentage, and those of a number of pixels last.
 */
const WEIGHTS = { rest: 1_000_000, percentage: 1000, pixels: 1 };

const weightOf = (size: SplitPaneSize | undefined) => {
  if (size === undefined) {
    return WEIGHTS.rest;
  }
  return typeof size === 'number' ? WEIGHTS.pixels : WEIGHTS.percentage;
};

const css = (size: SplitPaneSize) =>
  typeof size === 'number' ? `${size}px` : size;

type PaneVariables = CSSProperties &
  Record<`--split-pane-${'weight' | 'size' | 'min' | 'max'}`, string | number>;

export type SplitPaneProps = {
  /** Identifies the pane in the sizes that `SplitPanes` reports. */
  id: string;
  /** The accessible name of the pane, and of the divider after it. */
  'aria-label': string;
  /** The content, which scrolls when it is larger than the pane. */
  children: ReactNode;
  /**
   * The initial size, as a number of pixels or a percentage such as `'30%'`. A pane with a number of
   * pixels keeps it when the window changes size. A pane without a size takes the remaining room.
   * To restore a stored size, pass it here.
   */
  defaultSize?: SplitPaneSize;
  /** The minimum size, as a number of pixels or a percentage. Defaults to `80`. */
  minSize?: SplitPaneSize;
  /** The maximum size, as a number of pixels or a percentage. Defaults to none. */
  maxSize?: SplitPaneSize;
  /**
   * Whether users can collapse the pane, by moving the divider to less than half of `minSize` or by
   * pressing Enter on the divider. Defaults to `false`.
   */
  isCollapsible?: boolean;
  /** Whether the pane is collapsed (controlled). */
  isCollapsed?: boolean;
  /** Whether the pane is initially collapsed (uncontrolled). Defaults to `false`. */
  defaultCollapsed?: boolean;
  /** Called when the user collapses or expands the pane. */
  onCollapsedChange?: (isCollapsed: boolean) => void;
  /** Additional CSS classes for the content of the pane, such as its padding. */
  className?: string;
};

/**
 * One of the areas of a `SplitPanes`. A collapsed pane is hidden, and its content keeps its state.
 */
export const SplitPane = ({
  id,
  'aria-label': ariaLabel,
  children,
  defaultSize,
  minSize = MIN_SIZE,
  maxSize,
  isCollapsible = false,
  isCollapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
}: SplitPaneProps) => {
  const { store, orientation, stackBelow } = useSplitPanes();
  const { sizes } = useSyncExternalStore(
    store.subscribe,
    store.read,
    store.readOnServer,
  );
  const elementId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
  const isCollapsed = controlledCollapsed ?? ownCollapsed;
  const size = sizes.get(id) ?? defaultSize;

  useLayoutEffect(() => {
    const element = ref.current;
    return element === null
      ? undefined
      : store.register(id, {
          element,
          isHorizontal: orientation === 'horizontal',
          defaultSize,
          minSize,
          maxSize,
          isCollapsible,
          isCollapsed,
          setCollapsed: (next) => {
            // At once, so the divider can tell whether an app that controls it agreed.
            // eslint-disable-next-line react-dom/no-flush-sync -- Once per collapse or expansion, never per move; the sizes that follow depend on the answer.
            flushSync(() => {
              setOwnCollapsed(next);
              onCollapsedChange?.(next);
            });
          },
        });
  }, [
    store,
    id,
    orientation,
    defaultSize,
    minSize,
    maxSize,
    isCollapsible,
    isCollapsed,
    onCollapsedChange,
  ]);

  const variables: PaneVariables = {
    '--split-pane-weight': isCollapsed ? 0 : weightOf(size),
    '--split-pane-size': isCollapsed ? '0px' : css(size ?? 0),
    '--split-pane-min': isCollapsed ? '0px' : css(minSize),
    '--split-pane-max': maxSize === undefined ? 'none' : css(maxSize),
  };
  return (
    <>
      <SplitPaneDivider paneId={id} />
      <div
        ref={ref}
        id={elementId}
        role='group'
        aria-label={ariaLabel}
        style={variables}
        className={splitPaneStyles({
          orientation,
          stackBelow,
          isCollapsed,
        })}
      >
        <div className={splitPaneContentStyles({ className })}>{children}</div>
      </div>
    </>
  );
};
