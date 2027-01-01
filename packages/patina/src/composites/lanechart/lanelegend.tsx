'use client';

import type { Messages } from '../../internal/messages.js';
import type { LegendItem } from '../cartesianchart/legend.js';
import { LaneSeriesKey } from './key.js';
import type { LaneSeriesModel } from './model.js';
import type { LaneStyles } from './styles.js';

/**
 * The legend's items. An interval or a marker whose lane is hidden says so beside its name, since
 * it is pressed and draws nothing; the words describe its toggle and are not part of its name.
 */
export const legendItemsOf = (
  models: readonly LaneSeriesModel[],
  visible: ReadonlySet<string>,
  idPrefix: string,
  words: Messages['laneChart'],
  styles: LaneStyles,
): readonly LegendItem[] =>
  models.map((model, index) => {
    const isHidden = !visible.has(model.key);
    const lane =
      model.kind === 'interval' || model.kind === 'marker'
        ? model.lane
        : undefined;
    const isHiddenByLane = lane !== undefined && !visible.has(lane.key);
    const hiddenById = `${idPrefix}-hidden-${String(index)}`;
    return {
      key: model.key,
      describedBy: isHiddenByLane ? hiddenById : undefined,
      content: (
        <>
          <LaneSeriesKey
            series={model}
            className={styles.legendKey({ isHidden })}
            styles={styles}
          />
          <span className={styles.legendName({ isHidden })}>{model.name}</span>
          {isHiddenByLane && (
            <span
              aria-hidden
              id={hiddenById}
              className={styles.legendHiddenBy()}
            >
              {words.hiddenByLaneText(lane.name)}
            </span>
          )}
        </>
      ),
    };
  });
