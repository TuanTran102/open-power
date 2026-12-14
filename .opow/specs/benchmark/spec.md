---
status: living
owner: open-power
last_synced: 2026-12-14
---

# Living Spec: Automated A/B Benchmark (`/bench`)

## 1. Purpose & Scope
Provide a zero-dependency, one-command A/B benchmark orchestrator (`/bench` + `scripts/benchmark.js`) for evaluating `open-power` skill/workflow/template changes in `bin/`, `src/`, and `package.json`.

- **Default mode**: Compares `HEAD` (A) vs uncommitted `WORKTREE` (B) across built-in golden tasks (`bugfix-tdd`, `feature-spec-plan`, `explore-impact`, `project-init`, `epic-child-spec`).
- **Project mode (`--project <path>`)**: Copies an external project (respecting `.gitignore` + copying `.opow/` + symlinking `node_modules/`), installs opow variant A and B into isolated workspaces, and runs a user-provided `--prompt` (with optional `--check "<cmd>"`).
- **Execution**: Orchestrated by the active Antigravity agent via `bench-ab` skill (`invoke_subagent` with `TypeName: "self"`), with transcripts parsed recursively from `~/.gemini/antigravity/brain/<convId>/.system_generated/logs/transcript.jsonl`.
- **Key Files / Code Map**:
  - **Source Files**: `scripts/benchmark.js`, `scripts/bench/git-src.js`, `scripts/bench/static.js`, `scripts/bench/tasks.js`, `scripts/bench/workspace.js`, `scripts/bench/agent/skills/bench-ab/SKILL.md`
  - **Test Files**: `test/scripts/bench.test.js`

## 2. Requirements & Capabilities

### Capability: Variant Export & Change Detection (`scripts/bench/git-src.js`)
- `exportVariant(ref, destDir, repoRoot)` exports `bin/`, `src/`, `package.json` from any git ref (`git archive`) or `WORKTREE` (`git ls-files -co --exclude-standard`, excluding deleted files).
- `changedFiles(base, head, repoRoot)` detects modified, added (including untracked), and deleted files under `bin/`, `src/`, `package.json`.

### Capability: Static Prompt Budget (`scripts/bench/static.js`)
- Measures `~tokens = ceil(chars / 4)` across `workflows`, `openspec_skills`, `upstream_skills`, `wrappers`, `templates`, and `rules`, plus per-flow totals.

### Capability: Golden Tasks & Isolated Workspaces (`scripts/bench/tasks.js`, `scripts/bench/workspace.js`)
- Provides 5 golden tasks (`bugfix-tdd`, `feature-spec-plan`, `explore-impact`, `project-init`, `epic-child-spec`) with deterministic `grade(dir, session)` checks.
- Prepares isolated git workspaces and installs each opow variant via `bin/cli.js install <target>`.

### Capability: Antigravity Transcript Parser & Fixed Report (`scripts/bench/transcript.js`, `scripts/bench/report.js`)
- Parses Antigravity JSONL transcripts recursively across child subagents, tracking tokens, cache hit %, peak context, steps, tool calls, waste (re-reads, tool errors, edit retries), active duration, subagent share %, and compliance signals.
- Aggregates per-variant medians, computes `Verdict` (`BETTER`, `WORSE`, `MIXED`, `NEUTRAL` with ±3% noise threshold), and renders a fixed 8-section `report.md` + `report.json`.

## 3. Data Contracts & Schemas
- **CLI Subcommands (`scripts/benchmark.js`)**:
  - `prepare [--base <ref>] [--head <ref>] [--project <path>] [--task <ids|all>] [--prompt "<text>"] [--check "<cmd>"] [--runs <N>] [--target <name>] [--brain <dir>]` — writes full job specs (including `prompt`) to `<runDir>/plan.json` and emits compact JSON `{ runDir, planFile, jobs: [{ id, variant, task, run, workspace }] }` on stdout (consumed by `bench-ab` skill via `planFile`).
  - `record --run <dir> --job <id> --conv <conversationId>`
  - `report --run <dir>`
  - `clean --run <dir>`
  - `link`
