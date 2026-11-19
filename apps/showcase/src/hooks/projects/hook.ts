import { use } from 'react';

import { ProjectsContext, ProjectsDispatchContext } from './context.js';

/** The sample tracker's projects. */
export const useProjects = () => {
  const projects = use(ProjectsContext);
  if (projects === null) {
    throw new Error('useProjects is called outside ProjectsProvider');
  }
  return projects;
};

/** The dispatch that changes the sample tracker's projects. */
export const useProjectsDispatch = () => {
  const dispatch = use(ProjectsDispatchContext);
  if (dispatch === null) {
    throw new Error('useProjectsDispatch is called outside ProjectsProvider');
  }
  return dispatch;
};
