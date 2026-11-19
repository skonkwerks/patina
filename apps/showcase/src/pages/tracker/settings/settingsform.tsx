import { useReducer, useState } from 'react';

import {
  Button,
  Checkbox,
  Form,
  ListBoxItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
} from '@skonkwerks/patina';

import { fieldsReducer } from '../../../lib/fields.js';
import { missingFields, missingReason } from '../../../lib/missing.js';
import {
  isSameSettings,
  type Settings,
  timeZones,
} from '../../../lib/settings.js';

/** How long the pretend save takes, so its pending state shows. */
const SAVE_MS = 600;

/**
 * The settings' form, which the settings section turns into. It mounts each time Edit is pressed,
 * starting from what is saved, with the focus in its first field, so Cancel only leaves it. Save
 * says why it can't be pressed while a required field is empty or nothing has changed, holds the
 * fields while the pretend write runs, and gives the settings to `onSaved`.
 */
const C = ({
  saved,
  onSaved,
  onCancel,
}: {
  saved: Settings;
  onSaved: (settings: Settings) => void;
  onCancel: () => void;
}) => {
  const [draft, dispatch] = useReducer(fieldsReducer<Settings>, saved);
  const [isSaving, setIsSaving] = useState(false);
  const reason =
    missingReason(
      missingFields([
        { label: 'Name', value: draft.name },
        { label: 'Email', value: draft.email },
      ]),
    ) ?? (isSameSettings(draft, saved) ? 'Nothing has changed' : undefined);
  const save = () => {
    if (reason !== undefined || isSaving) {
      return;
    }
    setIsSaving(true);
    window.setTimeout(() => onSaved(draft), SAVE_MS);
  };
  return (
    <Form
      onSubmit={save}
      actions={
        <>
          <Button isDisabled={isSaving} onPress={onCancel}>
            Cancel
          </Button>
          <Button
            type='submit'
            variant='solid'
            tone='primary'
            isPending={isSaving}
            disabledReason={reason}
          >
            Save
          </Button>
        </>
      }
    >
      <TextField
        label='Name'
        isRequired
        // The editor takes the section's place, Edit with it, so its first field takes the focus.
        autoFocus
        isDisabled={isSaving}
        value={draft.name}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'name', value } })
        }
      />
      <TextField
        label='Email'
        type='email'
        isRequired
        isDisabled={isSaving}
        description='Where the tracker sends what you choose below.'
        value={draft.email}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'email', value } })
        }
      />
      <Select
        label='Time zone'
        items={timeZones}
        isDisabled={isSaving}
        value={draft.timeZone}
        onChange={(value) => {
          if (typeof value === 'string') {
            dispatch({ type: 'SET', payload: { field: 'timeZone', value } });
          }
        }}
      >
        {(zone) => <ListBoxItem id={zone.id}>{zone.name}</ListBoxItem>}
      </Select>
      <RadioGroup
        label='Week starts on'
        isDisabled={isSaving}
        value={draft.weekStart}
        onChange={(value) => {
          if (value === 'monday' || value === 'sunday') {
            dispatch({ type: 'SET', payload: { field: 'weekStart', value } });
          }
        }}
      >
        <Radio value='monday'>Monday</Radio>
        <Radio value='sunday'>Sunday</Radio>
      </RadioGroup>
      <Checkbox
        isDisabled={isSaving}
        isSelected={draft.emailsDigest}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'emailsDigest', value } })
        }
      >
        Email me a weekly digest
      </Checkbox>
      <Checkbox
        isDisabled={isSaving}
        isSelected={draft.emailsMentions}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'emailsMentions', value } })
        }
      >
        Email me when I am mentioned
      </Checkbox>
    </Form>
  );
};
C.displayName = 'SettingsForm';

export default C;
