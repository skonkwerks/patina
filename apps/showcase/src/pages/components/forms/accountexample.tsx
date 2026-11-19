import { useState } from 'react';

import { Button, Checkbox } from '@skonkwerks/patina';

import AccountForm from './accountform.js';

/** Whether the form is shown, or what became of the last one: saved for a name, or cancelled. */
type Phase =
  { kind: 'editing' } | { kind: 'saved'; name: string } | { kind: 'cancelled' };

/**
 * The account form, shown until it is saved or cancelled, then the outcome with a button that
 * shows a fresh form. Each swap removes the control that held the focus, so the focus moves with
 * it: the outcome's button takes it when it replaces the form, and the form's first field when the
 * form comes back; the first form, when the page opens, leaves the focus where it is. A checkbox
 * outside the form makes the next save fail.
 */
const C = () => {
  const [phase, setPhase] = useState<Phase>({ kind: 'editing' });
  const [hasLeftForm, setHasLeftForm] = useState(false);
  const [failsSave, setFailsSave] = useState(false);
  const leave = (next: Phase) => {
    setHasLeftForm(true);
    setPhase(next);
  };
  return (
    <div className='flex w-96 flex-col gap-4'>
      <Checkbox isSelected={failsSave} onChange={setFailsSave}>
        Make the next save fail
      </Checkbox>
      {phase.kind === 'editing' ? (
        <AccountForm
          takesFocus={hasLeftForm}
          failsSave={failsSave}
          onSaved={(name) => leave({ kind: 'saved', name })}
          onCancel={() => leave({ kind: 'cancelled' })}
        />
      ) : (
        <div className='flex flex-col items-start gap-3'>
          <p role='status' className='text-surface-foreground-muted text-sm'>
            {phase.kind === 'saved'
              ? `Saved the account of ${phase.name}`
              : 'No account was created'}
          </p>
          <Button autoFocus onPress={() => setPhase({ kind: 'editing' })}>
            {phase.kind === 'saved'
              ? 'Create another account'
              : 'Create an account'}
          </Button>
        </div>
      )}
    </div>
  );
};
C.displayName = 'AccountExample';

export default C;
