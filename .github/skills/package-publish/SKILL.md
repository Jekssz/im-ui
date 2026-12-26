---
name: package-publish
description: Prepare, validate, and publish the @jekssz/im-ui package to GitHub Packages.
---

# Package publish

Use this skill when preparing a release or publishing `@jekssz/im-ui`.

## Package details

- The package is published to GitHub Packages at `https://npm.pkg.github.com`.
- `package.json` is the source of the package name, version, registry, files, and public exports.
- The workspace uses Yarn 4 via Corepack. The prepack lifecycle runs yarn build.ns `yarn build`.
- The package tarball must contain `dist`, `package.json`, `README.md`, and `LICENSE`; it must not include `playground`, source files, or development files.
- Every component must have a resolvable public subpath in `package.json`. Folder-based components need explicit export mappings to their compiled JavaScript and declaration files.
- Never publish unless the user explicitly asks to publish.

## Release workflow

1. Inspect `git status`, the relevant changes, `package.json`, and the package documentation. Do not discard or overwrite unrelated work.
2. Confirm the requested release version and update `package.json` only when the user asks for a version bump or release. Keep any lockfile package version in sync if applicable. Do not invent release notes or change dependency versions without need.
3. Before publishing, validate the package and its consumer playground with:

   ```sh
   yarn typecheck
   yarn build
   yarn workspace im-ui-playground build
   yarn pack --dry-run
   ```

4. Review the dry-run output and confirm the tarball includes the expected package files and excludes the playground and development sources. Resolve validation failures before proceeding; do not report a failed check as successful.
5. For publication, verify that `NODE_AUTH_TOKEN` is configured for GitHub Packages without printing or exposing its value. Never add credentials to repository files or command arguments.
6. Run `yarn npm publish` only after the user explicitly requests publication. This uses `publishConfig.registry` and triggers the `prepack` build. Report the outcome and any errors clearly.

Do not publish automatically as a consequence of building, packing, versioning, or preparing a release. Do not create commits or tags unless the user asks.
