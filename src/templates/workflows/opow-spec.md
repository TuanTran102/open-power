---
description: Author a structured OpenSpec change proposal (proposal.md, design.md, tasks.md, delta specs) in .opow/changes/, or decompose a large epic into .opow/epics/<epic-slug>.md.
---

# Spec Workflow (/opow-spec)

**Purpose**: Audit the codebase and author a structured OpenSpec change proposal in `.opow/changes/YYYYMMDDHHmmss-<slug>/` before writing any code.
> **Fast-Track Lane**: For small bugfixes or scoped enhancements touching ≤ 3 source files in the same domain/package (excluding test files) with no architectural/contract impact, use `/opow-fast` instead of full `/opow-spec`.

## Steps

1. **Clarification, Exploration & Brainstorming**:
   - Invoke `opow-brainstorming`, `opow-openspec-explore`, and `opow-spec-driven-development`.
   - **Read Project Context (Opt-in)**: If `.opow/project.md` exists, read it once for Tech Stack, Architecture Boundaries, `Workspaces / Packages` (in monorepos), and Build/Test/`Affected Test` commands (carry relevant constraints and `Affected Packages` into `design.md` and package-scoped test commands into `tasks.md` so downstream `/opow-plan` and `/opow-implement` do not need to re-read it). If `.opow/repos.yaml` exists (Multi-Repo Hub), read it once for per-repo `path`, `default_branch`, `stack`, commands, and `depends_on`; carry `Affected Repos` into `design.md` and tag tasks with `Repo: <repo>` and per-repo `test_cmd`. If active `.opow/epics/*.md` files exist in the root (base) workspace and match `<slug>` (or a user-specified epic), read that epic for Goal, change ordering (`after:`), `domain`, and `Out-of-Scope` (`Non-Goals` in `proposal.md`). **Epic Baseline**: If `.worktrees/epic-<epic-slug>/` exists, read `.opow/specs/` and codebase files from `.worktrees/epic-<epic-slug>/` instead of `main` so downstream child changes see prior archived epic changes. Skip if absent.
   - **Epic Mode (Scope Gate)**: If the request is too large for a single change/PR (multiple independent features or loosely coupled domains), propose **Epic Mode** to the user. If approved:
     - Always create `.opow/epics/<epic-slug>.md` in the **root (base) workspace** from `.opow/templates/epic.md` (do NOT create `.worktrees/epic-<epic-slug>` during `/opow-spec`).
     - Populate `.opow/epics/<epic-slug>.md` with Goal, Scope, and ordered child changes (`- [ ] **<Title>** (domain: \`<domain>\`) — Next: \`/opow-spec <slug>\``).
     - Present `.opow/epics/<epic-slug>.md` at the User Review Gate, wait for explicit approval, and **stop** (hand off to `/opow-spec <first-slug>` instead of creating `.opow/changes/`).
   - **Read Relevant Living Specs First (Selective & Progressive)**:
     - List domain folders under `.opow/specs/` (do **NOT** read all specs blindly), supporting flat `.opow/specs/<domain>/spec.md`, monorepo `.opow/specs/<package>/<domain>/spec.md`, and multi-repo `.opow/specs/<repo>/<domain>/spec.md` (or `<repo>/<package>/<domain>/spec.md`) plus `.opow/specs/_shared/<contract>/spec.md`.
     - Select ONLY the relevant spec file(s) matching the requested feature.
     - **Large specs (>200 lines)**: Read the top ~80 lines (Overview + `Key Files / Code Map`) first, then grep headings/keywords (`### Requirement:`, `### Capability:`) and read ONLY matching line ranges relevant to the feature (skip unrelated capabilities).
     - Use existing capabilities, contracts, and `Key Files / Code Map` as the authoritative baseline for `MODIFIED`/`REMOVED` delta requirements and to jump straight to target files instead of broad repo grepping.
   - **Audit Codebase**: Verify current code starting from `Key Files / Code Map` (using targeted searches only for unmapped/new areas), trace existing control flows, schemas, APIs, identify affected files/modules or potential breaking changes, and note any spec drift discovered. Record concrete file paths and test paths.
   - **Frontier Grilling & Fact/Decision Split**:
     - **Fact vs Decision**: Resolve codebase *facts* autonomously via `opow-openspec-explore` or subagent lookups; only ask the user *decisions*.
     - **Frontier Rounds**: Group all currently unblocked decisions (the *frontier* of the design tree) into numbered rounds (`Q1`, `Q2`, ...), each with a `➡️ Recommended:` answer phrased so "yes" accepts it. Wait for user answers before advancing dependent questions.
     - **Domain Glossary (Lazy)**: When key domain terms crystallize or conflict with `.opow/project.md`, challenge ambiguous/conflicting terminology and update the optional `## 4. Domain Glossary` section in `.opow/project.md` (keeping `< 80 lines`).

2. **Initialize Change Workspace**:
   - Always create `.opow/changes/YYYYMMDDHHmmss-<slug>/` in the **root (base) workspace** (for standard, epic child, and Multi-Repo Hub changes alike, using current timestamp `YYYYMMDDHHmmss` and short descriptive slug, e.g. `20260901143000-auth-feature`), with subfolder `specs/`.
   - **OpenSpec Artifacts**: Populate templates from `.opow/templates/` with YAML frontmatter (`change_id`, `created_at`, `status`):
     - `proposal.md`: Why, Motivation, Scope, Non-Goals. If this change belongs to an active epic in `.opow/epics/`, include `epic: <epic-slug>` in YAML frontmatter.
     - `design.md`: Architecture overview, codebase audit findings, and technical decisions. Populate `## 3. Affected Files & Context Manifest` with `Affected Repos` (using `<repo>:path/to/file` in multi-repo hubs), `Affected Packages` (in monorepos), and concrete file paths discovered during exploration (target files to modify/create, reference files, test files) to eliminate redundant exploration downstream.
     - `tasks.md`: Trackable checklist of implementation steps. Every task item MUST link directly to concrete target files `[target/file]` and corresponding test files `Test: [test/file]` (with `Repo: <repo>` and per-repo `test_cmd` in multi-repo hubs, or package-scoped test commands in monorepos) to establish bounded execution (enriched in-place into an atomic TDD plan during `/opow-plan`).
     - `specs/<domain>.spec.md` (or `specs/<package>/<domain>.spec.md` in monorepos; `specs/<repo>/<domain>.spec.md` & `specs/_shared/<contract>.spec.md` in multi-repo hubs): Delta Specs with `ADDED`, `MODIFIED`, `REMOVED` requirements and *Given-When-Then* scenarios.

3. **User Review Gate**:
   - Present the proposal and delta specs to the user/developer.
   - Verify architectural and contract accuracy of the specification.
   - Wait for explicit approval before proceeding to `/opow-plan`.
