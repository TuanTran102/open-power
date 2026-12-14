---
domain: workflows
status: active
last_updated: 2026-12-14T23:30:00+07:00
---

# Living Spec: Workflows & Spec-Driven Development

## 1. Domain Overview
- **Purpose**: System of record for Open-Power slash command workflows, development lifecycle, chronological timestamp change tracking, and spec authoring standard (current active behavior only; historical rationale lives in `.opow/archive/`).
- **Owner / Subsystem**: `src/templates/workflows/`, `src/templates/openspec/`, `src/skills/openspec/`, `src/wrapper/`, `src/lib/sync.js`, `src/commands/`.
- **Key Files / Code Map**:
  - **Source Files**:
    - `src/templates/workflows/opow-init.md`
    - `src/templates/workflows/opow-spec.md`
    - `src/templates/workflows/opow-plan.md`
    - `src/templates/workflows/opow-implement.md`
    - `src/templates/workflows/opow-archive.md`
    - `src/templates/workflows/opow-explore.md`
    - `src/templates/workflows/opow-fast.md`
    - `src/templates/workflows/opow-go.md`
    - `src/templates/workflows/opow-sync-spec.md`
    - `src/templates/openspec/templates/project.md`
    - `src/templates/openspec/templates/repos.yaml`
    - `src/templates/openspec/templates/living.spec.md`
    - `src/templates/openspec/templates/design.md`
    - `src/templates/openspec/templates/tasks.md`
    - `src/skills/openspec/openspec-explore/SKILL.md`
    - `src/skills/openspec/orchestrator/SKILL.md`
    - `src/skills/openspec/spec-driven-development/SKILL.md`
    - `src/rules/openspec-lifecycle.md`
    - `src/lib/sync.js`
    - `src/commands/install.js`
    - `src/commands/status.js`
  - **Test Files**:
    - `test/workflows/workflows-content.test.js`
    - `test/templates/openspec-templates.test.js`
    - `test/skills/skills-content.test.js`
    - `test/lib/sync.test.js`
    - `test/commands/install.test.js`
    - `test/commands/status.test.js`

## 2. Capabilities & Rules

### Capability: 4-Step Streamlined Development Lifecycle
The core OpenSpec development loop follows 4 consecutive phases (with verification integrated into `/opow-implement`):
$$\text{1. /opow-spec (Explore \& Spec)} \longrightarrow \text{2. /opow-plan} \longrightarrow \text{3. /opow-implement (TDD \& Verify)} \longrightarrow \text{4. /opow-archive}$$

```markdown
### Scenario: Core development flow
- **Given**: A developer working on a new feature or modification
- **When**: Executing the lifecycle
- **Then**: The developer starts at `/opow-spec`, plans with `/opow-plan`, develops and verifies all Delta Acceptance Criteria via TDD in `/opow-implement`, and merges to living specs with `/opow-archive`
```

### Capability: Selective Living Spec Read-First & Key Files Sync Loop
To close the Living Specs (`.opow/specs/`) read-write loop and avoid redundant repo searches or token bloat across changes:
- `/opow-spec` and `/opow-explore` (`opow-openspec-explore`, `opow-spec-driven-development`) list domain directories under `.opow/specs/` (supporting flat `.opow/specs/<domain>/spec.md`, nested monorepo `.opow/specs/<package>/<domain>/spec.md`, and multi-repo `.opow/specs/<repo>/<domain>/spec.md`, `<repo>/<package>/<domain>/spec.md`, plus `_shared/<contract>/spec.md`), selectively open ONLY relevant spec files (never all specs blindly), and start code inspection from `Key Files / Code Map`.
- **Progressive Reading for Large Specs (>200 lines)**: Read the top ~80 lines (Overview + `Key Files / Code Map`) first, then grep headings/keywords (`### Requirement:`, `### Capability:`) and read ONLY matching line ranges instead of loading entire large spec files upfront.
- `/opow-archive` reads `design.md` (`## 3. Affected Files & Context Manifest`) and syncs `Key Files / Code Map` back into `.opow/specs/<domain>/spec.md`, keeping Living Specs lean and focused on current active behavior.

