'use client';

import {
  IconArrowBackUp,
  IconBrush,
  IconEraser,
  IconTrash,
} from '@tabler/icons-react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { Slider } from '../../aria/slider/index.js';
import { Toggle, ToggleGroup } from '../../aria/togglegroup/index.js';
import { useMessages } from '../../internal/messages.js';
import type { Painting } from './painting.js';
import { BRUSH_SIZES } from './raster.js';
import { maskPainterStyles } from './styles.js';

type ToolsProps = {
  painting: Painting;
  brushSize: number;
  onBrushSizeChange: (brushSize: number) => void;
  isErasing: boolean;
  onErasingChange: (isErasing: boolean) => void;
};

/**
 * A sidecar of `MaskPainter`, private to the family: its tools. They are disabled until the picture
 * can be painted on.
 */
const C = ({
  painting,
  brushSize,
  onBrushSizeChange,
  isErasing,
  onErasingChange,
}: ToolsProps) => {
  const words = useMessages().maskPainter;
  const styles = maskPainterStyles();
  const isDisabled = painting.size === undefined;
  return (
    <div className={styles.tools()}>
      <ToggleGroup
        aria-label={words.toolLabel}
        isDisabled={isDisabled}
        selectedKeys={[isErasing ? 'erase' : 'paint']}
        onSelectionChange={(keys) => onErasingChange(keys.has('erase'))}
      >
        <Toggle id='paint'>
          <span className={styles.tool()}>
            <IconBrush aria-hidden className={styles.icon()} />
            {words.paintLabel}
          </span>
        </Toggle>
        <Toggle id='erase'>
          <span className={styles.tool()}>
            <IconEraser aria-hidden className={styles.icon()} />
            {words.eraseLabel}
          </span>
        </Toggle>
      </ToggleGroup>
      <Slider
        label={words.brushSizeLabel}
        hasValueOutput
        minValue={BRUSH_SIZES.min / 100}
        maxValue={BRUSH_SIZES.max / 100}
        step={0.01}
        formatOptions={{ style: 'percent' }}
        value={brushSize / 100}
        onChange={(value) => onBrushSizeChange(Math.round(value * 100))}
        isDisabled={isDisabled}
        className={styles.brushSize()}
      />
      <div className={styles.history()}>
        <IconButton
          aria-label={words.undoLabel}
          hasTooltip
          isDisabled={isDisabled}
          disabledReason={painting.canUndo ? undefined : words.undoReason}
          onPress={painting.undo}
        >
          <IconArrowBackUp aria-hidden className={styles.icon()} />
        </IconButton>
        <IconButton
          aria-label={words.clearLabel}
          hasTooltip
          isDisabled={isDisabled}
          disabledReason={painting.share > 0 ? undefined : words.emptyReason}
          onPress={painting.clear}
        >
          <IconTrash aria-hidden className={styles.icon()} />
        </IconButton>
      </div>
    </div>
  );
};

C.displayName = 'MaskPainterTools';
export default C;
