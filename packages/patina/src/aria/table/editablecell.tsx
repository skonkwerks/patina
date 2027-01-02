'use client';

import { IconCheck, IconLock, IconPencil, IconX } from '@tabler/icons-react';
import {
  type ReactNode,
  type SyntheticEvent,
  useId,
  useRef,
  useState,
} from 'react';
import { Dialog } from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import { focusRing } from '../../internal/focus.js';
import { useMessages } from '../../internal/messages.js';
import { ButtonBase } from '../button/base.js';
import { Form } from '../form/index.js';
import { IconButton } from '../iconbutton/index.js';
import { Popover } from '../popover/index.js';
import { type Align } from './align.js';
import { Cell, type CellProps } from './cell.js';

/**
 * The button over an editable cell, and the room its icon takes beside the cell's value. The icon
 * shows while the cell is hovered or focused, and always on a touch screen, which has no hover.
 */
export const editableCellStyles = tv({
  slots: {
    value: 'overflow-hidden text-ellipsis',
    button: [
      focusRing.base,
      'group/edit absolute inset-0 cursor-pointer -outline-offset-2',
    ],
    icon: 'text-surface-foreground-muted pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 opacity-0 group-data-focus-visible/edit:opacity-100 group-data-hovered/edit:opacity-100 pointer-coarse:opacity-100',
    popover: 'max-w-sm min-w-(--trigger-width) p-2',
    row: 'flex items-start gap-1',
    field: 'min-w-40 flex-1',
    error: fieldStyles().error(),
  },
  variants: {
    align: {
      start: { value: 'pe-5', icon: 'end-3' },
      end: { value: 'ps-5', icon: 'start-3' },
    },
    isFocusVisible: {
      true: { button: focusRing.variants.isFocusVisible.true },
      false: { button: focusRing.variants.isFocusVisible.false },
    },
    isDisabled: { true: { button: 'cursor-not-allowed' } },
  },
  defaultVariants: { align: 'start' },
});

/** The properties that `renderField` of `EditableCell` passes to the field. */
export type EditableCellField<T> = Readonly<{
  /** The accessible name of the field, which is that of the cell's edit button. */
  'aria-label': string;
  /** The edited value. */
  value: T;
  /** Changes the edited value. */
  onChange: (value: T) => void;
  /** Moves focus to the field when it opens. */
  autoFocus: true;
}>;

/** What saving gives: nothing once saved, or the error to display. */
type SaveResult = string | undefined | void;

export type EditableCellProps<T> = Omit<
  CellProps,
  'children' | 'aria-label'
> & {
  /**
   * The accessible name of the edit button and of the field. Include the column and the row, such
   * as "Customer of order A-1041".
   */
  'aria-label': string;
  /**
   * The content displayed while the cell is not being edited. Do not include links or buttons: the
   * edit button covers the cell.
   */
  children: ReactNode;
  /** The value to edit. */
  value: T;
  /**
   * Called when the user saves a value that is not identical to `value`. Return a promise to display
   * progress until it settles. Return or resolve with a string to keep the field open and display it
   * as an error. When the function throws or the promise is rejected, the
   * `editableCell.saveFailedText` message is displayed.
   */
  onSave: (value: T) => SaveResult | Promise<SaveResult>;
  /**
   * Renders the field, such as `(field) => <TextField {...field} isRequired />`. An invalid field
   * is not saved.
   */
  renderField: (field: EditableCellField<T>) => ReactNode;
  /** The reason why the cell cannot be edited, displayed in a tooltip. Setting it disables editing. */
  disabledReason?: string;
};

type EditFormProps<T> = Pick<
  EditableCellProps<T>,
  'aria-label' | 'value' | 'onSave' | 'renderField'
> & {
  isSaving: boolean;
  onSavingChange: (isSaving: boolean) => void;
  onClose: () => void;
};

