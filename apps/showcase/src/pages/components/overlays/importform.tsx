import { useReducer } from 'react';

import {
  Button,
  Radio,
  RadioGroup,
  type Step,
  Stepper,
  TextField,
} from '@skonkwerks/patina';

import { fieldsReducer } from '../../../lib/fields.js';

const importSteps: readonly Step[] = [
  { id: 'source', label: 'Choose a source' },
  { id: 'review', label: 'Review what was read' },
  { id: 'name', label: 'Name the import' },
];

/** The order of the steps, to move back and on. */
const stepIds = importSteps.map((step) => step.id);

type ImportState = Readonly<{ step: string; source: string; name: string }>;

const defaultImportState = (): ImportState => ({
  step: 'source',
  source: 'csv',
  name: '',
});

/**
 * The import dialog's steps and fields. It mounts with the dialog, so each opening starts at the
 * first step. The steps sit under the title, every step is one size, and the action row's two
 * buttons stay the same two elements on every step (Cancel or Back, then Next or Import), so the
 * focus stays on the one pressed as the step changes.
 */
const C = ({ onImport }: { onImport: (name: string) => void }) => {
  const [state, dispatch] = useReducer(
    fieldsReducer<ImportState>,
    undefined,
    defaultImportState,
  );
  const place = stepIds.indexOf(state.step);
  const previous = stepIds[place - 1];
  const next = stepIds[place + 1];
  const goTo = (step: string) =>
    dispatch({ type: 'SET', payload: { field: 'step', value: step } });
  return (
    <>
      <Stepper
        aria-label='Import steps'
        steps={importSteps}
        currentStep={state.step}
        onStepChange={goTo}
      />
      <div className='min-h-40 text-sm'>
        {state.step === 'source' && (
          <RadioGroup
            label='Source'
            value={state.source}
            onChange={(source) =>
              dispatch({
                type: 'SET',
                payload: { field: 'source', value: source },
              })
            }
          >
            <Radio value='csv'>A CSV file</Radio>
            <Radio value='sheet'>A spreadsheet</Radio>
            <Radio value='project'>Another project</Radio>
          </RadioGroup>
        )}
        {state.step === 'review' && (
          <p>
            12 rows and 4 columns were read: Name, Owner, Budget and Due date.
          </p>
        )}
        {state.step === 'name' && (
          <TextField
            label='Name'
            description='Shown in the project history.'
            value={state.name}
            onChange={(name) =>
              dispatch({ type: 'SET', payload: { field: 'name', value: name } })
            }
          />
        )}
      </div>
      <div className='flex justify-end gap-2'>
        <Button
          slot={previous === undefined ? 'close' : undefined}
          onPress={previous === undefined ? undefined : () => goTo(previous)}
        >
          {previous === undefined ? 'Cancel' : 'Back'}
        </Button>
        <Button
          variant='solid'
          tone='primary'
          slot={next === undefined ? 'close' : undefined}
          disabledReason={
            next === undefined && state.name.trim() === ''
              ? 'Enter a name first'
              : undefined
          }
          onPress={() =>
            next === undefined ? onImport(state.name.trim()) : goTo(next)
          }
        >
          {next === undefined ? 'Import' : 'Next'}
        </Button>
      </div>
    </>
  );
};

C.displayName = 'ImportForm';
export default C;