```markdown
### Scenario: Selective Living Spec read-first in /opow-spec
- **Given**: Existing living specs under `.opow/specs/`
- **When**: An agent runs `/opow-spec` or `/opow-explore`
- **Then**: It lists domains under `.opow/specs/`, reads only the matching domain `spec.md`, and uses `Key Files / Code Map` before grepping the codebase

### Scenario: Progressive reading for large living specs (>200 lines)
- **Given**: A matching living spec `.opow/specs/<domain>/spec.md` exceeding 200 lines
- **When**: An agent runs `/opow-explore` or `/opow-spec`
- **Then**: It reads the top ~80 lines (Overview + `Key Files / Code Map`) first, greps `### Requirement:` / `### Capability:` or feature keywords, and reads only matching line ranges instead of loading the full file upfront

### Scenario: Key Files sync on /opow-archive
- **Given**: A completed change with finalized `design.md` Context Manifest
- **When**: Executing `/opow-archive`
- **Then**: The living spec's `Key Files / Code Map` is updated from `design.md` and superseded rules are trimmed
```

### Capability: Timestamp-Prefixed Change Naming & Frontmatter Metadata
All change workspaces and archived change histories use the timestamp-prefixed format `YYYYMMDDHHmmss-<slug>` (e.g. `20260901010300-auth-feature`) to prevent naming collisions and contain standardized YAML frontmatter metadata (`change_id`, `created_at`, `status`, `author`, `domain`).

```markdown
### Scenario: Scaffolding new change proposal with timestamp prefix
- **Given**: A developer or agent invoking the `/opow-spec` workflow
- **When**: Creating a new change workspace
- **Then**: The system scaffolds `.opow/changes/YYYYMMDDHHmmss-<slug>/` and populates templates with YAML frontmatter

### Scenario: Enriching tasks.md in-place during /opow-plan
- **Given**: An approved change proposal in `.opow/changes/YYYYMMDDHHmmss-<slug>/`
- **When**: Executing the `/opow-plan` workflow
- **Then**: `.opow/changes/YYYYMMDDHHmmss-<slug>/tasks.md` is enriched in-place into an atomic TDD plan with `plan_status: ready` (no separate `.opow/plans/` file)
```

### Capability: Prefixed Skill/Workflow Sync, Stale Cleanup & Planless `.opow/` Provisioning
`syncTargetSkills` (`src/lib/sync.js`) SHALL install all upstream, openspec, and wrapper skills under target directories with the `opow-` prefix (`SKILL_PREFIX = "opow-"`, `toPrefixedSkillName`), rewrite each installed `SKILL.md` frontmatter `name:` field to the prefixed name (`rewriteSkillFrontmatterName`), and record prefixed skill and workflow names in the target manifest. On re-install or update, `syncTargetSkills` SHALL remove any stale skills or workflows recorded in the previous manifest that are no longer present in the new manifest. `syncOpenSpec`, `install`, and `status` SHALL provision and report `.opow/{specs,changes,archive,templates}` without creating or reporting `.opow/plans/`.

```markdown
### Scenario: Installing skills with opow- prefix and frontmatter rewrite
- **Given**: Bundled skills in `src/skills/upstream/`, `src/skills/openspec/`, and `src/wrapper/`
- **When**: Running `syncTargetSkills` for a target platform
- **Then**: Each skill is installed into `<skillsDir>/opow-<name>/` with `SKILL.md` frontmatter `name: opow-<name>` and recorded in the manifest

### Scenario: Removing stale unprefixed skills and workflows on update
- **Given**: A target platform with a previous manifest containing unprefixed or removed skill/workflow names
- **When**: Running `syncTargetSkills`
- **Then**: Stale skill directories and workflow `.md` files not in the new manifest are deleted while custom user files remain untouched

