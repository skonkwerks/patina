'use client';

import {
  type LayoutInfo,
  Rect,
  TableLayout,
  type TableLayoutProps,
} from 'react-aria-components';

import { MIN_SCROLLED_WIDTH, stickyPlace } from './sticky.js';

/** The options of the layout: React Aria's, and the sticky columns, the selection's included. */
type VirtualTableLayoutOptions = TableLayoutProps &
  Readonly<{ first: number; last: number }>;

type ReactAriaLayout = TableLayout<object, VirtualTableLayoutOptions>;

/** The height of the empty state until it is measured. */
const EMPTY_STATE_HEIGHT = 120;

/**
 * The layout of a virtualized table: React Aria's, with sticky columns on both sides, which it
 * leaves to a subclass. It draws every column of the rows in view, and not only the columns in view,
 * so that the headings can be measured and the sticky columns at the end are always drawn.
 */
export class VirtualTableLayout extends TableLayout<
  object,
  VirtualTableLayoutOptions
> {
  private first = 0;
  private last = 0;
  /** Each sticky cell as it is drawn, kept so that an unchanged one is not drawn again. */
  private stuck = new WeakMap<LayoutInfo, LayoutInfo>();

  override shouldInvalidateLayoutOptions(
    next: VirtualTableLayoutOptions,
    previous: VirtualTableLayoutOptions,
  ) {
    return (
      next.first !== previous.first ||
      next.last !== previous.last ||
      super.shouldInvalidateLayoutOptions(next, previous)
    );
  }

  override update(context: Parameters<ReactAriaLayout['update']>[0]) {
    this.first = context.layoutOptions?.first ?? 0;
    this.last = context.layoutOptions?.last ?? 0;
    super.update(context);
  }

  /** The header, and with it every row, fills the table where the columns leave room. */
  protected override buildTableHeader(): ReturnType<
    ReactAriaLayout['buildTableHeader']
  > {
    const header = super.buildTableHeader();
    const { rect } = header.layoutInfo;
    rect.width = Math.max(rect.width, this.width());
    return header;
  }

  /** The body of a table without rows is as tall as its empty state, which is measured as a row is. */
  protected override buildRowGroup(
    ...[y, node]: Parameters<ReactAriaLayout['buildRowGroup']>
  ): ReturnType<ReactAriaLayout['buildRowGroup']> {
    const previous = this.layoutNodes.get(node.key)?.layoutInfo;
    const body = super.buildRowGroup(y, node);
    if (this.collection.size === 0) {
      body.layoutInfo.rect.height = previous?.rect.height ?? EMPTY_STATE_HEIGHT;
      body.layoutInfo.estimatedSize = true;
    }
    return body;
  }

  override getVisibleLayoutInfos(rect: Rect): LayoutInfo[] {
    const width = Math.max(rect.maxX, this.getContentSize().width);
    const visible = super.getVisibleLayoutInfos(
      new Rect(0, rect.y, width, rect.height),
    );
    const canStick = this.canStick();
    return visible.map((info) => {
      if (info.type !== 'cell' && info.type !== 'column') {
        // A cell sticks to the nearest box that cuts its content, which is to be the scroller.
        info.allowOverflow = true;
        return info;
      }
      // React Aria stacks the headings in order, above any cell that sticks.
      info.zIndex = 1;
      return canStick ? this.stick(info) : info;
    });
  }

  /** Whether the columns between the sticky ones keep enough room to be read. */
  private canStick() {
    if (this.first + this.last === 0) {
      return false;
    }
    const { columns } = this.collection;
    const widthOf = (from: number, to?: number) =>
      columns
        .slice(from, to)
        .reduce(
          (sum, { key }) => sum + (this.getLayoutInfo(key)?.rect.width ?? 0),
          0,
        );
    const stuck =
      widthOf(0, this.first) +
      (this.last === 0 ? 0 : widthOf(Math.max(columns.length - this.last, 0)));
    return stuck + MIN_SCROLLED_WIDTH <= this.width();
  }

  private width() {
    return this.virtualizer?.size.width ?? 0;
  }

  /**
   * The place where a cell is drawn. React Aria sticks a cell by its distance from the start alone,
   * so a cell of the columns at the end is given the distance that leaves it at the end.
   */
  private stick(info: LayoutInfo): LayoutInfo {
    const cell = this.collection.getItem(info.key);
    const side = stickyPlace(
      {
        first: this.first,
        last: this.last,
        columnCount: this.collection.columns.length,
      },
      cell?.colIndex ?? cell?.index ?? 0,
      cell?.colSpan ?? 1,
    )?.side;
    if (side === undefined) {
      return info;
    }
    const hidden = Math.max(this.getContentSize().width - this.width(), 0);
    const x = side === 'end' ? info.rect.x - hidden : info.rect.x;
    const known = this.stuck.get(info);
    if (known?.rect.x === x && known.estimatedSize === info.estimatedSize) {
      return known;
    }
    const stuck = info.copy();
    stuck.rect.x = x;
    stuck.isSticky = true;
    stuck.zIndex = 2;
    this.stuck.set(info, stuck);
    return stuck;
  }
}
