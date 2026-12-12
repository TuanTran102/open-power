---
name: spec-driven-development
description: Use when authoring requirements, API contracts, or features - guides creating OpenSpec proposals, delta specs, and managing living specs
---

# Spec-Driven Development (OpenSpec)

Use this skill whenever you are defining, designing, or implementing a new feature, API contract, or architecture change.

## Core Principle

**No code without a spec. No spec without unambiguous Acceptance Criteria.**

OpenSpec treats specifications as living system documentation with an explicit lifecycle:
$$\text{Propose (Explore \& Spec)} \longrightarrow \text{Plan} \longrightarrow \text{Implement \& Verify (TDD)} \longrightarrow \text{Archive (Merge into Living Specs)}$$

---

## 1. Directory Structure & Chronological Naming

All change proposals SHALL use the chronological naming format `YYYYMMDDHHmmss-<slug>` (e.g. `20260901143000-auth-feature`). All proposal, design, tasks, and delta spec markdown files SHALL contain standardized YAML frontmatter metadata (`change_id`, `created_at`, `status`, `author`, `domain`).

```text
.opow/
├── project.md                      # Optional Day-0 project context (< 80 lines)
├── repos.yaml                      # Optional Multi-Repo Hub polyglot registry (path, stack, test_cmd, depends_on)
├── epics/                          # ACTIVE EPICS: Multi-change roadmaps (auto-deleted when done)
│   └── <epic-slug>.md
├── specs/                          # LIVING SPECS: Source of truth of current system behavior
│   ├── <domain>/spec.md            # Single-package repo layout
│   ├── <package>/<domain>/spec.md  # Monorepo nested layout
│   ├── <repo>/<domain>/spec.md     # Multi-repo hub layout (or <repo>/<package>/<domain>/spec.md)
│   └── _shared/<contract>/spec.md  # Cross-repo contracts (API/events/schemas)
├── changes/                        # ACTIVE CHANGES: In-flight change proposals (YYYYMMDDHHmmss-<slug>)
│   └── YYYYMMDDHHmmss-<slug>/
│       ├── proposal.md             # Why, problem statement, scope + YAML frontmatter
│       ├── design.md               # Architecture and technical design + YAML frontmatter
│       ├── tasks.md                # Trackable checklist & atomic TDD plan (enriched in-place by /plan)
│       └── specs/                  # Delta Specs for this change
│           └── <domain>.spec.md    # Delta Spec + YAML frontmatter
└── templates/                      # Standard OpenSpec templates with YAML frontmatter
    ├── project.md
    ├── epic.md
    ├── proposal.md
    ├── design.md
    ├── tasks.md
    ├── delta.spec.md
    └── living.spec.md
```

---

## 2. Delta Specs Format

Delta specs in `.opow/changes/<change-id>/specs/` define precise requirement deltas:

### `ADDED` Requirements
New capabilities introduced to the system.
```markdown
### ADDED Requirements

#### Requirement: [New Feature Name]
The system SHALL [description].

### Scenario: [Scenario Name]
- **Given**: [Precondition]
- **When**: [Action]
- **Then**: [Observable outcome]
```

### `MODIFIED` Requirements
Existing behavior being changed (includes Before & After).
```markdown
### MODIFIED Requirements

#### Requirement: [Feature Name]
- **Before**: [Previous behavior]
- **After**: [Updated behavior]

### Scenario: [Updated Scenario Name]
- **Given**: [Precondition]
- **When**: [Action]
- **Then**: [New observable outcome]
```

### `REMOVED` Requirements
Capabilities or endpoints being deprecated or deleted.
```markdown
### REMOVED Requirements

#### Requirement: [Feature Name]
- **Reason**: [Why removed]
- **Migration**: [Alternative path]
```

---

## 3. UI & Visual Specifications (Pencil MCP)

For frontend or UI/UX features, text specifications alone can leave ambiguity in layout, component structure, and responsiveness.

1. **Pencil MCP Integration & Skill**:
   - Invoke `opow-designing-with-pencil` skill.
   - Store design files under `.opow/changes/<change-id>/designs/<feature>.pen` or project design directories.
   - Automatically open and focus the canvas tab via CLI: `antigravity-ide <path/to/design.pen>`.
   - Use Pencil MCP tools (`get_app_state`, `execute`, `get_style`, `read_skill`) to construct UI components, frames, and layouts.

2. **Embedding Visual Assets in OpenSpec**:
   - Embed `.pen` file links and UI descriptions in `design.md` under `## UI / UX Wireframes & Mockups`.
   - Map visual components and flows directly to Acceptance Criteria scenarios in delta specs.

3. **Developer Verification Gate**:
   - Reviewers and developers inspect both the Given-When-Then scenarios and rendered Pencil mockups on the canvas to verify visual precision before code implementation.

