import { useRef, useState } from 'react';

import { Alert, Button } from '@skonkwerks/patina';

/**
 * An alert that can be dismissed, by its close control or by Later, and the button that brings it
 * back. The button is always there, so the example is one tree: while the alert shows, it says why
 * it cannot be pressed and stays focusable. A dismiss removes the control that held the focus, so
 * it gives the focus to that button, as `Alert` asks of its caller; bringing the alert back leaves
 * the focus on the button pressed.
 */
const C = () => {
  const [isShown, setIsShown] = useState(true);
  const showAgain = useRef<HTMLButtonElement>(null);
  const dismiss = () => {
    showAgain.current?.focus();
    setIsShown(false);
  };
  return (
    <div className='flex w-full flex-col items-start gap-3'>
      {isShown && (
        <Alert
          tone='info'
          title='A new version is ready'
          onDismiss={dismiss}
          closeLabel='Dismiss'
          actions={
            <Button size='sm' onPress={dismiss}>
              Later
            </Button>
          }
          className='w-full'
        >
          Version 2.4 adds shared filters. It takes effect the next time the
          page is opened.
        </Alert>
      )}
      <Button
        ref={showAgain}
        disabledReason={isShown ? 'The alert is showing' : undefined}
        onPress={() => setIsShown(true)}
      >
        Show the alert again
      </Button>
    </div>
  );
};

C.displayName = 'DismissableAlert';
export default C;
