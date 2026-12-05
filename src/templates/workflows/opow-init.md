---
description: Initialize project context (.opow/project.md) and optional initial epic (.opow/epics/v1-mvp.md) for greenfield or existing projects.
---

# Init Workflow (/opow-init)

**Purpose**: Establish Day-0 project context (`.opow/project.md`) and optionally an initial MVP epic (`.opow/epics/v1-mvp.md`) so downstream `/opow-spec` runs start with accurate stack, rules, and scope without redundant discovery.

## Steps

1. **Detect & Guard**:
   - Check if `.opow/project.md` (or `.opow/epics/v1-mvp.md`) already exists. If found, ask the user before overwriting:
     - **Start fresh** (replace existing files)
     - **Update specific sections** (preserve existing decisions)
     - **Cancel**
   - Auto-detect project mode:
     - **Brownfield** (existing codebase): Inspect manifest/config files (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, etc.) to pre-fill Tech Stack and Build/Test/Lint commands instead of re-asking. Also check for monorepo workspace manifests (`pnpm-workspace.yaml`, `turbo.json`, `nx.json`, `package.json` `"workspaces"`, `Cargo.toml` `[workspace]`, `go.work`) to pre-fill optional `Workspaces / Packages` and `Affected Test` in `.opow/project.md` (still keeping `< 80 lines`).
     - **Multi-Repo Hub** (polyglot microservices): If root is not a Git repo or contains multiple child `.git` repositories, scan each child repo's stack manifests to populate `.opow/repos.yaml` (from `.opow/templates/repos.yaml`) with per-repo `path`, `default_branch`, `stack`, `setup_cmd`, `build_cmd`, `test_cmd`, `lint_cmd`, and `depends_on`, keeping `.opow/project.md` (`< 80 lines`) focused on system-level context.
     - **Greenfield** (empty/new repo): Note that repository scaffolding may be needed in Step 4.

2. **Focused Discovery**:
   - Invoke `opow-brainstorming`.
   - Ask concise, focused questions (1–2 rounds max):
     1. **Vision & Target Users**: Problem, target users, core value.
     2. **Scope Tiers**: What belongs in `v1 (MVP)` vs `v2 (Post-MVP)` vs `Out-of-Scope`.
     3. **Tech Stack, Architecture Boundaries & Constitution**: Stack, key boundaries, coding/testing conventions, and Build/Test/Lint commands (only research stack options if the user has not decided).

3. **Draft & User Review Gate**:
   - Copy and populate `.opow/project.md` from `.opow/templates/project.md` (and `.opow/repos.yaml` from `.opow/templates/repos.yaml` in Multi-Repo Hub mode).
   - For greenfield projects (or if the user wants an initial MVP plan), optionally create `.opow/epics/v1-mvp.md` from `.opow/templates/epic.md`.
   - Enforce a strict **< 80 lines** cap on `.opow/project.md` (bullets only; no API docs or Code Map).
   - Present the drafted file(s) to the user and **wait for explicit approval** before touching any project code.

4. **Optional Greenfield Scaffold** *(only when repo is greenfield/empty)*:
   - Ask the user whether to scaffold a minimal project skeleton:
     - Minimal directory structure & config/linter
     - Test runner configured with **1 passing smoke test**
     - `git init` (if needed) + **initial commit** (prevents `git worktree` and TDD failures during the first `/opow-implement`)

5. **Handoff**:
   - Recommend running `/opow-spec <first-slug>` (for the first unchecked `[ ]` change in `.opow/epics/v1-mvp.md` if created, or the first feature).
