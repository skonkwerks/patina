import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, StrictMode, useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { Dialog, DialogModal, DialogTrigger } from '../../aria/dialog/index.js';
import { Header } from '../../header/index.js';
import { nextFrames } from '../../internal/frame.testing.js';
import { announcerCleared } from '../../internal/liveannouncer.testing.js';
import { Alert } from '../alert/index.js';
import { AlertDialog, Confirmation } from './index.js';

/** How long the story's write runs before it answers. */
const WRITE_MS = 600;

type DeleteProjectProps = {
  /** The write fails, as when the server refuses it. */
  isRefused?: boolean;
  /**
   * The first write finds the project changed since the question opened (a conflict), and the
   * notice says so in a second paragraph: confirming again goes ahead with it as it is now.
   */
  isChangedSinceOpened?: boolean;
  /** The question opens on a request kept from before, whose answer was lost: a warning, no failure. */
  isKept?: boolean;
};

/**
 * A Delete control and its confirmation. Yes starts a write that answers after a moment, succeeds
 * or is refused, and a status line under the control says what happened.
 */
const DeleteProject = ({
  isRefused = false,
  isChangedSinceOpened = false,
  isKept = false,
}: DeleteProjectProps) => {
  const [isPending, setIsPending] = useState(false);
  const [notice, setNotice] = useState<ReactNode>();
  const [hasConflicted, setHasConflicted] = useState(false);
  const [status, setStatus] = useState('Not deleted');
  const keptNotice = (
    <Alert tone='warning'>
      This deletion was requested before and its answer was lost. It is kept,
      and Yes sends it again unchanged.
    </Alert>
  );
  return (
    <div className='flex flex-col items-start gap-2'>
      <DialogTrigger
        onOpenChange={() => {
          setNotice(isKept ? keptNotice : undefined);
        }}
      >
        <Button tone='destructive'>Delete</Button>
        <AlertDialog
          title='Quarterly report'
          closeLabel='Close'
          cancelLabel='Cancel'
          actionLabel='Yes'
          tone='destructive'
          isPending={isPending}
          errorText={notice}
          onAction={(close) => {
            setIsPending(true);
            setNotice(undefined);
            setTimeout(() => {
              setIsPending(false);
              if (isRefused) {
                setNotice(
                  <Alert tone='error'>
                    The project could not be deleted: it is shared with another
                    team.
                  </Alert>,
                );
              } else if (isChangedSinceOpened && !hasConflicted) {
                setHasConflicted(true);
                setNotice(
                  <Alert tone='error'>
                    <p>The project could not be deleted: it changed.</p>
                    <p>
                      It changed since this confirmation opened. Confirm again
                      to go ahead with it as it is now.
                    </p>
                  </Alert>,
                );
              } else {
                setStatus('Deleted');
                close();
              }
            }, WRITE_MS);
          }}
        >
          Are you sure you want to delete this project?
        </AlertDialog>
      </DialogTrigger>
      <p role='status' className='text-canvas-foreground-muted text-sm'>
        {status}
      </p>
    </div>
  );
};

const meta = {
  title: 'Composites/AlertDialog',
  component: DeleteProject,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof DeleteProject>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A destructive confirmation: named by the thing, described by its question, with the focus on
 * Cancel. Escape dismisses it; Yes runs the write, during which nothing dismisses the dialog, and
 * it closes on success with the focus back on Delete.
 */
export const Destructive: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Delete' });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const dialog = await page.findByRole('alertdialog', {
      name: 'Quarterly report',
    });
    await expect(dialog).toHaveAccessibleDescription(
      'Are you sure you want to delete this project?',
    );
    await waitFor(async () => {
      await expect(
        within(dialog).getByRole('button', { name: 'Cancel' }),
      ).toHaveFocus();
    });

    // Escape dismisses it, and the focus returns to Delete.
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    // React Aria gives the focus back in the frame after the dialog has gone.
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });

    // Yes, reached from Cancel with Tab, starts the write.
    await userEvent.keyboard('{Enter}');
    const again = await page.findByRole('alertdialog');
    const cancel = within(again).getByRole('button', { name: 'Cancel' });
    const yes = within(again).getByRole('button', { name: 'Yes' });
    await waitFor(async () => {
      await expect(cancel).toHaveFocus();
    });
    await userEvent.tab();
    await expect(yes).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    // While it runs, Cancel and the close control are disabled and Escape does nothing.
    await expect(cancel).toBeDisabled();
    await expect(
      within(again).getByRole('button', { name: 'Close' }),
    ).toBeDisabled();
    await expect(yes).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(again).toBeInTheDocument();

    // On success it closes, with the focus back on Delete.
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    // React Aria gives the focus back in the frame after the dialog has gone.
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('Deleted');
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * A refused write: the failure shows above the buttons, the dialog stays open with the focus on
 * Yes, and Cancel works again.
 */
