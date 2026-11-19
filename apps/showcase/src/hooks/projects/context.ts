import { createContext, type Dispatch } from 'react';

import type { ProjectsAction } from './action.js';
import type { ProjectsState } from './state.js';

/** The projects, for the components that read them. */
export const ProjectsContext = createContext<ProjectsState | null>(null);

/** The dispatch, apart, so a component that only changes the projects doesn't render with them. */
export const ProjectsDispatchContext =
  createContext<Dispatch<ProjectsAction> | null>(null);
