---
name: commit
description: Require a package version bump before staging or committing any repository changes.
---

# Commit

Use this skill whenever the user asks to stage or commit repository changes. A package version bump is a mandatory precondition for every commit, even when the changes do not touch the package.

## Workflow

1. Inspect `git status` and the latest commit. Preserve unrelated user changes and never discard existing staged work. Do not stage or commit anything during inspection.
2. Before running `git add`, `git commit`, or any other operation that stages or records the requested changes, read the committed package version from `HEAD`:

   ```sh
   git show HEAD:package.json
   ```

3. Increment the SemVer patch component by one (for example, `0.1.1` becomes `0.1.2`). Update only the `version` field in the working-tree `package.json` before staging any files. If the version is invalid or the working-tree version differs from both the `HEAD` version and the calculated next version, stop and ask the user; never proceed with staging or committing.
4. If a tracked lockfile also stores the root package version, update only that root version metadata to match. Do not regenerate dependencies or modify unrelated lockfile entries.
5. Review the version bump and intended commit contents. Do not stage secrets, `.env` files, generated output, or unrelated changes. Stage the version bump and only the intended paths after the version is updated. Do not use `git add -A` as a shortcut. If files were already staged, preserve them but do not commit until the version bump has been staged too.
6. Create the commit only when the user requested it and the version-bump precondition is satisfied. Use a concise message that describes the requested changes and include the repository's required co-author trailer. Do not amend commits, create tags, or push unless the user asks.

Never bypass the version-bump precondition to complete a staging or commit request. Do not run tests or checks unless the user explicitly requests them. Report the resulting version and commit hash, or clearly explain why staging or the commit was blocked.
