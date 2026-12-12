---
description: Transform an approved OpenSpec change into an actionable, atomic TDD implementation plan.
---

# Plan Workflow (/opow-plan)

**Purpose**: Transform an approved change proposal into an actionable, atomic implementation plan.

## Steps

1. **Load OpenSpec Change Proposal**:
   - Always locate and read `.opow/changes/YYYYMMDDHHmmss-<slug>/` in the **root (base) workspace** (for standard, epic child, and Multi-Repo Hub changes alike): `proposal.md`, `design.md`, `tasks.md`, and `specs/*.spec.md`.
   - Verify that all Acceptance Criteria and Delta Requirements are complete.

2. **Enrich `tasks.md` In-Place into Atomic TDD Task Graph**:
   - Invoke `opow-writing-plans`.
   - Enrich `.opow/changes/YYYYMMDDHHmmss-<slug>/tasks.md` **in-place** in the root (base) workspace (do NOT create a separate `.opow/plans/` file).
   - Inherit explicit file links and concrete file paths from `design.md` and `tasks.md` directly into atomic implementation steps without redundant repo grepping.
   - Map every task 1:1 to specific Acceptance Criteria (`AC:`) from the Delta Specs, including target test paths, package-scoped test commands (inherited from `.opow/project.md` / `tasks.md` in monorepos) or per-repo `test_cmd` (inherited from `.opow/repos.yaml` in multi-repo hubs), and Red-Green-Refactor steps.
   - Declare `Blocked by:` dependencies on every task (`None` if immediately ready) so independent tasks form a parallelizable **frontier** during `/opow-implement`.
   - Set `plan_status: ready` in `tasks.md` YAML frontmatter.

3. **Plan TDD Test Strategy**:
   - Specify unit/integration tests for each atomic step following Red-Green-Refactor.

4. **Review & Gate**:
   - Present the plan to the user for sign-off before running `/opow-implement`.
