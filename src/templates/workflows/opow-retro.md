---
description: Conduct an optional session retrospective to improve agent navigation, automated checks, coding standards, and context economy.
---

# Retrospective Workflow (/opow-retro)

**Purpose**: Optional standalone retrospective runnable after ANY phase (`/opow-spec`, `/opow-plan`, `/opow-implement`, `/opow-archive`, or `/opow-fast`) to turn session friction into permanent repository and environment improvements.

## Steps

1. **Gather Primary Sources**:
   - Inspect the current session's friction points (or the user-specified session): repeated searches, corrected assumptions, missed checks, or wasted context.
   - Read repository steering and check files as needed: `AGENTS.md`, `CLAUDE.md`, `CODING_STANDARDS.md`, `.opow/project.md`, `package.json` scripts, CI/hooks, and recent `git log`.

2. **Analyze Across 5 Improvement Axes (Ordered by Severity)**:
   - **Navigation**: Did the agent spend excessive turns searching for files? Add `Key Files / Code Map` entries in `.opow/specs/<domain>/spec.md` or concise navigation pointers in `AGENTS.md` / `.opow/project.md`.
   - **Automated checks**: Did the agent make mechanical mistakes (formatting, imports, banned APIs, missing tests)? Propose deterministic linters, pre-commit hooks, or CI checks instead of prose rules.
   - **Coding standards**: Were judgement calls missed during review? Propose concise rules in `CODING_STANDARDS.md` (consumed by the Standards Reviewer, keeping implementer context lean).
   - **Context bloat / No-ops**: Are steering files or workflows carrying redundant, stale, or negative-framed instructions? Propose pruning them or rewriting prohibitions with positive target behavior.
   - **Information access**: Did the agent lack runtime logs, CLI output, or read-only inspection paths? Propose lightweight logging or access improvements.

3. **Present Prioritized Proposals & Gate**:
   - Present concrete, severity-ordered recommendations (highest impact first), distinguishing deterministic checks from prose judgement rules.
   - Wait for explicit user approval before modifying any steering, config, or check files.
