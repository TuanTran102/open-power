---
description: End-to-end task orchestrator: auto-routes and runs spec → plan → implement, pausing only when user input is needed.
---

# Go Workflow (/opow-go)

**Purpose**: Run an entire task flow (`spec → plan → implement`) from a single command, pausing only when user decisions, high-risk changes, or blockers require input.

## Steps

1. **Invoke `opow-orchestrator`**:
   - Delegate end-to-end orchestration (state-aware resume from `.opow/changes/`, auto-routing to `/opow-fast` vs Epic Mode vs full `spec → plan → implement`, Smart Pause, fresh-context `/opow-implement` subagent with inline fallback, and Lifecycle Guard halting before `/opow-archive`) directly to the `opow-orchestrator` skill.