4. **Pencil MCP Availability Guard & Halting**:
   - If the Pencil MCP server is unavailable, fails to connect, or returns an error during UI visual spec creation, notify the user immediately.
   - Halt all further execution and wait for the user to complete setup before proceeding with specification or implementation.

---

## 4. The 4-Step Development Loop

1. **`/opow-spec` (Explore & Spec)**: List `.opow/specs/` (reading from `.worktrees/epic-<epic-slug>/.opow/specs/` when an epic worktree exists) and selectively, progressively read relevant `<domain>/spec.md` files (Overview + `Key Files / Code Map` first; for specs >200 lines, grep and read only matching requirement sections), run **Frontier Grilling & Fact/Decision Split** (`opow-brainstorming`), audit codebase and dependencies (`opow-openspec-explore`). For oversized requests spanning multiple independent features/domains, enter **Epic Mode** to decompose into root `.opow/epics/<epic-slug>.md` first. Otherwise, author root `.opow/changes/<change-id>/` (`proposal.md`, `design.md`, `tasks.md`, delta `specs/`)—always in the root (base) workspace for both standard and epic child changes, while code and archived `.opow/specs/` are isolated in `.worktrees/epic-<epic-slug>` until `/opow-archive`—populating `Affected Files & Context Manifest` in `design.md` and linking all tasks in `tasks.md` directly to concrete file paths.
2. **`opow-writing-plans` (`/opow-plan`)**: Enrich root `.opow/changes/<change-id>/tasks.md` in-place into atomic TDD steps, inheriting explicit file manifests and test targets (no separate `.opow/plans/` file).
3. **`/opow-implement` (`opow-test-driven-development` + `opow-verification-before-completion`)**: Set up an isolated workspace via `opow-using-git-worktrees` (`.worktrees/<change-id>` or centralized `.worktrees/<repo-name>/<change-id>` in multi-repo hubs; for epic child changes, branch `feat/<change-id>` from `epic/<epic-slug>` backed by `.worktrees/epic-<epic-slug>`), execute ready **frontier** tasks using Red-Green-Refactor + subagents with **context pointers**, then run the affected-package / per-repo `test_cmd` suite (or full test suite for single-package repos), Delta AC check, and **Two-Axis Parallel Code Review** (`Spec` + `Standards`, including package/repo-local `AGENTS.md`/`CODING_STANDARDS.md`). Epic child changes auto-archive into `epic/<epic-slug>` while preserving `.worktrees/epic-<epic-slug>` intact; non-epic changes halt before `/opow-archive`.
4. **`/opow-archive`**: Merge delta specs into living specs (`.opow/specs/<domain>/spec.md`, nested `.opow/specs/<package>/<domain>/spec.md`, or multi-repo `<repo>/<domain>/spec.md` & `_shared/<contract>/spec.md`) and sync `Key Files / Code Map` from `design.md`, merge feature branch(es) (or `epic/<epic-slug>` for completed epics) into `main` / `default_branch` (in `depends_on` order for multi-repo hubs, halting on conflict/test failure), clean up worktrees (including `.worktrees/epic-<epic-slug>`), delete the completed change folder `.opow/changes/<change-id>/`, and tick `[x]` in `.opow/epics/<epic-slug>.md` (deleting the epic file once all child changes are archived).

*(Note: `/opow-explore` remains available as an optional standalone spike command, `/opow-fast` provides a fast-track lane for bugfixes or scoped ≤ 3-source-file changes in the same domain/package (excluding tests) inside an isolated git worktree `.worktrees/YYYYMMDDHHmmss-fast-<slug>` without `proposal.md`/`design.md` ceremony—preserving the worktree and optional delta spec for user review before `/opow-archive`—and `/opow-retro` conducts an optional session retrospective after any phase.)*

---

## 5. File Manifest Pipeline & Bounded Subagent Execution

To eliminate token waste and redundant codebase searches across workflows:
1. **Selective Living Spec Grounding (Closed Read-Write Loop)**: `/opow-spec` lists `.opow/specs/` and progressively reads only the relevant `<domain>/spec.md` (Overview + `Key Files / Code Map` first, and for specs >200 lines grepping and reading only matching requirement sections instead of loading full spec files into context) before searching code; `/opow-archive` writes updated `Key Files / Code Map` back from `design.md` and keeps Living Specs lean.
2. **Explicit File Manifest Pipeline**: `/opow-spec` records exact file paths into `design.md` (`Affected Files & Context Manifest`) and `tasks.md`. `/opow-plan` enriches `tasks.md` in-place, carrying these concrete paths forward into atomic plan steps.
3. **Bounded Subagent Delegation**: When dispatching subagents in `/opow-implement`, provide exact target files, test files, and test commands. Subagents are strictly forbidden from executing unconstrained repo grepping or open-ended workspace exploration when paths are already defined in the plan.


