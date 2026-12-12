---
description: Fast-track bugfixes and small changes (<3 files) using isolated git worktrees, opow-systematic-debugging, TDD, and minimal delta tracking without full /spec ceremony.
---

# Fast-Track Workflow (/opow-fast)

**Purpose**: Fix bugs or apply small, well-scoped changes (< 3 source files, no architectural or breaking API changes) inside an isolated Git worktree using `opow-systematic-debugging`, strict TDD, and minimal delta tracking without full `/opow-spec` ceremony, preserving the worktree and any delta spec for user review before `/opow-archive`.

## Scope & Escalation Guard

- **Eligible**: Bugfixes, hotfixes, or small enhancements touching **< 3 source files** with no schema, public API contract, or architectural changes.
- **Escalate**: If diagnosis reveals **>= 3 source files**, breaking/API contract changes, or architectural impact, **STOP and escalate to `/opow-spec`**.

## Steps

1. **Diagnose & Ground (`opow-systematic-debugging`)**:
   - Invoke `opow-systematic-debugging` to reproduce the issue and isolate the root cause.
   - If a matching domain spec exists under `.opow/specs/` (flat `<domain>/spec.md`, nested monorepo `<package>/<domain>/spec.md`, or multi-repo `<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, and `_shared/<contract>/spec.md` from `.opow/repos.yaml`), read only its `Key Files / Code Map` and relevant requirement section to confirm expected behavior.
   - Confirm the fix touches < 3 source files; otherwise escalate to `/opow-spec`.

2. **MANDATORY HARD-GATE: Isolated Workspace (Git Worktree)**:
   - Generate a timestamped change ID: `YYYYMMDDHHmmss-fast-<slug>`.
   - Invoke `opow-using-git-worktrees` with automatic enforcement (**DO NOT** ask for consent).
   - **Single-Repo / Monorepo**: If not already inside an isolated worktree (`GIT_DIR == GIT_COMMON`):
     1. Verify `.worktrees` is ignored: `git check-ignore -q .worktrees/ || (echo ".worktrees/" >> .gitignore && git commit -am "chore: ignore .worktrees")`
     2. Create worktree: `git worktree add .worktrees/YYYYMMDDHHmmss-fast-<slug> -b feat/YYYYMMDDHHmmss-fast-<slug>`
   - **Multi-Repo Hub** (when `.opow/repos.yaml` exists):
     - For each affected repo, create centralized worktree via `git -C <repo-path> worktree add <hub>/.worktrees/<repo-name>/YYYYMMDDHHmmss-fast-<slug> -b feat/YYYYMMDDHHmmss-fast-<slug>`.
   - **CRITICAL CONSTRAINT**: ALL source code edits and test executions MUST target `.worktrees/YYYYMMDDHHmmss-fast-<slug>/` (or `.worktrees/<repo-name>/YYYYMMDDHHmmss-fast-<slug>/`). NEVER edit source files in the root workspace.

3. **Minimal Delta Tracking (No `proposal.md` / `design.md`)**:
   - Do **NOT** scaffold `proposal.md` or `design.md`.
   - If observable behavior or a contract scenario changes, create only a minimal delta spec in the root workspace at `.opow/changes/YYYYMMDDHHmmss-fast-<slug>/specs/<domain>.spec.md` (`ADDED` / `MODIFIED` scenario only, targeting `.opow/specs/<domain>/spec.md`, `<package>/<domain>/spec.md`, `<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, or `_shared/<contract>/spec.md`).
   - For internal bugfixes with no spec change, skip `.opow/changes/` entirely.
   - **DO NOT** merge the delta spec into `.opow/specs/` or delete `.opow/changes/YYYYMMDDHHmmss-fast-<slug>/` during `/opow-fast` — leave it for `/opow-archive`.

4. **TDD Implementation (`opow-test-driven-development`)**:
   - Invoke `opow-test-driven-development` inside `.worktrees/YYYYMMDDHHmmss-fast-<slug>/`:
     - **Red**: Write a failing regression test reproducing the bug or new behavior.
     - **Green**: Implement the minimal fix to make the test pass.
     - **Refactor**: Clean up while keeping all tests green.

5. **Verify & Handoff to `/opow-archive` (`opow-verification-before-completion`)**:
   - Invoke `opow-verification-before-completion` and run the relevant/affected-package (or per-repo `test_cmd` from `.opow/repos.yaml`, or full) automated test suite inside `.worktrees/YYYYMMDDHHmmss-fast-<slug>/` (100% pass).
   - Commit inside the worktree with `[<timestamp>] fix: <description>` (or `[<timestamp>] <type>: <description>`).
   - **OpenSpec Lifecycle Guard**: **DO NOT** merge `feat/YYYYMMDDHHmmss-fast-<slug>` into `main` / `<default_branch>`, **DO NOT** delete `.worktrees/YYYYMMDDHHmmss-fast-<slug>`, and **DO NOT** update `.opow/specs/`.
   - Report summary, test results, and worktree path (`.worktrees/YYYYMMDDHHmmss-fast-<slug>`), handing off to `/opow-archive` after user review/UAT.
