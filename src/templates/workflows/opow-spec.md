---
description: Author a structured OpenSpec change proposal (proposal.md, design.md, tasks.md, delta specs) in .opow/changes/.
---

# Spec Workflow (/opow-spec)

**Purpose**: Audit the codebase and author a structured OpenSpec change proposal in `.opow/changes/YYYYMMDDHHmmss-<slug>/` before writing any code.
> **Fast-Track Lane**: For small bugfixes or scoped changes touching < 3 source files with no architectural/contract impact, use `/opow-fast` instead of full `/opow-spec`.

## Steps

1. **Clarification, Exploration & Brainstorming**:
   - Invoke `opow-brainstorming`, `opow-openspec-explore`, and `opow-spec-driven-development`.
   - **Read Project Context (Opt-in)**: If `.opow/project.md` exists, read it once for Tech Stack, Architecture Boundaries, and Build/Test commands (carry relevant constraints into `design.md` and test commands into `tasks.md` so downstream `/opow-plan` and `/opow-implement` do not need to re-read it). If `.opow/roadmap.md` exists, check it for milestone order, `domain`, and `Out-of-Scope` (`Non-Goals` in `proposal.md`). Skip if absent.
   - **Read Relevant Living Specs First (Selective & Progressive)**:
     - List domain folders under `.opow/specs/` (do **NOT** read all specs blindly).
     - Select ONLY the relevant `.opow/specs/<domain>/spec.md` file(s) matching the requested feature.
     - **Large specs (>200 lines)**: Read the top ~80 lines (Overview + `Key Files / Code Map`) first, then grep headings/keywords (`### Requirement:`, `### Capability:`) and read ONLY matching line ranges relevant to the feature (skip unrelated capabilities).
     - Use existing capabilities, contracts, and `Key Files / Code Map` as the authoritative baseline for `MODIFIED`/`REMOVED` delta requirements and to jump straight to target files instead of broad repo grepping.
   - **Audit Codebase**: Verify current code starting from `Key Files / Code Map` (using targeted searches only for unmapped/new areas), trace existing control flows, schemas, APIs, identify affected files/modules or potential breaking changes, and note any spec drift discovered. Record concrete file paths and test paths.
   - **Product Intent & Edge Cases**: Discuss requirements, constraints, and scope with the user.

2. **Initialize Change Workspace**:
   - Create `.opow/changes/YYYYMMDDHHmmss-<slug>/` (using current timestamp `YYYYMMDDHHmmss` and short descriptive slug, e.g. `20260901143000-auth-feature`) with subfolder `specs/`.
   - Copy and populate standard templates from `.opow/templates/` with YAML frontmatter (`change_id`, `created_at`, `status`):
     - `proposal.md`: Why, Motivation, Scope, Non-Goals.
     - `design.md`: Architecture overview, codebase audit findings, and technical decisions. Populate `## 3. Affected Files & Context Manifest` with concrete file paths discovered during exploration (target files to modify/create, reference files, test files) to eliminate redundant exploration downstream.
     - `tasks.md`: Trackable checklist of implementation steps. Every task item MUST link directly to concrete target files `[target/file]` and corresponding test files `Test: [test/file]` to establish bounded execution (enriched in-place into an atomic TDD plan during `/opow-plan`).
     - `specs/<domain>.spec.md`: Delta Specs with `ADDED`, `MODIFIED`, `REMOVED` requirements and *Given-When-Then* scenarios.

3. **User Review Gate**:
   - Present the proposal and delta specs to the user/developer.
   - Verify architectural and contract accuracy of the specification.
   - Wait for explicit approval before proceeding to `/opow-plan`.
