# Changesets

A changeset is a note that a change goes into the next release of `@skonkwerks/patina`: how far it moves the version (`patch`, `minor` or `major`) and one line for the changelog. `pnpm changeset` writes one here, as a small Markdown file. A release (`just version`) turns the notes waiting here into the next version and the entries of `packages/patina/CHANGELOG.md`, and removes them.

Its line is public: it goes into the changelog in the repository and in the published package. It says what changed for an app that uses Patina, in the naming spec's words.

[CONTRIBUTING.md](../CONTRIBUTING.md#releasing) says when to write one and how a release goes.
