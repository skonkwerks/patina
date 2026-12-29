import { IconArrowRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import type { Layer } from '../internal/layer.js';
import { Stat, StatGroup } from '../stat/index.js';
import { pipelineStyles } from './styles.js';

/** One stage of a pipeline. */
export type PipelineStage = Readonly<{
  /** Stable within the pipeline, such as the stage's key; its identity. */
  id: string;
  /** The stage's name, such as "Packed". */
  label: ReactNode;
  /**
   * How many are at this stage: a number, written in the locale's format, or the value formatted
   * by the caller. `null` is a value that does not exist, shown as a dash; not for a value still
   * being read or one whose read failed, which the page shows as its loading or failure state.
   */
  value: ReactNode;
  /** A line under the value, such as its unit. */
  description?: ReactNode;
}>;

/** The layer each stage's tile stands out in, on the pipeline's own. */
const TILE_LAYER: Readonly<Record<Layer, Layer>> = {
  canvas: 'surface',
  surface: 'canvas',
  overlay: 'surface',
};

export type PipelineProps = {
  /** The stages, in the order things move through them. */
  stages: readonly PipelineStage[];
  /** The pipeline's name, which its list carries, such as "Orders by stage". */
  'aria-label': string;
  /** The layer the pipeline stands on: `surface` (the default), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a margin. */
  className?: string;
};

/**
 * The container width from which a pipeline of so many stages stands in a row, by its number of
 * stages: about 10rem a stage. From seven, the stages always stand in a column.
 */
const ROW_FROM = ['sm', 'sm', 'sm', 'xl', '3xl', '5xl', '7xl'] as const;

/**
 * Things moving through stages in order, each stage a `Stat` with how many are at it: an ordered
 * list, named, so its order is read; each stage a tile, arrows between, which are decoration. A
 * zero stage is muted, so a pipeline that is mostly empty shows at a glance where things are. It
 * lays its stages out in a row when its container gives each about 10rem, and in a column when it
 * does not, so a stage's value keeps its size.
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
