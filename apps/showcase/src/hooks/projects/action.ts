import type { Project, ProjectDraft } from '../../lib/projects.js';

/** Every change to the tracker's projects: one added at the top, one replaced, or one removed. */
export type ProjectsAction =
  | Readonly<{ type: 'ADD'; payload: Project }>
  | Readonly<{
      type: 'UPDATE';
      payload: Readonly<{ id: string; draft: ProjectDraft }>;
    }>
  | Readonly<{ type: 'REMOVE'; payload: Readonly<{ id: string }> }>;
