---
description: Execute the implementation plan using strict TDD and Subagents, then verify 100% of Delta Acceptance Criteria and automated tests before archiving.
---

# Implement Workflow (/opow-implement)

**Purpose**: Execute the implementation plan using isolated Git Worktrees, strict Test-Driven Development (TDD), and Subagents, and validate 100% of Delta Acceptance Criteria and automated test coverage before handoff to `/opow-archive`.

## Steps

1. **MANDATORY HARD-GATE: Isolated Workspace (Git Worktree)**:
   - Invoke `opow-using-git-worktrees` with automatic enforcement.
   - **DO NOT ASK FOR CONSENT**: Worktree isolation is mandatory for all implementation tasks.
   - Check if currently running inside the isolated worktree:
     ```bash
     GIT_DIR=$(cd "$(git rev-parse --git-dir 2>/dev/null)" && pwd -P)
     GIT_COMMON=$(cd "$(git rev-parse --git-common-dir 2>/dev/null)" && pwd -P)
     ```
   - **Single-Repo / Monorepo**: If not isolated (`GIT_DIR == GIT_COMMON`), immediately create and switch:
     1. Verify `.worktrees` is ignored: `git check-ignore -q .worktrees/ || (echo ".worktrees/" >> .gitignore && git commit -am "chore: ignore .worktrees")`
     2. **Epic Child Worktree**: If `proposal.md` declares `epic: <epic-slug>`, first ensure `.worktrees/epic-<epic-slug>` exists on branch `epic/<epic-slug>` (`git worktree add .worktrees/epic-<epic-slug> -b epic/<epic-slug>` from `main` if missing), then create the child worktree branched from `epic/<epic-slug>`: `git worktree add .worktrees/<change-name> -b feat/<change-id> epic/<epic-slug>` (where `<change-id>` is `<change-name>`). Note that `.opow/epics/` and `.opow/changes/` stay in the root (base) workspace as uncommitted working artifacts (do NOT commit them to `epic/<epic-slug>` or `feat/<change-id>`).
     3. **Standard Worktree**: Otherwise, create worktree: `git worktree add .worktrees/<change-name> -b feat/<change-name>`
   - **Multi-Repo Hub** (when `.opow/repos.yaml` exists):
     1. For each repo in `Affected Repos` (`design.md`): if `proposal.md` declares `epic: <epic-slug>`, ensure `<hub>/.worktrees/<repo-name>/epic-<epic-slug>` exists on `epic/<epic-slug>` and branch `feat/<change-id>` from `epic/<epic-slug>`; otherwise create centralized worktree via `git -C <repo-path> worktree add <hub>/.worktrees/<repo-name>/<change-id> -b feat/<change-id>` (never modifying child repo `.gitignore`).
     2. Run each affected repo's `setup_cmd` (if needed) and baseline `test_cmd` inside `.worktrees/<repo-name>/<change-id>/` in `depends_on` order.
   - **CRITICAL CONSTRAINT**: ALL source code edits, tool calls, and test executions MUST target `.worktrees/<change-name>/` (or `.worktrees/<repo-name>/<change-id>/` in multi-repo hubs). NEVER touch source code in the root workspace during implementation (only OpenSpec tracking updates to root `.opow/changes/<change-id>/tasks.md` and `.opow/epics/<epic-slug>.md` touch base `.opow/`).
   - Run baseline tests inside the worktree to verify clean state before proceeding (in monorepos, run the affected-package scoped test command from `tasks.md` / `.opow/project.md`, falling back to the full suite for single-package repos).

2. **Pick Next Frontier Tasks (Task Graph)**:
   - Read `.opow/changes/<change-name>/tasks.md` and select from the **frontier**: all unchecked `- [ ]` tasks whose `Blocked by` dependencies are all checked `[x]` (or `None`).

3. **TDD Cycle (Red - Green - Refactor)**:
   - Invoke `opow-test-driven-development` inside the isolated worktree.
   - **Red**: Author unit / integration test verifying the Delta Acceptance Criteria. Confirm test fails.
   - **Green**: Write minimal code to make the test pass.
   - **Refactor**: Clean up the code while keeping all tests green.
   - **Commit**: Commit changes using the spec timestamp prefix: `git commit -m "[<timestamp>] <type>: <message>"` (e.g. `[20260902171500] feat: handle restart focus`).

4. **Bounded Subagent Delegation (Optional — Lazy-Load)**:
   - **Lazy-load only**: Load `opow-subagent-driven-development` **only when** dispatching 2+ independent tasks across the ready **frontier** in parallel; execute single or sequential tasks directly (do NOT load it upfront).
   - **Context Pointers Handoff**: Keep subagent prompts sparse using **context pointers** (paths rather than duplicated prose):
     1. Exact target file path(s) to modify or create.
     2. Exact test file path(s) and specific test command.
     3. Pointer to the `tasks.md` item ID and `.opow/changes/<change-name>/specs/*.spec.md` scenario(s).
   - **Bounded Scope**: Operate strictly within the provided target files and test files; forbid unconstrained repo searching or grepping across the workspace.
   - Ensure commit messages adhere to the `[<timestamp>]` prefix.

