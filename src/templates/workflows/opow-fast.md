---
description: Fast-track bugfixes and small changes (≤ 3 source files, same domain/package, excluding test files) using isolated git worktrees, on-demand skills with inline TDD/verification guardrails, and minimal delta tracking without full /opow-spec ceremony.
---

# Fast-Track Workflow (/opow-fast)

**Purpose**: Fix bugs or apply small, well-scoped enhancements (`≤ 3` source files in the same domain/package, excluding test files, with no architectural, schema, or breaking API/contract changes) inside an isolated Git worktree using inline TDD/verification guardrails, on-demand skill loading, and minimal delta tracking without full `/opow-spec` ceremony—preserving the worktree and any delta spec for user review before `/opow-archive`.

## Scope & Escalation Guard

- **Eligible**: Bugfixes, hotfixes, or small enhancements touching **≤ 3 source files** in the **same domain/package** (excluding test files), with no schema, public API/contract, or architectural changes.
- **Escalate**: If diagnosis reveals **> 3 source files**, cross-domain/cross-package coupling, breaking/API contract changes, or architectural impact, **STOP and escalate to `/opow-spec`**.

## On-Demand Skill Loading
- Core guardrails (worktree setup, Red → Green → Refactor, fresh test verification) are **inline below** — do **NOT** preload all skills upfront.
- Load `opow-systematic-debugging`, `opow-using-git-worktrees`, `opow-test-driven-development`, or `opow-verification-before-completion` **on demand** only when triggered by an unclear root cause or an edge case.

## Steps

1. **Ground & Scope Check (Bug vs Small Enhancement)**:
   - **Opt-in Project Context**: If `.opow/project.md` exists, read it once for `Build` / `Test` / `Affected Test` commands to use in Steps 4–5.
   - **Bug / regression (unclear root cause)**: Invoke `opow-systematic-debugging` on demand to reproduce the issue and isolate the root cause.
   - **Small enhancement / obvious fix**: Skip `opow-systematic-debugging`. If a matching domain spec exists under `.opow/specs/` (flat `<domain>/spec.md`, nested monorepo `<package>/<domain>/spec.md`, or multi-repo `<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, and `_shared/<contract>/spec.md` from `.opow/repos.yaml`), read only its `Key Files / Code Map` and relevant requirement section, then inspect the target files directly.
   - Confirm scope is `≤ 3` source files in the same domain/package (excluding test files) with no API/schema/architectural changes; otherwise escalate to `/opow-spec`.

2. **MANDATORY HARD-GATE: Isolated Workspace (Git Worktree)**:
   - Generate a timestamped change ID: `YYYYMMDDHHmmss-fast-<slug>`.
   - Follow the inline worktree setup below directly (invoke `opow-using-git-worktrees` on demand only if setup hits an edge case or error; **DO NOT** ask for consent):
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

4. **TDD Implementation (Inline Guardrails)**:
   - Execute strictly inside `.worktrees/YYYYMMDDHHmmss-fast-<slug>/` (invoke `opow-test-driven-development` on demand only if needing deeper TDD guidance):
     - **Red**: Write a failing regression/behavior test first and run it to observe failure.
     - **Green**: Implement the minimal fix/change to make the test pass.
     - **Refactor**: Clean up while keeping all tests green.

5. **Verify & Handoff to `/opow-archive`**:
   - Run the `Affected Test` / `Test` command from `.opow/project.md` (or per-repo `test_cmd` from `.opow/repos.yaml`, or the full automated test suite) inside `.worktrees/YYYYMMDDHHmmss-fast-<slug>/` and confirm **100% pass** from fresh command output (invoke `opow-verification-before-completion` on demand only for verification edge cases).
   - Commit inside the worktree with `[<timestamp>] fix: <description>` (or `[<timestamp>] <type>: <description>`).
   - **OpenSpec Lifecycle Guard**: **DO NOT** merge `feat/YYYYMMDDHHmmss-fast-<slug>` into `main` / `<default_branch>`, **DO NOT** delete `.worktrees/YYYYMMDDHHmmss-fast-<slug>`, and **DO NOT** update `.opow/specs/`.
   - Report summary, test results, and worktree path (`.worktrees/YYYYMMDDHHmmss-fast-<slug>`), handing off to `/opow-archive` after user review/UAT.