export const Refused: Story = {
  args: { isRefused: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Delete' });
    await userEvent.click(trigger);
    const dialog = await page.findByRole('alertdialog');
    const yes = within(dialog).getByRole('button', { name: 'Yes' });
    await userEvent.click(yes);

    await expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'The project could not be deleted: it is shared with another team.',
    );
    await expect(dialog).toBeInTheDocument();
    await expect(yes).toHaveFocus();
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
    await expect(cancel).toBeEnabled();
    await userEvent.click(cancel);
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('Not deleted');
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * A notice of more than one paragraph: after a conflict, the failure and what the next press does.
 * The app passes its own notice as `errorText`; confirming again goes ahead.
 */
export const ChangedSinceOpened: Story = {
  args: { isChangedSinceOpened: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
    const dialog = await page.findByRole('alertdialog');
    const yes = within(dialog).getByRole('button', { name: 'Yes' });
    await userEvent.click(yes);

    const notice = await within(dialog).findByRole('alert');
    await expect(notice).toHaveTextContent(
      'The project could not be deleted: it changed.',
    );
    await expect(notice).toHaveTextContent(
      'Confirm again to go ahead with it as it is now.',
    );
    // Above the action row, so the row never moves under the pointer.
    await expect(
      notice.compareDocumentPosition(yes) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await userEvent.click(yes);
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('Deleted');
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * Not every notice is a failure: the question opens on a request kept from before, whose answer
 * was lost, with a warning that Yes sends it again unchanged.
 */
export const KeptRequest: Story = {
  args: { isKept: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
    const dialog = await page.findByRole('alertdialog');
    await expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'It is kept, and Yes sends it again unchanged.',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Yes' }));
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/** An action with a consequence: the title names the action, the body states the consequence, and the focus starts on the action. */
const StartExport = () => {
  const [status, setStatus] = useState('Not exported');
  return (
    <div className='flex flex-col items-start gap-2'>
      <DialogTrigger>
        <Button variant='solid' tone='primary'>
          Export
        </Button>
        <AlertDialog
          title='Export the workspace'
          closeLabel='Close'
          cancelLabel='Cancel'
          actionLabel='Export'
          tone='primary'
          onAction={(close) => {
            setStatus('Exported');
            close();
          }}
        >
          The file holds every key of the workspace in clear text.
        </AlertDialog>
      </DialogTrigger>
      <p role='status' className='text-canvas-foreground-muted text-sm'>
        {status}
      </p>
    </div>
  );
};

export const WithConsequence: Story = {
  render: () => <StartExport />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Export' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const dialog = await page.findByRole('alertdialog', {
      name: 'Export the workspace',
    });
    const action = within(dialog).getByRole('button', { name: 'Export' });
    await waitFor(async () => {
      await expect(action).toHaveFocus();
    });
    await userEvent.keyboard('{Enter}');
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    // React Aria gives the focus back in the frame after the dialog has gone.
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await expect(canvas.getByRole('status')).toHaveTextContent('Exported');
  },
};

type ProjectListProps = {
  /**
   * How long after the write the list is read again and the row leaves. Without it the row leaves
   * with the write's answer, in the same update that closes the dialog.
   */
  rereadMs?: number;
};

/**
 * A list of projects under the page's heading, each row with its own Delete and the confirmation
 * beside it. Yes deletes the row, and with it the Delete that opened the dialog, so the write
 * closes the dialog with `isOpenerRemoved`.
 */
const ProjectList = ({ rereadMs }: ProjectListProps) => {
  const [projects, setProjects] = useState(['Alpha', 'Beta', 'Gamma']);
  const [pending, setPending] = useState<string>();
  return (
    <div className='flex w-80 flex-col gap-3'>
      <Header title='Projects' />
      <ul className='flex flex-col gap-2'>
        {projects.map((project) => (
          <li key={project} className='flex items-center justify-between'>
            <span className='text-canvas-foreground text-sm'>{project}</span>
            <DialogTrigger>
              <Button
                size='sm'
                tone='destructive'
                aria-label={`Delete ${project}`}
              >
                Delete
              </Button>
              <AlertDialog
                title={project}
                closeLabel='Close'
                cancelLabel='Cancel'
                actionLabel='Yes'
                tone='destructive'
                isPending={pending === project}
                onAction={(close) => {
                  setPending(project);
                  setTimeout(() => {
                    setPending(undefined);
                    const removeRow = () =>
                      setProjects((all) => all.filter((p) => p !== project));
                    close({ isOpenerRemoved: true });
                    if (rereadMs === undefined) {
                      removeRow();
                    } else {
                      setTimeout(removeRow, rereadMs);
                    }
                  }, WRITE_MS);
                }}
              >
                Are you sure you want to delete this project?
              </AlertDialog>
            </DialogTrigger>
          </li>
        ))}
      </ul>
    </div>
  );
};

/**
 * A confirmed write that removes its own opener: the row, its Delete and the confirmation leave
 * together, and the focus goes to the page's heading rather than falling to the document.
 */
export const RemovesItsOpener: Story = {
  render: () => <ProjectList />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const heading = canvas.getByRole('heading', { level: 1, name: 'Projects' });
    const remove = canvas.getByRole('button', { name: 'Delete Beta' });
    await userEvent.click(remove);
    const dialog = await page.findByRole('alertdialog', { name: 'Beta' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Yes' }));

    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await expect(remove).not.toBeInTheDocument();
    await expect(canvas.queryByText('Beta')).not.toBeInTheDocument();
    await waitFor(async () => {
      await expect(heading).toHaveFocus();
    });
    await nextFrames(canvasElement.ownerDocument.defaultView ?? window);
    await expect(heading).toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * The ordinary path: the write's success closes the dialog with `isOpenerRemoved` at once, and the
 * row leaves a moment later, once the list is read again. The dialog leaves while its opener is
 * still there; the focus goes to the heading, not back to the Delete about to leave, and stays
 * there when the row goes.
 */
export const ClosesBeforeTheRowLeaves: Story = {
  render: () => <ProjectList rereadMs={400} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const heading = canvas.getByRole('heading', { level: 1, name: 'Projects' });
    const remove = canvas.getByRole('button', { name: 'Delete Beta' });
    await userEvent.click(remove);
    const dialog = await page.findByRole('alertdialog', { name: 'Beta' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Yes' }));

    // The dialog has gone and the row is still there.
    await waitFor(async () => {
      await expect(page.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await expect(remove).toBeInTheDocument();
    await nextFrames(canvasElement.ownerDocument.defaultView ?? window);
    await expect(heading).toHaveFocus();

    // The list is read again and the row leaves; the focus stays on the heading.
    await waitFor(async () => {
      await expect(remove).not.toBeInTheDocument();
    });
    await expect(heading).toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * A dialog that goes on in the same modal after the person confirms: the `Confirmation` piece in
 * the caller's own dialog, then the new key where the question stood. The pending state is stated
 * once, on the `DialogModal`; the action reads it.
 */
const ReplaceKey = () => {
  const [isPending, setIsPending] = useState(false);
  const [newKey, setNewKey] = useState<string>();
  return (
    <DialogTrigger onOpenChange={() => setNewKey(undefined)}>
      <Button tone='destructive'>Replace key</Button>
      <DialogModal isDismissDisabled={isPending}>
        <Dialog title='Deploy key' closeLabel='Close'>
          {newKey === undefined ? (
            <Confirmation
              cancelLabel='Cancel'
              actionLabel='Yes'
              tone='destructive'
              onAction={() => {
                setIsPending(true);
                setTimeout(() => {
                  setIsPending(false);
                  setNewKey('dk_live_7Hq2Xa9');
                }, WRITE_MS);
              }}
            >
              Are you sure you want to replace this key?
            </Confirmation>
          ) : (
            <>
              <p className='text-overlay-foreground text-sm'>
                The new key: <code>{newKey}</code>
              </p>
              <div className='flex justify-end'>
                <Button variant='solid' tone='primary' slot='close'>
                  Done
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  );
};

export const GoesOnAfterConfirming: Story = {
  render: () => <ReplaceKey />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Replace key' }));
    const dialog = await page.findByRole('dialog', { name: 'Deploy key' });
    const yes = within(dialog).getByRole('button', { name: 'Yes' });
    await userEvent.click(yes);

    // While the write runs, the action shows it from the modal's one fact, and Cancel is held.
    await expect(yes).toHaveAttribute('data-pending', 'true');
    await expect(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    ).toBeDisabled();

    // The dialog goes on with the new key where the question stood.
    await expect(
      await within(dialog).findByText('dk_live_7Hq2Xa9'),
    ).toBeVisible();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
    await waitFor(async () => {
      await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await announcerCleared(canvasElement.ownerDocument);
  },
};

type PhotoViewerProps = {
  /** What confirming does, and the words of the control that asks and of the action. */
  tone: 'destructive' | 'primary';
  askLabel: string;
  actionLabel: string;
  /** The question. */
  question: string;
  /** The write fails, as when the server refuses it. */
  isRefused?: boolean;
  /**
   * Where the control that asks stands: in the toolbar above the question; in the details, which
   * the question replaces; or below them, gone once the photo is deleted.
   */
  askedFrom?: 'toolbar' | 'details' | 'below';
  /** The details stay mounted, hidden, while the question stands in their place. */
  keepsTheDetails?: boolean;
};

/**
 * A dialog that goes on, as a viewer does: a photo's details, a control that asks in place of them,
 * a note whose save holds the dialog open, a write of the dialog's own and not the question's, and
 * a Next photo that moves on, dropping the question.
 */
const PhotoViewer = ({
  tone,
  askLabel,
  actionLabel,
  question,
  isRefused = false,
  askedFrom = 'toolbar',
  keepsTheDetails = false,
}: PhotoViewerProps) => {
  const [isAsking, setIsAsking] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<ReactNode>();
  const [status, setStatus] = useState('Kept');
  const asker = (
    <Button
      tone={tone}
      onPress={() => {
        setNotice(undefined);
        setIsAsking(true);
      }}
    >
      {askLabel}
    </Button>
  );
  return (
    <DialogTrigger>
      <Button>Open the photo</Button>
      <DialogModal isDismissDisabled={isSaving || isPending}>
        <Dialog title='Harbor at dawn' closeLabel='Close'>
          <div className='flex gap-2'>
            {askedFrom === 'toolbar' ? asker : null}
            <Button
              onPress={() => {
                setIsSaving(true);
                setTimeout(() => setIsSaving(false), WRITE_MS);
              }}
            >
              Save a note
            </Button>
            <Button onPress={() => setIsAsking(false)}>Next photo</Button>
          </div>
          {isAsking && (
            <Confirmation
              cancelLabel='Cancel'
              actionLabel={actionLabel}
              tone={tone}
              isPending={isPending}
              errorText={notice}
              onCancel={() => setIsAsking(false)}
              onAction={() => {
                setIsPending(true);
                setNotice(undefined);
                setTimeout(() => {
                  setIsPending(false);
                  if (isRefused) {
                    setNotice(
                      <Alert tone='error'>
                        The photo Harbor at dawn could not be archived: the
                        archive is full.
                      </Alert>,
                    );
                  } else {
                    setStatus('Deleted');
                    setIsAsking(false);
                  }
                }, WRITE_MS);
              }}
            >
              {question}
            </Confirmation>
          )}
          {(!isAsking || keepsTheDetails) && (
            <div
              className={
                isAsking ? 'hidden' : 'flex flex-col items-start gap-2'
              }
            >
              <p className='text-overlay-foreground text-sm'>
                {`Taken on 3 March. ${status}.`}
              </p>
              {askedFrom === 'details' ? asker : null}
            </div>
          )}
          {askedFrom === 'below' && status !== 'Deleted' ? asker : null}
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  );
};

/** Opens the story's photo, and gives its dialog. */
const openThePhoto = async (
  canvasElement: HTMLElement,
  click: (element: Element) => Promise<void>,
) => {
  await click(
    within(canvasElement).getByRole('button', { name: 'Open the photo' }),
  );
  return within(canvasElement.ownerDocument.body).findByRole('dialog', {
    name: 'Harbor at dawn',
  });
};

/** Closes the story's photo, and waits for the announcer, so the next story starts clean. */
const closeThePhoto = async (
  dialog: HTMLElement,
  canvasElement: HTMLElement,
  click: (element: Element) => Promise<void>,
) => {
  await click(within(dialog).getByRole('button', { name: 'Close' }));
  await waitFor(async () => {
    await expect(
      within(canvasElement.ownerDocument.body).queryByRole('dialog'),
    ).not.toBeInTheDocument();
  });
  await announcerCleared(canvasElement.ownerDocument);
};

/**
 * A confirmation a dialog needs, asked in place of its content rather than in a modal over it: a
 * group named by its question, with the focus on Cancel, in the dialog's own Tab order. Escape and
 * Cancel answer the question and leave the dialog open, with the focus back on the control that
 * asked; a question the page drops while the focus is elsewhere leaves it there. The dialog's own
 * writes are not the question's, so a note being saved neither spins its action nor holds its
 * Cancel. While the confirmed write runs, the action spins and Cancel and Escape do nothing; on
 * success the details come back, with the focus on the control that asked.
 */
export const InPlace: Story = {
  render: () => (
    <PhotoViewer
      tone='destructive'
      askLabel='Delete photo'
      actionLabel='Yes'
      question='Are you sure you want to delete the photo Harbor at dawn?'
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const name = 'Are you sure you want to delete the photo Harbor at dawn?';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    const asker = inDialog.getByRole('button', { name: 'Delete photo' });
    const inQuestion = () => within(inDialog.getByRole('group', { name }));

    // Asked: the question in place of the details, the focus on Cancel.
    await userEvent.click(asker);
    await expect(inDialog.queryByText(/^Taken on/)).not.toBeInTheDocument();
    await expect(
      inQuestion().getByRole('button', { name: 'Cancel' }),
    ).toHaveFocus();

    // Tab goes on in the dialog's order: back to Next photo, and on from Yes round to Close.
    await userEvent.tab({ shift: true });
    await expect(
      inDialog.getByRole('button', { name: 'Next photo' }),
    ).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await expect(
      inQuestion().getByRole('button', { name: 'Yes' }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(inDialog.getByRole('button', { name: 'Close' })).toHaveFocus();

    // Cancel and Escape answer the question alone: the dialog stays, and the focus goes back to
    // the asker.
    await userEvent.click(inQuestion().getByRole('button', { name: 'Cancel' }));
    await nextFrames(view);
    await expect(asker).toHaveFocus();
    await userEvent.click(asker);
    await userEvent.keyboard('{Escape}');
    await expect(
      inDialog.queryByRole('group', { name }),
    ).not.toBeInTheDocument();
    await expect(dialog).toBeInTheDocument();
    await expect(asker).toHaveFocus();

    // A question the page drops while the focus is elsewhere, as Next photo does, leaves it there.
    await userEvent.click(asker);
    const next = inDialog.getByRole('button', { name: 'Next photo' });
    await userEvent.click(next);
    await expect(
      inDialog.queryByRole('group', { name }),
    ).not.toBeInTheDocument();
    await expect(next).toHaveFocus();
    await expect(next).not.toHaveAttribute('data-focus-visible');

    // A note being saved, the dialog's own write, is not the question's.
    await userEvent.click(asker);
    await userEvent.click(
      inDialog.getByRole('button', { name: 'Save a note' }),
    );
    const action = inQuestion().getByRole('button', { name: 'Yes' });
    const cancel = inQuestion().getByRole('button', { name: 'Cancel' });
    await expect(action).not.toHaveAttribute('data-pending');
    await expect(cancel).toBeEnabled();

    // Confirmed: the action spins, and Cancel and Escape do nothing while it runs.
    await userEvent.click(action);
    await expect(action).toHaveAttribute('data-pending', 'true');
    await expect(cancel).toBeDisabled();
    // The page holds the dialog meanwhile, as for any write started from it.
    await expect(
      inDialog.getByRole('button', { name: 'Close' }),
    ).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await expect(inDialog.getByRole('group', { name })).toBeInTheDocument();
    await expect(dialog).toBeInTheDocument();

    // Done: the details come back, and the focus is on the asker again.
    await expect(
      await inDialog.findByText('Taken on 3 March. Deleted.'),
    ).toBeVisible();
    await expect(asker).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};

/**
 * In place, an action with a consequence takes the focus first, and a refused write's notice
 * stands above the action row, the question kept, so confirming again retries; Cancel answers it.
 */
export const InPlaceRefused: Story = {
  render: () => (
    <PhotoViewer
      tone='primary'
      askLabel='Archive photo'
      actionLabel='Archive'
      question='Archive the photo Harbor at dawn? It leaves the library until it is restored.'
      isRefused
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const name =
      'Archive the photo Harbor at dawn? It leaves the library until it is restored.';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    const asker = inDialog.getByRole('button', { name: 'Archive photo' });
    await userEvent.click(asker);
    const question = inDialog.getByRole('group', { name });
    const action = within(question).getByRole('button', { name: 'Archive' });
    await expect(action).toHaveFocus();

    await userEvent.click(action);
    await expect(
      await within(question).findByText(
        'The photo Harbor at dawn could not be archived: the archive is full.',
      ),
    ).toBeVisible();
    await expect(action).not.toHaveAttribute('data-pending');
    await userEvent.click(
      within(question).getByRole('button', { name: 'Cancel' }),
    );
    await expect(
      await inDialog.findByText('Taken on 3 March. Kept.'),
    ).toBeVisible();
    await expect(asker).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};

/**
 * A question that replaces the control that asked, which stood in the content it stands for, gives
 * the focus to the dialog as it goes, since what had the focus is gone; it never falls to the page.
 */
export const InPlaceOfItsAsker: Story = {
  render: () => (
    <PhotoViewer
      tone='destructive'
      askLabel='Delete photo'
      actionLabel='Yes'
      question='Are you sure you want to delete the photo Harbor at dawn?'
      askedFrom='details'
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const name = 'Are you sure you want to delete the photo Harbor at dawn?';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    await userEvent.click(
      inDialog.getByRole('button', { name: 'Delete photo' }),
    );
    const question = inDialog.getByRole('group', { name });
    await expect(
      within(question).getByRole('button', { name: 'Cancel' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(
      inDialog.queryByRole('group', { name }),
    ).not.toBeInTheDocument();
    await expect(dialog).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};

/**
 * A question whose details stay mounted and hidden, the control that asked among them, gives the
 * focus back to that control as it goes, once the details are shown again in the same commit.
 */
export const InPlaceOfHiddenDetails: Story = {
  render: () => (
    <PhotoViewer
      tone='destructive'
      askLabel='Delete photo'
      actionLabel='Yes'
      question='Are you sure you want to delete the photo Harbor at dawn?'
      askedFrom='details'
      keepsTheDetails
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const name = 'Are you sure you want to delete the photo Harbor at dawn?';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    const asker = inDialog.getByRole('button', { name: 'Delete photo' });
    await userEvent.click(asker);
    await expect(asker).not.toBeVisible();
    const question = inDialog.getByRole('group', { name });
    await userEvent.click(
      within(question).getByRole('button', { name: 'Cancel' }),
    );
    await expect(
      inDialog.queryByRole('group', { name }),
    ).not.toBeInTheDocument();
    await expect(asker).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};

/**
 * A confirmed write that removes the control that asked, standing below the question, gives the
 * focus to the dialog: it never falls to the page.
 */
export const InPlaceRemovesItsAsker: Story = {
  render: () => (
    <PhotoViewer
      tone='destructive'
      askLabel='Delete photo'
      actionLabel='Yes'
      question='Are you sure you want to delete the photo Harbor at dawn?'
      askedFrom='below'
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const name = 'Are you sure you want to delete the photo Harbor at dawn?';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    const asker = inDialog.getByRole('button', { name: 'Delete photo' });
    await userEvent.click(asker);
    await userEvent.click(
      within(inDialog.getByRole('group', { name })).getByRole('button', {
        name: 'Yes',
      }),
    );
    await expect(
      await inDialog.findByText('Taken on 3 March. Deleted.'),
    ).toBeVisible();
    await expect(asker).not.toBeInTheDocument();
    await expect(dialog).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};

/**
 * Under React's Strict Mode, which runs a component's effects twice in development, the question
 * still gives the focus back to the control that asked.
 */
export const InPlaceUnderStrictMode: Story = {
  render: () => (
    <StrictMode>
      <PhotoViewer
        tone='destructive'
        askLabel='Delete photo'
        actionLabel='Yes'
        question='Are you sure you want to delete the photo Harbor at dawn?'
      />
    </StrictMode>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const name = 'Are you sure you want to delete the photo Harbor at dawn?';
    const click = (element: Element) => userEvent.click(element);
    const dialog = await openThePhoto(canvasElement, click);
    const inDialog = within(dialog);
    const asker = inDialog.getByRole('button', { name: 'Delete photo' });
    await userEvent.click(asker);
    const question = inDialog.getByRole('group', { name });
    await expect(
      within(question).getByRole('button', { name: 'Cancel' }),
    ).toHaveFocus();
    await userEvent.click(
      within(question).getByRole('button', { name: 'Cancel' }),
    );
    await expect(
      inDialog.queryByRole('group', { name }),
    ).not.toBeInTheDocument();
    await expect(asker).toHaveFocus();
    await closeThePhoto(dialog, canvasElement, click);
  },
};
