---
description: Merge verified delta specs into living specs (.opow/specs/) and clean up completed change artifacts.
---

# Archive Workflow (/opow-archive)

**Purpose**: Finalize a completed change by updating the system's Living Specs, merging isolated worktree code into main, cleaning up the worktree, and removing completed change artifacts.

## Prerequisites

- `/opow-implement` or `/opow-fast` workflow (including its `opow-verification-before-completion` gate) has completed with **100% test pass rate** and all Delta Acceptance Criteria verified (if applicable).

## Steps

1. **Locate Change Artifacts**:
   - Open `.opow/changes/YYYYMMDDHHmmss-<slug>/` (or `YYYYMMDDHHmmss-fast-<slug>` for `/opow-fast`).
   - Read delta specs in `.opow/changes/YYYYMMDDHHmmss-<slug>/specs/` if present.
   - Read `design.md` (specifically `## 3. Affected Files & Context Manifest`) if present to collect finalized source and test file paths. (`/opow-fast` changes skip `proposal.md` and `design.md`, and internal bugfixes may have no `.opow/changes/<change-id>/` folder at all — in that case, locate `.worktrees/<change-id>` and branch `feat/<change-id>` directly.)

2. **Merge into Living Specs (`.opow/specs/`)**:
   - If delta specs exist in `.opow/changes/<change-id>/specs/`, for each modified domain, update or create `.opow/specs/<domain>/spec.md` (monorepo: `.opow/specs/<package>/<domain>/spec.md`; multi-repo hub: `.opow/specs/<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, or `.opow/specs/_shared/<contract>/spec.md`):
     - Apply `ADDED` requirements to the living spec.
     - Update `MODIFIED` requirements in the living spec.
     - Deprecate or remove `REMOVED` requirements from the living spec.
     - Sync `Key Files / Code Map` from `design.md`'s `Affected Files & Context Manifest` when `design.md` exists (or from modified/added files in `git diff` for `/opow-fast` changes) so future `/opow-spec` runs avoid broad repo searches.
     - Keep the living spec lean and focused on current active behavior (remove superseded rules; detailed history stays in git history).

3. **Update User Documentation & README**:
   - Check if the change introduces new user-facing features, CLI commands, parameters, or behaviors.
   - Ensure `README.md` and user guides are fully updated and consistent with the new implementation.

4. **Merge Code & Clean up Worktree**:
   - **Single-Repo / Monorepo**: Switch to the main branch on the primary workspace and merge `feat/<change-id>`:
     ```bash
     git checkout main
     git merge feat/<change-id>
     ```
     Verify affected-package tests (from `tasks.md` / `.opow/project.md` `Affected Test`, falling back to full test suite for single-package repos) pass on `main`, then remove the worktree and branch:
     ```bash
     git worktree remove .worktrees/<change-id>
     git branch -d feat/<change-id>
     ```
   - **Multi-Repo Hub** (when `.opow/repos.yaml` exists):
     1. In `depends_on` order, for each affected repo: checkout its `default_branch` via `git -C <repo-path> checkout <default_branch>`, merge `feat/<change-id>`, and run its `test_cmd`.
     2. **Halt immediately** on any merge conflict or `test_cmd` failure, preserving remaining `.worktrees/<repo-name>/<change-id>/` directories for resolution.
     3. Once all affected repos pass, remove each centralized worktree and branch:
        ```bash
        git -C <repo-path> worktree remove <hub>/.worktrees/<repo-name>/<change-id>
        git -C <repo-path> branch -d feat/<change-id>
        ```

5. **Clean Up Change Folder**:
   - If `.opow/changes/YYYYMMDDHHmmss-<slug>/` exists, delete the completed folder (full history remains in git history via the `[<timestamp>]` commit prefix).

6. **Sign-off**:
   - If `proposal.md` specifies `epic: <epic-slug>` (or an active `.opow/epics/*.md` has a matching item), mark it `[x]` in `.opow/epics/<epic-slug>.md`:
     - If unchecked `[ ]` items remain, suggest the next `/opow-spec <next-slug>`.
     - If all items are now `[x]`, delete `.opow/epics/<epic-slug>.md` (and remove `.opow/epics/` if empty) so `.opow/epics/` only holds active epics (history remains in git and Living Specs).
   - If `.opow/project.md` exists and this change altered Tech Stack, Architecture Boundaries, or Build/Test/Lint commands, update `.opow/project.md` (keep strictly `< 80 lines`).
   - Inform the user that the change has been successfully integrated into the system's Living Specs and main branch.

## Epic Archive Mode (Completed Epic Worktree)
When archiving a completed epic (`.worktrees/epic-<epic-slug>` where all items in `.opow/epics/<epic-slug>.md` are `[x]`, or when invoked with `<epic-slug>`):
1. **Merge Epic Branch into `main` / `<default_branch>`**:
   - **Single-Repo / Monorepo**: Switch to `main` on the primary workspace, run `git merge epic/<epic-slug>`, and verify affected-package / full test suite passes on `main`.
   - **Multi-Repo Hub** (`.opow/repos.yaml`): In `depends_on` order, checkout `<default_branch>` via `git -C <repo-path> checkout <default_branch>`, merge `epic/<epic-slug>`, and run `test_cmd` (halt immediately on conflict or test failure).
2. **Clean Up Epic Worktree, Branch & Epic File**:
   - Remove epic worktree and branch (`git worktree remove .worktrees/epic-<epic-slug>` and `git branch -d epic/<epic-slug>`, or `git -C <repo-path> worktree remove <hub>/.worktrees/<repo-name>/epic-<epic-slug>` + `git -C <repo-path> branch -d epic/<epic-slug>`).
   - Delete `.opow/epics/<epic-slug>.md` (and remove `.opow/epics/` if empty).