### Scenario: Provisioning .opow workspace without .opow/plans/
- **Given**: A project running `opow install` or `opow status`
- **When**: `syncOpenSpec` initializes `.opow/`
- **Then**: `specs/`, `changes/`, `archive/`, and `templates/` are created and reported without creating or reporting `plans/`
```

### Capability: Fast-Track Bugfix & Small Change Lane (/opow-fast)
The `/opow-fast` workflow provides a lightweight lane for bugfixes, hotfixes, and small enhancements touching `≤ 3` source files in the same domain/package (excluding test files) with no architectural, schema, or breaking API/contract changes. It keeps core worktree, TDD, and verification guardrails inline and loads `opow-systematic-debugging`, `opow-using-git-worktrees`, `opow-test-driven-development`, and `opow-verification-before-completion` on demand without scaffolding `proposal.md` or `design.md`. In Step 1, it optionally reads `.opow/project.md` for `Test` / `Affected Test` commands, routes unclear bugs/regressions through `opow-systematic-debugging`, and routes obvious fixes or small enhancements directly via `.opow/specs/` `Key Files / Code Map` and target files. It isolates all edits and test runs in `.worktrees/YYYYMMDDHHmmss-fast-<slug>` on branch `feat/YYYYMMDDHHmmss-fast-<slug>` (or centralized `.worktrees/<repo-name>/<change-id>` in multi-repo hubs), preserves the worktree and any minimal delta spec in root `.opow/changes/YYYYMMDDHHmmss-fast-<slug>/specs/` for user review/UAT, and hands off to `/opow-archive` without merging into `main` or updating `.opow/specs/` directly. If scope expands to `> 3` source files, cross-domain/cross-package coupling, or architectural/contract changes, `/opow-fast` escalates to `/opow-spec`. All installed skills and slash command workflows are prefixed with `opow-` (`opow-<name>`).

```markdown
### Scenario: Fast-track bugfix or small enhancement under /opow-fast with worktree isolation
- **Given**: A bugfix or small enhancement touching ≤ 3 source files in the same domain/package (excluding test files) without architectural/contract impact
- **When**: Executing `/opow-fast`
- **Then**: It optionally reads `Affected Test` from `.opow/project.md`, invokes `opow-systematic-debugging` on demand for unclear bugs (or skips it for obvious fixes/small enhancements via `Key Files / Code Map` + target files), creates `.worktrees/YYYYMMDDHHmmss-fast-<slug>` on `feat/YYYYMMDDHHmmss-fast-<slug>` (or `.worktrees/<repo-name>/<change-id>` in multi-repo hubs), skips `proposal.md` and `design.md`, creates at most a minimal delta spec in root `.opow/changes/` if behavior changes, implements and verifies 100% pass rate inside the worktree using inline TDD/verification guardrails, and halts with the worktree and optional delta spec intact for `/opow-archive`
```

### Capability: Grounding Exploration Output into Context Manifests in /opow-spec
The `/opow-spec` workflow integrates `opow-openspec-explore` with `opow-brainstorming` in Step 1 to ground all specifications in codebase reality before scaffolding change artifacts. Exploration findings directly populate the `Affected Files & Context Manifest` in `design.md` and bind every item in `tasks.md` to concrete file paths to prevent downstream redundant searches.

```markdown
### Scenario: Spec authoring with exploration and context manifest
- **Given**: A developer requests a feature spec via `/opow-spec`
- **When**: Step 1 (Clarification, Exploration & Brainstorming) runs
- **Then**: It invokes `opow-brainstorming`, `opow-openspec-explore`, and `opow-spec-driven-development` to trace control flows, find affected modules, identify breaking changes, and clarify requirements before creating `.opow/changes/YYYYMMDDHHmmss-<slug>/`
- **And**: Step 2 populates `## 3. Affected Files & Context Manifest` in `design.md` and binds tasks in `tasks.md` to concrete file links
```

### Capability: Optional Standalone Exploration (/opow-explore)
The `/opow-explore` workflow serves as an optional lightweight probe for technical feasibility checks and spikes without creating formal change files.

```markdown
### Scenario: Standalone spike probe
- **Given**: A developer wanting to evaluate technical feasibility or investigate code
- **When**: Running `/opow-explore`
- **Then**: It executes `opow-openspec-explore` and reports findings directly without creating proposal files
```

### Capability: Mandatory Git Worktree Isolation Hard-Gate in /opow-implement
The `/opow-implement` workflow SHALL automatically enforce Git worktree isolation as a mandatory hard-gate without requesting user consent. It verifies whether the execution environment is inside the isolated worktree (`GIT_DIR != GIT_COMMON`). If running in the root workspace (`GIT_DIR == GIT_COMMON`), it automatically ensures `.worktrees/` is ignored, creates the worktree at `.worktrees/<change-name>` on branch `feat/<change-name>`, and binds all subsequent source code edits, tool calls, and test runs strictly to `.worktrees/<change-name>/`, prohibiting any source code modifications to the root workspace (only OpenSpec tracking updates to root `.opow/changes/<change-id>/tasks.md` and `.opow/epics/<epic-slug>.md` touch base `.opow/`).

```markdown
### Scenario: Automatic hard-gate worktree isolation
- **Given**: A developer or agent starting implementation via `/opow-implement`
- **When**: Detecting that the current directory is not an isolated worktree (`GIT_DIR == GIT_COMMON`)
- **Then**: The workflow automatically ensures `.worktrees` is ignored and creates `.worktrees/<change-name>` on branch `feat/<change-name>` without prompting for confirmation
- **And**: All subsequent edits, tool calls, and test executions are strictly constrained to `.worktrees/<change-name>/`
- **And**: The root workspace remains untouched during implementation
```

### Capability: Isolated Worktree Lifecycle & Handoff to /opow-archive
Implementation skills (`opow-subagent-driven-development`, `opow-executing-plans`, `opow-finishing-a-development-branch`), `openspec-lifecycle`, `/opow-implement`, and `/opow-fast` preserve `.worktrees/<change-name>` for standard and fast-track changes and `.worktrees/epic-<epic-slug>` for epic changes upon completion of implementation tasks, verifying all Delta Acceptance Criteria via `opow-verification-before-completion` and handing off to `/opow-archive`. `/opow-archive` handles both full changes and `/opow-fast` changes (with or without `design.md` or `.opow/changes/<change-id>/`), merging `feat/<change-id>` into `main`/`<default_branch>`, updating `.opow/specs/` when delta specs exist, and removing the worktree, branch, and change folder. Auto-archiving an epic child change (`epic: <epic-slug>`) into `epic/<epic-slug>` is permitted, while merging `feat/<change-id>` (non-epic) or `epic/<epic-slug>` (epic) into `main` / `default_branch` and removing `.worktrees/<change-name>` / `.worktrees/epic-<epic-slug>` remain owned exclusively by `/opow-archive`.

`opow-finishing-a-development-branch` SHALL enforce an OpenSpec Lifecycle Guard (Hard-Gate) at Step 0: if an active OpenSpec change (`.opow/changes/` or `.worktrees/<change-name>`) is detected, it immediately halts, prohibits merge/deletion actions, and redirects execution to verification / `/opow-archive`.

```markdown
### Scenario: Subagent plan completion under OpenSpec
- **Given**: A subagent controller finishing all implementation tasks from an OpenSpec plan
- **When**: The final whole-branch review completes cleanly
- **Then**: The controller preserves the git worktree and branch intact without calling `opow-finishing-a-development-branch`, and prompts verification before `/opow-archive`

