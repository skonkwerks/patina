import { IconTrash } from '@tabler/icons-react';
import { useState } from 'react';

import {
  AlertDialog,
  DialogTrigger,
  IconButton,
  showToast,
} from '@skonkwerks/patina';

import { useProjectsDispatch } from '../../../hooks/projects/hook.js';
import type { Project } from '../../../lib/projects.js';

/** How long the pretend deletion takes, so its pending state shows. */
const DELETE_MS = 600;

/**
 * A row's Delete: an icon button that asks first, in an alert dialog named for the project. The
 * deletion removes the row, and the button with it, so the dialog closes saying so, and the focus
 * goes to the page's heading.
 */
const C = ({ project }: { project: Project }) => {
  const dispatch = useProjectsDispatch();
  const [isPending, setIsPending] = useState(false);
  return (
    <DialogTrigger>
      <IconButton aria-label={`Delete ${project.name}`} tone='destructive'>
        <IconTrash aria-hidden className='size-4' />
      </IconButton>
      <AlertDialog
        title={project.name}
        closeLabel='Close'
        cancelLabel='Cancel'
        actionLabel='Yes'
        tone='destructive'
        isPending={isPending}
        onAction={(close) => {
          setIsPending(true);
          window.setTimeout(() => {
            close({ isOpenerRemoved: true });
            dispatch({ type: 'REMOVE', payload: { id: project.id } });
            showToast({ title: `${project.name} deleted`, tone: 'success' });
          }, DELETE_MS);
        }}
      >
        Are you sure you want to delete this project?
      </AlertDialog>
    </DialogTrigger>
  );
};
C.displayName = 'DeleteProject';

export default C;
