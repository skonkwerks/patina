import { type ReactNode, useReducer } from 'react';

import { ProjectsContext, ProjectsDispatchContext } from './context.js';
import { projectsReducer } from './reducer.js';
import { defaultProjectsState } from './state.js';

/**
 * Holds the sample tracker's projects for the visit, above every page, so a change made on one
 * page shows on the others. A reload starts again from the made-up projects.
 */
export const ProjectsProvider = ({ children }: { children: ReactNode }) => {
  const [projects, dispatch] = useReducer(
    projectsReducer,
    undefined,
    defaultProjectsState,
  );
  return (
    <ProjectsContext value={projects}>
      <ProjectsDispatchContext value={dispatch}>
        {children}
      </ProjectsDispatchContext>
    </ProjectsContext>
  );
};
