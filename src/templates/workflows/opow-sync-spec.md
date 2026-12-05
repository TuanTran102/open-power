---
description: Audit codebase modifications or Git diff and synchronize changes into OpenSpec living specs or change proposals.
---

# Sync Spec Workflow (/opow-sync-spec)

**Purpose**: Detect spec drift and synchronize undocumented code changes into OpenSpec format.

## Steps

1. **Invoke Skill**:
   - Activate `opow-openspec-sync`.

2. **Audit Codebase Drift**:
   - Inspect uncommitted changes (`git diff`, `git status`) or specified commit range (or across affected repos in `.opow/repos.yaml` via `git -C <repo-path> diff`).
   - Cross-reference against current Living Specs in `.opow/specs/`.

3. **Select Sync Mode**:
   - **Mode A (Change Proposal)**: Scaffold `.opow/changes/sync-<feature>/` with `proposal.md`, `design.md`, `tasks.md`, and delta `specs/`.
   - **Mode B (Direct Sync)**: Directly update the corresponding `.opow/specs/<domain>/spec.md` (monorepo: `.opow/specs/<package>/<domain>/spec.md`; multi-repo: `.opow/specs/<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, or `.opow/specs/_shared/<contract>/spec.md`) with new/modified requirements.
   - **Project Context (Opt-in)**: If `.opow/project.md` exists and the diff altered Tech Stack, Architecture Boundaries, or Build/Test/Lint commands, update `.opow/project.md` (keep strictly `< 80 lines`).

4. **Verify & Sign-off**:
   - Review the generated or updated specifications with the user to ensure 100% alignment with actual code behavior.