### Scenario: OpenSpec lifecycle guard in opow-finishing-a-development-branch
- **Given**: A developer or agent invoking `opow-finishing-a-development-branch` while an active OpenSpec change or worktree exists
- **When**: Step 0 runs
- **Then**: The skill detects the active OpenSpec change, immediately halts branch merge and worktree deletion, and redirects to `/opow-archive`

### Scenario: Preserving epic worktree after child auto-archive
- **Given**: An active epic worktree `.worktrees/epic-<epic-slug>`
- **When**: A child change finishes `/opow-implement` and auto-archives into `epic/<epic-slug>`
- **Then**: `.worktrees/<change-id>` is cleaned up, while `.worktrees/epic-<epic-slug>` and branch `epic/<epic-slug>` remain intact until `/opow-archive`
```

### Capability: Spec Timestamp-Prefixed Git Commit Messages
All git commits made during the `/opow-implement` phase (by agents, subagents, or developers) SHALL be prefixed with the 14-digit timestamp of the active OpenSpec change ID formatted in square brackets: `[<timestamp>] <type>: <description>` (e.g. `[20260902171500] feat: handle restart focus`).

```markdown
### Scenario: Committing changes during implementation
- **Given**: An active OpenSpec change with change ID `20260902171500-fix-webview-back-focus`
- **When**: Committing code changes in Step 3 or via subagents in Step 4 of `/opow-implement`
- **Then**: The commit message starts with `[20260902171500]`
```

### Capability: Mandatory File Manifest in Design and Tasks Templates
The `design.md` template SHALL contain an explicit `Affected Files & Context Manifest` section listing target files to modify/create, reference/dependency files, and test files. The `tasks.md` template SHALL require every task item to link directly to its target file `[target/file]` and corresponding test file `Test: [test/file]`.

```markdown
### Scenario: Authoring design and tasks with explicit file manifest
- **Given**: An agent authoring an OpenSpec change proposal via `/opow-spec`
- **When**: Creating `design.md` and `tasks.md`
- **Then**: `design.md` includes explicit paths for files to modify, create, and test
- **And**: `tasks.md` checklist items link directly to target source files and test files
```

### Capability: Bounded Context Handoff for Subagents in /opow-implement
The `/opow-implement` workflow SHALL mandate that when dispatching subagents, the prompt must explicitly provide the exact target file path, test file path, and test command, and explicitly forbid broad workspace grepping or unconstrained exploration.

```markdown
### Scenario: Subagent task execution with bounded context
- **Given**: An active `/opow-implement` workflow delegating an independent task to a subagent
- **When**: The parent agent constructs the delegation prompt
- **Then**: The prompt specifies exact target file paths, test file paths, and test commands
- **And**: The subagent directly modifies the specified file without running full-repo searches
```

### Capability: Plan Archiving & Lifecycle Cleanup in /opow-archive
The `/opow-archive` workflow finalizes a completed change by merging living specs (when delta specs exist), syncing `Key Files / Code Map`, merging the git branch to main, removing the isolated worktree and branch, and deleting `.opow/changes/YYYYMMDDHHmmss-<slug>/` if present (history remains in git via the `[<timestamp>]` commit prefix; no `.opow/archive/` or changelog).

```markdown
### Scenario: Archiving a completed change with in-place tasks.md plan
- **Given**: A completed change with artifacts (including enriched `tasks.md`) in `.opow/changes/YYYYMMDDHHmmss-<slug>/`
- **When**: The developer or agent executes the `/opow-archive` workflow
- **Then**: Delta specs are merged into `.opow/specs/`, the branch is merged to `main`, the worktree is removed, and `.opow/changes/YYYYMMDDHHmmss-<slug>/` is deleted
```

### Capability: Monorepo Support (Nested Specs, Workspace Detection & Scoped Verification)
Workflows and OpenSpec templates/skills support monorepos with zero breaking changes to single-package repos:
- **Nested Living Specs Layout**: `.opow/specs/<package>/<domain>/spec.md` alongside `.opow/specs/<domain>/spec.md` across `/opow-explore`, `/opow-spec`, `/opow-fast`, `/opow-sync-spec`, `/opow-archive`, and OpenSpec skills.
- **Workspace Detection & Project Context**: `/opow-init` detects `pnpm-workspace.yaml`, `turbo.json`, `nx.json`, `package.json` `"workspaces"`, `Cargo.toml` `[workspace]`, and `go.work`, pre-filling optional `Workspaces / Packages` and `Affected Test` in `.opow/project.md` (`< 80 lines`).
- **Affected-Package Scoped Verification & Package-Local Standards**: `design.md` (`Affected Packages`) and `tasks.md` carry package-scoped test commands; `/opow-implement` (baseline & Final Verification Gate) and `/opow-archive` (post-merge check) run affected-package tests (with full-suite fallback); Standards Reviewer checks package-local `<package>/AGENTS.md` and `<package>/CODING_STANDARDS.md`.

```markdown
### Scenario: Monorepo nested specs and affected-package verification
- **Given**: A monorepo with `.opow/project.md` defining `Workspaces / Packages` and `Affected Test`, and specs at `.opow/specs/<package>/<domain>/spec.md`
- **When**: Executing `/opow-spec`, `/opow-plan`, `/opow-implement`, and `/opow-archive`
- **Then**: Workflows read/merge nested specs, run affected-package scoped tests (falling back to full suite when unconfigured), and review against package-local `AGENTS.md` / `CODING_STANDARDS.md`
```

### Capability: Multi-Repo Hub Workspace & Polyglot Microservices Support
Workflows and OpenSpec templates/skills support opt-in Multi-Repo Hub Workspaces via `.opow/repos.yaml`:
- **Polyglot Repo Registry (`.opow/repos.yaml`)**: Per-repo `path`, `default_branch`, `stack`, `setup_cmd`, `build_cmd`, `test_cmd`, `lint_cmd`, and `depends_on`, auto-detected by `/opow-init` while keeping `.opow/project.md` `< 80 lines`.
- **Multi-Repo & Shared Specs**: `.opow/specs/<repo>/<domain>/spec.md` (or `<repo>/<package>/<domain>/spec.md` for monorepo child repos) and `.opow/specs/_shared/<contract>/spec.md`, paired with `Affected Repos` (`<repo>:path/to/file`) in `design.md` and `Repo: <repo>` in `tasks.md`.
- **Centralized Worktrees & Polyglot Verification**: `/opow-implement` creates `.worktrees/<repo-name>/<change-id>/` via `git -C`, runs `setup_cmd`/`test_cmd`/`lint_cmd` in `depends_on` order, and runs Two-Axis Review per affected repo against `<default_branch>` and `<repo>/AGENTS.md`.
- **Dependency-Ordered Archive**: `/opow-archive` merges affected repos in `depends_on` order, halts immediately on conflict or `test_cmd` failure preserving remaining worktrees, and cleans up via `git -C <repo-path> worktree remove`.

```markdown
### Scenario: Polyglot multi-repo implement and dependency-ordered archive
- **Given**: A Hub Workspace with `.opow/repos.yaml` and a change affecting multiple polyglot repositories
- **When**: Executing `/opow-implement` and `/opow-archive`
- **Then**: Centralized `.worktrees/<repo-name>/<change-id>/` are used for per-repo verification/review, and `/opow-archive` merges in `depends_on` order (halting on any conflict or test failure) before removing worktrees and merging delta specs
```

### Capability: End-to-End Flow Orchestrator (opow-orchestrator & /opow-go)
`src/skills/openspec/orchestrator/SKILL.md` (installed as `opow-orchestrator`) and `src/templates/workflows/opow-go.md` (`/opow-go`) orchestrate `spec → plan → implement` from a single invocation:
- **State-Aware Resume**: Inspects root `.opow/changes/YYYYMMDDHHmmss-<slug>/` and root `.opow/epics/` (always in the root/base workspace) before starting (`plan_status: ready` → `implement`; `proposal.md` with `plan_status != ready` → `plan`; no active change → check active `.opow/epics/<epic-slug>.md` for next unblocked `[ ]` child or halt if all `[x]`; else auto-routing).
- **Automatic Lane Routing**: Routes `≤ 3` source files in the same domain/package (excluding test files) with no architectural/contract impact to `/opow-fast`, proposes Epic Mode and pauses for multi-domain requests (creating `.opow/epics/<epic-slug>.md` in the root workspace), or runs full `spec → plan → implement`.
- **Epic Auto-Loop**: Once root `.opow/epics/<epic-slug>.md` is approved, sequentially executes each unchecked `[ ]` child change in root `.opow/changes/` respecting `after:` dependencies (`spec → plan → implement`, with code and archived `.opow/specs/` isolated in `.worktrees/epic-<epic-slug>` on `epic/<epic-slug>` until `/opow-archive`), pausing ONLY on Smart Pause triggers.
- **Smart Pause Policy**: Resolves codebase *facts* autonomously and skips intermediate gates when unambiguous; pauses ONLY on unresolved Frontier Decisions, breaking/high-risk changes or Epic Mode, or unrecoverable implementation blockers.
- **Phase Isolation**: Runs `spec` and `plan` on the main agent; dispatches `/opow-implement` to a dedicated fresh-context subagent with bounded `.opow/changes/<id>/` paths (falling back to inline execution when subagents are unavailable).
- **OpenSpec Lifecycle Guard**: Halts after `/opow-implement` or `/opow-fast` verification passes (or once all epic `[ ]` items are `[x]`), preserving `.worktrees/<change-name>` (including `YYYYMMDDHHmmss-fast-<slug>`) or `.worktrees/epic-<epic-slug>` intact and handing off to `/opow-archive`.

```markdown
### Scenario: End-to-end orchestration with Smart Pause and Phase Isolation
- **Given**: A developer invoking `/opow-go` or triggering `opow-orchestrator`
- **When**: Requirements are clear (or after answering Frontier Decisions)
- **Then**: `spec` and `plan` run on the main agent, `/opow-implement` is dispatched to a fresh-context subagent (or inline fallback), and execution halts after verification with `.worktrees/<change-name>` intact for `/opow-archive`

