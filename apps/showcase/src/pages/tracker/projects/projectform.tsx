import { parseDate } from '@internationalized/date';
import { useReducer, useState } from 'react';

import {
  Button,
  DatePicker,
  Form,
  ListBoxItem,
  NumberField,
  Select,
  TextArea,
  TextField,
  useSidePanelHold,
} from '@skonkwerks/patina';

import { fieldsReducer } from '../../../lib/fields.js';
import { missingFields, missingReason } from '../../../lib/missing.js';
import {
  isSameDraft,
  type ProjectDraft,
  projectStatuses,
  statusOrder,
} from '../../../lib/projects.js';

/** How long the pretend save takes, so its pending state shows. */
const SAVE_MS = 600;

const statusItems = statusOrder.map((status) => ({
  id: status,
  name: projectStatuses[status].label,
}));

/** A number field's value as text for the missing-fields check: empty while it holds no number. */
const typed = (value: number) => (Number.isNaN(value) ? '' : String(value));

/**
 * The form that adds a project or edits one, in the side panel. It mounts each time the panel shows
 * it, starting from `initial`, so Cancel only closes it. Save says why it can't be pressed while a
 * required field is empty or, editing, nothing has changed; then it holds the panel and the fields
 * while the pretend write runs, and gives the project to `onSaved`.
 */
export const ProjectForm = ({
  initial,
  isNew,
  saveLabel,
  onSaved,
  onCancel,
}: {
  initial: ProjectDraft;
  /** A new project's form, which nothing stored yet to compare with. */
  isNew: boolean;
  saveLabel: string;
  onSaved: (draft: ProjectDraft) => void;
  onCancel: () => void;
}) => {
  const [draft, dispatch] = useReducer(fieldsReducer<ProjectDraft>, initial);
  const [isSaving, setIsSaving] = useState(false);
  useSidePanelHold(isSaving);
  const reason =
    missingReason(
      missingFields([
        { label: 'Name', value: draft.name },
        { label: 'Lead', value: draft.lead },
        { label: 'Progress', value: typed(draft.progress) },
        { label: 'Budget', value: typed(draft.budget) },
      ]),
    ) ??
    (!isNew && isSameDraft(draft, initial) ? 'Nothing has changed' : undefined);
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
            {saveLabel}
          </Button>
        </>
      }
    >
      <TextField
        label='Name'
        isRequired
        isDisabled={isSaving}
        value={draft.name}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'name', value } })
        }
      />
      <TextField
        label='Lead'
        isRequired
        isDisabled={isSaving}
        value={draft.lead}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'lead', value } })
        }
      />
      <Select
        label='Status'
        items={statusItems}
        isDisabled={isSaving}
        value={draft.status}
        onChange={(value) => {
          const status = statusOrder.find((candidate) => candidate === value);
          if (status !== undefined) {
            dispatch({
              type: 'SET',
              payload: { field: 'status', value: status },
            });
          }
        }}
      >
        {(item) => <ListBoxItem id={item.id}>{item.name}</ListBoxItem>}
      </Select>
      <DatePicker
        label='Due'
        isRequired
        isDisabled={isSaving}
        value={parseDate(draft.due)}
        onChange={(value) => {
          if (value !== null) {
            dispatch({
              type: 'SET',
              payload: { field: 'due', value: value.toString() },
            });
          }
        }}
      />
      <NumberField
        label='Progress'
        description='How much of the work is done.'
        isRequired
        isDisabled={isSaving}
        minValue={0}
        maxValue={1}
        step={0.05}
        formatOptions={{ style: 'percent' }}
        value={Number.isNaN(draft.progress) ? Number.NaN : draft.progress / 100}
        onChange={(value) =>
          dispatch({
            type: 'SET',
            payload: {
              field: 'progress',
              value: Number.isNaN(value) ? Number.NaN : Math.round(value * 100),
            },
          })
        }
      />
      <NumberField
        label='Budget'
        isRequired
        isDisabled={isSaving}
        minValue={0}
        step={500}
        formatOptions={{
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }}
        value={draft.budget}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'budget', value } })
        }
      />
      <TextArea
        label='Summary'
        description='One sentence on what the project delivers.'
        isDisabled={isSaving}
        value={draft.summary}
        onChange={(value) =>
          dispatch({ type: 'SET', payload: { field: 'summary', value } })
        }
      />
    </Form>
  );
};
