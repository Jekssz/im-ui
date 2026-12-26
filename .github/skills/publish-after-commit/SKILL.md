---
name: publish-after-commit
description: Publish a new @jekssz/im-ui package version to GitHub Packages after a commit, when invoked by the user.
---

# Publish after commit

Use this skill when the user asks to publish `@jekssz/im-ui` after a commit. Skills run only when invoked; this skill does not detect commits or publish automatically.

## Workflow

1. Inspect `git status`, the latest commit, and `package.json`. Preserve unrelated work and do not amend, create, or push commits.
2. Determine the package version and compare it with the latest version published to GitHub Packages. Do not publish an already-published version.
3. If the current commit already contains a new, unpublished package version, use it. Otherwise increment the package patch version by one in `package.json`. Preserve a version explicitly requested by the user. Do not silently change the major or minor version.
4. Do not run tests or additional checks unless the user explicitly requests them. `yarn npm publish` invokes the package's `prepack` build automatically.
5. Confirm `NODE_AUTH_TOKEN` is configured for GitHub Packages without displaying its value. Never store credentials in repository files or expose them in command arguments.
6. Run `yarn npm publish` to publish to the registry configured in `publishConfig`. Only run this command when the user invoked this skill to publish.
7. Report the published version and any package version change left in the working tree. Surface errors; do not claim success if publication failed.

The package tarball is configured to include `dist`, `package.json`, `README.md`, and `LICENSE`, excluding the playground and development sources. Do not create release commits, tags, or GitHub Releases unless the user asks.