5. **Task Completion**:
   - Check off `- [x]` in `.opow/changes/<change-name>/tasks.md` and repeat until all tasks are complete.

6. **Final Verification Gate (`opow-verification-before-completion`)**:
   - **Run Automated Test Suite**:
     - Single-repo / Monorepo: Inside `.worktrees/<change-name>/`, execute the affected-package (+ dependents if configured via `Affected Test` in `.opow/project.md`) test suite in monorepos, or the full project test suite (e.g. `npm test` or `pytest`) for single-package repos, and ensure a 100% pass rate.
     - Multi-Repo Hub: In `depends_on` order, run each affected repo's `test_cmd` (plus `lint_cmd`/`build_cmd` if configured in `.opow/repos.yaml`) inside `.worktrees/<repo-name>/<change-id>/` and ensure 100% pass rate.
   - **Step-by-step Delta Acceptance Criteria Check**:
     - Invoke `opow-verification-before-completion`.
     - Open `.opow/changes/<change-name>/specs/*.spec.md`.
     - Walk through every single scenario (*Given - When - Then*) in the `ADDED` and `MODIFIED` sections.
   - **Two-Axis Parallel Code Review (Fresh Context)**:
     - Compute `git diff epic/<epic-slug>...HEAD` for epic child changes (`proposal.md` has `epic: <epic-slug>`) or `git diff main...HEAD` for standard changes (plus untracked files via `git ls-files --others --exclude-standard`) inside `.worktrees/<change-name>/` (or per affected repo via `git -C .worktrees/<repo-name>/<change-id> diff <epic-or-default-branch>...HEAD` in multi-repo hubs, using `<default_branch>` for standard changes).
     - Spawn **2 parallel subagents with fresh context windows** so neither pollutes the other or inherits implementer bias:
       1. **Spec Reviewer**: Compare the diff against `.opow/changes/<change-name>/specs/*.spec.md`. Report missing/partial requirements, scope creep (unrequested behavior), and misimplemented behavior, quoting spec lines.
       2. **Standards Reviewer**: Compare the diff against repo standards (`AGENTS.md`, `CODING_STANDARDS.md`, `.opow/project.md` if present, package-local `<package>/AGENTS.md` and `<package>/CODING_STANDARDS.md` in monorepos, and repo-local `<repo>/AGENTS.md` / `<repo>/CODING_STANDARDS.md` + `stack` conventions from `.opow/repos.yaml` in multi-repo hubs) plus the **Fowler smell baseline** (Mysterious Name, Duplicated Code, Feature Envy, Data Clumps, Primitive Obsession, Repeated Switches, Shotgun Surgery, Divergent Change, Speculative Generality, Message Chains, Middle Man, Refused Bequest). Repo standards override the baseline; smells are judgement calls; skip what tooling already enforces.
     - Present `## Spec` and `## Standards` reports separately without merging or reranking. Resolve confirmed findings and re-run the affected-package (or full) test suite before handoff.
   - **Verify Living Spec Ready**: Confirm all delta requirements are implemented and ready to merge into `.opow/specs/`.

7. **Handoff to Archive or Epic Child Auto-Archive (DO NOT CLOSE MAIN/EPIC WORKTREE)**:
   - **Epic Child Auto-Archive**: When `proposal.md` declares `epic: <epic-slug>`, after Step 6 passes (for both `/opow-go` and standalone `/opow-implement`), automatically archive the child change into `epic/<epic-slug>` inside `.worktrees/epic-<epic-slug>/` (or `.worktrees/<repo-name>/epic-<epic-slug>/` in multi-repo hubs):
     1. Merge `feat/<change-id>` into `epic/<epic-slug>` inside `.worktrees/epic-<epic-slug>/` and run affected-package / full verification tests (halt immediately on merge conflict or test failure without deleting `.worktrees/<change-name>`).
     2. Merge delta specs from root `.opow/changes/<change-id>/specs/` into `.worktrees/epic-<epic-slug>/.opow/specs/` (syncing `Key Files / Code Map` from `design.md`), update `README.md`/docs if needed, and commit on `epic/<epic-slug>`.
     3. Delete root `.opow/changes/<change-id>/`, tick `[x]` for this child in root `.opow/epics/<epic-slug>.md`, and clean up the child worktree/branch (`git worktree remove .worktrees/<change-name>` and `git branch -d feat/<change-id>`).
     4. **CRITICAL**: Preserve `.worktrees/epic-<epic-slug>` and branch `epic/<epic-slug>` intact, and **NEVER** merge `epic/<epic-slug>` into `main`. If all epic items are now `[x]`, report `.worktrees/epic-<epic-slug>` ready for user UAT and final `/opow-archive`.
   - **Standard Change Handoff**: Otherwise (non-epic), DO NOT merge branches, delete, or clean up `.worktrees/<change-name>`. Keep the worktree intact for user review/UAT and inform the user that implementation and verification are complete and ready for `/opow-archive`.

