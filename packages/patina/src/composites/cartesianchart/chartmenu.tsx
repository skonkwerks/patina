'use client';

import { MenuSection } from 'react-aria-components';
import { createPortal } from 'react-dom';

import { MenuItem, MenuSeparator } from '../../aria/menu/index.js';
import type { ChartMenuPlace } from '../../internal/chartmenu.js';
import type { Messages } from '../../internal/messages.js';
import { ActionMenu } from '../actionmenu/index.js';
import type { Zoom } from './zoom.js';

type ChartMenuProps = Readonly<{
  place: ChartMenuPlace;
  hasTableView: boolean;
  isTableShown: boolean;
  onTableShownChange: (isShown: boolean) => void;
  messages: Pick<Messages['chart'], 'viewLabel' | 'chartLabel' | 'tableLabel'>;
  /** The zoom's actions, for a chart that offers them. */
  zoomActions?:
    | Readonly<{
        zoom: Zoom;
        /** Whether there is a narrower range to choose. */
        canChooseRange: boolean;
        /** Shows the chart, if its table stands, and starts choosing a range. */
        onEnter: () => void;
        messages: Pick<
          Messages['chart'],
          'zoomLabel' | 'cancelZoomLabel' | 'resetZoomLabel'
        >;
      }>
    | undefined;
}>;

/**
 * A chart's own controls as one menu in its holder's title bar, which leaves the chart the row they
 * would take: the choice of Chart or Table, and the zoom's actions. It stands in every state of the
 * chart, so a refresh never takes it from under the focus.
 */
export const ChartMenu = ({
  place,
  hasTableView,
  isTableShown,
  onTableShownChange,
  messages,
  zoomActions,
}: ChartMenuProps) => {
  if (place.element === null || (!hasTableView && zoomActions === undefined)) {
    return null;
  }
  const zoom = zoomActions?.zoom;
  return createPortal(
    <ActionMenu
      aria-label={place.label}
      onAction={(key) => {
        if (key === 'zoom') {
          zoomActions?.onEnter();
        } else if (key === 'cancelzoom') {
          zoom?.exit();
        } else if (key === 'resetzoom') {
          zoom?.reset();
        }
      }}
    >
      {hasTableView && (
        <MenuSection
          aria-label={messages.viewLabel}
          selectionMode='single'
          disallowEmptySelection
          selectedKeys={[isTableShown ? 'table' : 'chart']}
          onSelectionChange={(keys) =>
            onTableShownChange(keys !== 'all' && keys.has('table'))
          }
        >
          <MenuItem id='chart'>{messages.chartLabel}</MenuItem>
          <MenuItem id='table'>{messages.tableLabel}</MenuItem>
        </MenuSection>
      )}
      {hasTableView && zoomActions !== undefined && <MenuSeparator />}
      {zoomActions !== undefined &&
        (zoomActions.zoom.isChoosing ? (
          <MenuItem key='cancelzoom' id='cancelzoom'>
            {zoomActions.messages.cancelZoomLabel}
          </MenuItem>
        ) : (
          <MenuItem
            key='zoom'
            id='zoom'
            isDisabled={!zoomActions.canChooseRange}
          >
            {zoomActions.messages.zoomLabel}
          </MenuItem>
        ))}
      {zoomActions !== undefined && (
        <MenuItem
          id='resetzoom'
          isDisabled={zoomActions.zoom.span === undefined}
        >
          {zoomActions.messages.resetZoomLabel}
        </MenuItem>
      )}
    </ActionMenu>,
    place.element,
  );
};