### Scenario: End-to-end epic auto-loop in /opow-go
- **Given**: An approved `.opow/epics/<epic-slug>.md` with ordered child changes
- **When**: Running `/opow-go`
- **Then**: `opow-orchestrator` executes each unblocked `[ ]` child change through `spec → plan → implement` and auto-archives it into `epic/<epic-slug>`, pausing only on Smart Pause triggers
- **And**: Once all items are `[x]`, execution halts with `.worktrees/epic-<epic-slug>` intact for final `/opow-archive`
```

### Capability: Epic Branch Worktree & Child Auto-Archive Lifecycle
Epic changes author and track `.opow/epics/<epic-slug>.md` and `.opow/changes/<change-id>/` in the **root (base) workspace** (`.worktrees/epic-<epic-slug>` is NOT created during `/opow-spec`, only during `/opow-implement`), while isolating all child code and archived `.opow/specs/` onto a persistent epic branch `epic/<epic-slug>` in `.worktrees/epic-<epic-slug>` (or `.worktrees/<repo-name>/epic-<epic-slug>` in multi-repo hubs), auto-archiving each verified child change into `epic/<epic-slug>` while keeping `main` untouched until final `/opow-archive`.

```markdown
### Scenario: Child change setup and baseline reading on epic branch
- **Given**: An active epic `.opow/epics/<epic-slug>.md` in the root workspace and an approved child change with `epic: <epic-slug>` in `proposal.md`
- **When**: Executing `/opow-spec`, `/opow-plan`, or `/opow-implement` for the child change
- **Then**: `/opow-spec` reads `.opow/epics/<epic-slug>.md` from the root workspace, reads `.opow/specs/` and codebase files from `.worktrees/epic-<epic-slug>/` if present, and creates `.opow/changes/<change-id>/` in the root workspace; `/opow-plan` enriches root `.opow/changes/<change-id>/tasks.md` in-place
- **And**: `/opow-implement` ensures `.worktrees/epic-<epic-slug>` exists on `epic/<epic-slug>`, creates `.worktrees/<change-id>` on `feat/<change-id>` branched from `epic/<epic-slug>`, and runs Two-Axis Review against `epic/<epic-slug>...HEAD`

