# Patina's recipes. Names match the owner's other projects for like operations (setup, ci-local).

# The machine's one clone of the shared guidelines, which `setup` links into the checkout.
guidelines_dir := env('GUIDELINES_DIR', home_directory() / 'code' / 'guidelines')

# Links the shared guidelines into .documents/guidelines/general. The clone must already exist:
# patina is public and does not record the guidelines repository's address.
setup:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ ! -f "{{guidelines_dir}}/core/conduct.md" ]; then
      echo "No guidelines clone at {{guidelines_dir}}: clone the guidelines repository there, or set GUIDELINES_DIR." >&2
      exit 1
    fi
    if [ -e .documents/guidelines/general ] && [ ! -L .documents/guidelines/general ]; then
      echo ".documents/guidelines/general is a real folder, not the link; move it aside first." >&2
      exit 1
    fi
    mkdir -p .documents/guidelines
    ln -sfn "{{guidelines_dir}}" .documents/guidelines/general
    # The story tests run every story in headless Chromium; Playwright keeps the browser in its own cache.
    pnpm install
    pnpm --filter @skonkwerks/storybook exec playwright install chromium

# Fails when the shared guidelines are missing, so no session runs without the non-negotiable rules.
check-guidelines:
    @test -f .documents/guidelines/general/core/conduct.md || { echo ".documents/guidelines/general is missing or broken: run just setup." >&2; exit 1; }

# The automated half of the full validation pass before every commit (auto-sde is the other), and the gate before a push: type check, both lint passes, format check, every test (the unit specs, and every story in Chromium with its axe check, once in the light theme and once in the dark, but a story that draws both modes itself, tagged `both-modes`, in the light run alone), the showcase's production build, and the packaging check (the build, packed and installed into a throwaway app).
ci-local: check-guidelines
    pnpm check
    pnpm lint
    pnpm lint:es
    pnpm format:check
    pnpm test
    pnpm build:showcase
    pnpm check:package

# Turns the changesets waiting in .changeset/ into the package's next version, after the full check, on a branch made from main (main moves only by a commit): `changeset version` raises the version in packages/patina/package.json and writes the changelog's entries, which are reviewed and committed there and brought onto main; `just publish` then publishes it.
version: on-release-branch ci-local
    pnpm changeset version

# Publishes the package's version to npm when npm does not have it yet, after the full check, tags the commit `@skonkwerks/patina@<version>`, and sends the tag to GitHub: on main with everything committed and pushed, logged in to npm (`npm login`, and a one-time code when the account has one). npm shows the version some minutes after it takes it. Run again, it publishes nothing twice and sends a tag that did not go.
publish: on-clean-main can-push-to-github ci-local && send-release-tag
    pnpm changeset publish

# Runs `git push origin` with what it is given. It signs in with SKONKWERKS_GITHUB_TOKEN when that is set, given to git for this one push and kept nowhere, and with git's own saved login otherwise. It never asks for a password, which GitHub does not take.
[private]
push-to-github +args:
    #!/usr/bin/env bash
    set -euo pipefail
    export GIT_TERMINAL_PROMPT=0
    if [ -n "${SKONKWERKS_GITHUB_TOKEN:-}" ]; then
      auth=$(printf 'x-access-token:%s' "$SKONKWERKS_GITHUB_TOKEN" | base64 | tr -d '\n')
      export GIT_CONFIG_COUNT=2
      export GIT_CONFIG_KEY_0=credential.helper GIT_CONFIG_VALUE_0=
      export GIT_CONFIG_KEY_1=http.https://github.com/.extraheader GIT_CONFIG_VALUE_1="AUTHORIZATION: basic $auth"
    fi
    git push origin {{args}}

# Fails when this terminal cannot push to GitHub, before `publish` uploads anything: a rehearsal of a push, which sends nothing.
[private]
can-push-to-github:
    #!/usr/bin/env bash
    set -euo pipefail
    if ! just push-to-github --dry-run --quiet HEAD:refs/heads/main; then
      if [ -n "${SKONKWERKS_GITHUB_TOKEN:-}" ]; then
        echo "GitHub did not take SKONKWERKS_GITHUB_TOKEN: it may have expired, or may not be allowed to push here." >&2
      else
        echo "SKONKWERKS_GITHUB_TOKEN is not set in this terminal. If your shell's profile sets it, open a new terminal." >&2
      fi
      echo "Nothing was published." >&2
      exit 1
    fi

# Sends the tag of the package's version, which `publish` made, to GitHub, and says how to when it cannot.
[private]
send-release-tag:
    #!/usr/bin/env bash
    set -euo pipefail
    tag="@skonkwerks/patina@$(node -p 'require("./packages/patina/package.json").version')"
    if ! just push-to-github "refs/tags/$tag"; then
      echo "The version is published, but its tag is not on GitHub. Set SKONKWERKS_GITHUB_TOKEN to a token that can push here, then run: just send-release-tag" >&2
      exit 1
    fi

# Fails unless the checkout is a branch other than main that holds all of main, with everything committed, before `version` runs the full check.
[private]
on-release-branch:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || ! git merge-base --is-ancestor main HEAD || [ -n "$(git status --porcelain)" ]; then
      echo "Version on a branch made from main, with everything committed: main moves only by a commit." >&2
      exit 1
    fi

# Fails unless the checkout is on main with everything committed and GitHub's main at the same commit: a release is published from main alone, and this runs before the full check.
[private]
on-clean-main:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ "$(git rev-parse --abbrev-ref HEAD)" != main ] || [ -n "$(git status --porcelain)" ]; then
      echo "Publish from main with everything committed." >&2
      exit 1
    fi
    pushed=$(GIT_TERMINAL_PROMPT=0 git ls-remote origin refs/heads/main | cut -f1)
    if [ "$pushed" != "$(git rev-parse HEAD)" ]; then
      echo "GitHub's main is not at this commit: push main (or pull it) first, then publish." >&2
      exit 1
    fi
