import type { DropFailureReason } from '@skonkwerks/patina';

/** What a drop that gave no files says, by its reason: an instruction where there is one. */
export const dropFailureText: Readonly<Record<DropFailureReason, string>> = {
  'no-files': 'Drop files from your computer: this drop held none',
  'too-many': 'Drop one file at a time',
  'read-failed': 'The dropped files could not be read',
};
