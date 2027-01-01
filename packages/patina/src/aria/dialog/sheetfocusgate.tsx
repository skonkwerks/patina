'use client';

import { type ReactNode, useState } from 'react';

type SheetFocusGateProps = {
  /** React Aria's `isEntering` for the sheet: true while it slides up. */
  isEntering: boolean;
  /** The sheet's dialog. */
  children: ReactNode;
};

/**
 * Keeps the focus out of a dialog's sheet until the sheet has slid fully up. The sheet slides by a
 * smooth scroll, and a field that takes the focus on mount (`autoFocus`) makes a phone's browser
 * scroll it into view for the keyboard, which cuts the slide short and leaves the sheet below the
 * window. React Aria holds back its own focus until the sheet is up for the same reason, and then
 * puts the focus in the sheet. The sheet may wait before it starts to slide, `isEntering` false all
 * the while, so the sheet counts as up only once it has slid and stopped.
 */
const C = ({ isEntering, children }: SheetFocusGateProps) => {
  const [phase, setPhase] = useState<'waiting' | 'sliding' | 'up'>('waiting');
  if (phase === 'waiting' && isEntering) {
    setPhase('sliding');
  } else if (phase === 'sliding' && !isEntering) {
    setPhase('up');
  }
  return (
    <div inert={phase !== 'up'} className='contents'>
      {children}
    </div>
  );
};

C.displayName = 'SheetFocusGate';
export default C;
