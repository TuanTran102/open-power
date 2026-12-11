---
name: orchestrator
description: Use when the user wants to execute a task end-to-end (spec → plan → implement) in one flow, pausing only for user decisions, high-risk changes, or blockers.
---

# Task Flow Orchestrator (`opow-orchestrator`)

End-to-end autopilot over the OpenSpec lifecycle (`spec → plan → implement`). Automates unambiguous transitions and pauses **only** when user input is genuinely required.

## 1. State-Aware Resume (Check First)
Inspect `.opow/changes/YYYYMMDDHHmmss-<slug>/` before starting:
- **Active change with `tasks.md` having `plan_status: ready`** → jump to **Step 4 (Implement)**.
- **Active change with `proposal.md` and `plan_status != ready`** → resolve any remaining decisions, then jump to **Step 3 (Plan)**.
- **No active change** → proceed to **Step 2 (Auto-Routing)**.

## 2. Automatic Lane Routing
Assess scope before scaffolding change artifacts:
- **Fast-Track (`< 3` source files, no architectural/API/contract impact)**: Route directly to `/opow-fast` unless the user explicitly requested a full spec.
- **Too Large / Multi-Domain**: Propose **Epic Mode** via `/opow-spec`, present `.opow/epics/<epic-slug>.md`, and **pause** for approval.
- **Standard Feature / Change**: Run the full `spec → plan → implement` pipeline below.

## 3. Main Agent: `/opow-spec` → `/opow-plan`
Execute `spec` and `plan` on the **main agent** to preserve direct user interaction:
1. Run `/opow-spec`: resolve codebase *facts* autonomously via `opow-openspec-explore` (never ask the user about facts).
2. **Smart Pause Policy**: Skip intermediate review gates when unambiguous. **Pause ONLY** if:
   - Unresolved **Frontier Decisions** remain → present numbered `Q1, Q2...` with `➡️ Recommended:` and stop; resume on reply.
   - **High-Risk / Breaking Change** (public API/contract break, DB schema/migration) or **Epic Mode** → present proposal/delta spec for confirmation.
3. Once clear (or after user replies), immediately run `/opow-plan` in-place on `tasks.md` until `plan_status: ready`.

## 4. Phase Isolation: `/opow-implement`
Isolate implementation from exploration/planning context:
- **Fresh-Context Subagent (Preferred)**: When the host platform supports subagents, dispatch `/opow-implement` to a dedicated fresh-context subagent with a **bounded handoff** pointing only to `.opow/changes/<id>/` (`design.md`, `tasks.md`, `specs/*.spec.md`).
- **Inline Fallback**: On platforms without subagent support, execute `/opow-implement` inline.
- **Blocker Pause**: If `/opow-implement` hits an unrecoverable blocker (missing env/credentials, unresolvable test failure), pause and surface the blocker to the user; resume on reply.

## 5. OpenSpec Lifecycle Guard (Hard-Gate)
- Halt immediately once `/opow-implement` verification passes.
- **NEVER** merge branches, delete `.worktrees/<change-name>`, or run `/opow-archive` automatically.
- Report summary, test results, and worktree path, handing off to `/opow-archive`.
