---
trigger: always_on
description: Preserve worktrees across OpenSpec lifecycle until /opow-archive and enforce commit message prefix
---
# OpenSpec Lifecycle & Commit Convention Rule

- When working on tasks governed by OpenSpec (`.opow/changes/` or workflows `/opow-spec`, `/opow-plan`, `/opow-implement`, `/opow-fast`, `/opow-archive`):
  1. The isolated worktree (`.worktrees/<change-name>` for standard and `/opow-fast` changes, or `.worktrees/epic-<epic-slug>` for epics) MUST remain intact after completing `/opow-implement` or `/opow-fast` (including its built-in verification gate) to facilitate user review and acceptance testing before `/opow-archive`.
  2. DO NOT merge into `main`, delete, or clean up the main/epic worktree upon finishing implementation tasks. (Exception: epic child changes with `epic: <epic-slug>` auto-archive into `epic/<epic-slug>` and clean up `.worktrees/<change-name>` while keeping `.worktrees/epic-<epic-slug>` intact.)
  3. Merging into `main` and deleting `.worktrees/<change-name>` / `.worktrees/epic-<epic-slug>` MUST ONLY occur during the `/opow-archive` workflow step.
  4. **Commit Prefix**: All git commit messages created during implementation MUST be prefixed with the spec timestamp in brackets: `[<timestamp>] <type>: <description>` (e.g. `[20260902171500] feat: handle restart focus`), where `<timestamp>` is the 14-digit timestamp from the change ID (`YYYYMMDDHHmmss`).
