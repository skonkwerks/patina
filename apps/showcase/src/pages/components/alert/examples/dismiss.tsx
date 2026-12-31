import { useState } from 'react';

import { Alert, Button } from '@skonkwerks/patina';

const DismissibleAlert = () => {
  const [isVisible, setIsVisible] = useState(true);
  return isVisible ? (
    <Alert
      tone='warning'
      actions={<Button size='sm'>Review products</Button>}
      onDismiss={() => setIsVisible(false)}
      closeLabel='Dismiss'
    >
      Two products are almost sold out.
    </Alert>
  ) : (
    <Button autoFocus onPress={() => setIsVisible(true)}>
      Show the alert
    </Button>
  );
};
DismissibleAlert.displayName = 'DismissibleAlert';

export default DismissibleAlert;