### Scenario: Automatic child archive into epic branch upon /opow-implement completion
- **Given**: A child change with `epic: <epic-slug>` in `proposal.md` passing tests, Delta AC check, and Two-Axis Review in `/opow-implement`
- **When**: Step 7 of `/opow-implement` runs (under `/opow-go` or standalone `/opow-implement`)
- **Then**: `feat/<change-id>` is merged into `epic/<epic-slug>` inside `.worktrees/epic-<epic-slug>` and verified with tests (halting on conflict/failure)
- **And**: Delta specs are merged from root `.opow/changes/<change-id>/specs/` into `.worktrees/epic-<epic-slug>/.opow/specs/` (syncing `Key Files / Code Map`) and committed on `epic/<epic-slug>`, while root `.opow/changes/<change-id>/` is deleted, the item is ticked `[x]` in root `.opow/epics/<epic-slug>.md`, and `.worktrees/<change-id>` + `feat/<change-id>` are removed
- **And**: `.worktrees/epic-<epic-slug>` remains intact and `main` is NOT modified

### Scenario: Final epic archive to main
- **Given**: A completed epic in `.worktrees/epic-<epic-slug>` with all child items checked `[x]`
- **When**: The user runs `/opow-archive`
- **Then**: `epic/<epic-slug>` is merged into `main` (or per affected repo's `default_branch` in `depends_on` order), tests pass on `main`, `.worktrees/epic-<epic-slug>` and branch `epic/<epic-slug>` are removed, and `.opow/epics/<epic-slug>.md` is deleted
```

## 3. Workflow File Definitions
All standard workflows are defined and distributed with the `opow-` prefix:
1. `opow-spec.md` (`/opow-spec`): Selective & progressive Living Spec read-first, integrated exploration, context manifest grounding, and timestamp-prefixed spec creation (`YYYYMMDDHHmmss-<slug>`).
2. `opow-plan.md` (`/opow-plan`): In-place atomic TDD plan enrichment of `.opow/changes/YYYYMMDDHHmmss-<slug>/tasks.md` inheriting concrete file links.
3. `opow-implement.md` (`/opow-implement`): TDD implementation with mandatory Git worktree isolation hard-gate, bounded subagent handoff, final verification gate (`opow-verification-before-completion`), and `[<timestamp>]` commit prefix.
4. `opow-archive.md` (`/opow-archive`): Living spec merge, `Key Files / Code Map` sync, branch merge, worktree removal, and change folder cleanup.
5. `opow-fast.md` (`/opow-fast`): Fast-track bugfixes and ≤ 3-source-file changes (same domain/package, excluding tests) inside an isolated git worktree (`YYYYMMDDHHmmss-fast-<slug>`) using inline TDD/verification guardrails, on-demand skills, bug/enhancement split, opt-in `.opow/project.md` test lookup, and minimal delta tracking without `proposal.md`/`design.md`, handing off to `/opow-archive`.
6. `opow-explore.md` (`/opow-explore`): Optional standalone spike probe (checks `.opow/specs/` first with selective & progressive reading).
7. `opow-sync-spec.md` (`/opow-sync-spec`): Code drift detection and reverse spec synchronization.
8. `opow-go.md` (`/opow-go`): End-to-end autopilot orchestrator (`opow-orchestrator`) with auto-routing, Smart Pause, state-aware resume, and fresh-context implement subagent isolation.

