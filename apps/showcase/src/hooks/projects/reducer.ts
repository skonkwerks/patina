import type { ProjectsAction } from './action.js';
import type { ProjectsState } from './state.js';

/** The projects after one change. */
export const projectsReducer = (
  state: ProjectsState,
  action: ProjectsAction,
): ProjectsState => {
  switch (action.type) {
    case 'ADD':
      return [action.payload, ...state];
    case 'UPDATE':
      return state.map((project) =>
        project.id === action.payload.id
          ? { id: project.id, ...action.payload.draft }
          : project,
      );
    case 'REMOVE':
      return state.filter((project) => project.id !== action.payload.id);
    default:
      return state;
  }
};
