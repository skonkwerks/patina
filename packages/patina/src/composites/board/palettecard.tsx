'use client';

import { IconGripVertical, IconPlus } from '@tabler/icons-react';
import { useRef } from 'react';
import { useDrag, useFocusManager } from 'react-aria';

import { IconButton } from '../../aria/iconbutton/index.js';
import { useMessages } from '../../internal/messages.js';
import { BOARD_ITEM_TYPE, setDraggedItem } from './palettedrag.js';
import { boardPaletteStyles } from './styles.js';
import type { BoardEntry } from './types.js';

type PaletteCardProps = {
  entry: BoardEntry;
  onAdd: () => void;
  /** The button pressed was the last one, so the focus needs somewhere else to go. */
  onLast: () => void;
};

/**
 * One item in the palette: dragged to a place on the board, by React Aria's `useDrag`, or added by
 * its button, which is the way from the keyboard and with a screen reader.
 */
export const PaletteCard = ({ entry, onAdd, onLast }: PaletteCardProps) => {
  const words = useMessages().board;
  const { dragProps, isDragging } = useDrag({
    // This turns React Aria's keyboard drag off for the card, and no button takes its place: that
    // drag can only drop an item at the board's middle, where the Add button finds it a free place
    // and the board's own steps then move it.
    hasDragButton: true,
    getItems: () => [{ [BOARD_ITEM_TYPE]: entry.id }],
    getAllowedDropOperations: () => ['copy'],
    onDragStart: () => setDraggedItem(entry.id),
    onDragEnd: () => setDraggedItem(undefined),
  });
  const button = useRef<HTMLButtonElement>(null);
  const focus = useFocusManager();
  const add = () => {
    // The card goes to the board, and the focus to the one that takes its place.
    const from = button.current ?? undefined;
    if (!(focus?.focusNext({ from }) ?? focus?.focusPrevious({ from }))) {
      onLast();
    }
    onAdd();
  };
  const styles = boardPaletteStyles({ isDragging });
  return (
    <li {...dragProps} className={styles.item()}>
      <IconGripVertical aria-hidden className={styles.grip()} />
      <span className={styles.text()}>
        <span className={styles.title()}>{entry.title}</span>
        {entry.description !== undefined && (
          <span className={styles.description()}>{entry.description}</span>
        )}
      </span>
      <IconButton
        size='sm'
        variant='outline'
        aria-label={words.addLabel(entry.title)}
        ref={button}
        onPress={add}
      >
        <IconPlus aria-hidden className={styles.icon()} />
      </IconButton>
    </li>
  );
};
PaletteCard.displayName = 'BoardPaletteCard';
