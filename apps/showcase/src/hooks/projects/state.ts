import { type Project, seedProjects } from '../../lib/projects.js';

/** The tracker's projects, newest first. */
export type ProjectsState = readonly Project[];

/** The projects a visit starts with: the made-up ones. */
export const defaultProjectsState = (): ProjectsState => seedProjects;