/** The field in the popover, mounted each time it opens, so an edit starts from the cell's value. */
const EditForm = <T,>({
  'aria-label': name,
  value,
  onSave,
  renderField,
  isSaving,
  onSavingChange,
  onClose,
}: EditFormProps<T>) => {
  const words = useMessages().editableCell;
  const [edited, setEdited] = useState(value);
  const [error, setError] = useState<string>();
  const styles = editableCellStyles();
  const finish = (failure: SaveResult) => {
    if (typeof failure === 'string') {
      setError(failure);
    } else {
      onClose();
    }
  };
  const save = () => {
    if (isSaving) {
      return;
    }
    if (Object.is(edited, value)) {
      onClose();
      return;
    }
    setError(undefined);
    let result: SaveResult | Promise<SaveResult>;
    try {
      result = onSave(edited);
    } catch {
      result = words.saveFailedText;
    }
    // Progress shows, and is announced, only where there is something to wait for.
    if (typeof result !== 'object') {
      finish(result);
      return;
    }
    onSavingChange(true);
    void Promise.resolve(result)
      .catch(() => words.saveFailedText)
      .then((failure) => {
        onSavingChange(false);
        finish(failure);
      });
  };
  return (
    <Form onSubmit={save} className='gap-1'>
      <div className={styles.row()}>
        <div className={styles.field()}>
          {renderField({
            'aria-label': name,
            value: edited,
            // The value being saved stays as it is until it is saved or refused. The field is not
            // disabled meanwhile, which would take the focus from it.
            onChange: (next) => {
              if (!isSaving) {
                setEdited(() => next);
                setError(undefined);
              }
            },
            autoFocus: true,
          })}
        </div>
        <IconButton
          type='submit'
          aria-label={words.saveLabel}
          hasTooltip
          isPending={isSaving}
        >
          <IconCheck aria-hidden className='size-4' />
        </IconButton>
        <IconButton
          aria-label={words.cancelLabel}
          hasTooltip
          isDisabled={isSaving}
          onPress={onClose}
        >
          <IconX aria-hidden className='size-4' />
        </IconButton>
      </div>
      {error !== undefined && (
        <p role='alert' className={styles.error()}>
          {error}
        </p>
      )}
    </Form>
  );
};

type CellEditorProps<T> = Omit<EditableCellProps<T>, keyof CellProps> &
  Pick<EditableCellProps<T>, 'aria-label' | 'children'> & {
    align: Align | undefined;
  };

/**
 * Keeps a double click to the editor. React passes it on to the row, through the popover's portal
 * too, and React Aria's row acts on a double click where a single one selects.
 */
const keepDoubleClick = (event: SyntheticEvent) => event.stopPropagation();

/** The cell's value with the edit button over it, and the popover that opens over both. */
const CellEditor = <T,>({
  'aria-label': name,
  children,
  align,
  disabledReason,
  ...edit
}: CellEditorProps<T>) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const buttonId = useId();
  const valueId = useId();
  // The cell's height while the field is open, by which the popover is raised over the cell.
  const [openHeight, setOpenHeight] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const styles = editableCellStyles({ align });
  const Icon = disabledReason ? IconLock : IconPencil;
  const close = () => setOpenHeight(null);
  return (
    <>
      <div id={valueId} className={styles.value()}>
        {children}
      </div>
      <ButtonBase
        ref={buttonRef}
        id={buttonId}
        aria-label={name}
        // Its own name, then the value: the focus goes to the button, not to the cell, so the button
        // says both.
        aria-labelledby={`${buttonId} ${valueId}`}
        onDoubleClick={keepDoubleClick}
        aria-haspopup='dialog'
        aria-expanded={openHeight !== null}
        disabledReason={disabledReason}
        onPress={() => setOpenHeight(buttonRef.current?.offsetHeight ?? 0)}
        styles={({ isFocusVisible, isDisabled }) =>
          styles.button({ isFocusVisible, isDisabled })
        }
        pendingIndicator='replace'
        spinnerSize='sm'
      >
        <Icon aria-hidden className={styles.icon()} />
      </ButtonBase>
      <Popover
        triggerRef={buttonRef}
        onDoubleClick={keepDoubleClick}
        isOpen={openHeight !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isSaving) {
            close();
          }
        }}
        placement='bottom start'
        offset={-(openHeight ?? 0)}
        className={styles.popover()}
      >
        <Dialog aria-label={name} className='outline-0'>
          <EditForm
            {...edit}
            aria-label={name}
            isSaving={isSaving}
            onSavingChange={setIsSaving}
            onClose={close}
          />
        </Dialog>
      </Popover>
    </>
  );
};

/**
 * A cell of a `Row` whose value users can edit in place. Pressing the cell opens a field over it
 * with buttons to save and cancel. Escape and a press outside cancel. The application stores the
 * saved value and passes it back as `value`.
 */
export const EditableCell = <T,>({
  'aria-label': name,
  children,
  value,
  onSave,
  renderField,
  disabledReason,
  align,
  ...cell
}: EditableCellProps<T>) => (
  <Cell
    // React Aria finds a row by typing its name only where the cell's text is given.
    textValue={typeof children === 'string' ? children : undefined}
    {...cell}
    align={align}
  >
    <CellEditor
      aria-label={name}
      value={value}
      onSave={onSave}
      renderField={renderField}
      disabledReason={disabledReason}
      align={align}
    >
      {children}
    </CellEditor>
  </Cell>
);
