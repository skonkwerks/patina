'use client';

import { IconArrowRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import type { Layer } from '../internal/layer.js';
import { Stat, StatGroup } from '../stat/index.js';
import { pipelineStyles } from './styles.js';

/** A stage of the pipeline. */
export type PipelineStage = Readonly<{
  /** A unique identifier within the pipeline. */
  id: string;
  /** The name of the stage, such as "Packed". */
  label: ReactNode;
  /**
   * The number of items at the stage. A number is formatted in the current locale; a string is
   * displayed as provided. `null` indicates that no value exists and is displayed as a dash.
   */
  value: ReactNode;
  /** Text below the value, such as its unit. */
  description?: ReactNode;
}>;

/** The layer each stage's tile stands out in, on the pipeline's own. */
const TILE_LAYER: Readonly<Record<Layer, Layer>> = {
  canvas: 'surface',
  surface: 'canvas',
  overlay: 'surface',
};

export type PipelineProps = {
  /** The stages, in process order. */
  stages: readonly PipelineStage[];
  /** The accessible name of the list, such as "Orders by stage". */
  'aria-label': string;
  /**
   * The surface the pipeline is rendered on, which determines its colors. Defaults to `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * The container width from which a pipeline of so many stages stands in a row, by its number of
 * stages: about 10rem a stage. From seven, the stages always stand in a column.
 */
const ROW_FROM = ['sm', 'sm', 'sm', 'xl', '3xl', '5xl', '7xl'] as const;

/**
 * Displays the number of items at each stage of a process as an ordered list of tiles connected by
 * arrows. The stages are arranged in a row when each has about 10rem of width, otherwise in a
 * column; seven or more are always in a column. A value of `0` is muted.
 */
export const Pipeline = ({
  stages,
  'aria-label': label,
  layer = 'surface',
  className,
}: PipelineProps) => {
  const styles = pipelineStyles({
    layer,
    rowFrom: ROW_FROM[stages.length] ?? 'never',
  });
  return (
    <div className={styles.root({ className })}>
      {/* `role='list'`: a list styled without markers keeps its list semantics in Safari. */}
      <ol role='list' aria-label={label} className={styles.list()}>
        {stages.map((stage, index) => (
          <li key={stage.id} className={styles.stage()}>
            {index > 0 && (
              <span aria-hidden className={styles.arrow()}>
                <IconArrowRight />
              </span>
            )}
            <StatGroup
              layout='plain'
              layer={TILE_LAYER[layer]}
              className={styles.tile()}
            >
              <Stat
                label={stage.label}
                value={stage.value}
                description={stage.description}
                size='sm'
              />
            </StatGroup>
          </li>
        ))}
      </ol>
    </div>
  );
};
