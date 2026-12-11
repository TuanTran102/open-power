---
description: End-to-end task orchestrator: auto-routes and runs spec → plan → implement, pausing only when user input is needed.
---

# Go Workflow (/opow-go)

**Purpose**: Run an entire task flow (`spec → plan → implement`) from a single command, pausing only when user decisions, high-risk changes, or blockers require input.

## Steps

1. **Invoke `opow-orchestrator`**:
   - Delegate orchestration to the `opow-orchestrator` skill and pass the user's task (or resume intent) through.

2. **State-Aware Resume**:
   - Inspect `.opow/changes/YYYYMMDDHHmmss-<slug>/`:
     - `plan_status: ready` in `tasks.md` → resume at `/opow-implement`.
     - `proposal.md` present with `plan_status != ready` → resume at `/opow-plan` (after resolving any pending decisions).
     - No active change → proceed to Auto-Routing.

3. **Auto-Routing**:
   - `< 3` source files with no architectural/contract impact → route to `/opow-fast`.
   - Multi-domain / too large for one PR → propose Epic Mode (`/opow-spec`) and pause.
   - Standard feature/change → run `spec → plan → implement`.

4. **Main Agent (`spec → plan`) with Smart Pause**:
   - Run `/opow-spec` and `/opow-plan` on the main agent.
   - Resolve codebase *facts* autonomously; pause **only** on unresolved Frontier Decisions, breaking/high-risk changes, or Epic Mode.

5. **Phase Isolation (`/opow-implement`) & Lifecycle Guard**:
   - Dispatch `/opow-implement` to a fresh-context subagent with bounded `.opow/changes/<id>/` paths (or run inline fallback when subagents are unavailable).
   - Surface any unrecoverable blocker to the user.
   - Halt after verification passes, keeping `.worktrees/<change-name>` intact and handing off to `/opow-archive`.
