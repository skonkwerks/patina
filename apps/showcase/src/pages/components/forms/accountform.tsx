import { useEffect, useReducer, useRef, useState } from 'react';

import {
  Alert,
  Button,
  Form,
  Radio,
  RadioGroup,
  TextField,
} from '@skonkwerks/patina';

import { fieldsReducer } from '../../../lib/fields.js';
import { missingFields, missingReason } from '../../../lib/missing.js';
import {
  type AccountDraft,
  defaultAccountDraft,
  emailError,
} from './account.js';
import KeyHelp from './keyhelp.js';

/** How long the made-up save takes, so its pending state can be seen. */
const SAVE_MS = 1200;

/**
 * The account form, mounted each time it is shown, so it starts from its default state and never
 * resets itself. Its submit says which required fields are still empty; a save is pending for a
 * moment, then either hands the name on or, when `failsSave`, shows its failure above the actions
 * and keeps what was typed. With `takesFocus`, its first field takes the focus as it mounts.
 */
const C = ({
  takesFocus,
  failsSave,
  onSaved,
  onCancel,
}: {
  /** The form comes back in place of the outcome, the focused button with it. */
  takesFocus: boolean;
  failsSave: boolean;
  onSaved: (name: string) => void;
  onCancel: () => void;
}) => {
  const [draft, dispatch] = useReducer(
    fieldsReducer<AccountDraft>,
    undefined,
    defaultAccountDraft,
  );
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState<string>();
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reason = missingReason(
    missingFields([
      { label: 'Name', value: draft.name },
      { label: 'Email', value: draft.email },
      { label: 'API key', value: draft.key },
    ]),
  );

  const save = () => {
    // Enter in a field does not submit past the reason.
    if (reason !== undefined || isPending) {
      return;
    }
    setFailure(undefined);
    setIsPending(true);
    timer.current = window.setTimeout(() => {
      setIsPending(false);
      if (failsSave) {
        setFailure('The server is not answering. Try again in a minute.');
        return;
      }
      onSaved(draft.name);
    }, SAVE_MS);
  };

  return (
    <Form
      onSubmit={save}
      errorText={
        failure === undefined ? undefined : (
          <Alert tone='error'>{failure}</Alert>
        )
      }
      actions={
        <>
          <Button variant='ghost' isDisabled={isPending} onPress={onCancel}>
            Cancel
          </Button>
          <Button
            type='submit'
            variant='solid'
            tone='primary'
            isPending={isPending}
            disabledReason={reason}
          >
            Create account
          </Button>
        </>
      }
    >
      <TextField
        label='Name'
        isRequired
        autoFocus={takesFocus}
        isDisabled={isPending}
        value={draft.name}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'name', value } })
        }
      />
      <TextField
        label='Email'
        description='Where the receipts go.'
        isRequired
        isDisabled={isPending}
        value={draft.email}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'email', value } })
        }
        validate={emailError}
      />
      <TextField
        label='API key'
        info={<KeyHelp />}
        isRequired
        isDisabled={isPending}
        value={draft.key}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'key', value } })
        }
      />
      <TextField
        label='Website'
        optionalText='(optional)'
        placeholder='https://example.com'
        isDisabled={isPending}
        value={draft.website}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'website', value } })
        }
      />
      <RadioGroup
        label='Plan'
        isDisabled={isPending}
        value={draft.plan}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'plan', value } })
        }
      >
        <Radio value='solo' description='One person.'>
          Solo
        </Radio>
        <Radio value='team' description='Up to 20 people.'>
          Team
        </Radio>
      </RadioGroup>
    </Form>
  );
};
C.displayName = 'AccountForm';

export default C;
